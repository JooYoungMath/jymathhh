/* 겉모습 도우미: 단원 대표 그림, 의사 안내역, 보스, 큰 그림 맞추기
   - 그림: assets/unit/<단원>.webp, assets/doc/d1~d5.webp, assets/boss/<단원>.webp
   - 의사 이름은 DOC, 단원마다 누가 나오는지는 WHO, 보스 이름은 BOSS에서 바꾼다 */
(() => {
  const M = window.M, h = M.h, V = '?v=1';
  const DOC = { 1: '루트 쌤', 2: '파이 쌤', 3: '매쓰 쌤', 4: '엑스 쌤', 5: '세모 쌤' };
  const WHO = { g1u1: 3, g1u2: 1, g1u3: 4, g1u4: 3, g1u5: 5, g1u6: 2, g1u7: 5, g1u8: 1, g2u1: 1, g2u2: 4, g2u3: 3, g2u4: 4, g2u5: 1, g2u6: 5, g2u7: 3, g2u8: 2, u1: 1, u2: 4, u3: 3, u4: 4, u5: 5, u6: 2, u7: 3 };
  const BOSS = { g1u1: '큐브 골렘', g1u2: '뿔 설인', g1u3: '보물 상자 대왕', g1u4: '해적 문어', g1u5: '작도 기사', g1u6: '피자 괴물', g1u7: '항아리 골렘', g1u8: '막대 로봇', g2u1: '구슬 달팽이', g2u2: '종이접기 용', g2u3: '매표소 트롤', g2u4: '수탉 대왕', g2u5: '물탱크 로봇', g2u6: '세 봉우리 거인', g2u7: '그림자 유령', g2u8: '뽑기 대왕', u1: '주먹도끼 골렘', u2: '조각 타일 골렘', u3: '산가지 호랑이', u4: '분수 물방울', u5: '로봇 팔 대장', u6: '바이올린 백작', u7: '먹구름 대장' };
  const quiet = () => !M.art || M.art.quiet();
  const pic = (src, w, hh, cls, lazy) => h('img', { src: src + V, alt: '', width: w, height: hh, class: cls || '', loading: lazy ? 'lazy' : null, decoding: 'async', draggable: 'false' });

  M.unitPic = (id) => pic('assets/unit/' + id + '.webp', 600, 420, 'upic', true);
  M.bossPic = (id) => pic('assets/boss/' + id + '.webp', 380, 440, '', true);
  M.docPic = (n, cls) => pic('assets/doc/d' + n + '.webp', 350, 460, cls || '');
  M.docOf = (uid) => { const n = WHO[uid]; return n ? h('div', { class: 'doc-fig', 'aria-hidden': 'true' }, M.docPic(n), h('span', { class: 'doc-nm' }, DOC[n])) : null; };

  /* ---------- 단원 표지 ---------- 첫 화면에서 단원에 들어갈 때, 단원마다 한 번. 누르면 바로 넘어간다 */
  const covered = new Set();
  M.cover = (u, ar) => {
    if (!M.coverReady || covered.has(u.id) || quiet() || document.hidden) return; M.coverReady = false; covered.add(u.id); const n = WHO[u.id];
    const el = h('div', { class: 'cover', 'aria-hidden': 'true', style: { '--ac': ar.color, '--acd': ar.deep } }, M.unitPic(u.id), h('div', { class: 'cv-b' }, h('span', { class: 'cv-n' }, u.no), h('div', null, h('b', null, u.title), h('span', null, u.hook)), n ? M.docPic(n, 'cv-d') : null));
    el.querySelector('.upic').loading = 'eager'; let gone = false; const off = () => { if (gone) return; gone = true; el.classList.add('out'); setTimeout(() => el.remove(), 380); }; el.onclick = off; document.addEventListener('keydown', off, { once: true }); addEventListener('hashchange', off, { once: true }); document.body.append(el); setTimeout(off, 1150);
  };

  /* ---------- 보스 ----------
     sync({ n: 문제 수, hit: 직접 맞힌 수, shown: 정답을 본 문제 수, done: 모두 끝났나 }) */
  M.boss = (uid, onRetry) => {
    const name = BOSS[uid]; if (!name) return null;
    const img = pic('assets/boss/' + uid + '.webp', 380, 440, 'qb-img');
    const fx = M.s('svg', { viewBox: '0 0 200 200', class: 'qb-fx', 'aria-hidden': 'true' });
    const say = h('div', { class: 'qb-say', 'aria-hidden': 'true' }), bar = h('div', { class: 'qb-bar', 'aria-hidden': 'true' }), left = h('div', { class: 'qb-left' }), msg = h('div', { class: 'qb-msg', 'aria-live': 'polite' });
    const el = h('aside', { class: 'qboss', 'aria-label': '보스 ' + name }, h('div', { class: 'qb-fig' }, say, img, fx), h('div', { class: 'qb-info' }, h('b', { class: 'qb-name' }, name), bar, left, msg));
    let was = null, wasN = 0, turn = 0;
    const line = (t) => { say.textContent = t; if (!quiet() && say.animate) say.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'ease-out' }); };
    const sync = (o) => {
      const hp = o.n - o.hit, fresh = was === null || wasN !== o.n || o.hit < was, hit = !fresh && o.hit > was;
      if (fresh) { el.classList.remove('down'); line('덤벼라!'); }
      M.clear(bar); for (let k = 0; k < o.n; k++) bar.append(h('i', { class: k < hp ? '' : 'off' }));
      el.style.setProperty('--sc', (1 - .3 * (o.hit / o.n)).toFixed(3)); el.classList.toggle('low', hp > 0 && hp <= o.n / 3);
      left.textContent = hp > 0 ? '남은 힘 ' + hp + ' / ' + o.n : '힘이 다 떨어졌어요';
      if (hit) {
        const last = hp === 0;
        if (!quiet() && img.animate) {
          if (last) img.animate([{ transform: 'translate(0,0) rotate(0) scale(var(--sc))', filter: 'brightness(2.4)' }, { transform: 'translate(-10px,-46px) rotate(-14deg) scale(var(--sc))', filter: 'brightness(1.2)', offset: .35 }, { transform: 'translate(0,-8px) rotate(-78deg) scale(var(--sc))', filter: 'brightness(1)' }], { duration: 780, easing: 'cubic-bezier(.3,.1,.4,1)' });
          else img.animate([0, -13, 11, -8, 5, 0].map((x, k) => ({ transform: 'translateX(' + x + 'px) rotate(' + x / 3 + 'deg) scale(var(--sc))', filter: 'brightness(' + [2.6, 1.9, 1.4, 1.2, 1, 1][k] + ')' })), { duration: 420 });
          M.art.burst(fx, 100, 96, { kind: last ? 'confetti' : 'star', n: last ? 34 : 12, spread: last ? 130 : 84 });
        }
        line(last ? '내가 졌다!' : ['으악!', '아야!', '제법인데?', '이럴 수가!'][turn++ % 4]);
      }
      if (hp === 0) el.classList.add('down');
      M.clear(msg);
      if (hp === 0) msg.append(h('strong', null, '보스를 물리쳤어요!'));
      else if (o.done && o.shown) msg.append(h('span', null, '정답을 본 문제를 직접 풀면 이길 수 있어요.'), M.btn(o.shown + '문제 다시 풀기', onRetry, 'primary sm'));
      was = o.hit; wasN = o.n;
    };
    return { el, sync, miss: () => { line(['흐흐, 다시 생각해 봐!', '아직 끄떡없다!', '그 정도로는 어림없지!'][turn++ % 3]); if (!quiet() && img.animate) img.animate([{ transform: 'translateY(0) scale(var(--sc))' }, { transform: 'translateY(-14px) scale(var(--sc))' }, { transform: 'translateY(0) scale(var(--sc))' }], { duration: 300 }); } };
  };

  /* ---------- 큰 그림 맞추기 ----------
     넓은 화면에서 활동의 가장 큰 그림이 옆 설명에 눌려 작을 때, 화면 높이에 맞는 크기까지 키운다. 넘치면 원래대로 */
  let undo = [], mark = null, art = null, stage = null, mo = null;
  const seen = (e) => e.isConnected && e.getClientRects().length > 0;
  const setS = (e, k, v) => { const a = e.style.getPropertyValue(k), p = e.style.getPropertyPriority(k); undo.push(() => (a ? e.style.setProperty(k, a, p) : e.style.removeProperty(k))); e.style.setProperty(k, v, 'important'); };
  const back = () => { while (undo.length) undo.pop()(); };
  const biggest = () => { let b = null, a = 0; stage.querySelectorAll('svg').forEach((v) => { if (v.closest('button, .quiz, dialog, .no-fit')) return; const r = v.getBoundingClientRect(); if (r.width > 260 && r.height > 120 && r.width * r.height > a) { a = r.width * r.height; b = v; } }); return b; };
  const beside = (c) => { const r = c.getBoundingClientRect(); return [...c.parentElement.children].filter((x) => { if (x === c || !seen(x) || /absolute|fixed/.test(getComputedStyle(x).position)) return false; const q = x.getBoundingClientRect(); return q.width > 80 && q.height > 24 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 10 && (q.left >= r.right - 4 || q.right <= r.left + 4); }); };
  function fit() {
    back(); mark = art = null; if (!stage || !stage.isConnected || innerWidth <= 1000) return;
    art = biggest(); if (!art) return;
    let c = art, side = []; while (c !== stage) { side = beside(c); if (side.length) break; c = c.parentElement; }
    mark = c === stage ? art.parentElement : c; if (c === stage || side.length !== 1) return;
    const p = c.parentElement, ps = getComputedStyle(p), grid = /grid/.test(ps.display); if (!grid && !(/flex/.test(ps.display) && /row/.test(ps.flexDirection))) return;
    const cols = grid ? ps.gridTemplateColumns.split(' ').length : 2; if (cols !== 2) return;
    const s = side[0], v0 = art.getBoundingClientRect(), c0 = c.getBoundingClientRect(), s0 = s.getBoundingClientRect(), gap = parseFloat(ps.columnGap) || 0, first = c0.left < s0.left, ar = v0.width / v0.height;
    const top = document.body.classList.contains('focus') ? 0 : 60, room = innerHeight - top - 30, under = Math.min(110, Math.max(0, c0.height - v0.height)), pw = p.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
    const most = Math.min((room - under) * ar + (c0.width - v0.width), pw - gap - Math.max(330, Math.min(s0.width, pw * .29))); 
    for (const w of [most, (most + c0.width) / 2]) {
      if (w < c0.width + 24) return;
      for (let e = art; e !== c; e = e.parentElement) { const m = parseFloat(getComputedStyle(e).maxWidth); if (m && m < w) setS(e, 'max-width', 'none'); }
      const W = Math.floor(w) + 'px'; setS(c, 'max-width', 'none');
      if (grid) setS(p, 'grid-template-columns', first ? W + ' minmax(0, 1fr)' : 'minmax(0, 1fr) ' + W); else { setS(c, 'flex', '0 0 ' + W); setS(s, 'flex', '1 1 0'); setS(s, 'max-width', 'none'); }
      const v1 = art.getBoundingClientRect(), s1 = s.getBoundingClientRect(), c1 = c.getBoundingClientRect();
      const ok = v1.width > v0.width + 16 && beside(c).includes(s) && s.scrollWidth <= s.clientWidth + 2 && stage.scrollWidth <= stage.clientWidth + 2 && s1.height <= Math.max(s0.height + 40, c1.height + 60, room);
      if (ok) return; back();
    }
  }
  const check = () => { if (!stage || !stage.isConnected) return; if (mark && mark.isConnected && art && (art.isConnected || mark.querySelector('svg'))) return; fit(); };
  M.fitStage = (st) => { if (mo) mo.disconnect(); undo = []; stage = st; mark = art = null; if (ro) { ro.disconnect(); sw = 0; ro.observe(st); } fit(); mo = new MutationObserver(check); mo.observe(st, { childList: true, subtree: true }); st.addEventListener('click', () => setTimeout(() => { if (stage === st && art && !(art.isConnected ? seen(art) : mark && seen(mark))) fit(); }, 0)); };
  M.refit = () => { if (stage && stage.isConnected) fit(); };
  let rt = 0; const later = () => { clearTimeout(rt); rt = setTimeout(M.refit, 160); }; addEventListener('resize', later);
  let sw = 0; const ro = window.ResizeObserver ? new ResizeObserver((L) => { const w = Math.round(L[L.length - 1].contentRect.width); if (sw && Math.abs(w - sw) > 20) later(); sw = w; }) : null;
})();
