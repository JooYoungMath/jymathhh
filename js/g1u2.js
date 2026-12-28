/* 1학년 Ⅱ. 정수와 유리수 */
(function () {
  const { h, s, fr } = M, AR = M.art;
  const winAt = (svg, x, y, r = 120) => svg.isConnected && AR.win(svg, x, y, { r });
  const VIG = (w, hh, y = 0) => s('rect', { x: 0, y, width: w, height: hh, fill: 'url(#ja-vig)', 'pointer-events': 'none' });
  const putG = (p, x, y) => { const q = s('g', { transform: `translate(${x},${y})` }); q.append(p); return q; };
  const joy = (...ps) => ps.forEach((p) => p.pose('cheer').face('happy'));
  const U = 'g1u2', D3 = M.d3;
  const INK = '#112135', SUB = '#486176', BLUE = '#2f6fd6', ORG = '#d9641f', GRN = '#12905c', RED = '#cf3f34', VIO = '#7a4ff0';

  M.addCss('g1u2', `
    .m2-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .m2-tabs button { border: 1px solid var(--line); background: #fff; border-radius: 999px; padding: 8px 18px; font-weight: 800; font-size: 1.05rem; cursor: pointer; color: var(--ink); }
    .m2-tabs button.on { background: #112135; color: #b2dffe; border-color: #112135; }
    .m2-res { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 18px; font-size: 1.3rem; font-weight: 800; line-height: 1.6; box-shadow: 0 5px 14px rgba(29, 93, 145, .1); }
    .m2-res small { display: block; font-size: 1.05rem; font-weight: 600; color: #384e6c; }
    .m2-task { background: linear-gradient(160deg, #fefefd, #d8efff); border: 1px solid #b6d6ed; border-radius: 18px; padding: 14px 18px; font-size: 1.25rem; font-weight: 800; line-height: 1.5; box-shadow: 0 5px 0 #a5cfec, 0 12px 22px rgba(29, 93, 145, .16); margin-bottom: 6px; }
    .m2-task small { display: block; font-size: 1rem; font-weight: 600; color: #486176; }
    .m2-task .big { font-size: 1.9rem; }
    .m2-pick { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .m2-pick.one { grid-template-columns: 1fr; }
    .m2-pick button { border: 2px solid var(--line); background: linear-gradient(#fff, #eaf6fe); border-radius: 16px; padding: 12px 16px; min-height: 62px; font-size: 1.3rem; font-weight: 800; cursor: pointer; color: var(--ink); box-shadow: 0 4px 0 #b6d6ed; }
    .m2-pick button:active { transform: translateY(3px); box-shadow: 0 1px 0 #b6d6ed; }
    .m2-pick button.ok { background: #dcf3e6; border-color: #12905c; } .m2-pick button.no { background: #fde2dc; border-color: #cf3f34; opacity: .75; }
    .m2-sg { display: inline-flex; gap: 8px; }
    .m2-sg button { width: 62px; height: 54px; border-radius: 14px; border: 2px solid var(--c); background: #fff; color: var(--c); font-size: 1.9rem; font-weight: 900; line-height: 1; cursor: pointer; box-shadow: 0 4px 0 var(--c); }
    .m2-sg button.on { background: var(--c); color: #fff; }
    .m2-tog { display: flex; flex-wrap: wrap; gap: 8px; }
    .m2-tog button { border: 2px solid #afd1e8; background: #fff; border-radius: 999px; padding: 9px 18px; font-size: 1.12rem; font-weight: 800; cursor: pointer; color: var(--ink); }
    .m2-tog button.on { background: #2f6fd6; border-color: #2f6fd6; color: #fff; }
    .m2-tog button.bad { outline: 3px solid #cf3f34; outline-offset: 2px; }
    .m2-tb { width: 100%; border-collapse: separate; border-spacing: 5px; font-size: 1.1rem; font-weight: 800; table-layout: fixed; }
    .m2-tb th { font-size: 1rem; color: #486176; padding: 4px; }
    .m2-tb td { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 9px 3px; font-size: 1rem; text-align: center; min-height: 48px; }
    .m2-tb td.p { background: #ddf1ff; color: #b04c10; } .m2-tb td.n { background: #e2edff; color: #1f55b0; }
    .m2-ex { background: #eaf6fe; border: 1px solid #b6e2ff; border-radius: 12px; padding: 10px 16px; font-size: 1.12rem; line-height: 1.6; }
    .m2-hint { color: #b8321f; font-weight: 700; font-size: 1.1rem; min-height: 1.6em; }
    .m2-hint.g { color: #0b7a50; }
    .m2-nc { position: relative; min-width: 112px; padding: 16px 14px; border-radius: 16px; border: 0; font-size: 1.7rem; font-weight: 900; color: #fff; cursor: pointer; background: var(--c); box-shadow: 0 6px 0 rgba(5, 25, 52, .35), 0 12px 18px rgba(5, 25, 52, .2), inset 0 2px 0 rgba(255, 255, 255, .45); }
    .m2-nc.sel { outline: 5px solid #f0b429; transform: translateY(-5px); }
    .m2-nc.pos { --c: linear-gradient(#f39b5c, #cc5a17); } .m2-nc.neg { --c: linear-gradient(#6ea2f3, #2a62cc); } .m2-nc.zero { --c: linear-gradient(#8fa1b0, #5e6d7a); }
    .m2-cards { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; align-items: center; min-height: 104px; padding: 14px; }
    .m2-safe { background: linear-gradient(160deg, #5b6a77, #2c3742); border-radius: 22px; padding: 24px 18px; min-height: 190px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 0 #1b232b, 0 20px 34px rgba(30, 20, 10, .35), inset 0 2px 0 rgba(255, 255, 255, .3); }
    .m2-scr { background: #14202a; color: #d8eefe; border-radius: 14px; padding: 20px 16px; font-size: 2.15rem; font-weight: 800; line-height: 2; text-align: center; width: 100%; box-shadow: inset 0 4px 12px rgba(0, 0, 0, .6); }
    .m2-scr button { font: inherit; line-height: 1; min-width: 50px; height: 50px; margin: 0 5px; border: 0; border-radius: 12px; color: #112135; background: linear-gradient(#ffe9b0, #d9a441); cursor: pointer; box-shadow: 0 4px 0 #1b6dab; vertical-align: middle; padding: 0 8px; }
    .m2-scr button.hot { background: linear-gradient(#a9f0cb, #2fa873); box-shadow: 0 4px 0 #12613f; }
    .m2-scr button.pw { font-size: 1.05rem; min-width: 40px; height: 38px; vertical-align: super; border-radius: 10px; margin: 0 3px; }
    .m2-scr .nb { white-space: nowrap; }
    .m2-locks { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin: 12px 0; }
    .m2-locks i { width: 38px; height: 38px; border-radius: 50%; font-style: normal; display: grid; place-items: center; font-weight: 900; color: #fff; background: radial-gradient(circle at 35% 30%, #bccbd8, #6d7d8a); box-shadow: 0 3px 6px rgba(5, 25, 52, .3); }
    .m2-locks i.on { background: radial-gradient(circle at 35% 30%, #a9f0cb, #12905c); }
    .m2-board { position: relative; height: 150px; perspective: 800px; max-width: 420px; margin: 0 auto; width: 100%; }
    .m2-board i { position: absolute; inset: 8px 0; border-radius: 22px; display: grid; place-items: center; font-style: normal; font-weight: 900; font-size: 2.1rem; color: #fff; backface-visibility: hidden; -webkit-backface-visibility: hidden; transition: transform .55s; box-shadow: 0 12px 24px rgba(5, 25, 52, .3), inset 0 3px 0 rgba(255, 255, 255, .45); }
    .m2-board i.f { background: linear-gradient(#f39b5c, #cc5a17); } .m2-board i.b { background: linear-gradient(#6ea2f3, #2a62cc); }
    .m2-n { white-space: nowrap; }
    @media (max-width: 640px) {
      .m2-mt { font-size: 30px; } .m2-c > .slider { flex: 1 1 100%; min-width: 0; }
      .m2-dc > .col { display: contents; } .m2-dc > .col > * { flex: 1 1 100%; max-width: 100%; } .m2-dc .m2-tb { order: 5; } .m2-dc .m2-last { order: 6; }
      .m2-rw > .col { flex: 1 1 100%; max-width: none !important; min-width: 0; }
      .m2-pick { gap: 8px; } .m2-pick button { font-size: 1.08rem; padding: 10px 6px; }
      .m2-res { font-size: 1.12rem; padding: 10px 12px; } .m2-task { font-size: 1.12rem; padding: 12px 14px; }
      .m2-scr { font-size: 1.4rem; padding: 14px 6px; } .m2-scr button { min-width: 38px; height: 40px; margin: 0 2px; }
      .m2-scr button.pw { min-width: 30px; height: 30px; font-size: .9rem; }
      .m2-nc { min-width: 76px; font-size: 1.3rem; padding: 14px 8px; } .m2-cards { gap: 10px; padding: 6px; }
      .m2-rw .slider { min-width: 0; padding: 8px 12px; gap: 8px; } .m2-tb { font-size: .95rem; border-spacing: 3px; }
    }
  `);

  /* ---------- 공통 ---------- */
  /* 숫자로 끝나는 말 뒤의 조사: 읽는 소리로 고른다 (소수도 마지막 숫자의 소리) */
  const J = (n, a, b) => { const e = String(n).slice(-1); if (a === '으로') return '036'.includes(e) ? '으로' : '로'; return '013678'.includes(e) ? a : b; };
  const IE = (n) => J(n, '이에요', '예요');
  const sg = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0');
  const pn = (n) => (n === 0 ? '0' : '(' + sg(n) + ')');
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 20, 'font-weight': o.w || 800, fill: o.c || INK, text: t }); if (o.m) e.setAttribute('class', 'm2-mt'); if (o.halo) { e.setAttribute('stroke', o.halo); e.setAttribute('stroke-width', 5); e.setAttribute('paint-order', 'stroke'); e.setAttribute('stroke-linejoin', 'round'); } g.append(e); return e; };
  /* SVG 안의 분수: 가운데가 (x, y) */
  const fracG = (x, y, sign, n, d, o = {}) => {
    const sz = o.sz || 20, c = o.c || INK, w = Math.max(String(n).length, String(d).length) * sz * .6 + 4, g = s('g'), dx = sign ? sz * .36 : 0;
    if (sign) T(g, x - w / 2 - 1, y + sz * .34, sign, { sz, c });
    T(g, x + dx, y - 5, n, { sz, c }); T(g, x + dx, y + sz * .86, d, { sz, c });
    g.append(s('line', { x1: x + dx - w / 2, x2: x + dx + w / 2, y1: y, y2: y, stroke: c, 'stroke-width': 2.2 })); return g;
  };
  /* 움직임 관리: 이름이 같으면 앞의 것을 멈춘다. 화면이 가려져도 끝 상태는 꼭 만든다 */
  const animator = () => {
    const live = new Map();
    const stop = (k) => { const o = live.get(k); if (o) { o.dead = true; cancelAnimationFrame(o.r); clearTimeout(o.t); live.delete(k); } };
    return {
      run(k, ms, f, done) {
        stop(k); const o = { dead: false }, t0 = performance.now(); live.set(k, o);
        const end = () => { if (o.dead) return; stop(k); f(1); done && done(); };
        const tick = () => { if (o.dead) return; const p = (performance.now() - t0) / ms; if (p >= 1) return end(); f(p < .5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p)); o.r = requestAnimationFrame(tick); };
        o.r = requestAnimationFrame(tick); o.t = setTimeout(end, ms + 60);
      },
      stop, busy: (k) => live.has(k), all() { [...live.keys()].forEach(stop); },
    };
  };
  const svgBox = (svg) => h('div', { class: 'svgbox' }, svg);
  const tabs = (el, list) => {
    let off = null; const bar = h('div', { class: 'm2-tabs' }), box = h('div');
    const open = (i) => { off && off(); off = null; M.clear(box); [...bar.children].forEach((b, k) => b.classList.toggle('on', k === i)); off = list[i][1](box) || null; };
    list.forEach(([t], i) => bar.append(h('button', { onclick: () => open(i) }, t)));
    el.append(bar, box); open(0);
    return () => { off && off(); };
  };
  const signPick = (v, on) => { const el = h('div', { class: 'm2-sg' }); const draw = () => { M.clear(el); [[1, '+', ORG], [-1, '−', BLUE]].forEach(([k, t, c]) => el.append(h('button', { class: v === k ? 'on' : '', style: { '--c': c }, 'aria-label': k > 0 ? '양의 부호' : '음의 부호', onclick: () => { v = k; draw(); on && on(v); } }, t))); }; draw(); return { el, get: () => v, set: (k) => { v = k; draw(); } }; };
  /* 보기에서 고르기 묶음: items = [문제, 맞는 답, [틀린 답], 까닭] */
  const pickGame = (el, items, endMsg, one) => {
    let i = 0, first = 0, list = M.shuffle(items);
    const draw = () => {
      M.clear(el);
      if (i >= list.length) { el.append(h('div', { class: 'm2-task', style: { textAlign: 'center' }, html: `${endMsg}<small>${list.length}문제 중 한 번에 맞힌 문제는 ${first}개</small>` }), h('div', { class: 'ctrls m2-c', style: { justifyContent: 'center' } }, M.btn('다시 하기', () => { i = 0; first = 0; list = M.shuffle(items); draw(); }, 'primary'))); return; }
      const [q, ok, bad, why] = list[i]; let miss = false, over = false;
      const grid = h('div', { class: 'm2-pick' + (one ? ' one' : '') }), fb = h('div', { style: { marginTop: '12px', minHeight: '64px' } });
      M.shuffle([ok, ...bad]).forEach((c) => { const b = h('button', { html: `<span>${c}</span>`, onclick: () => {
        if (over || b.classList.contains('no')) return;
        if (c === ok) { over = true; b.classList.add('ok'); if (!miss) first++; M.cheer(i === list.length - 1 ? '모두 해냈어요!' : '맞아요!'); M.clear(fb).append(h('div', { class: 'm2-ex', html: why }), h('div', { class: 'ctrls m2-c' }, M.btn(i === list.length - 1 ? '결과 보기' : '다음 문제 ▶', () => { i++; draw(); }, 'primary'))); }
        else { miss = true; b.classList.add('no'); M.shake(b); M.clear(fb).append(h('div', { class: 'm2-hint' }, '다시 생각해 봐요. 부호와 숫자를 따로 살펴보세요.')); }
      } }); grid.append(b); });
      el.append(h('div', { class: 'm2-task', html: `<small>${i + 1} / ${list.length}</small>${q}` }), h('div', { style: { height: '10px' } }), grid, fb);
    };
    draw();
  };
  /* 돌 하나 (+1 또는 −1) */
  const stone = (v, r = 22) => { const g = s('g'); g.append(D3.shadow(0, r * .95, r * .85, r * .24, .3), s('circle', { r, fill: D3.ball(v > 0 ? '#ef8434' : '#3f7fe0') }), s('ellipse', { cx: -r * .32, cy: -r * .46, rx: r * .3, ry: r * .17, fill: '#fff', opacity: .55 })); T(g, 0, r * .42, v > 0 ? '+' : '−', { sz: r * 1.35, c: '#fff', w: 900 }); return g; };

  /* =========================================================
     1. 엘리베이터
     ========================================================= */
  M.reg('g1u2a1', {
    unit: U, sec: 0, order: 1, page: 32, kind: 'op', title: '바다 엘리베이터: 해수면 위와 아래를 수 하나로',
    scene: { icon: '±', tag: '바다 엘리베이터', html: '상상 속 바다 연구소에는 하늘 위 둥지부터 바닷속 난파선까지 오가는 엘리베이터가 있어요. 그런데 “40 m로 가 주세요.”라고 하면 엘리베이터가 움직이지 못해요. <b>위로 40 m</b>인지 <b>아래로 40 m</b>인지 알 수 없으니까요.', q: '위와 아래를 말로 쓰지 않고 수에 담으려면 무엇을 붙이면 좋을까?' },
    concept: `<ul><li>서로 반대되는 성질의 두 양은 <b>기준을 0</b>으로 두고, 한쪽에는 <b>양의 부호 +</b>, 다른 쪽에는 <b>음의 부호 −</b>를 붙여 나타내요.</li>
      <li>0이 아닌 수에 양의 부호 +를 붙인 수를 <b>양수</b>, 음의 부호 −를 붙인 수를 <b>음수</b>라고 해요. <b>0은 양수도 아니고 음수도 아니에요.</b></li>
      <li>기준을 옮기면 같은 곳도 다른 수로 나타내요. 그래서 기준이 무엇인지 먼저 말해야 해요.</li></ul>`,
    notes: { ask: ['0 m는 “아무것도 없다”는 뜻일까요, “기준”이라는 뜻일까요?', '기준을 난파선으로 옮기면 음수가 사라지는 까닭은 무엇일까요?', '우리 주변에서 0이 기준이 되는 예를 하나씩 말해 볼까요?'], err: ['0을 양수라고 생각함', '아래쪽으로 40 m를 +40으로 쓰고 말로 “아래”를 덧붙임'], min: 10 },
    mount(el) {
      const PL = [['갈매기 둥지', 50], ['전망 카페', 30], ['배 갑판', 10], ['해초밭', -20], ['문어네 집', -40], ['난파선', -60]];
      const A = animator();
      const W = 560, HH = 530, Y = (m) => 46 + (60 - m) * 3.6;
      const scene = () => {
        const svg = M.svg(W, HH), id = 'm2w' + Math.random().toString(36).slice(2, 7), bg = s('g'), lab = s('g'), lift = s('g'), base = s('g'), rider = AR.PEOPLE.minjun({ h: 27, look: .5 });
        svg.append(s('defs', null, s('linearGradient', { id: id + 'a', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#a9d8f5' }), s('stop', { offset: 1, 'stop-color': '#f3f8ec' })), s('linearGradient', { id: id + 'b', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#2f8fc0' }), s('stop', { offset: 1, 'stop-color': '#0b2c52' }))), bg, lab, lift, base);
        bg.append(s('rect', { x: 0, y: 0, width: W, height: Y(0), fill: `url(#${id}a)` }), s('circle', { cx: 70, cy: 56, r: 30, fill: D3.ball('#ffd46b') }));
        [[430, 36, 1], [66, 140, .8]].forEach(([x, y, k]) => bg.append(s('g', { transform: `translate(${x},${y}) scale(${k})`, opacity: .9 }, s('ellipse', { rx: 40, ry: 13, fill: '#fff' }), s('circle', { cx: -12, cy: -9, r: 15, fill: '#fff', 'data-d3': 1 }), s('circle', { cx: 12, cy: -7, r: 12, fill: '#fff', 'data-d3': 1 }))));
        bg.append(s('rect', { x: 0, y: Y(0), width: W, height: HH - Y(0), fill: `url(#${id}b)` }));
        let d = `M0,${Y(0)}`; for (let x = 0; x < W; x += 40) d += ` q10,-8 20,0 t20,0`; bg.append(s('path', { d: d + ` V${Y(0) + 16} H0 Z`, fill: '#8fd3ee', opacity: .65 }));
        bg.append(s('path', { d: `M0,${HH} V${Y(-60) + 16} Q90,${Y(-60) + 2} 190,${Y(-60) + 18} T400,${Y(-60) + 14} T560,${Y(-60) + 8} V${HH} Z`, fill: D3.face('#b99a63') }));
        [[90, 60], [330, 90], [470, 50]].forEach(([x, w]) => bg.append(s('path', { d: `M${x},${Y(0) + 14} h${w} l-70,${HH - Y(0) - 60} h${-w * 1.5} Z`, fill: '#dff6ff', opacity: .09 })));
        [[60, 330, 5], [74, 356, 3], [120, 420, 6], [520, 330, 4], [534, 390, 6], [508, 440, 3]].forEach(([x, y, r]) => bg.append(s('circle', { cx: x, cy: y, r, fill: '#dff6ff', opacity: .4, stroke: '#fff', 'stroke-width': 1, 'data-d3': 1 })));
        bg.append(VIG(W, HH));
        /* 승강로 */
        bg.append(s('path', { d: `M262,22 l14,-10 v${Y(-60) + 12} l-14,10 Z`, fill: '#5c6b78' }), s('path', { d: 'M188,22 l14,-10 h74 l-14,10 Z', fill: '#e8eef2' }), s('rect', { x: 188, y: 22, width: 74, height: Y(-60) + 2, fill: D3.cyl('#aebdca'), opacity: .82 }), s('line', { x1: 225, x2: 225, y1: 24, y2: Y(-60) + 20, stroke: '#4a5863', 'stroke-width': 3, opacity: .55 }));
        /* 장소 그림 */
        const at = (m, f) => { const g = s('g', { transform: `translate(326,${Y(m)})` }); f(g); bg.append(g); };
        const ledge = (g, c) => g.append(s('path', { d: 'M-50,14 l8,-7 h84 l-8,7 Z', fill: M.mixColor(c, '#ffffff', .35) }), s('rect', { x: -50, y: 14, width: 84, height: 7, fill: D3.face(c) }));
        at(50, (g) => { ledge(g, '#a87b45'); g.append(s('path', { d: 'M-24,12 q22,16 44,0 l-5,-7 h-34 Z', fill: D3.face('#8a5a28') }), s('ellipse', { cx: -2, cy: -4, rx: 17, ry: 10, fill: D3.ball('#f3f3f3') }), s('circle', { cx: 13, cy: -13, r: 8, fill: D3.ball('#f7f7f7') }), s('path', { d: 'M20,-14 l11,3 l-11,3 Z', fill: '#f0a326' }), s('circle', { cx: 15, cy: -15, r: 1.6, fill: INK, 'data-d3': 1 })); });
        at(30, (g) => { ledge(g, '#8fa1af'); g.append(D3.box(-32, -13, 50, 24, 9, '#e8825a'), s('rect', { x: -26, y: -7, width: 12, height: 10, fill: '#ffe9b0' }), s('rect', { x: -8, y: -7, width: 12, height: 10, fill: '#ffe9b0' }), putG(AR.PEOPLE.seoa({ h: 38, look: -.6 }), 27, 13)); });
        at(10, (g) => { g.append(D3.box(-14, -14, 26, 13, 6, '#e9f4fc'), s('path', { d: 'M-46,0 H42 L30,26 H-34 Z', fill: AR.mat.wood('#cf5a44'), filter: 'url(#jm-sh)' }), putG(AR.PEOPLE.doyun({ h: 36, look: -.6 }), 28, 1)); });
        at(-20, (g) => { ledge(g, '#6b8a7a'); [-26, -8, 10].forEach((x, i) => g.append(s('path', { d: `M${x},12 q-9,-12 0,-20 q9,-9 2,-20`, fill: 'none', stroke: ['#4fc07a', '#2f9e62', '#6ad08e'][i], 'stroke-width': 6, 'stroke-linecap': 'round' }))); });
        at(-40, (g) => { ledge(g, '#6b7a8a'); [-20, -10, 0, 10].forEach((x) => g.append(s('path', { d: `M${x},0 q-6,8 0,13`, fill: 'none', stroke: '#c04f7c', 'stroke-width': 6, 'stroke-linecap': 'round' }))); g.append(s('circle', { cx: -5, cy: -8, r: 18, fill: D3.ball('#e86a9c') })); [-11, 2].forEach((x) => g.append(s('circle', { cx: x, cy: -8, r: 4, fill: '#fff', 'data-d3': 1 }), s('circle', { cx: x + 1, cy: -7, r: 2, fill: INK, 'data-d3': 1 }))); });
        at(-60, (g) => { g.append(s('g', { transform: 'rotate(-7)' }, s('path', { d: 'M-46,-4 H36 L24,20 H-32 Z', fill: D3.face('#7a5230') }), s('rect', { x: -9, y: -32, width: 5, height: 29, fill: '#5a3a1e' }), s('path', { d: 'M-4,-30 l22,9 l-22,8 Z', fill: '#abc4d9' }))); });
        lift.append(s('g', { filter: 'url(#jm-sh)' }, D3.box(194, -17, 56, 34, 10, '#f0b429'), s('rect', { x: 200, y: -13, width: 44, height: 27, rx: 4, fill: '#dff1fb' })), putG(rider, 222, 14), s('path', { d: 'M204,-11 h10 l-9,22 h-3 v-20 Z', fill: '#fff', opacity: .55 }));
        const put = (m) => lift.setAttribute('transform', `translate(0,${Y(m)})`); put(0);
        const labels = (b, show) => {
          M.clear(lab);
          for (let m = 60; m >= -60; m -= 10) { const v = m - b, sky = m >= 0; T(lab, 172, Y(m) + 6, sg(v), { sz: v === 0 ? 22 : 18, a: 'end', c: v === 0 ? (sky ? '#b8321f' : '#ffd46b') : sky ? '#2a3a48' : '#e8f4fb', w: v === 0 ? 900 : 700 }); lab.append(s('line', { x1: 177, x2: 188, y1: Y(m), y2: Y(m), stroke: sky ? '#2a3a48' : '#e8f4fb', 'stroke-width': 2.5 })); }
          PL.forEach(([n, m]) => T(lab, 382, Y(m) + 6, show ? `${n} ${sg(m - b)}` : n, { sz: 19, a: 'start', c: m > 0 ? INK : '#fff' }));
        };
        return { svg, put, labels, base };
      };
      const ride = (box) => {
        const S = scene(); S.labels(0, false); let pos = 0, num = 0, i = 0;
        S.base.append(s('path', { d: `M6,${Y(0)} H146 M278,${Y(0)} H552`, stroke: '#cf3f34', 'stroke-width': 3, 'stroke-dasharray': '9 6' })); T(S.base, 8, Y(0) - 9, '해수면', { sz: 18, a: 'start', c: '#b8321f' });
        const mis = [['갈매기 둥지에 간식을 배달해요.', '둥지는 해수면보다 50 m 높아요.', 50], ['문어네 집에 등불을 배달해요.', '문어네 집은 해수면보다 40 m 낮아요.', -40], ['배 갑판에 밧줄을 배달해요.', '갑판은 해발 10 m예요.', 10], ['난파선을 조사하러 가요.', '난파선은 해저 60 m에 있어요.', -60], ['돌아와서 해수면에 엘리베이터를 세워요.', '기준이 되는 곳이에요. 어떤 수로 나타낼까요?', 0]];
        const task = h('div', { class: 'm2-task' }), fb = h('div', { class: 'm2-hint' }), sp = signPick(1, () => show()), pad = h('div', { class: 'm2-res' });
        const sl = M.slider({ label: '거리', min: 0, max: 60, step: 10, value: 0, fmt: (v) => v + ' m', onInput: (v) => { num = v; show(); } });
        const show = () => { pad.innerHTML = `엘리베이터에 넣을 수: <b style="font-size:1.8rem;color:${num === 0 ? INK : sp.get() > 0 ? ORG : BLUE}">${sg(sp.get() * num)}</b>`; };
        const load = () => { const m = mis[i]; task.innerHTML = m ? `<small>배달 ${i + 1} / ${mis.length}</small>${m[0]}<small>${m[1]}</small>` : '배달 끝! 위는 +, 아래는 −, 기준은 0이에요.<small>위에 있는 단추 ‘기준 옮기기’도 해 보세요.</small>'; };
        const go = M.btn('출발!', () => {
          if (A.busy('lift')) return; const to = sp.get() * num, from = pos; fb.textContent = '';
          A.run('lift', 400 + Math.abs(to - from) * 14, (p) => { pos = from + (to - from) * p; S.put(pos); }, () => {
            pos = to; const m = mis[i]; if (!m) return;
            if (to === m[2]) { fb.className = 'm2-hint g'; fb.textContent = to === 0 ? '도착! 0은 기준이라 +나 −를 붙이지 않아요.' : `도착! 해수면보다 ${Math.abs(to)} m ${to > 0 ? '높은 곳은 양수' : '낮은 곳은 음수'} ${sg(to)}${J(Math.abs(to), '이에요', '예요')}.`; i++; M.cheer(i === mis.length ? '배달을 모두 마쳤어요!' : '배달 성공!'); winAt(S.svg, to ? 322 : 222, Y(to), 80); load(); }
            else { fb.className = 'm2-hint'; fb.textContent = to === -m[2] ? '거리는 맞는데 방향이 반대예요. 부호를 살펴보세요.' : `여기는 ${sg(to)} m인 곳이에요. 거리를 다시 확인해 보세요.`; }
          });
        }, 'primary lg');
        load(); show();
        box.append(h('div', { class: 'row m2-rw' }, h('div', { class: 'col', style: { flex: '1.15' } }, svgBox(S.svg)), h('div', { class: 'col' }, task, h('div', { class: 'ctrls m2-c' }, h('b', null, '부호'), sp.el), sl.el, pad, h('div', { class: 'ctrls m2-c' }, go), fb)));
        return () => A.all();
      };
      const move = (box) => {
        const S = scene(); let b = 0, i = 0;
        const qs = [['해초밭이 0이 되도록 기준을 옮겨 보세요.', -20], ['배 갑판이 +50이 되도록 기준을 옮겨 보세요.', -40], ['여섯 곳 가운데 음수인 곳이 하나도 없게 해 보세요.', -60]];
        const task = h('div', { class: 'm2-task' }), info = h('div', { class: 'm2-res' }), fb = h('div', { class: 'm2-hint' });
        const load = () => { task.innerHTML = qs[i] ? `<small>도전 ${i + 1} / ${qs.length}</small>${qs[i][0]}` : '도전 끝! 장소는 그대로인데 수가 바뀌었어요.<small>수가 나타내는 것은 “기준에서 어느 쪽으로 얼마만큼”이에요.</small>'; };
        const line = s('g'); S.base.append(line); line.append(s('path', { d: 'M40,0 H124 M278,0 H374', stroke: '#cf3f34', 'stroke-width': 3.5 }), s('circle', { cx: 42, cy: 0, r: 19, class: 'handle', fill: 'url(#jm-ball-w)', stroke: '#cf3f34', 'stroke-width': 4 })); T(line, 42, 7, '0', { sz: 20, c: '#b8321f' }).setAttribute('pointer-events', 'none');
        const draw = () => { line.setAttribute('transform', `translate(0,${Y(b)})`); S.labels(b, true); const c = PL.map((p) => p[1] - b); info.innerHTML = `양수 ${c.filter((v) => v > 0).length}곳, 음수 ${c.filter((v) => v < 0).length}곳, 0인 곳 ${c.filter((v) => v === 0).length}곳<small>빨간 선이 지금의 기준이에요.</small>`; };
        const set = (v) => { b = cl(Math.round(v / 10) * 10, -60, 60); sl.set(b); draw(); };
        const sl = M.slider({ label: '기준 위치', min: -60, max: 60, step: 10, value: 0, fmt: (v) => (v === 0 ? '해수면' : v > 0 ? '위 ' + v : '아래 ' + -v), onInput: (v) => { b = v; draw(); } });
        M.drag(S.svg, line.querySelector('.handle'), (p) => set(60 - (p.y - 46) / 3.6));
        const chk = M.btn('확인', () => { if (!qs[i]) return; if (b === qs[i][1]) { i++; fb.className = 'm2-hint g'; fb.textContent = '맞아요. 기준이 바뀌면 부호도 바뀔 수 있어요.'; M.cheer(i === qs.length ? '기준의 비밀을 찾았어요!' : '좋아요!'); winAt(S.svg, 82, Y(b), 80); load(); } else { fb.className = 'm2-hint'; fb.textContent = '아직이에요. 그림 속 장소 옆의 수를 읽어 보세요.'; } }, 'primary');
        load(); draw();
        box.append(h('div', { class: 'row m2-rw' }, h('div', { class: 'col', style: { flex: '1.15' } }, svgBox(S.svg)), h('div', { class: 'col' }, task, h('div', { class: 'muted' }, '빨간 0 손잡이를 위아래로 끌거나 슬라이더를 움직여요.'), sl.el, info, h('div', { class: 'ctrls m2-c' }, chk), fb)));
      };
      const daily = (box) => pickGame(box, [
        ['용돈 2000원을 받은 것을 +2000으로 나타내면, 떡볶이를 사느라 1500원을 쓴 것은?', '−1500', ['+1500', '−500', '+500'], '받은 것과 쓴 것은 서로 반대예요. 쓴 돈에는 음의 부호를 붙여 −1500으로 나타내요.'],
        ['약속 시각 10분 전을 −10으로 나타내면, 약속 시각 5분 후는?', '+5', ['−5', '+15', '−15'], '기준은 약속 시각이에요. 전이 −이면 후는 +예요.'],
        ['몸무게가 2 kg 줄어든 것을 −2로 나타내면, 3 kg 늘어난 것은?', '+3', ['−3', '+1', '−1'], '느는 것과 주는 것은 서로 반대예요. 늘어난 쪽에는 +를 붙여요.'],
        ['동쪽으로 8 m 간 것을 +8로 나타내면, 서쪽으로 6 m 간 것은?', '−6', ['+6', '+2', '−2'], '동쪽과 서쪽은 반대 방향이라서 서쪽에는 −를 붙여요.'],
        ['해저 30 m를 −30으로 나타내면, 0으로 나타내는 곳은?', '해수면', ['바다 밑바닥', '해저 1 m', '산꼭대기'], '해저와 해발을 나누는 기준은 해수면이에요. 기준이 0이에요.'],
      ], '생활 속 반대말에 부호를 붙였어요!');
      const off = tabs(el, [['1. 수 하나로 배달하기', ride], ['2. 기준 옮기기', move], ['3. 생활 속 부호', daily]]);
      return () => { off(); A.all(); };
    },
  });

  /* =========================================================
     2. 빨랫줄 수직선
     ========================================================= */
  M.reg('g1u2a2', {
    unit: U, sec: 0, order: 2, page: 34, kind: 'game', title: '빨랫줄 수직선: 수 카드를 제자리에 걸어요',
    scene: { icon: '0', tag: '마당 빨랫줄', html: '마당에 길고 곧은 빨랫줄이 있어요. 가운데 기둥이 <b>0</b>이고, 양쪽으로 똑같은 간격마다 매듭이 있어요. 그런데 카드 바구니에는 매듭 위가 아니라 <b>매듭과 매듭 사이</b>에 걸어야 하는 수도 섞여 있어요.', q: '매듭 사이를 몇 칸으로 나누면 그 수가 제자리에 걸릴까?' },
    concept: `<ul><li>양의 정수, 0, 음의 정수를 통틀어 <b>정수</b>라고 해요. 양의 정수는 자연수와 같아요.</li>
      <li>양의 유리수, 0, 음의 유리수를 통틀어 <b>유리수</b>라고 해요. 3 = ${fr(3, 1)}처럼 나타낼 수 있으므로 <b>정수는 모두 유리수</b>예요.</li>
      <li>직선 위에 원점 0을 정하고 오른쪽에 양수, 왼쪽에 음수를 나타낸 것을 <b>수직선</b>이라고 해요. 유리수는 모두 수직선 위에 나타낼 수 있어요.</li></ul>`,
    notes: { ask: [`${fr(9, 3)}는 정수일까요, 정수가 아닌 유리수일까요?`, '−0.75를 걸 때 매듭 사이를 왜 4칸으로 나누면 편할까요?', '이름표를 ‘정수’에만 붙이고 ‘유리수’에는 붙이지 않으면 무엇이 잘못일까요?'], err: [`−${fr(4, 3)}를 −1의 오른쪽에 찍음(절댓값이 커지는 방향을 거꾸로 생각함)`, '분수 모양이면 무조건 정수가 아니라고 판단함'], min: 12 },
    mount(el) {
      const CARDS = [[-2, 1, '−2'], [5, 2], [3, 1, null, [9, 3]], [-4, 3], [0, 1, '0'], [11, 3], [-3, 4, '−0.75'], [-23, 5, '−4.6'], [1, 1, '+1']].map(([n, d, t, f]) => ({ v: n / d, n: f ? f[0] : Math.abs(n), d: f ? f[1] : d, t, neg: n < 0, int: d === 1, html: t || (n < 0 ? '−' : '+') + fr(f ? f[0] : Math.abs(n), f ? f[1] : d) }));
      const NAMES = ['양수', '음수', '자연수', '정수', '유리수'];
      const truth = (c) => [c.v > 0, c.v < 0, c.int && c.v > 0, c.int, true];
      let list, i, pos, div, hung, phase, on, first;
      const W = 980, HH = 300, X = (v) => 490 + v * 84, RY = 118, svg = M.svg(W, HH), bg = s('g'), tk = s('g'), hg = s('g'), cur = s('g'); svg.append(bg, tk, hg, cur);
      const helper = AR.PEOPLE.haneul({ h: 104, look: -.7, pose: 'pointL' }); let fresh = null;
      bg.append(AR.scene('field', { w: W, h: HH, ground: 236, seed: 5, trees: 2, clouds: 2 }));
      [20, 490, 960].forEach((x) => bg.append(D3.shadow(x + 10, 262, 26, 6, .3), s('rect', { x: x - 8, y: 60, width: 16, height: 202, rx: 5, fill: AR.mat.wood('#a8743c', 'v') }), s('ellipse', { cx: x, cy: 61, rx: 10, ry: 5, fill: '#d9a86a' })));
      bg.append(s('line', { x1: 14, x2: 966, y1: RY + 3, y2: RY + 3, stroke: '#000', 'stroke-width': 5, opacity: .14 }), s('line', { x1: 10, x2: 970, y1: RY, y2: RY, stroke: '#7a4a1c', 'stroke-width': 5 }), s('line', { x1: 10, x2: 970, y1: RY - 1.5, y2: RY - 1.5, stroke: '#e6b877', 'stroke-width': 1.6 }), putG(helper, 922, 292));
      const head = h('div', { class: 'm2-task', style: { textAlign: 'center' } }), panel = h('div'), fb = h('div', { class: 'm2-hint' });
      const drawTicks = () => { M.clear(tk); for (let k = -5 * div; k <= 5 * div; k++) if (k % div) tk.append(s('line', { x1: X(k / div), x2: X(k / div), y1: RY - 9, y2: RY + 9, stroke: VIO, 'stroke-width': 3 })); for (let v = -5; v <= 5; v++) { tk.append(s('circle', { cx: X(v), cy: RY, r: 7.5, fill: D3.ball(v ? '#b9803f' : '#cf3f34') })); T(tk, X(v), RY - 20, sg(v), { m: 1, sz: 20, c: v ? INK : '#b8321f', halo: '#d6ebf4' }); } };
      const cardG = (c, small) => { const g = s('g'), w = small ? (c.t && c.t.length > 4 ? 54 : 42) : 68, hh = small ? 48 : 66; g.append(s('line', { x1: 0, x2: 0, y1: 0, y2: 24, stroke: '#7a4a1c', 'stroke-width': 3 }), s('g', { filter: 'url(#jm-sh)' }, s('rect', { x: -w / 2, y: 22, width: w, height: hh, rx: 8, fill: AR.mat.paper(c.v > 0 ? '#ffd9b8' : c.v < 0 ? '#cfe0ff' : '#eef4f8'), stroke: '#fff', 'stroke-width': 1.5 })), s('rect', { x: -5, y: -9, width: 10, height: 34, rx: 3, fill: D3.cyl('#f0b429') })); const sz = small ? 17 : 23; if (c.t) T(g, 0, 22 + hh / 2 + sz * .36, c.t, { sz }); else g.append(fracG(0, 22 + hh / 2 + 1, c.neg ? '−' : '+', c.n, c.d, { sz })); return g; };
      const handle = s('g', { class: 'handle' }); cur.append(handle);
      const place = () => handle.setAttribute('transform', `translate(${X(pos)},${RY})`);
      const snap = (v) => { pos = cl(Math.round(v * div) / div, -5, 5); place(); };
      M.drag(svg, handle, (p) => { if (phase === 0) snap((p.x - 490) / 84); });
      const drawH = () => { M.clear(hg); hung.forEach((c) => { const g = cardG(c, true); hg.append(putG(g, X(c.v), RY)); if (c === fresh && !AR.quiet() && g.animate) { g.style.transformBox = 'view-box'; g.style.transformOrigin = '0 0'; g.animate([-16, 12, -8, 4, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1100, easing: 'ease-in-out' }); } }); fresh = null; };
      const load = () => {
        fb.textContent = ''; M.clear(panel); M.clear(handle); drawH();
        if (i >= list.length) { head.innerHTML = `카드 아홉 장을 모두 걸었어요! 이름표를 한 번에 맞힌 카드는 ${first}장이에요.<small>정수가 아닌 유리수도 모두 줄 위에 자기 자리가 있어요.</small>`; panel.append(h('div', { class: 'ctrls m2-c', style: { justifyContent: 'center' } }, M.btn('다시 하기', start, 'primary'))); return; }
        const c = list[i]; phase = 0; pos = 0; div = 1; drawTicks(); handle.append(s('rect', { x: -44, y: -26, width: 88, height: 126, fill: '#fff', opacity: .01 }), cardG(c)); place();
        head.innerHTML = `<small>카드 ${i + 1} / ${list.length}</small>이 카드를 제자리에 걸어요: <span class="big m2-n">${c.html}</span>`;
        const sl = M.slider({ label: '매듭 사이 나누기', min: 1, max: 6, value: 1, fmt: (v) => v + '칸', onInput: (v) => { div = v; drawTicks(); snap(pos); } });
        panel.append(h('div', { class: 'ctrls m2-c' }, sl.el, M.btn('◀ 한 눈금', () => snap(pos - 1 / div)), M.btn('한 눈금 ▶', () => snap(pos + 1 / div)), M.btn('여기에 걸기', () => {
          if (Math.abs(pos - c.v) < 1e-6) { fb.textContent = ''; names(c); }
          else { fb.className = 'm2-hint'; const k = c.v * div; fb.textContent = Math.abs(k - Math.round(k)) > 1e-6 ? '지금 눈금에는 이 수의 자리가 없어요. 매듭 사이를 다르게 나누어 보세요.' : c.v * pos < 0 ? '0의 반대쪽이에요. 부호를 살펴보세요.' : '0에서 눈금을 하나씩 세어 보세요.'; M.shake(svg.parentNode); }
        }, 'primary')));
      };
      const names = (c) => {
        phase = 1; on = NAMES.map(() => false); let miss = false; M.clear(panel);
        head.innerHTML = `<small>카드 ${i + 1} / ${list.length}</small>제자리예요! <span class="big m2-n">${c.html}</span> 에 맞는 이름을 <b>모두</b> 골라요.`;
        const bs = NAMES.map((n, k) => h('button', { onclick: (e) => { on[k] = !on[k]; bs.forEach((b) => b.classList.remove('bad')); e.currentTarget.classList.toggle('on', on[k]); } }, n));
        panel.append(h('div', { class: 'ctrls m2-c', style: { justifyContent: 'center' } }, h('div', { class: 'm2-tog' }, bs), M.btn('이름표 붙이기', () => {
          const t = truth(c), wrong = t.map((v, k) => v !== on[k]);
          if (wrong.some(Boolean)) { miss = true; bs.forEach((b, k) => b.classList.toggle('bad', wrong[k])); fb.className = 'm2-hint'; fb.textContent = c.v === 0 && (on[0] || on[1]) ? '0은 양수도 아니고 음수도 아니에요.' : !on[4] ? '유리수는 정수까지 모두 품는 이름이에요.' : c.int && c.d > 1 ? '분수를 약분해 보세요. 정수가 될까요?' : '빨간 테두리가 있는 이름을 다시 생각해 보세요.'; return; }
          if (!miss) first++; hung.push(c); fresh = c; i++; M.cheer(i === list.length ? '빨랫줄 완성!' : '딱 맞아요!'); load(); joy(helper); clearTimeout(helper._t); if (i < list.length) helper._t = setTimeout(() => helper.pose('pointL').face('smile'), 1500); winAt(svg, X(c.v), RY + 46, i === list.length ? 190 : 100);
        }, 'primary')));
      };
      function start() { list = M.shuffle(CARDS); i = 0; hung = []; first = 0; load(); }
      start();
      el.append(head, h('div', { style: { height: '8px' } }), svgBox(svg), panel, fb);
    },
  });

  /* =========================================================
     3. 목줄과 절댓값
     ========================================================= */
  M.reg('g1u2a3', {
    unit: U, sec: 1, order: 1, page: 38, kind: 'op', title: '강아지 목줄: 0에서 얼마나 멀까?',
    scene: { icon: '| |', tag: '곧은 산책길', html: '곧은 산책길의 <b>0</b>인 자리에 말뚝이 있고, 강아지 콩이의 목줄이 묶여 있어요. 목줄이 팽팽해지면 콩이는 더 멀리 못 가요. 오른쪽으로 가든 왼쪽으로 가든 목줄의 길이는 똑같아요.', q: '목줄이 5 m일 때, 콩이가 가장 멀리 갈 수 있는 자리는 어디일까?' },
    concept: `<ul><li>수직선 위에서 원점으로부터 어떤 수를 나타내는 점까지의 <b>거리</b>를 그 수의 <b>절댓값</b>이라 하고, 기호 | |로 나타내요. |+5| = 5, |−5| = 5, |0| = 0</li>
      <li>절댓값이 5인 수는 +5와 −5의 두 개이고, 절댓값이 0인 수는 0뿐이에요.</li>
      <li>수직선에서 <b>오른쪽에 있는 수가 더 커요</b>. 양수는 음수보다 크고, 양수끼리는 절댓값이 큰 수가 더 크고, <b>음수끼리는 절댓값이 큰 수가 더 작아요</b>.</li></ul>`,
    notes: { ask: ['절댓값이 음수인 수가 있을까요? 거리로 설명해 볼까요?', '절댓값이 같은 수는 언제나 2개일까요?', '−7과 −3 가운데 절댓값이 큰 수와 더 큰 수는 각각 무엇일까요?'], err: ['절댓값을 “부호를 바꾼 것”으로 알아 |+5| = −5라고 씀', '−7이 −3보다 크다고 생각함(절댓값의 대소와 수의 대소를 섞음)'], min: 12 },
    mount(el) {
      const A = animator(), W = 980, HH = 310, X = (v) => 490 + v * 54, GY = 208;
      const ground = (svg) => {
        const kid = AR.PEOPLE.jiu({ h: 96, look: -.7, pose: 'pointL' });
        svg.append(AR.scene('field', { w: W, h: HH, ground: 176, seed: 11, trees: 3, clouds: 2 }), s('path', { d: 'M0,192 L20,180 H980 V192 Z', fill: '#f4dfb4' }), s('rect', { x: 0, y: 192, width: W, height: 34, fill: D3.face('#dfbb7c') }), s('rect', { y: 226, width: W, height: 84, fill: D3.face('#5f9447') }), VIG(W, 84, 226), putG(kid, 948, 196), s('line', { x1: 12, x2: 968, y1: GY, y2: GY, stroke: '#6b4a22', 'stroke-width': 3 }));
        for (let v = -8; v <= 8; v++) { svg.append(s('line', { x1: X(v), x2: X(v), y1: GY - 9, y2: GY + 9, stroke: v ? '#6b4a22' : '#cf3f34', 'stroke-width': v ? 3 : 5 })); T(svg, X(v), 254, sg(v), { m: 1, sz: 21, c: '#fff' }); }
        return kid;
      };
      const dogG = (c) => { const g = s('g'); g.append(D3.shadow(0, 4, 27, 5, .35)); [-15, -8, 8, 15].forEach((x) => g.append(s('rect', { x: x - 3, y: -16, width: 6, height: 19, rx: 3, fill: D3.cyl(M.mixColor(c, '#000000', .12)) }))); g.append(s('path', { d: 'M-22,-26 q-14,-4 -12,-18', stroke: c, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }), s('ellipse', { cy: -24, rx: 25, ry: 13, fill: D3.ball(c) }), s('circle', { cx: 23, cy: -39, r: 14, fill: D3.ball(c) }), s('path', { d: 'M14,-50 q-9,4 -5,17 q8,-2 9,-13 Z', fill: M.mixColor(c, '#000000', .3) }), s('ellipse', { cx: 34, cy: -34, rx: 7, ry: 5, fill: '#e9f5fd' }), s('circle', { cx: 39, cy: -36, r: 3, fill: INK, 'data-d3': 1 }), s('circle', { cx: 27, cy: -42, r: 2.3, fill: INK, 'data-d3': 1 }), s('rect', { x: 8, y: -33, width: 7, height: 13, rx: 3, fill: '#cf3f34', transform: 'rotate(24 11 -27)' })); return g; };
      const leash = (box) => {
        const svg = M.svg(W, HH), kid = ground(svg); const lv = s('g'), fl = s('g'), dog = dogG('#d9964a'); svg.append(fl, lv, D3.box(484, 146, 12, 62, 5, '#8a5a28'), dog);
        dog.classList.add('handle'); dog.prepend(s('rect', { x: -42, y: -66, width: 90, height: 76, fill: '#fff', opacity: .01 }));
        let pos = 2, r = 5, i = 0, flags = [], dir = 1; const LV = [5, 3, 0, 7];
        const task = h('div', { class: 'm2-task' }), info = h('div', { class: 'm2-res' }), fb = h('div', { class: 'm2-hint' });
        const draw = () => {
          const x = X(pos), tight = Math.abs(pos) === r; dog.setAttribute('transform', `translate(${x},${GY}) scale(${dir},1)`); M.clear(lv); M.clear(fl);
          const nx = x + dir * 11, sag = tight ? 0 : 14 + (r - Math.abs(pos)) * 7;
          lv.append(s('path', { d: `M490,160 Q${(490 + nx) / 2},${166 + sag * 1.2} ${nx},${GY - 27}`, fill: 'none', stroke: tight ? '#cf3f34' : '#8a3f2a', 'stroke-width': 4 }));
          if (pos) { lv.append(s('line', { x1: X(0), x2: x, y1: 269, y2: 269, stroke: '#ffe08a', 'stroke-width': 8, 'stroke-linecap': 'round' })); T(lv, cl((X(0) + x) / 2, 70, 910), 304, `거리 ${Math.abs(pos)}`, { m: 1, sz: 20, c: '#fff' }); }
          flags.forEach((v) => fl.append(s('rect', { x: X(v) - 2.5, y: 96, width: 5, height: 112, fill: D3.cyl('#8f9aa3') }), s('path', { d: `M${X(v) + 2},97 q18,-7 38,3 v24 q-20,-9 -38,-2 Z`, fill: D3.face('#cf3f34'), filter: 'url(#jm-sh)' })), flags.forEach((v) => T(fl, X(v), 86, sg(v), { sz: 22, c: '#b8321f', halo: '#e3f1f0' })));
          info.innerHTML = `지금 콩이는 <b>${sg(pos)}</b>인 곳, 0에서의 거리는 <b>${Math.abs(pos)}</b> → |${sg(pos)}| = ${Math.abs(pos)}<small>${tight ? '목줄이 팽팽해요!' : '목줄이 느슨해요. 더 멀리 갈 수 있어요.'}</small>`;
        };
        const go = (v) => { v = cl(Math.round(v * 2) / 2, -r, r); if (v !== pos) dir = v > pos ? 1 : -1; pos = v; draw(); sl.set(pos); };
        const sl = M.slider({ label: '콩이의 자리', min: -8, max: 8, step: .5, value: 2, fmt: (v) => sg(v), onInput: (v) => go(v) });
        M.drag(svg, dog, (p) => go((p.x - 490) / 54));
        const load = () => { flags = []; r = LV[i] ?? 7; if (i < LV.length) task.innerHTML = `<small>목줄 ${i + 1} / ${LV.length}</small>목줄의 길이는 ${r} m. 목줄이 팽팽해지는 자리에 <b>모두</b> 깃발을 꽂아요.${r ? '' : '<small>목줄이 말뚝에 바짝 감겨서 길이가 0 m가 되었어요.</small>'}`; else task.innerHTML = '절댓값은 0에서의 거리예요. 방향은 상관없어요!<small>절댓값이 같은 수는 보통 두 개, 절댓값이 0인 수는 0 하나뿐이에요.</small>'; go(pos); };
        const flag = M.btn('여기에 깃발', () => { if (i >= LV.length) return; if (Math.abs(pos) !== r) { fb.className = 'm2-hint'; fb.textContent = '목줄이 아직 느슨해요. 더 멀리 가 보세요.'; return; } if (!flags.includes(pos)) flags.push(pos); fb.className = 'm2-hint g'; fb.textContent = `절댓값이 ${r}인 자리에 깃발을 꽂았어요.`; draw(); });
        const done = M.btn('이게 전부예요', () => { if (i >= LV.length) return; const need = r ? 2 : 1; if (flags.length === need) { fb.className = 'm2-hint g'; fb.textContent = r ? `맞아요. 절댓값이 ${r}인 수는 +${r}, −${r}의 두 개예요.` : '맞아요. 절댓값이 0인 수는 0뿐이에요.'; i++; M.cheer(i === LV.length ? '절댓값의 뜻을 찾았어요!' : '모두 찾았어요!'); joy(kid); clearTimeout(kid._t); kid._t = setTimeout(() => kid.pose('pointL').face('smile'), 1600); (r ? [r, -r] : [0]).forEach((v) => winAt(svg, X(v), 150, 90)); load(); } else { fb.className = 'm2-hint'; fb.textContent = flags.length ? '반대 방향으로도 가 봤나요?' : '아직 깃발이 없어요.'; } }, 'primary');
        load(); box.append(task, h('div', { style: { height: '8px' } }), svgBox(svg), h('div', { class: 'ctrls m2-c' }, sl.el, flag, done), fb, info);
      };
      const cmp = (box) => {
        const svg = M.svg(W, HH), kid = ground(svg); const lv = s('g'), a = dogG('#d9964a'), b = dogG('#7d8fb0'); svg.append(lv, a, b);
        const PR = [[-7, -3], [2, -6], [0, -4], [1.5, 5], [-2.5, -2], [-0.5, 0.5], [-1, -6.5], [7, 3]]; let list = M.shuffle(PR).map((p) => (Math.random() < .5 ? p : [p[1], p[0]])), i = 0, over = false;
        const task = h('div', { class: 'm2-task', style: { textAlign: 'center' } }), pk = h('div', { class: 'm2-pick' }), fb = h('div'), rule = h('div');
        const load = () => {
          over = false; kid.pose('pointL').face('smile'); M.clear(fb); M.clear(lv); M.clear(pk); a.style.display = b.style.display = 'none';
          if (i >= list.length) { task.innerHTML = '이제 규칙을 완성해 봐요.'; rules(); return; }
          const [p, q] = list[i]; task.innerHTML = `<small>${i + 1} / ${list.length}</small>둘 가운데 <b>더 큰 수</b>를 먼저 골라 보세요. 콩이와 구름이가 그 자리로 가서 확인해 줘요.`;
          [p, q].forEach((v) => pk.append(h('button', { style: { fontSize: '1.9rem' }, onclick: (e) => {
            if (over) return; over = true; const big = Math.max(p, q), ok = v === big; e.currentTarget.classList.add(ok ? 'ok' : 'no');
            a.style.display = b.style.display = ''; a.setAttribute('transform', `translate(490,${GY})`); b.setAttribute('transform', `translate(490,${GY})`);
            A.run('go', 900, (k) => { a.setAttribute('transform', `translate(${X(p * k)},${GY}) scale(${p < 0 ? -1 : 1},1)`); b.setAttribute('transform', `translate(${X(q * k)},${GY}) scale(${q < 0 ? -1 : 1},1)`); }, () => {
              [[p, 274], [q, 296]].forEach(([w, y], k) => { if (w) lv.append(s('line', { x1: X(0), x2: X(w), y1: y, y2: y, stroke: k ? '#dbe5fb' : '#ffe08a', 'stroke-width': 8, 'stroke-linecap': 'round' })); T(lv, X(w) + (w < 0 ? -12 : 12), y + 6, `|${sg(w)}| = ${Math.abs(w)}`, { sz: 18, c: '#fff', a: w < 0 ? 'end' : 'start' }); });
              T(lv, X(big), 122, '더 커요', { sz: 22, c: '#b8321f', halo: '#e3f1f0' }); if (ok) { joy(kid); winAt(svg, X(big), 170, 90); }
            });
            const same = p < 0 && q < 0 ? '둘 다 음수예요. 절댓값이 작은 쪽이 0에 더 가까워서 오른쪽에 있어요.' : p > 0 && q > 0 ? '둘 다 양수예요. 절댓값이 큰 쪽이 오른쪽에 있어요.' : p * q === 0 ? '음수는 모두 0의 왼쪽에 있어요.' : '양수는 0의 오른쪽, 음수는 0의 왼쪽에 있어요. 절댓값을 보지 않아도 알 수 있어요.';
            M.cheer(ok ? '맞아요!' : '수직선을 봐요', ok ? 'good' : 'bad');
            fb.append(h('div', { class: 'm2-ex', html: `<b>${sg(Math.min(p, q))} &lt; ${sg(big)}</b> &nbsp;${same}` }), h('div', { class: 'ctrls m2-c' }, M.btn('다음 ▶', () => { A.all(); i++; load(); }, 'primary')));
          } }, sg(v))));
        };
        const rules = () => { M.clear(rule); const sub = h('div'); rule.append(sub); pickGame(sub, [['음수끼리는 절댓값이 큰 수가 더 ( &nbsp; ).', '작다', ['크다'], '−7은 −3보다 0에서 더 멀리 왼쪽에 있어요. 그래서 −7 &lt; −3이에요.'], ['양수끼리는 절댓값이 큰 수가 더 ( &nbsp; ).', '크다', ['작다'], '양수는 0에서 멀수록 오른쪽에 있어요.'], ['a는 −2 이상이고 3보다 작다. 부등호로 나타내면?', '−2 ≤ a &lt; 3', ['−2 &lt; a ≤ 3'], '이상은 “크거나 같다”라서 ≤를 쓰고, “작다”에는 등호가 없어요.']], '대소 관계의 규칙을 완성했어요!'); };
        load(); box.append(task, h('div', { style: { height: '8px' } }), svgBox(svg), h('div', { style: { height: '10px' } }), pk, h('div', { style: { height: '8px' } }), fb, rule);
        return () => A.all();
      };
      const off = tabs(el, [['1. 목줄이 팽팽한 곳', leash], ['2. 누가 더 큰 수일까?', cmp]]);
      return () => { off(); A.all(); };
    },
  });

  /* =========================================================
     4. 햇살 돌과 얼음 돌
     ========================================================= */
  M.reg('g1u2a4', {
    unit: U, sec: 2, order: 1, page: 42, kind: 'op', title: '햇살 돌과 얼음 돌: 만나면 0이 되는 덧셈',
    scene: { icon: '+', tag: '마법 돌 그릇', html: '햇살 돌은 온도를 1도 올리고(<b>+1</b>), 얼음 돌은 온도를 1도 내려요(<b>−1</b>). 햇살 돌과 얼음 돌이 하나씩 만나면 온도는 그대로예요. 둘은 “퐁” 하고 사라져서 <b>0</b>이 돼요.', q: '두 접시의 돌을 한 그릇에 부으면 마지막에 어떤 돌이 몇 개 남을까?' },
    concept: `<ul><li><b>부호가 같은 두 수의 덧셈</b>: 두 수의 절댓값의 <b>합</b>에 공통인 부호를 붙여요. (−2) + (−3) = −(2 + 3) = −5</li>
      <li><b>부호가 다른 두 수의 덧셈</b>: 두 수의 절댓값의 <b>차</b>에 절댓값이 큰 수의 부호를 붙여요. (−5) + (+3) = −(5 − 3) = −2</li>
      <li>절댓값은 같으나 부호가 다른 두 수의 합은 0이에요.</li>
      <li><b>덧셈의 교환법칙</b> a + b = b + a, <b>덧셈의 결합법칙</b> (a + b) + c = a + (b + c)가 성립해서 순서를 바꾸어 더해도 돼요.</li></ul>`,
    notes: { ask: ['부호가 다를 때 왜 절댓값을 빼는 걸까요? 사라진 돌로 설명해 볼까요?', '남은 돌의 부호는 어느 쪽 돌이 정할까요?', '네 수를 더할 때 어떤 두 수부터 더하면 편할까요?'], err: ['(−5) + (+3) = −8처럼 부호가 달라도 절댓값을 더함', '(−5) + (+3) = +2처럼 차는 구했지만 부호를 잘못 붙임'], min: 13 },
    mount(el) {
      const A = animator();
      const bowl = () => {
        const W = 980, HH = 350, svg = M.svg(W, HH), bg = s('g'), g = s('g'); svg.append(bg, g);
        const kids = [AR.PEOPLE.jiu({ h: 128, look: .7 }), AR.PEOPLE.minjun({ h: 128, look: -.7 })];
        bg.append(s('rect', { width: W, height: 302, fill: AR.mat.fabric('#f3e4c8') }), VIG(W, 302), s('rect', { y: 300, width: W, height: 50, fill: AR.mat.wood('#b9803f') }), s('rect', { y: 298, width: W, height: 5, fill: '#fbe6c4' }), putG(kids[0], 76, 336), putG(kids[1], 904, 336));
        [250, 730].forEach((x) => bg.append(D3.shadow(x, 142, 205, 9, .28), s('path', { d: `M${x - 205},38 l14,-9 h396 l-14,9 Z`, fill: '#f8fbfd' }), s('rect', { x: x - 205, y: 38, width: 396, height: 98, rx: 10, fill: D3.face('#d8efff') }), s('rect', { x: x - 196, y: 46, width: 378, height: 82, rx: 8, fill: '#e2c995', opacity: .55 })));
        bg.append(D3.shadow(490, 322, 330, 12, .35), s('path', { d: 'M150,190 Q170,322 490,322 T830,190 Z', fill: AR.mat.wood('#a5673a') }), s('path', { d: 'M150,190 Q170,322 490,322 T830,190 Z', fill: D3.cyl('#a5673a'), opacity: .5 }), s('path', { d: 'M186,226 Q214,288 330,306', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none', opacity: .28 }), s('ellipse', { cx: 490, cy: 190, rx: 340, ry: 28, fill: '#d59a63' }), s('ellipse', { cx: 490, cy: 193, rx: 322, ry: 22, fill: '#7a4523' }), s('path', { d: 'M168,193 Q190,308 490,308 T812,193 Z', fill: '#8f5630', opacity: .55 }));
        T(bg, 490, 94, '+', { sz: 46, w: 900 });
        return { svg, g, kids };
      };
      /* a, b를 접시에 놓고, 합치는 움직임을 만든다 */
      const table = () => {
        const B = bowl(); let st = []; const win = () => { joy(...B.kids); winAt(B.svg, 490, 232, 190); };
        const lay = (a, b) => { B.kids.forEach((p) => p.pose('stand').face('smile')); M.clear(B.g); A.stop('mix'); st = []; [[a, 250], [b, 730]].forEach(([n, cx], side) => { const m = Math.abs(n); for (let k = 0; k < m; k++) { const e = stone(n > 0 ? 1 : -1, 23), row = m > 6 ? Math.floor(k / 4) : 0, inR = m > 6 ? (row ? m - 4 : 4) : m, x = cx - 7 + ((m > 6 ? k % 4 : k) - (inR - 1) / 2) * 54, y = m > 6 ? 66 + row * 42 : 86; B.g.append(e); st.push({ e, x, y, v: n > 0 ? 1 : -1, side }); e.setAttribute('transform', `translate(${x},${y})`); } if (!m) T(B.g, cx - 7, 94, '0', { sz: 34, c: '#8a7350' }); }); };
        const mix = (done) => {
          const P1 = st.filter((o) => o.v > 0), N1 = st.filter((o) => o.v < 0), k = Math.min(P1.length, N1.length), left = [...P1.slice(k), ...N1.slice(k)];
          const slot = (i, n) => { const per = Math.min(n, 9), row = Math.floor(i / 9), inR = Math.min(9, n - row * 9); return [490 + ((i % 9) - (inR - 1) / 2) * 58 * (per > 0 ? 1 : 1), n > 9 ? 214 + row * 46 : 232]; };
          const to = []; for (let i = 0; i < k; i++) { const [x, y] = slot(i, k); to.push([P1[i], x - 13, y], [N1[i], x + 13, y]); }
          left.forEach((o, i) => { const [x, y] = k ? [490 + (i - (left.length - 1) / 2) * 52, 280] : slot(i, left.length); to.push([o, x, y]); });
          to.forEach(([o]) => { o.x0 = o.x; o.y0 = o.y; });
          A.run('mix', 1000, (p) => to.forEach(([o, x, y]) => { o.x = o.x0 + (x - o.x0) * p; o.y = o.y0 + (y - o.y0) * p - Math.sin(p * Math.PI) * 24; o.e.setAttribute('transform', `translate(${o.x},${o.y})`); }), () => {
            if (!k) return done(k, left);
            A.run('mix', 700, (p) => { for (let i = 0; i < k; i++) [P1[i], N1[i]].forEach((o) => { o.e.setAttribute('opacity', 1 - p); o.e.setAttribute('transform', `translate(${o.x},${o.y - p * 16}) scale(${1 + p * .5})`); }); }, () => {
              for (let i = 0; i < k; i++) { P1[i].e.remove(); N1[i].e.remove(); }
              left.forEach((o, i) => { o.x0 = o.x; o.y0 = o.y; [o.x1, o.y1] = slot(i, left.length); });
              A.run('mix', 450, (p) => left.forEach((o) => { o.x = o.x0 + (o.x1 - o.x0) * p; o.y = o.y0 + (o.y1 - o.y0) * p; o.e.setAttribute('transform', `translate(${o.x},${o.y})`); }), () => { if (!left.length) T(B.g, 490, 252, '0', { sz: 50, c: '#ffe9b0' }); done(k, left); });
            });
          });
        };
        return { svg: B.svg, lay, mix, win };
      };
      const add = (box) => {
        const t = table(); let a = -5, b = 3, guess = 0, shown = false; const log = { same: [], diff: [] };
        const res = h('div', { class: 'm2-res' }), tb = h('table', { class: 'm2-tb' }), rule = h('div');
        const reset = () => { shown = false; t.lay(a, b); res.innerHTML = `${pn(a)} + ${pn(b)} = ?<small>합치기 전에 예상부터 정해요. 남는 돌의 부호와 개수를 생각해 보세요.</small>`; };
        const sa = M.stepperNum({ label: '왼쪽 접시', min: -7, max: 7, value: a, onChange: (v) => { a = v; reset(); } }), sb = M.stepperNum({ label: '오른쪽 접시', min: -7, max: 7, value: b, onChange: (v) => { b = v; reset(); } });
        const sl = M.slider({ label: '내 예상', min: -14, max: 14, value: 0, fmt: sg, onInput: (v) => { guess = v; } });
        const drawL = () => { tb.innerHTML = `<tr><th>부호가 같은 덧셈</th><th>부호가 다른 덧셈</th></tr>` + [0, 1, 2].map((i) => `<tr><td>${log.same[i] || '&nbsp;'}</td><td>${log.diff[i] || '&nbsp;'}</td></tr>`).join(''); };
        const why = () => { const r = a + b, x = Math.abs(a), y = Math.abs(b); if (!a || !b) return '어떤 수와 0의 합은 그 수 자신이에요.'; if (a * b > 0) return `사라지는 돌이 없어요. ${r > 0 ? '+' : '−'}(${x} + ${y}) = ${sg(r)}`; if (!r) return '모두 짝을 만나 사라졌어요. 절댓값이 같고 부호가 다른 두 수의 합은 0이에요.'; return `${Math.min(x, y)}쌍이 사라졌어요. ${r > 0 ? '+' : '−'}(${Math.max(x, y)} − ${Math.min(x, y)}) = ${sg(r)}`; };
        const go = M.btn('그릇에 붓기', () => {
          if (A.busy('mix')) return; if (shown) { reset(); return; } const g0 = guess; shown = true;
          t.mix(() => { const r = a + b, tx = `${pn(a)} + ${pn(b)} = ${sg(r)}`; res.innerHTML = `${tx}<small>${why()}</small>`; if (a && b) { const L = a * b > 0 ? log.same : log.diff; if (!L.includes(tx)) { L.unshift(tx); L.length = Math.min(L.length, 3); } drawL(); } M.cheer(g0 === r ? '예상이 맞았어요!' : '예상과 달라요', g0 === r ? 'good' : 'bad'); if (g0 === r) t.win(); if (log.same.length >= 1 && log.diff.length >= 2 && !rule.firstChild) mkRule(); });
        }, 'primary');
        const mkRule = () => { const d = h('div'); rule.append(h('div', { class: 'ptitle', style: { marginTop: '10px' } }, '표를 보고 규칙을 말해 봐요'), d); pickGame(d, [['부호가 다른 두 수를 더할 때, 두 수의 절댓값은?', '차를 구한다', ['합을 구한다'], '서로 다른 돌은 짝을 지어 사라지므로 절댓값의 차만큼 남아요.'], ['부호가 다른 두 수를 더할 때, 결과의 부호는?', '절댓값이 큰 수의 부호', ['앞에 있는 수의 부호'], '개수가 더 많은 돌이 남아요. 그래서 절댓값이 큰 수의 부호를 따라요.'], ['(−2.5) + (+1.2)의 값은?', '−1.3', ['+1.3', '−3.7', '+3.7'], '−(2.5 − 1.2) = −1.3. 소수나 분수의 덧셈도 같은 방법으로 해요.']], '덧셈 규칙을 찾았어요!'); };
        reset(); drawL(); box.append(svgBox(t.svg), h('div', { class: 'ctrls m2-c' }, sa.el, sb.el, sl.el, go), h('div', { class: 'row m2-rw' }, h('div', { class: 'col' }, res), h('div', { class: 'col' }, tb)), rule);
        return () => A.all();
      };
      const mission = (box) => {
        const t = table(), MS = [[7, -3], [6, 0], [5, 5], [9, 1], [8, -8]]; let i = 0, a = 1, b = -1;
        const task = h('div', { class: 'm2-task' }), fb = h('div', { class: 'm2-hint' });
        const lay = () => t.lay(a, b), sa = M.stepperNum({ label: '햇살 돌', min: 0, max: 9, value: a, onChange: (v) => { a = v; fb.textContent = ''; lay(); } }), sb = M.stepperNum({ label: '얼음 돌', min: 0, max: 9, value: 1, onChange: (v) => { b = -v; fb.textContent = ''; lay(); } });
        const load = () => { task.innerHTML = i < MS.length ? `<small>주문 ${i + 1} / ${MS.length}</small>돌을 모두 <b>${MS[i][0]}개</b> 써서 합이 <b>${sg(MS[i][1])}</b>${J(Math.abs(MS[i][1]), '이', '가')} 되게 담아 주세요.` : '주문을 모두 처리했어요!<small>사라지는 쌍은 언제나 돌 2개라는 것도 찾았나요?</small>'; };
        const go = M.btn('부어서 확인', () => { if (A.busy('mix') || i >= MS.length) return; const [n, r] = MS[i]; lay(); t.mix(() => { const ok = a - b === n && a + b === r; fb.className = 'm2-hint' + (ok ? ' g' : ''); fb.textContent = `${pn(a)} + ${pn(b)} = ${sg(a + b)}, 돌은 모두 ${a - b}개` + (ok ? '. 주문과 같아요!' : a - b !== n ? `. 돌을 ${n}개로 맞춰야 해요.` : '. 합이 주문과 달라요.'); if (ok) { i++; M.cheer(i === MS.length ? '주문 완료!' : '성공!'); t.win(); load(); } else M.cheer('다시 담아 봐요', 'bad'); }); }, 'primary');
        load(); lay(); box.append(task, h('div', { style: { height: '8px' } }), svgBox(t.svg), h('div', { class: 'ctrls m2-c' }, sa.el, sb.el, go), fb); return () => A.all();
      };
      const order = (box) => {
        const SETS = [[-17, 6, 17, -4], [38, -5, 12, -45], [-2.7, 9, -7.3, 4]]; let k = 0, cards, sel, path, ways, base; const f1 = (v) => sg(Math.round(v * 10) / 10);
        const task = h('div', { class: 'm2-task' }), pen = h('div', { class: 'm2-cards panel' }), lg = h('div', { class: 'm2-res' }), nx = h('div', { class: 'ctrls m2-c' });
        const restart = () => { cards = base.slice(); sel = -1; path = []; draw(); };
        const load = () => { base = SETS[k]; ways = []; M.clear(nx).append(M.btn('처음 카드로', restart)); task.innerHTML = `<small>카드 묶음 ${k + 1} / ${SETS.length}</small>카드 두 장을 차례로 누르면 더해져서 한 장이 돼요. <b>서로 다른 순서로 두 번</b> 더해 보세요. 어떤 순서가 편한가요?`; restart(); };
        const draw = () => { M.clear(pen); cards.forEach((v, i) => pen.append(h('button', { class: 'm2-nc ' + (v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero') + (sel === i ? ' sel' : ''), onclick: () => tap(i) }, f1(v)))); lg.innerHTML = (path.length ? path.join('<br>') : `${base.map((v) => '(' + f1(v) + ')').join(' + ')}`) + (ways.length ? `<small>지금까지 나온 합: ${ways.map((w) => f1(w[1])).join(', ')}</small>` : ''); };
        const tap = (i) => {
          if (cards.length < 2) return; if (sel < 0 || sel === i) { sel = sel === i ? -1 : i; draw(); return; }
          const x = cards[sel], y = cards[i], r = Math.round((x + y) * 10) / 10; path.push(`(${f1(x)}) + (${f1(y)}) = ${f1(r)}`); cards = cards.filter((_, j) => j !== sel && j !== i); cards.push(r); sel = -1;
          if (cards.length === 1) { const key = path.join('|'), dup = ways.some((w) => w[0] === key); if (!dup) ways.push([key, r]); draw(); if (dup) { M.cheer('이번에는 다른 순서로 해 봐요', 'info'); return; } if (ways.length >= 2) { M.cheer('순서가 달라도 합은 같아요!'); if (nx.children.length < 2) nx.append(k < SETS.length - 1 ? M.btn('다음 묶음 ▶', () => { k++; load(); }, 'primary') : h('div', { class: 'm2-ex' }, '더하는 순서를 바꾸어도 되는 까닭은 덧셈의 교환법칙과 결합법칙이 성립하기 때문이에요. 합이 0이나 10처럼 간단해지는 짝부터 더하면 편해요.')); } else M.cheer('이제 다른 순서로도 더해 봐요', 'info'); } else draw();
        };
        load(); box.append(task, h('div', { style: { height: '10px' } }), pen, h('div', { style: { height: '10px' } }), lg, nx);
      };
      const off = tabs(el, [['1. 돌을 부어 더하기', add], ['2. 거꾸로 주문받기', mission], ['3. 순서 바꾸어 더하기', order]]);
      return () => { off(); A.all(); };
    },
  });

  /* =========================================================
     5. 열기구와 뺄셈
     ========================================================= */
  M.reg('g1u2a5', {
    unit: U, sec: 3, order: 1, page: 49, kind: 'op', title: '모래주머니를 떼면 올라간다: 빼기의 비밀',
    scene: { icon: '−', tag: '풍선 바구니', html: '풍선 하나를 달면 바구니가 1칸 올라가고(<b>+1</b>), 모래주머니 하나를 달면 1칸 내려가요(<b>−1</b>). 뺄셈은 달려 있던 것을 <b>떼어 내는</b> 일이에요.', q: '모래주머니를 떼어 내면 바구니는 올라갈까, 내려갈까?' },
    concept: `<ul><li>0이 아닌 유리수를 뺄 때는 <b>빼는 수의 부호를 바꾸어 덧셈으로 고쳐서</b> 계산해요.</li>
      <li>(+1) − (−3) = (+1) + (+3) = +4, &nbsp; (−2) − (+3) = (−2) + (−3) = −5</li>
      <li>바꾸는 것은 두 가지예요. 뺄셈 기호를 덧셈 기호로, <b>빼는 수</b>의 부호를 반대로. 앞에 있는 수는 그대로 둬요.</li>
      <li>덧셈과 뺄셈이 섞여 있으면 먼저 뺄셈을 모두 덧셈으로 고쳐요. 뺄셈에서는 교환법칙과 결합법칙이 성립하지 않아요.</li></ul>`,
    notes: { ask: ['모래주머니 3개를 떼는 것과 풍선 3개를 다는 것이 왜 같은 효과일까요?', '(+2) − (+5)와 (+5) − (+2)의 결과는 같을까요?', '부호를 바꾸지 말아야 할 수는 어느 것일까요?'], err: ['(−2) − (+3)을 (+2) + (−3)으로 고쳐 앞의 수까지 바꿈', '−(−3)에서 기호만 덧셈으로 바꾸고 빼는 수의 부호는 그대로 둠'], min: 12 },
    mount(el) {
      const A = animator(), W = 720, HH = 520, Y = (v) => 268 - v * 27;
      const fly = (box) => {
        const svg = M.svg(W, HH), bg = s('g'), L = s('g'), R0 = s('g'); svg.append(bg, L, R0);
        bg.append(AR.scene('field', { w: W, h: HH, ground: 494, seed: 4, trees: 2, clouds: 2 })); [[80, 470, 1], [640, 480, .9], [300, 480, .7]].forEach(([x, y, k]) => bg.append(s('g', { transform: `translate(${x},${y}) scale(${k})`, opacity: .8 }, s('ellipse', { rx: 48, ry: 14, fill: '#fff' }), s('circle', { cx: -14, cy: -10, r: 17, fill: '#fff', 'data-d3': 1 }), s('circle', { cx: 14, cy: -8, r: 14, fill: '#fff', 'data-d3': 1 }))));
        bg.append(D3.box(332, Y(6) - 18, 56, 27 * 12 + 36, 12, '#a86f36'), s('rect', { x: 332, y: Y(6) - 18, width: 56, height: 27 * 12 + 36, fill: AR.mat.wood('#a86f36', 'v') })); for (let v = -6; v <= 6; v++) { T(bg, 360, Y(v) + 7, sg(v), { sz: 20, c: v ? '#fff' : '#ffe08a', w: 900 }); bg.append(s('line', { x1: 24, x2: 326, y1: Y(v), y2: Y(v), stroke: '#fff', 'stroke-width': v ? 1.2 : 3, opacity: v ? .45 : .9 }), s('line', { x1: 406, x2: 696, y1: Y(v), y2: Y(v), stroke: '#fff', 'stroke-width': v ? 1.2 : 3, opacity: v ? .45 : .9 })); }
        const COL = ['#ef6a55', '#f0b429', '#4fb286', '#e86a9c', '#8a6be8'];
        const craft = (g, x, y, nb, ns, hotB, hotS, fade) => {
          M.clear(g); const q = s('g', { transform: `translate(${x},${y})` }); g.append(q);
          const bal = (i) => { const row = Math.floor(i / 5), n = Math.min(5, nb - row * 5); return [((i % 5) - (n - 1) / 2) * 29, -56 - row * 30]; };
          for (let i = 0; i < nb; i++) { const [bx, by] = bal(i), hot = i >= nb - hotB; const b = s('g', { opacity: hot ? fade : 1 }); b.append(s('path', { d: `M${bx},${by + 14} L${bx * .28},-14`, stroke: '#4c6071', 'stroke-width': 1.4 }), s('ellipse', { cx: bx, cy: by, rx: 13.5, ry: 15.5, fill: D3.ball(COL[i % 5]), stroke: hot ? '#fff' : 'none', 'stroke-width': 3 }), s('ellipse', { cx: bx - 4, cy: by - 6, rx: 3.6, ry: 5, fill: '#fff', opacity: .6 })); q.append(b); }
          for (let i = 0; i < ns; i++) { const row = Math.floor(i / 5), n = Math.min(5, ns - row * 5), sx = ((i % 5) - (n - 1) / 2) * 27, sy = 34 + row * 27, hot = i >= ns - hotS; const b = s('g', { opacity: hot ? fade : 1 }); b.append(s('line', { x1: sx * .5, x2: sx, y1: 12, y2: sy - 8, stroke: '#4c6071', 'stroke-width': 1.6 }), s('path', { d: `M${sx - 5},${sy - 9} h10 q8,8 6,17 q-11,6 -22,0 q-2,-9 6,-17 Z`, fill: D3.cyl('#4d74b8'), stroke: hot ? '#fff' : 'none', 'stroke-width': 3 })); q.append(b); }
          if (!g._p) g._p = AR.PEOPLE[g === L ? 'jiu' : 'minjun']({ h: 50, look: g === L ? .5 : -.5 });
          q.append(putG(g._p, 0, 12), s('g', { filter: 'url(#jm-sh)' }, s('path', { d: 'M-32,-14 H32 L26,14 H-26 Z', fill: AR.mat.wood('#b9803f') }), s('rect', { x: -35, y: -18, width: 70, height: 8, rx: 4, fill: D3.face('#e0a860') })), s('path', { d: 'M-28,-2 H28', stroke: '#7a4a1c', 'stroke-width': 2, opacity: .6 }));
        };
        let a = 1, b = -3, guess = 0, stp = 0; const done = new Set(), log = [];
        const cnt = (v) => [4 + Math.max(v, 0), 4 + Math.max(-v, 0)];
        const res = h('div', { class: 'm2-res' }), acts = h('div', { class: 'ctrls m2-c' }), tb = h('table', { class: 'm2-tb' }), rule = h('div', { class: 'm2-last' });
        const TL = s('g'); svg.append(TL);
        const heads = () => { M.clear(TL); T(TL, 166, 34, '떼어 내는 바구니', { sz: 22, halo: '#c5e4f5' }); T(TL, 554, 34, '더 다는 바구니', { sz: 22, halo: '#c5e4f5' }); };
        const reset = () => { A.all(); stp = 0; [L, R0].forEach((g) => g._p && g._p.pose('stand').face('smile')); heads(); const [p, n] = cnt(a); craft(L, 166, Y(a), p, n, 0, 0, 1); craft(R0, 554, Y(a), p, n, 0, 0, 1); text(); };
        const what = (v) => (v > 0 ? `풍선 ${v}개` : `모래주머니 ${-v}개`);
        const text = () => {
          M.clear(acts); const r = a - b;
          if (stp === 0) { res.innerHTML = `${pn(a)} − ${pn(b)} = ?<small>높이 ${sg(a)}에서 ${b ? what(b) + '를 떼어 내면' : '아무것도 떼지 않으면'} 높이가 얼마일까요? 먼저 예상해요.</small>`; acts.append(h('div', { style: { flex: '1 1 100%' } }, sl.el), M.btn('떼어 내기', left, 'primary')); }
          if (stp === 1) { res.innerHTML = `${pn(a)} − ${pn(b)} = <b>${sg(r)}</b><small>${b > 0 ? '풍선을 떼니 내려갔어요.' : '모래주머니를 떼니 올라갔어요.'} 이번에는 오른쪽 바구니에 무언가를 <b>달아서</b> 똑같은 높이로 보내 보세요.</small>`; [Math.abs(b), -Math.abs(b)].forEach((v) => acts.append(M.btn(`${what(v)} 달기: + (${sg(v)})`, () => right(v)))); }
          if (stp === 2) { res.innerHTML = b ? `${pn(a)} − ${pn(b)} = ${pn(a)} + ${pn(-b)} = <b>${sg(r)}</b><small>${what(b)}를 떼는 것과 ${what(-b)}를 다는 것은 효과가 같아요.</small>` : `${pn(a)} − 0 = <b>${sg(a)}</b><small>어떤 수에서 0을 빼면 그 수 자신이에요.</small>`; acts.append(M.btn('다른 수로 해 보기', reset, 'primary')); }
        };
        const drawL = () => { tb.innerHTML = '<tr><th>떼어 내기</th><th>더 달기</th></tr>' + [0, 1, 2].map((i) => `<tr><td>${log[i] ? log[i][0] : '&nbsp;'}</td><td>${log[i] ? log[i][1] : '&nbsp;'}</td></tr>`).join(''); };
        const left = () => {
          if (A.busy('l')) return; const [p, n] = cnt(a), hb = Math.max(b, 0), hs = Math.max(-b, 0), r = a - b, g0 = guess;
          A.run('l', 650, (k) => craft(L, 166, Y(a), p, n, hb, hs, 1 - k), () => A.run('l', 900, (k) => craft(L, 166, Y(a + (r - a) * k), p - hb, n - hs, 0, 0, 1), () => { M.cheer(g0 === r ? '예상이 맞았어요!' : '예상과 달라요', g0 === r ? 'good' : 'bad'); stp = b ? 1 : 2; text(); }));
        };
        const right = (v) => {
          if (A.busy('r')) return; const [p, n] = cnt(a), hb = Math.max(v, 0), hs = Math.max(-v, 0), e = a + v;
          A.run('r', 500, (k) => craft(R0, 554, Y(a), p + hb, n + hs, hb, hs, k), () => A.run('r', 900, (k) => craft(R0, 554, Y(a + v * k), p + hb, n + hs, 0, 0, 1), () => {
            if (v === -b) { stp = 2; const key = `${pn(a)} − ${pn(b)}`; done.add(key); if (!log.some((l) => l[0] === key)) { log.unshift([key, `${pn(a)} + ${pn(-b)}`]); log.length = Math.min(log.length, 3); } drawL(); M.cheer('높이가 똑같아요!'); joy(L._p, R0._p); [166, 554].forEach((x) => winAt(svg, x, Y(a - b), 110)); text(); if (done.size >= 3 && !rule.firstChild) mk(); }
            else { M.cheer('높이가 달라요', 'bad'); res.innerHTML = `오른쪽은 ${sg(e)}, 왼쪽은 ${sg(a - b)}<small>반대로 움직였어요. 다른 것을 달아 보세요.</small>`; A.run('r', 700, (k) => craft(R0, 554, Y(e + (a - e) * k), p, n, 0, 0, 1)); }
          }));
        };
        const mk = () => rule.append(h('div', { class: 'm2-ex', html: '표의 왼쪽과 오른쪽을 견주어 보세요. <b>빼기는 더하기로, 빼는 수의 부호는 반대로</b> 바뀌었어요. 앞에 있는 수는 그대로예요.' }));
        const sl = M.slider({ label: '내 예상', min: -6, max: 6, value: 0, fmt: sg, onInput: (v) => { guess = v; } });
        const sa = M.stepperNum({ label: '처음 높이', min: -3, max: 3, value: a, onChange: (v) => { a = v; reset(); } }), sb = M.stepperNum({ label: '빼는 수', min: -3, max: 3, value: b, onChange: (v) => { b = v; reset(); } });
        drawL(); reset(); box.append(h('div', { class: 'row m2-rw m2-dc' }, h('div', { class: 'col', style: { flex: '1.5' } }, svgBox(svg), tb), h('div', { class: 'col' }, h('div', { class: 'ctrls m2-c', style: { margin: 0 } }, sa.el, sb.el), res, acts, rule)));
        return () => A.all();
      };
      const conv = (box) => pickGame(box, [
        ['(−2) − (+5)를 덧셈으로 고치면?', '(−2) + (−5)', ['(+2) + (−5)', '(−2) + (+5)', '(+2) + (+5)'], '빼는 수 +5의 부호만 바꾸어요. (−2) + (−5) = −7'],
        ['(+4) − (−6)을 덧셈으로 고치면?', '(+4) + (+6)', ['(+4) + (−6)', '(−4) + (+6)', '(−4) + (−6)'], '빼는 수 −6이 +6으로 바뀌어요. (+4) + (+6) = +10'],
        [`(+${fr(1, 4)}) − (+${fr(3, 4)})의 값은?`, `−${fr(1, 2)}`, [`+${fr(1, 2)}`, '+1', '−1'], `(+${fr(1, 4)}) + (−${fr(3, 4)}) = −${fr(2, 4)} = −${fr(1, 2)}`],
        ['(−1.5) − (−4)의 값은?', '+2.5', ['−2.5', '−5.5', '+5.5'], '(−1.5) + (+4) = +(4 − 1.5) = +2.5'],
        ['0 − (−7)의 값은?', '+7', ['−7', '0'], '0 + (+7) = +7이에요.'],
        ['−3 + 8 − 6을 덧셈으로만 나타내면?', '(−3) + (+8) + (−6)', ['(−3) + (+8) + (+6)', '(+3) + (+8) + (−6)', '(−3) + (−8) + (−6)'], '생략된 부호와 괄호를 되살리면 (−3) + (+8) − (+6) = (−3) + (+8) + (−6) = −1이에요.'],
      ], '뺄셈을 덧셈으로 척척 고쳤어요!');
      const off = tabs(el, [['1. 떼기와 달기', fly], ['2. 덧셈으로 고치기', conv]]);
      return () => { off(); A.all(); };
    },
  });

  /* =========================================================
     6. 영상 되감기
     ========================================================= */
  M.reg('g1u2a6', {
    unit: U, sec: 4, order: 1, page: 54, kind: 'op', title: '영상 되감기: 음수 곱하기 음수는 왜 양수일까?',
    scene: { icon: '×', tag: '청소 로봇 영상', html: '긴 복도를 일정한 빠르기로 달리는 청소 로봇을 찍었어요. 영상의 <b>0초</b>에 로봇은 복도 가운데 <b>0</b>을 지나요. 오른쪽으로 달리면 속도가 +, 왼쪽으로 달리면 −, 영상을 앞으로 돌리면 시간이 +, <b>되감으면 −</b>예요.', q: '왼쪽으로 달리는 로봇의 영상을 되감으면 로봇은 화면에서 어느 쪽에 나타날까?' },
    concept: `<ul><li><b>부호가 같은 두 수의 곱셈</b>: 두 수의 절댓값의 곱에 양의 부호 +를 붙여요. (−3) × (−2) = +6</li>
      <li><b>부호가 다른 두 수의 곱셈</b>: 두 수의 절댓값의 곱에 음의 부호 −를 붙여요. (−3) × (+2) = −6</li>
      <li>0이 아닌 셋 이상의 수를 곱할 때, 곱의 부호는 <b>음수가 짝수 개이면 +, 홀수 개이면 −</b>예요.</li>
      <li>곱셈에서도 교환법칙과 결합법칙이 성립하고, a × (b + c) = a × b + a × c가 성립해요. 이것이 <b>분배법칙</b>이에요.</li></ul>`,
    notes: { ask: ['왼쪽으로 달리는 로봇은 2초 전에 어디에 있었을까요?', '(−3) × 2, (−3) × 1, (−3) × 0의 값은 몇씩 커지나요? 그다음은 얼마일까요?', '(−2)<sup>4</sup>과 −2<sup>4</sup>은 같을까요?'], err: ['덧셈의 규칙과 섞어서 (−3) × (−2) = −6이라고 함', '−2<sup>4</sup>을 (−2)<sup>4</sup>으로 보고 16이라고 함'], min: 13 },
    mount(el) {
      const A = animator();
      const film = (box) => {
        const W = 980, HH = 372, X = (v) => 490 + v * 34, TX = (t) => 490 + t * 88, svg = M.svg(W, HH), bg = s('g'), gh = s('g'), rb = s('g'), tl = s('g'); svg.append(bg, gh, rb, tl);
        bg.append(s('rect', { width: W, height: HH, fill: '#1c2631' }), s('rect', { x: 14, y: 12, width: 952, height: 236, rx: 12, fill: AR.mat.fabric('#cfe5f3') }), s('path', { d: 'M14,158 H966 V236 Q966,248 954,248 H26 Q14,248 14,236 Z', fill: AR.mat.wood('#cda571') }), s('rect', { x: 14, y: 153, width: 952, height: 6, fill: '#fff', opacity: .8 }), s('rect', { x: 14, y: 159, width: 952, height: 7, fill: '#3b2008', opacity: .15 }), s('rect', { x: 14, y: 12, width: 952, height: 236, rx: 12, fill: 'url(#ja-vig)' }));
        const fans = [AR.PEOPLE.seoa({ h: 88, look: .6 }), AR.PEOPLE.doyun({ h: 88, look: -.6 })];
        [120, 300, 680, 860].forEach((x) => bg.append(D3.box(x - 34, 52, 68, 104, 8, '#8fa9b8'), s('circle', { cx: x + 22, cy: 108, r: 4.5, fill: D3.ball('#f0c45a') }))); bg.append(putG(fans[0], 52, 168), putG(fans[1], 928, 168));
        bg.append(s('line', { x1: 40, x2: 940, y1: 196, y2: 196, stroke: '#5a3a1e', 'stroke-width': 3 })); for (let v = -12; v <= 12; v++) { bg.append(s('line', { x1: X(v), x2: X(v), y1: v % 3 ? 191 : 186, y2: v % 3 ? 201 : 206, stroke: v ? '#5a3a1e' : '#cf3f34', 'stroke-width': v ? 2.5 : 5 })); if (v % 3 === 0) T(bg, X(v), 230, sg(v), { m: 1, sz: 21, c: v ? INK : '#8f1d12' }); }
        T(bg, 34, 40, '왼쪽 (−)', { m: 1, sz: 19, a: 'start', c: BLUE }); T(bg, 946, 40, '오른쪽 (+)', { m: 1, sz: 19, a: 'end', c: ORG });
        bg.append(s('rect', { x: 100, y: 296, width: 780, height: 12, rx: 6, fill: '#46586a' })); for (let t = -4; t <= 4; t++) { bg.append(s('line', { x1: TX(t), x2: TX(t), y1: 290, y2: 314, stroke: t ? '#9fb2c2' : '#ffd46b', 'stroke-width': 3 })); T(bg, TX(t), 346, t === 0 ? '0초' : sg(t) + '초', { m: 1, sz: 19, c: t ? '#dfe9f1' : '#ffd46b' }); }
        T(bg, 58, 309, '되감기', { m: 1, sz: 18, c: '#a8c8ff' }); T(bg, 922, 309, '재생', { m: 1, sz: 18, c: '#ffc49a' });
        let v = -3, t = -2, now = 0, ans = null, lock = false; const cell = {};
        const bot = () => { M.clear(rb); const d = v < 0 ? -1 : 1, g = s('g', { transform: `translate(${X(v * now)},186) scale(${d},1)` }); g.append(D3.shadow(0, 10, 36, 6, .4), s('circle', { cx: -17, cy: 3, r: 8, fill: D3.ball('#3a3f48') }), s('circle', { cx: 17, cy: 3, r: 8, fill: D3.ball('#3a3f48') }), s('path', { d: 'M-31,1 V-16 Q-31,-38 0,-38 T31,-16 V1 Z', fill: D3.ball('#2fb0a0'), filter: 'url(#jm-sh)' }), s('rect', { x: 2, y: -28, width: 25, height: 13, rx: 6, fill: '#12303a' }), s('circle', { cx: 11, cy: -21.5, r: 3, fill: '#9ff7e4', 'data-d3': 1 }), s('circle', { cx: 20, cy: -21.5, r: 3, fill: '#9ff7e4', 'data-d3': 1 }), s('line', { x1: -10, x2: -14, y1: -36, y2: -54, stroke: '#38505a', 'stroke-width': 3 }), s('circle', { cx: -14, cy: -56, r: 5, fill: D3.ball('#ef6a55') })); rb.append(g); T(rb, X(v * now), 118, `${v > 0 ? '오른쪽으로' : '왼쪽으로'} 가는 로봇`, { m: 1, sz: 18, halo: '#cae1f1' }).setAttribute('x', cl(X(v * now), 120, 860)); knob.setAttribute('transform', `translate(${TX(now)},302)`); };
        const knob = s('g', { class: 'handle' }, s('circle', { r: 20, fill: '#fff', opacity: .01, 'data-d3': 1 }), s('circle', { r: 15, class: 'handle', fill: 'url(#jm-ball-w)', stroke: '#f0b429', 'stroke-width': 4 })); tl.append(knob);
        const res = h('div', { class: 'm2-res' }), pk = h('div', { class: 'ctrls m2-c' }), tb = h('table', { class: 'm2-tb' }), pat = h('div');
        const seek = (x) => { now = cl(x, -4, 4); bot(); };
        const said = () => `로봇의 속도는 <b>${sg(v)}</b>, 영상은 <b>${t === 0 ? '0초에 멈춤' : Math.abs(t) + '초 ' + (t > 0 ? '재생' : '되감기')}</b>`;
        const reset = () => { A.all(); lock = false; ans = null; now = 0; fans.forEach((p) => p.pose('stand').face('smile')); gh.replaceChildren(); bot(); res.innerHTML = `${said()}<small>로봇은 0에서 어느 쪽에 있을까요? 먼저 골라 보세요.</small>`; M.clear(pk); [['왼쪽 (음수)', -1], ['0인 자리', 0], ['오른쪽 (양수)', 1]].forEach(([x, k]) => pk.append(M.btn(x, () => play(k)))); };
        const play = (k) => {
          if (lock) return; lock = true; ans = k; const r = v * t;
          A.run('f', 500 + Math.abs(t) * 550, (p) => seek(t * p), () => {
            const ok = Math.sign(r) === k; res.innerHTML = `${pn(v)} × ${pn(t)} = <b>${sg(r)}</b><small>${t === 0 ? '0초에는 언제나 0인 자리에 있어요.' : `${v > 0 ? '오른쪽' : '왼쪽'}으로 가는 로봇의 ${Math.abs(t)}초 ${t > 0 ? '후' : '전'} 자리는 0의 ${r > 0 ? '오른쪽' : '왼쪽'}이에요.`} 손잡이를 끌어 영상을 다시 돌려 볼 수 있어요.</small>`;
            if (t) cell[(v > 0 ? 'p' : 'n') + (t > 0 ? 'p' : 'n')] = `${pn(v)} × ${pn(t)} = ${sg(r)}`; const full = Object.keys(cell).length === 4; drawT(); M.clear(pk).append(M.btn('다른 영상 보기', reset, 'primary')); if (ok) { joy(...fans); winAt(svg, X(r), 166, 110); }
            if (full && !pat.firstChild) { M.cheer('부호 표를 완성했어요!'); mk(); } else M.cheer(ok ? '예상이 맞았어요!' : '영상을 다시 봐요', ok ? 'good' : 'bad');
          });
        };
        const drawT = () => { const c = (k) => `<td class="${cell[k] ? (k[0] === k[1] ? 'p' : 'n') : ''}">${cell[k] || '?'}</td>`; tb.innerHTML = `<tr><th></th><th>재생 (+)</th><th>되감기 (−)</th></tr><tr><th>오른쪽 (+)</th>${c('pp')}${c('pn')}</tr><tr><th>왼쪽 (−)</th>${c('np')}${c('nn')}</tr>`; };
        const mk = () => pat.append(h('div', { class: 'm2-ex', html: '<b>수의 규칙으로도 확인해요.</b> (−3)에 곱하는 수를 1씩 줄이면 곱은 3씩 커져요.<br><span class="m2-n">(−3) × 2 = −6</span>, <span class="m2-n">(−3) × 1 = −3</span>, <span class="m2-n">(−3) × 0 = 0</span>, <span class="m2-n">(−3) × (−1) = +3</span>, <span class="m2-n">(−3) × (−2) = +6</span><br>부호가 <b>같으면 +</b>, 부호가 <b>다르면 −</b>예요.' }));
        const nz = (o, get, set) => M.stepperNum({ label: o, min: -3, max: 3, value: get(), onChange: (x) => { set(x); } });
        const sv = nz('로봇의 속도', () => v, (x) => { if (x === 0) { x = v > 0 ? -1 : 1; sv.set(x); } v = x; reset(); }), st = M.stepperNum({ label: '영상 시간', min: -4, max: 4, value: t, onChange: (x) => { t = x; reset(); } });
        M.drag(svg, knob, (p) => { if (lock && !A.busy('f')) seek((p.x - 490) / 88); });
        drawT(); reset(); box.append(svgBox(svg), h('div', { class: 'ctrls m2-c' }, sv.el, st.el, h('span', { class: 'muted' }, '속도 1은 1초에 1칸씩 간다는 뜻이에요.')), h('div', { class: 'row m2-rw' }, h('div', { class: 'col' }, res, pk), h('div', { class: 'col' }, tb)), pat);
        return () => A.all();
      };
      const flip = (box) => {
        const n = [2, 3, 1, 5, 2], sgn = [1, 1, 1, 1, 1]; let rot = 0; const seen = new Set();
        const cards = h('div', { class: 'm2-cards panel' }), F = h('i', { class: 'f' }), B = h('i', { class: 'b' }), info = h('div', { class: 'm2-res', style: { textAlign: 'center' } }), q = h('div');
        const draw = () => {
          M.clear(cards); n.forEach((v, i) => { if (i) cards.append(h('b', { style: { fontSize: '1.6rem' } }, '×')); cards.append(h('button', { class: 'm2-nc ' + (sgn[i] > 0 ? 'pos' : 'neg'), 'aria-label': '부호 바꾸기', onclick: () => { sgn[i] *= -1; rot += 180; seen.add(sgn.filter((x) => x < 0).length); draw(); } }, sg(v * sgn[i]))); });
          const c = sgn.filter((x) => x < 0).length; F.style.transform = `rotateY(${rot}deg)`; B.style.transform = `rotateY(${rot + 180}deg)`; F.textContent = '곱은 +60'; B.textContent = '곱은 −60';
          info.innerHTML = `음수 카드 <b>${c}</b>장 → 판을 ${c}번 뒤집은 셈이라서 곱의 부호는 <b>${c % 2 ? '−' : '+'}</b>`;
          if (seen.size >= 4 && !q.firstChild) pickGame(q, [['음수 7개와 양수 2개를 모두 곱하면 곱의 부호는?', '−', ['+'], '음수가 7개, 즉 홀수 개이므로 −예요. 양수는 부호를 바꾸지 않아요.'], ['(−2)<sup>4</sup>의 값은?', '+16', ['−16', '−8', '+8'], '−2를 4번 곱하면 음수가 짝수 개라서 +16이에요.'], ['−2<sup>4</sup>의 값은?', '−16', ['+16', '−8', '+8'], '2를 4번 곱한 16에 −를 붙인 수예요. 괄호가 없으면 −는 거듭제곱에 들어가지 않아요.'], ['(−4) × (+7) × (−25)를 편하게 계산하면?', '+700', ['−700', '+175', '−175'], '음수가 2개라서 +, 순서를 바꾸면 4 × 25 × 7 = 700이에요.']], '곱의 부호를 완전히 익혔어요!');
        };
        draw(); box.append(h('div', { class: 'm2-task' }, '카드를 누르면 부호가 바뀌고, 그때마다 결과판이 뒤집혀요.', h('small', null, '음수가 몇 장일 때 결과가 +가 되는지 찾아보세요. 여러 장을 바꾸어 보면 확인 문제가 나와요.')), h('div', { style: { height: '10px' } }), cards, h('div', { class: 'm2-board' }, F, B), info, h('div', { style: { height: '12px' } }), q);
      };
      const off = tabs(el, [['1. 로봇 영상 되감기', film], ['2. 부호를 뒤집는 카드', flip]]);
      return () => { off(); A.all(); };
    },
  });

  /* =========================================================
     7. 리본과 역수
     ========================================================= */
  const cut = (n, d) => { const g = M.gcd(n, d); return [n / g, d / g]; };
  const fh = (n, d) => { const [a, b] = cut(n, d); return b === 1 ? String(a) : fr(a, b); };
  M.reg('g1u2a7', {
    unit: U, sec: 5, order: 1, page: 61, kind: 'op', title: '리본 공방: 나누기는 왜 역수를 곱할까?',
    scene: { icon: '÷', tag: '리본 공방', html: `선물 하나를 묶는 데 리본이 <b>${fr(2, 3)} m</b> 필요해요. 리본 4 m로 몇 개나 묶을 수 있을까요? 자를 대고 눈금부터 잘게 그으면 답이 보여요.`, q: `4 ÷ ${fr(2, 3)}를 계산하는데 왜 ${fr(3, 2)}을 곱해도 될까?` },
    concept: `<ul><li>두 수의 곱이 1일 때, 한 수를 다른 수의 <b>역수</b>라고 해요. 역수를 구할 때 <b>부호는 그대로</b> 두고 분모와 분자의 자리를 바꿔요. 예) −${fr(2, 5)}의 역수는 −${fr(5, 2)}</li>
      <li>유리수의 나눗셈은 <b>나누는 수의 역수를 곱하여</b> 계산할 수 있어요. 4 ÷ (−${fr(2, 3)}) = 4 × (−${fr(3, 2)}) = −6</li>
      <li>나눗셈의 부호는 곱셈과 같아요. 부호가 같으면 +, 다르면 −예요.</li>
      <li>0을 0이 아닌 수로 나눈 몫은 0이고, 어떤 수를 0으로 나누는 것은 생각하지 않아요.</li></ul>`,
    notes: { ask: ['1 m를 3칸으로 나눈 눈금에서 2칸씩 묶으면 1 m에서는 몇 도막이 나오나요?', '0의 역수는 있을까요? 0에 무엇을 곱하면 1이 될까요?', '역수가 자기 자신과 같은 수는 무엇일까요?'], err: [`−${fr(2, 5)}의 역수를 ${fr(5, 2)}라고 하여 부호까지 바꿈`, '나누어지는 수를 역수로 고침'], min: 12 },
    mount(el) {
      const A = animator();
      const rib = (box) => {
        const OP = [[2, 3], [3, 4], [1, 2], [2, 5], [4, 3], [5, 4]]; let k = 0, len = 4, stp = 0, seen = new Set();
        const W = 980, HH = 300, svg = M.svg(W, HH), g = s('g'), COL = ['#ef6a7e', '#f0a63a', '#4fb286', '#5b8fe0', '#a07be8', '#e08a4a'];
        const x0 = 60, U1 = 215;
        svg.append(s('rect', { width: W, height: HH, fill: AR.mat.wood('#e6cfa2') }), VIG(W, HH)); for (let i = 1; i < 5; i++) svg.append(s('line', { x1: 0, x2: W, y1: i * 62, y2: i * 62 + 6, stroke: '#a87b45', 'stroke-width': 2, opacity: .3 })); svg.append(g);
        const res = h('div', { class: 'm2-res' }), pk = h('div', { class: 'm2-pick' }), fb = h('div', { class: 'm2-hint' }), c1 = h('div', { class: 'ctrls m2-c' }), sum = h('div');
        const draw = (p = 1) => {
          M.clear(g); const [a, b] = OP[k], n = len * b, w = U1 / b, y = 92, hh = 64;
          g.append(D3.shadow(x0 + len * U1 / 2, y + hh + 16, len * U1 / 2, 8, .3)); const lb = [];
          if (stp < 2) g.append(s('path', { d: `M${x0},${y} l7,-6 h${len * U1} l-7,6 Z`, fill: '#ffd6dc' }), s('rect', { x: x0, y, width: len * U1, height: hh, fill: AR.mat.fabric('#ef6a7e'), filter: 'url(#jm-sh)' }), s('rect', { x: x0, y: y + 5, width: len * U1, height: 9, fill: '#fff', opacity: .32 }), s('rect', { x: x0, y: y + hh - 9, width: len * U1, height: 9, fill: '#7a1530', opacity: .16 }));
          else { const q = Math.floor(n / a), rest = n - q * a; for (let i = 0; i < q + (rest ? 1 : 0); i++) { const m = i < q ? a : rest, dy = p * (i % 2 ? 7 : -7), gx = x0 + i * a * w; g.append(s('rect', { x: gx + 1.5, y: y + dy, width: m * w - 3, height: hh, rx: 4, fill: AR.mat.fabric(i < q ? COL[i % 6] : '#a0b1c0'), filter: 'url(#jm-sh)' }), s('rect', { x: gx + 3, y: y + dy + 5, width: Math.max(0, m * w - 6), height: 9, rx: 4, fill: '#fff', opacity: .35 })); if (m * w > 24) lb.push([gx + m * w / 2, y + dy + 44, i < q ? i + 1 : '남음', { sz: i < q ? 24 : 18, c: '#fff', halo: i < q ? M.mixColor(COL[i % 6], '#000000', .12) : '#798793' }]); } }
          if (stp >= 1) for (let i = 1; i < n; i++) g.append(s('line', { x1: x0 + i * w, x2: x0 + i * w, y1: y + 6, y2: y + 6 + (hh - 12) * (stp === 1 ? p : 1), stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: .85 }));
          lb.forEach((l) => T(g, ...l));
          /* 가위가 지나가며 자른다 */
          if (stp === 2 && p < 1) { const o = 10 + 16 * Math.abs(Math.sin(p * 26)), q = s('g', { transform: `translate(${x0 + p * len * U1},${y + hh / 2})`, filter: 'url(#jm-sh)' }); [1, -1].forEach((d) => q.append(s('g', { transform: `rotate(${d * o})` }, s('path', { d: `M-6,${-4 * d} L58,0 L-6,${5 * d} Z`, fill: AR.mat.metal('#cfdbe4') }), s('circle', { cx: -24, cy: 6 * d, r: 13, fill: 'none', stroke: '#2f6fd6', 'stroke-width': 7 })))); q.append(s('circle', { r: 4, fill: '#5c6b78' })); g.append(q); }
          g.append(s('path', { d: `M${x0 - 14},208 l9,-7 h908 l-9,7 Z`, fill: '#ffe9ae' }), s('rect', { x: x0 - 14, y: 208, width: 908, height: 46, rx: 3, fill: AR.mat.wood('#f3d07a'), filter: 'url(#jm-sh)' }));
          for (let m = 0; m <= 4; m++) { g.append(s('line', { x1: x0 + m * U1, x2: x0 + m * U1, y1: 208, y2: 228, stroke: INK, 'stroke-width': 3.5 })); T(g, x0 + m * U1 + (m === 4 ? -8 : m ? 0 : 8), 248, m + ' m', { m: 1, sz: 19 }); if (stp >= 1 && m < 4) for (let i = 1; i < b; i++) g.append(s('line', { x1: x0 + m * U1 + i * w, x2: x0 + m * U1 + i * w, y1: 208, y2: 219, stroke: INK, 'stroke-width': 2 })); }
          T(g, 490, 40, stp === 0 ? `리본 ${len} m를 준비했어요.` : stp === 1 ? `1 m를 ${b}칸으로 나누면 모두 ${n}칸` : `${n}칸을 ${a}칸씩 묶어요.`, { m: 1, sz: 25 });
        };
        const load = () => {
          A.all(); stp = 0; fb.textContent = ''; M.clear(pk); M.clear(c1); const [a, b] = OP[k], n = len * b; draw();
          res.innerHTML = `${len} ÷ ${fr(a, b)} = ?<small>먼저 1 m를 분모와 같은 ${b}칸으로 나누어 봐요.</small>`;
          c1.append(M.btn('① 눈금 긋기', () => { if (stp) return; stp = 1; A.run('r', 600, draw); res.innerHTML = `${len} ÷ ${fr(a, b)} = ?<small>모두 ${n}칸이 되었어요. 한 도막에는 ${a}칸이 필요해요. 몇 도막이 나올까요?</small>`; ask(); }, 'primary'));
        };
        const ask = () => {
          const [a, b] = OP[k], n = len * b, good = fh(n, a), bad = [...new Set([fh(len * a, b), fh(n * a, 1), fh(n + a, a)])].filter((x) => x !== good).slice(0, 3);
          M.clear(c1); M.shuffle([good, ...bad]).forEach((x) => pk.append(h('button', { html: `<span>${x} 도막</span>`, onclick: (e) => {
            if (stp > 1) return; if (x !== good) { e.currentTarget.classList.add('no'); fb.className = 'm2-hint'; fb.textContent = `${n}칸을 ${a}칸씩 묶는 것을 떠올려 보세요.`; return; }
            e.currentTarget.classList.add('ok'); stp = 2; seen.add(k); fb.textContent = ''; A.run('r', 1000, draw, () => winAt(svg, x0 + len * U1 / 2, 124, 170)); M.cheer('딱 맞게 잘랐어요!');
            res.innerHTML = `${len} ÷ ${fr(a, b)} = ${len} × ${b} ÷ ${a} = ${len} × ${fr(b, a)} = ${good}<small>${n % a ? `남은 ${n % a}칸은 한 도막의 ${fr(n % a, a)}만큼이에요. ` : ''}눈금을 ${b}칸씩 긋는 것이 × ${b}, ${a}칸씩 묶는 것이 ÷ ${a}예요.</small>`.replace(/÷ (\d+)예요/, (m, d) => `÷ ${d}${IE(d)}`);
            c1.append(M.btn('다른 길이로 해 보기', () => { k = (k + 1) % OP.length; drawSeg(); load(); }, 'primary'));
            if (seen.size >= 3 && !sum.firstChild) sum.append(h('div', { class: 'm2-ex', html: `나누는 수의 <b>분모만큼 곱하고 분자로 나누니</b>, 분모와 분자의 자리를 바꾼 수를 곱한 것과 같아요. ${fr(2, 3)}와 ${fr(3, 2)}처럼 곱해서 1이 되는 두 수가 서로 <b>역수</b>예요.` }));
          } })));
        };
        const sg1 = h('div'), drawSeg = () => M.clear(sg1).append(M.seg(OP.map(([a, b], i) => ({ value: i, label: fr(a, b) + ' m' })), k, (v) => { k = v; load(); }));
        const sl = M.slider({ label: '리본 길이', min: 1, max: 4, value: len, fmt: (v) => v + ' m', onInput: (v) => { len = v; load(); } });
        drawSeg(); load(); box.append(h('div', { class: 'ctrls m2-c' }, h('b', null, '한 도막'), sg1, sl.el), svgBox(svg), h('div', { style: { height: '10px' } }), res, c1, pk, fb, sum); return () => A.all();
      };
      const rec = (box) => pickGame(box, [
        [`−${fr(2, 5)}에 어떤 수를 곱하면 1이 될까요?`, `−${fr(5, 2)}`, [`${fr(5, 2)}`, `${fr(2, 5)}`, `−${fr(2, 5)}`], `(−${fr(2, 5)}) × (−${fr(5, 2)}) = +1. 곱이 양수 1이어야 하니까 역수의 부호는 그대로예요.`],
        ['6의 역수는?', fr(1, 6), ['−6', `−${fr(1, 6)}`, '6'], `6 = ${fr(6, 1)}이므로 역수는 ${fr(1, 6)}이에요.`],
        ['−1.5의 역수는?', `−${fr(2, 3)}`, [`${fr(2, 3)}`, '−5.1', '1.5'], `−1.5 = −${fr(3, 2)}이므로 역수는 −${fr(2, 3)}예요. 소수는 분수로 고친 다음에 생각해요.`],
        ['역수가 없는 수는?', '0', ['1', '−1', fr(1, 100)], '0에는 어떤 수를 곱해도 0이라서 1이 될 수 없어요. 1과 −1의 역수는 자기 자신이에요.'],
        [`(−8) ÷ ${fr(4, 3)}를 곱셈으로 고치면?`, `(−8) × ${fr(3, 4)}`, [`(−${fr(1, 8)}) × ${fr(4, 3)}`, `8 × ${fr(3, 4)}`, `(−8) × (−${fr(3, 4)})`], '나누는 수만 역수로 고쳐요. 값은 −6이에요.'],
        [`(−${fr(3, 7)}) ÷ (−${fr(9, 14)})의 값은?`, `+${fr(2, 3)}`, [`−${fr(2, 3)}`, `+${fr(3, 2)}`, `−${fr(3, 2)}`], `(−${fr(3, 7)}) × (−${fr(14, 9)}) = +${fr(2, 3)}. 부호가 같으므로 +예요.`],
      ], '역수 짝을 모두 찾았어요!');
      const off = tabs(el, [['1. 리본 자르기', rib], ['2. 곱해서 1이 되는 짝', rec]]);
      return () => { off(); A.all(); };
    },
  });

  /* =========================================================
     8. 혼합 계산 금고
     ========================================================= */
  const V = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = M.gcd(n, d); return { n: n / g || 0, d: d / g }; };
  const calc = (op, a, b) => (op === '+' ? V(a.n * b.d + b.n * a.d, a.d * b.d) : op === '-' ? V(a.n * b.d - b.n * a.d, a.d * b.d) : op === '*' ? V(a.n * b.n, a.d * b.d) : op === '/' ? V(a.n * b.d, a.d * b.n) : V(a.n ** b.n, a.d ** b.n));
  const vh = (v) => (v.n < 0 ? '−' : '') + (v.d === 1 ? Math.abs(v.n) : fr(Math.abs(v.n), v.d));
  M.reg('g1u2a8', {
    unit: U, sec: 5, order: 2, page: 64, kind: 'game', title: '금고 여는 순서: 어떤 계산부터 할까?',
    scene: { icon: '①', tag: '순서 금고', html: '이 금고는 화면에 뜬 식을 <b>올바른 순서</b>로 계산해야 열려요. 지금 바로 계산할 수 있는 기호를 찾아 누르고, 그 계산의 값을 고르면 자물쇠가 하나씩 풀려요.', q: '왼쪽에 있는 계산부터 차례로 하면 언제나 맞을까?' },
    concept: `<ol><li>거듭제곱이 있으면 <b>거듭제곱</b>을 먼저 계산해요.</li><li>괄호가 있으면 <b>괄호 안</b>을 먼저 계산해요. 소괄호 ( ), 중괄호 { }, 대괄호 [ ]의 순서로 풀어요.</li><li><b>곱셈과 나눗셈</b>을 순서대로 계산해요.</li><li><b>덧셈과 뺄셈</b>을 순서대로 계산해요.</li></ol>`,
    notes: { ask: ['12 ÷ 3 × 2에서 곱셈부터 하면 값이 어떻게 달라지나요?', '괄호를 하나만 옮겨서 다른 값을 만들어 볼까요?', '지금 누를 수 있는 기호가 두 개일 때는 왜 어느 쪽을 먼저 해도 괜찮을까요?'], err: ['곱셈을 나눗셈보다 언제나 먼저 해야 한다고 생각함', '5 − (−3)에서 앞의 −를 빠뜨리고 5 − 3으로 계산함'], min: 12 },
    mount(el) {
      const N = (n, d) => ({ v: V(n, d) }), O = (op, a, b, br) => ({ op, a, b, br });
      const LV = [
        () => O('-', N(7), O('*', N(2), N(5))),
        () => O('+', O('*', O('/', N(-12), N(3)), N(-2)), N(1)),
        () => O('-', N(10), O('*', O('-', N(3), N(8), '()'), N(2))),
        () => O('+', O('^', N(-2), N(3)), O('/', N(18), O('^', N(-3), N(2)))),
        () => O('+', N(5), O('*', N(12), O('-', N(1, 3), N(1, 2), '()'))),
        () => O('-', N(5), O('/', O('+', N(4), O('*', O('^', N(-3), N(2)), N(2)), '{}'), N(11))),
        () => O('*', N(2), O('-', N(6), O('+', O('*', O('^', N(-1), N(5)), N(4)), N(1), '{}'), '[]')),
      ];
      const SY = { '+': '+', '-': '−', '*': '×', '/': '÷' };
      let lv = 0, root, cur, opened = 0, miss = 0;
      const locks = h('div', { class: 'm2-locks' }), scr = h('div', { class: 'm2-scr' }), pk = h('div', { class: 'm2-pick' }), fb = h('div', { class: 'm2-hint', style: { textAlign: 'center', margin: '22px 0 8px' } }), hist = h('div', { class: 'm2-res' }), nx = h('div', { class: 'ctrls m2-c', style: { justifyContent: 'center' } });
      /* 금고 방: 한 단계 풀 때마다 손잡이가 돌고, 다 풀면 문이 열려 금화가 보인다 */
      const A = animator(), vs = M.svg(980, 220), door = s('g'), wheel = s('g'), pals = [AR.PEOPLE.minjun({ h: 132, look: .7 }), AR.PEOPLE.jiu({ h: 132, look: -.7 })]; let ang = 0, wide = 0;
      vs.append(AR.scene('room', { w: 980, h: 220, ground: 188, window: false, wall: '#d5e4ef' }), D3.shadow(500, 204, 150, 9, .4), D3.box(376, 14, 228, 188, 14, '#5b6a77'), s('rect', { x: 376, y: 14, width: 228, height: 188, rx: 8, fill: AR.mat.metal('#7b8b99') }), s('rect', { x: 392, y: 28, width: 196, height: 160, rx: 6, fill: '#1b242d' }), s('ellipse', { cx: 490, cy: 150, rx: 96, ry: 60, fill: 'url(#ja-sun)' }));
      for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - r; k++) vs.append(s('g', { transform: `translate(${490 + (k - (5 - r) / 2) * 28},${176 - r * 21})` }, s('ellipse', { cy: 5, rx: 15, ry: 7, fill: '#a86d12' }), s('ellipse', { rx: 15, ry: 7, fill: D3.ball('#ffcf4a') }), s('ellipse', { cx: -4, cy: -2, rx: 6, ry: 2, fill: '#fff', opacity: .7 })));
      door.append(s('rect', { x: 392, y: 28, width: 196, height: 160, rx: 6, fill: AR.mat.metal('#9fb0bd'), stroke: '#42505c', 'stroke-width': 3 }), s('rect', { x: 406, y: 42, width: 168, height: 132, rx: 5, fill: 'none', stroke: '#fff', 'stroke-width': 2.5, opacity: .45 }));
      [[404, 40], [576, 40], [404, 176], [576, 176]].forEach(([x, y]) => door.append(s('circle', { cx: x, cy: y, r: 5, fill: D3.ball('#d7e2ea') })));
      wheel.append(s('circle', { r: 36, fill: 'none', stroke: '#8a5f12', 'stroke-width': 11 }), s('circle', { r: 36, fill: 'none', stroke: '#f0b429', 'stroke-width': 7 })); for (let k = 0; k < 3; k++) wheel.append(s('line', { x1: -46, x2: 46, y1: 0, y2: 0, stroke: '#e0a020', 'stroke-width': 7, 'stroke-linecap': 'round', transform: `rotate(${k * 60})` })); wheel.append(s('circle', { r: 13, fill: D3.ball('#ffd46b') }));
      door.append(D3.shadow(496, 154, 44, 7, .3), wheel); vs.append(door, putG(pals[0], 270, 208), putG(pals[1], 712, 208));
      const setD = () => { wheel.setAttribute('transform', `translate(490,108) rotate(${ang})`); door.setAttribute('transform', `translate(392,0) scale(${1 - .87 * wide},1) translate(-392,0)`); };
      const turn = (done) => { const a0 = ang; A.run('w', 500, (p) => { ang = a0 + 120 * p; setD(); }, done); };
      const ready = (n) => n.op && n.a.v && n.b.v;
      const block = (n) => { const find = (x) => (x.v ? null : ready(x) ? x : find(x.a) || find(x.b)); return find(n); };
      /* 식 그리기: live이면 누를 수 있는 기호를 만든다 */
      const render = (node, box, live) => {
        const num = (v, first, base) => { const neg = v.n < 0, wrap = (neg && (!first || base)) || (base && v.d !== 1); box.append(h('span', { class: 'nb', html: wrap ? `(${vh(v)})` : vh(v) })); };
        const go = (n, first, base) => {
          if (n.v) { num(n.v, first, base); return; }
          if (n.op === '^') { go(n.a, first, true); box.append(live ? h('button', { class: 'pw' + (cur === n ? ' hot' : ''), 'aria-label': n.b.v.n + '제곱 계산', onclick: () => press(n) }, n.b.v.n) : h('sup', null, n.b.v.n)); return; }
          if (n.br) box.append(n.br[0]); go(n.a, first || !!n.br, false); box.append(live ? h('button', { class: cur === n ? 'hot' : '', onclick: () => press(n) }, SY[n.op]) : ` ${SY[n.op]} `); go(n.b, false, false); if (n.br) box.append(n.br[1]);
        };
        go(node, true, false);
      };
      const line = () => { const d = h('div'); render(root, d, false); return d.innerHTML; };
      const drawL = () => { M.clear(locks); LV.forEach((_, i) => locks.append(h('i', { class: i < opened ? 'on' : '', style: i === lv ? { outline: '3px solid #f0b429', outlineOffset: '3px' } : null }, i + 1))); };
      const paint = () => { M.clear(scr); render(root, scr, true); };
      const press = (n) => {
        if (root.v) return; M.clear(pk);
        if (!ready(n)) { miss++; cur = null; paint(); const b = block(n.a.v ? n.b : n.a); M.shake(scr); fb.className = 'm2-hint'; fb.textContent = '아직 안 돼요. ' + (b.op === '^' ? '거듭제곱이 남아 있어요.' : inBr(n, b) ? '괄호 안에 남은 계산이 있어요.' : '*/'.includes(b.op) && '+-'.includes(n.op) ? '곱셈과 나눗셈이 덧셈과 뺄셈보다 먼저예요.' : '곱셈과 나눗셈끼리, 덧셈과 뺄셈끼리는 앞에서부터 차례로 해요.'); return; }
        cur = n; paint(); const r = calc(n.op, n.a.v, n.b.v); fb.className = 'm2-hint g'; fb.textContent = '지금 할 수 있는 계산이에요. 값을 골라요.';
        const cs = [V(-r.n, r.d), ...['+', '-', '*'].map((o) => calc(o, n.a.v, n.b.v)), V(r.n + r.d, r.d), V(r.n - 2 * r.d, r.d)], out = [vh(r)]; cs.forEach((c) => { const t = vh(c); if (out.length < 4 && !out.includes(t)) out.push(t); });
        M.shuffle(out).forEach((t) => pk.append(h('button', { html: `<span>${t}</span>`, onclick: (e) => { if (t !== vh(r)) { miss++; e.currentTarget.classList.add('no'); fb.className = 'm2-hint'; fb.textContent = '값을 다시 계산해 보세요. 부호를 먼저 정하면 쉬워요.'; return; } n.v = r; cur = null; M.clear(pk); hist.append(h('div', { html: '= ' + line() })); if (root.v) win(); else { turn(); fb.textContent = '풀렸어요! 다음 계산을 찾아요.'; fb.className = 'm2-hint g'; } paint(); } })));
      };
      const inBr = (n, b) => { let hit = false; const f = (x, d) => { if (x === b && (d || x.br)) hit = true; if (!x.v && x.op) { f(x.a, d || !!x.br); f(x.b, d || !!x.br); } }; f(n.a, false); f(n.b, false); return hit; };
      const win = () => { opened = Math.max(opened, lv + 1); fb.className = 'm2-hint g'; fb.textContent = miss ? `금고가 열렸어요. 잘못 누른 횟수: ${miss}` : '한 번도 틀리지 않고 열었어요!'; M.cheer(lv === LV.length - 1 ? '마지막 금고까지 열었어요!' : '금고가 열렸어요!'); turn(() => A.run('d', 700, (p) => { wide = p; setD(); }, () => { joy(...pals); winAt(vs, 490, 130, 150); })); drawL(); if (lv < LV.length - 1) nx.append(M.btn('다음 금고 ▶', () => { lv++; load(); }, 'primary')); };
      const load = () => { A.all(); ang = wide = 0; setD(); pals.forEach((p) => p.pose('stand').face('smile')); root = LV[lv](); cur = null; miss = 0; M.clear(pk); M.clear(nx).append(M.btn('이 금고 다시', load), lv ? M.btn('첫 금고부터', () => { lv = 0; load(); }) : null); fb.textContent = ''; M.clear(hist).append(h('div', { html: line() })); drawL(); paint(); };
      load();
      el.append(h('div', { class: 'm2-task', style: { textAlign: 'center' } }, '먼저 계산할 기호(+, −, ×, ÷)나 노란 지수를 눌러요.'), locks, svgBox(vs), h('div', { style: { height: '10px' } }), h('div', { class: 'm2-safe' }, scr), fb, pk, h('div', { style: { height: '10px' } }), hist, nx);
      return () => A.all();
    },
  });

  /* =========================================================
     9. 보스 퀴즈
     ========================================================= */
  M.reg('g1u2a9', {
    unit: U, sec: 6, order: 1, page: 67, kind: 'quiz', title: 'Ⅱ단원 보스 퀴즈: 0의 양쪽을 지켜라',
    scene: { icon: '★', tag: '마지막 관문', html: '하늘의 갈매기도, 바닷속 문어도, 금고 속 열쇠도 모두 지나왔어요. 이제 배운 것을 모아 마지막 문을 열 차례예요.', q: '부호와 계산 순서, 둘 다 놓치지 않을 수 있을까?' },
    concept: '<ul><li>덧셈: 부호가 같으면 절댓값의 합, 다르면 절댓값의 차</li><li>뺄셈: 빼는 수의 부호를 바꾸어 덧셈으로</li><li>곱셈과 나눗셈: 부호가 같으면 +, 다르면 −</li><li>혼합 계산: 거듭제곱 → 괄호 → 곱셈과 나눗셈 → 덧셈과 뺄셈</li></ul>',
    notes: { ask: ['답을 고르기 전에 부호부터 정해 볼까요?', '틀린 보기는 어떤 실수를 하면 나오는 값일까요?'], err: ['−3<sup>2</sup>과 (−3)<sup>2</sup>을 구별하지 못함', '음수끼리의 대소를 절댓값의 대소와 같게 생각함'], min: 15 },
    mount(el) {
      el.append(M.quiz([
        { q: `다음 가운데 정수가 <b>아닌</b> 유리수는?`, choices: ['0', `−${fr(8, 4)}`, '−3.5', '+6'], a: 2, ex: `−${fr(8, 4)} = −2이므로 정수예요. −3.5는 정수가 아닌 유리수예요.` },
        { q: '절댓값이 4보다 작은 정수는 모두 몇 개일까요?', choices: ['7개', '3개', '6개', '9개'], a: 0, ex: '−3, −2, −1, 0, 1, 2, 3의 7개예요. 0을 빠뜨리지 마세요.' },
        { q: '다음 가운데 가장 작은 수는?', choices: ['−1.8', '0', `−${fr(1, 4)}`, `−${fr(5, 2)}`], a: 3, ex: `음수끼리는 절댓값이 큰 수가 더 작아요. −${fr(5, 2)}의 절댓값이 ${fr(5, 2)} = 2.5로 가장 커요.` },
        { q: '냉동실의 온도가 −18 °C예요. 문을 열어 두었더니 7 °C 올라갔어요. 지금 온도는?', choices: ['−25 °C', '−11 °C', '+11 °C', '−9 °C'], a: 1, ex: '(−18) + (+7) = −(18 − 7) = −11' },
        { q: '(−6) − (−10)의 값은?', choices: ['−16', '−4', '+4', '+16'], a: 2, ex: '(−6) + (+10) = +4' },
        { q: '낮 최고 기온은 5 °C, 밤 최저 기온은 −8 °C였어요. 최고 기온은 최저 기온보다 몇 °C 높을까요?', choices: ['13 °C', '3 °C', '−3 °C', '−13 °C'], a: 0, ex: '(+5) − (−8) = (+5) + (+8) = 13' },
        { q: '(−2) × (−3) × (−5)의 값은?', choices: ['+30', '−10', '+10', '−30'], a: 3, ex: '음수가 3개, 홀수 개이므로 −예요. 절댓값의 곱은 30이에요.' },
        { q: '(−3)<sup>2</sup> + (−3<sup>2</sup>)의 값은?', choices: ['18', '0', '−18', '−12'], a: 1, ex: '(−3)<sup>2</sup> = 9, −3<sup>2</sup> = −9이므로 9 + (−9) = 0이에요.' },
        { q: `${fr(9, 10)} ÷ (−${fr(3, 5)})의 값은?`, choices: [`−${fr(27, 50)}`, `${fr(3, 2)}`, `−${fr(3, 2)}`, `−${fr(2, 3)}`], a: 2, ex: `${fr(9, 10)} × (−${fr(5, 3)}) = −${fr(3, 2)}` },
        { q: '17 × (−96) + 17 × (−4)를 편하게 계산한 값은?', choices: ['−1700', '−1564', '+1700', '−1632'], a: 0, ex: '분배법칙을 거꾸로 써요. 17 × {(−96) + (−4)} = 17 × (−100) = −1700' },
        { q: '8 − {6 + (−2)<sup>3</sup>} × 3의 값은?', choices: ['2', '−34', '30', '14'], a: 3, ex: '(−2)<sup>3</sup> = −8, 중괄호 안은 6 + (−8) = −2, (−2) × 3 = −6, 8 − (−6) = 14' },
      ]));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand, P = M.pick, nz = (a, b) => { let v; do { v = R(a, b); } while (!v); return v; };
  M.genBank[U] = [
    () => { const a = nz(-19, 19), b = nz(-19, 19); return { q: `${pn(a)} + ${pn(b)}의 값은?`, n: a + b }; },
    () => { const a = nz(-15, 15), b = nz(-15, 15); return { q: `${pn(a)} − ${pn(b)}의 값은?`, n: a - b }; },
    () => { const a = nz(-9, 9), b = nz(-9, 9), c = P([-2, -1, 2, 3]); return { q: `${pn(a)} × ${pn(b)} × ${pn(c)}의 값은?`, n: a * b * c }; },
    () => { const b = P([-9, -8, -7, -6, -5, -4, -3, 3, 4, 6, 7, 8]), k = nz(-9, 9); return { q: `${pn(b * k)} ÷ ${pn(b)}의 값은?`, n: k }; },
    () => { const k = R(3, 15); return { q: `절댓값이 ${k}보다 작은 정수는 모두 몇 개인가?`, n: 2 * k - 1 }; },
    () => { const [a, b] = P([[2, 3], [3, 4], [2, 5], [5, 6], [3, 7], [4, 9]]), k = R(1, 5), sgn = P([-1, 1]); return { q: `${pn(a * k)} ÷ (${sgn < 0 ? '−' : '+'}${fr(a, b)})의 값은?`, n: sgn * k * b }; },
    () => { const a = R(-9, 9), b = nz(-5, 5), c = R(-8, 8), d = R(1, 9); return { q: `${a < 0 ? '−' + -a : a} − ${pn(b)} × {${c < 0 ? '−' + -c : c} + ${d}}의 값은?`, n: a - b * (c + d) }; },
    () => { const a = R(2, 5), k = P([2, 3]), b = R(1, 20); return { q: `(−${a})<sup>${k}</sup> − (−${b})의 값은?`, n: (-a) ** k + b }; },
  ];
  M.detectCases.push(
    [U, '(−7) − (−2)를 계산하기', ['뺄셈을 덧셈으로 고치면 (−7) + (−2)', '부호가 같으므로 절댓값의 합에 −를 붙인다', '−(7 + 2) = −9'], 0, '빼기를 더하기로 바꾸면서 빼는 수 −2의 부호를 바꾸지 않았어요.', '(−7) + (+2) = −(7 − 2) = −5'],
    [U, '−5와 −2의 크기를 비교하기', ['|−5| = 5, |−2| = 2이다', '5 &gt; 2이므로 −5의 절댓값이 더 크다', '따라서 −5 &gt; −2이다'], 2, '음수끼리는 절댓값이 큰 수가 더 작아요.', '−5 &lt; −2'],
    [U, '−4<sup>2</sup> + 10을 계산하기', ['−4<sup>2</sup> = (−4) × (−4) = 16', '16 + 10', '= 26'], 0, '−4<sup>2</sup>은 4<sup>2</sup>에 −를 붙인 수예요. (−4)<sup>2</sup>과 달라요.', '−16 + 10 = −6'],
    [U, `(−6) ÷ ${fr(3, 4)} × (−2)를 계산하기`, [`나눗셈을 곱셈으로 고치면 (−6) × ${fr(4, 3)} × (−2)`, '음수가 2개이므로 부호는 +이다', `절댓값의 곱은 6 × ${fr(4, 3)} × 2 = 16이므로 답은 +16`], -1, '역수로 고친 것도, 부호를 정한 것도 모두 맞아요.', '+16'],
  );
  M.raidBank.push(
    [U, '(+3) − (+11)의 값은?', ['−14', '−8', '+8', '+14'], 1],
    [U, '−2와 1.5 사이에 있는 정수는 모두 몇 개일까요?', ['3개', '2개', '4개', '5개'], 0],
    [U, `−${fr(4, 7)}의 역수는?`, [fr(7, 4), fr(4, 7), `−${fr(7, 4)}`, `−${fr(4, 7)}`], 2],
    [U, '−10 + 6 ÷ (−2)의 값은?', ['+2', '−7', '−2', '−13'], 3],
  );
  M.gradeTasks.push({ u: U, q: `12 − {(−2)<sup>3</sup> + 5} × (−4)를 계산하는 풀이 과정과 답을 쓰시오.`, a: ['(−2)<sup>3</sup> = −8', '{(−8) + 5} = −3', '12 − (−3) × (−4) = 15 × (−4)', '답: −60'],
    c: [['거듭제곱을 바르게 계산했다', 1, 1, '−2를 3번 곱하면 −8이 맞아요.'], ['중괄호 안을 바르게 계산했다', 1, 1, '(−8) + 5 = −3이 맞아요.'], ['곱셈을 뺄셈보다 먼저 계산했다', 2, 0, '12 − (−3) = 15를 먼저 계산했어요. (−3) × (−4) = 12부터 구해야 해요.'], ['답을 바르게 구했다', 1, 0, '12 − 12 = 0이 바른 답이에요.']] });
})();
