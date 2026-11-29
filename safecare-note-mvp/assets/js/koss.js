/* SafeCare Note — KOSS-SF1 26문항(8개 영역) 자가진단 · 기업 리포트 엔진 */
(function () {
  'use strict';
  const { $, $$, toast, barList, ring, won } = window.SCN;
  const K = window.KOSS_DATA;

  const AREA_KEYS = Object.keys(K.areas);
  const answers = {};   // no -> 1..4
  let last = null;      // 마지막 계산 결과
  const ROSTER_KEY = 'scn.koss.roster';

  /* ---------------- questionnaire ---------------- */
  function renderQuestions() {
    const host = $('#q-host');
    host.innerHTML = AREA_KEYS.map((key, gi) => {
      const a = K.areas[key];
      const qs = K.items.filter((i) => i.area === key);
      return `<div class="qgroup">
        <div class="qgroup-head">
          <h3>${gi + 1}. ${a.label} <span class="help" style="font-weight:600">(${a.n}문항)</span></h3>
          <span class="badge" style="background:#F1F5F9;color:#475569">100점 환산 · 상위 25% 남 ${a.male.h25} · 여 ${a.female.h25}</span>
        </div>
        ${qs.map((q) => `
          <div class="q">
            <div class="no">${q.no}</div>
            <div class="txt">${q.text}${q.reverse ? '' : ''}</div>
            <div class="opts">
              ${[1, 2, 3, 4].map((v) => `
                <label>
                  <input type="radio" name="q${q.no}" value="${v}" data-q="${q.no}">
                  <span class="n">${v}</span>${['전혀<br>아니다', '아니다', '그렇다', '매우<br>그렇다'][v - 1]}
                </label>`).join('')}
            </div>
          </div>`).join('')}
      </div>`;
    }).join('');

    $$('#q-host input[type=radio]').forEach((r) => r.addEventListener('change', () => {
      answers[Number(r.dataset.q)] = Number(r.value);
      updateProgress();
    }));
  }

  function updateProgress() {
    const n = Object.keys(answers).length;
    $('#progress-text').textContent = `${n} / ${K.items.length}`;
    $('#progress-bar').style.width = `${(n / K.items.length) * 100}%`;
  }

  function fillAnswers(arr) {
    answersClear();
    K.items.forEach((q, i) => {
      answers[q.no] = arr[i];
      const el = document.querySelector(`input[name="q${q.no}"][value="${arr[i]}"]`);
      if (el) el.checked = true;
    });
    updateProgress();
  }

  function answersClear() {
    Object.keys(answers).forEach((k) => delete answers[k]);
    $$('#q-host input[type=radio]').forEach((r) => { r.checked = false; });
    updateProgress();
  }

  /* ---------------- scoring ---------------- */
  function verdictOf(score, cut) {
    if (score >= cut.h25) return { key: 'high', label: '고위험군', tone: 'red', color: '#DC2626' };
    if (score >= cut.h50) return { key: 'mid', label: '잠재위험군', tone: 'amber', color: '#F59E0B' };
    return { key: 'low', label: '양호', tone: 'green', color: '#0E9F6E' };
  }

  function compute(gender) {
    const per = {};
    AREA_KEYS.forEach((key) => {
      const its = K.items.filter((i) => i.area === key);
      let sum = 0;
      its.forEach((i) => { sum += i.reverse ? 5 - answers[i.no] : answers[i.no]; });
      const n = its.length;
      const score = Math.round(((sum - n) / (3 * n)) * 1000) / 10;
      per[key] = { score, n, cut: K.areas[key][gender], verdict: verdictOf(score, K.areas[key][gender]) };
    });
    const totalScore = Math.round((AREA_KEYS.reduce((a, k) => a + per[k].score, 0) / AREA_KEYS.length) * 10) / 10;
    const totalVerdict = verdictOf(totalScore, K.total[gender]);
    const highCount = AREA_KEYS.filter((k) => per[k].verdict.key === 'high').length;
    // 종합 판정: 총점 기준 또는 고위험 영역 3개 이상이면 고위험군
    const overall = (totalVerdict.key === 'high' || highCount >= 3)
      ? { key: 'high', label: '고위험군', tone: 'red', color: '#DC2626' }
      : (totalVerdict.key === 'mid' || highCount >= 1)
        ? { key: 'mid', label: '잠재위험군', tone: 'amber', color: '#F59E0B' }
        : { key: 'low', label: '양호', tone: 'green', color: '#0E9F6E' };
    return { per, totalScore, totalVerdict, highCount, overall, gender };
  }

  /* 우선 개선 과제 선정: 고위험 → 잠재위험 → 점수 높은 순 상위 cap개
     · 물리적 환경은 작업환경측정·보호구 등 별도 법적 조치가 필요하므로 위험 판정 시 항상 포함 */
  function priorityAreas(r, cap) {
    const w = { high: 2, mid: 1, low: 0 };
    const ranked = AREA_KEYS.slice().sort((a, b) => {
      const d = w[r.per[b].verdict.key] - w[r.per[a].verdict.key];
      return d !== 0 ? d : r.per[b].score - r.per[a].score;
    });
    const nonLow = ranked.filter((k) => r.per[k].verdict.key !== 'low');
    let picks = (nonLow.length ? nonLow : ranked).slice(0, cap || 3);
    if (r.per.physenv && r.per.physenv.verdict.key !== 'low' && picks.indexOf('physenv') < 0) {
      picks = picks.concat('physenv');
    }
    return picks;
  }

  /* ---------------- render result ---------------- */
  function renderResult(r) {
    const person = {
      name: $('#r-name').value.trim() || '응답자',
      dept: $('#r-dept').value.trim() || '-',
      age: $('#r-age').value,
      gender: r.gender
    };
    last = { ...r, person };

    $('#result-title').textContent = `${person.dept} ${person.name} 님 진단 결과`;
    $('#result-sub').textContent = `${person.gender === 'male' ? '남성' : '여성'} · ${person.age} · 2026.11.29 기준 한국인 직무스트레스 참고치 적용`;

    $('#gauge').innerHTML = ring(r.totalScore, 148, r.overall.color, r.totalScore.toFixed(1));
    const vb = $('#verdict-badge');
    vb.className = `badge ${r.overall.tone}`;
    vb.style.fontSize = '13px';
    vb.style.padding = '6px 12px';
    vb.textContent = r.overall.label;
    $('#verdict-note').textContent = `총점 ${r.totalScore.toFixed(1)}점 (상위 50% ${K.total[r.gender].h50} / 상위 25% ${K.total[r.gender].h25})`;
    $('#verdict-text').innerHTML = verdictSentence(r);

    $('#k-total').textContent = r.totalScore.toFixed(1) + '점';
    $('#k-high').textContent = r.highCount + '개 영역';
    const top = AREA_KEYS.slice().sort((a, b) => r.per[b].score - r.per[a].score)[0];
    $('#k-top').textContent = K.areas[top].label;

    // bars
    $('#area-bars').innerHTML = AREA_KEYS.map((k) => {
      const p = r.per[k];
      return `<div class="area-bar">
        <div class="nm">${K.areas[k].label}</div>
        <div class="track">
          <div class="fill" style="width:${Math.max(2, p.score)}%;background:${p.verdict.color}"></div>
          <div class="cut h50" style="left:${p.cut.h50}%"></div>
          <div class="cut h25" style="left:${p.cut.h25}%"></div>
        </div>
        <div class="v" style="color:${p.verdict.color}">${p.score.toFixed(1)}</div>
      </div>`;
    }).join('');

    // table
    $('#area-table tbody').innerHTML = AREA_KEYS.map((k) => {
      const p = r.per[k];
      return `<tr>
        <td><b>${K.areas[k].label}</b></td>
        <td class="num">${p.n}</td>
        <td class="num"><b>${p.score.toFixed(1)}</b></td>
        <td class="num">${p.cut.h50}</td>
        <td class="num">${p.cut.h25}</td>
        <td><span class="badge ${p.verdict.tone}">${p.verdict.label}</span></td>
      </tr>`;
    }).join('') + `<tr style="background:#F8FAFC">
        <td><b>총점(8영역 평균)</b></td><td class="num">${K.items.length}</td><td class="num"><b>${r.totalScore.toFixed(1)}</b></td>
        <td class="num">${K.total[r.gender].h50}</td><td class="num">${K.total[r.gender].h25}</td>
        <td><span class="badge ${r.totalVerdict.tone}">${r.totalVerdict.label}</span></td></tr>`;

    // advice: 고위험 → 잠재위험 → 점수 높은 순 상위 3개 (+ 물리적 환경 위험 시)
    const picks = priorityAreas(r, 3);
    $('#advice-count').textContent = `${picks.length}개 과제`;
    $('#advice-list').innerHTML = picks.map((k) => {
      const a = K.advice[k];
      const p = r.per[k];
      return `<div style="border-left:3px solid ${p.verdict.color};padding:2px 0 2px 12px;margin-bottom:16px">
        <div style="font-weight:800;font-size:14px;color:var(--navy)">${K.areas[k].label} · ${a.title}
          <span class="badge ${p.verdict.tone}" style="margin-left:6px">${p.score.toFixed(1)}점</span></div>
        <ul style="margin:8px 0 0;padding-left:16px;font-size:13.5px;color:#334155;line-height:1.65">
          ${a.items.map((t) => `<li>${t}</li>`).join('')}
        </ul></div>`;
    }).join('');

    $('#followup').innerHTML = followupText(r, person);

    document.getElementById('result').style.display = 'block';
    const bar = document.getElementById('calc-bar');
    if (bar) { bar.style.position = 'static'; bar.style.marginTop = '10px'; }
    return last;
  }

  function verdictSentence(r) {
    const name = $('#r-name').value.trim() || '응답자';
    if (r.overall.key === 'high') {
      return `<b>${name}</b> 님은 총점 ${r.totalScore.toFixed(1)}점으로 <b>고위험군</b>에 해당하며, 8개 영역 중 ${r.highCount}개 영역이 상위 25% 기준을 넘었습니다.
        뇌·심혈관 질환 위험이 높아질 수 있는 구간이므로 2주 이내 관리자 면담과 근로자건강센터 상담 연계를 권장합니다.`;
    }
    if (r.overall.key === 'mid') {
      return `<b>${name}</b> 님은 총점 ${r.totalScore.toFixed(1)}점으로 <b>잠재위험군</b>에 해당합니다.
        현재는 업무 수행에 큰 지장이 없으나, 상위 영역을 중심으로 업무량·일정 조정과 휴식 배분을 미리 조정하면 고위험군으로 진행되는 것을 막을 수 있습니다.`;
    }
    return `<b>${name}</b> 님은 총점 ${r.totalScore.toFixed(1)}점으로 <b>양호</b>한 수준입니다.
      현재의 업무 배분과 휴식 패턴을 유지하고, 반기 1회 재평가로 변화를 확인하세요.`;
  }

  function followupText(r, person) {
    const lines = [];
    lines.push(`1. <b>평가 결과</b> — ${person.dept} ${person.name} 님은 KOSS-SF1 26문항 평가 결과 총점 ${r.totalScore.toFixed(1)}점(${r.overall.label})으로 확인되었습니다. 고위험 영역은 ${r.highCount}개이며, 최우선 관리 영역은 ${K.areas[AREA_KEYS.slice().sort((a, b) => r.per[b].score - r.per[a].score)[0]].label}입니다.`);
    lines.push(`2. <b>개인 조치(1호·5호)</b> — 관리자 1:1 면담을 2주 이내 실시하고, 건강진단·상담자료를 참고하여 업무 배치를 조정합니다. 고위험군은 근로자건강센터(1577-6497) 심리상담에 연계합니다.`);
    lines.push(`3. <b>업무 조정(2호·3호)</b> — 작업량·작업일정 수립 시 본인 의견을 반영하고, 작업과 휴식을 적절히 배분합니다(순환작업·단축 휴식 도입 검토).`);
    lines.push(`4. <b>조직 차원 개선</b> — 상위 위험 영역(${AREA_KEYS.slice().sort((a, b) => r.per[b].score - r.per[a].score).slice(0, 2).map((k) => K.areas[k].label).join(', ')})에 대해 부서 단위 개선대책을 수립하고 이행 담당자·기한을 지정합니다.`);
    lines.push(`5. <b>건강증진(6호)</b> — 뇌혈관·심장질환 발병 위험도를 평가하고, 금연·고혈압 관리 등 건강증진 프로그램 참여를 안내합니다.`);
    lines.push(`6. <b>재평가</b> — 개선조치 이행 후 <b>6개월 뒤</b> 동일 도구로 재평가하고, 결과를 기록·보존합니다.`);
    return lines.map((l) => `<div style="margin-bottom:8px">${l}</div>`).join('');
  }

  /* ---------------- roster & company report ---------------- */
  function loadRoster() {
    try { return JSON.parse(localStorage.getItem(ROSTER_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveRoster(list) { localStorage.setItem(ROSTER_KEY, JSON.stringify(list)); }

  function renderRoster() {
    const list = loadRoster();
    $('#c-count').textContent = list.length + '명';
    if (!list.length) {
      $('#c-avg').textContent = '—';
      $('#c-high').textContent = '—';
      $('#company-bars').innerHTML = '<div class="empty" style="padding:16px">진단 결과를 저장하거나 <b>샘플 5명 추가</b>를 눌러 전사 집계를 확인하세요.</div>';
      $('#roster-table tbody').innerHTML = '<tr><td colspan="7" class="empty">등록된 응답이 없습니다.</td></tr>';
      return;
    }
    const avg = list.reduce((a, b) => a + b.total, 0) / list.length;
    const highN = list.filter((x) => x.overall === '고위험군').length;
    $('#c-avg').textContent = avg.toFixed(1) + '점';
    $('#c-high').textContent = `${highN}명 (${Math.round((highN / list.length) * 100)}%)`;

    // 영역별 전사 평균
    const areaAvg = AREA_KEYS.map((k) => {
      const v = list.reduce((a, x) => a + (x.per[k] || 0), 0) / list.length;
      return { k, v };
    }).sort((a, b) => b.v - a.v);
    $('#company-bars').innerHTML = `<div style="font-size:13px;font-weight:800;color:#334155;margin-bottom:6px">영역별 전사 평균 (높은 순)</div>` +
      areaAvg.map((x) => {
        const cut = K.areas[x.k].male.h25;
        const color = x.v >= cut ? '#DC2626' : x.v >= K.areas[x.k].male.h50 ? '#F59E0B' : '#0E9F6E';
        return `<div class="area-bar">
          <div class="nm">${K.areas[x.k].label}</div>
          <div class="track"><div class="fill" style="width:${Math.max(2, x.v)}%;background:${color}"></div>
            <div class="cut h25" style="left:${cut}%"></div></div>
          <div class="v" style="color:${color}">${x.v.toFixed(1)}</div>
        </div>`;
      }).join('') +
      `<div class="help" style="margin-top:4px">막대 색상 — 초록 양호 / 주황 잠재위험 / 빨강 고위험 · 세로선은 상위 25% 기준(성별 구분 없이 남성 기준 적용)</div>`;

    $('#roster-table tbody').innerHTML = list.map((x, i) => `
      <tr>
        <td><b>${x.name}</b></td><td>${x.dept}</td><td>${x.gender === 'male' ? '남' : '여'}</td>
        <td class="num"><b>${x.total.toFixed(1)}</b></td>
        <td class="num">${x.highCount}개</td>
        <td><span class="badge ${x.overall === '고위험군' ? 'red' : x.overall === '잠재위험군' ? 'amber' : 'green'}">${x.overall}</span></td>
        <td><button class="btn btn-ghost btn-sm" data-del="${i}">삭제</button></td>
      </tr>`).join('');
    $$('#roster-table [data-del]').forEach((b) => b.addEventListener('click', () => {
      const l = loadRoster();
      l.splice(Number(b.dataset.del), 1);
      saveRoster(l);
      renderRoster();
      toast('응답을 목록에서 삭제했습니다.');
    }));
  }

  function addCurrent() {
    if (!last) { toast('먼저 진단 결과를 계산해 주세요.'); return; }
    const list = loadRoster();
    list.push({
      name: last.person.name, dept: last.person.dept, gender: last.gender,
      total: last.totalScore, highCount: last.highCount, overall: last.overall.label,
      per: Object.fromEntries(AREA_KEYS.map((k) => [k, last.per[k].score]))
    });
    saveRoster(list);
    renderRoster();
    if (last) $('#print-report').innerHTML = '';
    toast('전사 리포트에 추가했습니다.');
    $('#company-bars').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function addSamples() {
    const list = loadRoster();
    const people = [
      { name: '김정우', dept: '생산1팀', gender: 'male', p: 'high' },
      { name: '이수민', dept: '생산2팀', gender: 'female', p: 'mid' },
      { name: '박준호', dept: '설비팀', gender: 'male', p: 'high' },
      { name: '최은지', dept: '품질팀', gender: 'female', p: 'low' },
      { name: '정민석', dept: '물류팀', gender: 'male', p: 'mid' }
    ];
    people.forEach((pp) => {
      const arr = K.samples[pp.p].answers.slice();
      // 약간의 변형으로 응답자별 차이 생성
      const jitter = arr.map((v, i) => (i % 5 === 0 ? Math.min(4, Math.max(1, v + (pp.p === 'low' ? 1 : -1))) : v));
      const r = computeFrom(jitter, pp.gender);
      list.push({
        name: pp.name, dept: pp.dept, gender: pp.gender,
        total: r.totalScore, highCount: r.highCount, overall: r.overall.label,
        per: Object.fromEntries(AREA_KEYS.map((k) => [k, r.per[k].score]))
      });
    });
    saveRoster(list);
    renderRoster();
    if (last) $('#print-report').innerHTML = '';
    toast('샘플 응답 5명을 추가했습니다.');
  }

  function computeFrom(arr, gender) {
    const saved = { ...answers };
    K.items.forEach((q, i) => { answers[q.no] = arr[i]; });
    const r = compute(gender);
    Object.keys(answers).forEach((k) => delete answers[k]);
    Object.assign(answers, saved);
    return r;
  }

  /* ---------------- print report sheet ---------------- */
  function buildPrintSheet() {
    if (!last) return;
    $('#print-report').innerHTML = printSheetHTML(last, loadRoster());
  }

  function printSheetHTML(r, list) {
    const p = r.person;
    const avg = list.length ? (list.reduce((a, b) => a + b.total, 0) / list.length).toFixed(1) : '—';
    const highN = list.filter((x) => x.overall === '고위험군').length;
    const today = '2026. 11. 29.';

    const rows = AREA_KEYS.map((k) => {
      const x = r.per[k];
      return `<tr><td class="h">${K.areas[k].label}</td><td class="c">${x.n}</td><td class="c"><b>${x.score.toFixed(1)}</b></td>
        <td class="c">${x.cut.h50}</td><td class="c">${x.cut.h25}</td><td class="c">${x.verdict.label}</td></tr>`;
    }).join('') + `<tr><td class="h">총점(8영역 평균)</td><td class="c">${K.items.length}</td><td class="c"><b>${r.totalScore.toFixed(1)}</b></td>
      <td class="c">${K.total[r.gender].h50}</td><td class="c">${K.total[r.gender].h25}</td><td class="c">${r.totalVerdict.label}</td></tr>`;

    const rosterTable = list.length ? `
      <table class="dtable" style="margin-top:6px">
        <thead><tr><th>응답자</th><th>부서</th><th>성별</th><th>총점</th><th>고위험 영역</th><th>판정</th></tr></thead>
        <tbody>${list.map((x) => `<tr><td class="c">${x.name}</td><td class="c">${x.dept}</td><td class="c">${x.gender === 'male' ? '남' : '여'}</td>
          <td class="c">${x.total.toFixed(1)}</td><td class="c">${x.highCount}</td><td class="c">${x.overall}</td></tr>`).join('')}
          <tr style="background:#F8FAFC"><td class="h" colspan="3">전사 평균 / 고위험군</td><td class="c"><b>${avg}</b></td><td class="c">${highN}명</td>
          <td class="c">${list.length}명 중 ${Math.round((highN / list.length) * 100)}%</td></tr>
        </tbody></table>` : '<div style="font-size:8.6pt;color:#64748B">전사 집계 대상 응답이 없습니다. 개인 결과만 보고합니다.</div>';

    const top = priorityAreas(r, 3);
    const adviceBlocks = top.map((k) => `<tr><td class="h">${K.areas[k].label}<br>(${r.per[k].score.toFixed(1)}점)</td>
      <td>${K.advice[k].title} — ${K.advice[k].items.map((t) => t).join(' / ')}</td></tr>`).join('');

    return `
      <div class="sheet">
        <div class="sheet-head">
          <div class="sheet-brand"><span class="mk">S</span> 세이프케어 노트 <span style="font-weight:600;color:#64748B">SafeCare Note</span></div>
          <div class="sheet-meta">문서번호 SCN-KOSS-20261129-01<br>실시일 ${today}<br>결재 ［안전보건관리책임자］</div>
        </div>
        <h1>직무스트레스 평가 결과 보고서</h1>
        <div class="sheet-sub">산업안전보건기준에 관한 규칙 제669조 · 한국인 직무스트레스 측정도구 단축형(KOSS-SF1 26문항 · 8개 영역)</div>

        <table class="dtable">
          <colgroup><col style="width:16%"><col style="width:34%"><col style="width:16%"><col style="width:34%"></colgroup>
          <tr><td class="h">사업장</td><td>(주)한빛정밀</td><td class="h">평가 실시일</td><td>${today}</td></tr>
          <tr><td class="h">평가 대상</td><td>${p.dept} ${p.name} (${p.gender === 'male' ? '남' : '여'}, ${p.age})</td><td class="h">평가 도구</td><td>KOSS-SF1 26문항(8개 영역)</td></tr>
          <tr><td class="h">법적 근거</td><td colspan="3">산업안전보건기준에 관한 규칙 제669조(직무스트레스에 의한 건강장해 예방 조치) — 직무스트레스 요인 평가 및 개선대책 수립·시행</td></tr>
        </table>

        <h2><span class="n">1</span> 개인 결과 요약</h2>
        <div class="${r.overall.key === 'high' ? 'warnbox' : 'note'}" style="margin-top:0">
          <b>종합 판정: ${r.overall.label}</b> (총점 ${r.totalScore.toFixed(1)}점 / 상위 50% ${K.total[r.gender].h50}, 상위 25% ${K.total[r.gender].h25}) —
          고위험 영역 ${r.highCount}개. 최우선 관리 영역은 ${K.areas[top[0]].label}(${r.per[top[0]].score.toFixed(1)}점)입니다.
        </div>
        <table class="dtable">
          <thead><tr><th>평가 영역</th><th>문항수</th><th>환산점수<br>(100점)</th><th>상위 50%<br>기준</th><th>상위 25%<br>기준</th><th>판정</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>

        <h2><span class="n">2</span> 우선 개선 과제</h2>
        <table class="dtable">
          <colgroup><col style="width:20%"><col style="width:80%"></colgroup>
          <thead><tr><th>영역</th><th>개선 대책</th></tr></thead>
          <tbody>${adviceBlocks}</tbody>
        </table>

        <h2><span class="n">3</span> 사후관리 계획 (규칙 제669조 각 호)</h2>
        <table class="dtable">
          <colgroup><col style="width:8%"><col style="width:22%"><col style="width:70%"></colgroup>
          <thead><tr><th>호</th><th>조치</th><th>이행 내용</th></tr></thead>
          <tbody>
            <tr><td class="c">1호</td><td class="h">요인 평가·개선</td><td>본 평가 결과에 따라 업무량·근로시간·휴식 배분 개선대책 수립, 담당자·기한 지정</td></tr>
            <tr><td class="c">2호</td><td class="h">의견 반영</td><td>작업량·작업일정 수립 시 근로자 의견 반영 절차 운영</td></tr>
            <tr><td class="c">3호</td><td class="h">근로시간 개선</td><td>작업과 휴식의 적절한 배분, 순환작업·단축 휴식 도입</td></tr>
            <tr><td class="c">4호</td><td class="h">복지 지원</td><td>근로시간 외 활동(건강관리·가족돌봄)에 대한 복지 차원 지원</td></tr>
            <tr><td class="c">5호</td><td class="h">배치·설명</td><td>건강진단·상담자료 참고 업무 배치, 결과·대비책 설명</td></tr>
            <tr><td class="c">6호</td><td class="h">건강증진</td><td>뇌심혈관 발병위험도 평가, 금연·고혈압 관리 프로그램</td></tr>
            <tr><td class="c">-</td><td class="h">연계·재평가</td><td>고위험군 근로자건강센터(1577-6497) 상담 연계 · 6개월 후 재평가</td></tr>
          </tbody>
        </table>

        <h2><span class="n">4</span> 전사 집계</h2>
        ${rosterTable}

        <div style="display:flex;justify-content:space-between;margin-top:12px;font-size:8.4pt;color:#475569">
          <div>작성자(보건관리자) ____________ (서명)</div>
          <div>안전보건관리책임자 ____________ (서명)</div>
          <div>보존기간 3년</div>
        </div>

        <div class="doc-foot">
          <span>세이프케어 노트 자동 생성 · 본 결과는 자가 점검용이며 의학적 진단을 대체하지 않습니다.</span>
          <span>SCN-KOSS-20261129-01</span>
        </div>
      </div>`;
  }

  /* ---------------- init ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    renderQuestions();
    updateProgress();
    renderRoster();

    $$('[data-sample]').forEach((b) => b.addEventListener('click', () => {
      fillAnswers(K.samples[b.dataset.sample].answers);
      $('#r-name').value = { low: '한지우', mid: '오세훈', high: '김민철' }[b.dataset.sample];
      $('#r-dept').value = { low: '품질팀', mid: '영업팀', high: '생산2팀' }[b.dataset.sample];
      toast(`샘플(${K.samples[b.dataset.sample].label}) 응답을 채웠습니다. ‘진단 결과 계산’을 눌러 주세요.`);
      if (b.dataset.sample === 'high') document.querySelector('input[name="gender"][value="male"]').checked = true;
    }));

    $('#btn-reset').addEventListener('click', () => {
      answersClear();
      document.getElementById('result').style.display = 'none';
      const bar = document.getElementById('calc-bar');
      if (bar) { bar.style.position = 'sticky'; bar.style.marginTop = '6px'; }
      toast('응답을 초기화했습니다.');
    });

    $('#btn-calc').addEventListener('click', () => {
      const n = Object.keys(answers).length;
      if (n < K.items.length) {
        const missing = K.items.filter((q) => !answers[q.no]).map((q) => q.no);
        toast(`응답하지 않은 문항이 ${K.items.length - n}개 있습니다 (${missing.slice(0, 6).join(', ')}${missing.length > 6 ? ' 외' : ''}).`);
        const first = document.querySelector(`input[name="q${missing[0]}"]`);
        if (first) first.closest('.q').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const gender = document.querySelector('input[name="gender"]:checked').value;
      const r = compute(gender);
      renderResult(r);
      buildPrintSheet();
      toast('진단이 완료되었습니다. 영역별 결과와 사후관리 권고문을 확인하세요.');
      setTimeout(() => document.getElementById('result').scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    });

    $('#btn-save').addEventListener('click', addCurrent);
    $('#btn-add-sample5').addEventListener('click', addSamples);
    $('#btn-clear-roster').addEventListener('click', () => {
      saveRoster([]); renderRoster(); toast('전사 응답 목록을 비웠습니다.');
    });
    $('#btn-print-report').addEventListener('click', () => {
      if (!last) { toast('먼저 진단 결과를 계산해 주세요.'); return; }
      buildPrintSheet();
      setTimeout(() => { window.print(); toast('인쇄 대화상자에서 ‘PDF로 저장’을 선택하세요.'); }, 150);
    });
  });
})();
