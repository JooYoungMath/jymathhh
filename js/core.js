/* 공통 도구: DOM, SVG, 수식 표기, 슬라이더, 드래그, 퀴즈, 단계 진행 */
(function () {
  const M = (window.M = {});
  /* append(null)이 'null' 글자로 찍히지 않도록 */
  const nativeAppend = Element.prototype.append;
  Element.prototype.append = function (...kids) { return nativeAppend.apply(this, kids.filter((k) => k != null && k !== false)); };
  M.acts = {};
  M.reg = (id, def) => { def.id = id; M.acts[id] = def; };

  /* ---------- DOM ---------- */
  function setAttrs(el, attrs, isSvg) {
    if (!attrs) return;
    for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') isSvg ? el.setAttribute('class', v) : (el.className = v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'style' && typeof v === 'object') { for (const p in v) { if (p.startsWith('--')) el.style.setProperty(p, v[p]); else el.style[p] = v[p]; } }
      else el.setAttribute(k, v === true ? '' : v);
    }
    if (typeof attrs.onclick === 'function' && !attrs['data-nk']) M.keyClick(el);
  }
  /* 누를 수 있는 그림이나 칸은 키보드로도 누를 수 있게 (Tab으로 옮기고 Enter나 Space로 누르기) */
  const NATIVE = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|SUMMARY|OPTION|SVG|DIALOG|FORM)$/i;
  M.keyClick = (el) => {
    if (NATIVE.test(el.tagName) || el.dataset.kc) return el; el.dataset.kc = '1';
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
    el.addEventListener('keydown', (e) => { if (e.target !== el || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); e.stopPropagation(); const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); });
    return el;
  };
  function append(el, kids) {
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
  }
  M.h = (tag, attrs, ...kids) => { const el = document.createElement(tag); setAttrs(el, attrs, false); append(el, kids); return el; };
  const NS = 'http://www.w3.org/2000/svg';
  M.s = (tag, attrs, ...kids) => { const el = document.createElementNS(NS, tag); setAttrs(el, attrs, true); append(el, kids); return el; };
  /* 화면을 다시 그려서 고르던 것이 사라지면, 같은 자리의 새 것으로 옮겨 준다 (키보드로 쓸 때) */
  const FOC = 'button, a[href], input, select, textarea, summary, [tabindex]';
  const keepFocus = () => {
    const el = document.activeElement, root = el && el !== document.body && el.closest ? el.closest('.stage, #app') : null; if (!root) return;
    const sig = (x) => x.tagName + '.' + (x.getAttribute('class') || '').split(/\s+/)[0], my = sig(el), lab = el.getAttribute('aria-label') || el.textContent;
    const same = () => [...root.querySelectorAll(FOC)].filter((x) => sig(x) === my), i = same().indexOf(el);
    setTimeout(() => { if (el.isConnected || !root.isConnected || (document.activeElement && document.activeElement !== document.body)) return; const l = same(), t = l.find((x) => (x.getAttribute('aria-label') || x.textContent) === lab) || l[Math.min(i, l.length - 1)]; if (t) t.focus({ preventScroll: true }); }, 40);
  };
  document.addEventListener('keydown', (e) => { if (e.key !== 'Tab') keepFocus(); }, true);
  document.addEventListener('keyup', (e) => { if (e.key === ' ') keepFocus(); }, true);
  /* 선생님으로 로그인했는지 (learn.js가 채운다) */
  M.isTeacher = () => false;
  M.clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
  M.btn = (label, onClick, cls = '') => M.h('button', { class: 'btn ' + cls, onclick: onClick, html: label });


  /* ---------- 제곱 표기 보정: flex/grid 안에서 x<sup>2</sup>가 따로 놀지 않게 한 덩어리로 묶기 ---------- */
  const INLINE_OK = (n) => n.nodeType === 3 || (n.nodeType === 1 && (/^(SUP|SUB|B|I|EM|STRONG)$/.test(n.tagName) || (n.tagName === 'SPAN' && (!n.className || /\bmx\b/.test(n.className)))));
  M.fixSup = (root) => {
    (root || document).querySelectorAll('sup, sub').forEach((s) => {
      const p = s.parentElement;
      if (!p || p.dataset.supfix) return;
      const d = getComputedStyle(p).display;
      if (!/flex|grid/.test(d)) return;
      const kids = [...p.childNodes];
      let run = [];
      const flush = () => {
        if (run.some((n) => n.nodeType === 1 && /^(SUP|SUB)$/.test(n.tagName))) {
          const w = document.createElement('span'); w.className = 'supw';
          run[0].before(w); run.forEach((n) => w.appendChild(n));
        }
        run = [];
      };
      kids.forEach((n) => { if (INLINE_OK(n)) run.push(n); else flush(); });
      flush();
    });
  };
  /* 위첨자 통일: 화면에 찍힌 ², ³ 문자를 모두 진짜 위첨자로 바꾼다 (HTML은 <sup>, SVG는 tspan) */
  const SUPCH = { '²': '2', '³': '3', '⁴': '4' };
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|INPUT|SELECT)$/;
  M.unifySup = (root) => {
    if (!root) return;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/[²³⁴]/.test(n.nodeValue) && !SKIP.test(n.parentNode.nodeName) ? 1 : 3) });
    const hits = []; while (tw.nextNode()) hits.push(tw.currentNode);
    hits.forEach((t) => {
      const inSvg = t.parentNode instanceof SVGElement;
      const frag = document.createDocumentFragment();
      t.nodeValue.split(/([²³⁴])/).forEach((part) => {
        if (!part) return;
        if (SUPCH[part]) {
          if (inSvg) { const ts = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); ts.setAttribute('baseline-shift', 'super'); ts.setAttribute('font-size', '65%'); ts.textContent = SUPCH[part]; frag.append(ts); }
          else { const s = document.createElement('sup'); s.textContent = SUPCH[part]; frag.append(s); }
        } else frag.append(document.createTextNode(part));
      });
      t.parentNode.replaceChild(frag, t);
    });
  };

  /* ---------- 입체감 도구 ----------
     M.d3.ball(color)  : 빛이 왼쪽 위에서 비치는 구(공) 그라디언트 → fill 값으로 사용
     M.d3.face(color, dir) : 면 음영(밝음→어두움) 선형 그라디언트 → 상자·기둥 면에 사용 (dir: 'v' 세로, 'h' 가로)
     M.d3.cyl(color)   : 원기둥(막대·기둥) 가로 음영
     M.d3.shadow(cx, cy, rx, ry, op) : 바닥에 드리우는 흐린 그림자 타원 (SVG 요소 반환)
     filter: 'url(#jm-sh)' 작은 그림자, 'url(#jm-sh-lg)' 떠 있는 그림자, 'url(#jm-blur)' 그림자 흐림
     M.d3.box(x, y, w, h, depth, color) : 옆면·윗면이 보이는 입체 상자 <g>
     M.taegukgi(x, y, w, opt) : 태극기 <g> (왼쪽 위 기준, 가로 w, 세로 w×2/3) */
  const hex2rgb = (c) => { c = String(c).trim(); if (c[0] !== '#') return null; if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const mix = (c, t, k) => { const a = hex2rgb(c), b = hex2rgb(t); if (!a || !b) return c; return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  M.mixColor = mix;
  let defsSvg = null; const made = new Set();
  const defs = () => {
    if (defsSvg && defsSvg.isConnected) return defsSvg.firstChild;
    defsSvg = document.createElementNS(NS, 'svg'); defsSvg.setAttribute('id', 'jm-defs'); defsSvg.setAttribute('aria-hidden', 'true');
    defsSvg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    defsSvg.innerHTML = '<defs>' +
      '<filter id="jm-sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.2" flood-color="#122a49" flood-opacity=".28"/></filter>' +
      '<filter id="jm-sh-lg" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#122a49" flood-opacity=".3"/></filter>' +
      '<filter id="jm-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>' +
      '<radialGradient id="jm-ball-w" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e5eff7"/><stop offset="1" stop-color="#aac0d4"/></radialGradient>' +
      '<linearGradient id="jm-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '</defs>';
    document.body.appendChild(defsSvg); made.clear();
    return defsSvg.firstChild;
  };
  const gid = (p, c) => p + '-' + String(c).replace(/[^\w]/g, '');
  M.d3 = {
    ensure: defs,
    ball(c) {
      if (!hex2rgb(c)) return c; const id = gid('jm-ball', c); const d = defs();
      if (!made.has(id)) { made.add(id); d.insertAdjacentHTML('beforeend', '<radialGradient id="' + id + '" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="' + mix(c, '#ffffff', .62) + '"/><stop offset=".42" stop-color="' + c + '"/><stop offset="1" stop-color="' + mix(c, '#000000', .38) + '"/></radialGradient>'); }
      return 'url(#' + id + ')';
    },
    face(c, dir = 'v') {
      if (!hex2rgb(c)) return c; const id = gid('jm-face' + dir, c); const d = defs();
      if (!made.has(id)) { made.add(id); d.insertAdjacentHTML('beforeend', '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (dir === 'h' ? 1 : 0) + '" y2="' + (dir === 'h' ? 0 : 1) + '"><stop offset="0" stop-color="' + mix(c, '#ffffff', .28) + '"/><stop offset="1" stop-color="' + mix(c, '#000000', .18) + '"/></linearGradient>'); }
      return 'url(#' + id + ')';
    },
    cyl(c) {
      if (!hex2rgb(c)) return c; const id = gid('jm-cyl', c); const d = defs();
      if (!made.has(id)) { made.add(id); d.insertAdjacentHTML('beforeend', '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + mix(c, '#000000', .3) + '"/><stop offset=".35" stop-color="' + mix(c, '#ffffff', .35) + '"/><stop offset=".6" stop-color="' + c + '"/><stop offset="1" stop-color="' + mix(c, '#000000', .35) + '"/></linearGradient>'); }
      return 'url(#' + id + ')';
    },
    shadow(cx, cy, rx, ry, op = .25) { defs(); return M.s('ellipse', { cx, cy, rx, ry, fill: '#0d1e35', opacity: op, filter: 'url(#jm-blur)', 'pointer-events': 'none' }); },
    box(x, y, w, h, dp, c) {
      const g = M.s('g', { filter: 'url(#jm-sh)' });
      g.append(
        M.s('path', { d: 'M' + (x + w) + ',' + y + ' l' + dp + ',' + (-dp * .6) + ' v' + h + ' l' + (-dp) + ',' + (dp * .6) + ' Z', fill: mix(c, '#000000', .25) }),
        M.s('path', { d: 'M' + x + ',' + y + ' l' + dp + ',' + (-dp * .6) + ' h' + w + ' l' + (-dp) + ',' + (dp * .6) + ' Z', fill: mix(c, '#ffffff', .3) }),
        M.s('rect', { x, y, width: w, height: h, fill: M.d3.face(c) }));
      return g;
    },
  };
  M.taegukgi = (x, y, w, opt = {}) => {
    const h = w * 2 / 3, cx = x + w / 2, cy = y + h / 2, D = h / 2, r = D / 2;
    const al = Math.atan2(h, w) * 180 / Math.PI;
    const RED = '#cd2e3a', BLUE = '#0047a0', BK = '#111111';
    const g = M.s('g', { class: 'taegukgi' });
    const clipId = 'tg-' + Math.random().toString(36).slice(2, 8);
    g.append(M.s('rect', { x, y, width: w, height: h, fill: '#ffffff', stroke: opt.stroke || '#c4d3dd', 'stroke-width': opt.sw ?? 1 }));
    const tg = M.s('g', { transform: 'translate(' + cx + ',' + cy + ') rotate(' + al + ')' });
    tg.append(M.s('circle', { cx: 0, cy: 0, r, fill: BLUE }),
      M.s('path', { d: 'M' + (-r) + ',0 A' + r + ',' + r + ' 0 0 1 ' + r + ',0 A' + (r / 2) + ',' + (r / 2) + ' 0 0 0 0,0 A' + (r / 2) + ',' + (r / 2) + ' 0 0 1 ' + (-r) + ',0 Z', fill: RED }));
    g.append(tg);
    const L = D / 2, T = D / 12, G = D / 24;
    const tri = (ang, pat) => { /* pat: 안쪽부터 막대 3개, 1=이어짐 0=끊어짐 */
      const tgr = M.s('g', { transform: 'translate(' + cx + ',' + cy + ') rotate(' + ang + ')' });
      pat.forEach((solid, i) => {
        const x0 = r + D / 4 + i * (T + G);
        if (solid) tgr.append(M.s('rect', { x: x0, y: -L / 2, width: T, height: L, fill: BK }));
        else { const p = (L - G) / 2; tgr.append(M.s('rect', { x: x0, y: -L / 2, width: T, height: p, fill: BK }), M.s('rect', { x: x0, y: G / 2, width: T, height: p, fill: BK })); }
      });
      g.append(tgr);
    };
    tri(180 + al, [1, 1, 1]); /* 건 (왼쪽 위) */
    tri(al, [0, 0, 0]); /* 곤 (오른쪽 아래) */
    tri(-al, [0, 1, 0]); /* 감 (오른쪽 위) */
    tri(180 - al, [1, 0, 1]); /* 리 (왼쪽 아래) */
    if (opt.wave !== false) { /* 바람에 펄럭이는 음영 */
      const wid = 'tgw-' + clipId; defs().insertAdjacentHTML('beforeend', '<linearGradient id="' + wid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".10"/><stop offset=".22" stop-color="#fff" stop-opacity=".18"/><stop offset=".45" stop-color="#000" stop-opacity=".12"/><stop offset=".7" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>');
      g.append(M.s('rect', { x, y, width: w, height: h, fill: 'url(#' + wid + ')', 'pointer-events': 'none' }));
    }
    return g;
  };

  /* 화면에 새로 그려진 SVG에 입체감 자동 적용: 작은 원(점·공·손잡이)은 구 음영 */
  const BALL_SKIP = /^(none|transparent|#fff|#ffffff|white)$/i;
  M.autoDepth = (root) => {
    if (document.body.classList.contains('lite')) return;
    root.querySelectorAll('.stage svg circle:not([data-d3])').forEach((c) => {
      c.setAttribute('data-d3', '1');
      if (c.closest('defs, .taegukgi, [data-flat]')) return;
      const r = +c.getAttribute('r'); const f = c.getAttribute('fill') || '';
      if (!(r >= 4 && r <= 26)) return;
      if (c.classList.contains('handle') || BALL_SKIP.test(f)) { if (c.classList.contains('handle') || (c.getAttribute('stroke') && c.getAttribute('stroke') !== 'none')) { c.setAttribute('fill', 'url(#jm-ball-w)'); defs(); } return; }
      if (hex2rgb(f)) c.setAttribute('fill', M.d3.ball(f));
    });
  };

  M.addCss = (id, css) => { if (document.getElementById('css-' + id)) return; const st = document.createElement('style'); st.id = 'css-' + id; st.textContent = css; document.head.appendChild(st); };
  let supQueued = false;
  const supPass = () => { supQueued = false; ['app', 'crumbs', 'cheer', 'plbar'].forEach((id) => { const el = document.getElementById(id); if (el) { M.unifySup(el); M.fixSup(el); } }); const ap = document.getElementById('app'); if (ap) M.autoDepth(ap); };
  const supRun = () => { if (supQueued) supPass(); };
  new MutationObserver(() => { if (supQueued) return; supQueued = true; requestAnimationFrame(supRun); setTimeout(supRun, 60); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true });

  /* ---------- 수식 HTML ---------- */
  M.r = (x, coef = '') => `<span class="mx">${coef}<span class="rad"><span class="rs">√</span><span class="ri">${x}</span></span></span>`;
  M.fr = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  M.sq = (x) => `${x}<sup>2</sup>`;
  M.num = (v, d = 2) => { let t = (+v).toFixed(d); if (t.includes('.')) t = t.replace(/0+$/, '').replace(/\.$/, ''); if (t === '-0') t = '0'; return t.replace('-', '−'); };
  M.minus = (s) => String(s).replace(/-/g, '−');
  /* 다항식 표기: terms = [[계수, '문자부분'], ...] */
  M.poly = (terms) => {
    let out = '';
    terms.forEach(([c, v], i) => {
      if (c === 0) return;
      const neg = c < 0, a = Math.abs(c);
      const coef = v && a === 1 ? '' : (Number.isInteger(a) ? a : M.num(a, 3));
      const body = coef + (v || '');
      if (out === '') out += (neg ? '−' : '') + body;
      else out += (neg ? ' − ' : ' + ') + body;
    });
    return out || '0';
  };
  M.signed = (n) => (n < 0 ? ' − ' + Math.abs(n) : ' + ' + n);

  /* ---------- 수 ---------- */
  M.gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  M.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  M.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  M.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  M.simpSqrt = (n) => { let c = 1, r = n; for (let k = Math.floor(Math.sqrt(n)); k > 1; k--) { if (r % (k * k) === 0) { c *= k; r /= k * k; break; } } return [c, r]; };
  M.sqrtHTML = (n) => { const [c, r] = M.simpSqrt(n); if (r === 1) return String(c); return M.r(r, c === 1 ? '' : c); };
  M.fracHTML = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = M.gcd(p, q); p /= g; q /= g; if (q === 1) return M.minus(p); return (p < 0 ? '−' : '') + M.fr(Math.abs(p), q); };
  M.deg = (rad) => rad * 180 / Math.PI;
  M.rad = (deg) => deg * Math.PI / 180;

  /* ---------- 슬라이더 ---------- */
  M.slider = ({ label, min, max, step = 1, value, fmt, onInput, skip }) => {
    const out = M.h('b', { class: 'sv' });
    const inp = M.h('input', { type: 'range', min, max, step, value });
    const wrap = M.h('label', { class: 'slider' }, M.h('span', { class: 'sl', html: label }), inp, out);
    inp.setAttribute('aria-label', String(label || '값').replace(/<[^>]+>/g, ''));
    const show = () => { out.innerHTML = fmt ? fmt(+inp.value) : M.minus(inp.value); inp.setAttribute('aria-valuetext', out.textContent); };
    inp.addEventListener('input', () => {
      if (skip != null && +inp.value === skip) inp.value = +inp.value + (+step);
      show(); onInput && onInput(+inp.value);
    });
    show();
    return { el: wrap, input: inp, get: () => +inp.value, set: (v) => { inp.value = v; show(); } };
  };
  M.stepperNum = ({ label, min, max, value, onChange }) => {
    let v = value;
    const val = M.h('b', { class: 'snv', 'aria-live': 'polite' }, M.minus(v)), nm = String(label || '값').replace(/<[^>]+>/g, '');
    const upd = (d) => { v = Math.max(min, Math.min(max, v + d)); val.textContent = M.minus(v); onChange && onChange(v); };
    const el = M.h('div', { class: 'stepnum' }, M.h('span', { class: 'sl', html: label }),
      M.h('button', { class: 'btn round', 'aria-label': nm + ' 줄이기', onclick: () => upd(-1) }, '−'), val,
      M.h('button', { class: 'btn round', 'aria-label': nm + ' 늘리기', onclick: () => upd(1) }, '+'));
    return { el, get: () => v, set: (n) => { v = n; val.textContent = M.minus(v); } };
  };
  M.seg = (options, value, onChange) => {
    const el = M.h('div', { class: 'seg', role: 'group' });
    const btns = options.map((o) => {
      const b = M.h('button', { class: 'segb' + (o.value === value ? ' on' : ''), 'aria-pressed': o.value === value ? 'true' : 'false', html: o.label, onclick: () => { btns.forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); onChange(o.value); } });
      return b;
    });
    btns.forEach((b) => el.append(b));
    return el;
  };

  /* ---------- SVG 도우미 ---------- */
  M.svg = (w, h, cls = '') => M.s('svg', { viewBox: `0 0 ${w} ${h}`, class: 'stage-svg ' + cls, preserveAspectRatio: 'xMidYMid meet' });
  M.svgPt = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  /* 끌기를 키보드로: 화살표 키로 움직이고(Shift는 크게), Enter나 Space로 놓는다 */
  let kd = null;
  const dragKeys = (svg, el, onMove, onEnd) => {
    el.setAttribute('data-kd', '1');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (!el.hasAttribute('role')) { el.setAttribute('role', 'button'); el.setAttribute('aria-roledescription', '옮길 수 있는 것'); }
    if (!el.hasAttribute('aria-label')) { const t = (el.textContent || '').trim(); el.setAttribute('aria-label', (t && t.length < 20 ? t + ', ' : '') + '화살표 키로 움직이고 Enter로 놓기'); }
    const mid = (x) => { const r = x.getBoundingClientRect(), p = M.svgPt(svg, { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); return { x: p.x, y: p.y }; };
    const finish = () => { if (kd && kd.moved) { kd = null; onEnd && onEnd(); } };
    el.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!D) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (kd && kd.moved) finish(); else if (el.dataset.kc) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); } return; }
      e.preventDefault(); e.stopPropagation();
      const all = () => [...svg.querySelectorAll('[data-kd]')], i = all().indexOf(el), now = Date.now(), c = mid(el), st = e.shiftKey ? 40 : 10;
      const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal : { x: 0, y: 0, width: svg.clientWidth, height: svg.clientHeight };
      if (!kd || kd.i !== i || now - kd.t > 1600 || Math.hypot(kd.x - c.x, kd.y - c.y) > 90) kd = { i, x: c.x, y: c.y };
      kd.x = Math.max(vb.x, Math.min(vb.x + vb.width, kd.x + D[0] * st)); kd.y = Math.max(vb.y, Math.min(vb.y + vb.height, kd.y + D[1] * st)); kd.t = now; kd.moved = true;
      onMove({ x: kd.x, y: kd.y }, e);
      if (!el.isConnected && svg.isConnected) { const n = all()[i]; if (n) n.focus({ preventScroll: true }); }
    });
    el.addEventListener('blur', () => { if (el.isConnected) finish(); });
  };
  M.drag = (svg, el, onMove, onEnd) => {
    dragKeys(svg, el, onMove, onEnd);
    el.style.cursor = 'grab';
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.style.cursor = 'grabbing';
      const mv = (ev) => onMove(M.svgPt(svg, ev), ev);
      const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.style.cursor = 'grab'; onEnd && onEnd(); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  };
  /* 그림의 아무 곳이나 짚는 활동: 화살표 키로 십자 표시를 옮기고 Enter로 짚는다 */
  M.keyPoint = (svg) => {
    if (svg.dataset.kp) return; svg.dataset.kp = '1'; svg.setAttribute('tabindex', '0'); if (!svg.hasAttribute('role')) svg.setAttribute('role', 'application'); if (!svg.hasAttribute('aria-label')) svg.setAttribute('aria-label', '그림. 화살표 키로 십자 표시를 옮기고 Enter로 짚기');
    let c = null; const vb = () => svg.viewBox.baseVal;
    const draw = () => { let g = svg.querySelector('.kp-x'); if (g) g.remove(); if (!c) return; g = M.s('g', { class: 'kp-x', 'pointer-events': 'none', 'aria-hidden': 'true' }); [['#fff', 7], ['#d6336c', 3]].forEach(([k, w]) => g.append(M.s('path', { d: 'M' + (c.x - 18) + ',' + c.y + 'h36M' + c.x + ',' + (c.y - 18) + 'v36', stroke: k, 'stroke-width': w, fill: 'none' }))); svg.append(g); };
    svg.addEventListener('keydown', (e) => {
      if (e.target !== svg || e.ctrlKey || e.metaKey || e.altKey) return; const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], b = vb();
      if (D) { e.preventDefault(); e.stopPropagation(); if (!c) c = { x: b.x + b.width / 2, y: b.y + b.height / 2 }; const st = e.shiftKey ? 40 : 10; c.x = Math.max(b.x, Math.min(b.x + b.width, c.x + D[0] * st)); c.y = Math.max(b.y, Math.min(b.y + b.height, c.y + D[1] * st)); draw(); return; }
      if (!c || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); e.stopPropagation();
      const q = svg.createSVGPoint(); q.x = c.x; q.y = c.y; const p = q.matrixTransform(svg.getScreenCTM()), o = { bubbles: true, cancelable: true, clientX: p.x, clientY: p.y, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 }, t = document.elementFromPoint(p.x, p.y), el = t && svg.contains(t) ? t : svg;
      el.dispatchEvent(new PointerEvent('pointerdown', o)); (el.isConnected ? el : svg).dispatchEvent(new PointerEvent('pointerup', o)); (el.isConnected ? el : svg).dispatchEvent(new MouseEvent('click', o)); draw(); if (document.activeElement !== svg) svg.focus({ preventScroll: true });
    });
    svg.addEventListener('blur', () => { const g = svg.querySelector('.kp-x'); if (g) g.remove(); });
  };
  M.arcPath = (cx, cy, r, a1, a2) => { // 화면 각도(도), a1 -> a2 반시계(수학 방향)
    let d = a2 - a1; while (d < 0) d += 360; while (d >= 360) d -= 360;
    const p1 = [cx + r * Math.cos(M.rad(a1)), cy - r * Math.sin(M.rad(a1))];
    const p2 = [cx + r * Math.cos(M.rad(a1 + d)), cy - r * Math.sin(M.rad(a1 + d))];
    return `M${p1[0]},${p1[1]} A${r},${r} 0 ${d > 180 ? 1 : 0} 0 ${p2[0]},${p2[1]}`;
  };
  /* 그래프 선: M.s('path' | 'line' | 'polyline', {...})와 똑같이 쓴다. 흰 바깥선과 옅은 그림자가 함께 붙고, setAttribute로 d나 dash를 바꾸면 세 겹이 같이 바뀐다 */
  M.gline = (tag, a) => {
    const w = +a['stroke-width'] || 5, own = { class: 1, opacity: 1, display: 1, transform: 1, filter: 1, id: 1, 'clip-path': 1, 'pointer-events': 1 }, geo = {}, out = {};
    Object.keys(a).forEach((k) => ((own[k] ? out : geo)[k] = a[k]));
    const base = Object.assign({ fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, geo);
    const sh = M.s(tag, Object.assign({}, base, { stroke: '#0d1e35', 'stroke-opacity': .15, 'stroke-width': w, transform: 'translate(2,3.5)' }));
    const halo = M.s(tag, Object.assign({}, base, { stroke: '#fff', 'stroke-width': w + 4.5 }));
    const main = M.s(tag, Object.assign({}, base, { 'stroke-width': w })), g = M.s('g', out, sh, halo, main), gs = g.setAttribute.bind(g);
    g.setAttribute = (k, v) => { if (own[k]) gs(k, v); else if (k === 'stroke') main.setAttribute(k, v); else if (k === 'stroke-width') { main.setAttribute(k, v); sh.setAttribute(k, v); halo.setAttribute(k, +v + 4.5); } else [sh, halo, main].forEach((e) => e.setAttribute(k, v)); };
    g.getTotalLength = () => main.getTotalLength(); g.getPointAtLength = (t) => main.getPointAtLength(t); g.main = main;
    return g;
  };
  /* 그래프 위의 점: 흰 테두리를 두른 입체 점 */
  M.gdot = (cx, cy, r, c, a) => M.s('circle', Object.assign({ cx, cy, r, fill: M.d3.ball(c), stroke: '#fff', 'stroke-width': 3, 'data-d3': 1, filter: 'url(#jm-sh)' }, a || {}));
  /* 화살표가 달린 축. (x1, y1)에서 (x2, y2) 쪽으로. o.both면 양쪽, o.arrow === false면 화살표 없음 */
  M.axis = (x1, y1, x2, y2, o = {}) => {
    const g = M.s('g', { class: 'axg' }), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, k = o.k || 1;
    const tip = (x, y, d) => { const bx = x - ux * d * 14 * k, by = y - uy * d * 14 * k; return M.s('polygon', { class: 'ax axh', points: [[x, y], [bx - uy * 6.5 * k, by + ux * 6.5 * k], [bx + ux * d * 3 * k, by + uy * d * 3 * k], [bx + uy * 6.5 * k, by - ux * 6.5 * k]].map((p) => p.map((v) => v.toFixed(2)).join()).join(' ') }); };
    const e = o.arrow === false ? 0 : 9 * k, b = o.both ? e : 0;
    g.append(M.s('line', { x1: x1 + ux * b, y1: y1 + uy * b, x2: x2 - ux * e, y2: y2 - uy * e, class: 'ax' }));
    if (e) g.append(tip(x2, y2, 1)); if (b) g.append(tip(x1, y1, -1));
    return g;
  };
  /* 좌표평면
     o.w, h, xmin, xmax, ymin, ymax, xl, yl
     o.grid 모눈 간격(gx, gy로 따로), o.label 숫자 간격(lx, ly로 따로, 좁으면 저절로 건너뛴다), o.major 진한 모눈 간격(mx, my로 따로)
     o.fs 눈금 숫자 크기, o.paper 옅은 종이 바탕 */
  M.plane = (svg, o) => {
    const W = o.w, H = o.h;
    const X = (x) => (x - o.xmin) / (o.xmax - o.xmin) * W;
    const Y = (y) => H - (y - o.ymin) / (o.ymax - o.ymin) * H;
    const ix = (px) => o.xmin + px / W * (o.xmax - o.xmin);
    const iy = (py) => o.ymin + (H - py) / H * (o.ymax - o.ymin);
    const g = M.s('g', { class: 'plane' });
    const grid = o.grid || 1, lab = o.label || 1, gx = o.gx || grid, gy = o.gy || grid, fs = o.fs || 17;
    const big = (st, l, m) => m || (l > st && l <= 20 * st ? l : st * 5), mx = big(gx, o.lx || lab, o.mx || o.major), my = big(gy, o.ly || lab, o.my || o.major);
    const isM = (v, m) => Math.abs(v / m - Math.round(v / m)) < 1e-6;
    if (o.paper) g.append(M.s('rect', { x: 0, y: 0, width: W, height: H, class: 'gpaper' }));
    const L1 = [], L2 = [];
    for (let x = Math.ceil(o.xmin / gx) * gx; x <= o.xmax + 1e-9; x += gx) (isM(x, mx) ? L2 : L1).push(M.s('line', { x1: X(x), y1: 0, x2: X(x), y2: H, class: isM(x, mx) ? 'gl gl5' : 'gl' }));
    for (let y = Math.ceil(o.ymin / gy) * gy; y <= o.ymax + 1e-9; y += gy) (isM(y, my) ? L2 : L1).push(M.s('line', { x1: 0, y1: Y(y), x2: W, y2: Y(y), class: isM(y, my) ? 'gl gl5' : 'gl' }));
    g.append(...L1, ...L2);
    g.append(M.axis(0, Y(0), W, Y(0)), M.axis(X(0), H, X(0), 0));
    const tk = (x, y, anchor, t) => { const e = M.s('text', { x, y, class: 'tick', 'text-anchor': anchor, text: t }); if (o.fs) e.style.fontSize = fs + 'px'; return e; };
    const wid = (st, a, b) => Math.max(M.minus(+(Math.ceil(a / st) * st).toFixed(2)).length, M.minus(+(Math.floor(b / st) * st).toFixed(2)).length) * fs * .58;
    let lx = o.lx || lab, ly = o.ly || lab;
    while (lx < o.xmax - o.xmin && lx / (o.xmax - o.xmin) * W < wid(lx, o.xmin, o.xmax) + fs * .6) lx *= 2;
    while (ly < o.ymax - o.ymin && ly / (o.ymax - o.ymin) * H < fs * 1.2) ly *= 2;
    for (let x = Math.ceil(o.xmin / lx) * lx; x <= o.xmax; x += lx) if (Math.abs(x) > 1e-9 && x > o.xmin && x < o.xmax) g.append(tk(X(x), Y(0) + fs + 3, 'middle', M.minus(+x.toFixed(2))));
    for (let y = Math.ceil(o.ymin / ly) * ly; y <= o.ymax; y += ly) if (Math.abs(y) > 1e-9 && y > o.ymin && y < o.ymax) g.append(tk(X(0) - 7, Y(y) + fs * .35, 'end', M.minus(+y.toFixed(2))));
    g.append(tk(X(0) - 7, Y(0) + fs + 3, 'end', 'O'));
    g.append(M.s('text', { x: W - 8, y: Y(0) - 13, class: 'axl', 'text-anchor': 'end', text: o.xl || 'x' }));
    g.append(M.s('text', { x: X(0) + 14, y: 18, class: 'axl', text: o.yl || 'y' }));
    svg.append(g);
    const fpath = (fn, x0 = o.xmin, x1 = o.xmax, n = 240) => {
      let d = '', pen = false;
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = fn(x);
        const py = Y(y);
        if (!isFinite(py) || py < -2000 || py > H + 2000) { pen = false; continue; }
        d += (pen ? 'L' : 'M') + X(x).toFixed(2) + ',' + py.toFixed(2);
        pen = true;
      }
      return d;
    };
    return { X, Y, ix, iy, g, fpath, o };
  };

  /* ---------- 축하 / 알림 ---------- */
  let cheerT;
  M.cheer = (msg = '정답!', kind = 'good') => {
    const el = document.getElementById('cheer');
    el.className = 'cheer show ' + kind;
    el.innerHTML = msg;
    clearTimeout(cheerT);
    cheerT = setTimeout(() => (el.className = 'cheer'), 1300);
  };
  M.shake = (el) => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };

  /* ---------- 타이머 ---------- */
  M.timer = (sec = 60) => {
    let left = sec, id = null;
    const disp = M.h('b', { class: 'tm' });
    const show = () => { const m = Math.floor(left / 60), s = left % 60; disp.textContent = `${m}:${String(s).padStart(2, '0')}`; disp.classList.toggle('low', left <= 10 && left > 0); disp.classList.toggle('done', left === 0); };
    const start = () => { if (id) return; id = setInterval(() => { left = Math.max(0, left - 1); show(); if (left === 0) { stop(); M.cheer('시간 끝!', 'info'); } }, 1000); sb.textContent = '일시정지'; };
    const stop = () => { clearInterval(id); id = null; sb.textContent = '시작'; };
    const sb = M.h('button', { class: 'btn sm', onclick: () => (id ? stop() : start()) }, '시작');
    const sel = M.h('select', { class: 'tsel', onchange: () => { stop(); left = +sel.value; show(); } },
      [30, 60, 90, 120, 180, 300].map((v) => M.h('option', { value: v, selected: v === sec }, v < 60 ? v + '초' : v / 60 + '분')));
    const el = M.h('div', { class: 'timer' }, M.h('span', { class: 'ti' }, '타이머'), disp, sb, M.h('button', { class: 'btn sm ghost', onclick: () => { stop(); left = +sel.value; show(); } }, '리셋'), sel);
    show();
    return { el, stop };
  };

  /* ---------- 레이아웃 조각 ---------- */
  M.row = (...kids) => M.h('div', { class: 'row' }, ...kids);
  M.col = (...kids) => M.h('div', { class: 'col' }, ...kids);
  M.panel = (title, ...kids) => M.h('div', { class: 'panel' }, title ? M.h('div', { class: 'ptitle', html: title }) : null, ...kids);
  M.info = (html) => M.h('div', { class: 'infobox', 'aria-live': 'polite', html });

  /* ---------- 단계 진행(풀이 보기) ----------
     problems: [{ title, steps: [{ html, note }] , onStep(i) }]  */
  M.stepper = (problems, opts = {}) => {
    let pi = 0, si = 0;
    const tabs = M.h('div', { class: 'ptabs' });
    const body = M.h('div', { class: 'stepbody' });
    const ctrl = M.h('div', { class: 'stepctrl' });
    const side = opts.side ? M.h('div', { class: 'stepside' }) : null;
    const prev = M.btn('◀ 이전 단계', () => { if (si > 0) { si--; render(); } }, 'ghost');
    const next = M.btn('다음 단계 ▶', () => { if (si < problems[pi].steps.length - 1) { si++; render(); } }, 'primary');
    const all = M.btn('끝까지 보기', () => { si = problems[pi].steps.length - 1; render(); }, 'ghost');
    ctrl.append(prev, next, all);
    problems.forEach((p, i) => tabs.append(M.h('button', { class: 'ptab', html: p.title, onclick: () => { pi = i; si = 0; render(); } })));
    function render() {
      [...tabs.children].forEach((b, i) => b.classList.toggle('on', i === pi));
      const p = problems[pi];
      M.clear(body);
      p.steps.forEach((s, i) => {
        if (i > si) return;
        body.append(M.h('div', { class: 'step' + (i === si ? ' cur' : '') },
          M.h('span', { class: 'sn' }, i === 0 ? '문제' : i),
          M.h('div', { class: 'sc' }, M.h('div', { class: 'sh', html: s.html }), s.note ? M.h('div', { class: 'snote', html: s.note }) : null)));
      });
      prev.disabled = si === 0; next.disabled = si === p.steps.length - 1;
      if (p.onStep) p.onStep(si, side);
      else if (opts.onStep) opts.onStep(pi, si, side);
    }
    const el = M.h('div', { class: 'stepper' + (side ? ' withside' : '') }, problems.length > 1 ? tabs : null,
      M.h('div', { class: 'stepmain' }, M.h('div', { class: 'stepleft' }, body, ctrl), side));
    const keyh = (e) => { if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input,select,textarea,dialog')) return; if (e.key === ' ' && e.target.closest('button,a,summary,[tabindex]')) return; if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); next.click(); } if (e.key === 'ArrowLeft') prev.click(); };
    document.addEventListener('keydown', keyh);
    render();
    return { el, side, cleanup: () => document.removeEventListener('keydown', keyh) };
  };

  /* ---------- 객관식 퀴즈(수업용) ----------
     qs: [{ q, choices: [html], a: index, ex: 해설 html, fig: html }] */
  M.quiz = (qs0, opts = {}) => {
    qs0 = qs0.map((q, k) => Object.assign({}, q, { _k: k }));
    /* 로그인한 학생: 푼 결과를 learn.js에 알린다. first = 한 번에 맞혔는지 */
    const tell = (q, st) => { if (!M.onQuiz) return; M.onQuiz({ n: qs0.length, k: q._k, first: st.first === true, done: state.every((s) => s.solved), part: qs.length < qs0.length, score: state.filter((s) => s.first === true).length }); };
    let qs = qs0.slice(), i = 0, state = qs.map(() => ({ picked: [], solved: false, first: null }));
    const head = M.h('div', { class: 'qhead' });
    const box = M.h('div', { class: 'qbox' });
    const foot = M.h('div', { class: 'qfoot' });
    const dots = M.h('div', { class: 'qdots' });
    const score = M.h('div', { class: 'qscore' });
    const tools = M.h('div', { class: 'qtools' });
    const livePane = M.h('div', { class: 'qlive' });
    let live = null; const ans = new Map(); let qid = '';
    const root = M.h('div', { class: 'quiz' });
    /* 정답을 본 문제만 다시 풀어 보스를 마저 물리친다(처음 결과는 그대로 둔다) */
    const boss = M.boss ? M.boss(opts.boss || M._unit, () => { let f = -1; state.forEach((s, k) => { if (s.shown) { s.shown = false; s.solved = false; s.picked = []; s.re = true; if (f < 0) f = k; } }); i = Math.max(0, f); render(); sendQ(); }) : null;
    M._lastQuiz = () => ({ qs, i });
    /* 보기 순서와 문제 순서를 섞어 반마다 다르게 */
    const shuffleAll = () => {
      qs = M.shuffle(qs0).map((q) => { const idx = M.shuffle(q.choices.map((_, k) => k)); return Object.assign({}, q, { choices: idx.map((k) => q.choices[k]), a: idx.indexOf(q.a) }); });
      state = qs.map(() => ({ picked: [], solved: false, first: null })); i = 0; render(); sendQ(); M.cheer('문제와 보기를 섞었어요', 'info');
    };
    /* 지난번에 틀린 문제만 */
    const onlyWrong = (ks) => { qs = qs0.filter((q) => ks.includes(q._k)); state = qs.map(() => ({ picked: [], solved: false, first: null })); i = 0; };
    const sendQ = () => {
      if (!live) return; ans.clear(); const q = qs[i], st = state[i];
      qid = 'q' + Date.now().toString(36) + i;
      live.bcast({ t: 'q', q: { id: qid, kind: 'choice', n: q.choices.length, html: q.q, choices: q.choices, top: '문제 ' + (i + 1) + ' / ' + qs.length } });
      if (st.solved) live.bcast({ t: 'rev', id: qid, a: q.a });
    };
    const startLive = () => {
      if (!live && !M.isTeacher()) return;
      if (live) { live.close(); live = null; M.clear(livePane); render(); return; }
      if (!M.live) return;
      live = M.live.host({ app: 'poll', el: root, welcome: () => ({ title: '퀴즈', q: qid ? { id: qid, kind: 'choice', n: qs[i].choices.length, html: qs[i].q, choices: qs[i].choices, top: '문제 ' + (i + 1) + ' / ' + qs.length } : null, rev: state[i].solved ? { id: qid, a: qs[i].a } : null }),
        onMsg: (c, m) => { if (m.t === 'a' && m.id === qid && !state[i].solved) { ans.set(c.cid, m.v | 0); render(); } }, onRoster: () => render() });
      M.clear(livePane).append(M.live.panel(live, { small: true }));
      sendQ(); render();
    };
    function render() {
      const q = qs[i], st = state[i];
      M.clear(head).append(M.h('span', { class: 'qno' }, `문제 ${i + 1} / ${qs.length}`), score);
      const solvedCnt = state.filter((s) => s.first === true).length;
      score.innerHTML = `한 번에 맞힌 문제 <b>${solvedCnt}</b>개` + (live ? ` · 휴대폰 응답 <b>${ans.size}</b> / ${live.on.length}명` : '');
      M.clear(box);
      box.append(M.h('div', { class: 'qq', html: q.q }));
      if (q.fig) box.append(M.h('div', { class: 'qfig', html: q.fig }));
      const ch = M.h('div', { class: 'qch' + (q.choices.length > 4 || q.wide ? ' many' : '') });
      const cnt = q.choices.map(() => 0); ans.forEach((v) => { if (cnt[v] != null) cnt[v]++; });
      q.choices.forEach((c, k) => {
        const cls = st.picked.includes(k) ? (k === q.a ? ' right' : ' wrong') : (st.solved && k === q.a ? ' right' : '');
        const b = M.h('button', { class: 'qc' + cls, onclick: () => {
          if (st.solved) return;
          st.picked.push(k);
          if (st.first === null) st.first = k === q.a;
          if (k === q.a) { st.solved = true; M.cheer('정답!'); if (live) live.bcast({ t: 'rev', id: qid, a: q.a }); if (!st.re) tell(q, st); } else { M.cheer('다시 생각해 봐요', 'bad'); if (boss) boss.miss(); }
          render();
        } }, M.qShape ? M.qShape(k) : M.h('span', { class: 'qk' }, '①②③④⑤⑥'[k]), M.h('span', { html: c }), cls ? M.h('span', { class: 'sr-only' }, / right/.test(cls) ? ' (정답)' : ' (오답)') : null, live && (st.solved || ans.size) ? M.h('em', { class: 'qcnt' }, st.solved ? cnt[k] + '명' : '') : null);
        ch.append(b);
      });
      box.append(ch);
      if (st.solved && q.ex) box.append(M.h('div', { class: 'qex', html: '<b>풀이</b> ' + q.ex }));
      M.clear(dots);
      qs.forEach((_, k) => dots.append(M.h('button', { class: 'qd' + (k === i ? ' on' : '') + (state[k].solved ? ' ok' : ''), 'aria-label': (k + 1) + '번 문제' + (state[k].solved ? ', 풀었음' : ''), 'aria-current': k === i ? 'true' : null, onclick: () => { i = k; render(); sendQ(); } }, k + 1)));
      M.clear(foot).append(
        M.btn('◀ 이전', () => { if (i > 0) { i--; render(); sendQ(); } }, 'ghost'),
        M.btn('정답 보기', () => { if (st.solved) return; st.solved = true; st.shown = true; if (st.first === null) st.first = false; if (live) live.bcast({ t: 'rev', id: qid, a: q.a }); if (!st.re) tell(q, st); render(); }, 'ghost'),
        M.btn('다음 ▶', () => { if (i < qs.length - 1) { i++; render(); sendQ(); } }, 'primary'));
      const wr = M.learn && M.learn.wrong ? M.learn.wrong() : [];
      M.clear(tools).append(
        qs.length < qs0.length ? M.btn('전체 문제 풀기', () => { qs = qs0.slice(); state = qs.map(() => ({ picked: [], solved: false, first: null })); i = 0; render(); sendQ(); }, 'sm') : wr.length ? M.btn('틀린 문제만 풀기 (' + wr.length + ')', () => { onlyWrong(wr); render(); sendQ(); }, 'sm') : null,
        M.btn('문제·보기 섞기', shuffleAll, 'sm ghost'),
        M.live ? M.btn(live ? '휴대폰 답 받기 끄기' : '휴대폰으로 답 받기', startLive, 'sm' + (live ? ' on' : ' ghost') + ' t-only') : null);
      if (boss) boss.sync({ n: qs.length, hit: state.filter((s) => s.solved && !s.shown).length, shown: state.filter((s) => s.shown).length, done: state.every((s) => s.solved) });
    }
    /* '내 학습'에서 틀린 문제 다시 풀기를 눌러 온 경우 */
    try { const w = sessionStorage.getItem('jm-wrong'); if (w && location.hash.endsWith('/' + w)) { sessionStorage.removeItem('jm-wrong'); const r = M.learn && M.learn.prog[w]; const ks = r && r.q ? r.q.w : []; if (ks.length) onlyWrong(ks); } } catch (e) {}
    render();
    const col = M.h('div', { class: 'qmain' }, tools, livePane, head, box, foot, dots);
    root.append(col); if (boss) { root.classList.add('has-boss'); root.append(boss.el); }
    return root;
  };

  /* ---------- 둘 중 하나 고르기 게임 ---------- */
  M.sortGame = ({ items, bins, rounds = items.length, prompt = '' }) => {
    let list = M.shuffle(items).slice(0, rounds), i = 0, ok = 0, streak = 0, answered = false;
    const card = M.h('div', { class: 'bigcard' });
    const fb = M.h('div', { class: 'fb', 'aria-live': 'polite' });
    const binsEl = M.h('div', { class: 'bins' });
    const stat = M.h('div', { class: 'gstat' });
    const nextB = M.btn('다음 ▶', () => { i++; render(); }, 'primary');
    const restart = M.btn('처음부터', () => { list = M.shuffle(items).slice(0, rounds); i = 0; ok = 0; streak = 0; render(); }, 'ghost');
    function render() {
      answered = false;
      stat.innerHTML = `<span>${Math.min(i + 1, list.length)} / ${list.length}</span><span>맞힌 개수 <b>${ok}</b></span><span>연속 <b>${streak}</b></span>`;
      M.clear(fb); nextB.style.visibility = 'hidden';
      if (i >= list.length) {
        card.innerHTML = `<div class="done">끝! ${list.length}문제 중 <b>${ok}</b>개 정답</div>`;
        M.clear(binsEl); return;
      }
      card.innerHTML = list[i].html;
      M.clear(binsEl);
      bins.forEach((b) => binsEl.append(M.h('button', { class: 'bin', style: { '--c': b.color }, onclick: () => choose(b.key) }, M.h('b', { html: b.label }), b.sub ? M.h('small', { html: b.sub }) : null)));
    }
    function choose(k) {
      if (answered) return; answered = true;
      const it = list[i];
      const good = it.bin === k;
      if (good) { ok++; streak++; M.cheer(streak >= 3 ? `${streak}연속 정답!` : '정답!'); } else { streak = 0; M.cheer('아쉬워요', 'bad'); M.shake(card); }
      [...binsEl.children].forEach((b, idx) => { b.classList.add(bins[idx].key === it.bin ? 'right' : 'dim'); });
      fb.innerHTML = `<b class="${good ? 'g' : 'r'}">${good ? '정답' : '오답'}</b> ${it.why || ''}`;
      nextB.style.visibility = 'visible';
      stat.innerHTML = `<span>${i + 1} / ${list.length}</span><span>맞힌 개수 <b>${ok}</b></span><span>연속 <b>${streak}</b></span>`;
    }
    render();
    return M.h('div', { class: 'sortgame' }, prompt ? M.h('div', { class: 'gprompt', html: prompt }) : null, stat, card, binsEl, fb, M.h('div', { class: 'gctrl' }, restart, nextB));
  };
})();
