/* Ⅰ. 실수와 그 계산: 생활 속 장면에서 개념이 드러나는 활동 */
(function () {
  const { h, s, r, fr } = M;
  const U = 'u1';
  const INK = '#2a1d14', GOLD = '#a8742c', GREEN = '#12a36d', RED = '#c9483a', BLUE = '#2f6fed', SOIL = '#b98a52';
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

  M.addCss('u1', `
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
.u1-chip.on { border-color: #a8742c; background: #fff3d6; box-shadow: 0 4px 12px rgba(168,116,44,.2); }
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
      const UNIT = 86, O = 30, SZ = 500;
      const svg = M.svg(SZ, SZ);
      const BW = 5 * UNIT, BY0 = SZ - O - BW;
      svg.append(s('rect', { x: 0, y: 0, width: SZ, height: SZ, fill: D3.face('#f7f1e6'), opacity: 1 }),
        s('path', { d: lipR(O, BY0, BW, BW, 8), fill: '#b9a47e', opacity: 1 }), s('path', { d: lipB(O, BY0, BW, BW, 8), fill: '#cdb994', opacity: 1 }),
        s('rect', { x: O, y: BY0, width: BW, height: BW, fill: D3.face('#efe4cf'), opacity: 1 }));
      for (let i = 0; i <= 5; i++) {
        svg.append(s('line', { x1: O + i * UNIT, y1: SZ - O, x2: O + i * UNIT, y2: SZ - O - 5 * UNIT, stroke: '#dccbab' }));
        svg.append(s('line', { x1: O, y1: SZ - O - i * UNIT, x2: O + 5 * UNIT, y2: SZ - O - i * UNIT, stroke: '#dccbab' }));
        svg.append(s('text', { x: O + i * UNIT, y: SZ - O + 22, class: 'tick', 'text-anchor': 'middle', text: i + ' m' }));
      }
      const sq = s('rect', { x: O, fill: D3.face(SOIL), 'fill-opacity': .62, stroke: '#7a5228', 'stroke-width': 4, 'stroke-dasharray': '10 5' });
      const bedSh = s('rect', { x: O, fill: '#3a2410', opacity: .16, filter: 'url(#jm-blur)' });
      const bedR = s('path', { fill: '#6b4520', opacity: 1 }), bedB = s('path', { fill: '#8a5a2b', opacity: 1 });
      const sprouts = s('g');
      const lbl = s('text', { class: 'sv-lbl', 'text-anchor': 'middle' });
      const albl = s('text', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#4a2f14' });
      svg.append(bedSh, bedR, bedB, sq, sprouts, lbl, albl);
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
        M.clear(sprouts);
        for (let i = 0; i < Math.floor(side); i++) for (let j = 0; j < Math.floor(side); j++) sprouts.append(s('text', { x: O + i * UNIT + UNIT / 2, y: SZ - O - j * UNIT - UNIT / 2 + 8, 'text-anchor': 'middle', 'font-size': 24, fill: D3.ball('#4f9a45'), text: '♣' }));
        lbl.setAttribute('x', O + px / 2); lbl.setAttribute('y', SZ - O - px - 10); lbl.textContent = M.num(side, 3) + ' m';
        albl.setAttribute('x', O + px / 2); albl.setAttribute('y', SZ - O - px / 2 + 8); albl.textContent = px > 90 ? M.num(a2, 6) + '㎡' : '';
        readSide.innerHTML = `<small>한 변</small>${M.num(side, 3)} m`;
        readArea.innerHTML = `<small>넓이</small>${M.num(side, 3)}² = <span style="color:${GOLD}">${M.num(a2, 6)}㎡</span>`;
        const eps = 1e-9; let state;
        if (Math.abs(a2 - A) < eps) { state = '딱 맞음'; cmp.innerHTML = `<span class="tag g">딱 맞아요!</span> 한 변 ${M.num(side, 3)} m`; if (record) M.cheer(`한 변 = ${M.num(side, 3)} m`); }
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
        reveal.style.display = 'block';
        reveal.innerHTML = Number.isInteger(v)
          ? `넓이 ${A}㎡ → 한 변 <b>${v} m</b>. 제곱해서 ${A}이 되는 수는 ${v}와 −${v} 두 개지만, 길이는 ${v} m 하나예요. 기호로 ${r(A)} = ${v}.`
          : `계산기의 √ 버튼: <b>${v.toFixed(10)}…</b><br>소수점 아래가 끝없이 이어지고, 같은 숫자 묶음이 되풀이되지도 않아요. 그래서 이 길이를 그냥 <b>${r(A)} m</b>라고 써요.<br>제곱해서 ${A}이 되는 수는 ${r(A)}와 −${r(A)} 두 개예요.`;
      };
      el.append(
        h('div', { class: 'ctrls' }, h('b', null, '우리 반 텃밭 넓이'), M.seg([9, 16, 2, 5, 10].map((v) => ({ label: v + '㎡', value: v })), 2, setA)),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 360px', maxWidth: '500px' } }, svg),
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
      <p>정수와 비교할 때는 정수도 넓이로 바꿔 봐요. 한 변 3 m = 넓이 9㎡ 이므로 ${r(8)} &lt; 3 &lt; ${r(10)}. 1보다 작은 수는 제곱근이 오히려 커질 수 있어요. 예) ${r('0.04')} = 0.2</p>`,
    mount(el) {
      let ri = 0, next = 0, miss = 0, order = [];
      const info = h('div', { class: 'ctrls' });
      const cards = h('div', { class: 'cards' });
      const slots = h('div', { class: 'slots' });
      const pic = h('div', { class: 'svgbox', style: { display: 'none', marginTop: '14px' } });
      function load(i) {
        ri = i; next = 0; miss = 0;
        const set = tileRounds[ri];
        order = set.slice().sort((a, b) => a.v - b.v);
        M.clear(cards); M.clear(slots); pic.style.display = 'none';
        slots.append(h('span', { class: 'muted' }, '한 변이 가장 짧은 타일부터 차례로 눌러 진열해요'));
        M.shuffle(set).forEach((it) => {
          const c = h('button', { class: 'ncard u1-tcard', onclick: () => pick(it, c) }, h('small', null, it.label), h('b', null, it.show));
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
        const W = 900, H = 340, maxV = order[order.length - 1].v, k = 290 / maxV, X0 = 30, Y0 = 320;
        const cols = ['#e9c27a', '#e0975c', '#d97a62', '#b5c48e', '#7cc8b2', '#a9bfea'];
        const svg = M.svg(W, H);
        order.slice().reverse().forEach((it, j) => {
          const i = order.length - 1 - j, sz = it.v * k;
          svg.append(slab(X0, Y0 - sz, sz, sz, 7, cols[i], { stroke: INK, 'stroke-width': 1.5, gloss: false }));
        });
        order.forEach((it, i) => {
          const y = 40 + i * 46;
          svg.append(D3.box(376, y - 22, 28, 28, 9, cols[i]));
          svg.append(s('text', { x: 424, y, 'font-size': 22, 'font-weight': 800, fill: INK, text: `넓이 ${M.num(it.area, 4)}㎡  →  한 변 ${it.sideT} m` }));
        });
        svg.append(s('text', { x: 380, y: H - 12, 'font-size': 18, fill: '#7d6a52', text: '넓이 순서와 한 변의 길이 순서가 똑같아요' }));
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
      const W = 900, H = 350, BY = 300, UN = 54, X = (v) => W / 2 + v * UN;
      const svg = M.svg(W, H);
      svg.append(s('rect', { x: 0, y: 0, width: W, height: BY, fill: D3.face('#f7fbfe'), opacity: 1 }), s('rect', { x: 0, y: BY, width: W, height: H - BY, fill: D3.face('#efe3ca'), opacity: 1 }));
      svg.append(s('rect', { x: 14, y: BY - 7, width: W - 28, height: 14, rx: 7, fill: D3.face('#cbb894'), opacity: 1 }), s('rect', { x: 16, y: BY + 6, width: W - 32, height: 6, rx: 3, fill: '#a8916a', opacity: 1 }));
      svg.append(s('line', { x1: 14, y1: BY, x2: W - 14, y2: BY, stroke: '#5a4a36', 'stroke-width': 3 }));
      for (let k = -8; k <= 8; k++) svg.append(s('line', { x1: X(k), y1: BY - 7, x2: X(k), y2: BY + 7, stroke: '#5a4a36', 'stroke-width': 2 }), s('text', { x: X(k), y: BY + 30, 'text-anchor': 'middle', class: 'tick', text: M.minus(k) }));
      svg.append(s('text', { x: 24, y: BY - 14, 'font-size': 18, fill: '#7d6a52', 'font-weight': 700, text: '◀ 서쪽 (−)' }), s('text', { x: W - 24, y: BY - 14, 'text-anchor': 'end', 'font-size': 18, fill: '#7d6a52', 'font-weight': 700, text: '동쪽 (+) ▶' }));
      const sq = s('rect', { fill: D3.face('#efd391'), 'fill-opacity': .8, stroke: GOLD, 'stroke-width': 3 });
      const sqTop = s('path', { fill: '#f6e3b4', stroke: GOLD, 'stroke-width': 1.5, opacity: 1 }), sqSide = s('path', { fill: '#c99a45', stroke: GOLD, 'stroke-width': 1.5, opacity: 1 });
      const fSh = D3.shadow(0, BY + 13, 15, 4, .35);
      const sideT = s('text', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: GOLD });
      const areaT = s('text', { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: INK });
      const stop = s('g', null, D3.shadow(X(0) + 6, BY + 4, 12, 3, .3), s('rect', { x: X(0) - 2.5, y: BY - 30, width: 5, height: 30, fill: D3.cyl('#6b5a48') }),
        s('path', { d: lipR(X(0) - 16, BY - 50, 32, 22, 4), fill: '#000000' }), s('rect', { x: X(0) - 16, y: BY - 50, width: 32, height: 22, rx: 4, fill: D3.face('#3d2b1d') }),
        s('rect', { x: X(0) - 16, y: BY - 50, width: 32, height: 11, rx: 4, fill: 'url(#jm-gloss)' }), s('text', { x: X(0), y: BY - 34, 'text-anchor': 'middle', 'font-size': 13, fill: '#f3d592', 'font-weight': 800, text: '정류장' }));
      const friend = s('g', { style: 'cursor:grab' }, s('circle', { r: 24, cy: BY, fill: 'transparent' }), s('circle', { r: 13, cy: BY, fill: RED, stroke: '#fff', 'stroke-width': 3 }));
      const fT = s('text', { y: BY + 49, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: RED });
      svg.append(sqSide, sqTop, sq, sideT, areaT, stop, fSh, friend, fT);
      const rdA = h('div', { class: 'u1-read' }), rdA2 = h('div', { class: 'u1-read' }), rdS = h('div', { class: 'u1-read' }), rdC = h('div', { class: 'big' });
      const tbl = h('div'); const found = h('div', { class: 'infobox', style: { display: 'none', fontSize: '1.15rem' } });
      M.drag(svg, friend, (p) => { a = Math.max(-5, Math.min(5, Math.round((p.x - W / 2) / UN * 2) / 2)); upd(); });
      function upd() {
        const x0 = Math.min(X(0), X(a)), sz = Math.abs(a) * UN;
        sq.setAttribute('x', x0); sq.setAttribute('y', BY - sz); sq.setAttribute('width', sz); sq.setAttribute('height', sz);
        const dd = sz > 0 ? Math.min(16, 6 + sz * 0.05) : 0;
        sqTop.setAttribute('d', topF(x0, BY - sz, sz, dd)); sqSide.setAttribute('d', sideF(x0 + sz, BY - sz, sz, dd));
        fSh.setAttribute('cx', X(a) + 3);
        sideT.setAttribute('x', x0 + sz / 2 + 6); sideT.setAttribute('y', BY - sz - 20); sideT.textContent = a ? '한 변 ' + M.num(Math.abs(a)) + ' m' : '';
        areaT.setAttribute('x', x0 + sz / 2); areaT.setAttribute('y', BY - sz / 2 + 8); areaT.textContent = Math.abs(a) >= 1.5 ? M.num(a * a) + '㎡' : '';
        friend.querySelectorAll('circle').forEach((c) => c.setAttribute('cx', X(a)));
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
        if (rows.some((x) => x < 0) && rows.some((x) => x > 0)) { found.style.display = 'block'; found.innerHTML = `발견! a가 양수이면 ${r('a²')} = a, a가 음수이면 ${r('a²')} = <b>−a</b>. 넓이를 거친 한 변은 언제나 0 이상이에요.`; }
      };
      el.append(h('div', { class: 'svgbox' }, svg), h('p', { class: 'muted', style: { margin: '6px 0 10px' } }, '빨간 점(친구)을 좌우로 끌어 보세요. 0.5 m 단위로 움직여요.'),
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
      const g = s('g'); svg.append(g);
      const rd1 = h('div', { class: 'u1-read' }), rd2 = h('div', { class: 'u1-read' }), gap = h('div', { class: 'big' });
      const fracBox = h('div');
      const sl = M.slider({ label: '세로 ÷ 가로', min: 1, max: 2, step: 0.001, value: x, fmt: (v) => M.num(v, 3) + '배', onInput: (v) => { x = v; upd(true); } });
      const nud = (d) => { x = Math.max(1, Math.min(2, +(x + d).toFixed(3))); sl.set(x); upd(true); };
      let hit = false;
      function upd(user) {
        M.clear(g);
        const w = U0, hgt = U0 * x, X0 = 90, Y0 = 380;
        g.append(s('text', { x: X0 + w / 2, y: 26, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: INK, text: '원래 종이' }));
        [[8, '#e6dccb'], [4, '#f1eadf']].forEach(([o, c]) => g.append(s('rect', { x: X0 + o, y: Y0 - hgt + o, width: w, height: hgt, fill: c, stroke: '#c9b896', 'stroke-width': 1.2, opacity: 1 })));
        g.append(s('rect', { x: X0, y: Y0 - hgt, width: w, height: hgt, fill: '#fff', stroke: INK, 'stroke-width': 3, filter: 'url(#jm-sh-lg)' }));
        g.append(s('rect', { x: X0, y: Y0 - hgt, width: w, height: hgt / 2, fill: D3.face('#e9c27a'), 'fill-opacity': .5, opacity: 1 }));
        g.append(s('rect', { x: X0, y: Y0 - hgt, width: w, height: hgt / 4, fill: 'url(#jm-gloss)' }));
        g.append(s('line', { x1: X0 - 12, y1: Y0 - hgt / 2, x2: X0 + w + 12, y2: Y0 - hgt / 2, stroke: RED, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }));
        g.append(s('text', { x: X0 + w + 16, y: Y0 - hgt / 2 + 6, 'font-size': 16, fill: RED, 'font-weight': 700, text: '접는 선' }));
        g.append(s('text', { x: X0 + w / 2, y: Y0 + 0 - hgt - 8, 'text-anchor': 'middle', class: 'tick', text: '가로 1' }));
        g.append(s('text', { x: X0 - 10, y: Y0 - hgt / 2 + 30, 'text-anchor': 'end', class: 'tick', text: '세로 ' + M.num(x, 3) }));
        /* 반 접은 종이를 세워서, 짧은 변을 원래 가로와 같게 맞춰 비교 */
        const ratio2 = 2 / x, X1 = 520, w2 = U0, h2 = U0 * ratio2;
        g.append(s('text', { x: X1 + w2 / 2, y: 26, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: INK, text: '반 접어 세운 종이 (크기 맞춤)' }));
        [[8, '#e6dccb'], [4, '#f1eadf']].forEach(([o, c]) => g.append(s('rect', { x: X1 + o, y: Y0 - h2 + o, width: w2, height: h2, fill: c, stroke: '#c9b896', 'stroke-width': 1.2, opacity: 1 })));
        g.append(s('rect', { x: X1, y: Y0 - h2, width: w2, height: h2, fill: '#fffaf0', stroke: GOLD, 'stroke-width': 3, filter: 'url(#jm-sh-lg)' }));
        g.append(s('rect', { x: X1, y: Y0 - h2, width: w2, height: h2, fill: D3.face('#e9c27a'), 'fill-opacity': .4, opacity: 1 }));
        g.append(s('rect', { x: X1, y: Y0 - h2, width: w2, height: h2 / 4, fill: 'url(#jm-gloss)' }));
        g.append(s('rect', { x: X1, y: Y0 - hgt, width: w, height: hgt, fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
        g.append(s('text', { x: X1 + w2 + 14, y: Y0 - h2 + 18, 'font-size': 16, fill: GOLD, 'font-weight': 700, text: '반 접은 종이' }));
        g.append(s('text', { x: X1 + w2 + 14, y: Y0 - hgt + 40, 'font-size': 16, fill: INK, 'font-weight': 700, text: '- - 원래 모양' }));
        rd1.innerHTML = `<small>원래 종이</small>세로 ÷ 가로 = ${M.num(x, 3)}`;
        rd2.innerHTML = `<small>반 접은 종이</small>세로 ÷ 가로 = 1 ÷ ${M.num(x / 2, 4)} = ${M.num(ratio2, 4)}`;
        const d = Math.abs(x - ratio2);
        if (d < 0.0015) { gap.innerHTML = `<span class="tag g">같은 모양!</span> 그런데 ${M.num(x, 3)}² = ${M.num(x * x, 6)}, 정확히 2는 아니에요`; if (user && !hit) { hit = true; M.cheer('거의 같은 모양!'); } }
        else { hit = false; gap.innerHTML = `<span class="tag ${x < ratio2 ? '' : 'r'}">모양 차이 ${M.num(d, 4)}</span> ${x < ratio2 ? '세로를 더 길게' : '세로를 더 짧게'}`; }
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
      el.append(M.sortGame({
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
      }));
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
      const W = 960, H = 380, BY = 300, UN = 100, X = (v) => W / 2 + v * UN, Y = (v) => BY - v * UN;
      const svg = M.svg(W, H);
      svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: D3.face('#f2f6ea'), opacity: 1 }));
      const grid = s('g'); svg.append(grid);
      for (let i = -4; i <= 4; i++) grid.append(s('line', { x1: X(i), y1: BY, x2: X(i), y2: BY - 3 * UN, stroke: '#eadcc2' }));
      for (let j = 1; j <= 3; j++) grid.append(s('line', { x1: X(-4.7), y1: Y(j), x2: X(4.7), y2: Y(j), stroke: '#eadcc2' }));
      svg.append(s('rect', { x: 10, y: BY + 4, width: W - 20, height: 8, rx: 4, fill: '#a8916a', opacity: 1 }), s('rect', { x: 8, y: BY - 7, width: W - 16, height: 14, rx: 7, fill: D3.face('#dccaa6'), opacity: 1 }));
      svg.append(s('line', { x1: 10, y1: BY, x2: W - 10, y2: BY, stroke: '#5a4a36', 'stroke-width': 2.5 }));
      for (let k = -4; k <= 4; k++) svg.append(s('line', { x1: X(k), y1: BY - 9, x2: X(k), y2: BY + 9, stroke: '#5a4a36', 'stroke-width': 2.5 }), s('text', { x: X(k), y: BY + 34, 'text-anchor': 'middle', 'font-size': 20, fill: '#5a4a36', 'font-weight': 700, text: M.minus(k) }));
      const layer = s('g'); svg.append(layer);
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
          layer.append(s('path', { d: sideF(fx0 + fw, Y(b), fh, 12), fill: '#7f9a57', opacity: 1 }), s('path', { d: topF(fx0, Y(b), fw, 12), fill: '#cfdcae', opacity: 1 }),
            s('rect', { x: fx0, y: Y(b), width: fw, height: fh, fill: D3.face('#b5c48e'), 'fill-opacity': .6, stroke: '#5f7a3a', 'stroke-width': 3 }));
          layer.append(s('text', { x: (X(x0) + X(x1)) / 2, y: BY + 60, 'text-anchor': 'middle', 'font-size': 18, fill: '#5f7a3a', 'font-weight': 800, text: '가로 ' + a + ' m' }));
          layer.append(s('text', { x: X(x1) + dir * 14, y: Y(b / 2) + 6, 'text-anchor': dir > 0 ? 'start' : 'end', 'font-size': 18, fill: '#5f7a3a', 'font-weight': 800, text: '세로 ' + b + ' m' }));
        }
        if (st >= 2) {
          layer.append(s('line', { x1: X(x0) + 2, y1: BY + 3, x2: X(x1) + 2, y2: Y(b) + 3, stroke: '#3a2410', 'stroke-opacity': .22, 'stroke-width': 7, 'stroke-linecap': 'round' }), s('line', { x1: X(x0), y1: BY, x2: X(x1), y2: Y(b), stroke: RED, 'stroke-width': 5, 'stroke-linecap': 'round' }), s('line', { x1: X(x0), y1: BY - 1.5, x2: X(x1), y2: Y(b) - 1.5, stroke: '#f2a597', 'stroke-width': 1.5, 'stroke-linecap': 'round' }));
          layer.append(s('text', { x: (X(x0) + X(x1)) / 2 - dir * 18, y: Y(b / 2) - 14, 'text-anchor': 'middle', 'font-size': 24, fill: RED, 'font-weight': 800, text: '√' + (a * a + b * b) }));
        }
        if (st >= 3) {
          const ang0 = Math.atan2(b, dir * a), angEnd = dir > 0 ? 0 : Math.PI, R = d * UN;
          const sx = X(x0) + R * Math.cos(ang0), sy = BY - R * Math.sin(ang0);
          const arc = s('path', { fill: 'none', stroke: RED, 'stroke-width': 2.5, 'stroke-dasharray': '7 6' });
          const rope = s('line', { x1: X(x0), y1: BY, stroke: '#8a5d2e', 'stroke-width': 5, 'stroke-linecap': 'round' });
          const ropeSh = s('line', { x1: X(x0) + 3, y1: BY + 4, stroke: '#3a2410', 'stroke-opacity': .22, 'stroke-width': 7, 'stroke-linecap': 'round' });
          const ropeHi = s('line', { x1: X(x0), y1: BY - 1.5, stroke: '#e2bd88', 'stroke-width': 1.6, 'stroke-linecap': 'round' });
          layer.append(arc, ropeSh, rope, ropeHi);
          const hitC = s('circle', { r: 28, fill: 'transparent' }), dotC = s('circle', { r: 12, fill: RED, stroke: '#fff', 'stroke-width': 3 });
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
          const px = X(x0 + dir * d);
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
      const W = 900, H = 380, UN = 100, X0 = 40, Y0 = 360;
      const svgA = M.svg(W, H);
      const gA = s('g'); svgA.append(gA);
      const rdA = h('div', { class: 'u1-read' }), rdB = h('div', { class: 'big' });
      let hitA = false;
      const slA = M.slider({ label: '가로 배율', min: 1, max: 3.2, step: 0.01, value: 1, fmt: (v) => M.num(v, 2) + '배', onInput: (v) => { m = v; drawA(true); } });
      function photo(g, x, y, sz, label, faded) {
        if (faded) g.append(s('rect', { x, y: y - sz, width: sz, height: sz, fill: 'none', stroke: '#a08a6a', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
        else {
          const t = Math.max(3, Math.min(7, sz * 0.04));
          g.append(s('path', { d: lipR(x, y - sz, sz, sz, t), fill: '#b8ab95', opacity: 1 }), s('path', { d: lipB(x, y - sz, sz, sz, t), fill: '#d2c6b1', opacity: 1 }));
          g.append(s('rect', { x, y: y - sz, width: sz, height: sz, fill: D3.face('#d6e8f5'), filter: 'url(#jm-sh-lg)' }));
          g.append(s('circle', { cx: x + sz * 0.3, cy: y - sz * 0.7, r: sz * 0.1, fill: '#f0c46a' }));
          g.append(s('path', { d: `M${x} ${y} L${x + sz * 0.38} ${y - sz * 0.45} L${x + sz * 0.6} ${y - sz * 0.25} L${x + sz * 0.75} ${y - sz * 0.38} L${x + sz} ${y} Z`, fill: D3.face('#a9c27c'), opacity: 1 }));
          g.append(s('path', { d: `M${x + sz * 0.38} ${y - sz * 0.45} L${x + sz * 0.46} ${y - sz * 0.36} L${x + sz * 0.3} ${y - sz * 0.36} Z`, fill: '#ffffff', 'fill-opacity': .7, opacity: 1 }));
          g.append(s('rect', { x, y: y - sz, width: sz, height: sz * 0.45, fill: 'url(#jm-gloss)' }));
          g.append(s('rect', { x, y: y - sz, width: sz, height: sz, fill: 'none', stroke: INK, 'stroke-width': 3 }));
        }
        if (label) g.append(s('text', { x: x + sz / 2, y: y - sz - 10, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: INK, text: label }));
      }
      function drawA(user) {
        M.clear(gA);
        photo(gA, X0, Y0, UN, '원래 사진');
        const bx = 200, sz = m * UN;
        photo(gA, bx, Y0, sz, '확대한 사진');
        for (let i = 1; i < 4; i++) { if (i * UN < sz) { gA.append(s('line', { x1: bx + i * UN, y1: Y0, x2: bx + i * UN, y2: Y0 - sz, stroke: GOLD, 'stroke-dasharray': '4 4' })); gA.append(s('line', { x1: bx, y1: Y0 - i * UN, x2: bx + sz, y2: Y0 - i * UN, stroke: GOLD, 'stroke-dasharray': '4 4' })); } }
        gA.append(s('text', { x: 560, y: 120, 'font-size': 26, 'font-weight': 800, fill: INK, text: `넓이: ${M.num(m * m, 4)}배` }));
        gA.append(s('text', { x: 560, y: 160, 'font-size': 18, fill: '#7d6a52', text: '점선 칸 하나 = 원래 사진 1장 크기' }));
        rdA.innerHTML = `<small>가로 ${M.num(m, 2)}배 → 넓이</small>${M.num(m, 2)}² = ${M.num(m * m, 4)}배 <small style="margin-left:10px">목표 ${K}배</small>`;
        const best = Math.round(Math.sqrt(K) * 100) / 100;
        if (Math.abs(m - best) < 0.001) { rdB.innerHTML = `<span class="tag g">주문 완료</span> 가로 ${M.num(m, 2)}배 ≈ ${r(K)}배${Number.isInteger(Math.sqrt(K)) ? ' = ' + Math.sqrt(K) + '배' : ' (= ' + Math.sqrt(K).toFixed(5) + '…)'}`; if (user && !hitA) { hitA = true; M.cheer(`넓이 ${K}배 = 가로 ${r(K)}배`); } }
        else { hitA = false; rdB.innerHTML = m * m < K ? '<span class="tag">넓이가 모자라요</span>' : '<span class="tag r">넓이가 넘쳐요</span>'; }
      }
      /* B. 두 번 나눠 확대 */
      let a = 2, b = 3;
      const svgB = M.svg(W, 400);
      const gB = s('g'); svgB.append(gB);
      const rdC = h('div', { class: 'u1-read' }), rdD = h('div', { class: 'u1-read' });
      function drawB() {
        M.clear(gB);
        const u = 60, Y = 380;
        const s1 = Math.sqrt(a) * u, s2 = Math.sqrt(a) * Math.sqrt(b) * u;
        photo(gB, 20, Y, u, '원래');
        gB.append(s('text', { x: 20 + u + 22, y: Y - 30, 'font-size': 26, fill: GOLD, 'font-weight': 800, text: '→' }));
        photo(gB, 120, Y, s1, `넓이 ${a}배`);
        gB.append(s('text', { x: 120 + s1 + 14, y: Y - 30, 'font-size': 26, fill: GOLD, 'font-weight': 800, text: '→' }));
        const x3 = 120 + s1 + 50;
        photo(gB, x3, Y, s2, `다시 ${b}배 (총 ${a * b}배)`);
        photo(gB, x3, Y, Math.sqrt(a * b) * u, null, true);
        gB.append(s('text', { x: x3 + s2 + 16, y: Y - s2 / 2, 'font-size': 18, fill: '#7d6a52', 'font-weight': 700, text: '점선: 한 번에' }));
        gB.append(s('text', { x: x3 + s2 + 16, y: Y - s2 / 2 + 24, 'font-size': 18, fill: '#7d6a52', 'font-weight': 700, text: `${a * b}배로 확대` }));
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
    const W = 520, H = 170, L = 30, R = 490, X = (v) => L + v / max * (R - L);
    const svg = M.svg(W, H);
    svg.append(s('rect', { x: L - 10, y: 104, width: R - L + 24, height: 10, rx: 5, fill: '#3a2410', opacity: .14, filter: 'url(#jm-blur)' }));
    svg.append(s('rect', { x: L - 12, y: 46, width: R - L + 28, height: 62, rx: 8, fill: '#b07f2e', opacity: 1 }));
    svg.append(s('rect', { x: L - 14, y: 40, width: R - L + 28, height: 62, rx: 8, fill: D3.face('#f6dc9c'), stroke: '#a8742c', 'stroke-width': 2, opacity: 1 }));
    svg.append(s('rect', { x: L - 14, y: 40, width: R - L + 28, height: 20, rx: 8, fill: 'url(#jm-gloss)' }));
    svg.append(s('rect', { x: R + 12, y: 34, width: 9, height: 74, rx: 3, fill: D3.cyl('#a9a399'), opacity: 1 }));
    const minor = max / 50;
    for (let i = 0; i <= 50; i++) { const v = i * minor, big = i % 10 === 0, mid = i % 5 === 0; svg.append(s('line', { x1: X(v), y1: 40, x2: X(v), y2: 40 + (big ? 30 : mid ? 20 : 11), stroke: INK, 'stroke-width': big ? 2 : 1 })); if (big) svg.append(s('text', { x: X(v), y: 94, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: INK, text: M.num(v, 2) + (i === 50 ? unit : '') })); }
    if (show) {
      svg.append(s('line', { x1: X(val), y1: 26, x2: X(val), y2: 110, stroke: RED, 'stroke-width': 3 }));
      svg.append(s('path', { d: `M${X(val) - 9} 14 L${X(val) + 9} 14 L${X(val)} 28 Z`, fill: D3.face(RED) }), s('circle', { cx: X(val), cy: 10, r: 6, fill: RED }));
      svg.append(s('text', { x: X(val), y: 140, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: RED, text: label }));
    } else svg.append(s('text', { x: W / 2, y: 140, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: '#7d6a52', text: '아직 어디에 표시할지 몰라요' }));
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
      let sel = new Set([2, 8, 18]), split = false;
      const chips = h('div', { class: 'cards' });
      const svg = M.svg(900, 360);
      const g = s('g'); svg.append(g);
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
        g.append(s('rect', { x: 20, y: 20, width: 860, height: BASE - 10, fill: D3.face('#f8f1e3'), opacity: 1 }));
        g.append(s('rect', { x: 20, y: 20, width: 860, height: 8, fill: D3.face('#d9c6a2'), opacity: 1 }), s('rect', { x: 20, y: BASE + 4, width: 860, height: 6, fill: '#cdb994', opacity: 1 }), s('rect', { x: 20, y: BASE + 10, width: 860, height: 3, fill: '#a8916a', opacity: 1 }));
        list.forEach((n) => {
          const sz = Math.sqrt(n) * k, [c, rr] = M.simpSqrt(n);
          const fw = Math.max(4, Math.min(10, sz * 0.09)), ty = BASE - sz;
          if (ty - 16 > 30) g.append(s('path', { d: `M${x + sz * 0.2},${ty + 2} L${x + sz / 2},${ty - 14} L${x + sz * 0.8},${ty + 2}`, fill: 'none', stroke: '#8a7a64', 'stroke-width': 1.5 }), s('circle', { cx: x + sz / 2, cy: ty - 15, r: 4, fill: '#8a7a64' }));
          g.append(s('rect', { x: x + 4, y: ty + 6, width: sz, height: sz, fill: '#3a2410', opacity: .18, filter: 'url(#jm-blur)' }));
          g.append(s('rect', { x, y: ty, width: sz, height: sz, fill: D3.face('#9a6a3a'), opacity: 1 }));
          g.append(s('path', { d: `M${x},${ty} h${sz} l${-fw},${fw} h${-(sz - 2 * fw)} Z`, fill: '#c08d58', opacity: 1 }), s('path', { d: `M${x},${ty} v${sz} l${fw},${-fw} v${-(sz - 2 * fw)} Z`, fill: '#b07d4a', opacity: 1 }));
          g.append(s('rect', { x: x + fw, y: ty + fw, width: sz - 2 * fw, height: sz - 2 * fw, fill: '#fffdf8', opacity: 1 }));
          g.append(s('path', { d: `M${x + fw},${ty + fw} h${sz - 2 * fw} v3 h${-(sz - 2 * fw) + 3} v${sz - 2 * fw - 3} h-3 Z`, fill: '#d9ccb5', opacity: 1 }));
          g.append(s('text', { x: x + sz / 2, y: BASE - sz / 2 + 7, 'text-anchor': 'middle', 'font-size': Math.min(20, sz / 2.5), 'font-weight': 800, fill: INK, text: '√' + n }));
          if (split) {
            const piece = Math.sqrt(rr) * k;
            for (let i = 0; i < c; i++) g.append(slab(x + i * piece, BASE + 30, piece - 4, 24, 4, color[rr] || '#cccccc', { rx: 5, stroke: INK, 'stroke-width': 1 }));
            g.append(s('text', { x: x + sz / 2, y: BASE + 80, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: INK, text: c > 1 ? c + '√' + rr : '√' + rr }));
          } else {
            g.append(slab(x, BASE + 30, sz - 4, 24, 4, '#d9c6a2', { rx: 5, stroke: INK, 'stroke-width': 1 }));
            g.append(s('text', { x: x + sz / 2, y: BASE + 80, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: INK, text: '√' + n }));
          }
          x += sz;
        });
        g.append(s('line', { x1: 40, y1: BASE + 110, x2: x, y2: BASE + 110, stroke: GOLD, 'stroke-width': 3 }), s('line', { x1: 40, y1: BASE + 100, x2: 40, y2: BASE + 120, stroke: GOLD, 'stroke-width': 3 }), s('line', { x1: x, y1: BASE + 100, x2: x, y2: BASE + 120, stroke: GOLD, 'stroke-width': 3 }));
        g.append(s('text', { x: (40 + x) / 2, y: BASE + 145, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: GOLD, text: '필요한 벽 길이' }));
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
        const W = 900, svgD = M.svg(W, 150), k = 150;
        svgD.append(slab(30, 20, Math.sqrt(2) * k, 28, 5, '#e0975c', { rx: 5 }), slab(30 + Math.sqrt(2) * k, 20, Math.sqrt(3) * k, 28, 5, '#7cc8b2', { rx: 5 }));
        svgD.append(s('text', { x: 40 + (Math.sqrt(2) + Math.sqrt(3)) * k, y: 42, 'font-size': 20, 'font-weight': 800, fill: INK, text: '√2 + √3 ≈ 3.146' }));
        svgD.append(slab(30, 80, Math.sqrt(5) * k, 28, 5, '#a9bfea', { rx: 5 }));
        svgD.append(s('text', { x: 40 + Math.sqrt(5) * k, y: 102, 'font-size': 20, 'font-weight': 800, fill: INK, text: '√5 ≈ 2.236  (훨씬 짧아요!)' }));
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
