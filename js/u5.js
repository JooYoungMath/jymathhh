/* Ⅴ. 삼각비 */
(function () {
  const { h, s, r, fr } = M;
  const U = 'u5';
  const C1 = '#e5484d', C2 = '#2f6fed', C3 = '#12a36d';
  const sin = (d) => Math.sin(M.rad(d)), cos = (d) => Math.cos(M.rad(d)), tan = (d) => Math.tan(M.rad(d));

  /* 1. 크기가 달라도 비는 같다 */
  M.reg('u5a1', {
    unit: U, sec: 0, page: 150, kind: 'op', title: '삼각형을 키워도 비는 그대로',
    concept: `<p>∠C = 90°인 직각삼각형 ABC에서</p><p class="eq"><span style="color:${C1}">sin A</span> = ${fr('BC', 'AB')}, &nbsp;<span style="color:${C2}">cos A</span> = ${fr('AC', 'AB')}, &nbsp;<span style="color:#7a4ff0">tan A</span> = ${fr('BC', 'AC')}</p><p>∠A의 크기가 같으면 삼각형이 커지거나 작아져도(닮음) 이 비의 값은 변하지 않아요. 그래서 각마다 정해진 값, <b>삼각비</b>가 생겨요.</p>`,
    mount(el) {
      let A = 35, L = 5;
      const svg = M.svg(620, 440);
      const out = h('div', { class: 'col', style: { gap: '10px' } });
      function draw() {
        M.clear(svg);
        const S = 55, ax = 50, ay = 400;
        const tri = (l, ghost) => {
          const cx = ax + l * cos(A) * S, by = ay - l * sin(A) * S;
          svg.append(s('path', { d: `M${ax},${ay} L${cx},${ay} L${cx},${by} Z`, fill: ghost ? 'none' : 'rgba(47,111,237,.06)', stroke: ghost ? '#c3cad8' : 'none', 'stroke-dasharray': ghost ? '6 6' : '', 'stroke-width': 2 }));
          return [cx, by];
        };
        [2, 3.5].forEach((l) => l < L && tri(l, true));
        const [cx, by] = tri(L, false);
        svg.append(s('line', { x1: ax, y1: ay, x2: cx, y2: ay, stroke: C2, 'stroke-width': 6 }));
        svg.append(s('line', { x1: cx, y1: ay, x2: cx, y2: by, stroke: C1, 'stroke-width': 6 }));
        svg.append(s('line', { x1: ax, y1: ay, x2: cx, y2: by, stroke: C3, 'stroke-width': 6 }));
        svg.append(s('path', { d: `M${cx - 18},${ay} V${ay - 18} H${cx}`, fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
        svg.append(s('path', { d: M.arcPath(ax, ay, 44, 0, A), fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
        svg.append(s('text', { x: ax + 52, y: ay - 10, 'font-size': 18, 'font-weight': 800, text: A + '°' }));
        const T = (x, y, t, c = '#172033', anc = 'middle') => svg.append(s('text', { x, y, 'text-anchor': anc, 'font-size': 22, 'font-weight': 800, fill: c, text: t }));
        T(ax - 14, ay + 22, 'A'); T(cx + 16, ay + 22, 'C'); T(cx + 16, by - 4, 'B');
        const ac = L * cos(A), bc = L * sin(A);
        T((ax + cx) / 2, ay + 30, `AC = ${ac.toFixed(2)}`, C2);
        T(cx + 14, (ay + by) / 2, `BC = ${bc.toFixed(2)}`, C1, 'start');
        T((ax + cx) / 2 - 30, (ay + by) / 2 - 14, `AB = ${L.toFixed(2)}`, C3, 'end');
        M.clear(out).append(
          h('table', { class: 'tbl' },
            h('tr', null, h('th', null, '삼각비'), h('th', null, '변의 비'), h('th', null, '값')),
            h('tr', null, h('td', { html: `<b style="color:${C1}">sin ${A}°</b>` }), h('td', { html: `${fr(bc.toFixed(2), L.toFixed(2))}` }), h('td', { class: 'big' }, sin(A).toFixed(4))),
            h('tr', null, h('td', { html: `<b style="color:${C2}">cos ${A}°</b>` }), h('td', { html: `${fr(ac.toFixed(2), L.toFixed(2))}` }), h('td', { class: 'big' }, cos(A).toFixed(4))),
            h('tr', null, h('td', { html: `<b style="color:#7a4ff0">tan ${A}°</b>` }), h('td', { html: `${fr(bc.toFixed(2), ac.toFixed(2))}` }), h('td', { class: 'big' }, tan(A).toFixed(4)))),
          M.info('<b>크기</b> 슬라이더를 움직여 보세요. 변의 길이는 바뀌어도 오른쪽 <b>값</b>은 그대로예요. <b>각도</b>를 바꿀 때만 값이 바뀌어요.'));
      }
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '660px' } }, svg),
        h('div', { class: 'col' },
          M.slider({ label: '∠A', min: 15, max: 75, value: A, fmt: (v) => v + '°', onInput: (v) => { A = v; draw(); } }).el,
          M.slider({ label: '크기 (AB)', min: 3, max: 7, step: 0.1, value: L, fmt: (v) => M.num(v, 1), onInput: (v) => { L = v; draw(); } }).el, out)));
      draw();
    },
  });

  /* 2. 특수각의 삼각비 */
  M.reg('u5a2', {
    unit: U, sec: 1, page: 156, kind: 'game', title: '30°, 45°, 60° 삼각비 표 채우기',
    concept: `<p><b>45°</b>: 한 변이 1인 정사각형을 대각선으로 자르면 세 변이 1, 1, ${r(2)}인 직각이등변삼각형</p><p><b>30°, 60°</b>: 한 변이 2인 정삼각형을 높이로 자르면 세 변이 1, ${r(3)}, 2인 직각삼각형</p><p>sin 값은 ${fr(r(1), 2)}, ${fr(r(2), 2)}, ${fr(r(3), 2)} 로 커지고 cos 값은 그 반대 순서예요.</p>`,
    mount(el) {
      let fig = 45, sel = null;
      const figBox = h('div', { class: 'svgbox' });
      function drawFig() {
        const svg = M.svg(520, 400);
        const T = (x, y, t, c = '#172033', sz = 22) => svg.append(s('text', { x, y, 'text-anchor': 'middle', 'font-size': sz, 'font-weight': 800, fill: c, text: t }));
        if (fig === 45) {
          const o = [130, 340], k = 260;
          svg.append(s('rect', { x: o[0], y: o[1] - k, width: k, height: k, fill: 'none', stroke: '#c3cad8', 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
          svg.append(s('path', { d: `M${o[0]},${o[1]} H${o[0] + k} V${o[1] - k} Z`, fill: 'rgba(47,111,237,.12)', stroke: '#2f6fed', 'stroke-width': 4 }));
          T(o[0] + k / 2, o[1] + 32, '1', C2); T(o[0] + k + 22, o[1] - k / 2, '1', C1); T(o[0] + k / 2 - 30, o[1] - k / 2 - 10, '√2', C3, 26);
          svg.append(s('path', { d: M.arcPath(o[0], o[1], 46, 0, 45), fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
          T(o[0] + 70, o[1] - 14, '45°', '#172033', 18); T(o[0] + k - 30, o[1] - k + 60, '45°', '#172033', 18);
          svg.append(s('path', { d: `M${o[0] + k - 20},${o[1]} V${o[1] - 20} H${o[0] + k}`, fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
          T(260, 30, '정사각형의 대각선으로 자르기', '#5b6680', 18);
        } else {
          const b = [100, 340], k = 300, hgt = k * Math.sqrt(3) / 2;
          svg.append(s('path', { d: `M${b[0]},${b[1]} H${b[0] + k} L${b[0] + k / 2},${b[1] - hgt} Z`, fill: 'none', stroke: '#c3cad8', 'stroke-width': 2, 'stroke-dasharray': '6 6' }));
          svg.append(s('path', { d: `M${b[0]},${b[1]} H${b[0] + k / 2} V${b[1] - hgt} Z`, fill: 'rgba(47,111,237,.12)', stroke: '#2f6fed', 'stroke-width': 4 }));
          T(b[0] + k / 4, b[1] + 32, '1', C2); T(b[0] + k / 2 + 28, b[1] - hgt / 2, '√3', C1, 26); T(b[0] + k / 4 - 30, b[1] - hgt / 2 - 6, '2', C3, 26);
          svg.append(s('path', { d: M.arcPath(b[0], b[1], 40, 0, 60), fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
          T(b[0] + 58, b[1] - 16, '60°', '#172033', 18); T(b[0] + k / 2 - 20, b[1] - hgt + 74, '30°', '#172033', 18);
          svg.append(s('path', { d: `M${b[0] + k / 2 - 18},${b[1]} V${b[1] - 18} H${b[0] + k / 2}`, fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
          T(260, 30, '한 변이 2인 정삼각형을 높이로 자르기', '#5b6680', 18);
        }
        M.clear(figBox).append(svg);
      }
      const V = { h: fr(1, 2), r2: fr(r(2), 2), r3: fr(r(3), 2), t3: fr(r(3), 3), one: '1', s3: r(3) };
      const ans = { sin: { 30: 'h', 45: 'r2', 60: 'r3' }, cos: { 30: 'r3', 45: 'r2', 60: 'h' }, tan: { 30: 't3', 45: 'one', 60: 's3' } };
      const filled = {};
      const table = h('table', { class: 'tbl ttable' });
      const palette = h('div', { class: 'cards' });
      const msg = h('div', { class: 'big', style: { minHeight: '40px' } }, '빈칸을 누르고 아래에서 값을 골라요.');
      function drawTable() {
        M.clear(table).append(h('tr', null, h('th', null, ''), ...[30, 45, 60].map((d) => h('th', { class: 'big' }, d + '°'))));
        ['sin', 'cos', 'tan'].forEach((f) => {
          table.append(h('tr', null, h('th', { class: 'big' }, f + ' A'), ...[30, 45, 60].map((d) => {
            const key = f + d, done = filled[key];
            return h('td', { class: 'cell' + (done ? ' ok' : '') + (sel === key ? ' sel' : ''), html: done ? V[ans[f][d]] : '?', onclick: () => { if (!done) { sel = key; msg.innerHTML = `<b>${f} ${d}°</b>의 값은?`; drawTable(); } } });
          })));
        });
      }
      Object.entries(V).forEach(([k, html]) => palette.append(h('button', { class: 'ncard', html, onclick: (e) => {
        if (!sel) { M.cheer('빈칸부터!', 'info'); return; }
        const f = sel.slice(0, 3), d = sel.slice(3);
        if (ans[f][d] === k) { filled[sel] = true; sel = null; M.cheer(Object.keys(filled).length === 9 ? '표 완성!' : '정답!'); msg.textContent = Object.keys(filled).length === 9 ? '표 완성! 규칙이 보이나요?' : '좋아요! 다음 칸을 골라요.'; }
        else { M.shake(e.currentTarget); M.cheer('그림의 변의 길이를 보세요', 'bad'); }
        drawTable();
      } })));
      el.append(h('div', { class: 'row' },
        h('div', { class: 'col', style: { flex: '1 1 400px' } }, M.seg([{ label: '45° 만들기', value: 45 }, { label: '30°, 60° 만들기', value: 30 }], fig, (v) => { fig = v; drawFig(); }), figBox),
        h('div', { class: 'col' }, table, msg, palette, M.btn('표 비우기', () => { for (const k in filled) delete filled[k]; sel = null; drawTable(); }, 'ghost'))));
      drawFig(); drawTable();
    },
  });

  /* 3. 사분원으로 보는 삼각비 */
  M.reg('u5a3', {
    unit: U, sec: 2, page: 160, kind: 'op', title: '반지름 1인 사분원에서 삼각비 읽기',
    concept: `<p>반지름이 1인 사분원에서 각 x를 정하면</p><ul><li><span style="color:${C1}"><b>sin x</b></span> = 높이 PH, &nbsp;<span style="color:${C2}"><b>cos x</b></span> = 밑변 OH (빗변이 1이니까!)</li><li><span style="color:#7a4ff0"><b>tan x</b></span> = 접선 위의 길이 AT (밑변이 1인 삼각형 OAT)</li></ul><p>각이 커질수록 sin, tan은 커지고 cos은 작아져요. sin 0° = 0, cos 0° = 1, sin 90° = 1, cos 90° = 0, tan 90°는 정할 수 없어요.</p>`,
    mount(el) {
      let th = 40;
      const OX = 70, OY = 500, R = 400;
      const svg = M.svg(620, 540);
      const layer = s('g');
      const handle = s('circle', { r: 14, class: 'handle', stroke: '#172033' });
      svg.append(s('path', { d: `M${OX},${OY} H${OX + R} A${R},${R} 0 0 0 ${OX},${OY - R} Z`, fill: '#f4f7fd', stroke: '#9aa3b5', 'stroke-width': 2 }));
      svg.append(s('line', { x1: OX + R, y1: OY, x2: OX + R, y2: 10, stroke: '#c3b4f5', 'stroke-width': 2 }));
      [0.2, 0.4, 0.6, 0.8, 1].forEach((t) => svg.append(s('text', { x: OX + t * R, y: OY + 22, class: 'tick', 'text-anchor': 'middle', text: t }), s('text', { x: OX - 8, y: OY - t * R + 5, class: 'tick', 'text-anchor': 'end', text: t })));
      svg.append(layer, handle);
      const read = h('div', { class: 'col', style: { gap: '8px' } });
      const sl = M.slider({ label: '각 x', min: 0, max: 90, value: th, fmt: (v) => v + '°', onInput: (v) => { th = v; draw(); } });
      function draw() {
        M.clear(layer);
        const px = OX + R * cos(th), py = OY - R * sin(th);
        const T = (x, y, t, c, anc = 'middle', sz = 20) => layer.append(s('text', { x, y, 'text-anchor': anc, 'font-size': sz, 'font-weight': 800, fill: c, text: t }));
        if (th < 90) {
          const ty = OY - R * tan(th);
          layer.append(s('line', { x1: OX, y1: OY, x2: OX + R, y2: Math.max(ty, -400), stroke: '#9aa3b5', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
          layer.append(s('line', { x1: OX + R, y1: OY, x2: OX + R, y2: Math.max(ty, 0), stroke: '#7a4ff0', 'stroke-width': 7 }));
          if (ty > 20) T(OX + R + 12, (OY + ty) / 2, `tan = ${tan(th).toFixed(4)}`, '#7a4ff0', 'start', 18);
          else T(OX + R - 10, 30, `tan = ${tan(th).toFixed(4)} ↑`, '#7a4ff0', 'end', 18);
          if (ty > 0) T(OX + R + 12, ty + 6, 'T', '#7a4ff0', 'start');
        }
        T(OX + R + 12, OY + 22, 'A', '#172033', 'start');
        layer.append(s('line', { x1: OX, y1: OY, x2: px, y2: py, stroke: C3, 'stroke-width': 4 }));
        layer.append(s('line', { x1: OX, y1: OY, x2: px, y2: OY, stroke: C2, 'stroke-width': 7 }));
        layer.append(s('line', { x1: px, y1: OY, x2: px, y2: py, stroke: C1, 'stroke-width': 7 }));
        if (th > 0 && th < 90) layer.append(s('path', { d: `M${px - 14},${OY} V${OY - 14} H${px}`, fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
        layer.append(s('path', { d: M.arcPath(OX, OY, 50, 0, th), fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
        T(OX + 60, OY - 12, th + '°', '#172033', 'start', 18);
        T(OX - 16, OY + 22, 'O', '#172033');
        T(px, OY + 44, 'H', '#172033');
        T(px + 16, py - 10, 'P', '#172033', 'start');
        T((OX + px) / 2 - 18, (OY + py) / 2 - 10, '1', C3, 'end');
        handle.setAttribute('cx', px); handle.setAttribute('cy', py);
        M.clear(read).append(
          h('div', { class: 'big', html: `<span style="color:${C1}">sin ${th}°</span> = PH = <b>${sin(th).toFixed(4)}</b>` }),
          h('div', { class: 'big', html: `<span style="color:${C2}">cos ${th}°</span> = OH = <b>${cos(th).toFixed(4)}</b>` }),
          h('div', { class: 'big', html: `<span style="color:#7a4ff0">tan ${th}°</span> = AT = <b>${th === 90 ? '정할 수 없어요' : tan(th).toFixed(4)}</b>` }),
          M.info('교과서 272쪽 삼각비의 표와 비교해 보세요. 소수 넷째 자리까지 같아요!'));
      }
      M.drag(svg, handle, (pt) => {
        const ang = Math.round(M.deg(Math.atan2(OY - pt.y, pt.x - OX)));
        th = Math.max(0, Math.min(90, ang)); sl.set(th); draw();
      });
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '640px' } }, svg),
        h('div', { class: 'col' }, h('div', { class: 'muted' }, '점 P를 끌거나 슬라이더를 움직여요'), sl.el, read,
          h('div', { class: 'ctrls' }, ...[0, 30, 45, 60, 90].map((d) => M.btn(d + '°', () => { th = d; sl.set(d); draw(); }, 'sm'))))));
      draw();
    },
  });

  /* 4. 높이 측정 미션 */
  M.reg('u5a4', {
    unit: U, sec: 3, page: 166, kind: 'game', title: '직접 올려다보고 높이 재기',
    concept: `<p>직접 잴 수 없는 높이도 <b>거리</b>와 <b>올려본각</b>만 알면 구할 수 있어요.</p><p class="eq">높이 = (거리) × tan(올려본각) + (눈높이)</p>`,
    mount(el) {
      let m, th = 20, aimed = false, shown = false;
      const W = 920, H = 430, GY = 395, S = 17, OXp = 90;
      const svg = M.svg(W, H);
      const info = h('div', { class: 'col', style: { gap: '8px' } });
      const sl = M.slider({ label: '올려본각', min: 1, max: 75, value: th, fmt: (v) => v + '°', onInput: (v) => { th = v; draw(); } });
      function gen() {
        m = { d: M.rand(12, 26), H: M.rand(90, 190) / 10, eye: 1.6, kind: M.pick(['tree', 'bld', 'flag']) };
        th = 20; sl.set(20); aimed = false; shown = false; draw();
      }
      function draw() {
        M.clear(svg);
        svg.append(s('rect', { x: 0, y: 0, width: W, height: GY, fill: '#eef5ff' }), s('rect', { x: 0, y: GY, width: W, height: H - GY, fill: '#b8dcae' }));
        const tx = OXp + m.d * S, topY = GY - m.H * S, eyeY = GY - m.eye * S;
        if (m.kind === 'tree') {
          svg.append(s('rect', { x: tx - 9, y: GY - m.H * S * 0.45, width: 18, height: m.H * S * 0.45, fill: '#8a5a3b' }));
          svg.append(s('path', { d: `M${tx},${topY} L${tx + 55},${GY - m.H * S * 0.4} L${tx - 55},${GY - m.H * S * 0.4} Z`, fill: '#2e9b57' }));
        } else if (m.kind === 'bld') {
          svg.append(s('rect', { x: tx, y: topY, width: 110, height: m.H * S, fill: '#9aa6b8' }));
          for (let y = topY + 14; y < GY - 20; y += 30) for (let x = tx + 14; x < tx + 100; x += 30) svg.append(s('rect', { x, y, width: 16, height: 16, fill: '#e6eef9' }));
        } else {
          svg.append(s('rect', { x: tx - 3, y: topY, width: 6, height: m.H * S, fill: '#6b7489' }), s('rect', { x: tx + 3, y: topY + 4, width: 60, height: 38, fill: '#e5484d' }));
        }
        svg.append(s('circle', { cx: tx, cy: topY, r: 6, fill: '#172033' }));
        // 사람
        svg.append(s('circle', { cx: OXp, cy: eyeY - 2, r: 10, fill: '#f6d2b5', stroke: '#172033', 'stroke-width': 2 }));
        svg.append(s('path', { d: `M${OXp},${eyeY + 8} V${GY - 12} M${OXp},${GY - 12} L${OXp - 8},${GY} M${OXp},${GY - 12} L${OXp + 8},${GY} M${OXp},${eyeY + 16} L${OXp + 12},${eyeY + 6}`, stroke: '#172033', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }));
        // 시선
        const reach = eyeY - m.d * S * tan(th);
        const hitH = m.d * tan(th) + m.eye;
        aimed = Math.abs(hitH - m.H) < 0.35;
        svg.append(s('line', { x1: OXp, y1: eyeY, x2: tx, y2: reach, stroke: aimed ? '#12a36d' : '#e8772e', 'stroke-width': 3, 'stroke-dasharray': aimed ? '0' : '8 6' }));
        svg.append(s('line', { x1: OXp, y1: eyeY, x2: tx, y2: eyeY, stroke: '#2f6fed', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
        svg.append(s('path', { d: M.arcPath(OXp, eyeY, 60, 0, th), fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
        svg.append(s('text', { x: OXp + 68, y: eyeY - 8, 'font-size': 18, 'font-weight': 800, text: th + '°' }));
        svg.append(s('text', { x: (OXp + tx) / 2, y: GY + 26, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#172033', text: `거리 ${m.d} m` }));
        svg.append(s('line', { x1: OXp, y1: GY + 8, x2: tx, y2: GY + 8, stroke: '#172033', 'stroke-width': 1.5 }));
        svg.append(s('text', { x: OXp - 18, y: (eyeY + GY) / 2 + 6, 'text-anchor': 'end', 'font-size': 14, fill: '#5b6680', text: '1.6 m' }));
        if (shown) svg.append(s('text', { x: tx + (m.kind === 'bld' ? 120 : 70), y: topY + 20, 'font-size': 20, 'font-weight': 800, fill: '#e5484d', text: `실제 ${M.num(m.H, 1)} m` }));
        const t4 = +tan(th).toFixed(4);
        const est = m.d * t4 + m.eye;
        M.clear(info).append(
          h('div', { class: 'big', html: aimed ? '<span class="tag g">조준 성공!</span> 꼭대기를 정확히 봤어요' : '<span class="tag">꼭대기를 조준해요</span> 시선이 꼭대기에 닿게 각을 맞춰요' }),
          aimed ? h('div', { class: 'panel' },
            h('div', { class: 'big', html: `tan ${th}° ≈ ${t4.toFixed(4)}` }),
            h('div', { class: 'big', html: `높이 ≈ ${m.d} × ${t4.toFixed(4)} + 1.6` }),
            h('div', { class: 'eq good', html: `≈ ${est.toFixed(2)} m` })) : null);
      }
      el.append(h('div', { class: 'svgbox' }, svg), h('div', { class: 'row', style: { marginTop: '12px' } },
        h('div', { class: 'col' }, sl.el, h('div', { class: 'ctrls' }, M.btn('− 1°', () => { th = Math.max(1, th - 1); sl.set(th); draw(); }), M.btn('+ 1°', () => { th = Math.min(75, th + 1); sl.set(th); draw(); }), M.btn('실제 높이 공개', () => { shown = true; draw(); }, 'ghost'), M.btn('새 미션 ▶', gen, 'primary'))),
        info));
      gen();
    },
  });

  /* 4-2. 삼각비로 삼각형 넓이 */
  M.reg('u5a6', {
    unit: U, sec: 3, page: 169, kind: 'op', title: '두 변과 끼인각으로 넓이 구하기',
    concept: `<p>두 변의 길이 b, c와 그 끼인각 ∠A를 알면 높이를 직접 재지 않아도 돼요. 높이 h = b sin A</p>
      <ul><li>∠A가 예각: S = ${fr(1, 2)}bc sin A</li><li>∠A가 둔각: S = ${fr(1, 2)}bc sin(180° − A)</li></ul>`,
    mount(el) {
      let A = 60, b = 4, c = 6;
      const svg = M.svg(640, 400);
      const out = h('div', { class: 'col', style: { gap: '8px' } });
      const SP = { 30: fr(1, 2), 45: fr(r(2), 2), 60: fr(r(3), 2) };
      function draw() {
        M.clear(svg);
        const S = 44, ax = A > 90 ? 290 : 120, ay = 340;
        const B = [ax + c * S, ay], Cc = [ax + b * S * cos(A), ay - b * S * sin(A)];
        const hx = Cc[0];
        svg.append(s('line', { x1: Math.min(ax, hx) - 10, y1: ay, x2: B[0] + 10, y2: ay, stroke: '#d5d9e3', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
        svg.append(s('path', { d: `M${ax},${ay} L${B[0]},${B[1]} L${Cc[0]},${Cc[1]} Z`, fill: 'rgba(47,111,237,.12)', stroke: '#2f6fed', 'stroke-width': 4 }));
        if (A !== 90) {
          svg.append(s('line', { x1: hx, y1: Cc[1], x2: hx, y2: ay, stroke: C1, 'stroke-width': 3, 'stroke-dasharray': '7 5' }));
          svg.append(s('path', { d: `M${hx + (A > 90 ? 14 : -14)},${ay} V${ay - 14} H${hx}`, fill: 'none', stroke: C1, 'stroke-width': 2 }));
        }
        svg.append(s('path', { d: M.arcPath(ax, ay, 34, 0, A), fill: 'none', stroke: '#172033', 'stroke-width': 2 }));
        const T = (x, y, t, c2 = '#172033', anc = 'middle') => svg.append(s('text', { x, y, 'text-anchor': anc, 'font-size': 20, 'font-weight': 800, fill: c2, text: t }));
        T(ax - 4, ay + 26, 'A'); T(B[0] + 6, ay + 26, 'B'); T(Cc[0], Cc[1] - 12, 'C');
        T(ax + 42, ay - 10, A + '°', '#172033', 'start');
        T((ax + B[0]) / 2, ay + 30, `c = ${c}`, C2);
        T((ax + Cc[0]) / 2 - 14, (ay + Cc[1]) / 2, `b = ${b}`, C3, 'end');
        if (A !== 90) T(hx + (A > 90 ? -10 : 10), (ay + Cc[1]) / 2, 'h', C1, A > 90 ? 'end' : 'start');
        const ref = A > 90 ? 180 - A : A, sa = sin(ref);
        const area = 0.5 * b * c * sa;
        M.clear(out).append(
          h('div', { class: 'big', html: `높이 h = b × sin ${A > 90 ? `(180° − ${A}°)` : A + '°'} = ${b} × ${sa.toFixed(4)} ≈ ${(b * sa).toFixed(2)}` }),
          h('div', { class: 'eq', html: `S = ${fr(1, 2)} × ${b} × ${c} × sin ${ref}° ≈ <span class="good">${area.toFixed(2)}</span>` }),
          SP[ref] ? M.info(`특수각이에요! sin ${ref}° = ${SP[ref]} 이므로 S = ${fr(1, 2)} × ${b} × ${c} × ${SP[ref]} 로 정확한 값도 구해 봐요.`) : null,
          A === 90 ? M.info('∠A = 90°이면 sin 90° = 1, 직각삼각형 넓이 ½ × b × c와 같아요.') : null);
      }
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '680px' } }, svg),
        h('div', { class: 'col' },
          M.slider({ label: '∠A', min: 15, max: 165, step: 15, value: A, fmt: (v) => v + '°', onInput: (v) => { A = v; draw(); } }).el,
          M.slider({ label: 'b', min: 2, max: 5, value: b, onInput: (v) => { b = v; draw(); } }).el,
          M.slider({ label: 'c', min: 3, max: 7, value: c, onInput: (v) => { c = v; draw(); } }).el, out)));
      draw();
    },
  });

  /* 5. 보스 퀴즈 */
  const triFig = `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" font-family="Pretendard, sans-serif"><path d="M30 170 H250 V30 Z" fill="#eef3ff" stroke="#2f6fed" stroke-width="3"/><path d="M234 170 V154 H250" fill="none" stroke="#172033" stroke-width="2"/><text x="18" y="190" font-size="18" font-weight="800">A</text><text x="256" y="190" font-size="18" font-weight="800">C</text><text x="256" y="30" font-size="18" font-weight="800">B</text><text x="140" y="192" font-size="18" font-weight="800" fill="#2f6fed">4</text><text x="262" y="106" font-size="18" font-weight="800" fill="#e5484d">3</text><text x="120" y="92" font-size="18" font-weight="800" fill="#12a36d">5</text></svg>`;
  M.reg('u5a5', {
    unit: U, sec: 4, page: 173, kind: 'quiz', title: 'Ⅴ단원 보스 퀴즈',
    mount(el) {
      el.append(M.quiz([
        { q: '그림에서 sin A의 값은?', fig: triFig, choices: [fr(3, 5), fr(4, 5), fr(3, 4), fr(5, 3)], a: 0, ex: `sin A = ${fr('BC', 'AB')} = ${fr(3, 5)}` },
        { q: '같은 그림에서 tan A의 값은?', fig: triFig, choices: [fr(3, 5), fr(4, 5), fr(3, 4), fr(4, 3)], a: 2, ex: `tan A = ${fr('BC', 'AC')} = ${fr(3, 4)}` },
        { q: 'sin 30° + cos 60° 의 값은?', choices: ['0', fr(1, 2), '1', r(3)], a: 2, ex: `${fr(1, 2)} + ${fr(1, 2)} = 1` },
        { q: 'tan 45° × tan 60° 의 값은?', choices: ['1', r(3), fr(r(3), 3), '2'], a: 1, ex: `1 × ${r(3)}` },
        { q: '0° ≤ x ≤ 90°에서 x가 커질 때 값이 작아지는 것은?', choices: ['sin x', 'cos x', 'tan x', '모두 커진다'], a: 1 },
        { q: `cos A = ${fr(r(3), 2)} 인 예각 A의 크기는?`, choices: ['30°', '45°', '60°', '90°'], a: 0 },
        { q: '나무에서 10 m 떨어진 곳에서 나무 꼭대기를 올려본각이 45°였다. 눈높이를 무시하면 나무의 높이는?', choices: ['5 m', '10 m', `10${r(2)} m`, `10${r(3)} m`], a: 1, ex: '10 × tan 45° = 10 × 1' },
        { q: '두 변의 길이가 6, 8이고 끼인각이 30°인 삼각형의 넓이는?', choices: ['12', '24', `12${r(3)}`, '48'], a: 0, ex: `${fr(1, 2)} × 6 × 8 × sin 30° = 24 × ${fr(1, 2)} = 12` },
      ]));
    },
  });
})();
