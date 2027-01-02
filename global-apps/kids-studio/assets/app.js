/* ==========================================================================
   BrightSprout Kids — printable activity worksheet generator
   by MM Studio Lab · 100% client-side · no tracking, no uploads
   Kids only: counting match, alphabet tracing, simple maze, shape patterns.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     CONFIG — paste your live checkout link (Gumroad / Polar / Creem) here.
     While it is empty, the Pro button never pretends to take a payment.
     --------------------------------------------------------------------- */
  var CONFIG = {
    CHECKOUT_URL: '',
    PRO_PRICE: '$4.99'
  };

  /* ---------------------------------------------------------------------
     Static data
     --------------------------------------------------------------------- */
  var PAPER = {
    letter: { label: 'US Letter', cssW: '8.5in', cssH: '11in', wpx: 816, hpx: 1056, page: '8.5in 11in' },
    a4: { label: 'A4', cssW: '210mm', cssH: '297mm', wpx: 793.7, hpx: 1122.5, page: '210mm 297mm' }
  };

  var DIFF_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  var DIFF_HINTS = {
    easy: 'Gentle start: fewer items and bigger print.',
    medium: 'A step up: more items and a little less support.',
    hard: 'Full session: more items, mixed steps and two blanks.'
  };

  var ACTIVITIES = [
    { id: 'counting', title: 'Counting Match', desc: 'Count the pictures, write the number', sheetTitle: 'COUNT AND WRITE' },
    { id: 'tracing', title: 'Alphabet Tracing', desc: 'Trace big letters on handwriting guides', sheetTitle: 'ALPHABET TRACING' },
    { id: 'maze', title: 'Simple Maze', desc: 'A friendly maze from start to star', sheetTitle: 'SIMPLE MAZE' },
    { id: 'shapes', title: 'Shape Patterns', desc: 'Finish the pattern that comes next', sheetTitle: 'SHAPE PATTERNS' }
  ];

  var COLORS = { teal: '#6D28D9', copper: '#F43F5E', sage: '#16A34A', pine: '#2E1065', sky: '#0284C7' };
  var SHAPE_NAMES = { circle: 'CIRCLE', square: 'SQUARE', triangle: 'TRIANGLE', star: 'STAR', diamond: 'DIAMOND', heart: 'HEART' };

  var MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

  var LEAF_SVG = '<svg viewBox="0 0 32 32" width="13" height="13" aria-hidden="true"><path d="M26 5c-10 0-18 5-18 14 0 3.5 1.2 6 2.4 7.6C13 20.4 17 15.6 23.6 12 18.8 16 15 20.6 12.6 27 21 28 29 21.5 29 12c0-2.8-.6-5.2-3-7z" fill="#fff"/></svg>';

  /* ---------------------------------------------------------------------
     Small utilities
     --------------------------------------------------------------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seed) {
    var r = mulberry32(seed >>> 0);
    return {
      next: r,
      int: function (min, max) { return Math.floor(r() * (max - min + 1)) + min; },
      shuffle: function (arr) {
        var a = arr.slice();
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(r() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      }
    };
  }

  function newSeed() {
    return (Math.floor(Math.random() * 0xFFFFFFFF) ^ (Date.now() & 0xFFFF)) >>> 0;
  }

  function titleCaseUpper(s) {
    return s.charAt(0) + s.slice(1).toLowerCase();
  }

  function parseDate(str) {
    var s = String(str || '').trim();
    if (!s) return null;
    var d = new Date(s);
    if (!isNaN(d.getTime())) return d;
    return null;
  }

  function defaultDateString() {
    var d = new Date();
    return titleCaseUpper(MONTHS[d.getMonth()]) + ' ' + d.getDate() + ', ' + d.getFullYear();
  }

  /* ---------------------------------------------------------------------
     SVG shapes (used by the number & pattern sheet)
     --------------------------------------------------------------------- */
  function svgShape(shape, colorKey, size) {
    var c = COLORS[colorKey] || COLORS.pine;
    var inner = '';
    switch (shape) {
      case 'circle': inner = '<circle cx="24" cy="24" r="19" fill="' + c + '"/>'; break;
      case 'square': inner = '<rect x="6" y="6" width="36" height="36" rx="3" fill="' + c + '"/>'; break;
      case 'triangle': inner = '<path d="M24 5 L45 42 H3 Z" fill="' + c + '" stroke-linejoin="round"/>'; break;
      case 'diamond': inner = '<path d="M24 3 L45 24 L24 45 L3 24 Z" fill="' + c + '"/>'; break;
      case 'star': inner = '<path d="M24 3 L30.2 17.6 L46 19.1 L34.2 29.6 L37.8 45 L24 37 L10.2 45 L13.8 29.6 L2 19.1 L17.8 17.6 Z" fill="' + c + '"/>'; break;
      case 'heart': inner = '<path d="M24 43 C10 33 4 25 4 17.5 C4 11 9 6 15.2 6 C19 6 22.2 8 24 11 C25.8 8 29 6 32.8 6 C39 6 44 11 44 17.5 C44 25 38 33 24 43 Z" fill="' + c + '"/>'; break;
      default: inner = '<circle cx="24" cy="24" r="19" fill="' + c + '"/>';
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 48 48" aria-hidden="true">' + inner + '</svg>';
  }

  /* =====================================================================
     GENERATORS — each returns { body, answer }
     ===================================================================== */

  /* ---------- 1. Counting Match ---------- */
  var COUNT_SHAPES = ['star', 'heart', 'circle', 'square', 'triangle', 'diamond'];
  var COUNT_COLORS = ['teal', 'copper', 'sage', 'sky'];

  function genCounting(rng, ctx) {
    var d = ctx.diff;
    var rows = [];
    var i;
    if (d === 'easy') {
      rng.shuffle([2, 3, 4, 5]).forEach(function (n) { rows.push({ a: n, b: null }); });
    } else if (d === 'medium') {
      rng.shuffle([4, 5, 6, 7, 8, 9, 10]).slice(0, 5).forEach(function (n) { rows.push({ a: n, b: null }); });
    } else {
      for (i = 0; i < 4; i++) {
        var a, b;
        do { a = rng.int(1, 5); b = rng.int(1, 5); } while (a + b > 10 || a + b < 4);
        rows.push({ a: a, b: b });
      }
    }
    var iconSize = d === 'easy' ? 40 : (d === 'medium' ? 36 : 32);

    var body =
      '<p class="task">' + (d === 'hard' ? 'Count each group. Write the total in the box.' : 'Count the pictures in each row. Write the number in the box.') + '</p>' +
      '<div class="cnt-list">' +
        rows.map(function (r, idx) {
          var shape = COUNT_SHAPES[idx % COUNT_SHAPES.length];
          var color = COUNT_COLORS[idx % COUNT_COLORS.length];
          function group(n) {
            var s = '';
            for (var k = 0; k < n; k++) s += svgShape(shape, color, iconSize);
            return '<span class="cnt-icons">' + s + '</span>';
          }
          var inner = r.b === null
            ? group(r.a) + '<span class="cnt-eq">=</span>'
            : group(r.a) + '<span class="cnt-plus">+</span>' + group(r.b) + '<span class="cnt-eq">=</span>';
          return '<div class="cnt-row"><span class="cnt-no">' + (idx + 1) + '</span>' + inner + '<span class="cnt-box"></span></div>';
        }).join('') +
      '</div>' +
      '<div class="tip"><b>Tip</b><span>Count out loud together and touch each picture once.</span></div>';

    var answer =
      '<p class="ak-lead">Counting Match &middot; answers</p>' +
      '<ol class="ak-list">' +
        rows.map(function (r, idx) {
          var q = r.b === null ? String(r.a) : (r.a + ' + ' + r.b);
          return '<li><span class="ak-idx">' + (idx + 1) + '</span><span>' + q + '</span><span class="ak-arrow">=</span><span class="ak-hit">' + (r.a + (r.b || 0)) + '</span></li>';
        }).join('') +
      '</ol>' +
      '<p class="ak-note">If a child miscounts, ask them to touch each picture again and say the number out loud. Praise the effort first, then count together.</p>';
    return { body: body, answer: answer };
  }

  /* ---------- 2. Alphabet Tracing ---------- */
  var LETTER_WORDS = {
    A: 'APPLE', B: 'BALL', C: 'CAT', D: 'DOG', E: 'EGG', F: 'FISH', G: 'GATE', H: 'HAT',
    I: 'IGLOO', J: 'JAM', K: 'KITE', L: 'LION', M: 'MOON', N: 'NEST', O: 'ORANGE', P: 'PENCIL',
    Q: 'QUEEN', R: 'RABBIT', S: 'SUN', T: 'TREE', U: 'UMBRELLA', V: 'VAN', W: 'WATER',
    X: 'X-RAY', Y: 'YARN', Z: 'ZEBRA'
  };
  var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  // Measured glyph widths for Andika 700 (fraction of font-size) so every tracing row fits both Letter and A4.
  var GLYPH_W = {
    upper: { A: 0.73, B: 0.68, C: 0.68, D: 0.73, E: 0.59, F: 0.59, G: 0.72, H: 0.74, I: 0.51, J: 0.5, K: 0.7, L: 0.55, M: 0.91, N: 0.75, O: 0.73, P: 0.62, Q: 0.75, R: 0.67, S: 0.61, T: 0.62, U: 0.73, V: 0.72, W: 1.04, X: 0.67, Y: 0.67, Z: 0.61 },
    lower: { a: 0.61, b: 0.59, c: 0.5, d: 0.62, e: 0.54, f: 0.39, g: 0.58, h: 0.6, i: 0.31, j: 0.33, k: 0.56, l: 0.31, m: 0.86, n: 0.61, o: 0.57, p: 0.6, q: 0.59, r: 0.49, s: 0.51, t: 0.43, u: 0.61, v: 0.54, w: 0.77, x: 0.58, y: 0.54, z: 0.52 }
  };
  var TRACE_AVAIL = 690; // usable row width in px on A4 (the narrower sheet), with a safety margin

  function traceRowHtml(glyph, fs, rh, mb, maxCount) {
    var baseline = rh - 2;
    var textTop = baseline - 0.915 * fs;
    var lineMid = baseline - 0.50 * fs;
    var lineTop = baseline - 0.72 * fs;
    var gap = Math.round(fs * 0.1);
    var isLower = glyph === glyph.toLowerCase();
    var ratio = (isLower ? GLYPH_W.lower : GLYPH_W.upper)[glyph] || 0.78;
    var gw = ratio * 1.03 * fs;
    var fits = Math.floor((TRACE_AVAIL - 20 + gap) / (gw + gap));
    var glyphCount = Math.max(2, Math.min(maxCount || 12, fits));
    var glyphs = '';
    for (var i = 0; i < glyphCount; i++) {
      glyphs += '<span' + (i === 0 ? ' class="model"' : '') + '>' + glyph + '</span>';
    }
    return '<div class="trace-row" style="--rh:' + rh + 'px;margin-bottom:' + mb + 'px;--line-top:' + lineTop.toFixed(1) + 'px;--line-mid:' + lineMid.toFixed(1) + 'px;">' +
      '<span class="tr-glyphs" style="--fs:' + fs + 'px;--text-top:' + textTop.toFixed(1) + 'px;--gap:' + gap + 'px;">' + glyphs + '</span>' +
      '</div>';
  }

  function blankTraceRowHtml(rh, mb, fs) {
    var baseline = rh - 2;
    var lineMid = baseline - 0.50 * fs;
    var lineTop = baseline - 0.72 * fs;
    return '<div class="trace-row" style="--rh:' + rh + 'px;margin-bottom:' + mb + 'px;--line-top:' + lineTop.toFixed(1) + 'px;--line-mid:' + lineMid.toFixed(1) + 'px;"></div>';
  }

  function genTracing(rng, ctx) {
    var d = ctx.diff;
    var count = { easy: 1, medium: 2, hard: 3 }[d];
    var letters = rng.shuffle(ALPHABET).slice(0, count).sort();
    var rows = '';
    var fs, rh, mb, traceCount;

    if (d === 'easy') {
      fs = 92; rh = 134; mb = 24; traceCount = 12;
      letters.forEach(function (L) {
        rows += traceRowHtml(L, fs, rh, mb, traceCount);
        rows += traceRowHtml(L.toLowerCase(), fs, rh, mb, traceCount);
        rows += blankTraceRowHtml(rh, mb, fs);
        rows += blankTraceRowHtml(rh, mb, fs);
      });
    } else if (d === 'medium') {
      fs = 90; rh = 130; mb = 22; traceCount = 11;
      letters.forEach(function (L) {
        rows += traceRowHtml(L, fs, rh, mb, traceCount);
        rows += traceRowHtml(L.toLowerCase(), fs, rh, mb, traceCount);
      });
    } else {
      fs = 66; rh = 96; mb = 18; traceCount = 12;
      letters.forEach(function (L) {
        rows += traceRowHtml(L, fs, rh, mb, traceCount);
        rows += traceRowHtml(L.toLowerCase(), fs, rh, mb, traceCount);
      });
    }

    var body =
      '<p class="task">' + (d === 'easy' ? 'Trace the purple letters. Then write your own on the blank lines.' : 'Trace each purple letter with a pencil. Take your time.') + '</p>' +
      '<div class="tr-list">' + rows + '</div>';

    var answer =
      '<p class="ak-lead">Alphabet Tracing &middot; model letters</p>' +
      '<div class="ak-letters' + (letters.length === 1 ? ' one' : '') + '">' +
        letters.map(function (L) {
          return '<div class="ak-letter"><div class="big">' + L + ' ' + L.toLowerCase() + '</div><div class="word">' + L + ' &middot; ' + LETTER_WORDS[L] + '</div></div>';
        }).join('') +
      '</div>' +
      '<p class="ak-note">Say the sound first, then the stroke: trace the purple letters with a finger, then with a pencil, then write alone on the blank guide rows. Upper- and lowercase are taught together.</p>';
    return { body: body, answer: answer };
  }

  /* ---------- 3. Simple Maze ---------- */
  function genMazeCells(rng, n) {
    var cells = [];
    for (var y = 0; y < n; y++) {
      var row = [];
      for (var x = 0; x < n; x++) row.push({ t: true, r: true, b: true, l: true, v: false });
      cells.push(row);
    }
    var stack = [[0, 0]];
    cells[0][0].v = true;
    var dirs = [[0, -1, 't', 'b'], [1, 0, 'r', 'l'], [0, 1, 'b', 't'], [-1, 0, 'l', 'r']];
    while (stack.length) {
      var cur = stack[stack.length - 1];
      var cx = cur[0], cy = cur[1];
      var options = rng.shuffle(dirs).filter(function (d) {
        var nx = cx + d[0], ny = cy + d[1];
        return nx >= 0 && ny >= 0 && nx < n && ny < n && !cells[ny][nx].v;
      });
      if (!options.length) { stack.pop(); continue; }
      var pick = options[0];
      var nx2 = cx + pick[0], ny2 = cy + pick[1];
      cells[cy][cx][pick[2]] = false;
      cells[ny2][nx2][pick[3]] = false;
      cells[ny2][nx2].v = true;
      stack.push([nx2, ny2]);
    }
    cells[0][0].t = false;
    cells[n - 1][n - 1].b = false;
    return cells;
  }

  function solveMaze(cells, n) {
    var prev = {}, q = [[0, 0]], seen = { '0,0': true };
    var moves = [[0, -1, 't'], [1, 0, 'r'], [0, 1, 'b'], [-1, 0, 'l']];
    while (q.length) {
      var cur = q.shift();
      if (cur[0] === n - 1 && cur[1] === n - 1) break;
      for (var i = 0; i < moves.length; i++) {
        var m = moves[i];
        if (cells[cur[1]][cur[0]][m[2]]) continue;
        var nx = cur[0] + m[0], ny = cur[1] + m[1];
        var key = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= n || ny >= n || seen[key]) continue;
        seen[key] = true;
        prev[key] = cur[0] + ',' + cur[1];
        q.push([nx, ny]);
      }
    }
    var path = [], key2 = (n - 1) + ',' + (n - 1);
    while (key2) {
      var parts = key2.split(',').map(Number);
      path.unshift(parts);
      key2 = prev[key2];
    }
    return path;
  }

  function mazeSvg(cells, n, cell, showPath) {
    var P = 12;
    var size = n * cell + 2 * P;
    var sw = Math.max(4.5, cell * 0.085);
    var out = '<svg class="maze-svg" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Simple maze">';
    out += '<rect x="' + P + '" y="' + P + '" width="' + (n * cell) + '" height="' + (n * cell) + '" fill="#FFFFFF"/>';

    if (showPath) {
      var path = solveMaze(cells, n);
      var pts = path.map(function (p) {
        return (P + p[0] * cell + cell / 2) + ',' + (P + p[1] * cell + cell / 2);
      }).join(' ');
      out += '<polyline points="' + pts + '" fill="none" stroke="#6D28D9" stroke-width="' + (cell * 0.22).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>';
      out += '<circle cx="' + (P + cell / 2) + '" cy="' + (P + cell / 2) + '" r="' + (cell * 0.11).toFixed(1) + '" fill="#FFFFFF" stroke="#6D28D9" stroke-width="' + (cell * 0.05).toFixed(1) + '"/>';
    }

    var d = '';
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        var c = cells[y][x];
        var x0 = P + x * cell, y0 = P + y * cell;
        if (c.r && x < n - 1) d += 'M' + (x0 + cell) + ' ' + y0 + 'L' + (x0 + cell) + ' ' + (y0 + cell);
        if (c.b && y < n - 1) d += 'M' + x0 + ' ' + (y0 + cell) + 'L' + (x0 + cell) + ' ' + (y0 + cell);
      }
    }
    out += '<path d="' + d + '" fill="none" stroke="#221C45" stroke-width="' + sw.toFixed(1) + '" stroke-linecap="round"/>';
    out += '<rect x="' + P + '" y="' + P + '" width="' + (n * cell) + '" height="' + (n * cell) + '" fill="none" stroke="#221C45" stroke-width="6"/>';

    out += '<line x1="' + (P + 0.26 * cell) + '" y1="' + P + '" x2="' + (P + 0.74 * cell) + '" y2="' + P + '" stroke="#FFFFFF" stroke-width="9"/>';
    out += '<line x1="' + (P + (n - 1) * cell + 0.26 * cell) + '" y1="' + (P + n * cell) + '" x2="' + (P + (n - 1) * cell + 0.74 * cell) + '" y2="' + (P + n * cell) + '" stroke="#FFFFFF" stroke-width="9"/>';

    var sx = P + cell / 2, sy = P + cell / 2, sIn = cell * 0.17;
    out += '<rect x="' + (P + sIn) + '" y="' + (P + sIn) + '" width="' + (cell - 2 * sIn) + '" height="' + (cell - 2 * sIn) + '" fill="#16A34A"/>';
    out += '<path d="M' + (sx - cell * 0.14) + ' ' + (sy - cell * 0.11) + ' H' + (sx + cell * 0.14) + ' L' + sx + ' ' + (sy + cell * 0.13) + ' Z" fill="#FFFFFF"/>';

    var fx = P + (n - 1) * cell + cell / 2, fy = P + (n - 1) * cell + cell / 2;
    out += '<rect x="' + (P + (n - 1) * cell + sIn) + '" y="' + (P + (n - 1) * cell + sIn) + '" width="' + (cell - 2 * sIn) + '" height="' + (cell - 2 * sIn) + '" fill="#F43F5E"/>';
    var starR = cell * 0.26;
    var star = 'M24 3 L30.2 17.6 L46 19.1 L34.2 29.6 L37.8 45 L24 37 L10.2 45 L13.8 29.6 L2 19.1 L17.8 17.6 Z';
    out += '<path d="' + star + '" fill="#FFFFFF" transform="translate(' + (fx - starR * 1.0) + ' ' + (fy - starR * 1.0) + ') scale(' + (starR * 2 / 48) + ')"/>';
    out += '</svg>';
    return out;
  }

  function genMaze(rng, ctx) {
    var n = { easy: 5, medium: 7, hard: 9 }[ctx.diff];
    var cell = { easy: 104, medium: 75, hard: 58 }[ctx.diff];
    var cells = genMazeCells(rng, n);
    var body =
      '<p class="task">Draw a path from the green START square to the red star. Stay inside the walls.</p>' +
      '<div class="maze-wrap">' + mazeSvg(cells, n, cell, false) + '</div>' +
      '<div class="tip"><b>Tip</b><span>Trace the path with a finger first, then draw it slowly with a pencil.</span></div>';

    var ansCell = Math.round(372 / n);
    var answer =
      '<p class="ak-lead">Simple Maze &middot; solution</p>' +
      '<div class="ak-maze">' +
        mazeSvg(cells, n, ansCell, true) +
        '<div class="ak-maze-copy">The correct path is traced in purple.<br><br>If a child gets stuck: start again from the green square with a finger, and ask &ldquo;which way can you go?&rdquo; at each turn. Backing up from a wall is part of the learning.</div>' +
      '</div>';
    return { body: body, answer: answer };
  }

  /* ---------- 4. Shape Patterns ---------- */
  var SHAPE_SET = ['circle', 'square', 'triangle', 'star', 'diamond', 'heart'];
  var PAT_COLORS = ['teal', 'copper', 'sage', 'pine'];

  function genShapes(rng, ctx) {
    var d = ctx.diff;
    var rows = [];

    function unitOf(len) {
      var shapes = rng.shuffle(SHAPE_SET).slice(0, len);
      var colors = rng.shuffle(PAT_COLORS).slice(0, len);
      return shapes.map(function (s, i) { return { s: s, c: colors[i] }; });
    }
    function makeRow(unit, total, missing) {
      var items = [], solved = [];
      for (var k = 0; k < total; k++) {
        var v = unit[k % unit.length];
        if (missing.indexOf(k) >= 0) { items.push(null); solved.push(v); }
        else items.push(v);
      }
      return { items: items, solved: solved };
    }

    var i;
    if (d === 'easy') {
      for (i = 0; i < 4; i++) rows.push(makeRow(unitOf(2), 6, [5]));
    } else if (d === 'medium') {
      for (i = 0; i < 3; i++) rows.push(makeRow(unitOf(3), 6, [5]));
      for (i = 0; i < 2; i++) rows.push(makeRow(unitOf(4), 6, [5]));
      rows = rng.shuffle(rows);
    } else {
      for (i = 0; i < 5; i++) rows.push(makeRow(unitOf(3), 7, [5, 6]));
    }
    var size = d === 'easy' ? 48 : (d === 'medium' ? 44 : 42);

    var body =
      '<p class="task">Look at each pattern. Draw the shape that comes next in each empty box.</p>' +
      '<div class="pat-list">' +
        rows.map(function (row, idx) {
          return '<div class="pat-row"><span class="cnt-no">' + (idx + 1) + '</span><div class="pat-items">' +
            row.items.map(function (v) {
              return v === null ? '<span class="pat-box">?</span>' : svgShape(v.s, v.c, size);
            }).join('') +
            '</div></div>';
        }).join('') +
      '</div>' +
      '<div class="tip"><b>Tip</b><span>Say the pattern out loud together: &ldquo;circle, circle, triangle&hellip;&rdquo;</span></div>';

    var answer =
      '<p class="ak-lead">Shape Patterns &middot; answers</p>' +
      '<ol class="ak-list">' +
        rows.map(function (row, idx) {
          var content = '<span>Next: </span>' + row.solved.map(function (v) {
            return '<span class="ak-shape">' + svgShape(v.s, v.c, 26) + SHAPE_NAMES[v.s] + '</span>';
          }).join('<span class="ak-arrow">,</span>');
          return '<li><span class="ak-idx">' + (idx + 1) + '</span><span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' + content + '</span></li>';
        }).join('') +
      '</ol>' +
      '<p class="ak-note">Ask the child to say the pattern aloud before drawing. Colour matters as much as shape here &mdash; both are part of the pattern.</p>';
    return { body: body, answer: answer };
  }

  var GENERATORS = {
    counting: genCounting,
    tracing: genTracing,
    maze: genMaze,
    shapes: genShapes
  };

  /* =====================================================================
     State + rendering
     ===================================================================== */
  var state = {
    type: 'counting',
    diff: 'easy',
    paper: 'letter',
    seed: newSeed(),
    title: '',
    name: '',
    date: defaultDateString(),
    showAnswer: false
  };

  var els = {};

  function currentActivity() {
    for (var i = 0; i < ACTIVITIES.length; i++) if (ACTIVITIES[i].id === state.type) return ACTIVITIES[i];
    return ACTIVITIES[0];
  }

  function sheetHeader(act, titleText, isAnswer) {
    var diffLabel = DIFF_LABEL[state.diff].toUpperCase();
    var tag = isAnswer
      ? 'FOR GROWN-UPS &middot; ' + act.sheetTitle + ' &middot; ' + diffLabel
      : 'BRIGHTSPROUT KIDS &middot; ' + act.sheetTitle + ' &middot; ' + diffLabel;
    var cls = titleText.length > 30 ? ' is-xlong' : (titleText.length > 18 ? ' is-long' : '');
    var meta = isAnswer
      ? '<p class="s-answer-note">For the grown-up &mdash; keep this page separate from the child&rsquo;s sheet.</p>'
      : '<div class="s-meta">' +
          '<div class="s-field s-name"><span class="s-flabel">NAME</span><span class="s-fval">' + esc(state.name.trim()) + '</span></div>' +
          '<div class="s-field s-date"><span class="s-flabel">DATE</span><span class="s-fval">' + esc(state.date.trim()) + '</span></div>' +
        '</div>';
    return '<div class="s-band"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div>' +
      '<div class="s-top"><span class="s-brand"><span class="s-mark">' + LEAF_SVG + '</span>BRIGHTSPROUT KIDS</span><span class="s-tag">' + tag + '</span></div>' +
      '<h1 class="s-title' + cls + '">' + esc(titleText) + '</h1>' +
      meta +
      '<div class="s-rule"></div>';
  }

  function sheetFooter(isAnswer) {
    if (isAnswer) {
      return '<div class="s-foot"><span>BrightSprout Kids &middot; Answer key &middot; Page 2 of 2</span><span>' + PAPER[state.paper].label + ' &middot; Answer key</span></div>';
    }
    return '<div class="s-foot"><span>BrightSprout Kids &middot; Free printable &middot; Personal, family &amp; program use</span><span>' + PAPER[state.paper].label + ' &middot; 1 of 1</span></div>';
  }

  function facilitatorPlan() {
    return '<div class="ak-plan">' +
      '<div class="ak-plan-head">5-minute session plan</div>' +
      '<div class="ak-plan-grid">' +
        '<div><b>1 min</b>Read the instruction aloud together and look at the page.</div>' +
        '<div><b>2 min</b>Do the first item together, thinking out loud.</div>' +
        '<div><b>1 min</b>Let them finish alone. Wait &mdash; do not fill the silence.</div>' +
        '<div><b>1 min</b>Check answers, praise the effort and talk about one item.</div>' +
      '</div>' +
    '</div>';
  }

  function renderSheet() {
    var act = currentActivity();
    var rng = makeRng(state.seed);
    var date = parseDate(state.date) || new Date();
    var gen = GENERATORS[state.type](rng, { diff: state.diff, date: date });
    var titleText = (state.title.trim() || act.sheetTitle).toUpperCase().slice(0, 48);

    els.sheet.innerHTML = sheetHeader(act, titleText, false) + '<div class="s-body">' + gen.body + '</div>' + sheetFooter(false);
    els.answerSheet.innerHTML = sheetHeader(act, 'ANSWER KEY', true) + '<div class="s-body">' + gen.answer + facilitatorPlan() + '</div>' + sheetFooter(true);

    els.pvChip.textContent = act.sheetTitle + ' · ' + DIFF_LABEL[state.diff].toUpperCase() + ' · ' + PAPER[state.paper].label.toUpperCase();
    els.previewNote.innerHTML = 'Preview is scaled to fit your screen — the printed sheet is full size (' + PAPER[state.paper].label + '). Tip: in the print dialog, choose <b>Save as PDF</b> to keep a digital copy.';
    els.titleInput.placeholder = act.sheetTitle;
  }

  function applyPaper() {
    var p = PAPER[state.paper];
    var root = document.documentElement.style;
    root.setProperty('--pw', p.cssW);
    root.setProperty('--ph', p.cssH);
    els.pageSizeStyle.textContent = '@page{size:' + p.page + ';margin:0;}';
    fit();
  }

  function fit() {
    var col = els.previewCol;
    var avail = col.clientWidth;
    if (!avail) return;
    var p = PAPER[state.paper];
    var scale = Math.min(1, avail / p.wpx);
    col.style.setProperty('--scale', String(Math.max(0.2, Math.floor(scale * 1000) / 1000)));
  }

  function renderActivityCards() {
    els.actGroup.innerHTML = ACTIVITIES.map(function (a, i) {
      var active = a.id === state.type;
      return '<button type="button" class="act-card' + (active ? ' is-active' : '') + '" data-type="' + a.id + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
        '<span class="act-kicker">' + ('0' + (i + 1)).slice(-2) + '</span>' +
        '<span class="act-name">' + a.title + '</span>' +
        '<span class="act-desc">' + a.desc + '</span>' +
        '</button>';
    }).join('');
  }

  function syncPressed() {
    var i, nodes;
    nodes = els.actGroup.querySelectorAll('.act-card');
    for (i = 0; i < nodes.length; i++) {
      var on = nodes[i].getAttribute('data-type') === state.type;
      nodes[i].classList.toggle('is-active', on);
      nodes[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    nodes = els.diffGroup.querySelectorAll('.seg-btn');
    for (i = 0; i < nodes.length; i++) {
      var on3 = nodes[i].getAttribute('data-diff') === state.diff;
      nodes[i].classList.toggle('is-active', on3);
      nodes[i].setAttribute('aria-pressed', on3 ? 'true' : 'false');
    }
    nodes = els.paperGroup.querySelectorAll('.seg-btn');
    for (i = 0; i < nodes.length; i++) {
      var on4 = nodes[i].getAttribute('data-paper') === state.paper;
      nodes[i].classList.toggle('is-active', on4);
      nodes[i].setAttribute('aria-pressed', on4 ? 'true' : 'false');
    }
    els.diffHint.textContent = DIFF_HINTS[state.diff];
  }

  function pickPop(el) {
    if (!el || reduceMotion()) return;
    el.classList.remove('just-picked');
    void el.offsetWidth;
    el.classList.add('just-picked');
  }

  function replaySheetIn() {
    if (!els.sheet || reduceMotion()) return;
    els.sheet.classList.remove('sheet-in');
    void els.sheet.offsetWidth;
    els.sheet.classList.add('sheet-in');
  }

  var toastTimer = null;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('show'); }, 2600);
  }

  /* =====================================================================
     Motion helpers: confetti burst, scroll progress, reveals
     ===================================================================== */
  function reduceMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  var fxTimer = 0;
  function burst(x, y, count) {
    var cv = els.fx;
    if (!cv || !cv.getContext || reduceMotion()) return;
    var ctx = cv.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = window.innerWidth, h = window.innerHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cols = ['#6D28D9', '#F43F5E', '#16A34A', '#0284C7', '#7FF7C4', '#FFB4C8'];
    var pieces = [];
    var n = count || 54;
    for (var i = 0; i < n; i++) {
      var ang = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 1.35;
      var sp = 4 + Math.random() * 7.5;
      pieces.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp * (0.7 + Math.random() * 0.7),
        vy: Math.sin(ang) * sp,
        w: 5 + Math.random() * 6,
        h: 8 + Math.random() * 9,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        c: cols[i % cols.length],
        life: 1
      });
    }
    cv.classList.add('on');
    cancelAnimationFrame(fxTimer);
    var start = 0;
    function frame(t) {
      if (!start) start = t;
      var dt = Math.min(34, t - (frame.last || t));
      frame.last = t;
      ctx.clearRect(0, 0, w, h);
      var alive = 0;
      for (var k = 0; k < pieces.length; k++) {
        var p = pieces[k];
        p.vy += 0.26 * (dt / 16);
        p.vx *= 0.995;
        p.x += p.vx * (dt / 16);
        p.y += p.vy * (dt / 16);
        p.rot += p.vr * (dt / 16);
        p.life = Math.max(0, 1 - (t - start) / 1500);
        if (p.life > 0 && p.y < h + 40) alive++;
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (alive > 0) {
        fxTimer = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
        cv.classList.remove('on');
      }
    }
    fxTimer = requestAnimationFrame(frame);
  }

  function initTicker() {
    var track = els.tickerTrack;
    if (!track) return;
    track.innerHTML = track.innerHTML + track.innerHTML;
  }

  function initProgress() {
    var bar = els.progress ? els.progress.querySelector('i') : null;
    if (!bar) return;
    var raf = 0;
    function update() {
      raf = 0;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.width = (pct * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function initReveals() {
    if (reduceMotion() || !('IntersectionObserver' in window)) return;
    var nodes = document.querySelectorAll('.sec-head, .shot, .how-step, .pro-packs, .faq-list details');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call(nodes, function (el, i) {
      el.classList.add('rv');
      el.style.transitionDelay = (Math.min(i % 4, 3) * 70) + 'ms';
      io.observe(el);
    });
  }

  /* =====================================================================
     Wiring
     ===================================================================== */
  function init() {
    els = {
      pageSizeStyle: document.getElementById('pageSizeStyle'),
      actGroup: document.getElementById('actGroup'),
      diffGroup: document.getElementById('diffGroup'),
      diffHint: document.getElementById('diffHint'),
      paperGroup: document.getElementById('paperGroup'),
      titleInput: document.getElementById('inTitle'),
      nameInput: document.getElementById('inName'),
      dateInput: document.getElementById('inDate'),
      dateHint: document.getElementById('dateHint'),
      generateBtn: document.getElementById('generateBtn'),
      previewCol: document.getElementById('previewCol'),
      pvChip: document.getElementById('pvChip'),
      akToggle: document.getElementById('akToggle'),
      printBtn: document.getElementById('printBtn'),
      sheet: document.getElementById('sheet'),
      answerSheet: document.getElementById('answerSheet'),
      answerWrap: document.getElementById('answerWrap'),
      previewNote: document.getElementById('previewNote'),
      proBtn: document.getElementById('proBtn'),
      proNote: document.getElementById('proNote'),
      toast: document.getElementById('toast'),
      tickerTrack: document.getElementById('tickerTrack'),
      progress: document.getElementById('progress'),
      fx: document.getElementById('fx')
    };

    els.dateInput.value = state.date;

    // activity type
    els.actGroup.addEventListener('click', function (e) {
      var btn = e.target.closest('.act-card');
      if (!btn) return;
      var type = btn.getAttribute('data-type');
      if (type === state.type) return;
      state.type = type;
      state.seed = newSeed();
      syncPressed();
      pickPop(btn);
      renderSheet();
      replaySheetIn();
    });

    // difficulty
    els.diffGroup.addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      var diff = btn.getAttribute('data-diff');
      if (diff === state.diff) return;
      state.diff = diff;
      state.seed = newSeed();
      syncPressed();
      pickPop(btn);
      renderSheet();
      replaySheetIn();
    });

    // paper
    els.paperGroup.addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      var paper = btn.getAttribute('data-paper');
      if (paper === state.paper) return;
      state.paper = paper;
      syncPressed();
      pickPop(btn);
      applyPaper();
      renderSheet();
      replaySheetIn();
    });

    // header fields
    els.titleInput.addEventListener('input', function () {
      state.title = els.titleInput.value;
      renderSheet();
    });
    els.nameInput.addEventListener('input', function () {
      state.name = els.nameInput.value;
      renderSheet();
    });
    els.dateInput.addEventListener('input', function () {
      state.date = els.dateInput.value;
      renderSheet();
    });

    // generate
    els.generateBtn.addEventListener('click', function () {
      state.seed = newSeed();
      renderSheet();
      replaySheetIn();
      var r = els.generateBtn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 60);
      toast('New sheet generated — ready to print.');
      if (window.innerWidth <= 1180) {
        var top = els.previewCol.getBoundingClientRect().top + window.pageYOffset - 76;
        window.scrollTo({ top: top, behavior: reduceMotion() ? 'auto' : 'smooth' });
      }
    });

    // answer key toggle
    els.akToggle.addEventListener('change', function () {
      state.showAnswer = els.akToggle.checked;
      els.answerWrap.hidden = !state.showAnswer;
      document.body.classList.toggle('has-answer', state.showAnswer);
      fit();
    });

    // print
    els.printBtn.addEventListener('click', function () { window.print(); });

    // pro checkout
    if (CONFIG.CHECKOUT_URL) {
      els.proBtn.href = CONFIG.CHECKOUT_URL;
      els.proBtn.target = '_blank';
      els.proBtn.rel = 'noopener';
      els.proNote.textContent = 'One-time payment · Instant access · No subscription';
    } else {
      els.proBtn.setAttribute('href', '#pro');
      els.proNote.textContent = 'Checkout link coming soon · No payment is taken on this page';
      els.proBtn.addEventListener('click', function (e) {
        e.preventDefault();
        toast('Checkout is being connected — the free generator stays unlimited.');
      });
    }

    window.addEventListener('resize', fit);

    initTicker();
    initProgress();
    initReveals();

    renderActivityCards();
    syncPressed();
    applyPaper();
    renderSheet();
    fit();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { fit(); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // Small inspection hook used for automated layout checks (harmless in production).
  window.__brightsprout = {
    state: state,
    renderSheet: renderSheet,
    applyPaper: applyPaper,
    fit: fit,
    syncPressed: syncPressed,
    renderActivityCards: renderActivityCards
  };
})();
