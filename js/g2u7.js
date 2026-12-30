/* 중2 Ⅶ. 도형의 닮음과 피타고라스 정리 */
(function () {
  const { h, s, fr } = M, AR = M.art;
  const winAt = (svg, x, y, r = 120) => svg.isConnected && AR.win(svg, x, y, { r });
  const U = 'g2u7';
  const RED = '#d23f3a', BLUE = '#2a62d4', GREEN = '#11895c', PURPLE = '#7a4ff0', AMBER = '#d98a1f', INK = '#112135', SUB = '#587186', PAPER = '#fdfdfd';
  const nf = (v, d = 1) => M.num(v, d);
  const T = (p, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 19, 'font-weight': o.w || 800, fill: o.c || INK, stroke: o.halo === false ? null : (o.halo || PAPER), 'stroke-width': o.halo === false ? null : 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round', 'pointer-events': 'none', text: t }); p.append(e); return e; };
  const pts = (a) => a.map((q) => q[0].toFixed(2) + ',' + q[1].toFixed(2)).join(' ');
  const poly = (a, o) => s('polygon', Object.assign({ points: pts(a), 'stroke-linejoin': 'round' }, o));
  const line = (a, b, o) => s('line', Object.assign({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'stroke-linecap': 'round' }, o));
  const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ratio = (a, b) => { const g = M.gcd(a, b); return (a / g) + ' : ' + (b / g); };
  /* 숫자 뒤 조사: 읽는 소리의 받침으로 고른다 */
  const J = (n, a, b) => { const d = Math.abs(n) % 10; const bat = d === 0 ? true : [1, 3, 6, 7, 8].includes(d); return n + (bat ? a : b); };
  /* 부드러운 움직임 (탭이 가려져도 끝 모습은 꼭 그린다) */
  function mover() {
    let raf = 0, tm = 0;
    const stop = () => { cancelAnimationFrame(raf); clearTimeout(tm); };
    return { stop, run(ms, fn, done) {
      stop(); const t0 = performance.now(); let end = false;
      const fin = () => { if (end) return; end = true; stop(); fn(1); done && done(); };
      const f = (t) => { const k = Math.min(1, (t - t0) / ms); if (k >= 1) return fin(); fn(k * k * (3 - 2 * k)); raf = requestAnimationFrame(f); };
      raf = requestAnimationFrame(f); tm = setTimeout(fin, ms + 120);
    } };
  }
  /* 각 표시 (화면 좌표의 세 점, 꼭짓점 v) */
  function angMark(p, v, a, b, r, col, fill) {
    const u = (q) => { const d = dist(v, q) || 1; return [(q[0] - v[0]) / d, (q[1] - v[1]) / d]; };
    const m = u(a), n = u(b), cr = m[0] * n[1] - m[1] * n[0], dt = m[0] * n[0] + m[1] * n[1];
    if (Math.abs(dt) < 0.0015) { p.append(s('path', { d: 'M' + (v[0] + m[0] * r * .7) + ',' + (v[1] + m[1] * r * .7) + ' l' + n[0] * r * .7 + ',' + n[1] * r * .7 + ' l' + -m[0] * r * .7 + ',' + -m[1] * r * .7, fill: 'none', stroke: col, 'stroke-width': 3 })); return; }
    p.append(s('path', { d: 'M' + v[0] + ',' + v[1] + ' L' + (v[0] + m[0] * r) + ',' + (v[1] + m[1] * r) + ' A' + r + ',' + r + ' 0 0 ' + (cr > 0 ? 1 : 0) + ' ' + (v[0] + n[0] * r) + ',' + (v[1] + n[1] * r) + ' Z', fill: fill || col, 'fill-opacity': .22, stroke: col, 'stroke-width': 2.5 }));
  }
  const angOf = (v, a, b) => { const x = [a[0] - v[0], a[1] - v[1]], y = [b[0] - v[0], b[1] - v[1]]; return M.deg(Math.acos(Math.max(-1, Math.min(1, (x[0] * y[0] + x[1] * y[1]) / (Math.hypot(...x) * Math.hypot(...y)))))); };
  const jo = (n, a, b) => { const d = +String(n).slice(-1); return a === '으로' ? ([0, 3, 6].includes(d) ? a : b) : ([2, 4, 5, 9].includes(d) ? b : a); };
  let bgN = 0;
  /* 바탕: 색 번짐 위에 재질과 빛을 얹는다. mt = 재질(fill) */
  const BG = (svg, w, hh, c1, c2, mt) => { if (mt) { svg.append(s('rect', { x: 0, y: 0, width: w, height: hh, fill: mt }), s('rect', { x: 0, y: 0, width: w, height: hh, fill: 'url(#ja-vig)' })); return; } const id = 'g7bg' + (++bgN); svg.append(s('defs', null, s('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': c1 }), s('stop', { offset: 1, 'stop-color': c2 }))), s('rect', { x: 0, y: 0, width: w, height: hh, fill: 'url(#' + id + ')' })); };
  const pill = (kind, html) => h('div', { class: 'g7-pill ' + kind, html });
  const wrap = (svg) => h('div', { class: 'svgbox' }, svg);
  const two = (a, b) => h('div', { class: 'g7-two' }, a, b);

  M.addCss('g2u7', `
    .g7-two { display: grid; grid-template-columns: minmax(0, 1.9fr) minmax(280px, 1fr); gap: 16px; align-items: start; }
    .g7-two > div { min-width: 0; }
    .g7-side { display: grid; gap: 10px; }
    .g7-side .slider { margin: 0; }
    .g7-pill { border-radius: 14px; padding: 10px 14px; font-size: 1.1rem; font-weight: 700; line-height: 1.5; background: #eaf6fe; border: 2px solid #97ccfe; color: #233b5a; }
    .g7-pill.ok { background: #e2f5ea; border-color: #7fcaa4; color: #0b5f3f; }
    .g7-pill.no { background: #fdeae5; border-color: #eaa899; color: #8f2a1a; }
    .g7-t { width: 100%; border-collapse: separate; border-spacing: 0; background: #fff; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; font-size: 1.05rem; }
    .g7-t th, .g7-t td { padding: 6px 6px; text-align: center; border-bottom: 1px solid var(--line); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .g7-t tr:last-child td { border-bottom: 0; }
    .g7-t th { background: var(--soft); font-weight: 800; }
    .g7-t td b { font-size: 1.12em; }
    .g7-t td.hit { background: #e5f6ec; color: #0b7a50; font-weight: 800; }
    .g7-t td.off { background: #fdeae5; color: #a33420; font-weight: 800; }
    .g7-btns { display: flex; flex-wrap: wrap; gap: 8px; }
    .g7-big { font-size: 1.45rem; font-weight: 800; line-height: 1.45; }
    .g7-ask { font-size: 1.15rem; font-weight: 800; }
    .g7-ans { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
    .g7-ans button { padding: 14px 8px; border-radius: 16px; border: 2px solid #a4cce7; background: linear-gradient(#fdfeff, #d9effe); color: #112135; font-weight: 800; font-size: 1.15rem; cursor: pointer; box-shadow: 0 4px 0 #83bcf0, 0 9px 16px rgba(29, 64, 111, .16); }
    .g7-ans button:hover { transform: translateY(-1px); }
    .g7-ans button.right { background: linear-gradient(#dcf5e7, #aee0c6); border-color: #3aa877; box-shadow: 0 4px 0 #3aa877; }
    .g7-ans button.wrong { background: #fbdcd4; border-color: #dc8a78; box-shadow: 0 4px 0 #dc8a78; }
    .g7-stat { display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; font-weight: 700; font-size: 1.05rem; }
    .g7-stat b { font-size: 1.25em; color: #0e6aaa; }
    .g7-in { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 1.15rem; font-weight: 700; }
    .g7-in input { width: 5.4em; font-size: 1.3rem; font-weight: 800; text-align: center; padding: 8px; border-radius: 12px; border: 2px solid #78befe; background: #fff; color: #112135; }
    .g7-tabs { margin-bottom: 12px; }
    .g7-fig { max-width: 440px; margin: 0 auto; }
    @media (max-width: 900px) { .g7-two { grid-template-columns: minmax(0, 1fr); } .g7-ans { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 480px) { .g7-t { font-size: .92rem; } .g7-t th, .g7-t td { padding: 5px 3px; } .g7-ans button { font-size: 1rem; } }
  `);

  /* ================= 1. 사진 크기 조절 : 닮음과 닮음비 ================= */
  /* 6 cm × 4 cm 사진 한 장을 1 cm = 34 단위로 그린다 */
  function photoArt(id) {
    const g = s('g'), c = 34;
    g.append(s('defs', null,
      s('linearGradient', { id: id + 's', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#7cc4ee' }), s('stop', { offset: .75, 'stop-color': '#fbe6c0' })),
      s('linearGradient', { id: id + 'h', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#8fcb74' }), s('stop', { offset: 1, 'stop-color': '#4d8f45' })), s('clipPath', { id: id + 'c' }, s('rect', { x: 0, y: 0, width: 6 * c, height: 4 * c }))));
    g.setAttribute('clip-path', 'url(#' + id + 'c)');
    g.append(s('rect', { x: 0, y: 0, width: 6 * c, height: 4 * c, fill: 'url(#' + id + 's)' }));
    g.append(s('ellipse', { cx: 40, cy: 118, rx: 95, ry: 34, fill: '#79b765' }), s('ellipse', { cx: 180, cy: 122, rx: 90, ry: 30, fill: '#6bab5b' }));
    g.append(s('rect', { x: 0, y: 112, width: 6 * c, height: 24, fill: 'url(#' + id + 'h)' }));
    g.append(s('circle', { cx: 178, cy: 24, r: 13, fill: M.d3.ball('#ffc933'), 'data-d3': 1 }));
    g.append(s('rect', { x: 22, y: 84, width: 8, height: 34, fill: M.d3.cyl('#8a5a34') }), s('circle', { cx: 26, cy: 72, r: 20, fill: M.d3.ball('#4f9c4a'), 'data-d3': 1 }), s('circle', { cx: 17, cy: 82, r: 12, fill: M.d3.ball('#5cab55'), 'data-d3': 1 }));
    g.append(s('ellipse', { cx: 104, cy: 121, rx: 50, ry: 5, fill: '#234', opacity: .25 }));
    g.append(s('rect', { x: 61, y: 86, width: 82, height: 34, fill: M.d3.face('#f4e2bd') }), s('rect', { x: 129, y: 86, width: 14, height: 34, fill: '#000', opacity: .12 }));
    g.append(s('polygon', { points: '102,20.4 51,88.4 153,88.4', fill: M.d3.face('#d8644e') }), s('polygon', { points: '102,20.4 128,88.4 153,88.4', fill: '#000', opacity: .13 }));
    g.append(s('circle', { cx: 102, cy: 66, r: 8, fill: '#ffe9a8', stroke: '#9c4632', 'stroke-width': 2, 'data-d3': 1 }));
    g.append(s('rect', { x: 94, y: 98, width: 16, height: 22, fill: M.d3.face('#8f5a35') }), s('rect', { x: 68, y: 95, width: 15, height: 12, fill: '#bfe3f2', stroke: '#fff', 'stroke-width': 2 }), s('rect', { x: 119, y: 95, width: 15, height: 12, fill: '#bfe3f2', stroke: '#fff', 'stroke-width': 2 }));
    return g;
  }
  M.reg('g2u7a1', {
    unit: U, sec: 0, order: 1, page: 195, kind: 'op', title: '사진 크기 조절: 찌그러지지 않게 키우려면?',
    scene: { icon: '▣', tag: '학급 신문 편집실', html: '학급 신문에 넣을 사진이 너무 작아요. 가로 6 cm, 세로 4 cm인 사진의 <b>모서리를 끌어서</b> 크게 만들어 봐요. 어떤 때는 집이 홀쭉해지고, 어떤 때는 납작해져요.', q: '모양은 그대로 두고 크기만 바꾸려면 가로와 세로를 어떻게 늘여야 할까?' },
    concept: '<ul><li>한 도형을 <b>일정한 비율로 확대하거나 축소</b>한 도형이 다른 도형과 합동일 때, 두 도형은 서로 <b>닮음인 관계</b>에 있다고 하고, 이 두 도형을 <b>닮은 도형</b>이라고 해요.</li><li>삼각형 ABC와 삼각형 DEF가 닮은 도형이면 기호로 <b>△ABC ∽ △DEF</b>라 쓰고, 꼭짓점은 대응하는 차례대로 써요.</li><li>닮은 두 평면도형에서 <b>대응변의 길이의 비는 일정</b>하고, <b>대응각의 크기는 각각 같아요</b>. 이때 대응변의 길이의 비를 <b>닮음비</b>라고 해요.</li></ul>',
    notes: { ask: ['가로만 2배로 늘이면 지붕의 각은 어떻게 되나요?', '가로와 세로를 똑같이 2 cm씩 늘이면 닮은 사진이 될까요?', '찌그러지지 않은 사진들의 (가로) ÷ (세로)를 비교하면 어떤가요?'], err: ['가로와 세로를 같은 길이만큼 더하면 닮은 도형이 된다고 생각함', '닮음비를 뺄셈(길이의 차)으로 구함'], min: 12 },
    mount(el) {
      let w = 10, hh = 4.5, lock = false; const seen = new Set();
      const c = 34, X0 = 330, Y0 = 62;
      const svg = M.svg(800, 420), tbl = h('table', { class: 'g7-t' }), msg = h('div'), log = h('div', { class: 'g7-pill' });
      const uid = 'g7p' + Math.random().toString(36).slice(2, 6);
      const dyn = s('g'), hd = s('circle', { r: 15, class: 'handle', fill: '#fff', stroke: '#8a5a2a', 'stroke-width': 3 });
      const roof = (ox, oy, sx, sy) => [[3, .6], [1.5, 2.6], [4.5, 2.6]].map(([x, y]) => [ox + x * c * sx, oy + y * c * sy]);
      const frame = (g, x, y, ww, hhh) => g.append(s('rect', { x: x - 9, y: y - 9, width: ww + 18, height: hhh + 18, rx: 5, fill: '#fff', stroke: '#bfd9eb', filter: 'url(#jm-sh-lg)' }));
      M.d3.ensure();
      BG(svg, 800, 420, '', '', AR.mat.wood('#e9d5ac'));
      const kid = AR.PEOPLE.seoa({ h: 122, pose: 'think', face: 'think', look: .7 }), kg = s('g', { transform: 'translate(142,408)' }); kg.append(kid); svg.append(kg); let okWas = ''; svg.append(s('g'));
      const o0 = s('g'); frame(o0, 40, Y0, 6 * c, 4 * c); const pa = photoArt(uid + 'a'); pa.setAttribute('transform', 'translate(40,' + Y0 + ')'); o0.append(pa); svg.append(o0);
      T(svg, 142, Y0 - 24, '원본 사진', { halo: '#f8eed8' }); T(svg, 142, Y0 + 4 * c + 34, '가로 6 cm', { halo: '#f8eed8', c: BLUE }); T(svg, 142, Y0 + 4 * c + 60, '세로 4 cm', { halo: '#f8eed8', c: GREEN });
      const triMark = (g, p, names) => { g.append(poly(p, { fill: 'none', stroke: '#fff', 'stroke-width': 6, opacity: .85 }), poly(p, { fill: 'none', stroke: RED, 'stroke-width': 3 })); angMark(g, p[0], p[1], p[2], 18, RED); const o = [[0, -9], [-13, 6], [13, 6]]; p.forEach((q, i) => T(g, q[0] + o[i][0], q[1] + o[i][1], names[i], { sz: 20, c: RED })); };
      triMark(svg, roof(40, Y0, 1, 1), ['A', 'B', 'C']);
      const pb = photoArt(uid + 'b'); const fg = s('g'); svg.append(fg, pb, dyn, hd);
      const slW = M.slider({ label: '가로', min: 3, max: 12, step: .5, value: w, fmt: (v) => nf(v, 2) + ' cm', onInput: (v) => { w = v; if (lock) hh = v / 1.5; draw(); } });
      const slH = M.slider({ label: '세로', min: 2, max: 9, step: .5, value: hh, fmt: (v) => nf(v, 2) + ' cm', onInput: (v) => { hh = v; if (lock) { w = v * 1.5; if (w > 12) { w = 12; hh = 8; } } draw(); } });
      const lockB = M.btn('가로·세로 비율 묶기', () => { lock = !lock; if (lock) { hh = w / 1.5; } else { w = Math.round(w * 2) / 2; hh = Math.round(hh * 2) / 2; } draw(); }, 'sm');
      M.drag(svg, hd, (p) => { w = Math.max(3, Math.min(12, Math.round((p.x - X0) / c * 2) / 2)); hh = Math.max(2, Math.min(9, Math.round((p.y - Y0) / c * 2) / 2)); if (lock) hh = w / 1.5; draw(); });
      const paper = (a, b) => M.btn(a + ' × ' + b, () => { lock = false; w = a; hh = b; draw(); }, 'sm');
      function draw() {
        const sx = w / 6, sy = hh / 4, W = w * c, HH = hh * c, ok = Math.abs(sx - sy) < 1e-9;
        lockB.classList.toggle('primary', lock); lockB.innerHTML = lock ? '비율 묶는 중 (풀기)' : '가로·세로 비율 묶기';
        slW.input.value = w; slW.el.querySelector('.sv').textContent = nf(w, 2) + ' cm'; slH.input.value = hh; slH.el.querySelector('.sv').textContent = nf(hh, 2) + ' cm';
        M.clear(fg); frame(fg, X0, Y0, W, HH); pb.setAttribute('transform', 'translate(' + X0 + ',' + Y0 + ') scale(' + sx + ',' + sy + ')');
        M.clear(dyn); T(dyn, X0 + W / 2, Y0 - 24, '새로 만드는 사진', { halo: '#f8eed8' }); const p = roof(X0, Y0, sx, sy); triMark(dyn, p, ['D', 'E', 'F']);
        T(dyn, X0 + W / 2, Y0 + HH + 34, '가로 ' + nf(w, 2) + ' cm, 세로 ' + nf(hh, 2) + ' cm', { halo: '#f8eed8', c: ok ? GREEN : RED });
        hd.setAttribute('cx', X0 + W + 5); hd.setAttribute('cy', Y0 + HH + 5);
        const q = roof(0, 0, 1, 1), L = (a, i, j) => dist(a[i], a[j]) / c;
        const rows = [['가로', 6, w], ['세로', 4, hh], ['지붕 AB → DE', L(q, 0, 1), L(p, 0, 1)], ['지붕 BC → EF', L(q, 1, 2), L(p, 1, 2)]];
        M.clear(tbl).append(h('tr', null, h('th', null, '길이 (cm)'), h('th', null, '원본'), h('th', null, '새 사진'), h('th', null, '몇 배')));
        rows.forEach(([n, a, b]) => tbl.append(h('tr', null, h('td', null, n), h('td', null, nf(a)), h('td', null, nf(b, 2)), h('td', { class: ok ? 'hit' : 'off' }, nf(b / a, 2) + '배'))));
        const A1 = angOf(q[0], q[1], q[2]), A2 = angOf(p[0], p[1], p[2]);
        tbl.append(h('tr', null, h('td', null, '각 A → 각 D'), h('td', null, nf(A1) + '°'), h('td', null, nf(A2) + '°'), h('td', { class: ok ? 'hit' : 'off' }, ok ? '같아요' : '달라요')));
        M.clear(msg);
        if (ok) { const k = Math.round(w * 4); seen.add(ratio(24, k)); if (okWas !== 'k' + k) { okWas = 'k' + k; kid.pose('cheer').face('happy'); winAt(svg, X0 + W / 2, Y0 + HH / 2, 110); } msg.append(pill('ok', '모양이 그대로예요. 두 사진은 <b>닮은 도형</b>이고, 닮음비는 <b>' + ratio(24, k) + '</b>예요.')); }
        else if (okWas !== 'no') { okWas = 'no'; kid.pose('think').face('think'); }
        if (!ok) msg.append(pill('no', sx > sy ? '세로에 비해 가로가 길어서 <b>납작해졌어요</b>.' : '가로에 비해 세로가 길어서 <b>홀쭉해졌어요</b>.'));
        log.innerHTML = '찾은 닮은 사진 (원본 : 새 사진)<br><b>' + (seen.size ? [...seen].join(', &nbsp;') : '아직 없어요. 세 가지를 찾아봐요!') + '</b>';
      }
      el.append(two(h('div', null, wrap(svg), h('div', { class: 'ctrls' }, h('b', null, '인화지에 맞추기 (cm)'), paper(9, 6), paper(10, 8), paper(12, 8), paper(12, 9), lockB)), h('div', { class: 'g7-side' }, slW.el, slH.el, msg, tbl, log)));
      draw();
    },
  });

  /* ================= 2. 초콜릿 상자 : 넓이의 비와 부피의 비 ================= */
  function isoStack(g, ox, oy, n, z, o = {}) { /* 바닥 앞 꼭짓점이 (ox, oy)인 n×n×n 쌓기, 층 사이 틈 gap, 위에서부터가 아니라 아래층부터 lay층만 */
    const gap = o.gap || 0, lay = o.lay == null ? n : o.lay, cx = .866 * z, cy = .5 * z, col = o.color || '#9c5a2c';
    const P = (i, j, k) => [ox + (i - j) * cx, oy - (2 * n - i - j) * cy - k * z];
    g.append(M.d3.shadow(ox, oy - n * cy + 5, n * cx * 1.12 + 6, n * cy * 1.05 + 7, .32));
    for (let k = 0; k < lay; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (!gap && k < lay - 1 && i < n - 1 && j < n - 1) continue;
      const up = gap * k, q = (a, b, c) => { const p = P(a, b, c); return [p[0], p[1] - up]; };
      const st = { stroke: 'rgba(45,20,8,.55)', 'stroke-width': 1.2 };
      const topOn = o.top && k === lay - 1 && lay === n;
      if (gap || k === lay - 1) g.append(poly([q(i, j, k + 1), q(i + 1, j, k + 1), q(i + 1, j + 1, k + 1), q(i, j + 1, k + 1)], Object.assign({ fill: topOn ? '#f3c35e' : M.mixColor(col, '#f6c48c', .5) }, st)));
      if (i === n - 1) g.append(poly([q(i + 1, j, k + 1), q(i + 1, j + 1, k + 1), q(i + 1, j + 1, k), q(i + 1, j, k)], Object.assign({ fill: M.d3.face(M.mixColor(col, '#4a1c06', .45)) }, st)));
      if (j === n - 1) g.append(poly([q(i, j + 1, k + 1), q(i + 1, j + 1, k + 1), q(i + 1, j + 1, k), q(i, j + 1, k)], Object.assign({ fill: M.d3.face(col) }, st)));
      if (gap || k === lay - 1) { const a = q(i + .22, j + .2, k + 1), b = q(i + .6, j + .2, k + 1); g.append(line(a, b, { stroke: '#fff', 'stroke-width': 2.4, opacity: .5 })); }
    }
  }
  M.reg('g2u7a2', {
    unit: U, sec: 0, order: 2, page: 199, kind: 'op', title: '초콜릿 상자: 길이를 2배로 하면 몇 개가 들어갈까?',
    scene: { icon: '◇', tag: '초콜릿 가게 포장대', html: '정육면체 초콜릿을 빈틈없이 쌓아 정육면체 상자를 만들어요. 한 줄에 1개인 상자와 한 줄에 2개인 상자, 가격을 정하려면 <b>몇 개가 들어가는지</b> 알아야 해요.', q: '한 모서리의 길이가 2배인 상자는 초콜릿도 2배일까?' },
    concept: '<ul><li>닮은 두 입체도형에서 대응하는 모서리의 길이의 비를 <b>닮음비</b>라 하고, 대응하는 면은 서로 닮은 도형이에요.</li><li>닮음비가 <b>m : n</b>인 두 평면도형의 <b>넓이의 비는 m² : n²</b>이에요. 가로도, 세로도 같은 비율로 커지기 때문이에요.</li><li>닮음비가 <b>m : n</b>인 두 입체도형의 <b>부피의 비는 m³ : n³</b>이에요. 가로, 세로, 높이가 모두 같은 비율로 커지기 때문이에요.</li></ul>',
    notes: { ask: ['한 층에는 몇 개가 있고, 층은 몇 개인가요?', '윗면의 칸 수는 닮음비와 어떤 관계인가요?', '지름이 2배인 피자는 같은 두께일 때 양이 몇 배일까요?'], err: ['닮음비, 넓이의 비, 부피의 비를 모두 같다고 생각함', '1 : 2의 부피의 비를 1 : 6(2 × 3)으로 계산함'], min: 12 },
    mount(el) {
      let m = 1, n = 2, open = false, gap = 0; const mv = mover(), log = [];
      const svg = M.svg(800, 440), side = h('div', { class: 'g7-side' }), ask = h('div', { class: 'g7-side' }), tb = h('table', { class: 'g7-t' });
      const kid = AR.PEOPLE.minjun({ h: 150, pose: 'think', face: 'think', look: -.7, shadow: false }), kg = s('g', { transform: 'translate(748,392)' }); kg.append(kid);
      svg.append(AR.scene('room', { w: 800, h: 440, ground: 330, window: false, wall: '#e2f0fa' }), kg, M.d3.shadow(400, 440, 420, 20, .2), s('rect', { x: 0, y: 352, width: 800, height: 88, fill: AR.mat.wood('#cfa06a') }), s('rect', { x: 0, y: 352, width: 800, height: 88, fill: 'url(#ja-vig)' }), s('rect', { x: 0, y: 350, width: 800, height: 5, fill: '#fff', opacity: .5 }));
      const g = s('g'); svg.append(g);
      const Z = 38;
      function draw(layN) {
        M.clear(g);
        [[m, 205, '작은 상자', BLUE], [n, 555, '큰 상자', RED]].forEach(([k, x, nm, col]) => {
          isoStack(g, x, 388, k, Z, { gap, top: open, lay: layN == null ? k : Math.max(1, Math.min(k, Math.ceil(layN * k))) });
          T(g, x, 424, nm + ' · 한 모서리에 ' + k + '개', { halo: '#e8c795', sz: 20, c: '#122a49' });
          const topY = 388 - k * Z * 2 - gap * (k - 1);
          if (open && layN == null) T(g, x, Math.max(28, topY - 16), '윗면 ' + k * k + '칸, 모두 ' + k * k * k + '개', { sz: 21, c: col, halo: '#ddf1fe' });
        });
      }
      function drawAsk() {
        M.clear(ask); const d = M.gcd(m, n), a = m / d, b = n / d;
        if (!open) {
          ask.append(h('div', { class: 'g7-ask' }, '닮음비가 ' + a + ' : ' + b + '일 때, 들어가는 초콜릿 개수의 비는?'),
            h('div', { class: 'g7-btns' }, M.shuffle([1, 2, 3]).map((e) => M.btn(Math.pow(a, e) + ' : ' + Math.pow(b, e), () => reveal(e), ''))));
        } else {
          ask.append(pill('ok', '윗면의 넓이의 비 <b>' + a * a + ' : ' + b * b + '</b> (' + a + '² : ' + b + '²)<br>개수, 즉 부피의 비 <b>' + a * a * a + ' : ' + b * b * b + '</b> (' + a + '³ : ' + b + '³)'),
            h('div', { class: 'g7-btns' }, M.btn(gap ? '층 합치기' : '층을 띄워서 세기', () => { const g0 = gap, g1 = gap ? 0 : Math.min(26, 60 / Math.max(1, n - 1) + 4); mv.run(500, (t) => { gap = lerp(g0, g1, t); draw(); }, () => { gap = g1; draw(); drawAsk(); }); }, 'primary')));
        }
      }
      function reveal(e) {
        const ok = e === 3; M.cheer(ok ? '예상이 맞았어요!' : '직접 쌓아서 세어 봐요', ok ? 'good' : 'info');
        const d = M.gcd(m, n), a = m / d, b = n / d; open = true;
        if (!log.some((x) => x[0] === a && x[1] === b)) log.push([a, b]);
        mv.run(1100, (t) => draw(t), () => { draw(); drawAsk(); drawLog(); kid.pose(ok ? 'cheer' : 'point').face(ok ? 'happy' : 'wow'); if (ok) winAt(svg, 555, 388 - n * Z, 60 + n * 40); });
      }
      function drawLog() {
        M.clear(tb).append(h('tr', null, h('th', null, '닮음비'), h('th', null, '넓이의 비'), h('th', null, '부피의 비')));
        if (!log.length) tb.append(h('tr', null, h('td', { colspan: 3 }, '예상한 답을 누르면 기록돼요.')));
        log.forEach(([a, b]) => tb.append(h('tr', null, h('td', null, a + ' : ' + b), h('td', null, a * a + ' : ' + b * b), h('td', { class: 'hit' }, a ** 3 + ' : ' + b ** 3))));
      }
      const reset = () => { mv.stop(); kid.pose('think').face('think'); open = false; gap = 0; draw(); drawAsk(); };
      const slM = M.slider({ label: '작은 상자 한 모서리', min: 1, max: 3, value: m, fmt: (v) => v + '개', onInput: (v) => { m = v; if (n <= m) { n = m + 1; slN.set(n); } reset(); } });
      const slN = M.slider({ label: '큰 상자 한 모서리', min: 2, max: 4, value: n, fmt: (v) => v + '개', onInput: (v) => { n = v; if (n <= m) { m = n - 1; slM.set(m); } reset(); } });
      side.append(slM.el, slN.el, ask, tb);
      el.append(two(wrap(svg), side), M.info('닮음비를 1 : 2, 1 : 3, 2 : 3으로 바꾸면서 표를 채워요. 세 줄이 모이면 닮음비만 보고 부피의 비를 말할 수 있을 거예요.'));
      draw(); drawAsk(); drawLog();
      return () => mv.stop();
    },
  });

  /* ================= 3. 닮은 삼각형 감별 ================= */
  const triSSS = (c, a, b) => { const x = (c * c + b * b - a * a) / (2 * c); return [[0, 0], [c, 0], [x, Math.sqrt(Math.max(0, b * b - x * x))]]; }; /* AB = c, BC = a, CA = b */
  const triSAS = (c, b, A) => [[0, 0], [c, 0], [b * Math.cos(M.rad(A)), b * Math.sin(M.rad(A))]];
  const triAA = (A, B, c) => { const C = 180 - A - B, b = c * Math.sin(M.rad(B)) / Math.sin(M.rad(C)); return triSAS(c, b, A); };
  const LOOK = {
    SSS: '세 쌍의 대응변의 길이의 비가 같을 때 (SSS 닮음)', SAS: '두 쌍의 대응변의 길이의 비가 같고, 그 끼인각의 크기가 같을 때 (SAS 닮음)', AA: '두 쌍의 대응각의 크기가 각각 같을 때 (AA 닮음)', NO: '닮음이라고 할 수 없어요',
  };
  const CASES3 = [
    () => { const [c, a, b] = M.pick([[4, 5, 6], [6, 5, 3], [4, 6, 7], [5, 8, 6]]), k = M.pick([2, 3]); return { t: triSSS(c, a, b), u: triSSS(c * k, a * k, b * k), s1: [c, a, b], s2: [c * k, a * k, b * k], key: 'SSS', why: c + ' : ' + c * k + ' = ' + a + ' : ' + a * k + ' = ' + b + ' : ' + b * k + ' = 1 : ' + k + jo(k, '이에요', '예요') + '. 세 쌍의 대응변의 길이의 비가 모두 같아요.' }; },
    () => { const [c, a, b] = M.pick([[4, 5, 6], [6, 5, 4], [4, 6, 7]]); const a2 = a * 2 + 2; return { t: triSSS(c, a, b), u: triSSS(c * 2, a2, b * 2), s1: [c, a, b], s2: [c * 2, a2, b * 2], key: 'NO', why: '두 쌍은 1 : 2이지만 ' + a + ' : ' + a2 + jo(a2, '은', '는') + ' 1 : 2가 아니에요. 변마다 늘어난 비율이 달라요.' }; },
    () => { const [c, b, A] = M.pick([[6, 4, 50], [8, 6, 40], [5, 7, 60], [6, 8, 70]]), k = M.pick([1.5, 2]); const f = (v) => nf(v * k); return { t: triSAS(c, b, A), u: triSAS(c * k, b * k, A), s1: [c, 0, b], s2: [f(c), 0, f(b)], a1: [A, 0, 0], a2: [A, 0, 0], key: 'SAS', why: c + ' : ' + f(c) + ' = ' + b + ' : ' + f(b) + '이고, 두 변의 끼인각이 ' + A + '°로 같아요.' }; },
    () => { const [c, b, B] = M.pick([[8, 6, 40], [10, 7, 40], [9, 7, 45]]); const q = Math.sqrt(b * b - (c * Math.sin(M.rad(B))) ** 2), p = c * Math.cos(M.rad(B)); const mk = (k, a) => { const t = triSAS(c * k, a * k, B); return [t[1], t[0], t[2]]; }; return { t: mk(1, p + q), u: mk(2, p - q), s1: [c, 0, b], s2: [c * 2, 0, b * 2], a1: [0, B, 0], a2: [0, B, 0], key: 'NO', why: '두 쌍의 변의 길이의 비는 1 : 2로 같지만, ' + B + '°는 두 변의 <b>끼인각</b>이 아니에요. 그래서 모양이 다른 삼각형이 생길 수 있어요.' }; },
    () => { const [c, b, A] = M.pick([[6, 5, 50], [7, 6, 45], [8, 5, 60]]); return { t: triSAS(c, b, A), u: triSAS(c * 2, b * 2, A + 25), s1: [c, 0, b], s2: [c * 2, 0, b * 2], a1: [A, 0, 0], a2: [A + 25, 0, 0], key: 'NO', why: '두 쌍의 변의 길이의 비는 같지만 끼인각이 ' + A + '°와 ' + (A + 25) + '°로 달라요.' }; },
    () => { const [A, B] = M.pick([[50, 60], [40, 75], [35, 80], [55, 65]]); return { t: triAA(A, B, 6), u: triAA(A, B, 9), a1: [A, B, 0], a2: [A, B, 0], key: 'AA', why: '두 쌍의 대응각이 ' + A + '°와 ' + B + '°로 각각 같아요. 변의 길이를 몰라도 모양이 정해져요.' }; },
    () => { const [A, B] = M.pick([[50, 60], [40, 75], [35, 85], [45, 65]]), C = 180 - A - B; return { t: triAA(A, B, 6), u: triAA(A, B, 9), a1: [A, B, 0], a2: [A, 0, C], key: 'AA', why: '왼쪽 삼각형의 나머지 한 각은 180° − ' + A + '° − ' + B + '° = ' + C + '°예요. 그래서 ' + A + '°와 ' + C + '°, 두 쌍의 각이 같아요.' }; },
    () => { const [A, B, D] = M.pick([[50, 60, 80], [40, 70, 85], [60, 45, 85]]); const C1 = 180 - A - B, C2 = 180 - A - D; return { t: triAA(A, B, 6), u: triAA(A, D, 8), a1: [A, B, 0], a2: [A, D, 0], key: 'NO', why: '왼쪽의 세 각은 ' + A + '°, ' + B + '°, ' + C1 + '°이고, 오른쪽의 세 각은 ' + A + '°, ' + D + '°, ' + C2 + '°예요. 같은 각이 한 쌍뿐이에요.' }; },
  ];
  /* 회전하고 뒤집어서 상자 안에 맞추기 */
  function place(tri, rot, flip, cx, cy, box) {
    let p = tri.map(([x, y]) => { if (flip) x = -x; const a = M.rad(rot); return [x * Math.cos(a) - y * Math.sin(a), -(x * Math.sin(a) + y * Math.cos(a))]; });
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs), hh = Math.max(...ys) - Math.min(...ys), k = Math.min(box / w, box * .78 / hh);
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    return p.map((q) => [cx + (q[0] - mx) * k, cy + (q[1] - my) * k]);
  }
  function plate(g, p, col) {
    const c = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
    g.append(poly(p.map((q) => [q[0] + 3, q[1] + 9]), { fill: '#0d1e35', opacity: .22, filter: 'url(#jm-blur)' }), poly(p.map((q) => [q[0], q[1] + 6]), { fill: M.mixColor(col, '#000000', .35), stroke: M.mixColor(col, '#000000', .35), 'stroke-width': 3 }), poly(p, { fill: col === '#3b78d8' ? AR.mat.paper(M.mixColor(col, '#ffffff', .6)) : M.d3.face(M.mixColor(col, '#ffffff', .55)), stroke: col, 'stroke-width': 3.6 }), poly(p.map((q) => [c[0] + (q[0] - c[0]) * .93, c[1] + (q[1] - c[1]) * .93]), { fill: col === '#3b78d8' ? 'url(#ja-vig)' : AR.mat.glass('#ffffff'), opacity: .55 }));
    return c;
  }
  function triLabels(g, p, S, A) {
    const c = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
    [[0, 1], [1, 2], [2, 0]].forEach(([i, j], k) => { if (!S || !S[k]) return; const m = mid(p[i], p[j]); let nx = -(p[j][1] - p[i][1]), ny = p[j][0] - p[i][0]; const L = Math.hypot(nx, ny); nx /= L; ny /= L; if ((m[0] - c[0]) * nx + (m[1] - c[1]) * ny < 0) { nx = -nx; ny = -ny; } T(g, m[0] + nx * 42, m[1] + ny * 25 + 8, S[k] + ' cm', { sz: 20 }); });
    p.forEach((q, i) => { if (!A || !A[i]) return; const o = [p[(i + 1) % 3], p[(i + 2) % 3]]; angMark(g, q, o[0], o[1], 26, RED); const u = o.map((r) => { const d = dist(q, r); return [(r[0] - q[0]) / d, (r[1] - q[1]) / d]; }); let bx = u[0][0] + u[1][0], by = u[0][1] + u[1][1]; const L = Math.hypot(bx, by); const R = 52; T(g, q[0] + bx / L * R, q[1] + by / L * R + 7, A[i] + '°', { sz: 19, c: '#a32018' }); });
  }
  M.reg('g2u7a3', {
    unit: U, sec: 1, order: 1, page: 204, kind: 'game', title: '닮은꼴 감별소: 돌려놓아도 찾을 수 있을까?',
    scene: { icon: '△', tag: '스테인드글라스 공방', html: '공방에 유리 조각 주문이 들어왔어요. 작은 견본과 큰 유리 조각이 <b>닮은 도형</b>이어야 하는데, 조각이 돌아가 있거나 뒤집혀 있어요. 게다가 잰 값은 몇 개뿐이에요.', q: '변과 각을 다 재지 않아도 닮음인지 알 수 있을까?' },
    concept: '<p>다음 각 경우에 두 삼각형은 서로 닮음이에요.</p><ul><li>세 쌍의 대응변의 길이의 비가 같을 때 <b>(SSS 닮음)</b></li><li>두 쌍의 대응변의 길이의 비가 같고, 그 <b>끼인각</b>의 크기가 같을 때 <b>(SAS 닮음)</b></li><li>두 쌍의 대응각의 크기가 각각 같을 때 <b>(AA 닮음)</b></li></ul><p>AA 닮음은 각만으로 알 수 있지만, 닮음비를 알려면 대응변의 길이를 한 쌍 이상 재야 해요.</p>',
    notes: { ask: ['가장 짧은 변끼리, 가장 긴 변끼리 먼저 짝을 지어 볼까요?', '각이 두 개 주어지면 나머지 한 각은 어떻게 알 수 있나요?', '주어진 각이 두 변 사이에 있나요?'], err: ['끼인각이 아닌데도 SAS 닮음이라고 판단함', '놓인 방향이 다르면 닮음이 아니라고 생각함'], min: 15 },
    mount(el) {
      const mv = mover(); let deck = [], i = 0, ok = 0, cur = null, first = true, done = false;
      const svg = M.svg(860, 350), stat = h('div', { class: 'g7-stat' }), fb = h('div'), ans = h('div', { class: 'g7-ans' });
      const KEYS = [['SSS', 'SSS 닮음'], ['SAS', 'SAS 닮음'], ['AA', 'AA 닮음'], ['NO', '닮음이라고<br>할 수 없어요']];
      const nextB = M.btn('다음 조각 ▶', () => { i++; round(); }, 'primary');
      const start = () => { deck = M.shuffle(CASES3).map((f) => f()); i = 0; ok = 0; round(); };
      const g = s('g'), gh = s('g');
      svg.append(AR.desk('craft', { w: 860, h: 350, pad: 14, k: .62, kit: ['', 'scissors', 'scraps', 'pencil'], op: .5 })); svg.append(s('g'), s('line', { x1: 380, y1: 24, x2: 380, y2: 326, stroke: '#c9a970', 'stroke-width': 2, 'stroke-dasharray': '6 8' }), g, gh);
      function round() {
        mv.stop(); M.clear(g); M.clear(gh); M.clear(fb); M.clear(ans); first = true; done = false;
        svg.querySelector('line').style.display = i >= deck.length ? 'none' : ''; if (i >= deck.length) { stat.innerHTML = '감별 끝!'; T(g, 430, 160, '조각 ' + deck.length + '쌍 중 ' + ok + '쌍을 한 번에 맞혔어요', { sz: 30, halo: '#fbf3e0' }); T(g, 430, 205, '다시 하면 다른 조각이 나와요', { sz: 20, c: SUB, halo: '#fbf3e0' }); fb.append(M.btn('새 조각으로 다시', start, 'primary')); return; }
        const c = deck[i]; const r1 = M.pick([0, 8, -10, 180]), r2 = M.pick([20, 95, 160, 200, -35, -90]), fl = Math.random() < .4;
        cur = { c, p: place(c.t, r1, false, 196, 178, 210), q: place(c.u, r2, fl, 610, 176, 290) };
        T(g, 60, 36, '견본', { halo: '#fbf3e0', c: BLUE }); T(g, 440, 36, '유리 조각', { halo: '#fbf3e0', c: AMBER, a: 'middle' });
        plate(g, cur.p, '#3b78d8'); triLabels(g, cur.p, c.s1, c.a1); plate(g, cur.q, '#d98a1f'); triLabels(g, cur.q, c.s2, c.a2);
        drawStat();
        KEYS.forEach(([k, t]) => ans.append(h('button', { html: t, onclick: (e) => choose(k, e.currentTarget) })));
      }
      const drawStat = () => { stat.innerHTML = '<span>' + (i + 1) + ' / ' + deck.length + '번째 조각</span><span>한 번에 맞힌 조각 <b>' + ok + '</b></span><span class="muted">그림이 아니라 적힌 수로 판단해요</span>'; };
      function choose(k, b) {
        if (done) return; const c = cur.c;
        if (k !== c.key) { first = false; b.classList.add('wrong'); M.cheer('다시 살펴봐요', 'bad'); M.shake(b); return; }
        done = true; b.classList.add('right'); if (first) ok++; M.cheer('정답!'); drawStat();
        M.clear(fb).append(pill(k === 'NO' ? '' : 'ok', '<b>' + LOOK[k] + '</b><br>' + c.why), h('div', { class: 'ctrls' }, M.btn('견본을 확대해 겹쳐 보기', overlay, ''), nextB));
        overlay();
      }
      function overlay() { /* AB를 AB에 맞추는 닮음변환으로 견본을 옮긴다 */
        const p = cur.p, q = cur.q, v = [p[1][0] - p[0][0], p[1][1] - p[0][1]], L = Math.hypot(...v), e = [v[0] / L, v[1] / L], d = [p[2][0] - p[0][0], p[2][1] - p[0][1]];
        const x = d[0] * e[0] + d[1] * e[1], y = d[0] * -e[1] + d[1] * e[0], v2 = [q[1][0] - q[0][0], q[1][1] - q[0][1]], L2 = Math.hypot(...v2), e2 = [v2[0] / L2, v2[1] / L2], K = L2 / L;
        const d2 = [q[2][0] - q[0][0], q[2][1] - q[0][1]], side = Math.sign(d2[0] * -e2[1] + d2[1] * e2[0]) || 1, y2 = Math.abs(y) * side;
        const end = [q[0], q[1], [q[0][0] + (x * e2[0] - y2 * e2[1]) * K, q[0][1] + (x * e2[1] + y2 * e2[0]) * K]];
        mv.run(1100, (t) => { M.clear(gh).append(poly(p.map((a, n) => mid(a, end[n], t)), { fill: '#3b78d8', 'fill-opacity': .32, stroke: '#1c4fae', 'stroke-width': 3.5, 'stroke-dasharray': '9 6' })); }, () => { if (cur.c.key !== 'NO') winAt(svg, (q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3, 150); });
      }
      el.append(stat, h('div', { style: { height: '10px' } }), wrap(svg), h('div', { style: { height: '12px' } }), ans, h('div', { style: { height: '12px' } }), fb);
      start();
      return () => mv.stop();
    },
  });

  /* ================= 4. 그림자로 건물 높이 재기 ================= */
  M.reg('g2u7a4', {
    unit: U, sec: 1, order: 2, page: 206, kind: 'op', title: '막대 하나로 학교 건물 높이 재기',
    scene: { icon: '☀', tag: '맑은 날 운동장', html: '줄자로는 닿지 않는 학교 건물의 높이를 재려고 해요. 가진 것은 <b>1.5 m 막대</b>와 줄자뿐이지만, 운동장에는 막대의 그림자와 건물의 그림자가 함께 있어요.', q: '해가 움직여 그림자 길이가 달라져도 변하지 않는 것은 무엇일까?' },
    concept: '<p>같은 시각에는 햇빛이 지면과 이루는 각이 같아요. 막대와 건물은 지면에 수직이므로 두 직각삼각형은 두 쌍의 각이 각각 같아서 <b>AA 닮음</b>이에요.</p><p class="eq">(막대의 높이) : (건물의 높이) = (막대의 그림자) : (건물의 그림자)</p><p>그림자의 길이는 시각에 따라 달라져도 <b>두 그림자의 길이의 비</b>는 달라지지 않아요.</p>',
    notes: { ask: ['두 삼각형에서 크기가 같은 각 두 쌍은 어디인가요?', '막대의 그림자와 건물의 그림자를 왜 같은 시각에 재야 하나요?', '흐린 날에는 어떤 방법을 쓸 수 있을까요?'], err: ['막대의 높이와 막대의 그림자를 건물의 그림자와 높이에 거꾸로 짝지음', '두 그림자를 다른 시각에 재어도 된다고 생각함'], min: 15 },
    mount(el) {
      let k = M.pick([6, 8, 10, 12]), i = 3, show = false, shine = false; let log = [];
      const SH = [0.9, 1.2, 1.5, 1.8, 2.1, 2.4], c = 17, G = 410, B = 270;
      const svg = M.svg(860, 500), tb = h('table', { class: 'g7-t' }), fb = h('div'), inp = h('input', { inputmode: 'decimal', 'aria-label': '건물의 높이' });
      const uid = 'g7sky';
      svg.append(s('defs', null, s('linearGradient', { id: uid, x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#79bfec' }), s('stop', { offset: 1, 'stop-color': '#e9f5fb' })), s('linearGradient', { id: uid + 'g', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#dcc08a' }), s('stop', { offset: 1, 'stop-color': '#c2a066' }))));
      svg.append((() => { const sc = AR.scene('school', { w: 860, h: 500, ground: G - 14, seed: 11, trees: 3, clouds: 2 }); const sn = sc.querySelector('[fill="url(#ja-sun)"]'); sn && sn.remove(); return sc; })(), s('rect', { x: 0, y: G, width: 860, height: 90, fill: AR.mat.soil() }), s('rect', { x: 0, y: G, width: 860, height: 90, fill: 'url(#' + uid + 'g)', opacity: .62 }), (() => { const q = s('g', { transform: 'translate(778,' + (G + 53) + ')' }); q.append(AR.PEOPLE.doyun({ h: 27, look: .7 })); return q; })());
      const g = s('g'); svg.append(g);
      function building(H) {
        const w = 120, x = B - w, y = G - H * c, dp = 34, col = '#d8a072';
        g.append(M.d3.box(x, y, w, H * c, 0, col), s('rect', { x, y, width: w, height: H * c, fill: AR.mat.brick('#d79a70'), opacity: .75 }), s('rect', { x, y, width: w, height: H * c, fill: 'url(#ja-vig)' })); if (show) g.append(AR.flag(x + 24, y - 4, .62));
        g.append(s('path', { d: 'M' + x + ',' + y + ' l' + -dp + ',' + 18 + ' V' + G + ' h' + dp + ' Z', fill: M.mixColor(col, '#ffffff', .25) }));
        const n = Math.max(3, Math.round(H / 3)), fh = H * c / n;
        for (let r = 0; r < n; r++) for (let q = 0; q < 3; q++) { if (r === n - 1 && q === 1) { g.append(s('rect', { x: x + 44, y: G - fh * .72, width: 32, height: fh * .72, fill: M.d3.face('#6d4a33') })); continue; } g.append(s('rect', { x: x + 12 + q * 36, y: y + r * fh + fh * .24, width: 24, height: fh * .46, fill: show ? M.d3.face('#ffe08a') : AR.mat.glass('#6db4dd'), stroke: '#fff', 'stroke-width': 2 })); }
        g.append(s('rect', { x: x - 3, y: y - 6, width: w + 6, height: 8, fill: M.d3.face('#8c5a3c') }));
      }
      const mkTri = (x, y, a, b, col) => { g.append(poly([[x, y], [x + a, y], [x, y - b]], { fill: col, 'fill-opacity': shine ? .26 : .1, stroke: col, 'stroke-width': shine ? 4 : 2.5 })); if (shine) { angMark(g, [x, y], [x + a, y], [x, y - b], 18, col); angMark(g, [x + a, y], [x, y], [x, y - b], 30, col); } };
      function draw() {
        const sh = SH[i], H = 1.5 * k, S = sh * k, e = [B + S * c, G + 0];
        M.clear(g);
        const dx = 50, sl = H / S, sun = [B - 150, Math.max(40, G - H * c - 150 * sl)]; const sy = G - H * c - 150 * sl;
        const sp = sy >= 36 ? [B - 150, sy] : [B - (G - H * c - 36) / sl, 36];
        g.append(s('circle', { cx: sp[0], cy: sp[1], r: 58, fill: '#fff3b0', opacity: .5, filter: 'url(#jm-blur)', 'data-d3': 1 }), s('circle', { cx: sp[0], cy: sp[1], r: 30, fill: M.d3.ball('#ffc21f'), 'data-d3': 1 }));
        g.append(poly([[B, G], [e[0], G], [e[0] - 26, G + 22], [B - 60, G + 22], [B - 120, G]], { fill: '#1b2e48', opacity: .42 }));
        building(H);
        g.append(line(sp, e, { stroke: '#f2a51a', 'stroke-width': 4, 'stroke-dasharray': '11 8' }));
        mkTri(B, G, S * c, H * c, RED);
        T(g, B + S * c / 2, G + 48, '건물의 그림자 ' + nf(S) + ' m', { c: '#8f1d18', halo: '#efdcb4', sz: 20 });
        T(g, B + 14, G - H * c / 2 - 6, show ? nf(H) + ' m' : '? m', { a: 'start', sz: 26, c: '#8f1d18' });
        /* 막대 (실제 위치, 작게) */
        g.append(s('rect', { x: 797, y: G + 52 - 25.5, width: 5, height: 25.5, fill: M.d3.cyl('#2f6fed') }), line([800, G + 52], [800 + sh * c, G + 52], { stroke: '#1b2e48', 'stroke-width': 5, opacity: .5 }));
        /* 막대 확대 그림 */
        const px = 540, py = 16, pw = 308, ph = 218;
        g.append(line([790, py + ph], [800, G + 22], { stroke: '#8a6a3a', 'stroke-width': 2, 'stroke-dasharray': '4 6' }), s('rect', { x: px, y: py, width: pw, height: ph, rx: 18, fill: PAPER, stroke: '#c79f5c', 'stroke-width': 4, filter: 'url(#jm-sh-lg)' }), s('rect', { x: px + 4, y: py + ph - 62, width: pw - 8, height: 58, rx: 14, fill: '#e3ca96' }));
        T(g, px + pw / 2, py + 30, '막대 확대', { sz: 21, c: SUB });
        const zx = px + 90, zy = py + ph - 56, z = 76; g.append(M.d3.shadow(zx, zy + 3, 15, 5, .4), s('polygon', { points: pts([[zx, zy], [zx + sh * z, zy], [zx + sh * z - 8, zy + 8], [zx - 6, zy + 8]]), fill: '#1b2e48', opacity: .42 }), s('rect', { x: zx - 9, y: zy - 1.5 * z, width: 9, height: 1.5 * z, rx: 2, fill: M.d3.cyl('#2f6fed') }));
        mkTri(zx, zy, sh * z, 1.5 * z, BLUE);
        T(g, zx - 15, zy - 1.5 * z / 2 + 4, '1.5 m', { a: 'end', sz: 21, c: '#1a48a5' }); T(g, zx + sh * z / 2, zy + 36, '그림자 ' + nf(sh) + ' m', { sz: 21, c: '#1a48a5', halo: '#e3ca96' });
        M.clear(tb).append(h('tr', null, h('th', null, '막대 그림자'), h('th', null, '건물 그림자'), h('th', null, '몇 배')));
        if (!log.length) tb.append(h('tr', null, h('td', { colspan: 3 }, '해를 옮기며 두 번 넘게 기록해요.')));
        log.forEach(([a, b]) => tb.append(h('tr', null, h('td', null, nf(a) + ' m'), h('td', null, nf(b) + ' m'), h('td', { class: 'hit' }, nf(b / a) + '배'))));
      }
      const sl = M.slider({ label: '해의 높이 (높음 ↔ 낮음)', min: 0, max: 5, value: i, fmt: (v) => ['아주 높음', '높음', '조금 높음', '중간', '조금 낮음', '낮음'][v], onInput: (v) => { i = v; draw(); } });
      const chk = () => { const v = parseFloat(String(inp.value).replace(',', '.')); if (!isFinite(v)) return M.cheer('높이를 숫자로 적어 주세요', 'bad'); const H = 1.5 * k; M.clear(fb);
        if (Math.abs(v - H) < .01) { show = true; M.cheer('높이를 구했어요!'); fb.append(pill('ok', '1.5 : (건물의 높이) = ' + nf(SH[i]) + ' : ' + nf(SH[i] * k) + '이므로 건물의 높이는 1.5 × ' + k + ' = <b>' + nf(H) + ' m</b>예요.')); draw(); winAt(svg, B - 60, G - H * c / 2, 150); }
        else { M.cheer('다시 계산해 봐요', 'bad'); fb.append(pill('no', '건물의 그림자는 막대의 그림자의 몇 배인가요? 높이도 같은 비로 커져요.')); } };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') chk(); });
      el.append(two(wrap(svg), h('div', { class: 'g7-side' }, sl.el,
        h('div', { class: 'g7-btns' }, M.btn('그림자 길이 기록', () => { const r = [SH[i], SH[i] * k]; if (log.some((x) => x[0] === r[0])) return M.cheer('해를 옮긴 다음 기록해요', 'info'); log.push(r); if (log.length > 5) log.shift(); draw(); }, 'primary'), M.btn('닮은 삼각형 보기', () => { shine = !shine; draw(); }, '')),
        tb, h('div', { class: 'g7-in' }, '건물의 높이', inp, 'm', M.btn('확인', chk, 'primary')), fb,
        h('div', { class: 'g7-btns' }, M.btn('다른 건물', () => { let n; do n = M.pick([6, 8, 10, 12]); while (n === k); k = n; show = false; log = []; inp.value = ''; M.clear(fb); draw(); }, 'sm')))));
      draw();
    },
  });

  /* ================= 5. 평행선 사이의 선분 ================= */
  M.reg('g2u7a5', {
    unit: U, sec: 2, order: 1, page: 210, kind: 'op', title: '공책 줄로 리본을 똑같이 나누기',
    scene: { icon: '≡', tag: '선물 포장 시간', html: '13 cm짜리 리본을 5등분해야 하는데 자로 재면 2.6 cm씩이라 눈금 맞추기가 까다로워요. 그런데 친구가 줄 공책을 꺼내더니 리본을 <b>비스듬히 올려놓고</b> 줄마다 표시를 했어요.', q: '비스듬히 놓기만 했는데 왜 똑같이 나누어질까?' },
    concept: '<ul><li>세 평행선이 다른 두 직선과 만날 때, 평행선 사이에 생기는 선분의 길이의 비는 같아요. l ∥ m ∥ n이면 <b>a : b = a′ : b′</b></li><li>삼각형 ABC에서 변 BC에 평행한 직선이 AB, AC와 만나는 점을 각각 D, E라 하면<br><b>AB : AD = AC : AE = BC : DE</b>, <b>AD : DB = AE : EC</b></li><li>두 변 AB, AC의 중점을 각각 M, N이라 하면 <b>BC ∥ MN</b>이고 <b>MN = ' + fr(1, 2) + ' BC</b>예요.</li></ul>',
    notes: { ask: ['리본의 기울기를 바꾸면 조각의 길이는 어떻게 되나요? 서로 같은 것은 그대로인가요?', '가운데 선을 옮길 때 왼쪽 비와 오른쪽 비를 비교하면 어떤가요?', 'D가 AB의 중점이면 DE는 BC의 몇 배인가요?'], err: ['AD : DB와 DE : BC를 같다고 생각함 (DE : BC는 AD : AB와 같음)', '길이가 같다는 것과 길이의 비가 같다는 것을 혼동함'], min: 15 },
    mount(el) {
      const box = h('div'); let stop = null;
      const tabs = M.seg([{ label: '① 리본 등분하기', value: 0 }, { label: '② 줄 간격이 다르면?', value: 1 }, { label: '③ 삼각형 안의 평행선', value: 2 }], 0, (v) => show(v));
      tabs.classList.add('g7-tabs');
      function show(v) { M.clear(box); [ribbon, three, inner][v](box); }
      const sheet = (svg, w, hh) => svg.append(s('rect', { x: 14, y: 12, width: w - 28, height: hh - 26, rx: 10, fill: AR.mat.paper('#ffffff'), filter: 'url(#jm-sh-lg)' }), s('rect', { x: 14, y: 12, width: 26, height: hh - 26, rx: 8, fill: M.d3.cyl('#d96b55') }));
      function ribbon(b) {
        let L = 13, n = 5, th = 0; const c = 25, X = 150, Y = 48; const svg = M.svg(800, 440), info = h('div'), list = h('div', { class: 'g7-pill' });
        const g = s('g'), hd = s('circle', { r: 15, class: 'handle', fill: '#fff', stroke: '#8a5a2a', 'stroke-width': 3 });
        let okWas = false; BG(svg, 800, 440, '', '', AR.mat.wood('#d9b27c')); svg.append(s('g')); sheet(svg, 800, 440);
        for (let k = 0; k <= 7; k++) { svg.append(line([44, Y + k * 2 * c], [780, Y + k * 2 * c], { stroke: '#7fa6d8', 'stroke-width': 2 })); }
        svg.append(g, hd);
        const sl = M.slider({ label: '리본 기울기', min: 0, max: 80, step: .5, value: 0, fmt: (v) => nf(v) + '°', onInput: (v) => { th = snap(v); draw(); } });
        const goal = () => (2 * n <= L ? M.deg(Math.acos(2 * n / L)) : null);
        const snap = (v) => { const t = goal(); return t != null && Math.abs(v - t) < 1.1 ? t : v; };
        M.drag(svg, hd, (p) => { const a = M.deg(Math.atan2(p.x - X, p.y - Y)); th = snap(Math.max(0, Math.min(80, a))); sl.input.value = th; sl.el.querySelector('.sv').textContent = nf(th) + '°'; draw(); });
        const lb = h('div', { class: 'g7-btns' }), nb = h('div', { class: 'g7-btns' });
        function btns() { M.clear(lb).append(h('b', null, '리본 길이'), ...[10, 13, 15].map((v) => M.btn(v + ' cm', () => { L = v; if (2 * n > L) n = 5; btns(); draw(); }, 'sm' + (v === L ? ' primary' : '')))); M.clear(nb).append(h('b', null, '나눌 개수'), ...[3, 5, 6, 7].filter((v) => 2 * v <= L).map((v) => M.btn(v + '등분', () => { n = v; btns(); draw(); }, 'sm' + (v === n ? ' primary' : '')))); }
        function draw() {
          M.clear(g); const a = M.rad(th), u = [Math.sin(a), Math.cos(a)], E = [X + u[0] * L * c, Y + u[1] * L * c], N = [u[1] * 11, -u[0] * 11];
          const cols = ['#e2566b', '#f0a63c', '#3f9f78', '#4b83e0', '#8a63d8', '#d9743c', '#35a5b5'];
          const t = goal(), ok = t != null && Math.abs(th - t) < 1e-6, step = 2 / Math.cos(a);
          g.append(poly([[X + N[0] + 4, Y + N[1] + 7], [E[0] + N[0] + 4, E[1] + N[1] + 7], [E[0] - N[0] + 4, E[1] - N[1] + 7], [X - N[0] + 4, Y - N[1] + 7]], { fill: '#0d1e35', opacity: .25, filter: 'url(#jm-blur)' }));
          const cuts = [0]; for (let d = step; d < L - 1e-6; d += step) cuts.push(d); cuts.push(L);
          for (let k = 0; k + 1 < cuts.length; k++) { const p = [X + u[0] * cuts[k] * c, Y + u[1] * cuts[k] * c], q = [X + u[0] * cuts[k + 1] * c, Y + u[1] * cuts[k + 1] * c]; g.append(poly([[p[0] + N[0], p[1] + N[1]], [q[0] + N[0], q[1] + N[1]], [q[0] - N[0], q[1] - N[1]], [p[0] - N[0], p[1] - N[1]]], { fill: M.d3.face(cols[k % 7], 'h'), stroke: '#fff', 'stroke-width': 1.5 }), line([p[0] + N[0] * .5, p[1] + N[1] * .5], [q[0] + N[0] * .5, q[1] + N[1] * .5], { stroke: '#fff', 'stroke-width': 3, opacity: .35 }));
            const m = mid(p, q), full = cuts[k + 1] - cuts[k] > step - 1e-6; if (full || ok) T(g, m[0] + N[0] * 1.8 + 34, m[1] + N[1] * 1.8 + 6, nf(cuts[k + 1] - cuts[k], 2) + ' cm', { sz: 20, a: 'middle', c: '#5a4024', halo: '#fff' }); }
          hd.setAttribute('cx', E[0]); hd.setAttribute('cy', E[1]); if (ok && !okWas) winAt(svg, (X + E[0]) / 2, (Y + E[1]) / 2, 150); okWas = ok;
          g.append(line([44, Y + 2 * n * c], [780, Y + 2 * n * c], { stroke: ok ? '#12a36d' : '#e08a1c', 'stroke-width': 4, 'stroke-dasharray': ok ? null : '10 8' })); T(g, 770, Y + 2 * n * c - 9, n + '번째 줄', { a: 'end', sz: 20, c: ok ? GREEN : '#a55f0c', halo: '#fff' });
          M.clear(info).append(ok ? pill('ok', '리본 끝이 ' + n + '번째 줄에 닿았어요. 줄과 만나는 곳마다 자르면 <b>' + n + '등분</b>, 한 조각은 ' + L + ' ÷ ' + n + (Number.isInteger(L * 100 / n) ? ' = <b>' : ' ≈ <b>') + nf(L / n, 2) + ' cm</b>예요.') : pill('', '리본 끝(흰 손잡이)을 끌어 <b>주황색 줄</b>에 맞춰 보세요.'));
          list.innerHTML = '줄 간격은 모두 2 cm로 같아요. 줄 사이에 걸친 조각은 지금 모두 ' + (Math.abs(step * 100 - Math.round(step * 100)) < 1e-6 ? '' : '약 ') + '<b>' + nf(step, 2) + ' cm</b>예요.' + (th > 0 ? ' 기울이면 길이는 변하지만 <b>서로 같다</b>는 것은 그대로예요.' : '');
        }
        btns(); draw(); b.append(two(wrap(svg), h('div', { class: 'g7-side' }, lb, nb, sl.el, info, list)));
      }
      function three(b) {
        let m = 4, t1 = 6, t2 = 38; const H = 10, c = 34, Y = 50; const svg = M.svg(800, 440), tb = h('table', { class: 'g7-t' }), info = h('div');
        svg.append(AR.scene('room', { w: 800, h: 440, ground: 424, window: false, wall: '#cfe4f3' })); svg.append(s('g')); const g = s('g'), hd = s('circle', { r: 15, class: 'handle', fill: '#fff', stroke: '#8a5a2a', 'stroke-width': 3, cx: 730 }); svg.append(g, hd);
        const sM = M.slider({ label: '가운데 선반 m', min: 2, max: 8, step: 1, value: m, fmt: (v) => '위에서 ' + v + '칸', onInput: (v) => { m = v; draw(); } });
        M.drag(svg, hd, (p) => { m = Math.max(2, Math.min(8, Math.round((p.y - Y) / c))); sM.set(m); draw(); });
        const s1 = M.slider({ label: '막대 p 기울기', min: 0, max: 40, value: t1, fmt: (v) => v + '°', onInput: (v) => { t1 = v; draw(); } }), s2 = M.slider({ label: '막대 q 기울기', min: 0, max: 48, value: t2, fmt: (v) => v + '°', onInput: (v) => { t2 = v; draw(); } });
        function draw() {
          M.clear(g); const lens = [];
          [[0, 'l'], [m, 'm'], [H, 'n']].forEach(([k, nm]) => { const y = Y + k * c; g.append(s('rect', { x: 34, y: y - 6, width: 720, height: 12, rx: 3, fill: AR.mat.wood('#b98550'), filter: 'url(#jm-sh)' }), s('rect', { x: 34, y: y - 6, width: 720, height: 3, fill: '#fff', opacity: .45 })); T(g, 20, y + 7, nm, { halo: '#c2e0f4', sz: 22 }); });
          [[240, -t1, BLUE, 'p', -1], [400, t2, RED, 'q', 1]].forEach(([x, t, col, nm, sd]) => { const u = Math.tan(M.rad(t)); const P = (k) => [x + u * k * c, Y + k * c], a = P(-.7), z = P(H + .75), nl = Math.hypot(1, u); g.append(line([a[0] + 4, a[1] + 6], [z[0] + 4, z[1] + 6], { stroke: '#0d1e35', 'stroke-width': 11, opacity: .2, filter: 'url(#jm-blur)' }), line(a, z, { stroke: M.mixColor(col, '#000000', .3), 'stroke-width': 11 }), line(a, z, { stroke: M.mixColor(col, '#ffffff', .25), 'stroke-width': 5 })); T(g, a[0] + sd * 26, a[1] + (sd > 0 ? 4 : 14), nm, { sz: 20, c: col, halo: '#c2e0f4' });
            [0, m, H].forEach((k) => { const q = P(k); g.append(s('circle', { cx: q[0], cy: q[1], r: 8, fill: col, stroke: '#fff', 'stroke-width': 2 })); });
            const A = m * nl, B = (H - m) * nl; lens.push([A, B]); [[m / 2, A], [(m + H) / 2, B]].forEach(([k, v]) => { const q = P(k); T(g, q[0] + sd * 50, q[1] + 6, nf(v, 1) + ' cm', { sz: 20, c: col, halo: '#c2e0f4' }); }); });
          hd.setAttribute('cy', Y + m * c);
          M.clear(tb).append(h('tr', null, h('th', null, ''), h('th', null, 'l과 m 사이'), h('th', null, 'm과 n 사이'), h('th', null, '비')));
          lens.forEach(([A, B], i) => tb.append(h('tr', null, h('td', { style: { color: i ? RED : BLUE, fontWeight: 800 } }, i ? '막대 q' : '막대 p'), h('td', null, nf(A) + ' cm'), h('td', null, nf(B) + ' cm'), h('td', { class: 'hit' }, ratio(m, H - m)))));
          M.clear(info).append(pill('ok', '막대를 아무리 기울여도 두 막대가 나누어지는 비는 <b>' + ratio(m, H - m) + '</b>' + jo(ratio(m, H - m), '으로', '로') + ' 서로 같아요. 비를 바꾸는 것은 <b>선반의 간격</b>뿐이에요.'));
        }
        draw(); b.append(two(wrap(svg), h('div', { class: 'g7-side' }, sM.el, s1.el, s2.el, tb, info, h('div', { class: 'muted' }, '길이는 소수 첫째 자리까지 반올림했어요.'))));
      }
      function inner(b) {
        let t = 3, half = false; const AB = 10, AC = 12, BC = 14, c = 27; const svg = M.svg(800, 440), tb = h('table', { class: 'g7-t' }), info = h('div');
        const x0 = (AB * AB + BC * BC - AC * AC) / (2 * BC), y0 = Math.sqrt(AB * AB - x0 * x0); const k0 = 34, B0 = [160, 388], A = [160 + x0 * k0, 388 - y0 * k0], C = [160 + BC * k0, 388];
        let okWas = false; BG(svg, 800, 440, '', '', AR.mat.paper('#e6f1f7')); svg.append(s('g')); const g = s('g'), hd = s('circle', { r: 15, class: 'handle', fill: '#fff', stroke: '#8a5a2a', 'stroke-width': 3 }); svg.append(g, hd);
        const sl = M.slider({ label: '점 D의 위치 (AD)', min: 1, max: 9, value: t, fmt: (v) => v + ' cm', onInput: (v) => { t = v; draw(); } });
        M.drag(svg, hd, (p) => { t = Math.max(1, Math.min(9, Math.round((p.y - A[1]) / (B0[1] - A[1]) * 10))); sl.set(t); draw(); });
        function draw() {
          M.clear(g); const D = mid(A, B0, t / 10), E = mid(A, C, t / 10);
          plate(g, [A, B0, C], '#5a8fb0'); g.append(poly([A, D, E], { fill: M.d3.face('#f6c56a'), stroke: AMBER, 'stroke-width': 3 }), line(D, E, { stroke: RED, 'stroke-width': 6 }));
          T(g, A[0], A[1] - 14, 'A', { sz: 22, halo: '#dfeaf0' }); T(g, B0[0] - 18, B0[1] + 10, 'B', { sz: 22, halo: '#dfeaf0' }); T(g, C[0] + 18, C[1] + 10, 'C', { sz: 22, halo: '#dfeaf0' }); T(g, D[0] - 30, D[1] + 2, 'D', { sz: 22, c: RED, halo: '#dfeaf0' }); T(g, E[0] + 24, E[1] + 2, 'E', { sz: 22, c: RED, halo: '#dfeaf0' });
          const mk = (p, q, v, dx, col) => { const m = mid(p, q); T(g, m[0] + dx, m[1] + 4, nf(v) + ' cm', { sz: 19, c: col, halo: '#dfeaf0', a: dx < 0 ? 'end' : 'start' }); };
          mk(A, D, t, -18, '#8a5a12'); mk(D, B0, AB - t, -18, '#2c5a78'); mk(A, E, t * 1.2, 18, '#8a5a12'); mk(E, C, AC - t * 1.2, 18, '#2c5a78');
          T(g, (D[0] + E[0]) / 2, D[1] + 27, 'DE = ' + nf(BC * t / 10) + ' cm', { sz: 20, c: RED, halo: '#e6f0f5' }); T(g, (B0[0] + C[0]) / 2, 424, 'BC = 14 cm', { sz: 20, halo: '#dfeaf0' });
          hd.setAttribute('cx', D[0]); hd.setAttribute('cy', D[1]); if (t === 5 && !okWas) winAt(svg, (D[0] + E[0]) / 2, D[1], 150); okWas = t === 5;
          M.clear(tb).append(h('tr', null, h('th', null, '비교하는 비'), h('th', null, '값')));
          [['AD : DB', ratio(t, 10 - t)], ['AE : EC', ratio(t, 10 - t)]].forEach((r) => tb.append(h('tr', null, h('td', null, r[0]), h('td', { class: 'hit' }, r[1]))));
          [['AD : AB', ratio(t, 10)], ['AE : AC', ratio(t, 10)], ['DE : BC', ratio(t, 10)]].forEach((r) => tb.append(h('tr', null, h('td', null, r[0]), h('td', { style: { background: '#eaf6fe', fontWeight: 800 } }, r[1]))));
          M.clear(info).append(t === 5 ? pill('ok', 'D와 E가 두 변의 <b>중점</b>이 되었어요. 이때 DE는 BC와 평행하고, 길이는 BC의 <b>' + fr(1, 2) + '</b>인 7 cm예요.') : pill('', 'DE는 언제나 BC와 평행해요. 초록 칸끼리, 노란 칸끼리 비가 같아요. D를 AB의 <b>중점</b>으로 옮기면 DE는 몇 cm일까요?'));
        }
        draw(); b.append(two(wrap(svg), h('div', { class: 'g7-side' }, sl.el, tb, info)));
      }
      el.append(tabs, box); show(0);
      return () => stop && stop();
    },
  });

  /* ================= 6. 무게중심 ================= */
  M.reg('g2u7a6', {
    unit: U, sec: 3, order: 1, page: 214, kind: 'op', title: '삼각형 접시를 손끝에 올려라',
    scene: { icon: '◬', tag: '접시돌리기 공연 준비', html: '둥근 접시는 한가운데를 받치면 되지만, 오늘 공연에 쓸 접시는 <b>삼각형</b>이에요. 손끝을 잘못 대면 접시가 기울어 떨어져요.', q: '어떤 삼각형이든 기울지 않게 받칠 수 있는 한 점은 어디일까?' },
    concept: '<ul><li>삼각형에서 한 꼭짓점과 그 대변의 중점을 이은 선분을 <b>중선</b>이라고 해요. 중선은 3개예요.</li><li>삼각형의 세 중선은 한 점에서 만나고, 이 점을 <b>무게중심</b>이라고 해요.</li><li>무게중심은 세 중선의 길이를 각 꼭짓점으로부터 각각 <b>2 : 1</b>로 나눠요. AG : GD = BG : GE = CG : GF = 2 : 1</li><li>세 중선으로 나누어진 작은 삼각형 6개의 넓이는 모두 같아요.</li></ul>',
    notes: { ask: ['중선 하나 위에 손끝을 대면 접시는 어느 쪽으로 기우나요?', '꼭짓점을 옮겨 삼각형의 모양을 바꾸면 2 : 1도 바뀌나요?', '작은 삼각형 6개는 모양이 다른데 넓이는 왜 같을까요?'], err: ['중선과 각의 이등분선, 수선을 같은 것으로 생각함', 'AG : GD = 2 : 1을 AG : AD = 2 : 1로 잘못 씀'], min: 15 },
    mount(el) {
      let V = [[190, 70], [60, 330], [400, 350]], F = [150, 270], med = 0, len = false, six = false, won = false; const NM = ['A', 'B', 'C'], MD = ['D', 'E', 'F'];
      const svg = M.svg(800, 420), info = h('div'), tb = h('table', { class: 'g7-t' }), bt = h('div', { class: 'g7-btns' });
      svg.append(s('rect', { x: 0, y: 0, width: 456, height: 420, fill: AR.mat.fabric('#dceefa') }), s('rect', { x: 0, y: 0, width: 456, height: 420, fill: 'url(#ja-vig)' }), s('rect', { x: 456, y: 0, width: 344, height: 420, fill: M.d3.face('#33264a') }), ...[0, 1, 2].flatMap((i) => [s('path', { d: `M${456 + i * 26},0 q14,190 0,372 h26 q12,-190 0,-372 Z`, fill: M.d3.cyl('#7d2f4a'), opacity: .9 }), s('path', { d: `M${800 - i * 26},0 q-14,190 0,372 h-26 q-12,-190 0,-372 Z`, fill: M.d3.cyl('#7d2f4a'), opacity: .9 })]), s('rect', { x: 456, y: 370, width: 344, height: 50, fill: AR.mat.wood('#6d4a3a') }), s('ellipse', { cx: 628, cy: 392, rx: 150, ry: 20, fill: '#1d1226', opacity: .55 }), poly([[590, 0], [666, 0], [770, 392], [486, 392]], { fill: '#fff3c4', opacity: .13 }));
      const g = s('g'), g3 = s('g'); svg.append(g, g3); T(svg, 228, 32, '위에서 본 접시', { halo: '#ddf0fd', c: SUB }); T(svg, 628, 32, '손끝에 올린 모습', { halo: false, c: '#fbe9c4' });
      const hs = V.map((_, i) => { const e = s('circle', { r: 14, class: 'handle', fill: '#fff', stroke: BLUE, 'stroke-width': 3 }); M.drag(svg, e, (p) => { const n = V.map((q) => q.slice()); n[i] = [Math.max(34, Math.min(420, p.x)), Math.max(60, Math.min(378, p.y))]; if (Math.abs(area(n)) < 14000) return; V = n; won = false; draw(); }); return e; });
      const fh = s('circle', { r: 16, class: 'handle', fill: '#f2b89a', stroke: '#a4553a', 'stroke-width': 3 }); M.drag(svg, fh, (p) => { F = [Math.max(30, Math.min(430, p.x)), Math.max(56, Math.min(390, p.y))]; const G = cen(); if (dist(F, G) < 9) F = G; draw(); });
      svg.append(...hs, fh);
      const area = (p) => ((p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1])) / 2, cen = () => [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3], cm = 30;
      const sX = M.slider({ label: '손끝 좌우', min: 30, max: 430, value: F[0], fmt: () => '', onInput: (v) => { F = [v, F[1]]; near(); } }), sY = M.slider({ label: '손끝 위아래', min: 56, max: 390, value: F[1], fmt: () => '', onInput: (v) => { F = [F[0], v]; near(); } });
      const near = () => { const G = cen(); if (dist(F, G) < 6) F = G; draw(); };
      function draw() {
        const G = cen(), D = [mid(V[1], V[2]), mid(V[2], V[0]), mid(V[0], V[1])], bal = dist(F, G) < .5;
        M.clear(g); plate(g, V, '#3b8fb0');
        if (six) { const cs = ['#f08a7a', '#f6c26a', '#8fcf9a', '#7fb6ef', '#b79cf0', '#f2a0c8'], ring = [V[0], D[2], V[1], D[0], V[2], D[1]]; ring.forEach((p, i) => g.append(poly([G, p, ring[(i + 1) % 6]], { fill: M.d3.face(cs[i]), stroke: '#fff', 'stroke-width': 2 }))); const each = Math.abs(area(V)) / 6 / cm / cm; ring.forEach((p, i) => { const q = ring[(i + 1) % 6]; T(g, (G[0] + p[0] + q[0]) / 3, (G[1] + p[1] + q[1]) / 3 + 6, nf(each), { sz: 17, halo: false }); }); }
        for (let i = 0; i < med; i++) { g.append(line(V[i], D[i], { stroke: [RED, GREEN, PURPLE][i], 'stroke-width': 4 }), s('circle', { cx: D[i][0], cy: D[i][1], r: 6, fill: [RED, GREEN, PURPLE][i] })); }
        const c0 = G, out = (p, d) => { const v = [p[0] - c0[0], p[1] - c0[1]], L = Math.hypot(...v) || 1; return [p[0] + v[0] / L * d, p[1] + v[1] / L * d + 7]; };
        V.forEach((p, i) => { const q = out(p, 28); T(g, q[0], q[1], NM[i], { sz: 22, halo: '#ddf0fd' }); }); for (let i = 0; i < med; i++) { const q = out(D[i], 22); T(g, q[0], q[1], MD[i], { sz: 19, c: [RED, GREEN, PURPLE][i], halo: '#ddf0fd' }); }
        if (med > 1) { g.append(s('circle', { cx: G[0], cy: G[1], r: 7, fill: '#112135' })); if (!bal || med > 2) T(g, G[0] + 22, G[1] - 14, 'G', { sz: 21 }); }
        hs.forEach((e, i) => { e.setAttribute('cx', V[i][0]); e.setAttribute('cy', V[i][1]); }); fh.setAttribute('cx', F[0]); fh.setAttribute('cy', F[1]);
        fh.setAttribute('stroke', bal ? '#0b7a50' : '#a4553a'); sX.input.value = F[0]; sY.input.value = F[1];
        /* 입체 모습: 무거운 쪽(무게중심 쪽)이 내려간다 */
        M.clear(g3); const inside = (() => { const cr = (a, b) => (b[0] - a[0]) * (F[1] - a[1]) - (b[1] - a[1]) * (F[0] - a[0]); const q = [cr(V[0], V[1]), cr(V[1], V[2]), cr(V[2], V[0])]; return q.every((x) => x > -1) || q.every((x) => x < 1); })();
        const hx = 628, hy = 236, d = [G[0] - F[0], G[1] - F[1]], dd = Math.hypot(...d), tl = Math.min(.75, dd / 85), u = dd ? [d[0] / dd, d[1] / dd] : [0, 0], fall = inside ? 0 : 120, kz = .58;
        const pr = (p, th) => { const x = (p[0] - F[0]) * kz, y = (p[1] - F[1]) * kz, along = x * u[0] + y * u[1]; return [hx + x, hy + y * .42 + along * tl + th + fall]; };
        const top = V.map((p) => pr(p, 0)), bot = V.map((p) => pr(p, 11));
        const arm = () => { const f = M.d3.cyl('#f2c09a'), e = '#b9775a'; g3.append(s('path', { d: `M${hx - 25},420 L${hx - 21},${hy + 118} Q${hx},${hy + 128} ${hx + 23},${hy + 118} L${hx + 27},420 Z`, fill: f }), s('path', { d: `M${hx - 36},420 L${hx - 30},${hy + 142} Q${hx},${hy + 134} ${hx + 32},${hy + 142} L${hx + 38},420 Z`, fill: M.d3.cyl('#2f8fe0') }), s('path', { d: `M${hx - 30},${hy + 142} Q${hx},${hy + 134} ${hx + 32},${hy + 142} v8 Q${hx},${hy + 142} ${hx - 30},${hy + 150} Z`, fill: '#fff', opacity: .85 }), s('rect', { x: hx - 9, y: hy + 4, width: 18, height: 78, rx: 9, fill: f }), s('rect', { x: hx - 26, y: hy + 66, width: 54, height: 58, rx: 20, fill: f }), s('path', { d: `M${hx + 10},${hy + 70} v24 M${hx + 19},${hy + 74} v20 M${hx - 8},${hy + 40} q8,3 16,0`, fill: 'none', stroke: e, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: .55 }), s('path', { d: `M${hx - 24},${hy + 92} q18,-14 38,2 q4,9 -7,10 q-14,-3 -29,6 Z`, fill: M.d3.face('#f6cba8'), stroke: e, 'stroke-width': 1.2, 'stroke-opacity': .5 })); };
        if (inside) arm();
        g3.append(poly(bot.map((q) => [q[0], q[1] + 4]), { fill: '#120a18', opacity: .35, filter: 'url(#jm-blur)' }), poly(bot, { fill: '#1f5d77' }));
        [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => g3.append(poly([top[i], top[j], bot[j], bot[i]], { fill: '#2a718f' })));
        g3.append(poly(top, { fill: M.d3.face('#8fd0e6'), stroke: '#e5f7fd', 'stroke-width': 2.5 })); const tc = top.map((p) => mid(p, pr(G, 0), .3)); g3.append(poly(tc, { fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: .5 }));
        if (inside) { const q = pr(F, 0); g3.append(s('ellipse', { cx: q[0], cy: q[1], rx: 7, ry: 3.5, fill: '#a4553a', opacity: .75 })); } else arm();
        T(g3, 628, 74, bal ? '균형을 잡았어요!' : inside ? '기울고 있어요' : '접시가 떨어져요', { halo: false, c: bal ? '#a9f0c8' : '#ffc9b5', sz: 24 });
        M.clear(info).append(bal ? pill('ok', '기울지 않아요. 이 점이 삼각형의 <b>무게중심</b>이에요.' + (med < 3 ? ' 중선을 그어 어디인지 확인해 보세요.' : ' 세 중선이 만나는 점과 정확히 같아요.')) : pill('no', '접시는 <b>무거운 쪽</b>으로 기울어요. 내려간 쪽으로 손끝을 옮겨 보세요.'));
        if (bal && !won) { won = true; M.cheer('균형!'); winAt(svg, 628, 236, 150); }
        M.clear(tb); if (len) { tb.append(h('tr', null, h('th', null, '중선'), h('th', null, '꼭짓점에서 G까지'), h('th', null, 'G에서 중점까지'), h('th', null, '비'))); V.forEach((p, i) => tb.append(h('tr', null, h('td', { style: { color: [RED, GREEN, PURPLE][i], fontWeight: 800 } }, NM[i] + MD[i]), h('td', null, NM[i] + 'G ' + nf(dist(p, G) / cm)), h('td', null, 'G' + MD[i] + ' ' + nf(dist(G, D[i]) / cm)), h('td', { class: 'hit' }, '2 : 1')))); }
        tb.style.display = len ? '' : 'none';
        M.clear(bt).append(M.btn(med < 3 ? '중선 긋기 (' + med + ' / 3)' : '중선 지우기', () => { med = (med + 1) % 4; if (med < 3) len = false; draw(); }, 'primary'), M.btn(len ? '길이 숨기기' : '길이 재기', () => { len = !len; if (len) med = 3; draw(); }, ''), M.btn(six ? '색 지우기' : '여섯 조각 넓이', () => { six = !six; if (six) med = 3; draw(); }, ''), M.btn('다른 삼각형', () => { V = M.pick([[[110, 80], [70, 340], [400, 300]], [[330, 76], [56, 300], [392, 356]], [[228, 72], [80, 330], [376, 330]], [[70, 120], [150, 356], [404, 210]]]); F = [M.rand(150, 300), M.rand(180, 300)]; won = false; draw(); }, ''));
      }
      el.append(two(wrap(svg), h('div', { class: 'g7-side' }, info, bt, sX.el, sY.el, tb, h('div', { class: 'muted' }, '살구색 손끝과 꼭짓점 세 개를 끌어 보세요. 길이는 cm, 넓이는 cm²이고 소수 첫째 자리까지 반올림했어요.'))));
      draw();
    },
  });

  /* ================= 7. 피타고라스 정리 ================= */
  M.reg('g2u7a7', {
    unit: U, sec: 4, order: 1, page: 219, kind: 'op', title: '세 물통의 비밀: 직각일 때만 딱 맞아요',
    scene: { icon: '▤', tag: '과학관 물통 전시물', html: '과학관에 삼각형의 세 변마다 납작한 정사각형 물통이 붙은 전시물이 있어요. 작은 두 물통의 물을 큰 물통으로 옮기면 어떤 때는 넘치고, 어떤 때는 모자라요.', q: '큰 물통이 딱 맞게 가득 차는 것은 삼각형이 어떤 모양일 때일까?' },
    concept: '<ul><li>직각삼각형에서 직각을 낀 두 변의 길이를 각각 a, b라 하고 빗변의 길이를 c라 하면 <b>a² + b² = c²</b>이에요. 이것을 <b>피타고라스 정리</b>라고 해요.</li><li>거꾸로, 세 변의 길이가 a, b, c인 삼각형에서 a² + b² = c²이 성립하면 이 삼각형은 <b>빗변의 길이가 c인 직각삼각형</b>이에요.</li><li>크기가 같은 직각삼각형 4개를 큰 정사각형 안에서 옮기면, 남는 부분이 c²에서 a² + b²으로 모양만 바뀌어요.</li></ul>',
    notes: { ask: ['각 C가 90°보다 작을 때와 클 때, 물은 각각 어떻게 되나요?', '직각을 그대로 두고 a와 b만 바꾸면 어떤가요?', '삼각형 네 개를 옮겨도 남는 넓이가 변하지 않는 까닭은 무엇일까요?'], err: ['직각삼각형이 아닐 때도 a² + b² = c²을 씀', 'a² + b² = c²을 a + b = c로 생각함'], min: 15 },
    mount(el) {
      const box = h('div'), mv = mover();
      const tabs = M.seg([{ label: '① 물 옮기기', value: 0 }, { label: '② 삼각형 네 개 옮기기', value: 1 }], 0, (v) => { mv.stop(); M.clear(box); (v ? tiles : water)(box); }); tabs.classList.add('g7-tabs');
      function water(b) {
        let a = 4, d = 3, C = 75, f = 0; const svg = M.svg(640, 500), eq = h('div', { class: 'g7-big' }), info = h('div'), W = '#3f9ee8';
        svg.append(AR.desk('water', { w: 640, h: 500, pad: 18, k: .8 })); svg.append(s('g')); const g = s('g'); svg.append(g);
        const cSq = () => a * a + d * d - 2 * a * d * Math.cos(M.rad(C)), exact = () => C === 90;
        const slC = M.slider({ label: '각 C의 크기', min: 60, max: 120, value: C, fmt: (v) => v + '°', onInput: (v) => { C = v; f = 0; draw(); } }), slA = M.slider({ label: '변 a', min: 3, max: 6, value: a, fmt: (v) => v + ' cm', onInput: (v) => { a = v; f = 0; draw(); } }), slB = M.slider({ label: '변 b', min: 3, max: 6, value: d, fmt: (v) => v + ' cm', onInput: (v) => { d = v; f = 0; draw(); } });
        const sq = (p, q, sg) => { const v = [q[0] - p[0], q[1] - p[1]]; const n = [v[1] * sg, -v[0] * sg]; return [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; };
        function tank(q, fill, col, over) { /* q[0]q[1] = 삼각형의 변 */
          const c = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; g.append(poly(q.map((p) => [p[0] + 4, p[1] + 9]), { fill: '#0d1e35', opacity: .25, filter: 'url(#jm-blur)' }), poly(q.map((p) => [p[0], p[1] + 6]), { fill: M.mixColor(col, '#000000', .3) }), poly(q, { fill: '#f7fbff' }));
          const k = Math.max(0, Math.min(1, fill)); if (k > .002) { const e = [q[0], q[1], mid(q[1], q[2], k), mid(q[0], q[3], k)]; g.append(poly(e, { fill: M.d3.face(over ? '#2f86d6' : W), opacity: .92 }), line(e[3], e[2], { stroke: '#d6efff', 'stroke-width': 4, opacity: .9 })); }
          g.append(poly(q, { fill: 'url(#jm-gloss)', opacity: .35 }), poly(q, { fill: 'none', stroke: col, 'stroke-width': 5 })); return c;
        }
        function draw() {
          M.clear(g); const c2 = cSq(), sum = a * a + d * d, r = sum / c2;
          let P = [[0, 0], [a, 0], [d * Math.cos(M.rad(C)), -d * Math.sin(M.rad(C))]]; /* C, B, A */
          let qa = sq(P[0], P[1], -1), qb = sq(P[0], P[2], 1), qc = sq(P[1], P[2], -1);
          const inTri = (q, o) => { const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], e = mid(q[0], q[1]); return (m[0] - e[0]) * (o[0] - e[0]) + (m[1] - e[1]) * (o[1] - e[1]) > 0; };
          if (inTri(qa, P[2])) qa = sq(P[0], P[1], 1); if (inTri(qb, P[1])) qb = sq(P[0], P[2], -1); if (inTri(qc, P[0])) qc = sq(P[1], P[2], 1);
          const all = [...qa, ...qb, ...qc], xs = all.map((q) => q[0]), ys = all.map((q) => q[1]), k = Math.min(30, 590 / (Math.max(...xs) - Math.min(...xs)), 445 / (Math.max(...ys) - Math.min(...ys))), mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2, X = (q) => [320 + (q[0] - mx) * k, 246 + (q[1] - my) * k];
          P = P.map(X); qa = qa.map(X); qb = qb.map(X); qc = qc.map(X);
          const ca = tank(qa, 1 - f, BLUE), cb = tank(qb, 1 - f, GREEN), cc = tank(qc, r * f, RED, true);
          if (f > .98 && r > 1.004) { const e = mid(qc[2], qc[3]), n = [(qc[2][0] - qc[1][0]), (qc[2][1] - qc[1][1])], L = Math.hypot(...n); for (let i = -4; i <= 4; i++) { const p = mid(qc[3], qc[2], .5 + i * .1), rr = 5 + (i * i * 7) % 5; g.append(s('circle', { cx: p[0] + n[0] / L * (9 + (i * i * 5) % 12), cy: p[1] + n[1] / L * (9 + (i * i * 5) % 12), r: rr, fill: W })); } }
          g.append(poly(P, { fill: M.d3.face('#f3cf86'), stroke: '#7a4a1c', 'stroke-width': 4, filter: 'url(#jm-sh)' })); angMark(g, P[0], P[1], P[2], 26, exact() ? GREEN : RED);
          T(g, ca[0], ca[1] + 8, 'a² = ' + a * a, { sz: 23, c: '#123f94' }); T(g, cb[0], cb[1] + 8, 'b² = ' + d * d, { sz: 23, c: '#0a5e3e' }); T(g, cc[0], cc[1] + 8, 'c² = ' + nf(c2), { sz: 23, c: '#8f1d18' });
          T(g, P[0][0] - 15, P[0][1] + 22, 'C', { sz: 18 });
          eq.innerHTML = 'a² + b² = ' + sum + '<br>c² = ' + nf(c2) + (exact() || Math.abs(c2 - Math.round(c2)) < 1e-6 ? '' : ' <small class="muted">(반올림)</small>');
          M.clear(info); if (f < .98) info.append(pill('', '작은 두 물통의 물을 모두 옮기면 큰 물통은 어떻게 될까요? 먼저 예상해 보세요.'));
          else info.append(exact() ? pill('ok', '<b>딱 맞게 가득!</b> 각 C가 90°일 때 a² + b² = c²이에요.') : r > 1 ? pill('no', '물이 <b>넘쳤어요</b>. 각 C가 90°보다 작으면 a² + b² > c²이에요.') : pill('no', '물이 <b>모자라요</b>. 각 C가 90°보다 크면 a² + b² < c²이에요.'));
        }
        const pour = M.btn('물 옮기기', () => { const f0 = f, f1 = f > .5 ? 0 : 1; mv.run(1300, (t) => { f = lerp(f0, f1, t); draw(); }, () => { f = f1; draw(); if (f && exact()) { M.cheer('딱 맞아요!'); winAt(svg, 320, 230, 200); } pour.innerHTML = f ? '물 되돌리기' : '물 옮기기'; }); }, 'primary');
        [slC, slA, slB].forEach((x) => x.input.addEventListener('input', () => { mv.stop(); f = 0; pour.innerHTML = '물 옮기기'; draw(); }));
        draw(); b.append(two(wrap(svg), h('div', { class: 'g7-side' }, slC.el, slA.el, slB.el, h('div', { class: 'g7-btns' }, pour, M.btn('각 C를 90°로', () => { mv.stop(); C = 90; slC.set(90); f = 0; pour.innerHTML = '물 옮기기'; draw(); }, '')), h('div', { class: 'panel' }, eq), info)));
      }
      function tiles(b) {
        let t = 0, a = 3, d = 4; const svg = M.svg(640, 480), info = h('div'); BG(svg, 640, 480, '', '', AR.mat.wood('#dfc398')); svg.append(s('g')); const g = s('g'); svg.append(g);
        const sl = M.slider({ label: '옮기기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { mv.stop(); t = v / 100; draw(); } });
        const go = M.btn('삼각형 옮기기', () => { const t0 = t, t1 = t > .5 ? 0 : 1; mv.run(1500, (x) => { t = lerp(t0, t1, x); sl.set(Math.round(t * 100)); draw(); }, () => { t = t1; sl.set(t * 100); draw(); if (t === 1) winAt(svg, 320, 235, 190); }); }, 'primary');
        const bd = h('div', { class: 'g7-btns' }); const kinds = [[3, 4], [2, 5], [4, 4], [5, 3]];
        const drawB = () => { M.clear(bd).append(h('b', null, 'a, b 바꾸기'), ...kinds.map(([x, y]) => M.btn(x + ', ' + y, () => { a = x; d = y; drawB(); draw(); }, 'sm' + (x === a && y === d ? ' primary' : '')))); };
        function draw() {
          M.clear(g); const S = a + d, k = 390 / S, X = (q) => [125 + q[0] * k, 430 - q[1] * k], e = t;
          const big = [[0, 0], [S, 0], [S, S], [0, S]].map(X); g.append(poly(big.map((p) => [p[0] + 5, p[1] + 10]), { fill: '#0d1e35', opacity: .28, filter: 'url(#jm-blur)' }), poly(big.map((p) => [p[0], p[1] + 7]), { fill: '#6d4826' }), poly(big, { fill: '#fbfdff', stroke: '#7a4a1c', 'stroke-width': 4 }));
          const o0 = Math.max(0, 1 - e * 5), o1 = Math.max(0, e * 5 - 4);
          if (o0 > 0) { g.append(poly([[a, 0], [S, a], [d, S], [0, d]].map(X), { fill: M.d3.face('#f09a86'), opacity: o0 })); const m = X([S / 2, S / 2]); if (o0 > .5) { T(g, m[0], m[1] + 10, 'c²', { sz: 34, c: '#8f1d18', halo: false }); } }
          if (o1 > 0) { g.append(poly([[0, d], [a, d], [a, S], [0, S]].map(X), { fill: M.d3.face('#8fb6f2'), opacity: o1 }), poly([[a, 0], [S, 0], [S, d], [a, d]].map(X), { fill: M.d3.face('#8fd3ae'), opacity: o1 })); if (o1 > .5) { const p = X([a / 2, d + a / 2]), q = X([a + d / 2, d / 2]); T(g, p[0], p[1] + 10, 'a²', { sz: 34, c: '#123f94', halo: false }); T(g, q[0], q[1] + 10, 'b²', { sz: 34, c: '#0a5e3e', halo: false }); } }
          const tri = (v, dx, dy) => { const p = v.map((q) => X([q[0] + dx * e, q[1] + dy * e])); g.append(poly(p.map((q) => [q[0] + 2, q[1] + 5]), { fill: '#0d1e35', opacity: .22 }), poly(p, { fill: M.d3.face('#f3c25c'), stroke: '#8a5a1c', 'stroke-width': 3 })); };
          tri([[0, 0], [a, 0], [0, d]], 0, 0); tri([[S, 0], [S, a], [a, 0]], 0, d); tri([[S, S], [d, S], [S, a]], -d, -a); tri([[0, S], [0, d], [d, S]], a, 0);
          if (e < .02) { const p = X([a / 2, 0]), q = X([a + d / 2, 0]), l = X([0, d / 2]), l2 = X([0, d + a / 2]); T(g, p[0], p[1] + 32, 'a', { sz: 22, halo: '#f3e4c8' }); T(g, q[0], q[1] + 32, 'b', { sz: 22, halo: '#f3e4c8' }); T(g, l[0] - 18, l[1] + 6, 'b', { sz: 22, halo: '#f3e4c8' }); T(g, l2[0] - 18, l2[1] + 6, 'a', { sz: 22, halo: '#f3e4c8' }); }
          go.innerHTML = e > .5 ? '처음으로 되돌리기' : '삼각형 옮기기';
          M.clear(info).append(e < .02 ? pill('', '큰 정사각형 안에 똑같은 직각삼각형 4개를 놓았어요. 남은 부분은 한 변이 빗변 c인 정사각형이라 넓이가 <b>c²</b>이에요.') : e > .98 ? pill('ok', '삼각형을 밀어서 옮겼을 뿐인데 남은 부분이 <b>a²</b>과 <b>b²</b>으로 바뀌었어요. 큰 정사각형과 삼각형 4개는 그대로이므로 <b>c² = a² + b²</b>이에요.') : pill('', '삼각형은 돌리지 않고 밀기만 해요. 남은 부분의 넓이는 변할까요?'));
        }
        drawB(); draw(); b.append(two(wrap(svg), h('div', { class: 'g7-side' }, h('div', { class: 'g7-btns' }, go), sl.el, bd, info)));
      }
      el.append(tabs, box); water(box);
      return () => mv.stop();
    },
  });

  /* ================= 8. 매듭 줄과 작업 카드 ================= */
  const TRI8 = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
  M.reg('g2u7a8', {
    unit: U, sec: 4, order: 2, page: 221, kind: 'game', title: '매듭 줄 하나로 운동장에 직각 그리기',
    scene: { icon: '⊿', tag: '체육대회 준비', html: '운동장에 경기장 선을 그려야 하는데 큰 직각자가 없어요. 대신 <b>같은 간격으로 매듭을 지은 줄</b>이 있어요. 세 사람이 매듭 세 곳을 잡고 팽팽하게 당기면 삼각형이 만들어져요.', q: '몇 칸, 몇 칸, 몇 칸으로 잡아야 정확한 직각이 될까?' },
    concept: '<ul><li>세 변의 길이가 a, b, c인 삼각형에서 <b>a² + b² = c²</b>이 성립하면 빗변의 길이가 c인 <b>직각삼각형</b>이에요. 가장 긴 변의 길이의 제곱과 나머지 두 변의 길이의 제곱의 합을 비교해요.</li><li>직각삼각형에서 두 변의 길이를 알면 나머지 한 변의 길이를 구할 수 있어요. 예를 들어 x² = 100이고 x &gt; 0이면 10² = 100이므로 x = 10이에요.</li></ul>',
    notes: { ask: ['12칸 줄로 만들 수 있는 삼각형은 모두 몇 가지일까요?', '세 변 중 어느 변을 빗변 자리에 두고 비교해야 하나요?', '3, 4, 5를 똑같이 2배로 늘려도 직각이 되는 까닭은 무엇일까요?'], err: ['가장 긴 변이 아닌 변을 c로 놓고 비교함', '빗변을 알고 있을 때도 두 제곱을 더함'], min: 15 },
    mount(el) {
      const box = h('div'), mv = mover(); const tabs = M.seg([{ label: '① 매듭 줄로 직각 만들기', value: 0 }, { label: '② 직각 작업 카드', value: 1 }], 0, (v) => { mv.stop(); M.clear(box); (v ? cards : rope)(box); }); tabs.classList.add('g7-tabs');
      function rope(b) {
        let N = 12, a = 4, d = 4, tried = new Map(), found = new Set(); const svg = M.svg(760, 430), info = h('div'), tb = h('table', { class: 'g7-t' });
        BG(svg, 760, 430, '', '', AR.mat.soil('#dcbb88')); const kids = [['jiu', 46, .7], ['minjun', 716, -.7]].map(([n, x, l]) => { const q = s('g', { transform: 'translate(' + x + ',416)' }), w = AR.PEOPLE[n]({ h: 122, pose: 'hold', look: l }); q.append(w); svg.append(q); return w; }); for (let i = 0; i < 60; i++) svg.append(s('circle', { cx: (i * 137) % 760, cy: (i * 89) % 430, r: 1.5 + i % 3, fill: '#a98552', opacity: .35, 'data-d3': 1 })); const g = s('g'); svg.append(g);
        const lim = () => N - 2; const sa = M.slider({ label: '변 BC', min: 1, max: 10, value: a, fmt: (v) => v + '칸', onInput: (v) => { a = v; fix(0); draw(); } }), sb = M.slider({ label: '변 CA', min: 1, max: 10, value: d, fmt: (v) => v + '칸', onInput: (v) => { d = v; fix(1); draw(); } });
        const fix = (w) => { if (a + d > N - 1) { if (w) { a = N - 1 - d; sa.set(a); } else { d = N - 1 - a; sb.set(d); } } };
        const nb = h('div', { class: 'g7-btns' }); const drawN = () => { M.clear(nb).append(h('b', null, '줄 전체'), ...[12, 24, 30, 40].map((v) => M.btn(v + '칸' + (found.has(v) ? ' ✓' : ''), () => { N = v; a = Math.round(v / 3); d = Math.round(v / 3); sa.input.max = sb.input.max = v - 2; sa.set(a); sb.set(d); tried = new Map(); M.clear(info); drawN(); draw(); }, 'sm' + (v === N ? ' primary' : '')))); };
        const okTri = () => { const c = N - a - d; return a + d > c && a + c > d && d + c > a; };
        function draw() {
          M.clear(g); const c = N - a - d, ok = okTri();
          if (!ok) { const L = 640, u = L / N; let x = 60; [[a, BLUE], [d, GREEN], [c, RED]].forEach(([n, col]) => { g.append(line([x, 215], [x + n * u, 215], { stroke: col, 'stroke-width': 9 })); for (let i = 0; i <= n; i++) g.append(s('circle', { cx: x + i * u, cy: 215, r: 6, fill: '#d3edff', stroke: '#7a5327', 'stroke-width': 2 })); T(g, x + n * u / 2, 190, n + '칸', { c: col, halo: '#f6e7c9' }); x += n * u; }); T(g, 380, 290, '한 변이 너무 길어서 삼각형이 되지 않아요', { sz: 24, halo: '#f6e7c9' }); M.clear(info).append(pill('no', '가장 긴 변은 나머지 두 변의 길이의 합보다 짧아야 해요.')); return; }
          const x = (a * a + d * d - c * c) / (2 * a), y = Math.sqrt(d * d - x * x); /* C 원점, B (a,0), A (x,y) */
          const x0 = Math.min(0, x), x1 = Math.max(a, x), k = Math.min(520 / (x1 - x0), 300 / y, 72), ox = 380 - (x0 + x1) / 2 * k, oy = 215 + y * k / 2; const C = [ox, oy], B = [ox + a * k, oy], A = [ox + x * k, oy - y * k];
          g.append(poly([A, B, C], { fill: '#f3f9fe', opacity: .5 }));
          const seg = (p, q, n, col) => { g.append(line([p[0] + 3, p[1] + 7], [q[0] + 3, q[1] + 7], { stroke: '#122a49', 'stroke-width': 9, opacity: .28, filter: 'url(#jm-blur)' }), line(p, q, { stroke: M.mixColor(col, '#000000', .3), 'stroke-width': 9 }), line(p, q, { stroke: M.mixColor(col, '#ffffff', .4), 'stroke-width': 4, 'stroke-dasharray': '7 5' })); for (let i = 1; i < n; i++) { const m = mid(p, q, i / n); g.append(s('circle', { cx: m[0], cy: m[1], r: N > 24 ? 5 : 7, fill: '#f0dcb2', stroke: '#7a5327', 'stroke-width': 2 })); } };
          seg(C, B, a, BLUE); seg(C, A, d, GREEN); seg(A, B, c, RED);
          const ctr = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], lab = (p, q, t, col) => { const m = mid(p, q), v = [m[0] - ctr[0], m[1] - ctr[1]]; let nx = -(q[1] - p[1]), ny = q[0] - p[0]; const L = Math.hypot(nx, ny); nx /= L; ny /= L; if (nx * v[0] + ny * v[1] < 0) { nx = -nx; ny = -ny; } T(g, m[0] + nx * 42, m[1] + ny * 28 + 8, t, { c: col, sz: 22, halo: '#f6e7c9' }); };
          lab(C, B, a + '칸', '#123f94'); lab(C, A, d + '칸', '#0a5e3e'); lab(A, B, c + '칸', '#8f1d18');
          const nm = [['A', A], ['B', B], ['C', C]]; nm.forEach(([t, p]) => { const v = [p[0] - ctr[0], p[1] - ctr[1]], L = Math.hypot(...v) || 1; g.append(s('circle', { cx: p[0], cy: p[1], r: 13, fill: '#e8863a', stroke: '#fff', 'stroke-width': 2 })); T(g, p[0] + v[0] / L * 34, p[1] + v[1] / L * 30 + 7, t, { sz: 22, halo: '#f6e7c9' }); });
        }
        function check() {
          if (!okTri()) return M.cheer('삼각형이 되지 않아요', 'bad'); const c = N - a - d, q = [a, d, c].sort((x, y) => x - y), l = q[0] ** 2 + q[1] ** 2, r = q[2] ** 2, ok = l === r; tried.set(q.join(','), [q, l, r]);
          M.clear(info).append(ok ? pill('ok', '<b>' + q.join(', ') + '</b>에서 ' + q[0] + '² + ' + q[1] + '² = ' + l + ', ' + q[2] + '² = ' + r + jo(r, '이에요', '예요') + '. 두 값이 같으니 <b>직각</b>이에요!') : pill('no', q[0] + '² + ' + q[1] + '² = ' + l + ', ' + q[2] + '² = ' + r + jo(r, '이에요', '예요') + '. 두 값이 달라서 직각이 아니에요.'));
          if (ok) { found.add(N); M.cheer('직각 완성!'); drawN(); winAt(svg, 380, 215, 200); kids.forEach((k) => { k.pose('cheer').face('happy'); setTimeout(() => k.isConnected && k.pose('hold').face('smile'), 1500); }); } else M.cheer('직각이 아니에요', 'bad'); drawT();
        }
        const drawT = () => { M.clear(tb).append(h('tr', null, h('th', null, '세 변'), h('th', null, '짧은 두 변의 제곱의 합'), h('th', null, '긴 변의 제곱'))); [...tried.values()].slice(-4).forEach(([q, l, r]) => tb.append(h('tr', null, h('td', null, q.join(', ')), h('td', null, l), h('td', { class: l === r ? 'hit' : 'off' }, r)))); tb.style.display = tried.size ? '' : 'none'; };
        drawN(); sa.input.max = sb.input.max = N - 2; draw(); drawT(); b.append(two(wrap(svg), h('div', { class: 'g7-side' }, nb, sa.el, sb.el, h('div', { class: 'muted' }, '나머지 칸은 저절로 변 AB가 돼요.'), M.btn('직각인지 확인하기', check, 'primary'), info, tb)));
        const od = drawN;
      }
      function cards(b) {
        let i = 0, ok = 0, cur = null, first = true, done = false; const svg = M.svg(760, 400), stat = h('div', { class: 'g7-stat' }), q = h('div', { class: 'g7-ask' }), fb = h('div'), inp = h('input', { inputmode: 'numeric', 'aria-label': '답' }), unit = h('span');
        const g = s('g'); svg.append(g); let deck = [];
        const KIND = {
          ladder: (a, d, c) => ({ q: '길이가 ' + c + ' m인 사다리를 벽에서 ' + a + ' m 떨어진 곳에 세웠어요. 사다리 끝은 땅에서 몇 m 높이에 닿을까요?', n: d, ex: c + '² − ' + a + '² = ' + c * c + ' − ' + a * a + ' = ' + d * d + ' = ' + d + '²이므로 ' + d + ' m예요.', draw: () => wallPic(a, d, c, '? m') }),
          walk: (a, d, c) => ({ q: '가로 ' + d * 10 + ' m, 세로 ' + a * 10 + ' m인 직사각형 잔디밭이 있어요. 가장자리를 따라 걷지 않고 비스듬한 길로 가면 몇 m를 걸을까요?', n: c * 10, ex: (a * 10) + '² + ' + (d * 10) + '² = ' + (c * 10) + '²이므로 ' + c * 10 + ' m예요. 가장자리로 가면 ' + (a + d) * 10 + ' m이니 ' + (a + d - c) * 10 + ' m를 덜 걸어요.', draw: () => lawnPic(a * 10, d * 10) }),
          kite: (a, d, c) => ({ q: '운동장 말뚝에 묶은 팽팽한 연줄의 길이가 ' + c + ' m이고, 연은 말뚝에서 ' + a + ' m 떨어진 곳의 바로 위에 있어요. 연의 높이는 몇 m일까요?', n: d, ex: c + '² − ' + a + '² = ' + d * d + ' = ' + d + '²이므로 ' + d + ' m예요.', draw: () => kitePic(a, d, c) }),
        };
        const sky = () => { const who = s('g', { transform: 'translate(706,392)' }); who.append(AR.PEOPLE.seoa({ h: 104, look: -.7, pose: done || !cur ? 'cheer' : 'think', face: done || !cur ? 'happy' : 'think' })); g.append(AR.scene('school', { w: 760, h: 400, ground: 330, seed: 6, trees: 2, clouds: 3 }), s('rect', { x: 0, y: 340, width: 760, height: 60, fill: AR.mat.soil('#c9a873') }), who); };
        const sz = (a, d) => Math.min(270 / d, 400 / a);
        function wallPic(a, d, c, un) { sky('#cfe6f4'); const k = sz(a, d), x = 250, y = 340, X = x + a * k, Y = y - d * k; g.append(M.d3.box(x - 110, 40, 110, 300, 0, '#cf8f6c')); for (let r = 0; r < 10; r++) for (let m = 0; m < 3; m++) g.append(s('rect', { x: x - 108 + m * 36 + (r % 2 && m ? 9 : 0), y: 44 + r * 30, width: r % 2 && m === 2 ? 25 : r % 2 && !m ? 41 : 32, height: 25, rx: 2, fill: M.d3.face(m % 2 ? '#d99a78' : '#c98662'), opacity: .85 })); g.append(poly([[x, y], [X, y], [x, Y]], { fill: '#fff', opacity: .3 })); const v = [X - x, y - Y], L = Math.hypot(...v), n = [v[1] / L * 11, -v[0] / L * 11]; g.append(line([x + 14, y + 6], [X + 14, y + 6], { stroke: '#122a49', 'stroke-width': 8, opacity: .25, filter: 'url(#jm-blur)' })); [-1, 1].forEach((sg) => g.append(line([x + n[0] * sg + 5, Y + n[1] * sg + 3], [X + n[0] * sg, y + n[1] * sg], { stroke: M.mixColor('#c98a2e', '#000000', .1), 'stroke-width': 7 }), line([x + n[0] * sg + 5, Y + n[1] * sg + 2], [X + n[0] * sg, y + n[1] * sg - 1], { stroke: '#ffd98f', 'stroke-width': 2 }))); for (let i = 1; i < 12; i++) { const m = mid([x + 5, Y + 3], [X, y], i / 12); g.append(line([m[0] - n[0], m[1] - n[1]], [m[0] + n[0], m[1] + n[1]], { stroke: '#a86f1f', 'stroke-width': 5 })); }
          angMark(g, [x, y], [X, y], [x, Y], 24, RED); T(g, (x + X) / 2, y + 34, a + ' m', { sz: 24, halo: '#f3e3c0' }); T(g, (x + X) / 2 + 36, (y + Y) / 2 - 8, c + ' m', { sz: 24, a: 'start' }); T(g, x - 16, (y + Y) / 2, done ? d + ' m' : '? m', { sz: 26, a: 'end', c: '#8f1d18' }); }
        function kitePic(a, d, c) { sky('#bfe0f3'); const k = sz(a, d), x = 380 - a * k / 2, y = 340, X = x + a * k, Y = y - d * k; g.append(poly([[x, y], [X, y], [X, Y]], { fill: '#fff', opacity: .28 }), line([X, y], [X, Y], { stroke: '#8f1d18', 'stroke-width': 3, 'stroke-dasharray': '9 7' }), line([x, y], [X, Y], { stroke: '#5a4024', 'stroke-width': 3 }), s('rect', { x: x - 6, y: y - 18, width: 12, height: 26, rx: 3, fill: M.d3.cyl('#8a5a34') }), M.d3.shadow(X, y + 14, 34, 8, .25));
          g.append(poly([[X, Y - 40], [X + 30, Y], [X, Y + 34], [X - 30, Y]], { fill: M.d3.face('#e8604e'), stroke: '#fff', 'stroke-width': 3, filter: 'url(#jm-sh-lg)' }), poly([[X, Y - 40], [X + 30, Y], [X, Y]], { fill: '#fff', opacity: .3 }), s('path', { d: 'M' + X + ',' + (Y + 34) + ' q18,16 0,30 q-18,14 0,28', fill: 'none', stroke: '#e8a12e', 'stroke-width': 4 })); angMark(g, [X, y], [x, y], [X, Y], 24, RED); T(g, (x + X) / 2, y + 36, a + ' m', { sz: 24, halo: '#f3e3c0' }); T(g, (x + X) / 2 - 18, (y + Y) / 2 - 14, c + ' m', { sz: 24, a: 'end' }); T(g, X + 18, (y + Y) / 2 + 40, done ? d + ' m' : '? m', { sz: 26, a: 'start', c: '#8f1d18' }); }
        function lawnPic(a, d) { g.append(s('rect', { x: 0, y: 0, width: 760, height: 400, fill: AR.mat.paper('#dde8f0') }), s('rect', { x: 0, y: 0, width: 760, height: 400, fill: 'url(#ja-vig)' })); const k = Math.min(520 / d, 250 / a), w = d * k, hh = a * k, x = 380 - w / 2, y = 195 - hh / 2; g.append(s('rect', { x: x + 5, y: y + 10, width: w, height: hh, rx: 4, fill: '#0d1e35', opacity: .3, filter: 'url(#jm-blur)' }), s('rect', { x, y: y + 8, width: w, height: hh, fill: '#3f6f35' }), s('rect', { x, y, width: w, height: hh, fill: AR.mat.grass('#7fc46c') })); for (let i = 0; i < 40; i++) g.append(line([x + 14 + (i * 97) % (w - 28), y + 14 + (i * 53) % (hh - 28)], [x + 17 + (i * 97) % (w - 28), y + 6 + (i * 53) % (hh - 28)], { stroke: '#4f8f43', 'stroke-width': 3 })); g.append(line([x, y + hh], [x + w, y], { stroke: '#a98552', 'stroke-width': 24 }), line([x, y + hh], [x + w, y], { stroke: '#ecd6a6', 'stroke-width': 17 }), line([x, y + hh], [x + w, y], { stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '9 7' })); angMark(g, [x + w, y + hh], [x, y + hh], [x + w, y], 26, RED); [[x, y + hh, '출발'], [x + w, y, '도착']].forEach(([p, r, t], i) => { g.append(s('circle', { cx: p, cy: r, r: 12, fill: i ? RED : BLUE })); T(g, p + (i ? 20 : -20), r + (i ? -10 : 24), t, { sz: 19, a: i ? 'start' : 'end', halo: '#eef5fa' }); }); T(g, x + w / 2, y + hh + 40, d + ' m', { sz: 24, halo: '#eef5fa' }); T(g, x + w + 16, y + hh / 2 + 8, a + ' m', { sz: 24, a: 'start', halo: '#eef5fa' }); T(g, x + w / 2 - 10, y + hh / 2 - 26, done ? cur.n + ' m' : '? m', { sz: 26, c: '#8f1d18' }); }
        const start = () => { const tr = M.shuffle(TRI8), ks = M.shuffle(['ladder', 'walk', 'kite', 'ladder', 'walk']); deck = ks.map((k, n) => { let [a, d, c] = tr[n]; if (k !== 'walk' && Math.random() < .5 && d / a < 1.6) [a, d] = [d, a]; return KIND[k](a, d, c); }); i = 0; ok = 0; round(); };
        const nextB = M.btn('다음 카드 ▶', () => { i++; round(); }, 'primary');
        function round() { M.clear(g); M.clear(fb); inp.value = ''; first = true; done = false; if (i >= deck.length) { cur = null; stat.innerHTML = '작업 끝!'; q.textContent = '카드 ' + deck.length + '장 중 ' + ok + '장을 한 번에 해결했어요.'; sky('#cfe6f4'); T(g, 380, 190, '직각 작업반, 수고했어요!', { sz: 32 }); fb.append(M.btn('새 카드로 다시', start, 'primary')); row.style.display = 'none'; return; } row.style.display = ''; cur = deck[i]; q.textContent = cur.q; stat.innerHTML = '<span>' + (i + 1) + ' / ' + deck.length + '번째 카드</span><span>한 번에 해결 <b>' + ok + '</b></span>'; cur.draw(); }
        function check() { if (!cur || done) return; const v = parseFloat(inp.value); if (!isFinite(v)) return M.cheer('답을 숫자로 적어 주세요', 'bad'); if (v === cur.n) { done = true; if (first) ok++; M.cheer('정답!'); M.clear(g); cur.draw(); winAt(svg, 380, 190, 190); stat.querySelector('b').textContent = ok; M.clear(fb).append(pill('ok', cur.ex), h('div', { class: 'ctrls' }, nextB)); } else { first = false; M.cheer('다시 생각해 봐요', 'bad'); M.clear(fb).append(pill('no', '직각이 어디인지 찾고, 빗변이 주어졌는지 구해야 하는지부터 살펴보세요.')); } }
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
        const row = h('div', { class: 'g7-in' }, '답', inp, 'm', M.btn('확인', check, 'primary'), M.btn('풀이 보기', () => { if (!cur || done) return; first = false; done = true; M.clear(g); cur.draw(); M.clear(fb).append(pill('', cur.ex), h('div', { class: 'ctrls' }, nextB)); }, 'ghost'));
        b.append(two(wrap(svg), h('div', { class: 'g7-side' }, stat, q, row, fb))); start();
      }
      el.append(tabs, box); rope(box);
      return () => mv.stop();
    },
  });

  /* ================= 9. 보스 퀴즈 ================= */
  const figOf = (w, hh, f) => { const v = s('svg', { viewBox: '0 0 ' + w + ' ' + hh, xmlns: 'http://www.w3.org/2000/svg', class: 'g7-fig', width: '100%' }); M.d3.ensure(); f(v); return '<div class="g7-fig" style="max-width:' + w + 'px">' + v.outerHTML + '</div>'; };
  const quiz = () => [
    { q: '다음 중 두 도형이 <b>항상</b> 닮은 도형인 것은?', choices: ['두 직사각형', '두 이등변삼각형', '두 정오각형', '두 마름모'], a: 2, ex: '정오각형은 각의 크기가 모두 정해져 있고 변의 길이가 모두 같아서, 크기만 다르고 모양은 항상 같아요.' },
    { q: '△ABC ∽ △DEF일 때, EF의 길이는?', fig: figOf(440, 210, (g) => { const p = [[70, 60], [30, 165], [170, 165]], q = [[280, 22], [220, 180], [430, 180]]; plate(g, p, '#3b78d8'); plate(g, q, '#d98a1f'); T(g, 24, 112, '6 cm', { sz: 18 }); T(g, 100, 193, '8 cm'); T(g, 226, 96, '9 cm'); T(g, 325, 207, '? cm', { c: RED }); [['A', 70, 48], ['B', 14, 172], ['C', 186, 172], ['D', 296, 20], ['E', 203, 186], ['F', 432, 170]].forEach(([t, x, y]) => T(g, x, y, t, { sz: 18 })); }), choices: ['11 cm', '12 cm', '13 cm', '14 cm'], a: 1, ex: '닮음비가 6 : 9 = 2 : 3이므로 8 : EF = 2 : 3, EF = 12 cm예요.' },
    { q: '두께가 같은 두 원 모양 피자의 지름이 각각 20 cm, 30 cm일 때, 넓이의 비는?', fig: figOf(420, 180, (g) => { [[110, 106, 50], [290, 94, 75]].forEach(([x, y, r]) => { g.append(s('circle', { cx: x + 3, cy: y + 8, r, fill: '#7a4a1c' }), s('circle', { cx: x, cy: y, r, fill: M.d3.ball('#d99a4a') }), s('circle', { cx: x, cy: y, r: r * .86, fill: M.d3.ball('#f3c04f') })); [[0, -.5], [.45, .1], [-.42, .2], [.1, .55], [-.3, -.3]].forEach(([a, b]) => g.append(s('circle', { cx: x + a * r, cy: y + b * r, r: r * .13, fill: M.d3.ball('#c43d2c') }))); }); }), choices: ['4 : 9', '2 : 3', '8 : 27', '1 : 2'], a: 0, ex: '닮음비가 20 : 30 = 2 : 3이므로 넓이의 비는 2² : 3² = 4 : 9예요.' },
    { q: '모양이 같은 두 컵의 닮음비가 1 : 3이에요. 작은 컵의 부피가 20 mL일 때, 큰 컵의 부피는?', choices: ['60 mL', '180 mL', '360 mL', '540 mL'], a: 3, ex: '부피의 비는 1³ : 3³ = 1 : 27이므로 20 × 27 = 540 (mL)예요.' },
    { q: '두 삼각형이 닮음임을 알 수 있는 조건은?', fig: figOf(440, 200, (g) => { const p = place(triAA(50, 60, 6), 0, false, 105, 100, 150), q = place(triAA(50, 60, 9), 165, false, 320, 100, 190); plate(g, p, '#3b78d8'); triLabels(g, p, null, [50, 60, 0]); plate(g, q, '#d98a1f'); triLabels(g, q, null, [50, 0, 70]); }), choices: ['SSS 닮음', 'SAS 닮음', 'AA 닮음', '닮음인지 알 수 없다'], a: 2, ex: '왼쪽 삼각형의 나머지 한 각은 180° − 50° − 60° = 70°예요. 두 쌍의 각(50°, 70°)이 각각 같으므로 AA 닮음이에요.' },
    { q: '길이가 1 m인 막대의 그림자가 0.8 m일 때, 같은 시각에 나무의 그림자는 6 m였어요. 나무의 높이는?', choices: ['4.8 m', '7.5 m', '6.8 m', '8 m'], a: 1, ex: '1 : (나무의 높이) = 0.8 : 6이므로 0.8 × (나무의 높이) = 6, 나무의 높이는 7.5 m예요.' },
    { q: 'l ∥ m ∥ n일 때, x의 값은?', fig: figOf(420, 210, (g) => { [[30, 'l'], [94, 'm'], [190, 'n']].forEach(([y, t]) => { g.append(s('rect', { x: 34, y: y - 4, width: 350, height: 8, rx: 3, fill: M.d3.face('#b98550') })); T(g, 18, y + 7, t); }); g.append(line([150, 14], [106, 204], { stroke: BLUE, 'stroke-width': 6 }), line([236, 14], [354, 204], { stroke: RED, 'stroke-width': 6 })); T(g, 100, 70, '4 cm', { c: '#123f94' }); T(g, 84, 150, '6 cm', { c: '#123f94' }); T(g, 308, 68, '6 cm', { c: '#8f1d18' }); T(g, 368, 146, 'x cm', { c: '#8f1d18' }); }), choices: ['9', '8', '10', '7.5'], a: 0, ex: '4 : 6 = 6 : x이므로 4x = 36, x = 9예요.' },
    { q: '점 G는 △ABC의 무게중심이고 AD는 중선이에요. AD = 15 cm일 때, AG의 길이는?', fig: figOf(380, 220, (g) => { const A = [150, 26], B = [50, 190], C = [330, 190], D = mid(B, C), G = mid(A, D, 2 / 3); plate(g, [A, B, C], '#3b8fb0'); g.append(line(A, D, { stroke: RED, 'stroke-width': 4 }), s('circle', { cx: G[0], cy: G[1], r: 7, fill: '#112135' })); T(g, 150, 18, 'A', { sz: 18 }); T(g, 34, 198, 'B', { sz: 18 }); T(g, 348, 198, 'C', { sz: 18 }); T(g, D[0], 216, 'D', { sz: 18, c: RED }); T(g, G[0] + 22, G[1] + 4, 'G'); }), choices: ['5 cm', '7.5 cm', '9 cm', '10 cm'], a: 3, ex: 'AG : GD = 2 : 1이므로 AG = 15 × ' + fr(2, 3) + ' = 10 (cm)예요.' },
    { q: '세 변의 길이가 다음과 같은 삼각형 중에서 직각삼각형인 것은?', choices: ['4, 5, 6', '6, 7, 9', '5, 12, 13', '7, 8, 10'], a: 2, ex: '5² + 12² = 25 + 144 = 169 = 13²이에요. 나머지는 41 ≠ 36, 85 ≠ 81, 113 ≠ 100이에요.' },
    { q: '길이가 10 m인 사다리의 아래쪽 끝을 벽에서 6 m 떨어진 곳에 놓았어요. 사다리의 위쪽 끝은 땅에서 몇 m 높이에 닿을까요?', fig: figOf(340, 220, (g) => { g.append(s('rect', { x: 0, y: 192, width: 340, height: 28, fill: M.d3.face('#b99a62') }), M.d3.box(50, 10, 50, 182, 0, '#cf8f6c')); g.append(line([102, 48], [212, 192], { stroke: '#8a5a1c', 'stroke-width': 10 }), line([102, 46], [212, 190], { stroke: '#f3c878', 'stroke-width': 4 })); angMark(g, [100, 192], [212, 192], [100, 48], 20, RED); T(g, 156, 213, '6 m', { halo: '#d9c08c' }); T(g, 172, 112, '10 m', { a: 'start' }); T(g, 40, 126, '? m', { a: 'end', c: RED }); }), choices: ['7 m', '8 m', '9 m', '4 m'], a: 1, ex: '10² − 6² = 100 − 36 = 64 = 8²이므로 8 m예요.' },
  ];
  M.reg('g2u7a9', {
    unit: U, sec: 5, order: 1, page: 225, kind: 'quiz', title: 'Ⅶ단원 보스 퀴즈: 닮음과 피타고라스',
    scene: { icon: '★', tag: '단원 마무리', html: '사진 확대, 초콜릿 상자, 그림자, 리본 등분, 삼각형 접시, 물통까지. 이번 단원에서 만난 장면이 문제로 다시 나와요.', q: '모두 한 번에 맞힐 수 있을까?' },
    concept: '<ul><li>닮음비가 m : n이면 넓이의 비는 m² : n², 부피의 비는 m³ : n³</li><li>삼각형의 닮음 조건: SSS 닮음, SAS 닮음, AA 닮음</li><li>평행선 사이의 선분의 길이의 비는 같아요.</li><li>무게중심은 중선을 꼭짓점으로부터 2 : 1로 나눠요.</li><li>직각삼각형에서 a² + b² = c² (c는 빗변의 길이)</li></ul>',
    notes: { ask: ['틀린 문제는 어느 활동의 장면과 이어지나요?', '넓이의 비를 써야 할 때와 닮음비를 써야 할 때를 어떻게 구별하나요?'], err: ['넓이나 부피를 물었는데 닮음비로 답함', '무게중심에서 짧은 쪽(GD)과 긴 쪽(AG)을 바꿔 답함'], min: 15 },
    mount(el) { el.append(M.quiz(quiz())); },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand, K = M.pick;
  if (M.genBank) M.genBank[U] = [
    () => { const [m, n] = K([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), k = R(2, 6); return { q: '닮음비가 ' + m + ' : ' + n + '인 두 삼각형에서 작은 삼각형의 한 변의 길이가 ' + m * k + ' cm일 때, 큰 삼각형의 대응변의 길이는 몇 cm인가?', n: n * k }; },
    () => { const k = R(2, 5), a = R(2, 9); return { q: '닮음비가 1 : ' + k + '인 두 삼각형에서 작은 삼각형의 넓이가 ' + a + ' cm²일 때, 큰 삼각형의 넓이는 몇 cm²인가?', n: a * k * k }; },
    () => { const k = R(2, 3), a = R(2, 9); return { q: '닮음비가 1 : ' + k + '인 두 직육면체에서 작은 직육면체의 부피가 ' + a + ' cm³일 때, 큰 직육면체의 부피는 몇 cm³인가?', n: a * k * k * k }; },
    () => { const b = R(2, 3), sh = R(1, 4) * 1, k = R(4, 9); return { q: '길이가 ' + b + ' m인 막대의 그림자가 ' + sh + ' m일 때, 같은 시각에 건물의 그림자는 ' + sh * k + ' m이다. 건물의 높이는 몇 m인가?', n: b * k }; },
    () => { const a = R(2, 5), b = a + R(1, 4), k = R(2, 4); return { q: '세 평행선 l, m, n이 두 직선과 만난다. 한 직선에서 잘린 두 선분의 길이가 차례로 ' + a + ' cm, ' + b + ' cm이고, 다른 직선에서는 차례로 ' + a * k + ' cm, x cm일 때, x의 값은?', n: b * k }; },
    () => { const k = R(3, 12); return { q: '점 G가 삼각형 ABC의 무게중심이고 중선 AD의 길이가 ' + 3 * k + ' cm일 때, AG의 길이는 몇 cm인가?', n: 2 * k }; },
    () => { const [a, b, c] = K([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]); return { q: '직각을 낀 두 변의 길이가 ' + a + ' cm, ' + b + ' cm인 직각삼각형의 빗변의 길이는 몇 cm인가?', n: c }; },
    () => { const [a, b, c] = K([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25]]); return { q: '빗변의 길이가 ' + c + ' cm이고 다른 한 변의 길이가 ' + b + ' cm인 직각삼각형에서 나머지 한 변의 길이는 몇 cm인가?', n: a }; },
  ];
  if (M.detectCases) M.detectCases.push(
    [U, '닮음비가 2 : 3인 두 삼각형에서 작은 삼각형의 넓이가 20 cm²일 때, 큰 삼각형의 넓이 구하기', ['닮음비가 2 : 3이므로 넓이의 비도 2 : 3이다', '큰 삼각형의 넓이를 x cm²라 하면 20 : x = 2 : 3', 'x = 30이므로 30 cm²'], 0, '넓이의 비는 닮음비와 달라요. 가로와 세로가 함께 커지므로 2² : 3²이에요.', '20 : x = 4 : 9이므로 x = 45, 45 cm²'],
    [U, '△ABC에서 BC ∥ DE이고 AD = 4 cm, DB = 2 cm, BC = 9 cm일 때, DE의 길이 구하기 (점 D는 AB 위, 점 E는 AC 위에 있다)', ['BC ∥ DE이므로 △ABC ∽ △ADE', 'BC : DE = DB : AD = 2 : 4', '9 : DE = 1 : 2이므로 DE = 18 cm'], 1, 'BC의 대응변은 DE이고, AB의 대응변은 AD예요. DB는 △ADE의 변이 아니에요.', 'BC : DE = AB : AD = 6 : 4 = 3 : 2이므로 DE = 6 cm'],
    [U, '빗변의 길이가 13 cm, 다른 한 변의 길이가 5 cm인 직각삼각형에서 나머지 한 변의 길이 구하기', ['나머지 한 변의 길이를 x cm라 하고 피타고라스 정리를 쓴다', 'x² = 13² + 5²', 'x² = 194'], 1, '13 cm가 빗변이므로 5² + x² = 13²이에요. 빗변을 알 때는 제곱을 빼야 해요.', 'x² = 13² − 5² = 144 = 12²이므로 12 cm'],
    [U, '점 G가 △ABC의 무게중심이고 중선 AD의 길이가 18 cm일 때, GD의 길이 구하기', ['무게중심은 중선을 꼭짓점으로부터 2 : 1로 나누므로 AG : GD = 2 : 1', 'GD = ' + fr(1, 3) + ' × AD', '= ' + fr(1, 3) + ' × 18 = 6이므로 6 cm'], -1, '꼭짓점에서 먼 쪽인 GD가 전체의 ' + fr(1, 3) + '이에요. 모두 맞아요.', '6 cm']);
  if (M.raidBank) M.raidBank.push(
    [U, '닮음비가 3 : 5인 두 정사각형의 넓이의 비는?', ['3 : 5', '9 : 25', '27 : 125', '6 : 10'], 1],
    [U, '두 쌍의 대응각의 크기가 각각 같을 때의 삼각형의 닮음 조건은?', ['SSS 닮음', 'SAS 닮음', 'ASA 닮음', 'AA 닮음'], 3],
    [U, '삼각형의 두 변의 중점을 이은 선분의 길이가 7 cm일 때, 나머지 한 변의 길이는?', ['14 cm', '3.5 cm', '7 cm', '21 cm'], 0],
    [U, '직각을 낀 두 변의 길이가 6 cm, 8 cm인 직각삼각형의 빗변의 길이는?', ['14 cm', '12 cm', '10 cm', '9 cm'], 2]);
  if (M.gradeTasks) M.gradeTasks.push({ u: U, q: '길이가 1.5 m인 막대를 지면에 수직으로 세웠더니 그림자가 2 m였다. 같은 시각에 건물의 그림자가 24 m일 때, 건물의 높이를 구하고 그 과정을 쓰시오.', a: ['막대와 그림자, 건물과 그림자가 이루는 두 직각삼각형은 서로 닮음이다.', '건물의 높이를 x m라 하면 1.5 : 2 = 24 : x', '1.5x = 48이므로 x = 32', '답: 32 m'],
    c: [['두 직각삼각형이 닮음인 까닭을 닮음 조건으로 설명했다', 2, 0, '닮음이라고만 썼어요. 직각이 같고 햇빛이 지면과 이루는 각이 같으므로 AA 닮음이라고 밝혀야 해요.'], ['대응변의 길이의 비로 비례식을 바르게 세웠다', 2, 0, '막대의 높이의 대응변은 건물의 높이예요. 1.5 : x = 2 : 24로 세워야 해요.'], ['세운 비례식을 바르게 풀고 단위를 썼다', 1, 1, '세운 식의 계산은 맞아요. 바른 식이라면 2x = 36, x = 18이므로 18 m예요.']] });
})();
