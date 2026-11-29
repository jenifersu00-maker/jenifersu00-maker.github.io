/* SafeCare Note — 한국인 직무스트레스 측정도구 단축형(KOSS-SF1, 26문항 · 8개 영역)
   · 문항 구성·문항 문구: KOSHA GUIDE E-G-2-2025 「직무스트레스 요인 측정 및 평가」 <표1>·<별표3>
   · 100점 환산: (역코딩 반영 합계 − 문항수) ÷ (3 × 문항수) × 100
   · 판정 참고치: KOSS-SF1 참고치(남/여, 상위 50%·상위 25%) <별표4>
   · 총점: 8개 영역 환산점수의 합 ÷ 8 */
window.KOSS_DATA = (function () {
  'use strict';

  const areas = {
    physenv:  { label: '물리적 환경', short: '환경', n: 2, male: { h50: 44.5, h25: 66.7 }, female: { h50: 44.5, h25: 55.6 } },
    demand:   { label: '직무요구',   short: '요구', n: 4, male: { h50: 50.1, h25: 58.4 }, female: { h50: 58.4, h25: 66.7 } },
    control:  { label: '직무자율',   short: '자율', n: 4, male: { h50: 50.1, h25: 66.7 }, female: { h50: 58.4, h25: 66.7 } },
    relation: { label: '관계갈등',   short: '관계', n: 3, male: { h50: 33.4, h25: 44.5 }, female: { h50: 33.4, h25: 44.5 } },
    jobinsec: { label: '직무불안정', short: '불안', n: 2, male: { h50: 50.1, h25: 66.7 }, female: { h50: 33.4, h25: 50.1 } },
    system:   { label: '조직체계',   short: '조직', n: 4, male: { h50: 50.1, h25: 66.7 }, female: { h50: 50.1, h25: 66.7 } },
    reward:   { label: '보상부적절', short: '보상', n: 3, male: { h50: 55.6, h25: 66.7 }, female: { h50: 55.6, h25: 66.7 } },
    culture:  { label: '직장문화',   short: '문화', n: 4, male: { h50: 41.7, h25: 50.1 }, female: { h50: 41.7, h25: 50.1 } }
  };
  const total = { male: { h50: 48.5, h25: 54.8 }, female: { h50: 50.1, h25: 55.7 } };

  /* reverse: true = 역코딩 문항(높은 점수가 낮은 스트레스) */
  const items = [
    { no: 1,  area: 'physenv',  reverse: false, text: '내 일은 위험하여 사고를 당할 가능성이 있다.' },
    { no: 2,  area: 'physenv',  reverse: false, text: '나는 불편한 자세로 오랫동안 일을 해야 한다.' },

    { no: 3,  area: 'demand',   reverse: false, text: '나는 일이 많아 항상 시간에 쫓기며 일한다.' },
    { no: 4,  area: 'demand',   reverse: false, text: '업무량이 현저하게 증가하였다.' },
    { no: 5,  area: 'demand',   reverse: true,  text: '업무 수행 중에 충분한 휴식(짬)이 주어진다.' },
    { no: 6,  area: 'demand',   reverse: false, text: '여러 가지 일을 동시에 해야 한다.' },

    { no: 7,  area: 'control',  reverse: true,  text: '내 업무는 창의력을 필요로 한다.' },
    { no: 8,  area: 'control',  reverse: true,  text: '내 업무를 수행하기 위해서는 높은 수준의 기술이나 지식이 필요하다.' },
    { no: 9,  area: 'control',  reverse: true,  text: '작업시간, 업무수행과정에서 내가 스스로 결정할 권한이 주어진다.' },
    { no: 10, area: 'control',  reverse: true,  text: '나의 업무량과 작업스케줄을 스스로 조절할 수 있다.' },

    { no: 11, area: 'relation', reverse: true,  text: '나의 상사는 업무를 수행하는데 도움을 준다.' },
    { no: 12, area: 'relation', reverse: true,  text: '나의 동료는 업무를 수행하는데 도움을 준다.' },
    { no: 13, area: 'relation', reverse: true,  text: '직장에서 내가 힘들 때 내가 힘들다는 것을 알아주고 이해해 주는 사람이 있다.' },

    { no: 14, area: 'jobinsec', reverse: false, text: '직장 사정이 불안하여 미래가 불확실하다.' },
    { no: 15, area: 'jobinsec', reverse: false, text: '나의 근무조건이나 상황에 바람직하지 못한 변화(예, 구조 조정)가 있었거나 있을 것으로 예상된다.' },

    { no: 16, area: 'system',   reverse: true,  text: '우리 직장은 근무 평가, 인사제도(예, 승진, 부서 배치) 등의 정책 결정 과정이 공정하고 합리적이다.' },
    { no: 17, area: 'system',   reverse: true,  text: '업무 수행에 필요한 인원, 공간, 시설, 장비, 훈련 등의 지원이 이루어지고 있다.' },
    { no: 18, area: 'system',   reverse: true,  text: '우리 부서와 타 부서 간에는 마찰이 없고 업무 협조가 잘 이루어진다.' },
    { no: 19, area: 'system',   reverse: true,  text: '업무 수행 과정에 나의 생각을 반영할 수 있는 기회와 통로가 있다.' },

    { no: 20, area: 'reward',   reverse: true,  text: '내가 쏟는 노력과 업적을 고려할 때, 나는 직장에서 제대로 존중과 신임을 받고 있다.' },
    { no: 21, area: 'reward',   reverse: true,  text: '내 사정이 앞으로 더 좋아질 것을 생각하면 힘든 줄 모르고 일하게 된다.' },
    { no: 22, area: 'reward',   reverse: true,  text: '나의 능력을 개발하고 발휘할 수 있는 기회가 주어진다.' },

    { no: 23, area: 'culture',  reverse: false, text: '회식 자리가 불편하다.' },
    { no: 24, area: 'culture',  reverse: false, text: '기준이나 일관성이 없는 상태로 업무지시를 받는다.' },
    { no: 25, area: 'culture',  reverse: false, text: '직장의 분위기가 권위적이고 수직적이다.' },
    { no: 26, area: 'culture',  reverse: false, text: '남성, 여성이라는 성적인 차이로 불이익을 받는다.' }
  ];

  /* 영역별 개선 권고 (고위험·잠재위험군 대상) */
  const advice = {
    physenv: {
      title: '물리적 환경 개선',
      items: [
        '작업환경측정 결과에 따른 유해요인(소음·분진·화학물질·고온 등) 우선 개선',
        '위험공정 자동화·국소배기·방음 등 공학적 대책 우선 적용',
        '보호구(안전모·방진·방음·보호장갑) 지급·착용 관리 및 정기 점검',
        '중량물·불편한 자세 작업은 작업대 높이·보조기구로 개선'
      ]
    },
    demand: {
      title: '업무량·일정 관리',
      items: [
        '초과근로 상한 관리와 업무 재분배로 1인당 업무량 조정',
        '작업량·작업일정 수립 시 해당 근로자의 의견 반영 (안전보건규칙 제669조 제2호)',
        '작업과 휴식을 적절히 배분 — 연속 작업 후 단축 휴식·순환작업 도입'
      ]
    },
    control: {
      title: '재량권·의사결정 참여',
      items: [
        '작업 순서·방법 결정에 현장 근로자 참여 확대',
        '직무교육·훈련으로 업무 숙련도 향상, 권한 위임 범위 명확화',
        '개선제안 제도를 운영하고 채택 건은 즉시 공유'
      ]
    },
    relation: {
      title: '상사·동료 지지체계',
      items: [
        '관리자 대상 커뮤니케이션 교육, 1:1 면담 정례화',
        '갈등 발생 시 조정 절차(중간관리자·인사·EAP) 안내',
        '팀 단위 협력 지표를 인사평가에 반영'
      ]
    },
    jobinsec: {
      title: '고용·조직 변화 소통',
      items: [
        '조직개편·인사제도 변경 시 사전 설명회와 질의응답 실시',
        '전환배치 대상자 대상 직무상담 및 재교육 지원',
        '비정규직·협력업체 근로자 포함 동일 기준 적용'
      ]
    },
    system: {
      title: '조직체계·자원 지원',
      items: [
        '평가·승진 기준을 문서화하여 공개하고 이의제기 절차 마련',
        '업무 수행에 필요한 인원·장비·공간 부족 항목 우선 해소',
        '부서 간 협의체·정기 조율 회의 운영'
      ]
    },
    reward: {
      title: '보상·인정 제도',
      items: [
        '노력과 성과에 대한 인정·포상 기준 명확화',
        '능력개발 기회(교육·자격) 제공 계획 수립',
        '보상 불균형 요인 진단 후 단계적 개선'
      ]
    },
    culture: {
      title: '직장문화 개선',
      items: [
        '회식·야근 강요 금지 원칙 명문화 및 전 직원 공지',
        '수평적 의사소통 교육, 지시는 서면·기준에 따라 전달',
        '성희롱·성차별 예방교육과 신고채널 운영 (연 1회 이상)'
      ]
    }
  };

  /* 샘플 응답 패턴 (데모용 · 26문항) */
  const samples = {
    low:  { name: 'A', label: '양호형', answers: [1, 2, 1, 2, 4, 2, 4, 4, 3, 4, 4, 4, 3, 1, 2, 4, 4, 3, 4, 4, 4, 3, 1, 1, 2, 1] },
    mid:  { name: 'B', label: '잠재위험형', answers: [3, 2, 2, 3, 2, 3, 2, 2, 3, 3, 3, 2, 3, 2, 3, 3, 2, 3, 2, 3, 3, 2, 2, 3, 3, 2] },
    high: { name: 'C', label: '고위험형', answers: [4, 3, 4, 4, 1, 4, 1, 1, 1, 1, 1, 1, 1, 4, 3, 1, 1, 1, 1, 1, 1, 1, 4, 4, 3, 4] }
  };

  return { areas, total, items, advice, samples };
})();
