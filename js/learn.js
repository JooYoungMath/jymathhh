/* 학생·선생님 로그인과 내 학습 기록. 로그인하지 않으면 아무것도 저장하지 않는다. 서버(api/jm)가 꺼져 있으면 버튼도 나오지 않는다. */
(function () {
  const { h } = M;
  const plain = (s) => String(s).replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³').replace(/<[^>]+>/g, '');
  const L = (M.learn = { on: false, user: null, keep: false, prog: {}, ready: false });
  const meBtn = document.getElementById('meBtn');
  const now = () => Date.now();
  const today = (t = new Date()) => t.getFullYear() + String(t.getMonth() + 1).padStart(2, '0') + String(t.getDate()).padStart(2, '0');

  /* ---------- 선생님인지 학생인지 ----------
     휴대폰 활동 열기, 오늘 수업 순서, 교사 메모는 선생님에게만 보인다. 서버가 잠깐 안 될 때도 수업은 할 수 있게,
     이 기기에서 마지막으로 로그인한 사람이 선생님이면 그 표시(jm-tch)를 믿는다. */
  const TF = 'jm-tch', flag = () => { try { return localStorage.getItem(TF) === '1'; } catch (e) { return false; } };
  const setFlag = (on) => { try { on ? localStorage.setItem(TF, '1') : localStorage.removeItem(TF); } catch (e) {} };
  M.isTeacher = () => (L.user ? L.user.role === 'teacher' : (!L.ready || !L.on) && flag());
  const stu = () => !!L.user && L.user.role !== 'teacher'; /* 기록은 학생만 남긴다 */
  const roleClass = () => { document.body.classList.toggle('teacher', M.isTeacher()); document.body.classList.toggle('student', stu()); };
  roleClass();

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
  const touch = (id, wait = 4000) => { if (!stu()) return; dirty.add(id); stash(); const at = now() + wait; if (!timer || at < timer.at) { if (timer) clearTimeout(timer.h); timer = { at, h: setTimeout(() => { timer = 0; flush(); }, wait) }; } state(); };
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
  const enter = () => { if (!cur || !stu() || cur._in || cur.act.kind === 'live' || cur.act.kind === 'team') return; cur._in = true; const r = rec(cur.act.id); r.v++; r.t = now(); if (!r.f) r.f = r.t; const d = L.prog._days || (L.prog._days = { days: [] }); if (!d.days.includes(today())) { d.days.push(today()); dirty.add('_days'); } touch(cur.act.id, 6000); };
  const commitTime = () => { if (!cur || !stu() || !sec || !cur._in) return; const r = rec(cur.act.id); r.s += sec; r.t = now(); sec = 0; dirty.add(cur.act.id); stash(); };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((e) => addEventListener(e, () => { lastIn = now(); }, { passive: true, capture: true }));
  setInterval(() => {
    if (!L.user) return;
    if (cur && document.visibilityState === 'visible' && now() - lastIn < 90000) { sec++; if (sec >= 60) { commitTime(); touch(cur.act.id, 1500); } }
    /* 함께 쓰는 기기: 학생은 40분, 선생님은 3시간 동안 아무것도 하지 않으면 로그아웃 */
    if (!L.keep && now() - lastIn > (stu() ? 40 : 180) * 60000) logout(true);
  }, 1000);
  addEventListener('hashchange', () => { commitTime(); if (dirty.size) touch([...dirty][0], 1500); cur = null; bar = null; clearTimeout(liveT); liveId = ''; });
  const prevAct = M.onAct;
  M.onAct = (act, main) => { prevAct && prevAct(act, main); cur = { act, main }; sec = 0; enter(); drawBar(); L.decorate(); };
  const setDone = (id, on) => { const r = rec(id), was = !!r.dn; r.dn = on ? 1 : 0; r.dt = now(); touch(id, 1200); drawBar(true); L.decorate(); if (on && !was) party(id); };
  /* 클리어 축하: 도장이 쾅 찍힌다. 그 단원을 모두 끝냈으면 단원 도장 */
  const party = (id) => { const a = M.acts[id], u = a && M.unitOf(a.unit); setTimeout(() => { if (!u) return; const [n, t] = unitN(u.id); cheer0(countable(a) && n === t ? u.no + '단원 모두 클리어!' : '클리어! 도장을 받았어요', 'good'); }, 900); const s = document.querySelector('.clr-stamp'); if (s) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); } };
  /* 휴대폰으로 함께 하는 활동: 학생이 자기 계정으로 들어와 1분 넘게 함께 하면 클리어 */
  let liveT = 0, liveId = '';
  M.onLiveJoin = (id) => { const a = M.acts[id]; if (!stu() || !a || (a.kind !== 'live' && a.kind !== 'team') || liveId === id) return; liveId = id; const r = rec(id); r.v++; r.t = now(); if (!r.f) r.f = r.t; const d = L.prog._days || (L.prog._days = { days: [] }); if (!d.days.includes(today())) { d.days.push(today()); dirty.add('_days'); } touch(id, 6000); clearTimeout(liveT); liveT = setTimeout(() => { if (stu() && !done(id)) setDone(id, true); }, 60000); };
  const cheer0 = M.cheer;
  M.cheer = (msg, kind = 'good') => { cheer0(msg, kind); if (kind !== 'good' || !cur || !cur._in || !stu()) return; const r = rec(cur.act.id); r.ok++; r.t = now(); touch(cur.act.id); if (r.ok >= 3 && !r.dt && cur.act.kind !== 'quiz') setDone(cur.act.id, true); else { drawBar(true); L.decorate(); } };
  /* 퀴즈: 한 문제를 풀 때마다 core.js가 알려 준다 */
  M.onQuiz = (e) => {
    if (!cur || !stu() || cur.act.kind !== 'quiz') return;
    const id = cur.act.id, r = rec(id), q = r.q || (r.q = { b: 0, l: 0, n: e.n, c: 0, w: [], t: 0 }); q.n = e.n; q.w = q.w.filter((k) => k !== e.k); if (!e.first) q.w.push(e.k); q.t = r.t = now();
    if (e.done && !e.part) { q.l = e.score; q.b = Math.max(q.b, e.score); q.c++; if (!r.dn) setTimeout(() => stu() && setDone(id, true), 0); }
    touch(id, e.done ? 600 : 4000); drawBar(true); L.decorate();
  };
  L.wrong = () => { if (!cur || !stu()) return []; const r = L.prog[cur.act.id]; return r && r.q ? r.q.w.slice().sort((a, b) => a - b) : []; };

  const done = (id) => { const r = L.prog[id]; return !!(r && r.dn); };
  const seen = (id) => { const r = L.prog[id]; return !!(r && r.v); };
  L.done = done;
  const hm = (s) => { const m = Math.round(s / 60); return m < 1 ? (s ? '1분 미만' : '0분') : m < 60 ? m + '분' : Math.floor(m / 60) + '시간' + (m % 60 ? ' ' + (m % 60) + '분' : ''); };

  /* 활동 아래 '내 기록' 줄 */
  function drawBar(keepMemo) {
    if (!cur) return;
    const stage = cur.main.querySelector('.stage'); if (!stage) return;
    if (cur.act.kind === 'live' || cur.act.kind === 'team') return;
    if (!stu()) { if (bar) { bar.remove(); bar = null; } const g0 = cur.main.querySelector('.lm-guest'); if (L.user || !L.on || M.isTeacher()) { if (g0) g0.remove(); } else if (!g0) stage.after(h('div', { class: 'lm-guest' }, h('span', null, '학생 계정으로 로그인하면 클리어 도장과 퀴즈 점수를 모을 수 있어요.'), M.btn('로그인', () => openAuth('login'), 'sm'))); return; }
    const g = cur.main.querySelector('.lm-guest'); if (g) g.remove();
    const id = cur.act.id, r = L.prog[id] || { v: 0, s: 0, ok: 0 };
    if (!bar || !bar.isConnected) { bar = h('section', { class: 'lm-bar', 'aria-label': '내 기록' }); stage.after(bar); keepMemo = false; }
    const info = h('div', { class: 'lm-row' },
      h('button', { class: 'btn sm lm-done' + (r.dn ? ' on' : ''), 'aria-pressed': r.dn ? 'true' : 'false', onclick: () => setDone(id, !r.dn) }, r.dn ? '✓ 클리어!' : '클리어 표시하기'),
      h('span', { class: 'lm-st' }, '맞힌 횟수 ', h('b', null, r.dn || cur.act.kind === 'quiz' || r.dt ? r.ok || 0 : (r.ok || 0) + ' / 3')),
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

  /* 목차, 활동 목록, 단원 카드, 활동 제목에 클리어 표시 */
  const md = (t) => { const d = new Date(t); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; };
  L.decorate = () => {
    const h1 = document.querySelector('.unit .atitle');
    if (h1) { let s = h1.parentElement.querySelector('.clr-stamp'); const r = cur && stu() ? L.prog[cur.act.id] : null; if (r && r.dn) { if (!s) { s = h('div', { class: 'clr-stamp', role: 'img' }); h1.parentElement.append(s); } s.setAttribute('aria-label', md(r.dt || r.t) + '에 클리어'); M.clear(s).append(h('b', null, 'CLEAR'), h('small', null, md(r.dt || r.t))); } else if (s) s.remove(); }
    document.querySelectorAll('.side a.item, .ulist li > a').forEach((a) => {
      const id = (a.getAttribute('href') || '').split('/')[2]; const host = a.classList.contains('item') ? a : a.parentElement; let t = host.querySelector('.lm-tick');
      const st = !stu() ? '' : done(id) ? 'done' : seen(id) ? 'seen' : ''; host.classList.toggle('clr', st === 'done');
      if (!a.classList.contains('item')) { let c = host.querySelector('.clr-chip'); if (st === 'done' && !c) { c = h('b', { class: 'clr-chip', 'aria-hidden': 'true' }, 'CLEAR'); a.after(c); } else if (st !== 'done' && c) c.remove(); }
      if (!st) { if (t) t.remove(); return; }
      if (!t) { t = h('i', { class: 'lm-tick' }); host.firstChild.after(t); }
      t.className = 'lm-tick ' + st; t.textContent = st === 'done' ? '✓' : ''; t.title = st === 'done' ? '클리어' : '해 보는 중'; t.setAttribute('role', 'img'); t.setAttribute('aria-label', t.title);
    });
    document.querySelectorAll('.ucard').forEach((c) => {
      const u = (c.getAttribute('href') || '').slice(2); let p = c.querySelector('.lm-up'); const wr = c.closest('.ucard-wrap'); if (!stu()) { if (p) p.remove(); if (wr) { wr.classList.remove('allclr'); const z = wr.querySelector('.clr-all'); if (z) z.remove(); } return; }
      const [n, t] = unitN(u); if (!p) { p = h('div', { class: 'lm-up' }); c.querySelector('.ubody').append(p); }
      M.clear(p).append(h('span', { class: 'lm-track' }, h('i', { style: { width: (t ? n / t * 100 : 0) + '%' } })), h('small', null, '클리어 ' + n + ' / ' + t));
      if (wr) { const all = t > 0 && n === t; wr.classList.toggle('allclr', all); let z = wr.querySelector('.clr-all'); if (all && !z) wr.append(h('div', { class: 'clr-all', role: 'img', 'aria-label': '이 단원을 모두 클리어했어요' }, 'ALL', h('br'), 'CLEAR')); else if (!all && z) z.remove(); }
    });
    const hi = document.querySelector('.hero-info'); if (hi && L.on && !hi.querySelector('.lm-hi')) hi.append(h('li', { class: 'lm-hi' }, h('b', null, '기록'), '학생 계정으로 로그인하면 클리어 도장과 퀴즈 점수를 저장'));
  };
  M.onList = L.decorate;
  /* 휴대폰으로 함께 하는 활동과 협동 활동은 혼자 해낼 수 없으므로 '모두 클리어'를 셀 때는 뺀다 (도장은 찍힌다) */
  const countable = (a) => a.kind !== 'live' && a.kind !== 'team';
  const unitActs = (u) => Object.values(M.acts).filter((a) => a.unit === u && countable(a)).sort((a, b) => a.sec - b.sec || (a.order || 0) - (b.order || 0) || (a.page || 0) - (b.page || 0));
  const unitN = (u) => { const l = unitActs(u); return [l.filter((a) => done(a.id)).length, l.length]; };

  /* ---------- 로그인 상태 ---------- */
  function setUser(u, prog, keep) {
    const wasT = M.isTeacher(); L.user = u || null; L.keep = !!keep; if (L.on) setFlag(!!u && u.role === 'teacher'); roleClass(); dirty.clear(); saveState = 'ok'; lastIn = now(); if (timer) { clearTimeout(timer.h); timer = 0; }
    L.prog = u ? prog || {} : {}; if (cur) { cur._in = false; sec = 0; }
    if (stu()) { try { const p = JSON.parse(localStorage.getItem(PK(u.id)) || 'null'); if (p) Object.keys(p).forEach((k) => { L.prog[k] = merge(k, L.prog[k], p[k]); dirty.add(k); }); } catch (e) {} if (dirty.size) touch([...dirty][0], 800); enter(); }
    meLabel();
    if (bar) { bar.remove(); bar = null; } drawBar(); L.decorate(); if (M.route && (/^#\/me\b/.test(location.hash) || (wasT !== M.isTeacher() && (document.querySelector('.t-lock') || !/^#\/(play|[a-z0-9]+\/)/.test(location.hash))))) M.route();
  }
  const meLabel = () => { const u = L.user, t = u && u.role === 'teacher'; meBtn.hidden = !L.on; M.clear(meBtn).append(u ? h('span', { class: 'lm-nm' }, t ? h('i', { class: 'lm-role' }, '선생님') : null, u.nick) : '로그인'); meBtn.classList.toggle('in', !!u); meBtn.title = !u ? '학생, 선생님 로그인' : t ? '선생님 페이지' : '내 학습 보기'; };
  meBtn.onclick = () => { if (L.user) location.hash = '#/me'; else openAuth('login'); };
  async function logout(auto) {
    commitTime(); const ok = await flush();
    if (!ok && dirty.size && !auto && !confirm('인터넷이 끊겨서 아직 저장하지 못한 기록이 있어요. 지금 로그아웃하면 그 기록은 사라져요. 로그아웃할까요?')) return;
    const id = L.user && L.user.id; try { await call('logout'); } catch (e) { if (!auto) { toast('인터넷이 끊겨서 로그아웃하지 못했어요. 연결된 뒤 다시 눌러 주세요.'); return; } }
    if (id && !auto) { try { localStorage.removeItem(PK(id)); } catch (e) {} }
    const wasHost = M.acts[(location.hash.split('/')[2] || '')]; setUser(null); if (/^#\/me\b/.test(location.hash)) location.hash = '#/'; else if (!auto && wasHost && /^(live|team)$/.test(wasHost.kind)) M.route(); toast(auto ? '오래 쓰지 않아서 로그아웃했어요.' : '로그아웃했어요.');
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
  let who = 'student';
  function openAuth(tab, w) {
    if (w) who = w; const T = who === 'teacher';
    const whoSeg = h('div', { class: 'lm-who2', role: 'group', 'aria-label': '누가 쓰나요?' }, [['student', '학생', '클리어 도장과 퀴즈 점수를 모아요'], ['teacher', '선생님', '눈싸움과 휴대폰 활동을 열어요']].map(([k, t, s]) => h('button', { type: 'button', class: k === who ? 'on' : '', 'aria-pressed': k === who ? 'true' : 'false', onclick: () => openAuth(tab, k) }, h('b', null, t), h('small', null, s))));
    const tabs = h('div', { class: 'lm-tabs' }, [['login', '로그인'], ['signup', T ? '선생님 계정 만들기' : '처음이에요'], ['reset', '비밀번호를 잊었어요']].map(([k, t]) => h('button', { class: k === tab ? 'on' : '', 'aria-pressed': k === tab ? 'true' : 'false', onclick: () => openAuth(k) }, t)));
    const id = field('아이디', { type: 'text', name: 'username', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: 16, required: true }, tab === 'signup' ? '영어 소문자로 시작, 숫자와 _ 가능, 4~16자' : null);
    const pw = field(tab === 'reset' ? '새 비밀번호' : '비밀번호', { type: 'password', name: 'password', autocomplete: tab === 'login' ? 'current-password' : 'new-password', maxlength: 100, required: true }, tab === 'login' ? null : '8자 이상. 다른 곳에서 쓰는 비밀번호는 피하세요.');
    const pw2 = field(tab === 'reset' ? '새 비밀번호 한 번 더' : '비밀번호 한 번 더', { type: 'password', name: 'password2', autocomplete: 'new-password', maxlength: 100, required: true }), kp = keepBox();
    const same = () => { if (pw.inp.value !== pw2.inp.value) throw new Error('두 비밀번호가 서로 달라요.'); };
    let f;
    if (tab === 'login') f = form('로그인', async () => { const r = await call('login', { id: id.inp.value, pw: pw.inp.value, keep: kp.c.checked }); close(); setUser(r.user, r.prog, r.keep); toast(r.user.role === 'teacher' ? r.user.nick + ' 선생님, 반가워요' : T ? '학생 계정으로 로그인했어요' : r.user.nick + '님, 반가워요'); }, id.el, pw.el, kp.el);
    else if (tab === 'signup') {
      const nk = field('별명', { type: 'text', name: 'nickname', autocomplete: 'off', maxlength: 10, required: true }, '진짜 이름 대신 별명을 쓰세요. 1~10자'), gr = h('select', { class: 'lm-in' }, M.grades.map((x) => h('option', { value: x.g, selected: x.g === M.grade || null }, x.name))), ag = h('input', { type: 'checkbox', required: true }), tc = field('선생님 코드', { type: 'password', name: 'tcode', autocomplete: 'off', maxlength: 40, required: T || null }, '선생님만 아는 코드예요. 학생에게 알려 주지 마세요.');
      f = form('가입하기', async () => { same(); const r = await call('signup', { id: id.inp.value, pw: pw.inp.value, nick: nk.inp.value, grade: +gr.value, agree: ag.checked, keep: kp.c.checked, role: who, tcode: T ? tc.inp.value : undefined }); setUser(r.user, r.prog, r.keep); showCode(r.code, '가입했어요'); },
        T ? tc.el : null, id.el, nk.el, T ? null : h('label', { class: 'lm-f' }, h('span', null, '학년'), gr), pw.el, pw2.el, kp.el,
        h('div', { class: 'lm-note' }, h('b', null, '저장하는 것'), h('p', null, T ? '아이디, 별명, 알아볼 수 없게 바꾼 비밀번호. 선생님 계정은 학습 기록을 남기지 않아요. 탈퇴하면 바로 지우고, 1년 동안 로그인하지 않아도 지워요.' : '아이디, 별명, 학년, 알아볼 수 없게 바꾼 비밀번호, 학습 기록(해 본 활동, 맞힌 횟수, 퀴즈 점수, 공부한 시간과 날짜, 내 노트). 이름, 이메일, 전화번호는 받지 않아요. 탈퇴하면 바로 지우고, 1년 동안 로그인하지 않아도 지워요.'), h('a', { href: '#/privacy', onclick: close }, '자세히 보기')),
        h('label', { class: 'lm-ck' }, ag, h('span', null, '읽었고, 저장하는 데 동의해요.', T ? null : h('small', null, '만 14세 미만이면 먼저 보호자에게 보여 드리고 허락을 받아 주세요.'))));
    } else {
      const cd = field('복구 코드', { type: 'text', name: 'code', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: 20, required: true, placeholder: 'ABCD-EFGH-JKMN' }, '가입할 때 받은 12글자 코드예요.');
      f = form('비밀번호 바꾸기', async () => { same(); const r = await call('reset', { id: id.inp.value, code: cd.inp.value, pw: pw.inp.value }); setUser(r.user, r.prog, r.keep); showCode(r.code, '비밀번호를 바꿨어요'); }, id.el, cd.el, pw.el, pw2.el);
    }
    box('로그인', whoSeg, tabs, f); (T && tab === 'signup' ? tc : id).inp.focus();
  }
  L.open = openAuth;

  /* ---------- 계정 관리 (학생, 선생님 함께 씀) ---------- */
  function accSection(stage) {
    const u = L.user, T = u.role === 'teacher';
    /* 계정 */
    const nk = field('별명', { type: 'text', maxlength: 10, required: true, value: u.nick }), gr = h('select', { class: 'lm-in' }, M.grades.map((x) => h('option', { value: x.g, selected: x.g === u.grade || null }, x.name)));
    const p0 = field('지금 비밀번호', { type: 'password', autocomplete: 'current-password', required: true }), p1 = field('새 비밀번호', { type: 'password', autocomplete: 'new-password', required: true }, '8자 이상'), p2 = field('새 비밀번호 한 번 더', { type: 'password', autocomplete: 'new-password', required: true });
    const c0 = field('비밀번호', { type: 'password', autocomplete: 'current-password', required: true }), w0 = field('비밀번호', { type: 'password', autocomplete: 'current-password', required: true });
    const tc = field('선생님 코드', { type: 'password', autocomplete: 'off', required: true });
    const uName = () => h('input', { type: 'text', autocomplete: 'username', value: u.id, hidden: true, readonly: true });
    stage.append(h('details', { class: 'lm-card lm-acc' }, h('summary', null, '계정 관리'), h('div', { class: 'lm-accs' },
      h('div', null, h('h4', null, T ? '별명' : '별명과 학년'), form('바꾸기', async () => { const r = await call('profile', { nick: nk.inp.value, grade: +gr.value }); L.user = r.user; meLabel(); meGrade = r.user.grade || meGrade; toast('바꿨어요'); M.route(); }, nk.el, T ? null : h('label', { class: 'lm-f' }, h('span', null, '학년'), gr))),
      h('div', null, h('h4', null, '비밀번호 바꾸기'), form('바꾸기', async () => { if (p1.inp.value !== p2.inp.value) throw new Error('두 비밀번호가 서로 달라요.'); await call('password', { old: p0.inp.value, pw: p1.inp.value }); [p0, p1, p2].forEach((x) => (x.inp.value = '')); toast('비밀번호를 바꿨어요. 다른 기기는 모두 로그아웃돼요.'); }, uName(), p0.el, p1.el, p2.el)),
      h('div', null, h('h4', null, '복구 코드 새로 받기'), h('p', { class: 'lm-hint' }, '코드를 잃어버렸을 때 새로 받아요. 예전 코드는 쓸 수 없게 돼요.'), form('새 코드 받기', async () => { const r = await call('code', { pw: c0.inp.value }); c0.inp.value = ''; showCode(r.code, '새 복구 코드'); }, uName(), c0.el)),
      T ? null : h('div', null, h('h4', null, '내 기록 파일로 받기'), h('p', { class: 'lm-hint' }, '엑셀에서 열 수 있는 파일이에요.'), M.btn('파일 받기', exportCsv)),
      T ? null : h('div', null, h('h4', null, '선생님 계정으로 바꾸기'), h('p', { class: 'lm-hint' }, '선생님만 쓰는 칸이에요. 선생님 코드가 필요해요.'), form('바꾸기', async () => { const r = await call('teacher', { tcode: tc.inp.value }); tc.inp.value = ''; await flush(); setUser(r.user, L.prog, L.keep); toast('선생님 계정으로 바꿨어요'); }, tc.el)),
      h('div', null, h('h4', null, '탈퇴하기'), h('p', { class: 'lm-hint' }, '계정과 학습 기록을 모두 지워요. 되돌릴 수 없어요.'), form('모두 지우고 탈퇴하기', async () => { if (!confirm('계정과 학습 기록을 모두 지울까요? 되돌릴 수 없어요.')) return; await call('wipe', { pw: w0.inp.value }); try { localStorage.removeItem(PK(u.id)); } catch (e) {} setUser(null); location.hash = '#/'; toast('탈퇴했어요. 기록을 모두 지웠어요.'); }, uName(), w0.el)))));
  }

  /* ---------- 선생님 페이지 ---------- */
  let tGrade = 0;
  function teacherPage(stage) {
    const u = L.user; tGrade = tGrade || M.grade;
    stage.append(h('div', { class: 'lm-head' }, h('div', { class: 'lm-av', 'aria-hidden': 'true' }, [...u.nick][0]), h('div', { class: 'lm-who' }, h('h2', null, u.nick + ' 선생님'), h('p', null, '선생님 계정 · 아이디 ' + u.id)), h('div', { class: 'lm-row' }, M.btn('로그아웃', () => logout()))));
    const list = h('div', { class: 'tp-list' });
    const draw = () => { M.clear(list); M.gradeUnits(tGrade).forEach((un) => Object.values(M.acts).filter((a) => a.unit === un.id && (a.kind === 'live' || a.kind === 'team')).sort((a, b) => (a.kind === 'team' ? 0 : 1) - (b.kind === 'team' ? 0 : 1)).forEach((a) => list.append(h('a', { class: 'tp-it' + (a.kind === 'team' ? ' big' : ''), href: '#/' + a.unit + '/' + a.id }, h('small', null, un.no + '. ' + un.title), h('b', { html: a.title }), h('span', { class: 'tp-go' }, '시작하기 ▶'))))); };
    draw();
    stage.append(h('section', { class: 'lm-card' }, h('h3', null, '휴대폰으로 함께 하는 활동 열기'), M.seg(M.grades.map((x) => ({ value: x.g, label: x.short })), tGrade, (g) => { tGrade = g; draw(); }), list,
      h('p', { class: 'lm-hint' }, '학생은 로그인하지 않아도 화면의 QR이나 코드로 들어올 수 있어요. 학생이 자기 계정으로 로그인하고 들어와 1분 넘게 함께 하면 클리어 도장도 찍혀요.')));
    stage.append(h('section', { class: 'lm-card' }, h('h3', null, '수업 준비'), h('div', { class: 'tp-links' }, [['#/', '오늘 수업 순서 짜기'], ['#/board', '빈 칠판'], ['#/lab', '수학 실험실'], ['#/concept', '움직이는 개념 정리'], ['#/words', '수학 용어 사전'], ['#/map', '학년 연결 지도'], ['#/story', '수학 이야기와 진로']].filter(([k]) => k === '#/' || (M.pages && M.pages[k.slice(2)])).map(([k, t]) => h('a', { class: 'btn', href: k }, t)))));
    stage.append(h('section', { class: 'lm-card' }, h('h3', null, '선생님 계정에서만 보이는 것'), h('ul', { class: 'lm-ul' }, ['눈싸움과 휴대폰 활동 열기, 퀴즈 답을 휴대폰으로 받기', '오늘 수업 순서와 저장한 수업 세트', '활동마다 있는 교사 메모 (핵심 발문, 예상 오답, 예상 시간)', '퀴즈 문제지에 정답과 풀이 넣기'].map((t) => h('li', null, t))), h('p', { class: 'lm-hint' }, '학생들의 학습 기록은 학생 본인만 볼 수 있어요. 선생님 계정에서도 보이지 않아요.')));
    accSection(stage);
  }

  /* ---------- 로그인하기 전: 도장판 미리 보기 ----------
     모두 꾸며 낸 예시다. 실제 기록처럼 보이지 않게 카드마다 '예시'를 붙이고, 사람 이름은 넣지 않는다. */
  function welcome(stage) {
    M.addCss('lm-wel', WCSS);
    const us = M.gradeUnits(M.grade).slice(0, 4), quiet = M.art && M.art.quiet(); let k = 0;
    const seal = (t) => h('i', { class: 'lw-seal', style: quiet ? null : { animationDelay: (0.15 + k++ * .035).toFixed(2) + 's' } }, t || '✓');
    const card = (cls, title, ...kids) => h('section', { class: 'lw-card ' + cls }, h('b', { class: 'lw-ex' }, '예시'), h('h3', null, title), ...kids);
    const rows = us.map((u, i) => { const t = Math.min(10, unitActs(u.id).length || 8), n = [t, Math.round(t * .6), 2, 0][i] || 0; return h('div', { class: 'lw-unit' }, h('div', { class: 'lw-un' }, h('b', null, u.no + '. ' + u.title), n === t ? h('em', null, '모두 클리어') : null), h('div', { class: 'lw-row' }, Array.from({ length: t }, (_, j) => (j < n ? seal() : h('i', { class: 'lw-dot' }, j + 1))))); });
    const hit = [2, 3, 5, 9, 10, 12, 16, 17, 18, 19, 23, 24, 26], cal = h('div', { class: 'lw-cal' }, '일월화수목금토'.split('').map((d) => h('span', { class: 'hd' }, d)), Array.from({ length: 28 }, (_, i) => h('span', null, hit.includes(i + 1) ? seal(i + 1) : i + 1)));
    const quiz = [[us[0], 9], [us[1], 7]].filter(([u]) => u).map(([u, n]) => h('div', { class: 'lw-q' }, h('span', null, u.title + ' 퀴즈'), h('div', { class: 'lw-bar' }, Array.from({ length: 10 }, (_, i) => h('i', { class: i < n ? 'on' : '' }))), h('b', null, '최고 ' + n + ' / 10')));
    stage.append(h('div', { class: 'lw' + (quiet ? ' still' : '') },
      h('div', { class: 'lw-top' },
        h('div', { class: 'lw-say' }, h('h2', null, '활동을 하면 도장이 이렇게 모여요'), h('p', null, '아래는 예시예요. 로그인하면 여기에 내 기록이 나와요.')),
        h('div', { class: 'lw-go' }, M.btn('로그인', () => openAuth('login'), 'primary'), M.btn('처음이에요', () => openAuth('signup', 'student')))),
      h('div', { class: 'lw-grid', role: 'img', 'aria-label': '예시 그림. 단원별 클리어 도장판, 공부한 날에 도장이 찍힌 달력, 퀴즈 최고 점수가 이렇게 모여요.' }, h('div', { class: 'lw-in', 'aria-hidden': 'true' },
        card('a', '단원별 도장판', rows), h('div', { class: 'lw-side' }, card('b', '공부한 날', cal), card('c', '퀴즈 점수', quiz)))),
      h('p', { class: 'lw-tch' }, h('span', null, '선생님은 선생님 계정으로 로그인하면 휴대폰 활동을 열고 수업 순서를 짤 수 있어요.'), M.btn('선생님 로그인', () => openAuth('login', 'teacher'), 'sm'))));
  }
  const WCSS = `
.lw { color: #112135; } .lw h2, .lw h3 { font-family: var(--title); font-weight: 400; margin: 0; word-break: keep-all; }
.lw-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 24px; margin-bottom: 20px; } .lw-say { flex: 1 1 340px; min-width: 0; } .lw-say h2 { font-size: 1.7rem; line-height: 1.3; } .lw-say p { margin: 6px 0 0; font-size: 1.12rem; color: #4c4433; word-break: keep-all; }
.lw-go { display: flex; flex-wrap: wrap; gap: 12px; } .lw-go .btn { min-height: 54px; min-width: 132px; justify-content: center; font-size: 1.15rem; }
.lw-in { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 20px; align-items: start; } .lw-side { display: grid; gap: 20px; min-width: 0; }
.lw-card { position: relative; padding: 18px 20px 20px; border-radius: 18px; background: #fffaf0; border: 2.5px dashed #dcbf8a; min-width: 0; } .lw-card h3 { font-size: 1.3rem; margin-bottom: 14px; color: #5a3410; }
.lw-ex { position: absolute; right: 14px; top: 14px; padding: 3px 13px; border-radius: 7px; background: #f0dcb4; color: #6b4513; font-size: 1rem; transform: rotate(3deg); }
.lw-unit + .lw-unit { margin-top: 15px; padding-top: 14px; border-top: 1.5px solid #f0e2c4; } .lw-un { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; margin-bottom: 9px; font-size: 1.1rem; } .lw-un em { font-style: normal; font-family: var(--title); color: #c22a3b; border: 2.5px solid #c22a3b; border-radius: 8px; padding: 1px 10px; font-size: 1rem; transform: rotate(-3deg); background: #fff; }
.lw-row { display: flex; flex-wrap: wrap; gap: 9px; } .lw i { font-style: normal; } .lw-dot, .lw-seal { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: 1.05rem; box-sizing: border-box; } .lw-dot { border: 2px dashed #d3b98a; color: #8a7350; background: #fffdf8; }
.lw-seal { color: #c22a3b; background: #fff3f0; border: 3px solid #c22a3b; box-shadow: inset 0 0 0 2.5px #fff3f0, inset 0 0 0 4px #e58a90; transform: rotate(-9deg); animation: lwIn .4s cubic-bezier(.2,1.5,.4,1) both; } .lw-seal:nth-child(3n) { transform: rotate(7deg); } .lw-seal:nth-child(4n) { transform: rotate(-3deg); }
@keyframes lwIn { from { opacity: 0; scale: 1.9; } } .lw.still .lw-seal, body.lite .lw-seal { animation: none; } @media (prefers-reduced-motion: reduce) { .lw-seal { animation: none; } }
.lw-cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; text-align: center; } .lw-cal > span { display: grid; place-items: center; height: 40px; border-radius: 9px; background: #fff; color: #6d6047; font-size: 1rem; } .lw-cal > .hd { height: 26px; background: none; font-weight: 800; color: #5a3410; } .lw-cal .lw-seal { width: 36px; height: 36px; font-size: 1rem; }
.lw-q + .lw-q { margin-top: 14px; } .lw-q { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 7px 12px; align-items: baseline; font-size: 1.05rem; } .lw-q span { font-weight: 700; } .lw-q b { color: #9a4a00; } .lw-bar { grid-column: 1 / -1; grid-row: 2; display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; } .lw-bar i { height: 16px; border-radius: 5px; background: #f0e2c4; } .lw-bar .on { background: linear-gradient(180deg, #ffc65c, #ef9a2a); }
.lw-tch { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin: 20px 0 0; padding: 12px 16px; border-radius: 14px; background: #f7f1e4; color: #4c4433; } .lw-tch span { flex: 1 1 280px; min-width: 0; word-break: keep-all; }
@media (max-width: 860px) { .lw-in { grid-template-columns: minmax(0, 1fr); } .lw-card { padding: 14px 14px 16px; } .lw-say h2 { font-size: 1.4rem; } .lw-go { width: 100%; } .lw-go .btn { flex: 1; min-width: 0; } .lw-dot, .lw-seal { width: 38px; height: 38px; } .lw-row { gap: 7px; } }
`;

  /* ---------- 내 학습 페이지 ---------- */
  M.pages = M.pages || {};
  let meGrade = 0;
  M.pages.me = { get title() { return L.user && L.user.role === 'teacher' ? '선생님 페이지' : '내 학습'; }, get badge() { return L.user && L.user.role === 'teacher' ? '선생님' : '학생'; }, mount(stage) {
    if (!L.user && L.ready && L.on) return welcome(stage);
    if (!L.user) { stage.append(h('div', { class: 'lm-empty' }, h('p', null, !L.ready ? '불러오는 중이에요.' : '지금은 로그인 기능을 쓸 수 없어요.'))); return; }
    if (L.user.role === 'teacher') return teacherPage(stage);
    commitTime();
    const u = L.user, ids = Object.keys(L.prog).filter((k) => M.acts[k]), sum = (k) => ids.reduce((a, i) => a + (L.prog[i][k] || 0), 0), days = (L.prog._days && L.prog._days.days) || [];
    const href = (a) => '#/' + a.unit + '/' + a.id, last = ids.slice().sort((a, b) => (L.prog[b].t || 0) - (L.prog[a].t || 0))[0];
    const nDone = ids.filter((i) => done(i) && countable(M.acts[i])).length;
    const gInfo = u.grade && M.gradeInfo(u.grade);
    stage.append(h('div', { class: 'lm-head' }, h('div', { class: 'lm-av', 'aria-hidden': 'true' }, [...u.nick][0]), h('div', { class: 'lm-who' }, h('h2', null, u.nick + '님의 학습 기록'), h('p', null, (gInfo ? gInfo.name + ' · ' : '') + '아이디 ' + u.id + ' · ', h('span', { 'data-lmstate': '1' }))), h('div', { class: 'lm-row' }, last ? h('a', { class: 'btn primary', href: href(M.acts[last]) }, '이어서 하기') : h('a', { class: 'btn primary', href: '#/g' + (u.grade || M.grade) }, '활동 고르기'), M.btn('로그아웃', () => logout()))));
    if (last) stage.append(h('p', { class: 'lm-last' }, '마지막 활동: ', h('a', { href: href(M.acts[last]) }, plain(M.acts[last].title))));
    stage.append(h('div', { class: 'lm-tiles' }, [['클리어한 활동', nDone + '개'], ['맞힌 횟수', sum('ok') + '번'], ['공부한 시간', hm(sum('s'))], ['공부한 날', days.length + '일']].map(([a, b]) => h('div', { class: 'lm-tile' }, h('small', null, a), h('b', null, b)))));
    /* 최근 5주 */
    const cal = h('div', { class: 'lm-cal', role: 'img', 'aria-label': '최근 5주 동안 공부한 날 ' }), t0 = new Date(); t0.setHours(12, 0, 0, 0); const s0 = new Date(t0); s0.setDate(t0.getDate() - t0.getDay() - 28); let hitN = 0;
    '일월화수목금토'.split('').forEach((d) => cal.append(h('span', { class: 'hd' }, d)));
    for (let i = 0; i < 35; i++) { const d = new Date(s0); d.setDate(s0.getDate() + i); const on = days.includes(today(d)), fut = d > t0; if (on) hitN++; cal.append(h('span', { class: (on ? 'on' : '') + (fut ? ' fut' : '') + (today(d) === today() ? ' td' : '') }, d.getDate())); }
    cal.setAttribute('aria-label', '최근 5주 동안 공부한 날 ' + hitN + '일');
    /* 단원별 */
    meGrade = meGrade || u.grade || M.grade; const uBox = h('div', { class: 'lm-units' }), open = new Set();
    const seg = M.seg(M.grades.map((x) => ({ value: x.g, label: x.short })), meGrade, (g) => { meGrade = g; drawU(); });
    const drawU = () => { M.clear(uBox); M.gradeUnits(meGrade).forEach((un) => { const l = unitActs(un.id), [n, t] = unitN(un.id), op = open.has(un.id); uBox.append(h('div', { class: 'lm-unit' }, h('button', { class: 'lm-ub', 'aria-expanded': op ? 'true' : 'false', onclick: () => { op ? open.delete(un.id) : open.add(un.id); drawU(); } }, h('b', null, un.no + '. ' + un.title), h('span', { class: 'lm-track' }, h('i', { style: { width: (t ? n / t * 100 : 0) + '%' } })), h('em', null, n + ' / ' + t), h('span', { class: 'lm-ar' }, op ? '▲' : '▼')),
      h('div', { class: 'st-row' }, l.concat(Object.values(M.acts).filter((a) => a.unit === un.id && !countable(a))).map((a, i) => h('a', { class: 'st-dot' + (done(a.id) ? ' on' : '') + (countable(a) ? '' : ' plus'), href: href(a), title: plain(a.title), 'aria-label': plain(a.title) + (done(a.id) ? ', 클리어' : ', 아직') }, done(a.id) ? '✓' : countable(a) ? i + 1 : '★')), t && n === t ? h('b', { class: 'st-all' }, 'ALL CLEAR') : null),
      op ? h('ul', null, l.map((a) => { const r = L.prog[a.id]; return h('li', null, h('i', { class: 'lm-tick ' + (done(a.id) ? 'done' : seen(a.id) ? 'seen' : 'no') }, done(a.id) ? '✓' : ''), h('a', { href: href(a), html: a.title }), h('small', null, r && r.q && r.q.c ? '최고 ' + r.q.b + ' / ' + r.q.n : r && r.ok ? '맞힌 횟수 ' + r.ok : r && r.v ? '해 보는 중' : '')); })) : null)); }); };
    drawU();
    stage.append(h('div', { class: 'lm-two' }, h('section', { class: 'lm-card' }, h('h3', null, '클리어 도장판'), seg, uBox, h('p', { class: 'lm-hint' }, '한 활동에서 세 번 맞히거나 "클리어 표시하기"를 누르면 도장이 찍혀요. 퀴즈는 끝까지 풀면 돼요. 동그라미를 누르면 그 활동으로 가요. 휴대폰으로 함께 하는 활동(별)은 덤이라서 "모두 클리어"에는 넣지 않아요.')), h('section', { class: 'lm-card' }, h('h3', null, '최근 5주'), cal)));
    /* 퀴즈 */
    const qz = ids.filter((i) => L.prog[i].q && L.prog[i].q.n).sort((a, b) => L.prog[b].q.t - L.prog[a].q.t);
    stage.append(h('section', { class: 'lm-card' }, h('h3', null, '퀴즈 점수'), qz.length ? h('ul', { class: 'lm-qz' }, qz.map((i) => { const a = M.acts[i], q = L.prog[i].q, un = M.unitOf(a.unit); return h('li', null, h('div', null, h('b', null, M.gradeInfo(un.grade).short + ' ' + un.no + '. ' + un.title), h('small', null, q.c ? '최고 ' + q.b + ' / ' + q.n + ' · 최근 ' + q.l + ' / ' + q.n + ' · 끝까지 푼 횟수 ' + q.c : '아직 끝까지 풀지 않았어요')), q.w.length ? h('button', { class: 'btn sm primary', onclick: () => { try { sessionStorage.setItem('jm-wrong', i); } catch (e) {} location.hash = href(a); } }, '틀린 문제 ' + q.w.length + '개 다시 풀기') : h('a', { class: 'btn sm', href: href(a) }, q.c ? '다시 풀기' : '이어서 풀기')); })) : h('p', { class: 'lm-hint' }, '단원 끝의 보스 퀴즈를 풀면 점수와 틀린 문제가 여기에 모여요. 점수는 한 번에 맞힌 문제의 수예요.')));
    /* 노트 */
    const nt = ids.filter((i) => L.prog[i].m).sort((a, b) => L.prog[b].mt - L.prog[a].mt);
    stage.append(h('section', { class: 'lm-card' }, h('h3', null, '내 노트'), nt.length ? h('ul', { class: 'lm-nt' }, nt.map((i) => h('li', null, h('a', { href: href(M.acts[i]) }, plain(M.acts[i].title)), h('p', null, L.prog[i].m)))) : h('p', { class: 'lm-hint' }, '활동 아래의 "내 노트"에 적은 글이 여기에 모여요.')));
    accSection(stage);
    state();
  } };
  function exportCsv() {
    /* =, +, -, @로 시작하는 글은 엑셀이 수식으로 읽지 않게 앞에 '를 붙인다 */
    const q = (v) => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, d = (t) => (t ? new Date(t).toLocaleString('ko-KR') : '');
    const rows = [['학년', '단원', '활동', '클리어', '연 횟수', '맞힌 횟수', '공부한 시간(분)', '퀴즈 최고 점수', '퀴즈 문제 수', '마지막으로 한 때', '내 노트']];
    M.units.slice().sort((a, b) => a.grade - b.grade).forEach((u) => Object.values(M.acts).filter((a) => a.unit === u.id && L.prog[a.id]).forEach((a) => { const r = L.prog[a.id]; rows.push([u.grade, u.no + '. ' + u.title, plain(a.title), r.dn ? '예' : '', r.v, r.ok, Math.round(r.s / 6) / 10, r.q && r.q.c ? r.q.b : '', r.q ? r.q.n : '', d(r.t), r.m || '']); }));
    const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + rows.map((x) => x.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: '내학습기록_' + today() + '.csv' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  /* ---------- 개인정보 안내 ---------- */
  M.pages.privacy = { title: '학습 기록과 개인정보 안내', mount(stage) {
    const S = (t, ...k) => h('section', { class: 'lm-card' }, h('h3', null, t), ...k), ul = (...x) => h('ul', { class: 'lm-ul' }, x.map((t) => h('li', null, t)));
    stage.append(S('로그인하지 않아도 돼요', h('p', null, '모든 활동은 로그인 없이 쓸 수 있어요. 로그인하지 않으면 학습 기록을 서버에 보내지 않아요.')),
      S('저장하는 것', ul('아이디, 별명, 학년 (선생님 계정은 학년 없이 선생님 표시)', '비밀번호와 복구 코드: 원래 글자를 알 수 없게 바꾼 값만 저장해요.', '학습 기록(학생 계정만): 해 본 활동, 클리어한 활동, 맞힌 횟수, 퀴즈 점수와 틀린 문제 번호, 공부한 시간과 날짜, 내 노트에 적은 글', '로그인을 유지하는 쿠키 하나. 광고나 추적에는 쓰지 않아요.', '방문자 수: 하루에 몇 대의 기기가 왔는지 숫자만 저장하고 누가 왔는지는 남기지 않아요. 같은 기기를 두 번 세지 않으려고 기기 안에 마지막으로 센 날짜만 적어 둬요.'), h('p', null, '이름, 이메일, 전화번호, 학교, 반, 번호는 받지 않아요. 별명과 내 노트에도 적지 마세요.')),
      S('쓰는 곳', h('p', null, '학생이 자기 학습 기록을 다시 보고 이어서 공부하는 데에만 써요. 다른 학생에게도, 선생님 계정에도 보이지 않아요.')),
      S('보관하는 곳과 기간', ul('사이트는 Vercel, 기록은 Neon이라는 회사의 데이터베이스에 보관해요. 기록이 있는 서버는 싱가포르에 있어요.', '탈퇴하면 계정과 기록을 바로 지워요. 1년 동안 로그인하지 않은 계정도 지워요. 데이터베이스 회사가 만들어 두는 백업에서는 조금 더 늦게 사라질 수 있어요.', '비밀번호를 마구 넣어 보거나 방문자 수를 부풀리는 일을 막으려고 접속한 곳을 알아볼 수 없는 값으로 바꾸어 한 시간까지만 세어 둬요.')),
      S('내가 할 수 있는 것', ul('내 학습의 "계정 관리"에서 별명과 비밀번호를 바꾸고, 기록을 파일로 받고, 탈퇴할 수 있어요.', '만 14세 미만이면 가입하기 전에 보호자의 허락을 받아 주세요.', '궁금한 점은 수학 선생님께 물어보세요.')));
  } };

  /* ---------- 처음 열 때 ---------- */
  (async () => {
    let r = null; try { r = await call('me'); L.on = true; } catch (e) { L.on = false; }
    L.ready = true; setUser(r && r.user, r && r.prog, r && r.keep);
  })();
})();
