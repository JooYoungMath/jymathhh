/* 대단원 활동지: 한 단원의 활동을 A4에 모아 인쇄한다. 활동 하나가 가로 한 칸이고 왼쪽은 개념, 오른쪽은 생각 쓰기
   학생용은 핵심이 빈칸이고 생각 쓰기 줄이 있다. 교사용은 같은 자리에 정답과 모범 답이 빨갛게 나온다(선생님 로그인).
   빈칸과 질문은 js/ws.js의 M.ws[활동 id] = { b: [개념 글에서 비울 조각], q: 질문, n: 줄 수, a: 모범 답 }
   조각은 화면 글 그대로 쓴다. 분수 {a/b}, 근호 √a √(ab), 위첨자 ^2, 같은 조각의 두 번째는 "조각#2" */
(() => {
  const { h } = M, MM = 96 / 25.4;
  const KIND = [['', '모든 활동'], ['real', '실생활만'], ['base', '실생활 빼고']];
  const listOf = (uid, f) => Object.values(M.acts).filter((a) => a.unit === uid && a.kind !== 'quiz' && a.concept && (!f || (f === 'real') === !!a.real))
    .map((a, i) => [a, i]).sort(([a, i], [b, j]) => a.sec - b.sec || (a.order || 0) - (b.order || 0) || (a.page || 0) - (b.page || 0) || i - j).map(([a]) => a);

  /* 수식이 괄호 안이나 부호 뒤에서 끊기지 않게 한다 */
  const NB = '\u00a0', tie = (root) => { const w = document.createTreeWalker(root, 4), T = []; while (w.nextNode()) T.push(w.currentNode); T.forEach((t) => { t.data = t.data.replace(/\s+/g, ' ').replace(/([=≠≈<>≤≥+−×÷→:·]) (?=[^가-힣])/g, '$1' + NB).replace(/\(([^()가-힣]{1,26})\)/g, (m) => m.replace(/ /g, NB)).replace(/([\w²³)+−])(?=\()/g, '$1\u2060').replace(/([)°])(?=[가-힣])/g, '$1\u2060').replace(/\b(sin|cos|tan) (?=\S)/g, '$1' + NB).replace(/(^|[\s\u00a0(])([^\s\u00a0가-힣]{1,3}) (?=[=≤≥<>≠≈])/g, '$1$2' + NB).replace(/ (?=(cm|mm|km|m|kg|g|L|mL|GB|MB|원|명|개|번|쪽)(?![a-z]))/g, (m, u, i, s) => (/\d/.test(s[i - 1] || '') ? NB : m)); });
    /* 근호와 분수는 앞의 부호, 뒤의 조사와 한 덩이로 */
    const M1 = (n) => n && n.nodeType === 1 && /^(mx|fr)$/.test(n.className), seen = new Set();
    [...root.querySelectorAll('.mx, .fr')].forEach((e) => { if (seen.has(e) || e.parentNode.closest('.mx, .fr')) return; const g = document.createElement('span'); g.className = 'nb'; e.before(g); const p = g.previousSibling;
      if (p && p.nodeType === 3) { const m = /(?:[=≠≈<>≤≥+−×÷→:][\s\u00a0])?[^\s가-힣,]{0,9}$/.exec(p.data); if (m && m[0]) { p.data = p.data.slice(0, m.index); g.append(m[0]); } }
      let n = e; for (;;) { g.append(n); seen.add(n); n = g.nextSibling; if (M1(n)) continue; if (n && n.nodeType === 3) { const m = /^[^\s\u00a0=≠≈<>≤≥+−×÷→]{1,2}/.exec(n.data); if (m) { n.data = n.data.slice(m[0].length); g.append(m[0]); if (!n.data && M1(n.nextSibling)) { const z = n.nextSibling; n.remove(); n = z; continue; } } } break; } });
    return root; };
  /* ---------- 빈칸 ---------- 개념 글을 한 줄 글로 풀어 조각의 자리를 찾는다 (분수, 근호, 위첨자는 통째로 한 덩이) */
  const ser = (root) => { let o = '',U=[];const put=(t,n,a,b)=>{for(const c of t){o+=c;U.push([n,a,b]);}};const walk=(n)=>{if(n.nodeType===3){for(let i=0;i<n.data.length;i++){const c=/\s/.test(n.data[i])?' ':n.data[i];if(c==='\u2060')continue;if(c===' '&&(o.endsWith(' ')||o.endsWith('\n')||!o))continue;o+=c;U.push([n,i,i+1]);}return;}if(n.nodeType!==1)return;const c=n.classList;if(c.contains('fr')){const k=[...n.children].map(e=>flat(e));put('{'+k.join('/')+'}',n);return;}if(c.contains('rad')){const ri=n.querySelector('.ri');const t=flat(ri);put('√'+(t.length>1?'('+t+')':t),n);return;}if(n.tagName==='SUP'){put('^'+n.textContent,n);return;}for(const e of n.childNodes)walk(e);if(/^(P|LI|TR|DIV|TD|TH)$/.test(n.tagName)&&!o.endsWith('\n'))put(/T[DH]/.test(n.tagName)?' | ':'\n',n);};const flat=(e)=>{const so=o,su=U;o='';U=[];for(const x of e.childNodes)walk(x);const t=o.trim();o=so;U=su;return t;};walk(root);return {t:o,U};};
  const NO = '①②③④⑤⑥⑦⑧⑨';
  const holes = (x, L) => {
    const { t, U } = ser(x), at = []; (L || []).forEach((raw) => { const m = /^(.*?)(?:#(\d+))?$/.exec(raw); let i = -1; for (let j = 0; j < (+m[2] || 1); j++) i = t.indexOf(m[1], i + 1); if (i >= 0) at.push([i, i + m[1].length, m[1]]); });
    at.sort((a, b) => a[0] - b[0]).map((v, k) => [...v, k]).reverse().forEach(([i, j, w, k]) => {
      const a = U[i], z = U[j - 1], r = document.createRange(); a[1] == null ? r.setStartBefore(a[0]) : r.setStart(a[0], a[1]); z[1] == null ? r.setEndAfter(z[0]) : r.setEnd(z[0], z[2]);
      const len = [...w.replace(/\{([^{}]*)\/([^{}]*)\}/g, (_, p, q) => (p.length > q.length ? p : q)).replace(/[()^]/g, '')].reduce((s, c) => s + (/[가-힣]/.test(c) ? 1 : c === ' ' ? .35 : .64), 0), inn = r.extractContents();
      r.insertNode(h('span', { class: inn.querySelector && inn.querySelector('.fr') ? 'bk hi' : 'bk', style: { width: Math.min(19, Math.max(4.6, len * 1.45 + 2.2)).toFixed(1) + 'em' } }, h('i', null, NO[k] || ''), h('span', { class: 'bk-a' }, inn)));
    });
  };
  /* 질문과 모범 답의 {a/b} √( ) ^2 를 수식으로 */
  const math = (t) => {
    let i = 0; const esc = (c) => (c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c);
    const run = (end) => { let o = ''; while (i < t.length && !end.includes(t[i])) { const c = t[i++]; if (c === '{') { const a = run('/'); i++; const b = run('}'); i++; o += M.fr(a, b); } else if (c === '√') { if (t[i] === '(') { i++; const a = run(')'); i++; o += M.r(a); } else o += M.r(esc(t[i++] || '')); } else if (c === '(') { o += '(' + run(')') + ')'; i++; } else if (c === '^') { const m = /^(\d+|[a-z])/.exec(t.slice(i)); if (m) { i += m[0].length; o += '<sup>' + m[0] + '</sup>'; } } else o += esc(c); } return o; };
    return run('');
  };
  const card = (a, n) => { const c = card0(a, n), w = (M.ws || {})[a.id]; if (!w) return tie(c); tie(c); const x = c.querySelector('.sht-x'), g = h('div', { class: 'sht-2' }); holes(x, w.b); x.before(g); g.append(x);
    g.append(h('div', { class: 'sht-w1' }, tie(h('p', { class: 'sht-qq' }, h('b', null, '생각 쓰기'), h('span', { html: math(w.q) }))), h('div', { class: 'sht-ln', style: { '--n': (w.n || 1) + 1 } }, tie(h('p', { html: math(w.a) }))))); return c; };
  const card0 = (a, n) => h('article', { class: 'sht-c' + (a.real ? ' sht-r' : '') },
    h('h3', null, h('span', { class: 'sht-n' }, String(n)), h('span', { class: 'sht-t', html: a.title }), a.real ? h('em', null, '실생활') : null),
    h('div', { class: 'sht-x', html: /<(p|ul|ol|div|table)\b/.test(a.concept) ? a.concept : '<p>' + a.concept + '</p>' }));
  const head = (u, T) => h('header', { class: 'sht-h' },
    h('span', { class: 'sht-pic' }, h('img', { src: 'assets/unit/' + u.id + '.webp', alt: '' })),
    h('div', { class: 'sht-hd' }, h('small', null, '중학교 ' + u.grade + '학년 수학 · 교과서 ' + u.pages), h('h1', null, h('i', null, u.no), h('span', null, u.title)), h('p', null, T ? '빨간 글씨가 정답이에요. 생각 쓰기는 모범 답이니 뜻이 통하면 맞아요.' : '활동에서 알게 된 핵심을 빈칸에 쓰고, 생각을 문장으로 적어요.')),
    T ? h('div', { class: 'sht-id sht-tb' }, h('strong', null, '교사용'), h('small', null, '정답과 모범 답')) : h('div', { class: 'sht-id' }, h('span', null, h('b', null, '반'), h('b', null, '번호')), h('span', null, h('b', null, '이름'))));
  const page = (u, first, T) => { const b = h('div', { class: 'sht-b' }), l = h('div', { class: 'sht-l' }); b.append(l); const no = h('b');
    const el = h('section', { class: 'sht-p' + (first ? ' first' : '') }, first ? head(u, T) : h('header', { class: 'sht-s' }, h('b', null, h('i', null, u.no), u.title), h('span', null, '중학교 ' + u.grade + '학년 수학' + (T ? ' · 교사용 (정답)' : ''))), b, h('footer', null, h('span', null, '주영쌤, 매쓰 주세요 · jymath.site'), no)); return { el, b, l, no }; };

  const zf = () => 1; /* 만들 때는 확대 비율이 1이다 */
  function build(host, u, f, pt, T) {
    M.clear(host); host.classList.toggle('tea', !!T); host.style.setProperty('--pt', pt + 'pt'); const L = listOf(u.id, f); if (!L.length) return { n: 0, pages: 0, last: 1 };
    const G = 3.2 * MM, tmp = page(u, true, T); host.append(tmp.el); let sec = -1;
    const bl = L.map((a, i) => { const k = h('div', { class: 'sht-k' }); if (a.sec !== sec) { sec = a.sec; k.append(h('h2', null, h('span', null, u.secs[sec]))); } k.append(card(a, i + 1)); if (M.unifySup) M.unifySup(k); tmp.l.append(k); return k; });
    const hs = bl.map((k) => k.getBoundingClientRect().height); bl.forEach((k) => k.remove()); tmp.el.remove();
    const sum = (a, b) => { let t = 0; for (let i = a; i < b; i++) t += hs[i] + (i > a ? G : 0); return t; };
    const P = []; let i = 0, last = 1;
    while (i < bl.length) {
      const p = page(u, !P.length, T); host.append(h('div', { class: 'sht-f' }, p.el)); P.push(p); const H = p.b.getBoundingClientRect().height - 4.5 * MM /* 인쇄기마다 줄이 조금 달라질 여유 */, s = i;
      i++; while (i < bl.length && sum(s, i + 1) <= H) i++; p.l.append(...bl.slice(s, i)); let left = H - sum(s, i);
      if (i >= bl.length) last = 1 - left / H;
      if (i >= bl.length && left > 34 * MM) { p.b.classList.add('end'); p.el.insertBefore(h('div', { class: 'sht-m' }, h('b', null, '나만의 정리'), h('i')), p.el.lastChild); }
      else { /* 남는 자리는 쓰는 줄로 돌린다 */ const L = 7 * MM, C = [...p.l.querySelectorAll('.sht-ln')]; let n = Math.min(C.length * 4, Math.floor(left / L)); for (let k = 0; n > 0; n--, k++) { const e = C[k % C.length]; e.style.minHeight = (e.getBoundingClientRect().height / zf() + L) + 'px'; } left = H - p.l.getBoundingClientRect().height / zf(); if (i - s > 1 && left > 0) p.l.style.gap = Math.min(G * 1.7, G + left / (i - s - 1)) + 'px'; }
    }
    /* 개념 글이 짧아 왼쪽이 비면 그림이나 식을 그리는 칸으로 쓴다 */
    P.forEach((p) => p.l.querySelectorAll('.sht-x').forEach((x) => { const z = zf(), r = document.createRange(); r.selectNodeContents(x); const free = (x.getBoundingClientRect().bottom - r.getBoundingClientRect().bottom) / z; if (free > 21 * MM) x.append(h('div', { class: 'sht-dr', style: { height: (free - 4.5 * MM) + 'px' } }, '그림이나 식으로 나타내기')); }));
    P.forEach((p, k) => { p.no.textContent = (k + 1) + ' / ' + P.length; });
    return { n: L.length, pages: P.length, last };
  }
  /* 마지막 쪽에 조금만 넘치면 글자를 살짝 줄여 한 쪽을 아낀다 */
  function fit(host, u, f, T) { const r = build(host, u, f, 10.4, T); if (r.pages > 1 && r.last < .34) for (const pt of [10.1, 9.8]) { const q = build(host, u, f, pt, T); if (q.pages < r.pages) return q; } return r.pages > 1 && r.last < .34 ? build(host, u, f, 10.4, T) : r; }
  let wsP = null; const loadWs = () => (M.ws ? Promise.resolve() : (wsP = wsP || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/ws.js?v=31'; s.onload = ok; s.onerror = () => { wsP = null; s.remove(); no(new Error('ws')); }; document.head.append(s); })));

  M.unitSheet = (uid, tea) => {
    if (document.getElementById('sht')) return; const back = document.activeElement; let T = !!tea && M.isTeacher(), f = '', u = M.units.find((x) => x.id === uid) || M.units.find((x) => x.grade === M.grade) || M.units[0], tick = 0;
    const host = h('div', { class: 'sht-v' }), info = h('span', { class: 'sht-i', role: 'status' }), pst = h('style', null, '@page { size: A4; margin: 0; }');
    const sel = h('select', { 'aria-label': '단원 고르기', onchange: () => { u = M.units.find((x) => x.id === sel.value); draw(); } }, [1, 2, 3].map((g) => h('optgroup', { label: g + '학년' }, M.units.filter((x) => x.grade === g).map((x) => h('option', { value: x.id }, g + '학년 ' + x.no + '. ' + x.title))))); sel.value = u.id;
    const seg = h('span', { class: 'sht-g', role: 'group', 'aria-label': '넣을 활동' }); const chips = () => { M.clear(seg); KIND.forEach(([k, t]) => seg.append(h('button', { 'aria-pressed': String(f === k), onclick: () => { f = k; chips(); draw(); seg.children[KIND.findIndex((x) => x[0] === k)].focus(); } }, t))); };
    const md = h('span', { class: 'sht-g', role: 'group', 'aria-label': '누가 쓸 활동지인가요?' }), lock = h('div', { class: 'sht-lk', role: 'status', hidden: true });
    const mode = () => { M.clear(md); [[false, '학생용'], [true, '교사용 (정답)']].forEach(([v, t]) => md.append(h('button', { 'aria-pressed': String(T === v), onclick: () => { if (v && !M.isTeacher()) return ask(); lock.hidden = true; if (T === v) return; T = v; mode(); draw(true); md.children[+v].focus(); } }, t))); };
    const ask = () => { M.clear(lock).append(h('span', null, '교사용에는 정답이 있어서 선생님 계정으로 로그인해야 열려요.'), M.learn && M.learn.open ? h('button', { onclick: () => { const id = u.id; close(); M.learn.open('login', 'teacher'); let n = 0; const w = setInterval(() => { if (M.isTeacher() && !document.querySelector('dialog[open], .lm-modal')) { clearInterval(w); M.unitSheet(id, true); } else if (n++ > 600) clearInterval(w); }, 500); } }, '선생님 로그인') : null); lock.hidden = false; };
    const go = h('button', { class: 'sht-go', onclick: () => window.print() }, M.icon('print'), '인쇄하기'), x = h('button', { class: 'sht-q', 'aria-label': '닫기', onclick: () => close() }, '✕');
    const box = h('div', { id: 'sht', 'data-nk': '1', role: 'dialog', 'aria-modal': 'true', 'aria-label': '단원 활동지' }, h('div', { class: 'sht-bar' }, h('strong', null, '단원 활동지'), sel, md, seg, info, go, x), lock, h('div', { class: 'sht-w' }, host));
    const zoom = () => { const w = innerWidth, W = 210 * MM; host.style.setProperty('--z', Math.min(1, w > 1000 ? (w - 90) / (2 * W + 26) : (w - 28) / W).toFixed(3)); };
    const name = document.title;
    async function draw(stay) { const t = ++tick; info.textContent = '만드는 중이에요'; go.disabled = true; const top = stay ? box.lastChild.scrollTop : 0; try { await loadWs(); } catch (e) { if (t === tick) info.textContent = '활동지 자료를 읽지 못했어요. 인터넷을 확인하고 다시 열어 주세요.'; return; } if (t !== tick) return; host.style.setProperty('--z', 1); try { await Promise.all([document.fonts.load('400 20px Jua', '가Ⅰ'), document.fonts.load('400 14px NanumSquareRound', '가'), document.fonts.load('800 14px NanumSquareRound', '가')]); } catch (e) { /* 글꼴이 없으면 기본 글꼴로 */ } if (t !== tick || !box.isConnected) return;
      const r = fit(host, u, f, T); zoom(); box.lastChild.scrollTop = top; document.title = u.grade + '학년 ' + u.no + '. ' + u.title + ' 활동지 (' + (T ? '교사용' : '학생용') + ')'; info.textContent = r.n ? '활동 ' + r.n + '개 · A4 ' + r.pages + '쪽' : '넣을 활동이 없어요'; go.disabled = !r.n; const im = host.querySelector('img'); if (im && im.decode) im.decode().catch(() => {}); }
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Tab') { const F = [...box.querySelectorAll('select,button:not([disabled])')], a = F[0], z = F[F.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
    const close = () => { tick++; if (/활동지 \((교사용|학생용)\)$/.test(document.title)) document.title = name; box.remove(); pst.remove(); document.body.classList.remove('sht-on'); removeEventListener('keydown', key, true); removeEventListener('resize', zoom); removeEventListener('hashchange', close); if (back && back.isConnected) back.focus(); };
    document.head.append(pst); document.body.append(box); document.body.classList.add('sht-on'); addEventListener('keydown', key, true); addEventListener('resize', zoom); addEventListener('hashchange', close); chips(); mode(); sel.focus(); draw();
  };

  M.addCss('sheet', `
html:has(body.sht-on), body.sht-on { overflow: hidden; }
#sht { position: fixed; inset: 0; z-index: 80; background: #dcebf7; display: flex; flex-direction: column; color: #10243a; }
.sht-bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 12px 20px; background: #fff; box-shadow: 0 3px 14px rgba(8,70,130,.18); position: relative; z-index: 1; font-size: 1rem; }
.sht-bar strong { font-family: var(--title); font-weight: 400; font-size: 1.45rem; color: #0a63b8; }
.sht-bar select { font: inherit; font-weight: 700; color: #10243a; background: #fff; border: 2px solid #8fc3ea; border-radius: 12px; padding: 8px 10px; max-width: 100%; }
.sht-g { display: inline-flex; background: #e6f3fd; border-radius: 999px; padding: 4px; }
.sht-g button { border: 0; background: none; border-radius: 999px; padding: 7px 14px; font-weight: 700; cursor: pointer; color: #3a546d; }
.sht-g button[aria-pressed=true] { background: #0b5cab; color: #fff; }
.sht-i { color: #3a546d; font-weight: 700; margin-right: auto; }
.sht-go { display: inline-flex; align-items: center; gap: 8px; border: 0; border-radius: 999px; padding: 10px 22px; font-weight: 800; font-size: 1.08rem; background: #ffc531; color: #2b1c00; cursor: pointer; box-shadow: 0 4px 0 #c98a18; }
.sht-go[disabled] { opacity: .5; cursor: default; }
.sht-go svg { width: 1.2em; height: 1.2em; }
.sht-q { width: 44px; height: 44px; border-radius: 50%; border: 0; background: #e6f3fd; font-size: 1.1rem; cursor: pointer; }
#sht :is(button,select):focus-visible { outline: 3px solid #d9480f; outline-offset: 2px; }
.sht-w { flex: 1; overflow: auto; padding: 24px 14px 40px; }
.sht-v { display: flex; flex-wrap: wrap; gap: 22px; justify-content: center; }
.sht-f { width: calc(210mm * var(--z, 1)); height: calc(296.6mm * var(--z, 1)); flex: none; }
.sht-f .sht-p { transform: scale(var(--z, 1)); transform-origin: 0 0; }
.sht-p { width: 210mm; height: 296.6mm; flex: none; box-sizing: border-box; padding: 11mm 12mm 8mm; background: #fff; box-shadow: 0 6px 22px rgba(8,50,90,.22); display: flex; flex-direction: column; overflow: hidden; font-family: var(--sans); font-size: var(--pt, 10.4pt); line-height: 1.62; color: #14202c; word-break: keep-all; overflow-wrap: break-word; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.sht-p * { box-sizing: border-box; }
.sht-h { display: flex; align-items: center; gap: 5mm; padding: 3.4mm 4.5mm; margin-bottom: 5mm; border-radius: 5mm; background: #e4f3ff; border: .5mm solid #7dbdec; }
.sht-pic { width: 27mm; height: 21mm; border-radius: 3.4mm; overflow: hidden; flex: none; border: .6mm solid #fff; background: #fff; }
.sht-pic img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sht-hd { flex: 1; min-width: 0; }
.sht-hd small { display: block; font-size: 9pt; font-weight: 700; color: #0a5aa6; line-height: 1.3; }
.sht-hd h1 { display: flex; align-items: center; margin: 1.2mm 0 1mm; font-family: var(--title); font-weight: 400; font-size: 21pt; line-height: 1.16; color: #0c2f52; letter-spacing: 0; text-shadow: none; -webkit-text-stroke: 0; }
.sht-hd h1 i, .sht-s i { flex: none; font-style: normal; font-family: Georgia, 'Times New Roman', serif; font-weight: 700; color: #fff; background: #0b5cab; border-radius: 1.8mm; text-align: center; }
.sht-hd h1 i { min-width: 10mm; height: 9.4mm; line-height: 9.4mm; padding: 0 1.4mm; font-size: 15pt; margin-right: 2.8mm; }
.sht-s i { display: inline-block; min-width: 6.4mm; padding: 0 1mm; font-size: 9.5pt; line-height: 5.6mm; border-radius: 1.2mm; margin-right: 2mm; vertical-align: .3mm; }
.sht-hd p { margin: 0; font-size: 9pt; color: #35506a; line-height: 1.35; }
.sht-id { flex: none; width: 47mm; display: grid; gap: 1.6mm; font-size: 9pt; }
.sht-id span { display: flex; gap: 1.6mm; }
.sht-id b { flex: 1; height: 9mm; background: #fff; border: .3mm solid #7dbdec; border-radius: 2mm; padding: 1mm 1.8mm; font-size: 8pt; line-height: 1.2; color: #0a5aa6; }
.sht-s { display: flex; justify-content: space-between; align-items: baseline; border-bottom: .6mm solid #2b8fdc; padding-bottom: 1.4mm; margin-bottom: 4.5mm; font-size: 9pt; color: #35506a; }
.sht-s b { font-family: var(--title); font-weight: 400; font-size: 12.5pt; color: #0c2f52; }
.sht-b { flex: 1; min-height: 0; }
.sht-b.end { flex: none; }
.sht-l { display: flex; flex-direction: column; gap: 3.2mm; min-width: 0; }
.sht-k { display: flow-root; break-inside: avoid; }
.sht-k h2 { margin: 0 0 2.2mm; font-size: 1em; line-height: 1.3; display: flex; align-items: center; gap: 2mm; }
.sht-k h2 span { background: #0b5cab; color: #fff; border-radius: 99mm; padding: 1mm 3.6mm; font-weight: 800; font-size: 1.02em; }
.sht-k h2::after { content: ''; flex: 1; border-top: .4mm dashed #7dbdec; }
.sht-c { border: .35mm solid #b5d7ef; border-radius: 3mm; padding: 2.6mm 3.4mm 2.8mm; background: #fff; }
.sht-c h3 { margin: 0 0 1.5mm; padding-bottom: 1.4mm; border-bottom: .3mm solid #dcebf6; display: flex; align-items: flex-start; gap: 2mm; font-size: 1.1em; line-height: 1.4; font-weight: 800; color: #0c2f52; }
.sht-n { flex: none; min-width: 5.6mm; height: 5.6mm; border-radius: 99mm; background: #d6ecfd; color: #0a4f93; font-size: .82em; line-height: 5.6mm; text-align: center; }
.sht-t { flex: 1; min-width: 0; }
.sht-c em { flex: none; font-style: normal; font-size: .72em; font-weight: 800; color: #5c4100; background: #ffe48a; border: .25mm solid #dbab2b; border-radius: 99mm; padding: .1mm 1.8mm; margin-top: .4mm; line-height: 1.5; }
.sht-c .nb { white-space: nowrap; }
.sht-c .rad:has(.fr) { vertical-align: middle; } .sht-c .rad:has(.fr) .rs { display: inline-block; transform: scaleY(1.75); transform-origin: 50% 8%; }
.sht-x p { margin: 0 0 1.1mm; }
.sht-x > :last-child { margin-bottom: 0; }
.sht-x ul, .sht-x ol { margin: 0 0 1.1mm; padding: 0; list-style: none; }
.sht-x li { position: relative; padding-left: 3.6mm; margin: 0 0 .9mm; }
.sht-x li::before { content: ''; position: absolute; left: .3mm; top: .62em; width: 1.5mm; height: 1.5mm; border-radius: 50%; background: #2b8fdc; }
.sht-x ol { counter-reset: n; } .sht-x ol li { counter-increment: n; padding-left: 5mm; }
.sht-x ol li::before { content: counter(n) '.'; top: 0; width: auto; height: auto; background: none; color: #0b6fc6; font-weight: 800; }
.sht-x b { font-weight: 800; color: #0a4f93; }
.sht-x .eq { font-size: 1.04em; font-weight: 800; text-align: center; background: #f1f8fe; border-radius: 2mm; padding: 1.2mm 2mm; color: #0c2f52; line-height: 1.6; }
.sht-x .tbl { width: 100%; font-size: .96em; box-shadow: none; border-radius: 0; margin: 1mm 0; }
.sht-x .tbl th, .sht-x .tbl td { padding: .8mm 1.4mm; border: .3mm solid #9cc7e6; }
.sht-lk { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 16px; padding: 12px 20px; background: #fff4d2; border-bottom: 2px solid #efc255; font-weight: 700; color: #4a3500; } .sht-lk[hidden] { display: none; }
.sht-lk button { border: 0; border-radius: 999px; padding: 9px 18px; font-weight: 800; background: #0b5cab; color: #fff; cursor: pointer; }
.sht-2 { display: grid; grid-template-columns: minmax(0, 1.34fr) minmax(0, 1fr); gap: 4.4mm; } .sht-x { line-height: 1.9; }
.bk { display: inline-block; position: relative; height: 1.62em; line-height: 1.62em; margin: 0 .16em; border-bottom: .4mm solid #2b6ea6; background: #f3f9fe; border-radius: 1mm 1mm 0 0; text-align: center; white-space: nowrap; vertical-align: baseline; text-indent: 0; }
.sht-dr { box-sizing: border-box; margin-top: 3mm; border: .3mm dashed #a9cfea; border-radius: 2mm; padding: .6mm 2mm; font-size: .82em; line-height: 1.6; color: #4d6f8c; } .bk.hi { height: 2.5em; line-height: 2.3em; vertical-align: middle; } .bk > i { position: absolute; left: .18em; top: 0; font-style: normal; font-weight: 400; font-size: .82em; line-height: 1.5; color: #2b7fc4; }
.bk::after { content: '\\200b'; } .bk-a { visibility: hidden; } .sht-v:not(.tea) .bk-a { display: none; }
.tea .bk-a { visibility: visible; padding-left: 1em; } .tea .bk-a, .tea .bk-a b { color: #cf1f2e; font-weight: 800; }
.sht-w1 { display: flex; flex-direction: column; padding-left: 4.4mm; border-left: .3mm dashed #a9cfea; }
.sht-qq { margin: 0; line-height: 1.55; } .sht-qq b { display: inline-block; margin-right: 1.6mm; padding: 0 2mm; border-radius: 1.4mm; background: #0b5cab; color: #fff; font-size: .84em; font-weight: 800; line-height: 1.6; }
.sht-ln { flex: 1 0 auto; min-height: calc(var(--n) * 7mm); margin-top: .8mm; background: linear-gradient(to top, #9dbdd6 .35mm, transparent .35mm) 0 0 / 100% 7mm; overflow: hidden; }
.sht-ln p { display: none; } .tea .sht-ln { background: #fff5f5; border-left: .8mm solid #e4606b; display: flex; align-items: center; border-radius: 0 2mm 2mm 0; } .tea .sht-ln p { display: block; margin: 0; padding: 0 2.4mm; font-size: .92em; line-height: 1.5; font-weight: 700; color: #b91826; }
.sht-tb { background: #cf1f2e; color: #fff; border-radius: 3mm; height: 19.6mm; place-content: center; text-align: center; gap: .6mm; } .sht-tb strong { font-family: var(--title); font-weight: 400; font-size: 17pt; line-height: 1.2; } .sht-tb small { font-size: 9pt; font-weight: 700; line-height: 1.3; }
.sht-m { flex: 1; min-height: 0; margin-top: 5mm; border: .4mm dashed #7dbdec; border-radius: 4mm; padding: 2.6mm 4mm 4mm; display: flex; flex-direction: column; overflow: hidden; }
.sht-m b { font-family: var(--title); font-weight: 400; font-size: 12pt; color: #0a5aa6; line-height: 1.3; margin-bottom: 1mm; }
.sht-m i { flex: 1; background: repeating-linear-gradient(#fff 0 8.7mm, #c3d9ea 8.7mm 9mm); }
.sht-p footer { margin-top: auto; padding-top: 2.6mm; display: flex; justify-content: space-between; font-size: 8.4pt; line-height: 1.3; color: #4a6580; }
.sht-p footer b { color: #0a5aa6; }
@media (max-width: 700px) { .sht-bar { padding: 10px 12px; gap: 8px; } .sht-bar strong { flex: 1; order: -2; } .sht-q { order: -1; } .sht-bar select { flex: 1 1 100%; } .sht-g button { padding: 7px 10px; } .sht-go { margin-left: auto; } .sht-w { padding: 14px; } .sht-v { gap: 16px; } }
@media print {
  html, html:has(body.sht-on), body.sht-on { height: auto !important; overflow: visible !important; background: #fff !important; margin: 0 !important; padding: 0 !important; min-height: 0 !important; }
  body.sht-on > *:not(#sht) { display: none !important; }
  #sht { position: static; display: block; background: #fff; } .sht-bar, .sht-lk { display: none !important; }
  .sht-w { overflow: visible; padding: 0; } .sht-v { display: block; }
  .sht-f { width: auto; height: auto; break-after: page; break-inside: avoid; } .sht-f:last-child { break-after: auto; } .sht-f .sht-p { transform: none; }
  .sht-p { box-shadow: none; }
}
`);
})();
