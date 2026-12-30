/* 2학년 휴대폰 참여 활동 8개 (단원마다 하나): 교사 화면(M.reg)과 학생 휴대폰 화면(M.liveApps) */
(function () {
  const { h, s } = M;
  const fr = M.fr, L = M.liveApps, S = (x) => M.safeHTML(x), mn = (v) => M.minus(String(v));
  const INK = '#112135', SUB = '#587186', GOLD = '#d99a2b', BLUE = '#2f6fed', ORANGE = '#dd7420', GREEN = '#12a36d', RED = '#e5484d';
  const nameOf = (c) => (c ? c.name || '학생 ' + c.no : '나간 학생');
  const fmtT = (sec) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  const rec = (o) => { try { M.rec && M.rec.add(o); } catch (e) {} };
  const big = (t, c) => h('div', { class: 'lv-big ' + (c || '') }, t);
  const top = (el, api, ...ctl) => { const t = h('div', { class: 'lh-top' }, M.live.panel(api), h('div', { class: 'lh-ctl' }, ...ctl)); el.append(t); return t; };
  /* 수 뒤의 조사: 읽는 소리에 받침이 있으면 a, 없으면 b */
  const jo = (n, a, b) => (/[013678]$/.test(String(n)) ? a : b);
  const sub = (t) => h('div', { class: 'lh-sub' }, t);
  /* 순환소수: rd('0.1', '23') → 0.1 다음에 23이 되풀이 (첫 숫자와 끝 숫자 위에 점) */
  const rd = (a, b) => a + [...b].map((d, i) => (i === 0 || i === b.length - 1 ? '<span class="rdot">' + d + '</span>' : d)).join('');

  /* 캔버스 그리기 도우미 */
  const ball = (c, x, y, r, col, ring) => {
    c.save(); c.fillStyle = 'rgba(13,30,53,.22)'; c.beginPath(); c.ellipse(x + r * .12, y + r * .95, r * .85, r * .28, 0, 0, 7); c.fill();
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); g.addColorStop(0, M.mixColor(col, '#ffffff', .72)); g.addColorStop(.45, col); g.addColorStop(1, M.mixColor(col, '#000000', .36));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    if (ring) { c.lineWidth = Math.max(2, r * .2); c.strokeStyle = ring; c.stroke(); }
    c.restore();
  };
  const paper = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fefefd'); g.addColorStop(1, '#eaf6fe'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  /* 화살표가 달린 축: 가로축은 (x0, y)에서 x1까지, 세로축은 (x, y0)에서 y1까지 */
  const axes = (c, x0, x1, y, x, y0, y1, fs) => { const a = Math.max(9, fs * .5); c.strokeStyle = c.fillStyle = '#1d3a5c'; c.lineWidth = Math.max(3, fs * .17); c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1 - a, y); c.moveTo(x, y0); c.lineTo(x, y1 + a); c.stroke(); c.beginPath(); c.moveTo(x1, y); c.lineTo(x1 - a * 1.7, y - a * .75); c.lineTo(x1 - a * 1.7, y + a * .75); c.fill(); c.beginPath(); c.moveTo(x, y1); c.lineTo(x - a * .75, y1 + a * 1.7); c.lineTo(x + a * .75, y1 + a * 1.7); c.fill(); };
  /* 가운데가 원점인 좌표평면 */
  const plane = (c, W, H, X, Y, rx, ry, fs) => {
    paper(c, W, H); c.fillStyle = '#fffdf7'; c.fillRect(0, 0, W, H); const gl = (i) => { c.strokeStyle = i % 5 ? '#dbe6ee' : '#b4c9d8'; c.lineWidth = i % 5 ? 1.3 : 2; };
    for (let i = -rx; i <= rx; i++) { gl(i); c.beginPath(); c.moveTo(X(i), 0); c.lineTo(X(i), H); c.stroke(); }
    for (let i = -ry; i <= ry; i++) { gl(i); c.beginPath(); c.moveTo(0, Y(i)); c.lineTo(W, Y(i)); c.stroke(); }
    axes(c, 0, W, Y(0), X(0), H, 0, fs);
    ticks(c, W, H, X, Y, rx, ry, fs);
  };
  /* 눈금 글자: 직선을 그린 뒤 한 번 더 불러 글자가 가려지지 않게 한다 */
  const ticks = (c, W, H, X, Y, rx, ry, fs) => {
    const put = (t, x, y) => { c.lineJoin = 'round'; c.lineWidth = fs * .3; c.strokeStyle = '#fff'; c.strokeText(t, x, y); c.fillText(t, x, y); };
    c.fillStyle = '#16304e'; c.font = '800 ' + fs + 'px Pretendard, sans-serif'; c.textAlign = 'center';
    for (let i = -rx; i <= rx; i++) if (i && (fs > 18 && X(1) - X(0) > fs * 2.1 || i % 2 === 0) && X(i) > fs && X(i) < W - fs) put(mn(i), X(i), Y(0) + fs * 1.2);
    c.textAlign = 'right'; for (let i = -ry; i <= ry; i++) if (i && (fs > 18 || i % 2 === 0) && Y(i) > fs && Y(i) < H - fs * .4) put(mn(i), X(0) - fs * .4, Y(i) + fs * .36);
    put('O', X(0) - fs * .4, Y(0) + fs * 1.2);
    c.font = 'italic 700 ' + fs * 1.15 + 'px Georgia, serif'; put('x', W - 8, Y(0) - fs * .8); c.textAlign = 'left'; put('y', X(0) + fs * .7, fs * 1.1);
  };

  /* ================= Ⅰ. 순환소수 줄서기 ================= */
  const REP = [['0.3', 0.3], [rd('0.', '3'), 1 / 3], ['0.34', 0.34], [rd('0.', '34'), 34 / 99], [rd('0.3', '4'), 31 / 90], ['0.35', 0.35], [fr(1, 4), 0.25], [rd('0.2', '5'), 23 / 90], [rd('0.', '25'), 25 / 99], [rd('0.', '2'), 2 / 9], [fr(1, 5), 0.2], [fr(1, 6), 1 / 6], [rd('0.', '1'), 1 / 9], [rd('0.', '12'), 12 / 99], ['0.12', 0.12], [rd('0.1', '2'), 11 / 90], [fr(2, 5), 0.4], [rd('0.', '4'), 4 / 9], ['0.45', 0.45], [rd('0.', '45'), 45 / 99], [rd('0.4', '5'), 41 / 90], [fr(1, 2), 0.5], [rd('0.', '5'), 5 / 9], ['0.56', 0.56], [fr(3, 5), 0.6], [rd('0.', '6'), 2 / 3], ['0.67', 0.67], ['0.7', 0.7], [rd('0.', '7'), 7 / 9], [fr(4, 5), 0.8], [rd('0.', '8'), 8 / 9], ['0.9', 0.9], ['1', 1], [rd('1.', '01'), 100 / 99], ['1.1', 1.1], [rd('1.', '1'), 10 / 9], [rd('1.', '2'), 11 / 9], [fr(5, 4), 1.25]];
  M.reg('g2u1a20', {
    unit: 'g2u1', sec: 1, order: 90, page: 18, kind: 'live', title: '휴대폰 줄서기: 순환소수를 작은 수부터',
    scene: { icon: '⇆', tag: '말없이 줄서기', html: '반 친구들이 휴대폰에 수 카드를 한 장씩 받았어요. 0.34, ' + rd('0.', '34') + ', ' + rd('0.3', '4') + '처럼 거의 똑같아 보이는 수도 섞여 있어요. 내 수와 바로 옆 친구의 수만 볼 수 있어요.', q: '점이 어디에 찍혔는지만 보고도 누가 더 큰지 바로 알 수 있을까?' },
    concept: '<ul><li>순환소수는 되풀이되는 부분(순환마디)의 첫 숫자와 끝 숫자 위에 점을 찍어 나타내요. 예) 0.3444… = ' + rd('0.3', '4') + ', 0.343434… = ' + rd('0.', '34') + '</li><li>크기를 비교할 때는 순환마디를 풀어 써서 앞자리부터 차례로 견주어요. 0.34 &lt; 0.3434… &lt; 0.3444…</li><li>분수는 소수로 나타내어 비교해요. ' + fr(1, 6) + ' = ' + rd('0.1', '6') + '</li></ul>',
    notes: { ask: ['0.34, ' + rd('0.', '34') + ', ' + rd('0.3', '4') + '를 풀어 쓰면 몇째 자리에서 처음 달라지나요?', '옆 친구와 자리를 바꿀지 어떻게 정했나요?'], err: ['점이 두 개인 수가 점이 한 개인 수보다 크다고 생각하기', '0.12와 0.1222…를 같은 수로 보기'], min: 12 },
    mount(el) {
      const st = { line: [], vals: new Map(), show: false, res: null, t0: 0 };
      const used = new Set();
      const api = M.live.host({
        app: 'line', el,
        welcome: (c) => ({ title: '순환소수 줄서기', nb: nb(c.cid) }),
        onJoin: (c) => { if (st.line.length) { give(c.cid); st.line.splice(M.rand(0, st.line.length), 0, c.cid); st.res = null; pushAll(); } },
        onLeave: (c, gone) => { if (gone) { st.line = st.line.filter((x) => x !== c.cid); st.res = null; pushAll(); } draw(); },
        onMsg: (c, m) => { if (m.t !== 'sw') return; const i = st.line.indexOf(c.cid), j = i + (m.d < 0 ? -1 : 1); if (i < 0 || j < 0 || j >= st.line.length) return; [st.line[i], st.line[j]] = [st.line[j], st.line[i]]; st.res = null; pushAll(); draw(); },
        onRoster: () => draw(),
      });
      function give(cid) { const pool = REP.filter((p) => !used.has(p[0])); const p = M.pick(pool.length ? pool : REP); used.add(p[0]); st.vals.set(cid, p); }
      function nb(cid) { const i = st.line.indexOf(cid); if (i < 0) return null; const v = (k) => (k >= 0 && k < st.line.length ? st.vals.get(st.line[k])[0] : null); return { me: v(i), L: v(i - 1), R: v(i + 1), pos: i, n: st.line.length }; }
      function pushAll() { st.line.forEach((cid) => { const n = nb(cid); if (n) api.send(cid, Object.assign({ t: 'nb' }, n)); }); }
      function deal() { used.clear(); st.vals.clear(); st.res = null; st.show = false; st.t0 = performance.now(); st.line = M.shuffle(api.on.map((c) => c.cid)); st.line.forEach(give); if (!st.line.length) M.cheer('먼저 휴대폰으로 들어와요', 'bad'); pushAll(); draw(); }
      function check() {
        if (!st.line.length) return M.cheer('먼저 수를 나눠 주세요', 'bad');
        const bad = []; for (let i = 0; i + 1 < st.line.length; i++) if (st.vals.get(st.line[i])[1] > st.vals.get(st.line[i + 1])[1] + 1e-12) bad.push(i);
        st.res = bad; st.show = true;
        st.line.forEach((cid, i) => api.send(cid, { t: 'res', ok: !bad.length, text: bad.includes(i) || bad.includes(i - 1) ? '내 옆에 순서가 틀린 곳이 있어요' : '내 주변은 맞아요. 다른 곳이 틀렸어요' }));
        if (!bad.length) { M.cheer('줄 완성!'); rec({ type: '줄서기', title: '2학년 Ⅰ 순환소수 줄서기', summary: st.line.length + '명 · ' + fmtT((performance.now() - st.t0) / 1000) }); }
        draw();
      }
      const lineEl = h('div', { class: 'ln-line' }), info = h('div', { class: 'lh-info' });
      top(el, api,
        h('div', { class: 'lh-row' }, M.btn('수 나눠 주기', deal, 'primary'), M.btn('확인하기', check), M.btn('수 보이기/가리기', () => { st.show = !st.show; draw(); }, 'ghost')),
        h('p', { class: 'lh-p' }, '학생 휴대폰에는 자기 수와 양옆 친구의 수만 보여요. 확인하기를 누르면 모든 수가 공개돼요.'));
      el.append(info, lineEl);
      function draw() {
        const n = st.line.length;
        info.innerHTML = n ? `${n}명이 줄을 서는 중 · 왼쪽이 작은 수, 오른쪽이 큰 수` + (st.res ? (st.res.length ? ` · <b style="color:#c9483a">순서가 틀린 곳 ${st.res.length}군데</b>` : ' · <b style="color:#0b7a50">완성!</b>') : '') : `접속 ${api.on.length}명 · [수 나눠 주기]를 누르면 줄이 생겨요.`;
        M.clear(lineEl);
        st.line.forEach((cid, i) => { const c = api.clients.get(cid), wrong = st.res && (st.res.includes(i) || st.res.includes(i - 1)); lineEl.append(h('div', { class: 'ln-card g2l-ln' + (wrong ? ' bad' : st.res && !st.res.length ? ' good' : '') + (c && !c.on ? ' off' : '') }, h('b', { html: st.show ? st.vals.get(cid)[0] : '?' }), h('small', null, nameOf(c)))); });
      }
      draw();
      return () => api.close();
    },
  });

  /* ================= 짝 찾기 공통 (Ⅱ, Ⅶ) ================= */
  /* 삼각형 카드 그림: tri = { a, b, c(세 변) 또는 a, b, C(두 변과 끼인각) 또는 A, B(두 각), rot, flip } */
  function triSVG(t, W = 300, H = 200) {
    const ok = (v, lo, hi) => { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
    let P; const k = ok(t.sz, .5, 1);
    if (t.k === 'sss') { const a = ok(t.a, 1, 99), b = ok(t.b, 1, 99), c = ok(t.c, 1, 99); const x = (b * b + c * c - a * a) / (2 * c); P = [[0, 0], [c, 0], [x, Math.sqrt(Math.max(.01, b * b - x * x))]]; }
    else if (t.k === 'sas') { const a = ok(t.a, 1, 99), b = ok(t.b, 1, 99), C = M.rad(ok(t.C, 5, 170)); P = [[0, 0], [a, 0], [b * Math.cos(C), b * Math.sin(C)]]; }
    else { const A = M.rad(ok(t.A, 5, 170)), B = M.rad(ok(t.B, 5, 170)), C = Math.PI - A - B; const b = Math.sin(B) / Math.sin(C); P = [[0, 0], [1, 0], [b * Math.cos(A), b * Math.sin(A)]]; }
    const th = M.rad(ok(t.rot, -180, 180)); P = P.map(([x, y]) => [(t.flip ? -x : x), y]).map(([x, y]) => [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th)]);
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), hh = Math.max(...ys) - Math.min(...ys);
    const q = Math.min((W - 96) / w, (H - 84) / hh) * k; const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    P = P.map(([x, y]) => [W / 2 + (x - mx) * q, H / 2 - (y - my) * q]);
    const G = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
    const svg = M.s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'g2l-tri' }); M.d3.ensure();
    const d = 'M' + P.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L') + 'Z';
    svg.append(s('path', { d, transform: 'translate(3,7)', fill: '#5b3d1c', opacity: .28, filter: 'url(#jm-blur)' }), s('path', { d, transform: 'translate(0,4)', fill: '#a8672c' }), s('path', { d, fill: M.d3.face('#f0bf74'), stroke: '#8a5626', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    const lab = (x, y, tx) => svg.append(s('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: INK, stroke: '#fcfdfe', 'stroke-width': 4, 'paint-order': 'stroke', text: tx }));
    const side = (i, j, tx) => { const mxx = (P[i][0] + P[j][0]) / 2, myy = (P[i][1] + P[j][1]) / 2; let nx = -(P[j][1] - P[i][1]), ny = P[j][0] - P[i][0]; const n = Math.hypot(nx, ny) || 1; nx /= n; ny /= n; if ((mxx + nx - G[0]) ** 2 + (myy + ny - G[1]) ** 2 < (mxx - G[0]) ** 2 + (myy - G[1]) ** 2) { nx = -nx; ny = -ny; } lab(mxx + nx * 22, myy + ny * 18, tx); };
    const ang = (i, tx) => { const [u, v] = [0, 1, 2].filter((m) => m !== i).map((m) => { const dx = P[m][0] - P[i][0], dy = P[m][1] - P[i][1], n = Math.hypot(dx, dy); return [dx / n, dy / n]; }); const r = 19; const cr = u[0] * v[1] - u[1] * v[0]; svg.append(s('path', { d: `M${P[i][0] + u[0] * r},${P[i][1] + u[1] * r}A${r},${r} 0 0 ${cr > 0 ? 1 : 0} ${P[i][0] + v[0] * r},${P[i][1] + v[1] * r}`, fill: 'none', stroke: '#c2410c', 'stroke-width': 3 })); const ox = P[i][0] - G[0], oy = P[i][1] - G[1], n = Math.hypot(ox, oy) || 1; lab(P[i][0] + ox / n * 25, P[i][1] + oy / n * 20, tx); };
    const u = (v) => String(v).slice(0, 4);
    if (t.k === 'sss') { side(1, 2, u(t.a)); side(0, 2, u(t.b)); side(0, 1, u(t.c)); }
    else if (t.k === 'sas') { side(0, 1, u(t.a)); side(0, 2, u(t.b)); ang(0, u(t.C) + '°'); }
    else { ang(0, u(t.A) + '°'); ang(1, u(t.B) + '°'); }
    return svg;
  }
  const cardFace = (cd) => (cd.tri ? h('div', { class: 'g2l-tribox' }, triSVG(cd.tri)) : h('b', { html: S(cd.html) }));
  L.pair2 = {
    title: '짝 찾기',
    client(el, api, w) {
      let card = w.card || null, done = w.done || null; const guide = w.guide || '같은 짝을 찾아요.';
      const box = h('div'); el.append(box);
      function draw() {
        M.clear(box);
        if (!card) { box.append(big('선생님이 카드를 나눠 줄 때까지 기다려요', 'wait')); return; }
        box.append(h('div', { class: 'lv-cardx' }, h('small', null, card.lab || '내 카드'), card.tri ? cardFace(card) : h('div', { class: 'lv-expr', html: S(card.html) }), h('div', { class: 'lv-mycode' }, '내 카드 번호 ', h('b', null, card.code))));
        if (done) { box.append(big('짝 완성!', 'good'), h('div', { class: 'lv-cardx g2l-mate' }, h('small', null, '내 짝' + (done.name ? ': ' + done.name : '')), done.tri ? cardFace(done) : h('div', { class: 'lv-expr', html: S(done.html) })), done.why ? h('div', { class: 'lv-note', html: S(done.why) }) : null); return; }
        const inp = h('input', { class: 'lv-num', inputmode: 'numeric', maxlength: 3, placeholder: '짝의 카드 번호 3자리', 'aria-label': '짝의 카드 번호' });
        const res = h('div', { class: 'lv-note' }, guide + ' 친구의 카드 번호를 넣어 확인해요.');
        box.append(inp, h('button', { class: 'lv-go', onclick: () => { const v = inp.value.replace(/\D/g, ''); if (v.length !== 3) { res.textContent = '번호 세 자리를 넣어요.'; return; } api.send({ t: 'try', code: v }); res.textContent = '확인하는 중…'; } }, '짝 확인'), res);
        box._res = res;
      }
      draw();
      return { msg(m) { if (m.t === 'card') { card = m.card; done = null; draw(); api.vib(40); } else if (m.t === 'res') { if (m.ok) { done = m; draw(); api.vib([40, 40, 40]); } else if (box._res) { box._res.textContent = m.msg || '짝이 아니에요. 다시 찾아봐요.'; api.vib(150); } } } };
    },
  };
  /* make(k) → [[카드, 카드, 까닭], ...] : k쌍 */
  function pairMount(el, o) {
    const st = { cards: new Map(), pairs: [], done: new Set(), teacher: null, t0: 0, show: false };
    const pub = (cd) => (cd ? { html: cd.html || '', tri: cd.tri || null, lab: cd.lab || '', code: cd.code } : null);
    const res = (cd, name) => ({ t: 'res', ok: true, html: cd.html || '', tri: cd.tri || null, name: name || '', why: st.pairs[cd.pid].why || '' });
    const mate = (cid) => { const me = st.cards.get(cid); for (const [o2, cd] of st.cards) if (o2 !== cid && cd.pid === me.pid) return [cd, nameOf(api.clients.get(o2))]; return st.teacher && st.teacher.pid === me.pid ? [st.teacher, '선생님 카드'] : null; };
    const api = M.live.host({
      app: 'pair2', el,
      welcome: (c) => { const d = st.done.has(c.cid) && mate(c.cid); return { title: o.title, guide: o.guide, card: pub(st.cards.get(c.cid)), done: d ? res(d[0], d[1]) : null }; },
      onMsg: (c, m) => {
        if (m.t !== 'try') return; const mine = st.cards.get(c.cid); if (!mine || st.done.has(c.cid)) return;
        const code = String(m.code), no = (msg) => api.send(c.cid, { t: 'res', ok: false, msg });
        if (code === mine.code) return no('내 카드 번호예요. 짝의 번호를 넣어요.');
        let other = null, ocid = null; for (const [cid, cd] of st.cards) if (cd.code === code) { other = cd; ocid = cid; }
        if (!other && st.teacher && st.teacher.code === code) other = st.teacher;
        if (!other) return no('그 번호의 카드가 없어요.');
        if (other.pid !== mine.pid) return no(o.miss || '짝이 아니에요. 다시 비교해 봐요.');
        st.done.add(c.cid); api.send(c.cid, res(other, ocid ? nameOf(api.clients.get(ocid)) : '선생님 카드'));
        if (ocid) { st.done.add(ocid); api.send(ocid, res(mine, nameOf(c))); }
        const p = st.pairs[mine.pid]; if (!p.t) p.t = Math.max(1, (performance.now() - st.t0) / 1000);
        draw();
        if (st.done.size >= st.cards.size) { M.cheer('모두 짝을 찾았어요!'); rec({ type: '짝 찾기', title: o.recT, summary: st.cards.size + '명 · ' + fmtT((performance.now() - st.t0) / 1000) }); }
      },
      onRoster: () => draw(),
    });
    function deal() {
      const ids = M.shuffle(api.on.map((c) => c.cid)); if (!ids.length) return M.cheer('먼저 휴대폰으로 들어와요', 'bad');
      const ps = o.make(Math.ceil(ids.length / 2)), codes = new Set(); const code = () => { let c; do c = String(M.rand(100, 999)); while (codes.has(c)); codes.add(c); return c; };
      st.pairs = ps.map((p) => ({ a: p[0], b: p[1], why: p[2] || '', t: 0 })); const cards = []; ps.forEach((p, pid) => cards.push(Object.assign({ pid, code: code() }, p[0]), Object.assign({ pid, code: code() }, p[1])));
      st.cards.clear(); st.done.clear(); st.teacher = null; st.show = false; ids.forEach((cid, i) => st.cards.set(cid, cards[i])); if (cards.length > ids.length) st.teacher = cards[cards.length - 1];
      st.t0 = performance.now(); ids.forEach((cid) => api.send(cid, { t: 'card', card: pub(st.cards.get(cid)) })); draw();
    }
    const info = h('div', { class: 'lh-info' }), tcard = h('div'), grid = h('div', { class: 'pr-grid' + (o.tri ? ' g2l-trig' : '') });
    top(el, api, h('div', { class: 'lh-row' }, M.btn('카드 나눠 주기', deal, 'primary'), M.btn('모든 짝 보기/가리기', () => { st.show = !st.show; draw(); }, 'ghost')), h('p', { class: 'lh-p' }, '인원이 홀수이면 남는 카드 한 장은 선생님 카드로 이 화면에 떠요. 그 카드의 짝을 가진 학생은 화면의 번호를 넣으면 돼요.'));
    el.append(info, tcard, grid);
    const tm = setInterval(() => { if (st.cards.size && st.done.size < st.cards.size) drawInfo(); }, 1000);
    function drawInfo() { info.innerHTML = st.cards.size ? `짝을 찾은 학생 <b>${st.done.size}</b> / ${st.cards.size}명 · 걸린 시간 <b>${fmtT((performance.now() - st.t0) / 1000)}</b>` : `접속 ${api.on.length}명 · [카드 나눠 주기]를 누르면 시작해요.`; }
    function draw() {
      drawInfo(); M.clear(tcard); M.clear(grid);
      if (st.teacher) tcard.append(h('div', { class: 'pr-teacher' }, h('small', null, '선생님 카드'), cardFace(st.teacher), h('span', null, '카드 번호 ' + st.teacher.code)));
      st.pairs.forEach((p) => { const ok = p.t > 0; if (!ok && !st.show) { grid.append(h('div', { class: 'pr-card hide' }, '?')); return; } grid.append(h('div', { class: 'pr-card' + (ok ? ' ok' : '') }, cardFace(p.a), h('span', null, o.sign), cardFace(p.b), p.why ? h('div', { class: 'g2l-why', html: p.why }) : null, ok ? h('small', null, fmtT(p.t)) : null)); });
    }
    draw();
    return () => { clearInterval(tm); api.close(); };
  }

  /* ================= Ⅱ. 같은 식 짝 찾기 ================= */
  const EXPR = [
    ['a² × a³', 'a⁵', '밑이 같으면 지수끼리 더해요.'], ['(a²)³', 'a<sup>6</sup>', '거듭제곱의 거듭제곱은 지수끼리 곱해요.'], ['a<sup>7</sup> ÷ a³', 'a⁴', '밑이 같으면 지수끼리 빼요.'], ['a³ ÷ a⁵', fr(1, 'a²'), '나누는 쪽의 지수가 더 크면 분모에 남아요.'],
    ['(2a)³', '8a³', '계수 2도 함께 세제곱해요.'], ['3a × 4a', '12a²', '계수끼리, 문자끼리 곱해요.'], ['(−2a²)³', '−8a<sup>6</sup>', '음수를 세 번 곱하면 음수예요.'], ['12a³b ÷ 4ab', '3a²', '계수끼리, 문자끼리 나눠요.'],
    ['(a²b)²', 'a⁴b²', '괄호 안의 문자마다 제곱해요.'], ['2a(a + 3)', '2a² + 6a', '분배법칙으로 전개해요.'], ['(6a² − 9a) ÷ 3a', '2a − 3', '각 항을 3a로 나눠요.'], ['(5a + 2b) + (a − 4b)', '6a − 2b', '동류항끼리 모아요.'],
    ['(5a + 2b) − (a − 4b)', '4a + 6b', '빼는 식은 부호를 모두 바꿔서 더해요.'], ['a² × b³ × a', 'a³b³', '같은 문자끼리만 지수를 더해요.'], ['(' + fr('a', 2) + ')²', fr('a²', 4), '분자와 분모를 모두 제곱해요.'], ['3a(2a − b)', '6a² − 3ab', '3a를 두 항에 모두 곱해요.'],
    ['(8a²b − 4ab²) ÷ 2ab', '4a − 2b', '각 항을 2ab로 나눠요.'], ['(a³)² × a³', 'a<sup>9</sup>', '6 + 3 = 9이지요.'], ['(−3a)²', '9a²', '음수를 두 번 곱하면 양수예요.'], ['−3a² × 2ab', '−6a³b', '계수끼리, 문자끼리 곱해요.'],
    ['(ab³)²', 'a²b<sup>6</sup>', 'a와 b³을 각각 제곱해요.'], ['a⁴ × a⁴', 'a<sup>8</sup>', '4 + 4 = 8이지요.'], ['(a² − 3a) + (2a² + a)', '3a² − 2a', '차수가 같은 항끼리 모아요.'], ['(4a² + a) − (a² − 2a)', '3a² + 3a', '−(−2a)는 +2a가 돼요.'],
  ];
  M.reg('g2u2a20', {
    unit: 'g2u2', sec: 4, order: 90, page: 53, kind: 'live', title: '휴대폰 짝 찾기: 겉모습은 달라도 같은 식',
    scene: { icon: '⇄', tag: '교실 짝 찾기', html: '휴대폰마다 식 카드가 한 장씩 와요. 누구는 (a²)³처럼 <b>계산하기 전의 식</b>, 누구는 a⁶처럼 <b>계산한 식</b>을 받아요. 계산했을 때 같은 식이 되는 친구가 내 짝이에요.', q: '내 카드를 머릿속으로 계산하지 않고도 짝이 아닌 카드를 바로 걸러 낼 수 있을까?' },
    concept: '<ul><li>a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup>, (a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup>, (ab)<sup>n</sup> = a<sup>n</sup>b<sup>n</sup></li><li>단항식끼리의 곱셈과 나눗셈은 계수끼리, 같은 문자끼리 계산해요.</li><li>다항식을 뺄 때는 빼는 식의 모든 항의 부호를 바꾸어 더해요.</li><li>단항식과 다항식의 곱셈은 분배법칙으로 전개하고, 다항식을 단항식으로 나눌 때는 각 항을 나눠요.</li></ul>',
    notes: { ask: ['차수나 부호만 보고 짝이 아닌 카드를 거를 수 있었나요?', '(2a)³의 짝을 2a³이라고 하면 어디가 틀린 걸까요?'], err: ['(a²)³을 a⁵으로 계산하기', '(5a + 2b) − (a − 4b)에서 −4b의 부호를 바꾸지 않기'], min: 12 },
    mount(el) {
      return pairMount(el, { title: '같은 식 짝 찾기', recT: '2학년 Ⅱ 같은 식 짝 찾기', guide: '계산하면 내 식과 같아지는 식을 가진 친구를 찾아요.', miss: '계산하면 서로 다른 식이에요. 다시 비교해 봐요.', sign: '=',
        make: (k) => M.shuffle(EXPR).slice(0, k).map((e) => [{ html: e[0], lab: '계산하기 전의 식' }, { html: e[1], lab: '계산한 식' }, e[2]]) });
    },
  });

  /* ================= Ⅶ. 닮은 삼각형 짝 찾기 ================= */
  const SSS = [[2, 3, 4], [3, 4, 5], [4, 5, 6], [3, 5, 6], [4, 4, 5], [3, 5, 7], [5, 6, 7], [2, 4, 5]], SASx = [[2, 3, 50], [3, 4, 70], [2, 5, 80], [3, 5, 100], [4, 5, 110], [1, 2, 40], [2, 3, 120]], AAx = [[40, 60], [30, 80], [50, 65], [35, 55], [25, 110], [45, 75], [20, 100]];
  const KK = [[1, 2], [1, 3], [2, 3], [2, 1], [3, 1], [3, 2]];
  function triPairs(k) {
    const all = [].concat(SSS.map((v) => ['sss', v]), SASx.map((v) => ['sas', v]), AAx.map((v) => ['aa', v]));
    const pose = () => ({ rot: M.pick([0, 0, 15, -20, 160, 180, 200 - 360]), flip: M.rand(0, 1) });
    return M.shuffle(all).slice(0, k).map(([ty, v]) => {
      let [p, q] = M.pick(KK); if (ty === 'sas' && v[0] === 1) { p *= 3; q *= 3; } else if (ty === 'sas') { p *= 2; q *= 2; }
      const z = (n) => (n >= Math.max(p, q) ? 1 : .74);
      if (ty === 'sss') { const o = M.shuffle([0, 1, 2]); const f = (n) => Object.assign({ k: 'sss', a: v[o[0]] * n, b: v[o[1]] * n, c: v[o[2]] * n, sz: z(n) }, pose()); return [{ tri: f(p), lab: '세 변의 길이' }, { tri: f(q), lab: '세 변의 길이' }, `세 쌍의 대응변의 길이의 비가 모두 ${p / M.gcd(p, q)} : ${q / M.gcd(p, q)} (SSS 닮음)`]; }
      if (ty === 'sas') { const f = (n, w) => Object.assign({ k: 'sas', a: v[w] * n, b: v[1 - w] * n, C: v[2], sz: z(n) }, pose()); return [{ tri: f(p, 0), lab: '두 변의 길이와 그 끼인각' }, { tri: f(q, 1), lab: '두 변의 길이와 그 끼인각' }, `두 쌍의 대응변의 길이의 비가 ${p / M.gcd(p, q)} : ${q / M.gcd(p, q)}, 끼인각은 ${v[2]}°로 같아요 (SAS 닮음)`]; }
      const C = 180 - v[0] - v[1]; const t = M.shuffle([v[0], v[1], C]); return [{ tri: Object.assign({ k: 'aa', A: v[0], B: v[1], sz: .76 }, pose()), lab: '두 각의 크기' }, { tri: Object.assign({ k: 'aa', A: C, B: M.pick([v[0], v[1]]), sz: 1 }, pose()), lab: '두 각의 크기' }, `나머지 각까지 구하면 세 각이 ${[...t].sort((x, y) => x - y).map((x) => x + '°').join(', ')}로 같아요 (AA 닮음)`];
    });
  }
  M.g2triPairs = triPairs;
  M.reg('g2u7a20', {
    unit: 'g2u7', sec: 1, order: 90, page: 202, kind: 'live', title: '휴대폰 짝 찾기: 내 삼각형과 닮은 삼각형',
    scene: { icon: '△', tag: '닮은꼴 친구 찾기', html: '휴대폰마다 삼각형 카드가 한 장씩 와요. 크기도 다르고 뒤집히거나 돌아가 있기도 해요. 카드에는 세 변의 길이, 두 변의 길이와 그 끼인각의 크기, 두 각의 크기 중 한 가지만 적혀 있어요.', q: '적혀 있는 것만 보고 내 삼각형과 닮은 삼각형을 가진 친구를 찾을 수 있을까?' },
    concept: '<p>두 삼각형은 다음 중 어느 하나를 만족하면 서로 닮은 도형이에요.</p><ul><li><b>SSS 닮음</b>: 세 쌍의 대응변의 길이의 비가 같다.</li><li><b>SAS 닮음</b>: 두 쌍의 대응변의 길이의 비가 같고, 그 끼인각의 크기가 같다.</li><li><b>AA 닮음</b>: 두 쌍의 대응각의 크기가 각각 같다.</li></ul><p>삼각형의 세 각의 크기의 합은 180°이므로, 두 각만 알면 나머지 한 각도 알 수 있어요.</p>',
    notes: { ask: ['변의 길이가 적힌 카드는 무엇부터 비교했나요?', '두 각이 40°, 60°인 카드와 60°, 80°인 카드는 짝일까요?'], err: ['적힌 숫자가 하나라도 다르면 닮음이 아니라고 생각하기', '끼인각이 아닌 각을 보고 SAS 닮음이라고 하기'], min: 15 },
    mount(el) { return pairMount(el, { title: '닮은 삼각형 짝 찾기', recT: '2학년 Ⅶ 닮은 삼각형 짝 찾기', guide: '내 삼각형과 닮은 삼각형을 가진 친구를 찾아요.', miss: '닮은 삼각형이 아니에요. 비나 각을 다시 살펴봐요.', sign: '∽', tri: true, make: triPairs }); },
  });

  /* ================= Ⅲ. 사람 수직선 ================= */
  const IQ = ['<', '>', '≤', '≥'], cmp = (a, op, b) => (op === '<' ? a < b : op === '>' ? a > b : op === '≤' ? a <= b : a >= b), FL = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  const lin = (a, b) => M.poly([[a, 'x'], [b, '']]);
  function makeIneq(lv) {
    for (;;) {
      const c = M.rand(-4, 4), op = M.pick(IQ);
      let a = lv === 1 ? M.rand(1, 3) : M.pick([-4, -3, -2, -1, 2, 3, 4]), b = M.rand(-6, 6), e = 0, f;
      if (lv === 1 && a === 1 && b === 0) continue;
      if (lv === 3) { e = M.pick([-3, -2, -1, 1, 2, 3]); if (a === e) continue; f = (a - e) * c + b; if (Math.abs(f) > 20 || !b) continue; }
      else { f = a * c + b; if (Math.abs(f) > 20) continue; }
      const flip = a - e < 0, sol = 'x ' + (flip ? FL[op] : op) + ' ' + mn(c);
      return { a, b, e, f, op, c, dir: flip ? FL[op] : op, html: lin(a, b) + ' ' + op.replace('<', '&lt;').replace('>', '&gt;') + ' ' + (e ? lin(e, f) : mn(f)), sol: sol.replace('<', '&lt;').replace('>', '&gt;'), test: (x) => cmp(a * x + b, op, e * x + f), flip };
    }
  }
  M.g2ineq = makeIneq;
  L.ineq = {
    title: '사람 수직선',
    client(el, api, w) {
      let n = w.n, q = w.q || null, mine = w.mine, rev = w.rev || null;
      const box = h('div'); el.append(box);
      function draw() {
        M.clear(box);
        if (n == null) { box.append(big('선생님이 수를 나눠 줄 때까지 기다려요', 'wait')); return; }
        box.append(h('div', { class: 'g2l-me' }, h('small', null, '나는 이 수예요'), h('b', null, mn(n))));
        if (!q) { box.append(h('div', { class: 'lv-note' }, '선생님 화면에 부등식이 나오면 내 수를 x에 넣어 봐요.')); return; }
        box.append(h('div', { class: 'lv-eqbox', html: '부등식<br><b>' + S(q.html) + '</b>' }));
        const bt = (v, t) => h('button', { class: 'lv-c g2l-yn' + (mine === v ? ' mine' : ''), disabled: !!rev || null, onclick: () => { mine = v; api.send({ t: 'a', id: q.id, v }); draw(); } }, h('span', null, t));
        box.append(h('div', { class: 'lv-two' }, bt(1, '나는 해예요'), bt(0, '해가 아니에요')));
        if (rev) { const ok = mine === rev.a; box.append(big(mine == null ? '이번에는 답하지 않았어요' : ok ? '맞았어요!' : '다시 넣어 봐요', mine == null ? 'wait' : ok ? 'good' : 'bad'), h('div', { class: 'lv-note', html: S(rev.why) })); }
        else box.append(h('div', { class: 'lv-note' }, mine == null ? '내 수를 x에 넣었을 때 부등식이 참인지 생각해요.' : '보냈어요. 정답을 공개하기 전까지 바꿀 수 있어요.'));
      }
      draw();
      return { msg(m) { if (m.t === 'n') { n = m.n; mine = null; rev = null; draw(); api.vib(40); } else if (m.t === 'q') { q = m.q; if (m.n != null) n = m.n; mine = null; rev = null; draw(); api.vib(40); } else if (m.t === 'rev') { rev = m; draw(); api.vib(m.a === mine ? [40, 40, 40] : 120); } } };
    },
  };
  M.reg('g2u3a20', {
    unit: 'g2u3', sec: 2, order: 90, page: 73, kind: 'live', title: '사람 수직선: 나는 이 부등식의 해일까?',
    scene: { icon: '↔', tag: '우리가 만드는 수직선', html: '반 친구들이 저마다 −6부터 6까지의 정수 가운데 하나가 되었어요. 화면에 부등식이 나오면 내 수를 x에 넣어 보고, 참이면 휴대폰에서 <b>나는 해예요</b>를 눌러요. 누른 친구의 공만 수직선 위에서 불이 켜져요.', q: '불이 켜진 공들은 수직선에서 어떤 모양으로 모일까? 경계에 선 친구는 켜질까, 꺼질까?' },
    concept: '<ul><li>부등식을 참이 되게 하는 x의 값을 <b>부등식의 해</b>라고 해요.</li><li>일차부등식의 해는 수직선에서 한 점을 경계로 한쪽 전체가 돼요. ≤, ≥이면 경계의 수도 해이고, &lt;, &gt;이면 경계의 수는 해가 아니에요.</li><li>부등식의 양변에 같은 음수를 곱하거나 양변을 같은 음수로 나누면 부등호의 방향이 바뀌어요.</li></ul>',
    notes: { ask: ['켜진 공과 꺼진 공은 어디에서 나뉘나요?', '경계에 있는 친구의 수를 넣으면 양쪽은 어떤 관계인가요?', 'x의 계수가 음수인 부등식에서는 어느 쪽이 켜졌나요?'], err: ['경계의 수를 등호와 상관없이 해로 보기', '음수로 나눌 때 부등호의 방향을 바꾸지 않아 반대쪽이 켜진다고 예상하기'], min: 12 },
    mount(el) {
      const st = { nums: new Map(), ans: new Map(), q: null, rev: false, lv: 1, sol: false };
      const why = (n) => { const q = st.q, l = q.a * n + q.b, r = q.e * n + q.f, t = q.test(n), O = q.op.replace('<', '&lt;').replace('>', '&gt;'); return `x = ${mn(n)}${jo(n, '을', '를')} 넣으면 ${mn(l)} ${O} ${mn(r)}, ${t ? '참이므로 해예요.' : '거짓이므로 해가 아니에요.'}`; };
      const revOf = (n) => ({ t: 'rev', a: st.q.test(n) ? 1 : 0, why: why(n) });
      const give = (cid) => { const cnt = {}; st.nums.forEach((n) => (cnt[n] = (cnt[n] || 0) + 1)); let best = [], m = 1e9; for (let i = -6; i <= 6; i++) { const k = cnt[i] || 0; if (k < m) { m = k; best = [i]; } else if (k === m) best.push(i); } st.nums.set(cid, M.pick(best)); };
      const api = M.live.host({
        app: 'ineq', el,
        welcome: (c) => ({ title: '사람 수직선', n: st.nums.get(c.cid), q: st.q ? { id: st.q.id, html: st.q.html } : null, mine: st.ans.has(c.cid) ? st.ans.get(c.cid) : null, rev: st.q && st.rev && st.nums.has(c.cid) ? revOf(st.nums.get(c.cid)) : null }),
        onJoin: (c) => give(c.cid),
        onLeave: (c, gone) => { if (gone) { st.nums.delete(c.cid); st.ans.delete(c.cid); } dirty = true; },
        onMsg: (c, m) => { if (m.t === 'a' && st.q && m.id === st.q.id && !st.rev) { st.ans.set(c.cid, m.v ? 1 : 0); info(); dirty = true; } },
        onRoster: () => { info(); dirty = true; },
      });
      const next = () => { st.q = makeIneq(st.lv); st.q.id = 'i' + Date.now().toString(36); st.ans.clear(); st.rev = false; st.sol = false; api.bcast({ t: 'q', q: { id: st.q.id, html: st.q.html } }); info(); dirty = true; };
      const deal = () => { st.nums.clear(); st.ans.clear(); M.shuffle([...api.clients.keys()]).forEach(give); st.nums.forEach((n, cid) => api.send(cid, { t: 'n', n })); st.q = null; st.rev = false; info(); dirty = true; };
      const reveal = () => { if (!st.q) return M.cheer('먼저 부등식을 내 주세요', 'bad'); st.rev = true; st.nums.forEach((n, cid) => api.send(cid, revOf(n))); let ok = 0; st.ans.forEach((v, cid) => { if (v === (st.q.test(st.nums.get(cid)) ? 1 : 0)) ok++; }); if (st.ans.size) rec({ type: '사람 수직선', title: '2학년 Ⅲ 사람 수직선', summary: st.q.html + ' · 정답 ' + ok + ' / ' + st.ans.size + '명' }); info(); dirty = true; };
      const eq = h('div', { class: 'g2l-eq' }), inf = h('div', { class: 'lh-info' }), cv = h('canvas', { class: 'pa-cv', width: 1240, height: 420 }), out = h('div');
      top(el, api, h('div', { class: 'lh-row' }, M.seg([{ label: '쉬움', value: 1 }, { label: '음수 계수', value: 2 }, { label: '양변에 x', value: 3 }], 1, (v) => (st.lv = v)), M.btn('새 부등식', next, 'primary'), M.btn('정답 공개', reveal)),
        h('div', { class: 'lh-row' }, M.btn('해를 수직선에 그리기', () => { if (!st.q) return; st.sol = !st.sol; info(); dirty = true; }), M.btn('수 다시 나눠 주기', deal, 'ghost'), h('span', { class: 'lh-p' }, '들어온 학생에게 수가 자동으로 가요.')));
      el.append(eq, inf, cv, out);
      function info() {
        eq.innerHTML = st.q ? st.q.html + (st.sol ? '<span class="g2l-sol">해: ' + st.q.sol + '</span>' : '') : '[새 부등식]을 눌러 시작해요';
        const yes = [...st.ans.values()].filter((v) => v).length; inf.innerHTML = `접속 ${api.on.length}명` + (st.q ? ` · 답한 학생 <b>${st.ans.size}</b>명 · 해라고 한 학생 <b>${yes}</b>명` : ' · 회색 공은 아직 답하지 않은 학생이에요.');
        M.clear(out);
        if (st.q && st.rev) {
          const bad = new Set(); st.ans.forEach((v, cid) => { const n = st.nums.get(cid); if (n != null && v !== (st.q.test(n) ? 1 : 0)) bad.add(n); });
          out.append(M.info((bad.size ? '빨간 테두리의 수를 함께 넣어 볼까요? ' + [...bad].sort((x, y) => x - y).map((n) => why(n)).join(' ') : st.ans.size ? '모두 맞혔어요. ' : '') + (st.q.flip ? ' 정리하면 x의 계수가 음수가 되므로, 음수로 나눌 때 부등호의 방향이 바뀌어요.' : ''))); }
      }
      let dirty = true, raf = 0, lit = new Map();
      function paint() {
        raf = requestAnimationFrame(paint); let anim = false;
        st.nums.forEach((n, cid) => { const v = st.ans.get(cid), tg = v === 1 ? 1 : 0, cur = lit.get(cid) || 0; if (Math.abs(tg - cur) > .01) { lit.set(cid, cur + (tg - cur) * .16); anim = true; } else lit.set(cid, tg); });
        if (!dirty && !anim) return; dirty = false;
        const c = cv.getContext('2d'), W = 1240, H = 420, X = (x) => W / 2 + x * 88, y0 = 330; paper(c, W, H);
        /* 나무 받침대 */
        const g = c.createLinearGradient(0, y0 - 8, 0, y0 + 34); g.addColorStop(0, '#e7bd80'); g.addColorStop(.35, '#c98d4a'); g.addColorStop(1, '#7c4d20'); c.fillStyle = 'rgba(13,30,53,.18)'; c.beginPath(); c.ellipse(W / 2, y0 + 44, 590, 14, 0, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(26, y0 - 8, W - 52, 42, 14); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(40, y0 - 5, W - 80, 4);
        c.font = '800 28px Pretendard, sans-serif'; c.textAlign = 'center';
        for (let i = -6; i <= 6; i++) { c.strokeStyle = '#4a2d12'; c.lineWidth = 3; c.beginPath(); c.moveTo(X(i), y0 - 8); c.lineTo(X(i), y0 + 6); c.stroke(); c.fillStyle = INK; c.fillText(mn(i), X(i), y0 + 76); }
        if (st.q && st.sol) {
          const q = st.q, right = q.dir === '>' || q.dir === '≥', inc = q.dir === '≤' || q.dir === '≥', x0 = X(q.c), x1 = right ? W - 34 : 34, yy = 34;
          c.strokeStyle = RED; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1 + (right ? -14 : 14), yy); c.stroke(); c.beginPath(); c.moveTo(x1 + (right ? -18 : 18), yy - 13); c.lineTo(x1, yy); c.lineTo(x1 + (right ? -18 : 18), yy + 13); c.stroke();
          c.setLineDash([7, 8]); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0, y0 - 8); c.stroke(); c.setLineDash([]);
          c.beginPath(); c.arc(x0, yy, 13, 0, 7); c.fillStyle = inc ? RED : '#fcfdfe'; c.fill(); c.lineWidth = 5; c.stroke();
        }
        const col = {}; st.nums.forEach((n, cid) => { (col[n] = col[n] || []).push(cid); });
        Object.entries(col).forEach(([n, ids]) => { const r = ids.length > 5 ? 20 : ids.length > 3 ? 26 : 31, gap = r * 2 + 4; ids.forEach((cid, k) => {
          const x = X(+n), y = y0 - 10 - r - k * gap, l = lit.get(cid) || 0, v = st.ans.get(cid), cl = api.clients.get(cid);
          if (l > .02) { const gg = c.createRadialGradient(x, y, r * .5, x, y, r * 1.75); gg.addColorStop(0, `rgba(255,196,60,${.6 * l})`); gg.addColorStop(1, 'rgba(255,196,60,0)'); c.fillStyle = gg; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); }
          const wrong = st.rev && v != null && v !== (st.q.test(+n) ? 1 : 0);
          ball(c, x, y, r, M.mixColor(v === 0 ? '#5f7f9f' : '#a0b1c1', '#f2a51e', l), wrong ? RED : null);
          c.fillStyle = v === 0 ? '#fff' : INK; c.font = '800 ' + (r > 25 ? 15 : 12) + 'px Pretendard, sans-serif'; c.fillText(nameOf(cl).slice(0, 4), x, y + 5);
        }); });
      }
      info(); paint();
      return () => { cancelAnimationFrame(raf); api.close(); };
    },
  });

  /* ================= Ⅳ. 점 찍기: 두 식을 모두 만족하는 자리 ================= */
  const R5 = 5, onL = (l, x, y) => l[0] * x + l[1] * y === l[2], lineHTML = (l) => M.poly([[l[0], 'x'], [l[1], 'y']]) + ' = ' + mn(l[2]);
  const lattice = (l) => { const o = []; for (let x = -R5; x <= R5; x++) for (let y = -R5; y <= R5; y++) if (onL(l, x, y)) o.push([x, y]); return o; };
  function makeSys() {
    for (;;) {
      const x = M.rand(-4, 4), y = M.rand(-4, 4), mk = () => { const a = M.pick([1, 1, 2, 3]), b = M.pick([-3, -2, -1, 1, 1, 2]); return [a, b, a * x + b * y]; }, p = mk(), q = mk();
      if (p[0] * q[1] - p[1] * q[0] === 0 || !x && !y) continue; if (lattice(p).length < 4 || lattice(q).length < 4) continue;
      return { x, y, L: [p, q] };
    }
  }
  M.g2sys = makeSys;
  L.dot = {
    title: '점 찍기',
    client(el, api, w) {
      let q = w.q || null, pt = w.mine || null, res = w.res || null;
      const eq = h('div', { class: 'lv-eqbox' }), cv = h('canvas', { class: 'lv-cv g2l-tap', width: 660, height: 660 }), at = h('div', { class: 'lv-ban' }), note = h('div', { class: 'lv-note' });
      const go = h('button', { class: 'lv-go', onclick: () => { if (!pt || !q) return; api.send({ t: 'p', id: q.id, x: pt[0], y: pt[1] }); note.textContent = '보내는 중…'; } }, '이 자리에 찍기');
      el.append(eq, cv, at, go, note);
      const U = 660 / (2 * R5 + 1.4), X = (x) => 330 + x * U, Y = (y) => 330 - y * U;
      cv.addEventListener('pointerdown', (e) => { if (!q) return; const r = cv.getBoundingClientRect(), x = Math.round(((e.clientX - r.left) / r.width * 660 - 330) / U), y = Math.round((330 - (e.clientY - r.top) / r.height * 660) / U); if (Math.abs(x) > R5 || Math.abs(y) > R5) return; pt = [x, y]; res = null; draw(); });
      function draw() {
        const c = cv.getContext('2d'); plane(c, 660, 660, X, Y, R5, R5, 22);
        if (pt) { c.strokeStyle = '#98bcd5'; c.setLineDash([8, 7]); c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(pt[0]), Y(0)); c.lineTo(X(pt[0]), Y(pt[1])); c.lineTo(X(0), Y(pt[1])); c.stroke(); c.setLineDash([]); ball(c, X(pt[0]), Y(pt[1]), 17, res ? (res.ok ? '#12a36d' : '#e5484d') : '#f2a51e'); }
        eq.innerHTML = q ? q.eqs.map((t) => '<b>' + S(t) + '</b>').join('<br>') : '선생님이 식을 낼 때까지 기다려요';
        at.textContent = pt ? '(' + mn(pt[0]) + ', ' + mn(pt[1]) + ')' : '점을 눌러 자리를 골라요'; at.className = 'lv-ban' + (res && res.ok ? ' good' : '');
        go.disabled = !pt || !q; note.innerHTML = res ? S(res.why) : q ? (q.eqs.length > 1 ? '두 식을 모두 참이 되게 하는 점을 찾아요.' : '이 식을 참이 되게 하는 점을 하나 골라요. 친구와 다른 점이면 더 좋아요.') : '';
      }
      draw();
      return { msg(m) { if (m.t === 'q') { q = m.q; pt = null; res = null; draw(); api.vib(40); } else if (m.t === 'res') { res = m; draw(); api.vib(m.ok ? [40, 40, 40] : 120); } } };
    },
  };
  M.reg('g2u4a20', {
    unit: 'g2u4', sec: 0, order: 90, page: 90, kind: 'live', title: '휴대폰 점 찍기: 두 식을 모두 만족하는 자리',
    scene: { icon: '⊹', tag: '보물 지도 완성하기', html: '보물 지도에 단서 두 개가 있어요. 먼저 첫째 단서에 맞는 자리를 저마다 하나씩 휴대폰으로 찍고, 다음에는 둘째 단서에 맞는 자리를 찍어요. 우리 반이 찍은 점이 이 화면에 모두 모여요.', q: '단서 하나만 만족하는 자리는 여러 곳인데, 두 단서를 모두 만족하는 자리는 몇 곳일까?' },
    concept: '<ul><li>x, y에 대한 일차방정식 하나를 참이 되게 하는 순서쌍 (x, y)는 여러 개예요. 정수인 해만 찍어도 점들이 한 줄로 늘어서요.</li><li>두 일차방정식을 한 쌍으로 묶은 것을 <b>연립일차방정식</b>이라 하고, 두 식을 <b>동시에</b> 참이 되게 하는 순서쌍이 그 해예요.</li><li>해가 맞는지는 두 식에 모두 넣어 확인해요.</li></ul>',
    notes: { ask: ['첫째 식만 만족하는 점들은 어떤 모양으로 모였나요?', '두 식을 모두 만족하는 점은 왜 한 곳에 모일까요?'], err: ['한 식에만 넣어 보고 연립방정식의 해라고 답하기', 'x좌표와 y좌표를 바꾸어 찍기'], min: 12 },
    mount(el) {
      const st = { sys: null, mode: 0, pts: new Map(), rank: [], lines: false, id: '' };
      const eqsOf = () => (st.mode === 2 ? st.sys.L : [st.sys.L[st.mode]]);
      const judge = (x, y) => { const bad = eqsOf().filter((l) => !onL(l, x, y)); return { ok: !bad.length, why: bad.length ? `(${mn(x)}, ${mn(y)})${jo(y, '을', '를')} 넣으면 ${bad.map((l) => { const v = l[0] * x + l[1] * y; return M.poly([[l[0], 'x'], [l[1], 'y']]) + ' = ' + mn(v) + jo(v, '이', '가') + ' 되어 ' + mn(l[2]) + jo(l[2], '과', '와') + ' 달라요.'; }).join(' ')}` : st.mode === 2 ? '두 식을 모두 참이 되게 하는 해예요!' : '이 식의 해예요!' }; };
      const qPack = () => (st.sys ? { id: st.id, eqs: eqsOf().map(lineHTML) } : null);
      const api = M.live.host({
        app: 'dot', el,
        welcome: (c) => { const p = st.pts.get(c.cid); return { title: '점 찍기', q: qPack(), mine: p || null, res: p ? judge(p[0], p[1]) : null }; },
        onMsg: (c, m) => {
          if (m.t !== 'p' || !st.sys || m.id !== st.id) return; const x = m.x | 0, y = m.y | 0; if (Math.abs(x) > R5 || Math.abs(y) > R5) return;
          st.pts.set(c.cid, [x, y]); const j = judge(x, y); if (j.ok && st.mode === 2 && !st.rank.includes(c.cid)) st.rank.push(c.cid);
          api.send(c.cid, Object.assign({ t: 'res' }, j)); draw();
        },
        onRoster: () => draw(),
      });
      const push = () => { st.id = 'd' + Date.now().toString(36); st.pts.clear(); st.rank = []; api.bcast({ t: 'q', q: qPack() }); draw(); };
      const setMode = (m) => { if (!st.sys) st.sys = makeSys(); st.mode = m; seg(); push(); };
      const segBox = h('div'); const seg = () => { M.clear(segBox).append(M.seg([{ label: '첫째 식만', value: 0 }, { label: '둘째 식만', value: 1 }, { label: '두 식 모두', value: 2 }], st.mode, setMode)); };
      const eq = h('div', { class: 'g2l-eq' }), cv = h('canvas', { class: 'pa-cv', width: 1100, height: 760 }), side = h('div', { class: 'pa-side' });
      top(el, api, h('div', { class: 'lh-row' }, M.btn('새 단서 두 개', () => { st.sys = makeSys(); st.mode = 0; st.lines = false; st.trail = [[], []]; seg(); push(); }, 'primary'), segBox), h('div', { class: 'lh-row' }, M.btn('직선 보이기/가리기', () => { st.lines = !st.lines; draw(); }), h('span', { class: 'lh-p' }, '첫째 식, 둘째 식, 두 식 모두의 순서로 진행해 보세요. 앞에서 찍은 점은 옅게 남아요.')));
      el.append(h('div', { class: 'pa-wrap' }, h('div', null, eq, cv), side)); st.trail = [[], []];
      function draw() {
        const c = cv.getContext('2d'), W = 1100, H = 760, U = 68, X = (x) => W / 2 + x * U, Y = (y) => H / 2 - y * U; plane(c, W, H, X, Y, 8, 5, 24);
        eq.innerHTML = st.sys ? st.sys.L.map((l, i) => `<span class="g2l-l${i}${st.mode === 2 || st.mode === i ? '' : ' dim'}">${lineHTML(l)}</span>`).join('') : '[새 단서 두 개]를 눌러 시작해요';
        if (st.sys) {
          if (st.lines) st.sys.L.forEach((l, i) => { const f = (x) => (l[2] - l[0] * x) / l[1]; c.lineCap = 'round'; [['#fff', 14], [i ? ORANGE : BLUE, 7.5]].forEach(([q, w]) => { c.strokeStyle = q; c.lineWidth = w; c.setLineDash(i ? [22, 16] : []); c.beginPath(); c.moveTo(X(-9), Y(f(-9))); c.lineTo(X(9), Y(f(9))); c.stroke(); }); c.setLineDash([]); }); if (st.lines) ticks(c, W, H, X, Y, 8, 5, 24);
          if (st.mode < 2) st.pts.forEach((p) => { if (onL(st.sys.L[st.mode], p[0], p[1]) && !st.trail[st.mode].some((t) => t[0] === p[0] && t[1] === p[1])) st.trail[st.mode].push(p); });
          c.globalAlpha = .34; st.trail.forEach((t, i) => t.forEach((p) => ball(c, X(p[0]), Y(p[1]), 13, i ? ORANGE : BLUE))); c.globalAlpha = 1;
          const cnt = {}; st.pts.forEach((p) => { const k = p.join(); cnt[k] = (cnt[k] || 0) + 1; });
          Object.entries(cnt).forEach(([k, n]) => { const [x, y] = k.split(',').map(Number), a = onL(st.sys.L[0], x, y), b = onL(st.sys.L[1], x, y); const col = st.mode === 2 ? (a && b ? '#f2a51e' : a ? BLUE : b ? ORANGE : '#8e9faf') : (st.mode === 0 ? a : b) ? (st.mode ? ORANGE : BLUE) : '#8e9faf'; const r = Math.min(30, 17 + n * 1.5); ball(c, X(x), Y(y), r, col); if (n > 1) { c.fillStyle = '#fff'; c.font = '800 19px Pretendard, sans-serif'; c.textAlign = 'center'; c.fillText(n, X(x), Y(y) + 7); } });
        }
        const ok = [...st.pts.values()].filter((p) => st.sys && judge(p[0], p[1]).ok).length;
        M.clear(side).append(sub(`찍은 학생 ${st.pts.size} / ${api.on.length}명`), h('div', { class: 'bg-r' }, h('b', null, ok + '명'), h('span', null, '식을 참이 되게 했어요')));
        if (st.mode === 2) { side.append(sub('먼저 찾은 순서')); st.rank.slice(0, 10).forEach((cid, i) => side.append(h('div', { class: 'bg-r' }, h('b', null, i + 1 + '등'), h('span', null, nameOf(api.clients.get(cid)))))); }
        else side.append(h('p', { class: 'lh-p' }, '회색 점은 이 식을 참이 되게 하지 못한 점이에요. 숫자는 같은 자리를 찍은 학생 수예요.'));
      }
      seg(); draw();
      return () => api.close();
    },
  });

  /* ================= Ⅴ. 직선 맞추기 대결 ================= */
  const COL = ['#2f6fed', '#e5484d', '#12a36d', '#7a4ff0', '#d9741f', '#0ea5b7', '#c2410c', '#be185d', '#4d7c0f', '#6d28d9'];
  const linEq = (a, b) => 'y = ' + (a === 0 ? '' : M.poly([[a, 'x']])) + (a === 0 ? mn(b) : b === 0 ? '' : b > 0 ? ' + ' + b : ' − ' + -b);
  L.gline = {
    title: '직선 맞추기',
    client(el, api, w) {
      const st = Object.assign({ a: 1, b: 0 }, w.mine || {});
      const ban = h('div', { class: 'lv-ban' }), eq = h('div', { class: 'lv-eq' }), cv = h('canvas', { class: 'lv-cv', width: 600, height: 600 });
      const mk = (k, lab, min, max, stp) => { const out = h('b'), inp = h('input', { type: 'range', min, max, step: stp, value: st[k], 'aria-label': lab }); const set = (snd) => { st[k] = +inp.value; out.textContent = M.num(st[k], 1); draw(); if (snd) push(); }; inp.addEventListener('input', () => set(true)); const b = (d) => h('button', { onclick: () => { inp.value = +inp.value + d * stp; set(true); } }, d < 0 ? '−' : '+'); out.textContent = M.num(st[k], 1); return { el: h('div', { class: 'lv-sl' }, h('span', null, lab), b(-1), inp, b(1), out), inp, put: (v) => { inp.value = v; set(false); } }; };
      let pushT = 0, lastS = 0; const push = () => { clearTimeout(pushT); pushT = setTimeout(() => { lastS = Date.now(); api.send({ t: 'v', a: st.a, b: st.b }); }, Math.max(0, 180 - (Date.now() - lastS))); };
      function draw() {
        eq.textContent = linEq(st.a, st.b); const c = cv.getContext('2d'), W = 600, U = W / 14, X = (x) => W / 2 + x * U, Y = (y) => W / 2 - y * U; plane(c, W, W, X, Y, 7, 7, 17);
        c.lineCap = 'round'; c.strokeStyle = 'rgba(13,30,53,.2)'; c.lineWidth = 7; c.beginPath(); c.moveTo(X(-8), Y(-8 * st.a + st.b) + 5); c.lineTo(X(8), Y(8 * st.a + st.b) + 5); c.stroke(); c.strokeStyle = BLUE; c.beginPath(); c.moveTo(X(-8), Y(-8 * st.a + st.b)); c.lineTo(X(8), Y(8 * st.a + st.b)); c.stroke();
        c.strokeStyle = '#c2410c'; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(X(0), Y(st.b)); c.lineTo(X(1), Y(st.b)); c.lineTo(X(1), Y(st.b + st.a)); c.stroke(); c.setLineDash([]); ticks(c, W, W, X, Y, 7, 7, 17); ball(c, X(0), Y(st.b), 12, '#e5484d');
      }
      const sa = mk('a', 'a', -3, 3, .5), sb = mk('b', 'b', -5, 5, 1); el.append(ban, eq, cv, sa.el, sb.el, h('div', { class: 'lv-note' }, '선생님 화면의 목표 직선과 똑같이 맞춰요. 빨간 점은 y절편, 점선 계단은 기울기예요.')); draw(); setTimeout(push, 300);
      return { msg(m) { if (m.t === 'ok') { ban.textContent = m.rank + '등으로 맞혔어요!'; ban.className = 'lv-ban good'; api.vib([40, 40, 40]); } else if (m.t === 'round') { ban.textContent = m.n + '번째 목표가 나왔어요!'; ban.className = 'lv-ban'; sa.put(1); sb.put(0); push(); api.vib(40); } } };
    },
  };
  M.reg('g2u5a20', {
    unit: 'g2u5', sec: 4, order: 90, page: 128, kind: 'live', title: '휴대폰 직선 맞추기 대결',
    scene: { icon: '╱', tag: '레이저 쇼 리허설', html: '레이저 쇼 감독님이 화면에 빛줄기 하나를 보여 줬어요. 우리는 휴대폰으로 y = ax + b의 a와 b를 조절해서 똑같은 빛줄기를 만들어요. 1등부터 순위가 올라가요.', q: '목표 직선에서 무엇을 먼저 읽어야 가장 빨리 맞출 수 있을까?' },
    concept: '<ul><li>일차함수 y = ax + b의 그래프에서 a는 <b>기울기</b>, b는 <b>y절편</b>이에요.</li><li>기울기는 (y의 값의 증가량) ÷ (x의 값의 증가량)이에요. y축과 만나는 점에서 오른쪽으로 1칸 갈 때 위아래로 몇 칸 움직이는지 보면 돼요.</li><li>a &gt; 0이면 오른쪽 위로, a &lt; 0이면 오른쪽 아래로 향하는 직선이에요.</li></ul>',
    notes: { ask: ['a와 b 가운데 무엇을 먼저 맞췄나요? 왜 그랬나요?', '오른쪽으로 2칸 갈 때 위로 1칸 가면 a는 얼마인가요?'], err: ['x축과 만나는 점을 y절편으로 읽기', '오른쪽 아래로 향하는데 기울기를 양수로 두기'], min: 12 },
    mount(el) {
      const st = { tgt: null, vals: new Map(), ok: [], n: 0, mode: 'graph', reveal: false };
      const api = M.live.host({
        app: 'gline', el, welcome: (c) => ({ title: '직선 맞추기', mine: st.vals.get(c.cid) || null }),
        onMsg: (c, m) => { if (m.t !== 'v') return; const v = { a: +m.a, b: +m.b }; if (!isFinite(v.a) || !isFinite(v.b)) return; st.vals.set(c.cid, v); if (st.tgt && !st.ok.includes(c.cid) && v.a === st.tgt.a && v.b === st.tgt.b) { st.ok.push(c.cid); api.send(c.cid, { t: 'ok', rank: st.ok.length }); if (st.ok.length === 1) M.cheer(nameOf(c).replace(/[<>&]/g, '') + ' 1등!'); side(); } dirty = true; },
        onRoster: () => { side(); dirty = true; },
      });
      const cv = h('canvas', { class: 'pa-cv', width: 1100, height: 760 }), sd = h('div', { class: 'pa-side' }), eq = h('div', { class: 'pa-eq' });
      const next = () => { const A = [-3, -2, -1.5, -1, -.5, .5, 1, 1.5, 2, 3]; let t; do t = { a: M.pick(A), b: M.rand(-5, 5) }; while ((st.tgt && t.a === st.tgt.a && t.b === st.tgt.b) || (t.a === 1 && t.b === 0)); if (st.n && st.ok.length) rec({ type: '직선 맞추기', title: '2학년 Ⅴ 직선 맞추기', summary: st.n + '번째 목표 · 맞힌 학생 ' + st.ok.length + ' / ' + api.on.length + '명' }); st.tgt = t; st.ok = []; st.n++; st.reveal = st.mode === 'graph'; api.bcast({ t: 'round', n: st.n }); side(); dirty = true; };
      top(el, api, h('div', { class: 'lh-row' }, M.seg([{ label: '그래프 보고 식 맞히기', value: 'graph' }, { label: '식 보고 그래프 맞히기', value: 'eq' }], 'graph', (v) => { st.mode = v; st.reveal = v === 'graph'; side(); dirty = true; }), M.btn('새 목표', next, 'primary')), h('div', { class: 'lh-row' }, M.btn('목표 직선 보이기/가리기', () => { st.reveal = !st.reveal; dirty = true; }, 'ghost'), h('span', { class: 'lh-p' }, '학생 휴대폰에는 자기 직선만 보여요. 이 화면에는 모든 학생의 직선이 옅게 겹쳐 보여요.')));
      el.append(h('div', { class: 'pa-wrap' }, h('div', null, eq, cv), sd));
      let dirty = true, raf = 0;
      function side() { eq.innerHTML = !st.tgt ? '[새 목표]를 누르면 시작해요' : st.mode === 'eq' || st.ok.length ? '목표: ' + linEq(st.tgt.a, st.tgt.b) + (st.mode === 'graph' ? ' (맞힌 학생이 나왔어요)' : '') : '목표 직선을 보고 식을 맞혀요'; M.clear(sd).append(sub(`맞힌 순서 (${st.ok.length} / ${api.on.length})`)); st.ok.slice(0, 14).forEach((cid, i) => sd.append(h('div', { class: 'bg-r' }, h('b', null, i + 1 + '등'), h('span', null, nameOf(api.clients.get(cid)))))); }
      function paint() {
        raf = requestAnimationFrame(paint); if (!dirty) return; dirty = false;
        const c = cv.getContext('2d'), W = 1100, H = 760, U = 47, X = (x) => W / 2 + x * U, Y = (y) => H / 2 - y * U; plane(c, W, H, X, Y, 11, 8, 24); c.lineCap = 'round';
        const ln = (a, b, col, w, al) => { c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(X(-13), Y(-13 * a + b)); c.lineTo(X(13), Y(13 * a + b)); c.stroke(); c.globalAlpha = 1; };
        let i = 0; api.clients.forEach((cl, cid) => { const v = st.vals.get(cid), k = i++; if (v && cl.on) ln(v.a, v.b, st.ok.includes(cid) ? GREEN : COL[k % COL.length], 4, .42); });
        if (st.tgt && st.reveal) { c.save(); c.shadowColor = 'rgba(217,120,30,.75)'; c.shadowBlur = 22; ln(st.tgt.a, st.tgt.b, '#e08a1e', 11, 1); c.restore(); ln(st.tgt.a, st.tgt.b, '#e8f5fe', 4, 1); }
        ticks(c, W, H, X, Y, 11, 8, 24);
      }
      side(); paint();
      return () => { cancelAnimationFrame(raf); api.close(); };
    },
  });

  /* ================= Ⅵ. 넷이서 만드는 사각형 ================= */
  const VN = ['A', 'B', 'C', 'D'], VC = ['#e5484d', '#2f6fed', '#12a36d', '#d9901f'], GX = 10, GY = 8;
  const vec = (p, q) => [q[0] - p[0], q[1] - p[1]], dot = (u, v) => u[0] * v[0] + u[1] * v[1], crs = (u, v) => u[0] * v[1] - u[1] * v[0];
  function kindOf(v) { const ab = vec(v[0], v[1]), bc = vec(v[1], v[2]), dc = vec(v[3], v[2]); const par = ab[0] === dc[0] && ab[1] === dc[1] && Math.abs(crs(ab, bc)) >= 4; const right = dot(ab, bc) === 0, eq = dot(ab, ab) === dot(bc, bc); return { par, rect: par && right, rho: par && eq, sq: par && right && eq }; }
  M.g2kind = kindOf;
  const MISS = [
    { t: '평행사변형을 만들어요', ok: (k) => k.par, tip: '두 쌍의 대변이 각각 평행하면 돼요.' },
    { t: '직사각형을 만들어요', ok: (k) => k.rect, tip: '네 각의 크기가 모두 같아야 해요.' },
    { t: '마름모를 만들어요', ok: (k) => k.rho, tip: '네 변의 길이가 모두 같아야 해요.' },
    { t: '정사각형을 만들어요', ok: (k) => k.sq, tip: '네 변의 길이도, 네 각의 크기도 모두 같아야 해요.' },
    { t: '평행사변형이지만 직사각형도 마름모도 아닌 사각형을 만들어요', ok: (k) => k.par && !k.rect && !k.rho, tip: '기울어지고, 이웃한 두 변의 길이가 달라요.' },
    { t: '마름모이지만 정사각형은 아닌 사각형을 만들어요', ok: (k) => k.rho && !k.sq, tip: '네 변의 길이는 같지만 네 각이 직각이 아니에요.' },
    { t: '직사각형이지만 정사각형은 아닌 사각형을 만들어요', ok: (k) => k.rect && !k.sq, tip: '직각이지만 이웃한 두 변의 길이가 달라요.' },
    { t: '변이 모눈의 가로줄, 세로줄과 나란하지 않은 정사각형을 만들어요', ok: (k, v) => k.sq && vec(v[0], v[1]).every((x) => x), tip: '한 변이 오른쪽으로 3, 위로 1이면 다음 변은 위로 3, 왼쪽으로 1이에요.' },
  ];
  /* 사각형 그림(캔버스) */
  function quadPaint(cv, v, me, ok) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, U = Math.min((W - 96) / GX, (H - 96) / GY), ox = (W - GX * U) / 2, oy = (H - GY * U) / 2, X = (x) => ox + x * U, Y = (y) => H - oy - y * U; paper(c, W, H);
    c.strokeStyle = '#c8dfef'; c.lineWidth = 1.5; for (let i = 0; i <= GX; i++) { c.beginPath(); c.moveTo(X(i), Y(0)); c.lineTo(X(i), Y(GY)); c.stroke(); } for (let i = 0; i <= GY; i++) { c.beginPath(); c.moveTo(X(0), Y(i)); c.lineTo(X(GX), Y(i)); c.stroke(); }
    const path = (d) => { c.beginPath(); v.forEach((p, i) => (i ? c.lineTo(X(p[0]), Y(p[1]) + d) : c.moveTo(X(p[0]), Y(p[1]) + d))); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(13,30,53,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 8; path(6); c.fillStyle = ok ? '#0b7a50' : '#9c6630'; c.fill(); c.restore();
    const g = c.createLinearGradient(0, Y(GY), 0, Y(0)); g.addColorStop(0, ok ? '#a5ecc8' : '#fbe0ab'); g.addColorStop(1, ok ? '#46bf8a' : '#e2a558'); path(0); c.fillStyle = g; c.fill(); c.strokeStyle = ok ? '#0b6a45' : '#7c4d20'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke();
    c.save(); path(0); c.clip(); c.strokeStyle = 'rgba(18,54,100,.26)'; c.lineWidth = 1.5; for (let i = 0; i <= GX; i++) { c.beginPath(); c.moveTo(X(i), Y(0)); c.lineTo(X(i), Y(GY)); c.stroke(); } for (let i = 0; i <= GY; i++) { c.beginPath(); c.moveTo(X(0), Y(i)); c.lineTo(X(GX), Y(i)); c.stroke(); } c.restore();
    const G = [0, 1].map((k) => v.reduce((a, p) => a + p[k], 0) / 4), r = Math.max(10, U * .27);
    v.forEach((p, i) => { ball(c, X(p[0]), Y(p[1]), me && me.includes(i) ? r * 1.25 : r, VC[i], me && me.includes(i) ? '#112135' : null); let dx = p[0] - G[0], dy = p[1] - G[1]; const n = Math.hypot(dx, dy) || 1; const lx = Math.max(14, Math.min(W - 14, X(p[0]) + dx / n * r * 2.3)), ly = Math.max(20, Math.min(H - 6, Y(p[1]) - dy / n * r * 2.3 + 8)); c.font = '900 ' + Math.round(U * .62) + 'px Pretendard, sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#fcfdfe'; c.strokeText(VN[i], lx, ly); c.fillStyle = VC[i]; c.fillText(VN[i], lx, ly); });
  }
  L.quad = {
    title: '넷이서 만드는 사각형',
    client(el, api, w) {
      let g = w.g || null, ms = w.ms || '', sel = 0; const re = {}; /* 빠르게 누르다 빠진 신호가 있어도 마지막 자리는 꼭 전해지게 */
      const box = h('div'); el.append(box);
      function draw() {
        M.clear(box);
        if (!g) { box.append(big('선생님이 모둠을 만들 때까지 기다려요', 'wait')); return; }
        if (!g.me.includes(sel)) sel = g.me[0];
        const cv = h('canvas', { class: 'lv-cv', width: 640, height: 530 });
        box.append(h('div', { class: 'lv-eqbox', html: g.no + '모둠의 임무<br><b class="g2l-ms">' + S(ms || '기다려요') + '</b>' }), cv);
        if (g.me.length > 1) box.append(h('div', { class: 'g2l-vs' }, g.me.map((i) => h('button', { class: i === sel ? 'on' : '', style: { '--c': VC[i] }, onclick: () => { sel = i; draw(); } }, '점 ' + VN[i]))));
        else box.append(h('div', { class: 'lv-note', html: '나는 <b>점 ' + VN[sel] + '</b>예요. 모둠 친구와 의논해서 움직여요.' }));
        const mv = (dx, dy) => () => { const p = g.v[sel], x = p[0] + dx, y = p[1] + dy; if (g.ok || x < 0 || y < 0 || x > GX || y > GY) return; g.v[sel] = [x, y]; quadPaint(cv, g.v, g.me, false); const i = sel; api.send({ t: 'mv', i, x, y }); clearTimeout(re[i]); re[i] = setTimeout(() => { if (g && !g.ok) api.send({ t: 'mv', i, x, y }); }, 350); };
        const b = (t, dx, dy, a) => h('button', { style: { gridArea: a }, 'aria-label': { u: '위로', d: '아래로', l: '왼쪽으로', r: '오른쪽으로' }[a], onclick: mv(dx, dy) }, t);
        if (g.ok) box.append(big(g.rank + '등으로 완성!', 'good')); else box.append(h('div', { class: 'g2l-pad' }, b('▲', 0, 1, 'u'), b('◀', -1, 0, 'l'), b('▶', 1, 0, 'r'), b('▼', 0, -1, 'd')));
        quadPaint(cv, g.v, g.me, g.ok); box._cv = cv;
      }
      draw();
      return { msg(m) { if (m.t === 'g') { const was = g && g.ok; g = m.g; if (m.ms != null) ms = m.ms; draw(); if (g.ok && !was) api.vib([60, 60, 60]); } else if (m.t === 'v' && g && !g.ok) { g.v[m.i] = m.p; if (box._cv) quadPaint(box._cv, g.v, g.me, false); } } };
    },
  };
  M.reg('g2u6a20', {
    unit: 'g2u6', sec: 6, order: 90, page: 180, kind: 'live', title: '넷이서 만드는 사각형: 꼭짓점을 하나씩 맡아요',
    scene: { icon: '◇', tag: '체육관 고무줄 놀이', html: '네 사람이 고무줄 한 바퀴를 한 귀퉁이씩 잡고 섰어요. 선생님이 "마름모!"라고 외치면 네 사람이 의논해서 자리를 옮겨요. 휴대폰에서는 내가 맡은 <b>꼭짓점 하나</b>만 움직일 수 있어요.', q: '세 사람이 자리를 정하면, 마지막 한 사람이 설 자리는 몇 군데일까?' },
    concept: '<ul><li><b>직사각형</b>: 네 각의 크기가 모두 같은 사각형. 두 대각선은 길이가 같고 서로를 이등분해요.</li><li><b>마름모</b>: 네 변의 길이가 모두 같은 사각형. 두 대각선은 서로를 수직이등분해요.</li><li><b>정사각형</b>: 네 변의 길이가 모두 같고 네 각의 크기도 모두 같은 사각형이에요. 그래서 정사각형은 직사각형이면서 마름모예요.</li><li>직사각형, 마름모, 정사각형은 모두 평행사변형이에요.</li></ul>',
    notes: { ask: ['모눈을 어떻게 세어서 두 변이 평행한지 확인했나요?', '직사각형 임무에 정사각형을 만들면 성공일까요? 왜 그럴까요?'], err: ['정사각형은 마름모가 아니라고 생각하기', '눈대중으로 평행하다고 판단하기(모눈의 칸 수를 세어 확인하게 해 주세요)'], min: 15 },
    mount(el) {
      const st = { gs: [], mi: 0, on: false, rank: 0, t0: 0 };
      const gOf = (cid) => st.gs.find((g) => g.own.includes(cid));
      const packG = (g, cid) => ({ no: g.no, v: g.v, me: [0, 1, 2, 3].filter((i) => g.own[i] === cid), ok: g.ok, rank: g.rank });
      const api = M.live.host({
        app: 'quad', el,
        welcome: (c) => { const g = gOf(c.cid); return { title: '넷이서 만드는 사각형', g: g ? packG(g, c.cid) : null, ms: st.on ? MISS[st.mi].t : '' }; },
        onMsg: (c, m) => {
          if (m.t !== 'mv' || !st.on) return; const g = gOf(c.cid), i = m.i | 0, x = m.x | 0, y = m.y | 0; if (!g || g.ok || g.own[i] !== c.cid || x < 0 || y < 0 || x > GX || y > GY) return;
          g.v[i] = [x, y]; [...new Set(g.own)].forEach((cid) => { if (cid !== c.cid) api.send(cid, { t: 'v', i, p: [x, y] }); });
          clearTimeout(g.tm); g.tm = setTimeout(() => settle(g), 700);
          draw();
        },
        onRoster: () => draw(),
      });
      const syncG = (g) => [...new Set(g.own)].forEach((cid) => api.send(cid, { t: 'g', g: packG(g, cid) }));
      /* 움직임이 멈춘 뒤에 판정하고, 모둠원 화면을 한 번 더 맞춘다 */
      function settle(g) {
        if (g.ok || !st.gs.includes(g)) return;
        if (MISS[st.mi].ok(kindOf(g.v), g.v)) { g.ok = true; g.rank = ++st.rank; g.t = Math.max(1, (performance.now() - st.t0) / 1000); M.cheer(g.no + '모둠 완성!'); if (st.gs.every((q) => q.ok)) rec({ type: '사각형 만들기', title: '2학년 Ⅵ 넷이서 만드는 사각형', summary: '"' + MISS[st.mi].t + '" 모든 모둠 완성 · ' + fmtT(g.t) }); setTimeout(() => { if (g.ok) syncG(g); }, 1500); }
        syncG(g); draw();
      }
      const scatter = () => { for (;;) { const v = [[M.rand(0, 3), M.rand(0, 3)], [M.rand(7, 10), M.rand(0, 3)], [M.rand(6, 10), M.rand(5, 8)], [M.rand(0, 4), M.rand(5, 8)]]; if (!kindOf(v).par) return v; } };
      const group = () => { const ids = M.shuffle(api.on.map((c) => c.cid)); if (!ids.length) return M.cheer('먼저 휴대폰으로 들어와요', 'bad'); const n = Math.max(1, Math.floor(ids.length / 4) + (ids.length % 4 ? 1 : 0)), gs = Array.from({ length: n }, (_, k) => ({ no: k + 1, mem: [] })); ids.forEach((id, i) => gs[i % n].mem.push(id)); st.gs = gs.map((g) => ({ no: g.no, own: [0, 1, 2, 3].map((i) => g.mem[i % g.mem.length]), v: scatter(), ok: false, rank: 0, t: 0 })); start(st.mi); };
      const start = (mi) => { if (!st.gs.length) return M.cheer('먼저 모둠을 만들어요', 'bad'); st.mi = mi; st.on = true; st.rank = 0; st.t0 = performance.now(); sel.value = mi; st.gs.forEach((g) => { clearTimeout(g.tm); g.v = scatter(); g.ok = false; g.rank = 0; [...new Set(g.own)].forEach((cid) => api.send(cid, { t: 'g', g: packG(g, cid), ms: MISS[mi].t })); }); draw(); };
      const sel = h('select', { class: 'lh-sel', onchange: (e) => { if (st.gs.length) start(+e.target.value); else st.mi = +e.target.value; } }, MISS.map((m, i) => h('option', { value: i }, i + 1 + '. ' + m.t)));
      const eq = h('div', { class: 'g2l-eq' }), grid = h('div', { class: 'g2l-qs' }), tip = h('div');
      top(el, api, h('div', { class: 'lh-row' }, M.btn('모둠 만들기', group, 'primary'), M.btn('다음 임무', () => start((st.mi + 1) % MISS.length)), M.btn('도움말', () => { M.clear(tip).append(M.info(MISS[st.mi].tip)); }, 'ghost')), h('div', { class: 'lh-row' }, sel), h('p', { class: 'lh-p' }, '네 명이 한 모둠이에요. 네 명이 안 되는 모둠은 한 사람이 꼭짓점을 두 개 이상 맡아요.'));
      el.append(eq, tip, grid); let lastM = -1;
      function draw() {
        if (lastM !== st.mi) { lastM = st.mi; M.clear(tip); }
        eq.textContent = st.on ? MISS[st.mi].t : `접속 ${api.on.length}명 · [모둠 만들기]를 눌러 시작해요`;
        while (grid.children.length > st.gs.length) grid.lastChild.remove(); while (grid.children.length < st.gs.length) grid.append(h('div', { class: 'g2l-q' }, h('div', { class: 'g2l-qh' }), h('canvas', { width: 480, height: 400 }), h('small')));
        st.gs.forEach((g, i) => { const d = grid.children[i]; d.className = 'g2l-q' + (g.ok ? ' ok' : ''); M.clear(d.children[0]).append(h('b', null, g.no + '모둠'), h('span', null, g.ok ? g.rank + '등 · ' + fmtT(g.t) : '의논하는 중')); quadPaint(d.children[1], g.v, null, g.ok); d.children[2].textContent = VN.map((n, k) => n + ' ' + nameOf(api.clients.get(g.own[k]))).join(' · '); });
      }
      draw();
      return () => { st.gs.forEach((g) => clearTimeout(g.tm)); api.close(); };
    },
  });

  /* ================= Ⅷ. 우리 반이 함께 던지기 ================= */
  const TOSS = {
    die: { n: '주사위 한 개', out: ['1', '2', '3', '4', '5', '6'], p: Array(6).fill(1 / 6), pt: Array(6).fill([1, 6]), roll: () => M.rand(0, 5), lab: (i) => i + 1 + '의 눈' },
    coin: { n: '동전 한 개', out: ['앞면', '뒷면'], p: [.5, .5], pt: [[1, 2], [1, 2]], roll: () => M.rand(0, 1), lab: (i) => ['앞면', '뒷면'][i] },
    two: { n: '주사위 두 개의 눈의 합', out: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], p: [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((x) => x / 36), pt: [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((x) => [x, 36]), roll: () => M.rand(0, 5) + M.rand(0, 5), lab: (i) => '합이 ' + (i + 2) },
    real: { n: '진짜 물건(윷가락, 병뚜껑)', out: ['평평한 면이 위', '둥근 면이 위'], p: null, roll: null, lab: (i) => ['평평한 면이 위', '둥근 면이 위'][i] },
  };
  /* 주사위·동전 그림 */
  function face(c, x, y, z, kind, v, spin) {
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(13,30,53,.25)'; c.beginPath(); c.ellipse(6, z * .66, z * .62, z * .15, 0, 0, 7); c.fill(); c.rotate(spin || 0);
    if (kind === 'coin') { const g = c.createLinearGradient(-z / 2, -z / 2, z / 2, z / 2); g.addColorStop(0, '#fff3c4'); g.addColorStop(.5, '#e4b44d'); g.addColorStop(1, '#9c6a1c'); c.fillStyle = '#85560f'; c.beginPath(); c.arc(0, 7, z / 2, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(0, 0, z / 2, 0, 7); c.fill(); c.strokeStyle = 'rgba(7,90,147,.6)'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, z * .41, 0, 7); c.stroke(); c.fillStyle = '#5b3a0c'; c.font = '900 ' + z * .34 + 'px Pretendard, sans-serif'; c.textAlign = 'center'; c.fillText(v === 0 ? '앞' : '뒤', 0, z * .12); }
    else { const d = z * .16, a = z / 2; c.fillStyle = '#8eb8d4'; c.beginPath(); c.roundRect(-a + d * .5, -a + d, z, z, z * .16); c.fill(); const g = c.createLinearGradient(-a, -a, a, a); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfe4f2'); c.fillStyle = g; c.beginPath(); c.roundRect(-a, -a, z, z, z * .16); c.fill(); c.strokeStyle = 'rgba(52,100,142,.35)'; c.lineWidth = 2; c.stroke();
      const q = z * .27, P = { 1: [[0, 0]], 2: [[-q, -q], [q, q]], 3: [[-q, -q], [0, 0], [q, q]], 4: [[-q, -q], [q, -q], [-q, q], [q, q]], 5: [[-q, -q], [q, -q], [0, 0], [-q, q], [q, q]], 6: [[-q, -q], [q, -q], [-q, 0], [q, 0], [-q, q], [q, q]] }[v + 1]; P.forEach(([px, py]) => { const r = v === 0 ? z * .13 : z * .085, gg = c.createRadialGradient(px - r * .2, py - r * .3, r * .1, px, py, r); const k = v === 0 ? '#d8342c' : '#112135'; gg.addColorStop(0, M.mixColor(k, '#000000', .35)); gg.addColorStop(1, k); c.fillStyle = gg; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); }); }
    c.restore();
  }
  L.toss = {
    title: '함께 던지기',
    client(el, api, w) {
      let k = w.k || 'die', sid = w.sid || '', cnt = w.cnt && w.cnt.length ? w.cnt.slice() : TOSS[k].out.map(() => 0), last = '', busy = 0;
      const box = h('div'); el.append(box); let snd = 0;
      const push = () => { clearTimeout(snd); snd = setTimeout(() => api.send({ t: 'c', sid, cnt }), 250); };
      function draw() {
        M.clear(box); const T = TOSS[k], tot = cnt.reduce((a, b) => a + b, 0); box.append(h('div', { class: 'lv-eqbox', html: '함께 던지기<br><b>' + T.n + '</b>' }));
        const st = h('div', { class: 'lv-ban' }, last || '던져 볼까요?'), sum = h('div', { class: 'lv-note' }, '내가 던진 횟수 ' + tot + '번');
        if (k === 'real') box.append(h('div', { class: 'lv-note' }, '진짜로 던져서 나온 쪽을 눌러요.'), h('div', { class: 'lv-two' }, T.out.map((t, i) => h('button', { class: 'lv-go', onclick: () => { cnt[i]++; last = t; push(); draw(); } }, t))), st, sum, h('button', { class: 'lv-c', onclick: () => { const i = T.out.indexOf(last); if (i >= 0 && cnt[i] > 0) { cnt[i]--; last = ''; push(); draw(); } } }, '마지막에 누른 것 취소'));
        else {
          const cv = h('canvas', { class: 'lv-cv g2l-toss', width: 600, height: 300 }), c = cv.getContext('2d');
          const show = (vals, sp) => { paper(c, 600, 300); const xs = vals.length === 2 ? [190, 410] : [300]; vals.forEach((v, i) => face(c, xs[i], 140 - (sp ? Math.abs(Math.sin(sp * 3)) * 40 : 0), 150, k === 'coin' ? 'coin' : 'die', v, sp ? sp * (i ? -1 : 1) * 2 : (i ? .1 : -.08))); };
          const one = () => { if (k === 'two') { const a = M.rand(0, 5), b = M.rand(0, 5); return [a + b, [a, b]]; } const v = T.roll(); return [v, [v]]; };
          const roll = (n) => { if (busy) return; busy = 1; let r; for (let i = 0; i < n; i++) { r = one(); cnt[r[0]]++; } const t0 = performance.now(); const an = (t) => { const q = Math.min(1, (t - t0) / 420); if (q < 1) { show(r[1].map(() => (k === 'coin' ? M.rand(0, 1) : M.rand(0, 5))), 1 - q + .01); requestAnimationFrame(an); } else { busy = 0; show(r[1], 0); last = n > 1 ? n + '번 던졌어요. 마지막은 ' + T.lab(r[0]) : T.lab(r[0]) + '!'; st.textContent = last; sum.textContent = '내가 던진 횟수 ' + cnt.reduce((a, b) => a + b, 0) + '번'; api.vib(20); push(); } }; requestAnimationFrame(an); };
          show(k === 'two' ? [2, 4] : [0], 0); box.append(cv, st, h('div', { class: 'lv-two' }, h('button', { class: 'lv-go', onclick: () => roll(1) }, '한 번 던지기'), h('button', { class: 'lv-go', onclick: () => roll(10) }, '10번 던지기')), sum);
        }
      }
      draw();
      return { msg(m) { if (m.t === 'set') { k = TOSS[m.k] ? m.k : 'die'; sid = m.sid; cnt = TOSS[k].out.map(() => 0); last = ''; busy = 0; draw(); api.vib(40); } } };
    },
  };
  M.reg('g2u8a20', {
    unit: 'g2u8', sec: 1, order: 90, page: 239, kind: 'live', title: '우리 반이 함께 던지기: 많이 던지면 어떻게 될까?',
    scene: { icon: '⚄', tag: '반 전체 실험', html: '혼자 주사위를 10번 던지면 6이 한 번도 안 나올 때도 있어요. 이번에는 반 전체가 휴대폰으로 함께 던져서 결과를 한곳에 모아요. 진짜 윷가락이나 병뚜껑을 던져서 넣어도 돼요.', q: '던진 횟수가 늘어날수록 6의 눈이 나오는 비율은 어디에 가까워질까?' },
    concept: '<ul><li>같은 실험을 여러 번 되풀이할 때, 어떤 사건이 일어나는 <b>상대도수</b>는 횟수가 많아질수록 일정한 값에 가까워져요. 이 일정한 값이 그 사건이 일어날 <b>확률</b>이에요.</li><li>각 경우가 일어날 가능성이 모두 같으면, 확률은 (사건이 일어나는 경우의 수) ÷ (모든 경우의 수)로 구할 수 있어요.</li><li>윷가락이나 병뚜껑처럼 가능성이 같지 않은 것은 많이 던져 본 상대도수로 확률을 짐작해요.</li></ul>',
    notes: { ask: ['던진 횟수가 적을 때와 많을 때 꺾은선의 모양은 어떻게 달랐나요?', '윷가락의 확률은 왜 경우의 수만으로 구할 수 없을까요?'], err: ['여섯 번 던지면 6이 꼭 한 번 나온다고 생각하기', '두 눈의 합은 11가지이므로 확률이 모두 같다고 생각하기'], min: 15 },
    mount(el) {
      const st = { k: 'die', ev: 5, sid: 's' + Date.now().toString(36), by: new Map(), hist: [], th: false };
      const T = () => TOSS[st.k], tot = () => { const o = T().out.map(() => 0); st.by.forEach((c) => c.forEach((v, i) => (o[i] += v))); return o; };
      const api = M.live.host({
        app: 'toss', el, welcome: (c) => ({ title: '함께 던지기', k: st.k, sid: st.sid, cnt: st.by.get(c.cid) || null }),
        onMsg: (c, m) => { if (m.t !== 'c' || m.sid !== st.sid || !Array.isArray(m.cnt) || m.cnt.length !== T().out.length) return; st.by.set(c.cid, m.cnt.map((v) => Math.max(0, Math.min(9999, v | 0)))); mark(); },
        onRoster: () => draw(),
      });
      const mark = () => { const o = tot(), n = o.reduce((a, b) => a + b, 0), l = st.hist[st.hist.length - 1]; if (n && (!l || n !== l.n)) { if (l && n < l.n) st.hist = st.hist.filter((q) => q.n < n); st.hist.push({ n, o }); if (st.hist.length > 400) st.hist = st.hist.filter((_, i) => i % 2 || i > 300); } draw(); };
      const set = (k) => { clearInterval(st.tm); st.k = k; st.ev = k === 'two' ? 5 : k === 'die' ? 5 : 0; st.sid = 's' + Date.now().toString(36); st.by.clear(); st.hist = []; st.th = false; api.bcast({ t: 'set', k, sid: st.sid }); evs(); draw(); };
      const mine = (n) => { if (!T().roll) return M.cheer('진짜 물건은 휴대폰에서 눌러 주세요', 'bad'); const c = st.by.get('_t') || T().out.map(() => 0); const stp = Math.max(1, Math.round(n / 25)); let i = 0; clearInterval(st.tm); st.tm = setInterval(() => { for (let q = 0; q < stp && i < n; q++, i++) c[T().roll()]++; st.by.set('_t', c.slice()); mark(); if (i >= n) clearInterval(st.tm); }, 40); };
      const evBox = h('div', { class: 'lh-chips' }), evs = () => { M.clear(evBox); T().out.forEach((_, i) => evBox.append(h('button', { class: 'lh-chip' + (i === st.ev ? ' on' : ''), onclick: () => { st.ev = i; evs(); draw(); } }, T().lab(i)))); };
      const inf = h('div', { class: 'lh-info' }), c1 = h('canvas', { class: 'pa-cv', width: 620, height: 470 }), c2 = h('canvas', { class: 'pa-cv', width: 620, height: 470 });
      top(el, api, h('div', { class: 'lh-row' }, M.seg(Object.entries(TOSS).map(([k, v]) => ({ label: v.n, value: k })), 'die', set)), h('div', { class: 'lh-row' }, M.btn('이 화면에서 100번', () => mine(100), 'primary'), M.btn('확률 선 보이기/가리기', () => { if (!T().p) return M.cheer('이 물건은 경우의 수로 확률을 구할 수 없어요', 'info'); st.th = !st.th; draw(); }), M.btn('처음부터', () => set(st.k), 'ghost')));
      el.append(sub('꺾은선으로 볼 사건'), evBox, inf, h('div', { class: 'g2l-two' }, h('div', null, sub('나온 횟수'), c1), h('div', null, sub('던진 횟수에 따른 상대도수'), c2)));
      function draw() {
        const o = tot(), n = o.reduce((a, b) => a + b, 0), m = Math.max(1, ...o), f = n ? o[st.ev] / n : 0;
        inf.innerHTML = `접속 ${api.on.length}명 · 던진 횟수 <b>${n}</b>번 · ${T().lab(st.ev)} <b>${o[st.ev]}</b>번 · 상대도수 <b>${n ? f.toFixed(3) : '-'}</b>` + (st.th && T().p ? ` · 확률 ${fr(...T().pt[st.ev])} ${st.k === 'coin' ? '= 0.5' : '= 약 ' + T().p[st.ev].toFixed(3)}` : '');
        let c = c1.getContext('2d'); const W = 620, H = 470; paper(c, W, H); const k = o.length, bw = Math.min(110, (W - 60) / k * .66), y0 = H - 62;
        c.fillStyle = '#1d3a5c'; c.fillRect(20, y0, W - 40, 4);
        o.forEach((v, i) => { const x = 30 + (W - 60) * (i + .5) / k, hh = v / m * (y0 - 66), d = Math.min(16, bw * .25), col = i === st.ev ? '#f08a1c' : '#3f8fd6'; if (hh > 0) { const g = c.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0); g.addColorStop(0, M.mixColor(col, '#ffffff', .35)); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(x - bw / 2, y0 - hh, bw, hh); c.fillStyle = M.mixColor(col, '#000000', .28); c.beginPath(); c.moveTo(x + bw / 2, y0 - hh); c.lineTo(x + bw / 2 + d, y0 - hh - d * .6); c.lineTo(x + bw / 2 + d, y0 - d * .6); c.lineTo(x + bw / 2, y0); c.fill(); c.fillStyle = M.mixColor(col, '#ffffff', .55); c.beginPath(); c.moveTo(x - bw / 2, y0 - hh); c.lineTo(x - bw / 2 + d, y0 - hh - d * .6); c.lineTo(x + bw / 2 + d, y0 - hh - d * .6); c.lineTo(x + bw / 2, y0 - hh); c.fill(); }
          c.fillStyle = INK; c.textAlign = 'center'; c.font = '800 ' + (k > 8 ? 20 : 24) + 'px Pretendard, sans-serif'; c.fillText(v, x + 4, y0 - hh - 18); c.font = '800 ' + (st.k === 'real' ? 21 : 25) + 'px Pretendard, sans-serif'; c.fillText(T().out[i], x, y0 + 38); });
        c = c2.getContext('2d'); paper(c, W, H); const L0 = 66, B0 = H - 54, R0 = W - 24, T0 = 26, pt = T().p ? T().p[st.ev] : .5, mx = Math.min(1, Math.max(.2, Math.ceil(Math.max(pt * 2, ...st.hist.slice(-200).filter((q) => q.n >= 8).map((q) => q.o[st.ev] / q.n * 1.15)) * 10) / 10)), nn = Math.max(20, n), X = (v) => L0 + (R0 - L0) * v / nn, Y = (v) => B0 - (B0 - T0) * Math.min(1, v / mx);
        c.fillStyle = '#fffdf7'; c.fillRect(L0, T0 - 8, R0 - L0, B0 - T0 + 8); c.strokeStyle = '#bccfdc'; c.lineWidth = 1.8; c.fillStyle = '#16304e'; c.font = '800 22px Pretendard, sans-serif'; const stp = mx <= .4 ? .1 : .2; for (let v = 0; v <= mx + 1e-9; v += stp) { c.beginPath(); c.moveTo(L0, Y(v)); c.lineTo(R0, Y(v)); c.stroke(); c.textAlign = 'right'; c.fillText(v.toFixed(1), L0 - 10, Y(v) + 8); }
        c.textAlign = 'center'; [0, .25, .5, .75, 1].forEach((q) => c.fillText(Math.round(nn * q), Math.min(R0 - 14, X(nn * q)), B0 + 26)); c.textAlign = 'right'; c.fillText('(번)', R0, B0 + 49); axes(c, L0, R0 + 18, B0, L0, B0, 2, 20);
        if (st.th && T().p) { c.strokeStyle = GREEN; c.lineWidth = 4; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(L0, Y(pt)); c.lineTo(R0, Y(pt)); c.stroke(); c.setLineDash([]); c.fillStyle = '#0b7a50'; c.textAlign = 'right'; c.font = '800 21px Pretendard, sans-serif'; c.fillText('확률 ' + T().pt[st.ev].join('/'), R0 - 4, Y(pt) - 12); }
        if (st.hist.length) { c.lineJoin = c.lineCap = 'round'; [['#fff', 12], ['#e4631b', 6]].forEach(([q0, w]) => { c.strokeStyle = q0; c.lineWidth = w; c.beginPath(); st.hist.forEach((q, i) => { const x = X(q.n), y = Y(q.o[st.ev] / q.n); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }); const q = st.hist[st.hist.length - 1]; ball(c, X(q.n), Y(q.o[st.ev] / q.n), 13, '#e4631b', '#fff'); }
        else { c.fillStyle = SUB; c.textAlign = 'center'; c.font = '700 22px Pretendard, sans-serif'; c.fillText('던지면 여기에 꺾은선이 그려져요', (L0 + R0) / 2, 200); }
      }
      evs(); draw();
      return () => { clearInterval(st.tm); api.close(); };
    },
  });

  M.addCss('g2-live', `
.rdot { position: relative; display: inline-block; }
.rdot::before { content: ""; position: absolute; left: 50%; top: -.02em; width: .17em; height: .17em; margin-left: -.085em; border-radius: 50%; background: currentColor; }
.g2l-ln b { min-height: 2.2rem; }
.g2l-ln b .rdot::before { top: -.06em; }
.g2l-eq { font-size: 2.1rem; font-weight: 900; color: ${INK}; margin: 6px 0 8px; display: flex; gap: 14px; flex-wrap: wrap; align-items: center; line-height: 1.35; }
.g2l-sol { font-size: 1.6rem; color: #fff; background: linear-gradient(180deg, #f0625f, #c9363b); border-radius: 14px; padding: 4px 18px; box-shadow: 0 4px 0 #8f2428; }
.g2l-l0, .g2l-l1 { padding: 4px 18px; border-radius: 14px; color: #fff; }
.g2l-l0 { background: linear-gradient(180deg, #5b8ff5, #2357c9); box-shadow: 0 4px 0 #173d92; }
.g2l-l1 { background: linear-gradient(180deg, #f09a4c, #c9631a); box-shadow: 0 4px 0 #8d4310; }
.g2l-l0.dim, .g2l-l1.dim { opacity: .35; }
.g2l-two { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.g2l-tri { width: 100%; max-width: 320px; display: block; margin: 0 auto; }
.g2l-tribox { flex: 1 1 210px; min-width: 0; max-width: 320px; }
.pr-teacher .g2l-tribox { width: 260px; flex: none; }
.g2l-trig { grid-template-columns: repeat(auto-fill, minmax(470px, 1fr)); }
.g2l-why { flex-basis: 100%; text-align: center; font-size: 1.05rem; color: #0b5c3d; font-weight: 700; }
.g2l-mate { margin-top: 10px; }
.g2l-qs { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 14px; }
.g2l-q { background: #fff; border: 2px solid #b9d8ed; border-radius: 18px; padding: 10px; box-shadow: 0 5px 0 #b9d8ed; color: ${INK}; }
.g2l-q.ok { border-color: ${GREEN}; box-shadow: 0 5px 0 #0b7a50; background: #f0fbf5; }
.g2l-q canvas { width: 100%; display: block; border-radius: 12px; }
.g2l-q small { display: block; margin-top: 6px; color: ${SUB}; font-weight: 700; }
.g2l-qh { display: flex; justify-content: space-between; font-weight: 800; padding: 0 4px 8px; }
.g2l-qh b { font-size: 1.2rem; }
.g2l-me { text-align: center; padding: 14px; border-radius: 22px; background: linear-gradient(160deg, #fbe0ab, #dd9a42); color: #0f1f34; box-shadow: 0 6px 0 #97602270, 0 14px 26px rgba(0,0,0,.25); margin-bottom: 14px; }
.g2l-me small { display: block; font-weight: 700; }
.g2l-me b { font-size: 3.6rem; line-height: 1.1; }
.g2l-yn { min-height: 84px; font-size: 1.25rem; justify-content: center; }
.g2l-tap { touch-action: manipulation; }
.g2l-ms { font-size: 1.25rem !important; line-height: 1.4; }
.g2l-vs { display: flex; gap: 8px; justify-content: center; margin: 10px 0; }
.g2l-vs button { flex: 1; font: inherit; font-weight: 800; padding: 10px 0; border-radius: 14px; border: 3px solid var(--c); background: #fff; color: var(--c); }
.g2l-vs button.on { background: var(--c); color: #fff; }
.g2l-pad { display: grid; grid-template-areas: ". u ." "l . r" ". d ."; grid-template-columns: repeat(3, 84px); gap: 6px; justify-content: center; margin-top: 10px; touch-action: manipulation; }
.g2l-pad button { height: 62px; font-size: 1.5rem; border: 0; border-radius: 16px; background: linear-gradient(180deg, #c5e7ff, #459fea); color: #0b1a2e; box-shadow: 0 5px 0 #1d68a2; }
.g2l-pad button:active { transform: translateY(4px); box-shadow: 0 1px 0 #1d68a2; }
@media (max-width: 1000px) { .g2l-two { grid-template-columns: 1fr; } .g2l-trig { grid-template-columns: 1fr; } }
`);
})();
