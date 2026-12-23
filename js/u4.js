/* Ⅳ. 이차함수 */
(function () {
  const { h, s, fr } = M;
  const U = 'u4';
  const sp = (t) => t.replace(/²/g, '<sup>2</sup>');
  const PAL = ['#7a4ff0', '#e5484d', '#12a36d', '#e8772e', '#2f6fed', '#d6336c'];
  const aTxt = (a) => (a === 1 ? '' : a === -1 ? '−' : a === 0.5 ? '½' : a === -0.5 ? '−½' : M.num(a, 2));
  const vform = (a, p, q) => {
    const sq = p === 0 ? 'x²' : p > 0 ? `(x − ${M.num(p)})²` : `(x + ${M.num(-p)})²`;
    const qq = q === 0 ? '' : q > 0 ? ` + ${M.num(q)}` : ` − ${M.num(-q)}`;
    return sp(`y = ${aTxt(a)}${sq}${qq}`);
  };

  /* 1. 이차함수일까? */
  const Q = (html, bin, why) => ({ html, bin, why });
  M.reg('u4a1', {
    unit: U, sec: 0, page: 108, kind: 'game', title: '이차함수일까, 아닐까?',
    concept: `<p>y = ax<sup>2</sup> + bx + c (a, b, c는 상수, <b>a ≠ 0</b>)처럼 y가 x에 대한 이차식으로 나타내어지는 함수를 <b>이차함수</b>라고 해요.</p><p>식을 꼭 <b>정리한 뒤</b> 판단해요. 정리하면 x<sup>2</sup>이 사라지는 식도 있어요!</p>`,
    mount(el) {
      el.append(M.sortGame({
        rounds: 12, prompt: '정리했을 때 y = (x에 대한 이차식)이 되나요?',
        bins: [{ key: 'y', label: '이차함수', sub: 'y = ax² + bx + c, a ≠ 0', color: '#7a4ff0' }, { key: 'n', label: '아니에요', sub: '일차함수, 상수함수 등', color: '#5b6680' }],
        items: [
          Q(sp('y = x²'), 'y', '가장 기본적인 이차함수'), Q('y = 2x + 1', 'n', '일차함수'), Q('y = x(x − 3)', 'y', sp('전개하면 y = x² − 3x')),
          Q(sp('y = x² − (x + 1)²'), 'n', sp('정리하면 y = −2x − 1 (일차함수)')), Q(`y = ${fr(1, 'x<sup>2</sup>')}`, 'n', '분모에 x가 있으면 다항식이 아니에요'), Q(sp('y = −3x² + 5'), 'y', 'a = −3, b = 0, c = 5'),
          Q(sp('y = (x + 1)² − x²'), 'n', '정리하면 y = 2x + 1'), Q(sp('y = x³').replace('³', '<sup>3</sup>'), 'n', '삼차식이에요'), Q(sp(`y = ${fr(1, 2)}x²`), 'y', 'a = ½'),
          Q('<span style="font-size:.55em">한 변이 x cm인 정사각형의 넓이 y cm²</span>'.replace('²', '<sup>2</sup>'), 'y', sp('y = x²')), Q('<span style="font-size:.55em">한 변이 x cm인 정사각형의 둘레 y cm</span>', 'n', 'y = 4x (일차함수)'),
          Q('<span style="font-size:.55em">반지름이 x cm인 원의 넓이 y cm²</span>'.replace('²', '<sup>2</sup>'), 'y', sp('y = πx²')), Q('<span style="font-size:.55em">시속 60 km로 x시간 달린 거리 y km</span>', 'n', 'y = 60x (일차함수)'),
          Q(sp('y = 2(x − 1)²'), 'y', sp('전개하면 y = 2x² − 4x + 2')), Q('y = 5', 'n', '상수함수'), Q(sp('x² + y = 3'), 'y', sp('y = −x² + 3')),
        ],
      }));
    },
  });

  /* 2. y = ax² 실험실 */
  M.reg('u4a2', {
    unit: U, sec: 1, page: 112, kind: 'op', title: 'a를 바꾸면 그래프가 어떻게?',
    concept: `<ul><li>y = ax<sup>2</sup>의 그래프는 원점을 꼭짓점으로 하고 y축을 축으로 하는 <b>포물선</b>이에요.</li><li>a &gt; 0 이면 <b>아래로 볼록</b>, a &lt; 0 이면 <b>위로 볼록</b></li><li>|a|가 클수록 폭이 <b>좁아져요</b>.</li><li>y = ax<sup>2</sup>과 y = −ax<sup>2</sup>의 그래프는 x축에 대칭</li></ul>`,
    mount(el) {
      let a = 1, pins = [], mirror = false;
      const svg = M.svg(560, 520);
      const facts = h('div', { class: 'col', style: { gap: '8px' } });
      const pinBox = h('div', { class: 'chips' });
      function draw() {
        M.clear(svg);
        const pl = M.plane(svg, { w: 560, h: 520, xmin: -6, xmax: 6, ymin: -9, ymax: 9, grid: 1, label: 2 });
        svg.append(s('path', { d: pl.fpath((x) => x * x), fill: 'none', stroke: '#9aa3b5', 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
        pins.forEach((p, i) => svg.append(s('path', { d: pl.fpath((x) => p * x * x), fill: 'none', stroke: PAL[(i + 1) % PAL.length], 'stroke-width': 2.5, opacity: .7 })));
        if (mirror) svg.append(s('path', { d: pl.fpath((x) => -a * x * x), fill: 'none', stroke: '#e8772e', 'stroke-width': 3, 'stroke-dasharray': '10 6' }));
        svg.append(s('path', { d: pl.fpath((x) => a * x * x), fill: 'none', stroke: '#7a4ff0', 'stroke-width': 4.5 }));
        svg.append(s('circle', { cx: pl.X(0), cy: pl.Y(0), r: 6, fill: '#172033' }));
        const lx = a > 0 ? Math.min(5.5, Math.sqrt(8 / a)) : Math.min(5.5, Math.sqrt(8 / -a));
        svg.append(s('text', { x: pl.X(lx) + 6, y: pl.Y(a * lx * lx) + (a > 0 ? 18 : -8), 'font-size': 20, 'font-weight': 800, fill: '#7a4ff0', text: `y = ${aTxt(a)}x²` }));
        M.clear(facts).append(
          h('div', { class: 'eq', html: sp(`y = ${aTxt(a)}x²`) }),
          h('div', { class: 'big', html: a > 0 ? '<span class="tag g">a &gt; 0</span> 아래로 볼록 ∪' : '<span class="tag r">a &lt; 0</span> 위로 볼록 ∩' }),
          h('div', { class: 'big', html: Math.abs(a) > 1 ? `|a| = ${M.num(Math.abs(a))} &gt; 1 → y = x<sup>2</sup>(점선)보다 <b>폭이 좁아요</b>` : Math.abs(a) < 1 ? `|a| = ${M.num(Math.abs(a))} &lt; 1 → y = x<sup>2</sup>(점선)보다 <b>폭이 넓어요</b>` : '|a| = 1 → y = x<sup>2</sup>과 폭이 같아요' }),
          h('div', { class: 'muted' }, '꼭짓점 (0, 0), 축의 방정식 x = 0 (y축)'));
        M.clear(pinBox);
        pins.forEach((p, i) => pinBox.append(h('span', { class: 'chip', style: { '--cc': PAL[(i + 1) % PAL.length], fontSize: '1.1rem' }, html: sp(`y = ${aTxt(p)}x²`) })));
      }
      const sl = M.slider({ label: 'a', min: -3, max: 3, step: 0.1, value: 1, skip: 0, fmt: (v) => M.num(v, 1), onInput: (v) => { a = Math.abs(v) < 1e-9 ? 0.1 : +v.toFixed(1); draw(); } });
      el.append(h('div', { class: 'row' },
        h('div', { class: 'svgbox', style: { flex: '1 1 400px', maxWidth: '600px' } }, svg),
        h('div', { class: 'col' }, sl.el, facts,
          h('div', { class: 'ctrls' }, M.btn('지금 그래프 남기기', () => { if (pins.length < 5 && !pins.includes(a)) pins.push(a); draw(); }, 'primary'), M.btn('남긴 그래프 지우기', () => { pins = []; draw(); }, 'ghost'), M.btn('x축 대칭 보기', (e) => { mirror = !mirror; e.currentTarget.classList.toggle('on', mirror); draw(); })),
          pinBox)));
      draw();
    },
  });

  /* 3. 꼭짓점 끌어 평행이동 */
  M.reg('u4a3', {
    unit: U, sec: 2, page: 121, kind: 'op', title: '꼭짓점을 끌어서 평행이동',
    concept: `<ul><li>y = ax<sup>2</sup> + q : y축 방향으로 q만큼 평행이동, 꼭짓점 (0, q)</li><li>y = a(x − p)<sup>2</sup> : x축 방향으로 p만큼 평행이동, 꼭짓점 (p, 0), 축 x = p</li><li>y = a(x − p)<sup>2</sup> + q : 꼭짓점 (p, q), 축 x = p</li></ul><p>주의! (x − 3)<sup>2</sup>은 오른쪽으로 3, (x + 3)<sup>2</sup>은 왼쪽으로 3만큼 이동해요.</p>`,
    mount(el) {
      let a = 1, p = 2, q = -1, mode = 'both';
      const W = 560, H = 520;
      const svg = M.svg(W, H);
      const base = s('g'), layer = s('g');
      svg.append(base, layer);
      const pl = M.plane(base, { w: W, h: H, xmin: -6, xmax: 6, ymin: -6, ymax: 7, grid: 1, label: 1 });
      svg.append(s('defs', null, s('marker', { id: 'arw', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#e8772e' }))));
      const handle = s('circle', { r: 13, class: 'handle', stroke: '#7a4ff0' });
      svg.append(handle);
      const info = h('div', { class: 'col', style: { gap: '8px' } });
      function draw() {
        if (mode === 'q') p = 0; if (mode === 'p') q = 0;
        M.clear(layer);
        layer.append(s('path', { d: pl.fpath((x) => a * x * x), fill: 'none', stroke: '#9aa3b5', 'stroke-width': 2.5, 'stroke-dasharray': '7 6' }));
        layer.append(s('line', { x1: pl.X(p), y1: 0, x2: pl.X(p), y2: H, stroke: '#e5484d', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
        if (p || q) layer.append(s('line', { x1: pl.X(0), y1: pl.Y(0), x2: pl.X(p), y2: pl.Y(q), stroke: '#e8772e', 'stroke-width': 3, 'marker-end': 'url(#arw)' }));
        layer.append(s('path', { d: pl.fpath((x) => a * (x - p) ** 2 + q), fill: 'none', stroke: '#7a4ff0', 'stroke-width': 4.5 }));
        layer.append(s('text', { x: pl.X(p) + 8, y: 20, 'font-size': 16, 'font-weight': 800, fill: '#e5484d', text: `축 x = ${M.num(p)}` }));
        handle.setAttribute('cx', pl.X(p)); handle.setAttribute('cy', pl.Y(q));
        layer.append(s('text', { x: pl.X(p) + 16, y: pl.Y(q) + (a > 0 ? 28 : -14), 'font-size': 18, 'font-weight': 800, fill: '#7a4ff0', text: `(${M.num(p)}, ${M.num(q)})` }));
        M.clear(info).append(
          h('div', { class: 'eq', style: { color: '#7a4ff0' }, html: vform(a, p, q) }),
          h('div', { class: 'big', html: `y = ${aTxt(a)}x<sup>2</sup>의 그래프를<br>x축 방향으로 <b style="color:#e8772e">${M.num(p)}</b>만큼, y축 방향으로 <b style="color:#e8772e">${M.num(q)}</b>만큼 평행이동` }),
          h('div', { class: 'big', html: `꼭짓점 <b>(${M.num(p)}, ${M.num(q)})</b> · 축의 방정식 <b style="color:#e5484d">x = ${M.num(p)}</b>` }));
      }
      M.drag(svg, handle, (pt) => {
        const np = Math.max(-5, Math.min(5, Math.round(pl.ix(pt.x)))), nq = Math.max(-5, Math.min(6, Math.round(pl.iy(pt.y))));
        if (mode !== 'q') p = np; if (mode !== 'p') q = nq;
        draw();
      });
      el.append(h('div', { class: 'ctrls' }, M.seg([{ label: 'y = ax² + q', value: 'q' }, { label: 'y = a(x − p)²', value: 'p' }, { label: 'y = a(x − p)² + q', value: 'both' }].map((o) => ({ ...o, label: sp(o.label) })), mode, (m) => { mode = m; draw(); }), h('span', { class: 'muted' }, '보라색 점을 끌어 보세요')),
        h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 400px', maxWidth: '600px' } }, svg),
          h('div', { class: 'col' }, M.slider({ label: 'a', min: -3, max: 3, step: 0.5, value: 1, skip: 0, fmt: (v) => M.num(v), onInput: (v) => { a = v || 0.5; draw(); } }).el, info)));
      draw();
    },
  });

  /* 4. 그래프 맞히기 게임 */
  M.reg('u4a4', {
    unit: U, sec: 2, page: 133, kind: 'game', title: '포물선 맞히기 게임',
    concept: `<p>y = a(x − p)<sup>2</sup> + q 에서 <b>a는 모양(볼록 방향과 폭)</b>, <b>(p, q)는 꼭짓점 위치</b>를 정해요.</p><p>주황 점선 포물선과 똑같아지도록 a, p, q를 맞춰 보세요. 모드를 바꾸면 식을 보고 그래프를 그리는 연습도 할 수 있어요.</p>`,
    mount(el) {
      let T, a = 1, p = 0, q = 0, mode = 'graph', score = 0, revealed = false, solved = false;
      const svg = M.svg(560, 520);
      const prompt = h('div', { class: 'eq' });
      const stat = h('div', { class: 'ctrls' });
      const slA = M.slider({ label: 'a', min: -3, max: 3, step: 0.5, value: 1, skip: 0, fmt: (v) => M.num(v), onInput: (v) => { a = v || 0.5; draw(); } });
      const slP = M.slider({ label: 'p', min: -5, max: 5, value: 0, onInput: (v) => { p = v; draw(); } });
      const slQ = M.slider({ label: 'q', min: -5, max: 5, value: 0, onInput: (v) => { q = v; draw(); } });
      function gen() {
        T = { a: M.pick([-2, -1, -0.5, 0.5, 1, 2]), p: M.rand(-4, 4), q: M.rand(-4, 4) };
        a = 1; p = 0; q = 0; slA.set(1); slP.set(0); slQ.set(0); revealed = false; solved = false; draw();
      }
      function draw() {
        M.clear(svg);
        const pl = M.plane(svg, { w: 560, h: 520, xmin: -6, xmax: 6, ymin: -6, ymax: 7, grid: 1, label: 1 });
        const match = Math.abs(a - T.a) < 1e-9 && p === T.p && q === T.q;
        if (mode === 'graph' || revealed || match) svg.append(s('path', { d: pl.fpath((x) => T.a * (x - T.p) ** 2 + T.q), fill: 'none', stroke: '#e8772e', 'stroke-width': 7, opacity: .55, 'stroke-dasharray': match ? '0' : '12 8' }));
        svg.append(s('path', { d: pl.fpath((x) => a * (x - p) ** 2 + q), fill: 'none', stroke: '#7a4ff0', 'stroke-width': 3.5 }));
        svg.append(s('circle', { cx: pl.X(p), cy: pl.Y(q), r: 6, fill: '#7a4ff0' }));
        prompt.innerHTML = mode === 'graph'
          ? (revealed || match ? `정답: <span style="color:#e8772e">${vform(T.a, T.p, T.q)}</span>` : '주황 점선 그래프의 식은?')
          : `이 식의 그래프를 그려요: <span style="color:#e8772e">${vform(T.a, T.p, T.q)}</span>`;
        if (match && !solved) { solved = true; if (!revealed) score++; M.cheer('딱 맞았어요!'); }
        M.clear(stat).append(h('span', { class: 'tag g' }, `맞힌 문제 ${score}`), h('span', { class: 'tag', html: '지금 내 식: ' + vform(a, p, q) }));
      }
      el.append(h('div', { class: 'ctrls' }, M.seg([{ label: '그래프 보고 식 맞히기', value: 'graph' }, { label: '식 보고 그래프 그리기', value: 'eq' }], mode, (m) => { mode = m; gen(); })),
        h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 400px', maxWidth: '600px' } }, svg),
          h('div', { class: 'col' }, prompt, slA.el, slP.el, slQ.el, stat,
            h('div', { class: 'ctrls' }, M.btn('정답 보기', () => { revealed = true; draw(); }, 'ghost'), M.btn('새 문제 ▶', gen, 'primary')))));
      gen();
    },
  });

  /* 5. 일반형 → 표준형 */
  const gprobs = [
    { a: 1, b: -4, c: 3, p: 2, q: -1, steps: ['y = x² − 4x + 3', ['y = (x² − 4x <b class="badc">+ 4 − 4</b>) + 3', 'x의 계수 −4의 절반은 −2, 그 제곱 4를 더하고 빼요'], ['y = (x − 2)² − 4 + 3', '괄호 안을 완전제곱식으로'], ['y = (x − 2)² − 1', '꼭짓점 (2, −1), 축 x = 2']] },
    { a: 2, b: 8, c: 5, p: -2, q: -3, steps: ['y = 2x² + 8x + 5', ['y = 2(x² + 4x) + 5', 'x²의 계수 2로 앞의 두 항을 묶어요'], ['y = 2(x² + 4x <b class="badc">+ 4 − 4</b>) + 5', '4의 절반 2, 그 제곱 4를 더하고 빼요'], ['y = 2(x + 2)² − 8 + 5', '−4를 괄호 밖으로 꺼낼 때 2를 곱해요: 2 × (−4) = −8'], ['y = 2(x + 2)² − 3', '꼭짓점 (−2, −3), 축 x = −2']] },
    { a: -1, b: 6, c: -5, p: 3, q: 4, steps: ['y = −x² + 6x − 5', ['y = −(x² − 6x) − 5', '−1로 묶으면 부호가 바뀌어요'], ['y = −(x² − 6x <b class="badc">+ 9 − 9</b>) − 5', '−6의 절반 −3, 그 제곱 9'], ['y = −(x − 3)² + 9 − 5', '−(−9) = +9'], ['y = −(x − 3)² + 4', '꼭짓점 (3, 4), 축 x = 3']] },
    { a: -2, b: -4, c: 1, p: -1, q: 3, steps: ['y = −2x² − 4x + 1', ['y = −2(x² + 2x) + 1', '−2로 묶어요'], ['y = −2(x² + 2x <b class="badc">+ 1 − 1</b>) + 1', '2의 절반 1, 그 제곱 1'], ['y = −2(x + 1)² + 2 + 1', '−2 × (−1) = +2'], ['y = −2(x + 1)² + 3', '꼭짓점 (−1, 3), 축 x = −1']] },
  ];
  M.reg('u4a5', {
    unit: U, sec: 3, page: 134, kind: 'step', title: 'y = ax² + bx + c 변신시키기',
    concept: `<p>y = ax<sup>2</sup> + bx + c 를 <b>y = a(x − p)<sup>2</sup> + q</b> 꼴로 바꾸면 꼭짓점과 축이 바로 보여요.</p><p>그래프를 그릴 때는 ① 볼록한 방향(a의 부호) ② 꼭짓점 (p, q) ③ y축과 만나는 점 (0, c)를 확인해요.</p>`,
    mount(el) {
      const problems = gprobs.map((g) => ({
        title: sp(g.steps[0]),
        steps: [{ html: sp(g.steps[0]) }, ...g.steps.slice(1).map(([t, n]) => ({ html: sp(t), note: sp(n) })),
          { html: `${g.a > 0 ? '아래로 볼록' : '위로 볼록'} · 꼭짓점 (${M.minus(g.p)}, ${M.minus(g.q)}) · y절편 ${M.minus(g.c)}`, note: 'x = 0 을 넣으면 y축과 만나는 점 (0, c)' }],
        g,
      }));
      const st = M.stepper(problems, {
        side: true,
        onStep(pi, si, side) {
          const { g } = problems[pi], last = problems[pi].steps.length - 1;
          const svg = M.svg(460, 460);
          const pl = M.plane(svg, { w: 460, h: 460, xmin: -6, xmax: 6, ymin: -6, ymax: 6, grid: 1, label: 2 });
          if (si >= last - 1) {
            svg.append(s('line', { x1: pl.X(g.p), y1: 0, x2: pl.X(g.p), y2: 460, stroke: '#e5484d', 'stroke-dasharray': '5 5', 'stroke-width': 2 }));
            svg.append(s('circle', { cx: pl.X(g.p), cy: pl.Y(g.q), r: 8, fill: '#7a4ff0' }), s('text', { x: pl.X(g.p) + 12, y: pl.Y(g.q) + (g.a > 0 ? 24 : -12), 'font-size': 17, 'font-weight': 800, fill: '#7a4ff0', text: `꼭짓점(${M.minus(g.p)}, ${M.minus(g.q)})` }));
          }
          if (si >= last) {
            svg.append(s('path', { d: pl.fpath((x) => g.a * x * x + g.b * x + g.c), fill: 'none', stroke: '#7a4ff0', 'stroke-width': 4 }));
            svg.append(s('circle', { cx: pl.X(0), cy: pl.Y(g.c), r: 7, fill: '#12a36d' }), s('text', { x: pl.X(0) + 10, y: pl.Y(g.c) - 8, 'font-size': 16, 'font-weight': 800, fill: '#12a36d', text: `(0, ${M.minus(g.c)})` }));
          }
          if (si < last - 1) svg.append(s('text', { x: 230, y: 230, 'text-anchor': 'middle', 'font-size': 22, fill: '#9aa3b5', 'font-weight': 800, text: '꼭짓점을 찾으면 그래프가 나타나요' }));
          M.clear(side).append(h('div', { class: 'svgbox' }, svg));
        },
      });
      el.append(st.el);
      return st.cleanup;
    },
  });

  /* 6. 울타리로 최대 넓이 */
  M.reg('u4a6', {
    unit: U, sec: 3, page: 140, kind: 'op', title: '울타리 40 m로 가장 넓은 우리 만들기',
    concept: `<p>교과서 140쪽 활동이에요. 한쪽이 벽인 곳에 길이 40 m 울타리로 직사각형 가축우리를 만들어요.</p><p>세로를 x m라 하면 가로는 (40 − 2x) m, 넓이는 <b>y = x(40 − 2x) = −2x<sup>2</sup> + 40x</b>. 이차함수의 최댓값을 찾는 문제예요!</p>`,
    mount(el) {
      let x = 5, best = 0, revealed = false;
      const yard = M.svg(460, 300);
      const graph = M.svg(460, 360);
      const read = h('div', { class: 'col', style: { gap: '8px' } });
      const rec = h('div', { class: 'chips' });
      const tries = new Map();
      function draw() {
        const w = 40 - 2 * x, A = x * w;
        tries.set(x, A); best = Math.max(best, A);
        M.clear(yard);
        const S = 10, OX = 230 - w * S / 2, OY = 40;
        yard.append(s('rect', { x: 10, y: 14, width: 440, height: 26, fill: '#c9a27a' }), s('text', { x: 230, y: 33, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#fff', text: '벽' }));
        yard.append(s('rect', { x: OX, y: OY, width: w * S, height: x * S, fill: 'rgba(18,163,109,.18)' }));
        yard.append(s('path', { d: `M${OX},${OY} V${OY + x * S} H${OX + w * S} V${OY}`, fill: 'none', stroke: '#7a4f2a', 'stroke-width': 5, 'stroke-dasharray': '2 6', 'stroke-linecap': 'round' }));
        yard.append(s('text', { x: 230, y: OY + x * S + 26, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#172033', text: `가로 ${M.num(w)} m` }));
        yard.append(s('text', { x: OX - 8, y: OY + x * S / 2 + 6, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 800, fill: '#172033', text: `${M.num(x)} m` }));
        if (x * S > 40 && w * S > 90) yard.append(s('text', { x: 230, y: OY + x * S / 2 + 8, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#0b7a50', text: `${M.num(A)} m²` }));
        M.clear(graph);
        const pl = M.plane(graph, { w: 460, h: 360, xmin: -1, xmax: 21, ymin: -15, ymax: 230, grid: 50, label: 50, xl: 'x', yl: 'y' });
        for (let k = 5; k <= 20; k += 5) graph.append(s('text', { x: pl.X(k), y: pl.Y(0) + 18, class: 'tick', 'text-anchor': 'middle', text: k }));
        graph.append(s('path', { d: pl.fpath((t) => -2 * t * t + 40 * t, 0, 20), fill: 'none', stroke: revealed ? '#7a4ff0' : '#d5d9e3', 'stroke-width': 3, 'stroke-dasharray': revealed ? '0' : '6 6' }));
        tries.forEach((v, k) => graph.append(s('circle', { cx: pl.X(k), cy: pl.Y(v), r: 4, fill: '#9aa3b5' })));
        graph.append(s('circle', { cx: pl.X(x), cy: pl.Y(A), r: 9, fill: '#12a36d', stroke: '#fff', 'stroke-width': 3 }));
        if (revealed) graph.append(s('circle', { cx: pl.X(10), cy: pl.Y(200), r: 7, fill: '#e5484d' }), s('text', { x: pl.X(10), y: pl.Y(200) - 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#e5484d', text: '최댓값 (10, 200)' }));
        M.clear(read).append(h('div', { class: 'big', html: `넓이 y = ${M.num(x)} × ${M.num(w)} = <b class="good">${M.num(A)}</b> m<sup>2</sup>` }), h('div', { class: 'muted', html: `지금까지 찾은 가장 넓은 우리: <b>${M.num(best)} m<sup>2</sup></b>` }),
          revealed ? h('div', { class: 'infobox', html: 'y = −2x<sup>2</sup> + 40x = −2(x − 10)<sup>2</sup> + 200<br>→ <b>x = 10일 때 최댓값 200</b>. 세로 10 m, 가로 20 m!' }) : null);
      }
      el.append(M.slider({ label: '세로 x (m)', min: 1, max: 19, step: 0.5, value: x, fmt: (v) => M.num(v), onInput: (v) => { x = v; draw(); } }).el,
        h('div', { class: 'row', style: { marginTop: '14px' } }, h('div', { class: 'svgbox', style: { flex: '1 1 380px' } }, yard), h('div', { class: 'svgbox', style: { flex: '1 1 380px' } }, graph)),
        h('div', { class: 'row', style: { marginTop: '12px', alignItems: 'center' } }, read, rec, M.btn('식으로 최댓값 확인', () => { revealed = true; draw(); }, 'primary')));
      draw();
    },
  });

  /* 7. 보스 퀴즈 */
  M.reg('u4a7', {
    unit: U, sec: 4, page: 141, kind: 'quiz', title: 'Ⅳ단원 보스 퀴즈',
    mount(el) {
      el.append(M.quiz([
        { q: '다음 중 이차함수인 것은?', choices: ['y = 3x − 1', 'y = x² − x(x + 2)', 'y = (x − 1)(x + 2)', `y = ${fr(2, 'x')}`].map(sp), a: 2, ex: sp('전개하면 y = x² + x − 2') },
        { q: '그래프의 폭이 가장 좁은 것은?', choices: ['y = x²', 'y = −3x²', `y = ${fr(1, 2)}x²`, 'y = 2x²'].map(sp), a: 1, ex: '|a|가 클수록 폭이 좁아요. |−3| = 3이 가장 커요.' },
        { q: sp('y = 2x²의 그래프를 y축 방향으로 −3만큼 평행이동한 식은?'), choices: ['y = 2x² − 3', 'y = 2(x − 3)²', 'y = 2(x + 3)²', 'y = 2x² + 3'].map(sp), a: 0 },
        { q: sp('y = −(x + 2)² + 5 의 꼭짓점은?'), choices: ['(2, 5)', '(−2, 5)', '(2, −5)', '(−2, −5)'], a: 1, ex: sp('y = −(x − (−2))² + 5') },
        { q: sp('y = 3(x − 1)² − 4 의 축의 방정식은?'), choices: ['x = −1', 'x = 1', 'y = −4', 'x = 3'], a: 1 },
        { q: sp('y = x² − 6x + 7 의 꼭짓점은?'), choices: ['(3, −2)', '(−3, −2)', '(3, 7)', '(6, 7)'], a: 0, ex: sp('(x − 3)² − 9 + 7 = (x − 3)² − 2') },
        { q: sp('y = −x² + 4x 의 최댓값은?'), choices: ['2', '4', '8', '최댓값 없음'], a: 1, ex: sp('−(x − 2)² + 4 이므로 x = 2일 때 최댓값 4') },
        { q: sp('y = ax²의 그래프가 점 (2, 8)을 지날 때 a는?'), choices: ['1', '2', '4', '16'], a: 1, ex: '8 = a × 4' },
      ]));
    },
  });
})();
