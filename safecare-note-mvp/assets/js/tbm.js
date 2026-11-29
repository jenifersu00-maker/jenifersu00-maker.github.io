/* SafeCare Note — AI TBM 일지 · 법정 안전보건교육일지 생성기
   입력값 → 문서 생성 → A4 인쇄/PDF. 외부 라이브러리 없이 동작합니다. */
(function () {
  'use strict';
  const { $, $$, toast } = window.SCN;
  const DATA = window.TBM_DATA;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');

  const state = {
    trade: 'construction',
    hazards: [],
    doc: null
  };

  /* ---------------- form ---------------- */
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  function dateKo(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    const wd = ['일', '월', '화', '수', '목', '금', '토'][new Date(y, m - 1, d).getDay()];
    return `${y}. ${pad(m)}. ${pad(d)}. (${wd})`;
  }

  function form() {
    return {
      company: $('#f-company').value.trim() || '(주)한빛정밀',
      site: $('#f-site').value.trim() || DATA.trades[state.trade].siteDefault,
      trade: state.trade,
      date: $('#f-date').value || todayISO(),
      time: $('#f-time').value || '07:30',
      weather: $('#f-weather').value,
      temp: Number($('#f-temp').value),
      people: Number($('#f-people').value) || 0,
      supervisor: $('#f-supervisor').value.trim() || DATA.trades[state.trade].supervisor,
      place: $('#f-place').value.trim() || '현장 작업 전 회의장',
      work: $('#f-work').value.trim(),
      minutes: Number($('#f-minutes').value) || 10,
      hazards: state.hazards.slice()
    };
  }

  /* ---------------- hazard chips ---------------- */
  function renderHazardChips(keep) {
    const rec = DATA.trades[state.trade].hazards;
    if (!keep) state.hazards = rec.slice(0, 4);
    const all = Object.keys(DATA.hazards);
    const host = $('#hazard-chips');
    host.innerHTML = all.map((h) => {
      const on = state.hazards.includes(h);
      const isRec = rec.includes(h);
      return `<button type="button" class="chip ${on ? 'on' : ''}" data-h="${esc(h)}" aria-pressed="${on}">
        ${on ? '✓ ' : ''}${esc(h)}${isRec ? '' : ''}
      </button>`;
    }).join('');
    $$('#hazard-chips .chip').forEach((b) => {
      b.addEventListener('click', () => {
        const h = b.dataset.h;
        if (state.hazards.includes(h)) state.hazards = state.hazards.filter((x) => x !== h);
        else state.hazards.push(h);
        renderHazardChips(true);
        updateCount();
      });
    });
    updateCount();
  }
  function updateCount() {
    const el = $('#hazard-count');
    if (el) el.textContent = `${state.hazards.length}개 선택`;
  }

  function setTrade(key, keepHazards) {
    state.trade = key;
    const t = DATA.trades[key];
    $$('#trade-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.trade === key));
    $('#trade-hint').textContent = t.hint;
    $('#f-site').placeholder = t.siteDefault;
    $('#f-supervisor').placeholder = t.supervisor;
    renderWorkChips();
    renderHazardChips(keepHazards);
    // 날씨별 체감온도 기본값 보정
    const w = DATA.weather[$('#f-weather').value];
    if (w && $('#f-temp').value === '') $('#f-temp').value = w.defaultTemp;
  }

  function renderWorkChips() {
    const t = DATA.trades[state.trade];
    $('#work-chips').innerHTML = t.works
      .map((w) => `<button type="button" class="chip" data-w="${esc(w)}">${esc(w)}</button>`).join('');
    $$('#work-chips .chip').forEach((b) => b.addEventListener('click', () => {
      const cur = $('#f-work').value.trim();
      const w = b.dataset.w;
      if (!cur) $('#f-work').value = w;
      else if (!cur.includes(w)) $('#f-work').value = cur.replace(/[\s,]+$/, '') + ', ' + w;
      toast('오늘의 핵심 작업에 추가했습니다.');
    }));
  }

  /* ---------------- weather helper ---------------- */
  function weatherVerdict(key, temp) {
    if (key === 'heat') {
      if (temp >= 33) {
        return {
          tone: 'red',
          title: `체감온도 ${temp}℃ — 폭염작업(33℃ 이상) 구간`,
          text: '냉방·통풍 조치로도 폭염작업이면 매 2시간 이내에 20분 이상 휴식을 부여해야 합니다(규칙 제560조③).'
        };
      }
      if (temp >= 31) {
        return {
          tone: 'amber',
          title: `체감온도 ${temp}℃ — 폭염작업(31℃ 이상) 해당`,
          text: '냉방·통풍 설비 설치·가동, 작업시간대 조정, 휴식시간 부여 중 하나 이상의 조치가 필요합니다. (규칙 제559조 제4항·제560조 제2항)'
        };
      }
      return { tone: 'green', title: `체감온도 ${temp}℃ — 폭염작업 기준(31℃) 미해당`, text: '다만 온열질환 예방수칙과 음용수·그늘 휴게공간은 유지합니다.' };
    }
    if (key === 'cold' || key === 'snow') {
      if (temp <= -15) return { tone: 'red', title: `체감온도 ${temp}℃ — 한파경보 수준`, text: '옥외 작업 중지·시간대 조정을 검토하고, 근로자 건강 상태를 수시로 확인합니다.' };
      if (temp <= -12) return { tone: 'amber', title: `체감온도 ${temp}℃ — 한파주의보 수준`, text: '작업시간대 조정·단축과 방한장비 지급, 따뜻한 쉼터 개방을 우선 적용합니다.' };
      return { tone: 'amber', title: `체감온도 ${temp}℃ — 한파 대비 단계`, text: '한파특보(아침 최저 영하 12℃/영하 15℃, 2일 이상) 여부를 확인하고 기본수칙을 적용합니다.' };
    }
    if (key === 'wind') return { tone: 'amber', title: '강풍·호우 — 작업 중지 기준 확인', text: '고소·양중 작업은 작업계획서의 중지 기준을 확인하고, 기준 초과 시 작업을 중지합니다.' };
    return { tone: 'green', title: `체감온도 ${temp}℃ — 기상 특이사항 없음`, text: '기본 안전·보건수칙을 유지합니다.' };
  }

  /* ---------------- generation ---------------- */
  function buildDoc() {
    const f = form();
    const t = DATA.trades[f.trade];
    const w = DATA.weather[f.weather];
    const v = weatherVerdict(f.weather, f.temp);
    const d = new Date(f.date + 'T00:00:00');
    const no = `SCN-TBM-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(Math.floor(Math.random() * 89) + 10)}`;

    // AI 요약 문장
    const weatherWord = w.short === '일반' ? '기상 특이사항이 없는 가운데' :
      w.short === '폭염' ? `체감온도 ${f.temp}℃의 폭염 조건에서` :
      (w.short === '한파' || w.short === '폭설') ? `체감온도 ${f.temp}℃의 한파 조건에서` : `${w.label} 상황에서`;
    const summary = `${f.company} ${f.site}에서 ${t.crewWord} ${f.people}명이 「${f.work || '당일 계획 작업'}」을 실시합니다. ` +
      `${weatherWord} 작업이 진행되므로 ${t.label} 공종의 주요 위험요인(${state.hazards.slice(0, 4).join('·')})을 중심으로 작업 전 점검과 교육을 실시합니다.`;

    // 위험요인 행 (문서 밀도를 위해 예방조치는 핵심 3개만)
    const hazardRows = state.hazards.map((h) => {
      const info = DATA.hazards[h];
      return { name: h, type: info.type, duty: info.duty, controls: info.controls.slice(0, 3) };
    });
    // 기상 특화 위험요인은 '3. 기상 조건 대응 보건조치'·'4. 건강 상태 확인'에서 다루므로 위험요인 표에는 중복 기재하지 않는다.

    // 교육 교시
    const eduRows = [
      { topic: '위험성평가 결과 공유', body: `${f.site} 위험성평가에서 확인된 주요 유해·위험요인과 개선대책 이행 상태를 공유`, min: 3 },
      { topic: '작업별 위험요인과 안전작업 방법', body: `${f.work || '당일 작업'} 작업 절차, ${t.focus}`, min: 4 },
      { topic: '기상 조건 대응 보건수칙', body: `${w.label} 대응(체감 ${f.temp}℃): ${w.measures.slice(0, 2).map((m) => m.replace(/<[^>]+>/g, '')).join(' / ')}`, min: 3 },
      { topic: '보호구·안전시설 확인', body: '안전모·안전화·안전대·청력보호구 등 착용 상태 확인, 방호장치·안전난간 이상 유무', min: 2 },
      { topic: '비상상황 대응 및 의견 청취', body: '대피로·119 신고 절차 안내, 근로자 위험요인 제보와 개선 요청 접수', min: 3 }
    ];
    const eduTotal = eduRows.reduce((a, b) => a + b.min, 0);

    state.doc = {
      ...f, w, v, no, summary, hazardRows, eduRows, eduTotal,
      tradeLabel: t.label, crewWord: t.crewWord, focus: t.focus,
      place: f.place, dateText: dateKo(f.date),
      // 반기 이수 현황
      targetHours: f.trade === 'office' ? 6 : 12,
      doneHours: 0
    };
    return state.doc;
  }

  function accumulate(hours) {
    const key = 'scn.edu.' + (form().trade === 'office' ? 'office' : 'field');
    const cur = Number(localStorage.getItem(key) || 0);
    const next = Math.min(99, cur + hours);
    localStorage.setItem(key, String(next));
    return next;
  }

  /* ---------------- render: TBM 일지 ---------------- */
  function renderTBM(d) {
    const rows = d.hazardRows.map((h, i) => `
      <tr>
        <td class="c">${i + 1}</td>
        <td class="h">${esc(h.name)}</td>
        <td class="c">${esc(h.type)}</td>
        <td><ul>${h.controls.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></td>
        <td class="c">□</td>
      </tr>`).join('');

    const measureRows = d.w.measures.slice(0, 4).map((m, i) => `
      <tr><td class="c">${i + 1}</td><td>${m}</td><td class="c">□ 이행</td></tr>`).join('');

    const healthItems = d.w.health.slice(0, 3).map((h) => `<li>${esc(h)}</li>`).join('');
    const checkItems = d.w.checklist.slice(0, 4).map((c) => `<li>${esc(c)}</li>`).join('');

    return `
    <div class="sheet tabpanel" id="doc-tbm">
      <div class="sheet-head">
        <div class="sheet-brand"><span class="mk">S</span> 세이프케어 노트 <span style="font-weight:600;color:#64748B">SafeCare Note</span></div>
        <div class="sheet-meta">
          문서번호 ${esc(d.no)}<br>
          작성일 ${esc(d.dateText)}<br>
          결재 ［안전보건관리책임자］
        </div>
      </div>
      <h1>작업 전 안전점검회의(TBM) 일지</h1>
      <div class="sheet-sub">산업안전보건법 제36조 제4항 · 고용노동부 「작업 전 안전점검회의(TBM) 가이드」 기반</div>

      <table class="dtable" style="margin-bottom:9px">
        <colgroup><col style="width:14%"><col style="width:33%"><col style="width:14%"><col style="width:39%"></colgroup>
        <tr><td class="h">사업장명</td><td>${esc(d.company)}</td><td class="h">현장·작업장</td><td>${esc(d.site)}</td></tr>
        <tr><td class="h">공종</td><td>${esc(d.tradeLabel)}</td><td class="h">작업일시</td><td>${esc(d.dateText)} ${esc(d.time)} ~ ${esc(addMin(d.time, d.minutes))}</td></tr>
        <tr><td class="h">진행자</td><td>${esc(d.supervisor)}</td><td class="h">참석인원</td><td>${d.people}명 (${esc(d.crewWord)})</td></tr>
        <tr><td class="h">회의 장소</td><td>${esc(d.place)}</td><td class="h">날씨·체감온도</td><td>${esc(d.w.label)} · ${d.temp}℃</td></tr>
      </table>

      <h2><span class="n">1</span> 오늘의 작업 내용</h2>
      <div class="note" style="margin-top:0">
        <b>AI 요약</b> — ${esc(d.summary)}
      </div>
      <table class="dtable">
        <colgroup><col style="width:14%"><col style="width:86%"></colgroup>
        <tr><td class="h">금일 작업</td><td>${esc(d.work || '-')} / 작업인원 ${d.people}명 · 작업구역·장비·인원 변경 여부 확인 후 공유 (변경 내용: ____________________)</td></tr>
      </table>

      <h2><span class="n">2</span> 핵심 위험요인 및 예방조치</h2>
      <table class="dtable">
        <colgroup><col style="width:5%"><col style="width:15%"><col style="width:8%"><col style="width:65%"><col style="width:7%"></colgroup>
        <thead><tr><th>No</th><th>위험요인</th><th>구분</th><th>예방조치(작업 전 확인)</th><th>확인</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div style="font-size:6.6pt;color:#64748B;margin-top:2px;line-height:1.35">근거 — ${d.hazardRows.map((h, i) => `${i + 1}. ${esc(h.name)}: ${esc(h.duty)}`).join(' &nbsp;|&nbsp; ')}</div>

      <h2><span class="n">3</span> 기상 조건 대응 보건조치</h2>
      <div class="${d.v.tone === 'red' ? 'warnbox' : 'note'}" style="margin-top:0">
        <b>${esc(d.v.title)}</b> — ${esc(d.v.text)}<br>
        <span style="color:#64748B;font-size:8pt">근거: ${esc(d.w.legal)}</span>
      </div>
      <table class="dtable">
        <colgroup><col style="width:5%"><col style="width:80%"><col style="width:15%"></colgroup>
        <thead><tr><th>No</th><th>조치 사항</th><th>이행 확인</th></tr></thead>
        <tbody>${measureRows}</tbody>
      </table>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start">
        <div>
          <h2><span class="n">4</span> 근로자 건강 상태 확인</h2>
          <table class="dtable">
            <tr>
              <td style="padding:0"><div style="background:#F8FAFC;font-weight:800;text-align:center;padding:3px;border-bottom:1px solid #94A3B8">건강 상태 이상자 확인</div>
                <ul style="margin:4px 4px 4px 0;padding-left:12px">${healthItems}</ul></td>
              <td style="padding:0"><div style="background:#F8FAFC;font-weight:800;text-align:center;padding:3px;border-bottom:1px solid #94A3B8">작업 전 현장 점검</div>
                <ul style="margin:4px 4px 4px 0;padding-left:12px">${checkItems}</ul></td>
            </tr>
            <tr><td colspan="2" style="height:20px">조치 — □ 작업중지 □ 장소 이동 □ 보고 □ 119</td></tr>
            <tr><td colspan="2" style="height:20px">대상자: ____________ / 조치 내용: ____________</td></tr>
          </table>
        </div>
        <div>
          <h2><span class="n">5</span> 당일 안전보건교육 (${d.eduTotal}분)</h2>
          <table class="dtable">
            <colgroup><col style="width:30%"><col style="width:70%"></colgroup>
            ${d.eduRows.map((r) => `<tr><td class="h">${esc(r.topic)}</td><td>${esc(r.body)}</td></tr>`).join('')}
          </table>
        </div>
      </div>

      <h2><span class="n">6</span> 위험요인 제보 · 개선 요청 및 확인 서명</h2>
      <table class="dtable">
        <tr><td class="h" style="width:14%">제보·요청</td><td style="height:22px">1. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 2. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 3. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; 4. &nbsp;</td></tr>
      </table>
      <div style="display:flex;gap:8px;align-items:flex-start;margin-top:3px">
        <table class="dtable" style="width:30%">
          <tr><td class="h">진행자</td><td style="height:26px">${esc(d.supervisor)} (서명)</td></tr>
          <tr><td class="h">안전보건관리책임자</td><td style="height:26px"> </td></tr>
        </table>
        <div style="flex:1">
          <div style="font-size:7pt;color:#475569;margin-bottom:2px">참석자 서명 (${d.people}명 중 기재)</div>
          <div class="sign-grid">
            ${Array.from({ length: 12 }).map(() => '<div></div>').join('')}
          </div>
        </div>
      </div>

      <div class="doc-foot">
        <span>세이프케어 노트 자동 생성 · 산업안전보건법 제36조 제4항(위험성평가 결과 고지·TBM 상시 주지), 제38조(안전조치), 제39조(보건조치)</span>
        <span>${esc(d.no)} / 1·2</span>
      </div>
    </div>`;
  }

  function addMin(hhmm, min) {
    if (!hhmm || !hhmm.includes(':')) return '';
    const [h, m] = hhmm.split(':').map(Number);
    const total = h * 60 + m + min;
    return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
  }

  /* ---------------- render: 교육일지 ---------------- */
  function renderEdu(d) {
    const eduRows = d.eduRows.map((r, i) => `
      <tr><td class="c">${i + 1}</td><td class="h" style="text-align:left">${esc(r.topic)}</td><td>${esc(r.body)}</td><td class="c">TBM<br>구두교육</td><td class="c">${r.min}분</td></tr>`).join('');
    const done = d.doneHours;
    const target = d.targetHours;
    const pct = Math.min(100, Math.round((done / target) * 100));

    return `
    <div class="sheet tabpanel" id="doc-edu">
      <div class="sheet-head">
        <div class="sheet-brand"><span class="mk">S</span> 세이프케어 노트 <span style="font-weight:600;color:#64748B">SafeCare Note</span></div>
        <div class="sheet-meta">
          문서번호 ${esc(d.no.replace('TBM', 'EDU'))}<br>
          작성일 ${esc(d.dateText)}<br>
          결재 ［안전보건관리책임자］
        </div>
      </div>
      <h1>안전보건교육 실시 기록부</h1>
      <div class="sheet-sub">산업안전보건법 제29조 · 시행규칙 별표4(정기교육) · 고용노동부 「작업 전 안전점검회의 교육시간 인정 지침(2024)」 연계</div>

      <table class="dtable" style="margin-bottom:9px">
        <colgroup><col style="width:14%"><col style="width:33%"><col style="width:14%"><col style="width:39%"></colgroup>
        <tr><td class="h">사업장명</td><td>${esc(d.company)}</td><td class="h">교육장소</td><td>${esc(d.place)}</td></tr>
        <tr><td class="h">교육일시</td><td>${esc(d.dateText)} ${esc(d.time)} ~ ${esc(addMin(d.time, d.eduTotal))}</td><td class="h">교육시간</td><td>${d.eduTotal}분 (TBM 연계)</td></tr>
        <tr><td class="h">교육대상</td><td>${esc(d.tradeLabel)} ${esc(d.crewWord)} ${d.people}명</td><td class="h">교육방법</td><td>작업 전 안전점검회의(TBM) 현장 구두교육</td></tr>
        <tr><td class="h">강사·진행자</td><td>${esc(d.supervisor)}</td><td class="h">교육구분</td><td>정기교육(반기) 연계 · ${d.tradeLabel} 공종</td></tr>
      </table>

      <h2><span class="n">1</span> 교육 목적 및 법적 근거</h2>
      <div class="note" style="margin-top:0">
        근로자가 당일 수행하는 작업의 유해·위험요인과 안전한 작업방법을 사전에 교육하여 산업재해를 예방하고,
        산업안전보건법 제29조에 따른 정기 안전보건교육 이수 기록으로 관리합니다.
        정기교육 시간은 시행규칙 별표4에 따라 <b>사무직·판매직 종사자 반기 6시간 이상, 그 밖의 근로자 반기 12시간 이상</b>이며,
        요건을 갖춘 TBM은 정기교육 시간으로 인정받을 수 있습니다(고용노동부 2024년 지침).
      </div>

      <h2><span class="n">2</span> 교육 내용</h2>
      <table class="dtable">
        <colgroup><col style="width:5%"><col style="width:22%"><col style="width:53%"><col style="width:10%"><col style="width:10%"></colgroup>
        <thead><tr><th>순서</th><th>교육 주제</th><th>세부 내용</th><th>방법</th><th>시간</th></tr></thead>
        <tbody>${eduRows}
          <tr><td colspan="2" class="h">합계</td><td class="c">현장 구두교육 · 질의응답 포함</td><td class="c">-</td><td class="c"><b>${d.eduTotal}분</b></td></tr>
        </tbody>
      </table>

      <h2><span class="n">3</span> 교육 결과 확인</h2>
      <table class="dtable">
        <colgroup><col style="width:20%"><col style="width:80%"></colgroup>
        <tr><td class="h">이해도 확인</td><td>□ 구두 질문 3문항(위험요인·보호구·비상조치) 전원 응답 &nbsp; □ 현장 확인 &nbsp; □ 미흡자 재교육</td></tr>
        <tr><td class="h">미흡자 조치</td><td>해당자: ____________ / 재교육 일시: ____________ / 조치 내용: ____________</td></tr>
        <tr><td class="h">개선 요청</td><td>__________________________________________________________________</td></tr>
      </table>

      <h2><span class="n">4</span> 반기 이수 현황 (${esc(d.tradeLabel)} · 목표 ${target}시간)</h2>
      <table class="dtable">
        <tr>
          <td class="h" style="width:16%">누적 이수</td>
          <td>
            <div style="display:flex;align-items:center;gap:8px">
              <div style="flex:1;height:10px;background:#EEF2F7;border-radius:999px;overflow:hidden">
                <div style="width:${pct}%;height:100%;background:#0E9F6E"></div>
              </div>
              <b style="font-size:8.6pt">${done.toFixed(1)} / ${target}시간 (${pct}%)</b>
            </div>
            <div style="font-size:7pt;color:#64748B;margin-top:1px">이번 교육 ${d.eduTotal}분 반영 후 잔여 ${Math.max(0, target - done).toFixed(1)}시간 — 잔여분은 12월 정기교육에서 이수 예정</div>
          </td>
        </tr>
      </table>

      <h2><span class="n">5</span> 교육 참석자 명단</h2>
      <table class="dtable">
        <colgroup><col style="width:5%"><col style="width:14%"><col style="width:19%"><col style="width:12%"><col style="width:5%"><col style="width:14%"><col style="width:19%"><col style="width:12%"></colgroup>
        <thead><tr><th>No</th><th>성명</th><th>소속·직종</th><th>서명</th><th>No</th><th>성명</th><th>소속·직종</th><th>서명</th></tr></thead>
        <tbody>
        ${Array.from({ length: 6 }).map((_, i) => `<tr>
          <td class="c">${i + 1}</td><td style="height:29px"></td><td></td><td></td>
          <td class="c">${i + 7}</td><td></td><td></td><td></td>
        </tr>`).join('')}
        </tbody>
      </table>
      <div style="display:flex;justify-content:space-between;margin-top:3px;font-size:7pt;color:#64748B">
        <span>※ 교육 참석자 본인이 직접 서명하며, 참석자 명단은 교육 실시 사실을 입증하는 기록으로 보존합니다.</span>
        <span>참석 ${d.people}명 중 기재</span>
      </div>

      <h2><span class="n">6</span> 교육 자료 및 사후 확인</h2>
      <table class="dtable">
        <colgroup><col style="width:20%"><col style="width:80%"></colgroup>
        <tr><td class="h">교육 자료</td><td>□ 위험성평가 결과 요약 □ TBM 일지 □ 작업별 안전작업 절차서 □ 보호구 착용 안내 □ 기상 대응 수칙 (배포·게시 확인)</td></tr>
        <tr><td class="h">교육 사진</td><td>□ 현장 교육 사진 첨부 (사진 ________매) — 교육 실시 사실을 뒷받침하는 자료로 보관</td></tr>
        <tr><td class="h">미흡자·개선</td><td>재교육 대상: ____________ / 조치 예정일: ____________ / 개선 요청: ____________________</td></tr>
      </table>

      <div style="display:flex;justify-content:space-between;margin-top:12px;font-size:8pt;color:#475569">
        <div>작성자(관리감독자) ____________ (서명)</div>
        <div>안전보건관리책임자 ____________ (서명)</div>
        <div>보존기간 3년</div>
      </div>

      <div class="doc-foot">
        <span>세이프케어 노트 자동 생성 · 산업안전보건법 제29조(안전보건교육) · 시행규칙 별표4 · 제36조 제4항(위험성평가 결과 고지)</span>
        <span>${esc(d.no.replace('TBM', 'EDU'))} / 2·2</span>
      </div>
    </div>`;
  }

  /* ---------------- actions ---------------- */
  function generate() {
    const f = form();
    if (!f.work) {
      toast('오늘의 핵심 작업을 입력하거나 예시를 눌러 주세요.');
      $('#f-work').focus();
      return;
    }
    if (!state.hazards.length) {
      toast('위험요인을 1개 이상 선택해 주세요.');
      return;
    }
    const btn = $('#btn-generate');
    btn.disabled = true;
    btn.textContent = 'AI가 문서를 작성하고 있습니다…';
    setTimeout(() => {
      const d = buildDoc();
      d.doneHours = accumulate((f.minutes) / 60);
      $('#preview').innerHTML = renderTBM(d) + renderEdu(d);
      $('#doc-no').textContent = d.no;
      $('#btn-print').disabled = false;
      $('#btn-copy').disabled = false;
      btn.disabled = false;
      btn.innerHTML = '✦ AI 일지 다시 생성';
      $('#preview-empty').style.display = 'none';
      // 결과 탭으로 이동
      switchTab('tbm');
      toast('TBM 일지와 안전보건교육일지가 생성되었습니다. 인쇄/PDF로 저장하세요.');
      document.querySelector('.toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 480);
  }

  function switchTab(key) {
    $$('#result-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === key));
    $$('.tabpanel').forEach((p) => {
      const isOn = p.id === 'doc-' + key;
      p.classList.toggle('off', !isOn);
    });
  }

  function copyText() {
    if (!state.doc) return;
    const d = state.doc;
    const lines = [
      `[${d.company} ${d.site}] TBM 일지 — ${d.dateText} ${d.time}`,
      `공종: ${d.tradeLabel} / 참석 ${d.people}명 / 진행 ${d.supervisor}`,
      `날씨: ${d.w.label} 체감 ${d.temp}℃`,
      '',
      `▪ 오늘의 작업: ${d.work}`,
      '',
      '▪ 위험요인 및 예방조치',
      ...d.hazardRows.map((h, i) => `${i + 1}. ${h.name} — ${h.controls.join(' / ')}`),
      '',
      `▪ 기상 대응: ${d.v.title}`,
      ...d.w.measures.map((m) => '- ' + m.replace(/<[^>]+>/g, '')),
      '',
      '▪ 교육 내용',
      ...d.eduRows.map((r) => `- ${r.topic}: ${r.body}`)
    ];
    const text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => toast('문서 요약을 클립보드에 복사했습니다.'),
        () => toast('복사가 차단되었습니다. 브라우저 설정을 확인해 주세요.')
      );
    } else {
      toast('이 브라우저에서는 자동 복사를 지원하지 않습니다.');
    }
  }

  /* ---------------- init ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    $('#f-date').value = todayISO();
    $('#f-temp').value = DATA.weather[$('#f-weather').value].defaultTemp;
    $('#f-work').value = DATA.trades.construction.works[0];

    $$('#trade-tabs button').forEach((b) => b.addEventListener('click', () => setTrade(b.dataset.trade, false)));
    $('#f-weather').addEventListener('change', (e) => {
      const w = DATA.weather[e.target.value];
      $('#f-temp').value = w.defaultTemp;
      $('#weather-desc').innerHTML = `<b>${w.icon} ${w.label}</b> — ${w.legal}`;
    });
    $('#weather-desc').innerHTML = `<b>${DATA.weather.normal.icon} ${DATA.weather.normal.label}</b> — ${DATA.weather.normal.legal}`;

    renderWorkChips();
    renderHazardChips(false);
    $('#btn-generate').addEventListener('click', generate);
    $('#btn-print').addEventListener('click', () => { window.print(); toast('인쇄 대화상자에서 ‘PDF로 저장’을 선택하세요.'); });
    $('#btn-copy').addEventListener('click', copyText);
    $('#btn-sample').addEventListener('click', () => {
      $('#f-company').value = '(주)한빛정밀';
      $('#f-site').value = 'A동 신축공사 현장';
      $('#f-place').value = '현장 1층 안전교육장';
      $('#f-people').value = '24';
      $('#f-work').value = '외부 비계 설치 및 해체, 3층 슬래브 단부 마감';
      $('#f-weather').value = 'cold';
      $('#f-temp').value = '-9';
      $('#f-minutes').value = '14';
      setTrade('construction', false);
      state.hazards = ['추락', '낙하물', '중량물', '끼임·말림'];
      renderHazardChips(true);
      toast('시연용 예시 데이터를 채웠습니다. AI 일지 생성을 눌러 주세요.');
    });
    $$('#result-tabs button').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  });
})();
