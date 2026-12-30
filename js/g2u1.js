/* 2학년 Ⅰ. 유리수와 순환소수 */
(function () {
  const { h, s, fr } = M;
  const U = 'g2u1', D3 = M.d3, A3 = M.art, later = (ms, el, fn) => setTimeout(() => { if (el.isConnected) fn(); }, A3.quiet() ? 0 : ms);
  const INK = '#112135', SUB = '#486176', BLUE = '#2f6fd6', ORG = '#e0762f', GRN = '#12905c', RED = '#cf3f34', VIO = '#7a4ff0', GOLD = '#d9a441';

  M.addCss('g2u1', `
    .g1-dot { position: relative; display: inline-block; line-height: 1; }
    .g1-dot::before { content: ""; position: absolute; left: 50%; top: -.18em; width: .17em; height: .17em; margin-left: -.085em; border-radius: 50%; background: currentColor; }
    .g1-n { white-space: nowrap; font-variant-numeric: tabular-nums; }
    .g1-res { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 18px; font-size: 1.35rem; font-weight: 800; line-height: 1.6; box-shadow: 0 5px 14px rgba(29, 93, 145, .1); }
    .g1-res small { display: block; font-size: 1.05rem; font-weight: 600; color: #384e6c; }
    .g1-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .g1-bin { border-radius: 14px; padding: 10px 14px; background: #fff; border: 2px solid var(--c); min-height: 84px; }
    .g1-bin > b { color: var(--c); font-size: 1.05rem; }
    .g1-bin > div { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 6px; font-size: 1.15rem; font-weight: 700; }
    @keyframes g1pop { from { opacity: 0; transform: translateY(-16px) scale(.6); } to { opacity: 1; transform: none; } }
    .g1-pop { animation: g1pop .42s cubic-bezier(.3, 1.4, .5, 1) both; transform-box: fill-box; transform-origin: center; }
    .g1-row { cursor: pointer; }
    .g1-jury { margin: 10px 0 12px; border-radius: 20px; overflow: hidden; box-shadow: 0 6px 16px rgba(29, 93, 145, .16); } .g1-jury svg { display: block; }
    .g1-mc i.bk::before { content: ""; position: absolute; inset: 7px; border-radius: 11px; border: 2px solid rgba(255, 255, 255, .55); background: repeating-linear-gradient(45deg, rgba(255, 255, 255, .1) 0 6px, transparent 6px 14px); }
    .g1-mc { transition: transform .22s cubic-bezier(.3, 1.5, .5, 1); } .g1-mc:not(.up):hover { transform: translateY(-3px); }
    @keyframes g1won { 0% { scale: 1; } 40% { scale: 1.1; filter: brightness(1.12); } 100% { scale: 1; } } .g1-mc.t0, .g1-mc.t1 { animation: g1won .6s ease-out .3s 1; }
    @keyframes g1big { 0%, 100% { scale: 1; } 45% { scale: 1.06; } } .g1-vs .g1-card.won { animation: g1big .6s ease-out; border-color: #f2c14e; box-shadow: 0 7px 0 #e8b23a, 0 18px 32px rgba(29, 93, 145, .22); }
    body.lite .g1-mc, body.lite .g1-vs .g1-card.won { animation: none !important; } @media (prefers-reduced-motion: reduce) { .g1-mc, .g1-vs .g1-card.won { animation: none !important; } }
    .g1-cube { display: inline-grid; place-items: center; min-width: 46px; height: 46px; padding: 0 8px; border-radius: 9px; color: #fff; font-weight: 900; font-size: 1.35rem; box-shadow: 0 5px 0 rgba(5, 25, 52, .35), 0 9px 14px rgba(5, 25, 52, .2), inset 0 2px 0 rgba(255, 255, 255, .45); margin: 0 3px 6px; }
    .g1-cube.c2 { background: linear-gradient(#6ea2f3, #2a62cc); } .g1-cube.c5 { background: linear-gradient(#f6a266, #d3641f); } .g1-cube.cx { background: linear-gradient(#a98af5, #6a3fdc); }
    .g1-cube.off { opacity: .32; text-decoration: line-through; box-shadow: none; }
    .g1-card { position: relative; background: linear-gradient(160deg, #fefefd, #d8efff); border: 1px solid #b6d6ed; border-radius: 22px; padding: 20px 26px; text-align: center; box-shadow: 0 7px 0 #a5cfec, 0 18px 32px rgba(29, 93, 145, .2); }
    .g1-card .ctx { font-size: 1.25rem; font-weight: 700; color: #384e6c; }
    .g1-card .num { font-size: 3.4rem; font-weight: 900; line-height: 1.15; margin: 8px 0 4px; }
    .g1-stamp { position: absolute; right: 26px; top: 26px; border: 5px solid var(--c); color: var(--c); border-radius: 12px; padding: 5px 14px; font-weight: 900; font-size: 1.5rem; transform: rotate(9deg); background: rgba(255, 255, 255, .7); animation: g1st .3s both; }
    @keyframes g1st { from { opacity: 0; transform: rotate(9deg) scale(2); } to { opacity: 1; transform: rotate(9deg); } }
    .g1-judge { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin: 16px 0 6px; }
    .g1-judge button { flex: 1 1 230px; max-width: 360px; border: 3px solid var(--c); background: #fff; color: var(--c); border-radius: 18px; padding: 14px 12px; font-size: 1.35rem; font-weight: 900; cursor: pointer; box-shadow: 0 5px 0 var(--c); }
    .g1-judge button:active { transform: translateY(4px); box-shadow: 0 1px 0 var(--c); }
    .g1-judge button.on { background: var(--c); color: #fff; } .g1-judge button.dim { opacity: .4; }
    .g1-judge button small { display: block; font-size: .95rem; font-weight: 700; }
    .g1-why { display: grid; gap: 10px; margin-top: 8px; }
    .g1-why button { text-align: left; background: #fff; border: 2px solid var(--line); border-radius: 14px; padding: 12px 18px; font-size: 1.2rem; font-weight: 700; color: var(--ink, #112135); cursor: pointer; }
    .g1-why button.ok { background: #dcf3e6; border-color: #12905c; } .g1-why button.no { background: #fde2dc; border-color: #cf3f34; }
    .g1-stat { display: flex; gap: 18px; flex-wrap: wrap; justify-content: center; font-size: 1.1rem; margin-bottom: 10px; }
    .g1-mem { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; max-width: 820px; margin: 0 auto; }
    .g1-mc { position: relative; height: 104px; border: 0; padding: 0; background: none; perspective: 700px; cursor: pointer; }
    .g1-mc i { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 16px; font-style: normal; font-weight: 900; backface-visibility: hidden; -webkit-backface-visibility: hidden; transition: transform .45s; }
    .g1-mc i.bk { background: radial-gradient(circle at 34% 24%, #d8effe, #56affb 60%, #1b7dc5); color: #11335d; font-size: 1.8rem; box-shadow: 0 5px 0 #0f5c94, 0 12px 18px rgba(26, 61, 107, .28), inset 0 2px 0 rgba(255, 255, 255, .6); }
    .g1-mc i.ft { background: linear-gradient(#fff, #e3f2fe); color: #112135; font-size: 1.75rem; border: 2px solid #b6d6ed; box-shadow: 0 5px 0 #a5cfec, 0 12px 18px rgba(26, 61, 107, .18); transform: rotateY(180deg); }
    .g1-mc.up i.bk { transform: rotateY(180deg); } .g1-mc.up i.ft { transform: rotateY(360deg); }
    .g1-mc.t0 i.ft { background: linear-gradient(#e6f0ff, #c8ddff); border-color: #2f6fd6; box-shadow: 0 5px 0 #2f6fd6; }
    .g1-mc.t1 i.ft { background: linear-gradient(#fff4ea, #ffd9b8); border-color: #e0762f; box-shadow: 0 5px 0 #e0762f; }
    .g1-mc.sel i.ft { border-color: #7a4ff0; background: linear-gradient(#fff, #e9dfff); }
    .g1-team { padding: 6px 18px; border-radius: 999px; font-weight: 800; border: 2px solid var(--c); color: var(--c); background: #fff; }
    .g1-team.on { background: var(--c); color: #fff; box-shadow: 0 4px 12px rgba(0, 0, 0, .2); }
    .g1-vs { display: grid; grid-template-columns: 1fr auto 1fr; gap: 14px; align-items: center; }
    .g1-vs .g1-card .num { font-size: 2.7rem; }
    .g1-sg { width: 86px; height: 86px; border-radius: 50%; display: grid; place-items: center; font-size: 2.6rem; font-weight: 900; color: #11335d; background: radial-gradient(circle at 34% 28%, #fbfdff, #badef8 55%, #408ac9); box-shadow: 0 6px 14px rgba(5, 38, 78, .35), inset 0 -4px 7px rgba(26, 61, 107, .3); }
    .g1-dig { overflow-x: auto; }
    .g1-dig table { border-collapse: separate; border-spacing: 4px; margin: 0 auto; font-size: 1.35rem; font-weight: 800; }
    .g1-dig td { min-width: 34px; height: 40px; text-align: center; background: #fff; border-radius: 8px; border: 1px solid var(--line); }
    .g1-dig td.p { min-width: 10px; background: none; border: 0; } .g1-dig td.hot { background: #ffdf94; border-color: #d99a2a; } .g1-dig td.lab { background: none; border: 0; padding-right: 10px; }
    .g1-sub { font-variant-numeric: tabular-nums; border-collapse: collapse; font-size: 1.3rem; font-weight: 800; }
    .g1-sub td { padding: 2px 6px; text-align: right; } .g1-sub td.l { text-align: left; } .g1-sub tr.ln td { border-top: 3px solid #112135; }
    .g1-cut { color: #12905c; text-decoration: line-through; }
    @media (max-width: 640px) {
      .g1-rw > .col { flex: 1 1 100%; max-width: none !important; }
      .g1-two { grid-template-columns: 1fr; } .g1-mem { gap: 8px; } .g1-mc { height: 76px; } .g1-mc i { font-size: 1.05rem !important; }
      .g1-vs { gap: 6px; } .g1-vs .g1-card { padding: 12px 6px; } .g1-vs .g1-card .num { font-size: 1.6rem; } .g1-sg { width: 48px; height: 48px; font-size: 1.5rem; }
      .g1-card .num { font-size: 2.5rem; } .g1-stamp { right: 8px; top: 8px; font-size: 1rem; border-width: 3px; padding: 2px 8px; }
      .g1-sub, .g1-res { font-size: 1.05rem; } .g1-dig table { font-size: 1.05rem; } .g1-dig table { border-spacing: 2px; } .g1-dig td { min-width: 21px; height: 32px; padding: 0; }
    }
  `);

  /* ---------- 공통 계산과 표기 ---------- */
  /* 읽는 소리에 맞는 조사 (자연수의 마지막 자리) */
  const J = (n, a, b) => { const e = String(n).slice(-1); if (a === '으로') return '036'.includes(e) ? '으로' : '로'; return '013678'.includes(e) ? a : b; };
  /* n/d를 나눗셈으로 펼친다: 정수 부분, 순환하지 않는 부분, 순환마디 */
  function expand(n, d) {
    const int = Math.floor(n / d), seen = new Map(), dg = []; let r = n % d;
    while (r && !seen.has(r)) { seen.set(r, dg.length); r *= 10; dg.push(Math.floor(r / d)); r %= d; }
    if (!r) return { int, non: dg.join(''), rep: '' };
    const k = seen.get(r); return { int, non: dg.slice(0, k).join(''), rep: dg.slice(k).join('') };
  }
  const dotSpan = (c) => `<span class="g1-dot">${c}</span>`;
  /* 순환마디 양 끝에 점을 찍어 나타낸 소수 */
  function recur(int, non, rep) {
    let t = int + (non || rep ? '.' : '') + non;
    if (rep) t += rep.length === 1 ? dotSpan(rep) : dotSpan(rep[0]) + rep.slice(1, -1) + dotSpan(rep.slice(-1));
    return `<span class="g1-n">${t}</span>`;
  }
  const decOf = (n, d) => { const e = expand(n, d); return recur(e.int, e.non, e.rep); };
  const longDec = (int, non, rep, k) => { let t = non; while (t.length < k) t += rep; return int + '.' + t + '…'; };
  const factor = (n) => { const o = []; for (let p = 2; n > 1; p++) while (n % p === 0) { o.push(p); n /= p; } return o; };
  const facHTML = (list) => { const c = {}; list.forEach((p) => (c[p] = (c[p] || 0) + 1)); return Object.keys(c).map((p) => p + (c[p] > 1 ? `<sup>${c[p]}</sup>` : '')).join(' × ') || '1'; };
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 20, 'font-weight': o.w || 800, fill: o.c || INK, text: t }); if (o.cls) e.setAttribute('class', o.cls); if (o.halo) { e.setAttribute('stroke', '#fff'); e.setAttribute('stroke-width', 6); e.setAttribute('stroke-linejoin', 'round'); e.setAttribute('paint-order', 'stroke'); } g.append(e); return e; };

  /* =========================================================
     1. 나눗셈 기계
     ========================================================= */
  M.reg('g2u1a1', {
    unit: U, sec: 0, order: 1, page: 12, kind: 'op', title: '나눗셈 기계: 끝나는 소수, 되풀이되는 소수',
    scene: {
      icon: '÷', tag: '방앗간 나눔 기계',
      html: '방앗간에 떡을 똑같이 나누는 기계가 있어요. 떡이 모자라면 한 덩이를 <b>10조각</b>으로 잘라 다시 접시에 나눠 담고, 그때마다 소수점 아래 숫자를 <b>한 자리씩</b> 찍어 줘요. 남은 조각 수는 아래 선반에 차례로 놓여요.',
      q: '기계는 언제 멈추고, 언제 영원히 멈추지 않을까?',
    },
    concept: `<ul><li><b>유한소수</b>: 소수점 아래에 0이 아닌 숫자가 유한 번 나타나는 소수. 예) ${fr(3, 8)} = 0.375</li>
      <li><b>무한소수</b>: 소수점 아래에 0이 아닌 숫자가 무한 번 나타나는 소수</li>
      <li><b>순환소수</b>: 소수점 아래의 어떤 자리에서부터 일정한 숫자의 배열이 끝없이 되풀이되는 무한소수. 되풀이되는 가장 짧은 부분이 <b>순환마디</b>예요.</li>
      <li>순환소수는 첫 번째 순환마디의 양 끝의 숫자 위에 점을 찍어 나타내요. 예) 0.363636… = ${recur(0, '', '36')}, 0.8333… = ${recur(0, '8', '3')}</li>
      <li>7로 나눈 나머지는 0부터 6까지뿐이에요. 나머지가 0이 되지 않으면 언젠가 <b>나왔던 나머지가 또 나오고</b>, 그때부터 같은 계산이 되풀이돼요.</li></ul>`,
    notes: { ask: ['기계가 멈춘 분수와 멈추지 않은 분수의 분모를 견주어 보면 무엇이 다른가요?', `${fr(1, 7)}의 순환마디는 왜 숫자 6개를 넘을 수 없을까요?`, '선반에 같은 수가 두 번 놓이면 왜 그 뒤가 똑같아질까요?'], err: ['순환마디 0.8333…을 83으로 읽어 되풀이되지 않는 8까지 넣음', '계산기 화면이 끝나면 소수도 끝난다고 생각함'], min: 12 },
    mount(el) {
      let n = 3, d = 8, rems, digs, done, j, guess = null, timer = 0, last = -1;
      const tried = new Map();
      const W = 980, H = 476, svg = M.svg(W, H);
      const bg = s('g'), lay = s('g'); svg.append(bg, lay);
      const who = A3.PEOPLE.seoa({ h: 190, shadow: false, look: -.7 }); who.setAttribute('transform', 'translate(884,506)');
      bg.append(A3.scene('room', { w: W, h: H, ground: 446, window: false, wall: '#dcedf8' }), who);
      /* 기계 몸통 */
      bg.append(D3.shadow(490, 124, 460, 9, .3), s('path', { d: 'M24,24 L40,10 H956 L940,24 Z', fill: '#e8eef2' }), s('path', { d: 'M940,24 L956,10 V104 L940,120 Z', fill: '#5c6b78' }),
        s('rect', { x: 24, y: 24, width: 916, height: 96, rx: 6, fill: A3.mat.metal('#a9bac7') }), s('rect', { x: 41, y: 31, width: 882, height: 80, rx: 12, fill: '#6d808f' }), s('rect', { x: 44, y: 34, width: 876, height: 74, rx: 10, fill: '#182430' }), s('rect', { x: 46, y: 36, width: 872, height: 26, rx: 9, fill: '#ffffff', opacity: .07 }));
      [[33, 33], [931, 33], [33, 111], [931, 111]].forEach(([x, y]) => bg.append(s('circle', { cx: x, cy: y, r: 5, fill: D3.ball('#c9d3da') })));
      /* 선반 */
      bg.append(s('path', { d: 'M8,432 L30,416 H966 L972,432 Z', fill: A3.mat.wood('#e6bf8a') }), s('rect', { x: 8, y: 432, width: 964, height: 44, rx: 3, fill: A3.mat.wood('#bf8647') }), s('rect', { x: 8, y: 432, width: 964, height: 44, rx: 3, fill: 'url(#ja-vig)' }), s('path', { d: 'M9,432.8 H971', stroke: '#fff', 'stroke-width': 1.8, opacity: .6 }));
      const res = h('div', { class: 'g1-res' });
      const bins = h('div', { class: 'g1-two' });
      const slN = M.slider({ label: '떡 (분자)', min: 1, max: 12, value: n, fmt: (v) => v + '덩이', onInput: (v) => { n = Math.min(v, d - 1); if (n !== v) slN.set(n); reset(); } });
      const slD = M.slider({ label: '사람 (분모)', min: 2, max: 13, value: d, fmt: (v) => v + '명', onInput: (v) => { d = v; if (n >= d) { n = d - 1; slN.set(n); } reset(); } });
      const stepB = M.btn('한 자리 더 ▶', () => { stop(); step(); }, 'primary'), autoB = M.btn('자동으로', () => { if (timer) stop(); else { step(); if (!done) { timer = setInterval(step, 1150); autoB.textContent = '잠깐 멈춤'; } } });
      const gs = h('div', { class: 'seg' });
      const drawG = () => { M.clear(gs); [['fin', '언젠가 멈춘다'], ['rep', '끝없이 되풀이된다']].forEach(([k, t]) => gs.append(h('button', { class: 'segb' + (guess === k ? ' on' : ''), onclick: () => { if (digs.length) { M.cheer('처음부터 다시 할 때 예상해요', 'info'); return; } guess = k; drawG(); } }, t))); };
      function stop() { clearInterval(timer); timer = 0; autoB.textContent = '자동으로'; }
      function reset() { stop(); rems = [n]; digs = []; done = null; j = -1; guess = null; last = -1; who.pose('stand').face('smile').look(-.7); drawG(); draw(); }
      function step() {
        if (done) { stop(); return; }
        const r = rems[rems.length - 1] * 10; digs.push(Math.floor(r / d)); const nr = r % d;
        j = rems.indexOf(nr); rems.push(nr);
        if (nr === 0) done = 'fin'; else if (j >= 0) done = 'rep';
        if (done) { stop(); tried.set(n + '/' + d, [n, d, done]); if (guess) M.cheer(guess === done ? '예상이 맞았어요!' : '예상과 달라요', guess === done ? 'good' : 'bad'); }
        draw();
        if (done) { const fin = done === 'fin', bx = 128 + (rems.length - 1) * 104; later(620, svg, () => { if (!done) return; who.pose(fin ? 'cheer' : 'think').face(fin ? 'happy' : 'wow'); if (fin) A3.win(svg, bx, 400, { r: 70, c: '#37c98b' }); else A3.burst(svg, 128 + j * 104, 400, { kind: 'spark', n: 9, spread: 58 }); }); }
      }
      function draw() {
        M.clear(lay);
        /* 숫자판 */
        const cw = 60, x0 = 84, cell = (i, t, c, pop) => { const g = s('g', pop ? { class: 'g1-pop', style: 'animation-delay:.75s' } : null); T(g, x0 + i * cw, 88, t, { sz: 46, c, w: 800 }); lay.append(g); return g; };
        cell(0, '0', '#ffe9b0'); T(lay, x0 + 34, 88, '.', { sz: 46, c: '#ffe9b0' });
        digs.forEach((v, i) => { const inRep = done === 'rep' && i >= j; const g = cell(i + 1, v, inRep ? '#7ff0b4' : '#ffe9b0', i === digs.length - 1 && last < digs.length); if (done === 'rep' && (i === j || i === digs.length - 1)) g.append(s('circle', { cx: x0 + (i + 1) * cw, cy: 47, r: 4.5, fill: '#7ff0b4', 'data-d3': 1 })); });
        if (done === 'rep') { const rp = digs.slice(j); for (let i = digs.length; i < 12; i++) T(lay, x0 + (i + 1) * cw, 88, rp[(i - digs.length) % rp.length], { sz: 40, c: '#5f8f7c', w: 700 }); T(lay, x0 + 13 * cw + 4, 86, '…', { sz: 40, c: '#5f8f7c' }); }
        /* 접시 */
        const y = 214;
        if (!digs.length) {
          T(lay, 490, 160, `떡 ${n}덩이를 ${d}명에게 똑같이 나눠요. 한 덩이씩 주기에는 모자라요.`, { sz: 23 });
          for (let i = 0; i < n; i++) { const x = 490 + (i - (n - 1) / 2) * 66; lay.append(D3.shadow(x, 268, 26, 6), s('circle', { cx: x, cy: 240, r: 27, fill: D3.ball('#f2d9a4') }), s('ellipse', { cx: x - 8, cy: 229, rx: 8, ry: 5, fill: '#fff', opacity: .6 })); }
        } else {
          const pr = rems[rems.length - 2], q = digs[digs.length - 1], nr = rems[rems.length - 1];
          T(lay, 490, 156, (digs.length === 1 ? `떡 ${pr}덩이를 10조각씩 자르면 ${pr * 10}조각` : `남은 ${pr}조각을 또 10조각씩 자르면 ${pr * 10}조각`) + (q ? `, ${d}명에게 ${q}조각씩 주고 ${nr ? nr + '조각이 남아요.' : '하나도 남지 않아요.'}` : `, ${d}명에게는 모자라서 0을 찍어요.`), { sz: 23 });
          const tw = 94, tot = q + (nr ? 1 : 0), sx = 490 - (tot * tw) / 2;
          const plate = (k, cnt, col, lab) => { const cx = sx + k * tw + tw / 2, g = s('g', { class: 'g1-pop', style: `animation-delay:${Math.min(k * .06, .6)}s` }); g.append(D3.shadow(cx, y + 62, 40, 7), s('rect', { x: cx - 42, y: y - 36, width: 84, height: 94, rx: 16, fill: D3.face(col), filter: 'url(#jm-sh)' }), s('rect', { x: cx - 37, y: y - 31, width: 74, height: 84, rx: 12, fill: '#ffffff', opacity: .55 }));
            const rows = Math.ceil(cnt / 4); for (let b = 0; b < cnt; b++) { const rr = Math.floor(b / 4), inR = Math.min(4, cnt - rr * 4); g.append(s('circle', { cx: cx + ((b % 4) - (inR - 1) / 2) * 17, cy: y + 11 + (rr - (rows - 1) / 2) * 17, r: 7.6, fill: D3.ball(col === '#e59a86' ? '#e2604a' : '#e9b85a') })); }
            T(g, cx, y + 84, lab, { sz: 17, c: col === '#e59a86' ? RED : SUB }); lay.append(g); };
          for (let k = 0; k < q; k++) plate(k, d, '#b9cfe0', `${k + 1}조각째`);
          if (nr) plate(q, nr, '#e59a86', `나머지 ${nr}`);
        }
        /* 선반 위 나머지 공 */
        const bx = (i) => 128 + i * 104;
        T(lay, 28, 338, '남은 수', { sz: 19, c: SUB, a: 'start' });
        rems.forEach((v, i) => {
          const hot = done === 'rep' && (i === j || i === rems.length - 1), zero = v === 0;
          const g = s('g', i === rems.length - 1 && i ? { class: 'g1-pop', style: 'animation-delay:.6s' } : null);
          g.append(D3.shadow(bx(i), 427, 24, 5, .3), s('circle', { cx: bx(i), cy: 400, r: 27, fill: D3.ball(zero ? '#8fc9a4' : hot ? '#ef6a55' : '#f0c874') }), s('ellipse', { cx: bx(i) - 9, cy: 388, rx: 8, ry: 5, fill: '#fff', opacity: .55 }));
          T(g, bx(i), 409, v, { sz: 26, c: hot ? '#fff' : INK }); lay.append(g);
          if (i) T(lay, bx(i) - 52, 408, '→', { sz: 24, c: SUB });
        });
        if (done === 'rep') { const a = bx(j), b = bx(rems.length - 1), m = (a + b) / 2, hh = 364; lay.append(s('path', { d: `M${b},370 C${b},${hh - 22} ${a},${hh - 22} ${a},366`, fill: 'none', stroke: RED, 'stroke-width': 4, 'stroke-dasharray': '9 6' }), s('path', { d: `M${a - 8},358 L${a},371 L${a + 8},358 Z`, fill: RED })); T(lay, Math.max(m, 200), 332, `${rems[j]}${J(rems[j], '이', '가')} 또 나왔다! 여기부터 똑같이 되풀이`, { sz: 20, c: RED }); }
        if (done === 'fin') T(lay, bx(rems.length - 1) + 44, 408, '나머지가 0, 기계가 멈췄어요', { sz: 21, c: GRN, a: 'start' });
        last = digs.length;
        const so = digs.join('');
        res.innerHTML = !done ? `${fr(n, d)} = ${n} ÷ ${d} = <span class="g1-n">0.${so}${digs.length ? '…' : ''}</span><small>${digs.length ? '아직 남은 조각이 있어요. 다음 자리는 어떤 숫자일까요?' : '먼저 멈출지, 되풀이될지 예상하고 시작해요.'}</small>`
          : done === 'fin' ? `${fr(n, d)} = 0.${so} <span class="tag g">유한소수</span><small>나머지가 0이 되어 소수점 아래 ${digs.length}자리에서 끝났어요.</small>`
            : `${fr(n, d)} = <span class="g1-n">0.${digs.slice(0, j).join('')}${digs.slice(j).join('').repeat(3).slice(0, Math.max(6, digs.length - j))}…</span> = ${recur(0, digs.slice(0, j).join(''), digs.slice(j).join(''))} <span class="tag r">순환소수</span><small>순환마디는 ${digs.slice(j).join('')}, 순환마디의 양 끝의 숫자 위에 점을 찍어요${digs.length - j === 1 ? ' (숫자가 하나면 점도 하나)' : ''}.</small>`;
        stepB.disabled = !!done; autoB.disabled = !!done;
        const ls = (k) => [...tried.values()].filter((x) => x[2] === k).map(([a, b]) => h('span', { html: fr(a, b) }));
        M.clear(bins).append(h('div', { class: 'g1-bin', style: { '--c': GRN } }, h('b', null, '멈춘 분수'), h('div', null, ls('fin'))), h('div', { class: 'g1-bin', style: { '--c': RED } }, h('b', null, '되풀이된 분수'), h('div', null, ls('rep'))));
      }
      const chips = h('div', { class: 'ctrls', style: { margin: 0 } }, [[3, 4], [3, 8], [2, 3], [5, 6], [4, 11], [1, 7], [5, 12]].map(([a, b]) => h('button', { class: 'btn sm', 'aria-label': b + '분의 ' + a, html: fr(a, b), onclick: () => { n = a; d = b; slD.set(d); slN.set(n); reset(); } })));
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, h('b', null, '예상'), gs, stepB, autoB, M.btn('처음부터', reset, 'ghost')), h('div', { class: 'svgbox' }, svg), h('div', { class: 'row g1-rw', style: { marginTop: '14px' } }, h('div', { class: 'col' }, res, bins), h('div', { class: 'col', style: { maxWidth: '430px' } }, slN.el, slD.el, chips)));
      reset();
      return stop;
    },
  });

  /* =========================================================
     2. 소인수 블록 짝 맞추기
     ========================================================= */
  M.reg('g2u1a2', {
    unit: U, sec: 1, order: 1, page: 15, kind: 'op', title: '2 블록과 5 블록, 짝을 맞춰 저울에 올리기',
    scene: {
      icon: '▣', tag: '빵집 디지털 저울',
      html: `조리법에는 "밀가루 ${fr(7, 20)} kg"처럼 분수로 적혀 있는데, 디지털 저울은 ${fr(1, 10)}, ${fr(1, 100)}, ${fr(1, 1000)}처럼 <b>10의 거듭제곱</b>으로 나눈 눈금만 보여 줘요. 분모를 소인수 블록으로 쪼개서 2와 5를 <b>한 쌍(2 × 5 = 10)</b>씩 맞춰 봐요.`,
      q: '어떤 분수는 저울에 딱 맞게 표시할 수 있고, 어떤 분수는 왜 안 될까?',
    },
    concept: `<ul><li>유한소수는 분모가 10의 거듭제곱인 분수로 나타낼 수 있어요. 10 = 2 × 5이므로 분모의 소인수가 <b>2와 5뿐</b>이에요.</li>
      <li>정수가 아닌 분수를 <b>기약분수</b>로 나타냈을 때, 분모의 소인수가 2 또는 5뿐이면 모자란 2나 5를 분모와 분자에 똑같이 곱해서 유한소수로 나타낼 수 있어요.</li>
      <li>예) ${fr(7, 20)} = ${fr(7, '2<sup>2</sup> × 5')} = ${fr('7 × 5', '2<sup>2</sup> × 5 × 5')} = ${fr(35, 100)} = 0.35</li>
      <li>기약분수의 분모에 2 또는 5 이외의 소인수가 있으면 10의 거듭제곱으로 만들 수 없어요.</li></ul>`,
    notes: { ask: ['2 블록이 세 개, 5 블록이 하나라면 무엇을 몇 개 넣어야 할까요?', '분모에만 5를 곱하면 왜 안 될까요?', `${fr(6, 15)}은 3 블록이 있는데도 왜 저울에 올릴 수 있을까요?`], err: ['분모에만 곱하고 분자에는 곱하지 않음', '기약분수로 고치지 않고 분모의 소인수부터 판단함'], min: 12 },
    mount(el) {
      const LIST = [[7, 20], [3, 8], [6, 25], [9, 40], [5, 6], [6, 15], [13, 125], [3, 14], [21, 60], [8, 55]];
      let i = 0, num, den, hist, state;
      const okSet = new Map();
      const W = 980, H = 390, svg = M.svg(W, H), lay = s('g');
      const who = A3.PEOPLE.doyun({ h: 238, shadow: false, look: -.7 }); who.setAttribute('transform', 'translate(921,392)'); let bagG = null, disp = null, landed = false;
      svg.append(A3.scene('room', { w: W, h: H, ground: 330, window: false, wall: '#dcedf8' }), who, s('rect', { x: 0, y: 322, width: W, height: 68, fill: A3.mat.wood('#d8a96a') }), s('rect', { x: 0, y: 322, width: W, height: 68, fill: 'url(#ja-vig)' }), s('rect', { x: 0, y: 317, width: W, height: 7, fill: '#f4d8ab' }), lay);
      const chips = h('div', { class: 'ctrls', style: { marginTop: 0 } }), eq = h('div', { class: 'g1-res' }), msg = h('div', { class: 'infobox', style: { fontSize: '1.15rem' } }), bins = h('div', { class: 'g1-two' });
      const cnt = (p) => factor(den).filter((x) => x === p).length, oth = () => factor(den).filter((x) => x !== 2 && x !== 5);
      const ok = () => !oth().length && cnt(2) === cnt(5) && den > 1;
      const F = (a, b) => fr(a, b);
      function load(k) { i = k; [num, den] = LIST[k]; hist = [F(num, den), F(num, facHTML(factor(den)))]; state = 'go'; landed = false; who.pose('stand').face('smile'); say(`분모 ${den}${J(den, '을', '를')} 소인수 블록으로 쪼갰어요. 빈자리가 있는지 살펴봐요.`); draw(); }
      function say(t) { msg.innerHTML = t; }
      function mul(p) {
        if (state !== 'go') return;
        if (cnt(p) >= 4) { say('블록을 더 놓을 자리가 없어요. [처음으로]를 눌러 다시 해 봐요.'); return; }
        const a = num, f = factor(den);
        num *= p; den *= p; hist.push(F(`${a} × ${p}`, facHTML(f) + ' × ' + p));
        if (ok()) win(); else { const o = oth(); say(o.length ? `${p} 블록을 하나 더 넣었어요. 하지만 보라색 ${o[0]} 블록은 2나 5를 넣어도 짝이 생기지 않아요.` : cnt(2) > cnt(5) ? '아직 5 블록이 모자라요.' : '아직 2 블록이 모자라요.'); }
        draw(p);
      }
      function cut() {
        if (state !== 'go') return; const g = M.gcd(num, den);
        if (g === 1) { say('이미 기약분수예요. 더 약분할 수 없어요.'); M.cheer('이미 기약분수예요', 'info'); return; }
        num /= g; den /= g; hist.push(F(num, den)); say(`분자와 분모를 ${g}${J(g, '으로', '로')} 나누었어요. ${oth().length ? '' : '짝이 없던 블록이 사라졌는지 살펴봐요.'}`);
        if (ok()) win(); draw();
      }
      function win() { state = 'ok'; hist.push(F(num, den)); okSet.set(i, 1); const k = cnt(2); say(`2와 5가 ${k}쌍이 되어 분모가 ${k > 1 ? `10<sup>${k}</sup> = ` : ''}${den}${J(den, '이', '가')} 되었어요. 저울에 딱 맞게 표시돼요.`); M.cheer('저울에 올렸어요!'); }
      function nope() {
        if (state !== 'go') return;
        if (M.gcd(num, oth().reduce((u, v) => u * v, 1)) > 1) { say('아직 약분할 수 있어요. 먼저 [약분하기]를 눌러 기약분수로 고쳐 봐요.'); M.cheer('조금 더 해 봐요', 'bad'); return; }
        const o = [...new Set(oth())];
        if (!o.length) { say('소인수가 2와 5뿐이니 모자란 블록만 채우면 만들 수 있어요.'); M.cheer('만들 수 있어요', 'bad'); return; }
        state = 'no'; okSet.set(i, 0); const [a, b] = LIST[i]; say(`맞아요. ${o.join(', ')} 블록은 2와 5로 만든 10의 거듭제곱 안에 들어갈 수 없어요. 그래서 유한소수가 아니라 ${decOf(a, b)}처럼 순환소수가 돼요.`); M.cheer('바르게 판단했어요!'); draw();
      }
      function cube(g, x, y, t, c, pop) { const b = s('g', pop ? { class: 'g1-pop' } : null); b.append(D3.shadow(x + 32, y + 62, 34, 6), D3.box(x, y, 54, 54, 16, c), s('rect', { x: x + 5, y: y + 5, width: 44, height: 16, rx: 5, fill: '#fff', opacity: .22 })); T(b, x + 27, y + 38, t, { sz: 31, c: '#fff', w: 900 }); g.append(b); }
      function draw(popP) {
        M.clear(lay);
        const a = cnt(2), b = cnt(5), o = oth(), slots = Math.max(a, b);
        T(lay, 34, 42, '분모의 블록', { sz: 21, a: 'start', c: SUB });
        const cx = (k) => 96 + k * 94;
        for (let k = 0; k < slots; k++) {
          const pair = k < a && k < b;
          lay.append(s('rect', { x: cx(k) - 11, y: 70, width: 86, height: 196, rx: 18, fill: pair ? D3.face('#cfeedd') : '#f8fbfd', stroke: pair ? GRN : '#c9ab7c', 'stroke-width': 3, 'stroke-dasharray': pair ? null : '8 6', filter: pair ? 'url(#jm-sh)' : null }));
          T(lay, cx(k) + 32, 296, pair ? '10' : '빈자리', { sz: pair ? 27 : 18, c: pair ? GRN : '#a07a48' });
        }
        if (!slots) T(lay, 230, 170, '2 블록도 5 블록도 없어요', { sz: 20, c: SUB });
        T(lay, 52, 128, '2', { sz: 26, c: BLUE }); T(lay, 52, 220, '5', { sz: 26, c: ORG });
        for (let k = 0; k < a; k++) cube(lay, cx(k), 92, 2, '#4c84e6', popP === 2 && k === a - 1);
        for (let k = 0; k < b; k++) cube(lay, cx(k), 186, 5, '#ec8440', popP === 5 && k === b - 1);
        /* 다른 소인수 */
        lay.append(s('rect', { x: 486, y: 70, width: 116, height: 196, rx: 18, fill: o.length ? '#efe6ff' : '#f8fbfd', stroke: o.length ? VIO : '#abcde4', 'stroke-width': 3 }));
        T(lay, 544, 42, '2, 5 이외', { sz: 20, c: o.length ? VIO : SUB });
        o.forEach((p, k) => cube(lay, 508, 92 + k * 94, p, '#8a62ee'));
        T(lay, 544, 296, o.length ? '짝이 없어요' : '비어 있어요', { sz: 18, c: o.length ? VIO : '#a07a48' });
        /* 저울 */
        const X = 640; lay.append(D3.shadow(X + 160, 364, 158, 10, .35));
        lay.append(s('path', { d: `M${X + 4},250 L${X + 34},228 H${X + 288} L${X + 318},250 Z`, fill: '#f4f7f9' }), s('rect', { x: X + 4, y: 250, width: 314, height: 13, rx: 3, fill: A3.mat.metal('#c3cfd8') }), s('path', { d: `M${X + 24},263 H${X + 298} L${X + 314},358 H${X + 8} Z`, fill: D3.face('#8fa0ae') }), s('rect', { x: X + 50, y: 276, width: 222, height: 66, rx: 10, fill: '#13211a', stroke: '#5d6d79', 'stroke-width': 3 }), s('path', { d: `M${X + 56},281 h210 l-40,18 h-170 z`, fill: '#fff', opacity: .07 }));
        const bag = s('g', { filter: 'url(#jm-sh)' }); bag.append(s('path', { d: `M${X + 104},236 C${X + 88},190 ${X + 96},126 ${X + 112},104 H${X + 210} C${X + 226},126 ${X + 234},190 ${X + 218},236 Z`, fill: D3.cyl('#f0e0c2') }), s('path', { d: `M${X + 120},112 q-10,60 -4,118 M${X + 203},112 q8,50 3,116`, fill: 'none', stroke: '#b99a66', 'stroke-width': 2, opacity: .45 }), s('path', { d: `M${X + 112},104 L${X + 122},84 H${X + 200} L${X + 210},104 Z`, fill: D3.face('#d9bd8c') }), s('path', { d: `M${X + 114},100 H${X + 208}`, stroke: '#a37f49', 'stroke-width': 3, 'stroke-dasharray': '7 5' }), s('rect', { x: X + 122, y: 144, width: 78, height: 44, rx: 8, fill: '#fbfdff', stroke: '#c79a55', 'stroke-width': 2 })); T(bag, X + 161, 174, '밀가루', { sz: 21, c: '#7c4f18' }); lay.append(bag); bagG = bag;
        disp = T(lay, X + 161, 322, state === 'ok' ? (num / den) + ' kg' : state === 'no' ? '표시 못 함' : '- - -', { sz: state === 'no' ? 29 : 36, c: state === 'no' ? '#ff9a86' : '#8dffb0' });
        T(lay, X + 161, 42, '디지털 저울', { sz: 21, c: SUB });
        eq.innerHTML = hist.join(' = ') + (state === 'ok' ? ' = ' + num / den : '');
        M.clear(chips).append(h('b', null, '조리법 고르기'), ...LIST.map(([p, q], k) => h('button', { class: 'btn sm' + (k === i ? ' primary' : ''), html: fr(p, q), 'aria-label': q + '분의 ' + p, onclick: () => load(k) })));
        const ls = (v) => [...okSet].filter((x) => x[1] === v).map(([k]) => h('span', { html: fr(LIST[k][0], LIST[k][1]) + (v ? ' = ' + LIST[k][0] / LIST[k][1] : '') }));
        if (state !== 'go' && !landed) { landed = true; const yes = state === 'ok', v = num / den; who.pose(yes ? 'cheer' : 'think').face(yes ? 'happy' : 'calm'); if (yes) { A3.drop(bagG, { h: 46, heavy: true }); A3.count(disp, 0, v, 620, (t) => (t === v ? v : t.toFixed(3)) + ' kg'); later(520, svg, () => A3.win(svg, X + 161, 190, { r: 120 })); } }
        M.clear(bins).append(h('div', { class: 'g1-bin', style: { '--c': GRN } }, h('b', null, '저울에 올린 분수 (유한소수)'), h('div', null, ls(1))), h('div', { class: 'g1-bin', style: { '--c': RED } }, h('b', null, '올릴 수 없는 분수'), h('div', null, ls(0))));
      }
      el.append(chips, h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls' }, M.btn('약분하기', cut), M.btn('분모와 분자에 × 2', () => mul(2), 'primary'), M.btn('분모와 분자에 × 5', () => mul(5), 'primary'), M.btn('10의 거듭제곱으로 만들 수 없어요', nope), M.btn('처음으로', () => load(i), 'ghost')), eq, h('div', { style: { height: '10px' } }), msg, h('div', { style: { height: '10px' } }), bins);
      load(0);
    },
  });

  /* =========================================================
     3. 유한소수 판정단
     ========================================================= */
  M.reg('g2u1a3', {
    unit: U, sec: 1, order: 2, page: 16, kind: 'game', title: '소수 판정단: 나누지 않고 끝을 알아맞혀라',
    scene: {
      icon: '◎', tag: '전광판 담당자',
      html: '체육 대회 전광판에는 소수로 된 기록만 넣을 수 있어요. 나눗셈을 해 보지 않고 분수만 보고서 <b>끝까지 적을 수 있는 수</b>인지, <b>끝없이 되풀이되는 수</b>인지 바로 판정해야 해요.',
      q: `${fr(9, 12)}의 분모에는 소인수 3이 있어요. 그렇다면 순환소수일까?`,
    },
    concept: `<ol><li>먼저 <b>기약분수</b>로 고쳐요.</li><li>분모를 소인수분해 해요.</li><li>소인수가 2 또는 5뿐이면 <b>유한소수</b>, 2 또는 5 이외의 소인수가 있으면 <b>순환소수</b>로 나타낼 수 있어요.</li></ol><p>예) ${fr(9, 12)} = ${fr(3, 4)} = ${fr(3, '2<sup>2</sup>')}이므로 유한소수(0.75), ${fr(7, 12)} = ${fr(7, '2<sup>2</sup> × 3')}이므로 순환소수(${decOf(7, 12)})예요.</p>`,
    notes: { ask: ['판정하기 전에 가장 먼저 할 일은 무엇인가요?', '분모가 12인 분수는 분자가 어떤 수일 때 유한소수로 나타낼 수 있나요?'], err: ['약분하기 전의 분모에 3이 있다는 것만 보고 순환소수라고 판정함', '분모가 크면 무조건 순환소수라고 생각함'], min: 10 },
    mount(el) {
      const POOL = [[3, 8, '끈 3 m를 8명이 똑같이 나눈 한 사람의 길이 (m)'], [9, 12, '12번 던져 9번 넣은 자유투 성공률'], [7, 12, '12번 던져 7번 넣은 자유투 성공률'], [5, 6, '주스 5 L를 6모둠이 나눈 한 모둠의 양 (L)'], [11, 20, '응원 점수 20점 만점에 11점, 만점에 대한 비율'], [14, 35, '35명 중 안경 쓴 학생 14명의 비율'], [6, 45, '45명 중 결승에 간 6명의 비율'], [21, 28, '28경기 중 21경기를 이긴 승률'], [8, 11, '11경기 중 8경기를 이긴 승률'], [27, 60, '한 시간 중 27분의 비율'], [22, 60, '한 시간 중 22분의 비율'], [33, 150, '화단 150 m² 중 꽃을 심은 33 m²의 비율'], [13, 40, '표 40장 중 팔린 13장의 비율'], [15, 42, '좌석 42개 중 찬 좌석 15개의 비율'], [18, 48, '이어달리기 48바퀴 중 달린 18바퀴의 비율'], [10, 26, '26명 중 청팀 10명의 비율']];
      let deck, k, sc, st, wsel, whys;
      /* 판정단 세 사람: 한 번만 그리고 자세와 표정만 바꾼다 */
      const jsv = M.svg(980, 172), P3 = ['jiu', 'teacher', 'minjun'].map((n, i) => { const p = A3.PEOPLE[n]({ h: 184, shadow: false, look: [.5, 0, -.5][i] }); p.setAttribute('transform', `translate(${250 + i * 240},202)`); return p; });
      jsv.append(A3.scene('room', { w: 980, h: 172, ground: 150, window: false }), ...P3, s('path', { d: 'M96,124 L112,113 H868 L884,124 Z', fill: A3.mat.wood('#e9c794') }), s('rect', { x: 96, y: 124, width: 788, height: 48, fill: A3.mat.wood('#c18a4d') }), s('rect', { x: 96, y: 124, width: 788, height: 48, fill: 'url(#ja-vig)' }));
      [['끝난다', GRN], ['판정단', INK], ['되풀이', RED]].forEach(([t, c], i) => { const x = 250 + i * 240; jsv.append(s('rect', { x: x - 58, y: 132, width: 116, height: 32, rx: 8, fill: D3.face('#ffffff'), filter: 'url(#jm-sh)' })); T(jsv, x, 155, t, { sz: 20, c }); });
      const react = (good) => P3.forEach((p) => p.pose(good == null ? 'stand' : good ? 'cheer' : 'think').face(good == null ? 'smile' : good ? 'happy' : 'think'));
      const root = h('div'); el.append(h('div', { class: 'g1-jury', 'aria-hidden': 'true' }, jsv), root);
      function start() { const f = POOL.filter(([a, b]) => !expand(a, b).rep), g = POOL.filter(([a, b]) => expand(a, b).rep); deck = M.shuffle(M.shuffle(f).slice(0, 5).concat(M.shuffle(g).slice(0, 5))); k = 0; sc = 0; begin(); }
      function begin() {
        st = 0; wsel = new Set(); react(k < deck.length ? null : sc >= 12);
        if (k < deck.length) {
          const [a, b] = deck[k], g = M.gcd(a, b), dn = b / g, ps = [...new Set(factor(dn))], bad = ps.filter((p) => p !== 2 && p !== 5), F = fr(a / g, dn), only = g > 1 ? '기약분수 ' + F + '의 분모' : F + '의 분모';
          const good = bad.length ? `${only}에 2나 5가 아닌 소인수 ${bad.join(', ')}${J(bad[bad.length - 1], '이', '가')} 있어요.` : `${only}의 소인수가 ${ps.join('와 ')}뿐이에요.`;
          const w = bad.length ? ['분모가 분자보다 커서 끝나지 않아요.', b % 2 ? '분모가 홀수라서 끝나지 않아요.' : '분모가 짝수라서 끝나지 않아요.'] : ['분자가 분모보다 작으면 언제나 끝나요.', b % 2 ? '분모가 홀수이면 언제나 끝나요.' : '분모가 짝수이면 언제나 끝나요.'];
          whys = M.shuffle([[good, 1], [w[0], 0], [w[1], 0]]);
        }
        draw();
      }
      const cubes = (list, off) => { const o = off.slice(); return list.map((p) => { const x = o.indexOf(p); if (x >= 0) o.splice(x, 1); return h('span', { class: 'g1-cube ' + (p === 2 ? 'c2' : p === 5 ? 'c5' : 'cx') + (x >= 0 ? ' off' : '') }, p); }); };
      function draw() {
        M.clear(root);
        if (k >= deck.length) { root.append(h('div', { class: 'g1-card' }, h('div', { class: 'ctx' }, '판정 끝! 20점 만점에'), h('div', { class: 'num' }, sc + '점'), h('div', { class: 'ctx' }, sc >= 18 ? '훌륭한 판정단이에요.' : sc >= 12 ? '까닭까지 잘 살폈어요. 놓친 분수를 다시 볼까요?' : '기약분수로 고치는 일부터 다시 연습해 봐요.')), h('div', { class: 'ctrls', style: { justifyContent: 'center', marginTop: '20px' } }, M.btn('다시 하기', start, 'primary'))); return; }
        const [a, b, ctx] = deck[k], rep = !!expand(a, b).rep, g = M.gcd(a, b);
        root.append(h('div', { class: 'g1-stat' }, h('span', null, `${k + 1} / ${deck.length}번째 분수`), h('span', { html: `점수 <b>${sc}</b>` }), h('span', { class: 'muted' }, '판정 1점, 까닭 1점')));
        const J0 = (key, t, sub, c) => h('button', { style: { '--c': c }, class: st ? ((key === 'rep') === rep ? 'on' : 'dim') : '', onclick: () => { if (st) return; const good = (key === 'rep') === rep; st = 1; if (good) sc++; react(good); M.cheer(good ? '맞았어요! 까닭은?' : '아쉬워요. 까닭을 찾아봐요', good ? 'good' : 'bad'); draw(); } }, t, h('small', null, sub));
        root.append(h('div', { class: 'g1-card' }, h('div', { class: 'ctx' }, ctx), h('div', { class: 'num', html: fr(a, b) }), st ? h('div', { class: 'g1-stamp', style: { '--c': rep ? RED : GRN } }, rep ? '순환소수' : '유한소수') : null),
          h('div', { class: 'g1-judge' }, J0('fin', '유한소수', '끝까지 적을 수 있다', GRN), J0('rep', '순환소수', '끝없이 되풀이된다', RED)));
        if (!st) { root.append(h('p', { class: 'muted', style: { textAlign: 'center', fontSize: '1.1rem' } }, '손을 들어 반 전체의 판정을 먼저 모아 봐요.')); return; }
        if (st === 1 || st === 2) root.append(h('div', { class: 'big', style: { marginTop: '10px' } }, '그렇게 판정한 까닭은?'), h('div', { class: 'g1-why' }, whys.map(([t, y], q) => h('button', { class: st === 2 && y ? 'ok' : wsel.has(q) ? 'no' : '', html: t, onclick: () => { if (st !== 1) return; if (y) { if (!wsel.size) sc++; st = 2; react(true); M.cheer('바른 까닭이에요!'); } else { wsel.add(q); react(false); M.cheer('다시 생각해 봐요', 'bad'); } draw(); } }))));
        if (st === 2) { const off = factor(g); root.append(h('div', { class: 'g1-res', style: { marginTop: '14px', textAlign: 'center' } }, h('div', null, '분모 ' + b + ' = ', cubes(factor(b), off)), h('div', { html: `${fr(a, b)}${g > 1 ? ' = ' + fr(a / g, b / g) : ''} = ${fr(a / g, facHTML(factor(b / g)))} = ${decOf(a, b)}` }), g > 1 ? h('small', null, '흐린 블록은 분자와 약분되어 사라졌어요.') : null), h('div', { class: 'ctrls', style: { justifyContent: 'center' } }, M.btn(k < 9 ? '다음 분수 ▶' : '결과 보기', () => { k++; begin(); }, 'primary'))); }
      }
      start();
    },
  });

  /* =========================================================
     4. 순환마디 시계
     ========================================================= */
  M.reg('g2u1a4', {
    unit: U, sec: 1, order: 3, page: 20, kind: 'op', title: '순환마디 시계: 숫자를 이으면 무늬가 된다',
    scene: {
      icon: '✺', tag: '실 장식 공방',
      html: '둥근 나무판에 0부터 9까지 못을 박고, 순환소수의 <b>순환마디 숫자를 차례로 실로 이어</b> 장식을 만들어요. 마지막 숫자까지 갔으면 첫 숫자로 돌아와 끝없이 돌게 하면 완성이에요.',
      q: '분자를 바꾸면 무늬가 달라질까? 그리고 100번째로 지나는 못은 몇 번일까?',
    },
    concept: `<ul><li>분모가 2 또는 5 이외의 소인수를 가지는 기약분수를 소수로 나타내면 순환소수가 돼요.</li><li>${fr(1, 7)} = ${decOf(1, 7)}, ${fr(3, 7)} = ${decOf(3, 7)}처럼 분자가 달라도 <b>같은 고리를 다른 곳에서 출발</b>해 도는 경우가 있어요.</li>
      <li><b>소수점 아래 n째 자리 숫자</b>: 순환마디가 소수점 아래 첫째 자리부터 시작하면, n을 순환마디 숫자의 개수로 나눈 나머지를 봐요. 나머지가 1이면 첫째 숫자, 2이면 둘째 숫자, 나누어떨어지면 마지막 숫자예요.</li></ul>`,
    notes: { ask: ['분모가 7일 때 분자를 바꾸면 무엇이 같고 무엇이 다른가요?', '분모가 13이면 무늬가 몇 가지 나오나요?', '100째 자리를 직접 다 쓰지 않고 어떻게 알 수 있나요?'], err: ['나누어떨어질 때(나머지 0) 첫째 숫자라고 답함', '순환마디 숫자의 개수를 하나 적게 셈'], min: 12 },
    mount(el) {
      let n = 1, d = 7, rep, raf = 0, prog = 0, showAx = false, q = 50, open = false;
      const S = 540, C = S / 2, svg = M.svg(S, S), board = s('g'), lay = s('g'); svg.append(board, lay);
      const pt = (k, r = 192) => { const a = M.rad(90 - 36 * k); return [C + r * Math.cos(a), C - r * Math.sin(a)]; };
      board.append(D3.shadow(C + 4, C + 16, 254, 250, .32), s('circle', { cx: C, cy: C, r: 256, fill: A3.mat.wood('#94602f') }), s('circle', { cx: C, cy: C, r: 256, fill: 'url(#ja-vig)' }), s('circle', { cx: C, cy: C, r: 254, fill: 'none', stroke: '#fff', 'stroke-opacity': .3, 'stroke-width': 2 }), s('circle', { cx: C + 1.5, cy: C + 2, r: 246, fill: '#5d3a18' }), s('circle', { cx: C + 1, cy: C + 1.5, r: 243, fill: A3.mat.wood('#ecd2a8') }), s('circle', { cx: C, cy: C, r: 243, fill: 'url(#ja-vig)' }), s('circle', { cx: C, cy: C, r: 192, fill: 'none', stroke: '#b98d55', 'stroke-width': 2, 'stroke-dasharray': '3 7' }));
            for (let k = 0; k < 10; k++) { const [x, y] = pt(k, 224); T(board, x, y + 10, k, { sz: 29, c: '#5a3714', w: 900 }); }
      const info = h('div', { class: 'g1-res' }), nth = h('div', { class: 'panel' });
      const slN = M.slider({ label: '분자', min: 1, max: 6, value: 1, onInput: (v) => { n = v; run(); } });
      const dSeg = M.seg([7, 11, 13, 17, 21, 37, 41].map((v) => ({ label: '분모 ' + v, value: v })), 7, (v) => { d = v; slN.input.max = d - 1; if (n > d - 1) n = d - 1; slN.set(n); run(); });
      const axB = M.btn('대칭축 찾기', () => { showAx = !showAx; if (showAx && axis() < 0) M.cheer('접어서 겹치는 선이 없어요', 'info'); draw(); });
      /* 이은 선의 모임이 어떤 축에 대하여 선대칭인지 */
      function axis() {
        if (rep.length < 2) return -1; const E = new Set(), key = (a, b) => (a < b ? a + '-' + b : b + '-' + a);
        for (let i = 0; i < rep.length; i++) { const a = +rep[i], b = +rep[(i + 1) % rep.length]; if (a !== b) E.add(key(a, b)); }
        if (!E.size) return -1;
        for (const c of [9, 0, 1, 2, 3, 4, 5, 6, 7, 8]) if ([...E].every((e) => { const [a, b] = e.split('-').map(Number); return E.has(key((c - a + 10) % 10, (c - b + 10) % 10)); })) return c;
        return -1;
      }
      function run() { rep = expand(n, d).rep; cancelAnimationFrame(raf); prog = 0; open = false; if (A3.quiet()) { prog = rep.length; draw(); return; } const t0 = performance.now(), D = Math.min(5200, 480 * rep.length); const f = (t) => { prog = Math.min(1, (t - t0) / D) * rep.length; draw(true); if (prog < rep.length) { if (svg.isConnected) raf = requestAnimationFrame(f); } else { draw(); if (rep.length > 1) { const p = pt(+rep[0]); A3.burst(svg, p[0], p[1], { kind: 'spark', n: 8, spread: 60 }); } } }; draw(); raf = requestAnimationFrame(f); }
      function draw(anim) {
        M.clear(lay); const L = rep.length, cur = Math.floor(prog);
        const pts = []; for (let i = 0; i <= cur && i <= L; i++) pts.push(pt(+rep[i % L]));
        if (prog < L) { const a = pt(+rep[cur % L]), b = pt(+rep[(cur + 1) % L]), k = prog - cur; pts.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
        const dd = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
        if (L > 1) lay.append(s('path', { d: dd, transform: 'translate(4,7)', fill: 'none', stroke: '#4a2a10', 'stroke-opacity': .25, 'stroke-width': 7, 'stroke-linejoin': 'round' }), s('path', { d: dd, fill: 'none', stroke: '#a3261d', 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), s('path', { d: dd, fill: 'none', stroke: '#f0776a', 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
        if (showAx) { const c = axis(); if (c >= 0) { const p = pt(c / 2, 250), r = pt(c / 2 + 5, 250); lay.append(s('line', { x1: p[0], y1: p[1], x2: r[0], y2: r[1], stroke: BLUE, 'stroke-width': 4, 'stroke-dasharray': '12 8' })); } }
        const used = new Set(rep); const goal = +rep[(q - 1) % L];
        for (let k = 0; k < 10; k++) { const [x, y] = pt(k), on = used.has(String(k)), hit = open && k === goal; lay.append(D3.shadow(x + 3, y + 8, 12, 6, .35), s('circle', { cx: x, cy: y, r: hit ? 19 : on ? 14 : 10, fill: D3.ball(hit ? '#2f9e62' : on ? '#e8a93c' : '#a9b5bf') })); if (!anim && on && k === +rep[0] && !hit) lay.append(s('circle', { cx: x, cy: y, r: 20, fill: 'none', stroke: BLUE, 'stroke-width': 4, 'data-d3': 1 })); }
        if (anim && draw.t === n + '/' + d) return; draw.t = n + '/' + d; side();
      }
      function side() {
        const L = rep.length, g = M.gcd(n, d);
        info.innerHTML = `${fr(n, d)}${g > 1 ? ' = ' + fr(n / g, d / g) : ''} = <span class="g1-n">0.${rep.repeat(Math.ceil(8 / L)).slice(0, Math.max(8, L))}…</span><div>= ${recur(0, '', rep)}</div><small>순환마디 숫자 ${L}개${L > 1 ? ` · 파란 고리(${rep[0]})에서 출발` : ' · 같은 못에 계속 머물러요'}</small>`;
        const r = q % L, dv = Math.floor(q / L);
        M.clear(nth).append(h('div', { class: 'ptitle' }, `소수점 아래 ${q}째 자리 숫자는?`), slQ.el,
          h('div', { class: 'big', style: { margin: '6px 0' } }, `${q} ÷ ${L} = ${dv}` + (r ? ` … ${r}` : ', 나누어떨어짐')),
          open ? h('p', { style: { margin: '0 0 8px', fontSize: '1.15rem' }, html: (dv ? `순환마디 ${rep}${J(rep, '이', '가')} ${dv}번 지나가고 ` : `첫 번째 순환마디 ${rep}의 `) + `${r ? `${r}번째 숫자에서 멈춰요.` : '마지막 숫자에서 딱 멈춰요.'} 답은 <b style="color:${GRN};font-size:1.6rem">${rep[(q - 1) % L]}</b>` }) : null,
          h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn(open ? '답 가리기' : '답 확인', () => { open = !open; draw(); side(); if (open) { const p = pt(+rep[(q - 1) % rep.length]); A3.win(svg, p[0], p[1], { r: 60, c: '#37c98b' }); } }, 'primary'), M.btn('다른 자리 묻기', () => { q = M.rand(30, 100); slQ.set(q); open = false; draw(); side(); })));
      }
      const slQ = M.slider({ label: '몇째 자리', min: 1, max: 100, value: q, fmt: (v) => v + '째', onInput: (v) => { q = v; open = false; draw(); side(); } });
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, dSeg), h('div', { class: 'row g1-rw' }, h('div', { class: 'col', style: { maxWidth: '560px' } }, svg), h('div', { class: 'col' }, slN.el, info, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('다시 잇기', run), axB), nth)));
      run();
      return () => cancelAnimationFrame(raf);
    },
  });

  /* =========================================================
     5. 꼬리를 겹쳐 빼기
     ========================================================= */
  M.reg('g2u1a5', {
    unit: U, sec: 2, order: 1, page: 21, kind: 'op', title: '끝없는 꼬리 자르기: 순환소수를 분수로',
    scene: {
      icon: '⋯', tag: '끝없는 종이띠',
      html: '계산기에 순환소수를 넣었더니 숫자가 <b>끝없이 이어진 종이띠</b>가 나왔어요. 10배를 할 때마다 띠가 소수점을 지나 왼쪽으로 한 칸씩 밀려요. 띠 두 장을 겹쳤을 때 소수점 아래 꼬리가 똑같다면, 빼는 순간 꼬리가 통째로 사라져요.',
      q: '어떤 두 띠를 겹쳐야 끝없는 꼬리를 한 번에 없앨 수 있을까?',
    },
    concept: `<ol><li>순환소수를 x라 해요.</li><li>x에 10의 거듭제곱을 곱해 <b>소수점 아래 부분이 같은 두 수</b>를 만들어요.</li><li>두 식을 변끼리 빼면 소수점 아래가 사라져 정수가 남아요.</li></ol>
      <p>예) x = 0.363636…이면 100x − x = 36, 99x = 36이므로 x = ${fr(36, 99)} = ${fr(4, 11)}</p><p>예) x = 0.12777…이면 1000x − 100x = 115, 900x = 115이므로 x = ${fr(115, 900)} = ${fr(23, 180)}</p>
      <p>순환하지 않는 숫자가 앞에 있으면 <b>먼저 그 숫자를 소수점 앞으로</b> 보낸 띠를 골라요.</p>`,
    notes: { ask: ['두 띠의 꼬리가 같은지 어떻게 알 수 있나요?', '0.363636…에서 10x에서 x를 빼면 왜 꼬리가 남을까요?', '꼬리가 같은 두 띠를 다르게 골라도 답이 같을까요?'], err: ['0.2777…에서 100x − x를 하고 꼬리가 사라졌다고 생각함', '빼는 수의 정수 부분을 잊고 27 − 0으로 계산함'], min: 15 },
    mount(el) {
      const SET = [[0, '', '7'], [0, '', '36'], [0, '2', '7'], [1, '', '4'], [0, '5', '81'], [0, '', '216'], [0, '41', '6'], [2, '1', '3']];
      let x = SET[0], rows, sel, cutRes, raf = 0; const found = [];
      const W = 980, CW = 56, PX = 398, RH = 76, H = 4 * RH + 34, svg = M.svg(W, H), bg = s('g'), lay = s('g'); svg.append(bg, lay);
      bg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: A3.mat.wood('#e8cfa9') }), s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#ja-vig)' }));
      bg.append(s('rect', { x: PX - 5, y: 6, width: 10, height: H - 12, rx: 5, fill: D3.cyl('#d9534a'), filter: 'url(#jm-sh)' }));
      const dig = (k) => (k < x[1].length ? x[1][k] : x[2][(k - x[1].length) % x[2].length]);
      const intOf = (m) => { let t = String(x[0]); for (let k = 0; k < m; k++) t += dig(k); return +t; };
      const same = (a, b) => { for (let k = 0; k < 10; k++) if (dig(a + k) !== dig(b + k)) return false; return true; };
      const nm = (m) => (m ? 10 ** m + 'x' : 'x');
      const chips = h('div', { class: 'ctrls', style: { marginTop: 0 } }), msg = h('div', { class: 'infobox', style: { fontSize: '1.15rem', margin: '12px 0' } }), out = h('div', { class: 'row g1-rw' }), more = M.btn('× 10 띠 꺼내기', () => { if (rows < 4) { rows++; draw(rows - 1); say(); } }, 'primary'), sub = M.btn('겹쳐서 빼기', doCut);
      function load(p) { x = p; rows = 1; sel = []; cutRes = null; draw(); say(); drawOut(); }
      function pickRow(m) { if (sel.includes(m)) sel = sel.filter((v) => v !== m); else { sel.push(m); if (sel.length > 2) sel.shift(); } cutRes = null; draw(); say(); drawOut(); }
      function say() {
        if (cutRes) return;
        if (rows === 1) msg.innerHTML = '[× 10 띠 꺼내기]를 눌러 띠를 더 꺼내요. 숫자들이 빨간 기둥(소수점)을 지나 어떻게 움직이는지 봐요.';
        else if (sel.length < 2) msg.innerHTML = '겹쳐 볼 띠 <b>두 장</b>을 눌러 골라요. ' + (sel.length ? `지금 ${nm(sel[0])} 띠를 골랐어요.` : '소수점 오른쪽 꼬리가 똑같은 두 장을 찾는 것이 목표예요.');
        else { const [a, b] = [Math.max(...sel), Math.min(...sel)]; msg.innerHTML = same(a, b) ? `${nm(a)} 띠와 ${nm(b)} 띠의 꼬리가 <b style="color:${GRN}">끝까지 똑같아요</b>. 이제 빼 봐요!` : `꼬리가 <b style="color:${RED}">서로 달라요</b>. 빼도 소수점 아래가 남아요. 다른 띠를 골라 볼까요?`; }
      }
      function doCut() {
        if (sel.length < 2) { M.cheer('띠 두 장을 먼저 골라요', 'info'); return; }
        const a = Math.max(...sel), b = Math.min(...sel); if (!same(a, b)) { M.cheer('꼬리가 남아요', 'bad'); M.shake(svg.parentNode); return; }
        const A = 10 ** a - 10 ** b, N = intOf(a) - intOf(b); cutRes = { a, b, A, N };
        const key = recur(...x); if (!found.some((f) => f.key === key)) found.push({ key, N, A });
        msg.innerHTML = `꼬리가 통째로 사라지고 <b>${A}x = ${N}</b>만 남았어요. 정수끼리의 식이니까 분수로 쓸 수 있어요.`; M.cheer('꼬리가 사라졌어요!'); draw(); drawOut(); svg.dataset.noburst = 1; [a, b].forEach((m) => { for (let q = 0; q < 3; q++) A3.burst(svg, PX + 120 + q * 170, 44 + m * RH, { kind: 'confetti', c: q % 2 ? '#8fdcb0' : '#eefaf2', n: 8, spread: 80, size: 13 }); });
      }
      function draw(newRow) {
        M.clear(lay); const two = sel.length === 2;
        for (let m = 0; m < rows; m++) {
          const y = 14 + m * RH, on = sel.includes(m), g = s('g', { class: 'g1-row', opacity: two && !on ? .5 : 1, onclick: () => pickRow(m) }); const it = String(intOf(m));
          g.append(s('rect', { x: 14, y: y + 5, width: 118, height: 50, rx: 14, fill: on ? D3.face('#e08a3c') : A3.mat.leather('#8f6a44'), filter: 'url(#jm-sh)' }), s('rect', { x: 19, y: y + 10, width: 108, height: 40, rx: 10, fill: 'none', stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' })); T(g, 73, y + 39, nm(m), { sz: 27, c: '#fff' });
          T(g, 146, y + 40, '=', { sz: 27 });
          const strip = s('g'); g.append(strip);
          const x0 = PX - it.length * CW - 8, cut = cutRes && on;
          const stripC = on ? '#e9f5fe' : '#fbfdff';
          strip.append(s('rect', { x: x0, y, width: (cut ? PX - 6 : W + 20) - x0, height: 58, rx: 7, fill: D3.face(stripC), filter: 'url(#jm-sh)' }), s('rect', { x: x0 + 4, y: y + 4, width: (cut ? PX - 14 : W + 12) - x0, height: 12, rx: 5, fill: '#fff', opacity: .7 }));
          [...it].forEach((c, i) => T(strip, PX - (it.length - i) * CW + CW / 2 - 6, y + 42, c, { sz: 35, w: 900 }));
          if (!cut) for (let k = 0; k * CW < W - PX; k++) { const xx = PX + k * CW + CW / 2 + 6; let col = '#fff', tc = INK; if (two && on) { const eq = dig(sel[0] + k) === dig(sel[1] + k); col = eq ? '#cdeedb' : '#fbd0c8'; tc = eq ? '#0b6d45' : '#a8281b'; strip.append(s('rect', { x: xx - 24, y: y + 6, width: 48, height: 46, rx: 8, fill: D3.face(col) })); } T(strip, xx, y + 42, dig(m + k), { sz: 35, w: 900, c: tc }); }
          else T(strip, PX + 24, y + 40, '꼬리가 서로 지워졌어요', { sz: 21, c: '#0b6d45', a: 'start', halo: 1 });
          lay.append(g);
          if (m === newRow) { const t0 = performance.now(), f = (t) => { const k = Math.min(1, (t - t0) / 650), e = 1 - (1 - k) ** 3; strip.setAttribute('transform', `translate(${(CW * (1 - e)).toFixed(1)},${(-RH * (1 - e)).toFixed(1)})`); if (k < 1) raf = requestAnimationFrame(f); }; strip.setAttribute('transform', `translate(${CW},${-RH})`); raf = requestAnimationFrame(f); }
        }
        more.disabled = rows >= 4; sub.disabled = !two || !!cutRes;
        M.clear(chips).append(h('b', null, '순환소수 고르기'), ...SET.map((p) => h('button', { class: 'btn sm' + (p === x ? ' primary' : ''), html: recur(...p), onclick: () => load(p) })), h('button', { class: 'btn sm' + (SET.includes(x) ? '' : ' primary'), onclick: rnd }, '새로 뽑기'));
      }
      function rnd() { let non, rep; do { non = Math.random() < .5 ? '' : String(M.rand(1, 9)); rep = String(Math.random() < .5 ? M.rand(1, 8) : M.rand(12, 98)); } while ((rep.length === 2 && rep[0] === rep[1]) || (non && non === rep.slice(-1))); load([M.rand(0, 2), non, rep]); }
      function drawOut() {
        M.clear(out); const L = h('div', { class: 'col' }), R = h('div', { class: 'col' });
        if (cutRes) {
          const { a, b, A, N } = cutRes, tail = (m) => { let t = ''; for (let k = 0; k < 6; k++) t += dig(m + k); return `<span class="g1-cut">.${t}…</span>`; }, g = M.gcd(N, A);
          L.append(h('div', { class: 'g1-res' }, h('table', { class: 'g1-sub', html: `<tr><td></td><td>${nm(a)}</td><td>=</td><td>${intOf(a)}</td><td class="l">${tail(a)}</td></tr><tr><td>−</td><td>${nm(b)}</td><td>=</td><td>${intOf(b)}</td><td class="l">${tail(b)}</td></tr><tr class="ln"><td></td><td>${A}x</td><td>=</td><td>${N}</td><td></td></tr>` }), h('div', { style: { marginTop: '8px' }, html: `x = ${fr(N, A)}${g > 1 ? ' = ' + (A / g === 1 ? N / g : fr(N / g, A / g)) : ''}` })));
        } else L.append(h('div', { class: 'g1-res', html: `x = ${recur(...x)} = <span class="g1-n">${longDec(x[0], x[1], x[2], 8)}</span><small>꼬리를 없애면 x가 어떤 분수인지 알 수 있어요.</small>` }));
        R.append(h('div', { class: 'g1-bin', style: { '--c': GRN } }, h('b', null, '분수로 바꾼 순환소수'), h('div', null, found.map((f) => { const g = M.gcd(f.N, f.A); return h('span', { html: f.key + ' = ' + fr(f.N / g, f.A / g) }); }))));
        out.append(L, R);
      }
      el.append(chips, h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls' }, more, sub, M.btn('처음부터', () => load(x), 'ghost')), msg, out);
      load(SET[0]);
      return () => cancelAnimationFrame(raf);
    },
  });

  /* =========================================================
     6. 순환소수 카드 대결
     ========================================================= */
  M.reg('g2u1a6', {
    unit: U, sec: 2, order: 2, page: 23, kind: 'game', title: '순환소수 카드 대결: 같은 수, 더 큰 수',
    scene: {
      icon: '♢', tag: '두 팀 카드 대결',
      html: `점수 카드마다 수가 하나씩 적혀 있어요. 어떤 카드는 분수, 어떤 카드는 소수. 겉모습은 달라도 <b>크기가 같은 수</b>일 수 있고, 비슷해 보여도 <b>끝없는 꼬리 때문에 크기가 다른 수</b>일 수도 있어요.`,
      q: `0.999…는 1보다 조금 작을까, 아니면 1과 같을까?`,
    },
    concept: `<ul><li>정수가 아닌 유리수는 유한소수 또는 순환소수로 나타낼 수 있고, <b>유한소수와 순환소수는 모두 유리수</b>예요.</li><li>크기를 비교할 때는 순환마디를 풀어 쓰고 <b>높은 자리부터</b> 견주어요. 예) 0.4545…(${recur(0, '', '45')}) &lt; 0.4555…(${recur(0, '4', '5')})</li>
      <li>x = 0.999…라 하면 10x − x = 9, 9x = 9이므로 x = 1. 곧 <b>${recur(0, '', '9')} = 1</b>이에요.</li></ul>`,
    notes: { ask: ['두 카드가 같은 수라는 것을 어떻게 확인했나요?', '0.999…와 1 사이에 들어갈 수를 말할 수 있나요?'], err: [`${recur(0, '', '3')}과 0.3을 같은 수로 봄`, `${recur(0, '', '9')}는 1보다 아주 조금 작다고 생각함`], min: 15 },
    mount(el) {
      let mode = 'pair', tm = 0; const body = h('div', { style: { marginTop: '16px' } });
      el.append(M.seg([{ label: '짝 맞추기', value: 'pair' }, { label: '어느 쪽이 클까', value: 'cmp' }, { label: '0.999…의 정체', value: 'nine' }], mode, (v) => { mode = v; clearTimeout(tm); show(); }), body);
      const show = () => { M.clear(body); ({ pair: pairG, cmp: cmpG, nine: nineG })[mode](); };

      function pairG() {
        const ALL = [[1, 3], [2, 3], [1, 9], [5, 9], [7, 9], [5, 11], [2, 11], [3, 11], [1, 6], [5, 6], [1, 15], [14, 9], [3, 8], [1, 5], [7, 90], [4, 33]];
        let cards, up, turn = 0, sc = [0, 0], lock = false, face = false;
        const stat = h('div', { class: 'g1-stat' }), grid = h('div', { class: 'g1-mem' }), note = h('div', { class: 'infobox', style: { fontSize: '1.15rem', margin: '14px auto 0', maxWidth: '820px' } });
        function deal() { clearTimeout(tm); const ps = M.shuffle(ALL).slice(0, 8); cards = M.shuffle(ps.flatMap(([a, b], p) => [{ p, a, b, html: fr(a, b) }, { p, a, b, html: decOf(a, b) }])); up = []; sc = [0, 0]; turn = 0; lock = false; note.innerHTML = '카드 두 장을 뒤집어 같은 수이면 그 팀이 가져가고 한 번 더 해요. 다르면 상대 팀 차례예요.'; draw(); }
        function flip(c) {
          if (lock || c.t != null || up.includes(c)) return; up.push(c);
          if (up.length === 2) {
            const [p, q] = up;
            if (p.p === q.p) { p.t = q.t = turn; sc[turn]++; up = []; note.innerHTML = `<b>${fr(p.a, p.b)} = ${decOf(p.a, p.b)}</b> 짝을 찾았어요. ${p.a} ÷ ${p.b}${J(p.b, '을', '를')} 해 보면 확인할 수 있어요.`; M.cheer(sc[0] + sc[1] === 8 ? (sc[0] === sc[1] ? '비겼어요!' : (sc[0] > sc[1] ? '파랑' : '주황') + ' 팀 승리!') : '같은 수예요!'); }
            else { lock = true; note.innerHTML = `${p.html}, ${q.html}: 서로 다른 수예요.`; tm = setTimeout(() => { up = []; lock = false; turn = 1 - turn; draw(); }, 1700); }
          }
          draw();
        }
        const els = [];
        function draw() {
          M.clear(stat).append(h('span', { class: 'g1-team' + (turn === 0 ? ' on' : ''), style: { '--c': BLUE } }, `파랑 팀 ${sc[0]}짝`), h('span', { class: 'g1-team' + (turn === 1 ? ' on' : ''), style: { '--c': ORG } }, `주황 팀 ${sc[1]}짝`), M.btn(face ? '카드 엎어 놓기' : '카드 모두 펴 놓기', () => { face = !face; draw(); }, 'sm'), M.btn('새 카드', deal, 'sm ghost'));
          if (els.length !== 16 || els.cs !== cards) { M.clear(grid); els.length = 0; els.cs = cards; cards.forEach((c) => { const b = h('button', { class: 'g1-mc', onclick: () => flip(c) }, h('i', { class: 'bk', 'aria-hidden': 'true' }), h('i', { class: 'ft' }, h('span', { html: c.html }))); els.push(b); grid.append(b); }); }
          cards.forEach((c, i) => { const vis = face || c.t != null || up.includes(c); els[i].className = 'g1-mc' + (vis ? ' up' : '') + (c.t != null ? ' t' + c.t : '') + (up.includes(c) ? ' sel' : ''); els[i].style.transform = up.includes(c) ? 'translateY(-6px)' : ''; els[i].setAttribute('aria-label', vis ? '펼친 카드 ' + (i + 1) : '엎은 카드 ' + (i + 1)); });
        }
        body.append(stat, grid, note); deal();
      }

      function cmpG() {
        const D = (i, n, r) => ({ html: recur(i, n, r), dg: (i + '').padStart(1) + '|' + (n + (r ? r.repeat(8) : '00000000')).slice(0, 8) });
        const Fq = (a, b) => { const e = expand(a, b), o = D(e.int, e.non, e.rep); o.html = fr(a, b); return o; };
        const val = (o) => +o.dg.replace('|', '');
        const Q = [[D(0, '', '3'), D(0, '3', ''), '0.3333…과 0.3000은 소수점 아래 둘째 자리에서 달라져요.'], [D(0, '', '45'), D(0, '4', '5'), '소수점 아래 셋째 자리에서 처음 달라져요.'], [Fq(5, 9), D(0, '', '5'), '9x = 5이므로 x = ' + fr(5, 9) + ', 같은 수예요.'], [D(0, '1', '2'), D(0, '', '12'), '0.1222…와 0.1212…를 자리마다 견주어요.'], [Fq(1, 3), D(0, '33', ''), '0.33은 ' + fr(33, 100) + '이고, ' + fr(1, 3) + '은 3이 끝없이 이어져요.'], [D(0, '', '30'), D(0, '', '3'), '0.3030…과 0.3333…은 소수점 아래 둘째 자리에서 달라져요.'], [D(1, '', '27'), Fq(14, 11), '14 ÷ 11 = 1.2727…, 같은 수예요.'], [D(0, '6', ''), D(0, '5', '8'), '소수점 아래 첫째 자리가 6과 5로 달라요.'], [D(2, '', '71'), D(2, '', '7'), '소수점 아래 둘째 자리에서 1과 7로 달라져요.'], [D(0, '08', '3'), Fq(1, 12), '1 ÷ 12 = 0.08333…, 같은 수예요.']];
        let list = M.shuffle(Q).slice(0, 8), k = 0, sc = 0, st = null; const root = h('div'); body.append(root);
        function draw() {
          M.clear(root);
          if (k >= list.length) { root.append(h('div', { class: 'g1-card' }, h('div', { class: 'num' }, `${sc} / ${list.length}`), h('div', { class: 'ctx' }, '순환마디를 풀어 쓰고 높은 자리부터 견주면 틀리지 않아요.')), h('div', { class: 'ctrls', style: { justifyContent: 'center', marginTop: '20px' } }, M.btn('다시 하기', () => { list = M.shuffle(Q).slice(0, 8); k = 0; sc = 0; st = null; draw(); }, 'primary'), M.btn('0.999…의 정체 보러 가기', () => el.querySelectorAll('.seg .segb')[2].click()))); return; }
          const [a, b, why] = list[k], v = val(a) - val(b), ans = v > 1e-12 ? '&gt;' : v < -1e-12 ? '&lt;' : '=';
          root.append(h('div', { class: 'g1-stat' }, h('span', null, `${k + 1} / ${list.length}`), h('span', { html: `맞힌 개수 <b>${sc}</b>` })),
            h('div', { class: 'g1-vs' }, h('div', { class: 'g1-card' + (st && ans !== '&lt;' ? ' won' : '') }, h('div', { class: 'num', html: a.html })), h('div', { class: 'g1-sg', html: st ? ans : '?' }), h('div', { class: 'g1-card' + (st && ans !== '&gt;' ? ' won' : '') }, h('div', { class: 'num', html: b.html }))),
            h('div', { class: 'g1-judge' }, [['&lt;', '오른쪽이 크다'], ['=', '두 수가 같다'], ['&gt;', '왼쪽이 크다']].map(([g, t]) => h('button', { style: { '--c': g === '=' ? GRN : g === '&lt;' ? ORG : BLUE }, class: st ? (g === ans ? 'on' : 'dim') : '', onclick: () => { if (st) return; st = g; if (g === ans) sc++; M.cheer(g === ans ? '정답!' : '아쉬워요', g === ans ? 'good' : 'bad'); draw(); } }, t))));
          if (st) {
            const A = a.dg.split('|'), B = b.dg.split('|'), sa = A[0] + A[1], sb = B[0] + B[1]; let f = 0; while (f < sa.length && sa[f] === sb[f]) f++;
            const row = (S) => h('tr', null, h('td', null, S[0]), h('td', { class: 'p' }, '.'), [...S[1]].map((c, i) => h('td', { class: i + S[0].length === f ? 'hot' : '' }, c)), h('td', { class: 'p' }, '…'));
            root.append(h('div', { class: 'g1-res' }, h('div', { class: 'g1-dig' }, h('table', null, row(A), row(B))), h('div', { style: { textAlign: 'center', fontSize: '1.2rem' }, html: why })), h('div', { class: 'ctrls', style: { justifyContent: 'center' } }, M.btn(k < list.length - 1 ? '다음 ▶' : '결과 보기', () => { k++; st = null; draw(); }, 'primary')));
          }
        }
        draw();
      }

      function nineG() {
        let z = 1, raf = 0, an = 1; const W = 980, H = 250, svg = M.svg(W, H), lay = s('g');
        svg.append(A3.scene('room', { w: W, h: H, ground: H + 12, window: false, wall: '#dcedf8' }), lay);
        const X = (t) => 90 + t * 800, cap = h('div', { class: 'g1-res' }), pf = h('div');
        const nin = (k) => '0.' + '9'.repeat(k), low = (k) => (k ? '0.' + '9'.repeat(k) : '0');
        function draw() {
          M.clear(lay);
          lay.append(D3.shadow(490, 156, 430, 8, .3), s('rect', { x: 50, y: 126, width: 880, height: 24, rx: 12, fill: A3.mat.wood('#d3ab6c'), filter: 'url(#jm-sh)' }), s('rect', { x: 60, y: 129, width: 860, height: 6, rx: 3, fill: '#fff', opacity: .4 }));
          for (let i = 0; i <= 10; i++) lay.append(s('line', { x1: X(i / 10), y1: 116, x2: X(i / 10), y2: 160, stroke: i % 10 ? '#6b4a22' : INK, 'stroke-width': i % 10 ? 2.5 : 4 }));
          T(lay, X(0), 192, low(z - 1), { sz: 24 }); T(lay, X(1), 192, '1', { sz: 28 });
          lay.append(D3.shadow(X(.9), 160, 17, 5, .35), s('circle', { cx: X(.9), cy: 138, r: 18, fill: D3.ball('#e2604a') })); T(lay, X(.9), 100, nin(z), { sz: 24, c: RED });
          lay.append(s('circle', { cx: X(1), cy: 138, r: 18, fill: D3.ball('#2f9e62') }));
          lay.append(s('path', { d: `M${X(.9)},56 V46 H${X(1)} V56`, fill: 'none', stroke: VIO, 'stroke-width': 3 })); T(lay, X(.95), 34, '남은 틈 0.' + '0'.repeat(z - 1) + '1', { sz: 21, c: VIO });
          T(lay, 490, 232, `눈금 한 칸의 크기: 0.${'0'.repeat(z - 1)}1`, { sz: 20, c: SUB });
          lay.setAttribute('transform', `translate(${X(1) * (1 - an)},0) scale(${an},1)`); lay.setAttribute('opacity', an);
          cap.innerHTML = `9를 ${z}개 쓰면 1까지 0.${'0'.repeat(z - 1)}1이 남아요.<small>9를 하나 더 쓸 때마다 틈은 ${fr(1, 10)}로 줄어요. 9가 <b>끝없이</b> 이어지면 남을 수 있는 틈이 하나도 없어요.</small>`;
          M.clear(pf).append(h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '꼬리를 잘라서 확인하기'), h('table', { class: 'g1-sub', html: `<tr><td></td><td>10x</td><td>=</td><td>9</td><td class="l"><span class="g1-cut">.999999…</span></td></tr><tr><td>−</td><td>x</td><td>=</td><td>0</td><td class="l"><span class="g1-cut">.999999…</span></td></tr><tr class="ln"><td></td><td>9x</td><td>=</td><td>9</td><td></td></tr>` }), h('div', { class: 'big', style: { marginTop: '8px' }, html: `x = 1, 곧 ${recur(0, '', '9')} = 1` })));
        }
        const go = (nz) => { if (nz < 1 || nz > 7) { if (nz > 7) M.cheer('확대해도 끝없이 같은 모습이에요', 'info'); return; } z = nz; const t0 = performance.now(); cancelAnimationFrame(raf); const f = (t) => { if (!svg.isConnected) return; an = A3.quiet() ? 1 : .25 + .75 * Math.min(1, (t - t0) / 420); draw(); if (an < 1) raf = requestAnimationFrame(f); }; an = .25; draw(); raf = requestAnimationFrame(f); };
        body.append(h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls' }, M.btn('1 근처를 10배로 확대', () => go(z + 1), 'primary'), M.btn('한 단계 뒤로', () => go(z - 1), 'ghost')), h('div', { class: 'row g1-rw' }, h('div', { class: 'col' }, cap, M.info(`같은 방법으로 ${recur(2, '', '9')} = 3, ${recur(0, '4', '9')} = 0.5예요. 순환마디가 9인 수는 언제나 유한소수나 정수와 같아요.`)), h('div', { class: 'col' }, pf)));
        draw();
      }
      show();
      return () => clearTimeout(tm);
    },
  });

  /* =========================================================
     7. 보스 퀴즈
     ========================================================= */
  M.reg('g2u1a7', {
    unit: U, sec: 3, order: 1, page: 26, kind: 'quiz', title: 'Ⅰ단원 보스 퀴즈',
    scene: { icon: '♛', tag: '단원 마무리', html: '나눗셈 기계, 블록 저울, 순환마디 시계, 끝없는 종이띠를 모두 지나왔어요. 이제 배운 것을 한꺼번에 써 볼 차례예요.', q: '나눗셈을 끝까지 하지 않고도 답을 말할 수 있을까?' },
    concept: `<ul><li>기약분수의 분모 소인수가 2 또는 5뿐이면 유한소수, 2 또는 5 이외의 소인수가 있으면 순환소수</li><li>순환소수는 첫 번째 순환마디의 양 끝의 숫자 위에 점을 찍어 나타내기</li><li>순환소수를 분수로: 소수점 아래 부분이 같은 두 수를 만들어 빼기</li><li>유한소수와 순환소수는 모두 유리수</li></ul>`,
    notes: { ask: ['가장 헷갈린 문제는 무엇이고, 어떤 실수를 했나요?', '유한소수인지 판단하는 순서를 말로 설명해 볼까요?'], err: ['약분하지 않고 분모의 소인수를 살핌', '순환하지 않는 숫자가 앞에 있을 때 띠를 잘못 고름'], min: 15 },
    mount(el) {
      el.append(M.quiz([
        { q: '리본을 똑같이 나누었을 때, 한 사람의 길이가 <b>무한소수</b>로 나타나는 것은?', choices: [`7 m를 8명에게: ${fr(7, 8)} m`, `9 m를 20명에게: ${fr(9, 20)} m`, `5 m를 12명에게: ${fr(5, 12)} m`, `3 m를 25명에게: ${fr(3, 25)} m`], a: 2, ex: `12 = 2<sup>2</sup> × 3이라 소인수 3이 있어요. ${fr(5, 12)} = 0.41666… = ${decOf(5, 12)}` },
        { q: '계산기에 2.3454545…가 나왔어요. 순환마디에 점을 찍어 바르게 나타낸 것은?', choices: [recur(2, '', '345'), recur(2, '3', '45'), recur(2, '34', '5'), recur(2, '', '34')], a: 1, ex: '되풀이되는 가장 짧은 부분은 45예요. 첫 번째 순환마디의 양 끝인 4와 5 위에 점을 찍어요.' },
        { q: `${fr(11, 20)} kg을 디지털 저울에 표시하려고 분모를 100으로 만들어요. 분모와 분자에 똑같이 곱할 수는?`, choices: ['2', '4', '5', '10'], a: 2, ex: `20 = 2<sup>2</sup> × 5이므로 5가 하나 모자라요. ${fr('11 × 5', '20 × 5')} = ${fr(55, 100)} = 0.55` },
        { q: '다음 중 유한소수로 나타낼 수 있는 분수는?', choices: [fr(4, 30), fr(7, 21), fr(5, 18), fr(9, 60)], a: 3, ex: `기약분수로 고치면 ${fr(9, 60)} = ${fr(3, 20)} = ${fr(3, '2<sup>2</sup> × 5')}이므로 0.15예요. 나머지는 ${fr(2, 15)}, ${fr(1, 3)}, ${fr(5, 18)}로 분모에 소인수 3이 남아요.` },
        { q: `분수 ${fr('n', 84)}을 유한소수로 나타낼 수 있을 때, 가장 작은 자연수 n의 값은?`, choices: ['21', '12', '7', '3'], a: 0, ex: '84 = 2<sup>2</sup> × 3 × 7이므로 3과 7이 모두 약분되어야 해요. n은 21의 배수이고, 가장 작은 것은 21이에요.' },
        { q: `${fr(4, 11)} = ${decOf(4, 11)}의 소수점 아래 25째 자리 숫자는?`, choices: ['6', '3', '0', '4'], a: 1, ex: '순환마디 36의 숫자는 2개예요. 25 ÷ 2 = 12 … 1이므로 순환마디의 첫째 숫자인 3이에요.' },
        { q: `x = ${recur(0, '', '47')}을 분수로 나타내려고 해요. 소수점 아래 꼬리가 사라지는 식은?`, choices: ['10x − x', '100x − 10x', '1000x − 100x', '100x − x'], a: 3, ex: `100x = 47.4747…과 x = 0.4747…은 소수점 아래가 같아요. 99x = 47이므로 x = ${fr(47, 99)}` },
        { q: `순환소수 ${recur(0, '4', '7')}을 분수로 바르게 나타낸 것은?`, choices: [fr(43, 90), fr(47, 90), fr(47, 99), fr(43, 99)], a: 0, ex: `100x − 10x = 47.777… − 4.777… = 43, 90x = 43이므로 x = ${fr(43, 90)}` },
        { q: '유리수와 소수에 대한 설명으로 옳은 것은?', wide: true, choices: ['무한소수는 모두 순환소수이다.', '정수가 아닌 유리수는 모두 유한소수로 나타낼 수 있다.', '순환소수는 모두 유리수이다.', '순환소수 중에는 분수로 나타낼 수 없는 것도 있다.'], a: 2, ex: '순환소수는 언제나 분수로 나타낼 수 있으므로 유리수예요. 원주율처럼 되풀이되지 않는 무한소수도 있어요.' },
        { q: `두 친구가 다투고 있어요. ${recur(0, '', '9')}와 1의 크기를 바르게 비교한 것은?`, choices: [`${recur(0, '', '9')} &lt; 1`, `${recur(0, '', '9')} = 1`, `${recur(0, '', '9')} &gt; 1`, '비교할 수 없다'], a: 1, ex: 'x = 0.999…라 하면 10x − x = 9, 9x = 9이므로 x = 1이에요.' },
      ]));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand, P = M.pick;
  const digitAt = (a, b, k) => { let r = a % b, q = 0; for (let i = 0; i < k; i++) { r *= 10; q = Math.floor(r / b); r %= b; } return q; };
  M.genBank[U] = [
    () => { const b = P([7, 11, 13, 27, 37, 41]), a = R(1, b - 1), k = R(20, 60); return M.gcd(a, b) > 1 ? M.genBank[U][0]() : { q: `${fr(a, b)} = ${decOf(a, b)}의 소수점 아래 ${k}째 자리 숫자는?`, n: digitAt(a, b, k) }; },
    () => { const [p, q] = P([[2, 1], [3, 1], [1, 2], [3, 2], [2, 3], [3, 0], [0, 2], [1, 3], [2, 0]]), m = Math.max(p, q), f = Array(p).fill(2).concat(Array(q).fill(5)), a = P([3, 7, 9, 11]); return { q: `${fr(a, facHTML(f))}의 분모를 10의 거듭제곱으로 만들려고 해요. 분모와 분자에 똑같이 곱해야 하는 가장 작은 자연수는?`, n: 2 ** (m - p) * 5 ** (m - q) }; },
    () => { const m = P([3, 7, 9, 11, 13, 21]), t = P([2, 4, 5, 10, 20, 25, 8]); return { q: `분수 ${fr('n', m * t)}을 유한소수로 나타낼 수 있을 때, 가장 작은 자연수 n의 값은?`, n: m }; },
    () => { let a, b; do { a = R(1, 9); b = R(0, 9); } while (a === b); return { q: `x = ${recur(0, '', '' + a + b)}일 때, 100x − x의 값은?`, n: 10 * a + b }; },
    () => { let a, b; do { a = R(1, 8); b = R(1, 8); } while (a === b); return { q: `x = ${recur(0, '' + a, '' + b)}일 때, 100x − 10x의 값은?`, n: 10 * a + b - a }; },
    () => { let k; do { k = R(12, 87); } while (k % 11 === 0); return { q: `순환소수 ${recur(0, '', String(k))}${J(k, '을', '를')} 기약분수로 나타낼 때, 분모는?`, n: 99 / M.gcd(k, 99) }; },
    () => { const [a, b] = P([[2, 7], [5, 11], [3, 13], [4, 27], [8, 37], [9, 41], [5, 6], [7, 12], [5, 22], [7, 15], [10, 33]]); return { q: `${fr(a, b)}${J(a, '을', '를')} 소수로 나타낼 때, 순환마디를 이루는 숫자는 모두 몇 개인가?`, n: expand(a, b).rep.length }; },
  ];
  M.detectCases.push(
    [U, `${fr(21, 60)}을 유한소수로 나타낼 수 있는지 판단하기`, ['60을 소인수분해 하면 60 = 2<sup>2</sup> × 3 × 5', '분모 60의 소인수에는 3이 있다', '따라서 유한소수로 나타낼 수 없다'], 2, '기약분수로 고치기 전의 분모로 결론을 내렸어요. 분자 21과 약분되어 3이 사라져요.', `${fr(21, 60)} = ${fr(7, 20)} = ${fr(7, '2<sup>2</sup> × 5')} = 0.35이므로 유한소수로 나타낼 수 있다`],
    [U, `${recur(0, '2', '5')}를 분수로 나타내기`, ['x = 0.2555…라 하면 100x = 25.555…', '100x − x = 25', `99x = 25이므로 x = ${fr(25, 99)}`], 1, '100x의 꼬리는 .555…이고 x의 꼬리는 .2555…라서 빼도 소수점 아래가 남아요.', `100x − 10x = 25.555… − 2.555… = 23, 90x = 23이므로 x = ${fr(23, 90)}`],
    [U, '2.0434343…을 점을 찍어 나타내기', ['소수점 아래 둘째 자리부터 43이 되풀이된다', '순환마디는 43이다', `따라서 ${recur(2, '', '043')}으로 나타낸다`], 2, '점은 순환마디의 양 끝인 4와 3 위에 찍어요. 0은 되풀이되지 않아요.', recur(2, '0', '43')],
    [U, `${fr(4, 11)}의 소수점 아래 50째 자리 숫자 구하기`, ['4 ÷ 11 = 0.363636…이므로 순환마디는 36', '순환마디의 숫자는 2개이고 50 = 2 × 25', '나누어떨어지므로 순환마디의 마지막 숫자인 6'], -1, '나누어떨어지면 순환마디의 마지막 숫자예요. 모두 맞아요.', '6'],
  );
  M.raidBank.push(
    [U, '다음 중 순환소수로 나타낼 수 있는 분수는?', [fr(5, 14), fr(7, 16), fr(9, 50), fr(6, 24)], 0],
    [U, '3.1262626…을 바르게 나타낸 것은?', [recur(3, '1', '26'), recur(3, '', '126'), recur(3, '', '12'), recur(3, '12', '6')], 0],
    [U, `${recur(0, '', '5')}를 분수로 나타내면?`, [fr(5, 9), fr(1, 2), fr(5, 99), fr(5, 90)], 0],
    [U, `x = ${recur(0, '', '28')}일 때, 100x − x의 값은?`, ['28', '27', '26', '28.28'], 0],
  );
  M.gradeTasks.push({ u: U, q: `순환소수 ${recur(1, '', '27')}을 기약분수로 나타내는 풀이 과정과 답을 쓰시오.`, a: ['주어진 수를 x라 하면 x = 1.272727…', '100x = 127.272727…', '100x − x = 126이므로 99x = 126', `답: ${fr(126, 99)}`],
    c: [['소수점 아래 부분이 같은 두 식을 바르게 만들었다', 2, 1, '100x와 x의 소수점 아래가 27의 되풀이로 같아요.'], ['두 식을 빼서 99x의 값을 바르게 구했다', 2, 1, '127 − 1 = 126이 맞아요. 정수 부분 1도 빠뜨리지 않았지요.'], ['답을 기약분수로 나타냈다', 1, 0, `분자와 분모를 9로 약분해서 ${fr(14, 11)}까지 써야 해요.`]] });
})();
