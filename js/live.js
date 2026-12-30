/* 휴대폰 참여 공통 엔진: 방 코드 4자리 + 공개 중계 서버(MQTT over WSS)
   교사 화면: M.live.host({ app, welcome, onJoin, onMsg, onLeave, el })
   학생 휴대폰: #/play/live/코드 → M.liveClient → M.liveApps[app].client */
(function () {
  const { h } = M;
  const TOP = 'jymathhh/live1/';
  const SITE = 'https://jymath.site/';
  const LSN = 'jm-live-name';
  const brokers = () => M.BROKERS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  const siteBase = () => (location.protocol.startsWith('http') ? location.origin + '/' : SITE);
  const shortUrl = () => (location.protocol.startsWith('http') ? location.host + '/live' : 'jymath.site/live');

  /* 중계 서버로 들어온 글은 허용한 태그(수식 표기용)만 남긴다 */
  const OKTAG = /^(SPAN|SUP|SUB|B|I|EM|STRONG|BR|SMALL)$/;
  const DROP = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|MATH|TEMPLATE|LINK|META|IMG|VIDEO|AUDIO|FORM|INPUT|TEXTAREA|BUTTON|SELECT)$/;
  M.safeHTML = (html) => {
    const doc = new DOMParser().parseFromString('<div>' + String(html == null ? '' : html) + '</div>', 'text/html');
    const root = doc.body.firstChild;
    const clean = (n) => {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 3) continue;
        if (c.nodeType !== 1) { c.remove(); continue; }
        if (DROP.test(c.tagName)) { c.remove(); continue; }
        clean(c);
        if (!OKTAG.test(c.tagName)) c.replaceWith(...c.childNodes);
        else [...c.attributes].forEach((a) => { if (a.name !== 'class') c.removeAttribute(a.name); });
      }
    };
    if (!root) return '';
    clean(root);
    return root.innerHTML;
  };
  M.qrSvg = (text, cell = 4) => {
    if (typeof qrcode === 'undefined') return '';
    const qr = qrcode(0, 'M'); qr.addData(text); qr.make();
    return qr.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
  };

  /* ================= 교사 화면 ================= */
  M.live = {};
  M.live.link = (code) => siteBase() + '#/play/live/' + code;
  M.live.host = (opt) => {
    const app = opt.app, LSK = 'jm-live-room', act = (location.hash.split('/')[2] || '').slice(0, 12);
    let code = null, alive = true;
    const relays = [], clients = new Map(), panels = new Set();
    try { const s = JSON.parse(localStorage.getItem(LSK) || 'null'); if (s && Date.now() - s.t < 3 * 3600e3 && /^\d{4}$/.test(s.code)) code = s.code; } catch (e) {}
    if (!code) code = String(1000 + Math.floor(Math.random() * 9000));
    const save = () => { try { localStorage.setItem(LSK, JSON.stringify({ code, t: Date.now() })); } catch (e) {} };
    save();
    const base = () => TOP + code;
    const upN = () => relays.filter((r) => r && r.up).length;
    function open() {
      const my = code;
      brokers().forEach((url, i) => {
        const go = () => {
          if (!alive || code !== my) return;
          let was = false;
          relays[i] = M.mqtt(url, (t, m) => onMsg(m), (a) => { was = true; a.sub(base() + '/u'); changed(); },
            () => { changed(); if (alive && code === my) setTimeout(go, was ? 2000 : 12000); });
          if (!relays[i]) setTimeout(go, 12000);
        };
        go();
      });
    }
    function pub(topic, m, br) {
      let ok = false;
      relays.forEach((r, i) => { if (r && r.up && (br == null || br < 0 || br === i)) ok = r.pub(topic, m) || ok; });
      if (!ok && br != null && br >= 0) relays.forEach((r) => { if (r && r.up) r.pub(topic, m); });
    }
    const send = (cid, m) => { const c = clients.get(cid); pub(base() + '/d/' + cid, m, c ? c.br : -1); };
    const bcast = (m) => pub(base() + '/b', m);
    const welcome = (c) => send(c.cid, Object.assign({ t: 'app', app, code, act }, opt.welcome ? opt.welcome(c) : {}));
    function onMsg(m) {
      if (!alive || !m || typeof m !== 'object' || typeof m.cid !== 'string') return;
      const cid = m.cid.slice(0, 24);
      let c = clients.get(cid), isNew = false;
      if (m.t === 'bye') { if (c) { clients.delete(cid); try { opt.onLeave && opt.onLeave(c, true); } catch (e) { console.error(e); } changed(); } return; }
      if (!c) {
        if (m.t !== 'hi') { pub(base() + '/d/' + cid, { t: 'who' }, Number.isInteger(m.br) ? m.br : -1); return; }
        if (opt.max && clients.size >= opt.max) { pub(base() + '/d/' + cid, { t: 'full' }, m.br); return; }
        c = { cid, name: '', br: -1, last: 0, on: true, d: {}, no: clients.size + 1 }; clients.set(cid, c); isNew = true;
      }
      c.last = Date.now(); if (Number.isInteger(m.br)) c.br = m.br;
      if (m.t === 'hi') {
        let ch = isNew;
        const nm = String(m.name || '').replace(/[<>]/g, '').slice(0, 10);
        if (nm !== c.name) { c.name = nm; ch = true; }
        if (!c.on) { c.on = true; ch = true; try { opt.onBack && opt.onBack(c); } catch (e) { console.error(e); } }
        if (isNew) { try { opt.onJoin && opt.onJoin(c); } catch (e) { console.error(e); } }
        if (isNew || !m.have) welcome(c);
        if (ch) changed();
        return;
      }
      if (!c.on) { c.on = true; changed(); }
      try { opt.onMsg && opt.onMsg(c, m); } catch (e) { console.error(e); }
    }
    const sweep = setInterval(() => {
      if (!alive) return;
      const t = Date.now(); let ch = false;
      for (const c of clients.values()) if (c.on && t - c.last > 14000) { c.on = false; ch = true; try { opt.onLeave && opt.onLeave(c, false); } catch (e) { console.error(e); } }
      if (ch) changed();
    }, 3000);
    const keep = setInterval(() => { if (alive) { bcast({ t: 'k' }); save(); } }, 5000);
    const watch = opt.el ? setInterval(() => { if (alive && !opt.el.isConnected) api.close(); }, 2500) : 0;
    function changed() { panels.forEach((p) => p.upd()); try { opt.onRoster && opt.onRoster(); } catch (e) { console.error(e); } }
    function newCode() {
      if (clients.size && !confirm('접속한 학생들의 연결이 끊기고 코드가 바뀌어요. 새 코드로 바꿀까요?')) return;
      bcast({ t: 'end' });
      relays.forEach((r) => r && r.close()); relays.length = 0; clients.clear();
      code = String(1000 + Math.floor(Math.random() * 9000)); save(); open(); changed();
      try { opt.onNewCode && opt.onNewCode(); } catch (e) { console.error(e); }
    }
    const api = {
      get code() { return code; }, clients, send, bcast, welcome, newCode,
      get on() { return [...clients.values()].filter((c) => c.on); },
      get netUp() { return upN(); },
      panels, changed,
      close() {
        if (!alive) return; alive = false; bcast({ t: 'end' });
        clearInterval(sweep); clearInterval(keep); clearInterval(watch);
        setTimeout(() => relays.forEach((r) => r && r.close()), 300);
      },
    };
    open();
    return api;
  };

  /* 코드·QR·접속 인원 표시판 */
  M.live.panel = (api, o = {}) => {
    const codeEl = h('b', { class: 'lv-code' });
    const qr = h('div', { class: 'lv-qr' });
    const cnt = h('span', { class: 'lv-cnt' });
    const net = h('span', { class: 'lv-net' });
    let shown = '';
    const el = h('div', { class: 'lv-panel' + (o.small ? ' small' : '') },
      qr,
      h('div', { class: 'lv-pinfo' },
        h('span', { class: 'lv-lab' }, '방 코드'), codeEl,
        h('span', { class: 'lv-url' }, shortUrl() + ' 접속 → 코드 입력'),
        h('div', { class: 'lv-prow' }, cnt, net),
        o.noNew ? null : h('button', { class: 'btn sm ghost', onclick: () => api.newCode() }, '새 코드')));
    const p = {
      upd() {
        if (!el.isConnected && shown) { api.panels.delete(p); return; }
        if (shown !== api.code) { shown = api.code; codeEl.textContent = api.code; qr.innerHTML = M.qrSvg(M.live.link(api.code), 4); }
        const on = api.on.length;
        cnt.textContent = '접속 ' + on + '명';
        const up = api.netUp;
        net.textContent = up ? '연결 준비됨 (' + up + '/3)' : '연결 준비 중…';
        net.className = 'lv-net' + (up ? ' ok' : '');
      },
    };
    api.panels.add(p); p.upd();
    return el;
  };
  /* 접속한 학생 이름표 */
  M.live.roster = (api, mark) => {
    const el = h('div', { class: 'lv-roster' });
    el.upd = () => {
      M.clear(el);
      const list = [...api.clients.values()];
      if (!list.length) { el.append(h('span', { class: 'lv-empty' }, '아직 들어온 학생이 없어요.')); return; }
      list.forEach((c) => el.append(h('span', { class: 'lv-tag' + (c.on ? '' : ' off') + (mark && mark(c) ? ' done' : '') }, c.name || '학생 ' + c.no)));
    };
    el.upd();
    return el;
  };

  /* ================= 학생 휴대폰 ================= */
  const cidOf = () => { let c = ''; try { c = sessionStorage.getItem('jm-live-cid') || ''; } catch (e) {} if (!c) { c = 'c' + Math.random().toString(36).slice(2, 12); try { sessionStorage.setItem('jm-live-cid', c); } catch (e) {} } return c; };
  M.liveApps = {};
  M.liveClient = (appEl, code0) => {
    M.addCss('live', CSS);
    document.body.classList.add('play-mode');
    document.title = '휴대폰 참여 | 주영쌤, 매쓰 주세요';
    const cid = cidOf();
    let code = String(code0 || '').replace(/\D/g, '').slice(0, 4), alive = true, attempt = 0, link = null, welcomed = false, joined = false, view = null, lastRx = 0, curApp = '';
    let waitT = 0, retryT = 0;
    const root = h('div', { class: 'lv' });
    M.clear(appEl).append(root);
    let nm0 = ''; try { nm0 = localStorage.getItem(LSN) || localStorage.getItem('jm-snow-name') || ''; } catch (e) {}
    const codeIn = h('input', { inputmode: 'numeric', maxlength: 4, placeholder: '0000', value: code, 'aria-label': '방 코드' });
    const nameIn = h('input', { maxlength: 10, placeholder: '예) 12번 민지', value: nm0, 'aria-label': '이름' });
    const msg = h('div', { class: 'lv-msg' });
    const goB = h('button', { class: 'lv-go', onclick: () => go() }, '입장하기');
    const joinBox = h('div', { class: 'lv-card' },
      h('h2', null, '휴대폰으로 참여하기'), h('p', { class: 'lv-sub' }, '선생님 화면의 코드 4자리와 이름을 넣어요.'),
      h('label', null, '방 코드', codeIn), h('label', null, '이름', nameIn), goB, msg,
      h('p', null, h('a', { href: '#/', class: 'lv-home' }, '처음 화면으로')));
    const top = h('div', { class: 'lv-top' });
    const body = h('div', { class: 'lv-body' });
    const game = h('div', { class: 'lv-game', hidden: true }, top, body);
    root.append(joinBox, game);
    const setMsg = (t, err) => { msg.textContent = t; msg.className = 'lv-msg' + (err ? ' err' : ''); };
    const sendRaw = (m) => { if (link) link.send(m); };
    const sendHi = () => sendRaw({ t: 'hi', name: nameIn.value.trim().slice(0, 10), have: !!view });
    function go() {
      const c4 = codeIn.value.replace(/\D/g, '').slice(0, 4);
      if (c4.length !== 4) { setMsg('코드 4자리를 넣어 주세요.', true); return; }
      try { localStorage.setItem(LSN, nameIn.value.trim()); } catch (e) {}
      code = c4; joined = true; goB.disabled = true; setMsg('연결하는 중…');
      if (history.replaceState) history.replaceState(null, '', '#/play/live/' + code);
      connect();
    }
    function connect() {
      attempt++; welcomed = false; clearTimeout(waitT);
      try { link && link.close(); } catch (e) {} link = null;
      tryB(attempt, 0);
    }
    function tryB(my, i) {
      if (my !== attempt || !alive) return;
      const B = brokers();
      if (i >= B.length) {
        if (view) { setTop('연결이 끊겼어요. 다시 연결하는 중…', true); clearTimeout(retryT); retryT = setTimeout(() => alive && connect(), 3000); }
        else { setMsg('방을 찾지 못했어요. 코드를 확인하고 다시 눌러 주세요.', true); goB.disabled = false; joined = false; }
        return;
      }
      const b = TOP + code; let up = false;
      const cl = M.mqtt(B[i], (t, m) => { if (my === attempt) onMsg(m); }, (a) => {
        if (my !== attempt) { a.close(); return; }
        up = true; a.sub(b + '/b'); a.sub(b + '/d/' + cid);
        link = { send: (m) => a.pub(b + '/u', Object.assign({ cid, br: i }, m)), close: () => a.close() };
        setTimeout(sendHi, 150);
        clearTimeout(waitT);
        waitT = setTimeout(() => { if (my === attempt && !welcomed) { a.close(); link = null; tryB(my, i + 1); } }, 6000);
      }, () => { if (my !== attempt) return; if (!up) tryB(my, i + 1); else lost(); });
      if (!cl) tryB(my, i + 1);
    }
    function lost() { if (!alive) return; setTop('연결이 끊겼어요. 다시 연결하는 중…', true); clearTimeout(retryT); retryT = setTimeout(() => alive && connect(), 1500); }
    let topMsgT = 0;
    function setTop(t, err) { top.textContent = t; top.className = 'lv-top' + (err ? ' err' : ''); clearTimeout(topMsgT); }
    function onMsg(m) {
      if (!m || typeof m !== 'object') return;
      lastRx = Date.now();
      if (m.t === 'k') return;
      if (m.t === 'who') { view = null; sendHi(); return; }
      if (m.t === 'full') { setMsg('자리가 꽉 찼어요.', true); goB.disabled = false; return; }
      if (m.t === 'end') { if (view) { setTop('선생님이 활동을 닫았어요. 새 코드가 나오면 다시 입장해요.', true); } return; }
      if (m.t === 'app') {
        welcomed = true; clearTimeout(waitT);
        const A = M.liveApps[m.app];
        if (!A) { setMsg('이 활동은 아직 지원하지 않아요. 페이지를 새로 고쳐 주세요.', true); return; }
        joinBox.hidden = true; game.hidden = false;
        curApp = m.app; if (M.onLiveJoin && typeof m.act === 'string') M.onLiveJoin(m.act);
        setTop((nameIn.value.trim() || '이름 없음') + ' · ' + (m.title || A.title || '참여 중'));
        M.clear(body);
        view = A.client(body, { send: sendRaw, name: nameIn.value.trim(), cid, vib: (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} } }, m) || {};
        return;
      }
      if (view && view.msg) { try { view.msg(m); } catch (e) { console.error(e); } }
    }
    const keepT = setInterval(() => {
      if (!alive || !joined) return;
      if (link) sendHi();
      if (view && lastRx && Date.now() - lastRx > 17000) { lastRx = Date.now(); lost(); }
    }, 4000);
    if (code.length === 4) setTimeout(() => nameIn.focus(), 60);
    const onVis = () => { if (document.visibilityState === 'visible' && joined && alive) { if (!link || Date.now() - lastRx > 9000) connect(); else sendHi(); } };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      alive = false; sendRaw({ t: 'bye' }); clearInterval(keepT); clearTimeout(waitT); clearTimeout(retryT); attempt++;
      document.removeEventListener('visibilitychange', onVis);
      if (view && view.stop) try { view.stop(); } catch (e) {}
      setTimeout(() => { try { link && link.close(); } catch (e) {} }, 200);
      document.body.classList.remove('play-mode');
    };
  };

  /* ================= 휴대폰 화면: 활동별 ================= */
  const L = M.liveApps;
  const S = (x) => M.safeHTML(x);
  const big = (txt, cls) => h('div', { class: 'lv-big ' + (cls || '') }, txt);

  /* 투표·퀴즈 (보스 레이드도 같은 화면) */
  L.poll = {
    title: '투표·퀴즈',
    client(el, api, w) {
      let q = w.q || null, mine = w.mine != null ? w.mine : null, rev = w.rev || null, numIn = null;
      const extra = h('div', { class: 'lv-extra' });
      const box = h('div', { class: 'lv-q' });
      el.append(extra, box);
      const MARK = ['①', '②', '③', '④', '⑤', '⑥'];
      function draw() {
        M.clear(box); M.clear(extra);
        if (q && q.top) extra.innerHTML = S(q.top);
        if (!q) { box.append(big('선생님이 문제를 낼 때까지 기다려요', 'wait')); return; }
        if (q.html) box.append(h('div', { class: 'lv-qq', html: S(q.html) }));
        if (q.kind === 'num') {
          numIn = h('input', { class: 'lv-num', inputmode: 'decimal', placeholder: '답 (숫자)', value: mine != null ? mine : '' });
          box.append(numIn, h('button', { class: 'lv-go', disabled: !!rev || (q.lock && mine != null), onclick: () => { const v = numIn.value.trim().replace(/[^\d.\-/]/g, '').slice(0, 12); if (!v) return; mine = v; api.send({ t: 'a', id: q.id, v }); api.vib(20); draw(); } }, mine != null ? '다시 보내기' : '보내기'));
          if (mine != null) box.append(h('div', { class: 'lv-note' }, '보낸 답: ' + mine));
        } else {
          const n = q.kind === 'ox' ? 2 : q.n || 4;
          const g = h('div', { class: 'lv-ch' + (q.kind === 'ox' ? ' ox' : '') + (n > 4 ? ' five' : '') });
          for (let k = 0; k < n; k++) {
            const lab = q.kind === 'ox' ? (k === 0 ? 'O' : 'X') : MARK[k];
            const txt = q.choices && q.choices[k] != null ? S(q.choices[k]) : '';
            let cls = 'lv-c';
            if (mine === k) cls += ' mine';
            if (rev) cls += rev.a === k ? ' right' : mine === k ? ' wrong' : ' dim';
            g.append(h('button', { class: cls, disabled: !!rev || (q.lock && mine != null && mine !== k), onclick: () => { if (rev || (q.lock && mine != null)) return; mine = k; api.send({ t: 'a', id: q.id, v: k }); api.vib(20); draw(); } },
              q.kind !== 'ox' && M.qShape ? M.qShape(k) : h('b', null, lab), txt ? h('span', { html: txt }) : null));
          }
          box.append(g);
        }
        if (rev) {
          const ok = rev.a != null && (q.kind === 'num' ? String(mine) === String(rev.a) : mine === rev.a);
          box.append(big(mine == null ? '정답 공개!' : ok ? '정답!' : '아쉬워요', ok ? 'good' : 'bad'));
          if (rev.ex) box.append(h('div', { class: 'lv-note', html: S(rev.ex) }));
          if (rev.a != null && q.kind === 'num') box.append(h('div', { class: 'lv-note' }, '정답: ' + rev.a));
        } else if (mine != null) box.append(h('div', { class: 'lv-note' }, q.lock ? '답을 보냈어요. 결과를 기다려요.' : '답을 보냈어요. 바꾸려면 다른 답을 누르세요.'));
      }
      draw();
      return {
        msg(m) {
          if (m.t === 'q') { q = m.q; mine = null; rev = null; draw(); api.vib(40); }
          else if (m.t === 'rev') { if (q && m.id === q.id) { rev = m; draw(); const ok = q.kind === 'num' ? String(mine) === String(m.a) : mine === m.a; api.vib(ok ? [30, 40, 30] : 120); } }
          else if (m.t === 'clr') { q = null; rev = null; mine = null; draw(); }
          else if (m.t === 'top') { if (q) q.top = m.html; draw(); }
        },
      };
    },
  };

  /* 포물선 맞추기 */
  L.para = {
    title: '포물선 맞추기',
    client(el, api, w) {
      const st = { a: 1, p: 0, q: 0 };
      if (w.mine) Object.assign(st, w.mine);
      const eq = h('div', { class: 'lv-eq' });
      const cv = h('canvas', { class: 'lv-cv', width: 600, height: 600 });
      const ban = h('div', { class: 'lv-ban' });
      const mk = (k, lab, min, max, stp) => {
        const out = h('b');
        const inp = h('input', { type: 'range', min, max, step: stp, value: st[k] });
        const set = () => { let v = +inp.value; if (k === 'a' && v === 0) { v = st.a > 0 ? -0.5 : 0.5; inp.value = v; } st[k] = v; out.textContent = M.num(v, 1); };
        inp.addEventListener('input', () => { set(); draw(); push(); });
        set();
        const minus = h('button', { onclick: () => { inp.value = +inp.value - stp; inp.dispatchEvent(new Event('input')); } }, '−');
        const plus = h('button', { onclick: () => { inp.value = +inp.value + stp; inp.dispatchEvent(new Event('input')); } }, '+');
        return { el: h('div', { class: 'lv-sl' }, h('span', null, lab), minus, inp, plus, out), inp };
      };
      const sa = mk('a', 'a', -3, 3, 0.5), sp = mk('p', 'p', -5, 5, 1), sq = mk('q', 'q', -5, 5, 1);
      el.append(ban, eq, cv, sa.el, sp.el, sq.el, h('div', { class: 'lv-note' }, '선생님 화면의 목표 포물선과 똑같이 맞춰 보세요.'));
      let pushT = 0, lastSent = 0;
      function push() { clearTimeout(pushT); const t = Date.now(); const d = Math.max(0, 180 - (t - lastSent)); pushT = setTimeout(() => { lastSent = Date.now(); api.send({ t: 'v', a: st.a, p: st.p, q: st.q }); }, d); }
      function fmt() {
        const a = st.a, p = st.p, q = st.q;
        const A = a === 1 ? '' : a === -1 ? '−' : M.num(a, 1);
        const P = p === 0 ? 'x' : '(x ' + (p > 0 ? '− ' + p : '+ ' + -p) + ')';
        const Q = q === 0 ? '' : q > 0 ? ' + ' + q : ' − ' + -q;
        return 'y = ' + A + P + '²' + Q;
      }
      function draw() {
        eq.textContent = fmt();
        const c = cv.getContext('2d'), W = 600, R = 7, X = (x) => W / 2 + x * W / (2 * R), Y = (y) => W / 2 - y * W / (2 * R);
        c.fillStyle = '#fcfdfe'; c.fillRect(0, 0, W, W);
        c.strokeStyle = '#d4e8f5'; c.lineWidth = 1;
        for (let i = -R; i <= R; i++) { c.beginPath(); c.moveTo(X(i), 0); c.lineTo(X(i), W); c.stroke(); c.beginPath(); c.moveTo(0, Y(i)); c.lineTo(W, Y(i)); c.stroke(); }
        c.strokeStyle = '#6c859a'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(W, Y(0)); c.stroke(); c.beginPath(); c.moveTo(X(0), 0); c.lineTo(X(0), W); c.stroke();
        c.strokeStyle = '#2f6fed'; c.lineWidth = 6; c.beginPath();
        for (let i = 0; i <= 200; i++) { const x = -R + i * 2 * R / 200, y = st.a * (x - st.p) ** 2 + st.q; i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)); }
        c.stroke();
        c.fillStyle = '#d6453d'; c.beginPath(); c.arc(X(st.p), Y(st.q), 10, 0, 7); c.fill();
      }
      draw(); setTimeout(push, 300);
      return {
        msg(m) {
          if (m.t === 'ok') { ban.textContent = m.rank ? m.rank + '등으로 맞혔어요!' : '정답!'; ban.className = 'lv-ban good'; api.vib([40, 40, 40]); }
          else if (m.t === 'round') { ban.textContent = (m.n ? m.n + '번째 ' : '') + '새 목표가 나왔어요!'; ban.className = 'lv-ban'; if (m.reset) { st.a = 1; st.p = 0; st.q = 0; sa.inp.value = 1; sp.inp.value = 0; sq.inp.value = 0; [sa, sp, sq].forEach((s) => s.inp.dispatchEvent(new Event('input'))); } api.vib(40); }
          else if (m.t === 'lock') { ban.textContent = m.text || '잠깐 멈춰요'; ban.className = 'lv-ban'; }
        },
      };
    },
  };

  /* 인수분해 짝 찾기 */
  L.pair = {
    title: '인수분해 짝 찾기',
    client(el, api, w) {
      let card = w.card || null, done = w.done || null;
      const box = h('div');
      el.append(box);
      function draw() {
        M.clear(box);
        if (!card) { box.append(big('선생님이 카드를 나눠 줄 때까지 기다려요', 'wait')); return; }
        box.append(h('div', { class: 'lv-cardx' }, h('small', null, card.kind === 'f' ? '인수분해한 식' : '전개한 식'), h('div', { class: 'lv-expr', html: S(card.html) }), h('div', { class: 'lv-mycode' }, '내 카드 번호 ', h('b', null, card.code))));
        if (done) { box.append(big('짝 완성!', 'good'), h('div', { class: 'lv-note', html: '내 짝: ' + S(done.html) + (done.name ? ' (' + S(done.name) + ')' : '') })); return; }
        const inp = h('input', { class: 'lv-num', inputmode: 'numeric', maxlength: 3, placeholder: '짝의 카드 번호 3자리' });
        const res = h('div', { class: 'lv-note' }, '교실을 돌아다니며 내 식과 같은 식을 가진 친구를 찾아요. 친구 카드 번호를 넣어 확인해요.');
        box.append(inp, h('button', { class: 'lv-go', onclick: () => { const v = inp.value.replace(/\D/g, ''); if (v.length !== 3) { res.textContent = '번호 3자리를 넣어요.'; return; } api.send({ t: 'try', code: v }); res.textContent = '확인하는 중…'; } }, '짝 확인'), res);
        box._res = res;
      }
      draw();
      return {
        msg(m) {
          if (m.t === 'card') { card = m.card; done = null; draw(); api.vib(40); }
          else if (m.t === 'res') { if (m.ok) { done = { html: m.html, name: m.name }; draw(); api.vib([40, 40, 40]); } else if (box._res) { box._res.textContent = m.msg || '짝이 아니에요. 다시 찾아봐요.'; api.vib(150); } }
        },
      };
    },
  };

  /* 근 빙고 */
  L.bingo = {
    title: '이차방정식 근 빙고',
    client(el, api, w) {
      let board = w.board || null, marks = new Set(w.marks || []), eq = w.eq || '', lines = w.lines || 0, info = '';
      const eqEl = h('div', { class: 'lv-eqbox' }), grid = h('div', { class: 'lv-bingo' }), stat = h('div', { class: 'lv-ban' }), note = h('div', { class: 'lv-note' });
      el.append(eqEl, stat, grid, note);
      function draw() {
        eqEl.innerHTML = eq ? '지금 방정식<br><b>' + S(eq) + '</b>' : '선생님이 방정식을 부르면 근을 찾아 칸을 눌러요';
        stat.textContent = lines ? '빙고 ' + lines + '줄!' : '빙고 0줄'; stat.className = 'lv-ban' + (lines >= 3 ? ' good' : '');
        M.clear(grid);
        if (!board) { grid.append(big('판을 받는 중…', 'wait')); return; }
        board.forEach((n) => grid.append(h('button', { class: 'lv-cell' + (marks.has(n) ? ' on' : ''), onclick: () => { if (marks.has(n)) return; api.send({ t: 'mk', n }); } }, M.minus(String(n)))));
        note.textContent = info || '지금까지 나온 방정식의 근이면 칸에 표시돼요. 근이 아니면 표시되지 않아요.';
      }
      draw();
      return {
        msg(m) {
          if (m.t === 'call') { eq = m.html; info = ''; draw(); api.vib(40); }
          else if (m.t === 'mk') { if (m.ok) { marks.add(m.n); lines = m.lines; info = M.minus(String(m.n)) + ' 표시! ' + (m.why ? S(m.why).replace(/<[^>]+>/g, '') : ''); api.vib(25); } else { info = M.minus(String(m.n)) + '은(는) 아직 나온 방정식의 근이 아니에요.'; api.vib(150); } draw(); }
          else if (m.t === 'board') { board = m.board; marks = new Set(); lines = 0; eq = ''; draw(); }
          else if (m.t === 'win') { info = m.rank + '등으로 빙고 3줄 완성!'; draw(); api.vib([60, 60, 60]); }
        },
      };
    },
  };

  /* 수 줄서기 */
  L.line = {
    title: '수 줄서기',
    client(el, api, w) {
      let s = w.nb || null, res = null;
      const box = h('div'); el.append(box);
      function draw() {
        M.clear(box);
        if (!s) { box.append(big('선생님이 수를 나눠 줄 때까지 기다려요', 'wait')); return; }
        box.append(h('div', { class: 'lv-note' }, '왼쪽이 작은 수, 오른쪽이 큰 수가 되도록 옆 친구와 자리를 바꿔요. (' + (s.pos + 1) + '번째 자리 / ' + s.n + '명)'));
        box.append(h('div', { class: 'lv-line' },
          h('div', { class: 'lv-nb' }, h('small', null, '왼쪽 친구'), h('b', { html: s.L != null ? S(s.L) : '없음' })),
          h('div', { class: 'lv-nb me' }, h('small', null, '내 수'), h('b', { html: S(s.me) })),
          h('div', { class: 'lv-nb' }, h('small', null, '오른쪽 친구'), h('b', { html: s.R != null ? S(s.R) : '없음' }))));
        box.append(h('div', { class: 'lv-two' },
          h('button', { class: 'lv-go', disabled: s.L == null || s.lock, onclick: () => api.send({ t: 'sw', d: -1 }) }, '◀ 왼쪽과 바꾸기'),
          h('button', { class: 'lv-go', disabled: s.R == null || s.lock, onclick: () => api.send({ t: 'sw', d: 1 }) }, '오른쪽과 바꾸기 ▶')));
        if (res) box.append(big(res.ok ? '줄 완성!' : res.text || '아직 틀린 곳이 있어요', res.ok ? 'good' : 'bad'));
      }
      draw();
      return { msg(m) { if (m.t === 'nb') { s = m; if (!m.keep) res = null; draw(); } else if (m.t === 'res') { res = m; draw(); api.vib(m.ok ? [40, 40, 40] : 120); } } };
    },
  };

  /* 우리 반 자료 모으기 */
  L.data = {
    title: '우리 반 자료',
    client(el, api, w) {
      let qs = w.qs || [], vals = w.vals || [], sent = !!w.vals;
      const box = h('div'); el.append(box);
      function draw() {
        M.clear(box);
        if (!qs.length) { box.append(big('선생님이 질문을 고를 때까지 기다려요', 'wait')); return; }
        const ins = qs.map((q, i) => h('input', { class: 'lv-num', inputmode: 'decimal', placeholder: q.unit ? '(' + q.unit + ')' : '숫자', value: vals[i] != null ? vals[i] : '' }));
        qs.forEach((q, i) => box.append(h('label', { class: 'lv-lab2' }, q.label + (q.unit ? ' (' + q.unit + ')' : '')), ins[i]));
        const note = h('div', { class: 'lv-note' }, sent ? '보냈어요. 고치려면 다시 보내요.' : '이름 없이 선생님 화면에 점으로 찍혀요.');
        box.append(h('button', { class: 'lv-go', onclick: () => {
          const v = ins.map((x) => parseFloat(x.value.replace(',', '.')));
          if (v.some((x) => !isFinite(x))) { note.textContent = '숫자를 모두 넣어 주세요.'; return; }
          const bad = qs.findIndex((q, i) => (q.min != null && v[i] < q.min) || (q.max != null && v[i] > q.max));
          if (bad >= 0) { note.textContent = qs[bad].label + '은(는) ' + qs[bad].min + '부터 ' + qs[bad].max + ' 사이로 넣어요.'; return; }
          vals = v; sent = true; api.send({ t: 'v', vals: v }); note.textContent = '보내는 중…';
        } }, sent ? '다시 보내기' : '보내기'), note);
        box._note = note;
      }
      draw();
      return { msg(m) { if (m.t === 'qs') { qs = m.qs; vals = []; sent = false; draw(); api.vib(40); } else if (m.t === 'ok' && box._note) { box._note.textContent = '선생님 화면에 들어갔어요!'; api.vib(25); } } };
    },
  };

  /* 휴대폰 각도계로 높이 재기 */
  L.clino = {
    title: '높이 재기',
    client(el, api, w) {
      let target = w.target || '높은 곳', angle = null, live = null, sensorOn = false;
      const tgt = h('div', { class: 'lv-eqbox' });
      const dIn = h('input', { class: 'lv-num', inputmode: 'decimal', placeholder: '예) 12.5' });
      const eIn = h('input', { class: 'lv-num', inputmode: 'decimal', placeholder: '예) 1.5', value: '1.5' });
      const aIn = h('input', { class: 'lv-num', inputmode: 'decimal', placeholder: '예) 38' });
      const aLive = h('div', { class: 'lv-angle' }, '--°');
      const note = h('div', { class: 'lv-note' });
      const onOri = (e) => { if (e.beta == null) return; live = Math.max(0, Math.min(89, Math.abs(e.beta))); aLive.textContent = live.toFixed(1) + '°'; };
      const sensorB = h('button', { class: 'lv-go ghost', onclick: async () => {
        try {
          if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { note.textContent = '센서 사용이 허락되지 않았어요. 각도기로 잰 값을 넣어 주세요.'; return; } }
          if (!sensorOn) { addEventListener('deviceorientation', onOri); sensorOn = true; }
          note.textContent = '휴대폰 화면을 위로 하고, 윗모서리를 꼭대기에 겨눈 채 [이 각도로 고정]을 눌러요.';
          setTimeout(() => { if (live == null) note.textContent = '이 휴대폰은 기울기 센서를 쓸 수 없어요. 각도기로 잰 값을 넣어 주세요.'; }, 2500);
        } catch (err) { note.textContent = '센서를 켜지 못했어요. 각도기로 잰 값을 넣어 주세요.'; }
      } }, '기울기 센서 켜기');
      const lockB = h('button', { class: 'lv-go ghost', onclick: () => { if (live == null) return; angle = Math.round(live * 10) / 10; aIn.value = angle; api.vib(30); } }, '이 각도로 고정');
      el.append(tgt,
        h('label', { class: 'lv-lab2' }, '올려본각 (°)'), h('div', { class: 'lv-two' }, sensorB, lockB), aLive, aIn,
        h('label', { class: 'lv-lab2' }, '대상까지의 수평 거리 (m)'), dIn,
        h('label', { class: 'lv-lab2' }, '내 눈높이 (m)'), eIn,
        h('button', { class: 'lv-go', onclick: () => {
          const d = parseFloat(dIn.value), e = parseFloat(eIn.value), a = parseFloat(aIn.value);
          if (!(d > 0) || !(e >= 0) || !(a > 0 && a < 90)) { note.textContent = '거리, 눈높이, 각도(0°~90°)를 모두 넣어 주세요.'; return; }
          api.send({ t: 'v', d, e, a }); note.textContent = '보내는 중…';
        } }, '모둠 측정값 보내기'), note);
      const drawT = () => { tgt.innerHTML = '잴 대상: <b>' + S(target) + '</b>'; };
      drawT();
      return {
        msg(m) { if (m.t === 'tgt') { target = m.target; drawT(); } else if (m.t === 'ok') { note.innerHTML = '보냈어요! 계산한 높이 ≈ <b>' + M.num(m.h, 1) + ' m</b>'; api.vib(30); } },
        stop() { if (sensorOn) removeEventListener('deviceorientation', onOri); },
      };
    },
  };

  /* 연결 점검 */
  L.ping = {
    title: '연결 점검',
    client(el, api) {
      const r = h('div', { class: 'lv-big good' }, '연결 성공!');
      const ms = h('div', { class: 'lv-note' }, '응답 시간을 재는 중…');
      el.append(r, ms, h('div', { class: 'lv-note' }, '이 화면이 보이면 이 휴대폰은 수업 활동에 참여할 수 있어요.'));
      return { msg(m) { if (m.t === 'png') api.send({ t: 'pong', ts: m.ts }); else if (m.t === 'rtt') ms.textContent = '응답 시간 약 ' + Math.round(m.ms) + 'ms ' + (m.ms < 400 ? '(아주 좋아요)' : m.ms < 1200 ? '(괜찮아요)' : '(느려요. 와이파이를 확인해요)'); } };
    },
  };

  const CSS = `
body.play-mode .topbar, body.play-mode #plbar, body.play-mode .scoreboard, body.play-mode .solo-bar, body.play-mode #fx, body.play-mode .pen-bar, body.play-mode .pen-cv { display: none !important; }
.lv { min-height: 100vh; min-height: 100dvh; background: linear-gradient(180deg, #0a63b8, #1c9bf6 60%, #7cceff); color: #16243a; display: flex; flex-direction: column; align-items: stretch; font-family: var(--sans); }
.lv-card { background: #fff; margin: 18px; border-radius: 22px; padding: 22px 20px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 16px 40px rgba(6,60,115,.3); }
.lv-card h2 { margin: 0; font-size: 1.5rem; }
.lv-sub { margin: 0; color: #55657c; }
.lv-card label { display: flex; flex-direction: column; gap: 4px; font-weight: 800; color: #16243a; }
.lv input { font: inherit; font-size: 1.3rem; padding: 12px 14px; border-radius: 14px; border: 2px solid #c9d3e0; background: #f7f9fc; color: #16243a; width: 100%; box-sizing: border-box; }
.lv-go { font: inherit; font-size: 1.2rem; font-weight: 800; border: 0; border-radius: 16px; padding: 14px; background: linear-gradient(135deg, #3b82f6, #2563eb); color: #fff; box-shadow: 0 4px 0 #1d4ed8; cursor: pointer; width: 100%; }
.lv-go:disabled { opacity: .4; }
.lv-go.ghost { background: #eef3fa; color: #16243a; box-shadow: 0 3px 0 #c9d3e0; }
.lv-msg { min-height: 1.4em; color: #55657c; font-weight: 700; }
.lv-msg.err { color: #c9483a; }
.lv-home { color: #55657c; }
.lv-game { display: flex; flex-direction: column; flex: 1; }
.lv-game[hidden], .lv-card[hidden] { display: none; }
.lv-top { color: #fff; font-weight: 800; padding: 12px 16px; font-size: .95rem; }
.lv-top.err { color: #ffe9a8; }
.lv-body { background: #fff; flex: 1; border-radius: 22px 22px 0 0; padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.lv-big { font-size: 1.6rem; font-weight: 900; text-align: center; padding: 18px 10px; border-radius: 18px; background: #f2f5f9; }
.lv-big.wait { color: #55657c; font-size: 1.25rem; padding: 40px 10px; }
.lv-big.good { background: #e3f7ec; color: #0e7a4f; }
.lv-big.bad { background: #fdebe7; color: #b3392c; }
.lv-qq { font-size: 1.3rem; font-weight: 800; line-height: 1.5; }
.lv-ch { display: grid; grid-template-columns: 1fr; gap: 10px; }
.lv-ch.ox { grid-template-columns: 1fr 1fr; }
.lv-c { font: inherit; display: flex; align-items: center; gap: 12px; text-align: left; border: 3px solid #d7dfeb; background: #fff; border-radius: 16px; padding: 14px; font-size: 1.15rem; font-weight: 800; color: #16243a; min-height: 64px; }
.lv-c b { font-size: 1.5rem; color: #2f6fed; }
.lv-ch.ox .lv-c { justify-content: center; min-height: 130px; }
.lv-ch.ox .lv-c b { font-size: 3.6rem; }
.lv-c.mine { border-color: #2f6fed; background: #e8f0ff; }
.lv-c.right { border-color: #12a36d; background: #e3f7ec; }
.lv-c.wrong { border-color: #e5484d; background: #fdebe7; }
.lv-c.dim { opacity: .45; }
.lv-note { color: #55657c; font-weight: 700; font-size: .98rem; line-height: 1.5; }
.lv-extra:empty { display: none; }
.lv-extra { background: #16243a; color: #fff; border-radius: 14px; padding: 8px 12px; font-weight: 800; }
.lv-num { text-align: center; font-size: 1.5rem !important; }
.lv-eq { font-size: 1.5rem; font-weight: 900; text-align: center; color: #16243a; }
.lv-cv { width: 100%; max-width: 360px; align-self: center; border-radius: 14px; border: 2px solid #c5dbea; aspect-ratio: 1; }
.lv-sl { display: grid; grid-template-columns: 26px 40px 1fr 40px 42px; align-items: center; gap: 6px; font-weight: 900; font-size: 1.2rem; }
.lv-sl input { padding: 0; height: 30px; border: 0; background: none; }
.lv-sl button { font: inherit; border: 0; border-radius: 10px; background: #eef3fa; height: 40px; font-size: 1.4rem; font-weight: 900; color: #16243a; }
.lv-sl b { text-align: right; }
.lv-ban { text-align: center; font-weight: 900; font-size: 1.15rem; color: #55657c; min-height: 1.4em; }
.lv-ban.good { color: #0e7a4f; font-size: 1.4rem; }
.lv-cardx { border-radius: 20px; padding: 18px; background: linear-gradient(135deg, #eef7fe, #d3edff); text-align: center; box-shadow: 0 6px 0 #99cefe; }
.lv-cardx small { font-weight: 800; color: #146aa9; }
.lv-expr { font-size: 2rem; font-weight: 900; margin: 8px 0; }
.lv-mycode { font-weight: 800; color: #145586; }
.lv-mycode b { font-size: 1.6rem; letter-spacing: .1em; color: #16243a; }
.lv-eqbox { text-align: center; background: #16243a; color: #cfe0ff; border-radius: 16px; padding: 12px; font-weight: 700; }
.lv-eqbox b { color: #fff; font-size: 1.5rem; }
.lv-bingo { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.lv-cell { font: inherit; aspect-ratio: 1; border-radius: 14px; border: 3px solid #d7dfeb; background: #fff; font-size: 1.6rem; font-weight: 900; color: #16243a; }
.lv-cell.on { background: #ffd34d; border-color: #e0a800; }
.lv-line { display: grid; grid-template-columns: 1fr 1.3fr 1fr; gap: 8px; align-items: stretch; }
.lv-nb { border-radius: 16px; background: #f2f5f9; padding: 10px 6px; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
.lv-nb small { font-weight: 800; color: #55657c; }
.lv-nb b { font-size: 1.4rem; }
.lv-nb.me { background: #eef7fe; box-shadow: 0 4px 0 #99cefe; }
.lv-nb.me b { font-size: 2rem; }
.lv-two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.lv-two .lv-go { font-size: 1rem; }
.lv-lab2 { font-weight: 800; color: #16243a; margin-top: 4px; }
.lv-angle { text-align: center; font-size: 2.4rem; font-weight: 900; color: #2f6fed; }
/* 교사 화면 */
.lv-panel { display: flex; gap: 18px; align-items: center; background: #16243a; color: #fff; border-radius: 18px; padding: 14px 18px; }
.lv-panel.small { padding: 10px 14px; gap: 12px; }
.lv-qr { width: 132px; height: 132px; background: #fff; border-radius: 10px; padding: 4px; flex: none; }
.lv-panel.small .lv-qr { width: 92px; height: 92px; }
.lv-qr svg { width: 100%; height: 100%; display: block; }
.lv-pinfo { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.lv-lab { color: #9fb3d1; font-weight: 700; font-size: .85rem; }
.lv-code { font-size: 3rem; letter-spacing: .12em; line-height: 1.05; font-variant-numeric: tabular-nums; }
.lv-panel.small .lv-code { font-size: 2rem; }
.lv-url { color: #cfe0ff; font-weight: 700; font-size: .95rem; }
.lv-prow { display: flex; gap: 12px; flex-wrap: wrap; font-weight: 800; }
.lv-cnt { color: #ffd34d; }
.lv-net { color: #9fb3d1; font-size: .9rem; }
.lv-net.ok { color: #7be0a8; }
.lv-panel .btn { align-self: flex-start; margin-top: 4px; background: rgba(255,255,255,.1) !important; color: #fff !important; border-color: rgba(255,255,255,.3) !important; box-shadow: none !important; }
.lv-roster { display: flex; flex-wrap: wrap; gap: 6px; }
.lv-tag { background: #e8f0ff; color: #16243a; border-radius: 999px; padding: 3px 12px; font-weight: 800; font-size: .92rem; }
.lv-tag.off { opacity: .4; text-decoration: line-through; }
.lv-tag.done { background: #c9f0d8; }
.lv-empty { color: var(--sub); }
`;
  M.addCss('live', CSS);
})();
