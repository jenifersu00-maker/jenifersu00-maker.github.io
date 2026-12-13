/* ============================================================
   별담 — 구독자 화면: 오늘 · 이번 주 · 이번 달 · 궁합 · 알림
   ============================================================ */
(function () {
  'use strict';

  var S = window.StarContent;
  var A = window.StarAstro;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var PROFILE_KEY = 'byeoldam.profile.v1';
  var ALERT_KEY = 'byeoldam.alerts.v1';
  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  function readProfile() {
    try { var raw = localStorage.getItem(PROFILE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function readAlerts() {
    try {
      var raw = localStorage.getItem(ALERT_KEY);
      return raw ? JSON.parse(raw) : { morning: true, lucky: true, weekly: true, monthly: false };
    } catch (e) { return { morning: true, lucky: true, weekly: true, monthly: false }; }
  }
  function writeAlerts(v) { try { localStorage.setItem(ALERT_KEY, JSON.stringify(v)); } catch (e) {} }

  function pad(n) { return String(n).padStart(2, '0'); }
  function dateKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function profileKey(p) { return (p.date || '') + '|' + (p.time || '') + '|' + (p.place || 'seoul'); }

  /* ---------- 오늘의 데이터 ---------- */
  function scoresFor(key, d) {
    var rnd = S.rng(S.hash(key + '|' + dateKey(d)));
    var areas = ['day', 'money', 'relation', 'body', 'mind'];
    var out = {};
    areas.forEach(function (a) { out[a] = 62 + Math.round(Math.pow(rnd(), 0.72) * 34); });
    // 하루의 흐름이 한 방향으로 쏠리지 않게 한 영역은 살짝 끌어올린다
    var boost = areas[Math.floor(rnd() * areas.length)];
    out[boost] = Math.min(97, out[boost] + 3);
    return out;
  }

  function tone(score) { return score >= 78 ? 'high' : score >= 66 ? 'mid' : 'low'; }

  function timesFor(key, d) {
    var rnd = S.rng(S.hash('t|' + key + '|' + dateKey(d)));
    var lucky = 7 + Math.floor(rnd() * 12);          // 07~18시 시작
    var caution = 8 + Math.floor(rnd() * 12);
    if (caution === lucky) caution = (caution + 3) % 14 + 7;
    return {
      lucky: [lucky, lucky + 2],
      caution: [caution, caution + 2]
    };
  }

  function fmtHour(h) { return pad(h % 24) + ':00'; }

  function lineFor(r, key, d) {
    var el = A.SIGNS[r.sun].el;
    var pool = S.DAY_LINES[el];
    var rnd = S.rng(S.hash('l|' + key + '|' + dateKey(d)));
    return S.pick(pool, rnd());
  }

  function missionFor(key, d) {
    var rnd = S.rng(S.hash('m|' + key + '|' + dateKey(d)));
    return S.pick(S.MISSIONS, rnd());
  }

  function scoreBlock(scores) {
    var labels = [['day', '일'], ['money', '돈'], ['relation', '관계'], ['body', '몸'], ['mind', '마음']];
    return labels.map(function (p) {
      var v = scores[p[0]];
      return '<div class="score"><div class="sv">' + v + '</div><div class="sl">' + p[1] + '</div>' +
        '<div class="bar"><i style="width:' + v + '%"></i></div></div>';
    }).join('');
  }

  function areaBlocks(scores) {
    var map = [['day', '일', '하는 일'], ['money', '돈', '쓰고 버는 일'], ['relation', '관계', '사람 사이'], ['body', '몸', '컨디션'], ['mind', '마음', '기분']];
    return map.map(function (m) {
      var v = scores[m[0]];
      return '<div class="area-item"><div class="al">' + m[1] + '<small>' + m[2] + '</small></div>' +
        '<p>' + S.AREA_TEXT[m[0]][tone(v)] + '</p></div>';
    }).join('');
  }

  function weekStrip(key, today) {
    var dow = today.getDay();
    var monday = new Date(today.getTime());
    monday.setDate(today.getDate() - ((dow + 6) % 7));
    var cells = '';
    for (var i = 0; i < 7; i++) {
      var d = new Date(monday.getTime());
      d.setDate(monday.getDate() + i);
      var s = scoresFor(key, d);
      var avg = Math.round((s.day + s.money + s.relation + s.body + s.mind) / 5);
      var isToday = dateKey(d) === dateKey(today);
      cells += '<div class="wd' + (isToday ? ' today' : '') + '">' +
        '<div class="dn">' + WEEKDAYS[d.getDay()] + '</div>' +
        '<div class="dv">' + avg + '</div>' +
        '<div class="dd">' + (d.getMonth() + 1) + '/' + d.getDate() + '</div></div>';
    }
    return cells;
  }

  function bestWorst(key, today) {
    var dow = today.getDay();
    var monday = new Date(today.getTime());
    monday.setDate(today.getDate() - ((dow + 6) % 7));
    var best = { avg: -1 }, worst = { avg: 200 };
    for (var i = 0; i < 7; i++) {
      var d = new Date(monday.getTime());
      d.setDate(monday.getDate() + i);
      var s = scoresFor(key, d);
      var avg = Math.round((s.day + s.money + s.relation + s.body + s.mind) / 5);
      if (avg > best.avg) best = { avg: avg, d: d };
      if (avg < worst.avg) worst = { avg: avg, d: d };
    }
    return { best: best, worst: worst };
  }

  /* ---------- 궁합 ---------- */
  var COMPAT_PAIR_TEXT = S.COMPAT;

  function compatFor(r, other) {
    var a = r.sun, b = other.sun;
    var ea = A.SIGNS[a].el, eb = A.SIGNS[b].el;
    var key = [ea, eb].sort(function (x, y) {
      var o = ['fire', 'earth', 'air', 'water'];
      return o.indexOf(x) - o.indexOf(y);
    }).join('-');
    var base = COMPAT_PAIR_TEXT[key] || COMPAT_PAIR_TEXT[ea + '-' + ea];
    var rnd = S.rng(S.hash('c|' + profileKey(r) + '|' + other.sun + '|' + other.moon));
    var jitter = Math.round((rnd() - 0.5) * 8);
    var score = Math.max(55, Math.min(96, base.score + jitter));
    return { score: score, title: base.title, text: base.text, ea: ea, eb: eb, a: a, b: b };
  }

  var COMPAT_TIP = {
    fire: '불의 기운에게는 결론을 빨리 말해 주세요. 돌려 말하면 조급해져요.',
    earth: '흙의 기운에게는 약속과 시간을 지키는 것이 가장 큰 애정 표현이에요.',
    air: '바람의 기운에게는 대화를 끊지 않는 것이 중요해요. 말이 통하면 마음도 열려요.',
    water: '물의 기운에게는 설명보다 공감이 먼저예요. "그럴 수 있겠다" 한마디면 충분합니다.'
  };

  /* ---------- 렌더 ---------- */
  function greeting() {
    var h = new Date().getHours();
    if (h < 6) return '늦은 시간이네요';
    if (h < 11) return '좋은 아침이에요';
    if (h < 17) return '오늘 하루도';
    if (h < 22) return '수고 많으셨어요';
    return '오늘 마무리';
  }

  function render() {
    var app = $('#today-app');
    var profile = readProfile();
    var now = new Date();

    if (!profile) {
      app.innerHTML = '<div class="wrap" style="padding:56px 0 70px;"><div class="narrow" style="width:auto;">' +
        '<div class="kicker">시작하기</div>' +
        '<h1 style="font-size:34px;color:var(--navy);margin:12px 0 10px;">먼저 생년월일을 알려 주세요</h1>' +
        '<p class="lede">태어난 날짜와 시각을 넣으면 오늘의 운세와 이번 주 흐름이 바로 열립니다.</p>' +
        '<a class="btn" href="index.html#start" style="margin-top:10px;">내 별 찾기</a>' +
        '</div></div>';
      return;
    }

    var r = A.compute(profile);
    if (!r) { app.innerHTML = '<div class="wrap" style="padding:60px 0;"><p>생년월일을 다시 넣어 주세요.</p></div>'; return; }

    var key = profileKey(profile);
    var scores = scoresFor(key, now);
    var times = timesFor(key, now);
    var line = lineFor(r, key, now);
    var member = window.ByeoldamCheckout && window.ByeoldamCheckout.isActive();
    var sun = A.SIGNS[r.sun];

    var dateLabel = now.getFullYear() + '년 ' + (now.getMonth() + 1) + '월 ' + now.getDate() + '일 ' +
      ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'][now.getDay()];

    var head = '<section class="sub-head"><div class="wrap">' +
      '<div class="date">' + dateLabel + ' · ' + sun.glyph + ' ' + sun.ko + '</div>' +
      '<h1>' + (profile.name ? greeting() + ', ' + esc(profile.name) + ' 님' : '오늘의 문장') + '</h1>' +
      '</div></section>';

    var todayPanel =
      '<div class="score-row">' + scoreBlock(scores) + '</div>' +
      '<p class="today-line">' + line + '</p>' +
      '<p class="small">오늘의 미션 · ' + missionFor(key, now) + '</p>' +
      '<div class="area-list">' + areaBlocks(scores) + '</div>' +
      '<div class="time-grid">' +
      '<div class="time-card"><div class="tk">행운의 시간</div><div class="tv">' + fmtHour(times.lucky[0]) + ' – ' + fmtHour(times.lucky[1]) + '</div>' +
      '<p>이 시간에 미뤄 둔 연락이나 결정을 해 보세요. 하루 중 흐름이 가장 부드러운 구간이에요.</p></div>' +
      '<div class="time-card"><div class="tk">조심할 시간</div><div class="tv">' + fmtHour(times.caution[0]) + ' – ' + fmtHour(times.caution[1]) + '</div>' +
      '<p>중요한 대화나 큰 지출은 이 시간을 피하세요. 판단이 급해지기 쉬워요.</p></div>' +
      '</div>' +
      '<div class="week-strip-wrap" style="margin-top:30px;">' +
      '<div class="sec-title"><span class="n">이번 주</span><h3 style="font-size:19px;">요일별 흐름</h3>' +
      '<span class="tag">100점 기준</span></div>' +
      '<div class="week-strip">' + weekStrip(key, now) + '</div>' +
      '</div>';

    /* 주간 */
    var bw = bestWorst(key, now);
    var wr = S.rng(S.hash('w|' + key + '|' + dateKey(now)));
    var weekTheme = S.pick(S.WEEK_THEME, wr());
    var weekDo = S.pick(S.WEEK_DO, wr());
    var weekRest = S.pick(S.WEEK_REST, wr());
    var weekPanel =
      '<h3 style="font-size:26px;color:var(--navy);">이번 주는 ' + weekTheme + '</h3>' +
      '<p class="lede" style="margin-top:10px;">' +
      '가장 좋은 날은 ' + WEEKDAYS[bw.best.d.getDay()] + '요일(' + (bw.best.d.getMonth() + 1) + '/' + bw.best.d.getDate() + ', ' + bw.best.avg + '점), ' +
      '조금 천천히 가면 좋은 날은 ' + WEEKDAYS[bw.worst.d.getDay()] + '요일(' + (bw.worst.d.getMonth() + 1) + '/' + bw.worst.d.getDate() + ', ' + bw.worst.avg + '점)이에요.</p>' +
      '<div class="pair" style="margin-top:18px;">' +
      '<div class="mini-card"><h4>이번 주에 하면 좋은 것</h4><p>' + weekDo + '.</p></div>' +
      '<div class="mini-card"><h4>조금 미루면 좋은 것</h4><p>' + weekRest + '.</p></div>' +
      '</div>' +
      '<div class="week-strip" style="margin-top:18px;">' + weekStrip(key, now) + '</div>';

    /* 월간 */
    var monthTheme = S.MONTH_THEME[((now.getMonth() + r.sun) % 12) + 1];
    var monthPanel =
      '<h3 style="font-size:26px;color:var(--navy);">' + (now.getMonth() + 1) + '월은 ' + monthTheme.title + '</h3>' +
      '<p class="lede" style="margin-top:10px;">' + monthTheme.text + '</p>' +
      '<div class="area-list" style="margin-top:18px;">' +
      S.MONTH_WEEKS.map(function (w) {
        return '<div class="area-item"><div class="al">' + w.label + '<small>' + w.hint + '</small></div><p>' + w.text + '</p></div>';
      }).join('') +
      '</div>' +
      '<div class="mini-card" style="margin-top:16px;"><h4>이번 달의 한 줄</h4><p>' +
      S.JUPITER[r.jupiterHouse] + '</p></div>';

    /* 궁합 */
    var compatPanel =
      '<h3 style="font-size:26px;color:var(--navy);">누구와의 궁합이 궁금하세요?</h3>' +
      '<p class="small" style="margin-top:8px;">가족, 연인, 동료의 생년월일을 넣어 보세요. 별자리 조합으로 관계의 결을 읽어 드립니다.</p>' +
      '<form class="compat-form" id="compat-form" style="margin-top:18px;">' +
      '<div class="field"><label for="c-name">이름 <span class="opt">선택</span></label>' +
      '<input type="text" id="c-name" maxlength="20" placeholder="상대 이름"></div>' +
      '<div class="field"><label for="c-date">상대 생년월일</label>' +
      '<input type="date" id="c-date" min="1930-01-01" max="2026-12-31" required></div>' +
      '<button class="btn" type="submit">궁합 보기</button>' +
      '</form>' +
      '<div id="compat-result" class="compat-result"></div>';

    /* 알림 */
    var alerts = readAlerts();
    var alertPanel =
      '<h3 style="font-size:26px;color:var(--navy);">알림 설정</h3>' +
      '<p class="small" style="margin-top:8px;">받고 싶은 알림만 켜 두세요. 정식 오픈 후 앱 알림과 카카오 알림톡으로 보내 드립니다.</p>' +
      '<div class="alert-card">' +
      alertRow('morning', '매일 아침 운세', '오전 7:30 · 오늘의 한 줄과 점수', alerts.morning) +
      alertRow('lucky', '행운의 시간 알림', '행운의 시간 30분 전에 알려 드려요', alerts.lucky) +
      alertRow('weekly', '주간 리포트', '월요일 오전 · 이번 주 흐름 정리', alerts.weekly) +
      alertRow('monthly', '월간 리포트', '매월 1일 · 이번 달의 주제', alerts.monthly) +
      '</div>' +
      '<div class="phone-preview">' +
      '<div class="pp-top"><span>별담</span><span>오늘 07:30</span></div>' +
      '<div class="pp-body"><b>' + (profile.name ? profile.name + ' 님, ' : '') + '오늘의 문장이 도착했어요</b>' +
      '<p>' + line + '</p></div>' +
      '</div>' +
      '<p class="tiny" style="margin-top:12px;">알림 미리보기입니다. 실제 발송은 정식 오픈 후 시작됩니다.</p>';

    var tabs = [
      ['today', '오늘', todayPanel],
      ['week', '이번 주', weekPanel],
      ['month', '이번 달', monthPanel],
      ['compat', '궁합', compatPanel],
      ['alerts', '알림', alertPanel]
    ];

    var panels = tabs.map(function (t, i) {
      return '<div class="tab-panel' + (i === 0 ? ' on' : '') + '" data-panel="' + t[0] + '">' + t[2] + '</div>';
    }).join('');

    var tabBar = '<div class="tabs">' + tabs.map(function (t, i) {
      return '<button class="tab' + (i === 0 ? ' on' : '') + '" type="button" data-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';

    var body = head + '<section class="wrap" style="padding-bottom:60px;">' + tabBar + panels + '</section>';

    if (!member) {
      body = head + '<section class="wrap" style="padding-bottom:60px;">' +
        '<div class="guest-lock"><div class="blur">' + tabBar + panels + '</div>' +
        '<div class="gl-card">' +
        '<div class="kicker" style="font-size:11px;">Membership</div>' +
        '<h3 style="font-size:22px;color:var(--navy);margin:8px 0 6px;">오늘의 운세는 멤버십 회원에게 열립니다</h3>' +
        '<p class="small" style="margin-bottom:16px;">매일 아침 도착하는 한 줄, 행운의 시간, 주간·월간 리포트와 궁합까지 월 4,900원으로 이용하실 수 있어요. 첫 달은 무료입니다.</p>' +
        '<button class="btn gold block" type="button" data-open-checkout>월 4,900원으로 시작하기</button>' +
        '<a class="btn ghost block" href="index.html#report" style="margin-top:8px;">내 무료 리포트 보기</a>' +
        '</div></div></section>';
    }

    app.innerHTML = body;
    bindTabs();
    bindCompat(r, profile);
    bindAlerts();
    $$('[data-open-checkout]').forEach(function (b) {
      b.addEventListener('click', function () { window.ByeoldamCheckout.open(); });
    });
  }

  function alertRow(id, title, sub, on) {
    return '<div class="alert-row"><div class="ar-l">' + title + '<small>' + sub + '</small></div>' +
      '<label class="switch"><input type="checkbox" data-alert="' + id + '"' + (on ? ' checked' : '') + '>' +
      '<span class="sl"></span></label></div>';
  }

  function bindTabs() {
    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.tab').forEach(function (o) { o.classList.remove('on'); });
        $$('.tab-panel').forEach(function (o) { o.classList.remove('on'); });
        b.classList.add('on');
        var p = $('[data-panel="' + b.dataset.tab + '"]');
        if (p) p.classList.add('on');
      });
    });
  }

  function bindAlerts() {
    var alerts = readAlerts();
    $$('[data-alert]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        alerts[inp.dataset.alert] = inp.checked;
        writeAlerts(alerts);
        if (window.ByeoldamToast) window.ByeoldamToast(inp.checked ? '알림을 켰어요.' : '알림을 껐어요.');
      });
    });
  }

  function bindCompat(r, profile) {
    var form = $('#compat-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var date = $('#c-date').value;
      if (!date) { if (window.ByeoldamToast) window.ByeoldamToast('상대 생년월일을 넣어 주세요.'); return; }
      var other = A.compute({ date: date, timeUnknown: true, place: 'seoul' });
      if (!other) return;
      var c = compatFor(r, other);
      var name = ($('#c-name').value || '').trim();
      var otherSign = A.SIGNS[other.sun];
      var mySign = A.SIGNS[r.sun];

      $('#compat-result').innerHTML =
        '<div class="mini-card" style="padding:24px;">' +
        '<div class="compat-score"><div class="big-score">' + c.score + '</div>' +
        '<div class="meta">' + (name ? esc(name) + ' 님(' + otherSign.ko + ')' : otherSign.ko) + '과 ' +
        mySign.ko + '의 궁합<br><b style="color:var(--navy);font-size:15px;">' + c.title + '</b></div></div>' +
        '<p style="margin-top:16px;font-size:15.5px;line-height:1.85;color:var(--ink-2);">' + c.text + '</p>' +
        '<div class="mini-card" style="background:var(--ivory);border-color:var(--sand-2);margin-top:14px;">' +
        '<h4>이 사람과 이야기할 때</h4><p>' + COMPAT_TIP[c.eb] + '</p></div>' +
        '<p class="tiny" style="margin-top:12px;">' + otherSign.glyph + ' ' + otherSign.ko + ' · ' + otherSign.from + ' ~ ' + otherSign.to +
        ' · 시각을 모르는 기준으로 계산했습니다.</p>' +
        '</div>';
      $('#compat-result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();

  window.ByeoldamOnSubscribe = function () { render(); };
})();
