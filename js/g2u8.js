/* 중2 Ⅷ. 경우의 수와 확률 : 직접 고르고 던지고 뽑으며 확률을 발견하는 활동 */
(function () {
  const { h, s, fr } = M, AR = M.art;
  const winAt = (svg, x, y, r = 120) => svg.isConnected && AR.win(svg, x, y, { r });
  const U = 'g2u8';
  const INK = '#112135', SUB = '#587186', RED = '#d23f3a', BLUE = '#2a62d4', GREEN = '#11895c', GOLD = '#e0a52c', ORG = '#e0762a';
  const mix = M.mixColor;
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 18, 'font-weight': o.w || 800, fill: o.c || INK, text: t }); if (o.halo) { e.setAttribute('stroke', o.halo); e.setAttribute('stroke-width', 5); e.setAttribute('paint-order', 'stroke'); e.setAttribute('stroke-linejoin', 'round'); } g.append(e); return e; };
  /* 기약분수와 처음 분수를 함께 보여 주기 */
  const fe = (a, b) => { const g = M.gcd(a, b); return a === 0 ? fr(0, b) + ' = 0' : a === b ? fr(a, b) + ' = 1' : g > 1 ? fr(a, b) + ' = ' + fr(a / g, b / g) : fr(a, b); };
  /* 숫자를 읽는 소리에 맞춘 조사 */
  const bat = (n) => '013678'.includes(String(n).slice(-1));
  const ga = (n) => n + (bat(n) ? '이' : '가');
  /* 움직임: 화면을 떠나면 한꺼번에 멈춘다 */
  function anims() {
    const set = new Set();
    return {
      run(dur, step, done) {
        const o = { id: 0, tm: 0 }; const t0 = performance.now(); let over = false;
        const end = () => { if (over) return; over = true; cancelAnimationFrame(o.id); clearTimeout(o.tm); set.delete(o); step(1); done && done(); };
        const f = (t) => { if (over) return; const k = Math.min(1, (t - t0) / dur); if (k >= 1) return end(); step(k < 0 ? 0 : k); o.id = requestAnimationFrame(f); };
        o.id = requestAnimationFrame(f); o.tm = setTimeout(end, dur + 350); o.kill = () => { over = true; cancelAnimationFrame(o.id); clearTimeout(o.tm); };
        set.add(o); return o;
      },
      wait(ms, fn) { const o = {}; const id = setTimeout(() => { set.delete(o); fn(); }, ms); o.kill = () => clearTimeout(id); set.add(o); },
      stop() { set.forEach((o) => o.kill()); set.clear(); },
    };
  }

  M.addCss('g2u8', `
    .g8-top { display: flex; gap: 10px 16px; flex-wrap: wrap; align-items: center; margin-bottom: 12px; }
    .g8-main { flex: 1.75; min-width: 0; flex-basis: 460px; }
    .g8-side { flex: 1; min-width: 0; flex-basis: 290px; }
    .g8-eq, .g8-mis, .g8-guess, .g8-side p { word-break: keep-all; }
    .g8-eq { background: linear-gradient(180deg, #fdfdfd, #edf7fd); border: 2px solid #97ccfe; border-radius: 16px; padding: 12px 16px; font-size: 1.25rem; line-height: 1.7; box-shadow: 0 4px 0 #bce0f9, 0 10px 20px rgba(29, 93, 145, .12); }
    .g8-eq b { font-size: 1.4rem; color: #00619f; }
    .g8-guess { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 10px 14px; font-size: 1.1rem; font-weight: 700; }
    .g8-found { display: flex; flex-wrap: wrap; gap: 6px; }
    .g8-ord { display: inline-flex; gap: 3px; padding: 4px 7px; background: #fff; border: 1px solid var(--line); border-radius: 999px; box-shadow: 0 2px 0 #c5deef; }
    .g8-ord.new { animation: g8pop .45s; border-color: #d99a2b; }
    @keyframes g8pop { 0% { transform: scale(.4); } 70% { transform: scale(1.14); } 100% { transform: scale(1); } }
    .g8-ball { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 800; font-size: .95rem; text-shadow: 0 1px 2px rgba(0, 0, 0, .45); box-shadow: inset -3px -4px 6px rgba(0, 0, 0, .3), inset 3px 3px 5px rgba(255, 255, 255, .5), 0 2px 3px rgba(2, 37, 80, .3); background: var(--c); }
    .g8-tw { width: 100%; overflow-x: auto; }
    .g8-pt { border-collapse: separate; border-spacing: 4px; margin: 0 auto; }
    .g8-pt th { font-size: 1.05rem; padding: 2px 4px; min-width: 34px; }
    .g8-pt td { width: 48px; height: 42px; text-align: center; border-radius: 9px; background: linear-gradient(180deg, #fff, #d8edfb); box-shadow: 0 2px 0 #b0cee9; font-weight: 800; font-size: 1.05rem; cursor: pointer; padding: 0; transition: transform .15s, background .25s; }
    .g8-heat { font-variant-numeric: tabular-nums; } .g8-pt.g8-heat td { width: 54px; height: 48px; font-size: 1.5rem; font-weight: 900; } .g8-pt.g8-heat th { font-size: 1.3rem; }
    .g8-bars { background: #fffaf0; border: 1px solid #ecd9b4; border-radius: 14px; padding: 10px 12px 8px; margin-bottom: 12px; } .g8-bars .hd { display: block; text-align: center; font-size: 1.1rem; margin-bottom: 6px; } .g8-bars .bs { display: flex; justify-content: center; align-items: flex-end; gap: 5px; } .g8-bars .bs > div { flex: 1 1 0; max-width: 42px; display: grid; gap: 2px; justify-items: stretch; text-align: center; } .g8-bars .bs i { display: block; height: 13px; border-radius: 3px; } .g8-bars em { font-style: normal; font-weight: 800; font-size: 1.02rem; color: #6b5330; } .g8-bars .bs b { font-size: 1.3rem; font-weight: 900; line-height: 1.3; } .g8-bars .top b { background: #ffdf8a; border-radius: 8px; }
    .g8-pt td:hover { transform: translateY(-2px); }
    .g8-pt td.x { background: repeating-linear-gradient(45deg, #cce1f0, #cce1f0 5px, #dff0fb 5px, #dff0fb 10px); box-shadow: none; cursor: default; }
    .g8-pt td.on { background: linear-gradient(180deg, #ffe29b, #eeb242); box-shadow: 0 2px 0 #338fd9; }
    .g8-pt td.tw { background: linear-gradient(180deg, #ffeec6, #f6d48a); box-shadow: 0 2px 0 #5cb3fd; outline: 2px dashed #c48a22; outline-offset: -4px; }
    .g8-pt td.a { background: linear-gradient(180deg, #7fa8f5, #3566d6); color: #fff; box-shadow: 0 2px 0 #1f429a; }
    .g8-pt td.b { background: linear-gradient(180deg, #ffb87a, #e0762a); color: #fff; box-shadow: 0 2px 0 #9c4b12; }
    .g8-pt td.hit { outline: 4px solid #e4f3fe; outline-offset: -3px; }
    .g8-scene { perspective: 900px; display: flex; flex-wrap: wrap; gap: 34px; justify-content: center; align-items: center; min-height: 170px; border-radius: 18px; background: radial-gradient(ellipse at 50% 20%, #3f7a5c, #1e4a38 70%, #12342a); box-shadow: inset 0 0 0 8px #185b8f, inset 0 0 0 10px #133561, inset 0 14px 30px rgba(0, 0, 0, .45); padding: 18px; }
    /* 실험대: 나무 책상 위에서 던지고, 그림자가 높이를 따라 변한다 */
    .g8-lab { position: relative; border-radius: 18px; overflow: hidden; background: #e4f1fa; box-shadow: 0 1px 2px rgba(13, 30, 53, .25), 0 10px 22px rgba(13, 30, 53, .2); } .g8-lab > svg { display: block; width: 100%; height: auto; }
    .g8-hop { position: absolute; left: 58%; top: 50%; width: max-content; transform: translate(-50%, -50%); perspective: 900px; } .g8-hop .g8-obj::after { display: none; }
    .g8-fsh { position: absolute; left: 58%; top: 52%; width: 150px; height: 34px; margin: 46px 0 0 -64px; border-radius: 50%; background: radial-gradient(closest-side, rgba(30, 14, 4, .62), rgba(30, 14, 4, .3) 45%, rgba(30, 14, 4, 0)); }
    .g8-fsh.tall { margin-top: 62px; width: 116px; margin-left: -48px; }
    .g8-say { position: absolute; right: 10px; top: 10px; padding: 5px 15px; border-radius: 14px 14px 4px 14px; font-weight: 800; font-size: 1.15rem; color: #112135; background: linear-gradient(135deg, #fff, #e9f4fc); box-shadow: 0 1px 2px rgba(13, 30, 53, .3), 2px 7px 12px rgba(13, 30, 53, .2); }
    .g8-obj { flex: none; position: relative; transform-style: preserve-3d; transform: rotateX(-16deg) rotateY(-20deg); }
    .g8-obj::after { content: ""; position: absolute; left: -12%; right: -12%; bottom: -26px; height: 24px; border-radius: 50%; background: rgba(0, 0, 0, .42); filter: blur(7px); transform: translateZ(-10px); }
    .g8-spin { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform .75s cubic-bezier(.2, .75, .25, 1.05); }
    .g8-f { position: absolute; inset: 0; border-radius: 15%; background: linear-gradient(145deg, #ffffff, #d8e9f5 62%, #afcbe3); box-shadow: inset 0 0 0 1.5px #a3c2dc, inset -4px -5px 10px rgba(43, 100, 148, .28); display: grid; grid-template: repeat(3, 1fr) / repeat(3, 1fr); padding: 13%; }
    .g8-pip { width: 74%; height: 74%; place-self: center; border-radius: 50%; background: radial-gradient(circle at 60% 66%, #384c67, #061528 70%); box-shadow: inset 0 2px 3px rgba(0, 0, 0, .7), 0 1px 0 rgba(255, 255, 255, .8); }
    .g8-pip.r { background: radial-gradient(circle at 60% 66%, #f2756c, #b21f1b 70%); }
    .g8-f, .g8-cf, .g8-yf { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
    .g8-core { position: absolute; inset: 3%; background: #b8d3e6; border-radius: 10%; }
    .g8-cf { position: absolute; inset: 0; border-radius: 50%; display: grid; place-items: center; font-weight: 900; font-size: 2.2rem; color: #0a5c95; text-shadow: 0 2px 0 #d8eefd, 0 -1px 0 #6b3f08; background: radial-gradient(circle at 34% 28%, #fff4cf, #efc458 48%, #b57d1c); box-shadow: inset 0 0 0 6px #d9a437, inset 0 0 0 9px #2483cc; }
    .g8-cf.bk { color: #46525f; text-shadow: 0 2px 0 #fff, 0 -1px 0 #37424e; background: radial-gradient(circle at 34% 28%, #ffffff, #c9d2da 48%, #7c8893); box-shadow: inset 0 0 0 6px #aab5bf, inset 0 0 0 9px #6f7b86; }
    .g8-ce { position: absolute; inset: 0; border-radius: 50%; background: #1a7ac1; }
    .g8-yf { position: absolute; inset: 0; border-radius: 26px / 46px; display: grid; place-items: center; font-weight: 900; }
    .g8-log { width: 100%; border-collapse: collapse; background: #fff; font-size: 1.02rem; }
    .g8-log th, .g8-log td { border: 1px solid var(--line); padding: 6px 8px; text-align: center; font-variant-numeric: tabular-nums; }
    .g8-log th { background: var(--soft); }
    .g8-lane { position: relative; height: 38px; border-radius: 999px; background: #cae1f1; box-shadow: inset 0 3px 6px rgba(21, 57, 103, .3); overflow: hidden; }
    .g8-lane i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px; transition: width .3s; box-shadow: inset 0 5px 6px rgba(255, 255, 255, .45), inset 0 -5px 7px rgba(0, 0, 0, .25); }
    .g8-lane span { position: absolute; left: 14px; top: 0; line-height: 38px; font-weight: 800; color: #112135; text-shadow: 0 1px 0 rgba(255, 255, 255, .6); }
    .g8-chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .g8-chip { border: 0; border-radius: 12px; padding: 8px 13px; font-weight: 800; font-size: 1.05rem; cursor: pointer; background: linear-gradient(180deg, #fff, #d3eafa); color: #112135; box-shadow: 0 3px 0 #a4c9e2; }
    .g8-chip:active { transform: translateY(2px); box-shadow: 0 1px 0 #a4c9e2; }
    .g8-chip.on { background: linear-gradient(180deg, #243b5a, #112135); color: #b2dffe; box-shadow: 0 3px 0 #020c1f; }
    .g8-chip.a { background: linear-gradient(180deg, #7fa8f5, #3566d6); color: #fff; box-shadow: 0 3px 0 #1f429a; }
    .g8-chip.b { background: linear-gradient(180deg, #ffb87a, #e0762a); color: #fff; box-shadow: 0 3px 0 #9c4b12; }
    .g8-mis { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: 12px; background: #fff; border: 1px solid var(--line); font-weight: 700; }
    .g8-mis.ok { background: #e0f4e8; border-color: #7cc79c; color: #0b6b45; }
    .g8-mis i { flex: none; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: .95rem; background: #d3e9f8; color: #587186; }
    .g8-mis.ok i { background: #11895c; color: #fff; }
    @media (max-width: 640px) {
      .g8-main, .g8-side { flex-basis: 100%; min-width: 0; }
      .g8-pt.g8-heat td { width: 40px; height: 40px; font-size: 1.25rem; } .g8-pt.g8-heat th { font-size: 1.05rem; } .g8-pt { border-spacing: 2px; } .g8-pt td { width: 38px; height: 36px; font-size: .95rem; } .g8-pt th { min-width: 24px; font-size: .92rem; padding: 0 2px; }
      .g8-scene { min-height: 140px; gap: 26px; } .g8-eq { font-size: 1.1rem; }
    }
  `);

  /* ---------- 그림 조각 ---------- */
  const SHIRTS = ['#d8534f', '#3f7fd8', '#3da36b', '#e2a33a'], PANTS = ['#3a4f7c', '#8a6a4a', '#5d6470'];
  const SN = ['빨강 상의', '파랑 상의', '초록 상의', '노랑 상의'], PN = ['남색 하의', '갈색 하의', '회색 하의'];
  function shirt(cx, cy, w, c) {
    const k = w / 100, g = s('g', { transform: 'translate(' + cx + ',' + cy + ') scale(' + k + ')', filter: 'url(#jm-sh)' });
    g.append(
      s('path', { d: 'M-22,-46 Q0,-30 22,-46 L50,-28 L40,2 L27,-6 L29,46 Q0,53 -29,46 L-27,-6 L-40,2 L-50,-28 Z', fill: M.d3.cyl(c), stroke: mix(c, '#000000', .42), 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
      s('path', { d: 'M-22,-46 Q0,-30 22,-46 Q0,-20 -22,-46 Z', fill: mix(c, '#000000', .4) }),
      s('path', { d: 'M-27,-6 L-24,-24 M27,-6 L24,-24 M-12,10 Q-15,30 -10,46 M13,4 Q17,26 12,47', fill: 'none', stroke: mix(c, '#000000', .3), 'stroke-width': 2, 'stroke-linecap': 'round', opacity: .7 }),
      s('path', { d: 'M-17,-26 Q-20,8 -18,38', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .3 }));
    return g;
  }
  function pants(cx, cy, w, c) {
    const k = w / 100, g = s('g', { transform: 'translate(' + cx + ',' + cy + ') scale(' + k + ')', filter: 'url(#jm-sh)' });
    g.append(
      s('path', { d: 'M-27,-48 L27,-48 L33,48 L7,49 L0,-10 L-7,49 L-33,48 Z', fill: M.d3.cyl(c), stroke: mix(c, '#000000', .45), 'stroke-width': 1.6, 'stroke-linejoin': 'round' }),
      s('rect', { x: -28, y: -50, width: 56, height: 9, rx: 3, fill: mix(c, '#000000', .35) }),
      s('path', { d: 'M0,-41 L0,-10 M-18,-34 Q-22,8 -21,46 M18,-34 Q22,8 21,46', fill: 'none', stroke: mix(c, '#000000', .35), 'stroke-width': 1.8, opacity: .8 }),
      s('path', { d: 'M-24,-30 Q-27,6 -27,38', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .25 }));
    return g;
  }

  /* 1. 축제 의상 대여소 : 또는(더하기)과 동시에(곱하기) */
  M.reg('g2u8a1', {
    unit: U, sec: 0, order: 1, page: 233, kind: 'op', title: '축제 의상 대여소: 하나만 고를까, 한 벌로 고를까',
    scene: { icon: '♪', tag: '학교 축제 전날', html: '무대 의상 대여소에 <b>상의</b>와 <b>하의</b>가 걸려 있어요. 어떤 반은 상의 <b>또는</b> 하의 중 하나만 빌리고, 어떤 반은 상의와 하의를 하나씩 골라 <b>한 벌</b>로 빌려요.', q: '똑같은 옷이 걸려 있는데, 두 반이 고를 수 있는 경우의 수도 같을까?' },
    concept: '<ul><li><b>사건</b>: 같은 조건에서 반복할 수 있는 실험이나 관찰로 나타나는 결과예요. 사건이 일어나는 모든 가짓수가 그 사건의 <b>경우의 수</b>예요.</li><li>사건 A가 일어나는 경우의 수가 m, 사건 B가 일어나는 경우의 수가 n이고, 두 사건이 <b>동시에 일어나지 않을 때</b><br>(A 또는 B가 일어나는 경우의 수) = m + n</li><li>A가 일어나는 m가지 각각에 대하여 B가 n가지씩 일어날 때<br>(A와 B가 동시에 일어나는 경우의 수) = m × n</li><li>여기서 "동시에"는 같은 순간이라는 뜻보다 <b>둘 다 고른다</b>는 뜻에 가까워요.</li></ul>',
    notes: { ask: ['나뭇가지 그림에서 가지 하나는 무엇을 뜻하나요?', '하의가 한 벌 더 들어오면 경우의 수는 각각 몇 가지씩 늘어나나요?', '우리 주변에서 더하는 상황과 곱하는 상황을 하나씩 말해 볼까요?'], err: ['"또는"과 "동시에"를 구별하지 않고 숫자만 보고 무조건 곱함', '한 벌을 고르는 상황에서 상의 수와 하의 수를 더함'], min: 12 },
    mount(el) {
      const A = anims();
      let mode = 'and', m = 3, n = 2, guess = 5, grown = false, pick = null;
      const W = 760, H = 470, svg = M.svg(W, H), side = h('div', { class: 'col g8-side' }), eq = h('div', { class: 'g8-eq' });
      const pv = M.svg(300, 170);
      /* 배경과 점원은 한 번만 만든다 */
      const shop = AR.scene('room', { w: W, h: H, ground: H - 66, window: false, wall: '#dcecf8' }), clerk = AR.PEOPLE.jiu({ h: 150, pose: 'pointL', look: -.7 }), cg = s('g', { transform: 'translate(712,456)' }), leafBg = s('g'); cg.append(clerk); leafBg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: AR.mat.paper('#eef7fd') }), s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#ja-vig)' }));
      const st1 = M.stepperNum({ label: '상의', min: 2, max: 4, value: m, onChange: (v) => { m = v; reset(); } });
      const st2 = M.stepperNum({ label: '하의', min: 2, max: 3, value: n, onChange: (v) => { n = v; reset(); } });
      const gs = M.stepperNum({ label: '내 예상', min: 1, max: 20, value: guess, onChange: (v) => { guess = v; if (!grown) say(); } });
      const total = () => (mode === 'and' ? m * n : m + n);
      const grow = M.btn('나뭇가지 키우기', () => { grown = true; draw(true); A.wait(1500, () => M.cheer(guess === total() ? '예상이 맞았어요!' : '예상과 비교해 봐요', guess === total() ? 'good' : 'info')); A.wait(1500, () => { clerk.pose('cheer').face('happy'); if (guess === total()) winAt(svg, 400, 230, 190); }); }, 'primary');
      function reset() { grown = false; pick = null; clerk.pose('pointL').face('smile'); draw(false); }
      function say() {
        if (!grown) { eq.innerHTML = '모두 몇 가지일까요? 예상한 수를 정하고 <b style="font-size:1.15rem">나뭇가지 키우기</b>를 눌러요.'; return; }
        const t = total();
        eq.innerHTML = (mode === 'and' ? '상의 하나마다 하의가 ' + n + '가지씩 붙어요.<br>' + Array(m).fill(n).join(' + ') + ' = <b>' + m + ' × ' + n + ' = ' + t + '</b>(가지)' : '상의 하나로 끝나거나 하의 하나로 끝나요.<br><b>' + m + ' + ' + n + ' = ' + t + '</b>(가지)') + '<br><span style="font-size:1.05rem">내 예상은 ' + guess + '가지였어요.</span>';
      }
      function drawPick() {
        M.clear(pv);
        pv.append(s('rect', { x: 0, y: 0, width: 300, height: 170, fill: AR.mat.paper('#f3f9fd') }), s('rect', { x: 0, y: 0, width: 300, height: 170, fill: 'url(#ja-vig)' }), s('rect', { x: 14, y: 24, width: pick ? 200 : 272, height: 9, rx: 4.5, fill: AR.mat.wood('#a9753e'), filter: 'url(#jm-sh)' }));
        if (!pick) { T(pv, 150, 100, grown ? '끝에 있는 옷을 눌러 보세요' : '고른 옷이 여기에 걸려요', { sz: 19, c: SUB, w: 700 }); return; }
        const both = pick.a != null && pick.b != null;
        { const w = AR.PEOPLE.seoa({ h: 122, top: pick.a != null ? SHIRTS[pick.a] : '#eef3f7', bottom: pick.b != null ? PANTS[pick.b] : '#c9d6e0', face: 'happy', pose: 'wave', look: -.4 }), q = s('g', { transform: 'translate(252,162)' }); q.append(w); pv.append(q); AR.pop(w); }
        [[pick.a, both ? 64 : 114], [pick.b, both ? 164 : 114]].forEach(([v, x], i) => { if (v == null) return; pv.append(s('path', { d: 'M' + x + ',33 v10 M' + (x - 26) + ',54 L' + x + ',43 L' + (x + 26) + ',54', stroke: '#6b8092', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }), i ? pants(x, 98, 88, PANTS[v]) : shirt(x, 98, 88, SHIRTS[v])); });
        T(pv, 112, 164, [pick.a != null ? SN[pick.a] : '', pick.b != null ? PN[pick.b] : ''].filter(Boolean).join(' + '), { sz: 17 });
      }
      function branch(x1, y1, x2, y2, delay, animate, c) {
        const d = 'M' + x1 + ',' + y1 + ' C' + (x1 + (x2 - x1) * .5) + ',' + y1 + ' ' + (x1 + (x2 - x1) * .45) + ',' + y2 + ' ' + x2 + ',' + y2;
        [[c || '#6b4423', 8], [mix(c || '#6b4423', '#ffffff', .42), 2.6]].forEach(([col, w], i) => {
          const p = s('path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', pathLength: 1, transform: i ? 'translate(0,-1.4)' : null });
          if (animate) { p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1; p.style.transition = 'stroke-dashoffset .5s ease ' + delay + 's'; requestAnimationFrame(() => requestAnimationFrame(() => (p.style.strokeDashoffset = 0))); }
          svg.append(p);
        });
      }
      function pop(g, delay, animate) { if (animate) { g.style.opacity = 0; g.style.transition = 'opacity .35s ' + delay + 's'; requestAnimationFrame(() => requestAnimationFrame(() => (g.style.opacity = 1))); } svg.append(g); }
      function leaf(a, b, x, y, size, delay, animate, no) {
        const on = pick && pick.a === a && pick.b === b, g = s('g', { style: { cursor: 'pointer' }, onclick: () => { pick = { a, b }; draw(false); } });
        const two = a != null && b != null, w = two ? 112 : 66, hh = size + 6;
        g.append(s('rect', { x: x, y: y - hh / 2, width: w, height: hh, rx: 9, fill: on ? '#ffe29b' : '#fdfdfd', stroke: on ? '#c98a1e' : '#b3d1ec', 'stroke-width': on ? 3 : 1.5, filter: 'url(#jm-sh)' }));
        if (two) g.append(shirt(x + 32, y, size, SHIRTS[a]), pants(x + 80, y, size, PANTS[b])); else g.append(a != null ? shirt(x + 33, y, size, SHIRTS[a]) : pants(x + 33, y, size, PANTS[b]));
        T(g, x + w + 22, y + 6, no, { sz: 17, c: '#8a4a12' });
        pop(g, delay, animate);
      }
      function draw(animate) {
        M.clear(svg); M.d3.ensure();
        const y0 = H / 2 + 8;
        if (!grown) {
          /* 옷걸이 봉에 걸린 옷 */
          svg.append(shop, cg);
          [['상의', m, 40, 96], ['하의', n, 40, 282]].forEach(([nm, k, x, y], r) => {
            T(svg, 62, y + 52, nm, { sz: 24 });
            svg.append(s('rect', { x: 110, y: y - 12, width: 540, height: 13, rx: 6.5, fill: AR.mat.metal('#aebfcd'), filter: 'url(#jm-sh)' }));
            for (let i = 0; i < k; i++) { const cx = 190 + i * 140; svg.append(s('path', { d: 'M' + cx + ',' + (y - 6) + ' v14 M' + (cx - 32) + ',' + (y + 22) + ' L' + cx + ',' + (y + 8) + ' L' + (cx + 32) + ',' + (y + 22), stroke: '#7a5a36', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }), r ? pants(cx, y + 72, 112, PANTS[i]) : shirt(cx, y + 72, 112, SHIRTS[i])); }
          });
        } else {
          svg.append(leafBg, cg);
          if (mode === 'and') {
            const L = m * n, gap = (H - 60) / L, ly = (i, j) => 48 + gap * (i * n + j + .5), sy = (i) => 48 + gap * (i * n + n / 2);
            T(svg, 270, 26, '상의 고르기', { c: SUB }); T(svg, 520, 26, '하의까지 고르면 한 벌', { c: SUB });
            for (let i = 0; i < m; i++) { branch(66, y0, 236, sy(i), 0, animate); for (let j = 0; j < n; j++) branch(304, sy(i), 462, ly(i, j), .55 + i * .12, animate, '#8a5a30'); }
            for (let i = 0; i < m; i++) { const g = s('g'); g.append(shirt(270, sy(i), 66, SHIRTS[i])); pop(g, .35, animate); for (let j = 0; j < n; j++) leaf(i, j, 470, ly(i, j), Math.min(40, gap - 9), .85 + i * .12, animate, String(i * n + j + 1)); }
          } else {
            const L = m + n, gap = (H - 60) / L, ly = (i) => 48 + gap * (i + .5) + (i >= m ? 6 : -6);
            T(svg, 420, 26, '하나만 고르면 끝', { c: SUB });
            for (let i = 0; i < L; i++) branch(66, y0, 380, ly(i), i * .1, animate);
            for (let i = 0; i < L; i++) leaf(i < m ? i : null, i < m ? null : i - m, 388, ly(i), Math.min(50, gap - 12), .4 + i * .1, animate, String(i + 1));
            [[0, m - 1, '상의에서 ' + m + '가지', '#b4452f'], [m, L - 1, '하의에서 ' + n + '가지', '#2f4f92']].forEach(([a, b, t, c]) => { const y1 = ly(a) - gap / 2 + 7, y2 = ly(b) + gap / 2 - 7; svg.append(s('path', { d: 'M520,' + y1 + ' q14,0 14,14 V' + (y2 - 14) + ' q0,14 -14,14', fill: 'none', stroke: c, 'stroke-width': 4 })); T(svg, 548, (y1 + y2) / 2 + 7, t, { a: 'start', sz: 21, c }); });
          }
          svg.append(M.d3.shadow(50, y0 + 34, 30, 7)); svg.append(s('circle', { cx: 50, cy: y0, r: 29, fill: M.d3.ball('#b9803f'), 'data-d3': 1 })); T(svg, 50, y0 + 7, '시작', { sz: 19, c: '#fff' });
        }
        grow.disabled = grown; say(); drawPick();
      }
      side.append(h('div', { class: 'g8-guess' }, gs.el, '가지'), h('div', { class: 'ctrls' }, grow, M.btn('옷걸이로 돌아가기', reset, 'ghost')), eq, h('div', { class: 'svgbox' }, pv));
      el.append(h('div', { class: 'g8-top' }, M.seg([{ label: '상의와 하의를 하나씩 (한 벌)', value: 'and' }, { label: '상의 또는 하의 중 하나만', value: 'or' }], mode, (v) => { mode = v; reset(); }), st1.el, st2.el), M.row(h('div', { class: 'g8-main svgbox' }, svg), side));
      draw(false);
      return () => A.stop();
    },
  });

  /* 2. 줄 서기와 대표 뽑기 : 자리 채우기, 순서가 있는 경우와 없는 경우 */
  const KIDS = [['가온', '가', '#d8534f'], ['나래', '나', '#3f7fd8'], ['다솔', '다', '#2f9e68'], ['라온', '라', '#d9962a'], ['마루', '마', '#8a5cc9']];
  /* 이름표와 옷 색은 그대로, 생김새는 저마다 다르게 */
  const LOOK = [{ hair: 'bob', hairC: '#3a2c2a', skin: 0 }, { hair: 'pony', hairC: '#5a3a28', skin: 0 }, { hair: 'short', hairC: '#24304a', skin: 1 }, { hair: 'curly', hairC: '#2f2a35', skin: 2 }, { hair: 'cap', hairC: '#2b3447', capC: '#5b4bb5', skin: 1 }];
  function kid(x, y, hh, c, name, o = {}) { /* (x, y)는 발끝 */
    const i = KIDS.findIndex((q) => q[0] === name), g = s('g', { transform: 'translate(' + x + ',' + y + ')' }), w = AR.person({ ...LOOK[i], h: hh, top: c, bottom: '#44577d', ...o }), t = s('g', { transform: 'translate(0,' + (-hh * .41) + ')' });
    t.append(s('rect', { x: -25, y: -13, width: 50, height: 25, rx: 7, fill: M.d3.face('#ffffff'), stroke: c, 'stroke-width': 2, filter: 'url(#jm-sh)' })); T(t, 0, 6.5, name, { sz: 19, c: mix(c, '#000000', .3) });
    g.append(s('rect', { x: -44, y: -hh - 4, width: 88, height: hh + 8, fill: '#fff', 'fill-opacity': 0 }), w, t); return g;
  }

  M.reg('g2u8a2', {
    unit: U, sec: 0, order: 2, page: 236, kind: 'op', title: '사진 줄 서기와 대표 뽑기: 순서가 중요할까?',
    scene: { icon: '◎', tag: '동아리 사진 찍는 날', html: '동아리 친구들이 <b>한 줄로 서서</b> 사진을 찍고, <b>회장과 부회장</b>을 뽑고, 축제에 나갈 <b>대표 2명</b>도 뽑으려고 해요. 친구를 눌러 빈자리를 하나씩 채워 봐요.', q: '두 명을 뽑는 것은 같은데, 회장·부회장과 대표 2명은 경우의 수가 왜 다를까?' },
    concept: '<ul><li>자리를 하나씩 채울 때 <b>앞자리에 선 사람은 다음 자리에 올 수 없어요</b>. 그래서 고를 수 있는 사람이 한 명씩 줄어요.</li><li>4명이 한 줄로 서는 경우의 수: 4 × 3 × 2 × 1 = 24</li><li>4명 중에서 회장 1명, 부회장 1명을 뽑는 경우의 수: 4 × 3 = 12</li><li>4명 중에서 대표 2명을 뽑는 경우의 수: (가, 나)와 (나, 가)가 같은 경우이므로 ' + fr('4 × 3', 2) + ' = 6</li><li>모든 팀이 서로 한 번씩 겨루는 리그전의 경기 수도 대표 2명을 뽑는 것과 똑같이 세요.</li></ul>',
    notes: { ask: ['둘째 자리에 올 수 있는 사람은 왜 한 명 줄었나요?', '표에서 색이 함께 켜지는 두 칸은 무엇을 뜻하나요?', '4팀이 모두 한 번씩 경기하면 몇 경기인가요? 어느 활동과 같나요?'], err: ['같은 사람이 두 자리에 올 수 있다고 보고 4 × 4로 계산', '대표 2명을 뽑을 때 2로 나누지 않음'], min: 14 },
    mount(el) {
      const A = anims();
      let mode = 'line', n = 3, seat = [], found = [], showRule = false, last = null;
      const W = 760, H = 380, svg = M.svg(W, H), stageBg = AR.scene('gym', { w: W, h: H, ground: 150, window: false, wall: '#dbeaf4' }); let drop = -1;
      const stat = h('div', { class: 'g8-eq' }), list = h('div', { class: 'g8-found' }), tb = h('div', { class: 'g8-tw' });
      const K = () => (mode === 'line' ? n : 2);
      const total = () => (mode === 'line' ? (n === 3 ? 6 : 24) : mode === 'role' ? n * (n - 1) : n * (n - 1) / 2);
      const keyOf = (a) => (mode === 'pair' ? a.slice().sort() : a).join('');
      const seatName = (i) => (mode === 'line' ? ['첫째', '둘째', '셋째', '넷째'][i] + ' 자리' : mode === 'role' ? ['회장', '부회장'][i] : ['대표', '대표'][i]);
      const nWrap = h('div');
      function drawN() { M.clear(nWrap).append(M.seg((mode === 'line' ? [3, 4] : [3, 4, 5]).map((v) => ({ label: v + '명', value: v })), n, (v) => { n = v; reset(); })); }
      function reset() { seat = []; found = []; showRule = false; last = null; draw(); }
      function put(i) { if (seat.includes(i) || seat.length >= K()) return; seat.push(i); drop = seat.length - 1; if (seat.length === K()) save(); draw(); }
      function save() {
        const k = keyOf(seat);
        if (found.includes(k)) { last = k; M.cheer(mode === 'pair' ? '이미 뽑은 두 사람이에요' : '이미 찾은 순서예요', 'info'); return; }
        found.push(k); last = k;
        if (found.length === total()) { showRule = true; M.cheer('모든 경우를 찾았어요!'); A.wait(60, () => winAt(svg, W / 2, 110, 200)); }
      }
      function allCases() { const o = []; const go = (a) => { if (a.length === K()) { const k = keyOf(a); if (!o.includes(k)) o.push(k); return; } for (let i = 0; i < n; i++) if (!a.includes(i)) go(a.concat(i)); }; go([]); return o; }
      function rule() {
        if (mode === 'line') return Array.from({ length: n }, (_, i) => n - i).join(' × ') + ' = <b>' + total() + '</b>(가지)<br><span style="font-size:1.05rem">앞자리에 선 사람은 빠지니까 한 명씩 줄어요.</span>';
        if (mode === 'role') return '회장 ' + n + '명 × 부회장 ' + (n - 1) + '명 = <b>' + total() + '</b>(가지)<br><span style="font-size:1.05rem">(가, 나)와 (나, 가)는 맡은 일이 바뀌므로 다른 경우예요.</span>';
        return fr(n + ' × ' + (n - 1), 2) + ' = <b>' + total() + '</b>(가지)<br><span style="font-size:1.05rem">(가, 나)와 (나, 가)는 같은 두 사람이라서 2번씩 세었어요.</span>';
      }
      function draw() {
        M.clear(svg); M.d3.ensure();
        svg.append(stageBg); const full = seat.length === K();
        const k = K(), x0 = W / 2 - (k - 1) * 82, left = [];
        for (let i = 0; i < n; i++) if (!seat.includes(i)) left.push(i);
        for (let i = 0; i < k; i++) {
          const x = x0 + i * 164, cur = i === seat.length;
          svg.append(M.d3.box(x - 60, 158, 110, 30, 18, cur ? '#e0a52c' : '#a9753e')); T(svg, x - 5, 180, seatName(i), { sz: 18, c: '#fff' });
          if (seat[i] != null) { const g = kid(x + 4, 153, 116, KIDS[seat[i]][2], KIDS[seat[i]][0], full ? { pose: 'cheer', face: 'happy' } : {}); g.style.cursor = 'pointer'; M.keyClick(g).addEventListener('click', () => { if (seat.length === k) seat = seat.slice(0, i); else seat = seat.slice(0, i); draw(); }); svg.append(g); if (i === drop) { drop = -1; AR.drop(g, { h: 34, ms: 480 }); } }
          else { svg.append(s('rect', { x: x - 34, y: 50, width: 76, height: 98, rx: 30, fill: cur ? '#eef8fe' : '#ffffff', opacity: .8, stroke: cur ? '#c98a1e' : '#a9b6bc', 'stroke-width': 3, 'stroke-dasharray': '8 6' })); T(svg, x + 4, 108, '?', { sz: 30, c: cur ? '#c98a1e' : '#a9b6bc' }); }
          if (i <= seat.length && (i < seat.length || seat.length < k)) T(svg, x + 2, 24, '올 수 있는 사람 ' + (n - i) + '명', { sz: 17.5, c: '#8a4a12', halo: '#eef5fa' });
        }
        T(svg, 20, 226, seat.length < k ? '누구를 ' + (mode === 'pair' ? '대표로 뽑을까요?' : seatName(seat.length) + (mode === 'line' ? '에 세울까요?' : '으로 뽑을까요?')) : '자리가 다 찼어요. 다음 경우를 만들어 봐요.', { a: 'start', sz: 20, halo: '#f1dcc0' });
        left.forEach((i, j) => { const g = kid(90 + j * 140, 368, 124, KIDS[i][2], KIDS[i][0], { look: .3 }); g.style.cursor = 'pointer'; M.keyClick(g).addEventListener('click', () => put(i)); g.setAttribute('role', 'button'); g.setAttribute('aria-label', KIDS[i][0]); svg.append(g); });
        /* 찾은 경우 */
        M.clear(list); found.forEach((c) => list.append(h('span', { class: 'g8-ord' + (c === last ? ' new' : '') }, [...c].map((d) => h('span', { class: 'g8-ball', style: { '--c': KIDS[d][2] } }, KIDS[d][1])))));
        stat.innerHTML = '찾은 경우 <b>' + found.length + '</b>가지' + (showRule ? '<br>' + rule() : '');
        /* 두 명을 뽑을 때의 표 */
        M.clear(tb);
        if (mode !== 'line') {
          const t = h('table', { class: 'g8-pt' }), col = mode === 'role' ? ['회장', '부회장'] : ['먼저', '나중'];
          t.append(h('tr', null, h('th', null, col[0] + '＼' + col[1]), Array.from({ length: n }, (_, j) => h('th', null, KIDS[j][1]))));
          for (let i = 0; i < n; i++) t.append(h('tr', null, h('th', null, KIDS[i][1]), Array.from({ length: n }, (_, j) => {
            if (i === j) return h('td', { class: 'x' });
            const direct = found.includes(mode === 'pair' ? [i, j].sort().join('') : '' + i + j), up = i < j;
            return h('td', { class: direct ? (mode === 'pair' && !up ? 'tw' : 'on') : '', title: KIDS[i][0] + ', ' + KIDS[j][0], onclick: () => { seat = [i, j]; save(); draw(); } }, direct ? KIDS[i][1] + KIDS[j][1] : '');
          })));
          tb.append(t, h('p', { class: 'muted', style: { textAlign: 'center', margin: '4px 0 0' } }, mode === 'pair' ? '빗금을 사이에 두고 마주 보는 두 칸은 같은 두 사람이에요.' : '칸 하나가 한 가지 경우예요. 빗금 칸은 같은 사람이라 안 돼요.'));
        }
      }
      drawN();
      el.append(h('div', { class: 'g8-top' }, M.seg([{ label: '한 줄로 서기', value: 'line' }, { label: '회장·부회장 뽑기', value: 'role' }, { label: '대표 2명 뽑기', value: 'pair' }], mode, (v) => { mode = v; if (v === 'line' && n > 4) n = 4; if (v !== 'line' && n === 3) n = 4; drawN(); reset(); }), nWrap),
        M.row(h('div', { class: 'g8-main' }, h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls' }, M.btn('자리 비우기', () => { seat = []; draw(); }, 'primary'), M.btn('처음부터', reset, 'ghost'))),
          h('div', { class: 'col g8-side' }, stat, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('모든 경우 보기', () => { found = allCases(); last = null; showRule = true; draw(); }, 'sm'), M.btn('계산 방법 보기', () => { showRule = true; draw(); }, 'sm')), tb, list)));
      draw();
      return () => A.stop();
    },
  });

  /* ---------- 입체 주사위, 동전, 윷가락 ---------- */
  const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const FACE = { 1: '', 6: 'rotateY(180deg)', 2: 'rotateX(90deg)', 5: 'rotateX(-90deg)', 3: 'rotateY(90deg)', 4: 'rotateY(-90deg)' };
  const SHOW = { 1: [0, 0], 6: [0, 180], 2: [-90, 0], 5: [90, 0], 3: [0, -90], 4: [0, 90] };
  function die(sz = 92) {
    const spin = h('div', { class: 'g8-spin' }), el = h('div', { class: 'g8-obj', style: { width: sz + 'px', height: sz + 'px' } }, spin);
    ['', 'rotateX(90deg)', 'rotateY(90deg)'].forEach((t) => spin.append(h('div', { class: 'g8-core', style: { transform: t } })));
    for (let v = 1; v <= 6; v++) { const f = h('div', { class: 'g8-f', style: { transform: FACE[v] + ' translateZ(' + sz / 2 + 'px)' } }); for (let i = 0; i < 9; i++) f.append(h('span', { class: PIPS[v].includes(i) ? 'g8-pip' + (v === 1 ? ' r' : '') : '' })); spin.append(f); }
    let tx = 0, ty = 0;
    const near = (cur, want, turns) => { let k = cur + 360 * turns; k += ((want - k) % 360 + 540) % 360 - 180; return k; };
    const o = { el, v: 1, roll(v, turns = 2) { o.v = v; tx = near(tx, SHOW[v][0], turns); ty = near(ty, SHOW[v][1], turns); spin.style.transform = 'rotateX(' + tx + 'deg) rotateY(' + ty + 'deg)'; } };
    return o;
  }
  function coin(sz = 118) {
    const spin = h('div', { class: 'g8-spin' }), el = h('div', { class: 'g8-obj', style: { width: sz + 'px', height: sz + 'px' } }, spin);
    for (let k = -5; k <= 5; k++) spin.append(h('div', { class: 'g8-ce', style: { transform: 'translateZ(' + k + 'px)', background: k % 2 ? '#c08a2c' : '#8f5f16' } }));
    spin.append(h('div', { class: 'g8-cf', style: { transform: 'translateZ(6.5px)' } }, '앞'), h('div', { class: 'g8-cf bk', style: { transform: 'rotateY(180deg) translateZ(6.5px)' } }, '뒤'));
    let a = 0; return { el, roll(v, turns = 2) { a += 360 * turns; a += (((v ? 0 : 180) - a) % 360 + 540) % 360 - 180; spin.style.transform = 'rotateY(' + a + 'deg)'; } };
  }
  function yut() {
    const spin = h('div', { class: 'g8-spin' }), el = h('div', { class: 'g8-obj', style: { width: '62px', height: '150px' } }, spin);
    for (let k = -5; k <= 5; k++) spin.append(h('div', { style: { position: 'absolute', inset: Math.max(0, k) * .5 + 'px ' + Math.max(0, -k) * 2.4 + 'px', borderRadius: '26px / 46px', background: k % 2 ? '#8b5a2c' : '#7a4c22', transform: 'translateZ(' + k + 'px)' } }));
    spin.append(h('div', { class: 'g8-yf', style: { transform: 'translateZ(6.5px)', background: 'linear-gradient(100deg, #e9cd9c, #dcf1ff 45%, #dcb67c)', boxShadow: 'inset 0 0 0 2px #b98b4c', color: '#8a5a24', fontSize: '1rem' } }, '평평'),
      h('div', { class: 'g8-yf', style: { inset: '4px 12px', transform: 'rotateY(180deg) translateZ(6.5px)', background: 'linear-gradient(90deg, #4f2c10, #b57a42 38%, #8a5525 62%, #3e210a)', color: '#051a36', fontSize: '1.5rem', lineHeight: '1.5' } }, h('span', { html: '×<br>×<br>×' })));
    let a = 0; return { el, roll(v, turns = 2) { a += 360 * turns; a += (((v ? 0 : 180) - a) % 360 + 540) % 360 - 180; spin.style.transform = 'rotateY(' + a + 'deg)'; } };
  }

  /* 3. 많이 던지기 : 상대도수가 가까워지는 값 */
  M.reg('g2u8a3', {
    unit: U, sec: 1, order: 1, page: 239, kind: 'op', title: '한 번, 열 번, 천 번: 많이 던지면 무엇이 보일까?',
    scene: { icon: '⚂', tag: '쉬는 시간 내기', html: '동전을 열 번 던졌는데 앞면이 일곱 번 나왔어요. 친구는 "이 동전, 앞면이 더 잘 나오는 거 아니야?"라고 해요. 정말인지 확인하려면 더 많이 던져 봐야겠지요.', q: '던지는 횟수를 늘리면 상대도수의 그래프는 어떤 모양이 될까?' },
    concept: '<ul><li>(상대도수) = ' + fr('그 사건이 일어난 횟수', '던진 횟수') + '</li><li>같은 조건에서 많은 횟수를 실험할 때, 어떤 사건의 상대도수가 <b>일정한 값에 가까워지면</b> 그 값을 사건이 일어날 <b>확률</b>이라고 해요.</li><li>각 경우가 일어날 가능성이 모두 같으면 실험하지 않아도 구할 수 있어요. p = ' + fr('사건 A가 일어나는 경우의 수', '일어나는 모든 경우의 수') + '</li><li>윷가락은 두 면의 모양이 달라 가능성이 같다고 할 수 없어요. 이럴 때는 많이 던져서 확률을 짐작해요. 이 화면의 윷가락은 평평한 면이 나올 확률을 0.6으로 정해 둔 모의실험이고, 진짜 윷가락은 저마다 달라요.</li></ul>',
    notes: { ask: ['열 번 던졌을 때와 천 번 던졌을 때, 그래프는 어디가 다른가요?', '실험을 다시 하면 선이 똑같이 나오나요? 그래도 같은 점은 무엇인가요?', '윷가락의 확률을 ' + fr(1, 2) + '이라고 하면 안 되는 까닭은 무엇인가요?'], err: ['앞면이 연달아 나왔으니 다음에는 뒷면이 나올 확률이 더 크다고 생각', '확률이 ' + fr(1, 6) + '이면 여섯 번 던질 때 반드시 한 번 나온다고 생각'], min: 13 },
    mount(el) {
      const A = anims(), LIM = 5000, CL = ['#d23f3a', '#2a62d4', '#11895c', '#8a5cc9'];
      const TOOLS = {
        coin: { nm: '동전', ev: '앞면', p: .5, th: fr(1, 2), mk: () => coin(), hit: () => (Math.random() < .5 ? 1 : 0), show: (o, v) => o.roll(v), word: (v) => (v ? '앞면' : '뒷면') },
        dice: { nm: '주사위', ev: '6의 눈', p: 1 / 6, th: fr(1, 6), mk: () => die(100), hit: () => M.rand(1, 6), show: (o, v) => o.roll(v), word: (v) => v + '의 눈' },
        yut: { nm: '윷가락', ev: '평평한 면', p: .6, th: null, mk: () => yut(), hit: () => (Math.random() < .6 ? 1 : 0), show: (o, v) => o.roll(v), word: (v) => (v ? '평평한 면' : '둥근 면') },
      };
      let tool = 'coin', obj, runs, cur, busy = false, showTh = false;
      const isHit = (v) => (tool === 'dice' ? v === 6 : v === 1);
      const scene = h('div', { class: 'g8-lab' }), res = h('div', { class: 'g8-say' }), hop = h('div', { class: 'g8-hop' }), fsh = h('div', { class: 'g8-fsh' }), desk = M.svg(420, 236), pal = AR.PEOPLE.doyun({ h: 164, pose: 'hold', look: .8, shadow: false }), pg = s('g', { transform: 'translate(70,226)' }); pg.append(pal);
      desk.append(AR.scene('room', { w: 420, h: 236, ground: 136, window: false, wall: '#d8eaf6' }), pg, s('path', { d: 'M-10,158 H430 L450,214 H-30 Z', fill: AR.mat.wood('#d8a970') }), s('path', { d: 'M-10,158 H430 L450,214 H-30 Z', fill: 'url(#ja-vig)' }), s('rect', { x: 0, y: 157, width: 420, height: 2.5, fill: '#fff', opacity: .6 }), s('rect', { x: 0, y: 213, width: 420, height: 23, fill: AR.mat.wood('#a8743f') }), s('rect', { x: 0, y: 213, width: 420, height: 5, fill: '#2a1608', opacity: .25 }));
      /* 위로 떠올랐다가 책상에 떨어져 튄다 */
      const jump = (ms) => { if (AR.quiet() || !hop.animate) return; const E1 = 'cubic-bezier(.2,.6,.4,1)', E2 = 'cubic-bezier(.6,0,.9,.5)'; hop.animate([{ translate: '0 0', easing: E1 }, { translate: '0 -62px', offset: .42, easing: E2 }, { translate: '0 0', offset: .78, easing: E1 }, { translate: '0 -9px', offset: .89, easing: E2 }, { translate: '0 0' }], { duration: ms }); fsh.animate([{ scale: 1, opacity: 1, easing: E1 }, { scale: .55, opacity: .45, offset: .42, easing: E2 }, { scale: 1.06, opacity: 1, offset: .78 }, { scale: .93, opacity: .85, offset: .89 }, { scale: 1, opacity: 1 }], { duration: ms }); };
      let settled = false;
      const react = (v) => { pal.pose(v ? 'cheer' : 'hold').face(v ? 'happy' : 'smile'); };
      const W = 700, H = 342, svg = M.svg(W, H), log = h('div'), stat = h('div', { class: 'g8-eq' });
      const fresh = () => ({ n: 0, k: 0, pts: [], mile: {} });
      function setTool(t) { tool = t; obj = TOOLS[t].mk(); hop.replaceChildren(obj.el); fsh.className = 'g8-fsh' + (t === 'yut' ? ' tall' : ''); M.clear(scene).append(desk, fsh, hop, res); react(false); settled = false; res.textContent = t === 'dice' ? '주사위를 던져요' : TOOLS[t].nm + '을 던져요'; runs = [fresh()]; cur = runs[0]; showTh = false; draw(); }
      function add(cnt, last) { for (let i = 0; i < cnt; i++) { const v = i === cnt - 1 && last != null ? last : TOOLS[tool].hit(); cur.n++; if (isHit(v)) cur.k++; const n = cur.n; if (n <= 60 || (n <= 600 && n % 5 === 0) || n % 25 === 0 || i === cnt - 1) cur.pts.push([n, cur.k / n]); if ([10, 100, 1000, 5000].includes(n)) cur.mile[n] = cur.k; } }
      function toss(cnt) {
        if (busy) return; if (cur.n + cnt > LIM) { M.cheer(LIM + '번까지만 던져요. 새 실험을 해 봐요', 'info'); return; }
        busy = true; const t = TOOLS[tool], last = t.hit(); t.show(obj, last, 2); jump(760); pal.pose('up').face('wow'); res.textContent = '던지는 중…'; let done = 0;
        if (cnt === 1) { A.wait(760, () => { add(1, last); res.textContent = t.word(last); busy = false; draw(); react(isHit(last)); }); return; }
        A.run(Math.min(2200, 700 + cnt), (k) => { const want = k >= 1 ? cnt : Math.floor(cnt * k * k); if (want > done) { add(want - done, k >= 1 ? last : null); done = want; draw(); } }, () => { res.innerHTML = cnt + '번 던졌어요'; busy = false; draw(); const near = cur.n >= 1000 && Math.abs(cur.k / cur.n - t.p) < .03; react(near); if (near && !settled) { settled = true; const e = svg._end; winAt(svg, e[0], e[1], 130); } });
      }
      function draw() {
        const t = TOOLS[tool]; M.clear(svg); M.d3.ensure();
        const x0 = 62, x1 = W - 22, y0 = H - 56, y1 = 36, mx = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find((v) => v >= Math.max(10, ...runs.map((r) => r.n))), X = (n) => x0 + n / mx * (x1 - x0), Y = (v) => y0 - v * (y0 - y1);
        svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: AR.mat.paper('#eaf4fb') }), s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#ja-vig)' }), s('rect', { x: x0 - 1, y: y1 - 1, width: x1 - x0 + 3, height: y0 - y1 + 3, rx: 3, fill: '#fff' }), s('rect', { x: x0, y: y1, width: x1 - x0, height: y0 - y1, class: 'gpaper' }));
        for (let v = 0; v <= 10; v++) { svg.append(s('line', { x1: x0, x2: x1, y1: Y(v / 10), y2: Y(v / 10), class: v % 2 ? 'gl' : 'gl gl5' })); if (v % 2 === 0) T(svg, x0 - 9, Y(v / 10) + 7, M.num(v / 10, 1), { a: 'end', sz: 20, w: 700, c: '#16304e' }); }
        for (let i = 1; i <= 5; i++) { svg.append(s('line', { x1: X(mx * i / 5), x2: X(mx * i / 5), y1, y2: y0, class: 'gl gl5' })); T(svg, X(mx * i / 5) + (i === 5 ? 8 : 0), y0 + 24, String(mx * i / 5), { sz: 20, w: 700, c: '#16304e', a: i === 5 ? 'end' : 'middle' }); }
        svg.append(M.axis(x0, y0, x1 + 16, y0), M.axis(x0, y0, x0, y1 - 20));
        T(svg, x0 + 14, 24, '상대도수', { a: 'start', sz: 20 }); T(svg, x1 + 8, H - 3, '던진 횟수(번)', { a: 'end', sz: 19 });
        if (showTh && t.th) { svg.append(s('line', { x1: x0, x2: x1, y1: Y(t.p), y2: Y(t.p), stroke: '#1a8f5a', 'stroke-width': 4, 'stroke-dasharray': '13 9' })); T(svg, x1 - 6, Y(t.p) + (tool === 'dice' ? -12 : 24), tool === 'coin' ? '0.5' : '약 0.167', { a: 'end', sz: 21, c: '#0f6b41' }); }
        runs.forEach((r, i) => {
          if (!r.pts.length) return; const d = r.pts.map((p, j) => (j ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(''), c = CL[i % 4], me = r === cur;
          const e = r.pts[r.pts.length - 1], ex = X(e[0]), ey = Y(e[1]);
          if (me) { svg._end = [ex, ey]; }
          svg.append(me ? M.gline('path', { d, stroke: c, 'stroke-width': 5 }) : s('path', { d, fill: 'none', stroke: c, 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-dasharray': '10 6', opacity: .65 }));

          svg.append(M.gdot(ex, ey, me ? 10 : 6.5, c));
        });
        if (!cur.n) T(svg, (x0 + x1) / 2, (y0 + y1) / 2 + 6, runs.length > 1 ? '새 실험이에요. 다시 던져 봐요' : '아래 단추를 눌러 던져요', { sz: 22, c: '#6b5a3c' });
        stat.innerHTML = cur.n ? '<b>' + cur.n + '</b>번 던져서 ' + t.ev + '이 <b>' + cur.k + '</b>번 나왔어요.<br>상대도수 = ' + fr(cur.k, cur.n) + (Number.isInteger(cur.k / cur.n * 1000) ? ' = ' : ' ≈ ') + '<b>' + (cur.k / cur.n).toFixed(3) + '</b>' + (showTh ? '<br><span style="font-size:1.05rem">' + (t.th ? '경우의 수로 구한 확률은 ' + t.th + '이에요.' : '두 면의 모양이 달라 경우의 수로는 구할 수 없어요. 많이 던져서 짐작해요.') + '</span>' : '') : t.ev + '이 나오는 비율을 알아봐요.<br><span style="font-size:1.05rem">1000번을 던지면 몇 번쯤 나올지 먼저 말해 봐요.</span>';
        const rows = runs.filter((r) => r.n >= 10);
        M.clear(log); if (rows.length) log.append(h('table', { class: 'g8-log' }, h('tr', null, h('th', null, '실험'), [10, 100, 1000, 5000].map((v) => h('th', null, v + '번'))), rows.map((r) => h('tr', null, h('td', { style: { color: CL[runs.indexOf(r) % 4], fontWeight: 800 } }, runs.indexOf(r) + 1 + '번째'), [10, 100, 1000, 5000].map((v) => h('td', null, r.mile[v] != null ? (r.mile[v] / v).toFixed(v === 10 ? 1 : v === 100 ? 2 : 3) : '·'))))));
      }
      el.append(h('div', { class: 'g8-top' }, M.seg(Object.entries(TOOLS).map(([k, t]) => ({ label: t.nm + ' (' + t.ev + ')', value: k })), tool, (v) => { A.stop(); busy = false; setTool(v); })),
        M.row(h('div', { class: 'g8-main' }, h('div', { class: 'svgbox' }, svg),
          h('div', { class: 'ctrls' }, [1, 10, 100, 1000].map((v) => M.btn(v + '번 던지기', () => toss(v), v === 1 ? '' : 'primary'))), log),
          h('div', { class: 'col g8-side' }, scene, stat, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('새 실험 겹쳐 그리기', () => { if (busy) return; if (!cur.n) return; if (runs.length >= 4) runs.shift(); cur = fresh(); runs.push(cur); draw(); }, 'sm'), M.btn('확률과 비교하기', () => { showTh = !showTh; draw(); }, 'sm'), M.btn('모두 지우기', () => { if (busy) return; setTool(tool); }, 'sm ghost')))));
      setTool('coin');
      return () => A.stop();
    },
  });

  /* 4. 이 게임, 공평할까? */
  const RULES = [
    { t: '합으로 정하기', a: '합이 2, 3, 4, 10, 11, 12', b: '합이 5, 6, 7, 8, 9', f: (x, y) => { const v = x + y; return v <= 4 || v >= 10; }, c: (x, y) => x + y, cn: '합', why: '파랑 팀의 수가 여섯 개로 더 많지만, 합이 5부터 9까지인 칸이 표의 가운데에 몰려 있어요.' },
    { t: '차로 정하기', a: '차가 0, 1, 2', b: '차가 3, 4, 5', f: (x, y) => Math.abs(x - y) <= 2, c: (x, y) => Math.abs(x - y), cn: '차', why: '세 수씩 나누어 공평해 보이지만, 두 눈의 차가 작은 칸이 훨씬 많아요.' },
    { t: '짝수와 홀수', a: '합이 짝수', b: '합이 홀수', f: (x, y) => (x + y) % 2 === 0, c: (x, y) => x + y, cn: '합', why: '표의 어느 줄을 보아도 짝수와 홀수가 3칸씩이에요. 이 규칙은 공평해요.' },
    { t: '곱으로 정하기', a: '곱이 짝수', b: '곱이 홀수', f: (x, y) => (x * y) % 2 === 0, c: (x, y) => x * y, cn: '곱', why: '곱이 홀수가 되려면 두 눈이 모두 홀수여야 해요. 그런 칸은 3 × 3 = 9칸뿐이에요.' },
  ];
  M.reg('g2u8a4', {
    unit: U, sec: 1, order: 2, page: 241, kind: 'game', title: '이 게임, 공평할까? 주사위 두 개의 비밀',
    scene: { icon: '⚄', tag: '체육 대회 뒤풀이', html: '파랑 팀과 주황 팀이 서로 다른 주사위 두 개를 던져 간식 당번을 정하기로 했어요. 규칙을 들은 파랑 팀 주장이 "우리가 이기는 수가 더 많잖아! 좋은 규칙이야!"라고 외쳤어요.', q: '이기는 수의 개수가 많으면 정말 더 유리할까?' },
    concept: '<ul><li>서로 다른 주사위 두 개를 던질 때 일어나는 모든 경우의 수는 6 × 6 = 36이고, 36가지가 일어날 가능성은 모두 같아요.</li><li>(1, 4)와 (4, 1)은 <b>서로 다른 경우</b>예요.</li><li>합이 2가 되는 경우는 1가지, 합이 7이 되는 경우는 6가지예요. 합 2, 3, …, 12는 일어날 가능성이 서로 달라요.</li><li>공평한 게임이란 두 팀이 이길 <b>확률이 같은</b> 게임이에요.</li></ul>',
    notes: { ask: ['던지기 전에 고른 예상을 바꾸고 싶나요? 까닭은 무엇인가요?', '합이 7인 칸은 표에서 어떤 모양으로 놓여 있나요?', '18칸씩 나누는 규칙을 또 만들 수 있나요?'], err: ['합 2부터 12까지 11가지가 똑같이 나온다고 보고 확률을 ' + fr(1, 11) + '이라고 함', '(2, 5)와 (5, 2)를 한 가지로 셈'], min: 14 },
    mount(el) {
      const A = anims(); let ri = 0, guess = null, wa = 0, wb = 0, table = false, last = null, busy = false, own = false;
      let mine = new Set([2, 3, 4, 5, 6, 7]);
      const d1 = die(88), d2 = die(88), res = h('div', { style: { color: '#ffeec6', fontWeight: 800, fontSize: '1.25rem', textAlign: 'center', minWidth: '130px' } });
      const duo = M.svg(150, 96), tA = AR.PEOPLE.minjun({ h: 84, top: '#3f7fe0', look: .6 }), tB = AR.PEOPLE.seoa({ h: 84, top: '#ee8a3c', look: -.6 }); [[tA, 42], [tB, 108]].forEach(([w, x]) => { const q = s('g', { transform: 'translate(' + x + ',90)' }); q.append(w); duo.append(q); });
      const feel = (w) => { [[tA, 'a'], [tB, 'b']].forEach(([p, k]) => { p.pose(w === k || w === 'e' ? 'cheer' : 'stand').face(w === k || w === 'e' ? 'happy' : w ? 'sad' : 'smile'); }); };
      const rule = h('div', { class: 'g8-eq' }), gbox = h('div', { class: 'g8-guess' }), la = h('div', { class: 'g8-lane' }), lb = h('div', { class: 'g8-lane' }), tw = h('div', { class: 'g8-tw' }), why = h('div');
      const R = () => (own ? { a: '내가 고른 합', b: '나머지 합', f: (x, y) => mine.has(x + y), c: (x, y) => x + y, cn: '합' } : RULES[ri]);
      const cntA = () => { let k = 0; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (R().f(x, y)) k++; return k; };
      function reset() { A.stop(); busy = false; guess = null; wa = wb = 0; table = own; last = null; res.textContent = '던져 볼까요?'; feel(''); draw(); }
      function toss(cnt) {
        if (busy) return; if (!guess && !own) { M.cheer('먼저 예상을 골라요', 'info'); M.shake(gbox); return; }
        busy = true; let done = 0; const f = [M.rand(1, 6), M.rand(1, 6)]; d1.roll(f[0]); d2.roll(f[1], 3); res.textContent = '던지는 중…';
        const one = (x, y) => (R().f(x, y) ? wa++ : wb++);
        const fin = () => { last = f; const r = R(); res.innerHTML = r.cn + ' ' + r.c(f[0], f[1]) + '<br>' + (r.f(f[0], f[1]) ? '파랑 팀 승리' : '주황 팀 승리'); busy = false; draw(); feel(cnt > 1 ? (wa > wb ? 'a' : wb > wa ? 'b' : 'e') : r.f(f[0], f[1]) ? 'a' : 'b'); };
        if (cnt === 1) { A.wait(780, () => { one(f[0], f[1]); fin(); }); return; }
        A.run(1300, (k) => { const w = k >= 1 ? cnt : Math.floor(cnt * k); while (done < w) { done++; if (done === cnt) one(f[0], f[1]); else one(M.rand(1, 6), M.rand(1, 6)); } lanes(); }, fin);
      }
      function lanes() { const t = Math.max(1, wa + wb); [[la, wa, '파랑 팀', '#6b98f0'], [lb, wb, '주황 팀', '#f19a55']].forEach(([l, v, nm, c]) => { M.clear(l).append(h('i', { style: { width: (wa + wb ? Math.max(4, v / t * 100) : 0) + '%', background: c } }), h('span', null, nm + ' ' + v + '번' + (wa + wb >= 10 ? ' (상대도수 ' + (v / t).toFixed(2) + ')' : ''))); }); }
      function draw() {
        const r = R(), n = cntA();
        rule.innerHTML = own ? '' : '<span class="tag" style="background:#dbe7ff;color:#1f429a">파랑 팀</span> ' + r.a + '이면 승리' + '<br><span class="tag" style="background:#d8effe;color:#9c4b12">주황 팀</span> ' + r.b + '이면 승리';
        if (own) { M.clear(rule).append(h('div', { style: { fontWeight: 800, marginBottom: '8px' } }, '합을 눌러 팀을 바꿔요. 18칸씩 되게 나누면 공평한 게임!'), h('div', { class: 'g8-chips' }, Array.from({ length: 11 }, (_, i) => i + 2).map((v) => h('button', { class: 'g8-chip ' + (mine.has(v) ? 'a' : 'b'), onclick: () => { if (busy) return; mine.has(v) ? mine.delete(v) : mine.add(v); wa = wb = 0; last = null; draw(); if (cntA() === 18) { M.cheer('18 : 18, 공평해요!'); feel('e'); } else feel(''); } }, v)))); }
        M.clear(gbox);
        if (!own) gbox.append(h('span', null, '누가 유리할까요?'), h('div', { class: 'g8-chips' }, [['a', '파랑 팀'], ['b', '주황 팀'], ['e', '공평하다']].map(([k, t]) => h('button', { class: 'g8-chip' + (guess === k ? ' on' : ''), onclick: () => { if (table) return; guess = k; draw(); } }, t)))); gbox.style.display = own ? 'none' : '';
        lanes(); M.clear(tw); M.clear(why);
        /* 같은 값이 나오는 칸이 많을수록 진하게. 예상을 고른 뒤 확인할 때만 나타난다 */
        const cnt = {}; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) cnt[r.c(x, y)] = (cnt[r.c(x, y)] || 0) + 1; const mx = Math.max(...Object.values(cnt));
        const heat = (v, a) => { const q = (cnt[v] - 1) / Math.max(1, mx - 1); return { background: a ? M.mixColor('#e6efff', '#1f4fb4', q) : M.mixColor('#ffeedd', '#b84a0c', q), color: q > .62 ? '#ffffff' : '#112135', boxShadow: '0 2px 0 ' + (a ? '#7f9fd8' : '#d99a68') }; };
        const t = h('table', { class: 'g8-pt g8-heat' });
        t.append(h('tr', null, h('th', null, r.cn), [1, 2, 3, 4, 5, 6].map((y) => h('th', null, y))));
        for (let x = 1; x <= 6; x++) t.append(h('tr', null, h('th', null, x), [1, 2, 3, 4, 5, 6].map((y) => h('td', { class: (table ? (r.f(x, y) ? 'a' : 'b') : '') + (last && last[0] === x && last[1] === y ? ' hit' : ''), style: { cursor: 'default', ...(table ? heat(r.c(x, y), r.f(x, y)) : {}) } }, r.c(x, y)))));
        tw.append(t); const vals = Object.keys(cnt).map(Number).sort((a, b) => a - b), won = {}; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (r.f(x, y)) won[r.c(x, y)] = true;
        if (table && r.cn === '합') why.append(h('div', { class: 'g8-bars', role: 'img', 'aria-label': vals.map((v) => '합 ' + v + ': ' + cnt[v] + '칸').join(', ') }, h('b', { class: 'hd' }, '합마다 몇 칸일까요?'), h('div', { class: 'bs' }, vals.map((v) => h('div', { class: cnt[v] === mx ? 'top' : '' }, h('em', null, cnt[v]), Array.from({ length: cnt[v] }, () => h('i', { style: heat(v, won[v]) })), h('b', null, v))))));
        if (table) why.append(h('div', { class: 'g8-eq' }, h('div', { html: '파랑 팀 ' + fe(n, 36) + '<br>주황 팀 ' + fe(36 - n, 36) }), own ? h('div', { style: { fontSize: '1.05rem' } }, n === 18 ? '두 팀이 이길 확률이 같아요. 공평한 게임이에요!' : (n > 18 ? '파랑' : '주황') + ' 팀이 ' + Math.abs(2 * n - 36) + '칸 더 많아요. 조금 더 바꿔 볼까요?') : h('div', { style: { fontSize: '1.05rem' } }, (guess === (n > 18 ? 'a' : n < 18 ? 'b' : 'e') ? '예상이 맞았어요! ' : '') + r.why)));
      }
      const tabs = M.seg(RULES.map((r, i) => ({ label: r.t, value: i })).concat({ label: '공평한 규칙 만들기', value: 9 }), 0, (v) => { own = v === 9; if (!own) ri = v; else mine = new Set([2, 3, 4, 5, 6, 7]); reset(); });
      el.append(h('div', { class: 'g8-top' }, tabs), M.row(
        h('div', { class: 'col', style: { flexBasis: '400px', minWidth: 0 } }, rule, gbox, h('div', { class: 'g8-scene' }, d1.el, d2.el, res), h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('한 번 던지기', () => toss(1)), M.btn('100번 던지기', () => toss(100), 'primary'), M.btn('기록 지우기', () => { if (busy) return; wa = wb = 0; last = null; draw(); }, 'ghost')), h('div', { style: { display: 'grid', gridTemplateColumns: '132px 1fr', gap: '12px', alignItems: 'center' } }, duo, h('div', { style: { display: 'grid', gap: '10px' } }, la, lb))),
        h('div', { class: 'col', style: { flexBasis: '380px', minWidth: 0 } }, h('div', { style: { textAlign: 'center', fontWeight: 800 } }, '두 주사위의 눈이 만드는 36가지'), tw, h('div', { class: 'ctrls', style: { margin: 0, justifyContent: 'center' } }, M.btn('표에 색칠해서 확인하기', () => { if (!guess && !own) { M.cheer('먼저 예상을 골라요', 'info'); M.shake(gbox); return; } table = true; draw(); if (!own) { const n = cntA(), ok = guess === (n > 18 ? 'a' : n < 18 ? 'b' : 'e'); [tA, tB].forEach((p) => p.pose(ok ? 'cheer' : 'stand').face(ok ? 'happy' : 'wow')); } }, 'primary')), why)));
      reset();
      return () => A.stop();
    },
  });

  /* 5. 뽑기 기계 : 확률의 범위와 일어나지 않을 확률 */
  M.reg('g2u8a5', {
    unit: U, sec: 2, order: 1, page: 244, kind: 'op', title: '뽑기 기계 사장님: 확률 0과 1 사이',
    scene: { icon: '●', tag: '학교 앞 뽑기 기계', html: '오늘은 내가 뽑기 기계의 사장님이에요. 빨간 공이 나오면 인형을 줘요. 공을 몇 개씩 넣느냐에 따라 손님이 인형을 받을 확률이 달라져요.', q: '인형을 절대 받을 수 없게, 또는 반드시 받게 만들려면 공을 어떻게 넣어야 할까?' },
    concept: '<ul><li>어떤 사건이 일어날 확률을 p라 하면 <b>0 ≤ p ≤ 1</b>이에요.</li><li><b>절대로 일어나지 않는</b> 사건의 확률은 0, <b>반드시 일어나는</b> 사건의 확률은 1이에요.</li><li>사건 A가 일어날 확률이 p일 때, (사건 A가 <b>일어나지 않을</b> 확률) = 1 − p</li><li>"적어도 하나는 ~"의 확률은 1에서 "하나도 ~ 아닐" 확률을 빼서 구하면 편리해요.</li></ul>',
    notes: { ask: ['확률이 1보다 클 수 없는 까닭을 공으로 설명해 볼까요?', '빨간 공이 아닌 공이 나올 확률은 어떻게 빨리 구할 수 있나요?', '파란 공만 더 넣었는데 빨간 공이 나올 확률이 왜 달라지나요?'], err: ['확률이 0인 사건과 "거의 일어나지 않는 사건"을 같다고 생각', '전체 공의 수가 바뀌었는데 분모를 그대로 둠'], min: 12 },
    mount(el) {
      const A = anims(), NM = ['빨간', '노란', '파란'], CO = ['#dd3b38', '#efb52f', '#3673e0'];
      let c = [2, 3, 5], drawn = [], busy = false, hit = null; const ok = new Set();
      const W = 760, H = 432, svg = M.svg(W, H), stat = h('div', { class: 'g8-eq' }), mis = h('div', { class: 'col', style: { gap: '7px' } }), tally = h('div', { class: 'g8-found' });
      const N = () => c[0] + c[1] + c[2];
      /* 유리 공 안에 아래부터 차곡차곡 쌓을 자리 */
      const POS = []; for (let r = 0; r < 6; r++) { const y = 262 - r * 37, half = Math.sqrt(Math.max(0, 126 * 126 - (y - 160) ** 2)) , k = Math.floor((half * 2 + 1) / 43) + 0; const kk = (k % 2 === 1) === (r % 2 === 0) ? k : k - 1; for (let i = 0; i < kk; i++) POS.push([175 + (i - (kk - 1) / 2) * 43, y]); }
      const MIS = [['나올 확률을 0으로 만들기', () => N() && c[0] === 0], ['나올 확률을 1로 만들기', () => c[0] > 0 && c[0] === N()], ['나올 확률을 ' + fr(1, 2) + '로 만들기', () => c[0] > 0 && c[0] * 2 === N()], ['나오지 <u>않을</u> 확률을 ' + fr(3, 4) + '으로 만들기', () => c[0] > 0 && c[0] * 4 === N()]];
      const order = () => { const a = []; const left = c.slice(); let k = 0; while (left.some((v) => v)) { const i = [1, 2, 0, 2, 1, 0, 2][k % 7]; if (left[i]) { left[i]--; a.push(i); } k++; } return a; };
      const shopBg = s('g'); shopBg.append(AR.scene('room', { w: W, h: H, ground: 372, window: false, wall: '#e3f1fb' }), s('rect', { x: 0, y: 392, width: W, height: 40, fill: AR.mat.wood('#b98550') }), s('rect', { x: 0, y: 392, width: W, height: 40, fill: 'url(#ja-vig)' }), s('rect', { x: 0, y: 390, width: W, height: 4, fill: '#fff', opacity: .5 }));
      function check() { MIS.forEach((m, i) => { if (!ok.has(i) && m[1]()) { ok.add(i); M.cheer('임무 ' + (i + 1) + ' 성공!'); A.wait(60, () => winAt(svg, 175, 165, 170)); } }); }
      const steps = NM.map((nm, i) => M.stepperNum({ label: nm + ' 공', min: 0, max: 6, value: c[i], onChange: (v) => { if (busy) { steps[i].set(c[i]); return; } c[i] = v; drawn = []; hit = null; check(); draw(); } }));
      function draw(fall) {
        M.clear(svg); M.d3.ensure(); const n = N(), a = order();
        svg.append(shopBg, M.d3.shadow(186, 404, 140, 12, .4));
        /* 몸통 */
        svg.append(M.d3.box(80, 296, 180, 104, 20, '#c43a36'), s('rect', { x: 66, y: 278, width: 222, height: 22, rx: 11, fill: M.d3.cyl('#8f2420'), filter: 'url(#jm-sh)' }),
          s('circle', { cx: 128, cy: 346, r: 25, fill: M.d3.ball('#cae1f1'), 'data-d3': 1 }), s('rect', { x: 122, y: 324, width: 12, height: 44, rx: 6, filter: 'url(#jm-sh)', fill: AR.mat.metal('#8fa5b8'), transform: fall != null ? 'rotate(' + fall * 180 + ' 128 346)' : null }),
          s('path', { d: 'M182,392 v-30 q0,-22 26,-22 q26,0 26,22 v30 Z', fill: '#4a1513' }), s('path', { d: 'M188,392 v-28 q0,-17 20,-17 q20,0 20,17 v28 Z', fill: '#22090a' }));
        svg.append(s('circle', { cx: 175, cy: 160, r: 131, fill: AR.def('g8globe', '<radialGradient id="g8globe" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#dcedf7"/><stop offset="1" stop-color="#9dbdd0"/></radialGradient>'), 'data-d3': 1, stroke: AR.mat.metal('#a9bccb'), 'stroke-width': 6 }), s('ellipse', { cx: 175, cy: 270, rx: 72, ry: 12, fill: '#7f979f', opacity: .35 }));
        a.forEach((k, i) => { const p = POS[i]; if (!p || (fall != null && i === hit.i)) return; svg.append(s('ellipse', { cx: p[0], cy: p[1] + 19, rx: 15, ry: 4, fill: '#33505c', opacity: .22 }), s('circle', { cx: p[0], cy: p[1], r: 20.5, fill: M.d3.ball(CO[k]), 'data-d3': 1 }), s('ellipse', { cx: p[0] - 7, cy: p[1] - 9, rx: 6, ry: 3.6, fill: '#fff', opacity: .75, transform: 'rotate(-32 ' + (p[0] - 7) + ' ' + (p[1] - 9) + ')' })); });
        if (!n) T(svg, 175, 168, '공이 없어요', { sz: 22, c: SUB });
        svg.append(s('path', { d: 'M78,110 Q98,60 146,46', fill: 'none', stroke: '#fff', 'stroke-width': 13, 'stroke-linecap': 'round', opacity: .75 }), s('path', { d: 'M282,190 Q276,226 252,250', fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .5 }));
        if (hit) { const k = fall == null ? 1 : fall, y = 300 + Math.min(1, k * 1.25) * 80, x = 208 + Math.max(0, k - .55) * 155; if (k > .3) svg.append(M.d3.shadow(x, 402, 20, 5), s('circle', { cx: x, cy: y, r: 20.5, fill: M.d3.ball(CO[hit.k]), 'data-d3': 1 }), s('ellipse', { cx: x - 7, cy: y - 9, rx: 6, ry: 3.6, fill: '#fff', opacity: .75 })); }
        /* 길이가 1인 확률 막대 */
        const x0 = 360, L = 370, p = n ? c[0] / n : 0, y = 136;
        T(svg, x0, 40, '길이가 1인 확률 막대', { a: 'start', sz: 20 });
        const bar = (xx, w, col, y2) => svg.append(s('path', { d: 'M' + xx + ',' + y2 + ' l12,-10 h' + w + ' l-12,10 Z', fill: mix(col, '#ffffff', .35) }), s('path', { d: 'M' + (xx + w) + ',' + y2 + ' l12,-10 v44 l-12,10 Z', fill: mix(col, '#000000', .28) }), s('rect', { x: xx, y: y2, width: w, height: 44, fill: M.d3.face(col) }));
        svg.append(M.d3.shadow(x0 + L / 2, y + 52, L / 2, 7, .25));
        if (n) { if (p < 1) bar(x0 + L * p, L * (1 - p), '#93a3b2', y); if (p > 0) bar(x0, L * p, '#dd3b38', y); } else bar(x0, L, '#cde0ee', y);
        [0, .5, 1].forEach((v) => { const xx = x0 + L * v; svg.append(s('line', { x1: xx, x2: xx, y1: y + 48, y2: y + 62, stroke: INK, 'stroke-width': 3 })); T(svg, xx, y + 84, String(v), { sz: 21 }); });
        T(svg, x0, y + 110, '절대로', { sz: 17, c: SUB }); T(svg, x0 + L, y + 110, '반드시', { sz: 17, c: SUB, a: 'end' });
        if (n) { const mx = Math.max(x0 + 50, Math.min(x0 + L - 60, x0 + L * p)); svg.append(s('path', { d: 'M' + (x0 + L * p) + ',' + (y - 14) + ' l-10,-17 h20 Z', fill: '#8f2420', filter: 'url(#jm-sh)' })); T(svg, mx, y - 40, '빨간 공 ' + c[0] + ' / ' + n, { sz: 20, c: '#a52622' }); }
        /* 뽑은 기록 */
        T(svg, x0, 296, '뽑은 기록 (뽑은 공은 다시 넣어요)', { a: 'start', sz: 18 });
        drawn.slice(-20).forEach((k, i) => svg.append(s('circle', { cx: x0 + 14 + (i % 10) * 37, cy: 326 + Math.floor(i / 10) * 36, r: 14, fill: M.d3.ball(CO[k]), 'data-d3': 1 })));
        if (drawn.length) T(svg, W - 28, 422, drawn.length + '번 중 빨간 공 ' + drawn.filter((k) => !k).length + '번', { a: 'end', sz: 19, halo: '#f6e3c6' });
        const q = n - c[0];
        stat.innerHTML = n ? '빨간 공이 나올 확률 = ' + fe(c[0], n) + '<br>빨간 공이 나오지 않을 확률<br>= 1 − ' + fr(c[0], n) + ' = ' + fe(q, n) + (c[0] === 0 ? '<br><b>절대로 일어나지 않는 사건</b>' : q === 0 ? '<br><b>반드시 일어나는 사건</b>' : '') : '공을 넣어야 뽑을 수 있어요.';
        M.clear(mis); MIS.forEach((m, i) => mis.append(h('div', { class: 'g8-mis' + (ok.has(i) ? ' ok' : '') }, h('i', null, ok.has(i) ? '✓' : i + 1), h('span', { html: m[0] }))));
      }
      function pull(times) {
        if (busy) return; if (!N()) { M.cheer('공을 먼저 넣어요', 'bad'); return; } busy = true;
        const go = (left) => { const a = order(), i = Math.floor(Math.random() * a.length); hit = { i, k: a[i] }; A.run(times > 1 ? 170 : 800, (k) => draw(k), () => { drawn.push(hit.k); draw(); if (left > 1) go(left - 1); else busy = false; }); };
        go(times);
      }
      el.append(M.row(h('div', { class: 'g8-main' }, h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls' }, M.btn('한 번 뽑기', () => pull(1), 'primary'), M.btn('20번 뽑기', () => pull(20)), M.btn('기록 지우기', () => { if (busy) return; drawn = []; hit = null; draw(); }, 'ghost'))),
        h('div', { class: 'col g8-side' }, steps.map((x) => x.el), stat, h('div', { style: { fontWeight: 800 } }, '사장님의 임무: 빨간 공이'), mis)));
      draw();
      return () => A.stop();
    },
  });

  /* 6. 자유투 두 번 : 확률의 덧셈과 곱셈 */
  M.reg('g2u8a6', {
    unit: U, sec: 3, order: 1, page: 251, kind: 'op', title: '자유투 두 번: 확률을 곱할까, 더할까',
    scene: { icon: '◍', tag: '농구 경기 마지막 1초', html: '한 점 차로 지고 있는데 우리 편 선수가 자유투 <b>두 번</b>을 얻었어요. 두 번 다 넣으면 역전, 한 번만 넣으면 연장전이에요. 첫 번째 결과는 두 번째 결과에 영향을 주지 않는다고 해요.', q: '한 번 넣을 확률이 0.7인 선수라면 역전할 확률도 0.7일까?' },
    concept: '<ul><li>사건 A가 일어날 확률을 p, 사건 B가 일어날 확률을 q라 해요.</li><li>동시에 일어나지 않는 두 사건 A, B에 대하여<br>(A <b>또는</b> B가 일어날 확률) = p + q</li><li><b>서로 영향을 미치지 않는</b> 두 사건 A, B에 대하여<br>(A와 B가 <b>동시에</b> 일어날 확률) = p × q</li><li>한 번만 성공하는 경우는 "성공, 실패" 또는 "실패, 성공"이므로 각각의 확률을 곱해서 구한 다음 더해요.</li><li>뽑은 공을 다시 넣지 않으면 앞의 결과가 뒤에 영향을 미쳐요. 이때는 둘째 확률을 새로 구해야 해요.</li></ul>',
    notes: { ask: ['네모 전체의 넓이가 1인 까닭은 무엇인가요?', '"두 번 다 실패"가 아닌 것은 어떤 경우인가요?', '공을 다시 넣지 않으면 둘째 뽑기의 분모와 분자는 어떻게 바뀌나요?'], err: ['두 번 다 성공할 확률을 0.7 + 0.7로 계산', '한 번만 성공하는 두 가지 경우 중 하나를 빠뜨림'], min: 15 },
    mount(el) {
      const A = anims(), body = h('div'); let clean = null;
      const D = (v) => M.num(v, 2);
      function shots() {
        let a = 7, b = 7, ev = 'both', dots = [], busy = false, open = false; const W = 560, H = 528, svg = M.svg(W, H), stat = h('div', { class: 'g8-eq' });
        const Q = 380, X0 = 100, Y0 = 60, R = [['ss', '성공, 성공'], ['sf', '성공, 실패'], ['fs', '실패, 성공'], ['ff', '실패, 실패']];
        const EV = { both: ['두 번 다 성공', ['ss']], one: ['한 번만 성공', ['sf', 'fs']], none: ['두 번 다 실패', ['ff']], least: ['적어도 한 번 성공', ['ss', 'sf', 'fs']] };
        const chips = h('div', { class: 'g8-chips' });
        const s1 = M.slider({ label: '첫 번째 성공 확률', min: 1, max: 9, value: a, fmt: (v) => D(v / 10), onInput: (v) => { a = v; dots = []; draw(); } }), s2 = M.slider({ label: '두 번째 성공 확률', min: 1, max: 9, value: b, fmt: (v) => D(v / 10), onInput: (v) => { b = v; dots = []; draw(); } });
        const cell = { ss: () => [0, 0, a, b], fs: () => [a, 0, 10 - a, b], sf: () => [0, b, a, 10 - b], ff: () => [a, b, 10 - a, 10 - b] }, col = { ss: '#e98a2d', sf: '#f3c46a', fs: '#f3c46a', ff: '#b9c0c6' };
        function draw() {
          M.clear(svg); M.d3.ensure(); const u = Q / 10, on = EV[ev][1];
          svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: AR.mat.paper('#eef6fc') }), s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#ja-vig)' }), M.d3.shadow(X0 + Q / 2 + 6, Y0 + Q + 12, Q / 2, 8, .3), s('path', { d: 'M' + (X0 + Q) + ',' + Y0 + ' l14,-9 v' + Q + ' l-14,9 Z', fill: '#b98a4c' }), s('path', { d: 'M' + X0 + ',' + Y0 + ' l14,-9 h' + Q + ' l-14,9 Z', fill: '#f2dcb0' }));
          R.forEach(([k, t]) => {
            const [x, y, w, hh] = cell[k](), px = X0 + x * u, py = Y0 + Q - (y + hh) * u, lit = on.includes(k);
            svg.append(s('rect', { x: px, y: py, width: w * u, height: hh * u, fill: M.d3.face(lit ? col[k] : '#d8e7f2'), stroke: '#fff', 'stroke-width': 3 }));
          });
          for (let i = 1; i < 10; i++) svg.append(s('line', { x1: X0 + i * u, x2: X0 + i * u, y1: Y0, y2: Y0 + Q, stroke: '#7a5a36', opacity: .2 }), s('line', { y1: Y0 + i * u, y2: Y0 + i * u, x1: X0, x2: X0 + Q, stroke: '#7a5a36', opacity: .2 }));
          dots.forEach((d) => { const x = X0 + d[0] * Q, y = Y0 + Q - d[1] * Q; svg.append(s('circle', { cx: x, cy: y, r: 7, fill: M.d3.ball('#d9652a'), 'data-d3': 1, stroke: '#5b2508', 'stroke-width': 1 }), s('path', { d: 'M' + (x - 7) + ',' + y + ' h14 M' + x + ',' + (y - 7) + ' v14', stroke: '#5b2508', 'stroke-width': .9, opacity: .7 })); });
          R.forEach(([k, t]) => { const [x, y, w, hh] = cell[k](), cx = X0 + (x + w / 2) * u, cy = Y0 + Q - (y + hh / 2) * u, lit = on.includes(k); if (w >= 3 && hh >= 2) { svg.append(s('rect', { x: cx - 56, y: cy - 27, width: 112, height: 52, rx: 10, fill: '#fdfdfd', opacity: .9 })); T(svg, cx, cy - 6, t, { sz: 17, c: lit ? '#6b3208' : '#768693' }); T(svg, cx, cy + 17, '넓이 ' + D(w * hh / 100), { sz: 17, c: lit ? '#6b3208' : '#768693' }); } });
          /* 가로는 첫 번째, 세로는 두 번째 */
          const by = Y0 + Q + 24; svg.append(s('rect', { x: X0, y: by, width: a * u - 2, height: 12, rx: 6, fill: M.d3.face('#d9741f') }), s('rect', { x: X0 + a * u + 2, y: by, width: Q - a * u - 2, height: 12, rx: 6, fill: M.d3.face('#8e98a1') }));
          svg.append(s('rect', { x: X0 - 24, y: Y0 + Q - b * u, width: 12, height: b * u, rx: 6, fill: M.d3.face('#d9741f') }), s('rect', { x: X0 - 24, y: Y0, width: 12, height: Q - b * u - 4, rx: 6, fill: M.d3.face('#8e98a1') }));
          T(svg, X0 + a * u / 2, by + 32, D(a / 10), { sz: 18, c: '#a8500f' }); T(svg, X0 + (a + 10) * u / 2, by + 32, D((10 - a) / 10), { sz: 18, c: '#5d6770' });
          T(svg, X0 - 32, Y0 + Q - b * u / 2 + 6, D(b / 10), { sz: 18, a: 'end', c: '#a8500f' }); T(svg, X0 - 32, Y0 + (10 - b) * u / 2 + 6, D((10 - b) / 10), { sz: 18, a: 'end', c: '#5d6770' });
          T(svg, 14, 36, '세로: 두 번째 자유투', { sz: 17, a: 'start', c: SUB }); T(svg, X0 + Q, H - 6, '가로: 첫 번째 자유투', { sz: 17, a: 'end', c: SUB });
          M.clear(chips); Object.entries(EV).forEach(([k, v]) => chips.append(h('button', { class: 'g8-chip' + (ev === k ? ' on' : ''), onclick: () => { ev = k; open = false; draw(); } }, v[0])));
          const pa = D(a / 10), pb = D(b / 10), qa = D((10 - a) / 10), qb = D((10 - b) / 10), v = { ss: a * b, sf: a * (10 - b), fs: (10 - a) * b, ff: (10 - a) * (10 - b) }, sum = on.reduce((t, k) => t + v[k], 0) / 100;
          const ex = { both: pa + ' × ' + pb, one: '(' + pa + ' × ' + qb + ') + (' + qa + ' × ' + pb + ')<br>= ' + D(v.sf / 100) + ' + ' + D(v.fs / 100), none: qa + ' × ' + qb, least: '1 − (두 번 다 실패할 확률)<br>= 1 − ' + D(v.ff / 100) }[ev];
          stat.innerHTML = EV[ev][0] + '할 확률' + (open ? '<br>= ' + ex + '<br>= <b>' + D(sum) + '</b>' : '은 색칠한 넓이예요.<br><span style="font-size:1.05rem">얼마일지 먼저 짐작해 봐요.</span>') + (dots.length ? '<br><span style="font-size:1.05rem">던져 본 결과: ' + dots.length + '번 중 ' + dots.filter((d) => on.includes((d[0] < a / 10 ? 's' : 'f') + (d[1] < b / 10 ? 's' : 'f'))).length + '번</span>' : '');
        }
        const thr = () => { if (busy) return; busy = true; dots = []; let k0 = 0; A.run(1500, (k) => { const w = Math.floor(100 * k); while (k0 < w) { k0++; dots.push([Math.random(), Math.random()]); } draw(); }, () => { busy = false; }); };
        M.clear(body).append(M.row(h('div', { class: 'g8-main', style: { flex: '1.5 1 440px' } }, h('div', { class: 'svgbox' }, svg)), h('div', { class: 'col g8-side' }, s1.el, s2.el, chips, stat, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('계산식 보기', () => { open = true; draw(); winAt(svg, X0 + Q / 2, Y0 + Q / 2, 190); }, 'primary'), M.btn('두 번 던지기를 100번 해 보기', thr)), M.info('넓이가 1인 네모를 가로는 첫 번째, 세로는 두 번째 확률로 나누었어요. 공 하나는 <b>두 번 던진 결과 하나</b>를 뜻해요.'))));
        draw();
      }
      function balls() {
        let back = true, r = 3, b = 2, path = null, cnt = { n: 0, rr: 0 }, busy = false; const W = 760, H = 440, svg = M.svg(W, H), stat = h('div', { class: 'g8-eq' });
        const CC = ['#dd3b38', '#3673e0'], NMS = ['빨강', '파랑'];
        const fsvg = (x, y, p, q, c) => { svg.append(s('rect', { x: x - 21, y: y - 25, width: 42, height: 50, rx: 9, fill: '#fdfdfd', stroke: c, 'stroke-width': 2, filter: 'url(#jm-sh)' }), s('line', { x1: x - 13, x2: x + 13, y1: y, y2: y, stroke: INK, 'stroke-width': 2 })); T(svg, x, y - 6, p, { sz: 18 }); T(svg, x, y + 19, q, { sz: 18 }); };
        const ball = (x, y, k, R2) => svg.append(M.d3.shadow(x, y + R2 + 3, R2 * .8, 4, .28), s('circle', { cx: x, cy: y, r: R2, fill: M.d3.ball(CC[k]), 'data-d3': 1 }), s('ellipse', { cx: x - R2 * .33, cy: y - R2 * .42, rx: R2 * .28, ry: R2 * .16, fill: '#fff', opacity: .75 }));
        const p2 = (i, j) => (back ? [[r, b][j], r + b] : [[r, b][j] - (i === j ? 1 : 0), r + b - 1]);
        function draw() {
          M.clear(svg); M.d3.ensure(); const n = r + b;
          svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: AR.mat.paper('#eef6fc') }), s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#ja-vig)' }), AR.shadow(108, 346, 74));
          svg.append(s('path', { d: 'M52,150 Q14,250 40,322 Q108,358 176,322 Q202,250 164,150 Z', fill: AR.mat.fabric('#a47c4e') }), s('path', { d: 'M52,150 Q14,250 40,322 Q108,358 176,322 Q202,250 164,150 Z', fill: 'url(#ja-vig)' }), s('path', { d: 'M52,150 Q14,250 40,322 Q108,358 176,322 Q202,250 164,150 Z', fill: M.d3.cyl('#8c6b45'), opacity: .45 }), s('ellipse', { cx: 108, cy: 150, rx: 57, ry: 15, fill: '#1a2f4b' }), s('path', { d: 'M50,162 Q108,192 166,162', fill: 'none', stroke: '#d9b166', 'stroke-width': 7, 'stroke-linecap': 'round' }));
          for (let i = 0; i < n; i++) { const row = Math.floor(i / 3), inRow = Math.min(3, n - row * 3); ball(108 + (i % 3 - (inRow - 1) / 2) * 40, 300 - row * 40, i < r ? 0 : 1, 18); }
          T(svg, 108, 122, '공 ' + n + '개', { sz: 19 }); T(svg, 355, 32, '첫 번째', { sz: 19, c: SUB }); T(svg, 590, 32, '두 번째', { sz: 19, c: SUB });
          const y1 = [130, 324], y2 = [[78, 180], [274, 376]];
          const br = (xa, ya, xb, yb, on) => [['#6b4423', on ? 10 : 6], [on ? '#ffcf5a' : '#b48a5c', on ? 5 : 2]].forEach(([c, w]) => svg.append(s('path', { d: 'M' + xa + ',' + ya + ' C' + (xa + xb) / 2 + ',' + ya + ' ' + (xa + xb) / 2 + ',' + yb + ' ' + xb + ',' + yb, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' })));
          [0, 1].forEach((i) => { br(196, 230, 328, y1[i], path && path[0] === i); [0, 1].forEach((j) => br(382, y1[i], 562, y2[i][j], path && path[0] === i && path[1] === j)); });
          [0, 1].forEach((i) => { ball(355, y1[i], i, 25); fsvg(262, i ? 288 : 170, [r, b][i], n, CC[i]); [0, 1].forEach((j) => { const [p, q] = p2(i, j); ball(588, y2[i][j], j, 21); fsvg(510, y1[i] + (y2[i][j] - y1[i]) * .85, p, q, CC[j]); T(svg, 622, y2[i][j] + 7, NMS[i] + ', ' + NMS[j], { sz: 19, a: 'start', c: path && path[0] === i && path[1] === j ? '#a8500f' : INK }); }); });
          const [p, q] = p2(0, 0);
          stat.innerHTML = '두 번 다 빨간 공이 나올 확률<br>= ' + fr(r, n) + ' × ' + fr(p, q) + ' = <b>' + fe(r * p, n * q) + '</b><br><span style="font-size:1.05rem">' + (back ? '다시 넣으면 주머니가 처음과 같아져서 첫 번째 결과가 두 번째에 영향을 미치지 않아요.' : '다시 넣지 않으면 남은 공이 ' + (n - 1) + '개로 줄어요. 첫 번째에 빨간 공을 뽑았으니 빨간 공은 ' + p + '개만 남아요.') + '</span>' + (cnt.n ? '<br><span style="font-size:1.05rem">뽑아 본 결과: ' + cnt.n + '번 중 ' + cnt.rr + '번 (상대도수 ' + (cnt.rr / cnt.n).toFixed(2) + ')</span>' : '');
        }
        const one = () => { const i = Math.random() < r / (r + b) ? 0 : 1, [p, q] = p2(i, 0), j = Math.random() < p / q ? 0 : 1; path = [i, j]; cnt.n++; if (!i && !j) cnt.rr++; };
        const again = () => { path = null; cnt = { n: 0, rr: 0 }; draw(); };
        const go = (k) => { if (busy) return; if (k === 1) { one(); draw(); if (!path[0] && !path[1]) winAt(svg, 588, 78, 90); return; } busy = true; let d = 0; A.run(1200, (t) => { const w = Math.floor(k * t); while (d < w) { d++; one(); } draw(); }, () => { busy = false; }); };
        const sr = M.stepperNum({ label: '빨간 공', min: 2, max: 5, value: r, onChange: (v) => { r = v; again(); } }), sb = M.stepperNum({ label: '파란 공', min: 1, max: 4, value: b, onChange: (v) => { b = v; again(); } });
        M.clear(body).append(M.row(h('div', { class: 'g8-main' }, h('div', { class: 'svgbox' }, svg)), h('div', { class: 'col g8-side' }, M.seg([{ label: '뽑은 공 다시 넣기', value: true }, { label: '다시 넣지 않기', value: false }], back, (v) => { back = v; again(); }), M.row(sr.el, sb.el), stat, h('div', { class: 'ctrls', style: { margin: 0 } }, M.btn('두 번 뽑기', () => go(1), 'primary'), M.btn('200번 해 보기', () => go(200)), M.btn('지우기', again, 'ghost')))));
        draw();
      }
      el.append(h('div', { class: 'g8-top' }, M.seg([{ label: '자유투 두 번 (넓이 그림)', value: 0 }, { label: '공 두 번 뽑기 (나뭇가지 그림)', value: 1 }], 0, (v) => { A.stop(); v ? balls() : shots(); })), body);
      shots();
      return () => A.stop();
    },
  });

  /* 7. 보스 퀴즈 */
  M.reg('g2u8a7', {
    unit: U, sec: 4, order: 1, page: 254, kind: 'quiz', title: 'Ⅷ단원 보스 퀴즈',
    scene: { icon: '★', tag: '단원 마지막 관문', html: '고르고, 줄 세우고, 던지고, 뽑으며 경우의 수와 확률을 알아봤어요. 이제 보스가 낸 열 문제를 풀 차례예요.', q: '더할 때와 곱할 때를 끝까지 헷갈리지 않고 풀 수 있을까?' },
    notes: { ask: ['이 문제는 "또는"인가요, "둘 다"인가요?', '전체 경우의 수를 먼저 구했나요?'], err: ['주사위 두 개의 (1, 3)과 (3, 1)을 하나로 셈', '"적어도 하나"를 "정확히 하나"로 읽음'], min: 15 },
    concept: '<ul><li>동시에 일어나지 않는 두 사건: "A <b>또는</b> B"는 <b>더해요</b>.</li><li>A의 각각에 대하여 B가 일어나거나 서로 영향을 미치지 않을 때: "A<b>와</b> B가 모두"는 <b>곱해요</b>.</li><li>대표 2명을 뽑을 때처럼 순서가 없으면, 같은 경우를 두 번 세지 않았는지 확인해요.</li><li>"적어도 하나"의 확률은 1에서 "하나도 아닐" 확률을 빼요.</li></ul>',
    mount(el) {
      const qs = [
        { q: '분식집에 떡볶이 3종류와 김밥 4종류가 있어요. 이 중에서 한 가지만 주문하는 경우의 수는?', choices: ['1', '7', '12', '34'], a: 1, ex: '떡볶이와 김밥을 동시에 주문하지 않으므로 더해요. 3 + 4 = 7' },
        { q: '필통에 볼펜 5종류와 형광펜 3종류가 있어요. 볼펜과 형광펜을 하나씩 고르는 경우의 수는?', choices: ['8', '10', '15', '30'], a: 2, ex: '볼펜 하나마다 형광펜을 3가지씩 고를 수 있어요. 5 × 3 = 15' },
        { q: '1부터 20까지 자연수가 하나씩 적힌 공 20개 중에서 한 개를 꺼낼 때, 공에 적힌 수가 6의 배수 또는 7의 배수인 경우의 수는?', choices: ['5', '6', '4', '13'], a: 0, ex: '6의 배수는 6, 12, 18의 3가지, 7의 배수는 7, 14의 2가지이고, 둘 다인 수는 없어요. 3 + 2 = 5' },
        { q: '네 명이 이어달리기를 해요. 네 명이 달리는 순서를 정하는 경우의 수는?', choices: ['4', '10', '16', '24'], a: 3, ex: '첫 번째 주자 4명, 두 번째 3명, 세 번째 2명, 네 번째 1명이므로 4 × 3 × 2 × 1 = 24' },
        { q: '다섯 명 중에서 당번 2명을 뽑는 경우의 수는? (두 당번이 하는 일은 같아요.)', choices: ['5', '10', '20', '25'], a: 1, ex: '두 명을 차례로 뽑으면 5 × 4 = 20가지인데, 같은 두 사람을 2번씩 세었으므로 20 ÷ 2 = 10' },
        { q: '서로 다른 주사위 두 개를 던질 때, 나오는 눈의 수의 합이 4일 확률은?', choices: [fr(1, 11), fr(1, 18), fr(1, 12), fr(1, 9)], a: 2, ex: '(1, 3), (2, 2), (3, 1)의 3가지이므로 ' + fr(3, 36) + ' = ' + fr(1, 12) },
        { q: '압정을 10번 던지면 3번, 1000번 던지면 418번 바늘이 위를 향했어요. 바늘이 위를 향할 확률에 대한 설명으로 알맞은 것은?', choices: ['약 0.42라고 짐작할 수 있다', '경우가 두 가지이므로 0.5이다', '처음 실험을 따라 0.3이다', '던질 때마다 확률이 달라진다'], a: 0, ex: '많이 던졌을 때의 상대도수가 확률에 더 가까워요. ' + fr(418, 1000) + ' = 0.418이므로 약 0.42예요. 압정은 두 경우가 일어날 가능성이 같다고 할 수 없어요.' },
        { q: '다음 중 확률이 1인 사건은?', choices: ['동전 한 개를 던질 때 앞면이 나온다', '주사위 한 개를 던질 때 7의 눈이 나온다', '주사위 한 개를 던질 때 짝수의 눈이 나온다', '주사위 한 개를 던질 때 6 이하의 눈이 나온다'], a: 3, wide: true, ex: '주사위의 눈은 모두 6 이하이므로 반드시 일어나요. 7의 눈이 나올 확률은 0이에요.' },
        { q: '서로 다른 동전 세 개를 던질 때, 적어도 한 개는 뒷면이 나올 확률은?', choices: [fr(1, 8), fr(3, 8), fr(7, 8), fr(1, 2)], a: 2, ex: '모두 앞면이 나올 확률은 ' + fr(1, 8) + '이므로 1 − ' + fr(1, 8) + ' = ' + fr(7, 8) },
        { q: '아침 버스가 제시간에 올 확률은 0.8이고, 점심에 좋아하는 반찬이 나올 확률은 0.3이에요. 두 사건이 서로 영향을 미치지 않을 때, 버스는 제시간에 오고 좋아하는 반찬은 나오지 않을 확률은?', choices: ['0.24', '0.56', '0.7', '1.5'], a: 1, ex: '좋아하는 반찬이 나오지 않을 확률은 1 − 0.3 = 0.7이므로 0.8 × 0.7 = 0.56' },
      ];
      el.append(M.quiz(qs));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand;
  M.genBank[U] = [
    () => { const a = R(3, 8), b = R(2, 7); return { q: '서로 다른 소설책 ' + a + '권과 만화책 ' + b + '권이 있다. 이 중에서 한 권을 고르는 경우의 수는?', n: a + b }; },
    () => { const a = R(3, 7), b = R(2, 6); return { q: '티셔츠 ' + a + '벌과 바지 ' + b + '벌이 있다. 티셔츠와 바지를 하나씩 골라 짝지어 입는 경우의 수는?', n: a * b }; },
    () => { const k = R(3, 5); return { q: k + '명이 한 줄로 서는 경우의 수는?', n: [0, 0, 0, 6, 24, 120][k] }; },
    () => { const k = R(4, 8); return { q: k + '명 중에서 대표 2명을 뽑는 경우의 수는?', n: k * (k - 1) / 2 }; },
    () => { const k = R(4, 9); return { q: k + '명 중에서 회장 1명과 부회장 1명을 뽑는 경우의 수는?', n: k * (k - 1) }; },
    () => { const k = R(3, 11); return { q: '서로 다른 주사위 두 개를 던질 때, 나오는 눈의 수의 합이 ' + k + '인 경우의 수는?', n: 6 - Math.abs(k - 7) }; },
    () => { const a = R(2, 9), n = a + R(1, 9); return { q: '제비 ' + n + '개 중에 당첨 제비가 ' + a + '개 있다. 제비 한 개를 임의로 뽑을 때, 당첨 제비가 아닐 확률은 ' + fr('□', n) + '이다. □에 알맞은 수는?', n: n - a }; },
    () => { const p = R(1, 9) * 10, q = R(1, 9) * 10; return { q: '내일 비가 올 확률이 ' + p + ' %, 모레 비가 올 확률이 ' + q + ' %이다. 두 사건이 서로 영향을 미치지 않을 때, 내일과 모레 모두 비가 올 확률은 몇 %인가?', n: p * q / 100 }; },
  ];
  M.detectCases.push(
    [U, '음료 4종류와 과자 3종류 중에서 한 가지만 고르는 경우의 수 구하기', ['음료를 고르는 경우의 수는 4, 과자를 고르는 경우의 수는 3이다', '음료 하나마다 과자를 3가지씩 고를 수 있다', '따라서 4 × 3 = 12'], 1, '한 가지만 고르므로 음료를 고르면 과자는 고를 수 없어요. 두 사건은 동시에 일어나지 않아요.', '4 + 3 = 7'],
    [U, '서로 다른 주사위 두 개를 던질 때, 눈의 수의 합이 3일 확률 구하기', ['일어나는 모든 경우의 수는 6 × 6 = 36이다', '합이 3인 경우는 1과 2가 나오는 1가지이다', '따라서 확률은 ' + fr(1, 36) + '이다'], 1, '두 주사위가 서로 다르므로 (1, 2)와 (2, 1)은 다른 경우예요.', '합이 3인 경우는 2가지이므로 ' + fr(2, 36) + ' = ' + fr(1, 18)],
    [U, '명중률이 ' + fr(2, 3) + '인 선수가 화살을 두 번 쏠 때, 적어도 한 번 명중할 확률 구하기', ['한 번 쏠 때 명중하지 못할 확률은 1 − ' + fr(2, 3) + ' = ' + fr(1, 3) + '이다', '두 번 모두 명중하지 못할 확률은 ' + fr(1, 3) + ' × ' + fr(1, 3) + ' = ' + fr(1, 9) + '이다', '따라서 구하는 확률은 1 − ' + fr(1, 9) + ' = ' + fr(8, 9) + '이다'], -1, '"적어도 한 번"은 "두 번 모두 명중하지 못하는 것"의 반대예요. 두 번의 결과가 서로 영향을 미치지 않는다고 볼 때 바른 풀이예요.', fr(8, 9)],
    [U, '1부터 10까지 자연수가 하나씩 적힌 카드 중 한 장을 임의로 뽑을 때, 소수가 나오지 않을 확률 구하기', ['일어나는 모든 경우의 수는 10이다', '소수는 1, 2, 3, 5, 7의 5개이므로 소수가 나올 확률은 ' + fr(5, 10) + '이다', '따라서 소수가 나오지 않을 확률은 1 − ' + fr(1, 2) + ' = ' + fr(1, 2) + '이다'], 1, '1은 소수가 아니에요. 소수는 2, 3, 5, 7의 4개예요.', '1 − ' + fr(4, 10) + ' = ' + fr(3, 5)]);
  M.raidBank.push(
    [U, '주사위 한 개를 던질 때, 3의 배수의 눈이 나오는 경우의 수는?', ['2', '1', '3', '6'], 0],
    [U, '동전 한 개와 주사위 한 개를 함께 던질 때, 일어나는 모든 경우의 수는?', ['8', '12', '6', '36'], 1],
    [U, '어떤 사건이 일어날 확률이 ' + fr(3, 7) + '일 때, 그 사건이 일어나지 않을 확률은?', [fr(3, 7), fr(7, 3), fr(4, 7), '0'], 2],
    [U, '서로 다른 동전 두 개를 던질 때, 모두 앞면이 나올 확률은?', [fr(1, 2), fr(1, 3), '1', fr(1, 4)], 3]);
  M.gradeTasks.push({ u: U, q: '상자 A에는 흰 공 3개와 검은 공 2개, 상자 B에는 흰 공 1개와 검은 공 3개가 들어 있다. 두 상자에서 각각 공을 한 개씩 임의로 꺼낼 때, 서로 같은 색의 공이 나올 확률을 구하고 그 과정을 쓰시오.', a: ['둘 다 흰 공일 확률은 ' + fr(3, 5) + ' × ' + fr(1, 4) + ' = ' + fr(3, 20), '둘 다 검은 공일 확률은 ' + fr(2, 5) + ' × ' + fr(3, 4) + ' = ' + fr(6, 20), '따라서 ' + fr(3, 20) + ' × ' + fr(6, 20) + ' = ' + fr(18, 400) + ' = ' + fr(9, 200)],
    c: [['둘 다 흰 공일 확률을 바르게 구했다', 2, 1, '두 상자에서 꺼내는 일은 서로 영향을 미치지 않으므로 곱한 것이 맞아요.'], ['둘 다 검은 공일 확률을 바르게 구했다', 2, 1, fr(2, 5) + ' × ' + fr(3, 4) + ' = ' + fr(6, 20) + '이 맞아요.'], ['두 확률을 이용하여 답을 바르게 구했다', 2, 0, '"둘 다 흰 공"과 "둘 다 검은 공"은 동시에 일어나지 않으므로 더해야 해요. ' + fr(3, 20) + ' + ' + fr(6, 20) + ' = ' + fr(9, 20)]] });
})();
