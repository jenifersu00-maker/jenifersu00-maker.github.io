/* SafeCare Note — 오프라인 QR 코드 생성기 (외부 라이브러리·CDN 없음)
   · 바이트 모드, 오류정정 레벨 M, 버전 1~10 자동 선택 (최대 213바이트)
   · SVG 문자열 / 매트릭스 반환. 스캔 가능한 정규 QR(ISO/IEC 18004) 규격 구현.
   사용: SCNQR.svg('https://...', {size:180, margin:4})  */
window.SCNQR = (function () {
  'use strict';

  /* ---------- GF(256) ---------- */
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function () {
    let x = 1;
    for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11D; }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  const mul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];

  function polyMul(a, b) {
    const out = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length; j++) out[i + j] ^= mul(a[i], b[j]);
    }
    return out;
  }
  const GEN = {};
  function genPoly(deg) {
    if (GEN[deg]) return GEN[deg];
    let g = [1];
    for (let i = 0; i < deg; i++) g = polyMul(g, [1, EXP[i]]);
    GEN[deg] = g;
    return g;
  }
  function rsRemainder(data, deg) {
    const g = genPoly(deg);
    const res = new Array(deg).fill(0);
    for (let d = 0; d < data.length; d++) {
      const factor = data[d] ^ res[0];
      res.shift();
      res.push(0);
      if (factor !== 0) {
        for (let i = 0; i < deg; i++) res[i] ^= mul(g[i + 1], factor);
      }
    }
    return res;
  }

  /* ---------- 버전별 테이블 (오류정정 레벨 M) ---------- */
  //            v1  v2  v3  v4  v5   v6   v7   v8   v9   v10
  const EC_PER_BLOCK = { 1: 10, 2: 16, 3: 26, 4: 18, 5: 24, 6: 16, 7: 18, 8: 22, 9: 22, 10: 26 };
  const NUM_BLOCKS = { 1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 4, 7: 4, 8: 4, 9: 5, 10: 5 };
  const DATA_CODEWORDS = { 1: 16, 2: 28, 3: 44, 4: 64, 5: 86, 6: 108, 7: 124, 8: 154, 9: 182, 10: 216 };
  const ALIGN = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
    6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
  };

  /* ---------- 데이터 부호화 ---------- */
  function utf8Bytes(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) { out.push(0xC0 | (c >> 6), 0x80 | (c & 63)); }
      else if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) {
        const c2 = str.charCodeAt(++i);
        const cp = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
        out.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else { out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
    }
    return out;
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const countBits = v <= 9 ? 8 : 16;
      const need = 4 + countBits + byteLen * 8;
      if (need <= DATA_CODEWORDS[v] * 8) return v;
    }
    throw new Error('QR 데이터가 너무 깁니다 (최대 213바이트)');
  }

  function encodeCodewords(bytes, version) {
    const total = DATA_CODEWORDS[version];
    const capBits = total * 8;
    const bits = [];
    const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    push(4, 4);                                  // 바이트 모드
    push(bytes.length, version <= 9 ? 8 : 16);   // 문자 수
    bytes.forEach((b) => push(b, 8));
    for (let i = 0; i < 4 && bits.length < capBits; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const cw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      cw.push(v);
    }
    let pad = 0xEC;
    while (cw.length < total) { cw.push(pad); pad = pad === 0xEC ? 0x11 : 0xEC; }
    return cw;
  }

  function interleave(dataCodewords, version) {
    const nb = NUM_BLOCKS[version];
    const ecLen = EC_PER_BLOCK[version];
    const total = dataCodewords.length;
    const shortLen = Math.floor(total / nb);
    const numLong = total % nb;
    const blocks = [];
    let pos = 0;
    for (let i = 0; i < nb; i++) {
      const len = shortLen + (i >= nb - numLong ? 1 : 0);
      const d = dataCodewords.slice(pos, pos + len);
      pos += len;
      blocks.push({ data: d, ec: rsRemainder(d, ecLen) });
    }
    const out = [];
    const maxData = shortLen + (numLong ? 1 : 0);
    for (let i = 0; i < maxData; i++) {
      blocks.forEach((b) => { if (i < b.data.length) out.push(b.data[i]); });
    }
    for (let i = 0; i < ecLen; i++) blocks.forEach((b) => out.push(b.ec[i]));
    return out;
  }

  /* ---------- 매트릭스 ---------- */
  const DBG = {};
  function formatBits(mask) {
    const data = (0 << 3) | mask;   // EC level M = 00
    let d = data << 10;
    for (let i = 14; i >= 10; i--) if ((d >> i) & 1) d ^= 0x537 << (i - 10);
    return (((data << 10) | d) ^ 0x5412) & 0x7FFF;
  }
  function versionBits(version) {
    let d = version << 12;
    for (let i = 17; i >= 12; i--) if ((d >> i) & 1) d ^= 0x1F25 << (i - 12);
    return ((version << 12) | d) & 0x3FFFF;
  }

  const MASK = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => ((((r * c) % 2) + ((r * c) % 3)) % 2) === 0,
    (r, c) => ((((r + c) % 2) + ((r * c) % 3)) % 2) === 0
  ];

  function buildMatrix(version, codewords, mask) {
    const size = version * 4 + 17;
    const m = Array.from({ length: size }, () => new Array(size).fill(false));
    const fn = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (r, c, dark) => { m[r][c] = !!dark; fn[r][c] = true; };

    // finder + separator
    [0, size - 7].forEach((r0) => [0, size - 7].forEach((c0) => {
      if (r0 === size - 7 && c0 === size - 7) return;   // 우하단에는 파인더 없음
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          set(r, c, dark);
        }
      }
    }));

    // timing
    for (let i = 8; i < size - 8; i++) {
      set(6, i, i % 2 === 0);
      set(i, 6, i % 2 === 0);
    }

    // alignment
    const ap = ALIGN[version];
    ap.forEach((ar) => ap.forEach((ac) => {
      const corner = (ar === 6 && ac === 6) || (ar === 6 && ac === ap[ap.length - 1]) ||
        (ar === ap[ap.length - 1] && ac === 6);
      if (corner) return;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          set(ar + dr, ac + dc, dark);
        }
      }
    }));

    // format info reservation
    for (let i = 0; i <= 8; i++) { if (!fn[8][i]) set(8, i, false); if (!fn[i][8]) set(i, 8, false); }
    for (let i = 0; i < 8; i++) { set(8, size - 1 - i, false); set(size - 1 - i, 8, false); }
    set(size - 8, 8, true); // dark module

    // version info
    if (version >= 7) {
      const vb = versionBits(version);
      for (let i = 0; i < 18; i++) {
        const bit = ((vb >> i) & 1) === 1;
        const a = size - 11 + (i % 3), b = Math.floor(i / 3);
        set(b, a, bit);
        set(a, b, bit);
      }
    }

    // data placement
    let bitIdx = 0;
    let dir = -1;
    const totalBits = codewords.length * 8;
    const trace = [];
    const nextBit = () => {
      if (bitIdx >= totalBits) return false;
      const b = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
      bitIdx++;
      return b === 1;
    };
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const row = dir === -1 ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const col = right - j;
          if (fn[row][col]) continue;
          let bit = nextBit();
          if (MASK[mask](row, col)) bit = !bit;
          m[row][col] = bit;
          if (trace.length < 24) trace.push(`${row},${col},${bit ? 1 : 0}${fn[row][col] ? 'F' : ''}`);
        }
      }
      dir = -dir;
    }
    const freeCells = m.reduce((acc, row, r) => acc + row.filter((_, c) => !fn[r][c]).length, 0);
    DBG.free = freeCells; DBG.trace = trace; DBG.bitsUsed = bitIdx;

    // format info
    const fb = formatBits(mask);
    const get = (i) => ((fb >> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) m[i][8] = get(i);
    m[7][8] = get(6);
    m[8][8] = get(7);
    m[8][7] = get(8);
    for (let i = 9; i < 15; i++) m[8][14 - i] = get(i);
    for (let i = 0; i < 8; i++) m[8][size - 1 - i] = get(i);
    for (let i = 8; i < 15; i++) m[size - 15 + i][8] = get(i);
    m[size - 8][8] = true;

    return m;
  }
  /* ---------- 마스크 선택 (페널티) ---------- */
  function penalty(m) {
    const size = m.length;
    let p = 0;
    const line = (get) => {
      for (let a = 0; a < size; a++) {
        let run = 1;
        for (let b = 1; b < size; b++) {
          if (get(a, b) === get(a, b - 1)) run++;
          else { if (run >= 5) p += 3 + (run - 5); run = 1; }
        }
        if (run >= 5) p += 3 + (run - 5);
      }
    };
    line((a, b) => m[a][b]);
    line((a, b) => m[b][a]);
    // 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) p += 3;
      }
    }
    // finder-like 1:1:3:1:1
    const pat = [true, false, true, true, true, false, true];
    const scan = (get) => {
      for (let a = 0; a < size; a++) {
        for (let b = 0; b <= size - 7; b++) {
          let ok = true;
          for (let k = 0; k < 7; k++) if (get(a, b + k) !== pat[k]) { ok = false; break; }
          if (!ok) continue;
          const before = b >= 4 ? [1, 2, 3, 4].every((d) => get(a, b - d) === false) : false;
          const after = b + 11 <= size ? [7, 8, 9, 10].every((d) => get(a, b + d) === false) : false;
          if (before || after) p += 40;
        }
      }
    };
    scan((a, b) => m[a][b]);
    scan((a, b) => m[b][a]);
    // dark ratio
    let dark = 0;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (m[r][c]) dark++;
    const ratio = (dark / (size * size)) * 100;
    p += Math.floor(Math.abs(ratio - 50) / 5) * 10;
    return p;
  }

  function matrix(text, opts) {
    opts = opts || {};
    const bytes = utf8Bytes(String(text));
    const version = opts.version || chooseVersion(bytes.length);
    const codewords = interleave(encodeCodewords(bytes, version), version);
    if (opts.mask !== undefined && opts.mask >= 0 && opts.mask < 8) {
      return { version, mask: opts.mask, modules: buildMatrix(version, codewords, opts.mask) };
    }
    let bestMask = 0;
    let best = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const m = buildMatrix(version, codewords, mask);
      const score = penalty(m);
      if (score < bestScore) { bestScore = score; best = m; bestMask = mask; }
    }
    return { version, mask: bestMask, modules: best };
  }

  /* ---------- SVG ---------- */
  function svg(text, opts) {
    opts = opts || {};
    const margin = opts.margin === undefined ? 4 : opts.margin;
    const dark = opts.dark || '#0B2545';
    const light = opts.light || '#FFFFFF';
    const qr = matrix(text);
    const size = qr.modules.length;
    const dim = size + margin * 2;
    const path = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (qr.modules[r][c]) path.push(`M${c + margin},${r + margin}h1v1h-1z`);
      }
    }
    const px = opts.size ? `width="${opts.size}" height="${opts.size}"` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" ${px} ` +
      `shape-rendering="crispEdges" role="img" aria-label="${opts.label || 'QR 코드'}">` +
      `<rect width="${dim}" height="${dim}" fill="${light}"/>` +
      `<path d="${path.join('')}" fill="${dark}"/>` +
      `<title>${opts.label || 'QR 코드'}</title></svg>`;
  }

  return { matrix, svg, utf8Bytes, chooseVersion,
    /* 디버그·검증용 */ codewords: (text, version) => interleave(encodeCodewords(utf8Bytes(String(text)), version), version), debug: () => DBG };
})();
