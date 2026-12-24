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

  /* ================= Ⅰ. √ 다트 ================= */
  const DART = (() => { const out = []; for (let n = 2; n <= 48; n++) { const q = Math.sqrt(n); if (Number.isInteger(q)) continue; const [c, k] = M.simpSqrt(n); out.push({ html: r(n), v: q, n }); if (c > 1) out.push({ html: r(k, c), v: q, n }); } return out; })();
  M.reg('u1a13', {
    unit: 'u1', sec: 2, order: 9, kind: 'game', title: '수직선 다트: √ 수는 어디쯤 꽂힐까?',
    scene: { icon: '◎', tag: '다트 게임장', html: '다트판 대신 0부터 7까지 눈금이 있는 수직선이 걸려 있어요. 카드에 ' + r(7) + ', 2' + r(3) + ' 같은 수가 나오면 그 수가 있을 자리에 다트를 꽂아요. 계산기는 없어요.', q: r(7) + '은 2와 3 사이의 어디쯤일까? 2.5보다 클까, 작을까?' },
    concept: '<ul><li>무리수도 수직선 위의 한 점에 대응해요. 모든 실수는 수직선을 빈틈없이 채워요.</li><li>' + r('n') + '의 위치는 제곱수 사이에서 찾아요. 4 &lt; 7 &lt; 9 → 2 &lt; ' + r(7) + ' &lt; 3</li><li>더 자세히: 2.5² = 6.25 &lt; 7 → ' + r(7) + ' &gt; 2.5, 2.7² = 7.29 &gt; 7 → ' + r(7) + ' &lt; 2.7</li><li>a' + r('b') + '는 근호 안으로 넣어 비교해요. 2' + r(3) + ' = ' + r(12) + ' → 3 &lt; 2' + r(3) + ' &lt; 4</li></ul>',
    notes: { ask: ['어떤 두 정수 사이에 있는지 어떻게 알았나요?', '2.5보다 큰지 작은지 계산기 없이 어떻게 확인할까요?'], err: [r(7) + '을 7 ÷ 2 = 3.5 근처로 생각', '2' + r(3) + '을 2.3 정도로 읽음 (계수와 근호를 이어 붙여 읽는 오류)'], min: 10 },
    mount(el) {
      const W = 1000, H = 300, X0 = 60, X1 = 940, MAX = 7, X = (v) => X0 + v / MAX * (X1 - X0), V = (x) => (x - X0) / (X1 - X0) * MAX;
      let list = M.shuffle(DART).slice(0, 10), i = 0, guess = 3.5, thrown = false, score = 0, errs = [];
      const svg = M.svg(W, H); const lay = s('g'); svg.append(lay);
      const dart = handle(C.red, 16);
      const card = h('div', { class: 'bigcard', style: { minHeight: '110px', fontSize: '3rem' } });
      const stat = h('div', { class: 'gstat' }), fb = h('div', { class: 'fb' });
      const hintB = M.btn('힌트: 제곱수 사이 찾기', () => { const t = list[i]; const k = Math.floor(t.v); fb.innerHTML = `${k}² = ${k * k} &lt; ${t.n} &lt; ${(k + 1) ** 2} = ${k + 1}² 이므로 <b>${k}와 ${k + 1} 사이</b>예요.`; }, 'ghost');
      const throwB = M.btn('다트 던지기', () => throwIt(), 'primary');
      const nextB = M.btn('다음 카드 ▶', () => { i++; thrown = false; guess = 3.5; render(); }, 'primary');
      const again = M.btn('처음부터', () => { list = M.shuffle(DART).slice(0, 10); i = 0; score = 0; errs = []; thrown = false; guess = 3.5; render(); }, 'ghost');
      M.drag(svg, dart, (p) => { if (thrown) return; guess = Math.max(0, Math.min(MAX, V(p.x))); draw(); });
      svg.addEventListener('pointerdown', (e) => { if (thrown || e.target === dart) return; const p = M.svgPt(svg, e); guess = Math.max(0, Math.min(MAX, V(p.x))); draw(); });
      function throwIt() { if (thrown || i >= list.length) return; thrown = true; const e = Math.abs(guess - list[i].v); errs.push(e); const pts = Math.max(0, Math.round(100 - e * 200)); score += pts; M.cheer(e < 0.1 ? '정중앙!' : e < 0.25 ? '아주 가까워요!' : e < 0.5 ? '좋아요' : '조금 멀어요', e < 0.5 ? 'good' : 'bad'); fb.innerHTML = `정답 위치 ≈ <b>${list[i].v.toFixed(3)}</b> · 내 다트 ${guess.toFixed(2)} · 차이 <b>${e.toFixed(2)}</b> → ${pts}점`; render(true); }
      function draw() {
        M.clear(lay);
        lay.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: '#f9fcfe' }));
        lay.append(s('rect', { x: X0 - 20, y: 150, width: X1 - X0 + 40, height: 14, rx: 7, fill: '#c9e1f3' }));
        line(lay, [X0, 157], [X1, 157], '#6c859a', 4);
        for (let k = 0; k <= MAX * 10; k++) { const x = X(k / 10), big = k % 10 === 0, mid = k % 5 === 0; line(lay, [x, 157 - (big ? 22 : mid ? 14 : 7)], [x, 157 + (big ? 22 : mid ? 14 : 7)], '#6c859a', big ? 3 : 1.5); if (big) txt(lay, [x, 212], String(k / 10), INK, 26); }
        if (thrown && list[i]) { const t = list[i]; const xt = X(t.v); lay.append(s('line', { x1: xt, y1: 120, x2: xt, y2: 196, stroke: C.green, 'stroke-width': 5 })); txt(lay, [xt, 252], '정답 ' + t.v.toFixed(2), C.green, 22); if (Math.abs(X(guess) - xt) > 4) lay.append(s('line', { x1: X(guess), y1: 112, x2: xt, y2: 112, stroke: C.orange, 'stroke-width': 3, 'stroke-dasharray': '6 5' })); }
        lay.append(s('path', { d: `M${X(guess)},150 l-10,-40 l10,8 l10,-8 Z`, fill: C.red }));
        txt(lay, [X(guess), 86], guess.toFixed(2), C.red, 22);
        place(dart, [X(guess), 110]); svg.append(dart);
      }
      function render(keepFb) {
        stat.innerHTML = `<span>${Math.min(i + 1, list.length)} / ${list.length}</span><span>점수 <b>${score}</b></span><span>평균 차이 <b>${errs.length ? (errs.reduce((a, b) => a + b, 0) / errs.length).toFixed(2) : '-'}</b></span>`;
        if (i >= list.length) { card.innerHTML = `<div class="done">끝! 총 ${score}점 (1000점 만점)</div>`; throwB.disabled = true; hintB.disabled = true; nextB.style.display = 'none'; fb.innerHTML = '평균 차이가 0.2보다 작으면 제곱근 어림 고수예요.'; draw(); return; }
        card.innerHTML = list[i].html; throwB.disabled = thrown; hintB.disabled = thrown; nextB.style.display = thrown ? '' : 'none';
        if (!keepFb) fb.innerHTML = '빨간 다트를 끌거나 수직선을 눌러 위치를 정하고 [다트 던지기]를 눌러요.';
        draw();
      }
      el.append(h('div', { class: 'sortgame' }, stat, card, svg, fb, h('div', { class: 'gctrl' }, again, hintB, throwB, nextB)));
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
      const make = () => { if (cur) cur.cleanup(); M.clear(wrap); const ps = [makeRat(), makeRat(), makeRat()]; cur = M.stepper(ps); wrap.append(cur.el); };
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
      const svg = M.svg(900, 560); const lay = s('g'); svg.append(lay);
      const info = h('div', { class: 'col', style: { gap: '10px' } });
      const eq = h('div', { style: { fontSize: '1.8rem', fontWeight: 800 } });
      const stepR = M.stepperNum({ label: '오른쪽에 붙일 막대', min: 0, max: b, value: right, onChange: (v) => { right = v; draw(); } });
      const newB = M.btn('새 식', () => { let t; do t = M.pick(LIST); while (t[0] === mn[0] && t[1] === mn[1]); mn = t; b = mn[0] + mn[1]; c = mn[0] * mn[1]; right = 1; stepR.set(1); stepR.el.querySelectorAll('button')[1].disabled = false; draw(); }, 'primary');
      function draw() {
        right = Math.min(right, b);
        const down = b - right, need = right * down;
        eq.innerHTML = 'x² + ' + b + 'x + ' + c;
        M.clear(lay);
        const X = 230, U = 40, ox = 60, oy = 50;
        lay.append(s('rect', { x: 0, y: 0, width: 900, height: 560, fill: '#f9fcfe' }));
        lay.append(s('rect', { x: ox, y: oy, width: X, height: X, rx: 6, fill: '#7aa7f5', stroke: '#2f5fbf', 'stroke-width': 3 }));
        txt(lay, [ox + X / 2, oy + X / 2 + 10], 'x²', '#fff', 34, { stroke: 'none' });
        for (let k = 0; k < right; k++) { lay.append(s('rect', { x: ox + X + k * U, y: oy, width: U, height: X, rx: 4, fill: '#7fd1a8', stroke: '#1f8a5a', 'stroke-width': 2.5 })); txt(lay, [ox + X + k * U + U / 2, oy + X / 2 + 8], 'x', '#0e5a37', 20, { stroke: 'none' }); }
        for (let k = 0; k < down; k++) { lay.append(s('rect', { x: ox, y: oy + X + k * U, width: X, height: U, rx: 4, fill: '#7fd1a8', stroke: '#1f8a5a', 'stroke-width': 2.5 })); txt(lay, [ox + X / 2, oy + X + k * U + U / 2 + 8], 'x', '#0e5a37', 20, { stroke: 'none' }); }
        const placed = Math.min(c, need);
        for (let a = 0; a < right; a++) for (let d = 0; d < down; d++) {
          const idx = d * right + a, have = idx < c;
          lay.append(s('rect', { x: ox + X + a * U + 2, y: oy + X + d * U + 2, width: U - 4, height: U - 4, rx: 3, fill: have ? '#f6c56b' : 'none', stroke: have ? '#b07a18' : '#e5484d', 'stroke-width': have ? 2 : 2.5, 'stroke-dasharray': have ? null : '5 4' }));
        }
        const extra = c - placed;
        for (let k = 0; k < extra; k++) lay.append(s('rect', { x: 640 + (k % 5) * (U + 6), y: 330 + Math.floor(k / 5) * (U + 6), width: U - 4, height: U - 4, rx: 3, fill: '#f6c56b', stroke: '#b07a18', 'stroke-width': 2 }));
        if (extra > 0) txt(lay, [740, 314], '남는 작은 타일 ' + extra + '개', C.red, 20);
        const W = X + right * U, Hh = X + down * U;
        line(lay, [ox, oy - 20], [ox + W, oy - 20], INK, 2); txt(lay, [ox + W / 2, oy - 28], right ? 'x + ' + right : 'x', INK, 22);
        line(lay, [ox - 20, oy], [ox - 20, oy + Hh], INK, 2); txt(lay, [ox - 34, oy + Hh / 2 + 8], down ? 'x + ' + down : 'x', INK, 22, { transform: `rotate(-90 ${ox - 34} ${oy + Hh / 2 + 8})` });
        const ok = need === c;
        M.clear(info).append(
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '타일'), h('div', null, 'x² 1장, x 막대 ' + b + '장, 작은 타일 ' + c + '장')),
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '지금 모양'), h('div', null, `오른쪽 막대 ${right}장, 아래 막대 ${down}장`), h('div', null, `모서리에 필요한 작은 타일: ${right} × ${down} = ${need}장`), h('div', { style: { color: ok ? C.green : C.red, fontWeight: 800 } }, ok ? '빈틈없이 맞았어요!' : need < c ? `작은 타일이 ${c - need}장 남아요` : `작은 타일이 ${need - c}장 모자라요`)),
          ok ? M.info(`x² + ${b}x + ${c} = <b>(x + ${right})(x + ${down})</b><br>${right} + ${down} = ${b}, ${right} × ${down} = ${c}`) : h('div', { class: 'muted' }, '더해서 ' + b + ', 곱해서 ' + c + '가 되는 두 수를 찾아보세요.'));
        if (ok && !draw.cheered) { draw.cheered = mn.join(); M.cheer('직사각형 완성!'); } else if (!ok) draw.cheered = null;
      }
      el.append(h('div', { class: 'row' }, h('div', { style: { flex: '1.6', minWidth: '320px' } }, eq, svg), h('div', { class: 'col' }, stepR.el, newB, info)));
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
      const lay = s('g'); svg.append(lay);
      const info = h('div', { class: 'col', style: { gap: '10px' } });
      const sl = (k, lab, min, max) => M.slider({ label: lab, min, max, step: 1, value: st[k], skip: k === 'a' ? 0 : null, onInput: (v) => { st[k] = v; draw(); } });
      const sa = sl('a', 'a', -3, 3), sb = sl('b', 'b', -8, 8), sc = sl('c', 'c', -8, 8);
      const goals = [['근이 2개', (D) => D > 0], ['중근 (근이 1개)', (D) => D === 0], ['근이 없음', (D) => D < 0]];
      function draw() {
        const { a, b, c } = st, D = b * b - 4 * a * c;
        M.clear(lay);
        lay.append(s('path', { d: P.fpath((x) => a * x * x + b * x + c), fill: 'none', stroke: C.blue, 'stroke-width': 5 }));
        const xv = -b / (2 * a); lay.append(s('circle', { cx: P.X(xv), cy: P.Y(a * xv * xv + b * xv + c), r: 6, fill: C.purple }));
        const roots = D > 0 ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)] : D === 0 ? [xv] : [];
        roots.forEach((x) => lay.append(s('circle', { cx: P.X(x), cy: P.Y(0), r: 10, fill: C.red, stroke: '#fff', 'stroke-width': 3 })));
        const Dcol = D > 0 ? C.green : D === 0 ? C.orange : C.red;
        const bb = b < 0 ? '(' + M.minus(b) + ')' : b;
        const sqD = D >= 0 ? (Number.isInteger(Math.sqrt(D)) ? String(Math.sqrt(D)) : M.sqrtHTML(D)) : r(M.minus(D));
        M.clear(info).append(
          h('div', { style: { fontSize: '1.5rem', fontWeight: 800 } }, M.poly([[a, 'x²'], [b, 'x'], [c, '']]) + ' = 0'),
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '√ 안의 수 b² − 4ac'), h('div', { html: `${bb}² − 4 × ${M.minus(a)} × ${M.minus(c)} = <b style="color:${Dcol};font-size:1.5rem">${M.minus(D)}</b>` }), h('div', { style: { color: Dcol, fontWeight: 800, marginTop: '4px' } }, D > 0 ? '양수 → 서로 다른 근 2개' : D === 0 ? '0 → 중근 1개' : '음수 → 실수인 근이 없어요')),
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '근의 공식에 넣으면'), h('div', { html: 'x = ' + fr(M.minus(-b) + ' ± ' + sqD, M.minus(2 * a)) }), h('div', { style: { marginTop: '4px' }, html: roots.length ? 'x ≈ ' + roots.map((x) => M.num(x, 2)).join(', ') : '√ 안이 음수라 계산할 수 없어요' })),
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '도전: c만 바꿔서 만들어 보세요'), h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, goals.map(([t, f]) => h('span', { class: 'kbadge', style: { '--kc': f(D) ? '#8fe0b4' : '#d2e8f7' } }, (f(D) ? '✓ ' : '') + t)))));
      }
      el.append(h('div', { class: 'row' }, h('div', { style: { flex: '1.3', minWidth: '320px' } }, svg), h('div', { class: 'col' }, sa.el, sb.el, sc.el, info)));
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
      const svg = M.svg(640, 560); const lay = s('g'); svg.append(lay);
      const O = [90, 480], R = 360, Hd = handle(C.orange, 15);
      const tbl = h('div');
      const sl = M.slider({ label: '각 x', min: 0, max: 90, step: 1, value: deg, fmt: (v) => v + '°', onInput: (v) => { deg = v; draw(); } });
      M.drag(svg, Hd, (p) => { let a = Math.atan2(O[1] - p.y, p.x - O[0]) * 180 / Math.PI; deg = Math.round(Math.max(0, Math.min(90, a))); sl.set(deg); draw(); });
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      function draw() {
        const t = M.rad(deg), P = [O[0] + R * Math.cos(t), O[1] - R * Math.sin(t)], Hh = [P[0], O[1]], A = [O[0] + R, O[1]];
        M.clear(lay);
        lay.append(s('rect', { x: 0, y: 0, width: 640, height: 560, fill: '#f9fcfe' }));
        lay.append(s('path', { d: `M${O[0]},${O[1]} L${O[0] + R},${O[1]} A${R},${R} 0 0 0 ${O[0]},${O[1] - R} Z`, fill: '#e1f1fd', stroke: '#9dc1da', 'stroke-width': 2 }));
        line(lay, [O[0] - 20, O[1]], [O[0] + R + 60, O[1]], '#6c859a', 2); line(lay, [O[0], O[1] + 20], [O[0], O[1] - R - 40], '#6c859a', 2);
        line(lay, [A[0], O[1]], [A[0], 0], '#9dc1da', 2, { 'stroke-dasharray': '6 6' });
        if (deg < 90) { const T = [A[0], O[1] - R * Math.tan(t)]; if (T[1] > -40) { line(lay, O, T, '#9dc1da', 2); line(lay, A, T, C.green, 7); txt(lay, [A[0] + 46, (A[1] + T[1]) / 2 + 6], 'tan', C.green, 22); lay.append(s('circle', { cx: T[0], cy: T[1], r: 6, fill: C.green })); txt(lay, [T[0] + 18, T[1] - 8], 'T', C.green, 20); } }
        line(lay, O, P, INK, 4);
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
      el.append(h('div', { class: 'row' }, h('div', { style: { flex: '1.2', minWidth: '320px' } }, svg), h('div', { class: 'col' }, sl.el, out, h('div', { class: 'row', style: { gap: '8px' } }, M.btn('표에 적기', addRow, 'primary'), M.btn('표 비우기', () => { rows.length = 0; drawT(); }, 'ghost')), tbl)));
      draw(); drawT();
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
      const svg = M.svg(600, 560); const lay = s('g'); svg.append(lay);
      const hB = handle(C.blue, 14), hP = handle(C.red, 15);
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      M.drag(svg, hB, (p) => { const d = degOf(O, [p.x, p.y]); if (Math.abs(((d - st.a + 540) % 360) - 180) > 8) st.b = d; draw(); });
      M.drag(svg, hP, (p) => { const d = degOf(O, [p.x, p.y]); if (Math.abs(((d - st.a + 540) % 360) - 180) > 8 && Math.abs(((d - st.b + 540) % 360) - 180) > 6) st.p = d; draw(); });
      function draw() {
        const A = onC(O, R, st.a), B = onC(O, R, st.b), P = onC(O, R, st.p);
        M.clear(lay);
        lay.append(s('rect', { x: 0, y: 0, width: 600, height: 560, fill: '#f9fcfe' }));
        lay.append(s('circle', { cx: O[0], cy: O[1], r: R + 14, fill: '#c9e1f3' }), s('circle', { cx: O[0], cy: O[1], r: R, fill: '#e7f4fd', stroke: '#6c859a', 'stroke-width': 3 }));
        lay.append(s('circle', { cx: O[0], cy: O[1], r: 5, fill: '#6c859a' })); txt(lay, [O[0] + 14, O[1] - 8], 'O', '#6c859a', 16);
        const t1 = [A[0] + 280, A[1]], t2 = [A[0] - 280, A[1]];
        line(lay, t2, t1, C.purple, 4);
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
      const svg = M.svg(680, 560); const lay = s('g'); svg.append(lay);
      const hP = handle(C.orange, 16);
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      const sl = M.slider({ label: '분수대 반지름', min: 60, max: 180, step: 5, value: R, fmt: (v) => (v / 20).toFixed(2) + ' m', onInput: (v) => { R = v; if (dist(P, O) < R + 30) { const u = [(P[0] - O[0]) / dist(P, O), (P[1] - O[1]) / dist(P, O)]; P = [O[0] + u[0] * (R + 30), O[1] + u[1] * (R + 30)]; } draw(); } });
      M.drag(svg, hP, (p) => { let q = [Math.max(20, Math.min(660, p.x)), Math.max(20, Math.min(540, p.y))]; const d = dist(q, O); if (d < R + 30) q = [O[0] + (q[0] - O[0]) / d * (R + 30), O[1] + (q[1] - O[1]) / d * (R + 30)]; P = q; draw(); });
      const rightMark = (g, v, a, b) => { const u = [(a[0] - v[0]) / dist(a, v), (a[1] - v[1]) / dist(a, v)], w = [(b[0] - v[0]) / dist(b, v), (b[1] - v[1]) / dist(b, v)], k = 14; g.append(s('path', { d: `M${v[0] + u[0] * k},${v[1] + u[1] * k} L${v[0] + (u[0] + w[0]) * k},${v[1] + (u[1] + w[1]) * k} L${v[0] + w[0] * k},${v[1] + w[1] * k}`, fill: 'none', stroke: INK, 'stroke-width': 2 })); };
      function draw() {
        const d = dist(P, O), th = Math.atan2(P[1] - O[1], P[0] - O[0]), al = Math.acos(R / d);
        const A = [O[0] + R * Math.cos(th + al), O[1] + R * Math.sin(th + al)], B = [O[0] + R * Math.cos(th - al), O[1] + R * Math.sin(th - al)];
        M.clear(lay);
        lay.append(s('rect', { x: 0, y: 0, width: 680, height: 560, fill: '#f9fcfe' }));
        lay.append(s('circle', { cx: O[0], cy: O[1], r: R + 12, fill: '#c9d9e3' }), s('circle', { cx: O[0], cy: O[1], r: R, fill: '#dcecf5', stroke: '#5b8fa3', 'stroke-width': 3 }));
        lay.append(s('polygon', { points: [P, A, O].map((q) => q.join(',')).join(' '), fill: C.red, opacity: 0.08 }), s('polygon', { points: [P, B, O].map((q) => q.join(',')).join(' '), fill: C.blue, opacity: 0.08 }));
        const ext = (a, b, k) => [b[0] + (b[0] - a[0]) / dist(a, b) * k, b[1] + (b[1] - a[1]) / dist(a, b) * k];
        line(lay, P, ext(P, A, 60), '#f2a39c', 2, { 'stroke-dasharray': '4 6' }); line(lay, P, ext(P, B, 60), '#9cb8f2', 2, { 'stroke-dasharray': '4 6' });
        line(lay, P, A, C.red, 5); line(lay, P, B, C.blue, 5);
        line(lay, O, A, '#5b8fa3', 3); line(lay, O, B, '#5b8fa3', 3); line(lay, O, P, '#6c859a', 2.5, { 'stroke-dasharray': '7 5' });
        rightMark(lay, A, O, P); rightMark(lay, B, O, P);
        lay.append(s('circle', { cx: O[0], cy: O[1], r: 5, fill: '#3d6f84' }), s('circle', { cx: A[0], cy: A[1], r: 6, fill: C.red }), s('circle', { cx: B[0], cy: B[1], r: 6, fill: C.blue }));
        txt(lay, [O[0] - 16, O[1] + 6], 'O', '#3d6f84', 20);
        const lab = (q, t, col) => { const u = [(q[0] - O[0]) / R, (q[1] - O[1]) / R]; txt(lay, [q[0] + u[0] * 26, q[1] + u[1] * 26 + 6], t, col, 22); };
        lab(A, 'A', C.red); lab(B, 'B', C.blue); txt(lay, [P[0] + 22, P[1] - 16], 'P', C.orange, 22);
        const PA = dist(P, A) / 20, PB = dist(P, B) / 20;
        txt(lay, [(P[0] + A[0]) / 2, (P[1] + A[1]) / 2 - 12], M.num(PA, 2) + ' m', C.red, 18); txt(lay, [(P[0] + B[0]) / 2, (P[1] + B[1]) / 2 + 24], M.num(PB, 2) + ' m', C.blue, 18);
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
