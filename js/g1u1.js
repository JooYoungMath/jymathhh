/* 1학년 Ⅰ. 소인수분해 */
(function () {
  const { h, s, fr } = M, AR = M.art;
  const winAt = (svg, x, y, r = 120) => svg.isConnected && AR.win(svg, x, y, { r });
  const VIG = (w, hh, y = 0) => s('rect', { x: 0, y, width: w, height: hh, fill: 'url(#ja-vig)' });
  const put = (p, x, y) => { const q = s('g', { transform: `translate(${x},${y})` }); q.append(p); return q; };
  const U = 'g1u1', D3 = M.d3;
  const INK = '#112135', SUB = '#486176', BLUE = '#2f6fd6', ORG = '#d9661f', GRN = '#12905c', RED = '#cf3f34', VIO = '#7a4ff0';
  /* 소인수마다 정해 둔 색 (단원 내내 같다) */
  const PC = { 2: '#4c84e6', 3: '#ec8440', 5: '#2fa56c', 7: '#8a62ee', 11: '#d9548a', 13: '#2b9fb3' };
  const pc = (p) => PC[p] || '#8b7355';

  M.addCss(U, `
    .m1-res { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 18px; font-size: 1.35rem; font-weight: 800; line-height: 1.6; box-shadow: 0 5px 14px rgba(29, 93, 145, .1); }
    .m1-res small { display: block; font-size: 1.08rem; font-weight: 600; color: #384e6c; }
    .m1-msg { font-size: 1.15rem; font-weight: 600; line-height: 1.6; }
    .m1-gap { margin-top: 12px; }
    .m1-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .m1-bin { border-radius: 14px; padding: 10px 14px; background: #fff; border: 2px solid var(--c); min-height: 74px; }
    .m1-bin > b { color: var(--c); font-size: 1.05rem; }
    .m1-bin > div { margin-top: 4px; font-size: 1.2rem; font-weight: 700; line-height: 1.5; }
    .stage .stage-svg.m1-pan { touch-action: pan-y; }
    @keyframes m1pop { from { opacity: 0; transform: translateY(-14px) scale(.6); } to { opacity: 1; transform: none; } }
    .m1-pop { animation: m1pop .4s cubic-bezier(.3, 1.4, .5, 1) both; transform-box: fill-box; transform-origin: center; }
    .m1-tap { cursor: pointer; }
    .m1-tap:hover { filter: brightness(1.07); }
    /* 체 */
    .m1-sieve { display: grid; grid-template-columns: minmax(0, 590px) minmax(0, 1fr); gap: 20px; align-items: start; }
    .m1-net { position: relative; padding: 14px; border-radius: 26px; background: linear-gradient(145deg, #49a1ec, #1b68a3); box-shadow: 0 8px 0 #284c7b, 0 22px 30px rgba(14, 48, 90, .32), inset 0 2px 0 rgba(255, 255, 255, .45); }
    .m1-in { display: grid; grid-template-columns: repeat(10, 1fr); gap: 5px; padding: 9px; border-radius: 16px; background-color: #c8e6fb; background-image: repeating-linear-gradient(0deg, rgba(29, 93, 145, .18) 0 1px, transparent 1px 9px), repeating-linear-gradient(90deg, rgba(29, 93, 145, .18) 0 1px, transparent 1px 9px); box-shadow: inset 0 5px 12px rgba(18, 54, 100, .38); }
    .m1-b { position: relative; aspect-ratio: 1; max-height: 47px; width: 100%; max-width: 47px; margin: auto; border: 0; padding: 0; border-radius: 50%; cursor: pointer; font: inherit; font-weight: 800; font-size: 1.12rem; color: #112135; background: radial-gradient(circle at 35% 28%, #fff, #d2ecfd 48%, #6fb0ec); box-shadow: 0 4px 6px rgba(14, 48, 90, .38), inset 0 -3px 5px rgba(16, 83, 134, .25); transition: transform .45s cubic-bezier(.4, 0, .7, 1), background .3s, box-shadow .3s; }
    .m1-b.out { background: var(--c); color: #fff; opacity: .5; transform: scale(.72); box-shadow: inset 0 4px 7px rgba(0, 0, 0, .45); cursor: default; }
    .m1-b.pr { background: radial-gradient(circle at 35% 28%, #fff7d6, #ffc83c 50%, #bd7b0c); box-shadow: 0 0 0 3px var(--c), 0 5px 8px rgba(14, 48, 90, .4); }
    .m1-log { display: grid; gap: 7px; }
    .m1-log > div { display: flex; align-items: center; gap: 12px; background: #fff; border-radius: 12px; padding: 7px 14px; font-size: 1.1rem; font-weight: 700; box-shadow: 0 3px 8px rgba(29, 93, 145, .12); }
    /* 소인수 블록 */
    .m1-cube { display: inline-grid; place-items: center; width: 42px; height: 42px; border-radius: 9px; color: #fff; font-weight: 900; font-size: 1.35rem; background: linear-gradient(rgba(255, 255, 255, .32), rgba(0, 0, 0, .14)), var(--c); box-shadow: 0 5px 0 rgba(5, 25, 52, .4), 0 9px 12px rgba(5, 25, 52, .2), inset 0 2px 0 rgba(255, 255, 255, .5); margin: 0 3px 7px; text-shadow: 0 1px 2px rgba(0, 0, 0, .35); transition: opacity .25s, transform .25s; }
    .m1-cube.dim { opacity: .42; box-shadow: none; }
    .m1-cube.need { background: #fff; color: #cf3f34; border: 3px dashed #cf3f34; box-shadow: none; text-shadow: none; }
    .m1-bd { display: grid; gap: 10px; }
    .m1-br { display: grid; grid-template-columns: 150px minmax(0, 1fr) 300px; gap: 12px; align-items: center; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 10px 16px; box-shadow: 0 5px 12px rgba(29, 93, 145, .1); }
    .m1-br.made { background: linear-gradient(#eef8ff, #d8effe); border: 2px solid #d9a441; }
    .m1-br .lab { font-size: 1.6rem; font-weight: 900; line-height: 1.2; } .m1-br .lab small { display: block; font-size: 1rem; font-weight: 700; color: #384e6c; }
    .m1-br .cells { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 8px; }
    .m1-br .cell { min-height: 58px; border-radius: 12px; background: rgba(29, 93, 145, .06); padding: 7px 4px 1px; text-align: center; }
    .m1-br .cell .pm { display: flex; gap: 8px; justify-content: center; margin-bottom: 6px; }
    .m1-br .st { font-size: 1.12rem; font-weight: 700; line-height: 1.45; } .m1-br .st.g { color: #0b7a50; } .m1-br .st.r { color: #b8321f; }
    /* 약수표 */
    .m1-tb { overflow-x: auto; }
    .m1-tb table { border-collapse: separate; border-spacing: 6px; margin: 0 auto; }
    .m1-tb th { min-width: 58px; height: 46px; border-radius: 11px; color: #fff; font-size: 1.3rem; font-weight: 900; background: linear-gradient(rgba(255, 255, 255, .28), rgba(0, 0, 0, .14)), var(--c); box-shadow: 0 3px 0 rgba(5, 25, 52, .3); }
    .m1-tb th.x { background: none; box-shadow: none; color: #486176; }
    .m1-tb td { width: 78px; height: 56px; text-align: center; font-size: 1.45rem; font-weight: 900; border-radius: 12px; background: #d6ebf9; box-shadow: inset 0 3px 6px rgba(28, 64, 111, .24); color: #7ea4be; }
    .m1-tb td.on { background: linear-gradient(#fbfdfe, #d6eefe); color: #112135; box-shadow: 0 4px 0 #78befe, 0 8px 12px rgba(29, 93, 145, .2); }
    .m1-tb td.now { outline: 4px solid #7a4ff0; outline-offset: -1px; }
    .m1-ask { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
    .m1-ask > div { background: #fff; border: 2px solid #afd1e8; border-radius: 14px; padding: 9px; text-align: center; font-size: 1.35rem; font-weight: 800; }
    .m1-ask > div.ok { border-color: #12905c; background: #e5f6ec; } .m1-ask > div.no { border-color: #cf3f34; background: #fde9e4; }
    .m1-ask .btn { margin: 6px 3px 0; padding: 5px 13px; font-size: 1rem; }
    @media (max-width: 1000px) { .m1-sieve { grid-template-columns: minmax(0, 1fr); } .m1-br { grid-template-columns: 100px minmax(0, 1fr); } .m1-br .st { grid-column: 1 / -1; } }
    @media (max-width: 640px) {
      .m1-rw > .col { flex: 1 1 100%; max-width: none !important; min-width: 0; }
      .stage .m1-sl .slider { flex-wrap: nowrap; padding: 8px 10px; gap: 6px; } .m1-sl .slider .sl { font-size: .95rem; white-space: nowrap; } .m1-sl .slider .sv { white-space: nowrap; }
      .m1-net { padding: 8px; border-radius: 18px; } .m1-in { gap: 2px; padding: 4px; } .m1-b { font-size: .86rem; }
      .m1-br { grid-template-columns: 62px minmax(0, 1fr); gap: 8px; padding: 8px; } .m1-br .lab { font-size: 1.2rem; } .m1-br .lab small { font-size: .85rem; }
      .m1-cube { width: 28px; height: 28px; font-size: 1rem; border-radius: 7px; margin: 0 1px 6px; } .m1-br .cell .pm { gap: 4px; } .m1-br .btn.round { width: 34px; height: 34px; }
      .m1-tb table { border-spacing: 4px; } .m1-tb th { min-width: 36px; font-size: 1.1rem; } .m1-tb td { width: 56px; height: 46px; font-size: 1.15rem; }
      .m1-ask, .m1-two { grid-template-columns: 1fr 1fr; } .m1-res { font-size: 1.12rem; padding: 10px 12px; }
    }
  `);

  /* ---------- 공통 계산과 표기 ---------- */
  /* 읽는 소리에 맞는 조사 (자연수의 마지막 자리) */
  const J = (n, a, b) => { const e = String(n).slice(-1); if (a === '으로') return '036'.includes(e) ? '으로' : '로'; return '013678'.includes(e) ? a : b; };
  const factor = (n) => { const o = []; for (let p = 2; n > 1; p++) while (n % p === 0) { o.push(p); n /= p; } return o; };
  const exps = (n) => { const m = {}; factor(n).forEach((p) => (m[p] = (m[p] || 0) + 1)); return m; };
  const pw = (p, e) => p + (e > 1 ? `<sup>${e}</sup>` : '');
  const mapHTML = (m) => Object.keys(m).filter((p) => m[p] > 0).map((p) => pw(p, m[p])).join(' × ') || '1';
  const facHTML = (n) => mapHTML(exps(n));
  const divs = (n) => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; };
  const isP = (n) => n > 1 && factor(n).length === 1;
  const lcm = (a, b) => a / M.gcd(a, b) * b;
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 20, 'font-weight': o.w || 800, fill: o.c || INK, text: t }); if (o.pe) e.setAttribute('pointer-events', 'none'); g.append(e); return e; };
  const chipsRow = (label, list, cur, html, pick) => h('div', { class: 'ctrls', style: { marginTop: 0 } }, h('b', null, label), ...list.map((x, i) => h('button', { class: 'btn sm' + (i === cur ? ' primary' : ''), html: `<span>${html(x)}</span>`, onclick: () => pick(i) })));
  const cubeEl = (p, cls = '') => h('span', { class: 'm1-cube ' + cls, style: { '--c': pc(p) } }, p);
  /* 슬라이더와 −, + 단추를 함께 */
  function slPlus(o) {
    const sl = M.slider(o); let lo = o.min, hi = o.max;
    const step = (d) => { const v = sl.get() + d; if (v < lo || v > hi) return; sl.set(v); o.onInput(v); };
    const el = h('div', { class: 'm1-sl', style: { display: 'flex', gap: '8px', alignItems: 'center', flex: '1', minWidth: 0 } }, h('button', { class: 'btn round', 'aria-label': '하나 줄이기', onclick: () => step(-1) }, '−'), sl.el, h('button', { class: 'btn round', 'aria-label': '하나 늘리기', onclick: () => step(1) }, '+'));
    return { el, get: sl.get, set: sl.set, range: (a, b) => { lo = a; hi = b; sl.input.min = a; sl.input.max = b; } };
  }

  /* =========================================================
     1. 직사각형 상자와 약수 탑
     ========================================================= */
  /* 마카롱: 위 과자, 물결 모양 발, 크림, 아래 과자 (반지름 50 기준) */
  const wavy = (y, d) => { let p = `M-48,${y}`; for (let k = 0; k < 8; k++) p += ` q3,${d} 6,${d * .9} t6,${-d * .9}`; return p + ` L48,${y - 6} H-48 Z`; };
  function macaron(cx, cy, r, c) {
    const g = s('g', { transform: `translate(${cx},${cy}) scale(${r / 50})` }), dk = M.mixColor(c, '#7a3b1e', .26), lt = M.mixColor(c, '#ffffff', .3);
    g.append(s('ellipse', { cx: 6, cy: 38, rx: 52, ry: 13, fill: '#4a2a10', opacity: .3 }), s('path', { d: 'M-47,10 C-48,34 -27,43 0,43 C27,43 48,34 47,10 Z', fill: D3.face(dk) }), s('path', { d: wavy(13, 7), fill: M.mixColor(c, '#7a3b1e', .1) }),
      s('rect', { x: -44, y: -7, width: 88, height: 18, rx: 8, fill: D3.face('#fff4dc') }), s('path', { d: 'M-42,8 Q0,14 42,8', stroke: '#b98a4a', 'stroke-width': 2.4, fill: 'none', opacity: .4 }),
      s('path', { d: wavy(-5, 8), fill: lt }), s('path', { d: 'M-48,-8 C-51,-36 -29,-47 0,-47 C29,-47 51,-36 48,-8 Q0,-1 -48,-8 Z', fill: D3.ball(c) }), s('path', { d: 'M-34,-24 Q-26,-38 -4,-40', stroke: '#fff', 'stroke-width': 6.5, 'stroke-linecap': 'round', fill: 'none', opacity: .72 }));
    return g;
  }
  /* 가게 진열대: 따뜻한 불빛, 유리 선반, 뒤에 흐릿하게 놓인 케이크 */
  function showcase(W, H) {
    const g = s('g'), back = s('g', { opacity: .42, filter: 'url(#ja-haze)' });
    g.append(AR.scene('room', { w: W, h: 310, ground: 292, window: false, wall: '#dff0fa' }), s('rect', { x: 0, y: 312, width: W, height: H - 312, fill: AR.lin('m1case', [[0, '#fff6df'], [.55, '#ffe9c2'], [1, '#e9c48c']]) }));
    [40, 940].forEach((x) => g.append(s('ellipse', { cx: x + (x < 100 ? 200 : -200), cy: 316, rx: 260, ry: 80, fill: 'url(#ja-sun)', opacity: .75 })));
    for (let k = 0; k < 9; k++) { const x = 66 + k * 106, c = ['#f7b7c5', '#c79a6b', '#bfe0c4', '#f8dc94', '#cbb8ee'][k % 5], tall = k % 3 === 1 ? 46 : 32; back.append(s('rect', { x: x - 30, y: 402 - tall, width: 60, height: tall, rx: 7, fill: D3.face(c) }), s('path', { d: `M${x - 30},${402 - tall + 9} q7,13 15,0 q7,13 15,0 q7,13 15,0 q7,13 15,0 v-6 q0,-8 -8,-8 h-44 q-8,0 -8,8 Z`, fill: '#fff' }), s('circle', { cx: x, cy: 392 - tall, r: 6, fill: D3.ball('#e14a4a'), 'data-d3': 1 }), s('rect', { x: x - 38, y: 402, width: 76, height: 5, rx: 2.5, fill: '#fff' }), s('rect', { x: x - 4, y: 407, width: 8, height: 14, fill: '#e7eef4' })); }
    g.append(back, s('rect', { x: 0, y: 422, width: W, height: 8, fill: AR.mat.metal('#c9d8e4') }), s('rect', { x: 0, y: 430, width: W, height: 6, fill: '#5a3514', opacity: .2 }), s('rect', { x: 10, y: 432, width: W - 20, height: 31, rx: 8, fill: AR.mat.paper('#fffaf0') }));
    g.append(s('path', { d: `M60,312 H190 L70,430 H-60 Z M230,312 H262 L142,430 H110 Z M700,312 H800 L680,430 H580 Z`, fill: '#fff', opacity: .22 }));
    /* 계산대 윗면과 나무 틀 */
    g.append(s('rect', { x: 0, y: 290, width: W, height: 13, fill: '#fbfdff' }), s('rect', { x: 0, y: 302, width: W, height: 11, fill: AR.mat.wood('#c08a52') }), s('rect', { x: 0, y: 313, width: W, height: 7, fill: '#3b2008', opacity: .16 }), s('rect', { x: 0, y: H - 12, width: W, height: 12, fill: AR.mat.wood('#a8743f') }), s('rect', { x: 0, y: 312, width: 9, height: H - 312, fill: AR.mat.wood('#b57f48', 'v') }), s('rect', { x: W - 9, y: 312, width: 9, height: H - 312, fill: AR.mat.wood('#a06c39', 'v') }));
    return g;
  }
  M.reg('g1u1a1', {
    unit: U, sec: 0, order: 1, page: 12, kind: 'op', title: '마카롱 상자: 한 줄로만 담기는 수',
    scene: {
      icon: '▦', tag: '디저트 가게 포장대',
      html: '마카롱을 <b>빈칸 없이</b> 직사각형 상자에 담으려고 해요. 개수에 따라 상자 모양을 여러 가지로 고를 수 있는 날도 있고, 긴 상자 하나밖에 못 쓰는 날도 있어요. 방향만 돌린 상자는 같은 모양으로 봐요.',
      q: '마카롱이 많을수록 만들 수 있는 상자 모양도 많아질까?',
    },
    concept: `<ul><li><b>소수</b>: 1보다 큰 자연수 중에서 1과 자기 자신만을 약수로 갖는 수. 예) 2, 3, 5, 7</li>
      <li><b>합성수</b>: 1보다 큰 자연수 중에서 소수가 아닌 수. 예) 4, 6, 8, 9</li>
      <li><b>1</b>은 소수도 아니고 합성수도 아니에요.</li>
      <li>소수의 약수는 2개예요. 그래서 상자 모양이 1 × (자기 자신) 하나뿐이에요.</li>
      <li>0.2 같은 소수(小數)와 2, 3, 5 같은 소수(素數)는 소리만 같고 뜻이 다른 말이에요.</li></ul>`,
    notes: { ask: ['상자의 가로, 세로에 놓인 개수는 원래 수와 어떤 관계인가요?', '1도 상자 모양이 하나뿐인데, 왜 소수라고 하지 않을까요?', '짝수이면서 소수인 수는 몇 개인가요? 까닭은 무엇인가요?'], err: ['홀수는 모두 소수라고 생각함 (9, 15, 21, 27)', '1을 소수에 넣음'], min: 12 },
    mount(el) {
      let n = 12, rows = 1, found, done, guess = null;
      const tower = {};
      const W = 980, H = 478, svg = M.svg(W, H, 'm1-pan'), lay = s('g'), tw = s('g');
      const clerk = AR.PEOPLE.seoa({ h: 172, pose: 'pointL', look: -.7 }), cg = put(clerk, 902, 296); let fresh = 0;
      svg.append(showcase(W, H), cg, lay, tw);
      const msg = h('div', { class: 'infobox m1-msg' }), bins = h('div', { class: 'm1-two' }), gs = h('div', { class: 'seg' });
      const ways = (k) => divs(k).filter((d) => d * d <= k);
      const COL = ['#f3a6b4', '#a9d8b0', '#f5d487', '#bba7ec', '#f2b98a'];
      const sN = slPlus({ label: '마카롱', min: 1, max: 30, value: n, fmt: (v) => v + '개', onInput: (v) => { n = v; load(); } });
      const sR = slPlus({ label: '줄 수', min: 1, max: 6, value: 1, fmt: (v) => v + '줄', onInput: (v) => { rows = Math.min(v, n); if (rows !== v) sR.set(rows); look(); } });
      const drawG = () => { M.clear(gs); [['one', '한 가지뿐'], ['many', '두 가지 이상']].forEach(([k, t]) => gs.append(h('button', { class: 'segb' + (guess === k ? ' on' : ''), onclick: () => { if (done) return; guess = k; drawG(); } }, t))); };
      function load() { clerk.pose('pointL').face('smile'); rows = 1; sR.set(1); found = new Set(); done = false; guess = null; drawG(); look(); }
      function look() {
        const fit = n % rows === 0, c = n / rows;
        if (fit && rows <= c) { found.add(rows); msg.innerHTML = `${n} = ${rows} × ${c}, 빈칸 없이 담겼어요. 이 상자에서 ${n}의 약수 ${rows === c ? rows : rows + ', ' + c}${J(c, '을', '를')} 찾았어요.`; }
        else if (fit) msg.innerHTML = `${rows} × ${c}${J(c, '은', '는')} ${c} × ${rows} 상자를 돌린 것과 같은 모양이에요.`;
        else msg.innerHTML = `${rows}줄로는 빈칸이 생겨요. ${rows}${J(rows, '은', '는')} ${n}의 약수가 아니에요.`;
        draw();
      }
      function judge() {
        if (done) return;
        const w = ways(n);
        if (found.size < w.length) { msg.innerHTML = '아직 찾지 못한 상자 모양이 있어요. 줄 수를 하나씩 늘려 봐요.'; M.cheer('더 있어요', 'bad'); return; }
        done = true; tower[n] = w.length;
        const ds = divs(n).join(', '), k = w.length === 1 ? 'one' : 'many';
        msg.innerHTML = (n === 1 ? '1의 약수는 1 하나뿐이에요. 그래서 1은 소수도 합성수도 아니에요.' : `${n}의 약수: ${ds}. ` + (k === 'one' ? `1과 자기 자신뿐이니까 ${n}${J(n, '은', '는')} <b>소수</b>예요.` : `1과 자기 자신 말고도 약수가 있으니까 ${n}${J(n, '은', '는')} <b>합성수</b>예요.`)) + (guess ? (guess === k ? ' 예상이 맞았어요.' : ' 예상과는 달랐네요.') : '');
        M.cheer(k === 'one' ? '상자 모양은 하나!' : `상자 모양 ${w.length}가지!`); fresh = n; draw(); clerk.pose('cheer').face('happy'); winAt(svg, 40 + (n - 1) * 31.3, 392, 90);
      }
      function draw() {
        M.clear(lay);
        const c = Math.ceil(n / rows); cg.style.display = Math.min(860 / c, 208 / rows, 66) * c > 660 ? 'none' : ''; const miss = c * rows - n, cell = Math.min(860 / c, 208 / rows, 66), bw = c * cell, bh = rows * cell, x0 = 490 - bw / 2, y0 = 160 - bh / 2, okk = miss === 0;
        T(lay, 490, 30, okk ? `${rows} × ${c} 상자` : `${rows}줄로 놓으면 빈칸 ${miss}개`, { sz: 23, c: okk ? GRN : RED });
        lay.append(D3.shadow(490, y0 + bh + 24, bw / 2 + 22, 9, .3), s('rect', { x: x0 - 14, y: y0 - 14, width: bw + 28, height: bh + 34, rx: 14, fill: '#9a6a3c' }), s('rect', { x: x0 - 14, y: y0 - 14, width: bw + 28, height: bh + 28, rx: 14, fill: D3.face('#d7a769'), filter: 'url(#jm-sh)' }), s('rect', { x: x0 - 5, y: y0 - 5, width: bw + 10, height: bh + 10, rx: 8, fill: '#6f4a26' }), s('rect', { x: x0 - 5, y: y0 - 1, width: bw + 10, height: bh + 6, rx: 8, fill: AR.mat.paper('#fdf1e3') }), s('rect', { x: x0 - 5, y: y0 - 1, width: bw + 10, height: 9, rx: 4, fill: '#4a2a10', opacity: .18 }));
        for (let i = 0; i < c * rows; i++) {
          const rr = Math.floor(i / c), cx = x0 + (i % c + .5) * cell, cy = y0 + (rr + .5) * cell, r = cell * .39;
          if (i >= n) { lay.append(s('circle', { cx, cy, r: r * .92, fill: '#fde2dc', stroke: RED, 'stroke-width': 2.5, 'stroke-dasharray': '5 4', 'data-d3': 1 })); continue; }
          lay.append(macaron(cx, cy, r * 1.12, COL[rr % 5]));
        }
        /* 1부터 30까지의 상자 탑 */
        M.clear(tw);
        T(tw, 24, 334, '상자 모양의 수만큼 쌓은 탑', { sz: 19, c: '#5a3a14', a: 'start' });
        for (let k = 1; k <= 30; k++) {
          const x = 27 + (k - 1) * 31.3, t = tower[k];
          if (k === n) tw.append(s('rect', { x: x - 3, y: 432, width: 31, height: 30, rx: 8, fill: '#112135' }));
          T(tw, x + 12.5, 453, k, { sz: 17, c: k === n ? '#ffe9b0' : '#4a2f10' });
          tw.append(s('rect', { x: x - 1, y: 424, width: 27, height: 4, rx: 2, fill: '#8a5f2f' }));
          for (let j = 0; j < (t || 0); j++) { const q = s('g'); q.append(D3.box(x + 1, 406 - j * 20, 20, 17, 7, k === 1 ? '#91a0ad' : t === 1 ? '#f0b429' : '#5b8fe0'), s('rect', { x: x + 9, y: 406 - j * 20, width: 4, height: 17, fill: '#fff', opacity: .75 })); tw.append(q); if (k === fresh) AR.drop(q, { h: 70, delay: j * 110, ms: 520 }); }
        }
        fresh = 0;
        const ls = (f) => Object.keys(tower).map(Number).filter(f).join(', ');
        M.clear(bins).append(h('div', { class: 'm1-bin', style: { '--c': '#b57a08' } }, h('b', null, '1층 탑: 소수'), h('div', null, ls((k) => k > 1 && tower[k] === 1) || '아직 없어요')), h('div', { class: 'm1-bin', style: { '--c': BLUE } }, h('b', null, '2층 이상인 탑: 합성수'), h('div', null, ls((k) => tower[k] > 1) || '아직 없어요')));
      }
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, h('b', null, '상자 모양은?'), gs, M.btn('다 찾았어요', judge, 'primary'), M.btn('탑 모두 세우기', () => { for (let k = 1; k <= 30; k++) tower[k] = ways(k).length; msg.innerHTML = '1층짜리 노란 탑이 소수예요. 노란 탑 사이의 간격에서 규칙을 찾을 수 있나요? 1은 약수가 1개라서 회색이에요.'; draw(); }, 'ghost'), M.btn('탑 비우기', () => { for (const k in tower) delete tower[k]; load(); }, 'ghost')),
        h('div', { class: 'svgbox' }, svg), h('div', { class: 'row m1-rw m1-gap' }, h('div', { class: 'col' }, sN.el, sR.el), h('div', { class: 'col' }, msg)), h('div', { class: 'm1-gap' }, bins));
      load();
    },
  });

  /* =========================================================
     2. 에라토스테네스의 체
     ========================================================= */
  M.reg('g1u1a2', {
    unit: U, sec: 0, order: 2, page: 13, kind: 'op', title: '구슬 체로 거르기: 끝까지 남는 수',
    scene: {
      icon: '◍', tag: '수 구슬 거르기',
      html: '번호가 적힌 구슬이 체 위에 가득 있어요. 남은 구슬 중 <b>1보다 큰 가장 작은 수</b>에 동그라미를 하고, 그 수의 배수를 손으로 떨어뜨려요. 고대 그리스의 수학자 에라토스테네스가 생각해 낸 방법이에요.',
      q: '몇의 배수까지 걸러야 소수만 남을까?',
    },
    concept: `<ol><li>1은 소수가 아니므로 지워요.</li><li>2는 남기고, 나머지 2의 배수를 모두 지워요.</li><li>3은 남기고, 나머지 3의 배수를 모두 지워요.</li><li>남은 수 중에서 처음 수를 남기고 그 수의 배수를 지우는 일을 되풀이해요.</li></ol>
      <p>지운 수는 1과 자기 자신이 아닌 약수를 가지므로 합성수예요. 끝까지 남은 수가 소수예요. 1부터 50까지의 소수는 15개, 1부터 100까지의 소수는 25개예요.</p>`,
    notes: { ask: ['2는 남기고 나머지 2의 배수를 지우는 까닭은 무엇인가요?', '5의 배수를 거를 때 처음으로 새로 떨어지는 수가 10이 아니라 25인 까닭은 무엇인가요?', '100까지 거를 때 11의 배수는 왜 새로 떨어지는 것이 없을까요?'], err: ['2, 3, 5 자신까지 지움', '51, 57, 91을 소수로 남겨 둠'], min: 13 },
    mount(el) {
      let N = 50, out, mark, phase, p, log, fresh;
      const net = h('div', { class: 'm1-in' }), msg = h('div', { class: 'infobox m1-msg' }), logEl = h('div', { class: 'm1-log' }), side = h('div', { class: 'col' }), btns = h('div', { class: 'ctrls', style: { margin: 0 } }), res = h('div', { class: 'm1-res' });
      let bs = [];
      const say = (t) => (msg.innerHTML = t);
      const left = () => { const o = []; for (let k = 2; k <= N; k++) if (!out[k]) o.push(k); return o; };
      const need = () => left().filter((k) => k > p && k % p === 0);
      function start() {
        out = {}; mark = {}; log = []; fresh = []; phase = 'one'; p = 0;
        M.clear(net); bs = [null]; for (let k = 1; k <= N; k++) { const b = h('button', { class: 'm1-b', onclick: () => tap(k) }, k); bs.push(b); net.append(b); }
        say('먼저 소수가 아닌 <b>1</b>을 눌러 떨어뜨려요.'); draw();
      }
      function endSift() { log.push([p, fresh.slice()]); const f = fresh; phase = 'pick'; say((f.length ? `${p}의 배수를 다 걸렀어요. 새로 떨어진 수는 ${f.length}개이고, 그중 가장 작은 수는 ${Math.min(...f)}${J(Math.min(...f), '이에요', '예요')}.` : `${p}의 배수는 앞에서 이미 모두 떨어졌어요. 새로 거를 것이 없어요.`) + ' 다음에 남길 수를 눌러요. 남은 수가 모두 소수라고 생각하면 [모두 소수예요]를 눌러요.'); }
      function drop(k) { out[k] = p || 1; fresh.push(k); }
      function tap(k) {
        const b = bs[k];
        if (phase === 'end') return;
        if (out[k]) { say(k === 1 ? '1은 소수가 아니라서 이미 떨어졌어요.' : `${k}${J(k, '은', '는')} ${out[k]}의 배수라서 이미 떨어졌어요.`); return; }
        if (phase === 'one') { if (k !== 1) { M.shake(b); say('약수가 1개뿐인 수부터 떨어뜨려요. 어떤 수일까요?'); return; } out[1] = 1; phase = 'pick'; say('이제 남은 구슬 중 가장 작은 수를 눌러 동그라미를 해요.'); }
        else if (phase === 'pick') {
          const c = left().find((x) => !mark[x]);
          if (k !== c) { M.shake(b); say(mark[k] ? `${k}${J(k, '은', '는')} 이미 동그라미를 한 소수예요.` : `${k}보다 작으면서 아직 동그라미를 하지 않은 수가 남아 있어요.`); return; }
          p = k; mark[k] = 1; fresh = []; phase = 'sift';
          if (!need().length) endSift(); else say(`${p}${J(p, '은', '는')} 소수니까 남겨요. 이제 나머지 <b>${p}의 배수</b>를 하나씩 눌러 떨어뜨려요.`);
        } else {
          if (k === p) { M.shake(b); say(`${p} 자신은 1과 ${p}만 약수로 가지니까 남겨요.`); return; }
          if (k % p) { M.shake(b); say(`${k}${J(k, '은', '는')} ${p}의 배수가 아니에요. ${k} ÷ ${p}의 나머지는 ${k % p}${J(k % p, '이에요', '예요')}.`); return; }
          drop(k); if (!need().length) endSift(); else say(`${k} = ${p} × ${k / p}, 떨어뜨렸어요. ${p}의 배수가 아직 남아 있어요.`);
        }
        draw();
      }
      function claim() {
        if (phase !== 'pick' && phase !== 'sift') return;
        const c = left().find((k) => !isP(k));
        if (c) { const d = divs(c)[1]; M.shake(net); M.cheer('아직 아니에요', 'bad'); say(`아직 합성수가 섞여 있어요. 예를 들어 ${c} = ${d} × ${c / d}${J(c / d, '이에요', '예요')}.`); return; }
        phase = 'end'; left().forEach((k) => (mark[k] = 1)); const q = log.filter((x) => x[1].length).pop()[0];
        say(`맞아요. ${q}의 배수까지만 걸러도 소수만 남아요. 남은 구슬이 1부터 ${N}까지의 소수예요.`); M.cheer(`소수 ${left().length}개를 모두 찾았어요!`); draw(); if (!AR.quiet()) left().forEach((k, q) => bs[k].animate && bs[k].animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.12)', easing: 'ease-in' }, { transform: 'translateY(2px) scale(1.06,.92)' }, { transform: 'none' }], { duration: 480, delay: q * 45, easing: 'ease-out' }));
      }
      function draw() {
        for (let k = 1; k <= N; k++) { const b = bs[k]; b.className = 'm1-b' + (out[k] ? ' out' : mark[k] ? ' pr' : ''); b.style.setProperty('--c', out[k] ? (k === 1 ? '#788590' : pc(out[k])) : pc(k)); b.setAttribute('aria-label', k + (out[k] ? ', 떨어진 구슬' : mark[k] ? ', 소수' : '')); }
        M.clear(logEl).append(...log.map(([q, f]) => h('div', null, cubeEl(q), h('span', { html: f.length ? `새로 떨어진 수 <b>${f.length}개</b><br>가장 작은 수 ${Math.min(...f)} = ${q} × ${Math.min(...f) / q}` : '새로 떨어진 수가 없어요' }))));
        const l = left();
        res.innerHTML = phase === 'end' ? `소수 ${l.length}개<small>${l.join(', ')}</small>` : `체 위에 남은 구슬 ${l.length + (out[1] ? 0 : 1)}개<small>동그라미 한 소수: ${Object.keys(mark).join(', ') || '아직 없어요'}</small>`;
        M.clear(btns).append(phase === 'sift' ? M.btn(`${p}의 배수 한꺼번에`, () => { need().forEach(drop); endSift(); draw(); }) : null, phase === 'pick' || phase === 'sift' ? M.btn('모두 소수예요', claim, 'primary') : null, M.btn('처음부터', start, 'ghost'));
      }
      side.append(msg, btns, res, logEl);
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, h('b', null, '구슬 번호'), M.seg([{ label: '1부터 50까지', value: 50 }, { label: '1부터 100까지', value: 100 }], N, (v) => { N = v; start(); })), h('div', { class: 'm1-sieve' }, h('div', { class: 'm1-net' }, net), side));
      start();
    },
  });

  /* =========================================================
     3. 소수 블록 공장
     ========================================================= */
  M.reg('g1u1a3', {
    unit: U, sec: 1, order: 1, page: 17, kind: 'op', title: '소수 블록 공장: 어디부터 쪼개도 될까?',
    scene: {
      icon: '◫', tag: '블록 해체 공장',
      html: '수 블록이 들어오면 <b>두 자연수의 곱</b>으로 쪼개는 공장이에요. 더 쪼갤 수 없는 블록은 아래 상자로 내려가요. 작업반마다 처음 쪼개는 방법이 달라서 다투는 중이에요.',
      q: '처음에 다르게 쪼개면 마지막에 남는 블록도 달라질까?',
    },
    concept: `<ul><li>같은 수를 여러 번 곱할 때는 <b>거듭제곱</b>으로 나타내요. 2 × 2 × 2 = 2<sup>3</sup>에서 2가 <b>밑</b>, 3이 <b>지수</b>예요. 2<sup>1</sup> = 2로 정해요.</li>
      <li><b>소인수</b>: 어떤 자연수의 약수 중에서 소수인 것</li>
      <li><b>소인수분해</b>: 어떤 자연수를 그 수의 소인수들만의 곱으로 나타내는 것</li>
      <li>소인수분해 한 결과는 곱하는 순서를 생각하지 않으면 <b>오직 한 가지뿐</b>이에요. 보통 작은 소인수부터 차례대로 쓰고, 같은 소인수의 곱은 거듭제곱으로 나타내요.</li></ul>`,
    notes: { ask: ['블록을 더 쪼갤 수 있는지 없는지 어떻게 알아보았나요?', '1을 소수로 정한다면 소인수분해 한 결과가 한 가지뿐일까요?', '2<sup>3</sup>과 2 × 3은 어떻게 다른가요?'], err: ['4 × 9처럼 합성수를 남긴 채 끝냄', '2 × 2 × 2를 2 × 3이나 3<sup>2</sup>으로 씀', '소인수를 답할 때 2, 3 대신 2<sup>2</sup>, 3<sup>2</sup>이라고 씀'], min: 13 },
    mount(el) {
      const NS = [24, 36, 60, 72, 84, 90, 100, 120, 126];
      let i = 0, root, sel, lines, guess = null; const hist = {};
      const W = 980, H = 492, svg = M.svg(W, H, 'm1-pan'), lay = s('g');
      const worker = AR.PEOPLE.doyun({ h: 104, look: -.6, pose: 'pointL' });
      svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: AR.mat.brick('#e3bf94') }), s('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff6e4', opacity: .74 }), AR.wallDeco(0, 0, W, 380, 'factory'), s('rect', { x: 0, y: 372, width: W, height: 120, fill: AR.mat.wood('#d3a672') }), s('rect', { x: 0, y: 372, width: W, height: 120, fill: '#fff3da', opacity: .3 }), VIG(W, H));
      svg.append(D3.shadow(914, 138, 56, 6, .25), D3.box(866, 130, 100, 12, 10, '#f0b429'), s('path', { d: 'M876,142 v262 M956,142 v262', stroke: '#8fa1b0', 'stroke-width': 6, opacity: .35 }), put(worker, 918, 130));
      svg.append(lay);
      const top = h('div'), pan = h('div', { class: 'ctrls' }), msg = h('div', { class: 'infobox m1-msg' }), out = h('div', { class: 'col' }), gs = h('div', { class: 'seg' });
      const leaves = (t) => (t.k ? t.k.flatMap(leaves) : [t]);
      const sig = (t) => t.v + (t.k ? '(' + t.k.map(sig).sort().join(',') + ')' : '');
      const line = () => { const l = leaves(root).map((x) => x.v); return l.join(' × '); };
      const drawG = () => { M.clear(gs); [['same', '같을 거예요'], ['diff', '다를 거예요']].forEach(([k, t]) => gs.append(h('button', { class: 'segb' + (guess === k ? ' on' : ''), onclick: () => { guess = k; drawG(); } }, t))); };
      function load(k) { worker.pose('pointL').face('smile'); i = k; root = { v: NS[k] }; sel = root; lines = [String(NS[k])]; msg.innerHTML = '블록을 누르고, 아래에서 쪼개는 방법을 골라요.'; draw(); }
      function split(a, b) {
        if (!sel) return;
        if (a === 1) { msg.innerHTML = `1 × ${b}${J(b, '으로', '로')} 쪼개면 ${b} 블록이 그대로 남아요. 이렇게는 아무리 해도 끝나지 않아요.`; M.cheer('그대로예요', 'info'); return; }
        sel.k = [{ v: a, n: 1 }, { v: b, n: 1 }]; lines.push(line());
        sel = leaves(root).find((t) => !isP(t.v)) || null;
        if (sel) msg.innerHTML = `아직 소수가 아닌 블록이 있어요. 테두리가 켜진 ${sel.v} 블록을 쪼개 봐요. 다른 블록을 눌러 골라도 돼요.`;
        else {
          const N = NS[i], L = (hist[N] = hist[N] || []), g = sig(root), old = L.some((x) => x.g === g);
          if (!old) L.push({ g, t: lines.slice() });
          if (L.length === 1) { msg.innerHTML = `모두 소수 블록이 되었어요. <b>${N} = ${facHTML(N)}</b>. [다른 순서로 다시]를 눌러 결과가 달라지는지 확인해 봐요.`; M.cheer('소인수분해 완성!'); }
          else if (old) { msg.innerHTML = '아까와 같은 방법으로 쪼갰어요. 처음에 다른 곱을 골라 봐요.'; M.cheer('같은 방법이에요', 'info'); }
          else { msg.innerHTML = `쪼갠 순서는 달라도 마지막 블록은 똑같아요. (<b>${N} = ${facHTML(N)}</b>)${guess ? (guess === 'same' ? ' 예상이 맞았어요.' : ' 예상과는 달랐네요.') : ''}`; M.cheer('순서가 달라도 결과는 하나!'); }
        }
        if (!sel) { const odd = guess === 'diff' && (hist[NS[i]] || []).length > 1; worker.pose(odd ? 'up' : 'cheer').face(odd ? 'wow' : 'happy'); } draw(); if (!sel) winAt(svg, 490, 430, 200); [root].forEach(function f(t) { t.n = 0; (t.k || []).forEach(f); });
      }
      const belt = () => { const b = s('g', { 'pointer-events': 'none' }); b.append(D3.shadow(490, 366, 330, 9, .22), ...[250, 730].map((x) => s('rect', { x: x - 11, y: 316, width: 22, height: 50, fill: D3.cyl('#b98a5a') })), s('rect', { x: 180, y: 272, width: 620, height: 46, rx: 23, fill: D3.face('#8b6a4a') }), s('rect', { x: 180, y: 264, width: 620, height: 12, rx: 6, fill: '#c89a68' }), ...[214, 306, 398, 490, 582, 674, 766].map((x) => s('circle', { cx: x, cy: 296, r: 14, fill: D3.ball('#e8c48e'), 'data-d3': 1 }))); return b; };
      function draw() {
        M.clear(lay);
        const lv = leaves(root), n = lv.length, sw = Math.min(180, 920 / n), x0 = 490 - n * sw / 2; let c = 0;
        (function place(t, d) { t.d = d; if (t.k) { t.k.forEach((q) => place(q, d + 1)); t.x = (t.k[0].x + t.k[1].x) / 2; } else t.x = x0 + (c++ + .5) * sw; })(root, 0);
        const yy = (d) => 20 + d * 74, bw = (v) => (v > 99 ? 76 : v > 9 ? 62 : 48);
        /* 가지가 적을 때는 크게 보여 준다 */
        const solo = !root.k, deep = (function dp(t) { return t.k ? 1 + Math.max(...t.k.map(dp)) : 0; })(root), kz = Math.max(1, Math.min(1.75, 366 / (deep * 74 + 62), 740 / (n * sw))), host = s('g', { transform: solo ? 'translate(490,128) scale(3) translate(-490,-20)' : `translate(490,${20 + (kz - 1) * 18}) scale(${kz.toFixed(3)}) translate(-490,-20)` });
        (function link(t) { if (!t.k) return; t.k.forEach((q) => { const y1 = yy(t.d) + 44, y2 = yy(q.d) - 4, m = (y1 + y2) / 2, d = `M${t.x},${y1} V${m} H${q.x} V${y2}`; host.append(s('path', { d, fill: 'none', stroke: '#6f7f86', 'stroke-width': 9, 'stroke-linejoin': 'round' }), s('path', { d, fill: 'none', stroke: '#c3d0d4', 'stroke-width': 3.5, 'stroke-linejoin': 'round', transform: 'translate(-1,-1)' })); link(q); }); })(root);
        /* 아직 쪼개지 않은 블록은 벨트 한가운데에 크게 놓는다 */
        if (solo) lay.append(belt());
        (function node(t) {
          const pr = isP(t.v), w = bw(t.v), y = yy(t.d), g = s('g', { class: (t.n ? 'm1-pop ' : '') + (t.k ? '' : 'm1-tap') });
          if (t === sel) g.append(s('rect', { x: t.x - w / 2 - 8, y: y - 15, width: w + 26, height: 67, rx: 12, fill: '#fff3c4', stroke: '#e09a1a', 'stroke-width': 4 }));
          g.append(D3.box(t.x - w / 2, y, w, 44, 11, t.k ? '#a9b5bf' : pr ? pc(t.v) : '#a9743d'), s('rect', { x: t.x - w / 2 + 4, y: y + 4, width: w - 8, height: 12, rx: 4, fill: '#fff', opacity: .25 }));
          T(g, t.x, y + 32, t.v, { sz: 27, c: t.k ? '#f8fbfd' : '#fff', w: 900 });
          if (!t.k) M.keyClick(g).addEventListener('click', () => { if (pr) { msg.innerHTML = `${t.v}${J(t.v, '은', '는')} 소수라서 더 쪼갤 수 없어요.`; return; } sel = t; msg.innerHTML = `${t.v} 블록을 골랐어요. 쪼개는 방법을 골라요.`; draw(); });
          host.append(g); (t.k || []).forEach(node);
        })(root); lay.append(host);
        /* 소수 블록 상자 */
        lay.append(D3.shadow(490, 484, 452, 7, .3), s('path', { d: 'M30,404 L46,392 H950 L934,404 Z', fill: '#e8c48e' }), s('rect', { x: 30, y: 404, width: 904, height: 76, rx: 6, fill: AR.mat.wood('#b98246') }), s('path', { d: 'M934,404 L950,392 V468 L934,480 Z', fill: '#7a5020' }), s('rect', { x: 40, y: 412, width: 884, height: 60, rx: 6, fill: '#5f3d18' }));
        const ps = lv.filter((t) => isP(t.v)).map((t) => t.v).sort((a, b) => a - b);
        if (!ps.length) T(lay, 482, 449, '소수 블록이 여기에 모여요', { sz: 20, c: '#e9cfa6' });
        ps.forEach((v, k) => { const x = 58 + k * 60; lay.append(D3.box(x, 424, 40, 40, 9, pc(v))); T(lay, x + 20, 452, v, { sz: 24, c: '#fff', w: 900 }); });
        if (ps.length) {
          const fin = !sel, m = {}; ps.forEach((v) => (m[v] = (m[v] || 0) + 1));
          const tx = s('text', { x: 900, y: 453, 'text-anchor': 'end', 'font-size': 29, 'font-weight': 900, fill: '#ffe9b0' }, fin ? NS[i] + ' = ' : '지금까지 ');
          Object.keys(m).forEach((v, k) => { tx.append(s('tspan', null, (k ? ' × ' : '') + v)); if (m[v] > 1) tx.append(s('tspan', { 'baseline-shift': 'super', 'font-size': 19 }, m[v])); }); lay.append(tx);
        }
        M.clear(top).append(chipsRow('들어온 블록', NS, i, (x) => x, load));
        M.clear(pan);
        if (sel) { const v = sel.v; pan.append(h('b', { style: { fontSize: '1.15rem' } }, `${v} 쪼개기`), ...divs(v).filter((d) => d * d <= v).map((d) => M.btn(`${d} × ${v / d}`, () => split(d, v / d), d === 1 ? 'ghost' : 'primary'))); }
        else pan.append(M.btn('다른 순서로 다시', () => load(i), 'primary'), M.btn('다음 블록 ▶', () => load((i + 1) % NS.length)));
        pan.append(sel && root.k ? M.btn('처음부터', () => load(i), 'ghost') : null);
        const L = hist[NS[i]] || [];
        M.clear(out).append(h('div', { class: 'm1-res', html: lines.join(' = ') + (sel ? '' : ` = ${facHTML(NS[i])}`) + (sel ? '' : `<small>소인수: ${[...new Set(factor(NS[i]))].join(', ')}</small>`) }),
          L.length ? h('div', { class: 'm1-bin', style: { '--c': GRN } }, h('b', null, `${NS[i]}${J(NS[i], '을', '를')} 쪼갠 서로 다른 순서 ${L.length}가지`), ...L.slice(-4).map((x) => h('div', { html: x.t.slice(0, 2).join(' = ') + (x.t.length > 2 ? ' = … = ' : ' = ') + facHTML(NS[i]) }))) : null);
      }
      drawG();
      el.append(top, h('div', { class: 'svgbox' }, svg), pan, h('div', { class: 'row m1-rw' }, h('div', { class: 'col' }, msg, h('div', { class: 'ctrls', style: { margin: 0 } }, h('b', null, '다르게 쪼개면 결과는?'), gs)), out));
      load(0);
    },
  });

  /* =========================================================
     4. 구슬 팔찌와 약수 표
     ========================================================= */
  M.reg('g1u1a4', {
    unit: U, sec: 1, order: 2, page: 18, kind: 'op', title: '구슬 팔찌: 약수를 빠짐없이 꿰는 법',
    scene: {
      icon: '◌', tag: '공방의 구슬 봉투',
      html: '어떤 수를 소인수분해 하고, 나온 소인수를 구슬에 하나씩 적어 봉투에 담았어요. 원하는 만큼만 꺼내 팔찌에 꿰고, <b>꿴 구슬의 수를 모두 곱해</b> 이름표를 붙여요. 하나도 꿰지 않은 팔찌의 이름은 1이에요.',
      q: '이름이 서로 다른 팔찌는 모두 몇 가지일까? 그 이름은 처음 수와 어떤 관계일까?',
    },
    concept: `<ul><li>63 = 3<sup>2</sup> × 7의 약수는 3<sup>2</sup>의 약수 1, 3, 3<sup>2</sup>과 7의 약수 1, 7 중에서 각각 하나씩 골라 곱한 것이에요.</li>
      <li>표로 만들면 약수를 빠짐없이, 겹치지 않게 구할 수 있어요. 표가 3칸씩 2줄이므로 63의 약수는 3 × 2 = 6(개)예요.</li>
      <li>각 소인수를 <b>0개 고르는 경우</b>도 세어야 해요. 그래서 줄마다 1에서 시작해요.</li></ul>`,
    notes: { ask: ['표의 가로줄과 세로줄이 왜 1에서 시작하나요?', '팔찌 이름이 처음 수의 약수가 되는 까닭은 무엇인가요?', '약수가 정확히 3개인 수는 어떤 모양으로 소인수분해 될까요?'], err: ['1과 자기 자신을 빠뜨림', '2<sup>3</sup> × 5의 약수를 3 × 1 = 3(개)라고 셈', '큰 수일수록 약수가 많다고 생각함'], min: 13 },
    mount(el) {
      const NS = [40, 72, 63, 225, 16, 25];
      let i = 0, P, A, B, a, b, rec, guess, ask, over;
      const W = 560, H = 430, svg = M.svg(W, H, 'm1-pan'), lay = s('g');
      svg.append(s('rect', { x: 0, y: 0, width: W, height: 300, fill: AR.mat.fabric('#efe6f3') }), VIG(W, 300), s('rect', { x: 0, y: 296, width: W, height: 134, fill: AR.mat.wood('#cfa06a') }), VIG(W, 134, 296), s('rect', { x: 0, y: 292, width: W, height: 6, fill: '#fbe6c4' }), lay);
      const top = h('div'), tb = h('div', { class: 'm1-tb' }), msg = h('div', { class: 'infobox m1-msg' }), askEl = h('div'), gEl = h('div', { class: 'ctrls', style: { margin: 0 } }), cEl = h('div', { class: 'ctrls' }), info = h('div', { class: 'm1-res' });
      const tot = () => (A + 1) * (B + 1), nm = () => P[0] ** a * (P[1] ? P[1] ** b : 1);
      function load(k) { i = k; const e = exps(NS[k]); P = Object.keys(e).map(Number); A = e[P[0]]; B = P[1] ? e[P[1]] : 0; a = b = 0; rec = new Set(); guess = null; ask = null; over = false; gN.set(1); msg.innerHTML = '구슬을 누르면 팔찌에 꿰거나 뺄 수 있어요. 먼저 몇 가지가 나올지 예상해 봐요.'; draw(); }
      function add() {
        const k = a + '|' + b, v = nm();
        if (rec.has(k)) { msg.innerHTML = `${v} 팔찌는 이미 만들었어요. 구슬 수를 바꿔 봐요.`; M.cheer('이미 있어요', 'info'); return; }
        rec.add(k); msg.innerHTML = `${NS[i]} ÷ ${v} = ${NS[i] / v}, ${v}${J(v, '은', '는')} ${NS[i]}의 약수예요.`; full(); draw();
      }
      function full() {
        if (over || rec.size < tot()) return; over = true;
        msg.innerHTML = `빈칸 없이 다 채웠어요. ${NS[i]}의 약수는 모두 <b>${tot()}개</b>예요.${guess ? (guess === tot() ? ' 예상이 딱 맞았어요.' : ` 예상한 ${guess}개와 견주어 봐요.`) : ''} 아래 문제로 확인해 봐요.`;
        M.cheer('약수를 빠짐없이 찾았어요!'); mkAsk(); setTimeout(() => winAt(svg, 280, 142, 190), 40);
      }
      function mkAsk() {
        const E = (x, y, q) => ({ html: [[P[0], x], [P[1], y], [q, q ? 1 : 0]].filter((z) => z[1]).sort((u, v) => u[0] - v[0]).map((z) => pw(...z)).join(' × '), ok: x <= A && y <= B && !q });
        const alien = [2, 3, 5, 7, 11].find((q) => !P.includes(q));
        ask = B ? [E(A, B > 1 ? B - 1 : 0), E(A > 1 ? A - 1 : 1, B), E(A + 1, 1), E(1, 0, alien)] : [E(A, 0), E(A > 1 ? A - 1 : 1, 0), E(A + 1, 0), E(1, 0, alien)];
        ask = M.shuffle(ask); ask.forEach((q) => (q.st = null));
      }
      function draw() {
        M.clear(lay);
        /* 팔찌 */
        const beads = Array(a).fill(P[0]).concat(Array(b).fill(P[1])), n = beads.length, cx = 280, cy = 142, rx = 178, ry = 92;
        lay.append(s('ellipse', { cx, cy: cy + 12, rx, ry, fill: 'none', stroke: '#5a3f5e', 'stroke-width': 9, opacity: .2, filter: 'url(#jm-blur)' }), s('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: '#8d6a43', 'stroke-width': 7 }), s('ellipse', { cx, cy: cy - 1.5, rx, ry, fill: 'none', stroke: '#d9b98c', 'stroke-width': 2.5 }));
        const bead = (x, y, p, on, r = 25) => { const g = s('g', { class: 'm1-tap', onclick: () => { if (on) p === P[0] ? a-- : b--; else p === P[0] ? a++ : b++; draw(); } }); g.append(D3.shadow(x + 2, y + r + 3, r * .85, 5, .3), s('circle', { cx: x, cy: y, r, fill: D3.ball(pc(p)), 'data-d3': 1 }), s('ellipse', { cx: x - r * .35, cy: y - r * .45, rx: r * .32, ry: r * .19, fill: '#fff', opacity: .75 })); T(g, x, y + 9, p, { sz: 25, c: '#fff', w: 900 }); lay.append(g); };
        T(lay, cx, cy - 12, '팔찌 이름', { sz: 18, c: SUB }); T(lay, cx, cy + 34, nm(), { sz: 46, c: VIO, w: 900 });
        beads.forEach((p, k) => { const t = Math.PI / 2 + (k - (n - 1) / 2) * -.52; bead(cx + rx * Math.cos(t), cy + ry * Math.sin(t), p, true); });
        /* 봉투 */
        P.forEach((p, k) => {
          const hv = k ? B : A, us = k ? b : a, x = P.length === 1 ? 280 : 146 + k * 268;
          lay.append(D3.shadow(x, 418, 120, 8, .35), s('path', { d: `M${x - 118},338 L${x - 106},324 H${x + 106} L${x + 118},338 Z`, fill: '#e3f2fe' }), s('path', { d: `M${x - 118},338 H${x + 118} L${x + 108},414 H${x - 108} Z`, fill: D3.face(M.mixColor(pc(p), '#ffffff', .72)), filter: 'url(#jm-sh)' }));
          for (let q = 0; q < hv - us; q++) bead(x + (q - (hv - us - 1) / 2) * 55, 363, p, false, 23);
          T(lay, x, us === hv ? 384 : 409, us === hv ? '모두 꿰었어요' : `남은 ${p} 구슬 ${hv - us}개`, { sz: 17, c: '#233b5a' });
        });
        M.clear(top).append(chipsRow('봉투 고르기', NS, i, (x) => `${x} = ${facHTML(x)}`, load));
        const st = (p, get, max, set) => h('div', { class: 'stepnum' }, h('b', null, p + ' 구슬'), h('button', { class: 'btn round', 'aria-label': p + ' 구슬 빼기', onclick: () => { if (get() > 0) { set(get() - 1); draw(); } } }, '−'), h('b', { class: 'snv' }, get()), h('button', { class: 'btn round', 'aria-label': p + ' 구슬 꿰기', onclick: () => { if (get() < max) { set(get() + 1); draw(); } } }, '+'));
        M.clear(cEl).append(st(P[0], () => a, A, (v) => (a = v)), P[1] ? st(P[1], () => b, B, (v) => (b = v)) : null, M.btn('표에 적기', add, 'primary'));
        /* 표 */
        const t = h('table'), hd = h('tr', null, h('th', { class: 'x' }, '×')); for (let x = 0; x <= A; x++) hd.append(h('th', { style: { '--c': pc(P[0]) }, html: x ? pw(P[0], x) : '1' })); t.append(hd);
        for (let y = 0; y <= B; y++) { const r = h('tr', null, h('th', { style: { '--c': P[1] ? pc(P[1]) : '#91a0ad' }, html: y ? pw(P[1], y) : '1' })); for (let x = 0; x <= A; x++) { const on = rec.has(x + '|' + y); r.append(h('td', { class: (on ? 'on' : '') + (x === a && y === b ? ' now' : '') }, on ? P[0] ** x * (P[1] ? P[1] ** y : 1) : '?')); } t.append(r); }
        M.clear(tb).append(t);
        const ds = [...rec].map((k) => { const [x, y] = k.split('|').map(Number); return P[0] ** x * (P[1] ? P[1] ** y : 1); }).sort((x, y) => x - y);
        info.innerHTML = over ? `${NS[i]} = ${facHTML(NS[i])}<small>가로 ${A + 1}칸, 세로 ${B + 1}칸이므로 약수는 ${A + 1} × ${B + 1} = ${tot()}(개)</small><small>${ds.join(', ')}</small>` : `찾은 약수 ${rec.size}개<small>${ds.join(', ') || '첫 팔찌를 만들어 표에 적어 봐요.'}</small>`;
        M.clear(gEl).append(guess ? h('b', null, `예상: ${guess}가지`) : gN.el, guess ? null : M.btn('이렇게 예상해요', () => { guess = gN.get(); draw(); }), !over && rec.size >= 4 ? M.btn('남은 칸 채우기', () => { for (let x = 0; x <= A; x++) for (let y = 0; y <= B; y++) rec.add(x + '|' + y); full(); draw(); }, 'ghost') : null);
        M.clear(askEl);
        if (ask) askEl.append(h('div', { class: 'ptitle m1-gap', style: { fontSize: '1.15rem' } }, `계산하지 않고 판단하기: ${NS[i]}의 약수일까요?`), h('div', { class: 'm1-ask' }, ask.map((q) => h('div', { class: q.st == null ? '' : q.st ? 'ok' : 'no' }, h('div', { html: q.html }), q.st ? h('small', null, q.ok ? '약수예요' : '구슬이 모자라요') : [['맞아요', true], ['아니에요', false]].map(([x, v]) => M.btn(x, () => { q.st = v === q.ok; if (!q.st) M.cheer('봉투 속 구슬 수를 봐요', 'bad'); else if (ask.every((z) => z.st)) M.cheer('모두 바르게 판단했어요!'); draw(); }, 'sm'))))));
      }
      const gN = M.stepperNum({ label: '모두 몇 가지?', min: 1, max: 20, value: 1 });
      el.append(top, h('div', { class: 'row m1-rw' }, h('div', { class: 'col' }, h('div', { class: 'svgbox' }, svg), cEl), h('div', { class: 'col' }, gEl, h('div', { class: 'panel' }, tb), info, msg)), askEl);
      load(0);
    },
  });

  /* ---------- 최대공약수와 최소공배수를 블록으로 만들기 ---------- */
  function board(a, b, mode) {
    const G = mode === 'gcd', fa = exps(a), fb = exps(b), ps = [...new Set([...Object.keys(fa), ...Object.keys(fb)])].map(Number).sort((x, y) => x - y), sel = {}; ps.forEach((p) => (sel[p] = 0));
    const root = h('div'), ans = G ? M.gcd(a, b) : lcm(a, b), what = G ? '최대공약수' : '최소공배수'; let fin = false;
    const say = h('div', { class: 'infobox m1-msg m1-gap' });
    say.innerHTML = G ? '노란 줄에 블록을 넣어 봐요. 두 수에 <b>모두 들어 있는 블록</b>만 써야 공약수가 돼요.' : '노란 줄에 블록을 넣어 봐요. 두 수의 블록을 <b>모두 품을 수 있어야</b> 공배수가 돼요.';
    const val = () => ps.reduce((v, p) => v * p ** sel[p], 1);
    const okA = (n, v) => (G ? n % v === 0 : v % n === 0);
    function check() {
      const v = val(), bad = [a, b].filter((n) => !okA(n, v));
      if (bad.length) { M.cheer('다시 살펴봐요', 'bad'); say.innerHTML = `${v}${J(v, '은', '는')} ${bad.join(', ')}의 ${G ? '약수' : '배수'}가 아니에요. ${G ? '빨간 점선 자리만큼 블록이 모자라요.' : '흐리게 보이는 블록이 노란 줄에 아직 없어요.'}`; }
      else if (v !== ans) { M.cheer(G ? '더 큰 공약수가 있어요' : '더 작은 공배수가 있어요', 'info'); say.innerHTML = G ? `${v}${J(v, '은', '는')} 공약수가 맞아요. 두 수에 공통으로 남은 블록이 더 있는지 찾아봐요.` : `${v}${J(v, '은', '는')} 공배수가 맞아요. 하지만 빼도 되는 블록이 있어요.`; }
      else {
        fin = true; M.cheer(`${what} ${ans}!`);
        const rule = G ? (ans === 1 ? '공통인 소인수가 없어요. 이렇게 최대공약수가 1인 두 자연수를 <b>서로소</b>라고 해요.' : '공통인 소인수의 거듭제곱에서 지수가 <b>작거나 같은 것</b>을 택해 모두 곱했어요.') : (M.gcd(a, b) === 1 ? '두 수가 서로소라서 최소공배수가 두 수의 곱과 같아요.' : '공통인 소인수는 지수가 <b>크거나 같은 것</b>을 택하고, 공통이 아닌 소인수도 모두 택해 곱했어요.');
        say.innerHTML = `${a} = ${facHTML(a)}, &nbsp;${b} = ${facHTML(b)}<br><b>${what}: ${ans === 1 ? '1' : facHTML(ans) + (isP(ans) ? '' : ' = ' + ans)}</b><br>${rule}`;
      }
      draw();
    }
    const src = (n, f) => {
      const v = val(), good = okA(n, v);
      const st = G ? (good ? `${n} ÷ ${v} = ${n / v}, 나누어떨어져요` : `${n} ÷ ${v}, 나누어떨어지지 않아요`) : (good ? `${v} ÷ ${n} = ${v / n}, 나누어떨어져요` : `${v} ÷ ${n}, 나누어떨어지지 않아요`);
      return h('div', { class: 'm1-br' }, h('div', { class: 'lab' }, n, h('small', { html: facHTML(n) })), h('div', { class: 'cells', style: { '--n': ps.length } }, ps.map((p) => { const hv = f[p] || 0, c = h('div', { class: 'cell' }); for (let k = 0; k < Math.max(hv, G ? sel[p] : 0); k++) c.append(cubeEl(p, k >= hv ? 'need' : k < sel[p] ? '' : 'dim')); return c; })), h('div', { class: 'st ' + (good ? 'g' : 'r') }, st));
    };
    function draw() {
      const v = val();
      M.clear(root).append(h('div', { class: 'm1-bd' }, src(a, fa), src(b, fb), h('div', { class: 'm1-br made' }, h('div', { class: 'lab' }, v, h('small', null, '내가 만든 수')), h('div', { class: 'cells', style: { '--n': ps.length } }, ps.map((p) => {
        const mx = Math.max(fa[p] || 0, fb[p] || 0) + 1, set = (d) => { const x = sel[p] + d; if (x < 0 || x > mx) return; sel[p] = x; fin = false; draw(); };
        return h('div', { class: 'cell' }, h('div', { class: 'pm' }, h('button', { class: 'btn round', 'aria-label': p + ' 블록 빼기', onclick: () => set(-1) }, '−'), h('button', { class: 'btn round', 'aria-label': p + ' 블록 넣기', onclick: () => set(1) }, '+')), sel[p] ? Array.from({ length: sel[p] }, () => cubeEl(p)) : h('span', { class: 'muted', style: { fontWeight: 700 } }, `${p} 블록 없음`));
      })), h('div', { class: 'st' }, fin ? h('b', { style: { fontSize: '1.3rem', color: GRN } }, `${what} ${ans}`) : M.btn(`이 수가 ${what}예요`, check, 'primary')))), say);
    }
    draw(); return root;
  }

  /* =========================================================
     5. 간식 꾸러미
     ========================================================= */
  M.reg('g1u1a5', {
    unit: U, sec: 2, order: 1, page: 21, kind: 'op', title: '간식 꾸러미: 남김없이 가장 많이',
    scene: {
      icon: '❖', tag: '소풍 간식 준비',
      html: '소풍날 귤과 약과를 꾸러미에 나누어 담아요. 모든 꾸러미에 <b>귤은 귤대로, 약과는 약과대로 똑같은 개수</b>가 들어가야 하고, 하나도 남으면 안 돼요. 꾸러미는 되도록 많이 만들고 싶어요.',
      q: '꾸러미를 하나씩 늘려 보지 않고도 가장 많은 수를 알아낼 수 있을까?',
    },
    concept: `<ul><li><b>공약수</b>는 두 수의 공통인 약수, 그중 가장 큰 수가 <b>최대공약수</b>예요.</li>
      <li>소인수분해를 이용하는 방법: 두 수를 각각 소인수분해 하고, <b>공통인 소인수</b>의 거듭제곱에서 지수가 <b>작거나 같은 것</b>을 택해 모두 곱해요.</li>
      <li>예) 20 = 2<sup>2</sup> × 5, 50 = 2 × 5<sup>2</sup>이므로 최대공약수는 2 × 5 = 10</li>
      <li>최대공약수가 1인 두 자연수를 <b>서로소</b>라고 해요. 예) 8과 9</li></ul>`,
    notes: { ask: ['남김없이 담기는 꾸러미 수들은 최대공약수와 어떤 관계인가요?', '공통인 소인수에서 지수가 작은 쪽을 택하는 까닭을 블록으로 설명해 볼까요?', '두 수가 모두 합성수인데도 서로소일 수 있나요?'], err: ['공통이 아닌 소인수까지 곱함', '지수가 큰 쪽을 택함', '서로소인 두 수는 모두 소수라고 생각함'], min: 13 },
    mount(el) {
      const SET = [[36, 48], [40, 56], [54, 90], [28, 45]];
      let i = 0, view = 'bag', k = 1, hit, guess, won;
      const top = h('div'), body = h('div', { class: 'm1-gap' });
      const seg = M.seg([{ label: '꾸러미로 나누어 담기', value: 'bag' }, { label: '소인수 블록으로 찾기', value: 'blk' }], view, (v) => { view = v; show(); });
      const W = 980, H = 420, svg = M.svg(W, H, 'm1-pan'), lay = s('g');
      const pals = s('g'); svg.append(AR.scene('field', { w: W, h: 330, ground: 296, seed: 7, trees: 3, clouds: 2 }), s('rect', { x: 0, y: 326, width: W, height: 94, fill: AR.mat.wood('#d8a96a') }), VIG(W, 94, 326), s('rect', { x: 0, y: 321, width: W, height: 7, fill: '#fbe6c4' }), lay, pals);
      const res = h('div', { class: 'm1-res' }), msg = h('div', { class: 'infobox m1-msg' }), gB = h('div', { class: 'ctrls', style: { margin: 0 } });
      const sK = slPlus({ label: '꾸러미', min: 1, max: 36, value: 1, fmt: (v) => v + '개', onInput: (v) => { k = v; won = false; const [a, b] = SET[i]; msg.innerHTML = a % k || b % k ? '남는 간식이 있어요. 꾸러미 수를 바꿔 봐요.' : `남김없이 담겼어요. ${k}${J(k, '은', '는')} ${a}의 약수이면서 ${b}의 약수예요. 더 많이 만들 수도 있을까요?`; draw(); } });
      const food = (g, t, x, y, r) => {
        if (t === 'g') g.append(s('ellipse', { cx: x + 1, cy: y + r * .5, rx: r, ry: r * .75, fill: '#5a3514', opacity: .25 }), s('circle', { cx: x, cy: y, r, fill: D3.ball('#f58a1f'), 'data-d3': 1 }), s('ellipse', { cx: x - r * .3, cy: y - r * .4, rx: r * .28, ry: r * .16, fill: '#fff', opacity: .75 }), s('ellipse', { cx: x + r * .22, cy: y - r * .88, rx: r * .34, ry: r * .16, fill: '#3f8f3a', transform: `rotate(-25 ${x + r * .22} ${y - r * .88})` }));
        else { g.append(s('ellipse', { cx: x + 1, cy: y + r * .55, rx: r, ry: r * .75, fill: '#5a3514', opacity: .25 })); for (let q = 0; q < 6; q++) { const t1 = q * Math.PI / 3; g.append(s('circle', { cx: x + Math.cos(t1) * r * .56, cy: y + Math.sin(t1) * r * .56, r: r * .46, fill: D3.ball('#b8692a'), 'data-d3': 1 })); } g.append(s('circle', { cx: x, cy: y, r: r * .55, fill: D3.ball('#cf8136'), 'data-d3': 1 }), s('circle', { cx: x, cy: y, r: r * .16, fill: '#7c3f12', 'data-d3': 1 })); }
      };
      const grid = (n, w, hh, mx) => { let best = [1, 0]; for (let c = 1; c <= n; c++) { const z = Math.min(w / c, hh / Math.ceil(n / c), mx); if (z > best[1] + 1e-6) best = [c, z]; } return best; };
      const pouch = (g, x, y, z) => { const u = z / 100, p = s('g', { transform: `translate(${x},${y}) scale(${u})` }); p.append(s('ellipse', { cx: 50, cy: 92, rx: 38, ry: 7, fill: '#0d1e35', opacity: .22 }), s('path', { d: 'M18,90 C6,66 24,46 40,38 H60 C76,46 94,66 82,90 C70,96 30,96 18,90 Z', fill: D3.ball('#e46f86'), 'data-d3': 1 }), s('path', { d: 'M34,14 C42,24 40,32 40,38 H60 C60,32 58,24 66,14 C58,20 54,12 50,16 C46,12 42,20 34,14 Z', fill: D3.face('#f3a3b2') }), s('rect', { x: 37, y: 34, width: 26, height: 8, rx: 4, fill: '#ffd35c' }), s('path', { d: 'M28,62 C34,52 42,50 46,49', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none', opacity: .5 })); g.append(p); };
      function load(q) { i = q; k = 1; hit = new Set(); guess = null; won = false; M.clear(pals); sK.range(1, Math.min(...SET[q])); sK.set(1); msg.innerHTML = '꾸러미 수를 바꿔 가며 상 위에 남는 간식이 없는 때를 찾아요.'; show(); }
      function judge() {
        const [a, b] = SET[i], g = M.gcd(a, b);
        if (a % k || b % k) { M.cheer('남는 간식이 있어요', 'bad'); msg.innerHTML = '상 위에 간식이 남아 있어요. 남김없이 담아야 해요.'; return; }
        if (k < g) { M.cheer('더 만들 수 있어요', 'info'); msg.innerHTML = `${k}개로도 남김없이 담을 수 있지만, 꾸러미를 더 많이 만들 수 있어요.`; return; }
        won = true; M.clear(pals); [['jiu', 60, .5], ['minjun', 132, -.5]].forEach(([n, x, l]) => { const q = AR.PEOPLE[n]({ h: 116, pose: 'cheer', face: 'happy', look: l }); pals.append(put(q, x, 414)); AR.pop(q); }); setTimeout(() => winAt(svg, 325, 180, 190), 40); divs(g).forEach((d) => hit.add(d)); M.cheer(`최대공약수 ${g}!`);
        msg.innerHTML = (g === 1 ? `${a}, ${b}의 공약수는 1뿐이에요. 최대공약수가 1인 두 자연수를 <b>서로소</b>라고 해요.` : `공약수 ${divs(g).join(', ')} 중 가장 큰 ${g}${J(g, '이', '가')} 최대공약수예요. 공약수는 모두 ${g}의 약수이기도 해요.`) + (guess ? (guess === g ? ' 예상이 맞았어요.' : ` 예상은 ${guess}개였어요.`) : '') + ' 이제 [소인수 블록으로 찾기]에서 같은 답이 나오는지 봐요.'; draw();
      }
      function draw() {
        const [a, b] = SET[i], qa = Math.floor(a / k), qb = Math.floor(b / k), ra = a % k, rb = b % k, okk = !ra && !rb;
        if (okk) hit.add(k);
        if (!won || !okk) M.clear(pals);
        M.clear(lay);
        T(lay, 30, 34, `꾸러미 ${k}개`, { sz: 23, a: 'start' });
        const [c, z] = grid(k, 600, 250, 118), rw = Math.ceil(k / c), x0 = 325 - c * z / 2, y0 = 184 - rw * z / 2;
        for (let q = 0; q < k; q++) pouch(lay, x0 + (q % c) * z, y0 + Math.floor(q / c) * z, z);
        /* 꾸러미 하나를 열어 본 모습 */
        lay.append(s('rect', { x: 664, y: 14, width: 298, height: 296, rx: 26, fill: D3.face('#f6c3cd'), filter: 'url(#jm-sh-lg)' }), s('rect', { x: 676, y: 48, width: 274, height: 250, rx: 18, fill: D3.face('#f8fbfd') }));
        T(lay, 813, 39, '꾸러미 하나를 열면', { sz: 19, c: '#8c2f45' });
        [['g', qa, '귤', 54], ['y', qb, '약과', 178]].forEach(([t, n, nn, y]) => { T(lay, 813, y + 22, `${nn} ${n}개`, { sz: 20 }); if (!n) return; const [cc, zz] = grid(n, 250, 82, 44), r2 = Math.ceil(n / cc); for (let q = 0; q < n; q++) { const rr = Math.floor(q / cc), inR = Math.min(cc, n - rr * cc); food(lay, t, 813 + (q % cc - (inR - 1) / 2) * zz, y + 74 + (rr - (r2 - 1) / 2) * zz, zz * .38); } });
        lay.append(s('line', { x1: 694, y1: 174, x2: 932, y2: 174, stroke: '#eacfae', 'stroke-width': 2 }));
        /* 남은 간식 */
        if (okk) T(lay, 490, 382, '상 위에 남은 간식이 없어요', { sz: 24, c: '#0a5c38' });
        else [['g', ra, '귤', 356], ['y', rb, '약과', 394]].forEach(([t, n, nn, y]) => { T(lay, 30, y + 7, `남은 ${nn} ${n}개`, { sz: 20, a: 'start', c: n ? '#8a1c12' : '#172f4e' }); const sp = Math.min(34, 740 / Math.max(n, 1)); for (let q = 0; q < n; q++) food(lay, t, 206 + q * sp, y, Math.min(13, sp * .46)); });
        res.innerHTML = `남김없이 담긴 꾸러미 수 (${a}, ${b}의 공약수)<small style="font-size:1.35rem;font-weight:800">${[...hit].sort((x, y) => x - y).join(', ')}</small>`;
        M.clear(gB).append(guess ? h('b', null, `예상: ${guess}개`) : M.btn(`${k}개가 가장 많다고 예상하기`, () => { guess = k; draw(); }), M.btn('이게 가장 많아요', judge, 'primary'));
      }
      function show() {
        M.clear(top).append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, seg), chipsRow('귤과 약과', SET, i, ([a, b]) => `${a}개, ${b}개`, load)); M.clear(body);
        if (view === 'blk') { body.append(board(...SET[i], 'gcd')); return; }
        body.append(h('div', { class: 'svgbox' }, svg), h('div', { class: 'row m1-rw m1-gap' }, h('div', { class: 'col' }, sK.el, gB, msg), h('div', { class: 'col' }, res))); draw();
      }
      el.append(top, body); load(0);
    },
  });

  /* =========================================================
     6. 북과 징
     ========================================================= */
  M.reg('g1u1a6', {
    unit: U, sec: 2, order: 2, page: 22, kind: 'op', title: '북과 징: 다시 함께 울리는 박',
    scene: {
      icon: '♪', tag: '운동장 공연 연습',
      html: '북 치는 친구와 징 치는 친구가 <b>동시에 한 번 치고</b> 연주를 시작했어요. 그다음부터는 저마다 정해 둔 박마다 한 번씩만 쳐요. 두 소리가 다시 꼭 겹치는 순간에 깃발을 들기로 했어요.',
      q: '깃발은 몇 박째에 처음 들어야 할까? 두 박의 수를 곱하면 언제나 맞을까?',
    },
    concept: `<ul><li><b>공배수</b>는 두 수의 공통인 배수, 그중 가장 작은 수가 <b>최소공배수</b>예요.</li>
      <li>소인수분해를 이용하는 방법: 공통인 소인수의 거듭제곱에서 지수가 <b>크거나 같은 것</b>을 택하고, <b>공통이 아닌 소인수</b>의 거듭제곱도 모두 택해 곱해요.</li>
      <li>예) 20 = 2<sup>2</sup> × 5, 50 = 2 × 5<sup>2</sup>이므로 최소공배수는 2<sup>2</sup> × 5<sup>2</sup> = 100</li>
      <li>서로소인 두 수의 최소공배수는 두 수의 곱과 같아요.</li></ul>`,
    notes: { ask: ['두 번째, 세 번째로 함께 치는 박은 최소공배수와 어떤 관계인가요?', '두 박의 수를 그냥 곱하면 처음 겹치는 박보다 늦어지는 때가 있어요. 왜 그럴까요?', '두 박의 수를 곱한 값이 바로 최소공배수가 되는 것은 어떤 때인가요?'], err: ['최소공배수에서 지수가 작은 쪽을 택함', '공통이 아닌 소인수를 빠뜨림', '언제나 두 수를 곱하면 된다고 생각함'], min: 13 },
    mount(el) {
      const SET = [[6, 8], [4, 6], [8, 12], [9, 12], [10, 15], [5, 7]], END = 72;
      let i = 0, view = 'play', t = 0, mx = 0, raf = 0, on = false, guess = null, met = false, ac = null, snd = false, hits = [], gN = 10, stopAt = null;
      const top = h('div'), body = h('div', { class: 'm1-gap' });
      const seg = M.seg([{ label: '연주해 보기', value: 'play' }, { label: '소인수 블록으로 찾기', value: 'blk' }], view, (v) => { view = v; pause(); show(); });
      const W = 980, H = 396, X = (v) => 176 + v * 10.6, YA = 112, YB = 250;
      const svg = M.svg(W, H, 'm1-pan'), back = s('g'), lay = s('g'), head = s('g'), insA = s('g'), insB = s('g');
      const pA = AR.PEOPLE.minjun({ h: 120, look: .7, pose: 'hold' }), pB2 = AR.PEOPLE.jiu({ h: 120, look: .7, pose: 'hold' });
      svg.append(AR.scene('night', { w: W, h: 340, ground: 322, seed: 9 }), s('rect', { x: 0, y: 340, width: W, height: 56, fill: AR.mat.wood('#a87040') }), VIG(W, 56, 340), s('rect', { x: 0, y: 336, width: W, height: 6, fill: '#e9bd80' }), back, lay, put(pA, 132, YA + 60), put(pB2, 132, YB + 62), insA, insB, head);
      const strike = (p) => { p.pose('up'); clearTimeout(p._t); p._t = setTimeout(() => p.isConnected && !met2 && p.pose('hold'), 190); }; let met2 = false;
      [YA, YB].forEach((y) => back.append(s('rect', { x: 160, y: y - 9, width: 800, height: 18, rx: 9, fill: D3.face('#5b6f8a') }), s('rect', { x: 164, y: y - 7, width: 792, height: 5, rx: 2.5, fill: '#fff', opacity: .25 })));
      for (let v = 0; v <= END; v++) back.append(s('line', { x1: X(v), y1: 326, x2: X(v), y2: v % 10 ? 333 : 318, stroke: '#a9bdd6', 'stroke-width': v % 10 ? 1.5 : 3 }));
      for (let v = 0; v <= 70; v += 10) T(back, X(v), 382, v, { sz: 19, c: '#ebf6fe' });
      T(back, 950, 382, '(박)', { sz: 18, c: '#ebf6fe' });
      /* 북 */
      insA.append(D3.shadow(76, YA + 52, 48, 7, .5), s('path', { d: `M34,${YA - 26} C24,${YA} 24,${YA + 20} 34,${YA + 42} A42,12 0 0 0 118,${YA + 42} C128,${YA + 20} 128,${YA} 118,${YA - 26} Z`, fill: D3.cyl('#c23b32') }), s('ellipse', { cx: 76, cy: YA - 26, rx: 43, ry: 14, fill: D3.face('#d8efff'), stroke: '#8a5a24', 'stroke-width': 4 }), s('path', { d: `M34,${YA + 6} C60,${YA + 20} 92,${YA + 20} 118,${YA + 6}`, stroke: '#f0c65a', 'stroke-width': 5, fill: 'none' }));
      /* 징 */
      insB.append(s('path', { d: `M52,${YB - 40} L76,${YB - 62} L100,${YB - 40}`, stroke: '#c7e2f4', 'stroke-width': 4, fill: 'none' }), D3.shadow(76, YB + 56, 44, 7, .5), s('circle', { cx: 78, cy: YB + 7, r: 46, fill: '#7d5410', 'data-d3': 1 }), s('circle', { cx: 76, cy: YB + 2, r: 46, fill: D3.ball('#e0ab35'), 'data-d3': 1 }), s('circle', { cx: 76, cy: YB + 2, r: 31, fill: 'none', stroke: '#a87516', 'stroke-width': 3, 'data-d3': 1 }), s('circle', { cx: 76, cy: YB + 2, r: 14, fill: D3.ball('#f0c65a'), 'data-d3': 1 }));
      insA.style.transformBox = insB.style.transformBox = 'fill-box'; insA.style.transformOrigin = insB.style.transformOrigin = 'center';
      /* 지금 박 */
      const hl = s('line', { x1: 0, y1: 46, x2: 0, y2: 336, stroke: '#ffe28a', 'stroke-width': 4 }), knob = s('circle', { cx: 0, cy: 340, r: 15, class: 'handle', stroke: '#d9661f', fill: '#fff' }), tag = s('g');
      tag.append(s('rect', { x: -38, y: 12, width: 76, height: 34, rx: 10, fill: '#ffe28a' })); const tagT = T(tag, 0, 36, '0박', { sz: 21 }); head.append(tag, knob); const line = s('g'); line.append(hl); svg.insertBefore(line, lay);
      M.drag(svg, knob, (p) => { pause(); go(Math.max(0, Math.min(END, Math.round((p.x - 176) / 10.6)))); });
      const res = h('div', { class: 'm1-res' }), msg = h('div', { class: 'infobox m1-msg' }), gB = h('div', { class: 'ctrls', style: { margin: 0 } });
      const sT = slPlus({ label: '지금', min: 0, max: END, value: 0, fmt: (v) => v + '박', onInput: (v) => { pause(); go(v); } });
      const pB = M.btn('연주 시작', () => (on ? pause() : play()), 'primary');
      const sB = M.btn('소리 켜기', () => { snd = !snd; if (snd && !ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } if (snd && ac && ac.resume) ac.resume().catch(() => {}); sB.textContent = snd ? '소리 끄기' : '소리 켜기'; });
      const stN = M.stepperNum({ label: '몇 박에 만날까?', min: 1, max: 99, value: gN, onChange: (v) => (gN = v) });
      const beep = (f, d, v) => { if (!snd || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; o.type = f < 200 ? 'sine' : 'triangle'; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f * .72, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + d); };
      const bang = (g) => { if (g.animate) g.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 260 }); };
      function build() {
        M.clear(lay); hits = []; const [a, b] = SET[i], L = lcm(a, b);
        for (let v = 0; v <= END; v += L) { const g = s('g'); g.append(s('rect', { x: X(v) - 19, y: 56, width: 38, height: 262, rx: 19, fill: '#ffe28a', opacity: .28 }), s('path', { d: `M${X(v)},72 V46 l22,8 l-22,8`, fill: '#ff8a5c', stroke: '#fff', 'stroke-width': 2 })); hits.push([v, g]); lay.append(g); }
        [[a, YA, '#e2604a'], [b, YB, '#e9b53f']].forEach(([p, y, c]) => { for (let v = 0; v <= END; v += p) { const g = s('g'); g.append(s('ellipse', { cx: X(v), cy: y + 14, rx: 13, ry: 4, fill: '#000', opacity: .3 }), s('circle', { cx: X(v), cy: y, r: 13.5, fill: D3.ball(c), 'data-d3': 1 }), s('ellipse', { cx: X(v) - 4, cy: y - 6, rx: 4.5, ry: 2.6, fill: '#fff', opacity: .8 })); const tx = T(g, X(v), y + 38, v, { sz: 18, c: v % L ? '#eef4fb' : '#ffe28a', w: v % L ? 700 : 900 }); tx.setAttribute('stroke', '#2b3d55'); tx.setAttribute('stroke-width', 7); tx.setAttribute('stroke-linejoin', 'round'); tx.setAttribute('paint-order', 'stroke'); hits.push([v, g]); lay.append(g); } });
      }
      function load(q) { pause(); i = q; t = mx = 0; guess = null; met = false; build(); const [a, b] = SET[q]; msg.innerHTML = `북은 ${a}박마다, 징은 ${b}박마다 쳐요. 언제 처음으로 다시 함께 칠지 예상하고 시작해요.`; show(); }
      function go(v) {
        const [a, b] = SET[i], L = lcm(a, b), o = Math.floor(t), n = Math.floor(v); t = v; mx = Math.max(mx, n);
        if (n > o) for (let q = Math.max(o + 1, n - 1); q <= n; q++) { if (q % a === 0) { bang(insA); strike(pA); beep(120, .28, .5); } if (q % b === 0) { bang(insB); strike(pB2); beep(330, .9, .3); } }
        if (!met && mx >= L) {
          met = true; if (on) { t = L; pause(); }
          msg.innerHTML = `<b>${L}박</b>에 처음으로 다시 함께 쳤어요. ${L}${J(L, '은', '는')} ${a}의 배수이면서 ${b}의 배수인 가장 작은 수, 곧 <b>최소공배수</b>예요.` + (a * b === L ? ` 이번에는 두 수의 곱 ${a} × ${b}${J(b, '과', '와')} 같아요.` : ` ${a} × ${b} = ${a * b}보다 빨리 만났어요.`) + (guess ? (guess === L ? ' 예상이 맞았어요.' : ` 예상은 ${guess}박이었어요.`) : '');
          M.cheer(guess === L ? '예상 적중!' : `${L}박에 만났어요!`, guess === L ? 'good' : 'info'); gDraw(); met2 = true; [pA, pB2].forEach((p) => { p.pose('cheer').face('happy'); setTimeout(() => { met2 = false; p.isConnected && p.pose('hold'); }, 1600); }); setTimeout(() => winAt(svg, X(L), 190, 150), 40);
        }
        draw();
      }
      function draw() {
        const [a, b] = SET[i], L = lcm(a, b), n = Math.floor(t); hits.forEach(([v, g]) => g.setAttribute('opacity', v <= mx ? 1 : 0));
        head.setAttribute('transform', `translate(${X(t)},0)`); line.setAttribute('transform', `translate(${X(t)},0)`); tagT.textContent = n + '박'; sT.set(n); if (!on) pB.textContent = t > 0 && t < END ? '이어서 연주' : '연주 시작';
        const ls = (p) => { const o = []; for (let v = p; v <= mx; v += p) o.push(v % L ? v : `<b style="color:${ORG}">${v}</b>`); return o.join(', ') || '아직 없어요'; };
        const key = i + '|' + mx + '|' + guess; if (res.dataset.k !== key) { res.dataset.k = key; res.innerHTML = `<small>북 (${a}의 배수): ${ls(a)}</small><small>징 (${b}의 배수): ${ls(b)}</small>${mx >= L ? `함께 친 박: ${ls(L)}` : '함께 친 박: 아직 없어요'}`; }
      }
      function frame(now) { if (!on) return; if (!svg.isConnected) { pause(); return; } const dt = Math.min(.08, (now - stopAt) / 1000); stopAt = now; const v = t + dt * 5; if (v >= END) { go(END); pause(); return; } go(v); if (on) raf = requestAnimationFrame(frame); }
      function play() { if (t >= END) { t = 0; draw(); } on = true; stopAt = performance.now(); pB.textContent = '잠깐 멈춤'; raf = requestAnimationFrame(frame); }
      function pause() { on = false; cancelAnimationFrame(raf); pB.textContent = t > 0 && t < END ? '이어서 연주' : '연주 시작'; }
      function gDraw() { M.clear(gB).append(guess ? h('b', null, `예상: ${guess}박`) : met ? null : stN.el, guess || met ? null : M.btn('이렇게 예상해요', () => { if (met) return; guess = gN; gDraw(); })); }
      function show() {
        M.clear(top).append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, seg), chipsRow('북과 징', SET, i, ([a, b]) => `${a}박, ${b}박`, load)); M.clear(body);
        if (view === 'blk') { body.append(board(...SET[i], 'lcm')); return; }
        gDraw(); body.append(h('div', { class: 'svgbox' }, svg), h('div', { class: 'row m1-rw m1-gap' }, h('div', { class: 'col' }, sT.el, h('div', { class: 'ctrls', style: { margin: 0 } }, pB, sB, M.btn('처음부터', () => load(i), 'ghost')), gB), h('div', { class: 'col' }, msg, res))); draw();
      }
      el.append(top, body); load(0);
      return () => { on = false; cancelAnimationFrame(raf); if (ac) ac.close().catch(() => {}); };
    },
  });

  /* =========================================================
     7. 보스 퀴즈
     ========================================================= */
  M.reg('g1u1a7', {
    unit: U, sec: 3, order: 1, page: 25, kind: 'quiz', title: 'Ⅰ단원 보스 퀴즈',
    scene: { icon: '♛', tag: '단원 마무리', html: '마카롱 상자, 구슬 체, 블록 공장, 구슬 팔찌, 간식 꾸러미, 북과 징을 모두 지나왔어요. 이제 수를 쪼개는 눈으로 문제를 풀어 볼 차례예요.', q: '큰 수를 만나도 소인수분해만 할 수 있으면 풀 수 있을까?' },
    concept: `<ul><li>소수: 약수가 1과 자기 자신뿐인, 1보다 큰 자연수. 1은 소수도 합성수도 아님</li><li>소인수분해: 소인수들만의 곱으로 나타내기, 같은 소인수의 곱은 거듭제곱으로</li><li>최대공약수: 공통인 소인수만, 지수는 작거나 같은 것</li><li>최소공배수: 공통인 소인수는 지수가 크거나 같은 것, 공통이 아닌 소인수도 모두</li></ul>`,
    notes: { ask: ['최대공약수 문제인지 최소공배수 문제인지 어떻게 구별했나요?', '가장 헷갈린 문제는 무엇이고, 어떤 실수를 했나요?'], err: ['51, 57, 91을 소수로 봄', '최대공약수와 최소공배수에서 지수를 고르는 기준을 바꿔 씀'], min: 15 },
    mount(el) {
      el.append(M.quiz([
        { q: '다음 중 소수는?', choices: ['51', '57', '59', '91'], a: 2, ex: '51 = 3 × 17, 57 = 3 × 19, 91 = 7 × 13은 합성수예요. 59의 약수는 1과 59뿐이에요.' },
        { q: '소수와 합성수에 대한 설명으로 옳은 것은?', wide: true, choices: ['1은 가장 작은 소수이다.', '소수는 모두 홀수이다.', '합성수의 약수는 언제나 3개이다.', '소수의 약수는 언제나 2개이다.'], a: 3, ex: '1은 소수도 합성수도 아니고, 2는 짝수인 소수예요. 합성수 6의 약수는 1, 2, 3, 6으로 4개예요.' },
        { q: '색종이 한 장을 반으로 자르고, 자른 종이를 모두 겹쳐 다시 반으로 잘라요. 이렇게 <b>5번</b> 자르면 모두 몇 조각일까요?', choices: ['2<sup>5</sup>조각', '5<sup>2</sup>조각', '(2 × 5)조각', '(2 + 5)조각'], a: 0, ex: '한 번 자를 때마다 2배가 되므로 2 × 2 × 2 × 2 × 2 = 2<sup>5</sup> = 32(조각)이에요.' },
        { q: '3 × 5 × 3 × 3 × 5를 거듭제곱으로 바르게 나타낸 것은?', choices: ['3<sup>2</sup> × 5<sup>3</sup>', '3<sup>3</sup> × 5<sup>2</sup>', '15<sup>5</sup>', '(3 × 3) × (5 × 2)'], a: 1, ex: '3이 3번, 5가 2번 곱해졌으므로 3<sup>3</sup> × 5<sup>2</sup>이에요.' },
        { q: '126을 바르게 소인수분해 한 것은?', choices: ['2 × 7 × 9', '3 × 6 × 7', '2 × 3<sup>2</sup> × 7', '2 × 63'], a: 2, ex: '126 = 2 × 63 = 2 × 3 × 21 = 2 × 3 × 3 × 7이에요. 9, 6, 63은 소수가 아니라서 더 쪼개야 해요.' },
        { q: '48의 약수는 모두 몇 개일까요?', choices: ['10개', '5개', '8개', '12개'], a: 0, ex: '48 = 2<sup>4</sup> × 3이에요. 2<sup>4</sup>의 약수가 5개, 3의 약수가 2개이므로 5 × 2 = 10(개)예요.' },
        { q: '2<sup>2</sup> × 3<sup>3</sup>의 약수가 <b>아닌</b> 것은?', choices: ['2 × 3<sup>2</sup>', '2<sup>3</sup> × 3', '3<sup>3</sup>', '2<sup>2</sup> × 3<sup>2</sup>'], a: 1, ex: '2<sup>3</sup>에는 2가 3개 있어요. 2<sup>2</sup> × 3<sup>3</sup>에는 2가 2개뿐이라 만들 수 없어요.' },
        { q: '색연필 60자루와 지우개 84개를 되도록 많은 학생에게 남김없이 똑같이 나누어 주려고 해요. 몇 명에게 줄 수 있을까요?', choices: ['4명', '6명', '24명', '12명'], a: 3, ex: '60 = 2<sup>2</sup> × 3 × 5, 84 = 2<sup>2</sup> × 3 × 7이므로 최대공약수는 2<sup>2</sup> × 3 = 12예요.' },
        { q: '빨간 불은 14초마다, 파란 불은 21초마다 한 번씩 깜박여요. 방금 두 불이 함께 깜박였다면 다음에 처음으로 함께 깜박이는 때는?', choices: ['7초 뒤', '35초 뒤', '42초 뒤', '294초 뒤'], a: 2, ex: '14 = 2 × 7, 21 = 3 × 7이므로 최소공배수는 2 × 3 × 7 = 42예요.' },
        { q: '다음 중 두 수가 서로소인 것은?', choices: ['15, 28', '14, 35', '33, 57', '26, 65'], a: 0, ex: '15 = 3 × 5, 28 = 2<sup>2</sup> × 7은 공통인 소인수가 없어요. 나머지의 최대공약수는 차례대로 7, 3, 13이에요.' },
        { q: '60에 자연수를 곱해서 어떤 자연수의 제곱이 되게 하려고 해요. 곱할 수 있는 가장 작은 자연수는?', choices: ['6', '15', '30', '60'], a: 1, ex: '60 = 2<sup>2</sup> × 3 × 5에서 3과 5가 하나씩 모자라요. 60 × 15 = 900 = 30<sup>2</sup>이에요.' },
      ]));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand, Pk = M.pick;
  M.genBank[U] = [
    () => { const a = R(1, 8) * 10 + 1; return { q: `${a}부터 ${a + 9}까지의 자연수 중에서 소수는 모두 몇 개인가?`, n: Array.from({ length: 10 }, (_, k) => a + k).filter(isP).length }; },
    () => { const a = R(2, 5), m = Pk([3, 5, 7, 9, 15]), n = 2 ** a * m; return { q: `${n}${J(n, '을', '를')} 소인수분해 했을 때, 소인수 2의 지수는?`, n: a }; },
    () => { const [p, q] = Pk([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]]), a = R(1, 4), b = R(1, 3); return { q: `${pw(p, a)} × ${pw(q, b)}의 약수는 모두 몇 개인가?`, n: (a + 1) * (b + 1) }; },
    () => { const g = Pk([6, 8, 12, 15, 18]), [x, y] = Pk([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]); return { q: `${g * x}, ${g * y}의 최대공약수는?`, n: g }; },
    () => { const g = Pk([2, 3, 4, 5, 6]), [x, y] = Pk([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]); return { q: `${g * x}, ${g * y}의 최소공배수는?`, n: g * x * y }; },
    () => { const m = Pk([2, 3, 5, 6, 7, 10, 15]), k = Pk([2, 3, 4, 6]), n = m * k * k; return { q: `${n}에 자연수를 곱해 어떤 자연수의 제곱이 되게 할 때, 곱할 수 있는 가장 작은 자연수는?`, n: m }; },
    () => { const [p, k] = Pk([[2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [5, 3], [7, 2], [10, 3]]); return { q: `밑이 ${p}, 지수가 ${k}인 거듭제곱의 값은?`, n: p ** k }; },
    () => { const [p, q, r] = Pk([[2, 3, 5], [2, 3, 7], [2, 5, 7], [3, 5, 7], [2, 3, 11]]), n = p * q * r * Pk([1, p]); return { q: `${n}의 소인수를 모두 더한 값은?`, n: p + q + r }; },
  ];
  M.detectCases.push(
    [U, '140을 소인수분해 하기', ['140 = 2 × 70', '2 × 70 = 2 × 2 × 35', '따라서 140 = 2<sup>2</sup> × 35'], 2, '35는 소수가 아니에요. 5 × 7로 더 쪼개야 소인수들만의 곱이 돼요.', '140 = 2<sup>2</sup> × 5 × 7'],
    [U, '소인수분해를 이용하여 28의 약수 모두 구하기', ['28 = 2<sup>2</sup> × 7에서 2<sup>2</sup>의 약수는 2와 4이고, 7의 약수는 7이다', '각각 하나씩 골라 곱하면 14, 28이다', '따라서 28의 약수는 14, 28이다'], 0, '1은 모든 자연수의 약수예요. 2<sup>2</sup>의 약수는 1, 2, 4이고 7의 약수는 1, 7이에요.', '1, 2, 4 중 하나와 1, 7 중 하나를 골라 곱하면 1, 2, 4, 7, 14, 28'],
    [U, '18과 24의 최소공배수 구하기', ['18 = 2 × 3<sup>2</sup>, 24 = 2<sup>3</sup> × 3', '2와 3의 거듭제곱에서 지수가 작은 것을 택한다', '따라서 최소공배수는 2 × 3 = 6'], 1, '지수가 작은 것을 택하면 최대공약수가 돼요. 최소공배수는 지수가 크거나 같은 것을 택해요.', '2<sup>3</sup> × 3<sup>2</sup> = 72'],
    [U, '28과 45가 서로소인지 알아보기', ['28 = 2<sup>2</sup> × 7, 45 = 3<sup>2</sup> × 5', '공통인 소인수가 없으므로 최대공약수는 1이다', '따라서 두 수는 서로소이다'], -1, '두 수가 모두 합성수여도 공통인 소인수가 없으면 서로소예요. 모두 맞아요.', '서로소이다'],
  );
  M.raidBank.push(
    [U, '다음 중 합성수는?', ['41', '43', '47', '49'], 3],
    [U, '90의 소인수를 모두 구하면?', ['2, 5, 9', '2, 3, 5', '1, 2, 3, 5', '2, 3<sup>2</sup>, 5'], 1],
    [U, '2<sup>2</sup> × 3과 2 × 3<sup>2</sup>의 최대공약수는?', ['6', '12', '18', '36'], 0],
    [U, '10과 14의 최소공배수는?', ['2', '35', '70', '140'], 2],
  );
  M.gradeTasks.push({ u: U, q: '연필 72자루와 공책 120권을 되도록 많은 학생에게 남김없이 똑같이 나누어 주려고 한다. 나누어 줄 수 있는 학생 수를 소인수분해를 이용하여 구하는 풀이 과정과 답을 쓰시오.', a: ['72 = 2<sup>3</sup> × 3<sup>2</sup>, 120 = 2<sup>3</sup> × 3 × 5', '되도록 많은 학생에게 똑같이 나누어 주므로 두 수의 최대공약수를 구한다.', '공통인 소인수는 2와 3이므로 2<sup>3</sup> × 3<sup>2</sup> = 72', '답: 72명'],
    c: [['72와 120을 바르게 소인수분해 했다', 2, 1, '두 수 모두 소인수들만의 곱으로 바르게 나타냈어요.'], ['학생 수가 두 수의 최대공약수임을 알았다', 1, 1, '남김없이 똑같이, 되도록 많이 나누는 상황을 바르게 읽었어요.'], ['지수를 바르게 택해 최대공약수를 구했다', 2, 0, '3의 지수는 2와 1 중 작은 것을 택해야 해요. 2<sup>3</sup> × 3 = 24이므로 24명이에요. 공책 120권은 72명에게 남김없이 나눌 수 없어요.']] });
})();
