/* 교과서 차례(미래엔 중학교 수학 1, 수학 2, 수학 3) 기준 단원 구성 */
M.areas = [
  { key: 'num', name: '수와 연산', color: '#0b74d1', deep: '#0b4f94' },
  { key: 'rel', name: '변화와 관계', color: '#0a7f8c', deep: '#075a63' },
  { key: 'geo', name: '도형과 측정', color: '#d24a2c', deep: '#9c3219' },
  { key: 'dat', name: '자료와 가능성', color: '#3d7f1e', deep: '#2b5c14' },
];
M.units = [
  { id: 'u1', grade: 3, no: 'Ⅰ', area: 'num', title: '실수와 그 계산', hook: '주먹도끼에 숨어 있는 비밀은?', pages: '10~47쪽',
    secs: ['1. 제곱근의 뜻', '2. 제곱근의 성질과 대소 관계', '3. 무리수와 실수', '4. 제곱근의 곱셈', '5. 제곱근의 나눗셈', '6. 제곱근의 덧셈과 뺄셈', '단원 마무리'] },
  { id: 'u2', grade: 3, no: 'Ⅱ', area: 'rel', title: '다항식의 곱셈과 인수분해', hook: '세탁 건조기의 조립과 분해', pages: '48~79쪽',
    secs: ['1. 다항식의 곱셈 1', '2. 다항식의 곱셈 2', '3. 인수분해의 뜻', '4. 다항식의 인수분해 1', '5. 다항식의 인수분해 2', '단원 마무리'] },
  { id: 'u3', grade: 3, no: 'Ⅲ', area: 'rel', title: '이차방정식', hook: '조선 시대에도 방정식을 풀었을까?', pages: '80~105쪽',
    secs: ['1. 이차방정식과 그 해', '2. 인수분해를 이용한 풀이', '3. 제곱근을 이용한 풀이', '4. 근의 공식을 이용한 풀이', '단원 마무리'] },
  { id: 'u4', grade: 3, no: 'Ⅳ', area: 'rel', title: '이차함수', hook: '자동차가 안전하게 멈추려면?', pages: '106~147쪽',
    secs: ['1. 이차함수의 뜻', '2. y=ax²의 그래프', '3~5. 그래프의 평행이동', '6. y=ax²+bx+c의 그래프', '단원 마무리'] },
  { id: 'u5', grade: 3, no: 'Ⅴ', area: 'geo', title: '삼각비', hook: '로봇 팔의 정밀한 작업 원리는?', pages: '148~177쪽',
    secs: ['1. 삼각비의 뜻', '2. 30°, 45°, 60°의 삼각비의 값', '3. 예각의 삼각비의 값', '4. 삼각비의 활용', '단원 마무리'] },
  { id: 'u6', grade: 3, no: 'Ⅵ', area: 'geo', title: '원의 성질', hook: '바이올린에서 원을 찾다!', pages: '178~207쪽',
    secs: ['1. 원의 현', '2. 원의 접선', '3. 원주각의 성질', '4. 원의 접선과 현이 이루는 각', '단원 마무리'] },
  { id: 'u7', grade: 3, no: 'Ⅶ', area: 'dat', title: '통계', hook: '집중 호우의 피해를 줄이려면?', pages: '208~231쪽',
    secs: ['1. 분산과 표준편차', '2. 상자그림', '3. 산점도와 상관관계', '단원 마무리'] },
];
M.units.push(
  { id: 'g2u1', grade: 2, no: 'Ⅰ', area: 'num', title: '유리수와 순환소수', hook: '끝없이 이어지는 소수에도 규칙이 있을까?', pages: '10~30쪽',
    secs: ['1. 유리수와 소수', '2. 유리수의 소수 표현', '3. 순환소수의 분수 표현', '단원 마무리'] },
  { id: 'g2u2', grade: 2, no: 'Ⅱ', area: 'rel', title: '식의 계산', hook: '종이를 몇 번 접으면 책상 높이가 될까?', pages: '32~60쪽',
    secs: ['1. 지수법칙 1', '2. 지수법칙 2', '3. 단항식의 곱셈과 나눗셈', '4. 다항식의 덧셈과 뺄셈', '5. 단항식과 다항식의 곱셈과 나눗셈', '단원 마무리'] },
  { id: 'g2u3', grade: 2, no: 'Ⅲ', area: 'rel', title: '일차부등식', hook: '몇 명부터 단체 입장권이 더 쌀까?', pages: '62~84쪽',
    secs: ['1. 부등식과 그 해', '2. 부등식의 성질', '3. 일차부등식의 풀이', '단원 마무리'] },
  { id: 'g2u4', grade: 2, no: 'Ⅳ', area: 'rel', title: '연립일차방정식', hook: '두 가지 조건을 한꺼번에 만족하는 답은?', pages: '86~104쪽',
    secs: ['1. 연립일차방정식과 그 해', '2. 연립일차방정식의 풀이', '단원 마무리'] },
  { id: 'g2u5', grade: 2, no: 'Ⅴ', area: 'rel', title: '일차함수', hook: '물탱크는 며칠 뒤에 바닥이 날까?', pages: '106~148쪽',
    secs: ['1. 함수', '2. 일차함수와 그 그래프', '3. 일차함수의 그래프의 절편', '4. 일차함수의 그래프의 기울기와 성질', '5. 일차함수의 식 구하기와 활용', '6. 일차함수와 일차방정식', '7. 일차함수의 그래프와 연립일차방정식', '단원 마무리'] },
  { id: 'g2u6', grade: 2, no: 'Ⅵ', area: 'geo', title: '삼각형과 사각형의 성질', hook: '세 마을에서 똑같이 먼 곳은 어디일까?', pages: '150~190쪽',
    secs: ['1. 이등변삼각형의 성질', '2. 직각삼각형의 합동 조건', '3. 삼각형의 외심', '4. 삼각형의 내심', '5. 평행사변형의 성질', '6. 평행사변형이 되는 조건', '7. 여러 가지 사각형의 성질', '단원 마무리'] },
  { id: 'g2u7', grade: 2, no: 'Ⅶ', area: 'geo', title: '도형의 닮음과 피타고라스 정리', hook: '그림자만 재고도 건물 높이를 알 수 있을까?', pages: '192~228쪽',
    secs: ['1. 닮은 도형', '2. 삼각형의 닮음 조건', '3. 평행선 사이의 선분의 길이의 비', '4. 삼각형의 무게중심', '5. 피타고라스 정리', '단원 마무리'] },
  { id: 'g2u8', grade: 2, no: 'Ⅷ', area: 'dat', title: '경우의 수와 확률', hook: '이 게임, 정말 공평할까?', pages: '230~257쪽',
    secs: ['1. 사건과 경우의 수', '2. 확률의 뜻', '3. 확률의 기본 성질', '4. 확률의 계산', '단원 마무리'] },
);
M.units.push(
  { id: 'g1u1', grade: 1, no: 'Ⅰ', area: 'num', title: '소인수분해', hook: '더 쪼갤 수 없는 수는 무엇일까?', pages: '10~29쪽',
    secs: ['1. 소수와 합성수', '2. 소인수분해', '3. 최대공약수와 최소공배수', '단원 마무리'] },
  { id: 'g1u2', grade: 1, no: 'Ⅱ', area: 'num', title: '정수와 유리수', hook: '0보다 작은 수는 어디에 쓰일까?', pages: '30~71쪽',
    secs: ['1. 정수와 유리수', '2. 정수와 유리수의 대소 관계', '3. 정수와 유리수의 덧셈', '4. 정수와 유리수의 뺄셈', '5. 정수와 유리수의 곱셈', '6. 정수와 유리수의 나눗셈', '단원 마무리'] },
  { id: 'g1u3', grade: 1, no: 'Ⅲ', area: 'rel', title: '문자와 식', hook: '아직 모르는 수를 어떻게 알아낼까?', pages: '72~107쪽',
    secs: ['1. 문자의 사용과 식의 값', '2. 일차식과 수의 곱셈, 나눗셈', '3. 일차식의 덧셈과 뺄셈', '4. 등식과 방정식', '5. 일차방정식의 풀이', '단원 마무리'] },
  { id: 'g1u4', grade: 1, no: 'Ⅳ', area: 'rel', title: '좌표평면과 그래프', hook: '숫자 두 개로 내 자리를 알려 줄 수 있을까?', pages: '108~139쪽',
    secs: ['1. 순서쌍과 좌표', '2. 그래프', '3. 정비례', '4. 반비례', '단원 마무리'] },
  { id: 'g1u5', grade: 1, no: 'Ⅴ', area: 'geo', title: '기본 도형과 작도', hook: '눈금 없는 자로도 똑같이 그릴 수 있을까?', pages: '140~181쪽',
    secs: ['1. 점, 선, 면', '2. 각', '3. 위치 관계', '4. 평행선의 성질', '5. 간단한 도형의 작도', '6. 삼각형의 작도', '7. 삼각형의 합동 조건', '단원 마무리'] },
  { id: 'g1u6', grade: 1, no: 'Ⅵ', area: 'geo', title: '평면도형의 성질', hook: '피자 한 조각의 넓이는 어떻게 구할까?', pages: '182~209쪽',
    secs: ['1. 다각형', '2. 삼각형의 내각과 외각', '3. 다각형의 내각과 외각의 크기의 합', '4. 원과 부채꼴', '5. 부채꼴의 호의 길이와 넓이', '단원 마무리'] },
  { id: 'g1u7', grade: 1, no: 'Ⅶ', area: 'geo', title: '입체도형의 성질', hook: '빙글 돌리면 어떤 모양이 될까?', pages: '210~241쪽',
    secs: ['1. 다면체', '2. 회전체', '3. 기둥과 뿔의 부피', '4. 기둥과 뿔의 겉넓이', '5. 구의 부피와 겉넓이', '단원 마무리'] },
  { id: 'g1u8', grade: 1, no: 'Ⅷ', area: 'dat', title: '자료의 정리와 해석', hook: '우리 반을 숫자 하나로 나타낸다면?', pages: '242~275쪽',
    secs: ['1. 대푯값', '2. 줄기와 잎 그림', '3. 도수분포표와 히스토그램', '4. 상대도수와 그 그래프', '5. 통계적 문제해결', '단원 마무리'] },
);
/* 학년: 첫 화면에서 고르고, 고른 학년은 이 컴퓨터가 기억한다 */
M.grades = [
  { g: 1, name: '중학교 1학년', short: '1학년', book: '중학교 수학 1' },
  { g: 2, name: '중학교 2학년', short: '2학년', book: '중학교 수학 2' },
  { g: 3, name: '중학교 3학년', short: '3학년', book: '중학교 수학 3' },
];
M.grade = (() => { try { const v = +localStorage.getItem('jm-grade'); return M.grades.some((x) => x.g === v) ? v : 3; } catch (e) { return 3; } })();
M.setGrade = (g) => { g = +g; if (!M.grades.some((x) => x.g === g)) return; M.grade = g; try { localStorage.setItem('jm-grade', g); } catch (e) {} };
M.gradeInfo = (g) => M.grades.find((x) => x.g === (g || M.grade));
M.gradeUnits = (g) => M.units.filter((u) => u.grade === (g || M.grade));
M.unitOf = (id) => M.units.find((u) => u.id === id);
M.gradeActs = (g) => Object.values(M.acts).filter((a) => { const u = M.unitOf(a.unit); return u && u.grade === (g || M.grade); });
M.gradeSeg = (onCh) => M.h('div', { class: 'gseg', role: 'group', 'aria-label': '학년' }, M.grades.map((x) => M.h('button', { class: x.g === M.grade ? 'on' : '', 'aria-pressed': x.g === M.grade ? 'true' : 'false', onclick: () => { if (x.g === M.grade) return; M.setGrade(x.g); onCh && onCh(x.g); } }, x.short)));
M.kinds = {
  op: { label: '조작', color: '#6fdcc0' },
  game: { label: '게임', color: '#ffab98' },
  step: { label: '풀이', color: '#a9c8ff' },
  quiz: { label: '퀴즈', color: '#ffd766' },
  team: { label: '협동', color: '#7fd0fb' },
  live: { label: '휴대폰', color: '#c9b6ff' },
};
