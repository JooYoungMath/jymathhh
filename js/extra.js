/* 추가 활동 (v16): 단원별 보강 */
(function () {
  const { h, s } = M;
  const r = M.r, fr = M.fr;
  const INK = '#112135';
  const C = { blue: '#2f6fed', red: '#d6453d', green: '#12a36d', purple: '#7a4ff0', orange: '#d9741f', gold: '#c9922e' };
  const handle = (fill, rr = 14) => s('circle', { r: rr, fill, stroke: '#fff', 'stroke-width': 3, class: 'handle' });
  const place = (el, p) => { el.setAttribute('cx', p[0]); el.setAttribute('cy', p[1]); };
  const line = (g, a, b, col, w = 3, ex = {}) => g.append(s('line', Object.assign({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, ex)));
  const txt = (g, p, t, col = INK, size = 18, ex = {}) => g.append(s('text', Object.assign({ x: p[0], y: p[1], fill: col, 'font-size': size, 'font-weight': 800, 'text-anchor': 'middle', stroke: '#f9fcfe', 'stroke-width': 4, 'paint-order': 'stroke' }, ex), t));
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const ang = (v, a, b) => { const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]), a2 = Math.atan2(b[1] - v[1], b[0] - v[0]); let d = Math.abs(a1 - a2) * 180 / Math.PI; if (d > 180) d = 360 - d; return d; };
  const arcMark = (g, v, a, b, rad, col, label, lr) => {
    const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]), a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
    let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const p1 = [v[0] + rad * Math.cos(a1), v[1] + rad * Math.sin(a1)], p2 = [v[0] + rad * Math.cos(a1 + d), v[1] + rad * Math.sin(a1 + d)];
    g.append(s('path', { d: `M${v[0]},${v[1]} L${p1[0]},${p1[1]} A${rad},${rad} 0 0 ${d > 0 ? 1 : 0} ${p2[0]},${p2[1]} Z`, fill: col, opacity: 0.22, stroke: 'none' }));
    g.append(s('path', { d: `M${p1[0]},${p1[1]} A${rad},${rad} 0 0 ${d > 0 ? 1 : 0} ${p2[0]},${p2[1]}`, fill: 'none', stroke: col, 'stroke-width': 3 }));
    if (label) { const m = a1 + d / 2, L = lr || rad + 22; txt(g, [v[0] + L * Math.cos(m), v[1] + L * Math.sin(m) + 6], label, col, 18); }
  };

  /* v24 그림 도우미: 친구 세우기, 카드 옆 친구 */
  const FLX = { opacity: 1 };
  const standX = (svg, name, x, y, hh, o = {}) => {
    const A0 = M.art, p = A0.PEOPLE[name]({ h: hh, ...o }), g = s('g', { transform: `translate(${x},${y})`, 'pointer-events': 'none' }, p); svg.append(g);
    let base = [o.pose || 'stand', o.face || 'smile'], t = 0; p.box = g;
    p.mood = (ps, fc) => { if (base[0] === ps && base[1] === fc && !p.busy) return; clearTimeout(t); p.busy = false; base = [ps, fc]; p.pose(ps); p.face(fc); };
    p.act = (ps, fc, ms = 1500) => { clearTimeout(t); p.busy = true; p.pose(ps); p.face(fc); t = setTimeout(() => { p.busy = false; p.pose(base[0]); p.face(base[1]); }, ms); };
    p.glad = (ms = 1600) => { p.act('cheer', 'happy', ms); if (!A0.quiet() && p.animate) p.animate([{ translate: '0 0' }, { translate: `0 ${-hh * .12}px`, easing: 'ease-in' }, { translate: '0 0' }], { duration: 420, iterations: 2, easing: 'ease-out' }); };
    return p;
  };
  M.addCss('x1art', `.x1-duo { display: flex; align-items: flex-end; justify-content: center; gap: 16px; width: 100%; } .x1-kid { width: 112px !important; flex: 0 0 auto; overflow: visible; } @media (max-width: 700px) { .x1-kid { width: 62px !important; } .x1-duo { gap: 6px; } .x1-duo .bigcard { flex: 1 1 0; width: auto; } }`);

  /* ================= Ⅰ. √ 다트 ================= */
  const DART = (() => { const out = []; for (let n = 2; n <= 48; n++) { const q = Math.sqrt(n); if (Number.isInteger(q)) continue; const [c, k] = M.simpSqrt(n); out.push({ html: r(n), v: q, n }); if (c > 1) out.push({ html: r(k, c), v: q, n }); } return out; })();
  M.reg('u1a13', {
    unit: 'u1', sec: 2, order: 9, kind: 'game', title: '수직선 다트: √ 수는 어디쯤 꽂힐까?',
    scene: { icon: '◎', tag: '다트 게임장', html: '다트판 대신 0부터 7까지 눈금이 있는 수직선이 걸려 있어요. 카드에 ' + r(7) + ', 2' + r(3) + ' 같은 수가 나오면 그 수가 있을 자리에 다트를 꽂아요. 계산기는 없어요.', q: r(7) + '은 2와 3 사이의 어디쯤일까? 2.5보다 클까, 작을까?' },
    concept: '<ul><li>무리수도 수직선 위의 한 점에 대응해요. 모든 실수는 수직선을 빈틈없이 채워요.</li><li>' + r('n') + '의 위치는 제곱수 사이에서 찾아요. 4 &lt; 7 &lt; 9 → 2 &lt; ' + r(7) + ' &lt; 3</li><li>더 자세히: 2.5² = 6.25 &lt; 7 → ' + r(7) + ' &gt; 2.5, 2.7² = 7.29 &gt; 7 → ' + r(7) + ' &lt; 2.7</li><li>a' + r('b') + '는 근호 안으로 넣어 비교해요. 2' + r(3) + ' = ' + r(12) + ' → 3 &lt; 2' + r(3) + ' &lt; 4</li></ul>',
    notes: { ask: ['어떤 두 정수 사이에 있는지 어떻게 알았나요?', '2.5보다 큰지 작은지 계산기 없이 어떻게 확인할까요?'], err: [r(7) + '을 7 ÷ 2 = 3.5 근처로 생각', '2' + r(3) + '을 2.3 정도로 읽음 (계수와 근호를 이어 붙여 읽는 오류)'], min: 10 },
    mount(el) {
      const W = 1000, H = 300, X0 = 60, X1 = 940, MAX = 7, X = (v) => X0 + v / MAX * (X1 - X0), V = (x) => (x - X0) / (X1 - X0) * MAX;
      let list = M.shuffle(DART).slice(0, 10), i = 0, guess = 3.5, thrown = false, score = 0, errs = [], shown = false;
      const A0 = M.art, svg = M.svg(W, H), lay = s('g');
      /* 나무 판에 붙인 눈금 자 (한 번만) */
      svg.append(s('rect', { x: 0, y: 0, width: W, height: H, rx: 18, fill: A0.mat.wood('#dcb27c'), ...FLX }), s('rect', { x: 16, y: 16, width: W - 32, height: H - 32, rx: 12, fill: M.d3.face('#f4f9fd'), ...FLX }), s('path', { d: `M19,${H - 24} V30 Q19,19 30,19 H${W - 24}`, fill: 'none', stroke: '#4a2c12', 'stroke-opacity': .3, 'stroke-width': 6 }));
      svg.append(s('rect', { x: X0 - 26, y: 142, width: X1 - X0 + 52, height: 32, rx: 9, fill: A0.mat.metal('#c3d6e6'), filter: 'url(#jm-sh)' }));
      for (let k = 0; k <= MAX * 10; k++) { const x = X(k / 10), big = k % 10 === 0, mid = k % 5 === 0; svg.append(s('line', { x1: x, y1: 146, x2: x, y2: big ? 184 : mid ? 168 : 158, stroke: '#2c3e57', 'stroke-width': big ? 3.6 : 1.6, 'stroke-linecap': 'round' })); if (big) txt(svg, [x, 216], String(k / 10), INK, 28); }
      svg.append(lay);
      /* 다트: 끝이 (0,0) */
      const flyer = s('g', { style: 'transform-box: fill-box; transform-origin: 50% 100%;' }), dart = s('g', { class: 'handle', 'aria-label': '다트, 화살표 키로 좌우로 움직이기' }, s('rect', { x: -26, y: -96, width: 52, height: 104, fill: 'transparent', ...FLX }), flyer);
      flyer.append(s('path', { d: 'M-1.8,-20 L0,0 L1.8,-20 Z', fill: '#51677b', ...FLX }), s('rect', { x: -5.5, y: -46, width: 11, height: 27, rx: 4, fill: A0.mat.metal('#d9a441', 'h'), ...FLX }), s('path', { d: 'M-5.5,-40 h11 M-5.5,-34 h11 M-5.5,-28 h11', stroke: '#7a5520', 'stroke-width': 1.4 }), s('rect', { x: -2, y: -62, width: 4, height: 18, fill: '#51677b', ...FLX }), s('path', { d: 'M0,-56 L-15,-70 V-90 L0,-80 Z', fill: M.d3.face('#ff7a6b'), ...FLX }), s('path', { d: 'M0,-56 L15,-70 V-90 L0,-80 Z', fill: M.d3.face('#c23a32'), ...FLX }), s('path', { d: 'M0,-54 V-84', stroke: '#fff', 'stroke-opacity': .7, 'stroke-width': 1.6 }));
      const kv = M.svg(130, 170, 'x1-kid'); kv.dataset.noburst = '1'; const kid = standX(kv, 'haneul', 65, 160, 142, { look: .8, pose: 'think', face: 'think' });
      const card = h('div', { class: 'bigcard', style: { minHeight: '110px', fontSize: '3rem' } });
      const stat = h('div', { class: 'gstat' }), fb = h('div', { class: 'fb' });
      const hintB = M.btn('힌트: 제곱수 사이 찾기', () => { const t = list[i]; const k = Math.floor(t.v); fb.innerHTML = `${k}² = ${k * k} &lt; ${t.n} &lt; ${(k + 1) ** 2} = ${k + 1}² 이므로 <b>${k}와 ${k + 1} 사이</b>예요.`; }, 'ghost');
      const throwB = M.btn('다트 던지기', () => throwIt(), 'primary');
      const nextB = M.btn('다음 카드 ▶', () => { i++; thrown = false; guess = 3.5; render(); }, 'primary');
      const again = M.btn('처음부터', () => { list = M.shuffle(DART).slice(0, 10); i = 0; score = 0; errs = []; thrown = false; guess = 3.5; render(); }, 'ghost');
      M.drag(svg, dart, (p) => { if (thrown) return; guess = Math.max(0, Math.min(MAX, V(p.x))); draw(); });
      svg.addEventListener('pointerdown', (e) => { if (thrown || dart.contains(e.target)) return; const p = M.svgPt(svg, e); guess = Math.max(0, Math.min(MAX, V(p.x))); draw(); });
      function throwIt() {
        if (thrown || i >= list.length) return; thrown = true; const e = Math.abs(guess - list[i].v); errs.push(e); const pts = Math.max(0, Math.round(100 - e * 200)); score += pts; M.cheer(e < 0.1 ? '정중앙!' : e < 0.25 ? '아주 가까워요!' : e < 0.5 ? '좋아요' : '조금 멀어요', e < 0.5 ? 'good' : 'bad'); fb.innerHTML = `정답 위치 ≈ <b>${list[i].v.toFixed(3)}</b> · 내 다트 ${guess.toFixed(2)} · 차이 <b>${e.toFixed(2)}</b> → ${pts}점`; render(true);
        /* 힘껏 뒤로 뺐다가 꽂히고 부르르 떤다 */
        if (!A0.quiet()) flyer.animate([{ translate: '0 0', rotate: '0deg', easing: 'ease-out' }, { translate: '0 -44px', rotate: '0deg', offset: .3, easing: 'cubic-bezier(.7,0,1,.6)' }, { translate: '0 3px', rotate: '0deg', offset: .46 }, { translate: '0 0', rotate: '-7deg', offset: .56 }, { rotate: '6deg', offset: .67 }, { rotate: '-4deg', offset: .78 }, { rotate: '2deg', offset: .89 }, { translate: '0 0', rotate: '0deg' }], { duration: 900 });
        const gx = X(guess), xt = X(list[i].v); setTimeout(() => { if (!svg.isConnected) return; A0.burst(svg, gx, 146, { kind: 'dust', n: 7, spread: 36 }); if (e < .25) A0.win(svg, xt, 150, { r: 80, c: '#37c98b' }); }, A0.quiet() ? 0 : 420);
        if (e < .25) kid.glad(1800); else if (e < .5) kid.act('wave', 'happy', 1600); else kid.act('stand', 'sad', 1600);
      }
      function draw() {
        M.clear(lay);
        if (thrown && list[i]) {
          const t = list[i], xt = X(t.v), tg = s('g');
          if (Math.abs(X(guess) - xt) > 4) lay.append(s('path', { d: `M${X(guess)},128 H${xt}`, stroke: C.orange, 'stroke-width': 4, 'stroke-dasharray': '8 6', 'stroke-linecap': 'round' }));
          [[21, '#ffffff'], [17, C.green], [11.5, '#ffffff'], [6, C.green]].forEach(([q, c]) => tg.append(s('circle', { cx: xt, cy: 146, r: q, fill: M.d3.face(c), 'data-d3': 1 }))); lay.append(tg); txt(lay, [Math.max(90, Math.min(W - 90, xt)), 258], '정답 ' + t.v.toFixed(2), C.green, 26); if (!shown) { shown = true; A0.pop(tg, { delay: 420 }); }
        } else shown = false;
        txt(lay, [Math.max(50, Math.min(W - 50, X(guess))), 46], guess.toFixed(2), C.red, 26);
        dart.setAttribute('transform', `translate(${X(guess)},148)`); if (dart.parentNode !== svg) svg.append(dart);
      }
      function render(keepFb) {
        stat.innerHTML = `<span>${Math.min(i + 1, list.length)} / ${list.length}</span><span>점수 <b>${score}</b></span><span>평균 차이 <b>${errs.length ? (errs.reduce((a, b) => a + b, 0) / errs.length).toFixed(2) : '-'}</b></span>`;
        if (i >= list.length) { card.innerHTML = `<div class="done">끝! 총 ${score}점 (1000점 만점)</div>`; throwB.disabled = true; hintB.disabled = true; nextB.style.display = 'none'; fb.innerHTML = '평균 차이가 0.2보다 작으면 제곱근 어림 고수예요.'; draw(); return; }
        card.innerHTML = list[i].html; throwB.disabled = thrown; hintB.disabled = thrown; nextB.style.display = thrown ? '' : 'none';
        if (!keepFb) fb.innerHTML = '빨간 다트를 끌거나 수직선을 눌러 위치를 정하고 [다트 던지기]를 눌러요.';
        draw();
      }
      el.append(h('div', { class: 'sortgame' }, stat, h('div', { class: 'x1-duo' }, kv, card), svg, fb, h('div', { class: 'gctrl' }, again, hintB, throwB, nextB)));
      render();
    },
  });

  /* ================= Ⅰ. 분모의 유리화 ================= */
  const fracH = (num, den) => (den === 1 ? num : fr(num, den));
  const coefR = (c, k) => (k === 1 ? String(c) : r(k, c === 1 ? '' : c));
  function makeRat() {
    const t = M.pick(['a/√b', 'a/√b', 'a/c√b', '√a/√b']);
    const NS = [2, 3, 5, 6, 7, 8, 10, 12, 18, 20, 27];
    if (t === '√a/√b') {
      let a, b; do { a = M.pick([2, 3, 5, 6, 7, 10]); b = M.pick([2, 3, 5, 7, 8, 12]); } while (a === b || Number.isInteger(Math.sqrt(a * b)) || Number.isInteger(Math.sqrt(b)));
      const [c0, k0] = M.simpSqrt(b);
      const steps = [{ html: `${fr(r(a), r(b))} 의 분모를 유리화하세요.` }];
      let den = b, numIn = a, pre = 1;
      if (c0 > 1) { steps.push({ html: `${fr(r(a), r(b))} = ${fr(r(a), coefR(c0, k0))}`, note: `먼저 분모를 간단히: ${r(b)} = ${coefR(c0, k0)}` }); den = k0; pre = c0; }
      steps.push({ html: `= ${fr(r(a) + ' × ' + r(den), (pre > 1 ? pre : '') + r(den) + ' × ' + r(den))}`, note: `분모의 ${r(den)}를 분자와 분모에 똑같이 곱해요. 값은 그대로예요 (×1).` });
      numIn = a * den; const dd = pre * den; const [c1, k1] = M.simpSqrt(numIn);
      steps.push({ html: `= ${fr(r(numIn), dd)}` + (c1 > 1 ? ` = ${fr(coefR(c1, k1), dd)}` : ''), note: `분모: ${r(den)} × ${r(den)} = ${den}` });
      const g = M.gcd(c1, dd);
      if (g > 1) steps.push({ html: `= ${fracH(coefR(c1 / g, k1), dd / g)}`, note: `${g}로 약분해요.` });
      steps.push({ html: `<b>답: ${fracH(coefR(c1 / g, k1), dd / g)}</b>`, note: `확인: ${(Math.sqrt(a) / Math.sqrt(b)).toFixed(4)} = ${(c1 / g * Math.sqrt(k1) / (dd / g)).toFixed(4)}` });
      return { title: fr(r(a), r(b)), steps };
    }
    let a = M.rand(1, 12), c = t === 'a/c√b' ? M.rand(2, 4) : 1, b = M.pick(NS);
    const q = `${a}`, dq = (c > 1 ? c : '') + r(b);
    const steps = [{ html: `${fr(q, dq)} 의 분모를 유리화하세요.` }];
    const [c0, k0] = M.simpSqrt(b); let cc = c * c0, k = k0;
    if (c0 > 1) steps.push({ html: `${fr(q, dq)} = ${fr(q, coefR(cc, k))}`, note: `먼저 분모를 간단히: ${r(b)} = ${coefR(c0, k0)}` });
    const g0 = M.gcd(a, cc); if (g0 > 1) { steps.push({ html: `= ${fr(a / g0, coefR(cc / g0, k))}`, note: `미리 ${g0}로 약분하면 계산이 쉬워요.` }); a /= g0; cc /= g0; }
    steps.push({ html: `= ${fr(a + ' × ' + r(k), coefR(cc, k) + ' × ' + r(k))}`, note: `${r(k)}를 분자와 분모에 곱해요.` });
    const den = cc * k; steps.push({ html: `= ${fr(coefR(a, k), den)}`, note: `분모: ${coefR(cc, k)} × ${r(k)} = ${cc} × ${k} = ${den}` });
    const g = M.gcd(a, den); if (g > 1) steps.push({ html: `= ${fracH(coefR(a / g, k), den / g)}`, note: `${g}로 약분해요.` });
    const ans = fracH(coefR(a / g, k), den / g);
    steps.push({ html: `<b>답: ${ans}</b>`, note: `확인: ${(+q / (c * Math.sqrt(b))).toFixed(4)} = ${(a / g * Math.sqrt(k) / (den / g)).toFixed(4)}` });
    return { title: fr(q, dq), steps };
  }
  M.reg('u1a14', {
    unit: 'u1', sec: 4, order: 9, kind: 'step', title: '분모 유리화 연습기: 문제가 계속 새로 나와요',
    scene: { icon: '÷', tag: '목공방 주문서', html: '목공방 주문서에 길이가 ' + fr(6, r(3)) + ' cm, ' + fr(r(5), r(2)) + ' cm처럼 적혀 왔어요. 줄자로 재려면 분모에 근호가 없는 꼴이 편해요.', q: '값은 그대로 두고 분모의 근호만 없애려면 무엇을 곱해야 할까?' },
    concept: '<ul><li>분모에 근호가 있을 때 분자와 분모에 같은 수를 곱해 분모를 유리수로 바꾸는 것을 <b>분모의 유리화</b>라고 해요.</li><li>' + fr('a', r('b')) + ' = ' + fr('a' + r('b'), 'b') + ' (b &gt; 0)</li><li>분모의 근호 안을 먼저 간단히 하고(' + r(8) + ' = 2' + r(2) + '), 약분할 수 있으면 미리 약분하면 계산이 쉬워요.</li></ul>',
    notes: { ask: ['왜 분자와 분모에 같은 수를 곱해도 될까요?', r(8) + '을 곱하는 것과 ' + r(2) + '를 곱하는 것 중 무엇이 편할까요?'], err: ['분모에만 ' + r('b') + '를 곱함', '유리화 후 약분을 근호 안의 수와 함께 함 (예: 2' + r(6) + '/4 → ' + r(3) + '/2 로 근호 안까지 나눔)'], min: 10 },
    mount(el) {
      let cur = null;
      const wrap = h('div');
      /* 선생님이 단계마다 별을 하나씩 붙여 준다 */
      const A0 = M.art, sv = M.svg(300, 236); sv.append(A0.scene('room', { w: 300, h: 236, ground: 206, window: false, wall: '#e6f1f9' }), s('rect', { x: 14, y: 26, width: 158, height: 112, rx: 7, fill: A0.mat.wood('#b98049'), filter: 'url(#jm-sh-lg)' }), s('rect', { x: 22, y: 34, width: 142, height: 96, rx: 3, fill: M.d3.face('#2f7a63'), ...FLX }), s('path', { d: 'M25,128 V37 H162', fill: 'none', stroke: '#0b2440', 'stroke-opacity': .3, 'stroke-width': 5 }), s('text', { x: 93, y: 64, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#eafff4', text: '한 단계씩!' }));
      const stars = s('g'); sv.append(stars); const tch = standX(sv, 'teacher', 236, 226, 172, { look: -.7, pose: 'pointL' }); let had = 0;
      const STAR = 'M0,-11 L3.2,-3.6 L11,-3.4 L5,1.8 L6.9,9.4 L0,5.2 L-6.9,9.4 L-5,1.8 L-11,-3.4 L-3.2,-3.6 Z';
      const onStep = (pi, si, side) => {
        if (side && !side.contains(sv)) M.clear(side).append(h('div', { class: 'svgbox' }, sv)); const n = ps0[pi].steps.length - 1; M.clear(stars);
        for (let k = 0; k < n; k++) { const on = k < si, st = s('g', { transform: `translate(${93 + (k - (n - 1) / 2) * 25},100)` }, s('path', { d: STAR, fill: on ? M.d3.face('#ffd43b') : '#1f5a48', stroke: on ? '#fff3b0' : '#4c9a82', 'stroke-width': 1.4, opacity: 1 })); stars.append(st); if (on && k >= had) A0.pop(st, { delay: (k - had) * 90 }); }
        const end = si === n && had < n; had = si; tch.mood('pointL', si === n ? 'happy' : 'smile'); if (end && sv.isConnected) { tch.glad(1700); A0.win(sv, 93, 100, { r: 80 }); }
      };
      let ps0 = [];
      const make = () => { if (cur) cur.cleanup(); M.clear(wrap); had = 0; const ps = ps0 = [makeRat(), makeRat(), makeRat()]; cur = M.stepper(ps, { side: true, onStep }); wrap.append(cur.el); };
      el.append(h('div', { class: 'row', style: { justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' } }, h('div', { class: 'muted' }, '문제 세 개가 무작위로 나와요. 오른쪽 화살표나 [다음 단계]로 한 줄씩 풀이를 보여 주세요.'), M.btn('새 문제 3개', make, 'primary')), wrap);
      make();
      return () => cur && cur.cleanup();
    },
  });

  /* ================= Ⅱ. 대수 타일 ================= */
  M.reg('u2a9', {
    unit: 'u2', sec: 4, order: 8, kind: 'op', title: '대수 타일로 직사각형 만들기: x² + bx + c',
    scene: { icon: '▣', tag: '타일 공방', html: '큰 정사각형 타일(x²) 1장, 긴 막대 타일(x) 여러 장, 작은 정사각형 타일(1) 여러 장이 있어요. 이 타일을 <b>빈틈없이</b> 붙여 하나의 직사각형을 만들어야 해요.', q: '막대 타일을 오른쪽과 아래쪽에 몇 장씩 나눠 붙여야 작은 타일이 딱 맞을까?' },
    concept: '<ul><li>직사각형의 가로가 x + m, 세로가 x + n이면 넓이는 x² + (m + n)x + mn이에요.</li><li>그래서 x² + bx + c를 인수분해하려면 <b>더해서 b, 곱해서 c</b>가 되는 두 수 m, n을 찾아요.</li><li>x² + 7x + 12 = (x + 3)(x + 4): 3 + 4 = 7, 3 × 4 = 12</li></ul>',
    notes: { ask: ['막대를 나누는 방법이 몇 가지 있나요? 그중 작은 타일 수가 맞는 건?', '작은 타일이 모자라거나 남으면 무엇을 바꿔야 하나요?'], err: ['곱이 c인 두 수만 찾고 합을 확인하지 않음', '막대 타일 개수를 x²의 개수와 혼동'], min: 10 },
    mount(el) {
      const LIST = []; for (let m = 1; m <= 6; m++) for (let n = m; n <= 6; n++) if (m + n <= 10) LIST.push([m, n]);
      let mn = M.pick(LIST), b = mn[0] + mn[1], c = mn[0] * mn[1], right = 1;
      const A0 = M.art, X = 190, U = 34, ox = 74, oy = 76, VW = 900, VH = 646, svg = M.svg(VW, VH), mix = M.mixColor;
      /* 책상, 펠트 판, 남는 타일을 담는 나무 통 (한 번만) */
      svg.append(s('rect', { x: 0, y: 0, width: VW, height: VH, fill: A0.mat.wood('#e3c298'), ...FLX }), s('rect', { x: 0, y: 0, width: VW, height: VH, fill: 'url(#ja-vig)', ...FLX }), s('rect', { x: 16, y: 16, width: 602, height: 614, rx: 20, fill: M.d3.face('#dcebf7'), filter: 'url(#jm-sh-lg)' }), s('rect', { x: 26, y: 26, width: 582, height: 594, rx: 14, fill: 'none', stroke: '#8fb3cf', 'stroke-width': 2, 'stroke-dasharray': '7 6' }));
      const kid = standX(svg, 'seoa', 758, 372, 262, { look: -.7, pose: 'hold' });
      svg.append(s('rect', { x: 640, y: 326, width: 238, height: 298, rx: 16, fill: A0.mat.wood('#bd8448'), filter: 'url(#jm-sh-lg)' }), s('path', { d: 'M650,612 V340 Q650,334 656,334 H866', fill: 'none', stroke: '#fff', 'stroke-opacity': .4, 'stroke-width': 2.4 }), s('rect', { x: 656, y: 342, width: 206, height: 266, rx: 9, fill: M.d3.face('#8a5a2e'), ...FLX }), s('path', { d: 'M660,604 V346 H860', fill: 'none', stroke: '#2b1503', 'stroke-opacity': .45, 'stroke-width': 9 }));
      const holes = s('g', { 'pointer-events': 'none' }), glow = s('g', { 'pointer-events': 'none' }), sq = s('g'), smalls = s('g', { 'pointer-events': 'none' }), barsG = s('g'), lay = s('g', { 'pointer-events': 'none' }); svg.append(holes, sq, smalls, barsG, glow, lay);
      /* 두께 있는 타일 한 장: 가운데가 (0,0), 바깥 크기는 w × hh 그대로 */
      const chip = (w, hh, c, t, z, rx = 8) => {
        const g = s('g'), x = -w / 2, y = -hh / 2, R = (dx, dy, f, op = 1) => s('rect', { x: x + dx, y: y + dy, width: w, height: hh, rx, fill: f, 'fill-opacity': op, ...FLX }), small = Math.min(w, hh) < 60, d = small ? 5 : 8;
        g.append(R(d + 3, d + 7, '#0d1e35', .13), R(d * .6 + 1, d + 3, '#0d1e35', .2), R(d * .5, d, mix(c, '#041225', .5)), R(d * .28, d * .55, mix(c, '#041225', .34)), R(0, 0, M.d3.face(c)));
        g.append(s('rect', { x: x + 2.4, y: y + 2.4, width: w - 4.8, height: hh - 4.8, rx: rx - 2, fill: 'none', stroke: '#fff', 'stroke-opacity': .34, 'stroke-width': 1.6 }), s('path', { d: `M${x + 3},${y + hh - rx - 2} V${y + rx} Q${x + 3},${y + 3} ${x + rx},${y + 3} H${x + w - rx - 2}`, fill: 'none', stroke: '#fff', 'stroke-opacity': .85, 'stroke-width': small ? 2.2 : 3, 'stroke-linecap': 'round' }));
        if (!small) g.append(s('path', { d: `M${x + 12},${y + hh * .52} Q${x + 14},${y + 14} ${x + w * .55},${y + 12} Q${x + 34},${y + 30} ${x + 12},${y + hh * .52} Z`, fill: '#fff', opacity: .2 }));
        if (t) g.append(s('text', { x: 0, y: z * .36, 'text-anchor': 'middle', 'font-size': z, 'font-weight': 800, 'font-style': 'italic', fill: '#fff', stroke: mix(c, '#041225', .55), 'stroke-width': z > 30 ? 5 : 3.6, 'stroke-linejoin': 'round', 'paint-order': 'stroke', text: t }));
        return g;
      };
      const x2 = chip(X, X, '#4d86ea', 'x²', 54, 11); sq.append(x2); sq.setAttribute('transform', `translate(${ox + X / 2},${oy + X / 2})`);
      let bars = [], ones = [], okT = 0;
      /* 자리를 옮길 때는 살짝 들렸다가 내려앉는다 */
      const put = (o, x, y, r = 0) => { o.x = x; o.y = y; o.r = r; o.g.setAttribute('transform', `translate(${x},${y})` + (r ? ` rotate(${r})` : '')); };
      const fly = (o, x, y, wait = 0) => {
        if (o.stop) o.stop(); clearTimeout(o.wt); const r0 = o.r; if (!svg.isConnected || A0.quiet() || (Math.hypot(o.x - x, o.y - y) < .5 && !r0)) { put(o, x, y); return; }
        const go = () => { const fx = o.x, fy = o.y, up = Math.min(46, 10 + Math.hypot(x - fx, y - fy) * .22); o.stop = A0.tween(430, (q) => { const e = q; put(o, fx + (x - fx) * e, fy + (y - fy) * e - Math.sin(Math.min(1, q) * Math.PI) * up, r0 * (1 - e)); }, 'inout', () => { put(o, x, y); if (o.in && o.g.isConnected) o.in.animate([{ scale: '1 1' }, { scale: '1.03 .95' }, { scale: '1 1' }], { duration: 170 }); }); };
        if (wait) o.wt = setTimeout(go, wait); else go();
      };
      const dress = (o, v) => { if (o.v === v) return; if (o.v != null) o.r = v ? 90 : -90; o.v = v; M.clear(o.g).append(o.in = v ? chip(U, X, '#2fb277', 'x', 23) : chip(X, U, '#2fb277', 'x', 23)); };
      const setRight = (n) => { right = n; stepR.set(n); draw(); };
      function makeTiles() {
        [...bars, ...ones].forEach((o) => { if (o.stop) o.stop(); clearTimeout(o.wt); }); M.clear(barsG); M.clear(smalls);
        bars = Array.from({ length: b }, () => {
          const o = { g: s('g', { tabindex: '-1', 'aria-label': 'x 막대 타일' }), v: null, r: 0, x: 760, y: 700 }; barsG.append(o.g); let mv = null;
          /* 끌어서 놓거나 눌러서 오른쪽과 아래를 오간다 */
          M.drag(svg, o.g, (p) => { if (!mv) { mv = { sx: p.x, sy: p.y, x: o.x, y: o.y, far: false }; if (o.stop) o.stop(); clearTimeout(o.wt); } if (Math.hypot(p.x - mv.sx, p.y - mv.sy) > 6) mv.far = true; mv.p = p; if (mv.far) put(o, mv.x + p.x - mv.sx, mv.y + p.y - mv.sy, o.r); }, () => {
            const i = bars.indexOf(o), isR = i < right, m = mv; mv = null; const toR = m && m.far ? m.p.x - ox > m.p.y - oy : !isR; if (toR === isR) { draw(); return; }
            bars.splice(i, 1); bars.splice(toR ? right : right - 1, 0, o); setRight(right + (toR ? 1 : -1));
          });
          return o;
        });
        ones = Array.from({ length: c }, () => { const o = { g: s('g'), r: 0, x: 760, y: 480 }; o.in = chip(U - 3, U - 3, '#f2ae3c', '', 0, 6); o.g.append(o.in); smalls.append(o.g); return o; });
      }
      const info = h('div', { class: 'col', style: { gap: '10px' } });
      const eq = h('div', { style: { fontSize: '1.8rem', fontWeight: 800 } });
      const stepR = M.stepperNum({ label: '오른쪽에 붙일 막대', min: 0, max: 12, value: right, onChange: (v) => { right = v; draw(); } });
      const newB = M.btn('새 식', () => { let t; do t = M.pick(LIST); while (t[0] === mn[0] && t[1] === mn[1]); mn = t; b = mn[0] + mn[1]; c = mn[0] * mn[1]; right = 1; stepR.set(1); makeTiles(); draw(); }, 'primary');
      function draw() {
        if (right > b) { right = b; stepR.set(b); }
        const down = b - right, need = right * down;
        eq.innerHTML = 'x² + ' + b + 'x + ' + c;
        M.clear(lay); M.clear(holes); M.clear(glow); clearTimeout(okT);
        for (let i = 0; i < b; i++) { const v = i < right, o = bars[i]; dress(o, v); if (v) fly(o, ox + X + i * U + U / 2, oy + X / 2); else fly(o, ox + X / 2, oy + X + (i - right) * U + U / 2); }
        const placed = Math.min(c, need);
        for (let q = placed; q < need; q++) { const a = q % right, d = Math.floor(q / right), x = ox + X + a * U + 3, y = oy + X + d * U + 3; holes.append(s('rect', { x, y, width: U - 6, height: U - 6, rx: 5, fill: '#f7c9c4', stroke: '#e5484d', 'stroke-width': 2.4, 'stroke-dasharray': '5 4', ...FLX }), s('path', { d: `M${x + 3},${y + U - 11} V${y + 3} H${x + U - 11}`, fill: 'none', stroke: '#8f2320', 'stroke-opacity': .3, 'stroke-width': 3 })); }
        ones.forEach((o, q) => { if (q < need) fly(o, ox + X + (q % right) * U + U / 2, oy + X + Math.floor(q / right) * U + U / 2, 60 + q * 14); else { const k = q - need; fly(o, 683 + (k % 5) * (U + 5), 406 + Math.floor(k / 5) * (U + 5), 30 + k * 12); } });
        const extra = c - placed;
        if (extra > 0) { lay.append(s('rect', { x: 664, y: 350, width: 190, height: 34, rx: 9, fill: '#fff8ea', ...FLX })); lay.append(s('text', { x: 759, y: 374, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#a3241c', text: '남는 작은 타일 ' + extra + '개' })); }
        const W = X + right * U, Hh = X + down * U;
        const dim = (d) => { lay.append(s('path', { d, stroke: '#fff', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }), s('path', { d, stroke: INK, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' })); };
        dim(`M${ox},${oy - 16} H${ox + W} M${ox},${oy - 22} v12 M${ox + W},${oy - 22} v12`); txt(lay, [ox + W / 2, oy - 27], right ? 'x + ' + right : 'x', INK, 25, { 'stroke-width': 6 });
        dim(`M${ox - 16},${oy} V${oy + Hh} M${ox - 22},${oy} h12 M${ox - 22},${oy + Hh} h12`); txt(lay, [ox - 27, oy + Hh / 2 + 8], down ? 'x + ' + down : 'x', INK, 25, { 'stroke-width': 6, transform: `rotate(-90 ${ox - 27} ${oy + Hh / 2})` });
        const ok = need === c;
        M.clear(info).append(
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '타일'), h('div', null, 'x² 1장, x 막대 ' + b + '장, 작은 타일 ' + c + '장')),
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '지금 모양'), h('div', null, `오른쪽 막대 ${right}장, 아래 막대 ${down}장`), h('div', null, `모서리에 필요한 작은 타일: ${right} × ${down} = ${need}장`), h('div', { style: { color: ok ? C.green : C.red, fontWeight: 800 } }, ok ? '빈틈없이 맞았어요!' : need < c ? `작은 타일이 ${c - need}장 남아요` : `작은 타일이 ${need - c}장 모자라요`)),
          ok ? M.info(`x² + ${b}x + ${c} = <b>(x + ${right})(x + ${down})</b><br>${right} + ${down} = ${b}, ${right} × ${down} = ${c}`) : h('div', { class: 'muted' }, '더해서 ' + b + ', 곱해서 ' + c + '가 되는 두 수를 찾아보세요.'));
        kid.mood(ok ? 'stand' : need > c ? 'think' : 'hold', ok ? 'happy' : need > c ? 'think' : 'smile');
        if (ok && !draw.cheered) {
          draw.cheered = mn.join(); M.cheer('직사각형 완성!');
          okT = setTimeout(() => { /* 타일이 차례로 톡톡 튀고 테두리가 빛난다 */
            if (!svg.isConnected) return; glow.append(s('rect', { x: ox - 5, y: oy - 5, width: W + 12, height: Hh + 14, rx: 13, fill: 'none', stroke: '#ffd43b', 'stroke-width': 6, filter: 'url(#jm-sh)' })); A0.pop(glow.firstChild, { ms: 300 });
            if (!A0.quiet()) [{ in: x2, x: ox + X / 2, y: oy + X / 2 }, ...bars, ...ones].forEach((o) => o.in.animate([{ translate: '0 0' }, { translate: '0 -9px', easing: 'ease-in' }, { translate: '0 1.5px' }, { translate: '0 0' }], { duration: 340, delay: (o.x - ox + o.y - oy) * .75, easing: 'ease-out' }));
            kid.glad(2000); A0.win(svg, ox + W / 2, oy + Hh / 2, { r: 210 });
          }, A0.quiet() ? 0 : 720);
        } else if (!ok) draw.cheered = null;
      }
      el.append(h('div', { class: 'row' }, h('div', { style: { flex: '1.6', minWidth: '320px' } }, eq, h('div', { class: 'svgbox', style: { marginTop: '6px' } }, svg), h('p', { class: 'muted', style: { margin: '8px 0 0' } }, '초록 막대를 끌거나 눌러서 오른쪽과 아래로 옮겨 보세요.')), h('div', { class: 'col' }, stepR.el, newB, info)));
      makeTiles();
      draw();
    },
  });

  /* ================= Ⅲ. 근의 공식 속 √ 안의 수 ================= */
  M.reg('u3a9', {
    unit: 'u3', sec: 3, order: 9, kind: 'op', title: '근의 공식 속 √ 안의 수가 알려 주는 것',
    scene: { icon: '√', tag: '분수대 물줄기', html: '분수대에서 솟은 물줄기의 높이가 y = ax² + bx + c 모양이에요. 물줄기가 바닥(x축)에 닿는 곳이 이차방정식 ax² + bx + c = 0의 근이에요.', q: '근의 공식 x = (−b ± √(b² − 4ac)) ÷ 2a 에서 √ 안의 수가 음수가 되면 물줄기는 어떻게 될까?' },
    concept: '<ul><li>근의 공식: ax² + bx + c = 0 (a ≠ 0)의 근은 x = ' + fr('−b ± ' + r('b² − 4ac'), '2a') + '</li><li>b² − 4ac &gt; 0이면 서로 다른 근 2개 (그래프가 x축과 두 점에서 만나요)</li><li>b² − 4ac = 0이면 중근 1개 (x축에 한 점에서 닿아요)</li><li>b² − 4ac &lt; 0이면 √ 안이 음수라 실수인 근이 없어요 (x축과 만나지 않아요). 고등학교에서는 이 식을 판별식이라고 불러요.</li></ul>',
    notes: { ask: ['√ 안의 수만 보고 근의 개수를 알 수 있을까요?', '근이 1개가 되도록 c를 바꾸려면?'], err: ['b² − 4ac에서 b가 음수일 때 b²을 음수로 계산', '2a로 나누는 것을 −b에만 적용'], min: 10 },
    mount(el) {
      const st = { a: 1, b: -2, c: -3 };
      const svg = M.svg(640, 520); const P = M.plane(svg, { w: 640, h: 520, xmin: -8, xmax: 8, ymin: -8, ymax: 10, grid: 1, label: 2 });
      const A0 = M.art, crvS = s('path', { fill: 'none', stroke: '#0d1e35', 'stroke-opacity': .16, 'stroke-width': 7, 'stroke-linecap': 'round', transform: 'translate(3,5)' }), crv = s('path', { fill: 'none', stroke: C.blue, 'stroke-width': 5.5, 'stroke-linecap': 'round' }), crvH = s('path', { fill: 'none', stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 1.6, transform: 'translate(-1,-1.4)' }), lay = s('g'); svg.append(crvS, crv, crvH, lay);
      let now = null, stopC = null, lastR = '';
      const shape = (q) => { now = q; const d = P.fpath((x) => q.a * x * x + q.b * x + q.c); [crvS, crv, crvH].forEach((e) => e.setAttribute('d', d)); };
      const info = h('div', { class: 'col', style: { gap: '10px' } });
      const sl = (k, lab, min, max) => M.slider({ label: lab, min, max, step: 1, value: st[k], skip: k === 'a' ? 0 : null, onInput: (v) => { st[k] = v; draw(); } });
      const sa = sl('a', 'a', -3, 3), sb = sl('b', 'b', -8, 8), sc = sl('c', 'c', -8, 8);
      const goals = [['근이 2개', (D) => D > 0], ['중근 (근이 1개)', (D) => D === 0], ['근이 없음', (D) => D < 0]];
      function draw() {
        const { a, b, c } = st, D = b * b - 4 * a * c;
        M.clear(lay);
        if (stopC) stopC(); stopC = null;
        const xv = -b / (2 * a);
        const roots = D > 0 ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)] : D === 0 ? [xv] : [];
        /* 포물선이 미끄러지듯 옮겨 가고, 근이 있으면 x축에 콕 찍힌다 */
        const marks = () => {
          stopC = null; M.clear(lay); const vy = a * xv * xv + b * xv + c; if (vy > -8.4 && vy < 10.4) lay.append(s('circle', { cx: P.X(xv), cy: P.Y(vy), r: 7.5, fill: M.d3.ball(C.purple), stroke: '#fff', 'stroke-width': 2 }));
          const rk = roots.map((x) => x.toFixed(3)).join(); roots.forEach((x) => { const g = s('g', null, s('circle', { cx: P.X(x), cy: P.Y(0), r: 11, fill: M.d3.ball(C.red), stroke: '#fff', 'stroke-width': 3, filter: 'url(#jm-sh)' })); lay.append(g); if (rk !== lastR) A0.pop(g); });
          if (D === 0 && rk !== lastR && svg.isConnected && lastR !== '') A0.win(svg, P.X(xv), P.Y(0), { r: 60, c: '#ffb347' }); lastR = rk || '-';
        };
        if (!now || !svg.isConnected || A0.quiet()) { shape({ a, b, c }); marks(); } else { const f = now; stopC = A0.tween(300, (q) => shape({ a: f.a + (a - f.a) * q, b: f.b + (b - f.b) * q, c: f.c + (c - f.c) * q }), 'out', marks); }
        const Dcol = D > 0 ? C.green : D === 0 ? C.orange : C.red;
        const bb = b < 0 ? '(' + M.minus(b) + ')' : b;
        const sqD = D >= 0 ? (Number.isInteger(Math.sqrt(D)) ? String(Math.sqrt(D)) : M.sqrtHTML(D)) : r(M.minus(D));
        M.clear(info).append(
          h('div', { style: { fontSize: '1.5rem', fontWeight: 800 } }, M.poly([[a, 'x²'], [b, 'x'], [c, '']]) + ' = 0'),
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '√ 안의 수 b² − 4ac'), h('div', { html: `${bb}² − 4 × ${M.minus(a)} × ${M.minus(c)} = <b style="color:${Dcol};font-size:1.5rem">${M.minus(D)}</b>` }), h('div', { style: { color: Dcol, fontWeight: 800, marginTop: '4px' } }, D > 0 ? '양수 → 서로 다른 근 2개' : D === 0 ? '0 → 중근 1개' : '음수 → 실수인 근이 없어요')),
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '근의 공식에 넣으면'), h('div', { html: 'x = ' + fr(M.minus(-b) + ' ± ' + sqD, M.minus(2 * a)) }), h('div', { style: { marginTop: '4px' }, html: roots.length ? 'x ≈ ' + roots.map((x) => M.num(x, 2)).join(', ') : '√ 안이 음수라 계산할 수 없어요' })),
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '도전: c만 바꿔서 만들어 보세요'), h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, goals.map(([t, f]) => h('span', { class: 'kbadge', style: { '--kc': f(D) ? '#8fe0b4' : '#d2e8f7' } }, (f(D) ? '✓ ' : '') + t)))));
      }
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1.3', minWidth: '320px' } }, svg), h('div', { class: 'col' }, sa.el, sb.el, sc.el, info)));
      draw();
    },
  });

  /* ================= Ⅴ. 단위원으로 보는 삼각비 ================= */
  M.reg('u5a9', {
    unit: 'u5', sec: 2, order: 9, kind: 'op', title: '반지름 1인 부채꼴로 삼각비 표 만들기',
    scene: { icon: '◔', tag: '시계탑 바늘', html: '길이가 1 m인 시계 바늘이 3시 방향(오른쪽)에서 반시계 방향으로 돌아가요. 바늘 끝의 높이와 오른쪽으로 간 거리를 재면 삼각비가 그대로 보여요.', q: '바늘이 0°에서 90°까지 돌 때 sin, cos, tan 값은 어떻게 변할까?' },
    concept: '<ul><li>반지름이 1인 사분원에서 ∠AOP = x이면 sin x = PH (높이), cos x = OH (가로), tan x = AT (A에서 그은 접선의 길이)예요. 빗변이 1이라 길이가 곧 삼각비예요.</li><li>0° → 90°로 갈수록 sin은 0 → 1로 커지고, cos는 1 → 0으로 작아져요. tan은 0에서 끝없이 커지고 90°에서는 정할 수 없어요.</li><li>sin 0° = 0, cos 0° = 1, tan 0° = 0, sin 90° = 1, cos 90° = 0</li></ul>',
    notes: { ask: ['왜 반지름을 1로 잡으면 편할까요?', 'tan 89°는 얼마쯤일까요? 90°는?'], err: ['tan을 OT로 읽음 (AT가 맞음)', '각이 커지면 cos도 커진다고 생각'], min: 12 },
    mount(el) {
      let deg = 35; const rows = [];
      const svg = M.svg(640, 560), bg = s('g'), hand = s('g'), lay = s('g'); svg.append(bg, lay, hand);
      const O = [90, 480], R = 360, Hd = handle(C.orange, 15), A0 = M.art; let stopA = null, top = false;
      { /* 하늘 앞의 시계탑: 문자판 사분원 */
        const q = (r) => `M${O[0]},${O[1]} H${O[0] + r} A${r},${r} 0 0 0 ${O[0]},${O[1] - r} Z`;
        bg.append(A0.scene('city', { w: 640, h: 560, ground: 520, seed: 3, clouds: 3 }), s('rect', { width: 640, height: 560, fill: '#fff', opacity: .5 }), s('path', { d: q(R + 26), fill: M.d3.face('#c99a62'), filter: 'url(#jm-sh-lg)' }), s('path', { d: q(R + 9), fill: '#8f6a3a' }), s('path', { d: q(R), fill: M.d3.face('#f4faff') }), s('path', { d: q(R), fill: 'none', stroke: '#6f94b2', 'stroke-width': 2 }));
        for (let d = 0; d <= 90; d += 5) { const t = M.rad(d), k = d % 30 ? (d % 10 ? 8 : 13) : 22; bg.append(s('line', { x1: O[0] + (R - 3) * Math.cos(t), y1: O[1] - (R - 3) * Math.sin(t), x2: O[0] + (R - k) * Math.cos(t), y2: O[1] - (R - k) * Math.sin(t), stroke: '#7f9db5', 'stroke-width': d % 30 ? 1.6 : 4 })); }
        /* 시계 바늘: 금속 */
        hand.append(s('path', { d: `M-34,-7 L${R - 46},-4 L${R - 46},-13 L${R - 4},0 L${R - 46},13 L${R - 46},4 L-34,7 Z`, fill: A0.mat.metal('#4b617c'), filter: 'url(#jm-sh)' }), s('circle', { r: 15, fill: M.d3.ball('#e0a94e'), 'data-d3': 1 }), s('circle', { r: 5, fill: M.d3.ball('#6b4f2a'), 'data-d3': 1 }));
      }
      const turn = (d) => { if (stopA) stopA(); const o = deg; sl.set(d); stopA = A0.tween(260 + Math.abs(d - o) * 11, (t) => { deg = t >= 1 ? d : Math.round(o + (d - o) * t); draw(); }, 'inout', () => { stopA = null; }); };
      const tbl = h('div');
      const sl = M.slider({ label: '각 x', min: 0, max: 90, step: 1, value: deg, fmt: (v) => v + '°', onInput: (v) => { deg = v; draw(); } });
      M.drag(svg, Hd, (p) => { let a = Math.atan2(O[1] - p.y, p.x - O[0]) * 180 / Math.PI; deg = Math.round(Math.max(0, Math.min(90, a))); sl.set(deg); draw(); });
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      function draw() {
        const t = M.rad(deg), P = [O[0] + R * Math.cos(t), O[1] - R * Math.sin(t)], Hh = [P[0], O[1]], A = [O[0] + R, O[1]];
        M.clear(lay);
        hand.setAttribute('transform', `translate(${O[0]},${O[1]}) rotate(${-deg})`);
        if (deg === 90 && !top) A0.burst(svg, P[0] + 10, P[1] + 20, { kind: 'star', n: 12, spread: 80 }); top = deg === 90;
        line(lay, [O[0] - 20, O[1]], [O[0] + R + 60, O[1]], '#6c859a', 2); line(lay, [O[0], O[1] + 20], [O[0], O[1] - R - 40], '#6c859a', 2);
        line(lay, [A[0], O[1]], [A[0], 0], '#9dc1da', 2, { 'stroke-dasharray': '6 6' });
        if (deg < 90) { const T = [A[0], O[1] - R * Math.tan(t)]; if (T[1] > -40) { line(lay, O, T, '#9dc1da', 2); line(lay, A, T, C.green, 7); txt(lay, [A[0] + 46, (A[1] + T[1]) / 2 + 6], 'tan', C.green, 22); lay.append(s('circle', { cx: T[0], cy: T[1], r: 6, fill: C.green })); txt(lay, [T[0] + 18, T[1] - 8], 'T', C.green, 20); } }
        line(lay, O, Hh, C.blue, 7); line(lay, Hh, P, C.red, 7);
        txt(lay, [(O[0] + Hh[0]) / 2, O[1] + 34], 'cos', C.blue, 22); if (deg > 4) txt(lay, [P[0] - 30, (P[1] + O[1]) / 2 + 6], 'sin', C.red, 22);
        txt(lay, [(O[0] + P[0]) / 2 - 12, (O[1] + P[1]) / 2 - 10], '1', INK, 22);
        if (deg > 2) arcMark(lay, O, A, P, 50, C.orange, deg + '°', 80);
        txt(lay, [O[0] - 16, O[1] + 28], 'O', INK, 20); txt(lay, [A[0] + 4, O[1] + 30], 'A', INK, 20); txt(lay, [P[0] + 16, P[1] - 12], 'P', INK, 20); txt(lay, [Hh[0], O[1] + 58], 'H', INK, 18);
        place(Hd, P); svg.append(Hd);
        const sv = Math.sin(t), cv = Math.cos(t), tv = deg === 90 ? null : Math.tan(t);
        M.clear(out).append(
          h('div', { class: 'u6-seat' }, h('span', { style: { color: C.red } }, `sin ${deg}° = PH`), h('b', { style: { color: C.red } }, sv.toFixed(4))),
          h('div', { class: 'u6-seat' }, h('span', { style: { color: C.blue } }, `cos ${deg}° = OH`), h('b', { style: { color: C.blue } }, cv.toFixed(4))),
          h('div', { class: 'u6-seat' }, h('span', { style: { color: C.green } }, `tan ${deg}° = AT`), h('b', { style: { color: C.green } }, tv == null ? '정할 수 없음' : tv > 99 ? tv.toFixed(1) : tv.toFixed(4))));
      }
      const addRow = () => { if (rows.some((x) => x === deg)) return; rows.push(deg); rows.sort((a, b) => a - b); drawT(); };
      function drawT() {
        M.clear(tbl);
        if (!rows.length) { tbl.append(h('div', { class: 'muted' }, '[표에 적기]를 누르면 지금 각의 값이 표에 쌓여요. 0°, 30°, 45°, 60°, 90°도 적어 보세요.')); return; }
        tbl.append(h('table', { class: 'cl-tbl' }, h('tr', null, h('th', null, '각'), h('th', null, 'sin'), h('th', null, 'cos'), h('th', null, 'tan')),
          rows.map((d) => { const t = M.rad(d); return h('tr', null, h('td', null, d + '°'), h('td', null, Math.sin(t).toFixed(4)), h('td', null, Math.cos(t).toFixed(4)), h('td', null, d === 90 ? '-' : Math.tan(t).toFixed(4))); })));
      }
      el.append(h('div', { class: 'row' }, h('div', { style: { flex: '1.2', minWidth: '320px' } }, svg), h('div', { class: 'col' }, sl.el, out, h('div', { class: 'row', style: { gap: '8px' } }, ...[0, 30, 45, 60, 90].map((d) => M.btn(d + '°', () => turn(d), 'sm')), M.btn('표에 적기', addRow, 'primary'), M.btn('표 비우기', () => { rows.length = 0; drawT(); }, 'ghost')), tbl)));
      draw(); drawT();
      return () => { if (stopA) stopA(); };
    },
  });

  /* ================= Ⅵ. 접선과 현이 이루는 각 (자유 조작) ================= */
  const onC = (O, R, deg) => [O[0] + R * Math.cos(M.rad(deg)), O[1] - R * Math.sin(M.rad(deg))];
  const degOf = (O, p) => (Math.atan2(O[1] - p[1], p[0] - O[0]) * 180 / Math.PI + 360) % 360;
  M.reg('u6a7', {
    unit: 'u6', sec: 3, order: 9, kind: 'op', title: '세 점을 마음대로 옮겨도 같은 두 각',
    scene: { icon: '⊙', tag: '원형 트랙과 직선 도로', html: '원형 트랙의 A 지점에 직선 도로가 트랙을 스치듯 붙어 지나가요(접선). A에서 트랙 위 B까지 지름길(현 AB)이 있고, 트랙 위 다른 곳 P에서 A와 B를 바라봐요.', q: '도로와 지름길이 이루는 각, P에서 A와 B를 바라본 각. B와 P를 어디로 옮겨도 둘은 같을까?' },
    concept: '<ul><li>원의 접선과 그 접점을 지나는 현이 이루는 각의 크기는, 그 각의 내부에 있는 호에 대한 원주각의 크기와 같아요.</li><li>∠BAT = ∠APB = (호 AB에 대한 중심각) ÷ 2</li><li>P가 호 AB 위 어디에 있어도 원주각은 같으니, 접선과 현이 이루는 각도 변하지 않아요.</li></ul>',
    notes: { ask: ['P를 움직이면 어떤 각은 변하고 어떤 각은 그대로인가요?', 'P가 반대쪽 호로 넘어가면 어느 쪽 각과 같아지나요?'], err: ['접선과 현이 이루는 두 각 중 엉뚱한 쪽(보각)을 비교', '중심각과 같다고 생각'], min: 10 },
    mount(el) {
      const O = [300, 270], R = 200; const st = { b: 30, p: 140, a: 270 };
      const svg = M.svg(600, 560), bg = s('g'), lay = s('g'), A0 = M.art, spun = new Set(); svg.append(bg, lay); let done = false;
      { /* 위에서 내려다본 원형 트랙과 직선 도로 */
        const c = (r, a) => s('circle', { cx: O[0], cy: O[1], r, 'data-d3': 1, ...a });
        bg.append(s('rect', { width: 600, height: 560, rx: 14, fill: A0.mat.grass('#b5dfa0') }), s('rect', { width: 600, height: 560, rx: 14, fill: 'url(#ja-vig)' }), s('rect', { x: 0, y: O[1] + R + 3, width: 600, height: 58, fill: M.d3.face('#8896a4'), filter: 'url(#jm-sh)' }), s('path', { d: `M0,${O[1] + R + 40} H600`, stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '22 16', opacity: .85 }),
          c(R + 26, { fill: M.d3.face('#d9785a'), filter: 'url(#jm-sh-lg)' }), c(R + 17, { fill: 'none', stroke: '#fff', 'stroke-width': 1.8, opacity: .75 }), c(R + 8, { fill: 'none', stroke: '#fff', 'stroke-width': 1.8, opacity: .75 }), c(R, { fill: '#eef8fd' }), c(R, { fill: 'none', stroke: '#51677b', 'stroke-width': 3.4 }), s('rect', { x: O[0] - 280, y: O[1] + R - 2, width: 560, height: 4, fill: C.purple }));
        [[52, 54, 1], [548, 60, 1.05], [40, 400, .85], [562, 410, .8]].forEach(([x, y, k]) => bg.append(A0.bush(x, y, k)));
      }
      const hB = handle(C.blue, 14), hP = handle(C.red, 15);
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      M.drag(svg, hB, (p) => { const d = degOf(O, [p.x, p.y]); if (Math.abs(((d - st.a + 540) % 360) - 180) > 8) st.b = d; draw(); });
      M.drag(svg, hP, (p) => { const d = degOf(O, [p.x, p.y]); if (Math.abs(((d - st.a + 540) % 360) - 180) > 8 && Math.abs(((d - st.b + 540) % 360) - 180) > 6) st.p = d; draw(); });
      function draw() {
        const A = onC(O, R, st.a), B = onC(O, R, st.b), P = onC(O, R, st.p);
        M.clear(lay);

        lay.append(s('circle', { cx: O[0], cy: O[1], r: 5, fill: '#6c859a' })); txt(lay, [O[0] + 14, O[1] - 8], 'O', '#6c859a', 16);
        const t1 = [A[0] + 280, A[1]], t2 = [A[0] - 280, A[1]];

        const ip = ang(P, A, B), a1 = ang(A, B, t1), a2 = ang(A, B, t2);
        const T = Math.abs(a1 - ip) < Math.abs(a2 - ip) ? t1 : t2;
        line(lay, A, B, C.blue, 4); line(lay, P, A, C.red, 3); line(lay, P, B, C.red, 3);
        line(lay, O, A, '#97b4ce', 2, { 'stroke-dasharray': '5 5' }); line(lay, O, B, '#97b4ce', 2, { 'stroke-dasharray': '5 5' });
        arcMark(lay, A, T, B, 46, C.purple, Math.round(Math.abs(a1 - ip) < Math.abs(a2 - ip) ? a1 : a2) + '°', 76);
        arcMark(lay, P, A, B, 40, C.red, Math.round(ip) + '°', 68);
        txt(lay, [A[0], A[1] + 36], 'A', INK, 22); txt(lay, [B[0] + (B[0] - O[0]) * 0.14, B[1] + (B[1] - O[1]) * 0.14 + 6], 'B', C.blue, 22); txt(lay, [P[0] + (P[0] - O[0]) * 0.15, P[1] + (P[1] - O[1]) * 0.15 + 6], 'P', C.red, 22);
        txt(lay, [T[0] - (T[0] > A[0] ? 20 : -20), T[1] - 14], 'T', C.purple, 20);
        place(hB, B); place(hP, P); svg.append(hB, hP);
        const at = Math.abs(a1 - ip) < Math.abs(a2 - ip) ? a1 : a2, cen = ang(O, A, B);
        /* P를 양쪽 호에 모두 놓아 보면 완성 */
        spun.add(T === t1 ? 1 : 2); if (spun.size === 2 && !done) { done = true; M.cheer('양쪽 모두 같아요!'); A0.win(svg, A[0], A[1]); }
        M.clear(out).append(
          h('div', { class: 'muted' }, '파란 점 B와 빨간 점 P를 원 위에서 끌어 보세요.'),
          h('div', { class: 'u6-seat' }, h('span', { style: { color: C.purple } }, '접선과 현이 이루는 각 ∠BAT'), h('b', { style: { color: C.purple } }, M.num(at, 1) + '°')),
          h('div', { class: 'u6-seat' }, h('span', { style: { color: C.red } }, '원주각 ∠APB'), h('b', { style: { color: C.red } }, M.num(ip, 1) + '°')),
          h('div', { class: 'u6-seat' }, h('span', { style: { color: '#6c859a' } }, '중심각 ∠AOB (작은 쪽)'), h('b', null, M.num(cen, 1) + '°')),
          M.info(Math.abs(at - ip) < 0.6 ? '∠BAT와 ∠APB가 같아요. P를 반대쪽 호로 옮기면 접선의 반대쪽(T의 반대편) 각과 같아져요.' : '두 각을 비교해 보세요.'));
      }
      el.append(h('div', { class: 'row' }, h('div', { style: { flex: '1.2', minWidth: '320px' } }, svg), out));
      draw();
    },
  });

  /* ================= Ⅵ. 원 밖의 점에서 그은 두 접선 ================= */
  M.reg('u6a8', {
    unit: 'u6', sec: 1, order: 9, kind: 'op', title: '원 밖에서 쏜 두 레이저, 길이가 같을까?',
    scene: { icon: '✧', tag: '원형 분수대 조명', html: '원형 분수대 밖에 조명탑 P가 있어요. 조명탑에서 분수대 가장자리를 딱 스치도록 레이저 두 줄을 쐈어요. 레이저가 분수대에 닿는 곳이 A와 B예요.', q: '조명탑을 어디로 옮겨도 PA와 PB의 길이는 같을까?' },
    concept: '<ul><li>원 밖의 한 점 P에서 원에 그은 두 접선의 길이는 같아요. <b>PA = PB</b></li><li>이유: OA ⊥ PA, OB ⊥ PB이고, OA = OB(반지름), OP는 공통이므로 △PAO ≡ △PBO (RHS 합동)</li><li>그래서 OP는 ∠APB를 이등분해요.</li></ul>',
    notes: { ask: ['두 삼각형이 합동인 이유를 세 가지 조건으로 말해 볼까요?', 'P가 원에 가까워지면 접선의 길이는?'], err: ['접점에서 반지름과 접선이 수직임을 빠뜨림', 'SAS 합동으로 잘못 설명'], min: 10 },
    mount(el) {
      const O = [250, 280]; let R = 120, P = [540, 200];
      const svg = M.svg(680, 560), bg = s('g'), pond = s('g'), lay = s('g'), tower = s('g'), A0 = M.art, spots = new Set(); svg.append(bg, pond, lay, tower);
      { /* 위에서 내려다본 광장과 분수대 */
        bg.append(s('rect', { width: 680, height: 560, rx: 14, fill: A0.mat.stone('#dde6ec') }), s('rect', { width: 680, height: 560, rx: 14, fill: '#fff', opacity: .4 }), s('rect', { width: 680, height: 560, rx: 14, fill: 'url(#ja-vig)' }));
        const c = (r, a) => s('circle', { r, 'data-d3': 1, ...a });
        pond.append(c(113, { fill: A0.mat.stone('#a9b8c4'), filter: 'url(#jm-sh-lg)' }), c(100, { fill: M.d3.face('#7cc7ec') }), c(100, { fill: 'none', stroke: '#2f6f8c', 'stroke-width': 2.4 }), c(74, { fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: .6, class: 'ja-wave' }), c(46, { fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: .6, class: 'ja-wave' }), s('path', { d: 'M-94,-30 A99,99 0 0 1 -20,-96', stroke: '#0b2440', 'stroke-width': 7, opacity: .16, fill: 'none' }));
        /* 조명탑 */
        tower.append(A0.shadow(5, 8, 32), s('circle', { r: 25, fill: M.d3.ball('#7e90a2'), 'data-d3': 1 }), s('circle', { r: 32, fill: 'url(#ja-sun)', 'data-d3': 1, class: 'ja-glow' }));
      }
      const hP = handle(C.orange, 16);
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      const sl = M.slider({ label: '분수대 반지름', min: 60, max: 180, step: 5, value: R, fmt: (v) => (v / 20).toFixed(2) + ' m', onInput: (v) => { R = v; if (dist(P, O) < R + 30) { const u = [(P[0] - O[0]) / dist(P, O), (P[1] - O[1]) / dist(P, O)]; P = [O[0] + u[0] * (R + 30), O[1] + u[1] * (R + 30)]; } draw(); } });
      M.drag(svg, hP, (p) => { let q = [Math.max(20, Math.min(660, p.x)), Math.max(20, Math.min(540, p.y))]; const d = dist(q, O); if (d < R + 30) q = [O[0] + (q[0] - O[0]) / d * (R + 30), O[1] + (q[1] - O[1]) / d * (R + 30)]; P = q; draw(); });
      const rightMark = (g, v, a, b) => { const u = [(a[0] - v[0]) / dist(a, v), (a[1] - v[1]) / dist(a, v)], w = [(b[0] - v[0]) / dist(b, v), (b[1] - v[1]) / dist(b, v)], k = 14; g.append(s('path', { d: `M${v[0] + u[0] * k},${v[1] + u[1] * k} L${v[0] + (u[0] + w[0]) * k},${v[1] + (u[1] + w[1]) * k} L${v[0] + w[0] * k},${v[1] + w[1] * k}`, fill: 'none', stroke: INK, 'stroke-width': 2 })); };
      function draw() {
        const d = dist(P, O), th = Math.atan2(P[1] - O[1], P[0] - O[0]), al = Math.acos(R / d);
        const A = [O[0] + R * Math.cos(th + al), O[1] + R * Math.sin(th + al)], B = [O[0] + R * Math.cos(th - al), O[1] + R * Math.sin(th - al)];
        M.clear(lay);
        pond.setAttribute('transform', `translate(${O[0]},${O[1]}) scale(${R / 100})`); tower.setAttribute('transform', `translate(${P[0]},${P[1]})`);
        lay.append(s('polygon', { points: [P, A, O].map((q) => q.join(',')).join(' '), fill: C.red, opacity: 0.08 }), s('polygon', { points: [P, B, O].map((q) => q.join(',')).join(' '), fill: C.blue, opacity: 0.08 }));
        const ext = (a, b, k) => [b[0] + (b[0] - a[0]) / dist(a, b) * k, b[1] + (b[1] - a[1]) / dist(a, b) * k];
        line(lay, P, ext(P, A, 60), '#f2a39c', 2, { 'stroke-dasharray': '4 6' }); line(lay, P, ext(P, B, 60), '#9cb8f2', 2, { 'stroke-dasharray': '4 6' });
        line(lay, P, A, C.red, 13, { opacity: .22 }); line(lay, P, B, C.blue, 13, { opacity: .22 }); line(lay, P, A, C.red, 5); line(lay, P, B, C.blue, 5);
        [A, B].forEach((q) => lay.append(s('circle', { cx: q[0], cy: q[1], r: 20, fill: 'url(#ja-sun)', 'data-d3': 1 })));
        line(lay, O, A, '#5b8fa3', 3); line(lay, O, B, '#5b8fa3', 3); line(lay, O, P, '#6c859a', 2.5, { 'stroke-dasharray': '7 5' });
        rightMark(lay, A, O, P); rightMark(lay, B, O, P);
        lay.append(s('circle', { cx: O[0], cy: O[1], r: 5, fill: '#3d6f84' }), s('circle', { cx: A[0], cy: A[1], r: 6, fill: C.red }), s('circle', { cx: B[0], cy: B[1], r: 6, fill: C.blue }));
        txt(lay, [O[0] - 16, O[1] + 6], 'O', '#3d6f84', 20);
        const lab = (q, t, col) => { const u = [(q[0] - O[0]) / R, (q[1] - O[1]) / R]; txt(lay, [q[0] + u[0] * 26, q[1] + u[1] * 26 + 6], t, col, 22); };
        lab(A, 'A', C.red); lab(B, 'B', C.blue); txt(lay, [P[0] + 22, P[1] - 16], 'P', C.orange, 22);
        const PA = dist(P, A) / 20, PB = dist(P, B) / 20;
        txt(lay, [(P[0] + A[0]) / 2, (P[1] + A[1]) / 2 - 12], M.num(PA, 2) + ' m', C.red, 20); txt(lay, [(P[0] + B[0]) / 2, (P[1] + B[1]) / 2 + 24], M.num(PB, 2) + ' m', C.blue, 18);
        place(hP, P); svg.append(hP);
        M.clear(out).append(
          h('div', { class: 'muted' }, '주황 점(조명탑 P)을 끌어 보고, 분수대 크기도 바꿔 보세요.'),
          h('div', { class: 'u6-seat' }, h('span', { style: { color: C.red } }, '레이저 PA'), h('b', { style: { color: C.red } }, M.num(PA, 2) + ' m')),
          h('div', { class: 'u6-seat' }, h('span', { style: { color: C.blue } }, '레이저 PB'), h('b', { style: { color: C.blue } }, M.num(PB, 2) + ' m')),
          h('div', { class: 'u6-seat' }, h('span', null, '∠APO와 ∠BPO'), h('b', null, M.num(ang(P, A, O), 1) + '° , ' + M.num(ang(P, B, O), 1) + '°')),
          M.info('∠PAO = ∠PBO = 90°, OA = OB, OP는 공통 → △PAO ≡ △PBO (RHS 합동) → <b>PA = PB</b>'));
      }
      el.append(h('div', { class: 'row' }, h('div', { style: { flex: '1.3', minWidth: '320px' } }, svg), h('div', { class: 'col' }, sl.el, out)));
      draw();
    },
  });
})();
