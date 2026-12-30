/* 2학년 Ⅳ. 연립일차방정식 : 두 조건을 한꺼번에 만족하는 값을 찾는 활동 */
(function () {
  const { h, s, fr } = M;
  const U = 'g2u4', A3 = M.art, soon = (ms, el, fn) => setTimeout(() => { if (el.isConnected) fn(); }, A3.quiet() ? 0 : ms);
  /* 한 번만 만들어 두고 다시 붙이는 배경 */
  const roomBg = (w, hh, y, o = {}) => A3.scene('room', { w, h: hh, ground: y, window: false, wall: '#dcedf8', floor: '#d9b387', ...o });
  const hop = (box, sel, o = {}) => [...box.querySelectorAll(sel)].forEach((e, i) => A3.drop(e, { h: o.h || 30, ms: o.ms || 400, delay: i * (o.gap || 28) }));
  const INK = '#112135', SUB = '#587186', BLUE = '#2f6fd0', ORG = '#d9741f', GRN = '#11895c', RED = '#c2402e';
  const mn = M.minus, won = (v) => mn(v.toLocaleString('en-US')) + '원';
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 20, 'font-weight': o.w || 800, fill: o.c || INK, text: t, 'pointer-events': 'none' }); if (o.halo) { e.setAttribute('stroke', '#fff'); e.setAttribute('stroke-width', 6); e.setAttribute('stroke-linejoin', 'round'); e.setAttribute('paint-order', 'stroke'); } g.append(e); return e; };
  /* 연립방정식 묶음 표기 */
  const sys = (a, b) => '<span class="g4-sys"><span>' + a + '</span><span>' + b + '</span></span>';
  const lin = (a, b, c) => M.poly([[a, 'x'], [b, 'y']]) + ' = ' + mn(c);
  /* 읽는 소리에 맞는 조사 */
  const reul = (n) => mn(n) + ('013678'.includes(String(n).slice(-1)) ? '을' : '를');
  const ro = (n) => mn(n) + ('036'.includes(String(n).slice(-1)) ? '으로' : '로');
  const CN = ['', '①', '②', '③', '④', '⑤', '⑥'];
  const cReul = (k) => CN[k] + ([1, 3, 6].includes(k) ? '을' : '를');
  const cWa = (k) => CN[k] + ([1, 3, 6].includes(k) ? '과' : '와');

  M.addCss('g2u4', `
    .g4-sys { display: inline-flex; flex-direction: column; align-items: flex-start; gap: .18em; padding-left: .85em; position: relative; vertical-align: middle; line-height: 1.35; text-align: left; white-space: nowrap; margin: 0 .15em; }
    .g4-sys::before { content: ""; position: absolute; left: .1em; top: .1em; bottom: .1em; width: .55em; background: currentColor; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 100' preserveAspectRatio='none'%3E%3Cpath d='M18 2 C9 2 10 10 10 22 L10 36 C10 45 8 49 2 50 C8 51 10 55 10 64 L10 78 C10 90 9 98 18 98' fill='none' stroke='%232a1d14' stroke-width='2.4' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E") center/100% 100% no-repeat; mask-size: 100% 100%; -webkit-mask-size: 100% 100%; }
    .g4-read { display: grid; gap: 8px; }
    .g4-cond { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 10px; background: #fff; border: 1px solid var(--line); border-left: 7px solid var(--c); border-radius: 12px; padding: 9px 12px; font-size: 1.08rem; box-shadow: 0 3px 8px rgba(31, 67, 114, .1); }
    .g4-cond b.e { font-size: 1.25rem; white-space: nowrap; }
    .g4-cond i { font-style: normal; font-weight: 800; white-space: nowrap; padding: 3px 11px; border-radius: 99px; background: var(--soft); }
    .g4-cond i.ok { background: #dcf3e6; color: #0b7a50; } .g4-cond i.no { background: #fde2dc; color: #b8321f; }
    .g4-find { background: linear-gradient(#f0f9fe, #e1f2fe); border: 2px solid #97ccfe; border-radius: 14px; padding: 11px 15px; font-size: 1.1rem; line-height: 1.6; box-shadow: 0 4px 10px rgba(28, 116, 183, .16); }
    .g4-find b { color: #0e6aaa; }
    .g4-eqs { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 10px 16px; font-size: 1.25rem; font-weight: 700; line-height: 1.75; box-shadow: 0 3px 8px rgba(31, 67, 114, .1); }
    .g4-eqs .sm { font-size: 1rem; color: var(--sub); font-weight: 600; }
    .g4-col { display: inline-grid; justify-items: end; font-variant-numeric: tabular-nums; }
    .g4-col .ln { border-top: 2.5px solid #112135; padding-top: 2px; width: 100%; text-align: right; }
    .g4-ch { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
    .g4-story { font-size: 1.16rem; font-weight: 700; line-height: 1.6; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 12px 16px; margin-bottom: 10px; box-shadow: 0 3px 8px rgba(31, 67, 114, .1); }
    .g4-opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px; margin: 8px 0; }
    .g4-opt { border: 2px solid var(--line); border-radius: 14px; background: linear-gradient(#fff, #eaf6fe); padding: 10px 14px; font-size: 1.12rem; font-weight: 700; color: #112135; cursor: pointer; text-align: left; box-shadow: 0 4px 0 #add1e9, 0 8px 14px rgba(31, 67, 114, .12); transition: transform .15s; }
    .g4-opt:hover { transform: translateY(-2px); } .g4-opt.ok { border-color: #12a36d; background: #e5f8ee; } .g4-opt.no { border-color: #d9573f; background: #fdeae5; opacity: .75; }
    .g4-tile { cursor: pointer; } .g4-tile:hover .tp { filter: brightness(1.05); }
    .g4-cx { flex: 1 1 520px; min-width: 0; } .g4-sd { flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 10px; }
    .g4-count { font-weight: 800; font-size: 1.05rem; }
    @media (max-width: 640px) { .g4-cx, .g4-sd { flex-basis: 100%; } .g4-eqs { font-size: 1.02rem; padding: 10px 12px; } .g4-cond { font-size: .98rem; grid-template-columns: 1fr auto; } .g4-cond b.e { grid-column: 1 / -1; } .g4-opts { grid-template-columns: 1fr; } }
  `);

  /* ---------- 입체 물건 (가운데 아래가 x, y) ---------- */
  const OBJ = {
    choco(x, y, k = 1) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(3, 1, 17, 4, .3), M.d3.box(-12, -44, 22, 44, 7, '#7a4326'), s('rect', { x: -12, y: -30, width: 22, height: 18, fill: M.d3.face('#e8b64c') }), s('rect', { x: -8, y: -23, width: 14, height: 3, rx: 1.5, fill: '#7a4326' })); return g; },
    milk(x, y, k = 1) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(3, 1, 17, 4, .3), M.d3.box(-12, -34, 22, 34, 7, '#dfeefb'), s('path', { d: 'M-12,-34 L-7,-46 H12 L10,-34 Z', fill: M.d3.face('#3f87d6') }), s('path', { d: 'M10,-34 L12,-46 L17,-38.2 Z', fill: '#2b5f9c' }), s('rect', { x: -7, y: -50, width: 19, height: 5, rx: 1.5, fill: '#6fa9e6' }), s('rect', { x: -12, y: -22, width: 22, height: 11, fill: M.d3.face('#3f87d6') })); return g; },
    note(x, y, k = 1) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(3, 1, 20, 4, .3), M.d3.box(-15, -42, 28, 42, 6, '#2f8a72'), s('rect', { x: -15, y: -42, width: 5, height: 42, fill: '#1d5e4d' }), s('rect', { x: -6, y: -34, width: 14, height: 9, rx: 1.5, fill: '#f3f9fe' })); return g; },
    pencil(x, y, k = 1) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(2, 1, 9, 3, .3), s('rect', { x: -5, y: -40, width: 10, height: 34, fill: M.d3.cyl('#f0b429') }), s('path', { d: 'M-5,-40 L0,-54 L5,-40 Z', fill: M.d3.cyl('#edcfa0') }), s('path', { d: 'M-1.9,-48.8 L0,-54 L1.9,-48.8 Z', fill: '#2b2b2b' }), s('rect', { x: -5, y: -7, width: 10, height: 7, rx: 2, fill: M.d3.cyl('#e06a62') })); return g; },
    bench(x, y, k, n) { const w = n * 18 + 8, g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(3, 1, w / 2 + 6, 4, .3)); for (let i = 0; i < n; i++) { const cx = -w / 2 + 13 + i * 18; g.append(s('rect', { x: cx - 8, y: -42, width: 16, height: 28, rx: 5, fill: M.d3.face(n === 2 ? '#4d8fd8' : '#e08a3c') }), s('path', { d: 'M' + (cx - 5) + ',-39 h10', stroke: '#fff', 'stroke-width': 2, opacity: .55, 'stroke-linecap': 'round' }), s('rect', { x: cx - 7, y: -20, width: 17, height: 7, rx: 3.5, fill: M.d3.face(n === 2 ? '#8dbdf0' : '#f5bd85') })); } g.append(s('rect', { x: -w / 2 + 4, y: -8, width: 5, height: 8, fill: '#5b3719' }), s('rect', { x: w / 2 - 9, y: -8, width: 5, height: 8, fill: '#5b3719' }), M.d3.box(-w / 2, -15, w, 8, 6, '#a56b37')); return g; },
    can(x, y, k = 1) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(2, 0, 16, 5, .3), s('path', { d: 'M-13,-44 V-3 A13,4.4 0 0 0 13,-3 V-44 Z', fill: M.d3.cyl('#d8452f') }), s('path', { d: 'M-13,-32 A13,4.4 0 0 0 13,-32 V-18 A13,4.4 0 0 1 -13,-18 Z', fill: M.d3.cyl('#ffd98a') }), s('ellipse', { cx: 0, cy: -44, rx: 13, ry: 4.4, fill: '#e9edf0', stroke: '#8b949b', 'stroke-width': 1 }), s('ellipse', { cx: 1, cy: -44, rx: 5, ry: 1.7, fill: '#aab3ba' })); return g; },
    donut(x, y, k = 1) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(2, 0, 21, 5, .3), s('ellipse', { cx: 0, cy: -13, rx: 20, ry: 13, fill: M.d3.ball('#d99a55') }), s('path', { d: 'M-19,-16 A19,11 0 0 1 19,-16 Q17,-9 12,-11 Q8,-6 3,-9 Q-2,-4 -7,-9 Q-13,-6 -15,-11 Q-18,-10 -19,-16 Z', fill: M.d3.face('#ec86a8') }), s('ellipse', { cx: 0, cy: -17, rx: 6.5, ry: 3.4, fill: '#8a5426' }), s('ellipse', { cx: 0, cy: -16, rx: 5.2, ry: 2.2, fill: '#d2ecfe' })); [[-11, -19, 30], [10, -20, -30], [-4, -23.5, 0], [13, -14.5, 60], [-14, -14.5, -50]].forEach(([a, b, r2], i) => g.append(s('rect', { x: a - 2, y: b - .9, width: 4.4, height: 1.8, rx: .9, fill: ['#fff', '#ffe08a', '#9fe0d2'][i % 3], transform: 'rotate(' + r2 + ' ' + a + ' ' + b + ')' }))); return g; },
  };
  const placeRow = (g, n, x0, w, y, fn, base = 46) => { const p = Math.min(base, w / Math.max(1, n)); const k = Math.min(1, .62 + p / base * .38); for (let i = 0; i < n; i++) { const o = fn(x0 + p * (i + .5), y, k); o.setAttribute('class', 'it'); g.append(o); } };

  /* ================= 1. 두 조건에 모두 맞는 칸 ================= */
  const SNACK = [
    { tab: '간식 꾸러미', xn: '초코바', yn: '우유', xu: '개', yu: '개', xo: OBJ.choco, yo: OBJ.milk,
      story: '초코바는 500원, 우유는 1000원이에요. 모두 <b>7개</b>를 사서 <b>5000원</b>을 냈어요.',
      c1: { eq: 'x + y = 7', f: (x, y) => x + y, t: 7, say: (v) => '모두 ' + v + '개' }, c2: { eq: '500x + 1000y = 5000', f: (x, y) => 500 * x + 1000 * y, t: 5000, say: (v) => won(v) } },
    { tab: '긴 의자 배치', xn: '2인용 의자', yn: '3인용 의자', xu: '개', yu: '개', xo: (x, y, k) => OBJ.bench(x, y, k, 2), yo: (x, y, k) => OBJ.bench(x, y, k, 3), base: 72,
      story: '2인용과 3인용 의자를 합해 <b>8개</b>를 놓았더니 빈자리 없이 <b>19명</b>이 앉았어요.',
      c1: { eq: 'x + y = 8', f: (x, y) => x + y, t: 8, say: (v) => '의자 ' + v + '개' }, c2: { eq: '2x + 3y = 19', f: (x, y) => 2 * x + 3 * y, t: 19, say: (v) => v + '명' } },
    { tab: '문구점 심부름', xn: '공책', yn: '연필', xu: '권', yu: '자루', xo: OBJ.note, yo: OBJ.pencil,
      story: '공책은 한 권에 3000원, 연필은 한 자루에 1000원이에요. 연필을 공책보다 <b>2개 더 많이</b> 샀고, 모두 <b>14000원</b>을 냈어요.',
      c1: { eq: 'y = x + 2', f: (x, y) => y - x, t: 2, say: (v) => v === 0 ? '개수가 같음' : v > 0 ? '연필이 ' + v + '개 많음' : '연필이 ' + -v + '개 적음' }, c2: { eq: '3000x + 1000y = 14000', f: (x, y) => 3000 * x + 1000 * y, t: 14000, say: (v) => won(v) } },
  ];
  M.reg('g2u4a1', {
    unit: U, sec: 0, order: 1, page: 90, kind: 'op', title: '간식 꾸러미: 두 조건에 모두 맞는 칸을 찾아라',
    scene: { icon: '▦', tag: '매점 심부름', html: '친구가 산 간식의 개수와 금액만 듣고, 무엇을 몇 개 샀는지 알아내려고 해요. 개수 조건에 맞는 경우도 여러 가지, 금액 조건에 맞는 경우도 여러 가지예요.', q: '두 조건에 <b>한꺼번에</b> 맞는 경우는 몇 가지일까?' },
    concept: '<ul><li>x + y = 7처럼 미지수가 x와 y의 2개이고 그 차수가 모두 1인 방정식을 <b>미지수가 2개인 일차방정식</b>이라고 해요. 이 방정식이 참이 되게 하는 x와 y의 값 또는 순서쌍 (x, y)가 <b>해</b>예요.</li><li>두 일차방정식을 한 쌍으로 묶은 것을 <b>연립방정식</b>이라 하고, 두 방정식의 <b>공통인 해</b>를 연립방정식의 해라고 해요.</li></ul><p class="eq">' + sys('x + y = 7', '500x + 1000y = 5000') + '의 해는 x = 4, y = 3, 순서쌍으로는 (4, 3)</p>',
    notes: { ask: ['첫째 조건에 맞는 칸들은 어떤 모양으로 놓이나요?', '한 조건만 알 때와 두 조건을 다 알 때, 답의 개수는 어떻게 달라지나요?', '불이 두 번 겹친 칸이 왜 답일까요?'], err: ['첫째 조건에 맞는 칸을 하나 찾고 곧바로 답이라고 말함', '순서쌍 (x, y)에서 x와 y의 순서를 바꾸어 읽음'], min: 12 },
    mount(el) {
      let k = 0, cur = null, seen = new Map(), all1 = false, all2 = false, solved = false;
      const svg = M.svg(560, 520), side = h('div', { class: 'g4-sd' }), story = h('div', { class: 'g4-story' });
      const shelf = M.svg(420, 176), read = h('div', { class: 'g4-read' }), find = h('div', { class: 'g4-find' });
      const seg = M.seg(SNACK.map((c, i) => ({ label: c.tab, value: i })), 0, (v) => { k = v; reset(); });
      const b1 = M.btn('첫째 조건에 맞는 칸 모두 켜기', () => { all1 = !all1; draw(); }, 'sm'), b2 = M.btn('둘째 조건에 맞는 칸 모두 켜기', () => { all2 = !all2; draw(); }, 'sm');
      const reset = () => { cur = null; seen = new Map(); all1 = all2 = false; solved = false; draw(); };
      const pick = (x, y) => { cur = [x, y]; seen.set(x + ',' + y, 1); const c = SNACK[k], ok = c.c1.f(x, y) === c.c1.t && c.c2.f(x, y) === c.c2.t; if (ok && !solved) { solved = true; M.cheer('두 조건에 모두 맞아요!'); } draw(); hop(shelf, '.it'); if (ok) A3.win(svg, X0 + (x - .5) * C, Y0 - (y - .5) * C, { r: 90 }); };
      side.append(h('div', { class: 'svgbox' }, shelf), read, find, h('div', { class: 'ctrls', style: { margin: 0 } }, b1, b2, M.btn('다시 하기', reset, 'sm ghost')));
      el.append(seg, h('div', { style: { height: '10px' } }), story, h('div', { class: 'row' }, h('div', { class: 'g4-cx svgbox', style: { flex: '0 1 540px' } }, svg), side));
      const N = 9, C = 50, X0 = 70, Y0 = 462;
      function draw() {
        const c = SNACK[k]; story.innerHTML = c.story + ' <span class="muted">격자의 칸을 눌러 예상을 확인해 보세요.</span>';
        M.clear(svg); svg.append(s('rect', { width: 560, height: 520, fill: M.d3.face('#dcf0fd') }), s('rect', { x: X0 - 12, y: Y0 - N * C - 10, width: N * C + 22, height: N * C + 24, rx: 16, fill: A3.mat.wood('#b98250'), filter: 'url(#jm-sh-lg)' }), s('rect', { x: X0 - 12, y: Y0 - N * C - 10, width: N * C + 22, height: N * C + 24, rx: 16, fill: 'url(#ja-vig)' }), s('rect', { x: X0 - 4, y: Y0 - N * C - 2, width: N * C + 6, height: N * C + 8, rx: 10, fill: '#5d3c1f', opacity: .55 }));
        for (let x = 1; x <= N; x++) for (let y = 1; y <= N; y++) {
          const o1 = c.c1.f(x, y) === c.c1.t, o2 = c.c2.f(x, y) === c.c2.t, sn = seen.has(x + ',' + y);
          const l1 = o1 && (sn || all1), l2 = o2 && (sn || all2), both = o1 && o2 && (sn || (all1 && all2)), on = cur && cur[0] === x && cur[1] === y;
          const col = both ? '#f2bf3c' : l1 && l2 ? '#f2bf3c' : l1 ? '#5b95e6' : l2 ? '#ee9a4a' : sn ? '#b5c7d8' : '#ecf6fe';
          const px = X0 + (x - 1) * C + 2, py = Y0 - y * C + 2, up = both ? 5 : l1 || l2 ? 3 : 0;
          const g = s('g', { class: 'g4-tile', onclick: () => pick(x, y) }, s('title', { text: '(' + x + ', ' + y + ')' }));
          g.append(s('rect', { x: px, y: py + 5, width: C - 5, height: C - 8, rx: 9, fill: M.mixColor(col, '#122a49', .5) }), s('rect', { class: 'tp', x: px, y: py - up, width: C - 5, height: C - 8 + (up ? 2 : 0), rx: 9, fill: M.d3.face(col), stroke: on ? '#112135' : 'none', 'stroke-width': 3 }), s('rect', { x: px + 4, y: py - up + 3, width: C - 13, height: 9, rx: 5, fill: '#fff', opacity: .3, 'pointer-events': 'none' }));
          const tx = px + (C - 5) / 2, ty = py - up + 28;
          if (both) g.append(s('path', { d: starPath(tx, ty - 6, 14, 6), fill: '#f8fbfd', stroke: '#d99a1c', 'stroke-width': 1.4, 'pointer-events': 'none' }));
          else if (l1 || l2) T(g, tx, ty + 1, l1 ? '①' : '②', { sz: 24, c: '#fff' });
          else if (sn) T(g, tx, ty, '×', { sz: 22, c: '#506475' });
          svg.append(g);
        }
        for (let i = 1; i <= N; i++) { T(svg, X0 + (i - .5) * C, Y0 + 28, i, { sz: 19 }); T(svg, X0 - 24, Y0 - (i - .5) * C + 7, i, { sz: 19 }); }
        T(svg, X0 + N * C, Y0 + 50, 'x: ' + c.xn + '의 수 →', { a: 'end', sz: 18, c: '#6b3d1e' }); const yl = T(svg, 0, 0, 'y: ' + c.yn + '의 수 →', { a: 'end', sz: 18, c: '#6b3d1e' }); yl.setAttribute('transform', 'translate(24,' + (Y0 - N * C) + ') rotate(-90)');
        /* 선반 */
        M.clear(shelf); shelf.append(s('rect', { width: 420, height: 176, fill: A3.mat.wood('#eedcbd') }), s('rect', { width: 420, height: 176, fill: 'url(#ja-vig)' }), s('rect', { width: 420, height: 14, fill: '#4a2f17', opacity: .14 }));
        [82, 162].forEach((y) => shelf.append(s('rect', { x: 0, y, width: 420, height: 11, fill: A3.mat.wood('#b57f4a') }), s('rect', { x: 0, y, width: 420, height: 2, fill: '#fff', opacity: .5 }), s('rect', { x: 0, y: y + 11, width: 420, height: 6, fill: '#122a49', opacity: .16 })));
        const [cx, cy] = cur || [0, 0];
        placeRow(shelf, cx, 118, 292, 82, c.xo, c.base || 42); placeRow(shelf, cy, 118, 292, 162, c.yo, c.base || 42);
        [[c.xn, cx, c.xu, 40], [c.yn, cy, c.yu, 120]].forEach(([n, v, u, y]) => { T(shelf, 10, y, n, { a: 'start', sz: 20 }); T(shelf, 10, y + 26, cur ? v + u : '?', { a: 'start', sz: 22, c: '#8a4b1f' }); });
        /* 조건 확인 */
        M.clear(read);
        [[c.c1, BLUE, '①'], [c.c2, ORG, '②']].forEach(([q, col, no]) => { const v = cur && q.f(cx, cy), ok = cur && v === q.t; read.append(h('div', { class: 'g4-cond', style: { '--c': col } }, h('b', { class: 'e', html: no + ' ' + q.eq }), h('span', null, cur ? q.say(v) : ''), h('i', { class: cur ? (ok ? 'ok' : 'no') : '' }, cur ? (ok ? '맞아요' : '아니에요') : '?'))); });
        b1.innerHTML = all1 ? '첫째 조건 칸 끄기' : '첫째 조건에 맞는 칸 모두 켜기'; b2.innerHTML = all2 ? '둘째 조건 칸 끄기' : '둘째 조건에 맞는 칸 모두 켜기';
        const list = (q) => { const a = []; for (let x = 1; x <= N; x++) for (let y = 1; y <= N; y++) if (q.f(x, y) === q.t) a.push('(' + x + ', ' + y + ')'); return a.join(', '); };
        if (all1 && all2) find.innerHTML = '①의 칸 ' + list(c.c1) + '<br>②의 칸 ' + list(c.c2) + '<br><b>겹치는 칸이 두 조건에 모두 맞는 하나뿐인 답이에요.</b> 이 칸이 연립방정식의 해예요.';
        else if (all1 || all2) find.innerHTML = (all1 ? '①에 맞는 칸은 ' + list(c.c1) : '②에 맞는 칸은 ' + list(c.c2)) + '. <b>한 조건만으로는 하나로 정할 수 없어요.</b>';
        else if (solved && cur) find.innerHTML = '누른 칸 ' + seen.size + '개 · 두 조건에 모두 맞는 칸을 찾았어요. <b>다른 답도 있을까요?</b> 아래 두 단추를 눌러 확인해 보세요.';
        else find.innerHTML = cur ? '지금 고른 칸은 <b>(' + cx + ', ' + cy + ')</b>, 누른 칸은 ' + seen.size + '개예요. 두 조건이 모두 "맞아요"가 되는 칸을 찾아보세요.' : '몇 번 만에 찾을 수 있을까요? 먼저 답일 것 같은 칸을 하나 눌러 보세요.';
      }
      draw();
    },
  });
  function starPath(cx, cy, R, r) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ',' + (cy + q * Math.sin(a)).toFixed(1); } return d + 'Z'; }

  /* ================= 2. 영수증 두 장 빼기 ================= */
  const BILL = [
    { tab: '바로 빼기', a: [3, 2], b: [1, 2], x: 1800, y: 1200 },
    { tab: '한쪽만 여러 벌', a: [2, 3], b: [3, 1], x: 1500, y: 1000 },
    { tab: '둘 다 여러 벌', a: [3, 2], b: [2, 3], x: 1600, y: 1100 },
  ];
  M.reg('g2u4a2', {
    unit: U, sec: 1, order: 2, page: 94, kind: 'op', title: '영수증 두 장을 빼면 한 가지만 남아요',
    scene: { icon: '⊖', tag: '분식집 영수증', html: '음료수와 도넛을 섞어 산 영수증이 두 장 있는데, 한 개의 값은 적혀 있지 않아요. 두 영수증을 나란히 놓고 <b>똑같이 산 것끼리</b> 지워 봐요.', q: '무엇을 같게 맞추면 음료수 한 캔의 값을 알 수 있을까?' },
    concept: '<ul><li>두 방정식을 변끼리 더하거나 빼서 한 미지수를 없애 푸는 방법을 <b>가감법</b>이라고 해요. 미지수 하나를 없애는 것을 그 미지수를 <b>소거</b>한다고 해요.</li><li>없앨 미지수의 계수의 절댓값이 다르면, 양변에 적당한 수를 곱해 계수의 절댓값을 같게 맞춰요. 똑같은 영수증을 여러 장 모으는 것과 같아요.</li><li>계수의 부호가 같으면 변끼리 <b>빼고</b>, 부호가 다르면 변끼리 <b>더해요</b>.</li></ul><p class="eq">' + sys('2x + 3y = 6000', '3x + y = 5500') + ' → 아래 식에 3을 곱해 9x + 3y = 16500, 변끼리 빼면 7x = 10500, x = 1500</p>',
    notes: { ask: ['왜 도넛의 수를 같게 맞추면 도넛의 값을 몰라도 될까요?', '음료수를 같게 맞춰도 될까요? 어느 쪽이 더 편할까요?', '영수증을 3장 모으면 금액은 어떻게 되나요?'], err: ['곱할 때 우변의 금액에는 곱하지 않음', '계수를 같게 맞추지 않고 바로 빼서 두 미지수가 모두 남음'], min: 15 },
    mount(el) {
      const back = roomBg(840, 500, 512); let k = 0, m = [1, 1], sub = false, ans = 0, raf = 0, tmr = 0, prog = 1, choices = [];
      const svg = M.svg(840, 500), eqs = h('div', { class: 'g4-eqs' }), find = h('div', { class: 'g4-find' }), side = h('div', { class: 'g4-sd' });
      const mul = [0, 1].map((i) => M.stepperNum({ label: (i ? '② ' : '① ') + '영수증을 몇 벌?', min: 1, max: 4, value: 1, onChange: (v) => { m[i] = v; sub = false; ans = 0; draw(); } }));
      const go = M.btn('변끼리 빼기', () => { sub = true; ans = 0; choices = []; prog = 0; const t0 = performance.now(); cancelAnimationFrame(raf); const step = (t) => { prog = Math.min(1, Math.max(0, (t - t0) / 700)); draw(); if (prog < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); clearTimeout(tmr); tmr = setTimeout(() => { if (sub && prog < 1) { cancelAnimationFrame(raf); prog = 1; draw(); } }, 1000); }, 'primary');
      const reset = () => { cancelAnimationFrame(raf); clearTimeout(tmr); m = [1, 1]; mul.forEach((x) => x.set(1)); sub = false; ans = 0; prog = 1; draw(); };
      side.append(h('div', { class: 'ctrls', style: { margin: 0 } }, mul[0].el, mul[1].el, go, M.btn('처음으로', reset, 'ghost')), eqs, find);
      el.append(M.seg(BILL.map((c, i) => ({ label: (i + 1) + '. ' + c.tab, value: i })), 0, (v) => { k = v; reset(); }), h('div', { style: { height: '10px' } }), h('div', { class: 'row' }, h('div', { class: 'g4-cx svgbox' }, svg), side));
      const cnt = (i) => { const q = i ? BILL[k].b : BILL[k].a; return [q[0] * m[i], q[1] * m[i], (q[0] * BILL[k].x + q[1] * BILL[k].y) * m[i]]; };
      const eq = (a) => M.poly([[a[0], 'x'], [a[1], 'y']]) + ' = ' + a[2];
      function tray(y, lab, a, gx, gy, op) {
        const g = s('g'); g.append(M.d3.shadow(320, y + 134, 300, 8, .3), M.d3.box(16, y + 112, 602, 18, 14, '#c08a52'), s('rect', { x: 16, y: y + 112, width: 602, height: 18, fill: A3.mat.wood('#b9834c'), opacity: .8 }), s('rect', { x: 306, y: y + 34, width: 3, height: 76, fill: '#c9a878' }));
        T(g, 32, y + 24, lab, { a: 'start', sz: 22, c: '#6b3d1e' }); T(g, 84, y + 24, '음료수 ' + a[0] + '캔', { a: 'start', sz: 20 }); T(g, 330, y + 24, '도넛 ' + a[1] + '개', { a: 'start', sz: 20 });
        const put = (n, gone, x0, fn) => { const p = Math.min(54, 262 / Math.max(1, n)), sc = Math.min(1.4, .74 + p / 54 * .66); for (let i = 0; i < n; i++) { const o = fn(x0 + p * (i + .5), y + 110, sc), out = i >= n - gone; if (out && op > 0) { const w = s('g', { opacity: (1 - .84 * op).toFixed(2), transform: 'translate(0,' + (-10 * op).toFixed(1) + ')' }); w.append(o); g.append(w); } else g.append(o); } };
        put(a[0], gx, 30, OBJ.can); put(a[1], gy, 322, OBJ.donut); svg.append(g);
        /* 영수증 */
        const r = s('g', { filter: 'url(#jm-sh-lg)', transform: 'rotate(' + (lab === '①' ? 1.5 : -1.5) + ' 730 ' + (y + 70) + ')' });
        let z = 'M650,' + (y + 14) + ' H812 V' + (y + 122); for (let i = 0; i < 9; i++) z += ' l-9,' + (i % 2 ? -7 : 7) + ' l-9,' + (i % 2 ? 7 : -7); z += ' Z';
        r.append(s('path', { d: z, fill: A3.mat.paper('#fdfdfb') })); T(r, 731, y + 44, '영수증 ' + lab, { sz: 20, c: SUB }); r.append(s('line', { x1: 664, y1: y + 56, x2: 798, y2: y + 56, stroke: '#92b0cb', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' })); T(r, 731, y + 90, won(a[2]), { sz: 24 }); svg.append(r);
      }
      function draw() {
        const c = BILL[k], A = cnt(0), B = cnt(1), cx = Math.min(A[0], B[0]), cy = Math.min(A[1], B[1]), op = sub ? prog : 0;
        M.clear(svg); svg.append(back);
        tray(2, '①', A, sub ? cx : 0, sub ? cy : 0, op); tray(156, '②', B, sub ? cx : 0, sub ? cy : 0, op);
        svg.append(s('line', { x1: 20, y1: 308, x2: 820, y2: 308, stroke: INK, 'stroke-width': 3 }));
        const sameX = A[0] === B[0], sameY = A[1] === B[1], one = sameX !== sameY;
        /* 남는 계수가 양수가 되는 순서로 뺀다 */
        const rev = sameY ? B[0] > A[0] : sameX ? B[1] > A[1] : B[2] > A[2];
        const P = rev ? B : A, Q = rev ? A : B, D = [P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]], pn = rev ? '②' : '①', qn = rev ? '①' : '②';
        if (!sub) { T(svg, 420, 392, '[변끼리 빼기]를 누르면 똑같이 산 만큼 지워져요', { sz: 22, c: SUB }); T(svg, 420, 426, '지운 뒤 한 가지만 남게 하려면 무엇을 맞춰야 할까요?', { sz: 21, c: SUB }); }
        else if (sameX && sameY) T(svg, 420, 400, '모두 지워져서 남는 것이 없어요', { sz: 24, c: RED });
        else {
          const g = s('g', { opacity: prog.toFixed(2) });
          g.append(M.d3.shadow(320, 488, 300, 8, .25), M.d3.box(16, 466, 602, 18, 14, one ? '#4f9d79' : '#8c9faf'), s('rect', { x: 306, y: 376, width: 3, height: 88, fill: '#c9a878' }));
          T(g, 32, 340, pn + ' − ' + qn, { a: 'start', sz: 22, c: one ? '#0b7a50' : '#8a5a12' });
          [[D[0], 30, OBJ.can, '음료수', '캔'], [D[1], 322, OBJ.donut, '도넛', '개']].forEach(([n, x0, fn, nm, u]) => {
            T(g, x0 + (x0 < 100 ? 2 : 8), 370, nm + ' ' + (n < 0 ? '−' : '') + Math.abs(n) + u, { a: 'start', sz: 18, c: n < 0 ? RED : INK });
            if (n === 0) T(g, x0 + 130, 436, '모두 지워짐', { sz: 22, c: '#0b7a50' });
            const w = s('g', n < 0 ? { opacity: .35 } : {}), a = Math.abs(n), p = Math.min(54, 262 / Math.max(1, a)); for (let i = 0; i < a; i++) w.append(fn(x0 + p * (i + .5), 464, Math.min(1.4, .74 + p / 54 * .66))); g.append(w);
          });
          g.append(s('rect', { x: 648, y: 360, width: 168, height: 104, rx: 14, fill: M.d3.face(one ? '#dff4e8' : '#daeaf5'), stroke: one ? '#4f9d79' : '#8c9faf', 'stroke-width': 2.5, filter: 'url(#jm-sh)' })); T(g, 732, 396, '금액의 차', { sz: 18, c: SUB }); T(g, 732, 434, won(D[2]), { sz: 25 }); svg.append(g);
        }
        const vx = sameY, unit = vx ? '음료수 한 캔' : '도넛 한 개', V = vx ? c.x : c.y, W = vx ? c.y : c.x, n = Math.abs(vx ? D[0] : D[1]);
        eqs.innerHTML = '<div class="sm">음료수 한 캔을 x원, 도넛 한 개를 y원이라 하면</div><div class="g4-col"><span>' + pn + ' &nbsp;' + eq(P) + '</span><span>' + (sub ? '− &nbsp;' : '') + qn + ' &nbsp;' + eq(Q) + '</span>' + (sub ? '<span class="ln">' + (sameX && sameY ? '0 = 0' : eq(D)) + '</span>' : '') + '</div>';
        M.clear(find);
        if (!sub) { find.innerHTML = m[0] === 1 && m[1] === 1 ? (k === 0 ? '두 영수증에서 <b>똑같이 산 것</b>이 있나요? 예상한 다음 빼 보세요.' : '그대로 빼면 어떻게 될까요? 먼저 빼 보고, 몇 벌씩 모아야 할지 정해 보세요.') : '영수증을 여러 벌 모으면 물건의 수도, 금액도 <b>똑같이 그 수만큼 곱해져요.</b>'; return; }
        if (prog < 1) { find.innerHTML = '똑같이 산 것끼리 지우는 중이에요.'; return; }
        if (!one) { find.innerHTML = sameX && sameY ? '두 영수증이 똑같아졌어요. 벌 수를 바꿔 보세요.' : '음료수와 도넛이 모두 남아서 한 개의 값을 알 수 없어요. <b>한 가지의 수를 똑같이</b> 맞춰 보세요.'; return; }
        if (!choices.length) { const mk = (v) => M.shuffle([v, v + 200, v - 300]); choices = [mk(V), mk(W)]; }
        const ask = (txt, arr, right, nx) => { const bx = h('div', { class: 'g4-ch' }); arr.forEach((v) => bx.append(M.btn(won(v), (e) => { if (v === right) { ans = nx; M.cheer('정답!'); draw(); if (nx === 1) A3.win(svg, 732, 412, { r: 90 }); else { A3.win(svg, 160, 90, { r: 90 }); A3.win(svg, 460, 90, { r: 90 }); } } else { M.cheer('식을 다시 살펴봐요', 'bad'); e.currentTarget.disabled = true; } }, 'sm'))); find.append(h('div', { html: txt }), bx); };
        if (ans === 0) ask('한 가지만 남았어요! ' + (vx ? '음료수 ' : '도넛 ') + n + (vx ? '캔이 ' : '개가 ') + won(Math.abs(D[2])) + '이면 <b>' + unit + '</b>은 얼마일까요?', choices[0], V, 1);
        else if (ans === 1) ask('<b>' + (vx ? 'x' : 'y') + ' = ' + V + '</b>. 이 값을 처음 영수증에 넣으면 <b>' + (vx ? '도넛 한 개</b>는' : '음료수 한 캔</b>은') + ' 얼마일까요?', choices[1], W, 2);
        else find.innerHTML = '<b>음료수 한 캔은 ' + won(c.x) + ', 도넛 한 개는 ' + won(c.y) + '</b><br>확인: ' + [c.a, c.b].map((q, i) => (i ? '② ' : '① ') + q[0] + ' × ' + c.x + ' + ' + q[1] + ' × ' + c.y + ' = ' + (q[0] * c.x + q[1] * c.y)).join('<br>');
      }
      draw();
      return () => { cancelAnimationFrame(raf); clearTimeout(tmr); };
    },
  });

  /* ================= 3. 바꿔 끼우기 저울 (대입법) ================= */
  const SWAP = [
    { tab: '1. 상자 = 구슬 3개', nx: 2, ny: 1, mk: 3, mb: 0, x: 100, bad: { t: '구슬 1개', k: 1, b: 0, why: '상자 1개는 구슬 1개보다 무거워요.' } },
    { tab: '2. 상자 = 구슬 2개와 추', nx: 1, ny: 2, mk: 2, mb: 50, x: 80, bad: { t: '구슬 2개만', k: 2, b: 0, why: '50 g짜리 추를 빠뜨렸어요. 상자 대신 구슬과 추를 <b>모두</b> 올려야 해요.' } },
    { tab: '3. 상자 = 구슬 1개와 추', nx: 3, ny: 2, mk: 1, mb: 100, x: 120, bad: { t: '구슬 1개만', k: 1, b: 0, why: '100 g짜리 추를 빠뜨렸어요. 상자 대신 구슬과 추를 <b>모두</b> 올려야 해요.' } },
  ];
  M.reg('g2u4a3', {
    unit: U, sec: 1, order: 1, page: 92, kind: 'op', title: '저울 위의 상자를 같은 무게로 바꿔 끼우기',
    scene: { icon: '⚖', tag: '과학실 양팔저울', html: '저울 왼쪽에 구슬과 상자가 섞여 있고, 오른쪽 추와 무게가 딱 맞아요. 상자 하나가 구슬 몇 개와 무게가 같은지도 알고 있어요.', q: '저울을 기울이지 않고 왼쪽의 <b>상자를 모두 없애려면</b> 어떻게 해야 할까?' },
    concept: '<ul><li>한 방정식을 y = (x에 대한 식) 또는 x = (y에 대한 식)으로 나타내어 다른 방정식에 대입하고, 한 미지수를 없애 푸는 방법을 <b>대입법</b>이라고 해요.</li><li>대입할 때는 식 전체를 <b>괄호로 묶어</b> 넣어요. 상자를 구슬과 추로 통째로 바꾸는 것과 같아요.</li></ul><p class="eq">' + sys('y = 2x + 50', 'x + 2y = 500') + ' → x + 2(2x + 50) = 500, 5x + 100 = 500, x = 80, y = 210</p>',
    notes: { ask: ['상자를 바꿔도 저울이 기울지 않는 까닭은 무엇인가요?', '상자가 2개일 때 추는 몇 개가 올라가야 하나요?', '왼쪽에 한 종류만 남으면 무엇이 좋아지나요?'], err: ['x + 2(2x + 50)을 x + 4x + 50으로 전개함', 'x의 값만 구하고 y의 값을 구하지 않음'], min: 12 },
    mount(el) {
      const back = roomBg(840, 470, 418); let k = 0, st = [], mode = 'ok', step = 0, tilt = 0, raf = 0, tmr = 0, ch = [];
      const svg = M.svg(840, 470), eqs = h('div', { class: 'g4-eqs' }), find = h('div', { class: 'g4-find' }), side = h('div', { class: 'g4-sd' }), modeBox = h('div');
      const c = () => SWAP[k], Y = () => c().mk * c().x + c().mb, R = () => c().nx * c().x + c().ny * Y();
      const bundle = () => '구슬 ' + c().mk + '개' + (c().mb ? '와 ' + c().mb + ' g 추' : '');
      const leftW = () => c().nx * c().x + st.reduce((a, v) => a + (v === 'box' ? Y() : v === 'ok' ? c().mk * c().x + c().mb : c().bad.k * c().x), 0);
      const reset = () => { st = Array(c().ny).fill('box'); step = 0; mode = 'ok'; ch = []; const opts = M.shuffle([{ label: bundle(), value: 'ok' }, { label: c().bad.t, value: 'bad' }]); mode = opts[0].value; M.clear(modeBox).append(h('div', { class: 'g4-count' }, '상자 대신 올릴 것'), M.seg(opts, mode, (v) => { mode = v; })); anim(); };
      const toggle = (i) => { st[i] = st[i] === 'box' ? mode : 'box'; if (st[i] === 'bad') M.cheer('저울이 기울었어요', 'bad'); step = 0; anim(); if (st[i] === 'ok') A3.burst(svg, 202, 340, { kind: 'star', n: 8, spread: 90, size: 8 }); };
      function anim() { cancelAnimationFrame(raf); const go = () => { const tg = Math.max(-11, Math.min(11, (R() - leftW()) / 12)); tilt += (tg - tilt) * .16; if (Math.abs(tg - tilt) < .05 || document.hidden || A3.quiet()) tilt = tg; draw(); if (tilt !== tg) raf = requestAnimationFrame(go); }; go(); clearTimeout(tmr); tmr = setTimeout(() => { cancelAnimationFrame(raf); tilt = Math.max(-11, Math.min(11, (R() - leftW()) / 12)); draw(); }, 1100); }
      side.append(modeBox, eqs, find, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('처음으로', reset, 'sm ghost')));
      el.append(M.seg(SWAP.map((q, i) => ({ label: q.tab, value: i })), 0, (v) => { k = v; reset(); }), h('div', { style: { height: '10px' } }), h('div', { class: 'row' }, h('div', { class: 'g4-cx svgbox' }, svg), side));
      const ball = (g, x, y) => g.append(M.d3.shadow(x, y, 16, 4, .28), s('circle', { cx: x, cy: y - 17, r: 17, fill: M.d3.ball('#e5533d'), 'data-d3': 1 }), s('ellipse', { cx: x - 5, cy: y - 24, rx: 5, ry: 3, fill: '#fff', opacity: .55 }));
      const wt = (g, x, y, v, sc = 1) => { const w = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + sc + ')' }); w.append(M.d3.shadow(0, 0, 22, 4, .28), s('path', { d: 'M-20,-30 V-4 A20,5 0 0 0 20,-4 V-30 Z', fill: M.d3.cyl('#8b98a5') }), s('ellipse', { cx: 0, cy: -30, rx: 20, ry: 5, fill: '#cfd8df' }), s('path', { d: 'M-4,-31 V-37 H4 V-31 Z', fill: '#75818d' }), s('ellipse', { cx: 0, cy: -38, rx: 8, ry: 4, fill: '#a9b5bf' })); T(w, 0, -9, v, { sz: sc > 1.5 ? 12.5 : 16, c: '#fff' }); g.append(w); };
      const bx = (g, x, y) => { g.append(M.d3.shadow(x + 4, y, 30, 5, .3), M.d3.box(x - 25, y - 46, 46, 46, 12, '#3f7fd0'), s('rect', { x: x - 6, y: y - 46, width: 8, height: 46, fill: '#ffd98a', opacity: .9 })); };
      function draw() {
        const q = c(); M.clear(svg); svg.append(back);
        /* 알고 있는 사실 */
        svg.append(s('rect', { x: 14, y: 12, width: 812, height: 84, rx: 16, fill: A3.mat.paper('#fbfdff'), stroke: '#c9dcec', 'stroke-width': 1.5, filter: 'url(#jm-sh)' }));
        T(svg, 34, 62, '알고 있는 사실', { a: 'start', sz: 21, c: SUB }); bx(svg, 210, 84); T(svg, 262, 64, '=', { sz: 30 }); let fx = 300; for (let i = 0; i < q.mk; i++) { ball(svg, fx, 80); fx += 40; } if (q.mb) { T(svg, fx - 6, 66, '+', { sz: 26 }); wt(svg, fx + 32, 84, q.mb + ' g'); }
        T(svg, 806, 62, 'y = ' + (q.mk === 1 ? '' : q.mk) + 'x' + (q.mb ? ' + ' + q.mb : ''), { a: 'end', sz: 24, c: BLUE });
        /* 저울 */
        const PX = 420, PY = 176, L = 218, a = M.rad(tilt), lx = PX - L * Math.cos(a), ly = PY - L * Math.sin(a), rx = PX + L * Math.cos(a), ry = PY + L * Math.sin(a);
        svg.append(M.d3.shadow(PX, 440, 100, 9, .3), s('path', { d: 'M' + (PX - 80) + ',438 Q' + PX + ',396 ' + (PX + 80) + ',438 Z', fill: A3.mat.wood('#a9713e') }), s('path', { d: 'M' + (PX - 80) + ',438 Q' + PX + ',396 ' + (PX + 80) + ',438 Z', fill: 'url(#ja-vig)' }), s('rect', { x: PX - 8, y: PY, width: 16, height: 246, fill: M.d3.cyl('#e0b65c') }));
        const pan = (x, y, w) => { const by = y + 196; svg.append(s('path', { d: 'M' + x + ',' + y + ' L' + (x - w) + ',' + by + ' M' + x + ',' + y + ' L' + (x + w) + ',' + by, stroke: '#8f7a55', 'stroke-width': 2.5, fill: 'none' })); return by; };
        const lb = pan(lx, ly, 186), rb = pan(rx, ry, 150);
        svg.append(s('line', { x1: lx, y1: ly, x2: rx, y2: ry, stroke: '#a67a2e', 'stroke-width': 15, 'stroke-linecap': 'round', filter: 'url(#jm-sh)' }), s('line', { x1: lx, y1: ly - 2, x2: rx, y2: ry - 2, stroke: '#e8bd6a', 'stroke-width': 8, 'stroke-linecap': 'round' }), s('circle', { cx: PX, cy: PY, r: 15, fill: M.d3.ball('#e0a83f') }));
        const plate = (x, y, w) => svg.append(s('path', { d: 'M' + (x - w) + ',' + y + ' Q' + x + ',' + (y + 46) + ' ' + (x + w) + ',' + y + ' Z', fill: M.d3.face('#cf9b45') }), s('ellipse', { cx: x, cy: y, rx: w, ry: 11, fill: M.d3.face('#f6dc9f'), stroke: '#b98f3e', 'stroke-width': 1 }));
        plate(lx, lb, 190); plate(rx, rb, 152);
        /* 왼쪽 물건 */
        const slots = []; for (let i = 0; i < q.nx; i++) slots.push({ w: 36, t: 'ball' });
        st.forEach((v, i) => slots.push(v === 'box' ? { w: 62, t: 'box', i } : { w: (v === 'ok' ? q.mk : q.bad.k) * 35 + (v === 'ok' && q.mb ? 42 : 0) + 10, t: 'grp', i, v }));
        const tot = slots.reduce((z, o) => z + o.w, 0), sc = Math.min(1, 352 / tot); const lg = s('g', { transform: 'translate(' + lx + ',' + (lb + 4) + ') scale(' + sc + ')' }); let x = -tot / 2;
        slots.forEach((o) => { if (o.t === 'ball') ball(lg, x + 18, 0); else { const g = s('g', { style: 'cursor:pointer', onclick: () => toggle(o.i) }); if (o.t === 'box') { g.append(s('rect', { x, y: -72, width: 62, height: 78, fill: 'transparent' })); bx(g, x + 31, 0); T(g, x + 28, -58, '눌러요', { sz: 20, c: BLUE }); } else { const bad = o.v === 'bad'; g.append(s('rect', { x: x + 2, y: -58, width: o.w - 4, height: 62, rx: 12, fill: bad ? '#fbd9d0' : '#dbe9fb', stroke: bad ? RED : BLUE, 'stroke-width': 2, 'stroke-dasharray': '6 5' })); const nb = bad ? q.bad.k : q.mk; for (let j = 0; j < nb; j++) ball(g, x + 23 + j * 35, 0); if (!bad && q.mb) wt(g, x + 25 + nb * 35, 0, q.mb); } lg.append(g); } x += o.w; });
        svg.append(lg); wt(svg, rx, rb + 6, R() + ' g', 2.1);
        T(svg, 420, 458, Math.abs(R() - leftW()) < 1 ? '수평이에요: 왼쪽과 오른쪽의 무게가 같아요' : '기울었어요: 왼쪽이 더 가벼워졌어요', { sz: 20, halo: 1 });
        /* 식 */
        const ok = st.filter((v) => v === 'ok').length, bad = st.includes('bad'), box = st.filter((v) => v === 'box').length, inner = (q.mk === 1 ? '' : q.mk) + 'x' + (q.mb ? ' + ' + q.mb : ''), all = ok === q.ny;
        const xs = (q.nx === 1 ? '' : q.nx) + 'x', sum = q.nx + q.ny * q.mk, cc = q.ny * q.mb;
        const now = all ? xs + ' + ' + (q.ny === 1 ? (q.mb ? '(' + inner + ')' : inner) : q.ny + '(' + inner + ')') : xs + (ok ? ' + (' + inner + ')' : '') + (box ? ' + ' + (box === 1 ? '' : box) + 'y' : '');
        eqs.innerHTML = '<div class="sm">구슬 1개를 x g, 상자 1개를 y g이라 하면</div>' + sys('y = ' + inner, xs + ' + ' + (q.ny === 1 ? '' : q.ny) + 'y = ' + R()) + (bad ? '<div style="color:#b8321f">저울이 기울어서 등식이 깨졌어요</div>' : '<div>' + (ok ? '→ ' + now + ' = ' + R() : '') + '</div>') + (all && !bad ? '<div>→ ' + sum + 'x' + (cc ? ' + ' + cc : '') + ' = ' + R() + '</div>' : '') + (step > 0 ? '<div>→ x = ' + q.x + (step > 1 ? ', &nbsp;y = ' + Y() : '') + '</div>' : '');
        M.clear(find);
        if (bad) { find.innerHTML = q.bad.why + ' 바뀐 자리를 다시 누르면 상자로 돌아가요.'; return; }
        if (!all) { find.innerHTML = '상자를 누르면 고른 것으로 바뀌어요. 저울이 <b>수평을 지키는</b> 쪽은 무엇일까요?' + (q.ny > 1 ? ' (바꾼 상자 ' + ok + ' / ' + q.ny + ')' : ''); return; }
        if (!ch.length) ch = [M.shuffle([q.x, q.x + 20, q.x - 30]), M.shuffle([Y(), Y() + q.x, Y() - 40])];
        const ask = (t, arr, right, nx) => { const b = h('div', { class: 'g4-ch' }); arr.forEach((v) => b.append(M.btn(v + ' g', (e) => { if (v === right) { step = nx; M.cheer('정답!'); draw(); if (nx === 1) A3.win(svg, 202, 340, { r: 110 }); else { A3.win(svg, 210, 58, { r: 60 }); A3.win(svg, 638, 330, { r: 100 }); } } else { e.currentTarget.disabled = true; M.cheer('식을 다시 살펴봐요', 'bad'); } }, 'sm'))); find.append(h('div', { html: t }), b); };
        if (step === 0) ask('왼쪽에 <b>구슬 ' + sum + '개</b>' + (cc ? '와 추 ' + cc + ' g' : '') + '만 남았어요. 구슬 1개는 몇 g일까요?', ch[0], q.x, 1);
        else if (step === 1) ask('이제 y = ' + inner + '에 x = ' + q.x + '을 넣으면 상자 1개는 몇 g일까요?', ch[1], Y(), 2);
        else find.innerHTML = '<b>구슬은 ' + q.x + ' g, 상자는 ' + Y() + ' g</b><br>확인: ' + q.nx + ' × ' + q.x + ' + ' + q.ny + ' × ' + Y() + ' = ' + R();
      }
      reset();
      return () => { cancelAnimationFrame(raf); clearTimeout(tmr); };
    },
  });

  /* ================= 4. 풀이 연습기 ================= */
  const nz = (a, b) => { let v; do v = M.rand(a, b); while (v === 0); return v; };
  const par = (v) => (v < 0 ? '(' + mn(v) + ')' : String(v));
  const lcm = (a, b) => Math.abs(a * b) / M.gcd(a, b);
  const solT = (x, y) => 'x = ' + mn(x) + ', y = ' + mn(y);
  /* 한쪽 값을 넣어 다른 쪽을 구하는 줄 */
  function backSub(E, lab, isX, v, w) { const [a, b, c] = E, kn = isX ? a : b, un = isX ? b : a, V = isX ? 'y' : 'x', r0 = c - kn * v;
    const kv = (kn === 1 ? mn(v) : kn === -1 ? '−' + par(v) : mn(kn) + ' × ' + par(v)), uv = (un === 1 ? '' : un === -1 ? '' : Math.abs(un)) + V;
    const eq = isX ? kv + (un < 0 ? ' − ' : ' + ') + uv + ' = ' + mn(c) : (un < 0 ? '−' : '') + uv + ' ' + (kn < 0 ? '− ' : '+ ') + (Math.abs(kn) === 1 ? par(v) : Math.abs(kn) + ' × ' + par(v)) + ' = ' + mn(c);
    return { html: (isX ? 'x' : 'y') + ' = ' + mn(v) + ', &nbsp;' + V + ' = ' + mn(w), note: CN[lab] + '에 ' + (isX ? 'x' : 'y') + ' = ' + mn(v) + ' 대입: ' + eq + (Math.abs(un) === 1 && un === 1 ? '' : ', ' + M.poly([[un, V]]) + ' = ' + mn(r0)) + ', ' + V + ' = ' + mn(w) }; }
  const checkStep = (x, y) => ({ html: '답: ' + solT(x, y), note: '두 값을 처음 두 방정식에 넣어 양쪽 모두 (좌변) = (우변)인지 확인해요.' });
  /* 정수 계수 두 식을 가감법으로 */
  function elim(E1, E2, l1, l2, nx, x, y) {
    const steps = [], lx = lcm(E1[0], E2[0]), ly = lcm(E1[1], E2[1]);
    const cost = (l, i) => (l / Math.abs(E1[i]) > 1) + (l / Math.abs(E2[i]) > 1) + l / 100, ex = cost(lx, 0) < cost(ly, 1), i = ex ? 0 : 1, L = ex ? lx : ly, V = ex ? 'x' : 'y', W = ex ? 'y' : 'x';
    const m1 = L / Math.abs(E1[i]), m2 = L / Math.abs(E2[i]); let A = E1.map((v) => v * m1), B = E2.map((v) => v * m2), la = l1, lb = l2;
    if (m1 > 1 || m2 > 1) { const say = []; if (m1 > 1) { la = nx++; say.push(CN[l1] + '의 양변에 ' + reul(m1)); } if (m2 > 1) { lb = nx++; say.push(CN[l2] + '의 양변에 ' + reul(m2)); }
      steps.push({ html: sys(lin(...A) + ' … ' + CN[la], lin(...B) + ' … ' + CN[lb]), note: V + '의 계수의 절댓값을 ' + ro(L) + ' 같게 맞춰요. ' + say.join(', ') + ' 곱해요.' }); }
    const add = A[i] * B[i] < 0; let P = A, Q = B, p = la, q = lb; const o = 1 - i;
    if (!add && P[o] - Q[o] < 0) { P = B; Q = A; p = lb; q = la; }
    const D = P.map((v, j) => (add ? v + Q[j] : v - Q[j])), val = D[2] / D[o];
    steps.push({ html: M.poly([[D[0], 'x'], [D[1], 'y']]) + ' = ' + mn(D[2]), note: V + '의 계수의 부호가 ' + (add ? '다르므로 ' + cWa(p) + ' ' + cReul(q) + ' 변끼리 더해요.' : '같으므로 ' + CN[p] + '에서 ' + cReul(q) + ' 변끼리 빼요.') + ' ' + V + '가 소거돼요.' });
    if (Math.abs(D[o]) !== 1 || D[o] < 0) steps.push({ html: W + ' = ' + mn(val), note: '양변을 ' + W + '의 계수 ' + ro(D[o]) + ' 나눠요.' });
    const back = Math.abs(E1[i]) <= Math.abs(E2[i]) ? [E1, l1] : [E2, l2];
    steps.push(backSub(back[0], back[1], !ex ? true : false, val, ex ? x : y), checkStep(x, y)); return steps;
  }
  const PRAC = {
    sub() { let x, y, k, m, p, q; do { x = nz(-4, 5); y = 0; k = M.pick([-2, 2, 3, -1, 1]); m = nz(-5, 5); y = k * x + m; p = nz(-3, 5); q = M.pick([1, 2, 3, -1, -2]); } while (y === 0 || Math.abs(y) > 9 || p + q * k === 0 || Math.abs(p + q * k) === 1);
      const c = p * x + q * y, f = M.poly([[k, 'x'], [m, '']]), t = p + q * k, st = [{ html: sys('y = ' + f + ' … ①', lin(p, q, c) + ' … ②'), note: '①이 y = (x에 대한 식)이므로 대입법이 편해요.' }];
      st.push({ html: M.poly([[p, 'x']]) + (q < 0 ? ' − ' : ' + ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + '(' + f + ') = ' + mn(c), note: '①을 ②의 y에 대입해요. 식 전체를 괄호로 묶어요.' });
      st.push({ html: M.poly([[p, 'x'], [q * k, 'x'], [q * m, '']]) + ' = ' + mn(c), note: '분배법칙으로 괄호를 풀어요.' }, { html: M.poly([[t, 'x']]) + ' = ' + mn(c - q * m) + ', &nbsp;x = ' + mn(x), note: '동류항을 모으고 상수항을 이항해서 x의 값을 구해요.' }, { html: 'y = ' + (k === 1 ? '' : k === -1 ? '−' : mn(k) + ' × ') + par(x) + (m < 0 ? ' − ' + -m : ' + ' + m) + ' = ' + mn(y), note: 'x = ' + reul(x) + ' ①에 대입해요.' }, checkStep(x, y)); return st; },
    add() { let x, y, a, b, p, q; do { x = nz(-5, 6); y = nz(-5, 6); a = nz(1, 5); b = nz(-4, 4); p = nz(-4, 5); q = M.pick([b, -b]); } while (a * q === p * b || Math.abs(a) === Math.abs(p)); const E1 = [a, b, a * x + b * y], E2 = [p, q, p * x + q * y]; return [{ html: sys(lin(...E1) + ' … ①', lin(...E2) + ' … ②'), note: 'x와 y 중 어느 쪽을 소거하는 것이 편할까요?' }].concat(elim(E1, E2, 1, 2, 3, x, y)); },
    mul() { let x, y, a, b, p, q; do { x = nz(-4, 5); y = nz(-4, 5); a = nz(1, 5); b = nz(-5, 5); p = nz(1, 5); q = nz(-5, 5); } while (a * q === p * b || a === p || Math.abs(b) === Math.abs(q) || lcm(a, p) > 12 && lcm(b, q) > 12 || M.gcd(a, b) > 1 || M.gcd(p, q) > 1); const E1 = [a, b, a * x + b * y], E2 = [p, q, p * x + q * y]; return [{ html: sys(lin(...E1) + ' … ①', lin(...E2) + ' … ②'), note: '그대로 더하거나 빼면 소거되지 않아요. 몇을 곱해야 할까요?' }].concat(elim(E1, E2, 1, 2, 3, x, y)); },
    par() { let x, y, a, m, b, p, q; do { x = nz(-4, 5); y = nz(-4, 5); a = M.pick([2, 3, 4]); m = nz(-4, 4); b = nz(-3, 4); p = nz(1, 4); q = nz(-4, 4); } while (a * q === p * b); const c = a * (x + m) + b * y, E1 = [a, b, c - a * m], E2 = [p, q, p * x + q * y];
      return [{ html: sys(a + '(x' + (m < 0 ? ' − ' + -m : ' + ' + m) + ')' + (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'y = ' + mn(c) + ' … ①', lin(...E2) + ' … ②'), note: '괄호가 있으면 먼저 괄호를 풀어요.' }, { html: sys(lin(...E1) + ' … ③', lin(...E2) + ' … ②'), note: '①의 괄호를 풀면 ' + M.poly([[a, 'x'], [a * m, ''], [b, 'y']]) + ' = ' + mn(c) + '. 상수항을 이항해 정리해요.' }].concat(elim(E1, E2, 3, 2, 4, x, y)); },
    dec() { let x, y, a, b, u, v, L, q; do { x = nz(-4, 6); y = nz(-4, 6); a = nz(1, 7); b = nz(-6, 6); [u, v] = M.pick([[2, 3], [3, 2], [4, 6], [6, 4], [2, 4], [4, 2], [3, 6], [2, 5]]); q = M.pick([1, -1]); L = lcm(u, v); } while (a * q * L / v === b * L / u || a * 10 % 10 && false); const E1 = [a, b, a * x + b * y], E2 = [L / u, q * L / v, L / u * x + q * L / v * y], d = (n) => M.num(n / 10, 1);
      const f1 = (a === 10 ? '' : d(a)) + 'x' + (b < 0 ? ' − ' : ' + ') + d(Math.abs(b)) + 'y = ' + d(E1[2]), f2 = fr(1, u) + 'x' + (q < 0 ? ' − ' : ' + ') + fr(1, v) + 'y = ' + M.fracHTML(E2[2], L);
      return [{ html: sys(f1 + ' … ①', f2 + ' … ②'), note: '계수가 소수나 분수이면 먼저 정수로 고쳐요.' }, { html: sys(lin(...E1) + ' … ③', lin(...E2) + ' … ④'), note: '①의 양변에 10을, ②의 양변에 분모의 최소공배수 ' + reul(L) + ' 곱해요. 우변에도 꼭 곱해요.' }].concat(elim(E1, E2, 3, 4, 5, x, y)); },
  };
  M.reg('g2u4a4', {
    unit: U, sec: 1, order: 3, page: 95, kind: 'step', title: '연립방정식 풀이 연습기: 문제가 계속 새로 나와요',
    scene: { icon: '✎', tag: '풀이 작전 회의', html: '연립방정식을 푸는 길은 대입법과 가감법 두 가지예요. 어느 길로 가도 답은 같지만, 식의 모양에 따라 더 짧은 길이 있어요.', q: '이 문제는 어떤 방법으로 시작하는 것이 가장 편할까?' },
    concept: '<ul><li><b>대입법</b>: 한 방정식이 x = (y에 대한 식) 또는 y = (x에 대한 식)일 때 편해요.</li><li><b>가감법</b>: 없앨 미지수의 계수의 절댓값을 같게 맞춘 다음, 부호가 같으면 빼고 다르면 더해요.</li><li>괄호가 있으면 먼저 풀고, 계수가 소수이면 10의 거듭제곱을, 분수이면 분모의 최소공배수를 양변에 곱해 <b>정수</b>로 고쳐요.</li></ul>',
    notes: { ask: ['x와 y 중 어느 미지수를 먼저 소거할까요? 그 까닭은?', '다음 줄에 무엇이 올지 먼저 말해 볼까요?'], err: ['빼는 식의 부호를 모두 바꾸지 않음 (예: 3y − (−2y)를 y로 계산)', '소수나 분수를 고칠 때 우변에는 곱하지 않음'], min: 15 },
    mount(el) {
      let kind = 'sub', cur = null; const box = h('div'), n = h('span', { class: 'g4-count' }); let cnt = 0;
      const make = () => { if (cur) cur.cleanup(); cnt++; n.textContent = cnt + '번째 문제'; cur = M.stepper([{ title: '문제', steps: PRAC[kind]() }]); M.clear(box).append(cur.el); };
      el.append(h('div', { class: 'ctrls' }, M.seg([{ label: '대입법', value: 'sub' }, { label: '가감법', value: 'add' }, { label: '곱해서 맞추기', value: 'mul' }, { label: '괄호 풀기', value: 'par' }, { label: '소수·분수 계수', value: 'dec' }], kind, (v) => { kind = v; cnt = 0; make(); }), M.btn('새 문제 만들기', make, 'primary'), n), box);
      make();
      return () => cur && cur.cleanup();
    },
  });

  /* ================= 5. 농장과 보관소의 수 추리 ================= */
  function duck(x, y, k) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(0, 0, 26, 5, .28), s('path', { d: 'M-5,-14 V-2 h-6 M7,-14 V-2 h-6', stroke: '#e58a1f', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), s('ellipse', { cx: 2, cy: -24, rx: 23, ry: 14, fill: M.d3.ball('#e9f5fe') }), s('path', { d: 'M20,-30 L32,-38 L24,-22 Z', fill: M.d3.face('#ecd9a4') }), s('path', { d: 'M-4,-28 Q10,-34 16,-22 Q4,-14 -4,-28 Z', fill: M.d3.face('#e9d292') }), s('path', { d: 'M-20,-44 Q-22,-28 -12,-22 L-4,-30 Q-10,-36 -9,-46 Z', fill: M.d3.face('#e9f5fe') }), s('circle', { cx: -15, cy: -47, r: 10, fill: M.d3.ball('#eff7fd'), 'data-d3': 1 }), s('path', { d: 'M-23,-49 L-35,-44 L-23,-42 Z', fill: M.d3.face('#ef8f1f') }), s('circle', { cx: -18, cy: -50, r: 1.9, fill: '#222' })); return g; }
  function goat(x, y, k) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(0, 0, 32, 5, .28)); [-18, -10, 12, 20].forEach((q, i) => g.append(s('rect', { x: q - 2.8, y: -22, width: 5.6, height: 21, rx: 2, fill: M.d3.cyl(i % 2 ? '#90a1af' : '#b9c8d5') }), s('rect', { x: q - 3.2, y: -4, width: 6.4, height: 4, rx: 1.5, fill: '#2e4057' }))); g.append(s('rect', { x: -25, y: -46, width: 51, height: 27, rx: 13, fill: M.d3.ball('#deeaf3') }), s('path', { d: 'M24,-42 Q33,-46 33,-37 Q28,-34 24,-36 Z', fill: '#c0d1dc' }), s('path', { d: 'M-34,-64 Q-24,-76 -18,-62 M-30,-64 Q-18,-74 -13,-60', stroke: '#8b7355', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }), s('path', { d: 'M-42,-54 Q-40,-66 -26,-64 Q-14,-62 -16,-44 Q-18,-36 -26,-42 Q-38,-42 -42,-54 Z', fill: M.d3.ball('#e4eff6') }), s('path', { d: 'M-34,-43 L-31,-33 L-27,-42 Z', fill: '#bccedd' }), s('circle', { cx: -31, cy: -56, r: 2, fill: '#222' })); return g; }
  const wheel = (g, x, y, r) => g.append(s('circle', { cx: x, cy: y, r, fill: 'none', stroke: '#2d3238', 'stroke-width': 5 }), s('circle', { cx: x, cy: y, r: r - 2, fill: 'none', stroke: '#aab4bd', 'stroke-width': 1.6 }), s('path', { d: 'M' + (x - r) + ',' + y + ' H' + (x + r) + ' M' + x + ',' + (y - r) + ' V' + (y + r) + ' M' + (x - r * .7) + ',' + (y - r * .7) + ' L' + (x + r * .7) + ',' + (y + r * .7) + ' M' + (x + r * .7) + ',' + (y - r * .7) + ' L' + (x - r * .7) + ',' + (y + r * .7), stroke: '#8e99a3', 'stroke-width': 1, fill: 'none' }), s('circle', { cx: x, cy: y, r: 3, fill: '#5b6670' }));
  function bike(x, y, k) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(0, 0, 36, 5, .28)); wheel(g, -21, -15, 13); wheel(g, 21, -15, 13); [['#14507c', 5.5, 1], ['#3c9be0', 3.4, 0]].forEach(([c, w, d]) => g.append(s('path', { d: 'M-21,-15 L-8,-38 H14 L0,-15 Z M-8,-38 L0,-15 M21,-15 L13,-46', stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', transform: 'translate(0,' + d + ')' }))); g.append(s('rect', { x: -17, y: -44, width: 17, height: 5, rx: 2.5, fill: '#1e2f45' }), s('path', { d: 'M13,-46 h-7 M13,-46 h6', stroke: '#1e2f45', 'stroke-width': 4, 'stroke-linecap': 'round' })); return g; }
  function trike(x, y, k) { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(0, 0, 36, 5, .28)); wheel(g, 27, -13, 10.5); wheel(g, 9, -11, 10); wheel(g, -23, -16, 14); [['#8f2417', 7, 1], ['#e8553f', 4.6, 0]].forEach(([c, w, d]) => g.append(s('path', { d: 'M-23,-16 L-16,-46 M-19,-32 Q0,-30 8,-24 L27,-13 M8,-24 L9,-11', stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(0,' + d + ')' }))); g.append(s('rect', { x: 0, y: -32, width: 18, height: 6, rx: 3, fill: '#1e2f45' }), s('path', { d: 'M-24,-47 H-8', stroke: '#1e2f45', 'stroke-width': 4.5, 'stroke-linecap': 'round' })); return g; }
  function hoop(n) { return (x, y, k) => { const g = s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }); g.append(M.d3.shadow(0, 0, 24, 5, .3), s('circle', { cx: 0, cy: -24, r: 24, fill: M.d3.ball(n === 2 ? '#e8833a' : '#4d86d8'), 'data-d3': 1 }), s('path', { d: 'M-24,-24 H24 M0,-48 V0 M-17,-41 Q-4,-24 -17,-7 M17,-41 Q4,-24 17,-7', stroke: '#3a2114', 'stroke-width': 1.8, fill: 'none', opacity: .65 }), s('circle', { cx: 0, cy: -24, r: 12, fill: '#f8fbfd', opacity: .93, 'data-d3': 1 })); T(g, 0, -17, n, { sz: 19 }); return g; }; }
  const CASES = {
    farm: { tab: '농장', x: '오리', y: '염소', u: '마리', p: 2, q: 4, dx: duck, dy: goat, bg: '#8dbb62', sky: '#d9edf7', t: (n, m) => '농장 울타리 안에 오리와 염소가 모두 <b>' + n + '마리</b> 있어요. 다리를 세어 보니 모두 <b>' + m + '개</b>예요.', a: (v) => '모두 ' + v + '마리', b: (v) => '다리 ' + v + '개' },
    park: { tab: '자전거 보관소', x: '두발자전거', y: '세발자전거', u: '대', p: 2, q: 3, dx: bike, dy: trike, bg: '#a9b5bf', sky: '#e8eef2', t: (n, m) => '보관소에 두발자전거와 세발자전거가 모두 <b>' + n + '대</b> 있어요. 바퀴를 세어 보니 모두 <b>' + m + '개</b>예요.', a: (v) => '모두 ' + v + '대', b: (v) => '바퀴 ' + v + '개' },
    ball: { tab: '농구 시합', x: '2점 슛', y: '3점 슛', u: '번', p: 2, q: 3, dx: hoop(2), dy: hoop(3), bg: '#cf9a5c', sky: '#cdeafd', t: (n, m) => '한 선수가 2점 슛과 3점 슛을 모두 <b>' + n + '번</b> 성공해서 <b>' + m + '점</b>을 얻었어요.', a: (v) => '모두 ' + v + '번', b: (v) => v + '점' },
    age: { tab: '나이', x: '삼촌', y: '조카', u: '살' },
  };
  function newCase(key) {
    const C = CASES[key];
    if (key === 'age') { let y, k, m, x; do { y = M.rand(7, 14); k = M.rand(3, 9); m = M.pick([2, 3]); x = m * (y + k) - k; } while (x > 45 || x < 20); const n = x + y, a = 'x + y = ' + n;
      return { key, C, x, y, k, m, n, text: '지금 삼촌과 조카의 나이의 합은 <b>' + n + '살</b>이에요. <b>' + k + '년 뒤</b>에는 삼촌의 나이가 조카의 나이의 <b>' + m + '배</b>가 돼요.', opts: [[sys(a, 'x + ' + k + ' = ' + m + '(y + ' + k + ')'), 1], [sys(a, 'x + ' + k + ' = ' + m + 'y'), 0, k + '년 뒤에는 조카도 나이를 먹어요.'], [sys(a, m + '(x + ' + k + ') = y + ' + k), 0, '나이가 더 많은 쪽은 삼촌이에요. 어느 쪽에 ' + reul(m) + ' 곱해야 같아질까요?'], [sys(a, 'x = ' + m + '(y + ' + k + ')'), 0, k + '년 뒤에는 삼촌도 나이를 먹어요.']],
        ex: '아래 식을 정리하면 x = ' + m + 'y + ' + (m * k - k) + '. 이것을 위 식에 대입하면 ' + (m + 1) + 'y + ' + (m * k - k) + ' = ' + n + ', y = ' + y + ', x = ' + x }; }
    let x, y; do { x = M.rand(2, 9); y = M.rand(2, 8); } while (x === y || x + y > 12 || x + y < 7); const n = x + y, m = C.p * x + C.q * y, c = (a, b, r) => lin(a, b, r);
    return { key, C, x, y, n, tot: m, text: C.t(n, m), opts: [[sys(c(1, 1, n), c(C.p, C.q, m)), 1], [sys(c(1, 1, n), c(C.q, C.p, m)), 0, C.x + (key === 'ball' ? '과 ' : '와 ') + C.y + '에 곱할 수가 서로 바뀌었어요.'], [sys(c(1, 1, m), c(C.p, C.q, n)), 0, '오른쪽의 두 수가 서로 바뀌었어요. x + y는 무엇의 수일까요?'], [sys(c(1, 1, n), c(1, 1, m)), 0, '두 번째 조건에는 ' + C.x + (key === 'ball' ? '과 ' : '와 ') + C.y + '의 차이가 드러나야 해요.']],
      ex: '위 식의 양변에 ' + reul(C.p) + ' 곱하면 ' + lin(C.p, C.p, C.p * n) + '. 아래 식에서 변끼리 빼면 ' + M.poly([[C.q - C.p, 'y']]) + ' = ' + (m - C.p * n) + (C.q - C.p === 1 ? '' : ', y = ' + y) + '. 따라서 x = ' + x };
  }
  M.reg('g2u4a5', {
    unit: U, sec: 1, order: 5, page: 97, kind: 'game', title: '농장과 보관소의 수 추리',
    scene: { icon: '?', tag: '현장 추리', html: '농장 주인은 머리의 수와 다리의 수만, 보관소 관리인은 자전거의 수와 바퀴의 수만 적어 두었어요. 종류별로 몇 마리, 몇 대인지는 깜빡하고 적지 않았대요.', q: '두 줄짜리 메모만으로 종류별 수를 정확히 알아낼 수 있을까?' },
    concept: '<ul><li>연립방정식을 활용하는 순서: <b>미지수 정하기 → 연립방정식 세우기 → 풀기 → 확인하기</b></li><li>조건 하나마다 방정식을 하나씩 세워요. 미지수가 2개이면 조건도 2개가 필요해요.</li><li>마리 수, 나이처럼 구한 값이 문제의 뜻에 맞는지 마지막에 꼭 확인해요.</li></ul>',
    notes: { ask: ['메모에서 식이 되는 문장은 몇 개인가요?', '답을 찾는 것과 식을 세우는 것 중 어느 쪽이 더 어려웠나요?', '모두 오리라고 생각하면 다리가 몇 개나 모자랄까요?'], err: ['두 종류에 곱하는 수를 서로 바꾸어 씀', '몇 년 뒤의 나이에서 한 사람의 나이만 늘림'], min: 15 },
    mount(el) {
      const BG = {}, uncle = (hh) => A3.person({ h: hh, hair: 'short', hairC: '#3a2f2a', top: '#3f7fd0', bottom: '#46506b', skin: 1, glasses: true }), FAM = [uncle(210), A3.PEOPLE.jiu({ h: 168, look: -.6 }), uncle(112), A3.PEOPLE.jiu({ h: 86 }), uncle(112), A3.PEOPLE.jiu({ h: 86 })];
      [[120, 306], [744, 306], [163, 288], [293, 288], [604, 288], [754, 288]].forEach(([a, b], i) => FAM[i].setAttribute('transform', 'translate(' + a + ',' + b + ')')); FAM[0].look(.6);
      const mood = (g) => FAM.forEach((p) => p.pose(g ? 'cheer' : 'stand').face(g ? 'happy' : 'smile'));
      let key = 'farm', c, step = 0, x = 0, y = 0, ok = 0, tries = 0, order = [], bad = new Map(), done = false;
      const story = h('div', { class: 'g4-story' }), svg = M.svg(860, 330), side = h('div', { class: 'g4-sd' }), score = h('span', { class: 'g4-count' });
      const fresh = () => { mood(false); c = newCase(key); step = 0; done = false; bad = new Map(); order = M.shuffle([0, 1, 2, 3]); x = y = key === 'age' ? 10 : 1; panel(); draw(); };
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, M.seg(Object.entries(CASES).map(([k, v]) => ({ label: v.tab, value: k })), key, (v) => { key = v; fresh(); }), M.btn('새 사건', fresh, 'primary'), score), story, h('div', { class: 'row' }, h('div', { class: 'g4-cx svgbox' }, svg), side));
      const conds = () => key === 'age' ? [['x + y = ' + c.n, x + y === c.n, '합 ' + (x + y) + '살'], ['x + ' + c.k + ' = ' + c.m + '(y + ' + c.k + ')', x + c.k === c.m * (y + c.k), (x + c.k) + '살, ' + (y + c.k) + '살']] : [[lin(1, 1, c.n), x + y === c.n, c.C.a(x + y)], [lin(c.C.p, c.C.q, c.tot), c.C.p * x + c.C.q * y === c.tot, c.C.b(c.C.p * x + c.C.q * y)]];
      const read = h('div', { class: 'g4-read' }), find = h('div', { class: 'g4-find' });
      function panel() {
        story.innerHTML = c.text; score.innerHTML = '해결한 사건 ' + ok + '개'; M.clear(side);
        if (step === 0) {
          side.append(h('div', { class: 'g4-count', html: '1단계. 알맞은 식은 무엇일까요? (' + c.C.x + ' x' + c.C.u + ', ' + c.C.y + ' y' + c.C.u + ')' }), h('div', { class: 'g4-opts', style: { margin: 0 } }, order.map((i) => h('button', { class: 'g4-opt' + (bad.has(i) ? ' no' : ''), html: c.opts[i][0], onclick: () => { if (c.opts[i][1]) { step = 1; M.cheer('식을 바르게 세웠어요!'); panel(); draw(); } else { bad.set(i, 1); M.cheer('다시 생각해 봐요', 'bad'); panel(); side.append(h('div', { class: 'g4-find', html: c.opts[i][2] })); } } }))));
          return;
        }
        const mx = key === 'age' ? 45 : 11, sl = (n, v, set) => M.slider({ label: n, min: key === 'age' ? 1 : 0, max: mx, value: v, fmt: (q) => q + c.C.u, onInput: (q) => { set(q); mood(false); draw(); upd(); } });
        side.append(h('div', { class: 'g4-eqs', html: c.opts[0][0] }), h('div', { class: 'g4-count' }, '2단계. 식을 풀어 답을 정하고 막대로 맞춰 보세요'), sl(c.C.x + ' x', x, (q) => { x = q; }).el, sl(c.C.y + ' y', y, (q) => { y = q; }).el, read, find, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('이 답으로 확인하기', check, 'primary'), M.btn('풀이 보기', () => { find.innerHTML = '<b>풀이</b> ' + c.ex; }, 'sm ghost')));
        tries = 0; find.innerHTML = '공책에 먼저 풀어 보고, 답을 정했으면 확인해 보세요.'; upd();
      }
      function upd() { M.clear(read); conds().forEach(([e, , t], i) => read.append(h('div', { class: 'g4-cond', style: { '--c': i ? ORG : BLUE } }, h('b', { class: 'e', html: e }), h('span'), h('i', null, '지금 ' + t)))); }
      function check() { const r2 = conds(), good = r2.every((q) => q[1]); tries++; [...read.children].forEach((d, i) => { d.lastChild.className = r2[i][1] ? 'ok' : 'no'; }); if (good) { if (!done) { ok++; done = true; } M.cheer('사건 해결!'); if (key === 'age') { mood(true); A3.win(svg, 430, 150, { r: 130 }); } else { hop(svg, '.it', { h: 36, ms: 520, gap: 45 }); A3.win(svg, 430, 150, { r: 150 }); } find.innerHTML = '<b>' + c.C.x + ' ' + c.x + c.C.u + ', ' + c.C.y + ' ' + c.y + c.C.u + '</b><br>' + c.ex; score.innerHTML = '해결한 사건 ' + ok + '개'; } else { M.cheer('맞지 않는 조건이 있어요', 'bad'); find.innerHTML = r2[0][1] ? '첫째 조건은 맞았어요. 둘째 조건도 함께 맞아야 해요.' : r2[1][1] ? '둘째 조건은 맞았어요. 첫째 조건도 함께 맞아야 해요.' : '두 조건이 모두 맞지 않아요. 식을 차근차근 풀어 보세요.'; } }
      function draw() {
        const C = c.C; M.clear(svg);
        if (!BG[key]) BG[key] = key === 'age' ? roomBg(860, 330, 270) : key === 'ball' ? A3.scene('gym', { w: 860, h: 330, ground: 112, window: false }) : A3.scene(key === 'farm' ? 'field' : 'city', { w: 860, h: 330, ground: key === 'farm' ? 100 : 104, trees: key === 'farm' ? 4 : 0, clouds: 3, seed: 7 });
        svg.append(BG[key]);
        if (key === 'age') {
          if (step === 0) { svg.append(FAM[0], FAM[1]); T(svg, 430, 130, '삼촌은 x살, 조카는 y살', { sz: 30 }); T(svg, 430, 180, c.k + '년 뒤에는 두 사람 모두 ' + c.k + '살씩 많아져요', { sz: 24, c: SUB }); return; }
          const K = 3.9, bar = (px, v, col, nm, lab) => { const H0 = v * K; svg.append(M.d3.shadow(px + 40, 284, 56, 6, .3), M.d3.box(px, 282 - H0, 70, H0, 16, col)); if (lab) { const hh = c.k * K; svg.append(M.d3.box(px, 282 - H0 - hh, 70, hh, 16, '#f0bd45')); } T(svg, px + 42, 282 - H0 - (lab ? c.k * K : 0) - 20, (v + (lab ? c.k : 0)) + '살', { sz: 21 }); T(svg, px + 40, 314, nm, { sz: 18, halo: 1 }); };
          bar(60, x, '#3f7fd0', '삼촌'); bar(190, y, '#d9702f', '조카'); bar(500, x, '#3f7fd0', '삼촌', 1); bar(650, y, '#d9702f', '조카', 1); svg.append(...FAM.slice(2));
          T(svg, 170, 34, '지금', { sz: 22, c: SUB }); T(svg, 790, 60, c.k + '년 뒤', { sz: 22, c: '#8a5a12' }); svg.append(s('path', { d: 'M340,170 H436 M420,156 L440,170 L420,184', stroke: '#a9772c', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); return;
        }
                if (key === 'farm') { for (let i = 0; i < 15; i++) svg.append(s('rect', { x: 12 + i * 60, y: 58, width: 12, height: 56, rx: 3, fill: M.d3.cyl('#c99a63') })); [70, 92].forEach((q) => svg.append(s('rect', { x: 0, y: q, width: 860, height: 9, fill: A3.mat.wood('#dcb07a') })), s('rect', { x: 0, y: 112, width: 860, height: 8, fill: '#16351a', opacity: .16 })); }
        if (key === 'park') svg.append(s('rect', { x: 0, y: 8, width: 860, height: 22, fill: A3.mat.metal('#8fabbd') }), ...[60, 430, 800].map((q) => s('rect', { x: q - 7, y: 30, width: 14, height: 90, fill: M.d3.cyl('#8fa4b2') })));
        if (key === 'ball') { svg.append(M.d3.box(716, 14, 96, 58, 8, '#f7f7f5'), s('rect', { x: 746, y: 34, width: 36, height: 26, fill: 'none', stroke: RED, 'stroke-width': 3 }), s('ellipse', { cx: 764, cy: 74, rx: 22, ry: 6, fill: 'none', stroke: '#e0622a', 'stroke-width': 5 }), s('path', { d: 'M743,76 L752,102 M785,76 L776,102 M757,80 L760,102 M771,80 L768,102 M749,90 H779', stroke: '#fff', 'stroke-width': 2, fill: 'none' })); }
        if (step === 0) { const g = s('g', { filter: 'url(#jm-sh-lg)' }); g.append(s('rect', { x: 180, y: 118, width: 500, height: 150, rx: 18, fill: A3.mat.paper('#fefefc') }), s('rect', { x: 372, y: 108, width: 116, height: 24, rx: 3, fill: '#ffe08a', opacity: .85, transform: 'rotate(-2 430 120)' })); T(g, 430, 170, '메모', { sz: 20, c: SUB }); T(g, 430, 206, C.a(c.n), { sz: 27 }); T(g, 430, 244, C.b(c.tot), { sz: 27 }); svg.append(g); svg.append(C.dx(100, 250, 1.35), C.dy(766, 250, 1.35)); return; }
        const put = (n, py, fn, nm) => { const w = 690, p = Math.min(88, w / Math.max(1, n)); for (let i = 0; i < n; i++) { const o = fn(140 + p * (i + .5), py, Math.min(1.25, p / 66)); o.setAttribute('class', 'it'); svg.append(o); } svg.append(s('rect', { x: 8, y: py - 56, width: 116, height: 54, rx: 12, fill: '#f8fbfd', opacity: .94, filter: 'url(#jm-sh)' })); T(svg, 66, py - 35, nm, { sz: nm.length > 4 ? 18 : 20 }); T(svg, 66, py - 11, n + C.u, { sz: 20, c: '#8a4b1f' }); };
        put(x, 200, C.dx, C.x); put(y, 304, C.dy, C.y);
      }
      fresh();
    },
  });

  /* ================= 6. 갈아탄 곳 찾기 ================= */
  const TRIP = [
    { tab: '자전거와 걷기', D: 6, v: [12, 4], T: 50, n: ['자전거', '걷기'], act: ['자전거를 탄 거리', '걸은 거리'], from: '집', to: '도서관', story: '집에서 <b>6 km</b> 떨어진 도서관까지 가요. 자전거로 시속 12 km로 가다가 공원에 자전거를 세우고 시속 4 km로 걸었더니 모두 <b>50분</b>이 걸렸어요.' },
    { tab: '버스와 걷기', D: 9, v: [30, 5], T: 38, n: ['버스', '걷기'], act: ['버스를 탄 거리', '걸은 거리'], from: '학교', to: '경기장', story: '학교에서 <b>9 km</b> 떨어진 경기장까지 가요. 시속 30 km로 달리는 버스를 타고 가다 내려서 시속 5 km로 걸었더니 모두 <b>38분</b>이 걸렸어요. (버스를 기다린 시간은 빼요.)' },
    { tab: '자전거와 달리기', D: 12, v: [15, 10], T: 58, n: ['자전거', '달리기'], act: ['자전거를 탄 거리', '달린 거리'], from: '출발점', to: '도착점', story: '<b>12 km</b> 코스를 연습해요. 시속 15 km로 자전거를 타고, 이어서 시속 10 km로 달려 모두 <b>58분</b>이 걸렸어요.' },
  ];
  M.reg('g2u4a6', {
    unit: U, sec: 1, order: 6, page: 97, kind: 'op', title: '타고 가다가 걸어가기: 갈아탄 곳은 어디일까?',
    scene: { icon: '⇢', tag: '토요일 나들이', html: '전체 거리와 전체 시간은 알지만, 어디에서 자전거를 세웠는지는 기억나지 않아요. 빠르게 간 거리와 천천히 간 거리를 직접 맞춰 봐요.', q: '거리와 시간이 <b>둘 다</b> 딱 맞는 곳은 한 군데뿐일까?' },
    concept: '<p class="eq">(시간) = ' + fr('(거리)', '(속력)') + '</p><ul><li>거리에 대한 식과 시간에 대한 식을 하나씩 세워 연립방정식을 만들어요.</li><li>속력이 시속이면 시간의 단위도 <b>시간</b>으로 맞춰요. 50분은 ' + fr(50, 60) + '시간, 곧 ' + fr(5, 6) + '시간이에요.</li><li>계수가 분수이면 분모의 최소공배수를 양변에 곱해 정수로 고쳐 풀어요.</li></ul>',
    notes: { ask: ['거리는 맞는데 시간이 너무 길면 어느 쪽 거리를 늘려야 할까요?', '왜 50분을 ' + fr(5, 6) + '시간으로 바꾸어야 할까요?'], err: ['시속과 분을 함께 써서 단위가 맞지 않음', '시간을 (거리) × (속력)으로 계산함'], min: 12 },
    mount(el) {
      let k = 0, x = 1, y = 1, pos = null, raf = 0, solved = false; const BG = {}, rider = A3.PEOPLE.minjun({ h: 82, pose: 'sit', look: .8, face: 'happy', shadow: false }), walker = A3.PEOPLE.minjun({ h: 84, look: .6 }); let pz = 'stand';
      const setPose = (n, ph) => { if (n === pz && n !== 'walk' && n !== 'run') return; pz = n; walker.pose(n, ph || 0).face(n === 'cheer' ? 'happy' : 'smile').look(n === 'cheer' ? 0 : .6); };
      const story = h('div', { class: 'g4-story' }), svg = M.svg(860, 430), side = h('div', { class: 'g4-sd' }), sBox = h('div', { class: 'g4-read' }), read = h('div', { class: 'g4-read' }), find = h('div');
      const mins = (d, i) => d * 60 / TRIP[k].v[i];
      const reset = () => { cancelAnimationFrame(raf); pos = null; solved = false; const t = TRIP[k]; x = 1; y = 1; story.innerHTML = t.story; M.clear(sBox).append(...[0, 1].map((i) => M.slider({ label: t.act[i] + (i ? ' y' : ' x'), min: 0, max: t.D, step: .5, value: 1, fmt: (v) => M.num(v, 1) + ' km', onInput: (v) => { if (i) y = v; else x = v; cancelAnimationFrame(raf); pos = null; draw(); } }).el)); draw(); };
      const run = (fast) => { cancelAnimationFrame(raf); const tot = x + y; if (!tot) return; const t0 = performance.now(), all = mins(x, 0) + mins(y, 1), dur = A3.quiet() ? 1 : fast === true ? 1500 : 3200; const f = (t) => { const m = Math.min(1, Math.max(0, (t - t0) / dur)) * all, a = mins(x, 0); pos = m <= a ? m / 60 * TRIP[k].v[0] : x + (m - a) / 60 * TRIP[k].v[1]; draw(m); if (m < all) { if (svg.isConnected) raf = requestAnimationFrame(f); } else if (Math.abs(tot - TRIP[k].D) < 1e-9) A3.win(svg, 690, 150, { r: 80 }); }; raf = requestAnimationFrame(f); };
      side.append(sBox, read, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('▶ 출발해 보기', run, 'primary'), M.btn('처음으로', reset, 'ghost')), find);
      el.append(M.seg(TRIP.map((t, i) => ({ label: (i + 1) + '. ' + t.tab, value: i })), 0, (v) => { k = v; reset(); }), h('div', { style: { height: '10px' } }), story, h('div', { class: 'row' }, h('div', { class: 'g4-cx svgbox' }, svg), side));
      /* 하늘, 언덕, 길, 두 건물: 코스마다 한 번만 그린다 */
      function base(t) { const g = s('g'), X0 = 90, W = 600; g.append(A3.scene('field', { w: 860, h: 262, ground: 168, trees: 0, clouds: 3, seed: 5 })); [[232, .62], [438, .7], [566, .58]].forEach(([q, z], i) => g.append(A3.tree(q, 180, z, { kind: i === 1 ? 'pine' : '' }))); g.append(s('rect', { y: 262, width: 860, height: 168, fill: M.d3.face('#e4f3fd') }), s('rect', { x: X0 - 40, y: 200, width: 790, height: 30, rx: 15, fill: '#16351a', opacity: .28 }), s('rect', { x: X0 - 40, y: 194, width: 790, height: 30, rx: 15, fill: A3.mat.stone('#98a4ae') }), s('rect', { x: X0 - 40, y: 194, width: 790, height: 30, rx: 15, fill: 'url(#ja-vig)' })); [[X0 - 34, '#e2694e', t.from], [X0 + W + 46, '#3f8ad0', t.to]].forEach(([a, c, n]) => { g.append(A3.house(a, 193, .92, { roof: c })); T(g, a + 4, 104, n, { sz: 21, halo: 1 }); }); return g; }
      function person(px, py, run2, t, goal) { setPose(t == null ? (goal ? 'cheer' : 'stand') : run2 ? 'run' : 'walk', t); walker.setAttribute('transform', 'translate(' + px + ',' + py + ')'); svg.append(walker); }
      function bus(px, py) { const g = s('g', { transform: 'translate(' + px + ',' + py + ')' }); g.append(M.d3.shadow(0, 0, 46, 5, .3), M.d3.box(-42, -42, 78, 34, 12, '#e0a52a')); [-34, -16, 2].forEach((q) => g.append(s('rect', { x: q, y: -36, width: 15, height: 13, rx: 2, fill: M.d3.face('#bfe0f2') }))); g.append(s('rect', { x: 21, y: -36, width: 12, height: 26, rx: 2, fill: M.d3.face('#d9eef8') })); wheel(g, -24, -8, 8); wheel(g, 20, -8, 8); svg.append(g); }
      function draw(m) {
        const t = TRIP[k], a = mins(x, 0), b = mins(y, 1), sum = x + y, tm = a + b, okD = Math.abs(sum - t.D) < 1e-9, okT = Math.abs(tm - t.T) < 1e-6;
        M.clear(svg); if (!BG[k]) BG[k] = base(t); svg.append(BG[k]);
        const X0 = 90, W = 600, S = W / t.D, px = (d) => X0 + Math.min(d, t.D * 1.24) * S;
        if (x > 0) svg.append(s('rect', { x: X0, y: 200, width: px(x) - X0, height: 18, fill: M.d3.face(BLUE) })); if (y > 0 && px(sum) > px(x)) svg.append(s('rect', { x: px(x), y: 200, width: px(sum) - px(x), height: 18, fill: M.d3.face(ORG) }));
        for (let i = 0; i <= t.D; i++) svg.append(s('line', { x1: px(i), y1: 200, x2: px(i), y2: 218, stroke: '#fff', 'stroke-width': 2, opacity: .7 }));
        svg.append(s('line', { x1: X0 + W, y1: 186, x2: X0 + W, y2: 236, stroke: RED, 'stroke-width': 4 }));
        if (sum > 0) { if (!okD) T(svg, Math.max(160, Math.min(700, px(sum))), 254, sum < t.D ? '아직 ' + M.num(t.D - sum, 1) + ' km 남았어요' : M.num(sum - t.D, 1) + ' km 지나쳤어요', { sz: 21, c: '#a32a17', halo: 1 }); else T(svg, X0 + W, 254, '딱 도착!', { sz: 21, c: '#0b6b43', halo: 1 }); }
        const p = pos == null ? x : pos, onA = pos != null && pos < x - 1e-6 || (pos == null && y === 0), ppx = px(p);
        if (onA) { if (t.n[0] === '버스') bus(ppx, 212); else { rider.setAttribute('transform', 'translate(' + (ppx - 9) + ',' + (195 + (pos == null ? 0 : Math.sin(pos * 14) * .8)) + ')'); svg.append(bike(ppx, 214, 1), rider); } }
        else { if (x > 0 && t.n[0] !== '버스') svg.append(bike(px(x) - 4, 196, .62)); const end = pos != null && pos >= sum - 1e-6; person(ppx + 8, 213, t.n[1] === '달리기', pos == null || end ? null : p * 26, end && okD); }
        /* 시간 막대 */
        T(svg, 30, 296, '걸린 시간 ' + M.num(m == null ? tm : m, 1) + '분', { a: 'start', sz: 21 }); const BX = 30, KW = 520 / t.T, cl = (v) => Math.min(v * KW, 775);
        svg.append(s('rect', { x: BX, y: 316, width: 790, height: 56, rx: 12, fill: '#bfdcf0' }), s('rect', { x: BX, y: 316, width: 790, height: 9, rx: 5, fill: '#0d1e35', opacity: .12 }));
        const wa = cl(a), wb = cl(a + b) - wa; if (wa > 0) svg.append(M.d3.box(BX, 326, wa, 40, 7, BLUE)); if (wb > 0) svg.append(M.d3.box(BX + wa, 326, wb, 40, 7, ORG));
        if (wa > 62) T(svg, BX + wa / 2, 353, M.num(a, 1) + '분', { sz: 21, c: '#fff' }); if (wb > 62) T(svg, BX + wa + wb / 2, 353, M.num(b, 1) + '분', { sz: 21, c: '#fff' });
        svg.append(s('line', { x1: BX + 520, y1: 306, x2: BX + 520, y2: 384, stroke: RED, 'stroke-width': 5, 'stroke-linecap': 'round' })); T(svg, BX + 520, 408, '실제로 걸린 시간 ' + t.T + '분', { sz: 21, c: RED });
        T(svg, 676, 290, '■ ' + t.n[0], { a: 'end', sz: 21, c: BLUE }); T(svg, 818, 290, '■ ' + t.n[1], { a: 'end', sz: 21, c: '#b3560f' });
        if (m != null && m < tm) return;
        M.clear(read).append(...[['거리의 합', M.num(sum, 1) + ' km', '목표 ' + t.D + ' km', okD, BLUE], ['시간의 합', M.num(tm, 1) + '분', '목표 ' + t.T + '분', okT, ORG]].map(([n, v, g, ok, col]) => h('div', { class: 'g4-cond', style: { '--c': col } }, h('b', { class: 'e' }, n + ' ' + v), h('span', { class: 'muted' }, g), h('i', { class: ok ? 'ok' : 'no' }, ok ? '맞아요' : '아니에요'))));
        const G = M.gcd(t.T, 60), L = lcm(lcm(t.v[0], t.v[1]), 60 / G), e2 = [L / t.v[0], L / t.v[1], L * t.T / 60];
        find.className = 'g4-find';
        if (okD && okT) { if (!solved) { solved = true; M.cheer('거리와 시간이 모두 맞아요!'); const sx = x, sy = y; soon(700, svg, () => { if (solved && pos == null && x === sx && y === sy) run(true); }); } find.innerHTML = sys('x + y = ' + t.D, fr('x', t.v[0]) + ' + ' + fr('y', t.v[1]) + ' = ' + fr(t.T / G, 60 / G)) + '<br>아래 식의 양변에 ' + reul(L) + ' 곱하면 ' + lin(...e2) + '<br><b>' + solT(x, y) + '</b>, ' + t.act[0] + ' ' + x + ' km, ' + t.act[1] + ' ' + y + ' km'; }
        else find.innerHTML = okD ? '거리는 맞아요. 시간이 <b>' + (tm > t.T ? '더 걸렸으니' : '덜 걸렸으니') + '</b> 어느 쪽 거리를 늘려야 할까요?' : okT ? '시간은 맞지만 거리가 맞지 않아요.' : '두 막대를 움직여 거리와 시간을 <b>모두</b> 맞춰 보세요. 먼저 거리의 합을 ' + t.D + ' km로 맞추면 편해요.';
      }
      reset();
      return () => cancelAnimationFrame(raf);
    },
  });

  /* ================= 7. 보스 퀴즈 ================= */
  const QZ = [
    { q: '다음 중 미지수가 2개인 일차방정식은?', choices: ['3x + 2y = 3x − 4', 'x<sup>2</sup> + y = 6', '5x − y = 2(x + 1)', '4x + 7 = 1'], a: 2, ex: '5x − y = 2x + 2를 정리하면 3x − y − 2 = 0이에요. 첫 번째 식은 정리하면 x가 없어져요.' },
    { q: 'x와 y가 자연수일 때, 2x + y = 9의 해는 모두 몇 개일까요?', choices: ['3개', '4개', '5개', '무수히 많다'], a: 1, ex: '(1, 7), (2, 5), (3, 3), (4, 1)로 모두 4개예요.' },
    { q: '해가 x = 2, y = −1인 연립방정식은?', choices: [sys('x + y = 1', '2x − y = 5'), sys('x − y = 1', '3x + y = 5'), sys('x + 2y = 4', 'x + y = 1'), sys('2x + y = 5', 'x − 3y = 5')], a: 0, ex: '2 + (−1) = 1, 2 × 2 − (−1) = 5로 두 식이 모두 참이에요. 나머지는 두 식 중 한 식만 참이에요.' },
    { q: sys('y = 3x − 2 … ①', '2x + y = 13 … ②') + '에서 ①을 ②에 대입한 식은?', choices: ['2x + 3x + 2 = 13', '2(3x − 2) + y = 13', '6x − 2 = 13', '2x + (3x − 2) = 13'], a: 3, ex: '②의 y 자리에 3x − 2를 괄호로 묶어 넣어요. 5x = 15이므로 x = 3, y = 7이에요.' },
    { q: sys('4x + 3y = 10 … ①', '2x − 5y = −8 … ②') + '에서 x를 소거하는 방법으로 알맞은 것은?', choices: ['① + ②', '① − ② × 2', '① + ② × 2', '① × 5 − ② × 3'], a: 1, ex: '②의 양변에 2를 곱하면 4x − 10y = −16이에요. x의 계수가 같으므로 변끼리 빼면 13y = 26, y = 2예요.' },
    { q: sys('3x − 2y = 8', '5x + 2y = 24') + '의 해는?', choices: ['x = 4, y = 2', 'x = 2, y = 4', 'x = 4, y = −2', 'x = 8, y = 8'], a: 0, ex: '변끼리 더하면 8x = 32, x = 4예요. 12 − 2y = 8에서 y = 2예요.' },
    { q: '0.3x − 0.2y = 1의 계수를 정수로 바르게 고친 것은?', choices: ['3x − 2y = 1', '30x − 2y = 10', '3x − 2y = 10', '3x − 2y = 100'], a: 2, ex: '양변에 10을 곱해요. 우변의 1에도 10을 곱하는 것을 잊지 않아야 해요.' },
    { q: sys(fr('x', 2) + ' + ' + fr('y', 3) + ' = 4', 'x − y = 3') + '의 해는?', choices: ['x = 3, y = 6', 'x = 5, y = 2', 'x = 9, y = 6', 'x = 6, y = 3'], a: 3, ex: '위 식의 양변에 6을 곱하면 3x + 2y = 24예요. x = y + 3을 대입하면 5y + 9 = 24, y = 3, x = 6이에요.' },
    { q: '연립방정식 ' + sys('ax + y = 7', 'x − by = 8') + '의 해가 x = 2, y = −3일 때, a + b의 값은?', choices: ['3', '7', '5', '−1'], a: 1, ex: '2a − 3 = 7에서 a = 5, 2 + 3b = 8에서 b = 2이므로 a + b = 7이에요.' },
    { q: '한 개에 800원인 볼펜과 1500원인 형광펜을 합하여 10개를 사고 10800원을 냈어요. 볼펜은 몇 개일까요?', choices: ['4개', '5개', '6개', '7개'], a: 2, ex: 'x + y = 10, 800x + 1500y = 10800이에요. 위 식의 양변에 800을 곱해 빼면 700y = 2800, y = 4이므로 x = 6이에요.' },
    { q: '지금 어머니와 딸의 나이의 합은 52살이에요. 4년 뒤에는 어머니의 나이가 딸의 나이의 3배가 된다면, 지금 딸은 몇 살일까요?', choices: ['11살', '13살', '15살', '17살'], a: 0, ex: '어머니를 x살, 딸을 y살이라 하면 x + y = 52, x + 4 = 3(y + 4)예요. x = 3y + 8을 대입하면 4y = 44, y = 11이에요.' },
  ];
  M.reg('g2u4a7', {
    unit: U, sec: 2, order: 1, page: 101, kind: 'quiz', title: 'Ⅳ단원 보스 퀴즈',
    scene: { icon: '★', tag: '마지막 관문', html: '두 조건을 식 두 개로 쓰고, 미지수 하나를 없애 답을 찾는 법까지 배웠어요. 이제 보스가 내는 문제를 풀어 봐요.', q: '한 번에 몇 문제나 맞힐 수 있을까?' },
    concept: '<ul><li>연립방정식의 해는 두 일차방정식의 <b>공통인 해</b>예요.</li><li><b>대입법</b>은 한 식을 다른 식에 넣어서, <b>가감법</b>은 변끼리 더하거나 빼서 한 미지수를 소거해요.</li><li>활용 문제: 미지수 정하기 → 연립방정식 세우기 → 풀기 → 확인하기</li></ul>',
    notes: { ask: ['대입법과 가감법 중 어떤 방법으로 풀었나요?', '답이 맞는지 어떻게 확인할 수 있나요?'], err: ['한 식에만 대입해 보고 해라고 판단함', '구해야 하는 것이 x인지 y인지 확인하지 않음'], min: 15 },
    mount(el) { el.append(M.quiz(QZ)); },
  });

  /* ================= 수업 도구용 자료 ================= */
  if (M.genBank) M.genBank[U] = [
    () => { const x = M.rand(2, 9), y = M.rand(1, 8), a = M.rand(2, 5); return { q: '일차방정식 ' + lin(a, 1, a * x + y) + '에서 x = ' + x + '일 때, y의 값은?', n: y }; },
    () => { const y = M.rand(2, 6), k = M.rand(2, 4), p = M.rand(1, 3), x = k * y; return { q: sys('x = ' + k + 'y', lin(p, 1, p * x + y)) + '의 해에서 y의 값은?', n: y }; },
    () => { const x = M.rand(5, 12), y = M.rand(1, 4); return { q: sys('x + y = ' + (x + y), 'x − y = ' + (x - y)) + '의 해에서 x의 값은?', n: x }; },
    () => { const x = M.rand(1, 6), y = M.rand(1, 6), a = M.rand(2, 4), b = M.rand(2, 5), c = a + M.rand(1, 3); return { q: sys(lin(a, b, a * x + b * y), lin(c, b, c * x + b * y)) + '의 해에서 x의 값은?', n: x }; },
    () => { const x = M.rand(1, 5), y = M.rand(1, 5), b = M.rand(2, 4), c = M.pick([2, 3]), d = M.pick([1, 5]); return { q: sys(lin(1, b, x + b * y), lin(c, -d, c * x - d * y)) + '의 해를 x = p, y = q라 할 때, p + q의 값은?', n: x + y }; },
    () => { const a = M.rand(2, 7), x = M.rand(2, 5), y = M.rand(1, 6); return { q: '일차방정식 ax − y = ' + mn(a * x - y) + '의 한 해가 x = ' + x + ', y = ' + y + '일 때, a의 값은?', n: a }; },
    () => { const x = M.rand(3, 9), y = M.rand(2, 8), n = x + y; return { q: '오리와 염소가 모두 ' + n + '마리 있고 다리는 모두 ' + (2 * x + 4 * y) + '개일 때, 염소는 몇 마리인가?', n: y }; },
    () => { const x = M.rand(2, 7), y = M.rand(2, 6), n = x + y; return { q: '500원짜리와 100원짜리 동전이 모두 ' + n + '개 있고 금액은 모두 ' + (500 * x + 100 * y) + '원일 때, 500원짜리 동전은 몇 개인가?', n: x }; },
  ];
  if (M.detectCases) M.detectCases.push(
    [U, '대입법으로 풀기: ' + sys('y = 2x − 3', '4x − y = 9'), ['4x − 2x − 3 = 9', '2x = 12', 'x = 6, y = 9'], 0, '빼는 식 전체를 괄호로 묶어야 해요. −(2x − 3) = −2x + 3이에요.', '4x − (2x − 3) = 9, 2x + 3 = 9이므로 x = 3, y = 3'],
    [U, '가감법으로 풀기: ' + sys('3x + 2y = 7 … ①', 'x − y = 4 … ②'), ['②의 양변에 2를 곱하면 2x − 2y = 4', '변끼리 더하면 5x = 11', 'x = ' + fr(11, 5)], 0, '우변의 4에도 2를 곱해야 해요.', '2x − 2y = 8이므로 5x = 15, x = 3, y = −1'],
    [U, '가감법으로 풀기: ' + sys('2x + 3y = 1', '2x − y = 5'), ['위 식에서 아래 식을 변끼리 빼면', '2y = −4', 'y = −2, x = ' + fr(3, 2)], 1, '3y − (−y) = 3y + y = 4y예요.', '4y = −4이므로 y = −1, x = 2'],
    [U, '음료수 2캔과 도넛 1개는 3700원, 음료수 1캔과 도넛 1개는 2500원일 때 한 개의 값 구하기', ['음료수를 x원, 도넛을 y원이라 하면 2x + y = 3700, x + y = 2500', '변끼리 빼면 x = 1200', 'y = 2500 − 1200 = 1300'], -1, '식을 바르게 세우고 도넛의 값을 소거했어요. 모두 맞아요.', '음료수 1200원, 도넛 1300원']);
  if (M.raidBank) M.raidBank.push(
    [U, 'x + y = 6, x − y = 2의 공통인 해는?', ['x = 4, y = 2', 'x = 2, y = 4', 'x = 5, y = 1', 'x = 3, y = 3'], 0],
    [U, sys('y = x + 1', '2x + y = 10') + '의 해는?', ['x = 3, y = 4', 'x = 4, y = 5', 'x = 4, y = 2', 'x = 3, y = 2'], 0],
    [U, sys('5x + 2y = 9', '3x − 2y = −1') + '에서 y를 소거하려면?', ['두 식을 변끼리 더한다', '두 식을 변끼리 뺀다', '위 식의 양변에 2를 곱한다', '아래 식의 양변에 2를 곱한다'], 0],
    [U, '두발자전거와 세발자전거가 모두 7대, 바퀴는 모두 17개예요. 세발자전거는 몇 대일까요?', ['3대', '4대', '2대', '5대'], 0]);
  if (M.gradeTasks) M.gradeTasks.push({ u: U, q: '어른과 청소년을 합하여 9명이 전시회에 갔다. 어른의 입장료는 6000원, 청소년의 입장료는 4000원이고 모두 42000원을 냈을 때, 어른과 청소년은 각각 몇 명인지 연립방정식을 세워 구하시오.', a: ['어른을 x명, 청소년을 y명이라 하면', sys('x + y = 9 … ①', '6000x + 4000y = 42000 … ②'), '②의 양변을 2000으로 나누면 3x + 2y = 42', '① × 2를 빼면 x = 24', '답: 어른 24명'],
    c: [['미지수를 정하고 연립방정식을 바르게 세웠다', 2, 1, '사람 수와 금액에 대한 식이 모두 맞아요.'], ['연립방정식을 바르게 풀었다', 2, 0, '우변의 42000도 2000으로 나누면 21이에요. 3x + 2y = 21에서 2x + 2y = 18을 빼면 x = 3, y = 6이지요.'], ['구한 값이 문제의 뜻에 맞는지 확인하고 두 사람 수를 모두 답했다', 1, 0, '모두 9명인데 어른이 24명일 수는 없어요. 청소년의 수도 답해야 해요.']] });
})();
