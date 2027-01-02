/* ============================================================
   StarPath K-Saju — motion layer (behaviour)
   Stardust canvas, scroll reveals, 3D tilt, chart draw-in.
   Nothing here touches the chart maths, the checkout slot or
   the access-code flow.
   ============================================================ */
(function () {
  'use strict';

  var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(mqReduce && mqReduce.matches);
  var finePointer = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)').matches : false;

  /* ---------------- champagne stardust ---------------- */
  function initDust() {
    var cv = document.getElementById('stardust');
    if (!cv || reduce || !cv.getContext) return;

    var ctx = cv.getContext('2d');
    var w = 0, h = 0, dpr = 1;
    var parts = [];
    var raf = 0, last = 0, onScreen = true;

    function makeParticle(seedY) {
      return {
        x: Math.random() * w,
        y: seedY ? Math.random() * h : h + 6 + Math.random() * 30,
        r: 0.5 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -(0.06 + Math.random() * 0.3),
        ph: Math.random() * Math.PI * 2,
        tw: 0.35 + Math.random() * 0.65
      };
    }

    function resize() {
      var rect = cv.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.max(26, Math.min(110, Math.round((w * h) / 15000)));
      parts = [];
      for (var i = 0; i < want; i++) parts.push(makeParticle(true));
    }

    function frame(t) {
      raf = 0;
      var dt = Math.min(64, t - (last || t));
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx * (dt / 16);
        p.y += p.vy * (dt / 16);
        if (p.y < -12) { parts[i] = makeParticle(false); continue; }
        if (p.x < -12) p.x = w + 10;
        if (p.x > w + 12) p.x = -10;
        var a = p.tw * (0.38 + 0.62 * Math.sin(t / 1100 + p.ph));
        ctx.beginPath();
        ctx.fillStyle = 'rgba(233, 211, 163, ' + Math.max(0, a).toFixed(3) + ')';
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.r > 1.5) {
          ctx.beginPath();
          ctx.fillStyle = 'rgba(246, 232, 196, ' + (Math.max(0, a) * 0.16).toFixed(3) + ')';
          ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    }

    resize();
    start();

    window.addEventListener('resize', function () {
      resize();
      last = 0;
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        last = 0;
        start();
      }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) start();
        else { cancelAnimationFrame(raf); raf = 0; }
      }, { threshold: 0 }).observe(cv);
    }
  }

  /* ---------------- scroll reveal ---------------- */
  var REVEAL_SEL = '.sec-head, .form-card, .chapter, .step, .faq-item, .bp-price-line, .blueprint-cta';
  var revealIO = null;

  function initRevealObserver() {
    if (reduce || !('IntersectionObserver' in window) || revealIO) return;
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-shown');
          revealIO.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }

  function bindReveal(root) {
    if (reduce) return;
    initRevealObserver();
    var nodes = (root || document).querySelectorAll(REVEAL_SEL);
    Array.prototype.forEach.call(nodes, function (el, i) {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      el.style.setProperty('--kd', String(Math.min(i % 6, 5)));
      if (revealIO) revealIO.observe(el);
      else el.classList.add('is-shown');
    });
  }

  /* ---------------- 3D tilt ---------------- */
  var TILT_SEL = '.chapter, .lucky-tile, .pillar, .er-chip, .locked-card';

  function bindTilt(root) {
    if (reduce || !finePointer) return;
    var nodes = (root || document).querySelectorAll(TILT_SEL);
    Array.prototype.forEach.call(nodes, function (el) {
      if (el.dataset.tiltOn === '1') return;
      el.dataset.tiltOn = '1';
      el.classList.add('tilt');
      el.addEventListener('pointermove', function (ev) {
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var px = (ev.clientX - r.left) / r.width;
        var py = (ev.clientY - r.top) / r.height;
        el.style.setProperty('--kry', ((px - 0.5) * 7).toFixed(2) + 'deg');
        el.style.setProperty('--krx', ((0.5 - py) * 7).toFixed(2) + 'deg');
        el.style.setProperty('--kty', '-3px');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--kry', '0deg');
        el.style.setProperty('--krx', '0deg');
        el.style.setProperty('--kty', '0px');
      });
    });
  }

  /* ---------------- five-element donut draw-in ---------------- */
  function drawDonut(host) {
    if (reduce || !host) return;
    var arcs = host.querySelectorAll('.donut-wrap svg circle');
    Array.prototype.forEach.call(arcs, function (c, i) {
      var target = c.getAttribute('stroke-dasharray');
      if (!target) return;
      c.style.strokeDasharray = '0.01 1000';
      window.setTimeout(function () {
        c.style.strokeDasharray = target;
      }, 90 + i * 110);
    });
  }

  /* ---------------- results re-render hook ---------------- */
  function initResultsHook() {
    var host = document.getElementById('results');
    if (!host || !('MutationObserver' in window)) return;
    var pending = 0;
    var mo = new MutationObserver(function () {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(function () {
        if (!host.hidden && host.children.length) {
          drawDonut(host);
          bindTilt(host);
        }
      });
    });
    mo.observe(host, { childList: true });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    initDust();
    bindReveal(document);
    bindTilt(document);
    initResultsHook();

    // content injected just after load (chapter grid, FAQ) still gets reveals
    if ('MutationObserver' in window) {
      var grids = [document.getElementById('chapterGrid'), document.getElementById('faqList')];
      grids.forEach(function (g) {
        if (!g) return;
        new MutationObserver(function () { bindReveal(document); bindTilt(document); })
          .observe(g, { childList: true });
      });
    }

    if (mqReduce && mqReduce.addEventListener) {
      mqReduce.addEventListener('change', function (ev) {
        if (ev.matches) {
          Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) {
            el.classList.add('is-shown');
          });
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
