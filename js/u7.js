/* Ⅶ. 통계 : 생활 속 장면에서 발견하는 통계 */
(function () {
  const { h, s, r, fr } = M;
  const U = 'u7';
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const med = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
  const quart = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; const lo = b.slice(0, Math.floor(n / 2)), hi = b.slice(Math.ceil(n / 2)); return { min: b[0], q1: med(lo), q2: med(b), q3: med(hi), max: b[n - 1], sorted: b }; };
  const sdev = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };
  const corr = (P) => { const n = P.length; if (n < 3) return 0; const mx = mean(P.map((p) => p[0])), my = mean(P.map((p) => p[1])); let sxy = 0, sx = 0, sy = 0; P.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sx += (x - mx) ** 2; sy += (y - my) ** 2; }); return sx && sy ? sxy / Math.sqrt(sx * sy) : 0; };
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const sgn = (d) => (d > 0 ? '+' : d < 0 ? '−' : '') + M.num(Math.abs(d));
  const corrLabel = (rv) => {
    if (rv >= 0.7) return ['강한 양의 상관관계', '#0b7a50'];
    if (rv >= 0.3) return ['약한 양의 상관관계', '#3f9a6e'];
    if (rv > -0.3) return ['상관관계가 거의 없다', '#587186'];
    if (rv > -0.7) return ['약한 음의 상관관계', '#d0532f'];
    return ['강한 음의 상관관계', '#b8321f'];
  };
  const CA = '#2563c9', CB = '#d0532f', ART = M.art;
  /* 판정 게임 위에 놓는 장면: 맞히면 기뻐하고 등이 하나씩 켜진다 */
  const gameScene = (el, build, spots, who, n) => {
    const W = 900, H = 176, svg = M.svg(W, H), lamps = []; build(svg, W, H);
    const ppl = who.map((k, i) => { const g = s('g', { transform: `translate(${spots[i]},166)` }), p = ART.PEOPLE[k]({ h: 118, pose: ['think', 'hold', 'stand'][i % 3], look: i ? -.5 : .5 }); g.append(p); svg.append(g); return p; });
    for (let i = 0; i < n; i++) { const c = s('circle', { cx: W / 2 + (i - (n - 1) / 2) * 30, cy: 18, r: 8.5, fill: M.d3.ball('#a9b9c7'), 'data-d3': 1 }); lamps.push(c); }
    svg.append(s('rect', { x: W / 2 - n * 15 - 12, y: 4, width: n * 30 + 24, height: 28, rx: 14, fill: M.d3.face('#f4f9fd'), filter: 'url(#jm-sh)' }), ...lamps); let last = 0;
    const seen = (e) => { if (!e.target.closest('.bin') && !e.target.closest('.gctrl')) return; const good = el.querySelector('.fb .g'), bad = el.querySelector('.fb .r'), k = +(el.querySelector('.gstat b') || {}).textContent || 0; lamps.forEach((b, i) => b.setAttribute('fill', M.d3.ball(i < k ? '#2ecf8f' : '#a9b9c7'))); if (k > last && lamps[k - 1]) { const b = lamps[k - 1]; ART.burst(svg, +b.getAttribute('cx'), 18, { kind: 'spark', n: 9, spread: 40 }); if (svg.onGood) svg.onGood(); } last = k; ppl.forEach((p, i) => (good ? p.pose('cheer').face('happy') : p.pose(['think', 'hold', 'stand'][i % 3]).face(bad ? 'wow' : 'smile'))); };
    el.addEventListener('click', seen); el.append(h('div', { class: 'svgbox u7-scene' }, svg)); return () => el.removeEventListener('click', seen);
  };
  /* 입체감 도우미 */
  const defs7 = () => {
    const d = M.d3.ensure();
    if (!d.querySelector('#u7-tgshade')) d.insertAdjacentHTML('beforeend',
      '<radialGradient id="u7-tgshade" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>' +
      '<linearGradient id="u7-wellT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3c14" stop-opacity=".2"/><stop offset="1" stop-color="#5a3c14" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="u7-wellL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3c14" stop-opacity=".16"/><stop offset="1" stop-color="#5a3c14" stop-opacity="0"/></linearGradient>');
    return d;
  };
  /* 필터 없이 그라디언트로만 만든 입체 상자 (매 프레임 다시 그려도 가볍게) */
  const blk = (x, y, w, hh, dp, c) => { const g = M.d3.box(x, y, w, hh, dp, c); g.removeAttribute('filter'); g.querySelectorAll('path, rect').forEach((e) => e.setAttribute('opacity', '1')); return g; };
  /* 안쪽으로 오목한 그래프 판 */
  const well = (x, y, w, hh) => [
    s('rect', { x, y, width: w, height: hh, fill: '#fdfdfd', opacity: '1' }),
    s('rect', { x, y, width: w, height: 16, fill: 'url(#u7-wellT)', opacity: '1', 'pointer-events': 'none' }),
    s('rect', { x, y, width: 12, height: hh, fill: 'url(#u7-wellL)', opacity: '1', 'pointer-events': 'none' }),
    s('path', { d: `M${x},${y + hh} V${y} H${x + w}`, fill: 'none', stroke: '#97bdd6', 'stroke-width': 1.5 }),
    s('path', { d: `M${x + w},${y} V${y + hh} H${x}`, fill: 'none', stroke: '#ffffff', 'stroke-width': 2 }),
  ];
  /* 구슬 받침 선반 (HTML 문자열용) */
  const shelfStr = (x1, x2, y, c = '#99c0da') => `<polygon points="${x1},${y} ${x2},${y} ${x2 + 8},${y - 5} ${x1 + 8},${y - 5}" fill="${M.mixColor(c, '#ffffff', .45)}" opacity="1"/><rect x="${x1}" y="${y}" width="${x2 - x1}" height="6" fill="${c}" opacity="1"/><polygon points="${x2},${y} ${x2 + 8},${y - 5} ${x2 + 8},${y + 1} ${x2},${y + 6}" fill="${M.mixColor(c, '#000000', .2)}" opacity="1"/>`;

  M.addCss('u7', `
    .u7-targets { display: flex; gap: 18px; flex-wrap: wrap; justify-content: center; }
    .u7-tg { flex: 1 1 260px; max-width: 300px; background: linear-gradient(180deg, #ffffff, #e7f4fd); border: 1px solid var(--line); border-radius: 16px; padding: 10px 12px 12px; text-align: center; box-shadow: 0 5px 0 #b9d8ed, 0 14px 26px rgba(29, 93, 145, .16); }
    .u7-tg h4 { margin: 2px 0 4px; font-size: 1.3rem; }
    .u7-tg .sc { font-size: 1.15rem; font-weight: 700; letter-spacing: .02em; }
    .u7-tg .sc { display: grid; gap: 4px; justify-items: center; } .u7-tg .sc span { white-space: nowrap; } .u7-tg .sc b { background: #fff; border: 2px solid currentColor; border-radius: 999px; padding: 1px 18px; font-size: 1.2rem; }
    .u7-scene { max-width: 900px; margin: 0 auto 12px; }
    .u7-msg { font-size: 1.3rem; font-weight: 800; padding: 12px 16px; border-radius: 14px; background: linear-gradient(180deg, #f0f9ff, #e5f4fe); border: 1px solid #b6e2ff; color: #233b5a; box-shadow: 0 3px 0 #b6e2ff, 0 8px 16px rgba(40, 127, 195, .12); }
    .u7-msg small { display: block; font-size: 1rem; font-weight: 600; color: #587186; margin-top: 4px; }
    .u7-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .u7-stat { background: linear-gradient(180deg, #ffffff, #e7f4fd); border-radius: 14px; border: 2px solid var(--c); padding: 10px 14px; box-shadow: 0 4px 0 #b9d8ed, 0 10px 20px rgba(29, 93, 145, .13); }
    .u7-stat b.n { font-size: 1.6rem; color: var(--c); }
    .u7-rec td.cur { background: #eaf6fe; outline: 3px solid #78befe; outline-offset: -3px; font-weight: 800; }
    .u7-rec td.ok { color: #0b7a50; }
    .u7-legend { display: flex; gap: 14px; flex-wrap: wrap; font-weight: 700; }
    .u7-legend i { display: inline-block; width: 14px; height: 14px; border-radius: 50%; margin-right: 6px; vertical-align: -2px; }
    .u7-card { font-size: 1.35rem; font-weight: 800; line-height: 1.35; }
    .u7-card small { display: block; font-size: 1rem; color: var(--sub); font-weight: 600; margin-top: 4px; }
    .u7-card svg { display: block; margin: 8px auto 0; max-width: 100%; height: auto; }
    @media (max-width: 700px) { .u7-stats { grid-template-columns: 1fr; } }
  `);

  /* =========================================================
     1. 양궁 대표 선발: 평균이 같을 때 → 편차 → 분산·표준편차
     ========================================================= */
  M.reg('u7a1', {
    unit: U, sec: 0, order: 1, page: 211, kind: 'op', title: '양궁 대표 선발: 평균이 같다면?',
    scene: { icon: '🎯', tag: '양궁 대표 선발전', html: '마지막 한 자리를 두고 두 선수가 6발씩 쐈어요. 점수 합계도, <b>평균도 똑같습니다.</b> 결승에서 실수하지 않을 선수를 뽑고 싶은 감독님.', q: '평균이 같을 때, 누가 더 ‘안정적인’ 선수인지 숫자 하나로 보여 줄 수 있을까?' },
    concept: `<ul><li><b>편차</b> = (변량) − (평균). 평균보다 크면 +, 작으면 −. <b>편차의 합은 항상 0</b>이라 흩어진 정도를 나타내지 못해요.</li><li>그래서 편차를 제곱해 모두 양수로 만든 뒤 평균을 내요. <b>분산</b> = (편차)²의 합 ÷ (변량의 개수)</li><li><b>표준편차</b> = ${r('(분산)')} : 단위가 원래 자료(점)와 같아져요.</li><li>표준편차가 작을수록 변량이 평균 가까이 모여 있어요. 선발전에서는 <b>표준편차가 작은 선수가 더 고르게(안정적으로) 쏜 선수</b>예요.</li></ul>`,
    mount(el) {
      const START = { A: [9, 8, 10, 9, 8, 10], B: [10, 6, 10, 10, 8, 10] };
      const RW = 14, R = RW * 10, CX = 160, CY = 160;
      const ANG = [20, 85, 150, 215, 270, 330];
      let arrows, step = 1;
      const place = (sc, i, jitter) => { const rad = (10 - sc + 0.5) * RW; const a = M.rad(ANG[i] + jitter); return [CX + rad * Math.cos(a), CY - rad * Math.sin(a)]; };
      const reset = () => { arrows = { A: START.A.map((sc, i) => place(sc, i, 0)), B: START.B.map((sc, i) => place(sc, i, 25)) }; };
      reset();
      const scoreOf = ([x, y]) => { const d = Math.hypot(x - CX, y - CY); const sc = 10 - Math.floor(d / RW); return sc < 1 ? 0 : sc; };
      const scores = (p) => arrows[p].map(scoreOf);

      const ringFill = ['#ffd84a', '#ffd84a', '#e5484d', '#e5484d', '#3d8fe0', '#3d8fe0', '#2a2a2a', '#2a2a2a', '#ffffff', '#ffffff'];
      const tgEls = {};
      const mkTarget = (p) => {
        const svg = M.svg(320, 320), who = ART.PEOPLE[p === 'A' ? 'minjun' : 'seoa']({ h: 92, pose: 'hold', look: .6 }), wG = s('g', { transform: 'translate(14,328)' }); wG.append(who); svg.setAttribute('viewBox', '-26 0 366 336');
        defs7();
        svg.append(ART.scene('field', { x: -26, w: 366, h: 336, ground: 250, seed: p === 'A' ? 5 : 9, trees: 3, clouds: 2 }), wG);
        /* 받침대(삼각 다리)와 바닥 그림자 */
        svg.append(ART.shadow(162, 318, 116),
          s('polygon', { points: '150,250 160,250 176,320 164,320', fill: M.d3.cyl('#6f4b2b') }),
          s('polygon', { points: '84,236 96,240 70,320 56,320', fill: M.d3.cyl('#8a6038') }),
          s('polygon', { points: '224,240 236,236 264,320 250,320', fill: M.d3.cyl('#8a6038') }));
        /* 짚 과녁의 두께(옆면)와 테두리 */
        svg.append(s('circle', { cx: CX + 7, cy: CY + 9, r: R + 5, fill: '#9c7840', filter: 'url(#jm-sh-lg)', 'data-flat': '1' }),
          s('circle', { cx: CX + 3.5, cy: CY + 4.5, r: R + 5, fill: '#b89150', 'data-flat': '1' }),
          s('circle', { cx: CX, cy: CY, r: R + 6, fill: '#e3c47e', stroke: '#a7823f', 'stroke-width': 1.5, 'data-flat': '1' }));
        for (let k = 9; k >= 0; k--) svg.append(s('circle', { cx: CX, cy: CY, r: (k + 1) * RW, fill: ringFill[k], stroke: k >= 6 && k <= 7 ? '#fff' : '#112135', 'stroke-width': 1, 'data-flat': '1' }));
        /* 빛이 왼쪽 위에서 비치는 면 음영 */
        svg.append(s('circle', { cx: CX, cy: CY, r: R, fill: 'url(#u7-tgshade)', 'pointer-events': 'none', 'data-flat': '1' }));
        svg.append(s('text', { x: CX, y: CY + 5, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#112135', text: '10' }));
        const g = s('g'); svg.append(g);
        const sc = h('div', { class: 'sc' });
        sc.style.color = p === 'A' ? CA : CB;
        const box = h('div', { class: 'u7-tg', style: { borderColor: p === 'A' ? CA : CB } }, h('h4', { style: { color: p === 'A' ? CA : CB } }, p + ' 선수'), svg, sc);
        tgEls[p] = { svg, g, sc, box, who };
        return box;
      };
      const drawArrows = (p) => {
        const { svg, g, sc } = tgEls[p];
        M.clear(g); const lg = s('g', { 'pointer-events': 'none' });
        /* 번호: 가운데에 몰린 화살은 번호를 둘레로 빼고 가는 선으로 잇는다. 화살이 놓인 방향 순서로 자리를 나눠 선이 엇갈리지 않는다 */
        const nums = () => {
          M.clear(lg); const near = [], RR = 84;
          const put = (x, y, i) => lg.append(s('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: '#112135', stroke: '#fff', 'stroke-width': 4.5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', text: i + 1 }));
          arrows[p].forEach((q, i) => { const d = Math.hypot(q[0] - CX, q[1] - CY); if (d > 62) put(q[0] - 19, q[1], i); else near.push([Math.atan2(q[1] - CY, q[0] - CX), i]); });
          near.sort((a, b) => a[0] - b[0]); let n = near.length, off = 0; if (n) { let sx = 0, sy = 0; near.forEach(([a], k) => { const e = a - k * 2 * Math.PI / n; sx += Math.cos(e); sy += Math.sin(e); }); off = Math.atan2(sy, sx); }
          near.forEach(([, i], k) => { const a = off + k * 2 * Math.PI / n, q = arrows[p][i], x = CX + RR * Math.cos(a), y = CY + RR * Math.sin(a), L = Math.hypot(x - q[0], y - q[1]) || 1, ux = (x - q[0]) / L, uy = (y - q[1]) / L; [['#fff', 4], ['#112135', 1.8]].forEach(([c, w]) => lg.append(s('line', { x1: q[0] + ux * 9, y1: q[1] + uy * 9, x2: x - ux * 13, y2: y - uy * 13, stroke: c, 'stroke-width': w }))); put(x, y, i); });
        };
        arrows[p].forEach((pt, i) => {
          const c = s('g', { transform: `translate(${pt[0]},${pt[1]})` });
          const col = p === 'A' ? CA : CB, dk = M.mixColor(col, '#000000', .35);
          c.append(s('circle', { r: 13, fill: 'transparent' }),
            s('line', { x1: 1, y1: 2, x2: 27, y2: 9, stroke: '#0d1e35', 'stroke-width': 3.5, 'stroke-linecap': 'round', opacity: .22 }),
            s('circle', { r: 7, fill: col, stroke: '#fff', 'stroke-width': 2.5 }),
            s('line', { x1: 0, y1: 0, x2: 22, y2: -14, stroke: '#5a3c22', 'stroke-width': 3.4, 'stroke-linecap': 'round' }),
            s('line', { x1: 0.6, y1: -1, x2: 21, y2: -14.4, stroke: '#c79a64', 'stroke-width': 1.2, 'stroke-linecap': 'round' }),
            s('polygon', { points: '15,-9.5 21,-21 25,-17', fill: col, stroke: dk, 'stroke-width': 1 }),
            s('polygon', { points: '16.5,-8.5 28,-11 26,-5.5', fill: M.mixColor(col, '#ffffff', .3), stroke: dk, 'stroke-width': 1 }));
          g.append(c);
          M.drag(svg, c, (q) => { arrows[p][i] = [Math.max(6, Math.min(314, q.x)), Math.max(6, Math.min(314, q.y))]; c.setAttribute('transform', `translate(${arrows[p][i][0]},${arrows[p][i][1]})`); nums(); update(false); }, () => update(true));
        }); g.append(lg); nums();
        sumUp(p);
      };
      const sumUp = (p) => { const ss = scores(p); tgEls[p].sc.innerHTML = `<span style="color:#112135">점수 ${ss.join(', ')}</span><b>합 ${ss.reduce((a, b) => a + b, 0)}</b>`; };

      /* 분석 스트립 */
      const X0 = 70, SC = 40, RH = 28, BLK = 6 * RH + 64;
      const X = (v) => X0 + v * SC;
      const W = 900, H = 2 * BLK + 10;
      const strip = M.svg(W, H);
      const msg = h('div', { class: 'u7-msg' });
      const stats = h('div', { class: 'u7-stats' });
      function drawStrip() {
        M.clear(strip);
        ['A', 'B'].forEach((p, pi) => {
          const col = p === 'A' ? CA : CB, ss = scores(p), m = mean(ss);
          const y0 = pi * BLK + 30;
          strip.append(s('text', { x: 8, y: y0 - 8, 'font-size': 18, 'font-weight': 800, fill: col, text: p + ' 선수' }));
          for (let v = 0; v <= 10; v++) {
            strip.append(s('line', { x1: X(v), y1: y0, x2: X(v), y2: y0 + 6 * RH, class: v % 5 ? 'gl' : 'gl gl5' }), s('line', { x1: X(v), y1: y0 + 6 * RH - 5, x2: X(v), y2: y0 + 6 * RH + 5, class: 'ax', 'stroke-width': 2 }));
            if (v === 10) strip.append(M.axis(X(0) - 14, y0 + 6 * RH, X(10) + 28, y0 + 6 * RH));
            strip.append(s('text', { x: X(v), y: y0 + 6 * RH + 24, class: 'tick', 'text-anchor': 'middle', text: v }));
          }
          strip.append(s('line', { x1: X(m), y1: y0 - 6, x2: X(m), y2: y0 + 6 * RH + 4, stroke: '#112135', 'stroke-width': 3 }));
          strip.append(s('text', { x: X(m), y: y0 - 10, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#112135', text: '평균 ' + M.num(m) }));
          if (step >= 2) {
            strip.append(s('text', { x: 560, y: y0 - 8, 'font-size': 17, 'font-weight': 800, fill: '#3a5168', text: '편차' }));
            if (step >= 3) strip.append(s('text', { x: 650, y: y0 - 8, 'font-size': 17, 'font-weight': 800, fill: '#3a5168', text: '(편차)²' }));
          }
          ss.forEach((v, i) => {
            const y = y0 + i * RH + RH / 2, d = v - m;
            if (step >= 2 && Math.abs(d) > 1e-9) { const bc = M.mixColor(d > 0 ? '#12a36d' : '#e5484d', '#ffffff', .4); strip.append(blk(Math.min(X(v), X(m)), y - 6, Math.abs(X(v) - X(m)), 12, 5, bc)); }
            strip.append(M.gdot(X(v), y, 10.5, col));
            strip.append(s('text', { x: X0 - 46, y: y + 6, 'font-size': 17, 'font-weight': 700, fill: '#3a5168', text: (i + 1) + '발' }));
            if (step >= 2) strip.append(s('text', { x: 560, y: y + 6, 'font-size': 17, 'font-weight': 800, fill: d > 0 ? '#0b7a50' : d < 0 ? '#b8321f' : '#587186', text: sgn(d) }));
            if (step >= 3) {
              const side = Math.min(24, Math.abs(d) * 6);
              if (side > 0) strip.append(blk(650, y - side / 2 + 1, side, side, Math.max(3, side * .3), M.mixColor(col, '#ffffff', .3)));
              strip.append(s('text', { x: 682, y: y + 6, 'font-size': 17, 'font-weight': 800, fill: '#112135', text: M.num(d * d) }));
            }
          });
          if (step >= 2) {
            const sd = ss.reduce((a, v) => a + (v - m), 0);
            strip.append(s('text', { x: 560, y: y0 + 6 * RH + 24, 'font-size': 18, 'font-weight': 800, fill: '#0b7a50', text: '합 ' + M.num(sd) }));
          }
          if (step >= 3) {
            const sq = ss.reduce((a, v) => a + (v - m) ** 2, 0);
            strip.append(s('text', { x: 650, y: y0 + 6 * RH + 24, 'font-size': 18, 'font-weight': 800, fill: '#112135', text: '합 ' + M.num(sq) }));
            /* 흩어짐의 총량 막대 */
            let bx = 760; const k = Math.min(9, 125 / Math.max(1, sq));
            strip.append(s('text', { x: 760, y: y0 - 8, 'font-size': 16, 'font-weight': 700, fill: '#587186', text: '흩어짐의 총량' }));
            const segs = ss.map((v) => (v - m) ** 2 * k).filter((w) => w > 0), tot = segs.reduce((a, b) => a + b, 0);
            if (tot > 0) strip.append(s('ellipse', { cx: 760 + tot / 2 + 6, cy: y0 + 4 * RH + 3, rx: tot / 2 + 8, ry: 4, fill: '#0d1e35', opacity: .18 }));
            segs.forEach((w, si) => { strip.append(blk(bx, y0 + 2 * RH, w, 2 * RH, 12, M.mixColor(col, si % 2 ? '#ffffff' : '#000000', si % 2 ? .25 : .02))); bx += w; });
          }
        });
      }
      function drawMsg() {
        const a = scores('A'), b = scores('B'), ma = mean(a), mb = mean(b);
        const va = mean(a.map((v) => (v - ma) ** 2)), vb = mean(b.map((v) => (v - mb) ** 2));
        const same = Math.abs(ma - mb) < 1e-9;
        if (step === 1) msg.innerHTML = same ? `두 선수 모두 평균 ${M.num(ma)}점! 평균만으로는 고를 수 없어요.<small>그런데 과녁을 보면 누구의 화살이 더 모여 있나요? 눈으로 본 ‘흩어짐’을 숫자로 만들어 봅시다.</small>` : `평균: A ${M.num(ma)}점, B ${M.num(mb)}점<small>화살을 옮겨 두 선수의 평균을 다시 같게 맞춰 보세요.</small>`;
        if (step === 2) msg.innerHTML = `평균에서 얼마나 떨어졌는지 = <b>편차</b>. 그런데 편차를 다 더하면 두 선수 모두 <b>0</b>!<small>+와 −가 서로 지워져요. 화살을 아무리 옮겨도 합은 0이에요. 직접 확인해 보세요.</small>`;
        if (step === 3) msg.innerHTML = `부호를 없애려고 편차를 <b>제곱</b>했더니 차이가 보여요. (편차)²의 합: A ${M.num(va * 6)} vs B ${M.num(vb * 6)}<small>멀리 벗어난 화살 한 발이 정사각형(넓이)으로 크게 드러나요.</small>`;
        if (step === 4) {
          const win = Math.abs(va - vb) < 1e-9 ? '두 선수가 똑같이 안정적이에요.' : (va < vb ? 'A' : 'B') + ' 선수의 표준편차가 더 작아요 → 더 안정적인 선수!';
          msg.innerHTML = `${same ? '' : `평균이 달라졌어요 (A ${M.num(ma)}점, B ${M.num(mb)}점). `}${win}<small>분산 = (편차)²의 평균, 표준편차 = √(분산). 점수와 같은 단위(점)로 ‘평균에서 보통 이만큼 벗어난다’는 뜻이에요.</small>`;
        }
        M.clear(stats);
        if (step >= 4) [['A', a, CA], ['B', b, CB]].forEach(([p, ss, c]) => {
          const m = mean(ss), v = mean(ss.map((x) => (x - m) ** 2)), sq = ss.reduce((t, x) => t + (x - m) ** 2, 0);
          stats.append(h('div', { class: 'u7-stat', style: { '--c': c } },
            h('div', { style: { fontWeight: 800, color: c } }, p + ' 선수'),
            h('div', { class: 'big', html: `분산 = ${fr(M.num(sq), 6)} = ${M.num(v)}` }),
            h('div', { html: `표준편차 = ${r(M.num(v))} ≈ <b class="n">${Math.sqrt(v).toFixed(2)}</b>점` })));
        });
      }
      function update(full) { ['A', 'B'].forEach(drawArrowsLite); drawStrip(); drawMsg(); if (full) ['A', 'B'].forEach(drawArrows); }
      const drawArrowsLite = (p) => { sumUp(p); const v = ['A', 'B'].map((q) => sdev(scores(q))), win = step === 4 && Math.abs(v[0] - v[1]) > 1e-9 && (v[0] < v[1] ? 'A' : 'B') === p; tgEls[p].who.pose(win ? 'cheer' : 'hold').face(win ? 'happy' : 'smile'); if (win && tgEls[p].won !== 1) ART.burst(tgEls[p].svg, 14, 230, { kind: 'star', n: 12, spread: 80 }); tgEls[p].won = win ? 1 : 0; };

      const seg = M.seg([{ label: '① 평균 비교', value: 1 }, { label: '② 편차', value: 2 }, { label: '③ (편차)²', value: 3 }, { label: '④ 분산·표준편차', value: 4 }], 1, (v) => { step = v; update(false); });
      el.append(
        h('div', { class: 'u7-targets' }, mkTarget('A'), mkTarget('B')),
        h('p', { class: 'muted', style: { textAlign: 'center', margin: '6px 0 0' } }, '화살(점)을 끌어 옮기면 점수가 바뀌어요. 평균은 같게, 흩어짐은 다르게 만들어 보세요.'),
        h('div', { class: 'ctrls', style: { marginTop: '14px' } }, h('b', null, '감독의 분석'), seg, M.btn('처음 기록으로', () => { reset(); ['A', 'B'].forEach(drawArrows); update(false); }, 'ghost sm')),
        msg,
        h('div', { class: 'svgbox', style: { margin: '12px 0' } }, strip),
        stats);
      ['A', 'B'].forEach(drawArrows);
      update(false);
    },
  });

  /* =========================================================
     2. 과자 공장 품질 검사: 어느 쪽이 더 고른가 (눈으로 → 숫자로)
     ========================================================= */
  const QC = [
    { what: '과자 한 봉지 무게', unit: 'g', m: 60, lo: 50, hi: 70, a: 'A 공장', b: 'B 공장' },
    { what: '아침 8시 버스 도착 시각 (8시 기준, 분)', unit: '분', m: 0, lo: -10, hi: 10, a: '1번 노선', b: '2번 노선' },
    { what: '자판기 커피 한 잔의 양', unit: 'mL', m: 150, lo: 130, hi: 170, a: '1층 자판기', b: '2층 자판기' },
    { what: '농구 자유투 10세트 성공 개수', unit: '개', m: 6, lo: 1, hi: 10, a: '지민', b: '서준' },
  ];
  const genSet = (c, sd, n) => {
    for (;;) {
      let a = Array.from({ length: n }, () => Math.round(c.m + gauss() * sd));
      a = a.map((v) => Math.max(c.lo, Math.min(c.hi, v)));
      const shift = Math.round(c.m - mean(a)); a = a.map((v) => Math.max(c.lo, Math.min(c.hi, v + shift)));
      if (Math.abs(mean(a) - c.m) <= 0.5) return a;
    }
  };
  /* 컨베이어 벨트 위에 놓인 구슬: 구슬 하나 = 기록 한 번 */
  const dotRow = (vals, c, y, col, label) => {
    const X = (v) => 110 + (v - c.lo) / (c.hi - c.lo) * 380, belt = M.d3.face('#5b6d80'), roll = M.d3.ball('#c3d0db'), ball = M.d3.ball(col), y0 = y + 11;
    const cnt = {}; let out = `<text x="8" y="${y + 8}" font-size="19" font-weight="800" fill="${col}">${label}</text><ellipse cx="308" cy="${y0 + 25}" rx="222" ry="7" fill="url(#ja-gsh)" opacity=".7"/><path d="M96,${y0} l10,-8 h404 l-10,8 z" fill="#8ea2b5"/><path d="M500,${y0} l10,-8 v14 l-10,8 z" fill="#33455a"/><rect x="92" y="${y0}" width="412" height="19" rx="9.5" fill="${belt}"/><path d="M100,${y0 + 2} h396" stroke="#fff" stroke-width="1.6" opacity=".45"/>`;
    for (let k = 0; k < 12; k++) out += `<circle cx="${104 + k * 35.3}" cy="${y0 + 10}" r="6" fill="${roll}" data-d3="1"/>`;
    vals.forEach((v) => { cnt[v] = (cnt[v] || 0) + 1; if (cnt[v] === 1) out += `<ellipse cx="${X(v) + 3}" cy="${y0 - 3}" rx="9" ry="3" fill="#0d1e35" opacity=".38"/>`; out += `<circle cx="${X(v)}" cy="${y0 - 10 - (cnt[v] - 1) * 13.4}" r="7" fill="${ball}" data-d3="1"/>`; });
    const m = mean(vals); out += `<line x1="${X(m)}" y1="${y - 58}" x2="${X(m)}" y2="${y0 + 22}" stroke="#fff" stroke-width="5" opacity=".7"/><line x1="${X(m)}" y1="${y - 58}" x2="${X(m)}" y2="${y0 + 22}" stroke="#112135" stroke-width="2.4" stroke-dasharray="6 4"/>`;
    return out;
  };
  const qcItem = () => {
    const c = M.pick(QC), n = 12;
    let sa, sb, A, B;
    do {
      const tight = c.unit === '개' ? 0.9 : (c.hi - c.lo) * 0.06, loose = c.unit === '개' ? 2.2 : (c.hi - c.lo) * 0.17;
      const flip = Math.random() < 0.5;
      A = genSet(c, flip ? tight : loose, n); B = genSet(c, flip ? loose : tight, n);
      sa = sdev(A); sb = sdev(B);
    } while (Math.max(sa, sb) / Math.max(0.01, Math.min(sa, sb)) < 1.6);
    const X = (v) => 110 + (v - c.lo) / (c.hi - c.lo) * 380;
    let svg = `<svg viewBox="0 0 520 246" width="520" style="max-width:100%;height:auto" xmlns="http://www.w3.org/2000/svg" font-family="Pretendard, sans-serif">`;
    M.d3.ensure(); svg += `<rect x="86" y="6" width="428" height="236" rx="12" fill="${M.d3.face('#eaf4fb')}"/>` + dotRow(A, c, 82, CA, c.a) + dotRow(B, c, 184, CB, c.b);
    [c.lo, (c.lo + c.m) / 2, c.m, (c.m + c.hi) / 2, c.hi].forEach((v) => { svg += `<text x="${X(v)}" y="236" font-size="19" font-weight="800" text-anchor="middle" fill="#16304e" stroke="#fff" stroke-width="4.5" stroke-linejoin="round" paint-order="stroke">${M.minus(Math.round(v))}</text>`; });
    svg += '</svg>';
    return {
      html: `<div class="u7-card">${c.what}<small>12번씩 잰 기록 · 점선 = 평균 (두 쪽이 같아요)</small>${svg}</div>`,
      bin: sa < sb ? 'a' : 'b', label: [c.a, c.b],
      why: `표준편차 ${c.a} ≈ <b>${sa.toFixed(2)}</b>${c.unit}, ${c.b} ≈ <b>${sb.toFixed(2)}</b>${c.unit}. 점이 평균 가까이 모일수록 표준편차가 작아요.`,
    };
  };
  M.reg('u7a2', {
    unit: U, sec: 0, order: 2, page: 213, kind: 'game', title: '품질 검사관: 더 고른 쪽은?',
    scene: { icon: '🏭', tag: '과자 공장 품질 검사', html: '두 기계 모두 평균 60 g으로 과자를 담는대요. 그런데 손님은 ‘어떤 봉지는 너무 가볍다’고 항의합니다. 품질 검사관이 되어 기록을 살펴봐요.', q: '평균이 같은 두 기록에서 ‘들쑥날쑥’을 눈으로 먼저 고르고, 표준편차로 확인할 수 있을까?' },
    concept: `<ul><li>평균이 같아도 자료가 흩어진 정도는 다를 수 있어요. 흩어진 정도를 나타내는 값이 <b>산포도</b>이고, 대표적인 것이 <b>분산</b>과 <b>표준편차</b>예요.</li><li>점이 평균 근처에 촘촘히 모여 있을수록 표준편차가 작아요 → 품질이 <b>고르다</b>.</li><li>표준편차의 단위는 원래 자료의 단위(g, 분, mL …)와 같아요.</li></ul>`,
    mount(el) {
      const items = Array.from({ length: 10 }, qcItem);
      /* 과자 공장: 두 기계에서 봉지가 나온다 */
      const bags = [];
      const off = gameScene(el, (svg, W, H) => {
        svg.append(ART.scene('room', { w: W, h: H, ground: 128, window: false, wall: '#dceaf4', floor: '#b9c6d1' }));
        [[250, CA], [650, CB]].forEach(([x, c]) => { svg.append(ART.shadow(x, 154, 130), M.d3.box(x - 126, 118, 252, 28, 12, '#7d8fa1'), M.d3.box(x - 60, 48, 120, 70, 18, c), s('rect', { x: x - 42, y: 60, width: 50, height: 22, rx: 5, fill: '#10243a' }), s('path', { d: `M${x - 38},72 h8 l5,-7 l7,13 l6,-9 h14`, stroke: '#5ff0b0', 'stroke-width': 2.4, fill: 'none' }), s('circle', { cx: x + 26, cy: 70, r: 7, fill: M.d3.ball('#ffd23e'), 'data-d3': 1, class: 'ja-glow' }), s('rect', { x: x - 34, y: 92, width: 68, height: 26, rx: 4, fill: '#22344a' }));
          [-98, 92].forEach((dx, i) => { const b = s('g', { transform: `translate(${x + dx},117)` }), z = s('g'); z.append(s('path', { d: 'M-15,0 q-4,-18 0,-34 l4,3 l4,-3 l4,3 l4,-3 l4,3 l4,-3 l4,3 l2,-3 q4,16 0,34 z', fill: M.d3.face(i ? '#ffc94d' : '#ff8a7a'), filter: 'url(#jm-sh)' }), s('circle', { cx: 0, cy: -16, r: 7, fill: M.d3.ball('#d9a566'), 'data-d3': 1 }), s('path', { d: 'M-10,-28 V-6', stroke: '#fff', 'stroke-width': 2.6, opacity: .5, 'stroke-linecap': 'round' })); b.append(z); bags.push(z); svg.append(b); }); });
        svg.onGood = () => bags.forEach((b, i) => ART.drop(b, { h: 26, delay: i * 70 }));
      }, [72, 450, 832], ['seoa', 'teacher', 'doyun'], 8);
      /* 이름이 장면마다 달라서 상자 이름은 공통으로 두고, 카드 안 이름의 위/아래로 고른다 */
      el.append(M.sortGame({
        items, rounds: 8, prompt: '위쪽과 아래쪽 기록 중 더 <b>고른</b>(표준편차가 작은) 쪽은? 모둠별로 3초 안에 손으로 가리켜요!',
        bins: [{ key: 'a', label: '위쪽 기록', sub: '파란 점이 더 고르다', color: CA }, { key: 'b', label: '아래쪽 기록', sub: '주황 점이 더 고르다', color: CB }],
      }));
      return off;
    },
  });

  /* =========================================================
     3. 우리 반 통학 시간 상자그림: 전학생 한 명이 오면?
     ========================================================= */
  M.reg('u7a3', {
    unit: U, sec: 1, order: 1, page: 216, kind: 'op', title: '우리 반 통학 시간 상자그림',
    scene: { icon: '🚌', tag: '등교 시간 조사', html: '학생회에서 ‘우리 반은 학교까지 얼마나 걸릴까?’를 조사했어요. 15명의 통학 시간을 점으로 찍었는데, 다음 주에 <b>먼 동네에서 전학생</b>이 온대요.', q: '반 전체의 통학 시간을 한눈에 요약하려면? 아주 먼 친구 한 명이 오면 무엇이 크게 흔들릴까?' },
    concept: `<ul><li>자료를 작은 값부터 나열해 4등분하는 위치의 값: <b>제1사분위수(Q1)</b>, <b>제2사분위수(Q2) = 중앙값</b>, <b>제3사분위수(Q3)</b></li><li>최솟값, Q1, Q2, Q3, 최댓값으로 그린 그림이 <b>상자그림</b>. 각 구간에 자료가 약 25 %씩 들어 있어요. 상자(Q1 ~ Q3)에 가운데 50 %가 있어요.</li><li>극단적인 값이 하나 들어오면 <b>평균은 크게 끌려가지만 중앙값과 상자는 거의 그대로</b>예요. 그래서 치우친 자료는 상자그림·중앙값으로 요약하면 좋아요.</li></ul>`,
    mount(el) {
      const BASE = [6, 8, 10, 10, 12, 14, 15, 17, 18, 20, 22, 24, 25, 30, 35];
      let data = BASE.slice(), extra = false;
      const MAXV = 80, X0 = 40, SC = 8.6, W = 760, DOTB = 135, BOXY = 237;
      const X = (v) => X0 + v * SC;
      const svg = M.svg(W, 337);
      const layer = s('g'), newG = s('g', { display: 'none', 'pointer-events': 'none' }), newbie = ART.PEOPLE.haneul({ h: 84, pose: 'wave', look: -.5 }); newG.append(newbie); svg.append(layer, newG);
      const read = h('div', { class: 'u7-stats' });
      const note = h('div', { class: 'u7-msg' });
      let dragI = -1;
      const all = () => (extra ? data.concat(75) : data);
      const pos = () => {
        const vals = all(); const order = vals.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
        const placed = []; const res = [];
        order.forEach(([v, i]) => { let lv = 0; while (placed.some(([pv, pl]) => pl === lv && Math.abs(pv - v) * SC < 17)) lv++; placed.push([v, lv]); res[i] = [X(v), DOTB - lv * 19]; });
        return res;
      };
      M.keyPoint(svg); svg.addEventListener('pointerdown', (e) => {
        const p = M.svgPt(svg, e); const ps = pos();
        let best = -1, bd = 20;
        ps.forEach(([x, y], i) => { if (i >= data.length) return; const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = i; } });
        if (best < 0) return;
        dragI = best; svg.setPointerCapture(e.pointerId); draw();
      });
      svg.addEventListener('pointermove', (e) => { if (dragI < 0) return; const p = M.svgPt(svg, e); const v = Math.max(1, Math.min(MAXV, Math.round((p.x - X0) / SC))); if (v !== data[dragI]) { data[dragI] = v; draw(); } });
      const stop = () => { if (dragI >= 0) { dragI = -1; draw(); } };
      svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
      let prev = null;
      function draw() {
        M.clear(layer);
        const vals = all(), q = quart(vals), m = mean(vals);
        layer.append(s('text', { x: W / 2, y: 22, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#1d3a5c', text: '통학 시간 (분) · 점 하나 = 학생 한 명' }));
        for (let v = 0; v <= MAXV; v += 5) layer.append(s('line', { x1: X(v), y1: 38, x2: X(v), y2: 322, class: v % 10 ? 'gl' : 'gl gl5' }));
        layer.append(s('polygon', { points: `${X(0)},${DOTB + 11} ${X(MAXV)},${DOTB + 11} ${X(MAXV) + 8},${DOTB + 6} ${X(0) + 8},${DOTB + 6}`, fill: '#cce5f6', opacity: '1' }),
          s('ellipse', { cx: X(MAXV / 2) + 6, cy: DOTB + 21, rx: X(MAXV / 2) - X(0) + 24, ry: 6, fill: 'url(#ja-gsh)', opacity: .6 }), s('rect', { x: X(0), y: DOTB + 11, width: X(MAXV) - X(0), height: 8, fill: ART.mat.wood('#d3a066') }),
          s('polygon', { points: `${X(MAXV)},${DOTB + 11} ${X(MAXV) + 8},${DOTB + 6} ${X(MAXV) + 8},${DOTB + 12} ${X(MAXV)},${DOTB + 17}`, fill: '#8f7a55', opacity: '1' }));
        for (let v = 0; v <= MAXV; v += 5) { layer.append(s('line', { x1: X(v), y1: DOTB + 10, x2: X(v), y2: DOTB + (v % 10 ? 17 : 21), stroke: '#1d3a5c', 'stroke-width': v % 10 ? 2 : 3.4 })); if (v % 10 === 0) layer.append(s('text', { x: X(v), y: DOTB + 39, class: 'tick', 'text-anchor': 'middle', text: v })); }
        pos().forEach(([x, y], i) => {
          const isNew = i >= data.length;
          if (y === DOTB) layer.append(s('ellipse', { cx: x + 1.5, cy: DOTB + 8, rx: 8, ry: 2.4, fill: '#0d1e35', opacity: .25 }));
          layer.append(s('circle', { cx: x, cy: y, r: 9.2, fill: M.d3.ball(isNew ? '#e4631b' : i === dragI ? '#d99a1c' : '#0b63c4'), stroke: '#fff', 'stroke-width': 2.4, 'data-d3': 1, style: isNew ? '' : 'cursor:grab' }));
          if (isNew) { layer.append(s('text', { x: x - 30, y: y - 34, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 800, fill: '#b3401f', stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', text: '전학생' })); newG.setAttribute('transform', `translate(${x},${y - 11})`); }
        });
        newG.setAttribute('display', extra ? '' : 'none');
        const by = BOXY;
        const dk = '#112135', pk = '#a8742c';
        const x1 = X(q.q1), x3 = Math.max(X(q.q1) + 1, X(q.q3)), DP = 14, DY = DP * .6;
        /* 바닥 그림자와 수염 그림자 */
        layer.append(M.d3.shadow((x1 + x3) / 2 + 8, by + 30, (x3 - x1) / 2 + 12, 5, .26));
        const shw = { stroke: '#0d1e35', 'stroke-width': 3, opacity: .16, 'stroke-linecap': 'round' };
        layer.append(s('line', { x1: X(q.min) + 4, y1: by + 6, x2: x1 + 4, y2: by + 6, ...shw }), s('line', { x1: x3 + 4, y1: by + 6, x2: X(q.max) + 4, y2: by + 6, ...shw }),
          s('line', { x1: X(q.min) + 4, y1: by - 8, x2: X(q.min) + 4, y2: by + 20, ...shw }), s('line', { x1: X(q.max) + 4, y1: by - 8, x2: X(q.max) + 4, y2: by + 20, ...shw }));
        layer.append(s('line', { x1: X(q.min), y1: by, x2: X(q.q1), y2: by, stroke: dk, 'stroke-width': 4.5 }), s('line', { x1: X(q.q3), y1: by, x2: X(q.max), y2: by, stroke: dk, 'stroke-width': 4.5 }));
        layer.append(s('line', { x1: X(q.min), y1: by - 14, x2: X(q.min), y2: by + 14, stroke: dk, 'stroke-width': 5, 'stroke-linecap': 'round' }), s('line', { x1: X(q.max), y1: by - 14, x2: X(q.max), y2: by + 14, stroke: dk, 'stroke-width': 5, 'stroke-linecap': 'round' }));
        /* 윗면과 옆면이 보이는 입체 상자 */
        layer.append(s('path', { d: `M${x1},${by - 24} l${DP},${-DY} H${x3 + DP} l${-DP},${DY} Z`, fill: '#ffe7b0', stroke: pk, 'stroke-width': 2, 'stroke-linejoin': 'round', opacity: '1' }),
          s('path', { d: `M${x3},${by - 24} l${DP},${-DY} v48 l${-DP},${DY} Z`, fill: '#d99a3a', stroke: pk, 'stroke-width': 2, 'stroke-linejoin': 'round', opacity: '1' }),
          s('rect', { x: x1, y: by - 24, width: x3 - x1, height: 48, fill: M.d3.face('#ffcf6b'), stroke: pk, 'stroke-width': 3, opacity: '1' }));
        layer.append(s('line', { x1: X(q.q2), y1: by - 24, x2: X(q.q2) + DP, y2: by - 24 - DY, stroke: pk, 'stroke-width': 3 }));
        layer.append(s('line', { x1: X(q.q2), y1: by - 24, x2: X(q.q2), y2: by + 24, stroke: '#c2410c', 'stroke-width': 7 }));
        [['최솟값', q.min], ['Q1', q.q1], ['중앙값', q.q2], ['Q3', q.q3], ['최댓값', q.max]].forEach(([t, v], i) => layer.append(s('text', { x: X(v), y: i % 2 ? by - 42 : by + 44, 'text-anchor': i === 0 && x1 - X(q.min) < 60 ? 'end' : 'middle', 'font-size': 17, 'font-weight': 800, stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', fill: i === 0 || i === 4 ? dk : i === 2 ? '#b03a0a' : '#7a4c0c', text: `${t} ${M.num(v)}` })));
        /* 평균 표시 */
        layer.append(s('path', { d: `M${X(m)},${by + 56} l-9,16 h18 z`, fill: '#d0532f' }));
        layer.append(s('text', { x: X(m), y: by + 91, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#b3401f', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', text: `평균 ${M.num(m, 1)}` }));
        const cur = { m, md: q.q2, box: q.q3 - q.q1 };
        M.clear(read).append(
          h('div', { class: 'u7-stat', style: { '--c': '#d0532f' } }, h('div', null, '평균'), h('b', { class: 'n' }, M.num(m, 1) + '분'), prev && extra ? h('div', { class: 'muted' }, `전학생 오기 전 ${M.num(prev.m, 1)}분 → +${M.num(m - prev.m, 1)}분`) : null),
          h('div', { class: 'u7-stat', style: { '--c': pk } }, h('div', null, '중앙값 · 상자 길이(Q3 − Q1)'), h('b', { class: 'n' }, M.num(q.q2) + '분 · ' + M.num(q.q3 - q.q1) + '분'), prev && extra ? h('div', { class: 'muted' }, `전학생 오기 전 ${M.num(prev.md)}분 · ${M.num(prev.box)}분`) : null));
        if (!extra) prev = cur;
        note.innerHTML = extra
          ? `전학생 한 명(75분)이 왔을 뿐인데 평균은 ${M.num(cur.m - prev.m, 1)}분이나 올라갔어요. 중앙값은 ${M.num(cur.md - prev.md, 1)}분 차이!<small>반 친구들의 ‘보통’ 통학 시간을 말할 때는 무엇이 더 믿을 만할까요?</small>`
          : `파란 점을 끌어 친구들의 통학 시간을 바꿔 보세요. 상자 안에는 항상 가운데 절반이 들어 있어요.<small>준비가 되면 ‘전학생 오기’를 눌러 보세요.</small>`;
      }
      const exBtn = M.btn('전학생 오기 (통학 75분)', () => { extra = !extra; exBtn.innerHTML = extra ? '전학생 빼기' : '전학생 오기 (통학 75분)'; exBtn.classList.toggle('on', extra); draw(); if (extra) { ART.drop(newbie, { h: 60 }); ART.burst(svg, X(75), DOTB, { kind: 'dust', n: 8, spread: 40 }); } }, 'primary');
      el.append(h('div', { class: 'ctrls' }, exBtn, M.btn('조사 결과 처음대로', () => { data = BASE.slice(); extra = false; exBtn.innerHTML = '전학생 오기 (통학 75분)'; exBtn.classList.remove('on'); draw(); }, 'ghost sm')),
        note, h('div', { class: 'svgbox', style: { margin: '12px 0' } }, svg), read);
      draw();
    },
  });

  /* =========================================================
     4. 매점 기록을 찍어 산점도 만들기
     ========================================================= */
  const SETS = {
    ice: { name: '기온과 아이스크림', icon: '🍦', xl: '낮 최고 기온 (°C)', yl: '아이스크림 판매량 (개)', x: [16, 36], y: [0, 220], xs: 4, ys: 40,
      d: [[18, 46], [21, 70], [23, 64], [25, 96], [26, 110], [28, 104], [29, 140], [31, 150], [33, 176], [34, 198]],
      after: '기온이 높은 날일수록 많이 팔렸어요. 그런데 ‘아이스크림을 많이 팔아서 더워진’ 건 아니죠? 상관관계가 있다고 해서 한쪽이 다른 쪽의 원인이라는 뜻은 아니에요.' },
    phone: { name: '스마트폰과 수면', icon: '📱', xl: '하루 스마트폰 사용 (시간)', yl: '수면 시간 (시간)', x: [0, 8], y: [4, 10], xs: 1, ys: 1,
      d: [[1, 8.8], [1.5, 8.2], [2, 8.5], [3, 7.6], [3.5, 7.8], [4, 7], [5, 6.8], [5.5, 6.1], [6, 6.4], [7, 5.4]],
      after: '사용 시간이 길수록 잠이 줄어드는 경향! 이렇게 한쪽이 커질 때 다른 쪽이 작아지면 음의 상관관계예요.' },
    num: { name: '출석 번호와 달리기', icon: '🏃', xl: '출석 번호', yl: '50 m 달리기 기록 (초)', x: [0, 30], y: [6, 11], xs: 5, ys: 1,
      d: [[2, 8.9], [5, 7.4], [7, 9.6], [10, 8.1], [13, 7.2], [15, 9.9], [18, 8.6], [21, 7.6], [24, 9.2], [28, 8.0]],
      after: '점들이 어느 방향으로도 모이지 않아요. 출석 번호와 달리기 기록은 상관관계가 없어요.' },
  };
  M.reg('u7a4', {
    unit: U, sec: 2, order: 1, page: 223, kind: 'op', title: '매점 장부로 산점도 그리기',
    scene: { icon: '🍦', tag: '학교 매점 장부', html: '매점 이모님이 열흘 동안 <b>그날의 기온</b>과 <b>아이스크림 판매량</b>을 적어 두셨어요. 다음 여름에 아이스크림을 얼마나 주문해야 할지 고민 중이세요.', q: '두 가지 기록을 좌표평면에 점으로 찍으면, 둘 사이의 관계가 보일까?' },
    concept: `<ul><li>두 변량 x, y의 순서쌍 (x, y)를 좌표평면 위에 점으로 나타낸 그림이 <b>산점도</b>예요.</li><li>x가 커질 때 y도 커지는 경향 → <b>양의 상관관계</b> (기온과 아이스크림 판매량)</li><li>x가 커질 때 y가 작아지는 경향 → <b>음의 상관관계</b> (스마트폰 사용 시간과 수면 시간)</li><li>뚜렷한 경향이 없으면 → <b>상관관계가 없다</b> (출석 번호와 달리기 기록)</li><li>점들이 한 직선 가까이 모일수록 상관관계가 <b>강하다</b>고 해요. 상관관계가 있다고 원인과 결과인 것은 아니에요.</li></ul>`,
    mount(el) {
      let key = 'ice', idx = 0, placed = [];
      const PW = 600, PH = 440, L = 70, T = 20, Rr = 20, B = 56;
      const svg = M.svg(PW, PH);
      const g = s('g'); svg.append(g);
      const tbl = h('div', { style: { overflowX: 'auto' } });
      const side = h('div', { class: 'col', style: { gap: '10px' } });
      const ds = () => SETS[key];
      const X = (v) => L + (v - ds().x[0]) / (ds().x[1] - ds().x[0]) * (PW - L - Rr);
      const Y = (v) => PH - B - (v - ds().y[0]) / (ds().y[1] - ds().y[0]) * (PH - B - T);
      const ix = (px) => ds().x[0] + (px - L) / (PW - L - Rr) * (ds().x[1] - ds().x[0]);
      const iy = (py) => ds().y[0] + (PH - B - py) / (PH - B - T) * (ds().y[1] - ds().y[0]);
      let hint = null;
      M.keyPoint(svg); svg.addEventListener('pointerdown', (e) => {
        const D = ds(); if (idx >= D.d.length) return;
        const p = M.svgPt(svg, e), vx = ix(p.x), vy = iy(p.y);
        const [tx, ty] = D.d[idx];
        const okX = Math.abs(vx - tx) <= (D.x[1] - D.x[0]) * 0.05, okY = Math.abs(vy - ty) <= (D.y[1] - D.y[0]) * 0.06;
        if (okX && okY) { placed.push(idx); idx++; hint = null; ART.burst(svg, X(tx), Y(ty), { kind: 'spark', n: 7, spread: 30 }); if (idx === D.d.length) finish(); }
        else { hint = { tx, ty, px: vx, py: vy }; M.shake(svg); }
        draw();
      });
      /* 완성: 점이 차례로 반짝인다 */
      const finish = () => { M.cheer('산점도 완성!'); const D = ds(); D.d.slice().sort((a, b) => a[0] - b[0]).forEach(([a, b], i) => setTimeout(() => { if (svg.isConnected && ds() === D) ART.burst(svg, X(a), Y(b), { kind: 'star', n: 5, spread: 34 }); }, 80 * i)); };
      function draw() {
        const D = ds();
        M.clear(g);
        defs7();
        g.append(...well(L, T, PW - Rr - L, PH - B - T));
        g.append(s('rect', { x: L, y: T, width: PW - Rr - L, height: PH - B - T, class: 'gpaper' }));
        for (let v = D.x[0] + D.xs / 2; v < D.x[1]; v += D.xs) g.append(s('line', { x1: X(v), y1: T, x2: X(v), y2: PH - B, class: 'gl' }));
        for (let v = D.y[0] + D.ys / 2; v < D.y[1]; v += D.ys) g.append(s('line', { x1: L, y1: Y(v), x2: PW - Rr, y2: Y(v), class: 'gl' }));
        for (let v = D.x[0]; v <= D.x[1] + 1e-9; v += D.xs) { g.append(s('line', { x1: X(v), y1: T, x2: X(v), y2: PH - B, class: 'gl gl5' })); g.append(s('text', { x: X(v), y: PH - B + 22, class: 'tick', 'text-anchor': 'middle', text: M.num(v) })); }
        for (let v = D.y[0]; v <= D.y[1] + 1e-9; v += D.ys) { g.append(s('line', { x1: L, y1: Y(v), x2: PW - Rr, y2: Y(v), class: 'gl gl5' })); g.append(s('text', { x: L - 9, y: Y(v) + 6, class: 'tick', 'text-anchor': 'end', text: M.num(v) })); }
        g.append(M.axis(L, PH - B, PW - Rr + 18, PH - B), M.axis(L, PH - B, L, T - 18));
        g.append(s('text', { x: (L + PW - Rr) / 2, y: PH - 9, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#1d3a5c', text: D.xl }));
        g.append(s('text', { x: 18, y: (T + PH - B) / 2, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#1d3a5c', transform: `rotate(-90 18 ${(T + PH - B) / 2})`, text: D.yl }));
        if (hint) {
          g.append(s('line', { x1: X(hint.tx), y1: T, x2: X(hint.tx), y2: PH - B, stroke: '#d0532f', 'stroke-width': 3, 'stroke-dasharray': '9 6' }));
          g.append(s('line', { x1: L, y1: Y(hint.ty), x2: PW - Rr, y2: Y(hint.ty), stroke: '#d0532f', 'stroke-width': 3, 'stroke-dasharray': '9 6' }));
          g.append(s('circle', { cx: X(hint.px), cy: Y(hint.py), r: 10, fill: 'none', stroke: '#d0532f', 'stroke-width': 4 }));
        }
        const done = idx >= D.d.length;
        if (done) { /* 경향 직선 */
          const xs = D.d.map((p) => p[0]), ys = D.d.map((p) => p[1]), mx = mean(xs), my = mean(ys);
          const b = xs.reduce((t, x, i) => t + (x - mx) * (ys[i] - my), 0) / xs.reduce((t, x) => t + (x - mx) ** 2, 0);
          const rv = corr(D.d);
          if (Math.abs(rv) >= 0.3) { const x1 = D.x[0] + (D.x[1] - D.x[0]) * 0.05, x2 = D.x[1] - (D.x[1] - D.x[0]) * 0.05; g.append(M.gline('line', { x1: X(x1), y1: Y(my + b * (x1 - mx)), x2: X(x2), y2: Y(my + b * (x2 - mx)), stroke: '#e4631b', 'stroke-width': 5, 'stroke-dasharray': '15 11' })); }
        }
        placed.forEach((i) => { const [x, y] = D.d[i]; g.append(M.gdot(X(x), Y(y), 11, '#0b63c4')); });
        /* 장부 표 */
        M.clear(tbl).append(h('table', { class: 'tbl u7-rec' },
          h('tr', null, h('th', null, '날'), ...D.d.map((_, i) => h('td', { class: i === idx ? 'cur' : placed.includes(i) ? 'ok' : '' }, (i + 1) + (placed.includes(i) ? ' ✓' : '')))),
          h('tr', null, h('th', null, D.xl.split(' (')[0]), ...D.d.map((p, i) => h('td', { class: i === idx ? 'cur' : '' }, M.num(p[0])))),
          h('tr', null, h('th', null, D.yl.split(' (')[0]), ...D.d.map((p, i) => h('td', { class: i === idx ? 'cur' : '' }, M.num(p[1]))))));
        M.clear(side);
        if (!done) {
          const [tx, ty] = D.d[idx];
          side.append(h('div', { class: 'u7-msg', html: `${idx + 1}번째 기록 (${M.num(tx)}, ${M.num(ty)}) 을 찍을 자리를 눌러요.<small>가로축은 ${D.xl.split(' (')[0]}, 세로축은 ${D.yl.split(' (')[0]}이에요.</small>` }));
          if (hint) side.append(h('div', { class: 'muted', html: '조금 빗나갔어요. 주황 점선이 만나는 곳을 눌러 보세요.' }));
          if (placed.length >= 4) side.append(h('div', { class: 'big' }, '벌써 어떤 모양이 보이나요?'));
        } else {
          const [lab, col] = corrLabel(corr(D.d));
          side.append(h('div', { class: 'huge', style: { color: col } }, lab), h('div', { class: 'u7-msg', html: D.after }));
        }
      }
      const pick = (k) => { key = k; idx = 0; placed = []; hint = null; draw(); };
      el.append(
        h('div', { class: 'ctrls' }, h('b', null, '장부 고르기'), M.seg(Object.entries(SETS).map(([k, v]) => ({ label: v.name, value: k })), key, pick),
          M.btn('나머지 한 번에 찍기', () => { const D = ds(); while (idx < D.d.length) { placed.push(idx); idx++; } hint = null; draw(); finish(); }, 'ghost sm'),
          M.btn('다시 찍기', () => pick(key), 'ghost sm')),
        tbl,
        h('div', { class: 'row', style: { marginTop: '12px' } }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '640px' } }, svg), side));
      draw();
    },
  });

  /* =========================================================
     5. 생활 속 상관관계 판정단
     ========================================================= */
  const miniPlot = (kind, xl, yl) => {
    const P = []; const noise = M.pick([8, 11, 14]);
    for (let i = 0; i < 18; i++) { const x = 8 + Math.random() * 84; let y = kind === 'pos' ? x : kind === 'neg' ? 100 - x : 10 + Math.random() * 80; if (kind !== 'none') y += gauss() * noise; P.push([x, Math.max(4, Math.min(96, y))]); }
    let o = `<svg viewBox="0 0 320 230" width="320" xmlns="http://www.w3.org/2000/svg" font-family="Pretendard, sans-serif"><rect width="320" height="230" fill="#fff" opacity="1"/><rect x="40" y="10" width="270" height="185" fill="#eff8ff" opacity="1"/><rect x="40" y="10" width="270" height="14" fill="url(#u7-wellT)" opacity="1"/><rect x="40" y="10" width="10" height="185" fill="url(#u7-wellL)" opacity="1"/>`;
    o += '<line x1="40" y1="195" x2="310" y2="195" stroke="#6c859a" stroke-width="2"/><line x1="40" y1="195" x2="40" y2="10" stroke="#6c859a" stroke-width="2"/>';
    P.forEach(([x, y]) => { o += `<ellipse cx="${46 + x * 2.6}" cy="${193.5 - y * 1.75}" rx="5.5" ry="4.5" fill="#0d1e35" opacity=".22"/><circle cx="${44 + x * 2.6}" cy="${191 - y * 1.75}" r="6.4" fill="${M.d3.ball(CA)}" data-d3="1"/>`; });
    o += `<text x="175" y="220" font-size="14" text-anchor="middle" fill="#3a4e6a" font-weight="700">${xl}</text><text x="22" y="102" font-size="14" text-anchor="middle" fill="#3a4e6a" font-weight="700" transform="rotate(-90 22 102)">${yl}</text></svg>`;
    return o;
  };
  M.reg('u7a5', {
    unit: U, sec: 2, order: 2, page: 224, kind: 'game', title: '생활 속 상관관계 판정단',
    scene: { icon: '🔍', tag: '뉴스 속 데이터', html: '“운동을 많이 하는 사람일수록 …”, “산에 오를수록 …”. 뉴스와 생활 속에는 두 가지가 <b>함께 움직이는</b> 이야기가 넘쳐요.', q: '두 양이 함께 커질까, 반대로 움직일까, 아니면 상관없을까?' },
    concept: `<ul><li>한쪽이 커질 때 다른 쪽도 커지는 경향 → <b>양의 상관관계</b></li><li>한쪽이 커질 때 다른 쪽은 작아지는 경향 → <b>음의 상관관계</b></li><li>뚜렷한 경향이 없으면 → <b>상관관계가 없다</b></li><li>산점도가 없을 때는 ‘x가 늘어나면 y는 보통 어떻게 될까?’를 떠올려 판단해요. 경향일 뿐, 모든 경우가 그런 것은 아니에요.</li></ul>`,
    mount(el) {
      defs7();
      /* 뉴스 스튜디오: 화면의 그래프를 보고 판정한다 */
      const off = gameScene(el, (svg, W, H) => {
        svg.append(ART.scene('room', { w: W, h: H, ground: 132, window: false, wall: '#cfe3f3', floor: '#9fb6c9' }));
        [[300, 'M-52,24 L52,-24', '#2ecf8f'], [600, 'M-52,-24 L52,24', '#ff7a66']].forEach(([x, d, c]) => { svg.append(ART.shadow(x, 146, 60), s('rect', { x: x - 5, y: 112, width: 10, height: 34, fill: M.d3.cyl('#7d8fa1') }), M.d3.box(x - 82, 42, 164, 76, 10, '#2b3f57'), s('rect', { x: x - 75, y: 49, width: 150, height: 62, rx: 3, fill: M.d3.face('#12304d') })); const g = s('g', { transform: `translate(${x},80)` }); g.append(s('path', { d, stroke: c, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .85 })); for (let i = 0; i < 9; i++) g.append(s('circle', { cx: -56 + i * 14, cy: (x < 400 ? -1 : 1) * (-26 + i * 6.5) + [5, -6, 3, -4, 7, -3, 4, -7, 2][i], r: 4, fill: M.d3.ball('#8fd0f5'), 'data-d3': 1 })); svg.append(g); });
        const mc = ART.PEOPLE.teacher({ h: 112, pose: 'hold' }), mG = s('g', { transform: 'translate(450,150)' }); mG.append(mc); svg.onGood = () => mc.pose('cheer').face('happy');
        svg.append(ART.shadow(450, 160, 90), mG, M.d3.box(380, 118, 132, 38, 14, '#3aa8ff'));
      }, [92, 176, 808], ['haneul', 'jiu', 'minjun'], 10);
      const card = (t, sub, bin, why, plot) => ({ html: `<div class="u7-card">${t}${sub ? `<small>${sub}</small>` : ''}${plot || ''}</div>`, bin, why });
      const items = [
        card('산의 높이와 기온', '등산 앱 기록 18곳', 'neg', '높이 올라갈수록 기온이 내려가요.', miniPlot('neg', '높이', '기온')),
        card('운동 시간과 소모 열량', '헬스장 회원 기록', 'pos', '오래 운동할수록 열량을 많이 써요.', miniPlot('pos', '운동 시간', '소모 열량')),
        card('신발 크기와 국어 점수', '우리 학년 조사', 'none', '발 크기와 국어 실력은 관련이 없어요.', miniPlot('none', '신발 크기', '국어 점수')),
        card('택시 이동 거리와 요금', '하루 운행 기록', 'pos', '멀리 갈수록 요금이 올라가요.', miniPlot('pos', '이동 거리', '요금')),
        card('중고차의 주행 거리와 가격', '중고차 사이트', 'neg', '많이 달린 차일수록 값이 내려가는 경향이 있어요.', miniPlot('neg', '주행 거리', '가격')),
        card('생일(월)과 키', '우리 반 30명', 'none', '태어난 달과 키는 관련이 없어요.', miniPlot('none', '생일(월)', '키')),
        card('겨울철 기온과 난방비', '아파트 관리비', 'neg', '추울수록(기온이 낮을수록) 난방비가 많이 나와요.'),
        card('공부 시간과 시험 점수', '대체로 어떨까?', 'pos', '대체로 공부 시간이 길수록 점수가 높은 경향이 있어요.'),
        card('자동차 속력과 목적지까지 걸리는 시간', '같은 거리를 갈 때', 'neg', '빠를수록 걸리는 시간이 줄어요.'),
        card('키와 좋아하는 숫자', '반 친구 설문', 'none', '아무 관련이 없어요.'),
        card('물건 가격과 판매량', '같은 과자, 가격만 다를 때', 'neg', '비쌀수록 덜 팔리는 경향이 있어요.'),
        card('여름철 강수량과 우산 판매량', '편의점 판매 기록', 'pos', '비가 많이 올수록 우산이 많이 팔려요.'),
      ];
      el.append(M.sortGame({
        items, rounds: 10, prompt: '모둠별로 손가락 <b>1</b>(양), <b>2</b>(음), <b>3</b>(없음)으로 먼저 판정해 보세요!',
        bins: [{ key: 'pos', label: '양의 상관', sub: '함께 커져요 ↗', color: '#0b7a50' }, { key: 'neg', label: '음의 상관', sub: '반대로 움직여요 ↘', color: '#b8321f' }, { key: 'none', label: '상관없음', sub: '뚜렷한 경향 없음', color: '#587186' }],
      }));
      return off;
    },
  });

  /* =========================================================
     6. 보스 퀴즈 (장면 속 문제)
     ========================================================= */
  const boxFig = `<svg viewBox="0 0 420 150" xmlns="http://www.w3.org/2000/svg" font-family="Pretendard, sans-serif"><line x1="20" y1="120" x2="400" y2="120" stroke="#6c859a" stroke-width="2"/>${[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => `<line x1="${30 + v * 4}" y1="115" x2="${30 + v * 4}" y2="125" stroke="#6c859a"/><text x="${30 + v * 4}" y="142" font-size="13" text-anchor="middle" fill="#587186">${v}</text>`).join('')}<line x1="${30 + 10 * 4}" y1="60" x2="${30 + 30 * 4}" y2="60" stroke="#112135" stroke-width="3"/><line x1="${30 + 60 * 4}" y1="60" x2="${30 + 85 * 4}" y2="60" stroke="#112135" stroke-width="3"/><ellipse cx="${30 + 45 * 4 + 8}" cy="92" rx="72" ry="5" fill="#0d1e35" opacity=".16"/><path d="M${30 + 30 * 4},35 l12,-7 h${30 * 4} l-12,7 Z" fill="#d8efff" stroke="#a8742c" stroke-width="2" stroke-linejoin="round" opacity="1"/><path d="M${30 + 60 * 4},35 l12,-7 v50 l-12,7 Z" fill="#d6b57a" stroke="#a8742c" stroke-width="2" stroke-linejoin="round" opacity="1"/><rect x="${30 + 30 * 4}" y="35" width="${30 * 4}" height="50" fill="#f3dfb4" stroke="#a8742c" stroke-width="3" opacity="1"/><line x1="${30 + 45 * 4}" y1="35" x2="${30 + 45 * 4 + 12}" y2="28" stroke="#a8742c" stroke-width="3"/><line x1="${30 + 45 * 4}" y1="35" x2="${30 + 45 * 4}" y2="85" stroke="#a8742c" stroke-width="4"/><line x1="${30 + 10 * 4}" y1="48" x2="${30 + 10 * 4}" y2="72" stroke="#112135" stroke-width="3"/><line x1="${30 + 85 * 4}" y1="48" x2="${30 + 85 * 4}" y2="72" stroke="#112135" stroke-width="3"/><text x="210" y="20" text-anchor="middle" font-size="14" fill="#587186">우리 반 하루 독서 시간 (분)</text></svg>`;
  M.reg('u7a6', {
    unit: U, sec: 3, page: 227, kind: 'quiz', title: 'Ⅶ단원 보스 퀴즈',
    scene: { icon: '🏆', tag: '통계 탐정단', html: '양궁장, 매점, 도서관, 뉴스까지. 오늘 배운 눈으로 생활 속 기록을 읽어 봐요.', q: '숫자 몇 개로 사람들의 기록을 공정하게 비교할 수 있을까?' },
    mount(el) {
      el.append(M.quiz([
        { q: '사격 선수의 5발 점수의 편차가 −3, 1, x, 4, −2 점일 때, x의 값은?', choices: ['−1', '0', '1', '2'], a: 1, ex: '편차의 합은 항상 0: −3 + 1 + x + 4 − 2 = 0 → x = 0' },
        { q: '빵집에서 식빵 5개의 무게를 쟀더니 평균보다 −4, −2, 0, 2, 4 g 차이가 났어요. 무게의 분산은?', choices: ['4', '6', '8', '40'], a: 2, ex: '(16 + 4 + 0 + 4 + 16) ÷ 5 = 8' },
        { q: '위 식빵 무게의 표준편차는?', choices: ['2 g', `2${r(2)} g`, '4 g', '8 g'], a: 1, ex: `${r(8)} = 2${r(2)} (g). 표준편차의 단위는 원래 자료와 같아요.` },
        { q: '두 반의 수학 평균은 같고 표준편차는 1반 3점, 2반 5점이에요. 옳은 것은?', choices: ['1반 점수가 더 고르다', '2반 점수가 더 고르다', '1반 최고점이 더 높다', '알 수 없다'], a: 0, wide: true, ex: '표준편차가 작을수록 평균 주위에 모여 있어요(고르다). 최고점은 알 수 없어요.' },
        { q: '도서관 조사 결과를 상자그림으로 나타냈어요. 제3사분위수(Q3)는?', fig: boxFig, choices: ['30분', '45분', '60분', '85분'], a: 2, ex: '상자의 오른쪽 끝이 Q3이에요.' },
        { q: '같은 상자그림에서 하루 독서 시간이 30분 이상 60분 이하인 학생은 전체의 약 몇 %?', fig: boxFig, choices: ['25 %', '50 %', '75 %', '100 %'], a: 1, ex: 'Q1부터 Q3까지, 상자 안에 가운데 약 50 %가 있어요.' },
        { q: '연봉이 3천만 원 안팎인 직원 9명과 연봉 50억 원인 사장님 1명이 있는 회사예요. 이 회사 사람들의 ‘보통’ 연봉을 말할 때 더 알맞은 대푯값은?', choices: ['평균', '중앙값', '최댓값', '분산'], a: 1, wide: true, ex: '극단적인 값 하나가 평균은 크게 끌어올리지만 중앙값은 거의 그대로예요.' },
        { q: '다음 중 음의 상관관계가 있는 것은?', choices: ['키와 신발 크기', '여름철 기온과 아이스크림 판매량', '중고차 주행 거리와 가격', '몸무게와 수학 점수'], a: 2, wide: true, ex: '많이 달린 차일수록 값이 내려가는 경향이 있어요.' },
        { q: '“아이스크림 판매량이 많은 날 물놀이 사고도 많다.” 이 기록에서 옳게 말한 것은?', choices: ['아이스크림이 사고의 원인이다', '두 양에 양의 상관관계가 있을 뿐, 원인이라고 단정할 수 없다', '음의 상관관계다', '상관관계가 없다'], a: 1, wide: true, ex: '둘 다 ‘더운 날씨’ 때문에 함께 늘었을 수 있어요. 상관관계 ≠ 인과관계.' },
      ]));
    },
  });
})();
