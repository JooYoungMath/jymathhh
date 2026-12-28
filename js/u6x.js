/* 3학년 Ⅵ. 원의 성질 보강: 게임 2개와 휴대폰 활동 1개 */
(function () {
  const { h, s } = M;
  const U = 'u6', INK = '#10243a', SUB = '#4a6379', BLUE = '#0b74d1', RED = '#d6423d', GREEN = '#0f8a5b', ORANGE = '#d9691a', PURPLE = '#7a4fc9';
  const VC = [RED, BLUE, GREEN, PURPLE];
  const rad = (d) => d * Math.PI / 180;
  const say = () => h('div', { class: 'x6-say', role: 'status', 'aria-live': 'polite' });
  /* 수 뒤의 조사: 읽는 소리에 받침이 있으면 a, 없으면 b */
  const jo = (n, a, b) => (/[013678]$/.test(String(n)) ? a : b);
  const keyMove = (el, f) => el.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); f(d); });
  const tx = (x, y, t, a) => s('text', Object.assign({ x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'x6-t', text: t }, a || {}));

  /* ================= 접선의 길이: 틀에 둥근 등 끼우기 ================= */
  /* 접선의 길이 t로 원에 외접하는 다각형을 그린다. 반지름 r은 Σ2·atan(t/r) = 360°를 풀어 구한다 */
  function shape(t, W, H, pad) {
    let lo = .01, hi = 200; for (let i = 0; i < 80; i++) { const r = (lo + hi) / 2; t.reduce((a, x) => a + Math.atan(x / r), 0) > Math.PI ? (lo = r) : (hi = r); }
    const r = (lo + hi) / 2, n = t.length, ca = []; ca[1] = Math.PI / 2;
    const V = []; let a = ca[1];
    for (let k = 2; k <= n + 1; k++) { const i = k % n, half = Math.atan(t[i] / r); V[i] = [Math.hypot(r, t[i]) * Math.cos(a - half), Math.hypot(r, t[i]) * Math.sin(a - half)]; a -= 2 * half; }
    const xs = V.map((p) => p[0]), ys = V.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0)), ox = W / 2 - k * (x0 + x1) / 2, oy = H / 2 - k * (y0 + y1) / 2;
    return { V: V.map((p) => [ox + k * p[0], oy + k * p[1]]), O: [ox, oy], r: r * k, k };
  }
  const POOL3 = [[4, 6, 5], [3, 7, 5], [5, 4, 8], [6, 3, 7], [7, 5, 6], [3, 5, 8]], POOL4 = [[3, 5, 4, 6], [4, 6, 3, 5], [5, 3, 6, 4]];
  M.reg('u6a10', {
    unit: U, sec: 1, order: 50, page: 187, kind: 'game', title: '틀에 둥근 등 끼우기: 집게는 어디에?',
    scene: { icon: '◯', tag: '조명 공방', html: '나무 막대로 만든 틀 안에 <b>둥근 등</b>을 꼭 맞게 끼우려고 해요. 등이 막대에 <b>닿을 자리</b>에 미리 집게를 달아 두어야 하는데, 등은 아직 도착하지 않았고 막대의 길이만 알아요.', q: '등을 대 보지 않고도 등이 닿을 자리를 정확히 알 수 있을까요?' },
    concept: '<ul><li>원 밖의 한 점에서 그 원에 그은 <b>두 접선의 길이는 같아요.</b> 그래서 틀의 한 꼭짓점에서 양쪽 접점까지의 길이가 같아요.</li><li>삼각형 ABC의 내접원이 세 변 AB, BC, CA에 닿는 점을 D, E, F라 하면 <b>AD = AF, BD = BE, CE = CF</b></li><li>AD = x라 하면 BD = AB − x, CF = CA − x이고, BE + CE = BC에서 x를 구해요.</li><li>원에 외접하는 사각형 ABCD에서는 <b>AB + CD = AD + BC</b>예요.</li></ul>',
    notes: { ask: ['꼭짓점 A에서 두 집게까지의 길이는 왜 같아야 할까요?', 'A에서 두 집게까지의 길이를 1 cm 늘리면 B와 C 쪽은 어떻게 바뀌나요?', '사각형 틀에서 마주 보는 두 막대의 길이를 더해 비교하면 어떤가요?'], err: ['접점이 언제나 변의 한가운데에 있다고 생각하기', '서로 다른 꼭짓점에서 그은 접선의 길이도 같다고 생각하기'], min: 10 },
    mount(el) {
      const rounds = M.shuffle(POOL3).slice(0, 3).concat([M.pick(POOL4)]); let ri = 0, G = null, pos = [], tries = 0, done = false, raf = 0; const got = [];
      const W = 640, H = 520, svg = M.svg(W, H, 'x6-svg'), head = h('div', { class: 'x6-head' }), ctl = h('div', { class: 'x6-ctl' }), msg = say(), act = h('div', { class: 'x6-row' }), res = h('div');
      el.append(head, h('div', { class: 'x6-two' }, h('div', { class: 'x6-pic' }, svg), h('div', { class: 'x6-side' }, ctl, act, msg, res)));
      const NM = 'ABCD', PN = () => (G.n === 3 ? 'DEF' : 'EFGH');
      const ends = (i) => [i, (i + 1) % G.n];
      const at = (i, v) => { const [a, b] = ends(i), A = G.sh.V[a], B = G.sh.V[b], f = v / G.L[i]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; };
      const pair = (v) => { const p = (v + G.n - 1) % G.n; return [pos[v], G.L[p] - pos[p]]; };
      function start() {
        cancelAnimationFrame(raf); const t = rounds[ri], n = t.length; G = { t, n, L: t.map((x, i) => x + t[(i + 1) % n]), sh: shape(t, W, H, 78) }; tries = 0; done = false; M.clear(res); msg.textContent = ''; msg.className = 'x6-say';
        pos = G.L.map((l, i) => { const m = Math.round(l / 2); return m === t[i] ? m + 1 : m; });
        build(); draw(); controls();
      }
      let L = {};
      const out = (i, p, d) => { const [a, b] = ends(i), A = G.sh.V[a], B = G.sh.V[b], l = Math.hypot(B[0] - A[0], B[1] - A[1]); let nx = (B[1] - A[1]) / l, ny = -(B[0] - A[0]) / l; if ((A[0] - G.sh.O[0]) * nx + (A[1] - G.sh.O[1]) * ny < 0) { nx = -nx; ny = -ny; } return [p[0] + nx * d, p[1] + ny * d]; };
      function build() {
        M.clear(svg); M.d3.ensure(); const V = G.sh.V, pts = V.map((p) => p.join(',')).join(' ');
        const AM = M.art.mat;
        svg.append(s('rect', { width: W, height: H, rx: 16, fill: AM.fabric('#dbe9f3') }), s('rect', { width: W, height: H, rx: 16, fill: '#fff', opacity: .45 }), s('rect', { width: W, height: H, rx: 16, fill: 'url(#ja-vig)' }),
          s('polygon', { points: pts, fill: 'none', stroke: '#7b4a1d', 'stroke-width': 36, 'stroke-linejoin': 'round', filter: 'url(#jm-sh-lg)' }), s('polygon', { points: pts, fill: 'none', stroke: AM.wood('#d49a5a'), 'stroke-width': 31, 'stroke-linejoin': 'round' }), s('polygon', { points: pts, fill: 'none', stroke: '#f3d3a6', 'stroke-width': 2, 'stroke-linejoin': 'round', opacity: .8, transform: 'translate(-9,-11)' }),
          s('polygon', { points: pts, fill: '#f3faff', stroke: '#8f5a26', 'stroke-width': 1.5 }));
        L = { lamp: s('g'), seg: [], lab: [], clip: [], ring: [] }; svg.append(L.lamp);
        V.forEach((p, v) => { const a = s('line', { stroke: VC[v], 'stroke-width': 9, 'stroke-linecap': 'round' }), b = s('line', { stroke: VC[v], 'stroke-width': 9, 'stroke-linecap': 'round' }), ta = tx(0, 0, '', { fill: VC[v], class: 'x6-t x6-hl' }), tb = tx(0, 0, '', { fill: VC[v], class: 'x6-t x6-hl' }), rg = s('circle', { cx: p[0], cy: p[1], r: 23, fill: 'none', stroke: '#ffb400', 'stroke-width': 6, opacity: 0, 'data-d3': 1 }); L.seg.push([a, b]); L.lab.push([ta, tb]); L.ring.push(rg); svg.append(a, b, ta, tb); });
        V.forEach((p, v) => { const d = Math.hypot(p[0] - G.sh.O[0], p[1] - G.sh.O[1]), q = [p[0] + (p[0] - G.sh.O[0]) / d * 14, p[1] + (p[1] - G.sh.O[1]) / d * 14]; svg.append(L.ring[v], s('circle', { cx: q[0], cy: q[1], r: 19, fill: '#fff', stroke: VC[v], 'stroke-width': 4, 'data-d3': 1 }), tx(q[0], q[1] + 1, NM[v], { fill: INK, 'font-size': 23, 'font-weight': 800 })); });
        G.L.forEach((l, i) => {
          const g = s('g', { class: 'handle x6-clip', tabindex: 0, role: 'slider', 'aria-valuemin': 1, 'aria-valuemax': l - 1 }, s('circle', { r: 21, fill: '#fff', 'fill-opacity': .01, 'data-d3': 1 }), s('rect', { x: -15, y: -15, width: 30, height: 30, rx: 8, fill: '#ffc93d', stroke: INK, 'stroke-width': 3, filter: 'url(#jm-sh)' }), tx(0, 1, PN()[i], { 'font-size': 19, 'font-weight': 800, fill: INK }));
          M.drag(svg, g, (p) => { const [a, b] = ends(i), A = V[a], B = V[b], dx = B[0] - A[0], dy = B[1] - A[1]; move(i, Math.round(((p.x - A[0]) * dx + (p.y - A[1]) * dy) / (dx * dx + dy * dy) * l)); });
          keyMove(g, (d) => move(i, pos[i] + d)); L.clip.push(g); svg.append(g);
        });
      }
      const move = (i, v) => { if (done) return; v = Math.max(1, Math.min(G.L[i] - 1, v)); if (v === pos[i]) return; pos[i] = v; L.ring.forEach((r) => r.setAttribute('opacity', 0)); draw(); };
      function draw() {
        G.L.forEach((l, i) => {
          const [a, b] = ends(i), A = G.sh.V[a], B = G.sh.V[b], p = at(i, pos[i]), g = L.clip[i];
          const put = (ln, X, Y) => { ln.setAttribute('x1', X[0]); ln.setAttribute('y1', X[1]); ln.setAttribute('x2', Y[0]); ln.setAttribute('y2', Y[1]); }; put(L.seg[a][0], A, p); put(L.seg[b][1], B, p);
          const lb = (t, X, v) => { const q = out(i, [(X[0] + p[0]) / 2, (X[1] + p[1]) / 2], 38); t.setAttribute('x', q[0]); t.setAttribute('y', q[1]); t.textContent = v; }; lb(L.lab[a][0], A, pos[i]); lb(L.lab[b][1], B, l - pos[i]);
          g.setAttribute('transform', 'translate(' + p[0] + ',' + p[1] + ')'); g.setAttribute('aria-valuenow', pos[i]); const tt = NM[a] + '에서 ' + pos[i] + ' cm, ' + NM[b] + '에서 ' + (l - pos[i]) + ' cm'; g.setAttribute('aria-label', '집게 ' + PN()[i]); g.setAttribute('aria-valuetext', tt);
          const c = ctl.children[i]; if (c) { c.querySelector('.x6-v').textContent = tt; }
        });
        M.clear(head).append(h('b', null, '주문 ' + (ri + 1) + ' / ' + rounds.length), h('span', null, '막대의 길이: ' + G.L.map((l, i) => NM[ends(i)[0]] + NM[ends(i)[1]] + '\u00a0' + l + '\u00a0cm').join(', ')), G.n === 4 ? h('span', { class: 'x6-clue' }, '단서: A에서 두 집게까지는 각각 ' + G.t[0] + ' cm') : null);
      }
      function controls() {
        M.clear(ctl); G.L.forEach((l, i) => ctl.append(h('div', { class: 'x6-c' }, h('b', { class: 'x6-n' }, PN()[i]), h('button', { class: 'btn round', 'aria-label': '집게 ' + PN()[i] + '를 ' + NM[ends(i)[0]] + ' 쪽으로', onclick: () => move(i, pos[i] - 1) }, '−'), h('span', { class: 'x6-v' }), h('button', { class: 'btn round', 'aria-label': '집게 ' + PN()[i] + '를 ' + NM[ends(i)[1]] + ' 쪽으로', onclick: () => move(i, pos[i] + 1) }, '+')))); draw();
        M.clear(act).append(M.btn('등 끼우기', test, 'primary'));
      }
      function lamp(f) {
        const [x, y] = G.sh.O, r = G.sh.r * f; M.clear(L.lamp).append(f === 1 ? s('circle', { cx: x, cy: y, r: r * 1.35, fill: 'url(#ja-sun)', 'data-d3': 1, class: 'ja-glow' }) : s('circle', { cx: x + 5, cy: y + 9, r: r * 1.04, fill: 'url(#ja-gsh)', opacity: .5, 'data-d3': 1 }),s('circle', { cx: x, cy: y, r, fill: 'url(#x6-lamp)', stroke: '#c98a00', 'stroke-width': 3, 'data-d3': 1 }), s('ellipse', { cx: x - r * .34, cy: y - r * .42, rx: r * .26, ry: r * .15, fill: '#fff', opacity: .75 }));
        if (f === 1) { G.L.forEach((_, i) => { const p = at(i, pos[i]); L.lamp.append(s('line', { x1: x, y1: y, x2: p[0], y2: p[1], stroke: '#8a6100', 'stroke-width': 2.5, 'stroke-dasharray': '7 6' })); }); L.lamp.append(s('circle', { cx: x, cy: y, r: 5, fill: INK, 'data-d3': 1 }), tx(x + 15, y + 17, 'O', { fill: INK, 'font-size': 20 })); }
      }
      function test() {
        if (done) return; tries++; const badV = [...Array(G.n).keys()].filter((v) => { const [a, b] = pair(v); return a !== b; });
        if (!badV.length && (G.n === 3 || pos[0] === G.t[0])) {
          done = true; got.push(tries); if (!svg.querySelector('#x6-lamp')) svg.prepend(s('defs', null, s('radialGradient', { id: 'x6-lamp', cx: .38, cy: .32, r: .8 }, s('stop', { offset: 0, 'stop-color': '#fffbe0' }), s('stop', { offset: .55, 'stop-color': '#ffe071' }), s('stop', { offset: 1, 'stop-color': '#f4ab1d' }))));
          const t0 = performance.now(), go = () => { const f = Math.min(1, (performance.now() - t0) / 650); lamp(f < 1 ? .05 + .95 * (1 - Math.pow(1 - f, 3)) : 1); if (f < 1) raf = requestAnimationFrame(go); }; go();
          M.cheer('딱 맞게 끼웠어요!'); M.art.burst(svg, G.sh.O[0], G.sh.O[1], { kind: 'spark', n: 18, spread: 200 }); msg.className = 'x6-say good'; msg.textContent = '등이 모든 막대에 꼭 닿았어요. ' + tries + '번 만에 끼웠어요.';
          const eq = [...Array(G.n).keys()].map((v) => { const p = (v + G.n - 1) % G.n; return '<b style="color:' + VC[v] + '">' + NM[v] + PN()[v] + ' = ' + NM[v] + PN()[p] + ' = ' + G.t[v] + ' cm</b>'; }).join('<br>');
          const x = G.t[0], ex = G.n === 3 ? 'AD = x라 하면 (' + G.L[0] + ' − x) + (' + G.L[2] + ' − x) = ' + G.L[1] + '이므로 x = ' + x : '마주 보는 두 막대의 길이의 합: AB + CD = ' + (G.L[0] + G.L[2]) + ', AD + BC = ' + (G.L[3] + G.L[1]) + '. 두 합이 같아요.';
          M.clear(res).append(M.info(eq + '<br>' + ex));
          M.clear(act).append(ri < rounds.length - 1 ? M.btn('다음 주문', () => { ri++; start(); }, 'primary') : h('b', { class: 'x6-end' }, '주문 4개를 모두 끝냈어요. 끼워 본 횟수 ' + got.reduce((a, b) => a + b, 0) + '번'));
        } else {
          L.ring.forEach((r, v) => r.setAttribute('opacity', badV.includes(v) || (!badV.length && v === 0) ? 1 : 0)); M.shake(msg); msg.className = 'x6-say bad';
          const v = badV[0], P = v == null ? null : pair(v);
          msg.textContent = v == null ? '짝은 모두 맞지만 단서와 달라요. A에서 두 집게까지의 길이를 다시 보세요.' : '등이 흔들려요. 꼭짓점 ' + NM[v] + '에서 두 집게까지의 길이가 ' + P[0] + ' cm와 ' + P[1] + ' cm로 달라요.' + (tries >= 3 ? ' 도움말: A에서 두 집게까지를 똑같이 놓고, 남은 길이를 B와 다른 꼭짓점으로 차례로 보내 보세요.' : '');
        }
      }
      start(); return () => cancelAnimationFrame(raf);
    },
  });

  /* ================= 원주각과 호: 둥근 광장 중계 ================= */
  M.reg('u6a11', {
    unit: U, sec: 2, order: 50, page: 194, kind: 'game', title: '둥근 광장 중계 감독: 카메라 각은 몇 도?',
    scene: { icon: '◉', tag: '퍼레이드 생중계', html: '둥근 광장의 둘레를 따라 퍼레이드가 지나가요. 둘레에는 깃발 12개가 <b>똑같은 간격</b>으로 서 있고, 카메라도 <b>둘레 위</b>에만 둘 수 있어요. 깃발 A부터 B까지 화면에 딱 차게 담으려면 렌즈의 각을 미리 정해야 해요.', q: '카메라를 옮기면 렌즈도 바꾸어야 할까요? 담을 칸 수가 2배가 되면 렌즈의 각은 어떻게 될까요?' },
    concept: '<ul><li>한 호에 대한 <b>원주각의 크기는 중심각의 크기의 ' + M.fr(1, 2) + '</b>이에요. 카메라가 둘레 위 어디에 있든 같은 호를 담는 렌즈의 각은 같아요.</li><li>한 원에서 길이가 같은 호에 대한 원주각의 크기는 같고, 호의 길이는 원주각의 크기에 <b>정비례</b>해요.</li><li>반원에 대한 원주각의 크기는 <b>90°</b>예요.</li><li>원에 내접하는 사각형에서 한 쌍의 대각의 크기의 합은 <b>180°</b>예요.</li></ul>',
    notes: { ask: ['깃발 한 칸의 중심각은 몇 도이고, 그 한 칸을 담는 렌즈는 몇 도인가요?', '카메라를 다른 곳으로 옮겼는데 왜 렌즈를 바꾸지 않아도 될까요?', '두 카메라가 광장 둘레를 빈틈없이 나누어 담을 때 두 렌즈의 각을 더하면 몇 도인가요?'], err: ['렌즈의 각을 중심각과 같은 크기로 정하기', '담는 호가 멀리 있으면 각이 작아진다고 생각하기'], min: 12 },
    mount(el) {
      const a0 = M.rand(0, 11), MS = [
        { k: 3, cam: 15, t: '깃발 A부터 B까지 3칸을 담아 주세요.' }, { k: 3, cam: 9, t: '카메라를 다른 곳에 두고 같은 3칸을 담아 주세요.' }, { k: 4, cam: 17, t: '이번에는 4칸이에요.' }, { k: 6, cam: 19, t: 'B가 A의 맞은편에 있어요. 6칸, 딱 반 바퀴예요.' }, { k: 8, cam: 20, t: '이번에는 넓게 8칸을 담아 주세요.' },
        { k: 7, cam: 19, dual: 1, t: '1번 카메라가 75° 렌즈로 5칸을 담고 있어요. 2번 카메라로 나머지 7칸을 담아 주세요.' }];
      let mi = 0, cam = 0, th = 30, shots = 0, ok = false, raf = 0, sum = 0, end = null; const log = new Map();
      const W = 600, H = 560, C = 300, CY = 280, R = 205, svg = M.svg(W, H, 'x6-svg'), head = h('div', { class: 'x6-head' }), msg = say(), act = h('div', { class: 'x6-row' }), res = h('div'), tb = h('div', { class: 'x6-log' });
      const sl = M.slider({ label: '렌즈의 각', min: 5, max: 175, step: 5, value: 30, fmt: (v) => v + '°', onInput: (v) => { th = v; clearShot(); } });
      const step = (d) => { th = Math.max(5, Math.min(175, th + d)); sl.set(th); clearShot(); };
      const camB = (d, t, a) => h('button', { class: 'btn round', 'aria-label': a, title: a, onclick: () => mvCam(d) }, t);
      el.append(head, h('div', { class: 'x6-two' }, h('div', { class: 'x6-pic' }, svg), h('div', { class: 'x6-side' }, h('div', { class: 'x6-row nw' }, h('button', { class: 'btn round', 'aria-label': '렌즈의 각 5° 줄이기', onclick: () => step(-5) }, '−'), sl.el, h('button', { class: 'btn round', 'aria-label': '렌즈의 각 5° 늘리기', onclick: () => step(5) }, '+')), h('div', { class: 'x6-row' }, h('span', { class: 'x6-lb' }, '카메라 옮기기'), camB(-1, '↺', '카메라를 시계 반대 방향으로 옮기기'), camB(1, '↻', '카메라를 시계 방향으로 옮기기')), act, msg, res, tb)));
      /* 자리 j(0~23): 깃발 A에서 시계 방향으로 15°씩. 화면 각은 y가 아래로 커진다 */
      const deg = (c) => a0 * 30 - 90 + c, pt = (c, r = R) => [C + r * Math.cos(rad(deg(c))), CY + r * Math.sin(rad(deg(c)))];
      const arc = (c1, c2, r = R) => { const p = pt(c1, r), q = pt(c2, r); return 'M' + p + 'A' + r + ',' + r + ' 0 ' + (c2 - c1 > 180 ? 1 : 0) + ' 1 ' + q; };
      const lay = { cone: s('g'), dyn: s('g'), cam: null };
      function base() {
        M.clear(svg); M.d3.ensure(); const m = MS[mi];
        svg.append(s('defs', null, s('radialGradient', { id: 'x6-plz', cx: .42, cy: .36, r: .75 }, s('stop', { offset: 0, 'stop-color': '#ffffff' }), s('stop', { offset: .7, 'stop-color': '#e3f1fb' }), s('stop', { offset: 1, 'stop-color': '#bcdcf1' })), s('radialGradient', { id: 'x6-wat', cx: .4, cy: .35, r: .8 }, s('stop', { offset: 0, 'stop-color': '#e9fbff' }), s('stop', { offset: 1, 'stop-color': '#59b9ea' }))),
          s('rect', { width: W, height: H, rx: 16, fill: M.art.mat.grass('#b9e0a4') }), s('rect', { width: W, height: H, rx: 16, fill: 'url(#ja-vig)' }), M.art.bush(46, 60, 1), M.art.bush(556, 58, 1), M.art.bush(44, 540, .9), M.art.bush(558, 540, .95), s('circle', { cx: C, cy: CY, r: R + 22, fill: M.art.mat.stone('#d3dce4'), filter: 'url(#jm-sh-lg)', 'data-d3': 1 }), s('circle', { cx: C, cy: CY, r: R + 22, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: .8, 'data-d3': 1 }),
          M.d3.shadow(C, CY + 12, R + 26, R + 22, .16), s('circle', { cx: C, cy: CY, r: R + 14, fill: '#8fc1de', 'data-d3': 1 }), s('circle', { cx: C, cy: CY, r: R + 11, fill: '#d5e9f6', 'data-d3': 1 }), s('circle', { cx: C, cy: CY, r: R, fill: 'url(#x6-plz)', stroke: INK, 'stroke-width': 3, 'data-d3': 1 }), lay.cone,
          s('path', { d: arc(0, m.k * 30), fill: 'none', stroke: '#ff8b2b', 'stroke-width': 11, 'stroke-linecap': 'round', opacity: .95 }), s('circle', { cx: C, cy: CY, r: 15, fill: 'url(#x6-wat)', stroke: '#2b87bb', 'stroke-width': 2, 'data-d3': 1 }));
        for (let i = 0; i < 12; i++) { const [x, y] = pt(i * 30), e = i === 0 || i === m.k; svg.append(s('circle', { cx: x, cy: y, r: 5, fill: INK, 'data-d3': 1 }), s('path', { d: 'M' + x + ',' + y + 'v-30l19,7l-19,8', fill: e ? '#ff8b2b' : '#5aa9e6', stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' })); }
        [['A', 0], ['B', m.k * 30]].forEach(([t, c]) => { const [x, y] = pt(c, R + 46); svg.append(s('circle', { cx: x, cy: y, r: 20, fill: '#ff8b2b', stroke: '#fff', 'stroke-width': 3, 'data-d3': 1 }), tx(x, y + 1, t, { fill: INK, 'font-size': 24, 'font-weight': 800 })); });
        svg.append(lay.dyn);
        const icon = (g, no) => { g.append(s('circle', { r: 27, fill: '#fff', 'fill-opacity': .01, 'data-d3': 1 }), s('rect', { x: -20, y: -14, width: 40, height: 28, rx: 7, fill: no === 1 && m.dual ? '#64798c' : '#10243a', stroke: '#fff', 'stroke-width': 2.5, filter: 'url(#jm-sh)' }), s('circle', { r: 9, fill: '#7fd0fb', stroke: '#fff', 'stroke-width': 2, 'data-d3': 1 }), s('rect', { x: -13, y: -20, width: 14, height: 7, rx: 2, fill: '#10243a' })); if (m.dual) g.append(tx(0, 1, no, { fill: INK, 'font-size': 16, 'font-weight': 900 })); };
        if (m.dual) { const g = s('g', { transform: 'translate(' + pt(105) + ')' }); icon(g, 1); svg.append(g); }
        lay.cam = s('g', { class: 'handle', tabindex: 0, role: 'slider', 'aria-label': '카메라 위치', 'aria-valuemin': MS[mi].k * 2 + 1, 'aria-valuemax': 23 }); icon(lay.cam, 2); svg.append(lay.cam);
        M.drag(svg, lay.cam, (p) => { let c = Math.atan2(p.y - CY, p.x - C) / Math.PI * 180 - deg(0); c = ((c % 360) + 360) % 360; const lo = MS[mi].k * 2 + 1; let j = Math.round(c / 15); if (j < lo) j = c < MS[mi].k * 15 ? 23 : lo; setCam(Math.min(23, j)); }); keyMove(lay.cam, (d) => mvCam(d));
      }
      const mvCam = (d) => setCam(Math.max(MS[mi].k * 2 + 1, Math.min(23, cam + d)));
      function setCam(j) { if (j === cam && lay.cam.hasAttribute('transform')) return; cam = j; lay.cam.setAttribute('transform', 'translate(' + pt(j * 15) + ')'); lay.cam.setAttribute('aria-valuenow', j); lay.cam.setAttribute('aria-valuetext', 'A에서 시계 방향으로 ' + j * 15 + '°인 곳'); if (ok) { cone(th); central(); } else clearShot(); }
      function clearShot() { if (ok) return; end = null; cancelAnimationFrame(raf); M.clear(lay.cone); M.clear(lay.dyn); if (MS[mi].dual) cone1(); }
      const wedge = (pc, c1, c2, o) => s('path', Object.assign({ d: arc(c1, c2) + 'L' + pt(pc) + 'Z', 'stroke-linejoin': 'round' }, o));
      const cone1 = () => lay.cone.append(wedge(105, 210, 360, { fill: '#9fb4c6', 'fill-opacity': .4, stroke: '#64798c', 'stroke-width': 2 }));
      function cone(v) {
        M.clear(lay.cone); if (MS[mi].dual) cone1(); const e = Math.min(2 * v, cam * 15); lay.cone.append(wedge(cam * 15, 0, Math.max(1, e), { fill: '#ffd23f', 'fill-opacity': .5, stroke: '#b57b00', 'stroke-width': 3 }));
        const P = pt(cam * 15), A = pt(0), a1 = Math.atan2(A[1] - P[1], A[0] - P[0]), a2 = a1 + rad(Math.min(v, cam * 7.5)), r = 62, mid = (a1 + a2) / 2; M.clear(lay.dyn);
        lay.dyn.append(s('path', { d: 'M' + (P[0] + r * Math.cos(a1)) + ',' + (P[1] + r * Math.sin(a1)) + 'A' + r + ',' + r + ' 0 0 1 ' + (P[0] + r * Math.cos(a2)) + ',' + (P[1] + r * Math.sin(a2)), fill: 'none', stroke: RED, 'stroke-width': 5 }), tx(P[0] + 90 * Math.cos(mid), P[1] + 90 * Math.sin(mid), Math.round(v) + '°', { fill: RED, 'font-size': 25, 'font-weight': 900, class: 'x6-t x6-hl' }));
      }
      function central() { const k = MS[mi].k * 30, A = pt(0), B = pt(k), q = pt(k / 2, 62); lay.dyn.append(s('path', { d: 'M' + A + 'L' + C + ',' + CY + 'L' + B, fill: 'none', stroke: BLUE, 'stroke-width': 3, 'stroke-dasharray': '8 7' }), s('path', { d: arc(0, k, 30), fill: 'none', stroke: BLUE, 'stroke-width': 4 }), tx(q[0], q[1], k + '°', { fill: BLUE, 'font-size': 24, 'font-weight': 900, class: 'x6-t x6-hl' })); }
      function shoot() {
        if (ok) return; clearShot(); shots++; sum++; const v = th, t0 = performance.now(), m = MS[mi]; head0();
        const go = () => { const f = Math.min(1, (performance.now() - t0) / 700); cone(Math.max(1, v * f)); if (f < 1) raf = requestAnimationFrame(go); else fin(); }; go();
        function fin() {
          const want = m.k * 30, got = 2 * v;
          if (got === want) {
            ok = true; central(); log.set(m.k, v); M.cheer('딱 맞게 담았어요!'); { const q = pt(m.k * 15, R - 20); M.art.burst(svg, q[0], q[1], { kind: 'confetti', n: 24, spread: 130 }); const c0 = pt(cam * 15); M.art.burst(svg, c0[0], c0[1], { kind: 'spark', n: 8, spread: 40 }); } msg.className = 'x6-say good'; msg.textContent = m.k + '칸을 ' + v + '° 렌즈로 딱 담았어요. ' + shots + '번 찍었어요.';
            M.clear(res).append(M.info(m.dual ? '두 카메라와 A, B를 이으면 원에 내접하는 사각형이에요. 마주 보는 두 각의 크기의 합은 <b style="white-space:nowrap">75° + 105° = 180°</b>예요.' : mi === 1 ? '카메라를 옮겨도 렌즈의 각은 <b>45°</b> 그대로예요. 한 호에 대한 원주각의 크기는 모두 같아요.' : '중심에서 본 각은 ' + want + '°, 카메라에서 본 각은 그 절반인 <b>' + v + '°</b>예요.' + (m.k === 6 ? ' 반원에 대한 원주각의 크기는 언제나 90°예요.' : '')));
            M.clear(act).append(mi < MS.length - 1 ? M.btn('다음 장면', () => { mi++; start(); }, 'primary') : h('b', { class: 'x6-end' }, '중계를 모두 마쳤어요. 찍은 횟수 ' + sum + '번')); table();
          } else {
            msg.className = 'x6-say bad'; M.shake(msg);
            msg.textContent = got >= cam * 15 ? '렌즈가 너무 넓어서 카메라가 있는 자리까지 담겼어요.' : got > want ? 'B를 지나쳤어요. ' + v + '° 렌즈는 중심각 ' + got + '°인 호를 담아요.' : 'B까지 닿지 않아요. ' + v + '° 렌즈는 중심각 ' + got + '°인 호를 담아요.';
            if (shots >= 3) msg.textContent += ' 도움말: 깃발 한 칸의 중심각은 360° ÷ 12 = 30°예요.';
          }
        }
      }
      function table() { M.clear(tb); if (!log.size) return; const a = [...log].sort((x, y) => x[0] - y[0]); tb.append(h('table', null, h('caption', null, '중계 기록'), h('tr', null, h('th', { scope: 'row' }, '담은 호'), a.map(([k]) => h('td', null, k + '칸'))), h('tr', null, h('th', { scope: 'row' }, '렌즈의 각'), a.map(([, v]) => h('td', null, v + '°'))))); }
      const head0 = () => { M.clear(head).append(h('b', null, '장면 ' + (mi + 1) + ' / ' + MS.length), h('span', null, MS[mi].t)); };
      function start() { cancelAnimationFrame(raf); ok = false; shots = 0; M.clear(res); msg.textContent = '렌즈의 각을 정하고 찍어 보세요.'; msg.className = 'x6-say'; head0(); base(); cam = -1; setCam(MS[mi].cam); clearShot(); M.clear(act).append(M.btn('찍기', shoot, 'primary')); table(); }
      start(); return () => cancelAnimationFrame(raf);
    },
  });

  /* ================= 휴대폰: 두 등대가 보이는 각 ================= */
  /* 등대 A(−1, 0), B(1, 0). 배는 가운데에서 방향 f(도)로 뻗은 자기 뱃길 위에서 거리 v/200 만큼 떨어져 있다 */
  const ang = (f, v) => { const r = v / 200, x = r * Math.cos(rad(f)), y = r * Math.sin(rad(f)); return Math.atan2(2 * y, r * r - 1) / Math.PI * 180; };
  const VMIN = 60, VMAX = 540, okA = (f, v, th) => Math.abs(ang(f, v) - th) <= 1;
  const lane = (i) => Math.round((25 + 130 * ((.5 + i * .618034) % 1)) * 10) / 10;
  const GOAL = [90, 60, 45, 120], GC = { 90: '#d6423d', 60: '#0b74d1', 45: '#0f8a5b', 120: '#8a4fd0' };
  M.x6geo = { ang, okA, lane, shape };
  const nameOf = (c) => (c ? c.name || '학생 ' + c.no : '나간 학생');
  const light = (x, y, k, t) => s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }, s('path', { d: 'M-11,0L-7,-46H7L11,0Z', fill: '#fff', stroke: INK, 'stroke-width': 2.5 }), s('path', { d: 'M-9.6,-16L-8.4,-30H8.4L9.6,-16Z', fill: '#e5484d' }), s('rect', { x: -8, y: -60, width: 16, height: 14, rx: 3, fill: '#ffd23f', stroke: INK, 'stroke-width': 2.5 }), s('path', { d: 'M-11,-60L0,-70L11,-60Z', fill: '#e5484d', stroke: INK, 'stroke-width': 2.5 }), tx(0, 16, t, { fill: INK, 'font-size': 24, 'font-weight': 900 }));
  const boat = (x, y, k, col) => s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }, s('path', { d: 'M0,-20V-2M2,-19L15,-4H2Z', fill: '#fff', stroke: INK, 'stroke-width': 2 }), s('path', { d: 'M-15,0H15L10,10H-10Z', fill: col, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }), s('circle', { cx: 0, cy: 0, r: 3, fill: INK, 'data-d3': 1 }));

  M.liveApps.u6ship = {
    title: '등대와 배',
    client(el, api, w) {
      let st = w.s || {}, n = w.n || 0, v = st.v || 400, key = '', tm = 0, sentAt = 0; const root = h('div', { class: 'x6-ph' }); el.append(root);
      const W = 340, H = 250, K = 60, OX = 170, OY = 205; let ui = null;
      const push = () => { clearTimeout(tm); const wait = Math.max(0, 160 - (Date.now() - sentAt)); tm = setTimeout(() => { sentAt = Date.now(); api.send({ t: 'v', id: st.id, k: st.k, v }); }, wait); };
      function make() {
        M.clear(root); ui = null;
        if (!st.id) { root.append(h('div', { class: 'lv-big wait' }, '선생님이 임무를 시작할 때까지 기다려요')); return; }
        if (st.fin) { root.append(h('div', { class: 'lv-big good' }, '부표를 모두 놓았어요!'), h('div', { class: 'lv-note' }, '교실 화면에서 우리 반의 부표가 어떤 모양을 이루는지 살펴보세요.')); return; }
        const svg = M.svg(W, H, 'x6-psvg'), read = h('div', { class: 'x6-read', role: 'status' }), rg = h('input', { type: 'range', min: VMIN, max: VMAX, step: 1, value: v, 'aria-label': '배와 해안 사이의 거리', oninput: () => { v = +rg.value; show(); push(); } }); ui = { svg, read, rg };
        root.append(h('div', { class: 'lv-eqbox' }, '임무', h('br'), h('b', null, '두 등대 사이의 각이 ' + st.th + '°가 되는 곳에 멈춰요')), read, svg, h('div', { class: 'x6-lb' }, '배 움직이기'), rg, h('div', { class: 'x6-pm' }, [[-20, '◀◀ 해안으로'], [-1, '◀ 조금'], [1, '조금 ▶'], [20, '바다로 ▶▶']].map(([d, t]) => h('button', { onclick: () => { v = Math.max(VMIN, Math.min(VMAX, v + d)); rg.value = v; show(); push(); } }, t))), h('div', { class: 'lv-note' }, '내 배는 점선으로 그린 뱃길로만 움직여요.' + (st.q > 1 ? ' 부표 ' + st.q + '개 가운데 ' + (st.k + 1) + '번째예요.' : '')));
        show();
      }
      function show() {
        if (!ui) return; const a = ang(st.f, v), good = okA(st.f, v, st.th), c = Math.cos(rad(st.f)), sn = Math.sin(rad(st.f)), X = (x) => OX + x * K, Y = (y) => OY - y * K, x = X(v / 200 * c), y = Y(v / 200 * sn);
        ui.read.className = 'x6-read' + (good ? ' good' : ''); ui.read.textContent = '지금 ' + Math.round(a) + '°' + (good ? ' 그대로 멈춰요!' : a > st.th ? ' 각이 커요' : ' 각이 작아요');
        M.clear(ui.svg).append(s('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: '#bfe6fb' }), s('path', { d: 'M0,' + (OY + 4) + 'Q85,' + (OY - 5) + ' 170,' + (OY + 3) + 'T340,' + (OY + 2) + 'V' + H + 'H0Z', fill: '#f1dfae', stroke: '#c9ac68', 'stroke-width': 2 }), s('line', { x1: OX, y1: OY, x2: X(2.7 * c), y2: Y(2.7 * sn), stroke: '#4a6379', 'stroke-width': 2, 'stroke-dasharray': '5 6' }), s('path', { d: 'M' + X(-1) + ',' + OY + 'L' + x + ',' + y + 'L' + X(1) + ',' + OY, fill: good ? '#b9efd2' : '#fff', 'fill-opacity': .65, stroke: good ? GREEN : RED, 'stroke-width': 3, 'stroke-linejoin': 'round' }), light(X(-1), OY, .62, 'A'), light(X(1), OY, .62, 'B'), boat(x, y, 1, good ? GREEN : '#ff8b2b'));
      }
      function sync(old) { const k = [st.id, st.k, st.fin ? 1 : 0].join(); if (k !== key) { const again = key && st.id && old && old.id === st.id && st.k > (old.k || 0); key = k; v = st.v || 400; make(); if (again || (st.fin && old && !old.fin)) api.vib([40, 40, 40]); } }
      sync(null); const iv = setInterval(() => { if (!root.isConnected) { clearInterval(iv); return; } api.send({ t: 'syn', n }); }, 5000 + Math.random() * 900);
      return { msg(m) { if (m.t === 'st') { const o = st; st = m.s || {}; n = m.n; sync(o); } }, stop() { clearInterval(iv); clearTimeout(tm); } };
    },
  };

  M.reg('u6a20', {
    unit: U, sec: 2, order: 90, page: 193, kind: 'live', title: '두 등대와 우리 반 배: 같은 각이 보이는 자리',
    scene: { icon: '⚓', tag: '배 한 척씩 맡기', html: '바닷가에 등대 A와 B가 있어요. 배에서 두 등대를 바라보면 두 시선 사이에 각이 생겨요. 휴대폰으로 <b>배 한 척</b>을 맡아 자기 뱃길을 오가다가, 정해진 각이 되는 곳에 <b>부표</b>를 놓아요.', q: '우리 반이 놓은 부표를 모두 이으면 어떤 모양이 될까요?' },
    concept: '<ul><li>원에서 호 AB 위에 있지 않은 원 위의 점 P에 대하여 ∠APB를 호 AB에 대한 <b>원주각</b>이라고 해요.</li><li>한 호에 대한 원주각의 크기는 모두 같고, 중심각의 크기의 <b>' + M.fr(1, 2) + '</b>이에요.</li><li>AB가 지름이면 호 AB는 반원이고, 원주각의 크기는 <b>90°</b>예요.</li></ul>',
    notes: { ask: ['부표를 보이기 전에 물어보세요. 부표를 이으면 직선일까요, 곡선일까요?', '각을 90°에서 60°로 줄이면 부표는 해안에서 멀어질까요, 가까워질까요?', '원의 중심에서 두 등대를 바라보면 몇 도일까요?'], err: ['등대에서 같은 거리만큼 떨어지면 각도 같다고 생각하기', '각이 작을수록 원도 작아진다고 생각하기'], min: 15 },
    mount(el) {
      const P = new Map(), last = new Map(), marks = []; let id = '', th = 90, ln = 0, quota = 1, showB = false, showC = false, cheered = false, raf = 0;
      const pack = (cid) => { const p = P.get(cid); return !id || !p ? {} : { id, th, k: p.k, q: p.q, fin: p.fin, f: p.f, v: p.v0 }; };
      const mk = (cid) => { const o = pack(cid), j = JSON.stringify(o), q0 = last.get(cid) || { n: 0 }; if (q0.j === j) return [q0, false]; const q = { j, s: o, n: q0.n + 1, t: Date.now() }; last.set(cid, q); return [q, true]; };
      const push = (cid) => { const [q, c] = mk(cid); if (c) api.send(cid, { t: 'st', s: q.s, n: q.n }); };
      const next = (p) => { p.f = lane(ln++); const a = VMAX - 40, b = VMIN + 40; p.v = p.v0 = Math.abs(ang(p.f, a) - th) > Math.abs(ang(p.f, b) - th) ? a : b; };
      const join = (cid) => { if (!id || P.has(cid)) return; const p = { k: 0, q: quota, fin: false, tm: 0 }; next(p); P.set(cid, p); };
      const api = M.live.host({ app: 'u6ship', el,
        welcome: (c) => { join(c.cid); const [q] = mk(c.cid); q.t = Date.now(); return { title: '등대와 배', s: q.s, n: q.n }; },
        onJoin: (c) => { join(c.cid); draw(); }, onBack: (c) => { api.welcome(c); draw(); }, onLeave: (c, gone) => { if (gone) { const p = P.get(c.cid); if (p) clearTimeout(p.tm); P.delete(c.cid); last.delete(c.cid); } draw(); all(); },
        onMsg: (c, m) => {
          if (m.t === 'syn') { const q = last.get(c.cid); if (!q || (m.n !== q.n && Date.now() - q.t > 2500)) api.welcome(c); return; }
          const p = P.get(c.cid), v = Math.round(+m.v); if (m.t !== 'v' || !p || p.fin || m.id !== id || m.k !== p.k || !(v >= VMIN && v <= VMAX)) return;
          p.v = v; clearTimeout(p.tm); if (okA(p.f, v, th)) p.tm = setTimeout(() => drop(c.cid, p, id), 700); draw();
        },
        onRoster: () => draw(), onNewCode: () => { P.forEach((p) => clearTimeout(p.tm)); P.clear(); last.clear(); id = ''; draw(); } });
      function drop(cid, p, at) { if (at !== id || p.fin || P.get(cid) !== p || !okA(p.f, p.v, th)) return; marks.push({ th, f: p.f, v: p.v }); p.k++; if (p.k >= p.q) p.fin = true; else next(p); push(cid); draw(); all(); }
      const live = () => api.on.map((c) => P.get(c.cid)).filter(Boolean);
      function all() { const l = live(); if (cheered || !id || !l.length || !l.every((p) => p.fin)) return; cheered = true; M.cheer('모든 부표를 놓았어요!'); hint.textContent = '모든 부표를 놓았어요. [부표 보이기]를 누르기 전에 모양을 먼저 예상해 보세요.'; }
      function go() {
        if (!api.on.length) { hint.textContent = '먼저 휴대폰으로 들어와요.'; M.shake(hint); return; }
        P.forEach((p) => clearTimeout(p.tm)); P.clear(); id = 'm' + Date.now().toString(36); ln = M.rand(0, 40); quota = Math.max(1, Math.min(4, Math.ceil(14 / api.on.length))); showB = showC = cheered = false; for (let i = marks.length - 1; i >= 0; i--) if (marks[i].th === th) marks.splice(i, 1);
        hint.textContent = ''; api.on.forEach((c) => { join(c.cid); push(c.cid); }); draw();
      }
      const hint = say(), bB = M.btn('부표 보이기', () => { showB = !showB; if (!showB) showC = false; look(); }), bC = M.btn('원 그려 보기', () => { showC = !showC; if (showC) showB = true; look(); }), stat = h('div', { class: 'x6-stat' }), info = h('div'), who = h('div', { class: 'x6-who' });
      const W = 960, H = 560, K = 168, OX = 480, OY = 470, svg = M.svg(W, H, 'x6-sea'), X = (x) => OX + x * K, Y = (y) => OY - y * K;
      el.append(h('div', { class: 'lh-top' }, M.live.panel(api), h('div', { class: 'lh-ctl' }, h('div', { class: 'lh-row' }, h('span', { class: 'x6-lb' }, '맞출 각'), M.seg(GOAL.map((v) => ({ label: v + '°', value: v })), 90, (v) => { th = v; if (id) go(); else draw(); }), M.btn('임무 시작', go, 'primary')), h('div', { class: 'lh-row' }, bB, bC), stat, hint)), h('div', { class: 'x6-pic' }, svg), who, info);
      function look() { hint.textContent = ''; draw(); if (showB) svg.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      function draw() { if (!raf) raf = requestAnimationFrame(paint); }
      function paint() {
        raf = 0; const l = live(), tot = l.reduce((a, p) => a + p.q, 0), dn = l.reduce((a, p) => a + p.k, 0);
        stat.textContent = id ? '두 등대 사이의 각 ' + th + '° · 놓은 부표 ' + dn + ' / ' + tot : '접속 ' + api.on.length + '명 · 각을 고르고 [임무 시작]을 눌러요.';
        bB.textContent = showB ? '부표 가리기' : '부표 보이기'; bC.textContent = showC ? '원 지우기' : '원 그려 보기'; bB.classList.toggle('on', showB); bC.classList.toggle('on', showC);
        M.clear(who).append(...api.on.map((c) => { const p = P.get(c.cid); return h('span', { class: p && p.fin ? 'ok' : '' }, nameOf(c) + (p && p.fin ? ' ✓' : '')); }));
        M.clear(svg); M.d3.ensure(); const cid = 'x6-seaclip';
        svg.append(s('defs', null, s('linearGradient', { id: 'x6-seaG', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#8fd3f7' }), s('stop', { offset: 1, 'stop-color': '#d3f1ff' })), s('clipPath', { id: cid }, s('rect', { x: 0, y: 0, width: W, height: H, rx: 18 }))));
        const g = s('g', { 'clip-path': 'url(#' + cid + ')' }); svg.append(g); g.append(s('rect', { width: W, height: H, fill: 'url(#x6-seaG)' }));
        for (let i = 0; i < 9; i++) { const x = (i * 211 + 40) % 900, y = 40 + (i * 97) % 370; g.append(s('path', { d: 'M' + x + ',' + y + 'q9,-8 18,0t18,0', fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: .7 })); }
        g.append(s('path', { d: 'M0,' + (OY + 6) + 'Q240,' + (OY - 12) + ' 480,' + (OY + 5) + 'T960,' + (OY + 3) + 'V' + H + 'H0Z', fill: '#f3e2b4', stroke: '#fff', 'stroke-width': 6 }));
        const ths = showB ? [...new Set(marks.map((m) => m.th))] : [];
        if (showC) ths.forEach((t) => { const k = 1 / Math.tan(rad(t)), r = 1 / Math.sin(rad(t)), now = t === th; g.append(s('circle', { cx: X(0), cy: Y(k), r: r * K, fill: 'none', stroke: GC[t], 'stroke-width': now ? 5 : 3, 'stroke-dasharray': now ? '' : '10 8', opacity: now ? 1 : .55, 'data-d3': 1 })); if (now) { const oy = Y(k); if (oy < H - 10) g.append(s('path', { d: 'M' + X(-1) + ',' + OY + 'L' + X(0) + ',' + oy + 'L' + X(1) + ',' + OY, fill: 'none', stroke: GC[t], 'stroke-width': 3, 'stroke-dasharray': '4 7' }), s('circle', { cx: X(0), cy: oy, r: 6, fill: INK, 'data-d3': 1 }), tx(X(0), oy + (t > 90 ? 24 : -20), t === 90 ? '중심 O' : '중심 O, ' + (t > 90 ? 360 - 2 * (180 - t) : 2 * t) + '°', { fill: INK, 'font-size': 21, 'font-weight': 800, class: 'x6-t x6-hl' })); } });
        if (showB) marks.forEach((m) => { const r = m.v / 200, x = X(r * Math.cos(rad(m.f))), y = Y(r * Math.sin(rad(m.f))); if (m.th === th) g.append(s('path', { d: 'M' + X(-1) + ',' + OY + 'L' + x + ',' + y + 'L' + X(1) + ',' + OY, fill: 'none', stroke: GC[m.th], 'stroke-width': 1.4, opacity: .3 })); g.append(s('circle', { cx: x, cy: y, r: m.th === th ? 11 : 7, fill: GC[m.th], stroke: '#fff', 'stroke-width': 3 })); });
        g.append(light(X(-1), OY, 1.15, 'A'), light(X(1), OY, 1.15, 'B'));
        if (id && !showB) g.append(s('rect', { x: 240, y: 150, width: 480, height: 110, rx: 22, fill: '#fff', opacity: .93, filter: 'url(#jm-sh-lg)' }), tx(480, 188, '안개 속에서 배가 움직이고 있어요', { fill: INK, 'font-size': 27, 'font-weight': 800 }), tx(480, 226, '부표를 이으면 어떤 모양이 될까요?', { fill: BLUE, 'font-size': 25, 'font-weight': 800 }));
        M.clear(info); if (showC && marks.some((m) => m.th === th)) info.append(M.info(th === 90 ? '부표가 AB를 <b>지름</b>으로 하는 원 위에 모였어요. 반원에 대한 원주각의 크기는 <b>90°</b>예요.' : th < 90 ? '부표가 두 등대를 지나는 한 원 위에 모였어요. 중심에서 본 각은 <b>' + 2 * th + '°</b>, 배에서 본 각은 그 절반인 <b>' + th + '°</b>예요.' : '이번에는 배가 짧은 호 위에 있어요. 배에서 본 각은 육지 쪽의 긴 호 AB에 대한 원주각이고, 그 호의 중심각은 <b>240°</b>, 원주각은 그 절반인 <b>120°</b>예요.'));
      }
      draw(); return () => { cancelAnimationFrame(raf); raf = 1; P.forEach((p) => clearTimeout(p.tm)); api.close(); };
    },
  });

  M.addCss('u6x', `
.x6-head { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; font-size: 1.2rem; font-weight: 700; color: #10243a; margin-bottom: 10px; line-height: 1.4; }
.x6-head > b { background: #0b74d1; color: #fff; border-radius: 999px; padding: 4px 14px; font-size: 1.05rem; } .x6-clue { background: #fff3cf; color: #5a3d00; border-radius: 10px; padding: 3px 12px; }
.x6-two { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 20px; align-items: start; } .x6-side { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.x6-pic svg { display: block; width: 100%; height: auto; max-height: 590px; } .x6-pic .x6-sea { max-height: 640px; margin-top: 12px; }
.x6-t { font-family: var(--sans); font-size: 21px; font-weight: 800; } .x6-hl { paint-order: stroke; stroke: #fff; stroke-width: 6px; stroke-linejoin: round; } .x6-svg text { pointer-events: none; }
.x6-svg .handle:focus-visible { outline: 4px solid #ffb400; outline-offset: 2px; border-radius: 12px; }
.x6-ctl { display: grid; gap: 8px; } .x6-c { display: grid; grid-template-columns: 34px auto minmax(0, 1fr) auto; gap: 10px; align-items: center; background: #eaf5fd; border-radius: 14px; padding: 7px 12px; } .x6-n { background: #ffc93d; border: 2px solid #10243a; border-radius: 8px; text-align: center; color: #10243a; line-height: 28px; } .x6-v { font-weight: 700; color: #10243a; text-align: center; font-size: 1.08rem; }
.x6-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; } .x6-row.nw { flex-wrap: nowrap; } .x6-row.nw .slider { flex: 1; min-width: 0; } .x6-lb { font-weight: 800; color: #10243a; } .x6-row > .btn.primary { font-size: 1.15rem; padding: 12px 30px; }
.x6-say { min-height: 1.5em; font-weight: 700; font-size: 1.12rem; line-height: 1.5; color: #2b4a66; } .x6-say.good { color: #0b7048; } .x6-say.bad { color: #b3322c; } .x6-end { font-size: 1.15rem; color: #0b7048; }
.x6-log table { border-collapse: collapse; width: 100%; font-size: 1.1rem; background: #fff; } .x6-log caption { text-align: left; font-weight: 800; color: #0a5cb0; margin-bottom: 4px; } .x6-log th, .x6-log td { border: 1.5px solid #a9cfe9; padding: 7px 6px; text-align: center; color: #10243a; } .x6-log th { background: #e3f2fd; white-space: nowrap; }
.x6-stat { font-size: 1.25rem; font-weight: 800; color: #0a5cb0; } .x6-who { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; } .x6-who span { background: #e7f3fc; color: #10243a; border-radius: 999px; padding: 4px 12px; font-weight: 700; } .x6-who .ok { background: #c8f0dc; color: #0a5a39; }
.x6-ph { display: flex; flex-direction: column; gap: 10px; } .x6-psvg { width: 100%; max-height: 42vh; } .x6-read { text-align: center; font-size: 1.5rem; font-weight: 900; color: #b3322c; background: #fdeeec; border-radius: 14px; padding: 8px; } .x6-read.good { background: #d9f5e6; color: #0b7048; }
.lv .x6-ph input[type=range] { padding: 0; height: 36px; border: 0; background: none; touch-action: pan-y; } .x6-pm { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; } .x6-pm button { font: inherit; font-weight: 800; font-size: .92rem; border: 2px solid #a9cfe9; background: #fff; color: #10243a; border-radius: 12px; min-height: 52px; padding: 4px; word-break: keep-all; }
@media (max-width: 820px) { .x6-two { grid-template-columns: minmax(0, 1fr); } .x6-c { gap: 7px; padding: 7px 8px; } .x6-v { font-size: .98rem; } }
`);
})();
