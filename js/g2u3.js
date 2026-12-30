/* 2학년 Ⅲ. 일차부등식 : 규칙과 조건을 부등식으로 옮기고, 해를 찾아 쓰는 활동 */
(function () {
  const { h, s, fr } = M;
  const U = 'g2u3', A3 = M.art, soon = (ms, el, fn) => setTimeout(() => { if (el.isConnected) fn(); }, A3.quiet() ? 0 : ms);
  const RED = '#d23f3a', BLUE = '#2a62d4', GRN = '#11895c', INK = '#112135', SUB = '#587186', GOLD = '#d9a441';
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 20, 'font-weight': o.w || 800, fill: o.c || INK, text: t }); if (o.halo) { e.setAttribute('stroke', o.halo); e.setAttribute('stroke-width', 5); e.setAttribute('paint-order', 'stroke'); e.setAttribute('stroke-linejoin', 'round'); } g.append(e); return e; };
  const SYM = ['<', '≤', '>', '≥'];
  const cmp = (l, op, r) => { const d = Math.abs(l - r) < 1e-9 ? 0 : l - r; return op === '<' ? d < 0 : op === '≤' ? d <= 0 : op === '>' ? d > 0 : d >= 0; };
  const H = (op) => (op === '<' ? '&lt;' : op === '>' ? '&gt;' : op);
  const flip = (op) => ({ '<': '>', '>': '<', '≤': '≥', '≥': '≤' })[op];
  const mn = M.minus;
  /* 수 뒤의 조사: 끝자리를 읽는 소리로 고른다 */
  const last = (n) => { const t = String(n).replace(/[^0-9]/g, ''); return +t[t.length - 1]; };
  const bat = (n) => [0, 1, 3, 6, 7, 8].includes(last(n));
  const eul = (n) => (bat(n) ? '을' : '를'), wa = (n) => (bat(n) ? '과' : '와'), ro = (n) => ([0, 3, 6].includes(last(n)) ? '으로' : '로');
  const won = (n) => Math.round(n) + '원';

  M.addCss('g2u3', `
    .g3-read { display: grid; gap: 8px; }
    .g3-expr { display: flex; align-items: center; justify-content: center; gap: 14px; flex-wrap: wrap; background: linear-gradient(180deg, #fdfeff, #ebf6fd); border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; font-size: 2rem; font-weight: 800; min-height: 74px; box-shadow: inset 0 -3px 0 rgba(29, 93, 145, .1), 0 4px 12px rgba(29, 93, 145, .1); }
    .g3-expr .gap { min-width: 64px; min-height: 48px; padding: 0 10px; border-radius: 12px; border: 2.5px dashed #97bdd6; display: inline-grid; place-items: center; color: #76a2cb; background: #fff; }
    .g3-expr .gap.on { border: 2.5px solid #c98a2e; color: #112135; background: #f1f9fe; }
    .g3-tiles { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .g3-tiles > small { flex-basis: 100%; color: var(--sub); font-weight: 700; font-size: .95rem; }
    .g3-t { border: 1px solid #a4cce6; background: linear-gradient(180deg, #ffffff, #d4ecfe); border-radius: 12px; padding: 9px 16px; font-size: 1.3rem; font-weight: 800; color: #112135; cursor: pointer; box-shadow: 0 4px 0 #93bfdc, 0 7px 14px rgba(29, 93, 145, .18); transition: transform .12s, box-shadow .12s; min-width: 52px; }
    .g3-t:hover { transform: translateY(-1px); }
    .g3-t:active, .g3-t.on { transform: translateY(3px); box-shadow: 0 1px 0 #2d87ce; }
    .g3-t.on { background: linear-gradient(180deg, #b2dffe, #5db4fe); border-color: #2d87ce; }
    .g3-t:disabled { opacity: .45; cursor: default; transform: none; }
    .g3-fb { border-radius: 14px; padding: 11px 16px; font-size: 1.12rem; background: #eaf6fe; border: 1px solid #b6e2ff; color: #233b5a; min-height: 48px; }
    .g3-fb.g { background: #e2f5ea; border-color: #a9dcc0; color: #0b5c3d; }
    .g3-fb.r { background: #fde6e0; border-color: #f2bcae; color: #8f2716; }
    .g3-dots { display: flex; gap: 6px; flex-wrap: wrap; }
    .g3-dots button { width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--line); background: #fff; font-weight: 800; cursor: pointer; color: var(--sub); }
    .g3-dots button.on { background: #112135; color: #b2dffe; }
    .g3-dots button.ok { box-shadow: 0 0 0 3px #35a874; }
    .g3-log td, .g3-log th { font-size: 1.08rem; padding: 6px 8px; }
    .g3-log td.t { color: #0b7a50; font-weight: 800; } .g3-log td.f { color: #b8321f; font-weight: 800; }
    .g3-hist { display: grid; gap: 6px; max-height: 300px; overflow: auto; }
    .g3-hist div { display: flex; justify-content: space-between; gap: 10px; align-items: baseline; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 7px 14px; font-size: 1.12rem; }
    .g3-hist b { font-size: 1.35rem; white-space: nowrap; } .g3-hist span { color: var(--sub); font-weight: 700; }
    .g3-hist .flip { background: #fde6e0; border-color: #f2bcae; } .g3-hist .same { background: #e9f7ef; border-color: #b9e2ca; }
    .g3-todo { list-style: none; margin: 0 0 10px; padding: 0; display: grid; gap: 6px; }
    .g3-todo li { padding: 8px 14px; border-radius: 12px; background: #fff; border: 1px solid var(--line); font-weight: 700; color: var(--sub); }
    .g3-todo li.on { background: linear-gradient(180deg, #b2dffe, #83c3fe); color: #112135; border-color: #c98a2e; box-shadow: 0 3px 8px rgba(16, 113, 182, .25); }
    .g3-todo li.done { color: #0b7a50; background: #eaf7f0; }
    .g3-strip { display: flex; gap: 2px; width: 100%; }
    .g3-strip i { flex: 1; height: 26px; border-radius: 4px; background: #d0e3f1; cursor: pointer; position: relative; min-width: 2px; box-shadow: inset 0 -3px 0 rgba(0, 0, 0, .1); }
    .g3-strip i.a { background: #5b8def; } .g3-strip i.b { background: #ef9a4b; } .g3-strip i.e { background: #8d7cc9; }
    .g3-strip i.cur { outline: 3px solid #112135; outline-offset: 1px; z-index: 1; }
    .g3-strip i.flag::after { content: "예상"; position: absolute; left: 50%; bottom: 29px; transform: translateX(-50%); font-style: normal; font-weight: 800; font-size: .85rem; color: #fff; background: #d23f3a; border-radius: 6px; padding: 1px 7px; white-space: nowrap; }
    .g3-key { display: flex; gap: 14px; flex-wrap: wrap; font-weight: 700; font-size: .98rem; }
    .g3-key i { display: inline-block; width: 16px; height: 16px; border-radius: 5px; vertical-align: -2px; margin-right: 5px; }
    .g3-solve p { margin: 6px 0; font-size: 1.25rem; font-weight: 700; } .g3-solve small { color: var(--sub); font-weight: 600; font-size: .95rem; margin-left: 8px; }
    @media (max-width: 640px) { .g3-expr { font-size: 1.4rem; gap: 8px; } .g3-t { font-size: 1.1rem; padding: 8px 12px; } .g3-hist b { font-size: 1.1rem; } .g3-hist div { flex-wrap: wrap; } .g3-solve p { font-size: 1.08rem; } }
  `);

  /* ---------- 그림 조각 ---------- */
  const lamp = (g, x, y, on, label, tx) => {
    const c = on == null ? '#9bb0c3' : on ? '#2fb673' : '#e0503f';
    if (on != null) g.append(s('circle', { cx: x, cy: y, r: 25, fill: c, opacity: .22, 'data-flat': 1, 'data-d3': 1 }));
    g.append(s('circle', { cx: x, cy: y + 2, r: 19, fill: A3.mat.metal('#6f8496'), 'data-d3': 1 }), s('circle', { cx: x, cy: y, r: 16, fill: M.d3.ball(c), 'data-d3': 1 }), s('ellipse', { cx: x - 5, cy: y - 7, rx: 5, ry: 3, fill: '#fff', opacity: .7 }));
    if (label) T(g, x + 28, y - 3, label, { a: 'start', sz: 16, c: SUB }); if (tx) T(g, x + 28, y + 17, tx, { a: 'start', sz: 18, c: on == null ? SUB : on ? '#0b7a50' : '#b8321f' });
  };
  /* 배경: 한 번 만든 것을 돌려주므로 다시 그릴 때는 그대로 다시 붙인다 */
  const floor = (svg, w, hh, y, kind = 'room', o = {}) => { const c = A3.scene(kind, { w, h: hh, ground: y, window: false, wall: '#dfeef8', floor: '#d9b387', seed: 6, ...o }); svg.append(c); return c; };
  /* 인물: 발끝이 (x, y), 머리 꼭대기까지가 정확히 H0. TOP은 h = 200으로 그렸을 때 잰 머리 꼭대기 높이 */
  const TOP = { jiu: 204.09, minjun: 203.08, seoa: 204.08, doyun: 206.53, haneul: 206.09, teacher: 205.08 }, CAST = {};
  function person(g, x, y, H0, name, mood) {
    const p = CAST[name] = CAST[name] || A3.PEOPLE[name]({ h: 200 }), m = mood || 'smile';
    if (p.mood !== m) { p.mood = m; p.pose(m === 'joy' ? 'cheer' : 'stand').face(m === 'joy' ? 'happy' : m); }
    p.setAttribute('transform', 'translate(' + x + ',' + y + ') scale(' + H0 / TOP[name] + ')'); g.append(p);
  }

  /* ================= 1. 표지판을 부등식으로 ================= */
  let joy = false; /* 번역에 성공한 뒤의 장면 */
  const PLACE = [['field', { trees: 2, clouds: 2 }], ['school', { trees: 3 }], ['city', {}], ['room', {}], ['room', { wall: '#e9e2d4' }], ['room', { wall: '#d3e6f3', floor: '#b9cbd8' }], ['city', {}], ['room', { wall: '#d2dde8' }]];
  const RULES = [
    { place: '롤러코스터 입구', lines: ['키 130 cm 이상', '탈 수 있어요'], lab: '키', unit: ' cm', L: [['x', (x) => x]], sym: '≥', R: [['130', () => 130]], min: 110, max: 160, step: 1, x0: 118, draw(g, x) { const y = 330, k = 1.45; g.append(s('rect', { x: 640, y: 330 - 165 * k, width: 26, height: 165 * k, fill: A3.mat.wood('#ecd0a0', 'v'), filter: 'url(#jm-sh)' })); for (let c = 0; c <= 160; c += 10) g.append(s('line', { x1: 640, x2: c % 50 ? 650 : 658, y1: y - c * k, y2: y - c * k, stroke: '#6b4a22', 'stroke-width': 2 })); g.append(s('line', { x1: 470, x2: 666, y1: y - 130 * k, y2: y - 130 * k, stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '8 6' })); T(g, 676, y - 130 * k + 6, '130', { a: 'start', sz: 18, c: RED, halo: '#fff' }); person(g, 560, y, x * k, 'minjun', joy ? 'joy' : x >= 130 ? 'smile' : 'sad'); }, mean: '130 cm도 탈 수 있어요. “이상”은 그 수를 포함해요.' },
    { place: '유아 미끄럼틀', lines: ['키 120 cm 미만', '탈 수 있어요'], lab: '키', unit: ' cm', L: [['x', (x) => x]], sym: '<', R: [['120', () => 120]], min: 90, max: 140, step: 1, x0: 132, draw(g, x) { const y = 330, k = 1.45; g.append(s('path', { d: 'M620,176 C650,180 652,300 740,322 V334 C640,322 634,214 614,204 Z', fill: M.d3.face('#f08a5d'), filter: 'url(#jm-sh)' }), s('rect', { x: 606, y: 176, width: 14, height: 156, fill: M.d3.cyl('#8d9bb0') })); g.append(s('line', { x1: 450, x2: 606, y1: y - 120 * k, y2: y - 120 * k, stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '8 6' })); T(g, 446, y - 120 * k + 6, '120', { a: 'end', sz: 18, c: RED, halo: '#fff' }); person(g, 530, y, x * k, 'jiu', joy ? 'joy' : x < 120 ? 'smile' : 'sad'); }, mean: '딱 120 cm인 사람은 탈 수 없어요. “미만”은 그 수를 포함하지 않아요.' },
    { place: '지하차도 앞', lines: ['높이 3.5 m를 넘는 차는', '지나갈 수 없어요'], q: '지나갈 수 있는 차의 높이를 식으로', lab: '차의 높이', unit: ' m', L: [['x', (x) => x]], sym: '≤', R: [['3.5', () => 3.5]], min: 2, max: 5, step: 0.1, x0: 4.2, draw(g, x) { const y = 330, k = 50; g.append(s('rect', { x: 400, y: y - 3.5 * k - 34, width: 350, height: 34, fill: A3.mat.stone('#aab6c0'), filter: 'url(#jm-sh)' }), s('rect', { x: 716, y: y - 3.5 * k, width: 34, height: 3.5 * k, fill: A3.mat.stone('#9daab5') })); for (let i = 0; i < 9; i++) g.append(s('path', { d: 'M' + (404 + i * 40) + ',' + (y - 3.5 * k) + ' l14,-14 h14 l-14,14 Z', fill: i % 2 ? '#f5c542' : '#25354b' })); T(g, 712, y - 3.5 * k - 44, '3.5 m', { sz: 19, c: RED, halo: '#fff' }); const tp = y - x * k; g.append(M.d3.shadow(560, y + 2, 118, 7, .35)); const c = M.d3.box(500, tp + 14, 150, x * k - 34, 16, '#4f8fd9'); g.append(c, M.d3.box(446, Math.max(tp + 30, y - 110), 48, Math.min(x * k - 50, 90), 12, '#e8b04a')); [470, 540, 620].forEach((cx) => g.append(s('circle', { cx, cy: y - 14, r: 15, fill: M.d3.ball('#28384f'), 'data-d3': 1 }), s('circle', { cx, cy: y - 14, r: 6, fill: M.d3.ball('#bbc5cf'), 'data-d3': 1 }))); }, mean: '“넘으면 안 된다”는 3.5 m까지는 된다는 뜻이라서 x ≤ 3.5예요.' },
    { place: '화물 엘리베이터', lines: ['전체 무게 500 kg 이하', '직원 60 kg + 상자 x개', '(상자 한 개 40 kg)'], lab: '상자', unit: '개', L: [['40x', (x) => 40 * x], ['60 + 40x', (x) => 60 + 40 * x], ['60x + 40', (x) => 60 * x + 40]], sym: '≤', R: [['500', () => 500], ['60', () => 60]], min: 0, max: 14, step: 1, x0: 13, draw(g, x) { const y = 330; g.append(s('rect', { x: 410, y: 118, width: 330, height: 212, fill: A3.mat.metal('#b4c1cd', 'h'), filter: 'url(#jm-sh)' }), s('rect', { x: 422, y: 130, width: 306, height: 194, fill: M.d3.face('#eef1f4') })); person(g, 462, y - 6, 128, 'doyun', joy ? 'joy' : 60 + 40 * x > 500 ? 'wow' : 'smile'); for (let i = 0; i < x; i++) g.append(M.d3.box(506 + (i % 5) * 41, y - 40 - Math.floor(i / 5) * 40, 34, 32, 7, '#cf9a5b')); T(g, 575, 152, '전체 ' + (60 + 40 * x) + ' kg', { sz: 19, c: 60 + 40 * x > 500 ? '#b8321f' : '#0b7a50' }); }, mean: '상자가 11개이면 60 + 440 = 500으로 딱 500 kg이에요. “이하”라서 괜찮아요.' },
    { place: '동네 서점', lines: ['책값 50000원 이상이면', '배달이 무료예요', '(한 권 10000원)'], q: '무료로 배달받는 책 x권을 식으로', lab: '책', unit: '권', L: [['x', (x) => x], ['10000x', (x) => 10000 * x], ['10000 + x', (x) => 10000 + x]], sym: '≥', R: [['50000', () => 50000], ['10000', () => 10000]], min: 1, max: 9, step: 1, x0: 3, draw(g, x) { const y = 330, C = ['#d9674f', '#4f8fd9', '#4fae84', '#e3ac45', '#8b6fd0']; g.append(M.d3.shadow(588, 332, 160, 9, .32), M.d3.box(440, 306, 280, 22, 16, '#b98049')); person(g, 716, 324, 150, 'teacher', joy ? 'joy' : x >= 5 ? 'happy' : 'smile'); for (let i = 0; i < x; i++) g.append(M.d3.box(500 + (i % 2) * 8, 284 - i * 21, 140, 17, 14, C[i % 5])); T(g, 462, 180, won(10000 * x), { sz: 20, c: x >= 5 ? '#0b7a50' : SUB, a: 'middle' }); }, mean: '다섯 권이면 딱 50000원이라 무료예요. “이상”은 같을 때도 참이에요.' },
    { place: '냉동 창고', lines: ['−18 ℃ 이하로', '보관해 주세요'], lab: '온도', unit: ' ℃', L: [['x', (x) => x]], sym: '≤', R: [['−18', () => -18], ['18', () => 18]], min: -30, max: 0, step: 1, x0: -10, draw(g, x) { const y0 = 130, k = 5.6, Y = (t) => y0 - t * k; g.append(M.d3.box(420, 130, 150, 198, 26, '#b9cfe2')); g.append(s('rect', { x: 434, y: 146, width: 122, height: 84, rx: 8, fill: M.d3.face('#dcebf7'), stroke: '#8aa6bf', 'stroke-width': 2 }), s('rect', { x: 434, y: 240, width: 122, height: 74, rx: 8, fill: M.d3.face('#dcebf7'), stroke: '#8aa6bf', 'stroke-width': 2 }), s('rect', { x: 542, y: 176, width: 7, height: 36, rx: 3, fill: M.d3.cyl('#7d8b99') })); g.append(s('rect', { x: 656, y: 116, width: 22, height: 186, rx: 11, fill: '#fff', stroke: '#7a91a5', 'stroke-width': 2, filter: 'url(#jm-sh)' }), s('rect', { x: 661, y: Y(x), width: 12, height: 312 - Y(x), fill: M.d3.cyl('#d9483f') }), s('circle', { cx: 667, cy: 314, r: 18, fill: M.d3.ball('#d9483f'), 'data-d3': 1 })); [0, -10, -18, -30].forEach((t) => { g.append(s('line', { x1: 680, x2: 692, y1: Y(t), y2: Y(t), stroke: t === -18 ? RED : INK, 'stroke-width': 2 })); T(g, 697, Y(t) + 6, mn(t), { a: 'start', sz: 17, c: t === -18 ? RED : INK }); }); }, mean: '−20은 −18보다 작아요. 더 차가울수록 수는 작아져요.' },
    { place: '학교 앞 도로', lines: ['시속 30 km를 넘으면', '단속 카메라가 찍어요'], q: '카메라에 찍히는 속력을 식으로', lab: '속력', unit: ' km/h', L: [['x', (x) => x]], sym: '>', R: [['30', () => 30]], min: 0, max: 60, step: 1, x0: 24, draw(g, x) { const cx = 580, cy = 262, r = 116; g.append(s('path', { d: M.arcPath(cx, cy, r, 0, 180) + ' Z', fill: M.d3.face('#3b3f4c'), filter: 'url(#jm-sh-lg)' }), s('path', { d: M.arcPath(cx, cy, r - 8, 0, 90), fill: 'none', stroke: '#e0503f', 'stroke-width': 10 }), s('path', { d: M.arcPath(cx, cy, r - 8, 90, 180), fill: 'none', stroke: '#3fb67c', 'stroke-width': 10 })); for (let v = 0; v <= 60; v += 10) { const a = M.rad(180 - v * 3); T(g, cx + (r - 34) * Math.cos(a), cy - (r - 34) * Math.sin(a) + 2, v, { sz: 17, c: '#fff' }); } const a = M.rad(180 - x * 3); g.append(s('line', { x1: cx, y1: cy, x2: cx + (r - 50) * Math.cos(a), y2: cy - (r - 50) * Math.sin(a), stroke: '#ffd36b', 'stroke-width': 6, 'stroke-linecap': 'round' }), s('circle', { cx, cy, r: 13, fill: M.d3.ball('#d9a441'), 'data-d3': 1 })); T(g, cx, cy + 42, x + ' km/h', { sz: 24, halo: '#fff' }); }, mean: '시속 30 km로 달리면 찍히지 않아요. “넘으면(초과)”은 30을 포함하지 않아요.' },
    { place: '비밀 금고', lines: ['어떤 수 x에 6을 더하면', 'x의 3배보다 작아요'], q: '금고가 열리는 수 x의 조건을 식으로', lab: 'x', unit: '', L: [['x + 6', (x) => x + 6], ['6x', (x) => 6 * x]], sym: '<', R: [['3x', (x) => 3 * x], ['x + 3', (x) => x + 3]], min: 0, max: 8, step: 1, x0: 1, draw(g, x) { g.append(M.d3.box(430, 128, 250, 194, 30, '#6f7787'), s('rect', { x: 446, y: 144, width: 218, height: 162, rx: 12, fill: M.d3.face('#8b94a6'), stroke: '#6a7486', 'stroke-width': 1.6 })); [['x + 6', x + 6, 172], ['3x', 3 * x, 226]].forEach(([a, b, yy]) => { g.append(s('rect', { x: 460, y: yy - 14, width: 132, height: 42, rx: 8, fill: '#14231c', stroke: '#2f3a35', 'stroke-width': 2 })); T(g, 526, yy + 14, a + ' = ' + b, { sz: 21, c: '#7df0b4' }); }); const op = x + 6 < 3 * x; g.append(s('circle', { cx: 628, cy: 216, r: 26, fill: M.d3.ball(op ? '#39b87a' : '#b7bcc7'), 'data-d3': 1 }), s('path', { d: 'M628,190 V242 M602,216 H654', stroke: '#3d4350', 'stroke-width': 5, 'stroke-linecap': 'round', transform: 'rotate(' + (op ? 45 : 0) + ' 628 216)' })); T(g, 556, 288, op ? '열림' : '잠김', { sz: 21, c: '#fff' }); }, mean: 'x = 3이면 두 값이 9로 같아요. “작다”는 같을 때를 포함하지 않아요.' },
  ];
  M.reg('g2u3a1', {
    unit: U, sec: 0, order: 1, page: 64, kind: 'game', title: '표지판 번역기: 규칙을 부등식으로',
    scene: { icon: '⚑', tag: '표지판이 말하는 규칙', html: '놀이공원, 엘리베이터, 도로 표지판에는 <b>이상, 이하, 초과, 미만</b>, “넘으면 안 돼요” 같은 말이 가득해요. 자동문이 알아듣게 하려면 규칙을 부등식으로 번역해야 해요.', q: '딱 경계에 있는 사람은 들어갈 수 있을까, 없을까?' },
    concept: '<ul><li>부등호 &lt;, &gt;, ≤, ≥를 사용하여 수 또는 식의 대소 관계를 나타낸 식을 <b>부등식</b>이라고 해요.</li><li>x는 a <b>이상</b>(작지 않다) → x ≥ a, x는 a <b>이하</b>(크지 않다) → x ≤ a</li><li>x는 a <b>초과</b>(크다) → x &gt; a, x는 a <b>미만</b>(작다) → x &lt; a</li><li>경계의 수를 넣어 보면 등호가 있어야 하는지 바로 알 수 있어요.</li></ul>',
    notes: { ask: ['딱 130 cm인 학생은 탈 수 있나요? 표지판의 어느 말에서 알 수 있나요?', '“3.5 m를 넘을 수 없다”와 “3.5 m 미만”은 같은 뜻인가요?'], err: ['“넘지 않는다”를 x &lt; a로 써서 경계를 빠뜨림', '−20 ℃가 −18 ℃보다 크다고 생각함'], min: 12 },
    mount(el) {
      let i = 0, x = RULES[0].x0; const done = new Set(), BG = {}; let pick = {}; joy = false;
      const svg = M.svg(760, 380), expr = h('div', { class: 'g3-expr' }), tiles = h('div', { class: 'g3-read' }), fb = h('div', { class: 'g3-fb' }), dots = h('div', { class: 'g3-dots' }), slBox = h('div');
      const R = () => RULES[i], val = () => +(+x).toFixed(1);
      const truth = (v) => { const r = R(), L = r.L.length > 1 ? r.L[1] : r.L[0]; const l0 = r.place === '비밀 금고' ? r.L[0] : L; return cmp(l0[1](v), r.sym, r.R[0][1](v)); };
      const right = () => { const r = R(); return { l: r.place === '비밀 금고' ? 0 : r.L.length > 1 ? 1 : 0, o: r.sym, r: 0 }; };
      const mine = (v) => (pick.l == null || pick.o == null || pick.r == null ? null : cmp(R().L[pick.l][1](v), pick.o, R().R[pick.r][1](v)));
      const say = (t, c) => { fb.className = 'g3-fb ' + (c || ''); fb.innerHTML = t; };
      function load(k) { i = k; joy = false; const r = R(); x = r.x0; pick = {}; if (r.L.length === 1) pick.l = 0; if (r.R.length === 1) pick.r = 0; M.clear(slBox).append((sl = M.slider({ label: r.lab === 'x' ? 'x' : r.lab + ' x', min: r.min, max: r.max, step: r.step, value: x, fmt: (v) => mn(M.num(v, 1)) + r.unit, onInput: (v) => { x = v; joy = false; draw(); } })).el); say('표지판을 읽고 부등식을 완성해요. 그다음 x를 움직여 두 불이 늘 같이 켜지는지 시험해 봐요.'); build(); draw(); }
      let sl;
      function build() {
        const r = R();
        const gap = (t, ph) => h('span', { class: 'gap' + (t != null ? ' on' : ''), html: t != null ? t : ph });
        M.clear(expr).append(gap(pick.l == null ? null : r.L[pick.l][0], '왼쪽'), gap(pick.o == null ? null : H(pick.o), '?'), gap(pick.r == null ? null : r.R[pick.r][0], '오른쪽'));
        const row = (lab, arr, key, get) => h('div', { class: 'g3-tiles' }, h('small', null, lab), arr.map((o, k) => h('button', { class: 'g3-t' + (pick[key] === get(o, k) ? ' on' : ''), html: key === 'o' ? H(o) : o[0], onclick: () => { pick[key] = get(o, k); build(); draw(); } })));
        M.clear(tiles).append(...[r.L.length > 1 ? row('왼쪽 식', r.L, 'l', (o, k) => k) : null, row('부등호', SYM, 'o', (o) => o), r.R.length > 1 ? row('오른쪽 식', r.R, 'r', (o, k) => k) : null].filter(Boolean));
        M.clear(dots).append(...RULES.map((q, k) => h('button', { class: (k === i ? 'on' : '') + (done.has(k) ? ' ok' : ''), title: q.place, onclick: () => load(k) }, k + 1)));
      }
      function check() {
        const r = R(), w = right();
        if (mine(0) == null) { say('빈칸을 모두 채워 주세요.', 'r'); return; }
        if (pick.l === w.l && pick.o === w.o && pick.r === w.r) { done.add(i); let v = val(); for (let n = 0; !truth(v) && n < 400; n++) { v = +(v + (cmp(r.min, '<', v) && truth(r.min) ? -r.step : r.step)).toFixed(1); if (v < r.min || v > r.max) { v = truth(r.min) ? r.min : r.max; break; } } joy = true; const from = val(), pop = () => { A3.win(svg, 580, 210, { r: 130 }); }; if (v !== from) A3.tween(520, (p) => { if (!joy) return; x = p >= 1 ? v : +(from + (v - from) * p).toFixed(r.step < 1 ? 1 : 0); sl.set(x); draw(); }, 'inout', () => { if (joy && svg.isConnected) pop(); }); else { draw(); pop(); } build(); say('<b>번역 성공!</b> ' + r.mean, 'g'); M.cheer(done.size === RULES.length ? '표지판 8개를 모두 번역했어요!' : '정답!'); return; }
        let bad = null; for (let v = r.min; v <= r.max + 1e-9; v += r.step) { const u = +v.toFixed(1); if (mine(u) !== truth(u) && (bad == null || Math.abs(cmpD(u)) < Math.abs(cmpD(bad)))) bad = u; }
        M.cheer('다시 살펴봐요', 'bad');
        if (bad == null) { say('식의 뜻을 표지판과 다시 비교해 봐요.', 'r'); return; }
        x = bad; sl.set(bad); draw(); say('x = ' + mn(M.num(bad, 1)) + '일 때 두 불이 달라요. 표지판으로는 <b>' + (truth(bad) ? '해당되는 경우' : '해당되지 않는 경우') + '</b>인데, 내 부등식은 <b>' + (mine(bad) ? '참' : '거짓') + '</b>이에요.', 'r');
      }
      const cmpD = (v) => { const r = R(), w = right(); return r.L[w.l][1](v) - r.R[w.r][1](v); };
      function draw() {
        const r = R(), v = val(); M.clear(svg); if (!BG[i]) BG[i] = floor(svg, 760, 380, 330, PLACE[i][0], PLACE[i][1]); svg.append(BG[i], s('rect', { x: 392, y: 8, width: 360, height: 62, rx: 16, fill: '#fff', opacity: .9, filter: 'url(#jm-sh)' }));
        /* 표지판 */
        svg.append(M.d3.shadow(200, 336, 70, 8, .35), s('rect', { x: 189, y: 190, width: 20, height: 146, fill: A3.mat.metal('#a7b4bf', 'h') }));
        svg.append(M.d3.box(34, 62, 326, 150, 12, '#1f6f55'), s('rect', { x: 43, y: 71, width: 308, height: 132, rx: 10, fill: 'none', stroke: '#fff', 'stroke-width': 3 }));
        T(svg, 197, 42, r.place, { sz: 22, halo: '#fff' });
        const n = r.lines.length; r.lines.forEach((t, k) => T(svg, 197, 137 + (k - (n - 1) / 2) * 34 + 7, t, { sz: n > 2 && k === 2 ? 19 : 24, c: '#fff' }));
        r.draw(svg, v);
        lamp(svg, 420, 40, truth(v), '표지판 규칙', truth(v) ? '해당돼요' : '해당 안 돼요');
        const m = mine(v); lamp(svg, 592, 40, m, '내 부등식', m == null ? '아직 없음' : m ? '참' : '거짓');
      }
      el.append(M.row(h('div', { class: 'col', style: { flex: '1.45', minWidth: '300px' } }, h('div', { class: 'svgbox' }, svg), slBox, fb, dots),
        M.col(h('div', { class: 'ptitle', html: '', style: { margin: 0 } }), expr, tiles, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('번역 확인', check, 'primary'), M.btn('다음 표지판 ▶', () => load((i + 1) % RULES.length))))));
      const ttl = el.querySelector('.ptitle'); const bl = build; build = function () { bl(); ttl.textContent = R().q ? R().q + ' 나타내요' : '표지판의 규칙을 식으로 나타내요'; };
      load(0);
    },
  });

  /* ================= 2. 해를 찾는 기계 ================= */
  const MACH = [
    { l: '2x + 3', r: '7', f: (x) => 2 * x + 3, g: () => 7, op: '>' },
    { l: 'x + 2', r: '3x − 2', f: (x) => x + 2, g: (x) => 3 * x - 2, op: '≤' },
    { l: '5 − x', r: '2x + 2', f: (x) => 5 - x, g: (x) => 2 * x + 2, op: '≥' },
    { l: '−2x', r: '4', f: (x) => -2 * x, g: () => 4, op: '<' },
  ];
  M.reg('g2u3a2', {
    unit: U, sec: 0, order: 2, page: 65, kind: 'op', title: '번호 공을 넣어라: 불이 켜지는 수 찾기',
    scene: { icon: '◎', tag: '축제 방 탈출', html: '방 탈출 문 앞에 이상한 기계가 있어요. 번호 공을 넣으면 그 수를 부등식의 x에 넣어 계산하고, <b>참일 때만 초록불</b>이 켜져요. 초록불이 켜지는 공을 모두 찾아야 문이 열려요.', q: '공 8개를 다 넣어 보지 않고도 초록불이 켜질 공을 알 수 있을까?' },
    concept: '<ul><li>미지수 x를 포함한 부등식이 참이 되게 하는 x의 값을 그 부등식의 <b>해</b>라고 해요.</li><li>부등식의 해를 모두 구하는 것을 <b>부등식을 푼다</b>고 해요.</li><li>x에 수를 넣어 좌변과 우변의 값을 비교하면 참인지 거짓인지 알 수 있어요.</li><li>좌변과 우변이 같아지는 수가 경계예요. ≤, ≥이면 경계도 해이고, &lt;, &gt;이면 해가 아니에요.</li></ul>',
    notes: { ask: ['두 공만 넣고 나머지를 예상한 근거는 무엇인가요?', '부등호만 >에서 ≥로 바꾸면 어떤 공의 불이 바뀌나요?'], err: ['음수를 넣을 때 −2 × (−3)의 부호를 틀림', '양변이 같을 때 <, >도 참이라고 판단함'], min: 12 },
    mount(el) {
      let k = 0, op = MACH[0].op, busy = false, cur = null, raf = 0; const seen = new Set(), guess = new Set(); let gm = false;
      const NUM = [-3, -2, -1, 0, 1, 2, 3, 4], X = (n) => 80 + (n + 3) * 100, Y0 = 352;
      const svg = M.svg(860, 410), log = h('div'), fb = h('div', { class: 'g3-fb' }), opBox = h('div');
      const Q = () => MACH[k], ok = (n) => cmp(Q().f(n), op, Q().g(n)); const balls = {}, timers = [];
      const later = (f, ms) => timers.push(setTimeout(f, ms));
      /* 바탕 */
      floor(svg, 860, 410, 300); const kid = [A3.PEOPLE.jiu({ h: 184, look: .7 }), A3.PEOPLE.doyun({ h: 184, look: -.7 })]; kid.forEach((p, j) => { p.setAttribute('transform', 'translate(' + (j ? 776 : 92) + ',314)'); svg.append(p); });
      const mood = (m) => kid.forEach((p) => p.pose(m === 'joy' ? 'cheer' : m === 'no' ? 'think' : 'stand').face(m === 'joy' || m === 'yes' ? 'happy' : m === 'no' ? 'calm' : 'smile'));
      const gM = s('g'), gS = s('g'), gB = s('g'); svg.append(M.d3.shadow(430, 300, 270, 9, .35), gM);
      gM.append(s('path', { d: 'M372,22 H488 L456,74 H404 Z', fill: A3.mat.metal('#a9b7c4', 'h') }), s('ellipse', { cx: 430, cy: 22, rx: 58, ry: 12, fill: '#3c4654' }), s('ellipse', { cx: 430, cy: 22, rx: 58, ry: 12, fill: 'none', stroke: '#c9d0da', 'stroke-width': 4 }), M.d3.box(180, 74, 490, 218, 26, '#c65a45'), s('rect', { x: 196, y: 90, width: 458, height: 186, rx: 14, fill: M.d3.face('#e17a63'), stroke: '#fff', 'stroke-opacity': .35, 'stroke-width': 2 }), ...[[190, 84], [660, 84], [190, 282], [660, 282]].map(([a, b]) => s('circle', { cx: a, cy: b, r: 4, fill: M.d3.ball('#d7dee5'), 'data-d3': 1 })));
      svg.append(gS); 
      svg.append(s('rect', { x: 30, y: Y0 + 24, width: 800, height: 12, rx: 6, fill: A3.mat.wood('#d3a566'), filter: 'url(#jm-sh)' }));
      NUM.forEach((n) => { svg.append(s('line', { x1: X(n), x2: X(n), y1: Y0 + 20, y2: Y0 + 40, stroke: INK, 'stroke-width': 3 })); });
      svg.append(gB);
      NUM.forEach((n) => { const c = s('circle', { cx: 0, cy: 0, r: 25, fill: M.d3.ball('#d9b36a'), 'data-d3': 1 }), g = s('g', { style: { transform: 'translate(' + X(n) + 'px,' + (Y0 - 4) + 'px)', transition: 'transform .45s cubic-bezier(.45,.05,.4,1), opacity .2s', cursor: 'pointer' }, onclick: () => (gm ? mark(n) : drop(n)) }, s('ellipse', { cx: 3, cy: 25, rx: 20, ry: 4, fill: '#0d1e35', opacity: .2 }), c, s('ellipse', { cx: -8, cy: -11, rx: 7, ry: 4, fill: '#fff', opacity: .55 })); const t = T(g, 0, 8, mn(n), { sz: 23 }); const fl = T(g, 0, -34, '', { sz: 17, c: '#7a4ff0', halo: '#fff' }); gB.append(g); balls[n] = { g, c, t, fl }; });
      function screen() {
        M.clear(gS); const q = Q(), n = cur;
        gS.append(s('rect', { x: 214, y: 104, width: 422, height: 44, rx: 10, fill: '#f3fafe', stroke: '#8f3627', 'stroke-width': 2 })); T(gS, 425, 135, q.l + '  ' + op + '  ' + q.r, { sz: 28 });
        const box = (x0, lab, v) => { gS.append(s('rect', { x: x0, y: 160, width: 128, height: 66, rx: 10, fill: '#12241b', stroke: '#5b2318', 'stroke-width': 2 }), s('rect', { x: x0 + 4, y: 163, width: 120, height: 20, rx: 8, fill: 'url(#jm-gloss)', opacity: .35 })); T(gS, x0 + 64, 181, lab, { sz: 16, c: '#9fd9bd' }); T(gS, x0 + 64, 215, v, { sz: 29, c: '#7df0b4' }); };
        box(214, '좌변의 값', n == null ? '?' : mn(q.f(n))); box(508, '우변의 값', n == null ? '?' : mn(q.g(n)));
        const d = n == null ? 0 : q.f(n) - q.g(n); T(gS, 425, 208, n == null ? '?' : d > 0 ? '>' : d < 0 ? '<' : '=', { sz: 42, c: '#fff' });
        const on = n == null ? null : ok(n); [['참', '#2fb673', on === true], ['거짓', '#f0503f', on === false]].forEach(([t, c, a], j) => { const cx = 318 + j * 150; if (a) gS.append(s('circle', { cx, cy: 250, r: 24, fill: '#fff', opacity: .55, 'data-d3': 1 })); gS.append(s('circle', { cx, cy: 250, r: 16, fill: M.d3.ball(a ? c : '#8d5b50'), 'data-d3': 1 })); T(gS, cx + 26, 257, t, { a: 'start', sz: 21, c: '#fff' }); });
      }
      function paint() { NUM.forEach((n) => { const b = balls[n], t = seen.has(n); b.c.setAttribute('fill', M.d3.ball(t ? (ok(n) ? '#35b277' : '#99adbf') : '#d9b36a')); b.t.setAttribute('fill', t && ok(n) ? '#fff' : INK); b.fl.textContent = guess.has(n) ? '예상' : ''; }); }
      function table() {
        const L = NUM.filter((n) => seen.has(n)), q = Q();
        M.clear(log); if (!L.length) { log.append(M.info('공을 눌러 기계에 넣어 보세요. 두세 개만 넣어 본 다음 <b>나머지 예상하기</b>를 눌러 봐요.')); return; }
        log.append(h('table', { class: 'tbl g3-log' }, h('tr', null, h('th', null, 'x'), h('th', null, '좌변'), h('th'), h('th', null, '우변'), h('th', null, '참 / 거짓')), L.map((n) => { const a = q.f(n), b = q.g(n); return h('tr', null, h('td', null, mn(n)), h('td', null, mn(a)), h('td', null, a > b ? '>' : a < b ? '<' : '='), h('td', null, mn(b)), h('td', { class: ok(n) ? 't' : 'f' }, ok(n) ? '참' : '거짓')); })));
      }
      function sum() {
        const all = seen.size === NUM.length, S = NUM.filter(ok), q = Q(), eq = NUM.find((n) => q.f(n) === q.g(n));
        if (!all) { fb.className = 'g3-fb'; fb.innerHTML = gm ? '초록불이 켜질 것 같은 공을 모두 누른 다음 <b>한꺼번에 넣기</b>를 눌러요.' : '넣은 공 ' + seen.size + '개, 남은 공 ' + (NUM.length - seen.size) + '개예요.'; return; }
        fb.className = 'g3-fb g'; fb.innerHTML = '<b>문이 열렸어요.</b> x의 값이 −3부터 4까지의 정수일 때, 이 부등식의 해는 <b>' + S.map((n) => mn(n)).join(', ') + '</b>예요.' + (eq != null ? '<br>x = ' + mn(eq) + '에서는 양변의 값이 같아요. 위에서 부등호를 바꿔 가며 이 공의 색을 지켜보세요.' : '');
        /* 받침 있는 수로 끝나면 '이에요' */
        const z = S[S.length - 1]; if (bat(z)) fb.innerHTML = fb.innerHTML.replace('</b>예요.', '</b>이에요.');
      }
      function upd() { screen(); paint(); table(); sum(); }
      function drop(n) {
        if (busy) return; busy = true; const b = balls[n]; gB.append(b.g);
        requestAnimationFrame(() => { b.g.style.transform = 'translate(430px,-2px)'; });
        later(() => { b.g.style.transform = 'translate(430px,60px)'; b.g.style.opacity = 0; }, 470);
        later(() => { cur = n; seen.add(n); upd(); if (seen.size === NUM.length) party(); else { mood(ok(n) ? 'yes' : 'no'); A3.burst(svg, ok(n) ? 318 : 468, 250, { kind: 'spark', c: ok(n) ? '#8ff0bd' : '#ffb3a6', n: 8, spread: 54 }); } b.g.style.transform = 'translate(' + X(n) + 'px,' + (Y0 - 50) + 'px)'; }, 800);
        later(() => { b.g.style.opacity = 1; b.g.style.transform = 'translate(' + X(n) + 'px,' + (Y0 - 4) + 'px)'; busy = false; }, 1150);
      }
      function party() { mood('joy'); A3.win(svg, 430, 170, { r: 150 }); NUM.filter(ok).forEach((n, j) => soon(j * 70, svg, () => A3.burst(svg, X(n), Y0 - 10, { kind: 'star', n: 5, spread: 46, size: 7 }))); }
      function mark(n) { if (seen.has(n)) return; guess.has(n) ? guess.delete(n) : guess.add(n); paint(); }
      function all() { if (busy) return; const rest = NUM.filter((n) => !seen.has(n)); if (!rest.length) return; const g0 = gm, hit = rest.filter((n) => guess.has(n) === ok(n)).length; rest.forEach((n) => seen.add(n)); cur = rest[rest.length - 1]; gm = false; upd(); party(); gb.classList.remove('on'); if (g0) { M.cheer(hit === rest.length ? '예상이 모두 맞았어요!' : '예상 ' + rest.length + '개 중 ' + hit + '개가 맞았어요', hit === rest.length ? 'good' : 'info'); } }
      function reset() { seen.clear(); guess.clear(); gm = false; cur = null; gb.classList.remove('on'); mood(); upd(); }
      const gb = M.btn('나머지 예상하기', () => { if (seen.size === NUM.length) return; gm = !gm; if (!gm) guess.clear(); gb.classList.toggle('on', gm); paint(); sum(); });
      const drawOp = () => M.clear(opBox).append(M.h('div', { class: 'g3-tiles' }, h('small', null, '부등호 바꿔 보기'), SYM.map((o) => h('button', { class: 'g3-t' + (o === op ? ' on' : ''), html: H(o), onclick: () => { op = o; drawOp(); upd(); } }))));
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, M.seg(MACH.map((q, j) => ({ label: q.l + ' ' + H(q.op) + ' ' + q.r, value: j })), 0, (v) => { if (busy) { timers.forEach(clearTimeout); busy = false; NUM.forEach((n) => { balls[n].g.style.opacity = 1; balls[n].g.style.transform = 'translate(' + X(n) + 'px,' + (Y0 - 4) + 'px)'; }); } k = v; op = MACH[v].op; drawOp(); reset(); })),
        M.row(h('div', { class: 'col', style: { flex: '1.7', minWidth: '300px' } }, h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls', style: { margin: 0 } }, gb, M.btn('한꺼번에 넣기', all, 'primary'), M.btn('처음부터', reset, 'ghost')), fb), M.col(opBox, log)));
      drawOp(); upd();
      return () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); };
    },
  });

  /* ================= 3. 양팔저울과 수직선 거울 ================= */
  M.reg('g2u3a3', {
    unit: U, sec: 1, order: 1, page: 67, kind: 'op', title: '기울어진 저울, 언제 반대로 기울까?',
    scene: { icon: '⚖', tag: '과학실 양팔저울', html: '한쪽으로 기울어진 양팔저울이 있어요. 양쪽에 <b>같은 추</b>를 더 얹거나 덜어 내면 어떻게 될까요? 양쪽을 똑같이 2배로 늘리면요? 저울로 잴 수 없는 <b>음수</b>는 수직선 위의 거울로 살펴봐요.', q: '양쪽에 똑같이 했는데도 대소가 뒤집히는 순간이 있을까?' },
    concept: '<ul><li>a &lt; b이면 a + c &lt; b + c, a − c &lt; b − c: 양변에 같은 수를 더하거나 빼도 부등호의 방향은 <b>바뀌지 않아요</b>.</li><li>a &lt; b이고 c &gt; 0이면 ac &lt; bc, ' + fr('a', 'c') + ' &lt; ' + fr('b', 'c') + ': 양변에 같은 양수를 곱하거나 양변을 같은 양수로 나누어도 방향은 <b>바뀌지 않아요</b>.</li><li>a &lt; b이고 c &lt; 0이면 ac &gt; bc, ' + fr('a', 'c') + ' &gt; ' + fr('b', 'c') + ': 양변에 같은 음수를 곱하거나 양변을 같은 음수로 나누면 방향이 <b>바뀌어요</b>.</li><li>음수를 곱하면 0을 기준으로 반대쪽으로 넘어가서 왼쪽과 오른쪽이 뒤바뀌기 때문이에요.</li></ul>',
    notes: { ask: ['양쪽에서 같은 추를 빼면 기울어진 방향이 바뀌나요?', '곱하는 수를 1에서 −1까지 천천히 바꾸면 두 점은 언제 만나나요?'], err: ['양변에서 음수를 빼거나 양변에 음수를 더할 때도 방향을 바꿈', '곱할 때는 바꾸지만 음수로 나눌 때는 바꾸지 않음'], min: 15 },
    mount(el) {
      const body = h('div'); let off = null;
      const tabs = M.seg([{ label: '① 양팔저울', value: 0 }, { label: '② 수직선 거울', value: 1 }, { label: '③ 방향 판정', value: 2 }], 0, show);
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, tabs), body);
      function show(v) { off && off(); off = null; M.clear(body); off = [scale, mirror, judge][v](body); }
      function scale(box) {
        let a = 4, b = 6, ang = 0, raf = 0; const start = () => [a, b]; let hist = [];
        const svg = M.svg(760, 400), ex = h('div', { class: 'g3-expr' }), hs = h('div', { class: 'g3-hist' });
        floor(svg, 760, 400, 350);
        const PX = 380, PY = 92, ARM = 220;
        svg.append(M.d3.shadow(PX, 358, 130, 9, .4), s('path', { d: 'M290,356 Q380,316 470,356 Z', fill: A3.mat.wood('#a9713e') }), s('path', { d: 'M290,356 Q380,316 470,356 Z', fill: 'url(#ja-vig)' }), s('rect', { x: PX - 11, y: PY, width: 22, height: 246, fill: M.d3.cyl('#e0b65c') }), s('ellipse', { cx: PX, cy: 338, rx: 24, ry: 6, fill: M.d3.cyl('#e0b65c') }));
        const beam = s('g'), pL = s('g'), pR = s('g'), bL = s('g'), bR = s('g');
        beam.append(s('rect', { x: -ARM - 6, y: -9, width: 2 * ARM + 12, height: 18, rx: 9, fill: A3.mat.metal('#e2b862'), filter: 'url(#jm-sh)' }), s('path', { d: 'M-6,0 L0,62 L6,0 Z', fill: M.d3.face('#c0453a') }));
        const pan = (g, inner) => { g.append(s('path', { d: 'M0,0 L-88,150 M0,0 L88,150', stroke: '#8d7a55', 'stroke-width': 3, fill: 'none' }), inner, s('path', { d: 'M-104,150 H104 Q92,182 0,184 Q-92,182 -104,150 Z', fill: M.d3.cyl('#e0b65c'), filter: 'url(#jm-sh)' }), s('ellipse', { cx: 0, cy: 150, rx: 104, ry: 9, fill: '#f8e6b8', stroke: '#b98f3e', 'stroke-width': 1 })); };
        pan(pL, bL); pan(pR, bR); /* 추는 접시 뒤쪽 윗면 위에 */
        pL.append(bL); pR.append(bR);
        const nL = T(pL, 0, 173, '', { sz: 19, c: '#0f2a4e' }), nR = T(pR, 0, 173, '', { sz: 19, c: '#0f2a4e' });
        svg.append(pL, pR, beam); beam.append(s('circle', { cx: 0, cy: 0, r: 15, fill: M.d3.ball('#c98f35'), 'data-d3': 1 }));
        const put = () => { beam.setAttribute('transform', 'translate(' + PX + ',' + PY + ') rotate(' + ang + ')'); const r = M.rad(ang), dx = ARM * Math.cos(r), dy = ARM * Math.sin(r); pL.setAttribute('transform', 'translate(' + (PX - dx) + ',' + (PY - dy) + ')'); pR.setAttribute('transform', 'translate(' + (PX + dx) + ',' + (PY + dy) + ')'); };
        const tgt = () => Math.max(-13, Math.min(13, (b - a) * 4));
        let vel = 0; const loop = () => { if (raf === -1 || !svg.isConnected && vel) return; if (A3.quiet()) { ang = tgt(); vel = 0; put(); raf = 0; return; } vel += (tgt() - ang) * .05; vel *= .86; ang += vel; put(); if (Math.abs(vel) > .01 || Math.abs(tgt() - ang) > .02) raf = requestAnimationFrame(loop); else { ang = tgt(); put(); raf = 0; } };
        const blocks = (g, n, c) => { const was = g.children.length; M.clear(g); for (let i = 0; i < n; i++) { const e = M.d3.box(-73 + (i % 4) * 35, 118 - Math.floor(i / 4) * 31, 30, 29, 7, c); g.append(e); if (was && i >= was) A3.drop(e, { h: 54, ms: 440, delay: (i - was) * 45 }); } };
        const sym = () => (a < b ? '<' : a > b ? '>' : '=');
        function draw() {
          blocks(bL, a, '#d9674f'); blocks(bR, b, '#4f8fd9'); nL.textContent = a; nR.textContent = b;
          M.clear(ex).append(h('span', { style: { color: RED } }, a), h('span', null, sym()), h('span', { style: { color: BLUE } }, b));
          M.clear(hs); if (hist.length < 2) hs.append(h('p', { class: 'small', style: { margin: '0 0 6px' }, html: '버튼을 눌러 양쪽에 똑같이 해 봐요. 누르기 전에 <b>기울어진 방향이 바뀔지</b> 먼저 말해 보세요.' })); hist.slice(-6).forEach((x) => hs.append(h('div', { class: x.t ? 'same' : '' }, h('span', null, x.t || '처음'), h('b', null, x.e))));
          if (hist.length >= 5) hs.append(h('div', { class: 'g3-fb g', style: { display: 'block' } }, '몇 번을 해도 무거운 쪽은 그대로였어요. 그럼 곱하는 수가 음수라면? ② 수직선 거울에서 확인해요.'));
          Object.entries(btns).forEach(([k, bt]) => { bt.disabled = !OP[k][2](); }); if (!raf) raf = requestAnimationFrame(loop);
        }
        const OP = { p1: ['양쪽에 추 1개씩 더하기', () => { a += 1; b += 1; }, () => a + 1 <= 12 && b + 1 <= 12, '+ 1'], p3: ['양쪽에 추 3개씩 더하기', () => { a += 3; b += 3; }, () => a + 3 <= 12 && b + 3 <= 12, '+ 3'], m1: ['양쪽에서 추 1개씩 빼기', () => { a -= 1; b -= 1; }, () => a > 1 && b > 1, '− 1'], x2: ['양쪽을 2배로', () => { a *= 2; b *= 2; }, () => a * 2 <= 12 && b * 2 <= 12, '× 2'], d2: ['양쪽을 2로 나누기', () => { a /= 2; b /= 2; }, () => a % 2 === 0 && b % 2 === 0, '÷ 2'] };
        const btns = {}; const ops = h('div', { class: 'g3-tiles' }, h('small', null, '양쪽에 똑같이'));
        Object.entries(OP).forEach(([k, o]) => { btns[k] = h('button', { class: 'g3-t', title: o[0], onclick: () => { o[1](); hist.push({ t: '양변 ' + o[3], e: a + ' ' + sym() + ' ' + b }); draw(); } }, o[3]); ops.append(btns[k]); });
        const fresh = (rnd) => { if (rnd) { do { a = M.rand(1, 6); b = M.rand(1, 6); } while (a === b); } hist = [{ t: '', e: a + ' ' + sym() + ' ' + b }]; draw(); };
        box.append(M.row(h('div', { class: 'col', style: { flex: '1.5', minWidth: '300px' } }, h('div', { class: 'svgbox' }, svg)), M.col(ex, ops, h('p', { class: 'muted', style: { margin: 0 } }, '추는 양쪽에 12개까지만 올릴 수 있고, 나누기는 두 수가 모두 짝수일 때만 할 수 있어요.'), hs, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('추를 새로 올리기', () => fresh(true), 'ghost')))));
        put(); fresh(false);
        return () => { cancelAnimationFrame(raf); raf = -1; };
      }
      function mirror(box) {
        let a = 1, b = 3, c = 1, goal = null, raf = 0; const log = [];
        const S = 43, OX = 380, X = (v) => OX + v * S, Y1 = 118, Y2 = 292;
        const svg = M.svg(760, 380), ex = h('div', { class: 'g3-expr' }), ask = h('div'), hs = h('div', { class: 'g3-hist' });
        const bg = s('g'), fg = s('g'), hd = s('g'); svg.append(bg, fg, hd);
        bg.append(s('rect', { x: 0, y: 0, width: 760, height: 380, fill: M.d3.face('#f3f9fe') }));
        bg.append(s('path', { d: `M${OX + 7},46 l9,-6 V350 l-9,6 Z`, fill: '#7fa9c2', opacity: .5 }), s('rect', { x: OX - 7, y: 40, width: 14, height: 316, rx: 3, fill: A3.mat.glass('#a9d3ea'), stroke: '#8fbdd6', 'stroke-width': 1.4 }), s('rect', { x: OX - 4, y: 46, width: 3, height: 304, fill: '#fff', opacity: .8 }));
        [Y1, Y2].forEach((y, j) => { bg.append(s('rect', { x: 18, y: y - 6, width: 724, height: 12, rx: 6, fill: A3.mat.wood(j ? '#bccfe4' : '#e6cf9f'), filter: 'url(#jm-sh)' })); for (let v = -8; v <= 8; v++) { bg.append(s('line', { x1: X(v), x2: X(v), y1: y - 8, y2: y + 8, stroke: INK, 'stroke-width': v ? 1.6 : 3 })); T(bg, X(v), y + 31, mn(v), { sz: 17, c: v ? SUB : INK }); } });
        T(bg, OX, 28, '거울 (0)', { sz: 17, c: '#2d6d8e' }); T(bg, 20, 60, '처음 두 수', { a: 'start', sz: 18, c: SUB }); T(bg, 20, 238, '곱한 뒤', { a: 'start', sz: 18, c: SUB });
        const ha = s('g', { class: 'handle' }), hb = s('g', { class: 'handle' });
        [[ha, '#d9674f', 'a'], [hb, '#4f8fd9', 'b']].forEach(([g, col, t]) => { g.append(s('circle', { cx: 0, cy: 0, r: 19, fill: M.d3.ball(col), 'data-d3': 1, stroke: '#fff', 'stroke-width': 2 })); T(g, 0, 7, t, { sz: 20, c: '#fff' }); hd.append(g); });
        const clampI = (p) => Math.max(-4, Math.min(4, Math.round((p.x - OX) / S)));
        M.drag(svg, ha, (p) => { const v = clampI(p); if (v !== b && v !== a) { a = v; log.length = 0; draw(); } }); M.drag(svg, hb, (p) => { const v = clampI(p); if (v !== a && v !== b) { b = v; log.length = 0; draw(); } });
        const sy = (p, q) => (Math.abs(p - q) < 1e-9 ? '=' : p < q ? '<' : '>');
        const cT = (v) => (v < 0 ? '(' + mn(M.num(v)) + ')' : M.num(v));
        const BT = [['× 2', 2], ['÷ 2', .5], ['× (−1)', -1], ['× (−2)', -2], ['÷ (−2)', -.5], ['× 0', 0]];
        function draw() {
          const A = c * a, B = c * b; M.clear(fg);
          [[a, A, '#d9674f'], [b, B, '#4f8fd9']].forEach(([p, q, col]) => fg.append(s('path', { d: 'M' + X(p) + ',' + (Y1 + 38) + ' C' + X(p) + ',' + (Y1 + 100) + ' ' + X(q) + ',' + (Y2 - 100) + ' ' + X(q) + ',' + (Y2 - 26), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' }), s('path', { d: 'M' + (X(q) - 8) + ',' + (Y2 - 34) + ' h16 l-8,12 Z', fill: col })));
          [[A, '#d9674f'], [B, '#4f8fd9']].forEach(([q, col], j) => { fg.append(M.d3.shadow(X(q) + 2, Y2 + 12, 14, 4, .3), s('circle', { cx: X(q), cy: Y2, r: 15 - (A === B && j ? 5 : 0), fill: M.d3.ball(col), 'data-d3': 1, stroke: '#fff', 'stroke-width': 2 })); });
          const lo = A <= B; T(fg, X(A), Y2 + 60, mn(M.num(A, 1)), { sz: 21, c: RED }); if (Math.abs(A - B) > 1e-9) { if (Math.abs(X(A) - X(B)) > 34) T(fg, X(B), Y2 + 60, mn(M.num(B, 1)), { sz: 21, c: BLUE }); }
          ha.setAttribute('transform', 'translate(' + X(a) + ',' + Y1 + ')'); hb.setAttribute('transform', 'translate(' + X(b) + ',' + Y1 + ')');
          M.clear(ex).append(h('span', null, h('span', { style: { color: RED } }, mn(a)), ' ' + sy(a, b) + ' ', h('span', { style: { color: BLUE } }, mn(b))), h('span', { style: { color: SUB, fontSize: '1.4rem' } }, '→'), h('span', null, h('span', { style: { color: RED } }, goal == null ? mn(M.num(A, 1)) : '□'), goal == null ? ' ' + sy(A, B) + ' ' : ' ? ', h('span', { style: { color: BLUE } }, goal == null ? mn(M.num(B, 1)) : '□')));
          M.clear(ask);
          if (goal != null) ask.append(h('div', { class: 'g3-fb' }, h('b', null, '양변에 똑같이 ' + goal[0] + ', 부등호는 어떻게 될까요?'), h('div', { class: 'g3-tiles', style: { marginTop: '8px' } }, [['그대로', 1], ['반대로', -1], ['등호로', 0]].map(([t, v]) => h('button', { class: 'g3-t', onclick: () => run(v) }, t)))));
          M.clear(hs); log.slice(-5).forEach((x) => hs.append(h('div', { class: x.k > 0 ? 'same' : x.k < 0 ? 'flip' : '' }, h('span', null, x.t + (x.k > 0 ? ' 방향 그대로' : x.k < 0 ? ' 방향 반대' : ' 같아짐')), h('b', null, x.e))));
          if (!log.length && goal == null) hs.append(M.info('위의 두 공 a, b는 끌어서 옮길 수 있어요. 곱하거나 나눌 수를 고르고 결과를 먼저 예상해 봐요.'));
        }
        function run(v) { const g = goal, to = g[1], from = 1, t0 = performance.now(); goal = null; cancelAnimationFrame(raf); const real = Math.sign(to); const step = (t) => { const u = Math.min(1, (t - t0) / 1300), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; c = from + (to - from) * e; draw(); if (u < 1) raf = requestAnimationFrame(step); else { c = to; sl.set(to); log.push({ t: g[0], k: real, e: mn(M.num(c * a, 1)) + ' ' + sy(c * a, c * b) + ' ' + mn(M.num(c * b, 1)) }); draw(); [c * a, c * b].forEach((q) => A3.burst(svg, X(q), Y2, { kind: v === real ? 'star' : 'spark', n: 6, spread: 54, size: 8 })); M.cheer(v === real ? '예상이 맞았어요!' : '예상과 달라요', v === real ? 'good' : 'bad'); } }; raf = requestAnimationFrame(step); }
        const sl = M.slider({ label: '곱하는 수', min: -2, max: 2, step: .1, value: 1, fmt: (v) => mn(M.num(v, 1)), onInput: (v) => { cancelAnimationFrame(raf); goal = null; c = v; draw(); } });
        box.append(M.row(h('div', { class: 'col', style: { flex: '1.5', minWidth: '300px' } }, h('div', { class: 'svgbox' }, svg), sl.el), M.col(ex, h('div', { class: 'g3-tiles' }, h('small', null, '양변에 똑같이'), BT.map((q) => h('button', { class: 'g3-t', onclick: () => { cancelAnimationFrame(raf); c = 1; sl.set(1); goal = q; draw(); } }, q[0]))), ask, hs)));
        draw(); return () => cancelAnimationFrame(raf);
      }
      function judge(box) {
        const it = (html, bin, why) => ({ html: '<span style="font-size:2.1rem">' + html + '</span>', bin, why });
        const g = M.sortGame({ rounds: 8, prompt: 'a &lt; b의 양변에 다음과 같이 했어요. 부등호의 방향은?', bins: [{ key: 's', label: '그대로 (&lt;)', color: '#35a874' }, { key: 'f', label: '반대로 (&gt;)', color: '#d9674f' }],
          items: [it('양변에 5를 더한다', 's', 'a + 5 &lt; b + 5'), it('양변에서 7을 뺀다', 's', 'a − 7 &lt; b − 7'), it('양변에 −4를 더한다', 's', '음수를 더해도 두 점이 똑같이 왼쪽으로 옮겨질 뿐이에요.'), it('양변에서 −3을 뺀다', 's', '−3을 빼는 것은 3을 더하는 것과 같아요.'), it('양변에 6을 곱한다', 's', '6a &lt; 6b'), it('양변에 −6을 곱한다', 'f', '−6a &gt; −6b'), it('양변을 −2로 나눈다', 'f', '음수로 나눌 때도 방향이 바뀌어요.'), it('양변을 8로 나눈다', 's', fr('a', 8) + ' &lt; ' + fr('b', 8)), it('양변에 −' + fr(1, 3) + '을 곱한다', 'f', '−' + fr(1, 3) + '은 음수라서 방향이 바뀌어요.'), it('양변에 −1을 곱하고 2를 더한다', 'f', '−a + 2 &gt; −b + 2. 방향은 −1을 곱할 때 바뀌어요.'), it('양변에 3을 곱하고 10을 뺀다', 's', '3a − 10 &lt; 3b − 10')] });
        box.append(g); return null;
      }
      show(0);
      return () => { off && off(); };
    },
  });

  /* ---------- 해를 그린 수직선: 금속 자 + 색 막대 ---------- */
  function rayLine(g, o) { /* o: x0(0의 위치), S(간격), y, lo, hi, v, op, col */
    const X = (v) => o.x0 + v * o.S, L = X(o.lo) - 14, R = X(o.hi) + 14, y = o.y;
    g.append(s('rect', { x: L, y: y - 7, width: R - L, height: 14, rx: 7, fill: A3.mat.wood('#e6cd98'), filter: 'url(#jm-sh)' }), s('line', { x1: L, x2: R, y1: y, y2: y, stroke: '#1d3a5c', 'stroke-width': 3.2, 'stroke-linecap': 'round' }));
    if (o.v != null && o.op) {
      const right = o.op === '>' || o.op === '≥', xe = right ? R + 6 : L - 6, xv = X(o.v), col = o.col || '#d9674f';
      g.append(s('path', { d: 'M' + xv + ',' + (y - 6) + ' V' + (y - 44) + ' H' + xe + ' V' + (y - 6) + ' Z', fill: col, opacity: .2 }), s('path', { d: 'M' + xv + ',' + (y - 6) + ' V' + (y - 44) + ' H' + (xe + (right ? -10 : 10)), fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-linejoin': 'round' }), s('path', { d: 'M' + (xe + (right ? 8 : -8)) + ',' + (y - 44) + ' l' + (right ? -20 : 20) + ',-10 v20 Z', fill: col, filter: 'url(#jm-sh)' }));
    }
    for (let v = o.lo; v <= o.hi; v++) { g.append(s('line', { x1: X(v), x2: X(v), y1: y - 9, y2: y + 9, stroke: '#1d3a5c', 'stroke-width': v ? 3 : 4.5, 'stroke-linecap': 'round' })); T(g, X(v), y + 36, mn(v), { sz: 21, halo: '#fff', c: v === o.v ? '#b8321f' : '#16304e' }); }
    if (o.v != null && o.op) dot(g, X(o.v), y, /[≤≥]/.test(o.op), o.col || '#d9674f', 12);
    return X;
  }
  function dot(g, x, y, fill, col, r) { g.append(M.d3.shadow(x + 2, y + 10, r, 3.5, .3)); if (fill) g.append(s('circle', { cx: x, cy: y, r, fill: M.d3.ball(col), 'data-d3': 1, stroke: '#fff', 'stroke-width': 1.5 })); else g.append(s('circle', { cx: x, cy: y, r: r - 1, fill: '#fdfdfd', 'data-d3': 1, stroke: col, 'stroke-width': 5 })); }

  /* ================= 4. 수직선에 해 나타내기 ================= */
  const LINE = [
    { t: '온실의 기온이 <b>3 ℃보다 낮아지면</b> 난방기가 켜져요. 난방기가 켜지는 기온 x ℃는?', v: 3, op: '<', f: (x) => x < 3, w: '3 ℃일 때는 아직 켜지지 않아요.' },
    { t: '이 잠수 장비는 수면(0 m)에서 아래로 4 m, 즉 <b>−4 m까지만</b> 내려갈 수 있어요. 장비가 있을 수 있는 높이 x m는? (물 위로는 자유롭게 올라와요)', v: -4, op: '≥', f: (x) => x >= -4, w: '−4 m는 갈 수 있는 곳이에요.' },
    { t: '아이스크림 창고의 온도 x ℃는 <b>−5 ℃ 이하</b>여야 해요.', v: -5, op: '≤', f: (x) => x <= -5, w: '−5 ℃도 괜찮아요. 더 차가운 쪽은 왼쪽이에요.' },
    { t: '이 꽃은 기온이 <b>1 ℃를 넘는</b> 날에만 꽃잎을 펴요. 꽃잎이 펴지는 기온 x ℃는?', v: 1, op: '>', f: (x) => x > 1, w: '딱 1 ℃이면 펴지지 않아요.' },
    { t: '일차부등식 <b>x + 4 &lt; 6</b>의 해', v: 2, op: '<', f: (x) => x + 4 < 6, w: '4를 이항하면 x &lt; 2예요.' },
    { t: '일차부등식 <b>3x ≥ −9</b>의 해', v: -3, op: '≥', f: (x) => 3 * x >= -9, w: '양수 3으로 나누면 방향은 그대로예요. x ≥ −3' },
    { t: '일차부등식 <b>−2x &lt; 8</b>의 해', v: -4, op: '>', f: (x) => -2 * x < 8, w: '음수 −2로 나누면 방향이 바뀌어요. x &gt; −4' },
    { t: '일차부등식 <b>5 − x ≥ 1</b>의 해', v: 4, op: '≤', f: (x) => 5 - x >= 1, w: '−x ≥ −4에서 양변을 −1로 나누면 x ≤ 4예요.' },
  ];
  M.reg('g2u3a4', {
    unit: U, sec: 2, order: 1, page: 74, kind: 'op', title: '속이 빈 점, 속이 찬 점: 해를 수직선에',
    scene: { icon: '◦', tag: '온실과 창고의 온도 표시', html: '온실 관리자는 “몇 도일 때 난방기가 켜지는지”를 벽에 수직선으로 그려 두려고 해요. 해가 무수히 많아서 하나씩 적을 수는 없으니, <b>점 하나와 화살표 하나</b>로 나타내요.', q: '경계인 수가 들어가는지 안 들어가는지는 그림에서 어떻게 구별할까?' },
    concept: '<ul><li>해가 x &gt; a 또는 x &lt; a이면 수직선에서 a인 점을 <b>속이 빈 점(○)</b>으로 나타내요. a는 해가 아니에요.</li><li>해가 x ≥ a 또는 x ≤ a이면 a인 점을 <b>속이 찬 점(●)</b>으로 나타내요. a도 해예요.</li><li>x가 더 크면 오른쪽, 더 작으면 왼쪽으로 화살표를 그려요.</li><li>정수뿐 아니라 그 사이의 모든 수가 해예요.</li></ul>',
    notes: { ask: ['x = 2.9는 x &lt; 3의 해인가요? 2.99는요?', '속이 빈 점을 속이 찬 점으로 바꾸면 해에 어떤 수 하나가 더 들어가나요?'], err: ['부등호의 모양만 보고 화살표 방향을 정함 (3 &lt; x를 왼쪽으로 그림)', '−2x &lt; 8의 해를 x &lt; −4로 그림'], min: 10 },
    mount(el) {
      let i = 0, v = 0, right = true, fill = false, tested = new Map(); const done = new Set();
      const svg = M.svg(860, 330), q = h('div', { class: 'infobox', style: { fontSize: '1.3rem' } }), ex = h('div', { class: 'g3-expr' }), fb = h('div', { class: 'g3-fb' }), dots = h('div', { class: 'g3-dots' }), ctl = h('div');
      const OP = () => (right ? (fill ? '≥' : '>') : fill ? '≤' : '<'), S = 58, X0 = 430, Y = 222;
      const base = s('g'), hd = s('g', { class: 'handle' }); svg.append(s('rect', { x: 0, y: 0, width: 860, height: 330, fill: M.d3.face('#f3f9fe') }), base, hd);
      M.drag(svg, hd, (p) => { const n = Math.max(-6, Math.min(6, Math.round((p.x - X0) / S))); if (n !== v) { v = n; draw(); } });
      const say = (t, c) => { fb.className = 'g3-fb ' + (c || ''); fb.innerHTML = t; };
      function load(k) { i = k; v = 0; right = true; fill = false; tested = new Map(); say('점을 끌어 경계에 놓고, 점의 종류와 방향을 정해요. 눈금 위의 상자를 누르면 그 수가 해인지 시험해 볼 수 있어요.'); draw(); }
      /* 정답이면 경계에서 해가 있는 쪽으로 별이 달린다 */
      function sweep() {
        const x0 = X0 + v * S, x1 = X0 + (right ? 1 : -1) * 6.3 * S; A3.win(svg, x0, Y, { r: 60 }); if (A3.quiet()) return; const st = s('circle', { cx: x0, cy: Y - 44, r: 10, fill: M.d3.ball('#ffd43b'), 'data-d3': 1, 'pointer-events': 'none' }); svg.append(st); let q0 = 0;
        A3.tween(850, (p) => { const xx = x0 + (x1 - x0) * p; st.setAttribute('cx', xx); if (p - q0 > .2) { q0 = p; A3.burst(svg, xx, Y - 44, { kind: 'spark', c: '#ffd970', n: 5, spread: 40, ms: 600 }); } }, 'inout', () => { st.remove(); if (svg.isConnected) A3.burst(svg, x1, Y - 44, { kind: 'star', n: 7, spread: 70, size: 8 }); });
      }
      function test(n) { tested.has(n) ? tested.delete(n) : tested.set(n, LINE[i].f(n)); draw(); }
      function check() {
        const L = LINE[i]; if (v === L.v && OP() === L.op) { done.add(i); say('<b>맞아요.</b> ' + L.w, 'g'); M.cheer(done.size === LINE.length ? '8개를 모두 나타냈어요!' : '정답!'); draw(); sweep(); return; }
        const inS = (n) => cmp(n, OP(), v); let bad = null; for (let n = -6; n <= 6; n++) if (inS(n) !== L.f(n) && (bad == null || Math.abs(n - L.v) < Math.abs(bad - L.v))) bad = n;
        M.cheer('다시 살펴봐요', 'bad'); tested.set(bad, L.f(bad)); draw(); say('x = ' + mn(bad) + '일 때를 볼까요? 조건에는 <b>' + (L.f(bad) ? '맞는데 그림에서 빠졌어요' : '맞지 않는데 그림에 들어 있어요') + '</b>.', 'r');
      }
      function draw() {
        const L = LINE[i]; q.innerHTML = '<b>' + (i + 1) + '.</b> ' + L.t; M.clear(base);
        const X = rayLine(base, { x0: X0, S, y: Y, lo: -6, hi: 6, v, op: OP() });
        for (let n = -6; n <= 6; n++) { const t = tested.get(n), g = s('g', { style: { cursor: 'pointer' }, onclick: () => test(n) }); g.append(M.d3.box(X(n) - 20, 62, 36, 34, 7, t == null ? '#b3cfe7' : t ? '#46b981' : '#8f9eab')); T(g, X(n) - 2, 86, t == null ? '?' : t ? '○' : '✕', { sz: 20, c: t == null ? '#486075' : '#fff' }); if (t != null) g.append(s('line', { x1: X(n), x2: X(n), y1: 100, y2: Y - 14, stroke: t ? '#35a874' : '#8f9eab', 'stroke-width': 3, 'stroke-dasharray': '3 7', 'stroke-linecap': 'round' })); base.append(g); }
        T(base, 430, 38, '수 하나씩 시험하기 (○ 해예요, ✕ 해가 아니에요)', { sz: 18, c: SUB });
        M.clear(hd); hd.setAttribute('transform', 'translate(' + X(v) + ',' + Y + ')'); hd.append(s('circle', { cx: 0, cy: 0, r: 26, fill: '#fff', opacity: .01, 'data-d3': 1 })); dot(hd, 0, 0, fill, '#d9674f', 17);
        M.clear(ex).append(h('span', { html: 'x ' + H(OP()) + ' ' + mn(v) }));
        M.clear(ctl).append(M.row(M.seg([{ label: '○ 속이 빈 점', value: false }, { label: '● 속이 찬 점', value: true }], fill, (z) => { fill = z; draw(); }), M.seg([{ label: '◀ 왼쪽', value: false }, { label: '오른쪽 ▶', value: true }], right, (z) => { right = z; draw(); }), h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('−1', () => { v = Math.max(-6, v - 1); draw(); }, 'sm'), h('b', null, '경계 옮기기'), M.btn('+1', () => { v = Math.min(6, v + 1); draw(); }, 'sm'))));
        M.clear(dots).append(...LINE.map((_, k) => h('button', { class: (k === i ? 'on' : '') + (done.has(k) ? ' ok' : ''), onclick: () => load(k) }, k + 1)));
      }
      el.append(q, h('div', { class: 'svgbox', style: { margin: '12px 0' } }, svg), ctl, h('div', { style: { height: '12px' } }), M.row(h('div', { style: { flex: '0 1 280px' } }, ex), h('div', { style: { flex: '1 1 320px' } }, fb)), h('div', { class: 'ctrls' }, M.btn('확인', check, 'primary'), M.btn('다음 문제 ▶', () => load((i + 1) % LINE.length)), dots));
      load(0);
    },
  });

  /* ================= 5. 일차부등식 단계 풀이 ================= */
  const px = (a, b) => M.poly([[a, 'x'], [b, '']]);
  const nice = (n) => mn(M.num(n, 2));
  const lcm = (a, b) => a * b / M.gcd(a, b);
  /* 정수 계수 꼴 Ax + B ? Cx + D 부터 끝까지 */
  function tail(A, B, C, D, op) {
    const k = A - C, m = D - B, v = m / k, steps = [];
    const mv = []; if (B) mv.push(mn(B)); if (C) mv.push(M.poly([[C, 'x']]));
    if (mv.length) steps.push({ st: 2, html: (C ? M.poly([[A, 'x'], [-C, 'x']]) : M.poly([[A, 'x']])) + ' ' + H(op) + ' ' + (B ? M.poly(D ? [[D, ''], [-B, '']] : [[-B, '']]) : mn(D)), note: mv.length === 2 ? mv[0] + (bat(B) ? '과 ' : '와 ') + mv[1] + '의 부호를 바꾸어 이항해요. 일차항은 좌변, 상수항은 우변이에요.' : mv[0] + '의 부호를 바꾸어 이항해요.' });
    if ((C && true) || (B && D)) steps.push({ st: 2, html: M.poly([[k, 'x']]) + ' ' + H(op) + ' ' + mn(m), note: '양변을 정리해요.' });
    let o = op;
    if (k !== 1) { o = k < 0 ? flip(op) : op; steps[steps.length - 1].ask = k; steps.push({ st: 3, html: 'x ' + H(o) + ' ' + mn(v), note: '양변을 ' + mn(k) + ro(k) + ' 나눠요. ' + (k < 0 ? '<b style="color:#b8321f">음수로 나누므로 부등호의 방향이 바뀌어요.</b>' : '양수로 나누므로 부등호의 방향은 그대로예요.') }); }
    const inn = o === '<' || o === '≤' ? v - 1 : v + 1, l = A * inn + B, r = C * inn + D;
    const last1 = steps[steps.length - 1]; last1.sol = { v, op: o }; last1.note += '<br>확인: x = ' + mn(inn) + '이면 ' + mn(l) + ' ' + H(op) + ' ' + mn(r) + ', 참이에요.';
    last1.note = last1.note.replace('x = ' + mn(inn) + '이면', 'x = ' + mn(inn) + (bat(inn) ? '이면' : '면'));
    return steps;
  }
  const pickOp = () => M.pick(SYM);
  const wrap = (kind, html, pre, A, B, C, D, op, note) => ({ kind, head: { html, note, st: -1 }, steps: pre.concat(tail(A, B, C, D, op)), chk: { A, B, C, D, op } });
  const MAKE = {
    neg: (o) => { const z = o || (() => { let A, B, C, D; do { A = M.rand(1, 4); C = A + M.rand(2, 5); B = M.pick([-9, -7, -5, -3, 4, 5, 6, 8]); D = B + (A - C) * M.pick([-4, -3, -2, 2, 3, 4]); } while (D === 0); return [A, B, C, D, pickOp()]; })(); const [A, B, C, D, op] = z; return wrap('neg', px(A, B) + ' ' + H(op) + ' ' + px(C, D), [], A, B, C, D, op, '일차항은 좌변으로, 상수항은 우변으로 모아요.'); },
    par: (o) => { const z = o || (() => { let p, q0, C, v; do { p = M.rand(2, 4); q0 = M.pick([-5, -4, -3, -2, 1, 2, 3, 4]); C = M.rand(1, 6); v = M.pick([-5, -4, -3, -2, 2, 3, 4, 5]); } while (p === C || (p - C) * v + p * q0 === 0); return [p, q0, C, (p - C) * v + p * q0, pickOp()]; })(); const [p, q0, C, D, op] = z; return wrap('par', p + '(x ' + (q0 < 0 ? '− ' + -q0 : '+ ' + q0) + ') ' + H(op) + ' ' + px(C, D), [{ st: 0, html: px(p, p * q0) + ' ' + H(op) + ' ' + px(C, D), note: '분배법칙으로 괄호를 먼저 풀어요. ' + p + ' × ' + (q0 < 0 ? '(' + mn(q0) + ')' : q0) + ' = ' + mn(p * q0) + '도 빠뜨리지 않아요.' }], p, p * q0, C, D, op, '괄호가 있으면 먼저 괄호를 풀어요.'); },
    dec: (o) => { const z = o || (() => { let A, B, C, D; do { A = M.rand(1, 9); C = M.rand(1, 9); B = M.pick([-18, -14, -12, -8, -6, 5, 6, 9, 12]); D = B + (A - C) * M.pick([-6, -5, -4, -3, 3, 4, 5, 6]); } while (Math.abs(A - C) < 2 || D === 0 || Math.abs(D) > 30); return [A, B, C, D, pickOp()]; })(); const [A, B, C, D, op] = z; const e = (a, b) => nice(a / 10).replace('−', '−') + 'x ' + (b < 0 ? '− ' : '+ ') + M.num(Math.abs(b) / 10); return wrap('dec', e(A, B) + ' ' + H(op) + ' ' + e(C, D), [{ st: 1, html: px(A, B) + ' ' + H(op) + ' ' + px(C, D), note: '양변의 모든 항에 10을 곱해서 계수를 정수로 고쳐요. 10은 양수이므로 부등호의 방향은 그대로예요.' }], A, B, C, D, op, '계수가 소수이면 양변에 10, 100, …을 곱해서 정수로 고쳐요.'); },
    fra: (o) => { const z = o || (() => { let m, n, a, c, b, d, L, k, v; do { [m, n] = M.pick([[2, 3], [3, 2], [2, 5], [4, 6], [3, 4], [4, 3], [6, 4], [3, 6]]); a = M.pick([1, 1, m - 1]); c = M.pick([1, 1, n - 1]); b = M.rand(-3, 3); d = M.rand(-3, 3); L = lcm(m, n); k = L * a / m - L * c / n; v = L * (d - b) / k; } while (!b || !d || !k || !Number.isInteger(v) || v === 0 || Math.abs(v) > 15 || M.gcd(a, m) > 1 || M.gcd(c, n) > 1); return [a, m, b, c, n, d, pickOp()]; })(); const [a, m, b, c, n, d, op] = z, L = lcm(m, n), A = L * a / m, C = L * c / n; const e = (p, q0, r) => fr(p, q0) + 'x ' + (r < 0 ? '− ' + -r : '+ ' + r); return wrap('fra', e(a, m, b) + ' ' + H(op) + ' ' + e(c, n, d), [{ st: 1, html: px(A, L * b) + ' ' + H(op) + ' ' + px(C, L * d), note: '분모 ' + m + wa(m) + ' ' + n + '의 최소공배수 ' + L + eul(L) + ' 양변의 모든 항에 곱해요. 상수항에도 곱하는 것을 잊지 않아요.' }], A, L * b, C, L * d, op, '계수가 분수이면 분모의 최소공배수를 곱해서 정수로 고쳐요.'); },
  };
  M._g3make = MAKE;
  M.reg('g2u3a5', {
    unit: U, sec: 2, order: 2, page: 75, kind: 'step', title: '일차부등식 풀이 순서: 언제 방향을 바꿀까?',
    scene: { icon: '≷', tag: '풀이 순서 카드', html: '일차부등식은 일차방정식처럼 풀면 되지만, 딱 한 군데에서 꼭 멈춰 생각해야 해요. 풀이를 한 줄씩 열어 보면서 <b>부등호의 방향이 바뀌는 줄</b>을 미리 맞혀 봐요.', q: '괄호, 소수, 분수가 섞인 부등식은 무엇부터 손대야 편할까?' },
    concept: '<ol><li>괄호가 있으면 먼저 괄호를 풀어요.</li><li>계수가 소수이면 10의 거듭제곱을, 분수이면 분모의 최소공배수를 양변에 곱해 정수로 고쳐요.</li><li>일차항은 좌변으로, 상수항은 우변으로 이항하여 ax &lt; b, ax &gt; b, ax ≤ b, ax ≥ b (a ≠ 0) 중 하나의 꼴로 정리해요.</li><li>양변을 a로 나눠요. <b>a가 음수이면 부등호의 방향이 바뀌어요.</b></li></ol>',
    notes: { ask: ['이항할 때는 왜 부등호의 방향이 그대로인가요?', '일차항을 우변으로 모으면 음수로 나누지 않고도 풀 수 있을까요?'], err: ['−2x &lt; 8에서 방향을 바꾸지 않고 x &lt; −4로 답함', '분수 계수를 고칠 때 상수항에는 최소공배수를 곱하지 않음'], min: 15 },
    mount(el) {
      const NM = { neg: '이항하고 나누기', par: '괄호', dec: '소수 계수', fra: '분수 계수' };
      let cur = { neg: MAKE.neg([2, -7, 5, 5, '<']), par: MAKE.par([3, -2, 5, -14, '<']), dec: MAKE.dec([2, -6, 5, 12, '≤']), fra: MAKE.fra([1, 2, -1, 1, 3, 1, '≥']) };
      let key = 'neg', stp = null; const host = h('div'), seg = h('div', { class: 'ctrls', style: { marginTop: 0 } });
      const TODO = ['괄호 풀기', '계수를 정수로 고치기', '이항하고 정리하기', 'x의 계수로 나누기'];
      function side(box, P, si) {
        M.clear(box); const all = [P.head].concat(P.steps), now = all[si].st;
        const need = TODO.map((_, k) => P.steps.some((x) => x.st === k));
        box.append(h('ul', { class: 'g3-todo' }, TODO.map((t, k) => (need[k] ? h('li', { class: k === now ? 'on' : k < now ? 'done' : '' }, (k < now ? '✓ ' : '') + t) : null))));
        const S0 = all[si];
        if (S0.ask != null) { const out = h('div', { class: 'g3-fb', style: { marginTop: '8px' } }, '하나를 고른 뒤 다음 단계로 넘어가요.'); const k = S0.ask; const go = (f) => { const g = f === (k < 0); out.className = 'g3-fb ' + (g ? 'g' : 'r'); out.innerHTML = g ? '맞아요. 나누는 수 ' + mn(k) + (bat(k) ? '은 ' : '는 ') + (k < 0 ? '음수예요.' : '양수예요.') : '나누는 수 ' + mn(k) + '의 부호를 다시 봐요.'; }; box.append(h('div', { class: 'g3-fb' }, h('b', null, '이제 양변을 ' + mn(k) + ro(k) + ' 나눠요. 부등호의 방향은?'), h('div', { class: 'g3-tiles', style: { marginTop: '8px' } }, h('button', { class: 'g3-t', onclick: () => go(false) }, '그대로'), h('button', { class: 'g3-t', onclick: () => go(true) }, '바뀐다'))), out); }
        if (S0.sol) { const svg = M.svg(420, 170), v = S0.sol.v; svg.append(s('rect', { x: 0, y: 0, width: 420, height: 170, fill: M.d3.face('#f3f9fe') })); rayLine(svg, { x0: 210 - v * 48, S: 48, y: 100, lo: v - 3, hi: v + 3, v, op: S0.sol.op }); box.append(h('div', { class: 'g3-expr', style: { marginBottom: '10px' } }, h('span', { html: 'x ' + H(S0.sol.op) + ' ' + mn(v) })), h('div', { class: 'svgbox' }, svg)); }
      }
      function draw() {
        if (stp) stp.cleanup(); M.clear(seg).append(M.seg(Object.keys(NM).map((k) => ({ label: NM[k], value: k })), key, (k) => { key = k; draw(); }), M.btn('이 유형으로 새 문제', () => { cur[key] = MAKE[key](); draw(); }, 'primary'));
        const P = cur[key]; stp = M.stepper([{ title: NM[key], steps: [P.head].concat(P.steps).map((x) => ({ html: x.html, note: x.note })), onStep: (si, sd) => side(sd, P, si) }], { side: true });
        M.clear(host).append(stp.el);
      }
      el.append(seg, host); draw();
      return () => stp && stp.cleanup();
    },
  });

  /* ================= 6. 몇 명부터 단체권이 유리할까 ================= */
  M.reg('g2u3a6', {
    unit: U, sec: 2, order: 3, page: 77, kind: 'op', title: '몇 명부터 단체 입장권이 더 쌀까?',
    scene: { icon: '▥', tag: '과학관 매표소', html: '과학관 입장료는 한 사람에 6000원이에요. 20명 이상이면 단체 할인을 받을 수 있어요. 그런데 매표소 직원이 귀띔해 줘요. “<b>20명이 안 돼도 20명분 단체권을 사는 게 더 쌀 때</b>가 있어요.”', q: '몇 명부터 20명분 단체권을 사는 편이 유리할까?' },
    concept: '<ol><li><b>미지수 정하기</b>: 구하려는 사람 수를 x라 해요.</li><li><b>부등식 세우기</b>: (x명의 개인 요금) &gt; (단체권 요금)</li><li><b>부등식 풀기</b>: 일차부등식을 풀어요.</li><li><b>확인하기</b>: x는 자연수이므로 해 중에서 문제의 뜻에 맞는 수를 골라요.</li></ol><p>“유리하다”는 돈이 <b>더 적게</b> 든다는 뜻이라 같은 금액일 때는 들어가지 않아요. 그래서 등호가 없는 부등호를 써요.</p>',
    notes: { ask: ['두 막대의 높이가 같아지는 순간은 유리한 때인가요?', 'x &gt; 16인데 왜 답은 17명부터인가요?'], err: ['경계인 16명을 답으로 씀', '단체권 요금을 x명분으로 계산함 (20명분을 사야 함)'], min: 15 },
    mount(el) {
      let mode = 'g', off = 20, fee = 3000, x = 5, flag = null; let seen = new Set(), showSol = false, back = null, won1 = false; const who = A3.PEOPLE.seoa({ h: 148 }); who.setAttribute('transform', 'translate(424,364)');
      const svg = M.svg(760, 420), strip = h('div', { class: 'g3-strip' }), msg = h('div', { class: 'g3-fb' }), sol = h('div', { class: 'panel g3-solve' }), opt = h('div'), slb = h('div'), key = h('div', { class: 'g3-key' });
      const C = () => mode === 'g' ? { n1: '한 사람씩 사기', n2: '20명분 단체권', a: (v) => 6000 * v, b: () => 6000 * 20 * (100 - off) / 100, max: 19, top: 120000, u: '명', w: '사람 수' } : { n1: '비회원 (장당 100원)', n2: '회원 (가입비 + 장당 40원)', a: (v) => 100 * v, b: (v) => fee + 40 * v, max: 90, top: 10000, u: '장', w: '인쇄할 장수' };
      const st = (v) => { const c = C(), d = c.a(v) - c.b(v); return d < 0 ? 'a' : d > 0 ? 'b' : 'e'; };
      const edge = () => (mode === 'g' ? 20 * (100 - off) / 100 : fee / 60);
      let sl;
      function setup() {
        x = mode === 'g' ? 5 : 10; flag = null; won1 = false; seen = new Set([x]); showSol = false; const c = C();
        M.clear(opt).append(mode === 'g' ? M.seg([10, 20, 30].map((v) => ({ label: v + '% 할인', value: v })), off, (v) => { off = v; setup(); }) : M.seg([1800, 3000, 4200].map((v) => ({ label: '가입비 ' + won(v), value: v })), fee, (v) => { fee = v; setup(); }));
        sl = M.slider({ label: c.w + ' x', min: 1, max: c.max, step: 1, value: x, fmt: (v) => v + c.u, onInput: (v) => { x = v; seen.add(v); draw(); } }); M.clear(slb).append(sl.el);
        M.clear(key).append(h('span', null, h('i', { style: { background: '#5b8def' } }), '한 사람씩 사는 게 쌈'), h('span', null, h('i', { style: { background: '#8d7cc9' } }), '같음'), h('span', null, h('i', { style: { background: '#ef9a4b' } }), (mode === 'g' ? '단체권이' : '회원이') + ' 쌈'));
        if (mode === 'p') key.firstChild.lastChild.textContent = '비회원이 쌈'; draw();
      }
      function bar(cx, val, c, name, col, win) {
        const Y = 356, hh = val / c.top * 270, w = 118, x0 = cx - w / 2;
        svg.append(M.d3.shadow(cx + 14, Y + 4, w * .68, 9, .38)); if (win) svg.append(s('rect', { x: x0 - 16, y: Y - hh - 56, width: w + 58, height: hh + 60, rx: 18, fill: '#ffe9a8', opacity: .6, filter: 'url(#jm-blur)' }));
        svg.append(M.d3.box(x0, Y - hh, w, hh, 30, col)); const seg0 = mode === 'g' ? 6000 : 1000; for (let v = seg0; v < val - 1; v += seg0) { const yy = Y - v / c.top * 270; svg.append(s('path', { d: 'M' + x0 + ',' + yy + ' h' + w + ' l30,-18', fill: 'none', stroke: '#fff', 'stroke-width': 1.2, opacity: .45 })); }
        svg.append(s('rect', { x: x0 + 6, y: Y - hh, width: 10, height: hh, fill: '#fff', opacity: .22 }));
        T(svg, cx + 12, Y - hh - 27, won(val), { sz: 25, halo: '#f8fbfd', c: win ? '#0b7a50' : INK }); T(svg, cx + 8, 389, name, { sz: 18, halo: '#fff' });
      }
      function draw() {
        const c = C(), a = c.a(x), b = c.b(x), t = st(x); M.clear(svg); if (back) svg.append(back); else back = floor(svg, 760, 420, 340);
        const top = c.top; for (let v = 0; v <= top; v += top / 4) { const yy = 356 - v / top * 270; svg.append(s('line', { x1: 92, x2: 740, y1: yy, y2: yy, class: 'gl gl5' })); T(svg, 86, yy + 6, M.num(v).replace(/\B(?=(\d{3})+$)/g, ','), { a: 'end', sz: 19, c: '#16304e', halo: '#fff' }); } svg.append(s('line', { x1: 92, x2: 92, y1: 74, y2: 356, class: 'ax' }), s('line', { x1: 90, x2: 740, y1: 356, y2: 356, class: 'ax' })); T(svg, 92, 60, '(원)', { a: 'end', sz: 18, c: '#16304e', halo: '#fff' });
        const yb = 356 - b / top * 270; bar(250, a, c, c.n1, '#5b8def', t === 'a'); bar(560, b, c, c.n2, '#ef9a4b', t === 'b');
        svg.append(s('line', { x1: 100, x2: 740, y1: yb, y2: yb, stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '10 7' }), who); who.look(t === 'a' ? -.8 : t === 'b' ? .8 : 0).pose(t === 'a' ? 'pointL' : t === 'b' ? 'point' : 'think').face(t === 'e' ? 'wow' : 'smile');
        M.clear(strip); for (let v = 1; v <= c.max; v++) strip.append(h('i', { title: v + c.u, class: (seen.has(v) ? st(v) : '') + (v === x ? ' cur' : '') + (v === flag ? ' flag' : ''), onclick: () => { x = v; sl.set(v); seen.add(v); draw(); } }));
        const df = Math.abs(a - b), nm = mode === 'g' ? '단체권' : '회원 가입';
        let tx = t === 'a' ? '<b>' + x + c.u + '</b>: 아직은 ' + (mode === 'g' ? '한 사람씩 사는 것' : '비회원') + '이 ' + won(df) + ' 더 싸요.' : t === 'e' ? '<b>' + x + c.u + '</b>: 두 금액이 똑같아요. 아직 더 싼 것은 아니에요.' : '<b>' + x + c.u + '</b>: ' + nm + '이 ' + won(df) + ' 더 싸요.';
        if (flag != null && seen.has(edge()) && seen.has(edge() + 1)) { const hit = flag === edge() + 1; if (hit) who.pose('cheer').face('happy'); if (hit && !won1) { won1 = true; A3.win(svg, 424, 240, { r: 120 }); A3.burst(svg, 572, 356 - b / top * 270, { kind: 'star', n: 8, spread: 90, size: 9 }); } }
        if (flag != null && seen.has(edge()) && seen.has(edge() + 1)) tx += '<br>' + (flag === edge() + 1 ? '<b>예상한 ' + flag + c.u + '부터가 맞았어요!</b>' : '예상은 ' + flag + c.u + ', 실제로 역전되는 것은 <b>' + (edge() + 1) + c.u + '</b>부터예요.');
        msg.className = 'g3-fb ' + (t === 'b' ? 'g' : ''); msg.innerHTML = tx;
        M.clear(sol); sol.append(h('div', { class: 'ptitle' }, '부등식으로 확인하기'));
        if (!showSol) sol.append(h('p', { style: { fontSize: '1.05rem' } }, '막대로 찾은 답을 부등식으로도 구해 봐요.'), M.btn('부등식 풀이 보기', () => { showSol = true; draw(); }, 'sm'));
        else { const e = edge(), B = c.b(0); const ln = mode === 'g' ? [['6000x &gt; ' + B, '개인 요금 &gt; 단체권 요금 (6000 × 20 × ' + M.num((100 - off) / 100) + ' = ' + B + ')'], ['x &gt; ' + e, '양변을 6000으로 나눠요'], [(e + 1) + '명부터 유리해요', 'x는 자연수예요']] : [['100x &gt; ' + fee + ' + 40x', '비회원 요금 &gt; 회원 요금'], ['60x &gt; ' + fee, '40x를 이항하여 정리해요'], ['x &gt; ' + e, '양변을 60으로 나눠요'], [(e + 1) + '장부터 유리해요', 'x는 자연수예요']]; ln.forEach(([p, q]) => sol.append(h('p', { html: p + '<small>' + q + '</small>' }))); }
      }
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, M.seg([{ label: '과학관 단체권', value: 'g' }, { label: '인쇄 가게 회원권', value: 'p' }], mode, (v) => { mode = v; setup(); }), opt),
        M.row(h('div', { class: 'col', style: { flex: '1.5', minWidth: '300px' } }, h('div', { class: 'svgbox' }, svg), slb), M.col(M.btn('지금 x부터 유리할 것 같아요 (예상 표시)', () => { flag = x; draw(); }), msg, h('div', { style: { paddingTop: '26px' } }, strip), key, sol)));
      setup();
    },
  });

  /* ================= 7. 보스 퀴즈 ================= */
  M.reg('g2u3a7', {
    unit: U, sec: 3, order: 1, page: 81, kind: 'quiz', title: 'Ⅲ단원 보스 퀴즈: 조건을 뚫어라',
    scene: { icon: '★', tag: '마지막 관문', html: '표지판 번역, 번호 공, 저울, 수직선, 요금 비교까지 모두 지나왔어요. 이제 한 문제씩 풀어 마지막 문을 열어요.', q: '부등호의 방향이 바뀌는 문제를 놓치지 않을 수 있을까?' },
    concept: '<ul><li>부등식의 해: 부등식이 참이 되게 하는 x의 값</li><li>양변에 음수를 곱하거나 양변을 음수로 나눌 때만 부등호의 방향이 바뀌어요.</li><li>일차부등식 풀이: 괄호 풀기 → 계수를 정수로 → 이항하여 정리 → x의 계수로 나누기</li><li>활용 문제는 구한 해가 문제의 뜻에 맞는지 꼭 확인해요.</li></ul>',
    notes: { ask: ['틀린 보기는 어떤 실수에서 나온 답일까요?', '답을 구한 뒤 어떤 수를 넣어 확인하면 좋을까요?'], err: ['음수로 나눌 때 방향을 바꾸지 않음', '활용 문제에서 자연수 조건과 경계를 확인하지 않음'], min: 15 },
    mount(el) {
      const line = (v, op) => { const g = M.svg(520, 130); g.append(s('rect', { x: 0, y: 0, width: 520, height: 130, rx: 12, fill: '#f3f9fe' })); rayLine(g, { x0: 260 - v * 62, S: 62, y: 74, lo: v - 3, hi: v + 3, v, op }); g.style.maxWidth = '560px'; return g.outerHTML; };
      el.append(M.quiz([
        { q: '“이 다리는 무게가 12톤을 <b>넘는</b> 차는 건널 수 없어요.” 건널 수 있는 차의 무게를 x톤이라 할 때, 알맞은 부등식은?', choices: ['x &lt; 12', 'x ≤ 12', 'x &gt; 12', 'x ≥ 12'], a: 1, ex: '넘지만 않으면 되므로 딱 12톤인 차도 건널 수 있어요. x ≤ 12' },
        { q: 'x의 값이 −1, 0, 1, 2일 때, 부등식 3x − 1 &lt; x + 1의 해를 모두 구하면?', choices: ['−1', '0', '−1, 0', '−1, 0, 1'], a: 2, ex: 'x = −1이면 −4 &lt; 0, x = 0이면 −1 &lt; 1로 참이에요. x = 1이면 2 &lt; 2라서 거짓, x = 2이면 5 &lt; 3도 거짓이에요.' },
        { q: 'a &lt; b일 때, 옳은 것은?', choices: ['a − 5 &gt; b − 5', '−2a &lt; −2b', fr('a', 3) + ' &gt; ' + fr('b', 3), '4 − a &gt; 4 − b'], a: 3, ex: 'a &lt; b의 양변에 −1을 곱하면 −a &gt; −b, 양변에 4를 더하면 4 − a &gt; 4 − b예요.' },
        { q: '다음 중 일차부등식인 것은?', choices: ['2x + 1 &gt; x − 3', '4x − 1 = 7', '3x + 2 &lt; 3x + 5', '5 &gt; 2'], a: 0, ex: '모든 항을 좌변으로 이항하면 x + 4 &gt; 0이라 (일차식) &gt; 0 꼴이에요. 3x + 2 &lt; 3x + 5는 정리하면 −3 &lt; 0이라서 x가 남지 않아요.' },
        { q: '일차부등식 7 − 2x ≤ 15의 해는?', choices: ['x ≤ −4', 'x ≥ 4', 'x ≥ −4', 'x ≤ 4'], a: 2, ex: '−2x ≤ 8의 양변을 −2로 나누면 방향이 바뀌어 x ≥ −4예요.' },
        { q: '다음 수직선이 나타내는 해를 가지는 부등식은?', fig: line(3, '<'), choices: ['x + 2 ≤ 5', '2x &lt; 6', '−x &lt; −3', '3x &gt; 9'], a: 1, ex: '3인 점이 속이 비어 있고 왼쪽을 향하므로 x &lt; 3이에요. 2x &lt; 6의 양변을 2로 나누면 x &lt; 3이에요.' },
        { q: '일차부등식 2(x − 3) &gt; 5x + 9의 해는?', choices: ['x &lt; −5', 'x &gt; −5', 'x &lt; −4', 'x &gt; 5'], a: 0, ex: '2x − 6 &gt; 5x + 9, −3x &gt; 15이고 양변을 −3으로 나누면 x &lt; −5예요.' },
        { q: '일차부등식 ' + fr('x', 2) + ' − 1 &lt; ' + fr('x', 5) + ' + ' + fr(4, 5) + '의 해는?', choices: ['x &lt; 3', 'x &gt; 6', 'x &lt; ' + fr(3, 5), 'x &lt; 6'], a: 3, ex: '양변에 10을 곱하면 5x − 10 &lt; 2x + 8, 3x &lt; 18이므로 x &lt; 6이에요.' },
        { q: '무게가 300 g인 바구니에 한 개에 80 g인 귤을 담아 전체 무게가 1 kg 이하가 되게 하려고 해요. 귤은 최대 몇 개까지 담을 수 있을까요?', choices: ['7개', '8개', '9개', '10개'], a: 1, ex: '300 + 80x ≤ 1000, 80x ≤ 700, x ≤ 8.75이고 x는 자연수이므로 최대 8개예요.' },
        { q: '한 자루에 1200원인 펜을 온라인 가게에서는 900원에 팔아요. 온라인 가게의 배달료가 2400원일 때, 몇 자루부터 온라인 가게가 더 쌀까요?', choices: ['7자루', '8자루', '9자루', '10자루'], a: 2, ex: '1200x &gt; 900x + 2400, 300x &gt; 2400, x &gt; 8이에요. 8자루이면 금액이 같으므로 9자루부터 더 싸요.' },
      ]));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand, P = M.pick;
  if (M.genBank) M.genBank[U] = [
    () => { const a = R(2, 6), k = R(2, 9), b = R(1, 9); return { q: '일차부등식 ' + a + 'x + ' + b + ' &lt; ' + (a * k + b) + '의 해 중 가장 큰 정수는?', n: k - 1 }; },
    () => { const a = R(2, 5), k = R(1, 8), b = R(2, 9); return { q: '일차부등식 ' + b + ' − ' + a + 'x ≤ ' + mn(b - a * k) + '의 해 중 가장 작은 정수는?', n: k }; },
    () => { const p = R(3, 6), c = R(1, p - 1), b = R(1, 4), k = R(2, 8), d = (p - c) * k - p * b; return { q: p + '(x − ' + b + ') ≤ ' + M.poly([[c, 'x'], [d, '']]) + '의 해가 x ≤ □일 때, □에 알맞은 수는?', n: k }; },
    () => { const a = R(2, 5), n = R(3, 8), b = R(1, 7), e = R(0, a - 1); return { q: a + 'x + ' + b + ' ≤ ' + (a * n + b + e) + eul(a * n + b + e) + ' 만족시키는 자연수 x는 모두 몇 개인가?', n }; },
    () => { const a = R(2, 5), k = R(2, 6), b = R(1, 9); return { q: '일차부등식 ' + a + 'x − a &gt; ' + b + '의 해가 x &gt; ' + (k + b) + '일 때, 수 a의 값은?', n: a * (k + b) - b }; },
    () => { const w = P([50, 60, 70]), m = P([20, 25, 30, 40]), n = R(6, 14), e = R(0, 3) * 5; return { q: '몸무게가 ' + w + ' kg인 사람이 한 개에 ' + m + ' kg인 상자를 싣고 승강기를 타려고 한다. 전체 무게가 ' + (w + m * n + e) + ' kg 이하여야 할 때, 상자는 최대 몇 개까지 실을 수 있는가?', n }; },
    () => { const N = P([20, 30, 40]), d = P([10, 20, 30]), p = P([4000, 5000, 7000, 8000]); return { q: '한 사람의 입장료가 ' + p + '원이고, ' + N + '명 이상이면 ' + d + '%를 할인해 준다. ' + N + '명 미만인 단체가 ' + N + '명의 단체 입장권을 사는 것이 유리하려면 몇 명 이상이어야 하는가?', n: N * (100 - d) / 100 + 1 }; },
    () => { const a = R(2, 5), c = R(6, 9), k = R(2, 7), b = R(1, 9); return { q: '0.' + a + 'x + ' + M.num((b + (c - a) * k) / 10, 1) + ' &gt; 0.' + c + 'x + ' + M.num(b / 10, 1) + '의 해가 x &lt; □일 때, □에 알맞은 수는?', n: k }; },
  ];
  if (M.detectCases) M.detectCases.push(
    [U, '일차부등식 4 − 3x &lt; 10을 풀기', ['−3x &lt; 10 − 4', '−3x &lt; 6', 'x &lt; −2'], 2, '양변을 음수 −3으로 나누었으므로 부등호의 방향이 바뀌어야 해요.', 'x &gt; −2'],
    [U, '일차부등식 2(x − 4) ≥ 5x + 1을 풀기', ['2x − 4 ≥ 5x + 1', '−3x ≥ 5', 'x ≤ −' + fr(5, 3)], 0, '2를 괄호 안의 −4에도 곱해서 −8이 되어야 해요.', '2x − 8 ≥ 5x + 1, −3x ≥ 9이므로 x ≤ −3'],
    [U, '일차부등식 ' + fr('x', 3) + ' + 1 &gt; ' + fr('x', 2) + '를 풀기', ['양변에 6을 곱하면 2x + 1 &gt; 3x', '−x &gt; −1', 'x &lt; 1'], 0, '6을 상수항 1에도 곱해서 6이 되어야 해요.', '2x + 6 &gt; 3x, −x &gt; −6이므로 x &lt; 6'],
    [U, '일차부등식 0.3x − 1 ≤ 0.5x + 0.4를 풀기', ['양변에 10을 곱하면 3x − 10 ≤ 5x + 4', '−2x ≤ 14', 'x ≥ −7'], -1, '모든 항에 10을 곱했고, 음수로 나눌 때 부등호의 방향도 바꾸었어요.', 'x ≥ −7']);
  if (M.raidBank) M.raidBank.push(
    [U, '“x는 6보다 작지 않다”를 부등식으로 나타내면?', ['x ≥ 6', 'x &gt; 6', 'x ≤ 6', 'x &lt; 6'], 0],
    [U, 'a &gt; b일 때, 옳은 것은?', ['−3a &lt; −3b', 'a − 3 &lt; b − 3', '3a &lt; 3b', '3 + a &lt; 3 + b'], 0],
    [U, '일차부등식 −4x ≥ 12의 해는?', ['x ≤ −3', 'x ≥ −3', 'x ≤ 3', 'x ≥ 3'], 0],
    [U, '일차부등식 5x − 2 &lt; 3x + 6의 해는?', ['x &lt; 4', 'x &gt; 4', 'x &lt; 2', 'x &lt; 1'], 0]);
  if (M.gradeTasks) M.gradeTasks.push({ u: U, q: '한 송이에 1500원인 장미 몇 송이를 사서 2500원짜리 바구니에 담으려고 한다. 전체 금액이 20000원 이하가 되게 하려면 장미를 최대 몇 송이까지 살 수 있는지 구하시오.',
    a: ['장미를 x송이 산다고 하면 1500x + 2500 ≤ 20000', '1500x ≤ 17500', 'x ≤ 11.666…', '답: 12송이'],
    c: [['미지수를 정하고 부등식을 바르게 세웠다', 2, 1, '꽃값과 바구니값의 합이 20000원 이하라는 뜻이 식에 잘 나타났어요.'], ['부등식을 바르게 풀었다', 2, 1, '17500 ÷ 1500 = 11.666…이 맞아요.'], ['문제의 뜻에 맞는 답을 구했다', 1, 0, '12송이이면 18000 + 2500 = 20500(원)으로 20000원을 넘어요. x는 자연수이므로 최대 11송이예요.']] });
})();
