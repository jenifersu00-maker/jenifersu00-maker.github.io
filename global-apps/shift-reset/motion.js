/* ==========================================================================
   ShiftReset — motion behaviour
   Aurora ribbon canvas, particle bio-field, scroll reveals, count-ups,
   live timeline drawing. Presentation only: no calculator, session or
   purchase logic is touched here.
   ========================================================================== */
(function () {
  'use strict';

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(mq && mq.matches);

  /* ---------------- aurora + bio particles ---------------- */
  function initAurora() {
    var cv = document.getElementById('aurora');
    if (!cv || !cv.getContext || reduce) return;
    var ctx = cv.getContext('2d');
    var w = 0, h = 0, dpr = 1, raf = 0, last = 0, onScreen = true;
    var dots = [];
    var ribbons = [
      { x: .22, y: .32, r: .46, hue: '16, 185, 129', sp: .00016, ph: 0 },
      { x: .74, y: .26, r: .40, hue: '34, 211, 238', sp: .00021, ph: 2.1 },
      { x: .55, y: .82, r: .50, hue: '167, 139, 250', sp: .00012, ph: 4.0 },
      { x: .06, y: .74, r: .34, hue: '125, 243, 225', sp: .00019, ph: 1.2 }
    ];

    function resize() {
      var r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(18, Math.min(56, Math.round(w / 26)));
      dots = [];
      for (var i = 0; i < n; i++) {
        dots.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: .6 + Math.random() * 1.7,
          vx: (Math.random() - .5) * .12,
          vy: -(.04 + Math.random() * .22),
          ph: Math.random() * Math.PI * 2
        });
      }
    }

    function frame(t) {
      raf = 0;
      var dt = Math.min(64, t - (last || t));
      last = t;
      ctx.clearRect(0, 0, w, h);

      // slow aurora ribbons
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < ribbons.length; i++) {
        var b = ribbons[i];
        var cx = (b.x + Math.sin(t * b.sp + b.ph) * .07) * w;
        var cy = (b.y + Math.cos(t * b.sp * 1.4 + b.ph) * .06) * h;
        var rad = b.r * Math.max(w, h) * .55;
        var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, 'rgba(' + b.hue + ',0.30)');
        g.addColorStop(.45, 'rgba(' + b.hue + ',0.11)');
        g.addColorStop(1, 'rgba(' + b.hue + ',0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // bio particles
      ctx.globalCompositeOperation = 'source-over';
      for (var k = 0; k < dots.length; k++) {
        var d = dots[k];
        d.x += d.vx * (dt / 16);
        d.y += d.vy * (dt / 16);
        if (d.y < -8) { d.y = h + 6; d.x = Math.random() * w; }
        if (d.x < -8) d.x = w + 6;
        if (d.x > w + 8) d.x = -6;
        var a = .24 + .38 * Math.sin(t / 1200 + d.ph);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(167, 243, 208, ' + Math.max(.04, a).toFixed(3) + ')';
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    }

    function start() { if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(frame); }

    resize();
    start();
    window.addEventListener('resize', function () { resize(); last = 0; }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else { last = 0; start(); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        onScreen = en[0].isIntersecting;
        if (onScreen) start(); else { cancelAnimationFrame(raf); raf = 0; }
      }, { threshold: 0 }).observe(cv);
    }
  }

  /* ---------------- count-up numbers ---------------- */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function countUp(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    var target = parseFloat(el.getAttribute('data-count'));
    var clock = el.getAttribute('data-format') === 'clock';
    if (!isFinite(target)) return;
    if (reduce) return;
    var start = 0, dur = 1200;
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased);
      if (clock) {
        el.textContent = pad2(Math.floor(val / 60)) + ':' + pad2(val % 60);
      } else {
        el.textContent = pad2(val);
      }
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = clock ? pad2(Math.floor(target / 60)) + ':' + pad2(target % 60) : pad2(target);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- reveals ---------------- */
  function initReveals() {
    var nodes = document.querySelectorAll('.section-head, .ba-card, .calm-card, .method-card, .stats, .pro-panel, .faq details, .method-visual');
    if (reduce || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(nodes, function (el) { el.classList.add('rv', 'in'); });
      Array.prototype.forEach.call(document.querySelectorAll('[data-count]'), countUp);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        var counters = en.target.querySelectorAll ? en.target.querySelectorAll('[data-count]') : [];
        Array.prototype.forEach.call(counters, countUp);
        io.unobserve(en.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });

    Array.prototype.forEach.call(nodes, function (el, i) {
      if (!el.classList.contains('rv')) el.classList.add('rv');
      if (el.classList.contains('calm-card') || el.classList.contains('ba-card')) {
        el.style.transitionDelay = (Math.min(i % 5, 4) * 70) + 'ms';
      }
      io.observe(el);
    });

    // stats sit in the first screen: count as soon as they are observed
    var statsEl = document.querySelector('.stats');
    if (statsEl && statsEl.querySelector('[data-count]')) {
      Array.prototype.forEach.call(statsEl.querySelectorAll('[data-count]'), countUp);
    }
  }

  /* ---------------- live timeline drawing ---------------- */
  function animateTimeline() {
    var tl = document.getElementById('c-timeline');
    if (!tl || reduce) return;
    var segs = tl.querySelectorAll('.tseg');
    Array.prototype.forEach.call(segs, function (seg, i) {
      var target = seg.style.width;
      if (!target) return;
      seg.style.transition = 'none';
      seg.style.width = '0%';
      window.setTimeout(function () {
        seg.style.transition = 'width .85s cubic-bezier(.2,.75,.25,1)';
        seg.style.width = target;
      }, 40 + i * 70);
    });
    var marks = tl.querySelectorAll('.mk');
    Array.prototype.forEach.call(marks, function (m, i) {
      m.style.transition = 'none';
      m.style.opacity = '0';
      m.style.transform = 'translateY(-8px)';
      window.setTimeout(function () {
        m.style.transition = 'opacity .5s ease, transform .6s cubic-bezier(.34,1.4,.5,1)';
        m.style.opacity = '1';
        m.style.transform = 'none';
      }, 260 + i * 120);
    });
  }

  function watchTimeline() {
    var tl = document.getElementById('c-timeline');
    if (!tl) return;
    var pend = 0;
    new MutationObserver(function () {
      cancelAnimationFrame(pend);
      pend = requestAnimationFrame(animateTimeline);
    }).observe(tl, { childList: true });
    animateTimeline();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    initAurora();
    initReveals();
    watchTimeline();
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', function (ev) {
        if (ev.matches) {
          Array.prototype.forEach.call(document.querySelectorAll('.rv'), function (el) { el.classList.add('in'); });
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
