/* SafeCare Note — 콘솔·보고서용 경량 차트 (외부 라이브러리 없음)
   모든 함수는 HTML 문자열을 반환한다(SVG 또는 CSS 막대). 인쇄(A4)에서도 그대로 출력된다. */
window.CH = (function () {
  'use strict';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);

  const toneColor = { high: '#DC2626', mid: '#F59E0B', low: '#0E9F6E' };

  /* ---------- 가로 막대 + 참고치 기준선 ---------- */
  function hbar(rows, opts) {
    opts = opts || {};
    const showCuts = opts.cuts !== false;
    return `<div class="ch-hbar">${rows.map((r) => {
      const max = opts.max || 100;
      const w = Math.max(1.5, Math.min(100, (r.value / max) * 100));
      const color = r.color || toneColor[r.tone] || '#0E9F6E';
      const cuts = showCuts && r.cuts ? r.cuts.map((c) =>
        `<div class="cut ${c.tone || ''}" style="left:${(c.value / max) * 100}%" title="${esc(c.label || '')}"></div>`).join('') : '';
      return `<div class="ch-row">
        <div class="ch-name" title="${esc(r.label)}">${esc(r.label)}</div>
        <div class="ch-track">
          <div class="ch-fill" style="width:${w}%;background:${color}"></div>${cuts}
          ${r.mark ? `<div class="ch-mark" style="left:${(r.mark / max) * 100}%"></div>` : ''}
        </div>
        <div class="ch-val" style="color:${color}">${r.text || f1(r.value)}</div>
      </div>`;
    }).join('')}</div>`;
  }

  /* ---------- 레이더(거미줄) ---------- */
  function radar(labels, series, opts) {
    opts = opts || {};
    const size = opts.size || 320;
    const cx = size / 2, cy = size / 2;
    const R = size * 0.34;
    const N = labels.length;
    const max = opts.max || 100;
    const pt = (i, v) => {
      const ang = (Math.PI * 2 * i) / N - Math.PI / 2;
      const rr = (Math.max(0, Math.min(max, v)) / max) * R;
      return [cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr];
    };
    let grid = '';
    [0.25, 0.5, 0.75, 1].forEach((k) => {
      const pts = Array.from({ length: N }, (_, i) => pt(i, max * k).map((v) => v.toFixed(1)).join(',')).join(' ');
      grid += `<polygon points="${pts}" fill="none" stroke="#E2E8F0" stroke-width="1"/>`;
    });
    labels.forEach((lb, i) => {
      const [x, y] = pt(i, max * 1.16);
      grid += `<line x1="${cx}" y1="${cy}" x2="${pt(i, max)[0].toFixed(1)}" y2="${pt(i, max)[1].toFixed(1)}" stroke="#E2E8F0"/>`;
      grid += `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">${esc(lb)}</text>`;
    });
    let paths = '';
    series.forEach((s) => {
      const pts = s.values.map((v, i) => pt(i, v).map((x) => x.toFixed(1)).join(',')).join(' ');
      paths += `<polygon points="${pts}" fill="${s.color}" fill-opacity="${s.fill === undefined ? 0.12 : s.fill}" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" ${s.dash ? 'stroke-dasharray="5 4"' : ''}/>`;
      if (s.dots !== false) {
        s.values.forEach((v, i) => {
          const [x, y] = pt(i, v);
          paths += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${s.color}"/>`;
        });
      }
    });
    return `<svg class="ch-radar" viewBox="0 0 ${size} ${size}" width="100%" role="img" aria-label="${esc(opts.label || '영역별 비교 레이더')}">${grid}${paths}</svg>`;
  }

  /* ---------- 세로 막대(부서·성별 비교) ---------- */
  function columns(rows, opts) {
    opts = opts || {};
    const W = 640, H = opts.height || 230;
    const pad = { l: 34, r: 12, t: 18, b: 46 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const max = opts.max || 100;
    const n = Math.max(1, rows.length);
    const slot = iw / n;
    const bw = Math.min(58, slot * 0.56);
    const y = (v) => pad.t + ih - (v / max) * ih;
    let g = '';
    for (let v = 0; v <= max; v += max / 4) {
      g += `<line x1="${pad.l}" y1="${y(v).toFixed(1)}" x2="${W - pad.r}" y2="${y(v).toFixed(1)}" stroke="#EEF2F7"/>`;
      g += `<text x="${pad.l - 6}" y="${(y(v) + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="#94A3B8">${Math.round(v)}</text>`;
    }
    if (opts.threshold) {
      g += `<line x1="${pad.l}" y1="${y(opts.threshold).toFixed(1)}" x2="${W - pad.r}" y2="${y(opts.threshold).toFixed(1)}" stroke="#B91C1C" stroke-width="1.2" stroke-dasharray="6 4"/>`;
      g += `<text x="${pad.l + 2}" y="${(y(opts.threshold) - 5).toFixed(1)}" text-anchor="start" font-size="9.5" font-weight="700" fill="#B91C1C">상위 25% 기준 ${opts.threshold}</text>`;
    }
    rows.forEach((r, i) => {
      const x = pad.l + slot * i + (slot - bw) / 2;
      const color = r.color || toneColor[r.tone] || '#0E9F6E';
      g += `<rect x="${x.toFixed(1)}" y="${y(r.value).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, pad.t + ih - y(r.value)).toFixed(1)}" rx="5" fill="${color}"/>`;
      g += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y(r.value) - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#0B2545">${r.text || f1(r.value)}</text>`;
      const lb = String(r.label);
      g += `<text x="${(x + bw / 2).toFixed(1)}" y="${(pad.t + ih + 16).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">${esc(lb.length > 8 ? lb.slice(0, 8) + '…' : lb)}</text>`;
      if (r.sub) {
        g += `<text x="${(x + bw / 2).toFixed(1)}" y="${(pad.t + ih + 30).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="#64748B">${esc(r.sub)}</text>`;
      }
    });
    return `<svg class="ch-cols" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(opts.label || '비교 차트')}">${g}</svg>`;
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
          ${seg('low', '#0E9F6E', '양호')}${seg('mid', '#F59E0B', '잠재위험')}${seg('high', '#DC2626', '고위험')}
        </div>
        <div class="ch-stack-val">고위험 ${r.highRatio}%</div>
      </div>`;
    }).join('')}</div>
    <div class="ch-legend">
      <span><i style="background:#0E9F6E"></i>양호</span>
      <span><i style="background:#F59E0B"></i>잠재위험군</span>
      <span><i style="background:#DC2626"></i>고위험군</span>
      <span class="hint">숫자는 인원 (명)</span>
    </div>`;
  }

  /* ---------- 진행률 바 ---------- */
  function progress(rate, opts) {
    opts = opts || {};
    return `<div class="ch-prog"><div class="ch-prog-track"><span style="width:${Math.max(0, Math.min(100, rate))}%"></span></div>
      <div class="ch-prog-val">${rate}%<small>${opts.note || ''}</small></div></div>`;
  }

  return { hbar, radar, columns, stacked, progress, toneColor, esc, f1 };
})();
