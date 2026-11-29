/* SafeCare Note — 사업장 종합보고서(A4 다중 페이지) 생성기
   개인 결과지가 아니라 사업장 전체를 하나로 묶은 법정 보고서 1건을 만든다. */
window.REPORT = (function () {
  'use strict';
  const K = window.KOSS_DATA;
  const AREA_KEYS = Object.keys(K.areas);
  const esc = window.CH.esc;
  const f1 = window.CH.f1;

  function ymd(d) {
    const x = d ? new Date(d) : new Date();
    return `${x.getFullYear()}. ${String(x.getMonth() + 1).padStart(2, '0')}. ${String(x.getDate()).padStart(2, '0')}.`;
  }
  function ymdCompact(d) {
    const x = d ? new Date(d) : new Date();
    return `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}`;
  }
  function periodText(site) {
    if (site.periodStart && site.periodEnd) return `${site.periodStart} ~ ${site.periodEnd}`;
    return '결제일로부터 30일';
  }

  function head(site, docNo, pageLabel) {
    return `<div class="sheet-head">
      <div class="sheet-brand"><span class="mk">S</span> 세이프케어 노트 <span style="font-weight:600;color:#64748B">SafeCare Note</span></div>
      <div class="sheet-meta">문서번호 ${esc(docNo)}<br>${esc(pageLabel)}<br>발행 ${ymd()}</div>
    </div>`;
  }

  function foot(docNo, n, total) {
    return `<div class="doc-foot">
      <span>세이프케어 노트 자동 생성 · ${esc(docNo)} · 본 보고서는 자가 점검·관리 목적이며 의학적 진단을 대체하지 않습니다.</span>
      <span>${n} / ${total}</span>
    </div>`;
  }

  function page(inner, site, docNo, n, total, extraClass) {
    return `<div class="sheet rep ${extraClass || ''}">
      ${head(site, docNo, `${esc(site.name)} · 사업장 종합보고서`)}
      ${inner}
      ${foot(docNo, n, total)}
    </div>`;
  }

  const verdictBadge = (v) => `<span class="badge ${v.tone}">${v.label}</span>`;

  /* ---------------- 본문 생성 ---------------- */
  function build(site, agg) {
    const docNo = site.docNo || `SCN-KOSS-${ymdCompact()}-${String(site.seq || 1).padStart(2, '0')}`;
    const n = agg.n;
    const total = 9;
    const top = agg.topAreas.length ? agg.topAreas : agg.areas.slice().sort((a, b) => b.avg - a.avg).slice(0, 3);
    const topDept = agg.depts[0] || null;
    const pages = [];

    /* ---------- 1. 표지 ---------- */
    pages.push(`<div class="sheet rep rep-cover">
      <div class="cover-top">
        <div class="cover-brand"><span class="mk">S</span> 세이프케어 노트 <span class="sub">SafeCare Note</span></div>
        <div class="cover-docno">Document No.<b>${esc(docNo)}</b>발행 ${ymd()}</div>
      </div>
      <div class="cover-body">
        <div class="cover-eyebrow">산업안전보건기준에 관한 규칙 제669조 · 직무스트레스 요인 평가</div>
        <h1 class="cover-title">사업장 직무스트레스<br>평가 종합보고서</h1>
        <div class="cover-site">${esc(site.name)}</div>
        <div class="cover-line"></div>
        <div class="cover-stats">
          <div class="cover-stat"><div class="l">응답률</div><div class="v">${agg.rate}<small>%</small></div><div class="s">${n} / ${agg.target}명 응답</div></div>
          <div class="cover-stat"><div class="l">전사 평균 총점</div><div class="v">${f1(agg.avgTotal)}</div><div class="s">상위 50% ${K.total.male.h50} · 상위 25% ${K.total.male.h25}</div></div>
          <div class="cover-stat"><div class="l">고위험군 비율</div><div class="v">${agg.highRatio}<small>%</small></div><div class="s">${agg.counts.high}명 / ${n}명</div></div>
        </div>
        <table class="cover-table">
          <tr><th>평가 도구</th><td>한국인 직무스트레스 측정도구 단축형 (KOSS-SF1, 26문항 · 8개 영역)</td></tr>
          <tr><th>평가 기간</th><td>${esc(site.periodStart || '—')} ~ ${esc(site.periodEnd || '—')}</td></tr>
          <tr><th>평가 주기</th><td>${esc(site.cycleLabel || '연 1회')}</td></tr>
          <tr><th>대상 / 응답</th><td>${agg.target}명 / <b>${n}명</b> (응답률 ${agg.rate}%)</td></tr>
          <tr><th>작성 담당</th><td>${esc(site.contactRole || '보건관리자')}</td></tr>
        </table>
        <div class="cover-abstract">
          <div class="l">Executive summary</div>
          <p>전사 평균 총점 <b>${f1(agg.avgTotal)}점</b>(${agg.avgTotal >= K.total.male.h25 ? '상위 25% 이상 · 고위험 구간' : agg.avgTotal >= K.total.male.h50 ? '상위 50% 이상 · 잠재위험 구간' : '참고치 상위 50% 미만'}),
            응답자 ${n}명 중 <b>${agg.counts.high}명(${agg.highRatio}%)</b>이 고위험군으로 판정되었다.
            상위 25% 기준을 넘은 영역은 <b>${agg.areas.filter((a) => a.verdict.key === 'high').length}개</b>이며, 최우선 개선 영역은 <b>${esc(top[0].label)}(${f1(top[0].avg)}점)</b>이다.
            본 보고서는 산업안전보건기준에 관한 규칙 제669조에 따른 평가 결과와 우선 개선과제·법정 사후관리·연간 개선계획을 수록한다.</p>
        </div>
        <div class="cover-contents">
          <div class="cl">Contents</div>
          <ol>
            <li><span>01</span> 평가 개요·판정 기준</li>
            <li><span>02</span> 전사 결과 요약</li>
            <li><span>03</span> 영역·부서별 비교</li>
            <li><span>04</span> 성별·연령대 결과</li>
            <li><span>05</span> 우선 개선 과제 Top 3</li>
            <li><span>06</span> 법정 사후관리 권고</li>
            <li><span>07</span> 연간 개선계획서</li>
            <li><span>08</span> 이행 점검·확인</li>
            <li><span>09</span> 부록·산출 근거</li>
          </ol>
        </div>
      </div>
      <div class="cover-foot">
        <div class="cover-approve">
          <div><span>작 성</span><i>보건관리자</i></div>
          <div><span>검 토</span><i>안전보건관리책임자</i></div>
          <div><span>승 인</span><i>대표이사</i></div>
        </div>
        <div class="cover-brandline">© 2026 미미스튜디오랩 · 세이프케어 노트(SafeCare Note) · 본 보고서는 자가 점검·관리 목적이며 의학적 진단을 대체하지 않습니다.</div>
      </div>
    </div>`);

    /* ---------- 2. 평가 개요 ---------- */
    pages.push(page(`
      <h1>사업장 직무스트레스 평가 종합보고서</h1>
      <div class="sheet-sub">${esc(site.name)} · ${esc(periodText(site))} · KOSS-SF1 26문항</div>

      <h2><span class="n">1</span> 평가 개요</h2>
      <table class="dtable">
        <colgroup><col style="width:15%"><col style="width:35%"><col style="width:15%"><col style="width:35%"></colgroup>
        <tr><td class="h">사업장명</td><td><b>${esc(site.name)}</b></td><td class="h">업종</td><td>${esc(site.industry || '—')}</td></tr>
        <tr><td class="h">대상 인원</td><td>${agg.target}명</td><td class="h">응답 인원</td><td><b>${n}명</b> (응답률 ${agg.rate}%)</td></tr>
        <tr><td class="h">평가 기간</td><td>${esc(periodText(site))}</td><td class="h">평가 주기</td><td>${esc(site.cycleLabel || '연 1회')}</td></tr>
        <tr><td class="h">실시 방법</td><td>온라인 무기명 설문(전용 링크·QR)</td><td class="h">담당자</td><td>${esc(site.contactRole || '보건관리자')}</td></tr>
        <tr><td class="h">평가 도구</td><td colspan="3">한국인 직무스트레스 측정도구 단축형(KOSS-SF1) 26문항 · 8개 영역 — KOSHA GUIDE E-G-2-2025</td></tr>
        <tr><td class="h">법적 근거</td><td colspan="3">산업안전보건기준에 관한 규칙 제669조(직무스트레스에 의한 건강장해 예방 조치) 및 같은 조 제1호 ~ 제6호</td></tr>
      </table>

      <h2><span class="n">2</span> 평가 목적 및 실시 방법</h2>
      <div class="note" style="margin-top:2px">
        본 평가는 사업장의 직무스트레스 요인을 8개 영역에서 측정하여 <b>고위험 부서·영역을 조기에 발견하고 개선대책을 수립·이행</b>하기 위해 실시하였다.
        규칙 제669조는 장시간 근로, 교대작업, 정밀기계 조작 등 직무스트레스가 높은 작업에 대해 요인 평가와 개선대책 수립·시행을 요구하며,
        평가 결과와 사후관리 기록은 점검·조사 시 이행 자료로 활용된다.
      </div>
      <table class="dtable" style="margin-top:4px">
        <colgroup><col style="width:22%"><col style="width:78%"></colgroup>
        <thead><tr><th>구분</th><th>내용</th></tr></thead>
        <tbody>
          <tr><td class="h">조사 대상</td><td>${esc(site.name)} 소속 근로자 ${agg.target}명 (관리자 포함, 전 직군)</td></tr>
          <tr><td class="h">조사 방법</td><td>사업장 전용 설문 링크·QR 배포 → 모바일/PC에서 26문항 자기기입식 응답 → 자동 집계</td></tr>
          <tr><td class="h">익명성</td><td>이름·연락처 등 개인 식별정보를 수집하지 않으며, 응답은 부서·성별·연령대 단위 통계로만 집계</td></tr>
          <tr><td class="h">응답 처리</td><td>역코딩 문항 자동 처리 후 영역별 100점 환산 · 성별 참고치(상위 50% / 상위 25%)로 위험군 판정</td></tr>
          <tr><td class="h">결과 활용</td><td>사업장 종합보고서 1건 + 결과 대시보드 · 개선대책 수립 및 6개월 후 재평가</td></tr>
        </tbody>
      </table>

      <h2><span class="n">3</span> 판정 기준 (성별 참고치)</h2>
      <table class="dtable">
        <thead><tr><th style="width:22%">평가 영역</th><th>문항</th><th>남 상위 50%</th><th>남 상위 25%</th><th>여 상위 50%</th><th>여 상위 25%</th></tr></thead>
        <tbody>
          ${AREA_KEYS.map((k) => `<tr><td class="h">${K.areas[k].label}</td><td class="c">${K.areas[k].n}</td>
            <td class="c">${K.areas[k].male.h50}</td><td class="c">${K.areas[k].male.h25}</td>
            <td class="c">${K.areas[k].female.h50}</td><td class="c">${K.areas[k].female.h25}</td></tr>`).join('')}
          <tr style="background:#F8FAFC"><td class="h">총점(8영역 평균)</td><td class="c">26</td>
            <td class="c">${K.total.male.h50}</td><td class="c">${K.total.male.h25}</td>
            <td class="c">${K.total.female.h50}</td><td class="c">${K.total.female.h25}</td></tr>
        </tbody>
      </table>
      <div class="help" style="color:#475569;margin-top:3px">100점 환산 = (역코딩 반영 합계 − 문항 수) ÷ (3 × 문항 수) × 100 · 상위 50% 이상 잠재위험군, 상위 25% 이상 고위험군</div>
    `, site, docNo, 2, total));

    /* ---------- 3. 응답 현황 & 전사 결과 ---------- */
    pages.push(page(`
      <h1>Ⅱ. 전사 결과 요약</h1>
      <div class="sheet-sub">응답 ${n}명 · 응답률 ${agg.rate}% · 전사 평균 총점 ${f1(agg.avgTotal)}점</div>

      <div class="kpi4">
        <div class="kpi4-box"><div class="l">응답률</div><div class="v">${agg.rate}<small>%</small></div><div class="s">${n} / ${agg.target}명</div>${window.CH.progress(agg.rate)}</div>
        <div class="kpi4-box"><div class="l">전사 평균 총점</div><div class="v">${f1(agg.avgTotal)}</div><div class="s">상위 50% ${K.total.male.h50} · 상위 25% ${K.total.male.h25}</div></div>
        <div class="kpi4-box"><div class="l">고위험군 비율</div><div class="v">${agg.highRatio}<small>%</small></div><div class="s">${agg.counts.high}명 / ${n}명</div></div>
        <div class="kpi4-box"><div class="l">최우선 개선 영역</div><div class="v" style="font-size:13pt">${esc(top[0].label)}</div><div class="s">${f1(top[0].avg)}점 · ${top[0].verdict.label}</div></div>
      </div>

      <h2><span class="n">1</span> 영역별 전사 평균 (한국인 참고치 비교)</h2>
      ${window.CH.hbar(agg.areas.map((a) => ({
        label: a.label, value: a.avg, tone: a.verdict.key, text: f1(a.avg),
        cuts: [{ value: a.h50, tone: 'h50', label: '상위 50%' }, { value: a.h25, tone: 'h25', label: '상위 25%' }]
      })), {})}
      <div class="legend" style="margin-top:2px;font-size:7.4pt;color:#475569">
        <span><i style="background:#0F9A78"></i>양호</span><span><i style="background:#D99A2B"></i>잠재위험</span>
        <span><i style="background:#C0392B"></i>고위험</span>
        <span><i style="background:#D99A2B;width:3px"></i>상위 50% 기준</span><span><i style="background:#C0392B;width:3px"></i>상위 25% 기준(남성 참고치)</span>
      </div>

      <h2><span class="n">2</span> 영역별 상세</h2>
      <table class="dtable">
        <thead><tr><th style="width:20%">평가 영역</th><th>문항</th><th>전사 평균</th><th>상위 50%</th><th>상위 25%</th><th>고위험 인원</th><th>판정</th></tr></thead>
        <tbody>
          ${agg.areas.map((a) => `<tr><td class="h">${a.label}</td><td class="c">${a.n}</td>
            <td class="c"><b>${f1(a.avg)}</b></td><td class="c">${a.h50}</td><td class="c">${a.h25}</td>
            <td class="c">${a.highN}명 (${n ? Math.round((a.highN / n) * 100) : 0}%)</td>
            <td class="c">${verdictBadge(a.verdict)}</td></tr>`).join('')}
          <tr style="background:#F8FAFC"><td class="h">총점(8영역 평균)</td><td class="c">26</td><td class="c"><b>${f1(agg.avgTotal)}</b></td>
            <td class="c">${K.total.male.h50}</td><td class="c">${K.total.male.h25}</td><td class="c">${agg.counts.high}명</td>
            <td class="c">${verdictBadge(top.length ? { label: agg.avgTotal >= K.total.male.h25 ? '고위험군' : agg.avgTotal >= K.total.male.h50 ? '잠재위험군' : '양호', tone: agg.avgTotal >= K.total.male.h25 ? 'red' : agg.avgTotal >= K.total.male.h50 ? 'amber' : 'green' } : { label: '—', tone: '' })}</td></tr>
        </tbody>
      </table>

      <h2><span class="n">3</span> 종합 해석</h2>
      <div class="warnbox">
        전사 평균 총점은 <b>${f1(agg.avgTotal)}점</b>(${agg.avgTotal >= K.total.male.h25 ? '상위 25% 이상 · 고위험 구간' : agg.avgTotal >= K.total.male.h50 ? '상위 50% 이상 · 잠재위험 구간' : '참고치 상위 50% 미만'})이다.
        응답자 ${n}명 중 <b>${agg.counts.high}명(${agg.highRatio}%)</b>이 고위험군, ${agg.counts.mid}명(${agg.midRatio}%)이 잠재위험군으로 판정되었다.
        가장 높은 영역은 <b>${esc(top[0].label)}(${f1(top[0].avg)}점 · ${top[0].verdict.label})</b>, 그다음은 ${esc(top[1] ? top[1].label : '-')}(${f1(top[1] ? top[1].avg : 0)}점)이다.
        ${topDept ? `부서 중에서는 <b>${esc(topDept.name)}</b>의 평균이 ${f1(topDept.avg)}점으로 가장 높다.` : ''}
        ${agg.avgTotal < K.total.male.h50 && agg.counts.high > 0
          ? '총점이 참고치 미만이더라도 <b>일부 영역·부서에 고위험군이 집중</b>되어 있으므로, 영역·부서 단위 개선대책을 우선 시행한다.'
          : '고위험군·잠재위험군이 다수 확인되므로 영역별 개선대책과 개인 면담을 함께 시행한다.'}
      </div>
    `, site, docNo, 3, total));

    /* ---------- 4. 영역·부서 비교 ---------- */
    const hi = agg.areas.slice().sort((a, b) => b.avg - a.avg)[0];
    const lo = agg.areas.slice().sort((a, b) => a.avg - b.avg)[0];
    pages.push(page(`
      <h1>Ⅲ. 영역별·부서별 비교</h1>
      <div class="sheet-sub">전사 평균 vs 상위 25% 기준 · 부서별 총점</div>

      <div class="two-col">
        <div>
          <h2><span class="n">1</span> 8개 영역 레이더</h2>
          ${window.CH.radar(AREA_KEYS.map((k) => K.areas[k].short || K.areas[k].label), [
            { name: '전사 평균', color: '#0F9A78', values: agg.areas.map((a) => a.avg) },
            { name: '상위 25% 기준', color: '#C0392B', values: agg.areas.map((a) => a.h25), fill: 0, dash: true, dots: false }
          ], { size: 300 })}
          <div class="legend" style="font-size:7.2pt;justify-content:center;color:#475569">
            <span><i style="background:#0F9A78"></i>전사 평균</span><span><i style="background:#C0392B"></i>상위 25% 기준(점선)</span>
          </div>
        </div>
        <div>
          <h2><span class="n">2</span> 부서별 총점</h2>
          ${window.CH.columns(agg.depts.map((d) => ({
            label: d.name, value: d.avg, tone: d.verdict.key, sub: `${d.n}명 · 고위험 ${d.highRatio}%`
          })), { height: 200, threshold: K.total.male.h25, label: '부서별 총점' })}
          <h2><span class="n">3</span> 부서별 영역 평균 (상위 3개 영역)</h2>
          <table class="dtable">
            <thead><tr><th>부서</th><th>응답</th><th>총점</th>${top.slice(0, 3).map((t) => `<th>${esc(t.label)}</th>`).join('')}<th>최고 점수 영역</th></tr></thead>
            <tbody>${agg.depts.map((d) => `<tr><td class="h">${esc(d.name)}</td><td class="c">${d.n}</td>
              <td class="c"><b>${f1(d.avg)}</b></td>
              ${top.slice(0, 3).map((t) => {
                const v = (d.areaAvg.find((x) => x.key === t.key) || {}).avg;
                return `<td class="c" style="color:${v >= t.h25 ? '#A8231A' : v >= t.h50 ? '#8A5A0E' : '#0B6B52'}">${v == null ? '—' : f1(v)}</td>`;
              }).join('')}
              <td class="c">${esc(d.topArea ? d.topArea.label : '-')}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>

      <h2><span class="n">4</span> 부서별 8개 영역 히트맵</h2>
      <table class="dtable heat">
        <thead><tr><th style="width:15%">부서</th>${AREA_KEYS.map((k) => `<th>${esc(K.areas[k].label)}</th>`).join('')}<th>총점</th></tr></thead>
        <tbody>${agg.depts.map((d) => `<tr><td class="h">${esc(d.name)}</td>${AREA_KEYS.map((k) => {
          const v = (d.areaAvg.find((x) => x.key === k) || {}).avg || 0;
          const cut = K.areas[k].male;
          const cls = v >= cut.h25 ? 'hh' : v >= cut.h50 ? 'hm' : 'hl';
          return `<td class="c ${cls}">${f1(v)}</td>`;
        }).join('')}<td class="c"><b>${f1(d.avg)}</b></td></tr>`).join('')}
          <tr style="background:#F8FAFC"><td class="h">전사</td>${agg.areas.map((a) => `<td class="c"><b>${f1(a.avg)}</b></td>`).join('')}<td class="c"><b>${f1(agg.avgTotal)}</b></td></tr>
        </tbody>
      </table>
      <div class="help" style="color:#475569;margin-top:2px">셀 색상 — <span class="legend-chip hl">양호</span> <span class="legend-chip hm">잠재위험</span> <span class="legend-chip hh">고위험</span> · 기준은 성별 구분 없는 남성 참고치</div>

      <h2><span class="n">5</span> 해석</h2>
      <div class="note" style="margin-top:0">
        상위 25% 기준을 넘은 영역은 <b>${agg.areas.filter((a) => a.verdict.key === 'high').length}개</b>이며,
        가장 높은 영역은 <b>${esc(hi.label)}(${f1(hi.avg)}점 · ${hi.verdict.label})</b>, 가장 낮은 영역은 ${esc(lo.label)}(${f1(lo.avg)}점)이다.
        부서 간 총점 격차는 <b>${esc(agg.depts[0].name)} ${f1(agg.depts[0].avg)}점 ~ ${esc(agg.depts[agg.depts.length - 1].name)} ${f1(agg.depts[agg.depts.length - 1].avg)}점</b>으로
        ${(agg.depts[0].avg - agg.depts[agg.depts.length - 1].avg).toFixed(1)}점 차이다.
        격차가 큰 부서는 업무 특성(교대·중량물·소음)과 인력 부족이 겹친 곳이므로, <b>물리적 환경 개선과 인원·일정 조정을 함께</b> 검토한다.
      </div>
    `, site, docNo, 4, total));

    /* ---------- 5. 성별·연령대 ---------- */
    const gM = agg.genders[0], gF = agg.genders[1];
    const base = agg.ages.slice().sort((a, b) => b.avg - a.avg)[0] || null;
    pages.push(page(`
      <h1>Ⅳ. 성별·연령대별 결과</h1>
      <div class="sheet-sub">응답자 구성과 위험군 분포</div>

      <h2><span class="n">1</span> 성별</h2>
      ${window.CH.stacked([
        { label: '남성', n: gM.n, counts: gM.counts, highRatio: gM.highRatio },
        { label: '여성', n: gF.n, counts: gF.counts, highRatio: gF.highRatio }
      ], { legend: false })}
      <table class="dtable" style="margin-top:4px">
        <thead><tr><th>구분</th><th>인원</th><th>비율</th><th>평균 총점</th><th>고위험군</th><th>판정</th></tr></thead>
        <tbody>
          ${[gM, gF].map((g) => `<tr><td class="h">${g.label}</td><td class="c">${g.n}명</td><td class="c">${g.ratio}%</td>
            <td class="c"><b>${f1(g.avg)}</b></td><td class="c">${g.counts.high}명 (${g.highRatio}%)</td>
            <td class="c">${verdictBadge(window.WS.aggregate ? verdictOfCut(g.avg, K.total[g.key]) : { label: '-', tone: '' })}</td></tr>`).join('')}
        </tbody>
      </table>

      <h2><span class="n">2</span> 연령대</h2>
      ${window.CH.stacked(agg.ages.map((a) => ({ label: a.label, n: a.n, counts: a.counts, highRatio: a.highRatio })))}
      <table class="dtable" style="margin-top:4px">
        <thead><tr><th>연령대</th><th>인원</th><th>비율</th><th>평균 총점</th><th>고위험군</th><th>판정</th></tr></thead>
        <tbody>
          ${agg.ages.map((a) => `<tr><td class="h">${a.label}</td><td class="c">${a.n}명</td><td class="c">${a.ratio}%</td>
            <td class="c"><b>${f1(a.avg)}</b></td><td class="c">${a.counts.high}명 (${a.highRatio}%)</td>
            <td class="c">${verdictBadge(verdictOfCut(a.avg, K.total.male))}</td></tr>`).join('')}
        </tbody>
      </table>

      <h2><span class="n">3</span> 성별·연령대별 영역 평균</h2>
      <table class="dtable">
        <colgroup><col style="width:18%"><col><col><col><col><col><col></colgroup>
        <thead><tr><th>영역</th><th>남성</th><th>여성</th>${agg.ages.map((a) => `<th>${esc(a.label)}</th>`).join('')}</tr></thead>
        <tbody>${AREA_KEYS.map((k) => `<tr><td class="h">${esc(K.areas[k].label)}</td>
          <td class="c">${f1(agg.genders[0].areaAvg[k])}</td><td class="c">${f1(agg.genders[1].areaAvg[k])}</td>
          ${agg.ages.map((a) => `<td class="c">${a.n ? f1(a.areaAvg[k]) : '—'}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
      <div class="help" style="color:#475569">응답자 2명 이하 집단(예: 20대 1명)은 개인 식별 위험이 있어 수치 해석에 주의한다.</div>

      <h2><span class="n">4</span> 해석</h2>
      <div class="note">
        성별로는 ${gM.avg >= gF.avg ? '남성' : '여성'}의 평균이 더 높고(남 ${f1(gM.avg)}점 / 여 ${f1(gF.avg)}점),
        연령대로는 <b>${base ? esc(base.label) : '-'}</b>이 ${base ? f1(base.avg) : '—'}점으로 가장 높다.
        고위험군 비율은 성별 ${gM.highRatio}% / ${gF.highRatio}%, 연령대 최고 ${base ? base.highRatio : 0}%이다.
        성별·연령대별 차이는 업무 특성과 근속·직무 배치의 차이에서 비롯될 수 있으므로, <b>차이가 큰 집단을 우선 대상으로 개선대책과 건강상담을 배분</b>한다.
      </div>
    `, site, docNo, 5, total));

    /* ---------- 6. 우선 개선 영역 ---------- */
    pages.push(page(`
      <h1>Ⅴ. 우선 개선·관리 영역 (Top 3)</h1>
      <div class="sheet-sub">고위험·잠재위험 판정 영역과 개선대책</div>
      ${top.map((a, i) => {
        const adv = K.advice[a.key];
        return `<div class="task-card">
          <div class="task-head">
            <span class="task-rank">${i + 1}</span>
            <b>${esc(a.label)}</b>
            <span class="badge ${a.verdict.tone}">${f1(a.avg)}점 · ${a.verdict.label}</span>
            ${a.verdict.key === 'low' ? '<span class="hint" style="font-size:7pt;color:#64748B">(상대적 상위 영역 · 고위험 아님)</span>' : ''}
            <span class="hint" style="margin-left:auto;font-size:7.4pt;color:#64748B">상위 25% 기준 ${a.h25} · 고위험 인원 ${a.highN}명</span>
          </div>
          <div class="task-body">
            <div class="task-title">${esc(adv.title)}</div>
            <ul>${adv.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          </div>
        </div>`;
      }).join('')}

      <h2><span class="n">4</span> 부서별 우선 개선 대책</h2>
      <table class="dtable">
        <colgroup><col style="width:16%"><col style="width:10%"><col style="width:12%"><col style="width:14%"><col style="width:48%"></colgroup>
        <thead><tr><th>부서</th><th>응답</th><th>총점</th><th>최고 점수 영역</th><th>우선 개선 대책</th></tr></thead>
        <tbody>
          ${agg.depts.map((d) => {
            const key = d.topArea ? d.topArea.key : 'demand';
            const adv = K.advice[key];
            return `<tr><td class="h">${esc(d.name)}</td><td class="c">${d.n}</td><td class="c">${f1(d.avg)}</td>
              <td class="c">${esc(d.topArea ? d.topArea.label : '-')}</td>
              <td>${esc(adv.title)} — ${esc(adv.items[0])}</td></tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="note" style="margin-top:4px">
        개선대책은 <b>공학적 대책(설비·환경) → 관리적 대책(업무량·일정·순환) → 교육·상담</b> 순으로 우선 적용하고,
        각 과제에 담당자와 이행기한을 지정하여 8쪽 연간 개선계획서에 기록한다.
      </div>

      <h2><span class="n">5</span> 실행 순서 (권고)</h2>
      <table class="dtable">
        <colgroup><col style="width:12%"><col style="width:34%"><col style="width:54%"></colgroup>
        <thead><tr><th>시기</th><th>할 일</th><th>산출물·확인</th></tr></thead>
        <tbody>
          <tr><td class="c">즉시<br>(2주)</td><td>고위험군 ${agg.counts.high}명 개별 면담·상담 연계</td><td>면담일지, 근로자건강센터(1577-6497) 연계기록</td></tr>
          <tr><td class="c">1개월</td><td>${esc(top[0].label)} 개선대책 확정 및 예산·담당 지정</td><td>개선계획서 1개 과제 확정, 부서장 설명회</td></tr>
          <tr><td class="c">3개월</td><td>${topDept ? esc(topDept.name) : '고위험 부서'} 순환작업·휴식 배분·작업환경 개선 착수</td><td>작업환경측정 결과, 작업표준 개정</td></tr>
          <tr><td class="c">6개월</td><td>동일 도구(KOSS-SF1) 재평가, 개선 효과 비교</td><td>재평가 보고서 — 전사 총점 ${f1(agg.avgTotal)}점 대비 변화</td></tr>
        </tbody>
      </table>
    `, site, docNo, 6, total));

    /* ---------- 7. 법정 사후관리 ---------- */
    pages.push(page(`
      <h1>Ⅵ. 법정 사후관리 권고</h1>
      <div class="sheet-sub">산업안전보건기준에 관한 규칙 제669조 제1호 ~ 제6호</div>

      <table class="dtable">
        <colgroup><col style="width:7%"><col style="width:17%"><col style="width:48%"><col style="width:14%"><col style="width:14%"></colgroup>
        <thead><tr><th>호</th><th>조치</th><th>이행 내용 (본 평가 결과 반영)</th><th>담당</th><th>기한</th></tr></thead>
        <tbody>
          <tr><td class="c">1호</td><td class="h">요인 평가·개선대책</td>
            <td>평가 결과에 따라 ${esc(top.map((t) => t.label).join('·'))} 영역 중심의 개선대책 수립·시행, 담당자·기한 지정</td>
            <td class="c">보건관리자</td><td class="c">4주 이내</td></tr>
          <tr><td class="c">2호</td><td class="h">근로자 의견 반영</td>
            <td>작업량·작업일정 수립 시 근로자 의견을 반영하는 절차 운영 (부서별 간담회·설문 의견)</td>
            <td class="c">각 부서장</td><td class="c">상시</td></tr>
          <tr><td class="c">3호</td><td class="h">작업·휴식 배분</td>
            <td>${topDept ? esc(topDept.name) : '고위험 부서'} 중심 순환작업·단축 휴식 도입, 연속작업·초과근로 상한 관리</td>
            <td class="c">생산·인사</td><td class="c">8주 이내</td></tr>
          <tr><td class="c">4호</td><td class="h">복지 지원</td>
            <td>근로시간 외 활동(건강관리·가족돌봄·심리상담) 지원 프로그램 안내 및 비용 지원</td>
            <td class="c">인사·복지</td><td class="c">분기별</td></tr>
          <tr><td class="c">5호</td><td class="h">배치·결과 설명</td>
            <td>건강진단·상담 자료를 참고한 업무 배치, 고위험군 2주 이내 1:1 면담 및 결과·대비책 설명</td>
            <td class="c">보건관리자</td><td class="c">2주 이내</td></tr>
          <tr><td class="c">6호</td><td class="h">건강증진</td>
            <td>뇌심혈관질환 발병 위험도 평가, 금연·고혈압·당뇨 관리 및 건강증진 프로그램 참여 안내</td>
            <td class="c">보건관리자</td><td class="c">연 1회</td></tr>
        </tbody>
      </table>

      <h2><span class="n">2</span> 고위험군 관리 절차</h2>
      <table class="dtable">
        <thead><tr><th style="width:12%">단계</th><th style="width:26%">시기</th><th>내용</th><th style="width:12%">기록</th></tr></thead>
        <tbody>
          <tr><td class="c">1</td><td>2주 이내</td><td>대상자 통보·1:1 면담(본인 동의 기반), 업무 부담 요인 확인</td><td class="c">면담일지</td></tr>
          <tr><td class="c">2</td><td>2주 이내</td><td>근로자건강센터(1577-6497, 무료) 또는 전문 심리상담 연계, 필요 시 의료기관 진료 안내</td><td class="c">연계기록</td></tr>
          <tr><td class="c">3</td><td>4주 이내</td><td>업무량·근로시간·작업 배치 조정, 부서장과 이행 확인</td><td class="c">조정내역</td></tr>
          <tr><td class="c">4</td><td>3개월 후</td><td>경과 확인 면담, 필요 시 조치 추가</td><td class="c">경과확인서</td></tr>
          <tr><td class="c">5</td><td>6개월 후</td><td>동일 도구(KOSS-SF1)로 재평가, 개선 효과 확인</td><td class="c">재평가 보고서</td></tr>
        </tbody>
      </table>

      <h2><span class="n">3</span> 기록 보관</h2>
      <table class="dtable">
        <thead><tr><th style="width:34%">서류</th><th style="width:16%">보존기간</th><th style="width:22%">보관 부서</th><th>비고</th></tr></thead>
        <tbody>
          <tr><td class="h">직무스트레스 평가 결과 보고서(본 문서)</td><td class="c">3년</td><td class="c">보건관리</td><td>점검·조사 시 제출</td></tr>
          <tr><td class="h">연간 개선계획서 및 이행 점검 기록</td><td class="c">3년</td><td class="c">보건관리</td><td>8쪽 양식</td></tr>
          <tr><td class="h">고위험군 면담일지·상담 연계 기록</td><td class="c">3년</td><td class="c">보건관리(별도 보관)</td><td>민감정보 분리 보관</td></tr>
          <tr><td class="h">재평가 결과 보고서</td><td class="c">3년</td><td class="c">보건관리</td><td>6개월 후</td></tr>
        </tbody>
      </table>
      <div class="note">고위험군 개인의 진단·치료 정보는 건강정보로서 별도 보관하고, 부서·경영진에는 <b>통계 결과만</b> 보고한다. 개인별 결과는 본인 요청 시 제공한다.</div>
      <h2><span class="n">4</span> 사후관리 이행 확인</h2>
      <table class="dtable">
        <thead><tr><th style="width:22%">확인 항목</th><th style="width:30%">담당</th><th style="width:26%">확인 일자</th><th>서명</th></tr></thead>
        <tbody>
          <tr><td class="h">개선대책 수립</td><td class="c">보건관리자</td><td></td><td></td></tr>
          <tr><td class="h">고위험군 면담·연계</td><td class="c">보건관리자</td><td></td><td></td></tr>
          <tr><td class="h">작업·휴식 배분</td><td class="c">생산·인사</td><td></td><td></td></tr>
          <tr><td class="h">재평가 실시</td><td class="c">보건관리자</td><td></td><td></td></tr>
        </tbody>
      </table>
      <div class="sign-row">
        <div>안전보건관리책임자 <span class="line"></span></div>
        <div>보건관리자 <span class="line"></span></div>
        <div>확인일 <span class="line"></span></div>
      </div>
    `, site, docNo, 7, total));

    /* ---------- 8. 연간 개선계획서 ---------- */
    pages.push(page(`
      <h1>Ⅶ. 연간 직무스트레스 개선계획서</h1>
      <div class="sheet-sub">${esc(site.name)} · ${new Date().getFullYear()}년 이행계획 (안)</div>

      <table class="dtable plan-table">
        <colgroup><col style="width:4%"><col style="width:20%"><col style="width:12%"><col style="width:28%"><col style="width:9%"><col style="width:9%"><col style="width:9%"><col style="width:9%"></colgroup>
        <thead><tr><th>No</th><th>개선 과제</th><th>대상 영역</th><th>세부 실행 내용</th><th>담당</th><th>기한</th><th>소요예산</th><th>점검 결과</th></tr></thead>
        <tbody>
          ${top.map((a, i) => `<tr>
            <td class="c">${i + 1}</td>
            <td>${esc(K.advice[a.key].title)}</td>
            <td class="c">${esc(a.label)}</td>
            <td>${esc(K.advice[a.key].items[0])}</td>
            <td class="c">보건관리자</td><td class="c">${['2개월', '4개월', '6개월'][i] || '6개월'}</td>
            <td class="c">—</td><td class="c"></td></tr>`).join('')}
          <tr><td class="c">4</td><td>정기 재평가</td><td class="c">전 영역</td>
            <td>동일 도구(KOSS-SF1 26문항)로 6개월 후 재평가, 개선 효과 분석 및 보고서 작성</td>
            <td class="c">보건관리자</td><td class="c">6개월</td><td class="c">—</td><td class="c"></td></tr>
          <tr><td class="c">5</td><td>고위험군 관리</td><td class="c">개인</td>
            <td>2주 이내 면담·상담 연계, 업무 조정, 3개월 경과 확인 (대상 ${agg.counts.high}명)</td>
            <td class="c">보건관리자</td><td class="c">상시</td><td class="c">—</td><td class="c"></td></tr>
          <tr><td class="c">6</td><td>교육·인식 개선</td><td class="c">관리자</td>
            <td>관리자 대상 커뮤니케이션·직무스트레스 관리 교육(연 2회), 스트레스 예방 안내문 배포</td>
            <td class="c">인사</td><td class="c">반기</td><td class="c">—</td><td class="c"></td></tr>
          <tr><td class="c">7</td><td>제도 정비</td><td class="c">조직체계</td>
            <td>장시간 근로·회식 문화 개선 원칙 명문화, 작업량 배분 기준 문서화</td>
            <td class="c">인사</td><td class="c">6개월</td><td class="c">—</td><td class="c"></td></tr>
          <tr><td class="c">8</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td class="c">9</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
        </tbody>
      </table>

      <h2><span class="n">2</span> 이행 점검</h2>
      <table class="dtable">
        <thead><tr><th style="width:14%">분기</th><th style="width:20%">점검 일자</th><th>점검 내용 및 결과</th><th style="width:16%">점검자</th></tr></thead>
        <tbody>
          <tr><td class="c">1분기</td><td></td><td>과제 착수 여부·예산 집행 확인</td><td></td></tr>
          <tr><td class="c">2분기</td><td></td><td>중간 이행률·고위험군 관리 현황</td><td></td></tr>
          <tr><td class="c">3분기</td><td></td><td>개선 효과 중간 확인(부서별 지표)</td><td></td></tr>
          <tr><td class="c">4분기</td><td></td><td>재평가 결과 반영, 차년도 계획 수립</td><td></td></tr>
        </tbody>
      </table>

      <div class="sign-row">
        <div>작성 (보건관리자) <span class="line"></span></div>
        <div>검토 (안전보건관리책임자) <span class="line"></span></div>
        <div>승인 (대표이사) <span class="line"></span></div>
      </div>
      <div class="help" style="color:#475569;text-align:right;margin-top:4px">보존기간 3년 · 산업안전보건기준에 관한 규칙 제669조</div>
    `, site, docNo, 8, total));

    /* ---------- 9. 부록 ---------- */
    pages.push(page(`
      <h1>부록. 평가 도구 및 산출 근거</h1>
      <div class="sheet-sub">KOSS-SF1 26문항 · 8개 영역 · 점수 산출식</div>

      <div class="two-col" style="grid-template-columns:1fr 1fr">
        <div>
          <h2><span class="n">1</span> 설문 문항</h2>
          <table class="dtable q-table">
            <thead><tr><th style="width:8%">No</th><th style="width:26%">영역</th><th>문항</th></tr></thead>
            <tbody>${K.items.map((it) => `<tr><td class="c">${it.no}</td><td class="c">${esc(K.areas[it.area].label)}</td><td>${esc(it.text)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div>
          <h2><span class="n">2</span> 점수 산출식</h2>
          <div class="note" style="margin-top:0">
            <b>영역 점수(100점 환산)</b> = (역코딩 반영 응답합계 − 문항 수) ÷ (3 × 문항 수) × 100<br>
            <b>총점</b> = 8개 영역 환산점수의 합 ÷ 8<br>
            <b>역코딩</b> = 긍정 문항(직무자율·관계갈등·조직체계·보상부적절 등)은 5 − 응답값으로 환산<br>
            <b>판정</b> = 성별 참고치 상위 50% 이상 잠재위험군, 상위 25% 이상 고위험군
          </div>
          <h2><span class="n">3</span> 응답 분포</h2>
          <table class="dtable">
            <thead><tr><th>구분</th><th>인원</th><th>비율</th></tr></thead>
            <tbody>
              <tr><td class="h">양호</td><td class="c">${agg.counts.low}명</td><td class="c">${agg.lowRatio}%</td></tr>
              <tr><td class="h">잠재위험군</td><td class="c">${agg.counts.mid}명</td><td class="c">${agg.midRatio}%</td></tr>
              <tr><td class="h">고위험군</td><td class="c">${agg.counts.high}명</td><td class="c">${agg.highRatio}%</td></tr>
              <tr style="background:#F8FAFC"><td class="h">합계</td><td class="c">${n}명</td><td class="c">100%</td></tr>
            </tbody>
          </table>
          <h2><span class="n">4</span> 응답 척도</h2>
          <table class="dtable">
            <thead><tr><th style="width:24%">응답값</th><th>의미</th></tr></thead>
            <tbody>
              <tr><td class="c">1</td><td>전혀 그렇지 않다</td></tr>
              <tr><td class="c">2</td><td>그렇지 않다</td></tr>
              <tr><td class="c">3</td><td>그렇다</td></tr>
              <tr><td class="c">4</td><td>매우 그렇다</td></tr>
            </tbody>
          </table>
          <h2><span class="n">5</span> 출처·유의사항</h2>
          <div class="help" style="color:#334155;font-size:7.2pt;line-height:1.45">
            · 문항·환산식·참고치: KOSHA GUIDE E-G-2-2025 「직무스트레스 요인 측정 및 평가」 &lt;표1&gt;·&lt;별표3&gt;·&lt;별표4&gt;<br>
            · 법적 근거: 산업안전보건기준에 관한 규칙 제669조(직무스트레스에 의한 건강장해 예방 조치)<br>
            · 본 결과는 사업장 단위 자가 점검 자료이며 의학적 진단·법률 자문을 대체하지 않습니다.<br>
            · 응답자 10명 미만 집단의 통계는 개인 식별 위험이 있어 해석에 주의해야 합니다.<br>
            · 개인별 응답 원자료는 무기명으로 보관하며, 보고서에는 통계 결과만 수록합니다.
          </div>
        </div>
      </div>
    `, site, docNo, 9, total));

    return pages.join('\n');
  }

  function verdictOfCut(score, cut) {
    if (score >= cut.h25) return { key: 'high', label: '고위험군', tone: 'red' };
    if (score >= cut.h50) return { key: 'mid', label: '잠재위험군', tone: 'amber' };
    return { key: 'low', label: '양호', tone: 'green' };
  }

  return { build, ymd, periodText };
})();
