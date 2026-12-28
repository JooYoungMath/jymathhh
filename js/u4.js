/* Ⅳ. 이차함수: 생활 속 장면에서 포물선 발견하기 */
(function () {
  const { h, s, fr } = M;
  const U = 'u4';
  const C = { main: '#c0502f', alt: '#2f6f9f', good: '#12a36d', gold: '#c98a2b', ink: '#112135', gray: '#95aabd', purple: '#7a4ff0' };
  const aTxt = (a) => (a === 1 ? '' : a === -1 ? '−' : a === 0.5 ? '½' : a === -0.5 ? '−½' : M.num(a, 3));
  const vform = (a, p, q, y = 'y') => {
    const sq = Math.abs(p) < 1e-9 ? 'x²' : p > 0 ? `(x − ${M.num(p)})²` : `(x + ${M.num(-p)})²`;
    const qq = Math.abs(q) < 1e-9 ? '' : q > 0 ? ` + ${M.num(q)}` : ` − ${M.num(-q)}`;
    return `${y} = ${aTxt(a)}${sq}${qq}`;
  };
  const ART = M.art;
  /* 흰 테두리를 두른 글자 */
  const lb = (x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 16, 'font-weight': 800, fill: o.c || '#112135', text: t, stroke: '#fff', 'stroke-width': o.sw || 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', 'pointer-events': 'none' });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  M.addCss('u4', `
    .u4-road { background: #fdfdfd; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
    .u4-cmp { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .u4-cmp > div { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; text-align: center; }
    .u4-cmp b { display: block; font-size: 1.6rem; }
    .u4-cmp small { color: var(--sub); font-weight: 700; }
    .u4-cone { transition: opacity .35s; } .u4-cone.off { opacity: .1; }
    .u4-fair { max-width: 900px; margin: 0 auto 12px; }
    .u4-x { font-size: 2rem; font-weight: 800; color: ${C.main}; }
    .u4-note { font-size: 1.15rem; line-height: 1.55; }
    .u4-big { font-size: 1.35rem; font-weight: 800; }
    .u4-rev { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .u4-rev > div { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 10px; text-align: center; }
    .u4-rev small { display: block; color: var(--sub); font-weight: 700; }
    .u4-rev b { font-size: 1.5rem; }
    @media (max-width: 640px) { .u4-cmp, .u4-rev { grid-template-columns: 1fr; } .u4-fit .stepleft, .u4-fit .stepside { min-width: 0; flex-basis: 100%; } .u4-fit .slider { flex-wrap: wrap; min-width: 0; border-radius: 18px; } }
  `);

  /* ---------------- 1. 생활 속 관계: 이차함수일까? ---------------- */
  const Q = (html, bin, why) => ({ html: `<span style="font-size:.5em;line-height:1.35;display:block">${html}</span>`, bin, why });
  M.reg('u4a1', {
    unit: U, sec: 0, page: 108, kind: 'game', title: '생활 속 관계, 이차함수일까?',
    scene: { icon: '🎪', tag: '학교 축제 준비', html: '축제 준비 위원회가 부스 넓이, 현수막 길이, 떡볶이 판매 금액처럼 <b>"하나가 변하면 따라 변하는 것"</b>을 잔뜩 적어 왔어요.', q: '이 중에서 x가 2배가 될 때 y가 4배로 커지는 "제곱 관계"는 어떤 것일까?' },
    concept: `<p>y가 x에 대한 이차식 <b>y = ax<sup>2</sup> + bx + c</b> (a, b, c는 상수, <b>a ≠ 0</b>)로 나타내어지는 함수를 <b>이차함수</b>라고 해요.</p><ul><li>넓이처럼 <b>길이 × 길이</b>가 들어가는 관계는 이차함수가 되기 쉬워요.</li><li>식은 꼭 <b>정리한 뒤</b> 판단해요. 정리하면 x<sup>2</sup>이 사라지는 경우도 있어요.</li></ul><p>축제 부스의 넓이(한 변 x m인 정사각형 → y = x<sup>2</sup>)가 대표적인 이차함수예요.</p>`,
    mount(el) {
      /* 축제 마당: 맞히면 친구들이 기뻐하고, 부스에 등이 하나씩 켜진다 */
      const sc = M.svg(900, 170), who = [ART.PEOPLE.seoa({ h: 112, pose: 'think' }), ART.PEOPLE.doyun({ h: 116, pose: 'hold' }), ART.PEOPLE.haneul({ h: 112 })], bulbs = [];
      sc.append(ART.scene('school', { w: 900, h: 170, ground: 124, seed: 5, trees: 4, clouds: 3 }));
      [[120, '#ff8a7a'], [330, '#ffc94d'], [570, '#5bb0f0'], [780, '#6fcf97']].forEach(([x, c]) => { const g = s('g', { transform: `translate(${x},140)` }); g.append(ART.shadow(6, 4, 74), s('rect', { x: -60, y: -72, width: 5, height: 76, fill: M.d3.cyl('#b7c6d2') }), s('rect', { x: 55, y: -72, width: 5, height: 76, fill: M.d3.cyl('#b7c6d2') }), s('rect', { x: -56, y: -32, width: 112, height: 36, rx: 4, fill: ART.mat.wood('#d5a46b'), filter: 'url(#jm-sh)' }), s('rect', { x: -60, y: -37, width: 120, height: 8, rx: 3, fill: M.d3.face('#f0cf9e') }), s('path', { d: 'M-52,-98 H52 L72,-68 H-72 Z', fill: M.d3.face(c) }));
        for (let i = 0; i < 6; i++) g.append(s('path', { d: `M${-72 + i * 24},-68 h24 v7 q-12,14 -24,0 z`, fill: M.d3.face(i % 2 ? '#ffffff' : c) })); sc.append(g); });
      sc.append(s('path', { d: 'M0,14 Q75,44 150,18 T300,18 T450,18 T600,18 T750,18 T900,18', fill: 'none', stroke: '#51677b', 'stroke-width': 2 }));
      for (let i = 0; i < 12; i++) { const b = s('circle', { cx: 38 + i * 75, cy: 14 + (i % 2 ? 9 : 17) + 6, r: 8, fill: M.d3.ball('#9fb2c2'), 'data-d3': 1 }); bulbs.push(b); sc.append(b); }
      who.forEach((g, i) => { const w = s('g', { transform: `translate(${[225, 452, 676][i]},160)` }); w.append(g); sc.append(w); });
      let okN = 0;
      const seen = (e) => { if (!e.target.closest('.bin') && !e.target.closest('.gctrl')) return; const g = el.querySelector('.fb .g'), r = el.querySelector('.fb .r'), n = +(el.querySelector('.gstat b') || {}).textContent || 0; bulbs.forEach((b, i) => { b.setAttribute('fill', M.d3.ball(i < n ? '#ffd23e' : '#9fb2c2')); if (i === n - 1 && n > okN) ART.burst(sc, +b.getAttribute('cx'), +b.getAttribute('cy'), { kind: 'spark', n: 9, spread: 40 }); }); okN = n; who.forEach((p, i) => (g ? p.pose('cheer').face('happy') : p.pose(['think', 'hold', 'stand'][i]).face(r ? 'wow' : 'smile'))); };
      el.addEventListener('click', seen);
      el.append(h('div', { class: 'svgbox u4-fair' }, sc), M.sortGame({
        rounds: 12, prompt: '관계를 식으로 써 보고, 정리했을 때 y가 x에 대한 이차식인지 판단해요.',
        bins: [{ key: 'y', label: '이차함수', sub: 'y = ax² + bx + c, a ≠ 0', color: C.main }, { key: 'n', label: '아니에요', sub: '일차함수, 반비례 등', color: '#506272' }],
        items: [
          Q('한 변이 x m인 <b>정사각형 부스</b>의 넓이 y m²', 'y', 'y = x². 한 변이 2배면 넓이는 4배!'),
          Q('한 변이 x m인 정사각형 부스를 두르는 <b>테이프 길이</b> y m', 'n', 'y = 4x (일차함수). 한 변이 2배면 길이도 2배'),
          Q('반지름이 x cm인 <b>원형 피자</b>의 넓이 y cm²', 'y', 'y = πx² (a = π)'),
          Q('한 컵에 2000원인 떡볶이를 x컵 팔았을 때 <b>판매 금액</b> y원', 'n', 'y = 2000x (일차함수)'),
          Q('가로가 세로보다 3 m 긴 <b>직사각형 무대</b>, 세로 x m일 때 넓이 y m²', 'y', 'y = x(x + 3) = x² + 3x'),
          Q('높은 곳에서 떨어뜨린 공이 x초 동안 <b>떨어진 거리</b> y m (y = 5 × 시간 × 시간)', 'y', 'y = 5x²'),
          Q('넓이가 24 m²인 직사각형 부스의 가로 x m와 <b>세로</b> y m', 'n', 'y = 24/x (반비례). 분모에 x가 있어요'),
          Q('시속 4 km로 x시간 걸은 <b>거리</b> y km', 'n', 'y = 4x (일차함수)'),
          Q('한 모서리가 x cm인 정육면체 상자의 <b>겉넓이</b> y cm²', 'y', 'y = 6x²'),
          Q('한 모서리가 x cm인 정육면체 상자의 <b>부피</b> y cm³', 'n', 'y = x³ (삼차식이라 이차함수가 아니에요)'),
          Q('정사각형 화단의 한 변을 x m에서 1 m씩 늘렸을 때 <b>늘어난 넓이</b> y m² (y = (x + 1)² − x²)', 'n', '정리하면 y = 2x + 1 (일차함수). 정리가 먼저!'),
          Q('폭 x m인 정사각형 현수막에서 가운데 1 m × 1 m 구멍을 뺀 <b>천의 넓이</b> y m²', 'y', 'y = x² − 1'),
          Q('x명이 서로 한 번씩 <b>악수한 횟수</b> y번 (y = x(x − 1) ÷ 2)', 'y', 'y = ½x² − ½x'),
          Q('입장료 3000원에 x명이 들어왔을 때 <b>입장 수입</b> y원', 'n', 'y = 3000x'),
        ],
      }));
      return () => el.removeEventListener('click', seen);
    },
  });

  /* ---------------- 2. 제동 거리: y = ax² ---------------- */
  const ROADS = [
    { key: 'dry', label: '마른 길', a: 0.005, color: C.alt },
    { key: 'wet', label: '빗길', a: 0.008, color: C.main },
    { key: 'snow', label: '눈길', a: 0.02, color: C.purple },
  ];
  M.reg('u4a2', {
    unit: U, sec: 1, page: 112, kind: 'op', title: '속력이 2배면 제동 거리는 몇 배?',
    scene: { icon: '🚗', tag: '운전 연수장', html: '브레이크를 밟은 뒤 차가 미끄러지며 멈출 때까지 가는 거리를 <b>제동 거리</b>라고 해요. 운전 강사님은 "속력을 조금만 올려도 훨씬 멀리 미끄러진다"고 말해요.', q: '속력이 2배, 3배가 되면 제동 거리는 몇 배가 될까? 길 상태가 바뀌면 그래프는 어떻게 달라질까?' },
    concept: `<ul><li>제동 거리처럼 <b>y = ax<sup>2</sup></b> (a ≠ 0)인 관계에서는 x가 2배, 3배가 되면 y는 <b>4배, 9배</b>가 돼요.</li><li>y = ax<sup>2</sup>의 그래프는 원점을 꼭짓점으로, y축을 축으로 하는 <b>포물선</b>이에요.</li><li>a &gt; 0이면 <b>아래로 볼록</b>, a &lt; 0이면 <b>위로 볼록</b>.</li><li><b>|a|가 클수록 폭이 좁아요.</b> 미끄러운 눈길(a가 큼)일수록 그래프가 가파르게 솟아요.</li><li>y = ax<sup>2</sup>과 y = −ax<sup>2</sup>의 그래프는 x축에 대칭이에요.</li></ul>`,
    mount(el) {
      let v = 40, road = ROADS[0], mirror = false;
      const roadSvg = M.svg(900, 226), rBg = s('g'), rDyn = s('g'), rCar = s('g'), rLab = s('g'); roadSvg.append(rBg, rDyn, rCar, rLab);
      let bgKey = '', carX = null, stopRun = null; const X0 = 90, PX = 2.55; /* 1 m = 2.55 px (300 m까지) */
      const graph = M.svg(520, 440);
      const cmp = h('div', { class: 'u4-cmp' });
      const eq = h('div', { class: 'eq' });
      const note = h('div', { class: 'u4-note' });
      const dist = (sp, r = road) => r.a * sp * sp;
      const SURF = { dry: '#7d8894', wet: '#5f6f7e', snow: '#dfe8ef' };
      const wheels = [38, 0].map((x) => { const g = s('g', { transform: `translate(${-22 - x * 1.5},0)` }), r = s('g'); g.append(s('circle', { r: 11.5, fill: '#1d2531', 'data-d3': 1 }), r); r.append(s('circle', { r: 6.6, fill: M.d3.ball('#c9d4de'), 'data-d3': 1 }), s('path', { d: 'M-6,0 H6 M0,-6 V6', stroke: '#6f8192', 'stroke-width': 1.8 })); g.spin = (d) => r.setAttribute('transform', `rotate(${d})`); return g; });
      { /* 자동차: 앞 범퍼가 x = 0 */
        const c = '#e4573d', b2 = M.mixColor(c, '#0b1a30', .32);
        rCar.append(ART.shadow(-50, 13, 54), s('path', { d: 'M-74,-20 L-62,-41 q3,-5 9,-5 h22 q6,0 10,5 L-6,-20 Z', fill: b2, transform: 'translate(6,-4)' }), s('rect', { x: -98, y: -25, width: 100, height: 27, rx: 11, fill: b2, transform: 'translate(-2,-3)' }),
          s('path', { d: 'M-80,-18 L-67,-40 q3,-5 9,-5 h22 q6,0 10,5 L-10,-18 Z', fill: M.d3.face(c) }), s('path', { d: 'M-72,-20 L-62,-37 q2,-3 6,-3 h11 v20 Z M-41,-20 v-20 h9 q4,0 7,4 L-14,-20 Z', fill: ART.mat.glass('#8ed0f4') }), s('path', { d: 'M-68,-22 L-59,-37 h5 L-62,-22 Z M-38,-22 L-30,-38 h3 L-33,-22 Z', fill: '#fff', opacity: .6 }),
          s('path', { d: 'M-90,-20 H-14 q12,1 14,12 v9 q0,4 -4,4 H-94 q-5,0 -5,-5 v-9 q0,-11 9,-11 Z', fill: M.d3.face(c) }), s('path', { d: 'M-92,-15 q3,-3 8,-3 h64', stroke: '#fff', 'stroke-width': 2.2, 'stroke-opacity': .6, fill: 'none', 'stroke-linecap': 'round' }), s('path', { d: 'M-43,-19 V3', stroke: '#8e2f1c', 'stroke-width': 1.4, opacity: .6 }), s('rect', { x: -56, y: -13, width: 9, height: 2.6, rx: 1.3, fill: '#8e2f1c' }),
          s('rect', { x: -99, y: -1, width: 99, height: 6, rx: 3, fill: '#7d2a1a' }), s('path', { d: 'M-7,-12 q6,1 6,8 h-7 z', fill: '#fff6c2' }), s('rect', { x: -99, y: -13, width: 5, height: 9, rx: 2, fill: '#ff3b30' }), ...wheels);
      }
      const placeCar = (x) => { carX = x; rCar.setAttribute('transform', `translate(${x.toFixed(1)},148)`); wheels.forEach((w) => w.spin(x * 4.6 % 360)); };
      function drawRoadBg() {
        if (bgKey === road.key) return; bgKey = road.key; const sn = bgKey === 'snow', surf = SURF[bgKey];
        M.clear(rBg).append(ART.scene('field', { w: 900, h: 108, ground: 84, seed: 6, trees: 5, clouds: 3, grass: sn ? '#eef5fa' : bgKey === 'wet' ? '#6fb35f' : '#86c96f' }));
        if (bgKey === 'wet') rBg.append(s('rect', { x: 0, y: 0, width: 900, height: 108, fill: '#4c6580', opacity: .28 }));
        rBg.append(s('rect', { x: 0, y: 98, width: 900, height: 9, fill: ART.mat.stone('#cfd9e1') }), s('rect', { x: 0, y: 106, width: 900, height: 78, fill: M.d3.face(surf) }), s('rect', { x: 0, y: 106, width: 900, height: 6, fill: '#0b1a30', opacity: .16 }));
        for (let k = 0; k < 70; k++) rBg.append(s('ellipse', { cx: (k * 137) % 900, cy: 112 + (k * 53) % 68, rx: sn ? 9 : 1.8, ry: sn ? 2.4 : 1, fill: sn ? '#ffffff' : k % 2 ? '#fff' : '#0b1a30', opacity: sn ? .8 : .16 }));
        if (bgKey === 'wet') for (let k = 0; k < 8; k++) rBg.append(s('ellipse', { cx: 70 + k * 112, cy: 120 + (k % 3) * 24, rx: 44, ry: 4.6, fill: ART.mat.glass('#a9d3ee'), opacity: .75 }));
        for (let x = -30; x < 900; x += 46) rBg.append(s('path', { d: `M${x},164 l28,0 l-5,5 l-28,0 Z`, fill: '#fff', opacity: sn ? .6 : .85 }));
        rBg.append(s('rect', { x: 0, y: 184, width: 900, height: 9, fill: M.mixColor(surf, '#0b1a30', .4) }), s('rect', { x: 0, y: 184, width: 900, height: 2, fill: '#fff', opacity: .4 }), s('rect', { x: 0, y: 193, width: 900, height: 33, fill: '#fdfdfd' }));
        for (let m = 0; m <= 300; m += 50) rBg.append(s('line', { x1: X0 + m * PX, y1: 184, x2: X0 + m * PX, y2: 199, stroke: C.ink, 'stroke-width': 2 }), s('text', { x: X0 + m * PX, y: 217, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: C.ink, text: m + ' m' }));
        /* 브레이크 지점: 정지선, 표지, 운전 강사님 */
        const tch = ART.PEOPLE.teacher({ h: 84, pose: 'point', look: .7 }); tch.setAttribute('transform', 'translate(34,103)');
        rBg.append(s('path', { d: `M${X0 + 5},107 h5 L${X0 - 1},184 h-5 Z`, fill: '#ffcf3f' }), ART.shadow(X0 + 7, 104, 10), s('rect', { x: X0 + 5, y: 40, width: 5, height: 64, rx: 2, fill: M.d3.cyl('#8496a6') }), tch,
          s('path', { d: `M${X0 - 6},14 h84 l12,14 l-12,14 h-84 z`, fill: M.d3.face('#ef5b4c'), filter: 'url(#jm-sh)' }), s('text', { x: X0 + 37, y: 34, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#fff', text: '브레이크!' }));
      }
      /* 달려오다가 브레이크를 밟는 장면 */
      function run() {
        if (stopRun || !v) return; const goal = X0 + Math.min(dist(v), 320) * PX, sk = rDyn.querySelector('.sk'); rLab.setAttribute('opacity', 0); sk.setAttribute('width', 0);
        const end = () => { stopRun = null; placeCar(goal); rLab.setAttribute('opacity', 1); ART.burst(roadSvg, goal - 90, 158, { kind: road.key === 'snow' ? 'snow' : road.key === 'wet' ? 'drop' : 'dust', n: 9, spread: 46 }); };
        const t2 = 420 + 1100 * v / 60; stopRun = ART.tween(620, (p) => placeCar(-10 + (X0 + 10) * p), (t) => t, () => { stopRun = ART.tween(t2, (p) => { placeCar(X0 + (goal - X0) * p); sk.setAttribute('width', Math.max(0, carX - X0 - 76)); }, (t) => 1 - (1 - t) ** 2, end); });
      }
      function draw() {
        /* 도로 그림 */
        drawRoadBg(); if (stopRun) { stopRun(); stopRun = null; } rLab.setAttribute('opacity', 1); M.clear(rDyn); M.clear(rLab);
        const d = dist(v), cx = X0 + Math.min(d, 320) * PX; const lx = clamp(cx - 14, 126, 780); let lastX = lx + (d > 320 ? 60 : -18);
        [[2, '2배 속력'], [3, '3배 속력']].forEach(([k, t]) => {
          const dk = dist(k * v); if (!v || dk > 310) return; const fx = X0 + dk * PX;
          rDyn.append(s('line', { x1: fx, y1: 100, x2: fx, y2: 184, stroke: '#fff', 'stroke-width': 6, opacity: .7 }), s('line', { x1: fx, y1: 100, x2: fx, y2: 184, stroke: road.color, 'stroke-width': 3, 'stroke-dasharray': '7 5' }));
          if (fx - lastX > 62) { rLab.append(lb(fx, 92, M.num(dk, 1) + ' m', { c: road.color, sz: 17 }), lb(fx, 181, t, { c: road.color, sz: 15 })); lastX = fx; }
        });
        rDyn.append(s('rect', { class: 'sk', x: X0, y: 155, width: Math.max(0, cx - 76 - X0), height: 5, rx: 2.5, fill: '#0b1a30', opacity: road.key === 'snow' ? .3 : .45 }), s('path', { d: `M${X0},176 H${cx}`, stroke: road.color, 'stroke-width': 6, 'stroke-linecap': 'round' }));
        rLab.append(lb(lx, 92, d > 320 ? '300 m 넘게 미끄러져요!' : `${M.num(d, 1)} m`, { sz: 23, c: road.color, sw: 6 }));
        placeCar(cx);

        /* 그래프 */
        M.clear(graph);
        const neg = mirror;
        const pl = M.plane(graph, { w: 520, h: 440, xmin: -10, xmax: 130, ymin: neg ? -320 : -20, ymax: neg ? 20 : 320, grid: neg ? 1000 : 1000, label: 1000, xl: '속력 x', yl: neg ? '' : '거리 y' });
        for (let k = 20; k <= 120; k += 20) graph.append(s('line', { x1: pl.X(k), y1: 0, x2: pl.X(k), y2: 440, class: 'gl' }), s('text', { x: pl.X(k), y: pl.Y(0) + (neg ? -8 : 18), class: 'tick', 'text-anchor': 'middle', text: k }));
        for (let k = 50; k <= 300; k += 50) { const yy = neg ? -k : k; graph.append(s('line', { x1: 0, y1: pl.Y(yy), x2: 520, y2: pl.Y(yy), class: 'gl' }), s('text', { x: pl.X(0) - 6, y: pl.Y(yy) + 5, class: 'tick', 'text-anchor': 'end', text: M.minus(yy) })); }
        ROADS.forEach((r) => {
          const on = r === road;
          if (on) graph.append(s('path', { d: pl.fpath((x) => (neg ? -1 : 1) * r.a * x * x, 0, 125), fill: 'none', stroke: r.color, 'stroke-width': 14, opacity: .16, 'stroke-linecap': 'round' }));
          graph.append(s('path', { d: pl.fpath((x) => (neg ? -1 : 1) * r.a * x * x, 0, 125), fill: 'none', stroke: r.color, 'stroke-width': on ? 4.5 : 2, opacity: on ? 1 : .35, 'stroke-dasharray': on ? '0' : '6 6' }));
          if (on) graph.append(s('path', { d: pl.fpath((x) => (neg ? -1 : 1) * r.a * x * x, 0, 125), fill: 'none', stroke: '#ffffff', 'stroke-width': 1.3, opacity: .7, transform: 'translate(-1,-1.5)' }));
          const lx = Math.min(122, Math.sqrt(300 / r.a));
          graph.append(s('text', { x: pl.X(lx) - 4, y: pl.Y((neg ? -1 : 1) * r.a * lx * lx) + (neg ? 22 : -8), 'text-anchor': 'end', 'font-size': 15, 'font-weight': 800, fill: r.color, opacity: on ? 1 : .55, text: r.label }));
        });
        const sg = neg ? -1 : 1;
        if (2 * v <= 125) {
          graph.append(s('circle', { cx: pl.X(2 * v), cy: pl.Y(sg * dist(2 * v)), r: 7, fill: '#fff', stroke: road.color, 'stroke-width': 3 }));
          graph.append(s('text', { x: pl.X(2 * v) + 10, y: pl.Y(sg * dist(2 * v)) + 5, 'font-size': 16, 'font-weight': 800, fill: road.color, text: '2배 속력', stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' }));
        }
        graph.append(s('circle', { cx: pl.X(v), cy: pl.Y(sg * dist(v)), r: 9, fill: road.color, stroke: '#fff', 'stroke-width': 3 }));
        graph.append(s('circle', { cx: pl.X(0), cy: pl.Y(0), r: 5, fill: C.ink }));

        /* 비교 카드 */
        const d1 = dist(v), d2 = dist(2 * v), d3 = dist(3 * v);
        M.clear(cmp).append(
          h('div', null, h('small', null, `${v} km/h`), h('b', { style: { color: road.color } }, M.num(d1, 1) + ' m'), h('small', null, '지금 속력')),
          h('div', null, h('small', null, `${2 * v} km/h (2배)`), h('b', null, M.num(d2, 1) + ' m'), h('small', { class: 'good' }, v ? `거리 ${M.num(d2 / d1, 1)}배` : '')),
          h('div', null, h('small', null, `${3 * v} km/h (3배)`), h('b', null, M.num(d3, 1) + ' m'), h('small', { class: 'good' }, v ? `거리 ${M.num(d3 / d1, 1)}배` : '')));
        eq.innerHTML = `${road.label}: ${mirror ? 'y = −' : 'y = '}${M.num(road.a, 3)}x<sup>2</sup>`;
        note.innerHTML = mirror
          ? '거리를 <b>아래쪽(−)</b>으로 재어 그리면 y = −ax<sup>2</sup>: 같은 포물선이 x축에 대칭으로 뒤집혀 <b>위로 볼록</b>해져요.'
          : `a = ${M.num(road.a, 3)}. 길이 미끄러울수록 a가 커지고 그래프의 <b>폭이 좁아져요</b>. 어느 길이든 속력 2배 → 거리 <b>4배</b>!`;
      }
      const sl = M.slider({ label: '속력 x (km/h)', min: 0, max: 60, step: 5, value: v, onInput: (x) => { v = x; draw(); } });
      el.append(
        h('div', { class: 'ctrls' }, M.seg(ROADS.map((r) => ({ label: r.label, value: r.key })), road.key, (k) => { road = ROADS.find((r) => r.key === k); draw(); }), sl.el, M.btn('달려와서 멈추기 ▶', run, 'primary')),
        h('div', { class: 'u4-road' }, roadSvg),
        h('div', { class: 'row', style: { marginTop: '14px' } },
          h('div', { class: 'svgbox', style: { flex: '1 1 380px', maxWidth: '560px' } }, graph),
          h('div', { class: 'col' }, eq, cmp, note,
            h('div', { class: 'ctrls' }, M.btn('아래쪽으로 재기 (y = −ax²)', (e) => { mirror = !mirror; e.currentTarget.classList.toggle('on', mirror); draw(); })),
            M.info('표에서 규칙을 먼저 찾아보게 하세요. "2배 → 4배, 3배 → 9배"를 학생이 말하면 그게 바로 x²의 신호예요.'))));
      draw();
      return () => { if (stopRun) stopRun(); };
    },
  });

  /* ---------------- 3. 분수대 물줄기 옮기기: 평행이동 ---------------- */
  M.reg('u4a3', {
    unit: U, sec: 2, page: 121, kind: 'op', title: '분수대 노즐을 옮기면 물줄기는?',
    scene: { icon: '⛲', tag: '광장 음악 분수', html: '음악 분수의 노즐은 레일을 따라 <b>좌우로 움직이고</b>, 수압을 바꿔 <b>위아래로</b> 물줄기 높이를 바꿀 수 있어요. 노즐 모양이 같으면 물줄기 모양도 똑같아요.', q: '물줄기 꼭대기를 별 조명 위치로 옮기면, 물줄기의 식은 어떻게 바뀔까?' },
    concept: `<ul><li>y = ax<sup>2</sup> + q : y축 방향으로 q만큼 평행이동 → 꼭짓점 (0, q)</li><li>y = a(x − p)<sup>2</sup> : x축 방향으로 p만큼 평행이동 → 꼭짓점 (p, 0), 축 x = p</li><li>y = a(x − p)<sup>2</sup> + q : 꼭짓점 <b>(p, q)</b>, 축의 방정식 <b>x = p</b></li></ul><p>평행이동해도 <b>모양(a)은 그대로</b>예요. 같은 노즐이면 어디로 옮겨도 물줄기 모양이 같은 것과 같아요. 주의! (x − 3)<sup>2</sup>은 오른쪽으로 3, (x + 3)<sup>2</sup>은 왼쪽으로 3이에요.</p>`,
    mount(el) {
      let a = -0.5, p = 0, q = 0, mode = 'both', T = null, hits = 0, vis = { a: -0.5, p: 0, q: 0 }, stopT = null;
      const W = 580, H = 520;
      const svg = M.svg(W, H);
      const base = s('g'), layer = s('g');
      svg.append(base, layer);
      const pl = M.plane(base, { w: W, h: H, xmin: -6, xmax: 6, ymin: -6, ymax: 7, grid: 1, label: 1 });
      svg.append(s('defs', null, s('marker', { id: 'u4arw', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: C.gold })),
        s('linearGradient', { id: 'u4water', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#e3f5ff' }), s('stop', { offset: 1, 'stop-color': '#3d9bd3' })),
        s('radialGradient', { id: 'u4pool', cx: .5, cy: .35, r: .7 }, s('stop', { offset: 0, 'stop-color': '#bfe6fa' }), s('stop', { offset: .7, 'stop-color': '#5fb1de' }), s('stop', { offset: 1, 'stop-color': '#2f7fb3' })),
        s('radialGradient', { id: 'u4glow', cx: .5, cy: .5, r: .5 }, s('stop', { offset: 0, 'stop-color': '#fff3b8', 'stop-opacity': .9 }), s('stop', { offset: 1, 'stop-color': '#f3c64a', 'stop-opacity': 0 }))));
      const handle = s('circle', { r: 14, class: 'handle', stroke: C.alt });
      svg.append(handle);
      const info = h('div', { class: 'col', style: { gap: '8px' } });
      const goal = h('div', { class: 'u4-big' });
      function newTarget() {
        let np, nq;
        do { np = mode === 'q' ? 0 : M.rand(-4, 4); nq = mode === 'p' ? 0 : M.rand(-3, 5); } while (np === p && nq === q);
        T = { p: np, q: nq }; glide(); const st = layer.querySelector('.u4star'); if (st) ART.pop(st);
      }
      /* 물줄기가 새 자리로 미끄러진다 */
      function glide() {
        if (stopT) stopT(); stopT = null; if (mode === 'q') p = 0; if (mode === 'p') q = 0; const o = { ...vis };
        if (o.a === a && o.p === p && o.q === q) { draw(); return; }
        stopT = ART.tween(260, (t) => { vis = { a: o.a + (a - o.a) * t, p: o.p + (p - o.p) * t, q: o.q + (q - o.q) * t }; draw(); }, 'out', () => { stopT = null; });
      }
      function star(cx, cy, r) { let d = ''; for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r, t = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(t)).toFixed(1) + ',' + (cy + rr * Math.sin(t)).toFixed(1); } return d + 'Z'; }
      function draw() {
        const Sp = p, Sq = q, lit = T && p === T.p && q === T.q; M.clear(layer);
        { const { a, p, q } = vis;
        /* 기준 물줄기 */
        layer.append(s('path', { d: pl.fpath((x) => a * x * x), fill: 'none', stroke: C.gray, 'stroke-width': 3, 'stroke-dasharray': '7 6' }));
        layer.append(s('text', { x: pl.X(0) - 10, y: pl.Y(0) - 10, 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: '#6d8193', text: '기준 노즐' }));
        /* 물받이 수조: 물줄기가 떨어지는 곳에 놓인 타원형 연못 */
        {
          const lvl = -5.5, gap = (lvl - q) / a;
          const dx = gap > 0 ? Math.sqrt(gap) : 1;
          const ux = pl.X(1) - pl.X(0);
          const rx = Math.min(Math.max(dx * ux + 34, 70), 300), cxp = pl.X(p), cyp = pl.Y(lvl);
          layer.append(s('ellipse', { cx: cxp + 5, cy: cyp + 15, rx: rx + 14, ry: 22, fill: 'url(#ja-gsh)', opacity: .8 }),
            s('rect', { x: cxp - rx - 6, y: cyp, width: 2 * rx + 12, height: 12, fill: ART.mat.stone('#b3c4d2') }),
            s('ellipse', { cx: cxp, cy: cyp + 12, rx: rx + 6, ry: 18, fill: ART.mat.stone('#b3c4d2') }), s('ellipse', { cx: cxp, cy: cyp, rx: rx + 6, ry: 18, fill: M.d3.face('#e3edf4') }),
            s('ellipse', { cx: cxp, cy: cyp + 1, rx: rx - 4, ry: 12, fill: 'url(#u4pool)', opacity: .95 }),
            s('ellipse', { cx: cxp - rx * .3, cy: cyp - 3, rx: rx * .35, ry: 3, fill: '#ffffff', opacity: .55 }));
          if (gap > 0) [-1, 1].forEach((sg) => { const sx = pl.X(p + sg * dx); layer.append(s('ellipse', { cx: sx, cy: cyp, rx: 16, ry: 4.5, fill: 'none', stroke: '#ffffff', 'stroke-width': 2, opacity: .85 }), s('ellipse', { cx: sx, cy: cyp, rx: 26, ry: 7, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.2, opacity: .5 })); });
        }
        if (T) layer.append(s('circle', { cx: pl.X(T.p), cy: pl.Y(T.q), r: lit ? 58 : 30, fill: 'url(#u4glow)', 'data-d3': '1', class: lit ? 'ja-glow' : '' }),
          s('path', { d: star(pl.X(T.p) + 1.5, pl.Y(T.q) + 3, 17), fill: '#8a5a12', opacity: .35 }),
          s('path', { class: 'u4star', d: star(pl.X(T.p), pl.Y(T.q), lit ? 21 : 17), fill: M.d3.face(lit ? '#ffd52e' : '#f7d667'), stroke: C.gold, 'stroke-width': 2 }));
        layer.append(s('line', { x1: pl.X(p), y1: 0, x2: pl.X(p), y2: H, stroke: C.main, 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
        if (p || q) layer.append(s('line', { x1: pl.X(0), y1: pl.Y(0), x2: pl.X(p), y2: pl.Y(q), stroke: C.gold, 'stroke-width': 3, 'marker-end': 'url(#u4arw)' }));
        /* 물줄기: 굵은 반투명 + 물방울 */
        const fn = (x) => a * (x - p) ** 2 + q;
        /* 물줄기: 바깥 물기둥(반투명 그라디언트) + 중심선 + 빛 반사 */
        layer.append(s('path', { d: pl.fpath(fn), fill: 'none', stroke: '#2f6f9f', 'stroke-width': 18, opacity: .12, 'stroke-linecap': 'round', transform: 'translate(3,5)' }));
        layer.append(s('path', { d: pl.fpath(fn), fill: 'none', stroke: 'url(#u4water)', 'stroke-width': 16, opacity: .6, 'stroke-linecap': 'round' }));
        layer.append(s('path', { d: pl.fpath(fn), fill: 'none', stroke: C.alt, 'stroke-width': 4.5 }));
        layer.append(s('path', { d: pl.fpath(fn), fill: 'none', stroke: '#ffffff', 'stroke-width': 2, opacity: .85, transform: 'translate(-2,-3)', 'stroke-linecap': 'round' }));
        for (let k = -3; k <= 3; k++) { const xx = p + k * 0.9; const yy = fn(xx); if (yy > -6) layer.append(s('circle', { cx: pl.X(xx), cy: pl.Y(yy), r: 5, fill: '#9fd8f5', stroke: '#ffffff', 'stroke-width': 1.5 })); }
        for (let k = 0; k < 10; k++) { const xx = p + (k % 2 ? 1 : -1) * (1.2 + (k >> 1) * 0.7); const yy = fn(xx) + 0.35 + (k % 3) * 0.12; if (yy > -5.6) layer.append(s('circle', { cx: pl.X(xx) + (k % 2 ? 6 : -6), cy: pl.Y(yy), r: 2.5, fill: '#bfe6fa', opacity: .85 })); }
        layer.append(s('text', { x: pl.X(p) + 8, y: 20, 'font-size': 16, 'font-weight': 800, fill: C.main, text: `축 x = ${M.num(Sp)}`, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' }));
        handle.setAttribute('cx', pl.X(p)); handle.setAttribute('cy', pl.Y(q));
        layer.append(s('text', { x: pl.X(p) + 18, y: pl.Y(q) - 14, 'font-size': 18, 'font-weight': 800, fill: C.alt, text: `꼭대기 (${M.num(Sp)}, ${M.num(Sq)})`, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' })); }
        M.clear(info).append(
          h('div', { class: 'eq', style: { color: C.alt }, text: vform(a, p, q) }),
          h('div', { class: 'big', html: `기준 물줄기 y = ${aTxt(a)}x<sup>2</sup>을<br>x축 방향으로 <b style="color:${C.gold}">${M.num(p)}</b>, y축 방향으로 <b style="color:${C.gold}">${M.num(q)}</b>만큼 평행이동` }),
          h('div', { class: 'muted', html: '물줄기 모양(폭)은 그대로, 꼭대기 위치만 바뀌어요.' }));
        if (T) {
          const ok = p === T.p && q === T.q;
          goal.innerHTML = ok ? `<span class="good">별 조명에 딱 맞았어요!</span> 성공 ${hits}번` : `별 조명 위치 <b>(${T.p}, ${T.q})</b>로 꼭대기를 옮겨요 · 성공 ${hits}번`;
        }
      }
      M.drag(svg, handle, (pt) => {
        const np = clamp(Math.round(pl.ix(pt.x)), -5, 5), nq = clamp(Math.round(pl.iy(pt.y)), -5, 6);
        const before = T && p === T.p && q === T.q;
        if (np === p && nq === q) return; if (mode !== 'q') p = np; if (mode !== 'p') q = nq;
        glide();
        if (T && !before && p === T.p && q === T.q) { hits++; M.cheer('조명 성공!'); ART.win(svg, pl.X(T.p), pl.Y(T.q)); ART.burst(svg, pl.X(T.p), pl.Y(T.q), { kind: 'drop', n: 14, spread: 90 }); draw(); }
      });
      el.append(
        h('div', { class: 'ctrls' },
          M.seg([{ label: '수압만 (위아래)', value: 'q' }, { label: '레일만 (좌우)', value: 'p' }, { label: '둘 다', value: 'both' }], mode, (m) => { mode = m; p = 0; q = 0; newTarget(); }),
          h('span', { class: 'muted' }, '파란 점(물줄기 꼭대기)을 끌어 보세요')),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 400px', maxWidth: '620px' } }, svg),
          h('div', { class: 'col' },
            M.seg([{ label: '가는 노즐 (a = −2)', value: -2 }, { label: '보통 (a = −1)', value: -1 }, { label: '넓은 노즐 (a = −½)', value: -0.5 }], a, (v) => { a = v; glide(); }),
            info, goal, M.btn('새 별 조명 ▶', newTarget, 'primary'))));
      newTarget();
      return () => { if (stopT) stopT(); };
    },
  });

  /* ---------------- 4. 농구 슛 궤적 ---------------- */
  M.reg('u4a4', {
    unit: U, sec: 2, page: 133, kind: 'game', title: '슛 궤적의 꼭짓점을 찾아라',
    scene: { icon: '🏀', tag: '체육관 자유투', html: '던진 공은 포물선을 그려요. 가장 높은 지점이 <b>꼭짓점</b>이에요. 손을 떠나는 위치는 (0, 2)로 정해져 있고, 골대 높이는 3.05 m예요.', q: '공이 골대에 쏙 들어가려면 꼭짓점을 어디에 두어야 할까? 들어가는 꼭짓점은 하나뿐일까?' },
    concept: `<p>공의 궤적은 <b>y = a(x − p)<sup>2</sup> + q</b> (a &lt; 0) 꼴이에요.</p><ul><li><b>(p, q)</b>: 가장 높은 점(꼭짓점), x = p: 대칭축</li><li>a: 볼록한 방향과 폭. 손 위치 (0, 2)를 지나야 하므로 2 = a·p<sup>2</sup> + q 에서 a가 정해져요.</li><li>꼭짓점보다 오른쪽(x &gt; p)에서는 공이 <b>내려오는 중</b>이에요. 골대는 내려올 때 통과해야 들어가요.</li></ul><p>성공한 꼭짓점들을 모아 보면, 들어가는 궤적이 하나가 아니라 <b>여러 개</b>라는 것을 알 수 있어요.</p>`,
    mount(el) {
      const W = 640, H = 420;
      const svg = M.svg(W, H);
      const pl = { xmin: -0.6, xmax: 9.4, ymin: -0.4, ymax: 6.2 };
      const X = (x) => (x - pl.xmin) / (pl.xmax - pl.xmin) * W, Y = (y) => H - (y - pl.ymin) / (pl.ymax - pl.ymin) * H;
      const ix = (px) => pl.xmin + px / W * (pl.xmax - pl.xmin), iy = (py) => pl.ymin + (H - py) / H * (pl.ymax - pl.ymin);
      const HY = 3.05, SX = 0, SY = 2;
      let hoop = 6, p = 3, q = 4.5, score = 0, shots = 0, wins = [], anim = null;
      const room = s('g'), bg = s('g'), netG = s('g'), whoG = s('g'), layer = s('g'), ballG = s('g');
      svg.setAttribute('viewBox', `-34 0 ${W + 34} ${H}`);
      room.append(ART.scene('gym', { x: -34, w: W + 34, h: H, ground: Y(0) - 4, window: false }), s('path', { d: `M-34,${Y(0) - 74} H${W}`, stroke: '#8fc1e6', 'stroke-width': 9, opacity: .5 }));
      const who = ART.PEOPLE.minjun({ h: 142, pose: 'up', look: .8 }); whoG.append(who);
      const whoAt = (up) => whoG.setAttribute('transform', `translate(${X(0) - 22},${Y(0) + 6 - up})`); whoAt(0);
      const ball = s('g'), seams = s('g'), shadowE = M.d3.shadow(X(0), Y(0) + 6, 14, 4, .35);
      seams.append(s('path', { d: 'M-12,0 H12 M0,-12 V12 M-8,-9 Q-2.5,0 -8,9 M8,-9 Q2.5,0 8,9', fill: 'none', stroke: '#5a2a0c', 'stroke-width': 1.4 }));
      ball.append(s('circle', { r: 12, fill: M.d3.ball('#ee7d2f'), 'data-d3': 1 }), seams, s('ellipse', { cx: -4, cy: -5, rx: 4, ry: 2.5, fill: '#fff', opacity: .4 })); ballG.append(shadowE, ball);
      const place = (bx, by) => { ball.setAttribute('transform', `translate(${X(bx).toFixed(1)},${Y(by).toFixed(1)})`); seams.setAttribute('transform', `rotate(${(bx * 140).toFixed(0)})`); shadowE.setAttribute('cx', X(bx).toFixed(1)); shadowE.setAttribute('opacity', Math.max(.12, .6 - Math.max(0, by) * .08).toFixed(2)); };
      svg.append(room, bg, whoG, layer, ballG, netG);
      const handle = s('circle', { r: 14, class: 'handle', stroke: C.main });
      svg.append(handle);
      const info = h('div', { class: 'col', style: { gap: '8px' } });
      const res = h('div', { class: 'fb', style: { textAlign: 'left', minHeight: '64px' } });
      const aOf = () => (SY - q) / ((SX - p) ** 2);
      const f = (x) => aOf() * (x - p) ** 2 + q;
      function drawBg() {
        M.clear(bg);
        M.clear(netG);
        for (let x = 0; x <= 9; x++) { bg.append(s('line', { x1: X(x), y1: 0, x2: X(x), y2: Y(0), class: 'gl' })); bg.append(s('text', { x: X(x), y: Y(0) + 18, class: 'tick', 'text-anchor': 'middle', text: x })); }
        for (let y = 1; y <= 6; y++) { bg.append(s('line', { x1: 0, y1: Y(y), x2: W, y2: Y(y), class: 'gl' })); bg.append(s('text', { x: X(0) - 6, y: Y(y) + 5, class: 'tick', 'text-anchor': 'end', text: y })); }
        bg.append(s('text', { x: W - 8, y: Y(0) - 8, class: 'axl', 'text-anchor': 'end', text: '거리 (m)' }), s('text', { x: X(0) + 8, y: 18, class: 'axl', text: '높이 (m)' }));
        /* 골대: 받침대 상자, 원기둥 기둥, 두께 있는 백보드, 앞뒤가 보이는 림과 그물 */
        const PX0 = X(hoop + 0.55);
        bg.append(M.d3.shadow(PX0 + 6, Y(0) + 5, 34, 6, .32));
        bg.append(M.d3.box(PX0 - 16, Y(0) - 14, 32, 14, 9, '#5f6266'));
        bg.append(s('rect', { x: PX0 - 4.5, y: Y(3.9), width: 9, height: Y(0) - 14 - Y(3.9), fill: M.d3.cyl('#7d8186') }));
        bg.append(M.d3.box(X(hoop + 0.4), Y(3.9), 10, Y(2.9) - Y(3.9), 9, '#f4f9fd'));
        bg.append(s('rect', { x: X(hoop + 0.4) + 2, y: Y(3.55), width: 6, height: Y(3.1) - Y(3.55), fill: 'none', stroke: '#e0592a', 'stroke-width': 1.5 }));
        const RX = (X(hoop + 0.23) - X(hoop - 0.23)) / 2, RCX = X(hoop), RCY = Y(HY);
        bg.append(s('rect', { x: RCX + RX - 2, y: RCY - 3, width: X(hoop + 0.4) - (RCX + RX) + 3, height: 6, fill: M.d3.face('#c44d22') }));
        bg.append(s('path', { d: `M${RCX - RX},${RCY} A${RX},5 0 0 1 ${RCX + RX},${RCY}`, fill: 'none', stroke: '#9a3a17', 'stroke-width': 4 }));
        { let nd = ''; const nb = Y(HY - 0.45); for (let k = 0; k <= 6; k++) { const t = k / 6, x1 = RCX - RX + 2 * RX * t, x2 = RCX - RX * .6 + 1.2 * RX * t; nd += `M${x1},${RCY + 2} L${x2},${nb} `; } nd += `M${RCX - RX * .8},${RCY + 10} H${RCX + RX * .8} M${RCX - RX * .7},${RCY + 20} H${RCX + RX * .7}`; netG.append(s('path', { d: nd, fill: 'none', stroke: '#8197a9', 'stroke-width': 1.7 })); }
        netG.append(s('path', { d: `M${RCX - RX},${RCY} A${RX},5 0 0 0 ${RCX + RX},${RCY}`, fill: 'none', stroke: '#e86a33', 'stroke-width': 5, 'stroke-linecap': 'round' }));
        bg.append(s('text', { x: X(hoop + 0.55), y: Y(3.9) - 10, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#c8441a', text: `골대 (${M.num(hoop)}, 3.05)`, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' }));
      }
      function draw() {
        M.clear(layer);
        const a = aOf();
        wins.forEach((w) => layer.append(s('circle', { cx: X(w.p), cy: Y(w.q), r: 6, fill: C.good, opacity: .75 })));
        layer.append(s('line', { x1: X(p), y1: Y(q), x2: X(p), y2: Y(0), stroke: C.main, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }));
        let d = '';
        for (let i = 0; i <= 200; i++) { const x = SX + (9.3 - SX) * i / 200, y = f(x); if (y < -0.3) break; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ',' + Y(y).toFixed(1); }
        layer.append(s('path', { d, fill: 'none', stroke: C.main, 'stroke-width': 11, opacity: .12, 'stroke-linecap': 'round' }));
        layer.append(s('path', { d, fill: 'none', stroke: C.main, 'stroke-width': 3, 'stroke-dasharray': '9 7' }));
        layer.append(s('circle', { cx: X(SX), cy: Y(SY), r: 6, fill: C.ink }));
        handle.setAttribute('cx', X(p)); handle.setAttribute('cy', Y(q));
        layer.append(s('text', { x: X(p) + 16, y: Y(q) - 12, 'font-size': 17, 'font-weight': 800, fill: C.main, text: `꼭짓점 (${M.num(p, 1)}, ${M.num(q, 1)})`, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' }));
        M.clear(info).append(
          h('div', { class: 'eq', style: { color: C.main }, text: `y = ${M.num(a, 2)}(x − ${M.num(p, 1)})² + ${M.num(q, 1)}` }),
          h('div', { class: 'muted', html: `손 위치 (0, 2)를 지나도록 a = ${M.num(a, 2)}가 자동으로 정해져요.<br>골대 위치 x = ${M.num(hoop)}에서 공의 높이: <b>${M.num(f(hoop), 2)} m</b>` }),
          h('div', { class: 'u4-big' }, `성공 ${score} / 슛 ${shots}`));
      }
      function judge() {
        const yh = f(hoop), down = hoop > p;
        if (Math.abs(yh - HY) <= 0.15 && down) return { ok: true, msg: '<b class="g">골인!</b> 꼭대기를 지나 <b>내려오면서</b> 골대를 통과했어요.' };
        if (Math.abs(yh - HY) <= 0.15) return { ok: false, msg: '<b class="r">림에 맞았어요.</b> 높이는 맞았지만 공이 아직 <b>올라가는 중</b>(꼭짓점보다 왼쪽)이에요.' };
        if (yh > HY) return { ok: false, msg: `<b class="r">너무 높아요.</b> 골대에서 공 높이가 ${M.num(yh, 2)} m예요.` };
        return { ok: false, msg: `<b class="r">짧아요.</b> 골대에서 공 높이가 ${M.num(yh, 2)} m예요.` };
      }
      function shoot() {
        if (anim) return;
        shots++;
        const r = judge(), endX = r.ok ? hoop : 9.3; let x = 0; place(SX, SY); who.pose('up').face('smile');
        ART.tween(420, (t) => whoAt(Math.sin(Math.PI * t) * 20), (t) => t);
        /* 떨어진 공이 바닥에서 튄다 */
        const fall = (bx, by) => { let vy = 0, px = bx, py = by, n = 0; anim = setInterval(() => { vy -= .012; py += vy; px += r.ok ? .006 : .015; if (py < .19) { py = .19; vy = -vy * .6; if (++n > 3) { clearInterval(anim); anim = null; } } place(Math.min(px, 9.1), py); }, 16); };
        const step = () => {
          x += 0.09;
          const y = f(x);
          if (x < endX && y >= 0.19) { place(x, y); return; }
          clearInterval(anim); anim = null;
          if (r.ok) { score++; wins.push({ p, q }); M.cheer('골인!'); who.pose('cheer').face('happy'); ART.nudge(netG.firstChild); ART.burst(svg, X(hoop), Y(HY), { kind: 'confetti', n: 22, spread: 110 }); fall(hoop, HY); }
          else { M.cheer('아깝다!', 'bad'); who.face('wow'); fall(Math.min(x, 9.1), Math.max(.19, y)); }
          res.innerHTML = r.msg; draw();
        };
        anim = setInterval(step, 16);
      }
      M.drag(svg, handle, (pt) => {
        p = clamp(Math.round(ix(pt.x) * 10) / 10, 0.8, 8); q = clamp(Math.round(iy(pt.y) * 10) / 10, 2.3, 6);
        rest(); res.innerHTML = ''; draw();
      });
      function rest() { if (anim) { clearInterval(anim); anim = null; } place(SX, SY); who.pose('up').face('smile'); }
      function newHoop() { hoop = M.pick([4.5, 5, 5.5, 6, 6.5, 7, 7.5]); wins = []; rest(); res.innerHTML = ''; drawBg(); draw(); }
      el.append(
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 440px', maxWidth: '700px' } }, svg),
          h('div', { class: 'col' }, info, res,
            h('div', { class: 'ctrls' }, M.btn('슛!', shoot, 'primary lg'), M.btn('골대 옮기기', newHoop)),
            M.info('빨간 점(꼭짓점)을 끌어 궤적을 정한 뒤 슛! 초록 점은 성공한 꼭짓점이에요. 여러 개 모이면 "들어가는 방법이 하나뿐일까?"를 이야기해 보세요.'))));
      newHoop();
      return () => { if (anim) clearInterval(anim); };
    },
  });

  /* ---------------- 5. 매점 가격 정하기: 표준형으로 바꾸기 ---------------- */
  const shopSteps = [
    ['y = (10 + x)(20 − x)', '가격 (10 + x)백 원 × 판매량 (20 − x)십 개 → 매출 y천 원'],
    ['y = −x² + 10x + 200', '전개해서 정리했어요. 이차함수!'],
    ['y = −(x² − 10x) + 200', 'x²의 계수 −1로 앞의 두 항을 묶어요 (부호 주의)'],
    ['y = −(x² − 10x <b class="badc">+ 25 − 25</b>) + 200', '−10의 절반 −5, 그 제곱 25를 더하고 빼요'],
    ['y = −(x − 5)² + 25 + 200', '−(−25) = +25 를 괄호 밖으로'],
    ['y = −(x − 5)² + 225', '꼭짓점 (5, 225): x = 5일 때 매출 최대 225천 원'],
  ];
  const ballSteps = [
    ['y = −5x² + 20x + 1', 'x초 뒤 공의 높이 y m (손 높이 1 m에서 위로 던짐)'],
    ['y = −5(x² − 4x) + 1', '−5로 앞의 두 항을 묶어요'],
    ['y = −5(x² − 4x <b class="badc">+ 4 − 4</b>) + 1', '−4의 절반 −2, 그 제곱 4'],
    ['y = −5(x − 2)² + 20 + 1', '−4를 꺼낼 때 −5를 곱해요: (−5) × (−4) = +20'],
    ['y = −5(x − 2)² + 21', '꼭짓점 (2, 21): 2초 뒤 가장 높은 21 m'],
  ];
  M.reg('u4a5', {
    unit: U, sec: 3, page: 134, kind: 'step', title: '매점 아이스크림, 얼마에 팔까?',
    scene: { icon: '🍦', tag: '학교 매점', html: '매점에서 1000원짜리 아이스크림이 하루 200개 팔려요. 조사해 보니 <b>100원 올릴 때마다 10개씩 덜 팔려요</b>. 비싸게 팔면 한 개당 이익은 크지만 손님이 줄어요.', q: '하루 매출이 가장 많아지는 가격은 얼마일까? 식만 보고 바로 알 수 있을까?' },
    concept: `<p>y = ax<sup>2</sup> + bx + c 를 <b>완전제곱식을 이용해 y = a(x − p)<sup>2</sup> + q</b> 꼴로 바꾸면 꼭짓점 (p, q)가 바로 보여요.</p><ul><li>a &lt; 0이면 위로 볼록 → x = p일 때 <b>최댓값 q</b></li><li>a &gt; 0이면 아래로 볼록 → x = p일 때 <b>최솟값 q</b></li><li>y축과 만나는 점은 (0, c)</li></ul><p>매점 문제: y = −(x − 5)<sup>2</sup> + 225 → 500원 올린 <b>1500원</b>일 때 매출이 22만 5천 원으로 가장 많아요.</p>`,
    mount(el) {
      let x = 0;
      el.classList.add('u4-fit');
      const shopSvg = M.svg(460, 360);
      /* 매점 진열대: 아이스크림 하나가 하루 10개 */
      const stall = M.svg(520, 236), cones = [], jiu = ART.PEOPLE.jiu({ h: 128, pose: 'hold' }), jG = s('g', { transform: 'translate(64,196)' }), priceT = s('text', { x: 64, y: 204, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#a8321f' }); let best5 = false; jG.append(jiu);
      stall.append(ART.scene('room', { w: 520, h: 236, ground: 190, window: false, wall: '#dff1fb' }), jG, s('rect', { x: 126, y: 50, width: 376, height: 146, rx: 12, fill: M.d3.face('#ffffff'), filter: 'url(#jm-sh-lg)' }), s('rect', { x: 136, y: 60, width: 356, height: 118, rx: 8, fill: M.d3.face('#cfeafa') }));
      for (let i = 0; i < 9; i++) stall.append(s('path', { d: `M${118 + i * 44},26 h44 v22 q-22,16 -44,0 z`, fill: M.d3.face(i % 2 ? '#ffffff' : '#ff8a7a') })); stall.append(s('rect', { x: 118, y: 20, width: 396, height: 8, rx: 4, fill: M.d3.face('#e2694e') }));
      [114, 170].forEach((y) => stall.append(s('rect', { x: 136, y, width: 356, height: 7, rx: 3, fill: M.d3.face('#a9cfe6') })));
      for (let i = 0; i < 20; i++) { const g = s('g', { transform: `translate(${156 + (i % 10) * 35},${i < 10 ? 114 : 170})`, class: 'u4-cone' }), c = ['#ffb3c1', '#fff0cf', '#a9e3c5', '#c9a27e'][i % 4]; g.append(s('path', { d: 'M-8,-26 H8 L0,-1 Z', fill: M.d3.face('#dfa45c') }), s('path', { d: 'M-5,-24 L3,-8 M5,-24 L-3,-8', stroke: '#a86f30', 'stroke-width': 1, opacity: .6 }), s('circle', { cy: -32, r: 10.5, fill: M.d3.ball(c), 'data-d3': 1 })); cones.push(g); stall.append(g); }
      stall.append(s('rect', { x: 14, y: 178, width: 100, height: 38, rx: 9, fill: M.d3.face('#fff3c9'), filter: 'url(#jm-sh)' }), priceT, s('text', { x: 314, y: 218, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: '#3b2a18', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', text: '아이스크림 그림 1개 = 하루 판매 10개' }));
      const rev = h('div', { class: 'u4-rev' });
      function drawShop() {
        const price = 1000 + 100 * x, cnt = 200 - 10 * x, y = (10 + x) * (20 - x);
        M.clear(rev).append(
          h('div', null, h('small', null, '가격'), h('b', null, price.toLocaleString() + '원')),
          h('div', null, h('small', null, '하루 판매량'), h('b', null, cnt + '개')),
          h('div', null, h('small', null, '하루 매출'), h('b', { style: { color: C.main } }, (price * cnt).toLocaleString() + '원')));
        priceT.textContent = price.toLocaleString() + '원'; cones.forEach((g, i) => g.classList.toggle('off', i >= 20 - x));
        jiu.face(x === 5 ? 'happy' : x > 13 ? 'sad' : 'smile').pose(x === 5 ? 'cheer' : 'hold'); if (x === 5 && !best5) ART.burst(stall, 64, 80, { kind: 'star', n: 12, spread: 80 }); best5 = x === 5;
        M.clear(shopSvg);
        const pl = M.plane(shopSvg, { w: 460, h: 360, xmin: -1.8, xmax: 21, ymin: -40, ymax: 270, grid: 1000, label: 1000, xl: ' ', yl: '매출 y(천 원)' });
        shopSvg.append(s('text', { x: 452, y: pl.Y(0) + 38, class: 'axl', 'text-anchor': 'end', text: '올린 횟수 x' }));
        for (let k = 0; k <= 20; k += 5) shopSvg.append(s('text', { x: pl.X(k), y: pl.Y(0) + 18, class: 'tick', 'text-anchor': 'middle', text: k }));
        for (let k = 50; k <= 250; k += 50) shopSvg.append(s('line', { x1: 0, y1: pl.Y(k), x2: 460, y2: pl.Y(k), class: 'gl' }), s('text', { x: pl.X(0) - 6, y: pl.Y(k) + 5, class: 'tick', 'text-anchor': 'end', text: k }));
        /* 매출 막대: 원기둥 음영으로 세운 기둥 */
        for (let k = 0; k <= 20; k++) { const yy = (10 + k) * (20 - k), on = k === x; shopSvg.append(s('rect', { x: pl.X(k) - (on ? 6 : 4.5), y: pl.Y(yy), width: on ? 12 : 9, height: Math.max(0, pl.Y(0) - pl.Y(yy)), rx: on ? 6 : 4.5, fill: M.d3.cyl(on ? '#e0866a' : '#c5dbeb'), opacity: on ? 1 : .8 })); }
        for (let k = 0; k <= 20; k++) { const yy = (10 + k) * (20 - k); shopSvg.append(s('circle', { cx: pl.X(k), cy: pl.Y(yy), r: k === x ? 9 : 4, fill: k === x ? C.main : C.gray, stroke: k === x ? '#fff' : 'none', 'stroke-width': 3 })); }
        shopSvg.append(s('text', { x: pl.X(x) + (x > 14 ? -12 : 12), y: pl.Y(y) - 20, 'text-anchor': x > 14 ? 'end' : 'start', 'font-size': 19, 'font-weight': 800, fill: C.main, text: `${y}천 원`, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' }));
      }
      const sl = M.slider({ label: '100원씩 올린 횟수 x', min: 0, max: 20, value: 0, onInput: (v) => { x = v; drawShop(); } });
      const mk = (title, steps, fn, vx, vy, box) => ({
        title,
        steps: steps.map(([t, n], i) => ({ html: t, note: n })),
        onStep(si, side) {
          const svg = M.svg(440, 380);
          const pl = M.plane(svg, box);
          const last = steps.length - 1;
          if (si >= last) {
            svg.append(s('path', { d: pl.fpath(fn, box.x0, box.x1), fill: 'none', stroke: C.main, 'stroke-width': 14, opacity: .15, 'stroke-linecap': 'round' }));
            svg.append(s('path', { d: pl.fpath(fn, box.x0, box.x1), fill: 'none', stroke: C.main, 'stroke-width': 4 }));
            svg.append(s('path', { d: pl.fpath(fn, box.x0, box.x1), fill: 'none', stroke: '#ffffff', 'stroke-width': 1.3, opacity: .7, transform: 'translate(-1,-1.5)' }));
            svg.append(M.d3.shadow(pl.X(vx), pl.Y(0) + 2, 22, 4, .25));
            svg.append(s('line', { x1: pl.X(vx), y1: 0, x2: pl.X(vx), y2: 380, stroke: C.alt, 'stroke-dasharray': '5 5', 'stroke-width': 2 }));
            svg.append(s('circle', { cx: pl.X(vx), cy: pl.Y(vy), r: 9, fill: C.alt }), s('text', { x: pl.X(vx) + 12, y: pl.Y(vy) + 24, 'font-size': 17, 'font-weight': 800, fill: C.alt, text: `꼭짓점 (${vx}, ${vy})` }));
          } else svg.append(s('text', { x: 220, y: 190, 'text-anchor': 'middle', 'font-size': 20, fill: '#859db2', 'font-weight': 800, text: '꼭짓점을 찾으면 그래프가 나타나요' }));
          M.clear(side).append(h('div', { class: 'svgbox' }, svg));
        },
      });
      const st = M.stepper([
        mk('매점 매출', shopSteps, (t) => (10 + t) * (20 - t), 5, 225, { w: 440, h: 380, xmin: -2, xmax: 21, ymin: -20, ymax: 260, grid: 50, label: 50, x0: 0, x1: 20 }),
        mk('던진 공의 높이', ballSteps, (t) => -5 * t * t + 20 * t + 1, 2, 21, { w: 440, h: 380, xmin: -0.5, xmax: 4.6, ymin: -2, ymax: 25, grid: 5, label: 5, x0: 0, x1: 4.05 }),
      ], { side: true });
      el.append(
        h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '① 먼저 가격을 바꿔 보며 매출이 가장 큰 곳을 찾아요'),
          sl.el, h('div', { class: 'row', style: { marginTop: '10px', alignItems: 'flex-start' } }, h('div', { class: 'svgbox', style: { flex: '1 1 340px', maxWidth: '500px' } }, shopSvg), h('div', { class: 'col' }, rev, h('div', { class: 'svgbox' }, stall), M.info('가격 (10 + x)백 원, 판매량 (20 − x)십 개라고 두면 매출은 y = (10 + x)(20 − x)천 원이에요. 점들이 어떤 모양으로 놓이는지 보세요.'))))
        , h('div', { class: 'ptitle', style: { margin: '18px 0 8px', fontSize: '1.2rem' } }, '② 식을 변신시켜 꼭짓점을 바로 찾아요'), st.el);
      drawShop();
      return st.cleanup;
    },
  });

  /* ---------------- 6. 울타리로 최대 넓이 ---------------- */
  M.reg('u4a6', {
    unit: U, sec: 3, page: 140, kind: 'op', title: '울타리 40 m로 가장 넓은 우리 만들기',
    scene: { icon: '🐐', tag: '농장 체험장', html: '체험 농장에서 헛간 벽을 한쪽 면으로 쓰고 <b>울타리 40 m</b>로 직사각형 염소 우리를 만들려고 해요. 세로를 길게 하면 가로가 짧아지고, 가로를 길게 하면 세로가 짧아져요.', q: '염소들이 가장 넓게 뛰놀 수 있게 하려면 세로를 몇 m로 해야 할까?' },
    concept: `<p>세로를 x m라 하면 가로는 (40 − 2x) m, 넓이는 <b>y = x(40 − 2x) = −2x<sup>2</sup> + 40x</b>.</p><p>y = −2(x − 10)<sup>2</sup> + 200 이므로 a &lt; 0, 위로 볼록 → <b>x = 10일 때 최댓값 200</b>. 세로 10 m, 가로 20 m일 때 가장 넓어요.</p><p>생활 속 "가장 크게/가장 작게" 문제는 이차함수의 <b>꼭짓점</b>을 찾는 문제가 되는 경우가 많아요.</p>`,
    mount(el) {
      let x = 5, best = 0, revealed = false;
      const yard = M.svg(460, 300), yBg = s('g'), yDyn = s('g'), yGoat = s('g'), yLab = s('g'); yard.setAttribute('viewBox', '-26 -84 512 384'); yard.append(yBg, yDyn, yGoat, yLab);
      const barn = s('g', { filter: 'url(#jm-sh-lg)' }); let was10 = false;
      barn.append(s('path', { d: 'M14,-8 L46,-62 H414 L446,-8 Z', fill: M.d3.face('#c9533f') }), s('rect', { x: 14, y: -8, width: 432, height: 48, fill: ART.mat.wood('#b98052', 'v') }), s('rect', { x: 14, y: -8, width: 432, height: 8, fill: '#0b1a30', opacity: .22 }), s('rect', { x: 14, y: 36, width: 432, height: 4, fill: '#5b3a20', opacity: .7 }));
      for (let k = 1; k < 12; k++) barn.append(s('path', { d: `M${46 + k * 30.7},-62 L${14 + k * 36},-8`, stroke: '#8f3424', 'stroke-width': 1.6, opacity: .5 }));
      yBg.append(ART.scene('field', { x: -26, y: -84, w: 512, h: 384, ground: -18, seed: 9, trees: 0, clouds: 2, grass: '#93d07c' }), barn, s('text', { x: 230, y: 24, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#fff', text: '헛간 벽', style: 'paint-order:stroke', stroke: '#5b3a20', 'stroke-width': 4 }));
      /* 염소 */
      const goats = [0, 1, 2].map((n) => { const g = s('g'), c = ['#ffffff', '#e8d3b5', '#c9b8a6'][n], l = (x) => s('path', { d: `M${x},-13 V-1`, stroke: M.mixColor(c, '#5b4636', .35), 'stroke-width': 4, 'stroke-linecap': 'round' }), i = s('g'); g.append(ART.shadow(0, 0, 15), i); i.append(l(-10), l(-4), l(6), l(11), s('path', { d: 'M-16,-22 q-6,-3 -6,-9', stroke: c, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }), s('ellipse', { cx: 0, cy: -19, rx: 17, ry: 10, fill: M.d3.face(c) }), s('path', { d: 'M11,-22 L17,-34 L23,-30 L18,-16 Z', fill: c }), s('path', { d: 'M17,-39 q-8,-8 -12,-4 M20,-40 q-5,-9 -10,-8', stroke: '#8f7a63', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }), s('path', { d: 'M14,-36 q-6,3 -9,1 q3,-6 9,-5 z', fill: M.mixColor(c, '#b06a4a', .3) }), s('path', { d: 'M14,-40 q8,-4 13,3 l5,8 q-2,5 -8,3 q-9,-3 -10,-14 z', fill: M.d3.face(c) }), s('path', { d: 'M24,-26 q1,6 -1,8 q-3,-3 -3,-8 z', fill: c }), s('circle', { cx: 21, cy: -36, r: 1.9, fill: '#22304a', 'data-d3': 1 })); g.jump = () => { if (!ART.quiet()) i.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-15px)', easing: 'ease-in' }, { transform: 'translateY(0)' }], { duration: 420, iterations: 3, delay: n * 90, easing: 'ease-out' }); }; yGoat.append(g); return g; });
      const graph = M.svg(460, 360);
      const read = h('div', { class: 'col', style: { gap: '8px' } });
      const tries = new Map();
      function draw() {
        const w = 40 - 2 * x, A = x * w;
        tries.set(x, A); best = Math.max(best, A);
        M.clear(yDyn); M.clear(yLab);
        const S = 10, OX = 230 - w * S / 2, OY = 40;
        yDyn.append(s('rect', { x: OX, y: OY, width: w * S, height: x * S, fill: ART.mat.grass('#c4e8a8') }), s('rect', { x: OX, y: OY, width: w * S, height: Math.min(9, x * S), fill: '#0b1a30', opacity: .16 }));
        goats.forEach((g, n) => { const show = w * S > (n ? 170 : 24) && x * S > 34; g.setAttribute('display', show ? '' : 'none'); g.setAttribute('transform', w * S < 170 ? `translate(228,${OY + x * S - 14}) scale(${Math.min(1, w * S / 60)})` : `translate(${[OX + 34, OX + w * S - 40, OX + w * S * .3][n]},${[OY + x * S * .8, OY + Math.max(38, x * S * .45), OY + x * S - 10][n]}) scale(${n === 1 ? -1 : 1},1)`); if (n === 2 && x * S < 110) g.setAttribute('display', 'none'); });
        if (x === 10 && !was10) { goats.forEach((g) => g.jump()); ART.burst(yard, 230, OY + 50, { kind: 'star', n: 14, spread: 120 }); } was10 = x === 10;

        const fenceD = `M${OX},${OY} V${OY + x * S} H${OX + w * S} V${OY}`;
        yDyn.append(s('path', { d: fenceD, fill: 'none', stroke: '#0f2340', 'stroke-width': 7, opacity: .22, transform: 'translate(5,5)', 'stroke-linejoin': 'round' }));
        [[-10, '#c48f57'], [-3, '#a9743f']].forEach(([dy, c]) => yDyn.append(s('path', { d: fenceD, fill: 'none', stroke: '#6b4526', 'stroke-width': 5, transform: `translate(.6,${dy + 1})`, 'stroke-linejoin': 'round' }), s('path', { d: fenceD, fill: 'none', stroke: c, 'stroke-width': 3.6, transform: `translate(0,${dy})`, 'stroke-linejoin': 'round' })));
        { const pts = []; const per = (L) => Math.max(1, Math.round(L / 26));
          const segs = [[OX, OY, OX, OY + x * S], [OX, OY + x * S, OX + w * S, OY + x * S], [OX + w * S, OY + x * S, OX + w * S, OY]];
          segs.forEach(([x1, y1, x2, y2], si) => { const n = per(Math.hypot(x2 - x1, y2 - y1)); for (let k = si ? 1 : 0; k <= n; k++) pts.push([x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n]); });
          pts.forEach(([px, py]) => yDyn.append(s('rect', { x: px - 3, y: py - 15, width: 6, height: 16, rx: 1.5, fill: M.d3.cyl('#9a6a3c'), opacity: 1 }), s('rect', { x: px - 3.5, y: py - 17, width: 7, height: 3, rx: 1.5, fill: '#c89a64', opacity: 1 }))); }
        yLab.append(lb(230, OY + x * S + 27, `가로 ${M.num(w)} m`, { sz: 20 }), lb(OX - 9, OY + Math.max(12, x * S / 2 + 7), `${M.num(x)} m`, { sz: 20, a: 'end' }));
        if (x * S > 24 && w * S > 90) yLab.append(lb(230, OY + x * S / 2 + 9, `${M.num(A)} m²`, { sz: 25, c: '#0b7a50', sw: 6 }));
        M.clear(graph);
        const pl = M.plane(graph, { w: 460, h: 360, xmin: -2.6, xmax: 21, ymin: -15, ymax: 230, grid: 50, label: 50, xl: 'x', yl: 'y' });
        for (let k = 5; k <= 20; k += 5) graph.append(s('text', { x: pl.X(k), y: pl.Y(0) + 18, class: 'tick', 'text-anchor': 'middle', text: k }));
        if (revealed) graph.append(s('path', { d: pl.fpath((t) => -2 * t * t + 40 * t, 0, 20), fill: 'none', stroke: C.main, 'stroke-width': 13, opacity: .15, 'stroke-linecap': 'round' }));
        graph.append(s('path', { d: pl.fpath((t) => -2 * t * t + 40 * t, 0, 20), fill: 'none', stroke: revealed ? C.main : '#c5d6e3', 'stroke-width': 3, 'stroke-dasharray': revealed ? '0' : '6 6' }));
        tries.forEach((v, k) => graph.append(s('circle', { cx: pl.X(k), cy: pl.Y(v), r: 4, fill: C.gray })));
        graph.append(s('circle', { cx: pl.X(x), cy: pl.Y(A), r: 9, fill: C.good, stroke: '#fff', 'stroke-width': 3 }));
        if (revealed) graph.append(s('circle', { cx: pl.X(10), cy: pl.Y(200), r: 7, fill: C.main }), s('text', { x: pl.X(10), y: pl.Y(200) - 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: C.main, text: '최댓값 (10, 200)' }));
        M.clear(read).append(h('div', { class: 'big', html: `넓이 y = ${M.num(x)} × ${M.num(w)} = <b class="good">${M.num(A)}</b> m<sup>2</sup>` }), h('div', { class: 'muted', html: `지금까지 찾은 가장 넓은 우리: <b>${M.num(best)} m<sup>2</sup></b>` }),
          revealed ? h('div', { class: 'infobox', html: 'y = −2x<sup>2</sup> + 40x = −2(x − 10)<sup>2</sup> + 200<br>→ <b>x = 10일 때 최댓값 200</b>. 세로 10 m, 가로 20 m!' }) : null);
      }
      el.append(M.slider({ label: '세로 x (m)', min: 1, max: 19, step: 0.5, value: x, fmt: (v) => M.num(v), onInput: (v) => { x = v; draw(); } }).el,
        h('div', { class: 'row', style: { marginTop: '14px' } }, h('div', { class: 'svgbox', style: { flex: '1 1 380px' } }, yard), h('div', { class: 'svgbox', style: { flex: '1 1 380px' } }, graph)),
        h('div', { class: 'row', style: { marginTop: '12px', alignItems: 'center' } }, read, M.btn('식으로 최댓값 확인', () => { revealed = true; draw(); }, 'primary')));
      draw();
    },
  });

  /* ---------------- 7. 보스 퀴즈 ---------------- */
  M.reg('u4a7', {
    unit: U, sec: 4, page: 141, kind: 'quiz', title: 'Ⅳ단원 보스 퀴즈',
    scene: { icon: '🏆', tag: '생활 속 포물선 총정리', html: '자동차, 분수대, 농구공, 매점까지. 오늘 만난 장면들 속 이차함수를 다시 꺼내 봐요.', q: '모둠별로 답을 정한 뒤 동시에 공개해 보세요.' },
    mount(el) {
      el.append(M.quiz([
        { q: '다음 중 y가 x에 대한 이차함수인 것은?', choices: ['한 변이 x cm인 정삼각형의 둘레 y cm', '가로 x m, 세로 (x + 2) m인 텃밭의 넓이 y m²', '시속 x km로 2시간 간 거리 y km', '넓이 12 cm²인 직사각형의 가로 x cm와 세로 y cm'], a: 1, ex: 'y = x(x + 2) = x² + 2x. 나머지는 일차함수 또는 반비례예요.' },
        { q: '마른 길에서 제동 거리가 y = 0.005x²일 때, 속력이 40 km/h에서 80 km/h로 바뀌면 제동 거리는 몇 배?', choices: ['2배', '4배', '8배', '16배'], a: 1, ex: 'x가 2배 → y는 2² = 4배. (8 m → 32 m)' },
        { q: '세 길의 제동 거리 그래프 y = 0.005x², y = 0.008x², y = 0.02x² 중 폭이 가장 좁은 것은?', choices: ['y = 0.005x² (마른 길)', 'y = 0.008x² (빗길)', 'y = 0.02x² (눈길)', '모두 같다'], a: 2, ex: '|a|가 클수록 폭이 좁아요. 눈길이 가장 가파르게 솟아요.' },
        { q: '분수 물줄기 y = −x²의 노즐을 오른쪽으로 3 m, 수압을 올려 위로 2 m 옮겼어요. 새 물줄기의 식은?', choices: ['y = −(x + 3)² + 2', 'y = −(x − 3)² + 2', 'y = −(x − 3)² − 2', 'y = −(x − 2)² + 3'], a: 1, ex: 'x축 방향 3 → (x − 3)², y축 방향 2 → +2' },
        { q: '농구공의 궤적이 y = −0.2(x − 4)² + 5.2일 때 공이 가장 높을 때의 높이는?', choices: ['4 m', '5.2 m', '−0.2 m', '0.8 m'], a: 1, ex: '꼭짓점 (4, 5.2): 4 m 지점에서 가장 높은 5.2 m' },
        { q: '공의 높이 y = −5x² + 20x + 1 (x초 뒤, y m)에서 공이 가장 높이 올라가는 때는?', choices: ['1초 뒤', '2초 뒤', '4초 뒤', '20초 뒤'], a: 1, ex: 'y = −5(x − 2)² + 21 → x = 2일 때 최댓값 21' },
        { q: '매점 매출 y = −(x − 5)² + 225 (x는 100원씩 올린 횟수)일 때 매출이 최대가 되는 가격은? (원래 가격 1000원)', choices: ['1000원', '1250원', '1500원', '2250원'], a: 2, ex: 'x = 5 → 500원 올린 1500원' },
        { q: '울타리 30 m로 한쪽이 벽인 직사각형 우리를 만들 때, 세로를 x m라 하면 넓이 y는?', choices: ['y = x(30 − x)', 'y = x(30 − 2x)', 'y = 2x(30 − x)', 'y = x(15 − x)'], a: 1, ex: '세로 2개 + 가로 1개 = 30 → 가로 30 − 2x. y = −2(x − 7.5)² + 112.5 이므로 세로 7.5 m일 때 최대' },
      ]));
    },
  });
})();
