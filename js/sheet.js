/* 대단원 활동지: 한 단원의 활동 이름과 개념 정리를 A4에 두 단으로 모아 인쇄한다 */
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
  const card = (a, n) => h('article', { class: 'sht-c' + (a.real ? ' sht-r' : '') },
    h('h3', null, h('span', { class: 'sht-n' }, String(n)), h('span', { class: 'sht-t', html: a.title }), a.real ? h('em', null, '실생활') : null),
    h('div', { class: 'sht-x', html: /<(p|ul|ol|div|table)\b/.test(a.concept) ? a.concept : '<p>' + a.concept + '</p>' }));
  const head = (u) => h('header', { class: 'sht-h' },
    h('span', { class: 'sht-pic' }, h('img', { src: 'assets/unit/' + u.id + '.webp', alt: '' })),
    h('div', { class: 'sht-hd' }, h('small', null, '중학교 ' + u.grade + '학년 수학 · 교과서 ' + u.pages), h('h1', null, h('i', null, u.no), h('span', null, u.title)), h('p', null, '활동으로 만난 개념을 한눈에 정리해요')),
    h('div', { class: 'sht-id' }, h('span', null, h('b', null, '반'), h('b', null, '번호')), h('span', null, h('b', null, '이름'))));
  const page = (u, first) => { const b = h('div', { class: 'sht-b' }), l = h('div', { class: 'sht-l' }), r = h('div', { class: 'sht-l' }); b.append(l, r); const no = h('b');
    const el = h('section', { class: 'sht-p' + (first ? ' first' : '') }, first ? head(u) : h('header', { class: 'sht-s' }, h('b', null, h('i', null, u.no), u.title), h('span', null, '중학교 ' + u.grade + '학년 수학')), b, h('footer', null, h('span', null, '주영쌤, 매쓰 주세요 · jymath.site'), no)); return { el, b, l, r, no }; };

  function build(host, u, f, pt) {
    M.clear(host); host.style.setProperty('--pt', pt + 'pt'); const L = listOf(u.id, f); if (!L.length) return { n: 0, pages: 0, last: 1 };
    const G = 3.4 * MM, tmp = page(u, true); host.append(tmp.el); let sec = -1;
    const bl = L.map((a, i) => { const k = h('div', { class: 'sht-k' }); if (a.sec !== sec) { sec = a.sec; k.append(h('h2', null, h('span', null, u.secs[sec]))); } k.append(tie(card(a, i + 1))); if (M.unifySup) M.unifySup(k); tmp.l.append(k); return k; });
    const hs = bl.map((k) => k.getBoundingClientRect().height); bl.forEach((k) => k.remove()); tmp.el.remove();
    const sum = (a, b) => { let t = 0; for (let i = a; i < b; i++) t += hs[i] + (i > a ? G : 0); return t; };
    const P = []; let i = 0, last = 1;
    while (i < bl.length) {
      const p = page(u, !P.length); host.append(h('div', { class: 'sht-f' }, p.el)); P.push(p); const H = p.b.getBoundingClientRect().height - 4.5 * MM /* 인쇄기마다 줄이 조금 달라질 여유 */, s = i, cut = [];
      for (let c = 0; c < 2; c++) { let a = i; if (i < bl.length) i++; while (i < bl.length && sum(a, i + 1) <= H) i++; cut.push([a, i]); }
      if (i >= bl.length) { /* 마지막 쪽: 두 단의 높이를 맞추고 남는 자리는 쓰는 칸으로 */
        let best = null; for (let k = s + 1; k <= bl.length; k++) { const a = sum(s, k), b = sum(k, bl.length), m = Math.max(a, b); if (m <= H && (!best || m < best[1])) best = [k, m]; }
        if (best) { cut[0] = [s, best[0]]; cut[1] = [best[0], bl.length]; } const used = best ? best[1] : H; last = used / H; const left = H - used - 5 * MM;
        if (left > 30 * MM) { p.b.classList.add('end'); p.el.insertBefore(h('div', { class: 'sht-m' }, h('b', null, '나만의 정리'), h('i')), p.el.lastChild); }
        [p.l, p.r].forEach((c, q) => c.append(...bl.slice(...cut[q])));
      } else [p.l, p.r].forEach((c, q) => { const [a, b] = cut[q]; c.append(...bl.slice(a, b)); if (b - a > 1) c.style.gap = Math.min(G * 1.9, G + (H - sum(a, b)) / (b - a - 1)) + 'px'; });
    }
    P.forEach((p, k) => { p.no.textContent = (k + 1) + ' / ' + P.length; });
    return { n: L.length, pages: P.length, last };
  }
  /* 마지막 쪽에 조금만 넘치면 글자를 살짝 줄여 한 쪽을 아낀다 */
  function fit(host, u, f) { const r = build(host, u, f, 10.4); if (r.pages > 1 && r.last < .34) for (const pt of [10.1, 9.8]) { const q = build(host, u, f, pt); if (q.pages < r.pages) return q; } return r.pages > 1 && r.last < .34 ? build(host, u, f, 10.4) : r; }

  M.unitSheet = (uid) => {
    if (document.getElementById('sht')) return; const back = document.activeElement; let f = '', u = M.units.find((x) => x.id === uid) || M.units.find((x) => x.grade === M.grade) || M.units[0], tick = 0;
    const host = h('div', { class: 'sht-v' }), info = h('span', { class: 'sht-i', role: 'status' }), pst = h('style', null, '@page { size: A4; margin: 0; }');
    const sel = h('select', { 'aria-label': '단원 고르기', onchange: () => { u = M.units.find((x) => x.id === sel.value); draw(); } }, [1, 2, 3].map((g) => h('optgroup', { label: g + '학년' }, M.units.filter((x) => x.grade === g).map((x) => h('option', { value: x.id }, g + '학년 ' + x.no + '. ' + x.title))))); sel.value = u.id;
    const seg = h('span', { class: 'sht-g', role: 'group', 'aria-label': '넣을 활동' }); const chips = () => { M.clear(seg); KIND.forEach(([k, t]) => seg.append(h('button', { 'aria-pressed': String(f === k), onclick: () => { f = k; chips(); draw(); seg.children[KIND.findIndex((x) => x[0] === k)].focus(); } }, t))); };
    const go = h('button', { class: 'sht-go', onclick: () => window.print() }, M.icon('print'), '인쇄하기'), x = h('button', { class: 'sht-q', 'aria-label': '닫기', onclick: () => close() }, '✕');
    const box = h('div', { id: 'sht', 'data-nk': '1', role: 'dialog', 'aria-modal': 'true', 'aria-label': '단원 활동지' }, h('div', { class: 'sht-bar' }, h('strong', null, '단원 활동지'), sel, seg, info, go, x), h('div', { class: 'sht-w' }, host));
    const zoom = () => { const w = innerWidth, W = 210 * MM; host.style.setProperty('--z', Math.min(1, w > 1000 ? (w - 90) / (2 * W + 26) : (w - 28) / W).toFixed(3)); };
    async function draw() { const t = ++tick; info.textContent = '만드는 중이에요'; go.disabled = true; host.style.setProperty('--z', 1); try { await Promise.all([document.fonts.load('400 20px Jua', '가Ⅰ'), document.fonts.load('400 14px NanumSquareRound', '가'), document.fonts.load('800 14px NanumSquareRound', '가')]); } catch (e) { /* 글꼴이 없으면 기본 글꼴로 */ } if (t !== tick || !box.isConnected) return;
      const r = fit(host, u, f); zoom(); box.lastChild.scrollTop = 0; info.textContent = r.n ? '활동 ' + r.n + '개 · A4 ' + r.pages + '쪽' : '넣을 활동이 없어요'; go.disabled = !r.n; const im = host.querySelector('img'); if (im && im.decode) im.decode().catch(() => {}); }
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Tab') { const F = [...box.querySelectorAll('select,button:not([disabled])')], a = F[0], z = F[F.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
    const close = () => { tick++; box.remove(); pst.remove(); document.body.classList.remove('sht-on'); removeEventListener('keydown', key, true); removeEventListener('resize', zoom); removeEventListener('hashchange', close); if (back && back.isConnected) back.focus(); };
    document.head.append(pst); document.body.append(box); document.body.classList.add('sht-on'); addEventListener('keydown', key, true); addEventListener('resize', zoom); addEventListener('hashchange', close); chips(); sel.focus(); draw();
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
.sht-b { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; align-items: start; }
.sht-b.end { flex: none; }
.sht-l { display: flex; flex-direction: column; gap: 3.4mm; min-width: 0; }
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
.sht-m { flex: 1; min-height: 0; margin-top: 5mm; border: .4mm dashed #7dbdec; border-radius: 4mm; padding: 2.6mm 4mm 4mm; display: flex; flex-direction: column; overflow: hidden; }
.sht-m b { font-family: var(--title); font-weight: 400; font-size: 12pt; color: #0a5aa6; line-height: 1.3; margin-bottom: 1mm; }
.sht-m i { flex: 1; background: repeating-linear-gradient(#fff 0 8.7mm, #c3d9ea 8.7mm 9mm); }
.sht-p footer { margin-top: auto; padding-top: 2.6mm; display: flex; justify-content: space-between; font-size: 8.4pt; line-height: 1.3; color: #4a6580; }
.sht-p footer b { color: #0a5aa6; }
@media (max-width: 700px) { .sht-bar { padding: 10px 12px; gap: 8px; } .sht-bar strong { flex: 1; order: -2; } .sht-q { order: -1; } .sht-bar select { flex: 1 1 100%; } .sht-g button { padding: 7px 10px; } .sht-go { margin-left: auto; } .sht-w { padding: 14px; } .sht-v { gap: 16px; } }
@media print {
  html, html:has(body.sht-on), body.sht-on { height: auto !important; overflow: visible !important; background: #fff !important; margin: 0 !important; padding: 0 !important; min-height: 0 !important; }
  body.sht-on > *:not(#sht) { display: none !important; }
  #sht { position: static; display: block; background: #fff; } .sht-bar { display: none; }
  .sht-w { overflow: visible; padding: 0; } .sht-v { display: block; }
  .sht-f { width: auto; height: auto; break-after: page; break-inside: avoid; } .sht-f:last-child { break-after: auto; } .sht-f .sht-p { transform: none; }
  .sht-p { box-shadow: none; }
}
`);
})();
