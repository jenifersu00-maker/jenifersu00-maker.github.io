/* ==========================================================================
   MindLeaf Memory Care — printable cognitive activity sheet generator
   by MM Studio Lab · 100% client-side · no tracking, no uploads
   Memory care only: word match, calendar orientation, number & pattern
   sequence, daily reflection.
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
    { id: 'wordmatch', title: 'Word Match', desc: 'Match everyday words that go together', sheetTitle: 'WORD MATCH' },
    { id: 'calendar', title: 'Calendar Orientation', desc: 'Today, this month and the days around it', sheetTitle: 'TODAY & THE CALENDAR' },
    { id: 'numbers', title: 'Number & Pattern Sequence', desc: 'Fill in the missing numbers and shapes', sheetTitle: 'NUMBER PATTERNS' },
    { id: 'reflection', title: 'Daily Reflection', desc: 'Wide writing lines for a few kind prompts', sheetTitle: 'DAILY REFLECTION' }
  ];

  var COLORS = { teal: '#0F6B5C', copper: '#A4502B', sage: '#5E7F70', pine: '#0F3D33' };
  var SHAPE_NAMES = { circle: 'CIRCLE', square: 'SQUARE', triangle: 'TRIANGLE', star: 'STAR', diamond: 'DIAMOND', heart: 'HEART' };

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

  /* ---------- 1. Word Match ---------- */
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
      '<p class="ak-note">Invite the resident to read each pair aloud before checking. Accept any answer they can explain &mdash; the conversation matters more than the letter.</p>';
    return { body: body, answer: answer };
  }

  /* ---------- 2. Calendar Orientation ---------- */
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

  /* ---------- 3. Number & Pattern Sequence ---------- */
  var SHAPE_UNITS = [
    [{ s: 'circle', c: 'teal' }, { s: 'circle', c: 'teal' }, { s: 'triangle', c: 'copper' }],
    [{ s: 'star', c: 'teal' }, { s: 'heart', c: 'copper' }, { s: 'heart', c: 'copper' }],
    [{ s: 'circle', c: 'teal' }, { s: 'square', c: 'sage' }, { s: 'triangle', c: 'copper' }],
    [{ s: 'diamond', c: 'sage' }, { s: 'star', c: 'copper' }, { s: 'diamond', c: 'sage' }, { s: 'star', c: 'copper' }]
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
      '<p class="ak-note">Read each row aloud together and let the resident say the pattern out loud &mdash; &ldquo;add three&rdquo;, &ldquo;take away two&rdquo;, &ldquo;circle, circle, triangle&rdquo;. That rhythm is the real exercise.</p>';
    return { body: body, answer: answer };
  }

  /* ---------- 4. Daily Reflection ---------- */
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
      '<p class="ak-note">There are no wrong answers. Read each prompt aloud, accept a single word or a drawing, and let the conversation lead. Stop when the resident is ready &mdash; one answered prompt is a good session.</p>';
    return { body: body, answer: answer };
  }

  var GENERATORS = {
    wordmatch: genWordMatch,
    calendar: genCalendar,
    numbers: genNumbers,
    reflection: genReflection
  };

  /* =====================================================================
     State + rendering
     ===================================================================== */
  var state = {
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
    for (var i = 0; i < ACTIVITIES.length; i++) if (ACTIVITIES[i].id === state.type) return ACTIVITIES[i];
    return ACTIVITIES[0];
  }

  function sheetHeader(act, titleText, isAnswer) {
    var diffLabel = DIFF_LABEL[state.diff].toUpperCase();
    var tag = isAnswer
      ? 'FACILITATOR COPY &middot; ' + act.sheetTitle + ' &middot; ' + diffLabel
      : 'MEMORY CARE &middot; ' + act.sheetTitle + ' &middot; ' + diffLabel;
    var cls = titleText.length > 30 ? ' is-xlong' : (titleText.length > 18 ? ' is-long' : '');
    var meta = isAnswer
      ? '<p class="s-answer-note">For the facilitator &mdash; keep this page separate from the resident sheet.</p>'
      : '<div class="s-meta">' +
          '<div class="s-field s-name"><span class="s-flabel">NAME</span><span class="s-fval">' + esc(state.name.trim()) + '</span></div>' +
          '<div class="s-field s-date"><span class="s-flabel">DATE</span><span class="s-fval">' + esc(state.date.trim()) + '</span></div>' +
        '</div>';
    return '<div class="s-band"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div>' +
      '<div class="s-top"><span class="s-brand"><span class="s-mark">' + LEAF_SVG + '</span>MINDLEAF MEMORY CARE</span><span class="s-tag">' + tag + '</span></div>' +
      '<h1 class="s-title' + cls + '">' + esc(titleText) + '</h1>' +
      meta +
      '<div class="s-rule"></div>';
  }

  function sheetFooter(isAnswer) {
    if (isAnswer) {
      return '<div class="s-foot"><span>MindLeaf Memory Care &middot; Answer key &middot; Page 2 of 2</span><span>' + PAPER[state.paper].label + ' &middot; Facilitator</span></div>';
    }
    return '<div class="s-foot"><span>MindLeaf Memory Care &middot; Free printable &middot; Personal, family &amp; program use</span><span>' + PAPER[state.paper].label + ' &middot; 1 of 1</span></div>';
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
    var cols = ['#0F6B5C', '#0F3D33', '#A4502B', '#5E7F70', '#7FE3C9', '#C98A63'];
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
  window.__mindleaf = {
    state: state,
    renderSheet: renderSheet,
    applyPaper: applyPaper,
    fit: fit,
    syncPressed: syncPressed,
    renderActivityCards: renderActivityCards
  };
})();
