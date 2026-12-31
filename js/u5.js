/* Ⅴ. 삼각비 : 생활 속 장면에서 삼각비를 발견하는 활동 */
(function () {
  const { h, s, r, fr } = M;
  const U = 'u5';
  const C1 = '#d23f3a', C2 = '#2a62d4', C3 = '#11895c', C4 = '#7a4ff0', INK = '#112135', SUB = '#587186';
  const sin = (d) => Math.sin(M.rad(d)), cos = (d) => Math.cos(M.rad(d)), tan = (d) => Math.tan(M.rad(d));
  const f2 = (v) => (+v).toFixed(2), f4 = (v) => (+v).toFixed(4);
  /* SVG 글자 */
  const T = (svg, x, y, t, o = {}) => svg.append(s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 20, 'font-weight': o.w || 800, fill: o.c || INK, text: t }));

  M.addCss('u5', `
    .u5-tw { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
    .u5-tw .tbl { min-width: 0; }
    .u5-log td, .u5-log th { font-size: 1rem; padding: 5px 8px; white-space: nowrap; }
    .u5-log td.same { background: #e5f6ec; color: #0b7a50; font-weight: 800; }
    .u5-read { display: grid; gap: 8px; }
    .u5-read .rr { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 8px 14px; font-size: 1.15rem; }
    .u5-read .rr b { font-size: 1.45rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .u5-read .rr span { min-width: 0; }
    .u5-find { background: #eaf6fe; border: 2px solid #97ccfe; border-radius: 14px; padding: 12px 16px; font-size: 1.15rem; animation: fadein .4s; }
    .u5-find b { color: #0e6aaa; }
    .u5-pass { display: inline-block; padding: 3px 12px; border-radius: 999px; font-weight: 800; font-size: 1rem; }
    .u5-pass.ok { background: #dcf3e6; color: #0b7a50; }
    .u5-pass.no { background: #fde2dc; color: #b8321f; }
    .u5-pass.mid { background: #e4f3fe; color: #0e6aaa; }
    .u5-mini { background: #fdfdfd; border: 1px solid var(--line); border-radius: 12px; }
    @media (max-width: 640px) {
      .u5-tw .ttable td.cell { min-width: 52px; height: 48px; font-size: 1rem; }
      .u5-tw .ttable th { font-size: 1rem; padding: 4px; }
      .u5-tw .ttable th.big { font-size: 1.05rem; }
      .u5-read .rr { font-size: 1rem; } .u5-read .rr b { font-size: 1.2rem; }
      .u5-pal .ncard { min-width: 64px; padding: 10px 8px; font-size: 1.2rem; }
    }
  `);

  /* 1. 휠체어 경사로 설계실 : 각이 같으면 비가 같다 → sin, cos, tan */
  M.reg('u5a1', {
    unit: U, sec: 0, page: 150, kind: 'op', title: '경사로 설계실: 길이를 바꿔도 변하지 않는 것',
    scene: { icon: '♿', tag: '학교 현관 경사로', html: '현관 계단 옆에 휠체어 경사로를 놓으려고 해요. 안전 기준은 <b>높이 1 m 오를 때 수평으로 12 m 이상</b> 가는 것. 공간에 맞춰 경사로 길이를 늘였다 줄였다 해 봐요.', q: '경사로 길이를 바꿔도 그대로인 것은 무엇이고, 무엇이 그것을 바꿀까?' },
    concept: `<p>∠C = 90°인 직각삼각형 ABC에서 ∠A에 대하여</p><p class="eq"><span style="color:${C1}">sin A</span> = ${fr('높이 BC', '빗변 AB')}, &nbsp;<span style="color:${C2}">cos A</span> = ${fr('밑변 AC', '빗변 AB')}, &nbsp;<span style="color:${C4}">tan A</span> = ${fr('높이 BC', '밑변 AC')}</p><p>경사로를 길게 만들든 짧게 만들든 <b>기울어진 각이 같으면 세 비의 값은 같았어요</b>(닮은 삼각형). 그래서 각마다 정해진 값, 즉 <b>삼각비</b>가 생겨요.</p><p>경사로 기준 "1 : 12"는 결국 <b>tan A ≤ ${fr(1, 12)}</b>라는 뜻이에요.</p>`,
    mount(el) {
      let A = 4.7, L = 6;
      const log = [];
      const svg = M.svg(780, 420);
      const read = h('div', { class: 'u5-read' });
      const logBox = h('div', { class: 'u5-tw' });
      const find = h('div');
      const slA = M.slider({ label: '기울어진 각', min: 2, max: 40, step: 0.1, value: A, fmt: (v) => M.num(v, 1) + '°', onInput: (v) => { A = v; draw(); } });
      const slL = M.slider({ label: '경사로 길이', min: 2, max: 12, step: 0.5, value: L, fmt: (v) => M.num(v, 1) + ' m', onInput: (v) => { L = v; draw(); } });
      /* 배경과 사람은 한 번만 만들고, 경사로만 다시 그린다 */
      const A0 = M.art, bg = s('g'), dyn = s('g'), who = s('g'), lab = s('g'); svg.append(bg, dyn, who, lab);
      who.append(A0.wheelchair(A0.PEOPLE.minjun({ pose: 'sit', look: .7, face: 'happy', shadow: false }), 92));
      let bgH = 0;
      const L2 = (x, y, t, o = {}) => lab.append(s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 20, 'font-weight': 800, fill: o.c || INK, text: t, stroke: '#fff', 'stroke-width': 6, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }));
      function draw() {
        M.clear(dyn); M.clear(lab);
        const k = Math.min(620 / (12 * cos(A)), 300 / (12 * sin(A)));
        const VH = Math.max(290, Math.round(12 * sin(A) * k + 150)), ox = 50, oy = VH - 54;
        if (bgH !== VH) { bgH = VH; svg.setAttribute('viewBox', '0 0 780 ' + VH); M.clear(bg).append(A0.scene('school', { w: 780, h: VH, ground: oy - 11, seed: 4, clouds: 3, trees: 3 }), s('path', { d: `M0,${oy - 11} H780 V${VH} H0 Z`, fill: A0.mat.stone('#cfd9e1') }), s('rect', { x: 0, y: oy, width: 780, height: VH - oy, fill: M.d3.face('#b4c5d3'), opacity: .72 }), s('line', { x1: 0, y1: oy + .5, x2: 780, y2: oy + .5, stroke: '#fff', 'stroke-width': 2, opacity: .7 })); }
        const w = L * cos(A), hh = L * sin(A), bx = ox + w * k, by = oy - hh * k, DX = 18, DY = -11; /* 깊이: 비스듬히 뒤로 */
        /* 현관 건물 */
        const wt = Math.min(by - 112, oy - 150), wx0 = bx + 96;
        dyn.append(M.d3.shadow(wx0 + 60, oy + 5, 74, 9, .3),
          s('rect', { x: wx0, y: wt, width: 104, height: oy - wt, fill: A0.mat.brick('#d98a6c'), filter: 'url(#jm-sh)' }), s('path', { d: `M${wx0 + 104},${wt} l${DX},${DY} V${oy + DY} l${-DX},${-DY} Z`, fill: '#a35f48' }),
          s('path', { d: `M${wx0 - 12},${wt} l${DX},${DY} h128 l${-DX},${-DY} Z`, fill: '#f4f8fb' }), s('rect', { x: wx0 - 12, y: wt, width: 128, height: 12, rx: 2, fill: M.d3.face('#dfe9f1'), filter: 'url(#jm-sh)' }),
          s('rect', { x: wx0 + 28, y: by - 82, width: 48, height: 76, rx: 4, fill: M.d3.face('#ffffff') }), s('rect', { x: wx0 + 33, y: by - 77, width: 38, height: 71, rx: 2, fill: A0.mat.glass('#7cc3ea') }), s('path', { d: `M${wx0 + 52},${by - 77} v71`, stroke: '#fff', 'stroke-width': 3 }), s('circle', { cx: wx0 + 57, cy: by - 40, r: 2.6, fill: '#51677b', 'data-d3': 1 }));
        /* 계단 */
        const n = Math.max(1, Math.min(4, Math.ceil((oy - by) / 16))), sh = (oy - by) / n;
        for (let i = n - 1; i >= 0; i--) { const x1 = bx + 96 + i * 22 * (i ? 1 : 0), y0 = by + sh * i; if (i) dyn.append(s('path', { d: `M${bx},${y0} l${DX},${DY} H${x1 + DX} l${-DX},${-DY} Z`, fill: '#f3f8fc' }), s('rect', { x: bx, y: y0, width: x1 - bx, height: oy - y0, fill: M.d3.face('#c2d2df') })); }
        dyn.append(s('path', { d: `M${bx},${by} l${DX},${DY} h200 l${-DX},${-DY} Z`, fill: '#f8fbfd' }), s('rect', { x: bx, y: by, width: 200, height: Math.max(7, oy - by), fill: M.d3.face('#c9d7e2') }), s('path', { d: `M${bx},${by + .8} h200`, stroke: '#fff', 'stroke-width': 1.8 }));
        /* 가장 긴 경사로(12 m)의 윤곽: 닮음 */
        const mx = ox + 12 * cos(A) * k, my = oy - 12 * sin(A) * k; dyn.append(s('path', { d: `M${ox},${oy} L${mx},${oy} L${mx},${my} Z`, fill: '#fff', 'fill-opacity': .16, stroke: '#4d7796', 'stroke-width': 2.2, 'stroke-dasharray': '7 7' }));
        /* 경사로: 금속 미끄럼 방지판 + 나무 옆면 */
        dyn.append(M.d3.shadow((ox + bx) / 2 + 12, oy + 5, (bx - ox) / 2 + 12, 7, .3), s('path', { d: `M${ox},${oy} L${bx},${by} l${DX},${DY} L${ox + DX},${oy + DY} Z`, fill: A0.mat.metal('#c3d2df'), stroke: '#8ba1b4', 'stroke-width': 1 }));
        const nq = Math.max(4, Math.round((bx - ox) / 26)); for (let q = 1; q < nq; q++) { const xq = ox + (bx - ox) * q / nq, yq = oy + (by - oy) * q / nq; dyn.append(s('line', { x1: xq + 2, y1: yq - 1, x2: xq + DX - 2, y2: yq + DY + 1, stroke: '#7d94a8', 'stroke-width': 1.6, opacity: .7 })); }
        dyn.append(s('path', { d: `M${ox},${oy} L${bx},${oy} L${bx},${by} Z`, fill: '#eaf3fa' }), s('path', { d: `M${ox},${oy} L${bx},${oy} L${bx},${by} Z`, fill: A0.mat.wood('#dcb788'), opacity: .55 }),
          s('line', { x1: ox, y1: oy, x2: bx, y2: oy, stroke: C2, 'stroke-width': 6, 'stroke-linecap': 'round' }), s('line', { x1: bx, y1: oy, x2: bx, y2: by, stroke: C1, 'stroke-width': 6, 'stroke-linecap': 'round' }), s('line', { x1: ox, y1: oy, x2: bx, y2: by, stroke: C3, 'stroke-width': 8, 'stroke-linecap': 'round' }), s('line', { x1: ox + 3, y1: oy - 2.5, x2: bx - 2, y2: by - 2, stroke: '#fff', 'stroke-width': 1.8, opacity: .5, 'stroke-linecap': 'round' }));
        const q = Math.min(14, (oy - by) * .6); dyn.append(s('path', { d: `M${bx - q},${oy} v${-q} h${q}`, fill: 'none', stroke: INK, 'stroke-width': 2 }), s('path', { d: M.arcPath(ox, oy, 74, 0, A), fill: 'none', stroke: INK, 'stroke-width': 2.6 }));
        const t = Math.min(.62, 1 - 46 / Math.max(80, bx - ox)); who.setAttribute('transform', `translate(${ox + (bx - ox) * t + 8},${oy + (by - oy) * t - 5}) rotate(${-A})`);
        L2(ox + 82, A > 12 ? oy - 8 : oy + 26, M.num(A, 1) + '°', { a: 'start', sz: 19 });
        const low = oy - by <= 70, short = bx - ox < 290; if (short && low) L2(bx + 150, oy + 26, `수평 거리 ${f2(w)} m`, { c: C2, a: 'start' }); else L2(Math.max(ox + 210, (ox + bx) / 2 + 40), oy + 40, `수평 거리 ${f2(w)} m`, { c: C2 });
        if (oy - by > 70) L2(bx + 12, (oy + by) / 2 + 24, `높이 ${f2(hh)} m`, { c: C1, a: 'start', sz: 19 }); else L2(bx > 620 ? bx + 4 : bx + 14, oy + 26, `높이 ${f2(hh)} m`, { c: C1, a: bx > 620 ? 'end' : 'start', sz: 19 });
        const lx = ox + (bx - ox) * (t - .3), ly = oy + (by - oy) * (t - .3); if (bx - ox < 330) L2(ox + (bx - ox) * t + 10, oy + (by - oy) * t - 108, `경사로 ${M.num(L, 1)} m`, { c: C3 }); else L2(Math.max(ox + 96, lx), ly - 26, `경사로 ${M.num(L, 1)} m`, { c: C3, a: A > 14 ? 'end' : 'middle' });
        const tv = hh / w, ok = tv <= 1 / 12 + 1e-9;
        M.clear(read).append(
          h('div', { class: 'rr' }, h('span', { html: `<span style="color:${C1}">높이</span> ÷ <span style="color:${C3}">경사로</span>` }), h('b', null, f4(hh / L))),
          h('div', { class: 'rr' }, h('span', { html: `<span style="color:${C2}">수평</span> ÷ <span style="color:${C3}">경사로</span>` }), h('b', null, f4(w / L))),
          h('div', { class: 'rr' }, h('span', { html: `<span style="color:${C1}">높이</span> ÷ <span style="color:${C2}">수평</span>` }), h('b', null, f4(tv))),
          h('div', null, h('span', { class: 'u5-pass ' + (ok ? 'ok' : 'no') }, ok ? '안전 기준 통과 (1 : 12 이하)' : '너무 가팔라요 (기준 1 : 12 초과)')));
      }
      function drawLog() {
        M.clear(logBox);
        if (!log.length) { logBox.append(M.info('<b>① 각은 그대로</b> 두고 길이만 바꿔 가며 <b>기록</b>을 3번 눌러 보세요. <b>② 그다음</b> 각을 바꿔서 또 기록해요.')); M.clear(find); return; }
        const same = (key) => log.length > 1 && log.every((x) => x.A === log[0].A) && log.every((x) => f4(x[key]) === f4(log[0][key]));
        const allSameA = log.length > 1 && log.every((x) => x.A === log[0].A);
        logBox.append(h('table', { class: 'tbl u5-log' },
          h('tr', null, h('th', null, '각'), h('th', null, '경사로'), h('th', null, '높이'), h('th', null, '수평'), h('th', { html: `<span style="color:${C1}">높이</span>/경사로` }), h('th', { html: `<span style="color:${C2}">수평</span>/경사로` }), h('th', { html: '높이/수평' })),
          log.map((x) => h('tr', null, h('td', null, M.num(x.A, 1) + '°'), h('td', null, M.num(x.L, 1)), h('td', null, f2(x.h)), h('td', null, f2(x.w)),
            h('td', { class: same('s') ? 'same' : '' }, f4(x.s)), h('td', { class: same('c') ? 'same' : '' }, f4(x.c)), h('td', { class: same('t') ? 'same' : '' }, f4(x.t))))));
        M.clear(find);
        const Ls = new Set(log.map((x) => x.L));
        if (allSameA && Ls.size >= 2) find.append(h('div', { class: 'u5-find', html: `발견! 경사로 길이가 달라도 <b>각이 ${M.num(log[0].A, 1)}°로 같으면 세 비는 똑같아요.</b> 이 비에 이름을 붙여요. <span style="color:${C1}"><b>sin ${M.num(log[0].A, 1)}°</b></span> = ${f4(log[0].s)}, <span style="color:${C2}"><b>cos</b></span> = ${f4(log[0].c)}, <span style="color:${C4}"><b>tan</b></span> = ${f4(log[0].t)}` }));
        else if (!allSameA && log.length > 1) find.append(h('div', { class: 'u5-find', html: '각을 바꾸니 비가 달라졌죠? 비를 바꾸는 건 <b>길이가 아니라 각</b>이에요.' }));
      }
      el.append(h('div', { class: 'svgbox' }, svg),
        h('div', { class: 'row', style: { marginTop: '12px' } },
          h('div', { class: 'col' }, slA.el, slL.el,
            h('div', { class: 'ctrls' },
              M.btn('기준에 맞는 각 (4.7°)', () => { A = 4.7; slA.set(A); draw(); }, 'sm'),
              M.btn('이 경사로 기록', () => { if (log.length >= 7) log.shift(); log.push({ A, L, h: L * sin(A), w: L * cos(A), s: sin(A), c: cos(A), t: tan(A) }); drawLog(); }, 'primary'),
              M.btn('기록 지우기', () => { log.length = 0; drawLog(); }, 'sm'))),
          h('div', { class: 'col' }, read)),
        h('div', { style: { marginTop: '12px' } }, logBox), find);
      draw(); drawLog();
    },
  });

  const ART = M.art;
  /* 흰 테두리를 두른 글자 */
  const lb = (x, y, t, o = {}) => s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 18, 'font-weight': 800, fill: o.c || INK, text: t, stroke: '#fff', 'stroke-width': o.sw || 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', 'pointer-events': 'none' });

  /* 2. 타일과 표지판에서 찾는 30°, 45°, 60° */
  M.reg('u5a2', {
    unit: U, sec: 1, page: 156, kind: 'game', title: '타일과 표지판으로 30°, 45°, 60° 표 채우기',
    scene: { icon: '✂', tag: '인테리어 가게', html: '한 변이 1인 <b>정사각형 타일</b>을 대각선으로 자르면 45° 조각이, 한 변이 2인 <b>정삼각형 양보 표지판</b>을 반으로 접으면 30°·60° 조각이 생겨요.', q: '조각의 세 변만 알면 30°, 45°, 60°의 삼각비를 모두 알아낼 수 있을까?' },
    concept: `<p><b>45°</b>: 한 변이 1인 정사각형을 대각선으로 자르면 세 변이 1, 1, ${r(2)}인 직각이등변삼각형</p><p><b>30°, 60°</b>: 한 변이 2인 정삼각형을 반으로 접으면 세 변이 1, ${r(3)}, 2인 직각삼각형</p>
      <div class="u5-tw"><table class="tbl"><tr><th></th><th>30°</th><th>45°</th><th>60°</th></tr><tr><th>sin</th><td>${fr(1, 2)}</td><td>${fr(r(2), 2)}</td><td>${fr(r(3), 2)}</td></tr><tr><th>cos</th><td>${fr(r(3), 2)}</td><td>${fr(r(2), 2)}</td><td>${fr(1, 2)}</td></tr><tr><th>tan</th><td>${fr(r(3), 3)}</td><td>1</td><td>${r(3)}</td></tr></table></div><p>sin 값은 커지고 cos 값은 같은 값들이 반대 순서로 놓여요.</p>`,
    mount(el) {
      let fig = 45, cut = false, sel = null;
      const figBox = h('div', { class: 'svgbox' });
      const cutBtn = M.btn('', () => { cut = !cut; drawFig(); }, 'primary');
      /* 두께 있는 판: 아래쪽 옆면(짙은 색)을 먼저 깔고 윗면을 올린다 */
      const slab = (d, top, edge, stroke, sw, extra = {}) => {
        const g = s('g', { filter: 'url(#jm-sh-lg)' });
        g.append(s('path', { d, fill: M.mixColor(edge, '#0b1a30', .25), transform: 'translate(5,8)', opacity: 1 }),
          s('path', { d, fill: edge, transform: 'translate(2.5,4)', opacity: 1 }),
          s('path', Object.assign({ d, fill: top, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }, extra)));
        return g;
      };
      function drawFig() {
        const svg = M.svg(520, 420);
        cutBtn.textContent = cut ? '↺ 다시 붙이기' : (fig === 45 ? '✂ 대각선으로 자르기' : '✂ 반으로 접어 자르기');
        if (fig === 45) {
          const o = [120, 360], k = 250;
          /* 인테리어 가게의 작업대 */
          svg.append(s('rect', { x: 0, y: 0, width: 520, height: 420, fill: ART.mat.wood('#ecd9bd') }), s('rect', { x: 0, y: 0, width: 520, height: 420, fill: 'url(#ja-vig)' }), s('rect', { x: 40, y: 54, width: 440, height: 352, rx: 14, fill: M.d3.face('#dff0ea'), filter: 'url(#jm-sh)' }));
          { let gd = ''; for (let q = 1; q < 11; q++) gd += `M${40 + q * 40},60 V400 `; for (let q = 1; q < 9; q++) gd += `M46,${54 + q * 39} H474 `; svg.append(s('path', { d: gd, stroke: '#a9d3c4', 'stroke-width': 1, opacity: .7 })); }
          svg.append(lb(260, 34, cut ? '잘라 낸 조각 (직각이등변삼각형)' : '한 변이 1인 정사각형 타일', { c: '#43586b', sz: 20 }));
          const other = slab(`M${o[0]},${o[1]} V${o[1] - k} H${o[0] + k} Z`, M.d3.face('#d6edfc'), '#8cb6d2', '#94bdd8', 3);
          other.style.transition = 'transform .6s, opacity .6s';
          svg.append(other);
          svg.append(slab(`M${o[0]},${o[1]} H${o[0] + k} V${o[1] - k} Z`, cut ? M.d3.face('#dfe8f8') : M.d3.face('#d6edfc'), cut ? '#8ea6d6' : '#8cb6d2', cut ? C2 : '#94bdd8', cut ? 4 : 3));
          if (!cut) svg.append(s('path', { d: `M${o[0] + 10},${o[1] - 14} V${o[1] - k + 10} h${k - 20}`, stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none', opacity: .85 }), s('path', { d: `M${o[0] + 30},${o[1] - k + 26} h70 L${o[0] + 26},${o[1] - k + 100} z`, fill: '#fff', opacity: .28 }));
          if (!cut) svg.append(s('line', { x1: o[0], y1: o[1], x2: o[0] + k, y2: o[1] - k, stroke: C1, 'stroke-width': 3, 'stroke-dasharray': '10 7' }));
          T(svg, o[0] + k / 2, o[1] + 32, '1', { c: C2, sz: 24 }); T(svg, o[0] + k + 22, o[1] - k / 2, '1', { c: C1, sz: 24 });
          if (cut) {
            requestAnimationFrame(() => requestAnimationFrame(() => { other.style.transform = 'translate(-60px,-30px)'; other.style.opacity = '.35'; }));
            T(svg, o[0] + k / 2 - 26, o[1] - k / 2 - 8, '√2', { c: C3, sz: 28, a: 'end' });
            T(svg, o[0] + k - 10, o[1] - 46, '대각선 = √(1² + 1²) = √2', { c: C3, sz: 16, a: 'end' });
            svg.append(s('path', { d: M.arcPath(o[0], o[1], 48, 0, 45), fill: 'none', stroke: INK, 'stroke-width': 2 }));
            T(svg, o[0] + 72, o[1] - 12, '45°', { sz: 18 });
            T(svg, o[0] + k - 26, o[1] - k + 66, '45°', { sz: 18 });
            svg.append(s('path', { d: `M${o[0] + k - 20},${o[1]} V${o[1] - 20} H${o[0] + k}`, fill: 'none', stroke: INK, 'stroke-width': 2 }));
          }
        } else {
          const b = [100, 370], k = 320, hg = k * Math.sqrt(3) / 2;
          if (!cut) { /* 길가 풍경과 표지판 기둥 (뒤) */
            const seoa = ART.PEOPLE.seoa({ h: 128, pose: 'think', look: .7 }); seoa.setAttribute('transform', 'translate(52,408)');
            svg.append(ART.scene('city', { w: 520, h: 420, ground: 366, seed: 4, clouds: 2 }), s('rect', { x: 0, y: 366, width: 520, height: 7, fill: '#fff', opacity: .6 }), ART.shadow(b[0] + k / 2 + 4, 412, 30), seoa);
            svg.append(s('rect', { x: b[0] + k / 2 - 7, y: b[1] - hg / 2, width: 14, height: 420 - (b[1] - hg / 2), fill: M.d3.cyl('#9aa5ae'), opacity: 1 }));
          } else svg.append(s('rect', { x: 0, y: 0, width: 520, height: 420, fill: ART.mat.wood('#ecd9bd') }), s('rect', { x: 0, y: 0, width: 520, height: 420, fill: 'url(#ja-vig)' }), s('rect', { x: 40, y: 50, width: 460, height: 362, rx: 14, fill: M.d3.face('#dff0ea'), filter: 'url(#jm-sh)' }));
          svg.append(lb(260, 34, cut ? '반으로 접은 조각 (30°, 60°, 90°)' : '한 변이 2인 정삼각형 양보 표지판', { c: '#43586b', sz: 20 }));
          const other = slab(`M${b[0] + k / 2},${b[1]} H${b[0] + k} L${b[0] + k / 2},${b[1] - hg} Z`, M.d3.face('#fff1ec'), '#c98f84', C1, 3);
          other.style.transition = 'transform .6s, opacity .6s';
          svg.append(other);
          svg.append(slab(`M${b[0]},${b[1]} H${b[0] + k / 2} V${b[1] - hg} Z`, cut ? M.d3.face('#dfe8f8') : M.d3.face('#fff1ec'), cut ? '#8ea6d6' : '#c98f84', cut ? C2 : C1, cut ? 4 : 3));
          if (!cut) {
            /* 양각 테두리: 붉은 띠 + 안쪽 밝은 선 */
            svg.append(s('path', { d: `M${b[0] + 10},${b[1] - 6} H${b[0] + k - 10} L${b[0] + k / 2},${b[1] - hg + 14} Z`, fill: 'none', stroke: C1, 'stroke-width': 12, 'stroke-linejoin': 'round', opacity: .85 }));
            svg.append(s('path', { d: `M${b[0] + 22},${b[1] - 13} H${b[0] + k - 22} L${b[0] + k / 2},${b[1] - hg + 30} Z`, fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-linejoin': 'round', opacity: .9 }));
            svg.append(s('line', { x1: b[0] + k / 2, y1: b[1], x2: b[0] + k / 2, y2: b[1] - hg, stroke: C1, 'stroke-width': 3, 'stroke-dasharray': '10 7' }));
            T(svg, b[0] + k / 2, b[1] - hg / 3, '양보', { c: C1, sz: 30 });
            svg.append(lb(b[0] + k / 2 + 40, b[1] + 34, '2', { c: C2, sz: 26 }));
          } else {
            requestAnimationFrame(() => requestAnimationFrame(() => { other.style.transform = 'translate(60px,0)'; other.style.opacity = '.3'; }));
            T(svg, b[0] + k / 4, b[1] + 32, '1', { c: C2, sz: 24 });
            T(svg, b[0] + k / 2 + 14, b[1] - hg / 2, '√3', { c: C1, sz: 28, a: 'start' });
            T(svg, b[0] + k / 4 - 26, b[1] - hg / 2 - 6, '2', { c: C3, sz: 28 });
            T(svg, b[0] + k / 2 + 14, b[1] - hg / 2 + 32, '높이 = √(2² − 1²)', { c: C1, sz: 16, a: 'start' });
            svg.append(s('path', { d: M.arcPath(b[0], b[1], 40, 0, 60), fill: 'none', stroke: INK, 'stroke-width': 2 }));
            T(svg, b[0] + 56, b[1] - 16, '60°', { sz: 18 });
            T(svg, b[0] + k / 2 - 20, b[1] - hg + 80, '30°', { sz: 18 });
            svg.append(s('path', { d: `M${b[0] + k / 2 - 18},${b[1]} V${b[1] - 18} H${b[0] + k / 2}`, fill: 'none', stroke: INK, 'stroke-width': 2 }));
          }
        }
        M.clear(figBox).append(svg);
      }
      const V = { h: fr(1, 2), r2: fr(r(2), 2), r3: fr(r(3), 2), t3: fr(r(3), 3), one: '1', s3: r(3) };
      const ans = { sin: { 30: 'h', 45: 'r2', 60: 'r3' }, cos: { 30: 'r3', 45: 'r2', 60: 'h' }, tan: { 30: 't3', 45: 'one', 60: 's3' } };
      const filled = {};
      const table = h('table', { class: 'tbl ttable' });
      const palette = h('div', { class: 'cards u5-pal' });
      const msg = h('div', { class: 'big', style: { minHeight: '40px' } }, '먼저 조각을 잘라 세 변을 알아낸 뒤, 빈칸을 눌러 값을 골라요.');
      function drawTable() {
        M.clear(table).append(h('tr', null, h('th', null, ''), ...[30, 45, 60].map((d) => h('th', { class: 'big' }, d + '°'))));
        ['sin', 'cos', 'tan'].forEach((f) => {
          table.append(h('tr', null, h('th', { class: 'big' }, f), ...[30, 45, 60].map((d) => {
            const key = f + d, done = filled[key];
            return h('td', { class: 'cell' + (done ? ' ok' : '') + (sel === key ? ' sel' : ''), html: done ? V[ans[f][d]] : '?', onclick: () => {
              if (done) return;
              sel = key;
              const want = d === 45 ? 45 : 30;
              if (fig !== want || !cut) msg.innerHTML = `<b>${f} ${d}°</b> → ${d === 45 ? '타일' : '표지판'} 조각을 ${cut && fig === want ? '' : '잘라서 '}보세요.`;
              else msg.innerHTML = `<b>${f} ${d}°</b>의 값은? (조각의 변을 보며 ${f === 'sin' ? '높이 ÷ 빗변' : f === 'cos' ? '밑변 ÷ 빗변' : '높이 ÷ 밑변'})`;
              drawTable();
            } });
          })));
        });
      }
      Object.entries(V).forEach(([k, html]) => palette.append(h('button', { class: 'ncard', html, onclick: (e) => {
        if (!sel) { M.cheer('빈칸부터!', 'info'); return; }
        const f = sel.slice(0, 3), d = sel.slice(3);
        if (ans[f][d] === k) { filled[sel] = true; sel = null; const n = Object.keys(filled).length; M.cheer(n === 9 ? '표 완성!' : '정답!'); { const sv = figBox.querySelector('svg'); if (sv && n === 9) { ART.win(sv, 260, 200); ART.burst(sv, 260, 120, { kind: 'confetti', n: 26, spread: 190 }); } } msg.textContent = n === 9 ? '표 완성! sin과 cos 줄에서 어떤 규칙이 보이나요?' : '좋아요! 다음 칸을 골라요.'; }
        else { M.shake(e.currentTarget); M.cheer('조각의 변의 길이를 보세요', 'bad'); }
        drawTable();
      } })));
      el.append(h('div', { class: 'row' },
        h('div', { class: 'col', style: { flex: '1 1 380px' } },
          M.seg([{ label: '정사각형 타일 (45°)', value: 45 }, { label: '양보 표지판 (30°, 60°)', value: 30 }], fig, (v) => { fig = v; cut = false; drawFig(); }),
          figBox, h('div', { class: 'ctrls' }, cutBtn)),
        h('div', { class: 'col' }, h('div', { class: 'u5-tw' }, table), msg, palette, M.btn('표 비우기', () => { for (const k in filled) delete filled[k]; sel = null; drawTable(); }, 'ghost'))));
      drawFig(); drawTable();
    },
  });

  /* 3. 대관람차 곤돌라의 높이 : 반지름 1 → sin, cos, tan이 길이로 보인다 */
  M.reg('u5a3', {
    unit: U, sec: 2, page: 160, kind: 'op', title: '대관람차 곤돌라로 읽는 삼각비',
    scene: { icon: '🎡', tag: '놀이공원 대관람차', html: '중심에서 곤돌라까지 <b>반지름을 1</b>이라고 해요. 곤돌라가 돌아 올라갈 때 중심보다 얼마나 높은지, 옆으로 얼마나 떨어져 있는지 읽어 봐요. 오른쪽 끝에는 중심에서 1만큼 떨어진 <b>안전 기둥</b>이 서 있어요.', q: '반지름이 1이면 sin, cos, tan 값이 어떤 길이로 바로 보일까?' },
    concept: `<p>반지름이 1인 사분원에서 중심각이 x일 때</p><ul><li><span style="color:${C1}"><b>sin x</b></span> = 곤돌라의 높이 PH (빗변이 1이니까 ${fr('PH', '1')})</li><li><span style="color:${C2}"><b>cos x</b></span> = 중심에서 옆으로 떨어진 거리 OH</li><li><span style="color:${C4}"><b>tan x</b></span> = 중심에서 곤돌라 쪽으로 쏜 빛이 안전 기둥에 닿는 높이 AT (밑변이 1)</li></ul><p>x가 커지면 sin, tan은 커지고 cos는 작아져요. sin 0° = 0, cos 0° = 1, sin 90° = 1, cos 90° = 0이고, tan 90°는 빛이 기둥과 평행해져서 정할 수 없어요. 교과서 뒤의 <b>삼각비의 표</b>는 이 길이들을 재어 정리한 것이에요.</p>`,
    mount(el) {
      let th = 40, lastTh = 40;
      const OX = 70, OY = 500, R = 400;
      const svg = M.svg(640, 560);
      const layer = s('g');
      const handle = s('circle', { r: 18, class: 'handle', stroke: INK, fill: '#fff' });
      /* 놀이공원 풍경: 눈금을 읽기 쉽게 옅게 깐다 */
      svg.append(ART.scene('field', { w: 640, h: 560, ground: OY + 30, seed: 11, trees: 4, clouds: 3 }), s('rect', { x: 0, y: 0, width: 640, height: OY + 30, fill: '#fff', opacity: .42 }));
      /* 뒤쪽 바퀴 테 (깊이) */
      const BDX = 14, BDY = -9;
      svg.append(s('circle', { cx: OX + BDX, cy: OY + BDY, r: R, fill: 'none', stroke: '#94bdd9', 'stroke-width': 5 }));
      for (let a = 0; a <= 90; a += 15) svg.append(s('line', { x1: OX + R * cos(a), y1: OY - R * sin(a), x2: OX + BDX + R * cos(a), y2: OY + BDY - R * sin(a), stroke: '#b58e5a', 'stroke-width': 3, 'stroke-linecap': 'round' }));

      /* 바큇살: 그늘 + 하이라이트 두 겹 */
      for (let a = 0; a <= 90; a += 15) {
        svg.append(s('line', { x1: OX, y1: OY, x2: OX + R * cos(a), y2: OY - R * sin(a), stroke: '#9ec0d8', 'stroke-width': 5, 'stroke-linecap': 'round' }));
        svg.append(s('line', { x1: OX - 1, y1: OY - 1.5, x2: OX + R * cos(a) - 1, y2: OY - R * sin(a) - 1.5, stroke: '#dbeefc', 'stroke-width': 1.6 }));
      }
      /* 앞쪽 바퀴 테: 금속 관 (짙은 테 + 밝은 선) */
      svg.append(s('circle', { cx: OX + 3, cy: OY + 5, r: R, fill: 'none', stroke: '#0f2340', 'stroke-width': 10, opacity: .16, 'data-d3': 1 }), s('circle', { cx: OX, cy: OY, r: R, fill: 'none', stroke: '#8f6a3a', 'stroke-width': 10 }));
      svg.append(s('circle', { cx: OX, cy: OY, r: R - 1.5, fill: 'none', stroke: '#d9b07a', 'stroke-width': 3.5 }));
      svg.append(s('circle', { cx: OX, cy: OY, r: R - 18, fill: 'none', stroke: '#a6cce6', 'stroke-width': 2 }));
      /* 안전 기둥: 원기둥 */
      svg.append(ART.shadow(OX + R + 2, OY + 40, 20));
      svg.append(s('rect', { x: OX + R - 6, y: 6, width: 12, height: OY + 34, fill: M.d3.cyl('#c9bcf5'), opacity: 1 }));
      svg.append(lb(OX + R + 12, 26, '안전 기둥', { c: C4, a: 'start', sz: 17 }));
      [0.2, 0.4, 0.6, 0.8, 1].forEach((t) => svg.append(lb(OX + t * R - (t === 1 ? 12 : 0), OY + 25, String(t), { c: '#43586b', sz: 16, sw: 4 }), lb(OX - 10, OY - t * R + 5, String(t), { c: '#43586b', sz: 16, a: 'end', sw: 4 })));
      /* 중심 축: 받침대 + 입체 원판 */
      svg.append(s('path', { d: `M${OX},${OY} L${OX - 34},${OY + 34} H${OX + 34} Z`, fill: M.d3.face('#a8875a'), opacity: 1 }));
      svg.append(s('circle', { cx: OX + 3, cy: OY - 2, r: 20, fill: '#6b4f2a', 'data-flat': 1 }));
      svg.append(s('circle', { cx: OX, cy: OY, r: 18, fill: M.d3.ball('#b8915a'), stroke: '#6b4f2a', 'stroke-width': 2, 'data-flat': 1 }));
      svg.append(s('circle', { cx: OX, cy: OY, r: 6, fill: M.d3.ball('#6b4f2a'), 'data-flat': 1 }));
      /* 지우가 탄 곤돌라: 한 번만 그리고 옮기기만 한다 */
      const gonG = s('g'), gon = s('g'), jiu = ART.PEOPLE.jiu({ h: 62, shadow: false, pose: 'hold' }), cid = 'u5g' + Math.random().toString(36).slice(2, 7), sit = s('g', { transform: 'translate(0,82)' }); sit.append(jiu); let top = false;
      gon.append(s('path', { d: 'M-24,30 L0,0 L24,30', stroke: '#6b8092', 'stroke-width': 4, fill: 'none', 'stroke-linejoin': 'round' }), s('path', { d: 'M-30,34 q30,-22 60,0 l6,-5 q-30,-22 -58,-3 z', fill: '#b9462f' }), s('path', { d: 'M-31,35 q31,-24 62,0 z', fill: M.d3.face('#ff8a72') }), s('rect', { x: -27, y: 34, width: 54, height: 46, rx: 6, fill: M.d3.face('#d9effb') }),
        s('clipPath', { id: cid }, s('rect', { x: -26, y: 15, width: 52, height: 64 })), s('g', { 'clip-path': `url(#${cid})` }, sit), s('path', { d: 'M27,58 l7,-5 v24 q0,6 -7,10 z', fill: '#a93d28' }), s('path', { d: 'M-30,58 h60 v18 q0,12 -12,12 h-36 q-12,0 -12,-12 z', fill: M.d3.face('#ef6a50') }), s('path', { d: 'M-26,62 h48', stroke: '#fff', 'stroke-width': 2.4, opacity: .6, 'stroke-linecap': 'round' }), s('path', { d: 'M-27,34 v26 M27,34 v26', stroke: '#c9462f', 'stroke-width': 3.4 }));
      gonG.append(gon); svg.append(layer, gonG, handle);
      /* 단추를 누르면 바퀴가 천천히 돌아간다 */
      let stopG = null; const turn = (d) => { if (stopG) stopG(); const o = th; sl.set(d); stopG = ART.tween(Math.min(1100, 260 + Math.abs(d - o) * 12), (t) => { th = t >= 1 ? d : Math.round(o + (d - o) * t); draw(t < 1); }, 'inout', () => { stopG = null; }); };
      /* 오른쪽: 높이 기록 그래프 */
      const mini = M.svg(320, 190, 'u5-mini');
      const seen = new Map();
      const read = h('div', { class: 'u5-read' });
      const sl = M.slider({ label: '회전한 각 x', min: 0, max: 90, value: th, fmt: (v) => v + '°', onInput: (v) => { if (stopG) { stopG(); stopG = null; } th = v; draw(); } });
      function drawMini() {
        M.clear(mini);
        const X = (d) => 30 + d / 90 * 270, Y = (v) => 165 - v * 140;
        mini.append(s('line', { x1: 30, y1: 165, x2: 305, y2: 165, stroke: '#6c859a', 'stroke-width': 1.5 }), s('line', { x1: 30, y1: 15, x2: 30, y2: 165, stroke: '#6c859a', 'stroke-width': 1.5 }));
        [0, 30, 60, 90].forEach((d) => mini.append(s('text', { x: X(d), y: 184, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: SUB, text: d + '°' })));
        mini.append(s('text', { x: 24, y: Y(1) + 4, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: SUB, text: '1' }));
        seen.forEach((_, d) => { mini.append(s('circle', { cx: X(d), cy: Y(sin(d)), r: 3.5, fill: C1 }), s('circle', { cx: X(d), cy: Y(cos(d)), r: 3.5, fill: C2 })); });
        mini.append(s('line', { x1: X(th), y1: 15, x2: X(th), y2: 165, stroke: '#d9b166', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
        mini.append(s('text', { x: 46, y: 14, 'font-size': 15, 'font-weight': 800, fill: C1, text: '● 높이(sin)' }), s('text', { x: 150, y: 14, 'font-size': 15, 'font-weight': 800, fill: C2, text: '● 옆 거리(cos)' }));
      }
      function draw(moving) {
        if (moving !== true) seen.set(th, true);
        M.clear(layer);
        const px = OX + R * cos(th), py = OY - R * sin(th);
        if (th < 90) {
          const ty = OY - R * tan(th);
          layer.append(s('line', { x1: OX, y1: OY, x2: OX + R, y2: Math.max(ty, -400), stroke: '#f0b400', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }));
          layer.append(s('line', { x1: OX + R, y1: OY, x2: OX + R, y2: Math.max(ty, 0), stroke: C4, 'stroke-width': 8 }));
          if (ty > 24) { layer.append(lb(OX + R + 14, Math.max(52, ty + 6), 'T', { c: C4, a: 'start', sz: 20 }), lb(OX + R + 14, Math.max(ty + 34, (OY + ty) / 2, 80), `tan = ${f4(tan(th))}`, { c: C4, a: 'start', sz: 19 })); }
          else layer.append(lb(OX + R + 14, 60, `tan = ${f4(tan(th))} ↑`, { c: C4, a: 'start', sz: 19 }));
        }
        layer.append(lb(OX + R + 12, OY + 26, 'A', { a: 'start', sz: 20 }));
        layer.append(s('line', { x1: OX, y1: OY, x2: px, y2: py, stroke: C3, 'stroke-width': 5 }));
        layer.append(s('line', { x1: OX, y1: OY, x2: px, y2: OY, stroke: C2, 'stroke-width': 8 }));
        layer.append(s('line', { x1: px, y1: OY, x2: px, y2: py, stroke: C1, 'stroke-width': 8 }));
        if (th > 0 && th < 90) layer.append(s('path', { d: `M${px - 14},${OY} V${OY - 14} H${px}`, fill: 'none', stroke: INK, 'stroke-width': 2 }));
        layer.append(s('path', { d: M.arcPath(OX, OY, 50, 0, th), fill: 'none', stroke: INK, 'stroke-width': 2 }));
        layer.append(lb(OX + 60, OY - 12, th + '°', { a: 'start', sz: 20 }), lb(OX - 20, OY + 26, 'O', { sz: 20 }), lb(px, OY + 48, 'H', { sz: 20 }), lb((OX + px) / 2 - 14, (OY + py) / 2 - 10, '1', { c: C3, a: 'end', sz: 26 }));
        /* 곤돌라 */
        gonG.setAttribute('transform', `translate(${px.toFixed(1)},${py.toFixed(1)})`);
        jiu.face(th >= 80 ? 'happy' : th < 10 ? 'smile' : 'wow'); if (th === 90 && !top) ART.burst(svg, px + 30, py + 20, { kind: 'star', n: 12, spread: 90 }); top = th === 90;
        const sw = Math.max(-16, Math.min(16, -(th - lastTh) * 1.2)); lastTh = th;
        gon.style.transformOrigin = '0px 0px';
        if (Math.abs(sw) > .5 && !ART.quiet()) {
          gon.style.transition = 'none'; gon.style.transform = 'rotate(' + sw + 'deg)';
          requestAnimationFrame(() => requestAnimationFrame(() => { gon.style.transition = 'transform .9s cubic-bezier(.3,1.7,.5,1)'; gon.style.transform = 'rotate(0deg)'; }));
        }
        layer.append(lb(px + 24, py - 12, 'P', { a: 'start', sz: 20 }));
        handle.setAttribute('cx', px); handle.setAttribute('cy', py);
        M.clear(read).append(
          h('div', { class: 'rr' }, h('span', { html: `곤돌라 높이 PH = <span style="color:${C1}">sin ${th}°</span>` }), h('b', null, f4(sin(th)))),
          h('div', { class: 'rr' }, h('span', { html: `옆 거리 OH = <span style="color:${C2}">cos ${th}°</span>` }), h('b', null, f4(cos(th)))),
          h('div', { class: 'rr' }, h('span', { html: `기둥의 빛 AT = <span style="color:${C4}">tan ${th}°</span>` }), h('b', null, th === 90 ? '정할 수 없음' : f4(tan(th)))));
        drawMini();
      }
      M.drag(svg, handle, (pt) => {
        const ang = Math.round(M.deg(Math.atan2(OY - pt.y, pt.x - OX)));
        if (stopG) { stopG(); stopG = null; } th = Math.max(0, Math.min(90, ang)); sl.set(th); draw();
      });
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '660px' } }, svg),
        h('div', { class: 'col' }, h('div', { class: 'muted' }, '곤돌라를 끌어 돌리거나 슬라이더를 움직여요'), sl.el,
          h('div', { class: 'ctrls' }, ...[0, 30, 45, 60, 90].map((d) => M.btn(d + '°', () => turn(d), 'sm')), M.btn('점 지우기', () => { seen.clear(); draw(); }, 'sm ghost')),
          read, mini, M.info('곤돌라를 천천히 끝까지 돌려 보세요. 높이는 0 → 1, 옆 거리는 1 → 0으로 바뀌어요. 그래프에는 돌려 본 각마다 점이 찍혀요.'))));
      draw();
      return () => { if (stopG) stopG(); };
    },
  });

  /* 4. 올려다보고 높이 재기 */
  M.reg('u5a4', {
    unit: U, sec: 3, page: 166, kind: 'game', title: '각도기 앱으로 올려다보고 높이 재기',
    scene: { icon: '📐', tag: '운동장 측량 미션', html: '나무, 태극기 게양대, 학교 건물의 높이를 줄자로 잴 수는 없어요. 대신 <b>떨어진 거리</b>는 걸어서 재고, 스마트폰 각도기 앱으로 꼭대기를 <b>올려다본 각</b>을 재요.', q: '거리와 올려본각만으로 높이를 알아낼 수 있을까?' },
    concept: `<p>직접 잴 수 없는 높이도 <b>수평 거리</b>와 <b>올려본각</b>만 알면 구할 수 있어요. 눈높이에서 꼭대기까지는 직각삼각형의 높이니까</p><p class="eq">높이 = (거리) × tan(올려본각) + (눈높이)</p><p>경사로에서 발견한 "높이 ÷ 수평 = tan"을 거꾸로 쓴 거예요.</p>`,
    mount(el) {
      let m, th = 20, aimed = false, shown = false;
      const W = 920, H = 430, GY = 395, S = 17, OXp = 90;
      const svg = M.svg(W, H), bg = s('g'), dyn = s('g'), hero = ART.PEOPLE.haneul({ h: 38, pose: 'up', look: .8 }), hG = s('g', { transform: `translate(${OXp - 6},${GY + 2})` }), zoom = s('g'), zid = 'u5z' + Math.random().toString(36).slice(2, 7); hG.append(hero); svg.append(bg, dyn, hG, zoom); let won = false;
      /* 돋보기 창: 휴대폰 각도기로 꼭대기를 올려다보는 하늘이 */
      const zi = ART.PEOPLE.haneul({ h: 168, pose: 'hold', look: .75, shadow: false }), zp = s('g', { transform: 'translate(66,178)' }), dev = s('g'), devT = s('text', { x: 0, y: 6, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 800, fill: '#fff' }); zp.append(zi);
      dev.append(s('path', { d: 'M22,0 H86', stroke: '#e07a2e', 'stroke-width': 3, 'stroke-dasharray': '7 5' }), s('rect', { x: -25, y: -15, width: 50, height: 30, rx: 6, fill: '#22304a', filter: 'url(#jm-sh)' }), s('rect', { x: -21, y: -11, width: 42, height: 22, rx: 3, fill: '#1f7fd0' }));
      zoom.append(s('clipPath', { id: zid }, s('circle', { cx: 82, cy: 84, r: 68, 'data-d3': 1 })), s('circle', { cx: 82, cy: 84, r: 72, fill: '#fff', filter: 'url(#jm-sh-lg)', 'data-d3': 1 }), s('g', { 'clip-path': `url(#${zid})` }, s('rect', { x: 10, y: 10, width: 150, height: 150, fill: M.d3.face('#c9eafc') }), zp, dev, devT));
      const info = h('div', { class: 'col', style: { gap: '8px' } });
      const sl = M.slider({ label: '올려본각', min: 1, max: 75, value: th, fmt: (v) => v + '°', onInput: (v) => { th = v; draw(); } });
      const NAMES = { tree: '은행나무', bld: '학교 건물', flag: '태극기 게양대' };
      function gen() {
        m = { d: M.rand(12, 26), H: M.rand(90, 190) / 10, eye: 1.6, kind: M.pick(['tree', 'bld', 'flag']) };
        th = 20; sl.set(20); aimed = false; shown = false; won = false; drawBg(); draw();
      }
      function drawBg() {
        const svg = M.clear(bg);
        svg.append(ART.scene(m.kind === 'tree' ? 'field' : 'school', { w: W, h: H, ground: GY - 12, seed: 7, trees: 3, clouds: 3 }), s('path', { d: `M0,${GY - 5} H${W} V${GY + 7} H0 Z`, fill: ART.mat.stone('#d6dee5') }), s('path', { d: `M0,${GY - 5} H${W}`, stroke: '#fff', 'stroke-width': 1.6 }));
        const tx = OXp + m.d * S, topY = GY - m.H * S, eyeY = GY - m.eye * S;
        if (m.kind === 'tree') {
          const cb = GY - m.H * S * 0.38, ry = (cb - topY) / 2, rx = Math.max(46, Math.min(70, ry * 0.8));
          svg.append(ART.shadow(tx + 10, GY + 1, rx + 6));
          svg.append(s('rect', { x: tx - 9, y: GY - m.H * S * 0.45, width: 18, height: m.H * S * 0.45, fill: M.d3.cyl('#8a5a3b'), opacity: 1 }));
          svg.append(s('path', { d: `M${tx - 9},${GY} q-6,4 -12,4 h42 q-6,0 -12,-4 Z`, fill: '#7a4e32', opacity: 1 }));
          /* 둥근 잎 덩어리: 뒤 → 앞 순서로 겹쳐 그려 부피감 */
          const cr = s('g', { class: 'ja-sway' }); svg.append(cr);
          [[.42, 1.3, .62, .56, '#b8861f'], [-.42, 1.35, .6, .54, '#cf9d2a'], [0, 1, .92, 1, '#d9a92f'], [-.42, .95, .5, .42, '#ecc452'], [.36, .82, .52, .44, '#e2b440'], [0, .42, .5, .42, '#f3cf5f'], [.1, 1.35, .5, .4, '#e8bf4a']].forEach(([a, b, c, d, col]) => cr.append(s('ellipse', { cx: tx + rx * a, cy: topY + ry * b, rx: rx * c, ry: ry * d, fill: M.d3.ball(col) })));
          for (let q = 0; q < 16; q++) cr.append(s('path', { d: 'M0,0 l-5,-7 q5,-5 10,0 z', fill: q % 2 ? '#ffe08a' : '#c08a1e', opacity: .7, transform: `translate(${tx + Math.sin(q * 2.4) * rx * .72},${topY + ry * (1 + Math.cos(q * 1.7) * .72)}) rotate(${q * 47})` }));
        } else if (m.kind === 'bld') {
          const BH = m.H * S, DP = 30;
          svg.append(ART.shadow(tx + 76, GY + 2, 86), M.d3.box(tx, topY, 110, BH, DP, '#f0dcc4'), s('rect', { x: tx, y: topY, width: 110, height: 7, fill: '#d98a6c' }));
          /* 창문: 안쪽으로 들어간 깊이 (위·왼쪽 그늘) */
          for (let y = topY + 14; y < GY - 20; y += 30) for (let x = tx + 14; x < tx + 100; x += 30) {
            svg.append(s('rect', { x: x - 1, y: y - 1, width: 20, height: 19, rx: 1.5, fill: '#fff' }));
            svg.append(s('rect', { x: x + 1, y: y + 1, width: 16, height: 15, fill: ART.mat.glass('#7cc3ea') }), s('path', { d: `M${x + 1},${y + 2} h16`, stroke: '#3d6d8c', 'stroke-width': 2, opacity: .45 }));
            svg.append(s('line', { x1: x, y1: y + 16.5, x2: x + 16, y2: y + 16.5, stroke: '#e5f2fb', 'stroke-width': 1.5 }));
          }
          /* 옆면 창문 (기울어진 면) */
          for (let y = topY + 14; y < GY - 20; y += 30) svg.append(s('path', { d: `M${tx + 117},${y - 3} l12,-7 v14 l-12,7 Z`, fill: '#809db7', opacity: 1 }));
        } else {
          svg.append(M.d3.shadow(tx + 10, GY + 2, 16, 4, .3), s('rect', { x: tx - 3.5, y: topY, width: 7, height: m.H * S, fill: M.d3.cyl('#a9b4be') }), M.d3.box(tx - 13, GY - 10, 26, 10, 8, '#8e9dab'), M.taegukgi(tx + 4, topY + 6, 69, { sw: .8 }), s('circle', { cx: tx, cy: topY - 4, r: 6, fill: M.d3.ball('#d9a62e') }));
        }
        bg.append(s('circle', { cx: tx, cy: topY, r: 6, fill: INK }), lb((OXp + tx) / 2, GY + 28, `걸어서 잰 거리 ${m.d} m`, { sz: 20 }), s('path', { d: `M${OXp},${GY + 2} v12 M${tx},${GY + 2} v12 M${OXp},${GY + 8} H${tx}`, stroke: INK, 'stroke-width': 2.4 }), lb(4, GY - 46, '눈높이 1.6 m', { sz: 16, c: '#43586b', a: 'start' }), lb(m.kind === 'bld' ? tx + 60 : tx, Math.max(20, topY - 18), NAMES[m.kind], { sz: 18, c: '#43586b' }));
      }
      function draw() {
        const svg = M.clear(dyn), tx = OXp + m.d * S, topY = GY - m.H * S, eyeY = GY - m.eye * S;
        const reach = eyeY - m.d * S * tan(th);
        const hitH = m.d * tan(th) + m.eye;
        aimed = Math.abs(hitH - m.H) < 0.35;
        svg.append(s('line', { x1: OXp, y1: eyeY, x2: tx, y2: reach, stroke: aimed ? C3 : '#e07a2e', 'stroke-width': 3, 'stroke-dasharray': aimed ? '0' : '8 6' }));
        svg.append(s('line', { x1: OXp, y1: eyeY, x2: tx, y2: eyeY, stroke: C2, 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
        svg.append(s('path', { d: M.arcPath(OXp, eyeY, 60, 0, th), fill: 'none', stroke: INK, 'stroke-width': 2 }));
        svg.append(lb(OXp + 68, eyeY - 8, th + '°', { a: 'start', sz: 20 }));
        if (shown) svg.append(lb(tx + (m.kind === 'bld' ? 152 : 82), topY + 30, `실제 ${M.num(m.H, 1)} m`, { a: 'start', c: C1, sz: 21 }));
        dev.setAttribute('transform', `translate(94,112) rotate(${-th})`); devT.setAttribute('transform', `translate(94,112)`); devT.textContent = th + '°';
        hero.face(aimed ? 'happy' : 'think'); zi.face(aimed ? 'happy' : 'think');
        if (aimed && !won) { won = true; M.cheer('조준 성공!'); ART.win(dyn.parentNode, tx, topY); }
        const t4 = +tan(th).toFixed(4);
        const est = m.d * t4 + m.eye;
        M.clear(info).append(
          h('div', { class: 'big', html: aimed ? '<span class="tag g">조준 성공!</span> 꼭대기를 정확히 봤어요' : '<span class="tag">꼭대기를 조준해요</span> 시선이 꼭대기에 닿게 각을 맞춰요' }),
          aimed ? h('div', { class: 'panel' },
            h('div', { class: 'big', html: `tan ${th}° ≈ ${t4.toFixed(4)}` }),
            h('div', { class: 'big', html: `높이 ≈ ${m.d} × ${t4.toFixed(4)} + 1.6` }),
            h('div', { class: 'eq good', html: `≈ ${est.toFixed(2)} m` })) : M.info('모둠별로 높이를 먼저 어림해 보고, 조준한 뒤 계산 결과와 비교해 보세요.'));
      }
      el.append(h('div', { class: 'svgbox' }, svg), h('div', { class: 'row', style: { marginTop: '12px' } },
        h('div', { class: 'col' }, sl.el, h('div', { class: 'ctrls' }, M.btn('− 1°', () => { th = Math.max(1, th - 1); sl.set(th); draw(); }), M.btn('+ 1°', () => { th = Math.min(75, th + 1); sl.set(th); draw(); }), M.btn('실제 높이 공개', () => { shown = true; draw(); }, 'ghost'), M.btn('새 미션 ▶', gen, 'primary'))),
        info));
      gen();
    },
  });

  /* 4-2. 사다리 안전 각도 : 높이 = 길이 × sin, 거리 = 길이 × cos */
  M.reg('u5a7', {
    unit: U, sec: 3, page: 167, order: 1, kind: 'op', title: '사다리를 몇 도로 세워야 창문에 닿을까?',
    scene: { icon: '🪜', tag: '2층 창문 청소', html: '사다리는 바닥과 <b>약 75°</b>로 세워야 안전해요. 너무 눕히면 미끄러지고, 너무 세우면 뒤로 넘어가요. 바닥에서 <b>5.5 m</b> 높이의 창문틀까지 닿아야 해요.', q: '사다리 길이와 각만 알면, 벽에 닿는 높이와 벽에서 떨어질 거리를 미리 알 수 있을까?' },
    concept: `<p>길이가 L인 사다리를 바닥과 각 θ로 세우면 사다리가 빗변인 직각삼각형이 생겨요.</p><p class="eq">닿는 높이 = L × <span style="color:${C1}">sin θ</span>, &nbsp; 벽까지 거리 = L × <span style="color:${C2}">cos θ</span></p><p>sin θ = ${fr('높이', 'L')}, cos θ = ${fr('거리', 'L')} 을 거꾸로 쓴 식이에요. 빗변과 한 각을 알면 나머지 두 변을 구할 수 있어요.</p>`,
    mount(el) {
      let L = 5, th = 60;
      const WIN = 5.5;
      const W = 720, H = 500, WX = 600, GY = 460, S = 52;
      const svg = M.svg(W, H);
      const read = h('div', { class: 'u5-read' });
      const status = h('div');
      const foot = s('circle', { r: 16, class: 'handle', stroke: INK, fill: '#fff' }), bg = s('g'), dyn = s('g'), who = ART.PEOPLE.minjun({ h: 96, pose: 'point', look: .7 }), friend = ART.PEOPLE.seoa({ h: 86, shadow: false }); svg.append(bg, dyn, foot); let won = false;
      { /* 배경, 벽돌 벽, 창문은 한 번만 그린다 */
        const wy = GY - WIN * S, wid = 'u5w' + Math.random().toString(36).slice(2, 7), w1 = s('g', { transform: 'translate(120,470)' }), w2 = s('g', { transform: `translate(${WX + 59},${wy + 30})` }); w1.append(who); w2.append(friend);
        bg.append(ART.scene('school', { w: W, h: H, ground: GY - 14, seed: 8, trees: 3, clouds: 3 }), s('rect', { x: 0, y: GY - 6, width: W, height: H - GY + 6, fill: ART.mat.stone('#c9d3db') }), s('path', { d: `M0,${GY - 6} H${W}`, stroke: '#fff', 'stroke-width': 2 }),
          s('rect', { x: WX - 26, y: 0, width: 26, height: GY, fill: 'url(#u5d-wallsh)' }), s('rect', { x: WX, y: 0, width: W - WX, height: GY, fill: ART.mat.brick('#d98a6c') }), s('rect', { x: WX, y: 0, width: 7, height: GY, fill: '#fff', opacity: .28 }), s('rect', { x: WX, y: GY - 16, width: W - WX, height: 16, fill: M.d3.face('#b8c5cf') }),
          s('rect', { x: WX + 13, y: wy - 82, width: 94, height: 84, rx: 3, fill: M.d3.face('#ffffff'), filter: 'url(#jm-sh)' }), s('rect', { x: WX + 21, y: wy - 74, width: 78, height: 74, fill: '#4f6f88' }), s('clipPath', { id: wid }, s('rect', { x: WX + 21, y: wy - 74, width: 78, height: 74 })), s('g', { 'clip-path': `url(#${wid})` }, w2), s('path', { d: `M${WX + 21},${wy - 74} h78 v7 h-78 z`, fill: '#0b1a30', opacity: .35 }), s('path', { d: `M${WX + 24},${wy - 70} h30 l-26,44 h-4 z`, fill: '#fff', opacity: .22 }), M.d3.box(WX + 4, wy, 108, 8, 10, '#e9eff4'),
          s('line', { x1: WX - 40, y1: wy, x2: WX + 120, y2: wy, stroke: C1, 'stroke-width': 2.4, 'stroke-dasharray': '7 5' }), lb(WX - 46, wy + 6, `창문틀 ${WIN} m`, { a: 'end', c: C1, sz: 18 }), w1);
      }
      let stopL = null; const lean = (d) => { if (stopL) stopL(); const o = th; slT.set(d); stopL = ART.tween(520, (t) => { th = t >= 1 ? d : o + (d - o) * t; draw(t < 1); }, 'heavy', () => { stopL = null; }); };
      const slT = M.slider({ label: '각 θ', min: 40, max: 88, value: th, fmt: (v) => v + '°', onInput: (v) => { th = v; draw(); } });
      const tried = {};
      const triedBox = h('div');
      M.d3.ensure();
      if (!document.getElementById('u5d-wallsh')) M.d3.ensure().insertAdjacentHTML('beforeend', '<linearGradient id="u5d-wallsh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0d1e35" stop-opacity="0"/><stop offset="1" stop-color="#0d1e35" stop-opacity=".16"/></linearGradient>');
      function draw(moving) {
        const svg = M.clear(dyn);
        /* 안전 범위 부채꼴(70~80°) */
        const fx = WX - L * cos(th) * S;
        svg.append(s('path', { d: `M${fx},${GY} L${fx + 90 * cos(70)},${GY - 90 * sin(70)} A90,90 0 0 0 ${fx + 90 * cos(80)},${GY - 90 * sin(80)} Z`, fill: 'rgba(17,137,92,.18)' }));
        /* 사다리 */
        const tx = WX, ty = GY - L * sin(th) * S;
        const n = Math.round(L * 2), ux = (tx - fx) / n, uy = (ty - GY) / n;
        const ox = 9 * sin(th), oy = 9 * cos(th);
        /* 바닥·벽에 드리운 사다리 그림자 */
        svg.append(s('path', { d: `M${fx},${GY + 2} L${WX},${GY + 6} L${WX},${GY + 1} Z`, fill: '#0d1e35', opacity: .25 }));
        svg.append(s('line', { x1: WX + 3, y1: GY, x2: WX + 3, y2: ty + 8, stroke: '#0d1e35', 'stroke-width': 8, opacity: .12 }));
        const lad = s('g', { filter: 'url(#jm-sh)' });
        const rail = (x1, y1, x2, y2, back) => {
          lad.append(s('line', { x1, y1, x2, y2, stroke: back ? '#6e4529' : '#7d4f30', 'stroke-width': 8, 'stroke-linecap': 'round' }));
          lad.append(s('line', { x1: x1 - 1.5, y1: y1 - 1.5, x2: x2 - 1.5, y2: y2 - 1.5, stroke: back ? '#a9785a' : '#c99566', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
        };
        rail(fx - ox, GY - oy, tx - ox, ty - oy, true);
        for (let i = 1; i < n; i++) {
          const x1 = fx + ux * i - ox, y1 = GY + uy * i - oy, x2 = fx + ux * i + ox, y2 = GY + uy * i + oy;
          lad.append(s('line', { x1, y1, x2, y2, stroke: '#6e4529', 'stroke-width': 5, 'stroke-linecap': 'round' }));
          lad.append(s('line', { x1, y1: y1 - 1.6, x2, y2: y2 - 1.6, stroke: '#c99566', 'stroke-width': 1.6 }));
        }
        rail(fx + ox, GY + oy, tx + ox, ty + oy, false);
        lad.append(s('rect', { x: fx - ox - 6, y: GY - 5, width: 2 * ox + 12, height: 7, rx: 3, fill: '#3a3a3a', opacity: 1 }));
        svg.append(lad);
        /* 높이·거리 */
        svg.append(s('line', { x1: WX - 4, y1: GY, x2: WX - 4, y2: ty, stroke: C1, 'stroke-width': 6, opacity: .85 }));
        svg.append(s('line', { x1: fx, y1: GY + 18, x2: WX, y2: GY + 18, stroke: C2, 'stroke-width': 5 }));
        svg.append(s('path', { d: M.arcPath(fx, GY, 54, 0, th), fill: 'none', stroke: INK, 'stroke-width': 2 }));
        svg.append(lb(fx - 20, GY - 14, Math.round(th) + '°', { a: 'end', sz: 22 }), lb((fx + WX) / 2, GY + 37, f2(L * cos(th)) + ' m', { c: C2, sz: 19 }), lb((fx + tx) / 2 - 20, (GY + ty) / 2 - 4, `사다리 ${L} m`, { a: 'end', c: '#7a4a28', sz: 20 }),
          s('rect', { x: WX + 8, y: (GY + ty) / 2 + 12, width: 98, height: 34, rx: 9, fill: '#fff', filter: 'url(#jm-sh)' }), s('text', { x: WX + 57, y: (GY + ty) / 2 + 36, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: C1, text: f2(L * sin(th)) + ' m' }));
        foot.setAttribute('cx', fx); foot.setAttribute('cy', GY);
        if (moving === true) return;
        const hgt = L * sin(th), reach = hgt >= WIN - 1e-9, good = reach && th >= 70 && th <= 80;
        who.pose(good ? 'cheer' : 'point').face(good ? 'happy' : th < 70 ? 'think' : 'wow'); friend.pose(good ? 'wave' : 'stand').face(good ? 'happy' : 'smile');
        if (good && !won) { ART.win(svg.parentNode, WX + 4, ty); ART.burst(svg.parentNode, WX + 40, GY - WIN * S - 60, { kind: 'star', n: 12, spread: 90 }); } won = good;
        const safe = th >= 70 && th <= 80 ? 'ok' : th < 70 ? 'no' : 'mid';
        M.clear(read).append(
          h('div', { class: 'rr' }, h('span', { html: `닿는 높이 = ${L} × <span style="color:${C1}">sin ${th}°</span>` }), h('b', null, f2(hgt) + ' m')),
          h('div', { class: 'rr' }, h('span', { html: `벽까지 거리 = ${L} × <span style="color:${C2}">cos ${th}°</span>` }), h('b', null, f2(L * cos(th)) + ' m')));
        M.clear(status).append(h('div', { class: 'ctrls' },
          h('span', { class: 'u5-pass ' + safe }, safe === 'ok' ? '안전한 각도' : safe === 'no' ? '너무 눕혔어요: 미끄러질 위험' : '너무 세웠어요: 넘어갈 위험'),
          h('span', { class: 'u5-pass ' + (reach ? 'ok' : 'no') }, reach ? '창문틀에 닿아요' : '창문틀에 못 닿아요')));
        if (th === 75) { tried[L] = hgt; drawTried(); }
      }
      function drawTried() {
        M.clear(triedBox);
        const ks = Object.keys(tried).map(Number).sort((a, b) => a - b);
        if (!ks.length) { triedBox.append(M.info('<b>미션</b> 75°로 세웠을 때 창문틀(5.5 m)에 닿는 <b>가장 짧은 사다리</b>는? 사다리를 바꿔 가며 "75°로 세우기"를 눌러 보세요.')); return; }
        triedBox.append(h('div', { class: 'u5-tw' }, h('table', { class: 'tbl u5-log' },
          h('tr', null, h('th', null, '사다리'), h('th', null, '75°일 때 높이'), h('th', null, '창문틀')),
          ks.map((k) => h('tr', null, h('td', null, k + ' m'), h('td', null, `${k} × ${f4(sin(75))} = ${f2(tried[k])} m`), h('td', { class: tried[k] >= WIN ? 'same' : '' }, tried[k] >= WIN ? '닿음' : '못 닿음'))))));
        const okL = ks.filter((k) => tried[k] >= WIN), noL = ks.filter((k) => tried[k] < WIN);
        if (okL.length && noL.length && Math.min(...okL) === Math.max(...noL) + 1) triedBox.append(h('div', { class: 'u5-find', html: `정답! <b>${Math.min(...okL)} m 사다리</b>부터 닿아요. 사다리를 세워 보지 않아도 <b>길이 × sin 75°</b>만 계산하면 미리 알 수 있죠.` }));
      }
      M.drag(svg, foot, (pt) => {
        const d = Math.max(L * cos(88), Math.min(L * cos(40), (WX - pt.x) / S));
        th = Math.round(M.deg(Math.acos(d / L))); th = Math.max(40, Math.min(88, th)); slT.set(th); draw();
      });
      el.append(h('div', { class: 'row' },
        h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '700px' } }, svg),
        h('div', { class: 'col' },
          h('div', { class: 'muted' }, '사다리 발(흰 동그라미)을 끌거나 슬라이더를 움직여요'),
          M.seg([4, 5, 6, 7].map((v) => ({ label: `사다리 ${v} m`, value: v })), L, (v) => { L = v; draw(); }),
          slT.el, h('div', { class: 'ctrls' }, M.btn('75°로 세우기', () => lean(75), 'primary')),
          read, status, triedBox)));
      draw(); drawTried();
      return () => { if (stopL) stopL(); };
    },
  });

  /* 4-3. 경첩 울타리 텃밭 : 넓이 = ½ab sinC */
  M.reg('u5a6', {
    unit: U, sec: 3, page: 169, order: 2, kind: 'op', title: '울타리를 벌려 삼각형 텃밭 만들기',
    scene: { icon: '🌱', tag: '학교 텃밭', html: '길이가 정해진 울타리 두 개를 <b>경첩</b>으로 이어 담장 모퉁이 대신 세우고, 끝을 줄로 묶어 삼각형 텃밭을 만들어요. 울타리를 벌리는 각도만 바꿀 수 있어요.', q: '몇 도로 벌려야 텃밭이 가장 넓을까? 30°와 150°로 벌리면 넓이는 어떻게 다를까?' },
    concept: `<p>두 변의 길이 a, b와 그 끼인각 C를 알면 높이를 직접 재지 않아도 돼요. 높이는 C가 예각이면 a × sin C, 둔각이면 a × sin(180° − C)이니까</p><ul><li>C가 예각: S = ${fr(1, 2)}ab sin C</li><li>C가 둔각: S = ${fr(1, 2)}ab sin(180° − C)</li></ul><p>그래서 넓이는 <b>90°일 때 가장 크고</b>, 30°와 150°처럼 <b>합이 180°인 두 각에서는 넓이가 같아요.</b></p>`,
    mount(el) {
      let C = 50, a = 4, b = 6;
      const svg = M.svg(640, 400);
      const graph = M.svg(360, 220, 'u5-mini');
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      const hinge = s('circle', { r: 16, class: 'handle', stroke: INK, fill: '#fff' });
      const marks = new Map();
      const S = 44, ax = 320, ay = 350, bg = s('g'), dyn = s('g'), who = ART.PEOPLE.doyun({ h: 88, pose: 'hold', look: .5 }), wG = s('g', { transform: 'translate(48,440)' }); let won = false, vC = C, stopC = null;
      svg.setAttribute('viewBox', '0 0 640 452'); wG.append(who); svg.append(bg, dyn, wG);
      bg.append(s('rect', { width: 640, height: 452, fill: ART.mat.grass('#bfe3a6') }), s('rect', { width: 640, height: 452, fill: 'url(#ja-vig)' }), s('rect', { x: 0, y: ay + 22, width: 640, height: 80, fill: ART.mat.stone('#d9d3c4') }), s('path', { d: `M0,${ay + 22} H640`, stroke: '#fff', 'stroke-width': 2, opacity: .7 }));
      [[120, 60, 1], [560, 70, .9], [585, 120, .7], [60, 200, .7]].forEach(([x, y, k]) => bg.append(ART.bush(x, y, k)));
      /* 울타리를 벌리는 움직임: 숫자는 바로 바뀌고 그림만 따라온다 */
      const open = (d) => { if (stopC) stopC(); const o = vC; C = d; slC.set(d); stopC = ART.tween(650, (t) => { vC = o + (d - o) * t; draw(t < 1); }, 'heavy', () => { stopC = null; }); };
      function draw(moving) {
        const svg = M.clear(dyn), Cn = C; if (moving !== true) { if (stopC) { stopC(); stopC = null; } vC = C; } { const C = vC;
        const B = [ax + b * S, ay], P = [ax + a * S * cos(C), ay - a * S * sin(C)];
        /* 흙 두께: 아래로 밀린 짙은 흙 → 위에 초록 밭 */
        const tri = `M${ax},${ay} L${B[0]},${B[1]} L${P[0]},${P[1]} Z`;
        svg.append(s('path', { d: tri, fill: '#8a6440', transform: 'translate(0,12)', opacity: 1 }));
        svg.append(s('path', { d: tri, fill: '#a57a4e', transform: 'translate(0,6)', opacity: 1 }));
        svg.append(s('path', { d: tri, fill: ART.mat.soil('#a9794d') }), s('path', { d: tri, fill: 'none', stroke: '#6d4a2b', 'stroke-width': 2, opacity: .6 }));
        /* 새싹: 밭 안에 들어가는 만큼 심는다. 90°가 되면 꽃이 핀다 */
        { const inT = (x, y) => { const e = (x1, y1, x2, y2) => ((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) / Math.hypot(x2 - x1, y2 - y1); return e(ax, ay, B[0], B[1]) < -26 && e(B[0], B[1], P[0], P[1]) < -13 && e(P[0], P[1], ax, ay) < -20; };
          for (let gy = ay - 30, r2 = 0; gy > ay - 270; gy -= 32, r2++) for (let gx = 60 + (r2 % 2) * 17; gx < 640; gx += 34) if (inT(gx, gy)) svg.append(s('ellipse', { cx: gx + 2, cy: gy + 1, rx: 9, ry: 3.4, fill: '#4b2f18', opacity: .4 }), s('path', { d: `M${gx},${gy} q-1,-7 0,-10 q-9,1 -11,-7 q9,-2 11,6 q2,-9 11,-7 q-1,8 -11,8`, fill: M.d3.face('#58b04c'), stroke: '#3b8436', 'stroke-width': 1 }), C === 90 ? s('circle', { cx: gx, cy: gy - 15, r: 5, fill: M.d3.ball((r2 + Math.round(gx / 34)) % 2 ? '#ff8fa8' : '#ffd24a'), 'data-d3': 1 }) : s('g')); }
        svg.append(s('line', { x1: P[0], y1: P[1], x2: B[0], y2: B[1], stroke: '#a88a5a', 'stroke-width': 3, 'stroke-dasharray': '4 5' }));
        const fence = (x1, y1, x2, y2, col) => {
          const dk = M.mixColor(col, '#000000', .3), lt = M.mixColor(col, '#ffffff', .45);
          const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 30));
          /* 말뚝: 위로 선 원기둥 (그림자 → 기둥 → 뚜껑) */
          for (let i = 0; i <= n; i++) {
            const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n;
            svg.append(s('ellipse', { cx: x + 5, cy: y + 2, rx: 6, ry: 2.5, fill: '#0d1e35', opacity: .25 }));
            svg.append(s('rect', { x: x - 3.5, y: y - 16, width: 7, height: 16, fill: M.d3.cyl(col), opacity: 1 }));
            svg.append(s('ellipse', { cx: x, cy: y - 16, rx: 3.5, ry: 1.8, fill: lt, opacity: 1 }));
          }
          /* 가로대 두 줄: 짙은 관 + 밝은 반사선 */
          [[-13, 6], [-5, 5]].forEach(([dy, wdt]) => {
            svg.append(s('line', { x1, y1: y1 + dy, x2, y2: y2 + dy, stroke: dk, 'stroke-width': wdt, 'stroke-linecap': 'round' }));
            svg.append(s('line', { x1, y1: y1 + dy - 1.2, x2, y2: y2 + dy - 1.2, stroke: lt, 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
          });
          /* 바닥 선(수학 변)은 또렷하게 유지 */
          svg.append(s('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': 5, 'stroke-linecap': 'round' }));
        };
        if (C !== 90) {
          svg.append(s('line', { x1: P[0], y1: P[1], x2: P[0], y2: ay, stroke: C1, 'stroke-width': 3, 'stroke-dasharray': '7 5' }));
          svg.append(s('line', { x1: Math.min(ax, P[0]), y1: ay, x2: ax, y2: ay, stroke: '#a1c2d9', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
          svg.append(lb(P[0] + (C > 90 ? -10 : 10), (ay + P[1]) / 2, 'h', { c: C1, sz: 22, a: C > 90 ? 'end' : 'start' }));
        }
        fence(ax, ay, B[0], B[1], C2);
        fence(ax, ay, P[0], P[1], C3);
        svg.append(s('path', { d: M.arcPath(ax, ay, 38, 0, C), fill: 'none', stroke: INK, 'stroke-width': 2 }));
        svg.append(s('circle', { cx: ax, cy: ay, r: 9, fill: INK }));
        svg.append(lb(ax - 6, ay + 40, '경첩 C', { sz: 19 }), lb(ax + 46 * cos(C / 2) + 4, ay - 46 * sin(C / 2) - 4, Cn + '°', { a: 'start', sz: 21 }), lb((ax + B[0]) / 2 + 24, ay + 40, `b = ${b} m`, { c: C2, sz: 21 }), lb((ax + P[0]) / 2 + (C > 90 ? 18 : -20), (ay + P[1]) / 2 - (C > 90 ? 40 : 8), `a = ${a} m`, { c: C3, sz: 21, a: C > 150 ? 'middle' : C > 90 ? 'middle' : 'end' }));
        hinge.setAttribute('cx', P[0]); hinge.setAttribute('cy', P[1]); if (hinge.parentNode !== svg.parentNode) svg.parentNode.append(hinge); }
        if (C === 90 && moving !== true && !won) { ART.burst(svg.parentNode, ax + b * 14, ay - a * 16, { kind: 'leaf', n: 14, spread: 120 }); ART.burst(svg.parentNode, 48, 350, { kind: 'star', n: 9, spread: 60 }); } if (moving !== true) { won = C === 90; who.pose(won ? 'cheer' : 'hold').face(won ? 'happy' : 'smile'); }
        const ref = C > 90 ? 180 - C : C, area = 0.5 * a * b * sin(C);
        marks.set(C, area);
        M.clear(out).append(
          h('div', { class: 'big', html: `높이 h = ${a} × sin ${C > 90 ? `(180° − ${C}°)` : C + '°'} ≈ ${f2(a * sin(ref))} m` }),
          h('div', { class: 'eq', html: `넓이 = ${fr(1, 2)} × ${a} × ${b} × sin ${ref}° ≈ <span class="good">${f2(area)} m²</span>` }));
        drawGraph();
      }
      function drawGraph() {
        M.clear(graph);
        const X = (d) => 36 + d / 180 * 305, max = 0.5 * 6 * 7, Y = (v) => 190 - v / max * 165;
        graph.append(s('line', { x1: 36, y1: 190, x2: 345, y2: 190, stroke: '#6c859a', 'stroke-width': 1.5 }), s('line', { x1: 36, y1: 18, x2: 36, y2: 190, stroke: '#6c859a', 'stroke-width': 1.5 }));
        [0, 30, 60, 90, 120, 150, 180].forEach((d) => graph.append(s('text', { x: X(d), y: 210, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: SUB, text: d + '°' })));
        graph.append(s('text', { x: 44, y: 16, 'font-size': 19, 'font-weight': 700, fill: SUB, text: '벌린 각에 따른 넓이' }));
        if (marks.size >= 4) {
          let d = '';
          for (let k = 0; k <= 180; k += 3) d += (k ? 'L' : 'M') + X(k) + ',' + Y(0.5 * a * b * sin(k));
          graph.append(s('path', { d, fill: 'none', stroke: '#a1c2d9', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
        }
        marks.forEach((v, k) => graph.append(s('circle', { cx: X(k), cy: Y(0.5 * a * b * sin(k)), r: 4, fill: C3, opacity: .7 })));
        graph.append(s('circle', { cx: X(C), cy: Y(0.5 * a * b * sin(C)), r: 7, fill: C1 }));
        graph.append(s('line', { x1: X(90), y1: 190, x2: X(90), y2: 20, stroke: '#d9b166', 'stroke-width': 1.5, 'stroke-dasharray': '3 4' }));
      }
      M.drag(svg, hinge, (pt) => {
        let ang = Math.round(M.deg(Math.atan2(ay - pt.y, pt.x - ax)) / 5) * 5;
        if (ang < 0) ang = pt.x > ax ? 10 : 170;
        C = Math.max(10, Math.min(170, ang)); slC.set(C); draw();
      });
      const slC = M.slider({ label: '벌린 각 C', min: 10, max: 170, step: 5, value: C, fmt: (v) => v + '°', onInput: (v) => { C = v; draw(); } });
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '680px' } }, svg),
        h('div', { class: 'col' },
          h('div', { class: 'muted' }, '초록 울타리 끝(흰 동그라미)을 끌어 벌려 보세요'),
          slC.el,
          M.slider({ label: '울타리 a', min: 2, max: 6, value: a, fmt: (v) => v + ' m', onInput: (v) => { a = v; marks.clear(); draw(); } }).el,
          M.slider({ label: '울타리 b', min: 3, max: 7, value: b, fmt: (v) => v + ' m', onInput: (v) => { b = v; marks.clear(); draw(); } }).el,
          h('div', { class: 'ctrls' }, ...[30, 90, 150].map((d) => M.btn(d + '°로 벌리기', () => open(d), 'sm'))),
          out, graph)));
      draw();
      return () => { if (stopC) stopC(); };
    },
  });

  /* 5. 보스 퀴즈 */
  const slideFig = `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" font-family="Pretendard, sans-serif"><rect x="0" y="170" width="320" height="30" fill="#c9e1f2"/><path d="M30 170 H250 V40 Z" fill="#eaf6fe" stroke="#2a62d4" stroke-width="3"/><path d="M30 170 L250 40" stroke="#11895c" stroke-width="7" stroke-linecap="round"/><path d="M234 170 V154 H250" fill="none" stroke="#112135" stroke-width="2"/><text x="20" y="192" font-size="18" font-weight="800">A</text><text x="256" y="192" font-size="18" font-weight="800">C</text><text x="256" y="40" font-size="18" font-weight="800">B</text><text x="140" y="192" font-size="18" font-weight="800" fill="#2a62d4">4 m</text><text x="262" y="110" font-size="18" font-weight="800" fill="#d23f3a">3 m</text><text x="112" y="92" font-size="18" font-weight="800" fill="#11895c">5 m</text></svg>`;
  M.reg('u5a5', {
    unit: U, sec: 4, page: 173, kind: 'quiz', title: 'Ⅴ단원 보스 퀴즈',
    scene: { icon: '🏆', tag: '삼각비 현장 점검', html: '경사로, 사다리, 연, 텃밭까지. 이번 단원에서 만난 장면들로 마지막 점검을 해요.', q: '장면 속 직각삼각형을 찾아 어떤 삼각비를 쓸지 바로 떠올릴 수 있을까?' },
    mount(el) {
      el.append(M.quiz([
        { q: '놀이터 미끄럼틀의 높이가 3 m, 수평 거리가 4 m, 미끄럼판 길이가 5 m예요. 미끄럼판이 바닥과 이루는 각 A에 대해 sin A의 값은?', fig: slideFig, choices: [fr(3, 5), fr(4, 5), fr(3, 4), fr(5, 3)], a: 0, ex: `sin A = ${fr('높이', '빗변')} = ${fr(3, 5)}` },
        { q: '같은 미끄럼틀이 경사로 기준(높이 ÷ 수평)으로 얼마나 가파른지 나타내는 값 tan A는?', fig: slideFig, choices: [fr(3, 5), fr(4, 5), fr(3, 4), fr(4, 3)], a: 2, ex: `tan A = ${fr('높이', '수평')} = ${fr(3, 4)}. 휠체어 경사로 기준 ${fr(1, 12)}보다 훨씬 가팔라요.` },
        { q: '길이 4 m인 사다리를 바닥과 60°가 되게 세웠어요. 사다리 발은 벽에서 몇 m 떨어져 있을까?', choices: ['1 m', '2 m', `2${r(3)} m`, '4 m'], a: 1, ex: `거리 = 4 × cos 60° = 4 × ${fr(1, 2)} = 2 m` },
        { q: '연줄을 50 m 풀었더니 연줄이 땅과 30°를 이루었어요. 연줄이 팽팽하다면 연은 손보다 몇 m 높이 있을까?', choices: ['25 m', `25${r(3)} m`, `50${r(3)} m`, '100 m'], a: 0, ex: `높이 = 50 × sin 30° = 50 × ${fr(1, 2)} = 25 m` },
        { q: '반지름이 1인 대관람차에서 곤돌라가 0°에서 90°까지 올라갈 때 값이 점점 작아지는 것은?', choices: ['곤돌라의 높이 (sin)', '중심에서 옆으로 떨어진 거리 (cos)', '안전 기둥에 닿는 빛의 높이 (tan)', '모두 커진다'], a: 1, ex: '옆 거리 cos x는 1에서 0으로 줄어들어요.' },
        { q: '한 변이 1인 정사각형 타일을 대각선으로 자른 조각에서 cos 45°의 값은?', choices: [fr(1, 2), fr(r(2), 2), fr(r(3), 2), '1'], a: 1, ex: `밑변 1, 빗변 ${r(2)} → ${fr(1, r(2))} = ${fr(r(2), 2)}` },
        { q: '태극기 게양대에서 10 m 떨어져 꼭대기를 올려본각이 45°였어요. 눈높이를 무시하면 게양대의 높이는?', choices: ['5 m', '10 m', `10${r(2)} m`, `10${r(3)} m`], a: 1, ex: '10 × tan 45° = 10 × 1 = 10 m' },
        { q: '6 m, 8 m 울타리를 경첩으로 이어 30°로 벌린 삼각형 텃밭의 넓이는?', choices: ['12 m²', '24 m²', `12${r(3)} m²`, '48 m²'], a: 0, ex: `${fr(1, 2)} × 6 × 8 × sin 30° = 24 × ${fr(1, 2)} = 12 m²` },
        { q: '같은 울타리를 150°로 벌리면 넓이는 30°일 때와 비교해 어떨까?', choices: ['더 넓다', '같다', '더 좁다', '알 수 없다'], a: 1, ex: 'sin(180° − 150°) = sin 30° 이므로 넓이가 같아요.' },
      ]));
    },
  });
})();
