/* 수업 도구: 활동 찾기, 교사 메모, 활동지 인쇄, 색약 배려, 혼자 복습 모드 */
(function () {
  const { h } = M;
  const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const plain = (x) => String(x || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  M.isSolo = () => { try { return sessionStorage.getItem('jm-solo') === '1'; } catch (e) { return false; } };

  /* ---------- 모달 ---------- */
  function modal(title, body, o = {}) {
    const close = () => { wrap.remove(); removeEventListener('keydown', esc); o.onClose && o.onClose(); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    const wrap = h('div', { class: 'tl-modal', 'data-nk': '1', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onclick: (e) => { if (e.target === wrap) close(); } },
      h('div', { class: 'tl-box' + (o.wide ? ' wide' : '') }, h('div', { class: 'tl-head' }, h('h3', null, title), h('button', { class: 'tl-x', onclick: close, 'aria-label': '닫기' }, '✕')), body));
    document.body.append(wrap); addEventListener('keydown', esc);
    return { close, wrap };
  }

  /* ================= 21. 활동 찾기 ================= */
  function searchBox(o = {}) {
    const inp = h('input', { class: 'sr-in', type: 'search', placeholder: M.grade === 1 ? '찾을 낱말: 예) 소인수분해, 좌표, 작도, 히스토그램' : M.grade === 2 ? '찾을 낱말: 예) 순환소수, 기울기, 외심, 확률' : '찾을 낱말: 예) 포물선, 상자그림, 유리화, 접선', 'aria-label': '활동 찾기' });
    let kind = '', allG = false;
    const chips = h('div', { class: 'sr-kinds' });
    const out = h('div', { class: 'sr-out' });
    const idx = Object.values(M.acts).map((a) => { const u = M.units.find((x) => x.id === a.unit); return { a, u, text: (plain(a.title) + ' ' + u.title + ' ' + u.secs[a.sec] + ' ' + plain(a.scene && a.scene.html) + ' ' + plain(a.scene && a.scene.q) + ' ' + plain(a.scene && a.scene.tag) + ' ' + plain(a.concept) + ' ' + M.kinds[a.kind].label).toLowerCase() }; });
    const drawChips = () => { M.clear(chips); chips.append(h('button', { class: 'sr-k sr-g' + (allG ? '' : ' on'), title: '찾을 학년 바꾸기', onclick: () => { allG = !allG; drawChips(); run(); } }, allG ? '모든 학년' : M.gradeInfo().short + '만')); [['', '전체'], ['real', '실생활']].concat(Object.entries(M.kinds).map(([k, v]) => [k, v.label])).forEach(([k, t]) => chips.append(h('button', { class: 'sr-k' + (kind === k ? ' on' : ''), style: k ? { '--kc': k === 'real' ? '#ffd34d' : M.kinds[k].color } : null, onclick: () => { kind = k; drawChips(); run(); } }, t))); };
    function run() {
      const toks = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      M.clear(out);
      if (!toks.length && !kind) { if (o.hint !== false) out.append(h('p', { class: 'sr-hint' }, '낱말을 넣거나 활동 종류를 눌러 보세요. 활동 ' + idx.filter((x) => allG || x.u.grade === M.grade).length + '개에서 찾아요.')); return; }
      const res = idx.filter((x) => (allG || x.u.grade === M.grade) && (!kind || (kind === 'real' ? x.a.real : x.a.kind === kind)) && toks.every((t) => x.text.includes(t))).sort((p, q) => M.units.indexOf(p.u) - M.units.indexOf(q.u) || p.a.sec - q.a.sec);
      if (!res.length) { out.append(h('p', { class: 'sr-hint' }, '찾는 활동이 없어요. 다른 낱말로 찾아보세요.')); return; }
      out.append(h('p', { class: 'sr-hint' }, res.length + '개 찾았어요'));
      res.forEach(({ a, u }) => {
        const href = '#/' + a.unit + '/' + a.id;
        const inPl = M.pl && M.pl.has(a.id);
        out.append(h('div', { class: 'sr-r' },
          h('span', { class: 'kdot', style: { background: M.kinds[a.kind].color } }),
          h('a', { href, onclick: () => o.onGo && o.onGo(), html: a.title }),
          h('small', null, (allG ? M.gradeInfo(u.grade).short + ' ' : '') + u.no + '. ' + u.title + ' · ' + u.secs[a.sec]),
          M.pl ? h('button', { class: 'plus t-only' + (inPl ? ' on' : ''), title: '오늘 수업에 담기/빼기', 'aria-label': '오늘 수업에 담기/빼기', onclick: (e) => { M.pl.toggle(a.id); e.currentTarget.classList.toggle('on', M.pl.has(a.id)); e.currentTarget.textContent = M.pl.has(a.id) ? '✓' : '＋'; o.onPl && o.onPl(); } }, inPl ? '✓' : '＋') : null));
      });
    }
    inp.addEventListener('input', run);
    drawChips(); run();
    return { el: h('div', { class: 'sr' }, inp, chips, out), inp };
  }
  M.searchBox = searchBox;
  function openSearch() { const sb = searchBox({ onGo: () => m.close() }); const m = modal('활동 찾기', sb.el, { wide: true }); setTimeout(() => sb.inp.focus(), 30); }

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
    return h('div', { class: 'nt t-only' },
      h('div', { class: 'nt-g' },
        h('div', null, h('b', null, '핵심 발문'), h('ul', null, ask.map((q) => h('li', { html: q })))),
        h('div', null, h('b', null, '예상 오답'), n.err ? h('ul', null, n.err.map((q) => h('li', { html: q }))) : h('p', { class: 'nt-dim' }, '아래 내 메모에 수업하며 본 오답을 적어 두세요.')),
        h('div', null, h('b', null, '예상 시간'), h('p', null, '약 ' + (n.min || KMIN[act.kind] || 10) + '분'), firstLi ? h('b', null, '정리 포인트') : null, firstLi ? h('p', { html: firstLi }) : null)),
      ta);
  }
  /* 단원 활동지는 sheet.js. 여기는 보스 퀴즈 문제지만 */
  function openPrint(act) {
    if (!M.isTeacher()) return printQuiz(act, false);
    const opt = { ans: false }, m = modal('퀴즈 문제지 인쇄', h('div', { class: 'tl-print' },
      h('label', { class: 'tl-inl' }, h('input', { type: 'checkbox', onchange: (e) => (opt.ans = e.target.checked) }), '정답과 풀이 넣기 (교사용)'),
      h('div', { class: 'tl-row' }, h('button', { class: 'btn primary', onclick: () => { m.close(); printQuiz(act, opt.ans); } }, '인쇄하기'))));
  }
  function printQuiz(act, ans) {
    const u = M.units.find((x) => x.id === act.unit), old = document.getElementById('printSheet'); if (old) old.remove();
    const sh = h('div', { id: 'printSheet' });
    sh.append(h('div', { class: 'ps-head' }, h('div', null, h('small', null, '주영쌤, 매쓰 주세요 · ' + M.gradeInfo(u.grade).book), h('div', { class: 'ps-unit' }, u.no + '. ' + u.title)),
      h('div', { class: 'ps-id' }, ['반', '번호', '이름'].map((t) => h('b', null, t)))), h('h1', { html: act.title }));
    sh.append(h('ol', { class: 'ps-quiz' }, M._lastQuiz().qs.map((q) => h('li', null, h('div', { class: 'ps-qq', html: q.q }), q.fig ? h('div', { class: 'ps-fig', html: q.fig }) : null, h('div', { class: 'ps-ch' }, q.choices.map((c, k) => h('span', { class: ans && k === q.a ? 'ans' : '' }, '①②③④⑤⑥'[k] + ' ', h('span', { html: c })))), ans && q.ex ? h('div', { class: 'ps-ex', html: '풀이: ' + q.ex }) : null))));
    document.body.append(sh);
    M.unifySup(sh);
    setTimeout(() => { window.print(); }, 120);
    addEventListener('afterprint', () => sh.remove(), { once: true });
  }

  /* 활동 화면에 버튼 달기 (app.js가 활동을 띄울 때 부름) */
  M.onAct = (act, main) => {
    if (M.isSolo()) return;
    const meta = main.querySelector('.ameta'); if (!meta) return;
    let pane = null;
    const nb = h('button', { class: 'btn sm t-only', onclick: () => { if (pane) { pane.remove(); pane = null; nb.classList.remove('on'); LS.set('jm-notes-open', false); return; } pane = notesPanel(act); main.querySelector('.atitle').after(pane); nb.classList.add('on'); LS.set('jm-notes-open', true); } }, M.icon('note'), '교사 메모');
    const pb = h('button', { class: 'btn sm', onclick: () => M.unitSheet(act.unit) }, M.icon('print'), '단원 활동지');
    const qb = act.kind === 'quiz' && M._lastQuiz ? h('button', { class: 'btn sm', onclick: () => openPrint(act) }, M.icon('print'), '퀴즈 문제지') : '';
    meta.append(nb, qb, pb);
    if (LS.get('jm-notes-open', false)) nb.click();
  };

  /* ================= 상단 도구 메뉴 ================= */
  function menu() {
    const items = [
      ['판서 펜', () => M.pen.toggle(), 'P'],
      ['빈 칠판', () => { location.hash = '#/board'; }, ''],
      document.body.classList.contains('in-unit') ? ['집중 화면', () => M.focusMode && M.focusMode(true), 'Z'] : null,
      ['활동 찾기', openSearch, '/'],
      ['단원 활동지 인쇄', () => M.unitSheet((/^#\/(\w+)/.exec(location.hash) || [])[1]), ''],
      ['-'],
      M.pages.lab && (M.labs || []).length ? ['수학 실험실', () => { location.hash = '#/lab'; }, ''] : null,
      M.pages.concept ? ['움직이는 개념 정리', () => { location.hash = '#/concept'; }, ''] : null,
      M.pages.words ? ['수학 용어 사전', () => { location.hash = '#/words'; }, ''] : null,
      M.pages.map ? ['학년 연결 지도', () => { location.hash = '#/map'; }, ''] : null,
      M.pages.story ? ['수학 이야기와 진로', () => { location.hash = '#/story'; }, ''] : null,
      ['-'],
      [M.cvd() ? '색약 배려 무늬 끄기' : '색약 배려 무늬 켜기', () => { LS.set('jm-cvd', !M.cvd()); applyCvd(); M.cheer(M.cvd() ? '눈덩이·막대에 무늬를 넣어요' : '무늬를 껐어요', 'info'); }, ''],
    ].filter(Boolean);
    const box = h('div', { class: 'tm-menu', role: 'group', 'aria-label': '수업 도구' }, items.map(([t, f, k]) => (t === '-' ? h('hr') : h('button', { onclick: () => { close(); f(); } }, h('span', null, t), k ? h('kbd', null, k) : null))));
    const close = () => { box.remove(); removeEventListener('pointerdown', out, true); };
    const out = (e) => { if (!box.contains(e.target) && e.target !== btn) close(); };
    document.body.append(box);
    const r = btn.getBoundingClientRect(); box.style.top = (r.bottom + 6) + 'px'; box.style.right = Math.max(8, innerWidth - r.right) + 'px';
    setTimeout(() => addEventListener('pointerdown', out, true), 0);
  }
  const btn = h('button', { class: 'tool', id: 'toolBtn', title: '수업 도구', onclick: (e) => { if (document.querySelector('.tm-menu')) { document.querySelector('.tm-menu').remove(); return; } menu(e); } }, M.icon('tool'), '수업 도구');
  const toolsEl = document.querySelector('.topbar .tools');
  if (toolsEl) toolsEl.prepend(btn);

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input,select,textarea,[contenteditable]')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.body.classList.contains('play-mode')) return;
    if (e.key === 'p' || e.key === 'P') { if (!M.isSolo() && !M.pen.board) M.pen.toggle(); }
    else if (e.key === '/') { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape' && M.pen.on && !M.pen.board) M.pen.toggle(false);
  });

  M.tools = { search: openSearch };
  applyCvd();

  M.addCss('tools', `
.tm-menu { position: fixed; z-index: 60; background: #071529; border: 1px solid var(--line); border-radius: 16px; padding: 8px; min-width: 240px; box-shadow: 0 20px 50px rgba(0,0,0,.5); display: flex; flex-direction: column; }
.tm-menu button { display: flex; justify-content: space-between; align-items: center; gap: 12px; border: 0; background: none; color: var(--cream); padding: 10px 14px; border-radius: 10px; cursor: pointer; font-weight: 600; text-align: left; }
.tm-menu button:hover { background: rgba(120,190,254,.14); color: var(--gold-2); }
.tm-menu hr { border: 0; border-top: 1px solid var(--line-2); margin: 4px 6px; width: auto; }
.tm-menu kbd { font-family: inherit; font-size: .75rem; border: 1px solid var(--line); border-radius: 6px; padding: 1px 7px; color: var(--muted); }
.tl-modal { position: fixed; inset: 0; z-index: 70; background: rgba(0,5,22,.66); display: flex; align-items: flex-start; justify-content: center; padding: 6vh 16px; overflow: auto; backdrop-filter: blur(3px); }
.tl-box { background: #eff8ff; color: #112135; border-radius: 22px; width: min(560px, 100%); padding: 20px 24px 24px; box-shadow: 0 30px 80px rgba(0,0,0,.5); }
.tl-box.wide { width: min(980px, 100%); }
.tl-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.tl-head h3 { margin: 0; font-family: var(--title); font-weight: 400; font-size: 1.6rem; }
.tl-x { border: 0; background: #d2e8f7; width: 38px; height: 38px; border-radius: 50%; cursor: pointer; font-size: 1.1rem; color: #112135; }
.tl-box .btn { background: #fff; color: #112135; border-color: #afd1e8; box-shadow: 0 3px 0 #a6cde7; }
.tl-box .btn.primary { background: linear-gradient(135deg, #b2dffe, #3e99e3); color: #051326; border-color: transparent; box-shadow: 0 4px 0 #1d73b5; }
.tl-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 10px 0; }
.tl-row.center { justify-content: center; }
.tl-sel, .tl-in, .tl-num, .tl-ta { font: inherit; padding: 8px 12px; border-radius: 12px; border: 1px solid #afd1e8; background: #fff; color: #112135; }
.tl-num { width: 80px; } .tl-in { flex: 1; min-width: 200px; } .tl-ta { width: 100%; box-sizing: border-box; }
.tl-inl { display: inline-flex; gap: 6px; align-items: center; font-weight: 700; }
.tl-p { color: #587186; margin: 4px 0; }
.sr-in { font: inherit; font-size: 1.15rem; width: 100%; box-sizing: border-box; padding: 12px 16px; border-radius: 14px; border: 1px solid #afd1e8; background: #fff; color: #112135; }
.sr-kinds { display: flex; gap: 6px; flex-wrap: wrap; margin: 10px 0; }
.sr-k { font: inherit; border: 1px solid #afd1e8; background: #fff; border-radius: 999px; padding: 4px 12px; cursor: pointer; font-weight: 700; color: #587186; }
.sr-k.on { background: var(--kc, #112135); color: #051326; border-color: transparent; }
.sr-k.on:not([style]) { color: #b2dffe; }
.sr-out { display: flex; flex-direction: column; gap: 6px; max-height: 60vh; overflow: auto; }
.sr-r { display: grid; grid-template-columns: 12px 1fr auto 40px; gap: 10px; align-items: center; background: #fff; border: 1px solid #d2e8f7; border-radius: 12px; padding: 8px 12px; color: #112135; }
.sr-r a { font-weight: 700; color: #112135; }
.sr-r a:hover { color: #2c85cc; }
.sr-r small { color: #587186; }
.sr-r .plus { width: 34px; height: 34px; border-radius: 50%; border: 1px solid #afd1e8; background: #fff; cursor: pointer; color: #2c85cc; font-weight: 800; }
.sr-r .plus.on { background: linear-gradient(135deg, #b2dffe, #3e99e3); color: #051326; border: 0; }
.sr-hint { color: #587186; margin: 4px 0; }
.home-search { max-width: 1180px; margin: 0 auto; padding: 10px 28px; position: relative; z-index: 1; }
.home-search .sr { background: var(--card); border: 1px solid var(--line); border-radius: var(--r); padding: 18px 22px; box-shadow: var(--sh); }
.home-search .sr-r { background: rgba(0,0,0,.2); border-color: var(--line-2); color: var(--cream); }
.home-search .sr-r a { color: var(--cream); } .home-search .sr-r small, .home-search .sr-hint { color: var(--muted); }
.home-search .sr-in { background: rgba(0,0,0,.25); color: var(--cream); border-color: var(--line); }
.home-search .sr-k { background: transparent; color: var(--cream-2); border-color: var(--line); }
.home-search .sr-r .plus { background: transparent; color: var(--gold-2); border-color: var(--line); }
.home-tools { max-width: 1180px; margin: 0 auto; padding: 10px 28px 20px; position: relative; z-index: 1; display: grid; gap: 14px; }
.ht-card { display: flex; flex-direction: column; gap: 6px; background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 16px 18px; box-shadow: var(--sh); color: var(--cream); cursor: pointer; text-align: left; font: inherit; }
.ht-card:hover { border-color: var(--gold); }
.ht-card b { font-family: var(--title); font-weight: 400; color: var(--gold-2); font-size: 1.2rem; }
.ht-card small { color: var(--cream-2); line-height: 1.5; }
.nt { background: rgba(178,223,254,.08); border: 1px solid var(--line); border-radius: 16px; padding: 14px 18px; margin: 0 0 14px; color: var(--cream); }
.nt-g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.nt b { color: var(--gold-2); }
.nt ul { margin: 4px 0 0; padding-left: 18px; }
.nt p { margin: 4px 0 8px; }
.nt-dim { color: var(--muted); }
.nt-ta { font: inherit; width: 100%; box-sizing: border-box; margin-top: 10px; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--line); background: rgba(0,0,0,.25); color: var(--cream); }
.btn.on { background: rgba(124,200,178,.16); border-color: #7cc8b2; color: #bfeadd; }
.solo-bar { position: relative; z-index: 2; background: #112135; color: var(--gold-2); text-align: center; padding: 6px 12px; font-weight: 700; font-size: .95rem; }
.solo-bar a { text-decoration: underline; margin-left: 10px; color: var(--cream-2); }
body.solo #toolBtn, body.solo #plbar, body.solo .pl-add, body.solo .plbox, body.solo .today, body.solo .home-tools, body.solo .ulist .plus { display: none !important; }
.qcnt { margin-left: auto; font-style: normal; font-size: 1rem; color: #587186; }
.qtools { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.qlive:empty { display: none; }
#printSheet { display: none; }
@media print {
  body:not(.sht-on) > *:not(#printSheet) { display: none !important; }
  body { background: #fff !important; color: #000; }
  body:not(.sht-on) > #jm-defs:not(#printSheet) { display: block !important; position: absolute; width: 0; height: 0; }
  #printSheet { display: block; color: #14202c; font-family: var(--sans); font-size: 10.6pt; line-height: 1.55; word-break: keep-all; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  #printSheet .ps-head { display: flex; justify-content: space-between; align-items: center; gap: 6mm; border: .5mm solid #7dbdec; background: #e4f3ff; border-radius: 4mm; padding: 3mm 4.5mm; }
  #printSheet .ps-head small { color: #0a5aa6; font-weight: 700; font-size: 9pt; }
  #printSheet .ps-unit { font-weight: 800; font-size: 12pt; color: #0c2f52; }
  #printSheet .ps-id { display: flex; gap: 1.6mm; }
  #printSheet .ps-id b { width: 18mm; height: 10mm; background: #fff; border: .3mm solid #7dbdec; border-radius: 2mm; padding: 1mm 1.8mm; font-size: 8pt; line-height: 1.2; color: #0a5aa6; }
  #printSheet .ps-id b:last-child { width: 34mm; }
  #printSheet h1 { font-family: var(--title); font-weight: 400; font-size: 17pt; line-height: 1.3; margin: 5mm 0 4mm; color: #0c2f52; text-shadow: none; -webkit-text-stroke: 0; }
  #printSheet .ps-quiz { columns: 2; column-gap: 7mm; margin: 0; padding: 0; list-style: none; counter-reset: q; }
  #printSheet .ps-quiz li { counter-increment: q; position: relative; margin: 0 0 4mm; padding: 2.8mm 3.4mm 3mm 11mm; break-inside: avoid; border: .35mm solid #b5d7ef; border-radius: 3mm; }
  #printSheet .ps-quiz li::before { content: counter(q); position: absolute; left: 2.8mm; top: 2.8mm; width: 6mm; height: 6mm; line-height: 6mm; border-radius: 50%; background: #0b5cab; color: #fff; font-weight: 800; font-size: 9.5pt; text-align: center; }
  #printSheet .ps-qq { font-weight: 700; }
  #printSheet .ps-fig { margin: 1.6mm 0; text-align: center; }
  #printSheet .ps-fig svg { display: block; margin: 0 auto; width: 100%; max-width: 68mm; max-height: 44mm; height: auto; }
  #printSheet .ps-ch { display: flex; flex-wrap: wrap; gap: 1mm 5mm; margin-top: 1.4mm; }
  #printSheet .ps-ch .ans { font-weight: 800; color: #0b5cab; text-decoration: underline; }
  #printSheet .ps-ex { color: #35506a; font-size: 9.4pt; margin-top: 1.4mm; }
}
`);
})();
