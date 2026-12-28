/* Ⅵ. 원의 성질 : 생활 속 장면에서 원의 성질을 발견하기 */
(function () {
  const { h, s } = M;
  const U = 'u6';
  const INK = '#112135';
  const C = { blue: '#2f6fed', red: '#d6453d', green: '#12a36d', purple: '#7a4ff0', orange: '#d9741f', brown: '#8a5a2b', water: '#5b8fa3' };
  const PX = 20; // 20px = 1 m (또는 1 cm)

  /* ---------- 공통 기하 도구 ---------- */
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const unit = (p, q) => { const d = dist(p, q) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
  const onC = (O, r, deg) => [O[0] + r * Math.cos(M.rad(deg)), O[1] - r * Math.sin(M.rad(deg))];
  const angOf = (P, O) => (M.deg(Math.atan2(O[1] - P[1], P[0] - O[0])) + 360) % 360; // 점 P의 O 기준 수학 각
  const norm = (a) => ((a % 360) + 360) % 360;
  const interior = (a1, a2) => { const d = norm(a2 - a1); return d <= 180 ? [a1, a2] : [a2, a1]; };
  const angAt = (P, A, B) => { const v1 = [A[0] - P[0], A[1] - P[1]], v2 = [B[0] - P[0], B[1] - P[1]]; const c = (v1[0] * v2[0] + v1[1] * v2[1]) / ((Math.hypot(...v1) * Math.hypot(...v2)) || 1); return M.deg(Math.acos(Math.max(-1, Math.min(1, c)))); };
  const m = (px) => (px / PX).toFixed(1);
  const line = (g, P, Q, col, w = 3, extra = {}) => g.append(s('line', Object.assign({ x1: P[0], y1: P[1], x2: Q[0], y2: Q[1], stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, extra)));
  const dot = (g, P, col, r = 6) => g.append(s('circle', { cx: P[0], cy: P[1], r, fill: col }));
  const txt = (g, P, t, col = INK, size = 20, anchor = 'middle', weight = 800) => g.append(s('text', { x: P[0], y: P[1], 'text-anchor': anchor, 'font-size': size, 'font-weight': weight, fill: col, 'paint-order': 'stroke', stroke: '#fdfdfd', 'stroke-width': 4, text: t }));
  const rightMark = (g, at, u, v, sz = 14, col = INK) => g.append(s('path', { d: `M${at[0] + u[0] * sz},${at[1] + u[1] * sz} L${at[0] + (u[0] + v[0]) * sz},${at[1] + (u[1] + v[1]) * sz} L${at[0] + v[0] * sz},${at[1] + v[1] * sz}`, fill: 'none', stroke: col, 'stroke-width': 2.2 }));
  /* 꼭짓점 P에서 A, B 사이의 각 표시(부채꼴 + 숫자) */
  const angleMark = (g, P, A, B, col, r = 32, fill = false, labelR = 58) => {
    const [a1, a2] = interior(angOf(A, P), angOf(B, P));
    const d = M.arcPath(P[0], P[1], r, a1, a2);
    if (fill) g.append(s('path', { d: `M${P[0]},${P[1]} L${d.slice(1).split(' A')[0]} A${d.split(' A')[1]} Z`, fill: col, opacity: 0.18 }));
    g.append(s('path', { d, fill: 'none', stroke: col, 'stroke-width': 3 }));
    const v = angAt(P, A, B), mid = M.rad(a1 + norm(a2 - a1) / 2);
    txt(g, [P[0] + labelR * Math.cos(mid), P[1] - labelR * Math.sin(mid) + 7], Math.round(v) + '°', col, 19);
    return v;
  };
  const ART = M.art;
  /* 입체감: 지역 방사형 그라디언트 (stops: [offset, color, opacity]) */
  const rgrad = (svg, stops, at = {}) => {
    let d = svg.querySelector('defs'); if (!d) { d = s('defs'); svg.prepend(d); }
    const id = 'u6g' + Math.random().toString(36).slice(2, 8);
    const g = s('radialGradient', Object.assign({ id }, at));
    stops.forEach(([o, c, op]) => g.append(s('stop', { offset: o, 'stop-color': c, 'stop-opacity': op ?? 1 })));
    d.append(g); return { id, url: 'url(#' + id + ')', el: g };
  };
  /* 필터 없이도 부드러운 바닥 그림자 (가벼운 모드에서도 같은 모양) */
  const softSh = (svg, cx, cy, rx, ry, op = 0.3) => { const g = rgrad(svg, [[0, '#0d1e35', op], [0.7, '#0d1e35', op * 0.75], [1, '#0d1e35', 0]]); return s('ellipse', { cx, cy, rx, ry, fill: g.url, opacity: 1, 'pointer-events': 'none' }); };
  const handle = (svg, col, r = 14) => { const hd = s('circle', { r, class: 'handle', stroke: col }); svg.append(hd); return hd; };
  const place = (hd, P) => { hd.setAttribute('cx', P[0]); hd.setAttribute('cy', P[1]); };
  const layout = (svg, side, maxW = '600px') => h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 440px', maxWidth: maxW } }, svg), side);

  M.addCss('u6', `
    .u6-steps { margin: 0; padding-left: 0; list-style: none; display: grid; gap: 8px; }
    .u6-steps li { display: flex; gap: 10px; align-items: flex-start; font-size: 1.08rem; line-height: 1.45; color: #587186; }
    .u6-steps li .n { flex: none; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: #d2e8f7; color: #587186; font-weight: 800; font-size: .9rem; }
    .u6-steps li.on { color: #112135; font-weight: 700; }
    .u6-steps li.on .n { background: #112135; color: #b2dffe; }
    .u6-steps li.ok { color: #0b7a50; }
    .u6-steps li.ok .n { background: #12a36d; color: #fff; }
    .u6-status { font-size: 1.3rem; font-weight: 800; padding: 10px 14px; border-radius: 12px; background: #fff; border: 2px solid #c6dff0; }
    .u6-status.hit { border-color: #7a4ff0; background: #f1ecff; color: #4b2db5; }
    .u6-big { font-size: 1.35rem; font-weight: 800; }
    .u6-mission { background: #eaf6fe; border: 1px solid #b6e2ff; border-radius: 14px; padding: 12px 16px; font-size: 1.15rem; }
    .u6-mission b.t { font-size: 1.45rem; color: #2c85cc; }
    .u6-seat { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 6px 12px; border-radius: 10px; background: #fff; border: 1px solid #c6dff0; font-size: 1.2rem; font-weight: 700; }
    .u6-seat b { font-size: 1.4rem; }
  `);

  /* =========================================================
     1. 깨진 접시의 중심 찾기 (현의 수직이등분선은 중심을 지난다)
     ========================================================= */
  M.reg('u6a1', {
    unit: U, sec: 0, page: 180, kind: 'op', title: '깨진 접시로 원의 중심 찾기',
    scene: { icon: '🏺', tag: '박물관 유물 복원실', html: '발굴된 <b>둥근 접시의 조각</b> 하나. 복원하려면 원래 접시의 <b>중심과 반지름</b>을 알아야 하는데, 중심이 있던 부분은 사라지고 가장자리만 남았어요.', q: '가장자리 조각만으로 사라진 중심을 정확히 찾을 수 있을까요?' },
    concept: `<ul><li>원의 중심에서 현에 내린 수선은 그 현을 <b>이등분</b>해요. (AM = BM)</li><li>그래서 <b>현의 수직이등분선은 원의 중심을 지나요.</b> 현 두 개의 수직이등분선이 만나는 점이 바로 중심!</li><li>복원실에서 한 일: 조각 위에 현 두 개 → 수직이등분선 두 개 → 교점 = 접시의 중심, 교점에서 가장자리까지 = 반지름</li></ul>`,
    mount(el) {
      const st = {};
      const svg = M.svg(540, 540);
      const defs = s('defs'); svg.append(defs);
      const clipId = 'u6clip' + Math.random().toString(36).slice(2, 7);
      const clip = s('clipPath', { id: clipId }); defs.append(clip);
      const clipPath = s('path'); clip.append(clipPath);
      M.d3.ensure();
      const cloth = rgrad(svg, [[0, '#e7f4fd'], [0.65, '#cde4f4'], [1, '#aacae6']], { cx: 0.45, cy: 0.42, r: 0.75 });
      svg.append(s('rect', { x: 0, y: 0, width: 540, height: 540, fill: ART.mat.fabric('#cfe2f1') }), s('rect', { x: 0, y: 0, width: 540, height: 540, fill: cloth.url, opacity: .62 }), s('rect', { x: 0, y: 0, width: 540, height: 540, fill: 'url(#ja-vig)' }));
      const glaze = rgrad(svg, [[0, '#fdfdfd'], [0.62, '#e5f4ff'], [0.9, '#cbe7fa'], [1, '#a5ceea']], { gradientUnits: 'userSpaceOnUse' });
      const whole = s('g', { opacity: 0, style: { transition: 'opacity .8s' } }), plate = s('g'); svg.append(whole, plate);
      const layer = s('g'); svg.append(layer);
      const hs = ['A', 'B', 'C', 'D'].map((k, i) => handle(svg, i < 2 ? C.blue : C.green));
      const side = h('div', { class: 'col', style: { gap: '10px' } });
      const steps = h('ol', { class: 'u6-steps' });
      const out = h('div', { class: 'col', style: { gap: '8px' } });

      function newPlate() {
        st.O = [270 + M.rand(-30, 30), 280 + M.rand(-25, 25)];
        st.R = M.rand(178, 200);
        st.a0 = M.rand(0, 359);
        st.span = M.rand(118, 145);
        st.rel = [10, st.span * 0.42, st.span * 0.58, st.span - 10];
        st.bis = [false, false]; st.reveal = false;
        // 조각 모양: 바깥 호 + 안쪽의 깨진 선
        const pts = [];
        for (let a = 0; a <= st.span; a += 3) pts.push(onC(st.O, st.R, st.a0 + a));
        const n = 7;
        for (let i = 1; i < n; i++) {
          const a = st.span - (st.span * i) / n + M.rand(-4, 4);
          pts.push(onC(st.O, st.R * (0.5 + Math.random() * 0.2), st.a0 + a));
        }
        st.frag = 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L') + ' Z';
        clipPath.setAttribute('d', st.frag);
        M.clear(plate); M.clear(whole);
        { /* 복원된 온전한 접시: 겹쳐 볼 때만 나타난다 */
          const c = (r, a) => s('circle', { cx: st.O[0], cy: st.O[1], r, 'data-d3': 1, ...a });
          whole.append(s('ellipse', { cx: st.O[0] + 12, cy: st.O[1] + 20, rx: st.R + 14, ry: st.R + 12, fill: 'url(#ja-gsh)', opacity: .5 }), s('circle', { cx: st.O[0], cy: st.O[1] + 8, r: st.R, fill: '#b39467', 'data-d3': 1 }), c(st.R, { fill: glaze.url, stroke: '#b99a6c', 'stroke-width': 2 }), c(st.R - 14, { fill: 'none', stroke: '#c7a46b', 'stroke-width': 3 }), c(st.R - 32, { fill: 'none', stroke: '#3d6fb5', 'stroke-width': 9, 'stroke-dasharray': '16 9', opacity: .5 }), c(st.R - 48, { fill: 'none', stroke: '#3d6fb5', 'stroke-width': 2, opacity: .5 }), c(st.R * .55, { fill: 'none', stroke: '#b9d6ea', 'stroke-width': 3, opacity: .8 }));
        }
        glaze.el.setAttribute('cx', st.O[0]); glaze.el.setAttribute('cy', st.O[1]); glaze.el.setAttribute('r', st.R);
        /* 탁자 위 그림자 → 도자기 두께(옆면) → 유약 바른 윗면 */
        plate.append(s('path', { d: st.frag, fill: '#122a49', transform: 'translate(10,16)', opacity: 0.28, filter: 'url(#jm-blur)' }));
        plate.append(s('path', { d: st.frag, fill: '#9c8058', transform: 'translate(0,8)', stroke: '#6e5434', 'stroke-width': 2, 'stroke-linejoin': 'round', opacity: 1 }));
        plate.append(s('path', { d: st.frag, fill: '#c4a87c', transform: 'translate(0,4)', opacity: 1 }));
        plate.append(s('path', { d: st.frag, fill: glaze.url, stroke: '#8a6a43', 'stroke-width': 2.5, 'stroke-linejoin': 'round', opacity: 1 }));
        const deco = s('g', { 'clip-path': `url(#${clipId})` });
        deco.append(s('path', { d: M.arcPath(st.O[0], st.O[1], st.R - 14, st.a0 - 5, st.a0 + st.span + 5), fill: 'none', stroke: '#c7a46b', 'stroke-width': 3 }));
        deco.append(s('path', { d: M.arcPath(st.O[0], st.O[1], st.R - 32, st.a0 - 5, st.a0 + st.span + 5), fill: 'none', stroke: '#3d6fb5', 'stroke-width': 9, 'stroke-dasharray': '16 9', opacity: 0.75 }));
        deco.append(s('path', { d: M.arcPath(st.O[0], st.O[1], st.R - 48, st.a0 - 5, st.a0 + st.span + 5), fill: 'none', stroke: '#3d6fb5', 'stroke-width': 2, opacity: 0.6 }));
        /* 테두리 턱(볼록한 림): 밝은 윗선 + 안쪽 그늘 */
        deco.append(s('path', { d: M.arcPath(st.O[0], st.O[1], st.R - 4, st.a0 - 5, st.a0 + st.span + 5), fill: 'none', stroke: '#ffffff', 'stroke-width': 4, opacity: 0.8 }));
        deco.append(s('path', { d: M.arcPath(st.O[0], st.O[1], st.R - 9, st.a0 - 5, st.a0 + st.span + 5), fill: 'none', stroke: '#b39467', 'stroke-width': 2.5, opacity: 0.55 }));
        /* 유약 반사광 */
        const mid = st.a0 + st.span * 0.45, hp = onC(st.O, st.R * 0.8, mid);
        deco.append(s('ellipse', { cx: hp[0], cy: hp[1], rx: 46, ry: 11, fill: '#ffffff', opacity: 0.5, transform: `rotate(${-mid + 90} ${hp[0]} ${hp[1]})` }));
        plate.append(deco);
        plate.append(s('path', { d: st.frag, fill: 'url(#jm-gloss)', 'pointer-events': 'none' }));
        draw();
      }
      const P = (i) => onC(st.O, st.R, st.a0 + st.rel[i]);
      hs.forEach((hd, i) => M.drag(svg, hd, (p) => {
        let r = norm(angOf([p.x, p.y], st.O) - st.a0);
        if (r > st.span) r = r > st.span + (360 - st.span) / 2 ? 0 : st.span;
        r = Math.max(2, Math.min(st.span - 2, r));
        const j = i ^ 1; // 같은 현의 다른 끝과 너무 가깝지 않게
        if (Math.abs(r - st.rel[j]) < 8) return;
        st.rel[i] = r; draw();
      }));
      function bisector(A, B, col, nm) {
        const Mp = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        const n = [-(B[1] - A[1]), B[0] - A[0]]; const L = Math.hypot(...n); n[0] /= L; n[1] /= L;
        line(layer, [Mp[0] - n[0] * 800, Mp[1] - n[1] * 800], [Mp[0] + n[0] * 800, Mp[1] + n[1] * 800], col, 2.5, { 'stroke-dasharray': '10 7' });
        rightMark(layer, Mp, unit(Mp, B), n, 13, col);
        // 같은 길이 표시
        [A, B].forEach((E) => { const c = [(E[0] + Mp[0]) / 2, (E[1] + Mp[1]) / 2], u = unit(A, B); line(layer, [c[0] - n[0] * 8 - u[0] * 3, c[1] - n[1] * 8 - u[1] * 3], [c[0] + n[0] * 8 - u[0] * 3, c[1] + n[1] * 8 - u[1] * 3], col, 2.5); line(layer, [c[0] - n[0] * 8 + u[0] * 3, c[1] - n[1] * 8 + u[1] * 3], [c[0] + n[0] * 8 + u[0] * 3, c[1] + n[1] * 8 + u[1] * 3], col, 2.5); });
        dot(layer, Mp, col, 5);
        txt(layer, [Mp[0] + n[0] * 26, Mp[1] + n[1] * 26 + 6], nm, col, 18);
        return { Mp, n, half: dist(A, Mp) };
      }
      function draw() {
        M.clear(layer);
        const A = P(0), B = P(1), Cc = P(2), D = P(3);
        line(layer, A, B, C.blue, 4); line(layer, Cc, D, C.green, 4);
        [[A, 'A', C.blue], [B, 'B', C.blue], [Cc, 'C', C.green], [D, 'D', C.green]].forEach(([Q, t, col]) => { const u = unit(st.O, Q); txt(layer, [Q[0] + u[0] * 28, Q[1] + u[1] * 28 + 7], t, col, 22); });
        const b1 = st.bis[0] ? bisector(A, B, C.blue, 'M') : null;
        const b2 = st.bis[1] ? bisector(Cc, D, C.green, 'N') : null;
        let X = null;
        if (b1 && b2) {
          const cr = b1.n[0] * b2.n[1] - b1.n[1] * b2.n[0];
          if (Math.abs(cr) > 1e-6) {
            const t = ((b2.Mp[0] - b1.Mp[0]) * b2.n[1] - (b2.Mp[1] - b1.Mp[1]) * b2.n[0]) / cr;
            X = [b1.Mp[0] + b1.n[0] * t, b1.Mp[1] + b1.n[1] * t];
            [A, B, Cc, D].forEach((Q) => line(layer, X, Q, '#90adc6', 1.5, { 'stroke-dasharray': '4 5' }));
            layer.append(s('path', { d: `M${X[0]},${X[1] - 15} L${X[0] + 4.5},${X[1] - 5} L${X[0] + 15},${X[1] - 4} L${X[0] + 7},${X[1] + 3.5} L${X[0] + 9.5},${X[1] + 14} L${X[0]},${X[1] + 8.5} L${X[0] - 9.5},${X[1] + 14} L${X[0] - 7},${X[1] + 3.5} L${X[0] - 15},${X[1] - 4} L${X[0] - 4.5},${X[1] - 5} Z`, fill: C.red, stroke: '#fff', 'stroke-width': 1.5, filter: 'url(#jm-sh)' }));
            txt(layer, [X[0] + 26, X[1] - 12], 'X', C.red, 22);
          }
        }
        whole.setAttribute('opacity', st.reveal ? 1 : 0);
        if (st.reveal) {
          layer.append(s('circle', { cx: st.O[0], cy: st.O[1], r: st.R, fill: 'none', stroke: '#8a6a43', 'stroke-width': 2.5, 'stroke-dasharray': '9 7' }));
          layer.append(s('circle', { cx: st.O[0], cy: st.O[1], r: 7, fill: 'none', stroke: INK, 'stroke-width': 2.5 }));
          txt(layer, [st.O[0] - 22, st.O[1] + 34], '원래 중심', INK, 18);
        }
        hs.forEach((hd, i) => place(hd, P(i)));
        const stage = !st.bis[0] ? 1 : !st.bis[1] ? 2 : !st.reveal ? 4 : 5;
        M.clear(steps).append(
          ...[
            '조각 가장자리의 점 A, B를 끌어 <b>현 AB</b>를 정해요.',
            '현 AB의 <b>수직이등분선</b>을 그어요. 중심은 이 선 위 어딘가!',
            '다른 현 CD의 수직이등분선도 그어요. 두 선이 만나는 점 X는?',
            '원래 접시를 겹쳐서 X가 진짜 중심인지 확인해요.',
          ].map((t, i) => h('li', { class: i + 1 < stage ? 'ok' : i + 1 === stage ? 'on' : '' }, h('span', { class: 'n' }, i + 1 < stage ? '✓' : i + 1), h('span', { html: t }))));
        const rows = [];
        if (b1) rows.push(h('div', { class: 'u6-big', html: `<span style="color:${C.blue}">AM = BM = ${m(b1.half)} cm</span>` }));
        if (b2) rows.push(h('div', { class: 'u6-big', html: `<span style="color:${C.green}">CN = DN = ${m(b2.half)} cm</span>` }));
        if (X) {
          const ds = [A, B, Cc, D].map((Q) => m(dist(X, Q)));
          rows.push(h('table', { class: 'tbl' }, h('tr', null, h('th', null, 'X에서'), ...['A', 'B', 'C', 'D'].map((k) => h('th', null, k))), h('tr', null, h('td', null, '거리(cm)'), ...ds.map((d) => h('td', null, h('b', null, d))))));
          rows.push(h('div', { class: 'tag g', style: { alignSelf: 'flex-start', fontSize: '1.05rem' } }, '네 점까지 거리가 모두 같다 → X가 중심, 그 거리가 반지름!'));
          if (st.reveal) rows.push(M.info(`X와 원래 중심 사이의 거리: <b>${m(dist(X, st.O))} cm</b>. 조각의 어느 곳에 현을 그어도 수직이등분선은 늘 중심을 지나요.`));
        }
        M.clear(out).append(...rows);
      }
      const bBtn1 = M.btn('① AB의 수직이등분선', () => { st.bis[0] = !st.bis[0]; draw(); });
      const bBtn2 = M.btn('② CD의 수직이등분선', () => { st.bis[1] = !st.bis[1]; draw(); });
      side.append(steps,
        h('div', { class: 'ctrls' }, bBtn1, bBtn2,
          M.btn('원래 접시 겹쳐 보기', () => { st.reveal = !st.reveal; draw(); if (st.reveal && st.bis[0] && st.bis[1]) { M.cheer('접시 복원!'); ART.win(svg, st.O[0], st.O[1]); } }, 'primary'),
          M.btn('새 조각', newPlate)),
        out);
      el.append(layout(svg, side, '580px'));
      newPlate();
    },
  });

  /* =========================================================
     2. 원형 연못에 다리 놓기 (중심과 현 사이 거리 ↔ 현의 길이)
     ========================================================= */
  M.reg('u6a2', {
    unit: U, sec: 0, page: 183, kind: 'op', title: '원형 연못에 다리 놓기',
    scene: { icon: '🌉', tag: '공원 연못 설계', html: '반지름 <b>10 m</b>인 원형 연못 한가운데에 분수대가 있어요. 연못을 가로지르는 다리를 놓으려는데, 다리의 위치에 따라 필요한 다리 길이가 달라져요.', q: '다리를 분수대에서 얼마나 떨어뜨리면 원하는 길이가 될까요? 두 다리의 길이가 같으려면?' },
    concept: `<ul><li>원의 중심에서 현에 내린 수선은 현을 이등분해요. 다리에서 분수대와 가장 가까운 곳이 <b>다리의 한가운데</b>!</li><li>반지름 r, 중심에서 현까지의 거리 d, 현의 길이 l 사이에는 <b>(l/2)² + d² = r²</b></li><li>한 원에서 <b>중심으로부터 같은 거리에 있는 두 현의 길이는 같고</b>, 길이가 같은 두 현은 중심에서 같은 거리에 있어요.</li><li>중심에 가까운 현일수록 길고, 중심을 지나는 현(지름)이 가장 길어요.</li></ul>`,
    mount(el) {
      const O = [270, 260], R = 200; // 200px = 10 m
      const st = { M: [[O[0] + 40, O[1] + 70], [O[0] - 100, O[1] - 110]], ang: [90, 90], two: false, mi: 0, solved: false };
      const missions = [16, 12, 20, 18];
      const svg = M.svg(540, 520);
      M.d3.ensure();
      const lawn = rgrad(svg, [[0, '#eef5e4'], [0.7, '#dde9cc'], [1, '#c4d8ad']], { cx: 0.5, cy: 0.45, r: 0.75 });
      const water = rgrad(svg, [[0, '#5f9cb3'], [0.5, '#8bc0d2'], [0.88, '#c3e1eb'], [1, '#dcf0f6']], { gradientUnits: 'userSpaceOnUse', cx: O[0], cy: O[1], r: R });
      svg.append(s('rect', { x: 0, y: 0, width: 540, height: 520, fill: ART.mat.grass('#aedb96') }), s('rect', { x: 0, y: 0, width: 540, height: 520, fill: 'url(#ja-vig)' }));
      [[40, 48, 1], [498, 52, 1.1], [508, 470, 1], [34, 486, 1.05], [84, 20, .7]].forEach(([x, y, k]) => svg.append(ART.bush(x, y, k)));
      [[478, 96, '#ff8fa8'], [60, 440, '#ffd24a'], [500, 420, '#ff8fa8'], [26, 100, '#ffd24a']].forEach(([x, y, c]) => svg.append(ART.flower(x, y, .8, c)));
      /* 연못 그림자 → 돌 테두리(옆면·윗면·돌 블록) → 물 */
      svg.append(softSh(svg, O[0] + 6, O[1] + 14, R + 20, R + 16, 0.3));
      svg.append(s('circle', { cx: O[0], cy: O[1] + 7, r: R + 16, fill: '#7b8894', opacity: 1 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R + 16, fill: ART.mat.stone('#c3cfd9'), opacity: 1 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R + 8, fill: 'none', stroke: '#a38d63', 'stroke-width': 15, 'stroke-dasharray': '24 3', opacity: 0.45 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R + 15, fill: 'none', stroke: '#dcf0fe', 'stroke-width': 2, opacity: 0.9 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R + 1, fill: '#6f5d3e', opacity: 1 }));
      svg.append(s('circle', { cx: O[0], cy: O[1] + 3, r: R, fill: water.url, stroke: '#4f7f90', 'stroke-width': 2.5, opacity: 1 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R - 6, fill: 'none', stroke: '#2f5866', 'stroke-width': 12, opacity: 0.2, filter: 'url(#jm-blur)' }));
      [60, 110, 160].forEach((r) => svg.append(s('circle', { cx: O[0], cy: O[1], r, fill: 'none', stroke: '#eaf6fa', 'stroke-width': 2, opacity: 0.55, class: 'ja-wave', style: { animationDelay: -r / 40 + 's' } })));
      svg.append(s('ellipse', { cx: O[0] - 70, cy: O[1] - 95, rx: 95, ry: 30, fill: '#ffffff', opacity: 0.2, transform: `rotate(-28 ${O[0] - 70} ${O[1] - 95})` }));
      /* 분수대: 받침 + 물 돔 + 물방울 */
      svg.append(s('ellipse', { cx: O[0] + 4, cy: O[1] + 8, rx: 26, ry: 10, fill: '#24434e', opacity: 0.3 }));
      svg.append(s('circle', { cx: O[0], cy: O[1] + 4, r: 21, fill: '#8897a4', opacity: 1 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: 21, fill: M.d3.face('#d2dee6', 'v'), stroke: '#778795', 'stroke-width': 2, opacity: 1 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: 14, fill: '#d6eef6', stroke: C.water, 'stroke-width': 2 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: 6, fill: C.water }));
      for (let k = 0; k < 10; k++) { const a = M.rad(k * 36 + 10); svg.append(s('circle', { cx: O[0] + 30 * Math.cos(a), cy: O[1] + 30 * Math.sin(a), r: 2.4, fill: '#ffffff', opacity: 0.85 })); }
      const lay = s('g'); svg.append(lay);
      const hd = [handle(svg, C.brown, 15), handle(svg, C.green, 15)];
      /* 다리가 완성되면 지우가 건너간다 */
      const jiu = ART.PEOPLE.jiu({ h: 62 }), jG = s('g', { display: 'none', 'pointer-events': 'none' }); jG.append(jiu); svg.append(jG); let stopW = null;
      const cross = () => { if (stopW) stopW(); const b = bridge(0), [a, z] = b.E1[0] < b.E2[0] ? [b.E1, b.E2] : [b.E2, b.E1]; jG.setAttribute('display', ''); jiu.look(.8).face('happy'); stopW = ART.tween(1500, (t) => { jG.setAttribute('transform', `translate(${a[0] + (z[0] - a[0]) * t},${a[1] + (z[1] - a[1]) * t + 3})`); jiu.pose('walk', t * 22); }, (t) => t, () => { jiu.pose('cheer').look(0); stopW = null; }); };
      const out = h('div', { class: 'col', style: { gap: '10px' } });
      const bridge = (i) => {
        const Mp = st.M[i]; const d = dist(Mp, O);
        let v; if (d < 1) { const a = M.rad(st.ang[i]); v = [Math.cos(a), -Math.sin(a)]; } else { v = unit(O, Mp); st.ang[i] = angOf(Mp, O); }
        const u = [-v[1], v[0]], half = Math.sqrt(Math.max(0, R * R - d * d));
        return { Mp, d, u, v, half, E1: [Mp[0] + u[0] * half, Mp[1] + u[1] * half], E2: [Mp[0] - u[0] * half, Mp[1] - u[1] * half] };
      };
      function drawBridge(b, col, nm, showTri) {
        /* 물 위 그림자 → 다리 옆면 → 윗면 판자 → 난간 */
        const off = (P, dx, dy) => [P[0] + dx, P[1] + dy];
        const top = col === C.brown ? '#dcae6c' : '#a5d8ba', side = col === C.brown ? '#4a2c12' : '#2f6b4c';
        line(lay, off(b.E1, 8, 13), off(b.E2, 8, 13), '#1d3c47', 22, { opacity: 0.22 });
        line(lay, off(b.E1, 0, 7), off(b.E2, 0, 7), side, 21);
        line(lay, b.E1, b.E2, '#6b4422', 21);
        line(lay, b.E1, b.E2, top, 15);
        const L = b.half * 2, n = Math.floor(L / 16);
        for (let k = 1; k < n; k++) { const t = -b.half + (L * k) / n; const c = [b.Mp[0] + b.u[0] * t, b.Mp[1] + b.u[1] * t]; line(lay, [c[0] - b.v[0] * 7, c[1] - b.v[1] * 7], [c[0] + b.v[0] * 7, c[1] + b.v[1] * 7], '#6b4422', 1.5); }
        const lit = b.v[1] < 0 ? 1 : -1; /* 위(빛 쪽) 난간은 밝게 */
        [1, -1].forEach((sg) => { const sh = [b.v[0] * 8.5 * sg, b.v[1] * 8.5 * sg]; line(lay, off(b.E1, sh[0], sh[1]), off(b.E2, sh[0], sh[1]), sg === lit ? '#fbe3b6' : '#112b4c', 2.2); });
        for (let k = 0; k <= n; k += 3) { const t = -b.half + (L * k) / n; [1, -1].forEach((sg) => lay.append(s('circle', { cx: b.Mp[0] + b.u[0] * t + b.v[0] * 8.5 * sg, cy: b.Mp[1] + b.u[1] * t + b.v[1] * 8.5 * sg, r: 2.8, fill: '#5a3818' }))); }
        if (b.d > 4) {
          line(lay, O, b.Mp, col, 3, { 'stroke-dasharray': '8 6' });
          rightMark(lay, b.Mp, b.u, [-b.v[0], -b.v[1]], 13, col);
          const c = [(O[0] + b.Mp[0]) / 2, (O[1] + b.Mp[1]) / 2];
          txt(lay, [c[0] + b.u[0] * 30, c[1] + b.u[1] * 30 + 6], m(b.d) + ' m', col, 18);
        }
        if (showTri) {
          lay.append(s('path', { d: `M${O[0]},${O[1]} L${b.Mp[0]},${b.Mp[1]} L${b.E1[0]},${b.E1[1]} Z`, fill: '#f3d592', opacity: 0.45, stroke: C.orange, 'stroke-width': 3 }));
          const c = [(O[0] + b.E1[0]) / 2, (O[1] + b.E1[1]) / 2];
          txt(lay, [c[0] - b.v[0] * 14, c[1] - b.v[1] * 14], '10 m', C.orange, 18);
        }
        [b.E1, b.E2].forEach((E) => { const c = [(E[0] + b.Mp[0]) / 2, (E[1] + b.Mp[1]) / 2]; txt(lay, [c[0] + b.v[0] * 28, c[1] + b.v[1] * 28 + 6], m(b.half) + ' m', INK, 16, 'middle', 700); });
        const tp = [b.Mp[0] + b.v[0] * 34, b.Mp[1] + b.v[1] * 34 + 7];
        txt(lay, tp, nm, col, 19);
      }
      function draw() {
        M.clear(lay);
        const b1 = bridge(0), b2 = st.two ? bridge(1) : null;
        const target = missions[st.mi], len1 = (b1.half * 2) / PX;
        const ok = Math.abs(len1 - target) < 0.15;
        if (ok && !st.solved) { st.solved = true; M.cheer('다리 완성!'); cross(); } else if (!ok) { if (stopW) { stopW(); stopW = null; } jG.setAttribute('display', 'none'); }
        drawBridge(b1, C.brown, '1번 다리', st.solved);
        if (b2) drawBridge(b2, C.green, '2번 다리', false);
        place(hd[0], b1.Mp); place(hd[1], st.M[1]); hd[1].style.display = st.two ? '' : 'none';
        const needD = Math.sqrt(Math.max(0, 100 - (target / 2) ** 2));
        const rows = [
          h('div', { class: 'muted' }, '다리 가운데의 동그라미를 끌어 다리를 옮겨 보세요.'),
          h('div', { class: 'u6-mission', html: `<div>미션 ${st.mi + 1}. 길이 <b class="t">${target} m</b>인 다리를 놓아라!</div><div class="u6-big" style="margin-top:4px">지금 1번 다리: <b style="color:${ok ? C.green : C.brown}">${len1.toFixed(1)} m</b> ${ok ? '✓' : ''}</div>` }),
        ];
        if (st.solved) rows.push(M.info(`분수대에서 <b>${needD % 1 ? needD.toFixed(2) : needD} m</b> 떨어진 곳! 주황 직각삼각형을 보면 (다리의 절반)² + (거리)² = (반지름)², 즉 ${target / 2}² + ${needD % 1 ? needD.toFixed(2) : needD}² = 10²`));
        if (b2) {
          const same = Math.abs(b1.d - b2.d) < 3;
          rows.push(h('table', { class: 'tbl' }, h('tr', null, h('th', null, ''), h('th', null, '분수대까지 거리'), h('th', null, '다리 길이')),
            h('tr', null, h('td', { html: `<b style="color:${C.brown}">1번</b>` }), h('td', null, m(b1.d) + ' m'), h('td', null, h('b', null, ((b1.half * 2) / PX).toFixed(1) + ' m'))),
            h('tr', null, h('td', { html: `<b style="color:${C.green}">2번</b>` }), h('td', null, m(b2.d) + ' m'), h('td', null, h('b', null, ((b2.half * 2) / PX).toFixed(1) + ' m')))));
          rows.push(h('div', { class: same ? 'tag g' : 'tag', style: { alignSelf: 'flex-start', fontSize: '1.05rem' } }, same ? '분수대에서 같은 거리 → 다리 길이도 같아요!' : '분수대에 더 가까운 다리가 더 길어요'));
        }
        M.clear(out).append(...rows);
      }
      hd.forEach((H, i) => M.drag(svg, H, (p) => {
        let q = [p.x, p.y]; const d = dist(q, O);
        if (d > R - 30) { const u = unit(O, q); q = [O[0] + u[0] * (R - 30), O[1] + u[1] * (R - 30)]; }
        if (dist(q, O) < 6) q = [O[0], O[1]];
        st.M[i] = q; draw();
      }));
      el.append(layout(svg, h('div', { class: 'col', style: { gap: '10px' } },
        h('div', { class: 'ctrls' },
          M.btn('다음 미션 ▶', () => { st.mi = (st.mi + 1) % missions.length; st.solved = false; draw(); }, 'primary'),
          M.btn('2번 다리 추가', (e) => { st.two = !st.two; e.currentTarget.classList.toggle('on', st.two); draw(); }),
          M.btn('두 다리를 같은 거리로', () => { st.two = true; const d = dist(st.M[0], O), a = M.rad(st.ang[0] + 130); st.M[1] = [O[0] + d * Math.cos(a), O[1] - d * Math.sin(a)]; draw(); })),
        out)));
      draw();
      return () => { if (stopW) stopW(); };
    },
  });

  /* =========================================================
     3. 회전목마를 스치는 시선 (접선, 두 접선의 길이)
     ========================================================= */
  M.reg('u6a3', {
    unit: U, sec: 1, page: 186, kind: 'op', title: '회전목마를 스치는 두 시선',
    scene: { icon: '🎠', tag: '놀이공원 사진사', html: '사진사가 원형 회전목마 밖에 서서 카메라를 돌리고 있어요. 시선이 회전목마를 <b>가로지르기도</b>, <b>빗나가기도</b>, 가장자리를 <b>딱 한 점에서 스치기도</b> 해요.', q: '딱 스치는 시선은 몇 개일까요? 사진사에서 두 스치는 점까지의 거리는 어떤 관계일까요?' },
    concept: `<ul><li>원과 한 점에서만 만나는 직선이 <b>접선</b>, 만나는 점이 <b>접점</b>이에요.</li><li>접선은 접점을 지나는 반지름에 <b>수직</b>이에요. (∠OAP = 90°)</li><li>원 밖의 한 점 P에서는 접선을 <b>두 개</b> 그을 수 있고, 두 접선의 길이는 같아요. <b>PA = PB</b></li><li>이유: △OAP와 △OBP는 OA = OB(반지름), OP 공통, ∠OAP = ∠OBP = 90° → RHS 합동</li></ul>`,
    mount(el) {
      const O = [220, 250], R = 130; // 1 m = 20px
      const st = { P: [500, 330], phi: 0, found: [false, false] };
      const svg = M.svg(600, 500);
      M.d3.ensure();
      const ground = rgrad(svg, [[0, '#eff8ff'], [0.7, '#d7ebf8'], [1, '#bcd9ec']], { cx: 0.37, cy: 0.5, r: 0.8 });
      svg.append(s('rect', { x: 0, y: 0, width: 600, height: 500, fill: ART.mat.stone('#dbe5ec') }), s('rect', { x: 0, y: 0, width: 600, height: 500, fill: ground.url, opacity: .55 }), s('rect', { x: 0, y: 0, width: 600, height: 500, fill: 'url(#ja-vig)' }));
      [[44, 52, 1.1], [92, 40, .8], [556, 60, 1.1], [40, 480, 1], [556, 484, .9]].forEach(([x, y, k]) => svg.append(ART.bush(x, y, k)));
      // 회전목마: 그림자 → 원판 두께 → 원판 윗면 → 말·기둥 → 줄무늬 지붕
      const car = s('g'); svg.append(car);
      car.append(softSh(svg, O[0] + 10, O[1] + 18, R + 12, R + 6, 0.32));
      car.append(s('circle', { cx: O[0], cy: O[1] + 11, r: R, fill: '#7d3121', opacity: 1 }));
      car.append(s('circle', { cx: O[0], cy: O[1] + 5, r: R, fill: '#a5462f', opacity: 1 }));
      const deck = rgrad(svg, [[0, '#fff3e8'], [0.75, '#fadbc4'], [1, '#e9b48f']], { gradientUnits: 'userSpaceOnUse', cx: O[0] - 30, cy: O[1] - 35, r: R + 40 });
      car.append(s('circle', { cx: O[0], cy: O[1], r: R, fill: deck.url, stroke: '#b5523b', 'stroke-width': 4, opacity: 1 }));
      for (let k = 0; k < 28; k++) { const E = onC(O, R - 8, k * (360 / 28)); car.append(s('circle', { cx: E[0], cy: E[1], r: 3.2, fill: k % 2 ? '#ffe9a8' : '#f0f8fd' })); }
      car.append(s('circle', { cx: O[0], cy: O[1], r: R - 20, fill: 'none', stroke: '#e3a27e', 'stroke-width': 3, 'stroke-dasharray': '10 8' }));
      for (let k = 0; k < 8; k++) { const E = onC(O, R - 20, k * 45 + 22.5); line(car, O, E, '#a6cfea', 2); }
      for (let k = 0; k < 8; k++) {
        const a = k * 45, E = onC(O, R - 48, a), c = k % 2 ? '#e9c27a' : '#c9674d';
        car.append(s('ellipse', { cx: E[0] + 3, cy: E[1] + 6, rx: 17, ry: 8, fill: '#5a2416', opacity: 0.22, transform: `rotate(${-a + 90} ${E[0] + 3} ${E[1] + 6})` }));
        car.append(s('ellipse', { cx: E[0], cy: E[1], rx: 16, ry: 8.5, fill: M.d3.face(c, 'v'), stroke: '#fff', 'stroke-width': 2, transform: `rotate(${-a + 90} ${E[0]} ${E[1]})` }));
        car.append(s('circle', { cx: E[0], cy: E[1], r: 4.5, fill: '#d9b166' }));
      }
      /* 줄무늬 지붕(가운데 기둥 위) */
      const CR = 62, roof = s('g', { filter: 'url(#jm-sh-lg)' });
      for (let k = 0; k < 12; k++) {
        const a1 = M.rad(k * 30), a2 = M.rad(k * 30 + 30);
        roof.append(s('path', { d: `M${O[0]},${O[1]} L${O[0] + CR * Math.cos(a1)},${O[1] - CR * Math.sin(a1)} A${CR},${CR} 0 0 0 ${O[0] + CR * Math.cos(a2)},${O[1] - CR * Math.sin(a2)} Z`, fill: k % 2 ? '#edf7fe' : '#c9674d', opacity: 1 }));
      }
      const roofSh = rgrad(svg, [[0, '#ffffff', 0.35], [0.45, '#ffffff', 0], [1, '#3a1208', 0.35]], { cx: 0.38, cy: 0.35, r: 0.7 });
      roof.append(s('circle', { cx: O[0], cy: O[1], r: CR, fill: roofSh.url, stroke: '#8e3b2a', 'stroke-width': 2.5, opacity: 1 }));
      for (let k = 0; k < 24; k++) { const E = onC(O, CR, k * 15); roof.append(s('circle', { cx: E[0], cy: E[1], r: 3.4, fill: k % 2 ? '#c9674d' : '#edf7fe', stroke: '#8e3b2a', 'stroke-width': 1 })); }
      car.append(roof);
      car.append(s('circle', { cx: O[0], cy: O[1], r: 10, fill: '#d9b166', stroke: '#fff', 'stroke-width': 2 }));
      car.append(s('circle', { cx: O[0], cy: O[1], r: 4, fill: INK, 'data-flat': '1' }));
      const lay = s('g'); svg.append(lay);
      const hP = handle(svg, C.red, 16), hV = handle(svg, C.purple, 12);
      const pho = ART.PEOPLE.haneul({ h: 92, pose: 'pointL', look: -.7 }), pG = s('g', { 'pointer-events': 'none' }); pG.append(pho); svg.insertBefore(pG, lay); let stopR = null;
      /* 접선 두 개를 다 찾으면 회전목마가 한 바퀴 돈다 */
      const spin = () => { if (stopR) stopR(); pho.pose('cheer').face('happy'); stopR = ART.tween(1500, (t) => roof.setAttribute('transform', `rotate(${(-360 * t).toFixed(1)} ${O[0]} ${O[1]})`), 'inout', () => { roof.removeAttribute('transform'); stopR = null; }); };
      const out = h('div', { class: 'col', style: { gap: '10px' } });
      const geo = () => { const d = dist(st.P, O), be = Math.atan2(O[1] - st.P[1], O[0] - st.P[0]), al = Math.asin(R / d); return { d, be, al }; };
      const tanPt = (sgn) => { const { be, al, d } = geo(); const ph = be + sgn * al, L = Math.sqrt(d * d - R * R); return [st.P[0] + Math.cos(ph) * L, st.P[1] + Math.sin(ph) * L]; };
      const angDiff = (a, b) => { let x = (a - b) % (2 * Math.PI); if (x > Math.PI) x -= 2 * Math.PI; if (x < -Math.PI) x += 2 * Math.PI; return Math.abs(x); };
      function init() { const { be, al } = geo(); st.phi = be + al * 0.4; }
      function draw() {
        M.clear(lay);
        const P = st.P, g = geo();
        // 찾은 접선
        const names = ['A', 'B'];
        [1, -1].forEach((sgn, i) => {
          if (!st.found[i]) return;
          const T = tanPt(sgn), u = unit(P, T);
          line(lay, P, [T[0] + u[0] * 120, T[1] + u[1] * 120], C.purple, 2.5, { opacity: 0.6 });
          line(lay, P, T, C.purple, 6);
          line(lay, O, T, C.blue, 3);
          rightMark(lay, T, unit(T, O), unit(T, P), 13, C.blue);
          dot(lay, T, C.purple, 7);
          const w = unit(O, T); txt(lay, [T[0] + w[0] * 26, T[1] + w[1] * 26 + 7], names[i], C.purple, 22);
          const c = [(P[0] + T[0]) / 2, (P[1] + T[1]) / 2], nrm = [-u[1] * sgn, u[0] * sgn];
          txt(lay, [c[0] - nrm[0] * 22, c[1] - nrm[1] * 22 + 6], m(dist(P, T)) + ' m', C.purple, 18);
        });
        // 현재 시선
        const u = [Math.cos(st.phi), Math.sin(st.phi)];
        const b = u[0] * (P[0] - O[0]) + u[1] * (P[1] - O[1]), c = g.d * g.d - R * R, disc = b * b - c;
        let status, cls = '';
        const hitT = [g.be + g.al, g.be - g.al].map((t) => angDiff(t, st.phi));
        if (hitT[0] < 1e-6 || hitT[1] < 1e-6) {
          const T = [P[0] + u[0] * Math.sqrt(c), P[1] + u[1] * Math.sqrt(c)];
          line(lay, P, [P[0] + u[0] * 900, P[1] + u[1] * 900], C.purple, 3.5);
          line(lay, O, T, C.blue, 3, { 'stroke-dasharray': '7 5' });
          rightMark(lay, T, unit(T, O), u, 13, C.blue);
          dot(lay, T, C.purple, 8);
          status = '딱 한 점에서 스쳐요! 이 시선이 <b>접선</b>이에요. 반지름과 만나는 각은 90°'; cls = 'hit';
        } else if (disc > 0 && -b - Math.sqrt(disc) > 0) {
          const t1 = -b - Math.sqrt(disc), t2 = -b + Math.sqrt(disc);
          const Q1 = [P[0] + u[0] * t1, P[1] + u[1] * t1], Q2 = [P[0] + u[0] * t2, P[1] + u[1] * t2];
          line(lay, P, [P[0] + u[0] * 900, P[1] + u[1] * 900], '#90adc6', 3, { 'stroke-dasharray': '10 6' });
          line(lay, Q1, Q2, C.red, 4);
          dot(lay, Q1, C.red, 6); dot(lay, Q2, C.red, 6);
          status = '시선이 회전목마를 <b>가로질러요</b>. 원과 <b>두 점</b>에서 만나요.';
        } else {
          line(lay, P, [P[0] + u[0] * 900, P[1] + u[1] * 900], '#90adc6', 3, { 'stroke-dasharray': '10 6' });
          status = '시선이 회전목마에 <b>닿지 않아요</b>. 만나는 점이 없어요.';
        }
        line(lay, O, P, '#7691a8', 2, { 'stroke-dasharray': '4 6' });
        /* 사진사는 삼각대 옆에 선다. 삼각대가 선 자리가 점 P */
        pG.setAttribute('transform', `translate(${P[0] + (P[0] > 530 ? -40 : 40)},${Math.min(494, P[1] + 34)})`);
        lay.append(ART.shadow(P[0], P[1] + 22, 16), s('path', { d: `M${P[0]},${P[1]} l-12,24 M${P[0]},${P[1]} l12,24 M${P[0]},${P[1]} v26`, stroke: '#3a4a5e', 'stroke-width': 4, 'stroke-linecap': 'round' }));
        const cam = s('g', { transform: `translate(${P[0]},${P[1]}) rotate(${M.deg(st.phi)})` });
        cam.append(s('rect', { x: 10, y: -8, width: 20, height: 16, rx: 3, fill: M.d3.face('#3a3330', 'v'), stroke: '#051326', 'stroke-width': 1.2, opacity: 1 }),
          s('rect', { x: 14, y: -11, width: 7, height: 4, rx: 1, fill: '#4d5256', opacity: 1 }),
          s('circle', { cx: 31, cy: 0, r: 5, fill: '#6d8fb3', stroke: '#051326', 'stroke-width': 1.5 }));
        lay.append(cam);
        txt(lay, [P[0] - 4, Math.min(P[1] + 50, 494)], '사진사 P', C.red, 19, P[0] > 530 ? 'middle' : 'end');
        place(hP, P);
        const V = [P[0] + u[0] * 110, P[1] + u[1] * 110];
        place(hV, V);
        const both = st.found[0] && st.found[1];
        const rows = [h('div', { class: 'u6-status ' + cls, html: status }),
          h('div', { class: 'muted', html: '보라색 점을 돌려 시선을 움직이고, 빨간 점으로 사진사의 위치를 옮겨요.' }),
          h('div', { class: 'u6-big', html: `찾은 접선: <b style="color:${C.purple}">${st.found.filter(Boolean).length} / 2</b>` })];
        if (both) {
          const L = m(Math.sqrt(g.d * g.d - R * R));
          rows.push(h('div', { class: 'u6-big', html: `PA = <b style="color:${C.purple}">${L} m</b>, &nbsp;PB = <b style="color:${C.purple}">${L} m</b>` }));
          rows.push(h('div', { class: 'tag g', style: { alignSelf: 'flex-start', fontSize: '1.05rem' } }, '사진사가 어디로 가도 PA = PB!'));
          rows.push(M.info('△OAP와 △OBP를 비교해 보세요. 반지름 OA = OB, OP는 공통, 접점의 각은 둘 다 90°.'));
        } else rows.push(M.info('원 밖의 한 점에서 원을 스치는 시선은 모두 몇 개일까요? 반대쪽도 찾아보세요.'));
        M.clear(out).append(...rows);
      }
      M.drag(svg, hV, (p) => {
        let ph = Math.atan2(p.y - st.P[1], p.x - st.P[0]);
        const { be, al } = geo();
        [1, -1].forEach((sgn, i) => { const t = be + sgn * al; if (angDiff(t, ph) < M.rad(3)) { ph = t; if (!st.found[i]) { st.found[i] = true; M.cheer('접선 발견!'); const T = tanPt(sgn); ART.burst(svg, T[0], T[1], { kind: 'spark', n: 12, spread: 60 }); if (st.found[0] && st.found[1]) spin(); } } });
        st.phi = ph; draw();
      });
      M.drag(svg, hP, (p) => {
        let q = [Math.max(20, Math.min(580, p.x)), Math.max(20, Math.min(470, p.y))];
        if (dist(q, O) < R + 45) { const u = unit(O, q); q = [O[0] + u[0] * (R + 45), O[1] + u[1] * (R + 45)]; }
        const { be: b0, al: a0 } = geo();
        const off = st.phi - b0; // 시선의 상대 각 유지
        st.P = q;
        const { be, al } = geo();
        st.phi = be + Math.max(-al * 1.6, Math.min(al * 1.6, off * (al / (a0 || 1))));
        draw();
      });
      el.append(layout(svg, h('div', { class: 'col', style: { gap: '10px' } },
        h('div', { class: 'ctrls' },
          M.btn('두 접선 바로 보기', () => { st.found = [true, true]; draw(); spin(); }),
          M.btn('처음부터', () => { st.found = [false, false]; pho.pose('pointL').face('smile'); st.P = [500, 330]; init(); draw(); })),
        out), '640px'));
      init(); draw();
      return () => { if (stopR) stopR(); };
    },
  });

  /* =========================================================
     4. 원형 극장의 시야각 (원주각과 중심각)
     ========================================================= */
  M.reg('u6a4', {
    unit: U, sec: 2, page: 190, kind: 'op', title: '원형 극장, 어느 자리가 화면이 더 넓게 보일까?',
    scene: { icon: '🎬', tag: '원형 극장 좌석 고르기', html: '객석이 <b>원 둘레를 따라</b> 놓인 극장. 친구들이 서로 "내 자리가 스크린이 더 넓게 보여!"라며 다퉈요. 스크린 양 끝을 바라보는 두 시선이 만드는 각, <b>시야각</b>을 재 봅시다.', q: '원 위의 좌석이라면 어디에 앉든 시야각이 같을까? 극장 한가운데(중심)에서 보면?' },
    concept: `<ul><li>원 위의 점 P에서 호 AB의 양 끝을 이은 ∠APB를 호 AB에 대한 <b>원주각</b>, ∠AOB를 <b>중심각</b>이라고 해요.</li><li>한 호에 대한 원주각은 <b>모두 같아요.</b> (원 위의 어느 좌석이든 시야각이 같다!)</li><li>원주각은 중심각의 <b>절반</b>: ∠APB = ½∠AOB</li><li>AB가 지름이면 원주각은 <b>90°</b>. 목수는 직각자를 대어 반원인지 확인해요.</li></ul>`,
    mount(el) {
      const O = [270, 262], R = 200;
      const st = { A: 230, B: 310, seats: [90, 30, 150], more: false };
      const COLS = [C.red, C.green, C.purple], NM = ['P', 'Q', 'S'];
      const svg = M.svg(540, 530); svg.setAttribute('viewBox', '-62 -92 664 692');
      M.d3.ensure();
      const hall = rgrad(svg, [[0, '#d9edfa'], [1, '#a9cce5']], { cx: 0.5, cy: 0.5, r: 0.72 });
      svg.append(s('rect', { x: -62, y: -92, width: 664, height: 692, fill: ART.mat.fabric('#c4d9e9') }), s('rect', { x: -62, y: -92, width: 664, height: 692, fill: hall.url, opacity: .5 }), s('rect', { x: -62, y: -92, width: 664, height: 692, fill: 'url(#ja-vig)' }));
      /* 계단식 객석: 바깥 줄일수록 높고 어두운 단 + 붉은 좌석 */
      svg.append(softSh(svg, O[0] + 5, O[1] + 10, R + 50, R + 46, 0.25));
      const tiers = [['#b58a5c', 46], ['#c99f72', 36], ['#dab487', 26], ['#e8cba1', 16]];
      tiers.forEach(([c, dr], i) => {
        svg.append(s('circle', { cx: O[0], cy: O[1] + 4, r: R + dr, fill: M.mixColor(c, '#000000', 0.25), opacity: 1 }));
        svg.append(s('circle', { cx: O[0], cy: O[1], r: R + dr, fill: c, stroke: M.mixColor(c, '#ffffff', 0.35), 'stroke-width': 1.5, opacity: 1 }));
        svg.append(s('circle', { cx: O[0], cy: O[1], r: R + dr - 5, fill: 'none', stroke: i % 2 ? '#a3352c' : '#8e2b24', 'stroke-width': 6.5, 'stroke-dasharray': '8 5', opacity: 0.9 }));
      });
      svg.append(s('circle', { cx: O[0], cy: O[1] + 5, r: R + 3, fill: '#6b4a2e', opacity: 1 }));
      const floor = rgrad(svg, [[0, '#fbfdff'], [0.7, '#ebf6fd'], [1, '#c8e6fa']], { cx: 0.5, cy: 0.5, r: 0.5 });
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R, fill: floor.url, stroke: INK, 'stroke-width': 3, opacity: 1 }));
      const lay = s('g'); svg.append(lay);
      const hA = handle(svg, INK, 12), hB = handle(svg, INK, 12);
      const hS = st.seats.map((_, i) => handle(svg, COLS[i], 15));
      /* 좌석 뒤에 앉아 화면을 보는 친구들 */
      const pplG = s('g', { 'pointer-events': 'none' }), ppl = ['jiu', 'doyun', 'haneul'].map((k) => { const g = s('g'), p = ART.PEOPLE[k]({ h: 74 }); g.append(p); g.who = p; pplG.append(g); return g; }); svg.insertBefore(pplG, lay); let was90 = false;
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      const w = () => norm(st.B - st.A);
      const okSeat = (a) => { const r = norm(a - st.A); return r > w() + 5 && r < 355; };
      const fixSeats = () => st.seats.forEach((x, i) => { if (!okSeat(x)) st.seats[i] = norm(st.A + w() + (360 - w()) * (i + 1) / 4); });
      function draw() {
        M.clear(lay);
        const A = onC(O, R, st.A), B = onC(O, R, st.B), cen = w();
        // 스크린
        lay.append(s('path', { d: M.arcPath(O[0], O[1], R, st.A, st.B), fill: 'none', stroke: '#e9c27a', 'stroke-width': 10, opacity: 0.6 }));
        /* 영사기 빛줄기 + 빛나는 스크린 */
        lay.append(s('path', { d: `M${O[0]},${O[1]} L${A[0]},${A[1]} L${B[0]},${B[1]} Z`, fill: '#fff1b5', opacity: 0.3 }));
        line(lay, A, B, '#ffe07a', 26, { opacity: 0.35 });
        line(lay, [A[0] + 2, A[1] + 4], [B[0] + 2, B[1] + 4], '#07162a', 11, { opacity: 0.35 });
        line(lay, A, B, '#1e2e45', 10);
        line(lay, A, B, '#f7fbfe', 5);
        const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], nv = unit(O, mid);
        txt(lay, [mid[0] - nv[0] * 22, mid[1] - nv[1] * 22 + 6], '스크린', INK, 18);
        // 중심(영사실)
        line(lay, O, A, C.orange, 3); line(lay, O, B, C.orange, 3);
        const vO = angleMark(lay, O, A, B, C.orange, 30, true, 54);
        dot(lay, O, INK, 5);
        txt(lay, [O[0], O[1] - 14], 'O', INK, 18);
        // 좌석
        const vals = [];
        st.seats.forEach((a, i) => {
          if (i > 0 && !st.more) { hS[i].style.display = 'none'; ppl[i].setAttribute('display', 'none'); return; }
          hS[i].style.display = '';
          const X = onC(O, R, a); { const o = unit(O, X); ppl[i].setAttribute('display', ''); ppl[i].setAttribute('transform', `translate(${X[0] + o[0] * 78},${X[1] + o[1] * 84 + 34})`); ppl[i].who.look(-o[0]); }
          lay.append(s('path', { d: `M${X[0]},${X[1]} L${A[0]},${A[1]} L${B[0]},${B[1]} Z`, fill: COLS[i], opacity: 0.07 }));
          line(lay, X, A, COLS[i], 3); line(lay, X, B, COLS[i], 3);
          const v = angleMark(lay, X, A, B, COLS[i], 30, true, 56);
          if (Math.abs(cen - 180) < 0.5) { const u1 = unit(X, A), u2 = unit(X, B); rightMark(lay, X, u1, u2, 18, COLS[i]); }
          const ou = unit(O, X); txt(lay, [X[0] + ou[0] * 32, X[1] + ou[1] * 32 + 7], NM[i], COLS[i], 22);
          place(hS[i], X); vals.push(v);
        });
        const is90 = Math.abs(cen - 180) < .5; ppl.forEach((g) => g.who.face(is90 ? 'happy' : 'smile')); if (is90 && !was90) ART.burst(svg, O[0], O[1] - 60, { kind: 'star', n: 16, spread: 150 }); was90 = is90;
        place(hA, A); place(hB, B);
        const ua = unit(O, A), ub = unit(O, B);
        txt(lay, [A[0] + ua[0] * 26, A[1] + ua[1] * 26 + 7], 'A', INK, 20); txt(lay, [B[0] + ub[0] * 26, B[1] + ub[1] * 26 + 7], 'B', INK, 20);
        const rows = [h('div', { class: 'muted' }, '좌석(색 점)을 원을 따라 옮기고, 검은 점 A·B로 스크린 크기를 바꿔 보세요.')];
        vals.forEach((v, i) => rows.push(h('div', { class: 'u6-seat' }, h('span', { style: { color: COLS[i] } }, `좌석 ${NM[i]}의 시야각`), h('b', { style: { color: COLS[i] } }, Math.round(v) + '°'))));
        rows.push(h('div', { class: 'u6-seat' }, h('span', { style: { color: C.orange } }, '중심 O에서 본 각'), h('b', { style: { color: C.orange } }, Math.round(vO) + '°')));
        rows.push(h('div', { class: 'eq', html: `${Math.round(vals[0])}° × 2 = ${Math.round(vals[0] * 2)}° ${Math.abs(vals[0] * 2 - vO) < 1.5 ? '<span class="good">= 중심에서 본 각</span>' : ''}` }));
        if (Math.abs(cen - 180) < 0.5) rows.push(h('div', { class: 'tag g', style: { alignSelf: 'flex-start', fontSize: '1.05rem' } }, '스크린이 지름! 모든 좌석에서 정확히 90°'));
        M.clear(out).append(...rows);
      }
      st.seats.forEach((_, i) => M.drag(svg, hS[i], (p) => { const a = angOf([p.x, p.y], O); if (okSeat(a)) { st.seats[i] = a; draw(); } }));
      const dragEnd = (k) => (p) => {
        const a = angOf([p.x, p.y], O), old = st[k]; st[k] = a;
        const ww = w();
        if (ww < 20 || ww > 180 || st.seats.some((x, i) => (i === 0 || st.more) && !okSeat(x))) { st[k] = old; return; }
        draw();
      };
      M.drag(svg, hA, dragEnd('A')); M.drag(svg, hB, dragEnd('B'));
      el.append(layout(svg, h('div', { class: 'col', style: { gap: '10px' } },
        h('div', { class: 'ctrls' },
          M.btn('친구 두 명 더 앉히기', (e) => { st.more = !st.more; fixSeats(); e.currentTarget.classList.toggle('on', st.more); draw(); if (st.more) ppl.slice(1).forEach((g, i) => ART.pop(g.who, { delay: i * 140 })); }),
          M.btn('스크린을 지름만큼 넓히기', () => { st.A = 180; st.B = 0; st.seats = [90, 30, 150]; draw(); }),
          M.btn('처음 극장', () => { st.A = 230; st.B = 310; st.seats = [90, 30, 150]; draw(); })),
        out)));
      draw();
    },
  });

  /* =========================================================
     5. 원형 스케이트장: 다가올수록 시선은 접선이 된다 (접선과 현이 이루는 각)
     ========================================================= */
  M.reg('u6a5', {
    unit: U, sec: 3, page: 198, kind: 'op', title: '다가오는 친구의 시선이 접선이 될 때',
    scene: { icon: '⛸️', tag: '원형 스케이트장', html: '나(A)는 원형 스케이트장 가장자리에 서 있고, 깃발 B도 가장자리에 꽂혀 있어요. 친구 P가 가장자리를 따라 나에게 다가오며 <b>나와 깃발을 동시에</b> 바라봐요.', q: '친구가 나에게 거의 다 왔을 때, 친구의 시선 PA는 어떤 선이 될까? 그때 생기는 각은?' },
    concept: `<ul><li>원의 접선과 그 접점을 지나는 현이 이루는 각은, 그 각의 내부에 있는 호에 대한 <b>원주각과 같아요</b>. <b>∠BAT = ∠APB</b></li><li>P가 A에 다가가면 직선 PA는 점점 A에서의 <b>접선</b>이 되고, ∠ABP는 0°에 가까워져요.</li><li>삼각형의 외각 = (나머지 두 내각의 합) 이므로 PA 연장선과 AB가 이루는 각 = ∠APB + ∠ABP → 결국 ∠APB와 같아져요.</li></ul>`,
    mount(el) {
      const O = [270, 222], R = 195;
      const st = { b: 40, t: 0.3 };
      const svg = M.svg(540, 560); svg.setAttribute('viewBox', '-72 -84 684 650');
      M.d3.ensure();
      const arena = rgrad(svg, [[0, '#eef3f6'], [1, '#cbd8e0']], { cx: 0.5, cy: 0.42, r: 0.75 });
      svg.append(s('rect', { x: -72, y: -84, width: 684, height: 650, fill: ART.mat.stone('#d3dfe8') }), s('rect', { x: -72, y: -84, width: 684, height: 650, fill: arena.url, opacity: .6 }), s('rect', { x: -72, y: -84, width: 684, height: 650, fill: 'url(#ja-vig)' }));
      /* 링크 그림자 → 펜스(옆면·윗면·광고띠) → 안쪽 벽 → 빙판 */
      svg.append(softSh(svg, O[0] + 6, O[1] + 16, R + 18, R + 12, 0.3));
      svg.append(s('circle', { cx: O[0], cy: O[1] + 9, r: R + 12, fill: '#3b5f70', opacity: 1 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R + 12, fill: M.d3.face('#86adc0', 'v'), opacity: 1 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R + 7.5, fill: 'none', stroke: '#e5484d', 'stroke-width': 3, 'stroke-dasharray': '34 46', opacity: 0.75 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R + 11, fill: 'none', stroke: '#e6f2f8', 'stroke-width': 1.5, opacity: 0.9 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R + 3, fill: '#5d8598', opacity: 1 }));
      const ice = rgrad(svg, [[0, '#ffffff'], [0.55, '#f3f9fc'], [0.9, '#dcedf5'], [1, '#c6dfeb']], { gradientUnits: 'userSpaceOnUse', cx: O[0] - 40, cy: O[1] - 50, r: R + 40 });
      svg.append(s('circle', { cx: O[0], cy: O[1] + 2, r: R, fill: ice.url, stroke: '#6f97ab', 'stroke-width': 2, opacity: 1 }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R - 5, fill: 'none', stroke: '#4d7487', 'stroke-width': 10, opacity: 0.16, filter: 'url(#jm-blur)' }));
      [[150, 40, 100], [120, 200, 260], [80, 300, 20]].forEach(([r, a, b]) => svg.append(s('path', { d: M.arcPath(O[0] + 12, O[1] - 6, r, a, b), fill: 'none', stroke: '#d3e6ef', 'stroke-width': 1.5, opacity: 0.9 })));
      svg.append(s('ellipse', { cx: O[0] - 60, cy: O[1] - 90, rx: 85, ry: 26, fill: '#ffffff', opacity: 0.55, transform: `rotate(-25 ${O[0] - 60} ${O[1] - 90})` }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: R - 60, fill: 'none', stroke: '#cfe1ea', 'stroke-width': 2, 'stroke-dasharray': '6 8' }));
      svg.append(s('circle', { cx: O[0], cy: O[1], r: 4, fill: '#6f97ab' }));
      const lay = s('g'); svg.append(lay);
      const hB = handle(svg, C.blue, 13), hP = handle(svg, C.red, 15);
      /* 나(지우)와 스케이트를 타고 오는 친구(민준) */
      const me = ART.PEOPLE.jiu({ h: 92, pose: 'wave', look: .3 }), fr1 = ART.PEOPLE.minjun({ h: 82, pose: 'hold' }), mG = s('g', { transform: 'translate(206,540)' }), fG = s('g'), pG = s('g', { 'pointer-events': 'none' }); mG.append(me); fG.append(fr1); pG.append(mG, fG); svg.insertBefore(pG, lay); let stopP = null, arr0 = false;
      const goT = (to) => { if (stopP) stopP(); const o = st.t; stopP = ART.tween(300 + 1300 * Math.abs(to - o), (t) => { st.t = t >= 1 ? to : o + (to - o) * t; sl.set(st.t); draw(); }, 'inout', () => { stopP = null; }); };
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      const A = onC(O, R, 270);
      const rb = () => norm(st.b - 270); // A에서 반시계로 B까지 호의 크기
      const pAng = () => 270 + rb() + (360 - rb()) * (0.08 + 0.92 * st.t); // B → A 방향 호 위
      const sl = M.slider({ label: '친구 P가 다가오기', min: 0, max: 1, step: 0.005, value: st.t, fmt: (v) => (v >= 1 ? '도착!' : Math.round(v * 100) + '%'), onInput: (v) => { if (stopP) { stopP(); stopP = null; } st.t = v; draw(); } });
      function draw() {
        M.clear(lay);
        const B = onC(O, R, st.b), alpha = rb() / 2;
        const arrived = st.t >= 0.999, Pp = arrived ? [A[0] + 62, A[1] + 28] : onC(O, R, pAng()), po = unit(O, Pp);
        fG.setAttribute('transform', arrived ? 'translate(292,540)' : `translate(${Pp[0] + po[0] * 82},${Pp[1] + po[1] * 88 + 38})`); fr1.look(arrived ? -.6 : -po[0]);
        if (arrived !== arr0) { arr0 = arrived; me.pose(arrived ? 'cheer' : 'wave').face(arrived ? 'happy' : 'smile'); fr1.pose(arrived ? 'cheer' : 'hold').face(arrived ? 'happy' : 'smile'); if (arrived) ART.win(svg, A[0], A[1]); }
        // 호 AB (P 반대쪽)
        lay.append(s('path', { d: M.arcPath(O[0], O[1], R, 270, st.b), fill: 'none', stroke: C.blue, 'stroke-width': 9, opacity: 0.35 }));
        line(lay, A, B, C.blue, 4);
        // 접선 (흐리게 미리 / 도착 시 진하게)
        line(lay, [A[0] - 270, A[1]], [A[0] + 270, A[1]], C.purple, arrived ? 4 : 2, arrived ? {} : { opacity: 0.25, 'stroke-dasharray': '8 8' });
        if (!arrived) {
          const P = onC(O, R, pAng());
          const ext = unit(P, A), E = [A[0] + ext[0] * 230, A[1] + ext[1] * 230];
          line(lay, P, A, C.red, 3.5); line(lay, P, B, C.red, 3.5);
          line(lay, A, E, C.orange, 3.5, { 'stroke-dasharray': '10 6' });
          const vP = angleMark(lay, P, A, B, C.red, 30, true, 56);
          const vB = angleMark(lay, B, A, P, C.green, 26, false, 50);
          const vX = angleMark(lay, A, B, E, C.orange, 42, true, 72);
          lay.append(s('ellipse', { cx: P[0] + 4, cy: P[1] + 13, rx: 15, ry: 5, fill: '#24404e', opacity: 0.22 }));
          const ou = unit(O, P); txt(lay, [P[0] + ou[0] * 82, Math.min(558, P[1] + ou[1] * 88 + 59)], '친구 P', C.red, 19);
          place(hP, P); hP.style.display = '';
          M.clear(out).append(
            h('div', { class: 'muted' }, '슬라이더나 빨간 점으로 친구를 나(A)에게 데려가 보세요. 파란 점으로 깃발 B를 옮길 수 있어요.'),
            h('div', { class: 'u6-seat' }, h('span', { style: { color: C.red } }, '친구의 시야각 ∠APB'), h('b', { style: { color: C.red } }, Math.round(vP) + '°')),
            h('div', { class: 'u6-seat' }, h('span', { style: { color: C.green } }, '깃발에서의 각 ∠ABP'), h('b', { style: { color: C.green } }, Math.round(vB) + '°')),
            h('div', { class: 'u6-seat' }, h('span', { style: { color: C.orange } }, 'PA의 연장선과 AB가 이루는 각'), h('b', { style: { color: C.orange } }, Math.round(vX) + '°')),
            h('div', { class: 'eq', html: `${Math.round(vP)}° + ${Math.round(vB)}° = ${Math.round(vP + vB)}°` }),
            M.info('친구가 다가올수록 초록 각은 어떻게 변하나요? 주황 점선은 어떤 선을 닮아 가나요?'));
        } else {
          hP.style.display = 'none';
          const T = [A[0] + 230, A[1]];
          const vT = angleMark(lay, A, B, T, C.purple, 44, true, 74);
          txt(lay, [T[0] - 6, T[1] - 12], 'T', C.purple, 20);
          M.clear(out).append(
            h('div', { class: 'u6-status hit', html: '친구가 도착! 시선 PA가 스케이트장의 <b>접선</b>이 되었어요.' }),
            h('div', { class: 'u6-seat' }, h('span', { style: { color: C.purple } }, '접선과 현이 이루는 각 ∠BAT'), h('b', { style: { color: C.purple } }, Math.round(vT) + '°')),
            h('div', { class: 'u6-seat' }, h('span', { style: { color: C.red } }, '오는 동안 친구의 시야각 ∠APB'), h('b', { style: { color: C.red } }, Math.round(alpha) + '°')),
            h('div', { class: 'tag g', style: { alignSelf: 'flex-start', fontSize: '1.05rem' } }, '∠BAT = ∠APB, 두 각이 같아요!'),
            M.info('깃발 B를 옮겨도 늘 같은지 확인해 보세요. 접선과 현이 이루는 각은 그 안쪽 호(파란 호)에 대한 원주각과 같아요.'));
        }
        const ub = unit(O, B);
        txt(lay, [B[0] + (ub[0] < 0 ? -22 : 36), B[1] - 12], '깃발 B', C.blue, 19, ub[0] < 0 ? 'end' : 'start');
        /* 깃발: 그림자 + 기둥 + 펄럭이는 천 */
        lay.append(s('ellipse', { cx: B[0] + 5, cy: B[1] + 3, rx: 10, ry: 3.5, fill: '#24404e', opacity: 0.28 }));
        line(lay, B, [B[0], B[1] - 36], '#2e3f55', 3.2);
        lay.append(s('path', { d: `M${B[0]},${B[1] - 36} q12,-6 24,4 q-12,3 -24,12 Z`, fill: M.d3.face('#e5484d', 'h'), stroke: '#8a2a22', 'stroke-width': 1.5 }));
        lay.append(s('ellipse', { cx: A[0] + 3, cy: A[1] + 7, rx: 12, ry: 4, fill: '#24404e', opacity: 0.25 }));
        dot(lay, A, INK, 7);
        txt(lay, [A[0], A[1] + 32], '나 A', INK, 19);
        place(hB, B);
      }
      M.drag(svg, hB, (p) => { const a = angOf([p.x, p.y], O), r = norm(a - 270); if (r >= 40 && r <= 250) { st.b = a; draw(); } });
      M.drag(svg, hP, (p) => {
        const a = angOf([p.x, p.y], O), r = norm(a - 270), r0 = rb();
        if (r <= r0) return;
        const t = ((r - r0) / (360 - r0) - 0.08) / 0.92;
        st.t = Math.max(0, Math.min(0.995, t)); sl.set(st.t); draw();
      });
      el.append(layout(svg, h('div', { class: 'col', style: { gap: '10px' } }, sl.el,
        h('div', { class: 'ctrls' },
          M.btn('끝까지 다가가기', () => goT(1), 'primary'),
          M.btn('다시 멀리', () => goT(.3))),
        out)));
      draw();
      return () => { if (stopP) stopP(); };
    },
  });

  /* =========================================================
     6. 보스 퀴즈 (생활 장면)
     ========================================================= */
  const fig = ({ pts = {}, segs = [], center = true, texts = [], tangentAt = null, fill = '#f8fbfd' }) => {
    const c = 150, rr = 105;
    const P = (d) => [c + rr * Math.cos(M.rad(d)), c - rr * Math.sin(M.rad(d))];
    let o = `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" font-family="Pretendard, sans-serif"><circle cx="${c}" cy="${c}" r="${rr}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>`;
    if (tangentAt != null) { const A = P(tangentAt), t = M.rad(tangentAt + 90), dx = Math.cos(t) * 140, dy = -Math.sin(t) * 140; o += `<line x1="${A[0] - dx}" y1="${A[1] - dy}" x2="${A[0] + dx}" y2="${A[1] + dy}" stroke="${C.purple}" stroke-width="2.5"/>`; }
    segs.forEach(([a, b, col = C.blue]) => { const p = a === 'O' ? [c, c] : P(pts[a]), q = b === 'O' ? [c, c] : P(pts[b]); o += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${col}" stroke-width="2.5"/>`; });
    if (center) o += `<circle cx="${c}" cy="${c}" r="3.5" fill="${INK}"/><text x="${c - 8}" y="${c + 20}" font-size="15" font-weight="800" fill="${INK}">O</text>`;
    Object.entries(pts).forEach(([k, d]) => { const p = P(d), q = [c + (rr + 18) * Math.cos(M.rad(d)), c - (rr + 18) * Math.sin(M.rad(d)) + 6]; o += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${INK}"/><text x="${q[0]}" y="${q[1]}" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">${k}</text>`; });
    texts.forEach(([x, y, t, col = C.red]) => { o += `<text x="${x}" y="${y}" text-anchor="middle" font-size="17" font-weight="800" fill="${col}">${t}</text>`; });
    return o + '</svg>';
  };
  M.reg('u6a6', {
    unit: U, sec: 4, page: 202, kind: 'quiz', title: 'Ⅵ단원 보스 퀴즈',
    scene: { icon: '🏆', tag: '원이 숨은 동네 한 바퀴', html: '복원실, 연못, 놀이공원, 극장, 스케이트장에서 발견한 원의 성질을 동네 곳곳의 장면에 써먹어 봅시다.', q: '장면 속 원의 성질을 알아보고 바로 답할 수 있을까요?' },
    concept: `<ul><li>현의 수직이등분선은 중심을 지나고, 중심에서 같은 거리의 현은 길이가 같아요.</li><li>접선 ⊥ 반지름, 원 밖의 한 점에서 그은 두 접선의 길이는 같아요.</li><li>원주각 = ½ 중심각, 같은 호의 원주각은 모두 같고, 지름에 대한 원주각은 90°</li><li>접선과 현이 이루는 각 = 그 안쪽 호에 대한 원주각</li></ul>`,
    mount(el) {
      el.append(M.quiz([
        { q: '깨진 접시 조각의 반지름이 5 cm였어요. 중심에서 조각 위 현 AB까지의 거리가 3 cm라면, 현 AB의 길이는?', choices: ['4 cm', '6 cm', '8 cm', '10 cm'], a: 2, ex: '중심에서 내린 수선은 현을 이등분해요. AM = √(5² − 3²) = 4, AB = 2 × 4 = 8 cm' },
        { q: '반지름 13 m인 원형 연못에 길이 24 m인 다리를 놓았어요. 연못 중심의 분수대에서 다리까지의 거리는?', choices: ['5 m', '7 m', '11 m', '12 m'], a: 0, ex: '다리의 절반 12 m, 반지름 13 m → 거리 = √(13² − 12²) = 5 m' },
        { q: '회전목마 밖의 사진사 P에서 회전목마를 스치는 두 시선의 접점이 A, B예요. PA = 7 m일 때 PB는?', choices: ['3.5 m', '7 m', '14 m', '알 수 없다'], a: 1, ex: '원 밖의 한 점에서 그은 두 접선의 길이는 같아요. (RHS 합동)' },
        { q: '원형 극장의 중심 O에서 스크린 양 끝 A, B를 본 각이 110°예요. 원 위의 좌석 P에서 본 시야각은?', fig: fig({ pts: { A: 215, B: 325, P: 100 }, segs: [['O', 'A', C.orange], ['O', 'B', C.orange], ['P', 'A', C.red], ['P', 'B', C.red]], texts: [[150, 182, '110°', C.orange]] }), choices: ['45°', '55°', '110°', '220°'], a: 1, ex: '원주각 = 중심각 × ½ = 55°' },
        { q: '같은 극장에서 좌석 P의 시야각이 35°일 때, 같은 쪽 원 위의 좌석 Q에서 본 시야각은?', fig: fig({ pts: { A: 235, B: 305, P: 130, Q: 60 }, segs: [['P', 'A', C.red], ['P', 'B', C.red], ['Q', 'A', C.green], ['Q', 'B', C.green]], center: false, texts: [[100, 95, '35°']] }), choices: ['35°', '55°', '70°', '145°'], a: 0, ex: '같은 호 AB에 대한 원주각은 모두 같아요. 어느 좌석이든 시야각은 35°!' },
        { q: '목수가 직각자의 꼭짓점을 둥근 판의 가장자리에 대고, 두 변이 가장자리와 만나는 점을 이었어요. 이 선분은?', choices: ['반지름', '지름', '접선', '현의 절반'], a: 1, ex: '원주각이 90°이면 그 호는 반원, 즉 양 끝을 이은 선분이 지름이에요. 두 번 하면 교점이 중심!' },
        { q: '스케이트장 가장자리 A에서의 접선 AT와 현 AB가 이루는 각이 70°예요. 반대쪽 가장자리의 친구 P가 본 ∠APB는?', fig: fig({ pts: { A: 270, B: 50, P: 150 }, segs: [['A', 'B'], ['P', 'A', C.red], ['P', 'B', C.red]], center: false, tangentAt: 270, texts: [[196, 246, '70°', C.purple], [282, 262, 'T', C.purple]] }), choices: ['20°', '35°', '70°', '140°'], a: 2, ex: '접선과 현이 이루는 각 = 그 안쪽 호에 대한 원주각 = 70°' },
        { q: '골대 양 끝 A, B를 바라보는 각이 30°인 지점들은 한 원 위에 있어요. 이 원의 중심에서 골대를 바라본 각은?', choices: ['15°', '30°', '60°', '90°'], a: 2, ex: '원 위의 지점들의 각 = 원주각 30°, 중심각은 그 2배인 60°' },
        { q: '다음 중 옳지 않은 것은?', choices: ['접선은 접점을 지나는 반지름과 수직이다', '중심에서 현에 내린 수선은 현을 이등분한다', '한 호에 대한 원주각은 중심각의 2배이다', '지름에 대한 원주각은 90°이다'], a: 2, wide: true, ex: '원주각은 중심각의 ½배예요.' },
      ]));
    },
  });
})();
