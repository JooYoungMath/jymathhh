/* 중1 Ⅷ. 자료의 정리와 해석 : 자료를 직접 옮기고 정리하며 대푯값과 그래프를 읽는 활동 (자료는 모두 가상의 자료) */
(function () {
  const { h, s, fr } = M;
  const U = 'g1u8';
  const INK = '#112135', SUB = '#4a6378', RED = '#d23f3a', BLUE = '#2a62d4', GREEN = '#11895c', ORG = '#d9691f';
  const mix = M.mixColor;
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 18, 'font-weight': o.w || 800, fill: o.c || INK, 'pointer-events': 'none', text: t }); if (o.halo) { e.setAttribute('stroke', o.halo); e.setAttribute('stroke-width', 5); e.setAttribute('stroke-linejoin', 'round'); } g.append(e); return e; };
  const near = (v, d = 1) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-9 ? '' : '약 ') + M.num(v, d);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const asc = (a) => a.slice().sort((x, y) => x - y);
  const med = (a) => { const b = asc(a), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
  const fake = (t) => h('p', { class: 'm8-fake' }, (t || '이 활동의 기록') + '은 모두 수업용으로 만든 가상의 자료예요.');
  /* 움직임: 화면을 떠나면 한꺼번에 멈춘다 */
  function anims() {
    const set = new Set();
    return {
      run(dur, step, done) {
        const o = { id: 0, tm: 0 }; const t0 = performance.now(); let over = false;
        const end = () => { if (over) return; over = true; cancelAnimationFrame(o.id); clearTimeout(o.tm); set.delete(o); step(1); done && done(); };
        const f = (t) => { if (over) return; const k = Math.min(1, (t - t0) / dur); if (k >= 1) return end(); step(k < 0 ? 0 : k * k * (3 - 2 * k)); o.id = requestAnimationFrame(f); };
        o.id = requestAnimationFrame(f); o.tm = setTimeout(end, dur + 350); o.kill = () => { over = true; cancelAnimationFrame(o.id); clearTimeout(o.tm); };
        set.add(o); return o;
      },
      wait(ms, fn) { const o = {}; const id = setTimeout(() => { set.delete(o); fn(); }, ms); o.kill = () => clearTimeout(id); set.add(o); },
      stop() { set.forEach((o) => o.kill()); set.clear(); },
    };
  }
  /* 보기를 눌러 답하는 작은 질문. ch: [[글, 맞으면 true, 까닭]...] */
  function ask(q, ch, done, msg) {
    const fb = h('div', { class: 'm8-fb' }); let over = false;
    const box = h('div', { class: 'm8-ask' }, h('div', { class: 'm8-q', html: q }));
    const list = h('div', { class: 'm8-ch' });
    ch.forEach(([t, ok, why]) => {
      const b = h('button', { class: 'm8-c', html: t, onclick: () => {
        if (over) return;
        fb.innerHTML = (ok ? '<b class="g">맞아요.</b> ' : '<b class="r">다시 봐요.</b> ') + why;
        if (ok) { over = true; b.classList.add('ok'); M.cheer(msg || '맞아요!'); done && done(); } else { b.classList.add('no'); M.shake(b); }
      } });
      list.append(b);
    });
    box.append(list, fb); return box;
  }

  M.addCss('g1u8', `
    .m8-top { display: flex; gap: 10px 16px; flex-wrap: wrap; align-items: center; margin-bottom: 12px; }
    .m8-main { flex: 1.75; min-width: 0; flex-basis: 460px; }
    .m8-side { flex: 1; min-width: 0; flex-basis: 300px; display: flex; flex-direction: column; gap: 12px; }
    .m8-side p, .m8-eq, .m8-ask, .m8-mis, .m8-c { word-break: keep-all; }
    .m8-eq { background: linear-gradient(180deg, #fdfdfd, #edf7fd); border: 2px solid #97ccfe; border-radius: 16px; padding: 12px 16px; font-size: 1.15rem; line-height: 1.65; box-shadow: 0 4px 0 #bce0f9, 0 10px 20px rgba(29, 93, 145, .12); }
    .m8-eq b { color: #00619f; }
    .m8-ask { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 14px; box-shadow: 0 3px 0 #c5deef, 0 8px 18px rgba(29, 93, 145, .1); }
    .m8-q { font-size: 1.15rem; font-weight: 800; line-height: 1.5; margin-bottom: 9px; }
    .m8-ch { display: flex; flex-wrap: wrap; gap: 9px; }
    .m8-c { border: 1px solid #afd1e8; background: linear-gradient(180deg, #fff, #e0f2fe); border-radius: 12px; padding: 9px 15px; font-weight: 700; font-size: 1.08rem; color: var(--ink); cursor: pointer; text-align: left; box-shadow: 0 3px 0 #a6cde7; line-height: 1.4; }
    .m8-c:active { transform: translateY(2px); box-shadow: 0 1px 0 #a6cde7; }
    .m8-c.ok { background: linear-gradient(180deg, #dff6e8, #b8e6cb); border-color: #4fae7b; box-shadow: 0 3px 0 #4fae7b; color: #0a5338; }
    .m8-c.no { background: #fbe6e2; border-color: #dba79d; box-shadow: 0 3px 0 #dba79d; color: #8c3a30; }
    .m8-c.on { background: linear-gradient(180deg, #243a58, #112135); color: #b2dffe; border-color: #112135; box-shadow: 0 3px 0 #000; }
    .m8-fb { font-size: 1.05rem; line-height: 1.55; margin-top: 8px; } .m8-fb:empty { display: none; }
    .m8-fb .g { color: #0b7a4f; } .m8-fb .r { color: #b5362f; }
    .m8-mis { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-radius: 12px; background: #fff; border: 1px solid var(--line); font-weight: 700; font-size: 1.05rem; }
    .m8-mis i { flex: none; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-style: normal; background: #d3e9f8; color: #4a6378; }
    .m8-mis.ok { background: #e0f4e8; border-color: #7cc79c; color: #0b6b45; } .m8-mis.ok i { background: #11895c; color: #fff; }
    .m8-fake { margin: 10px 2px 0; font-size: .95rem; color: #4a6378; }
    .m8-tb { width: 100%; border-collapse: separate; border-spacing: 0; background: #fff; border-radius: 12px; overflow: hidden; border: 1px solid #afd1e8; font-size: 1.05rem; box-shadow: 0 3px 0 #c5deef; }
    .m8-tb th { background: linear-gradient(180deg, #2c567a, #1f395b); color: #d4edfe; padding: 7px 6px; font-size: 1rem; }
    .m8-tb td { padding: 5px 8px; text-align: center; border-top: 1px solid #d0e7f7; font-weight: 700; }
    .m8-tb tr.sum td { background: #e0f2fe; }
    .m8-tb tr.on td { background: #d8eefd; }
    .m8-tb th, .m8-tb td { white-space: nowrap; } .m8-tb.m8-t6 { font-size: 1rem; } .m8-t6 th { font-size: .95rem; padding: 6px 3px; } .m8-t6 td { padding: 5px 3px; }
    .m8-scroll { max-height: 316px; overflow-y: auto; border-radius: 12px; }
    .m8-mv { transition: transform .55s cubic-bezier(.3, .9, .4, 1); }
    .m8-lines { display: grid; gap: 9px; } .m8-lines .m8-c { width: 100%; }
    .m8-stage7 { display: grid; gap: 14px; }
    .m8-sl { border-collapse: collapse; margin: 0 auto; font-size: 1.25rem; font-weight: 800; } .m8-sl td, .m8-sl th { padding: 4px 14px; } .m8-sl tr > :first-child { border-right: 3px solid #2c85cc; } .m8-sl td:last-child { text-align: left; letter-spacing: 6px; }
    @media (max-width: 640px) { .m8-main, .m8-side { flex-basis: 100%; } .m8-main .ctrls .slider { flex: 1 1 100%; } .m8-eq { font-size: 1.05rem; } .m8-tb { font-size: .98rem; } .m8-tb td { padding: 5px 4px; } }
  `);

  /* ---------- 그림 조각 ---------- */
  /* 나무틀에 끼운 종이: 모든 그래프의 바탕 */
  function board(g, W, H) {
    M.d3.ensure();
    g.append(s('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: M.art.mat.wood('#b9824a') }), s('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: 'url(#ja-vig)' }), s('path', { d: 'M4,' + (H - 14) + ' V14 Q4,4 14,4 H' + (W - 14), fill: 'none', stroke: '#fff', 'stroke-width': 2.4, opacity: .45, 'stroke-linecap': 'round' }), s('path', { d: 'M14,' + (H - 3) + ' H' + (W - 14) + ' Q' + (W - 3) + ',' + (H - 3) + ' ' + (W - 3) + ',' + (H - 14) + ' V14', fill: 'none', stroke: '#5a3513', 'stroke-width': 2.4, opacity: .4, 'stroke-linecap': 'round' }), s('rect', { x: 11, y: 11, width: W - 22, height: H - 22, rx: 8, fill: '#f9fdff' }), s('path', { d: 'M12,' + (H - 14) + ' V19 Q12,12 19,12 H' + (W - 14), fill: 'none', stroke: '#122a49', 'stroke-width': 5, opacity: .12 }));
  }
  /* 등장인물: (x, y)는 발끝. mood('ok' | 'no' | 'hm') */
  const man = (g, nm, x, y, hh, o = {}) => { const p = M.art.PEOPLE[nm]({ h: hh, pose: 'stand', face: 'smile', ...o }), w = s('g', { 'pointer-events': 'none', transform: 'translate(' + x + ',' + y + ')' }, p); g.append(w); p.box = w; p.mood = (k) => { const [a, b] = { ok: ['cheer', 'happy'], no: ['think', 'think'], hm: ['think', 'smile'], go: ['point', 'happy'] }[k] || [o.pose || 'stand', 'smile']; p.pose(a); p.face(b); return p; }; return p; };
  /* 그래프 위에 놓는 가로로 긴 배경 그림 */
  const strip = (kind, hh, gy, o = {}) => { const v = M.svg(760, hh); v.append(M.art.scene(kind, { w: 760, h: hh, ground: gy, seed: o.seed || 5, clouds: 2, trees: o.trees == null ? 2 : o.trees })); v.setAttribute('aria-hidden', 'true'); return v; };
  /* 앞면의 윗변이 정확한 값이고, 윗면과 옆면은 두께만 나타내는 막대 */
  function bar(g, x, yTop, w, yBase, c, dp = 7) {
    const hh = yBase - yTop; if (hh < .5) return null;
    const b = s('g');
    b.append(s('path', { d: `M${x + w},${yTop} l${dp},${-dp * .6} V${yBase - dp * .6} L${x + w},${yBase} Z`, fill: mix(c, '#000000', .28) }), s('path', { d: `M${x},${yTop} l${dp},${-dp * .6} h${w} l${-dp},${dp * .6} Z`, fill: mix(c, '#ffffff', .45) }), s('rect', { x, y: yTop, width: w, height: hh, fill: M.d3.face(c), stroke: mix(c, '#000000', .22), 'stroke-width': .9 }), s('path', { d: 'M' + (x + 1.2) + ',' + (yBase - 1) + ' V' + (yTop + 1.2) + ' H' + (x + w - 1), fill: 'none', stroke: '#fff', 'stroke-width': 1.8, opacity: .6 }), s('rect', { x: x + 3, y: yTop + 3, width: Math.max(1, Math.min(6, w * .12)), height: Math.max(1, hh - 6), rx: 1.5, fill: '#fff', opacity: .2 }));
    g.append(b); return b;
  }
  const line = (g, x1, y1, x2, y2, c = '#c6def0', w = 1.5, d) => { const e = s('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-dasharray': d || null, 'stroke-linecap': 'round' }); g.append(e); return e; };
  /* 도수분포다각형 모양의 선: 두께와 하이라이트 */
  function poly(g, pts, c) {
    const p = pts.map((q) => q.join(',')).join(' ');
    g.append(s('polyline', { points: p, fill: 'none', stroke: '#122a49', 'stroke-width': 6, opacity: .16, transform: 'translate(2,4)', 'stroke-linejoin': 'round' }), s('polyline', { points: p, fill: 'none', stroke: c, 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), s('polyline', { points: p, fill: 'none', stroke: mix(c, '#ffffff', .55), 'stroke-width': 1.6, 'stroke-linejoin': 'round', transform: 'translate(0,-1.2)' }));
    pts.forEach(([x, y]) => g.append(s('circle', { cx: x, cy: y, r: 7, fill: M.d3.ball(c), 'data-d3': 1 })));
  }

  /* 1. 종이비행기 : 평균과 중앙값 */
  M.reg('g1u8a1', {
    unit: U, sec: 0, order: 1, page: 246, kind: 'op', title: '종이비행기 대회: 한 대만 멀리 날아가면',
    scene: { icon: '△', tag: '강당 종이비행기 대회', html: '일곱 명이 종이비행기를 날렸어요. 기록을 긴 널빤지 위에 공으로 올려 두면, <b>평균</b>은 널빤지가 수평을 이루는 받침 자리가 되고 <b>중앙값</b>은 한가운데 순서에 꽂힌 깃발이 돼요.', q: '파란 비행기 한 대만 아주 멀리 날아가면, 받침과 깃발 중 무엇이 움직일까?' },
    concept: '<ul><li><b>변량</b>: 자료에서 각 대상을 수량으로 나타낸 것</li><li><b>대푯값</b>: 자료의 특징이나 경향을 대표적으로 나타내는 값</li><li>(평균) = ' + fr('(변량의 총합)', '(변량의 개수)') + '</li><li><b>중앙값</b>: 변량을 작은 값부터 순서대로 나열할 때 중앙에 위치하는 값. 변량이 짝수 개이면 중앙에 위치하는 두 값의 평균이에요.</li><li>매우 크거나 작은 값이 있으면 평균은 그 값에 영향을 많이 받아요. 이럴 때는 <b>중앙값</b>이 대푯값으로 더 적절해요.</li></ul>',
    notes: { ask: ['파란 공을 옮길 때 중앙값이 그대로인 까닭은 무엇인가요?', '평균이 15 m일 때 평균보다 멀리 난 비행기는 몇 대인가요?', '중앙값을 바꾸려면 어느 공을 어디로 옮겨야 하나요?'], err: ['변량을 크기순으로 나열하지 않고 적힌 순서에서 가운데 값을 고름', '중앙값을 가장 작은 값과 가장 큰 값의 평균으로 생각함'], min: 12 },
    mount(el) {
      const A = anims(), init = [6, 8, 10, 12, 14, 16, 18], COL = ['#e2a33a', '#d8534f', '#8f63c9', '#3da36b', '#d86aa0', '#4a9fae', '#2a62d4'];
      let v = init.slice(), pred = null, okA = false, okB = false, shown = 12, goal = 12;
      const W = 760, H = 400, svg = M.svg(W, H), X = (x) => 50 + x * 16.5, BY = 262;
      board(svg, W, H);
      svg.append(M.d3.shadow(380, 372, 320, 9, .2)); const kids = s('g'); svg.append(kids);
      const mj = man(kids, 'minjun', 44, 384, 86, { look: .7 }), sa = man(kids, 'seoa', 722, 384, 86, { look: -.7 }), cheerAll = () => { mj.mood('ok'); sa.mood('ok'); fly(); A.wait(2200, () => { mj.mood(); sa.mood(); }); };
      /* 목표를 이루면 큰 종이비행기가 강당을 가로질러 난다 */
      const fly = () => { if (M.art.quiet()) return; const g = s('g', { 'pointer-events': 'none' }); g.append(s('path', { d: 'M-34,-10 L36,0 L-16,4 Z', fill: M.d3.face('#ffffff') }), s('path', { d: 'M36,0 L-16,4 L-20,22 Z', fill: '#7fa6e8' }), s('path', { d: 'M36,0 L-34,16 L-16,4 Z', fill: '#cfe0ee' })); svg.append(g); A.run(1500, (k) => { g.setAttribute('transform', 'translate(' + (60 + 720 * k) + ',' + (300 - 520 * k * (1 - k) - 80 * k) + ') rotate(' + (-24 + 40 * k) + ')'); g.setAttribute('opacity', k > .9 ? (1 - k) * 10 : 1); }, () => g.remove()); };
      const flag = s('g', { class: 'm8-mv' }), ful = s('g'), beam = s('g'), toks = s('g');
      svg.append(flag, ful, beam, toks);
      /* 널빤지 자 */
      beam.append(s('path', { d: 'M34,' + BY + ' l12,-9 h680 l-12,9 Z', fill: '#e8bd83' }), s('path', { d: 'M714,' + BY + ' l12,-9 v26 l-12,9 Z', fill: '#7d5227' }), s('rect', { x: 34, y: BY, width: 680, height: 26, fill: M.art.mat.wood('#d09a5c') }), s('path', { d: 'M34,' + (BY + 1) + ' H714', stroke: '#fff', 'stroke-width': 2, opacity: .5 }), s('path', { d: 'M34,' + (BY + 25) + ' H714', stroke: '#5b3a1a', 'stroke-width': 2, opacity: .4 }));
      for (let i = 0; i <= 40; i++) line(beam, X(i), BY + 1, X(i), BY + (i % 5 ? 6 : 10), '#5b3a1a', i % 5 ? 1.2 : 2.2);
      for (let i = 0; i <= 40; i += 5) T(beam, X(i), BY + 24, i, { sz: 16, c: '#0c213c' });
      const fl = T(flag, 0, 47, '', { sz: 18, c: '#fff' });
      flag.prepend(s('rect', { x: -3, y: 28, width: 6, height: BY - 28, rx: 3, fill: M.d3.cyl('#9aa3ad') }), s('rect', { x: -68, y: 24, width: 136, height: 34, rx: 8, fill: M.d3.face(GREEN) }));
      ful.append(s('path', { d: 'M0,' + (BY + 27) + ' L-26,340 H26 Z', fill: M.d3.face('#d9691f') }), s('path', { d: 'M0,' + (BY + 27) + ' L26,340 l9,-6 Z', fill: '#8d3e0d' }));
      const flt = T(ful, 0, 364, '', { sz: 19, c: '#a34410' });
      const tk = v.map((_, i) => {
        const g = s('g', { style: { cursor: 'grab' } }), pl = s('g', { transform: 'translate(0,-29) scale(.82)' });
        pl.append(s('path', { d: 'M-17,-5 L18,0 L-8,2 Z', fill: '#ffffff', stroke: '#8fa1b2', 'stroke-width': 1 }), s('path', { d: 'M18,0 L-8,2 L-10,11 Z', fill: mix(COL[i], '#ffffff', .35), stroke: '#6b8092', 'stroke-width': 1 }), s('path', { d: 'M18,0 L-17,8 L-8,2 Z', fill: '#d6e4ee', stroke: '#8fa1b2', 'stroke-width': 1 }));
        const b = s('circle', { r: 15, 'data-d3': 1, class: 'handle', style: { fill: M.d3.ball(COL[i]), stroke: mix(COL[i], '#000000', .4), strokeWidth: 1.5 } });
        const t = T(g, 0, 6, '', { sz: 17, c: '#fff' }); t.setAttribute('stroke', 'rgba(0,0,0,.45)'); t.setAttribute('stroke-width', 3);
        g.prepend(pl, b); toks.append(g);
        M.drag(svg, g, (p) => { if (!pred) { nudge(); return; } v[i] = Math.max(0, Math.min(40, Math.round((p.x - 50) / 16.5))); upd(); }, () => A.wait(60, check));
        return { g, pl, t };
      });
      const eq = h('div', { class: 'm8-eq' }), m1 = h('div', { class: 'm8-mis' }, h('i', {}, '1'), h('span', {}, '파란 비행기만 움직여 평균을 15 m로 만들기')), m2 = h('div', { class: 'm8-mis' }, h('i', {}, '2'), h('span', {}, '중앙값을 14 m로 만들기')), last = h('div');
      const sl = M.slider({ label: '파란 비행기', min: 0, max: 40, value: 18, fmt: (x) => x + ' m', onInput: (x) => { v[6] = x; upd(); } });
      sl.input.addEventListener('change', check); sl.input.disabled = true;
      const pb = h('div', { class: 'm8-ask' }, h('div', { class: 'm8-q' }, '먼저 예상해요. 파란 비행기를 더 멀리 보내면 무엇이 움직일까요?'), h('div', { class: 'm8-ch' }, ['평균만', '중앙값만', '둘 다'].map((t) => h('button', { class: 'm8-c', onclick: (e) => { pred = t; [...pb.querySelectorAll('.m8-c')].forEach((x) => x.classList.toggle('on', x === e.currentTarget)); sl.input.disabled = false; upd(); } }, t))));
      const nudge = () => M.shake(pb);
      function place() { ful.setAttribute('transform', 'translate(' + X(shown) + ',0)'); flt.setAttribute('x', Math.max(80, Math.min(680, X(shown))) - X(shown)); }
      function upd() {
        const m = sum(v) / 7, c = med(v), done = [];
        v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(([x, i]) => { let lv = 0; while (done.some((d) => d.lv === lv && Math.abs(d.x - x) < 2)) lv++; done.push({ x, i, lv }); });
        done.forEach((d) => { tk[d.i].g.setAttribute('transform', 'translate(' + X(d.x) + ',' + (BY - 19 - d.lv * 30) + ')'); tk[d.i].t.textContent = v[d.i]; tk[d.i].pl.style.display = done.some((o) => o.lv > d.lv && Math.abs(o.x - d.x) < 3) ? 'none' : ''; });
        flag.style.transform = 'translate(' + X(c) + 'px,0)'; fl.textContent = '중앙값 ' + c + ' m'; fl.setAttribute('x', 0); flt.textContent = '평균 ' + near(m) + ' m';
        const from = shown; goal = m; A.run(260, (k) => { if (goal !== m) return; shown = from + (m - from) * k; place(); });
        sl.set(v[6]);
        const b = asc(v).map((x, i) => (i === 3 ? '<b>[' + x + ']</b>' : x)).join(', ');
        eq.innerHTML = pred ? '작은 값부터: ' + b + '<br>평균: ' + fr(sum(v), 7) + (Number.isInteger(m) ? ' = ' : ' ≈ ') + '<b>' + M.num(m, 1) + ' m</b><br>중앙값: 넷째 값 <b>' + c + ' m</b>' : '예상을 고르면 공을 움직일 수 있어요. 공을 직접 끌거나 아래 막대를 밀어요.';
      }
      function check() {
        if (!okA && v.slice(0, 6).every((x, i) => x === init[i]) && v[6] === 39) {
          okA = true; m1.classList.add('ok'); M.cheer('평균이 15 m가 됐어요!'); cheerAll();
          M.clear(last).append(ask('지금 평균보다 멀리 난 비행기는 두 대뿐이에요. 일곱 기록을 더 잘 대표하는 값은?', [['평균', false, '평균 15 m는 39 m 하나에 끌려가 커졌어요.'], ['중앙값', true, '39라는 매우 큰 값이 있으므로 중앙값 12 m가 더 적절해요. 처음 예상과도 견주어 봐요. (처음 예상: ' + pred + ')']]));
        }
        if (okA && !okB && med(v) === 14) { okB = true; m2.classList.add('ok'); M.cheer('중앙값도 움직였어요!'); cheerAll(); }
      }
      const reset = () => { v = init.slice(); upd(); };
      el.append(M.row(h('div', { class: 'm8-main' }, h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls' }, sl.el, M.btn('처음 기록으로', reset, 'ghost')), last, fake('비행기 기록')), h('div', { class: 'm8-side' }, pb, eq, m1, m2)));
      upd(); place();
      return () => A.stop();
    },
  });

  /* 2. 신발 가게 : 최빈값 */
  const SHOP = [
    { name: '어른 신발 치수', d: [250, 235, 255, 230, 250, 240, 250, 235, 245, 230, 250, 255], unit: ' mm', c: '#c98f4e', ask: '내일 가장 많이 준비할 치수', end: '평균은 243.75 mm, 중앙값은 247.5 mm인데 그런 치수의 신발은 가게에 없어요. 가장 많이 팔린 <b>250 mm</b>를 준비하는 것이 알맞아요.' },
    { name: '운동화 색깔', d: ['흰색', '검정', '흰색', '파랑', '검정', '흰색', '빨강', '검정', '흰색', '파랑', '검정', '흰색'], unit: '', cols: { '흰색': '#e0ecf4', '검정': '#4a4a52', '파랑': '#3f7fd8', '빨강': '#d8534f' }, ask: '내일 가장 많이 준비할 색깔', end: '색깔은 더하거나 크기순으로 나열할 수 없어서 평균과 중앙값을 구할 수 없어요. 수가 아닌 자료에서는 <b>최빈값</b>이 대푯값으로 알맞아요.' },
    { name: '어린이 신발 치수', d: [205, 195, 190, 205, 195, 210, 195, 205, 200, 195, 190, 205], unit: ' mm', c: '#5fa8a0', ask: '내일 가장 많이 준비할 치수', end: '195 mm와 205 mm가 네 켤레씩 팔렸어요. 최빈값은 자료에 따라 <b>두 개 이상</b>일 수도 있어요.' },
  ];
  M.reg('g1u8a2', {
    unit: U, sec: 0, order: 2, page: 248, kind: 'op', title: '신발 가게 사장님의 주문서: 무엇을 많이 준비할까',
    scene: { icon: '▤', tag: '문 닫은 뒤 신발 가게', html: '오늘 팔린 신발 열두 켤레의 빈 상자가 계산대에 쌓여 있어요. 사장님은 이 상자를 보고 <b>내일 가장 많이 준비할 신발</b>을 정하려고 해요.', q: '평균 치수의 신발을 많이 준비하면 손님이 좋아할까?' },
    concept: '<ul><li><b>최빈값</b>: 자료의 변량 중에서 가장 많이 나타나는 값</li><li>평균과 중앙값은 하나로 정해지지만, 최빈값은 자료에 따라 <b>두 개 이상</b>일 수도 있어요.</li><li>변량이 중복되어 나타나거나 수가 아닐 때는 <b>최빈값</b>이 대푯값으로 적절해요.</li></ul>',
    notes: { ask: ['평균 치수인 신발이 가게에 없는 까닭은 무엇인가요?', '색깔 자료에서는 왜 평균을 구할 수 없나요?', '최빈값을 대푯값으로 쓰는 다른 예를 말해 볼까요?'], err: ['최빈값 대신 가장 많이 나타난 횟수를 답함', '최빈값이 두 개인데 하나만 답함'], min: 10 },
    mount(el) {
      const A = anims(); let k = 0, put = [], sel = new Set(), fin = false; const won = new Set();
      const W = 760, H = 440, box = h('div', { class: 'svgbox' }), side = h('div', { class: 'm8-side' });
      const eq = h('div', { class: 'm8-eq' }), res = h('div');
      let svg, hits, keys, nodes, colX, cnt, boss;
      const go = M.btn('이 신발로 주문하기', () => {
        const D = SHOP[k], n = keys.map((q) => D.d.filter((x) => x === q).length), mx = Math.max(...n), modes = keys.filter((_, i) => n[i] === mx);
        const pick = [...sel];
        if (pick.length === modes.length && pick.every((x) => modes.includes(x))) {
          fin = true; won.add(k); M.cheer(won.size === 3 ? '세 주문서를 모두 완성했어요!' : '알맞은 주문이에요!'); boss.mood('ok'); put.filter((j) => modes.includes(D.d[j])).forEach((j, m) => M.art.drop(nodes[j], { h: 26, ms: 520, delay: m * 45 })); modes.forEach((x) => M.art.win(svg, colX(keys.indexOf(x)), 250, { r: 70 }));
          const num = typeof D.d[0] === 'number';
          eq.innerHTML = (num ? '평균: ' + (Number.isInteger(sum(D.d) / 12 * 100) ? '' : '약 ') + '<b>' + M.num(sum(D.d) / 12, 2) + ' mm</b><br>중앙값: <b>' + M.num(med(D.d), 1) + ' mm</b><br>' : '평균: 구할 수 없음<br>중앙값: 구할 수 없음<br>') + '최빈값: <b>' + modes.map((x) => x + D.unit).join(', ') + '</b>';
          res.innerHTML = '<div class="infobox">' + D.end + '</div>'; paint();
        } else { boss.mood('no'); M.cheer('선반을 다시 살펴봐요', 'bad'); res.innerHTML = '<div class="infobox">' + (pick.every((x) => modes.includes(x)) ? '상자가 가장 높이 쌓인 칸이 더 있는지 살펴봐요.' : '고른 칸 중에 상자가 가장 높이 쌓이지 않은 칸이 있어요.') + '</div>'; }
      }, 'primary');
      function say() { const left = SHOP[k].d.length - put.length; if (fin) return; eq.innerHTML = left ? '먼저 어떤 신발이 많은지 눈으로 어림해 봐요. 그다음 상자를 눌러 선반에 정리해요.<br>남은 상자: <b>' + left + '개</b>' : '<b>' + SHOP[k].ask + '</b>' + (k === 1 ? '을' : '를') + ' 정할 차례예요. 선반의 칸을 눌러 고르고 주문해요. 여러 칸을 골라도 돼요.'; go.disabled = !!left || !sel.size; }
      function paint() { hits.forEach((r, i) => { const on = sel.has(keys[i]); r.setAttribute('fill', on ? '#ffd873' : '#ffffff'); r.setAttribute('fill-opacity', on ? .55 : .01); }); cnt.forEach((t, i) => (t.textContent = put.filter((j) => SHOP[k].d[j] === keys[i]).length + '켤레')); say(); }
      function drop(i) {
        if (put.includes(i)) return; const q = SHOP[k].d[i], c = keys.indexOf(q), lv = put.filter((j) => SHOP[k].d[j] === q).length; put.push(i);
        nodes[i].style.cursor = 'default'; nodes[i].style.pointerEvents = 'none'; nodes[i].style.transform = 'translate(' + (colX(c) - 28) + 'px,' + (348 - lv * 37) + 'px)'; paint();
        if (!M.art.quiet()) A.wait(430, () => { if (svg.isConnected) M.art.burst(svg, colX(c), 380 - lv * 37, { kind: 'dust', n: 3, spread: 26, size: 5, ms: 420 }); });
      }
      function build() {
        A.stop(); const D = SHOP[k]; put = []; sel = new Set(); fin = false; M.clear(res); svg = M.svg(W, H); svg.setAttribute('viewBox', '0 -96 760 536');
        /* 가게 앞: 줄무늬 차양과 사장님 */
        svg.append(s('rect', { x: 0, y: -96, width: 760, height: 110, fill: M.d3.face('#d7ecfa') }), s('rect', { x: 30, y: -58, width: 150, height: 58, rx: 4, fill: M.art.mat.glass('#8fd0f5'), stroke: '#fff', 'stroke-width': 4 }), s('rect', { x: 580, y: -58, width: 150, height: 58, rx: 4, fill: M.art.mat.glass('#8fd0f5'), stroke: '#fff', 'stroke-width': 4 }), s('rect', { x: 262, y: -58, width: 178, height: 38, rx: 9, fill: M.art.mat.wood('#c08a52'), filter: 'url(#jm-sh)' }));
        { const t = T(svg, 351, -32, '발 편한 신발 가게', { sz: 19, c: '#fff' }); t.setAttribute('stroke', 'rgba(70,35,8,.55)'); t.setAttribute('stroke-width', 3); t.setAttribute('paint-order', 'stroke'); }
        for (let i = 0; i < 20; i++) svg.append(s('path', { d: 'M' + i * 38 + ',-96 h38 v16 a19,12 0 0 1 -38,0 Z', fill: M.d3.face(i % 2 ? '#ffffff' : '#4a9be0') })); svg.append(s('path', { d: 'M0,-79 H760', stroke: '#0d1e35', 'stroke-width': 8, opacity: .06 }));
        boss = man(svg, 'teacher', 508, 14, 86, { look: -.4 }); board(svg, W, H);
        keys = [...new Set(D.d)]; if (typeof keys[0] === 'number') keys = asc(keys); else keys = Object.keys(D.cols);
        const cw = 690 / keys.length; colX = (c) => 35 + cw * (c + .5);
        T(svg, 32, 42, '오늘 팔린 신발 상자', { a: 'start', sz: 19, c: SUB });
        svg.append(s('rect', { x: 24, y: 100, width: 712, height: 12, rx: 4, fill: M.d3.face('#8a5a30') }));
        /* 선반 */
        svg.append(s('rect', { x: 30, y: 168, width: 700, height: 222, fill: M.art.mat.wood('#ecd3a8') }), s('rect', { x: 30, y: 168, width: 700, height: 26, fill: M.d3.face('#8a6a45'), opacity: .3 }), s('path', { d: 'M22,384 l10,-8 h696 l10,8 Z', fill: '#e2b679' }), s('rect', { x: 22, y: 384, width: 716, height: 14, rx: 2, fill: M.d3.face('#a9713a') }));
        for (let i = 0; i <= keys.length; i++) svg.append(s('rect', { x: 27 + cw * i, y: 164, width: 8, height: 222, fill: M.d3.cyl('#b57c42') }));
        hits = keys.map((q, i) => { const r = s('rect', { x: 36 + cw * i, y: 168, width: cw - 10, height: 214, fill: '#ffffff', 'fill-opacity': .01, style: { cursor: 'pointer' }, onclick: () => { if (put.length < 12 || fin) return; sel.has(q) ? sel.delete(q) : sel.add(q); paint(); } }); svg.append(r); return r; });
        keys.forEach((q, i) => T(svg, colX(i), 420, q + D.unit, { sz: 19 }));
        cnt = keys.map((q, i) => T(svg, colX(i), 156, '0켤레', { sz: 17, c: '#8a4a12' }));
        nodes = D.d.map((q, i) => {
          const c = D.cols ? D.cols[q] : D.c, g = s('g', { class: 'm8-mv', style: { cursor: 'pointer', transform: 'translate(' + (32 + i * 58.5) + 'px,67px)' }, onclick: () => drop(i) });
          bar(g, 0, 0, 50, 32, c, 6); g.append(s('rect', { x: 0, y: 0, width: 50, height: 7, fill: mix(c, '#000000', .2) }));
          T(g, 25, 25, q, { sz: 17, c: q === '검정' ? '#fff' : INK, halo: q === '파랑' || q === '빨강' ? '#ffffff' : null }); svg.append(g); return g;
        });
        M.clear(box).append(svg); paint();
      }
      side.append(eq, go, res);
      el.append(h('div', { class: 'm8-top' }, M.seg(SHOP.map((x, i) => ({ label: x.name, value: i })), 0, (v) => { k = v; build(); })), M.row(h('div', { class: 'm8-main' }, box, h('div', { class: 'ctrls' }, M.btn('남은 상자 모두 정리', () => SHOP[k].d.forEach((_, i) => A.wait(i * 70, () => drop(i)))), M.btn('다시 쌓기', build, 'ghost')), fake('판매 기록')), side));
      build();
      return () => A.stop();
    },
  });

  /* 3. 토마토 덩굴 : 줄기와 잎 그림 */
  M.reg('g1u8a3', {
    unit: U, sec: 1, order: 1, page: 251, kind: 'op', title: '토마토 덩굴에 잎 달기: 줄기와 잎 그림',
    scene: { icon: '❧', tag: '학교 텃밭 수확 날', html: '텃밭의 토마토 열다섯 포기에서 딴 <b>개수</b>를 이름표에 적었어요. 이름표가 뒤죽박죽이라 많이 열린 포기가 어느 정도인지 알기 어려워요.', q: '이름표의 수를 하나도 버리지 않으면서 한눈에 보이게 정리할 수 있을까?' },
    concept: '<ul><li>십의 자리 숫자를 <b>줄기</b>, 일의 자리 숫자를 <b>잎</b>으로 정해요.</li><li>줄기는 작은 값부터 세로로, 잎은 작은 값부터 가로로 써요. <b>중복된 변량은 중복된 횟수만큼</b> 써요.</li><li>그림 위에 1|2가 무엇을 뜻하는지 적어요.</li><li>줄기와 잎 그림에서는 원래의 변량을 모두 알 수 있고, 자료의 분포 상태도 쉽게 알아볼 수 있어요.</li></ul>',
    notes: { ask: ['7처럼 한 자리 수는 어느 줄기에 달아야 하나요?', '23이 세 번 나오면 잎 3은 몇 번 써야 하나요?', '원래의 수를 하나씩 다시 읽어 볼까요?'], err: ['같은 잎을 한 번만 씀', '최빈값을 답할 때 줄기를 빼고 잎만 말함'], min: 12 },
    mount(el) {
      const A = anims(), D = [23, 14, 35, 7, 29, 23, 12, 40, 18, 21, 9, 23, 31, 14, 26];
      let left, rows, sorted, nodes, cur, farmer;
      const W = 760, H = 480, svg = M.svg(W, H), eq = h('div', { class: 'm8-eq' }), qs = h('div', { style: 'display:grid;gap:12px' });
      const RY = (r) => 172 + r * 60, LX = (i) => 196 + i * 76;
      const sortB = M.btn('잎을 작은 값부터 정리하기', () => { sorted = true; rows.forEach((r) => { r.sort((a, b) => D[a] - D[b]); r.forEach((i, j) => pos(i, LX(j), RY(Math.floor(D[i] / 10)))); }); say(); quiz(0); }, 'primary');
      const pos = (i, x, y) => { nodes[i].g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; };
      function say() {
        sortB.disabled = !!left.length || sorted;
        eq.innerHTML = left.length ? '밝게 켜진 이름표의 수를 보고 알맞은 <b>줄기</b>를 눌러요. 이름표를 줄기까지 끌어도 돼요.<br>남은 이름표: <b>' + left.length + '장</b>' : !sorted ? '잎을 모두 달았어요. 이제 잎을 <b>작은 값부터</b> 정리해요.' : '줄기와 잎 그림을 완성했어요. 원래의 수 열다섯 개가 모두 살아 있어요.';
      }
      const mark = (vals) => nodes.forEach((n, i) => n.lf.setAttribute('stroke', vals.includes(D[i]) ? '#e0762a' : '#2c6b32') || n.lf.setAttribute('stroke-width', vals.includes(D[i]) ? 4.5 : 1.5));
      const Q = [
        ['잎이 가장 많은 줄기는?', [['1', false, '줄기 1에는 잎이 4개 있어요.'], ['2', true, '줄기 2에 잎이 6개 있어요. 20개대인 포기가 가장 많아요.'], ['3', false, '줄기 3에는 잎이 2개 있어요.']], () => mark([21, 23, 26, 29])],
        ['최빈값은?', [['3개', false, '잎만 읽었어요. 줄기까지 함께 읽어요.'], ['14개', false, '14는 두 번 나와요. 더 많이 나온 수가 있어요.'], ['23개', true, '줄기 2에 잎 3이 세 번 있어요.']], () => mark([23])],
        ['열다섯 포기의 중앙값은?', [['23개', true, '작은 값부터 여덟째 값이 23이에요.'], ['21개', false, '21은 작은 값부터 일곱째 값이에요. 여덟째를 찾아요.'], ['26개', false, '작은 값부터 다시 세어 봐요. 가운데는 여덟째예요.']], () => mark([23])],
        ['다섯째로 많이 딴 포기의 개수는?', [['14개', false, '작은 값부터 센 다섯째예요. 큰 값부터 세어 봐요.'], ['26개', true, '큰 값부터 40, 35, 31, 29, 26이에요.'], ['29개', false, '29는 큰 값부터 넷째예요.']], () => mark([26])],
      ];
      function quiz(i) { M.clear(qs); mark([]); if (i >= Q.length) { ripe(); qs.append(M.info('<b>완성!</b> 줄기와 잎 그림에서는 원래의 변량과 분포 상태를 함께 읽을 수 있어요.')); return; } const nx = M.btn(i < 3 ? '다음 질문 ▶' : '마무리 ▶', () => quiz(i + 1), 'primary'); nx.style.display = 'none'; qs.append(ask('질문 ' + (i + 1) + '. ' + Q[i][0], Q[i][1], () => { Q[i][2](); nx.style.display = ''; }, i === 3 ? '덩굴을 모두 읽었어요!' : '맞아요!'), nx); }
      /* 다 읽으면 가운데 줄기에 토마토가 차례로 익는다 */
      function ripe() { farmer.mood('ok'); const g = s('g', { 'pointer-events': 'none' }); svg.append(g); [[58, 152], [140, 200], [56, 262], [142, 322], [58, 382]].forEach(([x, y], j) => { const t = s('g'); t.append(s('path', { d: 'M100,' + (y - 4) + ' Q' + (x + 100) / 2 + ',' + (y - 18) + ' ' + x + ',' + (y - 10), fill: 'none', stroke: '#6d9a47', 'stroke-width': 4, 'stroke-linecap': 'round' }), s('circle', { cx: x, cy: y + 6, r: 16, fill: M.d3.ball('#ef4b3c'), 'data-d3': 1 }), s('path', { d: 'M' + x + ',' + (y - 9) + ' l-9,4 6,1 -3,6 6,-5 6,5 -3,-6 6,-1 Z', fill: '#3f8f3e' })); g.append(t); M.art.pop(t, { delay: j * 130 }); }); M.art.win(svg, 380, 280); }
      function tray() { left.forEach((i, j) => { pos(i, 52 + j * 47, 62); nodes[i].card.setAttribute('fill', i === cur ? '#ffd873' : '#f3f9fe'); nodes[i].card.setAttribute('stroke-width', i === cur ? 3.5 : 1.5); }); }
      function put(i, r, quiet) {
        if (!left.includes(i)) return;
        if (Math.floor(D[i] / 10) !== r) { farmer.mood('no'); M.cheer('십의 자리 숫자를 다시 봐요', 'bad'); tray(); return; }
        left = left.filter((x) => x !== i); rows[r].push(i); const n = nodes[i]; n.g.classList.add('m8-mv'); n.card.style.display = 'none'; n.ct.style.display = 'none'; n.leaf.style.display = ''; n.g.style.pointerEvents = 'none'; farmer.mood();
        pos(i, LX(rows[r].length - 1), RY(r)); cur = left[0]; tray(); say(); if (!left.length && !quiet) M.cheer('잎을 모두 달았어요!');
      }
      function build() {
        A.stop(); M.clear(svg); M.clear(qs); left = D.map((_, i) => i); rows = [[], [], [], [], []]; sorted = false; cur = 0; board(svg, W, H);
        svg.append(s('rect', { x: 22, y: 84, width: 716, height: 11, rx: 4, fill: M.d3.face('#8a5a30') }));
        T(svg, 100, 130, '줄기', { sz: 20 }); T(svg, 410, 130, '잎', { sz: 20 }); T(svg, 728, 130, '(1|2는 12개)', { a: 'end', sz: 18, c: SUB });
        /* 밭 흙과 덩굴, 돌보는 사람 */
        svg.append(s('path', { d: 'M12,' + (H - 28) + ' Q200,' + (H - 40) + ' 400,' + (H - 29) + ' T748,' + (H - 32) + ' V' + (H - 18) + ' Q748,' + (H - 12) + ' 740,' + (H - 12) + ' H20 Q12,' + (H - 12) + ' 12,' + (H - 18) + ' Z', fill: M.art.mat.soil('#a5764c') })); farmer = man(svg, 'seoa', 706, H - 18, 124, { look: -.7 });
        svg.append(M.d3.shadow(100, 456, 62, 7), s('path', { d: 'M100,444 C92,380 110,300 98,140', fill: 'none', stroke: '#4f7a34', 'stroke-width': 15, 'stroke-linecap': 'round' }), s('path', { d: 'M97,440 C89,380 106,300 95,142', fill: 'none', stroke: '#9cc46a', 'stroke-width': 4, 'stroke-linecap': 'round' }));
        rows.forEach((_, r) => {
          const y = RY(r);
          svg.append(s('path', { d: 'M100,' + (y + 2) + ' C220,' + (y + 24) + ' 420,' + (y + 14) + ' 652,' + (y + 20), fill: 'none', stroke: '#6d9a47', 'stroke-width': 5, 'stroke-linecap': 'round' }), s('circle', { cx: 100, cy: y, r: 24, fill: M.d3.ball('#a9753e'), 'data-d3': 1 }));
          const t = T(svg, 100, y + 9, r, { sz: 26, c: '#fff' }); t.setAttribute('stroke', 'rgba(0,0,0,.4)'); t.setAttribute('stroke-width', 3);
          svg.append(s('rect', { x: 26, y: y - 28, width: 706, height: 56, rx: 12, fill: '#ffffff', 'fill-opacity': .01, style: { cursor: 'pointer' }, onclick: () => { if (cur != null) put(cur, r); } }));
        });
        nodes = D.map((v, i) => {
          const g = s('g'), card = s('rect', { x: -21, y: -22, width: 42, height: 42, rx: 7, fill: '#f3f9fe', stroke: '#c9a35c', 'stroke-width': 1.5 }), ct = T(g, 0, 6, v, { sz: 21 });
          const lf = s('path', { d: 'M-26,10 C-24,-18 6,-26 28,-14 C26,12 2,26 -26,10 Z', fill: M.d3.face('#69ad4f'), stroke: '#2c6b32', 'stroke-width': 1.5 }), leaf = s('g', { style: { display: 'none' } });
          leaf.append(lf, s('path', { d: 'M-25,10 C-8,4 10,-4 26,-13', fill: 'none', stroke: '#d6efb4', 'stroke-width': 1.6 })); T(leaf, 0, 8, v % 10, { sz: 25, halo: '#e9f7d8' });
          g.prepend(card); g.append(leaf); svg.append(g);
          let st = null; M.drag(svg, g, (p) => { if (!left.includes(i)) return; if (!st) st = [p.x, p.y]; if (Math.hypot(p.x - st[0], p.y - st[1]) > 6) st[2] = 1; if (st[2]) { cur = i; g.classList.remove('m8-mv'); pos(i, p.x, p.y); st[3] = p.y; } }, () => { const y = st && st[3]; const mv = st && st[2]; st = null; if (!left.includes(i)) return; cur = i; g.classList.add('m8-mv'); if (mv && y > 142) put(i, Math.max(0, Math.min(4, Math.round((y - 172) / 60)))); else tray(); });
          return { g, card, ct, leaf, lf };
        });
        tray(); nodes.forEach((n) => n.g.classList.add('m8-mv')); say();
      }
      el.append(M.row(h('div', { class: 'm8-main' }, h('div', { class: 'svgbox' }, svg), h('div', { class: 'ctrls' }, sortB, M.btn('남은 잎 모두 달기', () => left.slice().forEach((i, j) => A.wait(j * 80, () => put(i, Math.floor(D[i] / 10), true)))), M.btn('처음부터', build, 'ghost')), fake('수확 기록')), h('div', { class: 'm8-side' }, eq, qs)));
      build();
      return () => A.stop();
    },
  });

  /* 4. 달팽이 : 계급의 크기와 히스토그램, 도수분포다각형 */
  M.reg('g1u8a4', {
    unit: U, sec: 2, order: 1, page: 255, kind: 'op', title: '달팽이 달리기: 계급의 크기를 바꾸면 보이는 것',
    scene: { icon: '◎', tag: '느릿느릿 달팽이 경주', html: '달팽이 서른 마리가 5분 동안 기어간 거리(cm)를 쟀어요. 사육사는 <b>빠른 무리와 느린 무리가 따로 있는 것 같다</b>고 말해요.', q: '같은 기록인데도 묶는 간격에 따라 두 무리가 보이기도 하고 숨기도 할까?' },
    concept: '<ul><li><b>계급</b>: 변량을 일정한 간격으로 나눈 구간. 구간의 너비가 <b>계급의 크기</b>예요.</li><li><b>도수</b>: 각 계급에 속하는 변량의 개수</li><li>일반적으로 계급은 <b>5개~15개</b> 정도로 하고, 계급의 크기는 모두 같게 해요.</li><li><b>히스토그램</b>: 계급의 크기를 가로로, 도수를 세로로 하는 직사각형으로 나타낸 그래프</li><li><b>도수분포다각형</b>: 각 직사각형의 윗변의 중앙에 점을 찍고, 양 끝에 도수가 0인 계급이 하나씩 더 있는 것으로 생각하여 그 중앙에 찍은 점까지 선분으로 연결한 그래프</li></ul>',
    notes: { ask: ['계급의 크기가 20 cm일 때 무엇을 알 수 없게 되었나요?', '계급이 너무 많으면 왜 보기 어려운가요?', '도수분포표만 보고 가장 빠른 달팽이의 기록을 정확히 알 수 있나요?'], err: ['40을 "30 이상 40 미만"인 계급에 넣음', '도수분포다각형의 양 끝을 가로축까지 연결하지 않음'], min: 15 },
    mount(el) {
      /* 달팽이 한 마리: 껍데기의 가운데가 (0,0) */
      const snail = () => { const g = s('g'); g.append(s('path', { d: 'M-9,7.6 Q-4,3 6,4 Q8,-1 9,-4 M8,1 Q11,-1 13,-4', fill: 'none', stroke: '#b98f5c', 'stroke-width': 1.7, 'stroke-linecap': 'round' }), s('path', { d: 'M-12,8 Q-6,3 5,4.6 Q8,1.5 11.4,2.6 Q12.6,6 9,8 Z', fill: '#d8b27e' }), s('circle', { r: 7.2, fill: M.d3.ball('#d98a3a'), 'data-d3': 1 }), s('path', { d: 'M3.6,1 A3.8,3.8 0 1 1 0,-3.6 A2.4,2.4 0 0 1 1,1', fill: 'none', stroke: '#fff', 'stroke-width': 1.3, opacity: .8, 'stroke-linecap': 'round' })); return g; };
      /* 다각형이 완성되면 큰 달팽이가 선을 따라 기어간다 */
      const crawl = () => { if (M.art.quiet()) return; const c = counts(), P = [[X(20 - z / 2), 384], ...c.map((v, i) => [X(20 + (i + .5) * z), Y(v)]), [X(60 + z / 2), 384]], L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), sumL = sum(L), g = s('g', { 'pointer-events': 'none' }), sn = snail(); sn.setAttribute('transform', 'translate(0,-17) scale(2.1)'); g.append(sn); svg.append(g); A.run(2100, (k) => { let d = k * sumL, i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const f = d / L[i], a = P[i], b = P[i + 1]; g.setAttribute('transform', 'translate(' + (a[0] + (b[0] - a[0]) * f) + ',' + (a[1] + (b[1] - a[1]) * f) + ') rotate(' + Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + ')'); }, () => { M.art.win(svg, P[P.length - 1][0], 360, { r: 60 }); setTimeout(() => g.remove(), 900); }); };
      const A = anims(), D = [23, 26, 28, 30, 31, 31, 32, 32, 33, 34, 35, 36, 38, 40, 41, 43, 45, 45, 46, 46, 47, 47, 48, 48, 50, 51, 53, 55, 56, 59];
      let z = 10, step = 0, open = false, sel = -1; const done = new Set();
      const W = 760, H = 440, svg = M.svg(W, H), X = (v) => 74 + (v - 8) * 10.1, Y = (v) => 384 - v * 18.2;
      board(svg, W, H); const grid = s('g'), bars = s('g'), balls = s('g'), top = s('g'); svg.append(grid, bars, balls, top);
      for (let v = 2; v <= 18; v += 2) { line(grid, 58, Y(v), 726, Y(v)); T(grid, 48, Y(v) + 6, v, { a: 'end', sz: 16, c: SUB }); }
      line(grid, 58, 40, 58, 384, '#1f395b', 3); grid.append(s('path', { d: 'M58,384 H76 l5,-9 l7,18 l5,-9 H730', fill: 'none', stroke: '#1f395b', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
      T(grid, 48, 402, 0, { a: 'end', sz: 16, c: SUB }); T(grid, 24, 32, '(마리)', { a: 'start', sz: 16, c: SUB }); T(grid, 738, 426, '(cm)', { a: 'end', sz: 16, c: SUB });
      const nd = D.map((v) => { const g = s('g', { class: 'm8-mv', style: { pointerEvents: 'none' } }); g.append(snail()); balls.append(g); return g; });
      const counts = () => { const n = 40 / z; return Array.from({ length: n }, (_, i) => D.filter((v) => v >= 20 + i * z && v < 20 + (i + 1) * z).length); };
      const tb = h('div', { class: 'm8-scroll' }), eq = h('div', { class: 'm8-eq' }), pol = h('div', { class: 'ctrls', style: 'margin:0' }), ctl = h('div', { class: 'ctrls' });
      const m1 = h('div', { class: 'm8-mis' }, h('i', {}, '1'), h('span', {}, '두 무리가 뚜렷하게 보이는 계급의 크기 정하기')), m2 = h('div', { class: 'm8-mis' }, h('i', {}, '2'), h('span', {}, '그 그래프로 도수분포다각형 그리기'));
      const next = M.btn('', () => { step++; draw(); if (step === 3 && z >= 4 && z <= 8) { m2.classList.add('ok'); M.cheer('도수분포다각형 완성!'); crawl(); } });
      const fix = M.btn('이 크기로 정하기', () => {
        const n = 40 / z;
        if (n >= 5 && n <= 15) { done.add(1); m1.classList.add('ok'); M.cheer('두 무리가 잘 보여요!'); eq.innerHTML = '계급의 개수는 <b>' + n + '</b>' + (n === 5 ? '예요' : '이에요') + '. 낮은 골짜기를 사이에 두고 <b>봉우리가 둘</b> 보여요. 이제 도수분포다각형을 그려요.'; draw(true); } else { M.cheer('다른 크기도 해 봐요', 'bad'); eq.innerHTML = n < 5 ? '계급의 개수가 <b>' + n + '</b>뿐이라 두 무리 사이의 골짜기가 묻혔어요. 계급의 크기를 줄여 봐요.' : '계급의 개수가 <b>' + n + '</b>이나 되어 막대가 들쭉날쭉해요. 계급의 크기를 키워 봐요.'; }
      }, 'primary');
      function draw(keep) {
        const c = counts(), n = c.length; M.clear(bars); M.clear(top);
        c.forEach((v, i) => { const x = X(20 + i * z), w = z * 10.1; const b = bar(bars, x, Y(v), w, 384, i === sel ? '#f0b63c' : '#8fc3a4', 5); if (b) { b.style.cursor = 'pointer'; M.keyClick(b).addEventListener('click', () => { sel = sel === i ? -1 : i; draw(true); }); } });
        for (let i = 0; i <= n; i++) { const e = 20 + i * z; line(top, X(e), 384, X(e), 390, '#1f395b', 2); if (z > 2 || i % 2 === 0) T(top, X(e), 408, e, { sz: 16 }); }
        const seen = {}; D.forEach((v, i) => { const k = Math.floor((v - 20) / z), lv = seen[k] = (seen[k] || 0) + 1; nd[i].style.transform = 'translate(' + X(20 + (k + .5) * z) + 'px,' + (Y(lv) + 9.1) + 'px)'; nd[i].style.opacity = step ? .28 : 1; });
        if (step) {
          const pts = c.map((v, i) => [X(20 + (i + .5) * z), Y(v)]), ends = [[X(20 - z / 2), 384], [X(60 + z / 2), 384]];
          if (step >= 2) ends.forEach(([x], i) => { const x0 = i ? X(60) : X(20 - z); if (x0 >= 60) top.append(s('rect', { x: x0, y: 356, width: z * 10.1, height: 28, fill: 'none', stroke: '#b98a4a', 'stroke-width': 2, 'stroke-dasharray': '5 5' })); });
          if (step === 3) poly(top, [ends[0], ...pts, ends[1]], RED); else [...pts, ...(step === 2 ? ends : [])].forEach(([x, y]) => top.append(s('circle', { cx: x, cy: y, r: 7, fill: M.d3.ball(RED), 'data-d3': 1 })));
        }
        M.clear(tb).append(h('table', { class: 'm8-tb', html: '<tr><th>거리(cm)</th><th>달팽이 수(마리)</th></tr>' + c.map((v, i) => '<tr class="' + (i === sel ? 'on' : '') + '"><td>' + (20 + i * z) + (i ? ' ~ ' : '<small>이상</small> ~ ') + (20 + (i + 1) * z) + (i ? '' : '<small>미만</small>') + '</td><td>' + v + '</td></tr>').join('') + '<tr class="sum"><td>합계</td><td>30</td></tr>' }));
        next.textContent = ['① 윗변의 중앙에 점 찍기', '② 양 끝에 도수 0인 계급의 점 찍기', '③ 점을 선분으로 연결하기', '다각형 완성'][step]; next.disabled = step === 3 || !done.has(1);
        if (keep) return;
        if (sel < 0 && open) eq.innerHTML = step ? ['', '각 직사각형의 <b>윗변의 중앙</b>에 점을 찍었어요.', '양 끝에 <b>도수가 0인 계급</b>이 하나씩 더 있다고 생각하고 그 중앙에 점을 찍었어요.', '점을 모두 연결했어요. 계급의 크기를 바꾸어 다른 모양과 견주어 봐요.'][step] : '계급의 크기 <b>' + z + ' cm</b>, 계급의 개수 <b>' + n + '</b><br>공 하나가 달팽이 한 마리예요. 막대를 누르면 표에서 같은 계급이 켜져요.';
      }
      const seg = M.seg([20, 10, 8, 5, 4, 2].map((v) => ({ label: v + ' cm', value: v })), z, (v) => { z = v; step = 0; sel = -1; first.remove(); draw(); });
      const first = ask('기록이 딱 <b>40 cm</b>인 달팽이는 어느 계급에 들어갈까요?', [['30 이상 40 미만', false, '"미만"에는 그 수가 들어가지 않아요. 40은 40 미만이 아니에요.'], ['40 이상 50 미만', true, '"이상"에는 그 수가 들어가요. 이제 계급의 크기를 바꿀 수 있어요.']], () => { open = true; ctl.style.display = ''; mis.style.display = ''; side.append(eq, tb); draw(); });
      ctl.append(h('b', {}, '계급의 크기'), seg, fix); ctl.style.display = 'none'; pol.append(next);
      const mis = h('div', { class: 'm8-lines', style: 'display:none' }, m1, m2, pol);
      const side = h('div', { class: 'm8-side' }, first);
      el.append(M.row(h('div', { class: 'm8-main' }, h('div', { class: 'svgbox' }, svg), ctl, mis, fake('달팽이 기록')), side));
      draw();
      return () => A.stop();
    },
  });

  /* 5. 눈속임 그래프 */
  const TRICK = ['세로축이 0에서 시작하지 않아요', '계급의 크기가 서로 달라요', '세로축의 눈금 간격이 고르지 않아요', '속임수를 찾지 못했어요'];
  const CASES = [
    { tab: '과자 광고', head: '새콤칩 만족도, 한 달 만에 껑충!', a: 0, un: ['(점)', ''], why: '세로축이 80에서 시작해서 82점과 86점의 막대 길이가 3배쯤 차이 나 보여요. 실제 차이는 4점이에요.' },
    { tab: '만화방 소식', head: '20분에서 40분 사이에 손님이 확 몰려요!', a: 1, un: ['(명)', '(분)'], why: '한 계급만 크기가 20분이고 나머지는 10분이에요. 같은 크기로 다시 나누면 8명과 7명이라 유난히 몰리지 않았어요.' },
    { tab: '낮잠 연구', head: '낮잠 시간은 여러 계급에 고르게 퍼져 있어요!', a: 2, un: ['(명)', '(분)'], why: '0, 2, 4, 8, 24를 같은 간격으로 놓았어요. 눈금을 고르게 놓으면 30분 이상 40분 미만인 계급에 24명이나 모인 것이 드러나요.' },
    { tab: '도토리 신문', head: '도토리를 10개 이상 15개 미만 주운 사람이 가장 많아요', a: 3, un: ['(명)', '(개)'], why: '세로축이 0에서 시작하고, 계급의 크기와 눈금 간격이 모두 고르며, 제목도 그래프와 맞아요.' },
  ];
  M.reg('g1u8a5', {
    unit: U, sec: 2, order: 2, page: 260, kind: 'op', title: '그래프 수사대: 눈속임을 찾아라',
    scene: { icon: '◐', tag: '그래프 사건 네 건', html: '게시판에 붙은 그래프 네 장을 조사해 달라는 부탁이 왔어요. 적힌 수는 거짓이 아닌데 <b>그리는 방법</b> 때문에 다르게 보이는 그래프가 섞여 있대요.', q: '수는 그대로인데 어떻게 그리면 사람의 눈을 속일 수 있을까?' },
    concept: '<ul><li>도수분포표에서 <b>계급의 크기</b>가 일정한지 확인해요.</li><li>그래프의 <b>눈금 간격</b>이 일정한지 확인해요.</li><li>막대의 길이를 견줄 때는 <b>세로축이 0에서 시작</b>하는지 확인해요. 0이 아닌 수에서 시작하면 작은 차이가 크게 보일 수 있어요.</li><li>제목의 주장이 그래프의 수와 맞는지도 확인해요.</li></ul>',
    notes: { ask: ['적힌 수는 같은데 왜 느낌이 달라졌나요?', '세로축을 0부터 그리면 막대의 길이는 어떻게 달라지나요?', '이 그래프를 만든 사람은 무엇을 강조하고 싶었을까요?'], err: ['눈금을 읽지 않고 막대나 선의 모양만 보고 판단함', '모든 그래프에 속임수가 있다고 생각함'], min: 12 },
    mount(el) {
      const A = anims(); let k = 0, t = 0; const solved = new Set();
      const low = h('div', { style: 'margin-top:12px' });
      const W = 760, H = 430, svg = M.svg(W, H), side = h('div', { class: 'm8-side' }), tabs = h('div', { class: 'seg' }), B = 372, TOP = 96, HH = B - TOP;
      const axis = (g, un) => { line(g, 82, 84, 82, B, '#1f395b', 3); line(g, 82, B, 722, B, '#1f395b', 3); T(g, 72, 76, un[0], { a: 'end', sz: 16, c: SUB }); if (un[1]) T(g, 734, 402, un[1], { a: 'end', sz: 16, c: SUB }); };
      const tick = (g, y, v, o = 1) => { const q = s('g', { opacity: o }); line(q, 82, y, 722, y); T(q, 72, y + 6, v, { a: 'end', sz: 17, c: SUB }); g.append(q); };
      /* 사건 게시판: 해결한 그래프마다 초록 도장이 찍힌다 */
      const wall = M.svg(760, 128), pins = s('g'); wall.setAttribute('aria-hidden', 'true'); wall.append(s('rect', { x: 0, y: 0, width: 760, height: 128, fill: M.d3.face('#dbeefb') }), s('rect', { x: 0, y: 112, width: 760, height: 16, fill: M.art.mat.wood('#cf9d68') }), s('rect', { x: 176, y: 8, width: 408, height: 92, rx: 7, fill: M.art.mat.wood('#a8743f'), filter: 'url(#jm-sh)' }), s('rect', { x: 184, y: 16, width: 392, height: 76, rx: 3, fill: M.art.mat.fabric('#d9b98a') }), pins);
      const cop = man(wall, 'haneul', 100, 121, 108, { look: .7 }), pal = man(wall, 'jiu', 662, 121, 108, { look: -.7 }), lens = s('g', { transform: 'translate(142,60) rotate(18)' }); lens.append(s('path', { d: 'M0,14 V36', stroke: '#7a4a24', 'stroke-width': 7, 'stroke-linecap': 'round' }), s('circle', { r: 14, fill: M.art.mat.glass('#bfe3f7'), stroke: '#c9a03a', 'stroke-width': 4, 'data-d3': 1 })); wall.append(lens); cop.pose('point');
      const pin = (hit) => { M.clear(pins); [0, 1, 2, 3].forEach((i) => { const g = s('g', { transform: 'translate(' + (232 + i * 98) + ',54) rotate(' + [-3, 2, -2, 3][i] + ')' }), G = [[14, 32], [12, 18, 32, 28, 10], [8, 14, 34, 12, 6], [8, 20, 34, 22, 12]][i]; g.append(s('rect', { x: -38, y: -29, width: 76, height: 60, fill: M.art.mat.paper('#ffffff'), filter: 'url(#jm-sh)' })); if (i === 2) g.append(s('polyline', { points: '-32,24 ' + G.map((v, j) => (-20 + j * 11) + ',' + (24 - v)).join(' ') + ' 34,24', fill: 'none', stroke: '#7a52c0', 'stroke-width': 3, 'stroke-linejoin': 'round' })); else G.forEach((v, j) => { const w = 58 / G.length; g.append(s('rect', { x: -29 + j * w, y: 24 - v, width: w - 2, height: v, fill: ['#e0762a', '#8fc3a4', '', '#c98f4e'][i] })); }); g.append(s('circle', { cx: 0, cy: -25, r: 4.5, fill: M.d3.ball('#e2483d'), 'data-d3': 1 })); if (i === k) g.prepend(s('rect', { x: -43, y: -34, width: 86, height: 70, rx: 5, fill: '#ffd873' })); if (solved.has(i)) { const m = s('g', { transform: 'translate(24,18)' }); m.append(s('circle', { r: 14, fill: '#e3f6ea', stroke: '#11895c', 'stroke-width': 3, 'data-d3': 1 }), s('path', { d: 'M-6,0 l4,5 8,-10', fill: 'none', stroke: '#11895c', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); g.append(m); if (i === hit) setTimeout(() => m.isConnected && M.art.pop(m.firstChild, { ms: 460 }), 30); } pins.append(g); }); };
      function draw() {
        const C = CASES[k]; M.clear(svg); board(svg, W, H); T(svg, 380, 52, C.head, { sz: 23, c: '#8a2f18' });
        const g = s('g'); svg.append(g);
        if (k === 0) {
          const lo = 80 * (1 - t), hi = 88 + 12 * t, Y = (v) => B - (v - lo) / (hi - lo) * HH, st = [2, 5, 10, 20].find((q) => q / (hi - lo) * HH >= 26);
          for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st) tick(g, Y(v), v);
          axis(g, C.un); [['지난달', 82, '#8fb6d9'], ['이번 달', 86, '#e0762a']].forEach(([n, v, c], i) => { bar(g, 200 + i * 250, Y(v), 120, B, c, 12); T(g, 262 + i * 250, Y(v) - 14, v + '점', { sz: 21, halo: '#f9fdff' }); T(g, 260 + i * 250, 402, n, { sz: 19 }); });
        } else if (k === 1) {
          const Y = (v) => B - v / 16 * HH, X = (v) => 112 + v * 9.6; for (let v = 0; v <= 16; v += 4) tick(g, Y(v), v); axis(g, C.un);
          [6, 9].forEach((v, i) => bar(g, X(i * 10), Y(v), 96, B, '#8fc3a4'));
          if (t < .02) bar(g, X(20), Y(15), 192, B, '#e0762a'); else [8, 7].forEach((v, i) => bar(g, X(20 + i * 10), Y(15 + (v - 15) * t), 96, B, '#e0a05c'));
          [5, 5].forEach((v, i) => bar(g, X(40 + i * 10), Y(v), 96, B, '#8fc3a4'));
          [0, 10, 20, 30, 40, 50, 60].forEach((v) => { if (v !== 30 || t > .5) T(g, X(v), 402, v, { sz: 17 }); });
        } else if (k === 2) {
          const L = [0, 2, 4, 8, 24], f = (v) => { let i = 0; while (i < 3 && v > L[i + 1]) i++; return (i + (v - L[i]) / (L[i + 1] - L[i])) / 4; }, Y = (v) => B - ((1 - t) * f(v) + t * v / 24) * HH, X = (v) => 82 + v * 8.2;
          L.forEach((v) => tick(g, Y(v), v)); if (t > .5) [12, 16, 20].forEach((v) => tick(g, Y(v), v, (t - .5) * 2)); axis(g, C.un);
          const V = [4, 8, 24, 6, 2]; poly(g, [[X(5), B], ...V.map((v, i) => [X(15 + i * 10), Y(v)]), [X(65), B]], '#7a52c0');
          V.forEach((v, i) => T(g, X(15 + i * 10) + (i > 2 ? 24 : i < 2 ? -24 : 0), Y(v) - 13, v + '명', { sz: 18, halo: '#f9fdff' })); [0, 10, 20, 30, 40, 50, 60, 70].forEach((v) => v && T(g, X(v), 402, v, { sz: 17 }));
        } else {
          const Y = (v) => B - v / 12 * HH, X = (v) => 112 + v * 23; for (let v = 0; v <= 12; v += 2) tick(g, Y(v), v); axis(g, C.un);
          [2, 6, 11, 7, 4].forEach((v, i) => bar(g, X(i * 5), Y(v), 115, B, '#c98f4e')); [0, 5, 10, 15, 20, 25].forEach((v) => T(g, X(v), 402, v, { sz: 17 }));
        }
      }
      const move = (to) => { A.stop(); const a = t; A.run(800, (q) => { t = a + (to - a) * q; draw(); }); };
      function fixer() {
        if (k === 3) return h('div');
        if (k === 0) { const sl = M.slider({ label: '세로축이 시작하는 값', min: 0, max: 80, step: 10, value: 80, fmt: (v) => v + '점', onInput: (v) => { A.stop(); t = (80 - v) / 80; draw(); } }); return h('div', { class: 'm8-eq' }, '시작하는 값을 0까지 내리면서 두 막대를 견주어 봐요.', sl.el, M.btn('0부터 그리기', () => { sl.set(0); move(1); })); }
        return h('div', { class: 'm8-eq' }, h('div', { style: 'margin-bottom:8px' }, '같은 자료를 두 가지로 그려 견주어 봐요.'), M.seg([{ label: '게시판 그래프', value: 0 }, { label: '바르게 그린 그래프', value: 1 }], t > .5 ? 1 : 0, move));
      }
      function show() {
        A.stop(); t = 0; draw(); pin(); cop.mood(); cop.pose('point'); pal.mood(); [...tabs.children].forEach((b, i) => { b.classList.toggle('on', i === k); b.textContent = CASES[i].tab + (solved.has(i) ? ' ✓' : ''); });
        const C = CASES[k], hold = h('div'); const hint = ['세로축의 맨 아래 수를 읽어 봐요.', '가로축의 수가 몇씩 커지는지 읽어 봐요.', '세로축의 수가 몇씩 커지는지 읽어 봐요.', '세로축의 시작, 계급의 크기, 눈금 간격을 하나씩 다시 확인해요.'][C.a];
        const q = ask('이 그래프를 보고 알맞은 판단을 골라요.', TRICK.map((x, i) => [x, i === C.a, i === C.a ? C.why : hint]), () => { solved.add(k); pin(k); cop.mood('ok'); pal.mood(solved.size === 4 ? 'ok' : 'go'); M.art.win(wall, 232 + k * 98, 54, { r: 60 }); tabs.children[k].textContent = C.tab + ' ✓'; hold.append(solved.size === 4 ? M.info('<b>사건 네 건을 모두 해결했어요.</b> 그래프를 볼 때는 세로축의 시작, 계급의 크기, 눈금 간격부터 확인해요.') : '', fixer()); }, '예리한 눈이에요!');
        q.querySelector('.m8-ch').className = 'm8-lines'; hold.style.cssText = 'display:grid;gap:12px'; M.clear(side).append(q); M.clear(low).append(hold);
      }
      CASES.forEach((c, i) => tabs.append(h('button', { class: 'segb', onclick: () => { k = i; show(); } }, c.tab)));
      el.append(h('div', { class: 'm8-top' }, tabs), M.row(h('div', { class: 'm8-main' }, h('div', { class: 'svgbox', style: 'margin-bottom:10px' }, wall), h('div', { class: 'svgbox' }, svg), low, fake('그래프 속 수와 광고 글')), side));
      show();
      return () => A.stop();
    },
  });

  /* 6. 물로켓 : 상대도수로 비교하기 */
  M.reg('g1u8a6', {
    unit: U, sec: 3, order: 1, page: 263, kind: 'op', title: '물로켓 두 학교 대결: 사람 수가 다를 때 공정하게',
    scene: { icon: '▲', tag: '물로켓 대회 결과판', html: '별빛중은 20명, 은하중은 50명이 물로켓을 날렸어요. 은하중 응원단은 "멀리 날린 학생이 우리가 더 많으니 우리가 더 잘했다!"라고 말해요.', q: '참가한 사람 수가 다른데 학생 수만 보고 견주어도 공정할까?' },
    concept: '<ul><li><b>상대도수</b>: 전체 도수에 대한 각 계급의 도수의 비율</li><li>(어떤 계급의 상대도수) = ' + fr('(그 계급의 도수)', '(도수의 총합)') + '</li><li>상대도수는 0 이상 1 이하의 수이고, 상대도수의 합은 항상 <b>1</b>이에요.</li><li>도수의 총합이 다른 두 자료의 분포를 비교할 때는 도수보다 <b>상대도수</b>를 이용하는 것이 더 적절해요.</li></ul>',
    notes: { ask: ['은하중의 도수를 모두 2배로 하면 도수의 총합과 상대도수는 각각 어떻게 되나요?', '상대도수의 합이 항상 1인 까닭은 무엇인가요?', '10 m 이상 20 m 미만인 계급은 상대도수가 같은데 학생 수도 같나요?'], err: ['도수가 크면 비율도 크다고 생각함', '도수의 총합을 도수로 나누어 1보다 큰 상대도수를 구함'], min: 15 },
    mount(el) {
      const A = anims(), P = [2, 3, 4, 7, 4], Q = [5, 12, 15, 11, 7], CP = '#2a62d4', CQ = '#d9691f', SEG = ['#e8b04a', '#8fc3a4', '#6aa5d8', '#a887d0', '#d9796b'];
      let mode = 0, t = 0, mul = 1, open = false, pred = null, won = false;
      const W = 760, H = 480, svg = M.svg(W, H), X = (v) => 80 + v * 9, B = 330, HH = 262;
      const tb = h('div'), side = h('div', { class: 'm8-side' }), ctl = h('div', { class: 'ctrls' }), eq = h('div', { class: 'm8-eq' });
      const rel = (a, i) => a[i] / sum(a);
      /* 발사장: 판정을 마치면 물로켓이 솟아오른다 */
      const sky = strip('field', 132, 104, { seed: 9 }), pad = s('g'); sky.append(pad);
      const p1 = man(sky, 'jiu', 86, 122, 96, { look: .6, top: '#3d74dd' }), p2 = man(sky, 'minjun', 674, 122, 96, { look: -.6, top: '#e0762a' });
      const rocket = (c) => { const g = s('g'); g.append(s('path', { d: 'M-9,-8 L-19,6 L-8,4 Z M9,-8 L19,6 L8,4 Z', fill: M.d3.face(mix(c, '#ffffff', .2)) }), s('path', { d: 'M-9,4 V-34 Q-8,-48 0,-58 Q8,-48 9,-34 V4 Z', fill: M.art.mat.glass('#9fd6f5'), stroke: '#7fb4d6', 'stroke-width': 1.2 }), s('path', { d: 'M-8.4,4 V-12 H8.4 V4 Z', fill: '#58b2e8', opacity: .8 }), s('path', { d: 'M-8.6,-36 Q-7,-49 0,-58 Q7,-49 8.6,-36 Z', fill: M.d3.cyl(c) }), s('path', { d: 'M-5,0 V-34', stroke: '#fff', 'stroke-width': 2, opacity: .8 })); return g; };
      const R1 = [[186, CP], [574, CQ]].map(([x, c]) => { const g = s('g', { transform: 'translate(' + x + ',112)' }), i = rocket(c); pad.append(M.art.shadow(x, 118, 22), s('path', { d: 'M' + (x - 20) + ',120 l8,-10 h24 l8,10 Z', fill: M.art.mat.metal('#9fb0bf') })); g.append(i); pad.append(g); return { g, x }; });
      const launch = (i, hh, done) => { const r = R1[i]; if (M.art.quiet()) return; M.art.burst(sky, r.x, 112, { kind: 'drop', n: 14, dir: Math.PI / 2, fan: 2.4, spread: 46, size: 6, ms: 700 }); A.run(1300, (k) => r.g.setAttribute('transform', 'translate(' + (r.x + (i ? -1 : 1) * 150 * k) + ',' + (112 - hh * 4 * k * (1 - k)) + ') rotate(' + (i ? -1 : 1) * 150 * k + ')'), () => { r.g.setAttribute('transform', 'translate(' + r.x + ',112)'); M.art.pop(r.g.firstChild); done && done(); }); };
      function draw() {
        M.clear(svg); board(svg, W, H); const g = s('g'); svg.append(g);
        const mx = [16, 32, 48, 64][mul - 1], yc = (v) => B - v / mx * HH, yr = (v) => B - v / .4 * HH, r = t > .5;
        for (let i = 1; i <= 4; i++) { const y = B - i / 4 * HH; line(g, 80, y, 726, y); T(g, 70, y + 6, r ? M.num(i / 10, 1) : mx / 4 * i, { a: 'end', sz: 17, c: SUB }); }
        line(g, 80, 56, 80, B, '#1f395b', 3); line(g, 80, B, 726, B, '#1f395b', 3); T(g, 70, B + 6, 0, { a: 'end', sz: 17, c: SUB }); T(g, 24, 40, r ? '(상대도수)' : '(명)', { a: 'start', sz: 17, c: SUB });
        [10, 20, 30, 40, 50, 60].forEach((v) => { line(g, X(v), B, X(v), B + 6, '#1f395b', 2); T(g, X(v), B + 25, v, { sz: 17 }); }); T(g, 736, B + 25, '(m)', { a: 'end', sz: 17, c: SUB });
        const y = (a, i, m) => yc(a[i] * m) * (1 - t) + yr(rel(a, i)) * t;
        const pts = (a, m) => [[X(5), B], ...a.map((_, i) => [X(15 + i * 10), y(a, i, m)]), [X(65), B]];
        [[Q, CQ, mul], [P, CP, 1]].forEach(([a, c, m]) => { const p = pts(a, m); g.append(s('polygon', { points: p.map((q) => q.join(',')).join(' '), fill: c, opacity: .12 })); poly(g, p, c); });
        [['별빛중 20명', CP, 420], ['은하중 ' + 50 * mul + '명', CQ, 576]].forEach(([n, c, x]) => { g.append(s('circle', { cx: x, cy: 34, r: 8, fill: M.d3.ball(c), 'data-d3': 1 })); T(g, x + 15, 40, n, { a: 'start', sz: 18, c }); });
        /* 상대도수를 이은 막대: 합은 1 */
        if (mode) [[P, '별빛중', CP], [Q, '은하중', CQ]].forEach(([a, n, c], j) => { let x = 112; const y0 = 378 + j * 44; T(g, 100, y0 + 22, n, { a: 'end', sz: 18, c }); a.forEach((_, i) => { const w = rel(a, i) * 560; bar(g, x, y0, w, y0 + 30, SEG[i], 5); T(g, x + w / 2, y0 + 21, M.num(rel(a, i), 2), { sz: w < 34 ? 16 : 17 }); x += w; }); T(g, x + 12, y0 + 22, '합 1', { a: 'start', sz: 18 }); });
        else T(g, 400, 410, open ? '그래프를 "상대도수"로 바꾸면 비율이 막대로 나타나요.' : '표에서 도수를 견주고, 오른쪽 질문에 답해 봐요.', { sz: 19, c: SUB });
      }
      function table() {
        M.clear(tb).append(h('table', { class: 'm8-tb m8-t6', html: '<tr><th rowspan="2">거리(m)</th><th colspan="2">별빛중</th><th colspan="2">은하중</th></tr><tr><th>도수</th><th>상대도수</th><th>도수</th><th>상대도수</th></tr>' + P.map((_, i) => '<tr class="' + (i > 2 ? 'on' : '') + '"><td>' + (10 + i * 10) + (i ? ' ~ ' : '<small>이상</small> ~ ') + (20 + i * 10) + (i ? '' : '<small>미만</small>') + '</td><td>' + P[i] + '</td><td>' + (open ? M.num(rel(P, i), 2) : '?') + '</td><td>' + Q[i] * mul + '</td><td>' + (open ? M.num(rel(Q, i), 2) : '?') + '</td></tr>').join('') + '<tr class="sum"><td>합계</td><td>20</td><td>' + (open ? 1 : '?') + '</td><td>' + 50 * mul + '</td><td>' + (open ? 1 : '?') + '</td></tr>' }));
      }
      function say() { eq.innerHTML = mode ? '은하중의 도수를 모두 <b>' + (mul === 1 ? '그대로 두었을' : mul + '배로 했을') + '</b> 때의 상대도수예요. 참가자 수를 바꾸어도 두 선이 움직이는지 봐요.' : '세로축이 <b>학생 수</b>예요. 은하중 참가자 수를 바꾸면 주황색 선이 어떻게 되는지 봐요.'; }
      const sl = M.slider({ label: '은하중의 도수를 모두', min: 1, max: 4, value: 1, fmt: (v) => v + '배', onInput: (v) => { mul = v; draw(); table(); say(); } });
      const seg = M.seg([{ label: '도수', value: 0 }, { label: '상대도수', value: 1 }], 0, (v) => { mode = v; A.stop(); const a = t; A.run(700, (k) => { t = a + (v - a) * k; draw(); }); say(); if (v && !won) { won = true; M.clear(qb).append(fin); } });
      const fin = ask('40 m 이상 날린 학생의 비율이 더 높은 학교는? 표에서 색칠한 두 줄을 더해 봐요.', [['별빛중', true, '별빛중은 0.35 + 0.2 = 0.55, 은하중은 0.22 + 0.14 = 0.36이에요. 참가자 수가 달라도 상대도수로는 공정하게 견줄 수 있어요.'], ['은하중', false, '학생 수가 아니라 상대도수를 더해 봐요.']], () => { p1.mood('ok'); p2.mood('go'); launch(0, 92); launch(1, 60); }, '공정한 심판이에요!');
      const second = () => ask('별빛중에서 40 m 이상 50 m 미만인 계급의 상대도수는?', [['0.07', false, '도수의 총합은 100이 아니라 20이에요.'], ['0.35', true, '도수 7을 도수의 총합 20으로 나누어요. ' + fr(7, 20) + ' = 0.35'], ['약 2.86', false, '20을 7로 나누었어요. 상대도수는 1보다 클 수 없어요.']], () => { open = true; ctl.style.display = ''; table(); draw(); side.insertBefore(eq, tb); say(); });
      const qb = h('div', {}, h('div', { class: 'm8-ask' }, h('div', { class: 'm8-q' }, '먼저 느낌으로 골라요. 어느 학교가 더 잘 날렸다고 할 수 있을까요?'), h('div', { class: 'm8-ch' }, ['별빛중', '은하중', '비슷하다'].map((n) => h('button', { class: 'm8-c', onclick: () => { pred = n; M.clear(qb).append(h('p', { style: 'margin:0 0 8px;font-weight:700' }, '내 처음 생각: ' + pred), second()); } }, n)))));
      side.append(qb, tb); ctl.append(h('b', {}, '세로축'), seg, sl.el); ctl.style.display = 'none';
      el.append(M.row(h('div', { class: 'm8-main' }, h('div', { class: 'svgbox', style: 'margin-bottom:10px' }, sky), h('div', { class: 'svgbox' }, svg), ctl, fake('두 학교의 기록')), side));
      draw(); table();
      return () => A.stop();
    },
  });

  /* 7. 급식 줄 : 통계적 문제해결 */
  const WAY = [
    { n: '맨 앞에 선 10명에게 묻기', d: [7, 3, 0, 0, 0], c: '#6aa5d8', p: 0 },
    { n: '모든 학년, 모든 반에서 고르게 뽑은 40명에게 묻기', d: [4, 8, 14, 10, 4], c: '#8fc3a4', p: 70 },
    { n: '불만 게시판에 글을 쓴 12명에게 묻기', d: [0, 0, 2, 4, 6], c: '#d9796b', p: 100 },
  ];
  M.reg('g1u8a7', {
    unit: U, sec: 4, order: 1, page: 267, kind: 'op', title: '급식 줄 연구소: 질문에서 결론까지',
    scene: { icon: '◇', tag: '학생회 긴급회의', html: '"급식 줄이 너무 길다"는 말과 "별로 안 길다"는 말이 맞서고 있어요. 학생회는 말싸움 대신 <b>자료</b>로 이야기하기로 했어요.', q: '누구에게 무엇을 물어야 모두가 믿을 만한 결론을 낼 수 있을까?' },
    concept: '<ul><li>통계적 문제해결의 과정: <b>문제 설정 → 자료 수집 → 자료 분석 → 결과 해석</b></li><li>문제 설정: 관련 자료를 구할 수 있고 분명하게 결론을 내릴 수 있는 문제로 정해요.</li><li>자료 수집: 자료의 출처와 수집 방법을 분명하게 밝히고, 질문은 혼동하지 않게 써요.</li><li>자료 분석: 목적에 맞게 표, 그래프, 수치로 나타내요.</li><li>결과 해석: 분석한 결과를 탐구 문제와 연결하고, 적절하지 않으면 계획을 고쳐요.</li></ul>',
    notes: { ask: ['같은 질문을 했는데 조사 결과가 왜 이렇게 다를까요?', '우리 반에서 조사하고 싶은 탐구 문제는 무엇인가요?', '이 자료만으로 말할 수 없는 것은 무엇인가요?'], err: ['조사하기 쉬운 사람에게만 묻고 전체의 결과처럼 말함', '자료에 없는 까닭까지 결론에 넣음'], min: 15 },
    mount(el) {
      const A = anims(), NM = ['문제 설정', '자료 수집', '자료 분석', '결과 해석']; let st = 0, px = 95; const tried = new Set();
      const way = strip('school', 176, 96, { seed: 6, trees: 1 }), body = h('div', { class: 'm8-stage7' }), CX = (i) => 95 + i * 190, spots = s('g');
      way.append(s('path', { d: 'M60,130 H700', stroke: '#8a6a45', 'stroke-width': 30, 'stroke-linecap': 'round', opacity: .55 }), s('path', { d: 'M60,125 H700', stroke: '#ecd8b2', 'stroke-width': 26, 'stroke-linecap': 'round' }), s('path', { d: 'M70,125 H690', stroke: '#fff', 'stroke-width': 2.5, 'stroke-dasharray': '10 12' }), spots);
      const me = man(way, 'jiu', px, 130, 92, { look: .7 });
      function road() {
        M.clear(spots); NM.forEach((n, i) => { const c = i < st ? '#3da36b' : i === st ? '#e0a52c' : '#9eb1c2', x = CX(i); spots.append(s('ellipse', { cx: x, cy: 133, rx: 34, ry: 14, fill: mix(c, '#000000', .35) }), s('ellipse', { cx: x, cy: 126, rx: 34, ry: 14, fill: M.d3.face(c) })); if (i < st) spots.append(s('path', { d: 'M' + (x - 9) + ',126 l6,6 12,-12', fill: 'none', stroke: '#fff', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); const t = T(spots, x, 166, (i + 1) + '. ' + n, { sz: 19, c: i <= st ? INK : '#485866', halo: '#ffffff' }); t.setAttribute('paint-order', 'stroke'); });
      }
      const goto = (i) => { st = i; road(); const a = px, b = CX(Math.min(3, i)); me.look(b >= a ? .7 : -.7); me.face('happy'); A.run(950, (k) => { px = a + (b - a) * k; me.box.setAttribute('transform', 'translate(' + px + ',130)'); if (!M.art.quiet()) me.pose('walk', k * Math.abs(b - a) / 13); }, () => { me.pose('stand'); me.face('smile'); }); [s0, s1, s2, s3][Math.min(3, i)](); };
      const nextB = (t, f) => M.btn(t, f, 'primary');
      const lines = (a) => { a.querySelector('.m8-ch').className = 'm8-lines'; return a; };
      function chart(w, big) {
        const g = M.svg(560, 300), Y = (v) => 250 - v * 14, X = (v) => 76 + v * 16.6; board(g, 560, 300);
        for (let v = 0; v <= 14; v += 2) { line(g, 76, Y(v), 530, Y(v)); T(g, 66, Y(v) + 6, v, { a: 'end', sz: 16, c: SUB }); } line(g, 76, 40, 76, 250, '#1f395b', 3); line(g, 76, 250, 530, 250, '#1f395b', 3); T(g, 24, 36, '(명)', { a: 'start', sz: 16, c: SUB });
        w.d.forEach((v, i) => { const b = bar(g, X(i * 5), Y(v), 83, 250, big && i > 1 ? '#e8b04a' : w.c); if (v) T(g, X(i * 5) + 42, Y(v) + (v > 1 ? 24 : -8), v, { sz: 18 }); return b; });
        [0, 5, 10, 15, 20, 25].forEach((v) => T(g, X(v), 274, v, { sz: 16 })); T(g, 545, 274, '(분)', { a: 'end', sz: 16, c: SUB }); return h('div', { class: 'svgbox' }, g);
      }
      function s0() {
        const nx = nextB('자료 수집으로 ▶', () => goto(1)); nx.style.display = 'none';
        M.clear(body).append(lines(ask('통계로 답할 수 있는 탐구 문제를 골라요.', [['급식 줄은 왜 이렇게 싫을까?', false, '사람마다 뜻이 달라서 어떤 자료를 모아야 할지 분명하지 않아요.'], ['우리 학교 학생은 급식을 받을 때까지 몇 분을 기다릴까?', true, '시간을 재거나 물어서 자료를 모을 수 있고, 결론도 분명하게 낼 수 있어요.'], ['세상에서 가장 맛있는 급식은 무엇일까?', false, '필요한 자료를 모두 구하기 어렵고, 급식 줄 문제와도 거리가 멀어요.']], () => (nx.style.display = ''))), h('div', {}, nx));
      }
      function s1() {
        const hold = h('div', { class: 'm8-stage7' });
        M.clear(body).append(lines(ask('설문지에 넣을 질문을 골라요.', [['급식 줄이 너무 길어서 힘들지 않나요?', false, '"힘들다"는 대답을 하도록 이끄는 질문이에요.'], ['요즘 급식 줄은 어떤가요?', false, '"길다", "시끄럽다"처럼 대답이 제각각이라 정리하기 어려워요.'], ['오늘 줄을 선 때부터 급식을 받을 때까지 몇 분 걸렸나요?', true, '무엇을 어떤 단위로 답할지 분명해요. 이제 누구에게 물을지 정해요.']], () => hold.append(h('div', {}, nextB('누구에게 물을지 정하기 ▶', collect))))), hold);
        function collect() {
          M.clear(body).append(h('div', { class: 'm8-eq' }, '질문: ', h('b', {}, '오늘 줄을 선 때부터 급식을 받을 때까지 몇 분 걸렸나요?')), hold); M.clear(hold);
          const view = h('div', { class: 'm8-main' }, M.info('조사 방법을 하나 눌러 결과를 받아 봐요. 두 가지 이상 받아서 견주어 봐요.')), log = h('div', { class: 'm8-eq' }, '아직 받은 결과가 없어요.'), dec = h('div'); let ready = false;
          const bs = WAY.map((w, i) => h('button', { class: 'm8-c', onclick: () => {
            tried.add(i); bs.forEach((b, j) => b.classList.toggle('on', j === i)); M.clear(view).append(chart(w));
            log.innerHTML = '<b>10분 이상 기다린 학생의 비율</b><br>' + WAY.map((q, j) => (tried.has(j) ? ['맨 앞 10명: ', '고르게 뽑은 40명: ', '게시판 12명: '][j] + '<b>' + q.p + ' %</b>' : null)).filter(Boolean).join('<br>');
            if (tried.size > 1 && !ready) { ready = true; dec.append(lines(ask('우리 학교 전체의 모습을 알아보는 데 가장 알맞은 방법은?', [['맨 앞에 선 10명', false, '일찍 온 학생만 물어서 기다린 시간이 짧은 쪽으로 치우쳤어요.'], ['고르게 뽑은 40명', true, '여러 학년과 반의 대답이 고르게 들어 있어요.'], ['게시판에 글을 쓴 12명', false, '오래 기다려 불만이 있는 학생의 대답만 모였어요.']], () => dec.append(h('div', { style: 'margin-top:12px' }, nextB('이 자료를 분석하기 ▶', () => goto(2))))))); }
          } }, w.n));
          hold.append(M.row(view, h('div', { class: 'm8-side' }, h('div', { class: 'm8-lines' }, bs), log, dec)));
        }
      }
      function s2() {
        const w = WAY[1], nx = nextB('결과 해석으로 ▶', () => goto(3)); nx.style.display = 'none';
        M.clear(body).append(M.row(h('div', { class: 'm8-main' }, chart(w, true)), h('div', { class: 'm8-side' },
          h('table', { class: 'm8-tb', html: '<tr><th>기다린 시간(분)</th><th>학생 수(명)</th></tr>' + w.d.map((v, i) => '<tr class="' + (i > 1 ? 'on' : '') + '"><td>' + i * 5 + (i ? ' ~ ' : '<small>이상</small> ~ ') + (i + 1) * 5 + (i ? '' : '<small>미만</small>') + '</td><td>' + v + '</td></tr>').join('') + '<tr class="sum"><td>합계</td><td>40</td></tr>' }),
          ask('10분 이상 기다린 학생은 전체의 <span style="white-space:nowrap">몇 %일까요?</span>', [['28 %', false, '28은 학생 수예요. 도수의 총합으로 나누어 비율을 구해요.'], ['35 %', false, '10분 이상 15분 미만인 계급만 셌어요. 뒤의 두 계급도 더해요.'], ['70 %', true, '14 + 10 + 4 = 28(명)이고 ' + fr(28, 40) + ' = 0.7이므로 70 %예요.']], () => (nx.style.display = '')), nx)));
      }
      function s3() {
        const hold = h('div', { class: 'm8-stage7' });
        M.clear(body).append(lines(ask('자료를 근거로 말할 수 있는 결론을 골라요.', [['우리 학교 학생은 모두 10분 넘게 기다린다.', false, '10분 미만으로 기다린 학생도 12명 있어요.'], ['조사한 학생의 70 %가 10분 이상 기다렸으므로 줄을 줄일 방법을 찾을 필요가 있다.', true, '분석한 결과를 탐구 문제와 연결했어요.'], ['배식이 느린 것은 반찬 수가 많기 때문이다.', false, '반찬 수는 조사하지 않았어요. 자료에 없는 까닭은 결론에 넣을 수 없어요.']], () => {
          st = 4; road(); me.mood('ok'); M.art.win(way, CX(3), 84, { r: 80 }); hold.append(M.info('<b>연구 완료!</b> 해결 방법을 써 본 뒤 같은 방법으로 다시 조사하면 정말 나아졌는지 확인할 수 있어요. 우리 반에서 알아보고 싶은 문제도 하나 정해 봐요.'), h('div', {}, M.btn('처음부터 다시', () => { tried.clear(); goto(0); }, 'ghost')));
        }, '급식 줄 연구 완료!')), hold);
      }
      el.append(h('div', { class: 'svgbox', style: 'margin-bottom:14px' }, way), body, fake('조사 기록'));
      road(); s0();
      return () => A.stop();
    },
  });

  /* 8. 보스 퀴즈 */
  M.reg('g1u8a8', {
    unit: U, sec: 5, order: 1, page: 272, kind: 'quiz', title: 'Ⅷ단원 보스 퀴즈',
    scene: { icon: '★', tag: '단원 마지막 관문', html: '자료를 대표하는 값을 찾고, 표와 그래프로 정리하고, 비율로 비교해 봤어요. 이제 보스가 낸 열 문제를 풀 차례예요. 문제 속 기록은 모두 가상의 자료예요.', q: '숫자와 그래프에 속지 않고 끝까지 풀 수 있을까?' },
    concept: '<ul><li>평균: 변량의 총합을 변량의 개수로 나눈 값</li><li>중앙값: 작은 값부터 나열할 때 중앙에 위치하는 값. 짝수 개이면 두 값의 평균</li><li>최빈값: 가장 많이 나타나는 값. 두 개 이상일 수도 있어요.</li><li>(상대도수) = ' + fr('(그 계급의 도수)', '(도수의 총합)') + ', 상대도수의 합은 1</li></ul>',
    notes: { ask: ['변량을 작은 값부터 나열했나요?', '도수를 묻나요, 비율을 묻나요?'], err: ['짝수 개인 자료에서 중앙의 두 값 중 하나만 답함', '도수의 총합이 다른 두 자료를 도수로만 비교함'], min: 15 },
    mount(el) {
      const qs = [
        { q: '자료 4, 9, 6, 11, 10의 평균은?', choices: ['7', '9', '8', '10'], a: 2, ex: '변량의 총합은 4 + 9 + 6 + 11 + 10 = 40이고 변량은 5개이므로 40 ÷ 5 = 8' },
        { q: '자료 15, 8, 12, 20, 9, 14의 중앙값은?', choices: ['13', '12', '14', '16'], a: 0, ex: '작은 값부터 나열하면 8, 9, 12, 14, 15, 20이에요. 중앙의 두 값은 12와 14이므로 ' + fr('12 + 14', '2') + ' = 13' },
        { q: '친구 일곱 명이 좋아하는 색깔은 빨강, 파랑, 노랑, 파랑, 초록, 빨강, 보라예요. 이 자료의 최빈값은?', choices: ['없다', '빨강', '파랑', '빨강과 파랑'], a: 3, ex: '빨강과 파랑이 두 번씩 가장 많이 나와요. 최빈값은 두 개 이상일 수도 있어요.' },
        { q: '일곱 명의 제기차기 횟수가 3, 4, 4, 5, 5, 6, 50이에요. 평균과 중앙값 중 대푯값으로 더 적절한 것과 그 값은?', choices: ['평균, 11회', '중앙값, 5회', '평균, 5회', '중앙값, 50회'], a: 1, ex: '50이라는 매우 큰 값이 있어서 평균은 77 ÷ 7 = 11로 커져요. 넷째 값인 중앙값 5회가 더 적절해요.' },
        { q: '줄넘기 기록을 나타낸 줄기와 잎 그림이에요. 기록이 20회 이상인 학생은 몇 명일까요?', fig: '<table class="m8-sl"><tr><th>줄기</th><th>잎 (0|8은 8회)</th></tr><tr><td>0</td><td>8</td></tr><tr><td>1</td><td>2 5 5 9</td></tr><tr><td>2</td><td>0 3 4 7 8</td></tr><tr><td>3</td><td>1 6</td></tr></table>', choices: ['5명', '6명', '7명', '8명'], a: 2, ex: '줄기 2에 5명, 줄기 3에 2명이 있으므로 5 + 2 = 7(명)' },
        { q: '계급의 크기가 5인 도수분포표에서 변량 35는 어느 계급에 속할까요?', choices: ['30 이상 35 미만', '35 이상 40 미만', '두 계급 모두', '어느 계급에도 속하지 않는다'], a: 1, ex: '35는 35 이상이지만 35 미만은 아니에요. 그래서 "35 이상 40 미만"인 계급에만 속해요.' },
        { q: '학생 30명을 조사한 도수분포표에서 다섯 계급의 도수가 차례대로 3, 8, A, 6, 2예요. A의 값은?', choices: ['11', '10', '12', '19'], a: 0, ex: '30 − (3 + 8 + 6 + 2) = 30 − 19 = 11' },
        { q: '도수분포다각형을 그리는 방법으로 옳은 것은?', wide: true, choices: ['각 직사각형의 왼쪽 위 꼭짓점을 연결한다', '세로축에 계급의 크기를 적는다', '계급마다 크기를 다르게 한다', '양 끝에 도수가 0인 계급이 하나씩 더 있다고 생각한다'], a: 3, ex: '윗변의 중앙에 점을 찍고, 양 끝에 도수가 0인 계급이 하나씩 더 있다고 생각하여 그 중앙에 찍은 점까지 연결해요.' },
        { q: '도수의 총합이 40인 자료에서 어떤 계급의 상대도수가 0.35예요. 이 계급의 도수는?', choices: ['35', '14', '12', '26'], a: 1, ex: '(도수) = (도수의 총합) × (상대도수)이므로 40 × 0.35 = 14' },
        { q: '1반은 25명 중 10명, 2반은 20명 중 9명이 자전거를 탈 줄 알아요. 자전거를 탈 줄 아는 학생의 비율이 더 높은 반은?', choices: ['1반', '두 반이 같다', '2반', '비교할 수 없다'], a: 2, ex: '1반은 ' + fr(10, 25) + ' = 0.4, 2반은 ' + fr(9, 20) + ' = 0.45이므로 2반의 비율이 더 높아요.' },
      ];
      el.append(M.quiz(qs));
    },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand;
  const some = (n, a, b) => { const o = new Set(); while (o.size < n) o.add(R(a, b)); return [...o]; };
  M.genBank[U] = [
    () => { const m = R(8, 20), a = R(1, 6), b = R(1, 6); return { q: '자료 ' + M.shuffle([m - a, m + a, m - b, m + b, m]).join(', ') + '의 평균은?', n: m }; },
    () => { const d = some(7, 2, 40); return { q: '자료 ' + d.join(', ') + '의 중앙값은?', n: asc(d)[3] }; },
    () => { const m = R(15, 25), k = R(1, 3); return { q: '자료 ' + M.shuffle([m - k - R(4, 6), m - k - R(1, 3), m - k, m + k, m + k + R(1, 3), m + k + R(4, 6)]).join(', ') + '의 중앙값은?', n: m }; },
    () => { const d = some(5, 3, 30); return { q: '자료 ' + M.shuffle([d[0], d[0], d[0], d[1], d[1], d[2], d[3], d[4]]).join(', ') + '의 최빈값은?', n: d[0] }; },
    () => { const d = [R(2, 5), R(5, 9), R(6, 12), R(4, 8), R(1, 4)], i = R(1, 3); return { q: '학생 ' + sum(d) + '명을 조사한 도수분포표에서 다섯 계급의 도수가 차례대로 ' + d.map((v, j) => (j === i ? '□' : v)).join(', ') + '이다. □에 알맞은 수는?', n: d[i] }; },
    () => { const N = M.pick([20, 25, 50]), f = R(2, N / 2 - 1); return { q: '도수의 총합이 ' + N + '인 자료에서 어떤 계급의 상대도수가 ' + M.num(f / N, 2) + '일 때, 이 계급의 도수는?', n: f }; },
    () => { const N = M.pick([20, 25, 50]), f = R(3, N - 3); return { q: '학생 ' + N + '명 중 통학 시간이 10분 이상 20분 미만인 학생이 ' + f + '명이다. 이 계급의 학생은 전체의 몇 %인가?', n: f * 100 / N }; },
    () => { const m = R(10, 18), d = [m - R(1, 5), m + R(1, 4), m - R(1, 4)]; return { q: '네 수 ' + d.join(', ') + ', x의 평균이 ' + m + '일 때, x의 값은?', n: 4 * m - sum(d) }; },
  ];
  M.detectCases.push(
    [U, '자료 7, 3, 9, 4, 6의 중앙값 구하기', ['변량의 개수는 5이므로 홀수 개이다', '주어진 자료에서 셋째에 적힌 변량은 9이다', '따라서 중앙값은 9이다'], 2, '중앙값을 구할 때는 먼저 변량을 작은 값부터 순서대로 나열해야 해요.', '3, 4, 6, 7, 9에서 중앙에 위치하는 값은 6'],
    [U, '학생 40명 중 도수가 12인 계급의 상대도수 구하기', ['상대도수는 도수의 총합을 그 계급의 도수로 나눈 값이다', '40 ÷ 12를 계산한다', '따라서 상대도수는 약 3.33이다'], 0, '나누는 순서가 바뀌었어요. 상대도수는 그 계급의 도수를 도수의 총합으로 나눈 값이고, 1보다 클 수 없어요.', '12 ÷ 40 = 0.3'],
    [U, '자료 12, 15, 10, 18, 11, 20의 중앙값 구하기', ['작은 값부터 나열하면 10, 11, 12, 15, 18, 20이다', '변량이 짝수 개이고 중앙에 위치하는 두 값은 12와 15이다', '따라서 중앙값은 ' + fr('12 + 15', '2') + ' = 13.5이다'], -1, '변량이 짝수 개이므로 중앙에 위치하는 두 값의 평균을 구한 바른 풀이예요. 중앙값은 자료에 없는 값일 수도 있어요.', '13.5'],
    [U, '자료 20, 24, 30, 28, 19, 25에서 20 이상 30 미만인 계급의 도수 구하기', ['20은 20 이상이므로 이 계급에 속한다', '30도 이 계급에 속한다', '이 계급에 속하는 변량은 20, 24, 25, 28, 30이므로 도수는 5이다'], 1, '30은 30 미만이 아니므로 다음 계급에 속해요.', '20, 24, 25, 28의 4개이므로 도수는 4']);
  M.raidBank.push(
    [U, '자료 5, 2, 9, 7, 4의 중앙값은?', ['5', '9', '7', '4'], 0],
    [U, '한 자료에서 각 계급의 상대도수를 모두 더한 값은?', ['0', '1', '10', '100'], 1],
    [U, '줄기와 잎 그림에서 3|7이 37을 나타낼 때, 줄기 4에 달린 잎 2가 나타내는 수는?', ['24', '6', '42', '4'], 2],
    [U, '도수의 총합이 50이고 어떤 계급의 도수가 15일 때, 이 계급의 상대도수는?', ['0.15', '0.35', '1.5', '0.3'], 3]);
  M.gradeTasks.push({ u: U, q: '기타반 20명 중 8명, 합창반 50명 중 15명이 하루에 30분 이상 연습한다. 하루에 30분 이상 연습하는 학생의 비율이 더 높은 반을 구하고, 그 과정을 쓰시오.', a: ['기타반의 상대도수는 ' + fr(8, 20) + ' = 0.4', '합창반의 상대도수는 ' + fr(15, 50) + ' = 0.3', '15명이 8명보다 많으므로 합창반의 비율이 더 높다'],
    c: [['기타반의 상대도수를 바르게 구했다', 2, 1, '8을 도수의 총합 20으로 나누어 0.4를 얻었어요.'], ['합창반의 상대도수를 바르게 구했다', 2, 1, '15를 도수의 총합 50으로 나누어 0.3을 얻었어요.'], ['상대도수를 비교하여 답을 바르게 구했다', 2, 0, '상대도수를 구해 놓고 학생 수로 비교했어요. 0.4가 0.3보다 크므로 기타반의 비율이 더 높아요.']] });
})();
