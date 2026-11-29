/* SafeCare Note — 관리 화면·보고서용 경량 차트 (외부 라이브러리 없음)
   모든 함수는 HTML 문자열을 반환한다(SVG 또는 CSS 막대). 인쇄(A4)에서도 그대로 출력된다. */
window.CH = (function () {
  'use strict';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);

  /* 색: 고위험 코랄레드 · 잠재위험 앰버 · 양호 에메랄드 (인쇄에서도 구분되는 조합) */
  const toneColor = { high: '#D92D4B', mid: '#D97706', low: '#059669' };
  const toneGrad = {
    high: ['#F2547A', '#C01A3C'],
    mid: ['#F7B250', '#D97706'],
    low: ['#34D399', '#047857']
  };
  let uid = 0;
  const nid = (p) => `scn-${p}-${++uid}`;

  /* 세로 그라데이션 defs */
  function vgrad(id, tone, color) {
    const g = toneGrad[tone] || [color, color];
    const [a, b] = tone ? g : [shade(color, 22), color];
    return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
    </linearGradient>`;
  }
  function shade(hex, p) {
    const n = parseInt(String(hex).replace('#', ''), 16);
    const r = Math.min(255, ((n >> 16) & 255) + p);
    const g = Math.min(255, ((n >> 8) & 255) + p);
    const b = Math.min(255, (n & 255) + p);
    return `rgb(${r},${g},${b})`;
  }

  /* ---------- 가로 막대 + 참고치 기준선 ---------- */
  function hbar(rows, opts) {
    opts = opts || {};
    const showCuts = opts.cuts !== false;
    const showAxis = opts.axis !== false;
    const max = opts.max || 100;
    const axis = showAxis
      ? `<div class="ch-axis">${[0, 25, 50, 75, 100].map((v) => `<span>${v}</span>`).join('')}</div>`
      : '';
    const body = rows.map((r) => {
      const w = Math.max(1.5, Math.min(100, (r.value / max) * 100));
      const color = r.color || toneColor[r.tone] || '#0E9A78';
      const cuts = showCuts && r.cuts ? r.cuts.map((c) =>
        `<div class="cut ${c.tone || ''}" style="left:${(c.value / max) * 100}%" title="${esc(c.label || '')} ${f1(c.value)}"></div>`).join('') : '';
      const h25 = r.cuts ? r.cuts.find((c) => c.tone === 'h25') : null;
      const sub = (opts.cutLabels && h25) ? `<small>상위 25% ${f1(h25.value)}</small>` : '';
      return `<div class="ch-row${opts.cutLabels ? ' lbl' : ''}">
        <div class="ch-name" title="${esc(r.label)}">${esc(r.label)}</div>
        <div class="ch-track">
          <div class="ch-fill" style="width:${w}%;background:linear-gradient(90deg,${(toneGrad[r.tone] || [shade(color, 18), color])[0]},${(toneGrad[r.tone] || [shade(color, 18), color])[1]})"></div>${cuts}
          ${r.mark ? `<div class="ch-mark" style="left:${(r.mark / max) * 100}%"></div>` : ''}
        </div>
        <div class="ch-val" style="color:${r.tone === 'high' ? '#A8231A' : r.tone === 'mid' ? '#8A5A0E' : '#0B6B52'}">${r.text || f1(r.value)}${sub}</div>
      </div>`;
    }).join('');
    return `${axis}<div class="ch-hbar">${body}</div>`;
  }

  /* ---------- 레이더(거미줄) ---------- */
  function radar(labels, series, opts) {
    opts = opts || {};
    const size = opts.size || 320;
    const cx = size / 2, cy = size / 2;
    const R = size * 0.335;
    const N = labels.length;
    const max = opts.max || 100;
    const pt = (i, v) => {
      const ang = (Math.PI * 2 * i) / N - Math.PI / 2;
      const rr = (Math.max(0, Math.min(max, v)) / max) * R;
      return [cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr];
    };
    const gid = nid('rg');
    let grid = '';
    [0.25, 0.5, 0.75, 1].forEach((k) => {
      const pts = Array.from({ length: N }, (_, i) => pt(i, max * k).map((v) => v.toFixed(1)).join(',')).join(' ');
      grid += `<polygon points="${pts}" fill="${k === 1 ? '#FBFCFE' : 'none'}" stroke="#E3E8EF" stroke-width="1"/>`;
    });
    labels.forEach((lb, i) => {
      const [x, y] = pt(i, max * 1.17);
      grid += `<line x1="${cx}" y1="${cy}" x2="${pt(i, max)[0].toFixed(1)}" y2="${pt(i, max)[1].toFixed(1)}" stroke="#EAEEF4" stroke-width="1"/>`;
      grid += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" font-size="10.2" font-weight="700" fill="#697689">${esc(lb)}</text>`;
    });
    let paths = '';
    series.forEach((s, si) => {
      const pts = s.values.map((v, i) => pt(i, v).map((x) => x.toFixed(1)).join(',')).join(' ');
      if (s.fill === 0) {
        paths += `<polygon points="${pts}" fill="none" stroke="${s.color}" stroke-width="1.7" stroke-linejoin="round" stroke-dasharray="5 4" opacity=".9"/>`;
      } else {
        paths += `<polygon points="${pts}" fill="url(#${gid}-${si})" stroke="${s.color}" stroke-width="2" stroke-linejoin="round"/>`;
      }
      if (s.dots !== false) {
        s.values.forEach((v, i) => {
          const [x, y] = pt(i, v);
          paths += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#fff" stroke="${s.color}" stroke-width="2"/>`;
        });
      }
    });
    const defs = series.map((s, si) => `<radialGradient id="${gid}-${si}" cx="50%" cy="50%" r="60%">
        <stop offset="0" stop-color="${s.color}" stop-opacity=".24"/>
        <stop offset="100%" stop-color="${s.color}" stop-opacity=".06"/></radialGradient>`).join('');
    return `<svg class="ch-radar" viewBox="0 0 ${size} ${size}" width="100%" role="img" aria-label="${esc(opts.label || '영역별 비교 레이더')}">
      <defs>${defs}</defs>${grid}${paths}</svg>`;
  }

  /* ---------- 세로 막대(부서·성별 비교) ---------- */
  function columns(rows, opts) {
    opts = opts || {};
    const W = 640, H = opts.height || 230;
    const pad = { l: 36, r: 14, t: 30, b: 50 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const max = opts.max || 100;
    const n = Math.max(1, rows.length);
    const slot = iw / n;
    const bw = Math.min(56, slot * 0.5);
    const y = (v) => pad.t + ih - (v / max) * ih;
    const defs = [];
    let g = '';
    for (let v = 0; v <= max; v += max / 4) {
      g += `<line x1="${pad.l}" y1="${y(v).toFixed(1)}" x2="${W - pad.r}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? '#D8DFE9' : '#EEF2F7'}" stroke-width="1"/>`;
      g += `<text x="${pad.l - 7}" y="${(y(v) + 3.4).toFixed(1)}" text-anchor="end" font-size="9" fill="#A6B1C2" font-weight="600">${Math.round(v)}</text>`;
    }
    if (opts.threshold) {
      g += `<line x1="${pad.l}" y1="${y(opts.threshold).toFixed(1)}" x2="${W - pad.r}" y2="${y(opts.threshold).toFixed(1)}" stroke="#B42318" stroke-width="1.1" stroke-dasharray="6 4" opacity=".65"/>`;
      g += `<text x="${W - pad.r - 1}" y="${(y(opts.threshold) - 4).toFixed(1)}" text-anchor="end" font-size="9" font-weight="800" fill="#A8231A">상위 25% ${opts.threshold}</text>`;
    }
    rows.forEach((r, i) => {
      const x = pad.l + slot * i + (slot - bw) / 2;
      const top = y(r.value);
      const h = Math.max(2, pad.t + ih - top);
      const color = r.color || toneColor[r.tone] || '#0E9A78';
      const id = nid('v');
      defs.push(vgrad(id, r.tone, color));
      g += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="7" fill="url(#${id})"/>`;
      g += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="1" fill="rgba(255,255,255,.28)"/>`;
      g += `<text x="${(x + bw / 2).toFixed(1)}" y="${(top - 8).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0B1324">${r.text || f1(r.value)}</text>`;
      const lb = String(r.label);
      g += `<text x="${(x + bw / 2).toFixed(1)}" y="${(pad.t + ih + 17).toFixed(1)}" text-anchor="middle" font-size="10.2" font-weight="700" fill="#3A465B">${esc(lb.length > 8 ? lb.slice(0, 8) + '…' : lb)}</text>`;
      if (r.sub) {
        g += `<text x="${(x + bw / 2).toFixed(1)}" y="${(pad.t + ih + 31).toFixed(1)}" text-anchor="middle" font-size="8.8" fill="#A6B1C2" font-weight="600">${esc(r.sub)}</text>`;
      }
    });
    const cap = opts.threshold
      ? `<div class="ch-cap"><i></i>빨간 점선 = 상위 25% 기준 ${opts.threshold}점 (성별 구분 없는 남성 참고치)</div>` : '';
    return `<svg class="ch-cols" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(opts.label || '비교 차트')}">
      <defs>${defs.join('')}</defs>${g}</svg>${cap}`;
  }

  /* ---------- 100% 누적 막대(분포) ---------- */
  function stacked(rows, opts) {
    opts = opts || {};
    return `<div class="ch-stack">${rows.map((r) => {
      const total = r.counts.low + r.counts.mid + r.counts.high || 1;
      const seg = (k, color, label) => {
        const v = r.counts[k] || 0;
        const p = (v / total) * 100;
        if (!v) return '';
        return `<div class="seg" style="width:${p}%;background:${color}" title="${esc(r.label)} · ${label} ${v}명 (${p.toFixed(1)}%)">${p >= 12 ? v : ''}</div>`;
      };
      return `<div class="ch-stack-row">
        <div class="ch-stack-label">${esc(r.label)}<span>${r.n}명</span></div>
        <div class="ch-stack-track">
          ${seg('low', 'linear-gradient(180deg,#34D399,#047857)', '양호')}${seg('mid', 'linear-gradient(180deg,#F7B250,#D97706)', '잠재위험')}${seg('high', 'linear-gradient(180deg,#F2547A,#C01A3C)', '고위험')}
        </div>
        <div class="ch-stack-val">고위험 <b style="color:${r.highRatio >= 25 ? '#A8231A' : '#3A465B'}">${r.highRatio}%</b></div>
      </div>`;
    }).join('')}</div>
    ${opts.legend === false ? '' : `<div class="ch-legend">
      <span><i style="background:linear-gradient(180deg,#34D399,#047857)"></i>양호</span>
      <span><i style="background:linear-gradient(180deg,#F7B250,#D97706)"></i>잠재위험군</span>
      <span><i style="background:linear-gradient(180deg,#F2547A,#C01A3C)"></i>고위험군</span>
      <span class="hint">숫자는 인원 (명)</span>
    </div>`}`;
  }

  /* ---------- 진행률 바 ---------- */
  function progress(rate, opts) {
    opts = opts || {};
    return `<div class="ch-prog"><div class="ch-prog-track"><span style="width:${Math.max(0, Math.min(100, rate))}%"></span></div>
      <div class="ch-prog-val">${rate}%<small>${opts.note || ''}</small></div></div>`;
  }

  return { hbar, radar, columns, stacked, progress, toneColor, esc, f1 };
})();
