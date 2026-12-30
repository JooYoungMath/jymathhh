/* Ⅲ. 이차방정식 — 생활 속 장면에서 발견하는 활동 */
(function () {
  const { h, s, r, fr } = M;
  const U = 'u3';
  const N = (v) => M.num(v, 2);
  /* 입체감용 그라디언트 (공용 defs에 한 번만 만들어 둠) */
  const G3 = (id, inner) => { const d = M.d3.ensure(); if (!d.querySelector('#' + id)) d.insertAdjacentHTML('beforeend', inner); return 'url(#' + id + ')'; };
  const stp = (stops) => stops.map(([o, c, a = 1]) => '<stop offset="' + o + '" stop-color="' + c + '" stop-opacity="' + a + '"/>').join('');
  const lg = (id, stops, x2 = 0, y2 = 1) => G3(id, '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + stp(stops) + '</linearGradient>');
  const rg = (id, stops, cx = .5, cy = .5, rr = .5) => G3(id, '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + rr + '">' + stp(stops) + '</radialGradient>');
  const SHD = () => rg('u3-shd', [[0, '#0d1e35', .85], [.6, '#0d1e35', .35], [1, '#0d1e35', 0]]);
  const WBALL = () => { M.d3.ensure(); return 'url(#jm-ball-w)'; };
  const A0 = M.art, FL = { opacity: 1 }, INK = '#112135';
  const HT = (x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 18, 'font-weight': 800, fill: o.c || INK, stroke: '#fff', 'stroke-width': o.w || 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', text: t });
  /* 친구 세우기: p.mood(자세, 표정)은 계속, p.glad()는 잠깐 기뻐하고 돌아온다 */
  const stand = (svg, name, x, y, hh, o = {}) => {
    const p = A0.PEOPLE[name]({ h: hh, ...o }), g = s('g', { transform: `translate(${x},${y})`, 'pointer-events': 'none' }, p); svg.append(g);
    let base = [o.pose || 'stand', o.face || 'smile'], t = 0;
    p.box = g; p.at = (a, b) => g.setAttribute('transform', `translate(${a},${b})`);
    p.mood = (ps, fc) => { if (base[0] === ps && base[1] === fc && !p.busy) return; clearTimeout(t); p.busy = false; base = [ps, fc]; p.pose(ps); p.face(fc); };
    p.act = (ps, fc, ms = 1500) => { clearTimeout(t); p.busy = true; p.pose(ps); p.face(fc); t = setTimeout(() => { p.busy = false; p.pose(base[0]); p.face(base[1]); }, ms); };
    p.glad = (ms = 1600) => { p.act('cheer', 'happy', ms); if (!A0.quiet() && p.animate) p.animate([{ translate: '0 0' }, { translate: `0 ${-hh * .12}px`, easing: 'ease-in' }, { translate: '0 0' }], { duration: 420, iterations: 2, easing: 'ease-out' }); };
    return p;
  };
  /* 공: 빛나는 가죽 공에 바늘땀 */
  const BALL = (r0) => s('g', null, s('circle', { r: r0, fill: M.d3.ball('#fdfdfd'), stroke: '#8fa1b2', 'stroke-width': 1, filter: 'url(#jm-sh)', 'data-d3': 1 }), s('path', { d: `M${-r0 * .86},${-r0 * .5} Q0,${r0 * .1} ${r0 * .86},${-r0 * .5} M${-r0 * .86},${r0 * .5} Q0,${-r0 * .1} ${r0 * .86},${r0 * .5}`, fill: 'none', stroke: '#e5484d', 'stroke-width': r0 * .16, 'stroke-dasharray': `${r0 * .3} ${r0 * .13}` }));

  M.addCss('u3', `
    .u3-flow { animation: u3flow 1.1s linear infinite; } @keyframes u3flow { to { stroke-dashoffset: -28; } } body.lite .u3-flow { animation: none; } @media (prefers-reduced-motion: reduce) { .u3-flow { animation: none; } }
    .u3-read { font-size: 1.3rem; font-weight: 700; line-height: 1.6; }
    .u3-read .v { font-size: 1.6rem; }
    .u3-eqbox { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 10px 16px; font-size: 1.45rem; font-weight: 800; }
    .u3-eqbox small { display: block; font-size: .95rem; font-weight: 600; color: var(--sub); }
    .u3-chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .u3-chip { display: inline-block; padding: 4px 12px; border-radius: 999px; font-weight: 800; font-size: 1rem; background: #fff; border: 2px solid var(--line); }
    .u3-chip.t { border-color: #12a36d; background: #e5f6ec; color: #0b7a50; }
    .u3-chip.f { color: #7990a3; }
    .u3-lines { display: flex; flex-direction: column; gap: 8px; }
    .u3-line { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 8px 14px; font-size: 1.35rem; font-weight: 700; animation: fadein .35s; }
    .u3-line small { display: block; font-size: .95rem; font-weight: 600; color: var(--sub); }
    .u3-x { text-decoration: line-through; color: #e5484d; }
    .u3-case { font-size: 1.35rem; font-weight: 800; padding: 10px 16px; border-radius: 14px; }
    .u3-case.two { background: #e5f6ec; color: #0b7a50; }
    .u3-case.one { background: #eaf6fe; color: #0e6aaa; }
    .u3-case.zero { background: #fdebe7; color: #b8321f; }
    .u3-sit { font-size: 1.45rem; font-weight: 800; line-height: 1.45; }
    .u3-sit small { display: block; margin-top: 8px; font-size: 1.25rem; font-weight: 700; color: var(--sub); }
  `);

  /* 공통: 접어 두었다가 한 줄씩 보여 주는 풀이 */
  function lineReveal(lines, btnLabel = '식으로 확인하기') {
    let k = 0;
    const box = h('div', { class: 'u3-lines' });
    const btn = M.btn(btnLabel, () => { if (k < lines.length) { k++; draw(); } }, 'primary');
    const all = M.btn('끝까지', () => { k = lines.length; draw(); }, 'sm');
    function draw() {
      M.clear(box);
      lines.slice(0, k).forEach((l) => box.append(h('div', { class: 'u3-line' }, h('div', { html: l.html }), l.note ? h('small', { html: l.note }) : null)));
      btn.textContent = k === 0 ? btnLabel : '다음 줄 ▶';
      btn.disabled = k >= lines.length; all.disabled = k >= lines.length;
    }
    draw();
    return { el: h('div', { class: 'col', style: { gap: '10px', minWidth: '0' } }, box, h('div', { class: 'ctrls' }, btn, all)), reset: () => { k = 0; draw(); } };
  }

  /* ======================================================
     1. 공 던지기: 15 m 높이를 몇 번 지날까?  (이차방정식과 해)
     ====================================================== */
  M.reg('u3a1', {
    unit: U, sec: 0, page: 82, kind: 'op', title: '공은 창문 높이를 몇 번 지날까?',
    scene: {
      icon: '⚾', tag: '운동장 공 던지기',
      html: '운동장에서 공을 위로 힘껏 던지면 t초 뒤 공의 높이는 <b>h = 20t − 5t²</b> (m)이 돼요. 친구가 15 m 높이의 창문 앞에서 공을 받으려고 기다리고 있어요.',
      q: '공이 창문 높이 15 m를 지나는 순간은 언제이고, 몇 번일까?',
    },
    concept: `<p>“높이가 15 m가 되는 순간”은 식 <b>20t − 5t² = 15</b>를 참이 되게 하는 t예요. 이 식을 정리하면 <b>5t² − 20t + 15 = 0</b>, 즉 (t에 대한 이차식) = 0 꼴이 돼요.</p>
      <ul><li>(x에 대한 이차식) = 0 꼴로 나타낼 수 있는 방정식을 <b>x에 대한 이차방정식</b>이라고 해요. 일반형: ax² + bx + c = 0 (a ≠ 0)</li>
      <li>이차방정식을 참이 되게 하는 값을 <b>해</b> 또는 <b>근</b>이라 하고, 해를 모두 구하는 것을 <b>이차방정식을 푼다</b>고 해요.</li>
      <li>값을 하나씩 대입해서 참·거짓을 확인하면 해를 찾을 수 있어요. 공이 올라가며 한 번, 내려오며 한 번 지나가서 해가 2개였던 거예요.</li></ul>`,
    mount(el) {
      const TG = [
        { v: 15, label: '창문 15 m', roots: [1, 3] },
        { v: 0, label: '땅 0 m', roots: [0, 4] },
        { v: 18.75, label: '나뭇가지 18.75 m', roots: [1.5, 2.5] },
      ];
      let T = TG[0], found = new Set(), visited = new Map(), tid = null;
      const hf = (t) => 20 * t - 5 * t * t;
      const W = 720, H = 408, Yh = (v) => 350 - v * 12.4, Xt = (t) => 250 + t * 110;
      const svg = M.svg(W, H);
      /* 왼쪽은 운동장 장면, 오른쪽은 깨끗한 그래프 종이 (한 번만) */
      svg.append(A0.scene('school', { w: 206, h: H, ground: 352, seed: 7, clouds: 1, trees: 1 }), s('rect', { x: 206, y: 0, width: W - 206, height: H, fill: M.d3.face('#f6fafd'), ...FL }), s('path', { d: `M206,0 V${H}`, stroke: '#fff', 'stroke-width': 3 }), s('rect', { x: 206, y: 0, width: 12, height: H, fill: lg('u3-crease', [[0, '#0d1e35', .16], [1, '#0d1e35', 0]], 1, 0), ...FL }));
      /* 나뭇가지: 건물 뒤 나무에서 뻗는다 */
      const by = Yh(18.75);
      svg.append(s('g', null, s('path', { d: `M4,352 Q16,200 10,${by - 6} L22,${by - 6} Q26,200 26,352 Z`, fill: M.d3.cyl('#8d6240'), ...FL }), s('path', { d: `M14,${by + 16} Q70,${by + 6} 128,${by + 1}`, fill: 'none', stroke: '#8d6240', 'stroke-width': 7, 'stroke-linecap': 'round' })));
      [[4, by - 40, 34], [40, by - 52, 32], [74, by - 34, 24], [104, by - 12, 14], [122, by - 5, 10]].forEach(([x, y, q], i) => svg.append(s('circle', { cx: x, cy: y, r: q, fill: M.d3.ball(i % 2 ? '#5fb158' : '#52a34f'), 'data-d3': 1 })));
      /* 벽돌 건물: 15 m 높이에 창문 한 줄이 딱 맞는다 */
      const BT = Yh(17.6);
      svg.append(M.d3.shadow(66, 354, 62, 8, .34), s('path', { d: `M86,${BT} l14,-8 V346 L86,352 Z`, fill: '#a35f48', ...FL }), s('rect', { x: 14, y: BT, width: 72, height: 352 - BT, fill: A0.mat.brick('#dc9276'), filter: 'url(#jm-sh)' }), s('path', { d: `M8,${BT} l14,-8 h84 l-14,8 Z`, fill: '#fbfdff', ...FL }), s('rect', { x: 8, y: BT, width: 84, height: 8, rx: 2, fill: M.d3.face('#dfe9f1'), ...FL }));
      const wins = [];
      [3, 7, 11, 15].forEach((v) => { const cy = Yh(v), w = s('g'); w.append(s('rect', { x: 27, y: cy - 21, width: 46, height: 38, rx: 3, fill: M.d3.face('#ffffff'), filter: 'url(#jm-sh)' }), s('rect', { x: 31, y: cy - 17, width: 38, height: 30, fill: v === 15 ? '#4d7796' : A0.mat.glass('#7cc3ea'), ...FL })); if (v !== 15) w.append(s('path', { d: `M50,${cy - 17} v30 M31,${cy - 2} h38`, stroke: '#fff', 'stroke-width': 2.6 })); svg.append(w); wins.push(w); });
      /* 15 m 창문에서 기다리는 친구 */
      const wy = Yh(15); svg.append(s('clipPath', { id: 'u3-wclip' }, s('rect', { x: 31, y: wy - 17, width: 38, height: 30 })), s('g', { 'clip-path': 'url(#u3-wclip)' }));
      const mate = stand(svg.lastChild, 'seoa', 50, wy + 46, 62, { look: .8, shadow: false, face: 'smile' }); svg.append(s('rect', { x: 24, y: wy + 14, width: 52, height: 6, rx: 2, fill: M.d3.face('#ffffff'), filter: 'url(#jm-sh)' }));
      /* 공을 던지고 받는 친구: 두 손 높이가 0 m */
      const kid = stand(svg, 'minjun', 150, 388, 98, { pose: 'hold', look: 0 });
      /* 그래프 축 */
      const ax = s('g');
      
      for (let t = 0; t <= 4; t++) ax.append(s('line', { x1: Xt(t), y1: Yh(0), x2: Xt(t), y2: Yh(25), class: 'gl gl5' }), HT(Xt(t), Yh(0) + 27, t + '초', { sz: 20, c: '#16304e' }));
      for (let v = 5; v <= 25; v += 5) ax.append(s('line', { x1: Xt(0), y1: Yh(v), x2: Xt(4), y2: Yh(v), class: 'gl gl5' }), HT(Xt(0) - 8, Yh(v) + 6, v + ' m', { sz: 19, a: 'end', c: '#16304e', w: 5 }));
      ax.append(M.axis(Xt(0), Yh(0), Xt(4.15) + 8, Yh(0)), M.axis(Xt(0), Yh(0), Xt(0), Yh(25) - 12));
      ax.append(s('text', { x: Xt(4.1), y: Yh(0) - 8, class: 'axl', text: 't' }), s('text', { x: Xt(0) + 8, y: Yh(25) + 4, class: 'axl', text: 'h' }));
      ax.append(s('path', { d: (() => { let d = ''; for (let i = 0; i <= 80; i++) { const t = i / 20; d += (i ? 'L' : 'M') + Xt(t) + ',' + Yh(hf(t)); } return d; })(), fill: 'none', stroke: '#7fa3bf', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': '9 9' }));
      svg.append(ax);
      const dyn = s('g'); svg.append(dyn, s('g', { 'pointer-events': 'none' }, ...ax.querySelectorAll('text')));
      /* 공과 그래프 위의 점은 한 번 만들어 부드럽게 옮긴다 */
      const shB = s('ellipse', { cx: 156, cy: 389, rx: 16, ry: 5, fill: SHD(), opacity: .8 }), ghosts = [.18, .32].map((o) => s('circle', { cx: 150, r: 9, fill: '#fff', opacity: o, 'data-flat': '1' })), dot = s('circle', { r: 8, fill: M.d3.ball('#2f6fed'), stroke: '#fff', 'stroke-width': 2.4 }), ball = BALL(12), ring = s('circle', { r: 19, fill: 'none', stroke: '#12a36d', 'stroke-width': 4, opacity: 0 });
      svg.insertBefore(shB, kid.box); svg.append(...ghosts, dot, s('g', null, ring, ball)); const ballG = svg.lastChild; let bt = 0, stopB = null, doneW = false;
      const setBall = (q) => { bt = q; const v = Math.max(0, hf(q)); ballG.setAttribute('transform', `translate(150,${Yh(v) - 1})`); ball.setAttribute('transform', `rotate(${q * 260})`); dot.setAttribute('cx', Xt(q)); dot.setAttribute('cy', Yh(hf(q))); const sr = Math.max(6, 17 - v * .5); shB.setAttribute('rx', sr); shB.setAttribute('ry', sr * .3); shB.setAttribute('opacity', Math.max(.2, .85 - v * .03)); [.34, .17].forEach((d, i) => { const w = q - d; ghosts[i].setAttribute('cy', Yh(Math.max(0, hf(Math.max(0, w)))) - 1); ghosts[i].style.display = w > 0 && q < 4 && Math.abs(10 * q - 20) > 3 ? '' : 'none'; }); };
      const moveBall = (t, ms) => { if (stopB) stopB(); const f = bt; if (!svg.isConnected || Math.abs(t - f) > .6 || f === t) { stopB = null; setBall(t); return; } stopB = A0.tween(ms, (q) => setBall(f + (t - f) * q), (q) => q); };

      const eqBox = h('div', { class: 'u3-eqbox' });
      const read = h('div', { class: 'u3-read' });
      const chips = h('div', { class: 'u3-chips' });
      const done = h('div');
      const sl = M.slider({ label: 't =', min: 0, max: 4, step: 0.25, value: 0, fmt: (v) => N(v) + '초', onInput: () => { stop(); upd(); } });
      const playB = M.btn('▶ 공 던지기', () => (tid ? stop() : play()), 'primary');
      function play() { if (sl.get() >= 4) { sl.set(0); setBall(0); } playB.textContent = '❚❚ 멈춤'; tid = setInterval(() => { const n = Math.min(4, sl.get() + 0.25); sl.set(n); upd(); if (n >= 4) { stop(); kid.act('hold', 'happy', 1200); } }, 380); }
      function stop() { clearInterval(tid); tid = null; playB.textContent = '▶ 공 던지기'; }

      function upd() {
        const t = sl.get(), v = hf(t), ok = Math.abs(v - T.v) < 1e-9;
        visited.set(t, ok);
        if (ok && !found.has(t)) { found.add(t); M.cheer(`${N(t)}초! ${T.label.split(' ')[0]} 높이`); if (T.v === 15) mate.act('wave', 'happy', 1300); }
        if (t === 0 || t === 4) kid.mood('hold', t ? 'happy' : 'smile'); else kid.mood('cheer', v > 12 ? 'wow' : 'smile');
        moveBall(t, tid ? 380 : 160); ring.setAttribute('opacity', ok ? 1 : 0);
        if (found.size === T.roots.length) { if (!doneW) { doneW = true; setTimeout(() => { if (!svg.isConnected) return; T.roots.forEach((q) => A0.win(svg, Xt(q), Yh(T.v), { r: 60 })); kid.glad(1700); if (T.v === 15) mate.act('wave', 'happy', 1900); }, 400); } } else doneW = false;
        M.clear(dyn);
        M.clear(dyn);
        const ty = Yh(T.v);
        dyn.append(s('line', { x1: 0, y1: ty, x2: Xt(4.1), y2: ty, stroke: '#e4631b', 'stroke-width': 4, 'stroke-dasharray': '13 8' }));
        dyn.append(HT(Xt(4.1), ty - 10, T.label, { a: 'end', sz: 19, c: '#b9551a' }));
        let d = ''; for (let i = 0; i <= 60; i++) { const tt = t * i / 60; d += (i ? 'L' : 'M') + Xt(tt) + ',' + Yh(hf(tt)); }
        dyn.append(M.gline('path', { d, stroke: '#0b63c4', 'stroke-width': 5.5 }));
        found.forEach((ft) => dyn.append(s('circle', { cx: Xt(ft), cy: Yh(hf(ft)), r: 11, fill: M.d3.ball('#12a36d'), stroke: '#fff', 'stroke-width': 3 }), HT(Xt(ft) + (T.v === 15 ? (ft < 2 ? 26 : -26) : 0), Yh(hf(ft)) + (T.v ? 34 : -18), `t = ${N(ft)}`, { sz: 18, c: '#0b7a50' })));
        eqBox.innerHTML = `<small>“높이가 ${N(T.v)} m” 를 식으로 쓰면</small>20t − 5t² = ${N(T.v)}<br>→ 5t² − 20t${T.v ? ' + ' + N(T.v) : ''} = 0`;
        read.innerHTML = `t = ${N(t)}초일 때 높이<br>20 × ${N(t)} − 5 × ${N(t)}² = <span class="v ${ok ? 'good' : ''}">${N(v)} m</span><br>` +
          (ok ? '<span class="tag g">목표 높이와 같아요 → 참! 이 t는 해</span>' : `<span class="tag">${v > T.v ? '목표보다 높아요' : '목표보다 낮아요'}</span> → 거짓`);
        M.clear(chips).append(h('b', null, '넣어 본 t: '), ...[...visited.keys()].sort((a, b) => a - b).map((x) => h('span', { class: 'u3-chip ' + (visited.get(x) ? 't' : 'f') }, N(x) + (visited.get(x) ? ' 참' : ''))));
        M.clear(done);
        if (found.size === T.roots.length) done.append(M.info(`<b>${T.label.split(' ')[0]} 높이를 지나는 순간은 ${T.roots.map((x) => N(x) + '초').join('와 ')}, 두 번!</b><br>${T.v === 0 ? '0초는 던지는 순간, 4초는 땅에 떨어지는 순간이에요.' : '올라가면서 한 번, 내려오면서 한 번 지나가요.'} 그래서 이 방정식을 참이 되게 하는 t(해)가 2개예요.`));
        else done.append(h('div', { class: 'muted' }, `참이 되는 t를 ${found.size}개 찾았어요. 더 있을까요?`));
      }
      el.append(
        h('div', { class: 'ctrls' }, h('b', null, '기다리는 곳'), M.seg(TG.map((x) => ({ label: x.label, value: x })), T, (v) => { T = v; found = new Set(); visited = new Map(); stop(); sl.set(0); upd(); })),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 460px', maxWidth: '720px' } }, svg),
          h('div', { class: 'col' }, eqBox, h('div', { class: 'ctrls' }, playB), sl.el, read, chips, done)));
      upd();
      setBall(0); return () => { clearInterval(tid); if (stopB) stopB(); };
    },
  });

  /* ======================================================
     2. 직렬 전구: 곱해서 0이면 둘 중 하나는 0
     ====================================================== */
  M.reg('u3a2', {
    unit: U, sec: 1, page: 85, kind: 'op', title: '하나만 꺼져도 불이 꺼지는 전구',
    scene: {
      icon: '💡', tag: '트리 장식 전구',
      html: '트리 전구 줄은 두 조절기 A, B가 <b>한 줄로(직렬) 이어져</b> 있어서, 전구에 가는 신호가 <b>(A의 값) × (B의 값)</b>이에요. 두 조절기의 값은 손잡이 x에 따라 달라져요.',
      q: '손잡이 x를 어디에 두면 전구가 꺼질까? 몇 군데일까?',
    },
    concept: `<p class="eq">AB = 0 이면 A = 0 또는 B = 0</p>
      <ul><li>전구 신호가 0이 되는 곳은 조절기 A가 0이거나 B가 0인 곳뿐이었어요.</li>
      <li>그래서 이차방정식의 좌변을 <b>인수분해</b>하면 일차방정식 두 개로 쪼개서 풀 수 있어요. 예: x² − 5x + 6 = 0 → (x − 2)(x − 3) = 0 → x = 2 또는 x = 3</li>
      <li>두 인수가 같아서 해가 하나로 겹치면 그 해를 <b>중근</b>이라고 해요. 예: (x − 3)² = 0 → x = 3</li>
      <li>x² + 4x = 0 의 양변을 x로 나누면 x = 0 인 해를 잃어버려요. 묶어서 x(x + 4) = 0 으로 풀어요.</li></ul>`,
    mount(el) {
      const E = [
        { t: 'x² − 5x + 6', A: [1, -2], B: [1, -3] },
        { t: 'x² + 4x', A: [1, 0], B: [1, 4] },
        { t: 'x² − x − 12', A: [1, -4], B: [1, 3] },
        { t: 'x² − 6x + 9', A: [1, -3], B: [1, -3] },
        { t: '2x² + x − 3', A: [2, 3], B: [1, -1] },
      ];
      const lin = ([p, q]) => (p === 1 ? 'x' : p + 'x') + (q === 0 ? '' : q > 0 ? ' + ' + q : ' − ' + -q);
      const val = ([p, q], x) => p * x + q;
      let e = E[0], found = new Set();
      const rootsOf = (e) => [...new Set([-e.A[1] / e.A[0], -e.B[1] / e.B[0]])].sort((a, b) => a - b);
      const W = 850, H = 356;
      const svg = M.svg(W, H);
      /* 거실 벽과 마루, 트리 (한 번만) */
      svg.append(A0.scene('room', { w: W, h: H, ground: 290, window: false, wall: '#dfecf6' }));
      const lamps = [], tr = s('g', { transform: 'translate(752,334) scale(2.35)' }); tr.append(A0.tree(0, 0, 1, { kind: 'pine', still: true })); svg.append(tr);
      [[-14, -36], [10, -32], [-3, -46], [-20, -29], [19, -38], [-9, -62], [9, -58], [1, -74], [-2, -30], [5, -88]].forEach(([x, y], i) => { const c = A0.hues[i % 6], g = s('g', { transform: `translate(${752 + x * 2.35},${334 + y * 2.35})` }), gl = s('circle', { r: 19, fill: rg('u3-tg' + (i % 6), [[0, c, .85], [1, c, 0]]), 'data-d3': 1, class: 'ja-glow' }), b = s('circle', { r: 6.5, fill: M.d3.ball(c), 'data-d3': 1 }); g.append(gl, b); svg.append(g); lamps.push({ gl, b, c }); });
      const star = s('path', { d: 'M0,-15 L4.4,-5 L15,-4.6 L6.8,2.4 L9.4,13 L0,7 L-9.4,13 L-6.8,2.4 L-15,-4.6 L-4.4,-5 Z', transform: 'translate(752,82)', fill: M.d3.face('#ffd43b'), filter: 'url(#jm-sh)' }); svg.append(star);
      const kid = stand(svg, 'jiu', 626, 342, 158, { look: .5 });
      const wire = 'M90,80 H550 V270 H90 Z', wp = (o) => s('path', { d: wire, fill: 'none', 'stroke-linejoin': 'round', ...o });
      const cur = wp({ stroke: '#ffe27a', 'stroke-width': 4, 'stroke-dasharray': '7 21', 'stroke-linecap': 'round', class: 'u3-flow' });
      svg.append(wp({ stroke: '#122a49', 'stroke-opacity': .2, 'stroke-width': 11, transform: 'translate(4,7)' }), wp({ stroke: '#2c4157', 'stroke-width': 10 }), wp({ stroke: '#5d7f9c', 'stroke-width': 6 }), wp({ stroke: '#cfe3f3', 'stroke-width': 1.8, transform: 'translate(-1.6,-2)' }), cur);
      svg.append(s('rect', { x: 82, y: 122, width: 24, height: 14, rx: 3, fill: A0.mat.metal('#a7b6c3', 'h'), opacity: 1 }),
        M.d3.box(62, 138, 56, 82, 12, '#33485f'),
        s('rect', { x: 62, y: 138, width: 56, height: 18, fill: M.d3.face('#d9974a'), opacity: 1 }), s('rect', { x: 66, y: 142, width: 7, height: 74, rx: 3, fill: '#fff', opacity: .2 }),
        s('text', { x: 90, y: 194, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#ffe3a8', text: '전원' }));
      const box = (cx, name) => {
        const g = s('g');
        g.append(s('rect', { x: cx - 86, y: 38, width: 172, height: 88, rx: 15, fill: '#5d7f9c', filter: 'url(#jm-sh-lg)' }),
          s('rect', { x: cx - 86, y: 34, width: 172, height: 86, rx: 15, fill: lg('u3-panel', [[0, '#ffffff'], [.5, '#f1f7fc'], [1, '#d3e4f1']]), stroke: '#fff', 'stroke-width': 2, ...FL }));
        [[-76, 44], [-76, 110], [76, 110]].forEach(([x, y]) => g.append(s('circle', { cx: cx + x, cy: y, r: 3.4, fill: M.d3.ball('#9fb2c2'), 'data-d3': 1 }), s('path', { d: `M${cx + x - 2},${y - 1.4} l4,2.8`, stroke: '#51677b', 'stroke-width': 1.2 })));
        const led = s('circle', { cx: cx + 64, cy: 54, r: 7.5, fill: M.d3.ball('#2fbf71'), stroke: '#51677b', 'stroke-width': 1.5, 'data-flat': '1' });
        g.append(led);
        g.append(s('text', { x: cx, y: 64, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#587186', text: '조절기 ' + name }));
        const f = s('text', { x: cx, y: 88, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#112135' });
        const v = s('text', { x: cx, y: 115, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#2f6fed' });
        g.append(f, v); svg.append(g);
        return { f, v, g, led };
      };
      const bA = box(240, 'A'), bB = box(420, 'B');
      const B_ON = rg('u3-bon', [[0, '#fffbe2'], [.45, '#ffe27a'], [1, '#eaa823']], .42, .38, .62), B_OFF = rg('u3-boff', [[0, '#dae3e9'], [.55, '#929da7'], [1, '#5a656e']], .42, .38, .62);
      const glow = s('circle', { cx: 320, cy: 246, r: 104, fill: rg('u3-glow', [[0, '#fff3a8', 1], [.4, '#ffd65a', .55], [1, '#ffd65a', 0]]), opacity: 0, 'data-d3': 1 });
      const bulb = s('path', { d: 'M304,286 Q303,274 292,264 A38,38 0 1 1 348,264 Q337,274 336,286 Z', fill: B_ON, stroke: '#fff', 'stroke-opacity': .8, 'stroke-width': 2, filter: 'url(#jm-sh)' });
      const fil = s('path', { d: 'M312,286 L311,258 l4,-7 l5,7 l5,-7 l4,7 L328,286', fill: 'none', stroke: '#ff8a1e', 'stroke-width': 3, 'stroke-linejoin': 'round' });
      const bulbT = HT(398, 252, '', { sz: 23 });
      const sock = s('g');
      sock.append(s('rect', { x: 302, y: 284, width: 36, height: 24, rx: 5, fill: A0.mat.metal('#a7b6c3', 'h'), opacity: 1 }));
      [290, 296, 302].forEach((yy) => sock.append(s('line', { x1: 303, y1: yy, x2: 337, y2: yy - 2, stroke: '#4d6579', 'stroke-width': 1.6 })));
      sock.append(s('rect', { x: 312, y: 307, width: 16, height: 6, rx: 3, fill: '#33485f', opacity: 1 }));
      let wasOff = null, allW = false;
      svg.append(glow, sock, bulb, fil, s('ellipse', { cx: 307, cy: 236, rx: 9, ry: 14, fill: '#ffffff', opacity: .6, transform: 'rotate(-28 307 236)' }), bulbT);

      const read = h('div', { class: 'u3-read' });
      const chips = h('div', { class: 'u3-chips' });
      const solWrap = h('div');
      const sl = M.slider({ label: '손잡이 x', min: -6, max: 6, step: 0.5, value: 0, fmt: (v) => M.minus(v), onInput: upd });
      function solution() {
        const rs = rootsOf(e);
        const lines = [
          { html: `${e.t} = 0`, note: '“전구가 꺼진다” = 신호가 0' },
          { html: `(${lin(e.A)})(${lin(e.B)}) = 0`, note: '조절기 두 개의 곱으로 나타내기 (인수분해)' },
          { html: `${lin(e.A)} = 0 &nbsp;또는&nbsp; ${lin(e.B)} = 0`, note: '곱이 0이면 둘 중 하나는 0' },
          { html: `<span class="good">${rs.length === 1 ? 'x = ' + M.minus(rs[0]) + ' (중근)' : rs.map((x) => 'x = ' + M.minus(x)).join(' 또는 ')}</span>`, note: rs.length === 1 ? '두 조절기가 같은 곳에서 0이 돼서 꺼지는 곳이 한 군데뿐' : '꺼지는 곳이 두 군데' },
        ];
        M.clear(solWrap).append(lineReveal(lines, '식으로 풀어 보기').el);
      }
      function upd() {
        const x = sl.get(), a = val(e.A, x), b = val(e.B, x), p = a * b, off = Math.abs(p) < 1e-9;
        const xs = x < 0 ? `(${M.minus(x)})` : M.minus(x);
        bA.f.textContent = lin(e.A); bB.f.textContent = lin(e.B);
        bA.v.textContent = '= ' + M.num(a); bB.v.textContent = '= ' + M.num(b);
        bA.v.setAttribute('fill', Math.abs(a) < 1e-9 ? '#e5484d' : '#2f6fed'); bB.v.setAttribute('fill', Math.abs(b) < 1e-9 ? '#e5484d' : '#2f6fed');
        bulb.setAttribute('fill', off ? B_OFF : B_ON);
        fil.setAttribute('stroke', off ? '#47535d' : '#ff8a1e');
        bA.led.setAttribute('fill', M.d3.ball(Math.abs(a) < 1e-9 ? '#e5484d' : '#2fbf71'));
        bB.led.setAttribute('fill', M.d3.ball(Math.abs(b) < 1e-9 ? '#e5484d' : '#2fbf71'));
        glow.setAttribute('opacity', off ? 0 : Math.min(0.85, 0.25 + Math.abs(p) / 20));
        if (wasOff !== off) { wasOff = off; cur.style.display = off ? 'none' : ''; lamps.forEach((l) => { l.gl.style.display = off ? 'none' : ''; l.b.setAttribute('fill', M.d3.ball(off ? '#8d9aa6' : l.c)); }); star.setAttribute('fill', M.d3.face(off ? '#a9b3bb' : '#ffd43b')); kid.mood('stand', off ? 'wow' : 'smile'); if (off) A0.burst(svg, 320, 240, { kind: 'dust', n: 7, spread: 50 }); }
        bulbT.textContent = off ? '꺼짐!' : '켜짐';
        if (off && !found.has(x)) { found.add(x); M.cheer(`x = ${M.minus(x)} 에서 꺼졌어요`, 'info'); }
        read.innerHTML = `전구 신호 = A × B = (${lin(e.A)})(${lin(e.B)})<br>x = ${M.minus(x)} 일 때: ${M.num(a)} × ${M.num(b)} = <span class="v ${off ? 'badc' : ''}">${M.num(p)}</span>`;
        const rs = rootsOf(e);
        M.clear(chips).append(h('b', null, '꺼지는 곳: '), ...[...found].sort((p, q) => p - q).map((v) => h('span', { class: 'u3-chip t' }, 'x = ' + M.minus(v))));
        if (found.size !== rs.length) allW = false; else if (!allW) { allW = true; setTimeout(() => { if (!svg.isConnected || !allW) return; kid.glad(1700); A0.win(svg, 320, 240, { r: 120 }); }, 250); }
        if (found.size === rs.length) chips.append(h('span', { class: 'tag g' }, rs.length === 1 ? '꺼지는 곳은 한 군데뿐!' : '다 찾았어요! 어느 조절기가 0이었나요?'));
        else chips.append(h('span', { class: 'muted' }, ' 더 찾아보세요'));
      }
      el.append(
        h('div', { class: 'ctrls' }, h('b', null, '전구 신호'), M.seg(E.map((x) => ({ label: x.t, value: x })), e, (v) => { e = v; found = new Set(); sl.set(0); solution(); upd(); })),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 460px', maxWidth: '680px' } }, svg),
          h('div', { class: 'col' }, sl.el, read, chips, solWrap)));
      solution(); upd();
    },
  });

  /* ======================================================
     3. 액자 테두리 폭 정하기 (인수분해 풀이 + 해의 검토)
     ====================================================== */
  M.reg('u3a3', {
    unit: U, sec: 1, page: 89, kind: 'op', title: '사진 액자, 테두리 폭은 몇 cm?',
    scene: {
      icon: '🖼', tag: '사진관 액자 맞추기',
      html: '가로 6 cm, 세로 4 cm인 사진을 액자에 넣으려고 해요. 액자 테두리는 사방으로 <b>같은 폭 x cm</b>이고, 진열장 자리에 맞추려면 액자 <b>전체 넓이</b>가 정해져 있어요.',
      q: '전체 넓이를 맞추려면 테두리 폭을 몇 cm로 해야 할까? 식으로 풀면 어떤 답이 나올까?',
    },
    concept: `<ul><li>장면을 식으로: 전체 가로 (6 + 2x), 세로 (4 + 2x) → <b>(6 + 2x)(4 + 2x) = 전체 넓이</b></li>
      <li>전개해서 (이차식) = 0 꼴로 정리 → 인수분해 → AB = 0 이용</li>
      <li>이차방정식으로 문제를 풀 때는 구한 해가 <b>문제의 뜻에 맞는지 확인</b>해야 해요. 테두리 폭, 길이, 사람 수, 시간처럼 음수가 될 수 없는 값이면 음수 해는 버려요.</li></ul>
      <p>순서: 미지수 정하기 → 방정식 세우기 → 풀기 → <b>해가 뜻에 맞는지 확인</b></p>`,
    mount(el) {
      const TG = [{ A: 48, r: 1 }, { A: 80, r: 2 }, { A: 120, r: 3 }];
      let T = TG[0], found = false;
      const W = 680, H = 410, SC = 25, CX = 296, CY = 196;
      const svg = M.svg(W, H);
      /* 사진관 벽 (한 번만) */
      svg.append(A0.scene('room', { w: W, h: H, ground: 372, window: false, wall: '#f5e8d0', deco: 'lamp' }), s('path', { d: 'M272,0 L120,372 H472 L320,0 Z', fill: '#fff6cf', opacity: .3 }));
      const kid = stand(svg, 'haneul', 612, 398, 164, { look: -.8 });
      const dyn = s('g'); svg.append(dyn);
      const read = h('div', { class: 'u3-read' });
      const status = h('div');
      const solWrap = h('div');
      const sl = M.slider({ label: '테두리 폭 x', min: 0, max: 4, step: 0.5, value: 0, fmt: (v) => N(v) + ' cm', onInput: upd });
      function solution() {
        const A = T.A, c = 6 - A / 4, big = 5 + T.r;
        const lines = [
          { html: `(6 + 2x)(4 + 2x) = ${A}`, note: '전체 가로 × 전체 세로 = 전체 넓이' },
          { html: `4x² + 20x + 24 = ${A}`, note: '전개하기' },
          { html: `x² + 5x ${c < 0 ? '− ' + -c : '+ ' + c} = 0`, note: `우변을 넘기고 양변을 4로 나누기` },
          { html: `(x − ${T.r})(x + ${big}) = 0`, note: `곱해서 ${M.minus(c)}, 더해서 5인 두 수: ${M.minus(-T.r)}, ${big}` },
          { html: `x = ${T.r} &nbsp;또는&nbsp; x = −${big}`, note: '해가 두 개 나왔어요. 둘 다 답일까요?' },
          { html: `<span class="good">x = ${T.r} cm</span> &nbsp; <span class="u3-x">x = −${big}</span>`, note: '테두리 폭은 음수일 수 없으니 −' + big + '은 버려요 (해의 검토)' },
        ];
        M.clear(solWrap).append(lineReveal(lines).el);
      }
      function upd() {
        const x = sl.get(), ow = 6 + 2 * x, oh = 4 + 2 * x, area = ow * oh, ok = Math.abs(area - T.A) < 1e-9;
        M.clear(dyn);
        const X0 = CX - ow * SC / 2, Y0 = CY - oh * SC / 2;
        const px = CX - 3 * SC, py = CY - 2 * SC, X1 = X0 + ow * SC, Y1 = Y0 + oh * SC, qx = px + 6 * SC, qy = py + 4 * SC;
        const base = ok ? '#c99a5e' : '#b07a45', L = (k) => M.mixColor(base, k > 0 ? '#ffffff' : '#000000', Math.abs(k));
        /* 벽에 드리운 그림자 */
        dyn.append(s('rect', { x: X0, y: Y0, width: ow * SC, height: oh * SC, rx: 2, fill: '#122a49', filter: 'url(#jm-sh-lg)' }));
        if (x > 0) {
          /* 몰딩: 빛이 왼쪽 위에서 비치는 네 개의 경사면 */
          dyn.append(
            s('rect', { x: X0, y: Y0, width: ow * SC, height: oh * SC, fill: A0.mat.wood(base), opacity: 1 }),
            s('polygon', { points: `${X0},${Y0} ${X1},${Y0} ${qx},${py} ${px},${py}`, fill: '#fff', 'fill-opacity': .36, opacity: 1 }),
            s('polygon', { points: `${X0},${Y0} ${px},${py} ${px},${qy} ${X0},${Y1}`, fill: '#fff', 'fill-opacity': .15, opacity: 1 }),
            s('polygon', { points: `${X1},${Y0} ${X1},${Y1} ${qx},${qy} ${qx},${py}`, fill: '#2b1503', 'fill-opacity': .24, opacity: 1 }),
            s('polygon', { points: `${X0},${Y1} ${px},${qy} ${qx},${qy} ${X1},${Y1}`, fill: '#2b1503', 'fill-opacity': .4, opacity: 1 }));
          const m = x * SC * 0.42;
          dyn.append(s('rect', { x: X0 + m, y: Y0 + m, width: ow * SC - 2 * m, height: oh * SC - 2 * m, fill: 'none', stroke: L(-.4), 'stroke-width': 1.6, opacity: .75 }),
            s('rect', { x: X0 + m + 1.6, y: Y0 + m + 1.6, width: ow * SC - 2 * m, height: oh * SC - 2 * m, fill: 'none', stroke: L(.5), 'stroke-width': 1.2, opacity: .75 }));
          dyn.append(s('path', { d: `M${X0 + 1},${Y1 - 1} V${Y0 + 1} H${X1 - 1}`, fill: 'none', stroke: '#fff', 'stroke-opacity': .65, 'stroke-width': 2 }));
        }
        /* 사진: 안쪽으로 살짝 들어가 보이도록 위·왼쪽 안쪽 그림자 + 유리 반사 */
        dyn.append(s('rect', { x: px, y: py, width: 6 * SC, height: 4 * SC, fill: lg('u3-photo', [[0, '#5cb8f2'], [.7, '#dff3ff']]), opacity: 1 }));
        dyn.append(s('circle', { cx: px + 122, cy: py + 20, r: 10, fill: M.d3.ball('#ffe08a'), 'data-d3': 1 }), s('path', { d: `M${px},${py + 76} L${px + 34},${py + 38} L${px + 62},${py + 62} L${px + 92},${py + 30} L${qx},${py + 78} V${qy} H${px} Z`, fill: '#8fb6cf', opacity: 1 }), s('path', { d: `M${px + 34},${py + 38} l9,8 l-9,4 l-8,-3 Z M${px + 92},${py + 30} l12,10 l-12,5 l-10,-5 Z`, fill: '#fff', opacity: 1 }));
        dyn.append(s('path', { d: `M${px},${py + 78} Q${px + 45},${py + 58} ${px + 88},${py + 74} T${qx},${py + 70} V${qy} H${px} Z`, fill: lg('u3-hill', [[0, '#8fd07a'], [1, '#4c9a4a']]), opacity: 1 }));
        dyn.append(s('rect', { x: px, y: py, width: 6 * SC, height: 9, fill: lg('u3-inT', [[0, '#0d1e35', .38], [1, '#0d1e35', 0]]), opacity: 1 }),
          s('rect', { x: px, y: py, width: 8, height: 4 * SC, fill: lg('u3-inL', [[0, '#0d1e35', .3], [1, '#0d1e35', 0]], 1, 0), opacity: 1 }),
          s('polygon', { points: `${px + 18},${py} ${px + 60},${py} ${px + 22},${qy} ${px - 0},${qy} ${px},${py + 70}`, fill: '#ffffff', opacity: .18 }),
          s('rect', { x: px, y: py, width: 6 * SC, height: 4 * SC, fill: 'none', stroke: '#112135', 'stroke-width': 2 }));
        dyn.append(s('text', { x: CX, y: qy - 9, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#ffffff', stroke: '#1f4a24', 'stroke-width': 4, 'stroke-linejoin': 'round', 'paint-order': 'stroke', text: '사진 6 × 4' }));
        const lab = (x1, y1, x2, y2, t, tx, ty, anchor = 'middle') => { const v = x1 === x2; dyn.append(s('path', { d: `M${x1},${y1} L${x2},${y2} ` + (v ? `M${x1 - 6},${y1} h12 M${x1 - 6},${y2} h12` : `M${x1},${y1 - 6} v12 M${x2},${y1 - 6} v12`), stroke: '#112135', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }), HT(tx, ty, t, { a: anchor, sz: 20 })); };
        lab(X0, Y0 - 14, X0 + ow * SC, Y0 - 14, `6 + 2x = ${N(ow)}`, CX, Y0 - 22);
        lab(X0 + ow * SC + 14, Y0, X0 + ow * SC + 14, Y0 + oh * SC, `${N(oh)}`, X0 + ow * SC + 22, CY + 6, 'start');
        if (x > 0) dyn.append(s('text', { x: X0 + x * SC / 2, y: CY + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#fff', stroke: '#4a2c12', 'stroke-width': 3, 'paint-order': 'stroke', text: 'x' }));
        read.innerHTML = `전체 넓이 = (6 + 2x)(4 + 2x)<br>= ${N(ow)} × ${N(oh)} = <span class="v ${ok ? 'good' : ''}">${N(area)} cm²</span> <span class="muted">/ 목표 ${T.A} cm²</span>`;
        if (!ok) kid.mood(area > T.A ? 'think' : 'stand', area > T.A ? 'think' : 'smile');
        if (ok && !found) { found = true; M.cheer(`폭 ${N(x)} cm 딱 맞아요!`); kid.glad(2000); A0.win(svg, CX, CY, { r: 190 }); const sw = s('path', { d: `M0,${Y0} h46 l-34,${oh * SC} h-46 Z`, fill: '#fff', opacity: .5 }), cp = s('g', { style: `clip-path: path('M${X0},${Y0} H${X1} V${Y1} H${X0} Z')`, 'pointer-events': 'none' }, sw); if (!A0.quiet()) { svg.append(cp); A0.tween(800, (q) => sw.setAttribute('transform', `translate(${X0 - 60 + (ow * SC + 130) * q},0)`), 'inout', () => cp.remove()); } }
        M.clear(status).append(ok ? h('span', { class: 'tag g' }, '진열장에 딱 맞아요!') : h('span', { class: 'tag' }, area < T.A ? '아직 작아요' : '너무 커요'));
      }
      el.append(
        h('div', { class: 'ctrls' }, h('b', null, '진열장 자리(전체 넓이)'), M.seg(TG.map((x) => ({ label: x.A + ' cm²', value: x })), T, (v) => { T = v; found = false; sl.set(0); solution(); upd(); })),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '640px' } }, svg),
          h('div', { class: 'col' }, sl.el, read, status, h('div', { class: 'muted' }, '폭을 맞춰 본 다음, 식으로 풀어서 같은 답이 나오는지 확인해 보세요.'), solWrap)));
      solution(); upd();
    },
  });

  /* ======================================================
     4. 텃밭 정리: 빈 모서리를 채워 정사각형으로 (완전제곱식, 제곱근 풀이)
     ====================================================== */
  M.reg('u3a4', {
    unit: U, sec: 2, page: 90, kind: 'step', title: 'ㄱ자 텃밭을 정사각형으로',
    scene: {
      icon: '🌱', tag: '주말농장 텃밭',
      html: '한 변이 x m인 정사각형 텃밭 옆에 가로 6 m, 세로 x m짜리 길쭉한 화단을 붙였더니 전체 넓이가 <b>16 m²</b>가 됐어요. 모서리에 빈 땅 한 칸만 사서 채우면 <b>큰 정사각형 밭</b>이 돼요.',
      q: '빈 모서리를 채워 정사각형으로 만들면, 텃밭 한 변 x를 바로 알 수 있을까?',
    },
    concept: `<ul><li>x² + bx 에 <b>(x의 계수의 절반)²</b>을 더하면 완전제곱식(정사각형)이 돼요.</li></ul>
      <p class="eq">x² + bx + (${fr('b', 2)})² = (x + ${fr('b', 2)})²</p>
      <ul><li>그러면 <b>제곱근을 이용해서</b> 풀 수 있어요: (x + p)² = q (q ≥ 0) 이면 x + p = ±${r('q')}, 즉 x = −p ± ${r('q')}</li>
      <li>큰 정사각형 밭의 넓이를 알면 한 변을 알 수 있다는 생각이 바로 이 풀이법이에요. 길이를 구할 때는 음수 해를 버려요.</li></ul>`,
    mount(el) {
      const P = [[6, 16], [4, 21], [8, 20], [2, 4]];
      const problems = P.map(([b, c]) => {
        const hb = b / 2, k = c + hb * hb, rt = Math.sqrt(k), isInt = Number.isInteger(rt);
        const rtH = isInt ? String(rt) : M.sqrtHTML(k);
        const pos = isInt ? String(rt - hb) : `−${hb} + ${rtH}`;
        const neg = isInt ? M.minus(-hb - rt) : `−${hb} − ${rtH}`;
        return {
          title: `x² + ${b}x = ${c}`, b,
          steps: [
            { html: `x² + ${b}x = ${c}`, note: `ㄱ자 밭 넓이: 정사각형 x² + 화단 ${b} × x = ${c} m²` },
            { html: `화단을 반으로 잘라 두 변에 ${hb}칸씩`, note: `x 막대 ${b}개를 ${hb}개씩 오른쪽과 아래에 붙이면 모서리가 비어요` },
            { html: `x² + ${b}x + <span class="badc">${hb * hb}</span> = ${c} + <span class="badc">${hb * hb}</span>`, note: `빈 모서리 ${hb} × ${hb} = ${hb * hb} m²를 채우고, 양쪽 넓이에 똑같이 더해요` },
            { html: `(x + ${hb})² = ${k}`, note: '큰 정사각형 밭! 넓이가 ' + k + ' m²' },
            { html: `x + ${hb} = ±${rtH}`, note: '제곱하면 ' + k + '인 수는 두 개예요. ± 를 잊지 마세요' },
            { html: `x = ${pos} &nbsp;또는&nbsp; <span class="u3-x">x = ${neg}</span>`, note: `밭의 길이는 음수일 수 없으니 <b>x = ${pos} m</b>${isInt ? '' : ' (약 ' + N(rt - hb) + ' m)'}` },
          ],
        };
      });
      const X = 150, T = 30, OX = 78, OY = 60; let last = [-1, 0];
      const st = M.stepper(problems, {
        side: true,
        onStep(pi, si, side) {
          const { b } = problems[pi], hb = b / 2, key = pi + '/' + si, fwd = last[0] === pi && si > last[1]; last = [pi, si];
          const svg = M.svg(560, 470), news = [];
          M.d3.ensure();
          svg.append(s('rect', { x: 0, y: 0, width: 560, height: 470, fill: A0.mat.grass('#b5dd97'), ...FL }), s('rect', { x: 0, y: 0, width: 560, height: 470, fill: 'url(#ja-vig)', ...FL }), A0.flower(38, 440, 1.1), A0.grass(60, 446, 1), A0.flower(528, 300, 1, '#ffd24a'));
          const host = svg, tile = (x, y, w, hh, fill, txt, extra = {}, fresh) => {
            const svg = s('g'); host.append(svg); if (fresh && fwd) news.push(svg);
            if (extra.stroke) { /* 아직 비어 있는 땅: 움푹 들어간 구덩이 */
              svg.append(s('rect', Object.assign({ x, y, width: w, height: hh, rx: 4, fill: '#e8d3ae', opacity: 1 }, extra)),
                s('path', { d: `M${x + 3},${y + hh - 2} V${y + 3} H${x + w - 2}`, fill: 'none', stroke: '#5a3d1c', 'stroke-opacity': .34, 'stroke-width': 5 }));
            } else { /* 흙을 돋운 밭: 아래·오른쪽 두께 + 윗면 음영 + 새싹 줄 */
              svg.append(s('rect', { x: x + 7, y: y + 10, width: w, height: hh, rx: 6, fill: '#0d1e35', 'fill-opacity': .2, ...FL }), s('rect', { x: x + 3, y: y + 5, width: w, height: hh, rx: 5, fill: M.mixColor(fill, '#3a2408', .55), opacity: 1 }),
                s('rect', { x, y, width: w, height: hh, rx: 4, fill: M.d3.face(fill), opacity: 1 }),
                s('path', { d: `M${x + 2},${y + hh - 3} V${y + 2} H${x + w - 3}`, fill: 'none', stroke: '#fff', 'stroke-opacity': .55, 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
              const long = Math.max(w, hh), n = Math.round(long / 26); if (long > 60 && Math.min(w, hh) < 60) for (let i = 0; i < n; i++) { const q = (i + .5) / n * long, cx = w > hh ? x + q : x + w / 2, cy = w > hh ? y + hh / 2 : y + q; if (Math.abs(q - long / 2) > 16) svg.append(s('path', { d: `M${cx},${cy + 6} C${cx - 9},${cy + 3} ${cx - 8},${cy - 7} ${cx - 2},${cy - 6} C${cx},${cy - 10} ${cx + 5},${cy - 9} ${cx + 4},${cy - 5} C${cx + 9},${cy - 4} ${cx + 8},${cy + 4} ${cx},${cy + 6} Z`, fill: M.d3.ball('#4f9a42'), opacity: 1 })); }
            }
            if (txt) svg.append(s('text', { x: x + w / 2, y: y + hh / 2 + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, 'font-style': 'italic', fill: '#fff', stroke: '#2f5a2a', 'stroke-width': 2.5, 'paint-order': 'stroke', text: txt }));
          };
          tile(OX, OY, X, X, '#4e9a5b', '');
          for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { if (j > 0 && j < 4 && i > 1 && i < 4) continue; const cx = OX + 17 + i * 23.4, cy = OY + 18 + j * 28.4; svg.append(s('path', { d: `M${cx},${cy + 8} C${cx - 11},${cy + 5} ${cx - 10},${cy - 7} ${cx - 3},${cy - 7} C${cx - 1},${cy - 12} ${cx + 6},${cy - 11} ${cx + 5},${cy - 6} C${cx + 11},${cy - 5} ${cx + 10},${cy + 5} ${cx},${cy + 8} Z`, fill: M.d3.ball('#8fd07a'), opacity: 1 })); }
          svg.append(s('text', { x: OX + X / 2, y: OY + X / 2 + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, 'font-style': 'italic', fill: '#fff', stroke: '#2f5a2a', 'stroke-width': 3, 'paint-order': 'stroke', text: 'x²' }));
          svg.append(s('text', { x: OX + X / 2, y: OY - 12, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, 'font-style': 'italic', fill: '#112135', stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', text: 'x' }));
          if (si < 1) {
            for (let i = 0; i < b; i++) tile(OX + X + 16 + i * T, OY, T - 4, X, '#8cbf5f', 'x');
            svg.append(HT(OX + X + 16 + Math.max(60, b * T / 2), OY - 12, `화단 (${b} × x)`, { sz: 19 }));
          } else {
            for (let i = 0; i < hb; i++) tile(OX + X + i * T + 2, OY, T - 4, X, '#8cbf5f', 'x', {}, si === 1);
            for (let j = 0; j < hb; j++) tile(OX, OY + X + j * T + 2, X, T - 4, '#8cbf5f', 'x', {}, si === 1);
            const filled = si >= 2;
            for (let i = 0; i < hb; i++) for (let j = 0; j < hb; j++) tile(OX + X + i * T + 2, OY + X + j * T + 2, T - 4, T - 4, filled ? '#e0a13a' : '#fff', '', filled ? {} : { stroke: '#e5484d', 'stroke-width': 2, 'stroke-dasharray': '4 3' }, si === 2);
            if (si >= 3) {
              svg.append(s('rect', { x: OX - 5, y: OY - 5, width: X + hb * T + 10, height: X + hb * T + 10, fill: 'none', stroke: '#112135', 'stroke-width': 3, rx: 8 }));
              svg.append(HT(OX + (X + hb * T) / 2, OY + X + hb * T + 40, `x + ${hb}`, { sz: 23 }), HT(OX - 12, OY + (X + hb * T) / 2 + 8, `x + ${hb}`, { sz: 23, a: 'end' }));
              svg.append(s('rect', { x: OX - 4, y: OY - 4, width: X + hb * T + 8, height: X + hb * T + 8, rx: 7, fill: 'none', stroke: '#ffd43b', 'stroke-width': 5, filter: 'url(#jm-sh)' }));
            }
            if (si === 1) svg.append(HT(OX + X + hb * T / 2 + 10, OY + X + hb * T + 34, `빈 땅 ${hb * hb} m²!`, { sz: 20, c: '#d6353b' }));
          }
          const kid = stand(svg, 'doyun', 486, 448, 168, { look: -.8, pose: si === 1 ? 'think' : si >= 3 ? 'stand' : 'hold', face: si === 1 ? 'think' : si >= 2 ? 'happy' : 'smile' });
          M.clear(side).append(h('div', { class: 'svgbox' }, svg));
          if (fwd) requestAnimationFrame(() => { if (!svg.isConnected) return; const gap = Math.min(80, 420 / Math.max(1, news.length)); news.forEach((e, i) => A0.drop(e, { h: 56, delay: i * gap })); if (si === 3 || si === 5) { kid.glad(1700); A0.win(svg, OX + (X + hb * T) / 2, OY + (X + hb * T) / 2, { r: 170 }); } });
        },
      });
      el.append(st.el);
      return st.cleanup;
    },
  });

  /* ======================================================
     5. 이 공은 저 높이까지 갈까? (근의 공식과 b² − 4ac)
     ====================================================== */
  M.reg('u3a5', {
    unit: U, sec: 3, page: 95, kind: 'op', title: '이 공은 저 높이까지 갈까?',
    scene: {
      icon: '🚀', tag: '과학 시간 물로켓',
      html: '물로켓을 초속 v m로 쏘아 올리면 t초 뒤 높이는 <b>h = vt − 5t²</b> (m)이에요. 학교 나무 꼭대기에 걸린 연을 물로켓으로 맞히고 싶어요.',
      q: '쏘는 속력과 목표 높이가 주어지면, 로켓이 닿을지 안 닿을지를 쏘기 전에 알 수 있을까?',
    },
    concept: `<p>“높이가 H m가 되는 순간”: vt − 5t² = H → <b>5t² − vt + H = 0</b> 처럼 인수분해가 어려운 이차방정식은 근의 공식으로 풀어요.</p>
      <p class="eq">ax² + bx + c = 0 의 해: x = ${fr(`−b ± ${r('b² − 4ac')}`, '2a')} &nbsp;(b² − 4ac ≥ 0)</p>
      <ul><li><b>b² − 4ac > 0</b>: 서로 다른 해 2개 (올라가며·내려오며 두 번 지나감)</li>
      <li><b>b² − 4ac = 0</b>: 중근 1개 (꼭대기에서 딱 한 번 닿음)</li>
      <li><b>b² − 4ac &lt; 0</b>: 실수인 해가 없음 (그 높이까지 못 감)</li></ul>
      <p>이 장면에서는 b² − 4ac = v² − 20H = 20 × (최고 높이 − 목표 높이) 라서, 근호 안의 부호가 곧 “최고 높이가 목표보다 높은가”예요.</p>`,
    mount(el) {
      let v = 20, Ht = 15, raf = 0, kite = null;
      const W = 560, H = 424, X = (t) => 50 + t * 74, Y = (y) => 380 - y * 7;
      const svg = M.svg(W + 96, H); svg.setAttribute('viewBox', `-96 0 ${W + 96} ${H}`);
      /* 멀리 보이는 운동장은 옅게, 그래프 바탕은 깨끗하게 (한 번만) */
      const sc = A0.scene('school', { x: -96, y: 0, w: W + 96, h: H, ground: Y(0), seed: 9, clouds: 2, trees: 0 }); svg.append(sc, s('rect', { x: X(0), y: 0, width: W - X(0), height: Y(0), fill: '#fff', opacity: .62 }), s('rect', { x: -96, y: Y(0), width: W + 96, height: 4, fill: '#4f8a3e', opacity: .5 }));
      const axes = s('g');
      
      for (let t = 1; t <= 6; t++) axes.append(s('line', { x1: X(t), y1: Y(0), x2: X(t), y2: Y(50), class: 'gl gl5' }), HT(X(t), Y(0) + 29, t + '초', { sz: 20, c: '#16304e' }));
      for (let y = 10; y <= 50; y += 10) axes.append(s('line', { x1: X(0), y1: Y(y), x2: X(6.6), y2: Y(y), class: 'gl gl5' }), HT(X(0) - 8, Y(y) + 6, y + ' m', { sz: 19, a: 'end', c: '#16304e' }));
      axes.append(M.axis(X(0), Y(0), X(6.6) + 16, Y(0)), M.axis(X(0), Y(0), X(0), Y(50) - 22));
      axes.append(s('text', { x: X(6.6), y: Y(0) - 13, class: 'axl', 'text-anchor': 'end', text: 't' }), s('text', { x: X(0) + 14, y: Y(50) - 4, class: 'axl', text: 'h' }));
      svg.append(axes);
      const kid = stand(svg, 'jiu', -48, 410, 124, { look: .8, pose: 'point' });
      svg.append(A0.shadow(X(0), Y(0) + 8, 26), M.d3.box(X(0) - 17, Y(0) - 3, 30, 9, 8, '#8d5a2e'), s('path', { d: `M${X(0) - 8},${Y(0) - 3} v-16 M${X(0) + 10},${Y(0) - 5} v-16`, stroke: A0.mat.metal('#a7b6c3', 'h'), 'stroke-width': 4, 'stroke-linecap': 'round' }));
      const dyn = s('g'); svg.append(dyn);
      const rocket = s('g'); svg.append(rocket);
      const JET = lg('u3-jet', [[0, '#a9d4ff', .95], [1, '#d9ecff', 0]]);
      /* 물로켓 한 장면 그리기: 진행 방향으로 기울고, 높이에 따라 바닥 그림자가 변함 */
      function drawRocket(t, y, trail) {
        const vy = v - 10 * t, gx = X(t), gy = Y(Math.max(0, y)) - 6;
        const ang = Math.atan2(-vy * 7, 74) * 180 / Math.PI + 90;
        const sr = Math.max(4, 15 - y * 0.25);
        M.clear(rocket).append(s('ellipse', { cx: gx, cy: Y(0) + 4, rx: sr, ry: sr * 0.3, fill: SHD(), opacity: Math.max(0.12, 0.8 - y * 0.018) }));
        if (trail) trail.forEach(([tx, ty], i) => rocket.append(s('path', { d: `M${tx},${ty - 4 - i * .4} q${4 + i * .4},6 0,${8 + i * .8} q${-4 - i * .4},${-2 - i * .8} 0,${-8 - i * .8} Z`, fill: '#5fb7e8', opacity: ((i + 2) / (trail.length + 3)).toFixed(2) })));
        const rk = s('g', { transform: `translate(${gx},${gy}) rotate(${ang.toFixed(1)})` });
        if (trail && t < 0.7) rk.append(s('path', { d: `M-5,2 Q0,${18 + (0.7 - t) * 30} 5,2 Z`, fill: JET, opacity: 1 }));
        rk.append(
          s('path', { d: 'M-7,-10 L-16,5 L-7,1 Z', fill: M.d3.face('#ef5b4c', 'h'), opacity: 1 }),
          s('path', { d: 'M7,-10 L16,5 L7,1 Z', fill: M.d3.face('#b93a3a', 'h'), opacity: 1 }),
          s('rect', { x: -8, y: -32, width: 16, height: 34, rx: 6, fill: '#dff2fd', opacity: 1 }), s('rect', { x: -7, y: -15, width: 14, height: 16, rx: 5, fill: M.d3.cyl('#5fb7e8'), opacity: 1 }),
          s('rect', { x: -8, y: -32, width: 16, height: 34, rx: 6, fill: M.d3.cyl('#cfe8f7'), 'fill-opacity': .55, stroke: '#7fa9c4', 'stroke-width': 1, opacity: 1 }), s('rect', { x: -5, y: -29, width: 3, height: 26, rx: 1.5, fill: '#fff', opacity: .85 }),
          s('path', { d: 'M-8,-29 Q0,-52 8,-29 Q0,-25 -8,-29 Z', fill: M.d3.cyl('#ef5b4c'), opacity: 1 }), s('rect', { x: -4, y: 1, width: 8, height: 4, rx: 1.5, fill: M.d3.cyl('#51677b'), opacity: 1 }));
        rocket.append(rk);
      }
      const eqBox = h('div', { class: 'u3-eqbox' });
      const form = h('div', { class: 'eq' });
      const dEl = h('div', { class: 'u3-read' });
      const caseEl = h('div');
      const slV = M.slider({ label: '쏘는 속력 v', min: 10, max: 30, value: v, fmt: (x) => '초속 ' + x + ' m', onInput: (x) => { v = x; upd(); } });
      const slH = M.slider({ label: '목표 높이', min: 0, max: 45, value: Ht, fmt: (x) => x + ' m', onInput: (x) => { Ht = x; upd(); } });
      const presets = [[20, 15], [20, 20], [20, 25], [30, 40]];
      function upd() {
        cancelAnimationFrame(raf); drawRocket(0, 0, null);
        const D = v * v - 20 * Ht, top = v * v / 20, tEnd = v / 5;
        eqBox.innerHTML = `<small>“높이가 ${Ht} m” 를 식으로</small>${v}t − 5t² = ${Ht}<br>→ 5t² − ${v}t${Ht ? ' + ' + Ht : ''} = 0`;
        form.innerHTML = `t = ${fr(`${v} ± ${r(`${v}² − 4 × 5 × ${Ht}`)}`, '2 × 5')}`;
        dEl.innerHTML = `근호 안: b² − 4ac = ${v * v} − ${20 * Ht} = <b class="${D > 0 ? 'good' : D === 0 ? '' : 'badc'}">${M.minus(D)}</b><br><span class="muted">최고 높이 ${N(top)} m − 목표 ${Ht} m = ${M.minus(N(top - Ht))} → × 20 = ${M.minus(D)}</span>`;
        M.clear(caseEl);
        let ts = [];
        if (D > 0) { ts = [(v - Math.sqrt(D)) / 10, (v + Math.sqrt(D)) / 10]; caseEl.append(h('div', { class: 'u3-case two', html: `해 2개: t ≈ ${N(ts[0])}초, ${N(ts[1])}초<br>올라가며 한 번, 내려오며 한 번 지나가요` })); }
        else if (D === 0) { ts = [v / 10]; caseEl.append(h('div', { class: 'u3-case one', html: `중근: t = ${N(ts[0])}초<br>꼭대기에서 딱 한 번 닿아요` })); }
        else caseEl.append(h('div', { class: 'u3-case zero', html: '근호 안이 음수 → 실수인 해가 없어요<br>그 높이까지는 올라가지 못해요' }));
        M.clear(dyn);
        dyn.append(s('line', { x1: X(0), y1: Y(Ht), x2: X(6.6), y2: Y(Ht), stroke: '#e4631b', 'stroke-width': 4, 'stroke-dasharray': '13 8' }));
        dyn.append(HT(X(6.55), Y(Ht) - 10, `연 ${Ht} m`, { a: 'end', sz: 19, c: '#b9551a' }));
        /* 목표 높이에 걸린 입체 연 */
        const kx = X(6.5) - 104, ky = Y(Ht), kt = s('g', { class: 'ja-bob' }); kite = kt; dyn.append(kt);
        kt.append(s('path', { d: `M${kx},${ky + 18} q-9,13 0,24 q9,11 -2,22`, fill: 'none', stroke: '#c2621d', 'stroke-width': 2 }), s('path', { d: `M${kx - 1},${ky + 40} l-8,-4 v9 Z M${kx},${ky + 40} l8,-4 v9 Z`, fill: '#ef5b4c', opacity: 1 }),
          s('g', { filter: 'url(#jm-sh)' }, s('polygon', { points: `${kx},${ky - 21} ${kx - 15},${ky} ${kx},${ky + 19}`, fill: M.d3.face('#ffd24a'), opacity: 1 }), s('polygon', { points: `${kx},${ky - 21} ${kx + 15},${ky} ${kx},${ky + 19}`, fill: M.d3.face('#ff9f43'), opacity: 1 })),
          s('path', { d: `M${kx - 15},${ky} H${kx + 15} M${kx},${ky - 21} V${ky + 19}`, stroke: '#8a5a12', 'stroke-width': 1.6 }));
        let d = ''; for (let i = 0; i <= 120; i++) { const t = tEnd * i / 120; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ',' + Y(v * t - 5 * t * t).toFixed(1); }
        dyn.append(M.gline('path', { d, stroke: '#0b63c4', 'stroke-width': 5.5 }));
        dyn.append(s('circle', { cx: X(v / 10), cy: Y(top), r: 9, fill: M.d3.ball('#2c3e57'), stroke: '#fff', 'stroke-width': 3 }), HT(X(v / 10), Y(top) - 15 - (top < Ht && Y(top) - Y(Ht) < 34 ? 0 : 0) + (top <= Ht && Y(top) - Y(Ht) < 34 ? 42 : 0), `최고 ${N(top)} m`, { sz: 18 }));
        ts.forEach((t) => dyn.append(s('circle', { cx: X(t), cy: Y(Ht), r: 11, fill: M.d3.ball('#12a36d'), stroke: '#fff', 'stroke-width': 3 }))); kid.mood('point', 'smile');
      }
      function launch() {
        cancelAnimationFrame(raf);
        const tEnd = v / 5, t0 = performance.now(), D = v * v - 20 * Ht;
        let hits = 0, prev = 0, hit1 = false; const trail = [], roots = D < 0 ? [] : D === 0 ? [v / 10] : [(v - Math.sqrt(D)) / 10, (v + Math.sqrt(D)) / 10]; let ri = roots.length && roots[0] < 1e-9 ? 1 : 0;
        kid.mood('up', 'wow'); A0.burst(svg, X(0), Y(0), { kind: 'drop', n: 14, spread: 60, dir: -Math.PI / 2, fan: 2.6 });
        const step = (now) => {
          const t = Math.min(tEnd, (now - t0) / 1000 * 1.6), y = v * t - 5 * t * t;
          if ((prev - Ht) * (y - Ht) <= 0 && t > 0 && prev !== y) { hits++; }
          prev = y;
          /* 목표 높이를 지나는 바로 그 순간에 반짝 */
          if (ri < roots.length && t >= roots[ri] - 1e-6) { A0.win(svg, X(roots[ri]), Y(Ht), { r: 46 }); ri++; if (kite && !hit1 && !A0.quiet()) { hit1 = true; kite.animate([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '8deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], { duration: 700 }); kite.style.transformBox = 'fill-box'; kite.style.transformOrigin = 'center'; } }
          trail.push([X(t), Y(Math.max(0, y)) - 4]); if (trail.length > 8) trail.shift();
          drawRocket(t, y, trail.slice(0, -1));
          if (t < tEnd) raf = requestAnimationFrame(step);
          else { M.cheer(D > 0 ? '두 번 지나갔어요!' : D === 0 ? '꼭대기에서 딱!' : '닿지 못했어요', D < 0 ? 'bad' : 'good'); kid.mood('point', 'smile'); if (D < 0) kid.act('stand', 'sad', 1700); else kid.glad(1700); }
        };
        raf = requestAnimationFrame(step);
      }
      el.append(h('div', { class: 'row' },
        h('div', { class: 'col' }, eqBox, slV.el, slH.el,
          h('div', { class: 'ctrls' }, h('b', null, '빠른 설정'), ...presets.map(([a, b]) => M.btn(`v ${a}, ${b} m`, () => { v = a; Ht = b; slV.set(a); slH.set(b); upd(); }, 'sm')), M.btn('▶ 발사', launch, 'primary')),
          form, dEl, caseEl),
        h('div', { class: 'svgbox', style: { flex: '1 1 380px', maxWidth: '560px' } }, svg)));
      upd();
      return () => cancelAnimationFrame(raf);
    },
  });

  /* ======================================================
     6. 닿을까, 못 닿을까? 예측 게임 (b² − 4ac 의 부호)
     ====================================================== */
  M.reg('u3a7', {
    unit: U, sec: 3, page: 98, kind: 'game', title: '닿을까, 못 닿을까? 예측 대결',
    scene: {
      icon: '🏐', tag: '체육대회 공 띄우기',
      html: '체육대회에서 여러 가지 공을 위로 띄워요. 공의 높이는 모두 <b>h = vt − 5t²</b> 꼴이고, 공마다 맞히고 싶은 목표 높이가 있어요.',
      q: '직접 던져 보기 전에, 식만 보고 “두 번 지나감 / 딱 한 번 / 못 닿음”을 예측할 수 있을까?',
    },
    concept: `<p>vt − 5t² = H 를 정리하면 5t² − vt + H = 0 이므로 a = 5, b = −v, c = H 예요.</p>
      <ul><li>b² − 4ac = v² − 20H 의 부호만 보면 해의 개수를 알 수 있어요.</li>
      <li>&gt; 0 이면 해 2개, = 0 이면 중근 1개, &lt; 0 이면 해가 없어요.</li></ul>
      <p>근의 공식에서 근호 안의 값 b² − 4ac 를 보면, 방정식을 끝까지 풀지 않아도 해가 몇 개인지 알 수 있어요.</p>`,
    mount(el) {
      const raw = [
        ['배구공 토스, 5 m 높이 네트 위 깃발', 10, 5], ['농구공, 4 m 높이 골대 그물', 10, 4], ['배드민턴 셔틀콕, 6 m 높이 체육관 천장', 10, 6],
        ['물로켓, 15 m 높이 나뭇가지', 20, 15], ['축구공 킥, 20 m 높이 드론', 20, 20], ['야구공, 24 m 높이 조명탑 꼭대기', 20, 24],
        ['분수대 물줄기, 45 m 높이 전망대', 30, 45], ['연습용 폭죽, 40 m 높이 풍선', 30, 40], ['공기 대포, 13 m 높이 현수막', 16, 13],
        ['오재미, 9 m 높이 박 터뜨리기', 14, 9], ['테니스공, 7.2 m 높이 지붕', 12, 7.2],
      ];
      const items = raw.map(([ctx, v, H]) => {
        const D = Math.round((v * v - 20 * H) * 100) / 100;
        return {
          html: `<div class="u3-sit">${ctx}<small>h = ${v}t − 5t² &nbsp;·&nbsp; 목표 ${N(H)} m</small></div>`,
          bin: D > 0 ? 'two' : D === 0 ? 'one' : 'zero',
          why: `5t² − ${v}t + ${N(H)} = 0 → b² − 4ac = ${v * v} − ${N(20 * H)} = <b>${M.minus(N(D))}</b> (최고 높이 ${N(v * v / 20)} m)`,
        };
      });
      /* 예측하기 전에는 목표 줄만, 답을 고르면 공이 실제 높이 비율대로 떠오른다 */
      const sky = M.svg(760, 236), GY = 196, TY = 96; sky.dataset.noburst = '1';
      sky.append(A0.scene('school', { w: 760, h: 236, ground: GY - 10, seed: 12, clouds: 3, trees: 3 }), s('path', { d: `M120,${TY} H640`, stroke: '#e8772e', 'stroke-width': 4, 'stroke-dasharray': '11 7' }));
      const tgT = HT(636, TY - 12, '', { a: 'end', sz: 20, c: '#b9551a' }), topL = s('g'), fl = A0.flag(664, GY - 4, 1.36, '#ef5b4c'); sky.append(fl, tgT, topL);
      const kid = stand(sky, 'minjun', 330, 226, 104, { pose: 'hold' }), pal = stand(sky, 'seoa', 470, 226, 104, { look: -.8 }), sh = A0.shadow(330, 227, 13), bl = BALL(12), B0 = 226 - 40; sky.append(bl);
      let stopT = null; const put = (y) => bl.setAttribute('transform', `translate(330,${y}) rotate(${(B0 - y) * 2})`); put(B0);
      const game = M.sortGame({
        items, rounds: 8,
        prompt: '식을 5t² − vt + H = 0 으로 바꾸고 b² − 4ac 의 부호로 예측해요. 모둠별로 먼저 외치기!',
        bins: [
          { key: 'two', label: '두 번 지나감', sub: 'b² − 4ac > 0', color: '#12a36d' },
          { key: 'one', label: '꼭대기에서 딱 한 번', sub: 'b² − 4ac = 0', color: '#d08a1e' },
          { key: 'zero', label: '못 닿음', sub: 'b² − 4ac < 0', color: '#e5484d' },
        ],
      });
      const cur = () => { const t = game.querySelector('.bigcard').textContent, m = t.match(/h = ([\d.]+)t/), g = t.match(/목표 ([\d.]+)/); return m && g ? { v: +m[1], H: +g[1] } : null; };
      const calm = () => { if (stopT) stopT(); stopT = null; M.clear(topL); put(B0); kid.mood('hold', 'smile'); kid.look(0); const c = cur(); tgT.textContent = c ? `목표 ${N(c.H)} m` : ''; };
      game.addEventListener('click', (e) => {
        if (e.target.closest('.gctrl')) { calm(); return; }
        const f = game.querySelector('.fb'); if (!e.target.closest('.bin') || !f || !f.firstElementChild || stopT) return; const c = cur(); if (!c) return;
        const good = !!f.querySelector('.g'), top = c.v * c.v / 20, up = (B0 - TY) * top / c.H, eq = Math.abs(top - c.H) < 1e-9, zero = top < c.H - 1e-9; let shown = false;
        kid.mood('cheer', 'wow'); const land = () => { kid.mood('hold', 'happy'); if (good) { kid.glad(); pal.glad(); A0.burst(sky, 400, 70, { kind: 'star', n: 12, spread: 130 }); } else pal.act('think', 'think'); };
        stopT = A0.tween(1500, (q) => {
          const z = 4 * q * (1 - q); put(q >= 1 ? B0 : B0 - up * z);
          if (!shown && q >= .5) { shown = true; topL.append(s('circle', { cx: 330, cy: B0 - up, r: 17, fill: 'none', stroke: zero ? '#e5484d' : eq ? '#d08a1e' : '#12a36d', 'stroke-width': 4 }), HT(358, B0 - up + (zero ? 26 : eq ? 30 : 4), `최고 ${N(top)} m`, { a: 'start', sz: 20 })); if (!zero) A0.win(sky, 330, TY, { r: 40 }); }
        }, (q) => q, land);
      });
      calm(); el.append(h('div', { class: 'svgbox', style: { maxWidth: '900px', margin: '0 auto 12px' } }, sky), game);
    },
  });

  /* ======================================================
     7. 보스 퀴즈 (모두 생활 장면)
     ====================================================== */
  M.reg('u3a6', {
    unit: U, sec: 4, page: 101, kind: 'quiz', title: 'Ⅲ단원 보스 퀴즈',
    scene: { icon: '🏆', tag: '단원 마무리', html: '운동장, 사진관, 텃밭, 과학실에서 만난 장면들을 다시 떠올려 봐요.', q: '장면을 식으로 바꾸고, 풀고, 답이 말이 되는지까지 확인할 수 있을까?' },
    mount(el) {
      el.append(M.quiz([
        { q: '정사각형 꽃밭의 가로, 세로를 각각 2 m씩 늘렸더니 넓이가 49 m²가 됐어요. 처음 한 변을 x m라 할 때 알맞은 식은?', choices: ['(x + 2)² = 49', 'x² + 2 = 49', '2x² = 49', 'x² + 4 = 49'], a: 0, ex: '늘린 꽃밭의 한 변은 x + 2 → (x + 2)² = 49. 풀면 x + 2 = ±7, 길이이므로 x = 5' },
        { q: '공의 높이가 h = 30t − 5t² (m)일 때, 공이 40 m 높이에 있는 시각은?', choices: ['2초와 4초', '4초만', '2초만', '8초'], a: 0, ex: '30t − 5t² = 40 → t² − 6t + 8 = 0 → (t − 2)(t − 4) = 0. 올라가며 2초, 내려오며 4초' },
        { q: '직렬 전구의 두 조절기 값이 x − 1, x + 5 일 때, 전구가 꺼지는 x는?', choices: ['x = 1 또는 x = −5', 'x = −1 또는 x = 5', 'x = 1만', 'x = −5만'], a: 0, ex: '(x − 1)(x + 5) = 0 → x − 1 = 0 또는 x + 5 = 0' },
        { q: '가로 8 cm, 세로 6 cm 사진에 폭 x cm 테두리를 둘렀더니 전체 넓이가 120 cm²예요. 테두리 폭은?', choices: ['1 cm', '2 cm', '3 cm', '9 cm'], a: 1, ex: '(8 + 2x)(6 + 2x) = 120 → x² + 7x − 18 = 0 → (x + 9)(x − 2) = 0 → x = 2 또는 −9. 폭은 양수이므로 2 cm' },
        { q: '나란히 붙은 사물함 두 칸의 번호(연속하는 자연수)를 곱하면 56이에요. 두 번호의 합은?', choices: ['13', '14', '15', '16'], a: 2, ex: 'x(x + 1) = 56 → x² + x − 56 = 0 → (x + 8)(x − 7) = 0 → x = 7 (자연수). 7 + 8 = 15' },
        { q: '공의 높이가 h = 20t − 5t² 일 때, 공이 어떤 높이 k m를 <b>딱 한 번</b>만 지난다면 k는?', choices: ['10', '15', '20', '25'], a: 2, ex: '5t² − 20t + k = 0 에서 b² − 4ac = 400 − 20k = 0 → k = 20. 최고 높이에서만 한 번 닿아요' },
        { q: '공의 높이가 h = 10t − 5t² 일 때, 높이 3 m를 지나는 시각은?', choices: [fr(`5 ± ${r(10)}`, 5) + '초', fr(`5 ± ${r(10)}`, 10) + '초', fr(`−5 ± ${r(10)}`, 5) + '초', `5 ± ${r(10)}초`], a: 0, ex: `5t² − 10t + 3 = 0 → t = ${fr(`10 ± ${r('100 − 60')}`, 10)} = ${fr(`10 ± 2${r(10)}`, 10)} = ${fr(`5 ± ${r(10)}`, 5)}` },
        { q: '물로켓의 높이가 h = 40t − 5t² 일 때, 90 m 높이의 드론에 닿을까?', choices: ['두 번 지나간다', '꼭대기에서 한 번 닿는다', '닿지 못한다', '알 수 없다'], a: 2, ex: '5t² − 40t + 90 = 0 에서 b² − 4ac = 1600 − 1800 = −200 < 0 → 해가 없음. 최고 높이가 80 m라서 못 닿아요' },
      ]));
    },
  });
})();
