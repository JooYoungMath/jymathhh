/* 3학년 Ⅰ. 실수와 그 계산: 실생활 활동 */
(function () {
  const R = M.rl, { h, s } = M;

  /* ================= 사고 조사관: 자국 길이 d m → 속력 √(200d) = 10√(2d) km/h ================= */
  R.put('u1r3', (host) => {
    const { root, fig, side, foot } = R.lay(host), W = 900, H = 430, G = 330, X0 = 120, K = 11; /* 1 m = 11 */
    const sv = R.svg(W, H), v = (d, k) => Math.sqrt(k * d); fig.append(sv);
    let d = 32, k = 200, busy = false, stop = null, tries = 0;
    /* 배경은 한 번만 */
    sv.append(M.art.scene('city', { x: 0, y: 0, w: W, h: H, ground: G - 40, seed: 7 }), s('rect', { x: 0, y: G - 34, width: W, height: 92, fill: M.art.mat.asphalt('#66727f') }), s('rect', { x: 0, y: G - 34, width: W, height: 5, fill: '#e9eef2' }), s('rect', { x: 0, y: G + 53, width: W, height: 5, fill: '#e9eef2' }));
    const wet = s('rect', { x: 0, y: G - 29, width: W, height: 82, fill: '#7fc1ee', opacity: 0 }), mark = s('g'), car = R.car('car', '#e2574c', 1), tape = s('g'); sv.append(wet, mark, tape, car);
    const cop = M.art.PEOPLE.seoa({ h: 128, pose: 'point', face: 'think' }); cop.setAttribute('transform', 'translate(58,' + (G + 66) + ')'); sv.append(cop);
    const big = R.t(W / 2, 62, '', { size: 34 }); sv.append(big);
    /* 조작 */
    const st = R.stat([['자국 길이', '32 m'], ['200 × d', '6400'], ['속력', '?']]), eq = R.eq(), fb = R.fb('자국의 길이를 바꾸고 <b>다시 달려 보기</b>를 눌러 보세요.');
    const sl = M.slider({ label: '자국 길이 d', min: 2, max: 60, step: 1, value: d, fmt: (x) => x + ' m', onInput: (x) => { d = x; draw(); check(); } });
    const road = M.seg([{ label: '마른 도로', value: 200 }, { label: '젖은 도로', value: 100 }], k, (x) => { k = x; draw(); });
    const run = M.btn('다시 달려 보기', () => play(), 'primary');
    const goals = R.goals(['자국이 32 m일 때 속력을 구해요.', '속력이 <b>딱 60 km/h</b>일 때의 자국을 만들어요.', '자국이 몇 배가 되면 속력이 2배가 되는지 골라요.'], () => fb.say('조사 끝! √(200d) = √(100 × 2d) = 10√(2d)예요. 자국이 4배이면 √4 = 2라서 속력은 2배예요.', 'g'));
    const ask = R.ask({ label: '32 m → 시속', unit: 'km', ok: (x) => x === 80 || (x === 6400 ? '6400은 200 × 32예요. 제곱해서 6400이 되는 양수를 찾아요.' : '200 × 32 = 6400이에요. □ × □ = 6400인 양수 □는?'), win: () => { goals.ok(0, '맞아요, 80 km/h!'); d = 32; sl.set(32); draw(); play(); } });
    const pick = R.pick([{ t: '2배', v: 2 }, { t: '4배', v: 4 }, { t: '8배', v: 8 }], (x, b, i) => { if (goals.is(2)) return; if (x === 4) { pick.mark(i, 'ok'); pick.lock(); goals.ok(2, '4배!'); fb.say('√(200 × 4d) = √4 × √(200d) = <b>2</b>√(200d)예요. 8 m는 40 km/h, 32 m는 80 km/h로 확인해 봐요.', 'g'); } else { pick.mark(i, 'no'); fb.say(x === 2 ? '16 m는 약 57 km/h, 32 m는 80 km/h예요. 2배가 아니에요.' : '4 m는 약 28 km/h, 32 m는 80 km/h예요. 2배를 넘어요.', 'r'); M.cheer('자국 길이를 바꿔 확인해 봐요', 'bad'); } }, { col: 3, colM: 3 });
    side.append(goals.el, sl.el, road, R.btns(run), st.el);
    foot.append(eq.el, ask.el, h('div', { class: 'rl-q' }, '속력이 2배였다면 자국은 몇 배일까요?'), pick.el, fb.el, R.note('마른 도로와 젖은 도로의 수는 어림한 예시예요. 실제 조사에서는 도로와 타이어 상태, 영상까지 함께 살펴봐요.'));
    const inside = (n) => { const [c, r] = M.simpSqrt(n); return r === 1 ? String(c) : M.r(r, c === 1 ? '' : c); };
    function draw() {
      const x1 = X0 + 40, x2 = x1 + d * K, e = v(d, k); wet.setAttribute('opacity', k === 100 ? .3 : 0); M.clear(mark); M.clear(tape);
      mark.append(s('path', { d: 'M' + x1 + ',' + (G + 6) + 'H' + x2 + 'M' + x1 + ',' + (G + 26) + 'H' + x2, stroke: '#1d252d', 'stroke-width': 7, 'stroke-opacity': .72, fill: 'none', 'stroke-linecap': 'round' }));
      tape.append(s('rect', { x: x1, y: G + 64, width: d * K, height: 15, rx: 3, fill: '#ffd34d', stroke: '#a87a08', 'stroke-width': 1.5 })); for (let m = 0; m <= d; m += d > 12 ? 5 : 1) tape.append(s('line', { x1: x1 + m * K, x2: x1 + m * K, y1: G + 64, y2: G + 72, stroke: '#5a4204', 'stroke-width': 2 }));
      tape.append(R.t(x1 + d * K / 2, G + 97, d + ' m', { size: 23 }));
      if (!busy) { car.at(x2 + 42, G + 32); car.roll(0); }
      big.textContent = ''; st.set(0, d + ' m'); st.set(1, String(k * d)); const r = Math.sqrt(k * d), whole = Math.abs(r - Math.round(r)) < 1e-9; st.set(2, goals.is(0) || d !== 32 ? (whole ? r : '약 ' + r.toFixed(1)) + ' km/h' : '?');
      eq.set(M.r(k + ' × ' + d) + ' = ' + M.r(k * d) + (goals.is(0) || d !== 32 ? ' = <b>' + inside(k * d) + '</b>' : ' = <b>?</b>'));
    }
    const check = () => { if (k === 200 && d === 18 && goals.ok(1, '딱 60 km/h!')) fb.say('√(200 × 18) = √3600 = 60이에요. 자국이 18 m보다 길면 제한 속력을 넘은 거예요.', 'g'); };
    function play() { if (busy) return; const e = v(d, k), x1 = X0 + 40, x2 = x1 + d * K, a = -120, all = x2 - a; busy = true; run.disabled = true; mark.style.opacity = 0;
      const T = M.art.quiet() ? 1 : 1500, end = () => { busy = false; run.disabled = false; if (!R.live(sv)) return; mark.style.opacity = 1; draw(); big.textContent = goals.is(0) || d !== 32 ? '시속 약 ' + Math.round(e) + ' km로 달리다 멈췄어요' : '자국 32 m를 남기고 멈췄어요'; };
      stop = M.art.tween(T, (t) => { const x = a + all * t; car.at(x + 42, G + 32); car.roll(x - a); if (x > x1) { mark.style.opacity = 1; } }, 'out', end); }
    draw(); return () => { busy = false; if (typeof stop === 'function') stop(); };
  });
/*V28A*/

  /* ---------- 이 단원에서 함께 쓰는 작은 도구 ---------- */
  /* 화면을 떠나면 모두 멈추는 움직임 모음 */
  const moves = () => { const L = []; return { go(ms, fn, ease, done) { const f = M.art.tween(ms, fn, ease, done); L.push(f); return f; }, end: () => L.forEach((f) => typeof f === 'function' && f()) }; };
  /* 그림 속 근호: 계수 c, 근호 안 n. (x, y)는 왼쪽 아래 */
  const root = (x, y, c, n, z = 24, fill = R.INK) => { const g = s('g'), w = (t) => String(t).length * z * .57, a = x + (c === '' ? 0 : w(c)), b = a + z * .62, e = b + w(n) + 3, ln = (o) => s('path', { d: 'M' + a + ',' + (y - z * .32) + 'l' + z * .13 + ',' + -z * .1 + 'l' + z * .2 + ',' + z * .48 + 'L' + (b - 1) + ',' + (y - z * .94) + 'H' + e, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...o }); g.append(ln({ stroke: '#fff', 'stroke-width': 8 }), ln({ stroke: fill, 'stroke-width': 2.6 })); if (c !== '') g.append(R.t(x, y, c, { size: z, anchor: 'start', fill })); g.append(R.t(b + 2, y, n, { size: z, anchor: 'start', fill })); g.w = e - x; return g; };

  /* ================= 1600만 화소: 넓이(점의 수)로 한 변 찾기 ================= */
  R.put('u1r1', (host) => {
    const { fig, side, foot } = R.lay(host), W = 900, H = 440, mv = moves(), X0 = 62, Y0 = 52, U = 330 / 4500; /* 점 1개 = U */
    const sv = R.svg(W, H), man = (v) => M.num(v / 10000, 0) + '만'; fig.append(sv);
    let goal = 1600, x = 1500, busy = false;
    const defs = s('defs'), clip = s('clipPath', { id: 'u1r1c' }), cr = s('rect', { x: X0, y: Y0, width: 10, height: 10 }); clip.append(cr); defs.append(clip);
    const pic = (o) => { const g = s('g', o); g.append(M.art.scene('mount', { x: X0, y: Y0, w: 350, h: 344, ground: Y0 + 238, seed: 11, trees: 3 })); return g; };
    const who = M.art.PEOPLE.jiu({ h: 122, pose: 'wave', face: 'happy' }); who.setAttribute('transform', 'translate(' + (X0 + 92) + ',' + (Y0 + 312) + ')');
    const whole = pic(), dark = s('path', { 'fill-rule': 'evenodd', fill: '#0b1a2e', opacity: .72 }); whole.append(who);
    sv.append(defs, s('rect', { x: 0, y: 0, width: W, height: H, fill: M.art.mat.wood('#d9b182') }), s('rect', { x: 18, y: 16, width: 504, height: 408, rx: 40, fill: '#16293f', filter: 'url(#jm-sh-lg)' }), s('rect', { x: 34, y: 32, width: 472, height: 376, rx: 26, fill: '#0b1a2e' }), whole, dark);
    const lines = s('g', { 'clip-path': 'url(#u1r1c)' }); for (let k = 1; k <= 4; k++) lines.append(s('path', { d: 'M' + (X0 + k * 1000 * U) + ',' + Y0 + 'V' + (Y0 + 334) + 'M' + X0 + ',' + (Y0 + k * 1000 * U) + 'H' + (X0 + 334), stroke: '#fff', 'stroke-width': 2, 'stroke-opacity': .85 }));
    const edge = s('rect', { x: X0, y: Y0, fill: 'none', stroke: '#ffd34d', 'stroke-width': 5 }), hd = s('g', { 'aria-label': '사진 귀퉁이: 화살표 키로 크기 바꾸기' }); hd.append(s('circle', { r: 26, fill: '#fff', opacity: .01 }), s('circle', { r: 16, fill: '#ffd34d', stroke: '#fff', 'stroke-width': 4 }), s('path', { d: 'M-6,-6L6,6M6,-1V6H-1M-6,1V-6H1', stroke: '#5a4204', 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }));
    const flash = s('rect', { x: X0, y: Y0, width: 350, height: 344, fill: '#fff', opacity: 0, 'pointer-events': 'none' });
    const shut = s('g', { role: 'button', tabindex: 0, 'aria-label': '사진 찍기', style: { cursor: 'pointer' }, onclick: () => shoot() }); shut.append(s('circle', { cx: 460, cy: 224, r: 31, fill: '#fff' }), s('circle', { cx: 460, cy: 224, r: 24, fill: '#e2574c', stroke: '#16293f', 'stroke-width': 3 }));
    sv.append(lines, edge, flash, shut, R.t(460, 283, '찍기', { size: 21 }), hd);
    /* 오른쪽: 돋보기와 점의 수 막대 */
    const lens = s('g'); lens.append(s('path', { d: 'M762,186L806,232', stroke: '#8a5a2b', 'stroke-width': 17, 'stroke-linecap': 'round' }), s('circle', { cx: 694, cy: 116, r: 88, fill: '#eef6fc', filter: 'url(#jm-sh)' }));
    const cp = s('clipPath', { id: 'u1r1z' }); cp.append(s('circle', { cx: 694, cy: 116, r: 78 })); defs.append(cp); const dots = s('g', { 'clip-path': 'url(#u1r1z)' }), col = ['#7cc067', '#8dcc75', '#6db45b', '#9bd27f', '#63a94f', '#a9d98d']; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) dots.append(s('rect', { x: 616 + i * 18, y: 38 + j * 18, width: 16, height: 16, fill: col[(i * 5 + j * 3 + i * j) % 6] })); lens.append(dots, s('circle', { cx: 694, cy: 116, r: 82, fill: 'none', stroke: '#5a6b7c', 'stroke-width': 9 })); sv.append(lens, R.t(690, 236, '크게 보면 점(화소)', { size: 21 }));
    const bar = s('rect', { x: 556, y: 318, height: 40, width: 0, rx: 8, fill: '#2a8fe6' }), tg = s('g'); sv.append(s('rect', { x: 540, y: 252, width: 340, height: 166, rx: 18, fill: '#fff', filter: 'url(#jm-sh)' }), R.t(710, 284, '사진 속 점의 수', { size: 22 }), s('rect', { x: 556, y: 318, width: 308, height: 40, rx: 8, fill: '#e2edf6' }), bar, tg); const cnt = R.t(710, 398, '', { size: 26, fill: R.BLUE }); sv.append(cnt);
    /* 조작 */
    const fb = R.fb('노란 귀퉁이를 끌어 점의 수를 맞춘 다음 <b>찍기</b>를 눌러요. 흰 선 한 칸은 1000 × 1000 = 100만 개예요.'), eq = R.eq(), box = h('div', { class: 'rl' });
    const goals = R.goals(['<b>1600만</b> 화소에 딱 맞는 사진을 찍어요.', '<b>400만</b> 화소로도 찍고 한 변을 견주어요.', '<b>200만</b> 화소의 한 변을 정확히 나타내요.', '제곱해서 1600만이 되는 수를 <b>모두</b> 찾아요.'], () => fb.say('제곱해서 a가 되는 수가 a의 제곱근이에요. 딱 떨어지지 않으면 ' + M.r('a') + '처럼 근호로 정확히 적어요.', 'g'));
    const seg = M.seg([200, 400, 900, 1600].map((v) => ({ label: v + '만', value: v })), goal, (v) => { goal = v; draw(); ask(); });
    const st = R.step({ label: '한 변의 점', min: 500, max: 4500, step: 100, value: x, unit: '개', on: (v) => { x = v; draw(); } });
    side.append(goals.el, h('div', { class: 'rl-note', html: '<b>화소 수 고르기</b>' }), seg, st.el, eq.el); foot.append(box, fb.el, R.note('실제 휴대폰 사진은 보통 가로와 세로가 달라요. 여기서는 정사각형으로 찍는다고 생각했어요.'));
    const sqr = R.pick([{ t: '4000', v: 1 }, { t: '4000과 −4000', v: 2 }, { t: '800만', v: 3 }], (v, b, i) => { if (goals.is(3)) return; if (v === 2) { sqr.mark(i, 'ok'); sqr.lock(); goals.ok(3, '두 개를 모두 찾았어요!'); fb.say('(−4000) × (−4000)도 1600만이에요. 제곱근은 4000과 −4000이지만, 사진의 한 변은 양수라서 <b>4000개</b>예요.', 'g'); } else { sqr.mark(i, 'no'); fb.say(v === 1 ? '4000은 맞아요. 그런데 음수도 제곱하면 양수가 돼요. 하나가 더 있어요.' : '800만은 1600만의 반이에요. 2배 해서가 아니라 <b>제곱해서</b> 1600만이 되는 수를 찾아요.', 'r'); M.cheer('다시 생각해 봐요', 'bad'); } }, { col: 3, colM: 3 });
    const two = R.pick([{ t: '1400', v: 1 }, { t: M.r('2000000'), v: 2 }, { t: '1000000', v: 3 }], (v, b, i) => { if (goals.is(2)) return; if (v === 2) { two.mark(i, 'ok'); two.lock(); goals.ok(2, '근호로 정확히!'); fb.say(M.r('2000000') + '은 제곱해서 정확히 200만이 되는 양수예요. 1400보다 크고 1500보다 작아요(약 1414.2).', 'g'); } else { two.mark(i, 'no'); fb.say(v === 1 ? '1400 × 1400 = 196만이라 4만 개가 모자라요. 1500 × 1500 = 225만은 넘쳐요.' : '1000000은 200만의 반이에요. 한 변이 100만이면 점은 1조 개나 돼요.', 'r'); M.cheer('다시 생각해 봐요', 'bad'); } }, { col: 3, colM: 3 });
    const q2 = h('div', { class: 'rl-q' }, '200만 화소 사진의 한 변을 정확히 나타내면?'), q1 = h('div', { class: 'rl-q', html: 'x<sup>2</sup> = 1600만인 수 x를 모두 고르면?' });
    const ask = () => { M.clear(box); goal === 200 ? box.append(q2, two.el) : box.append(q1, sqr.el); };
    function draw() {
      const w = x * U, n = x * x, max = Math.max(goal * 1e4 * 1.3, 0), full = n >= max, same = n === goal * 1e4; cr.setAttribute('width', w); cr.setAttribute('height', w); edge.setAttribute('width', w); edge.setAttribute('height', w); hd.setAttribute('transform', 'translate(' + (X0 + w) + ',' + (Y0 + w) + ')');
      dark.setAttribute('d', 'M' + X0 + ',' + Y0 + 'h350v344h-350ZM' + X0 + ',' + Y0 + 'v' + w + 'h' + w + 'v' + -w + 'Z'); bar.setAttribute('width', 308 * Math.min(1, n / max)); bar.setAttribute('fill', same ? '#18a673' : n > goal * 1e4 ? '#ef8a3c' : '#2a8fe6'); cnt.textContent = man(n) + ' 개' + (same ? ', 딱 맞아요' : n > goal * 1e4 ? ', 넘쳐요' : ', 모자라요');
      M.clear(tg); const tx = 556 + 308 / 1.3; tg.append(s('line', { x1: tx, x2: tx, y1: 310, y2: 364, stroke: '#b3261e', 'stroke-width': 4 }), R.t(tx - 8, 309, goal + '만', { size: 20, fill: '#b3261e' })); st.set(x); eq.set(x + ' × ' + x + '<br>= <b>' + man(n) + '</b>' + (same ? '' : ' <em>≠ ' + goal + '만</em>'));
    }
    function shoot() {
      if (busy) return; const n = x * x, g = goal * 1e4;
      if (goal === 200) return fb.say(n < g ? x + ' × ' + x + ' = ' + man(n) + '이라 모자라요. ' + (x === 1400 ? '1500이면 225만으로 넘쳐요. 1400과 1500 사이의 어떤 수일까요?' : '더 키워 봐요.') : x + ' × ' + x + ' = ' + man(n) + '이라 넘쳐요. ' + (x === 1500 ? '1400이면 196만으로 모자라요. 1400과 1500 사이의 어떤 수일까요?' : '더 줄여 봐요.'), 'r');
      if (n !== g) { M.art.nudge(edge); fb.say(n < g ? '점이 ' + man(g - n) + ' 개 모자라요. 귀퉁이를 더 끌어요.' : '점이 ' + man(n - g) + ' 개 넘쳐요. 조금 줄여요.', 'r'); M.cheer('점의 수가 달라요', 'bad'); return; }
      busy = true; mv.go(700, (t) => flash.setAttribute('opacity', (1 - t) * .95), 'out', () => { busy = false; if (!R.live(sv)) return; M.art.win(sv, X0 + x * U / 2, Y0 + x * U / 2); });
      if (goal === 1600) { goals.ok(0, '찰칵! 4000 × 4000'); fb.say('흰 칸이 4 × 4 = 16칸이에요. 4000 × 4000 = 1600만이니 한 변은 <b>4000개</b>예요.', 'g'); }
      else if (goal === 400) { goals.ok(1, '찰칵! 2000 × 2000'); fb.say('한 변은 2000개예요. 화소 수는 1600만의 ' + M.fr(1, 4) + '인데 한 변은 <b>절반</b>이에요. 넓이가 4배이면 한 변은 2배예요.', 'g'); }
      else { M.cheer('찰칵!'); fb.say(x + ' × ' + x + ' = ' + goal + '만이에요. 한 변은 <b>' + x + '개</b>예요.', 'g'); }
    }
    M.drag(sv, hd, (p) => { x = Math.max(500, Math.min(4500, Math.round(((p.x - X0) + (p.y - Y0)) / 2 / U / 100) * 100)); draw(); });
    draw(); ask(); return () => mv.end();
  });

  /* ================= 전망대: 눈높이 h m → 수평선까지 √(13h) km. 둥근 바다는 부풀려 그리되 거리(호의 길이)는 12px = 1km로 정확히 ================= */
  R.put('u1r2', (host) => {
    const { fig, side, foot } = R.lay(host), W = 900, H = 440, mv = moves(), E = 1500, TX = 118, TY = 278, K = 12, HM = 208;
    const sv = R.svg(W, H), km = (m) => Math.sqrt(13 * m), at = (d) => { const a = d * K / E; return [TX + E * Math.sin(a), TY + E * (1 - Math.cos(a)), a]; }, up = (m) => E * (1 / Math.cos(km(m) * K / E) - 1); fig.append(sv);
    let m = 60, busy = false, step = 0; const seen = new Map();
    sv.append(M.art.scene('sea', { x: 0, y: 0, w: W, h: H, ground: TY - 6, seed: 5, clouds: 1 }), s('rect', { x: 0, y: TY - 46, width: W, height: H, fill: '#d9f0fd' }), s('path', { d: 'M0,' + (TY + 4.6) + 'A' + E + ',' + E + ' 0 0 1 ' + (TX + 900) + ',' + (TY + E - Math.sqrt(E * E - 810000)) + 'V' + H + 'H0Z', fill: M.art.mat.water('#2f8fcd') }), s('path', { d: 'M0,' + (TY + 4.6) + 'A' + E + ',' + E + ' 0 0 1 ' + (TX + 900) + ',' + (TY + E - Math.sqrt(E * E - 810000)), fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-opacity': .8 }));
    /* 거리 눈금 */
    for (let d = 10; d <= 50; d += 10) { const [x, y, a] = at(d); sv.append(s('line', { x1: x, y1: y, x2: x - 12 * Math.sin(a), y2: y + 12 * Math.cos(a), stroke: '#fff', 'stroke-width': 3 }), R.t(x - 8, y + 36, d + (d === 50 ? ' km' : ''), { size: 20 })); }
    /* 땅과 전망대 */
    sv.append(s('path', { d: 'M0,' + (TY - 12) + 'Q70,' + (TY - 22) + ' 150,' + (TY - 2) + 'Q176,' + (TY + 8) + ' 190,' + (TY + 30) + 'L176,' + H + 'H0Z', fill: M.art.mat.grass('#83c96d') }), M.art.tree(30, TY - 10, .62), s('path', { d: 'M' + (TX - 17) + ',' + (TY + 2) + 'L' + (TX - 11) + ',' + (TY - up(HM) - 18) + 'H' + (TX + 11) + 'L' + (TX + 17) + ',' + (TY + 2) + 'Z', fill: M.d3.face('#eef3f7'), stroke: '#8496a8', 'stroke-width': 2 }), s('path', { d: 'M' + (TX - 24) + ',' + (TY - up(HM) - 18) + 'h48l-9,-16h-30Z', fill: M.d3.face('#e2574c') }), s('line', { x1: TX, x2: TX, y1: TY - up(HM) - 34, y2: TY - up(HM) - 60, stroke: '#8496a8', 'stroke-width': 4 }));
    const ray = s('path', { fill: 'none', stroke: '#d9480f', 'stroke-width': 4, 'stroke-dasharray': '11 7' }), arc = s('path', { fill: 'none', stroke: '#ffd34d', 'stroke-width': 9, 'stroke-linecap': 'round' }), hz = s('circle', { r: 9, fill: '#d9480f', stroke: '#fff', 'stroke-width': 3 });
    const [bx, by, ba] = at(39), ship = s('g', { transform: 'translate(' + bx + ',' + by + ') rotate(' + ba * 57.2958 + ')' }); ship.append(s('path', { d: 'M-30,-15H34L24,2H-22Z', fill: M.d3.face('#e2574c') }), s('path', { d: 'M-16,-32H12V-15H-16Z', fill: '#fff', stroke: '#8496a8', 'stroke-width': 1.5 }), s('path', { d: 'M-6,-45H4V-32H-6Z', fill: '#2f6fb0' })); const shipT = R.t(bx + 44, by - 48, '배 39 km', { size: 21 });
    const lift = s('g', { 'aria-label': '전망대 엘리베이터: 위아래 화살표 키로 옮기기' }); lift.append(s('rect', { x: -28, y: -26, width: 56, height: 52, fill: '#fff', opacity: .01 }), s('rect', { x: -22, y: -14, width: 44, height: 29, rx: 7, fill: M.d3.face('#ffb020'), stroke: '#8a5a06', 'stroke-width': 2 }), s('circle', { cx: 6, cy: 0, r: 6.5, fill: '#ffe2c4', stroke: '#5a3a28', 'stroke-width': 1.5, 'data-d3': 1 }), s('path', { d: 'M-15,-3L-10,-9L-5,-3M-15,4L-10,10L-5,4', stroke: '#5a4204', 'stroke-width': 2.4, fill: 'none' }));
    const hT = R.t(0, 0, '', { size: 23, anchor: 'start', fill: '#8a3a06' }), dT = R.t(0, 0, '', { size: 24, fill: '#8a3a06' });
    sv.append(arc, ship, shipT, ray, hz, hT, dT, lift);
    /* 점 그래프 */
    const GX = 636, GY = 172, gx = (v) => GX + v * 1.05, gy = (v) => GY - v * 2.45; sv.append(s('rect', { x: 580, y: 8, width: 308, height: 206, rx: 14, fill: '#fff', opacity: .95, stroke: '#b5d9f2', 'stroke-width': 2 }), M.axis(GX, GY, 874, GY, {}), M.axis(GX, GY, GX, 20, {})); [13, 26, 39, 52].forEach((v) => sv.append(s('line', { x1: GX, x2: gx(208), y1: gy(v), y2: gy(v), stroke: '#dbe9f4', 'stroke-width': 1.5 }), R.t(GX - 8, gy(v) + 7, v, { size: 20, anchor: 'end' }))); [52, 117, 208].forEach((v) => sv.append(R.t(gx(v), GY + 24, v, { size: 20 }))); sv.append(R.t(GX + 8, 36, 'km', { size: 20, anchor: 'start', fill: R.SUB }), R.t(872, GY - 12, '눈높이 m', { size: 20, anchor: 'end', fill: R.SUB }));
    const pts = s('g'); sv.append(pts);
    const eq = R.eq(), fb = R.fb('전망대의 <b>엘리베이터</b>를 위아래로 끌고 <b>바라보기</b>를 눌러요.');
    const goals = R.goals(['딱 <b>13 km</b>까지 보이는 눈높이를 찾아요.', '보이는 거리를 2배인 <b>26 km</b>로 만들어요.', '39 km 떨어진 <b>배</b>가 보이는 가장 낮은 눈높이를 찾아요.', '보일까, 안 보일까? 두 장 모두 맞혀요.'], () => fb.say('눈높이가 커지면 보이는 거리도 커져요. 하지만 거리를 2배, 3배로 늘리려면 눈높이는 4배, 9배가 되어야 해요.', 'g'));
    const sl = M.slider({ label: '눈높이 h', min: 1, max: HM, step: 1, value: m, fmt: (x) => x + ' m', onInput: (x) => { m = x; draw(); } });
    const look = M.btn('이 높이에서 바라보기', () => view(), 'primary');
    side.append(goals.el, sl.el, R.btns(look), eq.el);
    const cards = [{ t: '눈높이 25 m, 등대까지 18 km', a: 325, b: 18, yes: true }, { t: '눈높이 30 m, 섬까지 20 km', a: 390, b: 20, yes: false }]; let c = 0; const cq = h('div', { class: 'rl-q' }), cp = R.pick([{ t: '보여요', v: true }, { t: '안 보여요', v: false }], (v, b, i) => { const k = cards[c]; if (!k) return; if (v !== k.yes) { fb.say('18과 20을 근호를 써서 나타내 견주어요. ' + k.b + ' = ' + M.r(k.b + ' × ' + k.b) + '이에요. 근호 안의 수가 큰 쪽이 더 커요.', 'r'); M.cheer('다시 견주어 봐요', 'bad'); return; } const why = M.r(k.a) + (k.yes ? ' > ' : ' < ') + M.r(k.b * k.b) + ' = ' + k.b; c++; fb.say(why + '이라서 ' + (k.yes ? '아슬아슬하게 보여요!' : '조금 모자라 안 보여요!'), 'g'); M.cheer('맞아요!'); if (c === 2) { cp.lock(); cp.mark(i, 'ok'); goals.ok(3, '두 장 모두 맞혔어요!'); cq.textContent = '카드를 모두 맞혔어요.'; } else card(); });
    const card = () => { const k = cards[c]; cq.innerHTML = k.t + ': 보일까요? <small>(' + M.r('13 × ' + k.a / 13) + ' = ' + M.r(k.a) + '과 ' + k.b + ' 견주기)</small>'; }; card();
    foot.append(cq, cp.el, fb.el, R.note('√(13h)는 지구를 둥근 공으로 보고 어림한 식이에요. 그림의 바다는 실제보다 훨씬 더 둥글게 그렸고, 배의 높이는 생각하지 않았어요.'.replace('√(13h)', M.r('13h'))));
    const line = (t) => { const [x, y] = at(km(m)), ey = TY - up(m); ray.setAttribute('d', 'M' + TX + ',' + ey + 'L' + (TX + (x - TX) * t) + ',' + (ey + (y - ey) * t)); };
    function draw() {
      const d = km(m), [x, y] = at(d), ey = TY - up(m); line(1); arc.setAttribute('d', 'M' + TX + ',' + TY + 'A' + E + ',' + E + ' 0 0 1 ' + x + ',' + y); hz.setAttribute('cx', x); hz.setAttribute('cy', y); lift.setAttribute('transform', 'translate(' + TX + ',' + ey + ')'); hT.setAttribute('x', TX + 36); hT.setAttribute('y', ey - 12); hT.textContent = m + ' m'; dT.textContent = ''; ship.setAttribute('opacity', m >= 117 ? 1 : .38); shipT.textContent = m >= 117 ? '배가 보여요' : '배 39 km'; eq.set(M.r('13 × ' + m) + ' = ' + M.r(13 * m));
    }
    function view() {
      if (busy) return; busy = true; look.disabled = true; const h0 = m, d = km(m), w = Number.isInteger(+d.toFixed(9)), [x, y] = at(d);
      mv.go(800, (t) => { if (m === h0) line(t); }, 'inout', () => {
        busy = false; look.disabled = false; if (!R.live(sv)) return; if (m !== h0) return; seen.set(m, d); M.clear(pts); seen.forEach((v, k) => pts.append(s('circle', { cx: gx(k), cy: gy(v), r: 6, fill: k === m ? '#d9480f' : '#0b74d1', stroke: '#fff', 'stroke-width': 2, 'data-d3': 1 })));
        const t = (w ? '' : '약 ') + M.num(d, 1) + ' km'; dT.textContent = t; dT.setAttribute('x', Math.min(x + 10, 838)); dT.setAttribute('y', Math.abs(d - 39) < 5 ? y + 66 : y - 16); eq.set(M.r('13 × ' + m) + ' = ' + M.r(13 * m) + '<br>= <b>' + t + '</b>'); shipT.textContent = m >= 117 ? '배가 보여요' : Math.abs(d - 39) < 5 ? '' : '배 39 km';
        const hit = (i, a, b) => { goals.ok(i, a); fb.say(b, 'g'); M.art.win(sv, x, y - 10); };
        if (m === 13 && !goals.is(0)) return hit(0, '딱 13 km!', M.r('13 × 13') + ' = 13이에요. 이제 거리를 2배인 26 km로 늘리려면 눈높이도 2배면 될까요?');
        if (m === 52 && !goals.is(1)) return hit(1, '딱 26 km!', '26<sup>2</sup> = 676 = 13 × 52예요. 눈높이는 13 m의 <b>4배</b>인데 거리는 <b>2배</b>예요.');
        if (m === 117 && !goals.is(2)) return hit(2, '배가 보여요!', '39<sup>2</sup> = 1521 = 13 × 117이에요. 13 m의 <b>9배</b> 높이에서 거리는 <b>3배</b>가 됐어요.');
        const g = [0, 1, 2].find((i) => !goals.is(i)); if (g == null) return fb.say('눈높이 ' + m + ' m에서는 ' + t + '까지 보여요.');
        if (g === 1 && m === 26) return fb.say('눈높이를 2배로 했지만 거리는 약 18.4 km예요. 2배가 아니에요. 제곱하면 26 × 26이 되게 해 봐요.', 'r');
        const need = [13, 26, 39][g]; fb.say(t + '까지 보여요. ' + need + ' km는 ' + M.r(need + ' × ' + need) + '이에요. 근호 안의 13 × h가 ' + need + ' × ' + need + '이 되려면 ' + (d < need ? '더 올라가요.' : '더 내려와요.'), '');
      });
    }
    M.drag(sv, lift, (p) => { const v = Math.max(0, TY - p.y), a = Math.acos(E / (E + v)) * E / K; m = Math.max(1, Math.min(HM, Math.round(a * a / 13))); sl.set(m); draw(); });
    draw(); return () => mv.end();
  });

  /* ================= 렌즈 조리개: 숫자 = 50 ÷ 구멍 지름, 참값은 √2, 2, 2√2, 4, 4√2, 8 ================= */
  R.put('u1r4', (host) => {
    const { fig, side, foot } = R.lay(host), W = 900, H = 440, mv = moves(), CX = 236, CY = 218, F = ['1.4', '2', '2.8', '4', '5.6', '8'], T = [[1, 2], [2, 1], [2, 2], [4, 1], [4, 2], [8, 1]], ST = 27, PX = 5.6; /* 1 mm = 5.6 */
    const sv = R.svg(W, H), tv = (i) => (T[i][1] === 1 ? String(T[i][0]) : M.r(2, T[i][0] === 1 ? '' : T[i][0])), dia = (i) => 50 / Math.sqrt(2) ** (i + 1); fig.append(sv);
    let i = 2, cur = dia(2), busy = false; const got = {};
    sv.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: M.art.mat.wood('#d8b083') }), M.art.shadow(CX + 14, 420, 190), s('circle', { cx: CX, cy: CY, r: 200, fill: M.d3.ball('#4a5868'), stroke: '#1c2733', 'stroke-width': 4, 'data-d3': 1 }));
    const ring = s('g'); for (let k = 0; k < 48; k++) { const a = k * 7.5 * Math.PI / 180; ring.append(s('line', { x1: 188 * Math.sin(a), y1: -188 * Math.cos(a), x2: 197 * Math.sin(a), y2: -197 * Math.cos(a), stroke: '#93a3b3', 'stroke-width': 3 })); }
    const nums = F.map((f, k) => { const g = s('g', { transform: 'rotate(' + k * ST + ')' }), t = R.t(0, -153, f, { size: 28, fill: '#fff', bare: true }); g.append(t); ring.append(g); return t; });
    const knob = s('g', { 'aria-label': '조리개 고리: 왼쪽, 오른쪽 화살표 키로 돌리기' }); knob.append(s('circle', { r: 27, fill: '#fff', opacity: .01 }), s('circle', { r: 19, fill: M.d3.ball('#ffb020'), stroke: '#fff', 'stroke-width': 3, 'data-d3': 1 }), s('path', { d: 'M-9,0H9M-9,0l5,-5M-9,0l5,5M9,0l-5,-5M9,0l-5,5', stroke: '#5a4204', 'stroke-width': 2.6, fill: 'none' }));
    const glass = s('circle', { r: 121, fill: '#0f1a26', stroke: '#8898a8', 'stroke-width': 6, 'data-d3': 1 }), light = s('path', { fill: '#eaf7ff', stroke: '#ffd34d', 'stroke-width': 3 }), blades = s('g'), ruler = s('g'), g0 = s('g', { transform: 'translate(' + CX + ',' + CY + ')' }); g0.append(ring, glass, light, blades, s('path', { d: 'M-84,-66Q-50,-104 -4,-106', stroke: '#fff', 'stroke-width': 9, 'stroke-opacity': .22, fill: 'none', 'stroke-linecap': 'round' }), ruler);
    sv.append(g0, s('path', { d: 'M' + CX + ',38l-13,-24h26Z', fill: '#ffb020', stroke: '#fff', 'stroke-width': 3 }), knob);
    /* 찍히는 사진 */
    const PX0 = 494, PY0 = 34, PW = 376, PH = 266, cp = s('clipPath', { id: 'u1r4p' }), defs = s('defs'), bf = s('feGaussianBlur', { stdDeviation: 3 }), flt = s('filter', { id: 'u1r4b', x: '-5%', y: '-5%', width: '110%', height: '110%' }); cp.append(s('rect', { x: PX0, y: PY0, width: PW, height: PH, rx: 8 })); flt.append(bf); defs.append(cp, flt); sv.append(defs, s('rect', { x: PX0 - 14, y: PY0 - 14, width: PW + 28, height: PH + 118, rx: 10, fill: '#fffef9', filter: 'url(#jm-sh-lg)' }));
    const back = s('g', { filter: 'url(#u1r4b)' }); back.append(M.art.scene('school', { x: PX0, y: PY0, w: PW, h: PH, ground: PY0 + 186, seed: 4, trees: 3 }), M.art.house(PX0 + 306, PY0 + 206, .85), M.art.lamp(PX0 + 62, PY0 + 204, .8)); const man = M.art.PEOPLE.haneul({ h: 196, pose: 'wave', face: 'happy' }); man.setAttribute('transform', 'translate(' + (PX0 + 176) + ',' + (PY0 + 254) + ')'); const night = s('rect', { x: PX0, y: PY0, width: PW, height: PH, fill: '#07111f', opacity: 0 }), pg = s('g', { 'clip-path': 'url(#u1r4p)' }), fl = s('rect', { x: PX0, y: PY0, width: PW, height: PH, fill: '#fff', opacity: 0 }); pg.append(back, man, night, fl); sv.append(pg);
    const lt = [R.t(PX0 + PW / 2, 334, '빛의 양 (1.4일 때를 1로)', { size: 21 })]; const cells = []; for (let k = 0; k < 32; k++) { const c = s('rect', { x: PX0 + 12 + (k % 16) * 22, y: 344 + Math.floor(k / 16) * 21, width: 18, height: 17, rx: 4, fill: '#ffc93c', stroke: '#a87a08', 'stroke-width': 1.2 }); cells.push(c); sv.append(c); } sv.append(...lt);
    /* 조작 */
    const eq = R.eq(), fb = R.fb('노란 손잡이를 끌어 조리개를 돌려요. 숫자 <b>1.4, 2.8, 5.6</b>은 어림값이에요. 참값을 찾아 줘요.'), box = h('div', { class: 'rl' });
    const goals = R.goals(['1.4, 2.8, 5.6의 <b>참값</b>을 찾아요.', '숫자를 옆 숫자로 나누어 규칙을 찾아요.', '숫자 1.4일 때 <b>구멍의 지름</b>을 구해요.', '빛이 1.4일 때의 딱 ' + M.fr(1, 8) + '인 사진을 찍어요.'], () => fb.say('한 칸마다 숫자는 ' + M.r(2) + '배, 지름은 ' + M.fr(1, M.r(2)) + '배, 넓이와 빛은 ' + M.fr(1, 2) + '배예요. 그래서 숫자가 이상해 보였던 거예요.', 'g'));
    const st = R.stat([['숫자', ''], ['지름(mm)', ''], ['빛의 양', '']]), bt = R.btns(M.btn('◀ 열기', () => turn(i - 1)), M.btn('조이기 ▶', () => turn(i + 1)), M.btn('사진 찍기', () => shoot(), 'primary')); side.append(goals.el, bt, st.el, eq.el); foot.append(box, fb.el, R.note('초점거리 50 mm 렌즈로 계산했어요. 조리개 숫자 = 초점거리 ÷ 구멍 지름이에요. 사진의 밝기와 흐림은 알아보기 쉽게 나타낸 예시예요.'));
    const pk = R.pick([{ t: M.r(2), v: 0 }, { t: M.r(2, 2), v: 2 }, { t: M.r(2, 4), v: 4 }, { t: M.r(6), v: 9 }], (v) => {
      if (![0, 2, 4].includes(i)) return fb.say('지금 숫자 ' + F[i] + '에는 어림한 것이 없어요. 참값 그대로예요. 1.4, 2.8, 5.6에 맞춰 놓고 카드를 골라요.');
      if (v !== i) { const n = v === 9 ? 6 : 2 * T[v][0] ** 2; fb.say('이 카드를 제곱하면 ' + n + '이에요. 그런데 ' + F[i] + ' × ' + F[i] + '은 약 ' + M.num(F[i] ** 2, 1) + '이에요. 제곱이 더 가까운 카드를 찾아요.', 'r'); M.cheer('제곱해서 견주어 봐요', 'bad'); return; }
      const first = !got[i]; got[i] = 1; draw(); fb.say(F[i] + '의 참값은 <b>' + tv(i) + '</b>예요. 제곱하면 정확히 ' + 2 * T[i][0] ** 2 + (i === 2 ? '이에요.' : '예요.') + (Object.keys(got).length < 3 ? ' 다음 어림값으로 돌려요.' : ''), 'g'); if (first && Object.keys(got).length < 3) M.cheer('짝을 찾았어요!'); if (Object.keys(got).length === 3 && goals.ok(0, '세 참값을 모두 찾았어요!')) setTimeout(() => R.live(sv) && next(), 700); }, { col: 4, colM: 4 });
    const a1 = R.ask({ label: '4 ÷ ' + M.r(2) + ' = ' + M.fr('4' + M.r(2), M.r(2) + ' × ' + M.r(2)) + ' = □' + M.r(2) + ', □ =', ok: (v) => v === 2 || (v === 4 ? '분모 ' + M.r(2) + ' × ' + M.r(2) + ' = 2로 나누는 것을 잊었어요.' : '분모는 2가 돼요. 4' + M.r(2) + '를 2로 나누면 얼마일까요?'), win: () => { goals.ok(1, '유리화 성공!'); fb.say('4를 ' + M.r(2) + '로 나누면 바로 앞 숫자 ' + M.r(2, 2) + '예요. 이웃한 두 수의 비는 어디서나 <b>' + M.r(2) + '</b>예요.', 'g'); next(); } });
    const a2 = R.ask({ label: '구멍 지름 = 50 ÷ ' + M.r(2) + ' = □' + M.r(2) + ' mm, □ =', ok: (v) => v === 25 || (v === 50 ? '분모와 분자에 ' + M.r(2) + '를 곱하면 분모가 2가 돼요. 2로 나눠 줘요.' : '분모와 분자에 ' + M.r(2) + '를 곱해 봐요. ' + M.fr('50' + M.r(2), 2) + '는?'), win: () => { goals.ok(2, '지름을 구했어요!'); turn(0); fb.say('지름은 ' + M.r(2, 25) + ' mm, 약 35.4 mm예요. 이제 조리개를 돌려 빛을 ' + M.fr(1, 8) + '로 줄여 찍어 봐요.', 'g'); next(); } });
    const next = () => { M.clear(box); if (!goals.is(0)) box.append(h('div', { class: 'rl-q' }, '위에 온 숫자의 참값은 어느 것일까요?'), pk.el); else if (!goals.is(1)) box.append(h('div', { class: 'rl-q' }, '숫자 4를 √2로 나누면?'.replace('√2', '')), a1.el); else if (!goals.is(2)) box.append(h('div', { class: 'rl-q', html: '숫자 1.4(참값 ' + M.r(2) + ')일 때 구멍의 지름은?' }), a2.el); else box.append(h('div', { class: 'rl-q', html: '빛이 1.4일 때의 ' + M.fr(1, 8) + '이 되도록 돌리고 <b>사진 찍기</b>를 눌러요.' })); const q = box.querySelector('.rl-q'); if (goals.is(0) && !goals.is(1)) q.innerHTML = '숫자 4를 ' + M.r(2) + '로 나누면 어느 숫자가 될까요?'; };
    const pol = (r) => { const p = []; for (let k = 0; k < 9; k++) { const a = k * 40 * Math.PI / 180; p.push([r * Math.sin(a), -r * Math.cos(a)]); } return p; };
    function hole(d) { const r = d / 2 * PX, p = pol(r), o = pol(119); light.setAttribute('d', 'M' + p.map((q) => q.map((z) => z.toFixed(1)).join(',')).join('L') + 'Z'); [...blades.children].forEach((b, k) => { const n = (k + 1) % 9, m = (k + 2) % 9; b.setAttribute('d', 'M' + p[k] + 'L' + p[n] + 'L' + o[m] + 'A119,119 0 0 0 ' + o[n] + 'Z'); }); M.clear(ruler); ruler.append(s('path', { d: 'M' + -r + ',0H' + r + 'M' + -r + ',-8V8M' + r + ',-8V8', stroke: '#b3261e', 'stroke-width': 3.5 }), R.t(0, r > 46 ? -12 : -r - 12, '약 ' + d.toFixed(1) + ' mm', { size: 22, fill: '#b3261e' })); }
    for (let k = 0; k < 9; k++) blades.append(s('path', { fill: k % 2 ? '#5d6c7b' : '#6d7d8d', stroke: '#2a3642', 'stroke-width': 1.6 }));
    const place = (a) => { ring.setAttribute('transform', 'rotate(' + -a * ST + ')'); const q = (180 + (2.5 - a) * ST) * Math.PI / 180; knob.setAttribute('transform', 'translate(' + (CX + 166 * Math.sin(q)) + ',' + (CY - 166 * Math.cos(q)) + ')'); }; let ang = 2, stopT = null;
    function draw() { st.set(0, F[i]); st.set(1, goals.is(2) || i ? '약 ' + dia(i).toFixed(1) : '?'); st.set(2, i ? M.fr(1, 2 ** i) : '1'); const known = T[i][1] === 1 || got[i]; eq.set('숫자 ' + F[i] + ' = <b>' + (known ? tv(i) : '?') + '</b>'); cells.forEach((c, k) => c.setAttribute('fill', k < 32 / 2 ** i ? '#ffc93c' : '#e8edf2')); night.setAttribute('opacity', [0, .16, .32, .47, .6, .72][i]); bf.setAttribute('stdDeviation', [6.5, 4.6, 3.1, 1.9, 1, .3][i]); nums.forEach((n, k) => { n.style.fill = k === i ? '#ffd34d' : '#dbe5ee'; n.style.fontSize = k === i ? '34px' : '25px'; }); }
    function turn(k) { k = Math.max(0, Math.min(5, k)); const a0 = ang, d0 = cur, d1 = dia(k); i = k; draw(); if (stopT) stopT(); stopT = mv.go(420, (t) => { ang = a0 + (k - a0) * t; cur = d0 + (d1 - d0) * t; place(ang); hole(cur); }, 'out'); }
    function shoot() { if (busy) return; busy = true; mv.go(500, (t) => fl.setAttribute('opacity', (1 - t) * .9), 'out', () => { busy = false; });
      if (!goals.is(2)) return fb.say('찰칵! 구멍이 ' + (i < 2 ? '커서 사진이 밝고 뒤가 흐려요.' : i > 3 ? '작아서 사진이 어둡고 뒤까지 또렷해요.' : '중간이라 뒤가 조금 흐려요.') + ' 먼저 아래 질문을 풀어 봐요.');
      if (i === 3) { const f = goals.ok(3, '세 칸 조여서 딱 1/8!'); fb.say('한 칸마다 빛이 반이 돼요. ' + M.fr(1, 2) + ' × ' + M.fr(1, 2) + ' × ' + M.fr(1, 2) + ' = ' + M.fr(1, 8) + '이니 <b>세 칸</b> 조인 숫자 4예요.', 'g'); if (f) M.art.win(sv, PX0 + PW / 2, PY0 + PH / 2); }
      else { fb.say('지금 빛의 양은 ' + (i ? M.fr(1, 2 ** i) : '1') + '이에요. 한 칸 조이면 빛이 반이 돼요. ' + (i < 3 ? '더 조여 봐요.' : '조금 열어 봐요.'), 'r'); M.cheer('빛의 양을 봐요', 'bad'); } }
    M.drag(sv, knob, (p) => { const a = Math.atan2(p.x - CX, p.y - CY) * 57.2958, k = Math.max(0, Math.min(5, Math.round(2.5 + a / ST))); if (k !== i) turn(k); });
    place(2); hole(cur); draw(); next(); return () => mv.end();
  });

  /* ================= 전기 배선: 구간 길이를 √2, √5, 1 m의 묶음으로 모아 주문하기 ================= */
  R.put('u1r5', (host) => {
    const mv = moves(), W = 900, H = 432, C = 60, GX = 66, GY = 64, COLS = 10, ROWS = 5;
    const sum = (L) => L.reduce((a, e) => ({ a: a.a + (e.t === 2 ? e.k : 0), b: a.b + (e.t === 5 ? e.k : 0), c: a.c + (e.t === 1 ? e.k : 0) }), { a: 0, b: 0, c: 0 }), len = (o) => o.a * Math.SQRT2 + o.b * Math.sqrt(5) + o.c;
    const lab = (o) => [[o.a, 2], [o.b, 5], [o.c, 1]].filter((x) => x[0]).map(([k, n]) => (n === 1 ? k : M.r(n, k === 1 ? '' : k))).join(' + ') || '0', raw = (e) => (e.t === 1 ? String(e.k) : M.r(e.t * e.k * e.k));
    const two = (n) => { const a = M.rand(1, n); let b = M.rand(1, n - 1); if (b >= a) b++; return [a, b]; };
    /* 문제 만들기: 벽(10 × 5칸)을 벗어나지 않을 때까지 방향을 다시 정한다 */
    const make = (n) => { for (;;) { let L, have = 0; if (n === 0) L = two(3).map((k) => ({ t: 2, k })); else if (n === 1) { const [a, b] = two(3); L = [{ t: 2, k: a }, { t: 1, k: M.rand(2, 4) }, { t: 2, k: b }]; } else if (n === 2) L = M.shuffle([1, 2]).map((k) => ({ t: 5, k })); else if (n === 3) L = [{ t: 2, k: 2 }, { t: 5, k: 1 }, { t: 1, k: M.rand(1, 3) }, { t: 2, k: 1 }]; else { L = two(3).map((k) => ({ t: 2, k })); have = L[0].k + L[1].k + M.rand(1, 3); }
      let x = 0, y = M.rand(0, ROWS), ok = true; const P = [[x, y]]; L.forEach((e) => { const sg = M.pick([1, -1]); let dx = e.k, dy = e.t === 1 ? 0 : sg * e.k; if (e.t === 5) M.pick([0, 1]) ? (dx = 2 * e.k) : (dy *= 2); x += dx; y += dy; if (y < 0 || y > ROWS) ok = false; e.dx = dx; e.dy = dy; P.push([x, y]); }); if (ok && x <= COLS - 1) return { L, P, have, x0: Math.floor((COLS - x) / 2) }; } };
    R.rounds(host, 5, (n, S) => {
      const q = make(n), left = n === 4, need = sum(q.L), ans = left ? { a: q.have - need.a, b: 0, c: 0 } : need, val = { a: 0, b: 0, c: 0 }; let busy = false;
      const { root: rt, fig, side } = R.lay(S.body), sv = R.svg(W, H), X = (v) => GX + (v + q.x0) * C, Y = (v) => GY + v * C; fig.append(sv);
      S.q.innerHTML = left ? '길이가 ' + M.r(2 * q.have ** 2) + ' m인 전선으로 이만큼 연결해요. <b>남는 전선</b>은 몇 m일까요?' : '스위치에서 전등까지 전선을 이어요. 필요한 길이를 <b>정확히</b> 주문해요.';
      S.say(left ? M.r(2 * q.have ** 2) + '도 먼저 □' + M.r(2) + ' 꼴로 고쳐 봐요.' : '모눈 한 칸은 1 m예요. 근호 안의 수가 다르면 먼저 간단히 고쳐 봐요.');
      sv.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: M.art.mat.paper('#f6ead2') }), s('rect', { x: GX - 44, y: GY - 40, width: COLS * C + 82, height: ROWS * C + 80, rx: 12, fill: '#fffdf6', filter: 'url(#jm-sh)' }));
      let d = ''; for (let a = 0; a <= COLS; a++) d += 'M' + (GX + a * C) + ',' + GY + 'v' + ROWS * C; for (let a = 0; a <= ROWS; a++) d += 'M' + GX + ',' + (GY + a * C) + 'h' + COLS * C; sv.append(s('path', { d, stroke: '#c9d8e4', 'stroke-width': 1.8, fill: 'none' }));
      const pts = q.P.map(([a, b]) => [X(a), Y(b)]), path = 'M' + pts.map((p) => p.join(',')).join('L');
      q.L.forEach((e, k) => { const [x1, y1] = pts[k], [x2, y2] = pts[k + 1]; if (e.t !== 1) sv.append(s('path', { d: 'M' + x1 + ',' + y1 + 'H' + x2 + 'V' + y2, fill: 'none', stroke: '#7a92a8', 'stroke-width': 2.4, 'stroke-dasharray': '6 6' })); });
      sv.append(s('path', { d: path, fill: 'none', stroke: '#9fb2c3', 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': '2 14' }));
      const wire = s('path', { fill: 'none', stroke: '#d9480f', 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), tip = s('g'); sv.append(wire, tip);
      pts.slice(1, -1).forEach((p) => sv.append(s('circle', { cx: p[0], cy: p[1], r: 10, fill: '#5a6b7c', stroke: '#fff', 'stroke-width': 3 })));
      const [sx, sy] = pts[0], [ex, ey] = pts[pts.length - 1], glow = s('circle', { cx: ex, cy: ey, r: 64, fill: 'url(#ja-sun)', opacity: 0, 'data-d3': 1 }), bulb = s('circle', { cx: ex, cy: ey, r: 21, fill: '#e3e9ee', stroke: '#5a6b7c', 'stroke-width': 3.5, 'data-d3': 1 });
      sv.append(s('rect', { x: sx - 36, y: sy - 25, width: 40, height: 50, rx: 8, fill: M.d3.face('#ffffff'), stroke: '#5a6b7c', 'stroke-width': 3 }), s('rect', { x: sx - 27, y: sy - 14, width: 18, height: 28, rx: 4, fill: '#35b58a' }), glow, bulb, s('path', { d: 'M' + (ex - 8) + ',' + (ey + 5) + 'l5,-11l3,8l3,-8l5,11', fill: 'none', stroke: '#a85a00', 'stroke-width': 2.4 }));
      q.L.forEach((e, k) => { const [x1, y1] = pts[k], mx = (x1 + pts[k + 1][0]) / 2; if (e.t === 1) sv.append(R.t(mx, y1 - 14, e.k + ' m', { size: 24 })); else { const g = root(mx, y1 + (e.dy > 0 ? -11 : 30), '', e.t * e.k * e.k, 25, '#8a2f06'); g.setAttribute('transform', 'translate(' + -g.w / 2 + ',0)'); sv.append(g); } });
      const man = M.art.PEOPLE.doyun({ h: 226, pose: 'point', face: 'think' }); man.setAttribute('transform', 'translate(806,404) scale(-1,1)'); sv.append(man);
      const msg = R.t(806, 128, '', { size: 23, fill: '#0a6b49' }); sv.append(msg);
      const out = R.eq('0 m'), up = () => out.set(lab(val) + ' m'), mk = (k, t) => R.step({ label: t, min: 0, max: 12, value: 0, fmt: (v) => v + '개', on: (v) => { val[k] = v; up(); } });
      const go = M.btn(left ? '남은 길이 확인' : '이만큼 주문해서 잇기', () => run(val), 'primary'), wrong = [...q.L].reduce((a, e) => a + e.t * e.k * e.k, 0);
      side.append(h('div', { class: 'rl-note', html: '<b>' + (left ? '남는 전선' : '주문할 전선') + '</b>: 길이마다 몇 개씩 모이나요?' }), mk('a', M.r(2) + ' m').el); if (n === 2 || n === 3) side.append(mk('b', M.r(5) + ' m').el); if (n === 1 || n === 3) side.append(mk('c', '1 m').el); side.append(out.el, go);
      if (n === 0 || n === 2) side.append(M.btn('도윤이 말대로 ' + M.r(wrong) + ' m 주문해 보기', () => { if (busy || S.done) return; lay(Math.sqrt(wrong), () => S.say('도윤이는 근호 안의 수끼리 더했어요. ' + M.r(wrong) + '은 약 ' + Math.sqrt(wrong).toFixed(1) + ' m인데 필요한 길이는 약 ' + len(need).toFixed(1) + ' m라서 전선이 <b>모자라요</b>.', 'r')); }));
      side.append(R.note(left ? '연결한 길이를 빼면 돼요.' : '점선은 가로와 세로로 몇 칸인지 보여 줘요.'));
      /* 전선을 L m만큼 깐다. 모자라면 그 자리에서 끊긴다 */
      function lay(L, done) { const all = len(need), part = Math.min(L, all), segs = q.L.map((e) => len(sum([e]))); busy = true; go.disabled = true; glow.setAttribute('opacity', 0); bulb.setAttribute('fill', '#e3e9ee'); M.clear(tip); msg.textContent = '';
        mv.go(1100, (t) => { let r = part * t, dd = 'M' + pts[0], px = pts[0]; for (let k = 0; k < segs.length && r > 1e-9; k++) { const f = Math.min(1, r / segs[k]); px = [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]; dd += 'L' + px[0].toFixed(1) + ',' + px[1].toFixed(1); r -= segs[k]; } wire.setAttribute('d', dd); if (t === 1 && L < all - 1e-6) tip.append(s('path', { d: 'M' + (px[0] - 11) + ',' + (px[1] - 11) + 'l22,22m0,-22l-22,22', stroke: '#b3261e', 'stroke-width': 5, 'stroke-linecap': 'round' })); }, 'inout', () => { busy = false; if (!R.live(sv)) return; go.disabled = S.done; done(); }); }
      function run(v) {
        if (busy || S.done) return; const L = len(v), all = len(ans), ok = v.a === ans.a && v.b === ans.b && v.c === ans.c; if (!L) return S.say('먼저 + 단추로 길이를 담아요.', 'r');
        const say = q.L.map(raw).join(' + ') + ' = ' + q.L.map((e) => lab(sum([e]))).join(' + ') + (left || q.L.length > 1 ? ' = <b>' + lab(need) + '</b>' : '');
        const hint = () => { if (v.a && !need.a) return M.r(2) + ' m는 이 길에 필요 없어요. 점선을 따라 가로와 세로 칸을 봐요.'; const big = q.L.find((e) => e.t !== 1 && e.k > 1); return v.a + v.b + v.c === q.L.length && big ? raw(big) + '은 ' + M.r(big.t) + ' 하나가 아니에요. ' + M.r(big.t) + '가 몇 개 모인 길이일까요?' : raw(big) + ' = ' + M.r(big.k * big.k + ' × ' + big.t) + '로 나누어 생각해 봐요.'; };
        if (left) { if (ok) lay(len(need), () => { glow.setAttribute('opacity', 1); bulb.setAttribute('fill', '#ffe37a'); man.pose('cheer'); man.face('happy'); msg.textContent = '전선이 남았어!'; M.art.win(sv, ex, ey); S.win(M.r(2 * q.have ** 2) + ' = ' + M.r(2, q.have) + '이고, 쓴 길이는 ' + lab(need) + '예요. ' + M.r(2, q.have) + ' − ' + lab(need) + ' = <b>' + lab(ans) + '</b>'); go.disabled = true; }); else S.miss(v.a === need.a ? lab(need) + '는 쓴 길이예요. 처음 길이에서 빼야 해요.' : M.r(2 * q.have ** 2) + ' = ' + M.r(q.have ** 2 + ' × 2') + '이고, 쓴 길이는 ' + q.L.map(raw).join(' + ') + '예요. 모두 □' + M.r(2) + ' 꼴로 고쳐 봐요.'); return; }
        lay(L, () => { if (ok) { glow.setAttribute('opacity', 1); bulb.setAttribute('fill', '#ffe37a'); man.pose('cheer'); man.face('happy'); msg.textContent = '불이 켜졌어!'; M.art.win(sv, ex, ey); S.win(say); go.disabled = true; } else S.miss(L < all ? '약 ' + (all - L).toFixed(1) + ' m 모자라서 전선이 닿지 않았어요. ' + hint() : '약 ' + (L - all).toFixed(1) + ' m가 남아요. 정확한 길이가 아니에요. ' + hint()); });
      }
    }, '근호 안의 수가 같은 것끼리만 모을 수 있어요. 먼저 간단히 고치는 것이 비결이에요.');
    return () => mv.end();
  });
/*V28A-END*/
})();
