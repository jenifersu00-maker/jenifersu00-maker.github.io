/* ============================================================
   StarPath K-Saju — UI layer
   ============================================================ */
(function () {
  'use strict';

  var E = window.SajuEngine;
  var C = window.SPContent;
  var CFG = window.STARPATH_CONFIG || { CHECKOUT_URL: '', PRICE: '$4.99', ACCESS_CODE_HASHES: [] };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MON_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  var TZS = [
    [-720, 'UTC-12:00 · Baker Island'], [-660, 'UTC-11:00 · Pago Pago'], [-600, 'UTC-10:00 · Honolulu'],
    [-540, 'UTC-09:00 · Anchorage'], [-480, 'UTC-08:00 · Los Angeles, Vancouver'], [-420, 'UTC-07:00 · Denver, Phoenix'],
    [-360, 'UTC-06:00 · Chicago, Mexico City'], [-300, 'UTC-05:00 · New York, Toronto'], [-240, 'UTC-04:00 · Halifax, Santiago'],
    [-180, 'UTC-03:00 · São Paulo, Buenos Aires'], [-120, 'UTC-02:00 · South Georgia'], [-60, 'UTC-01:00 · Azores'],
    [0, 'UTC+00:00 · London, Lisbon'], [60, 'UTC+01:00 · Paris, Berlin, Lagos'], [120, 'UTC+02:00 · Athens, Cairo, Johannesburg'],
    [180, 'UTC+03:00 · Moscow, Riyadh, Nairobi'], [210, 'UTC+03:30 · Tehran'], [240, 'UTC+04:00 · Dubai, Baku'],
    [270, 'UTC+04:30 · Kabul'], [300, 'UTC+05:00 · Karachi, Tashkent'], [330, 'UTC+05:30 · Mumbai, Delhi'],
    [345, 'UTC+05:45 · Kathmandu'], [360, 'UTC+06:00 · Dhaka, Almaty'], [390, 'UTC+06:30 · Yangon'],
    [420, 'UTC+07:00 · Bangkok, Jakarta'], [480, 'UTC+08:00 · Singapore, Hong Kong, Beijing, Perth'], [525, 'UTC+08:45 · Eucla'],
    [540, 'UTC+09:00 · Seoul, Tokyo'], [570, 'UTC+09:30 · Darwin'], [600, 'UTC+10:00 · Sydney, Melbourne'],
    [630, 'UTC+10:30 · Lord Howe Island'], [660, 'UTC+11:00 · Solomon Islands'], [720, 'UTC+12:00 · Auckland, Fiji'],
    [765, 'UTC+12:45 · Chatham Islands'], [780, 'UTC+13:00 · Tonga, Samoa'], [840, 'UTC+14:00 · Kiritimati']
  ];

  var TEN_GOD_MEANING = {
    'Day Master': 'The core self — the element everything else in your chart revolves around.',
    'Companion': 'Allies, confidence and self-direction — peers who share your element and mirror your momentum.',
    'Rival': 'Competition and comparison — the drive to prove yourself, and the friends who push you.',
    'Direct Resource': 'Steady support — mentors, institutions and credentials that quietly back you.',
    'Indirect Resource': 'Unconventional insight — intuition, self-study and the wisdom of detours.',
    'Direct Output': 'Patient craft — work that expresses what you genuinely are, and earns trust over time.',
    'Indirect Output': 'Fast, inventive expression — brilliant ideas that need a container to last.',
    'Direct Wealth': 'Steady income — salary, contracts and the wealth you can plan on.',
    'Indirect Wealth': 'Opportunity money — windfalls, markets and side bets, with risk attached.',
    'Direct Officer': 'Principled authority — titles, fair rules and earned responsibility.',
    'Seven Killings': 'High-pressure challenge — rivals and deadlines that forge you, if you protect your health.'
  };

  var BRANCH_REL_LOVE = {
    Peer: 'A spouse palace in your own element: you seek an equal — someone who mirrors your pace, shares your values and never slows you down.',
    Resource: 'A spouse palace in your Resource element: you are loved best by someone who supports, teaches and steadies you — being cared for matters more than being admired.',
    Output: 'A spouse palace in your Output element: you thrive with someone you can nourish and create with — a partner who is also your favourite audience.',
    Wealth: 'A spouse palace in your Wealth element: you are drawn to a partner who is practical, capable and worldly — shared goals and shared resources bind you.',
    Influence: 'A spouse palace in your Influence element: you respect strength and structure in a partner, and you grow most beside someone who holds a clear line.'
  };

  var DOMINANT_CAUTION = {
    Wood: 'too many plans and too little stillness — finish before you start the next.',
    Fire: 'burning too hot — schedule rest before you burn out, and protect your evenings.',
    Earth: 'holding on to too much — worry and over-responsibility; let one thing be someone else\'s.',
    Metal: 'too much control — rigidity and harsh judgement; loosen one standard this year.',
    Water: 'too much drifting — endless ideas and feeling; anchor one decision this month.'
  };

  var MONEY_HABIT = {
    Wealth: 'Send one invoice you have been avoiding before February ends.',
    Output: 'Attach a price to one thing you currently give away for free.',
    Resource: 'Invest in one course or tool that raises what you can charge.',
    Influence: 'Ask for the title — and the budget that should come with it.',
    Peer: 'Say no to one expensive yes; prove nothing by spending.'
  };

  var state = { chart: null, unlocked: false, codeMsg: null };

  /* ---------------- time zones ---------------- */
  function tzLabel(tzMin) {
    for (var i = 0; i < TZS.length; i++) if (TZS[i][0] === tzMin) return TZS[i][1];
    var sign = tzMin >= 0 ? '+' : '-';
    var abs = Math.abs(tzMin);
    return 'UTC' + sign + pad2(Math.floor(abs / 60)) + ':' + pad2(abs % 60);
  }

  function initTzSelect() {
    var sel = $('#birthTz');
    if (!sel) return;
    var browserOff = -new Date().getTimezoneOffset();
    var best = 0, bestD = 1e9;
    TZS.forEach(function (t) {
      var opt = document.createElement('option');
      opt.value = String(t[0]);
      opt.textContent = t[1];
      sel.appendChild(opt);
      var d = Math.abs(t[0] - browserOff);
      if (d < bestD) { bestD = d; best = t[0]; }
    });
    sel.value = String(best);
  }

  /* ---------------- wheel ---------------- */
  function svgEl(name, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', name);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

  function buildWheel() {
    var svg = $('#celestialWheel');
    if (!svg) return;
    var cx = 280, cy = 280;
    [268, 238, 150].forEach(function (r, i) {
      svg.appendChild(svgEl('circle', { cx: cx, cy: cy, r: r, 'class': 'ring ' + ['r-outer', 'r-mid', 'r-inner'][i] }));
    });
    // dashed orbiting ring
    svg.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 194, 'class': 'orbit' }));

    // ticks: 60 around outer band
    for (var i = 0; i < 60; i++) {
      var a = (i * 6 - 90) * Math.PI / 180;
      var major = i % 5 === 0;
      var r1 = major ? 238 : 250, r2 = 268;
      svg.appendChild(svgEl('line', {
        x1: (cx + r1 * Math.cos(a)).toFixed(2), y1: (cy + r1 * Math.sin(a)).toFixed(2),
        x2: (cx + r2 * Math.cos(a)).toFixed(2), y2: (cy + r2 * Math.sin(a)).toFixed(2),
        'class': major ? 'tick tick-major' : 'tick'
      }));
    }

    // 12 animals on the zodiac ring
    var rA = 216;
    E.BRANCHES.forEach(function (b, idx) {
      var a = (idx * 30 - 90) * Math.PI / 180;
      var x = cx + rA * Math.cos(a), y = cy + rA * Math.sin(a);
      var t = svgEl('text', { x: x.toFixed(1), y: (y + 4.5).toFixed(1), 'class': 'animal' });
      t.textContent = b.animal.toUpperCase();
      svg.appendChild(t);
    });

    // 10 heavenly stems inside
    var rS = 172;
    E.STEMS.forEach(function (s, idx) {
      var a = (idx * 36 - 90) * Math.PI / 180;
      var x = cx + rS * Math.cos(a), y = cy + rS * Math.sin(a);
      var t = svgEl('text', {
        x: x.toFixed(1), y: (y + 4).toFixed(1), 'class': 'animal-num',
        style: 'font-family: Cormorant Garamond, Georgia, serif; font-size: 12px; letter-spacing: .04em; fill: #D6B36A;'
      });
      t.textContent = s.py.toUpperCase();
      svg.appendChild(t);
    });

    // cardinal star nodes
    [0, 90, 180, 270].forEach(function (deg) {
      var a = (deg - 90) * Math.PI / 180;
      var x = cx + 268 * Math.cos(a), y = cy + 268 * Math.sin(a);
      svg.appendChild(svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 7, 'class': 'star-glow' }));
      svg.appendChild(svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 2.6, 'class': 'star-node' }));
    });
  }

  /* ---------------- static sections ---------------- */
  function buildChapters() {
    var grid = $('#chapterGrid');
    if (!grid) return;
    grid.innerHTML = C.CHAPTERS.map(function (ch) {
      return '<li class="chapter"><span class="ch-no">' + ch.no + '</span><h3>' + ch.title + '</h3><p>' + ch.desc + '</p></li>';
    }).join('');
  }

  function buildFaq() {
    var list = $('#faqList');
    if (!list) return;
    list.innerHTML = C.FAQ.map(function (f, i) {
      return '<details class="faq-item"' + (i === 0 ? ' open' : '') + '><summary>' + f.q + '</summary><div class="faq-body"><p>' + f.a + '</p></div></details>';
    }).join('');
  }

  /* ---------------- formatting helpers ---------------- */
  function fmtLong(y, m, d) { return MON_LONG[m - 1] + ' ' + d + ', ' + y; }
  function fmtShort(dt) { return MON[dt.getUTCMonth()] + ' ' + dt.getUTCDate(); }

  /* ---------------- result rendering ---------------- */
  function pillarCard(label, p, isDM) {
    var col = C.ELEMENT[p.stemEl].color;
    var tg = (!isDM && p.tenGod) ? p.tenGod.name : '';
    return '<div class="pillar' + (isDM ? ' is-dm' : '') + '" style="--el:' + col + '">' +
      (isDM ? '<span class="pillar-badge">DAY MASTER</span>' : '') +
      '<div class="pillar-top"><i>' + label + '</i></div>' +
      '<div class="pillar-glyphs"><span class="pillar-stem">' + p.stemPy + '</span><span class="pillar-branch">' + p.branchAnimal + '</span></div>' +
      '<div class="pillar-names"><b>' + p.stemPy + ' · ' + p.stemEl + '</b><span>' + p.branchPy + ' · ' + p.branchAnimal + ' · ' + p.branchEl + '</span></div>' +
      '<span class="pillar-el">' + p.stemEl + '</span>' +
      '<div class="pillar-tg">' + tg + '</div>' +
      '</div>';
  }

  function donutSVG(chart) {
    var R = 90, C0 = 2 * Math.PI * R, off = 0, arcs = '';
    E.ELEMENTS.forEach(function (e) {
      var share = chart.counts[e] / chart.total;
      if (share <= 0) return;
      var len = share * C0;
      var gap = Math.min(6, len * 0.3);
      var dash = Math.max(1, len - gap);
      arcs += '<circle cx="120" cy="120" r="' + R + '" fill="none" stroke="' + C.ELEMENT[e].color +
        '" stroke-width="16" stroke-dasharray="' + dash.toFixed(2) + ' ' + (C0 - dash).toFixed(2) +
        '" stroke-dashoffset="' + (-off).toFixed(2) + '"/>';
      off += len;
    });
    return '<svg viewBox="0 0 240 240" role="img" aria-label="Five elements distribution chart">' +
      '<circle cx="120" cy="120" r="' + R + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="16"/>' +
      arcs + '</svg>';
  }

  function domainScores(chart) {
    var share = {};
    E.ELEMENTS.forEach(function (e) { share[e] = chart.counts[e] / chart.total; });
    var rel = chart.y2027.relation.cat;
    var seed = chart.pillars.day.stem * 97 + chart.pillars.day.branch * 53 + chart.pillars.month.stem * 31 +
      chart.pillars.month.branch * 11 + chart.pillars.year.stem * 7;
    var r = function (n) { return E.hash01(seed + n * 17.3); };
    var cl = function (v) { return Math.max(41, Math.min(96, Math.round(v))); };
    var relBonus = { Influence: 6, Output: 5, Resource: 4, Wealth: 7, Peer: 2 }[rel] || 3;
    var peach = [0, 3, 6, 9].indexOf(chart.pillars.day.branch) >= 0 ? 7 : 0;
    var counts = E.ELEMENTS.map(function (e) { return chart.counts[e]; });
    var spread = Math.max.apply(null, counts) - Math.min.apply(null, counts);
    return [
      ['Career', cl(48 + share[chart.elements.influence] * 34 + share[chart.elements.wealth] * 16 + relBonus + r(1) * 8)],
      ['Wealth', cl(46 + share[chart.elements.wealth] * 36 + (rel === 'Wealth' ? 14 : rel === 'Output' ? 7 : 3) + r(2) * 8)],
      ['Love', cl(50 + share[chart.elements.supportive] * 22 + peach + (rel === 'Peer' ? 9 : rel === 'Resource' ? 6 : 4) + r(3) * 8)],
      ['Vitality', cl(72 - spread * 3 + share[chart.elements.supportive] * 18 + r(4) * 8)]
    ];
  }

  function monthStars(chart, el) {
    var s = 3;
    if (el === chart.elements.supportive) s += 1;
    if (el === chart.weakest && chart.weakest !== chart.elements.supportive) s += 1;
    if (el === chart.elements.wealth && chart.counts[chart.elements.wealth] <= 1) s += 1;
    if (el === chart.dominant && chart.counts[chart.dominant] >= 4) s -= 1;
    if (el === chart.elements.influence && chart.counts[chart.elements.influence] >= 4) s -= 1;
    return Math.max(1, Math.min(5, s));
  }

  function starsHTML(n) {
    var s = '';
    for (var i = 1; i <= 5; i++) s += i <= n ? '★' : '<span class="dim">★</span>';
    return s;
  }

  function renderResults(chart) {
    state.chart = chart;
    var dm = chart.dm, stem = E.STEMS[dm], dmEl = chart.dmEl;
    var profile = C.DAY_MASTER[dm];
    var y27 = C.YEAR2027, yrel = chart.y2027.relation, ycat = y27.categories[yrel.cat];
    var inp = chart.input;

    var timeTxt = inp.hasTime ? pad2(inp.hour) + ':' + pad2(inp.minute) : 'Birth time not added';
    var tzTxt = tzLabel(inp.tzMin);
    var dateLong = fmtLong(inp.y, inp.m, inp.d);

    var pillarsHTML =
      pillarCard('Year', chart.pillars.year, false) +
      pillarCard('Month', chart.pillars.month, false) +
      pillarCard('Day', chart.pillars.day, true) +
      (chart.pillars.hour ? pillarCard('Hour', chart.pillars.hour, false) :
        '<div class="pillar pillar-empty"><div class="pillar-top"><i>Hour</i></div><div class="pillar-glyphs"><span class="pillar-stem">—</span></div><div class="pillar-names"><span>Add a birth time for the fourth pillar</span></div></div>');

    // five elements
    var bars = E.ELEMENTS.map(function (e) {
      var cnt = chart.counts[e], pct = chart.percents[e];
      return '<div class="eb-row" style="--el:' + C.ELEMENT[e].color + '">' +
        '<span class="eb-name">' + e + '</span>' +
        '<span class="eb-track"><i class="eb-fill" data-w="' + Math.max(pct, cnt > 0 ? 4 : 0) + '"></i></span>' +
        '<span class="eb-val"><b>' + cnt + '</b> · ' + pct + '%</span></div>';
    }).join('');

    var domPct = chart.percents[chart.dominant], weakPct = chart.percents[chart.weakest];
    var elemNote = 'Dominant: <b>' + chart.dominant + '</b> (' + domPct + '%) · Lightest: <b>' + chart.weakest + '</b> (' + weakPct + '%). ' +
      (chart.missing.length ? chart.missing.join(' and ') + ' ' + (chart.missing.length > 1 ? 'are' : 'is') + ' completely absent from your eight characters. ' : '') +
      C.ELEMENT[chart.weakest].cultivate;

    var relChips = [
      ['Resource', 'Feeds you', chart.elements.supportive],
      ['Output', 'You create', chart.elements.expression],
      ['Wealth', 'You control', chart.elements.wealth],
      ['Influence', 'Controls you', chart.elements.influence]
    ].map(function (c) {
      return '<div class="er-chip" style="--el:' + C.ELEMENT[c[2]].color + '"><span class="er-k">' + c[0] + '</span>' +
        '<span class="er-v">' + c[2] + '</span><span class="er-d">' + c[1] + '</span></div>';
    }).join('');

    // 2027 indices
    var idx = domainScores(chart).map(function (d) {
      return '<div class="index-item"><div class="index-top"><span class="index-name">' + d[0] + '</span><span class="index-num">' + d[1] + '</span></div>' +
        '<div class="index-track"><i class="index-fill" data-w="' + d[1] + '"></i></div></div>';
    }).join('');

    // today's lucky keys
    var t = chart.today;
    var luck = C.ELEMENT[t.luckyElement];
    var luckPill = t.pillarObj;

    var luckyHTML =
      '<section class="panel lucky-panel">' +
      '<p class="panel-tag">TODAY&rsquo;S LUCKY KEYS · ' + fmtLong(t.date.getFullYear(), t.date.getMonth() + 1, t.date.getDate()).toUpperCase() + '</p>' +
      '<h3>Carry ' + t.luckyElement + ' with you today.</h3>' +
      '<div class="lucky-grid">' +
      '<div class="lucky-tile"><span class="lucky-label">Lucky Colour</span><span class="swatch" style="--sw:' + luck.color + ';background:' + luck.swatch + '"></span><span class="lucky-big">' + luck.colorName + '</span><span class="lucky-sub">' + luck.colorHex + ' · wear it or keep it in view</span></div>' +
      '<div class="lucky-tile"><span class="lucky-label">Direction</span><span class="dir-badge" style="--deg:' + luck.dirDeg + 'deg" aria-hidden="true"><span>↑</span></span><span class="lucky-big">' + luck.direction + '</span><span class="lucky-sub">Face ' + luck.direction + ' for decisions and desk work</span></div>' +
      '<div class="lucky-tile"><span class="lucky-label">Power Hours</span><span class="lucky-big">' + luck.hours + '</span><span class="lucky-sub">' + luck.hourBranch + '</span></div>' +
      '<div class="lucky-tile"><span class="lucky-label">Today&rsquo;s Alignment</span><span class="score-big"><b>' + t.score + '</b><span>/ 100</span></span><span class="score-tag">' + t.label + '</span><span class="lucky-sub">' + luckPill.stemPy + ' ' + luckPill.branchAnimal + ' day · ' + t.relation.name + '</span></div>' +
      '</div>' +
      '<p class="lucky-reason">' + t.reason + '</p>' +
      '</section>';

    // locked card
    var chaptersLi = C.CHAPTERS.map(function (ch) {
      return '<li><b>' + ch.no + '</b><span class="lk-t">' + ch.title + '</span><span class="lk-lock">' + (state.unlocked ? 'Unlocked' : 'Locked') + '</span></li>';
    }).join('');

    var lockedHTML =
      '<section class="locked-card' + (state.unlocked ? ' is-unlocked' : '') + '" id="lockedCard">' +
      '<div class="locked-main">' +
      '<div class="locked-head">' +
      '<svg class="lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>' +
      '<p class="panel-tag" style="margin:0">THE FULL 2027 BLUEPRINT</p></div>' +
      '<h3>The rest of your year, unlocked.</h3>' +
      '<p>Your free reading shows the chart. The Full Blueprint turns it into seven chapters — a dated month-by-month plan for 2027, your money and love palaces, and a ten-year roadmap.</p>' +
      '<ol class="locked-chapters">' + chaptersLi + '</ol>' +
      '</div>' +
      '<div class="locked-buy">' +
      '<p class="price-row"><span class="price-now">' + CFG.PRICE + '</span><span class="price-unit">USD · one-time</span></p>' +
      '<p class="price-sub">No subscription. Pay once, read it for the whole year.</p>' +
      '<ul class="buy-list"><li>All seven chapters, written from your own chart</li><li>12 dated solar months of 2027, rated and explained</li><li>2027–2036 roadmap and your personal lucky keys</li></ul>' +
      '<button class="btn btn-gold btn-block" type="button" id="unlockBtn">Unlock Full Report — ' + CFG.PRICE + '</button>' +
      '<p class="buy-note">Secure checkout · Instant access · 18+</p>' +
      '<button class="link-btn" type="button" id="codeToggle">Already purchased? Enter your access code</button>' +
      '<form class="code-form" id="codeForm" hidden><input type="text" id="codeInput" placeholder="STAR-XXXX-XXXX" autocomplete="off" spellcheck="false" aria-label="Access code"><button type="submit">Unlock</button></form>' +
      '<p class="code-msg" id="codeMsg" hidden></p>' +
      '</div>' +
      '</section>' +
      '<div class="full-report" id="fullReport"></div>';

    var html =
      '<div class="res-head">' +
      '<div><p class="res-kicker">YOUR K-SAJU READING</p><h2 class="res-title">Born <span>' + dateLong + '</span></h2></div>' +
      '<p class="res-meta">' + timeTxt + ' · ' + tzTxt + '<br>Day Master <b>' + stem.py + ' · ' + stem.pol + ' ' + stem.el + '</b></p>' +
      '</div>' +

      '<section class="panel pillars-panel">' +
      '<p class="panel-tag">THE FOUR PILLARS · ' + chart.sajuYear + ' ' + chart.pillars.year.stemPy + ' ' + chart.pillars.year.branchAnimal + '</p>' +
      '<div class="pillars">' + pillarsHTML + '</div>' +
      '<p class="pillars-note">The highlighted Day Pillar holds your Day Master — the stem that represents you. Year and Month follow the exact solar terms (the year turns at the Start of Spring); a day is counted from 23:00, the late Rat hour.</p>' +
      '</section>' +

      '<section class="panel dm-panel">' +
      '<div><p class="panel-tag">DAY MASTER · YOUR CORE ELEMENT</p>' +
      '<div class="dm-head"><span class="dm-glyph" aria-hidden="true"><span class="dg-word">' + stem.py + '</span><span class="dg-el">' + stem.pol + ' ' + stem.el + '</span></span>' +
      '<div><h3 class="dm-name">' + stem.py + ' ' + stem.el + '<em>' + profile.title + '</em></h3>' +
      '<p class="dm-essence">' + profile.essence + '</p>' +
      '<ul class="dm-traits">' + profile.traits.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div></div>' +
      '<div><div class="dm-block"><h4>Your gift</h4><p>' + profile.gift + '</p></div>' +
      '<div class="dm-block is-shadow"><h4>Watch for</h4><p>' + profile.shadow + '</p></div></div>' +
      '</section>' +

      '<section class="panel elem-panel">' +
      '<p class="panel-tag">FIVE ELEMENTS · BALANCE</p><h3>Wood, Fire, Earth, Metal, Water.</h3>' +
      '<div class="elem-grid">' +
      '<div class="donut-wrap">' + donutSVG(chart) + '<div class="donut-center"><span class="dc-label">DOMINANT</span><span class="dc-el" style="color:' + C.ELEMENT[chart.dominant].color + '">' + chart.dominant + '</span><span class="dc-sub">' + domPct + '% of your chart</span></div></div>' +
      '<div class="elem-bars">' + bars + '</div>' +
      '</div>' +
      '<p class="elem-note">' + elemNote + '</p>' +
      '<div class="elem-relations">' + relChips + '</div>' +
      '</section>' +

      '<section class="panel y2027-panel">' +
      '<p class="panel-tag">2027 · YEAR OF THE FIRE GOAT · DING WEI</p>' +
      '<h3>' + ycat.title + ' — 2027 lands in your ' + ycat.sector + '.</h3>' +
      '<p class="y-lead">' + ycat.lead + '</p>' +
      '<p class="y-intro">' + y27.intro + '</p>' +
      '<div class="two-col">' +
      '<div><h4>Make the most of it</h4><ul>' + ycat.make.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div class="is-warn-list"><h4 class="is-warn">Watch for</h4><ul>' + ycat.watch.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<p class="y-branch"><b>' + E.STEMS[chart.y2027.stem].py + ' ' + E.BRANCHES[chart.y2027.branch].animal + ' meets your chart as ' + yrel.name + '.</b> ' + y27.branchLines[chart.y2027.branchRelationEl] + '</p>' +
      '<p class="y-polarity">' + y27.polarityNote[yrel.name] + '</p>' +
      '<div class="indices">' + idx + '</div>' +
      '</section>' +

      luckyHTML + lockedHTML;

    var host = $('#results');
    host.innerHTML = html;
    host.hidden = false;
    host.classList.remove('is-in');
    void host.offsetWidth;
    host.classList.add('is-in');

    // animate bars
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        $$('.eb-fill, .index-fill', host).forEach(function (el) { el.style.width = el.getAttribute('data-w') + '%'; });
      });
    });

    // wire up locked card
    wireLockedCard();
    if (state.unlocked) renderFullReport();
  }

  /* ---------------- locked card wiring ---------------- */
  function wireLockedCard() {
    var btn = $('#unlockBtn');
    if (btn) btn.addEventListener('click', onUnlockClick);

    var tog = $('#codeToggle');
    var form = $('#codeForm');
    if (tog && form) {
      tog.addEventListener('click', function () {
        form.hidden = !form.hidden;
        if (!form.hidden) $('#codeInput').focus();
      });
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        tryCode($('#codeInput').value);
      });
    }
  }

  function openModal(eyebrow, title, html) {
    $('#modalEyebrow').textContent = eyebrow;
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = html;
    $('#modal').hidden = false;
    document.body.style.overflow = 'hidden';
    var f = $('#modal .btn, #modal button');
    if (f) f.focus();
  }

  function closeModal() {
    $('#modal').hidden = true;
    document.body.style.overflow = '';
  }

  function onUnlockClick() {
    var url = (CFG.CHECKOUT_URL || '').trim();
    if (url) {
      window.open(url, '_blank', 'noopener');
      return;
    }
    openModal('CHECKOUT · COMING SOON', 'The checkout link is being finished.',
      '<p>StarPath K-Saju is launching now, and the secure payment link for the <strong>Full 2027 Blueprint (' + CFG.PRICE + ')</strong> is being connected.</p>' +
      '<p><strong>No payment has been taken and nothing has been charged.</strong> Please check back shortly — the Blueprint opens on this same page as soon as checkout is live.</p>' +
      '<p class="modal-note">Already holding an access code? Close this and choose “Already purchased? Enter your access code”.</p>' +
      '<div class="modal-actions"><button class="btn btn-gold" type="button" data-close>Got it</button></div>');
  }

  function normalizeCode(s) { return String(s || '').trim().toUpperCase().replace(/\s+/g, ''); }

  function sha256Hex(str) {
    if (!window.crypto || !window.crypto.subtle) return Promise.resolve(null);
    return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }

  function tryCode(raw) {
    var msg = $('#codeMsg');
    var code = normalizeCode(raw);
    if (!code) { showCodeMsg('Enter the code from your purchase receipt.', false); return; }
    sha256Hex(code).then(function (hash) {
      var list = (CFG.ACCESS_CODE_HASHES || []).map(function (h) { return String(h).toLowerCase().trim(); });
      var ok = false;
      if (hash) ok = list.indexOf(hash) >= 0;
      // also accept a plain listing when a hash wasn't produced (e.g. file opened without https)
      if (!hash) ok = list.indexOf(code.toLowerCase()) >= 0;
      if (ok) {
        unlock();
        showCodeMsg('Code accepted — your Full 2027 Blueprint is unlocked.', true);
      } else {
        showCodeMsg('That code doesn’t match. Check the code in your purchase receipt email.', false);
      }
    });
  }

  function showCodeMsg(text, ok) {
    var msg = $('#codeMsg');
    if (!msg) return;
    msg.textContent = text;
    msg.hidden = false;
    msg.className = 'code-msg' + (ok ? ' is-ok' : '');
  }

  function unlock() {
    state.unlocked = true;
    try { localStorage.setItem('starpath_ksaju_unlocked', '1'); } catch (e) {}
    var card = $('#lockedCard');
    if (card) {
      card.classList.add('is-unlocked');
      $$('.lk-lock', card).forEach(function (n) { n.textContent = 'Unlocked'; });
    }
    renderFullReport();
    var fr = $('#fullReport');
    if (fr && fr.scrollIntoView) fr.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- full report ---------------- */
  function renderFullReport() {
    var host = $('#fullReport');
    var chart = state.chart;
    if (!host || !chart) return;
    host.innerHTML = buildFullReport(chart);
    host.hidden = false;
  }

  function buildFullReport(chart) {
    var dm = chart.dm, dmEl = chart.dmEl;
    var stem = E.STEMS[dm];
    var profile = C.DAY_MASTER[dm];
    var profEl = C.ELEMENT;
    var inp = chart.input;

    /* I — Ten-God map */
    var rows = [['Year', chart.pillars.year], ['Month', chart.pillars.month], ['Day', chart.pillars.day]];
    if (chart.pillars.hour) rows.push(['Hour', chart.pillars.hour]);
    var tgRows = rows.map(function (r) {
      var p = r[1];
      var meaning = TEN_GOD_MEANING[p.tenGod.name] || '';
      return '<tr><td><b>' + r[0] + '</b></td><td><span class="tg-glyph">' + p.stemPy + '</span> <span style="font-size:12px;color:var(--muted-2)">' + p.stemEl + ' · ' + p.stemPol + '</span></td>' +
        '<td class="tg-name">' + p.tenGod.name + '</td><td>' + meaning + '</td></tr>';
    }).join('');
    var ch1 =
      '<div class="fr-block"><div class="fr-block-head"><span class="fr-no">I</span><h4>' + stem.py + ' ' + stem.el + ' — ' + profile.title + '</h4></div>' +
      '<p>Your Day Master is <strong>' + stem.py + ', ' + stem.pol + ' ' + stem.el + '</strong>. ' + profile.gift + ' ' + profile.essence + '</p>' +
      '<p>The stems around you describe the roles your year, month and hour play in your life:</p>' +
      '<table class="tengod-table"><thead><tr><th>Pillar</th><th>Stem</th><th>Ten God</th><th>What it gives you</th></tr></thead><tbody>' + tgRows + '</tbody></table>' +
      (chart.pillars.hour ? '' : '<p style="margin-top:14px">Add your birth time to reveal the Hour pillar and its Ten God.</p>') +
      '</div>';

    /* II — Month timeline */
    var months = E.monthTimeline2027(inp.tzMin);
    var mItems = '', bestMonth = null, bestStars = 0;
    months.forEach(function (m) {
      var rel = E.relation(dm, m.stem);
      var el = E.STEMS[m.stem].el;
      var st = monthStars(chart, el);
      if (st > bestStars) { bestStars = st; bestMonth = m; }
      var rangeTxt = fmtShort(m.start) + ' – ' + fmtShort(m.end) +
        ((m.end.getUTCFullYear() !== m.start.getUTCFullYear() || m.start.getUTCFullYear() !== 2027) ? ', ' + m.end.getUTCFullYear() : '');
      mItems += '<li class="month-item" style="--el:' + profEl[el].color + '">' +
        '<span class="m-date">' + rangeTxt + '</span>' +
        '<span class="m-pillar"><i>' + m.pillar.stemPy + ' ' + m.pillar.branchAnimal + '</i><span>' + rel.name + ' · ' + m.pillar.branchEl + '</span>' +
        '<span class="m-advice" style="display:block;margin-top:3px">' + C.MONTH_ADVICE[rel.cat] + '</span></span>' +
        '<span class="m-stars" aria-label="' + st + ' out of 5">' + starsHTML(st) + '</span></li>';
    });
    var ch2 =
      '<div class="fr-block"><div class="fr-block-head"><span class="fr-no">II</span><h4>2027, month by month</h4></div>' +
      '<p>Each solar month begins when the Sun reaches the next 15° mark — these are the actual boundaries used in K-saju, not the first of the calendar month. Stars show how comfortably each month\u2019s element sits with your chart. Your strongest window is <strong>' + MON[bestMonth.start.getUTCMonth()] + ' ' + bestMonth.start.getUTCDate() + ' – ' + MON[bestMonth.end.getUTCMonth()] + ' ' + bestMonth.end.getUTCDate() + '</strong> (' + bestMonth.pillar.stemPy + ' ' + bestMonth.pillar.branchAnimal + ').</p>' +
      '<ol class="month-list">' + mItems + '</ol></div>';

    /* III — Wealth & Career */
    var wEl = chart.elements.wealth, wCnt = chart.counts[wEl], wShare = wCnt / chart.total;
    var moneyRead;
    if (wCnt === 0) moneyRead = 'Your chart carries no ' + wEl + ' at all — money and results may feel abstract to you. In 2027 make wealth concrete: one number you check weekly, one price you say out loud without flinching.';
    else if (wShare < 0.2) moneyRead = wEl + ' is present but light in your chart — wealth comes through deliberate habits rather than natural instinct. Pair with a structure (a budget, an advisor, a fixed savings rate) and it grows quietly.';
    else if (wShare < 0.38) moneyRead = wEl + ' is well placed in your chart — you have a working relationship with money: you can earn it, hold it, and price your work fairly when you decide to.';
    else moneyRead = wEl + ' is strong in your chart — resources and results come to you more easily than to most. The risk is not scarcity but leakage: watch status spending and over-commitment.';
    var ch3 =
      '<div class="fr-block"><div class="fr-block-head"><span class="fr-no">III</span><h4>Wealth &amp; Career</h4></div>' +
      '<p>Your Wealth element is <strong>' + wEl + '</strong> — the element your ' + dmEl + ' Day Master controls. In your ' + chart.total + ' visible characters it appears <strong>' + wCnt + ' time' + (wCnt === 1 ? '' : 's') + ' (' + chart.percents[wEl] + '%)</strong>. ' + moneyRead + '</p>' +
      '<p><strong>Industries that answer a ' + dmEl + ' Day Master:</strong> ' + profEl[dmEl].careers + '</p>' +
      '<p><strong>The 2027 money habit:</strong> ' + MONEY_HABIT[chart.y2027.relation.cat] + '</p></div>';

    /* IV — Love & Bonds */
    var dayBr = E.BRANCHES[chart.pillars.day.branch];
    var brRel = E.branchRelationToDM(dmEl, dayBr.el);
    var ch4 =
      '<div class="fr-block"><div class="fr-block-head"><span class="fr-no">IV</span><h4>Love &amp; Bonds</h4></div>' +
      '<p>Your Day Branch — the spouse palace — is <strong>' + dayBr.py + ' (' + dayBr.animal + ', ' + dayBr.el + ')</strong>. ' + C.LOVE_BY_BRANCH[chart.pillars.day.branch] + '</p>' +
      '<p>' + BRANCH_REL_LOVE[brRel] + '</p>' +
      '<p><strong>In 2027:</strong> ' + (chart.y2027.relation.cat === 'Peer'
        ? 'With the year in your own element, your relationships become a mirror — choose the people who sharpen you, and let the ones who only echo you go.'
        : chart.y2027.relation.cat === 'Wealth'
          ? 'A year of shared resources: money conversations will come up in love. Have them early and plainly.'
          : chart.y2027.relation.cat === 'Output'
            ? 'Expression is your love language this year — say the thing, plan the trip, make the gesture.'
            : chart.y2027.relation.cat === 'Resource'
              ? 'You will have less energy to give than usual, so let yourself be cared for as much as you care.'
              : 'Duty and deadlines will compete for your attention — protect one unmovable evening a week for the people you love.') + '</p></div>';

    /* V — Vitality & Balance */
    var weakEl = chart.weakest, domEl = chart.dominant;
    var ch5 =
      '<div class="fr-block"><div class="fr-block-head"><span class="fr-no">V</span><h4>Vitality &amp; Balance</h4></div>' +
      '<p>Your lightest element is <strong>' + weakEl + '</strong> (' + chart.percents[weakEl] + '%)' + (chart.missing.indexOf(weakEl) >= 0 ? ', completely absent from your eight characters' : '') + '. In traditional K-saju practice, a chart leans on its weakest element for balance. ' + profEl[weakEl].cultivate + '</p>' +
      '<p><strong>Traditional foods and habits for ' + weakEl + ':</strong> ' + profEl[weakEl].foods + '</p>' +
      '<p><strong>With ' + domEl + ' dominant (' + chart.percents[domEl] + '%) and ' + chart.counts[domEl] + ' of ' + chart.total + ' characters, guard against excess:</strong> ' + DOMINANT_CAUTION[domEl] + '</p></div>';

    /* VI — Decade roadmap */
    var yrs = E.yearPillars(2027, 10);
    var decItems = yrs.map(function (y) {
      var rel = E.relation(dm, y.stem);
      return '<li class="decade-item' + (y.year === 2027 ? ' is-current' : '') + '"><span class="decade-year">' + y.year + '</span>' +
        '<span class="decade-body"><b>' + y.pillar.stemPy + ' ' + y.pillar.branchAnimal + ' — ' + rel.name + '</b>' +
        '<span>' + C.DECADE_THEME[rel.cat] + '</span></span></li>';
    }).join('');
    var ch6 =
      '<div class="fr-block"><div class="fr-block-head"><span class="fr-no">VI</span><h4>Your 2027–2036 roadmap</h4></div>' +
      '<p>Ten annual pillars, each read against your ' + stem.py + ' ' + dmEl + ' Day Master. The highlighted year is now.</p>' +
      '<ul class="decade-list">' + decItems + '</ul></div>';

    /* VII — Lucky keys */
    var pk = profEl[weakEl], ps = profEl[chart.elements.supportive];
    var ch7 =
      '<div class="fr-block"><div class="fr-block-head"><span class="fr-no">VII</span><h4>Your lucky keys</h4></div>' +
      '<div class="fr-keys">' +
      '<div class="fr-key"><span class="k">Element to cultivate</span><span class="v" style="color:' + pk.color + '">' + weakEl + '</span><span class="s">' + pk.verb + ' · ' + pk.cultivate + '</span></div>' +
      '<div class="fr-key"><span class="k">Element that feeds you</span><span class="v" style="color:' + ps.color + '">' + chart.elements.supportive + '</span><span class="s">Resource element — lean on it in heavy weeks.</span></div>' +
      '<div class="fr-key"><span class="k">Power colour</span><span class="v">' + pk.colorName + '</span><span class="s">' + pk.colorHex + '</span></div>' +
      '<div class="fr-key"><span class="k">Direction</span><span class="v">' + pk.direction + '</span><span class="s">Face ' + pk.direction + ' when you decide.</span></div>' +
      '<div class="fr-key"><span class="k">Power hours</span><span class="v">' + pk.hours + '</span><span class="s">' + pk.hourBranch + '</span></div>' +
      '<div class="fr-key"><span class="k">Power month of 2027</span><span class="v">' + MON[bestMonth.start.getUTCMonth()] + ' ' + bestMonth.start.getUTCDate() + ' – ' + MON[bestMonth.end.getUTCMonth()] + ' ' + bestMonth.end.getUTCDate() + '</span><span class="s">' + bestMonth.pillar.stemPy + ' ' + bestMonth.pillar.branchAnimal + ' · ' + bestStars + ' of 5 stars</span></div>' +
      '</div></div>';

    return '<div class="fr-head"><p class="panel-tag">UNLOCKED · FULL 2027 BLUEPRINT</p><h3>' + stem.py + ' ' + stem.el + ' — your year in full.</h3>' +
      '<p>Seven chapters, written from the chart above. Read it slowly; come back to the month timeline as the year turns.</p></div>' +
      ch1 + ch2 + ch3 + ch4 + ch5 + ch6 + ch7 +
      '<p class="form-privacy" style="border-top:0;padding-top:0">For reflection and entertainment only. Not medical, legal or financial advice.</p>';
  }

  /* ---------------- form handling ---------------- */
  function showError(msg) {
    var e = $('#formError');
    e.textContent = msg;
    e.hidden = false;
  }
  function clearError() { $('#formError').hidden = true; }

  function parseDateVal(v) {
    var parts = String(v || '').split('-');
    if (parts.length !== 3) return null;
    var y = +parts[0], m = +parts[1], d = +parts[2];
    if (!y || !m || !d) return null;
    var dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    return { y: y, m: m, d: d };
  }

  function onFormSubmit(ev) {
    ev.preventDefault();
    clearError();
    var dv = $('#birthDate').value;
    var d = parseDateVal(dv);
    if (!dv || !d) { showError('Please enter your date of birth.'); $('#birthDate').focus(); return; }
    var now = new Date();
    var todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var birthUTC = Date.UTC(d.y, d.m - 1, d.d);
    if (birthUTC > todayUTC) { showError('That date is in the future — please check your birth date.'); return; }
    if (d.y < 1900) { showError('Please enter a birth year between 1900 and today.'); return; }

    var tv = $('#birthTime').value;
    var hour = null, minute = 0;
    if (tv && /^\d{1,2}:\d{2}/.test(tv)) {
      var tp = tv.split(':');
      hour = +tp[0]; minute = +tp[1];
      if (isNaN(hour) || hour < 0 || hour > 23 || isNaN(minute) || minute < 0 || minute > 59) { hour = null; minute = 0; }
    }
    var tzMin = parseInt($('#birthTz').value, 10);
    if (isNaN(tzMin)) tzMin = 0;

    var chart = E.compute({ y: d.y, m: d.m, d: d.d, hour: hour, minute: minute, tzMin: tzMin });
    renderResults(chart);

    var res = $('#results');
    var y = res.getBoundingClientRect().top + window.pageYOffset - 96;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  /* ---------------- hero mini form + sample reading ---------------- */
  function openSampleReading() {
    var ch = E.compute({ y: 1990, m: 5, d: 14, hour: 8, minute: 30, tzMin: 540 });
    var stem = E.STEMS[ch.dm];
    var profile = C.DAY_MASTER[ch.dm];
    var ycat = C.YEAR2027.categories[ch.y2027.relation.cat];
    var elLine = E.ELEMENTS.map(function (e) {
      return '<span style="color:' + C.ELEMENT[e].color + ';font-weight:700">' + e + ' ' + ch.counts[e] + '</span>';
    }).join(' · ');
    var pillarsHTML =
      pillarCard('Year', ch.pillars.year, false) +
      pillarCard('Month', ch.pillars.month, false) +
      pillarCard('Day', ch.pillars.day, true) +
      pillarCard('Hour', ch.pillars.hour, false);
    openModal('SAMPLE READING · FREE PREVIEW', 'May 14, 1990 · 08:30 · Seoul',
      '<p>A real sample reading, built by the same engine that will read your birthday — these are this person&rsquo;s <strong>Four Pillars</strong>:</p>' +
      '<div class="pillars">' + pillarsHTML + '</div>' +
      '<p style="margin-top:16px"><strong>Day Master — ' + stem.py + ', ' + stem.pol + ' ' + stem.el + ' (' + profile.title + ').</strong> ' + profile.essence + '</p>' +
      '<p><strong>Five Elements:</strong> ' + elLine + ' — ' + (ch.missing.length ? ch.missing.join(', ') + ' is absent from the eight characters.' : 'all five elements are present.') + '</p>' +
      '<p><strong>2027 · Year of the Fire Goat — ' + ycat.title + '.</strong> ' + ycat.summary + '</p>' +
      '<p class="modal-note">Free preview: your Four Pillars, Day Master, Five Elements balance and today&rsquo;s lucky keys. The Full 2027 Blueprint (' + CFG.PRICE + ') adds seven chapters: Ten-God map, month-by-month 2027 timeline, wealth &amp; career, love, vitality, a ten-year roadmap and lucky keys.</p>' +
      '<div class="modal-actions"><a class="btn btn-gold" href="#reading" data-close>Get My Free Saju Chart <span aria-hidden="true">→</span></a><button class="btn btn-ghost" type="button" data-close>Close</button></div>');
  }

  function initHero() {
    var heroForm = $('#heroForm');
    var heroDate = $('#heroDate');
    var heroErr = $('#heroErr');
    var nowH = new Date();
    var maxH = nowH.getFullYear() + '-' + pad2(nowH.getMonth() + 1) + '-' + pad2(nowH.getDate());
    if (heroDate) heroDate.setAttribute('max', maxH);

    if (heroForm) {
      heroForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (heroErr) heroErr.hidden = true;
        var dv = heroDate ? heroDate.value : '';
        var d = parseDateVal(dv);
        if (!dv || !d) {
          if (heroErr) { heroErr.textContent = 'Please enter your date of birth to see your free Saju chart.'; heroErr.hidden = false; }
          if (heroDate) heroDate.focus();
          return;
        }
        var now = new Date();
        if (Date.UTC(d.y, d.m - 1, d.d) > Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) {
          if (heroErr) { heroErr.textContent = 'That date is in the future — please check your birth date.'; heroErr.hidden = false; }
          return;
        }
        if (d.y < 1900) {
          if (heroErr) { heroErr.textContent = 'Please enter a birth year between 1900 and today.'; heroErr.hidden = false; }
          return;
        }
        var mainDate = $('#birthDate');
        if (mainDate) mainDate.value = dv;
        if (heroErr) heroErr.hidden = true;
        onFormSubmit({ preventDefault: function () {} });
      });
    }

    var sampleBtn = $('#sampleBtn');
    if (sampleBtn) sampleBtn.addEventListener('click', openSampleReading);
  }

  /* ---------------- boot ---------------- */
  function init() {
    initTzSelect();
    buildWheel();
    buildChapters();
    buildFaq();

    var dateInput = $('#birthDate');
    if (dateInput) {
      var now = new Date();
      var max = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
      dateInput.setAttribute('max', max);
    }

    var form = $('#chartForm');
    if (form) form.addEventListener('submit', onFormSubmit);
    initHero();

    // modal close
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t && t.closest) {
        if (t.closest('[data-close]')) closeModal();
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !$('#modal').hidden) closeModal();
    });

    // restore unlock state
    try { if (localStorage.getItem('starpath_ksaju_unlocked') === '1') state.unlocked = true; } catch (e) {}

    // access code in URL: ?code=XXXX
    var params = new URLSearchParams(window.location.search);
    var urlCode = params.get('code');
    if (urlCode && CFG.ACCESS_CODE_HASHES && CFG.ACCESS_CODE_HASHES.length) {
      normalizeCode(urlCode);
      sha256Hex(normalizeCode(urlCode)).then(function (hash) {
        var list = (CFG.ACCESS_CODE_HASHES || []).map(function (h) { return String(h).toLowerCase().trim(); });
        if (hash && list.indexOf(hash) >= 0) state.unlocked = true;
      });
    }
    if (params.get('date')) {
      dateInput.value = params.get('date');
      if (params.get('time')) $('#birthTime').value = params.get('time');
      if (params.get('tz')) $('#birthTz').value = params.get('tz');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
