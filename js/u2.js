/* Ⅱ. 다항식의 곱셈과 인수분해 — 생활 속 장면에서 발견하기 */
(function () {
  const { h, s } = M;
  const U = 'u2';
  const C = { sq: '#2f8f55', a: '#d97a1f', b: '#3b6fd8', ab: '#a8437f', red: '#d9473f', ink: '#112135', sub: '#587186', x2: '#3d6bb3', x1: '#2a9a6a', one: '#d9832b' };
  const lin = (k) => (k === 0 ? 'x' : k > 0 ? `x + ${k}` : `x − ${-k}`);
  const paren = (k) => (k === 0 ? 'x' : `(${lin(k)})`);
  /* x² + bx + c 표기 */
  const quad = (b, c) => M.poly([[1, 'x²'], [b, 'x'], [c, '']]);
  const T = (x, y, t, o = {}) => s('text', Object.assign({ x, y, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: C.ink, text: t }, o));
  /* ── 입체 도우미 ──
     face(col, op): 예전 반투명 색을 불투명한 파스텔 면 색으로
     slab(...)    : 오른쪽·아래로 두께가 보이는 받침(흙·돌 바닥). 그 위에 조각을 납작하게 올린다
     tile(...)    : 윗면 그라디언트 + 왼쪽 위 밝은 테 + 오른쪽 아래 두께가 있는 블록
     sunk(...)    : 움푹 들어간 칸(빈자리·잘려 나간 곳)
     filter를 쓰지 않고 그라디언트와 면만으로 입체를 만들어, 가벼운 모드에서도 같은 모습이고 다시 그릴 때도 가볍다 */
  const MIX = (c, t, k) => M.mixColor(c, t, k);
  const face = (col, op = .2) => MIX(col, '#f8fbfd', Math.max(0, Math.min(1, 1 - op * 1.35)));
  const ONE = { opacity: 1 }; /* 전역 CSS 그림자 끄기 (직접 두께를 그림) */
  const slab = (par, x, y, w, hh, col, dp = 14) => {
    const gS = s('g');
    gS.append(
      s('rect', Object.assign({ x: x + dp * .4, y: y + hh + dp * .3, width: w + dp * .6, height: dp * 1.1, rx: dp * .5, fill: '#0d1e35', 'fill-opacity': .16 }, ONE)),
      s('path', Object.assign({ d: `M${x + w},${y} l${dp},${dp} v${hh} l${-dp},${-dp} Z`, fill: MIX(col, '#000000', .34) }, ONE)),
      s('path', Object.assign({ d: `M${x},${y + hh} h${w} l${dp},${dp} h${-w} Z`, fill: MIX(col, '#000000', .18) }, ONE)),
      s('rect', Object.assign({ x, y, width: w, height: hh, fill: M.d3.face(col) }, ONE)));
    par.append(gS); return gS;
  };
  const bevel = (par, x, y, w, hh, light = .75) => par.append(
    s('path', Object.assign({ d: `M${x + 2.5},${y + hh - 3} V${y + 2.5} H${x + w - 3}`, fill: 'none', stroke: '#ffffff', 'stroke-opacity': light, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, ONE)),
    s('path', Object.assign({ d: `M${x + w - 2.5},${y + 3} V${y + hh - 2.5} H${x + 3}`, fill: 'none', stroke: '#122a49', 'stroke-opacity': .22, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, ONE)));
  const tile = (par, x, y, w, hh, col, o = {}) => {
    if (w <= 0 || hh <= 0) return null;
    const dp = o.dp ?? 7, fc = o.solid ? col : face(col, o.op ?? .2);
    const gT = s('g', o.cls ? { class: o.cls } : null);
    if (dp > 0) gT.append(
      s('path', Object.assign({ d: `M${x + w},${y + 2} l${dp},${dp} V${y + hh + dp} l${-dp},${-dp} Z`, fill: MIX(fc, '#041225', o.solid ? .45 : .36) }, ONE)),
      s('path', Object.assign({ d: `M${x + 2},${y + hh} H${x + w} l${dp},${dp} H${x + 2 + dp} Z`, fill: MIX(fc, '#041225', o.solid ? .3 : .22) }, ONE)));
    gT.append(s('rect', Object.assign({ x, y, width: w, height: hh, rx: o.rx ?? 4, fill: M.d3.face(fc), stroke: o.stroke ?? col, 'stroke-width': o.sw ?? 3 }, o.attrs || {}, ONE)));
    bevel(gT, x, y, w, hh, o.solid ? .45 : .8);
    par.append(gT); return gT;
  };
  const sunk = (par, x, y, w, hh, col, o = {}) => {
    const gK = s('g');
    gK.append(s('rect', Object.assign({ x, y, width: w, height: hh, rx: o.rx ?? 4, fill: MIX(face(col, o.op ?? .22), '#6b4a24', .12), stroke: col, 'stroke-width': o.sw ?? 2.5 }, o.attrs || {}, ONE)),
      s('path', Object.assign({ d: `M${x + 2},${y + hh - 2} V${y + 2} H${x + w - 2}`, fill: 'none', stroke: '#122a49', 'stroke-opacity': .35, 'stroke-width': 5 }, ONE)),
      s('path', Object.assign({ d: `M${x + w - 2},${y + 4} V${y + hh - 2} H${x + 4}`, fill: 'none', stroke: '#ffffff', 'stroke-opacity': .7, 'stroke-width': 2 }, ONE)));
    par.append(gK); return gK;
  };
  const bg = (svg, W, H) => {
    const d = M.d3.ensure();
    if (!document.getElementById('u2-bg')) d.insertAdjacentHTML('beforeend', '<radialGradient id="u2-bg" cx=".45" cy=".35" r=".85"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".7" stop-color="#e5f3fd"/><stop offset="1" stop-color="#d2e8f7"/></radialGradient>');
    svg.insertBefore(s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#u2-bg)' }), svg.firstChild);
  };
  const grass = (par, x, y, w, hh) => { /* 텃밭 이랑: 볼록한 흙두둑 */
    const rows = 6, rh = hh / rows;
    for (let i = 0; i < rows; i++) {
      if (i === 2 || i === 3) continue; /* 가운데는 이름표 자리로 비움 */
      par.append(s('rect', Object.assign({ x: x + 12, y: y + i * rh + rh * .24, width: w - 24, height: rh * .52, rx: rh * .26, fill: M.d3.face('#a9d8b4'), stroke: '#6fae80', 'stroke-width': 1, 'stroke-opacity': .45 }, ONE)));
      for (let k = 0; k < 5; k++) par.append(s('circle', { cx: x + 30 + k * (w - 60) / 4, cy: y + i * rh + rh * .5, r: 4.5, fill: '#4f9a62' }));
    }
  };

  M.addCss('u2', `
    .u2-eq { font-size: 1.45rem; font-weight: 800; line-height: 1.5; }
    .u2-eq .p { color: ${C.a}; } .u2-eq .q { color: ${C.b}; } .u2-eq .r { color: ${C.ab}; } .u2-eq .g { color: ${C.sq}; }
    .u2-check { display: flex; gap: 10px; align-items: baseline; font-size: 1.15rem; font-weight: 700; padding: 8px 12px; border-radius: 12px; background: #fff; border: 1px solid #c6dff0; }
    .u2-check.ok { border-color: #12a36d; background: #e5f6ec; }
    .u2-check b { font-size: 1.3rem; }
    .u2-mission { display: flex; flex-wrap: wrap; gap: 8px; }
    .u2-mission button { border: 2px solid #c6dff0; background: #fff; border-radius: 999px; padding: 6px 14px; font-weight: 800; font-size: 1.05rem; cursor: pointer; color: ${C.ink}; }
    .u2-mission button.on { border-color: #a8742c; background: #eaf6fe; }
    .u2-mission button.done { border-color: #12a36d; background: #e5f6ec; }
    .u2-grid { border-collapse: separate; border-spacing: 6px; margin: 0 auto; }
    .u2-grid td, .u2-grid th { min-width: 108px; height: 76px; text-align: center; font-size: 1.55rem; font-weight: 800; border-radius: 12px; }
    .u2-grid th { color: ${C.sub}; font-size: 1.35rem; }
    .u2-grid td.x2 { background: ${C.x2}; color: #fff; }
    .u2-grid td.x1 { background: #dff2e8; color: #17724c; border: 2px solid ${C.x1}; }
    .u2-grid td.k { background: #dbf0fe; color: #9a5310; border: 2px solid ${C.one}; }
    .u2-paper { background: repeating-linear-gradient(45deg, #f3faff 0 14px, #e1f3ff 14px 28px); border: 2px dashed #c9a96a; border-radius: 16px; padding: 14px; }
    .u2-order { font-size: 2.2rem; font-weight: 800; text-align: center; padding: 10px 18px; border-radius: 16px; background: #fff; border: 1px solid #c6dff0; }
    .u2-order small { display: block; font-size: 1rem; color: ${C.sub}; font-weight: 700; }
    .u2-steps { display: flex; flex-direction: column; gap: 8px; }
    .u2-step { font-size: 1.45rem; font-weight: 800; padding: 8px 14px; border-radius: 12px; background: #fff; border: 1px solid #c6dff0; animation: fadein .35s; }
    .u2-step small { display: block; font-size: .95rem; color: ${C.sub}; font-weight: 600; }
    .u2-pick { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
    .u2-pick button { border: 2px solid #c6dff0; background: #fff; border-radius: 16px; padding: 10px 16px; font-size: 1.25rem; font-weight: 800; cursor: pointer; color: ${C.ink}; }
    .u2-pick button.right { border-color: #12a36d; background: #e5f6ec; }
    .u2-pick button.wrong { border-color: #d9473f; background: #fdebe7; opacity: .7; }
    .u2-bars { display: grid; gap: 8px; }
    .u2-bar { display: grid; grid-template-columns: 110px 1fr 70px; gap: 10px; align-items: center; font-weight: 700; }
    .u2-bar i { display: block; height: 26px; border-radius: 8px; transition: width .4s; }
    .u2-stepdots { display: flex; gap: 6px; }
    .u2-stepdots span { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; background: #dcedf9; color: ${C.sub}; }
    .u2-stepdots span.on { background: #112135; color: #f3d592; }
    .u2-ans { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; }
    .u2-ans input { font: inherit; font-size: 1.4rem; font-weight: 800; width: 150px; padding: 8px 12px; border-radius: 12px; border: 2px solid #afd1e8; text-align: center; background: #fff; color: ${C.ink}; }
    .u2-handle { fill: url(#jm-ball-w); stroke: #112135; stroke-width: 3; filter: url(#jm-sh); cursor: grab; }
    .u2-handle:hover { stroke: #a8742c; }
    body.lite .u2-handle { filter: none; }
    .u2-drop { animation: u2drop .42s cubic-bezier(.3, 1.5, .5, 1) both; }
    @keyframes u2drop { 0% { transform: translate(-6px, -38px); opacity: 0; } 60% { opacity: 1; } 100% { transform: none; } }
    .u2-lift { animation: u2lift .85s ease-in-out; transform-box: fill-box; transform-origin: center; }
    @keyframes u2lift { 0% { transform: none; } 45% { transform: translate(-8px, -18px) scale(1.04); } 100% { transform: none; } }
    .u2-grid td { box-shadow: inset 0 2px 0 rgba(255, 255, 255, .45), inset 0 -4px 0 rgba(0, 0, 0, .12), 0 4px 0 rgba(32, 67, 114, .25), 0 9px 14px rgba(32, 67, 114, .14); }
    .u2-grid td.x2 { background: linear-gradient(160deg, #5f8bd0, ${C.x2} 55%, #2d5594); box-shadow: inset 0 2px 0 rgba(255, 255, 255, .35), inset 0 -4px 0 rgba(0, 0, 0, .2), 0 4px 0 #1f3f73, 0 9px 14px rgba(30, 50, 90, .25); text-shadow: 0 2px 2px rgba(0, 0, 0, .25); }
    .u2-grid td.x1 { background: linear-gradient(160deg, #f1faf5, #d3ede0); }
    .u2-grid td.k { background: linear-gradient(160deg, #edf8ff, #fadcb8); }
    .u2-paper { position: relative; box-shadow: 0 3px 0 #e6cf9f, 0 6px 0 #d8bb83, 0 18px 30px rgba(29, 93, 145, .2); background:
      linear-gradient(118deg, rgba(255, 255, 255, 0) 47%, rgba(39, 110, 168, .16) 49.6%, rgba(255, 255, 255, .55) 50.4%, rgba(255, 255, 255, 0) 56%),
      linear-gradient(180deg, rgba(255, 255, 255, .35), rgba(29, 93, 145, .06)),
      repeating-linear-gradient(45deg, #f3faff 0 14px, #e1f3ff 14px 28px); }
    .u2-paper::after { content: ""; position: absolute; right: -2px; bottom: -2px; width: 46px; height: 46px; border-radius: 0 0 16px 0; background: linear-gradient(135deg, #eff8ff 0 48%, #e9d3a6 50%, #ebf6fe 70%, #d8bb83 100%); box-shadow: -4px -4px 8px rgba(29, 93, 145, .18); clip-path: polygon(100% 0, 0 100%, 100% 100%); }
    .u2-order { box-shadow: 0 4px 0 #b9d8ed, 0 8px 0 #9dc6e2, 0 18px 30px rgba(29, 93, 145, .18); background: linear-gradient(180deg, #ffffff, #eaf6ff); }
    .u2-check, .u2-step { box-shadow: 0 3px 0 #c7e0f1, 0 7px 14px rgba(29, 93, 145, .09); }
    .u2-check.ok { box-shadow: 0 3px 0 #9fd9bb, 0 7px 14px rgba(18, 163, 109, .14); }
    .u2-mission button, .u2-pick button { box-shadow: 0 3px 0 #b9d8ed, 0 7px 14px rgba(29, 93, 145, .12); transition: transform .12s, box-shadow .12s; }
    .u2-mission button:active, .u2-pick button:active { transform: translateY(3px); box-shadow: 0 0 0 #b9d8ed; }
    .u2-mission button.on { box-shadow: 0 3px 0 #d1a75d, 0 7px 14px rgba(44, 133, 204, .2); }
    .u2-mission button.done, .u2-pick button.right { box-shadow: 0 3px 0 #9fd9bb, 0 7px 14px rgba(18, 163, 109, .15); }
    .u2-pick button.wrong { box-shadow: none; transform: translateY(3px); }
    .u2-bar i { box-shadow: inset 0 2px 0 rgba(255, 255, 255, .45), inset 0 -3px 0 rgba(0, 0, 0, .18), 0 3px 0 rgba(23, 45, 75, .2); background-image: linear-gradient(180deg, rgba(255, 255, 255, .25), rgba(0, 0, 0, .08)) !important; }
    .u2-stepdots span { box-shadow: inset 0 -2px 0 rgba(0, 0, 0, .1), 0 2px 0 #b9d8ed; }
    .u2-stepdots span.on { box-shadow: 0 3px 0 #000, inset 0 1px 0 rgba(255, 255, 255, .2); }
    .u2-ans input { box-shadow: inset 0 3px 6px rgba(29, 93, 145, .16); }
    @media (max-width: 640px) { .u2-grid td, .u2-grid th { min-width: 62px; height: 56px; font-size: 1.2rem; } .u2-grid { border-spacing: 4px; } .u2-order { font-size: 1.7rem; } .u2-eq { font-size: 1.2rem; } .stage .col { min-width: 0; } }
    .u2-geo { transition: x .8s ease, y .8s ease, width .8s ease, height .8s ease, opacity .5s; }
  `);

  /* ───────── 1. 텃밭 넓히기 ───────── */
  M.reg('u2a1', {
    unit: U, sec: 0, page: 50, kind: 'op', title: '텃밭 넓히기: 넓이가 네 조각으로',
    scene: { icon: '🌱', tag: '학교 텃밭', html: '한 변이 <b>x m</b>인 정사각형 텃밭이 있어요. 함께 가꿀 친구가 늘어서 가로는 <b>a m</b>, 세로는 <b>b m</b>만큼 더 넓히기로 했어요.', q: '넓어진 텃밭의 넓이 (x + a)(x + b)를 괄호 없이 쓰면 어떤 식이 될까?' },
    concept: `<p>넓어진 텃밭은 <b>원래 텃밭 x², 오른쪽 띠 ax, 아래쪽 띠 bx, 모퉁이 ab</b>의 네 조각으로 나뉘었어요. 이것이 분배법칙이에요.</p>
      <p class="eq">(x + a)(x + b) = x² + ax + bx + ab = x² + (a + b)x + ab</p>
      <p>일반적으로 (a + b)(c + d) = ac + ad + bc + bd 처럼 괄호를 풀어 하나의 다항식으로 나타내는 것을 <b>전개</b>라고 해요.</p>`,
    mount(el) {
      let a = 2, b = 1, xv = 6, mi = -1;
      const W = 620, H = 540, OX = 80, OY = 60, X = 250, UN = 46;
      const svg = M.svg(W, H); M.d3.ensure();
      const g = s('g'); svg.append(g); bg(svg, W, H);
      const hA = s('g'), hB = s('g');
      [hA, hB].forEach((hh, i) => { hh.append(s('circle', { r: 17, class: 'u2-handle' }), T(0, 7, i ? '↕' : '↔', { 'font-size': 18 })); svg.append(hh); });
      const eq = h('div', { class: 'col', style: { gap: '10px', minWidth: '0' } });
      const missions = [[3, 2], [5, 6], [6, 8], [7, 12]];
      const mBox = h('div', { class: 'u2-mission' });
      const xs = M.slider({ label: 'x에 실제 길이 넣기', min: 3, max: 12, value: xv, fmt: (v) => v + ' m', onInput: (v) => { xv = v; draw(); } });
      function draw() {
        M.clear(g);
        /* 흙으로 돋운 텃밭 받침: 넓힌 만큼 함께 커지며 오른쪽·아래로 두께가 보임 */
        slab(g, OX - 6, OY - 6, X + a * UN + 12, X + b * UN + 12, '#b98a5a', 18);
        const R = (x, y, w, hh, col, op, t, sub, deco) => {
          if (w <= 0 || hh <= 0) return;
          g.append(s('rect', Object.assign({ x: OX + x, y: OY + y, width: w, height: hh, fill: M.d3.face(face(col, op)), stroke: col, 'stroke-width': 3, rx: 4 }, ONE)));
          if (deco) deco(OX + x, OY + y, w, hh);
          bevel(g, OX + x, OY + y, w, hh);
          const big = Math.min(w, hh) > 40;
          g.append(T(OX + x + w / 2, OY + y + hh / 2 + (sub && big ? -4 : 8), t, { fill: col, 'font-size': big ? 26 : 18, 'font-style': 'italic' }));
          if (sub && big) g.append(T(OX + x + w / 2, OY + y + hh / 2 + 22, sub, { fill: C.sub, 'font-size': 15, 'font-weight': 700 }));
        };
        /* 원래 텃밭: 이랑 무늬 */
        R(0, 0, X, X, C.sq, .16, 'x²', '원래 텃밭', (x0, y0, w0, h0) => grass(g, x0, y0, w0, h0));
        R(X, 0, a * UN, X, C.a, .18, a === 1 ? 'x' : a + 'x', `${a} × x`);
        R(0, X, X, b * UN, C.b, .18, b === 1 ? 'x' : b + 'x', `x × ${b}`);
        R(X, X, a * UN, b * UN, C.ab, .22, String(a * b), '');
        const top = (x, w, t, col) => w > 0 && g.append(T(OX + x + w / 2, OY - 16, t, { fill: col, 'font-style': 'italic' }));
        const left = (y, hh, t, col) => hh > 0 && g.append(T(OX - 18, OY + y + hh / 2 + 8, t, { fill: col, 'font-style': 'italic', 'text-anchor': 'end' }));
        top(0, X, 'x', C.ink); top(X, a * UN, String(a), C.a); left(0, X, 'x', C.ink); left(X, b * UN, String(b), C.b);
        hA.setAttribute('transform', `translate(${OX + X + a * UN},${OY + X / 2})`);
        hB.setAttribute('transform', `translate(${OX + X / 2},${OY + X + b * UN})`);
        const full = (xv + a) * (xv + b), parts = [xv * xv, a * xv, b * xv, a * b];
        M.clear(eq).append(
          h('div', { class: 'muted' }, '넓어진 텃밭의 넓이'),
          h('div', { class: 'u2-eq', html: `${paren(a)}${paren(b)}` }),
          h('div', { class: 'u2-eq', html: `= <span class="g">x²</span>${a ? ` + <span class="p">${a}x</span>` : ''}${b ? ` + <span class="q">${b}x</span>` : ''}${a * b ? ` + <span class="r">${a * b}</span>` : ''}` }),
          a && b ? h('div', { class: 'u2-eq', html: `= ${quad(a + b, a * b)}` }) : null,
          h('div', { class: 'panel' },
            h('div', { class: 'ptitle' }, `x = ${xv} m 라면?`),
            h('div', { class: 'big', html: `(${xv} + ${a}) × (${xv} + ${b}) = <b>${full}</b> m²` }),
            h('div', { class: 'big', html: `${parts[0]} + ${parts[1]} + ${parts[2]} + ${parts[3]} = <b>${parts.reduce((p, q) => p + q, 0)}</b> m²` }),
            h('div', { class: 'tag g' }, 'x가 몇이든 두 계산이 항상 같아요')));
        M.clear(mBox);
        missions.forEach(([mb, mc], i) => {
          const done = a + b === mb && a * b === mc;
          mBox.append(h('button', { class: (i === mi ? 'on ' : '') + (done ? 'done' : ''), onclick: () => { mi = i; draw(); } }, quad(mb, mc)));
        });
        if (mi >= 0) { const [mb, mc] = missions[mi]; if (a + b === mb && a * b === mc && !draw.hit) { draw.hit = true; M.cheer('주문대로 넓혔어요!'); } if (!(a + b === mb && a * b === mc)) draw.hit = false; }
      }
      M.drag(svg, hA, (p) => { const n = Math.max(0, Math.min(5, Math.round((p.x - OX - X) / UN))); if (n !== a) { a = n; draw(); } });
      M.drag(svg, hB, (p) => { const n = Math.max(0, Math.min(5, Math.round((p.y - OY - X) / UN))); if (n !== b) { b = n; draw(); } });
      el.append(h('div', { class: 'row' },
        h('div', { class: 'svgbox', style: { flex: '1 1 440px', maxWidth: '640px' } }, svg),
        h('div', { class: 'col' }, eq, xs.el,
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '도전: 텃밭 넓이 식이 이렇게 되도록 손잡이를 끌어 보세요'), mBox))));
      draw();
    },
  });

  /* ───────── 2. 정사각형 광장 넓히기 ───────── */
  M.reg('u2a2', {
    unit: U, sec: 1, order: 1, page: 57, kind: 'op', title: '광장을 넓혔는데 넓이가 왜 이만큼?',
    scene: { icon: '🏛️', tag: '시청 앞 광장', html: '한 변이 <b>a m</b>인 정사각형 광장을 가로, 세로 모두 <b>b m</b>씩 넓히기로 했어요. 담당자는 "그럼 b² m²만 늘겠네요." 라고 보고했어요.', q: '넓어진 광장의 넓이 (a + b)²은 정말 a² + b²일까?' },
    concept: `<ul><li>(a + b)² = a² + <b>2ab</b> + b²</li><li>(a − b)² = a² − <b>2ab</b> + b²</li></ul>
      <p>광장을 넓히면 모퉁이 b²만 생기는 게 아니라 <b>가로 띠 ab, 세로 띠 ab</b>가 함께 생겨요. 그래서 (a + b)² ≠ a² + b² 예요.</p>
      <p>줄일 때는 띠 두 개(2ab)를 빼는데, 모퉁이 b²를 두 번 빼게 되니 한 번 다시 더해요.</p>`,
    mount(el) {
      let mode = 'up', a = 6, b = 2, show = false;
      const W = 560, H = 520, OX = 70, OY = 54;
      const svg = M.svg(W, H); M.d3.ensure();
      const g = s('g'); svg.append(g); bg(svg, W, H);
      const side = h('div', { class: 'col', style: { gap: '10px' } });
      const sa = M.slider({ label: '원래 한 변 a', min: 4, max: 8, value: a, fmt: (v) => v + ' m', onInput: (v) => { a = v; if (b >= a) { b = a - 1; sb.set(b); } draw(); } });
      const sb = M.slider({ label: (mode === 'up' ? '넓힐' : '줄일') + ' 폭 b', min: 1, max: 3, value: b, fmt: (v) => v + ' m', onInput: (v) => { b = Math.min(v, a - 1); draw(); } });
      const toggle = M.btn('담당자가 빠뜨린 부분 보기', () => { show = !show; draw(); }, 'primary');
      function draw() {
        M.clear(g);
        const UN = 400 / (mode === 'up' ? a + b : a);
        /* 돌로 깐 광장 받침 */
        const full = mode === 'up' ? a + b : a;
        slab(g, OX - 6, OY - 6, full * UN + 12, full * UN + 12, '#9fbeda', 16);
        /* extra.lift: 띠가 위로 솟음 / extra.sunk: 잘려 나가 움푹 들어감 */
        const R = (x, y, w, hh, col, op, t, extra = {}) => {
          const { lift, sunk: dn, ...attrs } = extra;
          const L0 = lift ? 8 : 0, px = OX + x * UN - L0, py = OY + y * UN - L0, pw = w * UN, ph = hh * UN;
          if (dn) sunk(g, px, py, pw, ph, col, { op, attrs, sw: attrs['stroke-width'] || 3, rx: 2 });
          else if (lift) tile(g, px, py, pw, ph, col, { op, dp: L0, sw: attrs['stroke-width'] || 3, rx: 2, attrs });
          else { g.append(s('rect', Object.assign({ x: px, y: py, width: pw, height: ph, fill: M.d3.face(face(col, op)), stroke: col, 'stroke-width': 3 }, attrs, ONE))); bevel(g, px, py, pw, ph, .7); }
          if (t) g.append(T(px + pw / 2, py + ph / 2 + 8, t, { fill: col, 'font-size': Math.min(w, hh) * UN > 60 ? 28 : 18, 'font-style': 'italic' }));
        };
        const L = (x, y, t, anchor = 'middle') => g.append(T(OX + x * UN, OY + y * UN, t, { 'text-anchor': anchor, 'font-style': 'italic' }));
        if (mode === 'up') {
          R(0, 0, a, a, C.sq, .15, 'a²');
          const hi = show ? { 'stroke-width': 4, lift: true } : {};
          R(a, a, b, b, C.b, .25, 'b²');
          R(0, a, a, b, C.a, show ? .45 : .18, 'ab', hi); R(a, 0, b, a, C.a, show ? .45 : .18, 'ab', hi);
          L(a / 2, -0.35, 'a'); L(a + b / 2, -0.35, 'b'); L(-0.3, a / 2 + .15, 'a', 'end'); L(-0.3, a + b / 2 + .15, 'b', 'end');
          const guess = a * a + b * b, real = (a + b) ** 2, max = real;
          M.clear(side).append(
            h('div', { class: 'u2-bars' },
              h('div', { class: 'u2-bar' }, h('span', null, '담당자 예상'), h('i', { style: { width: guess / max * 100 + '%', background: '#97bdd6' } }), h('b', null, guess + ' m²')),
              h('div', { class: 'u2-bar' }, h('span', null, '실제 넓이'), h('i', { style: { width: '100%', background: C.sq } }), h('b', null, real + ' m²'))),
            h('div', { class: 'big', html: `차이: <b style="color:${C.a}">${real - guess} m²</b> = ab 띠 두 개 (${a}×${b}×2)` }),
            h('div', { class: 'u2-eq', html: `(a + b)² = a² + <span class="p">2ab</span> + <span class="q">b²</span>` }),
            h('div', { class: 'big', html: `(${a} + ${b})² = ${a * a} + ${2 * a * b} + ${b * b} = ${real}` }));
        } else {
          const c = a - b;
          R(0, 0, a, a, '#97bdd6', .12);
          R(0, 0, c, c, C.sq, .2, '(a−b)²');
          R(c, 0, b, a, C.red, show ? .28 : .1, 'ab', { 'stroke-dasharray': '8 5', sunk: show });
          R(0, c, a, b, C.red, show ? .28 : .1, 'ab', { 'stroke-dasharray': '8 5', sunk: show });
          R(c, c, b, b, C.ab, show ? .55 : .3, 'b²', show ? { sunk: true } : {});
          L(a / 2, -0.3, 'a'); L(-0.25, c / 2 + .15, 'a − b', 'end'); L(-0.25, c + b / 2 + .15, 'b', 'end');
          M.clear(side).append(
            h('div', { class: 'infobox', html: `광장 가장자리 <b>${b} m</b>를 화단으로 바꾸면 남는 광장은 한 변이 a − b인 정사각형이에요.` }),
            h('div', { class: 'big', html: `a²에서 빨간 띠 두 개(ab + ab)를 빼면 <b style="color:${C.ab}">모퉁이 b²</b>를 <b>두 번</b> 빼게 돼요.` }),
            h('div', { class: 'u2-eq', html: `(a − b)² = a² <span style="color:${C.red}">− 2ab</span> <span class="r">+ b²</span>` }),
            h('div', { class: 'big', html: `(${a} − ${b})² = ${a * a} − ${2 * a * b} + ${b * b} = ${c * c}` }));
        }
        toggle.textContent = mode === 'up' ? (show ? '띠 강조 끄기' : '담당자가 빠뜨린 부분 보기') : (show ? '강조 끄기' : '두 번 빠지는 칸 보기');
      }
      el.append(
        h('div', { class: 'ctrls' }, M.seg([{ label: '광장 넓히기 (a + b)²', value: 'up' }, { label: '가장자리 화단 만들기 (a − b)²', value: 'down' }], mode, (m) => { mode = m; show = false; sb.el.querySelector('.sl').innerHTML = (m === 'up' ? '넓힐' : '줄일') + ' 폭 b'; draw(); }), toggle),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '580px' } }, svg),
          h('div', { class: 'col' }, side, sa.el, sb.el)));
      draw();
    },
  });

  /* ───────── 3. 문구점 사장님의 암산 비법 ───────── */
  M.reg('u2a3', {
    unit: U, sec: 1, order: 2, page: 59, kind: 'game', title: '문구점 사장님의 암산 비법',
    scene: { icon: '🧮', tag: '동네 문구점', html: '102원짜리 스티커를 98장 산다고 하자, 사장님이 계산기보다 먼저 "<b>9996원!</b>" 하고 외쳤어요. 사장님은 100 근처의 수를 늘 <b>100 ± 몇</b>으로 본대요.', q: '어떤 곱셈 공식을 쓰면 이런 계산을 머릿속에서 바로 할 수 있을까?' },
    concept: `<p>수를 기준이 되는 수(100, 50, 1000 …)와의 차로 바꾸면 곱셈 공식이 그대로 계산 비법이 돼요.</p>
      <ul><li>(a + b)(a − b) = a² − b² → 102 × 98 = 100² − 2² = 9996</li><li>(a + b)² = a² + 2ab + b² → 51² = 2500 + 100 + 1 = 2601</li><li>(a − b)² = a² − 2ab + b² → 99² = 10000 − 200 + 1 = 9801</li></ul>`,
    mount(el) {
      const gens = {
        pm: () => { const n = M.pick([100, 50, 30, 40, 60, 70, 200, 1000]), d = M.rand(1, n >= 100 ? 4 : 3); return { n, d, kind: 'pm', show: `${n + d} × ${n - d}`, ans: n * n - d * d }; },
        sp: () => { const n = M.pick([100, 50, 30, 40, 60, 70, 200]), d = M.rand(1, 3); return { n, d, kind: 'sp', show: `${n + d}²`, ans: (n + d) ** 2 }; },
        sm: () => { const n = M.pick([100, 50, 30, 40, 60, 70, 200]), d = M.rand(1, 3); return { n, d, kind: 'sm', show: `${n - d}²`, ans: (n - d) ** 2 }; },
      };
      const kinds = [{ k: 'sp', label: '(a + b)²' }, { k: 'sm', label: '(a − b)²' }, { k: 'pm', label: '(a + b)(a − b)' }];
      let P, step = 0, picked = [], score = 0, round = 0, tid = null, left = 0;
      const card = h('div', { class: 'bigcard', style: { minHeight: '130px', fontSize: '3.4rem' } });
      const clock = h('div', { class: 'huge', style: { textAlign: 'center', minWidth: '90px' } });
      const pick = h('div', { class: 'u2-pick' });
      const steps = h('div', { class: 'u2-steps' });
      const fig = h('div', { class: 'svgbox', style: { maxWidth: '340px', width: '100%' } });
      const stat = h('div', { class: 'gstat' });
      const inp = h('input', { type: 'text', inputmode: 'numeric', placeholder: '답' });
      const chk = M.btn('확인', () => { const v = +inp.value.replace(/[^0-9]/g, ''); if (v === P.ans) { M.cheer('사장님급 암산!'); step = 3; render(); } else { M.cheer('다시 계산해 봐요', 'bad'); M.shake(inp); } }, 'sm');
      const nextStep = M.btn('비법 한 단계 보기 ▶', () => { if (step < 3) { step++; render(); } }, 'primary');
      function newP() {
        P = gens[M.pick(['pm', 'pm', 'sp', 'sm'])](); step = 0; picked = []; round++; inp.value = '';
        clearInterval(tid); left = 10; clock.textContent = left;
        tid = setInterval(() => { left--; clock.textContent = left > 0 ? left : '땡!'; if (left <= 0) clearInterval(tid); }, 1000);
        render();
      }
      function figure() {
        const sv = M.svg(320, 300); const { n, d, kind } = P;
        const B = 200, D = 46, ox = 50, oy = 40;
        bg(sv, 320, 300);
        const span = kind === 'sp' ? B + D : B;
        slab(sv, ox - 4, oy - 4, span + 8, span + 8, '#9fbeda', 10);
        /* 점선 조각은 빼는 부분 → 움푹 / 나머지는 받침 위의 판 */
        const R = (x, y, w, hh, col, op, extra = {}) => {
          if (extra['stroke-dasharray']) return sunk(sv, ox + x, oy + y, w, hh, col, { op, attrs: extra, sw: 2.5, rx: 2 });
          sv.append(s('rect', Object.assign({ x: ox + x, y: oy + y, width: w, height: hh, fill: M.d3.face(face(col, op)), stroke: col, 'stroke-width': 2.5 }, extra, ONE)));
          bevel(sv, ox + x, oy + y, w, hh, .7);
        };
        const t = (x, y, txt, col = C.ink, size = 18) => sv.append(T(ox + x, oy + y, txt, { fill: col, 'font-size': size }));
        if (kind === 'pm') {
          R(0, 0, B, B, C.sq, .15); R(B - D, B - D, D, D, C.red, .2, { 'stroke-dasharray': '6 4' });
          t(B / 2 - 20, B / 2, n + '²', C.sq, 26); t(B - D / 2, B - D / 2 + 6, d + '²', C.red, 16);
          t(B / 2, -10, String(n)); t(-22, B / 2, String(n));
          sv.append(T(160, 285, `${n}² 에서 ${d}² 조각만 빼면 끝`, { 'font-size': 16, fill: C.sub }));
        } else if (kind === 'sp') {
          R(0, 0, B, B, C.sq, .15); R(B, 0, D, B, C.a, .2); R(0, B, B, D, C.a, .2); R(B, B, D, D, C.b, .25);
          t(B / 2, B / 2 + 8, n + '²', C.sq, 26); t(B + D / 2, B / 2, n + '×' + d, C.a, 13); t(B / 2, B + D / 2 + 6, n + '×' + d, C.a, 15); t(B + D / 2, B + D / 2 + 6, d + '²', C.b, 14);
          sv.append(T(160, 296, `${n}² + 띠 두 개 + ${d}²`, { 'font-size': 16, fill: C.sub }));
        } else {
          R(0, 0, B, B, '#97bdd6', .12); R(0, 0, B - D, B - D, C.sq, .18); R(B - D, 0, D, B, C.red, .12, { 'stroke-dasharray': '6 4' }); R(0, B - D, B, D, C.red, .12, { 'stroke-dasharray': '6 4' });
          t((B - D) / 2, (B - D) / 2 + 8, (n - d) + '²', C.sq, 24); t(B / 2, -10, String(n)); t(B - D / 2, B / 2 - 30, n + '×' + d, C.red, 13); t(B - D / 2, B - D / 2 + 6, d + '²', C.ab, 14);
          sv.append(T(160, 285, `${n}² − 띠 두 개 + ${d}²`, { 'font-size': 16, fill: C.sub }));
        }
        return sv;
      }
      function render() {
        card.innerHTML = `<span>${P.show}</span>`;
        stat.innerHTML = `<span>${round}번째 손님</span><span>공식 한 번에 맞힘 <b>${score}</b></span>`;
        M.clear(pick);
        kinds.forEach(({ k, label }) => {
          const cls = picked.includes(k) ? (k === P.kind ? 'right' : 'wrong') : (step > 0 && k === P.kind ? 'right' : '');
          pick.append(h('button', { class: cls, onclick: () => {
            if (step > 0 || picked.includes(k)) return;
            picked.push(k);
            if (k === P.kind) { if (picked.length === 1) score++; step = 1; M.cheer('그 공식이에요!'); } else M.cheer('다른 공식이에요', 'bad');
            render();
          } }, label));
        });
        const { n, d } = P;
        const lines = P.kind === 'pm'
          ? [[`(${n} + ${d})(${n} − ${d})`, '100 근처 수를 기준 ± 차로 바꾸기'], [`${n}² − ${d}²`, '(a + b)(a − b) = a² − b²'], [`${n * n} − ${d * d} = ${P.ans}`, '큰 수 하나에서 작은 수 하나만 빼면 끝']]
          : P.kind === 'sp'
            ? [[`(${n} + ${d})²`, '기준 + 차로 바꾸기'], [`${n}² + 2×${n}×${d} + ${d}²`, '(a + b)² = a² + 2ab + b²'], [`${n * n} + ${2 * n * d} + ${d * d} = ${P.ans}`, '세 수만 더하면 끝']]
            : [[`(${n} − ${d})²`, '기준 − 차로 바꾸기'], [`${n}² − 2×${n}×${d} + ${d}²`, '(a − b)² = a² − 2ab + b²'], [`${n * n} − ${2 * n * d} + ${d * d} = ${P.ans}`, '빼고 더하면 끝']];
        M.clear(steps);
        if (step === 0) steps.append(h('div', { class: 'muted', style: { fontSize: '1.1rem' } }, '먼저 어떤 공식이 숨어 있는지 골라 보세요. 그다음 한 단계씩 비법을 열어요.'));
        lines.slice(0, step).forEach(([t, note]) => steps.append(h('div', { class: 'u2-step', html: `${t}<small>${note}</small>` })));
        nextStep.disabled = step === 0 || step >= 3;
        M.clear(fig); if (step >= 1) fig.append(figure()); fig.style.display = step >= 1 ? '' : 'none';
      }
      el.append(
        h('div', { class: 'ctrls', style: { justifyContent: 'space-between' } }, stat, h('div', { class: 'ctrls' }, M.btn('다음 손님 ▶', newP, 'primary'))),
        h('div', { class: 'row', style: { alignItems: 'stretch' } },
          h('div', { class: 'col', style: { alignItems: 'center', gap: '14px', flex: '1.2' } },
            h('div', { class: 'row', style: { alignItems: 'center', justifyContent: 'center', gap: '18px' } }, clock, card),
            h('div', { class: 'ptitle' }, '이 계산에 숨은 공식은?'), pick,
            h('div', { class: 'u2-ans' }, h('span', { class: 'muted' }, '암산한 값'), inp, chk)),
          h('div', { class: 'col', style: { gap: '12px' } }, steps, nextStep, fig)),
        h('p', { class: 'muted', style: { textAlign: 'center' } }, '10초 안에 모둠별로 답을 외쳐 보고, 계산기 팀과 대결해 보세요.'));
      newP();
      return () => clearInterval(tid);
    },
  });

  /* ───────── 4. 보도블록으로 화단 바닥 깔기 ───────── */
  M.reg('u2a4', {
    unit: U, sec: 2, page: 62, kind: 'op', title: '보도블록으로 직사각형 화단 깔기',
    scene: { icon: '🧱', tag: '조경 공사 현장', html: '화단 바닥에 깔 블록이 배달됐어요. <b>큰 정사각형 블록(x × x)</b>, <b>긴 블록(x × 1)</b>, <b>작은 블록(1 × 1)</b>을 하나도 남기지 않고 써서 빈틈없는 직사각형을 만들어야 해요.', q: '블록을 모두 써서 만든 직사각형의 가로와 세로는 어떤 식일까?' },
    concept: `<p>블록 전체의 넓이 x² + 5x + 6을 <b>가로 × 세로</b>, 즉 (x + 2)(x + 3)처럼 곱으로 나타냈어요.</p>
      <p>하나의 다항식을 두 개 이상의 다항식의 곱으로 나타내는 것을 <b>인수분해</b>, 곱해진 각각의 식을 <b>인수</b>라고 해요.</p>
      <p class="eq">전개(조립) (x + 2)(x + 3) ⇄ x² + 5x + 6 인수분해(분해)</p>
      <p>세탁 건조기를 조립했다가 분해하듯, 전개와 인수분해는 같은 식을 서로 반대 방향으로 바꾸는 일이에요.</p>`,
    mount(el) {
      const probs = [[5, 6], [4, 3], [7, 12], [6, 9], [8, 15], [7, 10], [6, 8], [9, 14]];
      let pi = 0, m = 1, n = 1, hit = false;
      const X = 150, Tn = 32, OX = 80, OY = 56;
      const svg = M.svg(580, 520); M.d3.ensure();
      const g = s('g'); svg.append(g); bg(svg, 580, 520);
      const stat = h('div', { class: 'col', style: { gap: '10px' } });
      const target = h('div', { class: 'u2-order' });
      const sm = M.stepperNum({ label: '오른쪽에 세울 긴 블록', min: 0, max: 9, value: m, onChange: (v) => { m = v; draw(); } });
      const sn = M.stepperNum({ label: '아래쪽에 눕힐 긴 블록', min: 0, max: 9, value: n, onChange: (v) => { n = v; draw(); } });
      function draw() {
        const [b, c] = probs[pi];
        target.innerHTML = `배달된 블록<small>큰 블록 1개 · 긴 블록 ${b}개 · 작은 블록 ${c}개</small>${quad(b, c)}`;
        M.clear(g);
        /* 화단 바닥: 흙을 판 자리(움푹) + 나무 테두리 두께 */
        const BW = X + m * Tn, BH = X + n * Tn;
        slab(g, OX - 10, OY - 10, BW + 20, BH + 20, '#9c6b3f', 12);
        g.append(s('rect', Object.assign({ x: OX - 3, y: OY - 3, width: BW + 6, height: BH + 6, rx: 4, fill: M.d3.face('#7a5634') }, ONE)),
          s('path', Object.assign({ d: `M${OX - 3},${OY + BH + 3} V${OY - 3} H${OX + BW + 3}`, fill: 'none', stroke: '#0d1e35', 'stroke-opacity': .45, 'stroke-width': 6 }, ONE)));
        /* 새로 놓은 블록은 위에서 떨어져 들어옴 */
        const isNew = (key) => { const nw = !draw.seen.has(key); now.add(key); return nw; };
        const now = new Set(); if (!draw.seen || draw.pi !== pi) { draw.seen = new Set(); draw.first = true; }
        const blk = (key, x, y, w, hh, col, txt, size) => {
          const gb = tile(g, x, y, w, hh, col, { solid: true, dp: 6, sw: 0, stroke: 'none', rx: 5 });
          gb.append(T(x + w / 2, y + hh / 2 + size * .38, txt, { 'font-size': size, fill: '#fff', 'font-style': 'italic' }));
          if (isNew(key) && !draw.first) gb.setAttribute('class', 'u2-drop');
        };
        blk('X', OX, OY, X - 2, X - 2, C.x2, 'x²', 34);
        for (let i = 0; i < m; i++) blk('m' + i, OX + X + i * Tn + 2, OY, Tn - 6, X - 2, C.x1, 'x', 18);
        for (let j = 0; j < n; j++) blk('n' + j, OX, OY + X + j * Tn + 2, X - 2, Tn - 6, C.x1, 'x', 18);
        let k = 0;
        for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) {
          const over = k >= c; k++;
          const x0 = OX + X + i * Tn + 2, y0 = OY + X + j * Tn + 2;
          if (over) { sunk(g, x0, y0, Tn - 6, Tn - 6, C.red, { op: .3, sw: 2, attrs: { 'stroke-dasharray': '4 3' } }); now.add('o' + i + '_' + j); }
          else blk('s' + i + '_' + j, x0, y0, Tn - 6, Tn - 6, C.one, '', 10);
        }
        draw.seen = now; draw.pi = pi; draw.first = false;
        g.append(T(OX + (X + m * Tn) / 2, OY - 16, m ? `x + ${m}` : 'x', { 'font-size': 24, 'font-style': 'italic' }));
        g.append(T(OX - 14, OY + (X + n * Tn) / 2 + 8, n ? `x + ${n}` : 'x', { 'font-size': 24, 'font-style': 'italic', 'text-anchor': 'end' }));
        const used = m * n, okX = m + n === b, okU = used === c;
        M.clear(stat).append(
          h('div', { class: 'u2-check' + (okX ? ' ok' : '') }, '긴 블록', h('b', null, `${m + n} / ${b}`), okX ? '✓' : (m + n > b ? '(모자라요)' : '(남아요)')),
          h('div', { class: 'u2-check' + (okU ? ' ok' : '') }, '작은 블록 자리', h('b', null, `${used} / ${c}`), okU ? '✓' : used > c ? '(블록이 모자라 빈칸이 생겨요)' : '(블록이 남아요)'),
          okX && okU
            ? h('div', { class: 'col', style: { gap: '4px', minWidth: 0 } },
              h('div', { class: 'u2-eq good', html: `${quad(b, c)} = (x + ${m})(x + ${n})` }),
              h('div', { class: 'muted', html: `가로 x + ${m}, 세로 x + ${n}. 다시 전개(조립)하면 처음 식으로 돌아와요.` }))
            : h('div', { class: 'muted' }, '긴 블록을 오른쪽과 아래쪽에 나눠 세워서, 작은 블록이 딱 맞게 들어가는 모양을 찾아보세요.'));
        if (okX && okU && !hit) { hit = true; M.cheer('화단 완성!'); }
        if (!(okX && okU)) hit = false;
      }
      el.append(h('div', { class: 'ctrls' }, h('b', null, '주문서'), M.seg(probs.map(([b, c], i) => ({ label: `#${i + 1}`, value: i })), 0, (v) => { pi = v; m = 1; n = 1; sm.set(1); sn.set(1); draw(); })),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '600px' } }, svg),
          h('div', { class: 'col' }, target, sm.el, sn.el, stat)));
      draw();
    },
  });

  /* ───────── 5. 포장지 재단 주문 ───────── */
  M.reg('u2a5', {
    unit: U, sec: 3, page: 65, kind: 'game', title: '포장지 주문서: 가로와 세로를 찾아라',
    scene: { icon: '🎁', tag: '선물 포장 가게', html: '주문서에 포장지 넓이가 <b>x² + 7x + 12</b> 처럼 식으로만 적혀 와요. 상자 크기 x는 손님마다 달라서, 가로와 세로를 <b>x + □</b> 꼴로 알아야 재단기를 맞출 수 있어요.', q: '□와 △에 어떤 두 수를 넣어야 주문한 넓이와 같아질까?' },
    concept: `<p class="eq">x² + (a + b)x + ab = (x + a)(x + b)</p>
      <p>곱셈표에서 보았듯이 두 수 a, b는 <b>더하면 x의 계수</b>, <b>곱하면 상수항</b>이 돼요. 그래서 인수분해할 때는 <b>곱해서 상수항, 더해서 x의 계수</b>가 되는 두 정수를 찾아요.</p>
      <p>상수항이 음수이면 두 수의 부호가 달라요. 상수항이 양수인데 x의 계수가 음수이면 두 수가 모두 음수예요.</p>`,
    mount(el) {
      const easy = [[7, 12], [5, 6], [8, 15], [9, 20], [6, 8], [10, 21], [9, 18], [11, 24]];
      const hard = [[1, -12], [-5, 6], [-2, -15], [3, -10], [-7, 12], [2, -8], [-1, -20], [-9, 14]];
      let level = 'easy', oi = 0, p = 1, q = 1, solved = 0, hit = false;
      const orders = () => (level === 'easy' ? easy : hard);
      const order = h('div', { class: 'u2-order' });
      const grid = h('div', { class: 'u2-paper' });
      const checks = h('div', { class: 'col', style: { gap: '8px', minWidth: 0 } });
      const sp = M.stepperNum({ label: '가로 x + □', min: -9, max: 9, value: p, onChange: (v) => { p = v; draw(); } });
      const sq = M.stepperNum({ label: '세로 x + △', min: -9, max: 9, value: q, onChange: (v) => { q = v; draw(); } });
      const cnt = h('span', { class: 'tag' });
      const timer = M.timer(60);
      function draw() {
        const [b, c] = orders()[oi];
        order.innerHTML = `주문 #${oi + 1}<small>포장지 넓이</small>${quad(b, c)}`;
        cnt.textContent = `재단 완료 ${solved}건`;
        const sgn = (k) => M.minus(k);
        M.clear(grid).append(h('table', { class: 'u2-grid' },
          h('tr', null, h('th', null, '×'), h('th', null, 'x'), h('th', null, sgn(p))),
          h('tr', null, h('th', null, 'x'), h('td', { class: 'x2' }, 'x²'), h('td', { class: 'x1' }, p === 0 ? '0' : (p === 1 ? '' : p === -1 ? '−' : sgn(p)) + 'x')),
          h('tr', null, h('th', null, sgn(q)), h('td', { class: 'x1' }, q === 0 ? '0' : (q === 1 ? '' : q === -1 ? '−' : sgn(q)) + 'x'), h('td', { class: 'k' }, sgn(p * q)))));
        const okB = p + q === b, okC = p * q === c;
        M.clear(checks).append(
          h('div', { class: 'u2-eq', html: `${paren(p)}${paren(q)} = ${quad(p + q, p * q)}` }),
          h('div', { class: 'u2-check' + (okB ? ' ok' : '') }, 'x의 계수', h('b', null, `${sgn(p)} + ${sgn(q)} = ${sgn(p + q)}`), `목표 ${sgn(b)}`, okB ? '✓' : ''),
          h('div', { class: 'u2-check' + (okC ? ' ok' : '') }, '상수항', h('b', null, `${sgn(p)} × ${sgn(q)} = ${sgn(p * q)}`), `목표 ${sgn(c)}`, okC ? '✓' : ''),
          okB && okC ? h('div', { class: 'u2-eq good', html: `${quad(b, c)} = ${paren(p)}${paren(q)}` }) : h('div', { class: 'muted' }, '곱셈표의 초록 칸 두 개가 합쳐져 x의 계수가, 주황 칸이 상수항이 돼요.'));
        if (okB && okC && !hit) { hit = true; solved++; cnt.textContent = `재단 완료 ${solved}건`; M.cheer('재단 완료!'); }
        if (!(okB && okC)) hit = false;
      }
      const go = (d) => { oi = (oi + d + orders().length) % orders().length; p = 1; q = 1; sp.set(1); sq.set(1); hit = false; draw(); };
      el.append(
        h('div', { class: 'ctrls' }, M.seg([{ label: '양수 주문', value: 'easy' }, { label: '음수가 섞인 주문', value: 'hard' }], level, (v) => { level = v; oi = 0; go(0); }), cnt, timer.el),
        h('div', { class: 'row' },
          h('div', { class: 'col', style: { flex: '1 1 360px' } }, order, grid),
          h('div', { class: 'col' }, sp.el, sq.el, checks, h('div', { class: 'ctrls' }, M.btn('◀ 이전 주문', () => go(-1), 'ghost'), M.btn('다음 주문 ▶', () => go(1), 'primary')))));
      draw();
      return () => timer.stop();
    },
  });

  /* ───────── 6. 액자 매트 종이 ───────── */
  M.reg('u2a6', {
    unit: U, sec: 4, page: 69, kind: 'op', title: '액자 매트, 잘라 붙이면 한 번에 계산',
    scene: { icon: '🖼️', tag: '액자 가게', html: '한 변이 <b>a cm</b>인 정사각형 액자에 한 변이 <b>b cm</b>인 사진을 넣고, 남는 부분은 매트(두꺼운 종이)로 채워요. 사장님은 매트 넓이를 늘 곱셈 한 번으로 계산해요.', q: '매트 넓이 a² − b²을 곱 하나로 바꿀 수 있을까?' },
    concept: `<p class="eq">a² − b² = (a + b)(a − b)</p>
      <p>사진을 모서리로 밀고 매트를 두 조각으로 잘라 붙이니, 가로 <b>a + b</b>, 세로 <b>a − b</b>인 직사각형이 되었어요. 제곱의 차는 합과 차의 곱으로 인수분해돼요.</p>
      <p>광장 활동을 거꾸로 보면 a² + 2ab + b² = (a + b)², a² − 2ab + b² = (a − b)² 도 인수분해 공식이에요. 이런 식을 <b>완전제곱식</b>이라고 해요.</p>`,
    mount(el) {
      let a = 40, b = 20, step = 0;
      const W = 640, H = 470, OX = 40, OY = 50, SZ = 330;
      const svg = M.svg(W, H); M.d3.ensure(); bg(svg, W, H);
      /* 종잇조각: 뒤에 어두운 두께 판 + 그라디언트 윗면 (+ 사진은 광택) */
      const mk = (fill, op, gloss) => {
        const col = face(fill, op);
        const bk = s('rect', { class: 'u2-geo', fill: MIX(col, '#041225', .4), opacity: 1, rx: 2 });
        const r = s('rect', { class: 'u2-geo', fill: M.d3.face(col), stroke: fill, 'stroke-width': 3, opacity: 1, rx: 2 });
        svg.append(bk, r); r._back = bk;
        if (gloss) { r._gloss = s('rect', { class: 'u2-geo', fill: 'url(#jm-gloss)', opacity: 1, 'pointer-events': 'none' }); svg.append(r._gloss); }
        return r;
      };
      const frameBack = s('rect', { fill: 'none', stroke: '#182f4e', 'stroke-width': 9, class: 'u2-geo', opacity: 1 }); svg.append(frameBack);
      const frame = s('rect', { fill: 'none', stroke: M.d3.face('#9a7038'), 'stroke-width': 9, class: 'u2-geo', opacity: 1 });
      const frameHi = s('rect', { fill: 'none', stroke: '#ffe9bf', 'stroke-opacity': .7, 'stroke-width': 1.6, class: 'u2-geo', opacity: 1 });
      const mat = mk('#c9a96a', .35), p1 = mk(C.a, .3), p2 = mk(C.b, .3), photo = mk(C.sq, .55, true);
      svg.append(frame, frameHi);
      const labels = s('g'); svg.append(labels);
      const side = h('div', { class: 'col', style: { gap: '10px' } });
      const dots = h('div', { class: 'u2-stepdots' });
      const texts = ['사진을 가운데 넣은 액자예요. 매트 넓이는 a² − b².', '사진을 왼쪽 위 모서리로 밀어도 매트 넓이는 그대로예요.', '매트를 주황 조각과 파랑 조각, 두 직사각형으로 잘라요.', '주황 조각을 돌려 파랑 조각 옆에 붙이면, 하나의 직사각형!'];
      const sa = M.slider({ label: '액자 한 변 a', min: 20, max: 60, step: 5, value: a, fmt: (v) => v + ' cm', onInput: (v) => { a = v; if (b >= a) { b = a - 5; sb.set(b); } draw(); } });
      const sb = M.slider({ label: '사진 한 변 b', min: 5, max: 55, step: 5, value: b, fmt: (v) => v + ' cm', onInput: (v) => { b = Math.min(v, a - 5); sb.set(b); draw(); } });
      const geo1 = (r, x, y, w, hh, op) => { r.style.x = x + 'px'; r.style.y = y + 'px'; r.style.width = Math.max(0, w) + 'px'; r.style.height = Math.max(0, hh) + 'px'; r.style.opacity = op; };
      const geo = (r, x, y, w, hh, op = 1) => {
        geo1(r, x, y, w, hh, op);
        if (r._back) geo1(r._back, x + 5, y + 6, w, hh, op);
        if (r._gloss) geo1(r._gloss, x, y, w, hh * .55, op);
        if (r === frame) { geo1(frameBack, x + 4, y + 5, w, hh, op); geo1(frameHi, x - 4, y - 4, w + 8, hh + 8, op); }
      };
      let prevStep = 0;
      const lift = (r) => [r, r._back].forEach((e) => { e.classList.remove('u2-lift'); void e.getBoundingClientRect(); e.classList.add('u2-lift'); });
      function draw() {
        const k = Math.min(SZ / a, 560 / (a + b)), A = a * k, B = b * k, D = A - B;
        geo(frame, OX, OY, A, A, step >= 3 ? 0 : 1);
        geo(mat, OX, OY, A, A, step <= 1 ? 1 : 0);
        const px = step === 0 ? OX + D / 2 : OX, py = step === 0 ? OY + D / 2 : OY;
        geo(photo, px, py, B, B, step >= 3 ? 0.15 : 1);
        /* 조각 1(주황): 오른쪽 띠 (a−b) × a, 조각 2(파랑): 왼쪽 아래 b × (a−b) */
        if (step < 3) { geo(p1, OX + B, OY, D, A, step >= 2 ? 1 : 0); geo(p2, OX, OY + B, B, D, step >= 2 ? 1 : 0); }
        else { geo(p2, OX, OY + B, B, D, 1); geo(p1, OX + B, OY + B, A, D, 1); }
        if ((prevStep < 3) !== (step < 3)) lift(p1);
        if (prevStep === 1 && step === 2) { lift(p1); lift(p2); }
        prevStep = step;
        M.clear(labels);
        const L = (x, y, t, col = C.ink, anchor = 'middle', size = 20) => labels.append(T(x, y, t, { fill: col, 'text-anchor': anchor, 'font-size': size }));
        if (step < 3) {
          L(OX + A / 2, OY - 14, `a = ${a}`);
          L(px + B / 2, py + B / 2 + 8, `사진 b = ${b}`, '#fff', 'middle', 18);
          if (step === 2) { L(OX + B + D / 2, OY + A / 2, 'a − b', C.a, 'middle', 18); L(OX + B / 2, OY + B + D / 2 + 6, 'b', C.b); L(OX + A + 12, OY + A / 2, 'a', C.ink, 'start'); }
        } else {
          L(OX + B / 2, OY + B - 12, 'b', C.b); L(OX + B + A / 2, OY + B - 12, 'a', C.a);
          L(OX + (A + B) / 2, OY + A + 34, `가로 a + b = ${a + b}`, C.ink, 'middle', 22);
          L(OX + (A + B) / 2, OY + A + 62, `세로 a − b = ${a - b}`, C.ink, 'middle', 22);
        }
        M.clear(dots); texts.forEach((_, i) => dots.append(h('span', { class: i === step ? 'on' : '' }, i + 1)));
        M.clear(side).append(dots,
          h('div', { class: 'big' }, texts[step]),
          h('div', { class: 'u2-eq', html: step >= 3 ? 'a² − b² = <span class="p">(a + b)</span><span class="q">(a − b)</span>' : 'a² − b² = ?' }),
          h('div', { class: 'big', html: step >= 3 ? `${a}² − ${b}² = ${a + b} × ${a - b} = <b>${a * a - b * b}</b> cm²` : `${a}² − ${b}² = ${a * a} − ${b * b} = <b>${a * a - b * b}</b> cm²` }));
      }
      const prev = M.btn('◀ 이전', () => { if (step > 0) { step--; draw(); } }, 'ghost');
      const next = M.btn('다음 ▶', () => { if (step < 3) { step++; draw(); } }, 'primary');
      const quick = h('div', { class: 'col', style: { gap: '6px' } });
      [[45, 35], [52, 48], [101, 99], [75, 25]].forEach(([x, y]) => {
        const out = h('b', { style: { minWidth: '120px' } });
        quick.append(h('div', { class: 'ctrls', style: { margin: 0 } }, h('span', { class: 'big' }, `${x}² − ${y}²`), M.btn('비법으로', () => { out.innerHTML = `= ${x + y} × ${x - y} = ${x * x - y * y}`; }, 'sm'), out));
      });
      el.append(h('div', { class: 'row' },
        h('div', { class: 'svgbox', style: { flex: '1 1 460px', maxWidth: '660px' } }, svg),
        h('div', { class: 'col' }, side, h('div', { class: 'ctrls' }, prev, next), sa.el, sb.el,
          h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '사장님처럼 빠르게'), quick))));
      draw();
    },
  });

  /* ───────── 7. 보스 퀴즈 ───────── */
  M.reg('u2a7', {
    unit: U, sec: 5, page: 75, kind: 'quiz', title: 'Ⅱ단원 보스 퀴즈',
    scene: { icon: '🏆', tag: '단원 마무리', html: '텃밭, 광장, 문구점, 조경 현장, 포장 가게, 액자 가게에서 만난 공식들을 다시 꺼내 볼 시간이에요.', q: '생활 속 장면에 숨은 식을 알아볼 수 있을까?' },
    mount(el) {
      el.append(M.quiz([
        { q: '[운동장] 한 변이 x m인 정사각형 운동장의 가로를 3 m 늘리고 세로를 5 m 줄였어요. 새 운동장의 넓이는?', choices: ['x² − 2x − 15', 'x² + 2x − 15', 'x² − 8x − 15', 'x² − 15'], a: 0, ex: '(x + 3)(x − 5) = x² + (3 − 5)x + 3 × (−5) = x² − 2x − 15' },
        { q: '[타일] 한 변이 2a cm인 정사각형 타일을 가로, 세로 모두 b cm씩 키운 정사각형 타일의 넓이는?', choices: ['4a² + b²', '4a² + 2ab + b²', '4a² + 4ab + b²', '2a² + 4ab + b²'], a: 2, ex: '(2a + b)² = (2a)² + 2 × 2a × b + b² = 4a² + 4ab + b². 띠 두 개(2 × 2ab)를 잊지 마세요.' },
        { q: '[문구점] 102원짜리 지우개 98개의 값을 곱셈 공식으로 계산하면?', choices: ['9996원', '10004원', '9604원', '10096원'], a: 0, ex: '(100 + 2)(100 − 2) = 100² − 2² = 10000 − 4 = 9996' },
        { q: '[조경] 큰 블록 1개, 긴 블록 7개, 작은 블록 12개를 모두 써서 만든 직사각형 화단의 가로와 세로는?', choices: ['(x + 2)(x + 6)', '(x + 3)(x + 4)', '(x + 1)(x + 12)', '(x − 3)(x − 4)'], a: 1, ex: '곱해서 12, 더해서 7인 두 수는 3과 4 → x² + 7x + 12 = (x + 3)(x + 4)' },
        { q: '[광장] 넓이가 x² + □x + 25 m²인 땅이 정사각형이 되려면 □ 안의 양수는?', choices: ['5', '10', '25', '50'], a: 1, ex: '(x + 5)² = x² + 10x + 25. 한 변 x + 5인 정사각형이에요.' },
        { q: '[액자] 한 변이 7x cm인 정사각형 액자에 한 변이 1 cm인 스티커 사진을 붙였어요. 남는 부분의 넓이 49x² − 1을 인수분해하면?', choices: ['(7x − 1)²', '(49x + 1)(x − 1)', '(7x + 1)(7x − 1)', '7x(7x − 1)'], a: 2, ex: '(7x)² − 1² = (7x + 1)(7x − 1)' },
        { q: '[포장] 넓이가 2x² − x − 3인 포장지의 가로, 세로를 일차식으로 나타내면?', choices: ['(2x − 3)(x + 1)', '(2x + 3)(x − 1)', '(2x + 1)(x − 3)', '(x − 3)(x + 1)'], a: 0, ex: '(2x − 3)(x + 1) = 2x² + 2x − 3x − 3 = 2x² − x − 3' },
        { q: '[액자] 한 변 51 cm 액자에 한 변 49 cm 사진을 넣었을 때 매트 넓이 51² − 49²은?', choices: ['4 cm²', '100 cm²', '200 cm²', '400 cm²'], a: 2, ex: '(51 + 49)(51 − 49) = 100 × 2 = 200' },
      ]));
    },
  });
})();
