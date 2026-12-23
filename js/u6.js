/* Ⅵ. 원의 성질 */
(function () {
  const { h, s } = M;
  const U = 'u6';
  const CX = 270, CY = 260, R = 200, CM = 40; // 반지름 5 cm = 200px
  const pt = (deg) => [CX + R * Math.cos(M.rad(deg)), CY - R * Math.sin(M.rad(deg))];
  const angOf = (x, y, ox = CX, oy = CY) => { let a = M.deg(Math.atan2(oy - y, x - ox)); return (a + 360) % 360; };
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const interior = (a1, a2) => { const d = (a2 - a1 + 360) % 360; return d <= 180 ? [a1, a2] : [a2, a1]; };
  const angBetween = (P, A, B) => { const v1 = [A[0] - P[0], A[1] - P[1]], v2 = [B[0] - P[0], B[1] - P[1]]; const c = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2)); return M.deg(Math.acos(Math.max(-1, Math.min(1, c)))); };
  const COL = { A: '#2f6fed', P: '#e5484d', Q: '#12a36d', T: '#7a4ff0' };
  function base(svg) {
    svg.append(s('circle', { cx: CX, cy: CY, r: R, fill: '#f8faff', stroke: '#172033', 'stroke-width': 3 }));
    svg.append(s('circle', { cx: CX, cy: CY, r: 5, fill: '#172033' }), s('text', { x: CX - 10, y: CY + 22, 'font-size': 18, 'font-weight': 800, text: 'O' }));
  }
  const label = (g, P, t, c = '#172033', off = 24) => {
    const a = angOf(P[0], P[1]);
    g.append(s('text', { x: P[0] + off * Math.cos(M.rad(a)), y: P[1] - off * Math.sin(M.rad(a)) + 7, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: c, text: t }));
  };
  const handleOn = (svg, color, onAng) => {
    const hd = s('circle', { r: 13, class: 'handle', stroke: color });
    svg.append(hd);
    M.drag(svg, hd, (p) => onAng(Math.round(angOf(p.x, p.y))));
    return hd;
  };
  const place = (hd, P) => { hd.setAttribute('cx', P[0]); hd.setAttribute('cy', P[1]); };
  const rightMark = (g, at, u, v, sz = 14) => g.append(s('path', { d: `M${at[0] + u[0] * sz},${at[1] + u[1] * sz} L${at[0] + (u[0] + v[0]) * sz},${at[1] + (u[1] + v[1]) * sz} L${at[0] + v[0] * sz},${at[1] + v[1] * sz}`, fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
  const unit = (p, q) => { const d = dist(p, q) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
  const cm = (px) => (px / CM).toFixed(2);

  /* 1. 현의 수직이등분 */
  M.reg('u6a1', {
    unit: U, sec: 0, page: 180, kind: 'op', title: '중심에서 현에 수선 내리기',
    concept: `<ul><li>원의 중심에서 현에 내린 수선은 그 현을 <b>이등분</b>해요. (AM = BM)</li><li>현의 수직이등분선은 원의 중심을 지나요.</li><li>중심에서 같은 거리에 있는 두 현의 길이는 같아요. 길이가 같은 두 현은 중심에서 같은 거리에 있어요.</li></ul>`,
    mount(el) {
      const st = { A: 205, B: 335, C: 70, D: 130 };
      let two = false;
      const svg = M.svg(540, 520);
      base(svg);
      const layer = s('g'); svg.append(layer);
      const hs = {};
      ['A', 'B', 'C', 'D'].forEach((k) => { hs[k] = handleOn(svg, k < 'C' ? '#2f6fed' : '#12a36d', (a) => { st[k] = a; draw(); }); });
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      function chord(P1, P2, color, mName) {
        layer.append(s('line', { x1: P1[0], y1: P1[1], x2: P2[0], y2: P2[1], stroke: color, 'stroke-width': 5 }));
        const Mp = [(P1[0] + P2[0]) / 2, (P1[1] + P2[1]) / 2];
        const om = dist(Mp, [CX, CY]);
        if (om > 3) {
          layer.append(s('line', { x1: CX, y1: CY, x2: Mp[0], y2: Mp[1], stroke: '#e8772e', 'stroke-width': 3, 'stroke-dasharray': '7 5' }));
          rightMark(layer, Mp, unit(Mp, P2), unit(Mp, [CX, CY]));
        }
        layer.append(s('circle', { cx: Mp[0], cy: Mp[1], r: 6, fill: '#e8772e' }));
        const a = angOf(Mp[0], Mp[1]);
        layer.append(s('text', { x: Mp[0] - 22 * Math.cos(M.rad(a)), y: Mp[1] + 22 * Math.sin(M.rad(a)) + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#e8772e', text: mName }));
        return { len: dist(P1, P2), half: dist(P1, Mp), half2: dist(P2, Mp), om };
      }
      function draw() {
        M.clear(layer);
        const A = pt(st.A), B = pt(st.B);
        const c1 = chord(A, B, '#2f6fed', 'M');
        label(layer, A, 'A', '#2f6fed'); label(layer, B, 'B', '#2f6fed');
        place(hs.A, A); place(hs.B, B);
        hs.C.style.display = hs.D.style.display = two ? '' : 'none';
        const rows = [h('div', { class: 'big', html: `AM = <b>${cm(c1.half)}</b> cm, &nbsp;BM = <b>${cm(c1.half2)}</b> cm` }), h('div', { class: 'tag g', style: { alignSelf: 'flex-start' } }, 'AM = BM, 언제나 이등분!')];
        if (two) {
          const C = pt(st.C), D = pt(st.D);
          const c2 = chord(C, D, '#12a36d', 'N');
          label(layer, C, 'C', '#12a36d'); label(layer, D, 'D', '#12a36d');
          place(hs.C, C); place(hs.D, D);
          const same = Math.abs(c1.om - c2.om) < 4;
          rows.push(h('table', { class: 'tbl' }, h('tr', null, h('th', null, ''), h('th', null, '현의 길이'), h('th', null, '중심까지 거리')),
            h('tr', null, h('td', { html: '<b style="color:#2f6fed">AB</b>' }), h('td', null, cm(c1.len) + ' cm'), h('td', null, 'OM = ' + cm(c1.om) + ' cm')),
            h('tr', null, h('td', { html: '<b style="color:#12a36d">CD</b>' }), h('td', null, cm(c2.len) + ' cm'), h('td', null, 'ON = ' + cm(c2.om) + ' cm'))));
          rows.push(h('div', { class: 'big', html: same ? '<span class="tag g">OM = ON 이면 AB = CD</span>' : '<span class="tag">중심에서 더 가까운 현이 더 길어요</span>' }));
        }
        M.clear(out).append(h('div', { class: 'muted' }, '원 위의 점을 끌어 보세요. 반지름은 5 cm예요.'), ...rows);
      }
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '580px' } }, svg),
        h('div', { class: 'col' }, h('div', { class: 'ctrls' }, M.btn('현 하나 더 그리기', (e) => { two = !two; e.currentTarget.classList.toggle('on', two); draw(); }), M.btn('CD를 AB와 같은 거리로', () => { two = true; const w = (st.B - st.A + 360) % 360; st.C = (st.A + 160) % 360; st.D = (st.C + w) % 360; draw(); }, 'ghost')), out)));
      draw();
    },
  });

  /* 2. 원 밖의 점에서 그은 접선 */
  M.reg('u6a2', {
    unit: U, sec: 1, page: 186, kind: 'op', title: '원 밖의 한 점에서 그은 두 접선',
    concept: `<ul><li>원의 접선은 접점을 지나는 반지름에 <b>수직</b>이에요. (∠OAP = 90°)</li><li>원 밖의 한 점 P에서 그은 두 접선의 길이는 같아요. <b>PA = PB</b></li><li>사각형 OAPB에서 ∠APB + ∠AOB = 180°</li></ul>`,
    mount(el) {
      let P = [480, 360];
      const svg = M.svg(540, 520);
      base(svg);
      const layer = s('g'); svg.append(layer);
      const hp = s('circle', { r: 14, class: 'handle', stroke: '#e5484d' }); svg.append(hp);
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      function draw() {
        M.clear(layer);
        const d = dist(P, [CX, CY]);
        const phi = Math.atan2(P[1] - CY, P[0] - CX), al = Math.acos(R / d);
        const T1 = [CX + R * Math.cos(phi + al), CY + R * Math.sin(phi + al)], T2 = [CX + R * Math.cos(phi - al), CY + R * Math.sin(phi - al)];
        const ext = (T) => { const u = unit(P, T); return [T[0] + u[0] * 70, T[1] + u[1] * 70]; };
        [T1, T2].forEach((T, i) => {
          const E = ext(T);
          layer.append(s('line', { x1: P[0], y1: P[1], x2: E[0], y2: E[1], stroke: '#7a4ff0', 'stroke-width': 3 }));
          layer.append(s('line', { x1: P[0], y1: P[1], x2: T[0], y2: T[1], stroke: '#7a4ff0', 'stroke-width': 6 }));
          layer.append(s('line', { x1: CX, y1: CY, x2: T[0], y2: T[1], stroke: '#2f6fed', 'stroke-width': 3 }));
          rightMark(layer, T, unit(T, [CX, CY]), unit(T, P));
          layer.append(s('circle', { cx: T[0], cy: T[1], r: 6, fill: '#7a4ff0' }));
          label(layer, T, i ? 'B' : 'A', '#7a4ff0', 26);
        });
        layer.append(s('line', { x1: CX, y1: CY, x2: P[0], y2: P[1], stroke: '#9aa3b5', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
        layer.append(s('text', { x: P[0] + 18, y: P[1] + 6, 'font-size': 22, 'font-weight': 800, fill: '#e5484d', text: 'P' }));
        hp.setAttribute('cx', P[0]); hp.setAttribute('cy', P[1]);
        const pa = Math.sqrt(d * d - R * R);
        const apb = angBetween(P, T1, T2);
        M.clear(out).append(h('div', { class: 'muted' }, '빨간 점 P를 원 밖에서 끌어 보세요.'),
          h('div', { class: 'big', html: `PA = <b style="color:#7a4ff0">${cm(pa)}</b> cm, &nbsp;PB = <b style="color:#7a4ff0">${cm(pa)}</b> cm` }),
          h('div', { class: 'big', html: '∠OAP = ∠OBP = <b>90°</b>' }),
          h('div', { class: 'big', html: `∠APB = ${apb.toFixed(1)}°, &nbsp;∠AOB = ${(180 - apb).toFixed(1)}°` }),
          M.info('왜 같을까? △OAP와 △OBP는 OA = OB(반지름), OP는 공통, ∠OAP = ∠OBP = 90° 이므로 RHS 합동!'));
      }
      M.drag(svg, hp, (p) => {
        let x = Math.max(15, Math.min(525, p.x)), y = Math.max(15, Math.min(505, p.y));
        const d = dist([x, y], [CX, CY]);
        if (d < R + 30) { const u = unit([CX, CY], [x, y]); x = CX + u[0] * (R + 30); y = CY + u[1] * (R + 30); }
        P = [x, y]; draw();
      });
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '580px' } }, svg), out));
      draw();
    },
  });

  /* 3. 원주각 탐험 */
  M.reg('u6a3', {
    unit: U, sec: 2, page: 190, kind: 'op', title: '점 P를 움직여도 원주각은 그대로',
    concept: `<ul><li>한 호에 대한 원주각의 크기는 그 호에 대한 중심각의 크기의 <b>절반</b>이에요. ∠APB = ½∠AOB</li><li>한 호에 대한 원주각의 크기는 <b>모두 같아요</b>. ∠APB = ∠AQB</li><li>반원에 대한 원주각(지름 위의 원주각)은 <b>90°</b></li></ul>`,
    mount(el) {
      const st = { A: 210, B: 330, P: 100, Q: 50 };
      let showQ = false;
      const svg = M.svg(540, 520);
      base(svg);
      const layer = s('g'); svg.append(layer);
      const hs = {};
      ['A', 'B', 'P', 'Q'].forEach((k) => { hs[k] = handleOn(svg, k === 'A' || k === 'B' ? '#2f6fed' : COL[k], (a) => { st[k] = a; draw(); }); });
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      const onArc = (a1, a2, x) => ((x - a1 + 360) % 360) < ((a2 - a1 + 360) % 360);
      function draw() {
        M.clear(layer);
        const A = pt(st.A), B = pt(st.B), P = pt(st.P);
        // P를 포함하지 않는 호 AB
        let s1 = st.A, s2 = st.B; if (onArc(s1, s2, st.P)) [s1, s2] = [st.B, st.A];
        const central = (s2 - s1 + 360) % 360;
        layer.append(s('path', { d: M.arcPath(CX, CY, R, s1, s2), fill: 'none', stroke: '#2f6fed', 'stroke-width': 9, opacity: .45 }));
        layer.append(s('path', { d: `M${CX},${CY} L${A[0]},${A[1]} M${CX},${CY} L${B[0]},${B[1]}`, stroke: '#e8772e', 'stroke-width': 3 }));
        layer.append(s('path', { d: M.arcPath(CX, CY, 34, s1, s2), fill: 'none', stroke: '#e8772e', 'stroke-width': 3 }));
        const midC = M.rad(s1 + central / 2);
        layer.append(s('text', { x: CX + 62 * Math.cos(midC), y: CY - 62 * Math.sin(midC) + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#e8772e', text: central.toFixed(0) + '°' }));
        const inscribed = (X, name, col) => {
          layer.append(s('path', { d: `M${A[0]},${A[1]} L${X[0]},${X[1]} L${B[0]},${B[1]}`, fill: 'none', stroke: col, 'stroke-width': 4 }));
          const [a1, a2] = interior(angOf(A[0], A[1], X[0], X[1]), angOf(B[0], B[1], X[0], X[1]));
          layer.append(s('path', { d: M.arcPath(X[0], X[1], 30, a1, a2), fill: 'none', stroke: col, 'stroke-width': 3 }));
          const v = angBetween(X, A, B);
          const mid = M.rad(a1 + ((a2 - a1 + 360) % 360) / 2);
          layer.append(s('text', { x: X[0] + 54 * Math.cos(mid), y: X[1] - 54 * Math.sin(mid) + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: col, text: v.toFixed(0) + '°' }));
          label(layer, X, name, col);
          return v;
        };
        const vP = inscribed(P, 'P', COL.P);
        let vQ = null;
        if (showQ) {
          if (onArc(s1, s2, st.Q)) st.Q = (s2 + (360 - central) / 3) % 360;
          vQ = inscribed(pt(st.Q), 'Q', COL.Q); place(hs.Q, pt(st.Q));
        }
        hs.Q.style.display = showQ ? '' : 'none';
        label(layer, A, 'A', '#2f6fed'); label(layer, B, 'B', '#2f6fed');
        place(hs.A, A); place(hs.B, B); place(hs.P, P);
        M.clear(out).append(h('div', { class: 'muted' }, '점 A, B, P를 끌어 보세요.'),
          h('div', { class: 'big', html: `원주각 <span style="color:${COL.P}">∠APB = <b>${vP.toFixed(0)}°</b></span>` }),
          vQ != null ? h('div', { class: 'big', html: `원주각 <span style="color:${COL.Q}">∠AQB = <b>${vQ.toFixed(0)}°</b></span>` }) : null,
          h('div', { class: 'big', html: `중심각 <span style="color:#e8772e">∠AOB = <b>${central.toFixed(0)}°</b></span>` }),
          h('div', { class: 'eq', html: `${vP.toFixed(0)}° × 2 = ${(vP * 2).toFixed(0)}° ${Math.abs(vP * 2 - central) < 1.5 ? '<span class="good">✓</span>' : ''}` }),
          Math.abs(central - 180) < 1 ? h('div', { class: 'tag g', style: { alignSelf: 'flex-start' } }, 'AB가 지름! 원주각은 90°') : null);
      }
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '580px' } }, svg),
        h('div', { class: 'col' }, h('div', { class: 'ctrls' },
          M.btn('점 Q 추가', (e) => { showQ = !showQ; e.currentTarget.classList.toggle('on', showQ); draw(); }),
          M.btn('AB를 지름으로', () => { st.B = (st.A + 180) % 360; if (Math.abs(((st.P - st.A + 360) % 360) - 90) > 89) st.P = (st.A + 90) % 360; draw(); }, 'ghost'),
          M.btn('호 AB 크게', () => { st.A = 180; st.B = 20; st.P = 290; draw(); }, 'ghost')), out)));
      draw();
    },
  });

  /* 4. 접선과 현이 이루는 각 */
  M.reg('u6a4', {
    unit: U, sec: 3, page: 198, kind: 'op', title: '접선과 현이 이루는 각',
    concept: `<p>원의 접선과 그 접점을 지나는 현이 이루는 각의 크기는, 그 각의 내부에 있는 호에 대한 <b>원주각의 크기와 같아요</b>.</p><p class="eq">∠BAT = ∠APB</p>`,
    mount(el) {
      const st = { A: 270, B: 20, P: 150 };
      const svg = M.svg(540, 520);
      base(svg);
      const layer = s('g'); svg.append(layer);
      const hs = {};
      ['A', 'B', 'P'].forEach((k) => { hs[k] = handleOn(svg, k === 'A' ? '#7a4ff0' : k === 'B' ? '#2f6fed' : COL.P, (a) => { st[k] = a; if (k !== 'P' && Math.abs(((st.A - st.B + 540) % 360) - 180) > 176) return; draw(); }); });
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      function draw() {
        M.clear(layer);
        const A = pt(st.A), B = pt(st.B), P = pt(st.P);
        const ta = st.A + 90; // 접선 방향(수학 각)
        const tv = [Math.cos(M.rad(ta)), -Math.sin(M.rad(ta))];
        layer.append(s('line', { x1: A[0] - tv[0] * 600, y1: A[1] - tv[1] * 600, x2: A[0] + tv[0] * 600, y2: A[1] + tv[1] * 600, stroke: '#7a4ff0', 'stroke-width': 3 }));
        layer.append(s('line', { x1: CX, y1: CY, x2: A[0], y2: A[1], stroke: '#c3cad8', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
        rightMark(layer, A, unit(A, [CX, CY]), tv, 12);
        layer.append(s('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: '#2f6fed', 'stroke-width': 4 }));
        const vP = angBetween(P, A, B);
        layer.append(s('path', { d: `M${A[0]},${A[1]} L${P[0]},${P[1]} L${B[0]},${B[1]}`, fill: 'none', stroke: COL.P, 'stroke-width': 3.5 }));
        const [p1, p2] = interior(angOf(A[0], A[1], P[0], P[1]), angOf(B[0], B[1], P[0], P[1]));
        layer.append(s('path', { d: M.arcPath(P[0], P[1], 30, p1, p2), fill: 'none', stroke: COL.P, 'stroke-width': 3 }));
        // 접선 반직선 중 원주각과 같은 쪽 선택
        const abA = angOf(B[0], B[1], A[0], A[1]);
        const cands = [ta, ta + 180].map((t) => ((t % 360) + 360) % 360);
        const diff = (t) => { const d = Math.abs(((t - abA + 540) % 360) - 180); return 180 - d; };
        const ray = cands.reduce((best, t) => (Math.abs(diff(t) - vP) < Math.abs(diff(best) - vP) ? t : best));
        const [q1, q2] = interior(abA, ray);
        layer.append(s('path', { d: `M${A[0]},${A[1]} L${A[0] + 40 * Math.cos(M.rad(q1))},${A[1] - 40 * Math.sin(M.rad(q1))} A40,40 0 0 0 ${A[0] + 40 * Math.cos(M.rad(q2))},${A[1] - 40 * Math.sin(M.rad(q2))} Z`, fill: 'rgba(122,79,240,.2)', stroke: '#7a4ff0', 'stroke-width': 2 }));
        const mid = M.rad(q1 + ((q2 - q1 + 360) % 360) / 2);
        layer.append(s('text', { x: A[0] + 66 * Math.cos(mid), y: A[1] - 66 * Math.sin(mid) + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#7a4ff0', text: diff(ray).toFixed(0) + '°' }));
        const Tp = [A[0] + 150 * Math.cos(M.rad(ray)), A[1] - 150 * Math.sin(M.rad(ray))];
        layer.append(s('text', { x: Tp[0], y: Tp[1] - 10, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#7a4ff0', text: 'T' }));
        const midP = M.rad(p1 + ((p2 - p1 + 360) % 360) / 2);
        layer.append(s('text', { x: P[0] + 52 * Math.cos(midP), y: P[1] - 52 * Math.sin(midP) + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: COL.P, text: vP.toFixed(0) + '°' }));
        label(layer, A, 'A', '#7a4ff0'); label(layer, B, 'B', '#2f6fed'); label(layer, P, 'P', COL.P);
        place(hs.A, A); place(hs.B, B); place(hs.P, P);
        M.clear(out).append(h('div', { class: 'muted' }, '접점 A, 현의 끝 B, 원 위의 점 P를 끌어 보세요.'),
          h('div', { class: 'big', html: `접선과 현이 이루는 각 <span style="color:#7a4ff0">∠BAT = <b>${diff(ray).toFixed(0)}°</b></span>` }),
          h('div', { class: 'big', html: `원주각 <span style="color:${COL.P}">∠APB = <b>${vP.toFixed(0)}°</b></span>` }),
          h('div', { class: 'tag g', style: { alignSelf: 'flex-start', fontSize: '1.1rem' } }, '두 각은 언제나 같아요'),
          M.info('보라색 부채꼴 안쪽에 있는 호 AB에 대한 원주각이 바로 ∠APB예요.'));
      }
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '580px' } }, svg), out));
      draw();
    },
  });

  /* 5. 보스 퀴즈 */
  const fig = ({ pts = {}, segs = [], center = true, texts = [], tangentAt = null }) => {
    const c = 150, rr = 105;
    const P = (d) => [c + rr * Math.cos(M.rad(d)), c - rr * Math.sin(M.rad(d))];
    let out = `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" font-family="Pretendard, sans-serif"><circle cx="${c}" cy="${c}" r="${rr}" fill="#f8faff" stroke="#172033" stroke-width="2.5"/>`;
    if (tangentAt != null) { const A = P(tangentAt), t = M.rad(tangentAt + 90), dx = Math.cos(t) * 140, dy = -Math.sin(t) * 140; out += `<line x1="${A[0] - dx}" y1="${A[1] - dy}" x2="${A[0] + dx}" y2="${A[1] + dy}" stroke="#7a4ff0" stroke-width="2.5"/>`; }
    segs.forEach(([a, b]) => { const p = a === 'O' ? [c, c] : P(pts[a]), q = b === 'O' ? [c, c] : P(pts[b]); out += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#2f6fed" stroke-width="2.5"/>`; });
    if (center) out += `<circle cx="${c}" cy="${c}" r="3.5" fill="#172033"/><text x="${c - 8}" y="${c + 20}" font-size="15" font-weight="800">O</text>`;
    Object.entries(pts).forEach(([k, d]) => { const p = P(d), q = [c + (rr + 18) * Math.cos(M.rad(d)), c - (rr + 18) * Math.sin(M.rad(d)) + 6]; out += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#172033"/><text x="${q[0]}" y="${q[1]}" text-anchor="middle" font-size="16" font-weight="800">${k}</text>`; });
    texts.forEach(([x, y, t, col = '#e5484d']) => { out += `<text x="${x}" y="${y}" text-anchor="middle" font-size="17" font-weight="800" fill="${col}">${t}</text>`; });
    return out + '</svg>';
  };
  M.reg('u6a5', {
    unit: U, sec: 4, page: 202, kind: 'quiz', title: 'Ⅵ단원 보스 퀴즈',
    mount(el) {
      el.append(M.quiz([
        { q: '반지름이 5 cm인 원의 중심에서 현 AB까지의 거리가 3 cm일 때, 현 AB의 길이는?', choices: ['4 cm', '6 cm', '8 cm', '10 cm'], a: 2, ex: '수선의 발 M에 대해 AM = √(5² − 3²) = 4, AB = 2AM = 8 cm'.replace(/²/g, '<sup>2</sup>') },
        { q: '원 밖의 점 P에서 그은 두 접선의 접점이 A, B이고 PA = 7 cm일 때, PB는?', choices: ['3.5 cm', '7 cm', '14 cm', '알 수 없다'], a: 1, ex: '원 밖의 한 점에서 그은 두 접선의 길이는 같아요.' },
        { q: '그림에서 ∠AOB = 110°일 때, ∠APB의 크기는?', fig: fig({ pts: { A: 215, B: 325, P: 100 }, segs: [['O', 'A'], ['O', 'B'], ['P', 'A'], ['P', 'B']], texts: [[150, 182, '110°', '#e8772e']] }), choices: ['45°', '55°', '110°', '220°'], a: 1, ex: '원주각 = 중심각 × ½' },
        { q: '그림에서 AB가 원의 지름일 때, ∠APB의 크기는?', fig: fig({ pts: { A: 180, B: 0, P: 120 }, segs: [['A', 'B'], ['P', 'A'], ['P', 'B']] }), choices: ['45°', '60°', '90°', '180°'], a: 2, ex: '반원에 대한 원주각은 90°' },
        { q: '그림에서 ∠APB = 35°일 때, ∠AQB의 크기는?', fig: fig({ pts: { A: 235, B: 305, P: 130, Q: 60 }, segs: [['P', 'A'], ['P', 'B'], ['Q', 'A'], ['Q', 'B']], center: false, texts: [[100, 95, '35°']] }), choices: ['35°', '55°', '70°', '145°'], a: 0, ex: '같은 호 AB에 대한 원주각은 모두 같아요.' },
        { q: '그림에서 직선 AT는 원의 접선이고 ∠BAT = 70°일 때, ∠APB는?', fig: fig({ pts: { A: 270, B: 50, P: 150 }, segs: [['A', 'B'], ['P', 'A'], ['P', 'B']], center: false, tangentAt: 270, texts: [[196, 246, '70°', '#7a4ff0'], [282, 262, 'T', '#7a4ff0']] }), choices: ['20°', '35°', '70°', '140°'], a: 2, ex: '접선과 현이 이루는 각 = 그 안쪽 호에 대한 원주각' },
        { q: '한 원에서 호 AB에 대한 중심각이 80°이면, 호 AB에 대한 원주각은?', choices: ['20°', '40°', '80°', '160°'], a: 1 },
        { q: '다음 중 옳지 않은 것은?', choices: ['접선은 접점을 지나는 반지름과 수직이다', '중심에서 현에 내린 수선은 현을 이등분한다', '한 호에 대한 원주각은 중심각의 2배이다', '지름에 대한 원주각은 90°이다'], a: 2, wide: true, ex: '원주각은 중심각의 ½배예요.' },
      ]));
    },
  });
})();
