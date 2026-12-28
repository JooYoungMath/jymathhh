/* 1학년 Ⅳ. 좌표평면과 그래프 : 보물 지도, 드론, 물병, 산책길, 두레박, 젤리 판으로 두 수의 관계를 찾는 활동 */
(function () {
  const { h, s, fr } = M;
  const U = 'g1u4';
  const C = { a: '#d9541e', b: '#1f5fc4', g: '#11895c', p: '#7a45d6', gold: '#c98a2b', ink: '#112135', sub: '#475f73', red: '#c9372c' };
  const D = M.d3, mix = M.mixColor, mn = M.minus, A = M.art;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const T = (x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 18, 'font-weight': o.w || 800, fill: o.c || C.ink, 'pointer-events': 'none', text: t });
  const TH = (x, y, t, o = {}) => { const e = T(x, y, t, o); e.setAttribute('paint-order', 'stroke'); e.setAttribute('stroke', o.hc || '#fdfdfd'); e.setAttribute('stroke-width', 5); e.setAttribute('stroke-linejoin', 'round'); return e; };
  const ln = (x1, y1, x2, y2, c, w, o = {}) => s('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w || 3, 'stroke-dasharray': o.d, 'stroke-linecap': 'round', opacity: o.o });
  const P2 = (x, y) => '(' + mn(x) + ', ' + mn(y) + ')';
  /* 마지막 숫자를 읽는 소리에 맞춘 조사 */
  const jo = (n, a, b) => { const t = String(n).replace(/[^\d]/g, ''); return '013678'.includes(t[t.length - 1]) ? a : b; };
  const QN = (x, y) => (x === 0 || y === 0 ? 0 : x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3));
  const QC = ['#698094', '#d9702e', '#2f7fd0', '#2a9a68', '#8a5bd6'];
  const toFr = (v) => { for (let q = 1; q <= 12; q++) { const p = v * q; if (Math.abs(p - Math.round(p)) < 1e-9) return [Math.round(p), q]; } return [v, 1]; };
  const nH = (v) => { const [p, q] = toFr(v); return M.fracHTML(p, q); };
  const axH = (a) => { const [p, q] = toFr(Math.abs(a)); return '<span class="m4-eq">y = ' + (a < 0 ? '−' : '') + (q > 1 ? fr(p, q) : p === 1 ? '' : p) + 'x</span>'; };
  const ovH = (a) => '<span class="m4-eq">y = ' + (a < 0 ? '−' : '') + fr(Math.abs(a), 'x') + '</span>';
  const par = (v) => (v < 0 ? '(' + mn(v) + ')' : String(v));
  const uid = () => 'm4' + Math.random().toString(36).slice(2, 8);
  const mk = (w, hh) => { const v = M.svg(w, hh); v.style.touchAction = 'pan-y'; return v; };
  const box = (svg, cls) => h('div', { class: 'svgbox ' + (cls || '') }, svg);
  const msg = (html, cls) => h('div', { class: 'm4-msg ' + (cls || ''), html });
  const big = (small, html) => h('div', { class: 'm4-big', html: '<small>' + small + '</small>' + html });
  const ctl = (...k) => h('div', { class: 'm4-ctl' }, ...k);
  /* 해냈을 때만 M.cheer 신호를 보내고, 틀렸거나 안내할 때는 작은 쪽지만 띄운다 */
  const cheer = (t, k) => { if (!k || k === 'good') { M.cheer(t); return; } const st = document.querySelector('.stage'); if (!st) return; st.querySelectorAll('.m4-toast').forEach((e) => e.remove()); st.append(h('div', { class: 'm4-toast ' + k, role: 'status' }, t)); };
  /* 부드럽게 움직이기 */
  const tweener = () => {
    let r = 0;
    const run = (ms, f, done, lin) => { cancelAnimationFrame(r); let t0 = null; const st = (t) => { if (t0 === null) t0 = t; const k = clamp((t - t0) / ms, 0, 1); f(lin ? k : k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)); if (k < 1) r = requestAnimationFrame(st); else if (done) done(); }; r = requestAnimationFrame(st); };
    run.stop = () => cancelAnimationFrame(r);
    return run;
  };
  function graph(svg, x, y, w, hh, o) {
    const id = uid();
    svg.append(s('defs', null, s('clipPath', { id }, s('rect', { x: 0, y: 0, width: w, height: hh }))));
    const g = s('g', { transform: 'translate(' + x + ',' + y + ')', class: 'm4-pl' }); svg.append(g);
    const pl = M.plane(g, Object.assign({ w, h: hh }, o));
    pl.layer = s('g', { 'clip-path': 'url(#' + id + ')' }); pl.top = s('g'); const lb = s('g', { class: 'm4-lab' }); lb.append(...pl.g.querySelectorAll('text')); g.append(pl.layer, lb, pl.top); pl.root = g; pl.ox = x; pl.oy = y;
    pl.dot = (px, py, c, r = 8) => s('circle', { cx: pl.X(px), cy: pl.Y(py), r, fill: D.ball(c), stroke: '#fff', 'stroke-width': 2, 'data-d3': 1, filter: 'url(#jm-sh)' });
    pl.path = (d, c, w1, dash, op) => s('path', { d, fill: 'none', stroke: c, 'stroke-width': w1 || 4, 'stroke-dasharray': dash, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: op });
    return pl;
  }
  const pad = (mv) => h('div', { class: 'm4-pad' }, M.btn('◀ 왼쪽', () => mv(-1, 0)), M.btn('▲ 위', () => mv(0, 1)), M.btn('▼ 아래', () => mv(0, -1)), M.btn('오른쪽 ▶', () => mv(1, 0)));
  const tabs = (list, cur, on) => { const w = h('div', { class: 'm4-tabs' }); const el = M.seg(list.map((t, i) => ({ label: t, value: i })), cur, on); w.append(el); w.set = (i) => [...el.children].forEach((b, k) => b.classList.toggle('on', k === i)); return w; };
  const choices = (list, on) => { const w = h('div', { class: 'm4-ch' }); list.forEach((c, i) => { const b = M.btn(c, () => on(i, b, w)); w.append(b); }); return w; };

  M.addCss('g1u4', `
    .m4-two { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 18px; align-items: start; }
    .m4-tri { display: grid; grid-template-columns: minmax(0, .72fr) minmax(0, 1.05fr) minmax(0, 1fr); gap: 14px; align-items: start; }
    .m4-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .m4-tabs { margin-bottom: 12px; } .m4-tabs .segb { font-size: 1.08rem; }
    .m4-pl .tick { font-size: 20px; font-weight: 700; fill: #3c5266; } .m4-pl .axl { font-size: 21px; }
    .m4-lab { pointer-events: none; } .m4-lab text { paint-order: stroke; stroke: rgba(253, 253, 253, .9); stroke-width: 4px; stroke-linejoin: round; }
    @keyframes m4toast { 0% { opacity: 0; transform: translate(-50%, 14px); } 12%, 75% { opacity: 1; transform: translate(-50%, 0); } 100% { opacity: 0; transform: translate(-50%, -8px); } }
    .m4-toast { position: fixed; left: 50%; bottom: 12%; z-index: 60; opacity: 0; pointer-events: none; animation: m4toast 1.6s both; background: #3d5f96; color: #fff; font-size: 1.5rem; font-weight: 800; padding: 13px 28px; border-radius: 999px; box-shadow: 0 12px 28px rgba(12, 29, 51, .35); white-space: nowrap; } .m4-toast.bad { background: #b8472f; }
    .m4-eq { white-space: nowrap; }
    .m4-big { font-size: 1.65rem; font-weight: 800; text-align: center; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 14px; line-height: 1.4; box-shadow: 0 4px 0 #c9e1f2, 0 10px 20px rgba(29, 93, 145, .1); }
    .m4-big small { display: block; font-size: 1rem; color: var(--sub); font-weight: 700; margin-bottom: 2px; }
    .m4-msg { background: #eaf6fe; border: 1px solid #b6e2ff; border-radius: 14px; padding: 12px 15px; font-size: 1.12rem; line-height: 1.6; }
    .m4-msg.ok { background: #e6f6ec; border-color: #8fd0ab; } .m4-msg.no { background: #fdebe6; border-color: #eab09f; }
    .m4-ctl { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .m4-pad { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .m4-ch { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .m4-ch .btn { font-size: 1.15rem; padding: 11px 10px; }
    .m4-ch.one { grid-template-columns: 1fr; }
    .m4-ch .btn.right { background: #dcf3e6; border-color: #35a36d; color: #0b6b45; } .m4-ch .btn.wrong { background: #fde2dc; border-color: #d9705a; color: #a52d1b; }
    .m4-tw { overflow-x: auto; } .m4-tw .tbl td, .m4-tw .tbl th { padding: 6px 7px; font-size: 1.12rem; white-space: nowrap; font-weight: 700; } .m4-tw .tbl td.hot { background: #e4f3fe; }
    .m4-col .slider { flex: none; min-width: 0; padding: 8px 14px; } .m4-col .slider input { min-width: 60px; } .m4-col .stepnum { justify-content: space-between; }
    .m4-isle .gl { stroke: rgba(23, 54, 94, .26); } .m4-isle .ax { stroke: #254671; stroke-width: 2.6; } .m4-isle .tick, .m4-isle .axl { fill: #0f2138; paint-order: stroke; stroke: rgba(245, 250, 254, .85); stroke-width: 4px; stroke-linejoin: round; }
    .m4-note { background: linear-gradient(170deg, #f1f9fe, #c4e6fd); border: 1px solid #7ec2ff; border-radius: 6px 16px 6px 16px; padding: 14px; text-align: center; font-size: 2rem; font-weight: 800; box-shadow: 0 8px 16px rgba(31, 67, 114, .22), inset 0 0 22px rgba(43, 136, 210, .18); }
    .m4-note small { display: block; font-size: 1rem; color: #2b6595; }
    .m4-th { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .m4-th button { background: #fdfdfd; border: 2px solid #bad9ee; border-radius: 14px; padding: 5px; cursor: pointer; box-shadow: 0 4px 0 #bad9ee; } .m4-th button.sel { border-color: #1f5fc4; box-shadow: 0 4px 0 #1f5fc4; } .m4-th button.right { border-color: #35a36d; background: #e6f6ec; box-shadow: 0 4px 0 #35a36d; } .m4-th svg { display: block; width: 100%; height: auto; }
    .m4-seg { display: grid; gap: 8px; } .m4-seg > div { display: grid; grid-template-columns: 74px 1fr; gap: 8px; align-items: center; font-weight: 800; } .m4-seg .mv { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; } .m4-seg .mv button { border: 1px solid #afd1e8; background: #fff; border-radius: 10px; padding: 9px 0; font-weight: 800; cursor: pointer; color: #112135; white-space: nowrap; font-size: .95rem; } .m4-seg .mv button.on { background: #112135; color: #b2dffe; }
    .m4-seg .ud { display: grid; grid-template-columns: 1fr 1.1fr 1fr; gap: 6px; align-items: center; text-align: center; font-size: 1.2rem; }
    .m4-qz { cursor: pointer; } .m4-qz:hover { opacity: .75; }
    @media (max-width: 1000px) { .m4-two { grid-template-columns: minmax(0, 1fr); } .m4-tri { grid-template-columns: minmax(0, .72fr) minmax(0, 1.05fr); } .m4-tri > .m4-col { grid-column: 1 / -1; } }
    @media (max-width: 640px) { .m4-tri { grid-template-columns: minmax(0, 1fr); } .m4-tri > .svgbox:first-child svg { max-height: 300px; } .m4-toast { font-size: 1.1rem; padding: 10px 18px; } .m4-pl .tick { font-size: 23px; } .m4-pl .axl { font-size: 26px; } .m4-big { font-size: 1.35rem; } .m4-tabs .segb { font-size: .95rem; padding: 8px 10px; } .m4-col .slider { flex-wrap: wrap; border-radius: 18px; } .m4-seg > div { grid-template-columns: 62px 1fr; } .m4-seg .mv button { font-size: .8rem; } .m4-ch .btn { font-size: 1.02rem; } .m4-tw .tbl td, .m4-tw .tbl th { padding: 6px 5px; font-size: 1rem; } }
  `);

  /* ================= 1. 보물섬 쪽지 ================= */
  const palm = (x, y, k = 1) => { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')', 'pointer-events': 'none' }), lf = s('g', { class: 'ja-sway', style: { animationDelay: -(x % 5) + 's' } }); g.append(A.shadow(0, 2, 20), s('path', { d: 'M-4,2 Q2,-22 -1,-44 L5,-44 Q9,-20 5,2 Z', fill: D.cyl('#a8743f') }), s('path', { d: 'M-2,-8 l8,-2 M0,-18 l7,-2 M1,-28 l6,-2 M1,-37 l5,-1', stroke: '#6d4a22', 'stroke-width': 1.4, opacity: .5 })); [[-150, 26], [-110, 22], [-60, 24], [-20, 27], [200, 24]].forEach(([a, l], i) => { const r = M.rad(a), ex = 2 + l * Math.cos(r), ey = -45 + l * Math.sin(r) + 8; lf.append(s('path', { d: 'M2,-45 Q' + (2 + l * .55 * Math.cos(r)) + ',' + (-56 + l * .5 * Math.sin(r)) + ' ' + ex + ',' + ey + ' Q' + (2 + l * .5 * Math.cos(r)) + ',' + (-44 + l * .4 * Math.sin(r)) + ' 2,-45 Z', fill: D.face(['#4fb05a', '#58ba62', '#3f9a4c', '#37894a', '#46a552'][i]) })); }); lf.append(s('circle', { cx: 0, cy: -42, r: 3, fill: D.ball('#8a5a2b'), 'data-d3': 1 }), s('circle', { cx: 5, cy: -41, r: 3, fill: D.ball('#7a4c22'), 'data-d3': 1 })); g.append(lf); return g; };
  const chest = (x, y, open) => {
    const g = s('g', { transform: 'translate(' + x + ',' + y + ')', 'pointer-events': 'none' }); g.append(A.shadow(0, 15, 25));
    if (open) g.append(s('circle', { cx: 0, cy: -14, r: 36, fill: 'url(#ja-sun)', 'data-d3': 1, class: 'ja-glow' }), s('path', { d: 'M-21,-9 L-24,-26 Q0,-38 24,-26 L21,-9 Z', fill: D.face('#8a5226') }), s('path', { d: 'M-24,-26 Q0,-38 24,-26 l-.8,4 Q0,-33 -23.2,-22 Z', fill: D.face('#f0c14e') }), ...[[-12, -7], [0, -10], [11, -7], [-5, -5], [6, -5]].map(([a, b]) => s('circle', { cx: a, cy: b, r: 6, fill: D.ball('#ffd23f'), 'data-d3': 1 })), s('path', { d: 'M-2,-18 l5,-4 5,4 -5,6 Z', fill: D.face('#4fc3f7') }));
    else g.append(s('path', { d: 'M-21,-5 Q-21,-22 0,-22 Q21,-22 21,-5 Z', fill: D.face('#c27a36') }));
    g.append(s('rect', { x: -21, y: -5, width: 42, height: 20, rx: 3, fill: A.mat.wood('#a5652c') }), s('rect', { x: -21, y: -7, width: 42, height: 5, fill: D.face('#f0c14e') }), s('rect', { x: -16, y: -3, width: 4, height: 18, fill: D.face('#e0ab3a') }), s('rect', { x: 12, y: -3, width: 4, height: 18, fill: D.face('#e0ab3a') }), s('circle', { cx: 0, cy: 1, r: 5, fill: D.ball('#f6cf57'), 'data-d3': 1 })); return g;
  };
  const hole = (x, y) => s('g', { 'pointer-events': 'none' }, s('ellipse', { cx: x, cy: y + 2, rx: 18, ry: 11, fill: A.mat.soil('#c79a5b') }), s('path', { d: 'M' + (x + 8) + ',' + (y + 6) + ' q9,-15 18,0 q-9,5 -18,0 Z', fill: D.face('#b5854a') }), s('ellipse', { cx: x, cy: y + 1, rx: 11, ry: 6, fill: '#4a2f14', opacity: 1 }), s('path', { d: 'M' + (x - 11) + ',' + (y + 1) + ' a11,6 0 0 0 22,0', fill: 'none', stroke: '#e3bd84', 'stroke-width': 1.5, opacity: .8 }));
    M.reg('g1u4a1', {
    unit: U, sec: 0, order: 1, page: 110, kind: 'game', title: '보물섬 쪽지: 숫자 두 개로 자리 알려 주기',
    scene: { icon: '✕', tag: '보물섬 지도', html: '섬 한가운데 큰 바위를 기준으로 눈금을 그은 지도가 있어요. 친구가 보낸 쪽지에는 숫자가 <b>딱 두 개</b>만 적혀 있어요. 삽을 옮겨 보물을 파내 보세요.', q: '두 숫자를 바꾸어 읽으면 같은 자리를 파게 될까?' },
    concept: '<p>두 수의 순서를 정하여 괄호 안에 짝 지어 나타낸 것을 <b>순서쌍</b>이라고 해요. (4, −2)와 (−2, 4)는 서로 달라요.</p><ul><li>가로의 수직선이 <b>x축</b>, 세로의 수직선이 <b>y축</b>이고, 둘을 통틀어 <b>좌표축</b>이라고 해요. 좌표축이 그려진 평면이 <b>좌표평면</b>, 두 축이 만나는 점 O가 <b>원점</b>이에요.</li><li>점 P의 좌표가 (a, b)일 때 기호로 <b>P(a, b)</b>와 같이 나타내요. a는 <b>x좌표</b>, b는 <b>y좌표</b>예요.</li><li>x축 위의 점은 y좌표가 0, y축 위의 점은 x좌표가 0이에요.</li></ul>',
    notes: { ask: ['숫자를 하나만 적어 보내면 어떤 일이 생길까요?', '(4, −2)와 (−2, 4)는 왜 다른 자리일까요?', 'x축 위에 묻힌 보물의 쪽지에는 어떤 공통점이 있나요?'], err: ['두 수의 순서를 바꾸어 세로부터 읽음', 'x축 위의 점은 x좌표가 0이라고 생각함'], min: 15 },
    mount(el) {
      let mode = 0, i = 0, list = [], sx = 0, sy = 0, digs = [], done = false, just = false, nx = 0, ny = 0, fb = null;
      const N = 6;
      const make = () => { const a = M.pick([3, 4, 5]), b = -M.pick([1, 2]); const L = [[a, b], [b, a], [-M.pick([3, 4]), M.pick([1, 2, 5])], [-M.pick([1, 5]), -M.pick([2, 3, 4])], [M.pick([-4, -2, 3]), 0], [0, M.pick([-4, -3, 2, 5])]]; return L; };
      const svg = mk(600, 600), side = h('div', { class: 'm4-col' });
      svg.append(s('rect', { x: 0, y: 0, width: 600, height: 600, fill: A.mat.water('#46aedb') }));
      for (let k = 0; k < 9; k++) svg.append(s('path', { d: 'M' + (20 + (k * 137) % 500) + ',' + (22 + (k % 3 ? 566 : 0) - (k % 2) * 8) + ' q12,-8 24,0 t24,0', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .5, class: 'ja-wave', style: { animationDelay: -k * .6 + 's' } }));
      const isle = 'M70,120 Q90,40 220,46 Q330,20 430,44 Q548,60 556,180 Q580,300 552,410 Q540,540 420,552 Q300,580 180,556 Q56,540 46,410 Q22,250 70,120 Z';
      svg.append(s('path', { d: isle, fill: '#8fdcf2', stroke: '#8fdcf2', 'stroke-width': 34, 'stroke-linejoin': 'round', opacity: .4 }), s('path', { d: isle, fill: 'none', stroke: '#fff', 'stroke-width': 13, 'stroke-linejoin': 'round', opacity: .55 }), s('path', { d: isle, transform: 'translate(3,12)', fill: '#a9803f' }), s('path', { d: isle, fill: A.mat.soil('#efd9a0') }), s('path', { d: isle, fill: 'url(#ja-vig)', stroke: '#fff6d8', 'stroke-width': 4 }), s('path', { d: 'M110,150 Q140,90 240,92 Q340,70 430,96 Q508,120 506,210 Q526,300 500,400 Q480,500 390,502 Q290,524 190,504 Q98,490 92,390 Q74,250 110,150 Z', fill: A.mat.grass('#aed587'), stroke: '#dcefc0', 'stroke-width': 4, opacity: .92 }));
      [[122, 172], [470, 150], [150, 470], [452, 484], [392, 108], [112, 268]].forEach(([x, y], k) => svg.append(palm(x, y, k % 2 ? .8 : .95)));
      const pl = graph(svg, 40, 40, 520, 520, { xmin: -5.5, xmax: 5.5, ymin: -5.5, ymax: 5.5 }); pl.root.classList.add('m4-isle');
      const marks = s('g'); pl.top.append(s('path', { d: 'M238,260 Q236,240 252,236 Q262,226 274,237 Q288,242 283,260 Z', fill: A.mat.stone('#a4afb8'), filter: 'url(#jm-sh)' }), s('path', { d: 'M243,248 Q250,238 262,234', stroke: '#fff', 'stroke-width': 2.5, fill: 'none', opacity: .6, 'stroke-linecap': 'round' }), marks);
      const shovel = s('g', { class: 'm4-shovel' }); shovel.append(s('path', { d: 'M4,6 L44,-40', stroke: '#0d1e35', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .18 }), ln(8, -10, 34, -62, '#7a4d22', 8), ln(7, -11, 33, -63, '#c08a4e', 4), s('path', { d: 'M27,-66 L42,-58', stroke: '#5f3a17', 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' }), s('path', { d: 'M27,-67.5 L41,-60', stroke: '#b98350', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }), s('path', { d: 'M0,2 Q-6,-14 4,-24 L18,-17 Q16,-4 0,2 Z', fill: A.mat.metal('#aebccb', 'h') }), s('circle', { cx: 0, cy: 0, r: 14, class: 'handle', stroke: C.a, 'fill-opacity': .75, 'data-d3': 1 }));
      pl.top.append(shovel);
      const place = () => shovel.setAttribute('transform', 'translate(' + pl.X(sx) + ',' + pl.Y(sy) + ')');
      const to = (x, y) => { if (done || mode) return; sx = clamp(Math.round(x), -5, 5); sy = clamp(Math.round(y), -5, 5); place(); };
      M.drag(svg, shovel, (p) => to(pl.ix(p.x - 40), pl.iy(p.y - 40)));
      svg.addEventListener('click', (e) => { const p = M.svgPt(svg, e); to(pl.ix(p.x - 40), pl.iy(p.y - 40)); });
      const guide = (x, y) => { const g = s('g'); if (x && y) g.append(ln(pl.X(x), pl.Y(y), pl.X(x), pl.Y(0), C.a, 4, { d: '3 8' }), ln(pl.X(x), pl.Y(y), pl.X(0), pl.Y(y), C.b, 4, { d: '3 8' })); return g; };
      function drawMap() {
        M.clear(marks); const [tx, ty] = list[i];
        digs.forEach(([x, y]) => { marks.append(hole(pl.X(x), pl.Y(y)), TH(x ? pl.X(x) : pl.X(0) + 50, x ? pl.Y(y) + (y < -4 || y === 0 ? -16 : 30) : pl.Y(y) + 7, P2(x, y), { sz: 18, c: C.red })); });
        if (done || mode) marks.append(done ? guide(tx, ty) : s('g'), chest(pl.X(tx), pl.Y(ty), done));
        if (done) { const hx = pl.X(tx) + (tx > 0 ? -44 : 44), k = A.PEOPLE.haneul({ h: 74, pose: 'cheer', face: 'happy', look: tx > 0 ? .5 : -.5 }); marks.append(s('g', { transform: 'translate(' + hx + ',' + (pl.Y(ty) + 16) + ')' }, k)); if (just) { just = false; A.drop(k, { h: 40 }); A.win(pl.top, pl.X(tx), pl.Y(ty) - 8); } }
        if (done) marks.append(TH(tx ? clamp(pl.X(tx), 50, 470) : pl.X(0) + 62, tx ? pl.Y(ty) + (ty < -4 || ty === 0 ? -32 : 40) : pl.Y(ty) + 8, P2(tx, ty), { sz: 23, c: C.g }));
        shovel.style.display = mode || done ? 'none' : ''; place();
      }
      const why = (x, y, tx, ty) => {
        if (x === ty && y === tx) return '<b>두 수의 순서가 바뀌었어요.</b> 앞의 수는 가로(x좌표), 뒤의 수는 세로(y좌표)예요.';
        if (Math.abs(x) === Math.abs(tx) && Math.abs(y) === Math.abs(ty)) return '<b>칸 수는 맞는데 방향이 달라요.</b> 음수는 왼쪽이나 아래쪽이에요.';
        if (x === tx) return 'x좌표는 맞았어요. y좌표를 다시 살펴봐요.';
        if (y === ty) return 'y좌표는 맞았어요. x좌표를 다시 살펴봐요.';
        return '바위(원점)에서 출발해 가로로 먼저, 세로로 그다음에 움직여 봐요.';
      };
      function check(x, y) {
        if (done) return; const [tx, ty] = list[i];
        A.burst(pl.top, pl.X(x), pl.Y(y), { kind: 'dust', n: 12, spread: 44, size: 7, ms: 700 });
        if (x === tx && y === ty) {
          done = just = true; const ax = ty === 0 ? ' x축 위에 있어서 y좌표가 0이에요.' : tx === 0 ? ' y축 위에 있어서 x좌표가 0이에요.' : ' x좌표는 ' + mn(tx) + ', y좌표는 ' + mn(ty) + '예요.';
          fb = msg('<b>보물을 찾았어요!</b> 원점에서 ' + (tx ? (tx > 0 ? '오른쪽' : '왼쪽') + '으로 ' + Math.abs(tx) + '칸' : '') + (tx && ty ? ', ' : '') + (ty ? (ty > 0 ? '위' : '아래') + '로 ' + Math.abs(ty) + '칸' : '') + '.' + ax.replace(/(\d)예요\.$/, (m, d) => d + jo(d, '이에요.', '예요.')), 'ok');
          cheer(i === N - 1 ? '보물을 모두 찾았어요!' : '보물 발견!');
        } else { if (!digs.some((d) => d[0] === x && d[1] === y)) digs.push([x, y]); fb = msg('판 자리는 ' + P2(x, y) + ', 여기에는 없어요. ' + why(x, y, tx, ty), 'no'); cheer('여기가 아니에요', 'bad'); }
        drawMap(); drawSide();
      }
      function drawSide() {
        M.clear(side); const [tx, ty] = list[i];
        if (!mode) {
          side.append(h('div', { class: 'm4-note', html: '<small>친구가 보낸 쪽지 ' + (i + 1) + ' / ' + N + '</small>' + P2(tx, ty) }));
          if (!done) side.append(fb || msg(i === 0 ? '먼저 생각해 봐요. 앞의 수는 어느 방향일까요? 삽 끝의 동그란 손잡이를 끌거나 아래 버튼으로 옮긴 다음 파 보세요.' : i === 1 ? '방금 쪽지와 숫자는 같은데 순서만 달라요. 같은 자리일까요?' : i > 3 ? '이번에는 0이 들어 있어요. 어디에 있는 점일까요?' : '원점에서 출발해 볼까요?'), pad((a, b) => to(sx + a, sy + b)), ctl(M.btn('여기를 파요!', () => check(sx, sy), 'primary')));
          else side.append(fb);
        } else {
          side.append(h('div', { class: 'm4-note', html: '<small>내가 쓰는 쪽지 ' + (i + 1) + ' / ' + N + '</small><span class="nt">' + P2(nx, ny) + '</span>' }));
          if (!done) {
            const up = () => { side.querySelector('.nt').textContent = P2(nx, ny); };
            side.append(fb || msg('이번에는 보물이 보여요. 친구가 정확히 이 자리를 팔 수 있게 숫자 두 개를 적어요.'),
              M.stepperNum({ label: 'x좌표', min: -5, max: 5, value: nx, onChange: (v) => { nx = v; up(); } }).el, M.stepperNum({ label: 'y좌표', min: -5, max: 5, value: ny, onChange: (v) => { ny = v; up(); } }).el, ctl(M.btn('쪽지 보내기', () => check(nx, ny), 'primary')));
          } else side.append(fb);
        }
        if (done) side.append(ctl(i < N - 1 ? M.btn('다음 보물 ▶', () => { i++; reset(); }, 'primary') : M.btn(mode ? '새 지도로 다시' : '이제 내가 쪽지 쓰기 ▶', () => { if (!mode) { mode = 1; tb.set(1); } start(); }, 'primary')));
      }
      function reset() { digs = []; done = false; fb = null; sx = 0; sy = 0; nx = 0; ny = 0; drawMap(); drawSide(); }
      function start() { list = make(); if (mode) list = M.shuffle(list); i = 0; reset(); }
      const tb = tabs(['쪽지 읽고 파기', '쪽지 쓰기'], 0, (v) => { mode = v; start(); });
      el.append(tb, h('div', { class: 'm4-two' }, box(svg), side)); start();
    },
  });

  /* ================= 2. 드론과 사분면 ================= */
  const house = (x, y, c, k = 1) => s('g', { 'pointer-events': 'none' }, A.house(x, y + 27 * k, k * .95, { roof: c }));
    M.reg('g1u4a2', {
    unit: U, sec: 0, order: 2, page: 112, kind: 'op', title: '드론 배달: 부호 스위치 두 개로 네 마을 오가기',
    scene: { icon: '±', tag: '드론 배달 센터', html: '두 큰길이 만나는 곳에 배달 센터가 있어요. 드론 조종기에는 <b>x좌표의 부호</b>와 <b>y좌표의 부호</b>를 바꾸는 스위치가 하나씩 있어요. 스위치만으로 네 마을에 모두 들러 보세요.', q: '안개가 껴서 부호만 보인다면, 드론이 어느 마을 위에 있는지 알 수 있을까?' },
    concept: '<p>좌표평면은 좌표축에 의하여 네 부분으로 나누어져요. 오른쪽 위부터 시계 반대 방향으로 <b>제1사분면, 제2사분면, 제3사분면, 제4사분면</b>이라고 해요.</p><ul><li>제1사분면 (+, +), 제2사분면 (−, +)</li><li>제3사분면 (−, −), 제4사분면 (+, −)</li><li><b>좌표축 위의 점은 어느 사분면에도 속하지 않아요.</b></li></ul>',
    notes: { ask: ['x좌표의 부호만 바꾸면 드론은 어느 축을 사이에 두고 옮겨 가나요?', '두 스위치를 모두 누르면 어디로 갈까요?', '점 (0, 3)은 제1사분면일까요, 제2사분면일까요?'], err: ['사분면의 번호를 시계 방향으로 셈', '좌표축 위의 점도 어느 사분면에 속한다고 생각함'], min: 15 },
    mount(el) {
      let mode = 0, x = 3, y = 2, seen = {}, all = false, cx = 3, cy = 2, q = null, picked = null, ok = 0, cnt = 0;
      const tw = tweener(), svg = mk(600, 600), side = h('div', { class: 'm4-col' });
      const base = s('g'); svg.append(base);
      const reg = [[300, 30, 1], [30, 30, 2], [30, 300, 3], [300, 300, 4]];
      base.append(s('rect', { x: 0, y: 0, width: 600, height: 600, fill: A.mat.paper('#d6ebf8') }), s('rect', { x: 28, y: 28, width: 548, height: 548, rx: 4, fill: '#0d1e35', opacity: .14 }));
      const LC = ['', '#c9e7fb', '#cfe2f6', '#cfecd9', '#e3d8f7'];
      const areas = reg.map(([rx, ry, n]) => { const r = s('rect', { x: rx, y: ry, width: 270, height: 270, fill: D.face(LC[n]), class: 'm4-area' }); M.keyClick(r).addEventListener('click', () => mode && answer(n)); base.append(r); return r; });
      [[500, 122, 1], [100, 122, 2], [100, 474, 3], [500, 474, 4]].forEach(([a, b, n]) => base.append(house(a, b, QC[n], 1.05), house(a + (n === 1 || n === 4 ? -72 : 72), b + 12, QC[n], .72)));
      const folk = [['jiu', 554, 152], ['minjun', 46, 152], ['doyun', 46, 504], ['seoa', 554, 504]].map(([nm, a, b]) => { const p = A.PEOPLE[nm]({ h: 62, look: a > 300 ? -.6 : .6 }); base.append(s('g', { transform: 'translate(' + a + ',' + b + ')', 'pointer-events': 'none' }, p)); return p; });
      const greet = (n) => folk.forEach((p, k) => { const on = k + 1 === n; p.pose(on ? 'cheer' : 'stand').face(on ? 'happy' : 'smile'); if (on) A.drop(p, { h: 12, ms: 420 }); });
      const pl = graph(svg, 30, 30, 540, 540, { xmin: -6, xmax: 6, ymin: -6, ymax: 6 }); pl.root.style.pointerEvents = 'none';
      const lab = s('g'), sh = s('g'), dr = s('g', { style: { pointerEvents: 'auto' } }); pl.top.append(lab, sh, dr);
      [[1, 3.4, 5.35], [2, -3.4, 5.35], [3, -3.4, -5.7], [4, 3.4, -5.7]].forEach(([n, a, b]) => lab.append(TH(pl.X(a), pl.Y(b), '제' + n + '사분면', { sz: 22, c: mix(QC[n], '#000000', .3) })));
      const fan = (a, b) => s('g', null, s('ellipse', { cx: a, cy: b, rx: 16, ry: 5.5, fill: '#fff', opacity: .55 }), s('path', { d: 'M' + (a - 16) + ',' + b + ' q8,-4 16,0 t16,0', stroke: '#8fa3b5', 'stroke-width': 2, fill: 'none', opacity: .8 }), s('circle', { cx: a, cy: b, r: 3.4, fill: D.ball('#51677b'), 'data-d3': 1 }));
      const arms = s('g', { class: 'ja-bob' }); arms.append(ln(-22, -18, 22, -6, '#51677b', 6), ln(22, -18, -22, -6, '#51677b', 6), fan(-24, -21), fan(24, -21), s('rect', { x: -15, y: -22, width: 30, height: 17, rx: 8, fill: D.face('#ffffff'), filter: 'url(#jm-sh)' }), s('rect', { x: -8, y: -18, width: 16, height: 5, rx: 2.5, fill: D.face('#2f8fe0') }));
      dr.append(s('ellipse', { cx: 11, cy: 18, rx: 24, ry: 9, fill: 'url(#ja-gsh)', opacity: .5 }), arms, s('circle', { cx: 0, cy: 0, r: 13, class: 'handle', stroke: C.a, 'data-d3': 1 }), s('circle', { cx: 0, cy: 0, r: 5, fill: C.a, 'data-d3': 1 }));
      const put = () => { dr.setAttribute('transform', 'translate(' + pl.X(cx) + ',' + pl.Y(cy) + ')'); M.clear(sh).append(ln(pl.X(cx), pl.Y(cy), pl.X(cx), pl.Y(0), C.a, 3, { d: '3 7' }), ln(pl.X(cx), pl.Y(cy), pl.X(0), pl.Y(cy), C.b, 3, { d: '3 7' })); };
      const go = (nx, ny) => { const ax = cx, ay = cy; x = clamp(nx, -5, 5); y = clamp(ny, -5, 5); tw(420, (k) => { cx = ax + (x - ax) * k; cy = ay + (y - ay) * k; put(); }); visit(); };
      let lastN = 1; const visit = () => { const n = QN(x, y); if (n !== lastN) { lastN = n; greet(n); } seen[n] = 1; const full = seen[1] && seen[2] && seen[3] && seen[4]; if (full && !all) { all = true; cheer('네 마을에 모두 들렀어요!'); folk.forEach((p, k) => { p.pose('cheer').face('happy'); A.drop(p, { h: 18, delay: k * 120 }); }); A.win(pl.top, pl.X(0), pl.Y(0), { r: 200 }); } drawSide(); };
      M.drag(svg, dr, (p) => { const a = clamp(Math.round(pl.ix(p.x - 30)), -5, 5), b = clamp(Math.round(pl.iy(p.y - 30)), -5, 5); if (a === x && b === y) return; tw.stop(); x = cx = a; y = cy = b; put(); visit(); });
      const sg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '0');
      const FORMS = [
        { t: '(b, a)', f: (a, b) => [b, a], w: '두 좌표의 자리를 바꾸었어요.' },
        { t: '(−a, b)', f: (a, b) => [-a, b], w: 'x좌표의 부호만 바뀌었어요.' },
        { t: '(a, −b)', f: (a, b) => [a, -b], w: 'y좌표의 부호만 바뀌었어요.' },
        { t: '(−a, −b)', f: (a, b) => [-a, -b], w: '두 좌표의 부호가 모두 바뀌었어요.' },
        { t: '(ab, b)', f: (a, b) => [a * b, b], w: '두 수의 부호가 같으면 곱은 양수, 다르면 음수예요.' },
        { t: '(a, ab)', f: (a, b) => [a, a * b], w: '두 수의 부호가 같으면 곱은 양수, 다르면 음수예요.' },
        { t: '(−b, a)', f: (a, b) => [-b, a], w: 'b의 부호를 바꾼 수가 x좌표, a가 y좌표예요.' },
      ];
      const newQ = () => { const n = M.rand(1, 4), f = M.pick(FORMS.filter((z) => !q || z !== q.f)); const a = n === 1 || n === 4 ? 2 : -2, b = n < 3 ? 3 : -3; const [u, v] = f.f(a, b); q = { n, f, a, b, u, v, ans: QN(u, v) }; picked = null; };
      const answer = (n) => { if (picked && picked.n === q.ans) return; const first = !picked; picked = { n }; if (n === q.ans) { if (first) ok++; cnt++; cheer('정답!'); greet(n); const [ra, rb] = reg[n - 1]; A.win(svg, ra + 135, rb + 135); } else cheer('부호를 하나씩 적어 봐요', 'bad'); drawSide(); };
      function drawSide() {
        M.clear(side); areas.forEach((r, k) => { r.setAttribute('fill', D.face(mode && picked && picked.n === q.ans && reg[k][2] === q.ans ? '#ffe28a' : LC[reg[k][2]])); r.classList.toggle('m4-qz', !!mode); });
        dr.style.display = sh.style.display = mode ? 'none' : '';
        if (!mode) {
          const n = QN(x, y);
          side.append(big('드론의 위치', 'P' + P2(x, y) + '<br><span style="font-size:.8em;color:' + QC[n] + '">' + (n ? '제' + n + '사분면 위' : (x === 0 && y === 0 ? '원점' : x === 0 ? 'y축 위' : 'x축 위') + ', 어느 사분면도 아니에요') + '</span>'));
          side.append(h('div', { class: 'm4-ch' }, M.btn('x좌표의 부호 바꾸기', () => go(-x, y)), M.btn('y좌표의 부호 바꾸기', () => go(x, -y))),
            M.stepperNum({ label: 'x좌표', min: -5, max: 5, value: x, onChange: (v) => go(v, y) }).el, M.stepperNum({ label: 'y좌표', min: -5, max: 5, value: y, onChange: (v) => go(x, v) }).el);
          const tb2 = h('table', { class: 'tbl' }, h('tr', null, h('th', null, '사분면'), h('th', null, 'x좌표의 부호'), h('th', null, 'y좌표의 부호')));
          [[1, '+', '+'], [2, '−', '+'], [3, '−', '−'], [4, '+', '−']].forEach(([k, a, b]) => tb2.append(h('tr', null, h('td', { class: k === n ? 'hot' : '' }, '제' + k + '사분면'), h('td', { class: k === n ? 'hot' : '' }, seen[k] ? a : '?'), h('td', { class: k === n ? 'hot' : '' }, seen[k] ? b : '?'))));
          side.append(h('div', { class: 'm4-tw' }, tb2));
          side.append(all ? msg('<b>표가 완성됐어요.</b> 두 부호만 알면 어느 사분면인지 알 수 있어요.' + (seen[0] ? ' 축 위의 점은 어느 사분면에도 속하지 않는 것도 확인했어요.' : ' 이번에는 드론을 축 위에 올려 볼까요?'), 'ok') : msg('스위치를 누르기 <b>전에</b> 드론이 어느 마을로 갈지 먼저 말해 봐요.'));
        } else {
          side.append(big('안개 속 드론 · 푼 문제 ' + cnt + '개, 한 번에 맞힌 문제 ' + ok + '개', 'P(a, b)는 <span style="color:' + QC[q.n] + '">제' + q.n + '사분면</span> 위의 점<br>Q' + q.f.t + '는 어디에?'));
          const ch = choices([1, 2, 3, 4].map((k) => '제' + k + '사분면'), (k) => answer(k + 1)); if (picked) ch.children[picked.n - 1].classList.add(picked.n === q.ans ? 'right' : 'wrong'); side.append(ch);
          if (!picked) side.append(msg('지도에서 마을을 눌러도 돼요. a의 부호와 b의 부호를 먼저 적어 봐요.'));
          else if (picked.n !== q.ans) side.append(msg('P가 제' + q.n + '사분면 위에 있으니 a의 부호는 <b>' + sg(q.a) + '</b>, b의 부호는 <b>' + sg(q.b) + '</b>예요. 이제 Q의 두 좌표의 부호를 정해 봐요.', 'no'));
          else side.append(msg('a의 부호는 ' + sg(q.a) + ', b의 부호는 ' + sg(q.b) + '예요. ' + q.f.w + ' 그래서 Q의 부호는 <b>(' + sg(q.u) + ', ' + sg(q.v) + ')</b>, 제' + q.ans + '사분면이에요.', 'ok'), ctl(M.btn('다음 문제 ▶', () => { newQ(); greet(0); drawSide(); }, 'primary')));
        }
      }
      newQ(); put(); seen[1] = 1;
      el.append(tabs(['스위치로 날기', '안개 속 드론'], 0, (v) => { mode = v; greet(v ? 0 : lastN); drawSide(); }), h('div', { class: 'm4-two' }, box(svg), side)); drawSide();
      return () => tw.stop();
    },
  });

  /* ================= 3. 병 모양과 물 높이 ================= */
  const VN = 240;
  const vol = (r) => { const V = [0]; for (let k = 1; k <= VN; k++) { const m = r((k - .5) / VN); V.push(V[k - 1] + m * m); } return V.map((v) => v / V[VN]); };
  const lev = (V, t) => { if (t <= 0) return 0; if (t >= 1) return 1; let a = 0, b = VN; while (b - a > 1) { const m = (a + b) >> 1; if (V[m] <= t) a = m; else b = m; } return (a + (t - V[a]) / (V[b] - V[a])) / VN; };
  const BOT = [
    { n: '곧은 유리컵', r: () => .66, w: '폭이 어디나 같아서 물의 높이가 <b>일정하게</b> 높아져요. 그래프는 직선이에요.' },
    { n: '위가 좁은 삼각 플라스크', r: (u) => 1 - .72 * u, w: '위로 갈수록 폭이 좁아져서 물의 높이가 <b>점점 빨리</b> 높아져요. 그래프가 뒤로 갈수록 가팔라져요.' },
    { n: '위가 넓은 고깔 컵', r: (u) => .28 + .72 * u, w: '위로 갈수록 폭이 넓어져서 물의 높이가 <b>점점 천천히</b> 높아져요. 그래프가 뒤로 갈수록 완만해져요.' },
    { n: '가운데가 볼록한 어항', r: (u) => .3 + .7 * Math.sin(Math.PI * u), w: '좁은 아래쪽은 빨리, 넓은 가운데는 천천히, 좁은 위쪽은 다시 <b>빨리</b> 높아져요.' },
    { n: '두 단으로 된 꽃병', r: (u) => (u < .5 ? 1 : .42), w: '넓은 아래 칸은 천천히, 좁은 위 칸은 빨리 높아져요. 칸마다 폭이 일정해서 <b>직선 두 개</b>가 이어져요.' },
  ];
  BOT.forEach((b) => (b.V = vol(b.r)));
  M.reg('g1u4a3', {
    unit: U, sec: 1, order: 1, page: 115, kind: 'op', title: '병 모양 연구소: 물 높이는 왜 다르게 올라갈까?',
    scene: { icon: '∪', tag: '병 모양 연구소', html: '모양이 다른 병 다섯 개에 <b>매초 같은 양</b>의 물을 받아요. 그런데 어떤 병은 물이 쑥쑥, 어떤 병은 느릿느릿 올라와요. 물을 틀기 전에 그래프부터 예상해 보세요.', q: '그래프만 보고 병의 모양을 알아맞힐 수 있을까?' },
    concept: '<p>여러 가지 상황이나 자료를 분석하여 그 변화나 상태를 한눈에 알아볼 수 있도록 좌표평면 위에 나타낸 점이나 직선 또는 곡선 등을 <b>그래프</b>라고 해요.</p><ul><li>매초 같은 양의 물을 받을 때 병의 폭이 좁은 곳에서는 물의 높이가 빨리, 넓은 곳에서는 천천히 높아져요.</li><li>그래프가 오른쪽 위로 가파를수록 빨리 높아지는 것이고, 완만할수록 천천히 높아지는 것이에요.</li></ul>',
    notes: { ask: ['매초 같은 양을 붓는데 왜 물의 높이는 다르게 변할까요?', '그래프가 갑자기 꺾이는 곳은 병의 어디일까요?', '친구가 그린 그래프를 보고 병 모양을 그려 볼 수 있나요?'], err: ['그래프의 모양이 병의 겉모양과 같다고 생각함', '위로 갈수록 넓은 병에서 물이 점점 빨리 올라온다고 생각함'], min: 20 },
    mount(el) {
      let mode = 0, i = 0, pick = -1, opts = [], t = 0, run = false, ended = false, R5 = [.7, .7, .7, .7, .7], myV = null, ms = 0;
      const MIS = [{ t: '물이 <b>점점 빨리</b> 올라오는 병', c: (r) => r.every((v, k) => !k || v <= r[k - 1] + 1e-9) && r[0] - r[4] >= .299, h: '위로 갈수록 폭이 좁아져야 해요. 바닥과 입구의 차이를 더 크게 해 봐요.' }, { t: '물이 <b>점점 천천히</b> 올라오는 병', c: (r) => r.every((v, k) => !k || v >= r[k - 1] - 1e-9) && r[4] - r[0] >= .299, h: '위로 갈수록 폭이 넓어져야 해요. 바닥과 입구의 차이를 더 크게 해 봐요.' }, { t: '<b>천천히, 빨리, 다시 천천히</b> 올라오는 병', c: (r) => r[0] - r[2] >= .199 && r[4] - r[2] >= .199 && r[1] >= r[2] && r[3] >= r[2] && r[0] >= r[1] && r[4] >= r[3], h: '가운데가 가장 좁고 위아래가 넓어야 해요. 차이를 더 크게 해 봐요.' }];
      const tw = tweener(), bs = mk(340, 520), gs = mk(520, 520), side = h('div', { class: 'm4-col' });
      const rMy = (u) => { const z = clamp(u, 0, .9999) * 4, k = Math.floor(z), f = z - k, e = (1 - Math.cos(Math.PI * f)) / 2; return R5[k] + (R5[k + 1] - R5[k]) * e; };
      const cur = () => (mode ? { r: rMy, V: myV } : BOT[i]);
      const BX = 170, BY = 470, BH = 320, BR = 118;
      gs.append(s('rect', { x: 0, y: 0, width: 520, height: 520, fill: '#fdfdfd', opacity: 1 }));
      const pl = graph(gs, 62, 26, 430, 430, { xmin: 0, xmax: 10.6, ymin: 0, ymax: 21, grid: 1, label: 5 });
      gs.append(T(277, 508, '물을 받은 시간 x (초)', { sz: 20, c: C.sub }), T(136, 45, '물의 높이 (cm)', { sz: 19, c: C.sub, a: 'start' }));
      const gp = (V, m = 1) => { let d = ''; for (let k = 0; k <= 120 * m; k++) { const q = k / 120; d += (k ? 'L' : 'M') + pl.X(q * 10).toFixed(1) + ',' + pl.Y(lev(V, q) * 20).toFixed(1); } return d; };
      const outline = (r, u1) => { const L = [], n = 80; for (let k = 0; k <= n; k++) { const u = u1 * k / n; L.push([r(u) * BR, BY - u * BH]); } if (r === BOT[4].r && u1 > .5) { L.length = 0; L.push([BR, BY], [BR, BY - .5 * BH], [.42 * BR, BY - .5 * BH], [.42 * BR, BY - u1 * BH]); } const a = L[0], b = L[L.length - 1]; const e = .13; return 'M' + (BX - a[0]) + ',' + a[1] + L.slice(1).map((p) => 'L' + (BX - p[0]) + ',' + p[1]).join('') + 'A' + b[0] + ',' + b[0] * e + ' 0 0 0 ' + (BX + b[0]) + ',' + b[1] + L.slice(0, -1).reverse().map((p) => 'L' + (BX + p[0]) + ',' + p[1]).join('') + 'A' + a[0] + ',' + a[0] * e + ' 0 0 1 ' + (BX - a[0]) + ',' + a[1] + 'Z'; };
      let handles = [];
      const stat = s('g'), dyn = s('g'), hg = s('g'); 
      const shd3 = s('g'); bs.append(A.scene('room', { w: 340, h: 520, ground: 446, window: false }), s('rect', { x: 0, y: 440, width: 340, height: 80, fill: A.mat.wood('#d3a368') }), s('rect', { x: 0, y: 440, width: 340, height: 4, fill: '#fff', opacity: .55 }), s('rect', { x: 0, y: 440, width: 340, height: 80, fill: 'url(#ja-vig)' }), shd3, stat, dyn, hg);
      const tap = () => s('g', { filter: 'url(#jm-sh)' }, s('rect', { x: 0, y: 30, width: 14, height: 42, rx: 3, fill: A.mat.metal('#aebfcd') }), s('rect', { x: 10, y: 38, width: 146, height: 26, rx: 5, fill: A.mat.metal('#b9c7d3') }), s('path', { d: 'M152,38 h30 q16,0 16,18 v34 h-28 v-22 h-18 Z', transform: 'translate(-14,0)', fill: A.mat.metal('#b9c7d3', 'h') }), s('rect', { x: 153, y: 84, width: 34, height: 8, rx: 3, fill: A.mat.metal('#9fb1c0', 'h') }), s('rect', { x: 88, y: 18, width: 14, height: 22, fill: D.cyl('#a5b4c0') }), s('rect', { x: 66, y: 8, width: 58, height: 14, rx: 7, fill: D.face('#ef5b4c') }), s('rect', { x: 71, y: 10, width: 44, height: 3, rx: 1.5, fill: '#fff', opacity: .55 }));
      let lastR = 0; const shade3 = (w) => { if (w === lastR) return; lastR = w; M.clear(shd3).append(D.shadow(BX + 14, BY + 9, w + 14, 12, .34), D.shadow(BX + 3, BY + 7, w, 7, .4)); };
      function drawB() {
        const B = cur(), hh = lev(B.V, t); M.clear(dyn); shade3(B.r(0) * BR); const wy = BY - hh * BH;
        if (run) dyn.append(s('path', { d: 'M163,90 h14 Q174,120 175,' + wy + ' h-10 Q166,120 163,90 Z', fill: D.cyl('#7cc6f0'), opacity: .88 }));
        if (hh > .003) { const rr = B.r(Math.min(hh, .9999)) * BR; dyn.append(s('path', { d: outline(B.r, hh), fill: D.cyl('#3f9ade'), opacity: .82 }), s('path', { d: outline(B.r, hh), fill: A.mat.water('#3f9ade'), opacity: .35 }), s('ellipse', { cx: BX, cy: wy, rx: rr, ry: rr * .13, fill: '#a5daf8', stroke: '#e8f8ff', 'stroke-width': 1.5, opacity: .95 })); if (run) { const q = (t * 46) % 1; dyn.append(...[q, (q + .5) % 1].map((z) => s('ellipse', { cx: BX, cy: wy, rx: Math.min(rr * .92, 8 + z * 40), ry: Math.min(rr * .92, 8 + z * 40) * .13, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: 1 - z }))); } }
        const top = B.r(.9999) * BR;
        dyn.append(s('path', { d: outline(B.r, 1), fill: A.mat.glass('#cfe9f7'), 'fill-opacity': .5, stroke: '#8db3c8', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }), s('ellipse', { cx: BX, cy: BY - BH, rx: top, ry: top * .13, fill: '#fff', 'fill-opacity': .18, stroke: '#a9cbdc', 'stroke-width': 4 }), s('path', { d: 'M' + (BX - top) + ',' + (BY - BH) + ' A' + top + ',' + top * .13 + ' 0 0 1 ' + BX + ',' + (BY - BH - top * .13), fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: .9 }), s('path', { d: Array.from({ length: 24 }, (_, k) => { const u = .3 + k * .024; return (k ? 'L' : 'M') + (BX + B.r(u) * BR - 13) + ',' + (BY - u * BH); }).join(''), fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .5 }));
        const u0 = .06, x0 = BX - B.r(.1) * BR + 14; dyn.append(s('path', { d: Array.from({ length: 18 }, (_, k) => { const u = .06 + k * .021; return (k ? 'L' : 'M') + (BX - B.r(u) * BR + 15) + ',' + (BY - u * BH); }).join(''), fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .6 }));
        dyn.append(TH(BX, 510, '물의 높이 ' + (t <= 0 ? '0' : t >= 1 ? '20' : '약 ' + (hh * 20).toFixed(1)) + ' cm', { sz: 23, c: C.b }));
      }
      function drawG() {
        M.clear(pl.layer); M.clear(pl.top); const B = cur();
        if (!mode && pick >= 0) pl.layer.append(pl.path(gp(BOT[opts[pick]].V), '#e0a04a', 5, '4 11'));
        if (t > 0) { let d = ''; const n = Math.max(2, Math.round(120 * t)); for (let k = 0; k <= n; k++) { const q = t * k / n; d += (k ? 'L' : 'M') + pl.X(q * 10).toFixed(1) + ',' + pl.Y(lev(B.V, q) * 20).toFixed(1); } pl.layer.append(pl.path(d, C.b, 6)); pl.top.append(pl.dot(t * 10, lev(B.V, t) * 20, C.b, 9)); }
      }
      function drawH() {
        M.clear(hg); if (!mode) return;
        R5.forEach((v, k) => { const c = s('circle', { cx: BX + v * BR, cy: BY - k * BH / 4, r: 14, class: 'handle', stroke: C.a, 'data-d3': 1 }); M.drag(bs, c, (p) => { setR(k, (p.x - BX) / BR); }); hg.append(c); handles[k] = c; });
      }
      const sl = [];
      const setR = (k, v) => { stop(); R5[k] = Math.round(clamp(v, .25, 1.05) * 20) / 20; myV = vol(rMy); t = 0; ended = false; handles[k].setAttribute('cx', BX + R5[k] * BR); if (sl[k]) sl[k].set(R5[k]); drawB(); drawG(); };
      const stop = () => { tw.stop(); run = false; };
      const pour = (done) => { stop(); run = true; ended = false; t = 0; tw(4600, (k) => { t = k; drawB(); drawG(); }, () => { run = false; ended = true; drawB(); done(); }, true); };
      const mini = (V) => { const v = s('svg', { viewBox: '0 0 150 108' }); let d = ''; for (let k = 0; k <= 60; k++) d += (k ? 'L' : 'M') + (20 + k / 60 * 116).toFixed(1) + ',' + (92 - lev(V, k / 60) * 78).toFixed(1); v.append(ln(18, 94, 144, 94, '#6c859a', 2), ln(18, 94, 18, 6, '#6c859a', 2), s('path', { d, fill: 'none', stroke: C.b, 'stroke-width': 5, 'stroke-linecap': 'round', filter: 'url(#jm-sh)' })); return v; };
      function setBottle() { stop(); t = 0; ended = false; pick = -1; opts = M.shuffle([i, ...M.shuffle([0, 1, 2, 3, 4].filter((k) => k !== i)).slice(0, 3)]); drawB(); drawG(); drawSide(); }
      function drawSide() {
        M.clear(side); sl.length = 0;
        if (!mode) {
          const good = pick >= 0 && opts[pick] === i;
          side.append(big('병 ' + (i + 1) + ' / ' + BOT.length, BOT[i].n));
          const g = h('div', { class: 'm4-th' }); opts.forEach((o, k) => g.append(h('button', { 'aria-label': '그래프 ' + (k + 1), class: (pick === k ? 'sel' : '') + (ended && o === i ? ' right' : ''), onclick: () => { if (run || ended) return; pick = k; drawG(); drawSide(); } }, mini(BOT[o].V)))); side.append(g);
          if (ended) side.append(msg((good ? '<b>예상이 맞았어요!</b> ' : '<b>예상과 달랐어요.</b> 점선과 파란 선을 비교해 봐요. ') + BOT[i].w, good ? 'ok' : 'no'), ctl(M.btn(i < BOT.length - 1 ? '다음 병 ▶' : '내 병 만들기 ▶', () => { if (i < BOT.length - 1) { i++; setBottle(); } else { tb.set(1); setMode(1); } }, 'primary'), M.btn('다시 보기', () => pour(() => drawSide()), 'ghost')));
          else side.append(msg(run ? '물이 올라오는 빠르기를 병의 폭과 비교하며 봐요.' : pick < 0 ? '물을 틀기 전에, 이 병에 어울리는 그래프를 하나 골라요.' : '골랐어요. 이제 물을 틀어 확인해요.'), ctl(h('button', { class: 'btn primary', disabled: pick < 0 || run, onclick: () => { pour(() => { if (opts[pick] === i) A.win(bs, BX, BY - BH / 2, { r: 150 }); cheer(opts[pick] === i ? '예상 적중!' : '예상과 달라요', opts[pick] === i ? 'good' : 'bad'); drawSide(); }); drawSide(); } }, '물 틀기')));
        } else {
          side.append(big('만들기 미션 ' + (ms + 1) + ' / ' + MIS.length, '<span style="font-size:.8em">' + MIS[ms].t + '</span>'), msg('병 오른쪽의 동그란 손잡이나 아래 막대로 폭을 바꾼 다음 물을 틀어요.'));
          ['바닥', '아래쪽', '가운데', '위쪽', '입구'].map((n, k) => (sl[k] = M.slider({ label: n, min: .25, max: 1.05, step: .05, value: R5[k], fmt: () => '', onInput: (v) => setR(k, v) }))); [4, 3, 2, 1, 0].forEach((k) => side.append(sl[k].el));
          const out = h('div'); side.append(ctl(M.btn('물 틀기', () => { M.clear(out); pour(() => { const good = MIS[ms].c(R5); if (good) A.win(bs, BX, BY - BH / 2, { r: 150 }); cheer(good ? '미션 성공!' : '조금 더 바꿔 봐요', good ? 'good' : 'bad'); M.clear(out).append(msg(good ? '<b>성공!</b> 병의 폭이 그래프의 모양을 정했어요.' : MIS[ms].h, good ? 'ok' : 'no')); if (good) out.append(h('div', { class: 'm4-ctl', style: { marginTop: '10px' } }, M.btn(ms < MIS.length - 1 ? '다음 미션 ▶' : '미션 처음부터', () => { ms = (ms + 1) % MIS.length; setMode(1); }, 'primary'))); }); }, 'primary')), out);
        }
      }
      function setMode(v) { mode = v; if (v) { stop(); t = 0; ended = false; R5 = [.7, .7, .7, .7, .7]; myV = vol(rMy); drawB(); drawG(); drawSide(); } else setBottle(); drawH(); }
      stat.append(tap());
      const tb = tabs(['예상하고 물 틀기', '내 병 만들기'], 0, setMode);
      el.append(tb, h('div', { class: 'm4-tri' }, box(bs), box(gs), side)); setMode(0);
      return () => tw.stop();
    },
  });

  /* ================= 4. 산책길 그래프 ================= */
  M.reg('g1u4a4', {
    unit: U, sec: 1, order: 2, page: 117, kind: 'game', title: '산책길 그래프: 몸을 움직여 선을 그려요',
    scene: { icon: '⇄', tag: '집 앞 산책길', html: '집에서 공원까지 곧은 산책길이 600 m 있어요. 걷는 동안 <b>집에서 떨어진 거리</b>가 그래프로 그려져요. 멈추면, 뒤로 돌아오면, 뛰면 선은 어떻게 될까요?', q: '그래프만 보고 이 사람이 언제 쉬고 언제 돌아왔는지 말할 수 있을까?' },
    concept: '<p>시간 x와 거리 y의 순서쌍 (x, y)를 좌표평면 위에 나타내면 움직임을 그래프로 볼 수 있어요.</p><ul><li>오른쪽 위로 올라가는 부분: 집에서 <b>멀어져요</b>. 가파를수록 빨라요.</li><li>수평인 부분: 시간은 흐르지만 <b>멈춰</b> 있어요.</li><li>오른쪽 아래로 내려가는 부분: 집 쪽으로 <b>돌아와요</b>.</li></ul><p>같은 움직임이라도 y를 "집에서 떨어진 거리"로 정할 때와 "이동한 거리"로 정할 때 그래프가 달라요. 이동한 거리는 줄어들지 않아요.</p>',
    notes: { ask: ['그래프가 수평일 때 사람은 무엇을 하고 있나요?', '그래프가 왼쪽으로 되돌아가는 일이 있을 수 있을까요?', 'y를 이동한 거리로 바꾸면 내려가는 부분은 어떻게 될까요?'], err: ['그래프를 산책길의 오르막과 내리막 그림으로 읽음', '수평인 부분을 일정한 속력으로 걷는 것으로 생각함'], min: 20 },
    mount(el) {
      const MV = [[-300, '◀◀'], [-100, '◀'], [0, '멈춤'], [100, '▶'], [300, '▶▶']];
      const TG = [
        { m: [100, 0, 300, 0], q: '이 사람이 멈춰 있던 시간은 모두 몇 분일까요?', c: ['3분', '6분', '9분', '12분'], a: 1, w: '수평인 부분이 3분부터 6분까지, 9분부터 12분까지예요. 3 + 3 = 6(분)이에요.' },
        { m: [300, 0, -300, 100], q: '집에 다시 돌아온 때는 언제일까요?', c: ['3분', '6분', '9분', '12분'], a: 2, w: '집에서 떨어진 거리가 0 m가 되는 때는 9분이에요.' },
        { m: [300, 300, -100, -300], q: '집에서 가장 멀리 떨어진 거리는 몇 m일까요?', c: ['200 m', '300 m', '500 m', '600 m'], a: 3, w: '그래프에서 가장 높은 점의 y좌표가 600이에요.' },
        { m: [300, -300, 300, 100], q: '집에서 떨어진 거리가 줄어든 때는 언제일까요?', c: ['0분부터 3분까지', '3분부터 6분까지', '6분부터 9분까지', '9분부터 12분까지'], a: 1, w: '3분부터 6분까지 오른쪽 아래로 내려가요. 두고 온 물건을 가지러 돌아왔을지도 몰라요.' },
      ];
      const ST = [
        { t: '처음 3분 동안 300 m 떨어진 놀이터까지 갔어요. 다음 3분은 그네를 탔어요. 그다음 3분 동안 집 쪽으로 200 m 돌아왔고, 마지막 3분은 벤치에 앉아 쉬었어요.', y: [0, 300, 300, 100, 100] },
        { t: '처음 3분 동안 200 m를 걸었어요. 뛰고 싶어져서 다음 3분 동안 공원 쪽으로 400 m를 더 갔어요. 공원에서 3분 쉬고, 마지막 3분 동안 곧장 집까지 돌아왔어요.', y: [0, 200, 600, 600, 0] },
        { t: '처음 3분은 집 앞에서 친구를 기다렸어요. 다음 3분 동안 500 m를 함께 갔다가, 그다음 3분 동안 집 쪽으로 100 m 돌아왔고, 마지막 3분 동안 공원 쪽으로 200 m를 갔어요.', y: [0, 0, 500, 400, 600] },
      ];
      const LV = [{ n: '갔다가 돌아오기', f: (x) => (x < 6 ? x * 100 : (12 - x) * 100) }, { n: '가다가 쉬었다가 다시 가기', f: (x) => (x < 4 ? x * 75 : x < 8 ? 300 : 300 + (x - 8) * 75) }, { n: '천천히 가다가 빨리 가기', f: (x) => (x < 8 ? x * 25 : 200 + (x - 8) * 100) }];
      let mode = 0, i = 0, mv = [null, null, null, null], ys = [0, 0, 0, 0, 0], tr = [], pos = 0, tm = 0, run = false, solved = false, qa = null, fb = null, lv = 0, live = 0;
      const tw = tweener(), tk = mk(720, 190), gs = mk(720, 440), side = h('div', { class: 'm4-col' });
      const TX = (v) => 70 + v;
      tk.append(A.scene('field', { w: 720, h: 190, ground: 118, seed: 7, trees: 0, clouds: 3 }), s('path', { d: 'M0,130 H720 V168 H0 Z', fill: A.mat.stone('#d9d3c4') }), s('path', { d: 'M0,130 H720', stroke: '#fff', 'stroke-width': 2.5, opacity: .8 }), s('path', { d: 'M0,168 H720', stroke: '#8f8669', 'stroke-width': 3, opacity: .55 }));
      [150, 250, 360, 450, 560].forEach((x, k) => tk.append(A.tree(x, 126, .86 + (k % 2) * .1, { kind: k === 3 ? 'pine' : '' })));
      tk.append(A.bush(205, 127, .55), A.bush(508, 127, .6), A.flower(300, 128, .8, '#ff8fa8'), A.flower(318, 128, .7, '#ffd24a'), house(54, 95, '#e2694e', 1.15), A.shadow(676, 126, 34), s('path', { d: 'M640,90 L676,62 L712,90 Z', fill: D.face('#3fa873') }), s('path', { d: 'M640,90 H712 V96 H640 Z', fill: D.face('#2f8258') }), ...[652, 700].map((x) => s('rect', { x: x - 3.5, y: 94, width: 7, height: 34, fill: D.cyl('#a8713d') })), s('rect', { x: 660, y: 112, width: 32, height: 5, rx: 2, fill: A.mat.wood('#c08a4e') }), TH(676, 54, '공원', { sz: 21 }), TH(56, 24, '집', { sz: 21 }));
      for (let k = 0; k <= 600; k += 100) tk.append(ln(TX(k), 162, TX(k), 170, '#5f4526', 3), TH(TX(k), 187, String(k), { sz: 21, c: '#233b5a' }));
      const man = s('g', { style: { cursor: 'grab' } }), kid = A.PEOPLE.jiu({ h: 88, look: .7 });
      man.append(s('rect', { x: -28, y: -92, width: 56, height: 100, fill: '#fff', opacity: 0 }), kid); tk.append(man);
      let ph0 = null, still = 0;
      /* 움직이면 걷고, 멈추면 서 있는다 */
      const setMan = () => { man.setAttribute('transform', 'translate(' + TX(pos) + ',157)'); const ph = pos / 12, d = ph0 === null ? 0 : ph - ph0; if (Math.abs(d) >= .22) { kid.look(d > 0 ? .8 : -.8).pose('walk', ph).face('smile'); ph0 = ph; clearTimeout(still); still = setTimeout(() => { if (!man.isConnected) return; kid.pose('stand'); still = 0; }, 170); } else if (ph0 === null) ph0 = ph; };
      const hooray = () => { clearTimeout(still); kid.look(0).pose('cheer').face('happy'); A.drop(kid, { h: 14, ms: 480 }); A.burst(tk, TX(pos), 90, { kind: 'star', n: 9, spread: 70 }); };
      gs.append(s('rect', { x: 0, y: 0, width: 720, height: 440, fill: '#fdfdfd', opacity: 1 }));
      const pl = graph(gs, 70, 20, 624, 366, { xmin: 0, xmax: 12.5, ymin: 0, ymax: 660, grid: 100, label: 100 });
      for (let k = 1; k <= 12; k++) { pl.g.prepend(s('line', { x1: pl.X(k), y1: 0, x2: pl.X(k), y2: 366, class: 'gl' })); pl.root.append(s('text', { x: pl.X(k), y: 366 + 20, class: 'tick', 'text-anchor': 'middle', 'font-weight': k % 3 ? 600 : 900, text: k })); }
      gs.append(T(382, 430, '걸린 시간 x (분)', { sz: 19, c: C.sub }), T(106, 38, '집에서 떨어진 거리 (m)', { sz: 18, c: C.sub, a: 'start' }));
      const poly = (a) => a.map((p, k) => (k ? 'L' : 'M') + pl.X(p[0]).toFixed(1) + ',' + pl.Y(p[1]).toFixed(1)).join('');
      const tgt = () => TG[i].m.reduce((a, v) => (a.push(a[a.length - 1] + v), a), [0]);
      const at = (Y, x) => { const z = clamp(x / 3, 0, 3.99999), k = Math.floor(z); return Y[k] + (Y[k + 1] - Y[k]) * (z - k); };
      let hd = [];
      function drawG() {
        M.clear(pl.layer);
        if (mode === 0) pl.layer.append(pl.path(poly(tgt().map((v, k) => [k * 3, v])), '#e0a04a', 9, null, .6));
        if (mode === 1) pl.layer.append(pl.path(poly(ys.map((v, k) => [k * 3, v])), '#e0a04a', 5));
        if (mode === 2 && lv < 3) pl.layer.append(pl.path(poly(Array.from({ length: 49 }, (_, k) => [k / 4, LV[lv].f(k / 4)])), '#e0a04a', 9, null, .6));
        if (tr.length > 1) pl.layer.append(pl.path(poly(tr), C.b, 5));
        if (tr.length) { const p = tr[tr.length - 1]; pl.layer.append(pl.dot(p[0], p[1], C.b, 9)); }
      }
      function drawHd() {
        M.clear(pl.top); hd = []; if (mode !== 1) return;
        [1, 2, 3, 4].forEach((k) => { const c = s('circle', { cx: pl.X(k * 3), cy: pl.Y(ys[k]), r: 14, class: 'handle', stroke: C.a, 'data-d3': 1 }); M.drag(gs, c, (p) => setY(k, pl.iy(p.y - pl.oy))); pl.top.append(c); hd[k] = c; });
      }
      const setY = (k, v) => { if (run || solved) return; ys[k] = clamp(Math.round(v / 100) * 100, 0, 600); hd[k].setAttribute('cy', pl.Y(ys[k])); tr = []; pos = 0; setMan(); drawG(); const b = side.querySelectorAll('.ud b')[k - 1]; if (b) b.textContent = ys[k] + ' m'; };
      function walk(Y, done) { run = true; tr = [[0, Y[0]]]; tw(5200, (k) => { const x = k * 12; pos = at(Y, x); tr = Y.map((v, j) => [j * 3, v]).filter((p) => p[0] < x); tr.push([x, pos]); setMan(); drawG(); }, () => { run = false; done(); }, true); }
      const stopAll = () => { tw.stop(); clearInterval(live); live = 0; run = false; };
      const fresh = () => { stopAll(); tr = []; pos = 0; tm = 0; mv = [null, null, null, null]; ys = [0, 0, 0, 0, 0]; solved = false; qa = null; fb = null; ph0 = null; kid.look(.7).pose('stand').face('smile'); setMan(); drawHd(); drawG(); drawSide(); };
      M.drag(tk, man, (p) => { if (mode === 2) { pos = clamp(p.x - 70, 0, 600); setMan(); if (ps) ps.set(Math.round(pos)); } });
      let ps = null, clock = null;
      function runCmd() {
        if (mv.some((v) => v === null)) { cheer('네 구간을 모두 골라요', 'info'); return; }
        const Y = mv.reduce((a, v) => (a.push(a[a.length - 1] + v), a), [0]);
        if (Y.some((v) => v < 0 || v > 600)) { fb = msg('이대로 가면 산책길 밖으로 나가요. 집에서 떨어진 거리는 0 m부터 600 m까지예요.', 'no'); drawSide(); return; }
        fb = null; walk(Y, () => { const G = tgt(), bad = G.findIndex((v, k) => k && mv[k - 1] !== TG[i].m[k - 1]); if (bad < 0) { solved = true; fb = null; hooray(); cheer('그래프와 똑같이 움직였어요!'); } else { fb = msg('<b>' + (bad - 1) * 3 + '분부터 ' + bad * 3 + '분까지</b>가 달라요. 선이 올라가는지, 수평인지, 내려가는지, 얼마나 가파른지 다시 봐요.', 'no'); cheer('조금 달라요', 'bad'); } drawSide(); });
        drawSide();
      }
      function runStory() { fb = null; walk(ys, () => { const G = ST[i].y, bad = G.findIndex((v, k) => ys[k] !== v); if (bad < 0) { solved = true; hooray(); fb = msg('<b>이야기와 딱 맞아요!</b> 쉬는 동안에도 시간은 흐르니까 선이 수평으로 이어져요.', 'ok'); cheer('이야기를 그래프로 그렸어요!'); } else { fb = msg('<b>' + bad * 3 + '분일 때</b>의 점을 다시 봐요. 이때 집에서 몇 m 떨어져 있을까요?', 'no'); cheer('이야기를 다시 읽어 봐요', 'bad'); } drawSide(); }); drawSide(); }
      function runLive() {
        stopAll(); tr = [[0, pos]]; run = true; fb = null; const t0 = Date.now(); drawSide();
        live = setInterval(() => { tm = Math.min(12, (Date.now() - t0) / 1000); tr.push([tm, pos]); drawG(); if (clock) clock.textContent = Math.floor(tm) + '분';
          if (tm >= 12) { stopAll(); if (lv < 3) { const e = tr.reduce((a, p) => a + Math.abs(p[1] - LV[lv].f(p[0])), 0) / tr.length; const good = e <= 60; fb = msg('목표 선과 평균 <b>약 ' + Math.round(e) + ' m</b> 차이가 났어요. ' + (good ? '아주 비슷해요!' : '선이 꺾이는 때를 미리 보고 움직여 봐요.'), good ? 'ok' : 'no'); if (good) hooray(); cheer(good ? '몸으로 그래프를 그렸어요!' : '다시 해 봐요', good ? 'good' : 'bad'); } else fb = msg('친구에게 그래프를 보여 주고 언제 멈추고 언제 돌아왔는지 맞혀 보게 해요.'); drawSide(); } }, 60);
      }
      const nextB = (n, last) => ctl(M.btn(i < n - 1 ? '다음 ▶' : last, () => { if (i < n - 1) i++; else { i = 0; mode = (mode + 1) % 3; tb.set(mode); } fresh(); }, 'primary'));
      function drawSide() {
        M.clear(side); ps = null; clock = null;
        if (mode === 0) {
          side.append(big('그래프 ' + (i + 1) + ' / ' + TG.length, '<span style="font-size:.78em">노란 그래프대로 움직이게 명령해요</span>'));
          const sg = h('div', { class: 'm4-seg' }); [0, 1, 2, 3].forEach((k) => { const r = h('div', { class: 'mv' }); MV.forEach(([v, t]) => r.append(h('button', { class: mv[k] === v ? 'on' : '', 'aria-label': (k * 3) + '분부터 ' + (k * 3 + 3) + '분까지 ' + (v === 0 ? '멈춤' : v > 0 ? '공원 쪽으로 ' + v + ' m' : '집 쪽으로 ' + -v + ' m'), onclick: () => { if (run || solved) return; mv[k] = v; drawSide(); } }, t))); sg.append(h('div', null, h('span', null, k * 3 + '~' + (k * 3 + 3) + '분'), r)); }); side.append(sg);
          if (!solved) side.append(fb || msg('▶는 공원 쪽, ◀는 집 쪽이에요. 하나는 3분에 100 m, <b>둘은 3분에 300 m</b>를 가요.'), ctl(h('button', { class: 'btn primary', disabled: run, onclick: runCmd }, '출발!')));
          else {
            const Q = TG[i]; side.append(msg('<b>' + Q.q + '</b>')); const ch = choices(Q.c, (k) => { if (qa === Q.a) return; qa = k; cheer(k === Q.a ? '정답!' : '그래프를 다시 봐요', k === Q.a ? 'good' : 'bad'); drawSide(); });
            if (qa !== null) ch.children[qa].classList.add(qa === Q.a ? 'right' : 'wrong'); side.append(ch); if (qa === Q.a) side.append(msg(Q.w, 'ok'), nextB(TG.length, '이야기 그리기로 ▶'));
          }
        } else if (mode === 1) {
          side.append(msg('<b>이야기 ' + (i + 1) + ' / ' + ST.length + '</b><br>' + ST[i].t + ' 구간마다 빠르기는 일정했어요.'));
          const sg = h('div', { class: 'm4-seg' }); [1, 2, 3, 4].forEach((k) => sg.append(h('div', null, h('span', null, k * 3 + '분'), h('div', { class: 'ud' }, M.btn('▼', () => setY(k, ys[k] - 100), 'sm'), h('b', null, ys[k] + ' m'), M.btn('▲', () => setY(k, ys[k] + 100), 'sm'))))); side.append(sg);
          side.append(fb || msg('그래프의 동그란 손잡이 네 개를 위아래로 끌어도 돼요.')); side.append(solved ? nextB(ST.length, '직접 움직이기로 ▶') : ctl(h('button', { class: 'btn primary', disabled: run, onclick: runStory }, '이대로 걸어 보기')));
        } else {
          side.append(big('실제 1초가 그래프의 1분이에요', run ? '<span class="ck">0분</span>' : '<span style="font-size:.78em">12초 동안 사람을 직접 움직여요</span>')); clock = side.querySelector('.ck');
          ps = M.slider({ label: '위치', min: 0, max: 600, step: 1, value: Math.round(pos), fmt: (v) => v + ' m', onInput: (v) => { pos = v; setMan(); } }); side.append(ps.el);
          if (!run) { side.append(fb || msg('위 그림의 사람을 끌거나 위치 막대를 움직여요. 노란 선을 따라 그려 볼까요?')); const g = h('div', { class: 'm4-ch one' }); [...LV.map((z) => z.n), '목표 없이 마음대로'].forEach((n, k) => g.append(M.btn(n, () => { lv = k; tr = []; fb = null; drawG(); drawSide(); }, k === lv ? 'right' : ''))); side.append(g); }
          side.append(ctl(M.btn(run ? '멈추기' : '12초 시작', () => { if (run) { stopAll(); tr = []; drawG(); drawSide(); } else { pos = 0; setMan(); runLive(); } }, 'primary')));
        }
      }
      const tb = tabs(['그래프대로 움직이기', '이야기를 그래프로', '직접 움직이기'], 0, (v) => { mode = v; i = 0; fresh(); });
      el.append(tb, h('div', { class: 'm4-two' }, h('div', { class: 'm4-col' }, box(tk), box(gs)), side)); fresh();
      return stopAll;
    },
  });

  /* ================= 5. 우물 두레박 ================= */
  M.reg('g1u4a5', {
    unit: U, sec: 2, order: 1, page: 122, kind: 'op', title: '우물 두레박: 손잡이를 몇 바퀴 돌리면 몇 m?',
    scene: { icon: '◎', tag: '마당의 우물', html: '손잡이를 돌리면 두레박이 올라오고, <b>반대로</b> 돌리면 내려가요. 지금 두레박은 땅 높이(0 m)에 있어요. 돌린 바퀴 수 <b>x</b>와 두레박의 높이 <b>y m</b>는 어떤 사이일까요? 반대로 돌린 바퀴 수는 음수로, 땅보다 낮은 높이도 음수로 나타내요.', q: '손잡이를 돌린 바퀴 수가 2배가 되면 두레박의 높이도 2배가 될까?' },
    concept: '<p>x와 y처럼 여러 가지로 변하는 값을 나타내는 문자를 <b>변수</b>라고 해요. x의 값이 2배, 3배, 4배, …로 변함에 따라 y의 값도 2배, 3배, 4배, …로 변할 때, y는 x에 <b>정비례</b>한다고 하고 <b>y = ax (a ≠ 0)</b>로 나타내요.</p><ul><li>x의 값이 모든 수일 때 y = ax의 그래프는 <b>원점을 지나는 직선</b>이에요.</li><li>a &gt; 0이면 제1사분면과 제3사분면, a &lt; 0이면 제2사분면과 제4사분면을 지나요.</li><li>a의 절댓값이 클수록 그래프는 y축에 가까워져요.</li></ul>',
    notes: { ask: ['점과 점 사이를 이어도 되는 까닭은 무엇일까요?', '손잡이를 한 바퀴도 돌리지 않으면 두레박은 어디에 있나요? 그래프의 어느 점인가요?', 'a가 음수이면 줄을 어떻게 감은 것일까요?'], err: ['x가 1 커질 때마다 y도 1 커진다고 생각함', 'a가 음수이면 정비례가 아니라고 생각함'], min: 25 },
    mount(el) {
      let step = 0, a = 2, x = 0, seen = { 0: 1 }, rel = null, dens = 0, dset = {}, tg = null, sol = null, hit = 0, sub = false, aSeen = {};
      const tw = tweener(), ws = mk(340, 540), gs = mk(560, 560), side = h('div', { class: 'm4-col' });
      const wy = (v) => 282 - clamp(v, -6.4, 6.4) * 28;
      /* 우물 */
      ws.append(A.scene('field', { w: 340, h: 300, ground: 268, seed: 9, trees: 1, clouds: 2 }), s('rect', { x: 0, y: 282, width: 340, height: 258, fill: A.mat.soil('#b07f50') }), s('path', { d: 'M0,372 q60,-14 120,0 t120,0 t120,0 V540 H0 Z', fill: '#6d4522', opacity: .22 }), s('path', { d: 'M0,452 q50,12 110,0 t120,0 t120,0 V540 H0 Z', fill: '#4b2d13', opacity: .24 }), s('path', { d: 'M0,276 H340 V290 q-8,7 -17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 t-17,0 Z', fill: D.face('#6fb85a') }));
      for (let k = 0; k < 7; k++) ws.append(s('ellipse', { cx: 18 + (k * 83) % 50 + (k % 2 ? 236 : 0), cy: 330 + k * 28, rx: 9 + k % 4 * 2, ry: 6, fill: D.ball('#a98a68'), opacity: .85, 'data-d3': 1 }));
      ws.append(s('rect', { x: 92, y: 282, width: 146, height: 246, fill: '#233349' }), s('rect', { x: 106, y: 282, width: 118, height: 240, fill: D.cyl('#4b5a66') }), s('rect', { x: 106, y: 282, width: 118, height: 206, fill: A.lin('m4-well', [[0, '#0b1a30', 0], [1, '#0b1a30', .55]]) }), s('rect', { x: 106, y: 486, width: 118, height: 36, fill: A.mat.water('#3a86bd') }), s('ellipse', { cx: 165, cy: 486, rx: 59, ry: 8, fill: '#8fcbea' }), s('path', { d: 'M130,485 q10,-3 20,0 t20,0', stroke: '#fff', 'stroke-width': 2, fill: 'none', opacity: .7, class: 'ja-wave' }));
      for (let r = 0; r < 9; r++) [84, 224].forEach((bx, k) => ws.append(s('rect', { x: bx + ((r + k) % 2 ? 0 : 4), y: 286 + r * 27, width: 21, height: 25, rx: 5, fill: D.face(['#a3aeb8', '#94a1ac', '#adb8c1'][(r + k) % 3]) })));
      ws.append(A.shadow(168, 285, 90), ...[76, 214].map((x) => s('rect', { x, y: 252, width: 40, height: 33, rx: 6, fill: A.mat.stone('#a9b5bf'), filter: 'url(#jm-sh)' })), ...[86, 231].map((x) => s('rect', { x, y: 34, width: 13, height: 222, rx: 2, fill: D.cyl('#a8713d'), filter: 'url(#jm-sh)' })), s('path', { d: 'M62,30 L165,2 L268,30 L262,38 L165,12 L68,38 Z', fill: A.mat.wood('#c56a4a'), filter: 'url(#jm-sh)' }));
      for (let v = -6; v <= 6; v += 2) ws.append(ln(286, wy(v), 298, wy(v), '#192d47', 3), TH(304, wy(v) + 6, mn(v), { sz: 22, a: 'start', hc: '#fff' })); ws.append(ln(292, wy(6), 292, wy(-6), '#192d47', 3), TH(300, wy(6) - 16, '높이(m)', { sz: 21, hc: '#fff' }));
      const dyn = s('g'); ws.append(dyn);
      function drawW(xx) {
        M.clear(dyn); const y = a * xx, R = 11 + Math.abs(a) * 4.2, by = wy(y), side1 = a > 0 ? 1 : -1, rx = 165 + side1 * 0;
        dyn.append(s('rect', { x: 97, y: 50 - R, width: 136, height: 2 * R, rx: 6, fill: D.face('#c08a4e') }), s('rect', { x: 97, y: 50 - R * .5, width: 136, height: 1.6, fill: '#7a4d22', opacity: .35 }), s('rect', { x: 97, y: 50 + R * .35, width: 136, height: 1.6, fill: '#7a4d22', opacity: .35 }));
        for (let k = 0; k < 7; k++) dyn.append(s('path', { d: 'M' + (140 + k * 8) + ',' + (50 - R) + ' q' + 5 * side1 + ',' + R + ' 0,' + 2 * R, fill: 'none', stroke: '#e9d7ab', 'stroke-width': 4 }));
        dyn.append(s('ellipse', { cx: 172, cy: Math.max(288, by + 46), rx: 26, ry: 6, fill: 'url(#ja-gsh)', opacity: by < 250 ? 0 : .35 }), ln(rx + 1, 50 + R - 2, rx + 1, by - 24, '#8a6c36', 5), ln(rx, 50 + R - 2, rx, by - 24, '#e6cf9b', 4), ln(rx, 50 + R, rx, by - 24, '#a5834a', 1.4, { d: '4 4' }));
        const an = -xx * 2 * Math.PI, hx = 40 + 27 * Math.sin(an), hy = 50 - 27 * Math.cos(an); dyn.append(s('rect', { x: 38, y: 45, width: 58, height: 10, rx: 4, fill: A.mat.metal('#9fb1c0') }), ln(41, 52, hx + 1, hy + 2, '#3f4f5e', 9), ln(40, 50, hx, hy, '#8ba1b4', 7), s('circle', { cx: hx, cy: hy, r: 10, fill: D.ball('#d0533a'), 'data-d3': 1 }), s('circle', { cx: 40, cy: 50, r: 6, fill: D.ball('#aab4bd'), 'data-d3': 1 }));
        dyn.append(s('path', { d: 'M145,' + by + ' Q165,' + (by - 48) + ' 185,' + by, fill: 'none', stroke: '#6b7680', 'stroke-width': 4 }), s('path', { d: 'M140,' + by + ' H190 L183,' + (by + 34) + ' Q165,' + (by + 41) + ' 147,' + (by + 34) + ' Z', fill: D.cyl('#b87a3c') }), s('path', { d: 'M153,' + (by + 5) + ' l2,32 M165,' + (by + 6) + ' v33 M177,' + (by + 5) + ' l-2,32', stroke: '#6d4317', 'stroke-width': 1.4, opacity: .5 }), s('ellipse', { cx: 165, cy: by, rx: 25, ry: 6, fill: '#8a5a2b' }), s('ellipse', { cx: 165, cy: by + .5, rx: 21.5, ry: 4.6, fill: '#7cc6f0' }), s('path', { d: 'M142,' + (by + 11) + ' Q165,' + (by + 18) + ' 188,' + (by + 11) + ' M146,' + (by + 27) + ' Q165,' + (by + 34) + ' 184,' + (by + 27), fill: 'none', stroke: '#8ba1b4', 'stroke-width': 4 }), s('path', { d: 'M143,' + (by + 10) + ' Q152,' + (by + 13.5) + ' 160,' + (by + 14), fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: .8 }), ln(196, by, 284, by, C.a, 3, { d: '4 6' }));
      }
      gs.append(s('rect', { x: 0, y: 0, width: 560, height: 560, fill: '#fdfdfd', opacity: 1 }));
      const pl = graph(gs, 20, 20, 520, 520, { xmin: -6.5, xmax: 6.5, ymin: -6.5, ymax: 6.5 });
      const shade = s('g'); pl.root.prepend(shade);
      const line = (k, c, w, op, dash) => { const e = ln(pl.X(-6.5), pl.Y(-6.5 * k), pl.X(6.5), pl.Y(6.5 * k), c, w, { o: op, d: dash }); return e; };
      function drawG(xx = x) {
        M.clear(pl.layer); M.clear(pl.top); M.clear(shade);
        if (step === 0) { Object.keys(seen).forEach((k) => pl.top.append(pl.dot(+k, 2 * k, C.b, 9))); pl.top.append(s('circle', { cx: pl.X(xx), cy: pl.Y(2 * xx), r: 14, fill: 'none', stroke: C.a, 'stroke-width': 4, 'data-d3': 1 })); }
        if (step === 1) { if (dens === 3) pl.layer.append(line(2, C.b, 6)); else { const d = [1, .5, .1][dens]; for (let k = Math.round(-3 / d); k <= Math.round(3 / d); k++) pl.top.append(s('circle', { cx: pl.X(k * d), cy: pl.Y(2 * k * d), r: [9, 7.5, 5][dens], fill: D.ball(C.b), 'data-d3': 1, stroke: '#fff', 'stroke-width': dens === 2 ? .6 : 1.5 })); } }
        const quads = (k) => (k > 0 ? [[pl.X(0), 0], [0, pl.Y(0)]] : [[0, 0], [pl.X(0), pl.Y(0)]]).forEach(([p, q]) => shade.append(s('rect', { x: p, y: q, width: 260, height: 260, fill: k > 0 ? '#def1fe' : '#dfeafb', opacity: .75 })));
        if (step === 2) { quads(a); Object.keys(aSeen).forEach((k) => +k !== a && pl.layer.append(line(+k, '#93adc5', 2.5, .55))); pl.layer.append(line(a, C.b, 6)); pl.top.append(ln(pl.X(1), pl.Y(0), pl.X(1), pl.Y(a), C.a, 4, { d: '3 7' }), pl.dot(0, 0, C.ink, 8), pl.dot(1, a, C.a, 10), TH(pl.X(1) + 14, pl.Y(a) + (a > 0 ? 22 : -8), '(1, ' + (Number.isInteger(a) ? mn(a) : 'a') + ')', { sz: 20, a: 'start', c: C.a })); }
        if (step === 3) { if (sub) { pl.layer.append(line(sub, sol ? C.g : C.red, 6)); } pl.top.append(pl.dot(0, 0, C.ink, 8)); const [p, q] = tg.p; pl.top.append(s('path', { d: star(pl.X(p), pl.Y(q), 17), fill: D.ball('#f1b72f'), stroke: '#a86f0c', 'stroke-width': 2, filter: 'url(#jm-sh)' }), TH(pl.X(p) + (p > 0 === Math.abs(p) > 4 ? -22 : 22), pl.Y(q) + 7, P2(p, q), { sz: 21, a: p > 0 === Math.abs(p) > 4 ? 'end' : 'start' })); }
      }
      const star = (cx, cy, r) => { let d = ''; for (let k = 0; k < 10; k++) { const z = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; d += (k ? 'L' : 'M') + (cx + q * Math.cos(z)).toFixed(1) + ',' + (cy + q * Math.sin(z)).toFixed(1); } return d + 'Z'; };
      let shown = 0;
      const turn = (nx) => { const f = shown; x = nx; tw(260 + 240 * Math.abs(nx - f), (k) => { shown = f + (nx - f) * k; drawW(shown); drawG(shown); }, () => { if (step === 0) { const n0 = Object.keys(seen).length; seen[nx] = 1; drawG(); drawSide(); if (n0 < 7 && Object.keys(seen).length === 7) cheer('표를 다 채웠어요!', 'info'); } }); };
      const PT = [[1, 3], [2, -4], [-2, -1], [-4, 6], [2, 5], [-3, -3], [4, -2], [-2, 6], [6, 3], [-2, 5], [2, 6], [-6, 3], [4, 6], [2, -3], [5, -5]];
      let bag = []; const newT = () => { if (!bag.length) bag = M.shuffle(PT); const p = bag.pop(); tg = { p, k: p[1] / p[0] }; sol = false; sub = false; a = 1; shown = x = 1; };
      function drawSide() {
        M.clear(side); const full = Object.keys(seen).length === 7;
        if (step === 0) {
          side.append(big('손잡이 ' + (x < 0 ? '반대로 ' + -x : x) + '바퀴 (x = ' + mn(x) + ')', '두레박의 높이 y = ' + mn(2 * x)));
          const sl = M.slider({ label: '바퀴 수 x', min: -3, max: 3, value: x, onInput: turn }); side.append(sl.el);
          side.append(h('div', { class: 'm4-tw' }, h('table', { class: 'tbl' }, h('tr', null, h('th', null, 'x'), [-3, -2, -1, 0, 1, 2, 3].map((k) => h('td', { class: k === x ? 'hot' : '' }, mn(k)))), h('tr', null, h('th', null, 'y'), [-3, -2, -1, 0, 1, 2, 3].map((k) => h('td', { class: k === x ? 'hot' : '' }, seen[k] ? mn(2 * k) : '?'))))));
          if (!full) side.append(msg(seen[1] && !seen[2] ? '한 바퀴에 2 m 올라왔어요. <b>두 바퀴, 세 바퀴면 몇 m일까요?</b> 먼저 말하고 돌려 봐요.' : 'x 막대를 움직여 일곱 칸을 모두 채워요. 반대로도 돌려 봐요.'));
          else {
            side.append(msg('표에서 x가 1에서 2배, 3배가 될 때 y는 어떻게 되나요? x와 y 사이의 관계식을 골라요.')); const O = ['y = x + 2', 'y = 2x', 'y = ' + fr('x', 2), 'y = ' + fr(2, 'x')];
            const ch = choices(O, (k) => { if (rel === 1) return; rel = k; if (k === 1) A.burst(ws, 165, wy(a * shown), { kind: 'drop', n: 16, spread: 80 }); cheer(k === 1 ? '관계식을 찾았어요!' : '표의 수를 넣어 확인해요', k === 1 ? 'good' : 'bad'); drawSide(); }); if (rel !== null) ch.children[rel].classList.add(rel === 1 ? 'right' : 'wrong'); side.append(ch);
            if (rel === 1) side.append(msg('x가 2배, 3배가 되면 y도 2배, 3배가 돼요. <b>y는 x에 정비례해요.</b>', 'ok'), ctl(M.btn('점을 더 촘촘히 ▶', () => { step = 1; tb.set(1); enter(); }, 'primary')));
            else if (rel !== null) side.append(msg(['x = 2이면 2 + 2 = 4로 맞지만, x = 1이면 3이 되어 표와 달라요.', '', 'x = 2이면 1이 되어 표와 달라요.', 'x = 2이면 1이 되어 표와 달라요.'][rel], 'no'));
          }
        } else if (step === 1) {
          side.append(big('x의 값 사이의 간격', ['1바퀴씩', '반 바퀴씩', '0.1바퀴씩', '모든 수'][dens]));
          const ch = choices(['1바퀴씩', '반 바퀴씩', '0.1바퀴씩', '모든 수'], (k) => { if (k === 3 && !(dset[1] && dset[2])) { cheer('먼저 간격을 좁혀 봐요', 'info'); return; } dens = k; dset[k] = 1; if (k === 3 && !dset.c) { dset.c = 1; A.burst(gs, pl.X(1) + 20, pl.Y(2) + 20, { kind: 'spark', n: 16, spread: 130 }); cheer('점이 모여 직선이 됐어요!'); } drawG(); drawSide(); }); ch.children[dens].classList.add('right'); side.append(ch);
          side.append(dens < 3 ? msg(dens === 0 ? '손잡이를 반 바퀴만 돌릴 수도 있어요. 간격을 점점 좁히면 점들은 어떤 모양이 될까요?' : '점들이 어떤 모양으로 늘어서고 있나요? x의 값이 모든 수라면 어떻게 될지 말한 뒤에 눌러 봐요.') : msg('x의 값이 모든 수일 때 y = 2x의 그래프는 <b>원점을 지나는 직선</b>이에요. 하나도 돌리지 않으면(x = 0) 높이도 0이니까 원점을 지나요.', 'ok'));
          if (dens === 3) side.append(ctl(M.btn('줄 감는 통 바꾸기 ▶', () => { step = 2; tb.set(2); enter(); }, 'primary')));
        } else if (step === 2) {
          side.append(big('한 바퀴에 a m · a = ' + nH(a), axH(a)));
          side.append(M.slider({ label: 'a', min: -5, max: 5, step: .5, value: a, skip: 0, fmt: nH, onInput: (v) => { aSeen[a] = 1; a = v; drawW(1); drawG(); upd(); } }).el);
          const u = h('div', { class: 'm4-col' }); side.append(u);
          const upd = () => { const nb = side.querySelector('.m4-big'); nb.innerHTML = '<small>한 바퀴에 a m · a = ' + nH(a) + '</small>' + axH(a); const n = Object.keys(aSeen).concat(a).map(Number), both = n.some((v) => v > 0) && n.some((v) => v < 0); M.clear(u).append(msg(a > 0 ? 'a &gt; 0이면 손잡이를 돌릴 때 두레박이 올라와요. 그래프는 <b>제1사분면과 제3사분면</b>을 지나요.' : '줄을 반대로 감아서 a &lt; 0이에요. 그래프는 <b>제2사분면과 제4사분면</b>을 지나요.', 'ok'), msg(both && n.length > 5 ? 'a의 <b>절댓값</b>이 클수록 그래프는 y축에 가까워져요. 회색 선들과 비교해 봐요.' : '통이 굵을수록 한 바퀴에 줄이 더 많이 감겨요. a를 양수와 음수로 여러 번 바꿔 봐요. a가 커질 때, 0에 가까워질 때 직선은 어떻게 움직이나요?'), ctl(M.btn('a 알아내기 ▶', () => { step = 3; tb.set(3); enter(); }, 'primary'))); };
          upd();
        } else {
          side.append(big('별을 지나게 만든 그래프 ' + hit + '개', '<span class="eq">' + axH(a) + '</span>'));
          const [p, q] = tg.p;
          if (!sol) {
            side.append(msg('그래프가 별 ' + P2(p, q) + jo(q, '을', '를') + ' 지나게 하려면 a는 얼마여야 할까요? 계산해서 a를 맞춘 다음 그려 봐요.'), M.slider({ label: 'a', min: -5, max: 5, step: .5, value: a, skip: 0, fmt: nH, onInput: (v) => { a = v; if (sub) { sub = false; drawG(); } drawW(1); side.querySelector('.eq').innerHTML = axH(a); } }).el, ctl(M.btn('이 a로 그리기', () => { sub = a; sol = Math.abs(a - tg.k) < 1e-9; if (sol) { hit++; cheer('별을 지나요!'); } else cheer('별을 비껴갔어요', 'bad'); drawG(); drawSide(); if (sol) A.win(gs, pl.ox + pl.X(tg.p[0]), pl.oy + pl.Y(tg.p[1])); }, 'primary')));
            if (sub) side.append(msg('x = ' + mn(p) + '일 때 y = ' + nH(sub * p) + ', 별의 y좌표는 ' + mn(q) + '. y = ax에 x = ' + mn(p) + ', y = ' + mn(q) + jo(q, '을', '를') + ' 넣어 봐요.', 'no'));
          } else side.append(msg('y = ax에 x = ' + mn(p) + ', y = ' + mn(q) + jo(q, '을', '를') + ' 넣으면<br><b>' + mn(q) + ' = a × ' + par(p) + ', a = ' + nH(tg.k) + '</b>', 'ok'), ctl(M.btn('다음 별 ▶', () => { newT(); drawW(1); drawG(); drawSide(); }, 'primary')));
        }
      }
      function enter() { tw.stop(); a = 2; if (step === 0) shown = x; else { x = shown = 1; } if (step === 2) aSeen = {}; if (step === 3) newT(); drawW(shown); drawG(); drawSide(); }
      const tb = tabs(['돌려 보기', '촘촘히 찍기', 'a 바꾸기', '별 맞히기'], 0, (v) => { if (step === 0) shown = x; step = v; if (v === 0) x = 0; enter(); });
      el.append(tb, h('div', { class: 'm4-tri' }, box(ws), box(gs), side)); enter();
      return () => tw.stop();
    },
  });

  /* ================= 6. 넓이가 같은 젤리 판 ================= */
  M.reg('g1u4a6', {
    unit: U, sec: 3, order: 1, page: 128, kind: 'op', title: '젤리 판 늘이기: 넓이는 그대로, 꼭짓점은 어디로?',
    scene: { icon: '▭', tag: '젤리 공방', html: '넓이가 <b>12 cm<sup>2</sup></b>인 직사각형 젤리 판이 있어요. 두께는 그대로 두고 가로를 늘이면 세로가 줄어들어요. 꼭짓점을 끌어 여러 모양으로 만들어 보세요.', q: '가로를 끝없이 늘이면 세로는 언젠가 0 cm가 될까?' },
    concept: '<p>x의 값이 2배, 3배, 4배, …로 변함에 따라 y의 값이 ' + fr(1, 2) + '배, ' + fr(1, 3) + '배, ' + fr(1, 4) + '배, …로 변할 때, y는 x에 <b>반비례</b>한다고 하고 <b>y = ' + fr('a', 'x') + ' (a ≠ 0)</b>로 나타내요. 이때 x와 y의 곱 xy는 항상 a로 일정해요.</p><ul><li>x의 값이 0이 아닌 모든 수일 때 그래프는 좌표축에 점점 가까워지면서 한없이 뻗어 나가는 <b>한 쌍의 매끄러운 곡선</b>이에요.</li><li>a &gt; 0이면 제1사분면과 제3사분면, a &lt; 0이면 제2사분면과 제4사분면을 지나요.</li></ul>',
    notes: { ask: ['가로와 세로를 곱하면 어떤 수가 되나요? 모양을 바꾸어도 그대로인가요?', '점들을 곧은 선으로 이으면 왜 안 될까요?', 'x = 0일 때 y의 값이 없는 까닭은 무엇일까요?'], err: ['x가 커질 때 y가 작아지기만 하면 모두 반비례라고 생각함', '그래프가 언젠가 좌표축과 만난다고 생각함'], min: 25 },
    mount(el) {
      let step = 0, x = 3, seen = { 3: 1 }, trail = [], pre = null, a = 12, z = 1, tg = null, g = 1, res = null, hit = 0, aS = {}, zs = {}, curve = false;
      const svg = mk(600, 600), side = h('div', { class: 'm4-col' }), tw = tweener();
      const XS = [1, 2, 3, 4, 6, 12], n1 = (v) => (Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? mn(Math.round(v * 10) / 10) : '약 ' + mn(v.toFixed(1)));
      let pl = null, lay = null, hd = null, shd = null;
      function frame() {
        M.clear(svg).append(s('rect', { x: 0, y: 0, width: 600, height: 600, fill: '#fdfdfd', opacity: 1 }));
        pl = step < 2 ? graph(svg, 50, 20, 530, 530, { xmin: 0, xmax: 13.25, ymin: 0, ymax: 13.25 }) : graph(svg, 20, 20, 560, 560, { xmin: -13.5, xmax: 13.5, ymin: -13.5, ymax: 13.5, grid: 1, label: 4 }); if (step > 1) { const ya = pl.root.querySelectorAll('.axl')[1]; ya.setAttribute('x', pl.X(0) - 9); ya.setAttribute('y', 14); ya.setAttribute('text-anchor', 'end'); }
        if (step < 2) svg.append(T(470, 592, '가로 x (cm)', { sz: 19, c: C.sub }), T(124, 40, '세로 y (cm)', { sz: 19, c: C.sub, a: 'start' }));
        lay = s('g'); pl.layer.append(lay); shd = s('g'); pl.root.prepend(shd); hd = null;
        if (step === 0) { hd = s('circle', { r: 15, class: 'handle', stroke: C.a, 'data-d3': 1 }); M.drag(svg, hd, (p) => { const px = clamp(pl.ix(p.x - pl.ox), .94, 12.6), py = clamp(pl.iy(p.y - pl.oy), .94, 12.6); setX(clamp(Math.sqrt(px * 12 / py), 1, 12)); }); pl.top.append(hd); }
      }
      const jelly = (w, t) => { const x0 = pl.X(0), y0 = pl.Y(0), W = pl.X(w) - x0, Hh = y0 - pl.Y(t); const k = s('g'); k.append(s('rect', { x: x0 + 3, y: y0 - Hh + 4, width: W + 3, height: Hh + 1, rx: 5, fill: '#6d1f33', opacity: .22 }), s('rect', { x: x0 + 6, y: y0 - Hh + 9, width: W + 5, height: Hh - 1, rx: 7, fill: '#6d1f33', opacity: .12 }), s('rect', { x: x0, y: y0 - Hh, width: W, height: Hh, rx: 3, fill: A.lin('m4-jel', [[0, '#ffb3c2', .94], [.35, '#f5819a', .9], [1, '#e0506f', .92]], 'd') }), s('rect', { x: x0 + 1.5, y: y0 - Hh + 1.5, width: Math.max(0, W - 3), height: Math.max(0, Hh - 3), rx: 3, fill: 'none', stroke: '#fff', 'stroke-width': 2.2, opacity: .55 }), s('path', { d: 'M' + (x0 + W) + ',' + (y0 - Hh) + ' V' + y0 + ' H' + x0, fill: 'none', stroke: '#b23a55', 'stroke-width': 2.5, opacity: .8 }));
        if (W > 26 && Hh > 26) k.append(s('rect', { x: x0 + 9, y: y0 - Hh + 8, width: W - 18, height: Math.min(11, Hh * .2), rx: 5.5, fill: '#fff', opacity: .55 }), ...[[.24, .62, 5], [.7, .5, 3.6], [.52, .8, 4.2], [.84, .78, 2.8]].map(([a0, b0, r]) => s('circle', { cx: x0 + W * a0, cy: y0 - Hh + Hh * b0, r, fill: '#fff', opacity: .32, 'data-d3': 1 }))); return k; };
      /* 자연수 자리에 닿으면 젤리가 한 번 출렁인다 */
      const jiggle = () => { const k = lay && lay.firstChild; if (!k || A.quiet()) return; k.style.transformBox = 'view-box'; k.style.transformOrigin = pl.X(0) + 'px ' + pl.Y(0) + 'px'; k.animate([{ scale: '1 1' }, { scale: '1.035 .95' }, { scale: '.98 1.03' }, { scale: '1.01 .985' }, { scale: '1 1' }], { duration: 460, easing: 'ease-out' }); };
      const both = (k, c, w, op) => { const q = s('g'); [[-13.5, -.02], [.02, 13.5]].forEach(([p, r]) => q.append(pl.path(pl.fpath((v) => k / v, p, r, 900), c, w, null, op))); return q; };
      const star = (cx, cy, r) => { let d = ''; for (let k = 0; k < 10; k++) { const t = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; d += (k ? 'L' : 'M') + (cx + q * Math.cos(t)).toFixed(1) + ',' + (cy + q * Math.sin(t)).toFixed(1); } return d + 'Z'; };
      function draw() {
        M.clear(lay); M.clear(shd);
        if (step === 0) {
          lay.append(jelly(x, 12 / x)); if (curve) lay.append(pl.path(pl.fpath((v) => 12 / v, .8, 13.25, 400), C.b, 5));
          trail.forEach((v) => lay.append(s('circle', { cx: pl.X(v), cy: pl.Y(12 / v), r: 4, fill: D.ball('#7fa6dd'), 'data-d3': 1 }))); Object.keys(seen).forEach((k) => lay.append(pl.dot(+k, 12 / k, C.b, 9)));
          hd.setAttribute('cx', pl.X(x)); hd.setAttribute('cy', pl.Y(12 / x));
        } else if (step === 1) {
          const v = ZX[z] ; lay.append(pl.path(pl.fpath((t) => 12 / t, .8, 13.25, 400), C.b, 5));
          if (v >= .9 && v <= 13) lay.append(jelly(v, 12 / v), pl.dot(v, 12 / v, C.a, 11)); else if (v > 13) lay.append(jelly(13.4, 12 / v), TH(pl.X(9.2), pl.Y(2.6), '화면 밖으로 길게 이어져요 ▶', { sz: 20 })); else lay.append(jelly(Math.max(v, .1), 13.4), TH(pl.X(2.2), pl.Y(10.4), '▲ 화면 위로 높이 이어져요', { sz: 20, a: 'start' }));
        } else {
          const k = step === 2 ? a : res !== null ? res : null;
          if (k) (k > 0 ? [[pl.X(0), 0], [0, pl.Y(0)]] : [[0, 0], [pl.X(0), pl.Y(0)]]).forEach(([p, q]) => shd.append(s('rect', { x: p, y: q, width: 280, height: 280, fill: k > 0 ? '#def1fe' : '#dfeafb', opacity: .8 })));
          if (step === 2) { Object.keys(aS).forEach((v) => +v !== a && lay.append(both(+v, '#93adc5', 2, .5))); lay.append(both(a, C.b, 6)); XS.concat(XS.map((v) => -v)).filter((v) => a % v === 0).forEach((v) => lay.append(pl.dot(v, a / v, C.a, 7))); }
          else { if (res !== null) lay.append(both(res, res === tg.k ? C.g : C.red, 5)); const [p, q] = tg.p; lay.append(s('path', { d: star(pl.X(p), pl.Y(q), 17), fill: D.ball('#f1b72f'), stroke: '#a86f0c', 'stroke-width': 2, filter: 'url(#jm-sh)' }), TH(pl.X(p) + (p > 0 ? 24 : -24), pl.Y(q) + (q > 0 ? -10 : 24), P2(p, q), { sz: 21, a: p > 0 ? 'start' : 'end' })); }
        }
      }
      const ZX = [.01, .1, 1, 12, 120, 1200];
      const setX = (v) => { const near = XS.find((k) => Math.abs(k - v) < .13 + k * .012); x = near || v; const had = Object.keys(seen).length; if (near) seen[near] = 1; else if (!trail.some((t) => Math.abs(t - x) < .16 + x * .02)) trail.push(x); draw(); info(); if (Object.keys(seen).length > had) jiggle(); if (Object.keys(seen).length === 6 && had < 6) { cheer('표를 다 채웠어요!', 'info'); drawSide(); } };
      let bg = null, tbx = null, sx = null;
      const info = () => { if (step !== 0 || !bg) return; bg.innerHTML = '<small>넓이 12 cm<sup>2</sup> 그대로</small>가로 ' + n1(x) + ' cm, 세로 ' + n1(12 / x) + ' cm'; M.clear(tbx).append(h('tr', null, h('th', null, 'x'), XS.map((k) => h('td', { class: k === x ? 'hot' : '' }, k))), h('tr', null, h('th', null, 'y'), XS.map((k) => h('td', { class: k === x ? 'hot' : '' }, seen[k] ? 12 / k : '?')))); if (sx) sx.set(x); };
      const NP = [[2, 3], [-3, 4], [4, -2], [-2, -5], [1, -6], [3, 5], [-4, 4], [5, 2], [-6, -2], [-1, 9], [6, -3], [-3, -3]]; let bag = [];
      const newT = () => { if (!bag.length) bag = M.shuffle(NP); const p = bag.pop(); tg = { p, k: p[0] * p[1] }; res = null; g = 1; };
      function drawSide() {
        M.clear(side); bg = tbx = sx = null;
        if (step === 0) {
          bg = h('div', { class: 'm4-big' }); tbx = h('table', { class: 'tbl' }); sx = M.slider({ label: '가로 x', min: 1, max: 12, step: .1, value: x, fmt: () => '', onInput: setX });
          side.append(bg, sx.el, h('div', { class: 'm4-tw' }, tbx)); info();
          if (pre === null) side.append(msg('먼저 예상해요. <b>가로를 2배로 늘이면 세로는 어떻게 될까요?</b>'), choices(['늘인 만큼 줄어든다', '2배가 된다', fr(1, 2) + '배가 된다', '변하지 않는다'], (k) => { pre = k; cheer('예상을 적어 뒀어요. 확인해 봐요!', 'info'); drawSide(); }));
          else if (Object.keys(seen).length < 6) side.append(msg('꼭짓점의 동그란 손잡이나 막대를 움직여 표의 여섯 칸을 모두 채워요. 가로를 3 cm에서 6 cm로 바꾸면 세로는?'));
          else side.append(msg((pre === 2 ? '예상이 맞았어요! ' : '처음 예상과 비교해 봐요. ') + '가로가 2배, 3배가 되면 세로는 ' + fr(1, 2) + '배, ' + fr(1, 3) + '배가 돼요. x와 y의 곱은 항상 12이니까 <b>xy = 12, 곧 y = ' + fr(12, 'x') + '</b>예요. y는 x에 <b>반비례</b>해요.', 'ok'), ctl(M.btn('꼭짓점이 지나는 길 보기', () => { const on = curve; if (!curve) cheer('매끄러운 곡선이에요!'); curve = true; draw(); const e = lay.querySelector('path[fill="none"][stroke="' + C.b + '"]'); if (!on && e && !A.quiet()) { const n = e.getTotalLength(); e.animate([{ strokeDasharray: n + ' ' + n, strokeDashoffset: n }, { strokeDasharray: n + ' ' + n, strokeDashoffset: 0 }], { duration: 1100, easing: 'ease-in-out' }); } }), M.btn('더 멀리 늘이기 ▶', () => { step = 1; tb.set(1); enter(); }, 'primary')));
        } else if (step === 1) {
          const v = ZX[z], y = 12 / v; const f = (q) => String(+q.toFixed(4)); zs[z] = 1;
          side.append(big('가로와 세로', '가로 ' + f(v) + ' cm<br>세로 ' + f(y) + ' cm'), h('div', { class: 'm4-ch' }, M.btn('◀ 가로를 줄이기', () => { if (z > 0) { z--; zz(); } }), M.btn('가로를 늘이기 ▶', () => { if (z < 5) { z++; zz(); } })));
          const all = zs[0] && zs[5]; side.append(msg(z === 0 ? '가로가 아주 짧아지면 세로는 <b>1200 cm</b>, 곧 12 m나 돼요. 그래도 가로가 0이면 넓이 12&nbsp;cm<sup>2</sup>를 만들 수 없어요.' : z === 5 ? '가로를 12 m로 늘여도 세로는 <b>0.01 cm</b>로 남아 있어요. 0이 되지는 않아요.' : '젤리가 끊어지지 않는다고 상상해요. 가로를 양쪽 끝까지 바꿔 보며 세로가 0이 되는지 살펴봐요.', z === 0 || z === 5 ? 'ok' : ''));
          if (all) side.append(msg('그래프는 두 좌표축에 <b>점점 가까워지지만 만나지는 않아요.</b>', 'ok'), ctl(M.btn('음수까지 넓히기 ▶', () => { step = 2; tb.set(2); enter(); }, 'primary')));
        } else if (step === 2) {
          const b1 = big('x는 0이 아닌 모든 수 · a = ' + mn(a), ovH(a)), u = h('div', { class: 'm4-col' });
          const upd = () => { b1.innerHTML = '<small>x는 0이 아닌 모든 수 · a = ' + mn(a) + '</small>' + ovH(a); const n = Object.keys(aS).map(Number).concat(a); M.clear(u).append(msg(a > 0 ? 'x와 y의 곱이 양수이니 두 수의 부호가 같아요. 그래프는 <b>제1사분면과 제3사분면</b>을 지나요.' : 'x와 y의 곱이 음수이니 두 수의 부호가 달라요. 그래프는 <b>제2사분면과 제4사분면</b>을 지나요.', 'ok'), msg(n.length > 5 && n.some((v) => v < 0) && n.some((v) => v > 0) ? 'a의 <b>절댓값</b>이 클수록 곡선은 원점에서 멀어져요. 회색 곡선들과 비교해 봐요.' : 'a를 양수와 음수로 여러 번 바꿔 봐요. 곡선이 원점에서 멀어지는 때는 언제인가요?'), ctl(M.btn('a 알아내기 ▶', () => { step = 3; tb.set(3); enter(); }, 'primary'))); };
          side.append(b1, M.slider({ label: 'a', min: -12, max: 12, step: 1, value: a, skip: 0, onInput: (v) => { aS[a] = 1; const ks = Object.keys(aS); if (ks.length > 9) delete aS[ks[0]]; a = v; draw(); upd(); } }).el, u); upd();
        } else {
          const [p, q] = tg.p, ok = res === tg.k; const b1 = big('별을 지나게 만든 곡선 ' + hit + '개', ovH(ok ? tg.k : g)); side.append(b1);
          if (!ok) {
            side.append(msg('반비례 관계 y = ' + fr('a', 'x') + '의 그래프가 별 ' + P2(p, q) + jo(q, '을', '를') + ' 지나요. a는 얼마일까요?'), M.slider({ label: 'a', min: -20, max: 20, step: 1, value: g, skip: 0, onInput: (v) => { g = v; b1.innerHTML = '<small>별을 지나게 만든 곡선 ' + hit + '개</small>' + ovH(g); if (res !== null) { res = null; draw(); } } }).el, ctl(M.btn('이 a로 그리기', () => { res = g; if (g === tg.k) { hit++; cheer('별을 지나요!'); } else cheer('별을 비껴갔어요', 'bad'); draw(); drawSide(); if (g === tg.k) A.win(svg, pl.ox + pl.X(tg.p[0]), pl.oy + pl.Y(tg.p[1])); }, 'primary')));
            if (res !== null) side.append(msg('그래프 위의 점은 x좌표와 y좌표를 곱하면 항상 a가 돼요. 별의 두 좌표를 곱해 봐요. 부호도 살펴봐요.', 'no'));
          } else side.append(msg('xy = a이므로<br><b>a = ' + par(p) + ' × ' + par(q) + ' = ' + mn(tg.k) + '</b>', 'ok'), ctl(M.btn('다음 별 ▶', () => { newT(); draw(); drawSide(); }, 'primary')));
        }
      }
      const zz = () => { draw(); drawSide(); };
      function enter() { if (step === 1) { z = 3; zs = {}; } if (step === 2) { a = 12; aS = {}; } if (step === 3) newT(); frame(); draw(); drawSide(); }
      const tb = tabs(['꼭짓점 끌기', '아주 길게, 아주 짧게', 'a 바꾸기', '별 맞히기'], 0, (v) => { step = v; enter(); });
      el.append(tb, h('div', { class: 'm4-two' }, box(svg), side)); enter();
      return () => tw.stop();
    },
  });

  /* ================= 7. 측정 장부 탐정단 ================= */
  M.reg('g1u4a7', {
    unit: U, sec: 3, order: 2, page: 132, kind: 'game', title: '측정 장부 탐정단: 나눌까, 곱할까?',
    scene: { icon: '⌕', tag: '탐정 사무소', html: '의뢰인들이 두 양을 재어 적은 장부를 들고 왔어요. 커진다고 모두 정비례일까요? 작아진다고 모두 반비례일까요? <b>나누기 돋보기</b>와 <b>곱하기 돋보기</b>로 변하지 않는 수를 찾아 가려내세요.', q: '정비례와 반비례를 한눈에 가려내는 가장 확실한 증거는 무엇일까?' },
    concept: '<ul><li><b>정비례</b> y = ax: x의 값이 2배가 되면 y의 값도 2배. x가 0이 아닐 때 <b>y ÷ x</b>가 항상 a로 일정해요.</li><li><b>반비례</b> y = ' + fr('a', 'x') + ': x의 값이 2배가 되면 y의 값은 ' + fr(1, 2) + '배. <b>x × y</b>가 항상 a로 일정해요.</li><li>y = x + 3, y = 20 − x처럼 어느 쪽도 일정하지 않으면 정비례도 반비례도 아니에요.</li></ul>',
    notes: { ask: ['x가 커질 때 y가 커지기만 하면 정비례라고 말해도 될까요?', '장부에서 어떤 두 칸을 비교하면 가장 빨리 가려낼 수 있나요?', 'y = −2x에서 x가 커지면 y는 작아져요. 그래도 정비례일까요?'], err: ['x가 커질 때 y가 작아지면 모두 반비례라고 판단함', '더한 수가 일정한 관계를 정비례로 판단함'], min: 20 },
    mount(el) {
      const X = [1, 2, 3, 4, 6];
      const CS = [
        { t: '1분에 15 L씩 물이 나오는 샤워기를 x분 동안 썼을 때 <b>쓴 물의 양 y L</b>', f: (x) => 15 * x, k: 0, e: 'y = 15x', w: 'y ÷ x가 항상 15예요.' },
        { t: '길이가 60 cm인 리본을 x명이 똑같이 나눌 때 <b>한 명이 받는 길이 y cm</b>', f: (x) => 60 / x, k: 1, e: 'y = ' + fr(60, 'x'), w: 'x × y가 항상 60이에요.' },
        { t: '동생이 x살일 때 네 살 많은 <b>언니의 나이 y살</b>', f: (x) => x + 4, k: 2, e: 'y = x + 4', w: '함께 커지지만 x가 2배가 되어도 y는 2배가 아니에요.' },
        { t: '길이가 20 cm인 엿을 x cm 먹었을 때 <b>남은 길이 y cm</b>', f: (x) => 20 - x, k: 2, e: 'y = 20 − x', w: 'y가 작아지지만 x × y가 일정하지 않아요. 작아진다고 모두 반비례는 아니에요.' },
        { t: '48쪽짜리 문제집을 매일 x쪽씩 풀 때 <b>끝내는 데 걸리는 날수 y일</b>', f: (x) => 48 / x, k: 1, e: 'y = ' + fr(48, 'x'), w: 'x × y가 항상 48이에요.' },
        { t: '지금 기온이 0 °C이고 1시간에 2 °C씩 내려갈 때 <b>x시간 뒤의 기온 y °C</b>', f: (x) => -2 * x, k: 0, e: 'y = −2x', w: 'y가 작아지는데도 y ÷ x가 항상 −2예요. a가 음수인 정비례 관계예요.' },
        { t: '한 장에 300원인 스티커 x장을 200원짜리 봉투에 담을 때 <b>내야 하는 돈 y원</b>', f: (x) => 300 * x + 200, k: 2, e: 'y = 300x + 200', w: '봉툿값 때문에 y ÷ x가 일정하지 않아요. x가 2배가 되어도 y는 2배가 아니에요.' },
        { t: '12 km 길이의 자전거 길을 시속 x km로 달릴 때 <b>걸리는 시간 y시간</b>', f: (x) => 12 / x, k: 1, e: 'y = ' + fr(12, 'x'), w: 'x × y가 항상 12예요.' },
        { t: '한 변의 길이가 x cm인 <b>정육각형의 둘레의 길이 y cm</b>', f: (x) => 6 * x, k: 0, e: 'y = 6x', w: 'y ÷ x가 항상 6이에요.' },
      ];
      let L = [], i = 0, dv = false, ml = false, pick = null, ok = 0, d2 = false;
      const svg = mk(780, 420), bars = s('g'), side = h('div', { class: 'm4-col' }), low = h('div', { class: 'm4-tw' }), who = A.PEOPLE.doyun({ h: 196, look: -.7, face: 'think', pose: 'think' });
      svg.append(A.scene('room', { w: 780, h: 420, ground: 366, window: false }), bars, s('g', { transform: 'translate(712,404)' }, who));
      const q2 = (v) => { const [p, q] = toFr(v); return M.fracHTML(p, q); };
      const NM = ['정비례', '반비례', '둘 다 아니에요'], COL = ['#e2834a', '#3f86d6', '#8b7bc4'];
      let grow = true;
      function drawB() {
        const c = L[i], ys = X.map(c.f), mx = Math.max(...ys.map(Math.abs)), neg = ys[0] < 0, col = pick === null ? '#d9a441' : COL[c.k];
        const sy = neg ? 64 : 350; M.clear(bars).append(neg ? s('g') : D.shadow(330, 378, 320, 10, .25), s('path', { d: 'M20,' + sy + ' h600 l24,-22 h-600 Z', fill: A.mat.wood('#e0b478') }), s('path', { d: 'M620,' + sy + ' l24,-22 v12 l-24,22 Z', fill: '#8a5a2b' }), s('rect', { x: 20, y: sy, width: 600, height: 12, fill: A.mat.wood('#b98350') }), s('path', { d: 'M20,' + (sy + .8) + ' h600', stroke: '#fff', 'stroke-width': 1.6, opacity: .7 })); const mk1 = [];
        const b0 = neg ? 76 : 344;
        X.forEach((x, k) => { const hh = Math.max(5, Math.abs(ys[k]) / mx * 262), bx = 56 + k * 116, by = neg ? b0 : b0 - hh, two = d2 && (k === 0 || k === 1), bb = D.box(bx, by, 62, hh, 20, two ? '#d9541e' : col); bars.append(bb); mk1.push(bb); bars.append(TH(bx + 34, neg ? by + hh + 28 : by - 20, mn(ys[k]), { sz: 25, hc: '#fff', c: two ? C.a : C.ink })); bars.append(TH(bx + 31, neg ? 36 : 392, 'x = ' + x, { sz: 21, hc: '#fff', c: C.sub })); });
        if (grow && !A.quiet()) mk1.forEach((e, k) => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = neg ? '50% 0' : '50% 100%'; e.animate([{ scale: '1 .02' }, { scale: '1 1.05', offset: .75 }, { scale: '1 1' }], { duration: 520, delay: k * 70, easing: 'ease-out', fill: 'backwards' }); }); grow = false;
        bars.append(T(24, neg ? 404 : 28, '막대의 길이로 y의 값을 나타냈어요', { sz: 21, a: 'start', c: C.sub }));
      }
      function drawT() {
        const c = L[i], ys = X.map(c.f), t = h('table', { class: 'tbl' }), row = (n, f, cls) => t.append(h('tr', null, h('th', { html: n }), X.map((x, k) => h('td', { class: cls || '', html: f(x, ys[k]) }))));
        row('x', (x) => x, d2 ? '' : ''); row('y', (x, y) => mn(y)); if (dv) row('y ÷ x', (x, y) => q2(y / x), c.k === 0 ? 'hot' : ''); if (ml) row('x × y', (x, y) => mn(x * y), c.k === 1 ? 'hot' : '');
        M.clear(low).append(t);
      }
      function choose(k) { if (pick !== null) return; if (!dv && !ml && !d2) { cheer('돋보기를 먼저 써 봐요', 'info'); return; } pick = k; dv = ml = true; const good = k === L[i].k; if (good) ok++; who.pose(good ? 'cheer' : 'think').face(good ? 'happy' : 'sad'); if (good) { A.drop(who, { h: 20, ms: 480 }); A.win(svg, 330, 200, { r: 200 }); } cheer(good ? (i === L.length - 1 ? '마지막 사건 해결!' : '사건 해결!') : '증거를 다시 봐요', good ? 'good' : 'bad'); draw(); }
      function drawSide() {
        M.clear(side); const c = L[i];
        side.append(big('사건 ' + (i + 1) + ' / ' + L.length + ' · 해결한 사건 ' + ok + '개', '<span style="font-size:.74em;font-weight:700">' + c.t + '</span>'));
        side.append(h('div', { class: 'm4-ch one' }, M.btn('x를 1에서 2로, 2배 해 보기', () => { d2 = true; draw(); }, d2 ? 'right' : ''), M.btn('나누기 돋보기: y ÷ x', () => { dv = true; draw(); }, dv ? 'right' : ''), M.btn('곱하기 돋보기: x × y', () => { ml = true; draw(); }, ml ? 'right' : '')));
        if (pick === null) {
          const a1 = c.f(1), a2 = c.f(2); side.append(d2 ? msg('x가 2배가 될 때 y는 ' + mn(a1) + '에서 ' + mn(a2) + jo(a2, String(a2).endsWith('0') || String(a2).endsWith('3') || String(a2).endsWith('6') ? '으로' : '로', '로') + ' 변했어요. ' + '몇 배가 되었나요?') : msg('돋보기를 쓰기 전에 느낌으로 먼저 말해 봐요. 그다음 증거를 찾아요.'));
          side.append(h('div', { class: 'm4-ch' }, NM.map((n, k) => M.btn(n, () => choose(k), 'primary'))));
        } else {
          const good = pick === c.k; side.append(msg('<b>' + (c.k === 2 ? '정비례도 반비례도 아니에요.' : 'y는 x에 ' + NM[c.k] + '해요.') + '</b> ' + c.w + '<br>관계식: <b class="m4-eq">' + c.e + '</b>', good ? 'ok' : 'no'));
          side.append(ctl(M.btn(i < L.length - 1 ? '다음 사건 ▶' : '새 사건 받기', () => { if (i < L.length - 1) i++; else { L = M.shuffle(CS); i = 0; ok = 0; } next(); }, 'primary')));
          if (i === L.length - 1) side.append(msg('사건 ' + L.length + '개 중 <b>' + ok + '개</b>를 해결했어요. y ÷ x가 일정하면 정비례, x × y가 일정하면 반비례!'));
        }
      }
      const draw = () => { drawB(); drawT(); drawSide(); };
      const next = () => { dv = ml = d2 = false; pick = null; grow = true; who.pose('think').face('think'); draw(); };
      L = [CS[0], CS[1], CS[2], ...M.shuffle(CS.slice(3))];
      el.append(h('div', { class: 'm4-two' }, h('div', { class: 'm4-col' }, box(svg), low), side)); next();
    },
  });

  /* ================= 8. 보스 퀴즈 ================= */
  const figLift = (() => {
    const X = (v) => 60 + v * 32, Y = (v) => 210 - v * 4.2, t = (x, y, z, a) => '<text x="' + x + '" y="' + y + '" font-size="17" font-weight="700" fill="#3c5266" text-anchor="' + (a || 'middle') + '">' + z + '</text>';
    let g = ''; for (let k = 1; k <= 10; k++) g += '<line x1="' + X(k) + '" y1="26" x2="' + X(k) + '" y2="210" stroke="#cfe4f2"/>' + (k % 2 ? '' : t(X(k), 230, k)); [10, 20, 30, 40].forEach((v) => (g += '<line x1="60" y1="' + Y(v) + '" x2="390" y2="' + Y(v) + '" stroke="#cfe4f2"/>' + t(52, Y(v) + 6, v, 'end')));
    return '<svg viewBox="0 0 420 262" role="img" aria-label="시간에 따른 승강기의 높이 그래프"><rect x="1" y="1" width="418" height="260" rx="14" fill="#fdfdfd" stroke="#bad9ee"/>' + g + '<path d="M60,16 V210 H402" fill="none" stroke="#6c859a" stroke-width="2.5"/>' + t(48, 228, 'O') + t(230, 253, '시간 x (초)') + t(72, 20, '높이 y (m)', 'start') + '<path d="M' + [[0, 0], [2, 20], [5, 20], [7, 40], [10, 10]].map((p) => X(p[0]) + ',' + Y(p[1])).join(' L') + '" fill="none" stroke="#1f5fc4" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" filter="url(#jm-sh)"/></svg>';
  })();
  M.reg('g1u4a8', {
    unit: U, sec: 4, order: 1, page: 135, kind: 'quiz', title: 'Ⅳ단원 보스 퀴즈: 좌표평면과 그래프',
    scene: { icon: '♛', tag: '마지막 관문', html: '보물섬, 드론, 병 연구소, 산책길, 우물, 젤리 공방, 탐정 사무소를 모두 지나왔어요. 이제 배운 것을 한 번에 꺼내 볼 차례예요.', q: '열 문제 중 몇 문제를 한 번에 맞힐 수 있을까?' },
    concept: '<ul><li>점 P(a, b): a는 x좌표, b는 y좌표</li><li>정비례 y = ax: 원점을 지나는 직선</li><li>반비례 y = ' + fr('a', 'x') + ': 한 쌍의 매끄러운 곡선</li><li>둘 다 a &gt; 0이면 제1, 3사분면, a &lt; 0이면 제2, 4사분면을 지나요.</li></ul>',
    notes: { ask: ['틀린 문제는 어떤 활동과 이어지나요?', '그래프를 그려서 풀면 더 쉬운 문제는 무엇이었나요?'], err: ['x좌표와 y좌표의 순서를 바꾸어 씀', '반비례 관계에서 정비례처럼 계산함'], min: 15 },
    mount(el) {
      el.append(M.quiz([
        { q: '원점에서 왼쪽으로 3칸, 위로 4칸 움직인 자리에 있는 점의 좌표는?', choices: ['(4, −3)', '(3, −4)', '(−3, 4)', '(−4, 3)'], a: 2, ex: '왼쪽으로 3칸이니 x좌표는 −3, 위로 4칸이니 y좌표는 4예요.' },
        { q: '점 (−2, −5)와 같은 사분면 위에 있는 점은?', choices: ['(−1, −7)', '(−4, 6)', '(3, −2)', '(0, −5)'], a: 0, ex: '(−2, −5)는 제3사분면 위의 점이에요. x좌표와 y좌표가 모두 음수인 점은 (−1, −7)뿐이에요. (0, −5)는 y축 위의 점이라 어느 사분면에도 속하지 않아요.' },
        { q: '점 P(a, b)가 제4사분면 위의 점일 때, 점 Q(b, a)는 어느 사분면 위의 점일까요?', choices: ['제1사분면', '제2사분면', '제3사분면', '제4사분면'], a: 1, ex: 'a는 양수, b는 음수예요. Q의 x좌표 b는 음수, y좌표 a는 양수이니 제2사분면이에요.' },
        { q: '그래프는 어느 승강기의 시간에 따른 높이를 나타낸 것이에요. 승강기가 20 m 높이에 멈춰 있던 시간은 몇 초일까요?', fig: figLift, choices: ['2초', '5초', '7초', '3초'], a: 3, ex: '그래프가 수평인 부분은 2초부터 5초까지예요. 5 − 2 = 3(초)예요.' },
        { q: '위로 갈수록 폭이 좁아지는 병에 매초 같은 양의 물을 받아요. 병이 가득 찰 때까지 물의 높이는 어떻게 변할까요?', choices: ['일정한 빠르기로 높아져요', '점점 빨리 높아져요', '점점 천천히 높아져요', '높아지다가 낮아져요'], a: 1, ex: '같은 양의 물이 들어와도 폭이 좁은 곳에서는 높이가 더 많이 올라가요. 그래서 점점 빨리 높아져요.' },
        { q: '다음 중 y가 x에 정비례하는 것은?', choices: ['한 변의 길이가 x cm인 정삼각형의 둘레의 길이 y cm', '넓이가 30 cm<sup>2</sup>인 직사각형의 가로의 길이 x cm와 세로의 길이 y cm', '길이가 20 cm인 끈에서 x cm를 잘라 내고 남은 길이 y cm', '올해 x살인 사람의 5년 뒤의 나이 y살'], a: 0, wide: 1, ex: '정삼각형의 둘레의 길이는 y = 3x, 직사각형의 세로의 길이는 y = ' + fr(30, 'x') + ', 남은 끈의 길이는 y = 20 − x, 5년 뒤의 나이는 y = x + 5예요. y = ax 꼴은 y = 3x뿐이에요.' },
        { q: '정비례 관계 y = ax의 그래프가 점 (−2, 8)을 지날 때, 수 a의 값은?', choices: ['4', '−16', '−4', '−' + fr(1, 4)], a: 2, ex: '8 = a × (−2)이므로 a = −4예요.' },
        { q: '정비례 관계 y = −' + fr(2, 3) + 'x의 그래프에 대한 설명으로 옳은 것은?', choices: ['점 (3, 2)를 지나요', '제1사분면과 제3사분면을 지나요', '원점을 지나지 않아요', '점 (−6, 4)를 지나요'], a: 3, ex: 'x = −6일 때 y = −' + fr(2, 3) + ' × (−6) = 4예요. x = 3일 때는 y = −2이고, a가 음수이니 제2사분면과 제4사분면을 지나요.' },
        { q: 'y가 x에 반비례하고 x = 3일 때 y = −6이에요. x = 2일 때 y의 값은?', choices: ['−9', '−4', '9', '−12'], a: 0, ex: 'x와 y의 곱은 3 × (−6) = −18로 일정해요. y = −' + fr(18, 'x') + '이므로 x = 2일 때 y = −9예요.' },
        { q: '반비례 관계 y = ' + fr(24, 'x') + '의 그래프 위의 점 중에서 x좌표와 y좌표가 모두 자연수인 점은 몇 개일까요?', choices: ['4개', '6개', '8개', '16개'], a: 2, ex: 'x좌표는 24의 약수예요. 1, 2, 3, 4, 6, 8, 12, 24로 8개예요.' },
      ]));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand, PK = M.pick, nz = (a, b) => { let v = 0; while (!v) v = R(a, b); return v; };
  const axT = (a) => (a < 0 ? '−' : '') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + 'x';
  const eul = (n) => jo(n, '을', '를');
  M.genBank[U] = [
    () => { const x = nz(-9, 9), y = nz(-9, 9); return { q: '점 ' + P2(x, y) + '는 제몇 사분면 위의 점인가? (숫자만 쓰기)'.replace(/^는/, jo(y, '은', '는')), n: QN(x, y), _: ['q', x, y] }; },
    () => { const k = nz(-9, 9), m = nz(-9, 9); return { q: '점 (a' + (k < 0 ? ' − ' : ' + ') + Math.abs(k) + ', ' + mn(m) + ')' + jo(m, '이', '가') + ' y축 위의 점일 때, a의 값은?', n: -k, _: ['ax', k] }; },
    () => { const a = nz(-7, 7), p = nz(-6, 6); return { q: '정비례 관계 y = ax의 그래프가 점 ' + P2(p, a * p) + eul(a * p) + ' 지날 때, 수 a의 값은?', n: a, _: ['d', p, a * p] }; },
    () => { const p = nz(-8, 8), q = nz(-9, 9); return { q: '반비례 관계 y = ' + fr('a', 'x') + '의 그래프가 점 ' + P2(p, q) + eul(q) + ' 지날 때, 수 a의 값은?', n: p * q, _: ['i', p, q] }; },
    () => { const a = nz(-6, 6), p = R(2, 6); let r = p; while (r === p) r = nz(-7, 8); return { q: 'y가 x에 정비례하고 x = ' + p + '일 때 y = ' + mn(a * p) + '이다. x = ' + mn(r) + '일 때 y의 값은?', n: a * r, _: ['d2', p, a * p, r] }; },
    () => { const k = PK([12, 18, 20, 24, 30, 36, 40]) * PK([1, -1]), D1 = [2, 3, 4, 5, 6, 8, 9, 10, 12].filter((v) => k % v === 0), p = PK(D1); let r = p; while (r === p) r = PK(D1); r *= PK([1, -1]); return { q: 'y가 x에 반비례하고 x = ' + p + '일 때 y = ' + mn(k / p) + '이다. x = ' + mn(r) + '일 때 y의 값은?', n: k / r, _: ['i2', p, k / p, r] }; },
    () => { const k = PK([4, 6, 8, 9, 10, 14, 15, 16, 18, 20, 28]) * PK([1, -1]); return { q: '반비례 관계 y = ' + (k < 0 ? '−' : '') + fr(Math.abs(k), 'x') + '의 그래프 위의 점 중 x좌표와 y좌표가 모두 정수인 점의 개수는?', n: 2 * Array.from({ length: Math.abs(k) }, (_, j) => j + 1).filter((v) => k % v === 0).length, _: ['c', k] }; },
    () => { const a = nz(-3, 3), p = R(1, 5); return { q: '정비례 관계 y = ' + axT(a) + '와 반비례 관계 y = ' + fr('k', 'x') + '의 그래프가 x좌표가 ' + p + '인 점에서 만날 때, 수 k의 값은?', n: a * p * p, _: ['m', a, p] }; },
  ];
  M.detectCases.push(
    [U, 'y가 x에 반비례하고 x = 4일 때 y = 3이다. x = 6일 때 y의 값 구하기', ['y = ' + fr('a', 'x') + '로 놓는다', '3 = ' + fr('a', 4) + '이므로 a = 12', 'y = 12x에 x = 6을 넣는다', 'y = 12 × 6 = 72'], 2, '반비례 관계식은 y = ' + fr(12, 'x') + '예요. 구한 a를 y = ax에 넣어 버렸어요.', 'y = ' + fr(12, 'x') + '에 x = 6을 넣으면 y = 2'],
    [U, '점 P(−3, 2)와 같은 사분면 위에 있는 점 찾기', ['점 P의 x좌표는 음수, y좌표는 양수이다', '부호가 (−, +)이므로 점 P는 제4사분면 위의 점이다', '제4사분면 위의 점 (5, −1)을 고른다'], 1, '부호가 (−, +)인 점은 왼쪽 위, 곧 제2사분면 위에 있어요.', '제2사분면 위의 점, 예를 들어 (−5, 1)'],
    [U, '정비례 관계 y = ax의 그래프가 점 (−4, 6)을 지날 때 a의 값 구하기', ['y = ax에 x = −4, y = 6을 넣는다', '6 = a × (−4)', 'a = −' + fr(6, 4) + ' = −' + fr(3, 2)], -1, 'x좌표와 y좌표를 제자리에 넣고 부호도 바르게 계산했어요.', 'a = −' + fr(3, 2)],
    [U, '반비례 관계 y = −' + fr(8, 'x') + '의 그래프가 지나는 사분면 구하기', ['x와 y의 곱은 −8이다', '곱이 음수이므로 x와 y의 부호는 서로 다르다', '따라서 제1사분면과 제3사분면을 지난다'], 2, '제1사분면과 제3사분면 위의 점은 두 좌표의 부호가 같아요.', '부호가 서로 다른 제2사분면과 제4사분면을 지난다'],
  );
  M.raidBank.push(
    [U, '제2사분면 위의 점은?', ['(−4, 1)', '(4, −1)', '(−4, −1)', '(0, 4)'], 0],
    [U, 'y가 x에 정비례하고 x = 2일 때 y = −10이다. 관계식은?', ['y = −' + fr(20, 'x'), 'y = −5x', 'y = 5x', 'y = x − 12'], 1],
    [U, '반비례 관계 y = ' + fr(16, 'x') + '의 그래프 위에 있는 점은?', ['(2, 32)', '(4, −4)', '(−2, −8)', '(8, −2)'], 2],
    [U, '집에서 떨어진 거리를 나타낸 그래프에서 수평인 부분의 뜻은?', ['집으로 돌아온다', '일정한 속력으로 멀어진다', '점점 빨리 멀어진다', '제자리에 멈춰 있다'], 3],
  );
  M.gradeTasks.push({ u: U, q: '물 90 L가 들어 있는 물통에서 매분 x L씩 물을 뺄 때, 물통이 비는 데 걸리는 시간을 y분이라 하자. x와 y 사이의 관계식을 구하고, 15분 만에 물통을 비우려면 매분 몇 L씩 빼야 하는지 구하시오.',
    a: ['매분 x L씩 y분 동안 뺀 물의 양은 90 L이므로 xy = 90이다.', '따라서 y = ' + fr(90, 'x') + '이다.', '이때 y는 x에 정비례한다.', 'y = 15를 넣으면 15 = ' + fr(90, 'x') + ', x = 6', '답: 매분 6 L'],
    c: [['x와 y 사이의 관계식을 바르게 구했다', 2, 1, 'xy = 90에서 y = ' + fr(90, 'x') + '으로 바르게 나타냈어요.'], ['두 변수 사이의 관계를 바르게 말했다', 1, 0, 'x와 y의 곱이 일정하니 y는 x에 반비례해요. 정비례라고 쓴 것이 잘못이에요.'], ['y = 15일 때 x의 값과 단위를 바르게 구했다', 2, 1, '15 × 6 = 90이므로 매분 6 L가 맞아요.']] });
})();
