/* 화면 구성과 이동 */
(function () {
  const { h } = M;
  const app = document.getElementById('app');
  const crumbs = document.getElementById('crumbs');
  let cleanup = null;
  const actsOf = (uid) => Object.values(M.acts).filter((a) => a.unit === uid && !(M.isSolo && M.isSolo() && (a.kind === 'team' || a.kind === 'live'))).sort((a, b) => a.sec - b.sec || (a.order || 0) - (b.order || 0) || (a.page || 0) - (b.page || 0));
  const area = (k) => M.areas.find((a) => a.key === k);
  const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const plain = (s) => String(s).replace(/<[^>]+>/g, '');

  /* ---------- 글자 크기 & 전체 화면 ---------- */
  let zoom = +(localStorage.getItem('jm-zoom') || 100);
  const applyZoom = () => { document.documentElement.style.fontSize = zoom + '%'; localStorage.setItem('jm-zoom', zoom); };
  applyZoom();
  document.getElementById('zoomIn').onclick = () => { zoom = Math.min(160, zoom + 10); applyZoom(); };
  document.getElementById('zoomOut').onclick = () => { zoom = Math.max(70, zoom - 10); applyZoom(); };
  const toggleFull = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
  document.getElementById('fullBtn').onclick = toggleFull;

  /* ---------- 오늘 수업 (플레이리스트) ---------- */
  let pl = LS.get('jm-playlist', []).filter((id) => M.acts[id]);
  const savePl = () => { LS.set('jm-playlist', pl); renderPlBar(); };
  const inPl = (id) => pl.includes(id);
  const togglePl = (id) => { pl = inPl(id) ? pl.filter((x) => x !== id) : pl.concat(id); savePl(); };
  const hrefOf = (id) => '#/' + M.acts[id].unit + '/' + id;
  M.pl = { has: (id) => inPl(id), toggle: (id) => togglePl(id) };
  let curAct = null;
  const plBar = document.getElementById('plbar');
  function renderPlBar() {
    M.clear(plBar);
    const i = curAct ? pl.indexOf(curAct.id) : -1;
    plBar.hidden = !(pl.length && i >= 0);
    if (plBar.hidden) return;
    plBar.append(
      h('span', { class: 'pl-t' }, '오늘 수업'),
      h('div', { class: 'pl-steps' }, pl.map((id, k) => h('a', { class: 'pl-dot' + (k === i ? ' on' : '') + (k < i ? ' done' : ''), href: hrefOf(id), title: plain(M.acts[id].title) }, String(k + 1)))),
      h('span', { class: 'pl-now' }, (i + 1) + ' / ' + pl.length),
      h('a', { class: 'btn sm', href: i > 0 ? hrefOf(pl[i - 1]) : null, 'aria-disabled': i > 0 ? null : 'true' }, '◀ 이전'),
      h('a', { class: 'btn sm primary', href: i < pl.length - 1 ? hrefOf(pl[i + 1]) : null, 'aria-disabled': i < pl.length - 1 ? null : 'true' }, i < pl.length - 1 ? '다음 활동 ▶' : '마지막 활동'),
      h('span', { class: 'pl-key' }, 'PageDown / PageUp'));
  }
  const plGo = (d) => { if (!curAct) { if (pl.length && d > 0) location.hash = hrefOf(pl[0]); return; } const i = pl.indexOf(curAct.id); if (i < 0) return; const j = i + d; if (j >= 0 && j < pl.length) location.hash = hrefOf(pl[j]); };

  /* ---------- 단축키 ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input,select,textarea')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'f' || e.key === 'F') toggleFull();
    else if (e.key === 'c' || e.key === 'C') { const d = document.querySelector('.concept'); if (d) { d.open = !d.open; if (d.open) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }
    else if (e.key === 'PageDown' || e.key === 'n' || e.key === 'N') { if (pl.length) { e.preventDefault(); plGo(1); } }
    else if (e.key === 'PageUp' || e.key === 'b' || e.key === 'B') { if (pl.length) { e.preventDefault(); plGo(-1); } }
    else if (e.key === 'Escape') document.body.classList.remove('nav-open');
  });

  /* ---------- 금빛 반짝이 (끄기/저사양 배려) ---------- */
  const lowSpec = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  let fxOn = LS.get('jm-fx', !lowSpec);
  const fxBtn = document.getElementById('fxBtn');
  const fx = (function () {
    const cv = document.getElementById('fx');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!cv || reduce) return { set() {}, mode() {} };
    const ctx = cv.getContext('2d');
    let W, H, dpr, raf = 0, last = 0, busy = false, count = 42; const ps = [];
    const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
    size(); addEventListener('resize', size);
    for (let i = 0; i < 42; i++) ps.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.6, vy: .00012 + Math.random() * .0003, vx: (Math.random() - .5) * .0001, t: Math.random() * 6.28, sp: .02 + Math.random() * .04 });
    /* 미리 그려 둔 빛 점 하나를 복사해서 쓰면 매 프레임 그라디언트를 만들 필요가 없다 */
    const dot = document.createElement('canvas'); dot.width = dot.height = 32; const dc = dot.getContext('2d'); const g = dc.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(243,213,146,1)'); g.addColorStop(1, 'rgba(243,213,146,0)'); dc.fillStyle = g; dc.fillRect(0, 0, 32, 32);
    function loop(ts) {
      raf = requestAnimationFrame(loop);
      if (busy || ts - last < 33) return; /* 30fps로 충분 */
      last = ts; ctx.clearRect(0, 0, W, H);
      for (let k = 0; k < count; k++) {
        const p = ps[k]; p.y -= p.vy; p.x += p.vx; p.t += p.sp;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        ctx.globalAlpha = .25 + .55 * (0.5 + 0.5 * Math.sin(p.t));
        const s = p.r * dpr * 8; ctx.drawImage(dot, p.x * W - s / 2, p.y * H - s / 2, s, s);
      }
    }
    /* 활동을 조작하는 동안에는 잠깐 멈춤 */
    addEventListener('pointerdown', (e) => { if (e.target.closest('.stage')) { busy = true; } });
    addEventListener('pointerup', () => { busy = false; });
    return {
      set(on) { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); cv.style.display = on ? '' : 'none'; if (on) raf = requestAnimationFrame(loop); },
      mode(m) { count = m === 'home' ? 42 : 16; },
    };
  })();
  const applyFx = () => { document.body.classList.toggle('lite', !fxOn); fx.set(fxOn); fxBtn.classList.toggle('off', !fxOn); fxBtn.title = fxOn ? '반짝이 끄기 (느린 컴퓨터용)' : '반짝이 켜기'; fxBtn.textContent = fxOn ? '✦ 반짝이' : '✧ 반짝이 꺼짐'; };
  fxBtn.onclick = () => { fxOn = !fxOn; LS.set('jm-fx', fxOn); applyFx(); };
  applyFx();

  /* ---------- 마우스를 따라 기울어지는 카드 (입체감) ---------- */
  const TILT = '.ucard, .hero-art .frame, .scene, .plbox';
  let tiltEl = null;
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || document.body.classList.contains('lite')) return;
    const el = e.target.closest(TILT);
    if (tiltEl && tiltEl !== el) { tiltEl.style.transform = ''; tiltEl = null; }
    if (!el) return;
    tiltEl = el;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    const k = el.matches('.hero-art .frame') ? 10 : el.matches('.ucard') ? 7 : 2.5;
    el.style.transform = 'perspective(900px) rotateX(' + (-py * k).toFixed(2) + 'deg) rotateY(' + (px * k).toFixed(2) + 'deg) translateZ(0)' + (el.matches('.ucard') ? ' translateY(-3px)' : '');
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (tiltEl) { tiltEl.style.transform = ''; tiltEl = null; } });

  /* ---------- 모바일 목차 서랍 ---------- */
  document.getElementById('navBtn').onclick = () => document.body.classList.toggle('nav-open');
  document.addEventListener('click', (e) => { if (e.target.classList.contains('nav-dim')) document.body.classList.remove('nav-open'); });

  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    document.body.classList.remove('nav-open');
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    window.scrollTo(0, 0);
    if (parts[0] === 'play' && parts[1] === 'snow' && M.snowClient) {
      curAct = null; renderPlBar(); document.body.classList.remove('in-unit'); document.body.classList.add('play-mode'); crumbs.innerHTML = '';
      cleanup = M.snowClient(app, parts[2] || ''); return;
    }
    if (parts[0] === 'play' && parts[1] === 'live' && M.liveClient) {
      curAct = null; renderPlBar(); document.body.classList.remove('in-unit'); document.body.classList.add('play-mode'); crumbs.innerHTML = '';
      cleanup = M.liveClient(app, parts[2] || ''); return;
    }
    if (parts[0] === 'solo') { try { sessionStorage.setItem('jm-solo', '1'); } catch (e) {} applySolo(); location.replace('#/' + (parts[1] || '')); return; }
    document.body.classList.remove('play-mode');
    applySolo();
    const gm = /^g(\d)$/.exec(parts[0] || '');
    if (gm) { M.setGrade(gm[1]); return home(); }
    if (parts[0] === 'tool' && M.toolPages && M.toolPages[parts[1]]) return toolPage(parts[1]);
    if (parts.length === 1 && M.pages && M.pages[parts[0]]) return toolPage(parts[0], M.pages[parts[0]]);
    if (!parts.length) return home();
    const u = M.units.find((x) => x.id === parts[0]);
    if (!u) return home();
    if (u.grade !== M.grade) M.setGrade(u.grade);
    const list = actsOf(u.id);
    const act = list.find((a) => a.id === parts[1]) || list[0];
    unitPage(u, list, act);
  }

  /* ---------- 혼자 복습 모드 ---------- */
  let soloBar = null;
  function applySolo() {
    const on = M.isSolo && M.isSolo();
    document.body.classList.toggle('solo', !!on);
    if (on && !soloBar) {
      soloBar = h('div', { class: 'solo-bar' }, '혼자 복습 모드: 활동을 천천히 다시 해 보세요', h('a', { href: '#/', onclick: (e) => { e.preventDefault(); try { sessionStorage.removeItem('jm-solo'); } catch (x) {} location.hash = '#/'; location.reload(); } }, '선생님 화면으로'));
      document.querySelector('.topbar').after(soloBar);
    }
  }

  /* ---------- 수업 도구 페이지 ---------- */
  function toolPage(name, page) {
    const tp = page || M.toolPages[name];
    curAct = null; renderPlBar(); fx.mode('unit');
    document.body.classList.remove('in-unit');
    document.title = tp.title + ' | 주영쌤, 매쓰 주세요';
    crumbs.innerHTML = '';
    crumbs.append(h('a', { href: '#/' }, '홈'), h('span', { class: 'sep' }, '›'), page ? null : h('span', null, '수업 도구'), page ? null : h('span', { class: 'sep' }, '›'), h('b', null, tp.title));
    const stage = h('div', { class: 'stage' });
    M.clear(app).append(h('div', { class: 'toolwrap' }, h('section', { class: 'main', style: { '--ac': '#b9a3f5' } },
      h('div', { class: 'ahead tp-head' }, h('div', { class: 'ameta' }, h('span', { class: 'kbadge', style: { '--kc': page ? '#f0c46a' : '#b9a3f5' } }, page ? '학생' : '수업 도구'), tp.byGrade ? M.gradeSeg(() => route()) : null), h('h1', { class: 'atitle' }, tp.title), tp.desc ? h('p', { class: 'tp-desc' }, typeof tp.desc === 'function' ? tp.desc() : tp.desc) : null),
      stage)));
    try { cleanup = tp.mount(stage) || null; } catch (e) { console.error(e); stage.append(h('div', { class: 'infobox' }, '도구를 불러오지 못했어요: ' + e.message)); }
  }

  /* ---------- 홈 ---------- */
  function home() {
    curAct = null; renderPlBar(); fx.mode('home');
    document.body.classList.remove('in-unit');
    crumbs.innerHTML = '';
    const gi = M.gradeInfo(), gus = M.gradeUnits();
    document.title = '주영쌤, 매쓰 주세요 | ' + gi.book + ' 수업 활동';
    const total = M.gradeActs().length;
    const plBox = h('div', { class: 'plbox' });
    const drawPlBox = () => {
      M.clear(plBox);
      plBox.append(h('div', { class: 'plbox-head' },
        h('div', null, h('span', { class: 'eyebrow' }, 'TODAY'), h('h3', { class: 'plbox-t' }, '오늘 수업 순서')),
        pl.length ? h('div', { class: 'plbox-act' },
          h('a', { class: 'btn primary', href: hrefOf(pl[0]) }, '▶ 수업 시작'),
          M.btn('비우기', () => { pl = []; savePl(); drawPlBox(); drawCards(); }, 'sm')) : null));
      const sets = LS.get('jm-plsets', []);
      const setSel = h('select', { class: 'pl-setsel' }, h('option', { value: '' }, sets.length ? '저장한 수업 세트 ' + sets.length + '개' : '저장한 수업 세트 없음'), sets.map((s2, k) => h('option', { value: k }, s2.name + ' (' + s2.ids.length + '개)')));
      plBox.append(h('div', { class: 'pl-sets' },
        setSel,
        M.btn('불러오기', () => { const s2 = sets[+setSel.value]; if (!setSel.value || !s2) return; pl = s2.ids.filter((id) => M.acts[id]); savePl(); drawPlBox(); drawCards(); }, 'sm'),
        pl.length ? M.btn('지금 순서를 세트로 저장', () => { const nm = (prompt('세트 이름 (예: 3반 화요일, Ⅳ단원 2차시)') || '').trim(); if (!nm) return; const a = LS.get('jm-plsets', []).filter((x) => x.name !== nm); a.unshift({ name: nm, ids: pl.slice() }); LS.set('jm-plsets', a.slice(0, 40)); drawPlBox(); }, 'sm') : null,
        sets.length ? M.btn('세트 지우기', () => { if (!setSel.value) return; const a = LS.get('jm-plsets', []); a.splice(+setSel.value, 1); LS.set('jm-plsets', a); drawPlBox(); }, 'sm') : null));
      if (!pl.length) { plBox.append(h('p', { class: 'plbox-empty' }, '아래 단원을 펼쳐 활동 옆의 ＋를 누르면 순서대로 담겨요. 수업 중에는 PageDown(또는 N)으로 다음 활동, PageUp(또는 B)으로 이전 활동으로 넘어가요. 프레젠터 리모컨도 그대로 쓸 수 있어요.')); return; }
      plBox.append(h('ol', { class: 'pl-list' }, pl.map((id, k) => {
        const a = M.acts[id], uu = M.units.find((x) => x.id === a.unit);
        return h('li', null,
          h('span', { class: 'pl-no' }, k + 1),
          h('a', { class: 'pl-name', href: hrefOf(id), html: a.title }),
          h('span', { class: 'pl-unit' }, M.gradeInfo(uu.grade).short + ' ' + uu.no + '. ' + uu.title),
          h('span', { class: 'pl-ctl' },
            h('button', { class: 'mini', title: '위로', disabled: k === 0 || null, onclick: () => { [pl[k - 1], pl[k]] = [pl[k], pl[k - 1]]; savePl(); drawPlBox(); } }, '↑'),
            h('button', { class: 'mini', title: '아래로', disabled: k === pl.length - 1 || null, onclick: () => { [pl[k + 1], pl[k]] = [pl[k], pl[k + 1]]; savePl(); drawPlBox(); } }, '↓'),
            h('button', { class: 'mini', title: '빼기', onclick: () => { togglePl(id); drawPlBox(); drawCards(); } }, '✕')));
      })));
    };
    const cardsWrap = h('section', { class: 'areas' });
    const openU = new Set(LS.get('jm-open', []));
    const drawCards = () => {
      M.clear(cardsWrap);
      M.areas.forEach((ar) => {
        const us = gus.filter((u) => u.area === ar.key);
        if (!us.length) return;
        cardsWrap.append(h('div', { class: 'area', style: { '--ac': ar.color } },
          h('h2', { class: 'area-name' }, h('span', { class: 'dot' }), ar.name, ar.en ? h('small', null, ar.en) : null),
          h('div', { class: 'ucards' }, us.map((u) => {
            const list = actsOf(u.id);
            const kinds = {}; list.forEach((a) => (kinds[a.kind] = (kinds[a.kind] || 0) + 1));
            const open = openU.has(u.id);
            return h('div', { class: 'ucard-wrap' + (open ? ' open' : '') },
              h('a', { class: 'ucard', href: '#/' + u.id },
                h('div', { class: 'uno' }, u.no),
                h('div', { class: 'ubody' },
                  h('div', { class: 'utitle' }, u.title),
                  h('div', { class: 'uhook' }, '“' + u.hook + '”'),
                  h('div', { class: 'ukinds' }, Object.entries(kinds).map(([k, n]) => h('span', { class: 'kchip', style: { '--kc': M.kinds[k].color } }, M.kinds[k].label + ' ' + n)))),
                h('div', { class: 'uarrow' }, '→')),
              h('button', { class: 'ulist-tg', onclick: () => { open ? openU.delete(u.id) : openU.add(u.id); LS.set('jm-open', [...openU]); drawCards(); } }, open ? '활동 목록 접기 ▲' : '활동 고르기 ▼'),
              open ? h('ul', { class: 'ulist' }, list.map((a) => h('li', null,
                h('span', { class: 'kdot', style: { background: M.kinds[a.kind].color } }),
                h('a', { href: hrefOf(a.id), html: a.title }),
                h('button', { class: 'plus' + (inPl(a.id) ? ' on' : ''), title: inPl(a.id) ? '오늘 수업에서 빼기' : '오늘 수업에 담기', onclick: () => { togglePl(a.id); drawPlBox(); drawCards(); } }, inPl(a.id) ? '✓ ' + (pl.indexOf(a.id) + 1) : '＋')))) : null);
          }))));
      });
      M.onList && M.onList();
    };
    drawPlBox(); drawCards();
    M.clear(app).append(
      h('section', { class: 'hero' },
        h('div', { class: 'hero-bg' }),
        h('div', { class: 'hero-inner' },
          h('div', { class: 'hero-text' },
            h('span', { class: 'eyebrow' }, '중학교 수학 · 수업용 활동 모음'),
            h('h1', { html: '주영쌤,<br><em>매쓰</em> 주세요<span class="star">✦</span>' }),
            h('p', { class: 'lead', html: '수술실에는 <b>메스</b>, 수학 시간에는 <b>매쓰</b>.<br>생활 속 장면에서 직접 만지고 맞혀 보며 개념을 발견하는 시간.' }),
            h('div', { class: 'gpick', role: 'group', 'aria-label': '학년 선택' },
              h('div', { class: 'gpick-t' }, '몇 학년 수업인가요?'),
              h('div', { class: 'gpick-row' }, M.grades.map((x) => { const us = M.gradeUnits(x.g), on = x.g === M.grade; return h('button', { class: 'gcard' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: () => { M.setGrade(x.g); if (location.hash === '#/g' + x.g) { const y = scrollY; home(); scrollTo(0, y); } else location.hash = '#/g' + x.g; } },
                h('b', { class: 'gnum' }, x.g), h('span', { class: 'gtx' }, h('strong', null, x.name), h('small', null, us[0].no + '~' + us[us.length - 1].no + '단원 · 활동 ' + M.gradeActs(x.g).length + '개')), h('i', { class: 'gck', 'aria-hidden': 'true' }, on ? '✓' : '')); }))),
            h('ul', { class: 'hero-info' },
              h('li', null, h('b', null, '교과'), '미래엔 ' + gi.book + ' · ' + gus[0].no + '~' + gus[gus.length - 1].no + '단원'),
              h('li', null, h('b', null, '활동'), '조작 · 게임 · 단계 풀이 · 퀴즈 ' + total + '개'),
              h('li', null, h('b', null, '사용'), '로그인 없이, 인터넷이 끊겨도 바로 수업에')),
            h('div', { class: 'hero-cta' },
              h('a', { class: 'btn primary lg', href: pl.length ? hrefOf(pl[0]) : '#/' + gus[0].id }, pl.length ? '오늘 수업 시작하기' : gi.short + ' Ⅰ단원부터 시작하기'),
              h('a', { class: 'btn lg', href: '#units', onclick: (e) => { e.preventDefault(); document.getElementById('units').scrollIntoView({ behavior: 'smooth' }); } }, '단원 고르기'))),
          h('div', { class: 'hero-art' }, h('div', { class: 'frame' }, h('img', { src: 'assets/poster.jpg', alt: '수학 기호를 든 의사들이 병원 복도를 걷는 포스터: 주영쌤, 매쓰 주세요', width: 1024, height: 1024, decoding: 'async' }))))),
      h('section', { class: 'today' }, plBox),
      M.searchBox ? h('section', { class: 'home-search' }, M.searchBox({ hint: false, onPl: () => { drawPlBox(); drawCards(); } }).el) : null,
      M.isSolo && M.isSolo() ? null : h('section', { class: 'home-tools' }, [
        ['휴대폰 투표', 'O/X·객관식·숫자 답을 휴대폰으로 받아 바로 그래프로', () => (location.hash = '#/tool/poll')],
        ['전 단원 보스 레이드', '반 전체가 휴대폰으로 풀어 오답 괴물 물리치기', () => (location.hash = '#/tool/raid')],
        ['오답 탐정', '틀린 풀이에서 처음 틀린 줄을 찾아요', () => (location.hash = '#/tool/detect')],
        ['5분 시작 문제', '지난 시간 복습 3문제, 숫자는 열 때마다 새로', () => (location.hash = '#/tool/warm')],
        ['출구 티켓', '수업 끝에 한 문제와 이해한 정도를 모아 봐요', () => (location.hash = '#/tool/exit')],
        ['내가 채점관', '서술형 답안을 기준표로 직접 채점하기', () => (location.hash = '#/tool/grade')],
        ['친구 문제 풀기', '학생이 만든 문제를 골라 반 전체에 내기', () => (location.hash = '#/tool/peer')],
        ['모둠 방탈출', '자물쇠 네 개를 열고 마지막 문까지', () => (location.hash = '#/tool/escape')],
        ['수업 전 연결 점검', '교실 와이파이에서 휴대폰 활동이 되는지 미리 확인', () => (location.hash = '#/tool/net')],
        ['이름 뽑기 · 모둠', '반 명단으로 발표자 뽑기, 무작위 모둠 나누기', () => M.tools && M.tools.picker()],
        ['점수판 (S)', '화면 구석에 떠 있는 모둠 점수판', () => M.score && M.score.show(true)],
        ['판서 펜 (P)', '어떤 활동 화면 위에든 쓰고 지우기', () => M.pen && M.pen.toggle(true)],
        ['혼자 복습 QR', '학생이 집에서 다시 해 보는 단원별 QR', () => (location.hash = '#/tool/qr')],
        ['수업 결과 기록', '퀴즈·레이드·눈싸움 결과를 반별로 모아 엑셀로', () => M.tools && M.tools.records()],
      ].map(([t, d, f]) => h('button', { class: 'ht-card', onclick: f }, h('b', null, t), h('small', null, d)))),
      h('div', { class: 'sec-head', id: 'units' },
        h('span', { class: 'eyebrow' }, 'CHAPTERS'), M.gradeSeg(() => { const y = scrollY; if (/^#\/g\d$/.test(location.hash)) history.replaceState(null, '', '#/g' + M.grade); home(); scrollTo(0, y); }),
        h('h2', { class: 'sec-title' }, '오늘은 어떤 매쓰가 필요한가요?'),
        h('div', { class: 'ornament' }, '✦')),
      cardsWrap,
      h('footer', { class: 'foot' }, '미래엔 중학교 수학 1, 수학 2, 수학 3 교과서의 단원 순서를 따라 만든 수업 보조 자료입니다. 활동 설명과 문제는 새로 만들었어요.', h('br'), '단축키  F 전체 화면 · C 개념 정리 · P 판서 펜 · S 점수판 · / 활동 찾기 · ←/→ 풀이 단계 · PageDown/PageUp 오늘 수업 다음/이전 활동', h('br'), h('a', { href: '#/privacy', class: 'foot-a' }, '학습 기록과 개인정보 안내')));
    M.onList && M.onList();
  }

  /* ---------- 단원 페이지 ---------- */
  function unitPage(u, list, act) {
    curAct = act; fx.mode('unit');
    document.body.classList.add('in-unit');
    const ar = area(u.area);
    document.title = plain(M.gradeInfo(u.grade).short + ' ' + u.no + '. ' + u.title + ' · ' + act.title) + ' | 주영쌤, 매쓰 주세요';
    crumbs.innerHTML = '';
    crumbs.append(h('a', { href: '#/' }, '홈'), h('span', { class: 'sep' }, '›'), h('a', { href: '#/g' + u.grade }, M.gradeInfo(u.grade).short), h('span', { class: 'sep' }, '›'), h('span', { style: { color: ar.color } }, ar.name), h('span', { class: 'sep' }, '›'), h('b', null, u.no + '. ' + u.title));

    const nav = h('aside', { class: 'side', id: 'side' });
    nav.append(h('div', { class: 'side-head', style: { '--ac': ar.color } }, h('div', { class: 'side-no' }, u.no), h('div', null, h('div', { class: 'side-t' }, u.title), h('div', { class: 'side-p' }, M.gradeInfo(u.grade).short + ' · 교과서 ' + u.pages))));
    nav.append(h('div', { class: 'unitjump' }, M.gradeUnits(u.grade).map((x) => h('a', { href: '#/' + x.id, class: x.id === u.id ? 'on' : '', title: x.title }, x.no))));
    u.secs.forEach((s, si) => {
      const items = list.filter((a) => a.sec === si);
      if (!items.length) return;
      nav.append(h('div', { class: 'sec' }, s));
      items.forEach((a) => nav.append(h('a', { class: 'item' + (a === act ? ' on' : ''), href: hrefOf(a.id) },
        h('span', { class: 'kdot', style: { background: M.kinds[a.kind].color } }), h('span', { class: 'it', html: a.title }), a.page ? h('span', { class: 'pg' }, a.page + '쪽') : null)));
    });

    const idx = list.indexOf(act);
    const stage = h('div', { class: 'stage' });
    const sc = act.scene;
    const scene = sc ? h('div', { class: 'scene' },
      h('div', { class: 'scene-tag' }, h('span', { class: 'scene-ic' }, (sc.icon && !/\p{Extended_Pictographic}/u.test(sc.icon) ? sc.icon : '✦')), sc.tag || '생활 속 장면'),
      h('div', { class: 'scene-body' },
        h('p', { class: 'scene-txt', html: sc.html || '' }),
        sc.q ? h('p', { class: 'scene-q', html: sc.q }) : null)) : null;
    const conceptOpen = LS.get('jm-concept-open', false);
    const concept = act.concept ? h('details', { class: 'concept', open: conceptOpen || null, ontoggle: (e) => LS.set('jm-concept-open', e.target.open) },
      h('summary', null, h('span', null, '개념 정리'), h('small', null, '활동을 마친 뒤 펼쳐 보세요 · 단축키 C')), h('div', { class: 'cbody', html: act.concept })) : null;
    const plBtn = h('button', { class: 'btn sm pl-add' + (inPl(act.id) ? ' on' : ''), onclick: () => { togglePl(act.id); plBtn.classList.toggle('on', inPl(act.id)); plBtn.textContent = inPl(act.id) ? '✓ 오늘 수업에 담김' : '＋ 오늘 수업에 담기'; } }, inPl(act.id) ? '✓ 오늘 수업에 담김' : '＋ 오늘 수업에 담기');
    const gList = M.gradeUnits(u.grade), nextU = gList[gList.indexOf(u) + 1];
    const main = h('section', { class: 'main', style: { '--ac': ar.color } },
      h('div', { class: 'ahead' },
        h('div', { class: 'ameta' },
          h('span', { class: 'kbadge', style: { '--kc': M.kinds[act.kind].color } }, M.kinds[act.kind].label),
          h('span', { class: 'asec' }, u.secs[act.sec]),
          act.page ? h('span', { class: 'apg' }, '교과서 ' + act.page + '쪽') : null,
          plBtn),
        h('h1', { class: 'atitle', html: act.title })),
      scene, stage, concept,
      h('div', { class: 'anav' },
        idx > 0 ? h('a', { class: 'btn', href: hrefOf(list[idx - 1].id), html: '◀ ' + list[idx - 1].title }) : h('span'),
        idx < list.length - 1 ? h('a', { class: 'btn primary', href: hrefOf(list[idx + 1].id), html: list[idx + 1].title + ' ▶' })
          : (nextU ? h('a', { class: 'btn primary', href: '#/' + nextU.id }, '다음 단원으로 ▶') : h('span'))));
    M.clear(app).append(h('div', { class: 'unit' }, nav, h('div', { class: 'nav-dim' }), main));
    renderPlBar();
    try { cleanup = act.mount(stage) || null; }
    catch (e) { console.error(e); stage.append(h('div', { class: 'infobox' }, '활동을 불러오지 못했어요: ' + e.message)); }
    try { M.onAct && M.onAct(act, main); } catch (e) { console.error(e); }
  }

  M.route = route;
  window.addEventListener('hashchange', route);
  route();

  /* ---------- 오프라인 사용 (서비스 워커) ---------- */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
