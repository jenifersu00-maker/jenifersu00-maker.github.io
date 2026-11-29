/* SafeCare Note — 사업장 데이터 관리
   · 사업장 저장/조회, 견적 계산, 응답 저장, 집계, 샘플 데이터, 직원용 설문 모드
   · 데모이므로 모든 데이터는 이 브라우저의 localStorage에만 저장된다(서버 전송 없음). */
window.WS = (function () {
  'use strict';
  const K = window.KOSS_DATA;
  const AREA_KEYS = Object.keys(K.areas);
  const KEY = 'scn.sites.v1';
  const RKEY = (id) => `scn.resp.${id}`;
  const DKEY = 'scn.demo.serial';

  /* ---------------- 상품·단가 ---------------- */
  const PRODUCTS = {
    annual: {
      id: 'annual', name: '연 1회 일괄 측정 패키지', short: '연 1회 패키지',
      base: 190000, perHead: 4900, unit: '건',
      desc: '연 1회 온라인 설문 · 사업장 종합보고서 1건 · 결과 대시보드 12개월 보관',
      cycle: '연 1회'
    },
    semi: {
      id: 'semi', name: '반기 2회 측정 패키지', short: '반기 2회 패키지',
      base: 290000, perHead: 7900, unit: '건',
      desc: '반기 2회(연 2회) 설문 · 사업장 종합보고서 2건 · 개선계획 점검 2회',
      cycle: '반기 2회'
    },
    monthly: {
      id: 'monthly', name: '월 구독 (상시 측정·대시보드)', short: '월 구독',
      base: 99000, perHead: 900, unit: '월',
      desc: '상시 설문 링크 · 대시보드 실시간 갱신 · 월 1회 운영 리포트 (최소 3개월)',
      cycle: '월'
    }
  };

  function discountRate(heads) {
    if (heads >= 300) return 0.10;
    if (heads >= 100) return 0.05;
    return 0;
  }

  function quote(productId, heads) {
    const p = PRODUCTS[productId] || PRODUCTS.annual;
    const n = Math.max(0, Math.min(5000, Math.round(Number(heads) || 0)));
    const headAmount = n * p.perHead;
    const subtotal = p.base + headAmount;
    const rate = discountRate(n);
    const discount = Math.round(subtotal * rate);
    const supply = subtotal - discount;
    const vat = Math.round(supply * 0.1);
    return {
      product: p, heads: n, base: p.base, perHead: p.perHead, headAmount,
      subtotal, discountRate: rate, discount, supply, vat, total: supply + vat,
      perHeadEffective: n ? Math.round(supply / n) : 0
    };
  }

  /* ---------------- 저장소 ---------------- */
  function readJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (e) { return false; }
  }

  const sites = () => readJSON(KEY, []);
  function saveSites(list) { return writeJSON(KEY, list); }
  function get(id) { return sites().find((s) => s.id === id) || null; }
  function upsert(site) {
    const list = sites();
    const i = list.findIndex((s) => s.id === site.id);
    if (i >= 0) list[i] = { ...list[i], ...site };
    else list.unshift(site);
    saveSites(list);
    return site;
  }
  function remove(id) {
    saveSites(sites().filter((s) => s.id !== id));
    localStorage.removeItem(RKEY(id));
  }

  const responses = (id) => readJSON(RKEY(id), []);
  function saveResponses(id, list) { return writeJSON(RKEY(id), list); }
  function addResponse(id, resp) {
    const list = responses(id);
    list.push(resp);
    saveResponses(id, list);
    return resp;
  }
  function clearResponses(id) { saveResponses(id, []); }

  function serial(prefix) {
    const n = (readJSON(DKEY, 0) || 0) + 1;
    writeJSON(DKEY, n);
    return `${prefix}-${String(n).padStart(4, '0')}`;
  }

  /* ---------------- 채점 (koss.js와 동일 규칙) ---------------- */
  function verdictOf(score, cut) {
    if (score >= cut.h25) return { key: 'high', label: '고위험군', tone: 'red', color: '#DC2626' };
    if (score >= cut.h50) return { key: 'mid', label: '잠재위험군', tone: 'amber', color: '#F59E0B' };
    return { key: 'low', label: '양호', tone: 'green', color: '#0E9F6E' };
  }

  function score(answers, gender) {
    const per = {};
    AREA_KEYS.forEach((key) => {
      const its = K.items.filter((i) => i.area === key);
      let sum = 0;
      its.forEach((i) => { sum += i.reverse ? 5 - answers[i.no - 1] : answers[i.no - 1]; });
      const n = its.length;
      const s = Math.round(((sum - n) / (3 * n)) * 1000) / 10;
      per[key] = { score: s, n, cut: K.areas[key][gender], verdict: verdictOf(s, K.areas[key][gender]) };
    });
    const total = Math.round((AREA_KEYS.reduce((a, k) => a + per[k].score, 0) / AREA_KEYS.length) * 10) / 10;
    const totalVerdict = verdictOf(total, K.total[gender]);
    const highCount = AREA_KEYS.filter((k) => per[k].verdict.key === 'high').length;
    const overall = (totalVerdict.key === 'high' || highCount >= 3) ? 'high'
      : (totalVerdict.key === 'mid' || highCount >= 1) ? 'mid' : 'low';
    return {
      per, total, totalVerdict, highCount, overall,
      perScores: Object.fromEntries(AREA_KEYS.map((k) => [k, per[k].score]))
    };
  }

  /* 기존 koss.js 결과(per 객체)와 호환되는 요약 만들기 */
  function summarize(answers, gender) {
    const r = score(answers, gender);
    return {
      per: r.perScores, total: r.total, highCount: r.highCount, overall: r.overall,
      totalVerdict: r.totalVerdict.key
    };
  }

  /* ---------------- 집계 ---------------- */
  function aggregate(site) { return aggregateList(site, responses(site.id)); }

  /* 응답 배열을 직접 받아 집계한다(미리보기·샘플 보고서용 — 저장소를 건드리지 않음) */
  function aggregateList(site, list) {
    list = list || [];
    const target = Math.max(1, site.headcount || 1);
    const n = list.length;
    const base = {
      site, list, n, target,
      rate: Math.min(100, Math.round((n / target) * 1000) / 10),
      counts: { high: 0, mid: 0, low: 0 },
      avgTotal: 0, areas: [], depts: [], genders: [], ages: [],
      topAreas: []
    };
    if (!n) return base;

    list.forEach((r) => { base.counts[r.overall] = (base.counts[r.overall] || 0) + 1; });
    base.avgTotal = round1(list.reduce((a, r) => a + r.total, 0) / n);
    base.highRatio = Math.round((base.counts.high / n) * 1000) / 10;
    base.midRatio = Math.round((base.counts.mid / n) * 1000) / 10;
    base.lowRatio = Math.round((base.counts.low / n) * 1000) / 10;

    base.areas = AREA_KEYS.map((k) => {
      const avg = round1(list.reduce((a, r) => a + (r.per[k] || 0), 0) / n);
      const cut = K.areas[k].male;
      return {
        key: k, label: K.areas[k].label, n: K.areas[k].n, avg,
        h50: cut.h50, h25: cut.h25, verdict: verdictOf(avg, cut),
        highN: list.filter((r) => (r.per[k] || 0) >= cut.h25).length
      };
    });
    base.topAreas = base.areas.slice()
      .sort((a, b) => (b.verdict.key === 'high' ? 1 : 0) - (a.verdict.key === 'high' ? 1 : 0) || b.avg - a.avg)
      .slice(0, 3);

    // 부서별
    const deptMap = {};
    list.forEach((r) => {
      const d = r.dept || '미지정';
      deptMap[d] = deptMap[d] || { name: d, list: [] };
      deptMap[d].list.push(r);
    });
    base.depts = Object.values(deptMap).map((g) => {
      const cnt = { high: 0, mid: 0, low: 0 };
      g.list.forEach((r) => { cnt[r.overall] = (cnt[r.overall] || 0) + 1; });
      const avg = round1(g.list.reduce((a, r) => a + r.total, 0) / g.list.length);
      const areaAvg = AREA_KEYS.map((k) => ({
        key: k, label: K.areas[k].label,
        avg: round1(g.list.reduce((a, r) => a + (r.per[k] || 0), 0) / g.list.length)
      }));
      const top = areaAvg.slice().sort((a, b) => b.avg - a.avg)[0];
      const cut = K.total.male;
      return {
        name: g.name, n: g.list.length, avg, counts: cnt,
        highRatio: Math.round((cnt.high / g.list.length) * 1000) / 10,
        topArea: top, areaAvg,
        verdict: verdictOf(avg, cut)
      };
    }).sort((a, b) => b.avg - a.avg);

    // 성별
    base.genders = [
      { key: 'male', label: '남성' }, { key: 'female', label: '여성' }
    ].map((g) => {
      const sub = list.filter((r) => r.gender === g.key);
      const cnt = { high: 0, mid: 0, low: 0 };
      sub.forEach((r) => { cnt[r.overall] = (cnt[r.overall] || 0) + 1; });
      return {
        ...g, n: sub.length,
        avg: sub.length ? round1(sub.reduce((a, r) => a + r.total, 0) / sub.length) : 0,
        counts: cnt,
        highRatio: sub.length ? Math.round((cnt.high / sub.length) * 1000) / 10 : 0,
        ratio: Math.round((sub.length / n) * 1000) / 10,
        areaAvg: areaAvgOf(sub)
      };
    });

    // 연령대
    const AGES = ['20대', '30대', '40대', '50대 이상'];
    base.ages = AGES.map((age) => {
      const sub = list.filter((r) => r.age === age);
      const cnt = { high: 0, mid: 0, low: 0 };
      sub.forEach((r) => { cnt[r.overall] = (cnt[r.overall] || 0) + 1; });
      return {
        label: age, n: sub.length,
        avg: sub.length ? round1(sub.reduce((a, r) => a + r.total, 0) / sub.length) : 0,
        counts: cnt,
        highRatio: sub.length ? Math.round((cnt.high / sub.length) * 1000) / 10 : 0,
        ratio: Math.round((sub.length / n) * 1000) / 10,
        areaAvg: areaAvgOf(sub)
      };
    }).filter((x) => x.n > 0 || true);

    return base;
  }

  const round1 = (v) => Math.round(v * 10) / 10;

  function areaAvgOf(sub) {
    const out = {};
    AREA_KEYS.forEach((k) => {
      out[k] = sub.length ? round1(sub.reduce((a, r) => a + (r.per[k] || 0), 0) / sub.length) : 0;
    });
    return out;
  }

  /* ---------------- 샘플 응답 생성 (데모) ---------------- */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 부서별 목표 스트레스 수준(mu: 문항 평균 응답 1~4)과 인원 비중
  const DEPT_PROFILE = [
    { name: '생산1팀', mu: 2.58, w: 0.28 },
    { name: '생산2팀', mu: 2.42, w: 0.22 },
    { name: '물류팀', mu: 2.50, w: 0.16 },
    { name: '품질관리팀', mu: 2.16, w: 0.14 },
    { name: '사무관리팀', mu: 1.88, w: 0.20 }
  ];

  // 영역별 편차(사업장 특성 가정) — 차트가 영역 차이를 보여주도록
  const AREA_BIAS = {
    physenv: 0.26, demand: 0.18, control: -0.12, relation: 0.06,
    jobinsec: -0.06, system: -0.14, reward: -0.04, culture: 0.10
  };
  const PHYSICAL_DEPTS = ['생산1팀', '생산2팀', '물류팀'];

  function makeAnswers(rnd, mu, personOffset, deptName) {
    // mu: 부서 평균 응답 수준, personOffset: 개인차
    return K.items.map((it) => {
      const bias = (AREA_BIAS[it.area] || 0) + (it.area === 'physenv' && PHYSICAL_DEPTS.includes(deptName) ? 0.28 : 0);
      const x = mu + bias + personOffset + (rnd() - 0.5) * 0.75;
      let v = Math.round(Math.min(4, Math.max(1, x)));
      // 역코딩 문항은 스트레스가 높을수록 낮은 점수(1~2)가 나오게 뒤집는다
      if (it.reverse) v = 5 - v;
      return Math.min(4, Math.max(1, v));
    });
  }

  function sampleResponses(site, count) {
    const depts = (site.departments && site.departments.length
      ? site.departments.map((name) => {
        const found = DEPT_PROFILE.find((d) => d.name === name);
        return found || { name, p: 0.3, w: 1 / site.departments.length };
      })
      : DEPT_PROFILE);
    const totalW = depts.reduce((a, d) => a + (d.w || 0.2), 0);
    const norm = depts.map((d) => ({ ...d, mu: d.mu || 2.5, w: (d.w || 0.2) / totalW }));
    const rnd = mulberry32(hash(site.id) + count);
    const out = [];
    const now = Date.now();
    // 부서별 인원을 먼저 배분해 모든 부서에 최소 1명이 들어가게 한다
    const slots = [];
    norm.forEach((d, idx) => {
      const k = Math.max(1, Math.round(d.w * count));
      for (let j = 0; j < k; j++) slots.push(idx);
    });
    while (slots.length < count) slots.push(Math.floor(rnd() * norm.length));
    while (slots.length > count) slots.splice(Math.floor(rnd() * slots.length), 1);
    for (let i = 0; i < count; i++) {
      const d = norm[slots[i]];
      const gender = rnd() < 0.62 ? 'male' : 'female';
      const ages = ['20대', '30대', '40대', '50대 이상'];
      const age = ages[Math.min(3, Math.floor(rnd() * 2.4 + rnd() * 1.8))];
      const personOffset = ((rnd() + rnd() + rnd()) / 3 - 0.5) * 0.62;
      const answers = makeAnswers(rnd, d.mu + (gender === 'female' ? 0.04 : 0), personOffset, d.name);
      const s = summarize(answers, gender);
      out.push({
        id: `R-${String(i + 1).padStart(3, '0')}`,
        dept: d.name, gender, age,
        answers,
        per: s.per, total: s.total, highCount: s.highCount, overall: s.overall,
        submittedAt: new Date(now - Math.floor(rnd() * 6 * 86400000)).toISOString(),
        demo: true
      });
    }
    return out;
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < String(str).length; i++) { h ^= String(str).charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0);
  }

  /* ---------------- 사업장 id·링크·안내문 ---------------- */
  function makeId(name) {
    const ascii = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 14);
    const rnd = Math.random().toString(36).slice(2, 6);
    return `${ascii || 'site'}-${rnd}`;
  }

  function surveyUrl(site, opts) {
    const base = (opts && opts.absolute) ? location.href.replace(/[^/]*$/, '') : '';
    const q = new URLSearchParams();
    q.set('site', site.id);
    q.set('name', site.name || '');
    return `${base}stress.html?${q.toString()}`;
  }

  function noticeText(site, opts) {
    opts = opts || {};
    const url = surveyUrl(site, { absolute: true });
    const due = opts.due || '12월 12일(금)';
    const mins = 3;
    return [
      `[${site.name}] 직무스트레스 자가진단 안내`,
      '',
      `안녕하세요. ${site.name} 보건관리 담당자입니다.`,
      `산업안전보건기준에 관한 규칙 제669조(직무스트레스에 의한 건강장해 예방 조치)에 따라`,
      `${site.cycleLabel || '연 1회'} 직무스트레스 요인 평가를 실시합니다.`,
      '',
      `· 대상: ${site.name} 전 직원 (${site.headcount}명)`,
      `· 기간: ${due}까지`,
      `· 소요시간: 약 ${mins}분 (26문항)`,
      `· 응답방식: 무기명 — 이름·연락처를 받지 않으며, 결과는 사업장 전체 통계로만 집계됩니다.`,
      '',
      `▶ 설문 바로가기: ${url}`,
      '',
      '휴대폰 카메라로 아래 QR을 찍어도 참여할 수 있습니다. (사내 게시판 부착용)',
      '',
      `문의: ${site.contactName || '보건관리자'}${site.contactPhone ? ' · ' + site.contactPhone : ''}`,
      '',
      '※ 본 설문은 의학적 진단이 아니며, 개인 결과는 본인 외에 공개되지 않습니다.'
    ].join('\n');
  }

  function payLabel(method) {
    return { card: '신용·체크카드', bank: '가상계좌(계좌이체)', invoice: '세금계산서(후불)' }[method] || method;
  }

  /* ---------------- 직원용 설문 모드 (stress.html?site=...) ---------------- */
  function bootEmployeeMode() {
    const params = new URLSearchParams(location.search);
    const siteId = params.get('site');
    if (!siteId) return false;
    const site = get(siteId) || {
      id: siteId, name: params.get('name') || '우리 사업장',
      headcount: 0, departments: [], cycleLabel: '연 1회'
    };
    document.body.classList.add('employee');
    document.title = `${site.name} 직무스트레스 자가진단 · 세이프케어 노트`;

    const setText = (sel, txt) => { const el = document.querySelector(sel); if (el) el.textContent = txt; };
    setText('#emp-site-name', site.name);
    setText('#emp-site-meta', site.headcount
      ? `대상 ${site.headcount}명 · ${site.cycleLabel || '연 1회'} 실시 · 약 3분`
      : `약 3분 · 26문항 · 무기명`);

    // 부서 선택
    const sel = document.querySelector('#emp-dept');
    if (sel) {
      const depts = (site.departments && site.departments.length)
        ? site.departments : ['생산1팀', '생산2팀', '물류팀', '품질관리팀', '사무관리팀', '기타'];
      sel.innerHTML = `<option value="">부서를 선택하세요</option>` +
        depts.map((d) => `<option value="${d}">${d}</option>`).join('') +
        `<option value="기타">기타</option>`;
    }

    // 진행률
    const updateEmpProgress = () => {
      const n = document.querySelectorAll('#q-host input[type=radio]:checked').length;
      setText('#emp-progress-text', `${n} / 26`);
      const bar = document.querySelector('#emp-progress-bar');
      if (bar) bar.style.width = `${(n / 26) * 100}%`;
      const btn = document.querySelector('#emp-submit');
      if (btn) btn.disabled = n < 26;
    };
    document.querySelectorAll('#q-host input[type=radio]').forEach((r) =>
      r.addEventListener('change', updateEmpProgress));
    updateEmpProgress();

    const submit = document.querySelector('#emp-submit');
    if (submit) submit.addEventListener('click', () => {
      const answers = [];
      for (let no = 1; no <= 26; no++) {
        const el = document.querySelector(`#q-host input[name="q${no}"]:checked`);
        if (!el) {
          window.SCN.toast(`응답하지 않은 문항이 있습니다 (${no}번).`);
          const q = document.querySelector(`#q-host input[name="q${no}"]`);
          if (q) q.closest('.q').scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        answers.push(Number(el.value));
      }
      const deptEl = document.querySelector('#emp-dept');
      const dept = deptEl ? deptEl.value : '기타';
      if (!dept) { window.SCN.toast('부서를 선택해 주세요.'); deptEl.focus(); return; }
      const gender = (document.querySelector('#emp-form input[name="gender"]:checked') ||
        document.querySelector('input[name="gender"]:checked') || {}).value || 'male';
      const age = (document.querySelector('#emp-age') || {}).value || '40대';
      const s = summarize(answers, gender);
      const resp = {
        id: `R-${String(responses(siteId).length + 1).padStart(3, '0')}`,
        dept, gender, age, answers,
        per: s.per, total: s.total, highCount: s.highCount, overall: s.overall,
        submittedAt: new Date().toISOString()
      };
      addResponse(siteId, resp);
      ['#emp-form', '#q-host', '#emp-bar'].forEach((sel) => {
        const el = document.querySelector(sel);
        if (el) el.style.display = 'none';
      });
      const done = document.querySelector('#emp-done');
      done.style.display = 'block';
      setText('#emp-done-id', resp.id);
      setText('#emp-done-dept', dept);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const again = document.querySelector('#emp-again');
    if (again) again.addEventListener('click', () => {
      document.querySelectorAll('#q-host input[type=radio]').forEach((r) => { r.checked = false; });
      document.querySelector('#emp-form').style.display = 'block';
      const q = document.querySelector('#q-host');
      if (q) q.style.display = '';
      const bar = document.querySelector('#emp-bar');
      if (bar) bar.style.display = 'flex';
      document.querySelector('#emp-done').style.display = 'none';
      updateEmpProgress();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    return true;
  }

  return {
    PRODUCTS, quote, discountRate, payLabel,
    sites, get, upsert, remove, saveSites,
    responses, addResponse, clearResponses, saveResponses,
    serial, score, summarize, aggregate, aggregateList,
    sampleResponses, makeId, surveyUrl, noticeText, bootEmployeeMode
  };
})();
