/* 1학년 Ⅰ. 소인수분해: 실생활 활동 */
(function () {
  const R = M.rl, { h, s } = M;
  const moves = () => { const L = []; return { go(ms, fn, ease, done) { const f = M.art.tween(ms, fn, ease, done); L.push(f); return f; }, end: () => { L.splice(0).forEach((f) => typeof f === 'function' && f()); } }; };
  const at = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); return e; };
  const put = (g, x, y, k, r) => at(g, { transform: 'translate(' + (+x).toFixed(1) + ',' + (+y).toFixed(1) + ')' + (r ? ' rotate(' + r + ')' : '') + (k != null ? ' scale(' + k + ')' : '') });
  const rc = (x, y, width, height, fill, o) => s('rect', { x, y, width, height, fill, ...o }), pa = (d, fill, o) => s('path', { d, fill, ...o });
  /* 수 뒤에 붙는 말: J(9, '은', '는') */
  const J = (n, a, b) => n + (/[013678]$/.test(String(n)) ? a : b), be = (n) => J(n, '이에요', '예요'), ro = (n) => n + (/[036]$/.test(String(n)) ? '으로' : '로');
  const lcm = (a, b) => a * b / M.gcd(a, b), low = (n) => { for (let k = 2; k * k <= n; k++) if (n % k === 0) return k; return n; }, prime = (n) => n > 1 && low(n) === n;
  const hit = (el, name, fn) => { at(el, { role: 'button', tabindex: 0, 'aria-label': name }); el.style.cursor = 'pointer'; el.addEventListener('click', fn); return M.keyClick(el); };

  /* ================= 소수의 날 할인: 달력에 빵 도장, 쟁반에 빵을 늘어놓아 확인 ================= */
  R.put('g1u1r1', (host) => {
    const { fig, side, foot } = R.lay(host), W = 900, H = 456, mv = moves(), CX = 34, CY = 112, CW = 67, CH = 53, sv = R.svg(W, H); fig.append(sv);
    const mon = M.pick([3, 5, 8, 10]); let start = M.rand(0, 6), days = 31, stage = 0, on = new Set(), foc = 6, k = 4, busy = false, cells = [];
    sv.append(M.art.scene('room', { x: 0, y: 0, w: W, h: H, ground: 392, window: false, wall: '#fbe9cf' }));
    /* 빵집 진열대와 주인 */
    const awn = s('g'); for (let i = 0; i < 9; i++) awn.append(pa('M' + (532 + i * 40) + ',0h40v34a20,16 0 0 1 -40,0Z', M.d3.face(i % 2 ? '#ffffff' : '#ef7d5a'))); sv.append(awn);
    const who = M.art.PEOPLE.haneul({ h: 168, pose: 'hold', face: 'smile' }); put(who, 820, 262); sv.append(who, rc(536, 196, 350, 246, M.art.mat.wood('#c98d55'), { rx: 10 }), rc(526, 184, 370, 20, M.d3.face('#e0aa70'), { rx: 7 }), rc(550, 214, 322, 184, '#fdf6e8', { rx: 14, stroke: '#a9713c', 'stroke-width': 4 }));
    const sign = R.t(664, 92, '', { size: 28, fill: '#8a3d12' }), sub = R.t(664, 126, '', { size: 21, fill: '#5a3b1c' }), tray = s('g'), tsay = R.t(711, 428, '', { size: 22, bare: 1, fill: '#fff' }); sv.append(sign, sub, tray, tsay);
    const cal = s('g'); sv.append(rc(CX - 8, 26, CW * 7 + 20, 416, '#0d1e35', { rx: 10, opacity: .14 }), rc(CX - 12, 20, CW * 7 + 20, 414, '#fffdf8', { rx: 10 }), cal);
    const bun = (x, y, z) => { const g = s('g', { transform: 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + z.toFixed(3) + ')', 'pointer-events': 'none' }); g.append(s('ellipse', { cx: 1, cy: 3, rx: 17, ry: 12, fill: '#7a4316', opacity: .35 }), s('ellipse', { rx: 17, ry: 12.5, fill: '#e39a45' }), s('ellipse', { cx: -1, cy: -2.5, rx: 13.5, ry: 8.5, fill: '#f3bd72' }), pa('M-9,-5l5,6M-2,-7l5,7M5,-7l4,6', 'none', { stroke: '#b86d22', 'stroke-width': 2.2, 'stroke-linecap': 'round' })); return g; };
    const goals = R.goals(['31일까지 있는 이 달에서 <b>날짜가 소수인 날</b>을 모두 찾아 빵 도장을 찍어요.', '<b>이틀 이어서</b> 할인되는 때를 찾아요.', '30일까지인 다음 달의 할인 날 수를 구해요.'], () => fb.say('31은 소수라서 31일이 없는 달은 할인받는 날이 하루 적어요. 11 − 1 = <b>10</b>일이에요. 짝수인 소수는 2 하나뿐이라는 것도 꼭 기억해요.', 'g'));
    const fb = R.fb('날짜를 누르면 쟁반에 그 수만큼 빵이 놓여요. <b>한 줄에 몇 개</b>를 바꾸어 네모 모양으로 딱 맞는지 살펴봐요.');
    const st = R.step({ label: '한 줄에', min: 1, max: 31, value: k, unit: '개', on: (v) => { k = Math.min(v, foc); st.set(k); bake(); } });
    const chk = M.btn('도장 확인하기', () => check(), 'primary'), wipe = M.btn('도장 지우기', () => { if (stage || busy) return; on.clear(); draw(); }), box = h('div', { class: 'rl' });
    side.append(goals.el, h('div', { class: 'rl-q' }, '빵이 남지 않게 여러 줄로 놓을 수 있나요?'), st.el, R.btns(chk, wipe)); foot.append(box, fb.el, R.note('요일은 지어낸 달력이에요. 빵을 한 줄에 1개씩 세우거나 모두 한 줄로 놓는 것은 어떤 수든 할 수 있어요.'));
    function bake() {
      M.clear(tray); k = Math.max(1, Math.min(k, foc)); st.set(k); const rows = Math.ceil(foc / k), z = Math.min(306 / k, 168 / rows, 46), x0 = 711 - (k - 1) * z / 2, y0 = 306 - (rows - 1) * z / 2, left = foc % k;
      if (left) tray.append(rc(x0 - z / 2, y0 + (rows - 1.5) * z, k * z, z, '#ffd9cf', { rx: 4, stroke: '#c2410c', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
      for (let i = 0; i < foc; i++) tray.append(bun(x0 + i % k * z, y0 + Math.floor(i / k) * z, z / 38));
      tsay.textContent = left ? k + '개씩 놓으면 ' + left + '개 남아요' : rows === 1 ? foc + '개를 한 줄로' : foc + ' = ' + k + ' × ' + rows + (k > 1 ? ' (딱 맞아요)' : '');
    }
    function draw() {
      M.clear(cal); cells = []; sign.textContent = '소수의 날 할인'; sub.textContent = '도장 ' + on.size + '개';
      cal.append(rc(CX - 12, 20, CW * 7 + 20, 48, M.d3.face('#e2574c'), { rx: 10 }), R.t(CX + CW * 3.5 - 2, 53, (stage === 2 ? mon + 1 : mon) + '월 (' + days + '일까지)', { size: 26, fill: '#fff', bare: 1 }));
      '일월화수목금토'.split('').forEach((d, i) => cal.append(R.t(CX + CW * (i + .5) - 2, 98, d, { size: 20, fill: i ? i === 6 ? '#0b5fb0' : '#24384d' : '#b3261e', bare: 1 })));
      for (let d = 1; d <= days; d++) { const p = start + d - 1, x = CX + p % 7 * CW - 2, y = CY + Math.floor(p / 7) * CH, g = s('g'), sel = on.has(d);
        g.append(rc(x + 1.5, y + 1.5, CW - 3, CH - 3, sel ? '#ffeebf' : '#ffffff', { rx: 8, stroke: d === foc ? '#0b74d1' : '#d9cdb6', 'stroke-width': d === foc ? 3.5 : 1.4 }), R.t(x + 19, y + 26, d, { size: 22, bare: 1 })); if (sel) g.append(bun(x + 44, y + 34, .92));
        hit(g, d + '일' + (sel ? ', 도장 찍음' : ''), () => tap(d)); cells[d] = g; cal.append(g); }
    }
    function tap(d) { if (busy) return; const had = document.activeElement === cells[d]; if (foc !== d) { foc = d; k = Math.min(Math.max(2, k), d); bake(); }
      if (!stage) { on.has(d) ? on.delete(d) : on.add(d); draw(); } else { draw(); if (stage === 1) pair(d); } if (had && cells[d]) cells[d].focus(); }
    function why(n) { foc = n; k = n === 1 ? 1 : low(n); if (n > 1) k = n / low(n); bake(); draw(); }
    function check() {
      if (stage || busy) return; const wrong = [...on].filter((d) => !prime(d)).sort((a, b) => a - b), all = []; for (let d = 1; d <= days; d++) if (prime(d)) all.push(d); const miss = all.filter((d) => !on.has(d));
      if (wrong.length) { const n = wrong[0]; why(n); M.art.nudge(cells[n]); fb.say(n === 1 ? '1은 약수가 1 하나뿐이에요. 1보다 큰 수가 아니라서 소수가 아니에요.' : J(n, '은', '는') + ' ' + low(n) + ' × ' + n / low(n) + '이라서 1과 자기 자신 말고도 약수가 있어요. 쟁반의 빵이 여러 줄로 딱 맞지요?', 'r'); M.cheer(n + '일을 다시 봐요', 'bad'); return; }
      if (miss.length) { fb.say('틀린 도장은 없어요. 할인받는 날이 <b>' + miss.length + '일</b> 더 있어요. ' + (miss.includes(2) ? '짝수라고 모두 지나치지는 않았는지 살펴봐요.' : '아직 도장이 없는 홀수 날짜를 쟁반에 놓아 봐요.'), 'r'); M.cheer('조금 더 찾아봐요', 'bad'); return; }
      stage = 1; chk.disabled = wipe.disabled = true; who.face('happy'); goals.ok(0, '11일 모두 찾았어요!'); M.art.win(sv, 260, 230); fb.say('2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31. 이 날의 빵은 어떻게 놓아도 여러 줄로 딱 맞지 않아요.', 'g');
      box.append(h('div', { class: 'rl-q', html: '이틀 이어서 할인되는 때는 언제일까요? 달력에서 <b>첫째 날</b>을 눌러요.' }));
    }
    function pair(d) { if (goals.is(1)) return; const e = d + 1; if (d === 2) { goals.ok(1, '2일과 3일!'); M.art.win(sv, 260, 170); const c = cells[3]; M.art.pop(c); fb.say('2와 3은 둘 다 소수예요. 다른 이웃한 두 수에는 2보다 큰 짝수가 꼭 들어 있어요. 이제 달력을 넘겨 봐요.', 'g'); M.clear(box).append(R.btns(M.btn('다음 달로 넘기기 ▶', flip, 'primary'))); return; }
      const ev = d % 2 ? e : d; fb.say(d === days ? '마지막 날이라 이어지는 날이 없어요.' : d === 1 ? '2일은 할인되지만 1은 소수가 아니에요.' : d + '일과 ' + e + '일 가운데 ' + J(ev, '은', '는') + ' 2로 나누어떨어져요. 그래서 소수가 아니에요.', 'r'); }
    function flip() { if (busy || stage !== 1) return; busy = true; M.clear(box); mv.go(520, (t) => put(cal, 0, -430 * t), 'in', () => { start = (start + 31) % 7; days = 30; stage = 2; if (foc > 30) foc = 30; bake(); on = new Set(); draw(); put(cal, 0, 0); M.art.pop(cal); busy = false;
      box.append(R.ask({ label: '30일까지인 달에서 할인받는 날은', unit: '일', ok: (x) => x === 10 || (x === 11 ? '31도 소수예요. 이 달에는 31일이 있나요?' : x === 9 ? '하나가 빠졌어요. 2나 29를 빠뜨리지 않았나요?' : '앞 달에서 찍은 11일 가운데 이 달에 없는 날을 찾아요.'), win: () => { for (let d = 1; d <= 30; d++) if (prime(d)) on.add(d); draw(); who.face('happy'); goals.ok(2, '맞아요, 10일!'); M.art.win(sv, 260, 230); fb.say('31은 소수라서 31일이 없는 달은 할인받는 날이 하루 적어요. 11 − 1 = <b>10</b>일이에요.', 'g'); } }).el); }); }
    draw(); bake(); return () => mv.end();
  });

  /* ================= 인터넷 자물쇠: 톱니 두 개로 잠그고 소수 열쇠로 연다 ================= */
  R.put('g1u1r2', (host) => {
    const { fig, side, foot } = R.lay(host), W = 900, H = 452, mv = moves(), sv = R.svg(W, H), P = [5, 7, 11, 13, 17, 19, 23, 29, 31], KEY = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31], LX = 446, LY = 232; fig.append(sv);
    let a = 0, b = 2, mode = 'lock', num = 35, used = [], busy = false, open = false, turn = 0;
    sv.append(M.art.scene('room', { x: 0, y: 0, w: W, h: H, ground: 350, window: false, wall: '#dfeaf5', floor: '#b98b62' }), rc(18, 40, 300, 304, '#f7fbff', { rx: 20, stroke: '#9cc3e2', 'stroke-width': 3 }), rc(574, 40, 308, 304, '#fffaf0', { rx: 20, stroke: '#dcbf85', 'stroke-width': 3 }), R.t(168, 74, '잠그기: 톱니 두 개', { size: 22 }), R.t(728, 74, '열기: 소수 열쇠', { size: 22 }));
    const g1 = s('g'), g2 = s('g'), gears = s('g'), eqt = R.t(168, 326, '', { size: 26, fill: '#0b5fb0' }); gears.append(g1, g2); sv.append(gears, eqt);
    /* 자물쇠 */
    const lock = s('g'), sh = pa('M-52,-50V-104a52,52 0 0 1 104,0V-50', 'none', { stroke: '#8a9aab', 'stroke-width': 20 }), sh2 = pa('M-55,-50V-104a55,55 0 0 1 60,-55', 'none', { stroke: '#e6eef5', 'stroke-width': 5, 'stroke-linecap': 'round' }), shg = s('g'), plate = R.t(0, 14, '', { size: 46, bare: 1 }), hole = s('g'); shg.append(sh, sh2);
    hole.append(s('circle', { cy: 54, r: 11, fill: '#3b2a05' }), pa('M-5,58h10l4,24h-18Z', '#3b2a05')); lock.append(M.art.shadow(0, 100, 92), shg, rc(-92, -52, 184, 152, M.d3.face('#f0b429'), { rx: 24, stroke: '#a87308', 'stroke-width': 3 }), rc(-76, -30, 152, 60, '#fffdf4', { rx: 12, stroke: '#a87308', 'stroke-width': 2 }), plate, hole); put(lock, LX, LY); sv.append(lock);
    /* 열쇠 11개 */
    const mk = (p) => { const g = s('g'), c = s('g'); c.append(s('circle', { r: 25, fill: M.d3.face('#7fb8e6'), stroke: '#2b6a9e', 'stroke-width': 2.5 }), pa('M24,-5h32v16h-8v-6h-6v6h-8v-6h-10Z', M.d3.face('#9fb2c3'), { stroke: '#5b7083', 'stroke-width': 1.5 }), s('circle', { r: 18, fill: '#fff' })); g.append(rc(-30, -30, 92, 60, '#fff', { opacity: .01 }), c, R.t(0, 8, p, { size: 23, bare: 1 })); return g; };
    const keys = KEY.map((p, i) => { const g = mk(p), x = 612 + i % 3 * 96, y = 116 + Math.floor(i / 3) * 62; put(g, x, y); g.home = [x, y]; hit(g, p + ' 열쇠로 나누기', () => tryKey(i)); sv.append(g); return g; });
    const bars = s('g'); sv.append(rc(0, 362, W, 90, '#ffffff', { opacity: .93 }), bars);
    const fb = R.fb('톱니를 바꾸면 자물쇠의 수가 바로 바뀌어요. <b>91</b>이 되게 해 봐요.'), eq = R.eq(), goals = R.goals(['두 톱니로 자물쇠 수 <b>91</b>을 만들어 잠가요.', '열쇠로 나누어 <b>143</b> 자물쇠를 열어요.', '<b>899</b> 자물쇠를 열어요. 나눗셈을 몇 번 하나요?', '왜 아주 큰 소수를 쓰는지 골라요.'], () => fb.say('두 소수를 곱하는 일은 한 번이면 돼요. 거꾸로 소인수를 찾는 일은 수가 클수록 훨씬 오래 걸려요.', 'g'));
    const mkS = (n, v, f) => R.step({ label: n, min: 0, max: P.length - 1, value: v, fmt: (i) => '톱니 ' + P[i] + '개', on: (i) => { if (busy) { return; } f(i); setMode('lock'); spin(); } }), sa = mkS('왼쪽', a, (i) => (a = i)), sb = mkS('오른쪽', b, (i) => (b = i));
    const go = M.btn('이 수로 잠그기', () => { if (busy) return; setMode('lock'); const n = P[a] * P[b]; if (n === 91) { shut(); if (goals.ok(0, '7 × 13 = 91!')) { M.art.win(sv, LX, LY); fb.say('곱하기 <b>한 번</b>으로 잠갔어요. 이제 톱니를 모르는 사람이 되어 열어 봐요. 아래에서 143을 골라요.', 'g'); } } else { fb.say(P[a] + ' × ' + P[b] + ' = ' + be(n) + '. 91보다 ' + (n > 91 ? '커요.' : '작아요.') + ' 톱니 하나를 바꿔 봐요.', 'r'); M.art.nudge(lock); } }, 'primary');
    const opens = [35, 143, 323, 899].map((n) => M.btn(String(n), () => { if (busy) return; num = n; used = []; open = false; setMode('open'); fb.say(be(n).replace(n, '<b>' + n + '</b>') + '. 작은 소수 열쇠부터 차례로 눌러 나누어 봐요.'); }));
    const pk = R.pick(['큰 수는 곱하기도 어려워서', '곱한 수만 보고 소인수를 찾는 데 오래 걸려서', '소수는 나눗셈을 할 수 없어서'], (v, x, i) => { i = ['큰 수는 곱하기도 어려워서', '곱한 수만 보고 소인수를 찾는 데 오래 걸려서', '소수는 나눗셈을 할 수 없어서'].indexOf(v); if (i === 1) { pk.mark(1, 'ok'); pk.lock(); goals.ok(3, '맞아요!'); M.art.win(sv, LX, LY); fb.say('잠그기는 쉽고, 비밀을 모르면 열기는 어려워야 좋은 자물쇠예요. 899도 차례로 나누면 10번이 걸렸어요.', 'g'); } else { pk.mark(i, 'no'); M.cheer('다시 생각해 봐요', 'bad'); fb.say(i ? '소수로도 나눌 수 있어요. 방금 열쇠를 누른 것이 나눗셈이에요.' : '곱하기는 아무리 큰 수라도 한 번이면 돼요. 컴퓨터는 금방 해요.', 'r'); } }, { col: 3, colM: 1 });
    side.append(goals.el, sa.el, sb.el, R.btns(go), h('div', { class: 'rl-row' }, h('b', null, '열어 볼 자물쇠'), opens), eq.el); foot.append(fb.el, h('div', { class: 'rl-q' }, '실제 자물쇠는 왜 아주 큰 소수를 쓸까요?'), pk.el, R.note('실제로 쓰는 암호 가운데 하나(RSA)는 보통 수백 자리나 되는 소수 두 개를 써요. 여기서는 뜻을 알기 쉽게 작은 수로 줄였어요.'));
    const gear = (n, c, z) => { const g = s('g'), r = n * 2.35 * z, o = r + 6, L = []; for (let i = 0; i < n; i++) { const q = (t, z) => ([Math.cos((i + t) / n * 2 * Math.PI) * z, Math.sin((i + t) / n * 2 * Math.PI) * z].map((v) => v.toFixed(1)).join(',')); L.push(q(-.28, r - 3), q(-.14, o), q(.14, o), q(.28, r - 3)); } g.append(pa('M' + L.join('L') + 'Z', M.d3.face(c), { stroke: M.mixColor(c, '#0b1a30', .35), 'stroke-width': 2, 'stroke-linejoin': 'round' }), s('circle', { r: 20, fill: '#fff', stroke: '#51677b', 'stroke-width': 2 }), s('circle', { cx: r * .78, r: Math.max(2, r * .08), fill: '#fff' })); g.r = r; return g; };
    function drawGears() { M.clear(gears); const z = Math.min(3.4, 268 / ((P[a] + P[b]) * 4.7 + 17), 196 / (Math.max(P[a], P[b]) * 4.7 + 12)), p = gear(P[a], '#3f97de', z), q = gear(P[b], '#35b58a', z), d = p.r + q.r + 5, tot = p.r + d + q.r, x1 = 168 - tot / 2 + p.r, x2 = x1 + d; gears.append(p, q); gears.p = p; gears.q = q; gears.x = [x1, x2]; rot(0); gears.append(R.t(x1, 196, P[a], { size: 25 }), R.t(x2, 196, P[b], { size: 25 })); }
    function rot(t) { put(gears.p, gears.x[0], 188, null, turn + t || .01); put(gears.q, gears.x[1], 188, null, -(turn + t) * P[a] / P[b] + 180 / P[b] + (P[b] % 2 ? 0 : 180) + 180 * (P[b] % 2) || .01); }
    function spin() { drawGears(); mv.go(420, (t) => R.live(sv) && rot(60 * t), 'out', () => { turn = 0; }); }
    function shut() { open = false; mv.go(300, (t) => put(shg, 0, -26 * (1 - t)), 'in'); }
    function setMode(m) { mode = m; if (m === 'lock') { used = []; open = false; } draw(); }
    function draw() {
      const n = mode === 'lock' ? P[a] * P[b] : num; plate.textContent = n; put(shg, 0, open || mode === 'lock' && !goals.is(0) ? -26 : 0); eqt.textContent = P[a] + ' × ' + P[b] + ' = ' + P[a] * P[b];
      keys.forEach((g, i) => { const u = used.includes(i); g.setAttribute('opacity', mode === 'lock' ? .5 : u ? .42 : 1); put(g, ...g.home); }); M.clear(bars); opens.forEach((x) => x.classList.toggle('primary', mode === 'open' && +x.textContent === num));
      const row = (y, t, c, col) => { bars.append(R.t(24, y + 19, t, { size: 21, anchor: 'start', bare: 1 })); for (let i = 0; i < c; i++) bars.append(rc(250 + i * 46, y, 40, 25, M.d3.face(col), { rx: 6 })); bars.append(R.t(262 + c * 46, y + 20, c + '번', { size: 22, anchor: 'start' })); }; row(376, '잠그기 (곱하기)', 1, '#3f97de'); row(412, '열기 (나눗셈)', used.length, '#ef8a3c');
      if (mode === 'lock') eq.set(P[a] + ' × ' + P[b] + ' = <b>' + n + '</b>'); else if (!used.length) eq.set(num + ' = □ × □');
    }
    function tryKey(i) {
      if (busy) return; if (mode === 'lock') { fb.say('먼저 <b>열어 볼 자물쇠</b>를 하나 골라요.'); return; } if (open) { fb.say('이미 열렸어요. 다른 자물쇠를 골라요.'); return; } if (used.includes(i)) { fb.say(ro(KEY[i]) + '는 이미 나누어 봤어요. 다음 열쇠를 써 봐요.'); return; }
      busy = true; const g = keys[i], p = KEY[i], q = Math.floor(num / p), r = num % p, [x0, y0] = g.home, x1 = LX - 62, y1 = LY + 60; sv.insertBefore(g, null);
      mv.go(430, (t) => put(g, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t), 'inout', () => { used.push(i); eq.set(num + ' ÷ ' + p + ' = <b>' + q + '</b>' + (r ? ' … <em>' + r + '</em>' : ''));
        const end = () => { busy = false; if (!R.live(sv)) return; draw(); };
        if (r) { M.art.nudge(lock); fb.say(J(p, '은', '는') + ' ' + num + '의 약수가 아니에요. ' + r + ' 남아서 자물쇠가 돌아가지 않아요.', 'r'); mv.go(380, (t) => put(g, x1 + (x0 - x1) * t, y1 + (y0 - y1) * t), 'inout', end); }
        else { open = true; const c = KEY.findIndex((k) => num % k === 0) + 1, lucky = used.length < c; mv.go(500, (t) => put(shg, 0, -26 * t), 'back', () => { end(); M.art.win(sv, LX, LY); const say = '열렸어요! ' + num + ' = <b>' + p + ' × ' + q + '</b>이에요. ' + (lucky ? '운 좋게 ' + used.length + '번 만에 찾았어요. 작은 소수부터 차례로 나누면 ' + c + '번이 걸려요.' : '나눗셈을 ' + used.length + '번 했어요.'); if (num === 143) goals.ok(1, '143을 열었어요!'); else if (num === 899) goals.ok(2, '899를 열었어요!'); else M.cheer(num + '을 열었어요!'); fb.say(say, 'g'); }); } });
    }
    drawGears(); draw(); return () => mv.end();
  });

  /* ================= 17년 매미: 200년을 돌려 보며 천적과 만나는 해 찾기 ================= */
  R.put('g1u1r3', (host) => {
    const { fig, side, foot } = R.lay(host), W = 900, H = 456, mv = moves(), sv = R.svg(W, H), X0 = 92, K = 3.9, G = 262; fig.append(sv);
    let c = 12, p = 4, busy = false, seen = {}, log = [], stop = null; const X = (y) => X0 + y * K;
    sv.append(M.art.scene('field', { x: 0, y: 0, w: W, h: 300, ground: 206, seed: 12, trees: 5 }), rc(0, 252, W, 62, M.art.mat.soil()), rc(0, 248, W, 9, M.d3.face('#6fae55')));
    const tr = s('g'); tr.append(M.art.tree(128, 254, 2.5, { still: 1 })); sv.append(tr, M.art.bush(300, 252, .8), M.art.bush(858, 252, .7));
    const kid = M.art.PEOPLE.doyun({ h: 132, pose: 'think', face: 'calm' }); put(kid, 800, 254); sv.append(kid);
    /* 매미 세 마리와 새 */
    const cicada = (k) => { const g = s('g'), i = s('g', { transform: 'scale(' + k + ')' }); i.append(s('ellipse', { cy: -20, rx: 12, ry: 20, fill: M.d3.ball('#4b4036') }), s('ellipse', { cy: -41, rx: 13, ry: 8, fill: M.d3.ball('#352c25') }), pa('M-5,-34C-30,-30 -32,6 -13,14C-6,4 -4,-14 -5,-34Z', '#ffe2a8', { opacity: .86, stroke: '#a8641d', 'stroke-width': 1.6 }), pa('M5,-34C30,-30 32,6 13,14C6,4 4,-14 5,-34Z', '#ffe2a8', { opacity: .86, stroke: '#a8641d', 'stroke-width': 1.6 }), pa('M-8,-28L-20,2M8,-28L20,2', 'none', { stroke: '#a8641d', 'stroke-width': 1.3 }), s('circle', { cx: -11, cy: -43, r: 4.6, fill: '#d8322a' }), s('circle', { cx: 11, cy: -43, r: 4.6, fill: '#d8322a' })); g.append(i); return g; };
    const cp = s('clipPath', { id: 'g1u1r3c' }); cp.append(rc(0, 0, W, 254)); const pit = s('g', { 'clip-path': 'url(#g1u1r3c)' }), bugs = [[392, 1.05], [476, 1.35], [560, 1.05]].map(([x, k]) => { const g = cicada(k); g.x0 = x; pit.append(g); return g; }); [392, 476, 560].forEach((x) => sv.append(s('ellipse', { cx: x, cy: 254, rx: 26, ry: 6, fill: '#3c2714' }))); sv.append(pit);
    const bird = s('g'), bi = s('g'); bi.append(pa('M-52,-2L-28,-10V6Z', '#2f6ea8'), s('ellipse', { rx: 33, ry: 17, fill: M.d3.ball('#3f8fd0') }), s('ellipse', { cx: 4, cy: 7, rx: 22, ry: 8, fill: '#eaf4fb', opacity: .9 }), s('circle', { cx: 31, cy: -11, r: 14, fill: M.d3.ball('#3f8fd0') }), pa('M43,-14L60,-8L43,-4Z', '#f0a42e'), s('circle', { cx: 35, cy: -14, r: 3, fill: '#10243a' }), pa('M-8,-6C-20,-42 -44,-46 -54,-42C-44,-24 -26,-2 12,-2Z', M.d3.face('#2f6ea8'))); bird.append(bi); sv.append(bird);
    const say = R.t(450, 42, '', { size: 26 }); sv.append(say, rc(0, 312, W, H - 312, '#fbfdff'), R.t(20, 350, '매미', { size: 21, anchor: 'start', fill: '#9a4a06' }), R.t(20, 402, '천적', { size: 21, anchor: 'start', fill: '#0b5fb0' }), pa('M' + X0 + ',372H' + X(200), 'none', { stroke: '#33475b', 'stroke-width': 4 }));
    for (let y = 0; y <= 200; y += 10) sv.append(s('line', { x1: X(y), x2: X(y), y1: 372, y2: y % 50 ? 378 : 416, stroke: y % 50 ? '#33475b' : '#b7c8d8', 'stroke-width': 1.6 })); for (let y = 0; y <= 200; y += 50) sv.append(R.t(X(y) - (y === 200 ? 12 : 0), 442, y + '년', { size: 20 }));
    const meet = s('g'), mC = pa('', '#e08a1e'), mP = pa('', '#2f8fe0'), cur = pa('M0,322V424', 'none', { stroke: '#d6336c', 'stroke-width': 4, opacity: 0 }), clip2 = rc(X0 - 12, 312, 0, 144, '#fff'), cq = s('clipPath', { id: 'g1u1r3d' }), marks = s('g', { 'clip-path': 'url(#g1u1r3d)' }); cq.append(clip2); marks.append(meet, mC, mP); sv.append(cp, cq, marks, cur);
    const goals = R.goals(['천적이 <b>4년</b>마다 늘 때 <b>12년</b> 매미와 <b>13년</b> 매미를 모두 지켜봐요.', '천적이 <b>6년</b>마다 늘 때 가장 드물게 만나는 매미를 찾아 <b>정하기</b>를 눌러요.', '소수 간격이 왜 유리한지 골라요.', '13년 매미와 17년 매미가 함께 나온 뒤, 다음에 함께 나오는 것은 몇 년 뒤인지 구해요.'], () => fb.say('13과 17은 서로소라서 13 × 17 = <b>221</b>년 뒤예요. 실제로 미국에서 13년 매미 한 무리와 17년 매미 한 무리가 1803년에 함께 나왔고, 221년 뒤인 <b>2024년</b>에 다시 함께 나왔어요.', 'g'));
    const st = R.stat([['매미', ''], ['천적', ''], ['만나는 간격', '?']]), tb = R.table(['매미', '천적', '만나는 간격'], []), fb = R.fb('두 간격을 정하고 <b>200년 지켜보기</b>를 눌러요. 노란 띠가 둘이 만나는 해예요.');
    const sc = M.slider({ label: '매미가 나오는 간격', min: 12, max: 18, value: c, fmt: (x) => x + '년', onInput: (x) => { c = x; draw(); } }), sp = M.slider({ label: '천적이 느는 간격', min: 2, max: 9, value: p, fmt: (x) => x + '년', onInput: (x) => { p = x; draw(); } });
    const run = M.btn('200년 지켜보기', () => play(), 'primary'), fix = M.btn('이 간격으로 정하기', () => { if (busy) return; const L = lcm(c, p); if (p !== 6) { fb.say('천적의 간격을 <b>6년</b>으로 맞추고 매미의 간격을 정해요.', 'r'); return; } if (!seen[c + ',6']) { fb.say('먼저 200년을 지켜본 다음에 정해요.', 'r'); return; } if (c === 17) { if (goals.ok(1, '17년이 가장 드물어요!')) { kid.face('happy'); M.art.win(sv, 476, 200); } fb.say('17과 6의 공약수는 1뿐이라 최소공배수가 17 × 6 = <b>102</b>예요. 12년부터 18년까지 가운데 가장 드물게 만나요.', 'g'); } else { fb.say(c + '년 매미는 ' + L + '년마다 만나요. ' + (c === 13 ? '아주 좋은 간격이에요. 그런데 더 드문 것이 하나 있어요.' : '이보다 드물게 만나는 간격이 있어요. ' + c + '와 6의 공약수를 살펴봐요.').replace(/(\d+)와/, (_, n) => J(n, '과', '와')), 'r'); M.cheer('더 드문 간격이 있어요', 'bad'); } });
    const RS = ['소수가 더 큰 수라서', '천적의 간격과 서로소가 되어 최소공배수가 커져서', '소수는 거의 홀수라서'], pk = R.pick(RS, (v) => { const i = RS.indexOf(v); if (i === 1) { pk.mark(1, 'ok'); pk.lock(); goals.ok(2, '맞아요!'); fb.say('17은 2부터 9까지의 모든 수와 서로소예요. 어떤 천적과도 두 간격의 곱만큼 지나야 만나요.', 'g'); } else { pk.mark(i, 'no'); M.cheer('시간 띠로 확인해 봐요', 'bad'); fb.say(i ? '15도 홀수예요. 그런데 천적이 6년마다 늘면 15년 매미는 30년마다 만나요.' : '18은 17보다 커요. 그런데 천적이 6년마다 늘면 18년 매미는 나올 때마다 만나요.', 'r'); } }, { col: 3, colM: 1 });
    const ask = R.ask({ label: '13년 매미와 17년 매미가 다시 함께 나오는 것은', unit: '년 뒤', ok: (x) => x === 221 || (x === 30 ? '더하지 말고, 13의 배수이면서 17의 배수인 수를 찾아요.' : x > 0 && x % 221 === 0 ? '함께 나오는 해는 맞지만 더 빠른 때가 있어요.' : '13과 17은 서로소예요. 최소공배수는 어떻게 구할까요?'), win: () => { goals.ok(3, '13 × 17 = 221!'); M.art.win(sv, 476, 200); fb.say('13과 17은 서로소라서 최소공배수가 두 수의 곱이에요. 13 × 17 = <b>221</b>년 뒤예요.', 'g'); } });
    side.append(goals.el, sc.el, sp.el, R.btns(run, fix), st.el); foot.append(fb.el, h('div', { class: 'rl-q' }, '간격이 소수이면 왜 천적을 드물게 만날까요?'), pk.el, ask.el, tb.el, R.note('13년 매미와 17년 매미는 실제로 있어요. 천적을 피하려고 이런 간격이 되었다는 설명은 과학자들의 여러 가설 가운데 하나이고, 천적의 간격은 지어낸 예시예요.'));
    function pose(y) { const near = (n) => { const r = y % n, d = Math.min(r, n - r); return y > n / 2 ? Math.max(0, 1 - d / 1.7) : 0; }, a = y < 0 ? 1 : near(c), b = y < 0 ? .6 : near(p); bugs.forEach((g, i) => put(g, g.x0, 336 - 98 * Math.min(1, a * 1.5) - (i === 1 ? 4 : 0))); put(bird, 640 - 150 * b, 118 + 34 * b, .8 + .25 * b); bird.setAttribute('opacity', .25 + .75 * Math.min(1, b * 1.6)); }
    function draw() { const L = lcm(c, p), k = seen[c + ',' + p]; mv.end(); busy = false; run.disabled = false; cur.setAttribute('opacity', 0); let d = '', e = ''; for (let y = c; y <= 200; y += c) d += 'M' + X(y).toFixed(1) + ',366l-8,-18a8,8 0 1 1 16,0Z'; for (let y = p; y <= 200; y += p) e += 'M' + (X(y) - 2.6).toFixed(1) + ',378h5.2v26h-5.2Z'; at(mC, { d }); at(mP, { d: e }); M.clear(meet); for (let y = L; y <= 200; y += L) meet.append(rc(X(y) - 9, 322, 18, 90, '#ffe066', { rx: 8, stroke: '#c08a00', 'stroke-width': 2 }));
      at(clip2, { width: k ? 822 : 0 }); st.set(0, c + '년'); st.set(1, p + '년'); st.set(2, k ? L + '년' : '?'); say.textContent = k ? '두 종류가 ' + L + '년마다 만나요' : '200년 동안 몇 번 만날까요?'; pose(-1); kid.face('calm'); }
    function play() { if (busy) return; mv.end(); busy = true; run.disabled = true; const L = lcm(c, p), cc = c, pp = p; let n = 0; cur.setAttribute('opacity', 1);
      mv.go(4600, (t) => { const y = 200 * t; at(clip2, { width: 12 + y * K + 4 }); put(cur, X(y), 0); pose(y); const m = Math.floor((y + .01) / L); if (m !== n) { n = m; kid.face('wow'); } say.textContent = Math.floor(y) + '년째: 만난 횟수 ' + n + '번'; }, (t) => t, () => { busy = false; run.disabled = false; if (!R.live(sv)) return; const key = cc + ',' + pp, first = !seen[key]; seen[key] = 1; if (first) { log.unshift([cc + '년', pp + '년', '<b>' + L + '년</b>']); log = log.slice(0, 5); tb.set(log); } draw(); const co = M.gcd(cc, pp); fb.say(J(cc, '과', '와') + ' ' + pp + '의 최소공배수는 <b>' + L + '</b>' + (/[013678]$/.test(L) ? '이에요. ' : '예요. ') + (co === 1 ? '두 수가 서로소라서 곱과 같아요.' : co === pp ? '매미가 나올 때마다 천적을 만나요.' : '두 수의 최대공약수가 ' + co + '이라서 곱보다 작아요.').replace(/([249])이라서/, '$1라서'), co === 1 ? 'g' : ''); if (seen['12,4'] && seen['13,4'] && goals.ok(0, '12년마다와 52년마다!')) M.art.win(sv, 476, 200); }); }
    draw(); return () => mv.end();
  });

  /* ================= 두 버스가 다시 함께 떠나는 시각: 시곗바늘을 돌린다 ================= */
  R.put('g1u1r4', (host) => {
    const { fig, side, foot } = R.lay(host), W = 900, H = 476, mv = moves(), sv = R.svg(W, H), T = [6, 8, 10, 12, 15, 18, 20, 24], CX = 772, CY = 112, X0 = 118, K = 6.1; fig.append(sv);
    let a = 12, b = 18, m = 0, seen = 0, busy = false; const clock = (x) => { x = Math.round(x); return 7 + Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
    sv.append(M.art.scene('city', { x: 0, y: 0, w: W, h: 236, ground: 188, seed: 5 }), rc(0, 206, W, 158, M.art.mat.asphalt('#66727f')), rc(0, 204, W, 6, '#e9eef2'), pa('M0,285H900', 'none', { stroke: '#ffd34d', 'stroke-width': 4, 'stroke-dasharray': '30 20' }), rc(0, 360, W, 6, '#e9eef2'));
    /* 전광판과 승강장 */
    sv.append(rc(196, 26, 424, 116, '#5a6b7c', { rx: 14 }), rc(206, 36, 404, 96, '#14253a', { rx: 8 }), pa('M250,142V204M566,142V204', 'none', { stroke: '#5a6b7c', 'stroke-width': 9 }));
    const b1 = R.t(222, 74, '', { size: 25, anchor: 'start', fill: '#ffd98a', bare: 1 }), b2 = R.t(222, 116, '', { size: 25, anchor: 'start', fill: '#a5f0c8', bare: 1 }); sv.append(b1, b2);
    const man = M.art.PEOPLE.minjun({ h: 126, pose: 'stand', face: 'smile' }); put(man, 74, 206); sv.append(man, rc(120, 150, 7, 56, '#5a6b7c'), rc(96, 114, 56, 36, M.d3.face('#0b74d1'), { rx: 8 }), R.t(124, 140, '출발', { size: 20, fill: '#fff', bare: 1 }));
    const cp = s('clipPath', { id: 'g1u1r4c' }); cp.append(rc(0, 140, W, 224)); const lane = s('g', { 'clip-path': 'url(#g1u1r4c)' }), A = R.car('bus', '#f0932b', .66), B = R.car('bus', '#2f9e5b', .66); lane.append(A, B); sv.append(cp, lane);
    /* 시계 */
    const hh = s('path', { stroke: '#10243a', 'stroke-width': 9, 'stroke-linecap': 'round' }), mh = s('g', { 'aria-label': '긴바늘: 오른쪽, 왼쪽 화살표 키로 1분씩 돌리기' }); sv.append(s('circle', { cx: CX + 3, cy: CY + 6, r: 101, fill: '#0d1e35', opacity: .2 }), s('circle', { cx: CX, cy: CY, r: 100, fill: M.d3.face('#0b74d1') }), s('circle', { cx: CX, cy: CY, r: 88, fill: '#fff' }));
    for (let i = 0; i < 60; i++) { const q = i * Math.PI / 30, z = i % 5 ? 82 : 77; sv.append(s('line', { x1: CX + Math.sin(q) * z, y1: CY - Math.cos(q) * z, x2: CX + Math.sin(q) * 86, y2: CY - Math.cos(q) * 86, stroke: '#33475b', 'stroke-width': i % 5 ? 1.4 : 3 })); } [12, 3, 6, 9].forEach((n) => { const q = n * Math.PI / 6; sv.append(R.t(CX + Math.sin(q) * 62, CY - Math.cos(q) * 62 + 7, n, { size: 21, bare: 1 })); });
    mh.append(rc(-22, -96, 44, 96, '#fff', { opacity: .01 }), pa('M-4,12L-3,-70H3L4,12Z', '#d23f3a'), s('circle', { cy: -66, r: 15, fill: M.d3.ball('#ef5b4c'), stroke: '#fff', 'stroke-width': 3 }), pa('M-6,-66h12M3,-70l4,4l-4,4M-3,-70l-4,4l4,4', 'none', { stroke: '#fff', 'stroke-width': 2 })); sv.append(hh, mh, s('circle', { cx: CX, cy: CY, r: 7, fill: '#10243a' }));
    /* 출발 기록 띠 */
    sv.append(rc(0, 366, W, 110, '#fbfdff'), R.t(16, 397, '마을버스', { size: 20, anchor: 'start', fill: '#9a4a06' }), R.t(16, 433, '초록 버스', { size: 20, anchor: 'start', fill: '#0a6b49' })); for (let x = 0; x <= 120; x += 10) sv.append(s('line', { x1: X0 + x * K, x2: X0 + x * K, y1: 378, y2: 444, stroke: x % 60 ? '#d3e0ea' : '#7d93a8', 'stroke-width': 2 })); [0, 30, 60, 90, 120].forEach((x) => sv.append(R.t(X0 + x * K, 467, clock(x), { size: 20 }))); const rec = s('g'), pin = pa('M0,374V446', 'none', { stroke: '#d23f3a', 'stroke-width': 4 }); sv.append(rec, pin);
    const goals = R.goals(['12분, 18분마다 떠날 때 <b>다음에 처음으로 함께</b> 떠나는 시각에 멈추고 단추를 눌러요.', '7시부터 9시까지 함께 떠나는 횟수를 구해요. (7시도 세요.)', '간격을 바꾸어 <b>딱 60분마다</b> 함께 떠나게 해요. 처음 만나는 8시에 단추를 눌러요.'], () => fb.say('두 버스가 함께 떠나는 때는 두 간격의 공배수인 분이에요. 처음은 최소공배수예요.', 'g'));
    const st = R.stat([['지금', '7:00'], ['7시부터', '0분']]), fb = R.fb('시계의 빨간 긴바늘을 끌어 시간을 움직여요. 두 버스가 떠난 때가 아래에 점으로 남아요.');
    const mkS = (n, v, f) => R.step({ label: n, min: 0, max: 7, value: T.indexOf(v), fmt: (i) => T[i] + '분마다', on: (i) => { f(T[i]); m = 0; seen = 0; draw(); fb.say('다시 7시예요. 두 버스가 함께 떠났어요.'); } }), sa = mkS('마을버스', a, (x) => (a = x)), sb = mkS('초록 버스', b, (x) => (b = x));
    const move = (x) => { if (busy) return; x = Math.max(0, Math.min(120, x)); const f = m; busy = true; mv.go(450, (t) => { m = f + (x - f) * t; draw(); }, 'inout', () => { m = x; busy = false; if (R.live(sv)) draw(); }); };
    const nx = M.btn('다음 출발 ▶', () => { let x = Math.round(m) + 1; while (x < 120 && x % a && x % b) x++; if (x > 120) { fb.say('9시까지 다 왔어요. 처음으로 돌아갈 수 있어요.'); return; } move(x); }), re = M.btn('7시로', () => { move(0); }), ok = M.btn('지금 함께 떠나요!', () => press(), 'primary');
    const ask = R.ask({ label: '12분, 18분마다: 9시까지 함께 떠나는 횟수', unit: '번', ok: (x) => x === 4 || (x === 3 ? '7시에 함께 떠난 것도 세어요.' : x === 5 ? '144분은 9시가 넘어요.' : '7시, 그리고 36분 뒤, 72분 뒤... 120분을 넘지 않을 때까지 세어요.'), win: () => { goals.ok(1, '맞아요, 4번!'); fb.say('0분, 36분, 72분, 108분이에요. 시각으로는 7:00, 7:36, 8:12, 8:48이에요.', 'g'); } });
    side.append(goals.el, R.btns(ok), R.btns(nx, re), st.el, sa.el, sb.el); foot.append(ask.el, fb.el, R.note('버스 시간표는 지어낸 예시예요. 길이 막히지 않고 정한 시각에 꼭 떠난다고 생각해요.'));
    const spot = (r, n) => (r < 3 ? 236 + (r / 3) ** 2 * 820 : n - r < 2.4 ? 236 - ((n - r) / 2.4) ** 2 * 420 : -400);
    function draw() {
      const q = m * Math.PI / 30, u = (7 + m / 60) * Math.PI / 6; at(mh, { transform: 'translate(' + CX + ',' + CY + ') rotate(' + (m * 6 % 360 || .01) + ')' }); at(hh, { d: 'M' + CX + ',' + CY + 'L' + (CX + Math.sin(u) * 46).toFixed(1) + ',' + (CY - Math.cos(u) * 46).toFixed(1) });
      const xa = spot(m % a, a), xb = spot(m % b, b); A.at(xa, 268); A.roll(xa); B.at(xb, 350); B.roll(xb); const t = Math.round(m); if (Math.abs(m - t) < .01) { seen = Math.max(seen, t); } else seen = Math.max(seen, Math.floor(m));
      const na = Math.ceil((m - .01) / a) * a, nb = Math.ceil((m - .01) / b) * b; b1.textContent = '마을버스 ' + (na === t && Math.abs(m - t) < .01 ? '지금 출발' : '다음 출발 ' + clock(na)); b2.textContent = '초록 버스 ' + (nb === t && Math.abs(m - t) < .01 ? '지금 출발' : '다음 출발 ' + clock(nb));
      if (rec.n !== seen + ',' + a + ',' + b) { rec.n = seen + ',' + a + ',' + b; M.clear(rec); for (let x = 0; x <= seen; x++) { const i = x % a === 0, j = x % b === 0, px = X0 + x * K; if (i && j) rec.append(rc(px - 13, 375, 26, 70, '#ffe066', { rx: 12, stroke: '#b88300', 'stroke-width': 2 })); if (i) rec.append(s('circle', { cx: px, cy: 390, r: 8.5, fill: '#e08a1e', stroke: '#fff', 'stroke-width': 2 })); if (j) rec.append(rc(px - 8, 418, 16, 16, '#2f9e5b', { rx: 3, stroke: '#fff', 'stroke-width': 2 })); } } put(pin, X0 + m * K, 0);
      st.set(0, clock(m)); st.set(1, t + '분');
    }
    function press() { if (busy) return; const t = Math.round(m), i = t % a === 0, j = t % b === 0, L = lcm(a, b), nice = (a === 12 && b === 18) || (a === 18 && b === 12); if (!t) { fb.say('7시는 처음 함께 떠난 때예요. 그 <b>다음</b>을 찾아봐요.', 'r'); return; }
      if (!i || !j) { fb.say(!i && !j ? '지금은 떠나는 버스가 없어요. ' + J(t, '은', '는') + ' ' + a + '의 배수도 ' + b + '의 배수도 아니에요.' : (i ? '마을버스' : '초록 버스') + '만 떠나요. ' + J(t, '은', '는') + ' ' + (i ? b : a) + '의 배수가 아니에요.', 'r'); M.cheer('아직 함께가 아니에요', 'bad'); return; }
      if (t !== L) { fb.say('함께 떠나는 때가 맞아요. 그런데 이보다 <b>먼저</b> 함께 떠난 때가 있어요. 아래 노란 띠를 봐요.', 'r'); return; }
      const go = () => { man.face('happy'); M.art.win(sv, 236, 270); m = t; busy = true; mv.go(1500, (z) => { m = t + 2.9 * z; draw(); }, 'in', () => { m = t; busy = false; if (R.live(sv)) draw(); }); };
      if (nice) { if (goals.ok(0, '7시 36분!')) go(); fb.say('36은 12의 배수이면서 18의 배수인 가장 작은 수예요. 12 = 2 × 2 × 3, 18 = 2 × 3 × 3이라서 최소공배수는 2 × 2 × 3 × 3 = <b>36</b>이에요.', 'g'); }
      else if (L === 60) { if (goals.ok(2, '60분마다 함께!')) go(); fb.say(J(a, '과', '와') + ' ' + b + '의 최소공배수가 <b>60</b>이에요. 매시 정각에 함께 떠나니 외우기 쉬운 시간표예요.', 'g'); }
      else fb.say(J(a, '과', '와') + ' ' + b + '의 최소공배수는 ' + be(L) + ' 그래서 ' + L + '분마다 함께 떠나요.' , ''); }
    let last = null; M.drag(sv, mh, (e) => { if (busy) return; let d = Math.atan2(e.x - CX, CY - e.y) * 30 / Math.PI; let df = d - m % 60; df = ((df + 30) % 60 + 60) % 60 - 30; const x = Math.max(0, Math.min(120, m + df)); if (x === last) return; last = x; m = x; draw(); }, () => { m = Math.round(m); draw(); });
    mh.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopImmediatePropagation(); if (busy) return; m = Math.max(0, Math.min(120, Math.round(m) + d)); draw(); }, true);
    draw(); return () => mv.end();
  });

  /* ================= 욕실 벽 타일: 타일 모서리를 끌어 키운다 ================= */
  const walls = () => { for (;;) { const g = M.pick([12, 15, 18, 20, 24, 30, 36, 40, 45, 60]), p = M.rand(3, 9), q = M.rand(2, 7); if (p > q && M.gcd(p, q) === 1 && g * p <= 360 && g * q <= 240 && g * p >= 120 && p * q <= 40) return [g * p, g * q]; } };
  R.put('g1u1r5', (host) => {
    const mv = moves(), used = {};
    R.rounds(host, 5, (i, S) => {
      let w = 240, hh = 180; if (i) do { [w, hh] = walls(); } while (used[w + ',' + hh] || (w === 240 && hh === 180)); used[w + ',' + hh] = 1;
      const g = M.gcd(w, hh), box = h('div'); S.q.innerHTML = '가로 <b>' + w + ' cm</b>, 세로 <b>' + hh + ' cm</b> 벽이에요. 자르지 않고 붙일 수 있는 <b>가장 큰</b> 정사각형 타일을 찾아요.'; S.body.append(box); S.say('타일의 동그란 손잡이를 끌거나 단추로 크기를 바꿔요. 빨간 곳은 타일이 모자라는 곳이에요.');
      const { fig, side } = R.lay(box), W = 900, H = 424, sv = R.svg(W, H), k = Math.min(560 / w, 310 / hh), X = 92, Y = 62; let z = 50, end = false; while (w % z === 0 || hh % z === 0) z--; fig.append(sv);
      sv.append(M.art.scene('room', { x: 0, y: 0, w: W, h: H, ground: 386, window: false, wall: '#e6f1f6', floor: '#b7a28c' }), rc(X + 6, Y + 8, w * k, hh * k, '#0d1e35', { opacity: .16 }), rc(X, Y, w * k, hh * k, '#cfc6b8', { stroke: '#7c6f5e', 'stroke-width': 4 }));
      const who = M.art.PEOPLE[['minjun', 'seoa', 'doyun', 'jiu', 'haneul'][i % 5]]({ h: 178, pose: 'point', face: 'think' }), wg = s('g'); wg.append(who); at(wg, { transform: 'translate(800,404)' }); sv.append(wg);
      const til = rc(X, Y, 1, 1, M.d3.face('#8fd0ea')), bad = s('g'), line = pa('', 'none', { stroke: '#ffffff', 'stroke-width': 3 }), one = rc(X, Y, 1, 1, '#ffd98a', { stroke: '#b86d12', 'stroke-width': 4 }), num = R.t(0, 0, '', { size: 22 }), hd = s('g', { 'aria-label': '타일 크기 손잡이: 화살표 키로 1 cm씩 바꾸기' }); hd.append(s('circle', { r: 26, fill: '#fff', opacity: .01 }), s('circle', { r: 15, fill: M.d3.ball('#ef7d3c'), stroke: '#fff', 'stroke-width': 3 }), pa('M-6,-6L6,6M6,0V6H0M-6,0V-6H0', 'none', { stroke: '#fff', 'stroke-width': 2.5 }));
      sv.append(til, bad, line, one, pa('M' + X + ',' + (Y - 14) + 'h' + w * k + 'M' + X + ',' + (Y - 21) + 'v14M' + (X + w * k) + ',' + (Y - 21) + 'v14M' + (X - 14) + ',' + Y + 'v' + hh * k + 'M' + (X - 21) + ',' + Y + 'h14M' + (X - 21) + ',' + (Y + hh * k) + 'h14', 'none', { stroke: '#24384d', 'stroke-width': 2.5 }), R.t(X + w * k / 2, Y - 24, '가로 ' + w + ' cm', { size: 22 }));
      const vt = R.t(0, 0, '세로 ' + hh + ' cm', { size: 22 }); at(vt, { transform: 'translate(' + (X - 28) + ',' + (Y + hh * k / 2) + ') rotate(-90)' }); sv.append(vt, num, hd);
      const st = R.stat([['가로에 남는 길이', ''], ['세로에 남는 길이', '']]), eq = R.eq(), step = R.step({ label: '타일 한 변', min: 2, max: 90, value: z, unit: ' cm', on: (v) => { if (end) { step.set(z); return; } z = v; draw(); } }), ok = M.btn('이 타일로 정하기', () => check(), 'primary'), area = h('div', { class: 'rl' }); side.append(step.el, st.el, eq.el, R.btns(ok), area, R.note('벽의 크기는 지어낸 예시예요. 타일 사이의 틈은 생각하지 않아요.'));
      function draw() { const nx = Math.floor(w / z), ny = Math.floor(hh / z), rx = w % z, ry = hh % z, u = z * k; at(til, { width: nx * u, height: ny * u }); at(one, { width: nx && ny ? u : 0, height: nx && ny ? u : 0 }); let d = ''; for (let a = 1; a <= nx; a++) d += 'M' + (X + a * u).toFixed(1) + ',' + Y + 'v' + (ny * u).toFixed(1); for (let a = 1; a <= ny; a++) d += 'M' + X + ',' + (Y + a * u).toFixed(1) + 'h' + (nx * u).toFixed(1); at(line, { d, 'stroke-width': Math.min(3, u / 6) });
        M.clear(bad); const red = (x, y, a, b) => bad.append(rc(x, y, a, b, '#f4a397'), pa(hatch(x, y, a, b), 'none', { stroke: '#b3261e', 'stroke-width': 2, 'stroke-opacity': .55 })); if (rx) red(X + nx * u, Y, rx * k, hh * k); if (ry) red(X, Y + ny * u, nx * u, ry * k);
        put(hd, X + u, Y + u); at(num, { x: X + u / 2, y: Y + u / 2 + 8 }); num.textContent = u > 58 ? z + ' cm' : ''; st.set(0, rx ? '<span style="color:#b3261e">' + rx + ' cm</span>' : '0 cm'); st.set(1, ry ? '<span style="color:#b3261e">' + ry + ' cm</span>' : '0 cm'); eq.set(w + ' ÷ ' + z + ' = ' + nx + (rx ? ' … <em>' + rx + '</em>' : '') + '<br>' + hh + ' ÷ ' + z + ' = ' + ny + (ry ? ' … <em>' + ry + '</em>' : '')); }
      function hatch(x, y, a, b) { let d = ''; for (let t = 14; t < a + b; t += 14) { const x1 = Math.min(t, a), y1 = t - x1, y2 = Math.min(t, b), x2 = t - y2; d += 'M' + (x + x1).toFixed(1) + ',' + (y + y1).toFixed(1) + 'L' + (x + x2).toFixed(1) + ',' + (y + y2).toFixed(1); } return d; }
      function check() { if (end) return; const rx = w % z, ry = hh % z; if (rx || ry) { S.miss(rx && ry ? '가로에 ' + rx + ' cm, 세로에 ' + ry + ' cm가 남아요. ' + J(z, '은', '는') + ' 두 길이의 약수가 아니에요.' : (rx ? '세로는 딱 맞지만 가로에 ' + rx : '가로는 딱 맞지만 세로에 ' + ry) + ' cm가 남아요. 둘 다 나누어떨어지는 수를 찾아요.'); who.face('sad'); return; }
        if (z !== g) { S.miss('딱 맞아요! 그런데 이 타일은 ' + w / z * (hh / z) + '장이나 붙여야 해요. <b>더 큰 것도 있어요.</b>', '더 큰 타일도 있어요'); return; }
        end = true; ok.disabled = true; hd.style.display = 'none'; who.face('happy'); M.cheer('가장 큰 타일이에요!'); S.say('맞아요. ' + J(w, '과', '와') + ' ' + hh + '의 최대공약수는 <b>' + g + '</b>' + (/[013678]$/.test(g) ? '이에요.' : '예요.') + ' 이제 타일이 몇 장 필요한지 구해요.', 'g');
        area.append(R.ask({ label: '필요한 타일', unit: '장', ok: (x) => x === w / g * (hh / g) || (x === w / g + hh / g ? '더하지 말고, 한 줄의 수와 줄의 수를 곱해요.' : x === g ? '그 수는 타일의 한 변이에요.' : '가로 한 줄에 ' + w + ' ÷ ' + g + '장씩, ' + hh + ' ÷ ' + g + '줄이에요.'), win: () => { M.art.win(sv, X + w * k / 2, Y + hh * k / 2); S.win('가로 ' + w / g + '장, 세로 ' + hh / g + '줄이라서 ' + w / g + ' × ' + hh / g + ' = <b>' + w * hh / g / g + '장</b>이에요. 더 큰 타일로는 자르지 않고 붙일 수 없어요.'); } }).el); }
      M.drag(sv, hd, (e) => { if (end) return; const v = Math.max(2, Math.min(90, Math.round(Math.max(e.x - X, e.y - Y) / k))); if (v === z) return; z = v; step.set(z); draw(); });
      hd.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopImmediatePropagation(); if (end) return; z = Math.max(2, Math.min(90, z + d)); step.set(z); draw(); }, true);
      draw();
    }, '타일의 한 변은 가로와 세로의 공약수여야 해요. 가장 큰 타일의 한 변이 최대공약수예요.');
    return () => mv.end();
  });
})();
