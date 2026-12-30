/* 1학년 휴대폰 참여 활동 8개 (단원마다 하나): 교사 화면(M.reg)과 학생 휴대폰 화면(M.liveApps)
   중계로는 숫자와 글자만 주고받고, 별명은 언제나 글자(text)로만 화면에 넣는다. */
(function () {
  const { h, s } = M;
  const L = M.liveApps, mn = (v) => M.minus(String(v));
  const INK = '#112135', SUB = '#587186', BLUE = '#2f6fed', ORANGE = '#dd7420', GREEN = '#12a36d', RED = '#e5484d', PURPLE = '#7a4fc9';
  const COL = [BLUE, ORANGE, GREEN, PURPLE, '#c2417c', '#b7861c'];
  const nameOf = (c) => (c ? c.name || '학생 ' + c.no : '나간 학생');
  const fmtT = (sec) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  const rec = (o) => { try { M.rec && M.rec.add(o); } catch (e) {} };
  const put = (el, ...kids) => kids.flat(9).forEach((k) => { if (k != null && k !== false) el.appendChild(k instanceof Node ? k : document.createTextNode(k)); });
  const big = (t, c) => h('div', { class: 'lv-big ' + (c || '') }, t);
  const note = (t) => h('div', { class: 'lv-note' }, t);
  /* 수 뒤의 조사: 읽는 소리에 받침이 있으면 a, 없으면 b */
  const jo = (n, a, b) => (/[013678]$/.test(String(n)) ? a : b);
  const int = (v, lo, hi) => { v = Math.round(+v); return Number.isFinite(v) && v >= lo && v <= hi ? v : null; };
  const least = (arr, f) => { let b = [], m = Infinity; arr.forEach((x) => { const v = f(x); if (v < m) { m = v; b = [x]; } else if (v === m) b.push(x); }); return M.pick(b); };

  /* ================= 공통: 방(교사)과 전화(학생) =================
     교사 화면은 학생마다 보여 줄 상태 pack(cid)를 만들고, 바뀐 학생에게만 번호 n을 붙여 보낸다.
     휴대폰은 5초마다 받은 번호를 알려 주고, 번호가 다르면 전체 상태를 다시 받는다. */
  function room(el, o, ...ctl) {
    const last = new Map(), hint = h('div', { class: 'ml-hint', role: 'status' });
    const mk = (cid) => { const st = o.pack(cid), j = JSON.stringify(st), p = last.get(cid) || { n: 0 }; if (p.j === j) return [p, false]; const q = { j, st, n: p.n + 1, t: Date.now() }; last.set(cid, q); return [q, true]; };
    const api = M.live.host({
      app: o.app, el,
      welcome: (c) => { const [q] = mk(c.cid); q.t = Date.now(); return { title: o.title, s: q.st, n: q.n }; },
      onJoin: (c) => { if (o.join) o.join(c.cid); R.sync(c.cid); },
      onBack: (c) => { if (o.join) o.join(c.cid); api.welcome(c); R.sync(); },
      onLeave: (c, gone) => { if (gone) last.delete(c.cid); if (o.drop) o.drop(c.cid, gone); R.sync(); },
      onMsg: (c, m) => { if (m.t === 'syn') { const p = last.get(c.cid); if (!p || (m.n !== p.n && Date.now() - p.t > 2500)) api.welcome(c); return; } o.msg(c, m); },
      onRoster: () => o.draw(),
      onNewCode: () => { last.clear(); o.reset(); o.draw(); },
    });
    const R = {
      api, hint,
      say(t) { hint.textContent = t || ''; if (t) M.shake(hint); },
      sync(skip) { api.clients.forEach((c) => { if (!c.on || c.cid === skip) return; const [q, ch] = mk(c.cid); if (ch) api.send(c.cid, { t: 'st', s: q.st, n: q.n }); }); },
      tell: (cid, m) => api.send(cid, m),
      ids: () => api.on.map((c) => c.cid),
      on: (cid) => { const c = api.clients.get(cid); return !!(c && c.on); },
      name: (cid) => nameOf(api.clients.get(cid)),
    };
    put(el, h('div', { class: 'lh-top' }, M.live.panel(api), h('div', { class: 'lh-ctl' }, ...ctl, hint)));
    return R;
  }
  /* mk(el, send, vib) → { draw(상태, 앞 상태), msg(잠깐 알림) } */
  function phone(app, title, mk) {
    L[app] = {
      title,
      client(el, api, w) {
        let st = w.s || {}, n = w.n || 0; const root = h('div', { class: 'ml-ph' }); put(el, root);
        const v = mk(root, (m) => api.send(m), api.vib); v.draw(st, null);
        const tm = setInterval(() => { if (!root.isConnected) { clearInterval(tm); return; } api.send({ t: 'syn', n }); }, 5000 + Math.random() * 900);
        return { msg(m) { if (m.t === 'st') { const old = st; st = m.s || {}; n = m.n; v.draw(st, old); } else if (v.msg) v.msg(m); }, stop() { clearInterval(tm); if (v.stop) v.stop(); } };
      },
    };
  }
  /* 모둠: 사람이 모자라면 한 사람이 여러 개를 맡고, 나가면 남은 사람이 이어받는다 */
  function squads() {
    const T = { gs: [] };
    const cnt = (g, c) => g.items.filter((i) => i.own === c).length;
    T.of = (cid) => T.gs.find((g) => g.mem.includes(cid));
    T.fix = (g) => {
      g.items.forEach((i) => { if (!g.mem.includes(i.own)) i.own = null; });
      g.items.forEach((i) => { if (!i.own && g.mem.length) i.own = g.mem.reduce((a, b) => (cnt(g, b) < cnt(g, a) ? b : a)); });
      for (let k = 0; k < 40; k++) { const z = g.mem.find((c) => !cnt(g, c)); if (!z) break; const r = g.mem.reduce((a, b) => (cnt(g, b) > cnt(g, a) ? b : a)); if (cnt(g, r) < 2) break; g.items.filter((i) => i.own === r).pop().own = z; }
    };
    T.make = (ids, per, mk) => { const n = Math.ceil(ids.length / per); T.gs = Array.from({ length: n }, (_, k) => ({ no: k + 1, mem: [], items: [], ok: false, rank: 0, t: 0 })); M.shuffle(ids).forEach((id, i) => T.gs[i % n].mem.push(id)); T.gs.forEach((g) => { mk(g); T.fix(g); }); };
    T.join = (cid) => { if (!T.gs.length || T.of(cid)) return; const g = T.gs.slice().sort((a, b) => a.ok - b.ok || a.mem.length - b.mem.length)[0]; g.mem.push(cid); T.fix(g); };
    T.drop = (cid, gone) => { const g = T.of(cid); if (!g || (g.mem.length === 1 && !gone)) return; g.mem = g.mem.filter((c) => c !== cid); if (g.mem.length) T.fix(g); else T.gs = T.gs.filter((x) => x !== g); };
    T.mine = (g, cid) => { const own = g.items.map((x, i) => i).filter((i) => g.items[i].own === cid); return own.length ? own : [Math.max(0, g.mem.indexOf(cid)) % g.items.length]; };
    return T;
  }
  /* 음수도 넣을 수 있는 숫자 칸 (휴대폰 숫자판에는 − 키가 없는 것이 많다) */
  function numBox(ph, dec) {
    const inp = h('input', { class: 'lv-num', inputmode: dec ? 'decimal' : 'numeric', maxlength: 7, placeholder: ph, 'aria-label': ph });
    const sg = h('button', { class: 'ml-sg', type: 'button', 'aria-label': '부호 바꾸기', onclick: () => { const v = inp.value.replace(/[−-]/g, ''); inp.value = /[−-]/.test(inp.value) ? v : '−' + v; } }, '+/−');
    return { el: dec ? inp : h('div', { class: 'ml-nb' }, sg, inp), inp, get: () => { const t = inp.value.trim().replace(/−/g, '-').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? +t : null; }, set: (v) => { inp.value = v; } };
  }

  /* 캔버스 도우미 */
  const paper = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fefefd'); g.addColorStop(1, '#e4f4ff'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const ball = (c, x, y, r, col) => {
    c.fillStyle = 'rgba(13,30,53,.22)'; c.beginPath(); c.ellipse(x + r * .12, y + r * .95, r * .85, r * .28, 0, 0, 7); c.fill();
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05); g.addColorStop(0, M.mixColor(col, '#ffffff', .72)); g.addColorStop(.45, col); g.addColorStop(1, M.mixColor(col, '#000000', .36));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  };
  const tx = (c, t, x, y, px, col, al) => { c.font = '800 ' + px + 'px Pretendard, sans-serif'; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = px * .28; c.strokeStyle = '#f8fbfd'; c.strokeText(t, x, y); c.fillStyle = col || INK; c.fillText(t, x, y); c.textBaseline = 'alphabetic'; };
  /* 둥근 나무 막대 */
  const stick = (c, x1, y1, x2, y2, w, col) => {
    const L0 = Math.hypot(x2 - x1, y2 - y1); c.save(); c.lineCap = 'round';
    c.strokeStyle = 'rgba(13,30,53,.2)'; c.lineWidth = w; c.beginPath(); c.moveTo(x1 + 3, y1 + w * .55); c.lineTo(x2 + 3, y2 + w * .55); c.stroke();
    c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1));
    const g = c.createLinearGradient(0, -w / 2, 0, w / 2), f = x2 < x1; g.addColorStop(f ? 1 : 0, M.mixColor(col, '#ffffff', .55)); g.addColorStop(.5, col); g.addColorStop(f ? 0 : 1, M.mixColor(col, '#000000', .38));
    c.strokeStyle = g; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(L0, .01); c.stroke(); c.restore();
  };

  /* ================= Ⅰ. 소수를 곱해 문 열기 ================= */
  const PC = { 2: BLUE, 3: ORANGE, 5: GREEN, 7: PURPLE };
  const DOORS = [[12, 18, 20, 28, 30, 42, 45, 50, 63, 70, 75, 98, 105], [24, 36, 40, 54, 60, 84, 90, 100, 126, 140, 150, 210], [48, 72, 108, 120, 180, 200, 252, 270, 280, 300, 420]];
  const factor = (n) => { const o = []; for (const p of [2, 3, 5, 7]) while (n % p === 0) { o.push(p); n /= p; } return o; };
  const powHTML = (l) => { const c = {}; l.forEach((p) => (c[+p] = (c[+p] || 0) + 1)); return Object.keys(c).map((p) => p + (c[p] > 1 ? '<sup>' + c[p] + '</sup>' : '')).join(' × '); };
  const prod = (l) => l.reduce((a, b) => a * b, 1);
  const leftWhy = (tg, p) => (tg % p ? `${tg}${jo(tg, '은', '는')} ${p}${p === 3 ? '으로' : '로'} 나누어떨어지지 않으므로, ${p}${jo(p, '은', '는')} 소인수가 아니에요.` : `${p}${jo(p, '은', '는')} 필요한 만큼 이미 다 들어갔어요.`);
  const block = (p, on, extra) => h(extra ? 'button' : 'span', Object.assign({ class: 'ml-bk p' + p + (on ? ' on' : '') }, extra || {}), String(p));
  phone('g1mul', '소수를 곱해 문 열기', (el, send, vib) => ({
    draw(q, old) {
      M.clear(el);
      if (!q.tg) { put(el, big('선생님이 소수를 나눠 줄 때까지 기다려요', 'wait')); return; }
      const inn = q.mine.concat(q.pal).filter((b) => b.on).map((b) => +b.p), v = prod(inn);
      put(el, h('div', { class: 'ml-door' + (q.ok ? ' open' : '') }, h('small', null, q.no + '모둠의 문'), h('b', null, String(+q.tg))));
      if (q.ok) { put(el, big('문이 열렸어요!', 'good'), h('div', { class: 'ml-eq', html: +q.tg + ' = ' + powHTML(inn) })); [...new Set(q.mine.concat(q.pal).filter((b) => !b.on).map((b) => +b.p))].forEach((p) => put(el, note(leftWhy(+q.tg, p)))); if (old && !old.ok) vib([40, 40, 40]); return; }
      put(el, h('div', { class: 'ml-lab' }, '내 소수 (눌러서 넣거나 빼요)'), h('div', { class: 'ml-mine' }, q.mine.map((b) => block(+b.p, b.on, { 'aria-pressed': b.on ? 'true' : 'false', onclick: (e) => { e.currentTarget.classList.add('wait'); send({ t: 'b', id: q.id, i: b.i, on: b.on ? 0 : 1 }); vib(20); } }))));
      put(el, h('div', { class: 'ml-now' }, inn.length ? h('span', { html: '지금 문에 넣은 수: ' + powHTML(inn) + (inn.length > 1 ? ' = <b>' + v + '</b>' : '') }) : '아직 문에 넣은 수가 없어요.', v > q.tg ? h('em', null, '목표보다 커졌어요') : null));
      if (q.pal.length) put(el, h('div', { class: 'ml-lab' }, '모둠 친구의 소수'), h('div', { class: 'ml-pal' }, q.pal.map((b) => h('span', null, block(+b.p, b.on), h('small', null, b.nm)))));
      put(el, note('곱해서 문에 적힌 수가 되면 문이 열려요. 쓰지 않는 소수도 섞여 있으니 친구와 의논해요.'));
    },
  }));
  M.reg('g1u1a20', {
    unit: 'g1u1', sec: 1, order: 90, page: 17, kind: 'live', title: '휴대폰 합체: 소수를 곱해 문 열기',
    scene: { icon: '⚿', tag: '모둠 문 열기', html: '모둠마다 수가 적힌 돌문이 하나씩 있어요. 휴대폰에는 2, 3, 5, 7 가운데 몇 개가 소수 블록으로 와요. 모둠이 넣은 소수를 모두 <b>곱한 값</b>이 문에 적힌 수와 같아지면 문이 열려요.', q: '내 소수를 넣어야 할까, 빼야 할까? 다른 소수들로도 같은 문을 열 수 있을까?' },
    concept: '<ul><li>어떤 자연수의 약수 중에서 소수인 것을 그 자연수의 <b>소인수</b>라고 해요.</li><li>자연수를 소인수들만의 곱으로 나타내는 것을 <b>소인수분해</b>한다고 해요. 예) 60 = 2<sup>2</sup> × 3 × 5</li><li>곱하는 순서를 생각하지 않으면, 어떤 자연수를 소인수분해 한 결과는 하나뿐이에요. 그래서 문을 여는 소수의 종류와 개수도 정해져 있어요.</li></ul>',
    notes: { ask: ['끝까지 쓰지 않은 소수는 왜 필요 없었나요?', '문에 적힌 수를 보자마자 꼭 넣어야 한다고 생각한 소수는 무엇인가요?'], err: ['소수들을 곱하지 않고 더하기', '같은 소수는 한 번만 넣을 수 있다고 생각하기'], min: 10 },
    mount(el) {
      const T = squads(), st = { lv: 0, id: '', t0: 0, fin: false };
      const R = room(el, {
        app: 'g1mul', title: '소수를 곱해 문 열기', join: T.join, drop: (c, g) => { T.drop(c, g); all(); }, reset: () => { T.gs = []; }, draw: () => draw(),
        pack(cid) { const g = T.of(cid); if (!g) return {}; const me = T.mine(g, cid); return { id: st.id, no: g.no, tg: g.tg, ok: g.ok, mine: me.map((i) => ({ i, p: g.items[i].p, on: g.items[i].on })), pal: g.items.map((b, i) => ({ i, p: b.p, on: b.on, nm: R.name(b.own) })).filter((b) => !me.includes(b.i)) }; },
        msg(c, m) {
          const g = T.of(c.cid), i = m.i | 0; if (m.t !== 'b' || m.id !== st.id || !g || g.ok || !T.mine(g, c.cid).includes(i)) return;
          g.items[i].on = !!m.on;
          if (prod(g.items.filter((b) => b.on).map((b) => b.p)) === g.tg) { g.ok = true; g.rank = T.gs.filter((x) => x.ok).length; g.t = sec(); }
          R.sync(); draw(); all();
        },
      },
      h('div', { class: 'lh-row' }, M.seg([{ label: '소수 3개', value: 0 }, { label: '소수 4개', value: 1 }, { label: '소수 5개', value: 2 }], 0, (v) => (st.lv = v)), M.btn('소수 나눠 주기', () => deal(), 'primary')),
      h('p', { class: 'lh-p' }, '최대 네 명이 한 모둠이에요. 소수 3개는 목표 수를 만드는 데 필요한 블록이 3개라는 뜻이고, 쓰지 않는 블록도 두 개 섞여 있어요.'));
      const sec = () => Math.max(1, (performance.now() - st.t0) / 1000);
      const info = h('div', { class: 'lh-info' }), grid = h('div', { class: 'ml-grid' }); put(el, info, grid);
      function deal() {
        const ids = R.ids(); if (!ids.length) return R.say('먼저 휴대폰으로 들어와요.'); R.say('');
        st.id = 'm' + Date.now().toString(36); st.t0 = performance.now(); st.fin = false; let pool = [];
        T.make(ids, 4, (g) => { if (!pool.length) pool = M.shuffle(DOORS[st.lv]); g.tg = pool.pop(); g.items = M.shuffle(factor(g.tg).concat([M.pick([2, 3, 5, 7]), M.pick([2, 3, 5, 7])])).map((p) => ({ p, on: false, own: null })); });
        R.sync(); draw();
      }
      function all() { if (st.fin || !T.gs.length || !T.gs.every((g) => g.ok)) return; st.fin = true; M.cheer('모든 문이 열렸어요!'); rec({ type: '소수 합체', title: '1학년 Ⅰ 소수를 곱해 문 열기', summary: T.gs.length + '모둠 · ' + fmtT(sec()) }); }
      function draw() {
        const n = T.gs.length; info.textContent = n ? `문을 연 모둠 ${T.gs.filter((g) => g.ok).length} / ${n}` : `접속 ${R.api.on.length}명 · [소수 나눠 주기]를 누르면 모둠이 생겨요.`;
        M.clear(grid);
        T.gs.forEach((g) => { const inn = g.items.filter((b) => b.on), v = prod(inn.map((b) => b.p)); const cell = (b) => h('span', { class: 'ml-own' }, block(b.p, b.on), h('small', null, R.name(b.own)));
          put(grid, h('div', { class: 'ml-g' + (g.ok ? ' ok' : '') }, h('div', { class: 'ml-gh' }, h('b', null, g.no + '모둠'), h('span', null, g.ok ? g.rank + '등 · ' + fmtT(g.t) : v > g.tg ? '목표보다 커요' : '의논하는 중')),
            h('div', { class: 'ml-door' + (g.ok ? ' open' : '') }, h('b', null, String(g.tg))),
            h('div', { class: 'ml-now', html: inn.length ? (g.ok ? g.tg + ' = ' + powHTML(inn.map((b) => b.p)) : powHTML(inn.map((b) => b.p)) + (inn.length > 1 ? ' = ' + v : '')) : '아직 비어 있어요' }),
            h('div', { class: 'ml-pal' }, g.items.map(cell)))); });
      }
      draw(); return () => R.api.close();
    },
  });

  /* ================= Ⅱ. 부호 뒤집기: 여럿이 고른 부호를 모두 곱하면 ================= */
  const negT = (n) => (n ? `−1이 모두 ${n}장, ${n % 2 ? '홀수' : '짝수'} 개이므로 곱은 ${n % 2 ? '−1' : '+1'}이에요.` : '−1이 한 장도 없으므로 곱은 +1이에요.');
  const sg = (v) => (v > 0 ? '+1' : v < 0 ? '−1' : '0');
  phone('g1sign', '우리 반 부호 곱셈', (el, send, vib) => ({
    draw(q, old) {
      M.clear(el); if (old && old.ph !== q.ph) vib(q.ph === 'show' ? (q.g === q.a ? [40, 40, 40] : 120) : 30);
      const opt = (key, vals, cur, id) => h('div', { class: 'ml-opts' }, vals.map((v) => h('button', { class: 'ml-sign s' + (v > 0 ? 'p' : v < 0 ? 'm' : 'z') + (cur === v ? ' on' : ''), 'aria-pressed': cur === v ? 'true' : 'false', onclick: (e) => { e.currentTarget.classList.add('wait'); send({ t: key, id, v }); vib(20); } }, sg(v))));
      if (q.ph === 'pick') { put(el, h('div', { class: 'ml-lab' }, '아무에게도 보여 주지 말고 하나를 골라요'), opt('p', [1, -1], q.p, q.id), note(q.p == null ? '반 친구들이 고른 카드를 모두 곱할 거예요.' : sg(q.p) + ' 카드를 냈어요. 카드를 모으기 전까지 바꿀 수 있어요.')); return; }
      if (q.ph === 'guess' && q.me) { put(el, big('덮인 카드의 주인은 바로 나!', 'good'), h('div', { class: 'ml-now' }, '내 카드 ', h('b', null, sg(q.p))), note('친구들이 맞힐 때까지 비밀을 지켜요.')); return; }
      if (q.ph === 'guess') {
        put(el, h('div', { class: 'lv-eqbox' }, q.mode === 'B' ? ['모두 곱한 값은 ', h('b', null, sg(q.pr)), h('br'), '펼친 카드 중 −1은 ' + q.neg + '장'] : ['카드 ' + q.n + '장 중 −1은 ', h('b', null, q.neg + '장'), q.z ? ', 0은 1장' : '']),
          h('div', { class: 'ml-lab' }, q.mode === 'B' ? '덮인 카드는 무엇일까요?' : '모두 곱하면 얼마일까요?'), opt('g', q.mode === 'B' ? [1, -1] : [1, -1, 0], q.g, q.id), note(q.g == null ? '계산하지 않고도 알 수 있는 방법을 찾아봐요.' : sg(q.g) + '을 골랐어요. 결과를 열기 전까지 바꿀 수 있어요.')); return;
      }
      if (q.ph === 'flip') { put(el, big('교실 화면을 봐요!', 'wait')); return; }
      if (q.ph === 'show') {
        put(el, h('div', { class: 'lv-eqbox' }, (q.mode === 'B' ? '덮인 카드는 ' : '모두 곱한 값은 '), h('b', null, sg(q.a))), q.me ? big('비밀을 잘 지켰어요!', 'good') : q.g == null ? big('이번에는 고르지 않았어요', 'wait') : big(q.g === q.a ? '맞혔어요!' : '다시 생각해 봐요', q.g === q.a ? 'good' : 'bad'),
          note(q.z ? '0이 하나라도 있으면 곱은 언제나 0이에요.' : negT(q.neg))); return;
      }
      put(el, big('선생님이 시작할 때까지 기다려요', 'wait'));
    },
  }));
  M.reg('g1u2a20', {
    unit: 'g1u2', sec: 4, order: 90, page: 58, kind: 'live', title: '우리 반 부호 곱셈: 한 명만 바꿔도 뒤집힌다',
    scene: { icon: '±', tag: '몰래 고른 카드', html: '저마다 휴대폰에서 <b>+1</b>이나 <b>−1</b> 카드를 몰래 하나 골라요. 우리 반이 고른 카드를 모두 곱하면 얼마일까요? 서른 장을 하나씩 곱하지 않고도 바로 말할 수 있는 친구가 있대요.', q: '무엇을 세면 곱한 값의 부호를 바로 알 수 있을까? 딱 한 명이 카드를 바꾸면 어떻게 될까?' },
    concept: '<ul><li>부호가 같은 두 수의 곱은 양수, 부호가 다른 두 수의 곱은 음수예요.</li><li>0이 아닌 여러 수를 곱할 때, <b>음수가 짝수 개</b>이면 곱의 부호는 +이고 <b>음수가 홀수 개</b>이면 곱의 부호는 −예요.</li><li>어떤 수와 0의 곱은 항상 0이에요.</li></ul>',
    notes: { ask: ['+1이 몇 장인지도 세어야 할까요?', '한 명이 카드를 바꾸면 곱은 언제나 바뀔까요? 두 명이 바꾸면요?'], err: ['음수가 많으면 곱도 음수라고 생각하기', '−1을 여러 번 곱하면 절댓값이 커진다고 생각하기'], min: 10 },
    mount(el) {
      const st = { ph: 'wait', mode: 'A', zero: false, id: '', pk: new Map(), gs: new Map(), tiles: [], hid: -1, k: 0, ans: 0, pr: 0, neg: 0, tm: 0 };
      const own = (cid) => st.mode === 'B' && st.hid >= 0 && st.tiles[st.hid].cid === cid;
      const voters = () => R.ids().filter((c) => !own(c));
      const R = room(el, {
        app: 'g1sign', title: '우리 반 부호 곱셈', reset: () => { clearInterval(st.tm); st.ph = 'wait'; st.pk.clear(); st.gs.clear(); st.tiles = []; build(); }, draw: () => draw(),
        pack(cid) { const o = { ph: st.ph, mode: st.mode, id: st.id }; if (st.pk.has(cid)) o.p = st.pk.get(cid); if (st.ph === 'wait' || st.ph === 'pick') return o; if (own(cid)) o.me = 1; if (st.gs.has(cid)) o.g = st.gs.get(cid); o.n = st.tiles.length; o.z = st.tiles.some((t) => !t.v) ? 1 : 0; o.neg = st.neg - (st.ph !== 'show' && st.mode === 'B' && st.tiles[st.hid].v < 0 ? 1 : 0); if (st.mode === 'B') o.pr = st.pr; if (st.ph === 'show') o.a = st.ans; return o; },
        drop: (cid, gone) => { if (gone && st.ph === 'pick') st.pk.delete(cid); if (gone) st.gs.delete(cid); },
        msg(c, m) {
          if (m.id !== st.id) return; const v = int(m.v, -1, 1);
          if (m.t === 'p' && st.ph === 'pick' && v) st.pk.set(c.cid, v); else if (m.t === 'g' && st.ph === 'guess' && v != null && !own(c.cid) && (v || st.mode === 'A')) st.gs.set(c.cid, v); else return;
          R.sync(); draw();
        },
      },
      h('div', { class: 'lh-row' }, M.seg([{ label: '모두 곱하면?', value: 'A' }, { label: '덮인 카드는?', value: 'B' }], 'A', (v) => { st.mode = v; if (st.ph !== 'pick') start(); else { R.sync(); draw(); } }), M.btn('새로 고르기', () => start())),
      h('div', { class: 'lh-row' }, M.btn('① 카드 모으기', () => collect(), 'primary'), M.btn('② 결과 열기', () => open(), 'primary'), h('label', { class: 'ml-ck' }, h('input', { type: 'checkbox', onchange: (e) => { st.zero = e.target.checked; } }), '0 카드 한 장 섞기 (모두 곱할 때만)')),
      h('p', { class: 'lh-p' }, '카드가 다섯 장이 안 되면 컴퓨터 카드로 채워요. 학생 이름은 카드에 나오지 않아요.'));
      const q = h('div', { class: 'ml-q' }), lamp = h('div', { class: 'ml-lamp' }), row = h('div', { class: 'ml-tiles' }), why = h('div'); put(el, h('div', { class: 'ml-signtop' }, lamp, q), row, why);
      function start() { clearInterval(st.tm); st.id = 's' + Date.now().toString(36); st.ph = 'pick'; st.pk.clear(); st.gs.clear(); st.tiles = []; st.hid = -1; st.k = 0; R.say(''); R.sync(); build(); draw(); }
      function collect() {
        if (st.ph !== 'pick') return R.say(st.ph === 'wait' ? '먼저 [새로 고르기]를 눌러요.' : '이미 카드를 모았어요. [새로 고르기]를 누르면 다시 할 수 있어요.'); if (!R.ids().length) return R.say('먼저 휴대폰으로 들어와요.'); if (!st.pk.size) return R.say('아직 카드를 낸 학생이 없어요.');
        R.say(''); let t = [...st.pk].map(([cid, v]) => ({ cid, v })); const real = t.length; while (t.length < 5) t.push({ cid: '', v: M.pick([1, -1]) }); if (st.mode === 'A' && st.zero) t.push({ cid: '', v: 0 }); t = M.shuffle(t);
        st.tiles = t; st.neg = t.filter((x) => x.v < 0).length; st.pr = t.some((x) => !x.v) ? 0 : st.neg % 2 ? -1 : 1; st.k = 0; st.gs.clear();
        if (st.mode === 'B') { const c = t.map((x, i) => i).filter((i) => real >= 3 || !t[i].cid); st.hid = M.pick(c); st.ans = t[st.hid].v; st.k = t.length; } else { st.hid = -1; st.ans = st.pr; }
        st.ph = 'guess'; R.sync(); build(); draw();
      }
      function open() {
        if (st.ph !== 'guess') return R.say(st.ph === 'pick' || st.ph === 'wait' ? '먼저 카드를 모아요.' : '이미 결과를 열었어요.'); if (!st.gs.size) return R.say('아직 답을 고른 학생이 없어요.'); R.say('');
        st.ph = 'flip'; R.sync(); draw(); if (st.mode === 'B') { st.tm = setTimeout(done, 900); draw(); return; }
        st.tm = setInterval(() => { st.k++; draw(); if (st.k >= st.tiles.length) { clearInterval(st.tm); st.tm = setTimeout(done, 700); } }, Math.max(110, Math.min(550, 4500 / st.tiles.length)));
      }
      function done() {
        st.ph = 'show'; R.sync(); draw(); const vs = voters(), ok = vs.filter((c) => st.gs.get(c) === st.ans).length;
        if (vs.length && ok === vs.length) { M.cheer('모두 맞혔어요!'); rec({ type: '부호 곱셈', title: '1학년 Ⅱ 우리 반 부호 곱셈', summary: `카드 ${st.tiles.length}장, −1은 ${st.neg}장 · ${ok}명 모두 정답` }); }
      }
      function build() { M.clear(row); st.tiles.forEach((t, i) => { const back = i === st.hid ? '?' : '±1'; put(row, h('div', { class: 'ml-tile' }, h('div', { class: 'ml-in' }, h('div', { class: 'ml-f bk' }, back), h('div', { class: 'ml-f s' + (t.v > 0 ? 'p' : t.v < 0 ? 'm' : 'z') }, sg(t.v))))); }); }
      function draw() {
        const vs = voters(), t = st.tiles; let run = null;
        [...row.children].forEach((d, i) => { const up = i < st.k && (i !== st.hid || st.ph === 'flip' || st.ph === 'show'); d.classList.toggle('up', up); d.classList.toggle('now', st.ph === 'flip' && i === st.k - 1 && st.mode === 'A'); });
        if (st.mode === 'B' && t.length) run = st.pr; else if (st.k) run = t.slice(0, st.k).reduce((a, x) => a * x.v, 1);
        lamp.className = 'ml-lamp ' + (run == null ? '' : run > 0 ? 'sp' : run < 0 ? 'sm' : 'sz'); put(M.clear(lamp), h('small', null, st.mode === 'A' && st.k && st.k < t.length ? st.k + '장까지 곱' : '모두 곱한 값'), h('b', null, run == null ? '?' : sg(run)));
        M.clear(why); const ans = vs.filter((c) => st.gs.has(c)).length, okN = vs.filter((c) => st.gs.get(c) === st.ans).length;
        if (st.ph === 'wait') q.textContent = `접속 ${R.api.on.length}명 · [새로 고르기]를 눌러 시작해요.`;
        else if (st.ph === 'pick') q.textContent = `휴대폰에서 +1이나 −1을 몰래 골라요. 고른 학생 ${R.ids().filter((c) => st.pk.has(c)).length} / ${R.api.on.length}명`;
        else if (st.ph === 'guess') q.textContent = (st.mode === 'A' ? `카드 ${t.length}장 중 −1은 ${st.neg}장${t.some((x) => !x.v) ? ', 0은 1장' : ''}. 모두 곱하면 얼마일까요?` : `모두 곱한 값은 ${sg(st.pr)}. 덮인 카드는 무엇일까요?`) + ` 답한 학생 ${ans} / ${vs.length}명`;
        else if (st.ph === 'flip') q.textContent = '한 장씩 펼치며 곱해요. −1을 만날 때마다 무엇이 바뀌나요?';
        else { q.textContent = `맞힌 학생 ${okN} / ${vs.length}명`; put(why, M.info(st.tiles.some((x) => !x.v) ? '0이 하나라도 있으면 다른 카드가 무엇이든 곱은 0이에요.' : `${negT(st.neg)} +1은 몇 장이 있어도 부호를 바꾸지 못해요.` + (st.mode === 'B' ? ' 펼친 카드의 −1이 몇 장인지 세고, 곱한 값과 비교하면 덮인 카드를 알 수 있어요.' : ''))); }
      }
      build(); draw(); return () => { clearInterval(st.tm); clearTimeout(st.tm); R.api.close(); };
    },
  });

  /* ================= Ⅲ. 비밀 수 금고 ================= */
  const fx = (r, x) => (r.ty ? r.a * (x + r.b) : r.a * x + r.b);
  const eqL = (r) => (r.ty ? mn(r.a) + '(x' + M.signed(r.b) + ')' : mn(r.a) + 'x' + M.signed(r.b));
  const eqText = (r, c) => eqL(r) + ' = ' + mn(c);
  function mkRule(lv) { const a = lv === 2 ? M.pick([-4, -3, -2, 2, 3, 4]) : M.rand(2, 5), ty = lv === 0 ? 0 : lv === 1 ? 1 : M.rand(0, 1); let b = M.rand(1, ty ? 5 : 9) * M.pick([1, -1]); return { a, b, ty }; }
  const ruleSteps = (r) => { const A = mn(r.a) + jo(r.a, '을', '를') + ' 곱해요', B = Math.abs(r.b) + jo(r.b, '을', '를') + (r.b > 0 ? ' 더해요' : ' 빼요'); return r.ty ? ['비밀 수에 ' + B, '그 결과에 ' + A] : ['비밀 수에 ' + A, '그 결과에 ' + B]; };
  const fixFrom = (t) => (/빼요$/.test(t) ? t.replace('비밀 수에 ', '비밀 수에서 ').replace('그 결과에 ', '그 결과에서 ') : t);
  M.g1rule = { mkRule, fx, eqText, steps: (r) => ruleSteps(r).map(fixFrom) };
  phone('g1safe', '비밀 수 금고', (el, send, vib) => {
    let x = 4, key = '', res = null, box = null;
    const v = {
      draw(q, old) {
        const k = q.ph + '|' + q.id + '|' + (q.bx ? q.bx.id : '') + '|' + (q.box ? 1 : 0) + '|' + (q.end ? 1 : 0);
        if (k === key && old) { const c = el.querySelector('.ml-cnt'); if (c) c.textContent = cnt(q); return; }
        const next = old && old.ph === 'open' && q.ph === 'open' && res && res.classList.contains('good') ? res.textContent : ''; key = k; M.clear(el); res = h('div', { class: 'ml-res', role: 'status' });
        if (q.ph === 'make' && q.r) {
          if (q.box) { put(el, big('금고를 잠갔어요!', 'good'), h('div', { class: 'ml-eq' }, eqText(q.r, q.c)), note('친구가 이 방정식을 풀어 내 비밀 수를 알아낼 거예요. 비밀 수는 아무에게도 말하지 마요.')); vib(40); return; }
          x = Math.max(q.lo, Math.min(q.hi, x)); const xb = h('b', { class: 'ml-x' }, mn(x)), mv = (d) => { x = Math.max(q.lo, Math.min(q.hi, x + d)); xb.textContent = mn(x); };
          box = numBox('계산한 값');
          put(el, h('div', { class: 'ml-lab' }, '① 나만 아는 비밀 수를 정해요'), h('div', { class: 'ml-step' }, h('button', { 'aria-label': '1 작게', onclick: () => mv(-1) }, '−'), xb, h('button', { 'aria-label': '1 크게', onclick: () => mv(1) }, '+')),
            h('div', { class: 'ml-lab' }, '② 비밀 수를 차례로 계산해요'), h('div', { class: 'ml-rule' }, ruleSteps(q.r).map((t) => h('div', null, fixFrom(t)))), h('div', { class: 'ml-lab' }, '③ 마지막에 나온 값을 넣어요'), box.el,
            h('button', { class: 'lv-go', onclick: () => { const r = box.get(); if (r == null || r % 1) { res.textContent = '계산한 값을 넣어 주세요.'; res.className = 'ml-res bad'; return; } send({ t: 'mk', id: q.id, x, r }); res.textContent = '보내는 중…'; res.className = 'ml-res'; } }, '금고 잠그기'), res); return;
        }
        if (q.ph === 'open') {
          if (q.end) { put(el, big('모든 금고가 열렸어요!', 'good'), h('div', { class: 'ml-now ml-cnt' }, cnt(q))); if (old && !old.end) vib([40, 40, 40]); return; }
          if (!q.bx) { put(el, big('내가 열 금고는 다 열었어요. 친구를 도와줘요!', 'good'), h('div', { class: 'ml-now ml-cnt' }, cnt(q))); return; }
          box = numBox('x의 값'); const go = () => { const a = box.get(); if (a == null) { res.textContent = 'x의 값을 숫자로 넣어 주세요.'; res.className = 'ml-res bad'; return; } send({ t: 'op', id: q.id, b: q.bx.id, x: a }); res.textContent = '돌려 보는 중…'; res.className = 'ml-res'; };
          put(el, next ? h('div', { class: 'ml-res good' }, next) : '', h('div', { class: 'ml-safe' }, h('small', null, q.bx.who + '의 금고'), h('b', null, eqText(q.bx, q.bx.c))), h('div', { class: 'ml-lab' }, '방정식을 풀어 비밀 수 x를 알아내요'), box.el, h('button', { class: 'lv-go', onclick: go }, '금고 열기'), res, h('div', { class: 'ml-now ml-cnt' }, cnt(q))); return;
        }
        put(el, big('선생님이 시작할 때까지 기다려요', 'wait'));
      },
      msg(m) { if (m.t !== 'r' || !res) return; res.className = 'ml-res ' + (m.ok ? 'good' : 'bad'); vib(m.ok ? [40, 40, 40] : 120); res.textContent = m.k === 'mk' ? '계산이 맞지 않아요. 비밀 수를 다시 차례로 계산해 봐요.' : m.ok ? (m.late ? '맞았어요! 친구가 먼저 연 금고예요. x = ' : '찰칵! 금고가 열렸어요. x = ') + mn(+m.x) : `x에 ${mn(+m.x)}${jo(m.x, '을', '를')} 넣으면 좌변은 ${mn(+m.l)}, 우변은 ${mn(+m.c)}. 두 변이 달라요.`; },
    };
    const cnt = (q) => `내가 푼 금고 ${q.cnt || 0}개 · 아직 잠긴 금고 ${q.left || 0}개`;
    return v;
  });
  M.reg('g1u3a20', {
    unit: 'g1u3', sec: 4, order: 90, page: 97, kind: 'live', title: '비밀 수 금고: 친구가 만든 방정식 풀기',
    scene: { icon: '⊠', tag: '서로 만들고 서로 풀기', html: '저마다 비밀 수를 하나 정하고, 휴대폰이 시키는 대로 곱하고 더해요. 계산한 값만 금고 문에 적혀요. 이제 친구의 금고에 적힌 <b>방정식</b>을 풀면 비밀 수를 알아낼 수 있어요.', q: '친구는 곱한 다음 더했어요. 비밀 수로 돌아가려면 무엇부터 해야 할까?' },
    concept: '<ul><li>아직 모르는 수를 x로 놓으면 비밀 수의 계산을 <b>방정식</b>으로 나타낼 수 있어요. 예) 3x + 5 = 17</li><li>등식의 성질이나 이항을 이용하여 x = (수) 꼴로 바꾸면 해를 구할 수 있어요. 3x = 12, x = 4</li><li>구한 값을 방정식의 x에 넣었을 때 좌변과 우변이 같으면 그 값이 해예요.</li></ul>',
    notes: { ask: ['3x + 5 = 17에서 5를 먼저 옮기는 까닭은 무엇인가요?', '괄호가 있는 방정식은 어떤 순서로 풀었나요?'], err: ['이항할 때 부호를 바꾸지 않기', '3x = 12에서 양변을 3으로 나누지 않고 3을 빼기'], min: 15 },
    mount(el) {
      const st = { ph: 'wait', lv: 0, cur: 0, id: '', rules: new Map(), boxes: [], task: new Map(), cnt: new Map(), sol: new Map(), fin: false, t0: 0 };
      const NAMES = ['여우', '부엉이', '고래', '거북이', '다람쥐', '펭귄'];
      const lo = () => (st.cur === 2 ? -9 : 1), left = () => st.boxes.filter((b) => !b.open).length, bx = (id) => st.boxes.find((b) => b.id === id);
      const giveRule = (cid) => { if (!st.rules.has(cid)) st.rules.set(cid, mkRule(st.cur)); };
      const R = room(el, {
        app: 'g1safe', title: '비밀 수 금고', reset: () => { st.ph = 'wait'; st.boxes = []; st.task.clear(); st.rules.clear(); }, draw: () => draw(),
        join: (cid) => { if (st.ph === 'make') giveRule(cid); if (st.ph === 'open') fill(); }, drop: (cid) => { st.task.delete(cid); if (st.ph === 'open') fill(); },
        pack(cid) {
          const o = { ph: st.ph, id: st.id };
          if (st.ph === 'make') { giveRule(cid); const b = st.boxes.find((q) => q.cid === cid); Object.assign(o, { r: st.rules.get(cid), lo: lo(), hi: 9 }); if (b) { o.box = 1; o.c = b.c; } }
          if (st.ph === 'open') { const b = bx(st.task.get(cid)); o.cnt = st.cnt.get(cid) || 0; o.left = left(); o.end = st.fin; if (b) o.bx = { id: b.id, a: b.a, b: b.b, ty: b.ty, c: b.c, who: b.who }; }
          return o;
        },
        msg(c, m) {
          if (m.id !== st.id) return;
          if (m.t === 'mk' && st.ph === 'make') {
            const r = st.rules.get(c.cid), x = int(m.x, lo(), 9); if (!r || x == null || st.boxes.some((b) => b.cid === c.cid)) return;
            if (+m.r !== fx(r, x)) return R.tell(c.cid, { t: 'r', k: 'mk', ok: 0 });
            st.boxes.push(Object.assign({ id: 'b' + st.boxes.length, cid: c.cid, who: nameOf(c), x, c: fx(r, x), open: false }, r)); R.sync(); draw();
          } else if (m.t === 'op' && st.ph === 'open') {
            const b = bx(m.b), x = +m.x; if (!b || st.task.get(c.cid) !== b.id || !Number.isFinite(x) || Math.abs(x) > 9999) return;
            if (x !== b.x) return R.tell(c.cid, { t: 'r', k: 'op', ok: 0, x, l: +fx(b, x).toFixed(3), c: b.c });
            R.tell(c.cid, { t: 'r', k: 'op', ok: 1, x, late: b.open ? 1 : 0 }); b.open = true; st.cnt.set(c.cid, (st.cnt.get(c.cid) || 0) + 1);
            if (!st.sol.has(c.cid)) st.sol.set(c.cid, new Set()); st.sol.get(c.cid).add(b.id); st.task.delete(c.cid);
            if (!left() && !st.fin) { st.fin = true; M.cheer('모든 금고가 열렸어요!'); rec({ type: '비밀 수 금고', title: '1학년 Ⅲ 비밀 수 금고', summary: `금고 ${st.boxes.length}개 · ` + fmtT((performance.now() - st.t0) / 1000) }); }
            fill(); R.sync(); draw();
          }
        },
      },
      h('div', { class: 'lh-row' }, M.seg([{ label: '3x + 5 꼴', value: 0 }, { label: '3(x + 5) 꼴', value: 1 }, { label: '음수까지', value: 2 }], 0, (v) => (st.lv = v)), M.btn('① 비밀 수 정하기', () => make(), 'primary'), M.btn('② 금고 열기 시작', () => start(), 'primary')),
      h('p', { class: 'lh-p' }, '금고가 모자라면 동물 친구의 금고로 채워요. 자기 금고는 친구가 열어 줘요. 혼자 할 때는 자기 금고까지 직접 열어요.'));
      const info = h('div', { class: 'lh-info' }), grid = h('div', { class: 'ml-safes' }); put(el, info, grid);
      /* 할 일이 없는 학생에게 아직 잠긴 금고를 하나씩 */
      function fill() {
        const on = R.ids(); on.forEach((cid) => { if (bx(st.task.get(cid))) return; const done = st.sol.get(cid) || new Set(), c = st.boxes.filter((b) => !b.open && !done.has(b.id) && (b.cid !== cid || on.length < 2)); if (!c.length) { st.task.delete(cid); return; } const load = (b) => [...st.task.values()].filter((i) => i === b.id).length; st.task.set(cid, least(c, load).id); });
      }
      function make() { if (!R.ids().length) return R.say('먼저 휴대폰으로 들어와요.'); R.say(''); st.id = 'k' + Date.now().toString(36); st.ph = 'make'; st.cur = st.lv; st.rules.clear(); st.boxes = []; st.task.clear(); st.cnt.clear(); st.sol.clear(); st.fin = false; R.sync(); draw(); }
      function start() {
        if (st.ph !== 'make') return R.say(st.ph === 'wait' ? '먼저 [비밀 수 정하기]를 눌러요.' : '이미 금고를 열고 있어요.'); if (!R.ids().length) return R.say('먼저 휴대폰으로 들어와요.'); R.say('');
        const need = Math.max(4, R.ids().length); let k = 0; while (st.boxes.length < need) { const r = mkRule(st.cur), x = M.rand(lo(), 9); st.boxes.push(Object.assign({ id: 'b' + st.boxes.length, cid: '', who: NAMES[k % 6] + (k > 5 ? ' ' + (Math.floor(k / 6) + 1) : ''), x, c: fx(r, x), open: false }, r)); k++; }
        st.ph = 'open'; st.t0 = performance.now(); fill(); R.sync(); draw();
      }
      function draw() {
        info.textContent = st.ph === 'wait' ? `접속 ${R.api.on.length}명 · [비밀 수 정하기]를 눌러 시작해요.` : st.ph === 'make' ? `금고를 잠근 학생 ${st.boxes.filter((b) => R.on(b.cid)).length} / ${R.api.on.length}명 · 다 잠그면 [금고 열기 시작]을 눌러요.` : `열린 금고 ${st.boxes.length - left()} / ${st.boxes.length}개`;
        M.clear(grid); st.boxes.forEach((b) => put(grid, h('div', { class: 'ml-safe' + (b.open ? ' open' : '') }, h('small', null, b.who + '의 금고'), h('b', null, eqText(b, b.c)), h('span', { class: 'ml-dial' }, b.open ? 'x = ' + mn(b.x) : '?'))));
      }
      draw(); return () => R.api.close();
    },
  });

  /* ================= Ⅳ. 별자리 켜기 ================= */
  const PICS = [
    { n: '돛단배', p: [[-5, -1], [-3, -4], [3, -4], [5, -1], [0, -1], [0, 5], [4, 0], [0, 0], [-1, 4], [-4, 0], [-1, 0]], l: [[0, 1, 2, 3, 4, 0], [5, 6, 7, 5], [7, 4], [8, 9, 10, 8]] },
    { n: '물고기', p: [[-5, 0], [-2, 3], [2, 2], [3, 0], [6, 3], [5, 0], [6, -3], [2, -2], [-2, -3], [-3, 1]], l: [[0, 1, 2, 3, 4, 5, 6, 3, 7, 8, 0]] },
    { n: '집', p: [[-4, -5], [-4, 1], [-6, 1], [0, 6], [6, 1], [4, 1], [4, -5], [1, -5], [1, -2], [-1, -2], [-1, -5]], l: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0], [1, 5]] },
    { n: '별', p: [[0, 6], [2, 2], [6, 2], [3, -1], [4, -5], [0, -3], [-4, -5], [-3, -1], [-6, 2], [-2, 2]], l: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]] },
    { n: '로켓', p: [[0, 6], [2, 3], [2, -2], [4, -5], [1, -3], [0, -6], [-1, -3], [-4, -5], [-2, -2], [-2, 3], [0, 1]], l: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0], [4, 6]] },
    { n: '고양이 얼굴', p: [[-5, 6], [-2, 3], [2, 3], [5, 6], [5, -1], [2, -5], [-2, -5], [-5, -1], [-2, 1], [2, 1], [0, -1]], l: [[0, 1, 2, 3, 4, 5, 6, 7, 0]] },
  ];
  M.g1pics = PICS;
  const cT = (x, y) => '(' + mn(x) + ', ' + mn(y) + ')';
  const quadT = (x, y) => (x && y ? '제' + (y > 0 ? (x > 0 ? 1 : 2) : x > 0 ? 4 : 3) + '사분면 위의 점이에요.' : '좌표축 위의 점이라 어느 사분면에도 속하지 않아요.');
  /* 밤하늘 좌표평면: 한 칸 U, 가운데가 원점 */
  function sky(c, Z, U, px, all) {
    const O = Z / 2, X = (x) => O + x * U, Y = (y) => O - y * U, g = c.createRadialGradient(O, O * .7, Z * .1, O, O, Z * .75); g.addColorStop(0, '#2b4a86'); g.addColorStop(1, '#0f1c3c'); c.fillStyle = g; c.fillRect(0, 0, Z, Z);
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(190,212,255,.32)'; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(X(i), 0); c.lineTo(X(i), Z); c.moveTo(0, Y(i)); c.lineTo(Z, Y(i)); c.stroke(); }
    c.strokeStyle = c.fillStyle = '#f2f6ff'; c.lineWidth = Math.max(3, Z / 220); c.beginPath(); c.moveTo(0, O); c.lineTo(Z - 9, O); c.moveTo(O, 9); c.lineTo(O, Z); c.stroke(); { const a = Z / 60; c.beginPath(); c.moveTo(Z, O); c.lineTo(Z - a * 1.6, O - a * .7); c.lineTo(Z - a * 1.6, O + a * .7); c.fill(); c.beginPath(); c.moveTo(O, 0); c.lineTo(O - a * .7, a * 1.6); c.lineTo(O + a * .7, a * 1.6); c.fill(); }
    c.fillStyle = '#fff'; c.font = '800 ' + px + 'px Pretendard, sans-serif'; c.textAlign = 'center'; for (let i = -6; i <= 6; i++) if (i && (all || i % 2 === 0)) { c.textAlign = 'center'; c.fillText(mn(i), X(i), O + px * (all ? 1.5 : 1.15)); c.textAlign = 'right'; c.fillText(mn(i), O - px * (all ? .85 : .4), Y(i) + px * .36); }
    c.textAlign = 'right'; c.fillText('O', O - px * .4, O + px * 1.15); c.font = 'italic 700 ' + px * 1.15 + 'px Georgia, serif'; c.fillText('x', Z - 6, O - 10); c.textAlign = 'left'; c.fillText('y', O + 10, px * 1.05);
    return [X, Y];
  }
  const glow = (c, x, y, r, col) => { const g = c.createRadialGradient(x, y, r * .2, x, y, r * 2.4); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.4, 0, 7); c.fill(); };
  phone('g1star', '별자리 켜기', (el, send, vib) => {
    let key = '', pt = null, q = {}, good = ''; const Z = 660, U = 660 / 13.4;
    const res = h('div', { class: 'ml-res', role: 'status' }), task = h('div', { class: 'ml-coord' }), cv = h('canvas', { class: 'lv-cv ml-tap', width: Z, height: Z }), cnt = h('div', { class: 'ml-now' });
    const go = h('button', { class: 'lv-go', onclick: () => { if (!pt || !q.pt) return; res.textContent = '별을 켜는 중…'; res.className = 'ml-res'; send({ t: 'p', id: q.id, k: q.k, x: pt[0], y: pt[1] }); } }, '이 자리에 별 켜기');
    const paint = () => { const c = cv.getContext('2d'), [X, Y] = sky(c, Z, U, 27, false); if (pt) { c.strokeStyle = '#ffe08a'; c.setLineDash([9, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(X(pt[0]), Y(0)); c.lineTo(X(pt[0]), Y(pt[1])); c.lineTo(X(0), Y(pt[1])); c.stroke(); c.setLineDash([]); glow(c, X(pt[0]), Y(pt[1]), 18, 'rgba(255,214,90,.7)'); ball(c, X(pt[0]), Y(pt[1]), 15, '#f6b52c'); } go.disabled = !pt; };
    cv.addEventListener('pointerdown', (e) => { if (!q.pt) return; const r = cv.getBoundingClientRect(), x = int(((e.clientX - r.left) / r.width * Z - Z / 2) / U, -6, 6), y = int((Z / 2 - (e.clientY - r.top) / r.height * Z) / U, -6, 6); if (x == null || y == null) return; pt = [x + 0, y + 0]; res.textContent = ''; res.className = 'ml-res'; paint(); });
    return {
      draw(n, old) {
        q = n; const k = n.id + '|' + n.k + '|' + (n.end || ''); cnt.textContent = n.pt ? `켜진 별 ${n.lit} / ${n.all}개 · 내가 켠 별 ${n.cnt}개` : ''; if (k === key && old) return; if (!old || old.id !== n.id) good = ''; key = k; pt = null; M.clear(el);
        if (n.end) { put(el, big('그림 완성! ' + n.end, 'good'), res, note('교실 화면에서 완성된 별자리를 봐요.')); vib([40, 40, 40]); return; }
        if (!n.pt) { put(el, big('선생님이 별자리를 열 때까지 기다려요', 'wait')); return; }
        res.textContent = good; res.className = 'ml-res' + (good ? ' good' : ''); good = '';
        task.replaceChildren(h('small', null, '내가 켤 별의 좌표'), h('b', null, cT(+n.pt[0], +n.pt[1]))); put(el, res, task, cv, go, cnt); paint();
      },
      msg(m) { if (m.t !== 'r') return; vib(m.ok ? [40, 40, 40] : 120); const t = m.ok ? cT(+m.x, +m.y) + (m.late ? ' 확인! ' : ' 별이 켜졌어요! ') + quadT(+m.x, +m.y) : { swap: 'x좌표와 y좌표가 서로 바뀌었어요. 가로가 먼저예요.', sx: 'x좌표의 부호를 다시 봐요. 원점의 왼쪽일까, 오른쪽일까?', sy: 'y좌표의 부호를 다시 봐요. 원점의 위쪽일까, 아래쪽일까?', sxy: '두 좌표의 부호를 모두 다시 봐요.' }[m.w] || '원점에서 가로로 x좌표만큼, 세로로 y좌표만큼 다시 세어 봐요.'; res.textContent = t; res.className = 'ml-res ' + (m.ok ? 'good' : 'bad'); if (m.ok) good = t; },
    };
  });
  M.reg('g1u4a20', {
    unit: 'g1u4', sec: 0, order: 90, page: 111, kind: 'live', title: '우리 반 별자리: 좌표를 받아 별 켜기',
    scene: { icon: '✦', tag: '함께 완성하는 그림', html: '교실 화면의 밤하늘에 별자리가 숨어 있어요. 휴대폰마다 별의 <b>좌표</b>가 하나씩 와요. 내 좌표의 자리를 찾아 별을 켜면 이웃한 별끼리 선이 이어져요.', q: '별이 몇 개 켜졌을 때 무슨 그림인지 알 수 있을까? (2, 5)와 (5, 2)를 바꾸어 켜면 그림은 어떻게 될까?' },
    concept: '<ul><li>좌표평면 위의 점 P의 위치는 순서쌍 (a, b)로 나타내고, a를 <b>x좌표</b>, b를 <b>y좌표</b>라고 해요. 순서가 다르면 다른 점이에요.</li><li>x좌표와 y좌표의 부호는 제1사분면 (+, +), 제2사분면 (−, +), 제3사분면 (−, −), 제4사분면 (+, −)이에요.</li><li>좌표축 위의 점은 어느 사분면에도 속하지 않아요. x축 위의 점은 y좌표가 0, y축 위의 점은 x좌표가 0이에요.</li></ul>',
    notes: { ask: ['좌표에 0이 있는 별은 어디에 있었나요?', '잘못 켠 별은 바른 자리와 어떤 관계가 있나요?'], err: ['(−3, 2)와 (2, −3)처럼 두 좌표의 순서를 바꾸기', '(0, 5)를 x축 위에 찍기'], min: 10 },
    mount(el) {
      const st = { k: -1, id: '', lit: new Map(), task: new Map(), miss: new Map(), cnt: new Map(), sol: new Map(), fin: false, t0: 0, seq: 0 };
      const P = () => PICS[st.k];
      const R = room(el, {
        app: 'g1star', title: '우리 반 별자리', reset: () => { st.k = -1; st.lit.clear(); st.task.clear(); st.miss.clear(); }, draw: () => draw(), join: () => fill(), drop: (cid) => { st.task.delete(cid); st.miss.delete(cid); fill(); },
        pack(cid) { if (st.k < 0) return {}; if (st.fin) return { id: st.id, end: P().n }; const t = st.task.get(cid); return t ? { id: st.id, k: t.k, pt: P().p[t.i], lit: st.lit.size, all: P().p.length, cnt: st.cnt.get(cid) || 0 } : { id: st.id }; },
        msg(c, m) {
          const t = st.task.get(c.cid); if (m.t !== 'p' || m.id !== st.id || st.fin || !t || m.k !== t.k) return; const x = int(m.x, -6, 6), y = int(m.y, -6, 6), [a, b] = P().p[t.i]; if (x == null || y == null) return;
          if (x === a && y === b) {
            R.tell(c.cid, { t: 'r', ok: 1, x: a, y: b, late: st.lit.has(t.i) ? 1 : 0 }); if (!st.lit.has(t.i)) st.lit.set(t.i, performance.now()); st.cnt.set(c.cid, (st.cnt.get(c.cid) || 0) + 1); st.miss.delete(c.cid); if (!st.sol.has(c.cid)) st.sol.set(c.cid, new Set()); st.sol.get(c.cid).add(t.i); st.task.delete(c.cid);
            if (st.lit.size === P().p.length) { st.fin = true; st.miss.clear(); M.cheer('별자리 완성! ' + P().n); rec({ type: '별자리 켜기', title: '1학년 Ⅳ 우리 반 별자리', summary: P().n + ' · ' + fmtT((performance.now() - st.t0) / 1000) }); }
            fill();
          } else { st.miss.set(c.cid, [x, y]); R.tell(c.cid, { t: 'r', ok: 0, w: x === b && y === a ? 'swap' : x === -a && y === b ? 'sx' : x === a && y === -b ? 'sy' : x === -a && y === -b ? 'sxy' : '' }); }
          R.sync(); draw();
        },
      },
      h('div', { class: 'lh-row' }, M.btn('새 별자리 열기', () => next(), 'primary'), M.btn('좌표 보이기/가리기', () => { st.lab = !st.lab; draw(); })),
      h('p', { class: 'lh-p' }, '별을 켜면 바로 다음 좌표를 받아요. 붉은 고리는 자리를 잘못 찾은 별이에요. 어디로 옮겨야 하는지 함께 말해 보세요.'));
      const cv = h('canvas', { class: 'pa-cv ml-sky', width: 860, height: 860 }), side = h('div', { class: 'ml-side' }); put(el, h('div', { class: 'ml-skyw' }, cv, side));
      function fill() {
        if (st.k < 0 || st.fin) return; R.ids().forEach((cid) => { if (st.task.has(cid)) return; const c = P().p.map((_, i) => i).filter((i) => !st.lit.has(i)); if (!c.length) return; st.task.set(cid, { i: least(c, (i) => [...st.task.values()].filter((t) => t.i === i).length), k: ++st.seq }); });
      }
      function next() { if (!R.ids().length) return R.say('먼저 휴대폰으로 들어와요.'); R.say(''); let k; do k = M.rand(0, PICS.length - 1); while (k === st.k); st.k = k; st.id = 'z' + Date.now().toString(36); st.lit.clear(); st.task.clear(); st.miss.clear(); st.cnt.clear(); st.sol.clear(); st.fin = false; st.t0 = performance.now(); fill(); R.sync(); draw(); }
      let raf = 0;
      function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); M.clear(side); if (st.k < 0) { put(side, h('div', { class: 'ml-q' }, `접속 ${R.api.on.length}명`), h('p', { class: 'lh-p' }, '[새 별자리 열기]를 누르면 휴대폰으로 좌표가 가요.')); return; } put(side, h('div', { class: 'ml-q' }, st.fin ? '완성! ' + P().n : `켜진 별 ${st.lit.size} / ${P().p.length}개`)); if (!st.fin) put(side, h('p', { class: 'lh-p' }, '무슨 그림일까요?')); const ms = [...new Set([...st.miss.values()].map((v) => cT(v[0], v[1])))]; if (ms.length) put(side, h('div', { class: 'ml-lab' }, '다시 찾는 중인 자리'), h('div', { class: 'ml-miss' }, ms.map((t) => h('span', null, t)))); }
      function paint() {
        const c = cv.getContext('2d'), now = performance.now(), Z = 860, [X, Y] = sky(c, Z, Z / 13.4, 21, true); let anim = false; if (st.k < 0) return; const p = P().p, age = (i) => (st.lit.has(i) ? Math.min(1, (now - st.lit.get(i)) / 700) : 0);
        if (st.fin) { P().l.filter((l) => l[0] === l[l.length - 1]).forEach((l) => { c.fillStyle = 'rgba(255,214,110,.2)'; c.beginPath(); l.forEach((i, k) => (k ? c.lineTo(X(p[i][0]), Y(p[i][1])) : c.moveTo(X(p[i][0]), Y(p[i][1])))); c.fill(); }); }
        P().l.forEach((l) => { for (let k = 0; k + 1 < l.length; k++) { const a = age(l[k]), b = age(l[k + 1]), t = Math.min(a, b); if (!t) continue; const [i, j] = a >= b ? [l[k], l[k + 1]] : [l[k + 1], l[k]]; c.strokeStyle = '#ffe9a8'; c.shadowColor = '#ffd45a'; c.shadowBlur = 14; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(p[i][0]), Y(p[i][1])); c.lineTo(X(p[i][0] + (p[j][0] - p[i][0]) * t), Y(p[i][1] + (p[j][1] - p[i][1]) * t)); c.stroke(); c.shadowBlur = 0; } });
        p.forEach(([x, y], i) => { const a = age(i); if (!a) return; if (a < 1) anim = true; glow(c, X(x), Y(y), 15 + 20 * (1 - a), 'rgba(255,220,110,.75)'); ball(c, X(x), Y(y), 13, '#f6b52c'); });
        if (st.lab) { const put = []; p.forEach(([x, y], i) => { if (!st.lit.has(i)) return; c.font = '800 20px Pretendard, sans-serif'; const t = cT(x, y), w = c.measureText(t).width + 12; let bx = X(x) + 16, by = Y(y) - 34; if (bx + w > Z) bx = X(x) - w - 16; if (by < 4) by = Y(y) + 14; if (put.some((r) => bx < r[0] + r[2] && r[0] < bx + w && Math.abs(by - r[1]) < 28)) by = Y(y) + 14; put.push([bx, by, w]); c.fillStyle = 'rgba(15,28,60,.86)'; c.beginPath(); c.roundRect(bx, by, w, 27, 8); c.fill(); c.fillStyle = '#ffe9a8'; c.textAlign = 'left'; c.fillText(t, bx + 6, by + 20); }); }
        st.miss.forEach(([x, y]) => { c.strokeStyle = '#ff8a80'; c.lineWidth = 5; c.beginPath(); c.arc(X(x), Y(y), 17, 0, 7); c.stroke(); });
        if (anim) raf = requestAnimationFrame(paint);
      }
      draw(); return () => { cancelAnimationFrame(raf); R.api.close(); };
    },
  });

  /* ================= Ⅴ. 세 막대 모으기 ================= */
  const triOK = (l) => { const [a, b, c] = l.slice().sort((x, y) => x - y); return a + b > c; };
  const mkTri = () => { const c = M.rand(6, 12), a = M.rand(2, c), b = M.rand(Math.max(2, c - a + 1), c); return M.shuffle([a, b, c]); };
  M.g1tri = { triOK, mkTri, paint: (cv, l) => triPaint(cv, l) };
  /* 가장 긴 막대를 바닥에 두고 나머지 둘을 양 끝에 붙인다 */
  function triPaint(cv, l) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, [a, b, d] = l.map(Number).sort((x, y) => x - y); paper(c, W, H); const px = Math.max(20, W * .06), u = Math.min((W - (a + b > d ? 170 : 90)) / d, (H - 100) / Math.max(1, a + b > d ? Math.sqrt(Math.max(0, b * b - ((b * b + d * d - a * a) / (2 * d)) ** 2)) : 1)), x0 = (W - d * u) / 2, y0 = H - 48, x1 = x0 + d * u, w = 13;
    const lab = (t, x, y) => tx(c, t + ' cm', x, y, px);
    if (a + b > d) { const x = (b * b + d * d - a * a) / (2 * d), y = Math.sqrt(Math.max(0, b * b - x * x)), ax = x0 + x * u, ay = y0 - y * u; c.fillStyle = 'rgba(154,206,255,.35)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(ax, ay); c.lineTo(x1, y0); c.fill(); stick(c, x0, y0, x1, y0, w, COL[3]); stick(c, x0, y0, ax, ay, w, COL[0]); stick(c, x1, y0, ax, ay, w, COL[1]); [[x0, y0], [x1, y0], [ax, ay]].forEach((p) => ball(c, p[0], p[1], 9, '#caa062')); lab(d, (x0 + x1) / 2, y0 + 30); const gx = (x0 + x1 + ax) / 3, gy = (y0 + y0 + ay) / 3, out = (t, bx) => { const mx = (bx + ax) / 2, my = (y0 + ay) / 2, n = Math.hypot(ax - bx, ay - y0) || 1; let nx = (ay - y0) / n, ny = (bx - ax) / n; if (nx * (mx - gx) + ny * (my - gy) < 0) { nx = -nx; ny = -ny; } const k = 14 + Math.abs(nx) * px * 1.75 + Math.abs(ny) * px * .6; lab(t, Math.max(46, Math.min(W - 46, mx + nx * k)), Math.max(16, my + ny * k)); }; out(b, x0); out(a, x1); }
    else { const flat = a + b === d, t = M.rad(flat ? 0 : 16), dy = flat ? 17 : 0; stick(c, x0, y0, x1, y0, w, COL[3]); stick(c, x0, y0 - dy, x0 + b * u * Math.cos(t), y0 - dy - b * u * Math.sin(t), w, COL[0]); stick(c, x1, y0 - dy, x1 - a * u * Math.cos(t), y0 - dy - a * u * Math.sin(t), w, COL[1]); ball(c, x0, y0, 9, '#caa062'); ball(c, x1, y0, 9, '#caa062'); lab(d, (x0 + x1) / 2, y0 + 30); lab(b, x0 + b * u / 2 - 14, y0 - dy - b * u / 2 * Math.sin(t) - 30); lab(a, x1 - a * u / 2 + 10, y0 - dy - a * u / 2 * Math.sin(t) - 30); }
  }
  phone('g1tri', '세 막대 모으기', (el, send, vib) => {
    let key = '', res = null, pic = null, A = null, B = null;
    return {
      draw(q, old) {
        const k = JSON.stringify([q.id, q.len, q.code, q.team]); if (k === key && old) return; key = k; M.clear(el);
        if (!q.len) { put(el, big('선생님이 막대를 나눠 줄 때까지 기다려요', 'wait')); return; }
        put(el, h('div', { class: 'ml-stk' }, h('small', null, '내 막대'), h('b', null, q.len + ' cm'), h('i', { style: { width: 14 + q.len * 7 + '%' } }), h('span', null, '막대 번호 ', h('b', null, String(q.code)))));
        if (q.team) { const cv = h('canvas', { class: 'ml-cv', width: 520, height: 330 }); triPaint(cv, q.team.l); put(el, big('삼각형 완성!', 'good'), cv, note('함께한 막대: ' + q.team.who.join(', ')), h('button', { class: 'lv-go ghost', onclick: () => send({ t: 'un', id: q.id }) }, '막대 다시 떼기'), note('남은 친구들이 삼각형을 못 만들면 막대를 떼어 서로 바꿔 봐요.')); if (old) vib([40, 40, 40]); return; }
        A = h('input', { class: 'lv-num', inputmode: 'numeric', maxlength: 2, placeholder: '번호', 'aria-label': '첫째 친구의 막대 번호' }); B = h('input', { class: 'lv-num', inputmode: 'numeric', maxlength: 2, placeholder: '번호', 'aria-label': '둘째 친구의 막대 번호' }); res = h('div', { class: 'ml-res', role: 'status' }); pic = h('div');
        put(el, h('div', { class: 'ml-lab' }, '함께할 두 막대의 번호를 넣어요'), h('div', { class: 'lv-two' }, A, B), h('button', { class: 'lv-go', onclick: () => { const v = [A.value, B.value].map((t) => +t.replace(/\D/g, '')); if (v.some((n) => n < 10)) { res.textContent = '두 자리 번호 두 개를 넣어 주세요.'; res.className = 'ml-res bad'; return; } M.clear(pic); res.textContent = '이어 보는 중…'; res.className = 'ml-res'; send({ t: 'try', id: q.id, v }); } }, '세 막대 이어 보기'), res, pic, note('교실을 돌아다니며 내 막대와 함께 삼각형이 될 두 막대를 찾아요. 넣기 전에 될지 안 될지 먼저 예상해 봐요.'));
      },
      msg(m) { if (m.t !== 'r' || !res) return; vib(120); res.textContent = { me: '내 막대 말고 다른 막대의 번호를 넣어요.', same: '서로 다른 두 막대의 번호를 넣어요.', no: '그 번호의 막대가 없어요.', busy: '이미 다른 삼각형에 쓰인 막대예요.', flat: '두 막대가 바닥에 납작하게 겹쳐요. 삼각형이 되지 않아요.', gap: '두 막대가 서로 닿지 않아요. 삼각형이 되지 않아요.' }[m.w] || ''; res.className = 'ml-res bad'; M.clear(pic); if (Array.isArray(m.l)) { const cv = h('canvas', { class: 'ml-cv', width: 520, height: 260 }); triPaint(cv, m.l); put(pic, cv); } },
    };
  });
  M.reg('g1u5a20', {
    unit: 'g1u5', sec: 5, order: 90, page: 168, kind: 'live', title: '세 막대 모으기: 누구와 만나야 삼각형이 될까?',
    scene: { icon: '△', tag: '세 사람 모이기', html: '휴대폰마다 길이가 다른 막대가 하나씩 와요. 세 사람이 막대의 끝과 끝을 이어 <b>삼각형</b>을 만들어요. 그런데 어떤 세 막대는 아무리 돌려도 끝이 만나지 않아요.', q: '이어 보기 전에 될지 안 될지 알 수 있을까? 실패한 세 막대에는 어떤 공통점이 있을까?' },
    concept: '<ul><li>삼각형의 세 변의 길이가 되려면 <b>가장 긴 변의 길이가 나머지 두 변의 길이의 합보다 작아야</b> 해요.</li><li>가장 긴 변의 길이가 나머지 두 변의 길이의 합과 같으면 세 점이 한 직선 위에 놓여 삼각형이 되지 않아요.</li><li>세 변의 길이가 주어지면 자와 컴퍼스로 삼각형을 하나로 작도할 수 있어요.</li></ul>',
    notes: { ask: ['짧은 두 막대를 이은 길이와 긴 막대를 비교하면 무엇을 알 수 있나요?', '마지막에 남은 막대로 삼각형을 만들 수 없을 때 어떻게 해결했나요?'], err: ['세 막대만 있으면 언제나 삼각형이 된다고 생각하기', '3 cm, 4 cm, 7 cm처럼 합이 같은 경우도 된다고 보기'], min: 15 },
    mount(el) {
      const st = { id: '', cards: [], teams: [], bad: [], fin: false, t0: 0 };
      const code = () => { const u = new Set(st.cards.map((c) => c.code)); let k; do k = M.rand(10, 99); while (u.has(k)); return k; }, add = () => mkTri().forEach((len) => st.cards.push({ len, code: code(), cid: '' }));
      const my = (cid) => st.cards.find((c) => c.cid === cid), team = (c) => st.teams.find((t) => t.includes(c)), whoC = (c) => (c.cid ? R.name(c.cid) : '선생님 막대');
      const give = (cid) => { if (!st.cards.length || my(cid)) return; let f = st.cards.filter((c) => !c.cid && !team(c)); if (!f.length) { add(); f = st.cards.slice(-3); } M.pick(f).cid = cid; };
      const R = room(el, {
        app: 'g1tri', title: '세 막대 모으기', reset: () => { st.cards = []; st.teams = []; st.bad = []; }, draw: () => draw(), join: give, drop: (cid, gone) => { const c = my(cid); if (gone && c) c.cid = ''; all(); },
        pack(cid) { const c = my(cid); if (!c) return {}; const t = team(c); return { id: st.id, len: c.len, code: c.code, team: t ? { l: t.map((x) => x.len), who: t.filter((x) => x !== c).map((x) => whoC(x) + ' ' + x.len + ' cm') } : null }; },
        msg(c, m) {
          const me = my(c.cid); if (m.id !== st.id || !me) return; const no = (w, l) => R.tell(c.cid, { t: 'r', w, l });
          if (m.t === 'un') { st.teams = st.teams.filter((t) => !t.includes(me)); st.fin = false; R.sync(); draw(); return; }
          if (m.t !== 'try' || team(me) || !Array.isArray(m.v)) return; const [a, b] = m.v.slice(0, 2).map((v) => st.cards.find((x) => x.code === +v));
          if (+m.v[0] === me.code || +m.v[1] === me.code ) return no('me'); if (a && a === b) return no('same'); if (!a || !b) return no('no'); if (team(a) || team(b)) return no('busy');
          const l = [me.len, a.len, b.len].sort((x, y) => x - y);
          if (!triOK(l)) { const k = l.join(); st.bad = [l].concat(st.bad.filter((x) => x.join() !== k)).slice(0, 8); draw(); return no(l[0] + l[1] === l[2] ? 'flat' : 'gap', l); }
          st.teams.push([me, a, b]); R.sync(); draw(); all();
        },
      },
      h('div', { class: 'lh-row' }, M.btn('막대 나눠 주기', () => deal(), 'primary'), M.btn('규칙 확인', () => { st.rule = !st.rule; draw(); })),
      h('p', { class: 'lh-p' }, '막대가 모자라면 선생님 막대가 이 화면에 떠요. 화면에 뜬 번호를 휴대폰에 넣어 함께 쓸 수 있어요.'));
      const info = h('div', { class: 'lh-info' }), rule = h('div'), tch = h('div', { class: 'ml-tch' }), okG = h('div', { class: 'ml-grid sm' }), badG = h('div', { class: 'ml-grid sm' }), okT = h('div', { class: 'lh-sub' }, '삼각형이 된 세 막대'), badT = h('div', { class: 'lh-sub' }, '삼각형이 되지 않은 세 막대'); put(el, info, rule, tch, okT, okG, badT, badG);
      function deal() { const ids = M.shuffle(R.ids()); if (!ids.length) return R.say('먼저 휴대폰으로 들어와요.'); R.say(''); st.id = 't' + Date.now().toString(36); st.cards = []; st.teams = []; st.bad = []; st.fin = false; st.rule = false; st.t0 = performance.now(); const n = Math.max(2, Math.ceil(ids.length / 3)); for (let i = 0; i < n; i++) add(); st.cards = M.shuffle(st.cards); ids.forEach((id, i) => (st.cards[i].cid = id)); R.sync(); draw(); }
      function all() { const c = st.cards.filter((x) => R.on(x.cid)); if (st.fin || !c.length || !c.every(team)) return; st.fin = true; M.cheer('모두 삼각형을 만들었어요!'); rec({ type: '세 막대 모으기', title: '1학년 Ⅴ 세 막대 모으기', summary: `삼각형 ${st.teams.length}개 · ` + fmtT((performance.now() - st.t0) / 1000) }); }
      const pics = (box, list, cls) => { M.clear(box); list.forEach((t) => { const cv = h('canvas', { width: 420, height: 270 }); triPaint(cv, t.l); put(box, h('div', { class: 'ml-g ' + cls }, cv, t.w ? h('small', null, t.w) : null)); }); };
      function draw() {
        const c = st.cards.filter((x) => R.on(x.cid)); info.textContent = st.cards.length ? `삼각형에 들어간 학생 ${c.filter(team).length} / ${c.length}명 · 만든 삼각형 ${st.teams.length}개` : `접속 ${R.api.on.length}명 · [막대 나눠 주기]를 눌러 시작해요.`;
        M.clear(rule); if (st.rule) put(rule, M.info('가장 긴 막대의 길이가 나머지 두 막대의 길이의 <b>합보다 작을 때만</b> 삼각형이 돼요. 합과 같으면 납작하게 겹치고, 합보다 크면 두 막대가 닿지 않아요.'));
        M.clear(tch); const f = st.cards.filter((x) => !x.cid && !team(x)); if (f.length) put(tch, h('span', null, '선생님 막대'), f.map((x) => h('div', { class: 'ml-tc' }, h('b', null, x.len + ' cm'), h('small', null, '번호 ' + x.code))));
        okT.hidden = !st.teams.length; badT.hidden = !st.bad.length; pics(okG, st.teams.map((t) => ({ l: t.map((x) => x.len), w: t.map(whoC).join(' · ') })), 'ok'); pics(badG, st.bad.map((l) => ({ l })), 'no');
      }
      draw(); return () => R.api.close();
    },
  });

  /* ================= Ⅵ. 외각을 모아 다각형 닫기 ================= */
  const MIS6 = [
    { t: '외각을 모아 다각형을 닫아요', ok: () => true },
    { t: '외각의 크기가 모두 같은 다각형을 만들어요', ok: (a) => a.every((x) => x === a[0]) },
    { t: '외각의 크기가 모두 다른 다각형을 만들어요', ok: (a) => new Set(a).size === a.length },
    { t: '한 내각의 크기가 50°인 다각형을 만들어요', ok: (a) => a.includes(130) },
    { t: '한 외각의 크기가 90°인 다각형을 만들어요', ok: (a) => a.includes(90) },
  ];
  const sum = (a) => a.reduce((x, y) => x + y, 0), PN = { 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형' };
  /* 모든 변이 한 원에 접하는 다각형: 외각의 합이 360°이면 언제나 닫힌다. k=0이면 외각이 한 점에 모인다 */
  function polyPts(a) { let T = 0; return a.map((x) => { const m = M.rad(T + x / 2 - 90), r = 1 / Math.cos(M.rad(x / 2)); T += x; return [r * Math.cos(m), r * Math.sin(m)]; }); }
  M.g1ext = { polyPts, MIS6 };
  function extPaint(cv, a, k, ok) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, S = sum(a), T = [0]; a.forEach((x) => T.push(T[T.length - 1] + x)); paper(c, W, H); let P = a.map(() => [W / 2, H / 2]), R = Math.min(W, H) * .36;
    if (k > 0) { const p = polyPts(a), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), w = Math.max(...xs) - Math.min(...xs), hh = Math.max(...ys) - Math.min(...ys), z = Math.min((W - 150) / w, (H - 150) / hh) * k, mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2; P = p.map(([x, y]) => [W / 2 + (x - mx) * z, H / 2 - (y - my) * z]); R += (44 - R) * k;
      c.fillStyle = 'rgba(13,30,53,.2)'; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0] + 4, q[1] + 9) : c.moveTo(q[0] + 4, q[1] + 9))); c.fill(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fbe3b4'); g.addColorStop(1, '#e2a95a'); c.fillStyle = g; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.strokeStyle = '#7c4d20'; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); }
    else { c.strokeStyle = '#afceea'; c.lineWidth = 3; c.setLineDash([7, 7]); c.beginPath(); c.arc(W / 2, H / 2, R, 0, 7); c.stroke(); c.setLineDash([]); }
    a.forEach((x, i) => { const [px, py] = P[i], t0 = -M.rad(T[i]), t1 = -M.rad(T[i + 1]), over = T[i + 1] > 360 && k === 0, col = over ? RED : COL[i % 6], g = c.createRadialGradient(px, py, 2, px, py, R); g.addColorStop(0, M.mixColor(col, '#ffffff', .6)); g.addColorStop(1, col);
      if (k > 0) { c.strokeStyle = '#7c4d20'; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(t0) * (R + 12), py + Math.sin(t0) * (R + 12)); c.stroke(); c.setLineDash([]); }
      c.globalAlpha = over ? .78 : 1; c.fillStyle = g; c.beginPath(); c.moveTo(px, py); c.arc(px, py, R * (over ? .86 : 1), t0, t1, true); c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.stroke();
      const m = (t0 + t1) / 2, d = over ? R * .56 : k > .5 ? R + 30 : R + 26; if (k < .05 || k > .9) tx(c, x + '°', Math.max(28, Math.min(W - 28, px + Math.cos(m) * d)), Math.max(16, Math.min(H - 16, py + Math.sin(m) * d)), 22, M.mixColor(col, '#000000', .35)); });
  }
  phone('g1ext', '외각을 모아 다각형 닫기', (el, send, vib) => {
    let key = '', loc = {}, tm = 0, q = {}; const pal = h('div', { class: 'ml-now' });
    const push = () => { clearTimeout(tm); tm = setTimeout(() => Object.entries(loc).forEach(([i, a]) => send({ t: 'a', id: q.id, i: +i, a })), 160); };
    const palT = () => { pal.textContent = q.pal && q.pal.length ? '친구들의 외각: ' + q.pal.map((a) => a + '°').join(', ') : ''; };
    return {
      draw(n, old) {
        q = n; palT(); const k = JSON.stringify([n.id, n.ok, (n.mine || []).map((m) => m.i)]); if (k === key && old) { n.mine && n.mine.forEach((m) => { if (loc[m.i] == null) loc[m.i] = m.a; }); return; } key = k; loc = {}; M.clear(el);
        if (!n.mine) { put(el, big('선생님이 모둠을 만들 때까지 기다려요', 'wait')); return; }
        put(el, h('div', { class: 'lv-eqbox' }, n.no + '모둠의 임무', h('br'), h('b', { class: 'ml-ms' }, n.ms)));
        if (n.ok) { const a = n.all.map(Number), cv = h('canvas', { class: 'ml-cv', width: 520, height: 440 }); extPaint(cv, a, 1, true); put(el, big('다각형이 닫혔어요!', 'good'), cv, h('div', { class: 'ml-eq sm' }, a.map((x) => x + '°').join(' + ') + ' = 360°')); if (old) vib([40, 40, 40]); return; }
        n.mine.forEach((m) => { loc[m.i] = m.a; const cv = h('canvas', { class: 'ml-cv', width: 520, height: 210 }), out = h('div', { class: 'ml-ang' }), rg = h('input', { type: 'range', min: 10, max: 150, step: 1, value: m.a, 'aria-label': '외각의 크기' });
          const set = (v, s0) => { v = Math.max(10, Math.min(150, Math.round(v))); loc[m.i] = v; rg.value = v; put(M.clear(out), h('b', { style: { color: COL[m.i % 6] } }, '외각 ' + v + '°'), h('span', null, '내각 ' + (180 - v) + '°')); angPaint(cv, v, COL[m.i % 6]); if (s0) push(); };
          rg.addEventListener('input', () => set(+rg.value, 1)); set(m.a, 0);
          put(el, h('div', { class: 'ml-ctl' }, out, cv, rg, h('div', { class: 'ml-pm' }, [-10, -1, 1, 10].map((d) => h('button', { onclick: () => set(loc[m.i] + d, 1) }, (d > 0 ? '+' : '−') + Math.abs(d)))))); });
        put(el, pal, note((PN[n.k] || '다각형') + '의 외각 ' + n.k + '개를 나누어 맡았어요. 틈이 있는지, 겹치는지는 교실 화면에서 확인해요.'));
      },
      stop() { clearTimeout(tm); },
    };
  });
  function angPaint(cv, v, col) { const c = cv.getContext('2d'), W = cv.width, H = cv.height, x = W * .5, y = H - 46, t = M.rad(v), r = 62; paper(c, W, H); c.fillStyle = '#f3ddb1'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r * .72, Math.PI, 2 * Math.PI - t); c.fill(); const g = c.createRadialGradient(x, y, 3, x, y, r); g.addColorStop(0, M.mixColor(col, '#ffffff', .6)); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, 0, -t, true); c.fill(); c.setLineDash([9, 8]); c.strokeStyle = '#a07a48'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(W - 30, y); c.stroke(); c.setLineDash([]); stick(c, 40, y, x, y, 11, '#c98d4a'); const m = 118; stick(c, x, y, x + Math.cos(t) * m, y - Math.sin(t) * m, 11, '#c98d4a'); ball(c, x, y, 9, '#7c4d20'); }
  M.reg('g1u6a20', {
    unit: 'g1u6', sec: 2, order: 90, page: 192, kind: 'live', title: '외각 모으기: 한 바퀴를 딱 맞게 채워라',
    scene: { icon: '⬠', tag: '하나씩 맡은 외각', html: '모둠이 다각형 하나를 함께 만들어요. 한 사람이 <b>외각</b>을 하나씩 맡아 휴대폰으로 크기를 정해요. 모둠의 외각을 한 점에 모았을 때 틈도 없고 겹치지도 않으면 다각형이 닫혀요.', q: '내 외각을 크게 하면 친구들의 외각은 어떻게 해야 할까? 삼각형과 육각형은 외각의 크기의 합이 다를까?' },
    concept: '<ul><li>다각형의 한 꼭짓점에서 내각과 외각의 크기의 합은 180°예요.</li><li><b>n각형의 외각의 크기의 합은 언제나 360°</b>예요. 변이 많아져도 합은 변하지 않아요.</li><li>정n각형은 외각의 크기가 모두 같으므로 한 외각의 크기는 360° ÷ n이에요. 예) 정오각형 72°</li></ul>',
    notes: { ask: ['다각형이 닫혔을 때 외각의 크기를 모두 더하면 몇 도인가요?', '외각의 크기를 모두 같게 한다면, 사각형에서 오각형으로 바꿀 때 한 외각의 크기는 커질까요, 작아질까요?'], err: ['변의 개수가 많을수록 외각의 크기의 합도 커진다고 생각하기', '내각의 크기를 외각의 크기로 잘못 읽기'], min: 12 },
    mount(el) {
      const T = squads(), st = { k: 4, mi: 0, id: '', t0: 0, fin: false }, an = new Map(), arr = (g) => g.items.map((x) => x.a);
      const R = room(el, {
        app: 'g1ext', title: '외각 모으기', join: T.join, drop: (c, g) => { T.drop(c, g); all(); }, reset: () => { T.gs = []; }, draw: () => draw(),
        pack(cid) { const g = T.of(cid); if (!g) return {}; const me = T.mine(g, cid); return { id: st.id, no: g.no, k: g.items.length, ms: MIS6[st.mi].t, ok: g.ok, all: g.ok ? arr(g) : null, mine: me.map((i) => ({ i, a: g.items[i].a })), pal: g.items.filter((_, i) => !me.includes(i)).map((x) => x.a) }; },
        msg(c, m) {
          const g = T.of(c.cid), i = m.i | 0, a = int(m.a, 10, 150); if (m.t !== 'a' || m.id !== st.id || !g || g.ok || a == null || !T.mine(g, c.cid).includes(i) || g.items[i].a === a) return;
          g.items[i].a = a; clearTimeout(g.tm); g.tm = setTimeout(() => judge(g), 900); R.sync(); draw();
        },
      },
      h('div', { class: 'lh-row' }, M.seg([3, 4, 5, 6].map((v) => ({ label: PN[v], value: v })), 4, (v) => (st.k = v)), M.btn('모둠 만들기', () => group(), 'primary')),
      h('div', { class: 'lh-row' }, (st.sel = h('select', { class: 'lh-sel ml-sel', 'aria-label': '임무', onchange: (e) => { st.mi = +e.target.value; if (T.gs.length) round(); } }, MIS6.map((m, i) => h('option', { value: i }, i + 1 + '. ' + m.t)))), M.btn('다음 임무', () => { st.mi = (st.mi + 1) % MIS6.length; st.sel.value = st.mi; if (T.gs.length) round(); else draw(); })),
      h('p', { class: 'lh-p' }, '사람이 모자란 모둠에서는 한 사람이 외각을 두 개 이상 맡아요.'));
      const q = h('div', { class: 'ml-q' }), grid = h('div', { class: 'ml-grid' }), tip = h('div'); put(el, q, grid, tip); let raf = 0;
      const seed = () => { for (;;) { const a = Array.from({ length: st.k }, () => M.rand(3, 13) * 10); if (Math.abs(sum(a) - 360) >= 30 && sum(a) < 620) return a; } };
      function group() { const ids = R.ids(); if (!ids.length) return R.say('먼저 휴대폰으로 들어와요.'); T.make(ids, st.k, (g) => { g.items = seed().map((a) => ({ a, own: null })); }); round(); }
      function round() { R.say(''); st.id = 'e' + Date.now().toString(36); st.t0 = performance.now(); st.fin = false; an.clear(); T.gs.forEach((g) => { clearTimeout(g.tm); st.k0 = st.k; st.k = g.items.length; const a = seed(); st.k = st.k0; g.items.forEach((x, i) => (x.a = a[i])); g.ok = false; g.rank = 0; }); R.sync(); draw(); }
      function judge(g) { const a = arr(g); if (g.ok || !T.gs.includes(g) || sum(a) !== 360 || !MIS6[st.mi].ok(a)) return; g.ok = true; g.rank = T.gs.filter((x) => x.ok).length; g.t = (performance.now() - st.t0) / 1000; an.set(g.no, performance.now()); R.sync(); draw(); all(); }
      function all() { if (st.fin || !T.gs.length || !T.gs.every((g) => g.ok)) return; st.fin = true; draw(); M.cheer('모든 다각형이 닫혔어요!'); rec({ type: '외각 모으기', title: '1학년 Ⅵ 외각 모으기', summary: `"${MIS6[st.mi].t}" ${T.gs.length}모둠 · ` + fmtT((performance.now() - st.t0) / 1000) }); }
      function draw() {
        q.textContent = T.gs.length ? MIS6[st.mi].t : `접속 ${R.api.on.length}명 · 다각형을 고르고 [모둠 만들기]를 눌러요.`;
        while (grid.children.length > T.gs.length) grid.lastChild.remove(); while (grid.children.length < T.gs.length) put(grid, h('div', null, h('div', { class: 'ml-gh' }), h('canvas', { width: 460, height: 380 }), h('div', { class: 'ml-now' }), h('small')));
        T.gs.forEach((g, i) => { const d = grid.children[i], a = arr(g), S = sum(a), D = 360 - S; d.className = 'ml-g' + (g.ok ? ' ok' : ''); put(M.clear(d.children[0]), h('b', null, g.no + '모둠'), h('span', null, g.ok ? g.rank + '등 · ' + fmtT(g.t) : D > 0 ? '틈이 있어요' : D < 0 ? '겹쳤어요' : '임무를 확인해요')); d.children[2].textContent = '외각의 크기의 합 ' + S + '°'; d.children[3].textContent = g.items.map((x) => R.name(x.own)).filter((n, j, l) => l.indexOf(n) === j).join(' · '); });
        M.clear(tip); if (st.fin) put(tip, M.info('모둠마다 고른 각은 달라도 외각의 크기의 합은 모두 <b>360°</b>예요. 다각형을 한 점으로 줄여 간다고 생각하면 외각들이 한 바퀴를 채워요.'));
        cancelAnimationFrame(raf); raf = requestAnimationFrame(paint);
      }
      function paint() { let more = false; T.gs.forEach((g, i) => { const d = grid.children[i]; if (!d) return; const t = an.has(g.no) ? Math.min(1, Math.max(0, performance.now() - an.get(g.no) - 500) / 1400) : 0; if (g.ok && t < 1) more = true; extPaint(d.children[1], arr(g), g.ok ? t * t * (3 - 2 * t) : 0, g.ok); }); if (more) raf = requestAnimationFrame(paint); }
      draw(); return () => { cancelAnimationFrame(raf); T.gs.forEach((g) => clearTimeout(g.tm)); R.api.close(); };
    },
  });

  /* ================= Ⅶ. 숨은 입체도형 찾기 ================= */
  /* k: 기둥 p, 뿔 y, 뿔대 f, 원기둥 C, 원뿔 K, 원뿔대 F, 구 S / m: 밑면의 변의 개수 */
  const SOL = [['삼각기둥', 'p', 3], ['사각기둥', 'p', 4], ['육각기둥', 'p', 6], ['삼각뿔', 'y', 3], ['사각뿔', 'y', 4], ['오각뿔', 'y', 5], ['삼각뿔대', 'f', 3], ['사각뿔대', 'f', 4], ['원기둥', 'C', 0], ['원뿔', 'K', 0], ['원뿔대', 'F', 0], ['구', 'S', 0]].map(([n, k, m]) => ({ n, k, m, F: m ? (k === 'y' ? m + 1 : m + 2) : 0, V: m ? (k === 'y' ? m + 1 : 2 * m) : 0, E: m ? (k === 'y' ? 2 * m : 3 * m) : 0 }));
  const LET = 'ABCDEFGHIJKL';
  const QS = [
    ['회전체인가요?', (o) => !o.m], ['밑면이 2개인가요?', (o) => 'pfCF'.includes(o.k)], ['두 밑면이 서로 합동인가요?', (o) => 'pC'.includes(o.k)], ['두 밑면의 크기가 서로 다른가요?', (o) => 'fF'.includes(o.k)],
    ['옆면이 모두 삼각형인가요?', (o) => o.k === 'y'], ['옆면이 모두 직사각형인가요?', (o) => o.k === 'p'], ['밑면이 삼각형인가요?', (o) => o.m === 3], ['밑면이 사각형인가요?', (o) => o.m === 4], ['밑면이 원인가요?', (o) => 'CKF'.includes(o.k)],
    ['오면체인가요?', (o) => o.F === 5], ['육면체인가요?', (o) => o.F === 6], ['꼭짓점이 6개인 다면체인가요?', (o) => o.V === 6], ['모서리가 12개인 다면체인가요?', (o) => o.E === 12],
    ['회전축을 포함하는 평면으로 자른 단면이 이등변삼각형인 회전체인가요?', (o) => o.k === 'K'], ['어떤 평면으로 잘라도 단면이 원인가요?', (o) => o.k === 'S'],
  ];
  M.g1solid = { SOL, QS };
  function solidSVG(i) {
    const o = SOL[i], v = s('svg', { viewBox: '0 0 160 150', class: 'ml-solid', role: 'img', 'aria-label': '입체도형 ' + LET[i] }), col = o.m ? '#e2a04c' : '#5a9bd8', dk = o.m ? '#6f4115' : '#1d4a78'; M.d3.ensure();
    const E = (cx, cy, rx, ry, f, ex) => s('ellipse', Object.assign({ cx, cy, rx, ry, fill: f, stroke: dk, 'stroke-width': 2 }, ex || {}));
    put(v, M.d3.shadow(82, 134, 52, 8, .28));
    if (o.k === 'S') { put(v, s('circle', { cx: 80, cy: 78, r: 52, fill: M.d3.ball(col), stroke: dk, 'stroke-width': 2, 'data-d3': 1 }), s('path', { d: 'M28,78A52,14 0 0 0 132,78', fill: 'none', stroke: dk, 'stroke-width': 2 }), s('path', { d: 'M28,78A52,14 0 0 1 132,78', fill: 'none', stroke: dk, 'stroke-width': 1.6, 'stroke-dasharray': '5 5', opacity: .6 })); return v; }
    if (!o.m) { const r1 = 46, r0 = o.k === 'C' ? 46 : o.k === 'F' ? 26 : 0, y0 = 26, y1 = 122; put(v, s('path', { d: `M${80 - r1},${y1}L${80 - r0},${y0}${r0 ? `L${80 + r0},${y0}` : ''}L${80 + r1},${y1}A${r1},13 0 0 1 ${80 - r1},${y1}Z`, fill: M.d3.cyl(col), stroke: dk, 'stroke-width': 2, 'stroke-linejoin': 'round' }), s('path', { d: `M${80 - r1},${y1}A${r1},13 0 0 1 ${80 + r1},${y1}`, fill: 'none', stroke: dk, 'stroke-width': 1.6, 'stroke-dasharray': '5 5', opacity: .6 })); if (r0) put(v, E(80, y0, r0, r0 * .28, M.mixColor(col, '#ffffff', .45))); return v; }
    const m = o.m, r1 = 1, r0 = o.k === 'p' ? 1 : o.k === 'f' ? .55 : 0, ph = { 3: 25, 4: 28, 5: 12, 6: 14 }[m], ti = M.rad(22), hh = 1.62, V = [];
    const pt = (r, y, j) => { const a = M.rad(ph + j * 360 / m); return [r * Math.cos(a), y, r * Math.sin(a)]; };
    for (let j = 0; j < m; j++) V.push(pt(r1, -hh / 2, j)); if (r0) for (let j = 0; j < m; j++) V.push(pt(r0, hh / 2, j)); else V.push([0, hh / 2, 0]);
    const Fc = [Array.from({ length: m }, (_, j) => j)]; if (r0) Fc.push(Array.from({ length: m }, (_, j) => m + j)); for (let j = 0; j < m; j++) { const n = (j + 1) % m; Fc.push(r0 ? [j, n, m + n, m + j] : [j, n, m]); }
    const pr = V.map(([x, y, z]) => [x, y * Math.cos(ti) + -z * Math.sin(ti), y * Math.sin(ti) + z * Math.cos(ti)]), q = pr.map(([x, y]) => [80 + x * 54, 78 - y * 54]), ce = [0, 0, 0];
    pr.forEach((p) => p.forEach((t, k) => (ce[k] += t / pr.length)));
    const nor = (f) => { const [a, b, c] = f.map((k) => pr[k]), u = b.map((t, k) => t - a[k]), w = c.map((t, k) => t - a[k]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (n.reduce((t, x, k) => t + x * (a[k] - ce[k]), 0) < 0) n = n.map((x) => -x); const l = Math.hypot(...n); return n.map((x) => x / l); };
    const vis = new Set(), all = new Set(), eg = (f) => f.map((a, k) => [a, f[(k + 1) % f.length]].sort((x, y) => x - y).join()); Fc.forEach((f) => eg(f).forEach((e) => all.add(e)));
    Fc.forEach((f) => { const n = nor(f); if (n[2] <= 0) return; eg(f).forEach((e) => vis.add(e)); const li = -.45 * n[0] + .75 * n[1] + .45 * n[2]; put(v, s('path', { d: 'M' + f.map((k) => q[k].map((t) => t.toFixed(1)).join()).join('L') + 'Z', fill: M.mixColor(col, li > .35 ? '#ffffff' : '#000000', li > .35 ? Math.min(.6, li * .6) : Math.min(.34, (.35 - li) * .5)), stroke: dk, 'stroke-width': 2, 'stroke-linejoin': 'round' })); });
    all.forEach((e) => { if (vis.has(e)) return; const [a, b] = e.split(',').map((k) => q[k]); put(v, s('path', { d: `M${a.join()}L${b.join()}`, stroke: dk, 'stroke-width': 1.6, 'stroke-dasharray': '5 5', opacity: .6, fill: 'none' })); });
    return v;
  }
  phone('g1who', '숨은 입체도형 찾기', (el, send, vib) => {
    let key = '', cut = new Set(), res = null;
    return {
      draw(q, old) {
        const k = JSON.stringify([q.id, q.ph, q.rd, q.v, q.sent, q.ok]); if (k === key && old) return; const same = old && old.rd === q.rd && old.id === q.id && old.ph === q.ph; key = k; if (!same) cut = new Set(q.sent || []); M.clear(el); res = h('div', { class: 'ml-res', role: 'status' });
        const lett = (a) => a.map((i) => LET[+i]).join(', '), card = (i, ex, cls) => h(ex ? 'button' : 'div', Object.assign({ class: 'ml-sc ' + (cls || '') }, ex || {}), solidSVG(i), h('b', null, LET[i]));
        if (q.ph === 'vote') {
          if (q.last) put(el, h('div', { class: 'ml-res ' + (q.last.ok ? 'good' : 'bad') }, q.last.none ? '앞 질문에서는 답을 보내지 않았어요.' : q.last.ok ? '앞 질문에서 바르게 걸러 냈어요!' : (q.last.miss.length ? '빼야 했던 도형: ' + lett(q.last.miss) + '. ' : '') + (q.last.over.length ? '남겨야 했던 도형: ' + lett(q.last.over) + '.' : '')));
          put(el, h('div', { class: 'ml-lab' }, '어떤 질문을 하면 좋을까요? 하나를 골라요'), h('div', { class: 'ml-qs' }, q.qs.map((i) => h('button', { class: 'lv-c' + (q.v === i ? ' mine' : ''), 'aria-pressed': q.v === i ? 'true' : 'false', onclick: () => send({ t: 'v', id: q.id, r: q.rd, v: i }) }, QS[i] ? QS[i][0] : ''))), h('div', { class: 'ml-lab' }, '아직 남은 도형'), h('div', { class: 'ml-scs' }, q.rem.map((i) => card(+i)))); return;
        }
        if (q.ph === 'cut') {
          const go = h('button', { class: 'lv-go', onclick: () => { send({ t: 'c', id: q.id, r: q.rd, l: [...cut] }); go.textContent = '보내는 중…'; } }, q.sent ? '고쳐서 다시 보내기' : '이 도형들을 빼요');
          const cs = q.rem.map((i) => { i = +i; const b = card(i, { 'aria-pressed': cut.has(i) ? 'true' : 'false', onclick: () => { cut.has(i) ? cut.delete(i) : cut.add(i); b.classList.toggle('cut', cut.has(i)); b.setAttribute('aria-pressed', cut.has(i) ? 'true' : 'false'); } }, cut.has(i) ? 'cut' : ''); return b; });
          put(el, h('div', { class: 'lv-eqbox' }, QS[q.q] ? QS[q.q][0] : '', h('br'), h('b', null, q.a ? '예' : '아니요')), h('div', { class: 'ml-lab' }, '이제 답이 될 수 없는 도형을 모두 눌러요'), h('div', { class: 'ml-scs' }, cs), go, q.sent ? note('보냈어요. 결과가 나오기 전까지 고칠 수 있어요.') : null); if (!old || old.ph !== 'cut') vib(40); return;
        }
        if (q.ph === 'name') { put(el, h('div', { class: 'ml-one' }, solidSVG(+q.rem[0])), q.ok ? big('맞아요! ' + q.nm, 'good') : null, q.ok ? null : h('div', { class: 'ml-lab' }, '숨어 있던 도형의 이름은 무엇일까요?'), q.ok ? null : h('div', { class: 'ml-qs' }, q.opt.map((t) => h('button', { class: 'lv-c', onclick: () => send({ t: 'n', id: q.id, v: t }) }, t))), res); if (q.ok) vib([40, 40, 40]); return; }
        put(el, big('선생님이 도형을 숨길 때까지 기다려요', 'wait'));
      },
      msg(m) { if (m.t === 'r' && res) { res.textContent = '밑면의 모양과 옆면의 모양을 다시 살펴봐요.'; res.className = 'ml-res bad'; vib(120); } },
    };
  });
  M.reg('g1u7a20', {
    unit: 'g1u7', sec: 1, order: 90, page: 219, kind: 'live', title: '숨은 입체도형 찾기: 좋은 질문을 골라라',
    scene: { icon: '⬡', tag: '반 전체 스무고개', html: '열두 개의 입체도형 가운데 하나가 천 아래에 숨어 있어요. 휴대폰으로 <b>질문</b>을 고르면 가장 많이 고른 질문의 답이 나와요. 답을 듣고, 숨은 도형이 될 수 없는 것을 걸러 내요.', q: '한 번에 가장 많이 걸러 낼 수 있는 질문은 무엇일까? 몇 번 만에 찾을 수 있을까?' },
    concept: '<ul><li><b>다면체</b>는 다각형인 면으로만 둘러싸인 입체도형이에요. 각기둥, 각뿔, 각뿔대가 있고, 면의 개수에 따라 사면체, 오면체, 육면체, …라고 해요.</li><li>각기둥의 옆면은 직사각형, 각뿔의 옆면은 삼각형, 각뿔대의 옆면은 사다리꼴이에요.</li><li><b>회전체</b>는 평면도형을 한 직선을 축으로 하여 1회전 시킬 때 생기는 입체도형이에요. 원기둥, 원뿔, 원뿔대, 구가 있어요.</li></ul>',
    notes: { ask: ['남은 도형을 절반쯤 나누는 질문은 무엇이었나요?', '삼각기둥과 사각뿔은 모두 오면체인데, 무엇으로 구별할 수 있나요?'], err: ['원기둥이나 원뿔을 다면체로 생각하기', '각뿔대를 각기둥으로 잘못 보기'], min: 15 },
    mount(el) {
      const st = { ph: 'wait', id: '', sec: 0, rem: [], rd: 0, qs: [], used: [], v: new Map(), cut: new Map(), last: new Map(), nm: new Set(), opt: [], q: -1, log: [], fin: false };
      const drop0 = () => st.rem.filter((i) => QS[st.q][1](SOL[i]) !== QS[st.q][1](SOL[st.sec]));
      const R = room(el, {
        app: 'g1who', title: '숨은 입체도형 찾기', reset: () => { st.ph = 'wait'; }, draw: () => draw(), drop: (cid, gone) => { if (gone) [st.v, st.cut, st.last, st.nm].forEach((m) => m.delete(cid)); fin(); },
        pack(cid) { const o = { id: st.id, ph: st.ph, rd: st.rd }; if (st.ph === 'wait') return o; o.rem = st.rem; if (st.ph === 'vote') { o.qs = st.qs; if (st.v.has(cid)) o.v = st.v.get(cid); if (st.last.has(cid)) o.last = st.last.get(cid); } if (st.ph === 'cut') { o.q = st.q; o.a = QS[st.q][1](SOL[st.sec]) ? 1 : 0; if (st.cut.has(cid)) o.sent = st.cut.get(cid); } if (st.ph === 'name') { o.opt = st.opt; if (st.nm.has(cid)) { o.ok = 1; o.nm = SOL[st.sec].n; } } return o; },
        msg(c, m) {
          if (m.id !== st.id) return;
          if (m.t === 'v' && st.ph === 'vote' && m.r === st.rd && st.qs.includes(m.v)) st.v.set(c.cid, m.v);
          else if (m.t === 'c' && st.ph === 'cut' && m.r === st.rd && Array.isArray(m.l)) st.cut.set(c.cid, [...new Set(m.l.map((i) => i | 0))].filter((i) => st.rem.includes(i)).sort((a, b) => a - b));
          else if (m.t === 'n' && st.ph === 'name' && !st.nm.has(c.cid)) { if (m.v !== SOL[st.sec].n) return R.tell(c.cid, { t: 'r' }); st.nm.add(c.cid); }
          else return;
          R.sync(); draw(); fin();
        },
      },
      h('div', { class: 'lh-row' }, M.btn('새 도형 숨기기', () => start()), M.btn('① 가장 많이 고른 질문 하기', () => ask(), 'primary'), M.btn('② 걸러 내기', () => sift(), 'primary')),
      h('p', { class: 'lh-p' }, '질문을 정하면 휴대폰에서 숨은 도형이 될 수 없는 것을 골라요. 다 고르면 [걸러 내기]로 확인해요. 아래 질문을 직접 눌러 물어볼 수도 있어요.'));
      const q = h('div', { class: 'ml-q' }), shelf = h('div', { class: 'ml-shelf' }), qb = h('div', { class: 'ml-votes' }), log = h('div', { class: 'ml-log' }); put(el, q, h('div', { class: 'ml-whow' }, shelf, h('div', null, qb, log)));
      /* 남은 도형을 실제로 나누는 질문만, 같은 결과를 내는 질문은 하나만 */
      function pickQ() { const seen = new Set(), out = []; M.shuffle(QS.map((_, i) => i)).forEach((i) => { const y = st.rem.filter((k) => QS[i][1](SOL[k])); if (!y.length || y.length === st.rem.length || out.length > 4) return; const k = y.includes(st.rem[0]) ? y.join() : st.rem.filter((x) => !y.includes(x)).join(); if (seen.has(k)) return; seen.add(k); out.push(i); }); st.qs = out; }
      function start() { if (!R.ids().length) return R.say('먼저 휴대폰으로 들어와요.'); R.say(''); st.id = 'w' + Date.now().toString(36); st.sec = M.rand(0, 11); st.rem = SOL.map((_, i) => i); st.rd = 1; st.log = []; st.fin = false; [st.v, st.cut, st.last, st.nm].forEach((m) => m.clear()); st.ph = 'vote'; pickQ(); R.sync(); draw(); }
      function ask(i) { if (st.ph !== 'vote') return R.say(st.ph === 'wait' ? '먼저 [새 도형 숨기기]를 눌러요.' : st.ph === 'cut' ? '이미 질문했어요. 휴대폰에서 다 고르면 [걸러 내기]를 눌러요.' : '도형이 하나만 남았어요. 이름을 맞혀요.'); if (i == null) { if (!st.v.size) return R.say('아직 질문을 고른 학생이 없어요.'); i = least(st.qs, (k) => -[...st.v.values()].filter((x) => x === k).length); } R.say(''); st.q = i; st.ph = 'cut'; st.cut.clear(); R.sync(); draw(); }
      function sift() {
        if (st.ph !== 'cut') return R.say('먼저 질문을 정해요.'); if (!st.cut.size) return R.say('아직 도형을 골라 보낸 학생이 없어요.'); R.say(''); const d = drop0(), yes = QS[st.q][1](SOL[st.sec]); let ok = 0; st.last.clear(); R.api.clients.forEach((c) => { const l = st.cut.get(c.cid); if (!l) { st.last.set(c.cid, { none: 1, ok: 0, miss: [], over: [] }); return; } const miss = d.filter((i) => !l.includes(i)), over = l.filter((i) => !d.includes(i)); if (!miss.length && !over.length) ok++; st.last.set(c.cid, { ok: miss.length || over.length ? 0 : 1, miss, over }); });
        st.log.push({ q: st.q, a: yes, n: d.length, ok, all: st.cut.size }); st.rem = st.rem.filter((i) => !d.includes(i)); st.rd++; st.v.clear();
        if (st.rem.length === 1) { st.ph = 'name'; const near = SOL.filter((o) => o.n !== SOL[st.sec].n).sort((a, b) => like(b) - like(a)).slice(0, 3); st.opt = M.shuffle(near.map((o) => o.n).concat(SOL[st.sec].n)); } else { st.ph = 'vote'; pickQ(); } R.sync(); draw();
      }
      const like = (o) => { const z = SOL[st.sec]; return (o.m === z.m ? 2 : 0) + (o.k === z.k ? 2 : 0) + (!o.m === !z.m ? 1 : 0) + Math.random() * .5; };
      function fin() { if (st.ph !== 'name' || st.fin) return; const on = R.ids(); if (!on.length || !on.every((c) => st.nm.has(c))) return; st.fin = true; M.cheer('찾았다! ' + SOL[st.sec].n); rec({ type: '숨은 입체도형', title: '1학년 Ⅶ 숨은 입체도형 찾기', summary: `${SOL[st.sec].n} · 질문 ${st.log.length}번` }); draw(); }
      function draw() {
        const on = R.ids(), n = on.length;
        q.textContent = st.ph === 'wait' ? `접속 ${n}명 · [새 도형 숨기기]를 눌러 시작해요.` : st.ph === 'vote' ? `${st.rd}번째 질문 고르기 · 고른 학생 ${on.filter((c) => st.v.has(c)).length} / ${n}명` : st.ph === 'cut' ? `${QS[st.q][0]} → ${QS[st.q][1](SOL[st.sec]) ? '예' : '아니요'} · 답을 보낸 학생 ${on.filter((c) => st.cut.has(c)).length} / ${n}명` : st.fin ? `찾았다! ${SOL[st.sec].n} (질문 ${st.log.length}번)` : `하나만 남았어요. 이름은? 맞힌 학생 ${on.filter((c) => st.nm.has(c)).length} / ${n}명`;
        M.clear(shelf); SOL.forEach((o, i) => { const k = [...st.cut.values()].filter((l) => l.includes(i)).length, out = st.ph !== 'wait' && !st.rem.includes(i); put(shelf, h('div', { class: 'ml-sc' + (out ? ' out' : '') + (st.ph === 'name' && !out ? ' hit' : '') }, solidSVG(i), h('b', null, st.fin && !out ? o.n : LET[i]), st.ph === 'cut' && k ? h('em', null, '빼기 ' + k + '명') : null)); });
        M.clear(qb); if (st.ph === 'vote') { put(qb, h('div', { class: 'lh-sub' }, '이번에 할 수 있는 질문')); st.qs.forEach((i) => { const k = [...st.v.values()].filter((x) => x === i).length; put(qb, h('button', { class: 'ml-vt', onclick: () => ask(i) }, h('i', { style: { width: (n ? Math.min(1, k / n) * 100 : 0) + '%' } }), h('span', null, QS[i][0]), h('b', null, k + '명'))); }); }
        M.clear(log); if (st.log.length) { put(log, h('div', { class: 'lh-sub' }, '지금까지 알아낸 것')); st.log.forEach((l, i) => put(log, h('div', { class: 'ml-lg' }, h('span', null, i + 1 + '. ' + QS[l.q][0]), h('b', { class: l.a ? 'y' : 'n' }, l.a ? '예' : '아니요'), h('small', null, `${l.n}개를 걸러 냄 · 바르게 고른 학생 ${l.ok} / ${l.all}명`)))); }
      }
      draw(); return () => R.api.close();
    },
  });

  /* ================= Ⅷ. 눈 감고 10초 ================= */
  /* 자료는 0.1초를 1로 하는 정수로 다룬다 (87 = 8.7초) */
  const T1 = (v) => (v / 10).toFixed(1), med2 = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? 2 * b[(n - 1) / 2] : b[n / 2 - 1] + b[n / 2]; };
  const medT = (a) => { const m = med2(a) / 20; return m.toFixed(2).replace(/0$/, ''); };
  const modes = (a) => { const c = {}; a.forEach((v) => (c[v] = (c[v] || 0) + 1)); const m = Math.max(...Object.values(c)); return m < 2 ? [] : Object.keys(c).filter((v) => c[v] === m).map(Number).sort((x, y) => x - y); };
  const bins = (a, w) => { const lo = Math.floor(Math.min(...a) / w) * w, n = Math.floor((Math.max(...a) - lo) / w) + 1, f = Array(n).fill(0); a.forEach((v) => f[Math.floor((v - lo) / w)]++); return { lo, w, f }; };
  M.g1stat = { med2, medT, modes, bins };
  phone('g1time', '눈 감고 10초', (el, send, vib) => {
    let key = '', t0 = 0, tEnd = -1e4, run = false, res = null, q = {}, box = null;
    const show = () => {
      M.clear(el); res = h('div', { class: 'ml-res', role: 'status' });
      if (q.ph === 'run') {
        if (run) { put(el, h('button', { class: 'ml-dark', onpointerdown: (e) => { e.preventDefault(); stop(); }, onclick: () => stop() }, h('b', null, '눈을 감아요'), h('span', null, '10초가 되었다고 느낄 때 화면을 눌러요'))); return; }
        put(el, h('div', { class: 'lv-eqbox' }, q.rd + '회', h('br'), h('b', null, '눈 감고 10초 맞히기')));
        if (q.v != null) put(el, big('내 기록 ' + T1(+q.v) + '초', 'good'), note('이 숫자는 나에게만 보여요. 교실 화면에는 이름 없이 기록만 모여요.'));
        put(el, h('button', { class: 'lv-go' + (q.v != null ? ' ghost' : ''), onclick: () => { if (performance.now() - tEnd < 700) return; run = true; t0 = performance.now(); vib(40); show(); } }, q.v != null ? '다시 재기' : '시작하기'), res, q.v == null ? note(q.rd > 1 ? '이번에는 나만의 방법으로 세어 봐요. 1회 때와 얼마나 달라질까요?' : '시작하기를 누르고 눈을 감아요. 시계는 보지 마요.') : null); return;
      }
      if (q.ph === 'quiz') {
        put(el, h('div', { class: 'lv-eqbox' }, '교실 화면의 자료를 읽어요', h('br'), h('b', { class: 'ml-ms' }, q.q))); if (q.ok) { put(el, big('정답이에요! ' + q.ok, 'good')); return; }
        box = numBox('답 (' + q.u + ')', true); put(el, box.el, h('button', { class: 'lv-go', onclick: () => { const v = box.get(); if (v == null) { res.textContent = '숫자로 넣어 주세요.'; res.className = 'ml-res bad'; return; } send({ t: 'a', id: q.id, v }); res.textContent = '확인하는 중…'; res.className = 'ml-res'; } }, '답 보내기'), res); return;
      }
      put(el, big('선생님이 시작할 때까지 기다려요', 'wait'));
    };
    const stop = () => { if (!run) return; const v = Math.round((performance.now() - t0) / 100); if (v < 5) return; run = false; tEnd = performance.now(); vib([30, 40, 30]); show(); if (v < 30 || v > 199) { res.textContent = v < 30 ? '너무 빨리 눌렀어요. 다시 재어 봐요.' : '20초가 넘었어요. 다시 재어 봐요.'; res.className = 'ml-res bad'; return; } res.textContent = '기록을 보내는 중…'; send({ t: 'v', id: q.id, v }); };
    return {
      draw(n, old) { q = n; const k = JSON.stringify([n.id, n.ph, n.rd, n.v, n.ok]); if (k === key && old) return; if (!old || old.ph !== n.ph || old.id !== n.id) run = false; if (run) return; key = k; if (n.ok) vib([40, 40, 40]); show(); },
      msg(m) { if (m.t !== 'r' || !res) return; vib(120); res.className = 'ml-res bad'; res.textContent = { m: '중앙값은 작은 값부터 나열했을 때 가운데에 있는 값이에요. 변량이 짝수 개이면 가운데 두 값의 평균이에요.', b: '계급에는 왼쪽 끝 값을 넣고 오른쪽 끝 값은 넣지 않아요. 다시 세어 봐요.', o: '10.0초도 10초 이상이에요. 줄기 10부터 아래쪽 잎의 개수를 다시 세어 봐요.' }[m.w] || '다시 읽어 봐요.'; },
    };
  });
  M.reg('g1u8a20', {
    unit: 'g1u8', sec: 2, order: 90, page: 257, kind: 'live', title: '눈 감고 10초: 우리 반 시간 감각을 그림으로',
    scene: { icon: '◷', tag: '이름 없이 모으는 자료', html: '눈을 감고 마음속으로 10초를 세다가 휴대폰을 눌러요. 반 전체의 기록이 <b>이름 없이</b> 모여 줄기와 잎 그림이 되고, 히스토그램이 돼요. 한 번 더 하면 정말 10초에 가까워질까요?', q: '우리 반의 기록을 하나의 수로 말한다면 무엇이 좋을까? 계급의 크기를 바꾸면 무엇이 달라 보일까?' },
    concept: '<ul><li><b>줄기와 잎 그림</b>은 변량을 큰 자리의 수(줄기)와 나머지 자리의 수(잎)로 나누어 정리해요. 변량 하나하나를 읽을 수 있어요.</li><li><b>히스토그램</b>은 각 계급의 크기를 가로로, 도수를 세로로 하는 직사각형으로 나타내요. 자료가 흩어진 모양이 한눈에 보여요.</li><li><b>중앙값</b>은 작은 값부터 나열했을 때 가운데에 있는 값, <b>최빈값</b>은 가장 많이 나타나는 값이에요. 한두 개의 기록이 유난히 크거나 작으면 평균보다 중앙값이 자료를 더 잘 나타낼 수 있어요.</li></ul>',
    notes: { ask: ['1회와 2회의 히스토그램은 모양이 어떻게 달라졌나요?', '평균과 중앙값 가운데 우리 반을 더 잘 나타내는 값은 무엇일까요?'], err: ['줄기와 잎 그림에서 같은 변량을 한 번만 쓰기', '9초 이상 10초 미만인 계급에 10.0초를 넣기'], min: 15 },
    mount(el) {
      const st = { ph: 'wait', rd: 1, id: '', d: [new Map(), new Map()], w: 10, stat: false, q: null, ok: new Set(), fin: false, sq: 0 };
      const D = (r) => [...st.d[(r || st.rd) - 1].values()].sort((a, b) => a - b);
      const R = room(el, {
        app: 'g1time', title: '눈 감고 10초', reset: () => { st.ph = 'wait'; st.d.forEach((m) => m.clear()); }, draw: () => draw(), drop: () => fin(),
        pack(cid) { const o = { ph: st.ph, rd: st.rd, id: st.id }; if (st.ph === 'run' && st.d[st.rd - 1].has(cid)) o.v = st.d[st.rd - 1].get(cid); if (st.ph === 'quiz') { o.q = st.q.t; o.u = st.q.u; if (st.ok.has(cid)) o.ok = st.q.s; } return o; },
        msg(c, m) {
          if (m.id !== st.id) return;
          if (m.t === 'v' && st.ph === 'run') { const v = int(m.v, 30, 199); if (v == null) return; st.d[st.rd - 1].set(c.cid, v); }
          else if (m.t === 'a' && st.ph === 'quiz' && !st.ok.has(c.cid)) { if (Math.abs(+m.v - st.q.a) > 1e-6 || !Number.isFinite(+m.v)) return R.tell(c.cid, { t: 'r', w: st.q.w }); st.ok.add(c.cid); }
          else return;
          R.sync(); draw(); fin();
        },
      },
      h('div', { class: 'lh-row' }, M.btn('1회 재기', () => go(1), 'primary'), M.btn('2회 재기', () => go(2), 'primary'), M.btn('자료 읽기 문제', () => quiz()), M.btn('대푯값 보이기/가리기', () => { if (st.ph === 'quiz' && !st.fin) return R.say('문제를 다 풀면 볼 수 있어요.'); st.stat = !st.stat; draw(); })),
      h('div', { class: 'lh-row' }, h('span', { class: 'ml-lb' }, '계급의 크기'), M.seg([{ label: '1초', value: 10 }, { label: '2초', value: 20 }, { label: '3초', value: 30 }], 10, (v) => { if (st.ph === 'quiz' && !st.fin && st.q.w === 'b') { R.say('이 문제를 푸는 동안에는 계급의 크기를 그대로 둬요. 다음 문제부터 바뀌어요.'); st.nw = v; return; } st.w = v; st.nw = 0; draw(); }), M.btn('연습 자료 섞기', () => demo(), 'ghost')),
      h('p', { class: 'lh-p' }, '학생 이름은 화면에 나오지 않아요. 인원이 적으면 [연습 자료 섞기]로 꾸며 낸 기록 10개를 더할 수 있어요.'));
      const inf = h('div', { class: 'ml-q' }), sl = h('div', { class: 'ml-stem' }), cv = h('canvas', { class: 'pa-cv', width: 760, height: 470 }), sts = h('div', { class: 'dt-stats' }), cmp = h('div'); put(el, inf, h('div', { class: 'ml-two' }, h('div', null, h('div', { class: 'lh-sub' }, '줄기와 잎 그림'), sl), h('div', null, h('div', { class: 'lh-sub' }, '히스토그램'), cv)), sts, cmp);
      const nid = () => (st.id = 'h' + Date.now().toString(36) + ++st.sq);
      function go(r) { if (!R.ids().length) return R.say('먼저 휴대폰으로 들어와요.'); R.say(''); if (st.nw) { st.w = st.nw; st.nw = 0; } st.rd = r; st.ph = 'run'; st.q = null; nid(); R.sync(); draw(); }
      function demo() { if (st.ph !== 'run') return R.say('먼저 [1회 재기]나 [2회 재기]를 눌러요.'); R.say(''); const m = st.d[st.rd - 1]; for (let i = 0; i < 10; i++) m.set('_' + i, Math.max(50, Math.min(150, Math.round(100 + (st.rd > 1 ? 9 : 18) * (Math.random() + Math.random() + Math.random() - 1.6) * 1.7)))); draw(); }
      function quiz() {
        const a = D(); if (st.ph === 'wait' || a.length < 5) return R.say('기록이 5개 이상 모이면 문제를 낼 수 있어요.'); if (!R.ids().length) return R.say('먼저 휴대폰으로 들어와요.'); R.say(''); if (st.nw) { st.w = st.nw; st.nw = 0; } st.ty = ((st.ty == null ? -1 : st.ty) + 1) % 3;
        const b = bins(a, st.w), ix = M.pick(b.f.map((f, i) => i).filter((i) => b.f[i])), l = (b.lo + ix * b.w) / 10;
        st.q = [{ w: 'm', t: '이 자료의 중앙값은 몇 초일까요?', a: med2(a) / 20, u: '초', s: medT(a) + '초' }, { w: 'b', t: `${l}초 이상 ${l + b.w / 10}초 미만인 계급의 도수는 몇 명일까요?`, a: b.f[ix], u: '명', s: b.f[ix] + '명' }, { w: 'o', t: '기록이 10초 이상인 학생은 모두 몇 명일까요?', a: a.filter((v) => v >= 100).length, u: '명', s: a.filter((v) => v >= 100).length + '명' }][st.ty];
        st.ph = 'quiz'; st.stat = false; st.ok.clear(); st.fin = false; nid(); R.sync(); draw();
      }
      function fin() { if (st.ph !== 'quiz' || st.fin) return; const on = R.ids(); if (!on.length || !on.every((c) => st.ok.has(c))) return; st.fin = true; M.cheer('모두 바르게 읽었어요!'); rec({ type: '눈 감고 10초', title: '1학년 Ⅷ 눈 감고 10초', summary: `${st.rd}회 기록 ${D().length}개 · 중앙값 ${medT(D())}초` }); draw(); }
      function draw() {
        const a = D(), on = R.ids(), n = a.length;
        inf.textContent = st.ph === 'wait' ? `접속 ${on.length}명 · [1회 재기]를 눌러 시작해요.` : st.ph === 'run' ? `${st.rd}회 · 모인 기록 ${n}개 · 잰 학생 ${on.filter((c) => st.d[st.rd - 1].has(c)).length} / ${on.length}명` : `${st.q.t} 맞힌 학생 ${on.filter((c) => st.ok.has(c)).length} / ${on.length}명` + (st.fin ? ` · 답 ${st.q.s}` : '');
        M.clear(sl); if (!n) put(sl, h('div', { class: 'lh-empty' }, '기록이 모이면 그림이 자라나요.')); else { put(sl, h('div', { class: 'ml-key' }, `(${Math.floor(a[0] / 10)}|${a[0] % 10}${jo(a[0], '은', '는')} ${T1(a[0])}초)`), h('div', { class: 'ml-sr hd' }, h('b', null, '줄기'), h('span', null, '잎'))); for (let k = Math.floor(a[0] / 10); k <= Math.floor(a[n - 1] / 10); k++) put(sl, h('div', { class: 'ml-sr' + (k === 10 ? ' ten' : '') }, h('b', null, String(k)), h('span', null, a.filter((v) => Math.floor(v / 10) === k).map((v) => h('i', null, String(v % 10)))))); }
        hist(a); M.clear(sts); M.clear(cmp);
        if (st.stat && n) { const mo = modes(a); [['변량의 개수', n + '개'], ['평균', '약 ' + (sum(a) / n / 10).toFixed(2) + '초'], ['중앙값', medT(a) + '초'], ['최빈값', !mo.length ? '겹치는 값 없음' : mo.length > 3 ? mo.length + '개' : mo.map((v) => T1(v) + '초').join(', ')]].forEach(([l, v]) => put(sts, h('div', null, h('small', null, l), h('b', null, v)))); const p = D(1), q2 = D(2); if (p.length && q2.length) put(cmp, M.info(`1회의 중앙값은 <b>${medT(p)}초</b>, 2회의 중앙값은 <b>${medT(q2)}초</b>예요. 어느 쪽이 10초에 더 가까운가요?`)); }
      }
      function hist(a) {
        const c = cv.getContext('2d'), W = 760, H = 470; paper(c, W, H); if (!a.length) return; const { lo, w, f } = bins(a, st.w), k = f.length, L0 = 70, R0 = W - 50, B0 = H - 72, T0 = 44, my = Math.max(4, ...f), sy = Math.max(1, Math.ceil(my / 6)), top = Math.ceil(my / sy) * sy, bw = Math.min(110, (R0 - L0) / (k + .6)), X = (i) => L0 + (i + .3) * bw, Y = (v) => B0 - (B0 - T0) * v / top, d = 9;
        c.textBaseline = 'alphabetic'; c.fillStyle = '#fffdf7'; c.fillRect(L0, T0 - 16, R0 + 20 - L0, B0 - T0 + 16); c.font = '800 23px Pretendard, sans-serif'; for (let v = 0; v <= top; v += sy) { c.strokeStyle = '#bccfdc'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(L0, Y(v)); c.lineTo(R0, Y(v)); c.stroke(); c.fillStyle = '#16304e'; c.textAlign = 'right'; c.fillText(v, L0 - 12, Y(v) + 8); }
        f.forEach((v, i) => { if (!v) return; const x = X(i), y = Y(v), g = c.createLinearGradient(x, 0, x + bw, 0); g.addColorStop(0, '#6db4f2'); g.addColorStop(1, '#1f73cf'); c.fillStyle = g; c.fillRect(x, y, bw, B0 - y); c.fillStyle = '#c9e0ff'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + d, y - d * .7); c.lineTo(x + bw + d, y - d * .7); c.lineTo(x + bw, y); c.fill(); if (!f[i + 1] || f[i + 1] < v) { const y2 = Y(f[i + 1] || 0); c.fillStyle = '#28558f'; c.beginPath(); c.moveTo(x + bw, y); c.lineTo(x + bw + d, y - d * .7); c.lineTo(x + bw + d, y2 - (f[i + 1] ? d * .7 : 0)); c.lineTo(x + bw, y2); c.fill(); } c.strokeStyle = '#1d3f6d'; c.lineWidth = 2; c.strokeRect(x, y, bw, B0 - y); });
        c.strokeStyle = '#1d3a5c'; c.lineWidth = 4; c.beginPath(); c.moveTo(L0, T0 - 16); c.lineTo(L0, B0); c.lineTo(R0 + 20, B0); c.stroke(); c.fillStyle = INK; c.textAlign = 'center'; c.font = '800 23px Pretendard, sans-serif'; const jump = bw < 36 ? 2 : 1; for (let i = 0; i <= k; i += jump) c.fillText((lo + i * w) / 10, X(i), B0 + 30); c.fillText('기록(초)', (L0 + R0) / 2, H - 12); c.textAlign = 'left'; c.fillText('도수(명)', 8, 26);
      }
      draw(); return () => R.api.close();
    },
  });

  M.addCss('g1live', `
.ml-ph { display: flex; flex-direction: column; gap: 10px; }
.ml-hint { min-height: 1.4em; font-weight: 800; color: #b3392c; }
.ml-q { font-size: 1.55rem; font-weight: 900; color: ${INK}; line-height: 1.35; margin: 6px 0 10px; }
.ml-lab { font-weight: 800; color: #16243a; margin-top: 4px; }
.ml-side .ml-lab { color: #8a5a2b; margin-top: 12px; }
.ml-res { min-height: 1.4em; font-weight: 800; line-height: 1.45; color: #55657c; }
.ml-res.good { color: #0b7a50; } .ml-res.bad { color: #b3392c; }
.ml-now { font-weight: 800; color: #233b5a; text-align: center; }
.ml-now b { font-size: 1.35em; } .ml-now em { display: block; font-style: normal; color: #b3392c; }
.ml-eq { font-size: 1.9rem; font-weight: 900; text-align: center; color: #16243a; } .ml-eq.sm { font-size: 1.15rem; }
.ml-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
.ml-grid.sm { grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); }
.ml-g { background: linear-gradient(180deg, #fff, #f1f9fe); border: 2px solid #b9d8ed; border-radius: 18px; padding: 10px; box-shadow: 0 5px 0 #b9d8ed, 0 12px 22px rgba(18,42,73,.12); color: ${INK}; min-width: 0; }
.ml-g.ok { border-color: ${GREEN}; box-shadow: 0 5px 0 #0b7a50; } .ml-g.no { border-color: #e9b1a6; box-shadow: 0 5px 0 #e9b1a6; }
.ml-g canvas { width: 100%; display: block; border-radius: 12px; }
.ml-g small { display: block; margin-top: 4px; color: ${SUB}; font-weight: 700; text-align: center; overflow-wrap: anywhere; }
.ml-gh { display: flex; justify-content: space-between; align-items: baseline; font-weight: 800; padding: 0 4px 6px; } .ml-gh b { font-size: 1.15rem; }
.ml-g > .ml-now { font-size: 1.15rem; margin: 8px 0; min-height: 1.6em; }
.ml-door { text-align: center; border-radius: 80px 80px 12px 12px; padding: 14px 10px 12px; background: linear-gradient(160deg, #a9b2be, #6b7685 55%, #4c5563); color: #fff; box-shadow: inset 0 3px 0 rgba(255,255,255,.4), inset 0 -10px 18px rgba(0,0,0,.28), 0 6px 0 #39414d, 0 14px 22px rgba(0,0,0,.22); width: min(230px, 90%); margin: 0 auto 8px; transition: background .5s; }
.ml-door b { font-size: 2.8rem; line-height: 1.1; text-shadow: 0 3px 0 rgba(0,0,0,.35); display: block; } .ml-door small { font-weight: 800; color: #fff; }
.ml-door.open { background: linear-gradient(160deg, #ffe9a6, #f2b93c 55%, #c98412); box-shadow: inset 0 3px 0 rgba(255,255,255,.6), 0 6px 0 #8f5b08, 0 0 34px rgba(255,200,70,.75); color: #3a2204; } .ml-door.open b { text-shadow: 0 2px 0 rgba(255,255,255,.5); } .ml-door.open small { color: #3a2204; }
.ml-bk { --c: ${BLUE}; --d: #1b4199; display: inline-flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 12px; font: inherit; font-size: 1.5rem; font-weight: 900; border: 2px dashed #90acc6; background: #e0effa; color: #486177; padding: 0; }
.ml-bk.p3 { --c: ${ORANGE}; --d: #8d4310; } .ml-bk.p5 { --c: #0f8a5c; --d: #07553a; } .ml-bk.p7 { --c: ${PURPLE}; --d: #472a84; }
.ml-bk.on { border: 0; color: #fff; background: linear-gradient(180deg, rgba(255,255,255,.32), rgba(255,255,255,0) 55%), var(--c); box-shadow: 0 5px 0 var(--d), 0 9px 14px rgba(0,0,0,.25); transform: translateY(-3px); }
.ml-mine { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; padding: 6px 0 10px; } .ml-mine .ml-bk { width: 88px; height: 88px; font-size: 2.8rem; border-radius: 20px; cursor: pointer; } .ml-mine .ml-bk.wait { opacity: .6; }
.ml-pal { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; } .ml-pal > span { display: flex; flex-direction: column; align-items: center; gap: 5px; width: 62px; min-width: 0; } .ml-pal small { margin: 0; font-size: .82rem; font-weight: 700; color: #496074; text-align: center; max-width: 100%; overflow-wrap: anywhere; }
.ml-opts { display: flex; gap: 12px; } .ml-sign { flex: 1; font: inherit; font-size: 2.6rem; font-weight: 900; min-height: 118px; border-radius: 22px; border: 0; cursor: pointer; color: #fff; opacity: .62; }
.ml-sign.on { opacity: 1; outline: 5px solid #ffd34d; outline-offset: 2px; } .ml-sign.wait { opacity: .8; }
.ml-sign.sp, .ml-f.sp { background: linear-gradient(160deg, #ffb27a, #e2621a 60%, #a93f08); } .ml-sign.sm, .ml-f.sm { background: linear-gradient(160deg, #8fbcff, #2f6fed 60%, #173d92); } .ml-sign.sz, .ml-f.sz { background: linear-gradient(160deg, #b9c0c9, #6b7685 60%, #434b57); }
.ml-sign, .ml-f { box-shadow: inset 0 3px 0 rgba(255,255,255,.4), 0 6px 0 rgba(13,30,53,.35), 0 12px 18px rgba(0,0,0,.2); text-shadow: 0 2px 0 rgba(0,0,0,.25); }
.ml-ck { display: inline-flex; gap: 8px; align-items: center; font-weight: 700; color: #233b5a; } .ml-ck input { width: 20px; height: 20px; }
.ml-signtop { display: grid; grid-template-columns: 170px 1fr; gap: 20px; align-items: center; margin: 8px 0 14px; }
.ml-lamp { width: 156px; height: 156px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; background: radial-gradient(circle at 34% 28%, #c9d5dd, #6e8192 60%, #3b4c63); box-shadow: inset 0 -12px 22px rgba(0,0,0,.3), 0 10px 0 #6b4a24, 0 20px 24px rgba(0,0,0,.25); }
.ml-lamp.sp { background: radial-gradient(circle at 34% 28%, #ffe0c4, #e2621a 58%, #8f3405); } .ml-lamp.sm { background: radial-gradient(circle at 34% 28%, #d4e5ff, #2f6fed 58%, #14357f); } .ml-lamp.sz { background: radial-gradient(circle at 34% 28%, #eef1f5, #6b7685 58%, #3a414c); }
.ml-lamp small { font-weight: 800; text-shadow: 0 1px 3px rgba(0,0,0,.6); } .ml-lamp b { font-size: 3rem; line-height: 1; text-shadow: 0 3px 0 rgba(0,0,0,.3); }
.ml-tiles { display: flex; flex-wrap: wrap; gap: 12px; padding: 8px 0 14px; } .ml-tile { width: 82px; height: 96px; transition: transform .3s; } .ml-in { position: relative; width: 100%; height: 100%; } .ml-tile.now { transform: translateY(-8px); }
.ml-f { position: absolute; inset: 0; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; font-weight: 900; color: #fff; transition: transform .2s ease-in; } .ml-f + .ml-f { transform: scaleX(0); } .ml-tile.up .ml-f.bk { transform: scaleX(0); } .ml-tile.up .ml-f + .ml-f { transform: none; transition: transform .22s ease-out .2s; } .ml-f.bk { background: linear-gradient(160deg, #e9c98e, #b67a35 60%, #7c4d20); }
.ml-nb { display: grid; grid-template-columns: 64px 1fr; gap: 8px; } .ml-sg { font: inherit; font-weight: 900; font-size: 1.15rem; border: 0; border-radius: 14px; background: #e3ebf6; color: #16243a; box-shadow: 0 3px 0 #b9c7da; }
.ml-step { display: grid; grid-template-columns: 72px 1fr 72px; gap: 10px; align-items: center; } .ml-step button { font: inherit; font-size: 2rem; font-weight: 900; height: 64px; border: 0; border-radius: 18px; background: linear-gradient(180deg, #f8dfa6, #cd8743); color: #0b1a2e; box-shadow: 0 5px 0 #8a5626; } .ml-x { font-size: 3rem; text-align: center; color: #16243a; }
.ml-rule { display: flex; flex-direction: column; gap: 6px; } .ml-rule div { background: #eef7fe; border-left: 6px solid #e0a800; border-radius: 10px; padding: 9px 14px; font-weight: 800; font-size: 1.15rem; color: #162e4d; }
.ml-safes { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 16px; }
.ml-safe { border-radius: 18px; padding: 14px; text-align: center; color: #fff; background: linear-gradient(155deg, #7e8da3, #4a586d 55%, #2c3648); box-shadow: inset 0 0 0 4px rgba(255,255,255,.14), inset 0 3px 0 rgba(255,255,255,.35), 0 7px 0 #1d2533, 0 16px 22px rgba(0,0,0,.24); display: flex; flex-direction: column; align-items: center; gap: 6px; } .ml-safe small { font-weight: 800; color: #e6edf8; overflow-wrap: anywhere; } .ml-safe b { font-size: 1.6rem; }
.ml-dial { min-width: 62px; height: 62px; padding: 0 14px; border-radius: 31px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 1.35rem; color: #112135; background: radial-gradient(circle at 36% 30%, #fcfdfe, #d8c08a 60%, #94733a); box-shadow: 0 4px 0 #1d2533; }
.ml-safe.open { background: linear-gradient(155deg, #ffe7a3, #eeb43a 55%, #bd7a10); color: #3a2204; box-shadow: inset 0 3px 0 rgba(255,255,255,.6), 0 7px 0 #8f5b08, 0 0 22px rgba(255,200,70,.6); } .ml-safe.open small { color: #3a2204; }
.ml-coord { text-align: center; border-radius: 18px; padding: 10px; background: linear-gradient(160deg, #2b4a86, #0f1c3c); color: #dbe7ff; box-shadow: 0 5px 0 #081127; } .ml-coord small { display: block; font-weight: 800; } .ml-coord b { font-size: 2.6rem; color: #ffe08a; line-height: 1.15; }
.ml-tap { touch-action: manipulation; border-color: #24407a; } .ml-skyw { display: grid; grid-template-columns: minmax(0, min(100%, 66vh)) minmax(200px, 1fr); gap: 20px; } .ml-sky { box-shadow: 0 10px 26px rgba(10,20,50,.35); } .ml-miss { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; } .ml-miss span { background: #fdebe7; color: #b3392c; font-weight: 800; border-radius: 999px; padding: 5px 14px; font-size: 1.2rem; }
.ml-stk { border-radius: 20px; padding: 14px; text-align: center; background: linear-gradient(135deg, #eef7fe, #ffe6b0); box-shadow: 0 6px 0 #e3c47a; color: #6b4a12; font-weight: 800; } .ml-stk > small, .ml-stk > b { display: block; } .ml-stk > b { font-size: 2.6rem; line-height: 1.15; color: #16243a; } .ml-stk i { display: block; height: 20px; border-radius: 10px; margin: 8px auto; background: linear-gradient(180deg, #f0c98a, #c07f38 55%, #7c4d20); box-shadow: 0 6px 8px rgba(13,30,53,.3); } .ml-stk span b { font-size: 1.7rem; color: #16243a; }
.ml-cv { width: 100%; border-radius: 14px; border: 2px solid #c5dbea; display: block; }
.ml-tch { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; font-weight: 800; color: #8a5a17; } .ml-tch:empty { display: none; } .ml-tc { background: linear-gradient(180deg, #eef7fe, #fde4a8); border-radius: 14px; padding: 8px 18px; box-shadow: 0 4px 0 #e3c47a; text-align: center; } .ml-tc b { display: block; font-size: 1.4rem; color: ${INK}; } .ml-tc small { font-size: 1.05rem; }

.ml-sel { max-width: 100%; }
.ml-ms { font-size: 1.2rem !important; line-height: 1.4; } .ml-ctl { border-radius: 18px; background: #e9f3fa; padding: 10px; display: flex; flex-direction: column; gap: 8px; } .ml-ctl input[type=range] { padding: 0; height: 34px; border: 0; background: none; touch-action: pan-y; } .ml-ang { display: flex; justify-content: space-between; align-items: baseline; font-weight: 800; color: #496074; } .ml-ang b { font-size: 1.8rem; } .ml-pm { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; } .ml-pm button { font: inherit; font-weight: 900; font-size: 1.2rem; height: 50px; border: 0; border-radius: 14px; background: linear-gradient(180deg, #f8dfa6, #cd8743); color: #0b1a2e; box-shadow: 0 4px 0 #8a5626; touch-action: manipulation; }
.ml-solid { width: 100%; display: block; } .ml-scs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.ml-sc { font: inherit; position: relative; background: linear-gradient(180deg, #fff, #e3f2fe); border: 2px solid #b9d8ed; border-radius: 16px; padding: 6px; text-align: center; color: ${INK}; box-shadow: 0 4px 0 #b9d8ed; min-width: 0; } .ml-sc b { font-size: 1.1rem; } button.ml-sc { cursor: pointer; } .ml-sc.cut { background: #f3dcd6; border-color: #d0594b; } .ml-sc.cut .ml-solid, .ml-sc.out .ml-solid { opacity: .22; } .ml-sc.cut::after, .ml-sc.out::after { content: ""; position: absolute; left: 14%; right: 14%; top: 46%; height: 6px; border-radius: 3px; background: #d0594b; transform: rotate(-32deg); } .ml-sc.out { box-shadow: none; } .ml-sc.hit { border-color: ${GREEN}; box-shadow: 0 0 0 4px #bfe9d3, 0 4px 0 #0b7a50; } .ml-sc em { position: absolute; top: 6px; right: 6px; font-style: normal; font-weight: 800; font-size: .9rem; background: #b3392c; color: #fff; border-radius: 999px; padding: 1px 9px; z-index: 1; }
.ml-whow { display: grid; grid-template-columns: 1.45fr 1fr; gap: 20px; align-items: start; } .ml-shelf { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; padding: 14px; border-radius: 20px; background: linear-gradient(180deg, #c98d4a, #8f5a26); box-shadow: inset 0 3px 0 rgba(255,255,255,.3), 0 8px 0 #5f3a14, 0 18px 24px rgba(0,0,0,.2); } .ml-shelf .ml-solid { height: 104px; }
.ml-votes { display: flex; flex-direction: column; gap: 8px; } .ml-vt { font: inherit; position: relative; overflow: hidden; display: flex; justify-content: space-between; gap: 12px; text-align: left; border: 2px solid #b9d8ed; border-radius: 14px; background: #fff; padding: 10px 14px; font-weight: 800; font-size: 1.1rem; color: ${INK}; cursor: pointer; } .ml-vt i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, #fbe3ae, #f3c56a); transition: width .4s; } .ml-vt span, .ml-vt b { position: relative; } .ml-vt b { white-space: nowrap; }
.ml-lg { display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; padding: 8px 14px; background: #fff; border: 1px solid #b9d8ed; border-radius: 12px; margin-bottom: 6px; color: ${INK}; font-weight: 700; } .ml-lg small { grid-column: 1 / -1; color: ${SUB}; } .ml-lg .y { color: #0b7a50; } .ml-lg .n { color: #b3392c; }
.ml-qs { display: flex; flex-direction: column; gap: 8px; } .ml-qs .lv-c { min-height: 54px; padding: 10px 14px; font-size: 1.05rem; } .ml-one { width: 210px; margin: 0 auto; }
.ml-dark { font: inherit; min-height: 62vh; border: 0; border-radius: 22px; background: radial-gradient(circle at 50% 40%, #22345a, #070c18); color: #dbe7ff; display: flex; flex-direction: column; gap: 14px; align-items: center; justify-content: center; touch-action: manipulation; padding: 20px; } .ml-dark b { font-size: 2rem; } .ml-dark span { font-weight: 700; }
.ml-two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 20px; align-items: start; } .ml-lb { font-weight: 800; color: #233b5a; } .ml-stem { background: linear-gradient(180deg, #fff, #eef7fe); border: 2px solid #b9d8ed; border-radius: 18px; padding: 12px 16px; box-shadow: 0 5px 0 #b9d8ed; color: ${INK}; font-size: 1.35rem; font-weight: 800; font-variant-numeric: tabular-nums; } .ml-key { text-align: right; font-size: 1.05rem; color: ${SUB}; } .ml-sr { display: grid; grid-template-columns: 62px 1fr; } .ml-sr b { text-align: right; padding: 2px 14px 2px 0; border-right: 3px solid #8a6a3c; } .ml-sr span { padding: 2px 0 2px 14px; display: flex; flex-wrap: wrap; column-gap: 12px; } .ml-sr i { font-style: normal; } .ml-sr.hd { font-size: 1.05rem; color: #8a5a2b; border-bottom: 3px solid #8a6a3c; } .ml-sr.ten { background: #fff0c4; }
@media (max-width: 900px) { .ml-signtop, .ml-skyw, .ml-whow, .ml-two { grid-template-columns: 1fr; } .ml-shelf { grid-template-columns: repeat(3, 1fr); padding: 10px; gap: 8px; } .ml-shelf .ml-solid { height: 84px; } .ml-lamp { margin: 0 auto; } }
`);
})();
