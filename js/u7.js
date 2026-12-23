/* Ⅶ. 통계 */
(function () {
  const { h, s, r, fr } = M;
  const U = 'u7';
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const med = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
  const quart = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; const lo = b.slice(0, Math.floor(n / 2)), hi = b.slice(Math.ceil(n / 2)); return { min: b[0], q1: med(lo), q2: med(b), q3: med(hi), max: b[n - 1], sorted: b }; };
  const corr = (P) => { const n = P.length; if (n < 3) return 0; const mx = mean(P.map((p) => p[0])), my = mean(P.map((p) => p[1])); let sxy = 0, sx = 0, sy = 0; P.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sx += (x - mx) ** 2; sy += (y - my) ** 2; }); return sx && sy ? sxy / Math.sqrt(sx * sy) : 0; };
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const genScatter = (kind, n = 24, noise = 12) => {
    const P = [];
    for (let i = 0; i < n; i++) {
      const x = 8 + Math.random() * 84;
      let y = kind === 'pos' ? x : kind === 'neg' ? 100 - x : 10 + Math.random() * 80;
      if (kind !== 'none') y += gauss() * noise;
      P.push([x, Math.max(3, Math.min(97, y))]);
    }
    return P;
  };
  const corrLabel = (rv) => {
    if (rv >= 0.7) return ['강한 양의 상관관계', '#12a36d'];
    if (rv >= 0.3) return ['약한 양의 상관관계', '#5bbf8f'];
    if (rv > -0.3) return ['상관관계가 거의 없다', '#5b6680'];
    if (rv > -0.7) return ['약한 음의 상관관계', '#f08a8d'];
    return ['강한 음의 상관관계', '#e5484d'];
  };

  /* 1. 편차 막대로 보는 분산과 표준편차 */
  M.reg('u7a1', {
    unit: U, sec: 0, page: 211, kind: 'op', title: '편차를 막대로 보면서 분산 구하기',
    concept: `<ul><li><b>편차</b> = (변량) − (평균). 편차의 합은 항상 0이에요.</li><li><b>분산</b> = (편차)<sup>2</sup>의 평균, &nbsp;<b>표준편차</b> = ${r('(분산)')}</li><li>변량이 평균 주위에 모여 있을수록 표준편차가 작아요.</li></ul>`,
    mount(el) {
      let data = [5, 9, 2, 6, 7, 7], mission = 'free', done = false;
      const n = data.length, X0 = 60, SC = 52, ROW = 56, TOP = 40;
      const X = (v) => X0 + v * SC;
      const W = 760, H = TOP + n * ROW + 40;
      const svg = M.svg(W, H);
      const layer = s('g'); svg.append(layer);
      const tbl = h('div');
      const stat = h('div', { class: 'col', style: { gap: '6px' } });
      const mis = h('div', { class: 'big' });
      let dragI = -1;
      svg.addEventListener('pointerdown', (e) => {
        const p = M.svgPt(svg, e); const i = Math.floor((p.y - TOP + ROW / 2) / ROW);
        if (i < 0 || i >= n) return;
        dragI = i; svg.setPointerCapture(e.pointerId); move(p);
      });
      svg.addEventListener('pointermove', (e) => { if (dragI >= 0) move(M.svgPt(svg, e)); });
      const stop = () => { dragI = -1; };
      svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
      function move(p) { const v = Math.max(0, Math.min(12, Math.round((p.x - X0) / SC))); if (v !== data[dragI]) { data[dragI] = v; done = false; draw(); } }
      function draw() {
        M.clear(layer);
        const m = mean(data);
        for (let v = 0; v <= 12; v++) layer.append(s('line', { x1: X(v), y1: 20, x2: X(v), y2: H - 30, stroke: '#eef1f6' }), s('text', { x: X(v), y: H - 10, class: 'tick', 'text-anchor': 'middle', text: v }));
        layer.append(s('line', { x1: X(m), y1: 14, x2: X(m), y2: H - 26, stroke: '#172033', 'stroke-width': 3 }));
        layer.append(s('text', { x: X(m), y: 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, text: `평균 ${M.num(m)}` }));
        data.forEach((v, i) => {
          const y = TOP + i * ROW, dv = v - m;
          layer.append(s('rect', { x: Math.min(X(v), X(m)), y: y - 9, width: Math.abs(X(v) - X(m)), height: 18, rx: 4, fill: dv >= 0 ? '#2f6fed' : '#e5484d', opacity: .35 }));
          layer.append(s('circle', { cx: X(v), cy: y, r: 14, fill: '#fff', stroke: dv >= 0 ? '#2f6fed' : '#e5484d', 'stroke-width': 4, style: 'cursor:grab' }));
          layer.append(s('text', { x: X(v), y: y + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, text: v, style: 'pointer-events:none' }));
          layer.append(s('text', { x: W - 10, y: y + 6, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 800, fill: dv >= 0 ? '#2f6fed' : '#e5484d', text: (dv > 0 ? '+' : dv < 0 ? '−' : '') + M.num(Math.abs(dv)) }));
          layer.append(s('text', { x: 12, y: y + 6, 'font-size': 15, 'font-weight': 700, fill: '#5b6680', text: '①②③④⑤⑥'[i] }));
        });
        const devs = data.map((v) => v - m), sq = devs.map((d) => d * d);
        const vr = mean(sq), sd = Math.sqrt(vr);
        M.clear(tbl).append(h('table', { class: 'tbl' },
          h('tr', null, h('th', null, '변량'), ...data.map((v) => h('td', null, v)), h('th', null, '합')),
          h('tr', null, h('th', null, '편차'), ...devs.map((d) => h('td', null, M.num(d))), h('td', { class: 'good' }, M.num(devs.reduce((a, b) => a + b, 0)))),
          h('tr', null, h('th', { html: '(편차)<sup>2</sup>' }), ...sq.map((d) => h('td', null, M.num(d))), h('td', null, M.num(sq.reduce((a, b) => a + b, 0))))));
        const sdExact = Number.isInteger(vr) ? (Number.isInteger(Math.sqrt(vr)) ? String(Math.sqrt(vr)) : M.sqrtHTML(vr)) : null;
        M.clear(stat).append(
          h('div', { class: 'big', html: `분산 = ${fr(M.num(sq.reduce((a, b) => a + b, 0)), n)} = <b>${M.num(vr)}</b>` }),
          h('div', { class: 'big', html: `표준편차 = ${r(M.num(vr))} ${sdExact && sdExact !== M.num(vr) ? '= ' + sdExact : ''} ≈ <b style="color:#e0457b">${sd.toFixed(2)}</b>` }));
        let ok = false, txt = '';
        if (mission === 'zero') { ok = sd < 1e-9; txt = '미션: 표준편차를 0으로 만들어요'; }
        if (mission === 'two') { ok = Math.abs(sd - 2) < 0.06; txt = '미션: 표준편차를 2로 만들어요 (±0.05)'; }
        if (mission === 'max') { ok = Math.abs(m - 6) < 1e-9 && sd >= 6 - 1e-9; txt = '미션: 평균은 6을 유지하면서 표준편차를 최대로!'; }
        mis.innerHTML = mission === 'free' ? '<span class="muted">점을 좌우로 끌어 보세요. 편차의 합은 늘 0이에요.</span>' : `${txt} ${ok ? '<span class="tag g">성공!</span>' : ''}`;
        if (ok && !done) { done = true; M.cheer('미션 성공!'); }
      }
      el.append(h('div', { class: 'ctrls' }, h('b', null, '미션'), M.seg([{ label: '자유롭게', value: 'free' }, { label: '표준편차 0', value: 'zero' }, { label: '표준편차 2', value: 'two' }, { label: '평균 6, 최대로', value: 'max' }], mission, (v) => { mission = v; done = false; draw(); }), M.btn('처음 자료로', () => { data = [5, 9, 2, 6, 7, 7]; done = false; draw(); }, 'ghost sm')),
        mis, h('div', { class: 'svgbox', style: { margin: '10px 0' } }, svg), h('div', { class: 'row' }, h('div', { style: { flex: '1 1 420px', overflowX: 'auto' } }, tbl), stat));
      draw();
    },
  });

  /* 2. 상자그림 만들기 */
  M.reg('u7a2', {
    unit: U, sec: 1, page: 216, kind: 'op', title: '점을 옮기며 상자그림 만들기',
    concept: `<p>변량을 작은 값부터 나열해 4등분 한 위치의 세 값이 <b>사분위수</b>예요.</p><ul><li>제2사분위수(Q2) = 중앙값</li><li>제1사분위수(Q1) = 중앙값 왼쪽 자료의 중앙값, 제3사분위수(Q3) = 오른쪽 자료의 중앙값</li><li>최솟값, Q1, Q2, Q3, 최댓값으로 그린 그림이 <b>상자그림</b>. 각 구간에 자료의 약 25 %가 들어 있어요.</li></ul>`,
    mount(el) {
      let data = [3, 5, 6, 8, 9, 9, 10, 12, 13, 15, 18];
      const X0 = 50, SC = 33, W = 760, DOTY = 230, BOXY = 300;
      const X = (v) => X0 + v * SC;
      const svg = M.svg(W, 380);
      const layer = s('g'); svg.append(layer);
      const list = h('div', { class: 'chips' });
      const read = h('div', { class: 'big' });
      let dragI = -1;
      const pos = () => { const cnt = {}; return data.map((v) => { cnt[v] = (cnt[v] || 0) + 1; return [X(v), DOTY - (cnt[v] - 1) * 26]; }); };
      svg.addEventListener('pointerdown', (e) => {
        const p = M.svgPt(svg, e); const ps = pos();
        let best = -1, bd = 22;
        ps.forEach(([x, y], i) => { const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = i; } });
        if (best < 0) return;
        dragI = best; svg.setPointerCapture(e.pointerId);
      });
      svg.addEventListener('pointermove', (e) => { if (dragI < 0) return; const p = M.svgPt(svg, e); const v = Math.max(0, Math.min(20, Math.round((p.x - X0) / SC))); if (v !== data[dragI]) { data[dragI] = v; draw(); } });
      const stop = () => { dragI = -1; };
      svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
      function draw() {
        M.clear(layer);
        const q = quart(data);
        layer.append(s('line', { x1: X(0) - 10, y1: DOTY + 22, x2: X(20) + 10, y2: DOTY + 22, stroke: '#4b5468', 'stroke-width': 2 }));
        for (let v = 0; v <= 20; v++) { layer.append(s('line', { x1: X(v), y1: DOTY + 17, x2: X(v), y2: DOTY + 27, stroke: '#4b5468' })); if (v % 2 === 0) layer.append(s('text', { x: X(v), y: DOTY + 44, class: 'tick', 'text-anchor': 'middle', text: v })); }
        pos().forEach(([x, y], i) => layer.append(s('circle', { cx: x, cy: y, r: 11, fill: i === dragI ? '#e8772e' : '#2f6fed', stroke: '#fff', 'stroke-width': 2, style: 'cursor:grab' })));
        const by = BOXY + 22;
        layer.append(s('line', { x1: X(q.min), y1: by, x2: X(q.q1), y2: by, stroke: '#172033', 'stroke-width': 3 }), s('line', { x1: X(q.q3), y1: by, x2: X(q.max), y2: by, stroke: '#172033', 'stroke-width': 3 }));
        layer.append(s('line', { x1: X(q.min), y1: by - 14, x2: X(q.min), y2: by + 14, stroke: '#172033', 'stroke-width': 3 }), s('line', { x1: X(q.max), y1: by - 14, x2: X(q.max), y2: by + 14, stroke: '#172033', 'stroke-width': 3 }));
        layer.append(s('rect', { x: X(q.q1), y: by - 26, width: Math.max(1, X(q.q3) - X(q.q1)), height: 52, fill: 'rgba(224,69,123,.18)', stroke: '#e0457b', 'stroke-width': 3 }));
        layer.append(s('line', { x1: X(q.q2), y1: by - 26, x2: X(q.q2), y2: by + 26, stroke: '#e0457b', 'stroke-width': 5 }));
        const lab = [['최솟값', q.min], ['Q1', q.q1], ['Q2', q.q2], ['Q3', q.q3], ['최댓값', q.max]];
        lab.forEach(([t, v], i) => layer.append(s('text', { x: X(v), y: i % 2 ? by - 34 : by + 48, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: i === 0 || i === 4 ? '#172033' : '#e0457b', text: `${t} ${M.num(v)}` })));
        // 한 구간 25 % 표시
        [[q.min, q.q1], [q.q1, q.q2], [q.q2, q.q3], [q.q3, q.max]].forEach(([a, b]) => { if (X(b) - X(a) > 36) layer.append(s('text', { x: (X(a) + X(b)) / 2, y: by + 70, 'text-anchor': 'middle', 'font-size': 13, fill: '#5b6680', text: '약 25 %' })); });
        M.clear(list);
        const n = q.sorted.length, half = Math.floor(n / 2);
        q.sorted.forEach((v, i) => {
          const isMed = n % 2 ? i === half : i === half - 1 || i === half;
          list.append(h('span', { class: 'chip', style: { '--cc': isMed ? '#e0457b' : i < half ? '#2f6fed' : '#7a4ff0', fontSize: '1.15rem', padding: '6px 12px' } }, v));
        });
        read.innerHTML = `자료 ${n}개 · 범위(최댓값 − 최솟값) ${M.num(q.max - q.min)} · 상자의 길이(Q3 − Q1) <b>${M.num(q.q3 - q.q1)}</b>`;
      }
      el.append(h('div', { class: 'ctrls' }, h('span', { class: 'muted' }, '파란 점을 좌우로 끌어 보세요'),
        M.btn('점 추가', () => { if (data.length < 15) data.push(M.rand(4, 16)); draw(); }, 'sm'),
        M.btn('점 빼기', () => { if (data.length > 5) data.pop(); draw(); }, 'sm'),
        M.btn('무작위 자료', () => { data = Array.from({ length: data.length }, () => Math.max(0, Math.min(20, Math.round(10 + gauss() * 4)))); draw(); }, 'sm'),
        M.btn('치우친 자료', () => { data = Array.from({ length: data.length }, () => Math.min(20, Math.round(Math.abs(gauss()) * 5 + 2))); draw(); }, 'sm ghost')),
        h('div', { class: 'svgbox' }, svg),
        h('div', { class: 'panel', style: { marginTop: '12px' } }, h('div', { class: 'ptitle' }, '작은 값부터 나열 (분홍 = 중앙값, 파랑 = 왼쪽 자료, 보라 = 오른쪽 자료)'), list, read));
      draw();
    },
  });

  /* 3. 점 찍어 산점도 만들기 */
  M.reg('u7a3', {
    unit: U, sec: 2, page: 223, kind: 'op', title: '점을 찍어 산점도 만들기',
    concept: `<p>두 변량 x, y의 순서쌍을 좌표평면 위에 점으로 나타낸 그림이 <b>산점도</b>예요.</p><ul><li>x가 커질 때 y도 커지는 경향: <b>양의 상관관계</b></li><li>x가 커질 때 y는 작아지는 경향: <b>음의 상관관계</b></li><li>뚜렷한 경향이 없으면 <b>상관관계가 없다</b>. 점들이 한 직선 가까이 모일수록 상관관계가 강해요.</li></ul>`,
    mount(el) {
      let P = genScatter('pos', 18, 10);
      const svg = M.svg(540, 500);
      const layer = s('g'); svg.append(layer);
      const read = h('div', { class: 'col', style: { gap: '10px' } });
      const pl = M.plane(svg, { w: 540, h: 500, xmin: -6, xmax: 104, ymin: -6, ymax: 104, grid: 10, label: 20, xl: 'x', yl: 'y' });
      svg.append(layer);
      svg.addEventListener('pointerdown', (e) => {
        const p = M.svgPt(svg, e);
        const hit = P.findIndex(([x, y]) => Math.hypot(pl.X(x) - p.x, pl.Y(y) - p.y) < 14);
        if (hit >= 0) P.splice(hit, 1);
        else { const x = pl.ix(p.x), y = pl.iy(p.y); if (x >= 0 && x <= 100 && y >= 0 && y <= 100) P.push([x, y]); }
        draw();
      });
      function draw() {
        M.clear(layer);
        P.forEach(([x, y]) => layer.append(s('circle', { cx: pl.X(x), cy: pl.Y(y), r: 9, fill: '#e0457b', 'fill-opacity': .8, stroke: '#fff', 'stroke-width': 2 })));
        const rv = corr(P), [lab, col] = P.length >= 3 ? corrLabel(rv) : ['점을 3개 이상 찍어요', '#5b6680'];
        const pct = ((rv + 1) / 2) * 100;
        M.clear(read).append(
          h('div', { class: 'muted' }, '빈 곳을 누르면 점이 생기고, 점을 누르면 지워져요.'),
          h('div', { class: 'huge', style: { color: col } }, lab),
          h('div', { style: { position: 'relative', height: '26px', borderRadius: '13px', background: 'linear-gradient(90deg,#e5484d,#e3e7f0 50%,#12a36d)' } },
            h('div', { style: { position: 'absolute', left: `calc(${pct}% - 9px)`, top: '-5px', width: '18px', height: '36px', borderRadius: '6px', background: '#172033' } })),
          h('div', { class: 'ctrls', style: { justifyContent: 'space-between' } }, h('span', { class: 'muted' }, '음의 상관'), h('span', { class: 'muted' }, '상관없음'), h('span', { class: 'muted' }, '양의 상관')),
          h('div', { class: 'big' }, `점의 개수: ${P.length}`));
      }
      el.append(h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '580px' } }, svg),
        h('div', { class: 'col' }, h('div', { class: 'ctrls' },
          M.btn('양의 상관 예시', () => { P = genScatter('pos', 18, 10); draw(); }, 'sm'),
          M.btn('음의 상관 예시', () => { P = genScatter('neg', 18, 10); draw(); }, 'sm'),
          M.btn('상관없음 예시', () => { P = genScatter('none', 18); draw(); }, 'sm'),
          M.btn('모두 지우기', () => { P = []; draw(); }, 'sm ghost')), read)));
      draw();
    },
  });

  /* 4. 상관관계 맞히기 게임 */
  const miniScatter = (kind) => {
    const P = genScatter(kind, 22, M.pick([7, 11, 15]));
    let out = '<svg viewBox="0 0 300 230" width="300" height="230" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="230" fill="#fff"/>';
    out += '<line x1="20" y1="210" x2="290" y2="210" stroke="#4b5468" stroke-width="2"/><line x1="20" y1="210" x2="20" y2="10" stroke="#4b5468" stroke-width="2"/>';
    P.forEach(([x, y]) => { out += `<circle cx="${24 + x * 2.6}" cy="${206 - y * 1.9}" r="5.5" fill="#e0457b" fill-opacity=".85"/>`; });
    return out + '</svg>';
  };
  M.reg('u7a4', {
    unit: U, sec: 2, page: 224, kind: 'game', title: '어떤 상관관계일까?',
    concept: '<p>산점도나 실생활 상황을 보고 상관관계를 맞혀요. 한쪽이 커질 때 다른 쪽은 어떻게 변하는 경향이 있는지 생각해 봐요.</p>',
    mount(el) {
      const ctx = (t, bin, why) => ({ html: `<span style="font-size:.6em">${t}</span>`, bin, why });
      const items = [
        ...['pos', 'pos', 'neg', 'neg', 'none', 'none'].map((k) => ({ html: miniScatter(k), bin: k, why: k === 'pos' ? '오른쪽 위로 올라가는 경향' : k === 'neg' ? '오른쪽 아래로 내려가는 경향' : '뚜렷한 경향이 없어요' })),
        ctx('키와 몸무게', 'pos', '키가 클수록 몸무게도 많이 나가는 경향'), ctx('기온과 난방비', 'neg', '추울수록 난방비가 많이 들어요'),
        ctx('발 크기와 수학 점수', 'none', '서로 관련이 없어요'), ctx('운동 시간과 소모 열량', 'pos', '오래 운동할수록 열량을 많이 써요'),
        ctx('산의 높이와 기온', 'neg', '높이 올라갈수록 기온이 낮아져요'), ctx('자동차 속력과<br>목적지까지 걸리는 시간', 'neg', '빠를수록 시간이 줄어요'),
        ctx('공부 시간과 시험 점수', 'pos', '대체로 공부를 많이 할수록 점수가 높은 경향'), ctx('키와 좋아하는 숫자', 'none', '관련이 없어요'),
      ];
      el.append(M.sortGame({
        items, rounds: 12, prompt: '모둠별로 손가락 1(양), 2(음), 3(없음)으로 먼저 답해 보세요!',
        bins: [{ key: 'pos', label: '양의 상관', sub: '함께 커져요 ↗', color: '#12a36d' }, { key: 'neg', label: '음의 상관', sub: '한쪽이 커지면 작아져요 ↘', color: '#e5484d' }, { key: 'none', label: '상관없음', sub: '뚜렷한 경향이 없어요', color: '#5b6680' }],
      }));
    },
  });

  /* 5. 보스 퀴즈 */
  const boxFig = `<svg viewBox="0 0 420 150" xmlns="http://www.w3.org/2000/svg" font-family="Pretendard, sans-serif"><line x1="20" y1="120" x2="400" y2="120" stroke="#4b5468" stroke-width="2"/>${[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => `<line x1="${30 + v * 4}" y1="115" x2="${30 + v * 4}" y2="125" stroke="#4b5468"/><text x="${30 + v * 4}" y="142" font-size="13" text-anchor="middle" fill="#5b6680">${v}</text>`).join('')}<line x1="${30 + 10 * 4}" y1="60" x2="${30 + 30 * 4}" y2="60" stroke="#172033" stroke-width="3"/><line x1="${30 + 60 * 4}" y1="60" x2="${30 + 85 * 4}" y2="60" stroke="#172033" stroke-width="3"/><rect x="${30 + 30 * 4}" y="35" width="${30 * 4}" height="50" fill="rgba(224,69,123,.18)" stroke="#e0457b" stroke-width="3"/><line x1="${30 + 45 * 4}" y1="35" x2="${30 + 45 * 4}" y2="85" stroke="#e0457b" stroke-width="4"/><line x1="${30 + 10 * 4}" y1="48" x2="${30 + 10 * 4}" y2="72" stroke="#172033" stroke-width="3"/><line x1="${30 + 85 * 4}" y1="48" x2="${30 + 85 * 4}" y2="72" stroke="#172033" stroke-width="3"/><text x="210" y="20" text-anchor="middle" font-size="14" fill="#5b6680">하루 독서 시간 (분)</text></svg>`;
  M.reg('u7a5', {
    unit: U, sec: 3, page: 227, kind: 'quiz', title: 'Ⅶ단원 보스 퀴즈',
    mount(el) {
      el.append(M.quiz([
        { q: '어떤 자료의 편차가 −3, 1, x, 4, −2 일 때, x의 값은?', choices: ['−1', '0', '1', '2'], a: 1, ex: '편차의 합은 0: −3 + 1 + x + 4 − 2 = 0 → x = 0' },
        { q: '자료 2, 4, 6, 8, 10 의 분산은?', choices: ['4', '6', '8', '40'], a: 2, ex: '평균 6, 편차 −4, −2, 0, 2, 4 → (16 + 4 + 0 + 4 + 16) ÷ 5 = 8' },
        { q: '자료 2, 4, 6, 8, 10 의 표준편차는?', choices: ['2', `2${r(2)}`, '4', '8'], a: 1, ex: `${r(8)} = 2${r(2)}` },
        { q: '두 반의 평균이 같고 표준편차가 A반 3점, B반 5점일 때 옳은 것은?', choices: ['A반 점수가 더 고르다', 'B반 점수가 더 고르다', 'A반 최고점이 더 높다', '알 수 없다'], a: 0, wide: true, ex: '표준편차가 작을수록 평균 주위에 모여 있어요(고르다).' },
        { q: '상자그림에서 제3사분위수(Q3)는?', fig: boxFig, choices: ['30분', '45분', '60분', '85분'], a: 2 },
        { q: '같은 상자그림에서 하루 독서 시간이 30분 이상 60분 이하인 학생은 전체의 약 몇 %?', fig: boxFig, choices: ['25 %', '50 %', '75 %', '100 %'], a: 1, ex: 'Q1부터 Q3까지 상자 안에 약 50 %가 있어요.' },
        { q: '다음 중 음의 상관관계가 있는 것은?', choices: ['키와 신발 크기', '여름철 기온과 아이스크림 판매량', '물건의 가격과 판매량', '몸무게와 수학 점수'], a: 2, wide: true, ex: '가격이 오르면 판매량은 줄어드는 경향이 있어요.' },
        { q: '산점도에서 점들이 오른쪽 위로 향하는 한 직선 주위에 가깝게 모여 있을 때는?', choices: ['강한 양의 상관관계', '약한 양의 상관관계', '강한 음의 상관관계', '상관관계가 없다'], a: 0 },
      ]));
    },
  });
})();
