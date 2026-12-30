/* 2학년 Ⅵ. 삼각형과 사각형의 성질 : 접고, 겹치고, 움직이며 도형의 성질을 발견하는 활동 */
(function () {
  const { h, s, fr } = M, AR = M.art;
  /* 성공 장면: 한 번만 터지는 빛 고리 */
  const winAt = (svg, x, y, r = 120) => svg.isConnected && AR.win(svg, x, y, { r });
  const U = 'g2u6';
  const C1 = '#d23f3a', C2 = '#2a62d4', C3 = '#11895c', C4 = '#7a4ff0', C5 = '#d9741f', INK = '#112135', SUB = '#587186', PAPER = '#fdfdfd';
  const n1 = (v) => M.num(v, 1), n2 = (v) => (+v).toFixed(2), sum = (a) => a.reduce((x, y) => x + y, 0);

  M.addCss('g2u6', `
    .g6-wide { flex: 1.75 1 420px !important; }
    .g6-side { flex: 1 1 290px !important; min-width: 0 !important; }
    .g6-side .slider, .g6-wide .slider { flex-wrap: wrap; }
    .g6-read { display: grid; gap: 7px; }
    .g6-rr { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 7px 14px; font-size: 1.1rem; box-shadow: 0 2px 5px rgba(31, 67, 114, .08); }
    .g6-rr b { font-size: 1.3rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .g6-rr.same { background: #e5f6ec; border-color: #9fd6b7; }
    .g6-two { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .g6-find { background: linear-gradient(180deg, #eff8fe, #e1f2fe); border: 2px solid #97ccfe; border-radius: 14px; padding: 12px 16px; font-size: 1.12rem; line-height: 1.55; box-shadow: 0 4px 10px rgba(21, 109, 174, .14); }
    .g6-find b { color: #0e6aaa; }
    .g6-tw { overflow-x: auto; }
    .g6-tw .tbl td, .g6-tw .tbl th { padding: 5px 7px; font-size: 1rem; white-space: nowrap; }
    .g6-ok { background: #dcf3e6 !important; color: #0b7a50; font-weight: 800; }
    .g6-no { background: #fde2dc !important; color: #b8321f; font-weight: 800; }
    .g6-cards { display: flex; flex-wrap: wrap; gap: 8px; }
    .g6-card { border: 2px solid #acd1ea; background: linear-gradient(180deg, #ffffff, #daf0ff); border-radius: 13px; padding: 9px 14px; font-size: 1.08rem; font-weight: 800; color: #192d47; cursor: pointer; box-shadow: 0 4px 0 #9ec8e5, 0 7px 12px rgba(31, 67, 114, .14); transition: transform .15s, box-shadow .15s; text-align: left; }
    .g6-card:hover { transform: translateY(-2px); }
    .g6-card.on { background: linear-gradient(180deg, #1d2f46, #0b1b2f); border-color: #0b1b2f; color: #c0e5fe; box-shadow: 0 2px 0 #010c1e; transform: translateY(2px); }
    .g6-card:disabled { opacity: .45; cursor: default; transform: none; }
    .g6-board { display: flex; flex-wrap: wrap; gap: 7px; }
    .g6-b { border: 2px dashed #a4cde8; border-radius: 12px; padding: 6px 12px; color: #617d96; font-weight: 700; font-size: 1rem; }
    .g6-b.got { border: 2px solid #7cc79c; background: #e5f6ec; color: #0b7a50; }
    .g6-b.got.no { border-color: #ecae9f; background: #fdeae5; color: #b8321f; }
    .g6-bar { display: grid; grid-template-columns: 4.6rem 1fr 5rem; gap: 8px; align-items: center; font-size: 1.08rem; font-weight: 800; }
    .g6-bar i { display: block; height: 20px; border-radius: 10px; background: linear-gradient(180deg, var(--a), var(--b)); box-shadow: inset 0 2px 2px rgba(255, 255, 255, .5), 0 2px 4px rgba(20, 45, 78, .25); }
    .g6-bar u { display: block; text-decoration: none; background: #d3e9f8; border-radius: 10px; box-shadow: inset 0 2px 4px rgba(31, 67, 114, .22); overflow: hidden; }
    .g6-bar b { text-align: right; font-variant-numeric: tabular-nums; }
    .g6-name { font-size: 1.75rem; font-weight: 900; text-align: center; padding: 8px 12px; border-radius: 15px; color: #f3f9fe; background: linear-gradient(180deg, #26456d, #112136); box-shadow: 0 5px 0 #041225, 0 9px 18px rgba(13, 41, 77, .3), inset 0 1px 0 rgba(220, 240, 254, .35); }
    .g6-fam { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; justify-content: center; font-size: 1rem; font-weight: 800; }
    .g6-fam span { padding: 6px 12px; border-radius: 999px; background: #d3e9f8; color: #617d96; }
    .g6-fam span.in { background: linear-gradient(180deg, #d5edfe, #98cdff); color: #133561; box-shadow: 0 3px 0 #4ca6f1; }
    .g6-fam span.me { background: linear-gradient(180deg, #e8604f, #bd3528); color: #fff; box-shadow: 0 3px 0 #84211a; }
    .g6-fam em { font-style: normal; color: #7099bf; }
    .g6-fam div { display: grid; gap: 5px; }
    .g6-cond { font-size: 1.42rem; font-weight: 800; background: #fff; border-radius: 16px; border: 1px solid var(--line); padding: 14px 18px; box-shadow: 0 6px 16px rgba(29, 93, 145, .13); line-height: 1.5; }
    .g6-j { flex: 1; font-size: 1.12rem; padding: 13px 14px; }
    .g6-proof { display: grid; gap: 7px; counter-reset: g6p; }
    .g6-pl { display: flex; gap: 10px; align-items: baseline; background: #fff; border-left: 6px solid #78befe; border-radius: 10px; padding: 8px 14px; font-size: 1.14rem; box-shadow: 0 2px 6px rgba(31, 67, 114, .1); }
    .g6-pl i { font-style: normal; font-weight: 900; color: #2c84ca; min-width: 1.1em; }
    .g6-pl.last { border-left-color: #11895c; background: #eefaf2; font-weight: 800; }
    .g6-hand { display: grid; gap: 8px; }
    /* 두꺼운 종이 카드: 결, 왼쪽 위의 빛, 옆면 두께 */
    .g6-hand .g6-card, .g6-pl { position: relative; border: 0; border-radius: 9px; color: #22344c; background: repeating-linear-gradient(94deg, rgba(120, 88, 36, .045) 0 1px, transparent 1px 5px), repeating-linear-gradient(2deg, rgba(120, 88, 36, .035) 0 1px, transparent 1px 7px), linear-gradient(135deg, #fffef9, #fbf2dc 70%, #f1e3c2); box-shadow: inset 1px 1px 0 #fff, 1px 1px 0 #e3d0a5, 2px 2px 0 #d8c292, 3px 3px 0 #cdb581, 5px 7px 9px rgba(13, 30, 53, .24), 9px 14px 20px rgba(13, 30, 53, .12); }
    .g6-hand { gap: 13px; } .g6-hand .g6-card { padding: 11px 16px; } .g6-hand .g6-card:hover { transform: translate(-1px, -4px) rotate(-.6deg); box-shadow: inset 1px 1px 0 #fff, 1px 1px 0 #e3d0a5, 2px 2px 0 #d8c292, 3px 3px 0 #cdb581, 8px 13px 14px rgba(13, 30, 53, .26), 14px 22px 26px rgba(13, 30, 53, .14); }
    .g6-proof { gap: 10px; } .g6-pl { border-left: 7px solid #5aaef0; box-shadow: inset 1px 1px 0 #fff, 1px 1px 0 #e3d0a5, 2px 2px 0 #cdb581, 3px 4px 6px rgba(13, 30, 53, .22); } .g6-pl i { width: 1.7em; height: 1.7em; line-height: 1.7em; text-align: center; border-radius: 50%; color: #fff; background: radial-gradient(circle at 35% 28%, #8fd0ff, #2c84ca 70%); align-self: center; font-size: .95rem; } .g6-pl.last { border-left-color: #11895c; background-color: #eefaf2; } .g6-pl.last i { background: radial-gradient(circle at 35% 28%, #7fdcae, #11895c 70%); }
    .g6-big .g6-card, .g6-big .g6-pl, .g6-slot { font-size: max(21px, 1.3rem); line-height: 1.38; min-height: 58px; box-sizing: border-box; word-break: keep-all; } .g6-big small { font-size: max(20px, .92em); font-weight: 700; color: #7a5a2a; }
    .g6-big .g6-pl { align-items: center; padding: 9px 14px; } .g6-big .g6-pl { border-left-color: #e39a35; } .g6-big .g6-pl.last { border-left-color: #11895c; } .g6-big .g6-pl i { background: radial-gradient(circle at 35% 28%, #ffc56b, #c96f16 70%); font-size: 1.05rem; flex: none; }
    .g6-slot { display: flex; align-items: center; gap: 10px; padding: 9px 14px; border: 3px dashed #d5b988; border-radius: 9px; background: rgba(255, 248, 230, .55); color: #8a6a38; font-weight: 700; } .g6-slot i { font-style: normal; font-weight: 900; width: 1.7em; height: 1.7em; line-height: 1.6em; text-align: center; border-radius: 50%; border: 2px dashed #c79c56; flex: none; font-size: 1.05rem; box-sizing: border-box; } .g6-slot.now { border-color: #d9822b; background: #fff3d4; color: #7a4a10; } .g6-slot.now i { border-style: solid; border-color: #d9822b; background: #fff; }
    .g6-duo { display: grid; gap: 14px; align-items: start; } @media (min-width: 1200px) { .g6-duo { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
    .g6-note { min-height: 2.6em; font-size: 1.08rem; font-weight: 700; color: #095a93; }
    @media (max-width: 640px) {
      .g6-rr { font-size: .98rem; padding: 6px 9px; } .g6-rr b { font-size: 1.08rem; }
      .g6-cond { font-size: 1.15rem; } .g6-name { font-size: 1.35rem; } .g6-card { font-size: .98rem; padding: 8px 10px; }
      .g6-bar { grid-template-columns: 4rem 1fr 4.4rem; font-size: .95rem; }
    }
  `);

  /* ---------- 도형 그리기 도우미 ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1], cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const len = (a) => Math.hypot(a[0], a[1]), dist = (a, b) => len(sub(a, b)), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], mid = (a, b) => lerp(a, b, .5);
  const foot = (p, a, b) => { const d = sub(b, a); return add(a, mul(d, dot(sub(p, a), d) / dot(d, d))); };
  const angleAt = (v, a, b) => M.deg(Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(a, v)), unit(sub(b, v)))))));
  const reflect = (p, a, b) => { const f = foot(p, a, b); return sub(mul(f, 2), p); };
  const rot = (p, c, deg) => { const t = M.rad(deg), d = sub(p, c); return [c[0] + d[0] * Math.cos(t) - d[1] * Math.sin(t), c[1] + d[0] * Math.sin(t) + d[1] * Math.cos(t)]; };
  const P = (pts) => pts.map((p) => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');
  const cen = (pts) => mul(pts.reduce(add, [0, 0]), 1 / pts.length);
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 21, 'font-weight': o.w || 800, fill: o.c || INK, 'pointer-events': 'none', text: t }); if (o.halo !== null) { e.setAttribute('paint-order', 'stroke'); e.setAttribute('stroke', o.halo || PAPER); e.setAttribute('stroke-width', o.hw || 5); e.setAttribute('stroke-linejoin', 'round'); } g.append(e); return e; };
  const line = (g, a, b, c = INK, w = 3, o = {}) => { const e = s('line', Object.assign({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, o)); g.append(e); return e; };
  const poly = (g, pts, o) => { const e = s('polygon', Object.assign({ points: P(pts), 'stroke-linejoin': 'round' }, o)); g.append(e); return e; };
  /* 각을 부채꼴로 */
  const sector = (g, v, a, b, r, c, label, o = {}) => {
    const u = unit(sub(a, v)), w = unit(sub(b, v)), p = add(v, mul(u, r)), q = add(v, mul(w, r));
    g.append(s('path', { d: 'M' + v + ' L' + p + ' A' + r + ',' + r + ' 0 0 ' + (cross(u, w) > 0 ? 1 : 0) + ' ' + q + ' Z', fill: c, 'fill-opacity': o.op || .26, stroke: c, 'stroke-width': 2 }));
    if (label) { let m = add(u, w); m = len(m) < .05 ? [-u[1], u[0]] : unit(m); const t = add(v, mul(m, r + (o.gap || 23))); T(g, t[0], t[1] + 7, label, { sz: o.sz || 20, c: o.tc || M.mixColor(c, '#000000', .22), halo: o.halo }); }
  };
  const right = (g, v, a, b, k = 16, c = INK) => { const u = mul(unit(sub(a, v)), k), w = mul(unit(sub(b, v)), k); g.append(s('path', { d: 'M' + add(v, u) + ' L' + add(add(v, u), w) + ' L' + add(v, w), fill: 'none', stroke: c, 'stroke-width': 2.5 })); };
  /* 길이가 같다는 표시(빗금), 평행 표시(화살촉) */
  const ticks = (g, a, b, n = 1, c = C1, at = .5) => { const u = unit(sub(b, a)), v = [-u[1], u[0]], m = lerp(a, b, at); for (let i = 0; i < n; i++) { const q = add(m, mul(u, (i - (n - 1) / 2) * 8)); line(g, add(q, mul(v, 10)), sub(q, mul(v, 10)), '#fff', 7); line(g, add(q, mul(v, 9)), sub(q, mul(v, 9)), c, 3.6); } };
  const arrows = (g, a, b, n = 1, c = C2, at = .5) => { const u = unit(sub(b, a)), v = [-u[1], u[0]], m = lerp(a, b, at); for (let i = 0; i < n; i++) { const q = add(m, mul(u, (i - (n - 1) / 2) * 12)); const d = 'M' + add(sub(q, mul(u, 6)), mul(v, 9)) + ' L' + add(q, mul(u, 6)) + ' L' + sub(sub(q, mul(u, 6)), mul(v, 9)); g.append(s('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 8, 'stroke-linejoin': 'round' }), s('path', { d, fill: 'none', stroke: c, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); } };
  /* 둥근 막대 (빨대, 댓살, 철봉) */
  const stick = (g, a, b, c, w = 13, sh = true) => {
    if (sh) line(g, add(a, [3, 7]), add(b, [3, 7]), '#0d1e35', w, { opacity: .2, filter: 'url(#jm-blur)' });
    line(g, a, b, M.mixColor(c, '#000000', .36), w); line(g, add(a, [-.5, -1]), add(b, [-.5, -1]), c, w * .74); line(g, add(a, [-1, -w * .2]), add(b, [-1, -w * .2]), M.mixColor(c, '#ffffff', .6), w * .2, { opacity: .85 });
  };
  const joint = (g, p, c = '#8a6a3c', r = 8) => g.append(s('circle', { cx: p[0], cy: p[1], r, fill: M.d3.ball(c), stroke: 'rgba(9,27,51,.35)', 'stroke-width': 1, 'data-d3': 1 }));
  const lab = (g, p, c, t, d = 25, o = {}) => { const u = unit(sub(p, c)); T(g, p[0] + u[0] * d, p[1] + u[1] * d + 8, t, Object.assign({ sz: 24 }, o)); };
  const handle = (svg, c, label, onMove) => { const e = s('circle', { r: 16, class: 'handle', fill: '#ffffff', stroke: c, 'stroke-width': 5, filter: 'url(#jm-sh)', 'aria-label': label }); M.drag(svg, e, (p, ev) => onMove([p.x, p.y], ev)); const pos = (p) => { e.setAttribute('cx', p[0]); e.setAttribute('cy', p[1]); }; svg.append(e); return { el: e, pos, show: (v) => (e.style.display = v ? '' : 'none') }; };
  const tween = (ms, fn, done) => { let id = 0, t0 = 0, dead = false; if (document.hidden) { fn(1); done && done(); return () => {}; } const st = (t) => { if (dead) return; if (!t0) t0 = t; const k = Math.min(1, (t - t0) / ms); fn(k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (k < 1) id = requestAnimationFrame(st); else done && done(); }; id = requestAnimationFrame(st); return () => { dead = true; cancelAnimationFrame(id); }; };
  const grad = (id, stops, o = {}) => { const l = s('linearGradient', Object.assign({ id, x1: 0, y1: 0, x2: 0, y2: 1 }, o)); stops.forEach(([f, c, op]) => l.append(s('stop', { offset: f, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }))); return l; };
  let uid = 0; const nid = () => 'g6x' + (++uid);
  const rr = (label, val, cls = '') => h('div', { class: 'g6-rr ' + cls }, h('span', { html: label }), h('b', { html: val }));
  const lay = (el, left, side) => el.append(M.row(h('div', { class: 'col g6-wide' }, left), h('div', { class: 'col g6-side' }, side)));
  const toggle = (label, on, f) => { const b = h('button', { class: 'g6-card' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', html: label, onclick: () => { on = !on; sync(); f(on); } }); const sync = () => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }; b._set = (v) => { on = v; sync(); }; return b; };
  const wood = (svg) => { svg.append(s('rect', { x: 0, y: 0, width: 780, height: 460, fill: AR.mat.wood('#e8d2a6') }), s('rect', { x: 0, y: 0, width: 780, height: 460, fill: 'url(#ja-vig)' })); };

  /* ========== 1. 반으로 접어 오린 종이 : 이등변삼각형 ========== */
  M.reg('g2u6a1', {
    unit: U, sec: 0, order: 1, page: 152, kind: 'op', title: '반으로 접어 한 번만 오리면',
    scene: { icon: '✂', tag: '교실 게시판 깃발 만들기', html: '게시판에 붙일 세모 깃발을 만들어요. 종이를 <b>반으로 접고 가위질을 한 번</b>만 한 다음 펼쳐요. 자르는 선은 내 마음대로 정해도 돼요.', q: '어떻게 잘라도 펼친 깃발에서 언제나 같은 것은 무엇일까?' },
    concept: '<ul><li>두 변의 길이가 같은 삼각형이 <b>이등변삼각형</b>이에요. 길이가 같은 두 변 사이의 각이 <b>꼭지각</b>, 꼭지각과 마주 보는 변이 <b>밑변</b>, 밑변의 양 끝 각이 <b>밑각</b>이에요.</li><li>이등변삼각형의 <b>두 밑각의 크기는 같아요</b>.</li><li>이등변삼각형의 <b>꼭지각의 이등분선은 밑변을 수직이등분</b>해요. 접은 선이 바로 그 선이에요.</li><li>거꾸로 <b>두 내각의 크기가 같은 삼각형은 이등변삼각형</b>이에요.</li></ul>',
    notes: { ask: ['펼치기 전에 두 밑각이 같은지 미리 알 수 있나요? 왜 그렇게 생각했나요?', '접은 선은 꼭지각과 밑변에 각각 어떤 일을 하나요?', '두 각이 다른 삼각형을 접으면 왜 포개지지 않을까요?'], err: ['밑에 놓인 변을 무조건 밑변이라고 부름 (밑변은 꼭지각과 마주 보는 변)', '몇 개를 재어 본 것과 증명한 것을 같다고 여김'], min: 12 },
    mount(el) {
      let stop = () => {}, cleanup = null;
      const box = h('div');
      const tabs = M.seg([{ label: '접어서 오리기', value: 1 }, { label: '거꾸로: 두 각을 같게 하면?', value: 2 }], 1, (v) => { stop(); M.clear(box); (v === 1 ? cutting : angles)(); });
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, tabs), box);
      function cutting() {
        const K = 34, X0 = 390, YB = 408; let ht = 8, hb = 4, cut = false, t = 0, fall = 0; const log = [];
        const svg = M.svg(780, 450); wood(svg);
        const g = s('g'); svg.append(g);
        const clampS = (v, a, b) => Math.max(a, Math.min(b, Math.round(v * 2) / 2));
        const hA = handle(svg, C1, '꼭짓점 A', (p) => { ht = clampS((YB - p[1]) / K, 4, 10); slH.set(ht); draw(); });
        const hC = handle(svg, C2, '꼭짓점 C', (p) => { hb = clampS((p[0] - X0) / K, 2, 7); slB.set(hb); draw(); });
        const slH = M.slider({ label: '접은 선 위 높이', min: 4, max: 10, step: .5, value: ht, fmt: (v) => n1(v) + ' cm', onInput: (v) => { ht = v; if (cut) again(); draw(); } });
        const slB = M.slider({ label: '아래쪽 너비', min: 2, max: 7, step: .5, value: hb, fmt: (v) => n1(v) + ' cm', onInput: (v) => { hb = v; if (cut) again(); draw(); } });
        const read = h('div', { class: 'g6-read' }), ctl = h('div', { class: 'ctrls' }), logB = h('div', { class: 'g6-tw' }), find = h('div');
        const slT = M.slider({ label: '펼치기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { stop(); fall = 1; t = v / 100; if (t === 1) record(); draw(); } });
        function again() { stop(); cut = false; t = 0; fall = 0; slT.set(0); btns(); draw(); }
        function doCut() { cut = true; btns(); stop = tween(700, (k) => { fall = k; draw(); }, () => {}); }
        function open() { stop(); fall = 1; const from = t, to = t > .5 ? 0 : 1; stop = tween(1100, (k) => { t = from + (to - from) * k; slT.set(Math.round(t * 100)); draw(); }, () => { if (to === 1) { record(); draw(); winAt(svg, X0, YB - ht * K * .4, 150); } }); }
        function record() { if (log.some((r) => r[0] === ht && r[1] === hb)) return; log.push([ht, hb]); if (log.length > 4) log.shift(); }
        function btns() { M.clear(ctl); if (!cut) ctl.append(M.btn('✂ 선을 따라 오리기', doCut, 'primary')); else ctl.append(M.btn('펼치기 / 접기', open, 'primary'), M.btn('다른 모양으로 다시', again)); slT.el.style.visibility = cut ? '' : 'hidden'; }
        function draw() {
          M.clear(g); const A = [X0, YB - ht * K], D = [X0, YB], C = [X0 + hb * K, YB], top = YB - 10.6 * K, R = X0 + 7.6 * K;
          const id = nid(), df = s('defs'); g.append(df);
          df.append(grad(id + 'f', [[0, '#ffdf8f'], [1, '#f3b64a']]), grad(id + 'l', [[0, '#ffd37a'], [1, '#e9a33a']], { x1: 1, x2: 0 }), grad(id + 'b', [[0, '#fff4dc'], [1, '#e8d3a8']]), grad(id + 'c', [[0, '#8a5a18', .55], [1, '#8a5a18', 0]], { x2: 1, y2: 0 }));
          if (!cut || fall < 1) { /* 접힌 종이와 잘려 나가는 조각 */
            const off = [[X0, top], [R, top], [R, YB], C, A], k = fall, m = 'translate(' + (k * 150) + ',' + (k * 40) + ') rotate(' + (k * 16) + ',' + R + ',' + YB + ')';
            const o = s('g', { transform: m, opacity: 1 - k }); g.append(o);
            poly(o, off.map((p) => add(p, [7, 9])), { fill: '#122a49', opacity: .22, filter: 'url(#jm-blur)' });
            poly(o, off.map((p) => add(p, [4, 4])), { fill: '#d99a35' }); poly(o, off, { fill: 'url(#' + id + 'f)', stroke: '#c98a2b', 'stroke-width': 1.5 });
          }
          const tri = [A, D, C];
          g.append(M.d3.shadow(X0 + (hb * K / 2) * (1 - t), YB + 10, hb * K * (.6 + .5 * t), 9, .28));
          poly(g, tri.map((p) => add(p, [3, 4])), { fill: '#d99a35' }); poly(g, tri, { fill: 'url(#' + id + 'f)', stroke: '#b97a20', 'stroke-width': 1.5 });
          g.append(s('rect', { x: X0, y: cut ? A[1] : top, width: 22, height: YB - (cut ? A[1] : top), fill: 'url(#' + id + 'c)', 'clip-path': null, opacity: cut ? 0 : 1 }));
          const ph = Math.PI * (1 - t), w = hb * K, B = [X0 - w * Math.cos(ph), YB - w * Math.sin(ph) * .34];
          if (cut) { const fl = [A, D, B]; poly(g, fl.map((p) => add(p, [2, 5 + 10 * Math.sin(ph)])), { fill: '#122a49', opacity: .16, filter: 'url(#jm-blur)' }); poly(g, fl, { fill: 'url(#' + id + (ph > Math.PI / 2 ? 'b' : 'l') + ')', stroke: '#b97a20', 'stroke-width': 1.5 }); poly(g, fl, { fill: '#122a49', opacity: .2 * Math.sin(ph) }); }
          line(g, [X0, cut ? A[1] : top], D, '#9a5f14', 2.5, { 'stroke-dasharray': '9 7' });
          if (!cut) { line(g, A, C, C1, 4, { 'stroke-dasharray': '12 8' }); const q = lerp(A, C, .42), an = M.deg(Math.atan2(C[1] - A[1], C[0] - A[0])); const sc = s('g', { transform: 'translate(' + q + ') rotate(' + an + ')', filter: 'url(#jm-sh)' }); sc.append(s('path', { d: 'M46,-3 L-2,-7 L-8,0 Z M46,3 L-2,7 L-8,0 Z', fill: M.d3.face('#aab4c2'), stroke: '#66717f', 'stroke-width': 1 }), s('circle', { cx: -20, cy: -13, r: 10, fill: 'none', stroke: '#d23f3a', 'stroke-width': 6 }), s('circle', { cx: -20, cy: 13, r: 10, fill: 'none', stroke: '#d23f3a', 'stroke-width': 6 }), s('circle', { cx: 0, cy: 0, r: 3, fill: '#4b5563' })); g.append(sc); T(g, X0 - 14, YB - 190, '접은 선', { a: 'end', c: '#7a4a10', halo: '#efdfbd' }); T(g, X0 - 14, YB - 160, '(종이 두 겹)', { a: 'end', c: '#7a4a10', halo: '#efdfbd', sz: 18 }); }
          const openF = cut && t > .985, b = Math.round(M.deg(Math.atan2(ht, hb)));
          if (openF) {
            sector(g, B, A, C, 44, C2, b + '°', { halo: '#ffe0a0', gap: 25 }); sector(g, C, A, B, 44, C2, b + '°', { halo: '#ffe0a0', gap: 25 });
            sector(g, A, B, D, 54, C3, null); sector(g, A, D, C, 54, C3, null); ticks(g, A, B, 2, C1); ticks(g, A, C, 2, C1); ticks(g, B, D, 1, C4); ticks(g, D, C, 1, C4); right(g, D, A, C, 18);
            T(g, A[0], A[1] - 14, 'A', { sz: 26, halo: '#efdfbd' }); T(g, B[0] - 22, B[1] + 12, 'B', { sz: 26, halo: '#efdfbd' }); T(g, C[0] + 22, C[1] + 12, 'C', { sz: 26, halo: '#efdfbd' }); T(g, D[0], D[1] + 32, 'D', { sz: 24, halo: '#efdfbd' });
          }
          hA.pos(A); hC.pos(C); hA.show(!cut); hC.show(!cut);
          const L = n1(Math.hypot(ht, hb)) + ' cm', q = '?', sm = openF ? ' same' : '';
          M.clear(read).append(h('div', { class: 'g6-two' }, rr('변 AB', openF ? L : q, sm), rr('변 AC', openF ? L : q, sm), rr('∠B', openF ? b + '°' : q, sm), rr('∠C', openF ? b + '°' : q, sm), rr('BD', openF ? n1(hb) + ' cm' : q, sm), rr('CD', openF ? n1(hb) + ' cm' : q, sm)), rr('접은 선 AD와 밑변 BC가 이루는 각', openF ? '90°' : q, sm));
          M.clear(logB); if (log.length) logB.append(h('table', { class: 'tbl' }, h('tr', null, ['∠A', '∠B', '∠C', 'BD', 'CD'].map((x) => h('th', null, x))), log.map((r) => { const bb = Math.round(M.deg(Math.atan2(r[0], r[1]))); return h('tr', null, h('td', null, (180 - 2 * bb) + '°'), h('td', { class: 'g6-ok' }, bb + '°'), h('td', { class: 'g6-ok' }, bb + '°'), h('td', { class: 'g6-ok' }, n1(r[1])), h('td', { class: 'g6-ok' }, n1(r[1]))); })));
          M.clear(find).append(log.length >= 2 ? h('div', { class: 'g6-find', html: '모양을 바꿔도 <b>두 밑각의 크기가 같고</b>, 접은 선(꼭지각의 이등분선)은 <b>밑변을 수직이등분</b>해요. 두 겹을 한꺼번에 잘라서 △ABD ≡ △ACD이기 때문이에요.' }) : h('div', { class: 'infobox' }, log.length ? '모양을 바꿔서 한 번 더 오려 보세요. 이번에도 같은 것이 있을까요?' : '빨간 점과 파란 점을 끌어 자를 선을 정해요. 펼치면 어떤 모양이 될지 먼저 말해 보세요.'));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls', style: { margin: 0 } }, slH.el, slB.el)], [ctl, slT.el, read, logB, find]);
        btns(); draw();
      }
      function angles() {
        const K = 36, B = [216, 366], C = [216 + 8.6 * K, 366]; let b = 46, c = 58, f = 0;
        const svg = M.svg(780, 450); wood(svg); const g = s('g'); svg.append(g);
        const read = h('div', { class: 'g6-read' }), msg = h('div');
        const mk = (label, get, set) => M.slider({ label, min: 36, max: 60, value: get, fmt: (v) => v + '°', onInput: (v) => { stop(); f = 0; set(v); draw(); } });
        const sB = mk('각 B', b, (v) => (b = v)), sC = mk('각 C', c, (v) => (c = v));
        const fold = () => { const from = f, to = f > .5 ? 0 : 1; stop = tween(1100, (k) => { f = from + (to - from) * k; draw(); }, () => { if (to === 1 && b === c) winAt(svg, (B[0] + C[0]) / 2 + 60, B[1] - 110, 130); }); };
        function draw() {
          M.clear(g); const cb = 1 / Math.tan(M.rad(b)), cc = 1 / Math.tan(M.rad(c)), H = (C[0] - B[0]) / (cb + cc), A = [B[0] + H * cb, B[1] - H];
          const ab = dist(A, B), ac = dist(A, C), D = lerp(B, C, ab / (ab + ac)), eq = b === c;
          const id = nid(), df = s('defs'); g.append(df); df.append(grad(id + 'r', [[0, '#a9dcc6'], [1, '#5fb795']]), grad(id + 'l', [[0, '#8fd0b5'], [1, '#4aa883']]), grad(id + 'b', [[0, '#f4fbf7'], [1, '#cfe7dc']]));
          g.append(M.d3.shadow((B[0] + C[0]) / 2, B[1] + 12, 175, 10, .28));
          const rt = [A, D, C], ph = Math.PI * f, Bm = reflect(B, A, D), F = foot(B, A, D), v = sub(B, F), nb = add(add(F, mul(v, Math.cos(ph))), [0, -len(v) * Math.sin(ph) * .34]);
          poly(g, rt.map((p) => add(p, [3, 5])), { fill: '#2f7d5f' }); poly(g, rt, { fill: 'url(#' + id + 'r)', stroke: '#2f7d5f', 'stroke-width': 1.5 });
          if (f < .02) { const lt = [A, B, D]; poly(g, lt.map((p) => add(p, [3, 5])), { fill: '#2f7d5f' }); poly(g, [A, D, C], { fill: 'url(#' + id + 'r)' }); }
          const fl = [A, nb, D]; poly(g, fl.map((p) => add(p, [2, 4 + 10 * Math.sin(ph)])), { fill: '#16382b', opacity: .18, filter: 'url(#jm-blur)' }); poly(g, fl, { fill: 'url(#' + id + (f > .5 ? 'b' : 'l') + ')', stroke: '#2f7d5f', 'stroke-width': 1.5, 'fill-opacity': f > .9 ? .86 : 1 });
          line(g, A, D, '#1d5c44', 2.5, { 'stroke-dasharray': '9 7' });
          if (f < .02) { sector(g, B, A, C, 44, C2, b + '°', { halo: '#c5e8d9', gap: 25 }); sector(g, C, A, B, 44, C1, c + '°', { halo: '#c5e8d9', gap: 25 }); T(g, B[0] - 24, B[1] + 12, 'B', { sz: 26, halo: '#efdfbd' }); if (eq) { ticks(g, A, B, 1, C4); ticks(g, A, C, 1, C4); } }
          else if (f > .98) { line(g, D, Bm, C1, 5); line(g, A, Bm, C1, 5); T(g, Bm[0] + (eq ? -36 : 24), Bm[1] + (eq ? -14 : 12), 'B', { sz: 24, c: C1, halo: '#efdfbd' }); }
          T(g, A[0], A[1] - 14, 'A', { sz: 26, halo: '#efdfbd' }); T(g, C[0] + 24, C[1] + (f > .98 && !eq ? -6 : 12), 'C', { sz: 26, halo: '#efdfbd' });
          M.clear(read).append(h('div', { class: 'g6-two' }, rr('∠B', b + '°', eq ? 'same' : ''), rr('∠C', c + '°', eq ? 'same' : ''), rr('변 AC', n1(ac / K) + ' cm', eq ? 'same' : ''), rr('변 AB', n1(ab / K) + ' cm', eq ? 'same' : '')));
          M.clear(msg).append(h('div', { class: eq ? 'g6-find' : 'infobox', html: eq ? '<b>두 내각의 크기가 같으면 이등변삼각형</b>이에요. ∠A의 이등분선으로 접으면 변 AB와 변 AC가 딱 포개져요. (△ABD ≡ △ACD, ASA 합동)' : (f > .98 ? '포개지지 않아요. 꼭짓점 B가 꼭짓점 C에 닿지 못했어요. ' : '') + '큰 각과 마주 보는 변이 더 길어요. 두 각을 같게 맞추면 두 변의 길이는 어떻게 될까요?' }));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg)], [sB.el, sC.el, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('∠A의 이등분선으로 접기 / 펴기', fold, 'primary'), M.btn('∠C를 ∠B와 같게', () => { stop(); f = 0; c = b; sC.set(c); draw(); })), read, msg]);
        draw();
      }
      cutting();
      return () => { stop(); cleanup && cleanup(); };
    },
  });

  /* ========== 2. 전화로 주문하는 받침대 : 직각삼각형의 합동 ========== */
  M.reg('g2u6a2', {
    unit: U, sec: 1, order: 1, page: 158, kind: 'op', title: '전화 한 통으로 똑같은 받침대 주문하기',
    scene: { icon: '◺', tag: '교실 선반 고치기', html: '벽 선반의 <b>직각삼각형 받침대</b> 하나가 부러졌어요. 목공소에 전화해서 똑같은 것을 주문하려고 해요. 직각이라는 말은 이미 했고, 이제 <b>딱 두 가지만</b> 더 알려 줄 수 있어요.', q: '무엇과 무엇을 알려 주면 언제나 똑같은 받침대가 올까?' },
    concept: '<ul><li>직각삼각형에서 직각과 마주 보는 변을 <b>빗변</b>이라고 해요.</li><li><b>RHA 합동</b>: 빗변의 길이와 한 예각의 크기가 각각 같은 두 직각삼각형은 합동이에요.</li><li><b>RHS 합동</b>: 빗변의 길이와 다른 한 변의 길이가 각각 같은 두 직각삼각형은 합동이에요.</li><li>R은 직각(Right angle), H는 빗변(Hypotenuse), A는 각(Angle), S는 변(Side)이에요.</li><li>빗변을 모를 때는 앞에서 배운 SAS 합동이나 ASA 합동을 써요.</li></ul>',
    notes: { ask: ['빗변과 한 예각을 알면 나머지 예각은 왜 저절로 정해지나요?', '두 예각만 알려 주면 왜 똑같은 것이 오지 않을 수 있나요?', '빗변이 들어가지 않은 주문은 어떤 합동 조건으로 설명할 수 있나요?'], err: ['직각인지 확인하지 않고 RHA, RHS를 씀', '빗변이 아닌 두 변이 같은 경우도 RHS라고 답함 (끼인각이 직각인 SAS 합동)'], min: 12 },
    mount(el) {
      let stop = () => {}, c = 11, B = 40, sel = ['c', 'B'], p = 0, fly = 0, size = 1, guess = null, done = false; const got = new Set();
      const K = 26, FL = 352, O1 = [76, FL], O2 = [458, FL];
      const INFO = { c: '빗변의 길이', B: '각 B의 크기', A: '각 A의 크기', a: '밑변 BC의 길이', b: '높이 AC의 길이' };
      const val = () => ({ c: c, a: c * Math.cos(M.rad(B)), b: c * Math.sin(M.rad(B)), B, A: 90 - B });
      const fmt = (k) => { const v = val()[k]; return k === 'A' || k === 'B' ? v + '°' : n1(v) + ' cm'; };
      const type = () => { const x = sel.slice().sort().join(''); const S = new Set(sel); if (S.has('A') && S.has('B')) return 'AA'; if (S.has('c')) return S.has('A') || S.has('B') ? 'RHA' : 'RHS'; if (S.has('a') && S.has('b')) return 'SAS'; return x ? 'ASA' : ''; };
      const svg = M.svg(780, 430); const bg = s('g'), g = s('g'); svg.append(bg, g);
      const wid = nid(), df = s('defs'); df.append(grad(wid + 'w', [[0, '#e9eef0'], [1, '#c9d3d6']]), grad(wid + 'f', [[0, '#c79b62'], [1, '#8d6232']]), grad(wid + 'p', [[0, '#e8b774'], [.5, '#d79c52'], [1, '#b97b34']], { x2: 1 }));
      bg.append(df, AR.scene('room', { w: 780, h: FL + 8, ground: FL + 4, window: false, wall: '#f5ead5', deco: 'frames' }), s('rect', { x: 0, y: FL + 8, width: 780, height: 80, fill: AR.mat.wood('#a87443') }), s('rect', { x: 0, y: FL + 8, width: 780, height: 80, fill: 'url(#ja-vig)' }), s('rect', { x: 0, y: FL + 3, width: 780, height: 9, fill: M.d3.face('#c08d55') }), s('rect', { x: 0, y: FL + 12, width: 780, height: 5, fill: '#2a1608', opacity: .28 }), s('line', { x1: 415, y1: 24, x2: 415, y2: FL - 6, stroke: '#9fb0b5', 'stroke-width': 2, 'stroke-dasharray': '6 8' }));
      T(bg, 150, 32, '우리 교실 받침대', { a: 'start', halo: null, c: '#4d5f64' }); T(bg, 530, 32, '목공소가 만든 받침대', { a: 'start', halo: null, c: '#4d5f64' });
      const plate = (gg, pts, o = 1) => { const q = s('g', { opacity: o }); poly(q, pts.map((x) => add(x, [10, 12])), { fill: '#0d1e35', opacity: .24, filter: 'url(#jm-blur)' }); for (let i = 7; i > 0; i--) poly(q, pts.map((x) => add(x, [i, -i * .6])), { fill: i === 7 ? '#8b5a24' : '#7b4e1e' }); poly(q, pts, { fill: 'url(#' + wid + 'p)', stroke: '#7b4e1e', 'stroke-width': 1.5 }); const m = cen(pts); for (let i = -2; i < 3; i++) { const a = lerp(pts[0], pts[1], .5 + i * .16), b2 = lerp(pts[2], pts[1], .5 + i * .16); line(q, lerp(a, m, .12), lerp(b2, m, .12), '#8b5a24', 1.4, { opacity: .3 }); } gg.append(q); };
      const pts = (o, k = 1) => { const v = val(); return [add(o, [0, -v.b * K * k]), o, add(o, [v.a * K * k, 0])]; }; /* A, C, B */
      function marks(gg, q, names) { const [a, cc, b] = q; right(gg, cc, a, b, 18, '#4a2d0e'); T(gg, a[0] - 6, a[1] - 14, names[0], { sz: 24, halo: '#e3e9eb' }); T(gg, cc[0] - 18, cc[1] + 32, names[1], { sz: 24, c: '#f0f8fe', halo: '#6d4820' }); T(gg, b[0] + 10, b[1] + 32, names[2], { sz: 24, c: '#f0f8fe', halo: '#6d4820' }); }
      const slC = M.slider({ label: '빗변', min: 8, max: 12.5, step: .5, value: c, fmt: (v) => n1(v) + ' cm', onInput: (v) => { c = v; reset(); } });
      const slB = M.slider({ label: '각 B', min: 28, max: 60, value: B, fmt: (v) => v + '°', onInput: (v) => { B = v; reset(); } });
      const slS = M.slider({ label: '목공소가 정한 크기', min: 60, max: 115, value: 75, fmt: (v) => v + '%', onInput: (v) => { size = v / 100; draw(); } });
      const cards = h('div', { class: 'g6-cards' }), res = h('div'), board = h('div', { class: 'g6-board' }), ctl = h('div', { class: 'ctrls', style: { margin: 0 } });
      function reset() { stop(); p = 0; fly = 0; guess = null; done = false; draw(); ui(); }
      function pickInfo(k) { if (sel.includes(k)) sel = sel.filter((x) => x !== k); else { sel.push(k); if (sel.length > 2) sel.shift(); } reset(); }
      function order(gs) { guess = gs; done = false; p = 0; fly = 0; size = type() === 'AA' ? .75 : 1; slS.set(75); ui(); stop = tween(1700, (k) => { p = k; draw(); }, () => { if (type() === 'AA') { finish(); return; } stop = tween(1000, (k) => { fly = k; draw(); }, finish); }); }
      function finish() { done = true; got.add(type()); const good = (type() !== 'AA') === guess; M.cheer(good ? '예상이 맞았어요!' : '예상과 달라요', good ? 'good' : 'bad'); draw(); ui(); if (type() !== 'AA') winAt(svg, O1[0] + 110, FL - 80, 160); }
      const RES = {
        RHA: ['RHA 합동', '빗변과 한 예각을 알려 줬어요. 직각이 있으니 다른 예각도 <b>90°에서 빼면</b> 저절로 정해져요. 그래서 언제나 똑같은 받침대가 와요.'],
        RHS: ['RHS 합동', '빗변과 다른 한 변을 알려 줬어요. 빗변 막대를 한쪽 끝에 걸고 돌리면 <b>닿는 자리가 한 군데</b>뿐이라 언제나 똑같은 받침대가 와요.'],
        SAS: ['SAS 합동', '똑같은 받침대가 와요. 두 변의 끼인각이 직각이니 <b>SAS 합동</b>이에요. 빗변을 쓰지 않았으므로 RHS 합동은 아니에요.'],
        ASA: ['ASA 합동', '똑같은 받침대가 와요. 한 예각을 알면 다른 예각도 정해지므로 한 변과 그 양 끝 각이 정해져요. <b>ASA 합동</b>이에요.'],
        AA: ['정해지지 않음', '모양은 닮았지만 크기를 알 수 없어요. 아래 막대로 크기를 바꿔 보세요. <b>길이를 하나도 알려 주지 않으면</b> 똑같은 것이 온다고 할 수 없어요.'],
      };
      function ui() {
        M.clear(cards); Object.keys(INFO).forEach((k) => { const on = sel.includes(k); cards.append(h('button', { class: 'g6-card' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: () => pickInfo(k) }, INFO[k] + (on ? ' ' + fmt(k) : ''))); });
        M.clear(ctl); if (sel.length < 2) ctl.append(h('span', { class: 'muted' }, '알려 줄 것을 두 가지 골라 주세요.')); else if (guess == null) ctl.append(M.btn('똑같은 것이 와요', () => order(true), 'primary'), M.btn('다를 수도 있어요', () => order(false), 'primary')); else ctl.append(M.btn('다른 주문 해 보기', reset));
        const t = type(); M.clear(res).append(done ? h('div', { class: 'g6-find', html: '<b>' + RES[t][0] + '</b> · ' + RES[t][1] }) : h('div', { class: 'infobox' }, guess == null ? '알려 줄 두 가지를 고르고, 똑같은 것이 올지 먼저 예상해 보세요.' : '목공소에서 만드는 중이에요.'), done && t === 'AA' ? slS.el : null);
        M.clear(board); [['RHA', 'RHA 합동'], ['RHS', 'RHS 합동'], ['SAS', 'SAS 합동'], ['ASA', 'ASA 합동'], ['AA', '정해지지 않는 주문']].forEach(([k, x]) => board.append(h('span', { class: 'g6-b' + (got.has(k) ? ' got' + (k === 'AA' ? ' no' : '') : '') }, got.has(k) ? '✓ ' + x : '아직 못 찾은 주문')));
      }
      function draw() {
        M.clear(g); const v = val(), o1 = pts(O1), t = type(); plate(g, o1); marks(g, o1, ['A', 'C', 'B']);
        const S = (k) => sel.includes(k); const mk = (q) => { const [a, cc, b] = q; if (S('c')) { line(g, a, b, C1, 7); const m = mid(a, b); T(g, m[0] + 14, m[1] - 14, fmt('c'), { a: 'start', c: C1 }); } if (S('a')) { line(g, cc, b, C2, 7); T(g, (cc[0] + b[0]) / 2, cc[1] - 12, fmt('a'), { c: C2, halo: '#f0cf9d' }); } if (S('b')) { line(g, a, cc, C3, 7); T(g, a[0] + 14, (a[1] + cc[1]) / 2 + 10, fmt('b'), { a: 'start', c: C3, halo: '#f0cf9d' }); } if (S('B')) sector(g, b, a, cc, 46, C4, fmt('B'), { halo: '#f0cf9d', gap: 27 }); if (S('A')) sector(g, a, cc, b, 44, C5, fmt('A'), { halo: '#f0cf9d', gap: 26 }); };
        mk(o1); if (guess == null || sel.length < 2) return;
        const k = t === 'AA' ? size : 1, n = pts(O2, k), [a2, c2, b2] = n;
        if (p < 1) { /* 만들어지는 과정 */
          line(g, add(c2, [-14, 0]), add(c2, [290, 0]), '#6b4a22', 3, { 'stroke-dasharray': '4 7' }); line(g, c2, add(c2, [0, -296]), '#6b4a22', 3, { 'stroke-dasharray': '4 7' }); right(g, c2, a2, b2, 18, '#4a2d0e');
          const q1 = Math.min(1, p / .6), q2 = Math.max(0, (p - .6) / .4);
          if (t === 'RHS') { const pin = S('b') ? a2 : b2, end = S('b') ? b2 : a2, other = c2; stick(g, pin, other, S('b') ? C3 : C2, 10); const e = rot(end, pin, (S('b') ? -52 : 40) * (1 - q1)); stick(g, pin, e, C1, 10); joint(g, pin, '#6b7280', 9); if (q2) plate(g, n, q2); }
          else if (t === 'RHA') { const e = lerp(b2, a2, q1); sector(g, b2, a2, c2, 46, C4); stick(g, b2, e, C1, 10); if (q2) { line(g, a2, lerp(a2, c2, q2), '#4a2d0e', 5); plate(g, n, q2 * .8); } }
          else if (t === 'SAS') { stick(g, c2, lerp(c2, b2, q1), C2, 10); stick(g, c2, lerp(c2, a2, q1), C3, 10); if (q2) { stick(g, a2, lerp(a2, b2, q2), '#b97b34', 10); } }
          else { const useA = !S('b') || t === 'AA'; if (useA) { stick(g, c2, lerp(c2, b2, q1), t === 'AA' ? '#8493a0' : C2, 10); if (q2) stick(g, b2, lerp(b2, a2, q2), '#b97b34', 10); } else { stick(g, c2, lerp(c2, a2, q1), C3, 10); if (q2) stick(g, a2, lerp(a2, b2, q2), '#b97b34', 10); } }
          return;
        }
        const sh = mul(sub(O1, O2), fly), lift = [0, -46 * Math.sin(Math.PI * fly)], now = n.map((x) => add(add(x, sh), lift));
        if (t === 'AA') [.62, .88, 1.12].forEach((z) => poly(g, pts(O2, z), { fill: 'none', stroke: '#8a9aa0', 'stroke-width': 2, 'stroke-dasharray': '7 7' }));
        plate(g, now, fly === 1 ? .55 : 1); if (fly < 1) marks(g, now, ['D', 'F', 'E']); else { poly(g, now, { fill: 'none', stroke: '#12a36d', 'stroke-width': 7 }); T(g, 590, 210, '딱 포개졌어요!', { sz: 32, c: C3, halo: '#eef3f4' }); T(g, 590, 250, RES[t][0], { sz: 26, c: INK, halo: '#eef3f4' }); marks(g, o1, ['A(D)', 'C(F)', 'B(E)']); }
        if (t === 'AA' && done) { const m = mid(now[0], now[2]); T(g, m[0] + 18, m[1] - 16, '빗변 ' + n1(v.c * k) + ' cm', { a: 'start', c: C1, sz: 20 }); }
      }
      lay(el, [h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls', style: { margin: 0 } }, slC.el, slB.el)], [h('div', { class: 'ptitle', style: { margin: 0 } }, '알려 줄 것 두 가지 (직각은 이미 말했어요)'), cards, ctl, res, h('div', { class: 'ptitle', style: { margin: 0 } }, '찾아낸 주문 종류'), board]);
      draw(); ui(); return () => stop();
    },
  });

  const TYPE = (a) => { const m = Math.max(...a); return Math.abs(m - 90) < 1.2 ? '직각' : m > 90 ? '둔각' : '예각'; };
  const circum = (A, B, C) => { const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])); const q = (p) => p[0] * p[0] + p[1] * p[1]; return [(q(A) * (B[1] - C[1]) + q(B) * (C[1] - A[1]) + q(C) * (A[1] - B[1])) / d, (q(A) * (C[0] - B[0]) + q(B) * (A[0] - C[0]) + q(C) * (B[0] - A[0])) / d]; };
  const bar = (name, v, max, c, txt) => h('div', { class: 'g6-bar', style: { '--a': M.mixColor(c, '#ffffff', .35), '--b': M.mixColor(c, '#000000', .12) } }, h('span', { style: { color: c } }, name), h('u', null, h('i', { style: { width: Math.min(100, v / max * 100) + '%' } })), h('b', null, txt));
  /* 세 각을 합이 180이 되도록 반올림 */
  const deg3 = (A, B, C) => { const a = Math.round(angleAt(A, B, C)), b = Math.round(angleAt(B, A, C)); return [a, b, 180 - a - b]; };

  /* ========== 3. 세 마을에서 똑같이 먼 곳 : 외심 ========== */
  M.reg('g2u6a3', {
    unit: U, sec: 2, order: 1, page: 162, kind: 'op', title: '세 마을에서 똑같이 먼 장터 자리',
    scene: { icon: '⌂', tag: '세 마을 장터 회의', html: '달빛, 솔숲, 하늘 세 마을이 함께 장터를 열기로 했어요. 회의에서 정한 조건은 하나, <b>어느 마을에서 걸어도 거리가 똑같을 것</b>이에요. 깃발을 옮겨 자리를 찾아봐요.', q: '두 마을에서 거리가 같은 곳은 많은데, 세 마을 모두에서 거리가 같은 곳은 몇 군데일까?' },
    concept: '<ul><li>선분의 <b>수직이등분선</b> 위의 점에서 선분의 양 끝 점에 이르는 거리는 같아요.</li><li>삼각형의 <b>세 변의 수직이등분선은 한 점</b>에서 만나고, 그 점에서 <b>세 꼭짓점에 이르는 거리</b>는 같아요. 이 점이 <b>외심</b>이에요.</li><li>외심을 중심으로 세 꼭짓점을 지나는 원을 그 삼각형의 <b>외접원</b>이라고 해요.</li><li>외심의 위치: 예각삼각형은 <b>안</b>, 직각삼각형은 <b>빗변의 중점</b>, 둔각삼각형은 <b>밖</b></li></ul>',
    notes: { ask: ['두 마을에서만 거리가 같은 자리는 어떤 모양으로 늘어서 있나요?', '수직이등분선을 두 개만 그려도 되는 까닭은 무엇인가요?', '깃발이 삼각형 밖으로 나가는 것은 어떤 삼각형일 때인가요?'], err: ['외심을 세 변에서 같은 거리에 있는 점으로 기억 (그것은 내심)', '외심이 언제나 삼각형 안에 있다고 생각'], min: 15 },
    mount(el) {
      let stop = () => {}; const V = [[344, 80], [229, 311], [557, 297]], NM = ['달빛', '솔숲', '하늘'], COL = [C1, C3, C4]; let F = [470, 150], on = { ab: false, bc: false, ca: false, cir: false, ang: false }, told = false; const seen = new Set();
      const svg = M.svg(780, 460), id = nid(), df = s('defs'); svg.append(df);
      df.append(grad(id + 'g', [[0, '#dcebc0'], [.6, '#c5dda0'], [1, '#a9c983']]), grad(id + 'w', [[0, '#a9dcee'], [1, '#66b3d3']]));
      svg.append(s('rect', { x: 0, y: 0, width: 780, height: 460, fill: 'url(#' + id + 'g)' }), s('path', { d: 'M-10,250 C90,225 90,150 180,128 S260,40 240,-10', fill: 'none', stroke: '#8fae6a', 'stroke-width': 34, opacity: .55 }), s('path', { d: 'M-10,246 C90,221 90,146 180,124 S260,36 240,-10', fill: 'none', stroke: 'url(#' + id + 'w)', 'stroke-width': 25 }), s('path', { d: 'M-10,240 C90,215 90,140 180,118 S256,34 236,-10', fill: 'none', stroke: '#e5f7fd', 'stroke-width': 3, opacity: .8 }));
      [[640, 70], [690, 96], [610, 104], [70, 60], [104, 86], [40, 420], [700, 420], [664, 432], [350, 436]].forEach(([x, y], i) => { svg.append(AR.tree(x, y + 16, .36 + (i % 3) * .05, { kind: i % 4 === 1 ? 'pine' : '' })); });
      const g = s('g'), top = s('g'), ppl = s('g', { 'pointer-events': 'none' }); svg.append(g, top);
      const okTri = (v) => { const a = [angleAt(v[0], v[1], v[2]), angleAt(v[1], v[0], v[2]), angleAt(v[2], v[0], v[1])]; if (Math.min(...a) < 20) return false; const o = circum(...v); return o[0] > 24 && o[0] < 756 && o[1] > 24 && o[1] < 436; };
      const inB = (p) => [Math.max(46, Math.min(734, p[0])), Math.max(58, Math.min(412, p[1]))];
      const hs = V.map((_, i) => handle(svg, COL[i], NM[i] + ' 마을', (p) => { const w = V.map((x) => x.slice()); w[i] = inB(p); if (!okTri(w)) return; V[i] = w[i]; told = false; draw(); }));
      const fl = s('g', { filter: 'url(#jm-sh)' }); fl.append(s('circle', { cx: 0, cy: -18, r: 36, fill: 'rgba(255,255,255,0.01)' }), s('ellipse', { cx: 0, cy: 2, rx: 14, ry: 5, fill: '#4b3216', opacity: .5 }), s('rect', { x: -2.5, y: -52, width: 5, height: 54, rx: 2, fill: M.d3.cyl('#8a6a3c') }), s('path', { d: 'M3,-52 C16,-58 24,-46 40,-51 L40,-28 C24,-23 16,-35 3,-29 Z', fill: M.d3.face('#e5533f'), stroke: '#a32d1e', 'stroke-width': 1 }));
      svg.append(fl, ppl);
        /* 성공 장면: 세 마을 사람이 똑같은 거리를 걸어 장터에 모인다 */
        let walkStop = () => {};
        const meet = () => { walkStop(); M.clear(ppl); const to = F.slice(), L = ['jiu', 'minjun', 'seoa'].map((n, i) => { const w = AR.PEOPLE[n]({ h: 58, look: V[i][0] < to[0] ? .7 : -.7 }); ppl.append(w); return w; }), off = [[-34, 12], [0, 30], [36, 12]], ord = V.map((p, i) => i).sort((i, j) => V[i][0] - V[j][0]); walkStop = AR.tween(1100, (k) => L.forEach((w, i) => { const q = lerp(add(V[i], [0, 24]), add(to, off[ord.indexOf(i)]), k); w.setAttribute('transform', 'translate(' + q + ')'); if (k < 1) w.pose('walk', k * 18); }), 'inout', () => { L.forEach((w) => w.pose('cheer').face('happy').look(0)); winAt(svg, to[0], to[1] - 20, 110); }); };
        M.drag(svg, fl, (p) => { F = [Math.max(16, Math.min(764, p.x)), Math.max(56, Math.min(448, p.y))]; draw(); });
      const bars = h('div', { class: 'g6-read' }), msg = h('div'), pos = h('div', { class: 'g6-board' });
      const tg = {}; const mkT = (k, t) => (tg[k] = toggle(t, false, (v) => { on[k] = v; draw(); }));
      const setTri = (w) => { stop(); const from = V.map((x) => x.slice()); told = false; stop = tween(700, (k) => { w.forEach((q, i) => (V[i] = lerp(from[i], q, k))); draw(); }); };
      const goO = () => { const from = F.slice(), o = circum(...V); stop(); stop = tween(700, (k) => { F = lerp(from, o, k); draw(); }); };
        const hz = V.map((_, i) => { const q = s('g', { 'pointer-events': 'none' }); q.append(AR.house(-3, 24, .72, { roof: COL[i] })); T(q, 0, -48, 'ABC'[i] + ' ' + NM[i], { c: M.mixColor(COL[i], '#000000', .2), halo: '#f3f8e4', sz: 21 }); top.append(q); return q; });
      function draw() {
        M.clear(g); const [A, B, C] = V, O = circum(A, B, C), a3 = [angleAt(A, B, C), angleAt(B, A, C), angleAt(C, A, B)], ty = TYPE(a3); seen.add(ty);
        poly(g, V, { fill: '#f1f9fe', 'fill-opacity': .5, stroke: '#7a5a2a', 'stroke-width': 4 });
        const R = dist(O, A); if (on.cir) g.append(s('circle', { cx: O[0], cy: O[1], r: R, fill: '#2a62d4', 'fill-opacity': .07, stroke: C2, 'stroke-width': 4 }));
        [['ab', A, B, C1], ['bc', B, C, C3], ['ca', C, A, C4]].forEach(([k, p, q, c], i) => { if (!on[k]) return; const m = mid(p, q), u = unit([-(q[1] - p[1]), q[0] - p[0]]); line(g, add(m, mul(u, 900)), sub(m, mul(u, 900)), c, 3.5, { 'stroke-dasharray': '13 8', opacity: on.ang ? .35 : 1 }); if (on.ang) return; right(g, m, add(m, u), q, 14, c); ticks(g, p, m, i + 1, c); ticks(g, m, q, i + 1, c); });
        const two = [on.ab, on.bc, on.ca].filter(Boolean).length >= 2;
        if (on.ang && ty === '예각') { [A, B, C].forEach((p) => line(g, O, p, '#7a5a2a', 3)); const x = Math.round(angleAt(A, O, B)), y = Math.round(angleAt(B, O, C)), z = 90 - x - y; sector(g, A, O, B, 58, C1, x + '°', { sz: 18, halo: '#fff8dc' }); sector(g, B, A, O, 58, C1, x + '°', { sz: 18, halo: '#fff8dc' }); sector(g, B, O, C, 58, C2, y + '°', { sz: 18, halo: '#fff8dc' }); sector(g, C, B, O, 58, C2, y + '°', { sz: 18, halo: '#fff8dc' }); sector(g, C, O, A, 58, C3, z + '°', { sz: 18, halo: '#fff8dc' }); sector(g, A, C, O, 58, C3, z + '°', { sz: 18, halo: '#fff8dc' }); }
        [A, B, C].forEach((p, i) => line(g, F, p, COL[i], 3.5, { 'stroke-dasharray': '3 8' }));
        if (two || on.cir) { g.append(s('circle', { cx: O[0], cy: O[1], r: 9, fill: M.d3.ball(C2), stroke: '#fff', 'stroke-width': 2, 'data-d3': 1 })); T(g, O[0] + 18, O[1] + 25, 'O', { c: C2, sz: 25, halo: '#f3f8e4' }); }
        V.forEach((p, i) => { hz[i].setAttribute('transform', 'translate(' + p + ')'); hs[i].pos(add(p, [0, 34])); });
        fl.setAttribute('transform', 'translate(' + F + ')');
        const d = V.map((p) => dist(F, p) / 100), sp = Math.max(...d) - Math.min(...d), hit = sp < .06, mx = Math.max(3.2, ...d);
        M.clear(bars).append(...d.map((v, i) => bar(NM[i], v, mx, COL[i], n2(v) + ' km')));
        const same = []; [[0, 1], [1, 2], [0, 2]].forEach(([i, j]) => { if (Math.abs(d[i] - d[j]) < .05) same.push(NM[i] + ', ' + NM[j]); });
        if (hit && !told) { told = true; M.cheer('세 마을에서 거리가 같아요!'); meet(); } else if (!hit) { told = false; if (ppl.firstChild) { walkStop(); M.clear(ppl); } }
        let t;
        if (on.ang) t = ty === '예각' ? 'OA = OB = OC라서 작은 삼각형 세 개가 모두 이등변삼각형이에요. 색이 같은 각끼리 크기가 같으니 세 가지 각을 하나씩만 더하면 <b>180°의 절반인 90°</b>예요.' : '각을 보려면 예각삼각형으로 바꿔 주세요.';
        else if (hit) t = '찾았어요! 이 자리가 <b>세 변의 수직이등분선이 만나는 점, 외심</b>이에요. 외접원을 켜면 세 마을이 모두 원 위에 있어요.';
        else if (two) t = '두 수직이등분선이 만나는 점 O에서는 세 마을까지의 거리가 모두 같아요. 나머지 한 변의 수직이등분선도 켜서 확인해 보세요.';
        else if (same.length) t = '<b>' + same[0] + '</b> 마을에서는 거리가 같아요. 이 두 마을을 잇는 변의 수직이등분선을 켜 보세요.';
        else t = '깃발을 끌어 세 막대의 길이를 똑같이 맞춰 보세요. 먼저 두 마을만 맞춰 보는 것도 좋아요.';
        M.clear(msg).append(h('div', { class: hit || (on.ang && ty === '예각') ? 'g6-find' : 'infobox', html: t }));
        M.clear(pos); [['예각', '외심이 삼각형 안에 있어요'], ['직각', '외심이 빗변의 중점이에요'], ['둔각', '외심이 삼각형 밖에 있어요']].forEach(([k, x]) => pos.append(h('span', { class: 'g6-b' + (k === ty ? ' got' : '') }, k + '삼각형' + (k === ty && (two || on.cir || hit) ? ': ' + x : ''))));
      }
      lay(el, [h('div', { class: 'svgbox' }, svg), h('div', { class: 'g6-cards' }, mkT('ab', '변 AB의 수직이등분선'), mkT('bc', '변 BC의 수직이등분선'), mkT('ca', '변 CA의 수직이등분선'), mkT('cir', '외접원'), mkT('ang', '각 보기'))],
        [h('div', { class: 'ptitle', style: { margin: 0 } }, '깃발에서 마을까지의 거리'), bars, msg, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('깃발을 외심으로', goO, 'primary')), h('div', { class: 'ptitle', style: { margin: 0 } }, '마을 위치 바꾸기 (집 아래 점을 끌어도 돼요)'), h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('예각', () => setTri([[344, 80], [229, 311], [557, 297]]), 'sm'), M.btn('직각', () => setTri([[250, 100], [250, 330], [540, 330]]), 'sm'), M.btn('둔각', () => setTri([[370, 170], [240, 240], [530, 240]]), 'sm')), pos]);
      draw(); return () => stop();
    },
  });

  /* ========== 4. 삼각형 천에서 가장 큰 원 : 내심 ========== */
  M.reg('g2u6a4', {
    unit: U, sec: 3, order: 1, page: 166, kind: 'op', title: '자투리 천에서 가장 큰 원 오리기',
    scene: { icon: '◯', tag: '가정 시간 컵받침 만들기', html: '옷을 만들고 남은 <b>삼각형 자투리 천</b>이 있어요. 여기서 동그란 컵받침을 하나 오려 내려고 해요. 천을 가장 알뜰하게 쓰려면 원이 최대한 커야 해요.', q: '원의 중심을 어디에 두어야 원이 가장 커질까?' },
    concept: '<ul><li>각의 이등분선 위의 점에서 그 각의 두 변에 이르는 거리는 같아요.</li><li>삼각형의 <b>세 내각의 이등분선은 한 점</b>에서 만나고, 그 점에서 <b>세 변에 이르는 거리</b>는 같아요. 이 점이 <b>내심</b>이에요.</li><li>내심을 중심으로 세 변에 모두 접하는 원을 <b>내접원</b>이라고 해요. 원의 접선은 접점을 지나는 반지름과 수직이에요.</li><li>내심은 어떤 삼각형에서나 <b>삼각형 안</b>에 있어요.</li></ul>',
    notes: { ask: ['원이 한 변에만 닿았을 때 중심을 어느 쪽으로 옮기면 더 커지나요?', '원이 두 변에 닿은 채로 움직이면 중심은 어떤 선을 따라가나요?', '외심과 내심은 무엇이 같고 무엇이 다른가요?'], err: ['내심에서 꼭짓점까지의 거리가 같다고 생각 (그것은 외심)', '점에서 변까지의 거리를 수선이 아닌 비스듬한 선분으로 잼'], min: 15 },
    mount(el) {
      let stop = () => {}; const V = [[300, 58], [96, 396], [676, 396]], K = 34; let I0 = [300, 300], on = { a: false, b: false, c: false, foot: false, ang: false }, best = 0, told = false, lift = 0;
      const svg = M.svg(780, 450); wood(svg); const id = nid(), df = s('defs'); svg.append(df);
      const pt = s('pattern', { id: id + 'p', width: 30, height: 30, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(8)' }); pt.append(s('rect', { width: 30, height: 30, fill: '#7fa8d8' }), s('rect', { width: 15, height: 30, fill: '#ffffff', opacity: .16 }), s('rect', { width: 30, height: 15, fill: '#ffffff', opacity: .16 }), s('path', { d: 'M0,0 H30 M0,15 H30 M0,0 V30 M15,0 V30', stroke: '#4f7db3', 'stroke-width': 1, opacity: .4 }));
      df.append(pt, grad(id + 's', [[0, '#ffffff', .35], [1, '#12304f', .28]], { x2: 1 }));
      const g = s('g'); svg.append(g);
      const inc = () => { const [A, B, C] = V, a = dist(B, C), b = dist(C, A), c = dist(A, B), p = a + b + c; return [(a * A[0] + b * B[0] + c * C[0]) / p, (a * A[1] + b * B[1] + c * C[1]) / p]; };
      const sides = () => [[V[0], V[1]], [V[1], V[2]], [V[2], V[0]]], ds = (p) => sides().map(([a, b]) => dist(p, foot(p, a, b)));
      const inside = (p) => { const z = sides().map(([a, b]) => cross(sub(b, a), sub(p, a))); return z.every((x) => x > 0) || z.every((x) => x < 0); };
      const okTri = (w) => Math.min(angleAt(w[0], w[1], w[2]), angleAt(w[1], w[0], w[2]), angleAt(w[2], w[0], w[1])) >= 24 && Math.abs(cross(sub(w[1], w[0]), sub(w[2], w[0]))) > 52000;
      const hs = V.map((_, i) => handle(svg, [C1, C3, C4][i], '꼭짓점 ' + 'ABC'[i], (p) => { const w = V.map((x) => x.slice()); w[i] = [Math.max(48, Math.min(732, p[0])), Math.max(48, Math.min(404, p[1]))]; if (!okTri(w)) return; V[i] = w[i]; if (!inside(I0)) I0 = inc(); best = 0; told = false; draw(); }));
      const hI = handle(svg, C5, '원의 중심', (p) => { if (inside(p)) { I0 = p; draw(); } });
      const read = h('div', { class: 'g6-read' }), msg = h('div');
      const mkT = (k, t) => toggle(t, false, (v) => { on[k] = v; draw(); });
      const setTri = (w) => { stop(); const from = V.map((x) => x.slice()); best = 0; told = false; stop = tween(650, (k) => { w.forEach((q, i) => (V[i] = lerp(from[i], q, k))); if (!inside(I0)) I0 = inc(); best = 0; draw(); }); };
      const goI = () => { stop(); const f = I0.slice(), o = inc(); stop = tween(700, (k) => { I0 = lerp(f, o, k); draw(); }); };
      const cutOut = () => { stop(); stop = tween(700, (k) => { lift = k; draw(); }, () => { stop = tween(900, (k) => { lift = 1 - k; draw(); }); }); };
      function draw() {
        M.clear(g); const [A, B, C] = V, O = inc(), d = ds(I0), r = Math.min(...d), rI = ds(O)[0], cc = cen(V), touch = d.map((x) => x - r < 2.2), nT = touch.filter(Boolean).length;
        best = Math.max(best, r); const hit = rI - r < 1.3;
        poly(g, V.map((p) => add(p, [7, 10])), { fill: '#0d1e35', opacity: .3, filter: 'url(#jm-blur)' }); poly(g, V.map((p) => add(p, [2, 4])), { fill: '#3f648f' }); poly(g, V, { fill: 'url(#' + id + 'p)' }); poly(g, V, { fill: 'url(#' + id + 's)', stroke: '#345a86', 'stroke-width': 2 });
        const st = V.map((p) => lerp(p, cc, .035)); poly(g, st, { fill: 'none', stroke: '#f4f8ff', 'stroke-width': 2, 'stroke-dasharray': '8 6', opacity: .8 });
        if (lift) g.append(s('circle', { cx: I0[0], cy: I0[1], r, fill: '#dcc190', stroke: '#345a86', 'stroke-width': 2 }));
        const ci = s('g', { transform: 'translate(' + (lift * 12) + ',' + (-lift * 34) + ')' }); ci.append(s('circle', { cx: I0[0] + 4 + lift * 10, cy: I0[1] + 6 + lift * 34, r, fill: '#0d2036', opacity: .22, filter: 'url(#jm-blur)' }), s('circle', { cx: I0[0], cy: I0[1], r, fill: '#ffe9b8', 'fill-opacity': lift ? 1 : .82, stroke: hit ? '#12a36d' : C5, 'stroke-width': 5 })); if (r > 14) ci.append(s('circle', { cx: I0[0], cy: I0[1], r: r - 9, fill: 'none', stroke: '#b9762a', 'stroke-width': 2, 'stroke-dasharray': '7 6', opacity: .7 })); g.append(ci);
        sides().forEach(([a, b], i) => { if (touch[i]) line(g, a, b, '#e8403a', 6, { opacity: .85 }); });
        [['a', A, B, C, C1], ['b', B, A, C, C3], ['c', C, A, B, C4]].forEach(([k, v, p, q, c]) => { if (!on[k]) return; const u = unit(add(unit(sub(p, v)), unit(sub(q, v)))); const L = 900; const f = [[p, q]].map(([x, y]) => { const e = add(v, mul(u, L)); const t = cross(sub(x, v), sub(y, x)) / cross(sub(e, v), sub(y, x)); return add(v, mul(sub(e, v), t)); })[0]; line(g, v, f, '#fff', 7, { opacity: .75 }); line(g, v, f, c, 3.6, { 'stroke-dasharray': '13 8' }); if (!on.ang) { sector(g, v, p, f, 44, c); sector(g, v, f, q, 52, c); } });
        if (on.foot || nT >= 2) sides().forEach(([a, b], i) => { if (!on.foot && !touch[i]) return; const f = foot(I0, a, b); if (on.foot || nT === 3) { line(g, I0, f, '#fff', 6); line(g, I0, f, INK, 3); right(g, f, I0, b, 13, INK); } g.append(s('circle', { cx: f[0], cy: f[1], r: 6, fill: M.d3.ball(C1), 'data-d3': 1 })); });
        if (on.ang) { const [aa, bb] = deg3(A, B, C), x = aa / 2, y = bb / 2, z = 90 - x - y, hv = '#d5e4f5', o = { sz: 18, halo: hv, gap: 24 }; [A, B, C].forEach((p) => { line(g, p, O, '#fff', 6, { opacity: .7 }); line(g, p, O, '#24405f', 3); }); sector(g, A, B, O, 60, C1, n1(x) + '°', o); sector(g, A, O, C, 60, C1, n1(x) + '°', o); sector(g, B, A, O, 60, C3, n1(y) + '°', o); sector(g, B, O, C, 60, C3, n1(y) + '°', o); sector(g, C, A, O, 60, C4, n1(z) + '°', o); sector(g, C, O, B, 60, C4, n1(z) + '°', o); }
        if ([on.a, on.b, on.c].filter(Boolean).length >= 2 || on.ang) { g.append(s('circle', { cx: O[0], cy: O[1], r: 9, fill: M.d3.ball(C2), stroke: '#fff', 'stroke-width': 2, 'data-d3': 1 })); T(g, O[0] + 24, O[1] - 14, 'I', { c: C2, sz: 26, halo: '#fff3d6' }); }
        V.forEach((p, i) => { lab(g, p, cc, 'ABC'[i], 32, { halo: '#efdfbd', sz: 25 }); hs[i].pos(p); }); hI.pos(add(I0, [lift * 12, -lift * 34]));
        if (hit && !told) { told = true; M.cheer('가장 큰 원이에요!'); winAt(svg, I0[0], I0[1], r + 50); }
        const SN = ['변 AB', '변 BC', '변 CA'];
        M.clear(read).append(...d.map((v, i) => bar(SN[i], v, Math.max(...d, rI * 1.6), touch[i] ? C1 : '#6f89a8', n1(v / K) + ' cm')), h('div', { class: 'g6-two' }, rr('지금 원의 반지름', n1(r / K) + ' cm', hit ? 'same' : ''), rr('최고 기록', n1(best / K) + ' cm')));
        let t; if (on.ang) t = '내심과 각 꼭짓점을 이은 선분은 세 내각을 각각 이등분해요. 색이 다른 각을 하나씩만 더하면 <b>180°의 절반인 90°</b>예요.'; else if (hit) t = '원이 <b>세 변에 모두 닿았어요</b>. 중심에서 세 변까지의 거리가 같은 이 점이 <b>내심</b>, 이 원이 <b>내접원</b>이에요. 각의 이등분선도 켜서 확인해 보세요.'; else if (nT === 2) t = '두 변에 닿았어요. 두 변에 닿은 채로 움직이면 중심은 <b>두 변이 이루는 각의 이등분선</b>을 따라가요. 남은 한 변에도 닿을 때까지 옮겨 보세요.'; else t = '지금은 가장 가까운 변 하나에 막혀 있어요. 빨간 변에서 멀어지는 쪽으로 중심을 옮기면 원이 커져요.';
        M.clear(msg).append(h('div', { class: hit || on.ang ? 'g6-find' : 'infobox', html: t }));
      }
      lay(el, [h('div', { class: 'svgbox' }, svg), h('div', { class: 'g6-cards' }, mkT('a', '∠A의 이등분선'), mkT('b', '∠B의 이등분선'), mkT('c', '∠C의 이등분선'), mkT('foot', '세 변까지의 거리'), mkT('ang', '각 보기'))],
        [h('div', { class: 'ptitle', style: { margin: 0 } }, '중심에서 세 변까지의 거리'), read, msg, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('중심을 내심으로', goI, 'primary'), M.btn('✂ 원 오려 내기', cutOut)), h('div', { class: 'ptitle', style: { margin: 0 } }, '천 모양 바꾸기 (꼭짓점을 끌어도 돼요)'), h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('예각', () => setTri([[300, 58], [96, 396], [676, 396]]), 'sm'), M.btn('직각', () => setTri([[130, 70], [130, 396], [660, 396]]), 'sm'), M.btn('둔각', () => setTri([[250, 170], [70, 396], [700, 396]]), 'sm'), M.btn('이등변', () => setTri([[390, 60], [170, 396], [610, 396]]), 'sm'))]);
      draw(); return () => stop();
    },
  });

  /* ========== 5. 흔들려도 바닥이 기울지 않는 놀이기구 : 평행사변형의 성질 ========== */
  M.reg('g2u6a5', {
    unit: U, sec: 4, order: 1, page: 171, kind: 'op', title: '흔들려도 기울지 않는 하늘 그네',
    scene: { icon: '▱', tag: '놀이공원 하늘 그네', html: '하늘 그네는 <b>길이가 같은 두 팔</b>에 바닥판이 매달려 있어요. 팔이 옆으로 크게 흔들려도 바닥판은 언제나 평평해서 손님이 미끄러지지 않아요.', q: '팔이 어떤 각도로 흔들려도 변하지 않는 것은 무엇일까?' },
    concept: '<ul><li>두 쌍의 대변이 각각 평행한 사각형이 <b>평행사변형</b>이에요. 마주 보는 변을 <b>대변</b>, 마주 보는 각을 <b>대각</b>이라고 해요.</li><li>평행사변형의 두 쌍의 <b>대변의 길이</b>는 각각 같아요.</li><li>평행사변형의 두 쌍의 <b>대각의 크기</b>는 각각 같아요.</li><li>평행사변형의 두 <b>대각선은 서로를 이등분</b>해요.</li><li>이웃하는 두 내각의 크기의 합은 180°예요.</li></ul>',
    notes: { ask: ['그네가 흔들릴 때 변하는 것과 변하지 않는 것을 나누어 말해 볼까요?', '대각선으로 자른 두 조각이 포개지는 것으로 무엇을 알 수 있나요?', '한쪽 팔이 짧아지면 바닥판은 왜 기울까요?'], err: ['두 대각선의 길이가 항상 같다고 생각 (서로를 이등분할 뿐이에요)', '이웃하는 각의 크기가 같다고 답함'], min: 12 },
    mount(el) {
      const K = 40, A = [230, 92]; let th = 24, w = 7, L = 5, view = 'side', spin = 0, bad = false, raf = 0, t0 = 0, stop = () => {};
      const svg = M.svg(780, 440), id = nid(), df = s('defs'); df.append(grad(id + 's', [[0, '#8ecbee'], [.7, '#d8effa'], [1, '#e1f2fe']]), grad(id + 'g', [[0, '#a7cf7c'], [1, '#6f9f4b']]));
      svg.append(df, AR.scene('field', { w: 780, h: 440, ground: 392, seed: 8, trees: 4, clouds: 3 }));
      /* 손님은 한 번만 만들고 바닥판에 옮겨 태운다 */
      const riders = ['jiu', 'minjun', 'seoa', 'doyun', 'haneul'].map((n) => AR.PEOPLE[n]({ h: 78, shadow: false, pose: 'hold', face: 'happy' })); let mood = '';
      
      const g = s('g'); svg.append(g);
      const hB = handle(svg, C5, '팔 끝 B', (p) => { stopSwing(); const a = M.deg(Math.atan2(p[0] - A[0], p[1] - A[1])); th = Math.max(-42, Math.min(42, Math.round(a))); slT.set(th); draw(); });
      const slT = M.slider({ label: '흔들린 정도', min: -42, max: 42, value: th, fmt: (v) => M.minus(v) + '°', onInput: (v) => { stopSwing(); th = v; draw(); } });
      const slW = M.slider({ label: '바닥판 길이', min: 5, max: 9, step: .5, value: w, fmt: (v) => n1(v) + ' m', onInput: (v) => { w = v; draw(); } });
      const slL = M.slider({ label: '팔 길이', min: 4, max: 6.5, step: .5, value: L, fmt: (v) => n1(v) + ' m', onInput: (v) => { L = v; draw(); } });
      const slS = M.slider({ label: '조각 돌리기', min: 0, max: 180, value: 0, fmt: (v) => v + '°', onInput: (v) => { stop(); spin = v; draw(); } });
      const read = h('div', { class: 'g6-read' }), msg = h('div'), extra = h('div', { class: 'ctrls', style: { margin: 0 } });
      const swB = M.btn('▶ 그네 흔들기', () => { if (raf) { stopSwing(); return; } t0 = 0; swB.innerHTML = '■ 멈추기'; const p0 = Math.asin(Math.max(-1, Math.min(1, th / 40))); const f = (t) => { if (!t0) t0 = t; th = 40 * Math.sin((t - t0) / 900 + p0); slT.set(Math.round(th)); draw(); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }, 'primary');
      function stopSwing() { if (raf) cancelAnimationFrame(raf); raf = 0; swB.innerHTML = '▶ 그네 흔들기'; }
      const seg = M.seg([{ label: '변', value: 'side' }, { label: '각', value: 'ang' }, { label: '대각선', value: 'diag' }, { label: '반으로 잘라 겹치기', value: 'cut' }], 'side', (v) => { view = v; if (v === 'cut') { stopSwing(); if (bad) { bad = false; badB._set(false); } } spin = 0; slS.set(0); stop(); ui(); draw(); });
      const badB = toggle('오른쪽 팔을 1 m 짧게', false, (v) => { bad = v; if (bad && view === 'cut') { bad = false; badB._set(false); M.cheer('겹치기는 팔 길이가 같을 때 해 보세요', 'info'); } draw(); });
      const turn = M.btn('돌려서 겹쳐 보기', () => { const f = spin, to = f > 90 ? 0 : 180; stop(); stop = tween(1500, (k) => { spin = f + (to - f) * k; slS.set(Math.round(spin)); draw(); }, () => { if (to === 180) winAt(svg, 390, 240, 170); }); }, 'primary');
      function ui() { M.clear(extra); if (view === 'cut') extra.append(turn, slS.el); else extra.append(swB, badB); }
      function pts() {
        const D = add(A, [w * K, 0]), B = add(A, [L * K * Math.sin(M.rad(th)), L * K * Math.cos(M.rad(th))]);
        if (!bad) return [A, B, add(B, [w * K, 0]), D];
        const r1 = w * K, r2 = (L - 1) * K, d = dist(B, D), a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, r1 * r1 - a * a)), u = unit(sub(D, B)), m = add(B, mul(u, a)), n = [-u[1], u[0]], c1 = add(m, mul(n, hh)), c2 = sub(m, mul(n, hh)); return [A, B, c1[1] > c2[1] ? c1 : c2, D];
      }
      function draw() {
        M.clear(g); const [a, B, C, D] = pts(), beam = '#8894a6', O = mid(a, C), ct = view === 'cut'; g.setAttribute('transform', 'translate(0,' + (ct ? 56 : 0) + ')');
        if (!ct) g.append(M.d3.shadow(mid(B, C)[0], 416, 150, 9, .24));
        if (!ct) [[a[0] - 34, -1], [D[0] + 34, 1]].forEach(([x, z]) => { stick(g, [x + z * 34, 412], [x, a[1] - 4], '#c9833c', 17); });
        if (!ct) stick(g, [a[0] - 40, a[1]], [D[0] + 40, a[1]], beam, 22);
        const tilt = M.deg(Math.atan2(C[1] - B[1], C[0] - B[0]));
        if (view === 'cut') {
          poly(g, [a, B, C], { fill: AR.mat.paper('#f6b04e'), 'fill-opacity': .88, stroke: '#a7600f', 'stroke-width': 3 });
          const q = [C, D, a].map((p) => rot(p, O, -spin)); poly(g, q.map((p) => add(p, [5, 7])), { fill: '#0d1e35', opacity: .2, filter: 'url(#jm-blur)' }); poly(g, q, { fill: AR.mat.paper('#86aef2'), 'fill-opacity': .8, stroke: '#24479c', 'stroke-width': 3 });
          line(g, a, C, '#fff', 3, { 'stroke-dasharray': '9 7' }); joint(g, O, C1, 9);
          if (spin > 178) T(g, O[0], O[1] - 22, '꼭 포개졌어요', { sz: 26, c: C3 });
        } else {
          stick(g, a, B, '#d9b166', 13); stick(g, D, C, bad ? '#d97a62' : '#d9b166', 13);
          const sg = s('g', { transform: 'translate(' + B + ') rotate(' + tilt + ')' }), W = dist(B, C); sg.append(s('path', { d: 'M-30,6 l12,-13 h' + (W + 36) + ' l12,13 Z', fill: '#e98a6d' }));
          const N = Math.min(5, Math.floor(W / 74)), md = Math.abs(tilt) > 2 ? 'wow' : 'happy'; if (md !== mood) { mood = md; riders.forEach((r) => r.face(md)); } for (let i = 0; i < N; i++) { const x = (W - (N - 1) * 66) / 2 + i * 66; riders[i].setAttribute('transform', 'translate(' + x + ',2)'); sg.append(riders[i]); } sg.append(s('rect', { x: -30, y: 4, width: W + 60, height: 19, rx: 6, fill: AR.mat.wood('#d2604c'), stroke: '#8f2f24', 'stroke-width': 1 }), s('rect', { x: -28, y: 5, width: W + 56, height: 3, rx: 1.5, fill: '#fff', opacity: .45 })); g.append(sg);
          [a, B, C, D].forEach((p) => joint(g, p, '#6b7280', 11));
          if (view === 'side') { if (!bad) { ticks(g, a, B, 1, C1); ticks(g, D, C, 1, C1); ticks(g, a, D, 2, C2); } const ml = mid(a, B), mr = mid(D, C); T(g, ml[0] - 30, ml[1] + 4, n1(L) + ' m', { a: 'end', c: C1 }); T(g, mr[0] + 30, mr[1] + 4, n1(bad ? L - 1 : L) + ' m', { a: 'start', c: C1 }); T(g, mid(a, D)[0], a[1] - 24, n1(w) + ' m', { c: C2 }); T(g, mid(B, C)[0], mid(B, C)[1] + 50, n1(w) + ' m', { c: C2 }); }
          if (view === 'ang' && !bad) { const x = Math.round(90 - th), o = { gap: 26 }; sector(g, a, B, D, 48, C1, x + '°', o); sector(g, C, B, D, 48, C1, x + '°', o); sector(g, B, a, C, 48, C2, (180 - x) + '°', o); sector(g, D, a, C, 48, C2, (180 - x) + '°', o); }
          if (view === 'diag' && !bad) { line(g, a, C, '#fff', 9); line(g, a, C, C4, 5); line(g, B, D, '#fff', 9); line(g, B, D, C3, 5); ticks(g, a, O, 1, C4); ticks(g, O, C, 1, C4); ticks(g, B, O, 2, C3); ticks(g, O, D, 2, C3); joint(g, O, C1, 9); T(g, O[0], O[1] - 20, 'O', { c: C1, sz: 25 }); }
        }
        T(g, a[0] - 16, a[1] - 20, 'A', { sz: 25 }); if (!ct || spin < 2) T(g, D[0] + 16, D[1] - 20, 'D', { sz: 25 }); T(g, B[0] - (ct ? 22 : 48), B[1] + 14, 'B', { sz: 25 }); T(g, C[0] + (ct ? 22 : 48), C[1] + 14, 'C', { sz: 25 });
        hB.pos(B); hB.show(view !== 'cut');
        const x = Math.round(90 - th), oa = n1(dist(a, C) / 2 / K) + ' m', ob = n1(dist(B, D) / 2 / K) + ' m'; M.clear(read);
        const flat = rr('바닥판이 기울어진 각도', n1(Math.abs(tilt)) + '°', bad ? '' : 'same'); let t;
        if (bad) { read.append(rr('왼쪽 팔 AB', n1(L) + ' m'), rr('오른쪽 팔 DC', n1(L - 1) + ' m'), flat); t = '대변의 길이가 다르면 평행사변형이 아니에요. 그네를 흔들면 바닥판이 이리저리 기울어요.'; }
        else if (view === 'side') { read.append(h('div', { class: 'g6-two' }, rr('AB', n1(L) + ' m', 'same'), rr('DC', n1(L) + ' m', 'same'), rr('AD', n1(w) + ' m', 'same'), rr('BC', n1(w) + ' m', 'same')), flat); t = '흔들려도 <b>두 쌍의 대변의 길이가 각각 같아요</b>. 마주 보는 변이 늘 평행해서 바닥판도 평평해요.'; }
        else if (view === 'ang') { read.append(h('div', { class: 'g6-two' }, rr('∠A', x + '°', 'same'), rr('∠C', x + '°', 'same'), rr('∠B', (180 - x) + '°', 'same'), rr('∠D', (180 - x) + '°', 'same')), rr('∠A + ∠B', '180°')); t = '각의 크기는 계속 변하지만 <b>대각의 크기는 언제나 같아요</b>. 이웃하는 두 각을 더하면 얼마일까요?'; }
        else if (view === 'diag') { read.append(h('div', { class: 'g6-two' }, rr('OA', oa, 'same'), rr('OC', oa, 'same'), rr('OB', ob, 'same'), rr('OD', ob, 'same'))); t = '두 대각선의 길이는 서로 달라도, 만나는 점 O가 <b>각 대각선의 한가운데</b>예요. 두 대각선은 서로를 이등분해요.'; }
        else { read.append(rr('주황 조각', '△ABC'), rr('파란 조각', '△CDA')); t = spin > 178 ? '<b>△ABC ≡ △CDA</b>예요. 그래서 AB = CD, BC = DA이고 ∠B = ∠D예요. 엇각을 이용하면 ASA 합동으로 증명할 수 있어요.' : '대각선 AC를 따라 자른 두 조각이에요. 파란 조각을 O를 중심으로 반 바퀴 돌리면 어떻게 될까요?'; }
        M.clear(msg).append(h('div', { class: bad ? 'infobox' : 'g6-find', html: t }));
      }
      lay(el, [h('div', { class: 'ctrls', style: { margin: 0 } }, seg), h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls', style: { margin: 0 } }, slT.el)], [extra, slW.el, slL.el, read, msg]);
      ui(); draw(); return () => { stopSwing(); stop(); };
    },
  });

  /* ========== 6. 평행사변형이 되는 조건 판정단 ========== */
  const para = (B, w, L, a) => { const A = add(B, [L * Math.cos(M.rad(a)), -L * Math.sin(M.rad(a))]); return [A, B, add(B, [w, 0]), add(A, [w, 0])]; };
  const cross4 = (oa, ob, oc, od, ph) => { const O = [310, 190], u = [Math.cos(M.rad(ph / 2)), Math.sin(M.rad(ph / 2))]; return [[O[0] - oa * u[0], O[1] - oa * u[1]], [O[0] - ob * u[0], O[1] + ob * u[1]], [O[0] + oc * u[0], O[1] + oc * u[1]], [O[0] + od * u[0], O[1] - od * u[1]]]; };
  const mk = {
    par1: (g, p) => { arrows(g, p[0], p[1], 1, C2, .36); arrows(g, p[3], p[2], 1, C2, .36); }, par2: (g, p) => { arrows(g, p[0], p[3], 2, C4, .36); arrows(g, p[1], p[2], 2, C4, .36); },
    eq1: (g, p) => { ticks(g, p[0], p[1], 1, C1, .62); ticks(g, p[3], p[2], 1, C1, .62); }, eq2: (g, p) => { ticks(g, p[0], p[3], 2, C5, .62); ticks(g, p[1], p[2], 2, C5, .62); },
    ang: (g, p, i, c, r) => sector(g, p[i], p[(i + 3) % 4], p[(i + 1) % 4], r || 40, c),
    diag: (g, p) => { line(g, p[0], p[2], '#6d7f99', 4); line(g, p[1], p[3], '#6d7f99', 4); },
  };
  const JQ = [
    { q: '두 쌍의 대변이 각각 평행해요.<br>AB ∥ DC, AD ∥ BC', ok: 1, f: (t) => para([150 + 40 * t, 320], 260 + 70 * t, 200 + 30 * t, 55 + 65 * t), m: (g, p) => { mk.par1(g, p); mk.par2(g, p); }, why: '평행사변형의 뜻 그대로예요.' },
    { q: '두 쌍의 대변의 길이가 각각 같아요.<br>AB = DC, AD = BC', ok: 1, f: (t) => para([120 + 90 * t, 330], 300, 215, 45 + 75 * t), m: (g, p) => { mk.eq1(g, p); mk.eq2(g, p); }, why: '대각선을 그으면 세 변의 길이가 같은 두 삼각형(SSS 합동)이 생겨요. 엇각이 같으니 두 쌍의 대변이 평행해요.' },
    { q: '두 쌍의 대각의 크기가 각각 같아요.<br>∠A = ∠C, ∠B = ∠D', ok: 1, f: (t) => para([120 + 50 * t, 325], 330 - 110 * t, 130 + 130 * t, 64), m: (g, p) => { mk.ang(g, p, 0, C1); mk.ang(g, p, 2, C1); mk.ang(g, p, 1, C2); mk.ang(g, p, 3, C2); }, why: '네 각의 합이 360°이므로 이웃하는 두 각의 합이 180°가 되고, 동위각이 같아져서 대변이 평행해요.' },
    { q: '두 대각선이 서로를 이등분해요.<br>OA = OC, OB = OD', ok: 1, f: (t) => cross4(130, 185, 130, 185, 42 + 80 * t), m: (g, p) => { mk.diag(g, p); const O = mid(p[0], p[2]); ticks(g, p[0], O, 1, C1); ticks(g, O, p[2], 1, C1); ticks(g, p[1], O, 2, C2); ticks(g, O, p[3], 2, C2); }, why: 'O를 사이에 두고 마주 보는 삼각형끼리 SAS 합동이에요. 엇각이 같아서 대변이 평행해요.' },
    { q: '한 쌍의 대변이 평행하고, 그 길이가 같아요.<br>AB ∥ DC, AB = DC', ok: 1, f: (t) => { const B = [170, 285 + 40 * t], A = [215, 105 + 40 * t], v = [275, 45 - 90 * t]; return [A, B, add(B, v), add(A, v)]; }, m: (g, p) => { mk.par1(g, p); mk.eq1(g, p); }, why: '평행한 바로 그 한 쌍의 길이가 같으면 충분해요. 대각선을 그으면 SAS 합동인 두 삼각형이 생겨요.' },
    { q: '한 쌍의 대변은 평행하고, 다른 한 쌍의 대변은 길이가 같아요.<br>AD ∥ BC, AB = DC', ok: 0, f: (t) => { const L = 215, k = t < .5 ? 70 * (1 - 2 * t) : 70 * (2 * t - 1), H = Math.sqrt(L * L - k * k), w = 330, B = [135, 320], C = [B[0] + w, 320]; return [[B[0] + k, 320 - H], B, C, [t < .5 ? C[0] + k : C[0] - k, 320 - H]]; }, m: (g, p) => { mk.par2(g, p); mk.eq1(g, p); }, why: '평행한 쌍과 길이가 같은 쌍이 서로 달라요. 조건을 지키면서 양옆이 안쪽으로 기운 사다리꼴도 만들 수 있어요.' },
    { q: '이웃하는 두 변의 길이가 각각 같아요.<br>AB = BC, CD = DA', ok: 0, f: (t) => [[290, 80], [150, 195], [290, 310], [430 + 130 * t, 195]], m: (g, p) => { ticks(g, p[0], p[1], 1, C1); ticks(g, p[1], p[2], 1, C1); ticks(g, p[2], p[3], 2, C5); ticks(g, p[3], p[0], 2, C5); }, why: '길이가 같은 변이 마주 보지 않고 붙어 있어요. 연처럼 생긴 사각형이 될 수 있어요.' },
    { q: '두 대각선의 교점 O에서<br>OA = OB, OC = OD', ok: 0, f: (t) => cross4(150 - 45 * t, 150 - 45 * t, 150 + 60 * t, 150 + 60 * t, 74), m: (g, p) => { mk.diag(g, p); const O = [310, 190]; ticks(g, p[0], O, 1, C1); ticks(g, p[1], O, 1, C1); ticks(g, O, p[2], 2, C2); ticks(g, O, p[3], 2, C2); }, why: '한 대각선 안에서 반씩 나뉜 것이 아니에요. OA = OC, OB = OD여야 서로를 이등분해요.' },
    { q: '이웃하는 두 각의 크기가 각각 같아요.<br>∠A = ∠B, ∠C = ∠D', ok: 0, f: (t) => [[150, 60], [150, 320], [450, 320 - 65 * t], [450, 60 + 65 * t]], m: (g, p) => { mk.ang(g, p, 0, C1); mk.ang(g, p, 1, C1); mk.ang(g, p, 2, C2); mk.ang(g, p, 3, C2); }, why: '마주 보는 각이 아니라 이웃하는 각이 같아요. 한 쌍의 대변만 평행한 사다리꼴이 될 수 있어요.' },
    { q: '두 대각선의 길이가 같아요.<br>AC = BD', ok: 0, f: (t) => cross4(180 - 80 * t, 180 + 35 * t, 180 + 80 * t, 180 - 35 * t, 66), m: (g, p) => { mk.diag(g, p); ticks(g, p[0], p[2], 1, C1, .3); ticks(g, p[1], p[3], 1, C1, .3); }, why: '길이만 같고 서로를 이등분하지 않으면 여러 가지 모양이 나와요.' },
    { q: '이웃하는 두 각의 크기의 합이 모두 180°예요.<br>∠A + ∠B = 180°, ∠B + ∠C = 180°', ok: 1, f: (t) => para([130 + 70 * t, 325], 320 - 60 * t, 220, 58 + 55 * t), m: (g, p) => { mk.ang(g, p, 0, C1); mk.ang(g, p, 1, C2); mk.ang(g, p, 2, C1); }, why: '∠A + ∠B = 180°이면 AD ∥ BC이고, ∠B + ∠C = 180°이면 AB ∥ DC예요. 두 쌍의 대변이 모두 평행해요.' },
    { q: '한 쌍의 대변이 평행하고,<br>∠A + ∠B = 180°예요. (AD ∥ BC)', ok: 0, f: (t) => { const B = [120, 320], A = [190, 110]; return [A, B, [450, 320], [520 - 180 * t, 110]]; }, m: (g, p) => { mk.par2(g, p); mk.ang(g, p, 0, C1); mk.ang(g, p, 1, C2); }, why: 'AD ∥ BC이면 ∠A + ∠B = 180°는 저절로 성립해요. 조건을 하나만 준 것과 같아서 사다리꼴도 될 수 있어요.' },
  ];
  const isPara = (p) => dist(mid(p[0], p[2]), mid(p[1], p[3])) < 3;
  M.reg('g2u6a6', {
    unit: U, sec: 5, order: 1, page: 175, kind: 'game', title: '평행사변형 판정단: 꼭 그렇게 될까?',
    scene: { icon: '⚖', tag: '조립 가구 검사실', html: '빨대로 만든 사각형이 검사대에 올라왔어요. 만든 친구는 <b>지킨 조건만</b> 알려 줘요. 조건을 지키면서 모양을 이리저리 바꿔 보고, 이것이 <b>언제나 평행사변형인지</b> 판정해요.', q: '지금 평행사변형처럼 보인다고 해서 언제나 평행사변형이라고 말할 수 있을까?' },
    concept: '<p>다음 중 어느 하나를 만족시키는 사각형은 평행사변형이에요.</p><ol><li>두 쌍의 대변이 각각 평행하다.</li><li>두 쌍의 대변의 길이가 각각 같다.</li><li>두 쌍의 대각의 크기가 각각 같다.</li><li>두 대각선이 서로를 이등분한다.</li><li>한 쌍의 대변이 평행하고, 그 길이가 같다.</li></ol><p>아니라고 말할 때는 조건은 지키지만 평행사변형이 아닌 예를 <b>하나만</b> 찾으면 돼요.</p>',
    notes: { ask: ['조건은 지켰는데 평행사변형이 아닌 모양을 하나라도 만들 수 있나요?', '한 쌍의 대변이 평행할 때 어느 변의 길이가 같아야 하나요?'], err: ['평행한 한 쌍과 길이가 같은 다른 한 쌍을 섞어서 평행사변형이라고 판정 (등변인 사다리꼴도 가능)', '그림 하나만 보고 언제나 그렇다고 판단'], min: 12 },
    mount(el) {
      let list = [], i = 0, t = 0, ans = null, ok = 0, seenNo = false, stop = () => {}, end = false;
      const svg = M.svg(620, 412), id = nid(), df = s('defs'); df.append(grad(id, [[0, '#eef4f4'], [1, '#cfdcdc']])); svg.append(df, AR.desk('craft', { w: 620, h: 412, mat: '#fbf3e0', pad: 16, k: .7, kit: ['', 'scraps', 'pencil', ''] })); for (let k = 1; k < 12; k++) svg.append(s('line', { x1: k * 52, y1: 16, x2: k * 52, y2: 396, stroke: '#c4a873', 'stroke-opacity': .28 })); for (let k = 1; k < 9; k++) svg.append(s('line', { x1: 16, y1: k * 48, x2: 604, y2: k * 48, stroke: '#c4a873', 'stroke-opacity': .28 }));
      const g = s('g'); svg.append(g);
      const cond = h('div', { class: 'g6-cond' }), stat = h('div', { class: 'gstat' }), fb = h('div'), btns = h('div', { class: 'ctrls', style: { margin: 0 } }), sl = M.slider({ label: '조건을 지키며 모양 바꾸기', min: 0, max: 100, value: 0, fmt: () => '', onInput: (v) => { stop(); t = v / 100; draw(); } });
      function start() { const y = M.shuffle(JQ.filter((x) => x.ok)).slice(0, 4), n = M.shuffle(JQ.filter((x) => !x.ok)).slice(0, 4); list = M.shuffle(y.concat(n)); i = 0; ok = 0; end = false; load(); }
      function load() { stop(); ans = null; t = 0; sl.set(0); draw(); ui(); }
      function judge(v) { if (ans != null) return; ans = v; const c = list[i], good = v === !!c.ok; if (good) ok++; M.cheer(good ? '판정 성공!' : '다시 살펴봐요', good ? 'good' : 'bad'); if (good) winAt(svg, 310, 206, 180); ui(); const from = t, to = c.ok ? (t > .5 ? .1 : .95) : 1; stop = tween(1300, (k) => { t = from + (to - from) * k; sl.set(Math.round(t * 100)); draw(); }); draw(); }
      function ui() {
        const c = list[i]; stat.innerHTML = end ? '' : '<span>' + (i + 1) + ' / ' + list.length + '</span><span>맞힌 판정 <b>' + ok + '</b></span>'; M.clear(btns); M.clear(fb);
        if (end) { cond.innerHTML = '판정 끝! ' + list.length + '개 중 <b>' + ok + '</b>개를 맞혔어요.'; btns.append(M.btn('새 문제로 다시 하기', start, 'primary')); return; }
        cond.innerHTML = c.q;
        if (ans == null) { btns.append(M.btn('언제나 평행사변형', () => judge(true), 'primary g6-j'), M.btn('아닐 수도 있어요', () => judge(false), 'primary g6-j')); fb.append(h('div', { class: 'infobox' }, '아래 막대를 끝까지 움직여 본 다음 판정하세요.')); }
        else { fb.append(h('div', { class: 'g6-find', html: '<b>' + (c.ok ? '언제나 평행사변형이에요.' : '아닐 수도 있어요.') + '</b> ' + c.why })); btns.append(M.btn(i < list.length - 1 ? '다음 사각형 ▶' : '결과 보기', () => { if (i < list.length - 1) { i++; load(); } else { end = true; stop(); ui(); } }, 'primary')); }
      }
      function draw() {
        M.clear(g); const c = list[i], p = c.f(t), cc = cen(p), z = isPara(p); if (ans != null) poly(g, p, { fill: z ? '#7cc79c' : '#ef9c8a', 'fill-opacity': .38 });
        [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([a, b]) => stick(g, p[a], p[b], ['#e9a13b', '#58a6dd', '#e9a13b', '#58a6dd'][a], 14)); c.m(g, p); p.forEach((q) => joint(g, q, '#ddedf8', 10)); p.forEach((q, k) => lab(g, q, cc, 'ABCD'[k], 28, { halo: '#e4eded', sz: 25 }));
        if (/OA/.test(c.q)) T(g, 310, 176, 'O', { sz: 24, halo: '#e4eded' });
        if (ans != null) T(g, 310, 400, z ? '지금은 평행사변형이에요' : '조건은 지켰지만 평행사변형이 아니에요', { sz: 24, c: z ? C3 : C1, halo: '#eef4f4' });
      }
      lay(el, [h('div', { class: 'svgbox' }, svg), sl.el], [stat, cond, btns, fb]);
      start(); return () => stop();
    },
  });

  /* ========== 7. 댓살로 연 만들기 : 여러 가지 사각형 ========== */
  const SHAPES = ['평행사변형', '직사각형', '마름모', '정사각형'], PROP = { 평행사변형: [1, 0, 0], 직사각형: [1, 1, 0], 마름모: [1, 0, 1], 정사각형: [1, 1, 1] };
  M.reg('g2u6a7', {
    unit: U, sec: 6, order: 1, page: 180, kind: 'op', title: '댓살 두 개로 만드는 사각형 가족',
    scene: { icon: '◇', tag: '민속놀이 연 만들기', html: '연은 <b>댓살 두 개를 엇갈려 묶고</b> 끝을 이어 종이를 붙여요. 두 댓살은 연의 대각선이 되지요. 댓살을 묶는 방법만 바꿔도 연 모양이 달라져요.', q: '두 댓살을 어떻게 묶으면 직사각형 연, 마름모 연, 정사각형 연이 될까?' },
    concept: '<ul><li><b>직사각형</b>: 두 대각선의 길이가 같고, 서로를 이등분해요.</li><li><b>마름모</b>: 두 대각선이 서로를 수직이등분해요.</li><li><b>정사각형</b>: 두 대각선의 길이가 같고, 서로를 수직이등분해요. 직사각형이면서 마름모예요.</li><li>평행사변형에서 한 내각이 직각이거나 두 대각선의 길이가 같으면 직사각형, 이웃하는 두 변의 길이가 같거나 두 대각선이 수직이면 마름모가 돼요.</li></ul>',
    notes: { ask: ['두 댓살의 길이가 같기만 하면 직사각형 연이 되나요?', '정사각형을 직사각형이라고 불러도 되나요? 거꾸로는 어떤가요?'], err: ['정사각형은 마름모가 아니라고 생각', '대각선이 수직이면 무조건 마름모라고 판단 (서로를 이등분해야 해요)'], min: 15 },
    mount(el) {
      let mode = 'd', stop = () => {}, on = { bi: true, eq: false, pp: false }, on2 = { p1: true, p2: true, rt: false, eq: false }, ph = 58, ln = 150, cur = null; const got = new Set();
      const svg = M.svg(620, 440), id = nid(), df = s('defs'); df.append(grad(id + 's', [[0, '#6fb7e4'], [1, '#d9f0fb']]), grad(id + 'k', [[0, '#fffaf0'], [1, '#f1dfba']], { x2: 1 })); const kid = AR.PEOPLE.haneul({ h: 92, pose: 'up', look: -.8, face: 'happy' }), kg = s('g', { transform: 'translate(570,428)' }), cord = s('path', { fill: 'none', stroke: '#fff', 'stroke-width': 2.2, opacity: .9 }); kg.append(kid); svg.append(df, AR.scene('field', { w: 620, h: 440, ground: 398, seed: 5, trees: 2, clouds: 3 }), cord, kg);
      const joy = () => { kid.pose('cheer'); setTimeout(() => kid.isConnected && kid.pose('up'), 1200); winAt(svg, 310, 214, 170); };
      const g = s('g'); svg.append(g); const O = [310, 214];
      const name = h('div', { class: 'g6-name' }), fam = h('div', { class: 'g6-fam' }), msg = h('div'), ctl = h('div', { class: 'col', style: { gap: '9px', minWidth: 0 } }), tab = h('div', { class: 'g6-tw' });
      const goal = () => {
        if (mode === 'd') { const { bi, eq, pp } = on; let a, b, c, d; if (bi) { a = c = ln; b = d = eq ? a : 98; } else if (eq) { a = 92; c = 168; b = 152; d = 108; } else { a = 90; c = 172; b = 140; d = 72; } const p = pp ? 90 : ph, r = pp && !(eq && bi) ? 45 : 0; return [a, b, c, d, p, r]; }
        const { p1, p2, rt, eq } = on2; if (!p1) return [[230, 150], [130, 350], [480, 330], [440, 90]]; if (!p2) return [[235, 120], [130, 345], [500, 345], [390, 120]]; if (rt && eq) return [[195, 100], [195, 330], [425, 330], [425, 100]]; if (rt) return [[150, 120], [150, 315], [470, 315], [470, 120]]; if (eq) return [[222, 110], [130, 330], [130 + Math.hypot(92, 220), 330], [222 + Math.hypot(92, 220), 110]]; return [[215, 125], [130, 330], [435, 330], [520, 125]];
      };
      const toPts = (v) => { if (mode !== 'd') return v; const [a, b, c, d, p, r] = v, u = M.rad(p / 2 + r), w = M.rad(p / 2 - r); return [[O[0] - a * Math.cos(u), O[1] - a * Math.sin(u)], [O[0] - b * Math.cos(w), O[1] + b * Math.sin(w)], [O[0] + c * Math.cos(u), O[1] + c * Math.sin(u)], [O[0] + d * Math.cos(w), O[1] - d * Math.sin(w)]]; };
      const what = () => { if (mode === 'd') return !on.bi ? '사각형' : on.eq && on.pp ? '정사각형' : on.eq ? '직사각형' : on.pp ? '마름모' : '평행사변형'; return !on2.p1 ? '사각형' : !on2.p2 ? '사다리꼴' : on2.rt && on2.eq ? '정사각형' : on2.rt ? '직사각형' : on2.eq ? '마름모' : '평행사변형'; };
      const mixv = (a, b, k) => a.map((x, i) => (Array.isArray(x) ? lerp(x, b[i], k) : x + (b[i] - x) * k));
      const lock = () => [[slP, mode === 'd' && on.pp], [slN, !on.bi]].forEach(([x, v]) => { x.input.disabled = v; x.el.style.opacity = v ? .4 : 1; });
      function move() { lock(); const from = cur || goal(), to = goal(); stop(); stop = tween(700, (k) => { cur = mixv(from, to, k); draw(); }, () => { const n = what(); if (SHAPES.includes(n) && !got.has(n)) { got.add(n); joy(); } info(); }); info(); }
      const slP = M.slider({ label: '댓살 사이의 각', min: 44, max: 76, value: ph, fmt: (v) => v + '°', onInput: (v) => { stop(); ph = v; cur = goal(); draw(); } }), slN = M.slider({ label: '댓살 길이', min: 122, max: 178, value: ln, fmt: (v) => n1(v / 5) + ' cm', onInput: (v) => { stop(); ln = v; cur = goal(); draw(); } });
      function draw() {
        M.clear(g); const p = toPts(cur || goal()), cc = cen(p), X = mode === 'd' ? O : null; { const b = X || cc, hd = kid.hand(1), e = [570 + hd.x, 428 + hd.y]; cord.setAttribute('d', 'M' + b + ' Q' + (b[0] + 90) + ',' + (e[1] + 40) + ' ' + e); }
        poly(g, p.map((q) => add(q, [10, 16])), { fill: '#12304a', opacity: .24, filter: 'url(#jm-blur)' });
        [[p[1], -1], [p[2], 1]].forEach(([q, z]) => { for (let k = 0; k < 2; k++) g.append(s('path', { d: 'M' + q + ' q' + (z * (12 + k * 14)) + ',30 ' + (z * (2 + k * 9)) + ',52 t' + (z * 8) + ',38', fill: 'none', stroke: k ? '#e5533f' : '#f2b134', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: .9 })); });
        poly(g, p, { fill: 'url(#' + id + 'k)' }); poly(g, p, { fill: AR.mat.paper('#fdf3dc'), opacity: .55, stroke: '#c79a55', 'stroke-width': 3 }); poly(g, [p[0], p[1], mid(p[0], p[2])], { fill: '#e5533f', opacity: .12 }); poly(g, [p[2], p[3], mid(p[0], p[2])], { fill: '#2a62d4', opacity: .12 });
        if (mode === 'd') { stick(g, p[0], p[2], '#d2a04f', 13); stick(g, p[1], p[3], '#d2a04f', 13); joint(g, X, '#b0452f', 11);
          if (on.bi) { ticks(g, p[0], X, 1, C1); ticks(g, X, p[2], 1, C1); ticks(g, p[1], X, on.eq ? 1 : 2, on.eq ? C1 : C2); ticks(g, X, p[3], on.eq ? 1 : 2, on.eq ? C1 : C2); }
          const R = (q) => n1(dist(q, X) / 10); [0, 1, 2, 3].forEach((k) => { const m = lerp(X, p[k], .78), u = unit(sub(p[k], X)), v = [-u[1], u[0]], sg = v[1] < 0 ? 1 : -1; T(g, m[0] + v[0] * sg * 21, m[1] + v[1] * sg * 21 + 6, R(p[k]), { sz: 18, halo: '#f8ecd2', c: k % 2 ? C2 : C1 }); });
          if (on.pp) right(g, X, p[0], p[3], 22, INK); T(g, X[0], X[1] + 42, 'O', { sz: 22, halo: '#f8ecd2' });
        } else { [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(([a, b]) => stick(g, p[a], p[b], '#d2a04f', 11, false)); if (on2.p1) mk.par2(g, p); if (on2.p2) mk.par1(g, p); if (on2.eq && on2.p2) { [[0, 1], [1, 2], [3, 2], [0, 3]].forEach(([a, b]) => ticks(g, p[a], p[b], 1, C1, .66)); } if (on2.rt && on2.p2) { right(g, p[1], p[0], p[2], 24, C1); [0, 2, 3].forEach((k) => right(g, p[k], p[(k + 1) % 4], p[(k + 3) % 4], 17, SUB)); } p.forEach((q) => joint(g, q, '#b0452f', 9)); }
        p.forEach((q, k) => lab(g, q, cc, 'ABCD'[k], 25, { halo: '#e4f3fb', sz: 24 }));
      }
      function info() {
        const n = what(); name.textContent = n === '사각형' && mode === 'd' ? '이름을 정할 수 없는 사각형' : n;
        const lv = { 사각형: 0, 사다리꼴: 1, 평행사변형: 2, 직사각형: 3, 마름모: 3, 정사각형: 4 }[n], cl = (x, l) => (x === n ? 'me' : (l < lv && !(l === 3 && lv === 3)) ? 'in' : ''); const ar = () => h('em', null, '▶');
        M.clear(fam).append(h('span', { class: cl('사각형', 0) }, '사각형'), ar(), h('span', { class: cl('사다리꼴', 1) }, '사다리꼴'), ar(), h('span', { class: cl('평행사변형', 2) }, '평행사변형'), ar(), h('div', null, h('span', { class: cl('직사각형', 3) }, '직사각형'), h('span', { class: cl('마름모', 3) }, '마름모')), ar(), h('span', { class: cl('정사각형', 4) }, '정사각형'));
        let t; if (mode === 'd') { if (!on.bi) t = '두 댓살이 <b>서로를 이등분하지 않으면</b> ' + (on.eq || on.pp ? (on.eq && on.pp ? '길이가 같고 수직이어도' : on.eq ? '길이가 같아도' : '수직이어도') + ' 평행사변형이라고 할 수 없어요.' : '평행사변형이 되지 않아요. 가운데를 맞춰 묶어 보세요.'); else t = { 평행사변형: '가운데끼리 묶으면 평행사변형이에요. 여기에 조건을 하나 더해 보세요.', 직사각형: '서로를 이등분하고 <b>길이도 같으니</b> 직사각형이에요. 네 각이 모두 직각이에요.', 마름모: '서로를 이등분하면서 <b>수직</b>이니 마름모예요. 네 변의 길이가 모두 같아요.', 정사각형: '세 조건을 모두 만족해요. 정사각형은 <b>직사각형이면서 마름모</b>예요.' }[n]; }
        else t = { 사각형: '평행한 변이 아직 없어요.', 사다리꼴: '한 쌍의 대변이 평행하니 사다리꼴이에요. 다른 한 쌍도 평행하게 해 보세요.', 평행사변형: '두 쌍의 대변이 모두 평행해요. 이제 각이나 변의 조건을 더해 보세요.', 직사각형: '한 내각만 직각으로 만들었는데 <b>네 각이 모두 직각</b>이 됐어요. 왜 그럴까요?', 마름모: '이웃하는 두 변만 같게 했는데 <b>네 변이 모두 같아졌어요</b>. 왜 그럴까요?', 정사각형: '직사각형이면서 마름모인 사각형, 바로 정사각형이에요.' }[n];
        M.clear(msg).append(h('div', { class: SHAPES.includes(n) ? 'g6-find' : 'infobox', html: t }));
        M.clear(tab).append(h('table', { class: 'tbl' }, h('tr', null, h('th', null, '두 대각선이'), SHAPES.map((x) => h('th', null, x))), ['서로를 이등분', '길이가 같다', '서로 수직'].map((q, r) => h('tr', null, h('th', null, q), SHAPES.map((x) => h('td', { class: got.has(x) ? (PROP[x][r] ? 'g6-ok' : '') : '' }, got.has(x) ? (PROP[x][r] ? '○' : '×') : '?'))))));
      }
      function ctrl() {
        M.clear(ctl); if (mode === 'd') { ctl.append(h('div', { class: 'g6-cards' }, toggle('서로를 이등분', on.bi, (v) => { on.bi = v; move(); }), toggle('길이가 같다', on.eq, (v) => { on.eq = v; move(); }), toggle('서로 수직', on.pp, (v) => { on.pp = v; move(); })), slP.el, slN.el); return; }
        const b1 = toggle('한 쌍의 대변이 평행', on2.p1, (v) => { on2.p1 = v; if (!v) on2.p2 = on2.rt = on2.eq = false; ctrl(); move(); }), b2 = toggle('다른 한 쌍도 평행', on2.p2, (v) => { on2.p2 = v; if (!v) on2.rt = on2.eq = false; ctrl(); move(); }), b3 = toggle('한 내각이 직각', on2.rt, (v) => { on2.rt = v; move(); }), b4 = toggle('이웃하는 두 변의 길이가 같다', on2.eq, (v) => { on2.eq = v; move(); });
        b2.disabled = !on2.p1; b3.disabled = b4.disabled = !on2.p2; ctl.append(h('div', { class: 'g6-cards' }, b1, b2, b3, b4));
      }
      const seg = M.seg([{ label: '대각선(댓살)으로 만들기', value: 'd' }, { label: '변과 각으로 만들기', value: 's' }], 'd', (v) => { stop(); mode = v; cur = goal(); ctrl(); draw(); if (SHAPES.includes(what())) got.add(what()); info(); });
      lay(el, [h('div', { class: 'ctrls', style: { margin: 0 } }, seg), h('div', { class: 'svgbox' }, svg), fam], [h('div', { class: 'ptitle', style: { margin: 0 } }, '조건 카드를 켜고 꺼 보세요'), ctl, name, msg, tab]);
      cur = goal(); got.add('평행사변형'); ctrl(); draw(); info(); return () => stop();
    },
  });

  /* ========== 8. 증명 카드 맞추기 ========== */
  const PF = [
    { t: '두 밑각', goal: 'AB = AC인 △ABC에서 ∠A의 이등분선이 변 BC와 만나는 점을 D라 하면 ∠B = ∠C이다.', pts: { A: [250, 60], B: [110, 330], C: [390, 330], D: [250, 330] }, base: (g, p) => { AR.sheet(g, [p.A, p.B, p.C], '#ffd98f', { edge: INK, sw: 4.5 }); line(g, p.A, p.D, INK, 4); },
      c: [[0, 'AB = AC <small>(이등변삼각형)</small>', (g, p) => { ticks(g, p.A, p.B, 1, C1); ticks(g, p.A, p.C, 1, C1); }], [0, '∠BAD = ∠CAD <small>(이등분선)</small>', (g, p) => { sector(g, p.A, p.B, p.D, 62, C2); sector(g, p.A, p.D, p.C, 62, C2); }], [0, 'AD는 공통', (g, p) => line(g, p.A, p.D, C3, 8)], [1, '△ABD ≡ △ACD <small>(SAS 합동)</small>', (g, p) => { poly(g, [p.A, p.B, p.D], { fill: AR.mat.paper('#f39a3c'), opacity: .55 }); poly(g, [p.A, p.C, p.D], { fill: AR.mat.paper('#7cc48a'), opacity: .6 }); }], [2, '따라서 ∠B = ∠C', (g, p) => { sector(g, p.B, p.A, p.C, 50, C4); sector(g, p.C, p.A, p.B, 50, C4); }]],
      x: ['∠B = ∠C이므로', '아직 밝히지 않은 결론이에요. 증명하려는 것을 까닭으로 쓸 수 없어요.'] },
    { t: '각의 이등분선', goal: '∠AOB의 이등분선 위의 점 P에서 두 변 OA, OB에 내린 수선의 발을 각각 C, D라 하면 PC = PD이다.', pts: (() => { const O = [70, 215], P0 = [330, 215], d = (k) => [Math.cos(M.rad(k)), Math.sin(M.rad(k))]; return { O, P: P0, A: add(O, mul(d(-31), 322)), B: add(O, mul(d(31), 322)), C: add(O, mul(d(-31), 260 * Math.cos(M.rad(31)))), D: add(O, mul(d(31), 260 * Math.cos(M.rad(31)))) }; })(), base: (g, p) => { AR.sheet(g, [p.O, p.C, p.P, p.D], '#ffd98f', { sw: 0 }); [[p.O, p.A], [p.O, p.B], [p.O, p.P], [p.P, p.C], [p.P, p.D]].forEach(([a, b]) => line(g, a, b, INK, 4)); },
      c: [[0, '∠PCO = ∠PDO = 90°', (g, p) => { right(g, p.C, p.O, p.P, 19, C1); right(g, p.D, p.O, p.P, 19, C1); }], [0, 'OP는 공통 <small>(빗변)</small>', (g, p) => line(g, p.O, p.P, C3, 8)], [0, '∠POC = ∠POD <small>(이등분선)</small>', (g, p) => { sector(g, p.O, p.C, p.P, 72, C2); sector(g, p.O, p.P, p.D, 72, C2); }], [1, '△POC ≡ △POD <small>(RHA 합동)</small>', (g, p) => { poly(g, [p.O, p.C, p.P], { fill: AR.mat.paper('#f39a3c'), opacity: .55 }); poly(g, [p.O, p.D, p.P], { fill: AR.mat.paper('#7cc48a'), opacity: .6 }); }], [2, '따라서 PC = PD', (g, p) => { ticks(g, p.P, p.C, 1, C4); ticks(g, p.P, p.D, 1, C4); }]],
      x: ['OC = OD이므로', '주어진 조건이 아니에요. OC = OD는 합동을 밝힌 뒤에야 알 수 있어요.'] },
    { t: '평행사변형의 대변', goal: '평행사변형 ABCD에서 대각선 AC를 그으면 AB = CD, BC = DA이다.', pts: { A: [150, 100], B: [70, 320], C: [350, 320], D: [430, 100] }, base: (g, p) => { AR.sheet(g, [p.A, p.B, p.C, p.D], '#ffd98f', { edge: INK, sw: 4.5 }); line(g, p.A, p.C, INK, 4); },
      c: [[0, '∠BAC = ∠DCA <small>(AB ∥ DC, 엇각)</small>', (g, p) => { sector(g, p.A, p.B, p.C, 50, C1); sector(g, p.C, p.D, p.A, 50, C1); }], [0, '∠BCA = ∠DAC <small>(AD ∥ BC, 엇각)</small>', (g, p) => { sector(g, p.C, p.B, p.A, 62, C2); sector(g, p.A, p.D, p.C, 62, C2); }], [0, 'AC는 공통', (g, p) => line(g, p.A, p.C, C3, 8)], [1, '△ABC ≡ △CDA <small>(ASA 합동)</small>', (g, p) => { poly(g, [p.A, p.B, p.C], { fill: AR.mat.paper('#f39a3c'), opacity: .55 }); poly(g, [p.C, p.D, p.A], { fill: AR.mat.paper('#7cc48a'), opacity: .6 }); }], [2, '따라서 AB = CD, BC = DA', (g, p) => { ticks(g, p.A, p.B, 1, C4); ticks(g, p.D, p.C, 1, C4); ticks(g, p.A, p.D, 2, C4); ticks(g, p.B, p.C, 2, C4); }]],
      x: ['대변의 길이가 같으므로', '아직 밝히지 않은 결론이에요. 지금 쓸 수 있는 것은 두 쌍의 대변이 평행하다는 것뿐이에요.'] },
    { t: '직사각형의 대각선', goal: '직사각형 ABCD에서 두 대각선 AC와 DB의 길이는 같다.', pts: { A: [90, 110], B: [90, 320], C: [410, 320], D: [410, 110] }, base: (g, p) => { AR.sheet(g, [p.A, p.B, p.C, p.D], '#ffd98f', { edge: INK, sw: 4.5 }); line(g, p.A, p.C, INK, 4); line(g, p.B, p.D, INK, 4); },
      c: [[0, 'AB = DC <small>(대변의 길이)</small>', (g, p) => { ticks(g, p.A, p.B, 1, C1); ticks(g, p.D, p.C, 1, C1); }], [0, '∠ABC = ∠DCB = 90°', (g, p) => { right(g, p.B, p.A, p.C, 24, C2); right(g, p.C, p.D, p.B, 24, C2); }], [0, 'BC는 공통', (g, p) => line(g, p.B, p.C, C3, 8)], [1, '△ABC ≡ △DCB <small>(SAS 합동)</small>', (g, p) => { poly(g, [p.A, p.B, p.C], { fill: AR.mat.paper('#f39a3c'), opacity: .55 }); poly(g, [p.D, p.C, p.B], { fill: AR.mat.paper('#7cc48a'), opacity: .6 }); }], [2, '따라서 AC = DB', (g, p) => { line(g, p.A, p.C, C4, 7); line(g, p.D, p.B, C4, 7); }]],
      x: ['AC와 DB가 서로 수직이므로', '직사각형에서 언제나 성립하는 성질이 아니에요. 두 대각선이 수직인 것은 마름모예요.'] },
  ];
  M.reg('g2u6a8', {
    unit: U, sec: 4, order: 2, page: 172, kind: 'game', title: '증명 카드 맞추기: 까닭을 먼저 대요',
    scene: { icon: '✎', tag: '모의 재판 변론 준비', html: '재판에서는 증거 없이 결론부터 말하면 판사님이 받아 주지 않아요. 수학의 증명도 마찬가지예요. <b>이미 아는 것만 까닭으로</b> 써서 결론까지 한 줄씩 이어 봐요.', q: '카드 한 장은 쓰면 안 되는 카드예요. 어떤 카드이고, 왜 쓰면 안 될까?' },
    concept: '<ul><li>이미 알고 있는 뜻이나 성질을 이용하여 어떤 내용이 참임을 밝히는 것을 <b>증명</b>이라고 해요.</li><li>길이나 각의 크기가 같다는 것은 <b>합동인 두 삼각형</b>을 찾아 밝히는 경우가 많아요.</li><li>합동에 필요한 세 가지 까닭은 순서를 바꿔 써도 되지만, 합동과 결론은 그다음에 와야 해요.</li></ul>',
    notes: { ask: ['처음 세 카드의 순서를 바꿔도 되는 까닭은 무엇인가요?', '합동 조건 이름은 어떤 세 카드를 보고 정했나요?'], err: ['증명하려는 결론을 까닭으로 먼저 씀', '합동인 삼각형을 쓸 때 대응하는 꼭짓점의 순서를 맞추지 않음'], min: 10 },
    mount(el) {
      let k = 0, put = [], miss = 0, order = [], note = '', shown = 0;
      const svg = M.svg(464, 378), g = s('g'); svg.setAttribute('viewBox', '18 14 464 378'); svg.append(AR.desk('craft', { x: 18, y: 14, w: 464, h: 378, mat: '#fffaf0', pad: 14, k: .62, kit: ['', 'scraps', '', 'pencil'], op: .5 }), g);
        /* 카드가 손에서 증명판으로 날아가 착 붙는다 */
        const fly = (r0) => { const t = proof.children[put.length - 1]; if (!r0 || !t || AR.quiet() || !t.animate) return; const r = t.getBoundingClientRect(), dx = r0.left - r.left, dy = r0.top - r.top; const st = proof.closest('.stage'); t.style.zIndex = 5; if (st) st.style.overflowX = 'hidden'; t.animate([{ transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(1)`, boxShadow: '0 4px 6px rgba(13,30,53,.2)' }, { transform: `translate(${dx * .5}px,${dy * .5 - 26}px) rotate(-3deg) scale(1.05)`, boxShadow: '6px 20px 22px rgba(13,30,53,.28)', offset: .42 }, { transform: 'translate(0,-5px) rotate(-1deg) scale(1.03)', boxShadow: '4px 12px 14px rgba(13,30,53,.26)', offset: .72, easing: 'ease-in' }, { transform: 'translate(0,2px) scale(.985)', boxShadow: '0 1px 1px rgba(13,30,53,.3)', offset: .85 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }).finished.then(() => { t.style.zIndex = ''; if (st) st.style.overflowX = ''; }, () => { if (st) st.style.overflowX = ''; }); };
        const shake = (j) => { const t = hand.querySelector('[data-j="' + j + '"]'); t && !AR.quiet() && t.animate([{ transform: 'none' }, { transform: 'translateX(-8px) rotate(-1deg)' }, { transform: 'translateX(7px) rotate(1deg)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 360 }); };
      const goal = h('div', { class: 'g6-cond', style: { fontSize: '1.18rem' } }), hand = h('div', { class: 'g6-hand g6-big' }), proof = h('div', { class: 'g6-proof g6-big' }), nt = h('div', { class: 'g6-note' });
      const load = (i) => { k = i; put = []; miss = 0; note = '첫 번째 까닭이 될 카드를 골라 보세요.'; order = M.shuffle([0, 1, 2, 3, 4, 5]); draw(); };
      function play(j) {
        const p = PF[k], r0 = hand.querySelector('[data-j="' + j + '"]')?.getBoundingClientRect(); if (j === 5) { miss++; note = p.x[1]; M.cheer('쓸 수 없는 카드예요', 'bad'); draw(); return shake(j); }
        const need = Math.min(...p.c.map((c, q) => (put.includes(q) ? 9 : c[0])));
        if (p.c[j][0] !== need) { miss++; note = p.c[j][0] === 1 ? '합동이라고 말하려면 까닭 세 가지가 먼저 모두 있어야 해요.' : '결론은 합동을 밝힌 다음에 쓸 수 있어요.'; M.cheer('아직 일러요', 'bad'); draw(); return shake(j); }
        put.push(j); note = put.length === 5 ? '' : put.length === 3 ? '까닭 세 가지가 모였어요. 이제 무엇을 말할 수 있을까요?' : put.length === 4 ? '합동이면 대응하는 변의 길이와 각의 크기가 같아요.' : '좋아요. 또 어떤 까닭이 필요할까요?'; if (put.length === 5) M.cheer('증명 완성!'); draw(); fly(r0); if (put.length === 5) winAt(svg, 250, 210, 170);
      }
      function draw() {
        const p = PF[k], P0 = p.pts, cc = cen(Object.values(P0)); goal.innerHTML = '<small style="color:#a5742a">밝힐 것</small><br>' + p.goal; M.clear(g); p.base(g, P0); put.slice().sort((a, b) => (p.c[b][0] === 1) - (p.c[a][0] === 1)).forEach((j) => { const q = s('g'); g.append(q); p.c[j][2](q, P0); if (j === put[put.length - 1] && q.animate && !AR.quiet() && shown !== put.length) q.animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], { duration: 800, easing: 'ease-out' }); }); shown = put.length; Object.entries(P0).forEach(([n, q]) => { if (k === 0 && n === 'D') T(g, q[0], q[1] + 34, n, { sz: 31 }); else if (k === 1 && n === 'P') T(g, q[0] + 26, q[1] + 8, n, { sz: 31 }); else if (k === 1 && n === 'C') T(g, q[0] - 8, q[1] - 14, n, { sz: 31 }); else if (k === 1 && n === 'D') T(g, q[0] - 8, q[1] + 34, n, { sz: 31 }); else if (k === 1 && n !== 'O') T(g, q[0] + 18, q[1] + 8, n, { sz: 31 }); else lab(g, q, cc, n, 26, { sz: 31 }); });
        M.clear(proof); put.forEach((j, i) => proof.append(h('div', { class: 'g6-pl' + (i === 4 ? ' last' : '') }, h('i', null, String(i + 1)), h('span', { html: p.c[j][1] })))); for (let i = put.length; i < 5; i++) proof.append(h('div', { class: 'g6-slot' + (i === put.length ? ' now' : '') }, h('i', null, String(i + 1)), h('span', null, i === put.length ? '다음 카드 자리' : '')));
        M.clear(hand); if (put.length === 5) hand.append(h('div', { class: 'g6-find', html: '<b>증명 완성!</b> ' + (miss ? '잘못 낸 카드는 ' + miss + '장이었어요. ' : '한 번도 틀리지 않았어요. ') + '쓰지 않은 카드 <b>"' + p.x[0] + '"</b>: ' + p.x[1] }), h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('다시 맞추기', () => load(k)), M.btn('다음 증명 ▶', () => { load((k + 1) % PF.length); tabs(); }, 'primary'))); else order.filter((j) => !put.includes(j)).forEach((j) => hand.append(h('button', { class: 'g6-card', 'data-j': j, html: j === 5 ? p.x[0] : p.c[j][1], onclick: () => play(j) })));
        nt.textContent = note;
      }
      const tb = h('div', { class: 'ptabs' }), tabs = () => { M.clear(tb); PF.forEach((p, i) => tb.append(h('button', { class: 'ptab' + (i === k ? ' on' : ''), onclick: () => { load(i); tabs(); } }, p.t))); };
      el.append(tb, goal); const w = h('div'); w.style.marginTop = '12px'; el.append(w);
      lay(w, [h('div', { class: 'g6-duo' }, h('div', { class: 'svgbox', style: { maxWidth: '560px' } }, svg), proof)], [h('div', { class: 'ptitle', style: { margin: 0 } }, '다음에 올 카드를 골라요'), hand, nt]);
      load(0); tabs();
    },
  });

  /* ========== 9. 보스 퀴즈 ========== */
  const fig = (w, hh, f) => { const v = s('svg', { viewBox: '0 0 ' + w + ' ' + hh, style: 'width:min(' + w + 'px,100%);height:auto;display:block;margin:0 auto' }); f(v); return v.outerHTML; };
  const tri = (v, p, c) => { poly(v, p.map((x) => add(x, [5, 7])), { fill: '#122a49', opacity: .18 }); poly(v, p, { fill: M.d3.face(c), stroke: INK, 'stroke-width': 3 }); };
  const names = (v, p, t) => { const c = cen(p); p.forEach((q, i) => lab(v, q, c, t[i], 24)); };
  const OX = (() => { const A = [215, 40], B = [80, 240], C = [340, 240]; return { A, B, C, O: circum(A, B, C) }; })();
  const QZ = [
    { q: '접이식 우산꽂이의 옆면은 AB = AC인 이등변삼각형이에요. ∠A = 48°일 때, ∠B의 크기는?', fig: () => fig(400, 270, (v) => { const p = [[200, 40], [110, 235], [290, 235]]; tri(v, p, '#f4c66a'); ticks(v, p[0], p[1]); ticks(v, p[0], p[2]); sector(v, p[0], p[1], p[2], 40, C1, '48°'); sector(v, p[1], p[0], p[2], 34, C2, '?'); names(v, p, 'ABC'); }), choices: ['48°', '132°', '66°', '64°'], a: 2, ex: '두 밑각의 크기가 같으므로 ∠B = (180° − 48°) ÷ 2 = 66°예요.' },
    { q: '△ABC에서 ∠A = 40°, ∠B = 70°이고 AB = 9 cm일 때, AC의 길이는?', choices: ['9 cm', '7 cm', '4.5 cm', '알 수 없다'], a: 0, ex: '∠C = 180° − 40° − 70° = 70°이므로 ∠B = ∠C예요. 두 내각의 크기가 같으니 AB = AC = 9 cm예요.' },
    { q: '∠C = ∠F = 90°인 두 직각삼각형 ABC와 DEF에서 AB = DE = 13 cm, AC = DF = 5 cm예요. 두 삼각형의 합동 조건은?', choices: ['RHA 합동', 'RHS 합동', 'ASA 합동', '합동이 아니다'], a: 1, ex: '빗변의 길이와 다른 한 변의 길이가 각각 같으므로 RHS 합동이에요.' },
    { q: '점 O는 △ABC의 외심이에요. ∠OBA = 25°, ∠OCB = 37°일 때, ∠OCA의 크기는?', fig: () => fig(420, 322, (v) => { const S = 25, T2 = 37, U2 = 28, R = 128, O = [210, 180]; const at = (d) => [O[0] + R * Math.cos(M.rad(d)), O[1] - R * Math.sin(M.rad(d))]; const b = 180 + T2, c = -T2, a = c + (180 - 2 * U2); const A = at(a), B = at(b), C = at(c); tri(v, [A, B, C], '#cfe3f7'); [A, B, C].forEach((p) => line(v, O, p, INK, 3)); v.append(s('circle', { cx: O[0], cy: O[1], r: R, fill: 'none', stroke: C2, 'stroke-width': 2.5, 'stroke-dasharray': '7 6' })); sector(v, B, A, O, 46, C1, '25°', { sz: 18 }); sector(v, C, B, O, 50, C3, '37°', { sz: 18 }); sector(v, C, O, A, 40, C4, '?', { sz: 20 }); joint(v, O, C2, 7); T(v, O[0], O[1] + 30, 'O', { sz: 22 }); names(v, [A, B, C], 'ABC'); }), choices: ['31°', '62°', '118°', '28°'], a: 3, ex: 'OA = OB = OC이므로 세 이등변삼각형의 밑각을 하나씩 더하면 90°예요. 90° − 25° − 37° = 28°예요.' },
    { q: '세 산책로로 둘러싸인 삼각형 잔디밭이 있어요. 세 산책로까지의 거리가 모두 같은 곳에 물뿌리개를 놓으려면 어디를 찾아야 할까요?', choices: ['세 변의 수직이등분선의 교점', '세 내각의 이등분선의 교점', '가장 긴 변의 중점', '한 꼭짓점과 그 대변의 중점을 이은 선분의 중점'], wide: true, a: 1, ex: '산책로는 삼각형의 변이에요. 세 변에서 같은 거리에 있는 점은 내심이고, 세 내각의 이등분선의 교점이에요.' },
    { q: '점 I는 △ABC의 내심이에요. ∠IBC = 28°, ∠ICB = 31°일 때, ∠A의 크기는?', fig: () => fig(420, 304, (v) => { const B = [60, 230], C = [370, 230], b = 56, c = 62, H = 310 / (1 / Math.tan(M.rad(b)) + 1 / Math.tan(M.rad(c))), A = [60 + H / Math.tan(M.rad(b)), 230 - H]; const a1 = dist(B, C), b1 = dist(C, A), c1 = dist(A, B), p = a1 + b1 + c1, I = [(a1 * A[0] + b1 * B[0] + c1 * C[0]) / p, (a1 * A[1] + b1 * B[1] + c1 * C[1]) / p]; const k = .8, z = (q) => [40 + (q[0] - 40) * k, 266 + (q[1] - 235) * k]; const [A2, B2, C2b, I2] = [A, B, C, I].map(z); tri(v, [A2, B2, C2b], '#cfeadb'); v.append(s('circle', { cx: I2[0], cy: I2[1], r: dist(I2, foot(I2, B2, C2b)), fill: '#ffe9b8', 'fill-opacity': .75, stroke: C5, 'stroke-width': 3 })); line(v, I2, B2, INK, 3); line(v, I2, C2b, INK, 3); sector(v, B2, I2, C2b, 52, C1, '28°', { sz: 18 }); sector(v, C2b, I2, B2, 52, C2, '31°', { sz: 18 }); joint(v, I2, C2, 7); T(v, I2[0], I2[1] - 14, 'I', { sz: 22 }); names(v, [A2, B2, C2b], 'ABC'); }), choices: ['59°', '31°', '62°', '121°'], a: 2, ex: '∠B = 56°, ∠C = 62°이므로 ∠A = 180° − 56° − 62° = 62°예요.' },
    { q: '빗변의 길이가 12 cm인 직각삼각형의 외접원의 반지름의 길이는?', choices: ['6 cm', '12 cm', '4 cm', '3 cm'], a: 0, ex: '직각삼각형의 외심은 빗변의 중점이에요. 외심에서 꼭짓점까지의 거리는 빗변의 절반인 6 cm예요.' },
    { q: '평행사변형 ABCD에서 ∠A의 크기가 ∠B의 크기의 3배일 때, ∠C의 크기는?', fig: () => fig(420, 230, (v) => { const p = [[180, 50], [40, 190], [240, 190], [380, 50]]; tri(v, p, '#ffd9b0'); sector(v, p[0], p[1], p[3], 36, C1); sector(v, p[1], p[0], p[2], 36, C2); sector(v, p[2], p[1], p[3], 36, C1, '?'); names(v, p, 'ABCD'); }), choices: ['45°', '60°', '120°', '135°'], a: 3, ex: '이웃하는 두 각의 합이 180°이므로 ∠B = 45°, ∠A = 135°예요. 대각의 크기는 같으니 ∠C = 135°예요.' },
    { q: '다음 중 □ABCD가 언제나 평행사변형이라고 할 수 <b>없는</b> 것은? (점 O는 두 대각선의 교점)', choices: ['AB = DC, AD = BC', 'AB ∥ DC, AD = BC', 'OA = OC, OB = OD', '∠A = ∠C, ∠B = ∠D'], a: 1, ex: '평행한 쌍과 길이가 같은 쌍이 서로 달라요. 양옆이 안쪽으로 기운 사다리꼴도 이 조건을 만족해요.' },
    { q: '평행사변형 모양 액자에 두 대각선으로 끈을 매었더니 끈이 서로 수직으로 만났어요. 이 액자는 언제나 어떤 사각형인가요?', choices: ['직사각형', '정사각형', '마름모', '사다리꼴이지만 평행사변형은 아니다'], a: 2, ex: '두 대각선이 서로를 수직이등분하므로 마름모예요. 대각선의 길이까지 같아야 정사각형이에요.' },
    { q: '마름모 ABCD에서 두 대각선의 교점을 O라 할 때, OA = 6 cm, OB = 8 cm예요. 마름모의 넓이는?', fig: () => fig(420, 280, (v) => { const p = [[210, 40], [75, 140], [210, 240], [345, 140]], O = [210, 140]; tri(v, p, '#dccff7'); line(v, p[0], p[2], INK, 3); line(v, p[1], p[3], INK, 3); right(v, O, p[0], p[3], 16); T(v, 220, 98, '6 cm', { a: 'start', sz: 19, c: C1 }); T(v, 140, 131, '8 cm', { sz: 19, c: C2 }); T(v, 198, 164, 'O', { a: 'end', sz: 21 }); names(v, p, 'ABCD'); }), choices: ['96 cm²', '48 cm²', '192 cm²', '24 cm²'], a: 0, ex: '두 대각선이 서로를 수직이등분하므로 넓이가 ' + fr(1, 2) + ' × 6 × 8 = 24 (cm²)인 직각삼각형이 4개예요. 24 × 4 = 96 (cm²)예요.' },
  ];
  M.reg('g2u6a9', {
    unit: U, sec: 7, order: 1, page: 187, kind: 'quiz', title: 'Ⅵ단원 보스 퀴즈',
    scene: { icon: '★', tag: '도형 마을의 마지막 문', html: '접고, 주문하고, 흔들고, 묶어 보며 찾은 성질을 모두 꺼낼 시간이에요. 답을 고르기 전에 <b>어떤 성질을 쓰는지</b> 먼저 말해 보세요.', q: '외심과 내심, 이제 헷갈리지 않고 고를 수 있을까?' },
    concept: '<ul><li>이등변삼각형: 두 밑각이 같고, 꼭지각의 이등분선은 밑변을 수직이등분해요.</li><li>직각삼각형의 합동: RHA 합동, RHS 합동</li><li>외심: 세 변의 수직이등분선의 교점, 세 <b>꼭짓점</b>까지의 거리가 같아요.</li><li>내심: 세 내각의 이등분선의 교점, 세 <b>변</b>까지의 거리가 같아요.</li><li>평행사변형의 두 대각선은 서로를 이등분해요. 길이까지 같으면 직사각형, 수직이면 마름모, 둘 다이면 정사각형이에요.</li></ul>',
    notes: { ask: ['답을 고른 까닭을 성질의 이름으로 말해 볼까요?', '보기 중 가장 헷갈린 것은 무엇이었나요?'], err: ['외심과 내심의 성질을 서로 바꿔 씀', '한 쌍의 대변이 평행하고 다른 쌍의 길이가 같으면 평행사변형이라고 판단'], min: 15 },
    mount(el) { M.d3.ensure(); el.append(M.quiz(QZ.map((q) => Object.assign({}, q, q.fig ? { fig: q.fig() } : {})))); },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand;
  M.genBank[U] = [
    () => { const b = R(35, 75); return { q: 'AB = AC인 이등변삼각형 ABC에서 ∠A = ' + (180 - 2 * b) + '°일 때, ∠B의 크기는 몇 도인가?', n: b }; },
    () => { const b = R(35, 75); return { q: 'AB = AC인 이등변삼각형 ABC에서 ∠B = ' + b + '°일 때, ∠A의 크기는 몇 도인가?', n: 180 - 2 * b }; },
    () => { const a = R(15, 35), b = R(18, 38); return { q: '점 O가 예각삼각형 ABC의 외심이고 ∠OAB = ' + a + '°, ∠OBC = ' + b + '°일 때, ∠OCA의 크기는 몇 도인가?', n: 90 - a - b }; },
    () => { const b = R(18, 38), c = R(18, 38); return { q: '점 I가 △ABC의 내심이고 ∠IBC = ' + b + '°, ∠ICB = ' + c + '°일 때, ∠A의 크기는 몇 도인가?', n: 180 - 2 * (b + c) }; },
    () => { const k = R(3, 15); return { q: '빗변의 길이가 ' + 2 * k + ' cm인 직각삼각형의 외접원의 반지름의 길이는 몇 cm인가?', n: k }; },
    () => { const a = R(50, 85); return { q: '평행사변형 ABCD에서 ∠A = ' + a + '°일 때, ∠B의 크기는 몇 도인가?', n: 180 - a }; },
    () => { const p = R(5, 9), q = R(5, 9), r = R(Math.abs(p - q) + 2, p + q - 2); return { q: '평행사변형 ABCD에서 두 대각선의 교점을 O라 하자. AC = ' + 2 * p + ' cm, BD = ' + 2 * q + ' cm, CD = ' + r + ' cm일 때, △OCD의 둘레의 길이는 몇 cm인가?', n: p + q + r }; },
    () => { const p = R(3, 9), q = p + R(1, 4); return { q: '마름모 ABCD의 두 대각선의 길이가 ' + 2 * p + ' cm, ' + 2 * q + ' cm일 때, 이 마름모의 넓이는 몇 cm²인가?', n: 2 * p * q }; },
  ];
  M.detectCases.push(
    [U, 'AB = AC, ∠A = 70°인 △ABC에서 ∠B의 크기 구하기', ['AB = AC이므로 ∠A = ∠B이다', '따라서 ∠B = 70°이다'], 0, 'AB = AC일 때 크기가 같은 두 밑각은 ∠B와 ∠C예요. ∠A는 꼭지각이에요.', '∠B = ∠C = (180° − 70°) ÷ 2 = 55°'],
    [U, '점 O가 예각삼각형 ABC의 외심이고 ∠OAB = 20°, ∠OBC = 30°일 때, ∠OCA의 크기 구하기', ['OA = OB = OC이므로 ∠OBA = 20°, ∠OCB = 30°이다', '20° + 30° + ∠OCA = 180°이다', '따라서 ∠OCA = 130°이다'], 1, '180°는 세 가지 각을 두 번씩 더한 값이에요. 한 번씩만 더하면 90°이지요.', '20° + 30° + ∠OCA = 90°이므로 ∠OCA = 40°'],
    [U, 'AB ∥ DC, AD = BC인 □ABCD가 언제나 평행사변형인지 알아보기', ['AB ∥ DC이므로 한 쌍의 대변이 평행하다', 'AD = BC이므로 한 쌍의 대변의 길이가 같다', '한 쌍의 대변이 평행하고 그 길이가 같으므로 언제나 평행사변형이다'], 2, '평행한 대변과 길이가 같은 대변이 서로 다른 쌍이에요. 평행한 바로 그 쌍의 길이가 같아야 해요.', '양옆이 안쪽으로 기운 사다리꼴도 될 수 있으므로 언제나 평행사변형인 것은 아니다'],
    [U, '평행사변형 ABCD에서 ∠A = 90°일 때, 어떤 사각형인지 알아보기', ['대각의 크기가 같으므로 ∠C = 90°이다', '이웃하는 두 내각의 크기의 합이 180°이므로 ∠B = ∠D = 90°이다', '네 내각의 크기가 모두 90°이므로 직사각형이다'], -1, '평행사변형의 성질을 차례로 바르게 썼어요. 모두 맞아요.', '직사각형']
  );
  M.raidBank.push(
    [U, '이등변삼각형의 꼭지각의 이등분선은 밑변을 어떻게 할까?', ['수직이등분한다', '삼등분한다', '밑변과 평행하다', '밑변과 만나지 않는다'], 0],
    [U, '삼각형의 세 꼭짓점에서 같은 거리에 있는 점은?', ['외심', '내심', '접점', '가장 긴 변의 한 끝점'], 0],
    [U, '빗변의 길이와 한 예각의 크기가 각각 같은 두 직각삼각형의 합동 조건은?', ['RHA 합동', 'RHS 합동', 'SAS 합동', 'SSS 합동'], 0],
    [U, '두 대각선의 길이가 같고, 서로를 수직이등분하는 사각형은?', ['정사각형', '마름모', '직사각형', '평행사변형'], 0]
  );
  M.gradeTasks.push({ u: U, q: '∠AOB의 이등분선 위의 한 점 P에서 두 변 OA, OB에 내린 수선의 발을 각각 C, D라 하자. PC = PD임을 설명하시오.', a: ['△POC와 △POD에서', '∠PCO = ∠PDO = 90°, ∠POC = ∠POD', '따라서 두 삼각형은 합동이므로', 'PC = PD이다.'],
    c: [['두 각이 직각임과 ∠POC = ∠POD임을 썼다', 2, 1, '수선의 발과 각의 이등분선에서 알 수 있는 것을 바르게 썼어요.'], ['빗변 OP가 공통임을 썼다', 1, 0, '각의 크기만 같으면 합동이라고 할 수 없어요. OP가 공통이라는 말이 꼭 필요해요.'], ['합동 조건(RHA 합동)을 바르게 밝혔다', 1, 0, '합동이라고만 쓰고 어떤 합동 조건인지 쓰지 않았어요.'], ['합동을 이용하여 PC = PD라고 결론을 썼다', 1, 1, '결론은 바르게 썼어요. 앞의 빠진 부분 때문에 점수를 줄지 함께 이야기해 보세요.']] });
})();
