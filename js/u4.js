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
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  M.addCss('u4', `
    .u4-road { background: #fdfdfd; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
    .u4-cmp { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .u4-cmp > div { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; text-align: center; }
    .u4-cmp b { display: block; font-size: 1.6rem; }
    .u4-cmp small { color: var(--sub); font-weight: 700; }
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
      el.append(M.sortGame({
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
      const roadSvg = M.svg(900, 170);
      const graph = M.svg(520, 440);
      const cmp = h('div', { class: 'u4-cmp' });
      const eq = h('div', { class: 'eq' });
      const note = h('div', { class: 'u4-note' });
      const dist = (sp, r = road) => r.a * sp * sp;
      function draw() {
        /* 도로 그림 */
        M.clear(roadSvg);
        const X0 = 70, PX = 2.6; // 1 m = 2.6 px (300 m까지)
        const surf = road.key === 'snow' ? '#eef2f5' : road.key === 'wet' ? '#6f7a84' : '#848c93';
        /* 하늘·잔디·도로 윗면·도로 옆면(두께) */
        roadSvg.append(s('rect', { x: 0, y: 0, width: 900, height: 62, fill: M.d3.face('#eaf3f8'), opacity: 1 }));
        roadSvg.append(s('rect', { x: 0, y: 40, width: 900, height: 22, fill: M.d3.face(road.key === 'snow' ? '#f7f9fb' : '#a7cc86'), opacity: 1 }));
        roadSvg.append(s('rect', { x: 0, y: 58, width: 900, height: 4, fill: '#cad6de', opacity: 1 }));
        roadSvg.append(s('rect', { x: 0, y: 62, width: 900, height: 78, fill: M.d3.face(surf), opacity: 1 }));
        roadSvg.append(s('rect', { x: 0, y: 62, width: 900, height: 78, fill: 'url(#jm-gloss)', opacity: road.key === 'wet' ? .55 : road.key === 'snow' ? .7 : .25 }));
        if (road.key === 'wet') for (let k = 0; k < 9; k++) roadSvg.append(s('ellipse', { cx: 60 + k * 100 + (k % 2) * 30, cy: 72 + (k % 3) * 22, rx: 34, ry: 3, fill: '#dfeaf2', opacity: .35 }));
        if (road.key === 'snow') for (let k = 0; k < 40; k++) roadSvg.append(s('ellipse', { cx: (k * 97) % 900, cy: 66 + (k * 37) % 70, rx: 6, ry: 2, fill: '#ffffff', opacity: .8 }));
        roadSvg.append(s('rect', { x: 0, y: 140, width: 900, height: 9, fill: M.mixColor(surf, '#000000', .4), opacity: 1 }));
        roadSvg.append(s('rect', { x: 0, y: 140, width: 900, height: 2, fill: M.mixColor(surf, '#ffffff', .35), opacity: 1 }));
        /* 원근감 있는 차선 (기울어진 평행사변형) */
        for (let x = -30; x < 900; x += 42) roadSvg.append(s('path', { d: `M${x},98 l24,0 l-5,5 l-24,0 Z`, fill: '#ffffff', opacity: road.key === 'snow' ? .35 : .85 }));
        for (let m = 0; m <= 300; m += 50) {
          roadSvg.append(s('line', { x1: X0 + m * PX, y1: 140, x2: X0 + m * PX, y2: 152, stroke: C.ink, 'stroke-width': 2 }));
          roadSvg.append(s('text', { x: X0 + m * PX, y: 168, 'text-anchor': 'middle', 'font-size': 14, fill: C.ink, text: m + ' m' }));
        }
        const d = dist(v);
        /* 브레이크 지점: 도로에 비스듬히 칠한 정지선 + 건너편 연석에 선 표지 기둥 */
        roadSvg.append(s('path', { d: `M${X0 + 5},62 L${X0 + 9},62 L${X0 - 1},140 L${X0 - 5},140 Z`, fill: C.gold, opacity: .9 }));
        roadSvg.append(M.d3.shadow(X0 + 7, 62, 8, 2, .35), s('rect', { x: X0 + 4.5, y: 20, width: 5, height: 42, rx: 2, fill: M.d3.cyl(C.gold), opacity: 1 }), s('circle', { cx: X0 + 7, cy: 20, r: 5, fill: C.gold }));
        roadSvg.append(s('text', { x: X0 + 7, y: 13, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: C.gold, text: '브레이크!' }));
        [[3, '3배 속력'], [2, '2배 속력']].forEach(([k, lb]) => {
          const dk = dist(k * v); if (!v || dk > 310) return;
          const fx = X0 + dk * PX;
          roadSvg.append(s('line', { x1: fx, y1: 60, x2: fx, y2: 140, stroke: road.color, 'stroke-width': 2.5, 'stroke-dasharray': '6 5', opacity: .8 }));
          roadSvg.append(s('text', { x: fx, y: k === 2 ? 132 : 132, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#fff', text: lb }));
          roadSvg.append(s('text', { x: fx, y: 54, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: road.color, text: M.num(dk, 0) + ' m' }));
        });
        const cx = X0 + Math.min(d, 320) * PX;
        roadSvg.append(s('rect', { x: X0, y: 76, width: Math.max(0, cx - X0), height: 8, fill: road.color, opacity: .55, rx: 4 }));
        /* 바퀴 자국 */
        const skL = Math.max(0, cx - 48 - X0);
        if (skL > 0) roadSvg.append(s('rect', { x: X0, y: 107, width: skL, height: 4, rx: 2, fill: '#09192d', opacity: road.key === 'snow' ? .22 : .3 }), s('rect', { x: X0, y: 117, width: skL, height: 3, rx: 1.5, fill: '#09192d', opacity: road.key === 'snow' ? .15 : .2 }));
        /* 자동차 (입체: 반대편 차체, 음영 차체, 유리 반사, 바퀴) */
        const car = s('g', { transform: `translate(${cx - 64},72)` });
        const tire = (x) => [s('circle', { cx: x, cy: 38, r: 8, fill: '#1c1c1c', 'data-flat': '1' }), s('circle', { cx: x, cy: 38, r: 4.6, fill: M.d3.ball('#c8c8c8'), 'data-flat': '1' }), s('circle', { cx: x, cy: 38, r: 1.6, fill: '#555', 'data-flat': '1' })];
        car.append(M.d3.shadow(34, 46, 40, 5, .4),
          s('path', { d: 'M15,11 L23,-1 H47 L57,11 Z', fill: '#a8442c', opacity: 1 }), s('rect', { x: 3, y: 11, width: 64, height: 21, rx: 8, fill: '#9b3522', opacity: 1 }),
          s('path', { d: 'M12,14 L20,2 H44 L54,14 Z', fill: M.d3.face('#ea8f72') }),
          s('path', { d: 'M17,13.5 L22.5,5 H31 V13.5 Z', fill: '#cfe7fa', opacity: 1 }), s('path', { d: 'M33,13.5 V5 H42.5 L49.5,13.5 Z', fill: '#cfe7fa', opacity: 1 }),
          s('path', { d: 'M17,13.5 L22.5,5 H31 V9 Z M33,9 V5 H42.5 L45.5,9 Z', fill: '#ffffff', opacity: .7 }),
          s('path', { d: 'M8,38 A8,8 0 0 1 24,38 Z M42,38 A8,8 0 0 1 58,38 Z', fill: '#5a1d12', opacity: 1 }),
          s('rect', { x: 0, y: 14, width: 64, height: 22, rx: 8, fill: M.d3.face('#d8573c') }),
          s('rect', { x: 6, y: 16, width: 50, height: 2.5, rx: 1.2, fill: '#ffffff', opacity: .55 }),
          s('rect', { x: 2, y: 29, width: 60, height: 4, rx: 2, fill: '#8e2f1c', opacity: 1 }),
          s('rect', { x: 59, y: 19, width: 5, height: 5, rx: 1.5, fill: '#fff4b8', opacity: 1 }), s('rect', { x: 0, y: 19, width: 3.5, height: 5, rx: 1, fill: '#b3221d', opacity: 1 }),
          ...tire(16), ...tire(50));
        roadSvg.append(car);
        roadSvg.append(s('text', { x: Math.min(cx + 8, 820), y: 30, 'font-size': 20, 'font-weight': 800, fill: road.color, text: d > 320 ? '300 m 넘게 미끄러져요!' : `${M.num(d, 1)} m` }));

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
          graph.append(s('text', { x: pl.X(2 * v) + 10, y: pl.Y(sg * dist(2 * v)) + 5, 'font-size': 14, 'font-weight': 800, fill: road.color, text: '2배 속력' }));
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
        h('div', { class: 'ctrls' }, M.seg(ROADS.map((r) => ({ label: r.label, value: r.key })), road.key, (k) => { road = ROADS.find((r) => r.key === k); draw(); }), sl.el),
        h('div', { class: 'u4-road' }, roadSvg),
        h('div', { class: 'row', style: { marginTop: '14px' } },
          h('div', { class: 'svgbox', style: { flex: '1 1 380px', maxWidth: '560px' } }, graph),
          h('div', { class: 'col' }, eq, cmp, note,
            h('div', { class: 'ctrls' }, M.btn('아래쪽으로 재기 (y = −ax²)', (e) => { mirror = !mirror; e.currentTarget.classList.toggle('on', mirror); draw(); })),
            M.info('표에서 규칙을 먼저 찾아보게 하세요. "2배 → 4배, 3배 → 9배"를 학생이 말하면 그게 바로 x²의 신호예요.'))));
      draw();
    },
  });

  /* ---------------- 3. 분수대 물줄기 옮기기: 평행이동 ---------------- */
  M.reg('u4a3', {
    unit: U, sec: 2, page: 121, kind: 'op', title: '분수대 노즐을 옮기면 물줄기는?',
    scene: { icon: '⛲', tag: '광장 음악 분수', html: '음악 분수의 노즐은 레일을 따라 <b>좌우로 움직이고</b>, 수압을 바꿔 <b>위아래로</b> 물줄기 높이를 바꿀 수 있어요. 노즐 모양이 같으면 물줄기 모양도 똑같아요.', q: '물줄기 꼭대기를 별 조명 위치로 옮기면, 물줄기의 식은 어떻게 바뀔까?' },
    concept: `<ul><li>y = ax<sup>2</sup> + q : y축 방향으로 q만큼 평행이동 → 꼭짓점 (0, q)</li><li>y = a(x − p)<sup>2</sup> : x축 방향으로 p만큼 평행이동 → 꼭짓점 (p, 0), 축 x = p</li><li>y = a(x − p)<sup>2</sup> + q : 꼭짓점 <b>(p, q)</b>, 축의 방정식 <b>x = p</b></li></ul><p>평행이동해도 <b>모양(a)은 그대로</b>예요. 같은 노즐이면 어디로 옮겨도 물줄기 모양이 같은 것과 같아요. 주의! (x − 3)<sup>2</sup>은 오른쪽으로 3, (x + 3)<sup>2</sup>은 왼쪽으로 3이에요.</p>`,
    mount(el) {
      let a = -0.5, p = 0, q = 0, mode = 'both', T = null, hits = 0;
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
        T = { p: np, q: nq }; draw();
      }
      function star(cx, cy, r) { let d = ''; for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r, t = -Math.PI / 2 + i * Math.PI / 5; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(t)).toFixed(1) + ',' + (cy + rr * Math.sin(t)).toFixed(1); } return d + 'Z'; }
      function draw() {
        if (mode === 'q') p = 0; if (mode === 'p') q = 0;
        M.clear(layer);
        /* 기준 물줄기 */
        layer.append(s('path', { d: pl.fpath((x) => a * x * x), fill: 'none', stroke: C.gray, 'stroke-width': 3, 'stroke-dasharray': '7 6' }));
        layer.append(s('text', { x: pl.X(0) - 10, y: pl.Y(0) - 10, 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: '#6d8193', text: '기준 노즐' }));
        /* 물받이 수조: 물줄기가 떨어지는 곳에 놓인 타원형 연못 */
        {
          const lvl = -5.5, gap = (lvl - q) / a;
          const dx = gap > 0 ? Math.sqrt(gap) : 1;
          const ux = pl.X(1) - pl.X(0);
          const rx = Math.min(Math.max(dx * ux + 34, 70), 300), cxp = pl.X(p), cyp = pl.Y(lvl);
          layer.append(s('ellipse', { cx: cxp, cy: cyp + 12, rx: rx + 6, ry: 20, fill: '#627484', opacity: .9 }),
            s('rect', { x: cxp - rx - 6, y: cyp, width: 2 * rx + 12, height: 12, fill: M.d3.face('#afc4d7'), opacity: .95 }),
            s('ellipse', { cx: cxp, cy: cyp, rx: rx + 6, ry: 18, fill: M.d3.face('#cbdfed'), opacity: .95 }),
            s('ellipse', { cx: cxp, cy: cyp + 1, rx: rx - 4, ry: 12, fill: 'url(#u4pool)', opacity: .95 }),
            s('ellipse', { cx: cxp - rx * .3, cy: cyp - 3, rx: rx * .35, ry: 3, fill: '#ffffff', opacity: .55 }));
          if (gap > 0) [-1, 1].forEach((sg) => { const sx = pl.X(p + sg * dx); layer.append(s('ellipse', { cx: sx, cy: cyp, rx: 16, ry: 4.5, fill: 'none', stroke: '#ffffff', 'stroke-width': 2, opacity: .85 }), s('ellipse', { cx: sx, cy: cyp, rx: 26, ry: 7, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.2, opacity: .5 })); });
        }
        if (T) layer.append(s('circle', { cx: pl.X(T.p), cy: pl.Y(T.q), r: 30, fill: 'url(#u4glow)', 'data-flat': '1', opacity: 1 }),
          s('path', { d: star(pl.X(T.p) + 1.5, pl.Y(T.q) + 3, 17), fill: '#8a5a12', opacity: .35 }),
          s('path', { d: star(pl.X(T.p), pl.Y(T.q), 17), fill: M.d3.face('#f7d667'), stroke: C.gold, 'stroke-width': 2 }));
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
        layer.append(s('text', { x: pl.X(p) + 8, y: 20, 'font-size': 16, 'font-weight': 800, fill: C.main, text: `축 x = ${M.num(p)}` }));
        handle.setAttribute('cx', pl.X(p)); handle.setAttribute('cy', pl.Y(q));
        layer.append(s('text', { x: pl.X(p) + 18, y: pl.Y(q) - 14, 'font-size': 18, 'font-weight': 800, fill: C.alt, text: `꼭대기 (${M.num(p)}, ${M.num(q)})` }));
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
        if (mode !== 'q') p = np; if (mode !== 'p') q = nq;
        draw();
        if (T && !before && p === T.p && q === T.q) { hits++; M.cheer('조명 성공!'); draw(); }
      });
      el.append(
        h('div', { class: 'ctrls' },
          M.seg([{ label: '수압만 (위아래)', value: 'q' }, { label: '레일만 (좌우)', value: 'p' }, { label: '둘 다', value: 'both' }], mode, (m) => { mode = m; p = 0; q = 0; newTarget(); }),
          h('span', { class: 'muted' }, '파란 점(물줄기 꼭대기)을 끌어 보세요')),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 400px', maxWidth: '620px' } }, svg),
          h('div', { class: 'col' },
            M.seg([{ label: '가는 노즐 (a = −2)', value: -2 }, { label: '보통 (a = −1)', value: -1 }, { label: '넓은 노즐 (a = −½)', value: -0.5 }], a, (v) => { a = v; draw(); }),
            info, goal, M.btn('새 별 조명 ▶', newTarget, 'primary'))));
      newTarget();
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
      const bg = s('g'), layer = s('g'), ballG = s('g');
      svg.append(bg, layer, ballG);
      const handle = s('circle', { r: 14, class: 'handle', stroke: C.main });
      svg.append(handle);
      const info = h('div', { class: 'col', style: { gap: '8px' } });
      const res = h('div', { class: 'fb', style: { textAlign: 'left', minHeight: '64px' } });
      const aOf = () => (SY - q) / ((SX - p) ** 2);
      const f = (x) => aOf() * (x - p) ** 2 + q;
      function drawBg() {
        M.clear(bg);
        /* 체육관 벽과 원근감 있는 마룻바닥 */
        bg.append(s('rect', { x: 0, y: 0, width: W, height: Y(0), fill: M.d3.face('#e9f3fb'), opacity: 1 }));
        bg.append(s('rect', { x: 0, y: Y(0) - 26, width: W, height: 26, fill: M.d3.face('#d2e7f6'), opacity: 1 }));
        bg.append(s('rect', { x: 0, y: Y(0), width: W, height: H - Y(0), fill: M.d3.face('#e9c38f'), opacity: 1 }));
        for (let k = -2; k < 16; k++) bg.append(s('line', { x1: k * 48, y1: Y(0), x2: k * 48 - 30, y2: H, stroke: '#b98a55', 'stroke-width': 1, opacity: .45 }));
        bg.append(s('rect', { x: 0, y: Y(0), width: W, height: 2.5, fill: '#e7f5fe', opacity: 1 }));
        for (let x = 0; x <= 9; x++) { bg.append(s('line', { x1: X(x), y1: 0, x2: X(x), y2: Y(0), class: 'gl' })); bg.append(s('text', { x: X(x), y: Y(0) + 18, class: 'tick', 'text-anchor': 'middle', text: x })); }
        for (let y = 1; y <= 6; y++) { bg.append(s('line', { x1: 0, y1: Y(y), x2: W, y2: Y(y), class: 'gl' })); bg.append(s('text', { x: X(0) - 6, y: Y(y) + 5, class: 'tick', 'text-anchor': 'end', text: y })); }
        bg.append(s('text', { x: W - 8, y: Y(0) - 8, class: 'axl', 'text-anchor': 'end', text: '거리 (m)' }), s('text', { x: X(0) + 8, y: 18, class: 'axl', text: '높이 (m)' }));
        /* 사람 */
        bg.append(M.d3.shadow(X(-0.25), Y(0) + 4, 24, 5, .3));
        bg.append(s('circle', { cx: X(-0.25), cy: Y(1.75), r: 11, fill: '#384c67' }), s('line', { x1: X(-0.25), y1: Y(1.6), x2: X(-0.25), y2: Y(0.8), stroke: '#384c67', 'stroke-width': 7, 'stroke-linecap': 'round' }),
          s('line', { x1: X(-0.25), y1: Y(1.45), x2: X(0), y2: Y(2), stroke: '#384c67', 'stroke-width': 5, 'stroke-linecap': 'round' }),
          s('line', { x1: X(-0.25), y1: Y(0.8), x2: X(-0.45), y2: Y(0), stroke: '#384c67', 'stroke-width': 6, 'stroke-linecap': 'round' }), s('line', { x1: X(-0.25), y1: Y(0.8), x2: X(-0.05), y2: Y(0), stroke: '#384c67', 'stroke-width': 6, 'stroke-linecap': 'round' }));
        /* 골대: 받침대 상자, 원기둥 기둥, 두께 있는 백보드, 앞뒤가 보이는 림과 그물 */
        const PX0 = X(hoop + 0.55);
        bg.append(M.d3.shadow(PX0 + 6, Y(0) + 5, 34, 6, .32));
        bg.append(M.d3.box(PX0 - 16, Y(0) - 14, 32, 14, 9, '#5f6266'));
        bg.append(s('rect', { x: PX0 - 4.5, y: Y(3.9), width: 9, height: Y(0) - 14 - Y(3.9), fill: M.d3.cyl('#7d8186') }));
        bg.append(M.d3.box(X(hoop + 0.4), Y(3.9), 10, Y(2.9) - Y(3.9), 7, '#ffffff'));
        bg.append(s('rect', { x: X(hoop + 0.4) + 2, y: Y(3.55), width: 6, height: Y(3.1) - Y(3.55), fill: 'none', stroke: '#e0592a', 'stroke-width': 1.5 }));
        const RX = (X(hoop + 0.23) - X(hoop - 0.23)) / 2, RCX = X(hoop), RCY = Y(HY);
        bg.append(s('rect', { x: RCX + RX - 2, y: RCY - 3, width: X(hoop + 0.4) - (RCX + RX) + 3, height: 6, fill: M.d3.face('#c44d22') }));
        bg.append(s('path', { d: `M${RCX - RX},${RCY} A${RX},5 0 0 1 ${RCX + RX},${RCY}`, fill: 'none', stroke: '#9a3a17', 'stroke-width': 4 }));
        { let nd = ''; const nb = Y(HY - 0.45); for (let k = 0; k <= 6; k++) { const t = k / 6, x1 = RCX - RX + 2 * RX * t, x2 = RCX - RX * .6 + 1.2 * RX * t; nd += `M${x1},${RCY + 2} L${x2},${nb} `; } nd += `M${RCX - RX * .8},${RCY + 10} H${RCX + RX * .8} M${RCX - RX * .7},${RCY + 20} H${RCX + RX * .7}`; bg.append(s('path', { d: nd, fill: 'none', stroke: '#c0cbd4', 'stroke-width': 1.4 })); }
        bg.append(s('path', { d: `M${RCX - RX},${RCY} A${RX},5 0 0 0 ${RCX + RX},${RCY}`, fill: 'none', stroke: '#e86a33', 'stroke-width': 5, 'stroke-linecap': 'round' }));
        bg.append(s('text', { x: X(hoop + 0.55), y: Y(3.9) - 10, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#e0592a', text: `골대 (${M.num(hoop)}, 3.05)` }));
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
        layer.append(s('text', { x: X(p) + 16, y: Y(q) - 12, 'font-size': 17, 'font-weight': 800, fill: C.main, text: `꼭짓점 (${M.num(p, 1)}, ${M.num(q, 1)})` }));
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
        const r = judge();
        const endX = r.ok ? hoop : 9.3;
        let x = 0;
        /* 음영 있는 농구공 + 솔기 회전 + 높이에 따라 작아지는 바닥 그림자 */
        const shadowE = M.d3.shadow(X(0), Y(0) + 4, 14, 4, .35);
        const ball = s('g');
        const seams = s('g');
        seams.append(s('path', { d: 'M-11,0 H11 M0,-11 V11 M-7.5,-8 Q-2.5,0 -7.5,8 M7.5,-8 Q2.5,0 7.5,8', fill: 'none', stroke: '#5a2a0c', 'stroke-width': 1.3 }));
        ball.append(s('circle', { cx: 0, cy: 0, r: 11, fill: M.d3.ball('#e8772e'), stroke: '#8a3d12', 'stroke-width': 1.2 }), seams,
          s('ellipse', { cx: -3.5, cy: -4.5, rx: 4, ry: 2.5, fill: '#ffffff', opacity: .35 }));
        M.clear(ballG); ballG.append(shadowE, ball);
        const place = (bx, by) => {
          ball.setAttribute('transform', `translate(${X(bx).toFixed(1)},${Y(by).toFixed(1)})`);
          seams.setAttribute('transform', `rotate(${(bx * 140).toFixed(0)})`);
          const hgt = Math.max(0, by);
          shadowE.setAttribute('cx', X(bx).toFixed(1)); shadowE.setAttribute('rx', (15 - Math.min(9, hgt * 1.6)).toFixed(1)); shadowE.setAttribute('opacity', Math.max(.1, .4 - hgt * .05).toFixed(2));
        };
        place(SX, SY);
        const step = () => {
          x += 0.09;
          const y = f(x);
          if (x >= endX || y < 0) {
            if (r.ok) { place(hoop, HY - 0.3); score++; wins.push({ p, q }); M.cheer('골인!'); }
            else M.cheer('아깝다!', 'bad');
            clearInterval(anim); res.innerHTML = r.msg; anim = null; draw(); return;
          }
          place(x, y);
        };
        anim = setInterval(step, 16);
      }
      M.drag(svg, handle, (pt) => {
        p = clamp(Math.round(ix(pt.x) * 10) / 10, 0.8, 8); q = clamp(Math.round(iy(pt.y) * 10) / 10, 2.3, 6);
        M.clear(ballG); res.innerHTML = ''; draw();
      });
      function newHoop() { hoop = M.pick([4.5, 5, 5.5, 6, 6.5, 7, 7.5]); wins = []; M.clear(ballG); res.innerHTML = ''; drawBg(); draw(); }
      el.append(
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 440px', maxWidth: '700px' } }, svg),
          h('div', { class: 'col' }, info, res,
            h('div', { class: 'ctrls' }, M.btn('슛! 🏀', shoot, 'primary lg'), M.btn('골대 옮기기', newHoop)),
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
      const rev = h('div', { class: 'u4-rev' });
      function drawShop() {
        const price = 1000 + 100 * x, cnt = 200 - 10 * x, y = (10 + x) * (20 - x);
        M.clear(rev).append(
          h('div', null, h('small', null, '가격'), h('b', null, price.toLocaleString() + '원')),
          h('div', null, h('small', null, '하루 판매량'), h('b', null, cnt + '개')),
          h('div', null, h('small', null, '하루 매출'), h('b', { style: { color: C.main } }, (price * cnt).toLocaleString() + '원')));
        M.clear(shopSvg);
        const pl = M.plane(shopSvg, { w: 460, h: 360, xmin: -1.5, xmax: 21, ymin: -25, ymax: 260, grid: 1000, label: 1000, xl: '올린 횟수 x', yl: '매출 y(천 원)' });
        for (let k = 0; k <= 20; k += 5) shopSvg.append(s('text', { x: pl.X(k), y: pl.Y(0) + 18, class: 'tick', 'text-anchor': 'middle', text: k }));
        for (let k = 50; k <= 250; k += 50) shopSvg.append(s('line', { x1: 0, y1: pl.Y(k), x2: 460, y2: pl.Y(k), class: 'gl' }), s('text', { x: pl.X(0) - 6, y: pl.Y(k) + 5, class: 'tick', 'text-anchor': 'end', text: k }));
        /* 매출 막대: 원기둥 음영으로 세운 기둥 */
        for (let k = 0; k <= 20; k++) { const yy = (10 + k) * (20 - k), on = k === x; shopSvg.append(s('rect', { x: pl.X(k) - (on ? 6 : 4.5), y: pl.Y(yy), width: on ? 12 : 9, height: Math.max(0, pl.Y(0) - pl.Y(yy)), rx: on ? 6 : 4.5, fill: M.d3.cyl(on ? '#e0866a' : '#c5dbeb'), opacity: on ? 1 : .8 })); }
        for (let k = 0; k <= 20; k++) { const yy = (10 + k) * (20 - k); shopSvg.append(s('circle', { cx: pl.X(k), cy: pl.Y(yy), r: k === x ? 9 : 4, fill: k === x ? C.main : C.gray, stroke: k === x ? '#fff' : 'none', 'stroke-width': 3 })); }
        shopSvg.append(s('text', { x: pl.X(x) + (x > 14 ? -12 : 12), y: pl.Y(y) - 12, 'text-anchor': x > 14 ? 'end' : 'start', 'font-size': 17, 'font-weight': 800, fill: C.main, text: `${y}천 원` }));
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
          sl.el, h('div', { class: 'row', style: { marginTop: '10px', alignItems: 'center' } }, h('div', { class: 'svgbox', style: { flex: '1 1 340px', maxWidth: '500px' } }, shopSvg), h('div', { class: 'col' }, rev, M.info('가격 (10 + x)백 원, 판매량 (20 − x)십 개라고 두면 매출은 y = (10 + x)(20 − x)천 원이에요. 점들이 어떤 모양으로 놓이는지 보세요.'))))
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
      const yard = M.svg(460, 300);
      const graph = M.svg(460, 360);
      const read = h('div', { class: 'col', style: { gap: '8px' } });
      const tries = new Map();
      function draw() {
        const w = 40 - 2 * x, A = x * w;
        tries.set(x, A); best = Math.max(best, A);
        M.clear(yard);
        const S = 10, OX = 230 - w * S / 2, OY = 40;
        /* 풀밭 바닥, 입체 헛간 벽, 그림자 진 울타리와 세워진 말뚝 */
        yard.append(s('rect', { x: 0, y: 40, width: 460, height: 260, fill: M.d3.face('#eef4e2'), opacity: 1 }));
        yard.append(s('rect', { x: 10, y: 40, width: 432, height: 10, fill: '#1c2e46', opacity: .12 }));
        yard.append(M.d3.box(10, 14, 432, 26, 8, '#a9774c'));
        for (let k = 34; k < 442; k += 24) yard.append(s('line', { x1: k, y1: 14, x2: k, y2: 40, stroke: '#7a5232', 'stroke-width': 1.2, opacity: .45 }));
        yard.append(s('text', { x: 230, y: 33, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#fff', text: '헛간 벽', style: 'paint-order:stroke', stroke: '#6b4526', 'stroke-width': 3 }));
        yard.append(s('rect', { x: OX, y: OY, width: w * S, height: x * S, fill: M.d3.face('#b9e0a0'), opacity: .9 }));
        const fenceD = `M${OX},${OY} V${OY + x * S} H${OX + w * S} V${OY}`;
        yard.append(s('path', { d: fenceD, fill: 'none', stroke: '#1c2e46', 'stroke-width': 6, opacity: .18, transform: 'translate(4,5)', 'stroke-linejoin': 'round' }));
        yard.append(s('path', { d: fenceD, fill: 'none', stroke: '#8a5a32', 'stroke-width': 3, transform: 'translate(0,-9)', 'stroke-linejoin': 'round' }));
        yard.append(s('path', { d: fenceD, fill: 'none', stroke: '#7a4f2a', 'stroke-width': 3.5, transform: 'translate(0,-2)', 'stroke-linejoin': 'round' }));
        { const pts = []; const per = (L) => Math.max(1, Math.round(L / 26));
          const segs = [[OX, OY, OX, OY + x * S], [OX, OY + x * S, OX + w * S, OY + x * S], [OX + w * S, OY + x * S, OX + w * S, OY]];
          segs.forEach(([x1, y1, x2, y2], si) => { const n = per(Math.hypot(x2 - x1, y2 - y1)); for (let k = si ? 1 : 0; k <= n; k++) pts.push([x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n]); });
          pts.forEach(([px, py]) => yard.append(s('rect', { x: px - 3, y: py - 15, width: 6, height: 16, rx: 1.5, fill: M.d3.cyl('#9a6a3c'), opacity: 1 }), s('rect', { x: px - 3.5, y: py - 17, width: 7, height: 3, rx: 1.5, fill: '#c89a64', opacity: 1 }))); }
        yard.append(s('text', { x: 230, y: OY + x * S + 26, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: C.ink, text: `가로 ${M.num(w)} m` }));
        yard.append(s('text', { x: OX - 8, y: OY + x * S / 2 + 6, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 800, fill: C.ink, text: `${M.num(x)} m` }));
        if (x * S > 40 && w * S > 90) yard.append(s('text', { x: 230, y: OY + x * S / 2 + 8, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#0b7a50', text: `${M.num(A)} m²` }));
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
