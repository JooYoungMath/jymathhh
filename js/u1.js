/* Ⅰ. 실수와 그 계산: 생활 속 장면에서 개념이 드러나는 활동 */
(function () {
  const { h, s, r, fr } = M;
  const U = 'u1';
  const INK = '#112135', GOLD = '#a8742c', GREEN = '#12a36d', RED = '#c9483a', BLUE = '#2f6fed', SOIL = '#b98a52';
  /* 입체감: 아래·오른쪽으로 드리운 두께(립)와 위·오른쪽으로 보이는 윗면/옆면 */
  const D3 = M.d3, dk = (c, k) => M.mixColor(c, '#000000', k), lt = (c, k) => M.mixColor(c, '#ffffff', k);
  const lipR = (x, y, w, hh, t) => `M${x + w},${y} l${t},${t} v${hh} l${-t},${-t} Z`;
  const lipB = (x, y, w, hh, t) => `M${x},${y + hh} h${w} l${t},${t} h${-w} Z`;
  const topF = (x, y, w, d) => `M${x},${y} l${d},${-d * 0.6} h${w} l${-d},${d * 0.6} Z`;
  const sideF = (x, y, hh, d) => `M${x},${y} l${d},${-d * 0.6} v${hh} l${-d},${d * 0.6} Z`;
  /* 두께 있는 판(타일·막대·표지): 아래·오른쪽 립 + 윗면 음영 */
  const slab = (x, y, w, hh, t, c, at = {}) => {
    const g = s('g');
    g.append(s('path', { d: lipR(x, y, w, hh, t), fill: dk(c, .32) }), s('path', { d: lipB(x, y, w, hh, t), fill: dk(c, .2) }),
      s('rect', Object.assign({ x, y, width: w, height: hh, fill: D3.face(c) }, at)));
    if (at.gloss !== false) g.append(s('rect', { x, y, width: w, height: hh / 2, rx: at.rx || 0, fill: 'url(#jm-gloss)', 'pointer-events': 'none' }));
    return g;
  };

  /* v24 그림: 흰 테 글자, 장면 속 친구 */
  const A0 = M.art, FL = { opacity: 1 };
  const HT = (x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 20, 'font-weight': 800, fill: o.c || INK, stroke: '#fff', 'stroke-width': o.w || 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', text: t });
  /* 친구 세우기: p.mood(자세, 표정)은 계속, p.glad()는 잠깐 기뻐하고 돌아온다 */
  const stand = (svg, name, x, y, hh, o = {}) => {
    const p = A0.PEOPLE[name]({ h: hh, ...o }), g = s('g', { transform: `translate(${x},${y})`, 'pointer-events': 'none' }, p); svg.append(g);
    let base = [o.pose || 'stand', o.face || 'smile'], t = 0;
    p.box = g; p.at = (a, b) => g.setAttribute('transform', `translate(${a},${b})`);
    p.mood = (ps, fc) => { clearTimeout(t); t = 0; if (base[0] === ps && base[1] === fc && !p.busy) return; p.busy = false; base = [ps, fc]; p.pose(ps); p.face(fc); };
    p.act = (ps, fc, ms = 1500) => { clearTimeout(t); p.busy = true; p.pose(ps); p.face(fc); t = setTimeout(() => { p.busy = false; p.pose(base[0]); p.face(base[1]); }, ms); };
    p.glad = (ms = 1600) => { p.act('cheer', 'happy', ms); if (!A0.quiet() && p.animate) p.animate([{ translate: '0 0' }, { translate: `0 ${-hh * .12}px`, easing: 'ease-in' }, { translate: '0 0' }], { duration: 420, iterations: 2, easing: 'ease-out' }); };
    return p;
  };
  /* 카드 양옆에서 함께 푸는 친구들 (고르기 게임) */
  const duo = (game, a, b) => {
    const card = game.querySelector('.bigcard'), mk = (n, look) => { const v = M.svg(130, 170, 'u1-kid'); v.dataset.noburst = '1'; const p = stand(v, n, 65, 160, 142, { look, pose: look > 0 ? 'think' : 'stand', face: 'think' }); p.v = v; return p; };
    const L = mk(a, .8), R = mk(b, -.8), row = h('div', { class: 'u1-duo' }); card.replaceWith(row); row.append(L.v, card, R.v);
    game.addEventListener('click', (e) => { if (!e.target.closest('.bin')) return; const f = game.querySelector('.fb'); if (!f || !f.firstElementChild) return; const good = !!f.querySelector('.g'); [L, R].forEach((p, i) => { if (good) { p.glad(); if (i) A0.burst(p.v, 65, 40, { kind: 'star', n: 6, spread: 60 }); } else p.act('stand', 'sad'); }); });
    return game;
  };

  M.addCss('u1', `
.u1-duo { display: flex; align-items: flex-end; justify-content: center; gap: 14px; width: 100%; }
.u1-kid { width: 118px !important; flex: 0 0 auto; overflow: visible; }
.u1-lcd .bigcard { border: 12px solid #46607a; border-bottom-width: 18px; border-radius: 26px; background: linear-gradient(165deg, #f2fbf2 0%, #d9eedd 48%, #c5e2cd 100%); box-shadow: inset 0 5px 12px rgba(20, 60, 40, .28), inset 0 -1px 0 #fff, 0 7px 0 #2c4157, 4px 16px 18px rgba(18, 42, 73, .3); color: #17352a; }
@media (max-width: 700px) { .u1-kid { width: 56px !important; } .u1-duo { gap: 2px; } .u1-lcd .bigcard { flex: 1 1 0; width: auto; padding: 16px 8px; font-size: 1.7rem !important; border-width: 8px; border-bottom-width: 12px; } }
.u1-tcard { width: 142px; min-height: 124px; justify-content: center; border: 0 !important; border-radius: 10px !important; background: radial-gradient(120% 90% at 22% 12%, rgba(255,255,255,.95), rgba(255,255,255,0) 46%), linear-gradient(150deg, #ffffff, var(--tc, #f3e4c8) 62%); box-shadow: inset 2px 2px 0 rgba(255,255,255,.95), inset -3px -4px 7px rgba(17,33,53,.13), 2px 5px 0 var(--td, #c7ab7c), 6px 13px 15px rgba(18,42,73,.24) !important; }
.u1-tcard:hover { box-shadow: inset 2px 2px 0 rgba(255,255,255,.95), inset -3px -4px 7px rgba(17,33,53,.1), 2px 7px 0 var(--td, #c7ab7c), 9px 20px 20px rgba(18,42,73,.26) !important; }
.u1-tcard:active { transform: translate(1px, 4px) !important; box-shadow: inset 2px 2px 0 #fff, 1px 1px 0 var(--td, #c7ab7c), 2px 4px 6px rgba(18,42,73,.24) !important; }
.u1-shelf { border: 0 !important; border-radius: 14px; padding: 18px 16px 30px !important; min-height: 118px; background: linear-gradient(180deg, rgba(64,36,12,.34), rgba(64,36,12,.06) 18px, rgba(255,255,255,0) 40%), linear-gradient(180deg, transparent calc(100% - 20px), #a8743f calc(100% - 20px), #d9a566 calc(100% - 17px), #b98049), repeating-linear-gradient(178deg, #f0d9b4 0 9px, #ead0a6 9px 11px, #f2ddbb 11px 23px, #e8cc9f 23px 24px); box-shadow: inset 0 0 0 5px #b98049, inset 0 0 0 6.5px rgba(255,255,255,.35), 4px 12px 20px rgba(18,42,73,.2); }
.u1-shelf .muted { color: #5c3d1c; font-weight: 700; } .u1-shelf .lt { color: #5c3d1c; }
.u1-shelf .slot { border: 0; border-radius: 9px; background: linear-gradient(150deg, #fff, #f6efe2); box-shadow: inset 2px 2px 0 #fff, inset -2px -3px 5px rgba(17,33,53,.1), 1px 4px 0 #cdbb9b, 5px 10px 10px rgba(50,28,8,.3); animation: u1set .5s cubic-bezier(.5,0,.7,1); }
@keyframes u1set { 0% { transform: translateY(-46px) rotate(-3deg); opacity: 0; } 55% { transform: translateY(0) scale(1.05,.92); opacity: 1; } 75% { transform: translateY(-6px) scale(.99,1.02); } 100% { transform: none; } }
@media (prefers-reduced-motion: reduce) { .u1-shelf .slot { animation: none; } }
.u1-read { font-size: 1.5rem; font-weight: 800; line-height: 1.5; }
.u1-read small { font-size: 1rem; color: var(--sub); font-weight: 600; margin-right: 6px; }
.u1-log { width: 100%; border-collapse: collapse; font-size: 1.05rem; background: #fff; }
.u1-log td, .u1-log th { border: 1px solid var(--line); padding: 4px 10px; text-align: center; }
.u1-log th { background: var(--soft); }
.u1-tcard { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 130px; }
.u1-tcard small { font-size: 1rem; color: var(--sub); font-weight: 700; }
.u1-tcard b { font-size: 1.9rem; }
.u1-chip { border: 2px solid var(--line); background: #fff; border-radius: 16px; padding: 10px 16px; cursor: pointer; font-size: 1.25rem; font-weight: 800; color: var(--ink); display: inline-flex; flex-direction: column; align-items: center; gap: 2px; }
.u1-chip small { font-size: .85rem; color: var(--sub); font-weight: 600; }
.u1-chip.on { border-color: #2c85cc; background: #eaf6fe; box-shadow: 0 4px 12px rgba(44,133,204,.2); }
.u1-cmp { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.u1-cmp > div { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 12px 16px; font-size: 1.15rem; }
.u1-cmp b.t { display: block; font-size: 1rem; color: var(--sub); margin-bottom: 4px; }
.u1-big { font-size: 2rem; font-weight: 800; }
@media (max-width: 700px) { .u1-cmp { grid-template-columns: 1fr; } .u1-read { font-size: 1.2rem; } }
`);

  /* =========================================================
     1. 정사각형 텃밭: 넓이 → 한 변 (제곱근의 뜻)
     ========================================================= */
  M.reg('u1a1', {
    unit: U, sec: 0, page: 12, kind: 'op', title: '정사각형 텃밭, 한 변은 몇 m?',
    scene: {
      icon: '♣', tag: '학교 옥상 텃밭',
      html: '반마다 옥상에 <b>정사각형 텃밭</b>을 하나씩 받았어요. 땅의 넓이는 정해져 있고, 울타리를 사려면 <b>한 변의 길이</b>를 알아야 해요.',
      q: '넓이가 2㎡인 정사각형 텃밭, 한 변을 자로 딱 맞게 잴 수 있을까?',
    },
    concept: `<p>제곱해서 <b>a</b>가 되는 수를 <b>a의 제곱근</b>이라고 해요. 양수 a의 제곱근은 <b>${r('a')}</b>와 <b>−${r('a')}</b> 두 개예요. (길이는 음수가 될 수 없어서 텃밭 한 변은 ${r('a')}만 써요.)</p>
      <p>넓이가 a인 정사각형의 한 변이 바로 ${r('a')}예요. 넓이 9, 16처럼 딱 떨어지면 ${r(9)} = 3, ${r(16)} = 4지만, 넓이 2의 한 변 ${r(2)} = 1.41421356…은 아무리 자를 정밀하게 해도 끝나지 않아요.</p>`,
    mount(el) {
      let A = 2, step = 0.1, side = 1, lo = 0, hi = null; const log = [];
      const UNIT = 86, O = 34, SZ = 500, VW = 650;
      const svg = M.svg(VW, SZ);
      const BW = 5 * UNIT, BY0 = SZ - O - BW;
      /* 옥상 바닥과 나무틀을 두른 잔디 (한 번만) */
      svg.append(s('rect', { x: 0, y: 0, width: VW, height: SZ, fill: D3.face('#e3ebf1'), ...FL }), s('path', { d: Array.from({ length: 7 }, (_, i) => `M0,${i * 84 + 36} H${VW}`).join(' ') + Array.from({ length: 7 }, (_, i) => `M${i * 110 + 20},0 V${SZ}`).join(' '), fill: 'none', stroke: '#b9c8d4', 'stroke-width': 2, 'stroke-opacity': .7 }), s('rect', { x: 0, y: 0, width: VW, height: SZ, fill: 'url(#ja-vig)', ...FL }),
        s('rect', { x: O - 9, y: BY0 - 9, width: BW + 18, height: BW + 18, rx: 7, fill: A0.mat.wood('#cf9d63'), filter: 'url(#jm-sh-lg)' }),
        s('rect', { x: O, y: BY0, width: BW, height: BW, fill: M.art.mat.grass('#d9efcb'), ...FL }), s('path', { d: `M${O + 3},${SZ - O} V${BY0 + 3} H${O + BW}`, fill: 'none', stroke: '#3d5a2c', 'stroke-opacity': .24, 'stroke-width': 7 }));
      for (let i = 0; i <= 5; i++) {
        svg.append(s('line', { x1: O + i * UNIT, y1: SZ - O, x2: O + i * UNIT, y2: SZ - O - 5 * UNIT, stroke: '#a9cf95' }));
        svg.append(s('line', { x1: O, y1: SZ - O - i * UNIT, x2: O + 5 * UNIT, y2: SZ - O - i * UNIT, stroke: '#a9cf95' }));
        svg.append(HT(O + i * UNIT, SZ - O + 27, i + ' m', { sz: 16, c: '#3a4e6a' }));
      }
      const sq = s('rect', { x: O, fill: A0.mat.soil(SOIL), stroke: '#8a5a2b', 'stroke-width': 5, ...FL });
      const posts = s('path', { fill: D3.ball('#e0b27a'), stroke: '#6b4520', 'stroke-width': 1.2, ...FL });
      const bedSh = s('rect', { x: O, fill: '#122a49', opacity: .22, filter: 'url(#jm-blur)' });
      const bedR = s('path', { fill: '#6b4520', opacity: 1 }), bedB = s('path', { fill: '#8a5a2b', opacity: 1 });
      const sprouts = s('g');
      const lbl = HT(0, 0, '', { sz: 22 });
      const albl = HT(0, 0, '', { sz: 23, c: '#4a2f14' });
      svg.append(bedSh, bedR, bedB, sq, sprouts, posts, lbl, albl);
      const kid = stand(svg, 'seoa', 562, SZ - 26, 178, { look: -.8, pose: 'hold' });
      let spKey = '', spN = 0, won = false;
      const readSide = h('div', { class: 'u1-read' });
      const readArea = h('div', { class: 'u1-read' });
      const cmp = h('div', { class: 'big' });
      const range = h('div', { class: 'big' });
      const logBox = h('div');
      const reveal = h('div', { class: 'infobox', style: { display: 'none', fontSize: '1.15rem' } });
      const sl = M.slider({ label: '울타리 한 변', min: 0, max: 4.5, step: 0.1, value: 1, fmt: (v) => M.num(v, 3) + ' m', onInput: (v) => { side = v; upd(true); } });
      const nudge = (d) => { side = Math.max(0, Math.min(4.5, +(side + d).toFixed(3))); sl.set(side); upd(true); };
      function upd(record) {
        const px = side * UNIT, a2 = side * side;
        sq.setAttribute('y', SZ - O - px); sq.setAttribute('width', px); sq.setAttribute('height', px);
        const bt = px > 0 ? 9 : 0;
        bedR.setAttribute('d', lipR(O, SZ - O - px, px, px, bt)); bedB.setAttribute('d', lipB(O, SZ - O - px, px, px, bt));
        bedSh.setAttribute('x', O + 10); bedSh.setAttribute('y', SZ - O - px + 12); bedSh.setAttribute('width', px); bedSh.setAttribute('height', px);
        const nS = Math.floor(side + 1e-9), mid = (i) => px > 90 && Math.abs(i + .5 - side / 2) < .46, sk = nS + '/' + [0, 1, 2, 3].map(mid).join();
        if (sk !== spKey) {
          M.clear(sprouts); for (let i = 0; i < nS; i++) for (let j = 0; j < nS; j++) { if (mid(i) && mid(j)) continue; const b = A0.bush(O + i * UNIT + UNIT / 2, SZ - O - j * UNIT - UNIT / 2 + 11, .78, (i + j) % 2 ? '#74c25f' : '#5fb158'); sprouts.append(b); if (record && nS > spN && (i === nS - 1 || j === nS - 1)) A0.pop(b); }
          spKey = sk; spN = nS;
        }
        let pd = ''; const pin = (x, y) => { pd += `M${x - 5},${y} a5,5 0 1 0 10,0 a5,5 0 1 0 -10,0 Z`; }; if (px > 14) { for (let i = 0; i <= nS; i++) { const q = i * UNIT; pin(O + q, SZ - O); pin(O + q, SZ - O - px); pin(O, SZ - O - q); pin(O + px, SZ - O - q); } pin(O + px, SZ - O - px); }
        posts.setAttribute('d', pd);
        lbl.setAttribute('x', O + px / 2); lbl.setAttribute('y', SZ - O - px - 10); lbl.textContent = M.num(side, 3) + ' m';
        albl.setAttribute('x', O + px / 2); albl.setAttribute('y', SZ - O - px / 2 + 8); albl.textContent = px > 90 ? M.num(a2, 6) + '㎡' : '';
        readSide.innerHTML = `<small>한 변</small>${M.num(side, 3)} m`;
        readArea.innerHTML = `<small>넓이</small>${M.num(side, 3)}² = <span style="color:${GOLD}">${M.num(a2, 6)}㎡</span>`;
        const eps = 1e-9; let state;
        const exact = Math.abs(a2 - A) < eps; if (!exact) { won = false; kid.mood(a2 < A ? 'hold' : 'think', a2 < A ? 'smile' : 'wow'); }
        if (exact) { state = '딱 맞음'; cmp.innerHTML = `<span class="tag g">딱 맞아요!</span> 한 변 ${M.num(side, 3)} m`; if (record) { M.cheer(`한 변 = ${M.num(side, 3)} m`); if (!won) { won = true; kid.glad(2200); A0.win(svg, O + px / 2, SZ - O - px / 2, { r: px * .6 }); } } }
        else if (a2 < A) { state = '모자람'; cmp.innerHTML = `<span class="tag">땅이 ${M.num(A - a2, 6)}㎡ 남아요</span> 조금 늘려 봐요`; lo = Math.max(lo, side); }
        else { state = '넘침'; cmp.innerHTML = `<span class="tag r">땅을 ${M.num(a2 - A, 6)}㎡ 넘어요</span> 조금 줄여 봐요`; hi = hi == null ? side : Math.min(hi, side); }
        const sqrtA = Math.sqrt(A);
        range.innerHTML = Number.isInteger(sqrtA) ? '' : `한 변은 <span style="color:${GREEN}">${M.num(lo, 3)} m</span>보다 길고 <span style="color:${RED}">${hi != null ? M.num(hi, 3) + ' m' : '?'}</span>보다 짧아요`;
        if (record && side > 0) {
          if (!log.length || log[0].side !== side) log.unshift({ side, a2, state });
          if (log.length > 5) log.pop();
          M.clear(logBox).append(h('table', { class: 'u1-log' }, h('tr', null, h('th', null, '재 본 한 변'), h('th', null, '넓이'), h('th', null, '결과')),
            log.map((x) => h('tr', null, h('td', null, M.num(x.side, 3) + ' m'), h('td', null, M.num(x.a2, 6) + '㎡'), h('td', { style: { color: x.state === '넘침' ? RED : x.state === '모자람' ? GREEN : GOLD, fontWeight: 800 } }, x.state)))));
        }
      }
      const setStep = (st) => { step = st; sl.input.step = st; };
      const setA = (a) => { A = a; lo = 0; hi = null; log.length = 0; M.clear(logBox); reveal.style.display = 'none'; upd(false); };
      const showReveal = () => {
        const v = Math.sqrt(A);
        reveal.style.display = 'block'; kid.act('up', Number.isInteger(v) ? 'happy' : 'wow', 2400);
        reveal.innerHTML = Number.isInteger(v)
          ? `넓이 ${A}㎡ → 한 변 <b>${v} m</b>. 제곱해서 ${A}이 되는 수는 ${v}와 −${v} 두 개지만, 길이는 ${v} m 하나예요. 기호로 ${r(A)} = ${v}.`
          : `계산기의 √ 버튼: <b>${v.toFixed(10)}…</b><br>소수점 아래가 끝없이 이어지고, 같은 숫자 묶음이 되풀이되지도 않아요. 그래서 이 길이를 그냥 <b>${r(A)} m</b>라고 써요.<br>제곱해서 ${A}이 되는 수는 ${r(A)}와 −${r(A)} 두 개예요.`;
      };
      el.append(
        h('div', { class: 'ctrls' }, h('b', null, '우리 반 텃밭 넓이'), M.seg([9, 16, 2, 5, 10].map((v) => ({ label: v + '㎡', value: v })), 2, setA)),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '640px' } }, svg),
          h('div', { class: 'col' },
            readSide, readArea, cmp, range,
            sl.el,
            h('div', { class: 'ctrls' }, h('b', null, '자의 눈금'), M.seg([{ label: '0.1 m', value: 0.1 }, { label: '0.01 m', value: 0.01 }, { label: '0.001 m', value: 0.001 }], 0.1, setStep)),
            h('div', { class: 'ctrls' }, M.btn('− 한 눈금', () => nudge(-step)), M.btn('+ 한 눈금', () => nudge(step)), M.btn('계산기로 확인', showReveal, 'primary')),
            logBox, reveal)));
      upd(false);
    },
  });

  /* =========================================================
     2. 타일 가게 진열: 제곱근의 대소 관계
     ========================================================= */
  const TA = (n) => ({ label: '넓이', show: M.num(n, 3) + '㎡', side: r(M.num(n, 3)), sideT: '√' + M.num(n, 3), v: Math.sqrt(n), area: n });
  const TS = (x) => ({ label: '한 변', show: M.num(x, 3) + ' m', side: M.num(x, 3), sideT: M.num(x, 3), v: x, area: x * x });
  const tileRounds = [
    [TA(3), TS(2), TA(7), TS(3), TA(10), TS(1)],
    [TA(15), TS(4), TA(17), TS(3.5), TA(14), TA(20)],
    [TA(0.5), TS(0.5), TA(0.3), TS(0.6), TA(0.04), TS(0.8)],
  ];
  M.reg('u1a2', {
    unit: U, sec: 1, page: 16, kind: 'game', title: '타일 가게: 한 변이 짧은 순서로 진열하기',
    scene: {
      icon: '■', tag: '타일 가게',
      html: '정사각형 타일에 붙은 가격표가 제각각이에요. 어떤 건 <b>넓이</b>로, 어떤 건 <b>한 변의 길이</b>로 적혀 있어요. 사장님은 한 변이 짧은 것부터 진열하고 싶대요.',
      q: '넓이로 적힌 타일과 한 변으로 적힌 타일, 어떻게 비교할까?',
    },
    concept: `<p>정사각형은 넓이가 클수록 한 변도 길어요. 그래서 a, b가 양수일 때 <b>a &lt; b 이면 ${r('a')} &lt; ${r('b')}</b>예요.</p>
      <p>정수와 비교할 때는 정수도 넓이로 바꿔 봐요. 한 변 3 m = 넓이 9㎡ 이므로 ${r(8)} &lt; 3 &lt; ${r(10)}. 0보다 크고 1보다 작은 수는 양의 제곱근이 원래 수보다 커요. 예) ${r('0.04')} = 0.2</p>`,
    mount(el) {
      let ri = 0, next = 0, miss = 0, order = [];
      const info = h('div', { class: 'ctrls' });
      const cards = h('div', { class: 'cards' });
      const slots = h('div', { class: 'slots u1-shelf' });
      const TC = [['#f3dcae', '#c9a765'], ['#f5cfb4', '#cc9168'], ['#d6e6bd', '#9db879'], ['#bfe3da', '#7fb5a8'], ['#cfdcf7', '#93a9d6'], ['#f3d3dc', '#cc97a6']];
      const pic = h('div', { class: 'svgbox', style: { display: 'none', marginTop: '14px' } });
      function load(i) {
        ri = i; next = 0; miss = 0;
        const set = tileRounds[ri];
        order = set.slice().sort((a, b) => a.v - b.v);
        M.clear(cards); M.clear(slots); pic.style.display = 'none';
        slots.append(h('span', { class: 'muted' }, '한 변이 가장 짧은 타일부터 차례로 눌러 진열해요'));
        M.shuffle(set).forEach((it, i) => {
          const c = h('button', { class: 'ncard u1-tcard', onclick: () => pick(it, c) }, h('small', null, it.label), h('b', null, it.show));
          c.style.setProperty('--tc', TC[i % 6][0]); c.style.setProperty('--td', TC[i % 6][1]);
          cards.append(c);
        });
        drawInfo();
      }
      function drawInfo() { M.clear(info).append(M.seg(tileRounds.map((_, i) => ({ label: `${i + 1}번 진열대`, value: i })), ri, load), h('span', { class: 'tag' }, `다시 놓기 ${miss}번`)); }
      function pick(it, c) {
        if (it !== order[next]) { miss++; M.shake(c); M.cheer('더 작은 타일이 있어요', 'bad'); drawInfo(); return; }
        if (next === 0) M.clear(slots);
        if (next > 0) slots.append(h('span', { class: 'lt' }, '<'));
        slots.append(h('div', { class: 'slot', html: `${it.side} m<small>넓이 ${M.num(it.area, 4)}㎡ · 한 변 ≈ ${M.num(it.v, 3)} m</small>` }));
        c.classList.add('used'); next++;
        if (next === order.length) { M.cheer(miss === 0 ? '완벽한 진열!' : '진열 완성!'); drawPic(); }
      }
      function drawPic() {
        const W = 940, H = 340, maxV = order[order.length - 1].v, k = 284 / maxV, X0 = 34, Y0 = 318;
        const cols = ['#e9c27a', '#e0975c', '#d97a62', '#b5c48e', '#7cc8b2', '#a9bfea'];
        const svg = M.svg(W, H), gs = [];
        svg.append(A0.scene('room', { w: W, h: H, ground: 298, window: false, wall: '#e8f2f9' }), A0.shadow(X0 + 150, Y0 + 5, 170));
        order.slice().reverse().forEach((it, j) => {
          const i = order.length - 1 - j, sz = it.v * k, g = slab(X0, Y0 - sz, sz, sz, 7, cols[i], { stroke: lt(cols[i], .55), 'stroke-width': 1.6, rx: 2 });
          g.append(s('path', { d: `M${X0 + 5},${Y0 - 6} V${Y0 - sz + 5} H${X0 + sz - 6}`, fill: 'none', stroke: '#fff', 'stroke-opacity': .7, 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
          svg.append(g); gs.push(g);
        });
        order.forEach((it, i) => {
          const y = 40 + i * 42;
          svg.append(D3.box(386, y - 22, 26, 26, 8, cols[i]), HT(432, y, `넓이 ${M.num(it.area, 4)}㎡  →  한 변 ${it.sideT} m`, { a: 'start', sz: 22 }));
        });
        svg.append(HT(386, H - 12, '넓이 순서와 한 변의 길이 순서가 똑같아요', { a: 'start', sz: 19, c: '#3a4e6a' }));
        const boss = stand(svg, 'doyun', 868, 326, 176, { look: -.7, face: 'happy' });
        requestAnimationFrame(() => { gs.forEach((g, i) => A0.drop(g, { h: 70, delay: i * 110 })); setTimeout(() => { if (svg.isConnected) { boss.glad(); A0.burst(svg, 868, 110, { kind: 'star', n: 9, spread: 80 }); } }, A0.quiet() ? 0 : 900); });
        M.clear(pic).append(svg); pic.style.display = 'block';
      }
      el.append(info, h('div', { style: { margin: '16px 0' } }, cards), slots, pic);
      load(0);
    },
  });

  /* =========================================================
     3. 버스 정류장 광장: √a² = |a|
     ========================================================= */
  M.reg('u1a3', {
    unit: U, sec: 1, page: 17, kind: 'op', title: '정류장까지의 거리와 √a²',
    scene: {
      icon: '◎', tag: '버스 정류장',
      html: '정류장을 0으로 두고 동쪽은 +, 서쪽은 −로 친구의 위치를 적어요. 친구와 정류장 사이를 한 변으로 하는 <b>정사각형 광장</b>을 만들고, 광장의 넓이에서 다시 한 변을 구해 봐요.',
      q: '위치가 −3인 친구, 광장의 한 변은 −3 m일까?',
    },
    concept: `<p>위치 a를 제곱하면 광장의 넓이 a²이 되고, 넓이의 제곱근은 한 변, 곧 <b>거리</b>예요. 거리는 음수가 될 수 없어요.</p>
      <p><b>${r('a²')} = |a|</b> : a ≥ 0 이면 ${r('a²')} = a, a &lt; 0 이면 ${r('a²')} = <b>−a</b> (음수에 −를 붙여 양수로)</p>
      <p>반대로 (${r('a')})² = a (a ≥ 0)예요. 한 변이 ${r('a')}인 정사각형의 넓이는 a니까요.</p>`,
    mount(el) {
      let a = -3; const rows = [];
      const W = 900, H = 384, BY = 312, UN = 54, X = (v) => W / 2 + v * UN;
      const svg = M.svg(W, H), sc = A0.scene('city', { w: W, h: H, ground: BY - 5, seed: 6, clouds: 3 }); sc.setAttribute('opacity', .62);
      svg.append(sc, A0.tree(58, BY - 4, .95), A0.tree(846, BY - 4, 1.05), A0.lamp(790, BY - 4, 1), s('rect', { x: 0, y: BY - 5, width: W, height: H - BY + 5, fill: D3.face('#cfdbe4'), ...FL }), s('rect', { x: 0, y: BY - 5, width: W, height: 9, fill: '#fff', 'fill-opacity': .5, ...FL }));
      svg.append(s('rect', { x: 14, y: BY + 5, width: W - 28, height: 7, rx: 3, fill: '#6c8296', 'fill-opacity': .5, ...FL }), s('rect', { x: 14, y: BY - 7, width: W - 28, height: 14, rx: 7, fill: D3.face('#b9d6ea'), ...FL }));
      svg.append(s('line', { x1: 14, y1: BY, x2: W - 14, y2: BY, stroke: '#3a4e6a', 'stroke-width': 3 }));
      for (let k = -8; k <= 8; k++) svg.append(s('line', { x1: X(k), y1: BY - 7, x2: X(k), y2: BY + 7, stroke: '#3a4e6a', 'stroke-width': 2 }), HT(X(k), BY + 30, M.minus(k), { sz: 17, c: '#3a4e6a', w: 4 }));
      svg.append(HT(20, BY + 58, '◀ 서쪽 (−)', { a: 'start', sz: 18, c: '#3a4e6a' }), HT(W - 20, BY + 58, '동쪽 (+) ▶', { a: 'end', sz: 18, c: '#3a4e6a' }));
      const pave = s('path', { fill: 'none', stroke: '#fff6dc', 'stroke-width': 2, 'stroke-opacity': .9, 'pointer-events': 'none' });
      const sq = s('rect', { fill: D3.face('#efcf86'), 'fill-opacity': .86, stroke: GOLD, 'stroke-width': 3, ...FL });
      const sqTop = s('path', { fill: '#f9eac4', stroke: GOLD, 'stroke-width': 1.2, opacity: 1 }), sqSide = s('path', { fill: '#c99a45', stroke: GOLD, 'stroke-width': 1.2, opacity: 1 });
      const sideT = HT(0, 0, '', { sz: 22, c: '#8a5a12' }), areaT = HT(0, 0, '', { sz: 23 });
      /* 정류장: 기둥은 0에, 표지는 광장 반대쪽으로 */
      const plate = s('g', null, s('rect', { x: 0, y: -122, width: 62, height: 34, rx: 6, fill: D3.face('#2c85cc'), filter: 'url(#jm-sh)' }), s('text', { x: 31, y: -99, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#fff', text: '정류장' }));
      const stop = s('g', { transform: `translate(${X(0)},${BY - 2})` }, A0.shadow(0, 2, 15), s('rect', { x: -3, y: -128, width: 6, height: 128, rx: 3, fill: D3.cyl('#5d7488'), ...FL }), plate, s('rect', { x: -9, y: -5, width: 18, height: 7, rx: 3, fill: D3.face('#5d7488'), ...FL }));
      const kid = A0.PEOPLE.minjun({ h: 88, face: 'smile' }), friend = s('g', { style: 'cursor:grab', 'aria-label': '친구, 화살표 키로 좌우로 움직이기' }, s('rect', { x: -26, y: -96, width: 52, height: 118, fill: 'transparent', ...FL }), kid, s('circle', { r: 9, cy: 2, fill: RED, stroke: '#fff', 'stroke-width': 3 }));
      const fT = HT(0, BY + 58, '', { sz: 21, c: RED });
      svg.append(sqSide, sqTop, sq, pave, stop, friend, sideT, areaT, fT); let idle = 0, lastA = a, wonS = false;
      const rdA = h('div', { class: 'u1-read' }), rdA2 = h('div', { class: 'u1-read' }), rdS = h('div', { class: 'u1-read' }), rdC = h('div', { class: 'big' });
      const tbl = h('div'); const found = h('div', { class: 'infobox', style: { display: 'none', fontSize: '1.15rem' } });
      M.drag(svg, friend, (p) => { const n = Math.max(-5, Math.min(5, Math.round((p.x - W / 2) / UN * 2) / 2)); if (n === a) return; kid.look(n > a ? 1 : -1); a = n; kid.pose('walk', a * Math.PI); clearTimeout(idle); idle = setTimeout(() => kid.pose('stand'), 260); upd(); });
      function upd() {
        const x0 = Math.min(X(0), X(a)), sz = Math.abs(a) * UN;
        sq.setAttribute('x', x0); sq.setAttribute('y', BY - sz); sq.setAttribute('width', sz); sq.setAttribute('height', sz);
        const dd = sz > 0 ? Math.min(16, 6 + sz * 0.05) : 0;
        sqTop.setAttribute('d', topF(x0, BY - sz, sz, dd)); sqSide.setAttribute('d', sideF(x0 + sz, BY - sz, sz, dd));
        let pv = ''; for (let q = 1; q < Math.abs(a); q++) pv += `M${X(Math.sign(a) * q)},${BY - 8} V${BY - sz + 2} M${x0 + 2},${BY - q * UN} H${x0 + sz - 2} `; pave.setAttribute('d', pv);
        plate.setAttribute('transform', a > 0 ? 'translate(-62,0)' : '');
        sideT.setAttribute('x', x0 + sz / 2 + 6); sideT.setAttribute('y', BY - sz - 18); sideT.textContent = a ? '한 변 ' + M.num(Math.abs(a)) + ' m' : '';
        areaT.setAttribute('x', x0 + sz / 2 - Math.sign(a) * (sz < 170 ? 12 : 0)); areaT.setAttribute('y', BY - sz / 2 + 8 - (sz < 120 ? 16 : 0)); areaT.textContent = Math.abs(a) >= 1.5 ? M.num(a * a) + '㎡' : '';
        friend.setAttribute('transform', `translate(${X(a)},${BY})`);
        fT.setAttribute('x', X(a)); fT.textContent = '친구 ' + M.minus(M.num(a));
        rdA.innerHTML = `<small>친구 위치</small>a = <span style="color:${RED}">${M.minus(M.num(a))}</span>`;
        rdA2.innerHTML = `<small>광장 넓이</small>a² = (${M.minus(M.num(a))})² = ${M.num(a * a)}㎡`;
        rdS.innerHTML = `<small>광장 한 변</small>${r('a²')} = ${r(M.num(a * a))} = <span style="color:${GOLD}">${M.num(Math.abs(a))}</span>`;
        rdC.innerHTML = a >= 0 ? `<span class="tag g">${r('a²')} = a</span> 그대로 나와요` : `<span class="tag r">${r('a²')} ≠ a</span> ${M.num(Math.abs(a))}는 a = ${M.minus(M.num(a))}에 −를 붙인 수`;
      }
      const record = () => {
        if (rows.some((x) => x === a)) return;
        rows.push(a); rows.sort((p, q) => p - q);
        M.clear(tbl).append(h('table', { class: 'u1-log' }, h('tr', null, h('th', null, '위치 a'), h('th', null, '넓이 a²'), h('th', { html: r('a²') }), h('th', null, 'a와 같나?')),
          rows.map((x) => h('tr', null, h('td', null, M.minus(M.num(x))), h('td', null, M.num(x * x)), h('td', null, M.num(Math.abs(x))), h('td', { style: { color: x >= 0 ? GREEN : RED, fontWeight: 800 }, html: x >= 0 ? '같다' : `다르다 (−a = ${M.num(-x)})` })))));
        if (rows.some((x) => x < 0) && rows.some((x) => x > 0)) { if (!wonS) { wonS = true; kid.pose('cheer'); kid.face('happy'); clearTimeout(idle); idle = setTimeout(() => { kid.pose('stand'); kid.face('smile'); }, 1700); A0.win(svg, X(a), BY - 60); } found.style.display = 'block'; found.innerHTML = `발견! a가 양수이면 ${r('a²')} = a, a가 음수이면 ${r('a²')} = <b>−a</b>. 넓이를 거친 한 변은 언제나 0 이상이에요.`; }
      };
      el.append(h('div', { class: 'svgbox' }, svg), h('p', { class: 'muted', style: { margin: '6px 0 10px' } }, '친구를 좌우로 끌어 보세요. 0.5 m 단위로 움직여요.'),
        h('div', { class: 'row' }, h('div', { class: 'col' }, rdA, rdA2, rdS, rdC, h('div', { class: 'ctrls' }, M.btn('표에 기록하기', record, 'primary'), M.btn('기록 지우기', () => { rows.length = 0; M.clear(tbl); found.style.display = 'none'; }))),
          h('div', { class: 'col' }, tbl, found)));
      upd();
    },
  });

  /* =========================================================
     4. A4 용지의 비밀: 무리수
     ========================================================= */
  M.reg('u1a5', {
    unit: U, sec: 2, page: 20, kind: 'op', title: '반으로 접어도 같은 모양, A4 용지의 비밀',
    scene: {
      icon: '□', tag: '복사실',
      html: 'A4 용지를 반으로 접으면 A5, 또 접으면 A6. 크기는 작아지는데 <b>모양(가로와 세로의 비)</b>은 그대로예요. 그래서 확대·축소 복사를 해도 여백이 남지 않아요.',
      q: '반으로 접어도 모양이 그대로이려면 세로는 가로의 몇 배여야 할까?',
    },
    concept: `<p>가로를 1, 세로를 x라 하면 반으로 접은 종이는 가로 ${fr('x', 2)}, 세로 1. 두 모양이 같으려면 x : 1 = 1 : ${fr('x', 2)}, 곧 <b>x² = 2</b>, x = ${r(2)} = 1.41421356…</p>
      <p>${r(2)}처럼 <b>분수(정수/정수)로 나타낼 수 없는 수</b>를 <b>무리수</b>라고 해요. 소수로 쓰면 순환하지 않는 무한소수가 돼요. 분수로 나타낼 수 있는 수는 유리수, 유리수와 무리수를 통틀어 <b>실수</b>라고 해요.</p>
      <p>실제 A4는 210 mm × 297 mm, 297 ÷ 210 = 1.414…로 ${r(2)}에 아주 가깝게 만든 종이예요.</p>`,
    mount(el) {
      let x = 1.6;
      const W = 900, H = 400, U0 = 140;
      const svg = M.svg(W, H);
      /* 복사실 책상 (한 번만) */
      svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: A0.mat.wood('#ecd2ab'), ...FL }), s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#ja-vig)', ...FL }));
      const pencil = s('g', { transform: 'translate(800,316) rotate(-62)' }); pencil.append(s('rect', { x: -66, y: 5, width: 142, height: 12, rx: 5, fill: '#4a2c12', opacity: .22 }), s('path', { d: 'M62,-7 L92,0 L62,7 Z', fill: '#f3d3a5', ...FL }), s('path', { d: 'M82,-2.4 L92,0 L82,2.4 Z', fill: '#2b3447', ...FL }), s('rect', { x: -62, y: -7, width: 124, height: 14, fill: D3.face('#ffc94d'), ...FL }), s('rect', { x: -74, y: -7, width: 14, height: 14, rx: 4, fill: D3.face('#ff8a7a'), ...FL })); svg.append(pencil);
      const g = s('g'), fx = s('g', { 'pointer-events': 'none' }); svg.append(g, fx); let stopFold = null;
      /* 접어서 돌려 겹치기: 위쪽 반이 접는 선을 축으로 넘어가고, 90도 돌아 오른쪽 자리에 꼭 맞는다 */
      function fold() {
        if (stopFold) stopFold(); M.clear(fx); const w = U0, hh = U0 * x / 2, cx0 = 90 + w / 2, cy0 = 380 - hh, cx1 = 520 + w / 2, k1 = w / hh, h2 = w * k1, cy1 = 380 - h2 / 2, sh = s('g', { filter: 'url(#jm-sh-lg)' }), p = s('rect', { x: -w / 2, y: -hh / 2, width: w, height: hh, fill: A0.mat.paper('#f6dfb2'), stroke: GOLD, 'stroke-width': 2, ...FL }); sh.append(p); fx.append(sh);
        const wait = A0.tween(420, (q) => { const c = Math.cos(q * Math.PI); sh.setAttribute('transform', `translate(${cx0},${cy0 - hh / 2 * c}) scale(1,${Math.abs(c) < .02 ? .02 : Math.abs(c)})`); }, 'inout', () => {
          stopFold = A0.tween(820, (q) => { const k = 1 + (k1 - 1) * q, yy = cy0 + hh / 2 + (cy1 - cy0 - hh / 2) * q - Math.sin(q * Math.PI) * 70; sh.setAttribute('transform', `translate(${cx0 + (cx1 - cx0) * q},${yy}) rotate(${90 * q}) scale(${k})`); }, 'inout', () => { M.clear(fx); A0.win(svg, cx1, cy1, { r: 120 }); });
        }); stopFold = wait;
      }
      const rd1 = h('div', { class: 'u1-read' }), rd2 = h('div', { class: 'u1-read' }), gap = h('div', { class: 'big' });
      const fracBox = h('div');
      const sl = M.slider({ label: '세로 ÷ 가로', min: 1, max: 2, step: 0.001, value: x, fmt: (v) => M.num(v, 3) + '배', onInput: (v) => { x = v; upd(true); } });
      const nud = (d) => { x = Math.max(1, Math.min(2, +(x + d).toFixed(3))); sl.set(x); upd(true); };
      let hit = false;
      function upd(user) {
        M.clear(g);
        const w = U0, hgt = U0 * x, X0 = 90, Y0 = 380;
        const sheet = (x0, w1, h1, c) => { for (let q = 2; q > 0; q--) g.append(s('rect', { x: x0 + q * 3, y: Y0 - h1 + q * 3, width: w1, height: h1, fill: q > 1 ? '#d4dde5' : '#eef3f7', stroke: '#b8c6d2', 'stroke-width': .8, ...(q > 1 ? { filter: 'url(#jm-sh-lg)' } : FL) })); g.append(s('rect', { x: x0, y: Y0 - h1, width: w1, height: h1, fill: A0.mat.paper(c), stroke: INK, 'stroke-width': 2, ...FL })); };
        g.append(HT(X0 + w / 2, 32, '원래 종이', { sz: 21 })); sheet(X0, w, hgt, '#ffffff');
        g.append(s('rect', { x: X0 + 1, y: Y0 - hgt + 1, width: w - 2, height: hgt / 2 - 1, fill: '#f0c069', 'fill-opacity': .45, ...FL }), s('rect', { x: X0 + 1, y: Y0 - hgt / 2 - 12, width: w - 2, height: 12, fill: D3.face('#b98a52'), 'fill-opacity': .16, ...FL }), s('rect', { x: X0 + 1, y: Y0 - hgt / 2, width: w - 2, height: 10, fill: '#fff', 'fill-opacity': .8, ...FL }));
        g.append(s('line', { x1: X0 - 12, y1: Y0 - hgt / 2, x2: X0 + w + 12, y2: Y0 - hgt / 2, stroke: RED, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }));
        g.append(HT(X0 + w + 18, Y0 - hgt / 2 + 6, '접는 선', { sz: 18, c: RED, a: 'start' }), HT(X0 + w / 2, Y0 - hgt - 12, '가로 1', { sz: 18 }), HT(X0 - 10, Y0 - hgt / 2 + 32, M.num(x, 3), { sz: 18, a: 'end' }), HT(X0 - 10, Y0 - hgt / 2 + 10, '세로', { sz: 18, a: 'end' }));
        /* 반 접은 종이를 세워서, 짧은 변을 원래 가로와 같게 맞춰 비교 */
        const ratio2 = 2 / x, X1 = 520, w2 = U0, h2 = U0 * ratio2;
        g.append(HT(X1 + w2 / 2, 32, '반 접어 세운 종이 (크기 맞춤)', { sz: 21 })); sheet(X1, w2, h2, '#f9e8c6');
        g.append(s('rect', { x: X1, y: Y0 - h2, width: w2, height: h2, fill: 'none', stroke: GOLD, 'stroke-width': 3 }), s('rect', { x: X1, y: Y0 - hgt, width: w, height: hgt, fill: 'none', stroke: INK, 'stroke-width': 2.4, 'stroke-dasharray': '6 6' }));
        const lo2 = Math.abs(h2 - hgt) < 26 ? 26 : 0; g.append(HT(X1 + w2 + 16, Y0 - h2 + 18 + (h2 <= hgt ? lo2 : 0), '반 접은 종이', { sz: 18, c: '#8a5a12', a: 'start' }), HT(X1 + w2 + 16, Y0 - hgt + 18 + (h2 > hgt ? lo2 : 0), '점선: 원래 모양', { sz: 18, a: 'start' }));
        rd1.innerHTML = `<small>원래 종이</small>세로 ÷ 가로 = ${M.num(x, 3)}`;
        rd2.innerHTML = `<small>반 접은 종이</small>세로 ÷ 가로 = 1 ÷ ${M.num(x / 2, 4)} = ${M.num(ratio2, 4)}`;
        const d = Math.abs(x - ratio2);
        if (d < 0.0015) { gap.innerHTML = `<span class="tag g">같은 모양!</span> 그런데 ${M.num(x, 3)}² = ${M.num(x * x, 6)}, 정확히 2는 아니에요`; if (!hit) { hit = true; fold(); if (user) M.cheer('거의 같은 모양!'); } }
        else { hit = false; if (stopFold) { stopFold(); stopFold = null; } M.clear(fx); gap.innerHTML = `<span class="tag ${x < ratio2 ? '' : 'r'}">모양 차이 ${M.num(d, 4)}</span> ${x < ratio2 ? '세로를 더 길게' : '세로를 더 짧게'}`; }
      }
      const fracTry = () => {
        const tries = [[3, 2], [7, 5], [17, 12], [41, 29], [99, 70], [239, 169]];
        M.clear(fracBox).append(h('table', { class: 'u1-log' }, h('tr', null, h('th', null, '세로 ÷ 가로 (분수)'), h('th', null, '그 값'), h('th', null, '제곱'), h('th', null, '2와 차이')),
          tries.map(([p, q]) => h('tr', null, h('td', { html: fr(p, q) }), h('td', null, (p / q).toFixed(6)), h('td', { html: `${fr(p * p, q * q)}` }), h('td', { style: { color: RED, fontWeight: 800 }, html: (p * p - 2 * q * q > 0 ? '+' : '−') + ' ' + fr(Math.abs(p * p - 2 * q * q), q * q) })))),
          h('div', { class: 'infobox', style: { marginTop: '10px', fontSize: '1.1rem' }, html: `분수를 아무리 정교하게 골라도 제곱이 정확히 2가 되지는 않아요. (분자의 제곱 = 2 × 분모의 제곱이 되는 자연수는 없어요.) 이 길이는 분수로 쓸 수 없는 수, <b>${r(2)} = 1.41421356…</b>이에요.` }));
      };
      el.append(h('div', { class: 'svgbox' }, svg),
        h('div', { class: 'row', style: { marginTop: '12px' } },
          h('div', { class: 'col' }, rd1, rd2, gap, sl.el, h('div', { class: 'ctrls' }, M.btn('−0.01', () => nud(-0.01)), M.btn('−0.001', () => nud(-0.001)), M.btn('+0.001', () => nud(0.001)), M.btn('+0.01', () => nud(0.01)))),
          h('div', { class: 'col' }, h('div', { class: 'ctrls' }, M.btn('분수로 딱 맞출 수 있을까?', fracTry, 'primary'), M.btn('실제 A4 재 보기', () => { x = 1.414; sl.set(x); upd(false); M.cheer('297 ÷ 210 = 1.414…', 'info'); })), fracBox)));
      upd(false);
    },
  });

  /* =========================================================
     5. 계산기 화면: 유리수 / 무리수 분류
     ========================================================= */
  const QI = (html, bin, why) => ({ html, bin, why });
  M.reg('u1a10', {
    unit: U, sec: 2, page: 21, kind: 'game', title: '계산기 화면 속 수, 끝이 있을까?',
    scene: {
      icon: '▥', tag: '생활 속 계산기',
      html: '계산기는 화면 칸이 모자라면 숫자를 잘라서 보여 줘요. 화면 뒤에 숨은 숫자가 <b>끝나거나 되풀이</b>되는지, <b>끝없이 제멋대로</b> 이어지는지 생각해 봐요.',
      q: '이 수는 분수로 쓸 수 있을까?',
    },
    concept: `<p><b>유리수</b>: 분수 ${fr('정수', '0이 아닌 정수')} 꼴로 쓸 수 있는 수. 소수로 쓰면 유한소수이거나 순환소수예요.</p>
      <p><b>무리수</b>: 분수로 쓸 수 없는 수. 순환하지 않는 무한소수예요. 예) ${r(2)}, ${r(5)}, π</p>
      <p>근호가 있다고 다 무리수는 아니에요. ${r(9)} = 3, ${r('0.25')} = 0.5처럼 근호가 벗겨지면 유리수예요.</p>`,
    mount(el) {
      el.append(h('div', { class: 'u1-lcd' }, duo(M.sortGame({
        prompt: '계산기 화면 뒤에 숨은 수를 상상하며 골라요',
        bins: [{ key: 'q', label: '유리수', sub: '끝나거나 되풀이됨', color: '#12a36d' }, { key: 'i', label: '무리수', sub: '끝없이, 되풀이 없이', color: '#c9483a' }],
        items: [
          QI(`<span>넓이 9㎡ 정사각형 한 변<br>${r(9)} m</span>`, 'q', `${r(9)} = 3, 딱 떨어져요.`),
          QI(`<span>넓이 2㎡ 텃밭 한 변<br>${r(2)} m</span>`, 'i', `1.41421356…, 끝나지도 되풀이되지도 않아요.`),
          QI(`<span>피자 1판을 3명이 나눔<br>0.333…판</span>`, 'q', `3이 되풀이되는 순환소수 = ${fr(1, 3)}`),
          QI(`<span>원형 트랙 둘레 ÷ 지름<br>π = 3.14159…</span>`, 'i', 'π는 되풀이 없이 끝없이 이어지는 무리수예요.'),
          QI(`<span>약 봉지 무게<br>${r('0.25')} g</span>`, 'q', `0.5² = 0.25 이므로 ${r('0.25')} = 0.5`),
          QI(`<span>가로 2, 세로 1 산책로 대각선<br>${r(5)} m</span>`, 'i', `2² + 1² = 5, ${r(5)} = 2.2360679…`),
          QI(`<span>음료 7병을 11명이 나눔<br>0.636363…병</span>`, 'q', `63이 되풀이 = ${fr(7, 11)}`),
          QI(`<span>A4 세로 ÷ 가로<br>${r(2)}</span>`, 'i', '분수로 맞출 수 없던 그 수, √2'),
          QI(`<span>지하 주차장 높이<br>−${r(16)} m</span>`, 'q', `−${r(16)} = −4, 정수도 유리수예요.`),
          QI(`<span>넓이 8㎡ 정사각형 한 변<br>${r(8)} m</span>`, 'i', `${r(8)} = 2${r(2)}, 무리수에 2를 곱해도 무리수`),
          QI(`<span>케이크를 4등분 중 9조각 비율<br>${r(fr(9, 4))}</span>`, 'q', `${r(fr(9, 4))} = ${fr(3, 2)}`),
          QI(`<span>정사각형 넓이 0.1㎡의 한 변<br>${r('0.1')} m</span>`, 'i', `${r('0.1')} = 0.3162277…, 0.1은 어떤 분수의 제곱도 아니에요.`),
        ],
        rounds: 10,
      }), 'jiu', 'doyun')));
    },
  });

  /* =========================================================
     6. 공원 산책로: 수직선 위의 무리수
     ========================================================= */
  M.reg('u1a4', {
    unit: U, sec: 2, page: 22, kind: 'op', title: '대각선 산책로 길이를 일자 길에 옮기기',
    scene: {
      icon: '▦', tag: '바둑판 공원',
      html: '공원 바닥은 한 칸이 1 m인 격자예요. 대각선으로 난 산책로의 길이를 <b>끈</b>으로 잰 다음, 눈금이 있는 <b>일자 길(수직선)</b> 위에 끈을 펼쳐 표시하려고 해요.',
      q: '자로는 끝까지 못 재는 √2 m, 길 위에는 정확히 표시할 수 있을까?',
    },
    concept: `<p>가로 a, 세로 b인 직사각형의 대각선 길이는 ${r('a² + b²')}예요. 이 길이를 끈(컴퍼스)으로 옮기면 무리수도 <b>수직선 위의 한 점</b>으로 정확히 나타낼 수 있어요.</p>
      <p>기준점이 1이고 오른쪽으로 옮기면 1 + ${r(2)}, 왼쪽이면 1 − ${r(2)}. 수직선은 유리수와 무리수, 곧 <b>실수</b>로 빈틈없이 채워져 있어요.</p>`,
    mount(el) {
      const opts = [
        { k: '√2', x0: 0, a: 1, b: 1, dir: 1 }, { k: '−√2', x0: 0, a: 1, b: 1, dir: -1 },
        { k: '√5', x0: 0, a: 2, b: 1, dir: 1 }, { k: '√10', x0: 0, a: 3, b: 1, dir: 1 },
        { k: '1+√2', x0: 1, a: 1, b: 1, dir: 1 }, { k: '−1−√5', x0: -1, a: 2, b: 1, dir: -1 },
      ];
      let o = opts[0], st = 0, t = 0;
      const W = 960, H = 390, BY = 304, UN = 100, X = (v) => W / 2 + v * UN, Y = (v) => BY - v * UN;
      const svg = M.svg(W, H);
      /* 공원 잔디 위의 돌판 격자와 나무 길 (한 번만) */
      svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: A0.mat.grass('#a9d98f'), ...FL }), s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#ja-vig)', ...FL }), s('rect', { x: X(-4.7), y: BY - 3 * UN + 2, width: 9.4 * UN, height: 3 * UN, rx: 4, fill: D3.face('#f4f8ee'), filter: 'url(#jm-sh)' }));
      const grid = s('g'); svg.append(grid);
      for (let i = -4; i <= 4; i++) grid.append(s('line', { x1: X(i) + 1.4, y1: BY, x2: X(i) + 1.4, y2: BY - 3 * UN + 2, stroke: '#fff', 'stroke-width': 1.6 }), s('line', { x1: X(i), y1: BY, x2: X(i), y2: BY - 3 * UN + 2, stroke: '#b9cfae', 'stroke-width': 1.6 }));
      for (let j = 1; j <= 2; j++) grid.append(s('line', { x1: X(-4.7), y1: Y(j) + 1.4, x2: X(4.7), y2: Y(j) + 1.4, stroke: '#fff', 'stroke-width': 1.6 }), s('line', { x1: X(-4.7), y1: Y(j), x2: X(4.7), y2: Y(j), stroke: '#b9cfae', 'stroke-width': 1.6 }));
      svg.append(s('rect', { x: 8, y: BY - 9, width: W - 16, height: 18, rx: 6, fill: A0.mat.wood('#d8b07c'), filter: 'url(#jm-sh)' }), s('line', { x1: 14, y1: BY - 7, x2: W - 14, y2: BY - 7, stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 2 }));
      svg.append(s('line', { x1: 10, y1: BY, x2: W - 10, y2: BY, stroke: '#3a4e6a', 'stroke-width': 2.5 }));
      for (let k = -4; k <= 4; k++) svg.append(s('line', { x1: X(k), y1: BY - 9, x2: X(k), y2: BY + 9, stroke: '#3a4e6a', 'stroke-width': 2.5 }), HT(X(k), BY + 34, M.minus(k), { sz: 20, c: '#2c3e57' }));
      const layer = s('g'); svg.append(layer);
      const kid = stand(svg, 'haneul', 0, 0, 80, {}); let kidXY = null, stopW = null;
      const kidGo = (x, y, ms, end) => { if (stopW) stopW(); stopW = null; const f = kidXY; kidXY = [x, y]; if (!ms || !f || !svg.isConnected || A0.quiet()) { kid.at(x, y); end && end(); return; } kid.look(x >= f[0] ? 1 : -1); stopW = A0.tween(ms, (q) => { kid.at(f[0] + (x - f[0]) * q, f[1] + (y - f[1]) * q); if (q < 1) kid.pose('walk', q * Math.hypot(x - f[0], y - f[1]) / 11); }, 'inout', () => { kid.pose('stand'); end && end(); }); };
      let was = 0;
      const cap = h('div', { class: 'big', style: { minHeight: '84px' } });
      const prev = M.btn('◀ 이전', () => go(st - 1), 'ghost');
      const nxt = M.btn('다음 단계 ▶', () => go(st + 1), 'primary');
      function go(n) { st = Math.max(0, Math.min(4, n)); if (st < 3) t = 0; if (st === 4) t = 1; draw(); }
      function draw() {
        M.clear(layer);
        const { x0, a, b, dir } = o, d = Math.sqrt(a * a + b * b), x1 = x0 + dir * a;
        const caps = [
          `일자 길 위 <b>${M.minus(x0)}</b> 지점에서 출발하는 대각선 산책로의 길이를 표시해요. 목표: <b>${o.k}</b>`,
          `격자 공원에 가로 ${a}칸, 세로 ${b}칸인 직사각형 꽃밭이 있어요.`,
          `대각선 산책로의 길이 = ${r(`${a}² + ${b}²`)} = <b>${r(a * a + b * b)}</b> m. 자로 재면 ${M.num(d, 4)}…에서 끝나지 않아요.`,
          `끈의 한쪽 끝을 ${M.minus(x0)}에 고정하고, <b>빨간 끈 끝을 끌어서</b> 일자 길까지 내려 보세요.`,
          `끈 끝이 닿은 곳이 바로 <b style="color:${RED}">${o.k}</b> ≈ ${M.num(x0 + dir * d, 4)}. 끝없는 소수도 길 위에서는 딱 한 점이에요!`,
        ];
        cap.innerHTML = `<span class="tag">${st}/4</span> ` + caps[st];
        prev.disabled = st === 0; nxt.disabled = st === 4;
        layer.append(s('circle', { cx: X(x0), cy: BY, r: 8, fill: INK }));
        if (st >= 1) {
          const fx0 = Math.min(X(x0), X(x1)), fw = a * UN, fh = b * UN;
          layer.append(s('path', { d: sideF(fx0 + fw, Y(b), fh, 9), fill: '#6d9a52', opacity: 1 }), s('path', { d: topF(fx0, Y(b), fw, 9), fill: '#d5eebf', opacity: 1 }),
            s('rect', { x: fx0, y: Y(b), width: fw, height: fh, fill: A0.mat.grass('#a5d488'), stroke: '#5f7a3a', 'stroke-width': 3, ...FL }));
          [[.62, .1], [.82, .34], [.92, .08], [.09, .5], [.27, .66], [.44, .08]].forEach(([u, q], i) => { if (i !== 5 || a > 1) layer.append(A0.flower(dir > 0 ? fx0 + fw * u : fx0 + fw * (1 - u), BY - fh * q - 4, .8, ['#ff8fa8', '#ffd24a', '#b28bff'][i % 3])); });
          if (st < 4) layer.append(HT((X(x0) + X(x1)) / 2, BY + 62, '가로 ' + a + ' m', { sz: 19, c: '#3f6420' }), HT(X(x1) + dir * 14, Y(b / 2) + 6, '세로 ' + b + ' m', { sz: 19, c: '#3f6420', a: dir > 0 ? 'start' : 'end' }));
        }
        if (st >= 2) {
          layer.append(s('line', { x1: X(x0), y1: BY, x2: X(x1), y2: Y(b), stroke: '#c9a86e', 'stroke-width': 19, 'stroke-linecap': 'round' }), s('line', { x1: X(x0) - 1, y1: BY - 1.5, x2: X(x1) - 1, y2: Y(b) - 1.5, stroke: '#f1dfb6', 'stroke-width': 16, 'stroke-linecap': 'round' }), s('line', { x1: X(x0), y1: BY, x2: X(x1), y2: Y(b), stroke: RED, 'stroke-width': 5, 'stroke-linecap': 'round' }));
          layer.append(HT((X(x0) + X(x1)) / 2 - dir * 24, Y(b / 2) - 16, '√' + (a * a + b * b), { sz: 25, c: RED }));
        }
        /* 친구: 출발점에서 대각선 길을 걸어 올라가고, 마지막엔 표시한 점 옆에 선다 */
        if (st < 2) { kid.look(dir); kidGo(X(x0) - dir * 32, BY - 4, 0); } else if (st === 2) { if (was < 2) { kidGo(X(x0), BY - 4, 0); kidGo(X(x1), Y(b), 900); } else kidGo(X(x1), Y(b), 0); }
        else if (st === 3) kidGo(X(x1) + dir * 30, Y(b), was === 2 ? 300 : 0); else { kidGo(X(x0 + dir * d) + dir * 78, BY - 4, was === 3 ? 750 : 0, () => { kid.look(-dir); if (was2 < 4) { kid.glad(); A0.win(svg, X(x0 + dir * d), BY - 10); } }); }
        const was2 = was; was = st;
        if (st >= 3) {
          const ang0 = Math.atan2(b, dir * a), angEnd = dir > 0 ? 0 : Math.PI, R = d * UN;
          const sx = X(x0) + R * Math.cos(ang0), sy = BY - R * Math.sin(ang0);
          const arc = s('path', { fill: 'none', stroke: RED, 'stroke-width': 2.5, 'stroke-dasharray': '7 6' });
          const rope = s('line', { x1: X(x0), y1: BY, stroke: '#8a5d2e', 'stroke-width': 5, 'stroke-linecap': 'round' });
          const ropeSh = s('line', { x1: X(x0) + 3, y1: BY + 4, stroke: '#122a49', 'stroke-opacity': .22, 'stroke-width': 7, 'stroke-linecap': 'round' });
          const ropeHi = s('line', { x1: X(x0), y1: BY - 1.5, stroke: '#e2bd88', 'stroke-width': 1.6, 'stroke-linecap': 'round' });
          layer.append(arc, ropeSh, rope, ropeHi);
          const hitC = s('circle', { r: 28, fill: 'transparent' }), dotC = s('circle', { r: 13, fill: D3.ball(RED), stroke: '#fff', 'stroke-width': 3, filter: 'url(#jm-sh)' });
          const tip = s('g', null, hitC, dotC);
          const setT = (tt) => {
            t = tt;
            const ang = ang0 + (angEnd - ang0) * t, px = X(x0) + R * Math.cos(ang), py = BY - R * Math.sin(ang);
            arc.setAttribute('d', `M${sx},${sy} A${R},${R} 0 0 ${dir > 0 ? 1 : 0} ${px},${py}`);
            rope.setAttribute('x2', px); rope.setAttribute('y2', py); ropeSh.setAttribute('x2', px + 3); ropeSh.setAttribute('y2', py + 4); ropeHi.setAttribute('x2', px); ropeHi.setAttribute('y2', py - 1.5);
            [hitC, dotC].forEach((c) => { c.setAttribute('cx', px); c.setAttribute('cy', py); });
          };
          setT(t);
          if (st === 3) {
            layer.append(tip);
            M.drag(svg, tip, (p) => {
              const an = Math.atan2(BY - p.y, (p.x - X(x0)));
              let tt = (an - ang0) / (angEnd - ang0);
              if (dir < 0 && an < 0) tt = 1;
              setT(Math.max(0, Math.min(1, tt)));
            }, () => { if (t > 0.97) { t = 1; st = 4; M.cheer(o.k + ' 도착!'); draw(); } });
          }
        }
        if (st >= 4) {
          const px = X(x0 + dir * d), fl = s('g');
          fl.append(slab(px - 58, BY + 44, 116, 36, 5, RED, { rx: 10 }), s('path', { d: `M${px - 9},${BY + 45} L${px},${BY + 30} L${px + 9},${BY + 45} Z`, fill: RED, ...FL }), s('text', { x: px, y: BY + 69, 'text-anchor': 'middle', 'font-size': 22, fill: '#fff', 'font-weight': 800, text: o.k }));
          layer.append(s('circle', { cx: px, cy: BY, r: 11, fill: D3.ball(RED), stroke: '#fff', 'stroke-width': 3 }), fl); A0.pop(fl);
          layer.append(s('circle', { cx: px, cy: BY, r: 11, fill: RED, stroke: '#fff', 'stroke-width': 3 }));
          layer.append(slab(px - 58, BY + 44, 116, 36, 5, RED, { rx: 10 }));
          layer.append(s('text', { x: px, y: BY + 69, 'text-anchor': 'middle', 'font-size': 22, fill: '#fff', 'font-weight': 800, text: o.k }));
        }
      }
      el.append(h('div', { class: 'ctrls' }, h('b', null, '표시할 길이'), M.seg(opts.map((x) => ({ label: x.k, value: x })), o, (v) => { o = v; st = 0; t = 0; draw(); })),
        h('div', { class: 'svgbox' }, svg), h('div', { style: { margin: '14px 0' } }, cap), h('div', { class: 'ctrls' }, prev, nxt));
      draw();
    },
  });

  /* =========================================================
     7. 사진관 확대 인화: √a × √b = √ab
     ========================================================= */
  M.reg('u1a6', {
    unit: U, sec: 3, page: 32, kind: 'op', title: '사진 넓이를 2배로 키우려면 가로는 몇 배?',
    scene: {
      icon: '▣', tag: '사진관',
      html: '정사각형 사진을 확대 인화해요. 손님 주문은 "<b>넓이</b>를 2배로 해 주세요"인데, 기계에는 <b>가로 배율</b>만 입력할 수 있어요.',
      q: '넓이를 2배, 3배, 6배로 하려면 가로 배율은? 두 번 나눠 확대하면?',
    },
    concept: `<p>길이를 k배 하면 넓이는 k²배. 거꾸로 넓이를 a배로 하려면 길이를 <b>${r('a')}배</b> 해요.</p>
      <p>넓이를 a배로 키운 사진을 다시 b배로 키우면 넓이는 ab배. 길이 배율은 ${r('a')} × ${r('b')}이고, 한 번에 ab배로 키운 ${r('ab')}와 같아요.</p>
      <p><b>${r('a')} × ${r('b')} = ${r('ab')}</b>  (a &gt; 0, b &gt; 0). 또 ${r('a²b')} = a${r('b')}  예) ${r(12)} = ${r('4 × 3')} = 2${r(3)}</p>`,
    mount(el) {
      /* A. 한 번 확대 */
      let K = 2, m = 1;
      const W = 960, H = 390, UN = 100, X0 = 40, Y0 = 366;
      const svgA = M.svg(W, H);
      svgA.append(A0.scene('room', { w: W, h: H, ground: 344, window: false, wall: '#f5ead5', deco: 'lamp' }), A0.shadow(X0 + 52, Y0 + 3, 62), s('g'));
      const gP = svgA.lastChild, gA = s('g'); svgA.append(gA);
      const seoa = stand(svgA, 'seoa', 884, 376, 176, { look: -.8, pose: 'hold' });
      let p0 = null, p1 = null, stopK = null, kDone = 0;
      const rdA = h('div', { class: 'u1-read' }), rdB = h('div', { class: 'big' });
      let hitA = false;
      const slA = M.slider({ label: '가로 배율', min: 1, max: 3.2, step: 0.01, value: 1, fmt: (v) => M.num(v, 2) + '배', onInput: (v) => { m = v; drawA(true); } });
      /* 사진 한 장: 한 변 100으로 한 번 그리고 크기만 바꾼다 (바깥 변 = 사진 한 변) */
      const print = () => {
        const g = s('g'), I = s('g'); g.append(s('path', { d: lipR(0, -100, 100, 100, 3), fill: '#8fa4b6', opacity: 1 }), s('path', { d: lipB(0, -100, 100, 100, 3), fill: '#a9bccc', opacity: 1 }), s('rect', { x: 0, y: -100, width: 100, height: 100, fill: '#ffffff', filter: 'url(#jm-sh-lg)' }), I);
        I.append(A0.scene('mount', { x: 4, y: -96, w: 92, h: 92, ground: -34, seed: 5, clouds: 1, trees: 2 }), s('g', { transform: 'translate(58,-10)' }, A0.PEOPLE.jiu({ h: 46, face: 'happy', pose: 'wave' })), s('path', { d: 'M4,-96 H60 L20,-4 H4 Z', fill: '#fff', opacity: .13 }), s('rect', { x: 0, y: -100, width: 100, height: 100, fill: 'none', stroke: '#6c8296', 'stroke-width': 1 })); return g;
      };
      const setP = (g, x, y, sz) => g.setAttribute('transform', `translate(${x},${y}) scale(${sz / 100})`);
      function photo(g, x, y, sz, label, faded) {
        let p; if (faded) g.append(s('rect', { x, y: y - sz, width: sz, height: sz, fill: 'none', stroke: '#7a5228', 'stroke-width': 3, 'stroke-dasharray': '7 6' })); else { p = print(); setP(p, x, y, sz); g.append(p); }
        if (label) g.append(HT(x + sz / 2, y - sz - 12, label, { sz: 19 })); return p;
      }
      function drawA(user) {
        M.clear(gA);
        if (!p0) { p0 = photo(gP, X0, Y0, UN); p1 = photo(gP, 200, Y0, UN); }
        const bx = 200, sz = m * UN; setP(p1, bx, Y0, sz);
        gA.append(HT(X0 + UN / 2, Y0 - UN - 12, '원래 사진', { sz: 19 }), HT(bx + sz / 2, Y0 - sz - 12, '확대한 사진', { sz: 19 }));
        for (let i = 1; i < 4; i++) if (i * UN < sz) [['#fff', 4, .8], [GOLD, 2.2, 1]].forEach(([c, w, op]) => gA.append(s('path', { d: `M${bx + i * UN},${Y0} V${Y0 - sz} M${bx},${Y0 - i * UN} H${bx + sz}`, fill: 'none', stroke: c, 'stroke-opacity': op, 'stroke-width': w, 'stroke-dasharray': '6 5' })));
        gA.append(HT(550, 110, `넓이: ${M.num(m * m, 4)}배`, { sz: 28, a: 'start' }), HT(550, 146, '점선 칸 하나 = 원래 사진 1장 크기', { sz: 18, c: '#3a4e6a', a: 'start' }));
        rdA.innerHTML = `<small>가로 ${M.num(m, 2)}배 → 넓이</small>${M.num(m, 2)}² = ${M.num(m * m, 4)}배 <small style="margin-left:10px">목표 ${K}배</small>`;
        const best = Math.round(Math.sqrt(K) * 100) / 100;
        if (Math.abs(m - best) < 0.001) { if (user && !hitA) { seoa.glad(2000); const fl = s('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff', opacity: 0 }); svgA.append(fl); A0.tween(520, (q) => fl.setAttribute('opacity', q < 1 ? .85 * (1 - q) : 0), 'out', () => { fl.remove(); A0.win(svgA, bx + sz / 2, Y0 - sz / 2, { r: sz * .6 }); }); } rdB.innerHTML = `<span class="tag g">주문 완료</span> 가로 ${M.num(m, 2)}배 ≈ ${r(K)}배${Number.isInteger(Math.sqrt(K)) ? ' = ' + Math.sqrt(K) + '배' : ' (= ' + Math.sqrt(K).toFixed(5) + '…)'}`; if (user && !hitA) { hitA = true; M.cheer(`넓이 ${K}배 = 가로 ${r(K)}배`); } }
        else { hitA = false; rdB.innerHTML = m * m < K ? '<span class="tag">넓이가 모자라요</span>' : '<span class="tag r">넓이가 넘쳐요</span>'; }
      }
      /* B. 두 번 나눠 확대 */
      let a = 2, b = 3;
      const svgB = M.svg(W, 400); svgB.append(A0.scene('room', { w: W, h: 400, ground: 360, window: false, wall: '#f5ead5' }));
      const gB = s('g'); svgB.append(gB); const dy = stand(svgB, 'doyun', 884, 388, 176, { look: -.8 });
      const rdC = h('div', { class: 'u1-read' }), rdD = h('div', { class: 'u1-read' });
      function drawB() {
        M.clear(gB);
        const u = 60, Y = 380;
        const s1 = Math.sqrt(a) * u, s2 = Math.sqrt(a) * Math.sqrt(b) * u, arr = (x) => gB.append(s('path', { d: `M${x},${Y - 38} h16 v-9 l17,16 l-17,16 v-9 h-16 Z`, fill: D3.face('#e0a13a'), filter: 'url(#jm-sh)' }));
        photo(gB, 20, Y, u, '원래'); arr(90);
        const g2 = photo(gB, 134, Y, s1, `넓이 ${a}배`); arr(134 + s1 + 12);
        const x3 = 134 + s1 + 58, g3 = photo(gB, x3, Y, s2, `다시 ${b}배 (총 ${a * b}배)`), g4 = s('g'); gB.append(g4);
        photo(g4, x3, Y, Math.sqrt(a * b) * u, null, true);
        gB.append(HT(x3 + s2 + 18, Y - s2 / 2, '점선: 한 번에', { sz: 18, c: '#3a4e6a', a: 'start' }), HT(x3 + s2 + 18, Y - s2 / 2 + 25, `${a * b}배로 확대`, { sz: 18, c: '#3a4e6a', a: 'start' }));
        if (svgB.isConnected) { A0.pop(g2); A0.pop(g3, { delay: 260 }); A0.pop(g4, { delay: 560 }); setTimeout(() => svgB.isConnected && dy.act('up', 'happy', 1200), 700); }
        const p = Math.sqrt(a) * Math.sqrt(b);
        rdC.innerHTML = `<small>두 번 나눠서</small>${r(a)} × ${r(b)} = ${M.num(Math.sqrt(a), 4)} × ${M.num(Math.sqrt(b), 4)} ≈ ${M.num(p, 4)}배`;
        rdD.innerHTML = `<small>한 번에 ${a * b}배</small>${r(a * b)} ≈ ${M.num(Math.sqrt(a * b), 4)}배 <span class="tag g">같은 크기!</span>`;
      }
      el.append(
        M.panel('① 넓이를 몇 배로? 가로 배율을 맞춰 보세요'),
        h('div', { class: 'ctrls' }, h('b', null, '손님 주문: 넓이'), M.seg([2, 3, 4, 5, 9].map((v) => ({ label: v + '배', value: v })), 2, (v) => { K = v; hitA = false; drawA(false); })),
        h('div', { class: 'svgbox' }, svgA), h('div', { class: 'col', style: { marginTop: '10px' } }, slA.el, rdA, rdB),
        h('div', { style: { height: '22px' } }),
        M.panel('② 두 번 나눠서 확대하면? 한 번에 확대한 것과 비교'),
        h('div', { class: 'ctrls' }, h('b', null, '첫 번째'), M.seg([2, 3, 5].map((v) => ({ label: '넓이 ' + v + '배', value: v })), a, (v) => { a = v; drawB(); }),
          h('b', null, '두 번째'), M.seg([2, 3, 4].map((v) => ({ label: '넓이 ' + v + '배', value: v })), b, (v) => { b = v; drawB(); })),
        h('div', { class: 'svgbox' }, svgB), h('div', { class: 'col', style: { marginTop: '10px' } }, rdC, rdD));
      drawA(false); drawB();
    },
  });

  /* =========================================================
     8. 목공방 줄자: 분모의 유리화
     ========================================================= */
  const ruler = (side, max, unit, val, show, label) => {
    M.clear(side);
    const W = 520, H = 262, L = 34, R = 480, X = (v) => L + v / max * (R - L);
    const svg = M.svg(W, H);
    /* 작업대 */
    svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: A0.mat.wood('#d9b688'), ...FL }), s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#ja-vig)', ...FL }));
    svg.append(s('path', { d: 'M26,196 q30,-14 58,2 q-26,10 -58,-2 Z M430,214 q26,-12 48,4 q-24,8 -48,-4 Z', fill: '#f3dcb6', opacity: .8 }));
    /* 줄자 */
    svg.append(s('rect', { x: L - 14, y: 92, width: R - L + 28, height: 64, rx: 7, fill: D3.face('#ffdc7a'), filter: 'url(#jm-sh-lg)' }), s('rect', { x: L - 14, y: 94, width: R - L + 28, height: 14, rx: 6, fill: '#fff', opacity: .3 }), s('rect', { x: R + 12, y: 84, width: 11, height: 80, rx: 3, fill: A0.mat.metal('#a7b6c3', 'h'), filter: 'url(#jm-sh)' }));
    const minor = max / 50;
    for (let i = 0; i <= 50; i++) { const v = i * minor, big = i % 10 === 0, mid = i % 5 === 0; svg.append(s('line', { x1: X(v), y1: 92, x2: X(v), y2: 92 + (big ? 30 : mid ? 20 : 11), stroke: INK, 'stroke-width': big ? 2 : 1 })); if (big) svg.append(s('text', { x: X(v), y: 146, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: INK, text: M.num(v, 2) + (i === 50 ? unit : '') })); }
    if (show) {
      /* 잰 만큼 자른 막대와 연필 표시 */
      const wd = s('g'); wd.append(s('path', { d: topF(L, 46, X(val) - L, 9), fill: '#f0cf9e', ...FL }), s('path', { d: sideF(X(val), 46, 38, 9), fill: '#8a5a2b', ...FL }), s('rect', { x: L, y: 46, width: X(val) - L, height: 38, fill: A0.mat.wood('#c98f52'), filter: 'url(#jm-sh)' }), s('path', { d: `M${L + 1.5},83 V47.5 H${X(val) - 1}`, fill: 'none', stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 2 }));
      const mk = s('line', { x1: X(val), y1: 28, x2: X(val), y2: 170, stroke: RED, 'stroke-width': 3.4, 'stroke-linecap': 'round' }), pc = s('g', { transform: `translate(${X(val)},30) rotate(-38)` }, s('path', { d: 'M0,0 L-6,-14 H6 Z', fill: '#f3d3a5', ...FL }), s('path', { d: 'M0,0 L-2.4,-6 H2.4 Z', fill: RED, ...FL }), s('rect', { x: -6, y: -58, width: 12, height: 44, fill: D3.face('#3d8ad6', 'h'), ...FL }), s('rect', { x: -6, y: -68, width: 12, height: 10, rx: 4, fill: D3.face('#ff8a7a'), ...FL }));
      const lb = HT(Math.max(120, Math.min(W - 120, X(val))), 204, label, { sz: 23, c: RED }); svg.append(wd, mk, pc, lb);
      requestAnimationFrame(() => { if (!svg.isConnected) return; A0.drop(wd, { h: 46 }); A0.drop(pc, { h: 34, delay: 420 }); A0.pop(lb, { delay: 620 }); if (!A0.quiet()) { mk.animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], 780); setTimeout(() => svg.isConnected && A0.burst(svg, X(val), 92, { kind: 'spark', n: 10, spread: 70, c: '#ffd43b' }), 760); } });
    } else svg.append(HT(W / 2, 204, '아직 어디에 표시할지 몰라요', { sz: 20, c: '#3a4e6a' }));
    side.append(h('div', { class: 'ptitle' }, '줄자에 표시하기'), h('div', { class: 'svgbox' }, svg));
  };
  M.reg('u1a7', {
    unit: U, sec: 4, page: 35, kind: 'step', title: '줄자로 1/√2 m를 표시하려면?',
    scene: {
      icon: '↔', tag: '목공방',
      html: '설계도에 선반 받침 길이가 <b>' + '1/√2 m</b>라고 적혀 있어요. 줄자에 표시하려면 소수로 바꿔야 하는데, 1 ÷ 1.41421356…은 손으로 나누기가 너무 힘들어요.',
      q: '같은 길이를 나누기 쉬운 모양으로 바꿀 수 없을까?',
    },
    concept: `<p>분모에 근호가 있을 때, 분모와 분자에 같은 수를 곱해 분모를 유리수로 바꾸는 것을 <b>분모의 유리화</b>라고 해요.</p>
      <p>${fr(1, r(2))} = ${fr(`1 × ${r(2)}`, `${r(2)} × ${r(2)}`)} = ${fr(r(2), 2)}. 1 ÷ 1.414…보다 1.414… ÷ 2가 훨씬 쉬워요. 값은 그대로, 계산만 쉬워져요.</p>
      <p>나눗셈: ${r('a')} ÷ ${r('b')} = ${fr(r('a'), r('b'))} = ${r(fr('a', 'b'))}  (a &gt; 0, b &gt; 0)</p>`,
    mount(el) {
      const cmp = h('div', { class: 'u1-cmp', style: { marginBottom: '16px' } },
        h('div', null, h('b', { class: 't' }, '그대로 계산하면'), h('div', { html: `1 ÷ 1.41421356… = ?<br><span class="muted">끝없는 소수로 나누기: 자릿수를 어디서 잘라야 할지 몰라요</span>` })),
        h('div', null, h('b', { class: 't' }, '모양을 바꾸면'), h('div', { html: `1.41421356… ÷ 2 = 0.70710678…<br><span class="muted">반으로 나누기만 하면 끝!</span>` })));
      const probs = [
        { title: '선반 받침 ' + fr(1, r(2)) + ' m', max: 1, unit: 'm', val: Math.SQRT1_2, lbl: '≈ 0.707 m (70.7 cm)', mark: 3, steps: [
          { html: `받침 길이 = ${fr(1, r(2))} m`, note: '분모에 끝없는 소수가 있어서 줄자에 표시하기 어려워요.' },
          { html: `${fr(`1 × ${r(2)}`, `${r(2)} × ${r(2)}`)}`, note: '분모와 분자에 똑같이 √2를 곱해요. (1을 곱한 셈이라 값은 그대로)' },
          { html: `= ${fr(r(2), 2)} m`, note: '√2 × √2 = 2, 분모가 깔끔한 자연수가 됐어요.' },
          { html: `= 1.41421… ÷ 2 ≈ <b>0.707 m</b>`, note: '반으로 나누기만 하면 끝. 줄자 70.7 cm에 표시!' }] },
        { title: '타일 한 변 ' + fr(6, r(3)) + ' cm', max: 5, unit: 'cm', val: 2 * Math.sqrt(3), lbl: '≈ 3.46 cm', mark: 3, steps: [
          { html: `타일 한 변 = ${fr(6, r(3))} cm`, note: '6 ÷ 1.732…를 하기 전에 모양부터 바꿔요.' },
          { html: `${fr(`6 × ${r(3)}`, `${r(3)} × ${r(3)}`)} = ${fr(`6${r(3)}`, 3)}`, note: '분모·분자에 √3을 곱해요.' },
          { html: `= 2${r(3)} cm`, note: '6 ÷ 3 = 2로 약분' },
          { html: `= 2 × 1.732… ≈ <b>3.46 cm</b>`, note: '곱셈 한 번이면 끝!' }] },
        { title: '끈 길이 ' + fr(r(2), r(5)) + ' m', max: 1, unit: 'm', val: Math.sqrt(10) / 5, lbl: '≈ 0.632 m', mark: 3, steps: [
          { html: `끈 길이 = ${fr(r(2), r(5))} m`, note: '분모에 √5가 있어요.' },
          { html: `${fr(`${r(2)} × ${r(5)}`, `${r(5)} × ${r(5)}`)}`, note: '분모·분자에 √5를 곱해요.' },
          { html: `= ${fr(r(10), 5)} m`, note: '√2 × √5 = √10' },
          { html: `= 3.1622… ÷ 5 ≈ <b>0.632 m</b>`, note: '5로 나누기는 쉬워요.' }] },
        { title: '막대 ' + fr(4, `2${r(2)}`) + ' m', max: 2, unit: 'm', val: Math.SQRT2, lbl: '≈ 1.414 m', mark: 3, steps: [
          { html: `막대 길이 = ${fr(4, `2${r(2)}`)} m`, note: '먼저 약분할 수 있는지 봐요.' },
          { html: `= ${fr(2, r(2))}`, note: '4와 2를 2로 약분' },
          { html: `= ${fr(`2${r(2)}`, 2)} = ${r(2)} m`, note: '분모·분자에 √2를 곱하면 2가 약분돼요.' },
          { html: `≈ <b>1.414 m</b>`, note: '결국 √2 m였어요!' }] },
      ];
      probs.forEach((p) => { p.onStep = (si, side) => ruler(side, p.max, p.unit, p.val, si >= p.mark, p.lbl); });
      const st = M.stepper(probs, { side: true });
      el.append(cmp, st.el);
      return st.cleanup;
    },
  });

  /* =========================================================
     9. 액자 나란히 걸기: 제곱근의 덧셈과 뺄셈
     ========================================================= */
  M.reg('u1a8', {
    unit: U, sec: 5, page: 38, kind: 'op', title: '정사각형 액자를 나란히 걸면 벽은 몇 m?',
    scene: {
      icon: '◇', tag: '복도 갤러리',
      html: '넓이로 주문한 정사각형 액자들을 복도 벽에 <b>나란히</b> 걸어요. 벽의 길이는 액자들의 한 변을 모두 더한 만큼 필요해요.',
      q: `${r(2)} + ${r(8)} + ${r(18)}, 이 길이를 한 번에 말할 수 있을까?`,
    },
    concept: `<p>${r(8)} = ${r('4 × 2')} = 2${r(2)}처럼 근호 안을 간단히 하면 같은 막대(${r(2)})가 몇 개인지 보여요. 같은 막대끼리는 개수만 더하면 돼요.</p>
      <p><b>m${r('a')} + n${r('a')} = (m + n)${r('a')}</b>, m${r('a')} − n${r('a')} = (m − n)${r('a')}</p>
      <p>근호 안이 다르면 합칠 수 없어요. ${r(2)} + ${r(3)} ≠ ${r(5)} (막대 길이를 비교해 보면 바로 보여요.)</p>`,
    mount(el) {
      const frames = [2, 8, 18, 32, 3, 12, 27, 5];
      const color = { 2: '#e0975c', 3: '#7cc8b2', 5: '#a9bfea' };
      let sel = new Set([2, 8, 18]), split = false, wasSplit = false;
      const chips = h('div', { class: 'cards' });
      const svg = M.svg(1000, 372);
      /* 갤러리 벽과 마루 (한 번만): 벽 아래 끝이 액자 아래 끝 */
      svg.append(A0.scene('room', { w: 1000, h: 372, ground: 214, window: false, wall: '#eaf3fa', floor: '#dcbb8d' }), s('rect', { x: 0, y: 224, width: 1000, height: 148, fill: '#fff', 'fill-opacity': .72, ...FL }));
      [150, 400, 650].forEach((x) => svg.append(s('path', { d: `M${x - 9},0 h18 l8,14 h-34 Z`, fill: D3.face('#51677b'), ...FL }), s('path', { d: `M${x - 16},14 L${x - 100},206 H${x + 100} L${x + 16},14 Z`, fill: '#fff6cf', opacity: .34 })));
      const g = s('g'); svg.append(g); const jiu = stand(svg, 'jiu', 936, 246, 150, { look: -.8 }); let seen = new Set(), wonK = '';
      const total = h('div', { class: 'u1-read' }), dec = h('div', { class: 'big' });
      const modeSeg = M.seg([{ label: '액자 그대로', value: false }, { label: '같은 막대로 재기', value: true }], false, (v) => { split = v; draw(); });
      function drawChips() {
        M.clear(chips);
        frames.forEach((n) => {
          const [c, rr] = M.simpSqrt(n);
          chips.append(h('button', { class: 'u1-chip' + (sel.has(n) ? ' on' : ''), onclick: () => { sel.has(n) ? sel.delete(n) : sel.add(n); drawChips(); draw(); } }, h('small', null, `넓이 ${n}㎡`), h('span', { html: `한 변 ${r(n)}` })));
        });
      }
      function draw() {
        M.clear(g);
        const list = frames.filter((n) => sel.has(n));
        const sum = list.reduce((t, n) => t + Math.sqrt(n), 0);
        const maxS = list.reduce((m, n) => Math.max(m, Math.sqrt(n)), 1);
        const k = Math.min(70, 820 / Math.max(sum, 1), 165 / maxS);
        let x = 40; const BASE = 200;
        list.forEach((n) => {
          const sz = Math.sqrt(n) * k, [c, rr] = M.simpSqrt(n);
          const fw = Math.max(4, Math.min(10, sz * 0.09)), ty = BASE - sz, f = s('g'), W1 = '#b87f47'; g.append(f);
          if (ty - 16 > 22) f.append(s('path', { d: `M${x + sz * 0.2},${ty + 2} L${x + sz / 2},${ty - 14} L${x + sz * 0.8},${ty + 2}`, fill: 'none', stroke: '#698093', 'stroke-width': 1.8 }), s('circle', { cx: x + sz / 2, cy: ty - 15, r: 4.5, fill: D3.ball('#8fa3b5') }));
          f.append(s('rect', { x, y: ty, width: sz, height: sz, fill: A0.mat.wood(W1), filter: 'url(#jm-sh-lg)' }));
          f.append(s('path', { d: `M${x},${ty} h${sz} l${-fw},${fw} h${-(sz - 2 * fw)} Z`, fill: '#fff', 'fill-opacity': .34, opacity: 1 }), s('path', { d: `M${x},${ty} v${sz} l${fw},${-fw} v${-(sz - 2 * fw)} Z`, fill: '#fff', 'fill-opacity': .16, opacity: 1 }), s('path', { d: `M${x + sz},${ty} v${sz} l${-fw},${-fw} v${-(sz - 2 * fw)} Z`, fill: '#2b1503', 'fill-opacity': .26, opacity: 1 }), s('path', { d: `M${x},${BASE} h${sz} l${-fw},${-fw} h${-(sz - 2 * fw)} Z`, fill: '#2b1503', 'fill-opacity': .38, opacity: 1 }));
          f.append(s('rect', { x: x + fw, y: ty + fw, width: sz - 2 * fw, height: sz - 2 * fw, fill: A0.mat.paper('#ffffff'), opacity: 1 }), s('path', { d: `M${x + fw + 1.5},${BASE - fw} V${ty + fw + 1.5} H${x + sz - fw}`, fill: 'none', stroke: '#122a49', 'stroke-opacity': .25, 'stroke-width': 3 }));
          f.append(s('path', { d: `M${x + fw},${BASE - fw} L${x + sz * .36},${BASE - sz * .34} L${x + sz * .55},${BASE - sz * .2} L${x + sz * .72},${BASE - sz * .3} L${x + sz - fw},${BASE - sz * .14} V${BASE - fw} Z`, fill: D3.face(color[rr] || '#abcee6'), 'fill-opacity': .55, ...FL }));
          f.append(HT(x + sz / 2, BASE - sz / 2 + 4, '√' + n, { sz: Math.min(24, sz / 2.3), w: 4 }));
          if (!seen.has(n) && svg.isConnected) A0.drop(f, { h: 60 });
          if (split) {
            const piece = Math.sqrt(rr) * k;
            for (let i = 0; i < c; i++) { const q = slab(x + i * piece + 1, BASE + 34, piece - 4, 26, 5, color[rr] || '#cccccc', { rx: 5 }); g.append(q); if (svg.isConnected && wasSplit !== split) A0.pop(q, { delay: i * 70 }); }
            g.append(HT(x + sz / 2, BASE + 88, c > 1 ? c + '√' + rr : '√' + rr, { sz: Math.min(20, Math.max(16, sz / 2.4)) }));
          } else {
            g.append(slab(x + 1, BASE + 34, sz - 4, 26, 5, '#8fc0e2', { rx: 5 }), HT(x + sz / 2, BASE + 88, '√' + n, { sz: Math.min(20, Math.max(16, sz / 2.4)) }));
          }
          x += sz;
        });
        if (list.length) g.append(s('path', { d: `M40,${BASE + 112} H${x} M40,${BASE + 102} v20 M${x},${BASE + 102} v20`, fill: 'none', stroke: GOLD, 'stroke-width': 3.4, 'stroke-linecap': 'round' }), HT((40 + x) / 2, BASE + 148, '필요한 벽 길이', { sz: 21, c: '#8a5a12' }));
        seen = new Set(list); wasSplit = split;
        /* 모두 같은 막대로 재어지면(합칠 수 있으면) 기뻐하기 */
        const one = split && list.length > 1 && new Set(list.map((n) => M.simpSqrt(n)[1])).size === 1, wk = one ? list.join() : ''; if (wk && wk !== wonK) { jiu.glad(); A0.win(svg, (40 + x) / 2, BASE + 46, { r: 90 }); } wonK = wk;
        if (!list.length) { total.innerHTML = '<small>액자를 골라요</small>'; dec.innerHTML = ''; return; }
        const raw = list.map((n) => r(n)).join(' + ');
        if (!split) total.innerHTML = `<small>벽 길이</small>${raw}`;
        else {
          const groups = {}; list.forEach((n) => { const [c, rr] = M.simpSqrt(n); groups[rr] = (groups[rr] || 0) + c; });
          const parts = Object.entries(groups).map(([rr, c]) => `<span style="color:${color[rr] === '#7cc8b2' ? '#2f8f78' : color[rr] === '#a9bfea' ? BLUE : '#b0612a'}">${c === 1 ? '' : c}${r(rr)}</span>`);
          total.innerHTML = `<small>벽 길이</small>${raw} = ${list.map((n) => M.sqrtHTML(n)).join(' + ')} = ${parts.join(' + ')}`;
        }
        dec.innerHTML = `≈ ${M.num(sum, 3)} m`;
      }
      const demo = h('div', { class: 'svgbox', style: { display: 'none', marginTop: '10px' } });
      const showDemo = () => {
        const W = 940, svgD = M.svg(W, 176), k = 150, bars = [slab(30, 26, Math.sqrt(2) * k, 32, 6, '#e0975c', { rx: 5 }), slab(30 + Math.sqrt(2) * k, 26, Math.sqrt(3) * k, 32, 6, '#7cc8b2', { rx: 5 }), slab(30, 104, Math.sqrt(5) * k, 32, 6, '#a9bfea', { rx: 5 })];
        svgD.append(s('rect', { x: 0, y: 0, width: W, height: 176, fill: A0.mat.wood('#ecd6b4'), ...FL }), s('rect', { x: 0, y: 0, width: W, height: 176, fill: 'url(#ja-vig)', ...FL }), ...bars);
        svgD.append(HT(30 + Math.sqrt(2) * k / 2, 50, '√2', { sz: 20 }), HT(30 + (Math.sqrt(2) + Math.sqrt(3) / 2) * k, 50, '√3', { sz: 20 }), HT(30 + Math.sqrt(5) * k / 2, 128, '√5', { sz: 20 }), HT(48 + (Math.sqrt(2) + Math.sqrt(3)) * k, 50, '√2 + √3 ≈ 3.146', { sz: 21, a: 'start' }), HT(48 + Math.sqrt(5) * k, 128, '√5 ≈ 2.236  (훨씬 짧아요!)', { sz: 21, a: 'start' }));
        requestAnimationFrame(() => bars.forEach((b, i) => A0.drop(b, { h: 40, delay: i * 200 })));
        M.clear(demo).append(svgD); demo.style.display = 'block';
      };
      el.append(h('div', { class: 'ctrls' }, h('b', null, '걸 액자 고르기')), chips,
        h('div', { class: 'ctrls', style: { marginTop: '12px' } }, modeSeg, M.btn('√2 + √3 = √5 일까?', showDemo)),
        h('div', { class: 'svgbox' }, svg), h('div', { class: 'col', style: { marginTop: '10px' } }, total, dec), demo);
      drawChips(); draw();
    },
  });

  /* =========================================================
     10. 보스 퀴즈 (장면 속 질문)
     ========================================================= */
  M.reg('u1a9', {
    unit: U, sec: 6, page: 42, kind: 'quiz', title: 'Ⅰ단원 보스 퀴즈: 생활 속 실수',
    scene: { icon: '✦', tag: '단원 마무리', html: '텃밭, 타일, 복사실, 사진관, 목공방, 갤러리. 오늘 만난 장면들로 돌아가 볼까요?', q: '모둠별로 답을 정한 뒤 하나씩 눌러 보세요.' },
    concept: `<p>제곱근의 뜻 → 성질(${r('a²')} = |a|) → 대소 비교 → 무리수와 실수 → 곱셈·나눗셈(유리화) → 덧셈·뺄셈 순서로 정리해요.</p>`,
    mount(el) {
      el.append(M.quiz([
        { q: '넓이가 49㎡인 정사각형 텃밭이에요. "제곱해서 49가 되는 수"를 모두 고르면?', choices: ['7', '−7', '7과 −7', r(7)], a: 2, ex: '제곱해서 49가 되는 수(49의 제곱근)는 7과 −7. 다만 텃밭 한 변은 길이라서 7 m예요.' },
        { q: `정류장 서쪽 5 m(위치 −5)에 있는 친구. 정사각형 광장의 한 변 ${r('(−5)²')}는?`, choices: ['−5', '5', '±5', '25'], a: 1, ex: `${r('(−5)²')} = ${r(25)} = 5. 거리는 음수가 될 수 없어요.` },
        { q: '타일 가게에서 한 변이 가장 긴 타일은?', choices: ['한 변 3 m', '넓이 8㎡', '넓이 10㎡', `한 변 2${r(2)} m`], a: 2, ex: `한 변 3 m = 넓이 9㎡, 2${r(2)} m = 넓이 8㎡. 넓이가 가장 큰 10㎡가 한 변도 가장 길어요.` },
        { q: '계산기 화면 뒤에 숨은 수가 끝없이, 되풀이 없이 이어지는 것은?', choices: [r('0.04') + ' m', '0.333… kg', r(fr(9, 4)) + ' L', r(8) + ' m'], a: 3, ex: `${r(8)} = 2${r(2)}는 무리수. 나머지는 0.2, ${fr(1, 3)}, ${fr(3, 2)}로 유리수예요.` },
        { q: '사진의 넓이를 3배로 키운 뒤, 다시 넓이를 12배로 키웠어요. 원래보다 가로는 몇 배?', choices: ['6배', r(15) + '배', '36배', `3${r(2)}배`], a: 0, ex: `${r(3)} × ${r(12)} = ${r(36)} = 6배 (넓이는 36배)` },
        { q: `목공방 설계도: 받침 길이 ${fr(6, r(3))} cm. 줄자에 표시하기 쉬운 모양은?`, choices: [`2${r(3)} cm`, `6${r(3)} cm`, `${r(2)} cm`, `3${r(2)} cm`], a: 0, ex: `${fr(`6${r(3)}`, 3)} = 2${r(3)} ≈ 3.46 cm` },
        { q: `넓이 12㎡와 27㎡ 액자를 나란히 걸면 벽 길이는?`, choices: [r(39) + ' m', `5${r(3)} m`, `6${r(3)} m`, `13${r(3)} m`], a: 1, ex: `2${r(3)} + 3${r(3)} = 5${r(3)} m. ${r(3)} 막대가 5개예요.` },
        { q: `${r(2)} = 1.414일 때, 넓이 200㎡ 정사각형 운동장의 한 변은?`, choices: ['14.14 m', '141.4 m', '4.47 m', '1.414 m'], a: 0, ex: `${r(200)} = ${r('100 × 2')} = 10${r(2)} = 14.14 m` },
      ]));
    },
  });
})();
