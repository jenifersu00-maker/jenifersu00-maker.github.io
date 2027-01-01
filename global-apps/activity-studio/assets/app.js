/* ==========================================================================
   MindLeaf Studio — Printable Activity Sheet Generator
   by MM Studio Lab · 100% client-side · no tracking, no uploads
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     CONFIG — paste your live checkout link (Gumroad / Polar / Creem) here.
     While it is empty, the Pro button never pretends to take a payment.
     --------------------------------------------------------------------- */
  var CONFIG = {
    CHECKOUT_URL: '',
    PRO_PRICE: '$9.99'
  };

  /* ---------------------------------------------------------------------
     Static data
     --------------------------------------------------------------------- */
  var PAPER = {
    letter: { label: 'US Letter', cssW: '8.5in', cssH: '11in', wpx: 816, hpx: 1056, page: '8.5in 11in' },
    a4: { label: 'A4', cssW: '210mm', cssH: '297mm', wpx: 793.7, hpx: 1122.5, page: '210mm 297mm' }
  };

  var MODES = {
    senior: { label: 'Senior Memory Care', short: 'SENIOR MEMORY CARE' },
    kids: { label: 'Kids Early Learning', short: 'KIDS EARLY LEARNING' }
  };

  var DIFF_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  var DIFF_HINTS = {
    easy: 'Gentle start: fewer items and bigger print.',
    medium: 'A step up: more items and a little less support.',
    hard: 'Full challenge: more items, mixed steps and two blanks.'
  };

  var ACTIVITIES = {
    senior: [
      { id: 'wordmatch', title: 'Word Match', desc: 'Match everyday words that go together', sheetTitle: 'WORD MATCH' },
      { id: 'calendar', title: 'Calendar Orientation', desc: 'Today, this month and the days around it', sheetTitle: 'TODAY & THE CALENDAR' },
      { id: 'numbers', title: 'Number & Pattern Sequence', desc: 'Fill in the missing numbers and shapes', sheetTitle: 'NUMBER PATTERNS' },
      { id: 'reflection', title: 'Daily Reflection', desc: 'Wide writing lines for a few kind prompts', sheetTitle: 'DAILY REFLECTION' }
    ],
    kids: [
      { id: 'counting', title: 'Counting Match', desc: 'Count the pictures, write the number', sheetTitle: 'COUNT AND WRITE' },
      { id: 'tracing', title: 'Alphabet Tracing', desc: 'Trace big letters on handwriting guides', sheetTitle: 'ALPHABET TRACING' },
      { id: 'maze', title: 'Simple Maze', desc: 'A friendly maze from start to finish', sheetTitle: 'SIMPLE MAZE' },
      { id: 'shapes', title: 'Shape Patterns', desc: 'Finish the pattern that comes next', sheetTitle: 'SHAPE PATTERNS' }
    ]
  };

  var COLORS = { royal: '#1D4ED8', coral: '#E11D48', emerald: '#059669', navy: '#0F172A' };
  var SHAPE_NAMES = { circle: 'CIRCLE', square: 'SQUARE', triangle: 'TRIANGLE', star: 'STAR', diamond: 'DIAMOND', heart: 'HEART' };
  var SHAPE_SET = ['circle', 'square', 'triangle', 'star', 'diamond', 'heart'];
  var PAT_COLORS = ['royal', 'coral', 'emerald', 'navy'];
  var COUNT_SHAPES = ['star', 'heart', 'circle', 'square', 'triangle', 'diamond'];
  var COUNT_COLORS = ['royal', 'coral', 'emerald', 'navy'];

  var WD = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  var WDSHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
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

  function seasonOf(m) {
    if (m === 11 || m === 0 || m === 1) return 'WINTER';
    if (m >= 2 && m <= 4) return 'SPRING';
    if (m >= 5 && m <= 7) return 'SUMMER';
    return 'FALL';
  }

  /* ---------------------------------------------------------------------
     SVG shapes
     --------------------------------------------------------------------- */
  function svgShape(shape, colorKey, size) {
    var c = COLORS[colorKey] || COLORS.navy;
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

  /* ---------- 1. Word Match (Senior) ---------- */
  var WM_POOLS = {
    easy: [
      ['RAIN', 'UMBRELLA'], ['BREAD', 'BUTTER'], ['CUP', 'SAUCER'], ['NEEDLE', 'THREAD'],
      ['SALT', 'PEPPER'], ['FLOWER', 'VASE'], ['BED', 'PILLOW'], ['SHOE', 'LACES'],
      ['FIRE', 'WOOD'], ['MILK', 'COOKIE']
    ],
    medium: [
      ['KNIFE', 'FORK'], ['PENCIL', 'PAPER'], ['COFFEE', 'MUG'], ['KEY', 'LOCK'],
      ['GARDEN', 'SEEDS'], ['KITCHEN', 'STOVE'], ['RIVER', 'BRIDGE'], ['WINTER', 'MITTENS'],
      ['CAMERA', 'PHOTO'], ['LETTER', 'STAMP'], ['LAUNDRY', 'SOAP'], ['BICYCLE', 'HELMET']
    ],
    hard: [
      ['CLOCK', 'TIME'], ['LIBRARY', 'BOOKS'], ['PIANO', 'MUSIC'], ['FARM', 'HARVEST'],
      ['HARBOR', 'BOATS'], ['ORCHARD', 'APPLES'], ['OVEN', 'BAKING'], ['COMPASS', 'DIRECTION'],
      ['THEATER', 'STAGE'], ['PHARMACY', 'MEDICINE'], ['MUSEUM', 'ART'], ['TAILOR', 'CLOTHES']
    ]
  };

  function genWordMatch(rng, ctx) {
    var count = { easy: 4, medium: 5, hard: 6 }[ctx.diff];
    var pool = rng.shuffle(WM_POOLS[ctx.diff]).slice(0, count);
    var order = rng.shuffle(pool.map(function (_, i) { return i; }));
    var letters = 'ABCDEF';
    var body =
      '<p class="task">Write the letter of the word on the right that goes with each word on the left.</p>' +
      '<div class="wm-grid">' +
        '<div class="wm-col">' +
          pool.map(function (p, i) {
            return '<div class="wm-row"><span class="wm-num">' + (i + 1) + '</span><span class="wm-word">' + p[0] + '</span><span class="wm-box"></span></div>';
          }).join('') +
        '</div>' +
        '<div class="wm-col wm-right">' +
          order.map(function (pi, pos) {
            return '<div class="wm-row"><span class="wm-letter">' + letters[pos] + '</span><span class="wm-word">' + pool[pi][1] + '</span></div>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="tip"><b>Tip</b><span>Say each word out loud together, then talk about why the pair goes together.</span></div>';

    var answer =
      '<p class="ak-lead">Word Match &middot; correct pairs</p>' +
      '<ol class="ak-list">' +
        pool.map(function (p, i) {
          var pos = order.indexOf(i);
          return '<li><span class="ak-idx">' + (i + 1) + '</span><span>' + p[0] + '</span><span class="ak-arrow">&rarr;</span><span class="ak-hit">' + letters[pos] + '</span><span>' + p[1] + '</span></li>';
        }).join('') +
      '</ol>' +
      '<p class="ak-note">Invite the participant to read each pair aloud before checking. Accept any answer they can explain &mdash; the conversation matters more than the letter.</p>';
    return { body: body, answer: answer };
  }

  /* ---------- 2. Calendar Orientation (Senior) ---------- */
  function calendarCard(date, highlight) {
    var y = date.getFullYear(), m = date.getMonth(), dom = date.getDate();
    var first = new Date(y, m, 1).getDay();
    var days = new Date(y, m + 1, 0).getDate();
    var cells = '';
    for (var i = 0; i < first; i++) cells += '<div class="cal-cell cal-empty"></div>';
    for (var d = 1; d <= days; d++) {
      cells += '<div class="cal-cell' + (highlight && d === dom ? ' is-today' : '') + '">' + d + '</div>';
    }
    return '<div class="cal-card">' +
      '<div class="cal-month">' + MONTHS[m] + ' ' + y + '</div>' +
      '<div class="cal-wk">' + WDSHORT.map(function (w) { return '<div>' + w + '</div>'; }).join('') + '</div>' +
      '<div class="cal-days">' + cells + '</div>' +
      '</div>';
  }

  function genCalendar(rng, ctx) {
    var date = ctx.date;
    var y = date.getFullYear(), m = date.getMonth(), dom = date.getDate(), dow = date.getDay();
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var firstDow = new Date(y, m, 1).getDay();
    var wdName = WD[dow], monName = MONTHS[m], season = seasonOf(m);

    var easy = [
      ['DAY OF THE WEEK', wdName],
      ['MONTH', monName],
      ['DAY OF THE MONTH', String(dom)],
      ['YEAR', String(y)]
    ];
    var medium = easy.concat([
      ['YESTERDAY WAS', WD[(dow + 6) % 7]],
      ['TOMORROW WILL BE', WD[(dow + 1) % 7]]
    ]);
    var hard = medium.concat([
      ['THE SEASON IS', season],
      ['DAYS IN THIS MONTH', String(daysInMonth)],
      ['THE 1ST FALLS ON', WD[firstDow]]
    ]);
    var qs = { easy: easy, medium: medium, hard: hard }[ctx.diff];

    var wordbank = (ctx.diff === 'hard') ? '' :
      '<div class="wordbank">' +
        '<div class="wb-head">Word bank</div>' +
        '<div class="wb-row"><span class="wb-label">Days</span><span class="wb-items">' + WD.join(' &middot; ') + '</span></div>' +
        '<div class="wb-row"><span class="wb-label">Months</span><span class="wb-items">' + MONTHS.join(' &middot; ') + '</span></div>' +
      '</div>';

    var body =
      '<p class="task">Use the calendar to answer each question. Then circle today&rsquo;s date on the calendar.</p>' +
      '<div class="cal-wrap">' +
        '<div class="cal-left">' +
          '<div class="cal-qs">' +
            qs.map(function (q, i) {
              return '<div class="cal-q"><span class="qn">' + (i + 1) + '</span><div style="flex:1;min-width:0"><span class="qt">' + q[0] + '</span><span class="ql"></span></div></div>';
            }).join('') +
          '</div>' +
          wordbank +
        '</div>' +
        calendarCard(date, false) +
      '</div>' +
      '<div class="tip"><b>Tip</b><span>Point to today&rsquo;s square together and name the day, month and year before writing.</span></div>';

    var answer =
      '<p class="ak-lead">Today is ' + titleCaseUpper(wdName) + ', ' + titleCaseUpper(monName) + ' ' + dom + ', ' + y + '.</p>' +
      '<div class="ak-two">' +
        '<div class="ak-main">' +
          '<div class="ak-grid">' +
            qs.map(function (q) {
              return '<div><span class="ak-label">' + q[0] + '</span><span class="ak-ans">' + q[1] + '</span></div>';
            }).join('') +
          '</div>' +
          '<p class="ak-note">Today&rsquo;s date is ringed in green on the calendar. If the header date was changed, these answers follow that date.</p>' +
        '</div>' +
        '<div class="ak-cal">' + calendarCard(date, true) + '</div>' +
      '</div>';
    return { body: body, answer: answer };
  }

  /* ---------- 3. Number & Pattern Sequence (Senior) ---------- */
  var SHAPE_UNITS = [
    [{ s: 'circle', c: 'royal' }, { s: 'circle', c: 'royal' }, { s: 'triangle', c: 'coral' }],
    [{ s: 'star', c: 'royal' }, { s: 'heart', c: 'coral' }, { s: 'heart', c: 'coral' }],
    [{ s: 'circle', c: 'royal' }, { s: 'square', c: 'emerald' }, { s: 'triangle', c: 'coral' }],
    [{ s: 'diamond', c: 'emerald' }, { s: 'star', c: 'coral' }, { s: 'diamond', c: 'emerald' }, { s: 'star', c: 'coral' }]
  ];

  function blankTwo(seq, rng) {
    var candidates = [];
    for (var i = 1; i <= seq.length - 2; i++) candidates.push(i);
    var picks = rng.shuffle(candidates).slice(0, 2).sort(function (a, b) { return a - b; });
    var items = seq.map(function (v, k) { return picks.indexOf(k) >= 0 ? null : v; });
    var solved = picks.map(function (k) { return seq[k]; });
    return { type: 'num', items: items, solved: solved };
  }

  function rowNum(seq, miss) {
    return {
      type: 'num',
      items: seq.map(function (v, k) { return k === miss ? null : v; }),
      solved: [seq[miss]]
    };
  }

  function genNumbers(rng, ctx) {
    var d = ctx.diff;
    var rows = [];
    var i;
    if (d === 'easy') {
      for (i = 0; i < 6; i++) {
        var start = rng.int(1, 14);
        var seq = [];
        for (var k = 0; k < 5; k++) seq.push(start + k);
        rows.push(rowNum(seq, rng.int(1, 3)));
      }
    } else if (d === 'medium') {
      var steps = [2, 2, 5, 5, 10, 10];
      for (i = 0; i < steps.length; i++) {
        var st = steps[i];
        var s0 = st * rng.int(1, 5);
        var sq = [];
        for (var j = 0; j < 5; j++) sq.push(s0 + st * j);
        rows.push(rowNum(sq, rng.int(1, 3)));
      }
    } else {
      var addStep = rng.int(3, 7), addStart = rng.int(1, 9), a = [];
      for (i = 0; i < 6; i++) a.push(addStart + addStep * i);
      rows.push(blankTwo(a, rng));

      var subStep = rng.int(2, 5), subStart = subStep * 6 + rng.int(0, 4), b = [];
      for (i = 0; i < 6; i++) b.push(subStart - subStep * i);
      rows.push(blankTwo(b, rng));

      var dblStart = rng.int(2, 4), c = [dblStart, dblStart * 2, dblStart * 4, dblStart * 8, dblStart * 16];
      rows.push(blankTwo(c, rng));

      var units = rng.shuffle(SHAPE_UNITS).slice(0, 3);
      for (i = 0; i < units.length; i++) {
        var unit = units[i];
        var miss = [3, 5], items = [], solved = [];
        for (var p = 0; p < 6; p++) {
          if (miss.indexOf(p) >= 0) { items.push(null); solved.push(unit[p % unit.length]); }
          else items.push(unit[p % unit.length]);
        }
        rows.push({ type: 'shape', items: items, solved: solved });
      }
    }

    var task = d === 'hard'
      ? 'Write the missing number in each box. Then draw the shape that comes next.'
      : 'Write the missing number in each box.';

    var body =
      '<p class="task">' + task + '</p>' +
      '<div class="seq-list">' +
        rows.map(function (row, idx) {
          var inner;
          if (row.type === 'num') {
            inner = row.items.map(function (v) {
              return v === null ? '<span class="seq-box"></span>' : '<span class="seq-val">' + v + '</span>';
            }).join('<span class="seq-sep">,</span>');
          } else {
            inner = row.items.map(function (v) {
              return v === null ? '<span class="seq-box shape-box"></span>' : '<span class="seq-shape">' + svgShape(v.s, v.c, 38) + '</span>';
            }).join('');
          }
          return '<div class="seq-row"><span class="seq-no">' + (idx + 1) + '</span><div class="seq-items">' + inner + '</div></div>';
        }).join('') +
      '</div>';

    var answer =
      '<p class="ak-lead">Number &amp; Pattern Sequence &middot; answers</p>' +
      '<ol class="ak-list">' +
        rows.map(function (row, idx) {
          var content;
          if (row.type === 'num') {
            var solveIdx = 0;
            content = row.items.map(function (v) {
              return v === null ? '<span class="ak-hit">' + row.solved[solveIdx++] + '</span>' : '<span>' + v + '</span>';
            }).join('<span class="seq-sep">,</span>');
          } else {
            content = '<span>Missing: </span>' + row.solved.map(function (v) {
              return '<span class="ak-shape">' + svgShape(v.s, v.c, 24) + SHAPE_NAMES[v.s] + '</span>';
            }).join('<span class="ak-arrow">,</span>');
          }
          return '<li><span class="ak-idx">' + (idx + 1) + '</span><span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' + content + '</span></li>';
        }).join('') +
      '</ol>' +
      '<p class="ak-note">Read each row aloud together and let the participant say the pattern out loud &mdash; &ldquo;add three&rdquo;, &ldquo;take away two&rdquo;, &ldquo;circle, circle, triangle&rdquo;. That rhythm is the real exercise.</p>';
    return { body: body, answer: answer };
  }

  /* ---------- 4. Daily Reflection (Senior) ---------- */
  var RF_DATA = {
    easy: [
      { q: 'TODAY I AM GRATEFUL FOR', sample: 'I am grateful for my family.' },
      { q: 'ONE PERSON I WAS GLAD TO SEE TODAY', sample: 'I was glad to see my friend Rosa.' },
      { q: 'SOMETHING GOOD THAT HAPPENED TODAY', sample: 'The sun came out after lunch.' }
    ],
    medium: [
      { q: 'THIS MORNING I FELT', sample: 'I felt calm and ready for the day.' },
      { q: 'ONE THING I AM PROUD OF TODAY', sample: 'I finished my puzzle without help.' },
      { q: 'A FAVORITE MEMORY THAT MADE ME SMILE', sample: 'Sunday dinners at my grandmother&rsquo;s table.' },
      { q: 'TOMORROW I AM LOOKING FORWARD TO', sample: 'A walk in the garden with my daughter.' }
    ],
    hard: [
      { q: 'THREE WORDS THAT DESCRIBE MY DAY', sample: 'Calm, busy and happy.' },
      { q: 'ONE THING I LEARNED OR REMEMBERED TODAY', sample: 'I remembered the name of my first teacher.' },
      { q: 'SOMEONE I WOULD LIKE TO CALL OR VISIT', sample: 'My sister, Ruth.' },
      { q: 'A SMALL GOAL FOR TOMORROW', sample: 'I will water the plants on the porch.' },
      { q: 'ONE REASON TODAY WAS A GOOD DAY', sample: 'I shared a laugh with a friend.' }
    ]
  };

  function genReflection(rng, ctx) {
    var d = ctx.diff;
    var items = RF_DATA[d];
    var lines = d === 'easy' ? 3 : 2;
    var body =
      '<p class="task">Take your time. Write a word, a sentence or a memory for each prompt.</p>' +
      '<div class="rf-list">' +
        items.map(function (it, i) {
          var lineHtml = '';
          for (var k = 0; k < lines; k++) lineHtml += '<div class="rf-line"></div>';
          return '<div class="rf-item"><div class="rf-prompt"><span class="rf-n">' + (i + 1) + '</span><span>' + it.q + '</span></div><div class="rf-lines">' + lineHtml + '</div></div>';
        }).join('') +
      '</div>';

    var answer =
      '<p class="ak-lead">Daily Reflection &middot; sample responses</p>' +
      '<div class="ak-sample">' +
        items.map(function (it, i) {
          return '<div><small>' + (i + 1) + ' &middot; ' + it.q + '</small>&ldquo;' + it.sample + '&rdquo;</div>';
        }).join('') +
      '</div>' +
      '<p class="ak-note">There are no wrong answers. Read each prompt aloud, accept a single word or a drawing, and let the conversation lead. Stop when the participant is ready &mdash; one answered prompt is a good session.</p>';
    return { body: body, answer: answer };
  }

  /* ---------- 5. Counting Match (Kids) ---------- */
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

  /* ---------- 6. Alphabet Tracing (Kids) ---------- */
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
      '<p class="task">' + (d === 'easy' ? 'Trace the blue letters. Then write your own on the blank lines.' : 'Trace each blue letter with a pencil. Take your time.') + '</p>' +
      '<div class="tr-list">' + rows + '</div>';

    var answer =
      '<p class="ak-lead">Alphabet Tracing &middot; model letters</p>' +
      '<div class="ak-letters' + (letters.length === 1 ? ' one' : '') + '">' +
        letters.map(function (L) {
          return '<div class="ak-letter"><div class="big">' + L + ' ' + L.toLowerCase() + '</div><div class="word">' + L + ' &middot; ' + LETTER_WORDS[L] + '</div></div>';
        }).join('') +
      '</div>' +
      '<p class="ak-note">Say the sound first, then the stroke: trace the blue letters with a finger, then with a pencil, then write alone on the blank guide rows. Upper- and lowercase are taught together.</p>';
    return { body: body, answer: answer };
  }

  /* ---------- 7. Simple Maze (Kids) ---------- */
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
      out += '<polyline points="' + pts + '" fill="none" stroke="#1D4ED8" stroke-width="' + (cell * 0.22).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>';
      out += '<circle cx="' + (P + cell / 2) + '" cy="' + (P + cell / 2) + '" r="' + (cell * 0.11).toFixed(1) + '" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="' + (cell * 0.05).toFixed(1) + '"/>';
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
    out += '<path d="' + d + '" fill="none" stroke="#0F172A" stroke-width="' + sw.toFixed(1) + '" stroke-linecap="round"/>';
    out += '<rect x="' + P + '" y="' + P + '" width="' + (n * cell) + '" height="' + (n * cell) + '" fill="none" stroke="#0F172A" stroke-width="6"/>';

    // Entry and exit gaps
    out += '<line x1="' + (P + 0.26 * cell) + '" y1="' + P + '" x2="' + (P + 0.74 * cell) + '" y2="' + P + '" stroke="#FFFFFF" stroke-width="9"/>';
    out += '<line x1="' + (P + (n - 1) * cell + 0.26 * cell) + '" y1="' + (P + n * cell) + '" x2="' + (P + (n - 1) * cell + 0.74 * cell) + '" y2="' + (P + n * cell) + '" stroke="#FFFFFF" stroke-width="9"/>';

    // Start marker (green, arrow pointing down)
    var sx = P + cell / 2, sy = P + cell / 2, sIn = cell * 0.17;
    out += '<rect x="' + (P + sIn) + '" y="' + (P + sIn) + '" width="' + (cell - 2 * sIn) + '" height="' + (cell - 2 * sIn) + '" fill="#047857"/>';
    out += '<path d="M' + (sx - cell * 0.14) + ' ' + (sy - cell * 0.11) + ' H' + (sx + cell * 0.14) + ' L' + sx + ' ' + (sy + cell * 0.13) + ' Z" fill="#FFFFFF"/>';

    // Finish marker (coral square with white star)
    var fx = P + (n - 1) * cell + cell / 2, fy = P + (n - 1) * cell + cell / 2;
    out += '<rect x="' + (P + (n - 1) * cell + sIn) + '" y="' + (P + (n - 1) * cell + sIn) + '" width="' + (cell - 2 * sIn) + '" height="' + (cell - 2 * sIn) + '" fill="#E11D48"/>';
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
        '<div class="ak-maze-copy">The correct path is traced in blue.<br><br>If a child gets stuck: start again from the green square with a finger, and ask &ldquo;which way can you go?&rdquo; at each turn. Backing up from a wall is part of the learning.</div>' +
      '</div>';
    return { body: body, answer: answer };
  }

  /* ---------- 8. Shape Patterns (Kids) ---------- */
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
    wordmatch: genWordMatch,
    calendar: genCalendar,
    numbers: genNumbers,
    reflection: genReflection,
    counting: genCounting,
    tracing: genTracing,
    maze: genMaze,
    shapes: genShapes
  };

  /* =====================================================================
     State + rendering
     ===================================================================== */
  var state = {
    mode: 'senior',
    type: 'wordmatch',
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
    var list = ACTIVITIES[state.mode];
    for (var i = 0; i < list.length; i++) if (list[i].id === state.type) return list[i];
    return list[0];
  }

  function sheetHeader(act, titleText, isAnswer) {
    var diffLabel = DIFF_LABEL[state.diff].toUpperCase();
    var tag = isAnswer
      ? 'COMPANION &middot; ' + act.sheetTitle + ' &middot; ' + diffLabel
      : MODES[state.mode].short + ' &middot; ' + act.sheetTitle + ' &middot; ' + diffLabel;
    var cls = titleText.length > 30 ? ' is-xlong' : (titleText.length > 18 ? ' is-long' : '');
    var meta = isAnswer
      ? '<p class="s-answer-note">For the facilitator &mdash; keep this page separate from the participant sheet.</p>'
      : '<div class="s-meta">' +
          '<div class="s-field s-name"><span class="s-flabel">NAME</span><span class="s-fval">' + esc(state.name.trim()) + '</span></div>' +
          '<div class="s-field s-date"><span class="s-flabel">DATE</span><span class="s-fval">' + esc(state.date.trim()) + '</span></div>' +
        '</div>';
    return '<div class="s-band"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div>' +
      '<div class="s-top"><span class="s-brand"><span class="s-mark">' + LEAF_SVG + '</span>MINDLEAF STUDIO</span><span class="s-tag">' + tag + '</span></div>' +
      '<h1 class="s-title' + cls + '">' + esc(titleText) + '</h1>' +
      meta +
      '<div class="s-rule"></div>';
  }

  function sheetFooter(isAnswer) {
    if (isAnswer) {
      return '<div class="s-foot"><span>MindLeaf Studio &middot; Answer key &middot; Page 2 of 2</span><span>' + MODES[state.mode].label + ' &middot; ' + PAPER[state.paper].label + '</span></div>';
    }
    return '<div class="s-foot"><span>MindLeaf Studio &middot; Free printable &middot; Personal, classroom &amp; program use</span><span>' + PAPER[state.paper].label + ' &middot; 1 of 1</span></div>';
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

    els.pvChip.textContent = MODES[state.mode].short + ' · ' + act.sheetTitle + ' · ' + DIFF_LABEL[state.diff].toUpperCase() + ' · ' + PAPER[state.paper].label.toUpperCase();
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
    var list = ACTIVITIES[state.mode];
    els.actGroup.innerHTML = list.map(function (a, i) {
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
    nodes = els.modeGroup.querySelectorAll('.mode-card');
    for (i = 0; i < nodes.length; i++) {
      var on = nodes[i].getAttribute('data-mode') === state.mode;
      nodes[i].classList.toggle('is-active', on);
      nodes[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    nodes = els.actGroup.querySelectorAll('.act-card');
    for (i = 0; i < nodes.length; i++) {
      var on2 = nodes[i].getAttribute('data-type') === state.type;
      nodes[i].classList.toggle('is-active', on2);
      nodes[i].setAttribute('aria-pressed', on2 ? 'true' : 'false');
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

  var toastTimer = null;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('show'); }, 2600);
  }

  /* =====================================================================
     Wiring
     ===================================================================== */
  function init() {
    els = {
      pageSizeStyle: document.getElementById('pageSizeStyle'),
      modeGroup: document.getElementById('modeGroup'),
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
      toast: document.getElementById('toast')
    };

    els.dateInput.value = state.date;

    // mode
    els.modeGroup.addEventListener('click', function (e) {
      var btn = e.target.closest('.mode-card');
      if (!btn) return;
      var mode = btn.getAttribute('data-mode');
      if (mode === state.mode) return;
      state.mode = mode;
      state.type = ACTIVITIES[mode][0].id;
      state.seed = newSeed();
      renderActivityCards();
      syncPressed();
      renderSheet();
    });

    // activity type
    els.actGroup.addEventListener('click', function (e) {
      var btn = e.target.closest('.act-card');
      if (!btn) return;
      var type = btn.getAttribute('data-type');
      if (type === state.type) return;
      state.type = type;
      state.seed = newSeed();
      syncPressed();
      renderSheet();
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
      renderSheet();
    });

    // paper
    els.paperGroup.addEventListener('click', function (e) {
      var btn = e.target.closest('.seg-btn');
      if (!btn) return;
      var paper = btn.getAttribute('data-paper');
      if (paper === state.paper) return;
      state.paper = paper;
      syncPressed();
      applyPaper();
      renderSheet();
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
      toast('New sheet generated — ready to print.');
      if (window.innerWidth <= 1180) {
        var top = els.previewCol.getBoundingClientRect().top + window.pageYOffset - 76;
        window.scrollTo({ top: top, behavior: 'smooth' });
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

    renderActivityCards();
    syncPressed();
    applyPaper();
    renderSheet();
    fit();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { fit(); });
    }
    // Warm up the tracing font so the first Alphabet Tracing sheet is measured with Andika, not a fallback.
    if (document.fonts && document.fonts.load) {
      document.fonts.load('700 64px Andika').then(function () {
        if (state.type === 'tracing') renderSheet();
        fit();
      }).catch(function () {});
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // Small inspection hook used for automated layout checks (harmless in production).
  window.__mindleaf = {
    state: state,
    renderSheet: renderSheet,
    applyPaper: applyPaper,
    fit: fit,
    syncPressed: syncPressed,
    renderActivityCards: renderActivityCards
  };
})();
