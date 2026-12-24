/* 학생 로그인과 내 학습 기록. 로그인하지 않으면 아무것도 저장하지 않는다. 서버(api/jm)가 꺼져 있으면 버튼도 나오지 않는다. */
(function () {
  const { h } = M;
  const plain = (s) => String(s).replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³').replace(/<[^>]+>/g, '');
  const L = (M.learn = { on: false, user: null, keep: false, prog: {}, ready: false });
  const meBtn = document.getElementById('meBtn');
  const now = () => Date.now();
  const today = (t = new Date()) => t.getFullYear() + String(t.getMonth() + 1).padStart(2, '0') + String(t.getDate()).padStart(2, '0');

  /* ---------- 서버와 주고받기 ---------- */
  const call = async (a, body, opt = {}) => {
    let r; try { r = await fetch('/api/jm?a=' + a, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), keepalive: !!opt.keepalive }); }
    catch (e) { const er = new Error('인터넷 연결을 확인하고 다시 해 주세요.'); er.code = 'net'; throw er; }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!j || !j.ok) { const er = new Error((j && j.msg) || '서버에 연결하지 못했어요. 잠시 뒤에 다시 해 주세요.'); er.code = (j && j.code) || 'net'; er.status = r.status; throw er; }
    return j;
  };

  /* ---------- 기록 합치기 (서버와 같은 규칙) ---------- */
  const merge = (k, a, b) => {
    if (!a) return b; if (!b) return a;
    if (k === '_days') return { days: [...new Set([...(a.days || []), ...(b.days || [])])].sort().slice(-400) };
    const mx = (x) => Math.max(a[x] || 0, b[x] || 0), later = (x) => ((b[x] || 0) >= (a[x] || 0) ? b : a);
    const r = { v: mx('v'), s: mx('s'), ok: mx('ok'), t: mx('t'), f: Math.min(a.f || Infinity, b.f || Infinity) }; if (!isFinite(r.f)) r.f = 0;
    const d = later('dt'); if (d.dt) { r.dn = d.dn; r.dt = d.dt; }
    if (a.q || b.q) { const qa = a.q || {}, qb = b.q || {}, q = (qb.t || 0) >= (qa.t || 0) ? qb : qa; r.q = Object.assign({}, q, { b: Math.max(qa.b || 0, qb.b || 0), c: Math.max(qa.c || 0, qb.c || 0) }); }
    const m = later('mt'); if (m.mt) { r.m = m.m; r.mt = m.mt; }
    return r;
  };
  const PK = (id) => 'jm-lp-' + id;
  const dirty = new Set(); let timer = 0, saving = null, saveState = 'ok', savedAt = 0;
  const stash = () => { if (!L.user) return; try { if (!dirty.size) localStorage.removeItem(PK(L.user.id)); else { const o = {}; dirty.forEach((k) => (o[k] = L.prog[k])); localStorage.setItem(PK(L.user.id), JSON.stringify(o)); } } catch (e) {} };
  const rec = (id) => L.prog[id] || (L.prog[id] = { v: 0, s: 0, ok: 0, f: 0, t: 0 });
  const touch = (id, wait = 4000) => { if (!L.user) return; dirty.add(id); stash(); const at = now() + wait; if (!timer || at < timer.at) { if (timer) clearTimeout(timer.h); timer = { at, h: setTimeout(() => { timer = 0; flush(); }, wait) }; } state(); };
  async function flush(opt = {}) {
    if (!L.user) return true;
    if (saving) { await saving; }
    if (!L.user || !dirty.size) return true;
    const uid = L.user.id, keys = [...dirty], sent = {}; keys.forEach((k) => (sent[k] = JSON.stringify(L.prog[k])));
    saving = (async () => {
      try {
        const items = {}; keys.forEach((k) => (items[k] = L.prog[k]));
        const r = await call('save', { uid, items }, opt);
        if (!L.user || L.user.id !== uid) return true;
        keys.forEach((k) => { if (JSON.stringify(L.prog[k]) === sent[k]) dirty.delete(k); if (r.prog[k]) L.prog[k] = merge(k, r.prog[k], L.prog[k]); });
        saveState = 'ok'; savedAt = now(); stash(); state(); return true;
      } catch (e) {
        saveState = 'wait';
        if (e.code === 'login' || e.code === 'other') { stash(); setUser(null); toast('로그인이 풀렸어요. 다시 로그인하면 이어서 저장돼요.'); }
        else if (!timer) timer = { at: now() + 30000, h: setTimeout(() => { timer = 0; flush(); }, 30000) };
        state(); return false;
      }
    })();
    const ok = await saving; saving = null; return ok;
  }
  L.flush = flush;
  addEventListener('online', () => flush());
  const hide = () => { commitTime(); if (dirty.size) flush({ keepalive: true }); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') hide(); });
  addEventListener('pagehide', hide);

  /* ---------- 활동 따라가기 ---------- */
  let cur = null, sec = 0, lastIn = now(), bar = null;
  const enter = () => { if (!cur || !L.user || cur._in) return; cur._in = true; const r = rec(cur.act.id); r.v++; r.t = now(); if (!r.f) r.f = r.t; const d = L.prog._days || (L.prog._days = { days: [] }); if (!d.days.includes(today())) { d.days.push(today()); dirty.add('_days'); } touch(cur.act.id, 6000); };
  const commitTime = () => { if (!cur || !L.user || !sec) return; const r = rec(cur.act.id); r.s += sec; r.t = now(); sec = 0; dirty.add(cur.act.id); stash(); };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((e) => addEventListener(e, () => { lastIn = now(); }, { passive: true, capture: true }));
  setInterval(() => {
    if (!L.user) return;
    if (cur && document.visibilityState === 'visible' && now() - lastIn < 90000) { sec++; if (sec >= 60) { commitTime(); touch(cur.act.id, 1500); } }
    /* 함께 쓰는 기기: 40분 동안 아무것도 하지 않으면 로그아웃 */
    if (!L.keep && now() - lastIn > 40 * 60000) logout(true);
  }, 1000);
  addEventListener('hashchange', () => { commitTime(); if (dirty.size) touch([...dirty][0], 1500); cur = null; bar = null; });
  const prevAct = M.onAct;
  M.onAct = (act, main) => { prevAct && prevAct(act, main); cur = { act, main }; sec = 0; enter(); drawBar(); L.decorate(); };
  const setDone = (id, on) => { const r = rec(id); r.dn = on ? 1 : 0; r.dt = now(); touch(id, 1200); drawBar(); L.decorate(); };
  const cheer0 = M.cheer;
  M.cheer = (msg, kind = 'good') => { cheer0(msg, kind); if (kind !== 'good' || !cur || !L.user) return; const r = rec(cur.act.id); r.ok++; r.t = now(); touch(cur.act.id); if (r.ok >= 3 && !r.dt && cur.act.kind !== 'quiz') setDone(cur.act.id, true); else drawBar(true); };
  /* 퀴즈: 한 문제를 풀 때마다 core.js가 알려 준다 */
  M.onQuiz = (e) => {
    if (!cur || !L.user || cur.act.kind !== 'quiz') return;
    const id = cur.act.id, r = rec(id), q = r.q || (r.q = { b: 0, l: 0, n: e.n, c: 0, w: [], t: 0 }); q.n = e.n; q.w = q.w.filter((k) => k !== e.k); if (!e.first) q.w.push(e.k); q.t = r.t = now();
    if (e.done && !e.part) { q.l = e.score; q.b = Math.max(q.b, e.score); q.c++; if (!r.dn) { r.dn = 1; r.dt = now(); } }
    touch(id, e.done ? 600 : 4000); drawBar(true); L.decorate();
  };
  L.wrong = () => { if (!cur || !L.user) return []; const r = L.prog[cur.act.id]; return r && r.q ? r.q.w.slice().sort((a, b) => a - b) : []; };

  const done = (id) => { const r = L.prog[id]; return !!(r && r.dn); };
  const seen = (id) => { const r = L.prog[id]; return !!(r && r.v); };
  L.done = done;
  const hm = (s) => { const m = Math.round(s / 60); return m < 1 ? (s ? '1분 미만' : '0분') : m < 60 ? m + '분' : Math.floor(m / 60) + '시간' + (m % 60 ? ' ' + (m % 60) + '분' : ''); };

  /* 활동 아래 '내 기록' 줄 */
  function drawBar(keepMemo) {
    if (!cur) return;
    const stage = cur.main.querySelector('.stage'); if (!stage) return;
    if (!L.user) { if (bar) { bar.remove(); bar = null; } if (L.on && M.isSolo && M.isSolo() && !cur.main.querySelector('.lm-guest')) stage.after(h('div', { class: 'lm-guest' }, h('span', null, '로그인하면 해낸 활동과 퀴즈 점수를 저장할 수 있어요.'), M.btn('로그인', () => openAuth('login'), 'sm'))); return; }
    const g = cur.main.querySelector('.lm-guest'); if (g) g.remove();
    const id = cur.act.id, r = L.prog[id] || { v: 0, s: 0, ok: 0 };
    if (!bar || !bar.isConnected) { bar = h('section', { class: 'lm-bar', 'aria-label': '내 기록' }); stage.after(bar); keepMemo = false; }
    const info = h('div', { class: 'lm-row' },
      h('button', { class: 'btn sm lm-done' + (r.dn ? ' on' : ''), 'aria-pressed': r.dn ? 'true' : 'false', onclick: () => setDone(id, !r.dn) }, r.dn ? '✓ 해냈어요' : '다 했으면 눌러요'),
      h('span', { class: 'lm-st' }, '맞힌 횟수 ', h('b', null, r.ok || 0)),
      r.q && r.q.c ? h('span', { class: 'lm-st' }, '최고 점수 ', h('b', null, r.q.b + ' / ' + r.q.n)) : null,
      r.q && r.q.w.length ? h('span', { class: 'lm-st' }, '다시 볼 문제 ', h('b', null, r.q.w.length + '개')) : null,
      h('span', { class: 'lm-save', 'data-lmstate': '1' }), h('a', { class: 'btn sm', href: '#/me' }, '내 학습'));
    if (keepMemo && bar.firstChild) bar.replaceChild(info, bar.firstChild);
    else {
      const cnt = h('small', null, ''), ta = h('textarea', { rows: 3, maxlength: 500, placeholder: '알게 된 것이나 헷갈린 것을 적어 두세요. 이름이나 전화번호는 적지 마세요.', 'aria-label': '내 노트', oninput: () => { const x = rec(id); x.m = ta.value; x.mt = now(); cnt.textContent = [...ta.value].length + ' / 500'; touch(id, 2500); } });
      ta.value = r.m || ''; cnt.textContent = [...ta.value].length + ' / 500';
      M.clear(bar).append(info, h('details', { class: 'lm-memo', open: r.m ? true : null }, h('summary', null, '내 노트'), ta, cnt));
    }
    state();
  }
  function state() { document.querySelectorAll('[data-lmstate]').forEach((el) => { el.textContent = !L.user ? '' : dirty.size ? (saveState === 'wait' ? '연결되면 저장할게요' : '저장하는 중') : '저장했어요'; el.classList.toggle('wait', dirty.size > 0 && saveState === 'wait'); }); }

  /* 목차와 단원 카드에 해낸 표시 */
  L.decorate = () => {
    document.querySelectorAll('.side a.item, .ulist li > a').forEach((a) => {
      const id = (a.getAttribute('href') || '').split('/')[2]; const host = a.classList.contains('item') ? a : a.parentElement; let t = host.querySelector('.lm-tick');
      const st = !L.user ? '' : done(id) ? 'done' : seen(id) ? 'seen' : '';
      if (!st) { if (t) t.remove(); return; }
      if (!t) { t = h('i', { class: 'lm-tick' }); host.firstChild.after(t); }
      t.className = 'lm-tick ' + st; t.textContent = st === 'done' ? '✓' : ''; t.title = st === 'done' ? '해냈어요' : '해 보는 중'; t.setAttribute('role', 'img'); t.setAttribute('aria-label', t.title);
    });
    document.querySelectorAll('.ucard').forEach((c) => {
      const u = (c.getAttribute('href') || '').slice(2); let p = c.querySelector('.lm-up'); if (!L.user) { if (p) p.remove(); return; }
      const [n, t] = unitN(u); if (!p) { p = h('div', { class: 'lm-up' }); c.querySelector('.ubody').append(p); }
      M.clear(p).append(h('span', { class: 'lm-track' }, h('i', { style: { width: (t ? n / t * 100 : 0) + '%' } })), h('small', null, '해낸 활동 ' + n + ' / ' + t));
    });
    const hi = document.querySelector('.hero-info'); if (hi && L.on && !hi.querySelector('.lm-hi')) hi.append(h('li', { class: 'lm-hi' }, h('b', null, '기록'), '학생이 로그인하면 해낸 활동과 퀴즈 점수를 저장'));
  };
  M.onList = L.decorate;
  /* 휴대폰으로 함께 하는 활동과 협동 활동은 혼자 해낼 수 없으므로 세지 않는다 */
  const countable = (a) => a.kind !== 'live' && a.kind !== 'team';
  const unitActs = (u) => Object.values(M.acts).filter((a) => a.unit === u && countable(a)).sort((a, b) => a.sec - b.sec || (a.order || 0) - (b.order || 0) || (a.page || 0) - (b.page || 0));
  const unitN = (u) => { const l = unitActs(u); return [l.filter((a) => done(a.id)).length, l.length]; };

  /* ---------- 로그인 상태 ---------- */
  function setUser(u, prog, keep) {
    L.user = u || null; L.keep = !!keep; dirty.clear(); saveState = 'ok'; lastIn = now(); if (timer) { clearTimeout(timer.h); timer = 0; }
    L.prog = u ? prog || {} : {}; if (cur) { cur._in = false; sec = 0; }
    if (u) { try { const p = JSON.parse(localStorage.getItem(PK(u.id)) || 'null'); if (p) Object.keys(p).forEach((k) => { L.prog[k] = merge(k, L.prog[k], p[k]); dirty.add(k); }); } catch (e) {} if (dirty.size) touch([...dirty][0], 800); enter(); }
    meBtn.hidden = !L.on; M.clear(meBtn).append(u ? h('span', { class: 'lm-nm' }, u.nick) : '로그인'); meBtn.classList.toggle('in', !!u); meBtn.title = u ? '내 학습 보기' : '학생 로그인';
    if (bar) { bar.remove(); bar = null; } drawBar(); L.decorate(); if (/^#\/me\b/.test(location.hash) && M.route) M.route();
  }
  meBtn.onclick = () => { if (L.user) location.hash = '#/me'; else openAuth('login'); };
  async function logout(auto) {
    commitTime(); const ok = await flush();
    if (!ok && dirty.size && !auto && !confirm('인터넷이 끊겨서 아직 저장하지 못한 기록이 있어요. 지금 로그아웃하면 그 기록은 사라져요. 로그아웃할까요?')) return;
    const id = L.user && L.user.id; try { await call('logout'); } catch (e) { if (!auto) { toast('인터넷이 끊겨서 로그아웃하지 못했어요. 연결된 뒤 다시 눌러 주세요.'); return; } }
    if (id && !auto) { try { localStorage.removeItem(PK(id)); } catch (e) {} }
    setUser(null); if (/^#\/me\b/.test(location.hash)) location.hash = '#/'; toast(auto ? '오래 쓰지 않아서 로그아웃했어요.' : '로그아웃했어요.');
  }
  const toast = (t) => cheer0(t, 'info');

  /* ---------- 로그인 창 ---------- */
  const field = (label, attrs, hint) => { const inp = h('input', Object.assign({ class: 'lm-in' }, attrs)); return { inp, el: h('label', { class: 'lm-f' }, h('span', null, label), inp, hint ? h('small', null, hint) : null) }; };
  let dlg = null;
  const close = () => { const d = dlg; dlg = null; if (d) { d.close(); d.remove(); } };
  const box = (title, ...kids) => { close(); const d = (dlg = h('dialog', { class: 'lm-dlg', 'aria-label': title })); d.addEventListener('close', () => { d.remove(); if (dlg === d) dlg = null; }); dlg.append(h('div', { class: 'lm-dh' }, h('h2', null, title), h('button', { class: 'lm-x', 'aria-label': '닫기', onclick: close }, '✕')), ...kids); document.body.append(dlg); dlg.showModal(); return dlg; };
  const form = (label, run, ...kids) => { const err = h('p', { class: 'lm-err', role: 'alert' }), b = h('button', { class: 'btn primary', type: 'submit' }, label); return h('form', { class: 'lm-form', onsubmit: async (e) => { e.preventDefault(); if (b.disabled) return; err.textContent = ''; b.disabled = true; try { await run(); } catch (x) { err.textContent = x.message; } b.disabled = false; } }, ...kids, err, b); };
  const keepBox = () => { const c = h('input', { type: 'checkbox' }); return { c, el: h('label', { class: 'lm-ck' }, c, h('span', null, '이 기기에서 계속 로그인하기', h('small', null, '내 휴대폰이나 내 컴퓨터에서만 켜세요.'))) }; };
  const showCode = (code, title) => { const d = box(title, h('p', { class: 'lm-p' }, '비밀번호를 잊었을 때 쓰는 ', h('b', null, '복구 코드'), '예요. 지금 한 번만 보여 드려요. 공책이나 휴대폰 메모에 적어 두세요.'), h('div', { class: 'lm-code' }, code), h('div', { class: 'lm-row' }, M.btn('복사하기', async (e) => { try { await navigator.clipboard.writeText(code); toast('복사했어요'); } catch (x) { toast('복사하지 못했어요. 직접 적어 주세요.'); } }, 'sm'), M.btn('적어 두었어요', close, 'sm primary'))); return d; };
  function openAuth(tab) {
    const tabs = h('div', { class: 'lm-tabs' }, [['login', '로그인'], ['signup', '처음이에요'], ['reset', '비밀번호를 잊었어요']].map(([k, t]) => h('button', { class: k === tab ? 'on' : '', 'aria-pressed': k === tab ? 'true' : 'false', onclick: () => openAuth(k) }, t)));
    const id = field('아이디', { type: 'text', name: 'username', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 16, required: true }, tab === 'signup' ? '영어 소문자로 시작, 숫자와 _ 가능, 4~16자' : null);
    const pw = field(tab === 'reset' ? '새 비밀번호' : '비밀번호', { type: 'password', name: 'password', autocomplete: tab === 'login' ? 'current-password' : 'new-password', maxlength: 100, required: true }, tab === 'login' ? null : '8자 이상. 다른 곳에서 쓰는 비밀번호는 피하세요.');
    const pw2 = field(tab === 'reset' ? '새 비밀번호 한 번 더' : '비밀번호 한 번 더', { type: 'password', name: 'password2', autocomplete: 'new-password', maxlength: 100, required: true }), kp = keepBox();
    const same = () => { if (pw.inp.value !== pw2.inp.value) throw new Error('두 비밀번호가 서로 달라요.'); };
    let f;
    if (tab === 'login') f = form('로그인', async () => { const r = await call('login', { id: id.inp.value, pw: pw.inp.value, keep: kp.c.checked }); close(); setUser(r.user, r.prog, r.keep); toast(r.user.nick + '님, 반가워요'); }, id.el, pw.el, kp.el);
    else if (tab === 'signup') {
      const nk = field('별명', { type: 'text', name: 'nickname', autocomplete: 'off', maxlength: 10, required: true }, '진짜 이름 대신 별명을 쓰세요. 1~10자'), gr = h('select', { class: 'lm-in' }, M.grades.map((x) => h('option', { value: x.g, selected: x.g === M.grade || null }, x.name))), ag = h('input', { type: 'checkbox', required: true });
      f = form('가입하기', async () => { same(); const r = await call('signup', { id: id.inp.value, pw: pw.inp.value, nick: nk.inp.value, grade: +gr.value, agree: ag.checked, keep: kp.c.checked }); setUser(r.user, r.prog, r.keep); showCode(r.code, '가입했어요'); },
        id.el, nk.el, h('label', { class: 'lm-f' }, h('span', null, '학년'), gr), pw.el, pw2.el, kp.el,
        h('div', { class: 'lm-note' }, h('b', null, '저장하는 것'), h('p', null, '아이디, 별명, 학년, 알아볼 수 없게 바꾼 비밀번호, 학습 기록(해 본 활동, 맞힌 횟수, 퀴즈 점수, 공부한 시간과 날짜, 내 노트). 이름, 이메일, 전화번호는 받지 않아요. 탈퇴하면 바로 지우고, 1년 동안 로그인하지 않아도 지워요.'), h('a', { href: '#/privacy', onclick: close }, '자세히 보기')),
        h('label', { class: 'lm-ck' }, ag, h('span', null, '읽었고, 저장하는 데 동의해요.', h('small', null, '만 14세 미만이면 먼저 보호자에게 보여 드리고 허락을 받아 주세요.'))));
    } else {
      const cd = field('복구 코드', { type: 'text', name: 'code', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 20, required: true, placeholder: 'ABCD-EFGH-JKMN' }, '가입할 때 받은 12글자 코드예요.');
      f = form('비밀번호 바꾸기', async () => { same(); const r = await call('reset', { id: id.inp.value, code: cd.inp.value, pw: pw.inp.value }); setUser(r.user, r.prog, r.keep); showCode(r.code, '비밀번호를 바꿨어요'); }, id.el, cd.el, pw.el, pw2.el);
    }
    box('내 학습 기록', tabs, f); id.inp.focus();
  }
  L.open = openAuth;

  /* ---------- 내 학습 페이지 ---------- */
  M.pages = M.pages || {};
  let meGrade = 0;
  M.pages.me = { title: '내 학습', mount(stage) {
    if (!L.user) { stage.append(h('div', { class: 'lm-empty' }, h('p', null, !L.ready ? '불러오는 중이에요.' : L.on ? '로그인하면 여기에서 내 학습 기록을 볼 수 있어요.' : '지금은 로그인 기능을 쓸 수 없어요.'), L.on ? M.btn('로그인', () => openAuth('login'), 'primary') : null)); return; }
    commitTime();
    const u = L.user, ids = Object.keys(L.prog).filter((k) => M.acts[k]), sum = (k) => ids.reduce((a, i) => a + (L.prog[i][k] || 0), 0), days = (L.prog._days && L.prog._days.days) || [];
    const href = (a) => '#/' + a.unit + '/' + a.id, last = ids.slice().sort((a, b) => (L.prog[b].t || 0) - (L.prog[a].t || 0))[0];
    const nDone = ids.filter((i) => done(i) && countable(M.acts[i])).length;
    const gInfo = u.grade && M.gradeInfo(u.grade);
    stage.append(h('div', { class: 'lm-head' }, h('div', { class: 'lm-av', 'aria-hidden': 'true' }, [...u.nick][0]), h('div', { class: 'lm-who' }, h('h2', null, u.nick + '님의 학습 기록'), h('p', null, (gInfo ? gInfo.name + ' · ' : '') + '아이디 ' + u.id + ' · ', h('span', { 'data-lmstate': '1' }))), h('div', { class: 'lm-row' }, last ? h('a', { class: 'btn primary', href: href(M.acts[last]) }, '이어서 하기') : h('a', { class: 'btn primary', href: '#/g' + (u.grade || M.grade) }, '활동 고르기'), M.btn('로그아웃', () => logout()))));
    if (last) stage.append(h('p', { class: 'lm-last' }, '마지막 활동: ', h('a', { href: href(M.acts[last]) }, plain(M.acts[last].title))));
    stage.append(h('div', { class: 'lm-tiles' }, [['해낸 활동', nDone + '개'], ['맞힌 횟수', sum('ok') + '번'], ['공부한 시간', hm(sum('s'))], ['공부한 날', days.length + '일']].map(([a, b]) => h('div', { class: 'lm-tile' }, h('small', null, a), h('b', null, b)))));
    /* 최근 5주 */
    const cal = h('div', { class: 'lm-cal', role: 'img', 'aria-label': '최근 5주 동안 공부한 날 ' }), t0 = new Date(); t0.setHours(12, 0, 0, 0); const s0 = new Date(t0); s0.setDate(t0.getDate() - t0.getDay() - 28); let hitN = 0;
    '일월화수목금토'.split('').forEach((d) => cal.append(h('span', { class: 'hd' }, d)));
    for (let i = 0; i < 35; i++) { const d = new Date(s0); d.setDate(s0.getDate() + i); const on = days.includes(today(d)), fut = d > t0; if (on) hitN++; cal.append(h('span', { class: (on ? 'on' : '') + (fut ? ' fut' : '') + (today(d) === today() ? ' td' : '') }, d.getDate())); }
    cal.setAttribute('aria-label', '최근 5주 동안 공부한 날 ' + hitN + '일');
    /* 단원별 */
    meGrade = meGrade || u.grade || M.grade; const uBox = h('div', { class: 'lm-units' }), open = new Set();
    const seg = M.seg(M.grades.map((x) => ({ value: x.g, label: x.short })), meGrade, (g) => { meGrade = g; drawU(); });
    const drawU = () => { M.clear(uBox); M.gradeUnits(meGrade).forEach((un) => { const l = unitActs(un.id), [n, t] = unitN(un.id), op = open.has(un.id); uBox.append(h('div', { class: 'lm-unit' }, h('button', { class: 'lm-ub', 'aria-expanded': op ? 'true' : 'false', onclick: () => { op ? open.delete(un.id) : open.add(un.id); drawU(); } }, h('b', null, un.no + '. ' + un.title), h('span', { class: 'lm-track' }, h('i', { style: { width: (t ? n / t * 100 : 0) + '%' } })), h('em', null, n + ' / ' + t), h('span', { class: 'lm-ar' }, op ? '▲' : '▼')),
      op ? h('ul', null, l.map((a) => { const r = L.prog[a.id]; return h('li', null, h('i', { class: 'lm-tick ' + (done(a.id) ? 'done' : seen(a.id) ? 'seen' : 'no') }, done(a.id) ? '✓' : ''), h('a', { href: href(a), html: a.title }), h('small', null, r && r.q && r.q.c ? '최고 ' + r.q.b + ' / ' + r.q.n : r && r.ok ? '맞힌 횟수 ' + r.ok : r && r.v ? '해 보는 중' : '')); })) : null)); }); };
    drawU();
    stage.append(h('div', { class: 'lm-two' }, h('section', { class: 'lm-card' }, h('h3', null, '단원별로 해낸 활동'), seg, uBox, h('p', { class: 'lm-hint' }, '세 번 맞히거나 "다 했으면 눌러요"를 누르면 해낸 활동이 돼요. 퀴즈는 끝까지 풀면 돼요. 휴대폰으로 함께 하는 활동은 세지 않아요.')), h('section', { class: 'lm-card' }, h('h3', null, '최근 5주'), cal)));
    /* 퀴즈 */
    const qz = ids.filter((i) => L.prog[i].q && L.prog[i].q.n).sort((a, b) => L.prog[b].q.t - L.prog[a].q.t);
    stage.append(h('section', { class: 'lm-card' }, h('h3', null, '퀴즈 점수'), qz.length ? h('ul', { class: 'lm-qz' }, qz.map((i) => { const a = M.acts[i], q = L.prog[i].q, un = M.unitOf(a.unit); return h('li', null, h('div', null, h('b', null, M.gradeInfo(un.grade).short + ' ' + un.no + '. ' + un.title), h('small', null, q.c ? '최고 ' + q.b + ' / ' + q.n + ' · 최근 ' + q.l + ' / ' + q.n + ' · 끝까지 푼 횟수 ' + q.c : '아직 끝까지 풀지 않았어요')), q.w.length ? h('button', { class: 'btn sm primary', onclick: () => { try { sessionStorage.setItem('jm-wrong', i); } catch (e) {} location.hash = href(a); } }, '틀린 문제 ' + q.w.length + '개 다시 풀기') : h('a', { class: 'btn sm', href: href(a) }, q.c ? '다시 풀기' : '이어서 풀기')); })) : h('p', { class: 'lm-hint' }, '단원 끝의 보스 퀴즈를 풀면 점수와 틀린 문제가 여기에 모여요. 점수는 한 번에 맞힌 문제의 수예요.')));
    /* 노트 */
    const nt = ids.filter((i) => L.prog[i].m).sort((a, b) => L.prog[b].mt - L.prog[a].mt);
    stage.append(h('section', { class: 'lm-card' }, h('h3', null, '내 노트'), nt.length ? h('ul', { class: 'lm-nt' }, nt.map((i) => h('li', null, h('a', { href: href(M.acts[i]) }, plain(M.acts[i].title)), h('p', null, L.prog[i].m)))) : h('p', { class: 'lm-hint' }, '활동 아래의 "내 노트"에 적은 글이 여기에 모여요.')));
    /* 계정 */
    const nk = field('별명', { type: 'text', maxlength: 10, required: true, value: u.nick }), gr = h('select', { class: 'lm-in' }, M.grades.map((x) => h('option', { value: x.g, selected: x.g === u.grade || null }, x.name)));
    const p0 = field('지금 비밀번호', { type: 'password', autocomplete: 'current-password', required: true }), p1 = field('새 비밀번호', { type: 'password', autocomplete: 'new-password', required: true }, '8자 이상'), p2 = field('새 비밀번호 한 번 더', { type: 'password', autocomplete: 'new-password', required: true });
    const c0 = field('비밀번호', { type: 'password', autocomplete: 'current-password', required: true }), w0 = field('비밀번호', { type: 'password', autocomplete: 'current-password', required: true });
    const uName = () => h('input', { type: 'text', autocomplete: 'username', value: u.id, hidden: true, readonly: true });
    stage.append(h('details', { class: 'lm-card lm-acc' }, h('summary', null, '계정 관리'), h('div', { class: 'lm-accs' },
      h('div', null, h('h4', null, '별명과 학년'), form('바꾸기', async () => { const r = await call('profile', { nick: nk.inp.value, grade: +gr.value }); L.user = r.user; M.clear(meBtn).append(h('span', { class: 'lm-nm' }, r.user.nick)); meGrade = r.user.grade || meGrade; toast('바꿨어요'); M.route(); }, nk.el, h('label', { class: 'lm-f' }, h('span', null, '학년'), gr))),
      h('div', null, h('h4', null, '비밀번호 바꾸기'), form('바꾸기', async () => { if (p1.inp.value !== p2.inp.value) throw new Error('두 비밀번호가 서로 달라요.'); await call('password', { old: p0.inp.value, pw: p1.inp.value }); [p0, p1, p2].forEach((x) => (x.inp.value = '')); toast('비밀번호를 바꿨어요. 다른 기기는 모두 로그아웃돼요.'); }, uName(), p0.el, p1.el, p2.el)),
      h('div', null, h('h4', null, '복구 코드 새로 받기'), h('p', { class: 'lm-hint' }, '코드를 잃어버렸을 때 새로 받아요. 예전 코드는 쓸 수 없게 돼요.'), form('새 코드 받기', async () => { const r = await call('code', { pw: c0.inp.value }); c0.inp.value = ''; showCode(r.code, '새 복구 코드'); }, uName(), c0.el)),
      h('div', null, h('h4', null, '내 기록 파일로 받기'), h('p', { class: 'lm-hint' }, '엑셀에서 열 수 있는 파일이에요.'), M.btn('파일 받기', exportCsv)),
      h('div', null, h('h4', null, '탈퇴하기'), h('p', { class: 'lm-hint' }, '계정과 학습 기록을 모두 지워요. 되돌릴 수 없어요.'), form('모두 지우고 탈퇴하기', async () => { if (!confirm('계정과 학습 기록을 모두 지울까요? 되돌릴 수 없어요.')) return; await call('wipe', { pw: w0.inp.value }); try { localStorage.removeItem(PK(u.id)); } catch (e) {} setUser(null); location.hash = '#/'; toast('탈퇴했어요. 기록을 모두 지웠어요.'); }, uName(), w0.el)))));
    state();
  } };
  function exportCsv() {
    /* =, +, -, @로 시작하는 글은 엑셀이 수식으로 읽지 않게 앞에 '를 붙인다 */
    const q = (v) => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, d = (t) => (t ? new Date(t).toLocaleString('ko-KR') : '');
    const rows = [['학년', '단원', '활동', '해낸 활동', '연 횟수', '맞힌 횟수', '공부한 시간(분)', '퀴즈 최고 점수', '퀴즈 문제 수', '마지막으로 한 때', '내 노트']];
    M.units.slice().sort((a, b) => a.grade - b.grade).forEach((u) => Object.values(M.acts).filter((a) => a.unit === u.id && L.prog[a.id]).forEach((a) => { const r = L.prog[a.id]; rows.push([u.grade, u.no + '. ' + u.title, plain(a.title), r.dn ? '예' : '', r.v, r.ok, Math.round(r.s / 6) / 10, r.q && r.q.c ? r.q.b : '', r.q ? r.q.n : '', d(r.t), r.m || '']); }));
    const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + rows.map((x) => x.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: '내학습기록_' + today() + '.csv' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  /* ---------- 개인정보 안내 ---------- */
  M.pages.privacy = { title: '학습 기록과 개인정보 안내', mount(stage) {
    const S = (t, ...k) => h('section', { class: 'lm-card' }, h('h3', null, t), ...k), ul = (...x) => h('ul', { class: 'lm-ul' }, x.map((t) => h('li', null, t)));
    stage.append(S('로그인하지 않아도 돼요', h('p', null, '모든 활동은 로그인 없이 쓸 수 있어요. 로그인하지 않으면 학습 기록을 서버에 보내지 않아요.')),
      S('저장하는 것', ul('아이디, 별명, 학년', '비밀번호와 복구 코드: 원래 글자를 알 수 없게 바꾼 값만 저장해요.', '학습 기록: 해 본 활동, 맞힌 횟수, 퀴즈 점수와 틀린 문제 번호, 공부한 시간과 날짜, 내 노트에 적은 글', '로그인을 유지하는 쿠키 하나. 광고나 추적에는 쓰지 않아요.'), h('p', null, '이름, 이메일, 전화번호, 학교, 반, 번호는 받지 않아요. 별명과 내 노트에도 적지 마세요.')),
      S('쓰는 곳', h('p', null, '학생이 자기 학습 기록을 다시 보고 이어서 공부하는 데에만 써요. 다른 학생에게는 보이지 않아요.')),
      S('보관하는 곳과 기간', ul('사이트는 Vercel, 기록은 Neon이라는 회사의 데이터베이스에 보관해요. 기록이 있는 서버는 싱가포르에 있어요.', '탈퇴하면 계정과 기록을 바로 지워요. 1년 동안 로그인하지 않은 계정도 지워요. 데이터베이스 회사가 만들어 두는 백업에서는 조금 더 늦게 사라질 수 있어요.', '비밀번호를 마구 넣어 보는 일을 막으려고 접속한 곳을 알아볼 수 없는 값으로 바꾸어 한 시간까지만 세어 둬요.')),
      S('내가 할 수 있는 것', ul('내 학습의 "계정 관리"에서 별명과 비밀번호를 바꾸고, 기록을 파일로 받고, 탈퇴할 수 있어요.', '만 14세 미만이면 가입하기 전에 보호자의 허락을 받아 주세요.', '궁금한 점은 수학 선생님께 물어보세요.')));
  } };

  /* ---------- 처음 열 때 ---------- */
  (async () => {
    let r = null; try { r = await call('me'); L.on = true; } catch (e) { L.on = false; }
    L.ready = true; setUser(r && r.user, r && r.prog, r && r.keep);
  })();
})();
