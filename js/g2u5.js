/* 2학년 Ⅴ. 일차함수 : 자판기, 수조, 양초, 등산로에서 일차함수를 발견하는 활동 */
(function () {
  const { h, s, fr } = M;
  const U = 'g2u5';
  const C = { a: '#d9541e', b: '#1f5fc4', g: '#11895c', p: '#7a45d6', gold: '#c98a2b', ink: '#112135', sub: '#475f73', red: '#c9372c' };
  const D = M.d3, mix = M.mixColor, mn = M.minus, A3 = M.art;
  /* 그림에 쓰는 나무 탁자: 윗면과 앞면 */
  const desk = (w, y0, y1, h1) => s('g', null, s('rect', { x: 0, y: y0, width: w, height: y1 - y0, fill: A3.mat.wood('#d3a06a') }), s('rect', { x: 0, y: y0, width: w, height: 5, fill: '#fff', opacity: .3 }), s('rect', { x: 0, y: y1, width: w, height: h1 - y1, fill: A3.mat.wood('#a8743f') }), s('rect', { x: 0, y: y1, width: w, height: 5, fill: '#4d2f14', opacity: .25 }));
  const at = (g, x, y) => { g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); return g; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const T = (x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 18, 'font-weight': o.w || 800, fill: o.c || C.ink, class: o.cls, text: t });
  /* 글자 뒤에 흰 바탕을 두어 선 위에서도 읽히게 */
  const TH = (x, y, t, o = {}) => { const e = T(x, y, t, o); e.setAttribute('paint-order', 'stroke'); e.setAttribute('stroke', o.hc || '#fff'); e.setAttribute('stroke-width', 5); e.setAttribute('stroke-linejoin', 'round'); return e; };
  const ln = (x1, y1, x2, y2, c, w, o = {}) => s('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w || 3, 'stroke-dasharray': o.d, 'stroke-linecap': 'round', opacity: o.o });
  /* 계수: 소수를 분수로 */
  const toFr = (v) => { for (let q = 1; q <= 12; q++) { const p = v * q; if (Math.abs(p - Math.round(p)) < 1e-9) return [Math.round(p), q]; } return [v, 1]; };
  const nH = (v) => { const [p, q] = toFr(v); return q === 1 ? mn(p) : (p < 0 ? '−' : '') + fr(Math.abs(p), q); };
  const linH = (a, b, y = 'y') => { const [p, q] = toFr(Math.abs(a)); const c = q > 1 ? fr(p, q) : p === 1 ? '' : String(p); const ax = a === 0 ? '' : (a < 0 ? '−' : '') + c + 'x'; const [bp, bq] = toFr(Math.abs(b)); const bt = bq > 1 ? fr(bp, bq) : String(bp); return '<span class="g5-eq">' + y + ' = ' + (ax ? ax + (b ? (b < 0 ? ' − ' : ' + ') + bt : '') : (b < 0 ? '−' : '') + bt) + '</span>'; };
  const par = (v) => (v < 0 ? '(' + nH(v) + ')' : nH(v));
  /* 숫자를 읽는 소리에 맞춘 조사 */
  const jo = (n, a, b) => { const t = String(n).replace(/[^\d]/g, ''); const d = +t[t.length - 1]; return ([0, 1, 3, 6, 7, 8].includes(d) ? a : b); };
  const eul = (n) => jo(n, '을', '를'), iey = (n) => jo(n, '이에요', '예요');
  const two = (...k) => h('div', { class: 'g5-two' }, ...k);
  const box = (svg, cls) => h('div', { class: 'svgbox ' + (cls || '') }, svg);
  const uid = () => 'g5' + Math.random().toString(36).slice(2, 8);
  /* 그래프 틀: svg 안의 (x, y)에 크기 w×h로 좌표평면을 놓는다 */
  function graph(svg, x, y, w, hh, o) {
    const id = uid();
    svg.append(s('defs', null, s('clipPath', { id }, s('rect', { x: 0, y: 0, width: w, height: hh }))));
    const g = s('g', { transform: 'translate(' + x + ',' + y + ')', class: 'g5-pl' });
    svg.append(g);
    const night = svg.classList.contains('g5-night');
    const pl = M.plane(g, Object.assign({ w, h: hh }, o)); if (!night && o.paper !== false) g.prepend(s('rect', { x: 0, y: 0, width: w, height: hh, class: 'gpaper' }));
    pl.layer = s('g', { 'clip-path': 'url(#' + id + ')' }); pl.top = s('g'); g.append(pl.layer, pl.top); pl.root = g;
    pl.seg = (a, b, c, wd, op = {}) => { const x0 = op.x0 == null ? o.xmin : op.x0, x1 = op.x1 == null ? o.xmax : op.x1; const q = [pl.X(x0), pl.Y(a * x0 + b), pl.X(x1), pl.Y(a * x1 + b)]; return night || op.o != null ? ln(...q, c, wd || 4, op) : M.gline('line', { x1: q[0], y1: q[1], x2: q[2], y2: q[3], stroke: c, 'stroke-width': wd || 5, 'stroke-dasharray': op.d }); };
    pl.dot = (px, py, c, r = 8) => M.gdot(pl.X(px), pl.Y(py), r + 1, c);
    return pl;
  }

  M.addCss('g2u5', `
    .g5-two { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 18px; align-items: start; }
    .g5-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .g5-pl .tick { font-size: 18px; } .g5-pl .axl { font-size: 21px; }
    .g5-eq { white-space: nowrap; }
    .g5-big { font-size: 1.7rem; font-weight: 800; text-align: center; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 14px; box-shadow: 0 4px 0 #c9e1f2, 0 10px 20px rgba(29, 93, 145, .1); }
    .g5-big small { display: block; font-size: 1rem; color: var(--sub); font-weight: 700; margin-bottom: 2px; }
    .g5-msg { background: #eaf6fe; border: 2px solid #a2d2fe; border-radius: 14px; padding: 12px 16px; font-size: 1.15rem; line-height: 1.55; }
    .g5-msg.ok { background: #e2f5ea; border-color: #8ccfa9; } .g5-msg.no { background: #fdeae5; border-color: #efb3a5; }
    .g5-rows { display: grid; gap: 6px; }
    .g5-rows > div { display: flex; justify-content: space-between; align-items: center; gap: 10px; background: #fff; border: 1px solid var(--line); border-radius: 11px; padding: 6px 14px; font-size: 1.15rem; }
    .g5-rows b { font-size: 1.25rem; }
    .g5-ctl { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .g5-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
    .g5-key { cursor: pointer; } .g5-key:hover .cap { filter: brightness(1.08); } .g5-key .cap { transition: transform .12s; } .g5-key:active .cap { transform: translateY(5px); } .g5-key:focus { outline: none; } .g5-key:focus-visible .cap rect { stroke: #1f5fc4; stroke-width: 4; }
    @keyframes g5drop { 0% { transform: translateY(-130px); opacity: 0; } 25% { opacity: 1; } 70% { transform: translateY(0); } 84% { transform: translateY(-12px); } 100% { transform: translateY(0); } }
    .g5-drop { animation: g5drop .75s ease-in both; }
    .g5-ch { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .g5-ch .btn { font-size: 1.3rem; padding: 12px; }
    .g5-ch .btn.right { background: #dcf3e6; border-color: #35a36d; color: #0b6b45; } .g5-ch .btn.wrong { background: #fde2dc; border-color: #d9705a; color: #a52d1b; }
    .g5-tw { overflow-x: auto; } .g5-tw .tbl td, .g5-tw .tbl th { padding: 6px 8px; font-size: 1.1rem; white-space: nowrap; }
    .g5-tw .tbl td.hot { background: #e4f3fe; font-weight: 800; }
    .g5-step { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 14px; display: grid; gap: 9px; box-shadow: 0 4px 0 #cee5f5; align-content: start; }
    .g5-step.lock { opacity: .42; pointer-events: none; } .g5-step.done { border-color: #7cc79c; background: #f3fbf6; }
    .g5-step h4 { margin: 0; font-size: 1.1rem; } .g5-step h4 i { font-style: normal; display: inline-grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(145deg, #f3cf86, #c67a31); color: #081c35; margin-right: 8px; box-shadow: 0 2px 4px rgba(26, 61, 107, .3); }
    .g5-ctl .slider, .g5-col .slider { flex-wrap: nowrap; padding: 8px 14px; gap: 9px; min-width: 200px; } .g5-ctl .slider input, .g5-col .slider input, .g5-step .slider input { min-width: 60px; flex: 1; } .g5-ctl .slider .sv, .g5-col .slider .sv { min-width: 0; white-space: nowrap; }
    .g5-step p { margin: 0; font-size: 1.05rem; line-height: 1.55; } .g5-step .slider { min-width: 0; }
    .g5-three { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 14px; }
    .g5-night .gl { stroke: rgba(170, 195, 255, .2); } .g5-night .gl5 { stroke: rgba(170, 195, 255, .42); } .g5-night .ax { stroke: #dfe8ff; } .g5-night .axh { fill: #dfe8ff; } .g5-night .g5-pl .tick, .g5-night .g5-pl .axl { fill: #fff; stroke: #101c3a; }
    .g5-led { cursor: pointer; }
    @keyframes g5no { 0%, 100% { opacity: 0; } 30%, 70% { opacity: 1; } }
    .g5-no { animation: g5no .9s both; }
    @keyframes g5tw { 0%, 100% { opacity: .5; } 50% { opacity: 1; } }
    .g5-tw2 { animation: g5tw 1.8s infinite; }
    @media (max-width: 900px) { .g5-two, .g5-three { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 640px) { .g5-pl .tick { font-size: 20px; } .g5-big { font-size: 1.35rem; } .g5-col .slider, .g5-ctl .slider, .g5-step .slider { flex-wrap: wrap; min-width: 0; border-radius: 18px; } .g5-ch .btn { font-size: 1.1rem; } .g5-rows > div { font-size: 1rem; } }
  `);

  /* ================= 1. 함수 자판기 ================= */
  const RULES = [
    { t: '한 개에 800원인 <b>삼각김밥 x개의 값 y원</b>', xs: [1, 2, 3, 4, 5], f: (x) => [800 * x], fn: 1, why: '개수를 정하면 값이 하나로 정해져요.', eq: 'f(x) = 800x' },
    { t: '자연수 <b>x의 약수 y</b>', xs: [1, 2, 3, 4, 5, 6], f: (x) => [1, 2, 3, 4, 5, 6].filter((k) => x % k === 0), fn: 0, why: 'x = 4일 때 y는 1, 2, 4로 세 개나 나와요. 하나로 정해지지 않으니 함수가 아니에요.' },
    { t: '귤 24개를 <b>x명이 똑같이 나눌 때 한 명이 받는 y개</b>', xs: [1, 2, 3, 4, 6], f: (x) => [24 / x], fn: 1, why: '사람 수를 정하면 한 명이 받는 개수가 하나로 정해져요. 반비례 관계도 함수예요.', eq: 'f(x) = ' + fr(24, 'x') },
    { t: '<b>절댓값이 x인 수 y</b>', xs: [0, 1, 2, 3, 4], f: (x) => (x ? [x, -x] : [0]), fn: 0, why: 'x = 3일 때 y는 3과 −3, 두 개예요. x = 0일 때만 하나라고 해서 함수가 되지는 않아요.' },
    { t: '자연수 <b>x를 3으로 나눈 나머지 y</b>', xs: [1, 2, 3, 4, 5, 6], f: (x) => [x % 3], fn: 1, why: 'x = 1과 x = 4에서 같은 y가 나와도 괜찮아요. 버튼 하나에 y가 하나씩 정해지면 함수예요.' },
    { t: '30쪽짜리 공책을 <b>x쪽 썼을 때 남은 y쪽</b>', xs: [1, 5, 10, 20, 30], f: (x) => [30 - x], fn: 1, why: '쓴 쪽수를 정하면 남은 쪽수가 하나로 정해져요.', eq: 'f(x) = 30 − x' },
    { t: '자연수 <b>x보다 작은 자연수 y</b>', xs: [1, 2, 3, 4, 5], f: (x) => { const r = []; for (let i = 1; i < x; i++) r.push(i); return r; }, fn: 0, why: 'x = 1이면 아무것도 안 나오고, x = 4이면 1, 2, 3이 나와요. y가 하나씩 정해지지 않아요.' },
    { t: '한 변이 x cm인 <b>정삼각형의 둘레의 길이 y cm</b>', xs: [1, 2, 3, 4, 5], f: (x) => [3 * x], fn: 1, why: '한 변의 길이를 정하면 둘레의 길이가 하나로 정해져요.', eq: 'f(x) = 3x' },
  ];
  const FV = [
    () => { const a = M.rand(2, 5), b = M.rand(1, 6), k = M.rand(1, 5); return { t: 'f(x) = ' + a + 'x + ' + b, k, v: a * k + b, w: a + ' × ' + k + ' + ' + b, bad: [a + k + b, a * (k + b), a * k - b] }; },
    () => { const a = M.rand(2, 4), b = M.rand(1, 5), k = -M.rand(1, 4); return { t: 'f(x) = ' + a + 'x + ' + b, k, v: a * k + b, w: a + ' × (' + mn(k) + ') + ' + b, bad: [-a * k + b, a * k - b, a + k + b] }; },
    () => { const a = M.rand(2, 4), b = M.rand(1, 6), k = -M.rand(1, 3); return { t: 'f(x) = −' + a + 'x + ' + b, k, v: -a * k + b, w: '(−' + a + ') × (' + mn(k) + ') + ' + b, bad: [a * k + b, a * k - b, -a + k + b] }; },
    () => { const k = M.pick([2, 3, 4, -2, -3]); return { t: 'f(x) = ' + fr(12, 'x'), k, v: 12 / k, w: '12 ÷ ' + (k < 0 ? '(' + mn(k) + ')' : k), bad: [12 * k, -12 / k, 12 - k] }; },
    () => { const b = M.rand(3, 9), k = M.rand(1, 6); return { t: 'f(x) = x − ' + b, k, v: k - b, w: k + ' − ' + b, bad: [b - k === k - b ? b + k + 1 : b - k, k + b, -k - b] }; },
  ];
  M.reg('g2u5a1', {
    unit: U, sec: 0, order: 1, page: 108, kind: 'game', title: '함수 자판기: 버튼 하나에 몇 개가 나올까?',
    scene: { icon: 'f', tag: '이상한 자판기', html: '복도에 자판기 8대가 있어요. 버튼 <b>x</b>를 누르면 규칙에 맞는 <b>y</b>가 캡슐에 담겨 나와요. 어떤 자판기는 버튼 하나에 캡슐이 딱 하나씩, 어떤 자판기는 여러 개가 쏟아져요.', q: '믿고 쓸 수 있는 자판기, 곧 "함수"라고 부를 수 있는 자판기는 어느 것일까?' },
    concept: '<p>두 변수 x와 y에 대하여 <b>x의 값이 변함에 따라 y의 값이 하나씩 정해지는</b> 대응 관계가 있을 때, y를 x의 <b>함수</b>라 하고 기호로 <b>y = f(x)</b>와 같이 나타내요.</p><ul><li>x의 값 하나에 y의 값이 없거나 두 개 이상이면 함수가 아니에요.</li><li>서로 다른 x에서 같은 y가 나오는 것은 괜찮아요.</li><li>x의 값에 따라 정해지는 y의 값 f(x)를 x에서의 <b>함숫값</b>이라고 해요. f(x) = 2x + 1이면 f(3) = 2 × 3 + 1 = 7이에요.</li></ul>',
    notes: { ask: ['함수가 아니라고 말하려면 버튼을 몇 개나 눌러 보아야 할까요?', '다른 버튼에서 같은 캡슐이 나오면 함수일까요, 아닐까요?', 'f(3)은 f와 3을 곱한 것일까요?'], err: ['서로 다른 x에서 같은 y가 나오면 함수가 아니라고 판단함', '음수 x를 넣을 때 괄호를 쓰지 않아 부호를 틀림'], min: 15 },
    mount(el) {
      let mode = 'judge', i = 0, log = {}, done = false, ok = 0, tried = 0, fv = null, fok = 0, fn = 0, out = [], lastX = null, tmr = 0;
      const pic = M.svg(640, 500), dynM = s('g'), kid = A3.PEOPLE.seoa({ h: 226, look: .8, shadow: false }), side = h('div', { class: 'g5-col' });
      const mood = (p, f) => kid.pose(p).face(f).look(p === 'cheer' ? 0 : .8);
      /* 배경과 자판기 몸통: 한 번만 그린다 */
      pic.append(A3.scene('room', { w: 640, h: 500, ground: 412, window: false, wall: '#d6eaf7', floor: '#c9d8e2' }), A3.shadow(306, 470, 262), D.box(60, 50, 480, 416, 34, '#c4523a'),
        s('path', { d: 'M66,56 H534', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .45 }), s('path', { d: 'M65,60 V456', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .28 }), s('path', { d: 'M536,56 V462', stroke: '#4a1409', 'stroke-width': 6, opacity: .22 }), s('rect', { x: 60, y: 446, width: 480, height: 20, fill: '#5b1b0f', opacity: .38 }),
        ...[[74, 64], [526, 64], [74, 436], [526, 436]].map(([x, y]) => s('g', null, s('circle', { cx: x, cy: y, r: 6, fill: D.ball('#c9b3a6'), 'data-d3': 1 }), s('path', { d: 'M' + (x - 3) + ',' + (y - 3) + ' l6,6', stroke: '#5b1b0f', 'stroke-width': 1.6 }))), dynM, A3.shadow(594, 486, 40), s('g', { transform: 'translate(594,486) scale(-1,1)' }, kid));
      const cap = (x, y, t, k) => { const w = Math.max(50, 26 + String(t).length * 12), col = ['#e2704a', '#3f82d9', '#2ba36f', '#8a5bd6', '#d8982c', '#d0528d'][k % 6];
        const g = s('g', { transform: 'translate(' + x + ',' + y + ')' }), d = s('g', { class: 'fall' });
        d.append(s('rect', { x: -w / 2, y: -21, width: w, height: 42, rx: 21, fill: D.face(col), filter: 'url(#jm-sh)' }), s('path', { d: 'M' + (-w / 2 + 14) + ',-13 H' + (w / 2 - 14), stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .5 }), T(0, 8, mn(t), { sz: 22, c: '#fff' }));
        g.append(d); return [g, w]; };
      const xsNow = () => (mode === 'judge' ? RULES[i].xs : [fv.k]);
      function drawM(title) {
        const svg = dynM; M.clear(svg);
        /* 간판 */
        svg.append(s('rect', { x: 86, y: 74, width: 428, height: 66, rx: 12, fill: D.face('#26364f'), stroke: '#101a2a', 'stroke-width': 3 }), s('rect', { x: 92, y: 79, width: 416, height: 20, rx: 9, fill: '#fff', opacity: .1 }));
        svg.append(T(300, 116, title, { sz: 27, c: '#ffe7a8' }));
        /* 버튼 */
        const xs = xsNow(), n = xs.length, w = Math.min(66, 408 / n - 8), x0 = 300 - (n * (w + 10) - 10) / 2;
        svg.append(T(300, 172, '버튼 x', { sz: 18, c: '#dcf1ff' }));
        xs.forEach((x, k) => {
          const bx = x0 + k * (w + 10), used = mode === 'judge' && log[x];
          const press = () => push(x);
          const dn = x === lastX, g = s('g', { class: 'g5-key', tabindex: 0, role: 'button', 'aria-label': 'x = ' + x + ' 버튼', onclick: press, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } } });
          g.append(s('rect', { x: bx, y: 190, width: w, height: 58, rx: 12, fill: '#6d2415' }));
          g.append(s('g', { class: 'cap', style: dn ? { transform: 'translateY(5px)' } : {} }, s('rect', { x: bx, y: 183, width: w, height: 56, rx: 12, fill: D.face(dn ? '#f5c65a' : used ? '#c4e0f2' : '#f0f8fe') }), s('rect', { x: bx + 6, y: 187, width: w - 12, height: 9, rx: 4.5, fill: '#fff', opacity: .75 }), T(bx + w / 2, 221, mn(x), { sz: 27 })));
          svg.append(g);
        });
        /* 투출구 */
        svg.append(s('rect', { x: 86, y: 268, width: 428, height: 176, rx: 14, fill: '#2b1610' }), s('rect', { x: 92, y: 274, width: 416, height: 164, rx: 10, fill: D.face('#54382b') }), s('path', { d: 'M92,398 H508 V428 Q508,438 498,438 H102 Q92,438 92,428 Z', fill: '#2c1a12', opacity: .55 }), s('rect', { x: 92, y: 274, width: 416, height: 26, fill: '#000', opacity: .28 }));
        svg.append(T(110, 294, '나온 값 y', { sz: 18, a: 'start', c: '#ffe0b8' }));
        if (out === null || lastX === null) { if (mode === 'judge') svg.append(T(300, 362, '버튼을 눌러 보세요', { sz: 24, c: '#f4d9b4' })); else svg.append(T(300, 362, 'f(' + mn(fv.k) + ')의 값은?', { sz: 28, c: '#f4d9b4' })); }
        else if (!out.length) svg.append(T(300, 362, '아무것도 나오지 않아요', { sz: 24, c: '#ffc3ae' }));
        else { const made = out.map((v, k) => cap(0, 0, v, k)); const tw = made.reduce((a, m) => a + m[1] + 12, -12); let cx = 300 - tw / 2; made.forEach(([g, wd], k) => { g.setAttribute('transform', 'translate(' + (cx + wd / 2) + ',' + (k % 2 ? 386 : 376) + ')'); cx += wd + 12; svg.append(g); A3.drop(g.querySelector('.fall'), { h: 92, ms: 460, delay: k * 80 }); }); }
        /* 투출구 유리: 물건 위에 비스듬한 빛 */
        svg.append(s('path', { d: 'M150,302 h54 l-62,134 h-44 V414 Z', fill: '#fff', opacity: .08, 'pointer-events': 'none' }), s('path', { d: 'M226,302 h18 l-62,134 h-18 Z', fill: '#fff', opacity: .07, 'pointer-events': 'none' }));
      }
      const yay = (g) => { if (g) { mood('cheer', 'happy'); A3.win(pic, 300, 352, { r: 100 }); } else mood('stand', 'think'); };
      function push(x) {
        lastX = x;
        if (mode === 'judge') { out = RULES[i].f(x); log[x] = out; drawM('자판기 ' + (i + 1) + '호'); if (!done) mood('point', out.length === 1 ? 'smile' : 'wow'); drawSide(); }
      }
      function judge(v) {
        if (done) return;
        if (!Object.keys(log).length) { M.cheer('버튼을 먼저 눌러 봐요', 'info'); return; }
        done = true; tried++; const good = v === RULES[i].fn; if (good) ok++; M.cheer(good ? '정확해요!' : '다시 살펴봐요', good ? 'good' : 'bad'); RULES[i].xs.forEach((x) => (log[x] = RULES[i].f(x))); drawSide(good); yay(good);
      }
      function drawSide(good) {
        M.clear(side);
        if (mode === 'judge') {
          const R = RULES[i];
          side.append(h('div', { class: 'g5-big', html: '<small>자판기 ' + (i + 1) + ' / ' + RULES.length + ' · 맞힌 자판기 ' + ok + '개</small><span style="font-size:.76em">' + R.t + '</span>' }));
          side.append(h('div', { class: 'g5-rows' }, R.xs.map((x) => h('div', null, h('span', null, 'x = ' + x), h('b', { style: { color: log[x] && log[x].length !== 1 ? C.red : C.b } }, log[x] ? (log[x].length ? 'y = ' + log[x].map((v) => mn(v)).join(', ') : '없음') : '?')))));
          if (!done) side.append(h('div', { class: 'g5-ch' }, M.btn('함수예요', () => judge(1)), M.btn('함수가 아니에요', () => judge(0))));
          else side.append(h('div', { class: 'g5-msg ' + (good === false ? 'no' : 'ok'), html: '<b>' + (R.fn ? '함수예요.' : '함수가 아니에요.') + '</b> ' + R.why + (R.eq ? '<br>식으로 쓰면 <b>' + R.eq + '</b>' : '') }), h('div', { class: 'g5-ctl' }, M.btn(i < RULES.length - 1 ? '다음 자판기 ▶' : '함숫값 맞히기로 ▶', () => { if (i < RULES.length - 1) { i++; reset(); } else setMode('val'); }, 'primary')));
        } else {
          side.append(h('div', { class: 'g5-big', html: '<small>맞힌 문제 ' + fok + ' / ' + fn + '</small>' + fv.t }), h('div', { class: 'g5-msg', html: '<b>' + mn(fv.k) + '</b> 버튼을 누르기 전에 먼저 예상해요. x 자리에 ' + mn(fv.k) + ' 넣기!' }));
          const ch = h('div', { class: 'g5-ch' });
          fv.ch.forEach((v) => ch.append(M.btn(mn(v), (e) => {
            if (fv.done) return; fv.done = true; fn++; const g = v === fv.v; if (g) fok++; M.cheer(g ? '정답!' : '아쉬워요', g ? 'good' : 'bad');
            [...ch.children].forEach((b, k) => b.classList.add(fv.ch[k] === fv.v ? 'right' : fv.ch[k] === v ? 'wrong' : 'x'));
            out = [fv.v]; lastX = fv.k; drawM(fv.st); yay(g);
            side.append(h('div', { class: 'g5-msg ' + (g ? 'ok' : 'no'), html: 'f(' + mn(fv.k) + ') = ' + fv.w + ' = <b>' + mn(fv.v) + '</b>' }), h('div', { class: 'g5-ctl' }, M.btn('다음 함숫값 ▶', nextV, 'primary')));
          })));
          side.append(ch);
        }
      }
      function reset() { mood('stand', 'smile'); log = {}; done = false; out = []; lastX = null; drawM('자판기 ' + (i + 1) + '호'); drawSide(); }
      function nextV() { mood('stand', 'smile'); fv = M.pick(FV)(); let c = [fv.v]; fv.bad.concat([fv.v + 1, fv.v - 2, fv.v + 3]).forEach((b) => { if (c.length < 4 && !c.includes(b)) c.push(b); }); fv.ch = M.shuffle(c); fv.done = false; fv.st = '함숫값 자판기'; out = []; lastX = null; drawM(fv.st); drawSide(); }
      const tabs = h('div', { class: 'g5-tabs' });
      const setMode = (m) => { mode = m; M.clear(tabs).append(M.seg([{ label: '① 함수인지 판정하기', value: 'judge' }, { label: '② 함숫값 맞히기', value: 'val' }], mode, setMode)); if (m === 'judge') { if (i === RULES.length - 1 && done) { i = 0; ok = 0; } reset(); } else nextV(); };
      el.append(tabs, two(box(pic), side)); setMode('judge');
      return () => clearTimeout(tmr);
    },
  });

  /* ================= 2. 물 채우기와 평행이동 ================= */
  M.reg('g2u5a2', {
    unit: U, sec: 1, order: 1, page: 112, kind: 'op', title: '물 채우기: 처음 물 높이가 다르면 그래프는?',
    scene: { icon: '≈', tag: '과학실 수조', html: '수조에 물을 받고 있어요. 1분에 올라가는 높이는 수도꼭지가, 처음 높이는 원래 있던 물이 정해요. 눈금 0은 바닥에서 4 cm 위에 붙어 있어서, 물이 눈금 0보다 아래에 있을 수도 있어요.', q: '같은 수도꼭지로 물을 받는데 처음 물 높이만 다르면, 그래프는 어떻게 달라질까?' },
    concept: '<p>함수 y = f(x)에서 y가 x에 대한 일차식 <b>y = ax + b</b> (a, b는 수, a ≠ 0)로 나타내어질 때, 이 함수를 x에 대한 <b>일차함수</b>라고 해요.</p><ul><li>한 도형을 일정한 방향으로 일정한 거리만큼 옮기는 것을 <b>평행이동</b>이라고 해요.</li><li>y = ax + b의 그래프는 y = ax의 그래프를 <b>y축의 방향으로 b만큼 평행이동한 직선</b>이에요.</li><li>b &gt; 0이면 위로, b &lt; 0이면 아래로 옮겨져요.</li></ul>',
    notes: { ask: ['x = 1, 2, 3일 때 두 직선의 높이 차이를 재어 보세요. 무엇을 알 수 있나요?', '기울어진 모양은 그대로인데 왜 위치만 달라질까요?', 'b가 음수라는 것은 수조에서 어떤 상황인가요?'], err: ['y = 2x + 3을 x축의 방향으로 3만큼 옮긴 것으로 생각함', '평행이동하면 기울어진 정도도 달라진다고 생각함'], min: 15 },
    mount(el) {
      let a = 2, b = 3, x = 0, full = false, raf = 0, mi = -1, solved = 0;
      const MI = [[2, 5], [1, -3], [3, -2], [0.5, 4], [1.5, 6]];
      const svg = M.svg(1040, 440);
      const Y0 = 18, K = 16, H = 400, yp = (v) => Y0 + H - (v + 6) * K;
      svg.append(s('rect', { x: 0, y: 0, width: 1040, height: 440, fill: '#fdfdfd' }), A3.scene('room', { w: 384, h: 440, ground: 352, window: false, wall: '#dcedf8', floor: '#cfe0ea' }), desk(384, 356, 414, 440), s('rect', { x: 384, y: 0, width: 6, height: 440, fill: '#0d1e35', opacity: .07 }));
      const back = s('g'), wat = s('g'), front = s('g'); svg.append(A3.shadow(206, yp(-4) + 6, 142), back, wat, front);
      const TX = 96, TW = 190, DP = 38;
      back.append(s('path', { d: 'M' + (TX + DP) + ',' + (yp(18) - DP * .5) + ' h' + TW + ' V' + (yp(-4) - DP * .5) + ' h' + -TW + ' Z', fill: '#dcecf5', opacity: .65, stroke: '#9dbccd', 'stroke-width': 2 }), s('path', { d: 'M' + TX + ',' + yp(-4) + ' l' + DP + ',' + -DP * .5 + ' h' + TW + ' l' + -DP + ',' + DP * .5 + ' Z', fill: '#b9d4e2', stroke: '#8fb0c2', 'stroke-width': 2 }));
      front.append(s('path', { d: 'M' + TX + ',' + yp(18) + ' V' + yp(-4) + ' h' + TW + ' V' + yp(18), fill: 'none', stroke: '#7ba0b5', 'stroke-width': 4, 'stroke-linejoin': 'round' }), s('path', { d: 'M' + (TX + TW) + ',' + yp(18) + ' l' + DP + ',' + -DP * .5 + ' V' + (yp(-4) - DP * .5) + ' l' + -DP + ',' + DP * .5, fill: '#fff', 'fill-opacity': .22, stroke: '#9dbccd', 'stroke-width': 2 }), s('path', { d: 'M' + TX + ',' + yp(18) + ' l' + DP + ',' + -DP * .5, stroke: '#9dbccd', 'stroke-width': 2 }), s('rect', { x: TX + 12, y: yp(17), width: 13, height: 300, rx: 6.5, fill: '#fff', opacity: .5 }), s('path', { d: 'M' + (TX + 40) + ',' + yp(16.5) + ' h34 l-26,120 h-8 Z', fill: '#fff', opacity: .16 }), s('path', { d: 'M' + (TX + TW - 5) + ',' + yp(17) + ' V' + (yp(-4) - 6), stroke: '#5d8aa3', 'stroke-width': 5, opacity: .22 }));
      for (let v = -4; v <= 18; v += 2) front.append(ln(TX - (v % 4 ? 8 : 14), yp(v), TX, yp(v), '#3b5062', v === 0 ? 4 : 2), v % 4 === 0 ? TH(TX - 20, yp(v) + 6, mn(v), { sz: 17, a: 'end', c: v === 0 ? C.a : '#34495c' }) : s('g'));
      /* 수도꼭지 */
      const tap = s('g'); tap.append(s('rect', { x: 212, y: 6, width: 96, height: 24, rx: 8, fill: A3.mat.metal('#b4bfc8'), filter: 'url(#jm-sh)' }), s('path', { d: 'M212,6 h24 v40 h-24 q-9,0 -9,-9 v-22 q0,-9 9,-9 Z', fill: D.cyl('#aab5bd') }), s('ellipse', { cx: 219.5, cy: 46, rx: 11, ry: 3, fill: '#4f5d68' }), s('rect', { x: 250, y: -8, width: 13, height: 16, fill: D.cyl('#aab5bd') }), s('rect', { x: 232, y: -1, width: 50, height: 9, rx: 4.5, fill: D.face('#c94f38') })); front.append(tap);
      const stream = s('rect', { x: 212, y: 46, width: 15, height: 10, rx: 5, fill: D.cyl('#5fb1e6'), opacity: .85 });
      const pl = graph(svg, 420, Y0, 600, H, { xmin: -3, xmax: 7, ymin: -6, ymax: 19, grid: 1, lx: 1, ly: 4, mx: 5, my: 4, fs: 19 });
      pl.g.querySelectorAll('.tick').forEach((t) => { if (+t.getAttribute('x') === pl.X(0) - 7 && t.textContent !== 'O' && +t.textContent.replace('−', '-') % 4) t.remove(); });
      const eqBox = h('div', { class: 'g5-big' }), tb = h('div', { class: 'g5-tw' }), msg = h('div', { class: 'g5-msg' });
      const sa = M.slider({ label: '1분에 오르는 높이 a', min: 0.5, max: 3, step: 0.5, value: a, fmt: (v) => M.num(v) + ' cm', onInput: (v) => { a = v; upd(true); } });
      const sb = M.slider({ label: '처음 물 높이 b', min: -4, max: 6, value: b, fmt: (v) => mn(v) + ' cm', onInput: (v) => { b = v; upd(true); } });
      const sx = M.slider({ label: '받은 시간 x', min: 0, max: 4, step: 0.1, value: x, fmt: (v) => M.num(v, 1) + '분', onInput: (v) => { stop(); x = v; upd(); } });
      const stop = () => { cancelAnimationFrame(raf); raf = 0; playB.innerHTML = '▶ 물 틀기'; };
      const play = () => { if (raf) { stop(); upd(); return; } if (A3.quiet()) { x = 4; sx.set(4); upd(); return; } if (x >= 4) x = 0; playB.innerHTML = '❚❚ 잠그기'; let p = performance.now(); const f = (t) => { x = Math.min(4, x + Math.min(.1, (t - p) / 1000) * .8); p = t; sx.set(x); upd(); if (x >= 4) { stop(); upd(); A3.burst(svg, 220, yp(a * x + b) - 8, { kind: 'drop', n: 8, spread: 46 }); } else if (svg.isConnected) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
      const playB = M.btn('▶ 물 틀기', play, 'primary');
      const wide = M.btn('x를 수 전체로 넓히기', () => { full = !full; wide.innerHTML = full ? '물 받는 시간만 보기' : 'x를 수 전체로 넓히기'; upd(); });
      const mb = M.btn('평행이동 미션', () => { mi = (mi + 1) % MI.length; upd(true); }, '');
      function upd(chk) {
        const lv = a * x + b, wy = yp(lv);
        M.clear(wat);
        if (raf) { stream.setAttribute('height', Math.max(8, wy - 46 - DP * .22)); wat.append(stream); }
        if (lv > -4) wat.append(s('rect', { x: TX + 2, y: wy, width: TW - 4, height: yp(-4) - wy, fill: A3.mat.water(), opacity: .82 }), s('rect', { x: TX + 2, y: yp(-4) - Math.min(46, yp(-4) - wy), width: TW - 4, height: Math.min(46, yp(-4) - wy), fill: '#0f4f86', opacity: .2 }), s('path', { d: 'M' + (TX + TW - 2) + ',' + wy + ' l' + DP + ',' + -DP * .5 + ' V' + (yp(-4) - DP * .5) + ' l' + -DP + ',' + DP * .5 + ' Z', fill: '#2a78b8', opacity: .6 }), s('path', { d: 'M' + (TX + 2) + ',' + wy + ' l' + DP + ',' + -DP * .5 + ' h' + (TW - 4) + ' l' + -DP + ',' + DP * .5 + ' Z', fill: '#8fcdf3', opacity: .9, stroke: '#d9f0ff', 'stroke-width': 1.5 }));
        if (raf) [0, .5].forEach((q) => { const u = (x * 2.2 + q) % 1; wat.append(s('ellipse', { cx: 220, cy: wy - DP * .24, rx: 10 + u * 34, ry: 2.5 + u * 5, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: .9 * (1 - u) })); });
        M.clear(pl.layer); M.clear(pl.top);
        const op = full ? {} : { x0: 0, x1: 4 };
        pl.layer.append(pl.seg(a, 0, '#7790a6', 4, Object.assign({ d: '9 8' }, op)));
        if (b) for (let k = 0; k <= 4; k++) { const X = pl.X(k), y1 = pl.Y(a * k), y2 = pl.Y(a * k + b), sg = Math.sign(y2 - y1); pl.layer.append(ln(X, y1, X, y2 - sg * 8, C.gold, 3), s('path', { d: 'M' + X + ',' + y2 + ' l-6,' + -sg * 11 + ' h12 Z', fill: C.gold })); }
        pl.layer.append(pl.seg(a, b, C.a, 6, op));
        pl.layer.append(ln(0, pl.Y(lv), pl.X(x), pl.Y(lv), '#3f97d8', 2.5, { d: '4 6' }));
        svg.querySelectorAll('.g5-lk').forEach((e) => e.remove()); const lk = ln(TX + TW + DP, wy, 420, wy, '#3f97d8', 2.5, { d: '4 6' }); lk.setAttribute('class', 'g5-lk'); svg.append(lk);
        pl.top.append(pl.dot(x, lv, C.a, 11));
        [['y = ax + b', C.a, null, -2.6], ['y = ax', '#577086', '9 8', -4.4]].forEach(([t, c, d, y]) => pl.top.append(ln(pl.X(3.6), pl.Y(y), pl.X(4.5), pl.Y(y), c, 5, { d }), T(pl.X(4.7), pl.Y(y) + 7, t, { a: 'start', sz: 19, c })));
        eqBox.innerHTML = '<small>x분 뒤 물의 높이 y cm</small>' + linH(a, b);
        const xs = [0, 1, 2, 3, 4], row = (t, f, c) => '<tr><th style="color:' + c + '">' + t + '</th>' + xs.map((k) => '<td' + (Math.abs(k - x) < .05 ? ' class="hot"' : '') + '>' + M.num(f(k)) + '</td>').join('') + '</tr>';
        tb.innerHTML = '<table class="tbl"><tr><th>x</th>' + xs.map((k) => '<th>' + k + '</th>').join('') + '</tr>' + row(linH(a, 0), (k) => a * k, '#577086') + row(linH(a, b), (k) => a * k + b, C.a) + '<tr><th>차이</th>' + xs.map(() => '<td class="hot">' + (b > 0 ? '+' : '') + mn(b) + '</td>').join('') + '</tr></table>';
        if (mi >= 0) { const [ma, mb2] = MI[mi], good = a === ma && b === mb2; msg.className = 'g5-msg' + (good ? ' ok' : ''); msg.innerHTML = '<b>미션 ' + (mi + 1) + '</b> ' + linH(ma, 0) + '의 그래프를 y축의 방향으로 <b>' + mn(mb2) + '</b>만큼 평행이동한 그래프를 만들어요.' + (good ? '<br><b>완성!</b> 식은 ' + linH(ma, mb2) + iey(mb2) + '.' : ''); if (good && chk && solved !== mi + 1) { solved = mi + 1; M.cheer('평행이동 성공!'); A3.win(svg, 420 + pl.X(2), Y0 + pl.Y(a * 2 + b), { r: 80 }); } if (!good) solved = 0; mb.innerHTML = '다음 미션'; }
        else msg.innerHTML = b === 0 ? '처음 물 높이가 0이면 정비례 관계 ' + linH(a, 0) + '예요.' : 'x가 몇이든 두 직선의 높이 차이는 언제나 <b>' + mn(b) + '</b>. 그래서 점선을 통째로 <b>' + (b > 0 ? '위로 ' : '아래로 ') + Math.abs(b) + '칸</b> 옮긴 모양이에요.';
      }
      el.append(box(svg), h('div', { class: 'g5-ctl', style: { margin: '12px 0' } }, sa.el, sb.el, sx.el), h('div', { class: 'g5-ctl', style: { margin: '0 0 12px' } }, playB, wide, mb), two(h('div', { class: 'g5-col' }, tb), h('div', { class: 'g5-col' }, eqBox, msg)));
      upd(); return () => cancelAnimationFrame(raf);
    },
  });

  /* ================= 3. 양초와 절편 ================= */
  const BURN = [
    { k: 'candle', n: '긴 양초', b: 20, a: -4, xm: 8, ym: 24, gy: 2, ly: 4, u: 'cm', y: '남은 길이', zero: '다 타는 때', col: '#cbeaff' },
    { k: 'candle', n: '두꺼운 양초', b: 18, a: -3, xm: 8, ym: 24, gy: 2, ly: 4, u: 'cm', y: '남은 길이', zero: '다 타는 때', col: '#e7a6a0' },
    { k: 'bat', n: '스피커 배터리', b: 100, a: -12.5, xm: 10, ym: 120, gy: 10, ly: 20, u: '%', y: '남은 양', zero: '방전되는 때', col: '#4fb06f' },
  ];
  const ICP = [[-2, 6], [2, -4], [-0.5, 2], [1.5, 3], [-1, -5], [0.75, -3]];
  M.reg('g2u5a3', {
    unit: U, sec: 2, order: 1, page: 117, kind: 'op', title: '양초가 다 타는 순간: 그래프가 축과 만나는 두 점',
    scene: { icon: '◐', tag: '정전된 캠핑장', html: '캠핑장에 불이 나가서 양초를 켰어요. 양초는 1시간마다 일정한 길이만큼 짧아져요. 처음 길이와 다 타는 시각만 알면 그래프를 통째로 그릴 수 있대요.', q: '"처음"과 "다 탄 순간"은 그래프의 어디에 있을까?' },
    concept: '<ul><li>그래프가 <b>x축과 만나는 점의 x좌표</b>를 <b>x절편</b>이라고 해요. y = 0일 때의 x의 값이에요.</li><li>그래프가 <b>y축과 만나는 점의 y좌표</b>를 <b>y절편</b>이라고 해요. x = 0일 때의 y의 값이에요. y = ax + b에서는 b지요.</li><li>서로 다른 두 점을 지나는 직선은 하나뿐이에요. 그래서 원점을 지나지 않는 일차함수의 그래프는 x절편과 y절편만으로 그릴 수 있어요.</li></ul>',
    notes: { ask: ['양초를 켠 순간과 다 탄 순간의 순서쌍은 각각 무엇인가요?', 'y = 0을 넣는 것은 양초에서 어떤 순간을 찾는 걸까요?', '그래프가 원점을 지나면 왜 절편만으로 그릴 수 없을까요?'], err: ['x절편을 구할 때 x = 0을 대입함', '절편을 (3, 0)처럼 점의 좌표로 답함 (절편은 수)'], min: 15 },
    mount(el) {
      let raf = 0; const wrap = h('div'), tabs = h('div', { class: 'g5-tabs' });
      const setMode = (m) => { cancelAnimationFrame(raf); raf = 0; M.clear(tabs).append(M.seg([{ label: '① 태우면서 절편 찾기', value: 'burn' }, { label: '② 절편 두 개로 직선 긋기', value: 'draw' }], m, setMode)); M.clear(wrap); m === 'burn' ? burn(0) : drawTab(); };
      function burn(ix) {
        M.clear(wrap); const S = BURN[ix], xi = -S.b / S.a; let x = 0, guess = null, sawX = false;
        const svg = M.svg(760, 470), side = h('div', { class: 'g5-col' });
        const Y0 = 20, H = 390, pl = graph(svg, 268, Y0, 470, H, { xmin: 0, xmax: S.xm, ymin: 0, ymax: S.ym, grid: 1, label: 1, yl: '', fs: 22 });
        pl.g.querySelectorAll('.gl').forEach((l) => { if (l.getAttribute('x1') === '0' || +l.getAttribute('x1') === 0) l.remove(); });
        pl.g.querySelectorAll('.tick').forEach((t) => { if (+t.getAttribute('x') === pl.X(0) - 7) t.remove(); });
        pl.g.querySelectorAll('.axl').forEach((t) => t.remove());
        for (let v = S.gy; v < S.ym; v += S.gy) pl.g.insertBefore(s('line', { x1: 0, x2: 470, y1: pl.Y(v), y2: pl.Y(v), class: Math.round(v / S.ly) * S.ly === v ? 'gl gl5' : 'gl' }), pl.g.firstChild);
        for (let v = 0; v < S.ym; v += S.ly) if (v) pl.g.append(TH(-14, pl.Y(v) + 7, v, { a: 'end', sz: 21, w: 700, c: '#16304e' }));
        svg.append(TH(284, 17, 'y (' + S.u + ')', { a: 'start', sz: 21, c: '#1d3a5c' }), TH(738, 460, 'x (시간)', { a: 'end', sz: 21, c: '#1d3a5c' }));
        svg.prepend(A3.scene('room', { w: 228, h: 470, ground: 380, window: false, wall: S.k === 'candle' ? '#bfd6e8' : '#dcedf8', floor: '#cfe0ea' }), desk(228, 388, 436, 470));
        const obj = s('g'), dyn = s('g'); svg.append(s('defs', null, s('radialGradient', { id: 'g5glo' }, s('stop', { offset: 0, 'stop-color': '#ffd970', 'stop-opacity': .75 }), s('stop', { offset: .45, 'stop-color': '#ffd970', 'stop-opacity': .28 }), s('stop', { offset: 1, 'stop-color': '#ffd970', 'stop-opacity': 0 }))), A3.shadow(120, Y0 + H + 8, 82), obj, dyn);
        const yy = (v) => Y0 + pl.Y(v);
        function draw() {
          const xr = Math.round(x * 10) / 10, v = Math.max(0, S.a * xr + S.b), top = yy(v), base = Y0 + H; M.clear(obj); M.clear(dyn); M.clear(pl.layer); M.clear(pl.top);
          if (S.k === 'candle') {
            const w = ix === 0 ? 34 : 50;
            obj.append(s('ellipse', { cx: 116, cy: base + 2, rx: 76, ry: 13, fill: '#5d7f97' }), s('ellipse', { cx: 116, cy: base - 1, rx: 76, ry: 12, fill: A3.mat.metal('#a9c4d6') }), s('ellipse', { cx: 116, cy: base - 2, rx: 63, ry: 8.5, fill: '#7fa2ba' }), s('path', { d: 'M44,' + (base - 3) + ' q18,-9 48,-10', stroke: '#fff', 'stroke-width': 2.5, fill: 'none', opacity: .8, 'stroke-linecap': 'round' }));
            if (v > 0) { obj.append(s('path', { d: 'M' + (116 - w) + ',' + top + ' V' + (base - 3) + ' a' + w + ',9 0 0 0 ' + 2 * w + ',0 V' + top + ' Z', fill: D.cyl(S.col) }), s('ellipse', { cx: 116, cy: top, rx: w, ry: 9, fill: mix(S.col, '#ffffff', .55) }), s('ellipse', { cx: 116, cy: top + 1, rx: w * .55, ry: 4.5, fill: '#ffd98a', opacity: .75 }), s('path', { d: 'M' + (116 - w * .62) + ',' + (top + 4) + ' q7,20 0,' + Math.min(38, Math.max(4, base - top - 12)), stroke: mix(S.col, '#ffffff', .5), 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' }), ln(116, top - 1, 116, top - 15, '#1e2e45', 4));
              const fl = Math.sin(x * 37) * 2.5; obj.append(s('circle', { cx: 116, cy: top - 34, r: 84 + fl, fill: 'url(#g5glo)', 'data-d3': 1 }), s('path', { d: 'M116,' + (top - 13) + ' c-17,-9 -11,-27 ' + fl + ',-46 c11,19 17,37 ' + -fl + ',46 Z', fill: '#f59a23' }), s('path', { d: 'M116,' + (top - 14) + ' c-8,-6 -5,-15 ' + fl * .6 + ',-26 c6,11 8,20 ' + -fl * .6 + ',26 Z', fill: '#fff1a8' })); }
            else obj.append(s('ellipse', { cx: 116, cy: base - 3, rx: w * .9, ry: 6, fill: mix(S.col, '#ffffff', .2) }), s('path', { d: 'M116,' + (base - 12) + ' q-12,-16 0,-32 q12,-16 0,-32', stroke: '#8695a2', 'stroke-width': 4, fill: 'none', opacity: .6, 'stroke-linecap': 'round' }));
          } else {
            const t100 = yy(100), c = v > 50 ? '#4fb06f' : v > 20 ? '#e3a92f' : '#d9533c';
            obj.append(s('rect', { x: 90, y: t100 - 22, width: 52, height: 18, rx: 6, fill: D.cyl('#8b949b') }), s('rect', { x: 52, y: t100 - 9, width: 128, height: base - t100 + 11, rx: 16, fill: D.cyl('#59646c') }), s('path', { d: 'M60,' + (t100 + 8) + ' V' + (base - 14), stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .35 }), s('rect', { x: 62, y: t100, width: 108, height: base - t100 - 2, rx: 8, fill: '#242a2f' }));
            if (v > 0) obj.append(s('rect', { x: 64, y: top, width: 104, height: Math.max(2, base - top - 4), rx: 6, fill: D.cyl(c) }), s('rect', { x: 64, y: top, width: 104, height: 8, rx: 4, fill: '#fff', opacity: .45 }));
            obj.append(s('rect', { x: 72, y: t100 + 6, width: 11, height: base - t100 - 24, rx: 5, fill: '#fff', opacity: .28 }), T(116, base - 26, M.num(v, 0) + '%', { sz: 24, c: '#fff' }));
          }
          dyn.append(ln(176, top, 236, top, C.a, 2.5, { d: '4 6' }));
          pl.layer.append(ln(0, pl.Y(v), pl.X(x), pl.Y(v), C.a, 2.5, { d: '4 6' }), pl.seg(S.a, S.b, C.a, 6, { x0: 0, x1: x }));
          if (sawX) pl.layer.append(pl.seg(S.a, S.b, C.a, 6, { x0: 0, x1: xi }));
          pl.top.append(pl.dot(0, S.b, C.b, 11), TH(16, pl.Y(S.b) - 14, 'y절편 ' + S.b, { a: 'start', sz: 21, c: C.b }));
          if (guess != null) pl.top.append(s('path', { d: 'M' + pl.X(guess) + ',' + (H - 4) + ' l-9,-17 h18 Z', fill: C.gold, stroke: '#fff' }), TH(pl.X(guess), H - 28, '예상', { sz: 17, c: '#8a5a12' }));
          if (sawX) pl.top.append(pl.dot(xi, 0, C.g, 11), TH(pl.X(xi) + (xi > 7 ? 10 : 14), H - 46, 'x절편 ' + xi, { a: xi > 7 ? 'end' : 'start', sz: 21, c: C.g }));
          pl.top.append(pl.dot(x, v, C.a, 9));
          rd.innerHTML = '<small>' + M.num(x, 1) + '시간 뒤 ' + S.y + '</small>' + M.num(v, 1) + ' ' + S.u;
        }
        const rd = h('div', { class: 'g5-big' }), msg = h('div', { class: 'g5-msg', html: '1시간에 <b>' + M.num(-S.a) + ' ' + S.u + '</b>씩 줄어요. ' + S.zero + ', 곧 y = 0이 되는 시각을 먼저 예상해 보세요.' });
        const st = M.stepperNum({ label: '예상 시간', min: 1, max: S.xm - 1, value: 3 });
        const sx = M.slider({ label: '시간 x', min: 0, max: xi, step: .1, value: 0, fmt: (v) => M.num(v, 1) + '시간', onInput: (v) => { cancelAnimationFrame(raf); raf = 0; x = v; if (x >= xi) finish(); draw(); } });
        const finish = () => { if (sawX) return; sawX = true; const g = guess; if (S.k === 'candle') A3.burst(svg, 116, Y0 + H - 24, { kind: 'dust', n: 6, spread: 34 }); if (g === xi) A3.win(svg, 268 + pl.X(xi), Y0 + H - 6, { r: 80 }); msg.className = 'g5-msg' + (g === xi ? ' ok' : ''); msg.innerHTML = (g == null ? '' : g === xi ? '<b>예상이 딱 맞았어요!</b><br>' : '예상은 ' + g + '시간, 실제는 <b>' + xi + '시간</b>이에요.<br>') + linH(S.a, S.b) + '에 y = 0을 넣으면 x = <b>' + xi + '</b>. 이 수가 <b>x절편</b>이에요.<br>x = 0을 넣으면 y = <b>' + S.b + '</b>. 이 수가 <b>y절편</b>이에요.'; if (g === xi) M.cheer('예상 적중!'); };
        const go = () => { cancelAnimationFrame(raf); guess = st.get(); sawX = false; x = 0; if (A3.quiet()) { x = xi; sx.set(x); finish(); draw(); return; } let p = performance.now(); const f = (t) => { x = Math.min(xi, x + Math.min(.1, (t - p) / 1000) * xi / 4); p = t; sx.set(x); if (x >= xi) { finish(); raf = 0; } else if (svg.isConnected) raf = requestAnimationFrame(f); draw(); }; raf = requestAnimationFrame(f); };
        side.append(M.seg(BURN.map((B, k) => ({ label: B.n, value: k })), ix, (k) => { cancelAnimationFrame(raf); raf = 0; burn(k); }), rd, h('div', { class: 'g5-ctl' }, st.el, M.btn(S.k === 'bat' ? '▶ 음악 틀기' : '▶ 불 붙이기', go, 'primary')), sx.el, msg);
        wrap.append(two(box(svg), side)); draw();
      }
      function drawTab() {
        let i = 0, px = 1, py = 1, done = false, score = 0;
        const svg = M.svg(560, 520), side = h('div', { class: 'g5-col' });
        const pl = graph(svg, 10, 10, 540, 500, { xmin: -6.5, xmax: 6.5, ymin: -6.5, ymax: 6.5, grid: 1, label: 2, major: 2, fs: 22 });
        const line = s('g'), hx = s('circle', { r: 15, class: 'handle', stroke: C.g }), hy = s('circle', { r: 15, class: 'handle', stroke: C.b }), lab = s('g', { 'pointer-events': 'none' }); pl.layer.append(line); pl.top.append(lab, hx, hy);
        const eq = h('div', { class: 'g5-big' }), msg = h('div', { class: 'g5-msg' });
        const sx = M.slider({ label: 'x절편', min: -6, max: 6, value: px, onInput: (v) => { px = v; done = false; draw(); } }), sy = M.slider({ label: 'y절편', min: -6, max: 6, value: py, onInput: (v) => { py = v; done = false; draw(); } });
        const gg = pl.root; const pt = (p) => ({ x: clamp(Math.round(pl.ix(p.x - 10)), -6, 6), y: clamp(Math.round(pl.iy(p.y - 10)), -6, 6) });
        M.drag(svg, hx, (p) => { px = pt(p).x; sx.set(px); done = false; draw(); }); M.drag(svg, hy, (p) => { py = pt(p).y; sy.set(py); done = false; draw(); });
        function draw() {
          M.clear(line); M.clear(lab); hx.setAttribute('cx', pl.X(px)); hx.setAttribute('cy', pl.Y(0)); hy.setAttribute('cx', pl.X(0)); hy.setAttribute('cy', pl.Y(py));
          if (px || py) { const X1 = pl.X(px), Y1 = pl.Y(0), X2 = pl.X(0), Y2 = pl.Y(py), dx = X2 - X1, dy = Y2 - Y1, L = Math.hypot(dx, dy), k = 1200 / L; line.append(ln(X1 - dx * k, Y1 - dy * k, X2 + dx * k, Y2 + dy * k, done ? C.g : C.a, 6)); }
          lab.append(TH(pl.X(px) + (px < 0 ? -20 : 20), pl.Y(0) + (py > 0 ? 44 : -22), '(' + mn(px) + ', 0)', { sz: 20, c: C.g, a: 'middle' }), TH(pl.X(0) + 24, pl.Y(py) + (py < 0 ? 26 : -12), '(0, ' + mn(py) + ')', { sz: 20, c: C.b, a: 'start' }));
        }
        const load = () => { done = false; const [a, b] = ICP[i]; eq.innerHTML = '<small>직선 긋기 ' + (i + 1) + ' / ' + ICP.length + ' · 성공 ' + score + '개</small>' + linH(a, b); msg.className = 'g5-msg'; msg.innerHTML = '초록 점은 x축 위, 파란 점은 y축 위에서 움직여요. y = 0일 때와 x = 0일 때를 계산해서 두 점을 놓아 보세요.'; draw(); };
        const check = () => {
          const [a, b] = ICP[i], X = -b / a, okx = px === X, oky = py === b;
          if (!px && !py) { msg.className = 'g5-msg no'; msg.innerHTML = '두 점이 모두 원점에 있으면 직선이 하나로 정해지지 않아요.'; return; }
          if (okx && oky) { if (!done) score++; done = true; M.cheer('직선 완성!'); A3.win(svg, 10 + (pl.X(px) + pl.X(0)) / 2, 10 + (pl.Y(0) + pl.Y(py)) / 2, { r: 90 }); msg.className = 'g5-msg ok'; msg.innerHTML = 'y = 0일 때 0 = ' + linH(a, b).replace('y = ', '') + ', x = <b>' + mn(X) + '</b><br>x = 0일 때 y = <b>' + mn(b) + '</b><br>두 점 (' + mn(X) + ', 0), (0, ' + mn(b) + ')' + eul(b) + ' 이으면 끝이에요.'; draw(); eq.querySelector('small').textContent = '직선 긋기 ' + (i + 1) + ' / ' + ICP.length + ' · 성공 ' + score + '개'; }
          else { M.cheer('한 번 더!', 'bad'); msg.className = 'g5-msg no'; msg.innerHTML = okx ? 'x절편은 맞았어요. <b>y절편</b>은 x = 0을 넣어서 다시 구해 봐요.' : oky ? 'y절편은 맞았어요. <b>x절편</b>은 y = 0을 넣어서 다시 구해 봐요.' : '두 절편을 모두 다시 구해 봐요. x절편은 y = 0, y절편은 x = 0일 때예요.'; }
        };
        side.append(eq, sx.el, sy.el, h('div', { class: 'g5-ctl' }, M.btn('확인하기', check, 'primary'), M.btn('다음 식 ▶', () => { i = (i + 1) % ICP.length; load(); })), msg);
        wrap.append(two(box(svg), side)); load();
      }
      el.append(tabs, wrap); setMode('burn');
      return () => cancelAnimationFrame(raf);
    },
  });

  /* ================= 4. 등산로와 기울기 ================= */
  const HILL = [{ p: 1, q: 2, b: 1, lo: 0, hi: 10 }, { p: 1, q: 1, b: -1, lo: 1, hi: 7 }, { p: 3, q: 2, b: -2, lo: 2, hi: 5 }, { p: -1, q: 2, b: 6, lo: 0, hi: 10 }, { p: -2, q: 1, b: 9, lo: 1, hi: 4 }];
  M.reg('g2u5a4', {
    unit: U, sec: 3, order: 1, page: 121, kind: 'op', title: '등산로의 기울기: 어디서 재도 같은 비',
    scene: { icon: '△', tag: '등산로 안내판', html: '등산로 안내판에 "가파른 정도"를 숫자로 적으려고 해요. 어떤 친구는 짧은 구간에서, 어떤 친구는 긴 구간에서 재겠대요. 재는 곳을 정하는 두 점 <b>A, B</b>를 옮겨 봐요.', q: '재는 구간이 달라지면 가파른 정도를 나타내는 수도 달라질까?' },
    concept: '<p>일차함수 y = ax + b의 그래프에서</p><p class="eq">(기울기) = ' + fr('y의 값의 증가량', 'x의 값의 증가량') + ' = a</p><ul><li>두 점을 어디에 잡아도 이 비율은 항상 a로 일정해요.</li><li>a &gt; 0이면 <b>오른쪽 위</b>로, a &lt; 0이면 <b>오른쪽 아래</b>로 향하는 직선이에요.</li><li>기울기가 같은 두 일차함수의 그래프는 평행하거나 일치해요.</li></ul><p>기울기가 −' + fr(3, 2) + '이라는 것은 x의 값이 2만큼 증가할 때 y의 값이 3만큼 감소한다는 뜻이에요.</p>',
    notes: { ask: ['A와 B를 가장 가깝게, 가장 멀게 놓고 비율을 비교해 보세요.', '내려가는 길에서는 y의 값의 증가량을 어떻게 적어야 할까요?', '기울기만 알면 길의 모양이 정해지나요? 위치도 정해지나요?'], err: ['(x의 값의 증가량) ÷ (y의 값의 증가량)으로 거꾸로 계산함', '내려가는 직선의 기울기를 양수로 답함'], min: 15 },
    mount(el) {
      let hi = 0, A = 2, B = 6, log = [], raf = 0, q = null, qok = 0, qn = 0;
      const S = () => HILL[hi], sl = () => S().p / S().q, f = (x) => sl() * x + S().b;
      const K = 66, svg = M.svg(720, 484), hiker = A3.PEOPLE.minjun({ h: 92, look: .7, shadow: false }); let hx = null, htw = 0; svg.setAttribute('viewBox', '0 -52 748 536');
      const g0 = s('g'); svg.append(g0);
      const pl = graph(svg, 34, 10, K * 10.3, K * 7, { xmin: -.3, xmax: 10, ymin: -.3, ymax: 6.7, grid: 1, label: 1, fs: 21, paper: false });
      const sky = s('g', null, A3.scene('mount', { x: 0, y: -52, w: 748, h: 536, ground: 470, trees: 0, clouds: 3, seed: 4 }), s('rect', { x: 0, y: -52, width: 748, height: 536, fill: '#f4fbff', opacity: .42 }), s('defs', null, s('clipPath', { id: 'g5hc' }, s('rect', { x: -40, y: -64, width: 760, height: K * 7 + 64 })))); svg.insertBefore(s('defs', null, s('linearGradient', { id: 'g5st', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#d8dfe4' }), s('stop', { offset: 1, 'stop-color': '#97a3ac' })), s('linearGradient', { id: 'g5hill', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#a9d489' }), s('stop', { offset: .25, 'stop-color': '#86ba68' }), s('stop', { offset: 1, 'stop-color': '#c9a877' }))), svg.firstChild); svg.insertBefore(sky, g0);
      const hill = s('g'), st = s('g'), lab = s('g', { 'pointer-events': 'none' }); pl.root.insertBefore(hill, pl.g); pl.root.insertBefore(hiker, pl.layer); pl.layer.append(st);
      /* 가장 높은 곳(y = 7)의 선도 잘리지 않게 그래프 틀을 위로 넓힌다 */
      const cr = svg.querySelector('#' + pl.layer.getAttribute('clip-path').slice(5, -1) + ' rect'); cr.setAttribute('y', -62); cr.setAttribute('height', K * 7 + 62);
      /* 등산객: 발은 언제나 직선 위. B가 움직이면 걸어서 따라간다 */
      const stand = (v, p, ph) => { hx = v; hiker.pose(p, ph || 0); at(hiker, pl.X(v), pl.Y(f(v))); };
      const hike = () => { const id = ++htw, a0 = hx == null ? B : hx, b0 = B; hiker.face('smile'); if (a0 === b0 || A3.quiet()) { stand(b0, 'stand'); return; } hiker.look(b0 > a0 ? .7 : -.7); A3.tween(420, (t) => { if (id === htw) stand(a0 + (b0 - a0) * t, 'walk', (b0 - a0) * t * 7); }, 'inout', () => { if (id === htw) { stand(b0, 'stand'); hiker.look(.7); } }); }; pl.top.append(lab);
      const hA = s('circle', { r: 16, class: 'handle', stroke: C.p }), hB = s('circle', { r: 16, class: 'handle', stroke: C.p }); pl.top.append(hA, hB); const nm = s('g', { 'pointer-events': 'none' }); pl.top.append(nm);
      const big = h('div', { class: 'g5-big' }), rows = h('div', { class: 'g5-rows' }), msg = h('div', { class: 'g5-msg' }), qb = h('div', { class: 'g5-col' });
      const sA = M.slider({ label: 'A의 x좌표', min: 0, max: 10, value: A, onInput: (v) => setAB(v, B) }), sB = M.slider({ label: 'B의 x좌표', min: 0, max: 10, value: B, onInput: (v) => setAB(A, v) });
      function setAB(a, b, mvA) { const { lo, hi: H } = S(); a = clamp(a, lo, H); b = clamp(b, lo, H); if (a === b) { if (a !== A) a = clamp(b - 1, lo, H) === b ? b + 1 : b - 1; else b = clamp(a + 1, lo, H) === a ? a - 1 : a + 1; } if (a > b) [a, b] = [b, a]; A = a; B = b; sA.set(A); sB.set(B); draw(); }
      const px = (p) => Math.round(pl.ix(p.x - 34));
      const stp = () => { cancelAnimationFrame(raf); raf = 0; clearTimeout(raf2); }; let raf2 = 0;
      M.drag(svg, hA, (p) => { stp(); const v = clamp(px(p), S().lo, B - 1); if (v !== A) setAB(v, B); }, rec); M.drag(svg, hB, (p) => { stp(); const v = clamp(px(p), A + 1, S().hi); if (v !== B) setAB(A, v); }, rec);
      [sA, sB].forEach((z) => z.input.addEventListener('change', rec));
      function rec() { const k = A + ',' + B; if (!log.some((l) => l.k === k)) { log.unshift({ k, dx: B - A, dy: f(B) - f(A) }); log = log.slice(0, 4); } drawRows(); }
      function drawRows() { M.clear(rows); log.forEach((l) => rows.append(h('div', null, h('span', { html: fr(M.num(l.dy), l.dx) + ' (x ' + l.dx + ' 증가)' }), h('b', { html: '= ' + nH(sl()) })))); if (log.length > 1) { msg.className = 'g5-msg ok'; msg.innerHTML = '구간을 바꿔도 비율은 언제나 <b>' + nH(sl()) + '</b>. ' + linH(sl(), S().b) + '에서 <b>x의 계수</b>와 같아요.'; } }
      function draw() {
        const a = sl(), up = a > 0; M.clear(hill); M.clear(st); M.clear(lab); M.clear(nm);
        const Hh = K * 7, X = pl.X, Y = pl.Y, xe0 = -.3, xe1 = 10;
        hill.append(s('path', { d: 'M' + X(-.9) + ',' + Y(f(-.9)) + ' L' + X(10.7) + ',' + Y(f(10.7)) + ' V' + Hh + ' H' + X(-.9) + ' Z', fill: 'url(#g5hill)', opacity: .85, 'clip-path': 'url(#g5hc)' }));
        /* 한 칸짜리 돌계단 */
        const base = Math.min(f(A), f(B)); let d1 = 'M' + X(A) + ',' + Y(base);
        for (let x = A; x < B; x++) d1 += up ? ' H' + X(x + 1) + ' V' + Y(f(x + 1)) : ' V' + Y(f(x + 1)) + ' H' + X(x + 1);
        const poly = up ? 'M' + X(A) + ',' + Y(base) + Array.from({ length: B - A }, (_, k) => ' L' + X(A + k + 1) + ',' + Y(f(A + k)) + ' L' + X(A + k + 1) + ',' + Y(f(A + k + 1))).join('') + ' L' + X(B) + ',' + Y(base) + ' Z' : 'M' + X(A) + ',' + Y(base) + Array.from({ length: B - A }, (_, k) => ' L' + X(A + k) + ',' + Y(f(A + k + 1)) + ' L' + X(A + k + 1) + ',' + Y(f(A + k + 1))).join('') + ' Z';
        st.append(s('path', { d: poly, fill: 'url(#g5st)', stroke: '#7d8a94', 'stroke-width': 1, 'stroke-linejoin': 'round' }));
        for (let x = A; x < B; x++) { const ty = up ? f(x) : f(x + 1); if (up && x === A) continue; st.append(s('rect', { x: X(x), y: Y(ty) - 1, width: K, height: 7, fill: '#eef7fe', opacity: .9 }), s('rect', { x: up ? X(x) : X(x + 1) - 3, y: Y(ty) + 6, width: K * (up ? 1 : .04), height: 3, fill: '#33424e', opacity: .3 })); }
        st.append(ln(X(xe0), Y(f(xe0)), X(xe1), Y(f(xe1)), '#fff', 11, { o: .7 }), ln(X(xe0), Y(f(xe0)), X(xe1), Y(f(xe1)), C.p, 6));
        const ya = f(A), yb = f(B), dx = B - A, dy = yb - ya;
        st.append(s('path', { d: 'M' + X(A) + ',' + Y(ya) + ' H' + X(B) + ' V' + Y(yb) + ' Z', fill: '#f5c765', opacity: .16 }), ln(X(A), Y(ya), X(B), Y(ya), C.a, 6), ln(X(B), Y(ya), X(B), Y(yb), C.b, 6));
        lab.append(TH((X(A) + X(B)) / 2, Y(ya) + (up && ya > .4 ? 28 : up ? -14 : -22), 'x ' + dx + '만큼 증가', { sz: 20, c: C.a }), TH(X(B) + (X(B) > 560 ? -12 : up ? 14 : 26), (Y(ya) + Y(yb)) / 2 + (X(B) > 560 ? (up ? 30 : -26) : 7), 'y ' + M.num(Math.abs(dy)) + '만큼 ' + (dy > 0 ? '증가' : '감소'), { sz: 20, c: C.b, a: X(B) > 560 ? 'end' : 'start' }));
        [[hA, A, ya, 'A'], [hB, B, yb, 'B']].forEach(([e, x, y, n]) => { e.setAttribute('cx', X(x)); e.setAttribute('cy', Y(y)); nm.append(T(X(x), Y(y) + 6, n, { sz: 18, c: C.p })); });
        if (hx !== B) hike();
        big.innerHTML = '<small>(기울기) = (y의 값의 증가량) ÷ (x의 값의 증가량)</small>' + fr(M.num(dy), dx) + ' = <span style="color:' + C.p + '">' + nH(a) + '</span>';
      }
      const walk = () => { stp(); const { lo, hi: H } = S(); A = lo; B = lo + 1; setAB(A, B); const nx = () => { if (B < H) { raf2 = setTimeout(() => { setAB(A, B + 1); msg.className = 'g5-msg'; msg.innerHTML = 'x가 1 늘 때마다 y는 <b>' + nH(sl()) + '</b>만큼 변해요. ' + (B - A) + '칸 가면 ' + nH(sl()) + ' × ' + (B - A) + ' = <b>' + M.num(sl() * (B - A)) + '</b>'; nx(); }, 650); } else { rec(); raf2 = setTimeout(() => { if (!svg.isConnected) return; htw++; stand(B, 'cheer'); hiker.face('happy').look(0); A3.win(svg, 34 + pl.X(B), 10 + pl.Y(f(B)) - 46, { r: 64 }); }, A3.quiet() ? 0 : 480); } }; nx(); };
      const reset = (i) => { stp(); hx = null; hi = i; log = []; const s0 = S(); A = s0.lo + (s0.hi > 6 ? 2 : 0); B = Math.min(A + (s0.hi > 6 ? 4 : 2), s0.hi); sA.set(A); sB.set(B); msg.className = 'g5-msg'; msg.innerHTML = 'A, B를 끌어서 재는 구간을 바꿔 보세요. 잰 결과가 위에 쌓여요.'; draw(); rec(); };
      function ask() {
        const [p, qq] = M.pick([[1, 2], [3, 2], [-3, 2], [-2, 1], [2, 3], [-1, 3], [4, 1], [-3, 4]]), k = M.rand(1, 3), dx = qq * k, dy = p * k; const c = [dy]; [-dy, dy + 1, dx, dy - 2, dy + 3].forEach((v) => { if (c.length < 4 && !c.includes(v)) c.push(v); }); q = { ch: M.shuffle(c) };
        const ch = h('div', { class: 'g5-ch' }, q.ch.map((v) => M.btn((v === 0 ? '변화 없음' : v < 0 ? Math.abs(v) + ' 감소' : v + ' 증가'), () => { if (q.done) return; q.done = 1; qn++; const g = v === dy; if (g) qok++; M.cheer(g ? '정답!' : '아쉬워요', g ? 'good' : 'bad'); [...ch.children].forEach((b, i) => b.classList.add(q.ch[i] === dy ? 'right' : q.ch[i] === v ? 'wrong' : 'x')); qb.append(h('div', { class: 'g5-msg ' + (g ? 'ok' : 'no'), html: nH(p / qq) + ' × ' + dx + ' = <b>' + mn(dy) + '</b>이므로 y는 ' + Math.abs(dy) + '만큼 ' + (dy > 0 ? '증가' : '감소') + '해요.' })); })));
        M.clear(qb).append(h('div', { class: 'ptitle', style: { margin: 0 }, html: '바로 맞히기 (맞힌 문제 ' + qok + ' / ' + qn + ')' }), h('div', { style: { fontSize: '1.2rem', fontWeight: 700 }, html: '기울기가 ' + nH(p / qq) + '인 직선에서 x의 값이 ' + dx + '만큼 증가하면 y의 값은?' }), ch);
      }
      const qpanel = h('div', { class: 'panel' }, qb, h('div', { class: 'g5-ctl', style: { marginTop: '10px' } }, M.btn('다른 문제', ask, 'sm')));
      el.append(h('div', { class: 'g5-tabs' }, M.seg(HILL.map((x, i) => ({ label: (x.p > 0 ? '오르막 ' : '내리막 ') + (x.p > 0 ? '가나다'[i] : '라마'[i - 3]), value: i })), 0, reset), M.btn('▶ 한 칸씩 걷기', walk, 'primary')),
        two(h('div', { class: 'g5-col' }, box(svg), h('div', { class: 'g5-ctl' }, sA.el, sB.el)), h('div', { class: 'g5-col' }, big, rows, msg, qpanel)));
      ask(); reset(0);
      return stp;
    },
  });

  /* ================= 5. 별자리 직선 ================= */
  const STAR = [
    { a: 1, b: 2, xs: [-3, 0, 2], hint: 'y축 위의 별이 y절편을 바로 알려 줘요.' },
    { a: 2, b: -1, xs: [-1, 0, 2], hint: '별에서 별로 갈 때 x가 1 늘면 y가 얼마나 느는지 세어 봐요.' },
    { a: -1, b: 3, xs: [-1, 2, 4], hint: '오른쪽 아래로 내려가면 기울기는 음수예요.' },
    { a: 0.5, b: 1, xs: [-4, 2, 4], hint: 'x가 2 늘 때 y가 1 늘어요.' },
    { a: -2, b: -1, xs: [-3, -1, 1], hint: 'y축 위에 별이 없어도 규칙을 따라가면 y절편을 찾을 수 있어요.' },
    { a: 1.5, b: -3, xs: [0, 2, 4], hint: 'x가 2 늘 때 y가 3 늘어요.' },
    { a: 2, b: 3, xs: [-1], par: [2, -4], hint: '평행한 두 직선은 기울기가 같아요. 남은 별 하나로 y절편을 찾아요.' },
    { a: -0.5, b: -2, xs: [-4], par: [-0.5, 3], hint: '기울기는 안내선에서, y절편은 별에서 찾아요.' },
  ];
  M.reg('g2u5a5', {
    unit: U, sec: 3, order: 2, page: 123, kind: 'game', title: '별자리 직선: 레이저 한 줄로 별 모두 잇기',
    scene: { icon: '✦', tag: '천문대 레이저 쇼', html: '천문대에서 레이저 한 줄로 별을 모두 이으려고 해요. 레이저 장치에는 손잡이가 두 개뿐이에요. 하나는 <b>기울기 a</b>, 하나는 <b>y절편 b</b>예요.', q: '손잡이를 이리저리 돌리지 않고, 별만 보고 한 번에 맞힐 수 있을까?' },
    concept: '<ul><li>y = ax + b에서 a는 <b>기울기</b>, b는 <b>y절편</b>이에요.</li><li>먼저 y축과 만나는 점 (0, b)를 찍고, 그 점에서 기울기에 맞게 오른쪽과 위아래로 움직인 점을 찍어 두 점을 이으면 그래프를 그릴 수 있어요.</li><li>a &gt; 0이면 오른쪽 위로, a &lt; 0이면 오른쪽 아래로 향해요.</li><li>서로 평행한 두 일차함수의 그래프는 <b>기울기가 같고 y절편이 달라요</b>.</li></ul>',
    notes: { ask: ['a와 b 중 무엇을 먼저 정하면 편한가요?', '별 두 개만 이어도 나머지 별이 자동으로 이어지는 까닭은 무엇일까요?', '안내선과 평행하게 하려면 무엇을 똑같이 해야 하나요?'], err: ['기울기 ' + fr(1, 2) + '을 x가 1 늘 때 y가 2 느는 것으로 봄', 'x절편을 y절편으로 읽음'], min: 12 },
    mount(el) {
      let i = 0, a = 1, b = 0, tries = 0, won = false, res = STAR.map(() => null), hint = false, raf = 0, sweep = 1, fired = false, prev = false, ghost = null;
      const svg = M.svg(600, 560, 'g5-night');
      svg.append(s('defs', null, s('radialGradient', { id: 'g5night', cx: .5, cy: .35, r: .85 }, s('stop', { offset: 0, 'stop-color': '#33477f' }), s('stop', { offset: 1, 'stop-color': '#0d1430' })), s('radialGradient', { id: 'g5halo' }, s('stop', { offset: 0, 'stop-color': '#ffe48a', 'stop-opacity': .9 }), s('stop', { offset: 1, 'stop-color': '#ffe48a', 'stop-opacity': 0 })), s('radialGradient', { id: 'g5star', cx: .4, cy: .35, r: .8 }, s('stop', { offset: 0, 'stop-color': '#fcfdff' }), s('stop', { offset: .55, 'stop-color': '#ffd75e' }), s('stop', { offset: 1, 'stop-color': '#d98a1c' }))), A3.scene('night', { w: 600, h: 560, ground: 528, seed: 6 }), s('rect', { x: 0, y: 0, width: 600, height: 560, fill: 'url(#g5night)', opacity: .72 }));
      for (let k = 0; k < 60; k++) svg.append(s('circle', { cx: (k * 97) % 600, cy: (k * 61 + k * k * 7) % 560, r: .8 + (k % 3) * .5, fill: '#fff', opacity: .25 + (k % 4) * .1, 'data-d3': 1 }));
      const pl = graph(svg, 20, 15, 560, 530, { xmin: -6, xmax: 6, ymin: -5.7, ymax: 5.7, grid: 1, label: 1, fs: 20 });
      const gu = s('g'), beam = s('g'), stars = s('g'); pl.layer.append(gu, beam); pl.top.append(stars);
      const eq = h('div', { class: 'g5-big' }), msg = h('div', { class: 'g5-msg' }), dots = h('div', { class: 'qdots', style: { justifyContent: 'flex-start' } });
      const sa = M.slider({ label: '기울기 a', min: -3, max: 3, step: .5, value: a, skip: 0, fmt: nH, onInput: (v) => { a = v; chg(); } }), sb = M.slider({ label: 'y절편 b', min: -5, max: 5, value: b, onInput: (v) => { b = v; chg(); } });
      const chg = () => { if (fired && !won) ghost = shot; fired = false; won = false; sweep = 1; cancelAnimationFrame(raf); draw(); };
      let shot = null, lit = new Set();
      const pts = () => STAR[i].xs.map((x) => [x, STAR[i].a * x + STAR[i].b]);
      const starP = (R, r) => { let d = ''; for (let k = 0; k < 10; k++) { const t = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r : R; d += (k ? 'L' : 'M') + (q * Math.cos(t)).toFixed(2) + ',' + (q * Math.sin(t)).toFixed(2); } return d + 'Z'; };
      function draw() {
        M.clear(gu); M.clear(beam); M.clear(stars); const L = STAR[i];
        if (L.par) { gu.append(pl.seg(L.par[0], L.par[1], '#8fd0ff', 4, { d: '10 8' })); }
        const x1 = -6 + 12 * sweep, vis = fired || prev; if (ghost && !won) beam.append(pl.seg(ghost[0], ghost[1], '#ff9a8d', 3, { o: .3, d: '3 9' })); if (vis) beam.append(pl.seg(a, b, won ? '#57e39a' : '#ff5a4d', 16, { x0: -6, x1, o: .22 }), pl.seg(a, b, won ? '#7bf0b2' : '#ff7a6b', 6, { x0: -6, x1 }), pl.seg(a, b, '#fff', 2, { x0: -6, x1, o: .85 })); if (vis && sweep < 1) [[26, .22], [14, .5], [6, 1]].forEach(([r, o]) => beam.append(s('circle', { cx: pl.X(x1), cy: pl.Y(a * x1 + b), r, fill: r > 6 ? '#ffb3a6' : '#fff', opacity: o, 'data-d3': 1 })));
        pts().forEach(([x, y], k) => { const on = fired && Math.abs(a * x + b - y) < 1e-9 && x <= x1; if (on && !lit.has(k)) { lit.add(k); A3.burst(svg, 20 + pl.X(x), 15 + pl.Y(y), { kind: 'spark', n: 9, spread: 52 }); } stars.append(s('circle', { cx: pl.X(x), cy: pl.Y(y), r: on ? 40 : 28, fill: 'url(#g5halo)', opacity: on ? 1 : .5, 'data-d3': 1, class: on ? 'g5-tw2' : '' }), s('path', { d: starP(16, 7), transform: 'translate(' + pl.X(x) + ',' + pl.Y(y) + ')', fill: 'url(#g5star)', stroke: '#fff6cf', 'stroke-width': 1.5 })); if (won || hint) stars.append(s('text', { x: pl.X(x) + (x > 4 ? -20 : 20), y: pl.Y(y) + (a > 0 ? 24 : -14), 'text-anchor': x > 4 ? 'end' : 'start', 'font-size': 18, 'font-weight': 800, fill: '#fff', text: '(' + mn(x) + ', ' + mn(y) + ')' })); });
        if (L.par) { const e = s('text', { x: 552, y: 520, 'text-anchor': 'end', 'font-size': 19, 'font-weight': 800, fill: '#bfe4ff', text: '안내선과 평행하게!' }); stars.append(e); }
        eq.innerHTML = '<small>' + (fired ? '쏜 레이저의 식' : '쏠 준비를 마친 식') + '</small>' + linH(a, b);
        M.clear(dots); STAR.forEach((_, k) => dots.append(h('button', { class: 'qd' + (k === i ? ' on' : '') + (res[k] ? ' ok' : ''), title: (k + 1) + '번째 별자리', onclick: () => load(k) }, k + 1)));
      }
      function fire() {
        if (won) return; tries++; fired = true; shot = [a, b]; ghost = null; lit = new Set(); cancelAnimationFrame(raf); if (A3.quiet()) { sweep = 1; draw(); end(); return; } sweep = 0; let p = performance.now();
        const f = (t) => { sweep = Math.min(1, sweep + Math.min(.1, (t - p) / 1000) * 1.7); p = t; draw(); if (sweep < 1) { if (svg.isConnected) raf = requestAnimationFrame(f); } else end(); }; raf = requestAnimationFrame(f);
      }
      function end() {
        const L = STAR[i], hit = pts().filter(([x, y]) => Math.abs(a * x + b - y) < 1e-9).length, all = hit === L.xs.length, good = a === L.a && b === L.b;
        if (good) { won = true; res[i] = res[i] || tries; M.cheer(tries === 1 ? '한 번에 성공!' : '별자리 완성!'); msg.className = 'g5-msg ok'; msg.innerHTML = '<b>' + tries + '번 만에 완성!</b> 별을 잇는 직선은 ' + linH(a, b) + iey(b) + '.' + (res.every(Boolean) ? '<br>별자리 8개를 모두 이었어요. 한 번에 맞힌 것은 <b>' + res.filter((r) => r === 1).length + '개</b>!' : ''); draw(); const m = pts()[Math.floor(pts().length / 2)]; A3.win(svg, 20 + pl.X(m[0]), 15 + pl.Y(m[1]), { r: 110 }); if (!A3.quiet()) { const sh = s('path', { d: 'M0,0 L-92,34', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'pointer-events': 'none' }); svg.append(sh); A3.tween(900, (t) => { at(sh, 640 - 520 * t, 30 + 190 * t); sh.setAttribute('opacity', Math.sin(Math.PI * t) * .9); }, 'inout', () => sh.remove()); } }
        else { M.cheer('조금 달라요', 'bad'); msg.className = 'g5-msg no'; msg.innerHTML = all && L.par ? '별은 지났지만 안내선과 평행하지 않아요. 기울기를 다시 보세요.' : '별 ' + L.xs.length + '개 중 <b>' + hit + '개</b>를 지났어요. ' + (a === L.a ? '기울기는 맞아요. 위아래로 옮겨 보세요.' : b === L.b ? 'y절편은 맞아요. 기울기를 바꿔 보세요.' : 'y절편과 기울기를 모두 다시 보세요.'); }
      }
      function load(k) { cancelAnimationFrame(raf); i = k; tries = 0; won = false; hint = false; fired = false; ghost = null; sweep = 1; a = STAR[k].a === 1 ? -1 : 1; b = 0; sa.set(a); sb.set(b); msg.className = 'g5-msg'; msg.innerHTML = STAR[k].par ? '하늘색 안내선과 <b>평행하고</b> 별을 지나는 레이저를 만들어요.' : '별 ' + STAR[k].xs.length + '개를 모두 지나는 레이저를 만들어요. 쏘기 전에는 선이 보이지 않으니 먼저 별을 읽어 보세요.'; draw(); }
      el.append(two(box(svg), h('div', { class: 'g5-col' }, dots, eq, sa.el, sb.el, h('div', { class: 'g5-ctl' }, M.btn('레이저 쏘기', fire, 'primary'), M.btn('미리 보기', (e) => { prev = !prev; e.currentTarget.textContent = prev ? '미리 보기 끄기' : '미리 보기'; draw(); }), M.btn('도움말', () => { hint = true; msg.className = 'g5-msg'; msg.innerHTML = '<b>도움말</b> ' + STAR[i].hint; draw(); }), M.btn('다음 별자리 ▶', () => load((i + 1) % STAR.length))), msg)));
      load(0); return () => cancelAnimationFrame(raf);
    },
  });

  /* ================= 6. 식을 구해서 예측하기 ================= */
  const PRED = [
    { n: '내려오는 드론', k: 'drone', t: '택배 드론이 일정한 빠르기로 내려와요. <b>2분</b> 뒤 높이는 <b>40 m</b>, <b>5분</b> 뒤 높이는 <b>25 m</b>였어요.', p: [[2, 40], [5, 25]], a: -5, b: 50, xm: 12, ym: 60, gx: 1, gy: 5, lx: 2, ly: 10, xu: '분', yu: 'm', sa: [-10, 10, 1], sb: [0, 60, 5], q: '드론은 출발하고 몇 분 뒤에 땅에 닿을까?', ax: 'x', px: 10, py: 0, sp: [6, 12, 1], how: 'y = 0을 넣으면 0 = −5x + 50, x = 10' },
    { n: '늘어나는 용수철', k: 'spring', t: '용수철에 <b>20 g</b>짜리 추를 달면 길이가 <b>14 cm</b>, <b>50 g</b>짜리 추를 달면 <b>20 cm</b>예요. 길이는 추의 무게에 따라 일정하게 늘어나요.', p: [[20, 14], [50, 20]], a: .2, b: 10, xm: 100, ym: 36, gx: 10, gy: 2, lx: 20, ly: 4, xu: 'g', yu: 'cm', sa: [-1, 1, .1], sb: [0, 20, 1], q: '80 g짜리 추를 달면 용수철의 길이는 몇 cm일까?', ax: 'y', px: 80, py: 26, sp: [20, 34, 1], how: 'x = 80을 넣으면 y = ' + fr(1, 5) + ' × 80 + 10 = 26' },
    { n: '산 위의 기온', k: 'mount', t: '높이가 <b>1 km</b> 높아질 때마다 기온이 <b>6 ℃씩</b> 일정하게 낮아져요. 높이가 <b>1 km</b>인 곳의 기온은 <b>12 ℃</b>예요.', p: [[1, 12]], a: -6, b: 18, xm: 5, ym: 24, y0: -12, gx: 1, gy: 2, lx: 1, ly: 6, xu: 'km', yu: '℃', sa: [-10, 10, 1], sb: [0, 24, 1], q: '높이가 4 km인 봉우리의 기온은 몇 ℃일까?', ax: 'y', px: 4, py: -6, sp: [-12, 8, 1], how: 'x = 4를 넣으면 y = −6 × 4 + 18 = −6' },
    { n: '충전하는 전기차', k: 'ev', t: '전기차를 충전하고 있어요. <b>10분</b> 뒤 충전량은 <b>45%</b>, <b>30분</b> 뒤 충전량은 <b>75%</b>예요. 충전량은 일정하게 늘어나요.', p: [[10, 45], [30, 75]], a: 1.5, b: 30, xm: 50, ym: 110, gx: 5, gy: 10, lx: 10, ly: 20, xu: '분', yu: '%', sa: [-3, 3, .5], sb: [0, 60, 5], q: '충전량이 90%가 되는 것은 몇 분 뒤일까?', ax: 'x', px: 40, py: 90, sp: [30, 48, 1], how: 'y = 90을 넣으면 90 = ' + fr(3, 2) + 'x + 30, x = 40' },
  ];
  M.reg('g2u5a6', {
    unit: U, sec: 4, order: 1, page: 128, kind: 'op', title: '두 번 재고 미래 맞히기: 드론, 용수철, 기온, 충전',
    scene: { icon: '⌖', tag: '관제실의 예측', html: '관제실 화면에는 딱 두 번 잰 기록만 남아 있어요. 그래도 관제사는 드론이 땅에 닿는 시각까지 정확히 말해요. 비결은 <b>식 하나</b>예요.', q: '기록 두 개로 어떻게 앞으로의 일을 알아낼까?' },
    concept: '<p>일차함수의 식을 구하는 방법</p><ul><li><b>기울기 a와 y절편 b</b>를 알 때: y = ax + b에 바로 넣어요.</li><li><b>기울기와 한 점</b>을 알 때: y = ax + b에 그 점의 좌표를 넣어 b를 구해요.</li><li><b>서로 다른 두 점</b>을 알 때: 두 점으로 기울기를 먼저 구하고, 한 점을 넣어 b를 구해요.</li></ul><p>활용할 때는 <b>변수 정하기 → 함수 구하기 → 답 구하기 → 확인하기</b> 순서로 풀어요.</p>',
    notes: { ask: ['기록이 하나뿐이라면 무엇을 더 알아야 할까요?', '구한 b는 드론 상황에서 무엇을 뜻하나요?', '이 식을 아무 때나 써도 될까요? 드론이 땅에 닿은 뒤에는요?'], err: ['두 점으로 기울기를 구할 때 x와 y의 빼는 순서를 서로 다르게 함', 'b를 구하지 않고 두 점 중 하나의 y좌표를 y절편으로 씀'], min: 20 },
    mount(el) {
      let k = 0, a, b, step, raf = 0, show = 0;
      const top = h('div', { class: 'g5-msg' }), svg = M.svg(1040, 400), three = h('div', { class: 'g5-three' });
      const load = (i) => { cancelAnimationFrame(raf); raf = 0; k = i; step = 0; show = 0; const S = PRED[k]; a = S.k === 'mount' ? 2 : S.a > 0 ? -S.sa[2] * 2 : S.sa[2] * 3; b = null; top.innerHTML = S.t; draw(); steps(); };
      function lineB() { const S = PRED[k]; return step === 0 ? S.p[0][1] - a * S.p[0][0] : b; }
      const guy = A3.PEOPLE.haneul({ h: 92, look: .6, shadow: false }), climber = A3.PEOPLE.jiu({ h: 52, look: .6, shadow: false }), gp = s('g'), BG = {}; let pl = null, bk = -1;
      /* 왼쪽 그림의 바탕 0~330 × 0~400: 상황마다 한 번만 그린다 */
      function scn(S) {
        const g = s('g');
        if (S.k === 'drone') g.append(A3.scene('city', { w: 330, h: 400, ground: 340, clouds: 2, seed: 2 }), s('ellipse', { cx: 165, cy: 366, rx: 72, ry: 12, fill: A3.mat.stone('#b9c6cf') }), s('ellipse', { cx: 165, cy: 366, rx: 60, ry: 9, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '9 7' }), A3.shadow(34, 380, 20), at(guy, 34, 380));
        else if (S.k === 'spring') g.append(A3.scene('room', { w: 330, h: 400, ground: 372, window: false, wall: '#dcedf8', floor: '#cfe0ea' }), s('rect', { x: 67, y: 20, width: 206, height: 14, rx: 5, fill: '#0d1e35', opacity: .14 }), s('rect', { x: 60, y: 8, width: 210, height: 18, rx: 5, fill: A3.mat.wood('#b98550'), filter: 'url(#jm-sh)' }), s('circle', { cx: 165, cy: 24, r: 6, fill: D.ball('#9aa7b2'), 'data-d3': 1 }));
        else if (S.k === 'mount') g.append(A3.scene('mount', { w: 330, h: 400, ground: 366, trees: 0, clouds: 2, seed: 7 }), s('path', { d: 'M10,372 L150,52 L215,200 L300,372 Z', fill: D.face('#86a873') }), s('path', { d: 'M150,52 L10,372 H40 Z', fill: '#fff', opacity: .22 }), s('path', { d: 'M150,52 L142,172 L112,262 L118,372 H78 Z', fill: '#2c4a3a', opacity: .12 }), s('path', { d: 'M150,52 L215,200 L300,372 H176 L186,300 L160,210 L168,130 Z', fill: '#2c4a3a', opacity: .42 }), s('path', { d: 'M150,52 L119,123 l14,-6 11,14 13,-15 14,16 9,-8 Z', fill: '#fff' }), s('path', { d: 'M150,52 L180,124 l-9,8 -14,-16 q-2,-30 -7,-64 Z', fill: '#9db6cc', opacity: .55 }), s('rect', { x: 0, y: 368, width: 330, height: 32, fill: A3.mat.grass() }), ...[[196, 384, .3], [226, 390, .36], [44, 392, .3]].map(([x, y, z]) => A3.tree(x, y, z, { kind: 'pine' })));
        else {
          g.append(A3.scene('city', { w: 330, h: 400, ground: 322, clouds: 2, seed: 9 }), s('rect', { x: 0, y: 326, width: 330, height: 74, fill: D.face('#a4afb8') }), s('path', { d: 'M78,392 L104,332 M330,392 L312,332', stroke: '#fff', 'stroke-width': 4, opacity: .8 }), A3.shadow(192, 358, 118), A3.shadow(44, 338, 32));
          g.append(D.box(14, 196, 50, 142, 13, '#3f73b7')); g.append(s('rect', { x: 21, y: 208, width: 36, height: 30, rx: 4, fill: '#17243a' }), s('path', { d: 'M42,211 l-10,14 h7 l-3,11 11,-15 h-7 Z', fill: '#ffe06a' }), s('path', { d: 'M64,270 q26,60 40,10', stroke: '#2c2c2c', 'stroke-width': 6, fill: 'none' }));
          g.append(s('path', { d: 'M92,336 q-8,-46 14,-52 l30,-6 q26,-42 62,-42 h34 q34,0 54,44 l18,8 q16,6 14,48 Z', fill: D.face('#e5533c') }), s('path', { d: 'M150,278 q20,-30 48,-30 h8 v30 Z M216,248 h16 q22,0 38,30 h-54 Z', fill: '#cfe8f7' }), s('path', { d: 'M110,292 H304', stroke: '#fff', 'stroke-width': 4, opacity: .4 })); [142, 262].forEach((x) => g.append(s('circle', { cx: x, cy: 336, r: 25, fill: '#2b2b2b', 'data-d3': 1 }), s('circle', { cx: x, cy: 336, r: 13, fill: 'url(#jm-ball-w)', 'data-d3': 1 })));
        }
        return g;
      }
      function pic(g, S, xv, yv) { /* 값에 따라 바뀌는 것만 */
        if (S.k === 'drone') {
          const y = 332 - Math.max(0, yv) * 4.9;
          g.append(s('ellipse', { cx: 172 + yv * .5, cy: 368, rx: 78 - yv * .7, ry: 11, fill: '#0d1e35', opacity: .34 - yv * .004 }));
          const d = s('g', { transform: 'translate(165,' + y + ')' });
          d.append(s('path', { d: 'M-70,-16 L70,-16', stroke: '#3d4650', 'stroke-width': 9, 'stroke-linecap': 'round' })); [-70, 70].forEach((x) => d.append(s('rect', { x: x - 6, y: -30, width: 12, height: 18, rx: 4, fill: D.cyl('#59646e') }), s('ellipse', { cx: x, cy: -32, rx: yv > 0 ? 36 : 34, ry: yv > 0 ? 6 : 3, fill: '#8d9aa5', opacity: yv > 0 ? .5 : .9 })));
          d.append(s('path', { d: 'M-34,-24 q34,-20 68,0 l-7,17 h-54 Z', fill: D.face('#e8edf1') }), s('circle', { cx: 0, cy: -16, r: 5, fill: '#e5484d' })); d.append(D.box(-24, -6, 44, 32, 11, '#c4925a')); d.append(s('rect', { x: -6, y: -6, width: 9, height: 32, fill: '#f0d9ae' })); g.append(d);
          guy.look(.6); if (yv > 0) guy.pose('stand').face('smile');
        } else if (S.k === 'spring') {
          const n = 14, y0 = 26; const L = Math.max(0, yv) * 8.6; let bk = '', ft = ''; for (let i = 0; i < n; i++) { const p = y0 + 12 + (L - 24) * i / n, q = y0 + 12 + (L - 24) * (i + .5) / n, r = y0 + 12 + (L - 24) * (i + 1) / n; ft += 'M137,' + p + ' Q165,' + (p + q) / 2 + ' 193,' + q + ' '; bk += 'M193,' + q + ' Q165,' + (q + r) / 2 + ' 137,' + r + ' '; }
          g.append(s('path', { d: bk, stroke: '#77828b', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }), s('path', { d: ft, stroke: '#aeb9c2', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }), s('path', { d: ft, stroke: '#fff', 'stroke-width': 1.8, fill: 'none', opacity: .8 }), ln(165, y0, 165, y0 + 12, '#77828b', 4), ln(165, y0 + L - 12, 165, y0 + L, '#77828b', 4));
          const w = 26 + xv * .28, hh = 22 + xv * .32; g.append(s('rect', { x: 165 - w, y: y0 + L, width: 2 * w, height: hh, rx: 7, fill: D.cyl('#c98a2b'), filter: 'url(#jm-sh)' }), T(165, y0 + L + hh / 2 + 7, M.num(xv, 0) + ' g', { sz: 19, c: '#fff' }));
          g.append(ln(64, y0, 64, y0 + L, C.b, 3), ln(56, y0, 72, y0, C.b, 3), ln(56, y0 + L, 72, y0 + L, C.b, 3), TH(64, y0 + L + 26, M.num(yv, 1) + ' cm', { sz: 20, c: C.b }));
        } else if (S.k === 'mount') {
          const y = 372 - xv * 80, px = 10 + (372 - y) * .4375; climber.pose(raf ? 'walk' : 'stand', xv * 16); g.append(at(climber, px, y + 1), TH(px + 24, y - 14, M.num(xv, 1) + ' km', { sz: 19, a: 'start', c: C.a }));
          const ty = (t) => 300 - (t + 12) * 6.4; g.append(s('rect', { x: 278, y: 58, width: 26, height: 262, rx: 13, fill: '#fff', stroke: '#688197', 'stroke-width': 2, filter: 'url(#jm-sh)' }), s('circle', { cx: 291, cy: 316, r: 20, fill: D.ball('#e0392e'), stroke: '#688197', 'stroke-width': 2, 'data-d3': 1 }), s('rect', { x: 285, y: ty(yv), width: 12, height: 312 - ty(yv), rx: 6, fill: D.cyl('#e0392e') })); [-12, 0, 12, 24].forEach((t) => g.append(ln(270, ty(t), 278, ty(t), '#3b5062', 2), TH(266, ty(t) + 6, mn(t), { a: 'end', sz: 16, c: C.sub })));
        } else {
          g.append(s('rect', { x: 60, y: 84, width: 210, height: 66, rx: 14, fill: D.face('#59646c'), filter: 'url(#jm-sh)' }), s('rect', { x: 270, y: 104, width: 12, height: 26, rx: 4, fill: '#59646c' }), s('rect', { x: 70, y: 94, width: 190, height: 46, rx: 8, fill: '#22282d' }), s('rect', { x: 72, y: 96, width: Math.max(4, 186 * yv / 100), height: 42, rx: 7, fill: D.face('#43b56c') }), s('rect', { x: 76, y: 99, width: 178, height: 9, rx: 4.5, fill: '#fff', opacity: .3 }), T(165, 126, M.num(yv, 0) + '%', { sz: 25, c: '#fff' }), TH(165, 72, M.num(xv, 0) + '분 뒤', { sz: 20, c: C.ink }));
        }
      }
      /* 맞힌 순간: 드론이 닿고, 눈이 날리고, 배터리가 빛난다 */
      function yay() { const S = PRED[k]; A3.win(svg, 410 + pl.X(S.px), 16 + pl.Y(S.py), { r: 80 }); if (S.k === 'drone') { guy.pose('cheer').face('happy').look(0); A3.burst(svg, 165, 362, { kind: 'dust', n: 10, spread: 80 }); } else if (S.k === 'mount') { climber.pose('cheer').face('happy'); A3.burst(svg, 150, 40, { kind: 'snow', n: 14, spread: 90 }); } else A3.burst(svg, 165, S.k === 'ev' ? 116 : 270, { kind: 'star', n: 12, spread: 90 }); }
      function draw() {
        const S = PRED[k], bb = lineB(); let xv = S.p[0][0], yv = S.p[0][1]; if (step >= 3) { xv = show; yv = S.a * xv + S.b; }
        if (bk !== k) {
        bk = k; M.clear(svg); climber.face('smile'); svg.append(s('rect', { x: 0, y: 0, width: 1040, height: 400, fill: '#fdfdfd' }), BG[k] || (BG[k] = scn(S)), gp);
        pl = graph(svg, 410, 16, 610, 344, { xmin: 0, xmax: S.xm, ymin: S.y0 || 0, ymax: S.ym, grid: 1e9, label: 1e9 }); pl.g.querySelectorAll('.axl,.tick').forEach((t) => t.remove());
        for (let x = S.gx; x < S.xm; x += S.gx) pl.g.insertBefore(s('line', { x1: pl.X(x), x2: pl.X(x), y1: 0, y2: 344, class: Math.abs(x / S.lx - Math.round(x / S.lx)) < 1e-6 ? 'gl gl5' : 'gl' }), pl.g.firstChild); for (let y = Math.ceil((S.y0 || 0) / S.gy) * S.gy; y < S.ym; y += S.gy) if (y) pl.g.insertBefore(s('line', { x1: 0, x2: 610, y1: pl.Y(y), y2: pl.Y(y), class: Math.abs(y / S.ly - Math.round(y / S.ly)) < 1e-6 ? 'gl gl5' : 'gl' }), pl.g.firstChild);
        for (let x = S.lx; x < S.xm; x += S.lx) pl.g.append(TH(pl.X(x), pl.Y(0) + 23, x, { sz: 19, w: 700, c: '#16304e' })); for (let y = S.y0 || 0; y < S.ym; y += S.ly) pl.g.append(TH(-7, pl.Y(y) + 7, mn(y), { sz: 19, w: 700, c: '#16304e', a: 'end' }));
        pl.g.append(TH(14, 20, 'y (' + S.yu + ')', { sz: 20, a: 'start', c: '#1d3a5c' }), TH(604, pl.Y(0) - 13, 'x (' + S.xu + ')', { sz: 20, a: 'end', c: '#1d3a5c' }));
        }
        M.clear(gp); M.clear(pl.layer); M.clear(pl.top); pic(gp, S, xv, yv);
        pl.layer.append(pl.seg(a, bb, step >= 2 ? C.g : C.a, 6));
        S.p.forEach(([x, y], i) => { pl.top.append(pl.dot(x, y, C.b, 11), TH(pl.X(x) + 16, pl.Y(y) + (S.a > 0 ? 26 : -12), '(' + x + ', ' + y + ')', { sz: 19, a: 'start', c: C.b })); });
        if (step >= 1 && b != null) pl.top.append(pl.dot(0, b, C.gold, 9));
        if (step >= 3) { const X = pl.X(xv), Y = pl.Y(yv); pl.layer.append(ln(X, pl.Y(0), X, Y, C.p, 3, { d: '5 6' }), ln(0, Y, X, Y, C.p, 3, { d: '5 6' })); pl.top.append(pl.dot(xv, yv, C.p, 12)); if (show === S.px) pl.top.append(TH(X + 16, Y + (S.a > 0 ? 28 : S.py === 0 ? -46 : -18), '(' + mn(S.px) + ', ' + mn(S.py) + ')', { sz: 21, a: 'start', c: C.p })); }
      }
      function steps() {
        const S = PRED[k]; M.clear(three); const cards = [0, 1, 2].map((i) => h('div', { class: 'g5-step' + (step < i ? ' lock' : '') + (step > i ? ' done' : '') })); const [c0, c1, c2] = cards, one = S.p.length === 1, [x1, y1] = S.p[0];
        const nudge = (t) => M.cheer(t, 'bad');
        c0.append(h('h4', null, h('i', null, 1), '기울기 구하기'));
        if (step === 0) { const sl = M.slider({ label: '기울기', min: S.sa[0], max: S.sa[1], step: S.sa[2], value: a, fmt: nH, skip: 0, onInput: (v) => { a = Math.round(v * 10) / 10; draw(); } }); c0.append(h('p', null, one ? '1 km 올라갈 때 기온은 얼마나 변하나요?' : '직선이 두 점을 모두 지나도록 기울기를 맞춰요.'), sl.el, h('div', { class: 'g5-ctl' }, M.btn('확인', () => { if (Math.abs(a - S.a) < 1e-9) { step = 1; b = Math.round(S.sb[1] / 3 / S.sb[2]) * S.sb[2]; M.cheer('기울기 성공!'); draw(); steps(); } else nudge(one ? '낮아지면 음수예요' : '두 번째 점을 지나지 않아요'); }, 'primary sm'))); }
        else c0.append(h('p', { html: one ? 'x가 1 늘 때 y가 6 줄어요. 기울기는 <b>−6</b>' : '(기울기) = ' + fr(S.p[1][1] + ' − ' + y1, S.p[1][0] + ' − ' + x1) + ' = ' + (nH(S.a) === fr(1, 1) ? '' : '<b>' + nH(S.a) + '</b>') }));
        c1.append(h('h4', null, h('i', null, 2), 'y절편 구하기'));
        if (step === 1) { const sl = M.slider({ label: 'b', min: S.sb[0], max: S.sb[1], step: S.sb[2], value: b, onInput: (v) => { b = v; draw(); } }); c1.append(h('p', { html: linH(S.a, 0) + ' + b에 (' + x1 + ', ' + y1 + ')' + eul(y1) + ' 넣으면<br><b>' + y1 + ' = ' + (nH(S.a).startsWith('−') ? '(' + nH(S.a) + ')' : nH(S.a)) + ' × ' + x1 + ' + b</b>' }), sl.el, h('div', { class: 'g5-ctl' }, M.btn('확인', () => { if (b === S.b) { step = 2; M.cheer('식 완성!'); draw(); steps(); } else nudge('식에 넣어 다시 계산해요'); }, 'primary sm'))); }
        else if (step > 1) c1.append(h('p', { html: y1 + ' = ' + M.num(S.a * x1) + ' + b, b = <b>' + S.b + '</b>' }), h('p', { style: { fontSize: '1.3rem', fontWeight: 800 }, html: linH(S.a, S.b) })); else c1.append(h('p', null, '한 점의 좌표를 식에 넣어 b를 구해요.'));
        c2.append(h('h4', null, h('i', null, 3), '예측하고 확인하기'), h('p', { html: S.q }));
        if (step === 2) { const sl = M.slider({ label: '내 예측', min: S.sp[0], max: S.sp[1], step: S.sp[2], value: S.sp[0], fmt: (v) => mn(v) + ' ' + (S.ax === 'x' ? S.xu : S.yu), onInput: () => {} }); c2.append(sl.el, h('div', { class: 'g5-ctl' }, M.btn('▶ 실제로 확인', () => { const g = sl.get(), t = S.ax === 'x' ? S.px : S.py; step = 3; steps(); const m = three.lastChild; run(() => { if (g === t) yay(); M.cheer(g === t ? '예측 적중!' : '식으로 다시 계산해요', g === t ? 'good' : 'bad'); m.append(h('p', { html: '예측 ' + mn(g) + ', 실제 <b>' + mn(t) + ' ' + (S.ax === 'x' ? S.xu : S.yu) + '</b><br>' + S.how }), h('div', { class: 'g5-ctl' }, g === t ? null : M.btn('다시 예측', () => { step = 2; draw(); steps(); }, 'sm'), M.btn('다음 상황 ▶', () => { seg(k = (k + 1) % PRED.length); load(k); }, 'primary sm'))); }); }, 'primary sm'))); }
        three.append(...cards);
      }
      function run(done) { const S = PRED[k]; show = 0; cancelAnimationFrame(raf); raf = 0; if (A3.quiet()) { show = S.px; draw(); done(); return; } let p = performance.now(); const f = (t) => { show = Math.min(S.px, show + Math.min(.1, (t - p) / 1000) * S.px / 2.6); p = t; if (show >= S.px) raf = 0; draw(); if (show < S.px) { if (svg.isConnected) raf = requestAnimationFrame(f); } else done(); }; raf = requestAnimationFrame(f); }
      const tabs = h('div', { class: 'g5-tabs' }), seg = (v) => M.clear(tabs).append(M.seg(PRED.map((x, i) => ({ label: x.n, value: i })), v, load));
      seg(0); el.append(tabs, top, h('div', { style: { height: '12px' } }), box(svg), three); load(0);
      return () => cancelAnimationFrame(raf);
    },
  });

  /* ================= 7. 일차방정식의 해를 점으로 ================= */
  const EQS = [
    { n: '2x − y + 1 = 0', A: 2, B: -1, K: 1, st: ['2x − y + 1 = 0', '−y = −2x − 1', 'y = 2x + 1'], end: '일차함수 y = 2x + 1의 그래프와 같은 직선이에요.' },
    { n: 'x + 2y − 4 = 0', A: 1, B: 2, K: -4, st: ['x + 2y − 4 = 0', '2y = −x + 4', 'y = −' + fr(1, 2) + 'x + 2'], end: '일차함수 y = −' + fr(1, 2) + 'x + 2의 그래프와 같은 직선이에요.' },
    { n: 'x − 2 = 0', A: 1, B: 0, K: -2, st: ['x − 2 = 0', 'x + 0 × y − 2 = 0', 'x = 2'], end: 'y가 어떤 값이어도 x는 항상 2예요. 점 (2, 0)을 지나고 <b>y축에 평행한</b> 직선이에요. x의 값 하나에 y의 값이 하나로 정해지지 않으니 함수는 아니에요.' },
    { n: 'y + 3 = 0', A: 0, B: 1, K: 3, st: ['y + 3 = 0', '0 × x + y + 3 = 0', 'y = −3'], end: 'x가 어떤 값이어도 y는 항상 −3이에요. 점 (0, −3)을 지나고 <b>x축에 평행한</b> 직선이에요.' },
  ];
  M.reg('g2u5a7', {
    unit: U, sec: 5, order: 1, page: 134, kind: 'op', title: '전광판 불 켜기: 방정식의 해가 직선이 될 때',
    scene: { icon: '⋰', tag: '운동장 전광판', html: '전광판의 전구는 좌표 (x, y)마다 하나씩 있어요. 방정식에 좌표를 넣어 <b>참이 되는 전구만</b> 불이 켜져요. 전구를 더 촘촘하게 박을수록 무늬가 또렷해진대요.', q: '참이 되는 점을 끝없이 많이 켜면 어떤 모양이 나타날까?' },
    concept: '<ul><li>미지수가 2개인 일차방정식 ax + by + c = 0의 해 (x, y)를 좌표평면 위에 모두 나타내면 <b>직선</b>이 돼요.</li><li>a ≠ 0, b ≠ 0이면 y를 x의 식으로 고친 일차함수 <b>y = −' + fr('a', 'b') + 'x − ' + fr('c', 'b') + '</b>의 그래프와 같아요.</li><li><b>x = p</b>(p ≠ 0)의 그래프는 점 (p, 0)을 지나고 <b>y축에 평행한</b> 직선이에요.</li><li><b>y = q</b>(q ≠ 0)의 그래프는 점 (0, q)를 지나고 <b>x축에 평행한</b> 직선이에요.</li></ul>',
    notes: { ask: ['켜진 전구와 꺼진 전구의 좌표를 식에 넣어 비교해 보세요.', '정수가 아닌 해는 어디에 있을까요?', 'x − 2 = 0에는 y가 없는데 어떻게 점을 찍을 수 있을까요?'], err: ['x = 2의 그래프를 x축에 평행한 직선으로 그림', 'y를 x의 식으로 고칠 때 이항한 항의 부호를 바꾸지 않음'], min: 15 },
    mount(el) {
      let k = 0, on = new Set(), dens = 1, shown = 0, raf = 0, last = null;
      const svg = M.svg(600, 600, 'g5-night'), side = h('div', { class: 'g5-col' });
      svg.append(s('rect', { x: 0, y: 0, width: 600, height: 600, rx: 18, fill: A3.mat.metal('#6f8296') }), s('path', { d: 'M12,5 H588 M5,12 V588', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .5 }), s('path', { d: 'M12,596 H588 M596,12 V588', stroke: '#0d1e35', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .35 }), s('rect', { x: 15, y: 15, width: 570, height: 570, rx: 14, fill: '#111a29' }), s('path', { d: 'M18,582 V30 Q18,18 30,18 H582', stroke: '#000', 'stroke-width': 8, fill: 'none', opacity: .55 }), s('path', { d: 'M30,584 H572 Q584,584 584,572 V30', stroke: '#9fb4c8', 'stroke-width': 2, fill: 'none', opacity: .5 }), s('path', { d: 'M40,20 H250 L60,330 H20 V40 Z', fill: '#fff', opacity: .035 }));
      const pl = graph(svg, 24, 24, 552, 552, { xmin: -6.6, xmax: 6.6, ymin: -6.6, ymax: 6.6, grid: 99, label: 99 }); pl.g.querySelectorAll('.tick').forEach((t) => t.remove());
      const E = () => EQS[k], val = (x, y) => E().A * x + E().B * y + E().K;
      const cells = new Map(), bulbs = s('g'), line = s('g'), flash = s('g', { 'pointer-events': 'none' }), labs = s('g', { 'pointer-events': 'none' }); pl.layer.append(bulbs, line); pl.top.append(labs, flash);
      svg.append(s('defs', null, s('radialGradient', { id: 'g5off', cx: .36, cy: .3, r: .8 }, s('stop', { offset: 0, 'stop-color': '#78838e' }), s('stop', { offset: 1, 'stop-color': '#24354b' })), s('radialGradient', { id: 'g5on', cx: .42, cy: .38, r: .7 }, s('stop', { offset: 0, 'stop-color': '#f6fbfe' }), s('stop', { offset: .55, 'stop-color': '#ffc93c' }), s('stop', { offset: 1, 'stop-color': '#e8861a' }))));
      for (let y = 6; y >= -6; y--) for (let x = -6; x <= 6; x++) { const c = s('circle', { cx: pl.X(x), cy: pl.Y(y), r: 10, fill: 'url(#g5off)', 'data-d3': 1 }); const hit = s('rect', { x: pl.X(x) - 20, y: pl.Y(y) - 20, width: 40, height: 40, fill: 'transparent', class: 'g5-led', onclick: () => tap(x, y) }); bulbs.append(c, hit); cells.set(x + ',' + y, c); }
      [-6, -4, -2, 2, 4, 6].forEach((v) => labs.append(s('text', { x: pl.X(v), y: pl.Y(0) + 27, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#d7e4ec', text: mn(v) }), s('text', { x: pl.X(0) - 22, y: pl.Y(v) + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#d7e4ec', text: mn(v) })));
      const calc = h('div', { class: 'g5-big' }), msg = h('div', { class: 'g5-msg' }), form = h('div', { class: 'g5-rows' }), dseg = h('div'), nbtn = h('div', { class: 'g5-ctl' });
      const sols = () => { const r = []; for (const key of cells.keys()) { const [x, y] = key.split(',').map(Number); if (val(x, y) === 0) r.push(key); } return r.sort((p, q) => (p.split(',')[0] - q.split(',')[0]) || (p.split(',')[1] - q.split(',')[1])); };
      const sub = (x, y) => { const e = E(), pr = []; const P = (v) => (v < 0 ? '(' + mn(v) + ')' : v); if (e.A) pr.push((Math.abs(e.A) === 1 ? '' : Math.abs(e.A) + ' × ') + P(x)); let t = pr[0] != null ? String(pr[0]) : ''; if (e.B) { const m = (Math.abs(e.B) === 1 ? '' : Math.abs(e.B) + ' × ') + P(y); t += t ? (e.B < 0 ? ' − ' : ' + ') + m : m; } return t + (e.K < 0 ? ' − ' + -e.K : ' + ' + e.K) + ' = ' + mn(val(x, y)); };
      function tap(x, y) { const key = x + ',' + y, good = val(x, y) === 0; last = [x, y]; calc.innerHTML = '<small>점 (' + mn(x) + ', ' + mn(y) + ')' + eul(y) + ' 넣으면</small><span style="color:' + (good ? C.g : C.red) + ';font-size:.86em">' + sub(x, y) + '</span>'; M.clear(flash); if (good) { on.add(key); } else flash.append(s('path', { class: 'g5-no', d: 'M' + (pl.X(x) - 12) + ',' + (pl.Y(y) - 12) + ' l24,24 m0,-24 l-24,24', stroke: '#ff6b57', 'stroke-width': 6, 'stroke-linecap': 'round' })); paint(); tell(good); }
      function paint() { let n = 0; cells.forEach((c, key) => { const o = on.has(key); if (o && c.getAttribute('r') !== '13') A3.pop(c, { delay: n++ * 60 }); c.setAttribute('fill', o ? 'url(#g5on)' : 'url(#g5off)'); c.setAttribute('r', o ? 13 : 10); if (o) c.setAttribute('filter', 'url(#g5glow)'); else c.removeAttribute('filter'); }); }
      svg.append(s('defs', null, s('filter', { id: 'g5glow', x: '-120%', y: '-120%', width: '340%', height: '340%' }, s('feDropShadow', { dx: 0, dy: 0, stdDeviation: 5, 'flood-color': '#ffb52e', 'flood-opacity': .95 }))));
      function fine() { /* 촘촘한 점 */
        M.clear(line); if (dens === 1) return; const e = E(), P = e.B ? (t) => [t, (-e.A * t - e.K) / e.B] : (t) => [-e.K / e.A, t];
        if (dens === 0) { const [x0, y0] = P(-7), [x1, y1] = P(7); line.append(ln(pl.X(x0), pl.Y(y0), pl.X(x1), pl.Y(y1), '#ffb52e', 18, { o: .3 }), ln(pl.X(x0), pl.Y(y0), pl.X(x1), pl.Y(y1), '#ffd45e', 8), ln(pl.X(x0), pl.Y(y0), pl.X(x1), pl.Y(y1), '#f6fbfe', 2.5)); if (!A3.quiet()) { const ls = [...line.children]; ls.forEach((e) => { e.setAttribute('pathLength', 1); e.setAttribute('stroke-dasharray', '1 1'); e.setAttribute('stroke-dashoffset', 1); }); A3.tween(800, (t) => ls.forEach((e) => e.setAttribute('stroke-dashoffset', 1 - t)), 'inout', () => { ls.forEach((e) => { e.removeAttribute('stroke-dasharray'); e.removeAttribute('stroke-dashoffset'); }); if (line.isConnected && ls[0].isConnected) A3.win(svg, 300, 300, { r: 120 }); }); } return; }
        const r = dens >= .5 ? 9 : dens >= .25 ? 7 : 5; let n = 0; for (let t = -6.5; t <= 6.5 + 1e-9; t += dens) { const [x, y] = P(Math.round(t / dens) * dens); if (Math.abs(y) <= 6.5 && Math.abs(x) <= 6.5) { line.append(s('circle', { cx: pl.X(x), cy: pl.Y(y), r, fill: 'url(#g5on)', 'data-d3': 1 })); n++; } }
      }
      function tell(good) { const all = sols(), n = all.filter((q) => on.has(q)).length; const full = n === all.length; msg.className = 'g5-msg' + (good === false ? ' no' : full || dens === 0 ? ' ok' : ''); if (dens === 0) msg.innerHTML = '해를 모두 켜면 <b>직선</b>이에요. ' + E().end; else if (dens < 1) msg.innerHTML = 'x, y가 정수가 아니어도 참이 되는 점이 사이사이에 있어요. 점이 촘촘해질수록 무엇에 가까워지나요?'; else msg.innerHTML = good === false ? '값이 0이 아니라서 불이 켜지지 않아요. 켜진 전구 ' + n + ' / ' + all.length + '개' : full ? '<b>보이는 정수 해를 모두 켰어요!</b> 이제 전구를 더 촘촘하게 박아 보세요.' : '전구를 눌러 방정식이 참이 되는 점을 찾아요. 켜진 전구 <b>' + n + '</b> / ' + all.length + '개'; if (full && good && n && dens === 1) { M.cheer('정수 해 완성!'); A3.win(svg, 300, 300, { r: 130 }); } }
      const setD = (d) => { dens = d; if (d < 1) sols().forEach((q) => on.add(q)); paint(); fine(); tell(); drawD(); };
      const drawD = () => M.clear(dseg).append(M.seg([{ label: '정수만', value: 1 }, { label: fr(1, 2), value: .5 }, { label: fr(1, 4), value: .25 }, { label: '0.1', value: .1 }, { label: '수 전체', value: 0 }], dens, setD));
      function drawF() { M.clear(form); E().st.forEach((t, i) => { if (i <= shown) form.append(h('div', null, h('span', null, ['방정식', E().B && E().A ? '이항하기' : '숨은 0 쓰기', E().A && E().B ? 'y를 x의 식으로' : '정리'][i]), h('b', { html: '<span class="g5-eq">' + t + '</span>' }))); }); M.clear(nbtn).append(M.btn('정수 해 모두 켜기', () => { on = new Set(sols()); paint(); tell(true); }), shown < 2 ? M.btn('식 정리하기 ▶', () => { shown++; drawF(); }, 'primary') : null); }
      const load = (i) => { k = i; on = new Set(); shown = 0; dens = 1; last = null; M.clear(flash); calc.innerHTML = '<small>이번 방정식</small>' + E().n; paint(); fine(); drawD(); drawF(); tell(); };
      el.append(h('div', { class: 'g5-tabs' }, M.seg(EQS.map((e, i) => ({ label: e.n, value: i })), 0, load)), two(box(svg), side)); side.append(calc, h('div', { class: 'ptitle', style: { margin: 0 } }, '전구 간격'), dseg, msg, form, nbtn); load(0);
    },
  });

  /* ================= 8. 두 직선의 교점 ================= */
  M.reg('g2u5a8', {
    unit: U, sec: 6, order: 1, page: 139, kind: 'op', title: '두 사람이 만나는 때: 교점과 연립방정식',
    scene: { icon: '✕', tag: '산책로 앞뒤 출발', html: '민서와 도윤이가 같은 산책로를 같은 방향으로 걸어요. 출발하는 자리도, 걷는 빠르기도 서로 달라요. 두 사람의 위치를 그래프로 그리면 직선 두 개가 생겨요.', q: '두 직선이 만나는 점은 산책로에서 어떤 순간일까? 영영 만나지 못할 때 그래프는 어떤 모양일까?' },
    concept: '<p>미지수가 2개인 두 일차방정식으로 이루어진 <b>연립방정식의 해</b>는 두 일차방정식의 그래프, 곧 두 일차함수의 그래프의 <b>교점의 좌표</b>와 같아요.</p><ul><li>기울기가 다르다 → 한 점에서 만난다 → 해가 <b>1개</b></li><li>기울기는 같고 y절편은 다르다 → 평행하다 → 해가 <b>없다</b></li><li>기울기도 같고 y절편도 같다 → 일치한다 → 해가 <b>무수히 많다</b></li></ul>',
    notes: { ask: ['교점의 x좌표와 y좌표는 산책로에서 각각 무엇을 뜻하나요?', '빠르기가 같은 두 사람이 만날 수 있는 경우가 있을까요?', '시간이 음수인 곳에서 만난다는 결과는 어떻게 해석할까요?'], err: ['평행한 경우와 일치하는 경우를 모두 "해가 없다"로 답함', '교점의 x좌표만 구하고 y좌표를 빠뜨림'], min: 15 },
    mount(el) {
      let a1 = 2, b1 = 0, a2 = 1, b2 = 6, x = 0, raf = 0; const seen = { one: null, par: null, same: null };
      const svg = M.svg(740, 560), side = h('div', { class: 'g5-col' });
      const RX = (m) => 40 + m * 25.5; const road = s('g'), men = s('g'); svg.append(s('rect', { x: 0, y: 0, width: 740, height: 560, fill: '#fdfdfd' }), A3.scene('field', { w: 740, h: 152, ground: 46, trees: 0, clouds: 2, seed: 3 }), road, men);
      [24, 128, 232, 352, 470, 590, 712].forEach((tx, i) => road.append(A3.tree(tx, 57, .3 + (i % 3) * .04, { kind: i % 3 === 1 ? 'pine' : '' })));
      road.append(s('rect', { x: 0, y: 58, width: 740, height: 84, fill: D.face('#b4c1cb') }), s('rect', { x: 0, y: 58, width: 740, height: 4, fill: '#33424e', opacity: .22 }), s('rect', { x: 0, y: 139, width: 740, height: 4, fill: '#fff', opacity: .7 }), s('rect', { x: 0, y: 142, width: 740, height: 10, fill: A3.mat.grass() }), ln(0, 86, 740, 86, '#fff', 2.5, { d: '14 12' })); for (let m = 0; m <= 26; m += 2) road.append(ln(RX(m), 131, RX(m), 142, '#33424e', 2), m % 4 ? s('g') : T(RX(m), 172, m, { sz: 20.5, w: 700, c: '#16304e' }));
      road.append(T(734, 172, '(m)', { sz: 19, a: 'end', c: '#16304e' }));
      const pl = graph(svg, 62, 190, 660, 352, { xmin: -4, xmax: 11, ymin: -3, ymax: 27, grid: 1, label: 99 }); pl.g.querySelectorAll('.gl').forEach((l) => { if (l.getAttribute('x1') === '0' && l.getAttribute('x2') !== '0') l.remove(); }); pl.g.querySelectorAll('.axl').forEach((t) => t.remove());
      for (let y = -2; y <= 26; y += 2) if (y) pl.g.insertBefore(s('line', { x1: 0, x2: 660, y1: pl.Y(y), y2: pl.Y(y), class: y % 4 ? 'gl' : 'gl gl5' }), pl.g.firstChild); for (let y = 4; y <= 24; y += 4) pl.g.append(TH(pl.X(0) - 8, pl.Y(y) + 7, y, { sz: 21, w: 700, a: 'end', c: '#16304e' })); for (let v = -4; v <= 10; v += 2) if (v && v > -4) pl.g.append(TH(pl.X(v), pl.Y(0) + 24, mn(v), { sz: 21, w: 700, c: '#16304e' }));
      pl.g.append(TH(pl.X(0) + 14, 18, 'y (m)', { sz: 20, a: 'start', c: '#1d3a5c' }), TH(654, pl.Y(0) - 13, 'x (초)', { sz: 20, a: 'end', c: '#1d3a5c' }));
      /* 두 사람: 한 번 만들고 자리와 걸음만 바꾼다. 앞줄 민서, 뒷줄 도윤 */
      const walker = (P, c, t, y) => { const p = P({ h: 56, look: .7, shadow: false }), n = TH(0, y - 16, t, { sz: 17, c, a: 'start' }), sh = A3.shadow(0, 0, 15), g = s('g', null, at(s('g', null, sh, p), 0, y)); men.append(g, n); return (m, d) => { at(g, RX(m), 0); const l = m > 22.5; n.setAttribute('x', RX(m) + (l ? -19 : 19)); n.setAttribute('text-anchor', l ? 'end' : 'start'); p.pose(raf ? 'walk' : met ? 'wave' : 'stand', x * 9 + d).face(met ? 'happy' : 'smile'); }; };
      let met = false; const goB = walker(A3.PEOPLE.doyun, C.b, '도윤', 80), goA = walker(A3.PEOPLE.jiu, C.a, '민서', 138);
      const hello = (p, q) => { const xi = (b2 - b1) / (a1 - a2); if (!Number.isFinite(xi) || xi <= 0 || !(p < xi && q >= xi)) return; const y = a1 * xi + b1; A3.burst(svg, RX(y), 84, { kind: 'star', n: 10, spread: 70 }); A3.win(svg, 62 + pl.X(xi), 190 + pl.Y(y), { r: 70 }); };
      const v1 = h('div', { class: 'g5-big' }), msg = h('div', { class: 'g5-msg' }), tb = h('div', { class: 'g5-tw' });
      const mk = (label, get, set, min, max, step, u) => M.slider({ label, min, max, step, value: get, fmt: (v) => M.num(v) + ' ' + u, onInput: (v) => { set(v); draw(); } });
      const sl = [mk('<span style="color:' + C.a + '">민서 빠르기</span>', a1, (v) => (a1 = v), .5, 2, .5, 'm/초'), mk('<span style="color:' + C.a + '">민서 출발</span>', b1, (v) => (b1 = v), 0, 10, 1, 'm'), mk('<span style="color:' + C.b + '">도윤 빠르기</span>', a2, (v) => (a2 = v), .5, 2, .5, 'm/초'), mk('<span style="color:' + C.b + '">도윤 출발</span>', b2, (v) => (b2 = v), 0, 10, 1, 'm')];
      const sx = M.slider({ label: '시간 x', min: 0, max: 8, step: .1, value: 0, fmt: (v) => M.num(v, 1) + '초', onInput: (v) => { cancelAnimationFrame(raf); raf = 0; x = v; draw(); } });
      const set = (p) => { cancelAnimationFrame(raf); raf = 0; met = false; [a1, b1, a2, b2] = p; p.forEach((v, i) => sl[i].set(v)); x = 0; sx.set(0); draw(); };
      const go = () => { cancelAnimationFrame(raf); x = 0; met = false; if (A3.quiet()) { raf = 0; x = 8; sx.set(8); draw(); return; } let p = performance.now(); const f = (t) => { const d = Math.min(.1, (t - p) / 1000) * 1.5; p = t; const x0 = x; x = Math.min(8, x + d); sx.set(Math.round(x * 10) / 10); if (!svg.isConnected) return; if (x < 8) raf = requestAnimationFrame(f); else { raf = 0; met = a1 === a2 && b1 === b2; } draw(); hello(x0, x); }; raf = requestAnimationFrame(f); };
      const three = (kind) => ({ one: ['한 점에서 만난다', '1개'], par: ['평행하다', '없다'], same: ['일치한다', '무수히 많다'] })[kind];
      function draw() {
        M.clear(pl.layer); M.clear(pl.top); const y1 = a1 * x + b1, y2 = a2 * x + b2;
        if (Math.abs(y1 - y2) < .051) met = true; else if (!raf) met = false; goB(y2, 1); goA(y1, 0);
        const same = a1 === a2 && b1 === b2, parl = a1 === a2 && !same, kind = same ? 'same' : parl ? 'par' : 'one';
        pl.layer.append(pl.seg(a2, b2, C.b, same ? 11 : 5, { x0: -4, x1: 0, o: .35 }), pl.seg(a1, b1, C.a, 5, { x0: -4, x1: 0, o: .35 }), pl.seg(a2, b2, C.b, same ? 12 : 5, { x0: 0 }), pl.seg(a1, b1, C.a, 5, { x0: 0, d: '18 9' }));
        pl.layer.append(ln(pl.X(x), 0, pl.X(x), 352, '#4d6a82', 2.6, { d: '6 7' })); pl.top.append(pl.dot(x, y2, C.b, 9), pl.dot(x, y1, C.a, 9));
        const n1 = linH(a1, b1), n2 = linH(a2, b2); let t = '';
        if (kind === 'one') { const xi = (b2 - b1) / (a1 - a2), yi = a1 * xi + b1; const inV = xi >= -4 && xi <= 11 && yi >= -3 && yi <= 27; if (inV) pl.top.append(s('circle', { cx: pl.X(xi), cy: pl.Y(yi), r: 17, fill: 'none', stroke: C.g, 'stroke-width': 5, 'data-d3': 1 }), pl.dot(xi, yi, C.g, 9), TH(pl.X(xi) + (xi > 7 ? -26 : 24), pl.Y(yi) + 27, '(' + M.num(xi, 1) + ', ' + M.num(yi, 1) + ')', { sz: 20, c: C.g, a: xi > 7 ? 'end' : 'start' }));
          const sx2 = nH(Math.round(xi * 1e9) / 1e9), sy2 = nH(Math.round(yi * 1e9) / 1e9);
          t = '해는 <b>x = ' + sx2 + ', y = ' + sy2 + '</b> 하나예요. ' + (xi > 0 ? '출발하고 <b>' + sx2 + '초</b> 뒤, <b>' + sy2 + ' m</b> 자리에서 만난다는 뜻이에요.' + (xi > 8 ? ' (산책로 화면을 벗어나요)' : '') : xi === 0 ? '같은 자리에서 출발했다가 바로 벌어져요.' : '교점이 x &lt; 0인 쪽에 있어요. 출발한 뒤에는 만나지 못하고 점점 멀어져요.'); }
        else if (kind === 'par') t = '빠르기가 같아서 거리가 언제나 ' + Math.abs(b1 - b2) + ' m예요. 두 직선은 평행하고 만나지 않으니 연립방정식의 <b>해가 없어요</b>.';
        else t = '빠르기도 출발 자리도 같아서 늘 함께 걸어요. 두 직선이 일치하니 <b>해가 무수히 많아요</b>.';
        seen[kind] = n1 + ', ' + n2;
        v1.innerHTML = '<small>두 사람의 위치를 나타내는 연립방정식</small><span style="display:inline-flex;align-items:center;gap:6px"><span style="font-size:2.6em;font-weight:300;line-height:.8;transform:translateY(-.06em)">{</span><span style="display:grid;text-align:left;gap:2px"><span style="color:' + C.a + '">' + n1 + '</span><span style="color:' + C.b + '">' + n2 + '</span></span></span>';
        msg.className = 'g5-msg' + (kind === 'one' ? ' ok' : ''); msg.innerHTML = t;
        tb.innerHTML = '<table class="tbl"><tr><th>두 직선</th><th>해의 개수</th><th>찾은 예</th></tr>' + ['one', 'par', 'same'].map((q) => '<tr><td' + (q === kind ? ' class="hot"' : '') + '>' + three(q)[0] + '</td><td' + (q === kind ? ' class="hot"' : '') + '>' + (seen[q] ? three(q)[1] : '?') + '</td><td' + (q === kind ? ' class="hot"' : '') + ' style="white-space:normal">' + (seen[q] || '아직') + '</td></tr>').join('') + '</table>';
      }
      el.append(h('div', { class: 'g5-tabs' }, M.btn('▶ 걷기 시작', go, 'primary'), M.btn('상황 1', () => set([2, 0, 1, 6])), M.btn('상황 2', () => set([1.5, 2, 1.5, 8])), M.btn('상황 3', () => set([1, 4, 1, 4])), M.btn('상황 4', () => set([2, 5, 0.5, 2]))), two(h('div', { class: 'g5-col' }, box(svg), sx.el), side));
      side.append(v1, msg, ...sl.map((q) => q.el), tb); draw();
      return () => cancelAnimationFrame(raf);
    },
  });

  /* ================= 9. 보스 퀴즈 ================= */
  function qfig(lines, o = {}) { /* 작은 좌표평면 그림 */
    const svg = M.svg(330, 330); svg.setAttribute('style', 'max-width:330px;margin:0 auto'); const pl = graph(svg, 5, 5, 320, 320, Object.assign({ xmin: -5.5, xmax: 5.5, ymin: -5.5, ymax: 5.5, grid: 1, label: 99 }, o)); lines.forEach(([a, b, c]) => pl.layer.append(pl.seg(a, b, c || C.a, 5))); (o.pts || []).forEach(([x, y]) => pl.top.append(pl.dot(x, y, C.b, 7), TH(pl.X(x) + 14, pl.Y(y) + 20, '(' + mn(x) + ', ' + mn(y) + ')', { sz: 18, a: 'start', c: C.b }))); return svg.outerHTML; }
  M.reg('g2u5a9', {
    unit: U, sec: 7, order: 1, page: 145, kind: 'quiz', title: 'Ⅴ단원 보스 퀴즈: 일차함수',
    scene: { icon: '♛', tag: '마지막 관문', html: '자판기, 수조, 양초, 등산로, 레이저, 드론, 전광판, 산책로까지 지나왔어요. 이제 배운 것을 한 번에 꺼내 볼 차례예요.', q: '열 문제 중 몇 문제를 한 번에 맞힐 수 있을까?' },
    concept: '<ul><li>기울기 = ' + fr('y의 값의 증가량', 'x의 값의 증가량') + '</li><li>x절편은 y = 0일 때 x의 값, y절편은 x = 0일 때 y의 값</li><li>연립방정식의 해 = 두 그래프의 교점의 좌표</li></ul>',
    notes: { ask: ['틀린 문제는 어떤 활동과 이어지나요?', '그래프로 푸는 방법과 식으로 푸는 방법 중 어느 쪽이 편했나요?'], err: ['평행한 직선에서 y절편까지 같다고 생각함', 'x절편을 구할 때 부호를 틀림'], min: 15 },
    mount(el) {
      el.append(M.quiz([
        { q: '다음 중 y가 x의 함수가 <b>아닌</b> 것은?', choices: ['한 자루에 700원인 연필 x자루의 값 y원', '하루 중 낮의 길이가 x시간일 때 밤의 길이 y시간', '자연수 x의 배수 y', '넓이가 20 cm<sup>2</sup>인 직사각형의 가로의 길이 x cm와 세로의 길이 y cm'], a: 2, ex: 'x = 3이면 y는 3, 6, 9, …로 여러 개예요. 하나로 정해지지 않아서 함수가 아니에요.' },
        { q: '함수 f(x) = −3x + 5일 때, f(−2)의 값은?', choices: ['11', '−1', '1', '−11'], a: 0, ex: 'f(−2) = (−3) × (−2) + 5 = 6 + 5 = 11' },
        { q: '일차함수 y = 4x의 그래프를 y축의 방향으로 −6만큼 평행이동한 그래프의 식은?', choices: ['y = −6x + 4', 'y = 4x + 6', 'y = −2x', 'y = 4x − 6'], a: 3, ex: '기울기는 그대로이고 y절편이 −6이 되므로 y = 4x − 6이에요.' },
        { q: '일차함수 y = −2x + 8의 그래프의 x절편과 y절편을 차례로 쓴 것은?', choices: ['8, 4', '4, 8', '−4, 8', '−2, 8'], a: 1, ex: 'y = 0이면 0 = −2x + 8에서 x = 4, x = 0이면 y = 8이에요.' },
        { q: '다음 그래프의 기울기는?', fig: qfig([[1.5, -1]], { pts: [[0, -1], [2, 2]] }), choices: [fr(2, 3), '−1', fr(3, 2), '3'], a: 2, ex: '두 점 (0, −1)과 (2, 2)를 지나요. x가 2 늘 때 y가 3 늘므로 기울기는 ' + fr(3, 2) + '이에요.' },
        { q: '일차함수 y = −' + fr(1, 3) + 'x + 2의 그래프에 대한 설명으로 옳은 것은?', choices: ['오른쪽 아래로 향하는 직선이다', 'x절편은 2이다', 'y = 3x + 2의 그래프와 평행하다', '점 (3, 3)을 지난다'], a: 0, ex: '기울기가 음수라서 오른쪽 아래로 향해요. x절편은 6이고, x = 3이면 y = 1이에요. 평행하려면 기울기가 같아야 해요.' },
        { q: '두 점 (1, 7)과 (3, 3)을 지나는 직선을 그래프로 하는 일차함수의 식은?', choices: ['y = 2x + 5', 'y = −4x + 11', 'y = −2x + 5', 'y = −2x + 9'], a: 3, ex: '기울기는 ' + fr('3 − 7', '3 − 1') + ' = −2이고, 7 = −2 × 1 + b에서 b = 9예요.' },
        { q: '물이 60 L 들어 있는 물통에서 1분에 4 L씩 물이 빠져나가요. 물통이 비는 것은 몇 분 뒤일까?', choices: ['12분', '15분', '56분', '20분'], a: 1, ex: 'x분 뒤 남은 물은 y = −4x + 60 (L)이에요. y = 0일 때 x = 15예요.' },
        { q: '점 (4, −1)을 지나고 y축에 평행한 직선의 방정식은?', choices: ['x = 4', 'y = −1', 'y = 4', 'x = −1'], a: 0, ex: 'y축에 평행한 직선 위의 점은 x좌표가 모두 같아요. 그래서 x = 4예요.' },
        { q: '연립방정식 2x − y = 1, 4x − 2y = 6의 해의 개수는?', choices: ['1개', '2개', '없다', '무수히 많다'], a: 2, ex: 'y를 x의 식으로 고치면 y = 2x − 1, y = 2x − 3이에요. 기울기가 같고 y절편이 달라 두 그래프가 평행하므로 해가 없어요.' },
      ]));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand, PK = M.pick, sg = (b) => (b < 0 ? ' − ' + -b : ' + ' + b), cx = (a) => (a === 1 ? '' : a === -1 ? '−' : mn(a)) + 'x';
  const nz = (a, b) => { let v; do v = R(a, b); while (v === 0); return v; };
  M.genBank[U] = [
    () => { const a = nz(-5, 5), b = nz(-9, 9), k = nz(-4, 5); return { q: 'f(x) = ' + cx(a) + sg(b) + '일 때, f(' + mn(k) + ')의 값은?', n: a * k + b, _: ['f', a, b, k] }; },
    () => { const a = nz(-4, 4), k = nz(-6, 6); return { q: '일차함수 y = ' + cx(a) + sg(-a * k) + '의 그래프의 x절편은?', n: k, _: ['x', a, -a * k] }; },
    () => { const a = nz(-4, 4), x1 = R(-3, 2), d = R(1, 4), y1 = R(-5, 5); return { q: '두 점 (' + mn(x1) + ', ' + mn(y1) + '), (' + mn(x1 + d) + ', ' + mn(y1 + a * d) + ')' + eul(y1 + a * d) + ' 지나는 직선의 기울기는?', n: a, _: ['s', x1, y1, x1 + d, y1 + a * d] }; },
    () => { const a = nz(-4, 4), p = nz(-3, 4), b = nz(-8, 8); return { q: '기울기가 ' + mn(a) + '이고 점 (' + mn(p) + ', ' + mn(a * p + b) + ')' + eul(a * p + b) + ' 지나는 직선의 y절편은?', n: b, _: ['b', a, p, a * p + b] }; },
    () => { const [p, q] = PK([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 2], [4, 3]]), k = R(2, 4); return { q: '기울기가 ' + fr(p, q) + '인 직선에서 x의 값이 ' + q * k + '만큼 증가하면 y의 값은 얼마만큼 증가하는가?', n: p * k, _: ['g', p, q, q * k] }; },
    () => { const a = R(2, 5), t = R(6, 15); return { q: '길이가 ' + a * t + ' cm인 양초가 1시간에 ' + a + ' cm씩 일정하게 짧아진다. 다 타는 데 몇 시간이 걸리는가?', n: t, _: ['c', a * t, a] }; },
    () => { const x = nz(-4, 5), y = nz(-4, 6), c1 = x + y, c2 = 2 * x - y; return { q: '두 일차방정식 x + y = ' + mn(c1) + ', 2x − y = ' + mn(c2) + '의 그래프의 교점의 x좌표는?', n: x, _: ['i', c1, c2] }; },
    () => { const a = nz(-4, 4), m = nz(-6, 6), p = R(1, 4); return { q: '일차함수 y = ' + cx(a) + '의 그래프를 y축의 방향으로 ' + mn(m) + '만큼 평행이동한 그래프가 점 (' + p + ', k)를 지날 때, k의 값은?', n: a * p + m, _: ['m', a, m, p] }; },
  ];
  M.detectCases.push(
    [U, '일차함수 y = 3x − 6의 그래프의 x절편 구하기', ['x절편은 x = 0일 때 y의 값이다', 'y = 3 × 0 − 6 = −6', '따라서 x절편은 −6이다'], 0, 'x절편은 그래프가 x축과 만나는 점의 x좌표예요. x축 위의 점은 y = 0이지요.', 'y = 0일 때 0 = 3x − 6, x = 2이므로 x절편은 2'],
    [U, '두 점 (1, 5), (4, −1)을 지나는 직선의 기울기 구하기', ['x의 값의 증가량은 4 − 1 = 3', 'y의 값의 증가량은 5 − (−1) = 6', '기울기는 ' + fr(6, 3) + ' = 2'], 1, 'x는 뒤 점에서 앞 점을 뺐으니 y도 같은 순서로 빼야 해요. −1 − 5 = −6이에요.', '기울기는 ' + fr('−1 − 5', '4 − 1') + ' = −2'],
    [U, '일차방정식 3x + 2y − 8 = 0을 y를 x의 식으로 나타내기', ['2y = −3x + 8', 'y = −' + fr(3, 2) + 'x + 4', '그래프는 기울기가 −' + fr(3, 2) + ', y절편이 4인 직선이다'], -1, '이항한 항의 부호를 바꾸고, 모든 항을 2로 바르게 나누었어요.', 'y = −' + fr(3, 2) + 'x + 4'],
    [U, '기울기가 −2이고 점 (3, 1)을 지나는 직선의 식 구하기', ['y = −2x + b라 한다', 'x = 3, y = 1을 넣으면 1 = −2 × 3 + b', 'b = 1 − 6 = −5', '따라서 y = −2x − 5'], 2, '1 = −6 + b에서 −6을 이항하면 +6이 돼요.', 'b = 1 + 6 = 7이므로 y = −2x + 7'],
  );
  M.raidBank.push(
    [U, 'f(x) = 2x − 7일 때, f(3)의 값은?', ['−1', '1', '13', '−13'], 0],
    [U, 'y = −' + fr(3, 4) + 'x + 2의 그래프의 기울기는?', ['−' + fr(3, 4), fr(3, 4), '2', '−' + fr(4, 3)], 0],
    [U, 'y = 5x − 1의 그래프와 평행한 직선의 식은?', ['y = 5x + 4', 'y = −5x − 1', 'y = x − 1', 'y = ' + fr(1, 5) + 'x + 1'], 0],
    [U, '두 직선 y = x + 1과 y = −x + 5의 교점의 좌표는?', ['(2, 3)', '(3, 2)', '(1, 5)', '(2, −3)'], 0],
  );
  M.gradeTasks.push({ u: U, q: '길이가 10 cm인 용수철에 무게가 30 g인 추를 달았더니 길이가 16 cm가 되었다. 용수철의 길이가 추의 무게에 따라 일정하게 늘어날 때, 길이가 20 cm가 되는 추의 무게를 구하시오.',
    a: ['추의 무게를 x g, 용수철의 길이를 y cm라 하자.', '30 g에 6 cm 늘어나므로 1 g에 ' + fr(1, 5) + ' cm씩 늘어난다.', 'y = ' + fr(1, 5) + 'x', '20 = ' + fr(1, 5) + 'x, x = 100', '답: 100 g'],
    c: [['두 변수 x, y를 바르게 정하고 1 g마다 늘어나는 길이를 구했다', 2, 1, '6 ÷ 30 = ' + fr(1, 5) + '이 맞아요.'], ['x와 y 사이의 관계를 일차함수의 식으로 바르게 나타냈다', 2, 0, '처음 길이 10 cm가 빠졌어요. y = ' + fr(1, 5) + 'x + 10이에요.'], ['구한 답이 문제의 뜻에 맞다', 1, 0, '20 = ' + fr(1, 5) + 'x + 10에서 x = 50이므로 50 g이에요. 식에서 생긴 실수가 답까지 이어졌어요.']] });
})();
