/* ============================================================
   StarPath K-Saju — Four Pillars (Saju) calculation engine
   Pure client-side. No network calls, no tracking.
   Accuracy: solar-term boundaries computed from the Sun's
   apparent ecliptic longitude (low-precision Meeus series,
   typically within a few minutes of KASI/JPL values).
   ============================================================ */
(function (root) {
  'use strict';

  var STEMS = [
    { h: '甲', py: 'Jia',  el: 'Wood',  pol: 'Yang' },
    { h: '乙', py: 'Yi',   el: 'Wood',  pol: 'Yin'  },
    { h: '丙', py: 'Bing', el: 'Fire',  pol: 'Yang' },
    { h: '丁', py: 'Ding', el: 'Fire',  pol: 'Yin'  },
    { h: '戊', py: 'Wu',   el: 'Earth', pol: 'Yang' },
    { h: '己', py: 'Ji',   el: 'Earth', pol: 'Yin'  },
    { h: '庚', py: 'Geng', el: 'Metal', pol: 'Yang' },
    { h: '辛', py: 'Xin',  el: 'Metal', pol: 'Yin'  },
    { h: '壬', py: 'Ren',  el: 'Water', pol: 'Yang' },
    { h: '癸', py: 'Gui',  el: 'Water', pol: 'Yin'  }
  ];

  var BRANCHES = [
    { h: '子', py: 'Zi',  animal: 'Rat',     el: 'Water' },
    { h: '丑', py: 'Chou', animal: 'Ox',      el: 'Earth' },
    { h: '寅', py: 'Yin', animal: 'Tiger',   el: 'Wood'  },
    { h: '卯', py: 'Mao', animal: 'Rabbit',  el: 'Wood'  },
    { h: '辰', py: 'Chen', animal: 'Dragon',  el: 'Earth' },
    { h: '巳', py: 'Si',  animal: 'Snake',   el: 'Fire'  },
    { h: '午', py: 'Wu',  animal: 'Horse',   el: 'Fire'  },
    { h: '未', py: 'Wei', animal: 'Goat',    el: 'Earth' },
    { h: '申', py: 'Shen', animal: 'Monkey',  el: 'Metal' },
    { h: '酉', py: 'You', animal: 'Rooster', el: 'Metal' },
    { h: '戌', py: 'Xu',  animal: 'Dog',     el: 'Earth' },
    { h: '亥', py: 'Hai', animal: 'Pig',     el: 'Water' }
  ];

  // Hidden stems (ji-jang-gan) by branch: [main, middle, residual]
  var HIDDEN = [
    [9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 4, 6],
    [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]
  ];

  var ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  var GEN = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };   // generates
  var CTL = { Wood: 'Earth', Fire: 'Metal', Earth: 'Water', Metal: 'Wood', Water: 'Fire' };   // controls
  var SUP = { Wood: 'Water', Fire: 'Wood', Earth: 'Fire', Metal: 'Earth', Water: 'Metal' };   // generates me (Resource)
  var INF = { Wood: 'Metal', Fire: 'Water', Earth: 'Wood', Metal: 'Fire', Water: 'Earth' };   // controls me (Influence)

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function round1(n) { return Math.round(n * 10) / 10; }

  /* ---------- astronomy ---------- */
  function sunLongitude(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = 280.46646 + T * (36000.76983 + T * 0.0003032);
    var M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    var Mr = M * Math.PI / 180;
    var C = (1.914602 - T * (0.004817 + 0.000014 * T)) * Math.sin(Mr)
          + (0.019993 - 0.000101 * T) * Math.sin(2 * Mr)
          + 0.000289 * Math.sin(3 * Mr);
    var omega = (125.04 - 1934.136 * T) * Math.PI / 180;
    var lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(omega);
    return mod(lambda, 360);
  }

  // JD (UTC) when the Sun reaches `target` degrees longitude, searching
  // from an approximate date pair [month, day] in the given year.
  function solarTermJD(year, target, guessMonth, guessDay) {
    var jd = Date.UTC(year, guessMonth - 1, guessDay, 0, 0) / 86400000 + 2440587.5;
    for (var i = 0; i < 9; i++) {
      var lam = sunLongitude(jd);
      var diff = mod(target - lam + 180, 360) - 180;
      jd += diff * 365.2422 / 360.0;
    }
    return jd;
  }

  var TERM_GUESS = {
    315: [2, 4], 345: [3, 6], 15: [4, 5], 45: [5, 6], 75: [6, 6], 105: [7, 7],
    135: [8, 8], 165: [9, 8], 195: [10, 8], 225: [11, 7], 255: [12, 7], 285: [1, 6]
  };

  function lichunJD(year) {
    return solarTermJD(year, 315, 2, 4);
  }

  /* ---------- pillars ---------- */
  function yearPillarFor(sajuYear) {
    var s = mod(sajuYear - 4, 10), b = mod(sajuYear - 4, 12);
    return { stem: s, branch: b };
  }

  function dayCyclicFromYMD(y, m, d) {
    var jdn = Math.floor(Date.UTC(y, m - 1, d) / 86400000) + 2440588;
    return { jdn: jdn, cyclic: mod(jdn + 49, 60) };
  }

  function relation(dmIdx, otherIdx) {
    var dm = STEMS[dmIdx], o = STEMS[otherIdx];
    var same = dm.pol === o.pol;
    if (o.el === dm.el) return { cat: 'Peer', name: same ? 'Companion' : 'Rival' };
    if (GEN[o.el] === dm.el) return { cat: 'Resource', name: same ? 'Direct Resource' : 'Indirect Resource' };
    if (GEN[dm.el] === o.el) return { cat: 'Output', name: same ? 'Direct Output' : 'Indirect Output' };
    if (CTL[dm.el] === o.el) return { cat: 'Wealth', name: same ? 'Direct Wealth' : 'Indirect Wealth' };
    return { cat: 'Influence', name: same ? 'Seven Killings' : 'Direct Officer' };
  }

  function pillarObj(stemIdx, branchIdx) {
    return {
      stem: stemIdx, branch: branchIdx,
      stemH: STEMS[stemIdx].h, stemPy: STEMS[stemIdx].py,
      stemEl: STEMS[stemIdx].el, stemPol: STEMS[stemIdx].pol,
      branchH: BRANCHES[branchIdx].h, branchPy: BRANCHES[branchIdx].py,
      branchAnimal: BRANCHES[branchIdx].animal, branchEl: BRANCHES[branchIdx].el,
      hidden: HIDDEN[branchIdx].map(function (i) { return STEMS[i].py; }),
      hiddenIdx: HIDDEN[branchIdx]
    };
  }

  /* compute(birth): birth = {y, m, d, hour (0-23|null), minute (0-59), tzMin (east of UTC)}
     Returns the full chart object. */
  function compute(birth) {
    var y = birth.y, m = birth.m, d = birth.d;
    var hasTime = birth.hour !== null && birth.hour !== undefined && !isNaN(birth.hour);
    var hour = hasTime ? +birth.hour : null;
    var minute = hasTime ? (+birth.minute || 0) : 0;
    var tzMin = +birth.tzMin || 0;

    // Moment used for solar-term comparison (noon local when time unknown)
    var utcMs = Date.UTC(y, m - 1, d, hasTime ? hour : 12, minute) - tzMin * 60000;
    var jd = utcMs / 86400000 + 2440587.5;
    var lambda = sunLongitude(jd);

    // Month index k: 0 = Tiger month (from Lichun 315°), ... 11 = Ox month
    var k = Math.floor(mod(lambda - 315, 360) / 30); // 0..11
    var monthBranch = (k + 2) % 12;

    // Saju year changes at Lichun
    var lc = lichunJD(y);
    var sajuYear = jd < lc ? y - 1 : y;
    var yp = yearPillarFor(sajuYear);
    var monthStem = (yp.stem * 2 + 2 + k) % 10;

    // Day pillar (day starts at 23:00 in traditional reckoning)
    var dc = dayCyclicFromYMD(y, m, d);
    if (hasTime && hour >= 23) dc = { jdn: dc.jdn + 1, cyclic: mod(dc.cyclic + 1, 60) };
    var dayStem = dc.cyclic % 10, dayBranch = dc.cyclic % 12;

    // Hour pillar
    var hourStem = null, hourBranch = null;
    if (hasTime) {
      hourBranch = Math.floor(mod(hour + 1, 24) / 2);
      hourStem = (dayStem * 2 + hourBranch) % 10;
    }

    var pillars = {
      year: pillarObj(yp.stem, yp.branch),
      month: pillarObj(monthStem, monthBranch),
      day: pillarObj(dayStem, dayBranch),
      hour: hourStem !== null ? pillarObj(hourStem, hourBranch) : null
    };

    // Ten-god relations of each visible stem to the Day Master
    var dm = dayStem;
    pillars.year.tenGod = relation(dm, yp.stem);
    pillars.month.tenGod = relation(dm, monthStem);
    pillars.day.tenGod = { cat: 'Self', name: 'Day Master' };
    if (pillars.hour) pillars.hour.tenGod = relation(dm, hourStem);

    // Five-element tally: each visible character counts 1
    var counts = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
    ['year', 'month', 'day', 'hour'].forEach(function (key) {
      var p = pillars[key];
      if (!p) return;
      counts[p.stemEl] += 1;
      counts[p.branchEl] += 1;
    });
    var total = 0;
    ELEMENTS.forEach(function (e) { total += counts[e]; });
    var percents = {};
    ELEMENTS.forEach(function (e) { percents[e] = total ? Math.round(counts[e] / total * 100) : 0; });

    var dominant = ELEMENTS[0], weakest = ELEMENTS[0];
    ELEMENTS.forEach(function (e) {
      if (counts[e] > counts[dominant]) dominant = e;
      if (counts[e] < counts[weakest]) weakest = e;
    });

    var dmEl = STEMS[dm].el;
    var missing = ELEMENTS.filter(function (e) { return counts[e] === 0; });

    // 2027: Ding Wei (Fire Goat) — year stem index 3
    var y2027 = relation(dm, 3);

    // Natal profile interactions
    var chart = {
      input: { y: y, m: m, d: d, hour: hour, minute: minute, tzMin: tzMin, hasTime: hasTime },
      sajuYear: sajuYear,
      pillars: pillars,
      dm: dm,
      dmEl: dmEl,
      dmPol: STEMS[dm].pol,
      counts: counts,
      percents: percents,
      total: total,
      dominant: dominant,
      weakest: weakest,
      missing: missing,
      elements: {
        supportive: SUP[dmEl],   // Resource element — feeds the Day Master
        expression: GEN[dmEl],   // Output element — what the Day Master makes
        wealth: CTL[dmEl],       // Wealth element — what the Day Master controls
        influence: INF[dmEl]     // Influence element — what controls the Day Master
      },
      y2027: {
        stem: 3, branch: 7,
        relation: y2027,
        branchEl: BRANCHES[7].el,
        branchRelationEl: branchRelationToDM(dmEl, BRANCHES[7].el)
      }
    };
    chart.today = todayReading(chart, new Date());
    return chart;
  }

  // Relationship label of an arbitrary element to the Day Master element
  function branchRelationToDM(dmEl, el) {
    if (el === dmEl) return 'Peer';
    if (GEN[el] === dmEl) return 'Resource';
    if (GEN[dmEl] === el) return 'Output';
    if (CTL[dmEl] === el) return 'Wealth';
    return 'Influence';
  }

  /* ---------- today's reading ---------- */
  function todayPillar(date) {
    var dc = dayCyclicFromYMD(date.getFullYear(), date.getMonth() + 1, date.getDate());
    return { stem: dc.cyclic % 10, branch: dc.cyclic % 12 };
  }

  function hash01(n) {
    var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function todayReading(chart, date) {
    var t = todayPillar(date);
    var rel = relation(chart.dm, t.stem);
    var tStemEl = STEMS[t.stem].el, tBranchEl = BRANCHES[t.branch].el;
    var seed = chart.pillars.day.stem * 131 + chart.pillars.day.branch * 17 +
               chart.pillars.month.stem * 29 + chart.pillars.month.branch * 7;

    // Pick today's lucky element by scoring need + today's affinity
    var need = {}, maxC = 0;
    ELEMENTS.forEach(function (e) { if (chart.counts[e] > maxC) maxC = chart.counts[e]; });
    var best = ELEMENTS[0], bestScore = -1e9;
    ELEMENTS.forEach(function (e, i) {
      var n = maxC - chart.counts[e] + 1;
      var aff = 0;
      if (e === chart.elements.supportive) aff += 1.6;
      if (e === chart.weakest) aff += 0.8;
      if (e === tStemEl) aff += 0.9;
      if (e === tBranchEl) aff += 0.5;
      if (e === chart.dominant && maxC >= 3) aff -= 0.7;
      var s = n + aff - i * 0.001;
      if (s > bestScore) { bestScore = s; best = e; }
    });

    // Alignment score
    var base = { Resource: 82, Output: 78, Companion: 76, Wealth: 71, Influence: 65, Peer: 76 }[rel.cat] || 70;
    var samePol = STEMS[chart.dm].pol === STEMS[t.stem].pol;
    var score = base + (samePol ? 4 : 0)
      + (tStemEl === chart.elements.supportive ? 6 : 0)
      + (tStemEl === chart.weakest ? 4 : 0)
      - (tStemEl === chart.dominant && maxC >= 3 ? 5 : 0)
      + Math.round(hash01(seed + date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate()) * 6) - 3;
    score = clamp(Math.round(score), 41, 96);
    var label = score >= 80 ? 'Favorable' : score >= 66 ? 'Steady' : 'Tread lightly';

    return {
      date: date,
      pillar: t,
      pillarObj: pillarObj(t.stem, t.branch),
      relation: rel,
      score: score,
      label: label,
      luckyElement: best,
      reason: buildTodayReason(chart, t, rel, best)
    };
  }

  function buildTodayReason(chart, t, rel, luckyEl) {
    var td = BRANCHES[t.branch].animal, te = STEMS[t.stem].el;
    return "Today is a " + td + " day (" + STEMS[t.stem].py + " " + STEMS[t.stem].h +
      ", " + te + "), which meets your " + chart.dmEl + " Day Master as " + rel.name +
      ". Your chart leans on " + luckyEl + " to find its balance today.";
  }

  /* ---------- 2027 month-by-month timeline ---------- */
  var MONTH_BOUNDS_2027 = [
    // [target longitude, year of occurrence, guessMonth, guessDay]
    [315, 2027, 2, 4], [345, 2027, 3, 6], [15, 2027, 4, 5], [45, 2027, 5, 6],
    [75, 2027, 6, 6], [105, 2027, 7, 7], [135, 2027, 8, 8], [165, 2027, 9, 8],
    [195, 2027, 10, 8], [225, 2027, 11, 8], [255, 2027, 12, 7], [285, 2028, 1, 6],
    [315, 2028, 2, 4]
  ];

  function monthTimeline2027(tzMin) {
    var yp = yearPillarFor(2027);
    var jds = MONTH_BOUNDS_2027.map(function (b) { return solarTermJD(b[1], b[0], b[2], b[3]); });
    var out = [];
    for (var i = 0; i < 12; i++) {
      var k = i; // 0 = Tiger month
      var stem = (yp.stem * 2 + 2 + k) % 10;
      var branch = (k + 2) % 12;
      var start = new Date((jds[i] - 2440587.5) * 86400000 + tzMin * 60000);
      var end = new Date((jds[i + 1] - 2440587.5) * 86400000 + tzMin * 60000 - 60000);
      out.push({
        index: i, k: k,
        stem: stem, branch: branch,
        pillar: pillarObj(stem, branch),
        start: start, end: end
      });
    }
    return out;
  }

  /* ---------- decade roadmap ---------- */
  function yearPillars(fromYear, count) {
    var out = [];
    for (var i = 0; i < count; i++) {
      var yr = fromYear + i;
      var yp = yearPillarFor(yr);
      out.push({ year: yr, stem: yp.stem, branch: yp.branch, pillar: pillarObj(yp.stem, yp.branch) });
    }
    return out;
  }

  root.SajuEngine = {
    STEMS: STEMS,
    BRANCHES: BRANCHES,
    HIDDEN: HIDDEN,
    ELEMENTS: ELEMENTS,
    GEN: GEN, CTL: CTL, SUP: SUP, INF: INF,
    sunLongitude: sunLongitude,
    solarTermJD: solarTermJD,
    lichunJD: lichunJD,
    dayCyclicFromYMD: dayCyclicFromYMD,
    yearPillarFor: yearPillarFor,
    relation: relation,
    pillarObj: pillarObj,
    compute: compute,
    todayPillar: todayPillar,
    todayReading: todayReading,
    monthTimeline2027: monthTimeline2027,
    yearPillars: yearPillars,
    branchRelationToDM: branchRelationToDM,
    hash01: hash01
  };
})(typeof window !== 'undefined' ? window : globalThis);
