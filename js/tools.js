/* 수업 도구: 이름 뽑기·모둠, 점수판, 판서 펜, 활동 찾기, 교사 메모, 활동지 인쇄, 결과 기록, 색약 배려, 혼자 복습 */
(function () {
  const { h } = M;
  const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const plain = (x) => String(x || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const SITE = 'https://jymathhh.vercel.app/';
  const siteBase = () => (location.protocol.startsWith('http') ? location.origin + '/' : SITE);
  M.isSolo = () => { try { return sessionStorage.getItem('jm-solo') === '1'; } catch (e) { return false; } };

  /* ---------- 반 명단 ---------- */
  const Cls = {
    all: () => LS.get('jm-classes', []),
    save: (a) => LS.set('jm-classes', a),
    cur: () => { const id = LS.get('jm-class-cur', null); return Cls.all().find((c) => c.id === id) || null; },
    setCur: (id) => LS.set('jm-class-cur', id),
  };
  M.classes = Cls;

  /* ---------- 결과 기록 ---------- */
  M.rec = {
    all: () => LS.get('jm-records', []),
    add(o) { const a = M.rec.all(); const c = Cls.cur(); a.unshift(Object.assign({ t: Date.now(), cls: c ? c.name : '' }, o)); LS.set('jm-records', a.slice(0, 400)); },
    clear() { LS.set('jm-records', []); },
  };

  /* ---------- 모달 ---------- */
  function modal(title, body, o = {}) {
    const close = () => { wrap.remove(); removeEventListener('keydown', esc); o.onClose && o.onClose(); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    const wrap = h('div', { class: 'tl-modal', onclick: (e) => { if (e.target === wrap) close(); } },
      h('div', { class: 'tl-box' + (o.wide ? ' wide' : '') }, h('div', { class: 'tl-head' }, h('h3', null, title), h('button', { class: 'tl-x', onclick: close, 'aria-label': '닫기' }, '✕')), body));
    document.body.append(wrap); addEventListener('keydown', esc);
    return { close, wrap };
  }

  /* ================= 17. 이름 뽑기 · 모둠 편성 ================= */
  function names() { const c = Cls.cur(); if (c && c.list.length) return c.list; const n = LS.get('jm-pick-n', 30); return Array.from({ length: n }, (_, i) => (i + 1) + '번'); }
  function openPicker(tab = 'pick') {
    const body = h('div', { class: 'tl-pick' });
    const m = modal('이름 뽑기 · 모둠 나누기', body, { wide: true });
    let picked = LS.get('jm-picked', []);
    const draw = () => {
      M.clear(body);
      const all = Cls.all(), cur = Cls.cur();
      const clsSel = h('select', { class: 'tl-sel', onchange: () => { Cls.setCur(clsSel.value || null); picked = []; LS.set('jm-picked', picked); draw(); } },
        h('option', { value: '' }, '번호로 뽑기'), all.map((c) => h('option', { value: c.id, selected: cur && cur.id === c.id }, c.name + ' (' + c.list.length + '명)')));
      const tabs = h('div', { class: 'tl-tabs' }, [['pick', '한 명 뽑기'], ['group', '모둠 나누기'], ['list', '반 명단 관리']].map(([k, t]) => h('button', { class: tab === k ? 'on' : '', onclick: () => { tab = k; draw(); } }, t)));
      body.append(h('div', { class: 'tl-row' }, h('span', null, '반'), clsSel, !cur ? h('label', { class: 'tl-inl' }, '인원', h('input', { type: 'number', min: 2, max: 60, value: LS.get('jm-pick-n', 30), class: 'tl-num', onchange: (e) => { LS.set('jm-pick-n', Math.max(2, Math.min(60, +e.target.value || 30))); draw(); } })) : null), tabs);
      if (tab === 'pick') {
        const list = names(), left = list.filter((n) => !picked.includes(n));
        const show = h('div', { class: 'tl-big' }, picked.length ? picked[picked.length - 1] : '?');
        const noRep = LS.get('jm-norep', true);
        body.append(show,
          h('div', { class: 'tl-row center' },
            h('button', { class: 'btn primary lg', onclick: () => {
              const pool = noRep ? list.filter((n) => !picked.includes(n)) : list;
              if (!pool.length) { show.textContent = '모두 뽑았어요'; return; }
              const win = M.pick(pool); let k = 0; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
              const spin = setInterval(() => { show.textContent = M.pick(list); show.classList.add('spin'); if (++k > (reduce ? 1 : 14)) { clearInterval(spin); show.textContent = win; show.classList.remove('spin'); picked.push(win); LS.set('jm-picked', picked); draw2(); } }, 70);
            } }, '뽑기'),
            h('label', { class: 'tl-inl' }, h('input', { type: 'checkbox', checked: noRep, onchange: (e) => LS.set('jm-norep', e.target.checked) }), '한 번 뽑힌 사람은 빼기'),
            h('button', { class: 'btn sm', onclick: () => { picked = []; LS.set('jm-picked', picked); draw(); } }, '처음부터')),
          h('div', { class: 'tl-hist' }));
        const draw2 = () => { const hb = body.querySelector('.tl-hist'); M.clear(hb).append(h('small', null, `뽑힌 사람 ${picked.length} / 남은 사람 ${list.filter((n) => !picked.includes(n)).length}`), ...picked.map((n) => h('span', null, n))); };
        draw2(); void left;
      } else if (tab === 'group') {
        const gN = h('input', { type: 'number', min: 2, max: 10, value: LS.get('jm-group-n', 6), class: 'tl-num' });
        const out = h('div', { class: 'tl-groups' });
        const make = () => {
          const k = Math.max(2, Math.min(10, +gN.value || 6)); LS.set('jm-group-n', k);
          const sh = M.shuffle(names()), gs = Array.from({ length: k }, () => []);
          sh.forEach((n, i) => gs[i % k].push(n));
          LS.set('jm-groups', gs); drawG(gs);
        };
        const drawG = (gs) => { M.clear(out); gs.forEach((g, i) => out.append(h('div', { class: 'tl-g' }, h('b', null, (i + 1) + '모둠'), h('div', null, g.map((n) => h('span', null, n)))))); };
        body.append(h('div', { class: 'tl-row' }, h('label', { class: 'tl-inl' }, '모둠 수', gN), h('button', { class: 'btn primary', onclick: make }, '무작위로 나누기'),
          h('button', { class: 'btn sm', onclick: () => { const gs = LS.get('jm-groups', null); const k = gs ? gs.length : +gN.value; Score.set(Array.from({ length: k }, (_, i) => ({ n: (i + 1) + '모둠', s: 0 }))); Score.show(true); } }, '점수판을 이 모둠으로')), out);
        const prev = LS.get('jm-groups', null); if (prev) drawG(prev);
      } else {
        const nameIn = h('input', { class: 'tl-in', placeholder: '예) 3학년 2반' });
        const ta = h('textarea', { class: 'tl-ta', rows: 8, placeholder: '한 줄에 한 명씩, 또는 쉼표로 구분해 적어요.\n예) 1 김민지\n2 박서준' });
        if (cur) { nameIn.value = cur.name; ta.value = cur.list.join('\n'); }
        body.append(h('p', { class: 'tl-p' }, '명단은 이 컴퓨터의 브라우저에만 저장돼요. 서버로 보내지 않아요.'),
          h('div', { class: 'tl-row' }, nameIn), ta,
          h('div', { class: 'tl-row' },
            h('button', { class: 'btn primary', onclick: () => { const nm = nameIn.value.trim(); const list = ta.value.split(/[\n,]/).map((x) => x.trim()).filter(Boolean); if (!nm || !list.length) { alert('반 이름과 명단을 적어 주세요.'); return; } const a = Cls.all(); if (cur) { const c = a.find((x) => x.id === cur.id); c.name = nm; c.list = list; } else { const id = 'c' + Date.now().toString(36); a.push({ id, name: nm, list }); Cls.setCur(id); } Cls.save(a); picked = []; LS.set('jm-picked', picked); tab = 'pick'; draw(); } }, cur ? '이 반 저장' : '새 반으로 저장'),
            cur ? h('button', { class: 'btn sm', onclick: () => { Cls.setCur(null); draw(); } }, '새 반 만들기') : null,
            cur ? h('button', { class: 'btn sm', onclick: () => { if (!confirm(cur.name + ' 명단을 지울까요?')) return; Cls.save(Cls.all().filter((c) => c.id !== cur.id)); Cls.setCur(null); draw(); } }, '이 반 지우기') : null));
      }
    };
    draw();
    return m;
  }

  /* ================= 18. 점수판 ================= */
  const Score = (() => {
    let el = null;
    const data = () => LS.get('jm-score', [{ n: '1모둠', s: 0 }, { n: '2모둠', s: 0 }, { n: '3모둠', s: 0 }, { n: '4모둠', s: 0 }]);
    const set = (d) => { LS.set('jm-score', d); if (el) draw(); };
    function draw() {
      const d = data(), mx = Math.max(...d.map((x) => x.s));
      M.clear(el.body);
      d.forEach((t, i) => el.body.append(h('div', { class: 'sc-t' + (t.s === mx && mx > 0 ? ' top' : '') },
        h('input', { class: 'sc-n', value: t.n, onchange: (e) => { const dd = data(); dd[i].n = e.target.value.slice(0, 10) || (i + 1) + '모둠'; set(dd); } }),
        h('button', { class: 'sc-b', onclick: () => { const dd = data(); dd[i].s--; set(dd); } }, '−'),
        h('b', { class: 'sc-s' }, t.s),
        h('button', { class: 'sc-b plus', onclick: () => { const dd = data(); dd[i].s++; set(dd); } }, '+'))));
    }
    function show(on) {
      if (on === undefined) on = !el;
      LS.set('jm-score-on', on);
      if (!on) { if (el) { el.remove(); el = null; } return; }
      if (el) return;
      const pos = LS.get('jm-score-pos', null);
      const bodyEl = h('div', { class: 'sc-body' });
      const kSel = h('select', { class: 'sc-k', title: '팀 수', onchange: () => { const k = +kSel.value, d = data(); while (d.length < k) d.push({ n: (d.length + 1) + '모둠', s: 0 }); set(d.slice(0, k)); } }, [2, 3, 4, 5, 6, 7, 8].map((k) => h('option', { value: k, selected: k === data().length }, k + '팀')));
      const head = h('div', { class: 'sc-head' }, h('span', null, '점수판'), kSel,
        h('button', { title: '모두 0점', onclick: () => { if (confirm('점수를 모두 0으로 바꿀까요?')) set(data().map((x) => ({ n: x.n, s: 0 }))); } }, '0'),
        h('button', { title: '작게', onclick: () => el.classList.toggle('mini') }, '_'),
        h('button', { title: '닫기', onclick: () => show(false) }, '✕'));
      el = h('div', { class: 'scoreboard' }, head, bodyEl); el.body = bodyEl;
      if (pos) { el.style.left = pos[0] + 'px'; el.style.top = pos[1] + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; }
      head.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button,select')) return;
        const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const mv = (ev) => { const x = Math.max(0, Math.min(innerWidth - 80, ev.clientX - dx)), y = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy)); el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; };
        const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); const r2 = el.getBoundingClientRect(); LS.set('jm-score-pos', [Math.round(r2.left), Math.round(r2.top)]); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up);
      });
      document.body.append(el); draw();
    }
    return { show, set, data };
  })();
  M.score = Score;

  /* ================= 19. 판서 펜 ================= */
  const Pen = (() => {
    let cv = null, bar = null, ctx = null, on = false, color = '#e5484d', width = 5, mode = 'pen', drawing = false, last = null;
    const COLORS = [['#e5484d', '빨강'], ['#2f6fed', '파랑'], ['#111111', '검정'], ['#12a36d', '초록'], ['hl', '형광펜']];
    function size() {
      const W = Math.max(document.documentElement.scrollWidth, innerWidth), H = Math.max(document.documentElement.scrollHeight, innerHeight);
      if (cv.width === W && cv.height === H) return;
      const old = document.createElement('canvas'); old.width = cv.width; old.height = cv.height; old.getContext('2d').drawImage(cv, 0, 0);
      cv.width = W; cv.height = H; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx = cv.getContext('2d'); ctx.drawImage(old, 0, 0);
    }
    function pt(e) { return [e.pageX, e.pageY]; }
    function start(e) { if (!on) return; e.preventDefault(); drawing = true; last = pt(e); cv.setPointerCapture(e.pointerId); stroke(last, last, e); }
    function stroke(a, b, e) {
      const pr = e && e.pressure && e.pointerType === 'pen' ? 0.5 + e.pressure : 1;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (mode === 'erase') { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.lineWidth = 36; }
      else if (color === 'hl') { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(255, 214, 0, .38)'; ctx.lineWidth = 24; }
      else { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = color; ctx.lineWidth = width * pr; }
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] + 0.01, b[1]); ctx.stroke();
    }
    function move(e) { if (!drawing) return; const p = pt(e); stroke(last, p, e); last = p; }
    function end() { drawing = false; }
    function clear() { if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); }
    function drawBar() {
      M.clear(bar);
      bar.append(h('b', null, '판서'),
        ...COLORS.map(([c, t]) => h('button', { class: 'pn-c' + (mode === 'pen' && color === c ? ' on' : ''), title: t, style: { background: c === 'hl' ? '#ffd84d' : c }, onclick: () => { color = c; mode = 'pen'; drawBar(); } })),
        ...[[3, '가늘게'], [6, '보통'], [11, '굵게']].map(([w, t]) => h('button', { class: 'pn-w' + (width === w ? ' on' : ''), title: t, onclick: () => { width = w; mode = 'pen'; drawBar(); } }, h('i', { style: { height: w + 'px' } }))),
        h('button', { class: 'pn-t' + (mode === 'erase' ? ' on' : ''), onclick: () => { mode = mode === 'erase' ? 'pen' : 'erase'; drawBar(); } }, '지우개'),
        h('button', { class: 'pn-t', onclick: clear }, '모두 지우기'),
        h('button', { class: 'pn-t', title: '펜을 잠시 내려놓고 화면 조작', onclick: () => { cv.classList.toggle('pass'); drawBar(); } }, cv.classList.contains('pass') ? '다시 쓰기' : '화면 조작'),
        h('button', { class: 'pn-t close', onclick: () => toggle(false) }, '닫기 (P)'));
    }
    function toggle(v) {
      on = v === undefined ? !on : v;
      if (on) {
        if (!cv) {
          cv = h('canvas', { class: 'pen-cv' }); bar = h('div', { class: 'pen-bar' });
          cv.addEventListener('pointerdown', start); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
          document.body.append(cv, bar); cv.width = 1; cv.height = 1; ctx = cv.getContext('2d');
          addEventListener('resize', () => cv && size());
        }
        cv.hidden = false; bar.hidden = false; cv.classList.remove('pass'); size(); drawBar();
      } else if (cv) { cv.hidden = true; bar.hidden = true; }
    }
    addEventListener('hashchange', () => { clear(); if (cv && on) setTimeout(size, 300); });
    return { toggle, clear, get on() { return on; } };
  })();
  M.pen = Pen;

  /* ================= 21. 활동 찾기 ================= */
  function searchBox(o = {}) {
    const inp = h('input', { class: 'sr-in', type: 'search', placeholder: M.grade === 1 ? '찾을 낱말: 예) 소인수분해, 좌표, 작도, 히스토그램' : M.grade === 2 ? '찾을 낱말: 예) 순환소수, 기울기, 외심, 확률' : '찾을 낱말: 예) 포물선, 상자그림, 유리화, 접선', 'aria-label': '활동 찾기' });
    let kind = '', allG = false;
    const chips = h('div', { class: 'sr-kinds' });
    const out = h('div', { class: 'sr-out' });
    const idx = Object.values(M.acts).map((a) => { const u = M.units.find((x) => x.id === a.unit); return { a, u, text: (plain(a.title) + ' ' + u.title + ' ' + u.secs[a.sec] + ' ' + plain(a.scene && a.scene.html) + ' ' + plain(a.scene && a.scene.q) + ' ' + plain(a.scene && a.scene.tag) + ' ' + plain(a.concept) + ' ' + M.kinds[a.kind].label).toLowerCase() }; });
    const drawChips = () => { M.clear(chips); chips.append(h('button', { class: 'sr-k sr-g' + (allG ? '' : ' on'), title: '찾을 학년 바꾸기', onclick: () => { allG = !allG; drawChips(); run(); } }, allG ? '모든 학년' : M.gradeInfo().short + '만')); [['', '전체']].concat(Object.entries(M.kinds).map(([k, v]) => [k, v.label])).forEach(([k, t]) => chips.append(h('button', { class: 'sr-k' + (kind === k ? ' on' : ''), style: k ? { '--kc': M.kinds[k].color } : null, onclick: () => { kind = k; drawChips(); run(); } }, t))); };
    function run() {
      const toks = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      M.clear(out);
      if (!toks.length && !kind) { if (o.hint !== false) out.append(h('p', { class: 'sr-hint' }, '낱말을 넣거나 활동 종류를 눌러 보세요. 활동 ' + idx.filter((x) => allG || x.u.grade === M.grade).length + '개에서 찾아요.')); return; }
      const res = idx.filter((x) => (allG || x.u.grade === M.grade) && (!kind || x.a.kind === kind) && toks.every((t) => x.text.includes(t))).sort((p, q) => M.units.indexOf(p.u) - M.units.indexOf(q.u) || p.a.sec - q.a.sec);
      if (!res.length) { out.append(h('p', { class: 'sr-hint' }, '찾는 활동이 없어요. 다른 낱말로 찾아보세요.')); return; }
      out.append(h('p', { class: 'sr-hint' }, res.length + '개 찾았어요'));
      res.forEach(({ a, u }) => {
        const href = '#/' + a.unit + '/' + a.id;
        const inPl = M.pl && M.pl.has(a.id);
        out.append(h('div', { class: 'sr-r' },
          h('span', { class: 'kdot', style: { background: M.kinds[a.kind].color } }),
          h('a', { href, onclick: () => o.onGo && o.onGo(), html: a.title }),
          h('small', null, (allG ? M.gradeInfo(u.grade).short + ' ' : '') + u.no + '. ' + u.title + ' · ' + u.secs[a.sec]),
          M.pl ? h('button', { class: 'plus' + (inPl ? ' on' : ''), title: '오늘 수업에 담기/빼기', onclick: (e) => { M.pl.toggle(a.id); e.currentTarget.classList.toggle('on', M.pl.has(a.id)); e.currentTarget.textContent = M.pl.has(a.id) ? '✓' : '＋'; o.onPl && o.onPl(); } }, inPl ? '✓' : '＋') : null));
      });
    }
    inp.addEventListener('input', run);
    drawChips(); run();
    return { el: h('div', { class: 'sr' }, inp, chips, out), inp };
  }
  M.searchBox = searchBox;
  function openSearch() { const sb = searchBox({ onGo: () => m.close() }); const m = modal('활동 찾기', sb.el, { wide: true }); setTimeout(() => sb.inp.focus(), 30); }

  /* ================= 25. 기록 보기 ================= */
  function openRecords() {
    const body = h('div');
    const m = modal('수업 결과 기록', body, { wide: true });
    let f = '';
    const draw = () => {
      M.clear(body);
      const all = M.rec.all(), cls = [...new Set(all.map((r) => r.cls).filter(Boolean))];
      const list = all.filter((r) => !f || r.cls === f);
      body.append(h('p', { class: 'tl-p' }, '눈싸움, 보스 레이드, 퀴즈의 [결과 기록], 투표의 [기록 저장] 결과가 쌓여요. 이 컴퓨터에만 저장돼요. 반은 [이름 뽑기]에서 고른 반으로 기록돼요.'),
        h('div', { class: 'tl-row' },
          h('select', { class: 'tl-sel', onchange: (e) => { f = e.target.value; draw(); } }, h('option', { value: '' }, '모든 반'), cls.map((c) => h('option', { value: c, selected: c === f }, c))),
          h('button', { class: 'btn sm', onclick: () => {
            const rows = [['날짜', '시각', '반', '종류', '활동', '결과']].concat(list.map((r) => { const d = new Date(r.t); return [d.toLocaleDateString('ko-KR'), d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }), r.cls || '', r.type || '', plain(r.title), plain(r.summary)]; }));
            const csv = '\ufeff' + rows.map((r) => r.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\r\n');
            const a = h('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: '수업기록_' + new Date().toISOString().slice(0, 10) + '.csv' }); document.body.append(a); a.click(); a.remove();
          } }, '엑셀(CSV)로 내려받기'),
          h('button', { class: 'btn sm', onclick: () => { if (confirm('기록을 모두 지울까요?')) { M.rec.clear(); draw(); } } }, '모두 지우기')));
      if (!list.length) { body.append(h('p', { class: 'sr-hint' }, '아직 기록이 없어요.')); return; }
      body.append(h('table', { class: 'tl-tbl' }, h('tr', null, h('th', null, '날짜'), h('th', null, '반'), h('th', null, '종류'), h('th', null, '활동'), h('th', null, '결과')),
        list.slice(0, 200).map((r) => { const d = new Date(r.t); return h('tr', null, h('td', null, d.toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' }) + ' ' + d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })), h('td', null, r.cls || '-'), h('td', null, r.type || ''), h('td', null, plain(r.title)), h('td', null, plain(r.summary))); })));
    };
    draw();
    return m;
  }

  /* ================= 29. 색약 배려 ================= */
  M.cvd = () => LS.get('jm-cvd', false);
  const applyCvd = () => document.body.classList.toggle('cvd', M.cvd());

  /* ================= 22. 교사 메모 · 24. 활동지 인쇄 ================= */
  const KMIN = { op: 10, game: 10, step: 8, quiz: 12, team: 15, live: 15 };
  function notesPanel(act) {
    const n = act.notes || {};
    const ask = n.ask || (act.scene && act.scene.q ? [act.scene.q] : []);
    const firstLi = (() => { const d = h('div', { html: act.concept || '' }); const li = d.querySelector('li, p'); return li ? li.innerHTML : ''; })();
    const ta = h('textarea', { class: 'nt-ta', rows: 3, placeholder: '이 활동에 대한 내 메모 (반별 반응, 다음에 바꿀 점 등). 이 컴퓨터에 저장돼요.', oninput: (e) => LS.set('jm-note-' + act.id, e.target.value) });
    ta.value = LS.get('jm-note-' + act.id, '');
    return h('div', { class: 'nt' },
      h('div', { class: 'nt-g' },
        h('div', null, h('b', null, '핵심 발문'), h('ul', null, ask.map((q) => h('li', { html: q })))),
        h('div', null, h('b', null, '예상 오답'), n.err ? h('ul', null, n.err.map((q) => h('li', { html: q }))) : h('p', { class: 'nt-dim' }, '아래 내 메모에 수업하며 본 오답을 적어 두세요.')),
        h('div', null, h('b', null, '예상 시간'), h('p', null, '약 ' + (n.min || KMIN[act.kind] || 10) + '분'), firstLi ? h('b', null, '정리 포인트') : null, firstLi ? h('p', { html: firstLi }) : null)),
      ta);
  }
  function openPrint(act) {
    const isQuiz = act.kind === 'quiz' && M._lastQuiz;
    const svg = document.querySelector('.stage svg.stage-svg, .stage svg');
    const opt = { fig: !!svg, concept: false, ans: false, lines: 6 };
    const body = h('div', { class: 'tl-print' },
      h('p', { class: 'tl-p' }, 'A4 한 장짜리 활동지를 만들어요. 인쇄 창에서 [PDF로 저장]을 고르면 파일로도 받을 수 있어요.'),
      svg ? h('label', { class: 'tl-inl' }, h('input', { type: 'checkbox', checked: true, onchange: (e) => (opt.fig = e.target.checked) }), '지금 화면의 그림 넣기') : null,
      isQuiz ? h('label', { class: 'tl-inl' }, h('input', { type: 'checkbox', onchange: (e) => (opt.ans = e.target.checked) }), '정답과 풀이 넣기 (교사용)') : null,
      h('label', { class: 'tl-inl' }, h('input', { type: 'checkbox', onchange: (e) => (opt.concept = e.target.checked) }), '개념 정리 넣기'),
      h('div', { class: 'tl-row' }, h('button', { class: 'btn primary', onclick: () => { m.close(); printSheet(act, opt); } }, '인쇄하기')));
    const m = modal('활동지 인쇄', body);
  }
  function printSheet(act, opt) {
    const u = M.units.find((x) => x.id === act.unit);
    const old = document.getElementById('printSheet'); if (old) old.remove();
    const sh = h('div', { id: 'printSheet' });
    sh.append(h('div', { class: 'ps-head' }, h('div', null, h('small', null, '주영쌤, 매쓰 주세요 · ' + M.gradeInfo(u.grade).book), h('div', { class: 'ps-unit' }, u.no + '. ' + u.title + ' · ' + u.secs[act.sec] + (act.page ? ' · 교과서 ' + act.page + '쪽' : ''))),
      h('table', { class: 'ps-id' }, h('tr', null, h('td', null, '날짜'), h('td'), h('td', null, '반'), h('td'), h('td', null, '번호'), h('td'), h('td', null, '이름'), h('td', { class: 'w' })))));
    sh.append(h('h1', { html: act.title }));
    if (act.scene) sh.append(h('div', { class: 'ps-scene' }, h('b', null, act.scene.tag || '생활 속 장면'), h('p', { html: act.scene.html || '' }), act.scene.q ? h('p', { class: 'q', html: 'Q. ' + act.scene.q }) : null));
    if (opt.fig) { const svg = document.querySelector('.stage svg.stage-svg, .stage svg'); if (svg) { const c = svg.cloneNode(true); c.removeAttribute('width'); c.removeAttribute('height'); sh.append(h('div', { class: 'ps-fig' }, c)); } }
    if (act.kind === 'quiz' && M._lastQuiz) {
      const { qs } = M._lastQuiz();
      sh.append(h('ol', { class: 'ps-quiz' }, qs.map((q) => h('li', null, h('div', { html: q.q }), h('div', { class: 'ps-ch' }, q.choices.map((c, k) => h('span', { class: opt.ans && k === q.a ? 'ans' : '' }, '①②③④⑤⑥'[k] + ' ', h('span', { html: c })))), opt.ans && q.ex ? h('div', { class: 'ps-ex', html: '풀이: ' + q.ex }) : null))));
    } else {
      const ask = (act.notes && act.notes.ask) || [];
      sh.append(h('div', { class: 'ps-q' }, h('b', null, '활동하며 알게 된 것'), ...Array.from({ length: opt.lines }, () => h('div', { class: 'ps-line' }))));
      if (ask.length) sh.append(h('div', { class: 'ps-q' }, h('b', null, '생각해 볼 질문'), ...ask.map((q, i) => h('div', null, h('p', { html: (i + 1) + '. ' + q }), h('div', { class: 'ps-line' }), h('div', { class: 'ps-line' })))));
    }
    if (opt.concept && act.concept) sh.append(h('div', { class: 'ps-concept' }, h('b', null, '개념 정리'), h('div', { html: act.concept })));
    document.body.append(sh);
    M.unifySup(sh);
    setTimeout(() => { window.print(); }, 120);
    addEventListener('afterprint', () => sh.remove(), { once: true });
  }
  M.printAct = printSheet;

  /* 활동 화면에 버튼 달기 (app.js가 활동을 띄울 때 부름) */
  M.onAct = (act, main) => {
    if (M.isSolo()) return;
    const meta = main.querySelector('.ameta'); if (!meta) return;
    let pane = null;
    const nb = h('button', { class: 'btn sm', onclick: () => { if (pane) { pane.remove(); pane = null; nb.classList.remove('on'); LS.set('jm-notes-open', false); return; } pane = notesPanel(act); main.querySelector('.atitle').after(pane); nb.classList.add('on'); LS.set('jm-notes-open', true); } }, '교사 메모');
    const pb = h('button', { class: 'btn sm', onclick: () => openPrint(act) }, '활동지 인쇄');
    meta.append(nb, pb);
    if (LS.get('jm-notes-open', false)) nb.click();
  };

  /* ================= 상단 도구 메뉴 ================= */
  function menu() {
    const items = [
      ['이름 뽑기 · 모둠', () => openPicker('pick'), ''],
      ['점수판', () => Score.show(), 'S'],
      ['판서 펜', () => Pen.toggle(), 'P'],
      ['활동 찾기', openSearch, '/'],
      ['-'],
      ['휴대폰 투표', () => (location.hash = '#/tool/poll'), ''],
      ['전 단원 보스 레이드', () => (location.hash = '#/tool/raid'), ''],
      ['오답 탐정', () => (location.hash = '#/tool/detect'), ''],
      ['5분 시작 문제', () => (location.hash = '#/tool/warm'), ''],
      ['출구 티켓', () => (location.hash = '#/tool/exit'), ''],
      ['내가 채점관', () => (location.hash = '#/tool/grade'), ''],
      ['친구 문제 풀기', () => (location.hash = '#/tool/peer'), ''],
      ['모둠 방탈출', () => (location.hash = '#/tool/escape'), ''],
      ['수업 전 연결 점검', () => (location.hash = '#/tool/net'), ''],
      ['혼자 복습 QR 만들기', () => (location.hash = '#/tool/qr'), ''],
      ['-'],
      ['수업 결과 기록', openRecords, ''],
      [M.cvd() ? '색약 배려 무늬 끄기' : '색약 배려 무늬 켜기', () => { LS.set('jm-cvd', !M.cvd()); applyCvd(); M.cheer(M.cvd() ? '눈덩이·막대에 무늬를 넣어요' : '무늬를 껐어요', 'info'); }, ''],
    ];
    const box = h('div', { class: 'tm-menu' }, items.map(([t, f, k]) => (t === '-' ? h('hr') : h('button', { onclick: () => { close(); f(); } }, h('span', null, t), k ? h('kbd', null, k) : null))));
    const close = () => { box.remove(); removeEventListener('pointerdown', out, true); };
    const out = (e) => { if (!box.contains(e.target) && e.target !== btn) close(); };
    document.body.append(box);
    const r = btn.getBoundingClientRect(); box.style.top = (r.bottom + 6) + 'px'; box.style.right = Math.max(8, innerWidth - r.right) + 'px';
    setTimeout(() => addEventListener('pointerdown', out, true), 0);
  }
  const btn = h('button', { class: 'tool', id: 'toolBtn', title: '수업 도구', onclick: (e) => { if (document.querySelector('.tm-menu')) { document.querySelector('.tm-menu').remove(); return; } menu(e); } }, '수업 도구 ▾');
  const toolsEl = document.querySelector('.topbar .tools');
  if (toolsEl) toolsEl.prepend(btn);

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input,select,textarea,[contenteditable]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.body.classList.contains('play-mode')) return;
    if (e.key === 'p' || e.key === 'P') { if (!M.isSolo()) Pen.toggle(); }
    else if (e.key === 's' || e.key === 'S') { if (!M.isSolo()) Score.show(); }
    else if (e.key === '/') { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape' && Pen.on) Pen.toggle(false);
  });

  /* ================= 28. 혼자 복습 QR ================= */
  M.toolPages = M.toolPages || {};
  M.toolPages.qr = {
    title: '혼자 복습 QR', byGrade: true, desc: '학생이 집에서 혼자 활동을 다시 해 볼 수 있는 단원별 QR이에요. 혼자 복습 모드에서는 수업 도구와 휴대폰 활동이 숨겨져요.',
    mount(el) {
      const link = (u) => siteBase() + '#/solo' + (u ? '/' + u : '');
      const card = (t, sub, url) => h('div', { class: 'qr-card' }, h('div', { class: 'qr-img', html: M.qrSvg ? M.qrSvg(url, 5) : '' }), h('b', null, t), h('small', null, sub), h('a', { href: url, target: '_blank', rel: 'noopener' }, '열어 보기'));
      el.append(h('div', { class: 'lh-row' }, M.btn('이 화면 인쇄', () => window.print(), 'primary'), h('span', { class: 'lh-p' }, '인쇄해서 교실 뒤에 붙이거나 학습지에 붙여 주세요.')),
        h('div', { class: 'qr-grid' }, card('전체 단원', M.gradeInfo().book + ' 활동 모음', link('g' + M.grade)), M.gradeUnits().map((u) => card(u.no + '. ' + u.title, '교과서 ' + u.pages, link(u.id)))));
      document.body.classList.add('print-qr');
      return () => document.body.classList.remove('print-qr');
    },
  };

  M.tools = { picker: openPicker, records: openRecords, search: openSearch };
  if (LS.get('jm-score-on', false)) setTimeout(() => Score.show(true), 300);
  applyCvd();

  M.addCss('tools', `
.tm-menu { position: fixed; z-index: 60; background: #1c130c; border: 1px solid var(--line); border-radius: 16px; padding: 8px; min-width: 240px; box-shadow: 0 20px 50px rgba(0,0,0,.5); display: flex; flex-direction: column; }
.tm-menu button { display: flex; justify-content: space-between; align-items: center; gap: 12px; border: 0; background: none; color: var(--cream); padding: 10px 14px; border-radius: 10px; cursor: pointer; font-weight: 600; text-align: left; }
.tm-menu button:hover { background: rgba(217,177,102,.14); color: var(--gold-2); }
.tm-menu hr { border: 0; border-top: 1px solid var(--line-2); margin: 4px 6px; width: auto; }
.tm-menu kbd { font-family: inherit; font-size: .75rem; border: 1px solid var(--line); border-radius: 6px; padding: 1px 7px; color: var(--muted); }
.tl-modal { position: fixed; inset: 0; z-index: 70; background: rgba(8,5,3,.66); display: flex; align-items: flex-start; justify-content: center; padding: 6vh 16px; overflow: auto; backdrop-filter: blur(3px); }
.tl-box { background: #fbf6ec; color: #2a1d14; border-radius: 22px; width: min(560px, 100%); padding: 20px 24px 24px; box-shadow: 0 30px 80px rgba(0,0,0,.5); }
.tl-box.wide { width: min(980px, 100%); }
.tl-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.tl-head h3 { margin: 0; font-family: var(--title); font-weight: 400; font-size: 1.6rem; }
.tl-x { border: 0; background: #efe3cc; width: 38px; height: 38px; border-radius: 50%; cursor: pointer; font-size: 1.1rem; color: #2a1d14; }
.tl-box .btn { background: #fff; color: #2a1d14; border-color: #dcc9a6; box-shadow: 0 3px 0 #d9c49c; }
.tl-box .btn.primary { background: linear-gradient(135deg, #f3d592, #c97f3d); color: #1a1009; border-color: transparent; box-shadow: 0 4px 0 #9a5f28; }
.tl-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 10px 0; }
.tl-row.center { justify-content: center; }
.tl-sel, .tl-in, .tl-num, .tl-ta { font: inherit; padding: 8px 12px; border-radius: 12px; border: 1px solid #dcc9a6; background: #fff; color: #2a1d14; }
.tl-num { width: 80px; } .tl-in { flex: 1; min-width: 200px; } .tl-ta { width: 100%; box-sizing: border-box; }
.tl-inl { display: inline-flex; gap: 6px; align-items: center; font-weight: 700; }
.tl-p { color: #7d6a52; margin: 4px 0; }
.tl-tabs { display: flex; gap: 6px; margin: 6px 0 10px; }
.tl-tabs button { font: inherit; border: 1px solid #dcc9a6; background: #fff; border-radius: 999px; padding: 6px 16px; cursor: pointer; font-weight: 700; color: #7d6a52; }
.tl-tabs button.on { background: #2a1d14; color: #f3d592; border-color: #2a1d14; }
.tl-big { font-family: var(--title); font-size: clamp(3rem, 11vw, 7rem); text-align: center; padding: 20px 0; color: #2a1d14; min-height: 1.4em; }
.tl-big.spin { color: #b7791f; }
.tl-hist { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.tl-hist small { width: 100%; color: #7d6a52; font-weight: 700; }
.tl-hist span { background: #efe3cc; border-radius: 999px; padding: 2px 10px; font-weight: 700; }
.tl-groups { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; }
.tl-g { background: #fff; border: 1px solid #e2d1b1; border-radius: 16px; padding: 12px 14px; }
.tl-g b { font-size: 1.3rem; color: #a8742c; display: block; margin-bottom: 6px; }
.tl-g div { display: flex; flex-wrap: wrap; gap: 6px; font-size: 1.15rem; font-weight: 700; }
.tl-g span { background: #f6eedd; border-radius: 8px; padding: 2px 8px; }
.tl-tbl { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; font-size: .95rem; }
.tl-tbl th, .tl-tbl td { text-align: left; padding: 7px 10px; border-bottom: 1px solid #efe3cc; }
.tl-tbl th { background: #f6eedd; }
.scoreboard { position: fixed; right: 18px; bottom: 18px; z-index: 55; background: rgba(28,19,12,.95); border: 1px solid var(--gold); border-radius: 18px; box-shadow: 0 20px 50px rgba(0,0,0,.5); min-width: 260px; color: var(--cream); }
.sc-head { display: flex; align-items: center; gap: 6px; padding: 8px 10px; border-bottom: 1px solid var(--line-2); cursor: move; user-select: none; }
.sc-head span { font-family: var(--title); color: var(--gold-2); flex: 1; font-size: 1.1rem; }
.sc-head button, .sc-k { border: 1px solid var(--line); background: rgba(217,177,102,.08); color: var(--gold-2); border-radius: 8px; padding: 2px 8px; cursor: pointer; font: inherit; font-size: .85rem; }
.sc-k option { color: #2a1d14; }
.sc-body { padding: 8px 10px 10px; display: flex; flex-direction: column; gap: 6px; }
.scoreboard.mini .sc-body { display: none; }
.sc-t { display: grid; grid-template-columns: 1fr 40px 64px 40px; gap: 6px; align-items: center; }
.sc-n { font: inherit; background: transparent; border: 0; color: var(--cream); font-weight: 700; width: 100%; min-width: 0; }
.sc-s { text-align: center; font-size: 1.8rem; font-family: var(--title); color: var(--gold-2); font-variant-numeric: tabular-nums; }
.sc-t.top .sc-s { color: #ffd34d; text-shadow: 0 0 14px rgba(255,211,77,.6); }
.sc-b { height: 40px; border-radius: 12px; border: 1px solid var(--line); background: rgba(217,177,102,.1); color: var(--gold-2); font-size: 1.4rem; font-weight: 900; cursor: pointer; }
.sc-b.plus { background: linear-gradient(135deg, var(--gold-2), var(--amber)); color: #1a1009; border: 0; }
.pen-cv { position: absolute; left: 0; top: 0; z-index: 58; touch-action: none; cursor: crosshair; }
.pen-cv.pass { pointer-events: none; }
.pen-cv[hidden], .pen-bar[hidden] { display: none; }
.pen-bar { position: fixed; top: 64px; left: 50%; transform: translateX(-50%); z-index: 59; display: flex; gap: 6px; align-items: center; background: rgba(28,19,12,.95); border: 1px solid var(--gold); border-radius: 999px; padding: 6px 12px; box-shadow: 0 14px 40px rgba(0,0,0,.45); color: var(--gold-2); flex-wrap: wrap; justify-content: center; max-width: 96vw; }
.pn-c { width: 30px; height: 30px; border-radius: 50%; border: 3px solid transparent; cursor: pointer; }
.pn-c.on { border-color: #fff; box-shadow: 0 0 0 2px var(--gold); }
.pn-w { width: 34px; height: 30px; border-radius: 8px; border: 1px solid var(--line); background: transparent; cursor: pointer; display: grid; place-items: center; }
.pn-w i { display: block; width: 20px; background: var(--cream); border-radius: 9px; }
.pn-w.on { background: rgba(217,177,102,.25); }
.pn-t { border: 1px solid var(--line); background: rgba(217,177,102,.08); color: var(--gold-2); border-radius: 999px; padding: 5px 12px; cursor: pointer; font: inherit; font-size: .88rem; font-weight: 700; }
.pn-t.on { background: var(--gold-2); color: #1a1009; }
.sr-in { font: inherit; font-size: 1.15rem; width: 100%; box-sizing: border-box; padding: 12px 16px; border-radius: 14px; border: 1px solid #dcc9a6; background: #fff; color: #2a1d14; }
.sr-kinds { display: flex; gap: 6px; flex-wrap: wrap; margin: 10px 0; }
.sr-k { font: inherit; border: 1px solid #dcc9a6; background: #fff; border-radius: 999px; padding: 4px 12px; cursor: pointer; font-weight: 700; color: #7d6a52; }
.sr-k.on { background: var(--kc, #2a1d14); color: #1a1009; border-color: transparent; }
.sr-k.on:not([style]) { color: #f3d592; }
.sr-out { display: flex; flex-direction: column; gap: 6px; max-height: 60vh; overflow: auto; }
.sr-r { display: grid; grid-template-columns: 12px 1fr auto 40px; gap: 10px; align-items: center; background: #fff; border: 1px solid #efe3cc; border-radius: 12px; padding: 8px 12px; color: #2a1d14; }
.sr-r a { font-weight: 700; color: #2a1d14; }
.sr-r a:hover { color: #a8742c; }
.sr-r small { color: #7d6a52; }
.sr-r .plus { width: 34px; height: 34px; border-radius: 50%; border: 1px solid #dcc9a6; background: #fff; cursor: pointer; color: #a8742c; font-weight: 800; }
.sr-r .plus.on { background: linear-gradient(135deg, #f3d592, #c97f3d); color: #1a1009; border: 0; }
.sr-hint { color: #7d6a52; margin: 4px 0; }
.home-search { max-width: 1180px; margin: 0 auto; padding: 10px 28px; position: relative; z-index: 1; }
.home-search .sr { background: var(--card); border: 1px solid var(--line); border-radius: var(--r); padding: 18px 22px; box-shadow: var(--sh); }
.home-search .sr-r { background: rgba(0,0,0,.2); border-color: var(--line-2); color: var(--cream); }
.home-search .sr-r a { color: var(--cream); } .home-search .sr-r small, .home-search .sr-hint { color: var(--muted); }
.home-search .sr-in { background: rgba(0,0,0,.25); color: var(--cream); border-color: var(--line); }
.home-search .sr-k { background: transparent; color: var(--cream-2); border-color: var(--line); }
.home-search .sr-r .plus { background: transparent; color: var(--gold-2); border-color: var(--line); }
.home-tools { max-width: 1180px; margin: 0 auto; padding: 10px 28px 20px; position: relative; z-index: 1; display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 14px; }
.ht-card { display: flex; flex-direction: column; gap: 6px; background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 16px 18px; box-shadow: var(--sh); color: var(--cream); cursor: pointer; text-align: left; font: inherit; }
.ht-card:hover { border-color: var(--gold); }
.ht-card b { font-family: var(--title); font-weight: 400; color: var(--gold-2); font-size: 1.2rem; }
.ht-card small { color: var(--cream-2); line-height: 1.5; }
.nt { background: rgba(243,213,146,.08); border: 1px solid var(--line); border-radius: 16px; padding: 14px 18px; margin: 0 0 14px; color: var(--cream); }
.nt-g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.nt b { color: var(--gold-2); }
.nt ul { margin: 4px 0 0; padding-left: 18px; }
.nt p { margin: 4px 0 8px; }
.nt-dim { color: var(--muted); }
.nt-ta { font: inherit; width: 100%; box-sizing: border-box; margin-top: 10px; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--line); background: rgba(0,0,0,.25); color: var(--cream); }
.btn.on { background: rgba(124,200,178,.16); border-color: #7cc8b2; color: #bfeadd; }
.qr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; margin-top: 14px; }
.qr-card { background: #fff; border: 1px solid #e2d1b1; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; color: #2a1d14; break-inside: avoid; }
.qr-img { width: 160px; height: 160px; } .qr-img svg { width: 100%; height: 100%; }
.qr-card small { color: #7d6a52; } .qr-card a { color: #a8742c; font-weight: 700; font-size: .9rem; }
.solo-bar { position: relative; z-index: 2; background: #2a1d14; color: var(--gold-2); text-align: center; padding: 6px 12px; font-weight: 700; font-size: .95rem; }
.solo-bar a { text-decoration: underline; margin-left: 10px; color: var(--cream-2); }
body.solo #toolBtn, body.solo #plbar, body.solo .pl-add, body.solo .plbox, body.solo .today, body.solo .home-tools, body.solo .ulist .plus { display: none !important; }
.qcnt { margin-left: auto; font-style: normal; font-size: 1rem; color: #7d6a52; }
.qtools { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.qlive:empty { display: none; }
#printSheet { display: none; }
@media print {
  body > *:not(#printSheet) { display: none !important; }
  body { background: #fff !important; color: #000; }
  #printSheet { display: block; color: #000; font-family: var(--sans); font-size: 11pt; line-height: 1.5; }
  #printSheet .ps-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 10px; border-bottom: 2px solid #000; padding-bottom: 6px; }
  #printSheet .ps-head small { color: #555; }
  #printSheet .ps-unit { font-weight: 700; }
  #printSheet .ps-id { border-collapse: collapse; font-size: 9.5pt; }
  #printSheet .ps-id td { border: 1px solid #000; padding: 3px 6px; min-width: 34px; height: 22px; }
  #printSheet .ps-id td.w { min-width: 90px; }
  #printSheet h1 { font-size: 17pt; margin: 12px 0 8px; }
  #printSheet .ps-scene { border: 1px solid #999; border-radius: 8px; padding: 8px 12px; }
  #printSheet .ps-scene p { margin: 4px 0; }
  #printSheet .ps-scene .q { font-weight: 700; }
  #printSheet .ps-fig { margin: 10px auto; text-align: center; }
  #printSheet .ps-fig svg { max-width: 100%; max-height: 9cm; width: auto; height: auto; }
  #printSheet .ps-line { border-bottom: 1px solid #aaa; height: 26px; }
  #printSheet .ps-q { margin-top: 12px; }
  #printSheet .ps-quiz li { margin: 0 0 10px; break-inside: avoid; }
  #printSheet .ps-ch { display: flex; flex-wrap: wrap; gap: 4px 22px; margin-top: 3px; }
  #printSheet .ps-ch .ans { font-weight: 800; text-decoration: underline; }
  #printSheet .ps-ex { color: #333; font-size: 9.5pt; }
  #printSheet .ps-concept { margin-top: 14px; border-top: 1px dashed #999; padding-top: 8px; }
  body.print-qr > *:not(#app) { display: none !important; }
  body.print-qr > #app { display: block !important; }
  body.print-qr .side, body.print-qr .lh-row, body.print-qr .scene, body.print-qr .tp-head { display: none !important; }
  body.print-qr .qr-grid { grid-template-columns: repeat(3, 1fr); }
  body.print-qr .stage { box-shadow: none !important; background: #fff !important; }
}
`);
})();
