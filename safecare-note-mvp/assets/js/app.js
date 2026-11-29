/* SafeCare Note — shared UI helpers (no external dependencies) */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const won = (n) => n.toLocaleString('ko-KR');
  const pct1 = (n) => (Math.round(n * 10) / 10).toFixed(1);

  /* ---------- toast ---------- */
  let toastTimer = null;
  function toast(msg) {
    let el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------- modal ---------- */
  function modal(opts) {
    let back = $('#modal-back');
    if (!back) {
      back = document.createElement('div');
      back.id = 'modal-back';
      back.className = 'modal-back';
      document.body.appendChild(back);
    }
    back.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <h3>${opts.title || ''}</h3>
        <p>${opts.body || ''}</p>
        <div class="row">
          <button class="btn btn-ghost" data-m="close">${opts.cancelText || '닫기'}</button>
          <button class="btn ${opts.primaryTone === 'navy' ? 'btn-navy' : 'btn-primary'}" data-m="ok">${opts.okText || '확인'}</button>
        </div>
      </div>`;
    back.classList.add('show');
    const close = () => back.classList.remove('show');
    $('[data-m="close"]', back).onclick = close;
    $('[data-m="ok"]', back).onclick = () => { close(); if (opts.onOk) opts.onOk(); };
    back.onclick = (e) => { if (e.target === back) close(); };
    return back;
  }

  /* ---------- nav active ---------- */
  function markNav() {
    const page = document.body.dataset.page;
    $$('.nav a').forEach((a) => {
      if (a.dataset.nav === page) a.classList.add('active');
    });
  }

  /* ---------- tiny SVG charts ---------- */
  function sparkline(values, color) {
    const w = 74, h = 30, min = Math.min(...values), max = Math.max(...values);
    const span = max - min || 1;
    const pts = values.map((v, i) => {
      const x = (i / (values.length - 1)) * (w - 4) + 2;
      const y = h - 3 - ((v - min) / span) * (h - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <polyline points="${pts.join(' ')}" fill="none" stroke="${color || '#0E9F6E'}" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  /**
   * Grouped line/area chart.
   * series: [{ name, color, values: number[] }]
   */
  function lineChart(host, labels, series, opts) {
    opts = opts || {};
    const W = 720, H = opts.height || 260;
    const pad = { l: 46, r: 14, t: 16, b: 30 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const all = series.flatMap((s) => s.values);
    const maxRaw = Math.max(...all);
    const step = opts.yStep || 200;
    const max = Math.ceil(maxRaw / step) * step || step;
    const x = (i) => pad.l + (labels.length === 1 ? iw / 2 : (i / (labels.length - 1)) * iw);
    const y = (v) => pad.t + ih - (v / max) * ih;

    let g = '';
    for (let v = 0; v <= max; v += step) {
      g += `<line x1="${pad.l}" y1="${y(v)}" x2="${W - pad.r}" y2="${y(v)}" stroke="#EEF2F7" stroke-width="1"/>
            <text x="${pad.l - 9}" y="${y(v) + 4}" text-anchor="end">${v >= 1000 ? (v / 1000) + 'k' : v}</text>`;
    }
    labels.forEach((lb, i) => {
      g += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${lb}</text>`;
    });

    let paths = '';
    series.forEach((s) => {
      const pts = s.values.map((v, i) => `${x(i)},${y(v)}`);
      const area = `M${x(0)},${y(0)} L${pts.join(' L')} L${x(labels.length - 1)},${y(0)} Z`;
      paths += `<path d="${area}" fill="${s.color}" opacity=".07"/>`;
      paths += `<polyline points="${pts.join(' ')}" fill="none" stroke="${s.color}" stroke-width="2.6"
        stroke-linecap="round" stroke-linejoin="round"/>`;
      s.values.forEach((v, i) => {
        paths += `<circle cx="${x(i)}" cy="${y(v)}" r="3.4" fill="#fff" stroke="${s.color}" stroke-width="2.2"><title>${labels[i]} · ${won(v)}</title></circle>`;
        if (i === s.values.length - 1 && opts.showLastLabel !== false) {
          paths += `<text x="${x(i)}" y="${y(v) - 11}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${s.color}">${won(v)}</text>`;
        }
      });
    });

    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${opts.label || '추이 차트'}" class="axis">
      ${g}${paths}</svg>`;
  }

  /** Horizontal bar list: [{label, value, max, tone}] */
  function barList(host, rows) {
    host.innerHTML = rows.map((r) => {
      const w = Math.max(2, Math.min(100, (r.value / (r.max || 100)) * 100));
      return `<div class="area-bar">
        <div class="nm">${r.label}</div>
        <div class="track"><div class="fill" style="width:${w}%;background:${r.color || '#0E9F6E'}"></div>
          ${r.cut ? `<div class="cut" style="left:${r.cut}%"></div>` : ''}
        </div>
        <div class="v">${r.text || r.value}</div>
      </div>`;
    }).join('');
  }

  function ring(percent, size, color, label) {
    const s = size || 132, r = s / 2 - 11, c = 2 * Math.PI * r;
    const off = c - (Math.min(100, Math.max(0, percent)) / 100) * c;
    return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" role="img" aria-label="${label || ''}">
      <circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="#EAF0F6" stroke-width="12"/>
      <circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${color || '#0E9F6E'}" stroke-width="12"
        stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"
        transform="rotate(-90 ${s / 2} ${s / 2})"/>
      <text x="50%" y="47%" text-anchor="middle" font-size="24" font-weight="800" fill="#0B2545">${label !== undefined ? label : (percent % 1 === 0 ? percent : percent.toFixed(1)) + '%'}</text>
      <text x="50%" y="63%" text-anchor="middle" font-size="11" fill="#64748B">${label !== undefined ? '' : '완료율'}</text>
    </svg>`;
  }

  function printDoc() {
    window.print();
  }

  document.addEventListener('DOMContentLoaded', () => {
    markNav();
    $$('[data-print]').forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault();
      printDoc();
    }));
  });

  window.SCN = { $, $$, won, pct1, toast, modal, sparkline, lineChart, barList, ring, printDoc };
})();
