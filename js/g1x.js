/* 1학년 Ⅴ, Ⅶ단원 게임 4개: 건널목 신호등(동위각과 엇각), 세모 깃발(합동 조건), 캐러멜 포장(기둥의 겉넓이), 시럽 국자(부피) */
(function () {
  const { h, s, fr } = M;
  const INK = '#10243a', BLUE = '#0b74d1', RED = '#d23f3a', GREEN = '#0f8a5f', SUB = '#4f6a82';
  const pick = M.pick, rand = M.rand, mn = (v) => String(v).replace('-', '−');
  const ang = (x) => '∠' + x;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = `
.x1 { display: grid; gap: 12px; color: ${INK}; }
.x1-stat { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; font-weight: 700; }
.x1-dots { display: flex; gap: 6px; flex-wrap: wrap; } .x1-dots i { width: 16px; height: 16px; border-radius: 50%; background: #d3e6f5; box-shadow: inset 0 2px 3px rgba(16,36,58,.25); } .x1-dots i.now { background: #fff; outline: 3px solid ${BLUE}; } .x1-dots i.ok { background: radial-gradient(circle at 35% 30%, #c9ffe6, #23b27c 60%, #0f8a5f); } .x1-dots i.no { background: radial-gradient(circle at 35% 30%, #ffe9c4, #f0a63a 60%, #c47a12); }
.x1-q { font-size: 1.4rem; font-weight: 800; line-height: 1.45; background: #fff; border: 2px solid #bfdff5; border-radius: 16px; padding: 12px 18px; box-shadow: 0 4px 0 #cfe6f7; word-break: keep-all; } .x1-q b { color: ${BLUE}; }
.x1-fig { background: linear-gradient(180deg, #ffffff, #e6f4fe); border-radius: 18px; border: 1px solid #c3e0f4; box-shadow: inset 0 2px 0 #fff, 0 5px 14px rgba(16,60,110,.12); overflow: hidden; }
.x1-fig .stage-svg { max-height: 430px; touch-action: pan-y; }
.x1-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; justify-content: center; } .x1-row .btn { min-height: 48px; font-size: 1.12rem; } .x1-row .slider { max-width: 420px; }
.x1-fb { min-height: 58px; font-size: 1.18rem; line-height: 1.55; background: #fff; border-radius: 14px; padding: 12px 16px; border-left: 7px solid #b9d8ee; word-break: keep-all; } .x1-fb.g { border-color: #18a673; background: #effbf5; } .x1-fb.r { border-color: #ef8a3c; background: #fff7ee; }
.x1 [role=button] { cursor: pointer; } .x1 [role=button]:focus { outline: none; } .x1 [role=button]:focus-visible .x1-ring { stroke: #ff8a00; stroke-width: 6; }
.x1-t { font-family: var(--sans); font-weight: 800; fill: ${INK}; paint-order: stroke; stroke: #fff; stroke-width: 6px; stroke-linejoin: round; } .x1-it { font-style: italic; font-family: Georgia, serif; }
.x1-end { text-align: center; display: grid; gap: 14px; justify-items: center; padding: 26px 14px; background: #fff; border-radius: 18px; } .x1-end b { font-size: 1.9rem; color: ${BLUE}; } .x1-end p { margin: 0; font-size: 1.2rem; }
.x1-two { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 14px; align-items: start; } .x1-side { display: grid; gap: 10px; }
.x1-step { display: grid; grid-template-columns: 1fr 48px minmax(92px, auto) 48px; gap: 8px; align-items: center; background: #fff; border-radius: 14px; padding: 6px 12px; font-weight: 700; font-size: 1.12rem; } .x1-step b { text-align: center; font-size: 1.35rem; } .x1-step .btn { width: 46px; height: 46px; padding: 0; }
.x1-in { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-weight: 700; font-size: 1.12rem; } .x1-in input { width: 110px; font: inherit; font-size: 1.35rem; padding: 8px 10px; border: 2px solid #8fc3e8; border-radius: 12px; text-align: right; color: ${INK}; background: #fff; }
.x1-log { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px; } .x1-log li { background: #e3f2fd; border-radius: 999px; padding: 4px 12px; font-weight: 700; } .x1-log li.hit { background: #c9f3e0; }
.x1-lads { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; } .x1-lad { font: inherit; color: ${INK}; background: linear-gradient(180deg, #fff, #eaf6ff); border: 2px solid #b5d9f2; border-radius: 16px; padding: 8px 6px 10px; cursor: pointer; box-shadow: 0 5px 0 #b5d9f2; display: grid; gap: 2px; justify-items: center; font-weight: 800; } .x1-lad:hover { background: #f4fbff; } .x1-lad:active { transform: translateY(4px); box-shadow: 0 1px 0 #b5d9f2; } .x1-lad:disabled { opacity: .55; cursor: default; } .x1-lad:focus-visible { outline: 4px solid #ff8a00; } .x1-lad svg { width: 100%; max-width: 150px; height: auto; display: block; } .x1-lad small { font-size: 1rem; font-weight: 700; color: ${SUB}; } .x1-lad em { font-style: normal; color: ${BLUE}; min-height: 1.5em; }
@media (max-width: 860px) { .x1-two { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 560px) { .x1-fig .stage-svg { max-height: none; } .x1-q { font-size: 1.16rem; padding: 10px 12px; } .x1-fb { font-size: 1.05rem; padding: 10px 12px; } .x1-row .btn { font-size: 1rem; padding: 10px 14px; } .x1-lad { padding: 6px 3px 8px; font-size: .95rem; } .x1-lad small { font-size: .88rem; } .x1-step { grid-template-columns: 1fr 44px 74px 44px; padding: 6px 8px; } }
`;
  M.x1 = M.x1 || {};

  /* 게임 틀: 문제 줄, 점수 점, 알림(aria-live), 다음 버튼, 끝 화면 */
  function shell(el, total, onRound, endText) {
    M.addCss('g1x', css);
    let i = 0, tries = 0, done = false, alive = true; const res = [];
    const dots = h('div', { class: 'x1-dots', role: 'img' }), no = h('span'), q = h('div', { class: 'x1-q' }), body = h('div', { class: 'x1' }), fb = h('div', { class: 'x1-fb', 'aria-live': 'polite', role: 'status' });
    const next = M.btn('다음 ▶', () => { i++; go(); }, 'primary'), nav = h('div', { class: 'x1-row' }, next);
    const root = h('div', { class: 'x1' }, h('div', { class: 'x1-stat' }, no, dots), q, body, fb, nav); el.append(root);
    const drawDots = () => { M.clear(dots); for (let k = 0; k < total; k++) dots.append(h('i', { class: res[k] === true ? 'ok' : res[k] === false ? 'no' : k === i ? 'now' : '' })); dots.setAttribute('aria-label', '한 번에 맞힌 문제 ' + res.filter((x) => x).length + '개'); no.textContent = Math.min(i + 1, total) + ' / ' + total + ' · 한 번에 맞힌 문제 ' + res.filter((x) => x).length + '개'; };
    const say = (html, k) => { fb.className = 'x1-fb ' + (k || ''); fb.innerHTML = html; };
    const S = {
      q, body, say, get done() { return done; }, get alive() { return alive; },
      miss(html, msg) { tries++; say(html, 'r'); M.cheer(msg || '다시 생각해 봐요', 'bad'); },
      win(html, msg) { if (done) return; done = true; res[i] = tries === 0; say(html, 'g'); M.cheer(msg || '정답!'); next.style.visibility = ''; next.textContent = i === total - 1 ? '결과 보기 ▶' : '다음 ▶'; drawDots(); },
      lose(html, msg) { if (done) return; done = true; res[i] = false; say(html, 'r'); M.cheer(msg || '아쉬워요', 'bad'); next.style.visibility = ''; next.textContent = i === total - 1 ? '결과 보기 ▶' : '다음 ▶'; drawDots(); },
    };
    function go() {
      M.clear(body); tries = 0; done = false; next.style.visibility = 'hidden';
      if (i >= total) {
        const ok = res.filter((x) => x).length; drawDots(); q.hidden = true; fb.hidden = true; nav.hidden = true;
        body.append(h('div', { class: 'x1-end' }, h('b', null, '모두 끝냈어요!'), h('p', null, total + '문제 가운데 ' + ok + '문제를 한 번에 맞혔어요.'), h('p', { html: endText }), M.btn('새 문제로 다시 하기', () => { i = 0; res.length = 0; q.hidden = fb.hidden = nav.hidden = false; go(); }, 'primary')));
        M.cheer('끝까지 해냈어요!'); return;
      }
      drawDots(); say('어떤 뜻이나 성질을 쓸지 먼저 떠올려 보세요.'); onRound(i, S);
    }
    go();
    return () => { alive = false; };
  }
  const small = (el) => (el.clientWidth || innerWidth) < 620;
  const press = (g, fn) => { g.addEventListener('click', fn); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); fn(); } }); };

  /* ================= 1. 건널목 신호등 ================= */
  const CORR = { a: 'e', b: 'f', c: 'g', d: 'h', e: 'a', f: 'b', g: 'c', h: 'd' }, ALT = { b: 'h', h: 'b', c: 'e', e: 'c' }, OPP = { a: 'c', c: 'a', b: 'd', d: 'b', e: 'g', g: 'e', f: 'h', h: 'f' };
  const SPOT = { a: '왼쪽 위', b: '왼쪽 아래', c: '오른쪽 아래', d: '오른쪽 위', e: '왼쪽 위', f: '왼쪽 아래', g: '오른쪽 아래', h: '오른쪽 위' };
  const sizes = (r) => { const o = {}; [['a', 'b', 'c', 'd', r.a1], ['e', 'f', 'g', 'h', r.a2]].forEach(([w, x, y, z, al]) => { const t = r.th - al; o[x] = o[z] = t; o[w] = o[y] = 180 - t; }); return o; };
  const skew = () => pick([1, -1]) * rand(3, 9);
  function makeRail(kind, v) {
    const r = { kind, v, th: pick([rand(52, 74), rand(106, 128)]) }, t = rand(-6, 6);
    r.a1 = r.a2 = t;
    if (kind === 'corr' || kind === 'alt') { r.a2 = t + skew(); r.x = pick(kind === 'corr' ? [...'abcdefgh'] : [...'bceh']); r.ans = [(kind === 'corr' ? CORR : ALT)[r.x]]; }
    if (kind === 'same') { r.x = pick([...'abcdefgh']); const z = sizes(r); r.ans = [...'abcdefgh'].filter((k) => k !== r.x && z[k] === z[r.x]); }
    if (kind === 'par') {
      if (v === 'neqCorr' || v === 'neqAlt') r.a2 = t + skew();
      if (v === 'coEq') { const m = rand(78, 84), sg = pick([1, -1]); r.th = 90; r.a1 = sg * (90 - m); r.a2 = -r.a1; r.x = sg > 0 ? 'b' : 'c'; r.y = sg > 0 ? 'e' : 'h'; }
      else if (v === 'coSupp') { r.x = pick(['b', 'c']); r.y = r.x === 'b' ? 'e' : 'h'; }
      else if (/Corr/.test(v)) { r.x = pick([...'abcd']); r.y = CORR[r.x]; }
      else { r.x = pick(['b', 'c']); r.y = ALT[r.x]; }
      r.yes = r.a1 === r.a2;
    }
    r.z = sizes(r); return r;
  }
  function railRounds() { let v; do { v = M.shuffle(['eqCorr', 'eqAlt', 'coSupp', 'neqCorr', 'neqAlt', 'coEq']).slice(0, 3); } while (!v.some((x) => /^(eq|coS)/.test(x)) || !v.some((x) => /^(neq|coE)/.test(x))); return [['corr'], ['alt'], ['same'], ['par', v[0]], ['alt'], ['par', v[1]], ['same'], ['par', v[2]]].map(([k, x]) => makeRail(k, x)); }
  function railWhy(r) {
    const z = r.z, D = (k) => ang(k) + ' = ' + z[k] + '°';
    if (r.v === 'coSupp' || r.v === 'coEq') { const o = r.x === 'b' ? 'c' : 'b'; return D(r.x) + '이면 이웃한 각은 ' + D(o) + '예요. ' + ang(o) + '와 ' + ang(r.y) + '는 엇각인데 크기가 ' + (r.yes ? '같으므로 두 철길은 평행해요.' : '다르므로 두 철길은 평행하지 않아요. 각도 두 개가 같아 보여도 자리를 꼭 확인해요.'); }
    return ang(r.x) + '와 ' + ang(r.y) + '는 ' + (/Corr/.test(r.v) ? '동위각' : '엇각') + '이에요. 크기가 ' + (r.yes ? '같으므로 두 철길은 평행해요.' : '다르므로 두 철길은 평행하지 않아요.');
  }
  M.x1.rail = { make: railRounds, CORR, ALT, OPP };
  /* 두 활동에서 함께 쓰는 사람과 성공 장면 연결 */
  const kidAt = (box, nm, x, y, hh, o = {}) => { const p = M.art.PEOPLE[nm](Object.assign({ h: hh }, o)); box.append(s('g', { transform: 'translate(' + x + ',' + y + ')', 'pointer-events': 'none' }, p)); return (ps, fc) => { p.pose(ps); p.face(fc); }; };
  const hook = (S0, f) => Object.create(S0, Object.fromEntries(['win', 'miss', 'lose'].map((k) => [k, { value: (...a) => { if (S0.done) return; S0[k](...a); f(k); } }])));
  function drawRail(r, narrow, onTap) {
    const W = narrow ? 440 : 820, H = narrow ? 480 : 430, svg = M.svg(W, H), cx = W / 2, rad = M.rad; M.d3.ensure();
    const y1 = H * .29, y2 = H * .72, gap = y2 - y1, dx = Math.tan(rad(90 - r.th)) * gap / 2, P = [[cx + dx, y1], [cx - dx, y2]], al = [r.a1, r.a2];
    const ln = (p, a, L, o) => s('line', Object.assign({ x1: p[0] - Math.cos(rad(a)) * L, y1: p[1] + Math.sin(rad(a)) * L, x2: p[0] + Math.cos(rad(a)) * L, y2: p[1] - Math.sin(rad(a)) * L }, o));
    /* 풀밭 위의 자갈길, 나무 침목, 쇠 레일과 도로 */
    const mt = M.art.mat, off = (p, a, d) => [p[0] - Math.sin(rad(a)) * d, p[1] - Math.cos(rad(a)) * d];
    svg.append(s('rect', { x: -500, y: 0, width: W + 1000, height: H, fill: mt.grass('#b5dda0') }), s('rect', { x: -500, y: 0, width: W + 1000, height: H, fill: 'url(#ja-vig)' }));
    svg.append(ln([P[0][0] + 4, P[0][1] + 3], r.th, 900, { stroke: '#1f3a1a', 'stroke-width': 42, opacity: .22 }), ln(P[0], r.th, 900, { stroke: '#f3f6f8', 'stroke-width': 40 }), ln(P[0], r.th, 900, { stroke: '#a9b5c0', 'stroke-width': 33 }));
    P.forEach((p, k) => {
      svg.append(ln([p[0], p[1] + 5], al[k], 900, { stroke: '#1f3a1a', 'stroke-width': 44, opacity: .22 }), ln(p, al[k], 900, { stroke: mt.stone('#cfc6b8'), 'stroke-width': 42 }), ln([p[0], p[1] + 2], al[k], 900, { stroke: '#3a2a1a', 'stroke-width': 34, 'stroke-dasharray': '9 13', opacity: .4 }), ln(p, al[k], 900, { stroke: mt.wood('#a37a52'), 'stroke-width': 33, 'stroke-dasharray': '9 13' }));
      [11, -11].forEach((d) => { const q = off(p, al[k], d); svg.append(ln([q[0], q[1] + 2.4], al[k], 900, { stroke: '#2c3745', 'stroke-width': 5, opacity: .5 }), ln(q, al[k], 900, { stroke: '#8494a5', 'stroke-width': 5 }), ln([q[0], q[1] - 1.2], al[k], 900, { stroke: '#ffffff', 'stroke-width': 1.6, opacity: .85 })); });
    });
    P.forEach((p, k) => svg.append(ln(p, al[k], 900, { stroke: BLUE, 'stroke-width': 4 }))); svg.append(ln(P[0], r.th, 900, { stroke: INK, 'stroke-width': 4 }));
    const arcs = s('g'), lamps = {}; svg.append(arcs);
    const mid = { a: r.th + 180 + r.a1, b: r.a1 + r.th + 360, c: r.th + 180 + 360 + r.a1, d: r.a1 + r.th }; ['e', 'f', 'g', 'h'].forEach((k, j) => (mid[k] = mid['abcd'[j]] - r.a1 + r.a2));
    const at = (k, d) => { const p = P['abcd'.includes(k) ? 0 : 1], a = rad(mid[k] / 2); return [p[0] + Math.cos(a) * d, p[1] - Math.sin(a) * d]; };
    [...'abcdefgh'].forEach((k) => {
      const p = at(k, 60), g = s('g', { role: 'button', tabindex: 0, 'aria-label': ang(k) + ' 신호등, ' + ('abcd'.includes(k) ? '위쪽' : '아래쪽') + ' 건널목의 ' + SPOT[k], transform: 'translate(' + p + ')' });
      const glow = s('circle', { r: 36, fill: '#fff', opacity: 0, 'data-d3': '1' }); g.append(glow, s('circle', { cx: 3, cy: 6, r: 26, fill: '#0d1e35', opacity: .28, 'data-d3': '1' }), s('circle', { r: 27, fill: mt.metal('#4d5f74', 'd'), 'data-d3': '1' }));
      const c = s('circle', { r: 22, class: 'x1-ring', stroke: INK, 'stroke-width': 3, fill: '#5d7488', 'data-d3': '1' }), t = s('text', { class: 'x1-it', y: 8, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, fill: '#fff', text: k });
      g.append(c, s('ellipse', { cx: -7, cy: -10, rx: 7, ry: 4, fill: '#fff', opacity: .55, transform: 'rotate(-28)', 'pointer-events': 'none' }), t); svg.append(g); lamps[k] = { g, set(col, dark) { const lit = col !== '#5d7488'; glow.setAttribute('fill', col); glow.setAttribute('opacity', lit ? .42 : 0); c.setAttribute('fill', M.d3.ball(col)); t.setAttribute('fill', dark ? INK : '#fff'); } }; press(g, () => onTap(k));
    });
    const tag = (k, txt, col) => { const p = at(k, 108); arcs.append(s('text', { x: p[0], y: p[1] + 9, class: 'x1-t', 'text-anchor': 'middle', 'font-size': 26, style: 'fill:' + (col || RED), text: txt })); };
    P.forEach((p, k) => { const X = narrow ? 412 : 780, Y = p[1] - Math.tan(rad(al[k])) * (X - p[0]); svg.append(s('text', { x: X, y: Y - 16, class: 'x1-t x1-it', 'font-size': 28, text: 'lm'[k] })); });
    const nx = P[0][0] + Math.tan(rad(90 - r.th)) * (y1 - 26); svg.append(s('text', { x: nx + 26, y: 34, class: 'x1-t x1-it', 'font-size': 28, text: 'n' }));
    /* 넓은 화면에서는 두 철길 사이 풀밭에서 친구들이 지켜본다 */
    const kids = [];
    if (!narrow) [[70, 'seoa', .7], [690, 'doyun', -.7]].forEach(([X, nm, lk]) => { const Y = P.map((p, k) => p[1] - Math.tan(rad(al[k])) * (X - p[0])), hh = Math.min(92, Y[1] - Y[0] - 62); if (hh > 44) { const y = (Y[0] + Y[1]) / 2 + hh / 2; svg.append(M.art.tree(X + (lk > 0 ? -42 : 62), y - 6, hh / 95), M.art.bush(X + (lk > 0 ? 44 : -40), y - 2, hh / 170)); kids.push(kidAt(svg, nm, X, y, hh, { look: lk })); } });
    const end = (k) => { kids.forEach((f) => f(k === 'win' ? 'cheer' : 'think', k === 'win' ? 'happy' : 'think')); if (k === 'win') { M.art.win(svg, W / 2, H / 2, { r: 180 }); P.forEach((p) => M.art.burst(svg, p[0], p[1], { kind: 'spark', n: 10, spread: 90 })); } };
    return { svg, lamps, tag, end };
  }
  M.reg('g1u5a11', { unit: 'g1u5', sec: 3, order: 50, page: 160, kind: 'game', title: '건널목 신호등: 짝이 되는 자리를 켜라',
    scene: { icon: '▤', tag: '철길 관제실', html: '철길 <b>l</b>, <b>m</b>을 도로 <b>n</b>이 가로질러요. 건널목 두 곳의 모퉁이마다 신호등이 있어서 모두 8개예요. 관제실에서 부르는 자리를 찾아 켜고, 각도만 보고 두 철길이 평행한지도 판정해요.', q: '철길이 평행하지 않아도 동위각과 엇각을 찾을 수 있을까?' },
    concept: '<ul><li><b>동위각</b>: 두 직선이 다른 한 직선과 만나서 생기는 각 중 서로 같은 위치에 있는 두 각이에요.</li><li><b>엇각</b>: 서로 엇갈린 위치에 있는 두 각이에요. 두 직선 사이에서만 찾아요.</li><li>두 직선이 평행하면 동위각의 크기가 같고, 엇각의 크기도 같아요.</li><li>거꾸로 동위각의 크기가 같거나 엇각의 크기가 같으면 두 직선은 평행해요.</li></ul>',
    notes: { ask: ['두 철길이 평행하지 않을 때도 동위각이 있나요?', '두 각의 크기가 같으면 언제나 평행하다고 할 수 있나요?', '엇각은 왜 네 자리에서만 찾을 수 있을까요?'], err: ['동위각이나 엇각은 평행할 때만 있다고 생각함', '두 각이 어떤 자리에 있는지 보지 않고 크기만 견주어 평행하다고 판단함'], min: 12 },
    mount(el) {
      const R = [];
      return shell(el, 8, (i, S0) => {
        const S = hook(S0, (k) => D.end(k));
        if (i === 0) { R.length = 0; R.push(...railRounds()); }
        const r = R[i], on = new Set(); let D;
        const paint = () => [...'abcdefgh'].forEach((k) => { if (k === r.x || k === r.y) D.lamps[k].set('#f2b632', true); else if (on.has(k)) D.lamps[k].set('#23b27c'); else D.lamps[k].set('#5d7488'); if (r.kind === 'same') D.lamps[k].g.setAttribute('aria-pressed', on.has(k) ? 'true' : 'false'); });
        const reveal = () => [...'abcdefgh'].forEach((k) => { if (k !== r.x && k !== r.y) D.tag(k, r.z[k] + '°', SUB); });
        const tap = (k) => {
          if (S.done || k === r.x || r.kind === 'par') return;
          if (r.kind === 'same') { on.has(k) ? on.delete(k) : on.add(k); paint(); return; }
          if (r.ans.includes(k)) { on.add(k); paint(); S.win(r.kind === 'corr' ? '두 건널목에서 모두 <b>' + SPOT[k] + '</b>에 있는 자리예요. 철길이 평행하지 않아도 자리가 같으면 동위각이에요.' : ang(r.x) + '와 ' + ang(k) + '는 두 철길 사이에서 도로의 <b>서로 반대쪽</b>에 있어요. 이렇게 엇갈린 두 각이 엇각이에요.'); }
          else S.miss(OPP[r.x] === k ? '그 자리는 맞꼭지각이에요. 다른 건널목에서 찾아요.' : r.kind === 'corr' ? '동위각은 두 건널목에서 위와 아래, 왼쪽과 오른쪽이 모두 같은 자리예요.' : '엇각은 두 철길 사이에 있고, 도로를 가운데 두고 서로 반대쪽에 있어요.');
        };
        D = drawRail(r, small(el), tap); paint();
        if (r.kind === 'par') { D.tag(r.x, r.z[r.x] + '°'); D.tag(r.y, r.z[r.y] + '°'); }
        if (r.kind === 'same') D.tag(r.x, r.z[r.x] + '°');
        S.q.innerHTML = r.kind === 'corr' ? '노란 신호등 ' + ang(r.x) + '의 <b>동위각</b> 자리를 켜요.' : r.kind === 'alt' ? '노란 신호등 ' + ang(r.x) + '의 <b>엇각</b> 자리를 켜요.' : r.kind === 'same' ? '두 철길이 평행해요(l // m). ' + ang(r.x) + '와 <b>크기가 같은 자리를 모두</b> 켜고 확인을 눌러요.' : ang(r.x) + ' = ' + r.z[r.x] + '°, ' + ang(r.y) + ' = ' + r.z[r.y] + '°예요. 두 철길 l과 m은 <b>평행할까요?</b> 눈대중 말고 각으로 판정해요.';
        S.body.append(h('div', { class: 'x1-fig' }, D.svg));
        if (r.kind === 'same') S.body.append(h('div', { class: 'x1-row' }, M.btn('확인', () => { if (S.done) return; const good = on.size === 3 && r.ans.every((k) => on.has(k)); if (good) { reveal(); S.win('맞꼭지각의 크기가 같고, 평행선에서는 동위각과 엇각의 크기도 같아요. 그래서 크기가 같은 자리는 처음 자리까지 모두 4개예요.'); } else S.miss([...on].some((k) => !r.ans.includes(k)) ? '크기가 다른 자리가 섞여 있어요. 맞꼭지각부터 차례로 따져 봐요.' : '아직 더 있어요. 맞꼭지각, 동위각, 엇각을 모두 떠올려 봐요.'); }, 'primary')));
        if (r.kind === 'par') { const b = [['평행해요', true], ['평행하지 않아요', false]].map(([t, v]) => M.btn(t, () => { if (S.done) return; reveal(); b.forEach((x) => (x.disabled = true)); v === r.yes ? S.win(railWhy(r)) : S.lose(railWhy(r)); }, '')); S.body.append(h('div', { class: 'x1-row' }, b)); }
      }, '동위각과 엇각은 <b>자리</b>의 이름이에요. 크기가 같은지는 두 직선이 평행한지에 달려 있어요.');
    } });

  /* ================= 2. 분실물 센터의 세모 깃발 ================= */
  const degs = (x) => x * 180 / Math.PI;
  const tri = (b, c, A) => { const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(M.rad(A))); return { a, b, c, A, B: degs(Math.acos((a * a + c * c - b * b) / (2 * a * c))), C: degs(Math.acos((a * a + b * b - c * c) / (2 * a * b))) }; };
  const asa = (c, A, B) => { const C = 180 - A - B, k = c / Math.sin(M.rad(C)); return { a: k * Math.sin(M.rad(A)), b: k * Math.sin(M.rad(B)), c, A, B, C }; };
  function makeFlag(kind) {
    for (;;) {
      let t, u, m1, m2;
      if (kind === 'SSS') { const [a, b, c] = M.shuffle([4, 5, 6, 7, 8]).slice(0, 3); if (a + b < c + 2 || a + c < b + 2 || b + c < a + 2) continue; t = tri(b, c, degs(Math.acos((b * b + c * c - a * a) / (2 * b * c)))); t.a = a; m1 = m2 = ['a', 'b', 'c']; }
      if (kind === 'SAS') { const b = rand(4, 7), c = rand(4, 8); if (b === c) continue; t = tri(b, c, rand(8, 22) * 5); if (t.A === 90) continue; m1 = m2 = ['b', 'A', 'c']; }
      if (kind === 'ASA' || kind === 'ASA2') { const A = rand(7, 17) * 5, B = rand(7, 17) * 5; if (A === B || A + B > 135 || A + B < 85) continue; t = asa(rand(5, 7), A, B); if (new Set([t.A, t.B, t.C]).size < 3) continue; m1 = ['A', 'c', 'B']; m2 = kind === 'ASA' ? m1 : ['A', 'c', 'C']; }
      if (kind === 'SSA') { const c = rand(6, 8), a = rand(4, c - 1), A = rand(6, 11) * 5, k = c * Math.sin(M.rad(A)); if (a < k + .35) continue; const d = Math.sqrt(a * a - k * k), e = c * Math.cos(M.rad(A)); if (2 * d < 2 || e - d < 1.6 || e + d > 8.6) continue; const T = [tri(e + d, c, A), tri(e - d, c, A)]; T.forEach((x) => (x.a = a)); [t, u] = M.shuffle(T); m1 = m2 = ['a', 'c', 'A']; }
      if (kind === 'AAA') { const A = rand(8, 16) * 5, B = rand(8, 16) * 5; if (A === B || A + B > 140 || A + B < 90) continue; const c = pick([4.4, 4.8]); t = asa(c, A, B); u = asa(c * 1.4, A, B); if (new Set([t.A, t.B, t.C]).size < 3) continue; if (pick([0, 1])) [t, u] = [u, t]; m1 = m2 = ['A', 'B', 'C']; }
      u = u || t; if ([t, u].some((x) => Math.max(x.a, x.b, x.c) > 8.7 || Math.min(x.a, x.b, x.c) < 1.5 || Math.min(x.A, x.B, x.C) < 24)) continue;
      return { kind, t, u, m1, m2, ans: kind === 'ASA2' ? 'ASA' : kind === 'SSA' || kind === 'AAA' ? 'NO' : kind, r0: rand(0, 23) * 15, r1: rand(-11, 11) * 15, f1: pick([1, -1]) };
    }
  }
  const flagRounds = () => ['SSS', 'SAS', ...M.shuffle(['SSA', 'ASA', 'AAA', 'SAS']), ...M.shuffle(['ASA2', 'SSA'])].map(makeFlag);
  M.x1.flag = { make: flagRounds };
  const local = (t) => { const p = [[0, 0], [t.c, 0], [t.b * Math.cos(M.rad(t.A)), -t.b * Math.sin(M.rad(t.A))]], g = [0, 1].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3); return { p, g }; };
  const unitTxt = (t, k) => (/[abc]/.test(k) ? Math.round(t[k] * 10) / 10 + ' cm' : Math.round(t[k]) + '°');
  function flagG(t, marks, col, K, op) {
    const L = local(t), g = s('g'), poly = s('polygon', { fill: M.art.mat.paper(col), stroke: M.mixColor(col, '#0b1a30', .5), 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: op, style: 'filter:drop-shadow(1.5px 3px 0 ' + M.mixColor(col, '#0b1a30', .3) + ') drop-shadow(3px 6px 4px rgba(70,45,15,.25))' }), extra = s('g'); g.append(poly, extra);
    const pose = (x, y, rot, flip) => {
      const c = Math.cos(M.rad(rot)), n = Math.sin(M.rad(rot)), V = L.p.map(([a, b]) => { const u = (a - L.g[0]) * K * flip, v = (b - L.g[1]) * K; return [x + u * c - v * n, y + u * n + v * c]; }), G = [x, y];
      poly.setAttribute('points', V.map((p) => p.map((q) => q.toFixed(1)).join(',')).join(' ')); M.clear(extra);
      marks.forEach((m) => {
        if (/[ABC]/.test(m)) {
          const k = 'ABC'.indexOf(m), p = V[k], q = V[(k + 1) % 3], r = V[(k + 2) % 3], un = (z) => { const d = Math.hypot(z[0] - p[0], z[1] - p[1]); return [(z[0] - p[0]) / d, (z[1] - p[1]) / d]; }, e = un(q), f = un(r), R = 24, bi = [e[0] + f[0], e[1] + f[1]], bl = Math.hypot(...bi) || 1, dd = t[m] < 48 ? 74 : t[m] < 75 ? 60 : 52;
          extra.append(s('path', { d: 'M' + [p[0] + e[0] * R, p[1] + e[1] * R] + ' A' + R + ',' + R + ' 0 0 ' + (e[0] * f[1] - e[1] * f[0] > 0 ? 1 : 0) + ' ' + [p[0] + f[0] * R, p[1] + f[1] * R], fill: 'none', stroke: RED, 'stroke-width': 4 }), s('text', { x: p[0] + bi[0] / bl * dd, y: p[1] + bi[1] / bl * dd + 8, class: 'x1-t', 'text-anchor': 'middle', 'font-size': 23, style: 'fill:' + RED, text: unitTxt(t, m) }));
        } else {
          const k = 'abc'.indexOf(m), p = V[(k + 1) % 3], q = V[(k + 2) % 3], M0 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; let nx = -(q[1] - p[1]), ny = q[0] - p[0]; const d = Math.hypot(nx, ny); nx /= d; ny /= d; if ((M0[0] - G[0]) * nx + (M0[1] - G[1]) * ny < 0) { nx = -nx; ny = -ny; }
          extra.append(s('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: BLUE, 'stroke-width': 6, 'stroke-linecap': 'round' }), s('text', { x: M0[0] + nx * (22 + 14 * Math.abs(nx)), y: M0[1] + ny * 24 + 8, class: 'x1-t', 'text-anchor': 'middle', 'font-size': 23, style: 'fill:' + BLUE, text: unitTxt(t, m) }));
        }
      });
    };
    return { g, pose, L };
  }
  const FWHY = {
    SSS: '세 변의 길이가 각각 같아요. 그래서 <b>SSS 합동</b>이에요.', SAS: '두 변의 길이가 각각 같고 <b>그 끼인각</b>의 크기가 같아요. 그래서 <b>SAS 합동</b>이에요.', ASA: '한 변의 길이가 같고 <b>그 양 끝 각</b>의 크기가 각각 같아요. 그래서 <b>ASA 합동</b>이에요.',
    SSA: '표시한 두 변과 한 각은 모두 같지만, 그 각이 두 변의 <b>끼인각이 아니에요</b>. 겹쳐 보면 같은 조건으로 서로 다른 삼각형이 두 가지 나와요.', AAA: '세 각의 크기가 모두 같아도 <b>변의 길이</b>가 다를 수 있어요. 겹쳐 보면 모양은 같은데 크기가 달라요.' };
  M.reg('g1u5a12', { unit: 'g1u5', sec: 6, order: 50, page: 175, kind: 'game', title: '분실물 센터: 이 세모 깃발의 주인일까?',
    scene: { icon: '⚑', tag: '운동회가 끝난 뒤', html: '세모 깃발을 잃어버린 사람이 <b>재어 둔 세 가지</b>를 쪽지에 적어 왔어요. 주워 온 깃발은 돌아가 있거나 뒤집혀 있어요. 쪽지와 깃발에 적힌 것만 보고, 틀림없이 같은 깃발인지 판정해요.', q: '세 가지가 같으면 언제나 똑같은 깃발일까?' },
    concept: '<ul><li>대응하는 세 변의 길이가 각각 같을 때: <b>SSS 합동</b></li><li>대응하는 두 변의 길이가 각각 같고 그 끼인각의 크기가 같을 때: <b>SAS 합동</b></li><li>대응하는 한 변의 길이가 같고 그 양 끝 각의 크기가 각각 같을 때: <b>ASA 합동</b></li><li>세 각의 크기만 같거나, 두 변과 끼인각이 아닌 한 각만 같으면 합동이라고 할 수 없어요.</li></ul>',
    notes: { ask: ['표시한 각은 표시한 두 변 사이에 있나요?', '세 각이 모두 같은데 왜 합동이 아닐 수 있나요?', '한쪽에만 적힌 각이 있을 때, 적히지 않은 각은 어떻게 알 수 있나요?'], err: ['두 변과 한 각이 같으면 각의 자리를 보지 않고 SAS 합동이라고 함', '뒤집힌 삼각형은 합동이 아니라고 생각함'], min: 15 },
    mount(el) {
      const R = []; let raf = 0;
      const stop = shell(el, 8, (i, S0) => {
        const S = hook(S0, (k) => endScene(k));
        cancelAnimationFrame(raf); if (i === 0) { R.length = 0; R.push(...flagRounds()); }
        const r = R[i], nr = small(el), W = nr ? 430 : 860, H = nr ? 806 : 440, wide = !nr && el.clientWidth >= 1000, svg = M.svg(W, H), K = nr ? 29 : 34; M.d3.ensure();
        /* 접수대: 넓은 화면은 양옆, 휴대폰은 아래쪽에 찾으러 온 친구와 선생님 */
        svg.append(M.art.scene('room', { x: -500, w: W + 1000, h: H, ground: H - 46, window: false }));
        const c0 = nr ? [215, 182] : [220, 236], c1 = nr ? [215, 536] : [640, 236];
        [[c0, '찾는 사람의 쪽지'], [c1, '주워 온 깃발']].forEach(([c, t], k) => svg.append(s('rect', { x: c[0] - 203, y: c[1] - (nr ? 174 : 208), width: 406, height: nr ? 344 : 404, rx: 10, fill: M.art.mat.paper(k ? '#fdf0d3' : '#fffdf8'), filter: 'url(#jm-sh-lg)' }), s('rect', { x: c[0] - 38, y: c[1] - (nr ? 184 : 218), width: 76, height: 20, rx: 2, fill: k ? '#8fd0f5' : '#ffd98a', opacity: .85, transform: 'rotate(' + (k ? 2 : -3) + ' ' + c[0] + ' ' + (c[1] - 208) + ')' }), s('text', { x: c[0], y: c[1] - (nr ? 144 : 178), class: 'x1-t', 'text-anchor': 'middle', 'font-size': 23, text: t })));
        const seen = nr || wide, owner = seen ? kidAt(svg, ['jiu', 'minjun', 'seoa', 'haneul'][i % 4], nr ? 110 : -38, H - 12, nr ? 78 : 128, { look: .6 }) : () => {}, clerk = seen ? kidAt(svg, 'teacher', nr ? 320 : 898, H - 12, nr ? 88 : 140, { look: -.6 }) : () => {};
        const endScene = (k) => { const same = r.ans !== 'NO'; if (k !== 'win') { owner('think', 'think'); clerk('think', 'think'); return; } owner(same ? 'cheer' : 'think', same ? 'happy' : 'think'); clerk('cheer', 'happy'); M.art.win(svg, c0[0], c0[1], { r: 170 }); };
        const A = flagG(r.t, r.m1, '#a9d8f8', K, 1), Bf = flagG(r.u, r.m2, '#ffc46b', K, .88); let rot = r.r1, flip = r.f1; const cy = nr ? 14 : 14;
        A.pose(c0[0], c0[1] + cy, r.r0, 1); svg.append(A.g, Bf.g); const put = () => Bf.pose(c1[0], c1[1] + cy, r.r0 + rot, flip); put();
        const sl = M.slider({ label: '깃발 돌리기', min: -180, max: 180, step: 5, value: rot, fmt: (v) => mn(v) + '°', onInput: (v) => { rot = v; if (!S.done) put(); } }); sl.input.setAttribute('aria-label', '깃발 돌리기 각도');
        const fl = M.btn('뒤집기', () => { if (S.done) return; flip = -flip; put(); });
        const over = () => {
          sl.input.disabled = true; fl.disabled = true; svg.append(A.g); A.g.firstChild.setAttribute('fill-opacity', .45);
          const co = Math.cos(M.rad(r.r0)), si = Math.sin(M.rad(r.r0)), dx = (Bf.L.g[0] - A.L.g[0]) * K, dy = (Bf.L.g[1] - A.L.g[1]) * K, end = [c0[0] + dx * co - dy * si, c0[1] + cy + dx * si + dy * co]; let t0 = 0; const f0 = flip, r0 = rot;
          const step = (e) => Bf.pose(c1[0] + (end[0] - c1[0]) * e, c1[1] + cy + (end[1] - c1[1] - cy) * e, r.r0 + r0 * (1 - e), f0 + (1 - f0) * e || .001);
          if (still()) { step(1); return; }
          const fr0 = (t) => { t0 = t0 || t; const k = Math.min(1, (t - t0) / 1300), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; step(e); if (k < 1 && S.alive) raf = requestAnimationFrame(fr0); }; raf = requestAnimationFrame(fr0);
        };
        S.q.innerHTML = '쪽지와 깃발은 <b>합동이라고 할 수 있을까요?</b> 할 수 있다면 어떤 합동 조건인가요?';
        S.say('깃발을 돌리고 뒤집어서 쪽지와 같은 방향으로 맞추면 비교하기 쉬워요.');
        const why = (r.kind === 'ASA2' ? '삼각형의 세 내각의 크기의 합이 180°이므로 깃발에서 적히지 않은 각은 180° − ' + Math.round(r.t.A) + '° − ' + Math.round(r.t.C) + '° = ' + Math.round(r.t.B) + '°예요. ' : '') + FWHY[r.kind === 'ASA2' ? 'ASA' : r.kind];
        const bs = [['SSS 합동', 'SSS'], ['SAS 합동', 'SAS'], ['ASA 합동', 'ASA'], ['합동이라고 할 수 없어요', 'NO']].map(([t, v]) => M.btn(t, () => { if (S.done) return; bs.forEach((b) => (b.disabled = true)); over(); v === r.ans ? S.win(why) : S.lose(why); }));
        S.body.append(h('div', { class: 'x1-fig' }, svg), h('div', { class: 'x1-row' }, sl.el, fl), h('div', { class: 'x1-row' }, bs));
      }, '세 가지를 확인할 때는 <b>무엇이 같은지</b>와 <b>어디에 있는지</b>를 함께 봐야 해요.');
      return () => { cancelAnimationFrame(raf); stop(); };
    } });

  /* ================= 3. 캐러멜 포장 ================= */
  const area = (w, d, t) => 2 * (w * d + d * t + t * w), divs = (n) => { const o = []; for (let k = 1; k <= Math.min(n, 12); k++) if (n % k === 0) o.push(k); return o; };
  const boxes = (n) => { const o = []; divs(n).forEach((w) => divs(n / w).forEach((d) => { const t = n / w / d; if (t <= 12) o.push([w, d, t]); })); return o; };
  function boxRounds() {
    const Ns = [pick([8, 12]), pick([16, 18]), pick([20, 24]), pick([27, 30, 36])];
    return Ns.map((n, i) => { const all = [...new Set(boxes(n).map((b) => area(...b)))].sort((a, b) => a - b), kind = i === 1 ? 'exact' : i === 3 ? pick(['min', 'exact']) : 'min'; return { n, kind, all, goal: kind === 'min' ? all[0] : pick(all.slice(1, Math.max(2, all.length - 1))) }; });
  }
  M.x1.box = { make: boxRounds, boxes, area };
  /* 캐러멜 쌓기: g1u7.js의 입체 화면(M.m7.View)에 작은 정육면체를 쌓는다. 3D를 못 쓰면 같은 자리에 SVG로 나온다 */
  function boxView() {
    const K = M.m7, V = K.View(500, 400, { yaw: 32, pitch: 27, label: '캐러멜을 쌓아 만든 사각기둥' }); let w = 2, d = 2, t = 2, wrap = 0, paper = null, pk = '', oldU = 0;
    const rib = (z1) => [K.boxB(.34, d + .05, t + .03, '#ffd84d', { ec: '#d9a514' }), K.boxB(w + .05, .34, t + .03, '#ffd84d', { ec: '#d9a514' })].map((b) => ({ b, hid: false, ew: 1.2, z1 }));
    V.set(() => {
      const st = V.st, cp = Math.cos(st.pitch * Math.PI / 180), sp = Math.sin(st.pitch * Math.PI / 180), dg = Math.hypot(w, d), U = Math.min(350 / dg, 292 / (dg * sp + t * cp), 78); st.sc = U; st.cx = 250; st.cy = 200 + t * cp * U / 2;
      const out = [{ sh: [0, 0, 0], r: dg / 2 }]; if (wrap < 1) out.push({ cubes: [w, d, t] });
      if (wrap > 0) { const key = [w, d, t, wrap >= 1].join(); if (key !== pk || wrap < 1) { pk = key; paper = K.boxB(w + .03, d + .03, (t + .015) * wrap, '#4aa9f0', { ec: '#1c6fb3' }); } out.push({ b: paper, hid: false, ew: 2 }); if (wrap >= 1) out.push(...rib()); }
      const fy = V.cam([0, -1, 0])[2] > 0 ? -1 : 1, fx = V.cam([1, 0, 0])[2] > 0 ? 1 : -1;
      const lab = (p, n, tx) => { const q = V.cam(n), k = Math.hypot(q[0], q[1]) || 1; out.push({ t: tx, p, dx: q[0] / k * 40, dy: Math.max(8, -q[1] / k * 26 + 8), sz: 22 }); };
      lab([0, fy * d / 2, 0], [0, fy, 0], '가로 ' + w); lab([fx * w / 2, 0, 0], [fx, 0, 0], '세로 ' + d);
      const hx = [[fx * w / 2, -fy * d / 2], [-fx * w / 2, fy * d / 2]].map((q) => [...q, t / 2]).sort((a, b) => V.cam(a)[0] - V.cam(b)[0])[0]; out.push({ t: '높이 ' + t, p: hx, dx: -42, dy: 0, sz: 22 });
      return out;
    });
    return { V, box: V.box, bar: V.bar, get wrapped() { return wrap >= 1; }, set(a, b, c) { V.stop(); w = a; d = b; t = c; wrap = 0; V.draw(); },
      /* 포장지가 아래에서 위로 감싸고 리본이 묶인다 */
      pack(S) { const run = K.Run(); wrap = .02; run.go(M.art.quiet() ? 1 : 800, (k) => { if (S.alive === false) return run.stop(); wrap = Math.max(.02, Math.min(.999, k)); V.draw(); }, () => { wrap = 1; V.draw(); V.win([0, 0, t / 2]); }); } };
  }
  M.reg('g1u7a11', { unit: 'g1u7', sec: 3, order: 50, page: 229, kind: 'game', title: '캐러멜 포장 대회: 포장지를 아껴라',
    scene: { icon: '▦', tag: '사탕 가게 포장대', html: '한 모서리의 길이가 <b>1 cm인 정육면체 캐러멜</b>을 빈틈없이 쌓아 사각기둥으로 만들고 포장지로 싸요. 쌓는 모양을 바꾸고, 포장지의 넓이를 계산해서 꼭 맞게 잘라요. 겹치는 부분은 없다고 생각해요.', q: '캐러멜의 개수가 같으면 포장지도 똑같이 들까?' },
    concept: '<ul><li>(기둥의 겉넓이) = (밑넓이) × 2 + (옆넓이)</li><li>사각기둥의 옆넓이는 옆면을 펼친 직사각형의 넓이예요. (밑면의 둘레의 길이) × (높이)로 구해요.</li><li>부피가 같아도 모양에 따라 겉넓이는 달라요.</li></ul>',
    notes: { ask: ['부피는 그대로인데 겉넓이는 왜 달라질까요?', '포장지가 적게 드는 상자는 어떤 모양에 가까운가요?', '밑넓이에 왜 2를 곱하나요?'], err: ['밑면을 하나만 더함', '보이는 세 면의 넓이만 더함'], min: 15 },
    mount(el) {
      const R = []; const stop = shell(el, 4, (i, S) => {
        if (i === 0) { R.length = 0; R.push(...boxRounds()); }
        const r = R[i], log = []; let w = 1, d = r.n <= 12 ? 1 : 2; { const b = boxes(r.n).filter((x) => area(...x) !== r.goal); [w, d] = b[b.length >> 1] || boxes(r.n)[0]; }
        const B3 = boxView(), vw = h('b'), vd = h('b'), vt = h('b'), ul = h('ul', { class: 'x1-log', 'aria-label': '지금까지 싼 상자' }), inp = h('input', { type: 'text', inputmode: 'numeric', maxlength: 4, 'aria-label': '포장지의 넓이, 제곱센티미터', autocomplete: 'off', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } } });
        const okD = (x) => divs(r.n / x).filter((y) => r.n / x / y <= 12), okW = divs(r.n).filter((x) => okD(x).length);
        const upd = (wrap) => { if (wrap) B3.pack(S); else B3.set(w, d, r.n / w / d); vw.textContent = w + ' cm'; vd.textContent = d + ' cm'; vt.textContent = r.n / w / d + ' cm'; B3.V.svg.setAttribute('aria-label', '화살표 키로 돌려 볼 수 있어요. 가로 ' + w + ', 세로 ' + d + ', 높이 ' + r.n / w / d + '센티미터인 사각기둥'); };
        const mv = (list, v, k) => list[Math.max(0, Math.min(list.length - 1, list.indexOf(v) + k))];
        const cw = (k) => { if (S.done) return; w = mv(okW, w, k); const L = okD(w); if (!L.includes(d)) d = L.reduce((a, b) => (Math.abs(b - d) < Math.abs(a - d) ? b : a)); inp.value = ''; upd(); }, cd = (k) => { if (S.done) return; d = mv(okD(w), d, k); inp.value = ''; upd(); };
        const st = (t, v, f) => h('div', { class: 'x1-step' }, h('span', null, t), f ? h('button', { class: 'btn', 'aria-label': t + ' 줄이기', onclick: () => f(-1) }, '−') : h('span'), v, f ? h('button', { class: 'btn', 'aria-label': t + ' 늘리기', onclick: () => f(1) }, '+') : h('span'));
        function check() {
          if (S.done) return; const v = parseInt(inp.value.replace(/[^\d]/g, ''), 10), t = r.n / w / d, a = area(w, d, t); if (!v) { S.say('포장지의 넓이를 숫자로 써 주세요.', 'r'); inp.focus(); return; }
          const calc = '(밑넓이) × 2 + (옆넓이) = ' + w * d + ' × 2 + ' + 2 * (w + d) + ' × ' + t + ' = ' + a + ' (cm²)';
          if (v !== a) { S.miss((v < a ? '종이가 모자라서 다 덮지 못했어요. ' : '종이가 남았어요. ') + (v === a / 2 ? '보이는 면은 세 개지만 반대쪽에도 똑같은 면이 있어요.' : v === a - w * d ? '밑면은 두 개예요.' : '밑넓이와 옆넓이를 따로 구해서 더해 봐요.'), v < a ? '종이가 모자라요' : '종이가 남아요'); return; }
          if (!log.some((x) => x[1] === a)) { log.push([[w, d, t], a]); ul.append(h('li', { class: a === r.goal ? 'hit' : '' }, w + ' × ' + d + ' × ' + t + ' → ' + a + ' cm²')); }
          if (a === r.goal) { upd(true); S.win((r.kind === 'min' ? '이 개수로 만들 수 있는 상자 중 <b>포장지가 가장 적게</b> 들어요. 정육면체에 가까울수록 겉넓이가 작아져요. ' : '주문한 포장지에 꼭 맞아요. ') + calc, '포장 완성!'); }
          else S.say('계산은 맞았어요. ' + calc + '. ' + (r.kind === 'min' ? '그런데 포장지가 더 적게 드는 상자가 있어요. 모양을 바꿔 봐요.' : a < r.goal ? '주문한 넓이보다 작아요. 더 길쭉하거나 납작하게 쌓아 봐요.' : '주문한 넓이보다 커요. 정육면체에 더 가깝게 쌓아 봐요.'));
        }
        S.q.innerHTML = '캐러멜 <b>' + r.n + '개</b>를 ' + (r.kind === 'min' ? '포장지가 <b>가장 적게</b> 드는 상자로 싸요.' : '포장지 <b>' + r.goal + ' cm²</b>가 남거나 모자라지 않는 상자로 싸요.');
        S.say('가로와 세로를 바꾸면 높이가 저절로 정해져요. 모양을 정하고 겉넓이를 계산해 봐요.');
        S.body.append(h('div', { class: 'x1-two' }, h('div', { class: 'x1-fig' }, B3.box, B3.bar), h('div', { class: 'x1-side' }, st('가로', vw, cw), st('세로', vd, cd), st('높이', vt), h('div', { class: 'x1-in' }, h('span', null, '포장지의 넓이'), inp, h('span', null, 'cm²'), M.btn('포장하기', check, 'primary')), ul))); upd();
      }, '부피가 같아도 겉넓이는 달라요. <b>정육면체에 가까운 모양</b>일수록 포장지가 적게 들어요.');
      return stop;
    } });

  /* ================= 4. 시럽 국자 ================= */
  const vol = (o) => (o.k === 'cyl' ? o.r * o.r * o.t : o.k === 'cone' ? o.r * o.r * o.t / 3 : o.k === 'hemi' ? 2 * o.r ** 3 / 3 : 4 * o.r ** 3 / 3);
  const NAME = { cyl: '원기둥', cone: '원뿔', hemi: '반구', ball: '구' };
  const least = (vs, T) => { const D = [0]; for (let x = 1; x <= T; x++) { D[x] = Infinity; vs.forEach((v) => { if (x >= v && D[x - v] + 1 < D[x]) D[x] = D[x - v] + 1; }); } return D[T]; };
  function makeSyrup(i) {
    for (;;) {
      const L = [{ k: 'cyl', r: rand(2, 4), t: rand(2, 6) }, pick([{ k: 'cone', r: 3, t: rand(3, 10) }, { k: 'cone', r: rand(2, 4), t: pick([3, 6, 9]) }]), { k: i % 2 ? 'ball' : 'hemi', r: 3 }]; L.forEach((o) => (o.v = vol(o)));
      if (new Set(L.map((o) => o.v)).size < 3 || L.some((o) => o.v > 60 || o.v < 6)) continue;
      const k = [2, 2, 3, 3, 4][i], c = L.map(() => 0); c[2] = 1; for (let j = 1; j < k; j++) c[rand(0, 2)]++; if (c.filter((x) => x).length < 2) continue;
      const T = L.reduce((a, o, j) => a + o.v * c[j], 0); if (T > 170 || least(L.map((o) => o.v), T) !== k) continue;
      return { L, T, k, c };
    }
  }
  M.x1.syrup = { make: () => [0, 1, 2, 3, 4].map(makeSyrup), vol, least };
  /* 국자: 분홍 법랑 그릇에 쇠 손잡이. 그릇의 비율은 실제 반지름과 높이 그대로 */
  function ladleG(o) {
    const g = s('g'), C = '#ff9db5', G = M.d3.cyl(C), D = '#c9527a', u = Math.min(14, 98 / (o.t || 1)), rx = o.r * u, H = (o.t || 0) * u, cx = 66, y = o.k === 'cyl' ? 134 - H : o.k === 'cone' ? 136 - H : o.k === 'hemi' ? 84 : 88 - rx, ry = o.k === 'hemi' ? 11 : o.k === 'cone' ? 9 : 10;
    const top = Math.max(5, y - 40), hx = Math.max(6, cx - rx - 14);
    g.append(s('path', { d: 'M' + (cx - (o.k === 'ball' ? 6 : rx - 3)) + ',' + (y + 2) + ' Q' + (hx - 1) + ',' + (y - 4) + ' ' + hx + ',' + top, fill: 'none', stroke: '#6f8394', 'stroke-width': 8, 'stroke-linecap': 'round' }), s('path', { d: 'M' + (cx - (o.k === 'ball' ? 6 : rx - 3)) + ',' + (y + 1) + ' Q' + (hx - 2) + ',' + (y - 5) + ' ' + (hx - 1) + ',' + top, fill: 'none', stroke: '#dfe9f1', 'stroke-width': 3.4, 'stroke-linecap': 'round' }));
    const lip = () => g.append(s('ellipse', { cx, cy: y, rx, ry, fill: '#ffeef3', stroke: D, 'stroke-width': 1.4 }), s('ellipse', { cx, cy: y + 2.2, rx: rx * .93, ry: ry * .8, fill: '#f2537c' }), s('ellipse', { cx: cx - rx * .3, cy: y + .6, rx: rx * .34, ry: ry * .26, fill: '#fff', opacity: .55 }));
    if (o.k === 'cyl') g.append(s('path', { d: 'M' + (cx - rx) + ',' + y + ' v' + H + ' a' + rx + ',10 0 0 0 ' + 2 * rx + ',0 v' + -H + ' Z', fill: G, stroke: D, 'stroke-width': 1.2 }));
    if (o.k === 'cone') g.append(s('path', { d: 'M' + (cx - rx) + ',' + y + ' L' + cx + ',' + (y + H) + ' L' + (cx + rx) + ',' + y + ' Z', fill: G, stroke: D, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }));
    if (o.k === 'hemi') g.append(s('path', { d: 'M' + (cx - rx) + ',' + y + ' a' + rx + ',' + rx + ' 0 0 0 ' + 2 * rx + ',0 Z', fill: M.d3.ball(C), stroke: D, 'stroke-width': 1.2 }));
    if (o.k === 'ball') g.append(s('circle', { cx, cy: 88, r: rx, fill: M.d3.ball(C), stroke: D, 'stroke-width': 1.2, 'data-d3': 1 }), s('ellipse', { cx, cy: 88, rx, ry: 12, fill: 'none', stroke: D, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' })); else lip();
    return { g, cx, y, rx, H };
  }
  function drawLadle(o) {
    const v = M.svg(170, 150), L = ladleG(o), { cx, y, rx, H } = L, tx = (x, yy, t, a) => v.append(s('text', { x, y: yy, class: 'x1-t', 'text-anchor': a || 'middle', 'font-size': 28, text: t }));
    v.append(M.art.shadow(cx, o.k === 'hemi' ? 128 : 140, Math.max(20, rx * (o.k === 'cone' ? .6 : 1))), L.g); const ry = o.k === 'ball' ? 88 : y, C2 = o.k === 'ball' ? RED : '#ffffff';
    v.append(s('line', { x1: cx, y1: ry, x2: cx + rx, y2: ry, stroke: '#fff', 'stroke-width': 6 }), s('line', { x1: cx, y1: ry, x2: cx + rx, y2: ry, stroke: RED, 'stroke-width': 3 }), s('circle', { cx, cy: ry, r: 3.4, fill: RED, stroke: C2, 'stroke-width': 1 }));
    if (o.k === 'cyl') { tx(cx + 6, y - 15, o.r + ' cm'); tx(cx + rx + 8, y + H / 2 + 8, o.t + ' cm', 'start'); }
    if (o.k === 'cone') { v.append(s('line', { x1: cx, y1: y, x2: cx, y2: y + H, stroke: BLUE, 'stroke-width': 3, 'stroke-dasharray': '5 4' })); tx(cx + 6, y - 13, o.r + ' cm'); tx(cx + rx * .6 + 10, y + H * .62 + 6, o.t + ' cm', 'start'); }
    if (o.k === 'hemi') tx(cx + 6, y - 17, o.r + ' cm'); if (o.k === 'ball') tx(cx + 21, 80, o.r + ' cm');
    return v;
  }
  /* 완성된 딸기 빙수 */
  const bingsu = () => { const g = s('g'); g.append(M.art.shadow(0, 4, 34), s('path', { d: 'M-30,-26 Q-26,-54 -8,-58 Q4,-72 14,-56 Q30,-50 30,-26 Z', fill: M.d3.ball('#eef8ff') }), s('path', { d: 'M-20,-44 Q-8,-62 4,-62 Q20,-58 23,-42 Q16,-34 10,-42 Q4,-28 -2,-40 Q-10,-32 -20,-44 Z', fill: M.d3.face('#ff5f86') }), s('path', { d: 'M4,-60 q-11,-3 -8,-13 q8,-7 16,0 q3,10 -8,13 Z', fill: M.d3.ball('#e8384f') }), s('path', { d: 'M4,-76 l-7,2 4,3 3,-1 3,1 4,-3 Z', fill: '#3f9a52' }), s('path', { d: 'M-34,-28 H34 Q32,-4 12,-2 H-12 Q-32,-4 -34,-28 Z', fill: M.d3.face('#7cc3ef') }), s('path', { d: 'M-34,-28 H34', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round' }), s('rect', { x: -12, y: -4, width: 24, height: 7, rx: 3, fill: '#4a97cc' })); return g; };
  const how = (o) => (o.k === 'cyl' ? 'π × ' + o.r + '² × ' + o.t : o.k === 'cone' ? fr(1, 3) + ' × π × ' + o.r + '² × ' + o.t : o.k === 'hemi' ? fr(1, 2) + ' × ' + fr(4, 3) + ' × π × ' + o.r + '³' : fr(4, 3) + ' × π × ' + o.r + '³') + ' = ' + o.v + 'π';
  M.reg('g1u7a12', { unit: 'g1u7', sec: 4, order: 50, page: 234, kind: 'game', title: '딸기 시럽 공장: 국자로 눈금에 딱 맞춰라',
    scene: { icon: '◒', tag: '빙수 가게 주방', html: '시럽 통을 주문한 양만큼만 채워야 해요. 국자는 <b>원기둥, 원뿔, 반구나 구</b> 모양 세 가지예요. 국자에 가득 담아 부을 수만 있고, 부을 수 있는 횟수도 정해져 있어요. 부피를 계산해서 어떤 국자를 몇 번 쓸지 먼저 정해요.', q: '모양이 다른 세 국자의 부피를 비교하려면 무엇을 알아야 할까?' },
    concept: '<ul><li>(기둥의 부피) = (밑넓이) × (높이)</li><li>(뿔의 부피) = ' + fr(1, 3) + ' × (밑넓이) × (높이)</li><li>반지름의 길이가 r인 구의 부피는 ' + fr(4, 3) + 'πr³이고, 반구의 부피는 그 절반이에요.</li></ul>',
    notes: { ask: ['붓기 전에 세 국자의 부피를 어떤 순서로 구했나요?', '밑면의 반지름의 길이와 높이가 각각 같은 원기둥과 원뿔의 부피는 어떤 관계인가요?', '반구 두 번과 구 한 번은 같은 양인가요?'], err: ['원뿔의 부피를 구할 때 3으로 나누는 것을 빠뜨림', '구의 부피에서 반지름의 길이를 세 번이 아니라 두 번만 곱함'], min: 15 },
    mount(el) {
      const R = []; let raf = 0;
      const stop = shell(el, 5, (i, S) => {
        cancelAnimationFrame(raf); if (i === 0) { R.length = 0; R.push(...M.x1.syrup.make()); }
        const r = R[i]; let hist = [], shown = 0, hint = false; const svg = M.svg(540, 400), A0 = M.art; M.d3.ensure();
        const wall = s('g'), body = s('g', { transform: 'translate(116,0)' }), who = s('g', { transform: 'translate(58,378)' }), man = A0.PEOPLE.haneul({ h: 128, pose: 'stand', look: .7 }), prize = s('g', { transform: 'translate(478,376)' }); who.append(man);
        wall.append(s('rect', { x: 0, y: 0, width: 540, height: 400, fill: M.d3.face('#dff1fc') }), s('path', { d: 'M0,40 H540 M0,80 H540 M0,120 H540 M0,160 H540 M0,200 H540 M0,240 H540 M0,280 H540 M60,0 V320 M120,0 V320 M180,0 V320 M240,0 V320 M300,0 V320 M360,0 V320 M420,0 V320 M480,0 V320', stroke: '#fff', 'stroke-width': 2, opacity: .55 }), s('rect', { x: 0, y: 318, width: 540, height: 82, fill: A0.mat.wood('#d3a06a') }), s('rect', { x: 0, y: 318, width: 540, height: 82, fill: 'url(#ja-vig)' }), s('rect', { x: 0, y: 314, width: 540, height: 6, fill: '#f0cfa0' }));
        svg.append(wall, who, body, prize);
        const X = 90, Wd = 200, bot = 350, top = 60, full = r.T * 1.28, Y = (v) => bot - (bot - top) * v / full;
        body.append(A0.shadow(190, 368, 116), s('path', { d: 'M' + X + ',' + top + ' V' + bot + ' a100,20 0 0 0 200,0 V' + top + ' a100,20 0 0 1 -200,0 Z', fill: '#f2fbff', 'fill-opacity': .72 }), s('ellipse', { cx: 190, cy: top, rx: 100, ry: 20, fill: '#dff0fa', 'fill-opacity': .8 }));
        const liq = s('path', { fill: M.d3.cyl('#ff5f86') }), sf = s('ellipse', { cx: 190, rx: 98, ry: 19, fill: '#ff9db5', stroke: '#e0587f', 'stroke-width': 1.5 }), jet = s('g', { style: { display: 'none' } }), jl = s('path', { fill: 'none', stroke: '#f2537c', 'stroke-width': 11, 'stroke-linecap': 'round' }), jh = s('path', { fill: 'none', stroke: '#ffc2d2', 'stroke-width': 3, 'stroke-linecap': 'round' }), spoon = s('g'); jet.append(jl, jh, spoon); body.append(liq, sf, jet);
        const ty = Y(r.T); body.append(s('path', { d: 'M' + X + ',' + top + ' V' + bot + ' a100,20 0 0 0 200,0 V' + top, fill: A0.mat.glass('#bfe3f7'), 'fill-opacity': .45, stroke: '#8fb9d6', 'stroke-width': 2.5 }), s('path', { d: 'M92,' + ty + ' a98,19 0 0 0 196,0', fill: 'none', stroke: '#fff', 'stroke-width': 7, opacity: .8 }), s('path', { d: 'M92,' + ty + ' a98,19 0 0 0 196,0', fill: 'none', stroke: INK, 'stroke-width': 4, 'stroke-dasharray': '9 6' }), s('line', { x1: 290, y1: ty, x2: 312, y2: ty, stroke: INK, 'stroke-width': 4 }), s('text', { x: 318, y: ty + 8, class: 'x1-t', 'font-size': 24, text: r.T + 'π cm³' }), s('ellipse', { cx: 190, cy: top, rx: 100, ry: 20, fill: 'none', stroke: '#8fb9d6', 'stroke-width': 3 }), s('path', { d: 'M92,' + (top + 5) + ' a98,18 0 0 0 150,11', fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: .9 }), s('rect', { x: 108, y: top + 34, width: 13, height: 232, rx: 6.5, fill: '#fff', opacity: .5 }), s('rect', { x: 126, y: top + 40, width: 5, height: 160, rx: 2.5, fill: '#fff', opacity: .4 }));
        /* 국자가 기울어 시럽 줄기가 떨어진다 */
        const stream = (k, v, o) => { jet.style.display = k > 0 && k < 1 ? '' : 'none'; if (k <= 0 || k >= 1) return; const yy = Y(Math.min(v, full * .985)), a = Math.min(1, k * 5), b = Math.max(0, (k - .75) * 4), d = 'M196,' + (34 + (yy - 34) * b) + ' V' + (34 + (yy - 34) * a); jl.setAttribute('d', d); jh.setAttribute('d', d.replace('M196', 'M194')); spoon.setAttribute('transform', 'translate(232,' + (4 - 26 * b) + ') rotate(' + (-58 * Math.min(1, k * 4)) + ') scale(.5) translate(-66,-84)'); if (spoon.o !== o) { spoon.o = o; M.clear(spoon).append(ladleG(o).g); } };
        svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', '시럽 통. 주문한 양은 ' + r.T + '파이 세제곱센티미터');
        const lev = (v) => { const y = Y(Math.min(v, full * .985)); liq.setAttribute('d', v > .2 ? 'M92,' + y + ' V' + bot + ' a98,19 0 0 0 196,0 V' + y + ' Z' : ''); sf.setAttribute('cy', y); sf.style.display = v > .2 ? '' : 'none'; };
        const to = (v, o) => { cancelAnimationFrame(raf); stream(0); const a = shown; let t0 = 0; shown = v; if (still()) { lev(v); return; } const f = (t) => { t0 = t0 || t; const k = Math.min(1, (t - t0) / (o ? 800 : 500)); const now = a + (v - a) * (1 - Math.pow(1 - k, 3)); lev(now); if (o) stream(k, now, o); if (k < 1 && S.alive) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
        const sum = () => hist.reduce((a, j) => a + r.L[j].v, 0), cnt = h('div', { class: 'x1-fb' }), cap = r.L.map(() => h('em')), show = () => { cnt.innerHTML = '부은 횟수 <b>' + hist.length + ' / ' + r.k + '번</b>' + (hist.length ? ' · ' + hist.map((j) => NAME[r.L[j].k]).join(', ') : ''); lb.forEach((b) => (b.disabled = S.done)); back.disabled = S.done || !hist.length; };
        const calc = () => r.L.map((o) => NAME[o.k] + ' ' + how(o)).join('<br>');
        const pour = (j) => {
          if (S.done || hist.length >= r.k) return; hist.push(j); const v = sum(); to(v, r.L[j]); man.pose(v > r.T ? 'think' : 'point'); man.face(v > r.T ? 'wow' : 'smile');
          if (v === r.T) setTimeout(() => { if (!svg.isConnected) return; man.pose('cheer'); man.face('happy'); const b = bingsu(); prize.append(b); A0.drop(b, { h: 120 }); A0.win(svg, 306, 200); }, still() ? 0 : 820);
          if (v === r.T) S.win('눈금에 딱 맞았어요. ' + hist.map((x) => r.L[x].v + 'π').join(' + ') + ' = ' + r.T + 'π (cm³)<br>' + calc(), '딱 맞았어요!');
          else if (v > r.T) S.miss('주문한 양을 넘었어요. 한 번 되돌리거나 비우고 다시 계획해 봐요.', '넘쳤어요');
          else if (hist.length === r.k) S.miss('횟수를 다 썼는데 모자라요. 국자를 바꿔서 다시 계획해 봐요.', '모자라요');
          else S.say('아직 눈금 아래예요. 남은 양을 계산해 봐요.');
          show();
        };
        const lb = r.L.map((o, j) => h('button', { class: 'x1-lad', 'aria-label': NAME[o.k] + ' 국자로 붓기. 반지름의 길이 ' + o.r + '센티미터' + (o.t ? ', 높이 ' + o.t + '센티미터' : ''), onclick: () => pour(j) }, drawLadle(o), h('span', null, NAME[o.k]), h('small', { html: '<span style="white-space:nowrap">반지름 ' + o.r + (o.t ? ',</span> <span style="white-space:nowrap">높이 ' + o.t : '') + '</span>' }), cap[j]));
        const back = M.btn('한 번 되돌리기', () => { if (S.done || !hist.length) return; hist.pop(); to(sum()); S.say('국자 하나만큼 되돌렸어요.'); show(); }), empty = M.btn('통 비우기', () => { if (S.done) return; hist = []; to(0); man.pose('stand'); man.face('smile'); S.say('통을 비웠어요. 부피를 먼저 계산하고 부어 봐요.'); show(); }), hb = M.btn('부피 보기', () => { hint = !hint; cap.forEach((c, j) => (c.textContent = hint ? r.L[j].v + 'π cm³' : '')); hb.textContent = hint ? '부피 가리기' : '부피 보기'; });
        S.q.innerHTML = '국자를 <b>꼭 ' + r.k + '번</b> 부어서 시럽을 <b style="white-space:nowrap">' + r.T + 'π cm³</b>에 딱 맞춰요.'; S.say('국자마다 부피를 먼저 구해 봐요. 국자를 누르면 가득 담아 부어요.');
        S.body.append(h('div', { class: 'x1-two' }, h('div', { class: 'x1-fig' }, svg), h('div', { class: 'x1-side' }, h('div', { class: 'x1-lads' }, lb), cnt, h('div', { class: 'x1-row' }, back, empty, hb)))); lev(0); show();
      }, '기둥은 <b>(밑넓이) × (높이)</b>, 뿔은 그 ' + fr(1, 3) + ', 구는 ' + fr(4, 3) + 'πr³으로 구해요.');
      return () => { cancelAnimationFrame(raf); stop(); };
    } });
})();
