/* 1학년 Ⅴ. 기본 도형과 작도 : 비추고, 벌리고, 돌리고, 옮겨 그리며 도형의 약속을 찾는 활동 */
(function () {
  const { h, s, fr } = M;
  const U = 'g1u5';
  const C1 = '#d23f3a', C2 = '#2a62d4', C3 = '#11895c', C4 = '#7a4ff0', C5 = '#d9741f', INK = '#112135', SUB = '#587186', PAPER = '#fdfdfd', GOLD = '#e0a526';

  M.addCss('g1u5', `
    .m5-wide { flex: 1.75 1 420px !important; min-width: 0 !important; }
    .m5-side { flex: 1 1 290px !important; min-width: 0 !important; }
    .m5-side .slider, .m5-wide .slider { flex-wrap: wrap; }
    .m5-read { display: grid; gap: 7px; }
    .m5-rr { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 7px 14px; font-size: 1.12rem; box-shadow: 0 2px 5px rgba(31, 67, 114, .08); }
    .m5-rr b { font-size: 1.3rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .m5-rr.same { background: #e5f6ec; border-color: #9fd6b7; }
    .m5-two { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .m5-find { background: linear-gradient(180deg, #eff8fe, #e1f2fe); border: 2px solid #97ccfe; border-radius: 14px; padding: 12px 16px; font-size: 1.12rem; line-height: 1.6; box-shadow: 0 4px 10px rgba(21, 109, 174, .14); }
    .m5-find b { color: #0e6aaa; }
    .m5-ask { font-size: 1.22rem; font-weight: 800; line-height: 1.5; }
    .m5-cards { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .m5-card { border: 2px solid #acd1ea; background: linear-gradient(180deg, #ffffff, #daf0ff); border-radius: 13px; padding: 9px 14px; font-size: 1.1rem; font-weight: 800; color: #192d47; cursor: pointer; box-shadow: 0 4px 0 #9ec8e5, 0 7px 12px rgba(31, 67, 114, .14); transition: transform .15s, box-shadow .15s; text-align: left; line-height: 1.35; }
    .m5-card:hover { transform: translateY(-2px); }
    .m5-card.on { background: linear-gradient(180deg, #1d2f46, #0b1b2f); border-color: #0b1b2f; color: #c0e5fe; box-shadow: 0 2px 0 #010c1e; transform: translateY(2px); }
    .m5-card.ok { background: linear-gradient(180deg, #eefaf2, #d3f0df); border-color: #7cc79c; color: #0b6a45; }
    .m5-card:disabled { cursor: default; transform: none; }
    .m5-card:disabled:not(.ok):not(.on) { opacity: .5; }
    .m5-card.sm { padding: 7px 12px; min-width: 2.7rem; text-align: center; }
    .m5-slots { display: grid; gap: 7px; }
    .m5-slot { border: 2px dashed #a4cde8; border-radius: 12px; padding: 7px 13px; color: #617d96; font-weight: 700; font-size: 1.06rem; }
    .m5-slot.got { border: 2px solid #7cc79c; background: #e5f6ec; color: #0b6a45; }
    .m5-msg { min-height: 3.1em; font-size: 1.12rem; font-weight: 700; color: #095a93; line-height: 1.5; }
    .m5-msg.g { color: #0b7a50; } .m5-msg.r { color: #b8321f; }
    .m5-nt { position: relative; display: inline-block; padding-top: .3em; line-height: 1.12; font-weight: 800; }
    .m5-nts { position: absolute; left: -.06em; top: 0; width: calc(100% + .12em); height: .36em; overflow: visible; }
    .m5-nts path { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
    .m5-l { font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 700; }
    .m5-lab { font-weight: 800; color: #435e75; font-size: 1.02rem; }
    .m5-grid { display: grid; gap: 3px; }
    .m5-cell { border: 0; border-radius: 6px; aspect-ratio: 1; min-width: 0; padding: 0; font-size: .86rem; font-weight: 800; cursor: pointer; background: #d3e9f8; color: transparent; box-shadow: inset 0 -2px 0 rgba(32, 96, 148, .18); }
    .m5-cell.y { background: linear-gradient(180deg, #57c08c, #2c9a68); color: #fff; } .m5-cell.n { background: linear-gradient(180deg, #f3aa9c, #de7c6a); color: #5a1208; }
    .m5-cell.cur { outline: 3px solid #112135; outline-offset: 0; }
    .m5-gh { font-size: .92rem; font-weight: 800; color: #435e75; display: grid; place-items: center; }
    .m5-tw { overflow-x: auto; } .m5-tw .tbl td, .m5-tw .tbl th { padding: 5px 7px; font-size: 1.04rem; white-space: nowrap; }
    .m5-dotc { display: inline-block; width: .8em; height: .8em; border-radius: 50%; margin-right: .35em; background: var(--c); box-shadow: inset 0 2px 2px rgba(255, 255, 255, .5), 0 1px 2px rgba(0, 0, 0, .3); }
    @media (max-width: 640px) { .m5-rr { font-size: 1rem; padding: 6px 9px; } .m5-rr b { font-size: 1.08rem; } .m5-card { font-size: 1rem; padding: 8px 10px; } .m5-ask { font-size: 1.1rem; } .m5-cell { font-size: .7rem; } }
  `);

  /* ---------- 도우미 ---------- */
  const AR = M.art;
  /* 사람: 발끝이 (x, y). 다시 그리지 않는 자리에 한 번만 세운다 */
  const folk = (box, nm, x, y, hh, o = {}) => { const p = AR.PEOPLE[nm](Object.assign({ h: hh }, o)), w = s('g', { transform: 'translate(' + x + ',' + y + ')', 'pointer-events': 'none' }, p); w.who = p; w.to = (a, b) => w.setAttribute('transform', 'translate(' + a + ',' + b + ')'); w.mood = (ps, fc) => { p.pose(ps); p.face(fc); }; box.append(w); return w; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1], cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const len = (a) => Math.hypot(a[0], a[1]), dist = (a, b) => len(sub(a, b)), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], mid = (a, b) => lerp(a, b, .5);
  const dir = (deg, r = 1) => [Math.cos(M.rad(deg)) * r, -Math.sin(M.rad(deg)) * r]; /* 수학 방향 각도 */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const Pt = (pts) => pts.map((p) => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 22, 'font-weight': o.w || 800, fill: o.c || INK, 'pointer-events': 'none', text: t }); if (/^[lmn]$/.test(t)) { e.setAttribute('font-family', 'Georgia, "Times New Roman", serif'); e.setAttribute('font-style', 'italic'); } if (o.halo !== null) { e.setAttribute('stroke', o.halo || PAPER); e.setAttribute('stroke-width', o.hw || 5); e.setAttribute('stroke-linejoin', 'round'); e.setAttribute('paint-order', 'stroke'); } g.append(e); return e; };
  const line = (g, a, b, c = INK, w = 3, o = {}) => { const e = s('line', Object.assign({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, o)); g.append(e); return e; };
  const poly = (g, pts, o) => { const e = s('polygon', Object.assign({ points: Pt(pts), 'stroke-linejoin': 'round' }, o)); g.append(e); return e; };
  const sector = (g, v, a, b, r, c, label, o = {}) => {
    const u = unit(sub(a, v)), w = unit(sub(b, v)), p = add(v, mul(u, r)), q = add(v, mul(w, r));
    const e = s('path', { d: 'M' + v + ' L' + p + ' A' + r + ',' + r + ' 0 0 ' + (cross(u, w) > 0 ? 1 : 0) + ' ' + q + ' Z', fill: c, 'fill-opacity': o.op || .3, stroke: c, 'stroke-width': 2.5 }); g.append(e);
    if (label) { let m = add(u, w); m = len(m) < .05 ? [-u[1], u[0]] : unit(m); const t = add(v, mul(m, r + (o.gap == null ? 26 : o.gap))); T(g, t[0], t[1] + 8, label, { sz: o.sz || 22, c: o.tc || M.mixColor(c, '#000000', .25), halo: o.halo }); }
    return e;
  };
  const right = (g, v, a, b, k = 18, c = INK) => { const u = mul(unit(sub(a, v)), k), w = mul(unit(sub(b, v)), k); g.append(s('path', { d: 'M' + add(v, u) + ' L' + add(add(v, u), w) + ' L' + add(v, w), fill: 'none', stroke: c, 'stroke-width': 3 })); };
  /* 둥근 막대: 갈색은 나뭇결, 나머지는 칠한 막대. 어느 쪽으로 기울어도 왼쪽 위가 밝다 */
  const WOODY = ['#c98f4b', '#b87a3a', '#8a5a34', '#a9683a', '#8a9a5b'];
  const stick = (g, a, b, c, w = 13, sh = true) => {
    const L = dist(a, b), t = Math.atan2(b[1] - a[1], b[0] - a[0]), up = Math.cos(t) - Math.sin(t) >= 0 ? -1 : 1, deg = M.deg(t);
    const bar = (dx, dy, o) => s('rect', Object.assign({ x: -w / 2, y: -w / 2, width: L + w, height: w, rx: w / 2, transform: 'translate(' + (a[0] + dx) + ',' + (a[1] + dy) + ') rotate(' + deg + ')' }, o));
    if (sh) g.append(bar(5, 9, { fill: '#0d1e35', opacity: .2, filter: 'url(#jm-blur)' }), bar(2, 3.5, { fill: '#0d1e35', opacity: .24 }));
    const at = (y, hh, f, op) => s('rect', { x: -w * .3, y: y - hh / 2, width: L + w * .6, height: hh, rx: hh / 2, fill: f, opacity: op, transform: 'translate(' + a + ') rotate(' + deg + ')', 'pointer-events': 'none' });
    g.append(bar(0, 0, { fill: WOODY.includes(c) ? AR.mat.wood(c) : c }), at(-up * w * .3, w * .36, '#0b1a30', .3), at(up * w * .2, w * .22, '#ffffff', .55));
  };
  const dotp = (g, p, c = '#8a6a3c', r = 8) => { const e = s('circle', { cx: p[0], cy: p[1], r, fill: M.d3.ball(c), stroke: 'rgba(9,27,51,.35)', 'stroke-width': 1, 'data-d3': 1 }); g.append(e); return e; };
  const handle = (svg, c, label, onMove, onEnd) => { const e = s('circle', { r: 16, class: 'handle', fill: '#ffffff', stroke: c, 'stroke-width': 5, filter: 'url(#jm-sh)', 'aria-label': label }); M.drag(svg, e, (p, ev) => onMove([p.x, p.y], ev), onEnd); const pos = (p) => { e.setAttribute('cx', p[0]); e.setAttribute('cy', p[1]); }; svg.append(e); return { el: e, pos, show: (v) => (e.style.display = v ? '' : 'none') }; };
  /* 움직임: 화면을 떠날 때 한꺼번에 멈춘다 */
  const mover = () => {
    const live = new Set();
    const run = (ms, fn, done) => {
      let id = 0, t0 = 0; const me = { stop: () => { cancelAnimationFrame(id); live.delete(me); } };
      if (document.hidden) { fn(1); done && done(); return me; }
      live.add(me);
      const st = (t) => { if (!live.has(me)) return; if (!t0) t0 = t; const k = Math.min(1, (t - t0) / ms); fn(k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (k < 1) id = requestAnimationFrame(st); else { live.delete(me); done && done(); } };
      id = requestAnimationFrame(st); return me;
    };
    run.clear = () => [...live].forEach((x) => x.stop()); run.busy = () => live.size > 0;
    return run;
  };
  let uid = 0; const nid = () => 'm5x' + (++uid);
  const grad = (id, stops, o = {}) => { const l = s('linearGradient', Object.assign({ id, x1: 0, y1: 0, x2: 0, y2: 1 }, o)); stops.forEach(([f, c, op]) => l.append(s('stop', { offset: f, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }))); return l; };
  const back = (svg, W, H, stops) => { const id = nid(); svg.append(s('defs', null, grad(id, stops)), s('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: 'url(#' + id + ')' })); };
  const wood = (svg, W = 780, H = 450) => { M.d3.ensure(); const id = nid(); svg.append(s('defs', null, grad(id, [[0, '#ffffff', .42], [.45, '#ffffff', .1], [1, '#4a2c0c', .2]], { x2: 1 })), s('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: AR.mat.wood('#e2c592') }), s('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: 'url(#' + id + ')' })); };
  const sheet = (svg, x, y, w, hh) => { M.d3.ensure(); svg.append(s('rect', { x, y, width: w, height: hh, rx: 6, fill: AR.mat.paper('#fdfdfd'), filter: 'url(#jm-sh-lg)' }), s('path', { d: 'M' + (x + w - 26) + ',' + (y + hh) + ' L' + (x + w) + ',' + (y + hh - 26) + ' L' + (x + w - 21) + ',' + (y + hh - 21) + ' Z', fill: '#e6edf3', stroke: '#cfdbe5', 'stroke-width': 1 })); };
  const rr = (label, val, cls = '') => h('div', { class: 'm5-rr ' + cls }, h('span', { html: label }), h('b', { html: val }));
  const lay = (el, left, side) => el.append(M.row(h('div', { class: 'col m5-wide' }, left), h('div', { class: 'col m5-side' }, side)));
  const card = (label, f, cls = '') => h('button', { class: 'm5-card ' + cls, html: li(label), onclick: f });
  const cards = (...k) => h('div', { class: 'm5-cards' }, ...k);
  /* 직선의 이름 l, m, n은 기울인 글씨로 (cm 같은 단위는 건드리지 않는다) */
  const li = (t) => String(t).replace(/(?<![A-Za-z0-9"'\/<&;-])([lmn])(?![A-Za-z0-9="'>-])/g, '<i class="m5-l">$1</i>');
  const ask = (t) => h('div', { class: 'm5-ask', html: li(t) });
  const msgBox = () => { const e = h('div', { class: 'm5-msg' }); e.say = (t, k = '') => { e.className = 'm5-msg ' + k; e.innerHTML = li(t); }; return e; };
  const find = (t) => h('div', { class: 'm5-find', html: li(t) });
  const ARW = { line: 'M5,1 L2,4 L5,7 M2,4 H32 M29,1 L32,4 L29,7', ray: 'M2,4 H32 M29,1 L32,4 L29,7', seg: 'M2,4 H32' };
  const nt = (k, t) => '<span class="m5-nt"><svg class="m5-nts" viewBox="0 0 34 8" preserveAspectRatio="none" aria-hidden="true"><path d="' + ARW[k] + '"/></svg>' + t + '</span>';
  const sg = (t) => nt('seg', t);
  const n1 = (v) => (+v).toFixed(1);
  const cm = (v) => M.num(v, 1) + ' cm';
  /* 탭: [이름, 함수(box, run) → cleanup] */
  const tabs = (el, list) => {
    const run = mover(), box = h('div'); let off = null;
    const go = (i) => { run.clear(); off && off(); M.clear(box); off = list[i][1](box, run) || null; };
    el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, M.seg(list.map((x, i) => ({ label: x[0], value: i })), 0, go)), box); go(0);
    return () => { run.clear(); off && off(); };
  };

  /* ========== 1. 불빛 겹치기 : 직선, 반직선, 선분, 중점 ========== */
  M.reg('g1u5a1', {
    unit: U, sec: 0, order: 1, page: 143, kind: 'op', title: '밤바다 불빛 겹치기: 이름이 달라도 같은 빛일까?',
    scene: { icon: '✦', tag: '방파제 조명 담당', html: '방파제에 전등 A, B, C, D가 <b>한 줄로</b> 서 있어요. 불빛은 세 가지로 켤 수 있어요. 양쪽으로 끝없이, 한쪽으로만 끝없이, 두 전등 사이에서만. 두 불빛을 켜서 겹쳐 봐요.', q: '이름은 다른데 완전히 똑같은 불빛은 어떤 것일까?' },
    concept: '<ul><li>선과 선 또는 선과 면이 만나서 생기는 점이 <b>교점</b>, 면과 면이 만나서 생기는 선이 <b>교선</b>이에요.</li><li>두 점 A와 B를 지나 양쪽으로 한없이 뻗은 선이 <b>직선 AB</b> ' + nt('line', 'AB') + ', A에서 시작해 B의 방향으로 한없이 뻗은 부분이 <b>반직선 AB</b> ' + nt('ray', 'AB') + ', A에서 B까지의 부분이 <b>선분 AB</b> ' + sg('AB') + '예요.</li><li>' + nt('line', 'AB') + '와 ' + nt('line', 'BA') + '는 같은 직선, ' + sg('AB') + '와 ' + sg('BA') + '는 같은 선분이에요. 그러나 ' + nt('ray', 'AB') + '와 ' + nt('ray', 'BA') + '는 <b>시작점과 방향이 달라서</b> 다른 반직선이에요.</li><li>선분 AB의 길이가 두 점 A와 B 사이의 <b>거리</b>예요.</li><li>선분 AB 위의 점 M에 대하여 ' + sg('AM') + ' = ' + sg('MB') + '일 때 M을 선분 AB의 <b>중점</b>이라 하고, ' + sg('AM') + ' = ' + fr(1, 2) + sg('AB') + '예요.</li></ul>',
    notes: { ask: ['두 반직선이 같으려면 무엇과 무엇이 같아야 하나요?', '전등이 한 줄로 서 있지 않다면 직선 AB와 직선 BC는 같을까요?', '점 B를 옮겨도 MN의 길이가 그대로인 까닭을 식으로 말해 볼까요?'], err: ['반직선 AB와 반직선 BA를 같은 반직선이라고 여김 (시작점이 다름)', '한 직선 위에 있지 않은 점에서도 두 점의 가운데로 보이면 무조건 중점이라고 부름'], min: 12 },
    mount(el) { return tabs(el, [['불빛 겹치기', beams], ['전구 줄의 중점', midpoints]]); },
  });
  function beams(box, run) {
    const X = { A: 190, B: 325, C: 460, D: 595 }, KN = { line: '직선', ray: '반직선', seg: '선분' }, COL = ['#ffd24a', '#5fd0ff'];
    const f = [{ k: 'ray', p: 'A', q: 'B' }, { k: 'ray', p: 'A', q: 'C' }]; const got = {}; let k = 0, shown = false;
    const ext = (o) => o.k === 'line' ? [-1e9, 1e9] : o.k === 'seg' ? [Math.min(X[o.p], X[o.q]), Math.max(X[o.p], X[o.q])] : (X[o.q] > X[o.p] ? [X[o.p], 1e9] : [-1e9, X[o.p]]);
    const same = () => { const a = ext(f[0]), b = ext(f[1]); return a[0] === b[0] && a[1] === b[1]; };
    const nm = (o) => KN[o.k] + ' ' + o.p + o.q, sy = (o) => nt(o.k, o.p + o.q);
    const svg = M.svg(780, 372); svg.append(AR.scene('night', { w: 780, h: 372, ground: 316, seed: 4 }), s('rect', { x: 0, y: 330, width: 780, height: 42, fill: AR.mat.wood('#6b5138') }), s('rect', { x: 0, y: 330, width: 780, height: 4, fill: '#ffffff', opacity: .25 }));
    const kid1 = folk(svg, 'haneul', 46, 366, 78, { look: .6 }), kid2 = folk(svg, 'jiu', 734, 366, 74, { look: -.6 });
    const mood = (p, f) => { kid1.mood(p, f); kid2.mood(p, f); };
    const g = s('g'); svg.append(g);
    const beam = (gg, o, y, c, op) => {
      const [lo, hi] = ext(o), a = Math.max(26, lo), b = Math.min(754, hi); const q = s('g', { opacity: op }); gg.append(q);
      line(q, [a, y], [b, y], c, 30, { opacity: .16 }); line(q, [a, y], [b, y], c, 18, { opacity: .3 }); line(q, [a, y], [b, y], c, 8); line(q, [a, y - 1], [b, y - 1], '#ffffff', 2.6, { opacity: .9 });
      if (lo < 0) q.append(s('path', { d: 'M44,' + (y - 15) + ' L22,' + y + ' L44,' + (y + 15), fill: 'none', stroke: c, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      if (hi > 1000) q.append(s('path', { d: 'M736,' + (y - 15) + ' L758,' + y + ' L736,' + (y + 15), fill: 'none', stroke: c, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      [lo, hi].forEach((e) => { if (Math.abs(e) < 1000) { line(q, [e, y - 21], [e, y + 21], c, 6); } });
    };
    const lamp = (gg, y, op) => { const q = s('g', { opacity: op }); gg.append(q); q.append(M.d3.shadow(396, y + 42, 250, 5, .5), s('rect', { x: 132, y: y + 28, width: 522, height: 10, rx: 4, fill: AR.mat.wood('#a9743f') }), s('rect', { x: 134, y: y + 28, width: 518, height: 2.4, rx: 1, fill: '#fff', opacity: .5 })); Object.keys(X).forEach((n) => { q.append(s('path', { d: 'M' + (X[n] - 9) + ',' + (y + 29) + ' L' + (X[n] - 5) + ',' + (y + 6) + ' h10 L' + (X[n] + 9) + ',' + (y + 29) + ' Z', fill: AR.mat.metal('#93a4b8', 'h') })); dotp(q, [X[n], y], '#e8eef8', 11); T(q, X[n], y + 62, n, { sz: 24, c: '#f4f7ff', halo: '#0d1b3a' }); }); };
    const draw = () => {
      M.clear(g); const y0 = 108, y1 = 248 + (y0 - 248) * k;
      T(g, 24, 46, '① ' + nm(f[0]), { a: 'start', c: COL[0], halo: '#0d1b3a', sz: 24 });
      beam(g, f[0], y0, COL[0], 1); lamp(g, y0, 1); lamp(g, y1, 1 - k); beam(g, f[1], y1, COL[1], 1 - k * .35);
      if (k < 1) T(g, 24, y1 - 38, '② ' + nm(f[1]), { a: 'start', c: COL[1], halo: '#0d1b3a', sz: 24 }).setAttribute('opacity', 1 - k); else T(g, 756, 46, '② ' + nm(f[1]), { a: 'end', c: COL[1], halo: '#0d1b3a', sz: 24 });
      if (k === 1) {
        const a = ext(f[0]), b = ext(f[1]), cut = [...new Set([26, 754, ...a, ...b].filter((v) => v >= 26 && v <= 754))].sort((x, y) => x - y); let bad = 0;
        for (let i = 0; i < cut.length - 1; i++) { const m = (cut[i] + cut[i + 1]) / 2, A = m > a[0] && m < a[1], B = m > b[0] && m < b[1]; if (A !== B) { bad++; g.append(s('rect', { x: cut[i] + 4, y: 74, width: cut[i + 1] - cut[i] - 8, height: 68, rx: 10, fill: 'none', stroke: '#ff7a6b', 'stroke-width': 4, 'stroke-dasharray': '10 8' })); } }
        T(g, 390, 262, bad ? '점선 칸에서는 한쪽 불빛만 보여요' : '처음부터 끝까지 완전히 겹쳐요', { sz: 28, c: bad ? '#ffb3a8' : '#a9f0c6', halo: '#0d1b3a' });
      }
    };
    const say = msgBox(), pick = h('div', { class: 'col', style: { gap: '9px', minWidth: 0 } }), slots = h('div', { class: 'm5-slots' }), end = h('div');
    const reset = () => { run.clear(); k = 0; shown = false; mood('stand', 'smile'); say.say('겹치기 전에 먼저 예상해 보세요.'); draw(); ctl(); };
    const letters = (o, key, other) => cards(...Object.keys(X).map((n) => card(n, () => { if (n === o[other]) o[other] = o[key]; o[key] = n; reset(); }, 'sm' + (o[key] === n ? ' on' : ''))));
    const ctl = () => {
      M.clear(pick);
      f.forEach((o, i) => pick.append(h('div', { class: 'panel', style: { padding: '10px 13px' } },
        h('div', { class: 'm5-cards', style: { marginBottom: '8px' } }, h('b', { style: { fontSize: '1.12rem' }, html: '<i class="m5-dotc" style="--c:' + COL[i] + '"></i>' + (i ? '②' : '①') + ' ' + sy(o) }), ...['line', 'ray', 'seg'].map((v) => card(KN[v], () => { o.k = v; reset(); }, 'sm' + (o.k === v ? ' on' : '')))),
        h('div', { class: 'm5-cards' }, h('span', { class: 'm5-lab' }, o.k === 'ray' ? '시작' : '앞 점'), letters(o, 'p', 'q')), h('div', { class: 'm5-cards', style: { marginTop: '7px' } }, h('span', { class: 'm5-lab' }, o.k === 'ray' ? '방향' : '뒤 점'), letters(o, 'q', 'p')))));
    };
    const slot = () => { M.clear(slots); ['line', 'ray', 'seg'].forEach((v) => slots.append(h('div', { class: 'm5-slot' + (got[v] ? ' got' : ''), html: KN[v] + ': ' + (got[v] || '이름은 다르지만 같은 도형인 짝을 찾아 주세요') }))); };
    const guess = (g0) => {
      if (shown || run.busy()) return; const S = same();
      run(900, (t) => { k = t; draw(); }, () => {
        k = 1; shown = true; draw(); mood(g0 === S ? 'cheer' : 'think', g0 === S ? 'happy' : 'think'); if (S) AR.win(svg, 392, 108, { r: 170 }); else AR.burst(svg, 392, 108, { kind: 'spark', n: 10, spread: 120 }); const diff = f[0].k !== f[1].k || f[0].p !== f[1].p || f[0].q !== f[1].q;
        const why = S ? (diff ? '이름은 달라도 <b>같은 도형</b>이에요.' : '이름까지 같으니 당연히 같은 도형이에요. 이름을 바꿔 보세요.') : f[0].k !== f[1].k ? '뻗어 나가는 모양부터 서로 달라요.' : f[0].k === 'ray' ? (f[0].p !== f[1].p ? '시작점이 다르면 다른 반직선이에요.' : '시작점은 같지만 뻗는 방향이 반대예요.') : '양 끝점이 모두 같아야 같은 선분이에요.';
        say.say((g0 === S ? '예상이 맞았어요. ' : '예상과 달랐어요. ') + why, g0 === S ? 'g' : 'r');
        if (S && diff && !got[f[0].k]) { got[f[0].k] = sy(f[0]) + ' = ' + sy(f[1]); slot(); if (Object.keys(got).length === 3) { M.cheer('세 가지 짝을 모두 찾았어요!'); M.clear(end).append(find('<b>찾은 약속</b> 이 한 줄 위에서 직선은 어느 두 점으로 불러도 같아요. 반직선은 <b>시작점과 방향</b>이, 선분은 <b>양 끝점</b>이 같아야 같은 도형이에요.')); } }
      });
    };
    lay(box, [svg, ask('두 불빛을 겹치면 완전히 겹칠까요?'), cards(card('완전히 겹쳐요', () => guess(true)), card('다른 곳이 있어요', () => guess(false)), M.btn('떼어 놓기', reset, 'sm')), say], [pick, slots, end]);
    slot(); reset();
  }
  function midpoints(box) {
    const X0 = 70, Y = 150; let L = 16, b = 6, guess = null, moved = new Set(); const K = () => 640 / 20;
    const svg = M.svg(780, 330); svg.append(AR.scene('night', { w: 780, h: 330, ground: 272, seed: 9 })); const pal1 = folk(svg, 'seoa', 112, 322, 74, { look: .5 }), pal2 = folk(svg, 'doyun', 668, 322, 76, { look: -.5 }); const g = s('g'); svg.append(g);
    const hB = handle(svg, C1, '점 B', (p) => { b = clamp(Math.round((p[0] - X0) / K()), 1, L - 1); sB.set(b); note(); draw(); });
    const read = h('div', { class: 'm5-read' }), after = h('div', { class: 'col', style: { gap: '10px', minWidth: 0 } }), end = h('div');
    const sB = M.slider({ label: '점 B 옮기기 (A에서)', min: 1, max: 15, value: b, fmt: (v) => v + ' cm', onInput: (v) => { b = clamp(v, 1, L - 1); note(); draw(); } });
    const sL = M.slider({ label: sg('AC') + '의 길이', min: 8, max: 20, step: 2, value: L, fmt: (v) => v + ' cm', onInput: (v) => { L = v; b = Math.min(b, L - 1); sB.input.max = L - 1; sB.set(b); moved = new Set(); draw(); } });
    const note = () => { if (guess == null) return; moved.add(b); if (moved.size === 4) { [pal1, pal2].forEach((p) => p.mood('cheer', 'happy')); AR.win(svg, 390, 176, { r: 220 }); if (guess === 2) M.cheer('예상한 대로예요!'); else M.cheer('새로운 규칙을 찾았어요!'); M.clear(end).append(find('<b>B가 어디 있어도 ' + sg('MN') + '의 길이는 그대로예요.</b><br>' + sg('MN') + ' = ' + sg('MB') + ' + ' + sg('BN') + ' = ' + fr(1, 2) + sg('AB') + ' + ' + fr(1, 2) + sg('BC') + ' = ' + fr(1, 2) + sg('AC'))); } };
    const bulb = (p, c, n, up) => { g.append(s('circle', { cx: p[0], cy: p[1] + (up ? 0 : 28), r: 46, fill: 'url(#ja-sun)', opacity: .75, 'data-d3': 1 }), s('ellipse', { cx: p[0], cy: p[1] + 30, rx: 13, ry: 16, fill: M.d3.ball(c) }), s('ellipse', { cx: p[0] - 4, cy: p[1] + 24, rx: 3, ry: 5, fill: '#fff', opacity: .85 }), s('rect', { x: p[0] - 6, y: p[1] - 2, width: 12, height: 17, rx: 3, fill: AR.mat.metal('#5b6b80', 'h') })); T(g, p[0], p[1] - 20, n, { sz: 25, c: '#f0f8fe', halo: '#2a2350' }); };
    const brace = (x1, x2, y, t, c) => { line(g, [x1 + 3, y], [x2 - 3, y], c, 4); line(g, [x1 + 3, y - 8], [x1 + 3, y + 8], c, 4); line(g, [x2 - 3, y - 8], [x2 - 3, y + 8], c, 4); T(g, (x1 + x2) / 2, y + 32, t, { sz: 24, c: '#fff', halo: '#3a2d60' }); };
    const draw = () => {
      M.clear(g); M.clear(read); const x = (v) => X0 + v * K(), m = b / 2, n = (b + L) / 2;
      [[x(0) - 22], [x(L) + 22]].forEach(([a]) => g.append(AR.shadow(a, 312, 20), s('rect', { x: a - 9, y: 92, width: 18, height: 220, rx: 4, fill: AR.mat.wood('#a9743f', 'v') }), s('rect', { x: a - 6, y: 94, width: 3.5, height: 216, rx: 2, fill: '#fff', opacity: .35 }), s('rect', { x: a + 3, y: 94, width: 6, height: 216, rx: 2, fill: '#0b1a30', opacity: .28 })));
      stick(g, [x(0) - 20, Y], [x(L) + 20, Y], '#add0e7', 8, false);
      bulb([x(m), Y], '#ffc93c', 'M'); bulb([x(n), Y], '#ffc93c', 'N');
      dotp(g, [x(0), Y], '#7bd0a0', 9); T(g, x(0), Y - 20, 'A', { sz: 25, c: '#fff', halo: '#2a2350' }); dotp(g, [x(L), Y], '#7bd0a0', 9); T(g, x(L), Y - 20, 'C', { sz: 25, c: '#fff', halo: '#2a2350' });
      const near = Math.min(x(b) - x(m), x(n) - x(b)); T(g, x(b), near < 28 ? Y - 50 : Y - 26, 'B', { sz: 25, c: '#ffb0a5', halo: '#2a2350' }); hB.pos([x(b), Y]);
      brace(x(m), x(n), 232, guess == null ? '? cm' : cm(n - m), '#ffd76a');
      read.append(rr(sg('AB'), cm(b)), rr(sg('BC'), cm(L - b)), rr(sg('AM') + ' = ' + sg('MB'), cm(m)), rr(sg('BN') + ' = ' + sg('NC'), cm((L - b) / 2)));
      if (guess != null) read.append(rr(sg('MN'), cm(n - m), 'same'));
    };
    const q = ['길어져요', '짧아져요', '그대로예요'];
    const qb = cards(...q.map((t, i) => card(t, (e) => { if (guess != null) return; guess = i; e.currentTarget.classList.add('on'); [...qb.children].forEach((c) => (c.disabled = true)); hB.show(true); M.clear(after).append(h('div', { class: 'm5-lab' }, '이제 B를 여러 곳으로 옮기며 확인해 보세요.'), sB.el, sL.el); moved.add(b); draw(); })));
    lay(box, [svg, ask('전구 M은 ' + sg('AB') + '의 중점, N은 ' + sg('BC') + '의 중점에 달아요. 점 B를 오른쪽으로 옮기면 ' + sg('MN') + '의 길이는 어떻게 될까요?'), qb, after], [read, end]);
    hB.show(false); draw();
  }

  /* ========== 2. X자 다리 : 맞꼭지각 ========== */
  M.reg('g1u5a2', {
    unit: U, sec: 1, order: 1, page: 149, kind: 'op', title: 'X자 캠핑 의자: 한 각만 재면 나머지는?',
    scene: { icon: '✕', tag: '캠핑 의자 조립', html: '접이식 의자는 <b>곧은 다리 두 개</b>가 X자로 엇갈려 있어요. 다리를 벌리면 가운데에 각이 네 개 생기고, 모두 함께 변해요. 각도기는 <b>딱 한 번만</b> 쓸 수 있어요.', q: '한 각의 크기만 알고도 나머지 세 각을 모두 맞힐 수 있을까?' },
    concept: li('<ul><li>두 반직선 OA와 OB로 이루어진 도형이 <b>각 AOB</b>이고, 기호로 ∠AOB라고 써요.</li><li>각의 두 변이 한 직선을 이루면 <b>평각</b>이고 크기는 180°예요. 직각은 평각의 반인 90°예요.</li><li>두 직선이 만나서 생기는 네 각이 <b>교각</b>, 그중 서로 마주 보는 두 각이 <b>맞꼭지각</b>이에요.</li><li>∠a + ∠b = 180°, ∠b + ∠c = 180°이므로 ∠a = ∠c예요. <b>맞꼭지각의 크기는 서로 같아요.</b></li></ul>'),
    notes: { ask: ['∠a가 커지면 ∠b와 ∠c는 각각 어떻게 변하나요?', '각도기로 재지 않고도 ∠a = ∠c라고 말할 수 있는 까닭은 무엇인가요?', '마주 보고 있기만 하면 모두 맞꼭지각일까요?'], err: ['이웃한 두 각의 크기가 같다고 여김', '한 점에서 마주 보는 각이면 두 직선이 아니어도 맞꼭지각이라고 함'], min: 12 },
    mount(el) { return tabs(el, [['한 번만 재기', chair], ['다리가 휘었다면?', bentChair], ['막대 세 개', threeSticks]]); },
  });
  const chairBase = () => { const svg = M.svg(780, 450); svg.append(AR.scene('mount', { w: 780, h: 450, ground: 330, seed: 5, trees: 0 }), AR.tree(58, 352, 1.15, { kind: 'pine' }), AR.tree(716, 346, 1, { kind: 'pine' }), AR.bush(650, 356, .8)); const who = folk(svg, 'jiu', 108, 432, 172, { look: .7 }), g = s('g'); svg.append(g); return [svg, g, who]; };
  /* 다리 그림: a = 위쪽 각, bend = 한 다리의 아랫부분이 꺾인 정도 */
  const drawChair = (g, a, bend = 0) => {
    M.clear(g); const Lg = 200, O = [390, 425 - Lg * Math.cos(M.rad(a / 2))];
    const r1 = 90 - a / 2, r2 = 90 + a / 2, r3 = 270 - a / 2 + bend, r4 = 270 + a / 2; const e = [r1, r2, r3, r4].map((d) => add(O, dir(d, Math.min(Lg, d > 180 ? (425 - O[1]) / -Math.sin(M.rad(d)) : Lg))));
    [e[2], e[3]].forEach((f) => g.append(AR.shadow(f[0], f[1] + 5, 34))); g.append(M.d3.shadow(400, 432, Lg * Math.sin(M.rad(a / 2)) + 40, 9, .22));
    /* 늘어진 천: 천의 결 위에 주름과 박음질 */
    const [p, q] = [e[1], e[0]], sag = p[1] + 46, d = 'M' + p + ' Q390,' + sag + ' ' + q + ' L' + add(q, [0, -15]) + ' Q390,' + (sag - 19) + ' ' + add(p, [0, -15]) + ' Z';
    g.append(s('path', { d, fill: AR.mat.fabric('#e0633f'), filter: 'url(#jm-sh)' }), s('path', { d, fill: M.d3.face('#ffffff'), opacity: .12 }),
      s('path', { d: 'M' + add(p, [4, -11]) + ' Q390,' + (sag - 15) + ' ' + add(q, [-4, -11]), fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '7 5', opacity: .75 }),
      s('path', { d: 'M' + add(p, [2, -2]) + ' Q390,' + (sag - 3) + ' ' + add(q, [-2, -2]), fill: 'none', stroke: '#5a1608', 'stroke-width': 4, opacity: .28 }));
    return { O, e, Lg };
  };
  const legs = (g, o) => { stick(g, o.e[1], o.O, '#c98f4b', 17); stick(g, o.O, o.e[3], '#c98f4b', 17, false); stick(g, o.e[0], o.O, '#b87a3a', 17); stick(g, o.O, o.e[2], '#b87a3a', 17, false); dotp(g, o.O, '#6d7787', 11); };
  function chair(box) {
    let a = 70, stage = 0; const pickv = {}; const [svg, g, who] = chairBase(); const COLS = { a: C1, b: C2, c: C1, d: C2 };
    const draw = () => {
      const o = drawChair(g, a), v = { a, b: 180 - a, c: a, d: 180 - a }, pr = { a: [0, 1], b: [1, 2], c: [2, 3], d: [3, 0] };
      Object.keys(pr).forEach((k) => sector(g, o.O, o.e[pr[k][0]], o.e[pr[k][1]], 64, stage || k === 'a' ? COLS[k] : '#6b8092', k + (stage || k === 'a' ? ' ' + v[k] + '°' : ' ?'), { gap: k === 'a' || k === 'c' ? 17 : 44, op: .42 }));
      legs(g, o); hd.pos(o.e[0]);
    };
    const hd = handle(svg, C1, '다리 벌리기', (p) => { if (!stage) return; const Lg = 200, x = clamp((p[0] - 390) / Lg, .34, .87); a = clamp(Math.round(2 * M.deg(Math.asin(x))), 40, 120); sl.set(a); draw(); why(); });
    const sl = M.slider({ label: '다리 벌리기 ∠a', min: 40, max: 120, value: a, fmt: (v) => v + '°', onInput: (v) => { a = v; draw(); why(); } });
    const side = h('div', { class: 'col', style: { gap: '10px', minWidth: 0 } }), say = msgBox(), wh = h('div', { class: 'm5-read' }); let eq = 0;
    const why = () => { M.clear(wh); wh.append(rr('∠a + ∠b', a + '° + ' + (180 - a) + '° = 180°'), rr('∠b + ∠c', (180 - a) + '° + ' + a + '° = 180°')); };
    const rows = () => {
      M.clear(side).append(ask('재어 보니 ∠a = ' + a + '°예요. 나머지 세 각은 몇 도일까요?'));
      const opts = [...new Set([a, 180 - a, 90, 180 - 2 * a > 20 ? 180 - 2 * a : 100])].slice(0, 4).sort((x, y) => x - y);
      ['b', 'c', 'd'].forEach((k) => side.append(h('div', { class: 'm5-cards' }, h('b', { style: { fontSize: '1.2rem', minWidth: '2.6rem' } }, '∠' + k), ...opts.map((v) => { const c = card(v + '°', () => { pickv[k] = v; [...c.parentNode.querySelectorAll('.m5-card')].forEach((x) => x.classList.toggle('on', x === c)); }, 'sm'); return c; }))));
      side.append(M.btn('예상 확인하기', check, 'primary'), say); say.say('곧은 다리 하나가 이루는 각은 평각, 180°예요.');
    };
    const check = () => {
      if (!pickv.b || !pickv.c || !pickv.d) { say.say('세 각을 모두 골라 주세요.'); return; }
      const ok = pickv.b === 180 - a && pickv.c === a && pickv.d === 180 - a;
      if (!ok) { who.mood('think', 'think'); say.say(pickv.b !== 180 - a || pickv.d !== 180 - a ? '∠a와 이웃한 각을 다시 봐요. 두 각을 합치면 곧은 다리를 따라 평각이 돼요.' : '∠b를 알면 ∠c도 같은 방법으로 구할 수 있어요.', 'r'); return; }
      M.cheer('한 번만 재고 모두 맞혔어요!'); stage = 1; hd.show(true); draw(); why(); who.mood('cheer', 'happy'); { const o = drawChair(s('g'), a); AR.win(svg, o.O[0], o.O[1]); }
      M.clear(side).append(h('div', { class: 'm5-lab' }, '다리를 벌리거나 오므려 보세요. 두 줄의 합이 늘 180°예요.'), sl.el, wh, ask('두 줄에 똑같이 들어 있는 각은?'), cards(...['∠a', '∠b', '∠c'].map((t, i) => card(t, (e) => { if (i !== 1) { M.shake(e.currentTarget); return; } e.currentTarget.classList.add('ok'); if (!eq) { eq = 1; end.append(find('두 합이 모두 180°이고 ∠b는 함께 들어 있으니, 남은 ∠a와 ∠c가 같아야 해요. <b>맞꼭지각의 크기는 서로 같아요.</b>')); } }))), end);
    };
    const end = h('div'); lay(box, [svg], [side]); hd.show(false); rows(); draw();
  }
  function bentChair(box) {
    let a = 80, bd = 0, seen = false; const [svg, g, who] = chairBase(); const read = h('div', { class: 'm5-read' }), end = h('div');
    const draw = () => {
      const o = drawChair(g, a, bd), v = [a, 180 - a + bd, a - bd, 180 - a], pr = [[0, 1], [1, 2], [2, 3], [3, 0]];
      pr.forEach((p, i) => sector(g, o.O, o.e[p[0]], o.e[p[1]], 64, i % 2 ? C2 : C1, 'abcd'[i] + ' ' + v[i] + '°', { gap: i % 2 ? 44 : 17, op: .42 })); if (bd) line(g, o.O, add(o.O, dir(270 - a / 2, 190)), C1, 3, { 'stroke-dasharray': '9 9' }); legs(g, o);
      M.clear(read).append(rr('∠a', a + '°', bd ? '' : 'same'), rr('∠c', (a - bd) + '°', bd ? '' : 'same'), rr('∠a + ∠b', (180 + bd) + '°', bd ? '' : 'same'));
      M.clear(end); who.mood(bd ? 'think' : 'stand', bd ? 'think' : 'smile'); if (bd) { seen = true; end.append(find('휜 다리는 한 직선이 아니라서 ∠a + ∠b가 <b>평각이 아니에요</b>. 두 직선이 만나서 생긴 각이 아니므로 ∠a와 ∠c는 마주 보고 있어도 <b>맞꼭지각이 아니에요</b>.')); } else if (seen) end.append(find('다리가 다시 곧아지니 ∠a = ∠c예요. 맞꼭지각은 <b>두 직선</b>이 만날 때 생겨요.'));
    };
    lay(box, [svg], [ask('다리 하나가 가운데에서 휘었어요. 마주 보는 ∠a와 ∠c는 여전히 같을까요?'), M.slider({ label: '휜 정도', min: 0, max: 30, step: 5, value: 0, fmt: (v) => v + '°', onInput: (v) => { bd = v; draw(); } }).el, M.slider({ label: '∠a', min: 60, max: 120, step: 5, value: a, fmt: (v) => v + '°', onInput: (v) => { a = v; draw(); } }).el, read, end]); draw();
  }
  function threeSticks(box) {
    let p = 50, q = 60, ok = 0, done = false; const svg = M.svg(780, 450); wood(svg); const g = s('g'); svg.append(g); const O = [390, 225], say = msgBox(), cb = h('div'), st = h('div', { class: 'm5-lab' });
    const draw = () => {
      M.clear(g); const d = [12, 12 + p, 12 + p + q, 192, 192 + p, 192 + p + q], e = d.map((t) => add(O, dir(t, 205))), x = 180 - p - q;
            sector(g, O, e[0], e[1], 88, C2, p + '°', { gap: 36, op: .45 }); sector(g, O, e[4], e[5], 88, C3, q + '°', { gap: 32, op: .45 }); sector(g, O, e[2], e[3], 88, C1, done ? '∠x = ' + x + '°' : 'x', { gap: done ? 58 : 28, op: .5 });
      if (done) sector(g, O, e[1], e[2], 88, C3, q + '°', { gap: 32, op: .2 });
      [['#c98f4b', 0], ['#a9683a', 1], ['#8a9a5b', 2]].forEach(([c, i]) => stick(g, e[i], e[i + 3], c, 15)); dotp(g, O, '#5f6b7c', 11);
    };
    const next = () => {
      done = false; p = M.rand(7, 13) * 5; q = M.rand(7, 12) * 5; if (p === q || 180 - p - q < 25 || p + q === 90 || [p, q].includes(180 - p - q)) return next(); const x = 180 - p - q;
      const op = [x, p + q, p, q].sort((a, b) => a - b); M.clear(cb).append(cards(...op.map((v) => card(v + '°', (e) => { if (done) return; if (v !== x) { M.shake(e.currentTarget); say.say('초록 각의 맞꼭지각을 위쪽에서 찾아보세요. 파란 각, 그 각, ∠x가 나란히 모여 평각이 돼요.', 'r'); return; } done = true; ok++; e.currentTarget.classList.add('ok'); M.cheer('정답!'); AR.win(svg, O[0], O[1], { r: 190 }); say.say('맞꼭지각의 크기는 서로 같으므로 ' + p + '° + ' + q + '° + ∠x = 180°, 즉 ∠x = ' + x + '°예요.', 'g'); st.textContent = '맞힌 문제 ' + ok + '개'; draw(); }))));
      say.say('막대 세 개가 한 점에서 만나요.'); draw();
    };
    lay(box, [svg], [ask('∠x의 크기는 몇 도일까요?'), cb, say, st, M.btn('다른 문제', () => next())]); next();
  }

  /* ========== 3. 뜨거운 모래밭 : 수선의 발, 거리 ========== */
  M.reg('g1u5a3', {
    unit: U, sec: 1, order: 2, page: 151, kind: 'op', title: '뜨거운 모래밭: 물가까지 가장 짧은 길',
    scene: { icon: '⊥', tag: '한여름 바닷가', html: '맨발로 모래밭에 서 있는데 발이 너무 뜨거워요. <b>가장 적게 밟고</b> 물가에 닿아야 해요. 물가는 곧은 선이지만 비스듬할 때도 있어요. 깃발을 꽂고 달려 봐요.', q: '물가의 어느 곳을 향해 달려야 가장 짧을까?' },
    concept: li('<ul><li>두 직선의 교각이 직각일 때 두 직선은 <b>직교</b>한다고 하고 기호 ⊥로 나타내요. 직교하는 두 직선은 서로 수직이고, 한 직선은 다른 직선의 <b>수선</b>이에요.</li><li>직선 l 위에 있지 않은 점 P에서 l에 수선을 그어 생기는 교점 H가 <b>수선의 발</b>이에요.</li><li>점 P와 직선 l 위의 점을 잇는 선분 중 ' + sg('PH') + '가 가장 짧아요. 이 길이가 점 P와 직선 l 사이의 <b>거리</b>예요.</li><li>선분 AB의 중점을 지나고 선분 AB에 수직인 직선이 선분 AB의 <b>수직이등분선</b>이에요.</li></ul>'),
    notes: { ask: ['바로 아래로 달리는 길이 언제나 가장 짧을까요?', '가장 짧은 길과 물가 사이의 각은 몇 도인가요?', '점과 직선 사이의 거리를 잴 때 자를 어떻게 놓아야 할까요?'], err: ['화면이나 종이의 아래쪽 방향을 무조건 수선이라고 여김', '비스듬한 선분의 길이를 점과 직선 사이의 거리라고 함'], min: 12 },
    mount(el) { return tabs(el, [['물가로 달리기', beach], ['모눈에서 거리 재기', gridDist]]); },
  });
  function beach(box, run) {
    const K = 32, SETS = [[-14, [330, 90]], [18, [470, 80]], [-24, [270, 110]], [9, [420, 70]], [24, [540, 100]]]; let si = 0, u = 5.5, wins = 0, ang = false, runT = null, tries = [], done = false;
    const svg = M.svg(780, 450); back(svg, 780, 450, [[0, '#fdebc0'], [1, '#ecc67e']]); for (let i = 0; i < 90; i++) svg.append(s('ellipse', { cx: (i * 131) % 773 + 3, cy: (i * 79) % 437 + 5, rx: 1.6 + i % 3, ry: 1.1, fill: i % 4 ? '#c79a52' : '#fff6dc', opacity: .5 }));
    { const tw = s('g', { transform: 'translate(92,62) rotate(-14)' }); tw.append(s('rect', { x: -50, y: -24, width: 100, height: 48, rx: 5, fill: AR.mat.fabric('#3a9bd8'), filter: 'url(#jm-sh)' }), s('path', { d: 'M-28,-24 v48 M28,-24 v48', stroke: '#fff', 'stroke-width': 9, opacity: .85 })); const pa = s('g', { transform: 'translate(690,72)' }); pa.append(s('ellipse', { cx: 16, cy: 20, rx: 58, ry: 52, fill: '#0d1e35', opacity: .2, filter: 'url(#jm-blur)' })); for (let i = 0; i < 8; i++) { const p = (t) => [Math.cos(M.rad(t)) * 54, Math.sin(M.rad(t)) * 54]; pa.append(s('path', { d: 'M0,0 L' + p(i * 45) + ' A54,54 0 0 1 ' + p(i * 45 + 45) + ' Z', fill: M.d3.face(i % 2 ? '#ffffff' : '#ef6a57') })); } pa.append(s('circle', { r: 54, fill: 'url(#ja-vig)' }), s('circle', { r: 5, fill: M.d3.ball('#ffd66b') })); svg.append(tw, pa); }
    const sea = nid(); svg.append(s('defs', null, grad(sea, [[0, '#8fe0e6'], [.25, '#3fb2cf'], [1, '#1f79ab']]))); const g = s('g'), front = s('g'); svg.append(g, front); const kid = folk(front, 'minjun', 0, 0, 76); let rest = 0;
    const geo = () => { const [t, P] = SETS[si], d = dir(-t), c = [390, 310], H = add(c, mul(d, dot(sub(P, c), d))); return { P, d, H }; };
    const at = (v) => { const o = geo(); return add(o.H, mul(o.d, v * K)); }, lim = () => { const o = geo(); return [Math.ceil(((36 - o.H[0]) / o.d[0] / K) * 2) / 2, Math.floor(((744 - o.H[0]) / o.d[0] / K) * 2) / 2]; };
    /* 달리는 사람: 걸음은 길이에 맞춰 바뀐다 */
    const person = (p, step, to) => { kid.to(p[0], p[1]); const w = kid.who; if (runT != null) { w.pose('walk', step); w.look(to[0] > p[0] + 8 ? .8 : to[0] < p[0] - 8 ? -.8 : 0); } else if (rest) { w.pose('cheer'); w.look(0); } else { w.pose('stand'); w.look(0); } w.face(rest ? 'happy' : 'smile'); };
    const draw = () => {
      M.clear(g); const o = geo(), a = add(o.H, mul(o.d, -900)), b = add(o.H, mul(o.d, 900)), Q = at(u);
      poly(g, [a, b, [b[0], 900], [a[0], 900]], { fill: 'url(#' + sea + ')' }); [[46, 3, .3], [27, 4, .42], [5, 11, .8]].forEach(([dy, w, op]) => { let dd = 'M' + add(a, [0, dy]); for (let t = 40; t <= 1800; t += 40) { const p = add(add(a, [0, dy]), mul(o.d, t)), m = add(add(a, [0, dy + (t / 40 % 2 ? 6 : -4)]), mul(o.d, t - 20)); dd += ' Q' + m + ' ' + p; } g.append(s('path', { d: dd, fill: 'none', stroke: '#fff', 'stroke-width': w, opacity: op })); }); line(g, a, b, '#176a94', 4); const lp = at(lim()[1] - .5); T(g, lp[0], lp[1] + 34, 'l', { sz: 28, c: '#fff', halo: '#176a94' });
      tries.forEach((t) => { line(g, o.P, at(t.u), t.best ? C3 : '#a9793f', t.best ? 6 : 4, { 'stroke-dasharray': t.best ? 'none' : '3 11' }); });
      line(g, o.P, Q, C1, 4, { 'stroke-dasharray': '12 9' });
      if (ang) { const far = add(Q, mul(o.d, u > 0 ? -60 : 60)); if (Math.abs(u) > .01) { const an = Math.round(M.deg(Math.acos(Math.abs(u) * K / dist(o.P, Q)))); sector(g, Q, o.P, far, 42, C4, an + '°', { gap: 26 }); } else right(g, Q, o.P, add(Q, o.d), 22, C3); }
      dotp(g, o.P, '#7a4a20', 7); T(g, o.P[0] + 30, o.P[1] + 8, 'P', { a: 'start', sz: 26, halo: '#fbe6b4' });
      if (done) T(g, o.H[0] - o.d[1] * -34, o.H[1] + 40, 'H', { sz: 28, c: '#fff', halo: '#176a94' });
      g.append(AR.shadow(Q[0], Q[1], 13)); stick(g, Q, add(Q, [0, -50]), '#8a5a34', 5, false); g.append(s('path', { d: 'M' + add(Q, [2, -52]) + ' q10,-6 18,0 t18,0 v20 q-9,6 -18,0 t-18,0 Z', fill: M.d3.face(C5, 'h'), filter: 'url(#jm-sh)' }));
      hd.pos(add(Q, [0, 0])); hd.show(!runT); person(lerp(o.P, Q, runT ?? rest), (runT || 0) * dist(o.P, Q) / 44, Q);
    };
    const set = (v) => { if (run.busy()) return; const [a, b] = lim(); u = clamp(Math.round(v * 2) / 2, a, b); rest = 0; sl.set(u - a); draw(); };
    const hd = handle(svg, C1, '깃발', (p) => { const o = geo(); set(dot(sub(p, o.H), o.d) / K); });
    const sl = M.slider({ label: '깃발 옮기기', min: 0, max: 20, step: .5, value: 10, fmt: () => '', onInput: (v) => set(v + lim()[0]) });
    const log = h('div', { class: 'm5-read' }), say = msgBox(), end = h('div'), btnA = card('물가와 이루는 각 보기', () => { ang = !ang; btnA.classList.toggle('on', ang); draw(); });
    const go = () => {
      if (run.busy()) return; const o = geo(), dd = dist(o.P, at(u)) / K; runT = 0; rest = 0;
      run(900, (t) => { runT = t; draw(); }, () => {
        runT = null; const best = Math.abs(u) < .01, Z = at(u); rest = best ? 1 : 0; AR.burst(svg, Z[0], Z[1], { kind: 'drop', n: best ? 18 : 9, spread: best ? 90 : 50 }); if (best) AR.win(svg, Z[0], Z[1]); if (!tries.some((t) => t.u === u)) tries.push({ u, d: dd, best }); if (tries.length > 6) tries.shift(); const mn = Math.min(...tries.map((t) => t.d));
        M.clear(log); tries.slice(-5).forEach((t, i) => log.append(rr('달린 길 ' + (i + 1), '약 ' + n1(t.d) + ' m', t.d === mn ? 'same' : '')));
        if (tries.length >= 2) btnA.disabled = false;
        if (best) { if (!done) { done = true; wins++; ang = true; btnA.classList.add('on'); btnA.disabled = false; M.cheer('가장 짧은 길이에요!'); say.say('물가와 <b>직각</b>으로 만나요. 이 점 H가 점 P에서 직선 l에 내린 수선의 발이에요.', 'g'); if (wins >= 2) M.clear(end).append(find('물가가 어느 쪽으로 기울어도 가장 짧은 길은 물가와 <b>직각</b>을 이루었어요. 이 길이가 점 P와 직선 l 사이의 <b>거리</b>예요.')); else M.clear(end).append(find('물가가 다르게 기울어도 그럴까요? <b>다른 물가</b>에서도 해 보세요.')); } }
        else say.say(tries.length < 2 ? '깃발을 옮겨 더 짧은 길을 찾아보세요.' : '더 짧은 길이 있어요. 각 보기를 켜고 깃발을 옮기며 각이 몇 도가 되는지 살펴보세요.'); draw();
      });
    };
    const fresh = (i) => { run.clear(); si = i; tries = []; done = false; ang = false; runT = null; btnA.disabled = true; btnA.classList.remove('on'); M.clear(log).append(rr('달린 길', '아직 없어요')); const [a, b] = lim(); sl.input.max = b - a; u = si % 2 ? -4 : 5.5; set(u); say.say('어디가 가장 가까울지 눈으로 먼저 정하고 달려 보세요.'); };
    lay(box, [svg, sl.el, cards(M.btn('깃발까지 달리기', go, 'primary'), btnA, M.btn('다른 물가', () => fresh((si + 1) % SETS.length)))], [log, say, end]); fresh(0);
  }
  function gridDist(box) {
    const K = 44, X = (x) => 38 + x * K, Y = (y) => 424 - y * K; let P, L, ver, H = null, ok = 0, ans = false; const svg = M.svg(780, 450); wood(svg); sheet(svg, 18, 14, 744, 424); const gr = s('g', { 'data-flat': 1 }); svg.append(gr);
    for (let i = 0; i <= 16; i++) line(gr, [X(i), Y(9)], [X(i), Y(0)], '#b7d0e6', 1.5); for (let i = 0; i <= 9; i++) line(gr, [X(0), Y(i)], [X(16), Y(i)], '#b7d0e6', 1.5);
    const g = s('g'); svg.append(g); const say = msgBox(), cb = h('div'), st = h('div', { class: 'm5-lab' });
    const draw = () => { M.clear(g); if (ver) { line(g, [X(L), Y(9) + 2], [X(L), Y(0) - 2], C2, 6); T(g, X(L) + 22, Y(0) - 14, 'l', { sz: 28, c: C2 }); } else { line(g, [X(0), Y(L)], [X(16), Y(L)], C2, 6); T(g, X(16) - 20, Y(L) - 14, 'l', { sz: 28, c: C2 }); } if (H) { line(g, [X(P[0]), Y(P[1])], [X(H[0]), Y(H[1])], ans ? C3 : C5, 5, ans ? {} : { 'stroke-dasharray': '9 8' }); if (ans) right(g, [X(H[0]), Y(H[1])], [X(P[0]), Y(P[1])], ver ? [X(H[0]), Y(H[1] + (H[1] > 7 ? -1 : 1))] : [X(H[0] + 1), Y(H[1])], 16, C3); dotp(g, [X(H[0]), Y(H[1])], ans ? C3 : C5, 11); if (ans) T(g, X(H[0]) + (ver ? (P[0] > L ? -24 : 24) : 0), Y(H[1]) + (ver ? 34 : (P[1] > L ? 34 : -18)), 'H', { sz: 26, c: C3 }); } dotp(g, [X(P[0]), Y(P[1])], C1, 12); T(g, X(P[0]) + 24, Y(P[1]) - 14, 'P', { sz: 28, c: C1 }); };
    const hit = (e) => { if (ans) return; const p = M.svgPt(svg, e), x = clamp(Math.round((p.x - 38) / K), 0, 16), y = clamp(Math.round((424 - p.y) / K), 0, 9); H = [x, y]; const on = ver ? x === L : y === L, good = on && (ver ? y === P[1] : x === P[0]); if (!on) say.say('수선의 발은 직선 l 위에 있어야 해요.', 'r'); else if (!good) say.say('선분과 직선 l이 이루는 각이 직각이 아니에요. 옮겨 볼까요?', 'r'); else { ans = true; AR.burst(svg, X(H[0]), Y(H[1]), { kind: 'star', n: 9, spread: 70 }); say.say('수선의 발 H를 찾았어요. 점 P와 직선 l 사이의 거리는 몇 칸일까요?', 'g'); choices(); } draw(); };
    M.keyPoint(svg); svg.addEventListener('click', hit);
    const choices = () => { const d = ver ? Math.abs(P[0] - L) : Math.abs(P[1] - L), op = [...new Set([d, ver ? P[0] : P[1], d + 1])]; if (op.length < 3) op.push(d + 2); op.sort((a, b) => a - b); let solved = false; M.clear(cb).append(cards(...op.map((v) => card(String(v) + '칸', (e) => { if (solved) return; if (v !== d) { M.shake(e.currentTarget); say.say('P에서 H까지 칸을 세어 보세요.', 'r'); return; } solved = true; ok++; e.currentTarget.classList.add('ok'); M.cheer('정답!'); AR.win(svg, (X(P[0]) + X(H[0])) / 2, (Y(P[1]) + Y(H[1])) / 2); st.textContent = '맞힌 문제 ' + ok + '개'; say.say('거리는 ' + sg('PH') + '의 길이인 ' + d + '칸이에요.', 'g'); })))); };
    const next = () => { ver = Math.random() < .5; ans = false; H = null; M.clear(cb); if (ver) { L = M.rand(4, 11); do P = [M.rand(1, 14), M.rand(2, 7)]; while (Math.abs(P[0] - L) < 2); } else { L = M.rand(2, 6); do P = [M.rand(2, 13), M.rand(1, 8)]; while (Math.abs(P[1] - L) < 2); } say.say('모눈의 선이 만나는 곳을 눌러 수선의 발을 찍어 보세요.'); draw(); };
    lay(box, [svg], [ask('점 P에서 직선 l에 내린 수선의 발을 찍어 보세요.'), say, cb, st, M.btn('다른 문제', next)]); next();
  }

  /* ========== 4. 유리 상자 : 공간에서 위치 관계 ========== */
  M.reg('g1u5a4', {
    unit: U, sec: 2, order: 1, page: 155, kind: 'op', title: '유리 상자 돌리기: 만나지도 나란하지도 않은 모서리',
    scene: { icon: '◇', tag: '과학관 전시 준비', html: '투명한 상자의 모서리마다 색 테이프를 붙여요. 그림에서는 두 모서리가 <b>서로 만나는 것처럼</b> 보일 때가 있어요. 상자를 돌려서 정말 만나는지 확인해요.', q: '만나지도 않고 평행하지도 않은 두 모서리가 있을까?' },
    concept: li('<ul><li>한 평면 위의 두 직선은 한 점에서 만나거나, 일치하거나, <b>평행</b>해요. 평행은 기호 ∥로 나타내요.</li><li>공간에서는 만나지도 않고 평행하지도 않은 두 직선이 있어요. 이런 두 직선은 <b>꼬인 위치</b>에 있다고 해요. 꼬인 위치에 있는 두 직선은 한 평면 위에 있지 않아요.</li><li>공간에서 직선은 평면과 <b>한 점에서 만나거나</b>, 평면에 <b>포함되거나</b>, 평면과 <b>평행</b>해요.</li></ul>'),
    notes: { ask: ['그림에서 겹쳐 보이는 두 모서리가 정말 만나는지 어떻게 확인했나요?', '어느 방향에서 봐도 늘 나란한 모서리는 어떤 것인가요?', '교실에서 꼬인 위치에 있는 두 선을 찾아볼까요?'], err: ['만나지 않으면 모두 평행하다고 여김 (공간에서는 꼬인 위치도 있음)', '그림에서 엇갈려 보이는 모서리를 만난다고 판단함'], min: 15 },
    mount(el) { return tabs(el, [['모서리와 모서리', (b, r) => solidLab(b, r, 'e')], ['모서리와 면', (b, r) => solidLab(b, r, 'f')]]); },
  });
  const SOLID = {
    box: { name: '직육면체', v: { A: [-3, 2, -2], B: [3, 2, -2], C: [3, 2, 2], D: [-3, 2, 2], E: [-3, -2, -2], F: [3, -2, -2], G: [3, -2, 2], H: [-3, -2, 2] }, f: ['ABCD', 'EFGH', 'ABFE', 'BCGF', 'CDHG', 'DAEH'], e: 'AB BC CD DA EF FG GH HE AE BF CG DH' },
    pri: { name: '삼각기둥', v: { A: [-2.6, 2.1, -1.7], B: [2.6, 2.1, -1.7], C: [0.2, 2.1, 2.3], D: [-2.6, -2.1, -1.7], E: [2.6, -2.1, -1.7], F: [0.2, -2.1, 2.3] }, f: ['ABC', 'DEF', 'ABED', 'BCFE', 'CADF'], e: 'AB BC CA DE EF FD AD BE CF' },
    pyr: { name: '사각뿔', v: { O: [0, 2.7, 0], A: [-2.5, -1.9, -2.5], B: [2.5, -1.9, -2.5], C: [2.5, -1.9, 2.5], D: [-2.5, -1.9, 2.5] }, f: ['ABCD', 'OAB', 'OBC', 'OCD', 'ODA'], e: 'AB BC CD DA OA OB OC OD' },
  };
  const v3 = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* 계산으로 판단: 0 만난다, 1 평행, 2 꼬인 위치 */
  const relE = (S, a, b) => { const p = S.v[a[0]], q = S.v[b[0]], u = v3(p, S.v[a[1]]), w = v3(q, S.v[b[1]]), c = x3(u, w); if (Math.hypot(...c) < 1e-9) return 1; return Math.abs(d3(c, v3(p, q))) < 1e-9 ? 0 : 2; };
  /* 0 포함된다, 1 한 점에서 만난다, 2 평행 */
  const relF = (S, f, b) => { const p = S.v[f[0]], n = x3(v3(p, S.v[f[1]]), v3(p, S.v[f[2]])), w = v3(S.v[b[0]], S.v[b[1]]); if (Math.abs(d3(n, w)) > 1e-9) return 1; return Math.abs(d3(n, v3(p, S.v[b[0]]))) < 1e-9 ? 0 : 2; };
  function solidLab(box, run, mode) {
    const ED = mode === 'e', KIND = ED ? [['한 점에서 만나요', C2], ['평행해요', C3], ['꼬인 위치예요', C4]] : [['면에 포함돼요', C5], ['한 점에서 만나요', C2], ['면과 평행해요', C3]];
    let S = SOLID.box, base = ED ? 'AB' : 'ABCD', yaw = ED ? 28 : 35, pit = 24, brush = ED ? 2 : 0, paint = {}, lock = {}, ext = false, last = null;
    const es = () => S.e.split(' ').filter((e) => !ED || e !== base), rel = (e) => (ED ? relE(S, base, e) : relF(S, base, e));
    const svg = M.svg(780, 450); back(svg, 780, 450, [[0, '#24324a'], [.6, '#3f5677'], [1, '#2a3a54']]); svg.append(s('ellipse', { cx: 390, cy: 215, rx: 330, ry: 210, fill: 'url(#ja-sun)', opacity: .2, 'data-d3': 1 }), s('rect', { x: 0, y: 398, width: 780, height: 52, fill: AR.mat.wood('#6b5138') }), s('rect', { x: 0, y: 398, width: 780, height: 3, fill: '#fff', opacity: .3 }), AR.shadow(390, 424, 190)); const who = folk(svg, 'haneul', 706, 440, 158, { look: -.7 }); const g = s('g'); svg.append(g);
    const pj = (p) => { const y = M.rad(yaw), t = M.rad(pit), x1 = p[0] * Math.cos(y) + p[2] * Math.sin(y), z1 = -p[0] * Math.sin(y) + p[2] * Math.cos(y), y2 = p[1] * Math.cos(t) - z1 * Math.sin(t), z2 = p[1] * Math.sin(t) + z1 * Math.cos(t); return [390 + x1 * 54, 222 - y2 * 54, z2]; };
    const nmE = (e) => (ED ? '모서리 ' : '') + e;
    const draw = () => {
      M.clear(g); const V = {}; Object.keys(S.v).forEach((k) => (V[k] = pj(S.v[k])));
      S.f.map((f) => ({ f, z: [...f].reduce((a, c) => a + V[c][2], 0) / f.length })).sort((a, b) => a.z - b.z).forEach(({ f }) => poly(g, [...f].map((c) => V[c]), f === base && !ED ? { fill: GOLD, 'fill-opacity': .6 } : { fill: AR.mat.glass('#bfe3ff'), 'fill-opacity': .22, stroke: '#e8f6ff', 'stroke-opacity': .18 }));
      if (ext && ED) [base, last].forEach((e, i) => { if (!e) return; const a = V[e[0]], b = V[e[1]], d = sub(b, a); if (len(d) < 3) return; line(g, add(a, mul(unit(d), -900)), add(b, mul(unit(d), 900)), i ? '#ffffff' : '#ffd766', 3, { 'stroke-dasharray': '5 11', opacity: .75 }); });
      S.e.split(' ').map((e) => ({ e, z: (V[e[0]][2] + V[e[1]][2]) / 2 })).sort((a, b) => a.z - b.z).forEach(({ e, z }) => {
        const a = V[e[0]], b = V[e[1]], isB = ED && e === base, k = paint[e], w = 10 + z * 1.1, c = isB ? '#ffc93c' : k != null ? M.mixColor(KIND[k][1], '#ffffff', .18) : '#a9b8c9';
        line(g, a, b, M.mixColor(c, '#000000', .55), w + 4); line(g, a, b, c, w); line(g, add(a, [-w * .16, -w * .2]), add(b, [-w * .16, -w * .2]), '#ffffff', w * .22, { opacity: .7 });
        if (e === last) line(g, a, b, '#ffffff', w + 12, { opacity: .25 });
        if (!isB) g.append(s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#000', 'stroke-opacity': 0, 'stroke-width': 28, 'stroke-linecap': 'round', 'data-e': e, style: 'cursor:pointer' }));
      });
      const c = pj([0, 0, 0]); const lbs = []; Object.keys(V).sort((a, b) => V[b][2] - V[a][2]).forEach((k) => { const p = V[k]; dotp(g, p, '#eef4fb', 8); let u = sub(p, c); if (len(u) < 40) u = [0, -1]; u = unit(u); const q = [p[0] + u[0] * 27, p[1] + u[1] * 25 + 9], o = lbs.find((x) => dist(x.q, q) < 20); if (o) o.t += ', ' + k; else lbs.push({ q, t: k, a: u[0] }); }); /* 겹쳐 보이는 꼭짓점은 앞쪽부터 함께 적는다 */ lbs.forEach((x) => { const many = x.t.length > 1; T(g, x.q[0] + (many ? (x.a > 0 ? -9 : 9) : 0), x.q[1], x.t, { a: many ? (x.a > 0 ? 'start' : 'end') : 'middle', sz: 26, c: '#fff', halo: '#1c2739' }); });
    };
    let dn = null;
    M.keyPoint(svg); svg.addEventListener('pointerdown', (e) => { dn = { x: e.clientX, y: e.clientY, yaw, pit, mv: false, e: e.target.getAttribute && e.target.getAttribute('data-e'), id: e.pointerId }; });
    svg.addEventListener('pointermove', (e) => { if (!dn || e.pointerId !== dn.id) return; const dx = e.clientX - dn.x, dy = e.clientY - dn.y; if (!dn.mv && Math.hypot(dx, dy) < 7) return; if (!dn.mv) { dn.mv = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} } yaw = dn.yaw + dx * .5; pit = clamp(dn.pit + dy * .4, -80, 88); sy.set(((yaw % 360) + 360) % 360); draw(); });
    const up = (e) => { if (dn && !dn.mv && e.type === 'pointerup' && dn.e) tap(dn.e); dn = null; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    const turn = (y, p) => { const a = yaw, b = pit; let d = ((y - a) % 360 + 540) % 360 - 180; run(700, (t) => { yaw = a + d * t; pit = b + (p - b) * t; sy.set(((yaw % 360) + 360) % 360); draw(); }); };
    const sy = M.slider({ label: '상자 돌리기', min: 0, max: 360, value: yaw, fmt: (v) => v + '°', onInput: (v) => { yaw = v; draw(); } });
    const say = msgBox(), bb = h('div', { class: 'm5-slots' }), chips = h('div', { class: 'm5-cards' }), end = h('div'), title = ask('');
    const brushes = () => { M.clear(bb); KIND.forEach(([t, c], i) => bb.append(card('<i class="m5-dotc" style="--c:' + c + '"></i>' + t, () => { brush = i; brushes(); }, brush === i ? 'on' : ''))); };
    const chip = () => { M.clear(chips); es().forEach((e) => { const k = paint[e]; const c = card(e, () => tap(e), 'sm'); if (k != null) { c.style.background = KIND[k][1]; c.style.color = '#fff'; } if (lock[e]) c.style.outline = '3px solid #7cc79c'; chips.append(c); }); };
    const tap = (e) => { if (ED && e === base) return; last = e; if (!lock[e]) { if (paint[e] === brush) delete paint[e]; else paint[e] = brush; } chip(); draw(); };
    const HINT = ED ? ['꼭짓점을 함께 쓰는 모서리가 섞여 있어요.', '어느 방향에서 봐도 늘 나란한 모서리가 섞여 있어요.', '만나지도 나란하지도 않은 모서리가 섞여 있어요. 돌려서 확인해 보세요.'] : ['노란 면 위에 놓인 모서리가 섞여 있어요.', '노란 면과 꼭짓점 하나에서 만나는 모서리가 섞여 있어요.', '늘여도 노란 면과 만나지 않는 모서리가 섞여 있어요.'];
    const check = () => {
      const bad = [], all = es(); let n = 0; all.forEach((e) => { if (paint[e] == null) return; if (paint[e] === rel(e)) { lock[e] = 1; n++; } else { bad.push(e); delete paint[e]; } }); chip(); draw();
      who.mood(bad.length ? 'think' : 'stand', bad.length ? 'think' : 'smile'); if (bad.length) { say.say('색이 지워진 모서리: ' + bad.join(', ') + '<br>' + HINT[rel(bad[0])], 'r'); return; }
      if (n < all.length) { say.say(n ? '지금까지 모두 맞아요. 아직 색이 없는 모서리가 ' + (all.length - n) + '개 남았어요.' : '모서리를 눌러 색을 칠해 보세요.', n ? 'g' : ''); return; }
      const ct = [0, 1, 2].map((i) => all.filter((e) => rel(e) === i).length); M.cheer('모든 모서리를 나누었어요!'); who.mood('cheer', 'happy'); AR.win(svg, 390, 222, { r: 210 }); say.say('');
      M.clear(end).append(find((ED ? '모서리 ' + base + '와 한 점에서 만나는 모서리 ' + ct[0] + '개, 평행한 모서리 ' + ct[1] + '개, <b>꼬인 위치에 있는 모서리 ' + ct[2] + '개</b>예요. 만나지 않는다고 해서 모두 평행한 것은 아니에요.' : '면 ' + base + '에 포함되는 모서리 ' + ct[0] + '개, 한 점에서 만나는 모서리 ' + ct[1] + '개, 평행한 모서리 ' + ct[2] + '개예요.')));
    };
    const fresh = () => { paint = {}; lock = {}; last = null; who.mood('stand', 'smile'); M.clear(end); title.innerHTML = ED ? '노란 <b>모서리 ' + base + '</b>를 기준으로 나머지 모서리를 나누어 색칠해요.' : '노란 <b>면 ' + base + '</b>를 기준으로 모서리를 나누어 색칠해요.'; say.say('색을 고르고 상자의 모서리나 아래 이름을 누르세요.'); chip(); draw(); };
    const other = () => { const l = ED ? S.e.split(' ') : S.f; let b; do b = M.pick(l); while (b === base); base = b; fresh(); };
    const kinds = M.seg(Object.keys(SOLID).map((k) => ({ label: SOLID[k].name, value: k })), 'box', (k) => { S = SOLID[k]; base = ED ? S.e.split(' ')[0] : S.f[0]; fresh(); });
    const exB = card('길게 늘여 보기', () => { ext = !ext; exB.classList.toggle('on', ext); if (ext && !last) say.say('모서리를 하나 누르면 기준 모서리와 함께 늘여서 보여 줘요.'); draw(); });
    lay(box, [svg, sy.el, h('div', { class: 'm5-cards' }, M.btn('위에서', () => turn(0, 88), 'sm'), M.btn('앞에서', () => turn(0, 0), 'sm'), M.btn('비스듬히', () => turn(28, 24), 'sm'), ED ? exB : null), kinds], [title, bb, chips, cards(M.btn('확인하기', check, 'primary'), M.btn(ED ? '기준 모서리 바꾸기' : '기준 면 바꾸기', other)), say, end]);
    brushes(); fresh();
  }

  /* ========== 5. 비스듬한 주차 칸 : 동위각, 엇각, 평행선 ========== */
  M.reg('g1u5a5', {
    unit: U, sec: 3, order: 1, page: 161, kind: 'op', title: '비스듬한 주차 칸: 각 하나로 나란히 긋기',
    scene: { icon: 'P', tag: '주차장 바닥 칠하기', html: '벽을 따라 <b>비스듬한 주차 칸</b>을 그려요. 줄이 조금만 틀어져도 차가 줄에 걸려요. 바닥이 넓어서 두 줄 사이의 폭을 끝까지 재기는 어렵고, 손에는 각도기뿐이에요.', q: '벽과 이루는 각만 재고도 두 줄을 나란하게 그을 수 있을까?' },
    concept: li('<ul><li>두 직선이 다른 한 직선과 만나서 생기는 8개의 교각 중 서로 <b>같은 위치</b>에 있는 두 각이 <b>동위각</b>, 서로 <b>엇갈린 위치</b>에 있는 두 각이 <b>엇각</b>이에요.</li><li>두 직선이 <b>평행하면</b> 동위각의 크기는 같고, 엇각의 크기도 같아요.</li><li>거꾸로 동위각의 크기가 같거나 엇각의 크기가 같으면 두 직선은 <b>평행</b>해요.</li><li>동위각과 엇각은 <b>위치</b>의 이름이에요. 두 직선이 평행하지 않으면 크기가 서로 달라요.</li></ul>'),
    notes: { ask: ['1°만 틀어져도 두 줄이 만난다면, 그 까닭을 설명할 수 있나요?', '동위각의 크기가 같으면 엇각의 크기도 같아지는 까닭을 맞꼭지각으로 말해 볼까요?', '꺾인 길 문제에서 보조선은 왜 평행하게 그었을까요?'], err: ['두 직선이 평행하지 않아도 동위각의 크기가 같다고 여김', '엇각을 두 직선의 바깥쪽에서 찾음'], min: 15 },
    mount(el) { return tabs(el, [['각의 자리 찾기', seatFind], ['나란히 긋기', parking], ['꺾인 길의 각', bentRoad]]); },
  });
  function seatFind(box) {
    let q, ok = 0, st = 0, sol = false, t1, t2, tn; const svg = M.svg(780, 450); M.d3.ensure(); svg.append(s('rect', { x: 0, y: 0, width: 780, height: 450, rx: 14, fill: AR.mat.grass('#8cc676') }), s('rect', { x: 0, y: 0, width: 780, height: 450, rx: 14, fill: 'url(#ja-vig)' })); const g = s('g'); svg.append(g, AR.house(118, 268, 1), AR.tree(196, 272, .9), AR.bush(58, 276, .6), AR.tree(682, 270, 1), AR.house(610, 266, .9, { roof: '#3f86c9' })); const walker = folk(svg, 'minjun', 262, 274, 62, { look: .7 }); const N = 'abcdefgh', PAIR = { 동위각: { a: 'e', b: 'f', c: 'g', d: 'h', e: 'a', f: 'b', g: 'c', h: 'd' }, 엇각: { b: 'h', c: 'e', h: 'b', e: 'c' } };
    const say = msgBox(), title = ask(''), btns = h('div', { class: 'm5-cards' }), sc = h('div', { class: 'm5-lab' });
    const draw = () => {
      M.clear(g); const un = dir(tn), K1 = add([390, 225], mul(un, 108 / Math.sin(M.rad(tn)))), K2 = add([390, 225], mul(un, -108 / Math.sin(M.rad(tn))));
      const road = (c, d, nm, off) => { const a = add(c, dir(d, -620)), b = add(c, dir(d, 620)); line(g, add(a, [3, 6]), add(b, [3, 6]), '#1f3a1a', 42, { opacity: .28 }); line(g, a, b, '#dfe4e8', 41); line(g, a, b, '#59616c', 35); line(g, a, b, '#737c89', 28); line(g, a, b, '#ffe08a', 3, { 'stroke-dasharray': '16 14' }); const p = add(c, dir(d, off)); T(g, p[0], p[1] - 28, nm, { sz: 28, halo: '#e9f5e2' }); };
      road([390, 225], tn, '', 0); road(K1, t1, 'l', 290); road(K2, t2, 'm', 290); const np = add([390, 225], dir(tn, 205)); T(g, np[0] + 38, np[1] + 16, 'n', { sz: 28, halo: '#e9f5e2' });
      [[K1, t1, 0], [K2, t2, 4]].forEach(([K, t, o]) => { const r = [dir(tn), dir(t + 180), dir(tn + 180), dir(t)]; for (let i = 0; i < 4; i++) { const n = N[o + i], hit = n === q.a, an = sol && n === q.b; const e = sector(g, K, add(K, r[i]), add(K, r[(i + 1) % 4]), 62, hit ? C5 : an ? C3 : '#eff8fe', '', { op: hit || an ? .92 : .75 }); e.setAttribute('stroke', '#5a4526'); e.style.cursor = 'pointer'; M.keyClick(e).addEventListener('click', () => pick(n)); const m = unit(add(unit(r[i]), unit(r[(i + 1) % 4]))), p = add(K, mul(m, 40)); T(g, p[0], p[1] + 9, n, { sz: 27, c: hit || an ? '#fff' : INK, halo: null }); } });
    };
    const pick = (n) => {
      if (sol || n === q.a) return; if (n !== q.b) { st = 0; walker.mood('think', 'think'); AR.nudge(walker); sc.textContent = '맞힌 문제 ' + ok + '개'; say.say(q.k === '동위각' ? '두 교차로에서 같은 위치에 있는 각을 찾아요. ∠' + q.a + '가 교차로의 어느 쪽에 있는지 먼저 말해 보세요.' : '두 직선 l과 m의 <b>안쪽</b>에서, 직선 n의 <b>반대편</b>에 있는 각을 찾아요.', 'r'); return; }
      sol = true; ok++; M.cheer('정답!'); walker.mood('cheer', 'happy'); AR.win(svg, 390, 225, { r: 190 }); sc.textContent = '맞힌 문제 ' + ok + '개'; say.say('∠' + q.a + '의 ' + q.k + '은 ∠' + q.b + '예요. 두 길이 나란하지 않아도 자리의 이름은 그대로예요.', 'g'); draw();
    };
    const next = () => { const k = Math.random() < .5 ? '동위각' : '엇각'; let a; do a = M.pick(Object.keys(PAIR[k])); while (q && q.a === a); q = { k, a, b: PAIR[k][a] }; sol = false; walker.mood('stand', 'smile'); tn = M.rand(100, 116); t1 = M.rand(-7, 8); t2 = M.rand(-7, 8); title.innerHTML = '주황색 ∠' + a + '의 <b>' + k + '</b>은 어느 각일까요?'; say.say('그림의 각이나 아래 이름을 누르세요.'); draw(); };
    [...N].forEach((n) => btns.append(card('∠' + n, () => pick(n), 'sm')));
    lay(box, [svg], [title, btns, say, sc, M.btn('다른 문제', next, 'primary')]); next();
  }
  function parking(box, run) {
    let al = 60, be = 52, both = false, cars = 0, done = 0; const K = 62, Yb = 318, XL = 215, XM = XL + 3 * K; const svg = M.svg(780, 450); back(svg, 780, 450, [[0, '#858f9c'], [1, '#59626f']]); for (let i = 0; i < 170; i++) svg.append(s('ellipse', { cx: (i * 113.7) % 778, cy: (i * 71.3) % 420, rx: 1.2 + i % 3 * .6, ry: 1, fill: i % 2 ? '#a7b1bc' : '#454d58', opacity: .7 })); svg.append(s('rect', { x: 0, y: 416, width: 780, height: 34, fill: AR.mat.stone('#b9c2ca') }), s('rect', { x: 0, y: 416, width: 780, height: 4, fill: '#fff', opacity: .55 }), s('rect', { x: 0, y: 411, width: 780, height: 5, fill: '#1b222b', opacity: .35 })); const guard = folk(svg, 'doyun', 712, 442, 104, { look: -.7 });
    const g = s('g'); svg.append(g); const mini = M.svg(330, 220), mg = s('g'); mini.append(mg); const say = msgBox(), read = h('div', { class: 'm5-read' }), log = h('div', { class: 'm5-read' }), end = h('div'); const seen = [];
    const stripe = (a, b, c) => { line(g, add(a, [2, 4]), add(b, [2, 4]), '#20262e', 11, { opacity: .3 }); line(g, a, b, c, 10); line(g, add(a, [-1, -2]), add(b, [-1, -2]), '#ffffff', 3, { opacity: .6 }); };
    /* 위에서 본 자동차 */
    const car = () => {
      const L = 200, W = 104, c = add([XL + 1.5 * K, Yb], dir(al, 158)), tr = (dx, dy) => 'translate(' + (c[0] + (1 - cars) * dir(al)[0] * 300 + dx) + ',' + (c[1] + (1 - cars) * dir(al)[1] * 300 + dy) + ') rotate(' + (90 - al) + ')', q = s('g', { transform: tr(0, 0), opacity: Math.min(1, cars * 1.6) }), body = (o) => s('path', Object.assign({ d: 'M-34,-100 Q0,-108 34,-100 Q50,-92 51,-62 L52,68 Q51,94 38,98 Q0,104 -38,98 Q-51,94 -52,68 L-51,-62 Q-50,-92 -34,-100 Z' }, o));
      g.append(body({ transform: tr(10, 14), fill: '#0b1420', opacity: .3 * cars, filter: 'url(#jm-blur)' }), body({ transform: tr(3, 5), fill: '#0b1420', opacity: .35 * cars }));
      [[-50, -58], [42, -58], [-50, 44], [42, 44]].forEach(([x, y]) => q.append(s('rect', { x: x - 3, y, width: 14, height: 34, rx: 5, fill: '#1a222c' })));
      q.append(s('path', { d: 'M-50,-34 l-14,-4 q-4,8 2,13 l12,1 Z M50,-34 l14,-4 q4,8 -2,13 l-12,1 Z', fill: M.d3.face('#b93b2c') }), body({ fill: M.d3.cyl('#dc5240') }), s('path', { d: 'M-30,-94 Q-36,-74 -34,-58 M30,-94 Q36,-74 34,-58', fill: 'none', stroke: '#8f2a1f', 'stroke-width': 2, opacity: .6 }),
        s('path', { d: 'M-41,-50 Q0,-68 41,-50 L33,-20 Q0,-31 -33,-20 Z', fill: M.d3.face('#2c4258') }), s('path', { d: 'M-37,64 Q0,75 37,64 L31,42 Q0,48 -31,42 Z', fill: M.d3.face('#2c4258') }), s('path', { d: 'M-43,-42 L-36,-14 V36 L-43,56 Z M43,-42 L36,-14 V36 L43,56 Z', fill: '#22364a' }),
        s('path', { d: 'M-32,-18 Q0,-29 32,-18 V40 Q0,46 -32,40 Z', fill: M.d3.cyl('#e9705f') }), s('path', { d: 'M-34,-50 Q-22,-56 -8,-58 L-16,-27 Q-24,-25 -30,-22 Z', fill: '#fff', opacity: .35 }),
        s('ellipse', { cx: -34, cy: -91, rx: 11, ry: 6, fill: M.d3.ball('#fff0a8') }), s('ellipse', { cx: 34, cy: -91, rx: 11, ry: 6, fill: M.d3.ball('#fff0a8') }), s('path', { d: 'M-42,94 h16 M26,94 h16', stroke: '#ff9b8d', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      g.append(q);
    };
    const meet = () => { const d = be - al; return d === 0 ? null : 3 * Math.sin(M.rad(d > 0 ? be : 180 - be)) / Math.sin(M.rad(Math.abs(d))); };
    const draw = () => {
      M.clear(g); const L = [XL, Yb], Q = [XM, Yb];
      line(g, [20, Yb], [760, Yb], '#ffd45c', 8); T(g, 738, Yb - 16, 'n', { sz: 28, c: '#ffe08a', halo: '#4a525e' }); stripe(add(L, dir(al, -108)), add(L, dir(al, 330)), '#f4f7fa'); stripe(add(Q, dir(be, -108)), add(Q, dir(be, 330)), be === al ? '#a9f0c6' : '#ffc0b5');
      if (cars > 0) car();
      const X = [900, Yb]; sector(g, L, X, add(L, dir(al)), 52, '#ffb23c', al + '°', { gap: 30, op: .75, tc: '#ffe7b5', halo: '#3b434e', sz: 25 }); sector(g, Q, X, add(Q, dir(be)), 52, '#6fd3ff', be + '°', { gap: 30, op: .75, tc: '#d5f2ff', halo: '#3b434e', sz: 25 });
      if (both) sector(g, Q, [-900, Yb], add(Q, dir(be + 180)), 46, '#6fd3ff', be + '°', { gap: 30, op: .75, tc: '#d5f2ff', halo: '#3b434e', sz: 25 });
      const e1 = add(L, dir(al, 300)), e2 = add(Q, dir(be, 300)); T(g, e1[0] - 24, e1[1] + 8, 'l', { sz: 28, c: '#fff', halo: '#4a525e' }); T(g, e2[0] + 26, e2[1] + 8, 'm', { sz: 28, c: '#fff', halo: '#4a525e' }); hd.pos(add(Q, dir(be, 200)));
      /* 멀리서 본 모습: 두 줄이 만나는 데까지 줄여서 */
      M.clear(mg); mg.append(s('rect', { x: 0, y: 0, width: 330, height: 220, rx: 14, fill: '#e8efe2' })); const d = meet(), up = be > al, by = up || d == null ? 178 : 46, sg0 = up || d == null ? 1 : -1;
      if (d == null) { const w = 60; line(mg, [30, 178], [300, 178], '#c79a2c', 5); [90, 90 + w].forEach((x, i) => { const v = dir(al, 150 / Math.sin(M.rad(al))); line(mg, [x, 178], add([x, 178], v), i ? C3 : '#4d5966', 5); }); T(mg, 165, 207, '아무리 늘여도 만나지 않아요', { sz: 20, halo: '#e8efe2' }); }
      else { const hh = d * Math.sin(M.rad(al)), k = 118 / hh, x1 = 165 - (Math.cos(M.rad(al)) * d * sg0 + 1.5) * k / 2, A = [x1, by], B = [x1 + 3 * k, by], J = add(A, dir(al, d * k * sg0)); line(mg, [30, by], [300, by], '#c79a2c', 5); line(mg, A, lerp(A, J, 1.12), '#4d5966', 4); line(mg, B, lerp(B, J, 1.12), C1, 4); dotp(mg, J, C1, 8); T(mg, 165, 207, '약 ' + (d < 10 ? d.toFixed(1) : Math.round(d)) + ' m ' + (up ? '앞' : '뒤') + '에서 만나요', { sz: 20, halo: '#e8efe2' }); }
      M.clear(read).append(rr('동위각', al + '°, ' + be + '°', al === be ? 'same' : '')); if (both) read.append(rr('엇각', al + '°, ' + be + '°', al === be ? 'same' : ''));
    };
    const set = (v) => { if (run.busy()) return; be = clamp(Math.round(v), 35, 90); sl.set(be); if (cars) say.say('두 번째 줄 m을 돌려 l과 나란하게 맞춰 보세요.'); cars = 0; guard.mood('stand', 'smile'); draw(); };
    const hd = handle(svg, C2, '두 번째 줄 돌리기', (p) => set(M.deg(Math.atan2(Yb - p[1], p[0] - XM)))); const sl = M.slider({ label: '두 번째 줄의 각', min: 35, max: 90, value: be, fmt: (v) => v + '°', onInput: set });
    const bB = card('엇각도 보기', () => { both = !both; bB.classList.toggle('on', both); draw(); });
    const park = () => { if (run.busy()) return; const d = meet(); run(1000, (t) => { cars = t; draw(); }, () => {
      guard.mood(d == null ? 'cheer' : 'think', d == null ? 'happy' : 'think'); if (d == null) AR.win(svg, XL + 1.5 * K + dir(al, 158)[0], Yb + dir(al, 158)[1], { r: 170 });
      if (d != null) { if (!seen.some((x) => x[0] === be)) { seen.push([be, al, d, be > al]); if (seen.length > 3) seen.shift(); } M.clear(log); seen.forEach((x) => log.append(rr('각 ' + x[1] + '°, ' + x[0] + '°', '약 ' + (x[2] < 10 ? x[2].toFixed(1) : Math.round(x[2])) + ' m ' + (x[3] ? '앞' : '뒤')))); say.say(Math.abs(be - al) === 1 ? '딱 1° 차이인데도 멀리 가면 만나요. 조금만 더!' : '두 줄이 나란하지 않아요. 주차 칸의 앞과 뒤 폭이 달라져요.', 'r'); }
      else { done++; say.say('동위각의 크기가 같으니 두 줄이 나란해요.', 'g'); M.cheer('나란한 주차 칸 완성!'); if (done === 1) end.append(find('두 직선이 평행하면 동위각의 크기가 같고, <b>동위각의 크기가 같으면 두 직선은 평행</b>해요. 엇각은 동위각의 맞꼭지각이니 엇각으로도 똑같이 말할 수 있어요.')); }
    }); };
    const other = () => { run.clear(); let v; do v = M.rand(48, 74); while (v === al); al = v; be = clamp(al + M.pick([-12, -9, 8, 11]), 35, 90); sl.set(be); cars = 0; guard.mood('stand', 'smile'); seen.length = 0; M.clear(log); say.say('두 번째 줄 m을 돌려 l과 나란하게 맞춰 보세요.'); draw(); };
    lay(box, [svg, sl.el, cards(M.btn('칠하고 차 세우기', park, 'primary'), bB, M.btn('다른 주차장', other))], [h('div', { class: 'm5-lab' }, '두 줄을 길게 늘여 위에서 본 모습'), mini, read, say, log, end]); say.say('두 번째 줄 m을 돌려 l과 나란하게 맞춰 보세요.'); draw();
  }
  function bentRoad(box) {
    let p = 35, q = 50, help = false, sol = false, ok = 0; const svg = M.svg(780, 450); wood(svg); const g = s('g'); svg.append(g); const cb = h('div'), say = msgBox(), sc = h('div', { class: 'm5-lab' });
    const draw = () => {
      M.clear(g); const V = [560, 80 + 290 * .5], S = [V[0] - 145 / Math.tan(M.rad(p)), 80], E = [V[0] - 145 / Math.tan(M.rad(q)), 370];
      [[80, 'l'], [370, 'm']].forEach(([y, n]) => { stick(g, [40, y], [740, y], '#8a94a3', 15); T(g, 724, y - 20, n, { sz: 29, halo: '#f0e6cf' }); });
      if (help) { line(g, [60, V[1]], [740, V[1]], C4, 4, { 'stroke-dasharray': '13 10' }); sector(g, V, S, [0, V[1]], 88, C1, p + '°', { gap: 32 }); sector(g, V, [0, V[1]], E, 88, C2, q + '°', { gap: 32 }); }
      sector(g, S, [900, 80], V, 60, C1, p + '°', { gap: 34, sz: 25 }); sector(g, E, V, [900, 370], 60, C2, q + '°', { gap: 34, sz: 25 }); if (!help) sector(g, V, S, E, 56, C5, 'x', { gap: 24, sz: 28 });
      stick(g, S, V, '#c98f4b', 14); stick(g, V, E, '#c98f4b', 14); [S, V, E].forEach((c) => dotp(g, c, '#6d7787', 10)); if (sol) T(g, V[0] + 24, V[1] - 22, '∠x = ' + (p + q) + '°', { a: 'start', sz: 26, c: C3, halo: '#f0e6cf' });
    };
    const hB = card('나란한 보조선 긋기', () => { help = !help; hB.classList.toggle('on', help); draw(); });
    const next = () => { do { p = M.rand(6, 11) * 5; q = M.rand(6, 11) * 5; } while (p === q || p + q === 90); help = false; sol = false; hB.classList.remove('on'); const x = p + q, op = [...new Set([x, 180 - x, 90, 180 - Math.max(p, q)])].slice(0, 4).sort((a, b) => a - b); M.clear(cb).append(cards(...op.map((v) => card(v + '°', (e) => { if (sol) return; if (v !== x) { M.shake(e.currentTarget); say.say('꺾인 점을 지나고 l과 나란한 선을 그어 보세요. ∠x가 두 각으로 나뉘어요.', 'r'); return; } sol = true; help = true; hB.classList.add('on'); ok++; e.currentTarget.classList.add('ok'); M.cheer('정답!'); AR.win(svg, 560, 225, { r: 170 }); sc.textContent = '맞힌 문제 ' + ok + '개'; say.say('엇각의 크기가 같으므로 ∠x = ' + p + '° + ' + q + '° = ' + x + '°예요.', 'g'); draw(); })))); say.say('두 막대 l과 m은 평행해요.'); draw(); };
    lay(box, [svg], [ask('l ∥ m일 때, 꺾인 곳의 ∠x의 크기는 몇 도일까요?'), cb, hB, say, sc, M.btn('다른 문제', next)]); next();
  }

  /* ========== 6. 눈금이 지워진 자 : 선분과 각의 작도 ========== */
  M.reg('g1u5a6', {
    unit: U, sec: 4, order: 1, page: 165, kind: 'op', title: '눈금이 지워진 자: 컴퍼스로 길이와 각 옮기기',
    scene: { icon: '⌖', tag: '오래된 설계실', html: '오래된 자의 눈금이 닳아서 하나도 보이지 않아요. 각도기도 없어요. 남은 것은 <b>곧은 자와 컴퍼스</b>뿐인데, 설계도와 똑같은 길이와 각을 옆 종이에 옮겨야 해요.', q: '몇 cm인지, 몇 도인지 몰라도 똑같이 옮길 수 있을까?' },
    concept: '<ul><li><b>눈금 없는 자와 컴퍼스만</b>을 사용하여 도형을 그리는 것을 <b>작도</b>라고 해요.</li><li>눈금 없는 자는 두 점을 이어 선분을 그리거나 선분을 연장할 때, 컴퍼스는 원을 그리거나 <b>선분의 길이를 옮길 때</b> 써요.</li><li>각을 옮길 때: 점 O 중심의 원으로 점 P, Q를 찍고, <b>같은 폭</b>으로 점 A 중심의 원을 그려 점 D를 찍어요. 그다음 ' + sg('PQ') + '의 길이를 재어 점 D 중심의 원을 그리고, 두 원의 교점 C와 A를 이어요.</li></ul>',
    notes: { ask: ['컴퍼스가 자 대신 길이를 옮길 수 있는 까닭은 무엇일까요?', '첫 번째 원의 크기를 다르게 해도 각이 잘 옮겨질까요?', '두 번째 원을 다른 폭으로 그리면 어떤 일이 생길까요?'], err: ['컴퍼스를 옮기는 동안 벌린 폭이 바뀜', 'PQ의 길이를 재지 않고 처음 폭 그대로 점 D에서 원을 그림'], min: 18 },
    mount(el) { return tabs(el, [['선분 옮기기', (b, r) => compassLab(b, r, 'seg')], ['각 옮기기', (b, r) => compassLab(b, r, 'ang')]]); },
  });
  function compassLab(box, run, mode) {
    const SEG = mode === 'seg', W = 780, H = 470; const svg = M.svg(W, H); wood(svg, W, H); if (SEG) { sheet(svg, 20, 128, 740, 326); } else { sheet(svg, 16, 100, 354, 356); sheet(svg, 384, 100, 380, 356); }
    const cid = nid(), cp = s('clipPath', { id: cid }); cp.append(s('rect', { x: 16, y: 100, width: 748, height: 356 })); const half = (x, w) => { const id = nid(), c = s('clipPath', { id }); c.append(s('rect', { x, y: 100, width: w, height: 356 })); svg.append(s('defs', null, c)); return 'url(#' + id + ')'; }, cL = half(16, 354), cR = half(384, 380), clipOf = (p) => (SEG ? null : p[0] > 377 ? cR : cL); let helped = 0;
    svg.append(s('defs', null, cp));
    const g = s('g', { 'clip-path': 'url(#' + cid + ')' }), top = s('g'); svg.append(g, top);
    let th = 0, pts = {}, circ = [], N, Tp, over = 0, fin = {}, hist = [], sweep = null, ray = false; const YL = 372;
    const say = msgBox(), nb = h('div', { class: 'm5-cards' }), tb = h('div', { class: 'm5-cards' }), goals = h('div', { class: 'm5-slots' }), end = h('div'), title = ask('');
    const win = (t) => { const p = SEG ? [pts.P[0] + 150, YL] : add(pts.A, dir(th / 2, 150)); AR.win(svg, p[0], p[1], { r: 150 }); if (!helped) M.cheer(t); };
    const R = () => dist(N, Tp);
    const init = () => {
      run.clear(); circ = []; hist = []; over = 0; sweep = null; ray = false; helped = 0; fin = {}; M.clear(end);
      if (SEG) { const L = M.rand(118, 176); pts = { A: [90, 205], B: [90 + L, 205], P: [90, YL] }; N = [470, 220]; Tp = [540, 220]; }
      else { th = M.rand(34, 66); pts = { O: [56, 400], A: [424, 400] }; N = [540, 262]; Tp = [622, 262]; }
      say.say('컴퍼스의 <b>바늘(빨간 고리)</b>과 <b>연필(파란 고리)</b>을 끌어 보세요. 바늘을 옮길 때는 벌린 폭이 그대로예요.'); ui(); draw();
    };
    const rebuild = () => {
      if (SEG) { pts = { A: pts.A, B: pts.B, P: pts.P }; const nm = ['Q', 'R', 'S', 'T']; circ.forEach((c) => { const o = pts[c.n]; if (!o || Math.abs(o[1] - YL) > 1) return; const p = [o[0] + c.r, YL]; if (p[0] > 745 || Object.values(pts).some((x) => dist(x, p) < 4)) return; const k = nm.find((x) => !pts[x]); if (k) pts[k] = p; }); }
      else {
        pts = { O: pts.O, A: pts.A }; const L = (n) => [...circ].reverse().find((c) => c.n === n); const co = L('O'), ca = L('A'); if (co) { pts.P = [56 + co.r, 400]; pts.Q = add(pts.O, dir(th, co.r)); } if (ca) { pts.D = [424 + ca.r, 400]; const cd = L('D'); if (cd && cd.r < 2 * ca.r) { const a = 2 * M.deg(Math.asin(cd.r / (2 * ca.r))); pts.C = add(pts.A, dir(a, ca.r)); pts.C.ang = a; } } if (!pts.C) ray = false;
      }
    };
    const goalSt = () => { if (SEG) { const L = pts.B[0] - pts.A[0], has = (k) => Object.keys(pts).find((n) => !'ABP'.includes(n) && Math.abs(pts[n][0] - 90 - k * L) < .8); return [['선분 AB와 길이가 같은 선분', has(1)], ['길이가 선분 AB의 3배인 선분', has(3)]]; } const n = (x) => circ.some((c) => c.n === x); return [['점 O 중심의 원으로 점 P, Q 찍기', n('O')], ['점 A 중심의 원으로 점 D 찍기', n('A')], ['점 D 중심의 원으로 점 C 찍기', !!pts.C], ['자로 반직선 AC 긋기', ray]]; };
    const draw = () => {
      M.clear(g); M.clear(top);
      if (SEG) { line(g, pts.A, pts.B, INK, 6); T(g, 60, 160, '설계도의 선분', { a: 'start', sz: 21, c: SUB }); line(g, [30, YL], [750, YL], C2, 4); T(g, 738, YL - 14, 'l', { sz: 26, c: C2 }); }
      else { T(g, 34, 134, '설계도의 각', { a: 'start', sz: 21, c: SUB }); T(g, 402, 134, '새 종이', { a: 'start', sz: 21, c: SUB }); line(g, pts.O, [355, 400], INK, 5); line(g, pts.O, add(pts.O, dir(th, 292)), INK, 5); T(g, 342, 388, 'X', { sz: 24 }); const y = add(pts.O, dir(th, 262)); T(g, y[0] - 28, y[1], 'Y', { sz: 24 }); line(g, pts.A, [752, 400], INK, 5); T(g, 742, 388, 'B', { sz: 24 }); }
      circ.forEach((c) => { if (!pts[c.n] && !c.p) return; const o = c.p; g.append(s('circle', { cx: o[0], cy: o[1], r: c.r, fill: 'none', stroke: '#7a8798', 'stroke-width': 3, 'clip-path': clipOf(o), opacity: .75 })); });
      if (sweep != null) { const a0 = M.deg(Math.atan2(N[1] - Tp[1], Tp[0] - N[0])), r = R(); if (sweep > 1) g.append(s('path', { d: M.arcPath(N[0], N[1], r, a0 - sweep, a0), fill: 'none', stroke: C2, 'stroke-width': 4, 'clip-path': clipOf(N) })); }
      if (ray && pts.C) { line(g, pts.A, add(pts.A, mul(unit(sub(pts.C, pts.A)), 420)), C3, 6); }
      if (over > 0) { if (SEG) { const q = lerp(pts.A, pts.P, over); line(g, q, add(q, [pts.B[0] - pts.A[0], 0]), C5, 13, { opacity: .6 }); } else { const o = lerp(pts.O, pts.A, over); g.append(s('path', { d: 'M' + add(o, dir(th, 250)) + ' L' + o + ' L' + add(o, [250, 0]), fill: 'none', stroke: C5, 'stroke-width': 11, 'stroke-opacity': .5, 'stroke-linejoin': 'round' })); } }
      Object.keys(pts).forEach((k) => { const p = pts[k]; dotp(g, p, 'AOB'.includes(k) || k === 'P' && SEG ? INK : C1, 7); const lift = !SEG && (k === 'Q' || k === 'C'); T(g, p[0] + (lift ? 6 : 0), p[1] + (lift ? -18 : 34), k, { sz: 25, c: 'QRSTDC'.includes(k) || (k === 'P' && !SEG) ? C1 : INK }); });
      /* 컴퍼스 */
      const n = N, t = sweep == null ? Tp : add(N, mul(dir(M.deg(Math.atan2(N[1] - Tp[1], Tp[0] - N[0])) - sweep), R())), r = R(), hh = Math.sqrt(Math.max(900, 176 * 176 - r * r / 4)) * .62, J = [(n[0] + t[0]) / 2, (n[1] + t[1]) / 2 - hh];
      top.append(M.d3.shadow((n[0] + t[0]) / 2 + 16, (n[1] + t[1]) / 2 + 9, r / 2 + 10, 7, .2), M.d3.shadow(n[0] + 4, n[1] + 2, 11, 3.5, .4), M.d3.shadow(t[0] + 4, t[1] + 2, 11, 3.5, .4)); stick(top, lerp(J, n, .02), lerp(J, n, .88), '#9aa7b8', 11, false); line(top, lerp(J, n, .88), n, '#39424f', 4); stick(top, lerp(J, t, .02), lerp(J, t, .74), '#9aa7b8', 11, false); stick(top, lerp(J, t, .7), lerp(J, t, .93), '#e8b330', 13, false); line(top, lerp(J, t, .93), t, '#2b2b2b', 5); stick(top, add(J, [0, -4]), add(J, [0, -26]), '#6d7787', 12, false); dotp(top, J, '#7c899b', 12);
      hN.pos(n); hT.pos(t); [hN, hT].forEach((x) => { x.el.setAttribute('fill-opacity', '.25'); x.show(sweep == null); });
    };
    const snap = (p, lim) => { let b = null, bd = lim; Object.keys(pts).forEach((k) => { const d = dist(pts[k], p); if (d < bd) { bd = d; b = k; } }); return b; };
    const inside = (p) => [clamp(p[0], 30, 750), clamp(p[1], 120, 448)];
    const nameAt = (p) => Object.keys(pts).find((k) => dist(pts[k], p) < .6);
    const hN = handle(svg, C1, '컴퍼스 바늘', (p) => { if (run.busy()) return; const v = sub(Tp, N); let q = inside(p); const k = snap(q, 22); if (k) q = pts[k]; N = q.slice(); Tp = add(N, v); draw(); ui(); });
    const hT = handle(svg, C2, '컴퍼스 연필', (p) => { if (run.busy()) return; let q = inside(p); const k = snap(q, 18); if (k) q = pts[k]; if (dist(q, N) < 36) return; if (dist(q, N) > 330) return; Tp = q.slice(); draw(); ui(); });
    [hN, hT].forEach((x) => x.el.classList.add('m5-hollow'));
    const moveN = (k, cb) => { const a = N, v = sub(Tp, N); run(500, (t) => { N = lerp(a, pts[k], t); Tp = add(N, v); draw(); }, () => { ui(); cb && cb(); }); };
    const moveT = (k, cb) => { const a = Tp, b = pts[k]; run(500, (t) => { Tp = lerp(a, b, t); draw(); }, () => { ui(); cb && cb(); }); };
    const swing = (cb) => {
      if (run.busy()) return; const k = nameAt(N); if (!k) { say.say('바늘을 먼저 점에 꽂아 주세요.', 'r'); return; } const r = R();
      run(1200, (t) => { sweep = t * 359.5; draw(); }, () => {
        sweep = null; const before = Object.keys(pts).length, bc = pts.C; hist.push(circ.slice()); if (!SEG) circ = circ.filter((c) => c.n !== k); circ.push({ n: k, r, p: pts[k].slice() });
        /* 앞 단계를 다시 그리면 그 뒤에 그린 원은 지운다 */
        if (!SEG && k === 'A') circ = circ.filter((c) => c.n !== 'D');
        rebuild(); ui(); draw(); const G = goalSt();
        if (SEG) { if (G[0][1] && !fin[0]) { fin[0] = 1; laid(); say.say('컴퍼스의 폭이 그대로 옮겨졌어요. 길이가 몇 cm인지 몰라도 돼요. 이제 <b>3배인 선분</b>에도 도전해요.', 'g'); win('똑같은 길이예요!'); } else if (G[1][1] && !fin[1]) { fin[1] = 1; win('3배까지 성공!'); say.say('같은 폭으로 세 번 옮겼어요.', 'g'); end.append(find('컴퍼스는 <b>길이를 기억하는 도구</b>예요. 눈금 없는 자로 선을 긋고 컴퍼스로 길이를 옮기면, 재지 않고도 똑같이 그릴 수 있어요.')); } else say.say(Object.keys(pts).length > before ? '새 점이 생겼어요. 바늘을 꽂은 점에서 새 점까지의 길이가 선분 AB의 길이와 같은지 살펴보세요.' : '직선 l 위의 점에 바늘을 꽂고 그리면 새 점이 생겨요.'); }
        else if (k === 'O') say.say('각의 두 변 위에 점 P와 Q가 생겼어요. 이제 <b>폭을 바꾸지 말고</b> 바늘만 옮겨 봐요.', 'g'); else if (k === 'A') say.say('점 D가 생겼어요. 설계도에서 두 변이 벌어진 정도인 ' + sg('PQ') + '의 길이는 무엇으로 잴까요?', 'g'); else if (k === 'D') say.say(pts.C ? '두 원이 점 C에서 만나요. 자로 A와 C를 이어 보세요.' : '두 원이 만나지 않아요. 폭을 다시 맞춰 보세요.', pts.C ? 'g' : 'r'); else say.say('원은 그렸지만 새 종이에 각을 옮기는 데 쓰이지 않아요.');
        cb && cb();
      });
    };
    const laid = (cb) => run(1100, (t) => { over = t; draw(); }, cb);
    const rule = () => {
      if (run.busy() || !pts.C) return; ray = true; const ok = Math.abs(pts.C.ang - th) < .5; ui(); draw();
      laid(() => { if (ok) { win('각이 꼭 포개져요!'); say.say('∠XOY와 ∠CAB의 크기가 똑같이 ' + th + '°예요.' + (helped ? ' 이제 새 설계도로 도움 없이 해 보세요.' : ''), 'g'); if (!fin.a) { fin.a = 1; end.append(find('각도기 없이도 <b>길이 두 가지</b>만 옮기면 각이 옮겨져요. 첫 원의 폭 하나, ' + sg('PQ') + '의 길이 하나예요. 첫 원의 크기를 바꿔도 될까요? 하나씩 지우고 다시 해 보세요.')); } } else say.say('설계도의 각은 ' + th + '°인데 새 각은 약 ' + Math.round(pts.C.ang) + '°예요. 두 원의 폭이 같았는지, ' + sg('PQ') + '의 길이를 정확히 재었는지 확인해 보세요.', 'r'); });
    };
    const ui = () => {
      const kn = nameAt(N), kt = nameAt(Tp); M.clear(nb).append(h('span', { class: 'm5-lab' }, '바늘 꽂기'), ...Object.keys(pts).map((k) => card(k, () => { if (!run.busy()) moveN(k); }, 'sm' + (kn === k ? ' on' : ''))));
      M.clear(tb).append(h('span', { class: 'm5-lab' }, '연필 맞추기'), ...Object.keys(pts).map((k) => { const c = card(k, () => { if (!run.busy()) moveT(k); }, 'sm' + (kt === k ? ' on' : '')); if (dist(pts[k], N) < 36 || dist(pts[k], N) > 330) c.disabled = true; return c; }));
      M.clear(goals); goalSt().forEach(([t, v], i) => goals.append(h('div', { class: 'm5-slot' + (v ? ' got' : ''), html: (SEG ? '' : i + 1 + '. ') + t }))); if (rb) rb.disabled = !pts.C;
    };
    /* 한 단계 보여 주기 */
    const helpStep = () => {
      if (run.busy()) return; over = 0; helped = 1;
      if (SEG) { const L = pts.B[0] - pts.A[0]; const go = () => { if (Math.abs(R() - L) > .5) { say.say('바늘을 A에, 연필을 B에 맞춰 길이를 재요.'); moveN('A', () => moveT('B')); return; } const k = Object.keys(pts).filter((n) => !'AB'.includes(n)).sort((a, b) => pts[b][0] - pts[a][0])[0]; if (nameAt(N) !== k) { say.say('폭을 그대로 두고 바늘을 점 ' + k + '에 꽂아요.'); moveN(k, () => {}); } else swing(); }; go(); return; }
      const c = (n) => circ.find((x) => x.n === n), nn = nameAt(N); if (!c('O')) { if (nn !== 'O') moveN('O'); else swing(); return; } if (!c('A') || Math.abs(c('A').r - c('O').r) > .5) { if (Math.abs(R() - c('O').r) > .5) { say.say('첫 원의 폭으로 다시 맞춰요.'); moveN('O', () => moveT('P')); } else if (nn !== 'A') moveN('A'); else swing(); return; }
      const pq = dist(pts.P, pts.Q); if (!pts.C || Math.abs(pts.C.ang - th) > .5) { if (Math.abs(R() - pq) > .5) { say.say('바늘을 P에, 연필을 Q에 맞춰 ' + sg('PQ') + '의 길이를 재요.'); moveN('P', () => moveT('Q')); } else if (nn !== 'D') { say.say('잰 폭 그대로 바늘을 D에 꽂아요.'); moveN('D'); } else swing(); return; } if (!ray) rule();
    };
    const rb = SEG ? null : card('자로 A와 C 잇기', rule);
    title.innerHTML = SEG ? li('직선 l 위에서 점 P를 한 끝점으로 하고 <b>선분 AB와 길이가 같은 선분</b>을 만들어요.') : '반직선 AB를 한 변으로 하고 <b>∠XOY와 크기가 같은 각</b>을 만들어요.';
    lay(box, [svg, cards(M.btn('빙 돌려 원 그리기', () => swing(), 'primary'), rb, M.btn('한 단계 보여 주기', helpStep), M.btn('하나 지우기', () => { if (run.busy() || !hist.length) return; circ = hist.pop(); over = 0; ray = false; rebuild(); ui(); draw(); }, 'sm'), M.btn('새 설계도', init, 'sm'))], [title, goals, nb, tb, say, end]); init();
  }

  /* ========== 7. 막대 세 개 : 삼각형이 되는 조건, 삼각형의 작도 ========== */
  M.reg('g1u5a7', {
    unit: U, sec: 5, order: 1, page: 168, kind: 'op', title: '모형 텐트 뼈대: 막대 세 개면 언제나 세모가 될까?',
    scene: { icon: '△', tag: '모형 텐트 만들기', html: '바닥에 막대 하나를 놓고, 양 끝에 막대를 하나씩 세워 <b>끝끼리 맞대면</b> 텐트 앞면이 돼요. 상자에는 길이가 다른 막대가 잔뜩 있어요. 아무거나 세 개를 골라도 괜찮을까요?', q: '길이만 보고 세모가 될지 안 될지 미리 알 수 있을까?' },
    concept: '<ul><li>△ABC에서 ∠A와 마주 보는 변 BC가 ∠A의 <b>대변</b>, ∠A가 변 BC의 <b>대각</b>이에요. ∠A, ∠B, ∠C의 대변의 길이를 각각 a, b, c로 나타내요.</li><li>삼각형에서 <b>한 변의 길이는 다른 두 변의 길이의 합보다 작아요.</b> 가장 긴 변만 확인해도 충분해요.</li><li>삼각형은 <b>세 변의 길이</b>, <b>두 변의 길이와 그 끼인각의 크기</b>, <b>한 변의 길이와 그 양 끝 각의 크기</b> 중 하나를 알면 한 가지로 작도할 수 있어요.</li></ul>',
    notes: { ask: ['두 막대 길이의 합이 바닥 막대와 꼭 같으면 왜 세모가 안 될까요?', '세 가지를 모두 비교하지 않고 하나만 확인하려면 어느 변을 봐야 할까요?', '색칠한 판의 초록 띠는 왜 비스듬한 모양일까요?'], err: ['세 막대가 있으면 언제나 삼각형이 된다고 여김', '두 변의 길이의 합이 나머지 한 변과 같을 때도 삼각형이 된다고 함'], min: 18 },
    mount(el) { return tabs(el, [['막대 세우기', tent], ['작도 순서 맞추기', orderLab]]); },
  });
  function tent(box, run) {
    const K = 36, Y = 402; let a = 6, b = 3, c = 2, k = 0, tried = {}, n = 0, asked = false; const svg = M.svg(780, 450); svg.append(AR.scene('field', { w: 780, h: 450, ground: 344, seed: 7, trees: 0 }), AR.tree(720, 366, 1.1), AR.bush(664, 370, .7)); const kid = folk(svg, 'seoa', 62, 436, 146, { look: .7 }); const g = s('g'); svg.append(g);
    const read = h('div', { class: 'm5-read' }), say = msgBox(), grid = h('div', { class: 'm5-grid' }), end = h('div'), rules = h('div'); const good = (x, y) => Math.max(a, x, y) * 2 < a + x + y;
    const goal = () => { if (good(b, c)) return [M.deg(Math.acos((a * a + c * c - b * b) / (2 * a * c))), M.deg(Math.acos((a * a + b * b - c * c) / (2 * a * b)))]; if (c >= a + b) return [0, 180]; if (b >= a + c) return [180, 0]; return [0, 0]; };
    const draw = () => {
      M.clear(g); const X0 = c > a + b || b > a + c ? 390 - a * K / 2 : 390 - a * K / 2, B = [X0, Y], C = [X0 + a * K, Y], [ga, gb] = goal(), A1 = 100 + (ga - 100) * k, A2 = 100 + (gb - 100) * k, P = add(B, dir(A1, c * K)), Q = add(C, dir(180 - A2, b * K)), ok = good(b, c);
      g.append(M.d3.shadow(398, Y + 13, a * K / 2 + 46, 9, .34)); if (k === 1 && ok) { poly(g, [B, C, P], { fill: AR.mat.fabric('#f0b25a'), filter: 'url(#jm-sh)' }); poly(g, [B, C, P], { fill: 'url(#ja-vig)' }); const D = lerp(B, C, .5), w = a * K * .13, U = lerp(D, P, .56); poly(g, [add(D, [-w, 0]), add(D, [w, 0]), U], { fill: '#6d4420', opacity: .72 }); poly(g, [add(D, [-w, 0]), add(D, [-w * .25, 0]), U], { fill: AR.mat.fabric('#e59a3c') }); }
      stick(g, B, C, '#8a5a34', 17); stick(g, B, P, C1, 15); stick(g, C, Q, C2, 15); [B, C].forEach((p) => dotp(g, p, '#5f6b7c', 11)); [P, Q].forEach((p) => dotp(g, p, '#cce9fd', 8));
      T(g, 390, Y + 40, 'a = ' + a + ' cm', { sz: 24, c: '#5a3517', halo: '#dfe8c8' });
      if (k < 1 || ok) { const lb = (p, q, t, cc, sd) => { const m = mid(p, q); T(g, m[0] + sd * 18, m[1] - 8, t, { a: sd < 0 ? 'end' : 'start', sz: 24, c: cc, halo: '#eef4ee' }); }; lb(B, P, 'c = ' + c + ' cm', C1, -1); lb(C, Q, 'b = ' + b + ' cm', C2, 1); }
      if (k === 1 && !ok) { const gap = 2 * Math.max(a, b, c) - a - b - c; T(g, 390, 250, gap ? '끝이 ' + gap + ' cm 모자라서 닿지 않아요' : '꼭 닿지만 납작하게 눕고 말아요', { sz: 30, c: '#b8321f', halo: '#eef4ee' }); T(g, 390, 290, '빨강 c = ' + c + ' cm, 파랑 b = ' + b + ' cm', { sz: 22, halo: '#eef4ee' }); if (gap) { const xs = [P[0], Q[0]].sort((x, y) => x - y); line(g, [xs[0], Y - 34], [xs[1], Y - 34], '#b8321f', 5, { 'stroke-dasharray': '4 9' }); } }
    };
    const board = () => { M.clear(grid); grid.style.gridTemplateColumns = 'auto repeat(10, minmax(0, 1fr))'; for (let y = 10; y >= 1; y--) { grid.append(h('span', { class: 'm5-gh' }, y)); for (let x = 1; x <= 10; x++) { const t = tried[x + ',' + y]; grid.append(h('button', { class: 'm5-cell' + (t == null ? '' : t ? ' y' : ' n') + (x === b && y === c ? ' cur' : ''), 'aria-label': 'b ' + x + ', c ' + y, onclick: () => { b = x; c = y; sync(); } }, t == null ? '' : t ? '○' : '×')); } } grid.append(h('span', { class: 'm5-gh' }, '')); for (let x = 1; x <= 10; x++) grid.append(h('span', { class: 'm5-gh' }, x)); };
    const sync = () => { run.clear(); k = 0; kid.mood('stand', 'smile'); sb.set(b); sc.set(c); say.say('먼저 예상하고 막대를 맞대 보세요.'); board(); draw(); };
    const mk = (l, f) => M.slider({ label: l, min: 1, max: 10, value: 3, fmt: (v) => v + ' cm', onInput: f }); const sb = mk('파랑 b', (v) => { b = v; sync(); }), sc = mk('빨강 c', (v) => { c = v; sync(); });
    const sa = M.slider({ label: '바닥 a', min: 4, max: 9, value: a, fmt: (v) => v + ' cm', onInput: (v) => { a = v; tried = {}; n = 0; asked = false; M.clear(rules); M.clear(end); sync(); } });
    const guess = (g0) => { if (run.busy() || k === 1) return; const ok = good(b, c); run(950, (t) => { k = t; draw(); }, () => { if (tried[b + ',' + c] == null) n++; tried[b + ',' + c] = ok; board(); draw(); kid.mood(ok ? 'cheer' : 'think', ok ? 'happy' : 'think'); if (ok) AR.win(svg, 390, 300, { r: 150 }); else AR.burst(svg, 390, Y, { kind: 'dust', n: 14, spread: 110 }); const m = Math.max(a, b, c), rest = a + b + c - m; say.say((g0 === ok ? '예상이 맞았어요. ' : '예상과 달랐어요. ') + '가장 긴 막대 ' + m + ' cm, 나머지 두 막대 길이의 합 ' + rest + ' cm', g0 === ok ? 'g' : 'r'); if (n >= 5 && !asked) { asked = true; M.clear(rules).append(M.btn('남은 칸 한꺼번에 해 보기', all, 'primary')); } }); };
    const all = () => { for (let x = 1; x <= 10; x++) for (let y = 1; y <= 10; y++) tried[x + ',' + y] = good(x, y); board(); const Q = [['세 막대 길이의 합이 충분히 크면 돼요', 0], ['가장 긴 막대가 나머지 두 막대 길이의 합보다 짧으면 돼요', 1], ['가장 긴 막대가 나머지 두 막대 길이의 합과 같으면 돼요', 0]]; let dn = false; M.clear(rules).append(ask('○가 된 칸은 어떤 칸일까요?'), h('div', { class: 'm5-slots', style: { marginTop: '8px' } }, ...Q.map(([t, v]) => card(t, (e) => { if (dn) return; if (!v) { M.shake(e.currentTarget); return; } dn = true; e.currentTarget.classList.add('ok'); kid.mood('cheer', 'happy'); AR.win(svg, 390, 240, { r: 220 }); M.cheer('규칙을 찾았어요!'); M.clear(end).append(find('삼각형에서 <b>한 변의 길이는 다른 두 변의 길이의 합보다 작아요.</b> 가장 긴 변이 이 조건에 맞으면 다른 두 변은 저절로 맞아요.')); })))); };
    lay(box, [svg, h('div', { class: 'm5-two', style: { gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))' } }, sa.el, sb.el, sc.el), ask('막대 끝을 맞대면 세모가 될까요?'), cards(card('세모가 돼요', () => guess(true)), card('세모가 안 돼요', () => guess(false)), M.btn('다시 세우기', sync, 'sm')), say], [h('div', { class: 'm5-lab' }, '결과판: 가로는 b, 세로는 c (칸을 누르면 길이가 바뀌어요)'), grid, rules, end]); sync();
  }
  function orderLab(box, run) {
    const B = [250, 392], C = [560, 392], LA = 310; const mkT = (bA, cA) => { const c = LA * Math.sin(M.rad(cA)) / Math.sin(M.rad(bA + cA)); return add(B, dir(bA, c)); };
    const KS = {
      sss: { n: '세 변', give: '세 변의 길이 a, b, c', st: [['직선 l을 긋고 길이가 a인 선분 BC를 작도한다', []], ['점 B를 중심으로 반지름의 길이가 c인 원을 그린다', [0]], ['점 C를 중심으로 반지름의 길이가 b인 원을 그린다', [0]], ['두 원의 교점을 A라 하고 선분 AB, AC를 긋는다', [1, 2]]] },
      sas: { n: '두 변과 끼인각', give: '두 변의 길이 a, c와 그 끼인각 ∠B', st: [['직선 l을 긋고 길이가 a인 선분 BC를 작도한다', []], ['반직선 BC를 한 변으로 하고 ∠B와 크기가 같은 ∠PBC를 작도한다', [0]], ['점 B를 중심으로 반지름의 길이가 c인 원을 그려 반직선 BP와의 교점을 A라 한다', [1]], ['선분 AC를 긋는다', [2]]] },
      asa: { n: '한 변과 양 끝 각', give: '한 변의 길이 a와 그 양 끝 각 ∠B, ∠C', st: [['직선 l을 긋고 길이가 a인 선분 BC를 작도한다', []], ['반직선 BC를 한 변으로 하고 ∠B와 크기가 같은 ∠PBC를 작도한다', [0]], ['반직선 CB를 한 변으로 하고 ∠C와 크기가 같은 ∠QCB를 작도한다', [0]], ['두 반직선 BP, CQ의 교점을 A라 한다', [1, 2]]] },
    };
    let ky = 'sss', bA = 52, cA = 63, done = [], anim = 1, ord = [], clear = {}; const svg = M.svg(780, 450); wood(svg); sheet(svg, 20, 16, 740, 418); const g = s('g'); svg.append(g); const list = h('div', { class: 'm5-slots' }), say = msgBox(), end = h('div'), give = ask('');
    const draw = () => {
      M.clear(g); const A = mkT(bA, cA), c = dist(A, B), b = dist(A, C), has = (i) => { const j = done.indexOf(i); return j < 0 ? 0 : j === done.length - 1 ? anim : 1; }, S = KS[ky];
      /* 주어진 재료 */
      const bar = (y, L, t, col) => { stick(g, [70, y], [70 + L * .55, y], col, 9, false); T(g, 52, y + 8, t, { sz: 24, c: col }); }; bar(60, LA, 'a', '#8a5a34'); if (ky !== 'asa') bar(100, c, 'c', C1); if (ky === 'sss') bar(140, b, 'b', C2);
      const ang = (x, y, d, t, col, fl) => { const v = [x, y], p = add(v, [fl ? -62 : 62, 0]), q = add(v, dir(fl ? 180 - d : d, 62)); if (fl) sector(g, v, q, p, 34, col, '', {}); else sector(g, v, q, p, 34, col, '', {}); line(g, v, p, INK, 4); line(g, v, q, INK, 4); T(g, x + (fl ? 20 : -20), y + 8, t, { sz: 24, c: col }); }; if (ky === 'sas') ang(80, 190, bA, 'B', C4); if (ky === 'asa') { ang(80, 156, bA, 'B', C4); ang(270, 156, cA, 'C', C5, true); }
      const t0 = has(0); if (t0) { line(g, [150, 392], [150 + 560 * t0, 392], '#9aa3ae', 3); T(g, 700, 380, 'l', { sz: 25, c: SUB }); if (t0 === 1) stick(g, B, C, '#8a5a34', 9, false); dotp(g, B, INK, 7); T(g, B[0], 424, 'B', { sz: 25 }); if (t0 > .7) { dotp(g, C, INK, 7); T(g, C[0], 424, 'C', { sz: 25 }); } }
      const arc = (o, r, d, k, col) => k && g.append(s('path', { d: M.arcPath(o[0], o[1], r, d - 24, d - 24 + 48 * k), fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' }));
      const rayTo = (o, d, k, col, nm, sd) => { if (!k) return; const L = Math.min(430, 330 / Math.sin(M.rad(d < 90 ? d : 180 - d))), e = add(o, dir(d, L * k)); line(g, o, e, col, 4); if (k === 1) T(g, e[0] + sd * 22, e[1] + 14, nm, { sz: 24, c: col }); };
      if (ky === 'sss') { arc(B, c, bA, has(1), C1); arc(C, b, 180 - cA, has(2), C2); } else { rayTo(B, bA, has(1), C4, 'P', 1); if (has(1)) sector(g, B, add(B, dir(bA)), C, 40, C4, '', { op: .3 }); if (ky === 'sas') arc(B, c, bA, has(2), C1); else { rayTo(C, 180 - cA, has(2), C5, 'Q', -1); if (has(2)) sector(g, C, B, add(C, dir(180 - cA)), 40, C5, '', { op: .3 }); } }
      const t3 = has(3); if (t3) { poly(g, [A, B, C], { fill: M.d3.face('#f3c274'), opacity: .55 * t3 }); if (ky === 'sss') { line(g, B, lerp(B, A, t3), C1, 7); } else line(g, B, A, ky === 'sas' ? C1 : INK, 7); if (ky === 'asa') { line(g, C, A, INK, 7); } else line(g, A, lerp(A, C, t3), ky === 'sss' ? C2 : INK, 7); stick(g, B, C, '#8a5a34', 9, false); }
      if (t3 || (ky === 'sas' && has(2) === 1)) { dotp(g, A, INK, 8); T(g, A[0], A[1] - 18, 'A', { sz: 27 }); }
    };
    const press = (i, e) => {
      if (run.busy() || done.includes(i)) return; const need = KS[ky].st[i][1].filter((x) => !done.includes(x)); if (need.length) { M.shake(e.currentTarget); say.say(!done.includes(0) ? '삼각형의 어느 부분부터 놓아야 다음 것을 그릴 수 있을까요?' : '이 카드를 하려면 먼저 있어야 하는 원이나 각, 점이 있어요.', 'r'); return; }
      done.push(i); show(); run(900, (t) => { anim = t; draw(); }, () => { anim = 1; draw(); if (done.length === 4) { M.cheer('△ABC를 작도했어요!'); { const m = mul(add(add(mkT(bA, cA), B), C), 1 / 3); AR.win(svg, m[0], m[1], { r: 180 }); } clear[ky] = 1; say.say(KS[ky].give + '만 알아도 삼각형이 <b>한 가지로</b> 정해져요.', 'g'); if (Object.keys(clear).length === 3) M.clear(end).append(find('세 방법 모두 <b>세 가지</b>만 알면 돼요. 세 변, 두 변과 그 끼인각, 한 변과 그 양 끝 각이에요.')); } else say.say('좋아요. 다음 순서는 무엇일까요?', 'g'); });
    };
    const show = () => { M.clear(list); ord.forEach((i) => { const p = done.indexOf(i); list.append(card((p < 0 ? '' : p + 1 + '. ') + KS[ky].st[i][0], (e) => press(i, e), p < 0 ? '' : 'ok')); }); };
    const fresh = () => { run.clear(); done = []; anim = 1; bA = M.rand(44, 62); cA = M.rand(48, 68); do ord = M.shuffle([0, 1, 2, 3]); while (ord.join('') === '0123'); give.innerHTML = '주어진 것: ' + KS[ky].give; say.say('카드를 작도하는 순서대로 누르세요.'); show(); draw(); };
    lay(box, [svg, M.seg(Object.keys(KS).map((x) => ({ label: KS[x].n, value: x })), 'sss', (v) => { ky = v; fresh(); })], [give, list, say, M.btn('다시 하기', fresh, 'sm'), end]); fresh();
  }

  /* ========== 8. 깨진 세모 유리 : 합동 조건 ========== */
  M.reg('g1u5a8', {
    unit: U, sec: 6, order: 1, page: 174, kind: 'op', title: '깨진 세모 유리: 무엇을 알려 주면 똑같이 잘라 줄까?',
    scene: { icon: '◭', tag: '다락방 유리 가게', html: '다락방의 세모 유리창이 세 조각으로 깨졌어요. 유리 가게에 조각을 다 들고 가기는 위험해요. <b>한 조각만</b> 가져가거나 <b>세 가지만 적은 쪽지</b>를 보내서 똑같은 유리를 주문해요.', q: '무엇을 알려 주면 단 하나의 유리만 나올까?' },
    concept: '<ul><li>모양과 크기가 같아 완전히 포개지는 두 도형이 <b>합동</b>이에요. △ABC와 △DEF가 합동이면 △ABC ≡ △DEF라고 쓰고, 꼭짓점은 대응하는 순서대로 써요.</li><li>대응하는 <b>세 변의 길이</b>가 각각 같으면 <b>SSS 합동</b>이에요.</li><li>대응하는 <b>두 변의 길이</b>가 각각 같고 <b>그 끼인각</b>의 크기가 같으면 <b>SAS 합동</b>이에요.</li><li>대응하는 <b>한 변의 길이</b>가 같고 <b>그 양 끝 각</b>의 크기가 각각 같으면 <b>ASA 합동</b>이에요.</li></ul>',
    notes: { ask: ['세 각만 적은 쪽지로는 왜 똑같은 유리를 만들 수 없나요?', '두 변과 한 각을 적었는데 유리가 두 장 나왔어요. 그 각은 어디에 있었나요?', '두 각을 알면 나머지 한 각도 알 수 있는 까닭은 무엇인가요?'], err: ['세 각의 크기가 각각 같으면 합동이라고 여김', '끼인각이 아닌 각을 넣고도 SAS 합동이라고 함'], min: 18 },
    mount(el) { return tabs(el, [['한 조각만 들고 가기', shards], ['세 가지만 적은 쪽지', noteLab]]); },
  });
  const glass = (g, p, o = {}) => {
    poly(g, p.map((q) => add(q, [7, 12])), { fill: '#0d1e35', opacity: .16, filter: 'url(#jm-blur)' }); poly(g, p.map((q) => add(q, [2.5, 4])), { fill: '#0d1e35', opacity: .22 });
    const e = poly(g, p, Object.assign({ fill: '#a9def0', 'fill-opacity': .72, stroke: '#2f7f9d', 'stroke-width': 4 }, o));
    if (o.fill !== 'none') poly(g, p, { fill: AR.mat.glass('#8fd0ea'), opacity: o.opacity ?? 1, 'pointer-events': 'none' }); return e;
  };
  function shards(box, run) {
    const A = [330, 70], B = [120, 372], C = [600, 372], ab = (t) => lerp(A, B, t), ac = (t) => lerp(A, C, t); const cr1 = [ab(.36), [306, 200], [352, 168], ac(.33)], cr2 = [ab(.68), [262, 292], [330, 262], [404, 300], ac(.66)];
    const PC = [{ n: '윗조각', p: [A, ...cr1], c: [330, 128] }, { n: '가운데 조각', p: [...cr1, ...cr2.slice().reverse()], c: [325, 222] }, { n: '아랫조각', p: [...cr2, C, B], c: [350, 334] }];
    let sel = null, k = 0, v = 1, tried = {}; const svg = M.svg(780, 450); wood(svg); const g = s('g'); svg.append(g); const say = msgBox(), end = h('div'), sw = h('div');
    const draw = () => {
      M.clear(g); if (sel == null) { PC.forEach((q, i) => { const o = [[0, -14], [6, 2], [0, 18]][i], e = glass(g, q.p.map((p) => add(p, o))); e.style.cursor = 'pointer'; M.keyClick(e).addEventListener('click', () => pick(i)); line(g, add(lerp(q.p[0], q.p[1], .3), add(o, [3, 7])), add(lerp(q.p[0], q.p[1], .55), add(o, [6, 8])), '#fff', 5, { opacity: .7 }); T(g, q.c[0] + o[0], q.c[1] + o[1] + 8, q.n, { sz: 23, halo: '#dff3fa' }); }); return; }
      const E = 1.18; if (sel < 2) { const u = [v, .78, 1.12]; if (k === 1) [0.72, 1.12].forEach((t) => poly(g, [A, ab(t), ac(t)], { fill: 'none', stroke: '#8c6a3a', 'stroke-width': 3, 'stroke-dasharray': '8 9', opacity: .7 })); if (k === 1) glass(g, [A, ab(v), ac(v + (sel ? tilt : tilt))], { 'fill-opacity': .35, stroke: C5 }); }
      else if (k === 1) glass(g, [A, B, C], { 'fill-opacity': .4, stroke: C3 });
      const dash = { 'stroke-dasharray': '10 9' }; const q = PC[sel];
      if (k) { if (sel === 0) { line(g, ab(.36), ab(.36 + (E - .36) * k), C1, 4, dash); line(g, ac(.33), ac(.33 + (E - .33) * k), C1, 4, dash); } else if (sel === 1) { line(g, ab(.36), ab(.36 - .36 * k), C1, 4, dash); line(g, ac(.33), ac(.33 - .33 * k), C1, 4, dash); line(g, ab(.68), ab(.68 + (E - .68) * k), C1, 4, dash); line(g, ac(.66), ac(.66 + (E - .66) * k), C1, 4, dash); } else { line(g, ab(.68), ab(.68 - .68 * k), C1, 4, dash); line(g, ac(.66), ac(.66 - .66 * k), C1, 4, dash); } }
      if (sel === 0) sector(g, A, ab(.3), ac(.3), 44, C4, '', { op: .35 }); if (sel === 2) { sector(g, B, ab(.7), C, 48, C4, '', { op: .35 }); sector(g, C, B, ac(.7), 48, C4, '', { op: .35 }); }
      glass(g, q.p, { fill: '#7cc8e4', 'fill-opacity': .9 }); if (sel === 2) line(g, B, C, C5, 8);
      T(g, 560, 60, '알 수 있는 것', { sz: 22, c: SUB, halo: '#ecd9b2', a: 'start' }); T(g, 560, 94, ['한 각', '두 변의 방향', '한 변, 양 끝 각'][sel], { sz: 26, halo: '#ecd9b2', a: 'start' });
    };
    let tilt = 0; const sl = M.slider({ label: '아랫변 옮기기', min: 70, max: 114, value: 100, fmt: () => '', onInput: (x) => { v = x / 100; draw(); } }), st = M.slider({ label: '아랫변 기울이기', min: -12, max: 6, value: 0, fmt: () => '', onInput: (x) => { tilt = x / 100; draw(); } });
    const pick = (i) => { if (run.busy()) return; sel = i; k = 0; v = 1; tilt = 0; sl.set(100); st.set(0); M.clear(sw); say.say('유리 가게에서 깨진 변을 곧게 늘여 보고 있어요.'); [...pb.children].forEach((x, j) => x.classList.toggle('on', j === i)); run(1300, (t) => { k = t; draw(); }, () => { k = 1; tried[i] = 1; draw(); if (i === 2) { M.cheer('이 조각이면 충분해요!'); AR.win(svg, 350, 240, { r: 210 }); say.say('두 변을 늘이니 <b>한 점에서만</b> 만나요. 만들 수 있는 세모는 하나뿐이에요.', 'g'); M.clear(end).append(find('아랫조각에는 <b>한 변의 길이와 그 양 끝 각의 크기</b>가 그대로 남아 있어요. 이 세 가지를 알면 원래 유리와 합동인 삼각형이 만들어져요.')); } else { say.say('아랫변을 어디에 그어야 할지 알 수 없어요. 만들 수 있는 세모가 끝없이 많아요.', 'r'); M.clear(sw).append(sl.el, st.el); } }); };
    const pb = cards(...PC.map((q, i) => card(q.n, () => pick(i))));
    lay(box, [svg], [ask('한 조각만 가져간다면 어느 조각일까요? 먼저 고른 까닭을 말해 보세요.'), pb, say, sw, M.btn('조각 다시 모으기', () => { run.clear(); sel = null; M.clear(sw); [...pb.children].forEach((x) => x.classList.remove('on')); say.say(''); draw(); }, 'sm'), end]); draw();
  }
  function noteLab(box, run) {
    /* 원래 유리: AB = 5, BC = 8, CA = 7, ∠B = 60° (길이가 정확히 맞는 삼각형) */
    const SD0 = { AB: 5, BC: 8, CA: 7 }, OPP = { A: 'BC', B: 'CA', C: 'AB' }, co = (a, b, c) => M.deg(Math.acos((b * b + c * c - a * a) / (2 * b * c))), AN = { A: co(8, 5, 7), B: 60, C: co(5, 8, 7) }, ALL = ['AB', 'BC', 'CA', 'A', 'B', 'C'];
    const isS = (x) => x.length === 2, lb = (x) => (isS(x) ? sg(x) + ' = ' + SD0[x] + ' cm' : '∠' + x + (x === 'B' ? ' = 60°' : ' ≈ ' + Math.round(AN[x]) + '°'));
    let sel = [], res = null, k = 0, size = 1, got = {}; const K = 30, svg = M.svg(780, 450); wood(svg); sheet(svg, 14, 18, 300, 414); sheet(svg, 330, 18, 436, 414); const g = s('g'); svg.append(g); const say = msgBox(), chips = h('div', { class: 'm5-cards' }), slots = h('div', { class: 'm5-slots' }), end = h('div'), sw = h('div');
    /* 주어진 세 가지로 만들 수 있는 (AB, BC, CA)를 모두 찾는다 */
    const solve = (ks) => {
      const S = ks.filter(isS), G = ks.filter((x) => !isS(x)); if (S.length === 3) return [[5, 8, 7]]; if (!S.length) return null; if (S.length === 1) return [[5, 8, 7]];
      const v = G[0], op = OPP[v]; if (!S.includes(op)) return [[5, 8, 7]]; /* 끼인각 */
      const ad = S.find((x) => x !== op), oth = ['AB', 'BC', 'CA'].find((x) => !S.includes(x)), p = SD0[ad], o = SD0[op], cs = Math.cos(M.rad(AN[v])), dd = o * o - p * p * (1 - cs * cs), r = [p * cs + Math.sqrt(dd), p * cs - Math.sqrt(dd)].filter((x) => x > .01); return r.sort((x, y) => Math.abs(x - SD0[oth]) - Math.abs(y - SD0[oth])).map((x) => ['AB', 'BC', 'CA'].map((n) => (n === oth ? x : SD0[n])));
    };
    const tri = ([c, a, b], x, y, kk) => { const B = [x, y], C = [x + a * kk, y], t = Math.acos((a * a + c * c - b * b) / (2 * a * c)); return [[x + c * kk * Math.cos(t), y - c * kk * Math.sin(t)], B, C]; };
    const names = (p, sz = 24) => { const m = mul(p.reduce(add, [0, 0]), 1 / 3); 'ABC'.split('').forEach((n, i) => { const u = unit(sub(p[i], m)); T(g, p[i][0] + u[0] * 22, p[i][1] + u[1] * 22 + 8, n, { sz }); }); };
    const draw = () => {
      M.clear(g); T(g, 164, 54, '깨지기 전의 유리', { sz: 22, c: SUB }); const p = tri([5, 8, 7], 44, 330, K); glass(g, p); names(p);
      const nm = { AB: [p[0], p[1]], BC: [p[1], p[2]], CA: [p[2], p[0]] }; Object.keys(nm).forEach((x) => { const on = sel.includes(x), [a, b] = nm[x], m = mid(a, b); if (on) line(g, a, b, C5, 8); const of = x === 'AB' ? [-34, 0] : x === 'BC' ? [0, 34] : [32, -2]; T(g, m[0] + of[0], m[1] + of[1] + (x === 'BC' ? 0 : 4), String(SD0[x]), { sz: 24, c: on ? C5 : INK }); });
      [['A', 1, 2, 0], ['B', 2, 0, 1], ['C', 0, 1, 2]].forEach(([n, i, j, m]) => { if (sel.includes(n)) sector(g, p[m], p[i], p[j], 34, C4, '', { op: .6 }); }); T(g, 164, 412, '변의 길이 단위: cm', { sz: 19, c: SUB });
      T(g, 548, 54, res === null ? '유리 가게에서 만든 유리' : res.inf ? '크기를 바꿔도 세 각은 그대로' : (res.length > 1 ? '두' : '한') + ' 장이 나왔어요', { sz: 22, c: res && (res.inf || res.length > 1) ? '#b8321f' : SUB });
      if (!res || !k) { if (!res) T(g, 548, 235, '쪽지를 기다리는 중', { sz: 24, c: '#8ba8c2' }); return; }
      if (res.inf) { [.55, 1.35].forEach((z) => { const q = tri([5 * z, 8 * z, 7 * z], 548 - 4 * K * z, 380, K); poly(g, q, { fill: 'none', stroke: '#8c6a3a', 'stroke-width': 3, 'stroke-dasharray': '8 9' }); }); const q = tri([5 * size, 8 * size, 7 * size], 548 - 4 * K * size, 380, K); glass(g, q, { stroke: C1, opacity: k }); return; }
      if (res.length === 1) { const q = tri(res[0], 428, 330 - (1 - k) * 60, K).map((x) => x); glass(g, q, { stroke: C3, opacity: k }); names(q); return; }
      res.forEach((r, i) => { const kk = 19, q = tri(r, [366, 566][i], 300, kk); glass(g, q, { stroke: i ? C1 : C3, opacity: k }); names(q, 21); T(g, (q[1][0] + q[2][0]) / 2, 366, i ? '다른 유리' : '원래 유리', { sz: 21, c: i ? C1 : C3 }); });
    };
    const kind = (ks) => { const S = ks.filter(isS), G = ks.filter((x) => !isS(x)); if (S.length === 3) return 'SSS'; if (!S.length) return 'AAA'; if (S.length === 2) return S.includes(OPP[G[0]]) ? 'SSA' : 'SAS'; return G.every((v) => OPP[v] !== S[0]) ? 'ASA' : 'AAS'; };
    const SL = [['SSS', '세 변의 길이'], ['SAS', '두 변의 길이와 그 끼인각의 크기'], ['ASA', '한 변의 길이와 그 양 끝 각의 크기']]; const board = () => { M.clear(slots); SL.forEach(([x, t]) => slots.append(h('div', { class: 'm5-slot' + (got[x] ? ' got' : ''), html: got[x] ? '<b>' + x + ' 합동</b>: ' + t : '한 장만 나오는 쪽지를 찾아요' }))); slots.append(h('div', { class: 'm5-slot' + (got.no ? ' got' : ''), html: got.no ? '다른 유리가 나온 쪽지: ' + got.no : '다른 유리도 나오는 쪽지를 찾아요' })); };
    const chipUI = () => { M.clear(chips); ALL.forEach((x) => chips.append(card(lb(x), () => { if (run.busy()) return; if (sel.includes(x)) sel = sel.filter((y) => y !== x); else if (sel.length < 3) sel = sel.concat(x); else { say.say('쪽지에는 세 가지만 적을 수 있어요. 하나를 먼저 빼 주세요.', 'r'); return; } res = null; k = 0; M.clear(sw); say.say(sel.length === 3 ? '유리가 몇 장 나올지 예상해서 골라 주세요.' : '세 가지를 골라요. 지금 ' + sel.length + '가지예요.'); chipUI(); draw(); }, sel.includes(x) ? 'on' : ''))); };
    const zs = M.slider({ label: '크기 바꾸기', min: 50, max: 140, value: 100, fmt: () => '', onInput: (x) => { size = x / 100; draw(); } });
    const send = (g0) => {
      if (run.busy()) return; if (sel.length < 3) { say.say('먼저 세 가지를 골라 주세요.', 'r'); return; } if (res) return; const kd = kind(sel), r = solve(sel); res = r || { inf: true }; size = 1; zs.set(100); const one = !!r && r.length === 1; draw();
      run(800, (t) => { k = t; draw(); }, () => {
        k = 1; draw(); const ok = g0 === one, pre = ok ? '예상이 맞았어요. ' : '예상과 달랐어요. ', nw = !got[kd]; let t;
        if (kd === 'SSS') t = '세 변의 길이가 정해지면 모양도 크기도 하나예요.'; else if (kd === 'SAS') t = '적은 각이 두 변의 <b>끼인각</b>이라 끝점이 딱 정해져요.'; else if (kd === 'ASA') t = '한 변의 양 끝에서 뻗은 두 반직선은 한 점에서만 만나요.';
        else if (kd === 'AAS') t = '두 각을 알면 나머지 한 각도 180°에서 빼서 알 수 있어요. 결국 <b>한 변과 그 양 끝 각</b>을 아는 것과 같아요.'; else if (kd === 'AAA') { t = '세 각만으로는 크기를 정할 수 없어요. 끝없이 많이 나와요.'; M.clear(sw).append(zs.el); }
        else if (!one) t = '적은 각이 두 변의 끼인각이 아니라서 두 장이 나왔어요.'; else t = '이번 치수로는 한 장이지만, 끼인각이 아니면 치수에 따라 두 장이 될 수도 있어요. 그래서 합동 조건으로 쓰지 않아요.';
        say.say(pre + t, ok ? 'g' : 'r'); if (['SSS', 'SAS', 'ASA'].includes(kd)) got[kd] = 1; if (!one && !got.no) got.no = kd === 'AAA' ? '세 각' : '두 변과 끼인각이 아닌 각'; board();
        if (got.SSS && got.SAS && got.ASA && got.no && !got.end) { got.end = 1; AR.win(svg, 548, 240, { r: 210 }); M.cheer('합동 조건을 모두 찾았어요!'); end.append(find('여섯 가지를 다 재지 않아도 돼요. <b>SSS, SAS, ASA</b> 중 하나만 맞으면 두 삼각형은 합동이에요.')); } else if (nw && got[kd] === 1) { AR.win(svg, 548, 240, { r: 170 }); M.cheer(kd + ' 합동 발견!'); }
      });
    };
    lay(box, [svg, chips], [ask('쪽지에 적을 세 가지를 고르세요. 유리는 몇 장 나올까요?'), cards(card('딱 한 장', () => send(true)), card('두 장 이상', () => send(false)), M.btn('새 쪽지', () => { if (run.busy()) return; sel = []; res = null; k = 0; M.clear(sw); chipUI(); say.say('세 가지를 골라요.'); draw(); }, 'sm')), say, sw, slots, end]);
    board(); chipUI(); say.say('세 가지를 골라요.'); draw();
  }

  /* ========== 9. 보스 퀴즈 ========== */
  const fig = (w, hh, f) => () => { M.d3.ensure(); const v = M.svg(w, hh); v.append(s('rect', { x: 1, y: 1, width: w - 2, height: hh - 2, rx: 14, fill: PAPER, stroke: '#c6dff0', 'stroke-width': 2 })); f(v); return '<div style="max-width:' + w + 'px;margin:0 auto">' + v.outerHTML + '</div>'; };
  const QZ = [
    { q: '네 점 A, B, C, D가 이 순서로 직선 l 위에 있어요. 다음 중 <b>옳지 않은</b> 것은?', fig: fig(460, 90, (v) => { line(v, [20, 40], [440, 40], C2, 4); 'ABCD'.split('').forEach((n, i) => { dotp(v, [80 + i * 100, 40], C1, 8); T(v, 80 + i * 100, 74, n, { sz: 24 }); }); T(v, 432, 28, 'l', { sz: 22, c: C2 }); }), choices: [nt('line', 'AD') + ' = ' + nt('line', 'BC'), nt('ray', 'CB') + ' = ' + nt('ray', 'CA'), nt('ray', 'BD') + ' = ' + nt('ray', 'DB'), sg('AC') + ' = ' + sg('CA')], a: 2, ex: nt('ray', 'BD') + '는 B에서 시작하고 ' + nt('ray', 'DB') + '는 D에서 시작해요. 시작점과 방향이 다르므로 서로 다른 반직선이에요.' },
    { q: '점 M은 선분 AB의 중점, 점 N은 선분 BC의 중점이에요. ' + sg('AB') + ' = 14 cm, ' + sg('BC') + ' = 6 cm일 때, ' + sg('MN') + '의 길이는? (세 점 A, B, C는 이 순서로 한 직선 위에 있어요.)', fig: fig(500, 100, (v) => { const x = (t) => 40 + t * 21; line(v, [x(0), 42], [x(20), 42], INK, 5); [['A', 0], ['M', 7], ['B', 14], ['N', 17], ['C', 20]].forEach(([n, t]) => { dotp(v, [x(t), 42], 'MN'.includes(n) ? C5 : INK, 8); T(v, x(t), 78, n, { sz: 24, c: 'MN'.includes(n) ? C5 : INK }); }); }), choices: ['20 cm', '10 cm', '7 cm', '8 cm'], a: 1, ex: sg('MB') + ' = 7 cm, ' + sg('BN') + ' = 3 cm이므로 ' + sg('MN') + ' = 7 + 3 = 10 (cm)예요.' },
    { q: '세 직선이 한 점에서 만나요. ∠x의 크기는?', fig: fig(440, 270, (v) => { const O = [220, 135], d = [10, 58, 125]; const e = [...d, ...d.map((t) => t + 180)].map((t) => add(O, dir(t, 118))); sector(v, O, e[0], e[1], 56, C2, '48°', { gap: 28 }); sector(v, O, e[4], e[5], 56, C3, '67°', { gap: 28 }); sector(v, O, e[2], e[3], 56, C1, 'x', { gap: 22, sz: 26 }); [0, 1, 2].forEach((i) => line(v, e[i], e[i + 3], INK, 4)); }), choices: ['48°', '67°', '115°', '65°'], a: 3, ex: '67°인 각의 맞꼭지각은 위쪽에 있고 크기가 같아요. 48°, 67°, ∠x가 모여 평각이 되므로 ∠x = 180° − 48° − 67° = 65°예요.' },
    { q: '점 P와 직선 l 사이의 거리는?', fig: fig(460, 230, (v) => { const P = [170, 40]; line(v, [20, 180], [440, 180], C2, 4); T(v, 430, 168, 'l', { sz: 22, c: C2 }); [[57, 'A', '9 cm', 103, 108, 'end'], [170, 'B', '7 cm', 177, 122, 'start'], [283, 'C', '9 cm', 262, 164, 'end'], [389, 'D', '13 cm', 292, 104, 'start']].forEach(([x, n, t, tx, ty, a], i) => { line(v, P, [x, 180], i === 1 ? C1 : SUB, 4); dotp(v, [x, 180], INK, 7); T(v, x, 214, n, { sz: 23 }); T(v, tx, ty, t, { sz: 19, a }); }); right(v, [170, 180], P, [290, 180], 16); dotp(v, P, C1, 8); T(v, 170, 26, 'P', { sz: 24 }); }), choices: ['7 cm', '9 cm', '13 cm', '알 수 없다'], a: 0, ex: '점 P에서 직선 l에 내린 수선의 발은 B예요. 거리는 ' + sg('PB') + '의 길이인 7 cm예요.' },
    { q: '그림의 직육면체에서 모서리 AB와 <b>꼬인 위치</b>에 있는 모서리는?', fig: fig(420, 270, (v) => { const p = { A: [60, 90], B: [270, 90], C: [350, 42], D: [140, 42], E: [60, 220], F: [270, 220], G: [350, 172], H: [140, 172] }; ['DH', 'EH', 'HG'].forEach((e) => line(v, p[e[0]], p[e[1]], '#9aa3ae', 3, { 'stroke-dasharray': '7 7' })); poly(v, [p.A, p.B, p.F, p.E], { fill: '#a9def0', 'fill-opacity': .4 }); poly(v, [p.B, p.C, p.G, p.F], { fill: '#6fb6d2', 'fill-opacity': .4 }); poly(v, [p.A, p.B, p.C, p.D], { fill: '#d8f1fa', 'fill-opacity': .6 }); ['BC', 'CD', 'DA', 'AE', 'BF', 'EF', 'FG', 'CG'].forEach((e) => line(v, p[e[0]], p[e[1]], INK, 4)); line(v, p.A, p.B, C1, 7); const of = { A: [-20, 0], B: [14, 28], C: [20, 0], D: [-8, -10], E: [-18, 18], F: [8, 28], G: [20, 14], H: [18, -8] }; Object.keys(p).forEach((k) => T(v, p[k][0] + of[k][0], p[k][1] + of[k][1] + 6, k, { sz: 22 })); }), choices: ['모서리 BC', '모서리 HG', '모서리 CG', '모서리 EF'], a: 2, ex: '모서리 BC는 점 B에서 만나고, 모서리 HG와 EF는 평행해요. 모서리 CG는 만나지도 않고 평행하지도 않으므로 꼬인 위치에 있어요.' },
    { q: 'l ∥ m일 때, ∠x의 크기는?', fig: fig(460, 260, (v) => { const S = [130, 50], V = [330, 50 + 200 * Math.tan(M.rad(25))], y = 220, E = [V[0] - (y - V[1]) / Math.tan(M.rad(40)), y]; [[50, 'l'], [y, 'm']].forEach(([t, n]) => { line(v, [20, t], [440, t], C2, 4); T(v, 430, t - 12, n, { sz: 22, c: C2 }); }); sector(v, S, [440, 50], V, 62, C1, '25°', { gap: 28 }); sector(v, E, V, [440, y], 44, C3, '40°', { gap: 28 }); sector(v, V, S, E, 40, C5, 'x', { gap: 20, sz: 26 }); line(v, S, V, INK, 5); line(v, V, E, INK, 5); }), choices: ['115°', '65°', '40°', '90°'], a: 1, ex: '꺾인 점을 지나고 l에 평행한 직선을 그으면 엇각의 크기가 같아서 ∠x = 25° + 40° = 65°예요.' },
    { q: '한 평면 위의 두 직선 l, m이 다른 한 직선 n과 만나요. l과 m이 <b>반드시 평행한</b> 경우는?', choices: ['맞꼭지각의 크기가 같다', '8개의 교각이 생긴다', '동위각의 크기가 70°, 110°이다', '엇각의 크기가 서로 같다'], a: 3, ex: '엇각의 크기가 같으면 두 직선은 평행해요. 맞꼭지각의 크기는 두 직선이 평행하지 않아도 언제나 같고, 동위각의 크기가 서로 다르면 평행하지 않아요.' },
    { q: '∠XOY와 크기가 같은 ∠CAB를 작도해요. 점 O를 중심으로 원을 그려 점 P, Q를 찍고, <b>같은 반지름</b>으로 점 A를 중심으로 원을 그려 점 D를 찍었어요. 바로 다음에 컴퍼스로 재어야 할 길이는?', choices: [sg('PQ'), sg('OP'), sg('AD'), sg('OA')], a: 0, ex: '두 변이 벌어진 정도인 ' + sg('PQ') + '의 길이를 재어 점 D를 중심으로 원을 그려요. ' + sg('OP') + '의 길이는 이미 옮겼어요.' },
    { q: '두 변의 길이가 5 cm, 9 cm인 삼각형이 있어요. 나머지 한 변의 길이가 될 수 있는 것은?', choices: ['4 cm', '14 cm', '11 cm', '3 cm'], a: 2, ex: '11 cm이면 가장 긴 변이 11 cm이고, 이것은 5 + 9 = 14 (cm)보다 짧아요. 4 cm와 3 cm이면 5 cm와 더해도 9 cm보다 길지 않고, 14 cm이면 두 변의 합과 같아서 삼각형이 되지 않아요.' },
    { q: '다음 중 △ABC ≡ △DEF라고 할 수 있는 것은?', wide: true, choices: ['∠A = ∠D, ∠B = ∠E, ∠C = ∠F', sg('AB') + ' = ' + sg('DE') + ', ' + sg('BC') + ' = ' + sg('EF') + ', ∠B = ∠E', sg('AB') + ' = ' + sg('DE') + ', ' + sg('BC') + ' = ' + sg('EF') + ', ∠A = ∠D', sg('AB') + ' = ' + sg('DE') + ', ' + sg('BC') + ' = ' + sg('EF')], a: 1, ex: '두 변의 길이가 각각 같고 <b>그 끼인각</b>인 ∠B와 ∠E의 크기가 같으므로 SAS 합동이에요. ∠A는 변 AB와 BC의 끼인각이 아니에요.' },
    { q: '점 O는 선분 AC와 선분 BD의 중점이에요. △OAB와 △OCD의 합동 조건은?', fig: fig(440, 240, (v) => { const A = [70, 46], C = [370, 194], O = mid(A, C), B = [110, 206], D = sub(mul(O, 2), B); poly(v, [O, A, B], { fill: '#f7cfa0', 'fill-opacity': .7 }); poly(v, [O, C, D], { fill: '#b7dcf0', 'fill-opacity': .7 }); [[A, C], [B, D], [A, B], [C, D]].forEach(([a, b]) => line(v, a, b, INK, 4)); [['A', A, -18, 0], ['B', B, -18, 14], ['C', C, 18, 14], ['D', D, 18, 0], ['O', O, 0, -18]].forEach(([n, p, x, y]) => { dotp(v, p, C1, 6); T(v, p[0] + x, p[1] + y + 4, n, { sz: 23 }); }); }), choices: ['SSS 합동', 'ASA 합동', '합동이 아니다', 'SAS 합동'], a: 3, ex: sg('OA') + ' = ' + sg('OC') + ', ' + sg('OB') + ' = ' + sg('OD') + '이고 맞꼭지각이므로 ∠AOB = ∠COD예요. 두 변과 그 끼인각이 같으니 SAS 합동이에요.' },
  ];
  M.reg('g1u5a9', {
    unit: U, sec: 7, order: 1, page: 177, kind: 'quiz', title: 'Ⅴ단원 보스 퀴즈: 자와 컴퍼스의 문',
    scene: { icon: '★', tag: '설계실의 마지막 문', html: '불빛, 의자 다리, 모래밭, 유리 상자, 주차 칸, 컴퍼스, 막대, 깨진 유리에서 찾은 약속을 모두 꺼낼 시간이에요. 답을 고르기 전에 <b>어떤 성질을 쓰는지</b> 먼저 말해 보세요.', q: '눈으로 보이는 대로 말고, 까닭으로 고를 수 있을까?' },
    concept: li('<ul><li>맞꼭지각의 크기는 서로 같아요.</li><li>공간에서 만나지도 않고 평행하지도 않은 두 직선은 꼬인 위치에 있어요.</li><li>평행한 두 직선에서 동위각과 엇각의 크기는 각각 같고, 거꾸로도 성립해요.</li><li>삼각형에서 한 변의 길이는 다른 두 변의 길이의 합보다 작아요.</li><li>삼각형의 합동 조건: SSS 합동, SAS 합동, ASA 합동</li></ul>'),
    notes: { ask: ['답을 고른 까닭을 성질의 이름으로 말해 볼까요?', '보기 중 가장 헷갈린 것은 무엇이었나요?'], err: ['평행하지 않은 두 직선에서도 동위각의 크기가 같다고 판단', '끼인각을 확인하지 않고 SAS 합동이라고 판단'], min: 15 },
    mount(el) { M.d3.ensure(); el.append(M.quiz(QZ.map((q) => Object.assign({}, q, { q: li(q.q), ex: li(q.ex), choices: q.choices.map(li) }, q.fig ? { fig: q.fig() } : {})))); },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand;
  M.genBank[U] = [
    () => { const p = R(2, 12), q = R(2, 12); return { q: '세 점 A, B, C가 이 순서로 한 직선 위에 있고, 점 M은 선분 AB의 중점, 점 N은 선분 BC의 중점이다. 선분 AB의 길이가 ' + 2 * p + ' cm, 선분 BC의 길이가 ' + 2 * q + ' cm일 때, 선분 MN의 길이는 몇 cm인가?', n: p + q }; },
    () => { const k = R(2, 12); return { q: '점 M은 선분 AB의 중점이고 점 N은 선분 AM의 중점이다. 선분 AM의 길이가 ' + 2 * k + ' cm일 때, 선분 NB의 길이는 몇 cm인가?', n: 3 * k }; },
    () => { const p = R(25, 80), q = R(25, 80); return { q: '평각을 세 각으로 나누었더니 두 각의 크기가 ' + p + '°, ' + q + '°였다. 나머지 한 각의 크기는 몇 도인가?', n: 180 - p - q }; },
    () => { const a = R(2, 5), x = R(12, 25), b = R(1, 20); return { q: '맞꼭지각인 두 각의 크기가 각각 (' + a + 'x + ' + b + ')°, ' + (a * x + b) + '°일 때, x의 값은?', n: x }; },
    () => { const p = R(35, 85); return { q: '평행한 두 직선이 한 직선과 만나서 생기는 교각 중 한 각의 크기가 ' + p + '°이다. 이 각의 엇각과 합하여 평각을 이루는 각의 크기는 몇 도인가?', n: 180 - p }; },
    () => { const p = R(3, 9), q = p + R(1, 6); return { q: '삼각형의 두 변의 길이가 ' + p + ' cm, ' + q + ' cm이다. 나머지 한 변의 길이를 x cm라 할 때, x의 값이 될 수 있는 자연수는 모두 몇 개인가?', n: 2 * p - 1 }; },
    () => { const a = R(35, 85), e = R(35, 85); return { q: '△ABC ≡ △DEF이고 ∠A = ' + a + '°, ∠E = ' + e + '°일 때, ∠C의 크기는 몇 도인가?', n: 180 - a - e }; },
    () => { const k = R(3, 10); return { q: '밑면이 ' + ['삼', '사', '오', '육', '칠', '팔', '구', '십'][k - 3] + '각형인 각기둥에서 교선은 모두 몇 개인가?', n: 3 * k }; },
  ];
  M.detectCases.push(
    [U, '세 점 A, B, C가 이 순서로 한 직선 위에 있을 때, 같은 도형끼리 짝 짓기', ['직선 AB와 직선 BC는 같은 직선이다', '반직선 AB와 반직선 AC는 같은 반직선이다', '반직선 AB와 반직선 BA는 같은 반직선이다'], 2, '반직선은 시작점과 방향이 모두 같아야 해요. 반직선 AB는 A에서, 반직선 BA는 B에서 시작해요.', '반직선 AB와 반직선 BA는 서로 다른 반직선이다'],
    [U, '두 직선 l, m이 직선 n과 만나서 생기는 동위각의 크기가 75°, 70°일 때, l과 m이 평행한지 알아보기', ['두 각은 동위각이다', '동위각의 크기는 언제나 같으므로 재는 과정에서 틀린 것이다', '따라서 l과 m은 평행하다'], 1, '동위각은 위치의 이름이에요. 크기가 같은 것은 두 직선이 평행할 때뿐이에요.', '동위각의 크기가 서로 다르므로 l과 m은 평행하지 않다'],
    [U, '삼각형의 세 변의 길이가 6 cm, 8 cm, x cm일 때, x = 14가 될 수 있는지 알아보기', ['x = 14이면 가장 긴 변의 길이는 14 cm이다', '나머지 두 변의 길이의 합은 6 + 8 = 14 (cm)이다', '14 cm로 같으므로 삼각형을 만들 수 있다'], 2, '가장 긴 변은 나머지 두 변의 길이의 합보다 짧아야 해요. 같으면 납작하게 겹쳐요.', '14 = 6 + 8이므로 삼각형을 만들 수 없다'],
    [U, '선분 AC와 선분 BD가 점 O에서 만나고 점 O가 두 선분의 중점일 때, △OAB ≡ △OCD임을 설명하기', ['점 O가 중점이므로 선분 OA와 OC, 선분 OB와 OD의 길이가 각각 같다', '맞꼭지각이므로 ∠AOB = ∠COD이다', '두 변의 길이와 그 끼인각의 크기가 각각 같으므로 SAS 합동이다'], -1, '끼인각이 같은 까닭까지 차례로 바르게 썼어요. 모두 맞아요.', '△OAB ≡ △OCD (SAS 합동)']
  );
  M.raidBank.push(
    [U, '공간에서 만나지도 않고 평행하지도 않은 두 직선의 위치 관계는?', ['일치한다', '꼬인 위치에 있다', '직교한다', '한 평면 위에 있다'], 1],
    [U, '두 직선이 만날 때 서로 마주 보는 교각의 이름은?', ['동위각', '엇각', '맞꼭지각', '끼인각'], 2],
    [U, '작도에서 선분의 길이를 옮길 때 쓰는 도구는?', ['컴퍼스', '각도기', '삼각자', '눈금 없는 자'], 0],
    [U, '한 변의 길이와 그 양 끝 각의 크기가 각각 같은 두 삼각형의 합동 조건은?', ['SSS 합동', 'SAS 합동', '합동이 아니다', 'ASA 합동'], 3]
  );
  M.gradeTasks.push({ u: U, q: '선분 AB의 중점을 M이라 하고, 점 M을 지나고 선분 AB에 수직인 직선 위에 점 P를 잡았다. 점 P가 점 M과 다른 점일 때, 선분 PA와 선분 PB의 길이가 같음을 설명하시오.', a: ['△PAM과 △PBM에서', '선분 AM과 BM의 길이가 같고, 선분 PM은 공통', '따라서 두 삼각형은 SAS 합동이므로', '선분 PA와 PB의 길이가 같다.'],
    c: [['선분 AM과 BM의 길이가 같음을 썼다', 1, 1, '점 M이 선분 AB의 중점이라는 조건을 바르게 썼어요.'], ['선분 PM이 공통임을 썼다', 1, 1, '두 삼각형이 함께 쓰는 변을 찾았어요.'], ['끼인각 ∠PMA = ∠PMB = 90°임을 썼다', 2, 0, 'SAS 합동이라고 했지만 끼인각의 크기가 같다는 말이 빠졌어요.'], ['합동을 이용하여 선분 PA와 PB의 길이가 같다고 결론을 썼다', 1, 1, '대응변의 길이가 같다는 결론은 맞아요. 앞의 빠진 부분을 어떻게 볼지 함께 이야기해 보세요.']] });
})();
