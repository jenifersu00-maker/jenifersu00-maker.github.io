/* ============================================================
   별담 — 무료 리포트 렌더링
   ============================================================ */
(function () {
  'use strict';

  var S = window.StarContent;
  var A = window.StarAstro;
  var STORE_KEY = 'byeoldam.profile.v1';
  var MEMBER_KEY = 'byeoldam.membership.v1';
  var lastState = null;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- 저장 ---------- */
  function loadProfile() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function saveProfile(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) {}
  }

  function isMember() {
    try {
      var m = JSON.parse(localStorage.getItem(MEMBER_KEY) || 'null');
      return !!(m && m.status === 'active');
    } catch (e) { return false; }
  }

  /* ---------- 렌더 ---------- */
  function sunOf(r) { return A.SIGNS[r.sun]; }
  function moonOf(r) { return A.SIGNS[r.moon]; }
  function ascOf(r) { return r.asc === null ? null : A.SIGNS[r.asc]; }

  function renderChart(r) {
    var sun = sunOf(r), moon = moonOf(r), asc = ascOf(r);
    var el = r.elements;
    var maxEl = 3; // 태양·달·상승 세 별자리 기준
    var elNames = [['fire', '불'], ['earth', '흙'], ['air', '바람'], ['water', '물']];

    var bars = elNames.map(function (pair) {
      var v = el[pair[0]];
      var pct = Math.round((v / maxEl) * 100);
      return '<div class="mb"><span>' + pair[1] + '</span>' +
        '<span class="track"><i class="fill" style="width:' + (v ? Math.max(pct, 12) : 0) + '%"></i></span>' +
        '<span class="num">' + v + '</span></div>';
    }).join('');

    return '<div class="cc-title">Three signs</div>' +
      '<div class="sign-line"><div class="sl-l">태양 · 지금의 나</div>' +
      '<div class="sl-v">' + sun.glyph + ' ' + sun.ko + '<em>' + sun.en + '</em></div></div>' +
      '<div class="sign-line"><div class="sl-l">달 · 마음의 결</div>' +
      '<div class="sl-v">' + moon.glyph + ' ' + moon.ko + '<em>' + moon.en + '</em></div></div>' +
      '<div class="sign-line"><div class="sl-l">상승 · 사람들 앞에서의 나</div>' +
      (asc ? '<div class="sl-v">' + asc.glyph + ' ' + asc.ko + '<em>' + asc.en + '</em></div>'
           : '<div class="sl-v" style="font-size:14px;color:var(--muted)">시각을 몰라 계산하지 않았어요</div>') +
      '</div>' +
      '<div class="sign-line"><div class="sl-l">생애 숫자 · 띠</div>' +
      '<div class="sl-v">' + r.lifePath + '<em style="margin-left:8px;">' + (S.LIFEPATH[r.lifePath] ? S.LIFEPATH[r.lifePath].title : '') + '</em></div>' +
      '<div class="sl-l" style="margin-top:2px;">' + r.date.y + '년 ' + r.animal + '띠</div></div>' +
      '<div class="mini-bars">' + bars + '</div>' +
      '<p class="tiny" style="margin-top:12px;">세 별자리와 생애 숫자로 계산한 원소의 균형입니다.</p>';
  }

  function luckyDay(n) { return WEEKDAYS[(n + 2) % 7]; }

  function renderMain(r, name) {
    var sun = sunOf(r), moon = moonOf(r), asc = ascOf(r);
    var sunC = S.SUN[r.sun];
    var elKey = dominantElement(r.elements);
    var elC = S.ELEMENT[elKey];
    var lp = S.LIFEPATH[r.lifePath] || S.LIFEPATH[1];
    var scarcity = scarceElement(r.elements);

    var strengths = sunC.strengths.map(function (s) { return '<span class="tag">' + s + '</span>'; }).join('');
    var cautions = sunC.cautions.map(function (s) { return '<li>' + s + '</li>'; }).join('');

    var html = '';

    /* 01 지금의 나 */
    html += '<section><div class="sec-title"><span class="n">01</span><h3>지금의 나</h3>' +
      '<span class="tag">' + sun.ko + ' · ' + sunC.keyword + '</span></div>' +
      '<div class="pull">' + sunC.line + '</div>' +
      '<p>' + sunC.portrait[0] + '</p>' +
      '<p>' + sunC.portrait[1] + '</p>' +
      '<div class="tag-row">' + strengths + '</div>' +
      '</section>';

    /* 02 조심할 결 */
    html += '<section><div class="sec-title"><span class="n">02</span><h3>조심하면 좋은 결</h3></div>' +
      '<p>' + sunC.keyword + '의 힘은 분명하지만, 같은 성질이 지나치면 발목을 잡습니다. 아래 세 가지는 나쁜 습관이 아니라, 강점이 과해질 때 나타나는 모습이에요.</p>' +
      '<ul class="small" style="margin:0;padding-left:20px;line-height:2;color:var(--ink-2);">' + cautions + '</ul>' +
      '</section>';

    /* 03 일과 돈 */
    html += '<section><div class="sec-title"><span class="n">03</span><h3>일과 돈</h3></div>' +
      '<div class="pair">' +
      '<div class="mini-card"><h4>일하는 방식</h4><p>' + sunC.work + '</p></div>' +
      '<div class="mini-card"><h4>돈을 다루는 방식</h4><p>' + sunC.money + '</p></div>' +
      '</div></section>';

    /* 04 사랑과 관계 */
    html += '<section><div class="sec-title"><span class="n">04</span><h3>사랑과 관계</h3></div>' +
      '<p>' + sunC.love + '</p>' +
      '<div class="mini-card" style="margin-top:6px;"><h4>마음이 움직이는 방식</h4>' +
      '<p>' + S.MOON[r.moon] + '</p></div>' +
      (asc ? '<div class="mini-card" style="margin-top:12px;"><h4>처음 만난 사람이 보는 나</h4><p>' + S.ASC[r.asc] + '</p></div>' : '') +
      '</section>';

    /* 05 몸과 생활 리듬 */
    html += '<section><div class="sec-title"><span class="n">05</span><h3>몸과 생활 리듬</h3></div>' +
      '<p>' + sunC.rhythm + '</p>' +
      '<p class="small" style="margin-top:-4px;">' + S.MODALITY[sun.mode].name + '의 양식 · ' + S.MODALITY[sun.mode].text + '</p>' +
      '</section>';

    /* 06 원소 */
    html += '<section><div class="sec-title"><span class="n">06</span><h3>원소의 균형</h3>' +
      '<span class="tag">' + elC.line + '</span></div>' +
      '<p>' + elC.text + '</p>' +
      (scarcity ? '<p class="small">' + scarcity + '</p>' : '') +
      '<div class="mini-card" style="margin-top:6px;"><h4>생애 숫자 ' + r.lifePath + ' · ' + lp.title + '</h4><p>' + lp.text + '</p></div>' +
      '<p class="small" style="margin-top:12px;">' + r.date.y + '년 ' + r.animal + '띠 · ' + (S.ANIMAL[r.animal] || '') + '</p>' +
      '</section>';

    /* 07 행운 */
    html += '<section><div class="sec-title"><span class="n">07</span><h3>행운의 노트</h3></div>' +
      '<div class="lucky-grid">' +
      '<div class="lucky"><div class="lk">행운의 색</div><div class="lv">' + sunC.lucky.color + '</div></div>' +
      '<div class="lucky"><div class="lk">행운의 숫자</div><div class="lv">' + sunC.lucky.number + '</div></div>' +
      '<div class="lucky"><div class="lk">행운의 장소</div><div class="lv">' + sunC.lucky.place + '</div></div>' +
      '<div class="lucky"><div class="lk">행운의 요일</div><div class="lv">' + luckyDay(sunC.lucky.number) + '</div></div>' +
      '</div></section>';

    /* 잠금 — 구독 전용 */
    var yearText = '<p>2026년, 목성은 ' + A.SIGNS[r.jupiter].ko + '에, 토성은 ' + A.SIGNS[r.saturn].ko + '에 머뭅니다. ' +
      '당신의 태양 별자리 기준으로 목성은 ' + r.jupiterHouse + '번째 자리, 토성은 ' + r.saturnHouse + '번째 자리예요.</p>' +
      '<p><b>넓어지는 곳</b> — ' + S.JUPITER[r.jupiterHouse] + '</p>' +
      '<p><b>단단해지는 곳</b> — ' + S.SATURN[r.saturnHouse] + '</p>';

    var deepMoon = '<p>' + moon.ko + '의 달은 ' + S.MOON[r.moon] + '</p>' +
      '<p>이 조합에 태양의 ' + sun.ko + ' 성향이 더해지면, 기분이 상했을 때 겉으로는 ' +
      (sun.el === 'water' ? '조용히 가라앉는 쪽으로' : sun.el === 'fire' ? '바로 말로 나가는 쪽으로' : sun.el === 'air' ? '말로 정리하는 쪽으로' : '혼자 정리하는 쪽으로') +
      ' 나타납니다. 상대가 알아차리기 어려운 방식이라는 점을 기억해 두면 관계가 한결 수월해져요.</p>';

    html += '<section><div class="sec-title"><span class="n">08</span><h3>올해의 흐름과 매일의 편지</h3>' +
      '<span class="tag">' + (isMember() ? '멤버십 회원' : '멤버십 전용') + '</span></div>';

    var inner = '<h4 style="font-family:var(--sans);font-size:16px;color:var(--navy);margin:0 0 8px;">올해의 흐름</h4>' + yearText +
      '<h4 style="font-family:var(--sans);font-size:16px;color:var(--navy);margin:24px 0 8px;">달이 보내는 신호</h4>' + deepMoon +
      '<h4 style="font-family:var(--sans);font-size:16px;color:var(--navy);margin:24px 0 8px;">매일 아침 도착하는 것</h4>' +
      '<p>오늘의 운세 다섯 가지 점수, 행운의 시간과 피할 시간, 오늘의 작은 미션, 그리고 한 주를 정리하는 편지까지 매일 보내 드립니다.</p>' +
      '<p style="margin-top:14px;"><a class="btn ghost" href="today.html" style="padding:11px 20px;font-size:14.5px;">오늘의 운세 열기</a></p>';

    if (isMember()) {
      html += '<div>' + inner + '</div></section>';
    } else {
      html += '<div class="locked"><div class="locked-body">' + inner + '</div>' +
        '<div class="lock-card">' +
        '<div class="lk-k">Membership</div>' +
        '<h4>여기서부터는 멤버십입니다</h4>' +
        '<p>올해의 흐름과 매일의 운세, 궁합까지 월 4,900원으로 이어서 보실 수 있어요. 첫 달은 무료입니다.</p>' +
        '<button class="btn gold block" type="button" data-open-checkout>구독하고 이어 보기</button>' +
        '</div></div>';
    }
    html += '</section>';

    return html;
  }

  /* 원소 우세 */
  function dominantElement(el) {
    var order = ['fire', 'earth', 'air', 'water'];
    var best = order[0];
    order.forEach(function (k) { if (el[k] > el[best]) best = k; });
    return best;
  }
  /* 빠진 원소 (상승을 모르면 2개만 세므로 0인 원소는 언급하지 않음) */
  function scarceElement(el) {
    var map = { fire: '불', earth: '흙', air: '바람', water: '물' };
    var missing = Object.keys(map).filter(function (k) { return el[k] === 0; });
    if (missing.length === 0 || missing.length >= 3) return null;
    var fill = {
      fire: '하고 싶은 일을 오늘 하나 시작해 볼 때',
      earth: '할 일을 종이에 적고 날짜를 넣을 때',
      air: '생각을 누군가에게 말로 설명할 때',
      water: '하루에 한 번 내 기분을 글로 적을 때'
    };
    var names = missing.map(function (k) { return map[k]; }).join('·');
    var body = missing.map(function (k) { return map[k] + '은 ' + fill[k] + ' 채워집니다.'; }).join(' ');
    return '조금 아쉬운 원소는 ' + names + '이에요. ' + body;
  }

  /* ---------- 화면 ---------- */
  function paint(r, profile) {
    var sun = sunOf(r);
    var name = (profile.name || '').trim();
    var who = (name ? esc(name) + ' 님' : '나') + '의 <span>세 개의 별</span>';
    var stamp = r.date.y + '.' + pad(r.date.m) + '.' + pad(r.date.d) +
      (r.timeUnknown ? ' · 시각 모름' : ' · ' + pad(r.time.h) + ':' + pad(r.time.mi)) +
      '<br>' + esc(r.place.name) + ' 기준 · 태양 ' + sun.ko;

    var reportEl = $('#report');
    if (!reportEl) return;
    $('#report-who').innerHTML = who;
    $('#report-stamp').innerHTML = stamp;
    $('#chart-card').innerHTML = renderChart(r);
    $('#report-main').innerHTML = renderMain(r, name);
    reportEl.classList.remove('is-empty');
    bindCheckoutButtons(reportEl);
    lastState = { r: r, profile: profile };
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  /* ---------- 폼 ---------- */
  function bindForm() {
    var form = $('#birth-form');
    if (!form) return;
    var unknown = $('#f-unknown');
    var timeInput = $('#f-time');

    if (unknown) {
      unknown.addEventListener('change', function () {
        timeInput.disabled = unknown.checked;
        if (unknown.checked) timeInput.value = '';
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var date = $('#f-date').value;
      var agree = $('#f-agree').checked;
      if (!date) { toast('생년월일을 먼저 넣어 주세요.'); $('#f-date').focus(); return; }
      if (!agree) { toast('리포트 저장을 위한 동의가 필요해요.'); return; }

      var profile = {
        name: $('#f-name').value.trim(),
        date: date,
        time: timeInput.disabled ? '' : timeInput.value,
        timeUnknown: timeInput.disabled || !timeInput.value,
        place: $('#f-place').value
      };

      var r = A.compute(profile);
      if (!r) { toast('날짜를 다시 확인해 주세요.'); return; }

      var year = r.date.y;
      if (year < 1930 || year > 2026) { toast('1930년부터 2026년 사이 생년월일을 넣어 주세요.'); return; }

      saveProfile(profile);
      paint(r, profile);

      // 결과로 부드럽게 이동
      var top = $('#report').getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: top, behavior: 'smooth' });
      if (window.ByeoldamTrack) window.ByeoldamTrack('report_view');
    });
  }

  /* ---------- 토스트 ---------- */
  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }

  window.ByeoldamToast = toast;

  /* 체크아웃 버튼 연결 (리포트가 다시 그려질 때마다) */
  function bindCheckoutButtons(root) {
    $$('[data-open-checkout]', root || document).forEach(function (b) {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', function () {
        if (window.ByeoldamCheckout) window.ByeoldamCheckout.open();
      });
    });
  }

  /* ---------- 시작 ---------- */
  function init() {
    bindForm();
    bindCheckoutButtons(document);

    var saved = loadProfile();
    if (saved && saved.date) {
      var r = A.compute(saved);
      if (r) {
        // 저장된 값 복원
        $('#f-name').value = saved.name || '';
        $('#f-date').value = saved.date;
        if (saved.time) { $('#f-time').value = saved.time; }
        if (saved.timeUnknown) { $('#f-unknown').checked = true; $('#f-time').disabled = true; }
        $('#f-place').value = saved.place || 'seoul';
        if (!$('#f-agree').checked) $('#f-agree').checked = true;
        paint(r, saved);
      }
    }

    // 해시로 들어오면 결과로 이동
    if (location.hash === '#report' && !$('#report').classList.contains('is-empty')) {
      var top = $('#report').getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: top });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.ByeoldamOnSubscribe = function () {
    if (lastState) paint(lastState.r, lastState.profile);
  };

  window.ByeoldamReport = { toast: toast, dominantElement: dominantElement };
})();
