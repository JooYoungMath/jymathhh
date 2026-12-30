/* 추가 콘텐츠 (v17): 오답 탐정, 5분 시작 문제, 출구 티켓, 채점관, 친구 문제, 방탈출 + 단원 활동 4개 */
(function () {
  const { h, s } = M;
  const r = M.r, fr = M.fr, R = M.rand, P = M.pick, mn = M.minus;
  const L = M.liveApps, S = (x) => M.safeHTML(x);
  M.toolPages = M.toolPages || {};
  const INK = '#112135';
  const MARK = ['①', '②', '③', '④', '⑤', '⑥'];
  const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nameOf = (c) => (c ? c.name || '학생 ' + c.no : '나간 학생');
  const rec = (o) => { try { M.rec && M.rec.add(o); M.cheer('기록했어요', 'info'); } catch (e) {} };
  const fmtT = (sec) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  const nid = (p) => p + Date.now().toString(36) + R(10, 99);
  const top = (el, api, ...ctl) => { const t = h('div', { class: 'lh-top' }, M.live.panel(api, { small: true }), h('div', { class: 'lh-ctl' }, ...ctl)); el.append(t); return t; };
  const big = (t, c) => h('div', { class: 'lv-big ' + (c || '') }, t);
  const toInt = (v) => { const t = String(v == null ? '' : v).trim().replace(/−/g, '-').replace(/,/g, ''); return /^-?\d+(\.\d+)?$/.test(t) ? +t : null; };
  const uNo = (id) => M.units.find((u) => u.id === id).no;
  /* 단원 고르기 칩 */
  function unitChips(set, key, onCh) {
    const box = h('div', { class: 'lh-chips' });
    const draw = () => { M.clear(box); M.gradeUnits().forEach((u) => box.append(h('button', { class: 'lh-chip' + (set.has(u.id) ? ' on' : ''), onclick: () => { if (set.has(u.id)) { if (set.size > 1) set.delete(u.id); } else set.add(u.id); if (key) LS.set(key, [...set]); draw(); onCh && onCh(); } }, u.no + ' ' + u.title))); };
    draw();
    return box;
  }
  const savedUnits = (key) => { const a = LS.get(key, null), us = M.gradeUnits(); const ok = Array.isArray(a) ? a.filter((x) => us.some((u) => u.id === x)) : []; return new Set(ok.length ? ok : [us[0].id]); };

  /* ================= 숫자가 바뀌는 문제 은행 (답은 모두 정수) ================= */
  const quad = (b, c) => M.poly([[1, 'x²'], [b, 'x'], [c, '']]);
  const br = (k) => (k > 0 ? '(x + ' + k + ')' : '(x − ' + -k + ')');
  const GEN = {
    u1: [
      () => { const k = R(6, 15); return { q: `${r(k * k)}의 값은?`, n: k }; },
      () => { const k = R(3, 12); return { q: `${r('(−' + k + ')²')}의 값은?`, n: k }; },
      () => { const a = R(2, 5), b = P([2, 3, 5, 6, 7]); return { q: `${r(b, a)} = ${r('□')}일 때, □에 알맞은 수는?`, n: a * a * b }; },
      () => { const a = R(2, 6), b = P([2, 3, 5, 7]); return { q: `${r(a * a * b)} = □${r(b)}일 때, □에 알맞은 자연수는?`, n: a }; },
      () => { const b = P([2, 3, 5, 7]), x = R(3, 9), y = R(2, 8), z = R(2, x + y - 2); return { q: `${r(b, x)} + ${r(b, y)} − ${r(b, z)} = □${r(b)}일 때, □에 알맞은 수는?`, n: x + y - z }; },
      () => { const b = P([2, 3, 5, 7]), k = R(2, 6); return { q: `${fr(k * b, r(b))}의 분모를 유리화하면 □${r(b)}이다. □에 알맞은 수는?`, n: k }; },
      () => { const [a, b, n] = P([[2, 8, 4], [2, 18, 6], [3, 12, 6], [3, 27, 9], [5, 20, 10], [2, 32, 8], [6, 24, 12]]); return { q: `${r(a)} × ${r(b)}의 값은?`, n }; },
      () => { const f = R(3, 9), N = R(f * f + 1, (f + 1) * (f + 1) - 1); return { q: `${r(N)}보다 작은 정수 중에서 가장 큰 수는?`, n: f }; },
    ],
    u2: [
      () => { const a = R(3, 9); return { q: `(x + ${a})² = x² + □x + ${a * a}일 때, □에 알맞은 수는?`, n: 2 * a }; },
      () => { const b = R(2, 6), a = R(b + 1, 9); return { q: `(x + ${a})(x − ${b})의 전개식에서 x의 계수는?`, n: a - b }; },
      () => { const k = R(3, 10); return { q: `x² + ${2 * k}x + □가 완전제곱식이 되도록 하는 □의 값은?`, n: k * k }; },
      () => { const n = P([30, 50, 100]), d = R(1, 4); return { q: `곱셈 공식으로 계산하면 ${n + d} × ${n - d}의 값은?`, n: n * n - d * d }; },
      () => { const a = R(2, 7), b = R(2, 9); return { q: `${quad(a + b, a * b)} = (x + ${a})(x + □)일 때, □에 알맞은 수는?`, n: b }; },
      () => { const p = R(51, 74); return { q: `${p}² − ${100 - p}²의 값은?`, n: 100 * (2 * p - 100) }; },
      () => { const k = R(4, 11); return { q: `x² − ${k * k} = (x + □)(x − □)일 때, □에 공통으로 들어갈 자연수는?`, n: k }; },
    ],
    u3: [
      () => { const a = R(1, 5), b = R(a + 1, 9); return { q: `${quad(-(a + b), a * b)} = 0의 두 근 중 큰 근은?`, n: b }; },
      () => { const p = R(1, 6), k = R(2, 6); return { q: `(x − ${p})² = ${k * k}의 두 근 중 큰 근은?`, n: p + k }; },
      () => { const a = R(2, 5), b = R(a + 1, 9); return { q: `x² + kx − ${a * b} = 0의 한 근이 x = ${a}일 때, k의 값은?`, n: b - a }; },
      () => { const k = R(2, 9); return { q: `x² − ${2 * k}x + □ = 0이 중근을 가질 때, □에 알맞은 수는?`, n: k * k }; },
      () => { const b = P([3, 5, 7]), c = R(1, 2); return { q: `x² + ${b}x + ${c} = 0을 근의 공식으로 풀 때, 근호 안의 수 b² − 4ac의 값은?`, n: b * b - 4 * c }; },
      () => { const k = R(5, 14); return { q: `연속하는 두 자연수의 곱이 ${k * (k + 1)}일 때, 작은 수는?`, n: k }; },
      () => { const w = R(3, 9), d = R(2, 5); return { q: `가로가 세로보다 ${d} cm 긴 직사각형의 넓이가 ${w * (w + d)} cm²일 때, 세로는 몇 cm인가?`, n: w }; },
    ],
    u4: [
      () => { const p = R(1, 6), q = R(1, 7); return { q: `y = ${quad(-2 * p, p * p + q)}의 그래프에서 꼭짓점의 x좌표는?`, n: p }; },
      () => { const p = R(1, 5), q = R(1, 9); return { q: `y = ${quad(-2 * p, p * p + q)}의 그래프에서 꼭짓점의 y좌표는?`, n: q }; },
      () => { const a = R(2, 5), m = R(2, 4); return { q: `y = ax²의 그래프가 점 (${m}, ${a * m * m})을 지날 때, a의 값은?`, n: a }; },
      () => { const a = R(2, 4), p = R(1, 3), q = R(1, 6); return { q: `y = ${a}(x − ${p})² + ${q}의 그래프가 y축과 만나는 점의 y좌표는?`, n: a * p * p + q }; },
      () => { const p = R(2, 6), q = R(1, 7), a = R(2, 5); return { q: `y = ${a}x²의 그래프를 x축 방향으로 ${p}, y축 방향으로 ${q}만큼 평행이동하면 꼭짓점은 (m, n)이다. m + n의 값은?`, n: p + q }; },
      () => { const a = R(2, 4), x = R(2, 4), c = R(1, 7); return { q: `f(x) = ${a}x² − ${c}일 때, f(${x})의 값은?`, n: a * x * x - c }; },
    ],
    u5: [
      () => { const k = R(3, 12); return { q: `${2 * k} × sin 30°의 값은?`, n: k }; },
      () => { const a = R(2, 9), b = R(2, 9); return { q: `${a} × tan 45° + ${2 * b} × cos 60°의 값은?`, n: a + b }; },
      () => { const k = R(2, 6); return { q: `∠C = 90°인 직각삼각형 ABC에서 AB = ${5 * k}, sin A = ${fr(3, 5)}일 때, BC의 길이는?`, n: 3 * k }; },
      () => { const k = R(2, 6); return { q: `나무에서 ${4 * k} m 떨어진 지점에서 나무 꼭대기를 올려본각의 크기를 A라 하면 tan A = ${fr(3, 4)}이다. 나무의 높이는 몇 m인가? (눈높이는 생각하지 않는다)`, n: 3 * k }; },
      () => { const i = R(2, 6), j = R(2, 6); return { q: `두 변의 길이가 ${2 * i}, ${2 * j}이고 끼인각의 크기가 30°인 삼각형의 넓이는?`, n: i * j }; },
      () => { const k = R(2, 6); return { q: `${r(3, k)} × tan 60°의 값은?`, n: 3 * k }; },
    ],
    u6: [
      () => { const k = R(1, 4); return { q: `반지름의 길이가 ${5 * k}인 원의 중심에서 ${3 * k}만큼 떨어진 현의 길이는?`, n: 8 * k }; },
      () => { const k = R(25, 70); return { q: `한 호에 대한 중심각의 크기가 ${2 * k}°일 때, 그 호에 대한 원주각의 크기는 몇 도인가?`, n: k }; },
      () => { const k = R(25, 70); return { q: `한 호에 대한 원주각의 크기가 ${k}°일 때, 그 호에 대한 중심각의 크기는 몇 도인가?`, n: 2 * k }; },
      () => { const k = R(20, 45); return { q: `원 밖의 점 P에서 원에 그은 두 접선의 접점을 A, B라 하자. ∠APB = ${2 * k}°일 때, ∠PAB의 크기는 몇 도인가?`, n: 90 - k }; },
      () => { const [a, b, c] = P([[5, 12, 13], [8, 15, 17], [3, 4, 5], [6, 8, 10], [9, 12, 15]]); return { q: `반지름의 길이가 ${a}인 원의 중심 O에서 ${c}만큼 떨어진 점 P가 있다. P에서 이 원에 그은 접선의 길이는?`, n: b }; },
      () => { const a = R(35, 60), b = R(40, 75); return { q: `원 위의 세 점 A, B, C에서 ∠BAC = ${a}°, ∠ABC = ${b}°이다. 점 C에서의 접선 위에 직선 BC를 기준으로 A와 반대쪽에 점 T를 잡을 때, ∠BCT의 크기는 몇 도인가?`, n: a }; },
    ],
    u7: [
      () => { const m = R(5, 12), a = R(1, 4), b = R(1, 4); const d = M.shuffle([m - a, m + a, m - b, m + b]); return { q: `자료 ${d.join(', ')}의 평균은?`, n: m }; },
      () => { const m = R(8, 14), a = R(1, 5), b = a + 2 * R(0, 1); const d = M.shuffle([m - a, m + a, m - b, m + b]); return { q: `자료 ${d.join(', ')}의 분산은? (평균은 ${m})`, n: (a * a + b * b) / 2 }; },
      () => { const k = R(2, 9); return { q: `어떤 자료의 분산이 ${k * k}일 때, 표준편차는?`, n: k }; },
      () => { const a = R(1, 6), b = R(1, 6), c = R(1, 4), n = a + b - c + 0; return n > 0 ? { q: `다섯 개의 변량의 편차가 −${a}, −${b}, ${c}, x, 0일 때, x의 값은?`, n } : GEN.u7[3](); },
      () => { const a = R(2, 5), v = [a, a + R(1, 2), a + 3, a + 5, a + 6 + R(0, 1), a + 9]; return { q: `자료 ${v.join(', ')}의 중앙값은?`, n: (v[2] + v[3]) / 2 }; },
      () => { const a = R(2, 6), v = [a, a + 2, a + 3, a + 5, a + 8, a + 9]; return { q: `자료 ${v.join(', ')}의 제3사분위수는?`, n: v[4] }; },
    ],
  };
  const genOf = (units) => { const u = P([...units]); return { u, f: P(GEN[u]) }; };
  /* 서로 다른 유형으로 k문제 */
  function pickTypes(units, k) {
    const all = []; [...units].forEach((u) => GEN[u].forEach((f) => all.push({ u, f })));
    return M.shuffle(all).slice(0, k);
  }
  M.genBank = GEN;

  /* ================= 1. 오답 탐정 ================= */
  /* [단원, 문제, 풀이 줄들, 처음 틀린 줄(-1이면 없음), 왜 틀렸나, 바른 풀이] */
  const CASES = [
    ['u1', `${r('(−3)²')} + ${r('4²')}을 계산하기`, ['= (−3) + 4', '= 1'], 0, `${r('a²')}은 a가 음수이면 −a예요. 제곱근의 값은 음수가 될 수 없어요.`, `${r('(−3)²')} = 3이므로 3 + 4 = 7`],
    ['u1', `${r(12)} + ${r(27)}을 계산하기`, [`= ${r(3, 2)} + ${r(3, 3)}`, `= ${r(6, 5)}`], 1, '동류항처럼 계수끼리만 더하고 근호 안의 수는 그대로 둬요.', `(2 + 3)${r(3)} = ${r(3, 5)}`],
    ['u1', `${fr(6, r(3))}의 분모를 유리화하기`, [`= ${fr('6 × ' + r(3), r(3) + ' × ' + r(3))}`, `= ${fr(r(3, 6), 3)}`, `= ${r(3, 3)}`], 2, '분자의 계수 6을 분모 3으로 나누면 2예요.', `${fr(r(3, 6), 3)} = ${r(3, 2)}`],
    ['u1', `a &lt; 0일 때, ${r('a²')} + a를 간단히 하기`, [`${r('a²')} = a이므로`, `${r('a²')} + a = a + a`, '= 2a'], 0, `a &lt; 0이면 ${r('a²')} = −a예요. a = −5를 넣어 보면 ${r(25)} = 5 = −(−5)이지요.`, '−a + a = 0'],
    ['u1', `${r(50)} − ${r(8)}을 계산하기`, [`= ${r(2, 5)} − ${r(2, 2)}`, `= ${r(2, 3)}`], -1, '근호 밖으로 꺼낸 다음, 같은 무리수끼리 계수를 뺐어요. 모두 맞아요.', `${r(2, 3)}`],
    ['u2', '(x + 3)²을 전개하기', ['= x² + 3²', '= x² + 9'], 0, '가운데 항 2 × x × 3이 빠졌어요. 한 변이 x + 3인 정사각형을 네 조각으로 나누어 보세요.', 'x² + 6x + 9'],
    ['u2', 'x² − 5x − 6을 인수분해하기', ['곱이 −6, 합이 −5인 두 정수를 찾는다', '두 수는 −2와 −3이다', '따라서 (x − 2)(x − 3)'], 1, '(−2) × (−3) = 6이에요. 곱이 음수이면 두 수의 부호가 달라요.', '두 수는 −6과 1이므로 (x − 6)(x + 1)'],
    ['u2', '2x² − 8을 인수분해하기', ['= 2(x² − 4)', '= 2(x − 2)²'], 1, 'x² − 4는 제곱의 차예요. 완전제곱식 (x − 2)²은 x² − 4x + 4지요.', '2(x + 2)(x − 2)'],
    ['u2', '(3x − 2)²을 전개하기', ['= (3x)² − 2 × 3x × 2 + 2²', '= 3x² − 12x + 4'], 1, '(3x)²은 3도 함께 제곱해서 9x²이에요.', '9x² − 12x + 4'],
    ['u2', '(2x − 1)(x + 4)를 전개하기', ['= 2x² + 8x − x − 4', '= 2x² + 7x − 4'], -1, '네 번 곱하고 동류항을 정리했어요. 모두 맞아요.', '2x² + 7x − 4'],
    ['u3', 'x² = 5x를 풀기', ['양변을 x로 나누면 x = 5', '따라서 해는 x = 5'], 0, 'x가 0일 수도 있어서 x로 나누면 안 돼요. 해 하나를 잃어버려요.', 'x² − 5x = 0, x(x − 5) = 0이므로 x = 0 또는 x = 5'],
    ['u3', '(x − 2)(x − 3) = 2를 풀기', ['x − 2 = 2 또는 x − 3 = 2', 'x = 4 또는 x = 5'], 0, 'AB = 0일 때만 A = 0 또는 B = 0으로 나눌 수 있어요. 오른쪽을 먼저 0으로 만들어요.', 'x² − 5x + 4 = 0, (x − 1)(x − 4) = 0이므로 x = 1 또는 x = 4'],
    ['u3', '(x + 1)² = 7을 풀기', [`x + 1 = ${r(7)}`, `x = −1 + ${r(7)}`], 0, '제곱해서 7이 되는 수는 양수와 음수 두 개예요.', `x + 1 = ±${r(7)}이므로 x = −1 ± ${r(7)}`],
    ['u3', 'x² − 4x − 2 = 0을 근의 공식으로 풀기', ['a = 1, b = −4, c = −2', `x = ${fr('−4 ± ' + r('16 + 8'), 2)}`, `x = −2 ± ${r(6)}`], 1, 'b = −4이므로 −b = 4예요. 분자의 첫 수는 −b지요.', `x = ${fr('4 ± ' + r(24), 2)} = 2 ± ${r(6)}`],
    ['u3', 'x² + 6x + 4 = 0을 완전제곱식으로 풀기', ['x² + 6x = −4', 'x² + 6x + 9 = −4 + 9', '(x + 3)² = 5', `x = −3 ± ${r(5)}`], -1, '양변에 같은 수 9를 더했고, 제곱근도 두 개 모두 썼어요.', `x = −3 ± ${r(5)}`],
    ['u4', 'y = 2(x + 3)² − 1의 꼭짓점 구하기', ['y = 2(x − p)² + q와 비교하면 p = 3, q = −1', '따라서 꼭짓점은 (3, −1)'], 0, 'x + 3 = x − (−3)이므로 p = −3이에요.', '꼭짓점은 (−3, −1)'],
    ['u4', 'y = x² − 4x + 1을 y = (x − p)² + q 꼴로 바꾸기', ['= (x² − 4x + 4) + 1', '= (x − 2)² + 1'], 0, '4를 더했으면 4를 다시 빼야 처음 식과 같아요.', '(x² − 4x + 4) − 4 + 1 = (x − 2)² − 3'],
    ['u4', 'y = −x² + 6x − 5를 y = a(x − p)² + q 꼴로 바꾸기', ['= −(x² − 6x) − 5', '= −(x² − 6x + 9 − 9) − 5', '= −(x − 3)² − 9 − 5', '= −(x − 3)² − 14'], 2, '괄호 안의 −9가 밖으로 나올 때 앞의 −1이 곱해져서 +9가 돼요.', '−(x − 3)² + 9 − 5 = −(x − 3)² + 4'],
    ['u4', 'y = −2x²과 y = x²의 그래프 중 폭이 넓은 것 찾기', ['x²의 계수를 비교하면 −2 &lt; 1이다', '계수가 작을수록 그래프의 폭이 넓다', '따라서 y = −2x²의 폭이 더 넓다'], 1, '폭은 계수의 절댓값으로 정해져요. 부호는 볼록한 방향만 정하지요.', '|−2| > |1|이므로 y = x²의 폭이 더 넓다'],
    ['u4', 'y = 3x²의 그래프를 x축 방향으로 −2, y축 방향으로 4만큼 평행이동하기', ['x 대신 x − (−2) = x + 2를 넣는다', 'y = 3(x + 2)² + 4'], -1, '왼쪽으로 옮기면 괄호 안이 x + 2가 되는 것이 맞아요.', 'y = 3(x + 2)² + 4'],
    ['u5', '∠C = 90°, AC = 4, BC = 3인 직각삼각형 ABC에서 sin A 구하기', [`AB = ${r('4² + 3²')} = 5`, `sin A = ${fr('AC', 'AB')} = ${fr(4, 5)}`], 1, 'sin A는 각 A와 마주 보는 변(높이)을 빗변으로 나눈 값이에요. AC는 각 A에 붙어 있는 변이지요.', `sin A = ${fr('BC', 'AB')} = ${fr(3, 5)}`],
    ['u5', '2 × sin 30°의 값 구하기', ['= sin 60°', `= ${fr(r(3), 2)}`], 0, '각이 2배가 되어도 sin 값은 2배가 되지 않아요.', `2 × ${fr(1, 2)} = 1`],
    ['u5', '∠C = 90°, AB = 10, ∠A = 60°일 때 BC의 길이 구하기', [`sin 60° = ${fr('BC', 10)}`, 'BC = 10 × sin 60°', `= 10 × ${fr(1, 2)} = 5`], 2, `sin 60°는 ${fr(r(3), 2)}이고, ${fr(1, 2)}은 cos 60°예요.`, `BC = 10 × ${fr(r(3), 2)} = ${r(3, 5)}`],
    ['u5', '두 변이 6, 8이고 끼인각이 30°인 삼각형의 넓이 구하기', ['높이 = 6 × sin 30° = 3', '넓이 = 8 × 3 = 24'], 1, '삼각형의 넓이에는 ' + fr(1, 2) + '이 곱해져요. 8 × 3은 평행사변형의 넓이지요.', `${fr(1, 2)} × 8 × 3 = 12`],
    ['u6', '반지름이 5인 원에서 중심과의 거리가 3인 현 AB의 길이 구하기', ['중심 O에서 AB에 내린 수선의 발을 M이라 한다', `AM = ${r('5² − 3²')} = 4`, '따라서 AB = 4'], 2, '4는 현의 절반인 AM의 길이예요.', 'AB = 2AM = 8'],
    ['u6', '중심각 ∠AOB = 80°일 때 호 AB에 대한 원주각 ∠APB 구하기', ['원주각의 크기는 중심각의 크기의 2배이다', '∠APB = 2 × 80° = 160°'], 0, '거꾸로예요. 원주각이 중심각의 ' + fr(1, 2) + '이에요.', `∠APB = ${fr(1, 2)} × 80° = 40°`],
    ['u6', '반지름이 5인 원의 중심 O에서 13만큼 떨어진 점 P에서 그은 접선 PA의 길이 구하기', ['접선은 접점을 지나는 반지름에 수직이므로 ∠OAP = 90°', `PA = ${r('13² + 5²')}`, `= ${r(194)}`], 1, '빗변은 OP = 13이에요. PA는 직각을 낀 변이므로 빼야 해요.', `PA = ${r('13² − 5²')} = ${r(144)} = 12`],
    ['u6', '원 밖의 점 P에서 그은 두 접선의 접점이 A, B이고 ∠APB = 50°일 때 ∠PAB 구하기', ['PA = PB이므로 삼각형 PAB는 이등변삼각형이다', '∠PAB = (180° − 50°) ÷ 2', '= 65°'], -1, '두 접선의 길이가 같다는 성질을 바르게 썼어요.', '65°'],
    ['u7', '자료 2, 4, 9의 분산 구하기', ['평균은 (2 + 4 + 9) ÷ 3 = 5', '편차는 −3, −1, 4', '분산은 (−3 − 1 + 4) ÷ 3 = 0'], 2, '편차의 합은 언제나 0이에요. 분산은 편차를 제곱해서 평균을 내요.', `(9 + 1 + 16) ÷ 3 = ${fr(26, 3)}`],
    ['u7', '평균이 같은 두 반의 표준편차가 A반 5점, B반 8점일 때 성적이 더 고른 반 찾기', ['표준편차가 클수록 변량이 평균에서 멀리 흩어져 있다', '따라서 B반의 성적이 더 고르다'], 1, '고르다는 것은 평균 가까이에 모여 있다는 뜻이에요. 표준편차가 작은 쪽이지요.', 'A반의 성적이 더 고르다'],
    ['u7', '자료 3, 5, 6, 8, 9, 12의 사분위수 구하기', ['제2사분위수(중앙값)는 (6 + 8) ÷ 2 = 7', '제1사분위수는 3, 5, 6의 중앙값 5', '제3사분위수는 8, 9, 12의 중앙값 9'], -1, '자료를 아래쪽 절반과 위쪽 절반으로 바르게 나누었어요.', '5, 7, 9'],
    ['u7', '산점도의 점들이 오른쪽 아래로 향할 때 상관관계 말하기', ['한 변량이 커질수록 다른 변량은 대체로 작아진다', '따라서 양의 상관관계가 있다'], 1, '한쪽이 커질 때 다른 쪽이 작아지면 음의 상관관계예요.', '음의 상관관계가 있다'],
  ];
  M.detectCases = CASES;
  function detectPage(el) {
    const units = savedUnits('jm-det-u');
    const st = { c: null, q: null, ans: new Map(), rev: null, deck: [], n: 0, hit: 0, tot: 0, miss: new Set() };
    const api = M.live.host({
      app: 'poll', el,
      welcome: (c) => ({ title: '오답 탐정', q: st.q, mine: st.ans.get(c.cid), rev: st.rev }),
      onMsg: (c, m) => { if (m.t === 'a' && st.q && m.id === st.q.id && !st.rev) { st.ans.set(c.cid, m.v | 0); draw(); } },
      onRoster: () => draw(),
    });
    const next = () => {
      if (!st.deck.length) st.deck = M.shuffle(CASES.filter((c) => units.has(c[0])));
      st.c = st.deck.pop(); st.ans.clear(); st.rev = null; st.miss.clear(); st.n++;
      const ch = st.c[2].concat(['틀린 줄이 없어요']);
      st.q = { id: nid('d'), kind: 'choice', n: ch.length, html: '처음으로 틀린 줄은?<br>' + st.c[1], choices: ch, top: st.n + '번째 사건' };
      api.bcast({ t: 'q', q: st.q }); draw();
    };
    const key = () => (st.c[3] < 0 ? st.c[2].length : st.c[3]);
    const reveal = () => {
      if (!st.c || st.rev) return;
      st.ans.forEach((v) => { st.tot++; if (v === key()) st.hit++; });
      st.rev = { t: 'rev', id: st.q.id, a: key(), ex: st.c[4] }; api.bcast(st.rev); draw();
    };
    const guess = (k) => { if (st.rev) return; if (k === key()) { M.cheer('범인을 찾았어요!'); reveal(); } else { st.miss.add(k); M.cheer('그 줄은 범인이 아니에요', 'bad'); draw(); } };
    const stage = h('div');
    const nextB = M.btn('첫 사건 열기', next, 'primary');
    top(el, api, h('div', { class: 'lh-sub', style: { margin: 0 } }, '사건이 일어난 단원'), unitChips(units, 'jm-det-u', () => { st.deck = []; }),
      h('div', { class: 'lh-row' }, nextB, M.btn('범인 공개', reveal), M.btn('기록 저장', () => { if (st.tot) rec({ type: '오답 탐정', title: '오답 탐정', summary: `사건 ${st.n}개 · 정답률 ${Math.round(st.hit / st.tot * 100)}%` }); else M.cheer('아직 모인 답이 없어요', 'bad'); }, 'ghost')));
    el.append(stage);
    function draw() {
      M.clear(stage); nextB.innerHTML = st.c ? '다음 사건 ▶' : '첫 사건 열기';
      if (!st.c) { stage.append(M.info('풀이 속 어느 줄에서 처음 틀렸는지 찾아요. 휴대폰 없이 할 때는 학생이 말한 줄을 화면에서 눌러 주세요. 틀린 줄이 없는 사건도 섞여 있어요.')); return; }
      const [u, prob, lines, , why, fix] = st.c, k0 = key();
      const cnt = Array(lines.length + 1).fill(0); st.ans.forEach((v) => { if (cnt[v] != null) cnt[v]++; });
      const row = (html, k, none) => h('button', { class: 'mo-line' + (none ? ' none' : '') + (st.rev ? (k === k0 ? (none ? ' ok' : ' bad') : ' dim') : st.miss.has(k) ? ' miss' : ''), onclick: () => guess(k) },
        h('b', null, MARK[k]), h('span', { html }), st.rev && st.ans.size ? h('em', null, cnt[k] + '명') : null, st.rev && k === k0 && !none ? h('i', { class: 'mo-stamp' }, '범인') : null);
      stage.append(h('div', { class: 'mo-case' },
        h('div', { class: 'mo-casehd' }, h('span', null, st.n + '번째 사건 · ' + uNo(u) + '단원'), h('span', null, `응답 ${st.ans.size} / 접속 ${api.on.length}명`)),
        h('div', { class: 'mo-prob', html: prob }),
        h('div', { class: 'mo-lines' }, lines.map((t, k) => row(t, k)), row('틀린 줄이 없어요', lines.length, true)),
        st.rev ? h('div', { class: 'mo-why' }, h('p', { html: '<b>수사 결과</b> ' + why }), h('p', { html: '<b>바른 풀이</b> ' + fix })) : null));
    }
    draw();
    return () => api.close();
  }
  M.toolPages.detect = { title: '오답 탐정', byGrade: true, desc: () => `틀린 풀이를 보고 처음으로 틀린 줄을 찾아요. ${M.gradeInfo().short} 사건 ${CASES.filter((c) => M.unitOf(c[0]).grade === M.grade).length}개가 단원별로 들어 있고, 틀린 줄이 없는 사건도 섞여 있어요.`, mount: detectPage };

  /* ================= 2. 5분 시작 문제 ================= */
  function warmPage(el) {
    const units = savedUnits('jm-warm-u');
    let types = [], qs = [], open = new Set();
    const tm = M.timer(300);
    const list = h('div', { class: 'mo-warm' });
    const fresh = () => { qs = types.map((t) => Object.assign({ u: t.u }, t.f())); open.clear(); draw(); };
    const retype = () => { types = pickTypes(units, 3); fresh(); };
    el.append(h('div', { class: 'lh-ctl' },
      h('div', { class: 'lh-sub', style: { margin: 0 } }, '지난 시간에 배운 단원 (여러 개 고를 수 있어요)'), unitChips(units, 'jm-warm-u', retype),
      h('div', { class: 'lh-row' }, M.btn('숫자만 바꾸기 (다음 반용)', fresh, 'primary'), M.btn('다른 유형으로', retype), M.btn('답 모두 보기', () => { open = new Set([0, 1, 2]); draw(); }, 'ghost'), tm.el)), list);
    function draw() {
      M.clear(list);
      qs.forEach((q, i) => list.append(h('div', { class: 'mo-wq' }, h('b', { class: 'mo-wn' }, i + 1), h('div', { class: 'mo-wt', html: q.q }),
        open.has(i) ? h('div', { class: 'mo-wa' }, mn(q.n)) : h('button', { class: 'btn', onclick: () => { open.add(i); draw(); } }, '답 보기'))));
    }
    retype();
    return () => tm.stop();
  }
  M.toolPages.warm = { title: '5분 시작 문제', byGrade: true, desc: '지난 시간 내용으로 3문제를 내요. 열 때마다 숫자가 바뀌어서 반마다 다르게 쓸 수 있어요.', mount: warmPage };

  /* ================= 3. 출구 티켓 ================= */
  const FEEL = ['잘 알겠어요', '조금 헷갈려요', '다시 배우고 싶어요'];
  function exitPage(el) {
    const units = savedUnits('jm-exit-u');
    const st = { q: null, ans: new Map(), rev: false, memo: false, names: false, f: null };
    const pack = () => (st.q ? { id: st.q.id, html: st.q.html } : null);
    const api = M.live.host({
      app: 'exit', el,
      welcome: (c) => ({ title: '출구 티켓', q: pack(), mine: st.ans.get(c.cid) || null, rev: st.rev && st.q ? st.q.n : null }),
      onMsg: (c, m) => {
        if (m.t !== 'x' || !st.q || m.id !== st.q.id || st.rev) return;
        const f = m.f | 0; if (f < 0 || f > 2) return;
        st.ans.set(c.cid, { v: String(m.v == null ? '' : m.v).slice(0, 12), f, w: String(m.w || '').slice(0, 40) });
        api.send(c.cid, { t: 'got' }); draw();
      },
      onRoster: () => draw(),
    });
    const own = h('input', { class: 'lh-in', placeholder: '직접 낼 문제', style: { flex: '1 1 260px' } }), ownA = h('input', { class: 'lh-in', placeholder: '정답 (숫자)', style: { width: '130px' } });
    const put = (html, n) => { st.q = { id: nid('x'), html, n }; st.ans.clear(); st.rev = false; st.memo = false; api.bcast({ t: 'q', q: pack() }); draw(); };
    const draw1 = () => { const g = genOf(units); st.f = g.f; const x = g.f(); put(x.q, x.n); };
    const out = h('div');
    top(el, api, h('div', { class: 'lh-sub', style: { margin: 0 } }, '오늘 배운 단원'), unitChips(units, 'jm-exit-u'),
      h('div', { class: 'lh-row' }, M.btn('문제 뽑아서 보내기', draw1, 'primary'), M.btn('숫자만 바꿔 다시', () => { if (!st.f) return draw1(); const x = st.f(); put(x.q, x.n); }, 'ghost')),
      h('div', { class: 'lh-row' }, own, ownA, M.btn('직접 쓴 문제 보내기', () => { const n = toInt(ownA.value); if (!own.value.trim() || n == null) { M.cheer('문제와 숫자 정답을 모두 적어 주세요', 'bad'); return; } st.f = null; put(esc(own.value.trim()), n); })));
    el.append(out);
    const okOf = (a) => { const v = toInt(a.v); return v != null && Math.abs(v - st.q.n) < 1e-9; };
    function stat() {
      const a = [...st.ans.values()], ok = a.filter(okOf).length, f = [0, 0, 0]; a.forEach((x) => f[x.f]++);
      return { n: a.length, ok, f, pct: a.length ? Math.round(ok / a.length * 100) : 0 };
    }
    function advice(t) {
      if (!t.n) return '';
      const sure = [...st.ans.values()].filter((x) => x.f === 0 && !okOf(x)).length;
      const a = t.pct >= 80 ? '정답률이 높아요. 다음 시간은 바로 새 내용으로 들어가도 좋아요.' : t.pct >= 50 ? '절반 넘게 맞혔어요. 다음 시간 처음에 같은 유형 한 문제를 함께 풀고 시작하세요.' : '많이 틀렸어요. 다음 시간에 이 내용을 다시 설명하고 시작하는 편이 좋아요.';
      return a + (sure ? ` "${FEEL[0]}"를 골랐는데 틀린 학생이 ${sure}명 있어요. 잘못 알고 있는 내용일 수 있어요.` : '');
    }
    function draw() {
      M.clear(out);
      if (!st.q) { out.append(M.info('수업이 끝나기 3분 전에 문제를 보내세요. 학생은 답, 이해한 정도, 헷갈린 점 한 줄을 보내요.')); return; }
      const t = stat();
      out.append(h('div', { class: 'mo-prob', html: st.q.html }), h('div', { class: 'lh-info', html: `제출 <b>${t.n}</b> / 접속 ${api.on.length}명` }),
        h('div', { class: 'lh-row' }, M.btn('결과와 정답 공개', () => { st.rev = true; api.bcast({ t: 'rev', a: st.q.n }); draw(); }, 'primary'), M.btn(st.memo ? '헷갈린 점 가리기' : '헷갈린 점 보기', () => { st.memo = !st.memo; draw(); }, 'ghost'), M.btn(st.names ? '이름 가리기' : '이름 보기', () => { st.names = !st.names; draw(); }, 'ghost'),
          M.btn('기록 저장', () => { if (!t.n) return M.cheer('아직 낸 학생이 없어요', 'bad'); const again = [...st.ans.entries()].filter(([, x]) => !okOf(x) || x.f === 2).map(([cid]) => nameOf(api.clients.get(cid))); const d = h('i', { html: st.q.html }); rec({ type: '출구 티켓', title: d.textContent.slice(0, 60), summary: `정답률 ${t.pct}% (${t.ok}/${t.n}) · ${FEEL.map((x, i) => x + ' ' + t.f[i]).join(', ')}` + (again.length ? ' · 다시 볼 학생: ' + again.join(', ') : '') }); }, 'ghost')));
      if (st.rev) out.append(h('div', { class: 'mo-exit' },
        h('div', { class: 'mo-card' }, h('small', null, '정답'), h('b', null, mn(st.q.n))),
        h('div', { class: 'mo-card' }, h('small', null, '정답률'), h('b', null, t.pct + '%'), h('span', null, t.ok + ' / ' + t.n + '명')),
        h('div', { class: 'mo-feel' }, FEEL.map((x, i) => h('div', { class: 'lh-bar mo-f' + i }, h('span', { class: 'lh-bl' }, x), h('div', { class: 'lh-bt' }, h('i', { style: { width: (t.n ? t.f[i] / t.n * 100 : 0) + '%' } })), h('b', null, t.f[i] + '명'))))),
        h('div', { class: 'mo-why' }, h('p', { html: '<b>다음 시간</b> ' + (advice(t) || '아직 낸 학생이 없어요.') })));
      if (st.memo) { const ws = [...st.ans.entries()].filter(([, x]) => x.w); out.append(h('div', { class: 'lh-sub' }, '학생들이 적은 헷갈린 점'), ws.length ? h('div', { class: 'mo-memos' }, ws.map(([cid, x]) => h('div', { class: 'mo-memo' }, x.w, st.names ? h('small', null, nameOf(api.clients.get(cid))) : null))) : h('div', { class: 'lh-empty' }, '적은 학생이 없어요.')); }
      if (st.names) { const no = api.on.filter((c) => !st.ans.has(c.cid)); out.append(h('div', { class: 'lh-info' }, no.length ? '아직 안 낸 학생: ' + no.map(nameOf).join(', ') : '모두 냈어요.')); }
    }
    draw();
    return () => api.close();
  }
  M.toolPages.exit = { title: '출구 티켓', byGrade: true, desc: '수업 끝에 한 문제와 이해한 정도를 휴대폰으로 받아, 다음 시간에 다시 짚을 내용을 알려 줘요.', mount: exitPage };
  L.exit = {
    title: '출구 티켓',
    client(el, api, w) {
      let q = w.q, mine = w.mine, rev = w.rev, f = mine ? mine.f : -1, got = !!mine;
      const box = h('div', { class: 'mo-ph' }); el.append(box);
      function draw() {
        M.clear(box);
        if (!q) { box.append(big('선생님이 문제를 보낼 때까지 기다려요', 'wait')); return; }
        box.append(h('div', { class: 'lv-qq', html: S(q.html) }));
        if (rev != null) { const ok = mine && toInt(mine.v) === +rev; box.append(big(!mine ? '정답 공개!' : ok ? '정답!' : '아쉬워요', ok ? 'good' : 'bad'), h('div', { class: 'lv-note' }, '정답: ' + mn(rev) + (mine ? ' · 내 답: ' + mn(mine.v) : ''))); return; }
        const inp = h('input', { class: 'lv-num', inputmode: 'text', placeholder: '답 (숫자)', value: mine ? mine.v : '', 'aria-label': '답' });
        const memo = h('input', { maxlength: 40, placeholder: '예) 부호가 헷갈려요', value: mine ? mine.w : '', 'aria-label': '헷갈린 점' });
        const fb = FEEL.map((t, i) => h('button', { class: 'lv-c mo-feelb' + (f === i ? ' mine' : ''), onclick: () => { f = i; fb.forEach((b, k) => b.classList.toggle('mine', k === i)); } }, h('span', null, t)));
        const note = h('div', { class: 'lv-note' }, got ? '냈어요. 고치려면 다시 내세요.' : '');
        box.append(inp, h('div', { class: 'lv-lab2' }, '오늘 내용, 얼마나 이해했나요?'), h('div', { class: 'lv-ch' }, fb), h('div', { class: 'lv-lab2' }, '헷갈린 점 한 줄 (안 써도 돼요)'), memo,
          h('button', { class: 'lv-go', onclick: () => { const v = inp.value.trim(); if (toInt(v) == null) { note.textContent = '답을 숫자로 적어 주세요.'; return; } if (f < 0) { note.textContent = '이해한 정도를 골라 주세요.'; return; } mine = { v, f, w: memo.value.trim() }; api.send({ t: 'x', id: q.id, v, f, w: mine.w }); note.textContent = '보내는 중…'; } }, got ? '다시 내기' : '출구 티켓 내기'), note);
        box._n = note;
      }
      draw();
      return { msg(m) { if (m.t === 'q') { q = m.q; mine = null; rev = null; f = -1; got = false; draw(); api.vib(40); } else if (m.t === 'got') { got = true; if (box._n) box._n.textContent = '냈어요. 고치려면 다시 내세요.'; api.vib(25); } else if (m.t === 'rev') { rev = m.a; draw(); api.vib(40); } } };
    },
  };

  /* ================= 4. 내가 채점관 ================= */
  const GRADE = [
    { u: 'u1', q: `${r(12)} × ${r(6)} ÷ ${r(2)}를 계산하고 그 과정을 쓰시오.`, a: [`${r(12)} × ${r(6)} ÷ ${r(2)} = ${r('12 × 6 ÷ 2')}`, `= ${r(36)}`, `답: ${r(36)}`],
      c: [['하나의 근호 안에서 계산하는 식을 썼다', 2, 1, '식을 바르게 세웠어요.'], ['근호 안의 수를 바르게 계산했다', 2, 1, '12 × 6 ÷ 2 = 36이 맞아요.'], ['답을 근호가 없는 가장 간단한 수로 썼다', 1, 0, `${r(36)} = 6으로 끝까지 써야 해요.`]] },
    { u: 'u2', q: 'x² − 2x − 15를 인수분해하고, 전개하여 맞는지 확인하시오.', a: ['곱이 −15, 합이 −2인 두 수는 −5와 3이다.', '따라서 (x − 5)(x + 3)', '확인: (x − 5)(x + 3) = x² + 3x − 5x − 15 = x² + 2x − 15'],
      c: [['곱과 합의 조건에 맞는 두 수를 찾았다', 2, 1, '(−5) × 3 = −15, −5 + 3 = −2로 맞아요.'], ['인수분해한 식이 맞다', 2, 1, '(x − 5)(x + 3)이 맞아요.'], ['전개하여 처음 식과 같은지 바르게 확인했다', 1, 0, '3x − 5x = −2x인데 +2x로 썼어요. 처음 식과 다른데도 넘어갔지요.']] },
    { u: 'u3', q: '가로가 세로보다 3 cm 긴 직사각형의 넓이가 40 cm²일 때, 세로의 길이를 구하시오.', a: ['세로의 길이를 x cm라 하면 x(x + 3) = 40', 'x² + 3x − 40 = 0', '(x + 8)(x − 5) = 0이므로 x = −8 또는 x = 5', '답: −8 cm 또는 5 cm'],
      c: [['미지수를 정하고 이차방정식을 세웠다', 2, 1, '식이 문제의 뜻과 맞아요.'], ['이차방정식을 바르게 풀었다', 2, 1, '두 근을 바르게 구했어요.'], ['문제의 뜻에 맞는 답을 골랐다', 1, 0, '길이는 양수이므로 5 cm만 답이에요.']] },
    { u: 'u4', q: 'y = x² − 6x + 5의 그래프의 꼭짓점의 좌표와 축의 방정식을 구하시오.', a: ['y = (x² − 6x + 9) − 9 + 5', '= (x − 3)² − 4', '꼭짓점은 (−3, −4), 축의 방정식은 x = −3'],
      c: [['y = (x − p)² + q 꼴로 바르게 바꾸었다', 2, 1, '더한 9를 다시 뺀 것까지 맞아요.'], ['꼭짓점의 좌표가 맞다', 2, 0, 'x − 3이므로 꼭짓점의 x좌표는 3이에요.'], ['축의 방정식이 맞다', 1, 0, '축은 x = 3이에요. 앞의 실수가 이어진 경우 점수를 줄지 함께 이야기해 보세요.']] },
    { u: 'u5', q: '나무에서 10 m 떨어진 곳에 선 사람이 나무 꼭대기를 올려본각의 크기가 40°이다. 눈높이가 1.5 m일 때, 나무의 높이를 구하시오. (단, tan 40° = 0.84로 계산)', a: ['눈높이에서 꼭대기까지의 높이를 h m라 하면', `tan 40° = ${fr('h', 10)}`, 'h = 10 × 0.84 = 8.4', '답: 8.4 m'],
      c: [['tan을 이용한 식을 바르게 세웠다', 2, 1, '수평 거리와 높이의 비이므로 tan이 맞아요.'], ['h의 값을 바르게 계산했다', 1, 1, '10 × 0.84 = 8.4가 맞아요.'], ['눈높이를 더해 나무의 높이를 구했다', 2, 0, '8.4 + 1.5 = 9.9이므로 9.9 m가 답이에요.']] },
    { u: 'u6', q: '반지름의 길이가 13 cm인 원 O에서 현 AB의 길이가 24 cm이다. 중심 O와 현 AB 사이의 거리를 구하고, 그 까닭을 설명하시오.', a: ['O에서 AB에 내린 수선의 발을 M이라 하면 AM = 12', `OM = ${r('13² − 12²')} = ${r(25)} = 5`, '답: 5 cm'],
      c: [['AM = 12인 까닭(중심에서 내린 수선은 현을 이등분한다)을 설명했다', 2, 0, '값은 맞지만 까닭을 쓰지 않았어요. 문제에서 설명하라고 했지요.'], ['피타고라스 정리로 식을 바르게 세웠다', 2, 1, '직각삼각형 OAM에서 바르게 세웠어요.'], ['답과 단위를 바르게 썼다', 1, 1, '5 cm가 맞아요.']] },
    { u: 'u7', q: '두 모둠의 점수가 다음과 같을 때, 어느 모둠의 점수가 더 고른지 분산을 이용하여 설명하시오.<br>A 모둠: 6, 6, 10, 10 &nbsp; B 모둠: 5, 5, 11, 11', a: ['두 모둠의 평균은 모두 8점이다.', 'A 모둠의 분산은 4, B 모둠의 분산은 9이다.', '분산이 큰 B 모둠의 점수가 더 고르다.'],
      c: [['두 모둠의 분산을 바르게 구했다', 2, 1, 'A는 (4 + 4 + 4 + 4) ÷ 4 = 4, B는 (9 + 9 + 9 + 9) ÷ 4 = 9로 맞아요.'], ['분산과 흩어진 정도의 관계를 바르게 설명했다', 2, 0, '분산이 작을수록 평균 가까이에 모여 있어요.'], ['결론이 맞다', 1, 0, 'A 모둠의 점수가 더 고르지요.']] },
  ];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  M.gradeTasks = GRADE;
  function gradePage(el) {
    const GT = GRADE.filter((g) => M.unitOf(g.u).grade === M.grade);
    const st = { i: 0, id: nid('g'), ans: new Map(), rev: false };
    const T = () => GT[st.i], full = () => sum(T().c.map((c) => c[1])), scoreOf = (m) => sum(T().c.map((c, k) => (m[k] ? c[1] : 0))), keyM = () => T().c.map((c) => c[2]);
    const pack = () => ({ id: st.id, q: T().q, a: T().a, c: T().c.map((c) => [c[0], c[1]]) });
    const revPack = () => ({ t: 'rev', id: st.id, k: keyM(), why: T().c.map((c) => c[3]) });
    const api = M.live.host({
      app: 'grade', el,
      welcome: (c) => ({ title: '내가 채점관', q: pack(), mine: st.ans.get(c.cid) || null, rev: st.rev ? revPack() : null }),
      onMsg: (c, m) => { if (m.t !== 'g' || m.id !== st.id || st.rev || !Array.isArray(m.m)) return; st.ans.set(c.cid, T().c.map((_, k) => (m.m[k] ? 1 : 0))); draw(); },
      onRoster: () => draw(),
    });
    const go = (i) => { st.i = i; st.id = nid('g'); st.ans.clear(); st.rev = false; api.bcast({ t: 'q', q: pack() }); tabs(); draw(); };
    const tb = h('div', { class: 'lh-chips' }), out = h('div');
    const tabs = () => { M.clear(tb); GT.forEach((g, i) => tb.append(h('button', { class: 'lh-chip' + (i === st.i ? ' on' : ''), onclick: () => go(i) }, uNo(g.u) + '단원 답안'))); };
    top(el, api, tb, h('div', { class: 'lh-row' }, M.btn('채점 결과 공개', () => { st.rev = true; api.bcast(revPack()); draw(); }, 'primary'), M.btn('다시 채점하기', () => go(st.i), 'ghost'), M.btn('기록 저장', () => { if (!st.ans.size) return M.cheer('아직 채점한 학생이 없어요', 'bad'); const sc = [...st.ans.values()].map(scoreOf); rec({ type: '내가 채점관', title: uNo(T().u) + '단원 답안', summary: `${sc.length}명 · 평균 ${M.num(sum(sc) / sc.length, 1)}점 / ${full()}점 (예시 채점 ${scoreOf(keyM())}점)` }); }, 'ghost')));
    el.append(out);
    function draw() {
      M.clear(out); const t = T(), all = [...st.ans.values()], F = full(), ks = scoreOf(keyM());
      const dist = Array(F + 1).fill(0); all.forEach((m) => dist[scoreOf(m)]++); const mx = Math.max(1, ...dist);
      out.append(h('div', { class: 'mo-prob', html: t.q }), h('div', { class: 'mo-grade' },
        h('div', { class: 'mo-paper' }, h('small', null, '학생 답안 (만든 예시)'), t.a.map((x) => h('p', { html: x }))),
        h('div', null, h('div', { class: 'lh-sub', style: { marginTop: 0 } }, `채점 기준 (${F}점 만점) · 채점한 학생 ${all.length} / ${api.on.length}명`),
          t.c.map((c, k) => { const yes = all.filter((m) => m[k]).length; return h('div', { class: 'mo-crit' + (st.rev ? (c[2] ? ' ok' : ' no') : '') }, h('div', null, h('b', null, c[1] + '점'), h('span', { html: c[0] }), st.rev ? h('em', null, c[2] ? '인정' : '인정 안 함') : null), st.rev ? h('p', { html: c[3] + (all.length ? ` (인정한 학생 ${yes}명)` : '') }) : null); }),
          st.rev ? h('div', { class: 'mo-dist' }, dist.map((n, k) => h('div', { class: k === ks ? 'on' : '' }, h('b', null, n ? n + '명' : ''), h('i', { style: { height: (n / mx * 90 + 4) + 'px' } }), h('span', null, k + '점')))) : null,
          st.rev ? h('div', { class: 'mo-why' }, h('p', { html: `<b>예시 채점은 ${ks}점</b> 점수가 갈렸다면 어떤 기준에서 의견이 달랐는지 이야기해 보세요.` })) : null)));
    }
    tabs(); draw();
    return () => api.close();
  }
  M.toolPages.grade = { title: '내가 채점관', byGrade: true, desc: '서술형 답안을 기준표에 맞춰 직접 채점해요. 점수가 어디서 깎이는지 스스로 알게 돼요.', mount: gradePage };
  L.grade = {
    title: '내가 채점관',
    client(el, api, w) {
      let q = w.q, m = w.mine || null, rev = w.rev, sent = !!w.mine;
      const box = h('div', { class: 'mo-ph' }); el.append(box);
      if (!m) m = q.c.map(() => null);
      const tot = (a) => sum(q.c.map((c, k) => (a[k] ? c[1] : 0)));
      function draw() {
        M.clear(box);
        box.append(h('div', { class: 'lv-qq', style: { fontSize: '1.05rem' }, html: S(q.q) }), h('div', { class: 'mo-paper' }, h('small', null, '이 답안을 채점해요'), q.a.map((x) => h('p', { html: S(x) }))));
        q.c.forEach((c, k) => box.append(h('div', { class: 'mo-pc' }, h('div', { html: '<b>' + (c[1] | 0) + '점</b> ' + S(c[0]) }),
          h('div', { class: 'lv-two' }, [1, 0].map((v) => h('button', { class: 'lv-c mo-ox' + (m[k] === v ? ' mine' : '') + (rev ? (rev.k[k] === v ? ' right' : m[k] === v ? ' wrong' : ' dim') : ''), disabled: !!rev, onclick: () => { m[k] = v; sent = false; draw(); } }, v ? '인정' : '인정 안 함'))),
          rev ? h('div', { class: 'lv-note', html: S(rev.why[k]) }) : null)));
        if (rev) { const same = m.every((v, k) => v === rev.k[k]); box.append(big(sent ? `내 채점 ${tot(m)}점 · 예시 채점 ${tot(rev.k)}점` : `예시 채점 ${tot(rev.k)}점`, same ? 'good' : '')); return; }
        box.append(h('button', { class: 'lv-go', disabled: m.some((v) => v == null), onclick: () => { sent = true; api.send({ t: 'g', id: q.id, m }); api.vib(25); draw(); } }, sent ? '보냈어요' : `${tot(m)}점으로 채점 보내기`));
      }
      draw();
      return { msg(x) { if (x.t === 'q') { q = x.q; m = q.c.map(() => null); rev = null; sent = false; draw(); api.vib(40); } else if (x.t === 'rev' && x.id === q.id) { rev = x; draw(); api.vib(40); } } };
    },
  };

  /* ================= 5. 친구 문제 풀기 ================= */
  const cleanNum = (v) => String(v == null ? '' : v).replace(/−/g, '-').replace(/[^\d.\-/]/g, '').slice(0, 12);
  function peerPage(el) {
    const st = { items: [], cur: null, q: null, ans: new Map(), rev: null, open: new Set(), topic: '' };
    const api = M.live.host({
      app: 'make', el,
      welcome: (c) => ({ title: '친구 문제 풀기', topic: st.topic, q: st.q, mine: st.ans.get(c.cid), rev: st.rev, n: st.items.filter((x) => x.cid === c.cid).length }),
      onMsg: (c, m) => {
        if (m.t === 'mk') {
          if (st.items.filter((x) => x.cid === c.cid).length >= 3) { api.send(c.cid, { t: 'mkr', ok: 0 }); return; }
          const q = String(m.q || '').trim().slice(0, 140); if (!q) return;
          const it = { id: nid('m'), cid: c.cid, name: nameOf(c), q, used: false };
          if (Array.isArray(m.ch) && m.ch.length === 4) { it.ch = m.ch.map((x) => String(x || '').slice(0, 30)); it.a = Math.max(0, Math.min(3, m.a | 0)); if (it.ch.some((x) => !x.trim())) return; }
          else { it.a = cleanNum(m.a); if (!it.a) return; }
          st.items.push(it); api.send(c.cid, { t: 'mkr', ok: 1, n: st.items.filter((x) => x.cid === c.cid).length }); draw();
        } else if (m.t === 'a' && st.q && m.id === st.q.id && !st.rev) { if (st.cur && st.cur.cid === c.cid) return; st.ans.set(c.cid, st.cur.ch ? m.v | 0 : String(m.v).slice(0, 12)); draw(); }
      },
      onRoster: () => draw(),
    });
    const tIn = h('input', { class: 'lh-in', placeholder: '문제 주제 (예: 이차방정식의 활용)', style: { flex: '1 1 260px' } });
    const out = h('div');
    top(el, api, h('div', { class: 'lh-row' }, tIn, M.btn('주제 알리기', () => { st.topic = esc(tIn.value.trim().slice(0, 40)); api.bcast({ t: 'topic', topic: st.topic }); M.cheer('휴대폰에 주제를 보냈어요', 'info'); }, 'primary')),
      h('p', { class: 'lh-p' }, '학생이 보낸 문제는 이름만 보여요. [문제 열기]를 눌러야 내용이 화면에 나오니, 내용을 먼저 확인하려면 TV나 빔 화면을 잠깐 끄고 열어 보세요.'));
    el.append(out);
    const launch = (it) => { st.cur = it; it.used = true; st.ans.clear(); st.rev = null; st.q = { id: nid('p'), kind: it.ch ? 'choice' : 'num', n: 4, html: esc(it.q), choices: it.ch ? it.ch.map(esc) : null, top: esc(it.name) + ' 친구가 만든 문제' }; api.bcast({ t: 'q', q: st.q }); draw(); };
    const back = () => { st.cur = null; st.q = null; st.rev = null; st.ans.clear(); api.bcast({ t: 'clr' }); draw(); };
    const right = (v) => (st.cur.ch ? v === st.cur.a : String(v) === String(st.cur.a));
    function draw() {
      M.clear(out);
      if (st.cur) {
        const it = st.cur, vals = [...st.ans.values()], ok = vals.filter(right).length;
        out.append(h('div', { class: 'mo-casehd' }, h('span', null, it.name + ' 친구가 만든 문제'), h('span', null, `응답 ${st.ans.size} / ${Math.max(0, api.on.length - 1)}명`)), h('div', { class: 'mo-prob' }, it.q),
          it.ch ? h('div', { class: 'raid-ch' }, it.ch.map((c, k) => h('div', { class: 'raid-c' + (st.rev ? (k === it.a ? ' right' : ' dim') : '') }, h('b', null, MARK[k]), h('span', null, c), st.rev ? h('em', null, vals.filter((v) => v === k).length + '명') : null))) : st.rev ? h('div', { class: 'mo-card' }, h('small', null, '정답'), h('b', null, mn(it.a))) : null,
          st.rev ? h('div', { class: 'lh-info', html: `맞힌 학생 <b>${ok}</b>명 / 응답 ${st.ans.size}명` }) : null,
          h('div', { class: 'lh-row', style: { marginTop: '14px' } }, st.rev ? null : M.btn('정답 공개', () => { st.rev = { t: 'rev', id: st.q.id, a: it.a }; api.bcast(st.rev); it.res = ok + '/' + st.ans.size; draw(); }, 'primary'), M.btn('문제 목록으로', back)));
        return;
      }
      out.append(h('div', { class: 'lh-info', html: `모인 문제 <b>${st.items.length}</b>개 · 접속 ${api.on.length}명` }));
      if (!st.items.length) { out.append(M.info('학생이 휴대폰에서 문제와 정답을 적어 보내면 여기에 쌓여요. 한 사람이 3개까지 낼 수 있어요.')); return; }
      out.append(h('div', { class: 'mo-items' }, st.items.map((it) => h('div', { class: 'mo-item' + (it.used ? ' used' : '') },
        h('div', { class: 'mo-ihd' }, h('b', null, it.name), h('small', null, (it.ch ? '보기 4개' : '숫자 답') + (it.res ? ' · 맞힌 학생 ' + it.res : it.used ? ' · 풀어 봄' : ''))),
        st.open.has(it.id) ? h('div', { class: 'mo-iq' }, it.q, it.ch ? h('small', null, it.ch.map((c, k) => MARK[k] + ' ' + c).join('  ')) : null) : null,
        h('div', { class: 'lh-row' }, M.btn(st.open.has(it.id) ? '접기' : '문제 열기', () => { st.open.has(it.id) ? st.open.delete(it.id) : st.open.add(it.id); draw(); }, 'sm'), M.btn('반 전체에 내기', () => launch(it), 'sm primary'), M.btn('지우기', () => { st.items = st.items.filter((x) => x !== it); draw(); }, 'sm ghost'))))));
    }
    draw();
    return () => api.close();
  }
  M.toolPages.peer = { title: '친구 문제 풀기', desc: '학생이 휴대폰으로 문제를 만들어 보내면, 선생님이 골라 반 전체에 내요.', mount: peerPage };
  L.make = {
    title: '친구 문제 풀기',
    client(el, api, w) {
      let n = w.n || 0, topic = w.topic || '', sub = null, kind = 'num', ans = 0;
      const box = h('div', { class: 'mo-ph' }), solve = h('div', { class: 'mo-ph' }); el.append(box, solve);
      const d = { q: '', a: '', ch: ['', '', '', ''] };
      let note = '';
      function draw() {
        M.clear(box); box.hidden = !!sub; if (sub) return;
        const ta = h('textarea', { class: 'mo-ta', rows: 3, maxlength: 140, placeholder: '문제를 적어요', 'aria-label': '문제', oninput: () => { d.q = ta.value; } }); ta.value = d.q;
        const put = (c) => { const i = ta.selectionStart || ta.value.length; ta.value = (ta.value.slice(0, i) + c + ta.value.slice(ta.selectionEnd || i)).slice(0, 140); d.q = ta.value; ta.focus(); ta.setSelectionRange(i + c.length, i + c.length); };
        box.append(h('div', { class: 'lv-eqbox', html: topic ? '주제: <b style="font-size:1.15rem">' + S(topic) + '</b>' : '친구들이 풀 문제를 만들어요' }), ta,
          h('div', { class: 'mo-keys' }, ['²', '√', '±', '−', '×', '÷', '°', '∠'].map((c) => h('button', { onclick: () => put(c) }, c))),
          h('div', { class: 'lv-two' }, [['num', '숫자 답'], ['ch', '보기 4개']].map(([k, t]) => h('button', { class: 'lv-c mo-ox' + (kind === k ? ' mine' : ''), onclick: () => { kind = k; draw(); } }, t))));
        if (kind === 'num') { const a = h('input', { class: 'lv-num', placeholder: '정답 (숫자)', value: d.a, 'aria-label': '정답', oninput: () => { d.a = a.value; } }); box.append(a); }
        else d.ch.forEach((v, k) => { const a = h('input', { maxlength: 30, placeholder: '보기 ' + (k + 1), value: v, oninput: () => { d.ch[k] = a.value; } }); box.append(h('div', { class: 'mo-chrow' }, h('button', { class: ans === k ? 'on' : '', onclick: () => { ans = k; draw(); } }, ans === k ? '정답' : MARK[k]), a)); });
        const nt = h('div', { class: 'lv-note' }, note || (n ? `지금까지 ${n}개 냈어요. (3개까지)` : kind === 'ch' ? '번호를 눌러 정답을 정해요.' : '')); box._n = nt;
        box.append(h('button', { class: 'lv-go', disabled: n >= 3, onclick: () => {
          if (!d.q.trim()) { nt.textContent = '문제를 적어 주세요.'; return; }
          if (kind === 'num' && !cleanNum(d.a)) { nt.textContent = '정답을 숫자로 적어 주세요.'; return; }
          if (kind === 'ch' && d.ch.some((x) => !x.trim())) { nt.textContent = '보기 4개를 모두 적어 주세요.'; return; }
          api.send(kind === 'num' ? { t: 'mk', q: d.q, a: d.a } : { t: 'mk', q: d.q, ch: d.ch, a: ans }); nt.textContent = '보내는 중…';
        } }, n >= 3 ? '3개를 모두 냈어요' : '선생님께 보내기'), nt);
      }
      const startSolve = (o) => { M.clear(solve); sub = L.poll.client(solve, api, o); draw(); };
      if (w.q) startSolve({ q: w.q, mine: w.mine, rev: w.rev }); else draw();
      return { msg(m) {
        if (m.t === 'q') { startSolve({ q: m.q }); api.vib(40); }
        else if (m.t === 'clr') { sub = null; M.clear(solve); draw(); }
        else if (m.t === 'topic') { topic = m.topic; draw(); }
        else if (m.t === 'mkr') { if (m.ok) { n = m.n; d.q = ''; d.a = ''; d.ch = ['', '', '', '']; ans = 0; note = `보냈어요! 지금까지 ${n}개 냈어요. (3개까지)`; draw(); note = ''; api.vib([30, 40, 30]); } else if (box._n) box._n.textContent = '3개까지만 낼 수 있어요.'; }
        else if (sub) sub.msg(m);
      } };
    },
  };

  /* ================= 6. 모둠 방탈출 ================= */
  const NL = 4;
  function escapePage(el) {
    const units = savedUnits('jm-esc-u');
    const st = { ph: 'set', G: 6, lim: 900, g: [], t0: 0, end: 0, rank: 0, tm: 0 };
    const mem = new Map();
    const view = (cid) => {
      const k = mem.get(cid), o = { t: 'st', ph: st.ph, G: st.G, g: k == null ? null : k };
      const g = k == null ? null : st.g[k];
      if (g && st.ph !== 'set') { o.i = g.i; o.keys = g.locks.slice(0, Math.min(g.i, NL)).map((x) => x.n); o.q = g.i < NL ? g.locks[g.i].q : g.i === NL ? '마지막 문이에요. 지금까지 구한 네 답을 모두 더한 수는?' : ''; o.rank = g.rank || 0; }
      return o;
    };
    const api = M.live.host({
      app: 'esc', el,
      welcome: (c) => Object.assign(view(c.cid), { t: 'app', app: 'esc', title: '모둠 방탈출' }),
      onMsg: (c, m) => {
        if (m.t === 'grp') { const k = m.g | 0; if (k < 0 || k >= st.G) return; mem.set(c.cid, k); api.send(c.cid, view(c.cid)); draw(); return; }
        if (m.t !== 'try' || st.ph !== 'play') return;
        const k = mem.get(c.cid), g = st.g[k]; if (!g || m.i !== g.i || g.i > NL) return;
        const now = Date.now(); if (now < g.cool) { api.send(c.cid, { t: 'no', s: Math.ceil((g.cool - now) / 1000) }); return; }
        const v = toInt(m.v), key = g.i < NL ? g.locks[g.i].n : sum(g.locks.map((x) => x.n));
        if (v === key) advance(k); else { g.bad++; g.cool = now + 10000; members(k).forEach((cid) => api.send(cid, { t: 'no', s: 10 })); draw(); }
      },
      onRoster: () => draw(),
    });
    const members = (k) => [...mem.entries()].filter(([cid, g]) => g === k && api.clients.has(cid)).map(([cid]) => cid);
    const push = (k) => members(k).forEach((cid) => api.send(cid, view(cid)));
    function advance(k) {
      const g = st.g[k]; if (!g || g.i > NL) return; g.i++; g.cool = 0;
      if (g.i > NL) { g.rank = ++st.rank; g.t = (Date.now() - st.t0) / 1000; M.cheer((k + 1) + '모둠 탈출!'); }
      push(k);
      const act = st.g.filter((x, i) => members(i).length); if (act.length && act.every((x) => x.i > NL)) finish(); else draw();
    }
    function start() {
      if (!mem.size) { M.cheer('휴대폰에서 모둠을 먼저 골라 주세요', 'bad'); return; }
      const types = pickTypes(units, NL);
      while (types.length < NL) types.push(P(types));
      /* 유형은 같고 숫자는 모둠마다 다르게 */
      st.g = Array.from({ length: st.G }, () => ({ i: 0, bad: 0, cool: 0, rank: 0, locks: types.map((t) => t.f()) }));
      st.rank = 0; st.ph = 'play'; st.t0 = Date.now(); clearInterval(st.tm); st.tm = setInterval(tick, 500);
      api.on.forEach((c) => api.send(c.cid, view(c.cid))); draw();
    }
    function finish() { clearInterval(st.tm); st.end = Math.min(st.lim, (Date.now() - st.t0) / 1000); st.ph = 'end'; api.on.forEach((c) => api.send(c.cid, view(c.cid))); draw(); }
    function reset() { clearInterval(st.tm); st.ph = 'set'; st.g = []; api.on.forEach((c) => api.send(c.cid, view(c.cid))); draw(); }
    const clock = h('b', { class: 'raid-time' });
    function tick() { const left = st.lim - (Date.now() - st.t0) / 1000; clock.textContent = fmtT(Math.max(0, left)); clock.classList.toggle('low', left < 60); if (left <= 0) finish(); }
    const gSel = h('select', { class: 'lh-sel', onchange: () => { if (st.ph !== 'set') { gSel.value = st.G; return; } st.G = +gSel.value; mem.forEach((v, k) => { if (v >= st.G) mem.delete(k); }); api.on.forEach((c) => api.send(c.cid, view(c.cid))); draw(); } }, [2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => h('option', { value: v, selected: v === 6 }, v + '모둠')));
    const tSel = h('select', { class: 'lh-sel', onchange: () => { st.lim = +tSel.value * 60; } }, [5, 10, 15, 20, 30].map((v) => h('option', { value: v, selected: v === 15 }, v + '분')));
    const out = h('div');
    top(el, api, h('div', { class: 'lh-sub', style: { margin: 0 } }, '자물쇠 문제를 낼 단원'), unitChips(units, 'jm-esc-u'), h('div', { class: 'lh-row' }, gSel, tSel, M.btn('방탈출 시작', start, 'primary'), M.btn('처음으로', reset, 'ghost'), clock));
    el.append(out);
    function draw() {
      M.clear(out);
      const inG = [...mem.keys()].filter((c) => api.clients.has(c)).length;
      out.append(h('div', { class: 'lh-info', html: st.ph === 'set' ? `모둠에 휴대폰이 한 대만 있어도 돼요. 휴대폰에서 모둠 번호를 고르면 시작할 수 있어요. (모둠을 고른 휴대폰 <b>${inG}</b>대)` : st.ph === 'play' ? '네 자물쇠를 열고, 네 답을 모두 더한 수로 마지막 문을 열어요. 모둠마다 숫자가 달라요.' : `<b>탈출한 모둠 ${st.rank}개</b> · 걸린 시간 ${fmtT(st.end)}` }));
      out.append(h('div', { class: 'mo-esc' }, Array.from({ length: st.G }, (_, k) => {
        const g = st.g[k], ms = members(k), i = g ? g.i : 0;
        return h('div', { class: 'mo-team' + (g && g.rank ? ' out' : '') + (ms.length ? '' : ' empty') },
          h('div', { class: 'mo-thd' }, h('b', null, (k + 1) + '모둠'), h('small', null, ms.length ? ms.map((c) => nameOf(api.clients.get(c))).slice(0, 4).join(', ') + (ms.length > 4 ? ' 외 ' + (ms.length - 4) + '명' : '') : '비어 있음')),
          h('div', { class: 'mo-locks' }, Array.from({ length: NL + 1 }, (_, j) => h('span', { class: (j < i ? 'on' : j === i && g ? 'now' : '') + (j === NL ? ' door' : '') }, j === NL ? '문' : j + 1))),
          h('div', { class: 'mo-tst' }, !g ? '' : g.rank ? g.rank + '등 · ' + fmtT(g.t) : '틀린 횟수 ' + g.bad, st.ph === 'play' && g && !g.rank && ms.length ? h('button', { class: 'btn sm ghost', onclick: () => advance(k) }, '하나 열어 주기') : null));
      })));
      if (st.ph === 'end') out.append(h('div', { class: 'lh-row', style: { marginTop: '12px' } }, M.btn('기록 저장', () => rec({ type: '방탈출', title: '모둠 방탈출', summary: st.g.map((g, k) => (g.rank ? `${k + 1}모둠 ${g.rank}등 ${fmtT(g.t)}` : '')).filter(Boolean).join(', ') || '탈출한 모둠 없음' }), 'primary')),
        h('div', { class: 'lh-sub' }, '어떤 문제였을까? (1모둠 문제로 함께 풀어 보기)'), h('div', { class: 'mo-warm' }, st.g[0].locks.map((x, j) => h('div', { class: 'mo-wq' }, h('b', { class: 'mo-wn' }, j + 1), h('div', { class: 'mo-wt', html: x.q }), h('div', { class: 'mo-wa' }, mn(x.n))))));
    }
    clock.textContent = fmtT(st.lim); draw();
    return () => { clearInterval(st.tm); api.close(); };
  }
  M.toolPages.escape = { title: '모둠 방탈출', byGrade: true, desc: '모둠이 힘을 합쳐 자물쇠 네 개를 열고 마지막 문을 탈출해요. 시험 전 정리 시간에 좋아요.', mount: escapePage };
  L.esc = {
    title: '모둠 방탈출',
    client(el, api, w) {
      let v = w, until = 0, tm = 0, val = '';
      const box = h('div', { class: 'mo-ph' }); el.append(box);
      function draw() {
        M.clear(box); clearInterval(tm);
        if (v.g == null || (v.ph === 'set' && v.pick)) { box.append(h('div', { class: 'lv-qq' }, '우리 모둠 번호를 골라요'), h('div', { class: 'mo-gsel' }, Array.from({ length: v.G }, (_, k) => h('button', { class: v.g === k ? 'on' : '', onclick: () => api.send({ t: 'grp', g: k }) }, k + 1)))); return; }
        box.append(h('div', { class: 'lv-eqbox', html: '<b>' + (v.g + 1) + '모둠</b>' }));
        if (v.ph === 'set') { box.append(big('선생님이 시작할 때까지 기다려요', 'wait'), h('button', { class: 'lv-go ghost', onclick: () => { v.pick = true; draw(); } }, '모둠 바꾸기')); return; }
        box.append(h('div', { class: 'mo-locks' }, Array.from({ length: NL + 1 }, (_, j) => h('span', { class: (j < v.i ? 'on' : j === v.i ? 'now' : '') + (j === NL ? ' door' : '') }, j === NL ? '문' : j + 1))));
        if (v.rank) { box.append(big('탈출 성공! ' + v.rank + '등', 'good')); return; }
        if (v.ph === 'end') { box.append(big('시간이 끝났어요', 'bad')); return; }
        box.append(h('div', { class: 'lv-qq', html: S(v.q) }));
        if (v.keys && v.keys.length) box.append(h('div', { class: 'lv-note' }, '지금까지 구한 답: ' + v.keys.map((x) => mn(x)).join(', ')));
        const inp = h('input', { class: 'lv-num', inputmode: 'text', placeholder: '자물쇠 번호', value: val, 'aria-label': '자물쇠 번호', oninput: () => { val = inp.value; } });
        const note = h('div', { class: 'lv-note' });
        const b = h('button', { class: 'lv-go', onclick: () => { if (toInt(inp.value) == null) { note.textContent = '숫자를 넣어 주세요.'; return; } api.send({ t: 'try', i: v.i, v: inp.value }); note.textContent = '열어 보는 중…'; } }, '열기');
        const tick = () => { const left = Math.ceil((until - Date.now()) / 1000); if (left > 0) { b.disabled = true; note.textContent = '열리지 않아요. 다시 계산해 봐요. ' + left + '초 뒤에 열 수 있어요.'; } else if (b.disabled) { b.disabled = false; note.textContent = '다시 열어 보세요.'; clearInterval(tm); } };
        if (until > Date.now()) { tick(); tm = setInterval(tick, 300); }
        box.append(inp, b, note);
      }
      draw();
      return { msg(m) { if (m.t === 'st') { const up = v.i != null && m.i > v.i; if (m.i !== v.i || m.ph !== v.ph) { val = ''; until = 0; } v = m; draw(); if (up) api.vib([40, 40, 40]); } else if (m.t === 'no') { until = Date.now() + (m.s || 10) * 1000; draw(); api.vib(200); } }, stop() { clearInterval(tm); } };
    },
  };

  /* ================= 7. Ⅱ 암산 대결 ================= */
  const SPR = [
    () => { const n = P([20, 30, 40, 50, 60, 100]), d = R(1, 3); return { q: `${n + d} × ${n - d}`, a: n * n - d * d, w: `(${n} + ${d})(${n} − ${d}) = ${n}² − ${d}² = ${n * n} − ${d * d}` }; },
    () => { const n = P([20, 30, 40, 50, 100]), d = R(1, 3); return { q: `${n + d}²`, a: (n + d) ** 2, w: `(${n} + ${d})² = ${n * n} + ${2 * n * d} + ${d * d}` }; },
    () => { const n = P([20, 30, 40, 50, 100]), d = R(1, 2); return { q: `${n - d}²`, a: (n - d) ** 2, w: `(${n} − ${d})² = ${n * n} − ${2 * n * d} + ${d * d}` }; },
    () => { const p = R(51, 60), q = 100 - p; return { q: `${p}² − ${q}²`, a: 100 * (p - q), w: `(${p} + ${q})(${p} − ${q}) = 100 × ${p - q}` }; },
    () => { const t = R(2, 9); return { q: `${t}5²`, a: (t * 10 + 5) ** 2, w: `(${t * 10} + 5)² = ${t * 10} × ${t * 10 + 10} + 25` }; },
  ];
  function sprintSet(k) { const out = [], seen = new Set(); let g = 0; while (out.length < k && g++ < 500) { const x = SPR[out.length % SPR.length](); if (seen.has(x.q)) continue; seen.add(x.q); out.push(x); } return out; }
  M.reg('u2a10', {
    unit: 'u2', sec: 1, order: 3, kind: 'live', title: '휴대폰 암산 대결: 60초 안에 몇 개?',
    scene: { icon: '✕', tag: '반 대항 암산 대회', html: '계산기 금지! 휴대폰에 101 × 99, 52², 53² − 47² 같은 계산이 차례로 나와요. 세로셈으로 풀면 시간이 모자라요.', q: '이 식을 어떤 곱셈 공식으로 보면 종이 없이 바로 계산할 수 있을까?' },
    concept: '<ul><li>(a + b)(a − b) = a² − b² → 52 × 48 = 50² − 2² = 2496</li><li>(a + b)² = a² + 2ab + b² → 52² = 2500 + 200 + 4 = 2704</li><li>a² − b² = (a + b)(a − b) → 53² − 47² = 100 × 6 = 600</li><li>일의 자리가 5인 수의 제곱: (10t + 5)² = 100t(t + 1) + 25 → 35² = 3 × 4 × 100 + 25 = 1225</li></ul>',
    notes: { ask: ['가장 빨리 푼 문제는 어떤 공식을 썼나요?', '53² − 47²을 각각 제곱해서 빼지 않아도 되는 까닭은?'], err: ['52²을 50² + 2²으로 계산 (가운데 항 2ab를 빠뜨림)', '52 × 48을 50² + 2²으로 계산 (부호 실수)'], min: 10 },
    mount(el) {
      const st = { ph: 'set', list: [], sec: 60, t0: 0, sc: new Map(), tm: 0 };
      const left = () => Math.max(0, st.sec - (Date.now() - st.t0) / 1000);
      const goMsg = () => ({ t: 'go', list: st.list.map((x) => [x.q, x.a]), s: left() });
      const api = M.live.host({
        app: 'sprint', el,
        welcome: (c) => ({ title: '암산 대결', go: st.ph === 'play' ? goMsg() : null, at: st.sc.has(c.cid) ? st.sc.get(c.cid).i : 0, ok: st.sc.has(c.cid) ? st.sc.get(c.cid).ok : 0 }),
        onMsg: (c, m) => {
          if (m.t !== 'r' || st.ph !== 'play') return;
          const x = st.sc.get(c.cid) || { ok: 0, i: 0, bad: [] }; const i = m.i | 0; if (i !== x.i || !st.list[i]) return;
          x.i++; if (toInt(m.v) === st.list[i].a) x.ok++; else x.bad.push(i); st.sc.set(c.cid, x); draw();
        },
        onRoster: () => draw(),
      });
      const sSel = h('select', { class: 'lh-sel', onchange: () => { if (st.ph !== 'play') { st.sec = +sSel.value; clock.textContent = st.sec + '초'; } } }, [30, 60, 90, 120].map((v) => h('option', { value: v, selected: v === 60 }, v + '초')));
      const clock = h('b', { class: 'raid-time' }, '60초');
      function start() { if (!api.on.length) return M.cheer('먼저 휴대폰으로 들어와요', 'bad'); st.sec = +sSel.value; st.list = sprintSet(40); st.sc.clear(); st.ph = 'play'; st.t0 = Date.now(); api.bcast(goMsg()); clearInterval(st.tm); st.tm = setInterval(() => { const l = left(); clock.textContent = Math.ceil(l) + '초'; clock.classList.toggle('low', l < 10); if (l <= 0) stop(); }, 200); draw(); }
      function stop() { clearInterval(st.tm); if (st.ph !== 'play') return; api.bcast({ t: 'stop' }); clock.textContent = '끝!'; /* 마지막 답이 도착할 시간을 준다 */ setTimeout(() => { st.ph = 'end'; draw(); }, 900); }
      top(el, api, h('div', { class: 'lh-row' }, sSel, M.btn('대결 시작', start, 'primary'), M.btn('지금 끝내기', stop, 'ghost'), clock), h('p', { class: 'lh-p' }, '모든 학생에게 같은 순서로 문제가 나가요. 모르는 문제는 넘길 수 있어요.'));
      const out = h('div'); el.append(out);
      function draw() {
        M.clear(out);
        if (st.ph === 'set') { out.append(M.info(`학생이 들어오면 [대결 시작]을 누르세요. 지금 접속 ${api.on.length}명`)); return; }
        const rk = [...st.sc.entries()].map(([cid, x]) => ({ n: nameOf(api.clients.get(cid)), ...x })).sort((a, b) => b.ok - a.ok || a.i - b.i), mx = Math.max(5, ...rk.map((x) => x.ok));
        out.append(h('div', { class: 'lh-info', html: `반 전체가 맞힌 문제 <b>${sum(rk.map((x) => x.ok))}</b>개` }), h('div', { class: 'lh-res' }, rk.slice(0, 8).map((x) => h('div', { class: 'lh-bar' }, h('span', { class: 'lh-bl mo-nm' }, x.n), h('div', { class: 'lh-bt' }, h('i', { style: { width: (x.ok / mx * 100) + '%' } })), h('b', null, x.ok + '개')))));
        if (!rk.length) out.append(h('div', { class: 'lh-empty' }, '아직 들어온 답이 없어요.'));
        if (st.ph === 'end') {
          const miss = {}; rk.forEach((x) => x.bad.forEach((i) => (miss[i] = (miss[i] || 0) + 1)));
          const top3 = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([i, n]) => [st.list[i], n + '명이 틀렸어요']); if (!top3.length) st.list.slice(0, 3).forEach((x) => top3.push([x, '함께 풀어 보기']));
          out.append(h('div', { class: 'lh-sub' }, '함께 다시 풀어 볼 문제'), h('div', { class: 'mo-warm' }, top3.map(([x, t]) => h('div', { class: 'mo-wq' }, h('div', { class: 'mo-wt', html: `<b>${x.q}</b><small>${t}</small>` }), h('div', { class: 'mo-wt', html: '= ' + x.w + ' = <b>' + x.a + '</b>' })))));
        }
      }
      draw();
      return () => { clearInterval(st.tm); api.close(); };
    },
  });
  L.sprint = {
    title: '암산 대결',
    client(el, api, w) {
      let list = [], i = 0, ok = 0, end = 0, on = false, tm = 0, val = '';
      const clk = h('div', { class: 'lv-ban' }), box = h('div', { class: 'mo-ph' }); el.append(clk, box);
      const go = (m, at, k) => { list = m.list; i = at || 0; ok = k || 0; end = Date.now() + m.s * 1000; on = true; val = ''; clearInterval(tm); tm = setInterval(tick, 200); draw(); };
      const tick = () => { const l = Math.max(0, (end - Date.now()) / 1000); clk.textContent = `남은 시간 ${Math.ceil(l)}초 · 맞힌 문제 ${ok}개`; if (l <= 0 && on) { on = false; clearInterval(tm); draw(); } };
      const ans = (v) => { const good = v !== '' && +v === list[i][1]; api.send({ t: 'r', i, v }); if (good) { ok++; api.vib(20); } else api.vib(120); const q = list[i]; i++; val = ''; draw(good ? '맞았어요!' : `${q[0]} = ${q[1]}`, good); tick(); };
      let shown = null;
      function draw(fb, good) {
        M.clear(box);
        if (!on) { box.append(big(list.length ? `끝! ${ok}개 맞혔어요` : '선생님이 시작할 때까지 기다려요', list.length ? 'good' : 'wait')); if (!list.length) clk.textContent = ''; return; }
        if (!list[i]) { box.append(big('모든 문제를 풀었어요!', 'good')); return; }
        shown = h('div', { class: 'mo-disp' }, val || ' ');
        const key = (k) => { if (val.length < 6) { val += k; shown.textContent = val; } };
        box.append(h('div', { class: 'mo-sq' }, list[i][0]), shown,
          h('div', { class: 'mo-pad' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => h('button', { onclick: () => key(k) }, k)), h('button', { class: 'sub', onclick: () => { val = val.slice(0, -1); shown.textContent = val || ' '; } }, '지움'), h('button', { onclick: () => key('0') }, '0'), h('button', { class: 'ok', onclick: () => { if (val) ans(val); } }, '확인')),
          h('div', { class: 'lv-note' + (fb ? (good ? ' mo-g' : ' mo-r') : '') }, fb || '숫자를 누르고 확인을 눌러요.'), h('button', { class: 'lv-go ghost', onclick: () => ans('') }, '이 문제 넘기기'));
      }
      if (w.go) go(w.go, w.at, w.ok); else draw();
      return { msg(m) { if (m.t === 'go') { go(m); api.vib([60, 60, 60]); } else if (m.t === 'stop') { on = false; clearInterval(tm); clk.textContent = ''; draw(); } }, stop() { clearInterval(tm); } };
    },
  };

  /* ================= 8. Ⅳ 포물선 대포 ================= */
  const FX0 = -1.4, FX1 = 15, FY0 = -0.9, FY1 = 10.6, TOWER = 8;
  const fy = (t, x) => t.a * (x - t.p) ** 2 + t.q;
  function mkLevel(walls) {
    for (let g = 0; g < 2000; g++) {
      const a = P([-1, -0.5, -0.25, -0.25]), p = R(2, 8), q = R(4, 9), t = { a, p, q }, y0 = fy(t, 0);
      if (y0 < 0 || y0 > TOWER || !Number.isInteger(y0)) continue;
      const xs = []; for (let x = Math.max(p + 1, 6); x <= 14; x++) { const y = fy(t, x); if (y >= 0.5 && y <= 8 && Number.isInteger(y)) xs.push(x); }
      if (!xs.length) continue;
      const tx = P(xs), ws = [];
      for (const x of M.shuffle(Array.from({ length: tx - 3 }, (_, i) => i + 2))) {
        if (ws.length >= walls) break; if (ws.some((w) => Math.abs(w.x - x) < 2)) continue;
        const y = fy(t, x), up = Math.floor(y - 0.6), dn = Math.ceil(y + 0.6);
        if (ws.length % 2 === 0 && up >= 1) ws.push({ x, h: up, up: 1 }); else if (dn <= 9) ws.push({ x, h: dn, up: 0 }); else if (up >= 1) ws.push({ x, h: up, up: 1 });
      }
      if (ws.length < walls) continue;
      return { tx, ty: fy(t, tx), ws, sol: t };
    }
    return { tx: 10, ty: 4, ws: [{ x: 5, h: 6, up: 1 }], sol: { a: -0.25, p: 6, q: 8 } };
  }
  /* 한 발을 계산: 어디까지 날아가고 왜 멈췄는지 */
  function fly(lv, t) {
    const y0 = fy(t, 0);
    if (y0 < -1e-9 || y0 > TOWER + 1e-9) return { hit: false, end: 0, why: `대포를 놓을 수 없어요. x = 0일 때 y = ${M.num(y0)}인데, 탑은 0부터 ${TOWER}까지예요.` };
    let miss = '';
    for (let x = 0; x <= FX1; x += 0.02) {
      const y = fy(t, x);
      for (const w of lv.ws) if (Math.abs(x - w.x) < 0.16 && (w.up ? y < w.h : y > w.h)) return { hit: false, end: x, why: `x = ${w.x}에 있는 ${w.up ? '벽' : '얼음 기둥'}에 부딪혔어요. 그곳에서 y는 ${M.num(fy(t, w.x))}이에요.` };
      if (!miss && x >= lv.tx - 1e-9) { const d = fy(t, lv.tx) - lv.ty; if (Math.abs(d) <= 0.3) return { hit: true, end: lv.tx, why: '명중!' }; miss = `x = ${lv.tx}에서 y가 ${M.num(fy(t, lv.tx))}이에요. 과녁보다 ${M.num(Math.abs(d))}만큼 ${d > 0 ? '높아요' : '낮아요'}.`; }
      if (y < 0) return { hit: false, end: x, why: miss || `과녁에 닿기 전에 x = ${M.num(x, 1)}에서 땅에 떨어졌어요.` };
    }
    return { hit: false, end: FX1, why: miss };
  }
  const cEq = (t) => { const A = t.a === -1 ? '−' : M.num(t.a), B = t.p === 0 ? 'x²' : `(x − ${t.p})²`; return 'y = ' + A + B + (t.q ? ' + ' + t.q : ''); };
  /* 바뀌지 않는 배경(하늘, 산, 성벽, 벽, 과녁)은 한 번만 그려 두고 다시 쓴다 */
  const mixC = (c, k) => M.mixColor(c, k > 0 ? '#ffffff' : '#0b1a30', Math.abs(k));
  function fieldBg(W, H, lv, fs) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), U = W / (FX1 - FX0), X = (x) => (x - FX0) * U, Y = (y) => H - (y - FY0) * U, G = Y(0);
    const lin = (x1, y1, x2, y2, st) => { const g = c.createLinearGradient(x1, y1, x2, y2); st.forEach(([p, q]) => g.addColorStop(p, q)); return g; };
    const sh = (on, k = 1) => { c.shadowColor = on ? 'rgba(15,35,64,.34)' : 'transparent'; c.shadowBlur = on ? U * .16 * k : 0; c.shadowOffsetX = on ? U * .08 * k : 0; c.shadowOffsetY = on ? U * .1 * k : 0; };
    c.fillStyle = lin(0, 0, 0, G, [[0, '#7cc8f6'], [.6, '#c3e6fb'], [1, '#eef9ff']]); c.fillRect(0, 0, W, G);
    const sun = c.createRadialGradient(W * .2, H * .1, 0, W * .2, H * .1, W * .2); sun.addColorStop(0, 'rgba(255,248,214,.95)'); sun.addColorStop(1, 'rgba(255,248,214,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, G);
    [[.34, .13, 1], [.62, .2, .8], [.88, .1, 1.1]].forEach(([a, b, k]) => { c.fillStyle = 'rgba(255,255,255,.8)'; [[-.7, 0, .34], [-.25, -.16, .46], [.3, -.08, .4], [.75, .05, .28]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(W * a + dx * U * k, H * b + dy * U * k, r * U * k, 0, 7); c.fill(); }); });
    [['rgba(150,190,216,.6)', 2.6, .9, .3], ['rgba(134,190,178,.75)', 1.5, .6, 1.4], ['#8fcb7c', .7, .28, 2.5]].forEach(([col, h0, amp, ph]) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, G); for (let x = 0; x <= W; x += 8) c.lineTo(x, G - U * (h0 + Math.sin(x / W * 9 + ph) * amp + Math.sin(x / W * 21 + ph * 2) * amp * .25)); c.lineTo(W, G); c.fill(); });
    c.lineWidth = 1.6; c.strokeStyle = 'rgba(30,70,110,.3)'; c.beginPath(); for (let x = 0; x <= FX1; x++) { c.moveTo(X(x), 0); c.lineTo(X(x), G); } for (let y = 1; y <= 10; y++) { c.moveTo(X(0), Y(y)); c.lineTo(W, Y(y)); } c.stroke();
    c.fillStyle = lin(0, G, 0, H, [[0, '#93d07c'], [.25, '#7fc069'], [1, '#5b9c4e']]); c.fillRect(0, G, W, H - G);
    /* 돌로 쌓은 탑: x = 0, 높이 0~8 */
    const tx0 = X(-.75), tw = U * .75, brick = (x, y, w, h2, col) => { c.fillStyle = lin(x, 0, x + w, 0, [[0, mixC(col, .3)], [.45, col], [1, mixC(col, -.32)]]); c.fillRect(x, y, w, h2); const bh = U * .25; c.lineWidth = 1.4; for (let i = 0, yy = y; yy < y + h2 - 1; yy += bh, i++) { c.strokeStyle = 'rgba(11,26,48,.28)'; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); for (let q = i % 2 ? .5 : 1; q * U * .38 < w; q++) { c.moveTo(x + q * U * .38, yy); c.lineTo(x + q * U * .38, Math.min(yy + bh, y + h2)); } c.stroke(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(x, yy + 1.6); c.lineTo(x + w, yy + 1.6); c.stroke(); } };
    sh(1, 1.6); c.fillStyle = '#8fa9bd'; c.fillRect(tx0, Y(TOWER), tw, G - Y(TOWER)); sh(0); brick(tx0, Y(TOWER), tw, G - Y(TOWER), '#93adc0');
    for (let i = 0; i < 2; i++) { c.fillStyle = lin(0, Y(TOWER) - U * .24, 0, Y(TOWER), [[0, '#c5d6e2'], [1, '#8fa9bd']]); c.fillRect(tx0 + i * U * .45, Y(TOWER) - U * .22, U * .3, U * .24); }
    c.font = `800 ${fs}px Pretendard, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.lineJoin = 'round'; for (let y = 2; y <= TOWER; y += 2) { c.strokeStyle = '#4c667c'; c.strokeText(y, X(-.38), Y(y) + fs * .6); c.fillStyle = '#fff'; c.fillText(y, X(-.38), Y(y) + fs * .6); }
    c.strokeStyle = '#1d2f46'; c.lineWidth = 3; c.beginPath(); c.moveTo(X(0), 0); c.lineTo(X(0), G); c.lineTo(W, G); c.stroke();
    { const a = fs * .5; c.strokeStyle = c.fillStyle = '#1d3a5c'; c.lineWidth = Math.max(4, fs * .16); c.beginPath(); c.moveTo(X(0), G); c.lineTo(W - a, G); c.moveTo(X(0), G); c.lineTo(X(0), a); c.stroke(); c.beginPath(); c.moveTo(W, G); c.lineTo(W - a * 1.7, G - a * .7); c.lineTo(W - a * 1.7, G + a * .7); c.fill(); c.beginPath(); c.moveTo(X(0), 0); c.lineTo(X(0) - a * .7, a * 1.7); c.lineTo(X(0) + a * .7, a * 1.7); c.fill(); }
    c.fillStyle = '#10233c'; for (let x = 0; x <= 14; x += 2) { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = fs * .28; c.strokeText(x, X(x), G + (H - G) / 2 + 3); c.fillText(x, X(x), G + (H - G) / 2 + 3); }
    lv.ws.forEach((w) => {
      const x = X(w.x) - U * .16, ww = U * .32;
      if (w.up) { sh(1); c.fillStyle = '#b8653f'; c.fillRect(x, Y(w.h), ww, G - Y(w.h)); sh(0); brick(x, Y(w.h), ww, G - Y(w.h), '#c4714a'); c.fillStyle = '#f0c3a6'; c.fillRect(x, Y(w.h), ww, 3); }
      else { const y2 = Y(w.h); sh(1); c.fillStyle = lin(x, 0, x + ww, 0, [[0, '#e9f8ff'], [.3, '#bfe6fb'], [.6, '#8fc8ea'], [1, '#5a97c4']]); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + ww, 0); c.lineTo(x + ww, y2 - U * .3); c.lineTo(x + ww * .78, y2); c.lineTo(x + ww * .55, y2 - U * .26); c.lineTo(x + ww * .3, y2); c.lineTo(x, y2 - U * .34); c.fill(); sh(0); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x + ww * .18, 0, ww * .14, y2 - U * .45); }
    });
    const px = X(lv.tx), py = Y(lv.ty); if (lv.ty > .6) { c.fillStyle = lin(px - 5, 0, px + 5, 0, [[0, '#c99a62'], [.4, '#e3bd8b'], [1, '#875a2e']]); c.fillRect(px - U * .05, py, U * .1, G - py); }
    sh(1); c.fillStyle = '#d6453d'; c.beginPath(); c.arc(px, py, U * .5, 0, 7); c.fill(); sh(0);
    [[.5, '#d6453d'], [.33, '#ffffff'], [.17, '#d6453d']].forEach(([k, col]) => { const g = c.createRadialGradient(px - U * k * .35, py - U * k * .4, 0, px, py, U * k); g.addColorStop(0, mixC(col, .35)); g.addColorStop(.6, col); g.addColorStop(1, mixC(col, -.22)); c.fillStyle = g; c.beginPath(); c.arc(px, py, U * k, 0, 7); c.fill(); });
    const lab = `(${lv.tx}, ${lv.ty})`; c.textAlign = lv.tx > 12 ? 'right' : 'center'; c.lineWidth = 6; c.strokeStyle = '#fff'; const lx = px + (lv.tx > 12 ? U * .5 : 0), ly = py - U * .8; c.strokeText(lab, lx, ly); c.fillStyle = '#7a1f19'; c.fillText(lab, lx, ly);
    return cv;
  }
  function drawField(cv, lv, trails, o = {}) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, U = W / (FX1 - FX0), X = (x) => (x - FX0) * U, Y = (y) => H - (y - FY0) * U, fs = o.fs || 20, key = JSON.stringify([lv.tx, lv.ty, lv.ws, W, fs]);
    if (cv._bgk !== key) { cv._bg = fieldBg(W, H, lv, fs); cv._bgk = key; } c.drawImage(cv._bg, 0, 0);
    const ball = (x, y, r, col) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, mixC(col, .35)); g.addColorStop(.65, col); g.addColorStop(1, mixC(col, -.45)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    trails.forEach((t) => {
      const e = t.x == null ? t.end : Math.min(t.x, t.end), ex = X(e), ey = Y(fy(t, e)); c.globalAlpha = t.al == null ? 1 : t.al;
      const line = () => { c.beginPath(); for (let x = 0; x <= e + 1e-9; x += 0.05) x ? c.lineTo(X(x), Y(fy(t, x))) : c.moveTo(X(0), Y(fy(t, 0))); c.stroke(); };
      c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = (o.lw || 5) + 5; line(); c.strokeStyle = t.col; c.lineWidth = o.lw || 5; line();
      c.fillStyle = 'rgba(15,35,64,.25)'; c.beginPath(); c.ellipse(ex + 3, Y(0) + 4, U * .2, U * .06, 0, 0, 7); c.fill(); ball(ex, ey, U * .22, t.col);
      if (t.vx) { c.setLineDash([8, 8]); c.lineWidth = 2; c.strokeStyle = t.col; c.beginPath(); c.moveTo(X(t.p), Y(t.q)); c.lineTo(X(t.p), Y(0)); c.stroke(); c.setLineDash([]); ball(X(t.p), Y(t.q), U * .14, t.col); }
      if (t.fx > 0 && t.fx < 1) { const n = t.hit ? 22 : 10, k = 1 - (1 - t.fx) ** 2; for (let i = 0; i < n; i++) { const a = i * 2.399, r = U * (.5 + (i % 5) * .32) * k; c.globalAlpha = 1 - t.fx; c.fillStyle = t.hit ? ['#ff6b6b', '#ffd43b', '#37c98b', '#3aa8ff', '#b28bff'][i % 5] : '#b9a58c'; c.save(); c.translate(ex + Math.cos(a) * r, ey + Math.sin(a) * r + (t.hit ? U * .9 * t.fx * t.fx : 0)); c.rotate(a + t.fx * 5); c.fillRect(-U * .07, -U * .05, U * .14, U * .1); c.restore(); } c.globalAlpha = t.al == null ? 1 : t.al; }
      if (t.name) { const ny = ey + (t.hit && t.over ? U * 0.85 : -U * 0.42); c.font = `800 ${fs}px Pretendard, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText(t.name, ex, ny); c.fillStyle = t.col; c.fillText(t.name, ex, ny); }
      c.globalAlpha = 1;
    });
    if (o.can != null && o.can >= 0 && o.can <= TOWER) {
      const kick = (o.kick || 0) * U * .16; c.save(); c.translate(X(0), Y(o.can)); c.shadowColor = 'rgba(15,35,64,.4)'; c.shadowBlur = U * .12; c.shadowOffsetX = U * .05; c.shadowOffsetY = U * .08; c.rotate(-0.5); c.translate(-kick, 0);
      const g = c.createLinearGradient(0, -U * .2, 0, U * .2); g.addColorStop(0, '#8ea4b8'); g.addColorStop(.3, '#4f6a84'); g.addColorStop(.75, '#22364f'); g.addColorStop(1, '#111f33'); c.fillStyle = g; c.beginPath(); c.arc(-U * .28, 0, U * .19, Math.PI / 2, Math.PI * 1.5); c.lineTo(U * .46, -U * .15); c.lineTo(U * .46, U * .15); c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.fillRect(U * .4, -U * .2, U * .12, U * .4); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-U * .25, -U * .11, U * .62, U * .035); c.restore();
      ball(X(0) - U * .12, Y(o.can) + U * .14, U * .22, '#a87445'); ball(X(0) - U * .12, Y(o.can) + U * .14, U * .08, '#5b3a20');
    }
  }
  const SA = { min: -2, max: -0.25, step: 0.25, value: -0.25 }, SP = { min: 0, max: 12, value: 4 }, SQ = { min: 0, max: 10, value: 6 };
  const TEAM = [['파랑 팀', '#2f6fed'], ['주황 팀', '#d9741f']];
  M.reg('u4a9', {
    unit: 'u4', sec: 2, order: 10, kind: 'game', title: '포물선 대포: 벽을 넘어 과녁을 맞혀라',
    scene: { icon: '⌒', tag: '성벽 훈련장', html: '탑에 달린 대포는 식대로 날아가는 공을 쏘아요. y = a(x − p)² + q의 a, p, q를 정하면 대포가 알맞은 높이로 올라가 발사해요. 벽은 넘고, 매달린 얼음 기둥은 아래로 지나야 해요.', q: '과녁에 맞히려면 꼭짓점을 어디에 두고, 폭은 얼마나 넓게 해야 할까?' },
    concept: '<ul><li>y = a(x − p)² + q의 그래프에서 꼭짓점은 (p, q)예요. 공이 가장 높이 올라가는 곳이지요.</li><li>a &lt; 0이면 위로 볼록하고, |a|가 작을수록 폭이 넓어서 멀리 완만하게 날아가요.</li><li>대포의 높이는 x = 0일 때의 y값, 곧 ap² + q예요.</li><li>과녁 (m, n)을 지나려면 n = a(m − p)² + q가 되어야 해요. 꼭짓점을 먼저 정하면 a를 계산할 수 있어요.</li></ul>',
    notes: { ask: ['쏘기 전에 과녁의 x좌표를 식에 넣어 확인해 봤나요?', '꼭짓점은 그대로 두고 더 멀리 보내려면 무엇을 바꿔야 할까요?'], err: ['|a|를 크게 하면 더 멀리 간다고 생각', '꼭짓점의 위치만 맞추고 x = 0에서의 높이(대포 높이)를 놓침'], min: 15 },
    mount(el) {
      const solo = M.isSolo && M.isSolo();
      const st = { lv: null, no: 0, walls: 1, shots: [], hits: [], score: [0, 0], cur: { a: SA.value, p: SP.value, q: SQ.value } };
      const teamOf = (c) => { if (c.d.team == null) { const n = [0, 0]; if (api) api.clients.forEach((x) => { if (x.d.team != null) n[x.d.team]++; }); c.d.team = n[0] <= n[1] ? 0 : 1; } return c.d.team; };
      let api = null, dirty = true, raf = 0; const timers = new Set();
      const msg = h('div', { class: 'mo-cmsg' }, 'a, p, q를 정하고 발사해 보세요.'), sc = h('div', { class: 'mo-cscore' }), eq = h('div', { class: 'pa-eq' });
      const cv = h('canvas', { class: 'pa-cv', width: 1148, height: 805 });
      const pub = () => ({ tx: st.lv.tx, ty: st.lv.ty, ws: st.lv.ws, no: st.no });
      const newLv = () => { st.no++; st.lv = mkLevel(st.walls); st.shots = []; st.hits = []; msg.textContent = st.no + '번째 판이에요. 과녁은 (' + st.lv.tx + ', ' + st.lv.ty + ')에 있어요.'; if (api) api.bcast({ t: 'lv', lv: pub() }); side(); dirty = true; };
      if (!solo) api = M.live.host({
        app: 'cannon', el,
        welcome: (c) => ({ title: '포물선 대포 · ' + TEAM[teamOf(c)][0], lv: pub(), team: teamOf(c), done: st.hits.includes(c.cid) }),
        onMsg: (c, m) => {
          if (m.t !== 'sh' || m.no !== st.no || st.hits.includes(c.cid) || st.shots.some((x) => x.cid === c.cid && !x.over)) return;
          const t = { a: +m.a, p: +m.p, q: +m.q }; if (![t.a, t.p, t.q].every(isFinite) || t.a >= 0 || t.a < -2 || t.p < 0 || t.p > 12 || t.q < 0 || t.q > 10) return;
          fire(t, c);
        },
        onRoster: () => side(),
      });
      function fire(t, c) {
        const no = st.no, f = fly(st.lv, t), tm = c ? teamOf(c) : -1;
        const sh = Object.assign({}, t, { end: f.end, hit: f.hit, t0: performance.now(), x: 0, col: c ? TEAM[tm][1] : '#7a4ff0', name: c ? nameOf(c) : '', cid: c ? c.cid : '', vx: !c, over: false });
        if (c) st.shots = st.shots.filter((x) => x.cid !== c.cid); else st.shots = st.shots.filter((x) => x.cid);
        st.shots.push(sh); if (st.shots.length > 16) st.shots.shift(); dirty = true;
        const id = setTimeout(() => {
          timers.delete(id); sh.over = true; sh.x = f.end; dirty = true; if (no !== st.no) return;
          if (f.hit) { if (c) { st.hits.push(c.cid); const pt = st.hits.length === 1 ? 3 : 1; st.score[tm] += pt; msg.textContent = nameOf(c) + ' 명중! ' + cEq(t) + ` (${TEAM[tm][0]} +${pt}점)`; } else { msg.textContent = '명중! ' + cEq(t); } M.cheer('명중!'); }
          else if (!c) msg.textContent = f.why;
          side();
        }, f.end / 7 * 1000 + 60); timers.add(id);
      }
      const upd = () => { eq.textContent = cEq(st.cur); dirty = true; };
      const mk = (label, o, k) => M.slider(Object.assign({ label, fmt: (v) => M.num(v), onInput: (v) => { st.cur[k] = v; upd(); } }, o));
      const sls = [mk('a (폭)', SA, 'a'), mk('p (꼭짓점 x)', SP, 'p'), mk('q (꼭짓점 y)', SQ, 'q')];
      const ctl = [h('div', { class: 'lh-row' }, M.seg([{ label: '벽 1개', value: 1 }, { label: '2개', value: 2 }, { label: '3개', value: 3 }], 1, (v) => { st.walls = v; newLv(); }), M.btn('다음 판 ▶', newLv, 'primary'), M.btn('정답 하나 보기', () => { sls[0].set(st.lv.sol.a); sls[1].set(st.lv.sol.p); sls[2].set(st.lv.sol.q); st.cur = Object.assign({}, st.lv.sol); upd(); fire(st.cur, null); }, 'ghost'))];
      if (api) { ctl.push(h('p', { class: 'lh-p' }, '휴대폰으로 들어오면 두 팀으로 나뉘어요. 판마다 처음 맞힌 학생은 3점, 그다음부터는 1점씩 얻어요. 휴대폰 없이 아래 조절 막대만으로도 할 수 있어요.')); top(el, api, ...ctl); } else el.append(h('div', { class: 'lh-ctl' }, ...ctl));
      el.append(sc, h('div', { class: 'mo-can' }, h('div', null, cv, msg), h('div', { class: 'mo-cctl' }, eq, sls.map((x) => x.el), M.btn('발사!', () => { if (st.shots.some((x) => !x.cid && !x.over)) return; fire(Object.assign({}, st.cur), null); }, 'primary lg'))));
      function side() { M.clear(sc); if (!api || !api.clients.size) return; TEAM.forEach(([n, col], k) => sc.append(h('div', { style: { background: col } }, h('span', null, n), h('b', null, st.score[k] + '점')))); sc.append(h('p', { class: 'lh-p' }, `이번 판에서 맞힌 학생 ${st.hits.length} / ${api.on.length}명`)); }
      function paint() {
        raf = requestAnimationFrame(paint); const now = performance.now(); let mv = false;
        let kick = 0; const still = M.art.quiet();
        st.shots.forEach((x) => { const t = (now - x.t0) / 1000; if (!x.over) { x.x = Math.min(x.end, t * 7); mv = true; if (!still && t < .3) kick = Math.max(kick, 1 - t / .3); } if (still) return; const f = (t - x.end / 7) / .9; if (f > 0 && f < 1.1) { x.fx = f; mv = true; } });
        if (!mv && !dirty) return; dirty = false;
        drawField(cv, st.lv, st.shots.map((x) => Object.assign({}, x, { al: x.over && x.cid ? 0.55 : 1 })), { fs: 28, lw: 8, can: fy(st.cur, 0), kick });
      }
      newLv(); upd(); paint();
      return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); if (api) api.close(); };
    },
  });
  L.cannon = {
    title: '포물선 대포',
    client(el, api, w) {
      let lv = w.lv, done = !!w.done, tr = null, busy = false, id = 0; const col = TEAM[w.team ? 1 : 0][1];
      const t = { a: SA.value, p: SP.value, q: SQ.value };
      const eq = h('div', { class: 'lv-eq' }), cv = h('canvas', { class: 'mo-pcv', width: 820, height: 575 }), ban = h('div', { class: 'lv-ban mo-pban' }, '벽을 피해 과녁을 맞혀요');
      const paint = () => { eq.textContent = cEq(t); drawField(cv, lv, tr ? [tr] : [], { fs: 26, lw: 7, can: fy(t, 0) }); };
      const mk = (k, o) => {
        const st = o.step || 1, out = h('b'), inp = h('input', { type: 'range', min: o.min, max: o.max, step: st, value: o.value, 'aria-label': k });
        const set = () => { t[k] = +inp.value; out.textContent = M.num(t[k]); paint(); }; inp.addEventListener('input', set);
        const nud = (d) => { inp.value = +inp.value + d * st; set(); };
        out.textContent = M.num(o.value);
        return h('div', { class: 'lv-sl mo-sl' }, h('span', null, k), h('button', { onclick: () => nud(-1) }, '−'), inp, h('button', { onclick: () => nud(1) }, '+'), out);
      };
      const b = h('button', { class: 'lv-go', onclick: () => {
        if (busy || done) return; const f = fly(lv, t), s0 = Object.assign({}, t); busy = true; b.disabled = true; ban.textContent = '날아가는 중…'; ban.className = 'lv-ban mo-pban';
        api.send({ t: 'sh', no: lv.no, a: s0.a, p: s0.p, q: s0.q });
        id = setTimeout(() => { busy = false; b.disabled = false; tr = Object.assign(s0, { end: f.end, col, vx: true }); ban.textContent = f.why; ban.className = 'lv-ban mo-pban' + (f.hit ? ' good' : ''); if (f.hit) { done = true; b.disabled = true; b.textContent = '다음 판을 기다려요'; api.vib([50, 50, 50]); } else api.vib(80); paint(); }, f.end / 7 * 1000 + 300);
      } }, '발사!');
      const reset = () => { clearTimeout(id); busy = false; tr = null; b.disabled = done; b.textContent = done ? '다음 판을 기다려요' : '발사!'; if (done) ban.textContent = '이번 판은 명중했어요!'; paint(); };
      el.append(cv, ban, eq, mk('a', SA), mk('p', SP), mk('q', SQ), b);
      reset();
      return { msg(m) { if (m.t === 'lv') { lv = m.lv; done = false; ban.textContent = '새 과녁이 나왔어요!'; ban.className = 'lv-ban mo-pban'; reset(); api.vib(40); } }, stop() { clearTimeout(id); } };
    },
  };

  /* ================= 9. Ⅵ 접시 조각으로 반지름 계산 ================= */
  const TRI = [[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [15, 9, 12], [17, 8, 15], [20, 12, 16], [25, 7, 24], [25, 15, 20]];
  const line = (g, a, b, col, w = 3, ex = {}) => g.append(s('line', Object.assign({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, ex)));
  const txt = (g, x, y, t, col = INK, size = 22, ex = {}) => g.append(s('text', Object.assign({ x, y, fill: col, 'font-size': size, 'font-weight': 800, 'text-anchor': 'middle', stroke: '#f9fcfe', 'stroke-width': 5, 'paint-order': 'stroke' }, ex), t));
  M.reg('u6a9', {
    unit: 'u6', sec: 0, order: 9, kind: 'op', title: '접시 조각 하나로 원래 크기 계산하기',
    scene: { icon: '◔', tag: '유물 보고서', html: '깨진 접시에서 중심을 찾는 방법은 알았어요. 그런데 조각이 유리 진열장 안에 있어서 작도를 할 수 없어요. 잴 수 있는 것은 <b>현의 길이</b>와 <b>현의 한가운데에서 가장자리까지의 높이</b>뿐이에요.', q: '길이 두 개만 재고도 원래 접시의 반지름을 계산할 수 있을까?' },
    concept: '<ul><li>원의 중심에서 현에 내린 수선은 그 현을 <b>이등분</b>해요. 그래서 현의 절반을 직각삼각형의 한 변으로 쓸 수 있어요.</li><li>반지름을 x, 현의 절반을 c, 높이를 h라 하면 중심에서 현까지의 거리는 x − h예요.</li><li>피타고라스 정리로 x² = c² + (x − h)² → 2hx = c² + h²</li></ul>',
    notes: { ask: ['중심에서 현까지의 거리를 x로 어떻게 나타낼 수 있을까요?', '현의 길이를 그대로 쓰지 않고 절반을 쓰는 까닭은?'], err: ['현의 절반이 아니라 전체 길이를 식에 넣음', '중심에서 현까지의 거리를 h로 생각'], min: 12 },
    mount(el) {
      let R0, d, c, hh, step, last = -1;
      const svg = M.svg(640, 560), bg = s('g'), plate = s('g'), g = s('g'), glass = s('g', { 'pointer-events': 'none' }), A0 = M.art; svg.append(bg, plate, g, glass);
      /* 박물관 진열장: 천 바닥, 조명, 유리 */
      bg.append(s('rect', { width: 640, height: 560, rx: 16, fill: A0.mat.wood('#a9764a') }), s('rect', { x: 16, y: 16, width: 608, height: 528, rx: 10, fill: A0.mat.fabric('#f1e2c4') }), s('rect', { x: 16, y: 16, width: 608, height: 528, rx: 10, fill: '#fff', opacity: .35 }), s('ellipse', { cx: 300, cy: 170, rx: 330, ry: 250, fill: 'url(#ja-sun)', opacity: .7 }), s('g', { opacity: .55 }, A0.tool('shards', 72, 490, 12, 1.1), A0.tool('lens', 556, 488, 24, 1.1), A0.tool('tag', 86, 78, -18, .8)), s('path', { d: 'M16,544 V26 q0,-10 10,-10 H624', fill: 'none', stroke: '#0b1a30', 'stroke-width': 7, opacity: .2 }));
      glass.append(s('path', { d: 'M40,30 H150 L52,250 H40 Z', fill: '#fff', opacity: .2 }), s('path', { d: 'M176,30 H200 L70,330 H48 Z', fill: '#fff', opacity: .13 }), s('rect', { x: 16, y: 16, width: 608, height: 528, rx: 10, fill: 'none', stroke: '#fff', 'stroke-width': 2.5, opacity: .75 }));
      let solved = false;
      /* 접시 무늬: 유약, 금빛 띠, 파란 무늬 (clip이 있으면 조각만) */
      const dish = (O, r, o = {}) => { const gg = s('g', o), c = (k, a) => s('circle', { cx: O[0], cy: O[1], r: r * k, 'data-d3': 1, ...a }); gg.append(c(1, { fill: M.d3.face('#f6fbff') }), c(1, { fill: 'url(#ja-vig)' }), c(.985, { fill: 'none', stroke: '#fff', 'stroke-width': r * .03, opacity: .9 }), c(.95, { fill: 'none', stroke: '#cfa863', 'stroke-width': r * .016 }), c(.87, { fill: 'none', stroke: '#3d6fb5', 'stroke-width': r * .055, 'stroke-dasharray': `${r * .09} ${r * .05}`, opacity: .8 }), c(.79, { fill: 'none', stroke: '#3d6fb5', 'stroke-width': r * .012, opacity: .7 }), c(.56, { fill: 'none', stroke: '#b9d3e8', 'stroke-width': r * .02 })); for (let k = 0; k < 8; k++) gg.append(s('path', { d: `M0,${-r * .5} q${r * .1},${r * .12} 0,${r * .24} q${-r * .1},${-r * .12} 0,${-r * .24} z`, fill: '#6f9bd0', opacity: .5, transform: `translate(${O[0]},${O[1]}) rotate(${k * 45})` })); return gg; };
      const side = h('div', { class: 'mo-cctl' });
      const fresh = () => { let i; do i = R(0, TRI.length - 1); while (i === last); last = i; [R0, d, c] = TRI[i]; hh = R0 - d; step = 0; solved = false; draw(); };
      function draw() {
        M.clear(g); const K = 225 / R0, O = [320, 300], y = O[1] - d * K, A = [O[0] - c * K, y], B = [O[0] + c * K, y], Mx = [O[0], y], T = [O[0], O[1] - R0 * K];
        const ro = R0 * K;
        const segD = `M${A[0]},${A[1]} A${ro},${ro} 0 0 1 ${B[0]},${B[1]} Z`, cid = 'u6d' + Math.random().toString(36).slice(2, 7); M.clear(plate);
        if (step === 4) { const w = dish(O, ro, { opacity: .92 }); plate.append(s('ellipse', { cx: O[0] + 12, cy: O[1] + 20, rx: ro * 1.1, ry: ro * 1.08, fill: 'url(#ja-gsh)', opacity: .55 }), s('circle', { cx: O[0], cy: O[1] + 9, r: ro, fill: '#a98a5e', 'data-d3': 1 }), w, s('circle', { cx: O[0], cy: O[1], r: ro, fill: '#fff', opacity: .45, 'data-d3': 1 })); if (!solved) { solved = true; A0.pop(w, { ms: 520 }); A0.win(svg, O[0], O[1]); } }
        /* 조각: 그림자, 깨진 옆면, 유약 바른 윗면 */
        plate.append(s('path', { d: segD, fill: '#8d6f45', transform: 'translate(3,10)', filter: 'url(#jm-sh-lg)', 'stroke-linejoin': 'round' }), s('path', { d: segD, fill: '#c9ac7d', transform: 'translate(1.5,5)' }), s('clipPath', { id: cid }, s('path', { d: segD })), dish(O, ro, { 'clip-path': `url(#${cid})` }), s('path', { d: segD, fill: 'none', stroke: '#9c7d50', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
        if (step >= 1) g.append(s('circle', { cx: O[0], cy: O[1], r: ro, fill: 'none', stroke: '#86abc4', 'stroke-width': 3, 'stroke-dasharray': '10 9', 'data-flat': '1' }));

        line(g, A, B, '#2f6fed', 5); line(g, Mx, T, '#d9741f', 5);
        txt(g, A[0] - 18, A[1] + 8, 'A'); txt(g, B[0] + 18, B[1] + 8, 'B'); txt(g, T[0], T[1] - 14, `높이 ${hh} cm`, '#b4560f');
        if (step < 2) txt(g, O[0], y + 34, `현 AB = ${2 * c} cm`, '#1d4fb8'); else txt(g, (A[0] + Mx[0]) / 2, y + (y > O[1] - 60 ? -14 : 32), c + ' cm', '#1d4fb8');
        if (step >= 1) { g.append(s('circle', { cx: O[0], cy: O[1], r: 7, fill: INK })); txt(g, O[0], O[1] + 34, 'O'); }
        if (step >= 2) { g.append(s('path', { d: `M${O[0]},${O[1]} L${A[0]},${A[1]} L${Mx[0]},${Mx[1]} Z`, fill: '#12a36d', opacity: 0.2 })); line(g, O, A, '#12a36d', 4); line(g, O, Mx, '#12a36d', 4); line(g, [O[0] - 16, y], [O[0] - 16, y + 16], INK, 2); line(g, [O[0] - 16, y + 16], [O[0], y + 16], INK, 2); const lx = (O[0] + A[0]) / 2, ly = (O[1] + A[1]) / 2; txt(g, lx - 20, ly + 34, step >= 4 ? R0 + ' cm' : 'x', '#0b7a4f', 26); txt(g, O[0] + 50, (O[1] + y) / 2 + 8, step >= 4 ? d + ' cm' : `x − ${hh}`, '#0b7a4f', 26); }
        const inp = h('input', { class: 'lh-in', inputmode: 'decimal', placeholder: '반지름', style: { width: '110px', fontSize: '1.3rem' }, 'aria-label': '반지름' });
        const chk = () => { if (toInt(inp.value) === R0) { M.cheer('정답!'); step = 4; draw(); } else { M.cheer('다시 계산해 봐요', 'bad'); M.shake(inp); } };
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') chk(); });
        const T4 = [
          `<b>잰 길이</b> 현 AB = ${2 * c} cm, 높이 = ${hh} cm`,
          '<b>1</b> 사라진 중심 O가 있다고 생각하고, 반지름을 x cm라 해요.',
          `<b>2</b> 중심에서 현에 내린 수선은 현을 이등분하므로 절반은 ${c} cm, 중심에서 현까지는 (x − ${hh}) cm예요.`,
          `<b>3</b> 피타고라스 정리로 x² = ${c}² + (x − ${hh})²`,
          `<b>4</b> 정리하면 ${2 * hh}x = ${c * c} + ${hh * hh} = ${c * c + hh * hh}, x = ${R0}. 접시의 지름은 ${2 * R0} cm예요.`];
        M.clear(side).append(...T4.slice(0, step + 1).map((t, i) => h('div', { class: 'mo-st' + (i === step ? ' cur' : ''), html: t })),
          h('div', { class: 'lh-row' }, step < 4 ? M.btn('다음 힌트 ▶', () => { step++; draw(); }, step ? 'primary' : '') : null, M.btn('새 조각', fresh, step === 4 ? 'primary' : 'ghost')),
          step < 4 ? h('div', { class: 'lh-row' }, h('span', null, '반지름은'), inp, h('span', null, 'cm'), M.btn('확인', chk, 'sm')) : null);
      }
      el.append(h('div', { class: 'mo-can' }, h('div', { class: 'svgbox' }, svg), side)); fresh();
    },
  });

  /* ================= 10. Ⅶ 표준편차 맞추기 ================= */
  const N7 = 8;
  const MIS = [[5, 1, '평균 5, 표준편차 1'], [5, 0, '평균 5, 표준편차 0'], [5, 4, '평균 5, 표준편차 2'], [5, 9, '평균 5, 표준편차 3'], [5, 25, '평균 5, 표준편차를 가장 크게']];
  M.reg('u7a8', {
    unit: 'u7', sec: 0, order: 3, kind: 'game', title: '평균은 같은데 다른 반: 표준편차를 맞춰라',
    scene: { icon: '△', tag: '쪽지 시험 결과', html: '학생 8명이 본 10점 만점 쪽지 시험이에요. 두 반의 평균이 모두 5점이어도, 한 반은 모두 5점이고 다른 반은 0점과 10점이 반씩일 수 있어요.', q: '평균은 그대로 두고 흩어진 정도만 바꾸려면 점수를 어떻게 옮겨야 할까?' },
    concept: '<ul><li>한 명의 점수를 1점 올리고 다른 한 명을 1점 내리면 합이 그대로라서 <b>평균은 변하지 않아요.</b></li><li>두 점이 평균에서 멀어지면 표준편차가 커지고, 가까워지면 작아져요.</li><li>편차를 제곱하기 때문에 멀리 있는 한 명이 가까이 있는 여러 명보다 분산에 더 큰 영향을 줘요.</li><li>모든 변량이 같으면 표준편차는 0이에요.</li></ul>',
    notes: { ask: ['평균을 그대로 두려면 점을 몇 개씩 옮겨야 하나요?', '같은 표준편차가 되는 다른 배치도 있을까요?'], err: ['평균이 같으면 표준편차도 같다고 생각', '점들이 한 값에 많이 몰려 있으면 무조건 표준편차가 작다고 생각 (0점과 10점에 몰린 경우)'], min: 12 },
    mount(el) {
      let v, mi = 0, goal, done = false, wins = 0;
      const W = 960, H = 414, X = (x) => 100 + x * 76, BY = 222;
      const A0 = M.art, svg = M.svg(W, H), bg = s('g'), base = s('g'), beam = s('g'), sqs = s('g'); svg.append(bg, base, beam, sqs);
      /* 교실 책상 위의 나무 시소 */
      bg.append(A0.scene('room', { w: W, h: H, ground: BY + 84, window: false, wall: '#e3f1fa' }), A0.shadow(W / 2, BY + 96, 380)); let rot = 0, stopB = null;
      const pals = ['minjun', 'seoa'].map((k, i) => { const p = A0.PEOPLE[k]({ h: 118, pose: 'think', look: i ? -.7 : .7 }), q = s('g', { transform: `translate(${i ? W - 34 : 34},${BY + 146})` }); q.append(p); bg.append(q); return p; });
      const dots = [], info = h('div', { class: 'mo-exit' }), mis = h('div', { class: 'mo-prob' }), msg = h('div', { class: 'mo-cmsg' });
      const mean = () => sum(v) / N7, vari = () => { const m = mean(); return sum(v.map((x) => (x - m) ** 2)) / N7; };
      { const bx = X(-0.5), bw = X(10.5) - bx, wd = s('g', { filter: 'url(#jm-sh-lg)' }); wd.append(s('path', { d: `M${bx},${BY - 6} l12,-9 h${bw} l-12,9 z`, fill: '#efcf9f' }), s('path', { d: `M${bx + bw},${BY - 6} l12,-9 v36 l-12,9 z`, fill: '#8a5a2e' }), s('rect', { x: bx, y: BY - 6, width: bw, height: 36, rx: 3, fill: A0.mat.wood('#d3a066') }), s('path', { d: `M${bx + 2},${BY - 5} h${bw - 4}`, stroke: '#fff', 'stroke-width': 2, opacity: .6 })); beam.append(wd); }
      for (let i = 0; i <= 10; i++) { line(beam, [X(i), BY - 5], [X(i), BY + 3], '#5b3a1c', 3); beam.append(s('text', { x: X(i), y: BY + 24, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#3d2511', stroke: '#f6dfbd', 'stroke-width': 4, 'paint-order': 'stroke', text: i })); }
      for (let i = 0; i < N7; i++) { const c = s('circle', { r: 15.5, class: 'mo-dot', fill: M.d3.ball('#2f6fed'), 'data-d3': 1, filter: 'url(#jm-sh)' }); dots.push(c); beam.append(c); M.drag(svg, c, (p) => { const n = Math.max(0, Math.min(10, Math.round((p.x - 100) / 76))); if (n !== v[i]) { v[i] = n; draw(); } }, () => check()); }
      function load(k) {
        mi = k; done = false;
        if (k < MIS.length) goal = { m: MIS[k][0], v: MIS[k][1], t: MIS[k][2] };
        else { let a, m; do { a = Array.from({ length: N7 }, () => R(1, 9)); m = sum(a) / N7; } while (!Number.isInteger(m) || !Number.isInteger(sum(a.map((x) => (x - m) ** 2)) / N7) || new Set(a).size < 3); goal = { m, v: sum(a.map((x) => (x - m) ** 2)) / N7 }; goal.t = `평균 ${goal.m}, 표준편차 ${M.sqrtHTML(goal.v)}` + (Number.isInteger(Math.sqrt(goal.v)) ? '' : ` (분산 ${goal.v})`); }
        v = [2, 4, 4, 5, 5, 6, 7, 7]; msg.textContent = '점을 끌어서 옮겨 보세요. 막대가 수평이 되면 평균이 맞은 거예요.'; draw();
      }
      function check() { if (done || Math.abs(mean() - goal.m) > 1e-9 || Math.abs(vari() - goal.v) > 1e-9) return; done = true; wins++; M.cheer('미션 성공!'); A0.win(svg, X(goal.m), BY + 40); A0.burst(svg, X(goal.m), BY - 90, { kind: 'confetti', n: 26, spread: 220 }); msg.textContent = '성공! 같은 평균과 표준편차가 나오는 다른 배치도 찾아보세요.'; draw(); }
      function draw() {
        const m = mean(), va = vari(), cnt = {}, off = Math.max(-6, Math.min(6, (m - goal.m) * 5));
        const even = Math.abs(m - goal.m) < 1e-9, tilt = (a) => { rot = a; beam.setAttribute('transform', `rotate(${a.toFixed(2)} ${X(goal.m)} ${BY + 30})`); };
        if (stopB) stopB(); { const o = rot; stopB = Math.abs(o - off) < .01 ? (tilt(off), null) : A0.tween(520, (t) => tilt(o + (off - o) * t), 'spring', () => { stopB = null; }); }
        const fx = X(goal.m), fc = even ? '#12a36d' : '#d98a3d'; M.clear(base).append(A0.shadow(fx + 4, BY + 92, 46), s('path', { d: `M${fx},${BY + 28} L${fx + 34},${BY + 92} l12,-8 L${fx + 9},${BY + 24} Z`, fill: M.mixColor(fc, '#0b1a30', .35) }), s('path', { d: `M${fx},${BY + 28} L${fx - 34},${BY + 92} H${fx + 34} Z`, fill: M.d3.face(fc) }), s('path', { d: `M${fx - 1},${BY + 32} L${fx - 31},${BY + 89}`, stroke: '#fff', 'stroke-width': 2.4, opacity: .55, 'stroke-linecap': 'round' }));
        txt(base, fx, BY + 118, '받침점 = 목표 평균 ' + goal.m, '#5a3c0c', 21); pals.forEach((p) => p.pose(done ? 'cheer' : even ? 'hold' : 'think').face(done ? 'happy' : even ? 'smile' : 'think'));
        v.forEach((x, i) => { cnt[x] = (cnt[x] || 0) + 1; dots[i].setAttribute('cx', X(x)); dots[i].setAttribute('cy', BY - 26 - (cnt[x] - 1) * 29); });
        M.clear(sqs); const sm = v.slice().sort((a, b) => a - b), full = sum(sm.map((x) => Math.abs(x - m) * 9 + 18)), k9 = Math.min(1, 700 / full); txt(sqs, 116, BY + 172, '편차²', '#5a3c0c', 20); let px = 156; sm.forEach((x) => { const a = Math.max(3, Math.abs(x - m) * 9 * k9), y = BY + 178 - a; sqs.append(a > 6 ? M.d3.box(px, y, a, a, Math.min(9, a * .3), '#e0675c') : s('rect', { x: px, y, width: a, height: a, fill: '#e0675c' })); px += a + 18; });
        mis.innerHTML = `미션 ${mi + 1}: ${goal.t}`;
        const okM = Math.abs(m - goal.m) < 1e-9, okV = Math.abs(va - goal.v) < 1e-9, sd = Number.isInteger(+va.toFixed(6)) ? M.sqrtHTML(Math.round(va)) : '약 ' + M.num(Math.sqrt(va));
        M.clear(info).append(...[['평균', M.num(m, 3), okM], ['분산', M.num(va, 3), okM && okV], ['표준편차', sd, okM && okV]].map(([t, x, ok]) => h('div', { class: 'mo-card' + (ok ? ' ok' : '') }, h('small', null, t), h('b', { html: x }))));
      }
      el.append(h('div', { class: 'mo-sdtop' }, mis, info), h('div', { class: 'svgbox' }, svg), msg, h('div', { class: 'lh-row' }, M.btn('다음 미션 ▶', () => load(mi + 1), 'primary'), M.btn('점 되돌리기', () => load(mi), 'ghost'), M.btn('첫 미션으로', () => load(0), 'ghost')));
      load(0);
      return () => { if (stopB) stopB(); };
    },
  });

  M._more = { CASES, GRADE, GEN, SPR, MIS, TRI, fly, mkLevel, drawField };

  M.addCss('more', `
.mo-prob { font-size: 1.75rem; font-weight: 800; color: #112135; line-height: 1.5; margin: 8px 0 14px; word-break: keep-all; }
.mo-casehd, .mo-ihd, .mo-thd { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; color: #587186; font-weight: 800; }
.mo-lines { display: flex; flex-direction: column; gap: 10px; }
.mo-line { display: flex; align-items: center; gap: 16px; text-align: left; font: inherit; font-size: 1.6rem; font-weight: 700; color: #112135; background: #fff; border: 2px solid #b9d8ed; border-radius: 16px; padding: 14px 20px; cursor: pointer; }
.mo-line:hover { border-color: #3e99e3; }
.mo-line b { color: #2c85cc; }
.mo-line em { margin-left: auto; font-style: normal; font-size: 1.15rem; color: #587186; white-space: nowrap; }
.mo-line.none { font-size: 1.25rem; background: #e7f4fd; }
.mo-line.miss { opacity: .5; text-decoration: line-through; }
.mo-line.dim { opacity: .6; }
.mo-line.bad { border-color: #e5484d; background: #fdebe7; }
.mo-line.ok { border-color: #12a36d; background: #e5f6ec; }
.mo-stamp { font-style: normal; color: #c92a2a; border: 3px solid #c92a2a; border-radius: 10px; padding: 0 12px; font-weight: 900; transform: rotate(-6deg); }
.mo-line em + .mo-stamp { margin-left: 0; } .mo-line span + .mo-stamp { margin-left: auto; }
.mo-why { margin-top: 14px; background: #eef7fe; border: 1px solid #99cefe; border-radius: 16px; padding: 12px 20px; color: #112135; font-size: 1.25rem; }
.mo-why p { margin: 6px 0; } .mo-why b { color: #146aa9; margin-right: 8px; }
.mo-warm { display: flex; flex-direction: column; gap: 14px; margin-top: 16px; }
.mo-wq { display: flex; align-items: center; gap: 20px; background: #fff; border: 1px solid #b9d8ed; border-radius: 18px; padding: 20px 24px; color: #112135; }
.mo-wn { font-size: 2rem; color: #3e99e3; } .mo-wt { flex: 1; font-size: 1.6rem; font-weight: 700; word-break: keep-all; } .mo-wt small { display: block; font-size: 1rem; color: #587186; }
.mo-wa { font-size: 2.2rem; font-weight: 900; color: #0b7a4f; }
.mo-exit { display: flex; gap: 14px; flex-wrap: wrap; align-items: stretch; margin: 14px 0; }
.mo-card { background: #fff; border: 2px solid #b9d8ed; border-radius: 16px; padding: 12px 22px; min-width: 130px; display: flex; flex-direction: column; align-items: center; color: #112135; }
.mo-card b { font-size: 2.2rem; line-height: 1.3; } .mo-card small, .mo-card span { color: #587186; font-weight: 700; } .mo-card b span { color: inherit; } .mo-card.ok { border-color: #12a36d; background: #e5f6ec; }
.mo-feel { flex: 1 1 420px; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.mo-feel .lh-bar { grid-template-columns: 190px 1fr 70px; font-size: 1.1rem; } .mo-feel .lh-bt { height: 28px; }
.mo-f0 .lh-bt i { background: #12a36d; } .mo-f1 .lh-bt i { background: #e0a030; } .mo-f2 .lh-bt i { background: #e5484d; }
.mo-memos { display: flex; flex-wrap: wrap; gap: 10px; } .mo-memo { background: #eef7fe; border-radius: 12px; padding: 10px 16px; color: #112135; font-weight: 700; } .mo-memo small { display: block; color: #146aa9; }
.mo-grade { display: grid; grid-template-columns: 1fr 1.1fr; gap: 22px; align-items: start; }
.mo-paper { background: #fefefe; border: 1px solid #bad2e3; border-left: 6px solid #e5a29a; border-radius: 10px; padding: 14px 20px; color: #22324a; }
.mo-paper p { margin: 10px 0; font-size: 1.3rem; font-weight: 600; } .mo-paper small { color: #587186; font-weight: 700; }
.mo-crit { background: #fff; border: 2px solid #b9d8ed; border-radius: 14px; padding: 10px 16px; margin-bottom: 8px; color: #112135; font-size: 1.1rem; }
.mo-crit > div { display: flex; gap: 12px; align-items: baseline; } .mo-crit b { color: #2c85cc; white-space: nowrap; } .mo-crit em { margin-left: auto; font-style: normal; font-weight: 900; white-space: nowrap; } .mo-crit p { margin: 4px 0 0; color: #3a5164; font-size: 1rem; }
.mo-crit.ok { border-color: #12a36d; } .mo-crit.ok em { color: #0b7a4f; } .mo-crit.no { border-color: #e5484d; } .mo-crit.no em { color: #c92a2a; }
.mo-dist { display: flex; gap: 10px; align-items: flex-end; height: 150px; margin-top: 12px; color: #112135; } .mo-dist div { flex: 1; display: flex; flex-direction: column; align-items: center; } .mo-dist i { width: 100%; background: #afd1e8; border-radius: 8px 8px 0 0; } .mo-dist .on i { background: #12a36d; } .mo-dist .on span { color: #0b7a4f; font-weight: 900; }
.mo-items { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 12px; } .mo-item { background: #fff; border: 1px solid #b9d8ed; border-radius: 16px; padding: 14px 18px; color: #112135; display: flex; flex-direction: column; gap: 10px; } .mo-item.used { background: #e2eff8; } .mo-ihd b { color: #112135; font-size: 1.15rem; }
.mo-iq { font-size: 1.2rem; font-weight: 700; overflow-wrap: anywhere; } .mo-iq small { display: block; color: #587186; }
.mo-esc { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 12px; }
.mo-team { background: #fff; border: 2px solid #b9d8ed; border-radius: 18px; padding: 14px 18px; } .mo-team.empty { opacity: .5; } .mo-team.out { border-color: #12a36d; background: #e5f6ec; } .mo-thd b { font-size: 1.3rem; color: #112135; } .mo-thd small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mo-locks { display: flex; gap: 8px; margin: 10px 0; } .mo-locks span { flex: 1; height: 46px; border-radius: 12px; display: grid; place-items: center; font-weight: 900; font-size: 1.15rem; background: #d4e6f3; color: #587186; } .mo-locks .now { background: #b2dffe; color: #112135; box-shadow: inset 0 0 0 3px #3e99e3; } .mo-locks .on { background: #12a36d; color: #fff; } .mo-locks .door { flex: 1.5; }
.mo-tst { display: flex; justify-content: space-between; align-items: center; color: #3a5164; font-weight: 800; min-height: 34px; }
.mo-nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 1.15rem; } .lh-bar:has(.mo-nm) { grid-template-columns: 150px 1fr 80px; }
.mo-can { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(260px, 1fr); gap: 20px; align-items: start; } .mo-cctl { display: flex; flex-direction: column; gap: 14px; color: #112135; }
.mo-cmsg { font-size: 1.2rem; font-weight: 800; color: #233b5a; background: #fff; border-radius: 12px; padding: 10px 16px; margin: 10px 0; }
.mo-cscore { display: flex; gap: 12px; align-items: center; margin-bottom: 10px; flex-wrap: wrap; } .mo-cscore div { color: #fff; border-radius: 14px; padding: 6px 20px; font-weight: 800; display: flex; gap: 14px; align-items: baseline; } .mo-cscore b { font-size: 1.7rem; }
.mo-st { background: #fff; border: 1px solid #b9d8ed; border-radius: 14px; padding: 12px 16px; font-size: 1.15rem; } .mo-st b { color: #2c85cc; margin-right: 6px; } .mo-st.cur { border-color: #3e99e3; box-shadow: 0 0 0 2px #b2dffe; }
.mo-ph { display: flex; flex-direction: column; gap: 10px; } .mo-ph[hidden] { display: none; }
.mo-ph .mo-paper { padding: 10px 14px; } .mo-ph .mo-paper p { font-size: 1.05rem; margin: 6px 0; }
.mo-feelb, .mo-ox { min-height: 50px; padding: 10px 14px; justify-content: center; } .mo-pc { display: flex; flex-direction: column; gap: 6px; font-weight: 700; } .mo-pc b { color: #2f6fed; }
.mo-ta { font: inherit; font-size: 1.15rem; padding: 12px 14px; border-radius: 14px; border: 2px solid #c9d3e0; background: #f7f9fc; color: #16243a; width: 100%; box-sizing: border-box; resize: vertical; }
.mo-keys { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; } .mo-keys button { font: inherit; font-weight: 800; border: 0; border-radius: 10px; background: #eef3fa; color: #16243a; height: 42px; }
.mo-chrow { display: grid; grid-template-columns: 62px 1fr; gap: 8px; } .mo-chrow button { font: inherit; font-weight: 900; border: 2px solid #c9d3e0; border-radius: 14px; background: #fff; color: #2f6fed; } .mo-chrow .on { background: #12a36d; border-color: #12a36d; color: #fff; }
.mo-gsel { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; } .mo-gsel button { font: inherit; font-size: 1.8rem; font-weight: 900; height: 84px; border-radius: 18px; border: 3px solid #d7dfeb; background: #fff; color: #16243a; } .mo-gsel .on { border-color: #2f6fed; background: #e8f0ff; }
.mo-sq { font-size: 2.6rem; font-weight: 900; text-align: center; } .mo-disp { height: 58px; line-height: 58px; text-align: center; font-size: 2.1rem; font-weight: 900; background: #f2f5f9; border-radius: 14px; white-space: pre; }
.mo-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .mo-pad button { font: inherit; font-size: 1.6rem; font-weight: 900; height: 58px; border: 0; border-radius: 14px; background: #eef3fa; color: #16243a; touch-action: manipulation; } .mo-pad .ok { background: #2563eb; color: #fff; font-size: 1.2rem; } .mo-pad .sub { font-size: 1.1rem; }
.mo-g { color: #0e7a4f; } .mo-r { color: #b3392c; } .mo-pcv { width: 100%; border-radius: 14px; display: block; } .mo-pban { font-size: 1rem; min-height: 2.8em; } .mo-sl { grid-template-columns: 26px 44px 1fr 44px 58px; }
.lv-c.wrong.mo-ox { border-color: #e5484d; } .mo-dot { cursor: grab; transition: cx .22s ease-out, cy .3s cubic-bezier(.4,1.5,.6,1); }
@media (prefers-reduced-motion: reduce) { .mo-dot { transition: none; } }
.tm-menu { max-height: calc(100vh - 80px); overflow-y: auto; }
.mo-sdtop { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; } .mo-sdtop .mo-exit { margin: 0 0 10px; } .mo-sdtop .mo-card { padding: 4px 18px; } .mo-sdtop .mo-card b { font-size: 1.8rem; }
@media (max-width: 980px) { .mo-grade, .mo-can { grid-template-columns: 1fr; } }
`);
})();
