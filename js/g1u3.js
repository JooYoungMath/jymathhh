/* 중학교 1학년 Ⅲ. 문자와 식 : 세고, 줄이고, 넣고, 모으고, 수평을 맞추며 x를 찾는 활동 */
(function () {
  const { h, s, fr } = M;
  const U = 'g1u3';
  const INK = '#112135', CA = '#c8452f', CB = '#2a62d4', CG = '#0f7f55', CV = '#7446c9';
  const R = M.rand, P = M.pick, mn = M.minus, A = M.art, W = A.W, B = A.B;
  /* 숫자를 읽는 소리에 맞는 조사 */
  const lastD = (n) => String(n).replace(/[^0-9a-z]/g, '').slice(-1);
  const jo = (n, a, b) => mn(n) + ('013678'.includes(lastD(n)) ? a : b);
  const ro = (n) => mn(n) + ('036'.includes(lastD(n)) ? '으로' : '로');
  const lin = (a, b, v = 'x') => M.poly([[a, v], [b, '']]);
  const term = (c, v) => { const a = Math.abs(c); return (c < 0 ? '−' : '') + (v && a === 1 ? '' : a) + v; };
  const sterm = (c, v) => (c < 0 ? '−' : '+') + term(Math.abs(c), v);
  const par = (n) => (n < 0 ? '(' + mn(n) + ')' : String(n));
  const nz = (a, b) => { let v; do v = R(a, b); while (v === 0); return v; };
  /* SVG 글자: ^{..} 는 위첨자 */
  const tx = (x, y, str, o = {}) => {
    const sz = o.sz || 20, t = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': sz, 'font-weight': o.w || 800, fill: o.c || INK, 'pointer-events': 'none' });
    if (o.ol) { t.setAttribute('stroke', '#fff'); t.setAttribute('stroke-width', o.ol === 1 ? 5 : o.ol); t.setAttribute('stroke-linejoin', 'round'); t.setAttribute('paint-order', 'stroke'); }
    let back = 0;
    String(str).split(/(\^\{[^}]*\})/).forEach((p) => {
      if (!p) return; const m = p.match(/^\^\{(.*)\}$/);
      if (m) { t.append(s('tspan', { dy: -sz * .36, 'font-size': sz * .68 }, m[1])); back = sz * .36; } else { t.append(s('tspan', back ? { dy: back } : null, p)); back = 0; }
    });
    return t;
  };
  const sup2svg = (t) => String(t).replace(/<sup>(.*?)<\/sup>/g, '^{$1}');
  /* 뒤 배경(한 번만 그린다)과 위에서 본 나무 바닥 */
  const floor = (w, ht, y, o = {}) => A.scene(o.k || 'room', { w, h: ht, ground: y, ...o });
  const desk = (w, ht, c = '#e2bd88') => { const g = s('g', { 'pointer-events': 'none' }, s('rect', { x: 0, y: 0, width: w, height: ht, fill: A.mat.wood(c) })); for (let y = 46; y < ht; y += 46) g.append(s('path', { d: 'M0,' + y + ' H' + w, stroke: B(c, .4), 'stroke-width': 1.4, opacity: .35 }), s('path', { d: 'M0,' + (y + 1.5) + ' H' + w, stroke: '#fff', 'stroke-width': 1.2, opacity: .3 })); g.append(s('rect', { x: 0, y: 0, width: w, height: ht, fill: 'url(#ja-vig)' })); return g; };
  /* 둥근 봉: 왼쪽 위가 밝고 오른쪽 아래가 어둡다 */
  const rod = (x1, y1, x2, y2, w, c) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (nx + ny > 0) { nx = -nx; ny = -ny; }
    const l = (o, col, sw, op) => s('line', { x1: x1 + nx * o, y1: y1 + ny * o, x2: x2 + nx * o, y2: y2 + ny * o, stroke: col, 'stroke-width': sw, opacity: op });
    return s('g', { 'stroke-linecap': 'round' }, l(0, B(c, .42), w + 1.5), l(w * .1, c, w * .8), l(w * .22, W(c, .55), w * .26, .9));
  };
  /* 두께가 있는 판 */
  const slab = (x, y, w, ht, c, label, o = {}) => {
    const g = s('g'), r = o.r ?? 5, d = o.d ?? 5;
    if (!o.flat) g.append(s('rect', { x: x + 3, y: y + d + 3, width: w, height: ht, rx: r + 1, fill: '#0d1e35', opacity: .2 }));
    g.append(s('rect', { x, y: y + d, width: w, height: ht, rx: r, fill: B(c, .42) }), s('rect', { x, y, width: w, height: ht, rx: r, fill: o.cloth ? A.mat.fabric(c) : M.d3.face(c) }), o.cloth ? s('rect', { x: x + 4, y: y + 4, width: Math.max(0, w - 8), height: ht - 8, rx: r, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, 'stroke-dasharray': '4 4', opacity: .5 }) : null, s('rect', { x: x + 3, y: y + 2.5, width: Math.max(0, w - 6), height: Math.min(6, ht * .2), rx: 3, fill: '#ffffff', opacity: .45 }));
    if (label) g.append(tx(x + w / 2, y + ht / 2 + (o.sz || 20) * .35, label, { sz: o.sz || 20, c: o.tc || '#ffffff' }));
    return g;
  };
  const tween = () => { let id = 0, tm = 0; return { run(ms, fn, end) { cancelAnimationFrame(id); clearTimeout(tm); let over = false; const fin = () => { if (over) return; over = true; clearTimeout(tm); cancelAnimationFrame(id); fn(1); end && end(); }; tm = setTimeout(fin, ms + 200); const t0 = performance.now(); const f = () => { if (over) return; const k = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - k, 3); if (k < 1) { fn(e); id = requestAnimationFrame(f); } else fin(); }; f(); }, stop() { cancelAnimationFrame(id); clearTimeout(tm); } }; };
  const timers = () => { const set = new Set(); return { at(ms, fn) { const id = setTimeout(() => { set.delete(id); fn(); }, ms); set.add(id); }, stop() { set.forEach(clearTimeout); set.clear(); } }; };
  const modes = (el, list) => {
    const body = h('div', { class: 'm3-body' }); let off = null;
    const go = (k) => { if (off) off(); off = null; M.clear(body); off = list[k].mount(body) || null; };
    el.append(h('div', { class: 'm3-modes' }, M.seg(list.map((x, i) => ({ label: x.label, value: i })), 0, go)), body); go(0);
    return () => { if (off) off(); };
  };
  /* 한 문제 묻기: c[0]이 정답, why[k]는 k번째 보기를 골랐을 때의 도움말 */
  const ask = (o) => {
    const box = h('div', { class: 'm3-askbox' }), ord = M.shuffle(o.c.map((_, i) => i)); let done = false; const miss = []; let msg = '';
    const pick = (k) => {
      if (done) return;
      if (k === 0) { done = true; msg = ''; if (o.cheer !== false) M.cheer(o.cheer || '정답!'); } else { if (!miss.includes(k)) miss.push(k); msg = (o.why && o.why[k]) || '다시 살펴봐요.'; M.cheer('다시 생각해 봐요', 'bad'); o.bad && o.bad(k); }
      draw(); if (k === 0) o.good && o.good();
    };
    const draw = () => M.clear(box).append(h('div', { class: 'm3-ask', html: o.q }),
      h('div', { class: 'm3-dc' + (o.one ? ' one' : '') }, ord.map((k) => h('button', { class: 'm3-opt sm' + (done && k === 0 ? ' ok' : miss.includes(k) ? ' no' : ''), onclick: () => pick(k) }, h('span', { html: o.c[k] })))),
      msg ? h('div', { class: 'm3-hint', html: msg }) : null, done && o.ex ? h('div', { class: 'm3-ex', html: o.ex }) : null);
    draw(); return box;
  };
  /* 문제가 계속 새로 나오는 연습: gen() → { q, c:[정답, 오답...], ex } */
  const drill = (el, gen, tip) => {
    let q, ord, done = false, ok = 0, n = 0, miss = [];
    const box = h('div', { class: 'm3-drill' }); el.append(box);
    const next = () => { do { q = gen(); q.c = [...new Set(q.c)].slice(0, 4); } while (q.c.length < 3); ord = M.shuffle(q.c.map((_, i) => i)); done = false; miss = []; draw(); };
    const pick = (k) => { if (done) return; if (k === 0) { done = true; n++; if (!miss.length) ok++; M.cheer('정답!'); } else { if (!miss.includes(k)) miss.push(k); M.cheer('다시 살펴봐요', 'bad'); } draw(); };
    const draw = () => M.clear(box).append(
      h('div', { class: 'm3-dtop' }, h('span', { html: tip }), h('b', null, '한 번에 맞힌 문제 ' + ok + ' / ' + n)),
      h('div', { class: 'm3-dq', html: q.q }),
      h('div', { class: 'm3-dc' }, ord.map((k) => h('button', { class: 'm3-opt' + (done && k === 0 ? ' ok' : miss.includes(k) ? ' no' : ''), onclick: () => pick(k) }, h('span', { html: q.c[k] })))),
      done ? h('div', { class: 'm3-ex', html: '<b>풀이</b> ' + q.ex }) : null,
      h('div', { class: 'm3-act' }, M.btn(done ? '다음 문제 ▶' : '건너뛰기', next, done ? 'primary' : 'ghost')));
    next();
  };
  const readRow = (a, b) => h('div', null, h('span', { html: a }), h('b', { html: b }));

  M.addCss('g1u3', `
    .m3-modes { margin-bottom: 14px; }
    .m3-body { min-width: 0; }
    .m3-wrap { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(290px, 1fr); gap: 18px; align-items: start; }
    .m3-side { display: grid; gap: 11px; min-width: 0; }
    .m3-side .slider { margin: 0; }
    .m3-side .svgbox { border-radius: 18px; overflow: hidden; box-shadow: 0 5px 0 #bbd9ed, 0 14px 24px rgba(29, 93, 145, .16); }
    .m3-eq { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 11px 16px; font-size: 1.5rem; font-weight: 800; line-height: 1.5; text-align: center; box-shadow: 0 4px 12px rgba(29, 93, 145, .12); overflow-wrap: anywhere; }
    .m3-eq small { display: block; font-size: 1.05rem; font-weight: 600; color: #4b6377; }
    .m3-read { display: grid; gap: 7px; }
    .m3-read > div { display: flex; justify-content: space-between; align-items: center; gap: 12px; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 7px 14px; font-size: 1.08rem; }
    .m3-read b { font-size: 1.3rem; text-align: right; }
    .m3-act { display: flex; flex-wrap: wrap; gap: 9px; align-items: center; }
    .m3-find { background: #eaf6fe; border: 2px solid #97ccfe; border-radius: 14px; padding: 11px 15px; font-size: 1.12rem; line-height: 1.6; }
    .m3-find b { color: #00619f; }
    .m3-ask { font-size: 1.14rem; font-weight: 700; line-height: 1.5; }
    .m3-askbox { display: grid; gap: 9px; }
    .m3-hint { background: #fdeae4; border: 1px solid #e6b3a5; color: #8a2f1b; border-radius: 12px; padding: 9px 13px; font-size: 1.06rem; line-height: 1.55; }
    .m3-a { color: ${CA}; } .m3-b { color: ${CB}; } .m3-g { color: ${CG}; } .m3-v { color: ${CV}; }
    .m3-drill { max-width: 860px; margin: 0 auto; display: grid; gap: 14px; }
    .m3-dtop { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 1.05rem; color: #4b6377; }
    .m3-dq { background: linear-gradient(#fff, #eff8ff); border: 1px solid var(--line); border-radius: 20px; box-shadow: 0 6px 0 #bbd9ed, 0 14px 26px rgba(29, 93, 145, .16); padding: 24px 16px; font-size: 1.9rem; font-weight: 800; text-align: center; line-height: 1.6; }
    .m3-dq small { display: block; font-size: 1.15rem; font-weight: 600; color: #4b6377; }
    .m3-dc { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; }
    .m3-dc.one { grid-template-columns: 1fr; gap: 11px; }
    .m3-opt { border: 1px solid #add0e8; background: linear-gradient(#fefefd, #def0fd); border-radius: 16px; padding: 14px 10px; font-size: 1.5rem; font-weight: 800; color: #112135; cursor: pointer; box-shadow: 0 5px 0 #a0c8e4, 0 9px 16px rgba(29, 93, 145, .16); transition: transform .12s, box-shadow .12s; min-width: 0; }
    .m3-opt.sm { font-size: 1.2rem; padding: 10px 8px; }
    .m3-opt:active { transform: translateY(4px); box-shadow: 0 1px 0 #a0c8e4; }
    .m3-opt.ok { background: linear-gradient(#e6f8ee, #bfe8d1); border-color: #4bb07f; box-shadow: 0 5px 0 #4bb07f; }
    .m3-opt.no { background: #fbe3dd; border-color: #d98c7d; box-shadow: 0 2px 0 #d98c7d; color: #97351f; }
    .m3-ex { background: #eef7f1; border: 1px solid #b9dcc8; border-radius: 14px; padding: 11px 15px; font-size: 1.12rem; line-height: 1.7; }
    .m3-log { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; text-align: center; }
    .m3-log td, .m3-log th { font-size: 1.05rem; padding: 6px 4px; border: 1px solid #c0e0f6; }
    .m3-log th { background: #def0fd; }
    .m3-tok { transition: transform .7s cubic-bezier(.3, .9, .35, 1), opacity .5s; }
    .m3-led { background: linear-gradient(#142439, #020d20); border: 9px solid #375b7c; border-radius: 20px; box-shadow: 0 7px 0 #213654, 0 18px 30px rgba(13, 41, 77, .35), inset 0 0 28px rgba(0, 0, 0, .8); color: #ffc45c; text-align: center; padding: 18px 12px; font-size: 2.6rem; font-weight: 800; line-height: 1.4; min-height: 128px; display: grid; align-content: center; text-shadow: 0 0 14px rgba(255, 170, 50, .55); overflow-wrap: anywhere; }
    .m3-led { position: relative; z-index: 1; background: radial-gradient(circle, rgba(255, 196, 92, .1) 1px, transparent 1.6px) 0 0 / 7px 7px, linear-gradient(#142439, #020d20); } .m3-foot { display: block; margin-top: -14px; border-radius: 0 0 18px 18px; }
    .m3-led.hit { animation: m3hit .9s; } @keyframes m3hit { 0%, 60% { box-shadow: 0 7px 0 #213654, 0 0 0 0 rgba(255, 196, 92, .9), inset 0 0 28px rgba(0, 0, 0, .8); } 30% { box-shadow: 0 7px 0 #213654, 0 0 34px 10px rgba(255, 196, 92, .8), inset 0 0 40px rgba(255, 190, 80, .45); } 100% { box-shadow: 0 7px 0 #213654, 0 18px 30px rgba(13, 41, 77, .35), inset 0 0 28px rgba(0, 0, 0, .8); } }
    .m3-led small { display: block; font-size: 1.1rem; color: #b1d8f3; text-shadow: none; font-weight: 600; }
    .m3-tiles { display: flex; flex-wrap: wrap; gap: 13px; justify-content: center; align-items: center; font-size: 1.6rem; font-weight: 800; }
    .m3-tile { text-align: center; border: 0; min-width: 72px; padding: 14px 16px; border-radius: 14px; font-size: 1.8rem; font-weight: 800; color: #fff; cursor: pointer; background: linear-gradient(#5f8df0, #2a55bd); box-shadow: 0 6px 0 #1c3c8a, 0 12px 18px rgba(30, 40, 90, .28), inset 0 2px 0 rgba(255, 255, 255, .4); transition: transform .15s, box-shadow .15s, opacity .2s; }
    .m3-tile.n { background: linear-gradient(#f0a144, #c26a17); box-shadow: 0 6px 0 #8a4a0e, 0 12px 18px rgba(90, 50, 10, .28), inset 0 2px 0 rgba(255, 255, 255, .4); }
    .m3-tile.p { background: linear-gradient(#a27be6, #6a3fbd); box-shadow: 0 6px 0 #472887, 0 12px 18px rgba(60, 30, 90, .28), inset 0 2px 0 rgba(255, 255, 255, .4); }
    .m3-tile.r { background: linear-gradient(#e8745e, #b23a24); box-shadow: 0 6px 0 #7c2413, 0 12px 18px rgba(90, 30, 10, .28), inset 0 2px 0 rgba(255, 255, 255, .4); }
    .m3-tile:active { transform: translateY(5px); box-shadow: 0 1px 0 rgba(0, 0, 0, .5); }
    .m3-tile:disabled { opacity: .25; cursor: default; }
    .m3-tile.sel { outline: 4px solid #9fd1ff; outline-offset: 3px; }
    .m3-tile.turn { animation: m3turn .45s; }
    @keyframes m3turn { 0% { transform: rotateY(90deg); } 100% { transform: rotateY(0); } }
    .m3-place { display: grid; gap: 9px; justify-items: center; }
    .m3-sw { display: flex; gap: 0; border-radius: 10px; overflow: hidden; box-shadow: 0 3px 0 #a0c8e4; }
    .m3-sw button { border: 1px solid #add0e8; background: #f8fbfd; padding: 8px 14px; font-size: 1.08rem; font-weight: 800; cursor: pointer; color: #4b6377; }
    .m3-sw button.on { background: #112135; color: #b2dffe; }
    .m3-balls { display: flex; flex-wrap: wrap; gap: 9px; justify-content: center; }
    .m3-ball { width: 54px; height: 54px; border: 0; border-radius: 50%; font-size: 1.3rem; font-weight: 800; color: #fff; cursor: pointer; background: radial-gradient(circle at 34% 28%, #bcd2ff, #3b6fdc 45%, #1b3c86); box-shadow: 0 5px 9px rgba(20, 30, 70, .38); transition: transform .15s; text-shadow: 0 1px 3px rgba(0, 0, 0, .5); }
    .m3-ball.neg { background: radial-gradient(circle at 34% 28%, #ffc8bb, #d9533a 45%, #7d2413); }
    .m3-ball.zero { background: radial-gradient(circle at 34% 28%, #d2dfe8, #6f8599 45%, #32435a); }
    .m3-ball:hover { transform: translateY(-3px); } .m3-ball:disabled { opacity: .35; transform: none; cursor: default; }
    .m3-big { font-size: 1.9rem; }
    .m3-line { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; align-items: center; background: linear-gradient(#fefefd, #def0fd); border: 1px solid #b5d6ed; border-radius: 20px; padding: 24px 12px; box-shadow: 0 7px 0 #aad0ea, 0 16px 26px rgba(29, 93, 145, .18); font-size: 2.2rem; font-weight: 800; }
    .m3-half { display: flex; flex-wrap: wrap; gap: 11px; justify-content: center; align-items: center; min-width: 170px; min-height: 76px; padding: 6px 12px; border-radius: 14px; background: rgba(120, 190, 254, .18); box-shadow: inset 0 3px 8px rgba(29, 93, 145, .2); }
    .m3-stairs { display: grid; gap: 0; padding: 6px 0 14px; }
    .m3-stair { position: relative; margin-left: calc(var(--i) * 34px); background: linear-gradient(#fcfdfe, #c4e4fa); border: 1px solid #9fcbe8; border-top: 5px solid #fff; padding: 11px 16px 13px 66px; min-height: 58px; border-radius: 10px 10px 0 0; box-shadow: 0 9px 0 #5e9fd9, 0 17px 18px rgba(28, 64, 111, .2); margin-bottom: 13px; font-size: 1.65rem; font-weight: 800; line-height: 1.45; animation: fadein .35s; }
    .m3-stair small { display: block; font-size: 1.02rem; font-weight: 600; color: #326591; }
    .m3-stair.end { background: linear-gradient(#e9f9f0, #b5e2ca); box-shadow: 0 9px 0 #3f9a6d, 0 17px 18px rgba(20, 80, 50, .22); }
    .m3-who { position: absolute; left: 3px; bottom: 1px; width: 56px; } .m3-who svg { display: block; width: 100%; overflow: visible; } .m3-who.hop { animation: m3hop .62s; }
    @keyframes m3hop { 0% { transform: translate(-34px, -74px); } 35% { transform: translate(-14px, -96px); } 72% { transform: translate(0, 0) scale(1.1, .86); } 86% { transform: translate(0, -6px) scale(.98, 1.03); } 100% { transform: none; } }
    .m3-stair.gh { min-height: 58px; opacity: .5; color: #6f93b0; background: linear-gradient(#f3f8fc, #d9e9f5); box-shadow: 0 9px 0 #a9c9e2; }
    .m3-line.hit .m3-tile { animation: m3up .7s backwards; } .m3-line.hit .m3-half:last-child .m3-tile { animation-delay: .15s; } @keyframes m3up { 0%, 100% { translate: 0 0; } 40% { translate: 0 -14px; filter: brightness(1.15); } 70% { translate: 0 2px; } }
    .m3-story { background: #fff; border-left: 7px solid #68b8fe; border-radius: 12px; padding: 11px 16px; font-size: 1.2rem; line-height: 1.65; box-shadow: 0 4px 12px rgba(29, 93, 145, .12); }
    .m3-strike { text-decoration: line-through; text-decoration-thickness: 3px; color: ${CA}; }
    @media (max-width: 900px) { .m3-wrap { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 640px) { .m3-dq { font-size: 1.35rem; padding: 18px 10px; } .m3-opt { font-size: 1.12rem; padding: 12px 6px; } .m3-opt.sm { font-size: 1.05rem; } .m3-eq { font-size: 1.2rem; } .m3-led { font-size: 1.7rem; min-height: 100px; } .m3-tile { min-width: 54px; padding: 11px 10px; font-size: 1.35rem; } .m3-tiles { gap: 9px; font-size: 1.2rem; } .m3-line { font-size: 1.5rem; padding: 14px 6px; } .m3-half { min-width: 120px; } .m3-stair { margin-left: calc(var(--i) * 9px); font-size: 1.2rem; padding-left: 52px; } .m3-ball { width: 46px; height: 46px; font-size: 1.1rem; } .m3-modes .segb { padding: 8px 10px; font-size: .92rem; } .m3-story { font-size: 1.08rem; } .m3-side .stepnum { flex-wrap: wrap; } }
  `);

  /* ================= 1. 장터 부스 ================= */
  M.reg('g1u3a1', {
    unit: U, sec: 0, order: 1, page: 74, kind: 'op', title: '장터 부스 이어 붙이기: 봉은 모두 몇 개?',
    scene: { icon: '⌂', tag: '학교 장터 준비', html: '길이가 같은 봉으로 장터 부스의 뼈대를 만들어요. 부스를 옆으로 이어 붙이면 <b>맞닿은 곳의 봉은 함께 써요</b>. 몇 칸을 만들지는 아직 정하지 않았어요.', q: '부스가 20칸이면 봉은 몇 개일까? 칸 수를 모를 때는 어떻게 주문서를 쓸까?' },
    concept: '<p>구체적인 값이 정해지지 않은 수량을 <b>문자</b>로 나타내면, 수량 사이의 관계를 식으로 간단히 쓸 수 있어요.</p><p>부스 1칸에는 봉이 8개, 한 칸을 이어 붙일 때마다 5개가 더 필요해요. 맨 왼쪽 틀 3개를 먼저 세우고 한 칸마다 5개씩 더한다고 보면</p><p class="eq">부스가 x칸일 때 봉의 수: (3 + 5 × x)개</p><p>x에 1, 2, 3, …을 넣으면 칸 수에 맞는 봉의 수를 바로 구할 수 있어요.</p>',
    notes: { ask: ['부스를 한 칸 늘리면 왜 8개가 아니라 5개만 더 필요한가요?', '색칠한 방법 세 가지는 서로 다른 식인데 왜 봉의 수가 같을까요?', 'x 대신 다른 문자를 써도 될까요?'], err: ['한 칸에 8개이므로 x칸이면 8 × x개라고 함 (함께 쓰는 봉을 두 번 셈)', '첫 칸 8개에 5 × x를 더해 8 + 5 × x라고 함'], min: 12 },
    mount(el) {
      let n = 1, view = 'n'; const seen = new Set(); const T = timers(); let counting = false;
      const svg = M.svg(820, 400), g = s('g'), who = s('g'); svg.append(floor(820, 400, 286, { k: 'field', seed: 5, trees: 4 }), who, g);
      const pp = [A.PEOPLE.seoa({ h: 158, look: .5 }), A.PEOPLE.doyun({ h: 158, look: -.5 })]; pp.forEach((p, i) => who.append(s('g', { transform: 'translate(' + [40, 782][i] + ',356)' }, p)));
      const mood = (ok) => { pp[0].pose(ok ? 'cheer' : 'stand').face(ok ? 'happy' : 'smile'); pp[1].pose(ok ? 'cheer' : 'think').face(ok ? 'happy' : 'think'); };
      const WOOD = '#d39a55', BAY = ['#2a62d4', '#5b9be8'];
      const col = (part, i) => view === 'a' ? (i === 0 ? '#d2452f' : BAY[i % 2]) : view === 'b' ? (i <= 1 ? '#d2452f' : BAY[i % 2]) : view === 'c' ? ({ post: '#d2452f', long: '#2a62d4', cross: '#12896a' })[part] : WOOD;
      const draw = (upto, open) => {
        M.clear(g); const w = Math.min(150, 620 / n), H = Math.min(165, w * .75 + 62), dx = Math.max(34, w * .42), dy = dx * .62, x0 = (820 - n * w - dx) / 2, y = 345, rw = Math.max(6, Math.min(11, w * .085));
        const X = (i) => x0 + i * w; const list = [];
        g.append(M.d3.shadow(420, y - dy / 2 + 4, n * w / 2 + dx * .8, dy * .6 + 6, .22)); for (let i = 0; i <= n; i++) g.append(M.d3.shadow(X(i) + 3, y + 2, rw * 1.6, 4, .4), M.d3.shadow(X(i) + dx + 3, y - dy + 2, rw * 1.6, 4, .35));
        const add = (part, i, a, b, c, d, z) => list.push({ part, i, l: [a, b, c, d], z });
        for (let i = 0; i <= n; i++) {
          if (i > 0) { add('long', i, X(i - 1) + dx, y - dy - H, X(i) + dx, y - dy - H, 1); add('long', i, X(i - 1), y - H, X(i), y - H, 4); }
          add('post', i, X(i) + dx, y - dy, X(i) + dx, y - dy - H, 0); add('cross', i, X(i), y - H, X(i) + dx, y - dy - H, 3); add('post', i, X(i), y, X(i), y - H, 5);
        }
        const show = upto == null ? list.length : upto;
        const vis = list.slice(0, show).map((b, k) => ({ b, k })).sort((a, b) => a.b.z - b.b.z);
        const aw = []; if (upto == null) for (let i = 1; i <= n; i++) { const c = i % 2 ? '#ffb84d' : '#fff1d6', q = w / 4, a = s('g', { opacity: .86 }); a.append(s('path', { d: 'M' + X(i - 1) + ',' + (y - H) + ' h' + w + ' l' + dx + ',' + (-dy) + ' h' + (-w) + ' Z', fill: A.mat.fabric(c) }), s('path', { d: 'M' + X(i - 1) + ',' + (y - H) + ' l' + dx + ',' + (-dy) + ' h' + w * .3 + ' l' + (-dx) + ',' + dy + ' Z', fill: '#fff', opacity: .28 }), s('path', { d: 'M' + X(i - 1) + ',' + (y - H) + ' v9 ' + ('q' + q / 2 + ',13 ' + q + ',0 ').repeat(4) + 'v-9 Z', fill: M.d3.face(c) })); g.append(a); aw.push(a); }
        const gg = s('g', { filter: 'url(#jm-sh)' }); g.append(gg); let last = null;
        vis.forEach(({ b, k }) => { const r = rod(...b.l, rw, col(b.part, b.i)); gg.append(r); if (k === show - 1) last = r; });
        if (upto != null && last && n < 4) A.drop(last, { h: 34, ms: 240 }); if (open) aw.forEach((a, i) => A.drop(a, { h: 70, delay: i * 80 }));
        const total = 5 * n + 3;
        g.append(tx(410, 42, upto != null ? '하나씩 세는 중: ' + upto + '개' : seen.has(n) ? '부스 ' + n + '칸, 봉 ' + total + '개' : '부스 ' + n + '칸, 봉은 몇 개일까요?', { sz: 27, ol: 6 }));
        return list.length;
      };
      const eq = h('div', { class: 'm3-eq' }), log = h('div');
      const FORM = {
        n: () => '색칠 방법을 골라 봐요 <small>세는 방법에 따라 식이 달라 보여요</small>',
        a: () => '<span class="m3-a">3</span> + <span class="m3-b">5 × ' + n + '</span> = ' + (5 * n + 3) + ' <small>맨 왼쪽 틀 3개 + 한 칸마다 5개씩</small>',
        b: () => '<span class="m3-a">8</span> + <span class="m3-b">5 × (' + n + ' − 1)</span> = ' + (5 * n + 3) + ' <small>첫 칸 8개 + 나머지 칸마다 5개씩</small>',
        c: () => '<span class="m3-a">2 × ' + (n + 1) + '</span> + <span class="m3-b">2 × ' + n + '</span> + <span class="m3-g">' + (n + 1) + '</span> = ' + (5 * n + 3) + ' <small>기둥 + 옆으로 이은 봉 + 앞뒤를 이은 봉</small>',
      };
      const table = () => { const a = [...seen].sort((p, q) => p - q); M.clear(log).append(h('table', { class: 'm3-log' }, h('tr', null, h('th', null, '칸'), Array.from({ length: 6 }, (_, i) => h('td', null, i + 1))), h('tr', null, h('th', null, '봉'), Array.from({ length: 6 }, (_, i) => h('td', null, seen.has(i + 1) ? h('b', null, 5 * (i + 1) + 3) : '?')))), a.length >= 3 ? h('div', { class: 'm3-find', html: '한 칸 늘어날 때마다 봉이 <b>5개씩</b> 늘어나요. 맞닿은 틀의 봉 3개를 함께 쓰기 때문이에요.' }) : null); };
      const upd = (open) => { draw(null, open); eq.innerHTML = view !== 'n' && !seen.has(n) ? '먼저 봉을 세어 봐요' : FORM[view](); table(); };
      const count = () => { if (counting) return; counting = true; const tot = 5 * n + 3; let k = 0; const ms = Math.max(55, 1500 / tot); const f = () => { k++; draw(k); if (k < tot) T.at(ms, f); else T.at(300, () => { counting = false; seen.add(n); upd(true); mood(true); T.at(1700, () => mood(false)); }); }; f(); };
      const st = M.stepperNum({ label: '부스 칸 수', min: 1, max: 6, value: 1, onChange: (v) => { T.stop(); counting = false; n = v; mood(false); upd(); } });
      const q2 = h('div');
      const q1 = ask({ q: '부스 20칸을 만들 때 필요한 봉의 수는?', c: ['103개', '160개', '108개', '100개'], why: [0, '한 칸에 8개씩 세면 맞닿은 봉을 두 번 세게 돼요.', '첫 칸을 8개로 세었으면 5개씩 더하는 칸은 19칸이에요.', '맨 왼쪽 틀의 봉 3개를 빠뜨렸어요.'], ex: '3 + 5 × 20 = 103이에요. 그리지 않고도 구했어요.',
        good: () => { mood(true); A.win(svg, 410, 210); M.clear(q2).append(ask({ q: '부스가 x칸이면 봉은 몇 개일까요?', c: ['(3 + 5 × x)개', '(8 × x)개', '(8 + 5 × x)개', '(5 + 3 × x)개'], why: [0, '함께 쓰는 봉을 생각해요. x에 2를 넣으면 16이지만 실제로는 13개예요.', 'x에 1을 넣어 봐요. 한 칸인데 13개가 돼요.', 'x에 2를 넣으면 11이 돼요. 세어 본 수와 같나요?'], ex: '칸 수가 정해지지 않아도 문자 x를 쓰면 주문서를 쓸 수 있어요.', cheer: '문자로 나타냈어요!', good: () => { mood(true); A.win(svg, 410, 210); } })); } });
      el.append(h('div', { class: 'm3-wrap' }, h('div', { class: 'm3-side' }, h('div', { class: 'svgbox' }, svg), eq, h('div', { class: 'm3-act' }, M.seg([{ label: '색 없음', value: 'n' }, { label: '3개 + 5개씩', value: 'a' }, { label: '8개 + 5개씩', value: 'b' }, { label: '종류별로', value: 'c' }], 'n', (v) => { T.stop(); counting = false; view = v; mood(false); upd(); }))),
        h('div', { class: 'm3-side' }, h('div', { class: 'm3-ask' }, '봉이 몇 개일지 먼저 말해 보고 세어 봐요.'), st.el, h('div', { class: 'm3-act' }, M.btn('하나씩 세어 보기', count, 'primary')), log, q1, q2)));
      mood(false); upd(); return () => T.stop();
    },
  });

  /* ================= 2. 전광판 ================= */
  const prod = (toks) => { /* 고른 순서대로 이어 쓰기. 이웃한 같은 문자는 거듭제곱 */
    let out = ''; for (let i = 0; i < toks.length;) { const t = toks[i]; if (t.k === 'n') { out += i === 0 ? (toks.length > 1 && Math.abs(t.v) === 1 ? (t.v < 0 ? '−' : '') : mn(t.v)) : t.v < 0 ? '(' + mn(t.v) + ')' : String(t.v); i++; } else { let e = 1; while (i + e < toks.length && toks[i + e].t === t.t) e++; out += t.t + (e > 1 ? '<sup>' + e + '</sup>' : ''); i += e; } } return out;
  };
  const crowd = () => {
    const svg = M.svg(980, 136), pp = [A.PEOPLE.jiu({ h: 108, look: .5 }), A.PEOPLE.minjun({ h: 112, look: .3 }), A.PEOPLE.seoa({ h: 108, look: -.3 }), A.PEOPLE.haneul({ h: 112, look: -.5 })]; svg.classList.add('m3-foot');
    svg.append(floor(980, 136, 92, { k: 'field', seed: 8, trees: 3, clouds: 2 })); [180, 800].forEach((x) => svg.append(A.shadow(x, 116, 26), s('rect', { x: x - 11, y: 0, width: 22, height: 116, fill: M.d3.cyl('#7f96a9') }), s('rect', { x: x - 22, y: 110, width: 44, height: 9, rx: 3, fill: M.d3.face('#5c7489') })));
    pp.forEach((p, i) => svg.append(s('g', { transform: 'translate(' + [330, 430, 550, 650][i] + ',126)' }, p))); let now = '';
    return { svg, set(m) { if (m === now) return; now = m; pp.forEach((p, i) => p.pose(m === 'ok' ? (i % 2 ? 'up' : 'cheer') : i === 1 ? 'think' : 'stand').face(m === 'ok' ? 'happy' : m === 'no' ? 'wow' : 'smile')); if (m === 'ok') { pp.forEach((p, i) => A.drop(p, { h: 16, ms: 460, delay: i * 90 })); A.burst(svg, 490, 40, { n: 20, spread: 190 }); } } };
  };
  const kindRank = { n: 0, v: 1, p: 2 };
  const canon = (toks) => toks.slice().sort((a, b) => kindRank[a.k] - kindRank[b.k] || (a.t > b.t ? 1 : a.t < b.t ? -1 : 0));
  const tl = (t) => (t.k === 'n' ? par(t.v) : t.t);
  const plainLen = (t) => String(t).replace(/<[^>]+>/g, '').replace(/\s/g, '').length;
  const fracOf = (up, dn) => { let neg = false; const abs = (l) => l.map((t) => { if (t.k === 'n' && t.v < 0) { neg = !neg; return { k: 'n', v: -t.v }; } return t; }); const a = canon(abs(up)).filter((t) => !(t.k === 'n' && t.v === 1)), b = canon(abs(dn)); const A = a.length ? prod(a) : '1', B = b.length ? prod(b) : ''; return (neg ? '−' : '') + (B ? fr(A, B) : A); };
  M.reg('g1u3a2', {
    unit: U, sec: 0, order: 2, page: 75, kind: 'game', title: '전광판에 다 안 들어가요! 식 짧게 쓰기',
    scene: { icon: '×', tag: '글자 수가 모자란 전광판', html: '전광판에 식을 띄워야 하는데 ×와 ÷를 다 쓰면 칸이 모자라요. 누가 봐도 <b>같은 식으로 읽히게</b> 줄이는 약속이 필요해요.', q: 'b × (−3) × a × b를 가장 짧고 헷갈리지 않게 쓰려면?' },
    concept: '<p><b>곱셈 기호 생략하기</b></p><p>① 수와 문자의 곱에서는 수를 문자 앞에 써요. a × (−5) = −5a</p><p>② 문자와 문자의 곱은 보통 알파벳 순서로 써요. y × x = xy</p><p>③ 같은 문자의 곱은 거듭제곱으로 나타내요. a × a × b = a<sup>2</sup>b</p><p>④ 괄호가 있으면 곱해지는 수나 문자를 괄호 앞에 써요. (x + y) × 4 = 4(x + y)</p><p>1 × a = a, (−1) × a = −a처럼 1은 생략하지만, 0.1 × a는 0.1a로 써요.</p><p><b>나눗셈 기호 생략하기</b></p><p>나눗셈 기호를 생략하고 분수의 꼴로 나타내요. a ÷ b = ' + fr('a', 'b') + ' (단, b ≠ 0)</p>',
    notes: { ask: ['b × (−3)을 b−3이라고 쓰면 어떤 일이 생길까요?', '왜 ÷ 바로 뒤에 있는 것만 분모로 내려갈까요?', 'a ÷ b ÷ c와 a ÷ (b ÷ c)는 같은 식일까요?'], err: ['0.1 × a에서도 1을 생략해 0.a라고 씀', 'a ÷ 2 × b에서 b까지 분모에 씀'], min: 13 },
    mount(el) {
      const m1 = (box) => {
        let toks, pick, msg, done, okN = 0; const cr = crowd();
        const gen = () => {
          const [a, b] = P([['a', 'b'], ['x', 'y'], ['m', 'n']]); const num = P([-1, 0.1, -3, 5, 4, -2, 7, -6]);
          const v = P([[a, b], [a, a, b], [a, b, b], [a, b, b, b], [a, a, a]]).map((t) => ({ k: 'v', t })); const all = [{ k: 'n', v: num }, ...v];
          if (v.length === 2 && Math.random() < .6) { const [c, d] = a === 'a' ? ['x', 'y'] : ['a', 'b']; all.push({ k: 'p', t: '(' + c + ' + ' + d + ')' }); }
          const key = (l) => l.map(tl).join(); do toks = M.shuffle(all); while (key(toks) === key(canon(all)) || toks[0].k === 'n'); pick = []; msg = ''; done = false; draw();
        };
        const tap = (i) => {
          if (done || pick.includes(i)) return; pick.push(i); msg = '';
          if (pick.length === toks.length) {
            const l = pick.map((k) => toks[k]), nums = l.findIndex((t) => t.k === 'n'), pi = l.findIndex((t) => t.k === 'p'), want = canon(toks).map(tl).join();
            if (l.map(tl).join() === want) { done = true; okN++; const nv = toks.find((t) => t.k === 'n').v; msg = '<b>잘 줄였어요.</b> ' + (nv === -1 ? '(−1)과 문자의 곱에서는 1을 생략하고 −만 남겨요.' : nv === .1 ? '0.1의 1은 생략하지 않아요. 자릿값이 사라지면 다른 수가 되니까요.' : '수, 문자, 괄호의 순서를 지켰어요.'); M.cheer('딱 맞게 줄였어요!'); }
            else { msg = nums !== 0 ? '수는 맨 앞에 써요. 수를 뒤에 쓰면 뺄셈이나 다른 뜻으로 읽힐 수 있어요.' : pi >= 0 && pi !== l.length - 1 ? '괄호는 수와 문자 뒤에 써요.' : '문자는 알파벳 순서로 써요. 같은 문자가 나란히 있으면 거듭제곱으로 묶여요.'; M.cheer('순서를 바꿔 봐요', 'bad'); }
          }
          draw();
        };
        const root = h('div', { class: 'm3-side', style: { maxWidth: '980px', margin: '0 auto' } }); box.append(root);
        const draw = () => {
          const l = pick.map((k) => toks[k]), orig = toks.map(tl).join(' × ');
          M.clear(root).append(h('div', { class: 'm3-ask', style: { textAlign: 'center' }, html: '짧은 식이 되도록 <b>쓸 순서대로</b> 블록을 눌러요.' }),
            h('div', { class: 'm3-tiles' }, toks.map((t, i) => [i ? h('span', null, '×') : null, h('button', { class: 'm3-tile ' + (t.k === 'v' ? '' : t.k), disabled: pick.includes(i), onclick: () => tap(i) }, tl(t))])),
            h('div', { class: 'm3-led' + (done ? ' hit' : '') }, h('div', { html: l.length ? prod(l) : '□' }), h('small', null, '기호를 다 쓰면 ' + plainLen(orig) + '칸' + (l.length === toks.length ? ', 줄이면 ' + plainLen(prod(l)) + '칸' : ''))), cr.svg,
            msg ? h('div', { class: done ? 'm3-ex' : 'm3-hint', html: msg }) : null,
            h('div', { class: 'm3-act', style: { justifyContent: 'center' } }, M.btn('하나 지우기', () => { if (!done) { pick.pop(); msg = ''; draw(); } }), M.btn('모두 지우기', () => { if (!done) { pick = []; msg = ''; draw(); } }), M.btn(done ? '다음 식 ▶' : '다른 식', gen, done ? 'primary' : 'ghost'), h('b', null, '줄인 식 ' + okN + '개'))); cr.set(done ? 'ok' : msg ? 'no' : '');
        };
        gen();
      };
      const m2 = (box) => {
        let toks, pos, msg, done; const cr = crowd();
        const V = (t) => ({ k: 'v', t }), N = (v) => ({ k: 'n', v });
        const gen = () => {
          const n = R(2, 9), f = P([
            () => [['', V('a')], ['÷', N(n)], ['×', V('b')]], () => [['', V('a')], ['×', N(n)], ['÷', V('b')], ['×', V('a')]], () => [['', V('x')], ['×', V('y')], ['÷', N(-n)], ['×', V('x')]],
            () => [['', V('a')], ['÷', V('b')], ['÷', V('c')]], () => [['', V('x')], ['÷', V('y')], ['×', N(n)]], () => [['', N(-n)], ['÷', V('x')], ['×', V('y')]], () => [['', V('a')], ['÷', N(n)], ['÷', V('b')]]]);
          toks = f(); pos = toks.map(() => 0); msg = ''; done = false; draw();
        };
        const check = () => {
          if (done) return; const want = toks.map((t) => (t[0] === '÷' ? 1 : 0));
          if (want.every((w, i) => w === pos[i])) { done = true; msg = '<b>맞아요.</b> ÷ 바로 뒤에 있는 것만 분모로 내려가요. 앞에서부터 차례대로 고치면 헷갈리지 않아요.'; M.cheer('분수로 바꿨어요!'); }
          else { const i = want.findIndex((w, k) => w !== pos[k]); msg = want[i] ? tl(toks[i][1]) + ' 앞의 기호는 ÷예요. 나누는 것은 분모에 써요.' : tl(toks[i][1]) + ' 앞의 기호가 ÷가 아니에요. 곱하는 것은 분자에 써요.'; M.cheer('기호를 다시 봐요', 'bad'); }
          draw();
        };
        const root = h('div', { class: 'm3-side', style: { maxWidth: '980px', margin: '0 auto' } }); box.append(root);
        const draw = () => {
          const up = toks.filter((_, i) => !pos[i]).map((t) => t[1]), dn = toks.filter((_, i) => pos[i]).map((t) => t[1]);
          M.clear(root).append(h('div', { class: 'm3-ask', style: { textAlign: 'center' } }, '블록마다 분자와 분모 중 어디에 쓸지 정해요.'),
            h('div', { class: 'm3-tiles' }, toks.map((t, i) => [t[0] ? h('span', null, t[0]) : null, h('div', { class: 'm3-place' }, h('span', { class: 'm3-tile ' + (t[1].k === 'v' ? '' : 'n') }, tl(t[1])), h('div', { class: 'm3-sw' }, ['분자', '분모'].map((x, k) => h('button', { class: pos[i] === k ? 'on' : '', onclick: () => { if (!done) { pos[i] = k; msg = ''; draw(); } } }, x))))])),
            h('div', { class: 'm3-led' + (done ? ' hit' : '') }, h('div', { html: fracOf(up, dn) })), cr.svg,
            msg ? h('div', { class: done ? 'm3-ex' : 'm3-hint', html: msg }) : null,
            h('div', { class: 'm3-act', style: { justifyContent: 'center' } }, M.btn('이대로 띄우기', check, 'primary'), M.btn(done ? '다음 식 ▶' : '다른 식', gen, done ? 'primary' : 'ghost'))); cr.set(done ? 'ok' : msg ? 'no' : '');
        };
        gen();
      };
      const g3 = () => P([
        () => { const n = R(2, 9); return { q: 'b × (−' + n + ') × a × b', c: ['−' + n + 'ab<sup>2</sup>', 'ab<sup>2</sup> − ' + n, '−' + n + 'a<sup>2</sup>b', '−' + 2 * n + 'ab'], ex: '수를 맨 앞에 쓰고, b가 두 번 곱해졌으므로 b<sup>2</sup>으로 써요.' }; },
        () => { const n = R(2, 9); return { q: 'x × ' + n + ' + y ÷ ' + (n + 1), c: [n + 'x + ' + fr('y', n + 1), fr(n + 'x + y', n + 1), 'x' + n + ' + ' + fr(n + 1, 'y'), n + 'x + ' + (n + 1) + 'y'], ex: '덧셈 기호는 생략하지 않아요. 곱셈과 나눗셈만 줄여 써요.' }; },
        () => ({ q: 'a × 0.1 × a', c: ['0.1a<sup>2</sup>', '0.a<sup>2</sup>', '0.2a', 'a<sup>2</sup>'], ex: '0.1의 1은 생략하지 않아요.' }),
        () => { const n = R(2, 9); return { q: '(x + y) × (−1) ÷ ' + n, c: ['−' + fr('x + y', n), '−x + ' + fr('y', n), fr('x + y', n) + ' − 1', '−' + n + '(x + y)'], ex: '괄호 전체에 −1을 곱하고 ' + ro(n) + ' 나눠요. 1은 생략해요.' }; },
        () => { const n = R(2, 9); return { q: 'a ÷ ' + n + ' × b', c: [fr('ab', n), fr('a', n + 'b'), fr(n + 'a', 'b'), n + 'ab'], ex: '÷ 바로 뒤에 있는 ' + n + '만 분모에 써요.' }; },
        () => ({ q: 'a ÷ (b ÷ c)', c: [fr('ac', 'b'), fr('a', 'bc'), fr('ab', 'c'), fr('bc', 'a')], ex: '괄호 안은 ' + fr('b', 'c') + '예요. a ÷ ' + fr('b', 'c') + ' = a × ' + fr('c', 'b') + ' = ' + fr('ac', 'b') }),
        () => { const p = R(3, 9) * 100, q = R(2, 6); return { q: '<small>한 개에 ' + p + '원인 젤리 x개와 한 병에 y원인 음료 ' + q + '병의 값은?</small>', c: ['(' + p + 'x + ' + q + 'y)원', '(' + p + 'x + y)원', (p + q) + 'xy원', '(' + q + 'x + ' + p + 'y)원'], ex: p + ' × x + y × ' + q + ' = ' + p + 'x + ' + q + 'y' }; }])();
      return modes(el, [{ label: '곱셈 줄이기', mount: m1 }, { label: '나눗셈은 분수로', mount: m2 }, { label: '연습 문제', mount: (b) => drill(b, g3, '기호를 생략해 바르게 나타낸 것을 골라요.') }]);
    },
  });

  /* ================= 3. 점수 기계 ================= */
  M.reg('g1u3a3', {
    unit: U, sec: 0, order: 3, page: 77, kind: 'game', title: '점수 기계: 어떤 공을 넣어야 최고 점수?',
    scene: { icon: '●', tag: '장터 게임 부스', html: '수가 적힌 공을 넣으면 기계가 <b>x 자리에 그 수를 넣어</b> 점수를 계산해요. 빨간 공에는 음수가 적혀 있어요. 기회는 세 번뿐이에요.', q: '큰 수가 적힌 공을 넣으면 언제나 점수가 높을까?' },
    concept: '<p>문자를 사용한 식에서 문자를 어떤 수로 바꾸어 넣는 것을 <b>대입</b>한다고 해요. 식의 문자에 수를 대입하여 계산한 결과가 <b>식의 값</b>이에요.</p><p class="eq">x = −3일 때, 2x + 5 = 2 × (−3) + 5 = −1</p><p>생략한 곱셈 기호를 다시 쓰고, <b>음수를 대입할 때는 괄호</b>를 써요.</p><p class="eq">x = −3일 때, x<sup>2</sup> = (−3)<sup>2</sup> = 9, −x<sup>2</sup> = −(−3)<sup>2</sup> = −9</p>',
    notes: { ask: ['−2x + 3에서는 왜 음수 공이 더 좋은 점수를 낼까요?', '3과 −3을 넣었을 때 값이 같은 식은 어떤 모양인가요?', '음수를 대입할 때 괄호를 쓰지 않으면 어떤 실수가 생길까요?'], err: ['x = −3일 때 x²을 −9로 계산함', 'x = −3일 때 2x를 2 − 3으로 계산함'], min: 13 },
    mount(el) {
      const EX = [
        { e: '3x − 2', f: (x) => 3 * x - 2, sub: (t) => '3 × ' + t + ' − 2', mid: (x) => mn(3 * x) + ' − 2', why: 'x에 곱해진 수가 양수라서 큰 수를 넣을수록 점수가 높아요.' },
        { e: '−2x + 3', f: (x) => -2 * x + 3, sub: (t) => '−2 × ' + t + ' + 3', mid: (x) => mn(-2 * x || 0) + ' + 3', why: '음수끼리 곱하면 양수가 되지요. 그래서 가장 작은 −4를 넣을 때 점수가 가장 높아요.' },
        { e: 'x<sup>2</sup> − 5', f: (x) => x * x - 5, sub: (t) => t + '<sup>2</sup> − 5', mid: (x) => x * x + ' − 5', why: '제곱하면 4도 −4도 모두 16이에요. 그래서 최고 점수를 내는 공이 두 개예요.' },
        { e: '−x<sup>2</sup> + 6', f: (x) => -x * x + 6, sub: (t) => '−' + t + '<sup>2</sup> + 6', mid: (x) => (x ? '−' + x * x : '0') + ' + 6', why: '제곱한 값에서 부호를 바꾸므로 0이 아닌 공을 넣으면 6보다 작아져요. 0일 때 점수가 가장 높아요.' },
        { e: 'x<sup>2</sup> − 2x', f: (x) => x * x - 2 * x, sub: (t) => t + '<sup>2</sup> − 2 × ' + t, mid: (x) => x * x + (x < 0 ? ' + ' : ' − ') + Math.abs(2 * x), why: 'x가 두 군데 있으면 두 곳에 모두 같은 수를 넣어요. −4를 넣으면 16 + 8 = 24예요.' }];
      const m1 = (box) => {
        const tw = tween(); let ei = 0, res = {}, left = 3, busy = false, cur = null, found = false;
        const svg = M.svg(820, 390), g = s('g'), mv = s('g'), pl = A.PEOPLE.minjun({ h: 178, look: .8 }); svg.append(floor(820, 390, 285, { k: 'gym', window: false }), s('g', { transform: 'translate(92,352)' }, pl), g, mv); let lamps = [];
        const best = () => Math.max(...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(EX[ei].f));
        const ball = (x, y, v, r = 27) => { const G = s('g'); G.append(M.d3.shadow(x, y + r + 3, r * .8, 5, .25), s('circle', { cx: x, cy: y, r, fill: M.d3.ball(v < 0 ? '#d9533a' : v > 0 ? '#3b6fdc' : '#6f8599'), 'data-d3': 1 }), tx(x, y + 8, mn(v), { sz: r * .85, c: '#fff' })); return G; };
        const draw = (l1, l2, out) => {
          M.clear(g).append(M.d3.shadow(424, 338, 230, 15, .32), M.d3.box(205, 105, 390, 228, 46, '#7fa3bd'), s('rect', { x: 205, y: 105, width: 390, height: 228, fill: A.mat.metal('#93b0c4'), opacity: .5 }),
            ...[[216, 116], [584, 116], [216, 322], [584, 322]].map(([a, b]) => s('circle', { cx: a, cy: b, r: 4, fill: M.d3.ball('#c9d8e3'), 'data-d3': 1 })),
            s('path', { d: 'M374,86 H446 L490,34 H330 Z', fill: A.mat.metal('#e3b04a') }), s('ellipse', { cx: 410, cy: 34, rx: 80, ry: 11, fill: '#8a6120' }), s('ellipse', { cx: 410, cy: 36, rx: 66, ry: 7, fill: '#0e223d' }), s('path', { d: 'M332,31 A80,11 0 0 1 460,26', fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: .6 }),
            s('rect', { x: 222, y: 124, width: 356, height: 158, rx: 16, fill: M.d3.face('#3c5468') }), s('rect', { x: 230, y: 131, width: 340, height: 144, rx: 11, fill: '#14261f' }), s('path', { d: 'M241,131 H420 L330,275 H241 a11,11 0 0 1 -11,-11 V142 a11,11 0 0 1 11,-11 Z', fill: '#ffffff', opacity: .06 }),
            tx(400, 172, '점수 = ' + sup2svg(EX[ei].e), { sz: 28, c: '#ffd98a' }), tx(400, 218, sup2svg(l1 || ''), { sz: 28, c: '#c8f2d9' }), tx(400, 262, sup2svg(l2 || ''), { sz: 28, c: '#c8f2d9' }),
            M.d3.shadow(640, 334, 60, 7, .25), s('path', { d: 'M560,292 h70 l64,34 h-70 Z', fill: A.mat.metal('#e3b04a') }), s('path', { d: 'M624,326 h70 v7 h-70 Z', fill: '#8a6120' }));
          lamps = ['#e0523c', '#f0bb3f', '#3fb277'].map((c, i) => s('circle', { cx: 250 + i * 30, cy: 306, r: 9, fill: M.d3.ball(c), 'data-d3': 1 })); g.append(...lamps);
          if (out != null) { const o = ball(740, 320, out, 34); mv.append(o); A.drop(o, { h: 46 }); }
        };
        const side = h('div', { class: 'm3-side' }), ballsEl = h('div', { class: 'm3-balls' }), tab = h('div'), q = h('div');
        const upd = () => {
          M.clear(ballsEl).append(...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => h('button', { class: 'm3-ball' + (v < 0 ? ' neg' : v ? '' : ' zero'), disabled: busy || left <= 0 || found || v in res, onclick: () => shoot(v) }, mn(v))));
          M.clear(tab).append(h('table', { class: 'm3-log' }, h('tr', null, h('th', null, 'x'), [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => h('td', null, mn(v)))), h('tr', null, h('th', null, '값'), [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => h('td', null, v in res ? h('b', null, mn(res[v])) : '')))));
        };
        const shoot = (v) => {
          if (busy) return; busy = true; cur = v; left--; M.clear(q); M.clear(mv); draw(); upd(); const E = EX[ei], ans = E.f(v); pl.pose('up').face('smile');
          tw.run(900, (k) => { M.clear(mv); const x = 119 + 291 * Math.min(1, k * 1.4), y = k < .7 ? 200 - 190 * Math.sin(Math.min(1, k / .7) * Math.PI * .62) : 22 + (k - .7) * 60; if (k < .97) mv.append(ball(x, Math.max(30, y), v)); }, () => {
            M.clear(mv); pl.pose('think').face('think'); draw('= ' + E.sub(par(v))); const set = [...new Set([E.f(-v), -ans, ans + 2, ans - 4, ans + 5])].filter((t) => t !== ans).slice(0, 2);
            M.clear(q).append(ask({ q: 'x = ' + mn(v) + '일 때 식의 값은? <span class="m3-g">' + E.sub(par(v)) + '</span>', c: [ans, ...set].map((t) => mn(t || 0)), why: [0, '곱셈과 거듭제곱을 먼저 하고, 음수의 부호를 확인해요.', '곱셈과 거듭제곱을 먼저 하고, 음수의 부호를 확인해요.'], cheer: false, good: () => { res[v] = ans; busy = false; M.clear(mv); draw('= ' + E.sub(par(v)), '= ' + E.mid(v), ans); after(ans); } }));
          });
        };
        const after = (ans) => {
          pl.pose(ans === best() ? 'cheer' : 'stand').face(ans === best() ? 'happy' : 'calm');
          if (ans === best()) { found = true; M.cheer('최고 점수!'); A.win(svg, 410, 200, { r: 170 }); if (!A.quiet()) lamps.forEach((l, i) => l.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.7)' }, { filter: 'brightness(1)' }], { duration: 360, delay: i * 110, iterations: 4 })); q.append(h('div', { class: 'm3-ex', html: '<b>최고 점수 ' + mn(ans) + '점!</b> ' + EX[ei].why }), h('div', { class: 'm3-act' }, M.btn('다음 식 ▶', () => { sel((ei + 1) % EX.length); }, 'primary'))); }
          else q.append(left > 0 ? h('div', { class: 'm3-find', html: mn(ans) + '점이에요. 더 높은 점수를 낼 공이 있어요. 남은 기회 <b>' + left + '번</b>' }) : h('div', { class: 'm3-find', html: '세 번을 다 썼어요. 표에서 점수가 어떻게 달라지는지 보고 다시 도전해요.' }, M.btn('기회 3번 더 받기', () => { left = 3; M.clear(q); upd(); }, 'sm')));
          upd();
        };
        const segBox = h('div'); const sel = (k) => { tw.stop(); ei = k; res = {}; left = 3; busy = false; found = false; M.clear(q).append(h('div', { class: 'm3-find', html: '어떤 공이 최고 점수를 낼지 먼저 예상해요. 기회는 <b>3번</b>이에요.' })); M.clear(mv); pl.pose('stand').face('smile'); draw('공을 넣어 주세요'); upd(); M.clear(segBox).append(M.seg(EX.map((x, i) => ({ label: x.e, value: i })), ei, sel)); };
        side.append(h('div', { class: 'm3-ask' }, '식을 고르고 공을 눌러 넣어요.'), segBox, ballsEl, q);
        box.append(h('div', { class: 'm3-wrap' }, h('div', { class: 'm3-side' }, h('div', { class: 'svgbox' }, svg), tab), side)); sel(0);
        return () => tw.stop();
      };
      const g2 = () => P([
        () => { const x = -R(2, 5), y = R(2, 6), a = R(2, 5); return { q: 'x = ' + mn(x) + ', y = ' + y + '일 때<br>−x + ' + a + 'y의 값은?', c: [-x + a * y, x + a * y, -x - a * y, a * y - x + 2].map((t) => mn(t)), ex: '−(' + mn(x) + ') + ' + a + ' × ' + y + ' = ' + (-x) + ' + ' + a * y + ' = ' + (-x + a * y) }; },
        () => { const x = -R(2, 5), y = R(2, 5), a = R(2, 5), v = x * x - a * y; return { q: 'x = ' + mn(x) + ', y = ' + y + '일 때<br>x<sup>2</sup> − ' + a + 'y의 값은?', c: [v, -x * x - a * y, 2 * x - a * y, x * x + a * y].map((t) => mn(t)), ex: '(' + mn(x) + ')<sup>2</sup> − ' + a + ' × ' + y + ' = ' + x * x + ' − ' + a * y + ' = ' + mn(v) }; },
        () => { const d = P([2, 3, 4]), k = R(2, 4) * d, b = R(1, 9), v = b - k / d; return { q: 'x = ' + fr(1, d) + '일 때<br>' + b + ' − ' + k + 'x의 값은?', c: [v, b - k, b + k / d, v - 2].map((t) => mn(t)), ex: b + ' − ' + k + ' × ' + fr(1, d) + ' = ' + b + ' − ' + k / d + ' = ' + mn(v) }; },
        () => { const a = -R(2, 5), b = R(2, 6), v = a * b - 3 * b; return { q: 'a = ' + mn(a) + ', b = ' + b + '일 때<br>ab − 3b의 값은?', c: [v, -a * b - 3 * b, a * b + 3 * b, a + b - 3 * b].map((t) => mn(t)), ex: '(' + mn(a) + ') × ' + b + ' − 3 × ' + b + ' = ' + mn(a * b) + ' − ' + 3 * b + ' = ' + mn(v) }; },
        () => { const p = R(2, 6), n = R(3, 8), t = R(10, 20); return { q: '<small>물이 ' + (t * 10) + ' L 든 수조에서 1분에 ' + p + ' L씩 물을 빼요. x분 뒤 남은 물의 양은 (' + t * 10 + ' − ' + p + 'x) L예요.</small>x = ' + n + '일 때 남은 물은?', c: [t * 10 - p * n, (t * 10 - p) * n, t * 10 + p * n, t * 10 - p - n].map((k) => k + ' L'), ex: t * 10 + ' − ' + p + ' × ' + n + ' = ' + (t * 10 - p * n) }; }])();
      return modes(el, [{ label: '최고 점수 찾기', mount: m1 }, { label: '연습 문제', mount: (b) => drill(b, g2, '문자에 수를 대입해 식의 값을 구해요.') }]);
    },
  });

  /* ================= 4. 매트 깔기 ================= */
  M.reg('g1u3a4', {
    unit: U, sec: 1, order: 1, page: 82, kind: 'op', title: '체육관 매트 깔기: 줄마다 똑같이!',
    scene: { icon: '▤', tag: '체육 대회 준비', html: '창고에는 폭이 1 m인 매트가 두 종류 있어요. 긴 매트의 길이는 <b>x m</b>, 짧은 매트의 길이는 <b>1 m</b>예요. 한 줄에 긴 것과 짧은 것을 섞어 깔고, 똑같은 줄을 여러 번 깔아요.', q: '3줄을 깔면 긴 매트만 3배가 될까? 짧은 매트는 어떻게 될까?' },
    concept: '<p>(일차식) × (수)는 <b>분배법칙</b>을 이용해 일차식의 모든 항에 수를 곱해요.</p><p class="eq">3(2x + 4) = 3 × 2x + 3 × 4 = 6x + 12</p><p>(일차식) ÷ (수)는 <b>나눗셈을 곱셈으로 고쳐서</b> 계산해요.</p><p class="eq">(6x + 9) ÷ 3 = (6x + 9) × ' + fr(1, 3) + ' = 2x + 3</p><p>음수를 곱하거나 음수로 나누면 모든 항의 부호가 바뀌어요.</p><p class="eq">−2(3x − 5) = −6x + 10</p>',
    notes: { ask: ['x의 값을 바꾸어도 두 식의 값이 늘 같은 까닭은 무엇인가요?', '한 줄을 더 깔면 긴 매트와 짧은 매트는 각각 몇 장씩 늘어나나요?', '나누는 수가 분수이면 무엇을 곱해야 할까요?'], err: ['3(2x + 4)를 6x + 4로 계산함', '(9x − 6) ÷ (−3)을 −3x − 2로 계산함'], min: 13 },
    mount(el) {
      const CX = '#3f78d0', C1 = '#e58a35', U1 = 46;
      const m1 = (box) => {
        const tw = tween(); let a = 2, b = 3, k = 3, x = 2.2, gap = 0, ok = false, miss = false;
        const svg = M.svg(820, 330), g = s('g'); svg.append(desk(820, 330), g); const eq = h('div', { class: 'm3-eq' }), read = h('div', { class: 'm3-read' }), qb = h('div');
        const draw = () => {
          M.clear(g); const wx = x * U1, W = a * wx + b * U1 + gap, x0 = 410 - W / 2 + 14, y0 = 62 + (4 - k) * 22, H = k * U1;
          for (let r = 0; r < k; r++) { for (let i = 0; i < a; i++) g.append(slab(x0 + i * wx + 1, y0 + r * U1 + 1, wx - 3, U1 - 6, CX, 'x', { sz: 21, cloth: 1 })); for (let i = 0; i < b; i++) { const X = x0 + a * wx + gap + i * U1; g.append(slab(X + 1, y0 + r * U1 + 1, U1 - 3, U1 - 6, C1, '1', { sz: 21, cloth: 1 })); if (miss && r > 0) g.append(s('rect', { x: X + 2, y: y0 + r * U1 + 2, width: U1 - 5, height: U1 - 7, rx: 5, fill: 'none', stroke: '#c22a12', 'stroke-width': 4, 'stroke-dasharray': '7 5' })); } }
          g.append(tx(x0 - 16, y0 + H / 2 + 8, k + '줄', { a: 'end', sz: 24, ol: 1 }), s('path', { d: 'M' + (x0 - 4) + ',' + y0 + ' h-7 v' + (H - 4) + ' h7', fill: 'none', stroke: INK, 'stroke-width': 2.5 }),
            tx(x0 + a * wx / 2, y0 - 16, '긴 매트 ' + a + '장', { sz: 20, ol: 1, c: '#1f478f' }), tx(x0 + a * wx + gap + Math.max(b * U1 / 2, 44), y0 - 16, '짧은 매트 ' + b + '장', { sz: 20, ol: 1, c: '#8f4a0c' }));
          if (ok) g.append(tx(x0 + a * wx / 2, y0 + H + 32, '넓이 ' + term(k * a, 'x'), { sz: 25, ol: 1, c: '#1f478f' }), tx(x0 + a * wx + gap + b * U1 / 2, y0 + H + 32, '넓이 ' + k * b, { sz: 25, ol: 1, c: '#8f4a0c' }));
        };
        const upd = () => {
          eq.innerHTML = k + '(' + lin(a, b) + ')' + (ok ? ' = <span class="m3-b">' + term(k * a, 'x') + '</span> + <span class="m3-a">' + k * b + '</span>' : ' = ?') + '<small>' + (ok ? '= ' + k + ' × ' + term(a, 'x') + ' + ' + k + ' × ' + b : '한 줄의 넓이 (' + lin(a, b) + ') m<sup>2</sup>가 ' + k + '줄') + '</small>';
          const one = a * x + b, tot = k * one;
          M.clear(read).append(readRow('x = ' + M.num(x, 1) + '일 때 ' + k + '(' + lin(a, b) + ')', M.num(tot, 1)), ok ? readRow('x = ' + M.num(x, 1) + '일 때 ' + lin(k * a, k * b), M.num(tot, 1)) : null);
        };
        const reset = () => {
          tw.stop(); ok = false; miss = false; gap = 0; draw(); upd();
          M.clear(qb).append(ask({ q: k + '줄을 깔았을 때 매트 전체의 넓이는?', c: [...new Set([lin(k * a, k * b), lin(k * a, b), lin(a, k * b), term(k * (a + b), 'x')])], why: [0, '빨간 점선의 매트를 빠뜨렸어요. 짧은 매트도 줄마다 있어요.', '긴 매트도 줄마다 있어요. 모든 항에 곱해요.', '긴 매트와 짧은 매트는 넓이가 달라서 한 항으로 합칠 수 없어요.'], ex: '분배법칙: <b>모든 항</b>에 ' + jo(k, '을', '를') + ' 곱해요. x를 바꾸어도 두 식의 값은 언제나 같아요.', cheer: '모든 항에 곱했어요!',
            bad: (i) => { miss = i === 1; draw(); }, good: () => { ok = true; miss = false; upd(); tw.run(700, (t) => { gap = 54 * t; draw(); }, () => { A.burst(svg, 260, 160, { kind: 'star', n: 7, spread: 80 }); A.burst(svg, 560, 160, { kind: 'star', n: 7, spread: 80 }); }); } }));
        };
        const sl = M.slider({ label: '긴 매트의 길이 x', min: 1.4, max: 2.8, step: .2, value: x, fmt: (v) => M.num(v, 1) + ' m', onInput: (v) => { x = v; draw(); upd(); } });
        box.append(h('div', { class: 'm3-wrap' }, h('div', { class: 'm3-side' }, h('div', { class: 'svgbox' }, svg), eq, read), h('div', { class: 'm3-side' }, sl.el, M.stepperNum({ label: '줄 수', min: 2, max: 4, value: k, onChange: (v) => { k = v; reset(); } }).el, M.stepperNum({ label: '한 줄의 긴 매트', min: 1, max: 3, value: a, onChange: (v) => { a = v; reset(); } }).el, M.stepperNum({ label: '한 줄의 짧은 매트', min: 1, max: 4, value: b, onChange: (v) => { b = v; reset(); } }).el, qb)));
        reset(); return () => tw.stop();
      };
      const m2 = (box) => {
        const T = timers(); let k, a, b, items = [], kids = [];
        const svg = M.svg(820, 400), g = s('g'); svg.append(desk(820, 400), g); const eq = h('div', { class: 'm3-eq' }), qb = h('div');
        const xy = (it, dealt) => { if (!dealt) return it.v ? [410 - k * a * 31 + it.i * 62, 48] : [410 - k * b * 19 + it.i * 38, 102]; const w = 790 / k, t = it.i % k, j = Math.floor(it.i / k), n = it.v ? a : b, st = it.v ? 60 : 38; return [15 + w * t + w / 2 - n * st / 2 + j * st, it.v ? 245 : 305]; };
        const place = (it, dealt) => { const [X, Y] = xy(it, dealt); it.el.style.transform = 'translate(' + X + 'px,' + Y + 'px)'; it.d = dealt; };
        const gen = () => {
          T.stop(); k = R(2, 4); a = R(1, 3); b = R(1, 4); if (a === b) b = a % 4 + 1; items = []; M.clear(g); kids = []; g.append(tx(410, 32, '창고에서 꺼낸 매트', { sz: 20, ol: 1 }));
          for (let t = 0; t < k; t++) { const w = 790 / k; g.append(s('rect', { x: 21 + w * t, y: 186, width: w - 12, height: 186, rx: 16, fill: A.mat.paper('#eaf6fe'), filter: 'url(#jm-sh)' }), tx(15 + w * t + w / 2 + 24, 218, (t + 1) + '팀', { sz: 21 })); const kd = A.PEOPLE[['jiu', 'minjun', 'seoa', 'doyun'][t]]({ h: 76 }); kids.push(kd); g.append(s('g', { transform: 'translate(' + (15 + w * t + w / 2 - 28) + ',236)' }, kd)); }
          for (let i = 0; i < k * a; i++) items.push({ v: 1, i }); for (let i = 0; i < k * b; i++) items.push({ v: 0, i });
          items.forEach((it) => { it.el = s('g', { class: 'm3-tok' }, it.v ? slab(0, 0, 57, 36, CX, 'x', { cloth: 1 }) : slab(0, 0, 34, 36, C1, '1', { cloth: 1 })); g.append(it.el); place(it, false); });
          eq.innerHTML = '(' + lin(k * a, k * b) + ') ÷ ' + k + ' = ?';
          M.clear(qb).append(ask({ q: k + '팀이 똑같이 나누면 한 팀이 받는 매트의 넓이는?', c: [...new Set([lin(a, b), lin(a, k * b), lin(k * a, b), lin(a + 1, b + 1)])], why: [0, '짧은 매트도 똑같이 나눠야 해요.', '긴 매트도 똑같이 나눠야 해요.', '매트를 나눠 주고 한 팀의 매트를 세어 봐요.'], ex: '(' + lin(k * a, k * b) + ') × ' + fr(1, k) + ' = ' + lin(a, b) + '<br>나누는 것은 역수를 곱하는 것과 같아서, 이때도 분배법칙을 써요.', cheer: '공평하게 나눴어요!', good: () => { eq.innerHTML = '(' + lin(k * a, k * b) + ') ÷ ' + k + ' = ' + lin(a, b); deal(); } }));
        };
        const deal = () => { T.stop(); items.forEach((it, n) => T.at(n * 110, () => place(it, true))); T.at(items.length * 110 + 550, () => kids.forEach((q, i) => { q.pose('cheer').face('happy'); A.drop(q, { h: 10, ms: 420, delay: i * 70 }); })); };
        box.append(h('div', { class: 'm3-wrap' }, h('div', { class: 'm3-side' }, h('div', { class: 'svgbox' }, svg), eq), h('div', { class: 'm3-side' }, h('div', { class: 'm3-ask' }, '한 팀이 받을 매트를 먼저 예상해 봐요.'), h('div', { class: 'm3-act' }, M.btn('한 장씩 나눠 주기', deal, 'primary'), M.btn('다시 모으기', () => { T.stop(); items.forEach((it) => place(it, false)); kids.forEach((q) => q.pose('stand').face('smile')); }), M.btn('새 매트', gen, 'ghost')), qb)));
        gen(); return () => T.stop();
      };
      const g3 = () => P([
        () => { const k = -R(2, 5), a = R(2, 6), b = nz(-7, 7); return { q: mn(k) + '(' + lin(a, b) + ')', c: [lin(k * a, k * b), lin(k * a, b), lin(k * a, -k * b), lin(-k * a, k * b)], ex: '(' + mn(k) + ') × ' + a + 'x + (' + mn(k) + ') × ' + par(b) + ' = ' + lin(k * a, k * b) }; },
        () => { const k = -R(2, 5), a = R(2, 6), b = nz(-6, 6); return { q: '(' + lin(-k * a, k * b) + ') ÷ (' + mn(k) + ')', c: [lin(-a, b), lin(-a, k * b), lin(-a, -b), lin(a, -b)], ex: '모든 항에 −' + fr(1, -k) + '을 곱해요. 답은 ' + lin(-a, b) }; },
        () => { const [p, q] = P([[2, 3], [3, 4], [3, 2], [2, 5]]), a = R(1, 4), b = nz(-4, 4); return { q: '(' + lin(q * a, q * b) + ') × ' + fr(p, q), c: [lin(p * a, p * b), lin(p * a, q * b), lin(p * a, -p * b), lin(p * a * 2, p * b)], ex: q * a + 'x × ' + fr(p, q) + ' = ' + p * a + 'x, ' + par(q * b) + ' × ' + fr(p, q) + ' = ' + mn(p * b) }; },
        () => { const [p, q] = P([[2, 3], [3, 4], [3, 2], [2, 5]]), a = R(1, 4), b = nz(-4, 4); return { q: '(' + lin(p * a, p * b) + ') ÷ ' + fr(p, q), c: [lin(q * a, q * b), lin(q * a, p * b), lin(q * a, -q * b), lin(q * a + 1, q * b)], ex: '역수 ' + fr(q, p) + (q === 3 ? '을' : '를') + ' 곱해요. 답은 ' + lin(q * a, q * b) }; },
        () => { const a = R(2, 9), k = -R(2, 6); return { q: a + 'x × (' + mn(k) + ')', c: [term(a * k, 'x'), term(-a * k, 'x'), lin(a, k), term(a + k || 1, 'x')], ex: '수끼리 곱하여 문자 앞에 써요. ' + a + ' × (' + mn(k) + ') = ' + mn(a * k) }; }])();
      return modes(el, [{ label: '줄 수만큼 곱하기', mount: m1 }, { label: '팀마다 나누기', mount: m2 }, { label: '연습 문제', mount: (b) => drill(b, g3, '모든 항에 똑같이 곱하고 나눠요.') }]);
    },
  });

  /* ================= 5. 양면 카드 장부 ================= */
  const KC = { 'x': '#3f78d0', 'a': '#3f78d0', 'b': '#7446c9', 'x²': '#12896a', '': '#e58a35' };
  const vs = (v) => v.replace('²', '^{2}'), vh = (v) => v.replace('²', '<sup>2</sup>');
  const kname = (v) => (v ? vh(v) + '항' : '상수항');
  M.reg('g1u3a5', {
    unit: U, sec: 2, order: 1, page: 85, kind: 'op', title: '뒤섞인 장터 장부: 같은 것끼리만 합쳐요',
    scene: { icon: '±', tag: '장터 정산 시간', html: '쿠키 한 상자의 값은 아직 정하지 않아서 <b>x원</b>이라고 적었어요. 판 것은 +, 산 것은 −로 적은 카드가 뒤죽박죽 섞여 있어요. 두 사람이 쓴 장부를 합치기도 하고 빼기도 해야 해요.', q: '3x와 5를 합쳐서 8x라고 적어도 될까? 괄호 앞에 −가 있으면 카드를 몇 장 뒤집어야 할까?' },
    concept: '<p>문자와 차수가 각각 같은 항을 <b>동류항</b>이라고 해요. 상수항은 모두 동류항이에요. x와 x<sup>2</sup>은 차수가 달라서 동류항이 아니에요.</p><p class="eq">5x + 2x = (5 + 2)x = 7x</p><p><b>일차식의 덧셈과 뺄셈</b>은 먼저 괄호를 풀고, 동류항끼리 모아서 계산해요. 괄호 앞이 −이면 괄호 안의 모든 항의 부호를 바꿔요.</p><p class="eq">(2x + 7) − (5x − 3) = 2x + 7 − 5x + 3 = −3x + 10</p>',
    notes: { ask: ['3x와 5는 왜 한 항으로 합칠 수 없을까요? x에 수를 넣어 확인해 볼까요?', '괄호 전체를 뺄 때 카드를 모두 뒤집어야 하는 까닭은 무엇인가요?', 'x와 x²은 이름이 비슷한데 왜 다른 칸에 넣나요?'], err: ['3x + 5 = 8x로 계산함', '(2x + 7) − (5x − 3)에서 뒤의 항 부호를 바꾸지 않아 −3x + 4로 답함'], min: 13 },
    mount(el) {
      const m1 = (box) => {
        const T = timers(); let kinds, cards, sel = -1, phase = 0, fade = false;
        const svg = M.svg(820, 420), g = s('g'); svg.append(desk(820, 420, '#d9ae78'), g); let fresh = false; const eq = h('div', { class: 'm3-eq' }), act = h('div', { class: 'm3-side' });
        const TW = () => 790 / kinds.length, sum = (v) => cards.filter((c) => c.v === v).reduce((t, c) => t + c.c, 0);
        const gen = () => {
          T.stop(); kinds = P([['x', ''], ['a', 'b', ''], ['x²', 'x', '']]); cards = [];
          kinds.forEach((v) => { const m = v === 'x²' ? 3 : kinds.length === 3 ? 4 : 6; let a, b; do { a = nz(-m, m); b = nz(-m, m); } while (a + b === 0 || (a * b > 0 && Math.abs(a + b) > (kinds.length === 3 ? (v === 'x²' ? 4 : 6) : 9)) || (a * b > 0 && Math.random() < .7)); cards.push({ v, c: a, in: false }, { v, c: b, in: false }); });
          cards = M.shuffle(cards); phase = 0; fade = false; sel = -1; draw(); upd();
        };
        const put = (i, v) => { if (i < 0 || cards[i].in) return; if (cards[i].v === v) { cards[i].in = true; sel = -1; if (cards.every((c) => c.in)) phase = 1; note = ''; } else { note = term(cards[i].c, vh(cards[i].v)) + ' 카드는 ' + kname(v) + ' 칸에 넣을 수 없어요. 문자와 차수가 모두 같아야 해요.'; M.cheer('다른 종류예요', 'bad'); } draw(); upd(); };
        let note = '';
        let gone = [];
        const tile = (x, y, v, pos, dead) => { const w = v === 'x²' ? 46 : v ? 23 : 25, ht = v === 'x²' ? 46 : v ? 54 : 25, G = s('g', { class: 'm3-tok', style: dead && fade && !fresh ? 'opacity:.12' : '' }); if (dead && fade) gone.push([G, pos]); G.append(slab(x, y, w, ht, pos ? KC[v] : '#c23b28', pos ? '+' : '−', { sz: 21, d: 4 })); return G; };
        const draw = () => {
          M.clear(g); gone = []; const w = TW();
          kinds.forEach((v, i) => {
            const x = 15 + i * w; g.append(s('rect', { x: x + 4, y: 162, width: w - 8, height: 242, rx: 18, fill: A.mat.wood('#a8713d'), filter: 'url(#jm-sh)' }), s('rect', { x: x + 4.8, y: 162.8, width: w - 9.6, height: 240.4, rx: 17, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: .35 }), s('rect', { x: x + 13, y: 171, width: w - 26, height: 224, rx: 11, fill: '#7b5029' }), s('rect', { x: x + 16, y: 175, width: w - 30, height: 219, rx: 9, fill: A.mat.paper('#eef7fd') }), tx(x + w / 2, 196, v ? vs(v) + '항 칸' : '상수항 칸', { sz: 21, c: M.mixColor(KC[v], '#000000', .35) }));
            const inn = cards.filter((c) => c.in && c.v === v), p = inn.filter((c) => c.c > 0).reduce((t, c) => t + c.c, 0), n = -inn.filter((c) => c.c < 0).reduce((t, c) => t + c.c, 0), st = v === 'x²' ? 51 : v ? 28 : 30, m = Math.min(p, n), hh = v === 'x²' ? 46 : v ? 54 : 25;
            const row = (cnt, y, pos) => { for (let j = 0; j < cnt; j++) g.append(tile(x + w / 2 - cnt * st / 2 + j * st, y, v, pos, j >= cnt - m)); };
            row(p, 216, true); row(n, 216 + hh + 18, false);
            if (phase >= 2) g.append(tx(x + w / 2, 384, sum(v) ? sup2svg(term(sum(v), vs(v))) : '0', { sz: 28, c: '#0f6b46' }));
          });
          cards.forEach((c, i) => {
            if (c.in) return; const cw = Math.min(116, 780 / cards.length - 14), x0 = 410 - cards.length * (cw + 14) / 2 + 7 + i * (cw + 14), G = s('g', { transform: 'translate(' + x0 + ',52)' });
            G.append(slab(0, 0, cw, 66, c.c > 0 ? KC[c.v] : '#c23b28', sterm(c.c, vs(c.v)), { sz: 28, r: 12, d: 7 })); if (sel === i) G.append(s('rect', { x: -5, y: -5, width: cw + 10, height: 82, rx: 15, fill: 'none', stroke: '#e0a11b', 'stroke-width': 5 })); g.append(G);
            let moved = null; M.drag(svg, G, (p) => { moved = p; G.setAttribute('transform', 'translate(' + (p.x - cw / 2) + ',' + (p.y - 33) + ')'); }, () => { if (moved && moved.y > 160) { const k = Math.floor((moved.x - 15) / w); if (kinds[k] != null) return put(i, kinds[k]); } sel = i; note = ''; draw(); upd(); });
          });
          g.append(tx(410, 32, cards.every((c) => c.in) ? '동류항끼리 모두 모았어요' : '카드를 끌어서 알맞은 칸에 넣어요', { sz: 20, ol: 1 }));
        };
        /* +와 −가 한 장씩 만나 사라진다 */
        const vanish = () => { gone.forEach(([G, pos], i) => { G.style.opacity = .12; if (!A.quiet()) G.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 ' + (pos ? 26 : -26) + 'px', opacity: 1, offset: .55, easing: 'ease-in' }, { translate: '0 ' + (pos ? 26 : -26) + 'px', opacity: 0, offset: .75 }, { translate: '0 0', opacity: .12 }], { duration: 900, delay: i % 8 * 40 }); }); kinds.forEach((v, i) => T.at(900, () => A.burst(svg, 15 + (i + .5) * TW(), 372, { kind: 'star', n: 8, spread: 70 }))); };
        const ansOf = (f) => M.poly(kinds.map((v) => [f(v), vh(v)]));
        const upd = () => {
          eq.innerHTML = M.poly(cards.map((c) => [c.c, vh(c.v)])) + (phase >= 2 ? '<br>= <span class="m3-g">' + ansOf(sum) + '</span>' : '');
          M.clear(act); if (note) act.append(h('div', { class: 'm3-hint', html: note }));
          if (phase === 0) act.append(h('div', { class: 'm3-ask' }, '카드를 끌거나, 카드를 누른 뒤 아래 단추로 보내요.'), h('div', { class: 'm3-act' }, kinds.map((v) => M.btn(kname(v) + ' 칸으로', () => { if (sel < 0) { note = '먼저 보낼 카드를 눌러 골라요.'; upd(); } else put(sel, v); }))));
          if (phase === 1) {
            const first = kinds[0], bads = [ansOf((v) => -sum(v)), ansOf((v) => (v === first ? cards.filter((c) => c.v === v).reduce((t, c) => t + Math.abs(c.c), 0) : sum(v))), term(kinds.reduce((t, v) => t + sum(v), 0) || 1, vh(first))];
            const W = ['부호를 확인해요. +와 − 중 어느 쪽 타일이 더 많은가요?', '타일을 한 장씩 짝지어 보고 남은 것을 세어 봐요.', '종류가 다른 항은 한 항으로 합칠 수 없어요.'], bp = bads.map((t, k) => [t, W[k]]).filter((t, k) => t[0] !== ansOf(sum) && bads.indexOf(t[0]) === k);
            act.append(ask({ q: '+ 한 장과 − 한 장은 만나면 0이 돼요. 정리한 식은?', c: [ansOf(sum), ...bp.map((t) => t[0])], ex: '계수끼리 더하고 문자는 그대로 써요. 종류가 다른 항은 합치지 않아요.', why: [0, ...bp.map((t) => t[1])], cheer: '동류항끼리 정리했어요!', good: () => { phase = 2; fade = true; fresh = true; draw(); fresh = false; vanish(); eq.innerHTML = M.poly(cards.map((c) => [c.c, vh(c.v)])) + '<br>= <span class="m3-g">' + ansOf(sum) + '</span>'; act.append(h('div', { class: 'm3-act' }, M.btn('새 장부 ▶', gen, 'primary'))); } }));
          }
          if (phase === 0) act.append(h('div', { class: 'm3-act' }, M.btn('다른 장부', gen, 'ghost')));
        };
        box.append(h('div', { class: 'm3-wrap' }, h('div', { class: 'm3-side' }, h('div', { class: 'svgbox' }, svg)), h('div', { class: 'm3-side' }, eq, act))); gen(); return () => T.stop();
      };
      const m2 = (box) => {
        let a, b, c, d, fl, phase, note; const root = h('div', { class: 'm3-side', style: { maxWidth: '1040px', margin: '0 auto' } }); box.append(root);
        const gen = () => { do { a = nz(-6, 7); b = nz(-9, 9); c = nz(-6, 7); d = nz(-9, 9); } while (a === c || b === d || a + c === 0 || b + d === 0); fl = [0, 0]; phase = 0; note = ''; draw(-1); };
        const T = (cf, v, o = {}) => h(o.tap ? 'button' : 'span', { class: 'm3-tile ' + (cf < 0 ? 'r' : v ? '' : 'n') + (o.turn ? ' turn' : ''), onclick: o.tap }, sterm(cf, v));
        const check = () => {
          if (fl[0] && fl[1]) { phase = 1; note = ''; M.cheer('괄호를 바르게 풀었어요!', 'info'); }
          else { note = fl[0] || fl[1] ? '한 장만 뒤집으면 괄호 안의 일부만 뺀 것이 돼요. 괄호 전체를 빼야 하니 <b>모두</b> 뒤집어요.' : '괄호 앞이 −예요. 빼는 것은 부호를 바꾸어 더하는 것과 같아요.'; M.cheer('다시 살펴봐요', 'bad'); }
          draw(-1);
        };
        const draw = (turn) => {
          const cc = fl[0] ? -c : c, dd = fl[1] ? -d : d;
          M.clear(root).append(h('div', { class: 'm3-eq m3-big', html: '(' + lin(a, b) + ') − (' + lin(c, d) + ')' }),
            h('div', { class: 'm3-line' + (phase ? ' hit' : '') }, h('div', { class: 'm3-half' }, T(a, 'x'), T(b, '')), phase ? null : h('span', null, '−'), h('div', { class: 'm3-half' }, T(cc, 'x', { tap: () => { if (!phase) { fl[0] ^= 1; note = ''; draw(0); } }, turn: turn === 0 }), T(dd, '', { tap: () => { if (!phase) { fl[1] ^= 1; note = ''; draw(1); } }, turn: turn === 1 }))),
            note ? h('div', { class: 'm3-hint', html: note }) : null);
          if (!phase) root.append(h('div', { class: 'm3-ask', style: { textAlign: 'center' } }, '−( )를 없애려면 오른쪽 카드 가운데 어떤 것을 뒤집어야 할까요? 눌러서 뒤집어요.'), h('div', { class: 'm3-act', style: { justifyContent: 'center' } }, M.btn('괄호 없애기', check, 'primary'), M.btn('다른 문제', gen, 'ghost')));
          else root.append(h('div', { class: 'm3-eq', html: '= ' + M.poly([[a, 'x'], [b, ''], [-c, 'x'], [-d, '']]) + '<br>= ' + M.poly([[a, 'x'], [-c, 'x'], [b, ''], [-d, '']]) }), ask({ q: '동류항끼리 계산하면?', c: [...new Set([lin(a - c, b - d), lin(a - c, b + d), lin(a + c, b - d), lin(-(a - c), b - d)])], ex: (() => 'x의 계수: ' + mn(a) + ' − ' + par(c) + ' = ' + mn(a - c) + ', 상수항: ' + mn(b) + ' − ' + par(d) + ' = ' + mn(b - d))(), cheer: '일차식의 뺄셈 성공!', good: () => root.append(h('div', { class: 'm3-act', style: { justifyContent: 'center' } }, M.btn('다음 문제 ▶', gen, 'primary'))) }));
        };
        gen();
      };
      const g3 = () => P([
        () => { const a = nz(-5, 5), b = nz(-8, 8), k = R(2, 5), c = R(1, 4), d = nz(-5, 5), A = a + k * c, B = b + k * d; return { q: '(' + lin(a, b) + ') + ' + k + '(' + lin(c, d) + ')', c: [lin(A, B), lin(A, b + d), lin(a + c, B), lin(A, b - k * d)], ex: lin(a, b) + (k * c > 0 ? ' + ' : ' − ') + lin(k * c, k * d) + ' = ' + lin(A, B) }; },
        () => { const p = R(2, 5), a = R(1, 4), b = nz(-5, 5), q = R(2, 4), c = R(1, 4), d = nz(-5, 5), A = p * a - q * c, B = p * b - q * d; return { q: p + '(' + lin(a, b) + ') − ' + q + '(' + lin(c, d) + ')', c: [lin(A, B), lin(A, p * b + q * d), lin(A, p * b - d), lin(p * a + q * c, B)], ex: M.poly([[p * a, 'x'], [p * b, ''], [-q * c, 'x'], [-q * d, '']]) + ' = ' + lin(A, B) }; },
        () => { const a = R(2, 8), b = R(1, 9), c = R(2, 8), d = R(1, 9); return { q: M.poly([[a, 'y'], [-b, ''], [-c, 'y'], [d, '']]), c: [lin(a - c, d - b, 'y'), lin(a + c, d - b, 'y'), lin(a - c, -b - d, 'y'), term(a - c + d - b || 1, 'y')], ex: '동류항끼리 모으면 (' + a + ' − ' + c + ')y + (−' + b + ' + ' + d + ') = ' + lin(a - c, d - b, 'y') }; },
        () => { const a = R(1, 4), b = nz(-5, 5), c = R(1, 4), d = nz(-5, 5), A = 3 * a - 2 * c, B = 3 * b - 2 * d; return { q: fr(lin(a, b), 2) + ' − ' + fr(lin(c, d), 3), c: [fr(lin(A, B), 6), fr(lin(A, 3 * b + 2 * d), 6), fr(lin(a - c, b - d), 6), fr(lin(3 * a + 2 * c, B), 6)], ex: '통분하면 ' + fr('3(' + lin(a, b) + ') − 2(' + lin(c, d) + ')', 6) + ' = ' + fr(lin(A, B), 6), ok: A !== 0 && B !== 0 && M.gcd(M.gcd(A, B), 6) === 1 }; }])();
      const g3ok = () => { let q; do q = g3(); while (q.ok === false || q.c.some((t) => t === '0')); return q; };
      return modes(el, [{ label: '동류항 모으기', mount: m1 }, { label: '괄호 빼기: 카드 뒤집기', mount: m2 }, { label: '연습 문제', mount: (b) => drill(b, g3ok, '괄호를 먼저 풀고 동류항끼리 모아요.') }]);
    },
  });

  /* ================= 6. 모빌 ================= */
  const mobile = () => {
    const svg = M.svg(820, 400), bg = s('g'), g = s('g'), sh = s('g'), T = timers(); let th = 0, last = 0, off = () => {}, parts = [], sL = [];
    bg.append(floor(820, 400, 352, { window: false }), s('rect', { x: 0, y: 0, width: 820, height: 9, fill: M.d3.face('#c9dbe8') }), s('path', { d: 'M372,0 h76 v8 a38,16 0 0 1 -76,0 Z', fill: A.mat.wood('#a8713d'), filter: 'url(#jm-sh)' }), rod(410, 18, 410, 56, 5, '#8ba1b4'));
    svg.append(bg, sh, g);
    const beam = s('g'), hub = s('g'), pill = s('g'); g.append(beam, hub, pill);
    beam.append(s('rect', { x: 188, y: 55, width: 444, height: 14, rx: 7, fill: A.mat.wood('#c98d4a'), filter: 'url(#jm-sh)' }), s('rect', { x: 192, y: 56.5, width: 436, height: 3, rx: 1.5, fill: '#fff', opacity: .45 }), ...[195, 625].map((x) => s('circle', { cx: x, cy: 62, r: 6, fill: M.d3.ball('#e8b23c'), 'data-d3': 1 })));
    hub.append(s('circle', { cx: 410, cy: 62, r: 14, fill: M.d3.ball('#e8b23c'), 'data-d3': 1, filter: 'url(#jm-sh)' }), s('circle', { cx: 410, cy: 62, r: 4.5, fill: '#8a6120', 'data-d3': 1 }));
    const pR = s('rect', { x: 345, y: 92, width: 130, height: 38, rx: 19, filter: 'url(#jm-sh)' }), pT = tx(410, 118, '', { sz: 20, c: '#fff' }); pill.append(pR, pT);
    const pans = [s('g'), s('g')]; g.append(...pans); sL = [355, 465].map(() => { const e = s('g'); e.append(M.d3.shadow(0, 0, 112, 9, .24)); sh.append(e); return e; });
    /* 그릇 위의 주머니(x)와 구슬(1). 그릇의 윗면이 y */
    const load = (cx, y, it) => {
      const G = s('g'), rows = []; for (let i = 0; i < it.x; i += 5) rows.push(['x', Math.min(5, it.x - i)]); for (let i = 0; i < it.n; i += 8) rows.push(['1', Math.min(8, it.n - i)]);
      let yy = y - 2; rows.forEach(([t, n]) => { const st = t === 'x' ? 48 : 30, ht = t === 'x' ? 52 : 30; for (let i = 0; i < n; i++) { const X = cx - n * st / 2 + st / 2 + i * st;
        if (t === 'x') G.append(s('ellipse', { cx: X + 4, cy: yy + 1, rx: 22, ry: 4, fill: '#0d1e35', opacity: .22 }), s('path', { d: 'M' + (X - 13) + ',' + (yy - 50) + ' Q' + X + ',' + (yy - 45) + ' ' + (X + 13) + ',' + (yy - 50) + ' L' + (X + 9) + ',' + (yy - 38) + ' H' + (X - 9) + ' Z', fill: M.d3.face('#9d74de') }), s('path', { d: 'M' + (X - 11) + ',' + (yy - 40) + ' C' + (X - 32) + ',' + (yy - 22) + ' ' + (X - 24) + ',' + yy + ' ' + (X - 14) + ',' + yy + ' H' + (X + 14) + ' C' + (X + 24) + ',' + yy + ' ' + (X + 32) + ',' + (yy - 22) + ' ' + (X + 11) + ',' + (yy - 40) + ' Z', fill: M.d3.ball('#8a5bd0') }), s('path', { d: 'M' + (X - 6) + ',' + (yy - 37) + ' q-5,7 -8,14 M' + (X + 6) + ',' + (yy - 37) + ' q3,6 5,10', fill: 'none', stroke: '#5a34a0', 'stroke-width': 1.6, opacity: .5, 'stroke-linecap': 'round' }), rod(X - 9, yy - 39, X + 9, yy - 39, 3.4, '#e8b23c'), tx(X, yy - 11, 'x', { sz: 23, c: '#fff' }));
        else G.append(s('circle', { cx: X, cy: yy - 14, r: 14, fill: M.d3.ball('#f09a45'), 'data-d3': 1 }), tx(X, yy - 8, '1', { sz: 17 })); } yy -= ht; });
      return G;
    };
    let L, Rr;
    /* 움직일 때는 자리만 바꾼다 */
    const paint = () => {
      const a = th * Math.PI / 180, dx = 215 * Math.cos(a), dy = 215 * Math.sin(a), y0 = 62, sway = Math.max(-5, Math.min(5, (last - th) * 1.6)); last = th; beam.setAttribute('transform', 'rotate(' + th + ' 410 62)');
      [[410 - dx, y0 - dy], [410 + dx, y0 + dy]].forEach(([X, Y], i) => { pans[i].setAttribute('transform', 'translate(' + X + ',' + Y + ') rotate(' + sway + ')'); sL[i].setAttribute('transform', 'translate(' + (X + 8) + ',376)'); });
      const f = Math.abs(th) < .4; pR.setAttribute('fill', f ? '#15804f' : '#b63a22'); pT.textContent = f ? '수평' : '기울어짐';
    };
    const fill = (p, it, t) => {
      M.clear(p).append(s('path', { d: 'M0,0 L-118,200 M0,0 L118,200', stroke: '#8ba1b4', 'stroke-width': 3, fill: 'none' }), s('path', { d: 'M-1,0 L-119,200', stroke: '#fff', 'stroke-width': 1, opacity: .7 }), s('path', { d: 'M-128,204 a128,13 0 0 0 256,0 v5 a128,16 0 0 1 -256,0 Z', fill: M.d3.cyl('#a8713d') }), s('ellipse', { cx: 0, cy: 202, rx: 128, ry: 13, fill: A.mat.wood('#e0b06c') }), s('path', { d: 'M-126,200 A128,13 0 0 1 60,190.5', stroke: '#fff', 'stroke-width': 2, fill: 'none', opacity: .7 }), load(0, 203, it), tx(0, 246, sup2svg(t), { sz: 27, ol: 6 }));
    };
    return { svg, set(l, r, tl_, tr_, xv, quick) { L = l; Rr = r; T.stop(); off(); fill(pans[0], l, tl_); fill(pans[1], r, tr_); const d = (r.x * xv + r.n) - (l.x * xv + l.n), to = d === 0 ? 0 : Math.sign(d) * Math.min(9, 3 + Math.abs(d) * 1.1), from = th; if (quick) { th = to; paint(); } else off = A.tween(from === to ? 1 : 1000, (k) => { th = from + (to - from) * k; paint(); }, 'spring', () => { th = to; last = to; paint(); }); },
      /* 주머니를 열어 구슬 xv개를 보여 준다 */
      open(xv) { T.at(850, () => { const i = L.x === 1 && L.n === 0 ? 0 : 1; if (!svg.isConnected) return; pans[i].append(s('circle', { cx: 0, cy: 128, r: 56, fill: 'url(#ja-sun)', 'data-d3': 1 })); for (let k = 0; k < xv; k++) { const b = s('g'); b.append(s('circle', { cx: (k - (xv - 1) / 2) * 31, cy: 128 - (1 - Math.abs(k - (xv - 1) / 2) / 3) * 14, r: 14, fill: M.d3.ball('#f09a45'), 'data-d3': 1 })); pans[i].append(b); A.pop(b, { delay: k * 110 }); } A.win(svg, i ? 625 : 195, 190); }); }, spark() { T.at(900, () => A.burst(svg, 410, 110, { kind: 'spark', n: 12, spread: 90, c: '#ffd43b' })); }, stop: () => { T.stop(); off(); } };
  };
    M.reg('g1u3a6', {
    unit: U, sec: 3, order: 1, page: 92, kind: 'op', title: '모빌 공방: 수평을 지키며 x를 찾아라',
    scene: { icon: '⚖', tag: '미술실의 모빌', html: '막대가 수평이면 <b>양쪽의 무게가 같아요</b>. 보라색 주머니에는 구슬이 똑같이 x개씩 들어 있지만 몇 개인지는 보이지 않아요. 주머니의 무게는 생각하지 않아요.', q: '주머니를 열지 않고, 수평을 지키면서 x를 알아낼 수 있을까?' },
    concept: '<p>등호 =를 사용하여 나타낸 식을 <b>등식</b>이라고 해요. x의 값에 따라 참이 되기도 하고 거짓이 되기도 하는 등식은 x에 대한 <b>방정식</b>, 모든 x의 값에 대하여 항상 참인 등식은 <b>항등식</b>이에요.</p><p><b>등식의 성질</b>: a = b이면</p><p>① a + c = b + c ② a − c = b − c ③ ac = bc ④ ' + fr('a', 'c') + ' = ' + fr('b', 'c') + ' (단, c ≠ 0)</p><p>등식의 어느 한 변에 있는 항을 부호를 바꾸어 다른 변으로 옮기는 것을 <b>이항</b>이라고 해요. 이항은 등식의 성질 ①이나 ②를 이용한 것이에요.</p><p class="eq">3x + 2 = 14 → 3x = 14 − 2</p>',
    notes: { ask: ['한쪽에서만 구슬을 빼면 왜 안 될까요?', '어떤 x를 넣어도 수평인 모빌은 양쪽이 어떤 식인가요?', '항을 옮길 때 부호가 바뀌는 까닭을 등식의 성질로 말해 볼까요?'], err: ['한 변에서만 수를 빼거나 나눔', '이항할 때 부호를 그대로 둔 채 옮김'], min: 15 },
    mount(el) {
      /* ① 언제 수평? */
      const m1 = (box) => {
        const mob = mobile(); let ei = 0, x = 1, seen = {}; const EQ = [
          { l: [2, 1], r: [0, 7], L: '2x + 1', Rr: '7', id: false }, { l: [2, 3], r: [2, 3], L: '2x + 3', Rr: 'x + x + 3', id: true }, { l: [1, 8], r: [3, 0], L: 'x + 8', Rr: '3x', id: false }, { l: [3, 3], r: [3, 3], L: '3(x + 1)', Rr: '3x + 3', id: true }];
        const eq = h('div', { class: 'm3-eq' }), log = h('div'), qb = h('div'); let asked = false;
        const upd = (quick) => {
          const E = EQ[ei], lv = E.l[0] * x + E.l[1], rv = E.r[0] * x + E.r[1]; seen[x] = lv === rv; mob.set({ x: E.l[0], n: E.l[1] }, { x: E.r[0], n: E.r[1] }, E.L, E.Rr, x, quick); if (lv === rv && !E.id) mob.spark();
          eq.innerHTML = E.L + ' = ' + E.Rr + '<small>x = ' + x + '일 때 (좌변) = ' + lv + ', (우변) = ' + rv + ' → <b class="' + (lv === rv ? 'm3-g' : 'm3-a') + '">' + (lv === rv ? '참' : '거짓') + '</b></small>';
          M.clear(log).append(h('table', { class: 'm3-log' }, h('tr', null, h('th', null, 'x'), [1, 2, 3, 4, 5, 6].map((v) => h('td', null, v))), h('tr', null, h('th', null, '등식'), [1, 2, 3, 4, 5, 6].map((v) => h('td', { class: v in seen ? (seen[v] ? 'm3-g' : 'm3-a') : '' }, v in seen ? (seen[v] ? '참' : '거짓') : '')))));
          if (Object.keys(seen).length >= 4 && !asked) { asked = true; M.clear(qb).append(ask({ q: '등식 ' + E.L + ' = ' + E.Rr + '의 종류는?', c: E.id ? ['항등식', '방정식'] : ['방정식', '항등식'], why: [0, E.id ? '거짓이 되는 x가 있었나요?' : '모든 x의 값에서 참이었나요?'], ex: E.id ? '양변을 정리하면 같은 식이에요. 그래서 x에 어떤 수를 넣어도 언제나 참이에요.' : 'x의 값에 따라 참이 되기도 하고 거짓이 되기도 해요. 참이 되게 하는 x의 값이 이 방정식의 <b>해</b>예요.' })); }
        };
        const start = (k) => { ei = k; seen = {}; asked = false; x = 1; sl.set(1); M.clear(qb).append(h('div', { class: 'm3-find' }, 'x를 네 가지 이상 바꾸어 보고 어떤 규칙이 있는지 찾아요.')); upd(); };
        const sl = M.slider({ label: '주머니 속 구슬 x', min: 1, max: 6, value: 1, fmt: (v) => v + '개', onInput: (v) => { x = v; upd(); } });
        box.append(h('div', { class: 'm3-wrap' }, h('div', { class: 'm3-side' }, h('div', { class: 'svgbox' }, mob.svg), eq), h('div', { class: 'm3-side' }, h('div', { class: 'm3-ask' }, 'x가 몇일 때 수평이 될까요? 먼저 예상해요.'), M.seg(EQ.map((e, i) => ({ label: '모빌 ' + (i + 1), value: i })), 0, start), sl.el, log, qb)));
        start(0); return () => mob.stop();
      };
      /* ② 등식의 성질 */
      const m2 = (box) => {
        const mob = mobile(); let L, Rr, xv, side = 'both', hist, broken, done, note;
        const eq = h('div', { class: 'm3-eq' }), log = h('div', { class: 'm3-read' }), act = h('div', { class: 'm3-act' }), msg = h('div');
        const show = (q) => mob.set({ x: L[0], n: L[1] }, { x: Rr[0], n: Rr[1] }, lin(...L), lin(...Rr), xv, q);
        const gen = () => { let a, b, c, d; do { a = R(2, 4); c = R(0, a - 1); b = R(1, 6); xv = R(2, 5); d = (a - c) * xv + b; } while (d > 16); L = [a, b]; Rr = [c, d]; if (Math.random() < .4) [L, Rr] = [Rr, L]; hist = []; broken = null; done = false; note = '양쪽에 똑같이 해야 수평이 지켜져요. x가 하나만 남을 때까지 줄여 봐요.'; show(); upd(); };
        const OPS = [
          ['구슬 1개 빼기', (s0) => (s0[1] >= 1 ? [s0[0], s0[1] - 1] : null), '1을 빼기', '뺄 구슬이 없는 쪽이 있어요.'], ['구슬 1개 더하기', (s0) => (s0[1] < 16 ? [s0[0], s0[1] + 1] : null), '1을 더하기', '더 올릴 자리가 없어요.'],
          ['주머니 1개 빼기', (s0) => (s0[0] >= 1 ? [s0[0] - 1, s0[1]] : null), 'x를 빼기', '뺄 주머니가 없는 쪽이 있어요.'],
          ...[2, 3, 4].map((k) => [ro(k) + ' 나누기', (s0) => (s0[0] % k === 0 && s0[1] % k === 0 ? [s0[0] / k, s0[1] / k] : null), ro(k) + ' 나누기', '똑같이 나누어떨어지지 않는 쪽이 있어요. 먼저 다른 것을 줄여 봐요.'])];
        const doOp = (o) => {
          if (broken || done) return; const l = side !== 'r' ? o[1](L) : L, r = side !== 'l' ? o[1](Rr) : Rr;
          if (!l || !r) { note = o[3]; upd(); return; }
          const prev = [L, Rr]; L = l; Rr = r;
          if (side !== 'both') { if (l[0] * xv + l[1] !== r[0] * xv + r[1]) { broken = prev; note = '한쪽만 바꾸었더니 기울었어요. 이제 양변의 값이 같지 않아 <b>등호를 쓸 수 없어요</b>.'; M.cheer('기울었어요', 'bad'); } }
          else { hist.push(['양변에' + (/더/.test(o[2]) ? ' ' : /나누/.test(o[2]) ? '를 ' : '서 ') + o[2], lin(...L) + ' = ' + lin(...Rr)]); note = ''; const f = (p, q) => p[0] === 1 && p[1] === 0 && q[0] === 0; if (f(L, Rr) || f(Rr, L)) { done = true; note = '<b>x = ' + xv + '</b> 찾기 성공! 주머니를 열지 않고 알아냈어요. 등식의 성질만 써서 x를 한쪽에 홀로 남겼어요.'; M.cheer('x = ' + xv + ', 찾았어요!'); } }
          show(); upd(); if (done) mob.open(xv);
        };
        const segS = M.seg([{ label: '양쪽 모두', value: 'both' }, { label: '왼쪽만', value: 'l' }, { label: '오른쪽만', value: 'r' }], 'both', (v) => { side = v; });
        const upd = () => {
          eq.innerHTML = lin(...L) + (broken ? ' <span class="m3-a">≠</span> ' : ' = ') + lin(...Rr);
          M.clear(log).append(...hist.slice(-4).map((x) => readRow(x[0].replace('양변에를', '양변을'), x[1])));
          M.clear(act).append(...(broken ? [M.btn('되돌리기', () => { [L, Rr] = broken; broken = null; note = '양쪽에 똑같이 해 봐요.'; show(); upd(); }, 'primary')] : done ? [M.btn('새 모빌 ▶', gen, 'primary')] : [...OPS.map((o) => M.btn(o[0], () => doOp(o))), M.btn('새 모빌', gen, 'ghost')]));
          M.clear(msg); if (note) msg.append(h('div', { class: done ? 'm3-ex' : broken ? 'm3-hint' : 'm3-find', html: note }));
        };
        box.append(h('div', { class: 'm3-wrap' }, h('div', { class: 'm3-side' }, h('div', { class: 'svgbox' }, mob.svg), eq), h('div', { class: 'm3-side' }, h('div', { class: 'm3-ask' }, '어느 쪽에 할까요?'), segS, act, msg, log))); gen(); return () => mob.stop();
      };
      /* ③ 이항 */
      const m3 = (box) => {
        let L, Rr, sel, note, done, sol, cnt = 0, longw; const root = h('div', { class: 'm3-side', style: { maxWidth: '1060px', margin: '0 auto' } }); box.append(root);
        const gen = () => { let a, b, c, d; do { a = nz(-5, 8); c = nz(-5, 8); sol = nz(-6, 6); b = nz(-9, 9); d = (a - c) * sol + b; } while (a === c || d === 0 || Math.abs(d) > 30); L = [[a, 'x'], [b, '']]; Rr = [[c, 'x'], [d, '']]; sel = null; longw = null; done = false; note = '일차항은 좌변으로, 상수항은 우변으로 모아요. 옮길 항을 눌러요.'; draw(); };
        const str = (l) => M.poly(l) || '0';
        const tapT = (side, i) => { if (done) return; const t = (side ? Rr : L)[i]; if ((side === 0) === (t[1] === 'x')) { note = (t[1] === 'x' ? '일차항은 좌변에' : '상수항은 우변에') + ' 그대로 두는 것이 편리해요. 다른 항을 골라 봐요.'; sel = null; draw(); return; } sel = { side, i }; longw = null; note = ''; draw(); };
        const write = (sg) => {
          const from = sel.side ? Rr : L, to = sel.side ? L : Rr, t = from[sel.i], rest = from.filter((_, k) => k !== sel.i), A = Math.abs(t[0]), tt = term(A, t[1]), pos = t[0] > 0;
          const mid = (l) => str(l) + (pos ? ' − ' : ' + ') + tt, line2 = mid(L) + ' = ' + mid(Rr);
          longw = { why: pos ? '양변에서 ' + jo(tt, '을', '를') + ' 빼면' : '양변에 ' + jo(tt, '을', '를') + ' 더하면', line: line2, cut: term(t[0], t[1]) };
          if (sg === -Math.sign(t[0])) { to.push([-t[0], t[1]]); from.splice(sel.i, 1); if (!from.length) from.push([0, '']); sel = null; note = ''; longw.res = str(L) + ' = ' + str(Rr);
            const okL = L.every((k) => k[1] === 'x'), okR = Rr.every((k) => k[1] === ''); if (okL && okR) { done = true; cnt++; M.cheer('이항 완료!'); } }
          else { note = '부호를 그대로 두면 등식이 깨져요. 아래처럼 양변에 같은 일을 했을 때 반대쪽에 무엇이 남는지 봐요.'; M.cheer('부호를 다시 봐요', 'bad'); }
          draw();
        };
        const half = (l, side) => h('div', { class: 'm3-half' }, l.map((t, i) => (t[0] === 0 ? h('span', null, '0') : h('button', { class: 'm3-tile ' + (t[1] ? '' : 'n') + (sel && sel.side === side && sel.i === i ? ' sel' : ''), onclick: () => tapT(side, i) }, i === 0 ? term(...t) : sterm(...t)))));
        const draw = () => {
          M.clear(root).append(h('div', { class: 'm3-line' + (done ? ' hit' : '') }, half(L, 0), h('span', null, '='), half(Rr, 1)));
          if (sel) { const t = (sel.side ? Rr : L)[sel.i], A = Math.abs(t[0]); root.append(h('div', { class: 'm3-ask', style: { textAlign: 'center' }, html: term(...t) + ' 항을 ' + (sel.side ? '좌변' : '우변') + '으로 옮기면 어떻게 적을까요?' }), h('div', { class: 'm3-act', style: { justifyContent: 'center' } }, h('button', { class: 'm3-tile', onclick: () => write(1) }, sterm(A, t[1])), h('button', { class: 'm3-tile r', onclick: () => write(-1) }, sterm(-A, t[1])))); }
          if (note) root.append(h('div', { class: longw && !longw.res ? 'm3-hint' : 'm3-find', html: note }));
          if (longw) root.append(h('div', { class: 'm3-ex', html: '<b>등식의 성질로 보면</b><br>' + longw.why + ' &nbsp; <b>' + longw.line + '</b><br>한쪽에서 ' + longw.cut + ' 항이 사라지고 다른 쪽에 부호가 반대인 항이 생겨요.' + (longw.res ? '<br>그래서 &nbsp;<b>' + longw.res + '</b>' : '') }));
          if (done) { const a = L.reduce((t, k) => t + k[0], 0), b = Rr.reduce((t, k) => t + k[0], 0); root.append(h('div', { class: 'm3-eq', html: term(a, 'x') + ' = ' + mn(b) + (a === 1 ? '' : ' &nbsp;→&nbsp; x = ' + mn(sol)) + '<small>정리한 뒤 x의 계수로 양변을 나누면 해를 구할 수 있어요.</small>' })); }
          root.append(h('div', { class: 'm3-act', style: { justifyContent: 'center' } }, M.btn(done ? '다음 등식 ▶' : '다른 등식', gen, done ? 'primary' : 'ghost'), h('b', null, '이항을 끝낸 등식 ' + cnt + '개')));
        };
        gen();
      };
      return modes(el, [{ label: '언제 수평일까?', mount: m1 }, { label: '수평을 지키며 x 찾기', mount: m2 }, { label: '이항의 비밀', mount: m3 }]);
    },
  });

  /* ================= 7. 계단 풀이 ================= */
  const EQG = {
    basic(a, b, c, d, note) { /* ax + b = cx + d */
      const st = [], k = a - c, m = d - b;
      st.push({ html: M.poly([[a, 'x'], [-c, 'x']]) + ' = ' + M.poly([[d, ''], [-b, '']]), how: '일차항은 좌변으로, 상수항은 우변으로 이항해요.', bad: [M.poly([[a, 'x'], [c, 'x']]) + ' = ' + M.poly([[d, ''], [-b, '']]), M.poly([[a, 'x'], [-c, 'x']]) + ' = ' + M.poly([[d, ''], [b, '']]), M.poly([[a, 'x'], [c, 'x']]) + ' = ' + M.poly([[d, ''], [b, '']])], hint: '다른 변으로 옮긴 항은 부호가 바뀌어야 해요.' });
      st.push({ html: term(k, 'x') + ' = ' + mn(m), how: '양변을 각각 정리해요.', bad: [term(a + c || k + 1, 'x') + ' = ' + mn(m), term(k, 'x') + ' = ' + mn(d + b), term(-k, 'x') + ' = ' + mn(m)], hint: '동류항의 계수를 부호까지 살펴 계산해요.' });
      if (k !== 1) st.push({ html: 'x = ' + mn(m / k), how: '양변을 ' + ro(k) + ' 나눠요.', bad: ['x = ' + mn(-m / k), 'x = ' + mn(m - k), 'x = ' + mn(m / k + (k > 0 ? 1 : -1))], hint: '양변을 x의 계수로 나눠요. 부호도 확인해요.' });
      return st;
    },
    pickB() { let a, b, c, d, x; do { a = nz(-6, 9); c = nz(-6, 8); x = nz(-7, 8); b = nz(-15, 15); d = (a - c) * x + b; } while (a === c || d === 0 || Math.abs(d) > 40); return [a, b, c, d, x]; },
    int() { const [a, b, c, d, x] = EQG.pickB(); return { q: lin(a, b) + ' = ' + lin(c, d), x, st: EQG.basic(a, b, c, d), l: [lin(a, b), a * x + b], f: [a, b, c, d] }; },
    par() { let k, m, c, d, x; do { k = P([2, 3, 4, 5, -2, -3, -4]); m = nz(-6, 6); c = nz(-6, 8); x = nz(-7, 8); d = (k - c) * x + k * m; } while (k === c || d === 0 || Math.abs(d) > 40); const l = mn(k) + '(' + lin(1, m) + ')', r = lin(c, d);
      return { q: l + ' = ' + r, x, f: [k, k * m, c, d], st: [{ html: lin(k, k * m) + ' = ' + r, how: '분배법칙을 이용해 괄호를 풀어요.', bad: [lin(k, m) + ' = ' + r, lin(k, -k * m) + ' = ' + r, lin(1, k * m) + ' = ' + r], hint: '괄호 앞의 수를 괄호 안의 모든 항에 곱해요.' }, ...EQG.basic(k, k * m, c, d)] }; },
    dec() { let a, t, c, d, x; const D = (v) => v / 10; do { a = nz(-9, 9); c = nz(-9, 9); t = nz(-3, 3); x = nz(-6, 8); d = (a - c) * x + 10 * t; } while (a === c || d === 0 || Math.abs(d) > 60 || d % 10 === 0); const ld = (p, q) => M.poly([[D(p), 'x'], [D(q), '']]);
      return { q: ld(a, 10 * t) + ' = ' + ld(c, d), x, f: [a, 10 * t, c, d], den: 10, st: [{ html: lin(a, 10 * t) + ' = ' + lin(c, d), how: '양변에 10을 곱해 계수를 모두 정수로 고쳐요.', bad: [lin(a, t) + ' = ' + lin(c, d), M.poly([[a, 'x'], [10 * t, '']]) + ' = ' + ld(10 * c, d), lin(a, 100 * t) + ' = ' + lin(c, d)], hint: '소수뿐 아니라 정수인 항에도 10을 곱해야 해요.' }, ...EQG.basic(a, 10 * t, c, d)] }; },
    frac() { let p, q, a1, c1, b, d, x, LL, a, c; do { [p, q] = P([[2, 3], [3, 2], [2, 4], [4, 6], [3, 6], [5, 2], [6, 4]]); LL = p * q / M.gcd(p, q); a1 = R(1, p - 1); c1 = R(1, q - 1); a = a1 * LL / p; c = c1 * LL / q; x = nz(-12, 12); b = nz(-5, 5); d = (a - c) * x / LL + b; } while (a === c || M.gcd(a1, p) > 1 || M.gcd(c1, q) > 1 || !Number.isInteger(d) || d === 0); const ft = (n, m) => fr(n, m) + 'x', tail = (n) => (n < 0 ? ' − ' : ' + ') + Math.abs(n);
      return { q: ft(a1, p) + tail(b) + ' = ' + ft(c1, q) + tail(d), x, f: [a, LL * b, c, LL * d], den: LL, st: [{ html: lin(a, LL * b) + ' = ' + lin(c, LL * d), how: '양변에 분모의 최소공배수 ' + jo(LL, '을', '를') + ' 곱해요.', bad: [lin(a, b) + ' = ' + lin(c, d), lin(a, LL * b) + ' = ' + lin(c, d), lin(a1, b) + ' = ' + lin(c1, d)], hint: '분수인 항에도 정수인 항에도 같은 수를 곱해야 해요.' }, ...EQG.basic(a, LL * b, c, LL * d)] }; },
  };
  M._g1u3eq = EQG;
  M.reg('g1u3a7', {
    unit: U, sec: 4, order: 1, page: 96, kind: 'step', title: '한 계단씩 내려가면 x가 나와요: 방정식 풀이 연습',
    scene: { icon: '▟', tag: '끝없는 계단 연습장', html: '맨 위 계단에는 복잡한 방정식이, 맨 아래 계단에는 <b>x = (수)</b>가 있어요. 한 계단을 내려갈 때마다 식의 모양은 바뀌지만 <b>해는 그대로</b>예요.', q: '다음 계단에는 어떤 식이 놓여야 할까? 어디에서 자주 헛디딜까?' },
    concept: '<p>우변의 모든 항을 좌변으로 이항하여 정리할 때 (일차식) = 0의 꼴이 되는 방정식을 <b>일차방정식</b>이라고 해요.</p><p><b>일차방정식의 풀이</b></p><p>① 괄호가 있으면 괄호를 풀어요.</p><p>② 계수가 소수나 분수이면 양변에 알맞은 수를 곱해 정수로 고쳐요.</p><p>③ 일차항은 좌변으로, 상수항은 우변으로 이항해 ax = b (a ≠ 0)의 꼴로 정리해요.</p><p>④ 양변을 x의 계수로 나누어 x = (수)의 꼴로 나타내요.</p><p>구한 해를 처음 방정식에 대입해 좌변과 우변의 값이 같은지 확인해요.</p>',
    notes: { ask: ['지금 계단에서 가장 먼저 할 일은 무엇인가요?', '계단을 내려가도 해가 바뀌지 않는 까닭은 무엇인가요?', '구한 해가 맞는지 답지를 보지 않고 어떻게 확인할까요?'], err: ['계수를 정수로 고칠 때 정수인 항에는 곱하지 않음', '−3x = 12에서 x = 4로 부호를 빠뜨림'], min: 15 },
    mount(el) {
      let type = 'int', q, i, miss, note, solved = 0, clean = true, cleanN = 0, ord;
      const left = h('div', { class: 'm3-side' }), right = h('div', { class: 'm3-side' });
      const NM = [['int', '기본'], ['par', '괄호'], ['dec', '소수'], ['frac', '분수'], ['mix', '섞어서']];
      const walker = (ok) => { const v = M.svg(64, 84), p = A.PEOPLE.jiu({ h: 72, look: .6, pose: ok ? 'cheer' : 'stand', face: ok ? 'happy' : 'smile' }); v.append(s('g', { transform: 'translate(32,79)' }, p)); return h('span', { class: 'm3-who' + (i ? ' hop' : '') }, v); };
      const setOrd = () => { miss = []; note = ''; if (i < q.st.length) { const S = q.st[i]; S.c = [S.html, ...new Set(S.bad.filter((b) => b !== S.html))].slice(0, 3); ord = M.shuffle(S.c.map((_, k) => k)); } };
      const gen = () => { q = EQG[type === 'mix' ? P(['int', 'par', 'dec', 'frac']) : type](); i = 0; clean = true; setOrd(); draw(); };
      const pick = (k) => {
        const S = q.st[i]; if (k !== 0) { if (!miss.includes(k)) miss.push(k); clean = false; note = S.hint; M.cheer('헛디뎠어요', 'bad'); draw(); return; }
        i++; setOrd(); if (i === q.st.length) { solved++; if (clean) cleanN++; M.cheer('x = ' + mn(q.x) + ', 도착!'); } draw(); if (i === q.st.length) { const v = left.querySelector('.m3-who svg'); if (v) A.burst(v, 32, 30, { n: 22, spread: 90, size: 6 }); }
      };
      const fval = () => { const v = (q.f[0] * q.x + q.f[1]) / (q.den || 1); return q.den === 10 ? M.num(v, 1) : M.fracHTML(Math.round(v * (q.den || 1)), q.den || 1); };
      const draw = () => {
        M.clear(left).append(h('div', { class: 'm3-stairs' }, h('div', { class: 'm3-stair', style: { '--i': 0 } }, i === 0 ? walker() : null, h('span', { html: q.q })), q.st.slice(0, i).map((S, k) => h('div', { class: 'm3-stair' + (k === q.st.length - 1 ? ' end' : ''), style: { '--i': k + 1 } }, k === i - 1 ? walker(i === q.st.length) : null, h('small', null, S.how), h('span', { html: S.html }))), q.st.slice(i).map((S, k) => h('div', { class: 'm3-stair gh', 'aria-hidden': 'true', style: { '--i': i + k + 1 } }, i + k === q.st.length - 1 ? 'x = ?' : ''))));
        M.clear(right).append(segT);
        if (i < q.st.length) right.append(h('div', { class: 'm3-ask' }, '다음 계단에 놓일 식은 무엇일까요?'), h('div', { class: 'm3-dc one' }, ord.map((k) => h('button', { class: 'm3-opt' + (miss.includes(k) ? ' no' : ''), onclick: () => pick(k) }, h('span', { html: q.st[i].c[k] })))), note ? h('div', { class: 'm3-hint', html: note }) : null);
        else {
          const v = fval(); right.append(h('div', { class: 'm3-ex', html: '<b>확인하기</b><br>처음 방정식에 x = ' + mn(q.x) + ' 대입' + '<br>(좌변) = ' + v + '<br>(우변) = ' + v + '<br>양변의 값이 같으므로 바르게 풀었어요.' })); }
        right.append(h('div', { class: 'm3-act' }, M.btn(i === q.st.length ? '다음 방정식 ▶' : '다른 방정식', gen, i === q.st.length ? 'primary' : 'ghost')), h('div', { class: 'm3-read' }, readRow('끝까지 내려간 문제', solved + '개'), readRow('한 번도 안 틀린 문제', cleanN + '개')));
      };
      const segT = M.seg(NM.map(([v, l]) => ({ label: l, value: v })), type, (v) => { type = v; gen(); });
      el.append(h('div', { class: 'm3-wrap' }, left, right)); gen();
    },
  });

  /* ================= 8. 활용 ================= */
  /* 자전거 탄 사람: 바퀴가 (0,0)에 닿는다 */
  const biker = (p) => {
    const g = s('g'), whs = [-24, 26].map((x) => { const w = s('g'); w.append(s('circle', { cx: 0, cy: 0, r: 17, fill: '#fff', 'fill-opacity': .25, stroke: '#2b3a4d', 'stroke-width': 4, 'data-d3': 1 }), s('path', { d: 'M-15,0 H15 M0,-15 V15 M-10.6,-10.6 L10.6,10.6 M-10.6,10.6 L10.6,-10.6', stroke: '#b9c8d6', 'stroke-width': 1.2 })); const o = s('g', { transform: 'translate(' + x + ',-17)' }, w); return [o, w]; }), bar = (d, w = 5) => s('path', { d, fill: 'none', stroke: '#ef6a4c', 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    p.pose('push'); p.inner && p.inner.setAttribute('transform', 'scale(' + p.k + ')'); const legs = s('g', { transform: 'translate(-9,-8)' }); legs.append(A.PEOPLE.minjun({ h: 84, pose: 'sit', look: .7, face: 'happy', shadow: false }));
    g.append(A.shadow(2, 1, 44), whs[0][0], whs[1][0], bar('M-24,-17 L-8,-38 H18 L2,-17 Z M-8,-38 L2,-17 M18,-38 L26,-17'), bar('M18,-38 L15,-50 H23', 4), s('path', { d: 'M-17,-41 H1', stroke: '#2b3a4d', 'stroke-width': 6, 'stroke-linecap': 'round' }), legs); g.spin = (d) => whs.forEach(([, w]) => w.setAttribute('transform', 'rotate(' + d + ')')); return g;
  };
  /* 이야기마다 배경과 등장인물. cast()는 { g, win(svg, p), calm() }을 돌려준다 */
  const duo = (a, b) => { const g = s('g'); g.append(s('g', { transform: 'translate(92,354)' }, a), s('g', { transform: 'translate(734,354)' }, b)); return { g, win() { [a, b].forEach((q, i) => { q.pose('cheer').face('happy'); A.drop(q, { h: 22, ms: 480, delay: i * 120 }); }); }, calm() { a.pose('stand').face('smile'); b.pose('stand').face('smile'); } }; };
  const SITS = [
    { name: '스티커', bg: () => floor(820, 400, 292, { window: false }), cast: () => duo(A.PEOPLE.seoa({ h: 186, look: .6 }), A.PEOPLE.jiu({ h: 156, look: -.6 })), ask: '몇 주 뒤', ans: (x) => x + '주 뒤',
      gen() { const s0 = R(3, 8), p = R(2, 3), q = p + R(2, 4), B = R(2, 9); return { x: s0, p, q, B, A: B + (q - p) * s0, max: 10 }; },
      story: (p) => '언니는 스티커를 ' + p.A + '장, 동생은 ' + p.B + '장 가지고 있어요. 다음 주부터 언니는 매주 ' + p.p + '장씩, 동생은 매주 ' + p.q + '장씩 모아요. 두 사람의 스티커 수가 같아지는 것은 <b>몇 주 뒤</b>일까요?', xis: '스티커 수가 같아질 때까지 걸리는 주 수',
      eqs: (p) => [p.A + ' + ' + p.p + 'x = ' + p.B + ' + ' + p.q + 'x', p.A + ' + ' + p.q + 'x = ' + p.B + ' + ' + p.p + 'x', p.p + 'x − ' + p.A + ' = ' + p.q + 'x − ' + p.B],
      lines: (p) => [p.p + 'x − ' + p.q + 'x = ' + p.B + ' − ' + p.A, '−' + (p.q - p.p) + 'x = −' + (p.A - p.B), 'x = ' + p.x], lr: (p, x) => [p.A + p.p * x, p.B + p.q * x], lab: ['언니의 스티커', '동생의 스티커'], u: '장', slab: '걸린 주 수 x',
      draw(g, p, x) { const m = p.A + p.q * p.max + 4; [[230, p.A + p.p * x, '#3f78d0', '언니'], [590, p.B + p.q * x, '#e58a35', '동생']].forEach(([X, v, c, nm]) => { const H = 235 * Math.min(1, v / m) + 6, y = 330; const sheets = Array.from({ length: Math.min(60, v) }, (_, i) => 'M' + (X - 76) + ',' + (y - H * i / v) + ' a76,13 0 0 0 152,0').join(' '); g.append(M.d3.shadow(X + 10, 342, 92, 12, .32), s('path', { d: 'M' + (X - 76) + ',' + (y - H) + ' V' + y + ' a76,13 0 0 0 152,0 V' + (y - H) + ' Z', fill: M.d3.cyl(c) }), s('path', { d: sheets, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: .42 }), s('ellipse', { cx: X, cy: y - H, rx: 76, ry: 13, fill: W(c, .5) }), s('path', { d: 'M' + X + ',' + (y - H - 8) + ' l4,6 h9 l-7,4 l3,6 l-9,-3 l-9,3 l3,-6 l-7,-4 h9 Z', fill: '#fff', opacity: .85 }),
          s('path', { d: 'M' + (X - 84) + ',62 V328 a84,16 0 0 0 168,0 V62 a84,14 0 0 1 -168,0 Z', fill: A.mat.glass('#bfe3f7'), opacity: .55 }), s('path', { d: 'M' + (X - 84) + ',62 V328 a84,16 0 0 0 168,0 V62', fill: 'none', stroke: '#9fc3d6', 'stroke-width': 3 }), s('ellipse', { cx: X, cy: 62, rx: 84, ry: 14, fill: '#fff', 'fill-opacity': .25, stroke: '#9fc3d6', 'stroke-width': 4 }), s('rect', { x: X - 68, y: 88, width: 12, height: 206, rx: 6, fill: '#ffffff', opacity: .6 }), s('rect', { x: X + 60, y: 96, width: 5, height: 150, rx: 2.5, fill: '#ffffff', opacity: .4 }), tx(X, 382, nm + ' ' + v + '장', { sz: 25, ol: 6 })); }); g.append(tx(410, 200, x + '주 뒤', { sz: 28, ol: 6 })); } },
    { name: '철사 틀', bg: () => desk(820, 400, '#e6c596'), cast: () => ({ g: s('g'), win(svg) { A.win(svg, 410, 170, { r: 190 }); }, calm() {} }), ans: (x) => x + ' cm',
      gen() { const x = R(4, 11), m = R(2, 6); return { x, m, L: 2 * (2 * x + m), max: 14 }; },
      story: (p) => '길이가 ' + p.L + ' cm인 철사를 남김없이 구부려 직사각형 틀을 만들려고 해요. 가로를 세로보다 ' + p.m + ' cm 길게 하면 <b>세로의 길이</b>는 몇 cm일까요?', xis: '직사각형의 세로의 길이',
      eqs: (p) => ['2{x + (x + ' + p.m + ')} = ' + p.L, 'x + (x + ' + p.m + ') = ' + p.L, 'x(x + ' + p.m + ') = ' + p.L],
      lines: (p) => ['2(2x + ' + p.m + ') = ' + p.L, '4x + ' + 2 * p.m + ' = ' + p.L, '4x = ' + (p.L - 2 * p.m), 'x = ' + p.x], lr: (p, x) => [2 * (2 * x + p.m), p.L], lab: ['틀을 만드는 데 드는 철사', '가지고 있는 철사'], u: ' cm', slab: '세로의 길이 x',
      draw(g, p, x) { const k = Math.min(15.5, 520 / (p.max + p.m)), w = (x + p.m) * k, ht = x * k, X = 410 - w / 2, Y = 58 + (14 * 15.5 - ht) / 2, c = '#b87333'; g.append(s('rect', { x: X + 5, y: Y + 8, width: w, height: ht, rx: 4, fill: 'none', stroke: '#0d1e35', 'stroke-width': 9, opacity: .16 })); [[X, Y, X + w, Y], [X, Y + ht, X + w, Y + ht], [X, Y, X, Y + ht], [X + w, Y, X + w, Y + ht]].forEach((l) => g.append(rod(...l, 9, c))); g.append(tx(410, Y - 18, '가로 ' + (x + p.m) + ' cm', { sz: 22, ol: 1 }), tx(X + w + 18, Y + ht / 2 + 8, '세로 ' + x + ' cm', { sz: 22, a: 'start', ol: 1 })); const need = 2 * (2 * x + p.m), d = p.L - need, u = 560 / (2 * (2 * p.max + p.m)); g.append(rod(130, 350, 130 + p.L * u, 350, 9, c), rod(130, 376, 130 + need * u, 376, 9, d < 0 ? '#c8452f' : '#3fa46f'), tx(120, 356, '가진 철사', { sz: 18, a: 'end', ol: 1 }), tx(120, 383, '드는 철사', { sz: 18, a: 'end', ol: 1 }), tx(140 + Math.max(need, p.L) * u, 370, d > 0 ? d + ' cm 남음' : d < 0 ? -d + ' cm 부족' : '딱 맞음', { sz: 20, a: 'start', ol: 1 })); } },
    { name: '귤 나누기', bg: () => { const g = s('g'); g.append(floor(820, 400, 34, { k: 'field', trees: 0, clouds: 0 }), s('path', { d: 'M22,60 H798 L812,334 H8 Z', fill: '#0d1e35', opacity: .18, transform: 'translate(5,7)' }), s('path', { d: 'M22,60 H798 L812,334 H8 Z', fill: A.mat.fabric('#cfe6f6') }), s('path', { d: 'M34,70 H786 L799,324 H21 Z', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '9 8' })); return g; },
      cast: () => { const g = s('g'), K = Object.keys(A.PEOPLE).slice(0, 5), kids = Array.from({ length: 10 }, (_, i) => A.PEOPLE[K[i % 5]]({ h: 66, look: 0 })); kids.forEach((q, i) => g.append(s('g', { transform: 'translate(' + (208 + i * 62) + ',393)' }, q))); return { g, show(n) { kids.forEach((q, i) => { q.parentNode.style.display = i < n ? '' : 'none'; }); }, win(svg, p) { kids.slice(0, p.x).forEach((q, i) => { q.pose('cheer').face('happy'); A.drop(q, { h: 14, ms: 420, delay: i * 60 }); }); }, calm() { kids.forEach((q) => q.pose('stand').face('smile')); } }; }, ans: (x) => x + '명',
      gen() { let a, b, r, t, x; do { x = R(4, 9); a = R(2, 4); b = a + R(1, 2); r = R(1, 8); t = (b - a) * x - r; } while (t < 1); return { x, a, b, r, t, min: Math.max(1, Math.ceil(t / b)), max: 10 }; },
      story: (p) => '캠프에서 귤을 나누어 주려고 해요. 한 명에게 ' + p.a + '개씩 주면 ' + p.r + '개가 남고, ' + p.b + '개씩 주면 ' + p.t + '개가 모자라요. 학생은 모두 <b>몇 명</b>일까요?', xis: '학생 수',
      eqs: (p) => [p.a + 'x + ' + p.r + ' = ' + p.b + 'x − ' + p.t, p.a + 'x − ' + p.r + ' = ' + p.b + 'x + ' + p.t, p.a + 'x + ' + p.r + ' = ' + p.b + 'x + ' + p.t],
      lines: (p) => [p.a + 'x − ' + p.b + 'x = −' + p.t + ' − ' + p.r, (p.b - p.a === 1 ? '−x' : '−' + (p.b - p.a) + 'x') + ' = −' + (p.t + p.r), 'x = ' + p.x], lr: (p, x) => [p.a * x + p.r, p.b * x - p.t], lab: ['첫째 방법으로 센 귤', '둘째 방법으로 센 귤'], u: '개', slab: '학생 수 x',
      draw(g, p, x) { const row = (y, n, extra, t) => { const w = 700 / p.max; g.append(tx(34, y - 48, t, { a: 'start', sz: 21, ol: 1 })); for (let i = 0; i < x; i++) { const X = 60 + i * w; g.append(M.d3.shadow(X + 3, y + 15, 32, 7, .3), s('ellipse', { cx: X, cy: y + 11, rx: 32, ry: 10, fill: '#a9bccb' }), s('ellipse', { cx: X, cy: y + 8.5, rx: 32, ry: 10, fill: M.d3.face('#ffffff') }), s('ellipse', { cx: X, cy: y + 9, rx: 23, ry: 6.5, fill: '#dbe7ef' })); for (let j = 0; j < n; j++) g.append(s('circle', { cx: X - 14 + (j % 3) * 14 + (j > 2 ? 7 : 0), cy: y - (j > 2 ? 13 : 0), r: 9, fill: M.d3.ball('#ee8a28'), 'data-d3': 1 })); } for (let j = 0; j < extra; j++) g.append(s('circle', { cx: 745 + (j % 3) * 22, cy: y + 8 - Math.floor(j / 3) * 21, r: 9.5, fill: M.d3.ball('#ee8a28'), 'data-d3': 1 })); }; row(150, p.a, p.r, p.a + '개씩: ' + p.r + '개 남음, 귤은 모두 ' + (p.a * x + p.r) + '개'); row(300, p.b, 0, p.b + '개씩: ' + p.t + '개 모자람, 귤은 모두 ' + mn(p.b * x - p.t) + '개'); g.append(tx(96, 376, '학생 ' + x + '명', { sz: 24, ol: 1 })); } },
    { name: '도서관 왕복', bg: () => { const g = s('g'); g.append(floor(820, 400, 226, { k: 'field', seed: 6, trees: 0 }), s('path', { d: 'M0,236 H820 V290 H0 Z', fill: M.d3.face('#8a939b') }), s('path', { d: 'M0,237 H820', stroke: '#e9eef2', 'stroke-width': 3 }), s('path', { d: 'M0,289 H820', stroke: '#e9eef2', 'stroke-width': 3 }), s('path', { d: 'M10,263 H820', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '22 16', fill: 'none' }), s('rect', { x: 14, y: 300, width: 792, height: 92, rx: 14, fill: '#fff', opacity: .93, filter: 'url(#jm-sh)' })); return g; },
      cast: () => { const g = s('g'), b = biker(A.PEOPLE.minjun({ h: 84 })), w = A.PEOPLE.minjun({ h: 84, look: -.9, pose: 'walk', ph: .9 }), wg = s('g', null, w); let X1 = 300, off = () => {}; g.append(b, wg);
        const at = (k, m) => { b.setAttribute('transform', 'translate(' + (100 + (X1 - 100) * k) + ',262)'); b.spin((X1 - 100) * k * 3.4); wg.setAttribute('transform', 'translate(' + (100 + (X1 - 100) * m) + ',286)'); };
        return { g, top: 1, show(x) { off(); X1 = 150 + x * 38; wg.style.display = b.style.display = ''; w.pose('walk', .9); at(.36, .8); }, calm() {}, stop() { off(); }, win() { wg.style.display = 'none'; off = A.tween(760, (k) => at(k, 1), 'inout', () => { wg.style.display = ''; b.style.display = 'none'; off = A.tween(1200, (k) => { at(1, 1 - k); w.pose('walk', k * 16); }, (t) => t, () => { b.style.display = ''; w.pose('cheer').face('happy'); at(1, 0); }); }); } }; }, ans: (x) => x + ' km',
      gen() { const [u, v, T, x] = P([[12, 4, 2, 6], [12, 4, 3, 9], [20, 5, 2, 8], [20, 5, 3, 12], [15, 3, 2, 5], [15, 3, 4, 10]]); return { u, v, T, x, max: 15 }; },
      story: (p) => '집에서 도서관까지 갈 때는 자전거를 타고 시속 ' + p.u + ' km로 가고, 올 때는 같은 길을 걸어서 시속 ' + p.v + ' km로 왔더니 모두 ' + p.T + '시간이 걸렸어요. 집에서 도서관까지의 <b>거리</b>는 몇 km일까요?', xis: '집에서 도서관까지의 거리',
      eqs: (p) => [fr('x', p.u) + ' + ' + fr('x', p.v) + ' = ' + p.T, p.u + 'x + ' + p.v + 'x = ' + p.T, fr('x', p.u) + ' − ' + fr('x', p.v) + ' = ' + p.T],
      lines: (p) => ['양변에 ' + jo(p.u, '을', '를') + ' 곱하면 &nbsp; x + ' + p.u / p.v + 'x = ' + p.u * p.T, (1 + p.u / p.v) + 'x = ' + p.u * p.T, 'x = ' + p.x], lr: (p, x) => [x / p.u + x / p.v, p.T], lab: ['걸린 시간', '알고 있는 전체 시간'], u: '시간', slab: '거리 x',
      draw(g, p, x) { const X0 = 90, X1 = 150 + x * 38; 
        g.append(A.house(X0 - 6, 236, 1.18), tx(X0 - 8, 256, '집', { sz: 20, ol: 1 }), A.building(X1 + 8, 236, 96, 92, '#8fb6d8', { nx: 4, ny: 2 }), s('rect', { x: X1 - 40, y: 194, width: 96, height: 25, fill: M.d3.face('#ffffff') }), tx(X1 + 8, 213, '도서관', { sz: 20 }));
        g.append(tx((X0 + X1) / 2, 82, '거리 ' + x + ' km', { sz: 25, ol: 6 }), s('path', { d: 'M' + X0 + ',102 H' + X1 + ' M' + X0 + ',95 v14 M' + X1 + ',95 v14', stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' }), s('path', { d: 'M' + X0 + ',102 H' + X1 + ' M' + X0 + ',95 v14 M' + X1 + ',95 v14', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }));
        const tm = 740 / (15 / p.u + 15 / p.v), a = x / p.u, b = x / p.v; g.append(slab(40, 316, Math.max(3, a * tm), 24, '#3f78d0', '', { r: 4, d: 4 }), slab(40 + a * tm, 316, Math.max(3, b * tm), 24, '#3fa46f', '', { r: 4, d: 4 }), rod(40 + p.T * tm, 306, 40 + p.T * tm, 352, 4, '#c8452f'), tx(40, 381, '파랑: 갈 때, 초록: 올 때, 빨간 막대: ' + p.T + '시간', { a: 'start', sz: 20 })); } },
  ];
  M._g1u3sit = SITS;
  M.reg('g1u3a8', {
    unit: U, sec: 4, order: 2, page: 98, kind: 'op', title: '모르는 수를 x로! 네 가지 사건 해결',
    scene: { icon: 'x', tag: '우리 동네 고민 상담소', html: '스티커 수가 같아지는 때, 철사로 만들 틀의 크기, 귤을 나눌 학생 수, 도서관까지의 거리. 모두 <b>모르는 수가 하나</b> 있는 고민이에요. 그림을 움직여 어림하고, 방정식으로 정확히 풀어요.', q: '하나씩 넣어 보지 않고도 답을 바로 찾는 방법은 무엇일까?' },
    concept: '<p><b>일차방정식을 활용하여 문제를 해결하는 순서</b></p><p>① 미지수 정하기: 문제의 뜻을 이해하고 구하려는 것을 x로 놓아요.</p><p>② 방정식 세우기: 문제의 뜻에 맞게 x에 대한 일차방정식을 세워요.</p><p>③ 방정식 풀기: 일차방정식을 풀어요.</p><p>④ 확인하기: 구한 해가 문제의 뜻에 맞는지 확인해요.</p><p>거리, 속력, 시간 문제에서는 (시간) = ' + fr('(거리)', '(속력)') + '를 이용해요.</p>',
    notes: { ask: ['문제에서 서로 같은 두 양은 무엇인가요?', '무엇을 x로 놓으면 식이 가장 간단할까요?', '구한 답을 문제에 넣어 보면 이야기가 맞나요?'], err: ['남는 것과 모자라는 것의 부호를 반대로 씀', '갈 때와 올 때의 시간을 더해야 하는데 속력을 더함'], min: 15 },
    mount(el) {
      let si = 0, p, x, locked = false, solved = false, found = false, shown = false; const svg = M.svg(820, 400), bg = s('g'), g = s('g'), cg = s('g'); svg.append(bg, g, cg); let cast = null, castI = -1, tm = 0;
      const stageOf = () => { if (castI !== si) { cast && cast.stop && cast.stop(); castI = si; cast = S().cast(); M.clear(bg).append(S().bg()); M.clear(cg).append(cast.g); } cast.calm(); };
      const story = h('div', { class: 'm3-story' }), read = h('div', { class: 'm3-read' }), side = h('div', { class: 'm3-side' }), segB = h('div');
      const S = () => SITS[si], f1 = (v) => M.num(v, 2);
      const pic = () => { M.clear(g); stageOf(); cg.style.display = locked && !shown ? 'none' : ''; if (locked && !shown) { g.append(M.d3.shadow(420, 294, 130, 14, .3), M.d3.box(300, 130, 200, 160, 50, '#c08a4e'), s('rect', { x: 300, y: 130, width: 200, height: 160, fill: A.mat.wood('#c08a4e') }), s('path', { d: 'M386,130 h28 v160 h-28 Z', fill: '#fff', opacity: .25 }), tx(400, 232, '?', { sz: 80, c: '#fff' }), tx(410, 372, '그림이 잠겨 있어요. 방정식으로 답을 구해요.', { sz: 22, ol: 1 })); M.clear(read); return; }
        cast.show && cast.show(x); S().draw(g, p, x); const [l, r] = S().lr(p, x), eq = Math.abs(l - r) < 1e-9, ap = (v) => (Math.abs(v * 100 - Math.round(v * 100)) > 1e-9 ? '약 ' : '') + f1(v) + S().u; M.clear(read).append(readRow(S().lab[0], ap(l)), readRow(S().lab[1], ap(r)), h('div', null, h('span', null, '두 값을 비교하면'), h('b', { class: eq ? 'm3-g' : 'm3-a' }, eq ? '같아요!' : '달라요'))); clearTimeout(tm); if (eq) tm = setTimeout(() => { if (svg.isConnected) cast.win(svg, p); }, 350); };
      const start = (lock) => { locked = lock; const old = p; do p = S().gen(); while (old && JSON.stringify(old) === JSON.stringify(p)); x = p.min || 1; solved = false; shown = false; story.innerHTML = S().story(p); pic(); steps(); };
      const steps = () => {
        M.clear(side); let ans = 1; const sl = M.slider({ label: S().slab, min: p.min || 1, max: p.max, value: x, fmt: (v) => S().ans(v).replace(' 뒤', ''), onInput: (v) => { x = v; pic(); } });
        if (!locked) side.append(h('div', { class: 'm3-ask' }, '① 어림하기: x를 움직여 두 값이 같아지는 때를 찾아요.'), sl.el);
        const sb = h('div', { class: 'm3-side' });
        side.append(ask({ q: (locked ? '① ' : '② ') + '구하려는 것을 x로 놓으면 알맞은 방정식은? <small>(x: ' + S().xis + ')</small>', c: S().eqs(p), one: true, why: [0, '이야기의 순서대로 식을 읽어 봐요. 문제의 뜻과 맞나요?', '서로 같은 두 양이 무엇인지 다시 찾아봐요.'], cheer: '방정식을 세웠어요!',
          good: () => {
            const lines = () => h('div', { class: 'm3-ex', html: '<b>풀이</b> ' + S().lines(p).join('<br>') + '<br>따라서 답은 <b>' + S().ans(p.x) + '</b>' });
            const more = () => h('div', { class: 'm3-act' }, M.btn('새 숫자로 도전 (그림 잠금)', () => start(true), 'primary'));
            if (!locked) { sb.append(lines(), h('div', { class: 'm3-find' }, '어림한 값과 같은가요? 방정식을 풀면 하나씩 넣어 보지 않아도 답을 바로 알 수 있어요.'), more()); return; }
            const msg = h('div'), st = M.stepperNum({ label: 'x의 값', min: 1, max: 20, value: 1, onChange: (v) => { ans = v; } });
            sb.append(h('div', { class: 'm3-ask' }, '② 방정식을 풀고 답을 확인해요.'), st.el, h('div', { class: 'm3-act' }, M.btn('그림으로 확인하기', () => { if (solved) return; x = Math.max(p.min || 1, Math.min(ans, p.max)); shown = true; pic(); if (ans === p.x) { solved = true; M.cheer('문제 해결!'); M.clear(msg).append(lines(), more()); } else { M.cheer('두 값이 달라요', 'bad'); M.clear(msg).append(h('div', { class: 'm3-hint' }, 'x에 ' + jo(ans, '을', '를') + ' 넣으면 두 값이 같지 않아요. 이항할 때 부호를 살펴봐요.')); } }, 'primary')), msg);
          } }), sb);
      };
      segB.append(M.seg(SITS.map((x0, i) => ({ label: x0.name, value: i })), 0, (v) => { si = v; p = null; start(false); }));
      el.append(h('div', { class: 'm3-side' }, h('div', { class: 'm3-modes', style: { margin: 0 } }, segB), story, h('div', { class: 'm3-wrap' }, h('div', { class: 'm3-side' }, h('div', { class: 'svgbox' }, svg), read), side))); start(false);
    },
  });

  /* ================= 9. 보스 퀴즈 ================= */
  M.reg('g1u3a9', {
    unit: U, sec: 5, order: 1, page: 102, kind: 'quiz', title: 'Ⅲ단원 보스 퀴즈: x의 정체를 밝혀라',
    scene: { icon: '★', tag: '마지막 관문', html: '문자로 나타내기, 식의 값, 일차식의 계산, 등식의 성질, 방정식의 풀이와 활용까지. <b>모르는 수 x</b>의 정체를 밝힐 마지막 문제들이에요.', q: '열두 문제를 한 번에 맞힐 수 있을까?' },
    concept: '<p><b>식의 값</b>: 음수를 대입할 때는 괄호를 써요.</p><p><b>일차식의 계산</b>: 괄호를 풀고 동류항끼리 모아요.</p><p><b>일차방정식의 풀이</b>: 괄호 풀기 → 계수를 정수로 고치기 → 이항하기 → x의 계수로 나누기</p>',
    notes: { ask: ['틀린 보기는 어떤 실수를 하면 나오는 답일까요?', '구한 해를 어떻게 확인할 수 있을까요?'], err: ['괄호 앞의 −를 첫 항에만 적용함', '이항할 때 부호를 바꾸지 않음'], min: 15 },
    mount(el) {
      el.append(M.quiz([
        { q: 'a × (−4) × b × a를 곱셈 기호를 생략하여 바르게 나타낸 것은?', choices: ['−4ab', 'a<sup>2</sup>b − 4', '−4a<sup>2</sup>b', '−8ab'], a: 2, ex: '수를 맨 앞에 쓰고, 두 번 곱한 a는 a<sup>2</sup>으로 써요.' },
        { q: '한 자루에 700원인 연필 x자루를 사고 5000원을 냈을 때, 거스름돈을 나타낸 식은?', choices: ['(5000 − 700x)원', '(700x − 5000)원', '(5000 − 700 + x)원', '4300x원'], a: 0, ex: '연필값은 700x원이므로 거스름돈은 (5000 − 700x)원이에요.' },
        { q: 'x = −3일 때, x<sup>2</sup> − 2x의 값은?', choices: ['−15', '−3', '3', '15'], a: 3, ex: '(−3)<sup>2</sup> − 2 × (−3) = 9 + 6 = 15' },
        { q: '다항식 −4x + y − 7에 대한 설명으로 옳은 것은?', choices: ['x의 계수는 4이다.', '상수항은 −7이다.', 'y의 계수는 0이다.', '항은 모두 2개이다.'], a: 1, ex: 'x의 계수는 −4, y의 계수는 1, 상수항은 −7이고 항은 3개예요.' },
        { q: '(12x − 8) ÷ (−4)를 계산하면?', choices: ['−3x − 2', '−3x − 8', '−3x + 2', '3x − 2'], a: 2, ex: '두 항을 모두 −4로 나눠요. 12x ÷ (−4) = −3x, −8 ÷ (−4) = 2' },
        { q: '다음 중 동류항끼리 짝지은 것은?', choices: ['5a와 −2a', '3x와 3x<sup>2</sup>', '4a와 4b', '7과 7y'], a: 0, ex: '문자와 차수가 모두 같아야 동류항이에요. 5a와 −2a만 문자와 차수가 같아요.' },
        { q: '(5x − 2) − 2(3x − 4)를 계산하면?', choices: ['−x − 10', '−x − 6', '11x + 6', '−x + 6'], a: 3, ex: '5x − 2 − 6x + 8 = −x + 6' },
        { q: '다음 중 x에 대한 항등식은?', choices: ['3x + 1 = 7', '2(x + 3) = 2x + 6', 'x + 4 = 4x', '5x − x = 5'], a: 1, ex: '좌변을 정리하면 2x + 6으로 우변과 같아서, x의 값이 무엇이든 참이에요.' },
        { q: '등식 7x − 3 = 2x + 12에서 −3과 2x를 각각 이항한 것은?', choices: ['7x − 2x = 12 + 3', '7x + 2x = 12 − 3', '7x − 2x = 12 − 3', '7x + 2x = 12 + 3'], a: 0, ex: '−3은 +3으로, 2x는 −2x로 부호를 바꾸어 옮겨요.' },
        { q: '일차방정식 3(x − 2) = 5x + 4의 해는?', choices: ['x = 5', 'x = 1', 'x = −5', 'x = −3'], a: 2, ex: '3x − 6 = 5x + 4, −2x = 10이므로 x = −5' },
        { q: '일차방정식 0.2x + 1 = 0.5x − 0.8의 해는?', choices: ['x = 2', 'x = −6', 'x = 0.6', 'x = 6'], a: 3, ex: '양변에 10을 곱하면 2x + 10 = 5x − 8, −3x = −18이므로 x = 6' },
        { q: '사탕을 한 명에게 4개씩 주면 6개가 남고, 5개씩 주면 3개가 모자라요. 학생은 몇 명일까요?', choices: ['3명', '9명', '6명', '12명'], a: 1, ex: '학생 수를 x로 놓으면 4x + 6 = 5x − 3이에요. −x = −9이므로 x = 9' },
      ]));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  M.genBank[U] = [
    () => { const x = -R(2, 6), a = R(2, 7), b = R(1, 12); return { q: 'x = ' + mn(x) + '일 때, ' + a + 'x + ' + b + '의 값은?', n: a * x + b }; },
    () => { const x = -R(2, 6), a = R(2, 5); return { q: 'x = ' + mn(x) + '일 때, x<sup>2</sup> − ' + a + 'x의 값은?', n: x * x - a * x }; },
    () => { const k = -R(2, 6), a = R(2, 6), b = nz(-8, 8); return { q: '다음을 계산한 식에서 상수항은?<br>' + mn(k) + '(' + lin(a, b) + ')', n: k * b }; },
    () => { let a, b, c, d; do { a = R(2, 9); b = nz(-9, 9); c = R(2, 9); d = nz(-9, 9); } while (a === c); return { q: '다음을 계산한 식에서 x의 계수는?<br>(' + lin(a, b) + ') − (' + lin(c, d) + ')', n: a - c }; },
    () => { const p = R(2, 4), q = R(2, 4), a = R(1, 5), b = R(1, 5), c = R(1, 5), d = R(1, 6); return { q: '다음을 계산한 식에서 상수항은?<br>' + p + '(' + lin(a, b) + ') − ' + q + '(' + lin(c, -d) + ')', n: p * b + q * d }; },
    () => { const [a, b, c, d, x] = EQG.pickB(); return { q: '일차방정식 ' + lin(a, b) + ' = ' + lin(c, d) + '의 해는 x = □예요. □에 알맞은 수는?', n: x }; },
    () => { const o = EQG.par(); return { q: '일차방정식 ' + o.q + '의 해는 x = □예요. □에 알맞은 수는?', n: o.x }; },
    () => { const p = SITS[2].gen(); return { q: '귤을 한 명에게 ' + p.a + '개씩 주면 ' + p.r + '개가 남고, ' + p.b + '개씩 주면 ' + p.t + '개가 모자라요. 학생은 몇 명일까요?', n: p.x }; },
  ];
  M.detectCases.push(
    [U, 'x = −2일 때, x<sup>2</sup> + 3x의 값 구하기', ['= −2<sup>2</sup> + 3 × (−2)', '= −4 − 6', '= −10'], 0, '음수를 대입할 때는 괄호를 써야 해요. x<sup>2</sup>은 (−2)<sup>2</sup> = 4예요.', '(−2)<sup>2</sup> + 3 × (−2) = 4 − 6 = −2'],
    [U, '(4x + 3) − (6x − 5)를 계산하기', ['= 4x + 3 − 6x − 5', '= 4x − 6x + 3 − 5', '= −2x − 2'], 0, '괄호 앞이 −이면 괄호 안의 모든 항의 부호를 바꿔야 해요. −5는 +5가 돼요.', '4x + 3 − 6x + 5 = −2x + 8'],
    [U, '일차방정식 ' + fr(1, 2) + 'x + 3 = ' + fr(1, 3) + 'x + 5 풀기', ['양변에 6을 곱하면 3x + 18 = 2x + 30', '3x − 2x = 30 − 18', 'x = 12'], -1, '정수인 항에도 6을 곱했고, 이항한 항의 부호도 바르게 바꾸었어요. 모두 맞아요.', 'x = 12'],
    [U, '일차방정식 2x − 9 = 5x + 6 풀기', ['2x − 5x = 6 + 9', '−3x = 15', 'x = 5'], 2, '양변을 −3으로 나눠야 해요. 15 ÷ (−3) = −5예요.', '−3x = 15이므로 x = −5']);
  M.raidBank.push(
    [U, 'x × 5 − y ÷ 3을 기호를 생략하여 나타내면?', [fr('5x − y', 3), '5x − ' + fr('y', 3), '5x − 3y', 'x<sup>5</sup> − ' + fr('y', 3)], 1],
    [U, '−3(2a − 5)를 계산하면?', ['−6a − 15', '−6a − 5', '6a + 15', '−6a + 15'], 3],
    [U, '(x + 8) − (4x − 1)을 계산하면?', ['−3x + 9', '−3x + 7', '5x + 7', '3x + 9'], 0],
    [U, '일차방정식 6x + 7 = 2x − 5의 해는?', ['x = 3', 'x = ' + fr(1, 2), 'x = −3', 'x = −12'], 2]);
  M.gradeTasks.push({ u: U, q: '구슬을 한 상자에 6개씩 담으면 4개가 남고, 8개씩 담으면 마지막 상자까지 모두 채우는 데 10개가 모자란다. 상자의 수와 구슬의 수를 구하는 풀이 과정과 답을 쓰시오.', a: ['상자의 수를 x로 놓으면', '6x + 4 = 8x − 10', '6x − 8x = −10 − 4, −2x = −14, x = 7', '구슬의 수는 6 × 7 = 42', '답: 상자 7개, 구슬 42개'],
    c: [['미지수를 정하고 방정식을 바르게 세웠다', 2, 1, '남는 4개는 더하고 모자라는 10개는 빼서 구슬의 수가 같다는 식을 세웠어요.'], ['일차방정식을 바르게 풀었다', 2, 1, '이항할 때 부호를 바꾸어 x = 7을 바르게 구했어요.'], ['구슬의 수를 바르게 구했다', 1, 0, '남는 구슬 4개를 더하지 않았어요. 6 × 7 + 4 = 46(개)예요.']] });
})();
