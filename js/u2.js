/* Ⅱ. 다항식의 곱셈과 인수분해 */
(function () {
  const { h, s } = M;
  const U = 'u2';
  const sq = (x) => `${x}<sup>2</sup>`;

  /* 1. 넓이로 보는 다항식의 곱셈 */
  M.reg('u2a1', {
    unit: U, sec: 0, page: 50, kind: 'op', title: '직사각형 넓이로 전개하기',
    concept: `<p>(a + b)(c + d)는 가로가 a + b, 세로가 c + d인 직사각형의 넓이예요. 네 조각으로 나누면</p>
      <p class="eq">(a + b)(c + d) = ac + ad + bc + bd</p><p>분배법칙으로 괄호를 풀어 하나의 다항식으로 나타내는 것을 <b>전개</b>라고 해요.</p>`,
    mount(el) {
      const v = { a: 4, b: 2, c: 3, d: 2 };
      const W = 560, H = 460, UN = 52, OX = 60, OY = 40;
      const svg = M.svg(W, H);
      const g = s('g'); svg.append(g);
      const eq = h('div', { class: 'col', style: { gap: '10px' } });
      const cols = ['#2f6fed', '#12a36d', '#e8772e', '#7a4ff0'];
      function draw() {
        M.clear(g);
        const { a, b, c, d } = v;
        const rects = [[0, 0, a, c, 'ac'], [a, 0, b, c, 'bc'], [0, c, a, d, 'ad'], [a, c, b, d, 'bd']];
        rects.forEach(([x, y, w, hh, t], i) => {
          g.append(s('rect', { x: OX + x * UN, y: OY + y * UN, width: w * UN, height: hh * UN, fill: cols[i], 'fill-opacity': .18, stroke: cols[i], 'stroke-width': 3 }));
          g.append(s('text', { x: OX + (x + w / 2) * UN, y: OY + (y + hh / 2) * UN - 2, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: cols[i], 'font-style': 'italic', text: t }));
          g.append(s('text', { x: OX + (x + w / 2) * UN, y: OY + (y + hh / 2) * UN + 24, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: '#4b5468', text: `${w}×${hh}=${w * hh}` }));
        });
        const top = (x, w, t) => g.append(s('text', { x: OX + (x + w / 2) * UN, y: OY - 12, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, 'font-style': 'italic', fill: '#172033', text: t }));
        const left = (y, hh, t) => g.append(s('text', { x: OX - 14, y: OY + (y + hh / 2) * UN + 8, 'text-anchor': 'end', 'font-size': 22, 'font-weight': 800, 'font-style': 'italic', fill: '#172033', text: t }));
        top(0, a, `a=${a}`); top(a, b, `b=${b}`); left(0, c, `c=${c}`); left(c, d, `d=${d}`);
        const tot = (a + b) * (c + d);
        M.clear(eq).append(
          h('div', { class: 'eq', html: '(<i>a</i> + <i>b</i>)(<i>c</i> + <i>d</i>) = <i style="color:#2f6fed">ac</i> + <i style="color:#e8772e">ad</i> + <i style="color:#12a36d">bc</i> + <i style="color:#7a4ff0">bd</i>' }),
          h('div', { class: 'big', html: `큰 직사각형: (${a} + ${b}) × (${c} + ${d}) = ${a + b} × ${c + d} = <b>${tot}</b>` }),
          h('div', { class: 'big', html: `네 조각의 합: <span style="color:#2f6fed">${a * c}</span> + <span style="color:#e8772e">${a * d}</span> + <span style="color:#12a36d">${b * c}</span> + <span style="color:#7a4ff0">${b * d}</span> = <b>${a * c + a * d + b * c + b * d}</b>` }),
          h('div', { class: 'tag g', style: { alignSelf: 'flex-start', fontSize: '1.1rem' } }, '두 값이 항상 같아요!'));
      }
      const mk = (k, lab) => M.slider({ label: lab, min: 1, max: k === 'a' || k === 'c' ? 5 : 3, step: 1, value: v[k], onInput: (x) => { v[k] = x; draw(); } }).el;
      el.append(h('div', { class: 'row' },
        h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '600px' } }, svg),
        h('div', { class: 'col' }, eq, mk('a', 'a'), mk('b', 'b'), mk('c', 'c'), mk('d', 'd'))));
      draw();
    },
  });

  /* 2. 곱셈 공식 눈으로 보기 */
  M.reg('u2a2', {
    unit: U, sec: 1, page: 57, kind: 'op', title: '곱셈 공식을 그림으로',
    concept: `<ul><li>(a + b)<sup>2</sup> = a<sup>2</sup> + 2ab + b<sup>2</sup></li><li>(a − b)<sup>2</sup> = a<sup>2</sup> − 2ab + b<sup>2</sup></li><li>(a + b)(a − b) = a<sup>2</sup> − b<sup>2</sup></li><li>(x + a)(x + b) = x<sup>2</sup> + (a + b)x + ab</li></ul>
      <p>외우기 전에 그림으로 먼저 이해해 봐요. (a + b)<sup>2</sup> ≠ a<sup>2</sup> + b<sup>2</sup> 인 이유가 보여요.</p>`,
    mount(el) {
      let mode = 'sum', a = 5, b = 2, cut = 0;
      const W = 600, H = 460, UN = 54, OX = 80, OY = 50;
      const svg = M.svg(W, H);
      const g = s('g'); svg.append(g);
      const txt = h('div', { class: 'col', style: { gap: '10px' } });
      const extra = h('div', { class: 'ctrls' });
      const R = (x, y, w, hh, fill, op = .2, attrs = {}) => s('rect', Object.assign({ x: OX + x * UN, y: OY + y * UN, width: w * UN, height: hh * UN, fill, 'fill-opacity': op, stroke: fill, 'stroke-width': 3 }, attrs));
      const T = (x, y, t, fill = '#172033', size = 24) => s('text', { x: OX + x * UN, y: OY + y * UN + size / 3, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 800, 'font-style': 'italic', fill, text: t });
      function draw() {
        M.clear(g); M.clear(extra);
        if (mode === 'sum') {
          g.append(R(0, 0, a, a, '#2f6fed'), R(a, 0, b, a, '#12a36d'), R(0, a, a, b, '#12a36d'), R(a, a, b, b, '#e8772e'));
          g.append(T(a / 2, a / 2, 'a²', '#2f6fed', 30), T(a + b / 2, a / 2, 'ab', '#12a36d'), T(a / 2, a + b / 2, 'ab', '#12a36d'), T(a + b / 2, a + b / 2, 'b²', '#e8772e', 20));
          g.append(T(a / 2, -0.35, 'a'), T(a + b / 2, -0.35, 'b'), T(-0.35, a / 2, 'a'), T(-0.35, a + b / 2, 'b'));
          M.clear(txt).append(h('div', { class: 'eq', html: '(a + b)<sup>2</sup> = <span style="color:#2f6fed">a<sup>2</sup></span> + <span style="color:#12a36d">2ab</span> + <span style="color:#e8772e">b<sup>2</sup></span>' }),
            h('div', { class: 'big', html: `(${a} + ${b})<sup>2</sup> = ${(a + b) ** 2} = ${a * a} + ${2 * a * b} + ${b * b}` }),
            h('div', { class: 'infobox', html: `a<sup>2</sup> + b<sup>2</sup> = ${a * a + b * b}만 있으면 초록색 <b>ab 두 조각(${2 * a * b})</b>이 빠져요!` }));
        } else if (mode === 'diff') {
          const c = a - b;
          g.append(R(0, 0, a, a, '#cfd6e4', .25));
          g.append(R(0, 0, c, c, '#2f6fed', .25));
          g.append(R(c, 0, b, a, '#e5484d', .12, { 'stroke-dasharray': '8 5' }), R(0, c, a, b, '#e5484d', .12, { 'stroke-dasharray': '8 5' }));
          g.append(R(c, c, b, b, '#7a4ff0', .35));
          g.append(T(c / 2, c / 2, '(a−b)²', '#2f6fed', 26), T(c + b / 2, c / 2, 'ab', '#e5484d'), T(c / 2, c + b / 2, 'ab', '#e5484d'), T(c + b / 2, c + b / 2, 'b²', '#7a4ff0', 20));
          g.append(T(a / 2, -0.35, 'a'), T(-0.4, c / 2, 'a−b'), T(-0.35, c + b / 2, 'b'));
          M.clear(txt).append(h('div', { class: 'eq', html: '(a − b)<sup>2</sup> = a<sup>2</sup> <span class="badc">− 2ab</span> <span style="color:#7a4ff0">+ b<sup>2</sup></span>' }),
            h('div', { class: 'big', html: `(${a} − ${b})<sup>2</sup> = ${c * c} = ${a * a} − ${2 * a * b} + ${b * b}` }),
            h('div', { class: 'infobox', html: '큰 정사각형 a<sup>2</sup>에서 빨간 띠 ab 두 개를 빼면, 보라색 b<sup>2</sup> 칸을 <b>두 번 빼게</b> 돼요. 그래서 b<sup>2</sup>을 한 번 다시 더해요.' }));
        } else if (mode === 'pm') {
          const c = a - b;
          g.append(R(0, 0, a, c, '#2f6fed', .2));
          const strip = s('g', { style: `transition: transform .9s ease; transform-origin: ${OX}px ${OY + c * UN}px` });
          strip.append(R(0, c, c, b, '#12a36d', .25), T(c / 2, c + b / 2, '(a−b)b', '#12a36d', 20));
          g.append(strip);
          if (cut) requestAnimationFrame(() => requestAnimationFrame(() => { strip.style.transform = `translate(${(a + b) * UN}px, ${-c * UN}px) rotate(90deg)`; }));
          g.append(R(c, c, b, b, '#e5484d', .08, { 'stroke-dasharray': '6 5' }), T(c + b / 2, c + b / 2, 'b² 빼기', '#e5484d', 16));
          g.append(T(c / 2, c / 2, 'a(a−b)', '#2f6fed', 22), T(a / 2, -0.35, 'a'));
          M.clear(txt).append(h('div', { class: 'eq', html: '(a + b)(a − b) = a<sup>2</sup> − b<sup>2</sup>' }),
            h('div', { class: 'big', html: `(${a} + ${b})(${a} − ${b}) = ${(a + b) * c} = ${a * a} − ${b * b}` }),
            h('div', { class: 'infobox', html: cut ? '초록 띠를 옮겨 붙이니 가로 a + b, 세로 a − b인 직사각형이 됐어요!' : 'a<sup>2</sup>에서 b<sup>2</sup> 조각을 잘라 낸 모양이에요. 초록 띠를 오른쪽으로 옮겨 볼까요?' }));
          extra.append(M.btn(cut ? '되돌리기' : '초록 띠 옮겨 붙이기', () => { cut = cut ? 0 : 1; draw(); }, 'primary'));
        }
      }
      el.append(h('div', { class: 'ctrls' }, M.seg([{ label: '(a + b)²', value: 'sum' }, { label: '(a − b)²', value: 'diff' }, { label: '(a + b)(a − b)', value: 'pm' }], mode, (m) => { mode = m; cut = 0; draw(); })),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '620px' } }, svg),
          h('div', { class: 'col' }, txt, extra,
            M.slider({ label: 'a', min: 3, max: 6, value: a, onInput: (x) => { a = x; if (b >= a) b = a - 1; draw(); } }).el,
            M.slider({ label: 'b', min: 1, max: 3, value: b, onInput: (x) => { b = Math.min(x, a - 1); draw(); } }).el)));
      draw();
    },
  });

  /* 3. 대수 타일로 인수분해 */
  M.reg('u2a3', {
    unit: U, sec: 2, page: 62, kind: 'op', title: '대수 타일로 직사각형 만들기',
    concept: `<p><b>인수분해</b>는 전개의 반대예요. 하나의 다항식을 두 개 이상의 다항식의 곱으로 나타내요.</p>
      <p>x<sup>2</sup> + 5x + 6의 타일(큰 정사각형 1개, 막대 5개, 작은 정사각형 6개)을 빈틈없이 <b>직사각형</b>으로 붙이면, 가로와 세로가 바로 인수예요.</p>`,
    mount(el) {
      const probs = [[5, 6], [4, 3], [7, 12], [6, 9], [8, 15], [7, 10], [6, 8], [9, 14]];
      let pi = 0, m = 1, n = 1;
      const X = 150, T = 32, OX = 70, OY = 50;
      const svg = M.svg(560, 500);
      const g = s('g'); svg.append(g);
      const stat = h('div', { class: 'col', style: { gap: '10px' } });
      const target = h('div', { class: 'eq' });
      const sm = M.stepperNum({ label: '오른쪽 막대 수', min: 0, max: 9, value: m, onChange: (v) => { m = v; draw(); } });
      const sn = M.stepperNum({ label: '아래쪽 막대 수', min: 0, max: 9, value: n, onChange: (v) => { n = v; draw(); } });
      function draw() {
        const [b, c] = probs[pi];
        target.innerHTML = `x<sup>2</sup> + ${b}x + ${c}`;
        M.clear(g);
        g.append(s('rect', { x: OX, y: OY, width: X, height: X, rx: 6, fill: '#2f6fed', 'fill-opacity': .85 }), s('text', { x: OX + X / 2, y: OY + X / 2 + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#fff', 'font-style': 'italic', text: 'x²' }));
        for (let i = 0; i < m; i++) g.append(s('rect', { x: OX + X + i * T + 2, y: OY, width: T - 4, height: X, rx: 5, fill: '#12a36d', 'fill-opacity': .85 }), s('text', { x: OX + X + i * T + T / 2, y: OY + X / 2 + 7, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#fff', 'font-style': 'italic', text: 'x' }));
        for (let j = 0; j < n; j++) g.append(s('rect', { x: OX, y: OY + X + j * T + 2, width: X, height: T - 4, rx: 5, fill: '#12a36d', 'fill-opacity': .85 }), s('text', { x: OX + X / 2, y: OY + X + j * T + T / 2 + 7, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#fff', 'font-style': 'italic', text: 'x' }));
        const units = m * n;
        let k = 0;
        for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) {
          const over = k >= c; k++;
          g.append(s('rect', { x: OX + X + i * T + 2, y: OY + X + j * T + 2, width: T - 4, height: T - 4, rx: 4, fill: over ? '#e5484d' : '#e8772e', 'fill-opacity': over ? .35 : .9, stroke: over ? '#e5484d' : 'none', 'stroke-dasharray': '4 3' }));
        }
        g.append(s('text', { x: OX + (X + m * T) / 2, y: OY - 14, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, 'font-style': 'italic', fill: '#172033', text: m ? `x + ${m}` : 'x' }));
        g.append(s('text', { x: OX - 12, y: OY + (X + n * T) / 2 + 8, 'text-anchor': 'end', 'font-size': 24, 'font-weight': 800, 'font-style': 'italic', fill: '#172033', text: n ? `x + ${n}` : 'x' }));
        const okX = m + n === b, okU = units === c;
        M.clear(stat).append(
          h('div', { class: 'big', html: `초록 막대(x 타일): <span class="${okX ? 'good' : 'badc'}">${m + n}</span> / ${b} ${okX ? '✓' : ''}` }),
          h('div', { class: 'big', html: `주황 칸(1 타일): <span class="${okU ? 'good' : 'badc'}">${units}</span> / ${c} ${okU ? '✓' : units > c ? '(남는 칸이 생겨요)' : '(모자라요)'}` }),
          okX && okU ? h('div', { class: 'eq good', html: `x<sup>2</sup> + ${b}x + ${c} = (x + ${m})(x + ${n})` }) : h('div', { class: 'muted' }, '가로와 세로의 막대 수를 바꿔서 타일을 남김없이 모두 써 보세요.'));
        if (okX && okU) M.cheer('직사각형 완성!');
      }
      el.append(h('div', { class: 'ctrls' }, h('b', null, '문제'), M.seg(probs.map(([b, c], i) => ({ label: `x²+${b}x+${c}`, value: i })), 0, (v) => { pi = v; m = 1; n = 1; sm.set(1); sn.set(1); draw(); })),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '600px' } }, svg),
          h('div', { class: 'col' }, h('div', null, h('div', { class: 'muted' }, '가지고 있는 타일'), target), sm.el, sn.el, stat,
            M.info('힌트: 막대의 합은 x의 계수, 작은 칸의 수(곱)는 상수항과 같아야 해요. <b>곱해서 c, 더해서 b</b>인 두 수!'))));
      draw();
    },
  });

  /* 4. 합·곱 스피드 퀴즈 */
  M.reg('u2a4', {
    unit: U, sec: 3, page: 65, kind: 'game', title: '곱해서 □, 더해서 △ 스피드 게임',
    concept: `<p class="eq">x<sup>2</sup> + (a + b)x + ab = (x + a)(x + b)</p><p><b>곱해서 상수항, 더해서 x의 계수</b>가 되는 두 정수를 찾으면 인수분해 끝! 부호까지 꼭 확인해요.</p>`,
    mount(el) {
      let a, b, shown = false, cnt = 0, level = 'easy', tid = null, left = 0;
      const prob = h('div', { class: 'bigcard', style: { fontSize: '3rem', margin: '0 auto' } });
      const hint = h('div', { class: 'big', style: { textAlign: 'center' } });
      const ans = h('div', { class: 'eq', style: { textAlign: 'center', minHeight: '48px' } });
      const clock = h('div', { class: 'huge', style: { textAlign: 'center' } });
      const cntEl = h('span', { class: 'tag' });
      function gen() {
        do {
          if (level === 'easy') { a = M.rand(1, 9); b = M.rand(1, 9); }
          else { a = M.rand(-9, 9); b = M.rand(-9, 9); }
        } while (a === 0 || b === 0 || a + b === 0);
        shown = false; cnt++; cntEl.textContent = `${cnt}번째 문제`;
        const B = a + b, C = a * b;
        const xs = (B > 0 ? '+ ' : '− ') + (Math.abs(B) === 1 ? '' : Math.abs(B)) + 'x';
        prob.innerHTML = `<span>x<sup>2</sup> ${xs} ${C > 0 ? '+' : '−'} ${Math.abs(C)}</span>`;
        hint.innerHTML = `곱해서 <b style="color:#e8772e">${M.minus(a * b)}</b>, 더해서 <b style="color:#12a36d">${M.minus(a + b)}</b>인 두 수는?`;
        ans.innerHTML = '';
        clearInterval(tid); left = 10; clock.textContent = left;
        tid = setInterval(() => { left--; clock.textContent = Math.max(left, 0); if (left <= 0) { clearInterval(tid); clock.textContent = '땡!'; } }, 1000);
      }
      const fmt = (k) => (k > 0 ? `x + ${k}` : `x − ${-k}`);
      function show() {
        clearInterval(tid); shown = true;
        ans.innerHTML = `두 수: <b>${M.minus(a)}</b>, <b>${M.minus(b)}</b> → <span class="good">(${fmt(a)})(${fmt(b)})</span>`;
      }
      el.append(h('div', { class: 'ctrls' }, M.seg([{ label: '양수만', value: 'easy' }, { label: '음수 포함', value: 'hard' }], level, (v) => { level = v; gen(); }), cntEl),
        h('div', { class: 'col', style: { alignItems: 'center', gap: '16px' } }, clock, prob, hint, ans,
          h('div', { class: 'ctrls' }, M.btn('정답 공개', show, 'ghost lg'), M.btn('다음 문제 ▶', gen, 'primary lg'))),
        h('p', { class: 'muted', style: { textAlign: 'center' } }, '10초 안에 모둠별로 답을 외치게 해 보세요.'));
      gen();
      return () => clearInterval(tid);
    },
  });

  /* 5. 인수분해 퍼즐로 그림 완성 */
  const bear = `<svg class="pic" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
    <rect width="300" height="300" fill="#bfe3c6"/><circle cx="250" cy="50" r="28" fill="#fff3b0"/>
    <path d="M0 250 Q80 200 150 240 T300 230 V300 H0Z" fill="#8cc79a"/>
    <ellipse cx="150" cy="250" rx="110" ry="80" fill="#1d1d22"/>
    <path d="M95 215 Q150 260 205 215 Q190 245 150 252 Q110 245 95 215Z" fill="#f6f1e1"/>
    <circle cx="95" cy="70" r="30" fill="#1d1d22"/><circle cx="205" cy="70" r="30" fill="#1d1d22"/>
    <circle cx="95" cy="70" r="14" fill="#4a3b38"/><circle cx="205" cy="70" r="14" fill="#4a3b38"/>
    <ellipse cx="150" cy="130" rx="80" ry="72" fill="#1d1d22"/>
    <ellipse cx="150" cy="160" rx="38" ry="28" fill="#c8a27a"/>
    <ellipse cx="150" cy="146" rx="15" ry="10" fill="#1d1d22"/>
    <path d="M150 156 V168 M140 172 Q150 178 160 172" stroke="#1d1d22" stroke-width="3" fill="none"/>
    <circle cx="118" cy="118" r="7" fill="#fff"/><circle cx="182" cy="118" r="7" fill="#fff"/>
    <circle cx="119" cy="119" r="4" fill="#1d1d22"/><circle cx="183" cy="119" r="4" fill="#1d1d22"/>
  </svg>`;
  M.reg('u2a5', {
    unit: U, sec: 4, page: 61, kind: 'game', title: '인수분해 퍼즐: 나는 누구일까요?',
    concept: `<ul><li>공통인수 묶기: ma + mb = m(a + b)</li><li>완전제곱식: a<sup>2</sup> ± 2ab + b<sup>2</sup> = (a ± b)<sup>2</sup></li><li>합차: a<sup>2</sup> − b<sup>2</sup> = (a + b)(a − b)</li><li>acx<sup>2</sup> + (ad + bc)x + bd = (ax + b)(cx + d)</li></ul><p>교과서 61쪽 퍼즐처럼, 칸을 하나씩 맞히면 숨은 멸종 위기 동물이 나타나요.</p>`,
    mount(el) {
      const cells = [
        { q: 'x² − 9', a: '(x + 3)(x − 3)', w: ['(x − 3)²', '(x + 9)(x − 1)'] },
        { q: 'x² + 6x + 9', a: '(x + 3)²', w: ['(x + 9)(x + 1)', '(x + 3)(x − 3)'] },
        { q: '2x² + 4x', a: '2x(x + 2)', w: ['2(x² + 4x)', 'x(2x + 2)'] },
        { q: 'x² − x − 12', a: '(x − 4)(x + 3)', w: ['(x + 4)(x − 3)', '(x − 6)(x + 2)'] },
        { q: '4x² − 12x + 9', a: '(2x − 3)²', w: ['(4x − 3)(x − 3)', '(2x + 3)²'] },
        { q: '2x² + 5x + 3', a: '(2x + 3)(x + 1)', w: ['(2x + 1)(x + 3)', '(x + 3)(x + 1)'] },
        { q: '9a² − 4b²', a: '(3a + 2b)(3a − 2b)', w: ['(3a − 2b)²', '(9a + 4b)(a − b)'] },
        { q: '3x² − 5x − 2', a: '(3x + 1)(x − 2)', w: ['(3x − 1)(x + 2)', '(3x − 2)(x + 1)'] },
        { q: '6x² + x − 2', a: '(2x − 1)(3x + 2)', w: ['(2x + 1)(3x − 2)', '(6x − 1)(x + 2)'] },
      ];
      let sel = null, done = 0;
      const grid = h('div', { class: 'pgrid' });
      const opts = h('div', { class: 'opts' });
      const msg = h('div', { class: 'big' }, '칸을 하나 골라 보세요.');
      const sup = (t) => t.replace(/²/g, '<sup>2</sup>');
      const cellEls = cells.map((c, i) => {
        const b = h('button', { class: 'pcell', html: sup(c.q), onclick: () => choose(i) });
        grid.append(b); return b;
      });
      function choose(i) {
        sel = i; cellEls.forEach((b, k) => b.classList.toggle('sel', k === i));
        const c = cells[i];
        msg.innerHTML = `<span class="eq">${sup(c.q)}</span> 을(를) 인수분해하면?`;
        M.clear(opts);
        M.shuffle([c.a, ...c.w]).forEach((o) => {
          const b = h('button', { class: 'opt', html: sup(o), onclick: () => {
            if (o === c.a) {
              cellEls[i].classList.add('open'); done++; sel = null; M.clear(opts);
              msg.innerHTML = done === 9 ? '<span class="good">완성! 앞가슴의 하얀 반달무늬, 반달가슴곰이에요.</span>' : `<span class="good">정답!</span> ${done} / 9칸 열림`;
              M.cheer(done === 9 ? '그림 완성!' : '정답!');
            } else { M.shake(b); b.disabled = true; M.cheer('다시!', 'bad'); }
          } });
          opts.append(b);
        });
      }
      const puzzle = h('div', { class: 'puzzle', html: bear }); puzzle.append(grid);
      el.append(h('div', { class: 'row' }, puzzle, h('div', { class: 'col' }, msg, opts,
        M.btn('다시 하기', () => { cellEls.forEach((b) => b.classList.remove('open', 'sel')); done = 0; M.clear(opts); msg.textContent = '칸을 하나 골라 보세요.'; }, 'ghost'))));
    },
  });

  /* 6. 보스 퀴즈 */
  M.reg('u2a6', {
    unit: U, sec: 5, page: 75, kind: 'quiz', title: 'Ⅱ단원 보스 퀴즈',
    mount(el) {
      el.append(M.quiz([
        { q: '(x + 3)(x − 5)를 전개하면?', choices: ['x² − 2x − 15', 'x² + 2x − 15', 'x² − 8x − 15', 'x² − 15'].map((t) => t.replace(/²/g, '<sup>2</sup>')), a: 0, ex: 'x² + (3 − 5)x + 3 × (−5) = x² − 2x − 15'.replace(/²/g, '<sup>2</sup>') },
        { q: `(2a + b)${'<sup>2</sup>'}을 전개하면?`, choices: ['4a² + b²', '4a² + 2ab + b²', '4a² + 4ab + b²', '2a² + 4ab + b²'].map((t) => t.replace(/²/g, '<sup>2</sup>')), a: 2, ex: '(2a)² + 2 × 2a × b + b² = 4a² + 4ab + b²'.replace(/²/g, '<sup>2</sup>') },
        { q: '102 × 98을 곱셈 공식으로 계산하면?', choices: ['9996', '10004', '9604', '10096'], a: 0, ex: '(100 + 2)(100 − 2) = 100<sup>2</sup> − 2<sup>2</sup> = 10000 − 4 = 9996' },
        { q: 'x<sup>2</sup> + 7x + 12를 인수분해하면?', choices: ['(x + 2)(x + 6)', '(x + 3)(x + 4)', '(x + 1)(x + 12)', '(x − 3)(x − 4)'], a: 1, ex: '곱해서 12, 더해서 7인 두 수는 3과 4' },
        { q: 'x<sup>2</sup> + □x + 25가 완전제곱식이 되려면 □ 안의 양수는?', choices: ['5', '10', '25', '50'], a: 1, ex: '(x + 5)<sup>2</sup> = x<sup>2</sup> + 10x + 25' },
        { q: '49x<sup>2</sup> − 1을 인수분해하면?', choices: ['(7x − 1)<sup>2</sup>', '(49x + 1)(x − 1)', '(7x + 1)(7x − 1)', '7x(7x − 1)'], a: 2, ex: '(7x)<sup>2</sup> − 1<sup>2</sup> = (7x + 1)(7x − 1)' },
        { q: '2x<sup>2</sup> − x − 3을 인수분해하면?', choices: ['(2x − 3)(x + 1)', '(2x + 3)(x − 1)', '(2x + 1)(x − 3)', '(x − 3)(x + 1)'], a: 0, ex: '(2x − 3)(x + 1) = 2x<sup>2</sup> + 2x − 3x − 3 = 2x<sup>2</sup> − x − 3' },
        { q: '51<sup>2</sup> − 49<sup>2</sup>의 값은?', choices: ['4', '100', '200', '400'], a: 2, ex: '(51 + 49)(51 − 49) = 100 × 2 = 200' },
      ]));
    },
  });
})();
