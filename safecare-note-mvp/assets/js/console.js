/* SafeCare Note — 사업장 평가 관리(결제→배포→집계→보고서)
   결제(시뮬레이션) → 전용 설문 링크·QR 발급 → 응답 집계 대시보드 → 사업장 종합보고서 */
(function () {
  'use strict';
  const { $, $$, toast, modal, won, ring } = window.SCN;
  const K = window.KOSS_DATA;
  const AREA_KEYS = Object.keys(K.areas);
  const f1 = window.CH.f1;
  const esc = window.CH.esc;

  const state = {
    siteId: null,
    step: 1,
    product: 'annual',
    pay: 'card',
    paying: false
  };

  const won0 = (n) => won(Math.round(n)) + '원';

  /* 1.5px 스트로크 라인 아이콘 */
  const IC = {
    users: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20"/><circle cx="9" cy="7.5" r="3.2"/><path d="M17 4.2a3.2 3.2 0 0 1 0 6.2M22 20v-1.5a4 4 0 0 0-3-3.8"/></svg>',
    gauge: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 18a9 9 0 1 1 17 0"/><path d="M12 14.5l4-4.5"/><circle cx="12" cy="15" r="1.6"/></svg>',
    alert: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5L2.8 20h18.4L12 4.5z"/><path d="M12 10v4"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/></svg>',
    target: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r=".9" fill="currentColor"/></svg>'
  };

  /* ---------------- 유틸 ---------------- */
  function ymd(d) {
    const x = d ? new Date(d) : new Date();
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  }
  function ymdDot(d) {
    const x = d ? new Date(d) : new Date();
    return `${x.getFullYear()}.${String(x.getMonth() + 1).padStart(2, '0')}.${String(x.getDate()).padStart(2, '0')}`;
  }
  function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  }
  function compact(d) { return ymd(d).replace(/-/g, ''); }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function currentSite() { return state.siteId ? window.WS.get(state.siteId) : null; }

  /* ---------------- 단계 이동 ---------------- */
  function goStep(n) {
    state.step = n;
    $$('#steps .step').forEach((b) => b.classList.toggle('on', Number(b.dataset.step) === n));
    $$('.panel').forEach((p) => { p.style.display = p.id === `panel-${n}` ? 'block' : 'none'; });
    if (n === 2) renderDeploy();
    if (n === 3) renderDashboard();
    if (n === 4) renderReport();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderStepsAvailability() {
    const site = currentSite();
    $$('#steps .step').forEach((b) => {
      const n = Number(b.dataset.step);
      const need = n >= 2;
      b.disabled = need && !site;
      b.classList.toggle('dim', need && !site);
    });
  }

  /* ---------------- 사업장 선택 ---------------- */
  function renderSiteSwitch() {
    const list = window.WS.sites();
    const sel = $('#site-switch');
    if (!sel) return;
    if (!list.length) {
      sel.innerHTML = '<option>개설된 사업장 없음</option>';
      return;
    }
    sel.innerHTML = list.map((s) =>
      `<option value="${s.id}" ${s.id === state.siteId ? 'selected' : ''}>${esc(s.name)} · ${s.headcount}명</option>`).join('');
  }

  function renderSiteList() {
    const list = window.WS.sites();
    const host = $('#site-list-wrap');
    if (!host) return;
    if (!list.length) {
      host.innerHTML = `<div class="note" style="border-radius:12px">
        아직 등록된 사업장이 없습니다. 아래에서 <b>사업장 정보 입력 → 견적 확인 → 결제</b>를 마치면
        전용 설문 링크·QR과 결과 대시보드가 바로 열립니다.
      </div>`;
      return;
    }
    host.innerHTML = `<div class="card card-pad">
      <div class="card-head"><h2>등록된 사업장 ${list.length}곳</h2><span class="hint">이 브라우저에 저장된 사업장</span></div>
      <div class="site-list">${list.map((s) => {
        const agg = window.WS.aggregate(s);
        return `<div class="site-item ${s.id === state.siteId ? 'on' : ''}" data-site="${s.id}">
          <div class="si-main">
            <div class="si-name">${esc(s.name)}</div>
            <div class="si-meta">${esc(s.industry || '-')} · ${s.headcount}명 · ${esc(s.productName)} · ${esc(s.payMethodLabel || '')}</div>
          </div>
          <div class="si-kpi">
            <div><span>응답률</span><b>${agg.rate}%</b></div>
            <div><span>응답</span><b>${agg.n}명</b></div>
            <div><span>결제액</span><b>${s.total ? won0(s.total) : '-'}</b></div>
          </div>
          <div class="si-actions">
            <button class="btn btn-ghost btn-sm" data-go="2" data-site="${s.id}">배포</button>
            <button class="btn btn-ghost btn-sm" data-go="3" data-site="${s.id}">대시보드</button>
            <button class="btn btn-navy btn-sm" data-go="4" data-site="${s.id}">보고서</button>
          </div>
        </div>`;
      }).join('')}</div>
    </div>`;

    $$('#site-list-wrap .site-item').forEach((el) => el.addEventListener('click', (e) => {
      if (e.target.closest('[data-go]')) return;
      state.siteId = el.dataset.site;
      renderSiteSwitch(); renderSiteList(); renderStepsAvailability();
      goStep(2);
    }));
    $$('#site-list-wrap [data-go]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      state.siteId = b.dataset.site;
      renderSiteSwitch(); renderSiteList(); renderStepsAvailability();
      goStep(Number(b.dataset.go));
    }));
  }

  /* ---------------- 상품·견적 ---------------- */
  function heads() {
    const v = Number($('#f-heads').value || 0);
    return Math.max(0, Math.min(5000, Math.round(v)));
  }

  function renderProducts() {
    const host = $('#prod-list');
    if (!host) return;
    host.innerHTML = Object.values(window.WS.PRODUCTS).map((p) => {
      const q = window.WS.quote(p.id, heads());
      return `<label class="prod ${state.product === p.id ? 'on' : ''}" data-prod="${p.id}">
        <input type="radio" name="product" value="${p.id}" ${state.product === p.id ? 'checked' : ''}>
        <div class="prod-body">
          <div class="prod-top"><b>${esc(p.name)}</b><span class="prod-price">${won0(q.supply)}<small> 부가세 별도</small></span></div>
          <div class="prod-desc">${esc(p.desc)}</div>
          <div class="prod-meta">기본료 ${won0(p.base)} + 1인당 ${won0(p.perHead)}</div>
        </div>
      </label>`;
    }).join('');
    $$('#prod-list input[name="product"]').forEach((r) => r.addEventListener('change', () => {
      selectProduct(r.value);
    }));
    // 카드(라벨) 아무 곳이나 눌러도 선택되도록 (포인터·클릭·키보드 모두 대응)
    $$('#prod-list .prod').forEach((el) => {
      const pick = () => { if (state.product !== el.dataset.prod) selectProduct(el.dataset.prod); };
      el.addEventListener('pointerdown', pick);
      el.addEventListener('click', pick);
    });
  }

  function selectProduct(id) {
    if (!window.WS.PRODUCTS[id]) return;
    state.product = id;
    $$('#prod-list .prod').forEach((el) => el.classList.toggle('on', el.dataset.prod === id));
    const radio = document.querySelector(`#prod-list input[name="product"][value="${id}"]`);
    if (radio && !radio.checked) radio.checked = true;
    renderQuote();
  }

  function renderQuote() {
    const q = window.WS.quote(state.product, heads());
    const host = $('#quote-body');
    if (!host) return;
    const disc = q.discountRate
      ? `<tr><td>인원 할인 (${Math.round(q.discountRate * 100)}%)</td><td class="num" style="color:#A9752A">−${won0(q.discount)}</td></tr>`
      : '';
    host.innerHTML = `
      <div class="rcpt-product">
        <div>
          <div class="nm">${esc(q.product.short)} · ${esc(q.product.cycle)}</div>
          <div class="mt">대상 ${q.heads}명 · 1인당 ${won0(q.perHeadEffective)}</div>
        </div>
        <span class="badge ${q.discountRate ? 'green' : ''}">${q.discountRate ? Math.round(q.discountRate * 100) + '% 할인' : '기본가'}</span>
      </div>
      <table class="quote-table">
        <tbody>
          <tr><td>기본료</td><td class="num">${won0(q.base)}</td></tr>
          <tr><td>인원 과금 · ${q.heads}명 × ${won0(q.perHead)}</td><td class="num">${won0(q.headAmount)}</td></tr>
          ${disc}
          <tr class="sub"><td>공급가액</td><td class="num">${won0(q.supply)}</td></tr>
          <tr><td>부가세 (10%)</td><td class="num">${won0(q.vat)}</td></tr>
          <tr class="total"><td>결제 금액</td><td class="num">${won0(q.total)}</td></tr>
        </tbody>
      </table>
      <div class="quote-foot">
        <span>${q.heads >= 300 ? '300인 이상 10% 할인 적용' : q.heads >= 100 ? '100인 이상 5% 할인 적용' : '100인 이상 5% · 300인 이상 10% 할인'}</span>
        <span>부가세 포함가 <b>${won0(q.total)}</b></span>
      </div>`;
    const badge = $('#quote-badge');
    if (badge) badge.textContent = q.product.cycle === '월' ? '월 구독 · 최소 3개월' : '부가세 별도';
  }

  /* ---------------- 결제 ---------------- */
  function setPay(method) {
    state.pay = method;
    $$('#pay-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.pay === method));
    ['card', 'bank', 'invoice'].forEach((m) => {
      const el = $(`#pay-${m}`);
      if (el) el.style.display = m === method ? 'block' : 'none';
    });
  }

  function validate() {
    const name = $('#f-name').value.trim();
    if (!name) return { field: '#f-name', msg: '사업장명을 입력해 주세요.' };
    if (heads() < 5) return { field: '#f-heads', msg: '대상 인원은 5명 이상이어야 합니다.' };
    if (!$('#f-contact').value.trim()) return { field: '#f-contact', msg: '담당자 성함을 입력해 주세요.' };
    if (!$('#f-phone').value.trim()) return { field: '#f-phone', msg: '연락처를 입력해 주세요.' };
    if (state.pay === 'card') {
      const no = $('#c-no').value.replace(/\D/g, '');
      if (no.length < 15) return { field: '#c-no', msg: '카드번호 16자리를 입력해 주세요. (데모: 아무 숫자)' };
      if (!/^\d{2}\/\d{2}$/.test($('#c-exp').value.trim())) return { field: '#c-exp', msg: '유효기간을 MM/YY 형식으로 입력해 주세요.' };
    }
    if (state.pay === 'invoice') {
      if ($('#i-biz').value.replace(/\D/g, '').length !== 10) return { field: '#i-biz', msg: '사업자등록번호 10자리를 입력해 주세요.' };
      if (!$('#i-mail').value.includes('@')) return { field: '#i-mail', msg: '세금계산서 수신 이메일을 입력해 주세요.' };
    }
    return null;
  }

  function doPayment() {
    if (state.paying) return;
    const err = validate();
    if (err) {
      toast(err.msg);
      const el = $(err.field);
      if (el) { el.focus(); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      return;
    }
    state.paying = true;
    const btn = $('#btn-pay');
    const q = window.WS.quote(state.product, heads());
    const prev = btn.textContent;
    btn.disabled = true;
    btn.textContent = state.pay === 'bank' ? '가상계좌 발급 중…' : state.pay === 'invoice' ? '세금계산서 발행 요청 중…' : '카드 결제 승인 중…';

    setTimeout(() => {
      const now = new Date();
      const depts = $('#f-depts').value.split(',').map((s) => s.trim()).filter(Boolean);
      const seq = window.WS.sites().length + 1;
      const site = {
        id: window.WS.makeId($('#f-name').value.trim()),
        name: $('#f-name').value.trim(),
        industry: $('#f-industry').value,
        headcount: heads(),
        departments: depts,
        contactName: $('#f-contact').value.trim(),
        contactRole: $('#f-role').value,
        contactPhone: $('#f-phone').value.trim(),
        contactEmail: $('#f-email').value.trim(),
        product: q.product.id,
        productName: q.product.name,
        cycleLabel: q.product.cycle,
        payMethod: state.pay,
        payMethodLabel: window.WS.payLabel(state.pay),
        payDetail: state.pay === 'card'
          ? `카드 ****-****-****-${$('#c-no').value.replace(/\D/g, '').slice(-4)} · ${$('#c-inst').value}`
          : state.pay === 'bank'
            ? `${$('#b-bank').value} 가상계좌 000-0000-${String(Date.now()).slice(-6)} (데모 즉시 입금처리)`
            : `사업자 ${$('#i-biz').value} · ${$('#i-mail').value.trim()}`,
        orderNo: `SCN-${compact(now)}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
        docNo: `SCN-KOSS-${compact(now)}-${String(seq).padStart(2, '0')}`,
        seq,
        supply: q.supply, vat: q.vat, total: q.total,
        perHead: q.perHead, heads: q.heads,
        paidAt: now.toISOString(),
        periodStart: ymdDot(now),
        periodEnd: ymdDot(addDays(now, q.product.id === 'monthly' ? 30 : 30)),
        surveyOpenedAt: null
      };
      window.WS.upsert(site);
      state.siteId = site.id;
      state.paying = false;
      btn.disabled = false;
      btn.textContent = prev;
      renderSiteSwitch();
      renderSiteList();
      renderStepsAvailability();
      renderPaid(site, q);
      toast('결제가 완료되었습니다. 전용 설문 링크와 QR이 발급되었습니다.');
    }, 1100);
  }

  function renderPaid(site, q) {
    const card = $('#paid-card');
    const url = window.WS.surveyUrl(site, { absolute: true });
    card.innerHTML = `
      <div class="paid-banner">
        <div class="paid-check">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5 11-11"/></svg>
        </div>
        <div style="flex:1;min-width:0">
          <h2 style="font-size:17px;font-weight:800;color:var(--navy);letter-spacing:-.03em">결제 완료 — 사업장 평가를 시작할 수 있습니다</h2>
          <div class="hint">${esc(site.name)} · 주문번호 ${esc(site.orderNo)} · ${esc(site.payMethodLabel)} · ${esc(site.payDetail.split('·')[0].trim())}</div>
        </div>
        <span class="badge green">결제 승인 완료</span>
      </div>
      <div class="grid grid-3" style="margin-bottom:14px">
        <div class="kpi-box"><div class="l">결제 금액</div><div class="v" style="font-size:22px">${won0(site.total)}</div><div class="s">공급가 ${won0(site.supply)} + 부가세 ${won0(site.vat)}</div></div>
        <div class="kpi-box"><div class="l">상품</div><div class="v" style="font-size:15.5px">${esc(site.productName)}</div><div class="s">대상 ${site.headcount}명 · ${esc(site.cycleLabel)}</div></div>
        <div class="kpi-box"><div class="l">평가 기간</div><div class="v" style="font-size:15.5px">${esc(site.periodStart)} ~ ${esc(site.periodEnd)}</div><div class="s">응답 마감 후 자동 집계</div></div>
      </div>
      <div class="url-box" style="margin-bottom:14px"><span class="ub-label">전용 설문 URL</span><code>${esc(url)}</code></div>
      <div style="display:flex;gap:9px;flex-wrap:wrap">
        <button class="btn btn-primary" id="paid-next">다음: 링크·QR 배포하기
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>
        </button>
        <button class="btn btn-ghost" id="paid-copy">링크 복사</button>
        <button class="btn btn-ghost" id="paid-new">새 사업장 개설</button>
      </div>`;
    card.style.display = 'block';
    const form = $('#onboard-grid');
    if (form) form.style.display = 'none';   // 결제 후에는 완료 카드에 집중
    $('#paid-next').addEventListener('click', () => goStep(2));
    $('#paid-copy').addEventListener('click', async () => {
      toast((await copyText(url)) ? '설문 링크를 복사했습니다.' : '복사에 실패했습니다. 링크를 길게 눌러 복사해 주세요.');
    });
    $('#paid-new').addEventListener('click', () => resetOnboarding());
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetOnboarding() {
    state.siteId = null;
    state.product = 'annual';
    state.pay = 'card';
    ['#f-name', '#f-contact', '#f-phone', '#f-email', '#c-no', '#c-exp', '#i-biz', '#i-mail'].forEach((s) => {
      const el = $(s); if (el) el.value = '';
    });
    $('#f-heads').value = 120;
    renderProducts(); renderQuote(); setPay('card');
    renderSiteList(); renderStepsAvailability();
    $('#paid-card').style.display = 'none';
    const form = $('#onboard-grid');
    if (form) form.style.display = '';
    goStep(1);
  }

  /* ---------------- 배포 화면 ---------------- */
  function qrStand(site, svg) {
    return `<div class="qr-stand">
      <div class="qr-stand-top">
        <div class="qs-brand"><span class="mk">S</span> 세이프케어 노트</div>
        <div class="qs-tag">무기명 · 3분</div>
      </div>
      <div class="qr-stand-body">
        <div class="qr-stand-kicker">Workplace Stress Check</div>
        <div class="qr-stand-title">직무스트레스 자가진단</div>
        <div class="qr-stand-org">${esc(site.name)}</div>
        <div class="qr-stand-period">${esc(site.periodStart)} ~ ${esc(site.periodEnd)}</div>
        <div class="qr-stand-qr">${svg}</div>
        <div class="qr-stand-guide"><span class="dotlive"></span>휴대폰 카메라로 QR을 스캔하세요</div>
        <div class="qr-stand-note">이름·연락처를 받지 않는 무기명 조사입니다. 응답은 통계로만 집계됩니다.</div>
      </div>
      <div class="qr-stand-foot"><span>산업안전보건기준에 관한 규칙 제669조</span><b>SafeCare Note</b></div>
    </div>`;
  }

  function renderDeploy() {
    const site = currentSite();
    if (!site) { $('#deploy-head').innerHTML = `<div class="empty">먼저 1단계에서 사업장을 개설해 주세요.</div>`; return; }
    const agg = window.WS.aggregate(site);
    const url = window.WS.surveyUrl(site, { absolute: true });

    $('#deploy-head').innerHTML = `
      <div class="deploy-hero">
        <div>
          <div class="eyebrow">Deployment</div>
          <h2>${esc(site.name)} · 직원 배포</h2>
          <div class="deploy-chips">
            <span class="deploy-chip">결제 완료 <b>${ymdDot(site.paidAt)}</b></span>
            <span class="deploy-chip">상품 <b>${esc(site.productName)}</b></span>
            <span class="deploy-chip">대상 <b>${site.headcount}명</b></span>
            <span class="deploy-chip">평가기간 <b>${esc(site.periodStart)} ~ ${esc(site.periodEnd)}</b></span>
            <span class="deploy-chip">부서 <b>${(site.departments || []).length}개</b></span>
          </div>
        </div>
        <span class="badge green">배포 준비 완료</span>
      </div>
      <div class="deploy-flow">
        <div class="df-step"><span>1</span><div>링크·QR을 사내게시판·카톡방에 배포</div></div>
        <div class="df-step"><span>2</span><div>직원이 3분 안에 26문항 응답(무기명)</div></div>
        <div class="df-step"><span>3</span><div>응답률 60% 이상이면 보고서 발급 권장</div></div>
      </div>`;

    $('#survey-url').innerHTML = `<span class="ub-label">stress.html?site=${esc(site.id)}</span>
      <code id="survey-url-text">${esc(url)}</code>`;
    const open = $('#btn-open-url');
    open.href = url;
    open.textContent = '직원 화면으로 열기';

    // QR — 인쇄용 스탠드 카드
    const qr = window.SCNQR.matrix(url);
    $('#qr-host').innerHTML = qrStand(site,
      window.SCNQR.svg(url, { size: 240, margin: 5, dark: '#0B1324', label: `${site.name} 직무스트레스 설문 QR` }));
    const ver = $('#qr-ver');
    if (ver) ver.textContent = `QR v${qr.version} · 오류정정 M`;

    // 안내문
    const due = addDays(new Date(), 14);
    const notice = window.WS.noticeText(site, { due: `${due.getMonth() + 1}월 ${due.getDate()}일` });
    $('#notice-text').value = notice;

    // 응답 현황
    $('#resp-badge').textContent = `${agg.n}명 / ${site.headcount}명`;
    $('#deploy-progress').innerHTML = `
      <div class="deploy-kpi">
        <div class="big">${agg.rate}<small>%</small></div>
        <div class="sub">응답률 · ${agg.n}명 응답<br>대상 ${agg.target}명</div>
      </div>
      ${window.CH.progress(agg.rate)}
      ${agg.n ? window.CH.stacked([{ label: '전체', n: agg.n, counts: agg.counts, highRatio: agg.highRatio }]) : ''}`;
    const recent = window.WS.responses(site.id).slice(-5).reverse();
    $('#deploy-recent').innerHTML = recent.length
      ? `<div class="recent-head">최근 제출</div>` + recent.map((r) =>
        `<div class="recent-row"><span>${esc(r.dept)}</span><b>${f1(r.total)}점</b>
          <span class="badge ${r.overall === 'high' ? 'red' : r.overall === 'mid' ? 'amber' : 'green'}">${{ high: '고위험', mid: '잠재', low: '양호' }[r.overall]}</span>
          <span class="time">${new Date(r.submittedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}</span></div>`).join('')
      : `<div class="help">아직 응답이 없습니다. 직원 화면으로 열어 설문을 제출하거나, 3단계에서 <b>샘플 직원 데이터</b>를 생성해 시연할 수 있습니다.</div>`;
  }

  function bindDeploy() {
    $('#btn-copy-url').addEventListener('click', async () => {
      const site = currentSite();
      const ok = await copyText(window.WS.surveyUrl(site, { absolute: true }));
      toast(ok ? '전용 설문 링크를 복사했습니다.' : '복사 실패 — 링크를 직접 선택해 주세요.');
    });
    $('#btn-copy-notice').addEventListener('click', async () => {
      const ok = await copyText($('#notice-text').value);
      toast(ok ? '안내문을 복사했습니다. 카톡·사내공지에 붙여넣으세요.' : '복사 실패 — 안내문을 직접 선택해 주세요.');
    });
    $('#btn-notice-kakao').addEventListener('click', async () => {
      const site = currentSite();
      const url = window.WS.surveyUrl(site, { absolute: true });
      const short = `[${site.name}] 직무스트레스 자가진단 (약 3분·무기명)\n산업안전보건규칙 제669조에 따른 정기 평가입니다.\n▶ ${url}\n응답 마감 전 참여 부탁드립니다.`;
      const ok = await copyText(short);
      toast(ok ? '카카오톡용 짧은 문구를 복사했습니다.' : '복사 실패 — 직접 선택해 주세요.');
    });
    $('#btn-download-qr').addEventListener('click', () => {
      const site = currentSite();
      const url = window.WS.surveyUrl(site, { absolute: true });
      const svg = window.SCNQR.svg(url, { size: 640, label: `${site.name} 설문 QR` });
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `QR_${site.id}.svg`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      toast('QR 이미지(SVG)를 저장했습니다. 인쇄물에 그대로 붙일 수 있습니다.');
    });
    $('#btn-print-qr').addEventListener('click', () => {
      const site = currentSite();
      const url = window.WS.surveyUrl(site, { absolute: true });
      const svg = window.SCNQR.svg(url, { size: 460, dark: '#0B1324' });
      const w = window.open('', '_blank');
      if (!w) { toast('팝업이 차단되었습니다. QR 이미지를 저장해 사용해 주세요.'); return; }
      w.document.write(`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${site.name} 설문 QR 스탠드 카드</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
@page{size:A5;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;background:#EEF1F6;display:flex;align-items:center;justify-content:center;min-height:100vh;color:#0B1324;-webkit-font-smoothing:antialiased}
.card{width:148mm;height:210mm;background:#fff;border-radius:4mm;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 30px 60px -30px rgba(11,19,36,.5)}
.top{display:flex;align-items:center;justify-content:space-between;padding:7mm 8mm;background:linear-gradient(135deg,#0B1324,#16233B 55%,#1B3550);color:#fff}
.brand{display:flex;align-items:center;gap:2.5mm;font-size:11pt;font-weight:800;letter-spacing:-.02em}
.mk{width:9mm;height:9mm;border-radius:2.5mm;background:linear-gradient(150deg,#11A99B,#0F766E);display:grid;place-items:center;font-size:9pt;font-weight:900}
.tag{font-size:7pt;font-weight:800;letter-spacing:.1em;color:#9FE8CE;background:rgba(16,185,129,.14);border:1px solid rgba(16,185,129,.28);border-radius:999px;padding:2mm 3mm}
.body{flex:1;padding:9mm 8mm 6mm;text-align:center;display:flex;flex-direction:column;align-items:center}
.kicker{font-size:6.6pt;font-weight:800;letter-spacing:.2em;color:#0F766E;text-transform:uppercase}
h1{font-size:19pt;font-weight:800;margin:2.5mm 0 0;letter-spacing:-.04em;line-height:1.25}
h2{font-size:11pt;font-weight:700;color:#3A465B;margin:2.5mm 0 0}
.period{display:inline-block;font-size:7.4pt;font-weight:700;color:#64748B;background:#F7F9FC;border:1px solid rgba(15,23,42,.07);border-radius:999px;padding:1.5mm 3mm;margin-top:3mm}
.qr{margin:7mm 0 4mm;padding:3mm;border:1px solid rgba(15,23,42,.1);border-radius:4mm}
.qr svg{display:block;width:44mm;height:44mm}
.guide{display:flex;align-items:center;justify-content:center;gap:2mm;font-size:10pt;font-weight:800}
.dot{width:2mm;height:2mm;border-radius:50%;background:#10B981;box-shadow:0 0 0 1.2mm rgba(16,185,129,.15)}
.note{font-size:7pt;color:#8492A6;margin-top:3mm;line-height:1.6}
.foot{display:flex;justify-content:space-between;padding:4mm 8mm;background:#F7F9FC;border-top:1px solid rgba(15,23,42,.07);font-size:6.6pt;color:#8492A6;font-weight:600}
.foot b{color:#182542}
.url{font-size:5.8pt;word-break:break-all;color:#A6B1C2;margin-top:2mm}
@media print{body{background:#fff}.card{box-shadow:none;border-radius:0}}
</style></head><body>
<div class="card">
  <div class="top"><div class="brand"><span class="mk">S</span> 세이프케어 노트</div><div class="tag">무기명 · 3분</div></div>
  <div class="body">
    <div class="kicker">Workplace Stress Check</div>
    <h1>직무스트레스 자가진단</h1>
    <h2>${site.name}</h2>
    <div class="period">${site.periodStart} ~ ${site.periodEnd}</div>
    <div class="qr">${svg}</div>
    <div class="guide"><span class="dot"></span>휴대폰 카메라로 QR을 스캔하세요</div>
    <div class="note">이름·연락처를 받지 않는 무기명 조사입니다.<br>응답은 부서·성별·연령대 통계로만 집계됩니다.</div>
    <div class="url">${url}</div>
  </div>
  <div class="foot"><span>산업안전보건기준에 관한 규칙 제669조</span><b>SafeCare Note</b></div>
</div>
</body></html>`);
      w.document.close();
      setTimeout(() => { w.focus(); w.print(); }, 450);
    });
  }

  /* ---------------- 대시보드 ---------------- */
  function renderDashboard() {
    const site = currentSite();
    if (!site) { $('#dash-head').innerHTML = `<div class="empty">사업장을 선택해 주세요.</div>`; return; }
    const agg = window.WS.aggregate(site);
    const top = agg.topAreas;

    $('#dash-head').innerHTML = `
      <div class="deploy-hero" style="margin-bottom:0;padding-bottom:0;border-bottom:0">
        <div>
          <div class="eyebrow">Results dashboard</div>
          <h2>${esc(site.name)} · 직무스트레스 결과 대시보드</h2>
          <div class="deploy-chips">
            <span class="deploy-chip">${esc(site.industry || '-')}</span>
            <span class="deploy-chip">대상 <b>${site.headcount}명</b></span>
            <span class="deploy-chip">응답 <b>${agg.n}명</b></span>
            <span class="deploy-chip">평가 <b>${esc(site.periodStart)} ~ ${esc(site.periodEnd)}</b></span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" id="btn-refresh">새로고침</button>
          <button class="btn btn-navy btn-sm" id="btn-to-report">사업장 종합보고서 →</button>
        </div>
      </div>`;

    if (!agg.n) {
      $('#dash-kpi').innerHTML = `<div class="card card-pad" style="grid-column:1/-1">
        <div class="empty">
          <div class="big">📭</div>
          <div style="font-weight:800;color:var(--navy);margin-bottom:6px">아직 응답이 없습니다</div>
          <div>직원이 설문 링크로 제출하면 자동 집계됩니다. 시연을 위해 <b>샘플 직원 30명</b> 데이터를 생성할 수 있습니다.</div>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:14px">
            <button class="btn btn-primary btn-sm" id="btn-empty-sample">샘플 직원 30명 생성</button>
            <button class="btn btn-ghost btn-sm" id="btn-empty-link">직원 설문 링크 열기</button>
          </div>
        </div></div>`;
      ['#chart-areas', '#chart-radar', '#chart-dept', '#chart-dist'].forEach((s) => { $(s).innerHTML = ''; });
      $('#dept-table tbody').innerHTML = '<tr><td colspan="7" class="empty">응답이 없습니다.</td></tr>';
      $('#resp-table tbody').innerHTML = '<tr><td colspan="8" class="empty">응답이 없습니다.</td></tr>';
      $('#btn-empty-sample') && $('#btn-empty-sample').addEventListener('click', () => addSamples(site, 30));
      $('#btn-empty-link') && $('#btn-empty-link').addEventListener('click', () => window.open(window.WS.surveyUrl(site, { absolute: true }), '_blank'));
      $('#btn-refresh').addEventListener('click', renderDashboard);
      $('#btn-to-report').addEventListener('click', () => goStep(4));
      return;
    }

    $('#dash-kpi').innerHTML = `
      <div class="card kpi">
        <div class="label">${IC.users}응답률</div>
        <div class="value">${agg.rate}<small>%</small></div>
        <div class="delta">${agg.n} / ${agg.target}명 <span>응답</span></div>
        <div class="progress" style="margin-top:10px"><span style="width:${agg.rate}%"></span></div>
      </div>
      <div class="card kpi">
        <div class="label">${IC.gauge}전사 평균 총점</div>
        <div class="value">${f1(agg.avgTotal)}<small>점</small></div>
        <div class="delta">상위 50% ${K.total.male.h50} <span>· 상위 25% ${K.total.male.h25}</span></div>
      </div>
      <div class="card kpi">
        <div class="label">${IC.alert}고위험군 비율</div>
        <div class="value">${agg.highRatio}<small>%</small></div>
        <div class="delta ${agg.highRatio >= 20 ? 'down' : ''}">${agg.counts.high}명 / ${agg.n}명 <span>잠재 ${agg.counts.mid}명</span></div>
      </div>
      <div class="card kpi">
        <div class="label">${IC.target}최우선 개선 영역</div>
        <div class="value" style="font-size:21px">${esc(top.length ? top[0].label : '-')}</div>
        <div class="delta">${top.length ? f1(top[0].avg) + '점 · ' + top[0].verdict.label : '-'}</div>
      </div>`;

    $('#chart-areas').innerHTML = window.CH.hbar(agg.areas.map((a) => ({
      label: a.label, value: a.avg, tone: a.verdict.key, text: f1(a.avg),
      cuts: [{ value: a.h50, tone: 'h50', label: '상위 50%' }, { value: a.h25, tone: 'h25', label: '상위 25%' }]
    })), { cutLabels: true }) + `<div class="legend" style="margin-top:12px;font-size:11.8px;padding-top:10px;border-top:1px solid var(--line-2)">
      <span><i style="background:#0F9A78"></i>양호</span><span><i style="background:#D99A2B"></i>잠재위험</span>
      <span><i style="background:#C0392B"></i>고위험</span><span class="hint">점선 = 해당 영역의 상위 50%·25% 기준(남성 참고치, 보수적 적용)</span></div>`;

    $('#chart-radar').innerHTML = window.CH.radar(AREA_KEYS.map((k) => K.areas[k].short || K.areas[k].label), [
      { name: '전사', color: '#0F9A78', values: agg.areas.map((a) => a.avg) },
      { name: '상위 25%', color: '#C0392B', values: agg.areas.map((a) => a.h25), fill: 0, dash: true, dots: false }
    ], { size: 300 }) + `<div class="legend" style="justify-content:center;font-size:11.6px;margin-top:6px">
      <span><i style="background:#0F9A78"></i>전사 평균</span><span><i style="background:#C0392B"></i>상위 25% 기준</span></div>`;

    $('#chart-dept').innerHTML = window.CH.columns(agg.depts.map((d) => ({
      label: d.name, value: d.avg, tone: d.verdict.key, sub: `${d.n}명 · 고위험 ${d.highRatio}%`
    })), { height: 240, threshold: K.total.male.h25, label: '부서별 총점' });

    $('#chart-dist').innerHTML = window.CH.stacked([
      { label: '남성', n: agg.genders[0].n, counts: agg.genders[0].counts, highRatio: agg.genders[0].highRatio },
      { label: '여성', n: agg.genders[1].n, counts: agg.genders[1].counts, highRatio: agg.genders[1].highRatio },
      ...agg.ages.map((a) => ({ label: a.label, n: a.n, counts: a.counts, highRatio: a.highRatio }))
    ]);

    $('#dept-table tbody').innerHTML = agg.depts.map((d) => {
      const key = d.topArea ? d.topArea.key : 'demand';
      return `<tr>
        <td><b>${esc(d.name)}</b></td>
        <td class="num">${d.n}</td>
        <td class="num"><b>${f1(d.avg)}</b></td>
        <td class="num">${d.counts.high}명 (${d.highRatio}%)</td>
        <td>${esc(d.topArea ? d.topArea.label : '-')} <span class="help">${d.topArea ? f1(d.topArea.avg) : ''}</span></td>
        <td style="font-size:12.5px;color:#475569">${esc(K.advice[key].title)}</td>
        <td><span class="badge ${d.verdict.tone}">${d.verdict.label}</span></td>
      </tr>`;
    }).join('');

    $('#resp-table tbody').innerHTML = agg.list.slice().reverse().map((r) => `<tr>
      <td>${esc(r.id)}${r.demo ? ' <span class="badge" style="background:#F1F5F9;color:#64748B">샘플</span>' : ''}</td>
      <td>${esc(r.dept)}</td>
      <td>${r.gender === 'male' ? '남' : '여'}</td>
      <td>${esc(r.age)}</td>
      <td class="num"><b>${f1(r.total)}</b></td>
      <td class="num">${r.highCount}개</td>
      <td><span class="badge ${r.overall === 'high' ? 'red' : r.overall === 'mid' ? 'amber' : 'green'}">${{ high: '고위험군', mid: '잠재위험군', low: '양호' }[r.overall]}</span></td>
      <td>${new Date(r.submittedAt).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
    </tr>`).join('');

    $('#btn-refresh').addEventListener('click', () => { renderDashboard(); toast('응답 현황을 갱신했습니다.'); });
    $('#btn-to-report').addEventListener('click', () => goStep(4));
  }

  function addSamples(site, n) {
    const list = window.WS.sampleResponses(site, n);
    const cur = window.WS.responses(site.id);
    const merged = cur.concat(list.map((r, i) => ({ ...r, id: `R-${String(cur.length + i + 1).padStart(3, '0')}` })));
    window.WS.saveResponses(site.id, merged);
    toast(`샘플 응답 ${n}명을 생성했습니다. (부서·성별·연령대 자동 배분)`);
    renderDashboard();
    if (state.step === 2) renderDeploy();
  }

  function bindDashboard() {
    $('#btn-sample30').addEventListener('click', () => { const s = currentSite(); if (s) addSamples(s, 30); });
    $('#btn-sample50').addEventListener('click', () => { const s = currentSite(); if (s) addSamples(s, 50); });
    $('#btn-clear-resp').addEventListener('click', () => {
      const site = currentSite();
      if (!site) return;
      modal({
        title: '응답 전체 삭제',
        body: `${esc(site.name)}의 응답 ${window.WS.responses(site.id).length}건을 모두 삭제합니다. 삭제한 응답은 되돌릴 수 없습니다.`,
        okText: '삭제', cancelText: '취소',
        onOk: () => {
          window.WS.clearResponses(site.id);
          renderDashboard();
          toast('응답을 모두 삭제했습니다.');
        }
      });
    });
  }

  /* ---------------- 종합보고서 ---------------- */
  function renderReport() {
    const site = currentSite();
    if (!site) {
      $('#report-head').innerHTML = `<div class="empty">사업장을 선택해 주세요.</div>`;
      $('#report-host').innerHTML = '';
      return;
    }
    const agg = window.WS.aggregate(site);
    const ready = agg.n >= 1;
    $('#report-head').innerHTML = `
      <div class="deploy-hero" style="margin-bottom:14px">
        <div>
          <div class="eyebrow">A4 · 9 pages</div>
          <h2>${esc(site.name)} · 사업장 종합보고서</h2>
          <div class="deploy-chips">
            <span class="deploy-chip">문서번호 <b>${esc(site.docNo || '-')}</b></span>
            <span class="deploy-chip">응답 <b>${agg.n}명</b></span>
            <span class="deploy-chip">${esc(site.periodStart)} ~ ${esc(site.periodEnd)}</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" id="btn-report-print">인쇄 / PDF 저장</button>
          <button class="btn btn-primary btn-sm" id="btn-report-email">보고서 발송(데모)</button>
        </div>
      </div>
      ${ready ? '' : `<div class="note" style="border-radius:12px">아직 응답이 없어 보고서를 만들 수 없습니다. 3단계에서 응답을 받거나 샘플 데이터를 생성해 주세요.</div>`}
      <div class="report-toc">
        <span>① 표지</span><span>② 평가 개요</span><span>③ 전사 결과</span><span>④ 영역·부서 비교</span><span>⑤ 성별·연령</span>
        <span>⑥ 우선 개선 Top3</span><span>⑦ 법정 사후관리</span><span>⑧ 연간 개선계획서</span><span>⑨ 부록</span>
      </div>
      <div class="help" style="margin-top:8px">개인 결과지가 아니라 <b>사업장 전체를 하나로 묶은 보고서 1건</b>입니다. 브라우저 인쇄에서 ‘PDF로 저장’을 선택하면 A4 9쪽으로 저장됩니다.</div>`;

    $('#report-host').innerHTML = ready ? window.REPORT.build(site, agg) : '';

    $('#btn-report-print').addEventListener('click', () => {
      if (!ready) { toast('응답이 있어야 보고서를 인쇄할 수 있습니다.'); return; }
      window.print();
      toast('인쇄 대화상자에서 ‘PDF로 저장’을 선택하세요.');
    });
    $('#btn-report-email').addEventListener('click', () => {
      if (!ready) { toast('응답이 있어야 보고서를 발송할 수 있습니다.'); return; }
      modal({
        title: '보고서 발송 (데모)',
        body: `${esc(site.contactEmail || '담당자 이메일 미등록')} 로 <b>${esc(site.name)} 직무스트레스 종합보고서(PDF)</b>를 발송하는 것으로 처리합니다. 실제 서비스에서는 메일 발송 + 다운로드 링크가 생성됩니다.`,
        okText: '발송 처리', primaryTone: 'navy',
        onOk: () => toast('보고서 발송을 접수했습니다. (데모)')
      });
    });
  }

  /* ---------------- 초기화 ---------------- */
  function init() {
    renderProducts();
    renderQuote();
    setPay('card');
    renderSiteSwitch();
    renderSiteList();
    renderStepsAvailability();
    bindDeploy();
    bindDashboard();

    $$('#steps .step').forEach((b) => b.addEventListener('click', () => {
      if (b.disabled) return;
      goStep(Number(b.dataset.step));
    }));
    $$('#pay-tabs button').forEach((b) => b.addEventListener('click', () => setPay(b.dataset.pay)));
    $('#f-heads').addEventListener('input', () => { renderProducts(); renderQuote(); });
    $('#f-heads').addEventListener('change', () => { renderProducts(); renderQuote(); });
    $('#f-name').addEventListener('input', () => { /* 링크는 결제 시 생성 */ });
    $('#btn-pay').addEventListener('click', doPayment);
    $('#btn-new-site').addEventListener('click', resetOnboarding);
    $('#btn-goto-report').addEventListener('click', () => {
      if (!currentSite()) { toast('먼저 사업장을 개설해 주세요.'); goStep(1); return; }
      goStep(4);
    });
    $('#site-switch').addEventListener('change', (e) => {
      state.siteId = e.target.value;
      renderSiteList();
      goStep(state.step < 2 ? 2 : state.step);
    });

    // 카드번호·사업자번호 자동 하이픈
    $('#c-no').addEventListener('input', (e) => {
      const v = e.target.value.replace(/\D/g, '').slice(0, 16);
      e.target.value = v.replace(/(\d{4})(?=\d)/g, '$1-');
    });
    $('#c-exp').addEventListener('input', (e) => {
      const v = e.target.value.replace(/\D/g, '').slice(0, 4);
      e.target.value = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
    });
    $('#i-biz').addEventListener('input', (e) => {
      const v = e.target.value.replace(/\D/g, '').slice(0, 10);
      e.target.value = v.replace(/(\d{3})(\d{2})(\d{5})/, '$1-$2-$3');
    });

    // 기존 사업장이 있으면 배포 단계부터
    const list = window.WS.sites();
    if (list.length) {
      state.siteId = list[0].id;
      renderSiteSwitch();
      renderSiteList();
      renderStepsAvailability();
      goStep(2);
    } else {
      goStep(1);
    }

    // URL 해시로 단계 직접 진입 (#step=3)
    const m = /step=(\d)/.exec(location.hash);
    if (m && currentSite()) goStep(Number(m[1]));
  }

  document.addEventListener('DOMContentLoaded', init);

  // 검증 스크립트용 훅
  window.CONSOLE = { state, goStep, addSamples, copyText };
})();
