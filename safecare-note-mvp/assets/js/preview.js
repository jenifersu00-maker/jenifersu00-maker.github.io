/* SafeCare Note — 결제 전 '사업장 종합보고서' 미리보기
   · 결제를 하지 않은 방문자도 샘플 30명 데이터로 A4 9쪽 보고서를 그대로 확인할 수 있다.
   · 저장소(localStorage)는 건드리지 않는다 — 사업장·응답은 메모리에서만 만든다. */
window.RPREVIEW = (function () {
  'use strict';
  const CH = window.CH;
  const esc = CH.esc;
  const f1 = CH.f1;

  let cache = null;

  /* ---------------- 샘플 사업장 ---------------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function dot(d) { return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; }
  function compact(d) { return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`; }

  function sampleSite() {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      id: 'sample-preview',
      name: '(주)한빛정밀 제2공장',
      industry: '제조',
      headcount: 30,
      departments: ['생산1팀', '생산2팀', '물류팀', '품질관리팀', '사무관리팀'],
      contactName: '김현수',
      contactRole: '보건관리자',
      contactPhone: '010-2345-6789',
      contactEmail: 'manager@hanbit.co.kr',
      productName: '연 1회 일괄 측정 패키지',
      cycleLabel: '연 1회',
      payMethodLabel: '신용·체크카드',
      docNo: `SCN-KOSS-${compact(now)}-S1`,
      orderNo: `SCN-${compact(now)}-SAMPLE`,
      seq: 1,
      periodStart: dot(start),
      periodEnd: dot(end)
    };
  }

  /* ---------------- 모델(샘플 30명) ---------------- */
  function model() {
    if (cache) return cache;
    const site = sampleSite();
    const list = window.WS.sampleResponses(site, 30).map((r, i) => ({
      ...r, id: `S-${String(i + 1).padStart(3, '0')}`
    }));
    const agg = window.WS.aggregateList(site, list);
    cache = { site, agg, list };
    return cache;
  }

  /* ---------------- 미니 그래픽 ---------------- */
  const KEYS = () => Object.keys(window.KOSS_DATA.areas);

  /* ① 표지 & Executive Summary */
  const PAGES = ['표지·결재란', '평가 개요', '전사 결과', '영역·부서 비교', '성별·연령대', '개선 Top 3', '법정 사후관리', '연간 개선계획', '부록·산출근거'];

  function coverMini(site, agg) {
    const K = window.KOSS_DATA;
    const lead = agg.topAreas[0];
    return `<div class="mn-cover">
      <div class="mn-cover-spine"></div>
      <div class="mn-cover-top">
        <div class="mn-brand"><span class="mn-mk">S</span><b>세이프케어 노트</b></div>
        <div class="mn-doc"><span>DOC NO.</span><b>${esc(site.docNo)}</b></div>
      </div>
      <div class="mn-cover-eyebrow">규칙 제669조 · 직무스트레스 요인 평가</div>
      <div class="mn-cover-title">사업장 직무스트레스<br><em>평가 종합보고서</em></div>
      <div class="mn-cover-site">${esc(site.name)}</div>
      <div class="mn-cover-stats">
        <div><span>응답률</span><b>${agg.rate}<small>%</small></b><i>${agg.n} / ${agg.target}명</i></div>
        <div><span>전사 평균 총점</span><b>${f1(agg.avgTotal)}</b><i>상위 25% ${K.total.male.h25}</i></div>
        <div class="hot"><span>고위험군 비율</span><b>${agg.highRatio}<small>%</small></b><i>${agg.counts.high}명 / ${agg.n}명</i></div>
      </div>
      <div class="mn-cover-abs">
        <span>Executive summary</span>
        <p>최우선 개선 영역은 <b>${esc(lead.label)}(${f1(lead.avg)}점)</b>이며, 응답자 ${agg.n}명 중 <b>${agg.counts.high}명</b>이 고위험군으로 판정되었습니다. 본 보고서는 평가 결과와 우선 개선과제·법정 사후관리·연간 개선계획을 수록합니다.</p>
      </div>
      <div class="mn-meta">
        <div><span>평가 도구</span><b>KOSS-SF1 26문항 · 8개 영역</b></div>
        <div><span>평가 기간</span><b>${esc(site.periodStart)} ~ ${esc(site.periodEnd)}</b></div>
        <div><span>대상 / 응답</span><b>${agg.target}명 / ${agg.n}명 (${agg.rate}%)</b></div>
        <div><span>작성 담당</span><b>보건관리자</b></div>
      </div>
      <div class="mn-approve">
        <div><span>작 성</span><b>보건관리자</b></div>
        <div><span>검 토</span><b>안전보건관리책임자</b></div>
        <div><span>승 인</span><b>대표이사</b></div>
      </div>
      <div class="mn-brandline">© 2026 미미스튜디오랩 · 세이프케어 노트 · 본 보고서는 자가 점검·관리 목적이며 의학적 진단을 대체하지 않습니다.</div>
      <div class="mn-pages">
        <div class="mn-pages-h"><span>Contents</span><b>보고서 9쪽 구성</b></div>
        <div class="mn-pages-grid">
          ${PAGES.map((p, i) => `<div><i>${String(i + 1).padStart(2, '0')}</i><span>${p}</span></div>`).join('')}
        </div>
      </div>
    </div>`;
  }

  /* ② 8개 영역 레이더 + 참고치 비교 막대 */
  function areasMini(agg) {
    const K = window.KOSS_DATA;
    const keys = KEYS();
    const radar = CH.radar(keys.map((k) => K.areas[k].short || K.areas[k].label), [
      { name: '전사 평균', color: '#2563EB', values: agg.areas.map((a) => a.avg) },
      { name: '상위 25%', color: '#E11D48', values: agg.areas.map((a) => a.h25), fill: 0, dash: true, dots: false }
    ], { size: 236 });
    const bars = CH.hbar(agg.areas.map((a) => ({
      label: a.label, value: a.avg, tone: a.verdict.key, text: f1(a.avg),
      cuts: [{ value: a.h50, tone: 'h50', label: '상위 50%' }, { value: a.h25, tone: 'h25', label: '상위 25%' }]
    })), { cutLabels: true });
    return `<div class="mn-areas">
      <div class="mn-radar">${radar}
        <div class="mn-key"><span><i class="k-blue"></i>전사 평균</span><span><i class="k-coral"></i>상위 25% 기준(점선)</span></div>
      </div>
      <div class="mn-bars">${bars}</div>
    </div>`;
  }

  /* ③ 부서별 비교 + 8영역 히트맵 */
  function deptsMini(agg) {
    const K = window.KOSS_DATA;
    const keys = KEYS();
    const cols = CH.columns(agg.depts.map((d) => ({
      label: d.name, value: d.avg, tone: d.verdict.key, sub: `${d.n}명`
    })), { height: 176, threshold: K.total.male.h25, label: '부서별 총점' });
    const rows = agg.depts.map((d) => {
      const cells = keys.map((k) => {
        const v = (d.areaAvg.find((x) => x.key === k) || {}).avg || 0;
        const cut = K.areas[k].male;
        const cls = v >= cut.h25 ? 'hh' : v >= cut.h50 ? 'hm' : 'hl';
        return `<span class="cell ${cls}" title="${esc(K.areas[k].label)} ${f1(v)}">${Math.round(v)}</span>`;
      }).join('');
      return `<div class="mn-heat-row"><span class="nm">${esc(d.name)}</span>${cells}<b>${f1(d.avg)}</b></div>`;
    }).join('');
    return `<div class="mn-depts">
      <div class="mn-col">${cols}</div>
      <div class="mn-heat">
        <div class="mn-heat-head"><span></span>${keys.map((k) => `<span>${esc(K.areas[k].short)}</span>`).join('')}<span>총점</span></div>
        ${rows}
        <div class="mn-heat-foot"><span class="chip3 hl">양호</span><span class="chip3 hm">잠재</span><span class="chip3 hh">고위험</span></div>
      </div>
    </div>`;
  }

  /* ④ 법정 사후관리 + 연간 개선계획서 */
  function planMini(site, agg) {
    const K = window.KOSS_DATA;
    const top = agg.topAreas;
    const tasks = [
      ...top.map((a) => ({ t: K.advice[a.key].title, area: a.label, due: '2~6개월', tone: a.verdict.key })),
      { t: '정기 재평가', area: '전 영역', due: '6개월', tone: 'low' },
      { t: '고위험군 관리', area: '개인', due: '상시', tone: 'mid' }
    ];
    return `<div class="mn-plan">
      <div class="mn-top3">
        ${top.map((a, i) => `<div class="mn-top">
          <span class="rk">${i + 1}</span>
          <div class="tx"><b>${esc(a.label)}</b><span>${esc(K.advice[a.key].items[0])}</span></div>
          <em class="tg ${a.verdict.key}">${f1(a.avg)}</em>
        </div>`).join('')}
      </div>
      <div class="mn-legal"><b>규칙 제669조</b> 1호 요인평가 · 2호 의견반영 · 3호 작업·휴식 배분 · 4호 복지지원 · 5호 배치·설명 · 6호 건강증진</div>
      <table class="mn-table">
        <thead><tr><th>No</th><th>개선 과제</th><th>영역</th><th>기한</th><th>1Q</th><th>2Q</th><th>3Q</th><th>4Q</th></tr></thead>
        <tbody>
          ${tasks.map((t, i) => `<tr>
            <td class="c">${i + 1}</td><td>${esc(t.t)}</td><td class="c">${esc(t.area)}</td><td class="c">${t.due}</td>
            ${[0, 1, 2, 3].map((q) => `<td class="c">${i < 3 && q === 0 ? '<i class="ok"></i>' : q === 3 && i === 3 ? '<i class="ok"></i>' : '<i></i>'}</td>`).join('')}
          </tr>`).join('')}
          <tr class="ghost"><td class="c">7</td><td>교육·인식 개선</td><td class="c">관리자</td><td class="c">반기</td><td colspan="4" class="c faded">연간 개선계획서 9개 과제</td></tr>
        </tbody>
      </table>
    </div>`;
  }

  /* ---------------- 4종 카드 ---------------- */
  const CARDS = [
    {
      no: '①', tone: 'indigo', title: '에디토리얼 표지 &amp; Executive Summary', meta: '1쪽 · 결재란 포함',
      foot: '사업장명·응답률·총점·고위험 비율과 작성/검토/승인 결재란까지, 제출용 표지 한 장으로 정리됩니다.'
    },
    {
      no: '②', tone: 'blue', title: '8개 영역 레이더 &amp; 참고치 비교', meta: '3~4쪽 · KOSS-SF1 26문항',
      foot: '전사 평균을 한국인 상위 25% 기준선에 겹쳐, 어느 영역이 위험한지 한눈에 보이게 했습니다.'
    },
    {
      no: '③', tone: 'amber', title: '부서별 직무스트레스 &amp; 8영역 히트맵', meta: '4~5쪽 · 부서·성별·연령',
      foot: '부서별 총점과 8개 영역 히트맵으로 고위험 구간(생산1팀·물류팀)을 색으로 구분합니다.'
    },
    {
      no: '④', tone: 'emerald', title: '법정 사후관리 &amp; 연간 개선계획서', meta: '7~9쪽 · 규칙 제669조',
      foot: '규칙 제669조 6개 호의 사후관리, 우선 개선 Top 3, 9개 과제 연간 계획과 분기 점검표까지 담습니다.'
    }
  ];

  function renderCards(host) {
    if (!host) return;
    const { site, agg } = model();
    const body = [coverMini(site, agg), areasMini(agg), deptsMini(agg), planMini(site, agg)];
    host.innerHTML = CARDS.map((c, i) => `
      <article class="rp-card tone-${c.tone}">
        <div class="rp-card-accent"></div>
        <header class="rp-card-head">
          <span class="rp-no">${c.no}</span>
          <div class="rp-ti"><b>${c.title}</b><span>${c.meta}</span></div>
        </header>
        <div class="rp-canvas">${body[i]}</div>
        <p class="rp-foot">${c.foot}</p>
      </article>`).join('');
  }

  /* ---------------- 9쪽 전체 보기 ---------------- */
  let lastScroll = 0;

  function ensureHost() {
    let host = document.getElementById('rp-full');
    if (host) return host;
    host = document.createElement('div');
    host.id = 'rp-full';
    host.className = 'rp-full no-print';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-label', '샘플 사업장 종합보고서 9쪽 미리보기');
    document.body.appendChild(host);
    return host;
  }

  function open() {
    const { site, agg } = model();
    const host = ensureHost();
    host.innerHTML = `
      <div class="rp-full-panel">
        <div class="rp-full-bar">
          <div class="rp-full-title">
            <span class="rp-sample">샘플 미리보기</span>
            <b>사업장 직무스트레스 평가 종합보고서</b>
            <span>${esc(site.name)} · 샘플 응답 30명 기준 · A4 9쪽</span>
          </div>
          <div class="rp-full-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-rp-close>결제 화면으로 돌아가기</button>
            <button type="button" class="btn btn-primary btn-sm" data-rp-go>이 보고서로 사업장 등록</button>
          </div>
        </div>
        <div class="rp-full-body" id="rp-full-body">
          <div class="rp-tip">아래로 내리면 <b>표지부터 부록까지 9쪽 전체</b>를 실제 발급본과 같은 서식으로 확인할 수 있습니다. 실제 보고서는 우리 사업장 응답으로 채워집니다.</div>
          ${window.REPORT.build(site, agg)}
        </div>
      </div>`;
    lastScroll = window.scrollY;
    host.classList.add('show');
    document.body.classList.add('rp-lock');

    const body = document.getElementById('rp-full-body');
    if (body) body.scrollTop = 0;
    fitSheets();
    window.addEventListener('resize', fitSheets);

    host.querySelector('[data-rp-close]').addEventListener('click', close);
    host.querySelector('[data-rp-go]').addEventListener('click', () => {
      close();
      const form = document.getElementById('onboard-grid');
      if (form) form.style.display = '';
      const target = document.getElementById('f-name');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => target.focus({ preventScroll: true }), 350);
      }
      if (window.SCN && window.SCN.toast) window.SCN.toast('사업장 정보를 입력하고 결제하면 이 보고서가 발급됩니다.');
    });
    host.addEventListener('click', (e) => { if (e.target === host) close(); });
    document.addEventListener('keydown', onKey);
  }

  /* 좁은 화면에서는 A4 서식을 화면 폭에 맞춰 축소한다 */
  function fitSheets() {
    const body = document.getElementById('rp-full-body');
    if (!body) return;
    const avail = body.clientWidth - 24;
    const ratio = Math.min(1, Math.max(0.34, avail / 800));
    body.querySelectorAll('.sheet').forEach((s) => { s.style.zoom = ratio < 0.995 ? ratio.toFixed(3) : ''; });
  }

  function onKey(e) {
    if (e.key === 'Escape') close();
  }

  function close() {
    const host = document.getElementById('rp-full');
    if (!host || !host.classList.contains('show')) return;
    host.classList.remove('show');
    document.body.classList.remove('rp-lock');
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', fitSheets);
    window.scrollTo({ top: lastScroll, behavior: 'auto' });
  }

  function init() {
    renderCards(document.getElementById('rp-cards'));
    const btn = document.getElementById('btn-preview-report');
    if (btn) btn.addEventListener('click', open);
    const btn2 = document.getElementById('btn-preview-report-2');
    if (btn2) btn2.addEventListener('click', open);
    // 사업장이 이미 있는 방문자용(2·3단계에서도 열 수 있게)
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-preview-report]');
      if (t) { e.preventDefault(); open(); }
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  return { open, close, model, renderCards, sampleSite };
})();
