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
  document.getElementById('fullBtn').onclick = toggleFull; document.getElementById('fullBtn').prepend(M.icon('full'));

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
    plBar.hidden = !(pl.length && i >= 0 && M.isTeacher());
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
    if (e.defaultPrevented || document.querySelector('dialog[open], .tl-modal')) return;
    if (e.key === 'f' || e.key === 'F') toggleFull();
    else if ((e.key === 'z' || e.key === 'Z') && document.body.classList.contains('in-unit')) focusMode();
    else if (e.key === 'c' || e.key === 'C') { const d = document.querySelector('.concept'); if (d) { d.open = !d.open; if (d.open) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }
    else if (e.key === 'PageDown' || e.key === 'n' || e.key === 'N') { if (pl.length && M.isTeacher()) { e.preventDefault(); plGo(1); } }
    else if (e.key === 'PageUp' || e.key === 'b' || e.key === 'B') { if (pl.length && M.isTeacher()) { e.preventDefault(); plGo(-1); } }
    else if (e.key === 'Escape') { if (document.body.classList.contains('focus') && !(M.pen && M.pen.on)) focusMode(false); document.body.classList.remove('nav-open'); }
  });

  /* ---------- 집중 화면: 목차와 메뉴를 숨기고 활동만 크게 ---------- */
  const outBtn = h('button', { class: 'focus-out', hidden: true, onclick: () => focusMode(false) }, '집중 화면 끝내기');
  document.body.append(outBtn);
  let fsBy = false;
  function focusMode(v) {
    const on = v === undefined ? !document.body.classList.contains('focus') : v;
    if (on === document.body.classList.contains('focus')) return;
    document.body.classList.toggle('focus', on); outBtn.hidden = !on;
    if (on && !document.fullscreenElement && document.documentElement.requestFullscreen) { fsBy = true; document.documentElement.requestFullscreen().catch(() => { fsBy = false; }); }
    if (!on && fsBy && document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (!on) fsBy = false;
    scrollTo(0, 0); dispatchEvent(new Event('resize')); M.cheer(on ? '활동만 크게 보여요. 끝내려면 Esc나 Z' : '원래 화면으로 돌아왔어요', 'info');
  }
  M.focusMode = focusMode;
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && fsBy && document.body.classList.contains('focus')) { fsBy = false; focusMode(false); } });

  /* ---------- 떠다니는 구름과 종이비행기 (끄기/저사양 배려) ---------- */
  const lowSpec = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  let fxOn = LS.get('jm-fx', !lowSpec);
  const fxBtn = document.getElementById('fxBtn');
  const fx = (function () {
    const cv = document.getElementById('fx');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!cv || reduce) return { set() {}, mode() {} };
    const ctx = cv.getContext('2d');
    let W, H, dpr, raf = 0, last = 0, busy = false, home = true;
    const size = () => { dpr = Math.min(1.25, devicePixelRatio || 1); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
    size(); addEventListener('resize', size);
    const cloud = new Image(); cloud.src = 'assets/bg/cloud.webp';
    /* [처음 자리, 높이, 크기, 겹(0 먼 구름, 1 가운데, 2 가까운 구름)]: 멀수록 작고 느리고 흐리다 */
    const cl = [[.12, .2, .2, 0], [.44, .12, .16, 0], [.74, .3, .22, 0], [.3, .42, .46, 1], [.86, .56, .5, 1], [.06, .78, 1.15, 2], [.62, .9, .95, 2]].map(([x, y, s, z]) => ({ x, y, s, z, v: [.00004, .0001, .00021][z], al: [.5, .8, .95][z], on: 1 }));
    let words = [], wordT = 0; const findWords = () => { words = [...document.querySelectorAll('.hero h1, .sec-title, .tp-head')].map((e) => e.getBoundingClientRect()).filter((r) => r.bottom > 0 && r.top < innerHeight).map((r) => [r.left * dpr - 20, r.top * dpr - 10, r.right * dpr + 20, r.bottom * dpr + 10]); };
    const pl2 = { t: -.15 };
    const trail = [];
    function plane() {
      pl2.t += .0021; if (pl2.t > 1.5) { pl2.t = -.12; trail.length = 0; }
      const t = pl2.t; if (t > 1.15) return;
      const at = (u) => [u * W, H * (.8 - .62 * u) + Math.sin(u * 9) * H * .06], p = at(t), q = at(t + .01), a = Math.atan2(q[1] - p[1], q[0] - p[0]), z = 15 * dpr;
      trail.push(p); if (trail.length > 70) trail.shift();
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.2 * dpr; ctx.lineCap = 'round'; ctx.setLineDash([2 * dpr, 9 * dpr]); ctx.lineDashOffset = 0;
      ctx.beginPath(); for (let i = trail.length - 6; i >= 0; i--) i === trail.length - 6 ? ctx.moveTo(trail[i][0], trail[i][1]) : ctx.lineTo(trail[i][0], trail[i][1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(1.5 * z, 0); ctx.lineTo(-1.2 * z, -.95 * z); ctx.lineTo(-.7 * z, -.08 * z); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d3eafc'; ctx.beginPath(); ctx.moveTo(1.5 * z, 0); ctx.lineTo(-.7 * z, -.08 * z); ctx.lineTo(-.95 * z, .72 * z); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    function loop(ts) {
      raf = requestAnimationFrame(loop);
      if (busy || ts - last < 33) return; /* 30fps로 충분 */
      last = ts; ctx.clearRect(0, 0, W, H);
      if (ts - wordT > 220) { wordT = ts; findWords(); }
      cl.forEach((c) => { c.x += c.v; const w = 330 * c.s * dpr, x = c.x * (W + w) - w, y = c.y * H - scrollY * [.02, .06, .14][c.z] * dpr % (H * 1.4), hh = w * .477; if (c.x > 1) c.x = 0; if (!home && c.z === 2) return; if (!cloud.complete || !cloud.naturalWidth) return; const hit = words.some((r) => x < r[2] && x + w > r[0] && y < r[3] && y + hh > r[1]); c.on += ((hit ? 0 : 1) - c.on) * .12; if (c.on < .03) return; ctx.globalAlpha = c.al * (home ? 1 : .7) * c.on; ctx.drawImage(cloud, x, y, w, hh); });
      ctx.globalAlpha = 1; if (home) plane();
    }
    /* 활동을 조작하는 동안에는 잠깐 멈춤 */
    addEventListener('pointerdown', (e) => { if (e.target.closest('.stage')) { busy = true; } });
    addEventListener('pointerup', () => { busy = false; });
    return {
      set(on) { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); cv.style.display = on ? '' : 'none'; if (on) raf = requestAnimationFrame(loop); },
      mode(m) { home = m === 'home'; if (!home) { pl2.t = -.12; trail.length = 0; } },
    };
  })();
  const applyFx = () => { document.body.classList.toggle('lite', !fxOn); fx.set(fxOn); fxBtn.classList.toggle('off', !fxOn); fxBtn.title = fxOn ? '움직이는 구름 끄기 (느린 컴퓨터용)' : '움직이는 구름 켜기'; fxBtn.textContent = fxOn ? '구름 효과' : '구름 꺼짐'; fxBtn.prepend(M.icon('cloud')); };
  fxBtn.onclick = () => { fxOn = !fxOn; LS.set('jm-fx', fxOn); applyFx(); };
  applyFx();

  /* 느린 컴퓨터: 화면이 버거우면(1초에 약 20장 아래) 구름, 나무처럼 저절로 움직이는 배경만 멈춘다. 활동의 움직임은 그대로 */
  let slowN = 0;
  const feel = () => { if (document.hidden || document.body.classList.contains('calm') || document.body.classList.contains('lite')) return; const T = []; let l = 0; const f = (t) => { if (document.hidden) return; if (l) T.push(t - l); l = t; if (T.length < 40) return requestAnimationFrame(f); T.sort((x, y) => x - y); slowN = T[20] > 48 ? slowN + 1 : 0; if (slowN >= 2) document.body.classList.add('calm'); }; requestAnimationFrame(f); };
  setTimeout(feel, 3500); addEventListener('hashchange', () => setTimeout(feel, 2500));

  /* ---------- 마우스를 따라 기울어지는 카드 (입체감) ---------- */
  const TILT = '.ucard-wrap, .hero-art .frame';
  let tiltEl = null;
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || document.body.classList.contains('lite')) return;
    const el = e.target.closest(TILT);
    if (tiltEl && tiltEl !== el) { tiltEl.style.transform = ''; tiltEl.style.setProperty('--px', '0px'); tiltEl.style.setProperty('--py', '0px'); tiltEl = null; }
    if (!el) return;
    tiltEl = el;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    const k = el.matches('.hero-art .frame') ? 6 : 2.5; if (k === 6) { el.style.setProperty('--px', (-px * 9).toFixed(1) + 'px'); el.style.setProperty('--py', (-py * 6).toFixed(1) + 'px'); }
    el.style.transform = 'perspective(900px) rotateX(' + (-py * k).toFixed(2) + 'deg) rotateY(' + (px * k).toFixed(2) + 'deg) translateZ(0)' + (el.matches('.ucard-wrap') ? ' translateY(-3px)' : ' rotate(2deg)');
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (tiltEl) { tiltEl.style.transform = ''; tiltEl = null; } });

  /* ---------- 모바일 목차 서랍 ---------- */
  document.getElementById('navBtn').onclick = () => document.body.classList.toggle('nav-open');
  document.addEventListener('click', (e) => { if (e.target.classList.contains('nav-dim')) document.body.classList.remove('nav-open'); });

  /* 휴대폰: 그림 속 글자가 작으면 '그림 크게' 버튼이 나온다. 켜면 그림이 커지고 좌우로 밀어 본다 */
  const bigOn = () => { try { return localStorage.getItem('jm-big') === '1'; } catch (e) { return false; } };
  function bigPic(stage) {
    const small = (v) => { const r = v.getBoundingClientRect(), vw = v.viewBox.baseVal ? v.viewBox.baseVal.width : 0; if (r.width < 200 || !vw) return 0; const k = r.width / vw; let m = 99; v.querySelectorAll('text').forEach((t) => { if (t.textContent.trim()) m = Math.min(m, parseFloat(getComputedStyle(t).fontSize)); }); return m < 99 && m * k < 11.5 ? Math.min(vw * 1.1, Math.max(r.width * 1.25, vw * 13 / m)) : 0; };
    const set = (v, w) => { let z = v.parentElement; if (!z.classList.contains('zoomw')) { z = h('div', { class: 'zoomw' }); v.replaceWith(z); z.append(v); } z.classList.add('on'); v.dataset.big = '1'; Object.assign(v.style, { minWidth: Math.round(w) + 'px', maxWidth: 'none', maxHeight: 'none', touchAction: 'pan-x pan-y' }); };
    const off = () => stage.querySelectorAll('svg[data-big]').forEach((v) => { delete v.dataset.big; Object.assign(v.style, { minWidth: '', maxWidth: '', maxHeight: '', touchAction: '' }); v.parentElement.classList.remove('on'); });
    const all = () => [...stage.querySelectorAll('svg.stage-svg:not([data-big])')];
    let btn = null, t = 0;
    const run = () => { t = 0; if (!stage.isConnected) { ob.disconnect(); removeEventListener('resize', later); return; } if (innerWidth > 760) { if (btn) { btn.remove(); btn = null; off(); } return; }
      if (btn && btn.classList.contains('on')) { all().forEach((v) => { const w = small(v); if (w) set(v, w); }); return; }
      if (!btn && all().some(small)) { btn = h('button', { class: 'btn sm big-b', 'aria-pressed': 'false', onclick: () => { const on = !btn.classList.contains('on'); btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); btn.textContent = on ? '그림 원래 크기로' : '그림 크게 보기'; try { localStorage.setItem('jm-big', on ? '1' : '0'); } catch (e) {} if (on) run(); else off(); } }, '그림 크게 보기'); stage.before(btn); if (bigOn()) btn.click(); } };
    const later = () => { if (!t) t = setTimeout(run, 350); };
    const ob = new MutationObserver(later); ob.observe(stage, { childList: true, subtree: true }); addEventListener('resize', later); later();
  }

  /* 활동 미리보기 그림: assets/thumb/<단원>.webp 한 장에 활동 순서대로 (js/thumbs.js가 자리를 안다) */
  const thumb = (a) => { const t = a.real ? [+a.id.slice(-1) - 1, 5] : M.thumbs && M.thumbs[a.id], tf = 'assets/thumb/' + a.unit + (a.real ? 'r' : '') + '.webp', dot = h('span', { class: 'kdot', style: { background: M.kinds[a.kind].color } }, M.icon(a.kind)); if (a.kind === 'quiz' && M.bossPic) return h('span', { class: 'thm thm-b', 'aria-hidden': 'true' }, M.bossPic(a.unit), dot); if (!t) return dot; const src = (window.__ov && window.__ov[tf]) || tf + '?v=' + (M.thumbs.v || 1); return h('span', { class: 'thm', 'aria-hidden': 'true', style: { backgroundImage: 'url(' + src + ')', backgroundSize: t[1] * 100 + '% 100%', backgroundPosition: (t[1] > 1 ? t[0] / (t[1] - 1) * 100 : 0) + '% 0' } }, dot); };

  let routed = '';
  function route() {
    if (routed !== location.hash) M._from = routed; const moved = routed !== '' && routed !== location.hash; routed = location.hash || '#/';
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    document.body.classList.remove('nav-open', 'sub-page');
    /* 화면 읽기 프로그램이 새 화면의 제목부터 읽게 */
    if (moved) setTimeout(() => { const t = document.querySelector('#app h1, #app h2'); if (t && !document.querySelector('dialog[open]') && !document.body.classList.contains('play-mode')) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } }, 80);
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
    if (parts.length === 1 && M.pages && M.pages[parts[0]]) return toolPage(parts[0], M.pages[parts[0]]);
    if (document.body.classList.contains('focus') && !(parts[1] && M.acts[parts[1]])) focusMode(false);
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
    document.body.classList.remove('in-unit'); document.body.classList.add('sub-page');
    document.title = tp.title + ' | 주영쌤, 매쓰 주세요';
    crumbs.innerHTML = '';
    crumbs.append(h('a', { href: '#/' }, '홈'), h('span', { class: 'sep' }, '›'), page ? null : h('span', null, '수업 도구'), page ? null : h('span', { class: 'sep' }, '›'), h('b', null, tp.title));
    const stage = h('div', { class: 'stage' });
    M.clear(app).append(h('div', { class: 'toolwrap' }, h('section', { class: 'main', style: { '--ac': '#b9a3f5' } },
      h('div', { class: 'ahead tp-head' }, h('div', { class: 'ameta' }, h('span', { class: 'kbadge', style: { '--kc': page && tp.badge !== '수업 도구' ? '#ffd766' : '#c9b6ff' } }, page ? tp.badge || '참고 자료' : '수업 도구'), tp.byGrade ? M.gradeSeg(() => route()) : null), h('h1', { class: 'atitle' }, tp.title), tp.desc ? h('p', { class: 'tp-desc' }, typeof tp.desc === 'function' ? tp.desc() : tp.desc) : null),
      stage)));
    setTimeout(() => stage.isConnected && bigPic(stage), 60); try { cleanup = tp.mount(stage) || null; } catch (e) { console.error(e); stage.append(h('div', { class: 'infobox' }, '도구를 불러오지 못했어요: ' + e.message)); }
  }

  /* ---------- 홈 ---------- */
  function home() {
    curAct = null; renderPlBar(); fx.mode('home');
    document.body.classList.remove('in-unit'); M.coverReady = true;
    crumbs.innerHTML = '';
    const gi = M.gradeInfo(), gus = M.gradeUnits();
    document.title = '주영쌤, 매쓰 주세요 | ' + gi.book + ' 수업 활동';
    const total = M.gradeActs().length;
    const plBox = h('div', { class: 'plbox' });
    const drawPlBox = () => {
      M.clear(plBox);
      plBox.append(h('div', { class: 'plbox-head' },
        h('div', null, h('h3', { class: 'plbox-t' }, '오늘 수업 순서')),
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
      cardsWrap.append(h('div', { class: 'ucards' }, gus.map((u) => {
            const ar = area(u.area), list = actsOf(u.id);
            const open = openU.has(u.id);
            return h('div', { class: 'ucard-wrap' + (open ? ' open' : ''), style: { '--ac': ar.color } },
              h('a', { class: 'ucard', href: '#/' + u.id },
                h('div', { class: 'uart' }, M.unitPic(u.id), h('span', { class: 'uarea' }, ar.name), h('div', { class: 'uno' }, u.no)),
                h('div', { class: 'ubody' },
                  h('div', { class: 'utitle' }, u.title),
                  h('div', { class: 'uhook' }, u.hook),
                  h('div', { class: 'ucnt' }, ['op', 'game', 'step', 'live', 'team', 'quiz'].map((k) => [k, list.filter((x) => x.kind === k).length]).filter((x) => x[1]).map(([k, n]) => h('span', { title: M.kinds[k].label + ' ' + n + '개' }, M.icon(k), h('b', null, n), h('span', { class: 'sr-only' }, M.kinds[k].label)))))),
              h('button', { class: 'ulist-tg', 'aria-expanded': open ? 'true' : 'false', 'aria-label': u.title + (open ? ' 활동 목록 접기' : ' 활동 고르기'), onclick: () => { open ? openU.delete(u.id) : openU.add(u.id); LS.set('jm-open', [...openU]); drawCards(); } }, open ? '활동 목록 접기 ▲' : '활동 고르기 ▼'),
              open ? h('ul', { class: 'ulist' }, list.map((a) => h('li', null,
                thumb(a),
                h('a', { href: hrefOf(a.id), html: a.title }),
                h('button', { class: 'plus t-only' + (inPl(a.id) ? ' on' : ''), 'aria-label': plain(a.title) + (inPl(a.id) ? ', 오늘 수업에서 빼기' : ', 오늘 수업에 담기'), title: inPl(a.id) ? '오늘 수업에서 빼기' : '오늘 수업에 담기', onclick: () => { togglePl(a.id); drawPlBox(); drawCards(); } }, inPl(a.id) ? '✓ ' + (pl.indexOf(a.id) + 1) : '＋')))) : null);
          }),
        gus.length % 4 ? h('a', { class: 'ucard-more', href: '#/map' }, h('div', { class: 'um-docs', 'aria-hidden': 'true' }, [1, 5, 3].map((n) => M.docPic(n))), h('b', null, '지금 배우는 것은 어디로 이어질까?'), h('span', null, '학년 연결 지도 보기 →')) : null));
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
            h('div', { class: 'hero-paper' }, h('p', { class: 'lead', html: '수술실에는 <b>메스</b>, 수학 시간에는 <b>매쓰</b>.<br>생활 속 장면에서 직접 만지고 맞혀 보며 개념을 발견하는 시간.' }),
            h('div', { class: 'gpick', role: 'group', 'aria-label': '학년 선택' },
              h('div', { class: 'gpick-t' }, M.isTeacher() ? '몇 학년 수업인가요?' : '몇 학년인가요?'),
              h('div', { class: 'gpick-row' }, M.grades.map((x) => { const us = M.gradeUnits(x.g), on = x.g === M.grade; return h('button', { class: 'gcard' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', onclick: () => { M.setGrade(x.g); if (location.hash === '#/g' + x.g) { const y = scrollY; home(); scrollTo(0, y); } else location.hash = '#/g' + x.g; } },
                h('b', { class: 'gnum' }, x.g), h('span', { class: 'gtx' }, h('strong', null, x.short), h('small', null, us[0].no + '~' + us[us.length - 1].no + '단원'), h('small', null, '활동 ' + M.gradeActs(x.g).length + '개')), h('i', { class: 'gck', 'aria-hidden': 'true' }, on ? '✓' : '')); }))),
            h('ul', { class: 'hero-info' },
              h('li', null, h('b', null, '교과'), '미래엔 ' + gi.book + ' · ' + gus[0].no + '~' + gus[gus.length - 1].no + '단원'),
              h('li', null, h('b', null, '활동'), '조작 · 게임 · 단계 풀이 · 퀴즈 ' + total + '개'),
              h('li', null, h('b', null, '사용'), '활동은 로그인 없이 바로, 눈싸움과 휴대폰 활동은 선생님이 열어요')),
            h('div', { class: 'hero-cta' },
              h('a', { class: 'btn primary lg', href: pl.length && M.isTeacher() ? hrefOf(pl[0]) : '#/' + gus[0].id }, pl.length && M.isTeacher() ? '오늘 수업 시작하기' : gi.short + ' Ⅰ단원부터 시작하기'),
              h('a', { class: 'btn lg', href: '#units', onclick: (e) => { e.preventDefault(); document.getElementById('units').scrollIntoView({ behavior: 'smooth' }); } }, '단원 고르기')))),
          h('div', { class: 'hero-art' }, h('div', { class: 'frame' }, h('div', { class: 'pst' }, h('img', { src: 'assets/poster.jpg', alt: '수학 기호를 든 의사들이 병원 복도를 걷는 포스터: 주영쌤, 매쓰 주세요', width: 1024, height: 1024, decoding: 'async' }), h('i', { class: 'pst-p', 'aria-hidden': 'true' }), h('i', { class: 'pst-l', 'aria-hidden': 'true' }), h('i', { class: 'pst-g', 'aria-hidden': 'true' })))))),
      h('section', { class: 'today t-only' }, plBox),
      M.searchBox ? h('section', { class: 'home-search' }, M.searchBox({ hint: false, onPl: () => { drawPlBox(); drawCards(); } }).el) : null,
      h('section', { class: 'home-tools' }, [
        ['수학 실험실', '그래프, 도형, 확률을 마음대로 만져 보기', () => { location.hash = '#/lab'; }, 'lab'],
        ['움직이는 개념 정리', '중요한 개념을 짧은 움직임으로 보기', () => { location.hash = '#/concept'; }, 'concept'],
        ['수학 용어 사전', '교과서에 나오는 말의 뜻과 그림', () => { location.hash = '#/words'; }, 'words'],
        ['학년 연결 지도', '지금 배우는 것이 어디로 이어질까?', () => { location.hash = '#/map'; }, 'map'],
        ['수학 이야기와 진로', '단원마다 1분 읽을거리', () => { location.hash = '#/story'; }, 'story'],
        ['빈 칠판', '모눈과 좌표평면 위에 쓰고 저장하기', () => { location.hash = '#/board'; }, 'board'],
      ].filter((x) => M.pages && M.pages[x[3]] && (x[3] !== 'lab' || (M.labs || []).length)).map(([t, d, f, k]) => h('button', { class: 'ht-card', onclick: f }, h('img', { src: (window.__ov && window.__ov['assets/home/' + k + '.svg']) || 'assets/home/' + k + '.svg?v=1', alt: '', width: 240, height: 180, loading: 'lazy', decoding: 'async' }), h('span', null, h('b', null, t), h('small', null, d))))),
      h('div', { class: 'sec-head', id: 'units' },
        M.gradeSeg(() => { const y = scrollY; if (/^#\/g\d$/.test(location.hash)) history.replaceState(null, '', '#/g' + M.grade); home(); scrollTo(0, y); }),
        h('h2', { class: 'sec-title' }, '오늘은 어떤 매쓰가 필요한가요?'),
        h('div', { class: 'ornament' }, '✦')),
      cardsWrap,
      h('div', { class: 'desk' }, h('footer', { class: 'foot' }, '미래엔 중학교 수학 1, 수학 2, 수학 3 교과서의 단원 순서를 따라 만든 수업 보조 자료입니다. 활동 설명과 문제는 새로 만들었어요.', h('br'), '단축키  F 전체 화면 · C 개념 정리 · P 판서 펜 · Z 집중 화면 · / 활동 찾기 · ←/→ 풀이 단계 · PageDown/PageUp 오늘 수업 다음/이전 활동', h('br'), h('a', { href: '#/privacy', class: 'foot-a' }, '학습 기록과 개인정보 안내'))));
    M.onList && M.onList();
  }

  /* 왼쪽 목록 접기: 넓은 화면에서만. 마지막 상태를 기억한다 */
  const sideMin = (v) => { document.body.classList.toggle('side-min', v); LS.set('jm-side-min', v); M.refit && M.refit(); const b = document.querySelector(v ? '.side-open' : '.side-fold'); if (b) b.focus({ preventScroll: true }); };
  document.body.classList.toggle('side-min', !!LS.get('jm-side-min', false));

  /* ---------- 단원 페이지 ---------- */
  function unitPage(u, list, act) {
    curAct = act; fx.mode('unit');
    document.body.classList.add('in-unit');
    const ar = area(u.area);
    document.title = plain(M.gradeInfo(u.grade).short + ' ' + u.no + '. ' + u.title + ' · ' + act.title) + ' | 주영쌤, 매쓰 주세요';
    crumbs.innerHTML = '';
    crumbs.append(h('a', { href: '#/' }, '홈'), h('span', { class: 'sep' }, '›'), h('a', { href: '#/g' + u.grade }, M.gradeInfo(u.grade).short), h('span', { class: 'sep' }, '›'), h('span', { style: { color: ar.color, fontWeight: 700 } }, ar.name), h('span', { class: 'sep' }, '›'), h('b', null, u.no + '. ' + u.title));

    const nav = h('aside', { class: 'side', id: 'side' });
    nav.append(h('div', { class: 'side-head', style: { '--ac': ar.color } }, h('div', { class: 'side-no' }, u.no), h('div', null, h('div', { class: 'side-t' }, u.title), h('div', { class: 'side-p' }, M.gradeInfo(u.grade).short + ' · 교과서 ' + u.pages))));
    nav.append(h('div', { class: 'unitjump' }, M.gradeUnits(u.grade).map((x) => h('a', { href: '#/' + x.id, class: x.id === u.id ? 'on' : '', title: x.title }, x.no))));
    u.secs.forEach((s, si) => {
      const items = list.filter((a) => a.sec === si);
      if (!items.length) return;
      nav.append(h('div', { class: 'sec' }, s));
      items.forEach((a) => nav.append(h('a', { class: 'item' + (a === act ? ' on' : ''), 'aria-current': a === act ? 'page' : null, href: hrefOf(a.id) },
        thumb(a), h('span', { class: 'it', html: a.title }), a.page ? h('span', { class: 'pg' }, a.page + '쪽') : a.real ? h('span', { class: 'pg pg-r' }, '실생활') : null)));
    });

    const more = [['words', '이 단원의 용어', () => { try { sessionStorage.setItem('jm-word-unit', u.id); } catch (e) {} }], ['story', '수학 이야기와 진로', () => { try { sessionStorage.setItem('jm-story-unit', u.id); } catch (e) {} }], ['map', '앞뒤로 이어지는 단원', () => { try { sessionStorage.setItem('jm-map-unit', u.id); } catch (e) {} }]].filter(([k]) => M.pages && M.pages[k]);
    if (more.length) { nav.append(h('div', { class: 'sec' }, '더 보기')); more.forEach(([k, t, f]) => nav.append(h('a', { class: 'item more', href: '#/' + k, onclick: f }, h('span', { class: 'kdot', style: { background: '#7fc4f7' } }), h('span', { class: 'it' }, t)))); }

    const idx = list.indexOf(act), together = act.kind === 'live' || act.kind === 'team', locked = together && !M.isTeacher();
    const stage = h('div', { class: 'stage', role: 'region', 'aria-label': '활동: ' + plain(act.title) });
    const start = () => {
      M._unit = u.id;
      try { cleanup = act.mount(stage) || null; }
      catch (e) { console.error(e); stage.append(h('div', { class: 'infobox' }, '활동을 불러오지 못했어요: ' + e.message)); }
      stage.querySelectorAll('svg.stage-svg:not([aria-label])').forEach((v) => { v.setAttribute('role', 'group'); v.setAttribute('aria-label', '활동 그림: ' + plain(act.title)); });
      if (stage.isConnected) M.fitStage && M.fitStage(stage);
    };
    setTimeout(() => stage.isConnected && bigPic(stage), 60);
    const again = h('button', { class: 'btn sm act-reset', title: '이 활동을 처음 상태로 되돌리기', onclick: () => { if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; } M.clear(stage); start(); M.cheer('처음부터 다시 해요', 'info'); } }, M.icon('back'), '처음으로');
    const sc = act.scene;
    const scene = sc ? h('div', { class: 'scene' },
      M.docOf(u.id),
      h('div', { class: 'scene-body' },
        h('div', { class: 'scene-tag' }, sc.tag || '생활 속 장면'),
        h('p', { class: 'scene-txt', html: sc.html || '' }),
        sc.q ? h('p', { class: 'scene-q', html: sc.q }) : null)) : null;
    const conceptOpen = LS.get('jm-concept-open', false);
    const concept = act.concept ? h('details', { class: 'concept', open: conceptOpen || null, ontoggle: (e) => LS.set('jm-concept-open', e.target.open) },
      h('summary', null, h('span', null, '개념 정리'), h('small', null, '활동을 마친 뒤 펼쳐 보세요 · 단축키 C')), h('div', { class: 'cbody', html: act.concept })) : null;
    const plBtn = h('button', { class: 'btn sm pl-add t-only' + (inPl(act.id) ? ' on' : ''), onclick: () => { togglePl(act.id); plBtn.classList.toggle('on', inPl(act.id)); plBtn.textContent = inPl(act.id) ? '✓ 오늘 수업에 담김' : '＋ 오늘 수업에 담기'; } }, inPl(act.id) ? '✓ 오늘 수업에 담김' : '＋ 오늘 수업에 담기');
    const gList = M.gradeUnits(u.grade), nextU = gList[gList.indexOf(u) + 1];
    document.body.style.setProperty('--ac0', ar.color); document.body.style.setProperty('--acd', ar.deep);
    const under = [concept, wordRow(act), idx === list.length - 1 || idx === 0 ? storyBox(u) : null].filter(Boolean);
    const main = h('section', { class: 'main', style: { '--ac': ar.color } },
      h('div', { class: 'ahead' },
        h('div', { class: 'ameta' },
          h('span', { class: 'kbadge', style: { '--kc': M.kinds[act.kind].color } }, M.icon(act.kind), M.kinds[act.kind].label),
          h('span', { class: 'asec' }, u.secs[act.sec]),
          act.real ? h('span', { class: 'arl' }, '실생활') : null,
          act.page ? h('span', { class: 'apg' }, '교과서 ' + act.page + '쪽') : null,
          together ? null : again,
          h('button', { class: 'btn sm', title: '목차와 메뉴를 숨기고 활동만 크게 보기 (Z)', onclick: () => focusMode(true) }, M.icon('focus'), '집중 화면'),
          plBtn),
        h('h1', { class: 'atitle', html: act.title })),
      scene, stage, under.length ? h('div', { class: 'under' }, under) : null,
      h('div', { class: 'anav' },
        idx > 0 ? h('a', { class: 'btn', href: hrefOf(list[idx - 1].id), html: '◀ ' + list[idx - 1].title }) : h('span'),
        idx < list.length - 1 ? h('a', { class: 'btn primary', href: hrefOf(list[idx + 1].id), html: list[idx + 1].title + ' ▶' })
          : (nextU ? h('a', { class: 'btn primary', href: '#/' + nextU.id }, '다음 단원으로 ▶') : h('span'))));
    M.clear(app).append(h('div', { class: 'unit' }, nav, h('button', { class: 'side-fold', 'aria-label': '활동 목록 접기', title: '활동 목록을 접고 활동을 크게 보기', onclick: () => sideMin(true) }, '◀ 접기'), h('button', { class: 'side-open', 'aria-label': '활동 목록 펼치기', onclick: () => sideMin(false) }, '목록 ▶'), h('div', { class: 'nav-dim' }), main));
    renderPlBar();
    if (locked) stage.append(lockPane(act)); else start();
    M.cover && M.cover(u, ar);
    try { M.onAct && M.onAct(act, main); } catch (e) { console.error(e); }
  }

  /* 활동 아래: 이 소단원의 용어(누르면 뜻), 단원 첫 활동과 끝 활동에는 수학 이야기 */
  function wordRow(act) {
    if (!M.wordsOf || !M.openWord) return null; let ws = []; try { ws = M.wordsOf(act.id) || []; } catch (e) { console.error(e); } if (!ws.length) return null;
    return h('div', { class: 'wrow', role: 'group', 'aria-label': '이 소단원의 용어' }, h('b', null, '교과서 용어'), ws.slice(0, 14).map((w) => h('button', { class: 'wchip', onclick: () => M.openWord(w.t) }, w.t)));
  }
  function storyBox(u) {
    if (!M.storyCard) return null; let c = null; try { c = M.storyCard(u.id, { head: false }); } catch (e) { console.error(e); } if (!c) return null;
    return h('details', { class: 'concept story-d' }, h('summary', null, h('span', null, '수학 이야기와 진로'), h('small', null, '1분이면 읽어요')), h('div', { class: 'cbody' }, c));
  }

  /* 휴대폰으로 함께 하는 활동은 선생님이 연다 */
  function lockPane(act) {
    const snow = act.kind === 'team', on = M.learn && M.learn.on;
    return h('div', { class: 't-lock' },
      h('h2', null, '선생님이 여는 활동이에요'),
      h('p', null, '선생님이 활동을 열면 화면에 QR과 코드 4자리가 나와요. 휴대폰으로 그 코드를 넣고 함께 해요.'),
      h('div', { class: 't-lock-b' }, h('a', { class: 'btn primary lg', href: snow ? '#/play/snow' : '#/play/live' }, '코드 넣고 참가하기'),
        M.learn && (on || !M.learn.ready) ? h('button', { class: 'btn lg', onclick: () => M.learn.open('login', 'teacher') }, '선생님 로그인') : null),
      M.learn && M.learn.ready && !on ? h('p', { class: 't-lock-s' }, '지금은 로그인 서버에 연결할 수 없어요. 선생님은 인터넷 연결을 확인한 뒤 새로 고쳐 주세요.') : null,
      act.concept ? h('p', { class: 't-lock-s' }, '아래 "개념 정리"는 지금도 볼 수 있어요.') : null);
  }

  M.route = route;
  /* 화면 전환: 다음 활동은 종이를 넘기듯, 다른 곳으로는 살짝 떠오르며 바뀐다. 눈싸움·휴대폰 참여 화면과 움직임 줄이기에서는 바로 바꾼다 */
  const place = (x) => { const p = String(x || '').replace(/^.*#\/?/, '').split('/').filter(Boolean); return { u: p[0] || '', a: p[1] || '', i: p[1] && M.acts[p[1]] && M.acts[p[1]].unit === p[0] ? actsOf(p[0]).indexOf(M.acts[p[1]]) : -1 }; };
  window.addEventListener('hashchange', (e) => {
    const quiet = !M.art || M.art.quiet() || !document.startViewTransition || document.hidden || /#\/play\//.test(location.hash) || document.body.classList.contains('play-mode') || document.querySelector('dialog[open]');
    if (quiet) return route();
    const a = place(e.oldURL), b = place(location.hash), de = document.documentElement;
    de.dataset.nav = a.u && a.u === b.u && a.i >= 0 && b.i >= 0 && a.i !== b.i ? (b.i > a.i ? 'next' : 'prev') : 'up'; de.classList.add('vt');
    let t; try { t = document.startViewTransition(() => { route(); }); } catch (err) { de.classList.remove('vt'); return route(); }
    const mine = (de._vt = {}); const end = () => { if (de._vt === mine) de.classList.remove('vt'); }; t.finished.then(end, end); t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {});
    if (de.dataset.nav === 'next') flyBy();
  });
  /* 종이비행기가 휙 지나간다 */
  function flyBy() { const p = h('div', { class: 'fly-by', 'aria-hidden': 'true' }); document.body.append(p); const W = innerWidth, y = innerHeight * .34; const an = p.animate([{ translate: '-80px ' + (y + 90) + 'px', rotate: '-8deg' }, { translate: W * .45 + 'px ' + (y - 30) + 'px', rotate: '-14deg', offset: .5 }, { translate: W + 80 + 'px ' + (y - 150) + 'px', rotate: '-20deg' }], { duration: 760, easing: 'cubic-bezier(.4,.1,.6,.9)' }); an.finished.then(() => p.remove(), () => p.remove()); }
  route();

  /* ---------- 오프라인 사용 (서비스 워커) ---------- */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
