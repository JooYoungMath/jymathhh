/* 중학교 2학년 Ⅱ. 식의 계산 : 접고, 묶고, 지우고, 나누며 식의 규칙을 찾는 활동 */
(function () {
  const { h, s, fr } = M;
  const U = 'g2u2', A3 = M.art, later = (ms, el, fn) => setTimeout(() => { if (el.isConnected) fn(); }, A3.quiet() ? 0 : ms);
  const INK = '#112135', SUB = '#4b6377', CA = '#c8452f', CB = '#2a62d4', CG = '#0f7f55', CV = '#7446c9';
  const R = M.rand, P = M.pick, mn = M.minus;
  /* 거듭제곱: 지수가 1이면 밑만 */
  const E = (b, e) => (String(e) === '1' ? String(b) : b + '<sup>' + e + '</sup>');
  /* 받침에 맞는 조사 (숫자를 읽는 소리 기준) */
  const jong = (n) => { const d = String(Math.abs(n)).slice(-1); return '013678'.includes(d); };
  const jo = (n, a, b) => n + (jong(n) ? a : b);
  /* 단항식: c는 계수, v는 [문자, 지수] 목록 */
  const mono = (c, v) => { const t = v.filter((x) => x[1] > 0).map((x) => E(x[0], x[1])).join(''); const a = Math.abs(c); return (c < 0 ? '−' : '') + (t && a === 1 ? '' : a) + t; };
  const par = (t) => (/^−/.test(t) ? '(' + t + ')' : t);
  /* SVG 글자: ^{..} 는 위첨자 */
  const tx = (x, y, str, o = {}) => {
    const sz = o.sz || 20, t = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': sz, 'font-weight': o.w || 800, fill: o.c || INK, 'pointer-events': 'none', ...(o.c === '#ffffff' ? {} : { stroke: '#fff', 'stroke-width': Math.min(6, sz * .26), 'stroke-linejoin': 'round', 'paint-order': 'stroke' }) });
    let back = 0;
    String(str).split(/(\^\{[^}]*\})/).forEach((p) => {
      if (!p) return;
      const m = p.match(/^\^\{(.*)\}$/);
      if (m) { t.append(s('tspan', { dy: -sz * .38, 'font-size': sz * .66 }, m[1])); back = sz * .38; }
      else { t.append(s('tspan', back ? { dy: back } : null, p)); back = 0; }
    });
    return t;
  };
  /* 비스듬히 본 입체 상자. (x, y)는 앞면 왼쪽 아래, 깊이는 (dx, -dy). nx, ny, nz는 칸 수 */
  const solid = (x, y, w, ht, dx, dy, c, o = {}) => {
    const g = s('g'), nx = o.nx || 1, ny = o.ny || 1, nz = o.nz || 1, ln = o.line || M.mixColor(c, '#000000', .42), lw = o.lw ?? 1.1;
    g.append(
      s('path', { d: 'M' + (x + w) + ',' + y + ' l' + dx + ',' + (-dy) + ' v' + (-ht) + ' l' + (-dx) + ',' + dy + ' Z', fill: M.d3.face(M.mixColor(c, '#0b1a30', .28)) }),
      s('path', { d: 'M' + x + ',' + (y - ht) + ' l' + dx + ',' + (-dy) + ' h' + w + ' l' + (-dx) + ',' + dy + ' Z', fill: M.mixColor(c, '#ffffff', .44) }),
      s('rect', { x, y: y - ht, width: w, height: ht, fill: M.d3.face(c) }));
    let d = '';
    for (let i = 1; i < nx; i++) { const a = x + w * i / nx; d += 'M' + a + ',' + y + ' v' + (-ht) + ' l' + dx + ',' + (-dy) + ' '; }
    for (let i = 1; i < ny; i++) { const b = y - ht * i / ny; d += 'M' + x + ',' + b + ' h' + w + ' l' + dx + ',' + (-dy) + ' '; }
    for (let i = 1; i < nz; i++) { const k = i / nz; d += 'M' + (x + dx * k) + ',' + (y - ht - dy * k) + ' h' + w + ' v' + ht + ' '; }
    if (d) g.append(s('path', { d, fill: 'none', stroke: ln, 'stroke-width': lw * .8, opacity: .55 }));
    g.append(s('path', { d: 'M' + x + ',' + y + ' h' + w + ' v' + (-ht) + ' h' + (-w) + ' Z M' + (x + w) + ',' + y + ' l' + dx + ',' + (-dy) + ' v' + (-ht) + ' l' + (-dx) + ',' + dy + ' M' + x + ',' + (y - ht) + ' l' + dx + ',' + (-dy) + ' h' + w, fill: 'none', stroke: ln, 'stroke-width': lw * .8, opacity: .4, 'stroke-linejoin': 'round' }),
      s('path', { d: 'M' + (x + 1) + ',' + (y - 1) + ' V' + (y - ht + 1) + ' h' + Math.max(0, w - 2), stroke: '#fff', 'stroke-width': 1.7, opacity: .6, fill: 'none' }));
    return g;
  };
  /* 바닥 */
  const floor = (w, ht, y, kind = 'room', o = {}) => A3.scene(kind, { w, h: ht, ground: y, window: false, wall: '#dcedf8', floor: '#d9b387', seed: 5, ...o });
  const tween = () => { let id = 0, tm = 0; return { run(ms, fn, end) { cancelAnimationFrame(id); clearTimeout(tm); if (A3.quiet()) { fn(1); end && end(); return; } let over = false; const fin = () => { if (over) return; over = true; clearTimeout(tm); cancelAnimationFrame(id); fn(1); end && end(); }; tm = setTimeout(fin, ms + 200); const t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - k, 3); if (over) return; if (k < 1) { fn(e); id = requestAnimationFrame(f); } else fin(); }; f(); }, stop() { cancelAnimationFrame(id); clearTimeout(tm); } }; };
  /* 화면 바꾸기 단추 */
  const modes = (el, list) => {
    const body = h('div', { class: 'g2-body' }); let off = null;
    const go = (k) => { if (off) off(); M.clear(body); off = list[k].mount(body) || null; };
    el.append(M.h('div', { class: 'g2-modes' }, M.seg(list.map((x, i) => ({ label: x.label, value: i })), 0, go)), body);
    go(0);
    return () => { if (off) off(); };
  };
  /* 문제가 계속 새로 나오는 연습: gen() → { q, c:[정답, 오답...], ex } */
  const drill = (el, gen, tip) => {
    let q, ord, done = false, ok = 0, n = 0, miss = [];
    const box = h('div', { class: 'g2-drill' }); el.append(box);
    const next = () => { q = gen(); const u = [...new Set(q.c)]; ord = M.shuffle(u.map((_, i) => i)); q.c = u; done = false; miss = []; draw(); };
    const pick = (k) => {
      if (done) return;
      if (k === 0) { done = true; n++; if (!miss.length) ok++; M.cheer('정답!'); } else { if (!miss.includes(k)) miss.push(k); M.cheer('다시 살펴봐요', 'bad'); }
      draw();
    };
    const draw = () => M.clear(box).append(
      h('div', { class: 'g2-dtop' }, h('span', { html: tip }), h('b', null, '한 번에 맞힌 문제 ' + ok + ' / ' + n)),
      h('div', { class: 'g2-dq', html: q.q }),
      h('div', { class: 'g2-dc' }, ord.map((k) => h('button', { class: 'g2-opt' + (done && k === 0 ? ' ok' : miss.includes(k) ? ' no' : ''), onclick: () => pick(k) }, h('span', { html: q.c[k] })))),
      done ? h('div', { class: 'g2-ex', html: '<b>풀이</b> ' + q.ex }) : null,
      h('div', { class: 'g2-act' }, M.btn(done ? '다음 문제 ▶' : '건너뛰기', next, done ? 'primary' : 'ghost')));
    next();
  };

  M.addCss('g2u2', `
    .g2-modes { margin-bottom: 14px; }
    .g2-body { min-width: 0; }
    .g2-wrap { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(270px, 1fr); gap: 18px; align-items: start; }
    .g2-side { display: grid; gap: 11px; min-width: 0; }
    .g2-side .slider { margin: 0; }
    .g2-eq { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; font-size: 1.5rem; font-weight: 800; line-height: 1.55; text-align: center; box-shadow: 0 4px 12px rgba(29, 93, 145, .12); overflow-wrap: anywhere; }
    .g2-eq small { display: block; font-size: 1.02rem; font-weight: 600; color: var(--sub); line-height: 1.5; }
    .g2-eq .fr { font-size: .92em; }
    .g2-read { display: grid; gap: 7px; }
    .g2-read > div { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 7px 14px; font-size: 1.08rem; }
    .g2-read b { font-size: 1.35rem; text-align: right; white-space: nowrap; }
    .g2-act { display: flex; flex-wrap: wrap; gap: 9px; }
    .g2-find { background: #eaf6fe; border: 2px solid #97ccfe; border-radius: 14px; padding: 11px 15px; font-size: 1.12rem; line-height: 1.6; animation: fadein .4s; }
    .g2-find b { color: #00619f; }
    .g2-ask { font-size: 1.12rem; font-weight: 700; line-height: 1.5; }
    .g2-log { width: 100%; }
    .g2-log td, .g2-log th { font-size: 1.05rem; padding: 5px 8px; }
    .g2-a { color: ${CA}; } .g2-b { color: ${CB}; } .g2-g { color: ${CG}; } .g2-v { color: ${CV}; }
    .g2-drill { max-width: 860px; margin: 0 auto; display: grid; gap: 14px; }
    .g2-dtop { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 1.05rem; color: var(--sub); }
    .g2-dq { background: linear-gradient(#fff, #eff8ff); border: 1px solid var(--line); border-radius: 20px; box-shadow: 0 6px 0 #bbd9ed, 0 14px 26px rgba(29, 93, 145, .16); padding: 26px 16px; font-size: 2.1rem; font-weight: 800; text-align: center; line-height: 1.6; }
    .g2-dc { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .g2-opt { border: 1px solid #add0e8; background: linear-gradient(#fefefd, #def0fd); border-radius: 16px; padding: 15px 10px; font-size: 1.55rem; font-weight: 800; color: #112135; cursor: pointer; box-shadow: 0 5px 0 #a0c8e4, 0 9px 16px rgba(29, 93, 145, .16); transition: transform .12s, box-shadow .12s; }
    .g2-opt:active { transform: translateY(4px); box-shadow: 0 1px 0 #a0c8e4; }
    .g2-opt.ok { background: linear-gradient(#e6f8ee, #bfe8d1); border-color: #4bb07f; box-shadow: 0 5px 0 #4bb07f; }
    .g2-opt.no { background: #fbe3dd; border-color: #d98c7d; box-shadow: 0 2px 0 #d98c7d; color: #97351f; }
    .g2-ex { background: #eef7f1; border: 1px solid #b9dcc8; border-radius: 14px; padding: 12px 16px; font-size: 1.18rem; line-height: 1.8; }
    .g2-chip { border: 1px solid #add0e8; background: linear-gradient(#fefefd, #def0fd); border-radius: 12px; min-width: 50px; padding: 9px 14px; font-size: 1.2rem; font-weight: 800; color: #112135; cursor: pointer; box-shadow: 0 4px 0 #a0c8e4, 0 7px 12px rgba(29, 93, 145, .14); }
    .g2-chip:active { transform: translateY(3px); box-shadow: 0 1px 0 #a0c8e4; }
    .g2-chip.on { background: linear-gradient(135deg, #b2dffe, #48a2ed); border-color: #1f7ec6; }
    .g2-step { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .g2-tok { transition: transform .75s cubic-bezier(.3, .9, .35, 1), opacity .5s; }
    .g2-tile { cursor: pointer; }
    .g2-safe { display: grid; gap: 12px; max-width: 1060px; margin: 0 auto; }
    .g2-prob { font-size: 2.2rem; font-weight: 800; text-align: center; background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 16px 10px; line-height: 1.6; box-shadow: 0 5px 0 #bbd9ed; overflow-wrap: anywhere; }
    .g2-box { display: inline-block; min-width: 1.6em; padding: 0 .22em; border: 2px dashed #459fea; border-radius: 8px; background: #eff8fe; color: #a8541b; line-height: 1.25; }
    .g2-prob sup .g2-box, .g2-dq sup .g2-box { font-size: 1.05em; border-width: 1.5px; }
    .g2-cols { display: grid; grid-template-columns: 1.2em repeat(3, minmax(0, 1fr)); gap: 6px 10px; align-items: center; font-size: 1.7rem; font-weight: 800; text-align: right; background: #fdfdfd; border: 1px solid var(--line); border-radius: 18px; padding: 16px 20px; box-shadow: 0 6px 0 #bbd9ed, 0 14px 24px rgba(29, 93, 145, .14); }
    .g2-cols .hd { font-size: 1.05rem; color: var(--sub); }
    .g2-cols .bar { grid-column: 1 / -1; height: 3px; background: #192d48; border-radius: 3px; }
    .g2-cols .ans { border-radius: 10px; padding: 0 6px; min-height: 1.5em; }
    .g2-cols .ok { background: #d8f2e3; color: #0b6b47; } .g2-cols .no { background: #fbdcd4; color: #a5331d; }
    .g2-flip { color: ${CV}; }
    @media (max-width: 900px) { .g2-wrap { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 640px) { .g2-side .stepnum { flex-wrap: wrap; } .g2-dq { font-size: 1.45rem; } .g2-opt { font-size: 1.15rem; padding: 12px 6px; } .g2-prob { font-size: 1.45rem; } .g2-eq { font-size: 1.2rem; } .g2-cols { font-size: 1.2rem; padding: 12px 8px; gap: 5px; } .g2-ex { font-size: 1.05rem; } .g2-read b { font-size: 1.1rem; } .g2-modes .segb { padding: 8px 10px; font-size: .92rem; } }
  `);

  /* ================= 1. 종이 접기 ================= */
  const PAPER = '#efb23f', PAPER2 = '#e2794a';
  M.reg('g2u2a1', {
    unit: U, sec: 0, order: 1, page: 34, kind: 'op', title: '종이를 접고 또 접으면: 겹 수의 비밀',
    scene: { icon: '▤', tag: '미술 시간 색종이', html: '두께가 0.1 mm인 큰 종이를 반으로 접고, 또 반으로 접어요. 한 번 접을 때마다 <b>겹 수가 2배</b>가 되지요. 손으로는 일고여덟 번이면 더 접기 어렵지만, 상상으로는 얼마든지 접을 수 있어요.', q: '3번 접은 종이를 2번 더 접으면 모두 몇 겹일까? 접은 횟수와 겹 수 사이에는 어떤 규칙이 있을까?' },
    concept: '<p>m과 n이 자연수일 때, <b>a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup></b></p><p>a를 m번 곱한 것에 a를 n번 더 곱하면 a를 모두 (m + n)번 곱한 것과 같아요. 그래서 밑이 같은 거듭제곱을 곱할 때는 <b>지수끼리 더해요</b>.</p><p class="eq">2<sup>3</sup> × 2<sup>2</sup> = (2 × 2 × 2) × (2 × 2) = 2<sup>3+2</sup> = 2<sup>5</sup></p><p>주의: 밑이 다르면 지수를 더할 수 없어요. 예를 들어 x<sup>2</sup> × y<sup>3</sup>은 x<sup>2</sup>y<sup>3</sup>으로 그대로 써요. 또 a는 a<sup>1</sup>과 같아요.</p>',
    notes: { ask: ['세 번 접은 종이를 두 번 더 접으면 왜 8 + 4겹이 아니라 8 × 4겹인가요?', '두 번에 나누어 접은 횟수와 한꺼번에 접은 횟수를 비교하면 무엇이 같나요?', '책상 높이를 넘으려면 몇 번 접어야 할지 먼저 말해 볼까요?'], err: ['2³ × 2²을 지수끼리 곱해 2⁶이라고 함', '2³ × 2²을 밑끼리도 곱해 4⁵이라고 함'], min: 12 },
    mount(el) {
      /* ① 접어 보기 */
      const m1 = (box) => {
        let n = 0, cur = { w: 380, d: 150, t: 3 }; const tw = tween();
        const svg = M.svg(780, 430), g = s('g'); svg.append(floor(780, 430, 250, 'room', { window: true }), g);
        const size = (k) => { let w = 380, d = 150; for (let i = 0; i < k; i++) { if (i % 2 === 0) w /= 2; else d /= 2; } return { w: Math.max(52, w), d: Math.max(34, d), t: 3 + Math.pow(2, k) * 1.75 }; };
        const paint = () => {
          M.clear(g); const { w, d, t } = cur, L = Math.pow(2, n), x = 390 - w / 2 - d * .35, y = 368;
          g.append(M.d3.shadow(x + w / 2 + d * .4, y + 4, w / 2 + d * .5 + 14, 15, .3), solid(x, y, w, t, d * .75, d * .55, PAPER, { ny: Math.min(L, 64), lw: 1 }));
          if (n > 0) g.append(s('path', { d: 'M' + x + ',' + y + ' q' + (-Math.min(14, t / 2 + 3)) + ',' + (-t / 2) + ' 0,' + (-t), fill: M.d3.face('#d99a2c'), stroke: '#8a5a12', 'stroke-width': 1 }));
          g.append(tx(390, 419, L + '겹', { sz: 26 }));
        };
        /* 접는 순간: k = 0(펼침) → 1(포갬). 짝수 번째는 옆으로, 홀수 번째는 앞으로 넘긴다 */
        const pg = (p, fill, o = 1) => s('path', { d: 'M' + p.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('L') + 'Z', fill, opacity: o, stroke: '#a8741d', 'stroke-width': .8, 'stroke-opacity': .5, 'stroke-linejoin': 'round' });
        const foldAt = (k, j) => {
          M.clear(g); const A = size(j), B = size(j + 1), t = A.t, th = Math.PI * k, c = Math.cos(th), sn = Math.sin(th), y = 368, x = (390 - A.w / 2 - A.d * .35) * (1 - k) + (390 - B.w / 2 - B.d * .35) * k, W = A.w, D = A.d, lt = M.mixColor(PAPER, '#ffffff', .44), dk = M.mixColor(PAPER, '#0b1a30', .26), f = s('g');
          g.append(M.d3.shadow(x + (W * (1 - k * .5 * (j % 2 ? 0 : 1))) / 2 + D * .4, y + 4, W / 2 + D * .5, 15, .3));
          if (j % 2 === 0) {
            const hw = W / 2, dx = D * .75, dy = D * .55, hx = x + hw, hy = y - t, P4 = [[0, 0], [hw, 0], [hw, t], [0, t]].map(([u, v]) => [hx + u * c + v * sn, hy - u * sn + v * c]);
            P4.forEach((p, i) => { const q = P4[(i + 1) % 4], nx = q[1] - p[1], ny = p[0] - q[0]; if (nx * dx - ny * dy > 0) f.append(pg([p, q, [q[0] + dx, q[1] - dy], [p[0] + dx, p[1] - dy]], ny < -Math.abs(nx) ? lt : dk)); });
            f.append(pg(P4, M.d3.face(PAPER))); g.append(solid(x, y, hw, t, dx, dy, PAPER, { lw: 1 }), f);
          } else {
            const hd = D / 2, dx = hd * .75, dy = hd * .55, a = [x + dx, y - dy - t], b = [a[0] + W, a[1]], ex2 = dx * c, ey = -dy * c - hd * sn * .9, p = [a[0] + ex2, a[1] + ey], q = [b[0] + ex2, b[1] + ey], o = (r) => [r[0], r[1] + t * c], base = solid(x, y, W, t, dx, dy, PAPER, { lw: 1 });
            if (c > 0) { f.append(pg([b, q, o(q), o(b)], dk), pg([a, b, q, p], lt)); g.append(f, base); } else { f.append(pg([a, b, q, p], dk), pg([b, q, o(q), o(b)], dk), pg([o(a), o(b), o(q), o(p)], lt), pg([p, q, o(q), o(p)], M.d3.face(PAPER))); g.append(base, f); }
          }
        };
        const eq = h('div', { class: 'g2-eq' }), read = h('div', { class: 'g2-read' }), find = h('div');
        const upd = () => {
          const L = Math.pow(2, n);
          eq.innerHTML = n === 0 ? '아직 접지 않았어요 <small>종이 1겹</small>' : (n <= 5 ? Array(n).fill('2').join(' × ') : '2를 ' + n + '번 곱한 수') + ' = <span class="g2-a">' + E(2, n) + '</span> = ' + L;
          M.clear(read).append(h('div', null, h('span', null, '접은 횟수'), h('b', null, n + '번')), h('div', null, h('span', null, '겹 수'), h('b', null, L + '겹')), h('div', null, h('span', null, '실제 두께'), h('b', null, M.num(L * .1, 1) + ' mm')));
          M.clear(find); if (n >= 4) find.append(h('div', { class: 'g2-find', html: '한 번 접을 때마다 2가 한 번씩 더 곱해져요. 그래서 겹 수를 <b>2의 거듭제곱</b>으로 쓰면 <b>지수가 바로 접은 횟수</b>예요.' }));
          fold.disabled = n >= 7; un.disabled = n <= 0;
        };
        const go = (d) => { const j = d > 0 ? n : n - 1; n += d; upd(); tw.run(620, (k) => foldAt(d > 0 ? k : 1 - k, j), () => { cur = size(n); paint(); if (d > 0 && n === 7) A3.win(svg, 390, 200); }); };
        const fold = M.btn('반으로 접기', () => { if (n < 7) go(1); }, 'primary'), un = M.btn('한 번 펼치기', () => { if (n > 0) go(-1); });
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'g2-side' }, h('div', { class: 'g2-ask' }, '접기 전에 먼저 말해 봐요. 다음에는 몇 겹이 될까요?'), h('div', { class: 'g2-act' }, fold, un), read, find, h('small', { class: 'muted' }, '겹이 잘 보이도록 두께는 크게 그렸어요. 여기서는 7번까지 접을 수 있어요.'))));
        cur = size(0); upd(); paint(); return () => tw.stop();
      };
      /* ② 나눠 접기 */
      const m2 = (box) => {
        let m = 3, n = 2, show = false; const seen = [];
        const svg = M.svg(780, 430), g = s('g'); svg.append(floor(780, 430, 300), g);
        const eq = h('div', { class: 'g2-eq' }), log = h('div'), find = h('div');
        const draw = (fresh) => {
          M.clear(g); const A = Math.pow(2, m), B = Math.pow(2, n), un = Math.min(8, 300 / (A * B)), y = 372;
          const ha = Math.max(4, A * un);
          g.append(M.d3.shadow(178, y + 3, 100, 13, .28), solid(90, y, 130, ha, 46, 30, PAPER, { ny: ha / A >= 2.4 ? A : 1 }), tx(155, 408, '먼저 ' + m + '번: 2^{' + m + '} = ' + A + '겹', { sz: 21, c: '#8a4a12' }));
          g.append(tx(326, 330, '→', { sz: 44, c: '#8a5a12' }), tx(326, 280, n + '번 더 접기', { sz: 21 }));
          g.append(M.d3.shadow(528, y + 3, 100, 13, .28)); const pile = [];
          if (show) {
            for (let i = 0; i < B; i++) { const hh = 300 / B < ha ? 300 / B : ha; pile.push(solid(440, y - i * hh, 130, hh, 46, 30, i % 2 ? PAPER2 : PAPER, { ny: hh / A >= 2.4 ? A : 1, lw: .9 })); g.append(pile[i]); }
            g.append(tx(520, 408, A + '겹 묶음이 ' + B + '개: ' + A * B + '겹', { sz: 21, c: '#8a4a12' }));
          } else g.append(s('rect', { x: 440, y: y - 150, width: 150, height: 150, rx: 12, fill: '#fdfdfd', stroke: '#c98a3c', 'stroke-width': 2.5, 'stroke-dasharray': '8 7' }), tx(515, y - 58, '?', { sz: 62, c: '#c98a3c' }), tx(520, 408, '모두 몇 겹일까요?', { sz: 21 }));
          if (fresh && show) pile.forEach((e, i) => A3.drop(e, { h: 60, delay: i * Math.min(90, 700 / B), ms: 420 }));
          const two = (k) => Array(k).fill('2').join(' × ');
          eq.innerHTML = '<span class="g2-a">' + E(2, m) + '</span> × <span class="g2-b">' + E(2, n) + '</span> = ' + (show ? '2<sup>' + (m + n) + '</sup>' : '2<sup><span class="g2-box">?</span></sup>') + (show ? '<small>(<span class="g2-a">' + two(m) + '</span>) × (<span class="g2-b">' + two(n) + '</span>)<br>2를 모두 ' + (m + n) + '번 곱했어요</small>' : '<small>' + m + '번 접은 뒤 ' + n + '번 더 접어요</small>');
          M.clear(log); if (seen.length) log.append(h('table', { class: 'tbl g2-log' }, h('tr', null, h('th', null, '먼저'), h('th', null, '더'), h('th', null, '겹 수')), seen.slice(-4).map(([a, b]) => h('tr', null, h('td', { html: E(2, a) }), h('td', { html: E(2, b) }), h('td', { html: '2<sup>' + (a + b) + '</sup> = ' + Math.pow(2, a + b) })))));
          M.clear(find); if (seen.length >= 3) find.append(h('div', { class: 'g2-find', html: '표에서 규칙이 보이나요? 겹 수의 지수는 언제나 <b>두 지수의 합</b>이에요.<br>' + '2<sup>m</sup> × 2<sup>n</sup> = 2<sup>m+n</sup>' }));
        };
        const ck = M.btn('더 접어서 확인하기', () => { if (show) return; show = true; if (!seen.some((x) => x[0] === m && x[1] === n)) seen.push([m, n]); draw(true); later(700, svg, () => { if (show) A3.burst(svg, 528, 120, { kind: 'star', n: 9, spread: 90, size: 9 }); }); }, 'primary');
        const sm = M.slider({ label: '먼저 접기', min: 1, max: 5, value: m, fmt: (v) => v + '번', onInput: (v) => { m = v; show = false; draw(); } }), sn = M.slider({ label: '더 접기', min: 1, max: 5, value: n, fmt: (v) => v + '번', onInput: (v) => { n = v; show = false; draw(); } });
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'g2-side' }, sm.el, sn.el, h('div', { class: 'g2-act' }, ck), log, find)));
        draw();
      };
      /* ③ 어디까지 높아질까 */
      const MARK = [['책상', .72, '0.72 m'], ['교실 천장', 2.6, '2.6 m'], ['남산서울타워', 236.7, '약 237 m'], ['한라산', 1947, '1947 m'], ['에베레스트산', 8849, '8849 m'], ['달까지의 거리', 384400000, '약 38만 km']];
      const need = MARK.map((k) => { let c = 0; while (Math.pow(2, c) * 1e-4 <= k[1]) c++; return c; });
      const len = (v) => (v < .01 ? M.num(v * 1000, 1) + ' mm' : v < 1 ? M.num(v * 100, 1) + ' cm' : v < 1000 ? M.num(v, 1) + ' m' : Math.round(v / 1000) >= 10000 ? '약 ' + Math.round(v / 1e7) + '만 km' : M.num(v / 1000, 1) + ' km');
      const m3 = (box) => {
        let n = 5, ti = 0, guess = null, over = false;
        const svg = M.svg(780, 430), g = s('g'); svg.append(floor(780, 430, 356, 'field', { trees: 3, clouds: 2 }), g);
        const eq = h('div', { class: 'g2-eq' }), msg = h('div'), gb = h('div', { class: 'g2-act' });
        const target = (k, x, y, H) => { /* x 중심, 바닥 y, 높이 H */
          const c = s('g');
          if (k === 0) { const w = Math.min(230, Math.max(26, H * 1.25)), t = Math.max(2, H * .09), l = Math.max(2, w * .07); c.append(M.d3.shadow(x, y + 3, w * .6, 9, .25), solid(x - w / 2, y, l, H - t, 4, 3, '#7b5636'), solid(x + w / 2 - l, y, l, H - t, 4, 3, '#7b5636'), solid(x - w / 2 - 4, y - H + t, w + 8, t, w * .16, w * .1, '#c08a4e')); }
          else if (k === 1) c.append(solid(x - 105, y, 200, H, 26, 18, '#c8e1f2'), s('rect', { x: x - 80, y: y - H * .78, width: 66, height: H * .78, fill: M.d3.cyl('#a8703c') }), s('rect', { x: x + 4, y: y - H * .72, width: 74, height: H * .36, fill: M.d3.face('#8fc3dd'), stroke: '#fff', 'stroke-width': 4 }));
          else if (k === 2) c.append(M.d3.shadow(x, y + 3, 50, 9, .3), s('rect', { x: x - 13, y: y - H * .6, width: 26, height: H * .6, fill: M.d3.cyl('#b9c5d0') }), s('rect', { x: x - 36, y: y - H * .72, width: 72, height: H * .14, rx: 9, fill: M.d3.cyl('#5f8fb4') }), s('rect', { x: x - 26, y: y - H * .77, width: 52, height: H * .06, rx: 5, fill: M.d3.cyl('#c6d5e0') }), s('path', { d: 'M' + (x - 5) + ',' + (y - H * .77) + ' L' + x + ',' + (y - H) + ' L' + (x + 5) + ',' + (y - H * .77) + ' Z', fill: M.d3.cyl('#c8452f') }));
          else if (k === 3 || k === 4) { const w = k === 3 ? 165 : 140, col = k === 3 ? '#5f8f5a' : '#7c8794'; c.append(s('path', { d: 'M' + (x - w) + ',' + y + ' L' + x + ',' + (y - H) + ' L' + (x + 10) + ',' + y + ' Z', fill: M.d3.face(col) }), s('path', { d: 'M' + x + ',' + (y - H) + ' L' + (x + w) + ',' + y + ' L' + (x + 10) + ',' + y + ' Z', fill: M.mixColor(col, '#000000', .32) })); if (k === 4) c.append(s('path', { d: 'M' + (x - w * .3) + ',' + (y - H * .7) + ' L' + x + ',' + (y - H) + ' L' + (x + w * .3) + ',' + (y - H * .7) + ' L' + (x + w * .14) + ',' + (y - H * .76) + ' L' + x + ',' + (y - H * .66) + ' L' + (x - w * .14) + ',' + (y - H * .77) + ' Z', fill: '#f8fbff' })); }
          else c.append(s('line', { x1: x, y1: y, x2: x, y2: y - H, stroke: '#7a6a90', 'stroke-width': 3, 'stroke-dasharray': '4 9' }), s('circle', { cx: x, cy: y - H, r: 30, fill: M.d3.ball('#e8dca8'), 'data-d3': 1, filter: 'url(#jm-sh)' }), s('circle', { cx: x + 9, cy: y - H + 6, r: 6, fill: '#c2b27a', opacity: .55, 'data-flat': 1 }), s('circle', { cx: x - 10, cy: y - H - 9, r: 4, fill: '#c2b27a', opacity: .5, 'data-flat': 1 }));
          return c;
        };
        const draw = () => {
          M.clear(g); const v = Math.pow(2, n) * 1e-4, T = MARK[ti][1], mx = Math.max(v, T), H1 = 290 * v / mx, H2 = 290 * T / mx, y = 384;
          g.append(M.d3.shadow(210, y + 3, 80, 11, .28), solid(150, y, 100, Math.max(1.5, H1), 34, 22, PAPER, { ny: Math.min(40, Math.max(1, Math.round(H1 / 6))), lw: 1 }), tx(204, 418, '접은 종이 ' + len(v), { sz: 21, c: '#8a4a12' }));
          if (H2 < 3) g.append(s('circle', { cx: 560, cy: y - 2, r: 3, fill: CA })); else g.append(target(ti, 560, y, H2));
          g.append(tx(560, 418, MARK[ti][0] + ' ' + MARK[ti][2], { sz: 21 })); if (v > T && !over) A3.win(svg, 204, Math.max(60, y - H1 - 20), { r: 90 }); over = v > T;
          eq.innerHTML = E(2, n) + ' × 0.1 mm <small>' + n + '번 접은 두께: ' + len(v) + '</small>';
          M.clear(gb).append(...[Math.round(need[ti] / 2), need[ti], need[ti] * 20, need[ti] * 500].map((k) => h('button', { class: 'g2-chip' + (guess === k ? ' on' : ''), onclick: () => { guess = k; draw(); } }, k.toLocaleString() + '번')));
          M.clear(msg);
          if (v > T) msg.append(h('div', { class: 'g2-find', html: '<b>' + MARK[ti][0] + '</b>보다 높아졌어요! 처음으로 넘는 것은 <b>' + need[ti] + '번</b> 접었을 때예요.' + (guess != null ? '<br>예상은 ' + guess.toLocaleString() + '번이었지요.' : '') + (n > 1 ? '<br>한 번 덜 접으면 두께는 바로 절반이 돼요.' : '') }));
          else msg.append(h('div', { class: 'infobox', html: '아직 낮아요. ' + (guess == null ? '몇 번 접으면 넘을지 먼저 예상해 봐요.' : '슬라이더로 더 접어 봐요.') }));
        };
        const sl = M.slider({ label: '접은 횟수', min: 0, max: 42, value: n, fmt: (v) => v + '번', onInput: (v) => { n = v; draw(); } });
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'g2-side' }, h('div', { class: 'g2-ask' }, '무엇보다 높게 쌓아 볼까요?'), M.seg(MARK.map((k, i) => ({ label: k[0], value: i })), 0, (v) => { ti = v; guess = null; over = Math.pow(2, n) * 1e-4 > MARK[v][1]; draw(); }), h('div', { class: 'g2-ask' }, '몇 번 접으면 넘을까요? 예상 고르기'), gb, sl.el, h('div', { class: 'g2-act' }, M.btn('한 번 더 접기', () => { if (n < 42) { n++; sl.set(n); draw(); } }, 'primary'), M.btn('한 번 펼치기', () => { if (n > 0) { n--; sl.set(n); draw(); } })), msg)));
        draw();
      };
      return modes(el, [{ label: '① 접어 보기', mount: m1 }, { label: '② 나눠서 접기', mount: m2 }, { label: '③ 상상으로 접기', mount: m3 }]);
    },
  });

  /* ================= 2. 상자 속 상자 ================= */
  M.reg('g2u2a2', {
    unit: U, sec: 0, order: 2, page: 35, kind: 'op', title: '묶음을 또 묶으면: 상자 속 상자',
    scene: { icon: '❒', tag: '장난감 블록 공장', html: '블록 공장에서는 블록 몇 개를 테이프로 묶어 한 덩어리로 만들어요. 그 덩어리를 블록 하나처럼 생각하고 <b>똑같은 방법으로 또 묶으면</b> 더 큰 덩어리가 되지요.', q: '블록 2³개짜리 덩어리를 다시 2³개 묶으면 블록은 모두 몇 개일까? 지수는 어떻게 될까?' },
    concept: '<p>m과 n이 자연수일 때, <b>(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup></b></p><p>a<sup>m</sup>을 n번 곱하면 지수 m을 n번 더하는 것과 같으므로 <b>지수끼리 곱해요</b>.</p><p class="eq">(2<sup>3</sup>)<sup>2</sup> = 2<sup>3</sup> × 2<sup>3</sup> = 2<sup>3+3</sup> = 2<sup>3×2</sup> = 2<sup>6</sup></p><p>3 × 2 = 2 × 3이므로 (2<sup>3</sup>)<sup>2</sup>과 (2<sup>2</sup>)<sup>3</sup>의 값은 같아요. 쌓은 모양은 달라도 블록 수는 같지요.</p>',
    notes: { ask: ['덩어리를 두 번 묶은 것과 곱셈 a³ × a³은 어떤 관계인가요?', '지수를 서로 바꾸면 모양과 블록 수 가운데 무엇이 변하고 무엇이 그대로인가요?'], err: ['(a³)²을 지수끼리 더해 a⁵이라고 함', '(a³)²을 a의 3²제곱, 곧 a⁹이라고 함'], min: 10 },
    mount(el) {
      let a = 2, m = 3, n = 2, ex = .5, ans = null; const tw = tween(); const seen = new Map();
      const svg = M.svg(780, 450), g = s('g'); svg.append(floor(780, 450, 300), g);
      const eq = h('div', { class: 'g2-eq' }), find = h('div'), inp = h('div', { class: 'g2-act' });
      const COLS = ['#e2794a', '#4f8fd0', '#5aa873', '#d9a53a', '#8f6fc8', '#d26a86', '#3fa5a5', '#b98350', '#7f93a8'];
      const draw = () => {
        M.clear(g);
        const S = Math.pow(a, n - 1), gx = a, gk = m >= 2 ? a : 1, gj = m >= 3 ? a : 1, sx = S, sk = m >= 2 ? S : 1, sj = m >= 3 ? S : 1;
        const gap = ex * S * .55, W = gx * sx + (gx - 1) * gap, H = gk * sk + (gk - 1) * gap, D = gj * sj + (gj - 1) * gap;
        const kx = .5, ky = .36, u = Math.min(620 / (W + D * kx), 330 / (H + D * ky), 74);
        const x0 = 390 - (W + D * kx) * u / 2, y0 = 396;
        g.append(M.d3.shadow(390, y0 + 4, (W + D * kx) * u / 2 + 14, 13 + D * ky * u * .12, .28));
        for (let j = gj - 1; j >= 0; j--) for (let k = 0; k < gk; k++) for (let i = 0; i < gx; i++) {
          const X = i * (sx + gap), Y = k * (sk + gap), Z = j * (sj + gap);
          g.append(solid(x0 + (X + Z * kx) * u, y0 - (Y + Z * ky) * u, sx * u, sk * u, sj * kx * u, sj * ky * u, COLS[(i + k * 2 + j * 4) % COLS.length], { nx: sx, ny: sk, nz: sj, lw: 1.5 }));
        }
        g.append(tx(390, 438, n === 1 ? '블록 ' + a + '^{' + m + '}개를 묶은 한 덩어리' : '같은 색 한 덩어리가 (' + a + '^{' + m + '})' + (n > 2 ? '^{' + (n - 1) + '}' : '') + '개, 그런 덩어리가 ' + a + '^{' + m + '}개', { sz: 21 }));
      };
      const tot = () => Math.pow(a, m * n);
      const upd = () => {
        const ok = ans === m * n, key = a + '|' + m * n;
        eq.innerHTML = '(<span class="g2-a">' + E(a, m) + '</span>)<sup><span class="g2-b">' + n + '</span></sup> = ' + (ok ? a + '<sup>' + m * n + '</sup> = ' + tot().toLocaleString() : a + '<sup><span class="g2-box">?</span></sup>') + (ok ? '<small>' + (n === 1 ? '한 번만 묶었으므로 지수는 그대로예요' : Array(n).fill(E(a, m)).join(' × ') + ' = ' + a + '<sup>' + Array(n).fill(m).join('+') + '</sup> = ' + a + '<sup>' + m + '×' + n + '</sup>') + '</small>' : '<small>' + E(a, m) + '개씩 묶기를 ' + n + '번 되풀이했어요</small>');
        M.clear(inp); [...new Set([m * n, m + n, Math.pow(m, n), m * n + 1, m * n + 2])].slice(0, 4).sort((p, q) => p - q).forEach((v) => inp.append(h('button', { class: 'g2-chip' + (ans === v ? ' on' : ''), onclick: () => { ans = v; if (v === m * n) { M.cheer('맞아요!'); A3.win(svg, 390, 210, { r: 150 }); [...g.children].slice(1, -1).forEach((e, i, L) => A3.drop(e, { h: 26, ms: 460, delay: i * 260 / L.length })); if (!seen.has(key)) seen.set(key, new Set()); seen.get(key).add(m + ',' + n); } else M.cheer('블록을 세어 볼까요?', 'bad'); upd(); } }, String(v))));
        M.clear(find);
        if (ok && m !== n && seen.get(key) && seen.get(key).size >= 2) find.append(h('div', { class: 'g2-find', html: '모양은 달라도 블록 수는 같아요!<br><b>(' + a + '<sup>' + m + '</sup>)<sup>' + n + '</sup> = (' + a + '<sup>' + n + '</sup>)<sup>' + m + '</sup> = ' + a + '<sup>' + m * n + '</sup></b>' }));
        else if (ok) find.append(h('div', { class: 'g2-find', html: '지수를 <b>' + m + ' × ' + n + ' = ' + m * n + '</b>처럼 곱했어요. 두 지수를 서로 바꾸면 블록 수가 달라질까요?' }));
        else if (ans != null) find.append(h('div', { class: 'infobox', html: E(a, m) + (m === 1 && a === 2 ? '를 ' : '을 ') + n + '번' + ' 곱한 식으로 풀어 써 봐요. 밑 ' + jo(a, '은', '는') + ' 모두 몇 번 곱해지나요?' }));
      };
      const all = () => { ans = null; draw(); upd(); };
      const sa = M.seg([{ label: '2개씩', value: 2 }, { label: '3개씩', value: 3 }], a, (v) => { a = v; all(); });
      const sm = M.slider({ label: '묶는 모양', min: 1, max: 3, value: m, fmt: (v) => ['', '한 줄', '판', '덩어리'][v] + ' <span class="g2-a">' + E('a', v) + '</span>', onInput: (v) => { m = v; all(); } }), sn = M.slider({ label: '묶은 횟수', min: 1, max: 3, value: n, fmt: (v) => '<span class="g2-b">' + v + '번</span>', onInput: (v) => { n = v; all(); } }), se = M.slider({ label: '벌려 보기', min: 0, max: 100, value: 50, fmt: (v) => (v === 0 ? '붙임' : '벌림'), onInput: (v) => { ex = v / 100; draw(); } });
      el.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'g2-side' }, h('div', { class: 'g2-step' }, h('span', { class: 'g2-ask' }, '한 방향으로'), sa), sm.el, sn.el, se.el,
          h('div', { class: 'g2-act' }, M.btn('두 지수 서로 바꾸기', () => { [m, n] = [n, m]; sm.set(m); sn.set(n); all(); }, 'primary'), M.btn('붙였다 벌리기', () => { const f = ex, t = ex > .25 ? 0 : 1; tw.run(700, (k) => { ex = f + (t - f) * k; se.set(Math.round(ex * 100)); draw(); }); })),
          h('div', { class: 'g2-ask' }, '빈칸에 들어갈 지수는?'), inp, find)));
      all(); return () => tw.stop();
    },
  });

  /* ================= 3. 지우고 남은 블록 ================= */
  /* 글자 타일 */
  const tile = (w, ht, c, lab, sz) => { const g = s('g'); g.append(s('g', { filter: 'url(#jm-sh)' }, s('path', { d: 'M' + w + ',0 l9,-7 v' + ht + ' l-9,7 Z', fill: M.d3.face(M.mixColor(c, '#0b1a30', .32)) }), s('path', { d: 'M0,0 l9,-7 h' + w + ' l-9,7 Z', fill: M.mixColor(c, '#ffffff', .45) }), s('rect', { x: 0, y: 0, width: w, height: ht, fill: M.d3.face(c) }), s('rect', { x: 3, y: 3, width: w - 6, height: ht * .3, rx: 4, fill: '#fff', opacity: .2 })), tx(w / 2, ht / 2 + (sz || 30) * .34, lab, { sz: sz || 30, c: '#ffffff' })); return g; };
  M.reg('g2u2a3', {
    unit: U, sec: 1, order: 1, page: 38, kind: 'op', title: '커지는 버섯과 작아지는 물약: 지우고 남는 것은?',
    scene: { icon: '✕', tag: '모험 게임', html: '게임 캐릭터가 버섯을 하나 먹으면 키가 <b>a배</b>가 되고, 물약을 하나 마시면 키가 <b>a로 나눈 값</b>이 돼요(a는 1보다 큰 수). 버섯 하나와 물약 하나는 서로 효과를 지워 버리지요.', q: '버섯 m개와 물약 n개를 먹은 뒤의 키를 가장 간단히 나타내면 어떻게 될까?' },
    concept: '<p>a ≠ 0이고 m과 n이 자연수일 때</p><ul><li>m &gt; n이면 a<sup>m</sup> ÷ a<sup>n</sup> = <b>a<sup>m−n</sup></b></li><li>m = n이면 a<sup>m</sup> ÷ a<sup>n</sup> = <b>1</b></li><li>m &lt; n이면 a<sup>m</sup> ÷ a<sup>n</sup> = <b>' + fr(1, 'a<sup>n−m</sup>') + '</b></li></ul><p>m이 자연수일 때 <b>(ab)<sup>m</sup> = a<sup>m</sup>b<sup>m</sup></b>, <b>(' + fr('a', 'b') + ')<sup>m</sup> = ' + fr('a<sup>m</sup>', 'b<sup>m</sup>') + '</b> (단, b ≠ 0)</p><p>괄호 밖의 지수는 괄호 안의 <b>수에도, 문자에도</b> 똑같이 붙어요. (2a)<sup>3</sup> = 2<sup>3</sup>a<sup>3</sup> = 8a<sup>3</sup></p>',
    notes: { ask: ['버섯과 물약이 하나씩 지워질 때 캐릭터의 키는 왜 그대로인가요?', '물약이 더 많으면 결과를 왜 분수로 쓰나요?', '(2a)³과 2a³은 어떻게 다른가요?'], err: ['a⁶ ÷ a²을 지수끼리 나누어 a³이라고 함', 'a³ ÷ a³을 0이라고 함', '(2a)³을 2a³이라고 하여 계수의 거듭제곱을 빠뜨림'], min: 14 },
    mount(el) {
      const m1 = (box) => {
        let m = 5, n = 2, gone = 0, busy = false; const seen = new Set(); let tid = 0, kNow = 0, kStop = () => {}, wasFin = false;
        const svg = M.svg(820, 400), g = s('g'), who = A3.PEOPLE.haneul({ h: 97, look: -.6 }), wg = s('g'); wg.append(who); svg.append(floor(820, 400, 322, 'field', { trees: 2, clouds: 2 }), wg, g);
        const setK = (v) => { kNow = v; wg.setAttribute('transform', 'translate(694,352) scale(' + v + ')'); };
        const grow = (to) => { kStop(); const from = kNow; if (!from || from === to) return setK(to); kStop = A3.tween(560, (p) => setK(from + (to - from) * p), 'back'); };
        const eq = h('div', { class: 'g2-eq' }), chk = h('div', { class: 'g2-read' }), find = h('div');
        const fin = () => gone >= Math.min(m, n);
        const res = () => (m > n ? E('a', m - n) : m === n ? '1' : fr(1, E('a', n - m)));
        const cut = () => { if (fin()) return; const st = 74, mx = Math.max(m, n), at = (cnt) => 300 - mx * st / 2 + (mx - cnt) * st / 2 + (cnt - gone - 1) * st + 30, xa = at(m), xb = at(n); gone++; draw(); A3.burst(svg, xa, 92, { kind: 'spark', c: '#ff9d86', n: 6, spread: 50 }); A3.burst(svg, xb, 214, { kind: 'spark', c: '#8db6ff', n: 6, spread: 50 }); };
        const draw = () => {
          M.clear(g); const w = 58, st = 74, row = (cnt, y, c, lab) => { const W = Math.max(m, n) * st, x0 = 300 - W / 2 + (Math.max(m, n) - cnt) * st / 2; for (let i = 0; i < cnt; i++) { const t = tile(w, 54, c, lab, 28), dead = i >= cnt - gone; t.setAttribute('transform', 'translate(' + (x0 + i * st) + ',' + y + ')'); t.setAttribute('class', 'g2-tok g2-tile'); if (dead) { t.setAttribute('opacity', '.2'); g.append(t, s('line', { x1: x0 + i * st + 2, y1: y + 52, x2: x0 + i * st + w + 4, y2: y - 2, stroke: '#8f2a1a', 'stroke-width': 5, 'stroke-linecap': 'round' })); } else { M.keyClick(t).addEventListener('click', cut); g.append(t); } } };
          g.append(tx(300, 40, '버섯 ' + m + '개: a^{' + (m === 1 ? '1' : m) + '}', { sz: 22, c: CA })); row(m, 66, '#d2553f', 'a');
          g.append(s('rect', { x: 24, y: 150, width: 552, height: 8, rx: 4, fill: M.d3.face('#233b5a') })); row(n, 188, '#3a6fd8', 'a'); g.append(tx(300, 284, '물약 ' + n + '개: a^{' + n + '}', { sz: 22, c: CB }));
          const d = m - n, k = d >= 0 ? 1 + d * .3 : 1 / (1 - d * .3);
          grow(Math.min(2.7, k)); const f1 = fin(); if (f1 !== wasFin) { wasFin = f1; who.pose(f1 ? 'cheer' : 'stand'); if (f1) later(300, svg, () => A3.win(svg, 694, 240, { r: 100 })); } who.face(f1 ? 'happy' : d < 0 ? 'wow' : 'smile');
          g.append(tx(694, 390, d === 0 ? '처음 키 그대로' : d > 0 ? '처음 키의 a' + (d > 1 ? '^{' + d + '}' : '') + '배' : '처음 키보다 작아졌어요', { sz: 20 }));
          eq.innerHTML = E('a', m) + ' ÷ ' + E('a', n) + ' = ' + (fin() ? '<span class="g2-g">' + res() + '</span>' : fr(E('a', m), E('a', n)) + ' = ?') + '<small>' + (fin() ? (m > n ? '분자에 a가 ' + (m - n) + '개 남았어요' : m === n ? '분자와 분모가 모두 지워져 1이 남았어요' : '분모에 a가 ' + (n - m) + '개 남았어요') : '타일을 눌러 분자와 분모의 a를 한 쌍씩 약분해요 (' + gone + '쌍 지움)') + '</small>';
          if (fin()) seen.add(m > n ? 0 : m === n ? 1 : 2);
          M.clear(chk).append(...[['버섯이 더 많을 때 (m &gt; n)', E('a', 'm−n')], ['개수가 같을 때 (m = n)', '1'], ['물약이 더 많을 때 (m &lt; n)', fr(1, E('a', 'n−m'))]].map((r, i) => h('div', null, h('span', { html: r[0] }), h('b', { class: seen.has(i) ? 'g2-g' : '', html: seen.has(i) ? r[1] : '?' }))));
          M.clear(find); if (seen.size === 3) find.append(h('div', { class: 'g2-find', html: '세 경우를 모두 찾았어요. 남는 개수는 언제나 <b>두 지수의 차</b>이고, <b>더 많았던 쪽</b>에 남아요. 다 지워져도 0이 아니라 <b>1</b>이에요.' }));
        };
        const reset = () => { gone = 0; clearInterval(tid); busy = false; draw(); };
        const sm = M.slider({ label: '버섯 (×a)', min: 1, max: 7, value: m, fmt: (v) => v + '개', onInput: (v) => { m = v; reset(); } }), sn = M.slider({ label: '물약 (÷a)', min: 1, max: 7, value: n, fmt: (v) => v + '개', onInput: (v) => { n = v; reset(); } });
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'g2-side' }, sm.el, sn.el, h('div', { class: 'g2-act' }, M.btn('한 쌍 지우기', cut, 'primary'), M.btn('차례로 모두 지우기', () => { if (busy) return; busy = true; tid = setInterval(() => { if (fin()) { clearInterval(tid); busy = false; return; } cut(); }, 420); }), M.btn('되돌리기', reset, 'ghost')), h('div', { class: 'g2-ask' }, '세 경우를 모두 찾아봐요'), chk, find)));
        draw(); return () => { clearInterval(tid); kStop(); };
      };
      const m2 = (box) => {
        const TY = [{ label: '(ab)<sup>m</sup>', a: 'a', b: 'b' }, { label: '(2a)<sup>m</sup>', a: '2', b: 'a', v: 2 }, { label: '(−3a)<sup>m</sup>', a: '−3', b: 'a', v: -3 }, { label: '(' + fr('a', 'b') + ')<sup>m</sup>', a: 'a', b: 'b', f: true }];
        let ty = 0, m = 3, sorted = false, toks = [];
        const svg = M.svg(820, 360), g = s('g'); svg.append(floor(820, 360, 300), g);
        const eq = h('div', { class: 'g2-eq' }), find = h('div');
        const place = () => { const t = TY[ty], w = 62, W = t.f ? 130 : 158, x0 = 410 - m * W / 2; toks.forEach((k) => { let x, y; if (!sorted) { x = x0 + k.i * W + (t.f ? 34 : k.b ? 76 : 8); y = t.f ? (k.b ? 176 : 84) : 130; } else { const S = 78; x = t.f ? 410 - m * S / 2 + k.i * S + 6 : (k.b ? 420 : 410 - m * 72) + k.i * 72; y = t.f ? (k.b ? 176 : 84) : 130; if (!t.f) x += k.b ? 14 : -14; } k.el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }); };
        const txt = () => {
          const t = TY[ty], w = t.f ? '(' + fr('a', 'b') + ')' : '(' + t.a + t.b + ')';
          const mid = t.f ? fr(E('a', m), E('b', m)) : t.v == null ? 'a<sup>' + m + '</sup>b<sup>' + m + '</sup>' : (t.v < 0 ? '(' + t.a + ')' : t.a) + '<sup>' + m + '</sup>a<sup>' + m + '</sup>';
          const last = t.v == null ? '' : ' = ' + mono(Math.pow(t.v, m), [['a', m]]);
          eq.innerHTML = w + '<sup>' + m + '</sup> = ' + (sorted ? '<span class="g2-g">' + mid + last + '</span>' : Array(m).fill(w).join(t.f ? ' × ' : '')) + '<small>' + (sorted ? '같은 것끼리 모으니 각각 ' + m + '번씩 곱해져 있어요' : '괄호를 통째로 ' + m + '번 곱했어요') + '</small>';
          M.clear(find); if (sorted) find.append(h('div', { class: 'g2-find', html: t.f ? '분자도 ' + m + '제곱, 분모도 ' + m + '제곱이에요.' : t.v == null ? '지수 ' + jo(m, '이', '가') + ' <b>a에도 b에도</b> 똑같이 붙어요.' : t.v < 0 ? '음수를 ' + (m % 2 ? '홀수 번 곱하면 부호는 <b>−</b>예요.' : '짝수 번 곱하면 부호는 <b>+</b>예요.') + ' 지수는 숫자 −3에도 붙어요.' : '지수는 숫자 2에도 붙어요. 그래서 2a<sup>' + m + '</sup>이 아니라 <b>' + mono(Math.pow(2, m), [['a', m]]) + '</b>이에요.' }));
        };
        const build = () => {
          M.clear(g); const t = TY[ty], W = t.f ? 130 : 158, x0 = 410 - m * W / 2; toks = [];
          const pr = s('g', { class: 'g2-tok' }); if (t.f) pr.append(...(sorted ? [s('rect', { x: 410 - m * 39, y: 152, width: m * 78, height: 6, rx: 3, fill: '#233b5a' })] : Array.from({ length: m }, (_, i) => s('g', null, s('rect', { x: x0 + i * W + 27, y: 152, width: 78, height: 6, rx: 3, fill: '#233b5a' }), tx(x0 + i * W + 13, 172, '(', { sz: 88, w: 400 }), tx(x0 + i * W + 120, 172, ')', { sz: 88, w: 400 }))))); else if (!sorted) for (let i = 0; i < m; i++) pr.append(tx(x0 + i * W - 1, 176, '(', { sz: 60, w: 500 }), tx(x0 + i * W + 153, 176, ')', { sz: 60, w: 500 }));
          g.append(pr);
          for (let i = 0; i < m; i++) [0, 1].forEach((b) => { const e = tile(62, 58, b ? '#3a6fd8' : '#d2553f', b ? t.b : t.a, 29); e.setAttribute('class', 'g2-tok'); g.append(e); toks.push({ i, b, el: e }); });
          if (sorted && !t.f) g.append(tx(410 - 14 - m * 36, 238, t.a + '가 ' + m + '개', { sz: 23, c: CA }), tx(434 + m * 36, 238, t.b + '가 ' + m + '개', { sz: 23, c: CB }));
          if (sorted && !t.f && t.a === '−3') { g.lastChild.previousSibling.remove(); g.append(tx(410 - 14 - m * 36, 238, '−3이 ' + m + '개', { sz: 23, c: CA })); }
        };
        const re = (keep) => { const old = keep ? toks.map((k) => k.el.style.transform) : null; build(); if (old) { toks.forEach((k, i) => (k.el.style.transform = old[i])); void svg.getBoundingClientRect(); requestAnimationFrame(place); } else place(); txt(); btn.innerHTML = sorted ? '다시 괄호로 묶기' : '같은 것끼리 모으기'; };
        const btn = M.btn('', () => { sorted = !sorted; re(true); if (sorted) later(520, svg, () => { if (sorted) [[290, 0], [530, 1]].forEach(([x]) => A3.burst(svg, x, 130, { kind: 'star', n: 6, spread: 80, size: 8 })); }); }, 'primary');
        const sm = M.slider({ label: '괄호의 지수 m', min: 2, max: 5, value: m, onInput: (v) => { m = v; sorted = false; re(); } });
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'g2-side' }, M.seg(TY.map((t, i) => ({ label: t.label, value: i })), 0, (v) => { ty = v; sorted = false; re(); }), sm.el, h('div', { class: 'g2-ask' }, '타일을 모으기 전에 결과를 먼저 말해 봐요.'), h('div', { class: 'g2-act' }, btn), find)));
        re();
      };
      return modes(el, [{ label: '① 버섯과 물약 지우기', mount: m1 }, { label: '② 괄호 전체를 거듭제곱하면', mount: m2 }]);
    },
  });

  /* ================= 4. 지수 금고 ================= */
  const BX = '<span class="g2-box">?</span>';
  const ex = (b, e) => b + '<sup>' + e + '</sup>';
  const LOCK = [
    () => { const b = P(['a', 'x', '2', '7']), m = R(2, 9), n = R(2, 9); return { q: ex(b, m) + ' × ' + ex(b, n) + ' = ' + ex(b, BX), n: m + n, hint: '밑이 같은 거듭제곱의 곱셈은 지수끼리 더해요.', ex: m + ' + ' + n + ' = ' + (m + n) }; },
    () => { const b = P(['a', 'b', '5']), m = R(2, 5), n = R(2, 4); return { q: '(' + ex(b, m) + ')<sup>' + n + '</sup> = ' + ex(b, BX), n: m * n, hint: '거듭제곱의 거듭제곱은 지수끼리 곱해요.', ex: m + ' × ' + n + ' = ' + m * n }; },
    () => { const b = P(['a', 'x', '3']), n = R(2, 8), k = R(2, 9); return { q: ex(b, n + k) + ' ÷ ' + ex(b, n) + ' = ' + ex(b, BX), n: k, hint: '밑이 같은 거듭제곱의 나눗셈은 지수의 차를 봐요.', ex: (n + k) + ' − ' + n + ' = ' + k }; },
    () => { const b = P(['a', 'x', '2']), m = R(2, 6), k = R(2, 8); return { q: ex(b, m) + ' ÷ ' + ex(b, m + k) + ' = ' + fr(1, ex(b, BX)), n: k, hint: '나누는 쪽의 지수가 더 커서 분모에 남아요. 몇 개가 남을까요?', ex: (m + k) + ' − ' + m + ' = ' + k }; },
    () => { const m = R(2, 4), n = R(2, 5), k = R(2, 4); return { q: '(' + ex('a', m) + ex('b', n) + ')<sup>' + k + '</sup> = ' + ex('a', m * k) + ex('b', BX), n: n * k, hint: '괄호 밖의 지수는 a에도 b에도 붙어요.', ex: 'b의 지수는 ' + n + ' × ' + k + ' = ' + n * k }; },
    () => { const b = P(['a', 'x', '6']), n = R(2, 8), k = R(2, 9); return { q: ex(b, BX) + ' × ' + ex(b, n) + ' = ' + ex(b, n + k), n: k, hint: '어떤 수에 ' + jo(n, '을', '를') + ' 더하면 ' + jo(n + k, '이', '가') + ' 될까요?', ex: k + ' + ' + n + ' = ' + (n + k) }; },
    () => { const m = R(2, 6), n = R(2, 4); return { q: '(' + ex('x', BX) + ')<sup>' + n + '</sup> = ' + ex('x', m * n), n: m, hint: '어떤 수에 ' + jo(n, '을', '를') + ' 곱하면 ' + jo(m * n, '이', '가') + ' 될까요?', ex: m + ' × ' + n + ' = ' + m * n }; },
    () => { const m = R(2, 8), n = R(2, 5); return { q: ex(2, m) + ' × ' + ex(4, n) + ' = ' + ex(2, BX), n: m + 2 * n, hint: '밑이 달라요. 4를 2²으로 바꾸어 밑을 같게 만들어요.', ex: ex(4, n) + ' = (2²)<sup>' + n + '</sup> = ' + ex(2, 2 * n) + '이므로 ' + m + ' + ' + 2 * n + ' = ' + (m + 2 * n) }; },
    () => { const p = R(2, 4), q = R(2, 5), r = R(2, 4); return { q: '(' + fr(ex('x', p), ex('y', q)) + ')<sup>' + r + '</sup> = ' + fr(ex('x', BX), ex('y', q * r)), n: p * r, hint: '분자와 분모를 각각 거듭제곱해요.', ex: 'x의 지수는 ' + p + ' × ' + r + ' = ' + p * r }; },
    () => { const k = R(4, 12); return { q: ex(3, k) + ' + ' + ex(3, k) + ' + ' + ex(3, k) + ' = ' + ex(3, BX), n: k + 1, hint: '덧셈이에요! 같은 수를 3번 더하면 그 수에 무엇을 곱한 것과 같을까요?', ex: '3 × ' + ex(3, k) + ' = ' + ex(3, k + 1) }; },
  ];
  M.reg('g2u2a4', {
    unit: U, sec: 1, order: 2, page: 41, kind: 'game', title: '지수 금고 열기: 빈칸의 지수를 맞혀라',
    scene: { icon: '◎', tag: '방 탈출 카페', html: '마지막 방에 금고 열 개가 놓여 있어요. 금고마다 지수 하나가 지워진 식이 붙어 있고, <b>지워진 지수</b>가 바로 비밀번호예요. 다이얼을 돌려 번호를 맞춰야 문이 열려요.', q: '곱셈, 나눗셈, 거듭제곱 가운데 어떤 규칙을 써야 할지 식의 모양만 보고 알 수 있을까?' },
    concept: '<ul><li>a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup> : 지수끼리 <b>더해요</b></li><li>(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup> : 지수끼리 <b>곱해요</b></li><li>a<sup>m</sup> ÷ a<sup>n</sup> : 지수의 <b>차</b>를 구하고, 지수가 큰 쪽에 남겨요 (a ≠ 0)</li><li>(ab)<sup>m</sup> = a<sup>m</sup>b<sup>m</sup>, (' + fr('a', 'b') + ')<sup>m</sup> = ' + fr('a<sup>m</sup>', 'b<sup>m</sup>') + ' (b ≠ 0) : 괄호 안의 <b>모든 것</b>에 붙어요</li></ul><p>밑이 다르면 먼저 밑을 같게 만들어요. 4<sup>3</sup> = (2<sup>2</sup>)<sup>3</sup> = 2<sup>6</sup></p><p>지수법칙은 곱셈과 나눗셈의 규칙이에요. 3<sup>4</sup> + 3<sup>4</sup> + 3<sup>4</sup>처럼 <b>더하는 식</b>은 3 × 3<sup>4</sup> = 3<sup>5</sup>으로 바꾸어 생각해요.</p>',
    notes: { ask: ['이 식은 지수를 더하는 모양인가요, 곱하는 모양인가요?', '밑이 2와 4로 다를 때는 무엇부터 해야 할까요?'], err: ['곱셈과 거듭제곱의 거듭제곱을 헷갈려 더하기와 곱하기를 바꿈', '3⁴ + 3⁴ + 3⁴을 3¹²이라고 함'], min: 10 },
    mount(el) {
      const N = 10; let list, i, val, tries, clean, open, miss; const tw = tween(); let ang = 0;
      const prob = h('div', { class: 'g2-prob' }), msg = h('div'), stat = h('div', { class: 'gstat' });
      const svg = M.svg(760, 380), who = A3.PEOPLE.haneul({ h: 196, look: -.7, face: 'think', pose: 'think' }); who.setAttribute('transform', 'translate(666,356)'); svg.append(floor(760, 380, 318, 'room', { wall: '#c9dcea' }), who);
      const inside = s('g'), door = s('g'), dial = s('g', { class: 'handle' }), lamps = s('g');
      svg.append(M.d3.shadow(390, 344, 230, 15, .35), solid(190, 340, 340, 290, 46, 32, '#51606f', { lw: 2 }), s('rect', { x: 212, y: 72, width: 296, height: 246, rx: 6, fill: '#1c232b' }), s('rect', { x: 212, y: 72, width: 296, height: 40, fill: '#000', opacity: .35 }), inside, door, lamps);
      for (let k = 0; k < 3; k++) inside.append(s('g', { filter: 'url(#jm-sh)' }, s('path', { d: 'M' + (250 + k * 74) + ',300 l12,-34 h42 l12,34 Z', fill: M.d3.face('#eab63a') }), s('path', { d: 'M' + (262 + k * 74) + ',266 h42', stroke: '#fff3c4', 'stroke-width': 3 })));
      inside.append(...[0, 1].map((k) => s('path', { d: 'M' + (287 + k * 74) + ',264 l12,-34 h42 l12,34 Z', fill: M.d3.face('#f2c655'), filter: 'url(#jm-sh)' })), s('path', { d: 'M360,128 l10,24 26,2 -20,17 6,26 -22,-14 -22,14 6,-26 -20,-17 26,-2 Z', fill: M.d3.ball('#ffd75e') }));
      door.append(s('rect', { x: 212, y: 72, width: 296, height: 246, rx: 6, fill: A3.mat.metal('#93a7b8', 'd'), stroke: '#4b5d6c', 'stroke-width': 1.6 }), s('rect', { x: 226, y: 86, width: 268, height: 218, rx: 5, fill: 'none', stroke: '#c5d0da', 'stroke-width': 2, opacity: .7 }));
      [[238, 98], [482, 98], [238, 292], [482, 292]].forEach(([x, y]) => door.append(s('circle', { cx: x, cy: y, r: 6, fill: M.d3.ball('#c7ced6') })));
      const CX = 360, CY = 200;
      dial.append(s('circle', { cx: 0, cy: 0, r: 106, fill: M.d3.face('#2c353f'), stroke: '#dfe6ec', 'stroke-width': 3, filter: 'url(#jm-sh)' }));
      for (let k = 1; k <= 20; k++) { const t = (k - 1) * 18; dial.append(s('g', { transform: 'rotate(' + t + ')' }, s('line', { x1: 0, y1: -103, x2: 0, y2: -94, stroke: '#ffffff', 'stroke-width': 2.4 }), tx(0, -73, String(k), { sz: 18, c: '#ffffff' }))); }
      dial.append(s('circle', { cx: 0, cy: 0, r: 56, fill: M.d3.ball('#d7dde3'), 'data-d3': 1, filter: 'url(#jm-sh)' }), s('rect', { x: -5, y: -50, width: 10, height: 30, rx: 5, fill: M.d3.face('#c8452f') }));
      door.append(s('g', { transform: 'translate(' + CX + ',' + CY + ')' }, dial), s('path', { d: 'M360,100 l-11,-20 h22 Z', fill: '#ffcf4a', stroke: '#7a4a0a', 'stroke-width': 1.5 }));
      door.style.transformOrigin = '212px 195px';
      const sl = M.slider({ label: '다이얼', min: 1, max: 20, value: 1, fmt: (v) => '<span class="g2-a">' + v + '</span>', onInput: (v) => turn(v) });
      const spin = () => dial.setAttribute('transform', 'rotate(' + ang + ')');
      const turn = (v) => { if (open) { sl.set(val); return; } val = Math.max(1, Math.min(20, v)); ang = -(val - 1) * 18; sl.set(val); spin(); };
      dial.style.touchAction = 'none'; dial.style.cursor = 'grab';
      dial.addEventListener('pointerdown', (e) => {
        if (open) return; e.preventDefault(); dial.setPointerCapture(e.pointerId);
        const at = (ev) => { const p = M.svgPt(svg, ev); return M.deg(Math.atan2(p.y - CY, p.x - CX)); }; let last = at(e), acc = ang;
        const mv = (ev) => { const t = at(ev); let d = t - last; if (d > 180) d -= 360; if (d < -180) d += 360; last = t; acc = Math.max(-342, Math.min(0, acc + d)); ang = acc; val = Math.round(-acc / 18) + 1; sl.set(val); spin(); };
        const up = () => { dial.removeEventListener('pointermove', mv); dial.removeEventListener('pointerup', up); dial.removeEventListener('pointercancel', up); turn(val); };
        dial.addEventListener('pointermove', mv); dial.addEventListener('pointerup', up); dial.addEventListener('pointercancel', up);
      });
      const swing = (a, b, end) => tw.run(700, (k) => { const t = a + (b - a) * k; door.style.transform = 'scaleX(' + (1 - t * .82) + ') skewY(' + (-t * 9) + 'deg)'; }, end);
      const top = () => { stat.innerHTML = '<span>' + Math.min(i + 1, N) + ' / ' + N + '번째 금고</span><span>한 번에 연 금고 <b>' + clean + '</b>개</span>'; M.clear(lamps); for (let k = 0; k < N; k++) lamps.append(s('circle', { cx: 212 + k * 33, cy: 61, r: 6, fill: k < i || (k === i && open) ? M.d3.ball('#3fc27c') : '#6e7b87', 'data-d3': 1 })); };
      const act = h('div', { class: 'g2-act' });
      const show = () => {
        const c = list[i]; prob.innerHTML = open ? c.q.replace(BX, '<span class="g2-box" style="border-style:solid">' + c.n + '</span>') : c.q; top();
        M.clear(act); if (!open) act.append(M.btn('−', () => turn(val - 1), 'round'), M.btn('+', () => turn(val + 1), 'round'), M.btn('금고 열기', check, 'primary'), M.btn('힌트', () => { miss = Math.max(1, miss); hint(); }, 'ghost')); else act.append(M.btn(i < N - 1 ? '다음 금고 ▶' : '결과 보기', next, 'primary'));
      };
      const hint = () => M.clear(msg).append(h('div', { class: 'infobox', html: '<b>힌트</b> ' + list[i].hint }));
      const check = () => { const c = list[i]; if (val === c.n) { open = true; if (!miss) clean++; M.cheer('철컥, 열렸어요!'); who.pose('cheer').face('happy'); swing(0, 1, () => { if (open) { A3.win(svg, 360, 170, { r: 130 }); A3.burst(svg, 360, 250, { kind: 'spark', c: '#ffe08a', n: 14, spread: 130 }); } }); M.clear(msg).append(h('div', { class: 'g2-find', html: '<b>비밀번호 ' + c.n + '</b><br>' + c.ex })); show(); } else { miss++; who.pose('think').face('sad'); A3.nudge(door); M.cheer('열리지 않아요', 'bad'); M.shake(prob); hint(); } };
      const next = () => { if (i >= N - 1) { M.clear(act).append(M.btn('새 금고로 다시 하기', start, 'primary')); prob.innerHTML = '금고 ' + N + '개 모두 열기 성공!'; M.clear(msg).append(h('div', { class: 'g2-find', html: '힌트 없이 한 번에 연 금고는 <b>' + clean + '개</b>예요.' + (clean >= 8 ? ' 지수법칙을 자유롭게 쓰고 있어요.' : ' 헷갈린 모양이 무엇이었는지 서로 이야기해 봐요.') })); M.cheer('모두 열었어요!'); return; } i++; open = false; miss = 0; who.pose('think').face('think'); M.clear(msg); swing(1, 0); turn(1); show(); };
      const start = () => { const was = open; list = M.shuffle(LOCK).map((f) => f()); i = 0; clean = 0; miss = 0; open = false; who.pose('think').face('think'); M.clear(msg); if (was) swing(1, 0); turn(1); show(); };
      el.append(h('div', { class: 'g2-safe' }, stat, prob, h('div', { class: 'g2-wrap' }, h('div', { class: 'svgbox' }, svg), h('div', { class: 'g2-side' }, h('div', { class: 'g2-ask' }, '지워진 지수에 다이얼을 맞춰요. 다이얼을 끌어서 돌려도 돼요.'), sl.el, act, msg))));
      start(); return () => tw.stop();
    },
  });

  /* ================= 5. 수족관 어항 ================= */
  const AQ = '#5fb0d8';
  /* 물고기가 어항 위로 한 번 뛰어오른다 */
  const leap = (svg, x, y, w) => {
    if (A3.quiet()) return; const f = s('g', { 'pointer-events': 'none' }); f.append(s('path', { d: 'M-16,0 l-17,-12 q5,12 0,24 Z', fill: M.d3.face('#f28a2e') }), s('ellipse', { cx: 0, cy: 0, rx: 22, ry: 13, fill: M.d3.ball('#ff9f43') }), s('path', { d: 'M-4,-12 q8,-10 14,1 Z', fill: '#f28a2e' }), s('path', { d: 'M2,-12 q5,12 0,24', fill: 'none', stroke: '#fff', 'stroke-width': 4, opacity: .85 }), s('circle', { cx: 13, cy: -3, r: 3, fill: '#22304a' }), s('circle', { cx: 12, cy: -4, r: 1.1, fill: '#fff' })); svg.append(f);
    const x0 = x - w * .28, x1 = x + w * .28; A3.burst(svg, x0, y, { kind: 'drop', n: 9, spread: 60, dir: -Math.PI / 2, fan: 1.8 });
    A3.tween(900, (p) => { const yy = y - 92 * 4 * p * (1 - p) + 8; f.setAttribute('transform', 'translate(' + (x0 + (x1 - x0) * p) + ',' + yy + ') rotate(' + (-52 + 104 * p) + ')'); f.setAttribute('opacity', p > .94 ? 0 : 1); }, (t) => t, () => { f.remove(); if (svg.isConnected) A3.burst(svg, x1, y, { kind: 'drop', n: 12, spread: 70, dir: -Math.PI / 2, fan: 2 }); });
  };
  M.reg('g2u2a5', {
    unit: U, sec: 2, order: 1, page: 43, kind: 'op', title: '어항 공방: 블록으로 세는 단항식의 곱셈과 나눗셈',
    scene: { icon: '▧', tag: '어항 만드는 공방', html: '공방에서는 밑면이 <b>한 변의 길이가 a</b>인 정사각형이고 <b>높이가 b</b>인 유리 블록으로 어항 크기를 가늠해요. 손님은 가로, 세로, 높이만 말하고, 우리는 물이 얼마나 들어갈지 식으로 답해야 하지요.', q: '가로 3a, 세로 2a, 높이 4b인 어항에는 유리 블록이 몇 개 들어갈까? 부피는 어떻게 쓸까?' },
    concept: '<p><b>단항식의 곱셈</b>: 계수는 계수끼리, 문자는 문자끼리 곱해요. 같은 문자끼리의 곱셈은 지수법칙으로 간단히 해요.</p><p class="eq">3a × 2a × 4b = (3 × 2 × 4) × (a × a × b) = 24a<sup>2</sup>b</p><p><b>단항식의 나눗셈</b>: 다음 두 가지 방법으로 계산해요.</p><ul><li>분수의 꼴로 바꾸기: 24a<sup>2</sup>b ÷ 6a<sup>2</sup> = ' + fr('24a<sup>2</sup>b', '6a<sup>2</sup>') + ' = 4b</li><li>곱셈으로 바꾸기: 24a<sup>2</sup>b ÷ 6a<sup>2</sup> = 24a<sup>2</sup>b × ' + fr(1, '6a<sup>2</sup>') + ' = 4b</li></ul><p>나누는 식에 분수가 있으면 역수를 곱하는 방법이 편리해요. 이때 ' + fr(2, 3) + 'a의 역수는 ' + fr(3, '2a') + '이에요.</p>',
    notes: { ask: ['블록의 개수는 식의 어느 부분과 같나요?', '블록 한 개의 부피는 식의 어느 부분과 같나요?', '부피와 밑넓이를 알 때 높이는 어떤 계산으로 구하나요?'], err: ['3a × 2a를 6a로 쓰고 a의 지수를 빠뜨림', '÷ (2/3)a를 × (3/2)a로 바꾸어 a를 분자에 둠'], min: 14 },
    mount(el) {
      const UA = 74, UB = 46, KX = .46, KY = .34;
      const frame = (svg, o) => { /* 유리 어항과 블록 */
        const { p, q, r, fill, c = AQ, cells = true } = o, k = Math.min(1, 470 / (p * UA + q * UA * KX), 300 / (r * UB + q * UA * KY)), w = p * UA * k, dx = q * UA * KX * k, dy = q * UA * KY * k, ht = r * UB * k, x = 370 - (w + dx) / 2, y = 372, f = fill == null ? ht : fill * UB * k;
        const g = s('g'); g.append(M.d3.shadow(x + (w + dx) / 2, y + 4, (w + dx) / 2 + 16, 15, .3));
        g.append(s('path', { d: 'M' + (x + dx) + ',' + (y - dy) + ' h' + w + ' M' + (x + dx) + ',' + (y - dy) + ' v' + (-ht) + ' M' + (x + dx) + ',' + (y - dy) + ' L' + x + ',' + y, stroke: '#7f9aa8', 'stroke-width': 2, 'stroke-dasharray': '5 5', fill: 'none' }));
        if (f > .5) g.append(solid(x, y, w, f, dx, dy, c, cells ? { nx: p, ny: Math.max(1, Math.round(f / (UB * k))), nz: q, lw: 1.7 } : { lw: 1.7 }));
        g.append(s('path', { d: 'M' + x + ',' + y + ' v' + (-ht) + ' h' + w + ' v' + ht + ' Z M' + x + ',' + (y - ht) + ' l' + dx + ',' + (-dy) + ' h' + w + ' l' + (-dx) + ',' + dy + ' M' + (x + w + dx) + ',' + (y - ht - dy) + ' v' + ht + ' l' + (-dx) + ',' + dy, fill: A3.mat.glass('#bfe3f7'), 'fill-opacity': .22, stroke: '#5f93b4', 'stroke-width': 2.6, 'stroke-linejoin': 'round' }), s('path', { d: 'M' + (x + 9) + ',' + (y - ht + 14) + ' v' + Math.max(12, ht * .5), stroke: '#ffffff', 'stroke-width': 5, opacity: .55, 'stroke-linecap': 'round' }));
        svg.append(g); return { x, y, w, dx, dy, ht, k };
      };
      const L = (n, v) => (n === 1 ? '' : n) + v;
      const m1 = (box) => {
        let p = 3, q = 2, r = 4, open = false, fl = 0, stopF = () => {}, last = null; const back = floor(740, 430, 316);
        const svg = M.svg(740, 430), eq = h('div', { class: 'g2-eq' }), read = h('div', { class: 'g2-read' });
        const draw = () => {
          M.clear(svg); svg.append(back); const d = frame(svg, { p, q, r, fill: open ? fl : 0 }); last = d;
          svg.append(tx(d.x + d.w / 2, 402, '가로 ' + L(p, 'a'), { sz: 23, c: CA }), tx(d.x + d.w + d.dx / 2 + 14, d.y - d.dy / 2 + 20, '세로 ' + L(q, 'a'), { sz: 22, c: CA, a: 'start' }), tx(d.x - 14, d.y - d.ht / 2 + 7, '높이 ' + L(r, 'b'), { sz: 23, c: CB, a: 'end' }));
          eq.innerHTML = '<span class="g2-a">' + L(p, 'a') + '</span> × <span class="g2-a">' + L(q, 'a') + '</span> × <span class="g2-b">' + L(r, 'b') + '</span> = ' + (open ? '<span class="g2-g">' + mono(p * q * r, [['a', 2], ['b', 1]]) + '</span><small>(' + p + ' × ' + q + ' × ' + r + ') × (a × a × b)</small>' : '<span class="g2-box">?</span><small>블록을 채우기 전에 부피를 먼저 식으로 써 봐요</small>');
          M.clear(read); if (open) read.append(h('div', null, h('span', null, '블록의 개수 (계수끼리)'), h('b', null, p + ' × ' + q + ' × ' + r + ' = ' + p * q * r)), h('div', null, h('span', null, '블록 한 개 (문자끼리)'), h('b', { html: 'a × a × b = a<sup>2</sup>b' })));
        };
        const sl = (lab, max, v, fn, u) => M.slider({ label: lab, min: 1, max, value: v, fmt: (k) => L(k, u), onInput: (k) => { stopF(); fn(k); open = false; draw(); } }).el;
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'g2-side' }, sl('가로', 5, p, (v) => (p = v), 'a'), sl('세로', 4, q, (v) => (q = v), 'a'), sl('높이', 5, r, (v) => (r = v), 'b'), h('div', { class: 'g2-act' }, M.btn('블록 채우기', () => { if (open) return; open = true; stopF(); stopF = A3.tween(700, (t) => { fl = r * t; draw(); }, 'out', () => { if (svg.isConnected) [.25, .5, .75].forEach((v) => A3.burst(svg, last.x + last.dx / 2 + last.w * v, last.y - last.ht - last.dy / 2, { kind: 'star', n: 5, spread: 70, size: 8 })); }); }, 'primary'), M.btn('비우기', () => { stopF(); open = false; draw(); })), read, h('div', { class: 'infobox', html: '블록 한 개: 가로 a, 세로 a, 높이 b' }))));
        draw();
      };
      const m2 = (box) => {
        let p, q, r, k, done; const tw = tween(), back = floor(740, 430, 316); let lv = 0, last = null;
        const svg = M.svg(740, 430), eq = h('div', { class: 'g2-eq' }), msg = h('div'), way = h('div');
        const Vh = (n) => mono(n, [['a', 2], ['b', 1]]), Bh = () => mono(p * q, [['a', 2]]);
        const draw = () => {
          M.clear(svg); svg.append(back); const d = last = frame(svg, { p, q, r: 6, fill: lv, c: done ? '#4fb98a' : AQ, cells: done });
          svg.append(tx(d.x + d.w / 2, 402, '밑넓이 ' + (p * q === 1 ? '' : p * q) + 'a^{2}', { sz: 23, c: CA }), tx(d.x - 14, d.y - Math.max(16, lv * UB * d.k / 2) + 7, done ? '높이 ' + L(r, 'b') : '높이 ?', { sz: 23, c: CB, a: 'end' }));
        };
        const text = () => {
          eq.innerHTML = '<small>물의 부피 ' + Vh(p * q * r) + ', 밑넓이 ' + Bh() + '</small>' + Vh(p * q * r) + ' ÷ ' + Bh() + ' = ' + (done ? '<span class="g2-g">' + L(r, 'b') + '</span>' : '<span class="g2-box">?</span>');
          M.clear(msg); M.clear(way);
          if (k) msg.append(h('div', { class: done ? 'g2-find' : 'infobox', html: '높이를 ' + L(k, 'b') + '라고 하면 부피는<br>' + Bh() + ' × ' + L(k, 'b') + ' = <b>' + Vh(p * q * k) + '</b>' + (done ? '. 딱 맞아요!' : k < r ? '. 물이 남아요.' : '. 물이 모자라요.') }));
          if (done) way.append(h('div', { class: 'g2-ex', html: '<b>분수의 꼴</b> ' + fr(Vh(p * q * r), Bh()) + ' = ' + L(r, 'b') + '<br><b>곱셈으로</b> ' + Vh(p * q * r) + ' × ' + fr(1, Bh()) + ' = ' + L(r, 'b') }));
        };
        const btns = h('div', { class: 'g2-act' });
        const guess = (v) => { if (done) return; k = v; const f = lv; tw.run(650, (t) => { lv = f + (v - f) * t; draw(); }, () => { if (v === r) { done = true; M.cheer('높이를 찾았어요!'); draw(); leap(svg, last.x + last.w / 2 + last.dx / 2, last.y - lv * UB * last.k - last.dy / 2, last.w + last.dx); } text(); }); text0(); };
        const text0 = () => [...btns.children].forEach((b, i) => b.classList.toggle('on', i + 1 === k));
        const fresh = () => { p = R(2, 4); q = R(1, 3); r = R(2, 6); k = 0; done = false; lv = 0; draw(); text(); text0(); };
        for (let v = 1; v <= 6; v++) btns.append(h('button', { class: 'g2-chip', onclick: () => guess(v) }, L(v, 'b')));
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'g2-side' }, h('div', { class: 'g2-ask' }, '정해진 양의 물을 모두 부으면 높이는 얼마일까요?'), btns, msg, way, h('div', { class: 'g2-act' }, M.btn('다른 어항 ▶', fresh)))));
        fresh(); return () => tw.stop();
      };
      const G = [
        () => { const a = R(2, 6), b = R(2, 5), m = R(1, 4), n = R(2, 4), sg = P([1, -1]); return { q: mono(a, [['x', m]]) + ' × ' + par(mono(sg * b, [['x', n], ['y', 1]])), c: [mono(sg * a * b, [['x', m + n], ['y', 1]]), mono(sg * (a + b), [['x', m + n], ['y', 1]]), mono(sg * a * b, [['x', m * n + (m * n === m + n ? 1 : 0)], ['y', 1]]), mono(-sg * a * b, [['x', m + n], ['y', 1]])], ex: '계수끼리 ' + a + ' × ' + par(mn(sg * b)) + ' = ' + mn(sg * a * b) + ', 문자끼리 ' + E('x', m) + ' × ' + E('x', n) + ' = ' + E('x', m + n) }; },
        () => { const b = R(2, 6), k = R(2, 6), m = R(3, 7), n = R(1, 2), sg = P([1, -1]); return { q: mono(b * k, [['a', m], ['b', 2]]) + ' ÷ ' + par(mono(sg * b, [['a', n], ['b', 1]])), c: [mono(sg * k, [['a', m - n], ['b', 1]]), mono(sg * k, [['a', m - n], ['b', 2]]), mono(-sg * k, [['a', m - n], ['b', 1]]), mono(sg * k, [['a', m + n], ['b', 3]])], ex: fr(mono(b * k, [['a', m], ['b', 2]]), mono(sg * b, [['a', n], ['b', 1]])) + '에서 계수끼리, 문자끼리 약분하면 ' + mono(sg * k, [['a', m - n], ['b', 1]]) }; },
        () => { const [u, d] = P([[2, 3], [3, 2], [3, 4], [2, 5], [4, 3], [5, 2]]), k = R(2, 4), m = R(3, 6); return { q: mono(u * k, [['x', m], ['y', 2]]) + ' ÷ ' + fr(u, d) + 'x', c: [mono(d * k, [['x', m - 1], ['y', 2]]), mono(d * k, [['x', m + 1], ['y', 2]]), mono(k, [['x', m - 1], ['y', 2]]), mono(d * k, [['x', m - 1], ['y', 1]])], ex: fr(u, d) + 'x의 역수는 ' + fr(d, u + 'x') + (d === 3 ? '이에요. ' : '예요. ') + mono(u * k, [['x', m], ['y', 2]]) + ' × ' + fr(d, u + 'x') + ' = ' + mono(d * k, [['x', m - 1], ['y', 2]]) }; },
        () => { const c = R(2, 3), m = R(2, 4), a = R(2, 5); return { q: mono(a, [['x', 1], ['y', 1]]) + ' × (−' + c + E('x', m) + ')<sup>2</sup>', c: [mono(a * c * c, [['x', 2 * m + 1], ['y', 1]]), mono(-a * c * c, [['x', 2 * m + 1], ['y', 1]]), mono(a * c, [['x', 2 * m + 1], ['y', 1]]), mono(a * c * c, [['x', m + 3 + (m === 2 ? 1 : 0)], ['y', 1]])], ex: '거듭제곱을 먼저 계산해요. (−' + c + E('x', m) + ')<sup>2</sup> = ' + mono(c * c, [['x', 2 * m]]) + '이므로 ' + mono(a, [['x', 1], ['y', 1]]) + ' × ' + mono(c * c, [['x', 2 * m]]) + ' = ' + mono(a * c * c, [['x', 2 * m + 1], ['y', 1]]) }; },
        () => { const c = R(2, 5), k = R(2, 5), e = R(2, 4); return { q: mono(c * k, [['a', 3], ['b', 1]]) + ' ÷ ' + mono(c, [['a', 2]]) + ' × ' + mono(e, [['a', 1], ['b', 2]]), c: [mono(k * e, [['a', 2], ['b', 3]]), mono(k * e, [['a', 1], ['b', 3]]), mono(k * e, [['a', 6], ['b', 3]]), mono(k * e, [['a', 2], ['b', 2]])], ex: '나눗셈을 곱셈으로 바꾸어 앞에서부터 계산해요. ' + mono(k, [['a', 1], ['b', 1]]) + ' × ' + mono(e, [['a', 1], ['b', 2]]) + ' = ' + mono(k * e, [['a', 2], ['b', 3]]) }; },
      ];
      let last = -1;
      return modes(el, [{ label: '① 블록 채우기 (곱셈)', mount: m1 }, { label: '② 물 높이 찾기 (나눗셈)', mount: m2 }, { label: '③ 계산 연습', mount: (b) => drill(b, () => { let k; do k = R(0, G.length - 1); while (k === last); last = k; return G[k](); }, '계수는 계수끼리, 문자는 문자끼리') }]);
    },
  });

  /* ================= 6. 분식집 주문서 ================= */
  /* 일차식 표기: a, b */
  const ab = (p, q) => M.poly([[p, 'a'], [q, 'b']]);
  const bowl = () => { const g = s('g', { filter: 'url(#jm-sh)' }); g.append(s('path', { d: 'M-29,-4 q3,28 29,28 q26,0 29,-28 Z', fill: M.d3.cyl('#e3edf4') }), s('ellipse', { cx: 0, cy: -4, rx: 29, ry: 10, fill: '#fbfdff', stroke: '#bcd0e3', 'stroke-width': 1.2 }), s('ellipse', { cx: 0, cy: -4, rx: 24, ry: 7.6, fill: M.d3.face('#c93a22') }), s('rect', { x: -17, y: -10, width: 15, height: 6.5, rx: 3.2, fill: M.d3.face('#e9f5fe'), transform: 'rotate(-12 -10 -7)' }), s('rect', { x: 2, y: -8, width: 15, height: 6.5, rx: 3.2, fill: M.d3.face('#e9f5fe'), transform: 'rotate(10 9 -5)' }), tx(0, 17, 'a', { sz: 19, c: '#a3301c' })); return g; };
  const cup = () => { const g = s('g', { filter: 'url(#jm-sh)' }); g.append(s('path', { d: 'M-19,-14 l5,38 h28 l5,-38 Z', fill: M.d3.cyl('#5d9be0') }), s('path', { d: 'M4,-14 l5,-17 h9', fill: 'none', stroke: '#d9563f', 'stroke-width': 4, 'stroke-linecap': 'round' }), s('ellipse', { cx: 0, cy: -14, rx: 21, ry: 6.5, fill: '#ffffff', stroke: '#b9cbe0', 'stroke-width': 1.2 }), tx(0, 14, 'b', { sz: 20, c: '#ffffff' })); return g; };
  const tick = (l, c) => { const g = s('g', { filter: 'url(#jm-sh)' }); g.append(s('path', { d: 'M-30,-19 h60 v12 a7,7 0 0 0 0,14 v12 h-60 v-12 a7,7 0 0 0 0,-14 Z', fill: M.d3.face('#f8fbfd'), stroke: c, 'stroke-width': 2.6 }), s('line', { x1: -30, y1: 13, x2: 30, y2: 13, stroke: c, 'stroke-width': 1.4, 'stroke-dasharray': '3 3', opacity: .6 }), tx(0, 7, '−' + l, { sz: 22, c })); return g; };
  M.reg('g2u2a6', {
    unit: U, sec: 3, order: 1, page: 48, kind: 'op', title: '분식집 주문서: 더하고, 취소하고, 정리하기',
    scene: { icon: '≡', tag: '학교 앞 분식집', html: '떡볶이 한 그릇은 <b>a원</b>, 음료 한 잔은 <b>b원</b>이에요. 음료 쿠폰을 한 장 내면 음료 한 잔 값 b원을 빼 줘서 <b>−b원</b>이 되지요. 주문을 취소하면 주문서에 적힌 것이 <b>모두 거꾸로</b> 돼요.', q: '떡볶이와 음료 쿠폰이 함께 적힌 주문을 취소하면, 쿠폰은 어떻게 계산해야 할까?' },
    concept: '<ul><li>다항식의 덧셈과 뺄셈은 괄호가 있으면 먼저 <b>괄호를 풀고</b>, <b>동류항끼리 모아서</b> 계산해요.</li><li>괄호 앞이 −이면 괄호 안의 <b>모든 항의 부호</b>가 바뀌어요.</li></ul><p class="eq">(3a − 2b) − (2a − b) = 3a − 2b − 2a + b = a − b</p><p>한 문자에 대한 차수가 2인 다항식을 그 문자에 대한 <b>이차식</b>이라고 해요. 이차식도 x<sup>2</sup>항, x항, 상수항끼리 모아서 계산해요. x<sup>2</sup>과 x는 차수가 다르므로 동류항이 아니에요.</p>',
    notes: { ask: ['주문을 취소하면 쿠폰은 왜 +b가 되나요?', '떡볶이와 음료를 합쳐 하나의 항으로 쓸 수 없는 까닭은 무엇인가요?'], err: ['−(2a − b)를 −2a − b로 써서 뒤 항의 부호를 그대로 둠', '3a + 2b를 5ab로 합침', 'x²과 x를 동류항으로 보고 더함'], min: 14 },
    mount(el) {
      const m1 = (box) => {
        let A = [3, -2], B = [2, -1], op = -1, st = 0, tk = [], timer = 0;
        const svg = M.svg(820, 440), eq = h('div', { class: 'g2-eq' }), read = h('div', { class: 'ptitle' });
        const NAME = ['주문서 읽기', '괄호 풀기', '동류항끼리 모으기', '반대 부호 짝 지우기'];
        const pic = (t) => { M.clear(t.el).append(t.sg > 0 ? (t.k ? cup() : bowl()) : tick(t.k ? 'b' : 'a', t.k ? CB : CA)); };
        const bill = (x, title, sub, c) => { const g = s('g', { filter: 'url(#jm-sh-lg)' }); let z = 'M' + x + ',34 h372 v346 '; for (let i = 0; i < 12; i++) z += 'l-15.5,' + (i % 2 ? -11 : 11) + ' '; for (let i = 0; i < 12; i++) z += 'l-15.5,' + (i % 2 ? -11 : 11) + ' '; g.append(s('path', { d: z + 'Z', fill: A3.mat.paper('#fdfdfb') }), s('rect', { x, y: 34, width: 372, height: 44, fill: M.d3.face(c) }), tx(x + 186, 64, title, { sz: 23, c: '#ffffff' }), tx(x + 186, 362, sub, { sz: 27 })); return g; };
        const bg = s('g'), tg = s('g'); svg.append(s('rect', { x: 0, y: 0, width: 820, height: 440, fill: A3.mat.wood('#cfa06a') }), s('path', { d: 'M0,110 h820 M0,220 h820 M0,330 h820', stroke: '#8f6234', 'stroke-width': 2, opacity: .35 }), s('rect', { x: 0, y: 0, width: 820, height: 440, fill: 'url(#ja-vig)' }), bg, tg);
        const make = () => { M.clear(tg); tk = []; [A, B].forEach((o, src) => [0, 1].forEach((k) => { for (let i = 0; i < Math.abs(o[k]); i++) { const t = { src, k, sg: Math.sign(o[k]), i, dead: false, el: s('g'), out: s('g', { class: 'g2-tok' }) }; t.out.append(t.el); tg.append(t.out); pic(t); tk.push(t); } })); };
        const place = () => {
          tk.forEach((t) => { let x, y; if (st < 2) { x = (t.src ? 430 : 18) + 52 + t.i * 72; y = t.k ? 270 : 150; } else { const L = tk.filter((z) => z.k === t.k && z.sg === t.sg), j = L.indexOf(t); x = (t.k ? 430 : 18) + 44 + (j % 5) * 70; y = (t.sg > 0 ? 126 : 244) + Math.floor(j / 5) * 56; } t.out.style.transform = 'translate(' + x + 'px,' + y + 'px)'; t.out.style.opacity = t.dead ? 0 : 1; });
        };
        const board = () => {
          M.clear(bg); const s2 = op > 0 ? 1 : -1, tot = [A[0] + s2 * B[0], A[1] + s2 * B[1]];
          if (st < 2) bg.append(bill(18, '첫째 주문서', ab(...A), '#4f7f5b'), bill(430, op > 0 ? '둘째 주문서 (추가)' : st ? '취소한 둘째 주문서' : '둘째 주문서 (취소할 것)', st && op < 0 ? ab(-B[0], -B[1]) : ab(...B), op > 0 ? '#4f7f5b' : '#b0452f'));
          else bg.append(bill(18, '떡볶이 a', st === 3 ? '모으면 ' + (tot[0] ? ab(tot[0], 0) : '0') : ab(A[0], 0) + (s2 * B[0] >= 0 ? ' + ' : ' − ') + ab(Math.abs(B[0]), 0), '#a8432c'), bill(430, '음료 b', st === 3 ? '모으면 ' + (tot[1] ? ab(0, tot[1]) : '0') : (A[1] ? ab(0, A[1]) : '0') + (s2 * B[1] >= 0 ? ' + ' : ' − ') + (B[1] ? ab(0, Math.abs(B[1])) : '0'), '#33639f'));
        };
        const text = () => {
          const o = op > 0 ? ' + ' : ' − ', s2 = op > 0 ? 1 : -1, L = '(' + ab(...A) + ')' + o + '(' + ab(...B) + ')';
          const j = (t) => (/^−/.test(t) ? ' − ' + t.slice(1) : ' + ' + t);
          const f = ab(...A) + '<span class="g2-flip">' + (j(M.poly([[s2 * B[0], 'a'], [s2 * B[1], 'b']]))) + '</span>';
          const col = [A[0], s2 * B[0]].map((c, i) => (i ? j(ab(c, 0)) : ab(c, 0))).join('') + [A[1], s2 * B[1]].filter((c) => c).map((c) => j(ab(0, c))).join('');
          const rows = [L, '= ' + f, '= ' + col, '= <span class="g2-g">' + ab(A[0] + s2 * B[0], A[1] + s2 * B[1]) + '</span>'];
          eq.innerHTML = rows.slice(0, st + 1).join('<br>') + (st === 1 && op < 0 ? '<small>괄호 안의 모든 항의 부호가 바뀌었어요</small>' : '');
          read.textContent = (st + 1) + '단계: ' + NAME[st]; nx.disabled = st === 3; pv.disabled = st === 0;
        };
        const to = (k, quick) => { clearTimeout(timer); if (k === 0 || quick) make(); st = k;
          tk.forEach((t) => { if (t.src === 1) { const g0 = Math.sign(B[t.k]) * (op < 0 && k >= 1 ? -1 : 1); if (g0 !== t.sg) { t.sg = g0; pic(t); } } t.dead = false; });
          if (k === 3) [0, 1].forEach((c) => { const p = tk.filter((t) => t.k === c && t.sg > 0), q = tk.filter((t) => t.k === c && t.sg < 0), n = Math.min(p.length, q.length); p.slice(p.length - n).concat(q.slice(q.length - n)).forEach((t) => (t.dead = true)); });
          board(); place(); text();
          if (k === 3) later(480, svg, () => { if (st !== 3) return; tk.filter((t) => t.dead).forEach((t) => { const p = /translate\(([-\d.]+)px, ?([-\d.]+)px/.exec(t.out.style.transform); if (p) A3.burst(svg, +p[1], +p[2], { kind: 'spark', n: 6, spread: 46, c: t.k ? '#7fb3ef' : '#ff9d86' }); }); [204, 616].forEach((x) => A3.burst(svg, x, 340, { kind: 'star', n: 7, spread: 90, size: 9 })); }); };
        const nx = M.btn('다음 단계 ▶', () => { if (st < 3) to(st + 1); }, 'primary'), pv = M.btn('◀ 이전', () => { if (st > 0) to(st - 1, true); });
        const stp = (lab, o, k, lo, hi) => { const n = M.stepperNum({ label: lab, min: lo, max: hi, value: o()[k], onChange: (v) => { o()[k] = v; to(0); } }); n.set(o()[k]); return n.el; };
        const ctl = h('div', { class: 'g2-side' });
        const ctrls = () => M.clear(ctl).append(M.seg([{ label: '두 주문 더하기', value: 1 }, { label: '둘째 주문 취소하기', value: -1 }], op, (v) => { op = v; to(0); }),
          stp('첫째 떡볶이 a', () => A, 0, 1, 4), stp('첫째 음료 b', () => A, 1, -4, 4), stp('둘째 떡볶이 a', () => B, 0, 1, 4), stp('둘째 음료 b', () => B, 1, -4, 4), h('small', { class: 'muted' }, '음료의 수가 음수이면 음료 쿠폰의 장수를 뜻해요.'), h('div', { class: 'g2-act' }, pv, nx), read);
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), ctl)); ctrls(); to(0);
        return () => clearTimeout(timer);
      };
      const m2 = (box) => {
        let A, B, k, v, res, show, sg;
        const area = h('div', { class: 'g2-cols' }), msg = h('div'), eq = h('div', { class: 'g2-eq' }), ctl = h('div', { class: 'g2-read' }), act = h('div', { class: 'g2-act' });
        const nz = () => { let t; do t = R(-6, 6); while (!t); return t; };
        const q2 = (c) => M.poly([[c[0], 'x²'], [c[1], 'x'], [c[2], '']]);
        const ANS = () => A.map((c, i) => c + sg * k * B[i]);
        const cell = (c, u, first) => (c === 0 ? '0' : (c < 0 ? '−' : first ? '' : '+') + (u && Math.abs(c) === 1 ? '' : Math.abs(c)) + u);
        const X = ['x<sup>2</sup>', 'x', ''];
        const draw = () => {
          const S = B.map((c) => sg * k * c);
          eq.innerHTML = '(' + q2(A) + ') ' + (sg > 0 ? '+' : '−') + ' ' + (k > 1 ? k : '') + '(' + q2(B) + ')';
          M.clear(area).append(h('span'), ...['x<sup>2</sup>항', 'x항', '상수항'].map((t) => h('span', { class: 'hd', html: t })), h('span'), ...A.map((c, i) => h('span', { html: cell(c, X[i], i === 0) })),
            h('span', { class: 'g2-flip', style: { whiteSpace: 'nowrap' } }, show ? '+' : (sg > 0 ? '+' : '−') + (k > 1 ? ' ' + k + ' × (' : '')), ...(show ? S : B).map((c, i) => h('span', { class: show ? 'g2-flip' : '', html: cell(c, X[i], i === 0) + (!show && k > 1 && i === 2 ? ' )' : '') })), h('i', { class: 'bar' }), h('span', null, '='), ...v.map((c, i) => h('span', { class: 'ans' + (res ? (c === ANS()[i] ? ' ok' : ' no') : ''), html: cell(c, X[i], i === 0) })));
        };
        const ck = () => { res = true; const bad = v.map((c, i) => c !== ANS()[i]); draw(); M.clear(msg);
          if (!bad.some(Boolean)) { M.cheer('정답!'); msg.append(h('div', { class: 'g2-find', html: '계산한 식은 <b>' + q2(ANS()) + '</b>' + (ANS()[2] ? (jong(ANS()[2]) ? '이에요' : '예요') : ANS()[1] ? '예요' : '이에요') + '. 같은 줄의 동류항끼리만 더했어요.' })); }
          else { M.cheer('빨간 칸을 다시 봐요', 'bad'); const w = v.some((c, i) => i > 0 && bad[i] && c === A[i] - k * B[i] * sg); msg.append(h('div', { class: 'infobox', html: w ? '괄호 앞의 부호와 수가 뒤에 있는 항에도 똑같이 곱해졌는지 살펴봐요.' : '빨간 칸의 동류항끼리만 다시 계산해 봐요.' })); } };
        const fresh = () => { A = [R(2, 5), nz(), nz()]; B = [R(1, 4), nz(), nz()]; sg = P([1, -1, -1]); k = P([1, 1, 2, 3]); if (A[0] + sg * k * B[0] === 0) A[0]++; v = [0, 0, 0]; res = false; show = false; M.clear(msg); M.clear(ctl);
          ['x<sup>2</sup>의 계수', 'x의 계수', '상수항'].forEach((t, i) => ctl.append(M.stepperNum({ label: t, min: -30, max: 30, value: 0, onChange: (n) => { v[i] = n; res = false; draw(); } }).el));
          M.clear(act).append(M.btn('확인하기', ck, 'primary'), M.btn('괄호 풀어 보기', () => { show = true; draw(); }), M.btn('다른 문제 ▶', fresh, 'ghost')); draw(); };
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, eq, area, msg), h('div', { class: 'g2-side' }, h('div', { class: 'g2-ask' }, '세로로 줄을 맞추면 동류항이 한 줄에 와요. 결과를 만들어 봐요.'), ctl, act)));
        fresh();
      };
      return modes(el, [{ label: '① 주문서 합치기와 취소하기', mount: m1 }, { label: '② 이차식 세로로 계산하기', mount: m2 }]);
    },
  });

  /* ================= 7. 텃밭 나누기 ================= */
  const garden = (svg, x, y, w, ht, c, lab, cols, rows, kind) => { /* 위에서 본 텃밭 */
    if (w < 2) return; const g = s('g');
    g.append(s('rect', { x: x + 4, y: y + 7, width: w, height: ht, rx: 5, fill: '#1b375c', opacity: .3, filter: 'url(#jm-blur)' }), s('rect', { x, y, width: w, height: ht, rx: 3, fill: A3.mat.wood('#b98049') }), s('rect', { x: x + 6, y: y + 6, width: w - 12, height: ht - 12, rx: 3, fill: A3.mat.soil(c) }), s('rect', { x: x + 6, y: y + 6, width: w - 12, height: 6, fill: '#000', opacity: .2 }));
    const cw = w / cols, ch = ht / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const cx = x + cw * (i + .5), cy = y + ch * (j + .5), r = Math.min(cw, ch) * .24;
      [[-.27, -.28], [.27, -.28], [-.27, .28], [.27, .28]].forEach(([a, b]) => { const px = cx + a * cw, py = cy + b * ch, z = Math.max(3.6, Math.min(9, r * .8)); g.append(s('ellipse', { cx: px + 2, cy: py + 4, rx: z, ry: z * .7, fill: '#0d1e35', opacity: .28 }), s('circle', { cx: px, cy: py, r: z, fill: M.d3.ball(kind ? '#e88a3a' : '#5fae4d'), 'data-d3': 1 })); }); }
    let d = ''; for (let i = 1; i < cols; i++) d += 'M' + (x + cw * i) + ',' + y + ' v' + ht + ' '; for (let j = 1; j < rows; j++) d += 'M' + x + ',' + (y + ch * j) + ' h' + w + ' ';
    g.append(s('path', { d, stroke: '#eaf6fe', 'stroke-width': 2.2, opacity: .85 }), s('rect', { x, y, width: w, height: ht, rx: 3, fill: 'none', stroke: '#8a5a2e', 'stroke-width': 2, opacity: .7 }));
    if (lab) { const lw = lab.replace(/[\^{}]/g, '').length * 15 + 26; g.append(s('g', { filter: 'url(#jm-sh)' }, s('rect', { x: x + w / 2 - lw / 2, y: y + ht / 2 - 20, width: lw, height: 40, rx: 11, fill: '#f8fbfd', stroke: '#b58a50', 'stroke-width': 1.5 })), tx(x + w / 2, y + ht / 2 + 8, lab, { sz: 24 })); }
    svg.append(g);
  };
  const dimH = (x1, x2, y, lab, c) => s('g', null, s('path', { d: 'M' + x1 + ',' + (y - 7) + ' v14 M' + x2 + ',' + (y - 7) + ' v14 M' + x1 + ',' + y + ' H' + x2, stroke: c, 'stroke-width': 2.6 }), tx((x1 + x2) / 2, y - 11, lab, { sz: 23, c }));
  const dimV = (x, y1, y2, lab, c) => s('g', null, s('path', { d: 'M' + (x - 7) + ',' + y1 + ' h14 M' + (x - 7) + ',' + y2 + ' h14 M' + x + ',' + y1 + ' V' + y2, stroke: c, 'stroke-width': 2.6 }), tx(x - 14, (y1 + y2) / 2 + 8, lab, { sz: 23, c, a: 'end' }));
  const N1 = (n, v) => (n === 1 ? '' : n) + v;
  /* 위에서 본 잔디밭 */
  const lawn = () => { const g = s('g', { 'pointer-events': 'none' }), rd = A3.rng(8); g.append(s('rect', { x: 0, y: 0, width: 820, height: 470, fill: A3.mat.grass('#a8d68f') }), s('rect', { x: 0, y: 0, width: 820, height: 470, fill: 'url(#ja-vig)' })); for (let i = 0; i < 9; i++) g.append(A3.flower(20 + rd() * 780, i % 2 ? 28 + rd() * 14 : 462, .55, ['#ff8fa8', '#ffffff', '#ffd24a'][i % 3])); return g; };
  M.reg('g2u2a7', {
    unit: U, sec: 4, order: 1, page: 53, kind: 'op', title: '텃밭 넓이 계산: 펼치고 나누기',
    scene: { icon: '▦', tag: '학교 텃밭', html: '우리 반 텃밭은 상추밭과 당근밭이 나란히 붙어 있고 <b>세로의 길이가 같아요</b>. 전체 넓이는 큰 직사각형 하나로 구할 수도 있고, 두 밭을 따로 구해 더할 수도 있지요.', q: '두 방법으로 쓴 식은 왜 항상 같을까? 거꾸로 전체 넓이를 세로의 길이로 나누면 무엇이 나올까?' },
    concept: '<p>단항식과 다항식의 곱을 <b>분배법칙</b>을 이용하여 하나의 다항식으로 나타내는 것을 <b>전개</b>한다고 해요.</p><p class="eq">2x(3x + 2y) = 2x × 3x + 2x × 2y = 6x<sup>2</sup> + 4xy</p><p>다항식을 단항식으로 나눌 때는 나눗셈을 곱셈으로 바꾸거나 분수의 꼴로 바꾸어, <b>다항식의 모든 항</b>을 단항식으로 나눠요.</p><p class="eq">(6x<sup>2</sup> + 4xy) ÷ 2x = ' + fr('6x<sup>2</sup> + 4xy', '2x') + ' = ' + fr('6x<sup>2</sup>', '2x') + ' + ' + fr('4xy', '2x') + ' = 3x + 2y</p><p>덧셈, 뺄셈, 곱셈, 나눗셈이 섞여 있으면 곱셈과 나눗셈을 먼저 해요.</p>',
    notes: { ask: ['두 밭으로 나누어 구한 넓이와 한 번에 구한 넓이가 같은 까닭은 무엇인가요?', '넓이를 세로로 나눌 때 왜 두 밭을 모두 나누어야 하나요?', 'x와 y의 길이가 달라져도 식이 그대로인가요?'], err: ['2x(3x + 2y)를 6x² + 2y로 써서 뒤 항에 곱하지 않음', '(6x² + 4xy) ÷ 2x를 3x + 4xy로 써서 앞 항만 나눔'], min: 13 },
    mount(el) {
      const SC = 28;
      const area2 = (p, q, r) => M.poly([[p * q, 'x²'], [p * r, 'xy']]), wid = (q, r) => M.poly([[q, 'x'], [r, 'y']]);
      const m1 = (box) => {
        let p = 2, q = 3, r = 2, x = 3, y = 2, open = false, mid = [0, 0, 0]; const back = lawn();
        const svg = M.svg(820, 470), eq = h('div', { class: 'g2-eq' }), num = h('div');
        const draw = () => {
          M.clear(svg); svg.append(back);
          const k = Math.min(SC, 640 / (q * x + r * y), 345 / (p * x)), w1 = q * x * k, w2 = r * y * k, H = p * x * k, x0 = 455 - (w1 + w2) / 2, y0 = 270 - H / 2; mid = [x0 + w1 / 2, x0 + w1 + w2 / 2, y0 + H / 2];
          garden(svg, x0, y0, w1, H, '#7b5230', open ? (p * q === 1 ? '' : p * q) + 'x^{2}' : '', q, p, 0); garden(svg, x0 + w1, y0, w2, H, '#8a5a2e', open ? N1(p * r, 'xy') : '', r, p, 1);
          svg.append(dimH(x0, x0 + w1, y0 - 18, N1(q, 'x'), CG), dimH(x0 + w1, x0 + w1 + w2, y0 - 18, N1(r, 'y'), '#b4570f'), dimV(x0 - 20, y0, y0 + H, N1(p, 'x'), CV));
          const A = p * x * (q * x + r * y);
          eq.innerHTML = '<span class="g2-v">' + N1(p, 'x') + '</span>(' + wid(q, r) + ') = ' + (open ? '<span class="g2-g">' + area2(p, q, r) + '</span><small><span class="g2-v">' + N1(p, 'x') + '</span> × ' + N1(q, 'x') + ' + <span class="g2-v">' + N1(p, 'x') + '</span> × ' + N1(r, 'y') + '</small>' : '<span class="g2-box">?</span><small>큰 직사각형: (세로) × (가로)</small>');
          M.clear(num); if (open) num.append(h('div', { class: 'g2-read' }, h('div', null, h('span', null, '한 번에 구하기'), h('b', null, p * x + ' × ' + (q * x + r * y) + ' = ' + A)), h('div', null, h('span', null, '따로 구해 더하기'), h('b', null, p * q * x * x + ' + ' + p * r * x * y + ' = ' + A))), h('small', { class: 'muted' }, 'x = ' + x + ', y = ' + y + '일 때의 넓이 (m²)'));
        };
        const sl = (lab, lo, hi, v, fn, f, keep) => M.slider({ label: lab, min: lo, max: hi, value: v, fmt: f, onInput: (k) => { fn(k); if (!keep) open = false; draw(); } }).el;
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'g2-side' }, sl('세로', 1, 3, p, (v) => (p = v), (v) => N1(v, 'x')), sl('상추밭 가로', 1, 3, q, (v) => (q = v), (v) => N1(v, 'x')), sl('당근밭 가로', 1, 3, r, (v) => (r = v), (v) => N1(v, 'y')), h('div', { class: 'g2-act' }, M.btn('두 밭으로 나누어 넓이 구하기', () => { open = true; draw(); A3.burst(svg, mid[0], mid[2], { kind: 'leaf', n: 12, spread: 110, size: 9 }); A3.burst(svg, mid[1], mid[2], { kind: 'confetti', c: '#ff9f43', n: 10, spread: 90 }); }, 'primary')), num, h('div', { class: 'ptitle' }, 'x와 y의 길이를 바꿔도 같을까요?'), sl('x의 길이', 2, 5, x, (v) => (x = v), (v) => v + ' m', true), sl('y의 길이', 1, 4, y, (v) => (y = v), (v) => v + ' m', true))));
        draw();
      };
      const m2 = (box) => {
        let p, q, r, a, b, res; const x = 3, y = 2, back = lawn(), who = A3.PEOPLE.doyun({ h: 178, look: -.7 }); who.setAttribute('transform', 'translate(752,404)');
        const svg = M.svg(820, 470), eq = h('div', { class: 'g2-eq' }), msg = h('div'), ctl = h('div', { class: 'g2-side' });
        const draw = () => {
          M.clear(svg); svg.append(back, who);
          const k = 27, H = p * x * k, x0 = 120, y0 = 262 - H / 2, w1 = a * x * k, w2 = b * y * k, ok = a === q && b === r;
          garden(svg, x0, y0, w1, H, '#7b5230', '', a, p, 0); garden(svg, x0 + w1, y0, w2, H, '#8a5a2e', '', b, p, 1);
          if (a) svg.append(dimH(x0, x0 + w1, y0 - 18, N1(a, 'x'), CG)); if (b) svg.append(dimH(x0 + w1, x0 + w1 + w2, y0 - 18, N1(b, 'y'), '#b4570f'));
          svg.append(dimV(x0 - 20, y0, y0 + H, N1(p, 'x'), CV), tx(410, 448, a || b ? '지금 만든 텃밭의 넓이: ' + M.poly([[p * a, 'x^{2}'], [p * b, 'xy']]) : '가로를 늘려 텃밭을 만들어요', { sz: 24, c: ok && res ? CG : INK }));
          const T = area2(p, q, r);
          eq.innerHTML = '<small>넓이가 ' + T + ', 세로가 ' + N1(p, 'x') + '인 텃밭의 가로는?</small>(' + T + ') ÷ <span class="g2-v">' + N1(p, 'x') + '</span> = ' + (res && ok ? '<span class="g2-g">' + wid(q, r) + '</span>' : '<span class="g2-box">?</span>');
        };
        const ck = () => { res = true; const ok = a === q && b === r; draw(); M.clear(msg); const T = area2(p, q, r);
          who.pose(ok ? 'cheer' : 'think').face(ok ? 'happy' : 'think'); if (ok) { A3.burst(svg, 120 + (a * x + b * y) * 13.5, 262, { kind: 'leaf', n: 18, spread: 150, size: 10 }); M.cheer('가로를 찾았어요!'); msg.append(h('div', { class: 'g2-ex', html: '<b>분수의 꼴</b> ' + fr(T, N1(p, 'x')) + ' = ' + fr(p * q === 1 ? 'x²' : p * q + 'x²', N1(p, 'x')) + ' + ' + fr(N1(p * r, 'xy'), N1(p, 'x')) + ' = ' + wid(q, r) + '<br><b>곱셈으로</b> (' + T + ') × ' + fr(1, N1(p, 'x')) + ' = ' + wid(q, r) })); }
          else { M.cheer('넓이가 달라요', 'bad'); msg.append(h('div', { class: 'infobox', html: b === p * r && a === q && p > 1 ? '상추밭만 나누고 당근밭은 나누지 않았어요. 두 밭의 넓이를 <b>모두</b> 세로로 나눠야 해요.' : a !== q ? '상추밭의 넓이는 ' + M.poly([[p * q, 'x²']]) + '이어야 해요. ' + N1(p, 'x') + '에 무엇을 곱하면 될까요?' : '당근밭의 넓이는 ' + N1(p * r, 'xy') + '여야 해요. ' + N1(p, 'x') + '에 무엇을 곱하면 될까요?' })); } };
        const fresh = () => { p = R(2, 3); q = R(1, 4); r = R(1, 4); a = 0; b = 0; res = false; who.pose('stand').face('smile'); M.clear(msg);
          M.clear(ctl).append(M.stepperNum({ label: '상추밭 가로 (x의 계수)', min: 0, max: 4, value: 0, onChange: (v) => { a = v; res = false; M.clear(msg); draw(); } }).el, M.stepperNum({ label: '당근밭 가로 (y의 계수)', min: 0, max: 4, value: 0, onChange: (v) => { b = v; res = false; M.clear(msg); draw(); } }).el, h('div', { class: 'g2-act' }, M.btn('넓이가 맞는지 확인', ck, 'primary'), M.btn('다른 텃밭 ▶', fresh)), msg); draw(); };
        box.append(h('div', { class: 'g2-wrap' }, h('div', { class: 'g2-side' }, h('div', { class: 'svgbox' }, svg), eq), ctl)); fresh();
      };
      const nz = (lo, hi) => { let t; do t = R(lo, hi); while (!t); return t; };
      const G = [
        () => { const p = R(2, 5), q = R(2, 5), r = R(2, 7); return { q: N1(p, 'x') + '(' + M.poly([[q, 'x'], [-r, '']]) + ')', c: [M.poly([[p * q, 'x²'], [-p * r, 'x']]), M.poly([[p * q, 'x²'], [-r, '']]), M.poly([[p * q, 'x²'], [p * r, 'x']]), M.poly([[p * q, 'x'], [-p * r, '']])], ex: N1(p, 'x') + ' × ' + q + 'x + ' + N1(p, 'x') + ' × (−' + r + ') = ' + M.poly([[p * q, 'x²'], [-p * r, 'x']]) }; },
        () => { const p = R(2, 4), q = R(2, 5), r = R(1, 5); return { q: '−' + p + 'a(' + M.poly([[q, 'a'], [-r, 'b']]) + ')', c: [M.poly([[-p * q, 'a²'], [p * r, 'ab']]), M.poly([[-p * q, 'a²'], [-p * r, 'ab']]), M.poly([[-p * q, 'a²'], [-r, 'b']]), M.poly([[p * q, 'a²'], [-p * r, 'ab']])], ex: '음수를 곱하면 뒤 항의 부호도 바뀌어요. (−' + p + 'a) × (−' + N1(r, 'b') + ') = +' + N1(p * r, 'ab') }; },
        () => { const p = R(2, 5), q = R(2, 6), r = R(2, 6), sg = P([1, -1]); return { q: '(' + M.poly([[p * q, 'x²'], [sg * p * r, 'x']]) + ') ÷ ' + p + 'x', c: [M.poly([[q, 'x'], [sg * r, '']]), M.poly([[q, 'x'], [sg * p * r, 'x']]), M.poly([[q, 'x'], [sg * r, 'x']]), M.poly([[q, 'x'], [-sg * r, '']])], ex: fr(M.poly([[p * q, 'x²']]), p + 'x') + (sg > 0 ? ' + ' : ' − ') + fr(p * r + 'x', p + 'x') + ' = ' + M.poly([[q, 'x'], [sg * r, '']]) }; },
        () => { const [u, d] = P([[2, 3], [3, 2], [3, 4], [2, 5]]), q = R(2, 4), r = R(2, 4) + 3; return { q: '(' + M.poly([[u * q, 'a²'], [-u * r, 'ab']]) + ') ÷ ' + fr(u, d) + 'a', c: [M.poly([[d * q, 'a'], [-d * r, 'b']]), M.poly([[d * q, 'a'], [-u * r, 'ab']]), M.poly([[d * q, 'a³'], [-d * r, 'a²b']]), M.poly([[q, 'a'], [-r, 'b']])], ex: '역수 ' + fr(d, u + 'a') + (d === 3 ? '을' : '를') + ' 두 항에 모두 곱해요. ' + M.poly([[d * q, 'a'], [-d * r, 'b']]) }; },
        () => { const a = R(2, 4), b = R(1, 4), c = R(2, 4), d = nz(1, 4), X = a - c === 0 ? c + 1 : c; const A = a + 0 - X, B = b + X * d; return { q: 'x(' + M.poly([[a, 'x'], [b, '']]) + ') − ' + X + 'x(' + M.poly([[1, 'x'], [-d, '']]) + ')', c: [M.poly([[A, 'x²'], [B, 'x']]), M.poly([[A, 'x²'], [b - X * d, 'x']]), M.poly([[A, 'x²'], [b - d, 'x']]), M.poly([[a + X, 'x²'], [B, 'x']])], ex: M.poly([[a, 'x²'], [b, 'x']]) + ' − ' + X + 'x² + ' + N1(X * d, 'x') + ' = ' + M.poly([[A, 'x²'], [B, 'x']]) }; },
      ];
      let last = -1;
      return modes(el, [{ label: '① 텃밭 펼치기 (전개)', mount: m1 }, { label: '② 가로 되찾기 (나눗셈)', mount: m2 }, { label: '③ 계산 연습', mount: (bx) => drill(bx, () => { let k; do k = R(0, G.length - 1); while (k === last); last = k; return G[k](); }, '괄호 안의 모든 항에 곱하고, 모든 항을 나눠요') }]);
    },
  });

  /* ================= 8. 보스 퀴즈 ================= */
  M.reg('g2u2a8', {
    unit: U, sec: 5, order: 1, page: 57, kind: 'quiz', title: 'Ⅱ단원 보스 퀴즈: 식의 계산',
    scene: { icon: '★', tag: '단원 마무리', html: '접고, 묶고, 지우고, 나누며 찾은 규칙을 한꺼번에 써 볼 시간이에요. 모둠에서 답을 정한 뒤 <b>왜 다른 보기가 틀렸는지</b>까지 말해 봐요.', q: '열한 문제를 모두 한 번에 맞힐 수 있을까?' },
    concept: '<ul><li>a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup>, (a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup></li><li>a<sup>m</sup> ÷ a<sup>n</sup>은 m &gt; n이면 a<sup>m−n</sup>, m = n이면 1, m &lt; n이면 ' + fr(1, 'a<sup>n−m</sup>') + ' (a ≠ 0)</li><li>(ab)<sup>m</sup> = a<sup>m</sup>b<sup>m</sup>, (' + fr('a', 'b') + ')<sup>m</sup> = ' + fr('a<sup>m</sup>', 'b<sup>m</sup>') + ' (b ≠ 0)</li><li>단항식의 곱셈과 나눗셈: 계수는 계수끼리, 문자는 문자끼리</li><li>다항식의 덧셈과 뺄셈: 괄호를 풀고 동류항끼리</li><li>전개는 분배법칙으로, 나눗셈은 모든 항을 나눠요</li></ul>',
    notes: { ask: ['틀린 보기는 어떤 실수를 하면 나올까요?', '답이 맞는지 수를 넣어 확인할 수 있나요?'], err: ['거듭제곱의 곱셈과 거듭제곱의 거듭제곱을 헷갈림', '괄호 앞의 음수를 뒤 항에 곱하지 않음'], min: 15 },
    mount(el) {
      el.append(M.quiz([
        { q: '한 번 누를 때마다 사진의 화소 수가 2배가 되는 버튼을 4번 누르고, 이어서 5번 더 눌렀어요. 화소 수는 처음의 몇 배일까요?', choices: ['2<sup>20</sup>배', '4<sup>9</sup>배', '2<sup>9</sup>배', '2<sup>4</sup> + 2<sup>5</sup>배'], a: 2, ex: '2<sup>4</sup> × 2<sup>5</sup> = 2<sup>4+5</sup> = 2<sup>9</sup>(배)' },
        { q: '(x<sup>3</sup>)<sup>4</sup> × x<sup>2</sup>을 간단히 하면?', choices: ['x<sup>14</sup>', 'x<sup>9</sup>', 'x<sup>24</sup>', 'x<sup>18</sup>'], a: 0, ex: '(x<sup>3</sup>)<sup>4</sup> = x<sup>12</sup>이므로 x<sup>12</sup> × x<sup>2</sup> = x<sup>14</sup>' },
        { q: 'a ≠ 0일 때, 다음 중 옳은 것은?', choices: ['a<sup>8</sup> ÷ a<sup>2</sup> = a<sup>4</sup>', 'a<sup>5</sup> ÷ a<sup>5</sup> = 0', 'a<sup>2</sup> + a<sup>2</sup> = a<sup>4</sup>', 'a<sup>3</sup> ÷ a<sup>7</sup> = ' + fr(1, 'a<sup>4</sup>')], a: 3, ex: '차례로 바르게 고치면 a<sup>6</sup>, 1, 2a<sup>2</sup>이에요. a<sup>3</sup> ÷ a<sup>7</sup>은 분모에 a가 7 − 3 = 4(번) 곱해진 채 남아요.' },
        { q: '(−2x<sup>2</sup>y)<sup>3</sup>을 간단히 하면?', choices: ['−6x<sup>6</sup>y<sup>3</sup>', '−8x<sup>6</sup>y<sup>3</sup>', '−8x<sup>5</sup>y<sup>3</sup>', '8x<sup>6</sup>y<sup>3</sup>'], a: 1, ex: '(−2)<sup>3</sup> × (x<sup>2</sup>)<sup>3</sup> × y<sup>3</sup> = −8x<sup>6</sup>y<sup>3</sup>' },
        { q: '4<sup>3</sup> × 8<sup>2</sup> = 2<sup>□</sup>일 때, □에 알맞은 수는?', choices: ['5', '10', '12', '36'], a: 2, ex: '4<sup>3</sup> = (2<sup>2</sup>)<sup>3</sup> = 2<sup>6</sup>, 8<sup>2</sup> = (2<sup>3</sup>)<sup>2</sup> = 2<sup>6</sup>이므로 2<sup>6</sup> × 2<sup>6</sup> = 2<sup>12</sup>' },
        { q: '밑면의 가로가 2a, 세로가 5b인 직육면체 모양 상자의 부피가 30a<sup>2</sup>b일 때, 높이는?', choices: ['3a', '3ab', '20a', '3b'], a: 0, ex: '밑넓이는 2a × 5b = 10ab이므로 높이는 30a<sup>2</sup>b ÷ 10ab = 3a' },
        { q: '9x<sup>3</sup>y ÷ ' + fr(3, 2) + 'x<sup>2</sup>을 계산하면?', choices: [fr(27, 2) + 'xy', '6x<sup>5</sup>y', '3xy', '6xy'], a: 3, ex: '9x<sup>3</sup>y × ' + fr(2, '3x<sup>2</sup>') + ' = 6xy' },
        { q: '(5a − 3b) − (2a − 4b)를 계산하면?', choices: ['3a − 7b', '3a + b', '3a − b', '7a − 7b'], a: 1, ex: '5a − 3b − 2a + 4b = 3a + b. −4b 앞의 부호도 바뀌어요.' },
        { q: '어떤 식에 x<sup>2</sup> − 2x + 3을 더해야 할 것을 잘못하여 뺐더니 2x<sup>2</sup> + x − 1이 되었어요. 바르게 계산한 식은?', choices: ['3x<sup>2</sup> − x + 2', '5x<sup>2</sup> − x + 4', '4x<sup>2</sup> − 3x + 5', '4x<sup>2</sup> − 3x − 5'], a: 2, ex: '어떤 식은 (2x<sup>2</sup> + x − 1) + (x<sup>2</sup> − 2x + 3) = 3x<sup>2</sup> − x + 2. 여기에 x<sup>2</sup> − 2x + 3을 더하면 4x<sup>2</sup> − 3x + 5' },
        { q: '(8x<sup>2</sup>y − 12xy) ÷ 4x를 계산하면?', choices: ['2xy − 3y', '2xy − 12xy', '2xy + 3y', '2x − 3y'], a: 0, ex: fr('8x<sup>2</sup>y', '4x') + ' − ' + fr('12xy', '4x') + ' = 2xy − 3y' },
        { q: '3x(2x − 5) − 2x(x − 4)를 전개하여 간단히 한 식에서 x의 계수는?', choices: ['−23', '4', '7', '−7'], a: 3, ex: '6x<sup>2</sup> − 15x − 2x<sup>2</sup> + 8x = 4x<sup>2</sup> − 7x이므로 x의 계수는 −7' },
      ]));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  M.genBank[U] = [
    () => { const m = R(2, 9), n = R(2, 9), b = P(['a', 'x', '3']); return { q: ex(b, m) + ' × ' + ex(b, n) + ' = ' + ex(b, '□') + '일 때, □에 알맞은 수는?', n: m + n }; },
    () => { const m = R(2, 7), n = R(2, 5), k = R(2, 6); return { q: '(' + ex('a', m) + ')<sup>' + n + '</sup> × ' + ex('a', k) + ' = ' + ex('a', '□') + '일 때, □에 알맞은 수는?', n: m * n + k }; },
    () => { const m = R(2, 6), k = R(2, 8); return { q: ex('x', m) + ' ÷ ' + ex('x', m + k) + ' = ' + fr(1, ex('x', '□')) + '일 때, □에 알맞은 수는?', n: k }; },
    () => { const m = R(2, 7), n = R(2, 5); return { q: ex(2, m) + ' × ' + ex(4, n) + ' = ' + ex(2, '□') + '일 때, □에 알맞은 수는?', n: m + 2 * n }; },
    () => { const c = R(2, 4), a = R(2, 5); return { q: a + 'x × (−' + c + 'xy)<sup>2</sup>을 계산한 식에서 계수는?', n: a * c * c }; },
    () => { const b = R(2, 7), d = R(2, 7), a = R(4, 8), c = R(1, 3); return { q: '(' + M.poly([[a, 'a'], [-b, 'b']]) + ') − (' + M.poly([[c, 'a'], [-(b + d), 'b']]) + ')를 계산한 식에서 b의 계수는?', n: d }; },
    () => { const p = R(2, 6), q = R(2, 5), r = R(2, 7); return { q: p + 'x(' + q + 'x + ' + r + ')를 전개한 식에서 x의 계수는?', n: p * r }; },
    () => { const p = R(2, 6), q = R(2, 6), r = R(2, 8); return { q: '(' + M.poly([[p * q, 'x²'], [p * r, 'x']]) + ') ÷ ' + p + 'x를 계산한 식에서 상수항은?', n: r }; },
  ];
  M.detectCases.push(
    [U, '(2a<sup>3</sup>)<sup>2</sup> × a를 간단히 하기', ['= 2a<sup>6</sup> × a', '= 2a<sup>7</sup>'], 0, '괄호 밖의 지수는 문자뿐 아니라 숫자 2에도 붙어요. 2도 두 번 곱해야 해요.', '4a<sup>6</sup> × a = 4a<sup>7</sup>'],
    [U, '6x<sup>2</sup>y ÷ ' + fr(2, 3) + 'x를 계산하기', ['나눗셈을 곱셈으로 바꾸면', '6x<sup>2</sup>y × ' + fr(3, 2) + 'x', '= 9x<sup>3</sup>y'], 1, fr(2, 3) + 'x = ' + fr('2x', 3) + '이므로 역수는 ' + fr(3, '2x') + '이에요. x도 분모로 가야 하지요.', '6x<sup>2</sup>y × ' + fr(3, '2x') + ' = 9xy'],
    [U, '(4x<sup>2</sup> − x + 3) − 2(x<sup>2</sup> − 3x + 1)을 계산하기', ['= 4x<sup>2</sup> − x + 3 − 2x<sup>2</sup> + 6x − 2', '= 4x<sup>2</sup> − 2x<sup>2</sup> − x + 6x + 3 − 2', '= 2x<sup>2</sup> + 5x + 1'], -1, '괄호 앞의 −2를 모든 항에 곱하고 동류항끼리 모았어요. 모두 맞아요.', '2x<sup>2</sup> + 5x + 1'],
    [U, '(15a<sup>2</sup> − 9ab) ÷ 3a를 계산하기', ['분수의 꼴로 바꾸면 ' + fr('15a<sup>2</sup> − 9ab', '3a'), '15a<sup>2</sup>을 3a로 나누면 5a', '따라서 답은 5a − 9ab'], 2, '15a<sup>2</sup>만 나누고 9ab는 나누지 않았어요. 모든 항을 3a로 나눠야 해요.', fr('15a<sup>2</sup>', '3a') + ' − ' + fr('9ab', '3a') + ' = 5a − 3b']);
  M.raidBank.push(
    [U, 'a<sup>5</sup> × a<sup>3</sup>을 간단히 하면?', ['a<sup>8</sup>', 'a<sup>15</sup>', '2a<sup>8</sup>', 'a<sup>2</sup>'], 0],
    [U, '(3x<sup>2</sup>)<sup>3</sup>을 간단히 하면?', ['27x<sup>6</sup>', '9x<sup>6</sup>', '27x<sup>5</sup>', '3x<sup>6</sup>'], 0],
    [U, '(2x + 5y) − (x − 3y)를 계산하면?', ['x + 8y', 'x + 2y', '3x + 2y', 'x − 8y'], 0],
    [U, '−2a(3a − 4)를 전개하면?', ['−6a<sup>2</sup> + 8a', '−6a<sup>2</sup> − 8a', '−6a<sup>2</sup> − 4', '−6a + 8'], 0]);
  M.gradeTasks.push({ u: U, q: '밑면의 가로의 길이가 2a, 세로의 길이가 3b인 직육면체의 부피가 12a<sup>2</sup>b + 18ab<sup>2</sup>일 때, 이 직육면체의 높이를 구하는 풀이 과정과 답을 쓰시오.', a: ['(밑넓이) = 2a × 3b = 6ab', '(높이) = (12a<sup>2</sup>b + 18ab<sup>2</sup>) ÷ 6ab', '= 2a + 18ab<sup>2</sup>', '답: 2a + 18ab<sup>2</sup>'],
    c: [['밑넓이를 바르게 구했다', 1, 1, '2a × 3b = 6ab로 맞아요.'], ['높이를 구하는 나눗셈 식을 바르게 세웠다', 2, 1, '부피를 밑넓이로 나누는 식이 맞아요.'], ['다항식의 모든 항을 바르게 나누었다', 1, 0, '18ab<sup>2</sup>도 6ab로 나누어 3b로 써야 해요.'], ['답을 바르게 썼다', 1, 0, '높이는 2a + 3b예요.']] });
})();
