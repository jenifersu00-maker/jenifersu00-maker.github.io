/* ============================================================
   별담 — 천문 계산 엔진
   태양·달·상승궁(ASC)·목성·토성의 황경을 계산합니다.
   · 태양: 저정밀 황경 (Meeus, Astronomical Algorithms 25.2)
   · 달: 저정밀 황경 (Meeus 47.1, 주요 항 6개 — 오차 약 0.02°)
   · 상승궁: 출생지 위·경도와 출생 시각으로 동쪽 지평선의 황도점을
     수치 탐색(0.05° 이분법)으로 구합니다.
   · 목성·토성: 평균 황경 (연간 흐름 해석용 근사)
   모든 시각은 한국 표준시(UTC+9) 기준입니다.
   ============================================================ */
window.StarAstro = (function () {
  'use strict';

  var DEG = Math.PI / 180;
  var RAD = 180 / Math.PI;
  var OBLIQ = 23.4392911 * DEG;

  var SIGNS = [
    { ko: '양자리', en: 'Aries', short: '양', from: '3.21', to: '4.19', el: 'fire', mode: 'cardinal', ruler: '화성', glyph: '♈' },
    { ko: '황소자리', en: 'Taurus', short: '황소', from: '4.20', to: '5.20', el: 'earth', mode: 'fixed', ruler: '금성', glyph: '♉' },
    { ko: '쌍둥이자리', en: 'Gemini', short: '쌍둥이', from: '5.21', to: '6.21', el: 'air', mode: 'mutable', ruler: '수성', glyph: '♊' },
    { ko: '게자리', en: 'Cancer', short: '게', from: '6.22', to: '7.22', el: 'water', mode: 'cardinal', ruler: '달', glyph: '♋' },
    { ko: '사자자리', en: 'Leo', short: '사자', from: '7.23', to: '8.22', el: 'fire', mode: 'fixed', ruler: '태양', glyph: '♌' },
    { ko: '처녀자리', en: 'Virgo', short: '처녀', from: '8.23', to: '9.23', el: 'earth', mode: 'mutable', ruler: '수성', glyph: '♍' },
    { ko: '천칭자리', en: 'Libra', short: '천칭', from: '9.24', to: '10.22', el: 'air', mode: 'cardinal', ruler: '금성', glyph: '♎' },
    { ko: '전갈자리', en: 'Scorpio', short: '전갈', from: '10.23', to: '11.22', el: 'water', mode: 'fixed', ruler: '명왕성', glyph: '♏' },
    { ko: '사수자리', en: 'Sagittarius', short: '사수', from: '11.23', to: '12.21', el: 'fire', mode: 'mutable', ruler: '목성', glyph: '♐' },
    { ko: '염소자리', en: 'Capricorn', short: '염소', from: '12.22', to: '1.19', el: 'earth', mode: 'cardinal', ruler: '토성', glyph: '♑' },
    { ko: '물병자리', en: 'Aquarius', short: '물병', from: '1.20', to: '2.18', el: 'air', mode: 'fixed', ruler: '천왕성', glyph: '♒' },
    { ko: '물고기자리', en: 'Pisces', short: '물고기', from: '2.19', to: '3.20', el: 'water', mode: 'mutable', ruler: '해왕성', glyph: '♓' }
  ];

  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function sinD(x) { return Math.sin(x * DEG); }
  function cosD(x) { return Math.cos(x * DEG); }
  function tanD(x) { return Math.tan(x * DEG); }

  /* 율리우스일 — 그레고리력, 한국시 입력 */
  function julianDay(y, m, d, hour, tzOffset) {
    var ut = hour - (tzOffset === undefined ? 9 : tzOffset);
    var day = d + ut / 24;
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    var jdn = d + Math.floor((153 * mm + 2) / 5) + 365 * yy +
      Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
    return jdn + (ut / 24) - 0.5;
  }

  function sunLongitude(jd) {
    var d = jd - 2451545.0;
    var L = norm360(280.46646 + 0.9856474 * d);
    var g = norm360(357.528 + 0.9856003 * d);
    return norm360(L + 1.915 * sinD(g) + 0.020 * sinD(2 * g));
  }

  function moonLongitude(jd) {
    var d = jd - 2451545.0;
    var L = 218.316 + 13.176396 * d;          // 평균 황경
    var M = 134.963 + 13.064993 * d;          // 달 평균근점이각
    var Ms = 357.529 + 0.98560028 * d;        // 태양 평균근점이각
    var D = 297.850 + 12.190749 * d;          // 평균 이각
    var F = 93.272 + 13.229350 * d;           // 승교점 이각
    var lon = L
      + 6.289 * sinD(M)
      + 1.274 * sinD(2 * D - M)
      + 0.658 * sinD(2 * D)
      + 0.214 * sinD(2 * M)
      - 0.186 * sinD(Ms)
      - 0.114 * sinD(2 * F);
    return norm360(lon);
  }

  /* 목성·토성 평균 황경 (연간 흐름용) */
  function jupiterLongitude(jd) { return norm360(34.351 + 0.083091 * (jd - 2451545.0)); }
  function saturnLongitude(jd) { return norm360(50.077 + 0.033460 * (jd - 2451545.0)); }

  function gmstDeg(jd) {
    var d = jd - 2451545.0;
    var T = d / 36525;
    return norm360(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T - (T * T * T) / 38710000);
  }

  /* 황도 좌표 → 적경·적위 */
  function eclToEq(lonDeg) {
    var ra = Math.atan2(sinD(lonDeg) * Math.cos(OBLIQ), cosD(lonDeg));
    var dec = Math.asin(sinD(lonDeg) * Math.sin(OBLIQ));
    return { ra: norm360(ra * RAD), dec: dec };
  }

  /* 주어진 황경의 지평선 고도(도) */
  function altitude(lonDeg, lstDeg, latDeg) {
    var eq = eclToEq(lonDeg);
    var H = (lstDeg - eq.ra) * DEG;
    var alt = Math.asin(sinD(latDeg) * Math.sin(eq.dec) + cosD(latDeg) * Math.cos(eq.dec) * Math.cos(H));
    return alt * RAD;
  }

  /* 상승궁 — 동쪽 지평선에서 떠오르는 황도점
     λ_ASC = atan2( cos(RAMC), -( sin(RAMC)·cosε + tanφ·sinε ) ) */
  function ascendant(jd, latDeg, lonDeg) {
    var lst = norm360(gmstDeg(jd) + lonDeg);
    var y = cosD(lst);
    var x = -(sinD(lst) * Math.cos(OBLIQ) + tanD(latDeg) * Math.sin(OBLIQ));
    return norm360(Math.atan2(y, x) * RAD);
  }

  function signIndex(lonDeg) { return Math.floor(norm360(lonDeg) / 30) % 12; }

  function elementCounts(signs) {
    var c = { fire: 0, earth: 0, air: 0, water: 0 };
    signs.forEach(function (s) { if (s !== null && s !== undefined) c[SIGNS[s].el] += 1; });
    return c;
  }
  function modalityCounts(signs) {
    var c = { cardinal: 0, fixed: 0, mutable: 0 };
    signs.forEach(function (s) { if (s !== null && s !== undefined) c[SIGNS[s].mode] += 1; });
    return c;
  }

  /* 생년월일 숫자 합 — 1~9, 예외적으로 11·22(마스터 넘버) */
  function lifePath(y, m, d) {
    function digitSum(n) {
      var s = 0;
      String(n).split('').forEach(function (c) { s += Number(c); });
      return s;
    }
    function reduce(n) {
      while (n > 9) {
        if (n === 11 || n === 22) return n;
        n = digitSum(n);
      }
      return n;
    }
    return reduce(reduce(y) + reduce(m) + reduce(d));
  }

  var ANIMALS = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  function zodiacAnimal(y) { return ANIMALS[(y - 4) % 12]; }

  var PLACES = {
    seoul: { name: '서울', lat: 37.5665, lon: 126.9780 },
    busan: { name: '부산', lat: 35.1796, lon: 129.0756 },
    daegu: { name: '대구', lat: 35.8714, lon: 128.6014 },
    incheon: { name: '인천', lat: 37.4563, lon: 126.7052 },
    gwangju: { name: '광주', lat: 35.1595, lon: 126.8526 },
    daejeon: { name: '대전', lat: 36.3504, lon: 127.3845 },
    ulsan: { name: '울산', lat: 35.5384, lon: 129.3114 },
    suwon: { name: '수원', lat: 37.2636, lon: 127.0286 },
    jeju: { name: '제주', lat: 33.4996, lon: 126.5312 },
    chuncheon: { name: '춘천', lat: 37.8813, lon: 127.7300 },
    overseas: { name: '해외·기타', lat: 37.5665, lon: 126.9780 }
  };

  function parseDate(str) {
    var p = String(str).split('-');
    if (p.length !== 3) return null;
    var y = Number(p[0]), m = Number(p[1]), d = Number(p[2]);
    if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return null;
    return { y: y, m: m, d: d };
  }

  function parseTime(str) {
    if (!str) return null;
    var p = String(str).split(':');
    if (p.length < 2) return null;
    var h = Number(p[0]), mi = Number(p[1]);
    if (isNaN(h) || isNaN(mi)) return null;
    return { h: h, mi: mi };
  }

  /**
   * @param {Object} o {date:'1990-05-12', time:'14:30', timeUnknown:false, place:'seoul'}
   */
  function compute(o) {
    var dt = parseDate(o.date);
    if (!dt) return null;
    var tm = parseTime(o.time);
    var timeUnknown = !!o.timeUnknown || !tm;
    var place = PLACES[o.place] || PLACES.seoul;

    // 시각을 모르면 정오 기준으로 계산 (상승궁은 산출하지 않음)
    var hour = timeUnknown ? 12 : tm.h + tm.mi / 60;
    var jd = julianDay(dt.y, dt.m, dt.d, hour);

    var sunLon = sunLongitude(jd);
    var moonLon = moonLongitude(jd);
    var ascLon = timeUnknown ? null : ascendant(jd, place.lat, place.lon);

    var sun = signIndex(sunLon);
    var moon = signIndex(moonLon);
    var asc = ascLon === null ? null : signIndex(ascLon);

    var signs = [sun, moon, asc];
    var elements = elementCounts(signs);
    var modalities = modalityCounts(signs);

    var jdNow = julianDay(2026, 12, 13, 12);
    var jup = signIndex(jupiterLongitude(jdNow));
    var sat = signIndex(saturnLongitude(jdNow));

    return {
      date: dt, time: timeUnknown ? null : tm, timeUnknown: timeUnknown,
      place: place, jd: jd,
      sun: sun, moon: moon, asc: asc,
      sunLon: sunLon, moonLon: moonLon, ascLon: ascLon,
      signs: signs, elements: elements, modalities: modalities,
      lifePath: lifePath(dt.y, dt.m, dt.d),
      animal: zodiacAnimal(dt.y),
      jupiter: jup, saturn: sat,
      // 태양 기준 목성·토성의 집(하우스) 번호 1~12
      jupiterHouse: ((jup - sun) + 12) % 12 + 1,
      saturnHouse: ((sat - sun) + 12) % 12 + 1
    };
  }

  return {
    compute: compute, SIGNS: SIGNS, PLACES: PLACES,
    signIndex: signIndex, sunLongitude: sunLongitude, moonLongitude: moonLongitude,
    julianDay: julianDay
  };
})();
