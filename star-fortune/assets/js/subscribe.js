/* ============================================================
   별담 — 멤버십 상태와 결제 화면
   정식 결제 연동 전까지는 체험 모드로 동작합니다.
   토스페이먼츠 빌링키 연결 지점은 README의 연동 안내를 참고하세요.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'byeoldam.membership.v1';
  var PLAN = { id: 'byeoldam-monthly', name: '별담 멤버십', price: 4900, cycle: 'month' };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function write(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
  }
  function isActive() {
    var m = read();
    return !!(m && m.status === 'active');
  }
  function fmtDate(d) {
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  function addMonth(d) {
    var n = new Date(d.getTime());
    n.setMonth(n.getMonth() + 1);
    return n;
  }

  /* ---------- 결제 모달 ---------- */
  var modal, currentMethod = 'card';

  function setStep(n) {
    if (!modal) return;
    $$('[data-step]', modal).forEach(function (el) {
      el.hidden = Number(el.dataset.step) !== n;
    });
    $$('[data-step-dot]', modal).forEach(function (el) {
      el.classList.toggle('on', Number(el.dataset.stepDot) <= n);
    });
    var card = $('.modal-card', modal);
    if (card) card.scrollTop = 0;
  }

  function open() {
    modal = $('#checkout');
    if (!modal) return;
    if (isActive()) {
      // 이미 구독 중이면 오늘의 운세로 안내
      if (window.ByeoldamToast) window.ByeoldamToast('이미 멤버십을 이용 중이에요. 오늘의 운세로 이동합니다.');
      setTimeout(function () { location.href = 'today.html'; }, 700);
      return;
    }
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setStep(1);
    var agree = $('#agree-all');
    if (agree) agree.checked = false;
    var btn = $('[data-pay-submit]', modal);
    if (btn) btn.disabled = true;
  }

  function close() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function complete() {
    var now = new Date();
    var next = addMonth(now);
    var m = {
      plan: PLAN.id, name: PLAN.name, price: PLAN.price,
      status: 'active', test: true, method: currentMethod,
      startedAt: now.toISOString(), nextBilling: next.toISOString(),
      trial: true
    };
    write(m);

    var box = $('#receipt-box');
    if (box) {
      box.innerHTML =
        '상품 ' + PLAN.name + ' (월 ' + PLAN.price.toLocaleString('ko-KR') + '원)<br>' +
        '결제 수단 ' + (currentMethod === 'card' ? '신용·체크카드' : '계좌 간편결제') + '<br>' +
        '이번 달 결제 0원 · 다음 결제 ' + fmtDate(next) + '부터<br>' +
        '<span style="color:var(--warn)">체험 모드로 처리되었습니다. 실제 금액은 청구되지 않았습니다.</span>';
    }
    setStep(3);
    updateHeadCta();
    if (window.ByeoldamOnSubscribe) window.ByeoldamOnSubscribe(m);
  }

  function updateHeadCta() {
    var cta = $('.head-cta');
    if (!cta) return;
    if (isActive()) {
      cta.textContent = '내 리포트';
      cta.setAttribute('href', 'index.html#report');
    }
  }

  function bind() {
    modal = $('#checkout');
    if (!modal) return;

    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });
    $$('[data-close-modal]', modal).forEach(function (b) {
      b.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) close();
    });

    $$('[data-go-step]', modal).forEach(function (b) {
      b.addEventListener('click', function () { setStep(Number(b.dataset.goStep)); });
    });

    $$('.pay-method', modal).forEach(function (el) {
      el.addEventListener('click', function () {
        $$('.pay-method', modal).forEach(function (o) {
          o.classList.remove('sel');
          o.setAttribute('aria-checked', 'false');
        });
        el.classList.add('sel');
        el.setAttribute('aria-checked', 'true');
        currentMethod = el.dataset.pay;
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
      });
    });

    updateHeadCta();

    var agree = $('#agree-all');
    var submit = $('[data-pay-submit]', modal);
    if (agree && submit) {
      var sync = function () { submit.disabled = !agree.checked; };
      agree.addEventListener('change', sync);
      sync();
      submit.addEventListener('click', function () {
        if (!agree.checked) return;
        submit.disabled = true;
        submit.textContent = '처리 중…';
        // 결제창 호출 지점 (정식 연동 시 토스페이먼츠 빌링키 발급으로 교체)
        setTimeout(function () {
          submit.textContent = '동의하고 시작하기';
          complete();
        }, 900);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  window.ByeoldamCheckout = { open: open, close: close, isActive: isActive, plan: PLAN, read: read };
})();
