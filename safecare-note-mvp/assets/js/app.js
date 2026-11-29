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
  let sparkSeq = 0;
  function sparkline(values, color) {
    const w = 76, h = 32, min = Math.min(...values), max = Math.max(...values);
    const span = max - min || 1;
    const pts = values.map((v, i) => {
      const x = (i / (values.length - 1)) * (w - 6) + 3;
      const y = h - 4 - ((v - min) / span) * (h - 10);
      return [x, y];
    });
    const line = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const area = `M${pts[0][0].toFixed(1)},${h} L${line.replace(/ /g, ' L')} L${pts[pts.length - 1][0].toFixed(1)},${h} Z`;
    const c = color || '#0F9A78';
    const id = `spk${++sparkSeq}`;
    const last = pts[pts.length - 1];
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${c}" stop-opacity=".22"/>
        <stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
      <path d="${area}" fill="url(#${id})"/>
      <polyline points="${line}" fill="none" stroke="${c}" stroke-width="1.9"
        stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.4" fill="#fff" stroke="${c}" stroke-width="1.8"/>
    </svg>`;
  }

  /**
   * Grouped line/area chart.
   * series: [{ name, color, values: number[] }]
   */
  function lineChart(host, labels, series, opts) {
    opts = opts || {};
    const W = 720, H = opts.height || 260;
    const pad = { l: 44, r: 16, t: 20, b: 32 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const all = series.flatMap((s) => s.values);
    const maxRaw = Math.max(...all);
    const step = opts.yStep || 200;
    const max = Math.ceil(maxRaw / step) * step || step;
    const x = (i) => pad.l + (labels.length === 1 ? iw / 2 : (i / (labels.length - 1)) * iw);
    const y = (v) => pad.t + ih - (v / max) * ih;

    const smooth = (points) => {
      if (points.length < 2) return '';
      let d = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i - 1] || points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] || p2;
        const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
        const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
      }
      return d;
    };

    let g = '';
    let defs = '';
    for (let v = 0; v <= max; v += step) {
      g += `<line x1="${pad.l}" y1="${y(v).toFixed(1)}" x2="${W - pad.r}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? '#DCE2EB' : '#EEF2F7'}" stroke-width="1" ${v === 0 ? '' : 'stroke-dasharray="3 5"'}/>
            <text x="${pad.l - 10}" y="${(y(v) + 3.6).toFixed(1)}" text-anchor="end" font-size="10" font-weight="600" fill="#A6B1C2">${v >= 1000 ? (v / 1000) + 'k' : v}</text>`;
    }
    labels.forEach((lb, i) => {
      g += `<text x="${x(i).toFixed(1)}" y="${H - 9}" text-anchor="middle" font-size="10.4" font-weight="650" fill="#8492A6">${lb}</text>`;
    });

    let paths = '';
    series.forEach((s, si) => {
      const pts = s.values.map((v, i) => [x(i), y(v)]);
      const line = smooth(pts);
      const area = `${line} L${x(labels.length - 1).toFixed(1)},${y(0).toFixed(1)} L${x(0).toFixed(1)},${y(0).toFixed(1)} Z`;
      const gid = `ln${si}-${Math.random().toString(36).slice(2, 7)}`;
      defs += `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${s.color}" stop-opacity=".20"/>
        <stop offset="100%" stop-color="${s.color}" stop-opacity=".01"/></linearGradient>`;
      paths += `<path d="${area}" fill="url(#${gid})"/>`;
      paths += `<path d="${line}" fill="none" stroke="${s.color}" stroke-width="2.4"
        stroke-linecap="round" stroke-linejoin="round"/>`;
      s.values.forEach((v, i) => {
        if (i === s.values.length - 1) return;
        paths += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3" fill="#fff" stroke="${s.color}" stroke-width="1.8" opacity=".9"><title>${labels[i]} · ${won(v)}</title></circle>`;
      });
      const li = s.values.length - 1;
      const lx = x(li), ly = y(s.values[li]);
      paths += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="9" fill="${s.color}" opacity=".10"/>`;
      paths += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4" fill="#fff" stroke="${s.color}" stroke-width="2.4"><title>${labels[li]} · ${won(s.values[li])}</title></circle>`;
      if (opts.showLastLabel !== false) {
        const tw = String(won(s.values[li])).length * 6.6 + 16;
        paths += `<rect x="${(lx - tw / 2).toFixed(1)}" y="${(ly - 30).toFixed(1)}" width="${tw.toFixed(1)}" height="19" rx="9.5" fill="#0B1324"/>`;
        paths += `<text x="${lx.toFixed(1)}" y="${(ly - 16.4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${won(s.values[li])}</text>`;
      }
    });

    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${opts.label || '추이 차트'}" class="axis" style="overflow:visible">
      <defs>${defs}</defs>${g}${paths}</svg>`;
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
    const s = size || 132, r = s / 2 - 12, c = 2 * Math.PI * r;
    const off = c - (Math.min(100, Math.max(0, percent)) / 100) * c;
    const col = color || '#0F9A78';
    const id = `rng${++sparkSeq}`;
    return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" role="img" aria-label="${label || ''}">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#34C79A"/><stop offset="1" stop-color="${col}"/></linearGradient></defs>
      <circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="#EFF2F7" stroke-width="13"/>
      <circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="url(#${id})" stroke-width="13"
        stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"
        transform="rotate(-90 ${s / 2} ${s / 2})"
        style="filter: drop-shadow(0 3px 6px rgba(16,185,129,.28))"/>
      <text x="50%" y="46%" text-anchor="middle" font-size="27" font-weight="800" fill="#0B1324" letter-spacing="-0.04em">${label !== undefined ? label : (percent % 1 === 0 ? percent : percent.toFixed(1)) + '%'}</text>
      <text x="50%" y="62%" text-anchor="middle" font-size="10.5" font-weight="650" fill="#8492A6">${label !== undefined ? '' : '완료율'}</text>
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
