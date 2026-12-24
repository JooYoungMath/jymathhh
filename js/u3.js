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

  M.addCss('u3', `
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
      const W = 720, H = 400, Yh = (v) => 350 - v * 12.4, Xt = (t) => 250 + t * 110;
      const svg = M.svg(W, H);
      /* 배경: 하늘, 땅, 건물 */
      svg.append(s('rect', { x: 0, y: 0, width: 200, height: 350, fill: lg('u3-sky', [[0, '#b9d6f2'], [1, '#f3f8fd']]) }), s('rect', { x: 0, y: 350, width: W, height: 50, fill: lg('u3-grd', [[0, '#94bdd8'], [1, '#c4e2f7']]), opacity: 1 }));
      /* 운동장 바닥: 멀리 갈수록 좁아지는 줄 (원근) */
      const lane = s('g', { opacity: .4 });
      for (let i = -6; i <= 14; i++) { const xb = i * 64; lane.append(s('line', { x1: 360 + (xb - 360) * 0.5, y1: 351, x2: xb, y2: 400, stroke: '#9c8257', 'stroke-width': 1.2 })); }
      lane.append(s('line', { x1: 0, y1: 360, x2: W, y2: 360, stroke: '#9c8257' }), s('line', { x1: 0, y1: 377, x2: W, y2: 377, stroke: '#9c8257' }));
      svg.append(lane, s('rect', { x: 0, y: 348, width: W, height: 3, fill: '#a99067', opacity: 1 }));
      /* 입체 건물: 앞면 + 옆면 + 지붕, 바닥 그림자 */
      svg.append(s('polygon', { points: `18,350 94,350 128,366 52,366`, fill: '#122a49', opacity: .16 }));
      svg.append(M.d3.box(18, Yh(24), 62, 350 - Yh(24), 14, '#a1bfda'));
      svg.append(s('rect', { x: 15, y: Yh(24) - 5, width: 68, height: 6, rx: 2, fill: M.d3.face('#a8916f'), opacity: 1 }));
      const WIN = lg('u3-win', [[0, '#ffffff'], [.45, '#fff4d4'], [1, '#e6d2a0']]);
      for (let f = 0; f < 6; f++) {
        const wy = Yh(3 + f * 3.6) - 14;
        svg.append(s('rect', { x: 28, y: wy - 2, width: 42, height: 26, rx: 3, fill: '#8f7a5c', opacity: 1 }),
          s('rect', { x: 31, y: wy + 1, width: 36, height: 20, rx: 2, fill: WIN, opacity: 1 }),
          s('rect', { x: 31, y: wy + 1, width: 36, height: 4, fill: '#486379', opacity: .35 }),
          s('rect', { x: 27, y: wy + 23, width: 44, height: 3, rx: 1, fill: '#cfe8fa', opacity: 1 }));
      }
      /* 던지는 친구 + 발밑 그림자 */
      svg.append(s('ellipse', { cx: 150, cy: 373, rx: 15, ry: 4, fill: SHD(), opacity: .7 }));
      svg.append(s('circle', { cx: 150, cy: 340, r: 9, fill: '#112135' }), s('line', { x1: 150, y1: 349, x2: 150, y2: 372, stroke: '#112135', 'stroke-width': 3 }));
      /* 그래프 축 */
      const ax = s('g');
      ax.append(s('line', { x1: Xt(0), y1: Yh(0), x2: Xt(4.15), y2: Yh(0), class: 'ax' }), s('line', { x1: Xt(0), y1: Yh(0), x2: Xt(0), y2: Yh(25), class: 'ax' }));
      for (let t = 0; t <= 4; t++) ax.append(s('line', { x1: Xt(t), y1: Yh(0), x2: Xt(t), y2: Yh(25), class: 'gl' }), s('text', { x: Xt(t), y: Yh(0) + 20, class: 'tick', 'text-anchor': 'middle', text: t + '초' }));
      for (let v = 5; v <= 25; v += 5) ax.append(s('line', { x1: Xt(0), y1: Yh(v), x2: Xt(4), y2: Yh(v), class: 'gl' }), s('text', { x: Xt(0) - 8, y: Yh(v) + 5, class: 'tick', 'text-anchor': 'end', text: v + ' m' }));
      ax.append(s('text', { x: Xt(4.1), y: Yh(0) - 8, class: 'axl', text: 't' }), s('text', { x: Xt(0) + 8, y: Yh(25) + 4, class: 'axl', text: 'h' }));
      ax.append(s('path', { d: (() => { let d = ''; for (let i = 0; i <= 80; i++) { const t = i / 20; d += (i ? 'L' : 'M') + Xt(t) + ',' + Yh(hf(t)); } return d; })(), fill: 'none', stroke: '#c6dff0', 'stroke-width': 3, 'stroke-dasharray': '6 6' }));
      svg.append(ax);
      const dyn = s('g'); svg.append(dyn);

      const eqBox = h('div', { class: 'u3-eqbox' });
      const read = h('div', { class: 'u3-read' });
      const chips = h('div', { class: 'u3-chips' });
      const done = h('div');
      const sl = M.slider({ label: 't =', min: 0, max: 4, step: 0.25, value: 0, fmt: (v) => N(v) + '초', onInput: () => { stop(); upd(); } });
      const playB = M.btn('▶ 공 던지기', () => (tid ? stop() : play()), 'primary');
      function play() { if (sl.get() >= 4) sl.set(0); playB.textContent = '❚❚ 멈춤'; tid = setInterval(() => { const n = Math.min(4, sl.get() + 0.25); sl.set(n); upd(); if (n >= 4) stop(); }, 380); }
      function stop() { clearInterval(tid); tid = null; playB.textContent = '▶ 공 던지기'; }

      function upd() {
        const t = sl.get(), v = hf(t), ok = Math.abs(v - T.v) < 1e-9;
        visited.set(t, ok);
        if (ok && !found.has(t)) { found.add(t); M.cheer(`${N(t)}초! ${T.label.split(' ')[0]} 높이`); }
        M.clear(dyn);
        const ty = Yh(T.v);
        dyn.append(s('line', { x1: 0, y1: ty, x2: Xt(4.1), y2: ty, stroke: '#e8772e', 'stroke-width': 3, 'stroke-dasharray': '10 6' }));
        dyn.append(s('text', { x: Xt(4.1), y: ty - 8, 'text-anchor': 'end', 'font-size': 17, 'font-weight': 800, fill: '#c2621d', text: T.label }));
        let d = ''; for (let i = 0; i <= 60; i++) { const tt = t * i / 60; d += (i ? 'L' : 'M') + Xt(tt) + ',' + Yh(hf(tt)); }
        dyn.append(s('path', { d, fill: 'none', stroke: '#2f6fed', 'stroke-width': 4 }));
        found.forEach((ft) => dyn.append(s('circle', { cx: Xt(ft), cy: Yh(hf(ft)), r: 10, fill: '#12a36d', stroke: '#fff', 'stroke-width': 3 }), s('text', { x: Xt(ft), y: Yh(hf(ft)) - 16, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#0b7a50', text: `t = ${N(ft)}` })));
        dyn.append(s('circle', { cx: Xt(t), cy: Yh(v), r: 7, fill: '#2f6fed' }));
        /* 공의 바닥 그림자: 높이 올라갈수록 작고 흐려짐 */
        const sr = Math.max(4, 16 - v * 0.5);
        dyn.append(s('ellipse', { cx: 150, cy: 353, rx: sr, ry: sr * 0.3, fill: SHD(), opacity: Math.max(0.15, 0.85 - v * 0.03) }));
        /* 지나온 자리에 남는 잔상 */
        [0.5, 0.25].forEach((dt, i) => { if (t - dt >= 0) dyn.append(s('circle', { cx: 150, cy: Yh(hf(t - dt)) - 2, r: 11, fill: WBALL(), opacity: i ? 0.35 : 0.18, 'data-flat': '1' })); });
        dyn.append(s('circle', { cx: 150, cy: Yh(v) - 2, r: 12, fill: ok ? M.d3.ball('#12a36d') : WBALL(), stroke: '#112135', 'stroke-width': 3, 'data-flat': '1' }));
        dyn.append(s('path', { d: `M${142},${Yh(v) - 8} q8,6 16,0 M${142},${Yh(v) + 4} q8,-6 16,0`, fill: 'none', stroke: '#e5484d', 'stroke-width': 2 }));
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
      return () => clearInterval(tid);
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
      const W = 640, H = 340;
      const svg = M.svg(W, H);
      svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: lg('u3-desk', [[0, '#eff8ff'], [1, '#d2e8f7']]) }));
      const wire = 'M90,80 H550 V270 H90 Z';
      svg.append(s('path', { d: wire, fill: 'none', stroke: '#122a49', 'stroke-opacity': .18, 'stroke-width': 9, 'stroke-linejoin': 'round', transform: 'translate(2,4)' }),
        s('path', { d: wire, fill: 'none', stroke: '#567188', 'stroke-width': 7, 'stroke-linejoin': 'round' }),
        s('path', { d: wire, fill: 'none', stroke: '#96bdd7', 'stroke-width': 2, 'stroke-linejoin': 'round', transform: 'translate(-1,-1.5)' }));
      svg.append(s('rect', { x: 84, y: 124, width: 20, height: 12, rx: 3, fill: M.d3.cyl('#84abc6'), opacity: 1 }),
        M.d3.box(66, 140, 48, 74, 10, '#1e2f44'),
        s('rect', { x: 66, y: 140, width: 48, height: 14, fill: M.d3.face('#c08a3e'), opacity: 1 }),
        s('text', { x: 90, y: 190, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#f3d592', text: '전원' }));
      const box = (cx, name) => {
        const g = s('g');
        g.append(s('rect', { x: cx - 83, y: 45, width: 170, height: 86, rx: 14, fill: '#87abc4', opacity: 1 }),
          s('rect', { x: cx - 86, y: 38, width: 170, height: 86, rx: 14, fill: lg('u3-panel', [[0, '#ffffff'], [1, '#dcecf7']]), stroke: '#112135', 'stroke-width': 3 }),
          s('rect', { x: cx - 80, y: 42, width: 158, height: 24, rx: 10, fill: 'url(#jm-gloss)', opacity: .9 }));
        const led = s('circle', { cx: cx + 64, cy: 56, r: 6, fill: M.d3.ball('#2fbf71'), stroke: '#112135', 'stroke-width': 1.5, 'data-flat': '1' });
        g.append(led);
        g.append(s('text', { x: cx, y: 64, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#587186', text: '조절기 ' + name }));
        const f = s('text', { x: cx, y: 88, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#112135' });
        const v = s('text', { x: cx, y: 115, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#2f6fed' });
        g.append(f, v); svg.append(g);
        return { f, v, g, led };
      };
      const bA = box(240, 'A'), bB = box(420, 'B');
      const B_ON = rg('u3-bon', [[0, '#fffbe2'], [.45, '#ffe27a'], [1, '#eaa823']], .42, .38, .62), B_OFF = rg('u3-boff', [[0, '#dae3e9'], [.55, '#929da7'], [1, '#5a656e']], .42, .38, .62);
      const glow = s('circle', { cx: 320, cy: 248, r: 96, fill: rg('u3-glow', [[0, '#fff3a8', 1], [.4, '#ffd65a', .55], [1, '#ffd65a', 0]]), opacity: 0 });
      const bulb = s('circle', { cx: 320, cy: 250, r: 36, fill: B_ON, stroke: '#112135', 'stroke-width': 3, 'data-flat': '1' });
      const fil = s('path', { d: 'M312,284 L313,258 l3.5,-6 l3.5,6 l3.5,-6 l3.5,6 L328,284', fill: 'none', stroke: '#ff8a1e', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
      const bulbT = s('text', { x: 320, y: 328, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#112135' });
      const sock = s('g');
      sock.append(s('rect', { x: 303, y: 280, width: 34, height: 24, rx: 4, fill: M.d3.cyl('#7f9cb5'), opacity: 1 }));
      [286, 292, 298].forEach((yy) => sock.append(s('line', { x1: 304, y1: yy, x2: 336, y2: yy - 2, stroke: '#4d6579', 'stroke-width': 1.4 })));
      sock.append(s('rect', { x: 313, y: 303, width: 14, height: 5, rx: 2, fill: '#112135', opacity: 1 }));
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
        glow.setAttribute('opacity', off ? 0 : Math.min(0.75, 0.2 + Math.abs(p) / 20));
        bulbT.textContent = off ? '꺼짐!' : '켜짐';
        if (off && !found.has(x)) { found.add(x); M.cheer(`x = ${M.minus(x)} 에서 꺼졌어요`, 'info'); }
        read.innerHTML = `전구 신호 = A × B = (${lin(e.A)})(${lin(e.B)})<br>x = ${M.minus(x)} 일 때: ${M.num(a)} × ${M.num(b)} = <span class="v ${off ? 'badc' : ''}">${M.num(p)}</span>`;
        const rs = rootsOf(e);
        M.clear(chips).append(h('b', null, '꺼지는 곳: '), ...[...found].sort((p, q) => p - q).map((v) => h('span', { class: 'u3-chip t' }, 'x = ' + M.minus(v))));
        if (found.size === rs.length) chips.append(h('span', { class: 'tag g' }, rs.length === 1 ? '꺼지는 곳은 한 군데뿐!' : '다 찾았어요! 어느 조절기가 0이었나요?'));
        else chips.append(h('span', { class: 'muted' }, ' 더 찾아보세요'));
      }
      el.append(
        h('div', { class: 'ctrls' }, h('b', null, '전구 신호'), M.seg(E.map((x) => ({ label: x.t, value: x })), e, (v) => { e = v; found = new Set(); sl.set(0); solution(); upd(); })),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '640px' } }, svg),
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
      const W = 600, H = 400, SC = 25, CX = 300, CY = 195;
      const svg = M.svg(W, H);
      svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: lg('u3-wall', [[0, '#e6f3fc'], [1, '#c8e0f1']]) }));
      svg.append(s('rect', { x: 0, y: H - 24, width: W, height: 24, fill: M.d3.face('#8cb8d5'), opacity: 1 }), s('rect', { x: 0, y: H - 26, width: W, height: 3, fill: '#cde8fa', opacity: 1 }));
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
        dyn.append(s('rect', { x: X0 + 8, y: Y0 + 12, width: ow * SC, height: oh * SC, rx: 6, fill: '#122a49', opacity: .22, filter: 'url(#jm-blur)' }));
        if (x > 0) {
          /* 몰딩: 빛이 왼쪽 위에서 비치는 네 개의 경사면 */
          dyn.append(
            s('polygon', { points: `${X0},${Y0} ${X1},${Y0} ${qx},${py} ${px},${py}`, fill: L(.3), opacity: 1 }),
            s('polygon', { points: `${X0},${Y0} ${px},${py} ${px},${qy} ${X0},${Y1}`, fill: L(.12), opacity: 1 }),
            s('polygon', { points: `${X1},${Y0} ${X1},${Y1} ${qx},${qy} ${qx},${py}`, fill: L(-.16), opacity: 1 }),
            s('polygon', { points: `${X0},${Y1} ${px},${qy} ${qx},${qy} ${X1},${Y1}`, fill: L(-.3), opacity: 1 }));
          const m = x * SC * 0.42;
          dyn.append(s('rect', { x: X0 + m, y: Y0 + m, width: ow * SC - 2 * m, height: oh * SC - 2 * m, fill: 'none', stroke: L(-.4), 'stroke-width': 1.6, opacity: .75 }),
            s('rect', { x: X0 + m + 1.6, y: Y0 + m + 1.6, width: ow * SC - 2 * m, height: oh * SC - 2 * m, fill: 'none', stroke: L(.5), 'stroke-width': 1.2, opacity: .75 }));
          dyn.append(s('rect', { x: X0, y: Y0, width: ow * SC, height: oh * SC, fill: 'none', stroke: '#5a3a1c', 'stroke-width': 2.5, rx: 2 }));
        }
        /* 사진: 안쪽으로 살짝 들어가 보이도록 위·왼쪽 안쪽 그림자 + 유리 반사 */
        dyn.append(s('rect', { x: px, y: py, width: 6 * SC, height: 4 * SC, fill: lg('u3-photo', [[0, '#bcdcf5'], [1, '#e6f2fb']]), opacity: 1 }));
        dyn.append(s('path', { d: `M${px},${qy} L${px + 50},${py + 45} L${px + 85},${py + 70} L${px + 115},${py + 38} L${qx},${py + 72} V${qy} Z`, fill: lg('u3-hill', [[0, '#8cc274'], [1, '#5f9a4c']]), opacity: 1 }));
        dyn.append(s('circle', { cx: px + 120, cy: py + 22, r: 11, fill: '#f3c14b' }));
        dyn.append(s('rect', { x: px, y: py, width: 6 * SC, height: 9, fill: lg('u3-inT', [[0, '#0d1e35', .38], [1, '#0d1e35', 0]]), opacity: 1 }),
          s('rect', { x: px, y: py, width: 8, height: 4 * SC, fill: lg('u3-inL', [[0, '#0d1e35', .3], [1, '#0d1e35', 0]], 1, 0), opacity: 1 }),
          s('polygon', { points: `${px + 18},${py} ${px + 60},${py} ${px + 22},${qy} ${px - 0},${qy} ${px},${py + 70}`, fill: '#ffffff', opacity: .18 }),
          s('rect', { x: px, y: py, width: 6 * SC, height: 4 * SC, fill: 'none', stroke: '#112135', 'stroke-width': 2 }));
        dyn.append(s('text', { x: CX, y: qy - 8, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#ffffff', stroke: '#2a3b1c', 'stroke-width': 3, 'paint-order': 'stroke', text: '사진 6 × 4' }));
        const lab = (x1, y1, x2, y2, t, tx, ty, anchor = 'middle') => { dyn.append(s('line', { x1, y1, x2, y2, stroke: '#112135', 'stroke-width': 1.6 }), s('text', { x: tx, y: ty, 'text-anchor': anchor, 'font-size': 18, 'font-weight': 800, fill: '#112135', text: t })); };
        lab(X0, Y0 - 14, X0 + ow * SC, Y0 - 14, `6 + 2x = ${N(ow)}`, CX, Y0 - 22);
        lab(X0 + ow * SC + 14, Y0, X0 + ow * SC + 14, Y0 + oh * SC, `${N(oh)}`, X0 + ow * SC + 22, CY + 6, 'start');
        if (x > 0) dyn.append(s('text', { x: X0 + x * SC / 2, y: CY + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#fff', stroke: '#4a2c12', 'stroke-width': 3, 'paint-order': 'stroke', text: 'x' }));
        read.innerHTML = `전체 넓이 = (6 + 2x)(4 + 2x)<br>= ${N(ow)} × ${N(oh)} = <span class="v ${ok ? 'good' : ''}">${N(area)} cm²</span> <span class="muted">/ 목표 ${T.A} cm²</span>`;
        if (ok && !found) { found = true; M.cheer(`폭 ${N(x)} cm 딱 맞아요!`); }
        M.clear(status).append(ok ? h('span', { class: 'tag g' }, '진열장에 딱 맞아요!') : h('span', { class: 'tag' }, area < T.A ? '아직 작아요' : '너무 커요'));
      }
      el.append(
        h('div', { class: 'ctrls' }, h('b', null, '진열장 자리(전체 넓이)'), M.seg(TG.map((x) => ({ label: x.A + ' cm²', value: x })), T, (v) => { T = v; found = false; sl.set(0); solution(); upd(); })),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 400px', maxWidth: '600px' } }, svg),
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
      const X = 150, T = 30, OX = 70, OY = 60;
      const st = M.stepper(problems, {
        side: true,
        onStep(pi, si, side) {
          const { b } = problems[pi], hb = b / 2;
          const svg = M.svg(520, 460);
          M.d3.ensure();
          svg.append(s('rect', { x: 0, y: 0, width: 520, height: 460, fill: lg('u3-field', [[0, '#f1e6cb'], [1, '#e0cfa8']]) }));
          const tile = (x, y, w, hh, fill, txt, extra = {}) => {
            if (extra.stroke) { /* 아직 비어 있는 땅: 움푹 들어간 구덩이 */
              svg.append(s('rect', Object.assign({ x, y, width: w, height: hh, rx: 4, fill: '#c5e2f6', opacity: 1 }, extra)),
                s('rect', { x: x + 1, y: y + 1, width: w - 2, height: Math.min(9, hh / 3), rx: 3, fill: lg('u3-hole', [[0, '#5a3d1c', .35], [1, '#5a3d1c', 0]]), opacity: 1 }));
            } else { /* 흙을 돋운 밭: 아래·오른쪽 두께 + 윗면 음영 + 윤기 */
              svg.append(s('rect', { x: x + 2, y: y + 5, width: w, height: hh, rx: 4, fill: M.mixColor(fill, '#122a49', .5), opacity: 1 }),
                s('rect', { x, y, width: w, height: hh, rx: 4, fill: M.d3.face(fill), opacity: 1 }),
                s('rect', { x: x + 2, y: y + 2, width: w - 4, height: Math.min(12, hh / 3), rx: 3, fill: 'url(#jm-gloss)', opacity: .7 }));
            }
            if (txt) svg.append(s('text', { x: x + w / 2, y: y + hh / 2 + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, 'font-style': 'italic', fill: '#fff', stroke: '#2f5a2a', 'stroke-width': 2.5, 'paint-order': 'stroke', text: txt }));
          };
          tile(OX, OY, X, X, '#4e9a5b', '');
          for (let i = 0; i < 5; i++) svg.append(s('line', { x1: OX + 12, y1: OY + 18 + i * 28, x2: OX + X - 12, y2: OY + 18 + i * 28, stroke: '#2f6638', 'stroke-width': 2.5, 'stroke-dasharray': '3 7' }), s('line', { x1: OX + 12, y1: OY + 16 + i * 28, x2: OX + X - 12, y2: OY + 16 + i * 28, stroke: '#8fd19a', 'stroke-width': 1.2, 'stroke-dasharray': '3 7', opacity: .7 }));
          svg.append(s('text', { x: OX + X / 2, y: OY + X / 2 + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, 'font-style': 'italic', fill: '#fff', stroke: '#2f5a2a', 'stroke-width': 3, 'paint-order': 'stroke', text: 'x²' }));
          svg.append(s('text', { x: OX + X / 2, y: OY - 10, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, 'font-style': 'italic', fill: '#112135', text: 'x' }));
          if (si < 1) {
            for (let i = 0; i < b; i++) tile(OX + X + 16 + i * T, OY, T - 4, X, '#8cbf5f', 'x');
            svg.append(s('text', { x: OX + X + 16 + b * T / 2, y: OY - 10, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#112135', text: `화단 (${b} × x)` }));
          } else {
            for (let i = 0; i < hb; i++) tile(OX + X + i * T + 2, OY, T - 4, X, '#8cbf5f', 'x');
            for (let j = 0; j < hb; j++) tile(OX, OY + X + j * T + 2, X, T - 4, '#8cbf5f', 'x');
            const filled = si >= 2;
            for (let i = 0; i < hb; i++) for (let j = 0; j < hb; j++) tile(OX + X + i * T + 2, OY + X + j * T + 2, T - 4, T - 4, filled ? '#e0a13a' : '#fff', '', filled ? {} : { stroke: '#e5484d', 'stroke-width': 2, 'stroke-dasharray': '4 3' });
            if (si >= 3) {
              svg.append(s('rect', { x: OX - 5, y: OY - 5, width: X + hb * T + 10, height: X + hb * T + 10, fill: 'none', stroke: '#112135', 'stroke-width': 3, rx: 8 }));
              svg.append(s('text', { x: OX + (X + hb * T) / 2, y: OY + X + hb * T + 36, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, 'font-style': 'italic', fill: '#112135', text: `x + ${hb}` }));
              svg.append(s('text', { x: OX - 14, y: OY + (X + hb * T) / 2, 'text-anchor': 'end', 'font-size': 22, 'font-weight': 800, 'font-style': 'italic', fill: '#112135', text: `x + ${hb}` }));
            }
            if (si === 1) svg.append(s('text', { x: OX + X + hb * T / 2, y: OY + X + hb * T + 32, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#e5484d', text: `빈 땅 ${hb * hb} m²!` }));
          }
          M.clear(side).append(h('div', { class: 'svgbox' }, svg));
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
      let v = 20, Ht = 15, raf = 0;
      const W = 560, H = 420, X = (t) => 50 + t * 74, Y = (y) => 380 - y * 7;
      const svg = M.svg(W, H);
      svg.append(s('rect', { x: 0, y: 0, width: W, height: Y(0), fill: lg('u3-sky2', [[0, '#dcebf9'], [1, '#fbfdff']]) }),
        s('rect', { x: 0, y: Y(0), width: W, height: H - Y(0), fill: lg('u3-grd2', [[0, '#a8cee7'], [1, '#d6ebfa']]), opacity: 1 }),
        s('rect', { x: 0, y: Y(0) - 1, width: W, height: 3, fill: '#b49b6e', opacity: 1 }));
      const axes = s('g');
      axes.append(s('line', { x1: X(0), y1: Y(0), x2: X(6.6), y2: Y(0), class: 'ax' }), s('line', { x1: X(0), y1: Y(0), x2: X(0), y2: Y(50), class: 'ax' }));
      for (let t = 1; t <= 6; t++) axes.append(s('line', { x1: X(t), y1: Y(0), x2: X(t), y2: Y(50), class: 'gl' }), s('text', { x: X(t), y: Y(0) + 20, class: 'tick', 'text-anchor': 'middle', text: t + '초' }));
      for (let y = 10; y <= 50; y += 10) axes.append(s('line', { x1: X(0), y1: Y(y), x2: X(6.6), y2: Y(y), class: 'gl' }), s('text', { x: X(0) - 6, y: Y(y) + 5, class: 'tick', 'text-anchor': 'end', text: y + ' m' }));
      axes.append(s('text', { x: X(6.6), y: Y(0) - 8, class: 'axl', 'text-anchor': 'end', text: 't' }), s('text', { x: X(0) + 8, y: Y(50) + 14, class: 'axl', text: 'h' }));
      svg.append(axes);
      svg.append(s('ellipse', { cx: X(0), cy: Y(0) + 4, rx: 22, ry: 5, fill: SHD(), opacity: .6 }), M.d3.box(X(0) - 13, Y(0) - 6, 22, 7, 6, '#6c859a'));
      const dyn = s('g'); svg.append(dyn);
      const rocket = s('g'); svg.append(rocket);
      const JET = lg('u3-jet', [[0, '#a9d4ff', .95], [1, '#d9ecff', 0]]);
      /* 물로켓 한 장면 그리기: 진행 방향으로 기울고, 높이에 따라 바닥 그림자가 변함 */
      function drawRocket(t, y, trail) {
        const vy = v - 10 * t, gx = X(t), gy = Y(Math.max(0, y)) - 6;
        const ang = Math.atan2(-vy * 7, 74) * 180 / Math.PI + 90;
        const sr = Math.max(4, 15 - y * 0.25);
        M.clear(rocket).append(s('ellipse', { cx: gx, cy: Y(0) + 4, rx: sr, ry: sr * 0.3, fill: SHD(), opacity: Math.max(0.12, 0.8 - y * 0.018) }));
        if (trail) trail.forEach(([tx, ty], i) => rocket.append(s('circle', { cx: tx, cy: ty, r: 1.8 + i * 0.45, fill: '#7fb6e8', opacity: ((i + 1) / (trail.length + 2)).toFixed(2), 'data-flat': '1' })));
        const rk = s('g', { transform: `translate(${gx},${gy}) rotate(${ang.toFixed(1)})` });
        if (trail && t < 0.7) rk.append(s('path', { d: `M-5,2 Q0,${18 + (0.7 - t) * 30} 5,2 Z`, fill: JET, opacity: 1 }));
        rk.append(
          s('path', { d: 'M-6,-8 L-13,4 L-6,1 Z', fill: M.d3.face('#c23b3f', 'h'), opacity: 1 }),
          s('path', { d: 'M6,-8 L13,4 L6,1 Z', fill: M.d3.face('#c23b3f', 'h'), opacity: 1 }),
          s('rect', { x: -6.5, y: -28, width: 13, height: 30, rx: 5, fill: M.d3.cyl('#e5ebef'), stroke: '#112135', 'stroke-width': 1.5 }),
          s('path', { d: 'M-6.5,-26 Q0,-44 6.5,-26 Z', fill: M.d3.cyl('#e5484d'), stroke: '#112135', 'stroke-width': 1.5 }),
          s('circle', { cx: 0, cy: -17, r: 3.4, fill: M.d3.ball('#3f86e0'), stroke: '#112135', 'stroke-width': 1, 'data-flat': '1' }));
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
        dyn.append(s('line', { x1: X(0), y1: Y(Ht), x2: X(6.6), y2: Y(Ht), stroke: '#e8772e', 'stroke-width': 3, 'stroke-dasharray': '10 6' }));
        dyn.append(s('text', { x: X(6.5), y: Y(Ht) - 8, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 800, fill: '#c2621d', text: `연 ${Ht} m` }));
        /* 목표 높이에 걸린 입체 연 */
        const kx = X(6.5) - 82, ky = Y(Ht) - 2;
        dyn.append(s('path', { d: `M${kx},${ky + 14} q-8,12 0,22 q8,10 -2,20`, fill: 'none', stroke: '#c2621d', 'stroke-width': 1.6 }),
          s('polygon', { points: `${kx},${ky - 16} ${kx + 11},${ky} ${kx},${ky + 14}`, fill: '#f0a83a' }),
          s('polygon', { points: `${kx},${ky - 16} ${kx - 11},${ky} ${kx},${ky + 14}`, fill: '#ffd27a' }),
          s('line', { x1: kx - 11, y1: ky, x2: kx + 11, y2: ky, stroke: '#8a5a12', 'stroke-width': 1.2 }), s('line', { x1: kx, y1: ky - 16, x2: kx, y2: ky + 14, stroke: '#8a5a12', 'stroke-width': 1.2 }));
        let d = ''; for (let i = 0; i <= 120; i++) { const t = tEnd * i / 120; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ',' + Y(v * t - 5 * t * t).toFixed(1); }
        dyn.append(s('path', { d, fill: 'none', stroke: '#2f6fed', 'stroke-width': 4 }));
        dyn.append(s('circle', { cx: X(v / 10), cy: Y(top), r: 6, fill: '#112135' }), s('text', { x: X(v / 10), y: Y(top) - 12, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#112135', text: `최고 ${N(top)} m` }));
        ts.forEach((t) => dyn.append(s('circle', { cx: X(t), cy: Y(Ht), r: 10, fill: '#12a36d', stroke: '#fff', 'stroke-width': 3 })));
      }
      function launch() {
        cancelAnimationFrame(raf);
        const tEnd = v / 5, t0 = performance.now(), D = v * v - 20 * Ht;
        let hits = 0, prev = 0; const trail = [];
        const step = (now) => {
          const t = Math.min(tEnd, (now - t0) / 1000 * 1.6), y = v * t - 5 * t * t;
          if ((prev - Ht) * (y - Ht) <= 0 && t > 0 && prev !== y) { hits++; }
          prev = y;
          trail.push([X(t), Y(Math.max(0, y)) - 4]); if (trail.length > 8) trail.shift();
          drawRocket(t, y, trail.slice(0, -1));
          if (t < tEnd) raf = requestAnimationFrame(step);
          else M.cheer(D > 0 ? '두 번 지나갔어요!' : D === 0 ? '꼭대기에서 딱!' : '닿지 못했어요', D < 0 ? 'bad' : 'good');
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
      el.append(M.sortGame({
        items, rounds: 8,
        prompt: '식을 5t² − vt + H = 0 으로 바꾸고 b² − 4ac 의 부호로 예측해요. 모둠별로 먼저 외치기!',
        bins: [
          { key: 'two', label: '두 번 지나감', sub: 'b² − 4ac > 0', color: '#12a36d' },
          { key: 'one', label: '꼭대기에서 딱 한 번', sub: 'b² − 4ac = 0', color: '#d08a1e' },
          { key: 'zero', label: '못 닿음', sub: 'b² − 4ac < 0', color: '#e5484d' },
        ],
      }));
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
