/* 1학년 Ⅵ. 평면도형의 성질 : 잇고, 찢고, 자르고, 걸어 보며 각과 부채꼴의 규칙을 찾는 활동 */
(function () {
  const { h, s, fr } = M;
  const U = 'g1u6';
  const C1 = '#d23f3a', C2 = '#2a62d4', C3 = '#11895c', C4 = '#7a4ff0', C5 = '#d9741f', INK = '#112135', PAPER = '#fdfdfd', WOOD = '#ead6ae';
  const PAL = ['#e0584f', '#3f7be0', '#22a06b', '#f0a52e', '#8b62e8', '#17a2b8', '#e0689f', '#8aa83a', '#b9793a'];
  const NM = { 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구', 10: '십', 11: '십일', 12: '십이' };
  const gon = (n) => NM[n] + '각형', reg = (n) => '정' + NM[n] + '각형';

  M.addCss('g1u6', `
    .m6-wide { flex: 1.7 1 420px !important; min-width: 0 !important; }
    .m6-side { flex: 1 1 300px !important; min-width: 0 !important; }
    .m6-wide .stage-svg { touch-action: pan-y; }
    .m6-read { display: grid; gap: 7px; }
    .m6-two { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .m6-rr { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 2px 10px; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 7px 14px; font-size: 1.08rem; box-shadow: 0 2px 5px rgba(31, 67, 114, .08); }
    .m6-rr b { font-size: 1.28rem; font-variant-numeric: tabular-nums; }
    .m6-rr.same { background: #e5f6ec; border-color: #9fd6b7; }
    .m6-find { background: linear-gradient(180deg, #eff8fe, #e1f2fe); border: 2px solid #97ccfe; border-radius: 14px; padding: 11px 16px; font-size: 1.1rem; line-height: 1.6; color: #192d47; box-shadow: 0 4px 10px rgba(21, 109, 174, .14); }
    .m6-find b { color: #0e6aaa; }
    .m6-ask { font-weight: 800; font-size: 1.14rem; }
    .m6-tw { overflow-x: auto; }
    .m6-tw .tbl td, .m6-tw .tbl th { padding: 5px 7px; font-size: 1rem; }
    .m6-ok { background: #dcf3e6 !important; color: #0b7a50; font-weight: 800; }
    .m6-no { background: #fde2dc !important; color: #b8321f; font-weight: 800; }
    .m6-cards { display: flex; flex-wrap: wrap; gap: 8px; }
    .m6-card { border: 2px solid #acd1ea; background: linear-gradient(180deg, #ffffff, #daf0ff); border-radius: 13px; padding: 9px 14px; font-size: 1.06rem; font-weight: 800; color: #192d47; cursor: pointer; box-shadow: 0 4px 0 #9ec8e5, 0 7px 12px rgba(31, 67, 114, .14); transition: transform .15s, box-shadow .15s; line-height: 1.35; word-break: keep-all; }
    .m6-card:hover { transform: translateY(-2px); }
    .m6-card.on { background: linear-gradient(180deg, #1d2f46, #0b1b2f); border-color: #0b1b2f; color: #c0e5fe; box-shadow: 0 2px 0 #010c1e; transform: translateY(2px); }
    .m6-card.good { background: #e5f6ec; border-color: #58b384; color: #0b7a50; }
    .m6-card.bad { background: #fdeae5; border-color: #e3937f; color: #b8321f; }
    .m6-card small { display: block; font-size: .92rem; font-weight: 700; }
    .m6-tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .m6-tiles .m6-card { padding: 8px 6px; text-align: center; }
    .m6-pq { display: grid; grid-template-columns: minmax(4.6rem, auto) 1fr 1fr; gap: 8px; align-items: center; font-weight: 800; }
    .m6-pick { cursor: pointer; }
    @media (max-width: 640px) {
      .m6-rr { font-size: .98rem; padding: 6px 9px; } .m6-rr b { font-size: 1.08rem; }
      .m6-card { font-size: .98rem; padding: 8px 10px; } .m6-find { font-size: 1.02rem; padding: 10px 12px; }
    }
  `);

  /* ---------- 그리기 도우미 ---------- */
  const AR = M.art;
  const folk = (box, nm, x, y, hh, o = {}) => { const p = AR.PEOPLE[nm](Object.assign({ h: hh }, o)), w = s('g', { transform: 'translate(' + x + ',' + y + ')', 'pointer-events': 'none' }, p); w.who = p; w.mood = (ps, fc) => { p.pose(ps); p.face(fc); }; box.append(w); return w; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1], cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const len = (a) => Math.hypot(a[0], a[1]), dist = (a, b) => len(sub(a, b)), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], mid = (a, b) => lerp(a, b, .5);
  const dir = (d) => [Math.cos(M.rad(d)), Math.sin(M.rad(d))]; /* 화면 각도: 오른쪽 0도, 시계 방향으로 커진다 */
  const hd = (a, b) => M.deg(Math.atan2(b[1] - a[1], b[0] - a[0])), norm = (d) => ((d % 360) + 360) % 360;
  const angleAt = (v, a, b) => M.deg(Math.acos(Math.max(-1, Math.min(1, dot(unit(sub(a, v)), unit(sub(b, v)))))));
  const cen = (pts) => mul(pts.reduce(add, [0, 0]), 1 / pts.length);
  const PT = (pts) => pts.map((p) => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ');
  const T = (g, x, y, t, o = {}) => { const e = s('text', { x, y, 'text-anchor': o.a || 'middle', 'font-size': o.sz || 21, 'font-weight': o.w || 800, fill: o.c || INK, 'pointer-events': 'none', text: t }); if (o.halo !== null) { e.setAttribute('paint-order', 'stroke'); e.setAttribute('stroke', o.halo || PAPER); e.setAttribute('stroke-width', o.hw || 5); e.setAttribute('stroke-linejoin', 'round'); } g.append(e); return e; };
  const line = (g, a, b, c = INK, w = 3, o = {}) => { const e = s('line', Object.assign({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, o)); g.append(e); return e; };
  const poly = (g, pts, o) => { const e = s('polygon', Object.assign({ points: PT(pts), 'stroke-linejoin': 'round' }, o)); g.append(e); return e; };
  const wedgeD = (c, r, a0, a1) => { const p = add(c, mul(dir(a0), r)), q = add(c, mul(dir(a1), r)); return 'M' + c + ' L' + p + ' A' + r + ',' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + q + ' Z'; };
  const arcD = (c, r, a0, a1) => { const p = add(c, mul(dir(a0), r)), q = add(c, mul(dir(a1), r)); return 'M' + p + ' A' + r + ',' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + q; };
  const wedge = (g, c, r, a0, a1, col, label, o = {}) => {
    g.append(s('path', { d: wedgeD(c, r, a0, a1), fill: col, 'fill-opacity': o.op || .32, stroke: col, 'stroke-width': o.sw || 2, 'stroke-linejoin': 'round' }));
    if (label) { const m = add(c, mul(dir((a0 + a1) / 2), o.lr || r + 24)); T(g, m[0], m[1] + 7, label, { sz: o.sz || 20, c: o.tc || M.mixColor(col, '#000000', .3), halo: o.halo }); }
  };
  /* 꼭짓점 v에서 두 반직선 사이의 각을 색칠 */
  const angle = (g, v, a, b, r, col, label, o) => { let x = hd(v, a), y = hd(v, b); if (norm(y - x) > 180) [x, y] = [y, x]; wedge(g, v, r, x, x + norm(y - x), col, label, o); };
  /* 둥근 막대: 갈색은 나뭇결, 나머지는 칠한 막대. 어느 쪽으로 기울어도 왼쪽 위가 밝다 */
  const WOODY = ['#b98a54', '#b08a5a'];
  const stick = (g, a, b, c, w = 13) => {
    const L = dist(a, b), t = Math.atan2(b[1] - a[1], b[0] - a[0]), up = Math.cos(t) - Math.sin(t) >= 0 ? -1 : 1, deg = M.deg(t);
    const bar = (dx, dy, o) => s('rect', Object.assign({ x: -w / 2, y: -w / 2, width: L + w, height: w, rx: w / 2, transform: 'translate(' + (a[0] + dx) + ',' + (a[1] + dy) + ') rotate(' + deg + ')' }, o));
    const at = (y, hh, f, op) => s('rect', { x: -w * .3, y: y - hh / 2, width: L + w * .6, height: hh, rx: hh / 2, fill: f, opacity: op, transform: 'translate(' + a + ') rotate(' + deg + ')', 'pointer-events': 'none' });
    g.append(bar(5, 9, { fill: '#0d1e35', opacity: .2, filter: 'url(#jm-blur)' }), bar(2, 3.5, { fill: '#0d1e35', opacity: .24 }), bar(0, 0, { fill: WOODY.includes(c) ? AR.mat.wood(c) : c }), at(-up * w * .3, w * .36, '#0b1a30', .3), at(up * w * .2, w * .22, '#ffffff', .55));
  };
  const ball = (g, p, r, c) => g.append(s('circle', { cx: p[0], cy: p[1], r, fill: M.d3.ball(c), 'data-d3': 1 }));
  const handle = (svg, c, label, onMove) => { const e = s('circle', { r: 15, class: 'handle', fill: '#ffffff', stroke: c, 'stroke-width': 5, 'aria-label': label }); M.drag(svg, e, (p) => onMove([p.x, p.y])); svg.append(e); return { el: e, pos: (p) => { e.setAttribute('cx', p[0]); e.setAttribute('cy', p[1]); }, show: (v) => (e.style.display = v ? '' : 'none') }; };
  const tween = (ms, fn, done) => { let id = 0, t0 = 0, dead = false; if (document.hidden) { fn(1); done && done(); return () => {}; } const late = setTimeout(() => { if (dead) return; dead = true; cancelAnimationFrame(id); fn(1); done && done(); }, ms + 700); const st = (t) => { if (dead) return; if (!t0) t0 = t; const k = Math.min(1, (t - t0) / ms); fn(k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (dead) return; if (k < 1) id = requestAnimationFrame(st); else { dead = true; clearTimeout(late); done && done(); } }; id = requestAnimationFrame(st); return () => { dead = true; clearTimeout(late); cancelAnimationFrame(id); }; };
  const grad = (id, stops, o = {}) => { const l = s('linearGradient', Object.assign({ id, x1: 0, y1: 0, x2: 0, y2: 1 }, o)); stops.forEach(([f, c]) => l.append(s('stop', { offset: f, 'stop-color': c }))); return l; };
  let uid = 0; const nid = () => 'm6x' + (++uid);
  const table = (svg, W, H, cs) => { M.d3.ensure(); svg.append(s('rect', { x: 0, y: 0, width: W, height: H, fill: cs ? AR.mat.fabric(cs[1]) : AR.mat.wood('#e2c592') }), s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#ja-vig)' })); };
  const rr = (label, val, cls = '') => h('div', { class: 'm6-rr ' + cls }, h('span', { html: label }), h('b', { html: val }));
  const lay = (el, left, side) => el.append(M.row(h('div', { class: 'col m6-wide' }, left), h('div', { class: 'col m6-side' }, side)));
  const card = (label, on, f, cls = '') => h('button', { class: 'm6-card ' + cls + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', html: label, onclick: f });
  const ctr = (...k) => h('div', { class: 'ctrls', style: { margin: 0 } }, k);
  const find = (t) => h('div', { class: 'm6-find', html: t }), info = (t) => h('div', { class: 'infobox', html: t });
  const tb = (head, rows) => h('div', { class: 'm6-tw' }, h('table', { class: 'tbl' }, h('tr', null, head.map((x) => h('th', { html: x }))), rows.map((r) => h('tr', null, r.map((c) => (Array.isArray(c) ? h('td', { class: c[1], html: c[0] }) : h('td', { html: String(c) })))))));
  const tabs = (el, list) => { const box = h('div'); let stop = null; const go = (i) => { stop && stop(); M.clear(box); stop = list[i][1](box) || null; }; el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, M.seg(list.map((x, i) => ({ label: x[0], value: i })), 0, go)), box); go(0); return () => { stop && stop(); }; };
  /* 볼록한지, 각과 변이 너무 작지 않은지 */
  const okPoly = (p, lo, hi, minL, b) => p.every((v, i) => { const n = p.length, a = p[(i + n - 1) % n], c = p[(i + 1) % n]; const g = angleAt(v, a, c); return cross(sub(v, a), sub(c, v)) > 0 && g >= lo && g <= hi && dist(v, c) >= minL && v[0] >= b[0] && v[0] <= b[2] && v[1] >= b[1] && v[1] <= b[3]; });
  const ring = (n, c, rx, ry, off = -90, jit = 0) => Array.from({ length: n }, (_, i) => { const a = off + 360 * (i + jit * Math.sin(i * 2.4 + 1)) / n; return [c[0] + rx * Math.cos(M.rad(a)), c[1] + ry * Math.sin(M.rad(a))]; });
  const piH = (p, q = 1) => { const g = M.gcd(p, q); p /= g; q /= g; return q === 1 ? (p === 1 ? '' : p) + 'π' : fr(p, q) + 'π'; };
  /* 보기 고르기 문제 한 판 */
  const choiceQ = (box, q, opts, a, why, next) => {
    const msg = h('div'), cs = h('div', { class: 'm6-cards' }); let done = false;
    opts.forEach((t, i) => { const b = card(t, false, () => { if (done) return; if (i === a) { done = true; b.classList.add('good'); M.cheer('정답!'); const sv = document.querySelector('.stage .svgbox svg'); if (sv) AR.win(sv, sv.viewBox.baseVal.width / 2, sv.viewBox.baseVal.height / 2, { r: 190 }); M.clear(msg).append(find(why)); next && msg.append(h('div', { class: 'ctrls' }, M.btn('다음 문제', next, 'primary'))); } else { b.classList.add('bad'); M.shake(b); M.clear(msg).append(info('다시 생각해 봐요. 그림에서 어떤 각이나 길이인지 짚어 보세요.')); } }); cs.append(b); });
    M.clear(box).append(h('div', { class: 'm6-ask', html: q }), cs, msg);
  };

  /* ========== 1. 리본 던지기 : 대각선, 내각과 외각 ========== */
  M.reg('g1u6a1', {
    unit: U, sec: 0, order: 1, page: 185, kind: 'op', title: '이웃 빼고 모두에게 리본 던지기',
    scene: { icon: '⬡', tag: '동아리 첫 모임', html: '둥글게 선 친구들이 <b>양옆의 이웃과는 이미 손을 잡았어요</b>. 이제 손을 잡지 않은 친구에게 리본을 던져서 모두가 서로 이어지게 하려고 해요.', q: '리본은 모두 몇 개가 필요할까?' },
    concept: '<ul><li>다각형의 한 꼭짓점에서 이와 이웃하지 않는 다른 한 꼭짓점을 이은 선분을 <b>대각선</b>이라고 해요.</li><li>n각형의 한 꼭짓점에서 그을 수 있는 대각선은 자기 자신과 이웃하는 두 꼭짓점을 뺀 <b>(n − 3)개</b>예요.</li><li>n개의 꼭짓점에서 모두 세면 대각선 하나를 2번씩 센 것이므로, 대각선의 개수는 ' + fr('n(n − 3)', 2) + '이에요.</li><li>이웃하는 두 변이 이루는 안쪽의 각은 <b>내각</b>, 한 변과 이웃한 변의 연장선이 이루는 각은 <b>외각</b>이에요. 한 꼭짓점에서 내각과 외각의 크기의 합은 180°예요.</li></ul>',
    notes: { ask: ['한 친구가 리본을 던질 수 없는 사람은 누구누구인가요?', '던진 횟수와 리본의 개수는 왜 다를까요?', '친구가 한 명 늘면 리본은 몇 개 늘어날까요?'], err: ['n(n − 3)을 2로 나누지 않아 대각선을 2번씩 셈', '한 꼭짓점에서 그을 수 있는 대각선의 개수에서 이웃한 두 꼭짓점만 빼고 자기 자신을 빼지 않음 (n − 2로 답함)'], min: 12 },
    mount(el) {
      function ribbons(box) {
        let n = 5, sel = null, links = new Map(), guess = 0, msgT = ''; const log = new Map(); const c = [390, 226], R = 162;
        const svg = M.svg(780, 466); M.d3.ensure(); svg.append(s('rect', { x: 0, y: 0, width: 780, height: 466, fill: AR.mat.grass('#b4dc9c') }), s('rect', { x: 0, y: 0, width: 780, height: 466, fill: 'url(#ja-vig)' }), AR.tree(64, 150, 1.05), AR.bush(700, 118, .8), AR.tree(716, 420, 1), AR.bush(84, 424, .9)); const g = s('g'); svg.append(g); const HR = ['bob', 'short', 'pony', 'curly', 'cap', 'short', 'pony', 'bob', 'curly'];
        const side = h('div', { class: 'm6-read' }), out = h('div', { class: 'm6-read' });
        const total = () => n * (n - 3) / 2, adj = (i, j) => (i - j + n) % n === 1 || (j - i + n) % n === 1;
        const key = (i, j) => Math.min(i, j) + '-' + Math.max(i, j);
        const reset = () => { links = new Map(); sel = null; msgT = ''; draw(); };
        const check = () => { if (links.size === total() && !log.has(n)) { log.set(n, guess); AR.win(svg, c[0], c[1], { r: 200 }); M.cheer('리본 ' + total() + '개로 모두 이었어요!'); } };
        const toss = (i, j) => { const k = key(i, j); if (!links.has(k)) links.set(k, new Set()); const st = links.get(k); if (st.has(i)) return false; st.add(i); return true; };
        function tap(i) {
          const N = 'ABCDEFGHI';
          if (sel == null) { sel = i; msgT = '친구 ' + N[i] + '의 리본이에요. 받을 친구를 눌러 주세요.'; }
          else if (sel === i) { sel = null; msgT = '자기 자신에게는 던질 수 없어요. 던질 친구를 다시 골라 주세요.'; }
          else if (adj(sel, i)) msgT = N[sel] + '와 ' + N[i] + '는 이웃이라 이미 손을 잡았어요. 다각형의 <b>변</b>이에요.';
          else { const had = links.has(key(sel, i)); const ok = toss(sel, i); msgT = !ok ? '친구 ' + N[sel] + '가 이미 던진 리본이에요.' : had ? '아까 ' + N[i] + '가 던진 리본과 <b>같은 자리</b>예요. 두 번 던졌지만 대각선은 하나예요.' : N[sel] + '와 ' + N[i] + '를 잇는 <b>대각선</b>이에요.'; check(); }
          draw();
        }
        const step = M.stepperNum({ label: '친구 수', min: 4, max: 9, value: n, onChange: (v) => { n = v; guess = 0; gs.set(0); reset(); } });
        const gs = M.stepperNum({ label: '리본 수 예상', min: 0, max: 40, value: 0, onChange: (v) => { guess = v; } });
        const all1 = () => { if (sel == null) { msgT = '먼저 던질 친구를 한 명 눌러 주세요.'; draw(); return; } let dup = 0; for (let j = 0; j < n; j++) if (j !== sel && !adj(sel, j)) { if (links.has(key(sel, j)) && !links.get(key(sel, j)).has(sel)) dup++; toss(sel, j); } msgT = '친구 ' + 'ABCDEFGHI'[sel] + '가 던질 수 있는 리본은 <b>' + (n - 3) + '개</b>예요.' + (dup ? ' 그중 ' + dup + '개는 상대가 이미 던진 자리예요.' : ''); sel = (sel + 1) % n; msgT += '<br>이제 친구 ' + 'ABCDEFGHI'[sel] + '의 차례예요.'; check(); draw(); };
        function draw() {
          M.clear(g); const p = ring(n, c, R, R);
          p.forEach((a, i) => stick(g, a, p[(i + 1) % n], '#b98a54', 11));
          links.forEach((st, k) => { const [i, j] = k.split('-').map(Number), col = PAL[i % 9]; if (st.size > 1) { const v = mul(unit([-(p[j][1] - p[i][1]), p[j][0] - p[i][0]]), 4); stick(g, add(p[i], v), add(p[j], v), col, 6); stick(g, sub(p[i], v), sub(p[j], v), PAL[j % 9], 6); } else stick(g, p[i], p[j], col, 7); });
          p.forEach((q, i) => {
            const u = unit(sub(q, c)), gg = s('g', { class: 'm6-pick', role: 'button', 'aria-label': '친구 ' + 'ABCDEFGHI'[i], onclick: () => tap(i) }); g.append(gg);
            if (sel === i) gg.append(s('circle', { cx: q[0], cy: q[1], r: 36, fill: '#fff2bf', stroke: '#f0a52e', 'stroke-width': 4, 'data-d3': 1 }));
            const won = links.size === total(), kid = AR.person({ h: 66, hair: HR[i], hairC: ['#3a2c2a', '#24304a', '#5a3a28'][i % 3], capC: PAL[i % 9], top: PAL[i % 9], bottom: '#42547c', skin: i % 3 === 1 ? 1 : 0, look: sel === i ? 0 : -u[0] * .8, pose: won ? 'cheer' : sel === i ? 'up' : 'stand', face: won || sel === i ? 'happy' : 'smile' });
            gg.append(s('g', { transform: 'translate(' + q[0] + ',' + (q[1] + 27) + ')' }, kid), s('circle', { cx: q[0], cy: q[1], r: 36, fill: 'transparent', 'data-d3': 1 }));
            T(g, q[0] + u[0] * 46, q[1] + u[1] * (u[1] > 0 ? 52 : 50) + 7, 'ABCDEFGHI'[i], { sz: 23, halo: '#f6fcef' });
          });
          let thrown = 0; links.forEach((st) => (thrown += st.size)); const full = links.size === total();
          M.clear(side).append(h('div', { class: 'm6-two' }, rr('던진 횟수', thrown + '번'), rr('리본(대각선)', links.size + '개', full ? 'same' : '')));
          M.clear(out).append(info(msgT || '던질 친구를 누르고, 받을 친구를 눌러요. 먼저 리본이 몇 개 필요할지 예상해 보세요.'));
          if (log.size) out.append(tb(['친구 수', '한 명이<br>던지는 수', '모두 던지면', '대각선의<br>개수'], [...log.keys()].sort((a, b) => a - b).map((m) => [m + '명', m - 3 + '개', m + ' × ' + (m - 3) + ' = ' + m * (m - 3) + '번', [m * (m - 3) / 2 + '개', 'm6-ok']])));
          if (full) out.append(find((guess ? '예상은 ' + guess + '개, 실제는 ' + total() + '개예요. ' : '') + '한 명이 던지는 리본은 자기 자신과 양옆 이웃을 뺀 <b>(' + n + ' − 3)개</b>예요. ' + n + '명이 모두 던지면 대각선마다 리본이 <b>2번씩</b> 겹치니 2로 나누어요.'));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), ctr(step.el, gs.el)], [ctr(M.btn('고른 친구가 모두에게 던지기', all1, 'primary'), M.btn('리본 걷기', reset)), side, out]); draw();
      }
      function inout(box) {
        const base = () => [[258, 122], [525, 125], [590, 320], [345, 385], [180, 270]]; let p = base(), k = 1, both = false, won = false; const B = [60, 34, 720, 425];
        const svg = M.svg(780, 466); table(svg, 780, 466); const g = s('g'); svg.append(g); const out = h('div', { class: 'm6-read' }), vs = h('div', { class: 'm6-cards' });
        const put = (i, q) => { const t = p.slice(); t[i] = q; if (okPoly(t, 45, 165, 70, B)) { p = t; return true; } return false; };
        const cur = () => Math.round(angleAt(p[k], p[(k + 4) % 5], p[(k + 1) % 5]));
        const setA = (a) => { const x = p[(k + 4) % 5], y = p[(k + 1) % 5], m = mid(x, y), v = unit([y[1] - x[1], x[0] - y[0]]); put(k, add(m, mul(v, dist(x, y) / 2 / Math.tan(M.rad(a / 2))))); };
        const sl = M.slider({ label: '고른 내각의 크기', min: 60, max: 160, value: cur(), fmt: (v) => v + '°', onInput: (v) => { setA(v); draw(); } });
        const hs = 'ABCDE'.split('').map((nm, i) => handle(svg, PAL[i], '꼭짓점 ' + nm, (q) => { k = i; if (put(i, q)) { const a = angleAt(p[i], p[(i + 4) % 5], p[(i + 1) % 5]); if (Math.abs(a - 90) < 1.6) setA(90); } draw(); }));
        function draw() {
          M.clear(g); const n = 5, v = p[k], a = p[(k + 4) % n], b = p[(k + 1) % n], c = cen(p);
          poly(g, p.map((q) => add(q, [6, 10])), { fill: '#122a49', opacity: .24, filter: 'url(#jm-blur)' }); poly(g, p.map((q) => add(q, [2, 5])), { fill: '#c99a3c' }); poly(g, p, { fill: AR.mat.paper('#ffe3a0'), stroke: '#b97a20', 'stroke-width': 3 }); poly(g, p, { fill: 'url(#ja-vig)' });
          const ea = add(v, mul(unit(sub(v, a)), 105)), eb = add(v, mul(unit(sub(v, b)), 105)), I = cur(), E = 180 - I;
          line(g, v, ea, '#7a4a10', 4, { 'stroke-dasharray': '10 8' }); if (both) line(g, v, eb, '#7a4a10', 4, { 'stroke-dasharray': '10 8' });
          angle(g, v, a, b, 52, C2, I + '°', { halo: '#ffe9b8', op: .4 }); angle(g, v, ea, b, 60, C1, E + '°', { halo: WOOD, op: .42 }); if (both) angle(g, v, eb, a, 60, C4, E + '°', { halo: WOOD, op: .36 });
          p.forEach((q, i) => { hs[i].pos(q); if (i !== k) { const u = unit(sub(q, c)); T(g, q[0] + u[0] * 34, q[1] + u[1] * 34 + 8, 'ABCDE'[i], { sz: 24, halo: WOOD }); } });
          sl.set(I); M.clear(vs).append(...'ABCDE'.split('').map((x, i) => card('∠' + x, i === k, () => { k = i; draw(); })));
          if (I === 90 && !won) { won = true; AR.win(svg, v[0], v[1]); M.cheer('내각과 외각이 똑같이 90°!'); }
          const nm = '∠' + 'ABCDE'[k];
          M.clear(out).append(h('div', { class: 'm6-two' }, rr(nm + '의 내각', '<span style="color:' + C2 + '">' + I + '°</span>'), rr(nm + '의 외각', '<span style="color:' + C1 + '">' + E + '°</span>')), rr('내각 + 외각', I + '° + ' + E + '° = 180°', 'same'),
            find(both ? '연장선을 그리는 방법이 두 가지라 외각도 두 개예요. 하지만 <b>맞꼭지각</b>이라 크기가 같아서, 둘 중 하나만 생각하면 돼요.' : '변을 곧게 늘인 <b>연장선</b> 위에서 내각과 외각이 일직선을 나누어 가져요. 그래서 합이 언제나 180°예요.'),
            info(won ? '미션 성공! 네 내각과 네 외각의 크기가 모두 같은 사각형은 무엇일까요?' : '<b>미션</b> 꼭짓점을 끌어서 한 꼭짓점의 내각과 외각의 크기를 똑같게 만들어 보세요.'));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), sl.el], [vs, ctr(M.btn('반대쪽 연장선도 보기 / 숨기기', () => { both = !both; draw(); }, 'primary'), M.btn('처음 모양', () => { p = base(); draw(); })), out]); draw();
      }
      return tabs(el, [['리본 던지기', ribbons], ['안쪽 각과 바깥쪽 각', inout]]);
    },
  });

  /* ========== 2. 찢어 모으기 : 삼각형의 내각과 외각 ========== */
  M.reg('g1u6a2', {
    unit: U, sec: 1, order: 1, page: 187, kind: 'op', title: '두 귀퉁이를 찢어 옆에 붙이면',
    scene: { icon: '△', tag: '세모 색종이 실험', html: '세모 색종이의 <b>두 귀퉁이 A, B를 찢어서</b> 남은 귀퉁이 C 옆에 붙여요. 변 BC를 곧게 늘인 선 위에 자리가 비어 있어요.', q: '찢은 두 조각은 C의 바깥쪽 빈자리에 꼭 맞게 들어갈까?' },
    concept: '<ul><li>점 C에서 변 BA에 평행한 반직선 CE를 그으면 ∠A = ∠ACE (<b>엇각</b>), ∠B = ∠ECD (<b>동위각</b>)예요.</li><li>삼각형의 세 내각의 크기의 합은 <b>180°</b>예요. ∠A + ∠B + ∠C = 180°</li><li>삼각형의 한 외각의 크기는 그와 <b>이웃하지 않는 두 내각의 크기의 합</b>과 같아요. ∠ACD = ∠A + ∠B</li></ul>',
    notes: { ask: ['조각 A와 조각 B가 만나는 선은 삼각형의 어느 변과 평행한가요?', '세 내각의 합이 180°라는 것과 외각의 성질은 어떻게 이어지나요?', '몇 번 찢어 본 것과 평행선으로 설명한 것은 무엇이 다를까요?'], err: ['외각의 크기가 이웃한 내각까지 더한 값이라고 생각함', '한 내각과 외각이 주어졌을 때 빼지 않고 더해서 나머지 내각을 구함'], min: 12 },
    mount(el) {
      function tear(box) {
        let A = [235, 105], B = [100, 356], t = 0, stop = () => {}, guess = null, judged = false; const C = [455, 356], D = [735, 356], r = 74, log = [];
        const svg = M.svg(780, 440); table(svg, 780, 440, ['#dfeef0', '#cfe2e5', '#b4cfd3'], '#5f8d94'); const g = s('g'); svg.append(g); const BG = '#d3e5e8';
        const ok = (a, b) => { const x = angleAt(a, b, C), y = angleAt(b, a, C), z = angleAt(C, a, b); return x >= 28 && y >= 28 && z >= 28 && y <= 125 && dist(a, b) > 165 && dist(a, C) > 165 && a[1] > 50; };
        const hA = handle(svg, C1, '꼭짓점 A', (q) => { if (ok(q, B)) { A = q; t = 0; sl.set(0); draw(); } }), hB = handle(svg, C2, '꼭짓점 B', (q) => { const b = [Math.max(50, Math.min(270, q[0])), 356]; if (ok(A, b)) { B = b; t = 0; sl.set(0); draw(); } });
        const sl = M.slider({ label: '조각 옮기기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { stop(); t = v / 100; draw(); if (t === 1) landed(); } });
        const out = h('div', { class: 'm6-read' }), gb = h('div', { class: 'm6-read' });
        const OPT = ['∠A + ∠B', '∠A와 ∠B의 차', '∠A와 ∠B 중 큰 각'];
        const val = () => { const a = Math.round(angleAt(A, B, C)), b = Math.round(angleAt(B, A, C)); return [a, b, 180 - a - b]; };
        function landed() { const v = val(); if (!log.some((x) => x.join() === v.join())) { log.push(v); if (log.length > 4) log.shift(); } if (guess != null && !judged) { judged = true; if (guess === 0) M.cheer('예상이 맞았어요!'); } draw(); AR.win(svg, C[0], C[1] - 20, { r: 130 }); }
        const move = () => { stop(); const f = t, to = t > .5 ? 0 : 1; stop = tween(1500, (k) => { t = f + (to - f) * k; sl.set(Math.round(t * 100)); draw(); }, () => { if (to === 1) landed(); }); };
        const shape = () => { const S = [[[235, 105], [100, 356]], [[400, 95], [150, 356]], [[130, 130], [215, 356]], [[300, 170], [60, 356]]]; let i = S.findIndex((x) => dist(x[0], A) < 1 && x[1][0] === B[0]); [A, B] = S[(i + 1) % 4]; t = 0; stop(); sl.set(0); draw(); };
        /* 찢은 자리가 삐뚤빼뚤한 귀퉁이 조각 */
        const torn = (v, a, b) => { let x = hd(v, a), y = hd(v, b); if (norm(y - x) > 180) [x, y] = [y, x]; const w = norm(y - x), N = 12, q = [v]; for (let i = 0; i <= N; i++) q.push(add(v, mul(dir(x + w * i / N), r + (i % N ? (i % 2 ? 6 : -5) : 0)))); return q; };
        function draw() {
          M.clear(g); const [a, b, c] = val(), e = add(C, mul(unit(sub(A, B)), 200)), up = Math.sin(Math.PI * t) * 26;
          line(g, B, D, '#46696e', 4); line(g, C, D, '#46696e', 4);
          const tri = [A, B, C]; poly(g, tri.map((q) => add(q, [5, 9])), { fill: '#16343a', opacity: .24, filter: 'url(#jm-blur)' }); poly(g, tri.map((q) => add(q, [2, 4])), { fill: '#c98f2c' }); poly(g, tri, { fill: AR.mat.paper('#ffd98a'), stroke: '#b97a20', 'stroke-width': 1.5 }); poly(g, tri, { fill: 'url(#ja-vig)' });
          const pA = torn(A, B, C), pB = torn(B, A, C);
          if (t > 0) [pA, pB].forEach((q) => poly(g, q, { fill: BG, stroke: '#fff', 'stroke-width': 4, 'fill-opacity': 1 }));
          angle(g, C, A, B, r - 4, C3, c + '°', { lr: 46, halo: '#d9e6b8', op: .45 });
          if (t < .02) angle(g, C, A, D, 84, C5, '외각 ?', { halo: BG, op: .2 });
          if (t > .98) { line(g, C, e, INK, 3, { 'stroke-dasharray': '10 8' }); T(g, e[0] + 16, e[1] + 2, 'E', { halo: BG }); }
          const mAC = mid(A, C), th = M.rad(180 * t), rot = (q) => { const d = sub(q, mAC); return add(mAC, [d[0] * Math.cos(th) - d[1] * Math.sin(th), d[0] * Math.sin(th) + d[1] * Math.cos(th) - up * .4]); }, sh = (q) => add(q, add(mul(sub(C, B), t), [0, -up]));
          [[pB, sh, C2, b], [pA, rot, C1, a]].forEach(([q, f, col, d]) => { const z = q.map(f); if (t > 0) poly(g, z.map((w) => add(w, [3, 5 + up * .5])), { fill: '#16343a', opacity: .22, filter: 'url(#jm-blur)' }); poly(g, z, { fill: M.d3.face(M.mixColor(col, '#ffffff', .52)), stroke: t > 0 ? '#ffffff' : col, 'stroke-width': 2 }); const m = lerp(z[0], z[7], .66); T(g, m[0], m[1] + 7, d + '°', { c: M.mixColor(col, '#000000', .35), halo: M.mixColor(col, '#ffffff', .7), sz: 20 }); });
          T(g, A[0], A[1] - 24, 'A', { halo: BG, sz: 24 }); T(g, B[0], B[1] + 42, 'B', { halo: BG, sz: 24 }); T(g, C[0], C[1] + 34, 'C', { halo: BG, sz: 24 }); T(g, D[0], D[1] + 34, 'D', { halo: BG, sz: 24 });
          hA.pos(A); hB.pos(B); hA.show(t < .02); hB.show(t < .02);
          const end = t > .98;
          M.clear(gb).append(h('div', { class: 'm6-ask' }, '예상: ∠C의 외각의 크기와 같은 것은?'), h('div', { class: 'm6-cards' }, OPT.map((o, i) => card(o, guess === i, () => { if (judged) return; guess = i; draw(); }, judged ? (i === 0 ? 'good' : guess === i ? 'bad' : '') : ''))));
          M.clear(out);
          if (end) out.append(rr('∠C의 외각', a + '° + ' + b + '° = ' + (a + b) + '°', 'same'), rr('일직선', a + '° + ' + b + '° + ' + c + '° = 180°', 'same'));
          else out.append(info('A와 B를 끌어 모양을 바꾸고, 어디에 붙을지 예상한 다음 옮겨 보세요.'));
          if (log.length) out.append(tb(['∠A', '∠B', '∠C', '∠C의 외각'], log.map((v) => [v[0] + '°', v[1] + '°', v[2] + '°', [v[0] + v[1] + '°', 'm6-ok']])));
          if (end) out.append(find('조각 A와 조각 B가 만나는 선 CE는 <b>변 BA와 평행</b>해요. 엇각과 동위각의 크기가 같으니 어떤 삼각형이든 두 조각이 외각에 꼭 맞아요.'));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), sl.el], [gb, ctr(M.btn('찢어서 옮기기 / 되돌리기', move, 'primary'), M.btn('다른 삼각형', shape)), out]); draw(); return () => stop();
      }
      function solve(box) {
        const svg = M.svg(780, 400); table(svg, 780, 400, ['#dfeef0', '#cfe2e5', '#b4cfd3'], '#5f8d94'); const g = s('g'); svg.append(g); const q = h('div', { class: 'm6-read' }); let no = 0; const BG = '#d3e5e8';
        function next() {
          const type = no++ % 3; let a, b; do { a = M.rand(38, 85); b = M.rand(38, 80); } while (180 - a - b < 35 || a === b);
          const E = a + b, c = 180 - E, ans = type === 0 ? E : type === 1 ? b : a; const W = 400, x0 = 110, ta = Math.tan(M.rad(b)), tc = Math.tan(M.rad(c)), hh = W * ta * tc / (ta + tc), k = Math.min(1, 275 / hh), Bp = [x0, 340], Cp = [x0 + W * k, 340], Ap = [x0 + hh * k / ta, 340 - hh * k], Dp = [Cp[0] + 170, 340];
          M.clear(g); const tri = [Ap, Bp, Cp]; poly(g, tri.map((z) => add(z, [5, 10])), { fill: '#16343a', opacity: .25, filter: 'url(#jm-blur)' }); poly(g, tri.map((z) => add(z, [2, 5])), { fill: '#3b7f63' }); poly(g, tri, { fill: AR.mat.paper('#a9dcc6'), stroke: '#2f7d5f', 'stroke-width': 2 }); poly(g, tri, { fill: 'url(#ja-vig)' }); line(g, Cp, Dp, '#46696e', 4);
          angle(g, Ap, Bp, Cp, 42, C1, type === 2 ? 'x' : a + '°', { halo: '#c5e8d9' }); angle(g, Bp, Ap, Cp, 46, C2, type === 1 ? 'x' : b + '°', { halo: '#c5e8d9' }); angle(g, Cp, Ap, Dp, 46, C5, type === 0 ? 'x' : E + '°', { halo: BG });
          T(g, Ap[0], Ap[1] - 12, 'A', { halo: BG, sz: 24 }); T(g, Bp[0] - 20, 362, 'B', { halo: BG, sz: 24 }); T(g, Cp[0], 376, 'C', { halo: BG, sz: 24 }); T(g, Dp[0], 376, 'D', { halo: BG, sz: 24 });
          const pool = M.shuffle([180 - ans, ans + 10, ans - 10, 180 - E, ans + 20].filter((z) => z > 0 && z < 180 && z !== ans)); const set = [...new Set(pool)].slice(0, 3).concat(ans).sort((x, y) => x - y);
          const why = type === 0 ? '외각은 이웃하지 않는 두 내각의 합이에요. ' + a + '° + ' + b + '° = <b>' + E + '°</b>' : '두 내각의 합이 외각이니 거꾸로 빼면 돼요. ' + E + '° − ' + (type === 1 ? a : b) + '° = <b>' + ans + '°</b>';
          choiceQ(q, '문제 ' + no + '. ∠x의 크기는 몇 도일까요?', set.map((z) => z + '°'), set.indexOf(ans), why, next);
        }
        lay(box, [h('div', { class: 'svgbox' }, svg)], [info('∠C의 크기를 먼저 구하지 않고 <b>한 번에</b> 구할 수 있는지 살펴보세요.'), q]); next();
      }
      return tabs(el, [['찢어서 모으기', tear], ['각도기 없이 맞히기', solve]]);
    },
  });

  /* ========== 3. 색유리 창문 : 내각의 크기의 합 ========== */
  M.reg('g1u6a3', {
    unit: U, sec: 2, order: 1, page: 190, kind: 'op', title: '세모 유리로만 창문 채우기',
    scene: { icon: '◈', tag: '색유리 공방', html: '다각형 창틀을 <b>세모 색유리로만</b> 채우려고 해요. 꼭짓점과 꼭짓점을 곧은 살로 잇되, 살끼리 서로 엇갈리면 안 돼요.', q: '살을 어떻게 놓느냐에 따라 세모 유리의 개수가 달라질까?' },
    concept: '<ul><li>n각형의 한 꼭짓점에서 대각선을 모두 그으면 <b>(n − 2)개</b>의 삼각형으로 나누어져요.</li><li>삼각형의 세 내각의 크기의 합이 180°이므로 n각형의 내각의 크기의 합은 <b>180° × (n − 2)</b>예요.</li><li>정n각형은 내각의 크기가 모두 같으므로 한 내각의 크기는 ' + fr('180° × (n − 2)', 'n') + '예요.</li><li>안쪽의 한 점과 꼭짓점을 모두 이으면 삼각형 n개가 생겨요. 점 둘레의 360°를 빼면 180° × n − 360°로, 같은 값이에요.</li></ul>',
    notes: { ask: ['살을 다르게 놓아도 세모 유리의 개수가 같은 까닭은 무엇일까요?', '대각선의 개수보다 삼각형의 개수가 하나 더 많은 까닭은 무엇일까요?', '안쪽에 점을 찍는 방법에서는 왜 360°를 빼야 하나요?'], err: ['삼각형의 개수를 한 꼭짓점에서 그은 대각선의 개수(n − 3)와 같다고 봄', '안쪽 점으로 나눌 때 점 둘레의 360°를 빼지 않음'], min: 12 },
    mount(el) {
      /* 해 질 녘 돌벽 앞의 창틀 */
      function bg(svg) { M.d3.ensure(); const id = nid(), d = s('defs'); d.append(grad(id, [[0, '#4d3a58'], [1, '#241a30']])); svg.append(d, s('rect', { x: 0, y: 0, width: 780, height: 460, fill: AR.mat.brick('#6a5478') }), s('rect', { x: 0, y: 0, width: 780, height: 460, fill: 'url(#' + id + ')', opacity: .66 }), s('ellipse', { cx: 390, cy: 228, rx: 360, ry: 260, fill: 'url(#ja-sun)', opacity: .22, 'data-d3': 1 }), s('rect', { x: 0, y: 424, width: 780, height: 36, fill: AR.mat.wood('#5d4433') }), s('rect', { x: 0, y: 424, width: 780, height: 3, fill: '#fff', opacity: .25 })); }
      const DK = '#2c2039';
      const glass = (g, pts, col) => { poly(g, pts, { fill: M.d3.face(col), 'fill-opacity': .93 }); const c = cen(pts); poly(g, pts, { fill: AR.mat.glass('#ffffff'), opacity: .45 }); poly(g, pts.map((q) => lerp(q, c, .16)), { fill: '#ffffff', opacity: .14 }); const a = lerp(pts[0], c, .3), b = lerp(pts[1], c, .3); line(g, a, b, '#ffffff', 5, { opacity: .5 }); };
      const frame = (g, p) => { p.forEach((q, i) => stick(g, q, p[(i + 1) % p.length], '#c9a24e', 14)); };
      function cut(box) {
        let n = 6, sel = null, parts, cuts, msg = ''; const log = new Set(); let quizOn = false; const c = [390, 228];
        const svg = M.svg(780, 460); bg(svg); const who = folk(svg, 'seoa', 700, 450, 150, { look: -.7 }); const g = s('g'); svg.append(g); const out = h('div', { class: 'm6-read' }), last = h('div', { class: 'm6-read' });
        const P = () => ring(n, c, 205, 178, -90, .13);
        const reset = () => { parts = [Array.from({ length: n }, (_, i) => i)]; cuts = []; sel = null; msg = ''; who.mood('stand', 'smile'); draw(); };
        const full = () => parts.every((x) => x.length === 3);
        const link = (i, j) => { const at = parts.findIndex((x) => x.includes(i) && x.includes(j)); if (at < 0) return false; const x = parts[at], a = x.indexOf(i), b = x.indexOf(j), lo = Math.min(a, b), hi = Math.max(a, b); if (hi - lo < 2 || (lo === 0 && hi === x.length - 1)) return false; parts.splice(at, 1, x.slice(lo, hi + 1), x.slice(hi).concat(x.slice(0, lo + 1))); cuts.push([i, j]); return true; };
        const done = () => { if (full()) { who.mood('cheer', 'happy'); AR.win(svg, c[0], c[1], { r: 230 }); } if (full() && !log.has(n)) { log.add(n); M.cheer('세모 유리 ' + (n - 2) + '장으로 완성!'); if (log.size >= 3 && !quizOn) { quizOn = true; choiceQ(last, '십이각형 창틀이라면 내각의 크기의 합은?', ['1440°', '1800°', '1980°', '2160°'], 1, '세모 유리가 12 − 2 = 10(장) 들어가니 180° × 10 = <b>1800°</b>예요.'); } } };
        function tap(i) {
          if (sel == null) { sel = i; msg = '이을 꼭짓점을 하나 더 눌러요.'; } else if (sel === i) { sel = null; msg = ''; }
          else { const d = Math.abs(sel - i); if (d === 1 || d === n - 1) msg = '이웃한 꼭짓점 사이에는 이미 창틀(변)이 있어요.'; else if (cuts.some((x) => x.includes(sel) && x.includes(i))) msg = '이미 살을 놓은 자리예요.'; else if (link(sel, i)) { msg = full() ? '' : '좋아요. 아직 세모가 아닌 칸이 남아 있어요.'; } else msg = '먼저 놓은 살과 엇갈려요. 다른 꼭짓점을 골라 주세요.'; sel = null; done(); }
          draw();
        }
        const auto = () => { const k = sel == null ? 0 : sel; reset(); for (let d = 2; d < n - 1; d++) link(k, (k + d) % n); done(); draw(); };
        const mix = () => { reset(); let guard = 0; while (!full() && guard++ < 400) link(M.rand(0, n - 1), M.rand(0, n - 1)); done(); draw(); };
        const st = M.stepperNum({ label: '꼭짓점의 개수', min: 4, max: 9, value: n, onChange: (v) => { n = v; reset(); } });
        function draw() {
          M.clear(g); const p = P(); poly(g, p.map((q) => add(q, [8, 14])), { fill: '#000000', opacity: .45, filter: 'url(#jm-blur)' });
          parts.forEach((x, i) => { const z = x.map((j) => p[j]); glass(g, z, x.length === 3 ? PAL[i % 9] : '#b9c4cf'); });
          cuts.forEach(([i, j]) => stick(g, p[i], p[j], '#a9b2bd', 9)); frame(g, p);
          parts.forEach((x) => { if (x.length === 3) { const m = cen(x.map((j) => p[j])); T(g, m[0], m[1] + 7, '180°', { sz: 18, c: '#fff', halo: '#33254a', hw: 4 }); } });
          p.forEach((q, i) => { const gg = s('g', { class: 'm6-pick', role: 'button', 'aria-label': '꼭짓점 ' + (i + 1), onclick: () => tap(i) }); g.append(gg); if (sel === i) gg.append(s('circle', { cx: q[0], cy: q[1], r: 27, fill: '#ffe9a6', opacity: .85, 'data-d3': 1 })); ball(gg, q, 16, sel === i ? '#f08a24' : '#e2bd62'); gg.append(s('circle', { cx: q[0], cy: q[1], r: 34, fill: 'transparent', 'data-d3': 1 })); });
          const f = full(), tri = parts.filter((x) => x.length === 3).length;
          M.clear(out).append(h('div', { class: 'm6-two' }, rr('놓은 살', cuts.length + '개'), rr('세모 유리', tri + '장', f ? 'same' : '')));
          if (f) out.append(rr(gon(n) + '의 내각의 크기의 합', '180° × ' + (n - 2) + ' = ' + 180 * (n - 2) + '°', 'same')); if (msg || !f) out.append(info(msg || '꼭짓점을 두 번 눌러 살을 놓아요. 세모 유리가 몇 장 나올지 먼저 말해 보세요.'));
          if (log.size) out.append(tb(['창틀', '세모 유리', '내각의 크기의 합'], [...log].sort((a, b) => a - b).map((m) => [gon(m), m + ' − 2 = ' + (m - 2) + '(장)', [180 * (m - 2) + '°', 'm6-ok']])));
          if (f) out.append(find('살을 다르게 놓아도 세모 유리는 언제나 <b>' + (n - 2) + '장</b>이에요. 살을 하나 놓을 때마다 칸이 하나씩 늘어나요. 다른 모양으로도 놓아 보세요.'));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), ctr(st.el, M.btn('살 치우기', reset))], [ctr(M.btn('한 꼭짓점에서 모두 잇기', auto, 'primary'), M.btn('아무렇게나 잇기', mix)), out, last]); reset();
      }
      function inner(box) {
        let n = 5, X = [400, 235], open = false, seen = false; const c = [390, 228]; const svg = M.svg(780, 460); bg(svg); const who = folk(svg, 'minjun', 700, 450, 154, { look: -.7 }); const g = s('g'); svg.append(g); const out = h('div', { class: 'm6-read' });
        const P = () => ring(n, c, 205, 178, -90, .13), inside = (q) => { const p = P(); return p.every((a, i) => { const b = p[(i + 1) % n]; return cross(unit(sub(b, a)), sub(q, a)) > 48; }); };
        const hP = handle(svg, C5, '안쪽의 점 P', (q) => { if (inside(q)) { X = q; draw(); } });
        const jump = () => { let q, k = 0; do { q = [M.rand(230, 550), M.rand(90, 370)]; } while ((!inside(q) || dist(q, X) < 40) && k++ < 500); if (inside(q)) X = q; draw(); };
        const st = M.stepperNum({ label: '꼭짓점의 개수', min: 4, max: 8, value: n, onChange: (v) => { n = v; X = [390, 228]; draw(); } });
        function draw() {
          M.clear(g); const p = P(); poly(g, p.map((q) => add(q, [8, 14])), { fill: '#000000', opacity: .45, filter: 'url(#jm-blur)' });
          p.forEach((a, i) => glass(g, [a, p[(i + 1) % n], X], PAL[i % 9])); p.forEach((a) => stick(g, a, X, '#a9b2bd', 9)); frame(g, p);
          if (open) { p.forEach((a, i) => angle(g, X, a, p[(i + 1) % n], 46, '#ffe08a', null, { op: .85 })); T(g, X[0], X[1] + (X[1] > 140 ? -56 : 72), '360°', { c: '#ffe9a6', halo: DK, sz: 22 }); } else p.forEach((a, i) => { const m = cen([a, p[(i + 1) % n], X]); T(g, m[0], m[1] + 7, '180°', { sz: 18, c: '#fff', halo: '#33254a', hw: 4 }); });
          p.forEach((q) => ball(g, q, 14, '#e2bd62')); hP.pos(X); T(g, X[0] + 27, X[1] + 28, 'P', { c: '#fff', halo: DK, sz: 22 });
          M.clear(out).append(rr('세모 유리', n + '장'), rr('세모 유리의 각을 모두 더하면', '180° × ' + n + ' = ' + 180 * n + '°'));
          if (open) out.append(rr('점 P 둘레의 각을 빼면', 180 * n + '° − 360° = ' + (180 * n - 360) + '°', 'same'), find('점 P를 어디로 옮겨도 둘레의 각은 360°예요. ' + 180 * n + '° − 360°는 <b>180° × (' + n + ' − 2)</b>와 같은 값이에요.')); else out.append(info('이 값에는 ' + gon(n) + '의 내각이 <b>아닌</b> 각도 섞여 있어요. 어디에 모여 있을까요?'));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), ctr(st.el, M.btn('점 P 옮기기', jump))], [ctr(M.btn('내각이 아닌 각 찾기 / 숨기기', () => { open = !open; if (open && !seen) { seen = true; who.mood('cheer', 'happy'); AR.win(svg, X[0], X[1], { r: 170 }); M.cheer('점 P 둘레의 360°를 찾았어요!'); } draw(); }, 'primary')), out]); draw();
      }
      return tabs(el, [['꼭짓점끼리 잇기', cut], ['안쪽에 점 찍기', inner]]);
    },
  });

  /* ========== 4. 순찰 로봇 : 외각의 크기의 합 ========== */
  M.reg('g1u6a4', {
    unit: U, sec: 2, order: 2, page: 192, kind: 'op', title: '순찰 로봇은 한 바퀴에 몇 도를 돌까?',
    scene: { icon: '◎', tag: '미술관의 밤', html: '순찰 로봇이 다각형 모양의 복도를 따라 걸어요. 모퉁이마다 <b>몸을 돌려</b> 다음 복도로 가고, 출발한 자리에서 처음 방향을 보면 순찰이 끝나요.', q: '모퉁이가 많은 복도에서는 로봇이 더 많이 돌아야 할까?' },
    concept: '<ul><li>로봇이 모퉁이에서 도는 각은 다각형의 <b>외각</b>이에요.</li><li>n각형의 각 꼭짓점에서 내각과 외각의 크기의 합이 180°이므로, 모두 더하면 180° × n이에요.</li><li>외각의 크기의 합은 180° × n − 180° × (n − 2) = <b>360°</b>예요. n이 무엇이든 언제나 같아요.</li><li>정n각형은 외각의 크기가 모두 같으므로 한 외각의 크기는 ' + fr('360°', 'n') + '예요.</li></ul>',
    notes: { ask: ['로봇이 모퉁이에서 도는 각은 내각인가요, 외각인가요?', '처음과 같은 방향을 보게 되었다면 모두 몇 도를 돈 것일까요?', '한 외각의 크기만 알고도 정다각형의 이름을 알 수 있을까요?'], err: ['꼭짓점이 많을수록 외각의 크기의 합도 커진다고 생각함', '로봇이 도는 각을 내각으로 착각함 (정오각형에 108°를 입력)'], min: 13 },
    mount(el) {
      function floor(svg) { const id = nid(), d = s('defs'); d.append(grad(id, [[0, '#dfe5ea'], [1, '#bcc7d0']])); M.d3.ensure(); svg.append(s('rect', { x: 0, y: 0, width: 780, height: 460, fill: 'url(#' + id + ')' }), d); for (let i = 0; i < 13; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) svg.append(s('rect', { x: i * 60, y: j * 60, width: 60, height: 60, fill: '#ffffff', opacity: .28 })); svg.append(s('rect', { x: 0, y: 0, width: 780, height: 460, fill: 'url(#ja-vig)' })); for (let i = 1; i < 13; i++) line(svg, [i * 60, 0], [i * 60, 460], '#ffffff', 1.5, { opacity: .55 }); for (let i = 1; i < 8; i++) line(svg, [0, i * 60], [780, i * 60], '#ffffff', 1.5, { opacity: .55 }); }
      const FL = '#d3dbe1';
      /* 위에서 본 순찰 로봇: 앞을 비추는 불빛, 바퀴, 금속 몸통 */
      const robot = (g, p, a) => {
        const u = dir(a), v = [-u[1], u[0]], at = (f, r) => add(p, add(mul(u, f), mul(v, r)));
        g.append(s('path', { d: wedgeD(p, 96, a - 20, a + 20), fill: '#fff0a0', opacity: .42 }), M.d3.shadow(p[0] + 7, p[1] + 11, 27, 15, .4), M.d3.shadow(p[0] + 2, p[1] + 5, 24, 18, .34));
        [18, -18].forEach((r) => stick(g, at(-9, r), at(9, r), '#2c3745', 9)); ball(g, p, 21, '#5c7089');
        g.append(s('circle', { cx: p[0] - 1, cy: p[1] - 2, r: 15, fill: AR.mat.metal('#b4c5d6', 'd'), 'data-d3': 1 }), s('circle', { cx: at(13, 6)[0], cy: at(13, 6)[1], r: 3.6, fill: '#fff6c0', 'data-d3': 1 }), s('circle', { cx: at(13, -6)[0], cy: at(13, -6)[1], r: 3.6, fill: '#fff6c0', 'data-d3': 1 }));
        poly(g, [at(11, 0), at(-8, 7), at(-4, 0), at(-8, -7)], { fill: '#ffd34d', stroke: '#8a5a12', 'stroke-width': 1.5 });
      };
      function patrol(box) {
        let n = 5, p, t = 0, stop = () => {}, guess = null, judged = false; const walked = new Set(), c = [245, 232], O = [635, 222], B = [45, 45, 455, 420];
        const svg = M.svg(780, 460); floor(svg); const g = s('g'); svg.append(g); const out = h('div', { class: 'm6-read' }), gb = h('div', { class: 'm6-read' }); let hs = [];
        const make = () => { stop(); t = 0; sl.set(0); p = ring(n, c, 180, 172, -100, n > 3 ? .15 : .05); hs.forEach((x) => x.el.remove()); hs = p.map((_, i) => handle(svg, PAL[(i + n - 1) % n], '모퉁이 ' + (i + 1), (q) => { const z = p.slice(); z[i] = q; if (okPoly(z, 32, 166, 62, B)) { p = z; stop(); t = 0; sl.set(0); draw(); } })); draw(); };
        const ext = () => { const e = p.map((_, i) => { const v = p[(i + 1) % n]; return 180 - angleAt(v, p[i], p[(i + 2) % n]); }), k = e.map(Math.round); k[n - 1] = 360 - k.slice(0, -1).reduce((x, y) => x + y, 0); return [e, k]; };
        const sl = M.slider({ label: '순찰 진행', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { stop(); t = v / 100; draw(); if (t === 1) arrive(); } });
        function arrive() { walked.add(n); AR.win(svg, p[0][0], p[0][1]); AR.burst(svg, O[0], O[1], { kind: 'star', n: 12, spread: 130 }); if (walked.size >= 2 && guess != null && !judged) { judged = true; if (guess === 2) M.cheer('예상이 맞았어요!'); } draw(); }
        const go = () => { stop(); t = 0; stop = tween(1100 * n, (k) => { t = k; sl.set(Math.round(k * 100)); draw(); }, arrive); };
        const st = M.stepperNum({ label: '모퉁이 수', min: 3, max: 8, value: n, onChange: (v) => { n = v; make(); } });
        function draw() {
          M.clear(g); const [e, k] = ext();
          poly(g, p, { fill: '#ffffff', opacity: .35 }); p.forEach((q, i) => stick(g, q, p[(i + 1) % n], '#b08a5a', 16));
          const f = Math.min(n - 1e-6, t * n), i = Math.floor(f), w = f - i, turn = Math.max(0, (w - .6) / .4), h0 = hd(p[0], p[1]);
          g.append(s('circle', { cx: O[0], cy: O[1] + 6, r: 122, fill: '#0d1e35', opacity: .2, filter: 'url(#jm-blur)', 'data-d3': 1 }), s('circle', { cx: O[0], cy: O[1], r: 120, fill: M.d3.face('#caa35c'), 'data-d3': 1 }), s('circle', { cx: O[0], cy: O[1], r: 107, fill: '#f8fbfd', stroke: '#a57b35', 'stroke-width': 2, 'data-d3': 1 }));
          let a = h0, tot = 0; const used = [];
          for (let j = 0; j <= i; j++) { const part = t >= 1 || j < i ? 1 : turn; if (part <= 0) break; const v = p[(j + 1) % n], hh = hd(p[j], v); wedge(g, O, 104, a, a + e[j] * part, PAL[j % 9], part === 1 && e[j] > 17 ? k[j] + '°' : null, { lr: 74, sz: 17, op: .5, halo: '#f8fbfd' }); line(g, v, add(v, mul(dir(hh), 74)), '#6d4a1d', 3, { 'stroke-dasharray': '7 7' }); wedge(g, v, 44, hh, hh + e[j] * part, PAL[j % 9], part === 1 ? k[j] + '°' : null, { op: .55, halo: FL, sz: 19, lr: 66 }); a += e[j] * part; tot += k[j] * part; used.push(Math.round(k[j] * part)); }
          line(g, O, add(O, mul(dir(h0), 104)), INK, 3, { 'stroke-dasharray': '6 6' }); const tip = add(O, mul(dir(a), 98)); stick(g, O, tip, '#d23f3a', 8); ball(g, O, 10, '#d9b166');
          T(g, O[0], 60, '로봇이 보는 방향', { sz: 21, halo: FL }); T(g, O[0], 388, '지금까지 ' + (t >= 1 ? 360 : Math.min(359, Math.round(tot))) + '°', { sz: 27, halo: FL, c: '#a2281f' });
          const pos = t >= 1 ? p[0] : lerp(p[i], p[(i + 1) % n], Math.min(1, w / .6)); robot(g, pos, t >= 1 ? h0 : hd(p[i], p[(i + 1) % n]) + e[i] * turn);
          hs.forEach((x, j) => { x.pos(p[j]); x.show(t === 0); }); if (t === 0) { const q = p[0]; T(g, q[0], q[1] - 28, '출발', { sz: 19, halo: FL }); }
          M.clear(gb).append(h('div', { class: 'm6-ask' }, '예상: 모퉁이가 많아지면 로봇이 도는 각의 합은?'), h('div', { class: 'm6-cards' }, ['커져요', '작아져요', '그대로예요'].map((o, j) => card(o, guess === j, () => { if (judged) return; guess = j; if (walked.size >= 2) arrive(); else draw(); }, judged ? (j === 2 ? 'good' : guess === j ? 'bad' : '') : ''))));
          M.clear(out);
          if (t >= 1) { out.append(rr('도는 각의 합', k.map((x) => x + '°').join(' + ') + ' = 360°', 'same')); if (walked.size < 2) out.append(info('모퉁이 수를 바꾸거나 모퉁이를 끌어 옮긴 다음 한 번 더 순찰해 보세요.')); else out.append(find('모퉁이가 몇 개여도 로봇은 처음 방향으로 돌아올 때까지 딱 <b>한 바퀴, 360°</b>를 돌아요. 도는 각은 다각형의 <b>외각</b>이에요.')); }
          else out.append(info(t === 0 ? '모퉁이를 끌어 복도 모양을 바꿀 수 있어요. 순찰을 시작하면 오른쪽 바늘이 도는 각을 모아요.' : '모퉁이에서 돈 각이 오른쪽 원판에 차례로 쌓여요.'));
          if (walked.size) out.append(tb(['복도', '내각의 크기의 합', '외각의 크기의 합'], [...walked].sort((x, y) => x - y).map((m) => [gon(m), 180 * (m - 2) + '°', ['360°', 'm6-ok']])));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), ctr(st.el, sl.el)], [gb, ctr(M.btn('순찰 시작', go, 'primary'), M.btn('처음 자리로', () => { stop(); t = 0; sl.set(0); draw(); })), out]); make(); return () => stop();
      }
      function command(box) {
        const NS = [3, 4, 5, 6, 8, 9, 10, 12]; let n = 5, x = 60, j = 0, ran = false, stop = () => {}; const got = new Set(); const svg = M.svg(780, 460); floor(svg); const g = s('g'); svg.append(g); const out = h('div', { class: 'm6-read' }), cs = h('div', { class: 'm6-cards' });
        const sl = M.slider({ label: '한 번에 도는 각', min: 20, max: 150, value: x, fmt: (v) => v + '°', onInput: (v) => { x = v; ran = false; j = 0; stop(); draw(); } });
        const pm = (d) => () => { x = Math.max(20, Math.min(150, x + d)); sl.set(x); ran = false; j = 0; stop(); draw(); };
        const go = () => { stop(); ran = false; j = 0; stop = tween(420 * n + 500, (k) => { j = k * n; draw(); }, () => { j = n; ran = true; if (n * x === 360 && !got.has(n)) { got.add(n); AR.win(svg, 390, 232, { r: 210 }); M.cheer(reg(n) + ' 완성!'); } draw(); }); };
        function draw() {
          M.clear(g); const q = [[0, 0]]; let a = 0; for (let i = 0; i < n; i++) { q.push(add(q[i], dir(a))); a += x; }
          const X = q.map((z) => z[0]), Y = q.map((z) => z[1]), w = Math.max(...X) - Math.min(...X), hh = Math.max(...Y) - Math.min(...Y), k = Math.min(150, 560 / Math.max(w, .1), 320 / Math.max(hh, .1)), o = [390 - k * (Math.max(...X) + Math.min(...X)) / 2, 232 - k * (Math.max(...Y) + Math.min(...Y)) / 2], z = q.map((u) => add(o, mul(u, k)));
          g.append(s('circle', { cx: z[0][0], cy: z[0][1], r: 33, fill: '#ffe08a', opacity: .8, 'data-d3': 1 }));
          const f = Math.min(n, j), i = Math.min(n - 1, Math.floor(f)), r = f - i, L = Math.min(48, k * .42);
          for (let m = 0; m < i || (m === i && r > 0); m++) { const e = m < i || r >= .65 ? z[m + 1] : lerp(z[m], z[m + 1], r / .65); stick(g, z[m], e, PAL[m % 9], 10); }
          for (let m = 1; m <= n; m++) if (f >= m) { const b = x * (m - 1); line(g, z[m], add(z[m], mul(dir(b), L + 14)), '#6d4a1d', 2.5, { 'stroke-dasharray': '6 6' }); wedge(g, z[m], L * .8, b, b + x, C5, m === 1 ? x + '°' : null, { halo: FL, op: .4, lr: L + 26 }); }
          const pos = f >= n ? z[n] : lerp(z[i], z[i + 1], Math.min(1, r / .65)); robot(g, pos, x * i + (f >= n ? x : x * Math.max(0, (r - .65) / .35)));
          T(g, 24, 444, '명령: (앞으로 1칸, ' + x + '° 돌기) × ' + n + '번', { a: 'start', sz: 22, halo: FL }); T(g, z[0][0] - 32, z[0][1] - 18, '출발', { a: 'end', sz: 19, halo: FL });
          M.clear(cs).append(...NS.map((m) => card(reg(m), m === n, () => { stop(); n = m; j = 0; ran = false; draw(); }, got.has(m) ? 'good' : '')));
          M.clear(out).append(rr('도는 각의 합', x + '° × ' + n + ' = ' + x * n + '°', ran && x * n === 360 ? 'same' : ''));
          if (!ran) out.append(info(reg(n) + '을 그리려면 모퉁이마다 몇 도씩 돌아야 할까요? 각을 정하고 실행해 보세요.'));
          else if (x * n === 360) out.append(find('360° ÷ ' + n + ' = <b>' + x + '°</b>가 ' + reg(n) + '의 한 외각이에요. 한 내각은 180° − ' + x + '° = <b>' + (180 - x) + '°</b>예요.'));
          else out.append(info((x * n === 180 * (n - 2) ? x + '°는 ' + reg(n) + '의 <b>한 내각</b>이에요. 로봇이 도는 각은 연장선에서 재는 외각이에요. ' : '') + '모두 ' + x * n + '°를 돌아서 한 바퀴보다 ' + (x * n < 360 ? '덜' : '더') + ' 돌았어요. 딱 360°가 되게 고쳐 보세요.'));
          if (got.size) out.append(tb(['정다각형', '한 외각', '한 내각'], [...got].sort((u, v) => u - v).map((m) => [reg(m), [360 / m + '°', 'm6-ok'], 180 - 360 / m + '°'])));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), ctr(sl.el, M.btn('−', pm(-1), 'round'), M.btn('+', pm(1), 'round'))], [cs, ctr(M.btn('명령 실행', go, 'primary')), out]); draw(); return () => stop();
      }
      return tabs(el, [['복도 순찰하기', patrol], ['정다각형 명령 만들기', command]]);
    },
  });

  /* ========== 5. 바닥 깔기 : 정다각형의 한 내각 ========== */
  M.reg('g1u6a5', {
    unit: U, sec: 2, order: 3, page: 208, kind: 'game', title: '틈 0°에 도전하는 바닥 타일',
    scene: { icon: '⬢', tag: '교실 바닥 새로 깔기', html: '변의 길이가 모두 같은 정다각형 타일이 여섯 종류 있어요. 한 점 둘레에 타일을 모아 <b>틈도 겹침도 없이</b> 꼭 맞게 채워 보세요.', q: '한 종류만으로 꼭 맞게 채울 수 있는 정다각형은 무엇무엇일까?' },
    concept: '<ul><li>정n각형의 한 내각의 크기는 ' + fr('180° × (n − 2)', 'n') + '예요.</li><li>한 점 둘레에 모인 각의 크기의 합이 <b>360°</b>일 때 틈도 겹침도 없어요.</li><li>정다각형 한 종류로 바닥을 채우려면 360°가 한 내각의 크기로 나누어떨어져야 해요. 그런 것은 <b>정삼각형, 정사각형, 정육각형</b>뿐이에요.</li><li>한 가지 이상의 도형을 반복해서 이어 붙여 평면을 빈틈없이 채우는 것을 <b>테셀레이션</b>이라고 해요.</li></ul>',
    notes: { ask: ['정오각형 세 개를 모으면 틈은 몇 도인가요?', '변이 6개보다 많은 정다각형은 왜 한 종류로 채울 수 없을까요?', '틈의 크기를 보고 다음에 놓을 타일을 어떻게 골랐나요?'], err: ['정다각형이면 모두 바닥을 채울 수 있다고 생각함', '한 내각의 크기 대신 내각의 크기의 합으로 360°를 나누려고 함'], min: 12 },
    mount(el) {
      const SH = [3, 4, 5, 6, 8, 12], COL = { 3: '#f0a52e', 4: '#e0584f', 5: '#8b62e8', 6: '#22a06b', 8: '#3f7be0', 12: '#c98a5a' }, SZ = { 3: 125, 4: 112, 5: 104, 6: 100, 8: 82, 12: 60 }, al = (n) => 180 * (n - 2) / n; const O = [390, 240];
      let ts = [], wide = false, grow = 1, stop = () => {}; const known = new Set(), one = new Map(), mixes = []; let fin = false;
      const svg = M.svg(780, 480); svg.append(AR.desk('tile', { w: 780, h: 480, wood: '#cda06c', mat: '#f2e2c2', pad: 18 })); const g = s('g'); svg.append(g); const BG = '#f2e2c2';
      const out = h('div', { class: 'm6-read' }), mx = h('div'), cs = h('div', { class: 'm6-tiles' }), sum = () => ts.reduce((x, n) => x + al(n), 0);
      const tile = (n, a, L) => { const q = [O]; let d = a; for (let i = 0; i < n - 1; i++) { q.push(add(q[i], mul(dir(d), L))); d += 180 - al(n); } return q; };
      const paint = (gg, q, col, op = 1) => { const t = s('g', op < 1 ? { opacity: op } : {}); gg.append(t); poly(t, q.map((z) => add(z, [5, 11])), { fill: '#0d1e35', opacity: .16 }); poly(t, q.map((z) => add(z, [2, 6])), { fill: M.mixColor(col, '#000000', .45), stroke: M.mixColor(col, '#000000', .45), 'stroke-width': 1 }); poly(t, q, { fill: M.d3.face(col), stroke: M.mixColor(col, '#000000', .35), 'stroke-width': 2 }); poly(t, q, { fill: AR.mat.stone(col), opacity: .22 }); poly(t, q, { fill: 'url(#ja-vig)' }); const c = cen(q); poly(t, q.map((z) => lerp(z, c, .1)), { fill: 'none', stroke: '#ffffff', 'stroke-opacity': .5, 'stroke-width': 2.5 }); };
      const nameMix = (a) => SH.filter((n) => a.includes(n)).map((n) => reg(n) + ' ' + a.filter((x) => x === n).length + '개').join(' + ');
      function put(n) { if (sum() > 360.01) { M.shake(cs); return; } if (Math.abs(sum() - 360) < .01) { ts = []; } known.add(n); ts.push(n); wide = false; judge(); stop(); grow = 0; draw(); stop = tween(380, (k) => { grow = k; draw(); }, () => { if (Math.abs(sum() - 360) < .01) AR.win(svg, O[0], O[1], { r: 180 }); else if (sum() < 360) AR.burst(svg, O[0], O[1], { kind: 'dust', n: 10, spread: 60 }); }); }
      function judge() { const S = sum(), kinds = new Set(ts), n = ts[0]; if (Math.abs(S - 360) < .01) { if (kinds.size === 1) { if (!one.get(n)) { one.set(n, true); M.cheer(reg(n) + ' ' + ts.length + '개로 틈 0°!'); } } else { const k = nameMix(ts); if (!mixes.includes(k)) { mixes.push(k); M.cheer('섞어서 틈 0° 성공!'); } } } else if (kinds.size === 1 && S + al(n) > 360.01 && !one.has(n)) one.set(n, false); if (one.size === 6 && !fin) { fin = true; M.cheer('여섯 종류를 모두 확인했어요!'); } }
      function spread(n, L) { const seen = new Set(), all = [], q = [tile(n, 0, L)]; const key = (z) => { const c = cen(z); return Math.round(c[0] / 4) + ',' + Math.round(c[1] / 4); }; const near = (c) => all.some((w) => dist(w[1], c) < 6); while (q.length && all.length < 260) { const z = q.shift(), c = cen(z); if (seen.has(key(z)) || near(c) || c[0] < -L || c[0] > 780 + L || c[1] < -L || c[1] > 480 + L) continue; seen.add(key(z)); all.push([z, c]); z.forEach((a, i) => { const b = z[(i + 1) % n], u = unit(sub(b, a)); q.push(z.map((w) => { const d = sub(w, a), f = add(a, mul(u, dot(d, u))); return sub(mul(f, 2), w); })); }); } return all; }
      function draw() {
        M.clear(g); const S = sum(), L = ts.length ? Math.min(...ts.map((n) => SZ[n])) : 100, full = Math.abs(S - 360) < .01, over = S > 360.01;
        if (wide && full) spread(ts[0], L).forEach(([z], i) => paint(g, z, M.mixColor(COL[ts[0]], '#ffffff', [.12, .34, .55][i % 3])));
        let a = -90; const lab = []; if (!(wide && full)) ts.forEach((n, i) => { const last = i === ts.length - 1, bad = last && over; let q = tile(n, a, L); if (last && grow < 1) { const off = mul(dir(a + al(n) / 2), 60 * (1 - grow)); q = q.map((z) => add(z, off)); } paint(g, q, bad ? '#d23f3a' : M.mixColor(COL[n], '#ffffff', i % 2 ? .16 : 0), bad ? .72 : 1); lab.push([a, al(n), bad]); a += al(n); });
        lab.forEach(([b, w, bad]) => wedge(g, O, 30, b, b + w, '#eef8ff', w + '°', { op: .75, lr: 56, sz: 19, tc: bad ? '#ffffff' : '#112135', halo: bad ? '#8f1f1a' : '#eef8ff' }));
        if (ts.length && S < 359.9) { wedge(g, O, 78, a, 270, '#8a5a12', '틈 ' + (360 - S) + '°', { op: .16, lr: 360 - S < 50 ? 122 : 104, halo: BG }); }
        ball(g, O, 9, '#112135'); if (!ts.length) { g.append(s('circle', { cx: O[0], cy: O[1], r: 84, fill: '#fff8e6', stroke: '#b98a4e', 'stroke-width': 3, 'stroke-dasharray': '9 8' })); ball(g, O, 9, '#112135'); T(g, O[0], O[1] - 28, '이 점 둘레를', { halo: '#fff8e6', sz: 23 }); T(g, O[0], O[1] + 44, '채워요', { halo: '#fff8e6', sz: 23 });
          SH.forEach((n, i) => { const c = [[186, 130], [390, 86], [594, 130], [594, 350], [390, 394], [186, 350]][i], R = 54, b = s('g', { style: 'cursor:pointer', 'aria-label': reg(n) + ' 놓기' }); g.append(b); paint(b, Array.from({ length: n }, (_, k) => add(c, mul(dir(-90 + 180 / n * (n % 2 ? 0 : 1) + 360 / n * k), R))), M.mixColor(COL[n], '#ffffff', .1)); M.keyClick(b).addEventListener('click', () => put(n)); }); }
        M.clear(cs).append(...SH.map((n) => { const r = one.get(n); return h('button', { class: 'm6-card' + (r === true ? ' good' : r === false ? ' bad' : ''), onclick: () => put(n), html: reg(n) + '<small>' + (known.has(n) ? '한 내각 ' + al(n) + '°' : '한 내각 ?') + '</small>' + (r === true ? '<small>혼자 채움</small>' : r === false ? '<small>혼자는 틈</small>' : '') }); }));
        M.clear(out).append(rr('모인 각의 합', ts.length ? S + '°' : '0°', full ? 'same' : ''));
        if (full) { out.append(find(nameMix(ts) + (new Set(ts).size > 1 ? '로 한 점 둘레를 꼭 맞게 채웠어요. 각의 합이 <b>360°</b>예요.' : '로 채웠어요. ' + al(ts[0]) + '° × ' + ts.length + ' = <b>360°</b>'))); if (new Set(ts).size === 1) out.append(ctr(M.btn('바닥 전체로 넓히기 / 줄이기', () => { wide = !wide; draw(); }, 'primary'))); }
        else if (over) out.append(info('360°보다 ' + (S - 360) + '° 커서 빨간 타일이 겹쳤어요. 마지막 타일을 빼 주세요.')); else if (ts.length) out.append(info('틈이 ' + (360 - S) + '° 남았어요. ' + (SH.some((n) => al(n) <= 360 - S) ? '이 틈에 맞는 타일이 있을까요?' : '이 틈에 들어갈 타일은 없어요. 다시 도전해 보세요.'))); else out.append(info('타일을 눌러 점 둘레에 하나씩 놓아요. 먼저 한 종류로만 여섯 가지를 모두 시험해 보세요.'));
        if (fin) out.append(find('한 종류로 채울 수 있는 것은 <b>정삼각형, 정사각형, 정육각형</b>뿐이에요. 정육각형보다 변이 많으면 한 내각이 120°보다 커서 세 개만 모아도 360°를 넘어요.'));
        M.clear(mx); if (mixes.length) mx.append(h('div', { class: 'm6-rr same' }, h('span', { html: '<b>섞어서 성공 ' + mixes.length + '가지</b><br>' + mixes.join('<br>') }))); else if (one.size >= 3) mx.append(info('<b>다음 도전</b> 두 종류 이상을 섞어서 틈 0°를 만들어 보세요.'));
      }
      lay(el, [h('div', { class: 'svgbox' }, svg), mx], [cs, ctr(M.btn('마지막 타일 빼기', () => { stop(); grow = 1; ts.pop(); wide = false; draw(); }), M.btn('모두 치우기', () => { stop(); grow = 1; ts = []; wide = false; draw(); })), out]); draw(); return () => stop();
    },
  });

  /* ========== 6. 무대 조명 : 중심각과 호, 넓이, 현 ========== */
  M.reg('g1u6a6', {
    unit: U, sec: 3, order: 1, page: 198, kind: 'op', title: '조명 각을 벌리면 정말 다 같이 커질까?',
    scene: { icon: '◔', tag: '축제 무대 조명실', html: '둥근 무대 가운데에서 조명이 부채꼴로 퍼져요. 조명의 각을 2배, 3배로 벌리면 <b>가장자리 전구 줄(호)</b>, <b>밝은 바닥(넓이)</b>, <b>두 끝을 잇는 줄(현)</b>도 따라서 길어지거나 넓어져요.', q: '셋 중 각과 똑같이 2배, 3배가 되지 않는 것은 무엇일까?' },
    concept: '<ul><li>원 위의 두 점을 양 끝으로 하는 원의 일부분이 <b>호</b>, 두 점을 이은 선분이 <b>현</b>, 두 점을 지나는 직선이 <b>할선</b>이에요.</li><li>두 반지름과 호로 이루어진 도형이 <b>부채꼴</b>, 두 반지름이 이루는 각이 <b>중심각</b>, 현과 호로 이루어진 도형이 <b>활꼴</b>이에요.</li><li>한 원에서 부채꼴의 <b>호의 길이와 넓이는 중심각의 크기에 정비례</b>해요.</li><li>한 원에서 <b>현의 길이는 중심각의 크기에 정비례하지 않아요</b>.</li></ul>',
    notes: { ask: ['큰 부채꼴 안에 작은 부채꼴이 몇 개 들어가나요?', '작은 현을 이어 붙인 길과 큰 현 가운데 어느 쪽이 더 짧은가요? 왜 그런가요?', '크기가 다른 두 원에서도 중심각이 같으면 호의 길이가 같을까요?'], err: ['중심각의 크기가 2배이면 현의 길이도 2배라고 생각함', '부채꼴과 활꼴을 서로 바꿔 부름'], min: 13 },
    mount(el) {
      /* 주름진 막이 드리운 어두운 무대 */
      function bg(svg, H) { M.d3.ensure(); const id = nid(), d = s('defs'); d.append(grad(id, [[0, '#3a2b4a'], [1, '#1d1428']])); svg.append(s('rect', { x: 0, y: 0, width: 780, height: H, fill: 'url(#' + id + ')' }), d); for (let i = 0; i < 20; i++) svg.append(s('rect', { x: i * 39, y: 0, width: 39, height: H - 34, fill: M.d3.cyl('#5a3a66'), opacity: .3 })); svg.append(s('rect', { x: 0, y: H - 34, width: 780, height: 34, fill: AR.mat.wood('#54402f') }), s('rect', { x: 0, y: H - 34, width: 780, height: 3, fill: '#fff', opacity: .22 })); }
      const DK = '#281c37', LT = '#eaf6fe';
      function light(box) {
        const O = [195, 235], r = 158; let a = 40, k = 2, f = 0, stop = () => {}, shown = false; const pred = {}; const svg = M.svg(780, 470); bg(svg, 470); const p1 = folk(svg, 'doyun', 34, 462, 78, { look: .6 }), p2 = folk(svg, 'jiu', 358, 462, 76, { look: -.6 }), g = s('g'); svg.append(g); const pq = h('div', { class: 'm6-read' }), out = h('div', { class: 'm6-read' });
        const sa = M.slider({ label: '처음 각', min: 20, max: 60, step: 5, value: a, fmt: (v) => v + '°', onInput: (v) => { a = v; draw(); } });
        const sk = M.seg([{ label: '2배로', value: 2 }, { label: '3배로', value: 3 }], 2, (v) => { k = v; if (!shown) { f = 0; for (const x in pred) delete pred[x]; } draw(); });
        const IT = [['호의 길이', true], ['부채꼴의 넓이', true], ['현의 길이', false]];
        const go = () => { stop(); f = 0; stop = tween(1500, (t) => { f = t; draw(); }, () => { const first = !shown, hit = IT.every((x, i) => pred[i] === x[1]); shown = true; [p1, p2].forEach((z) => z.mood(hit ? 'cheer' : 'think', hit ? 'happy' : 'wow')); AR.win(svg, O[0], O[1], { r: 170 }); if (first && IT.every((x, i) => pred[i] === x[1])) M.cheer('세 가지 예상이 모두 맞았어요!'); draw(); }); };
        const chord = (d) => 2 * Math.sin(M.rad(d / 2)), bulbs = (a0, a1, col) => { for (let d = a0; d <= a1 + .01; d += 5) { const q = add(O, mul(dir(d), r)); ball(g, q, 5.5, col); } };
        function draw() {
          M.clear(g); const sw = a + a * (k - 1) * f, a0 = -90 - a * k / 2 < -180 ? -180 : -90 - a * k / 2, end = f > .99;
          g.append(s('ellipse', { cx: O[0] + 3, cy: O[1] + 14, rx: r + 14, ry: r + 10, fill: '#000000', opacity: .5, filter: 'url(#jm-blur)' }), s('circle', { cx: O[0], cy: O[1] + 6, r: r + 9, fill: '#5b3a1c', 'data-d3': 1 }), s('circle', { cx: O[0], cy: O[1], r: r + 7, fill: M.d3.face('#b98a54'), 'data-d3': 1 }), s('circle', { cx: O[0], cy: O[1], r, fill: AR.mat.wood('#8b7199'), 'data-d3': 1 }), s('circle', { cx: O[0], cy: O[1], r, fill: 'url(#ja-vig)', 'data-d3': 1 }));
          const n = Math.ceil(sw / a - 1e-6); for (let i = 0; i < n; i++) g.append(s('path', { d: wedgeD(O, r, a0 + a * i, a0 + Math.min(sw, a * (i + 1))), fill: i % 2 ? '#ffd76a' : '#fff0b0', 'fill-opacity': .92, stroke: '#8a5a12', 'stroke-width': 1.5 }));
          const pt = (d) => add(O, mul(dir(d), r)); bulbs(a0, a0 + sw, '#ff6a4d');
          if (end) for (let i = 0; i < k; i++) line(g, pt(a0 + a * i), pt(a0 + a * (i + 1)), '#2a62d4', 4, { 'stroke-dasharray': '8 7' }); line(g, pt(a0), pt(a0 + sw), '#1f49b0', 6);
          wedge(g, O, 36, a0, a0 + sw, '#8a5a12', null, { op: .3 }); const lp = add(O, [0, 44]); T(g, lp[0], lp[1] + 6, Math.round(sw) + '°', { c: LT, halo: DK, sz: 26 }); ball(g, O, 10, '#d9b166');
          /* 막대 세 쌍: 오른쪽 끝 표시선이 '딱 k배' 자리 */
          const X = 408, W = 318, val = [a / 360, a / 360, chord(a)], big = [sw / 360, sw / 360, chord(sw)], col = ['#ff7a5c', '#ffd25e', '#6f9dff'];
          IT.forEach((it, i) => { const y = 34 + i * 146, u = W / k, w = big[i] / val[i] * u, open = pred[i] != null || shown; T(g, X, y + 4, it[0], { a: 'start', c: LT, halo: DK, sz: 22 });
            const bar = (yy, ww, c2) => g.append(s('rect', { x: X + 2, y: yy + 5, width: ww, height: 26, rx: 8, fill: '#000', opacity: .45 }), s('rect', { x: X, y: yy, width: ww, height: 26, rx: 8, fill: M.d3.face(c2) }), s('rect', { x: X + 4, y: yy + 3, width: Math.max(1, ww - 8), height: 6, rx: 3, fill: '#fff', opacity: .4 }));
            bar(y + 18, u, M.mixColor(col[i], '#ffffff', .35)); if (f > 0 && open) { bar(y + 54, w, col[i]); for (let m = 1; m < k; m++) line(g, [X + u * m, y + 52], [X + u * m, y + 82], '#112135', 2.5, { 'stroke-dasharray': '5 4' }); }
            line(g, [X + W, y + 12], [X + W, y + 88], '#ffffff', 3, { 'stroke-dasharray': '4 6' }); T(g, X + W, y + 5, k + '배 자리', { sz: 19, c: LT, halo: DK });
            if (end && open) { const R = big[i] / val[i], ex = Math.abs(R - Math.round(R)) < 1e-6; T(g, X + 14, y + 74, (ex ? '' : '약 ') + R.toFixed(ex ? 0 : 2) + '배', { a: 'start', sz: 19, halo: null, c: '#112135' }); } });
          M.clear(pq).append(h('div', { class: 'm6-ask' }, '예상: 각을 ' + k + '배로 벌리면?'), h('div', { class: 'm6-pq' }, IT.map((it, i) => [h('span', null, it[0]), ...[true, false].map((v) => card(v ? k + '배가 돼요' : k + '배가 안 돼요', pred[i] === v, () => { if (shown) return; pred[i] = v; draw(); }, shown ? (it[1] === v ? 'good' : pred[i] === v ? 'bad' : '') : ''))])));
          M.clear(out); const ready = IT.every((_, i) => pred[i] != null);
          if (!shown) out.append(ready ? ctr(M.btn('조명 벌려 보기', go, 'primary')) : info('세 가지를 모두 예상하면 조명을 벌릴 수 있어요.'));
          else out.append(ctr(M.btn('다시 벌려 보기', go, 'primary')), find('큰 부채꼴에는 작은 부채꼴이 꼭 ' + k + '개 들어가니 <b>호의 길이와 넓이는 ' + k + '배</b>예요. 하지만 현은 점선 길을 가로지르는 <b>지름길</b>이라 ' + k + '배보다 짧아요.'), info('처음 각을 바꾸어도 늘 그런지 확인해 보세요.'));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), ctr(sa.el, sk)], [pq, out]); draw(); return () => stop();
      }
      function names(box) {
        const O = [390, 232], r = 172, pt = (d, k = r) => add(O, mul(dir(d), k)); const svg = M.svg(780, 466); bg(svg, 466); const g = s('g'); svg.append(g); const out = h('div', { class: 'm6-read' }); let ask, found, msg, order;
        const DEF = { 호: '원 위의 두 점을 양 끝으로 하는 원의 일부분', 현: '원 위의 두 점을 이은 선분', 할선: '원 위의 두 점을 지나는 직선', 부채꼴: '두 반지름과 호로 이루어진 도형', 활꼴: '현과 호로 이루어진 도형', 중심각: '부채꼴의 두 반지름이 이루는 각' }, K = Object.keys(DEF);
        const restart = () => { order = M.shuffle(K); ask = 0; found = new Set(); msg = ''; draw(); };
        const tap = (k) => { if (ask >= 6) return; const w = order[ask]; if (k === w) { found.add(k); ask++; msg = '맞아요. <b>' + k + '</b>: ' + DEF[k]; AR.burst(svg, O[0], O[1], { kind: 'star', n: 9, spread: 120 }); if (ask === 6) AR.win(svg, O[0], O[1], { r: 210 }); if (ask === 6) M.cheer('여섯 가지 이름을 모두 찾았어요!'); } else msg = found.has(k) ? '이미 찾은 ' + k + '이에요.'.replace('이에요', /[각꼴선현]$/.test(k) ? '이에요' : '예요') : '그것은 <b>' + w + '</b>' + (w === '호' ? '가' : '이') + ' 아니에요. 뜻을 다시 읽어 보세요.'; draw(); };
        function draw() {
          M.clear(g); g.append(s('circle', { cx: O[0] + 3, cy: O[1] + 10, r: r + 4, fill: '#000', opacity: .45, filter: 'url(#jm-blur)', 'data-d3': 1 }), s('circle', { cx: O[0], cy: O[1], r, fill: AR.mat.paper('#cbe8fb'), stroke: '#a8854a', 'stroke-width': 4, 'data-d3': 1 }));
          const G = (k, kids, tag, tp, tc) => { const on = found.has(k), gg = s('g', { class: 'm6-pick', role: 'button', 'aria-label': on ? k : '표시 ' + tag, onclick: () => tap(k) }, kids); g.append(gg); gg.append(s('circle', { cx: tp[0], cy: tp[1], r: 19, fill: on ? '#1c9c69' : '#1d2f46', stroke: '#ffe9b8', 'stroke-width': 2, 'data-d3': 1 })); T(gg, tp[0], tp[1] + 7, tag, { c: '#fff', halo: null, sz: 20 }); if (on) T(g, tp[0] + tc[0], tp[1] + tc[1] + 7, k, { c: LT, halo: DK, sz: 23, a: tc[2] }); };
          const fat = (a, b) => s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'transparent', 'stroke-width': 30 });
          G('부채꼴', [s('path', { d: wedgeD(O, r, -70, -12), fill: M.d3.face('#ffb454'), stroke: '#a2600f', 'stroke-width': 3 })], '가', pt(-41, 118), [68, -58, 'start']);
          G('호', [s('path', { d: arcD(O, r, -136, -86), fill: 'none', stroke: 'transparent', 'stroke-width': 36 }), s('path', { d: arcD(O, r, -136, -86), fill: 'none', stroke: '#8f1f1a', 'stroke-width': 13, 'stroke-linecap': 'round' }), s('path', { d: arcD(O, r, -136, -86), fill: 'none', stroke: '#ff6a5c', 'stroke-width': 8, 'stroke-linecap': 'round' })], '나', pt(-111, 208), [-28, 0, 'end']);
          const s1 = pt(-152), s2 = pt(150), u = unit(sub(s2, s1)); G('할선', [fat(add(s1, mul(u, -110)), add(s2, mul(u, 100))), line(s('g'), add(s1, mul(u, -110)), add(s2, mul(u, 100)), '#5fd0e8', 6)], '다', add(s1, [-30, 60]), [-28, 0, 'end']);
          const v1 = pt(134), v2 = pt(66), G5 = s('path', { d: arcD(O, r, 66, 134) + ' Z', fill: M.d3.face('#7fcf8f'), stroke: '#1f6b3f', 'stroke-width': 3 }); G('활꼴', [G5], '라', pt(100, 157), [26, 50, 'start']);
          const w1 = pt(50), w2 = pt(2); G('현', [fat(w1, w2), line(s('g'), w1, w2, '#2a62d4', 7)], '마', pt(26, 132), [62, 32, 'start']);
          const cg = s('path', { d: wedgeD(O, 44, -70, -12), fill: '#c43bd1', 'fill-opacity': .75, stroke: '#6d1478', 'stroke-width': 2 }); G('중심각', [s('circle', { cx: O[0], cy: O[1], r: 30, fill: 'transparent', 'data-d3': 1 }), cg], '바', add(O, [-26, 26]), [-24, 8, 'end']);
          [s1, s2, v1, v2, w1, w2, pt(-70), pt(-12), pt(-136), pt(-86), O].forEach((q) => ball(g, q, 6, '#1d2f46')); T(g, O[0] - 14, O[1] - 12, 'O', { halo: '#cbe8fb', sz: 22 });
          M.clear(out).append(ask < 6 ? h('div', { class: 'm6-find' }, h('div', { style: { fontSize: '1.5rem', fontWeight: 900 }, html: '<b>' + order[ask] + '</b> 찾기 (' + (ask + 1) + ' / 6)' }), h('div', null, DEF[order[ask]])) : find('여섯 가지 이름을 모두 찾았어요. 부채꼴이면서 활꼴이기도 한 도형은 무엇일까요?')); if (msg) out.append(info(msg));
          if (ask === 6) out.append(ctr(M.btn('한 번 더', restart, 'primary'))); if (found.size) out.append(tb(['이름', '뜻'], K.filter((k) => found.has(k)).map((k) => [[k, 'm6-ok'], DEF[k]])));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg)], [info('뜻을 읽고 그림에서 알맞은 것을 눌러요.'), out]); restart();
      }
      return tabs(el, [['조명 각 벌리기', light], ['원 위의 이름 찾기', names]]);
    },
  });

  /* ========== 7. 피자 조각 : 호의 길이와 넓이 ========== */
  M.reg('g1u6a7', {
    unit: U, sec: 4, order: 1, page: 201, kind: 'op', title: '큰 피자의 얇은 조각, 작은 피자의 넓은 조각',
    scene: { icon: '◕', tag: '분식집 피자 고르기', html: '두 피자 가게에서 조각 피자를 같은 값에 팔아요. 한 곳은 <b>피자가 크고 조각이 좁고</b>, 다른 곳은 <b>피자가 작고 조각이 넓어요</b>.', q: '눈으로 보기에 더 커 보이는 조각이 정말 더 넓을까?' },
    concept: '<ul><li>원주율을 기호로 <b>π</b>(파이)라고 써요. 반지름의 길이가 r인 원의 원주는 2πr, 넓이는 πr<sup>2</sup>이에요.</li><li>반지름의 길이가 r, 중심각의 크기가 x°인 부채꼴의 호의 길이 l과 넓이 S는<br>l = 2πr × ' + fr('x', 360) + ', S = πr<sup>2</sup> × ' + fr('x', 360) + '</li><li>호의 길이를 알면 중심각을 몰라도 S = ' + fr(1, 2) + 'rl로 넓이를 구할 수 있어요.</li></ul>',
    notes: { ask: ['조각이 피자 한 판의 얼마만큼인지 무엇을 보면 알 수 있나요?', '얇게 자를수록 다시 놓은 모양은 어떤 도형에 가까워지나요?', '넓이가 같은 두 조각은 호의 길이도 같을까요?'], err: ['호의 길이를 구하는 식과 넓이를 구하는 식을 서로 바꿔 씀', 'S = ½rl에서 ½을 빠뜨리거나, 부채꼴의 둘레의 길이를 호의 길이로만 답함'], min: 14 },
    mount(el) {
      const crust = '#c9822f', cheese = '#ffd166';
      function pizza(g, c, r, a0, a1, tops = true) {
        const t = s('g'); g.append(t); t.append(s('path', { d: wedgeD(add(c, [4, 12]), r, a0, a1), fill: '#122a49', opacity: .28, filter: 'url(#jm-blur)' }), s('path', { d: wedgeD(add(c, [1, 6]), r, a0, a1), fill: '#8a5218' }), s('path', { d: wedgeD(c, r, a0, a1), fill: M.d3.face(crust), stroke: '#8a5218', 'stroke-width': 1 }), s('path', { d: wedgeD(c, r * .9, a0, a1), fill: '#d9622b' }), s('path', { d: wedgeD(c, r * .87, a0, a1), fill: M.d3.face(cheese) }), s('path', { d: wedgeD(c, r * .87, a0, a1), fill: AR.mat.stone(cheese), opacity: .45 }));
        if (tops) [.55, .78].filter((q) => r * q > 65).forEach((q) => { const R = r * q, w = a1 - a0, pr = 11, m = M.deg(Math.asin(Math.min(1, (pr + 5) / R))), n = Math.floor((w - 2 * m) / 32) + 1; if (w > 2 * m) for (let i = 0; i < n; i++) { const d = n === 1 ? (a0 + a1) / 2 : a0 + m + (w - 2 * m) * i / (n - 1); const o = add(c, mul(dir(d), R)), lf = add(c, mul(dir(d + Math.min(14, (w - 2 * m) / (n - 1) / 2)), R * (i % 2 ? .86 : 1.06))); t.append(s('ellipse', { cx: o[0] + 2, cy: o[1] + 3.5, rx: pr, ry: pr * .9, fill: '#7a3a08', opacity: .4 })); ball(t, o, pr, '#c8402f'); t.append(s('circle', { cx: o[0] + 3, cy: o[1] + 2, r: 1.7, fill: '#8f2417', 'data-d3': 1 }), s('circle', { cx: o[0] - 3, cy: o[1] + 4, r: 1.4, fill: '#8f2417', 'data-d3': 1 })); if (w > 50 && n > 1 && i < n - 1) t.append(s('path', { d: 'M-8,0 Q0,-7 8,0 Q0,7 -8,0 Z M-6,0 H6', fill: M.d3.face('#4f9a48'), stroke: '#2f6d2c', 'stroke-width': .8, transform: 'translate(' + lf + ') rotate(' + (d * 2) + ')' })); } });
        t.append(s('path', { d: arcD(c, r * .945, a0 + 1, a1 - 1), fill: 'none', stroke: '#f0bd77', 'stroke-width': 3, opacity: .8 }));
      }
      function compare(box) {
        const RD = [{ q: [[12, 90], [9, 160]] }, { q: [[10, 72], [6, 180]] }, { q: [[12, 60], [9, 120]] }], area = ([r, x]) => r * r * x / 360, arc = ([r, x]) => 2 * r * x / 360; let i = 0, pick = null; const solved = [false, false, false];
        const svg = M.svg(780, 460); table(svg, 780, 460); const who = folk(svg, 'jiu', 390, 450, 96); const g = s('g'); svg.append(g); const out = h('div', { class: 'm6-read' }), low = h('div'), nav = h('div', { class: 'm6-cards' });
        function draw() {
          M.clear(g); const q = RD[i].q, d = area(q[0]) - area(q[1]), ans = d > .001 ? 0 : d < -.001 ? 1 : 2;
          q.forEach(([r, x], k) => { const c = [k ? 580 : 200, 226], R = r * 15; g.append(s('circle', { cx: c[0], cy: c[1], r: R, fill: '#eff8fe', 'fill-opacity': .55, stroke: '#9a7440', 'stroke-width': 2.5, 'stroke-dasharray': '9 8', 'data-d3': 1 })); const a0 = -90 - x / 2, a1 = -90 + x / 2; pizza(g, c, R, a0, a1); wedge(g, c, 30, a0, a1, '#7a2a10', null, { op: .5 }); T(g, c[0], c[1] - (x < 80 ? 62 : 44), x + '°', { sz: 22, halo: '#ffe3a0' }); const n = dir(a0 - 90), m = add(c, mul(dir(a0), R * .55)); T(g, m[0] + n[0] * 24, m[1] + n[1] * 24 + 7, r + ' cm', { sz: 21, halo: WOOD, a: 'end' }); T(g, c[0], 446, k ? '나 가게' : '가 가게', { sz: 25, halo: WOOD }); });
          M.clear(nav).append(...RD.map((_, k) => card((k + 1) + '번째 대결', k === i, () => { i = k; pick = null; who.mood('stand', 'smile'); draw(); }, solved[k] ? 'good' : '')));
          M.clear(out).append(h('div', { class: 'm6-ask' }, '눈으로만 보고 더 넓은 조각을 골라요.'), h('div', { class: 'm6-cards' }, ['가 조각', '나 조각', '똑같아요'].map((t, k) => card(t, pick === k, () => { if (pick != null) return; pick = k; who.mood(k === ans ? 'cheer' : 'think', k === ans ? 'happy' : 'wow'); if (k === ans) AR.win(svg, ans === 2 ? 390 : ans ? 580 : 200, 200, { r: 170 }); if (k === ans && !solved[i]) { solved[i] = true; M.cheer('눈썰미가 대단해요!'); } draw(); }, pick != null ? (k === ans ? 'good' : k === pick ? 'bad' : '') : ''))));
          M.clear(low); if (pick == null) return;
          q.forEach(([r, x], k) => out.append(rr((k ? '나' : '가') + ' 조각의 넓이', 'π × ' + r + '<sup>2</sup> × ' + fr(x, 360) + ' = ' + piH(r * r * x, 360) + ' cm<sup>2</sup>', ans === 2 || ans === k ? 'same' : '')));
          const A = q.map(arc), B = A[0] > A[1] ? 0 : 1; q.forEach(([r, x], k) => out.append(rr((k ? '나' : '가') + ' 조각의 호의 길이', '2π × ' + r + ' × ' + fr(x, 360) + ' = ' + piH(2 * r * x, 360) + ' cm')));
          low.append(find((ans === 2 ? '두 조각의 넓이가 <b>같아요</b>. ' : '<b>' + (ans ? '나' : '가') + ' 조각</b>이 더 넓어요. ') + '빵 테두리(호)는 ' + (B ? '나' : '가') + ' 조각이 더 길어요. 한 판의 ' + fr('x', 360) + '만큼이라는 생각은 같지만, 넓이에는 <b>반지름을 두 번</b> 곱해요.'));
        }
        lay(box, [h('div', { class: 'svgbox' }, svg), low], [nav, out]); draw();
      }
      function slices(box) {
        let r = 8, x = 90, m = 8, t = 0, stop = () => {}, qn = 0; const svg = M.svg(780, 440); table(svg, 780, 440); const g = s('g'); svg.append(g); const out = h('div', { class: 'm6-read' }), qb = h('div', { class: 'm6-read' });
        const sr = M.slider({ label: '반지름', min: 5, max: 10, value: r, fmt: (v) => v + ' cm', onInput: (v) => { r = v; draw(); } }), sx = M.slider({ label: '중심각', min: 60, max: 240, step: 30, value: x, fmt: (v) => v + '°', onInput: (v) => { x = v; draw(); } }), st = M.slider({ label: '다시 놓기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { stop(); t = v / 100; draw(); } });
        const seg = M.seg([4, 8, 16, 32].map((v) => ({ label: v + '조각', value: v })), m, (v) => { m = v; draw(); });
        const go = () => { stop(); const f = t, to = t > .5 ? 0 : 1; stop = tween(1700, (k) => { t = f + (to - f) * k; st.set(Math.round(t * 100)); draw(); }, () => { if (to === 1) AR.win(svg, 577, 220, { r: 170 }); }); };
        function draw() {
          M.clear(g); const R = r * 15, c = [185, x > 180 ? 200 : 235], b = x / m, w = 2 * R * Math.sin(M.rad(b / 2)), H = R * Math.cos(M.rad(b / 2)), tot = w * (m + 1) / 2, X = 392 + (370 - tot) / 2, Y = 220 - R / 2;
          g.append(s('path', { d: wedgeD(c, R, -90 - x / 2, -90 + x / 2), fill: '#eff8fe', 'fill-opacity': .4, stroke: '#9a7440', 'stroke-width': 2.5, 'stroke-dasharray': '9 8' }));
          if (t < .001) pizza(g, c, R, -90 - x / 2, -90 + x / 2, false);
          for (let j = 0; j < m; j++) { const a = -90 - x / 2 + (j + .5) * b, up = j % 2, to = up ? -90 : 90, ap = lerp(c, [X + w / 2 * (j + 1), up ? Y + H : Y], t); let d = to - a; while (d > 180) d -= 360; while (d < -180) d += 360; const n = a + d * t; g.append(s('path', { d: wedgeD(add(ap, [1, 5]), R, n - b / 2, n + b / 2), fill: '#8a5218', opacity: t > .001 ? .9 : 0 }), s('path', { d: wedgeD(ap, R, n - b / 2, n + b / 2), fill: up ? '#d9743a' : '#b8551f', stroke: '#7a3f10', 'stroke-width': m > 16 ? .6 : 1.2 }), s('path', { d: wedgeD(ap, R * .9, n - b / 2, n + b / 2), fill: up ? '#ffe08e' : '#ffc64f', stroke: '#b9792f', 'stroke-width': .6 })); }
          T(g, c[0], c[1] + (x > 180 ? 66 : 34), r + ' cm, ' + x + '°', { halo: WOOD, sz: 22 });
          if (t > .98) { const y2 = Y + R + 26, xa = X + w / 4, xb = xa + w * m / 2; line(g, [xa, y2], [xb, y2], C1, 4); [xa, xb].forEach((z) => line(g, [z, y2 - 8], [z, y2 + 8], C1, 4)); T(g, (xa + xb) / 2, y2 + 32, '호의 길이의 반쯤', { c: '#a2281f', halo: WOOD, sz: 22 }); const xl = X - 14; line(g, [xl, Y], [xl, Y + H], C2, 4); T(g, xl - 12, Y + H / 2 + 7, 'r', { a: 'end', c: '#1f49b0', halo: WOOD, sz: 25 }); }
          M.clear(out).append(rr('호의 길이 l', '2π × ' + r + ' × ' + fr(x, 360) + ' = ' + piH(2 * r * x, 360) + ' cm'));
          if (t > .98) out.append(rr('직사각형처럼 보면', fr(1, 2) + 'l × r = ' + piH(r * r * x, 360) + ' cm<sup>2</sup>', 'same'), rr('원의 넓이로 구하면', 'π × ' + r + '<sup>2</sup> × ' + fr(x, 360) + ' = ' + piH(r * r * x, 360) + ' cm<sup>2</sup>', 'same'), find(m >= 16 ? '얇게 자를수록 가로가 <b>호의 길이의 반</b>, 세로가 <b>반지름</b>인 직사각형에 가까워져요. 그래서 <span style="white-space:nowrap">S = ' + fr(1, 2) + 'rl</span>이에요.' : '빵 테두리가 위아래로 반씩 나뉘었어요. 조각 수를 32로 늘리면 어떤 도형에 가까워질까요?')); else out.append(info('조각을 위아래로 번갈아 놓으면 어떤 모양이 될까요?'));
        }
        const ask = () => { qn++; const R = 2 * M.rand(3, 8), k = M.rand(3, 9), a = R * k / 2; const o = [...new Set([a, 2 * a, R + k, a + R, a + k])].slice(0, 4).sort((u, v) => u - v); choiceQ(qb, '중심각을 모르는 조각이에요. 반지름 ' + R + ' cm, 호의 길이 ' + k + 'π cm일 때 넓이는?', o.map((v) => v + 'π cm<sup>2</sup>'), o.indexOf(a), fr(1, 2) + ' × ' + R + ' × ' + k + 'π = <b>' + a + 'π</b> (cm<sup>2</sup>)', ask); };
        lay(box, [h('div', { class: 'svgbox' }, svg), ctr(sr.el, sx.el), qb], [ctr(seg, M.btn('다시 놓기 / 되돌리기', go, 'primary')), st.el, out]); draw(); ask(); return () => stop();
      }
      return tabs(el, [['어느 조각이 넓을까?', compare], ['얇게 잘라 다시 놓기', slices]]);
    },
  });

  /* ========== 8. 보스 퀴즈 ========== */
  const figWrap = (f, w = 420, hh = 230) => { const v = s('svg', { viewBox: '0 0 ' + w + ' ' + hh, width: w, style: 'width:' + w + 'px;max-width:100%;height:auto', role: 'img' }); f(v); return v.outerHTML; };
  const paper = (g, pts, c) => { poly(g, pts.map((q) => add(q, [2, 5])), { fill: M.mixColor(c, '#000000', .4) }); poly(g, pts, { fill: M.d3.face(c), stroke: M.mixColor(c, '#000000', .4), 'stroke-width': 2 }); };
  const QZ = [
    { q: '구각형의 대각선의 개수는?', choices: ['18', '27', '36', '54'], a: 1, ex: '한 꼭짓점에서 9 − 3 = 6(개)씩 그을 수 있고, 2번씩 세었으므로 9 × 6 ÷ 2 = 27이에요.' },
    { q: '한 꼭짓점에서 그을 수 있는 대각선의 개수가 8인 다각형은?', choices: ['팔각형', '구각형', '십각형', '십일각형'], a: 3, ex: 'n − 3 = 8이므로 n = 11이에요. 자기 자신과 이웃하는 두 꼭짓점을 더해 보면 돼요.' },
    { q: '그림에서 ∠x의 크기는?', choices: ['111°', '116°', '133°', '69°'], a: 0, ex: '외각의 크기는 이웃하지 않는 두 내각의 크기의 합이에요. 64° + 47° = 111°', fig: () => figWrap((g) => { const B = [40, 190], b = 47, c = 69, W = 230, tb1 = Math.tan(M.rad(b)), tc = Math.tan(M.rad(c)), H = W * tb1 * tc / (tb1 + tc), A = [40 + H / tb1, 190 - H], C = [270, 190], D = [390, 190]; line(g, C, D, INK, 4); paper(g, [A, B, C], '#a9dcc6'); angle(g, A, B, C, 28, C1, '64°', { halo: '#c5e8d9', sz: 18, gap: 1, lr: 48 }); angle(g, B, A, C, 34, C2, '47°', { halo: '#c5e8d9', sz: 18, lr: 58 }); angle(g, C, A, D, 32, C5, 'x', { halo: '#fdfdfd', sz: 21, lr: 50 }); }, 420, 215) },
    { q: '내각의 크기의 합이 1260°인 다각형은?', choices: ['칠각형', '팔각형', '구각형', '십각형'], a: 2, ex: '1260 ÷ 180 = 7이므로 삼각형 7개로 나누어져요. n − 2 = 7에서 n = 9예요.' },
    { q: '정십각형의 한 내각의 크기는?', choices: ['36°', '144°', '150°', '162°'], a: 1, ex: '180° × (10 − 2) ÷ 10 = 144°예요. 한 외각 36°를 180°에서 빼도 돼요.' },
    { q: '어떤 사각형의 세 외각의 크기가 85°, 95°, 70°일 때, 나머지 한 외각의 크기는?', choices: ['90°', '100°', '105°', '110°'], a: 3, ex: '외각의 크기의 합은 언제나 360°예요. 360° − (85° + 95° + 70°) = 110°' },
    { q: '한 원에서 중심각의 크기가 3배가 될 때, 3배가 되지 <b>않는</b> 것은?', choices: ['현의 길이', '호의 길이', '부채꼴의 넓이', '3배가 되지 않는 것은 없다'], a: 0, ex: '호의 길이와 부채꼴의 넓이는 중심각의 크기에 정비례해요. 현은 지름길이라 3배보다 짧아요.' },
    { q: '그림의 원 O에서 x의 값은?', choices: ['14', '18', '20', '25'], a: 2, ex: '호의 길이는 중심각의 크기에 정비례해요. 7 : x = 35 : 100이므로 x = 20이에요.', fig: () => figWrap((g) => { const O = [210, 125], r = 92; g.append(s('circle', { cx: O[0], cy: O[1] + 5, r, fill: '#a8854a', 'data-d3': 1 }), s('circle', { cx: O[0], cy: O[1], r, fill: M.d3.face('#ceeafd'), stroke: '#a8854a', 'stroke-width': 2, 'data-d3': 1 })); wedge(g, O, r, -160, -125, C1, '35°', { lr: 60, sz: 17, op: .4, halo: '#c9e4f6' }); wedge(g, O, r, -60, 40, C2, '100°', { lr: 52, sz: 18, op: .35, halo: '#dbe2ee' }); T(g, 92, 48, '7 cm', { sz: 19 }); T(g, 328, 112, 'x cm', { sz: 19 }); T(g, 210, 150, 'O', { sz: 19, halo: '#ceeafd' }); }, 420, 232) },
    { q: '반지름의 길이가 9 cm, 중심각의 크기가 80°인 부채꼴의 호의 길이와 넓이를 차례대로 구하면?', choices: ['2π cm, 18π cm<sup>2</sup>', '4π cm, 18π cm<sup>2</sup>', '4π cm, 36π cm<sup>2</sup>', '8π cm, 36π cm<sup>2</sup>'], a: 1, ex: '호의 길이는 2π × 9 × ' + fr(80, 360) + ' = 4π (cm), 넓이는 π × 9<sup>2</sup> × ' + fr(80, 360) + ' = 18π (cm<sup>2</sup>)예요.' },
    { q: '반지름의 길이가 14 cm, 호의 길이가 5π cm인 부채꼴의 넓이는?', choices: ['140π cm<sup>2</sup>', '70π cm<sup>2</sup>', '19π cm<sup>2</sup>', '35π cm<sup>2</sup>'], a: 3, ex: 'S = ' + fr(1, 2) + 'rl을 써요. ' + fr(1, 2) + ' × 14 × 5π = 35π (cm<sup>2</sup>)' },
  ];
  M.reg('g1u6a8', {
    unit: U, sec: 5, order: 1, page: 206, kind: 'quiz', title: 'Ⅵ단원 보스 퀴즈',
    scene: { icon: '★', tag: '도형 탐험의 마지막 관문', html: '리본을 던지고, 귀퉁이를 찢고, 로봇을 걷게 하고, 피자를 다시 놓으며 찾은 규칙을 모두 꺼낼 시간이에요. 답을 고르기 전에 <b>어떤 규칙을 쓰는지</b> 먼저 말해 보세요.', q: '외우지 않고도 규칙을 다시 만들어 낼 수 있을까?' },
    concept: '<ul><li>n각형의 대각선의 개수: ' + fr('n(n − 3)', 2) + '</li><li>삼각형의 한 외각의 크기 = 이웃하지 않는 두 내각의 크기의 합</li><li>n각형의 내각의 크기의 합: 180° × (n − 2), 외각의 크기의 합: 360°</li><li>한 원에서 호의 길이와 부채꼴의 넓이는 중심각의 크기에 정비례해요.</li><li>l = 2πr × ' + fr('x', 360) + ', S = πr<sup>2</sup> × ' + fr('x', 360) + ' = ' + fr(1, 2) + 'rl</li></ul>',
    notes: { ask: ['이 문제를 풀 때 어떤 활동이 떠올랐나요?', '틀린 보기는 어떤 실수를 하면 나오는 답일까요?'], err: ['내각의 크기의 합과 외각의 크기의 합을 바꿔 씀', '부채꼴의 넓이를 구할 때 반지름을 한 번만 곱함'], min: 15 },
    mount(el) { M.d3.ensure(); el.append(M.quiz(QZ.map((q) => Object.assign({}, q, q.fig ? { fig: q.fig() } : {})))); },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand;
  M.genBank[U] = [
    () => { const n = R(5, 20); return { q: '변이 ' + n + '개인 다각형의 대각선의 개수는?', n: n * (n - 3) / 2 }; },
    () => { const a = R(35, 80), b = R(35, 80); return { q: '삼각형 ABC에서 ∠A = ' + a + '°, ∠B = ' + b + '°일 때, ∠C의 외각의 크기는 몇 도인가?', n: a + b }; },
    () => { const a = R(30, 70), e = a + R(35, 75); return { q: '삼각형 ABC에서 ∠C의 외각의 크기가 ' + e + '°이고 ∠A = ' + a + '°일 때, ∠B의 크기는 몇 도인가?', n: e - a }; },
    () => { const n = R(5, 16); return { q: '변이 ' + n + '개인 다각형의 내각의 크기의 합은 몇 도인가?', n: 180 * (n - 2) }; },
    () => { const n = M.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); return { q: '한 외각의 크기가 ' + 360 / n + '°인 정다각형의 변의 개수는?', n }; },
    () => { const n = M.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]); return { q: '변이 ' + n + '개인 정다각형의 한 내각의 크기는 몇 도인가?', n: 180 - 360 / n }; },
    () => { const u = R(2, 6), a = 10 * R(2, 5), k = R(2, 3); return { q: '한 원에서 중심각의 크기가 ' + a + '°인 부채꼴의 호의 길이가 ' + u + ' cm일 때, 중심각의 크기가 ' + a * k + '°인 부채꼴의 호의 길이는 몇 cm인가?', n: u * k }; },
    () => { const r = 2 * R(2, 9), k = R(2, 9); return { q: '반지름의 길이가 ' + r + ' cm, 호의 길이가 ' + k + 'π cm인 부채꼴의 넓이를 □π cm<sup>2</sup>라 할 때, □ 안에 알맞은 수는?', n: r * k / 2 }; },
  ];
  M.detectCases.push(
    [U, '십각형의 대각선의 개수 구하기', ['한 꼭짓점에서 그을 수 있는 대각선은 10 − 3 = 7(개)이다', '꼭짓점이 10개이므로 10 × 7 = 70이다', '따라서 대각선의 개수는 70이다'], 2, '한 대각선을 양 끝의 꼭짓점에서 2번씩 세었어요. 70을 2로 나누어야 해요.', '10 × 7 ÷ 2 = 35이므로 대각선의 개수는 35'],
    [U, '정팔각형의 한 내각의 크기 구하기', ['한 꼭짓점에서 대각선을 모두 그으면 삼각형 5개로 나누어진다', '내각의 크기의 합은 180° × 5 = 900°이다', '한 내각의 크기는 900° ÷ 8 = 112.5°이다'], 0, '팔각형은 삼각형 8 − 2 = 6(개)로 나누어져요. 5는 한 꼭짓점에서 그은 대각선의 개수예요.', '180° × 6 ÷ 8 = 135°'],
    [U, '삼각형 ABC에서 ∠C의 외각의 크기가 130°, ∠A = 72°일 때, ∠B의 크기 구하기', ['∠C의 외각의 크기는 ∠A + ∠B와 같다', '130° = 72° + ∠B이다', '따라서 ∠B = 130° − 72° = 58°이다'], -1, '외각의 성질을 바르게 쓰고 계산도 맞았어요. 모두 맞아요.', '58°'],
    [U, '반지름의 길이가 6 cm, 중심각의 크기가 60°인 부채꼴의 넓이 구하기', ['중심각의 크기가 60°이므로 원의 넓이의 60/360만큼이다', '원의 넓이는 2π × 6 = 12π (cm<sup>2</sup>)이다', '부채꼴의 넓이는 12π × 60/360 = 2π (cm<sup>2</sup>)이다'], 1, '2π × 6은 원주예요. 원의 넓이는 반지름을 두 번 곱해서 π × 6<sup>2</sup>으로 구해요.', 'π × 6<sup>2</sup> × 60/360 = 6π (cm<sup>2</sup>)']
  );
  M.raidBank.push(
    [U, '칠각형의 한 꼭짓점에서 그을 수 있는 대각선은 몇 개일까?', ['3개', '4개', '5개', '7개'], 1],
    [U, '이십각형의 외각의 크기의 합은?', ['180°', '3240°', '360°', '3600°'], 2],
    [U, '원의 현과 호로 이루어진 도형의 이름은?', ['활꼴', '부채꼴', '할선', '중심각'], 0],
    [U, '한 종류만으로 바닥을 빈틈없이 채울 수 없는 것은?', ['정삼각형', '정사각형', '정육각형', '정오각형'], 3]
  );
  M.gradeTasks.push({ u: U, q: '반지름의 길이가 12 cm이고 중심각의 크기가 150°인 부채꼴의 둘레의 길이와 넓이를 각각 구하시오.', a: ['(호의 길이) = 2π × 12 × 150/360 = 10π (cm)', '따라서 둘레의 길이는 10π cm이다.', '(넓이) = 1/2 × 12 × 10π = 60π (cm²)'],
    c: [['호의 길이를 바르게 구했다', 2, 1, '식과 계산이 모두 맞아요.'], ['둘레의 길이에 두 반지름을 더했다', 2, 0, '부채꼴의 둘레는 호와 두 반지름으로 이루어져요. (10π + 24) cm가 맞아요.'], ['넓이를 바르게 구했다', 2, 1, '호의 길이를 이용하여 넓이를 바르게 구했어요.']] });
})();
