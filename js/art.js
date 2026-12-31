/* 공통 그림 도구 (core.js 바로 뒤에 읽는다)
   규칙: 빛은 왼쪽 위에서 온다. 그림자는 오른쪽 아래로, 바닥에 닿는 진한 그림자와 넓게 퍼지는 흐린 그림자 두 겹.
   M.art.quiet()                      움직임을 줄여야 하는가 (구름 꺼짐, 움직임 줄이기 설정)
   M.art.mat.wood(c) metal(c) glass(c) paper(c) fabric(c) brick(c) grass() soil() water() leather(c) stone(c)  → fill 값
   M.art.person({h, hair, hairC, skin, top, bottom, look, face, pose, glasses})  발끝이 (0,0)인 인물 <g>.  g.pose(이름, 걸음) g.face(표정) g.look(-1..1)
   M.art.PEOPLE.jiu / minjun / seoa / doyun / haneul / teacher                    고정 등장인물 (활동끼리 같은 얼굴)
   M.art.scene(kind, {x, y, w, h, ground, seed})  거리감 있는 배경 <g>: field mount sea city school night room gym
   M.art.tree(x, y, k, {kind}) bush cloud house building lamp grass flower flag     (x, y)는 바닥 가운데
   M.art.desk(kind, {w, h, mat, pad}) 위에서 본 작업대(craft restore tile water)  M.art.wallDeco  scene('room', {deco: 'studio' | 'frames' | 'shelf' | 'lamp'})  M.art.tool(이름, x, y, 각, 배율)
   M.art.sheet(g, 점들, 색, {edge, sw})  색종이 조각 (그림자, 두께, 종이 결)   카드 뒷면 무늬는 class ja-back
   표정: smile calm happy(기쁨) think(고민) wow(놀람) sad(아쉬움). M.cheer의 정답/오답에는 g.mood로 저절로 잠깐 반응한다
   M.art.shadow(x, y, rx)             두 겹 바닥 그림자
   M.art.tween(ms, fn, ease, done)    숫자 움직임. ease: out inout in bounce back heavy spring
   M.art.drop(el, {h, heavy})  M.art.pop(el)  M.art.nudge(el)   떨어져 눌림 / 톡 나타남 / 고개 젓기
   M.art.burst(svg, x, y, {kind, n, spread})  kind: star confetti spark dust drop snow leaf
   M.art.win(svg, x, y)               성공 표시 (빛 고리 + 조각)
   M.art.count(el, from, to, ms, fmt) 숫자가 올라가는 표시 */
(function () {
  const { s } = M, mix = M.mixColor, core = M.d3;
  const quiet = () => document.body.classList.contains('lite') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hexOk = (c) => /^#([0-9a-f]{3}|[0-9a-f]{6})/i.test(String(c).trim());
  const key = (c) => String(c).replace(/[^\w]/g, '');

  /* ---------- 빛과 그림자 규칙 ---------- */
  const SH = [['jm-sh', '-30%', '170%', '<feDropShadow dx=".9" dy="1.3" stdDeviation=".8" flood-color="#0f2340" flood-opacity=".3" result="a"/><feDropShadow in="a" dx="2.2" dy="4.6" stdDeviation="3.6" flood-color="#0f2340" flood-opacity=".2"/>'],
    ['jm-sh-lg', '-40%', '190%', '<feDropShadow dx="1.4" dy="2.2" stdDeviation="1.3" flood-color="#0f2340" flood-opacity=".26" result="a"/><feDropShadow in="a" dx="4.5" dy="11" stdDeviation="8" flood-color="#0f2340" flood-opacity=".26"/>']];
  const defs = () => {
    const d = core.ensure0 ? core.ensure0() : core.ensure();
    if (!d.dataset.art) {
      d.dataset.art = '1';
      SH.forEach(([id, a, b, inner]) => { const f = d.querySelector('#' + id); if (f) { f.setAttribute('x', a); f.setAttribute('y', a); f.setAttribute('width', b); f.setAttribute('height', b); f.innerHTML = inner; } });
      d.insertAdjacentHTML('beforeend',
        '<filter id="ja-soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>' +
        '<filter id="ja-haze" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.1"/></filter>' +
        '<radialGradient id="ja-gsh"><stop offset="0" stop-color="#0d1e35" stop-opacity=".85"/><stop offset=".45" stop-color="#0d1e35" stop-opacity=".5"/><stop offset="1" stop-color="#0d1e35" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="ja-sun"><stop offset="0" stop-color="#fffbe6" stop-opacity="1"/><stop offset=".28" stop-color="#fff3bf" stop-opacity=".75"/><stop offset="1" stop-color="#fff3bf" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="ja-vig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0d1e35" stop-opacity=".12"/></linearGradient>');
    }
    return d;
  };
  const def = (id, html) => { const d = defs(); if (!d.querySelector('#' + id)) d.insertAdjacentHTML('beforeend', html); return 'url(#' + id + ')'; };
  const stops = (a) => a.map(([o, c, op]) => '<stop offset="' + o + '" stop-color="' + c + '"' + (op == null ? '' : ' stop-opacity="' + op + '"') + '/>').join('');
  /* 색: 밝은 곳은 맑게, 그늘은 회색이 아니라 옆 색으로 기울며 깊어진다 (노랑은 주황, 초록은 청록, 파랑은 남색 쪽) */
  const hsl = (c) => { c = String(c).trim(); if (c.length < 7) c = '#' + [...c.slice(1, 4)].map((x) => x + x).join(''); const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), a = Math.max(r, g, b), z = Math.min(r, g, b), d = a - z, l = (a + z) / 2; return [d ? (a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const hexOf = ([H, S, L]) => { H = (H + 360) % 360; S = Math.min(1, S); const a = S * Math.min(L, 1 - L); return '#' + [0, 8, 4].map((n) => { const k = (n + H / 30) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join(''); };
  const W = (c, k) => { const m = mix(c, '#fffefa', k); if (!hexOk(c) || k > .8) return m; const [h, s1, l] = hsl(m); return hexOf([h, s1 * (1 + .16 * k), l]); };
  const B = (c, k) => { if (!hexOk(c)) return c; const [h, s1, l] = hsl(c); if (s1 < .1) return mix(c, '#16294a', k); const t = h < 90 || h > 330 ? -13 : h < 240 ? 13 : 6; return mix(hexOf([h + t * k, s1 * (1 + .3 * k), l * (1 - k * .86)]), '#16294a', k * .22); };

  core.ensure0 = core.ensure; core.ensure = defs;
  core.ball = (c) => (!hexOk(c) ? c : def('ja-ball-' + key(c), '<radialGradient id="ja-ball-' + key(c) + '" cx=".4" cy=".36" r=".72" fx=".33" fy=".25">' + stops([[0, W(c, .86)], [.14, W(c, .5)], [.46, c], [.86, B(c, .4)], [1, B(c, .24)]]) + '</radialGradient>'));
  core.face = (c, dir = 'v') => { if (!hexOk(c)) return c; const id = 'ja-face' + dir + '-' + key(c); return def(id, '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (dir === 'h' ? 1 : 0) + '" y2="' + (dir === 'h' ? 0 : 1) + '">' + stops([[0, W(c, .34)], [.1, W(c, .2)], [.55, c], [1, B(c, .2)]]) + '</linearGradient>'); };
  core.cyl = (c) => (!hexOk(c) ? c : def('ja-cyl-' + key(c), '<linearGradient id="ja-cyl-' + key(c) + '" x1="0" y1="0" x2="1" y2="0">' + stops([[0, B(c, .2)], [.1, c], [.3, W(c, .44)], [.55, c], [.88, B(c, .38)], [1, B(c, .22)]]) + '</linearGradient>'));
  /* 가운데는 진하고 가장자리로 갈수록 옅은 바닥 그림자 */
  core.shadow = (cx, cy, rx, ry, op = .25) => { defs(); return s('ellipse', { cx, cy, rx: rx * 1.28, ry: ry * 1.38, fill: 'url(#ja-gsh)', opacity: Math.min(1, op * 1.75), 'pointer-events': 'none' }); };
  core.box = (x, y, w, hh, dp, c) => {
    const g = s('g', { filter: 'url(#jm-sh)' }), up = dp * .6; defs();
    g.append(
      s('path', { d: `M${x + w},${y} l${dp},${-up} v${hh} l${-dp},${up} Z`, fill: core.face(B(c, .3)) }),
      s('path', { d: `M${x},${y} l${dp},${-up} h${w} l${-dp},${up} Z`, fill: W(c, .36) }),
      s('rect', { x, y, width: w, height: hh, fill: core.face(c) }),
      s('path', { d: `M${x + .7},${y + hh - 1} V${y + .7} H${x + w - .7}`, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, 'stroke-opacity': .55, 'pointer-events': 'none' }));
    return g;
  };
  const shadow = (x, y, rx, op = 1) => { const g = s('g', { 'pointer-events': 'none', opacity: op }); g.append(core.shadow(x + rx * .16, y + rx * .05, rx * 1.12, Math.max(3, rx * .24), .2), core.shadow(x + rx * .03, y, rx * .72, Math.max(2, rx * .12), .34)); return g; };

  /* ---------- 재질 ---------- */
  const pat = (id, w, hh, inner, tr) => def(id, '<pattern id="' + id + '" width="' + w + '" height="' + hh + '" patternUnits="userSpaceOnUse"' + (tr ? ' patternTransform="' + tr + '"' : '') + '>' + inner + '</pattern>');
  const R = (w, hh, f, x = 0, y = 0, o = 1) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" fill="' + f + '" opacity="' + o + '"/>';
  const P = (d, c, w, o = 1) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-opacity="' + o + '" stroke-linecap="round"/>';
  const lin = (id, st, v) => def(id, '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (v === 'h' ? 1 : v === 'd' ? 1 : 0) + '" y2="' + (v === 'h' ? 0 : 1) + '">' + stops(st) + '</linearGradient>');
  /* 질감 타일(assets/tex)은 밝고 어두운 결만 담은 투명 그림이라 어떤 색 위에도 얹힌다. 만드는 법은 README */
  const TEX = { wood: 'assets/tex/wood.webp', plank: 'assets/tex/plank.webp', grass: 'assets/tex/grass.webp', soil: 'assets/tex/soil.webp', stone: 'assets/tex/stone.webp', brick: 'assets/tex/brick.webp', fabric: 'assets/tex/fabric.webp', leather: 'assets/tex/leather.webp', paper: 'assets/tex/paper.webp', asphalt: 'assets/tex/asphalt.webp', concrete: 'assets/tex/concrete.webp', brush: 'assets/tex/brush.webp', sand: 'assets/tex/sand.webp', ripple: 'assets/tex/ripple.webp', tree1: 'assets/tex/tree1.webp', tree2: 'assets/tex/tree2.webp', pine: 'assets/tex/pine.webp', bush: 'assets/tex/bush.webp', maple: 'assets/tex/maple.webp', cherry: 'assets/tex/cherry.webp', cloud: 'assets/tex/cloud.webp', cloud2: 'assets/tex/cloud2.webp' };
  const img = (n, w, hh, x = 0, y = 0, o = 1) => '<image href="' + TEX[n] + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" preserveAspectRatio="none"' + (o < 1 ? ' opacity="' + o + '"' : '') + '/>';
  const tile = (n, c, w, hh, o = {}) => { if (c && hexOk(c) && o.op == null) { const l = hsl(c)[2]; if (l > .74) o = { ...o, op: +(1 - (l - .74) * 2.1).toFixed(2) }; } /* 밝은 면은 결을 옅게: 글자가 먼저 */ const id = 'ja-t-' + n + (o.k || '') + key(c || 'x'); return pat(id, w, hh, (c ? R(w + 2, hh + 2, c, -1, -1) : '') + img(n, w + .6, hh + .6, -.3, -.3, o.op ?? 1), o.tr || ''); };
  const mat = {
    wood: (c = '#c8935a', dir = 'h') => tile('wood', c, 210, 210, { k: dir, tr: dir === 'v' ? 'rotate(90)' : '' }),
    plank: (c = '#cfa477', k = 1) => tile('plank', c, 300 * k, 200 * k, { k: 's' + k * 10 }),
    metal: (c = '#aebfcd', dir = 'v') => { const g = 'ja-metal' + dir + key(c); lin(g, [[0, W(c, .62)], [.16, W(c, .18)], [.3, W(c, .88)], [.48, c], [.72, B(c, .26)], [.86, W(c, .14)], [1, B(c, .34)]], dir); const id = 'ja-t-metal' + dir + key(c); return def(id, '<pattern id="' + id + '" width="1" height="1" patternContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#' + g + ')"/><g' + (dir === 'h' ? ' transform="rotate(90 .5 .5)"' : '') + '>' + img('brush', 1, 1, 0, 0, .75) + '</g></pattern>'); },
    glass: (c = '#bfe3f7') => lin('ja-glass' + key(c), [[0, '#ffffff', .85], [.2, W(c, .5), .42], [.5, c, .26], [.78, c, .42], [1, '#ffffff', .62]], 'd'),
    paper: (c = '#ffffff') => tile('paper', c, 150, 150),
    fabric: (c = '#5b8def') => tile('fabric', c, 60, 60),
    leather: (c = '#8a5a34') => tile('leather', c, 96, 96),
    brick: (c = '#c9745a') => tile('brick', c, 96, 56),
    stone: (c = '#b8c3cc') => tile('stone', c, 176, 132),
    grass: (c = '#7cc46a') => tile('grass', c, 200, 150),
    soil: (c = '#9a6b43') => tile('soil', c, 176, 132),
    sand: (c = '#ecd29a') => tile('sand', c, 190, 190),
    asphalt: (c = '#66727e') => tile('asphalt', c, 130, 130),
    concrete: (c = '#c9d2d9') => tile('concrete', c, 190, 190),
    water: (c = '#5fb7e8') => lin('ja-water' + key(c), [[0, W(c, .72)], [.05, W(c, .34)], [.16, W(c, .16)], [.6, c], [1, B(c, .42)]]),
    ripple: (c, w = 220, hh = 220, op = 1) => tile('ripple', c, w, hh, { k: 'r' + w + 'x' + hh, op }),
  };

  /* ---------- 작은 사물 ---------- */
  const at = (x, y, k = 1) => s('g', { transform: `translate(${x},${y}) scale(${k})` });
  const add = (g, ...a) => { a.forEach((e) => e && g.append(e)); return g; };
  const path = (d, fill, o = {}) => s('path', { d, fill, ...o });
  const cloud = (x, y, k = 1, op = .95) => { const g = at(x, y, k), i = s('g', { class: 'ja-drift', opacity: op, style: { animationDuration: 16 + (Math.abs(x) % 9) + 's' } }); i.append(s('image', { href: TEX[Math.round(Math.abs(x)) % 2 ? 'cloud' : 'cloud2'], x: -66, y: -48, width: 132, height: 66, preserveAspectRatio: 'none' })); g.append(i); return g; };
  const greenish = (c) => { if (!hexOk(c)) return false; const [H, S] = hsl(c); return H > 70 && H < 165 && S > .15; };
  const tree = (x, y, k = 1, o = {}) => {
    const g = at(x, y, k), c = o.c || '#58a955', i = s('g', { class: o.still ? '' : 'ja-sway', style: { animationDelay: -(Math.abs(x * 7) % 5) + 's' } }); g.append(shadow(0, 0, 26));
    const sp = o.kind === 'pine' ? 'pine' : o.kind === 'maple' || o.kind === 'cherry' ? o.kind : !o.c || greenish(c) ? (Math.round(Math.abs(x)) % 2 ? 'tree1' : 'tree2') : '';
    if (sp) { i.append(sp === 'pine' ? s('image', { href: TEX.pine, x: -37, y: -112, width: 74, height: 115, preserveAspectRatio: 'none' }) : s('image', { href: TEX[sp], x: -42, y: -106, width: 84, height: 109 })); g.append(i); return g; }
    g.append(path('M-5,2 Q-3,-20 -4,-44 H4 Q3,-20 6,2 Z', core.cyl('#8d6240')));
    if (o.kind === 'pine') [[0, 34, -26], [0, 28, -48], [0, 21, -69]].forEach(([, w, yy], n) => i.append(path(`M${-w},${yy} Q0,${yy + 10} ${w},${yy} L0,${yy - 38} Z`, core.face(mix(c, '#1f6a55', .5 - n * .1), 'h'))));
    else { i.append(s('ellipse', { cx: 4, cy: -62, rx: 30, ry: 27, fill: B(c, .24) }), s('circle', { cx: -15, cy: -55, r: 19, fill: core.ball(c), 'data-d3': 1 }), s('circle', { cx: 16, cy: -58, r: 20, fill: core.ball(B(c, .06)), 'data-d3': 1 }), s('circle', { cx: -1, cy: -76, r: 23, fill: core.ball(W(c, .08)), 'data-d3': 1 })); [[-10, -82], [6, -70], [-20, -58], [18, -64]].forEach(([a, b]) => i.append(s('ellipse', { cx: a, cy: b, rx: 5, ry: 2.6, fill: '#fff', opacity: .24 }))); }
    g.append(i); return g;
  };
  const bush = (x, y, k = 1, c = '#64b45c') => greenish(c) ? add(at(x, y, k), shadow(0, 0, 28), s('image', { href: TEX.bush, x: -32, y: -35, width: 64, height: 38, preserveAspectRatio: 'none' })) : add(at(x, y, k), shadow(0, 0, 28), s('circle', { cx: -15, cy: -10, r: 13, fill: core.ball(c), 'data-d3': 1 }), s('circle', { cx: 15, cy: -9, r: 12, fill: core.ball(B(c, .08)), 'data-d3': 1 }), s('circle', { cx: 0, cy: -15, r: 16, fill: core.ball(W(c, .06)), 'data-d3': 1 }));
  const grass = (x, y, k = 1, c = '#4f9a48') => { const g = at(x, y, k), i = s('g', { class: 'ja-sway', style: { animationDuration: '3.4s', animationDelay: -(Math.abs(x) % 3) + 's' } }); i.append(s('path', { d: 'M-7,0 Q-8,-9 -13,-14 M-2,0 Q-2,-12 -4,-19 M3,0 Q4,-11 8,-17 M7,0 Q9,-7 14,-10', stroke: c, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' })); g.append(i); return g; };
  const flower = (x, y, k = 1, c = '#ff8fa8') => { const g = at(x, y, k), i = s('g', { class: 'ja-sway' }); i.append(s('path', { d: 'M0,0 Q-1,-12 0,-22', stroke: '#4f9a48', 'stroke-width': 2.4, fill: 'none' })); for (let n = 0; n < 5; n++) { const a = n * 72 * Math.PI / 180; i.append(s('circle', { cx: Math.sin(a) * 5, cy: -26 - Math.cos(a) * 5, r: 4.4, fill: core.ball(c), 'data-d3': 1 })); } i.append(s('circle', { cx: 0, cy: -26, r: 3.4, fill: '#ffd24a', 'data-d3': 1 })); g.append(i); return g; };
  const house = (x, y, k = 1, o = {}) => { const wall = o.wall || '#fff3df', roof = o.roof || '#e2694e'; return add(at(x, y, k), shadow(0, 0, 46), path('M30,-44 l12,-7 V-6 L30,0 Z', B(wall, .22)), s('rect', { x: -32, y: -44, width: 62, height: 44, fill: core.face(wall) }), s('rect', { x: -32, y: -44, width: 62, height: 44, fill: tile('concrete', '', 120, 120, { op: .7 }) }), path('M-40,-42 H36 L33,-38 H-35 Z', '#0b2440', { opacity: .2 }), path('M-40,-42 L-2,-78 L36,-42 Z', core.face(roof)), path('M-40,-42 L-2,-78 L36,-42 Z', tile('brick', '', 34, 20, { k: 'rf', op: .55 })), path('M36,-42 L-2,-78 L10,-84 L48,-49 Z', B(roof, .26)), path('M-40,-42 L-2,-78', 'none', { stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 2 }), s('rect', { x: -24, y: -32, width: 16, height: 14, rx: 2, fill: mat.glass('#8fd0f5'), stroke: '#fff', 'stroke-width': 2.4 }), s('rect', { x: 4, y: -27, width: 15, height: 27, rx: 2, fill: core.face('#9a6b43') }), s('circle', { cx: 15.5, cy: -13, r: 1.5, fill: '#ffd970', 'data-d3': 1 })); };
  const building = (x, y, w, hh, c = '#c6d6e4', o = {}) => { const g = at(x, y), dp = Math.min(18, w * .22); g.append(core.shadow(w * .1, 2, w * .7, 7, .24), path(`M${w / 2},${-hh} l${dp},${-dp * .5} V${-dp * .5} L${w / 2},0 Z`, B(c, .28)), path(`M${-w / 2},${-hh} l${dp},${-dp * .5} h${w} l${-dp},${dp * .5} Z`, W(c, .45)), s('rect', { x: -w / 2, y: -hh, width: w, height: hh, fill: core.face(c) }), s('rect', { x: -w / 2, y: -hh, width: w, height: hh, fill: tile('concrete', '', 190, 190, { op: .8 }) }), s('rect', { x: -w / 2, y: -hh, width: 2.4, height: hh, fill: '#fff', opacity: .45 })); const nx = o.nx || Math.max(1, Math.floor(w / 24)), ny = o.ny || Math.max(1, Math.floor(hh / 30)), gw = w / nx, gh = (hh - 8) / ny; for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) g.append(s('rect', { x: -w / 2 + gw * a + gw * .22, y: -hh + 6 + gh * b + gh * .18, width: gw * .56, height: gh * .52, rx: 1.5, fill: (a * 3 + b * 5) % 7 === 0 ? '#ffe9a8' : mat.glass('#7fb9dd'), stroke: W(c, .6), 'stroke-width': 1 })); return g; };
  const lamp = (x, y, k = 1) => add(at(x, y, k), shadow(0, 0, 14), s('rect', { x: -2.6, y: -92, width: 5.2, height: 92, fill: core.cyl('#51677b') }), s('rect', { x: -8, y: -5, width: 16, height: 6, rx: 2, fill: core.face('#51677b') }), path('M-11,-92 h22 l-4,-15 h-14 z', core.face('#51677b')), s('circle', { cx: 0, cy: -92, r: 26, fill: 'url(#ja-sun)', opacity: .55, 'data-d3': 1, class: 'ja-glow' }));
  const flag = (x, y, k = 1, c = '#ef5b4c') => { const g = at(x, y, k), f = s('g', { class: 'ja-flag' }); f.append(path('M0,-70 q14,-7 26,0 t24,0 v24 q-12,7 -24,0 t-26,0 z', core.face(c, 'h'))); return add(g, shadow(0, 0, 10), s('rect', { x: -2, y: -74, width: 4, height: 74, fill: core.cyl('#a9bac8') }), f, s('circle', { cx: 0, cy: -76, r: 4, fill: core.ball('#f2c14e'), 'data-d3': 1 })); };

  /* ---------- 거리감 있는 배경 ---------- */
  const rng = (n) => { let a = n * 9301 + 49297; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; };
  const ridge = (x, y, w, amp, n, rd, base) => { let d = `M${x},${base} L${x},${y}`; const st = w / n; for (let i = 0; i < n; i++) { const x0 = x + st * i, p = y - amp * (.35 + rd() * .65); d += ` Q${x0 + st * .25},${p + amp * .15} ${x0 + st * .5},${p} T${x0 + st},${y - amp * rd() * .3}`; } return d + ` L${x + w},${base} Z`; };
  const scene = (kind = 'field', o = {}) => {
    const x = o.x || 0, y = o.y || 0, w = o.w || 960, hh = o.h || 460, gy = o.ground ?? y + hh * .7, rd = rng(o.seed || 3), g = s('g', { class: 'ja-scene', 'pointer-events': 'none' }), id = 'jac' + Math.random().toString(36).slice(2, 8);
    defs(); g.append(s('clipPath', { id })); g.firstChild.append(s('rect', { x, y, width: w, height: hh, rx: o.rx ?? 0 })); g.setAttribute('clip-path', `url(#${id})`);
    const bg = (a, b, c) => g.append(s('rect', { x, y, width: w, height: gy - y + 2, fill: lin('ja-sky' + key(a + b + c), [[0, a], [.6, b], [1, c]]) }));
    const floor = (f, f2) => { g.append(s('rect', { x, y: gy, width: w, height: y + hh - gy, fill: f })); if (f2) g.append(s('rect', { x, y: gy, width: w, height: y + hh - gy, fill: f2 })); };
    const depth = lin('ja-depth', [[0, '#ffffff', .42], [.3, '#ffffff', .08], [1, '#0b2440', .2]]);
    const haze = (yy, hgt, c = '#ffffff', op = .55) => g.append(s('rect', { x, y: yy - hgt, width: w, height: hgt * 1.2, fill: lin('ja-hz' + key(c), [[0, c, 0], [.75, c, 1], [1, c, .2]]), opacity: op }));
    const H = gy - y;
    if (kind === 'room' || kind === 'gym') {
      const wall = o.wall || (kind === 'gym' ? '#dcebf5' : '#f5ead5'); g.append(s('rect', { x, y, width: w, height: H + 2, fill: lin('ja-wall' + key(wall), [[0, W(wall, .5)], [.7, wall], [1, B(wall, .1)]]) }));
      if (o.deco) g.append(wallDeco(x, y, w, H, o.deco)); if (o.window !== false) { const ww = Math.min(150, w * .2), wx = x + w * .72, wy = y + H * .14, wh = Math.min(ww * .85, H * .5); g.append(s('rect', { x: wx - 6, y: wy - 6, width: ww + 12, height: wh + 12, rx: 4, fill: core.face('#ffffff'), filter: 'url(#jm-sh)' }), s('rect', { x: wx, y: wy, width: ww, height: wh, fill: lin('ja-win', [[0, '#8fd3fb'], [1, '#e3f5ff']]) })); const c1 = cloud(wx + ww * .45, wy + wh * .55, .5); g.append(c1, s('path', { d: `M${wx + ww / 2},${wy} v${wh} M${wx},${wy + wh / 2} h${ww}`, stroke: '#fff', 'stroke-width': 5 }), path(`M${wx - ww * .9},${y + hh} L${wx},${gy} H${wx + ww} L${wx + ww * .35},${y + hh} Z`, '#fff', { opacity: .22 })); }
      g.append(s('rect', { x, y, width: w, height: H + 2, fill: tile('concrete', '', 260, 260, { k: 'wl', op: .5 }) })); floor(mat.plank(o.floor || (kind === 'gym' ? '#dba35c' : '#cf9f6c'), .8), depth); g.append(s('rect', { x, y: gy - 9, width: w, height: 9, fill: core.face('#ffffff') }), s('rect', { x, y: gy, width: w, height: 5, fill: '#0b2440', opacity: .14 }));
      return g;
    }
    if (kind === 'night') {
      bg('#0f2350', '#274a86', '#6f8fc4'); for (let i = 0; i < Math.round(w / 16); i++) g.append(s('circle', { cx: x + rd() * w, cy: y + rd() * H * .75, r: .7 + rd() * 1.5, fill: '#fff', opacity: .5 + rd() * .5, 'data-d3': 1, class: i % 3 ? '' : 'ja-twinkle', style: { animationDelay: -rd() * 4 + 's' } }));
      g.append(s('circle', { cx: x + w * .84, cy: y + H * .22, r: 60, fill: 'url(#ja-sun)', opacity: .4, 'data-d3': 1 }), s('circle', { cx: x + w * .84, cy: y + H * .22, r: 21, fill: core.ball('#fbeec0'), 'data-d3': 1 }), path(ridge(x, gy - H * .12, w, H * .24, 5, rd, gy + 2), '#2b4476'), path(ridge(x, gy - H * .03, w, H * .14, 7, rd, gy + 2), '#1f3560')); floor('#1c3158', depth); return g;
    }
    bg('#3fa6ee', '#93d3fb', '#eaf8ff'); g.append(s('circle', { cx: x + w * .1, cy: y + H * .14, r: Math.min(120, H * .5), fill: 'url(#ja-sun)', opacity: .9, 'data-d3': 1 }));
    const nC = o.clouds ?? Math.max(1, Math.round(w / 330)); for (let i = 0; i < nC; i++) g.append(cloud(x + w * ((i + .55 + rd() * .3) / nC), y + H * (.12 + rd() * .2), (.6 + rd() * .5) * Math.min(1, H / 240)));
    if (kind === 'sea') { g.append(path(ridge(x, gy - 2, w, H * .12, 5, rd, gy + 2), '#a9cfe4')); floor(mat.water('#2f97d6')); g.append(s('rect', { x, y: gy, width: w, height: y + hh - gy, fill: mat.ripple('', 300, 78, .5) }), s('rect', { x, y: gy, width: w, height: 5, fill: '#fff', opacity: .35 })); for (let i = 0; i < 9; i++) { const yy = gy + (y + hh - gy) * ((i + .7) / 9.4), l = 24 + i * 9; for (let j = 0; j < 4; j++) { const xx = x + rd() * w; g.append(s('path', { d: `M${xx - l / 2},${yy} q${l / 4},-4 ${l / 2},0 t${l / 2},0`, stroke: '#fff', 'stroke-opacity': .16 + i * .035, 'stroke-width': 1.2 + i * .22, fill: 'none', class: 'ja-wave', style: { animationDelay: -rd() * 4 + 's' } })); } } haze(gy, H * .2); return g; }
    if (kind !== 'city') g.append(path(ridge(x, gy - H * .16, w, H * (kind === 'mount' ? .5 : .3), 4, rd, gy + 2), lin('ja-mt1', [[0, '#a8cbe4'], [1, '#d5e9f5']])), path(ridge(x, gy - H * .08, w, H * (kind === 'mount' ? .32 : .2), 6, rd, gy + 2), lin('ja-mt2', [[0, '#8ebccb'], [1, '#c4e2e2']])));
    haze(gy, H * .34);
    if (kind === 'city' || kind === 'school') { const n = Math.round(w / 62); for (let i = 0; i < n; i++) { const bw = w / n * (.7 + rd() * .5), bh = H * (.16 + rd() * (kind === 'city' ? .42 : .16)); g.append(s('rect', { x: x + w * i / n, y: gy - bh, width: bw, height: bh, fill: lin('ja-far' + i % 3, [[0, ['#8fb4d2', '#a5bfd8', '#9fb3cf'][i % 3]], [1, '#dcebf6']]), opacity: .95 }), s('rect', { x: x + w * i / n + bw * .1, y: gy - bh + 7, width: bw * .8, height: Math.max(0, bh - 12), fill: pat('ja-fwin', 11, 14, R(5.4, 7, '#ffffff', 2, 2, .5) + R(5.4, 2.6, '#5f88ab', 2, 6.4, .28)) }), s('rect', { x: x + w * i / n + bw * .84, y: gy - bh, width: bw * .16, height: bh, fill: '#42688c', opacity: .16 })); } haze(gy, H * .22); }
    if (kind !== 'city') g.append(path(ridge(x, gy - H * .01, w, H * .09, 5, rd, gy + 3), lin('ja-hill', [[0, '#a3d982'], [1, '#6fb65c']])));
    if (kind === 'city') floor(mat.concrete('#c3cfd8'), depth); else floor(mat.grass(o.grass || '#7cc862'), depth);
    if (o.trees !== 0 && kind !== 'city') { const n = o.trees ?? Math.round(w / 260); for (let i = 0; i < n; i++) g.append(tree(x + w * ((i + .15 + rd() * .7) / n), gy + 3, (.38 + rd() * .24) * Math.min(1.2, H / 230), { kind: rd() > .65 ? 'pine' : '' })); }
    const gh = y + hh - gy; if (gh > 40 && kind !== 'city') for (let i = 0; i < Math.round(w / 120); i++) g.append(grass(x + rd() * w, gy + gh * (.35 + rd() * .6), .5 + rd() * .5, '#5aa650'));
    return g;
  };

  /* ---------- 작업대와 소품 ----------
     desk(kind, {x, y, w, h, wood, mat, pad, at})  위에서 내려다본 작업대. 소품은 귀퉁이에만, 옅게. kind: craft restore tile water
     wallDeco(x, y, w, h, kind)  벽 위쪽의 옅은 소품. kind: studio shop factory */
  const TOOL = {
    pencil: () => [path('M-52,-5 H34 L50,0 L34,5 H-52 Z', '#efb43c'), path('M-52,-1.6 H34 V1.6 H-52 Z', '#fbd981'), path('M34,-5 L50,0 L34,5 Z', '#f6dfb8'), path('M44,-1.9 L50,0 L44,1.9 Z', '#4a3a2c'), s('rect', { x: -60, y: -5, width: 9, height: 10, rx: 2, fill: '#e58d7e' })],
    ruler: () => [s('rect', { x: -66, y: -10, width: 132, height: 20, rx: 3, fill: '#f3d68c', stroke: '#c79d48', 'stroke-width': 1.2 }), path(Array.from({ length: 16 }, (_, i) => `M${-60 + i * 8},-10 v${i % 5 ? 6 : 10}`).join(' '), 'none', { stroke: '#94702b', 'stroke-width': 1.3 })],
    scraps: () => [['#f2a65a', -20, 6, 14], ['#8cc77f', 12, -6, -18], ['#f4cf5e', 26, 16, 34]].map(([c, x, y, r]) => s('rect', { x: x - 15, y: y - 11, width: 30, height: 22, fill: mat.paper(c), transform: `rotate(${r} ${x} ${y})` })),
    scissors: () => [path('M-6,-3 L46,-13 L48,-9 L-4,4 Z M-6,3 L46,13 L48,9 L-4,-4 Z', '#b9b3a6'), ...[-13, 13].map((y) => s('ellipse', { cx: -20, cy: y, rx: 14, ry: 9, fill: 'none', stroke: '#e2794a', 'stroke-width': 6, transform: `rotate(${y > 0 ? -22 : 22} -20 ${y})` })), s('circle', { cx: 2, cy: 0, r: 3, fill: '#7b7466', 'data-d3': 1 })],
    tape: () => [s('circle', { cx: 0, cy: 0, r: 22, fill: '#e9b25a', 'data-d3': 1 }), s('circle', { cx: 0, cy: 0, r: 22, fill: 'none', stroke: '#b98234', 'stroke-width': 1.5, 'data-d3': 1 }), s('circle', { cx: 0, cy: 0, r: 12, fill: '#d9c39a', 'data-d3': 1 }), s('circle', { cx: 0, cy: 0, r: 12, fill: 'none', stroke: '#a9834c', 'stroke-width': 3, 'data-d3': 1 })],
    brush: () => [s('rect', { x: -56, y: -4, width: 66, height: 8, rx: 4, fill: '#b9743c' }), s('rect', { x: 8, y: -7, width: 14, height: 14, fill: '#d6b56a' }), path('M22,-8 H42 Q54,-2 40,8 H22 Z', '#7a5636')],
    lens: () => [s('rect', { x: 16, y: -5, width: 44, height: 10, rx: 5, fill: '#9a6334' }), s('circle', { cx: 0, cy: 0, r: 20, fill: '#fff7e2', stroke: '#c0954b', 'stroke-width': 5, 'data-d3': 1 }), path('M-11,-5 Q-7,-13 2,-13', 'none', { stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round' })],
    shards: () => ['M-26,-6 L-8,-14 L-4,4 L-20,10 Z', 'M4,-12 L22,-8 L14,8 Z', 'M-4,12 L10,14 L6,26 L-8,22 Z'].map((d) => path(d, '#f4e6cb', { stroke: '#b08b57', 'stroke-width': 2, 'stroke-linejoin': 'round' })),
    tag: () => [path('M-34,-14 H22 L36,0 L22,14 H-34 Z', mat.paper('#fdf3d6'), { stroke: '#cfae72', 'stroke-width': 1.4 }), s('circle', { cx: 23, cy: 0, r: 3.4, fill: '#b98c50', 'data-d3': 1 }), path('M-26,-4 H8 M-26,5 H0', 'none', { stroke: '#b59a6c', 'stroke-width': 2.4, 'stroke-linecap': 'round' })],
    trowel: () => [path('M-8,-17 L44,0 L-8,17 Z', '#c9c2b2'), path('M-8,-17 L44,0 L-8,0 Z', '#e6e0d2'), s('rect', { x: -24, y: -3, width: 18, height: 6, fill: '#8f8776' }), s('rect', { x: -60, y: -6.5, width: 38, height: 13, rx: 6.5, fill: '#c67a3c' })],
    tiles: () => [['#f0b45c', 0, 8], ['#e98d62', -5, 1], ['#9ccb86', 3, -6]].map(([c, x, y]) => s('rect', { x: x - 20, y: y - 20, width: 40, height: 40, rx: 3, fill: core.face(c), stroke: B(c, .22), 'stroke-width': 1 })),
    cup: () => [s('circle', { cx: 0, cy: 0, r: 22, fill: '#e98d62', 'data-d3': 1 }), s('circle', { cx: 0, cy: 0, r: 17, fill: '#8b5a34', 'data-d3': 1 }), s('ellipse', { cx: -5, cy: -5, rx: 7, ry: 4, fill: '#b98457' }), path('M20,-6 q16,0 14,11 q-3,8 -16,4', 'none', { stroke: '#e98d62', 'stroke-width': 6 })],
  };
  const KIT = { craft: ['pencil', 'scissors', 'ruler', 'scraps'], restore: ['brush', 'lens', 'tag', 'shards'], tile: ['trowel', 'tiles', 'pencil', 'cup'], water: ['tape', 'pencil', 'cup', 'ruler'] };
  const tool = (n, x, y, r = 0, k = 1) => { const g = s('g', { transform: `translate(${x},${y}) rotate(${r}) scale(${k})` }), sh = s('g', { transform: `rotate(${-r}) translate(3,5) rotate(${r})`, opacity: .16 }); sh.append(s('ellipse', { cx: 0, cy: 4, rx: 48, ry: 14, fill: 'url(#ja-gsh)' })); g.append(sh, ...TOOL[n]()); return g; };
  const desk = (kind = 'craft', o = {}) => {
    const x = o.x || 0, y = o.y || 0, w = o.w || 640, hh = o.h || 440, g = s('g', { class: 'ja-desk', 'pointer-events': 'none' }), box = (f, a = {}) => s('rect', { x, y, width: w, height: hh, fill: f, ...a }); defs();
    const id = 'jad' + Math.random().toString(36).slice(2, 8), cp = s('clipPath', { id }); cp.append(s('rect', { x, y, width: w, height: hh, rx: o.rx || 0 })); g.setAttribute('clip-path', `url(#${id})`);
    g.append(cp, box(mat.wood(o.wood || '#dcb67e')), box('#fff6e2', { opacity: .34 }));
    const p = o.pad ?? 22; if (o.mat !== false) g.append(s('rect', { x: x + p, y: y + p, width: w - p * 2, height: hh - p * 2, rx: 12, fill: mat.paper(o.mat || '#fbf3e0'), filter: 'url(#jm-sh)' }));
    const m = Math.min(w, hh), k = o.k || Math.max(.62, Math.min(1.05, m / 480)), c = [[x + 62 * k, y + 34 * k, -24], [x + w - 58 * k, y + 38 * k, 28], [x + w - 66 * k, y + hh - 34 * k, -16], [x + 56 * k, y + hh - 42 * k, 18]], t = s('g', { opacity: o.op || .62 });
    (o.kit || KIT[kind] || KIT.craft).forEach((n, i) => n && t.append(tool(n, ...c[i], k))); g.append(t, box('url(#ja-vig)', { opacity: .7 })); return g;
  };
  const wallDeco = (x, y, w, hh, kind = 'studio') => {
    const g = s('g', { class: 'ja-deco', 'pointer-events': 'none', opacity: .5 }), k = Math.min(1.2, hh / 130), L = (a) => g.append(...a);
    const lampAt = (px, len) => L([path(`M${px},${y} v${len}`, 'none', { stroke: '#a78a5e', 'stroke-width': 2.4 }), s('circle', { cx: px, cy: y + len + 16 * k, r: 42 * k, fill: 'url(#ja-sun)', 'data-d3': 1 }), path(`M${px - 20 * k},${y + len + 15 * k} q${20 * k},${-30 * k} ${40 * k},0 Z`, core.face('#e89a4a'))]);
    const frame = (px, py, fw, fh, c) => L([s('rect', { x: px, y: py, width: fw, height: fh, rx: 2, fill: core.face('#c89558') }), s('rect', { x: px + 5, y: py + 5, width: fw - 10, height: fh - 10, fill: mat.paper('#fff8e8') }), path(`M${px + 6},${py + fh - 6} L${px + fw * .36},${py + fh * .42} L${px + fw * .58},${py + fh * .7} L${px + fw * .72},${py + fh * .52} L${px + fw - 6},${py + fh - 6} Z`, c)]);
    const shelf = (px, py, sw) => { ['#e98d62', '#f0c25c', '#8cc77f', '#d9a26a', '#ec9f7e'].forEach((c, i) => { const bx = px + 10 + i * (sw - 20) / 5, bh = (24 + (i * 13) % 17) * k; L([s('rect', { x: bx, y: py - bh, width: (sw - 20) / 5 - 7, height: bh, rx: 3, fill: core.face(c) })]); }); L([s('rect', { x: px, y: py, width: sw, height: 7 * k, rx: 2, fill: core.face('#c08b4e') })]); };
    if (kind === 'shop') { const n = Math.round(w / 44), st0 = w / n; for (let i = 0; i < n; i++) L([path(`M${x + i * st0},${y + 8} h${st0} l${-st0 / 2},${24 * k} Z`, ['#f0c25c', '#e98d62', '#8cc77f'][i % 3])]); L([path(`M${x},${y + 8} H${x + w}`, 'none', { stroke: '#a78a5e', 'stroke-width': 2.4 })]); return g; }
    if (kind === 'factory') { const gear = (px, py, r, c) => { let d = ''; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, q = r * (i % 4 < 2 ? 1 : .82); d += (i ? 'L' : 'M') + (px + Math.cos(a) * q).toFixed(1) + ',' + (py + Math.sin(a) * q).toFixed(1); } L([path(d + 'Z', core.face(c)), s('circle', { cx: px, cy: py, r: r * .42, fill: '#fbf0da', 'data-d3': 1 })]); }; gear(x + w * .07, y + hh * .5, 46 * k, '#d9b27a'); gear(x + w * .07 + 62 * k, y + hh * .5 + 44 * k, 30 * k, '#e3a765'); gear(x + w * .9, y + hh * .92, 40 * k, '#d9b27a'); [.27, .73].forEach((q) => lampAt(x + w * q, 26 * k)); return g; }
    if (kind !== 'frames') [.1, .9].forEach((q) => lampAt(x + w * q, 20 * k)); if (kind === 'lamp') return g; if (kind !== 'shelf') frame(x + w * .2, y + hh * .16, 74 * k, 54 * k, '#a9cf97'); if (kind !== 'shelf') frame(x + w * .2 + 88 * k, y + hh * .26, 50 * k, 60 * k, '#f0c47c'); shelf(x + w * .62, y + hh * .62, Math.min(170, w * .22)); return g;
  };
  /* 색종이 조각: 옅은 그림자, 얇은 두께, 종이 결, 왼쪽 위 밝은 테두리. pts는 그대로, 윗면을 돌려준다 */
  const sheet = (g, pts, c = '#ffe2a6', o = {}) => {
    defs(); const P0 = (dx, dy) => pts.map((p) => (p[0] + dx).toFixed(1) + ',' + (p[1] + dy).toFixed(1)).join(' '), pg = (dx, dy, a) => s('polygon', { points: P0(dx, dy), 'stroke-linejoin': 'round', 'pointer-events': 'none', ...a }), t = o.t ?? 3.4, edge = o.edge || B(c, .55), sw = o.sw ?? 4;
    const top = s('polygon', { points: P0(0, 0), 'stroke-linejoin': 'round', fill: mat.paper(c), stroke: sw ? edge : 'none', 'stroke-width': sw, ...(o.a || {}) });
    g.append(pg(6, 10, { fill: '#5a3a12', opacity: .1 }), pg(3, 6, { fill: '#5a3a12', opacity: .15 }), pg(t * .5, t, { fill: B(c, .34), stroke: B(c, .34), 'stroke-width': sw }), top, pg(0, 0, { fill: 'url(#ja-vig)', opacity: .75 }));
    return top;
  };

  /* ---------- 인물 ----------
     키 200 기준으로 그리고 h/200 배로 줄인다. 머리가 조금 큰 3등신, 둥근 얼굴, 같은 눈. */
  const SK = ['#ffd9bd', '#f7c8a2', '#e9b086'];
  const HAIR = {
    short: ['M-37,-150 C-43,-196 -16,-204 2,-203 C28,-203 43,-190 37,-148 C34,-158 30,-164 26,-169 C10,-163 -14,-166 -24,-175 C-29,-168 -34,-160 -37,-150 Z', ''],
    bob: ['M-39,-150 C-44,-198 -14,-205 2,-204 C28,-204 44,-190 39,-150 C36,-160 32,-166 28,-170 C12,-163 -12,-164 -26,-172 C-31,-167 -36,-160 -39,-150 Z', 'M-41,-158 C-45,-128 -38,-116 -27,-116 H27 C38,-116 45,-128 41,-158 Z'],
    pony: ['M-37,-152 C-43,-197 -15,-205 2,-204 C28,-204 43,-191 37,-152 C33,-164 26,-172 14,-178 C4,-170 -18,-164 -30,-166 C-34,-162 -36,-157 -37,-152 Z', 'M26,-186 C54,-196 60,-160 50,-128 C46,-118 38,-122 40,-132 C44,-152 40,-168 24,-176 Z'],
    long: ['M-38,-150 C-44,-198 -14,-206 2,-205 C28,-205 44,-191 38,-150 C34,-164 24,-174 8,-180 C-2,-170 -20,-164 -31,-165 C-35,-160 -37,-155 -38,-150 Z', 'M-41,-160 C-48,-112 -42,-92 -31,-88 H31 C42,-92 48,-112 41,-160 Z'],
    curly: ['M-38,-152 C-50,-160 -46,-182 -34,-185 C-34,-200 -14,-208 -4,-202 C8,-212 28,-204 30,-192 C46,-188 48,-164 38,-152 C36,-160 32,-164 28,-168 C20,-162 12,-170 6,-166 C-2,-162 -10,-170 -16,-165 C-22,-162 -30,-168 -32,-162 Z', ''],
    cap: ['M-38,-164 C-40,-200 -14,-207 2,-206 C26,-206 41,-196 38,-164 Q0,-174 -38,-164 Z M-6,-168 Q30,-176 58,-160 Q32,-158 -6,-162 Z', 'M-37,-166 C-40,-146 -36,-140 -33,-138 L-30,-160 Z M37,-166 C40,-146 36,-140 33,-138 L30,-160 Z'],
  };
  /* 표정: 눈썹, 눈, 입, 볼, 땀방울이 함께 바뀐다. smile 보통, happy 기쁨, calm 차분, think 고민, wow 놀람, sad 아쉬움
     b: 눈썹 [왼쪽, 오른쪽], m: 입 [모양, 0 선 / 1 활짝 / 2 동그랗게], e: 눈 (arc 웃는 눈, big 커진 눈, [dx, dy] 시선), c: 볼 진하기, x: 덧그림 */
  const FACES = {
    smile: { b: ['M-18.5,-159 Q-13,-162 -7.5,-159', 'M7.5,-159 Q13,-162 18.5,-159'], m: ['M-9,-131 Q0,-121 9,-131', 0], e: [0, 0], c: .38 },
    calm: { b: ['M-18.5,-159 Q-13,-161 -7.5,-159', 'M7.5,-159 Q13,-161 18.5,-159'], m: ['M-6,-129 Q0,-126 6,-129', 0], e: [0, 0], c: .34 },
    happy: { b: ['M-19,-161 Q-13,-166 -7,-161', 'M7,-161 Q13,-166 19,-161'], m: ['M-12,-134 Q0,-130.5 12,-134 Q11,-116 0,-116 Q-11,-116 -12,-134 Z', 1], e: 'arc', c: .62 },
    think: { b: ['M-19,-158 Q-13,-158.5 -6.5,-155', 'M7,-163 Q13,-168 19.5,-163.5'], m: ['M-7,-126 Q-3.5,-130.5 0,-127.5 T8,-129.5', 0], e: [2.2, -2], c: .3, x: 'sweat' },
    wow: { b: ['M-20,-164 Q-13,-171 -6.5,-165.5', 'M6.5,-165.5 Q13,-171 20,-164'], m: ['M0,-134 a6.4,8.6 0 1 0 .1,0 Z', 2], e: 'big', c: .5, x: 'pop' },
    sad: { b: ['M-20,-155.5 Q-14,-158 -7,-163', 'M7,-163 Q14,-158 20,-155.5'], m: ['M-9.5,-122 Q0,-132.5 9.5,-122', 0], e: [0, 1.8], c: .3, x: 'tear' },
  };
  const ARMS = { /* [팔꿈치 x, y, 손 x, y] 왼쪽 / 오른쪽 */
    stand: [[-31, -84, -29, -62], [31, -84, 29, -62]], wave: [[-31, -84, -29, -62], [42, -112, 50, -150]], point: [[-31, -84, -29, -62], [46, -100, 76, -106]], pointL: [[-46, -100, -76, -106], [31, -84, 29, -62]], hold: [[-32, -84, -12, -76], [32, -84, 12, -76]], cheer: [[-44, -116, -46, -154], [44, -116, 46, -154]], think: [[-32, -84, -12, -80], [34, -90, 15, -118]], push: [[-14, -88, 34, -92], [38, -88, 60, -96]], sit: [[-28, -84, -6, -70], [30, -84, 26, -68]], up: [[-31, -84, -29, -62], [40, -122, 30, -160]] };
  const person = (o = {}) => {
    const c = { h: 130, hair: 'short', hairC: '#2b3447', skin: 0, top: '#3d8ad6', bottom: '#42547c', shoe: '#ffffff', look: 0, face: 'smile', pose: 'stand', ...o }, sk = typeof c.skin === 'number' ? SK[c.skin] : c.skin;
    const k = c.h / 200, root = s('g', { class: 'ja-person' }), g = s('g', { transform: `scale(${k})` }); defs(); if (c.shadow !== false) root.append(shadow(0, 0, 34 * k)); root.append(g);
    const back = s('g'), legs = s('g'), armB = s('g'), body = s('g'), headG = s('g'), armF = s('g'); g.append(back, armB, legs, body, headG, armF);
    const st = (d, col, w) => s('path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const skinF = def('ja-skin' + key(sk), '<radialGradient id="ja-skin' + key(sk) + '" cx=".42" cy=".36" r=".74">' + stops([[0, W(sk, .42)], [.5, sk], [1, mix(sk, '#b5583a', .28)]]) + '</radialGradient>');
    const hs = HAIR[c.hair] || HAIR.short, hc = c.hair === 'cap' ? (c.capC || '#ef5b4c') : c.hairC, hf = def('ja-hair' + key(hc), '<linearGradient id="ja-hair' + key(hc) + '" x1=".2" y1="0" x2=".7" y2="1">' + stops([[0, W(hc, .36)], [.35, W(hc, .1)], [1, B(hc, .3)]]) + '</linearGradient>');
    /* 몸 */
    body.append(s('rect', { x: -8, y: -122, width: 16, height: 16, rx: 6, fill: mix(sk, '#b5583a', .3) }),
      path('M-12,-116 C-26,-115 -31,-106 -31,-96 L-27,-58 Q0,-51 27,-58 L31,-96 C31,-106 26,-115 12,-116 Q0,-107 -12,-116 Z', lin('ja-top' + key(c.top), [[0, W(c.top, .26)], [.4, c.top], [1, B(c.top, .3)]], 'd')),
      path('M-12,-116 Q0,-105 12,-116 L9,-117.5 Q0,-110 -9,-117.5 Z', c.scrub ? W(c.top, .5) : '#ffffff', { opacity: .85 }), path('M14,-62 Q20,-76 21,-94', 'none', { stroke: B(c.top, .45), 'stroke-opacity': .28, 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
    if (c.scrub) body.append(path('M-11,-116 L0,-98 L11,-116', 'none', { stroke: W(c.top, .55), 'stroke-width': 4, 'stroke-linejoin': 'round' })); if (c.mark) body.append(s('text', { x: 0, y: -74, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: '#fff', text: c.mark }));
    /* 머리 */
    if (hs[1]) back.append(path(hs[1], c.hair === 'cap' ? def('ja-hair' + key(c.hairC), '<linearGradient id="ja-hair' + key(c.hairC) + '" x1=".2" y1="0" x2=".7" y2="1">' + stops([[0, W(c.hairC, .36)], [.35, W(c.hairC, .1)], [1, B(c.hairC, .3)]]) + '</linearGradient>') : hf));
    const ear = (x) => s('ellipse', { cx: x, cy: -146, rx: 6, ry: 8, fill: mix(sk, '#b5583a', .16) });
    const feat = s('g'), eyes = s('g', { class: 'ja-blink', style: { animationDelay: -Math.random() * 5 + 's' } }), brow = s('g'), mouth = s('g');
    const cheeks = [-20, 20].map((x) => s('ellipse', { cx: x, cy: -136, rx: 6.8, ry: 4.3, fill: '#ff8f7f', opacity: .38 })), fx = s('g');
    feat.append(...cheeks, s('path', { d: 'M-1.5,-140 q1.5,2 3,0', stroke: mix(sk, '#a34a2e', .5), 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }), eyes, brow, mouth);
    if (c.glasses) feat.append(...[-13, 13].map((x) => s('circle', { cx: x, cy: -147, r: 10, fill: '#fff', 'fill-opacity': .2, stroke: '#2c3e57', 'stroke-width': 2.4, 'data-d3': 1 })), st('M-3,-148 Q0,-150 3,-148', '#2c3e57', 2.4));
    const eL = ear(-35), eR = ear(35), hairF = path(hs[0], hf), shine = path('M-24,-186 Q-10,-197 10,-196 Q-6,-191 -18,-180 Z', '#fff', { opacity: .26 });
    headG.append(eL, eR, s('ellipse', { cx: 0, cy: -149, rx: 35, ry: 36, fill: skinF }), feat, path('M-34,-158 Q0,-150 34,-160 L30,-172 H-28 Z', '#6b3b20', { opacity: .1 }), hairF, shine, fx);
    const api = root; let cur = c.pose;
    let base = c.face, seen = '', until = 0, tm = 0;
    const paint = (n) => {
      if (seen === n) return; seen = n; const f = FACES[n] || FACES.smile, dk = '#22304a'; [mouth, eyes, brow, fx].forEach((q) => M.clear(q));
      f.b.forEach((d) => brow.append(st(d, B(c.hairC, .1), 3)));
      [-13, 13].forEach((x) => {
        if (f.e === 'arc') eyes.append(st(`M${x - 6},-144.5 Q${x},-153.5 ${x + 6},-144.5`, dk, 3.3));
        else if (f.e === 'big') eyes.append(s('ellipse', { cx: x, cy: -147.5, rx: 7.8, ry: 8.8, fill: '#fff', stroke: dk, 'stroke-width': 2 }), s('circle', { cx: x, cy: -147.5, r: 3.7, fill: dk, 'data-d3': 1 }), s('circle', { cx: x - 1.3, cy: -149, r: 1.3, fill: '#fff', 'data-d3': 1 }));
        else eyes.append(s('ellipse', { cx: x + f.e[0], cy: -147 + f.e[1], rx: 4.3, ry: 5.8, fill: dk }), s('circle', { cx: x - 1.4 + f.e[0] * 1.5, cy: -149.4 + f.e[1] * 1.2, r: 1.7, fill: '#fff', 'data-d3': 1 }));
      });
      const [d, k] = f.m; mouth.append(k ? path(d, k === 1 ? '#a83a3a' : '#8f2f38') : st(d, '#8f4038', 3)); if (k === 1) mouth.append(path('M-10.5,-133.3 Q0,-130 10.5,-133.3 L10,-130 Q0,-127 -10,-130 Z', '#fff'), path('M-7,-119.5 Q0,-126 7,-119.5 Q4,-116.4 0,-116.4 Q-4,-116.4 -7,-119.5 Z', '#ff9a94'));
      cheeks.forEach((q) => q.setAttribute('opacity', f.c));
      const dropAt = (x, y, z) => fx.append(path(`M${x},${y} q${z * .9},${z * 1.2} 0,${z * 2} q${-z * .9},${-z * .8} 0,${-z * 2} Z`, '#8fd3f7', { stroke: '#3f9fd0', 'stroke-width': 1.2 }));
      if (f.x === 'sweat') dropAt(31, -164, 8.5); if (f.x === 'tear') dropAt(-26, -146, 7.5);
      if (f.x === 'pop') fx.append(st('M38,-200 l8,-11 M47,-188 l13,-6 M-38,-200 l-8,-11 M-47,-188 l-13,-6', '#f08a24', 4));
    };
    api.face = (n) => { base = FACES[n] ? n : 'smile'; if (Date.now() < until && /smile|calm|think/.test(base)) return api; until = 0; clearTimeout(tm); paint(base); return api; };
    /* 정답과 오답에 잠깐 반응하고 원래 표정으로 돌아온다 (M.cheer가 부른다) */
    api.mood = (n, ms = 2200) => { if (c.h < 54 || (n === 'happy' && !/smile|calm|think/.test(base)) || (n === 'sad' && base === 'wow')) return api; until = Date.now() + ms; clearTimeout(tm); paint(n); tm = setTimeout(() => { until = 0; paint(base); }, ms); return api; };
    api.look = (v) => { v = Math.max(-1, Math.min(1, v)); feat.setAttribute('transform', `translate(${v * 10},0)`); eL.style.display = v < -.6 ? 'none' : ''; eR.style.display = v > .6 ? 'none' : ''; back.setAttribute('transform', c.hair === 'pony' && v > .3 ? 'scale(-1,1)' : ''); hairF.setAttribute('transform', c.hair === 'cap' && v < -.3 ? 'scale(-1,1)' : ''); return api; };
    api.pose = (name, ph = 0) => {
      cur = name; M.clear(legs); M.clear(armF); M.clear(armB); const walk = name === 'walk' || name === 'run', amp = name === 'run' ? 26 : 17, sw = walk ? Math.sin(ph) * amp : 0, bot = c.bottom, dk = B(bot, .2);
      const leg = (hx, fx, fy, kx, ky, col) => { legs.append(st(`M${hx},-58 Q${kx},${ky} ${fx},${fy - 8}`, col, 17), s('path', { d: `M${fx - 8},${fy} q-2,-11 7,-11 q12,0 15,8 q0,3 -3,3 z`, fill: core.face(c.shoe), stroke: B(c.shoe, .3), 'stroke-width': 1.2 })); };
      if (name === 'sit') { legs.append(st('M-10,-58 L22,-54 L26,-10', dk, 17), st('M8,-56 L36,-52 L40,-10', bot, 17), s('path', { d: 'M18,0 q-1,-11 8,-11 q12,0 14,8 q0,3 -3,3 z M32,0 q-1,-11 8,-11 q12,0 14,8 q0,3 -3,3 z', fill: core.face(c.shoe), stroke: B(c.shoe, .3), 'stroke-width': 1.2 })); }
      else if (walk) { const l1 = Math.max(0, Math.cos(ph)) * 7, l2 = Math.max(0, -Math.cos(ph)) * 7; leg(4, -sw, -l2, 6 - sw * .3, -32, dk); leg(-3, sw, -l1, -1 + sw * .5, -32, bot); }
      else { leg(12, 13, 0, 13, -30, bot); leg(-12, -13, 0, -13, -30, bot); }
      const A = walk ? [[-24 - sw * .5, -84, -20 - sw * 1.2, -66], [24 + sw * .5, -84, 20 + sw * 1.2, -66]] : ARMS[name] || ARMS.stand;
      const arm = (q, sx, back2) => { const [ex, ey, hx, hy] = q, t = back2 ? armB : armF, col = back2 ? B(c.top, .14) : c.top; t.append(st(`M${ex},${ey} L${hx},${hy}`, back2 ? mix(sk, '#b5583a', .2) : sk, 10.5), st(`M${sx},-104 Q${sx * 1.25},-94 ${ex},${ey}`, col, 14), st(`M${sx},-105 Q${sx * 1.2},-97 ${(ex + sx) / 2},${(ey - 104) / 2 - 2}`, W(col, .4), 3), s('circle', { cx: hx, cy: hy, r: 7, fill: skinF, 'data-d3': 1 })); };
      arm(A[0], -24, walk); arm(A[1], 24, false); g.setAttribute('transform', `scale(${k}) translate(0,${walk ? -Math.abs(Math.cos(ph)) * 3 : 0})`); return api;
    };
    api.hand = (i = 1) => { const A = ARMS[cur] || ARMS.stand; return { x: A[i][2] * k, y: A[i][3] * k }; };
    api.k = k; api.inner = g; api.pose(c.pose, c.ph || 0); api.face(c.face); api.look(c.look); return api;
  };
  /* 휠체어에 앉은 사람: 바퀴가 (0,0)에 닿는다. h는 전체 높이 */
  const wheelchair = (who, hh = 100) => {
    const k = hh / 172, root = s('g', { class: 'ja-person' }), g = s('g', { transform: `scale(${k})` }); root.append(g);
    const wheel = (cx, cy, r, op = 1) => { const w = s('g', { opacity: op }); w.append(s('circle', { cx, cy, r, fill: 'none', stroke: '#2b3a4d', 'stroke-width': r > 20 ? 7 : 5, 'data-d3': 1 }), s('circle', { cx, cy, r: r - (r > 20 ? 5 : 3), fill: '#fff', 'fill-opacity': .25, stroke: '#cdd9e4', 'stroke-width': 2.4, 'data-d3': 1 })); for (let i = 0; i < (r > 20 ? 10 : 5); i++) { const a = i * Math.PI * 2 / (r > 20 ? 10 : 5); w.append(s('line', { x1: cx, y1: cy, x2: cx + Math.cos(a) * (r - 4), y2: cy + Math.sin(a) * (r - 4), stroke: '#b9c8d6', 'stroke-width': 1.5 })); } w.append(s('circle', { cx, cy, r: r > 20 ? 6 : 3, fill: core.ball('#8fa3b5'), 'data-d3': 1 })); return w; };
    const bar = (d, c = '#4d6378', w = 6) => s('path', { d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    who.inner && who.inner.setAttribute('transform', 'scale(.78)'); const pg = s('g', { transform: 'translate(-4,-12)' }); pg.append(who);
    g.append(wheel(6, -34, 32, .5), bar('M-30,-108 L-24,-46 H24 L34,-12 H48'), bar('M-44,-110 H-30', '#2b3a4d', 7), s('rect', { x: -32, y: -104, width: 11, height: 56, rx: 5, fill: core.face('#2f8fe0'), transform: 'rotate(-5 -26 -76)' }), s('rect', { x: -26, y: -54, width: 54, height: 10, rx: 5, fill: core.face('#2f8fe0') }), pg, wheel(-4, -34, 34), wheel(40, -10, 10)); return root;
  };
  const PEOPLE = {
    jiu: { hair: 'bob', hairC: '#3a2c2a', top: '#ff8a7a', bottom: '#3f5684', skin: 0 }, minjun: { hair: 'short', hairC: '#24304a', top: '#2f8fe0', bottom: '#4b5b78', skin: 1 }, seoa: { hair: 'pony', hairC: '#5a3a28', top: '#ffc94d', bottom: '#3e6fb0', skin: 0 },
    doyun: { hair: 'curly', hairC: '#2f2a35', top: '#35b58a', bottom: '#46506b', skin: 2 }, haneul: { hair: 'cap', hairC: '#2b3447', capC: '#2f8fe0', top: '#ffffff', bottom: '#3b6ea5', skin: 1 }, teacher: { hair: 'long', hairC: '#3b2b2b', top: '#1f9e8f', bottom: '#1b877b', skin: 0, scrub: true, glasses: false },
  };
  Object.keys(PEOPLE).forEach((n) => { const b = PEOPLE[n]; PEOPLE[n] = (o = {}) => person({ ...b, ...o }); });

  /* ---------- 움직임 ---------- */
  const E = { out: (t) => 1 - (1 - t) ** 3, in: (t) => t * t, inout: (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), heavy: (t) => (t < .62 ? (t / .62) ** 2.4 : 1 - Math.sin((t - .62) / .38 * Math.PI) * .035), back: (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, spring: (t) => (t >= 1 ? 1 : 1 - Math.exp(-6.5 * t) * Math.cos(13 * t)), bounce: (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; } };
  const tween = (ms, fn, ease = 'out', done) => { const e = typeof ease === 'function' ? ease : E[ease] || E.out; let on = true, t0 = null; if (quiet()) { fn(1); done && done(); return () => {}; } const f = (t) => { if (!on) return; t0 ??= t; const p = Math.min(1, (t - t0) / ms); fn(p >= 1 ? 1 : e(p)); if (p < 1) requestAnimationFrame(f); else done && done(); }; requestAnimationFrame(f); return () => { on = false; }; };
  /* 움직이는 동안만 감싸는 <g>: 원래 transform을 건드리지 않는다 */
  const wrapped = (el, frames, opt) => {
    const p = el.parentNode; if (!p || quiet() || !el.isConnected) return Promise.resolve(); const w = s('g', { class: 'ja-w' }); p.insertBefore(w, el); w.append(el); const a = w.animate(frames, opt), end = () => { if (w.parentNode) { while (w.firstChild) w.parentNode.insertBefore(w.firstChild, w); w.remove(); } }; return a.finished.then(end, end);
  };
  const drop = (el, o = {}) => { const H = o.h || 90, hv = o.heavy; return wrapped(el, hv ? [{ translate: `0px ${-H}px`, scale: '1 1', easing: 'cubic-bezier(.55,0,.9,.5)' }, { translate: '0px 0px', scale: '1 1', offset: .7, easing: 'ease-out' }, { translate: '0px 0px', scale: '1.035 .95', offset: .8, easing: 'ease-in-out' }, { translate: '0px 0px', scale: '1 1' }] : [{ translate: `0px ${-H}px`, scale: '.97 1.04', easing: 'cubic-bezier(.5,0,.9,.6)' }, { translate: '0px 0px', scale: '1.1 .86', offset: .46, easing: 'cubic-bezier(.1,.5,.5,1)' }, { translate: `0px ${-H * .17}px`, scale: '.98 1.03', offset: .67, easing: 'cubic-bezier(.5,0,.9,.6)' }, { translate: '0px 0px', scale: '1.04 .95', offset: .84, easing: 'ease-out' }, { translate: '0px 0px', scale: '1 1' }], { duration: o.ms || (hv ? 720 : 640), delay: o.delay || 0, fill: 'backwards' }); };
  const pop = (el, o = {}) => wrapped(el, [{ scale: '.2 .2', opacity: 0 }, { scale: '1.14 1.14', opacity: 1, offset: .55 }, { scale: '.96 .96', offset: .78 }, { scale: '1 1', opacity: 1 }], { duration: o.ms || 380, delay: o.delay || 0, easing: 'ease-out', fill: 'backwards' });
  const nudge = (el) => wrapped(el, [{ translate: '0px 0px' }, { translate: '-7px 0px' }, { translate: '6px 0px' }, { translate: '-4px 0px' }, { translate: '0px 0px' }], { duration: 340 });
  const CONF = ['#ff6b6b', '#ffd43b', '#37c98b', '#3aa8ff', '#b28bff', '#ff9f43'];
  const SHAPE = {
    star: (c, z) => path(`M0,${-z} L${z * .29},${-z * .4} L${z * .95},${-z * .31} L${z * .47},${z * .15} L${z * .59},${z * .81} L0,${z * .5} L${-z * .59},${z * .81} L${-z * .47},${z * .15} L${-z * .95},${-z * .31} L${-z * .29},${-z * .4} Z`, c),
    confetti: (c, z) => s('rect', { x: -z * .5, y: -z * .3, width: z, height: z * .6, rx: 1, fill: c }), spark: (c, z) => path(`M0,${-z} Q${z * .12},${-z * .12} ${z},0 Q${z * .12},${z * .12} 0,${z} Q${-z * .12},${z * .12} ${-z},0 Q${-z * .12},${-z * .12} 0,${-z} Z`, c),
    dust: (c, z) => s('circle', { r: z, fill: '#cbb89a', opacity: .55, 'data-d3': 1 }), drop: (c, z) => path(`M0,${-z} Q${z * .8},${z * .2} 0,${z * .7} Q${-z * .8},${z * .2} 0,${-z} Z`, '#6cc3f2'), snow: (c, z) => s('circle', { r: z * .6, fill: '#fff', 'data-d3': 1 }), leaf: (c, z) => path(`M${-z},0 Q0,${-z * .8} ${z},0 Q0,${z * .8} ${-z},0 Z`, '#7ec46a'),
  };
  const burst = (svg, x, y, o = {}) => {
    if (!svg || quiet()) return; const g = s('g', { 'pointer-events': 'none', transform: `translate(${x},${y})` }), kind = o.kind || 'confetti', n = o.n || 18, R0 = o.spread || 110, L = []; svg.append(g);
    for (let i = 0; i < n; i++) { const a = o.dir != null ? o.dir + (Math.random() - .5) * (o.fan || 1.2) : Math.random() * Math.PI * 2, d = R0 * (.45 + Math.random() * .6), el = (SHAPE[kind] || SHAPE.confetti)(o.c || CONF[i % CONF.length], (o.size || 7) * (.7 + Math.random() * .7)), dx = Math.cos(a) * d, dy = Math.sin(a) * d - (kind === 'dust' ? 6 : 26), fall = kind === 'dust' || kind === 'spark' || kind === 'star' ? 0 : 60 + Math.random() * 50, w = s('g'); w.append(el); g.append(w); L.push(w.animate([{ translate: '0px 0px', rotate: '0deg', scale: '.3', opacity: 1 }, { translate: `${dx}px ${dy}px`, rotate: `${(Math.random() - .5) * 500}deg`, scale: '1', opacity: 1, offset: .42, easing: 'ease-in' }, { translate: `${dx * 1.15}px ${dy + fall}px`, rotate: `${(Math.random() - .5) * 900}deg`, scale: kind === 'dust' ? '1.7' : '.8', opacity: 0 }], { duration: (o.ms || 1000) * (.8 + Math.random() * .4), easing: 'cubic-bezier(.12,.7,.4,1)', fill: 'forwards' }).finished); }
    Promise.allSettled(L).then(() => g.remove());
  };
  const win = (svg, x, y, o = {}) => { if (!svg || quiet()) return; const r = s('circle', { cx: x, cy: y, r: 20, fill: 'none', stroke: o.c || '#ffd43b', 'stroke-width': 9, 'data-d3': 1, 'pointer-events': 'none' }); svg.append(r); tween(620, (p) => { r.setAttribute('r', 20 + p * (o.r || 110)); r.setAttribute('stroke-width', 9 * (1 - p)); r.setAttribute('opacity', 1 - p * .8); }, 'out', () => r.remove()); burst(svg, x, y, { kind: 'star', n: 9, spread: 90, size: 9 }); burst(svg, x, y, { kind: 'confetti', n: 16, spread: 140 }); };
  const count = (el, a, b, ms = 700, fmt = (v) => M.num(v, 0)) => tween(ms, (p) => { el.textContent = fmt(p >= 1 ? b : a + (b - a) * p); }, 'out');

  /* 끌기: 들면 떠오르고, 놓으면 착 붙는다 (좌표 계산에는 영향이 없다) */
  const drag0 = M.drag;
  M.drag = (svg, el, mv, end) => {
    drag0(svg, el, mv, end); el.classList.add('ja-dr'); const knob = el.classList.contains('handle') || (el.tagName === 'circle' && +el.getAttribute('r') < 24); if (knob) el.classList.add(el.hasAttribute('transform') || el.tagName !== 'circle' ? 'ja-kg' : 'ja-kn');
    const off = () => { if (!el.classList.contains('ja-lift')) return; el.classList.remove('ja-lift'); el.classList.add('ja-land'); setTimeout(() => el.classList.remove('ja-land'), 340); };
    el.addEventListener('pointerdown', () => el.classList.add('ja-lift')); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.addEventListener(n, off));
  };
  /* 정답이면 지금 보이는 그림 위로 조각이 살짝 튄다 */
  const cheer0 = M.cheer; let last = 0;
  M.cheer = (msg, kind = 'good') => {
    cheer0(msg, kind); if (kind === 'good' || kind === 'bad') document.querySelectorAll('.stage .ja-person').forEach((p) => p.mood && p.mood(kind === 'good' ? 'happy' : 'sad', kind === 'good' ? 2600 : 2200)); if (kind !== 'good' || quiet() || Date.now() - last < 900) return; last = Date.now();
    let best = null, area = 0; document.querySelectorAll('.stage svg').forEach((v) => { const b = v.getBoundingClientRect(), hh = Math.min(b.bottom, innerHeight) - Math.max(b.top, 60); if (hh > 80 && b.width * hh > area && b.width > 220) { area = b.width * hh; best = v; } }); if (!best || best.dataset.noburst) return;
    const vb = best.viewBox.baseVal; if (!vb || !vb.width) return; [.22, .78].forEach((k, i) => burst(best, vb.x + vb.width * k, vb.y + vb.height * .3, { n: 9, spread: vb.width * .11, size: vb.width / 130, dir: -Math.PI / 2 + (i ? -.35 : .35), fan: 1.7 }));
  };
  const BACK = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="108" height="72" viewBox="0 0 108 72"><g fill="none" stroke="#fff1cf" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"><path d="M6,20 l4,-3 5,10 6,-19 h11"/><path d="M43,13 q2,-4 6,-4 h15 M49,10 v16 M59,10 v12 q0,4 4,4"/><path d="M80,13 l11,13 M91,13 l-11,13 M94,9 q1,-4 4,-3 q4,2 -4,8 h6"/><path d="M26,55 h16 M34,48 v.2 M34,62 v.2" stroke-width="3.4"/><path d="M62,63 L78,45 M62,63 h21 M71,63 q0,-6 -3.4,-7.4"/><path d="M-7,48 h14 M0,41 v14 M101,48 h14 M108,41 v14"/></g></svg>');
  M.addCss('art', `
@keyframes jaSway { 0%,100% { rotate: -1.6deg; } 50% { rotate: 1.8deg; } } @keyframes jaDrift { 0%,100% { translate: -9px 0; } 50% { translate: 11px 0; } } @keyframes jaTw { 0%,100% { opacity: .95; } 50% { opacity: .25; } } @keyframes jaWave { 0%,100% { translate: -7px 0; } 50% { translate: 7px 1px; } } @keyframes jaGlow { 0%,100% { opacity: .42; } 50% { opacity: .68; } } @keyframes jaBob { 0%,100% { translate: 0 -2.5px; } 50% { translate: 0 2.5px; } } @keyframes jaBlink { 0%,95.5%,100% { scale: 1 1; } 97.5% { scale: 1 .08; } } @keyframes jaFlag { 0%,100% { transform: skewY(-3deg) scaleX(1); } 50% { transform: skewY(4deg) scaleX(.95); } }
.ja-sway { animation: jaSway 5.2s ease-in-out infinite; } .ja-drift { animation: jaDrift 18s ease-in-out infinite; } .ja-twinkle { animation: jaTw 3.6s ease-in-out infinite; } .ja-wave { animation: jaWave 4.4s ease-in-out infinite; } .ja-glow { animation: jaGlow 3s ease-in-out infinite; } .ja-bob { animation: jaBob 3.4s ease-in-out infinite; } .ja-flag { animation: jaFlag 2.6s ease-in-out infinite; } .ja-blink { animation: jaBlink 5.2s linear infinite; transform-box: fill-box; transform-origin: center; }
.ja-w { transform-box: fill-box; transform-origin: 50% 100%; }
.ja-dr { transition: translate .16s ease-out, filter .16s; } .ja-dr:hover { filter: brightness(1.05) drop-shadow(1px 3px 3px rgba(13,30,53,.28)); }
.ja-lift { translate: 0 -5px; filter: drop-shadow(1px 3px 2px rgba(13,30,53,.18)) drop-shadow(4px 13px 8px rgba(13,30,53,.3)) brightness(1.04) !important; } .ja-kn, .ja-kg { translate: none !important; } .ja-kn { transform-box: fill-box; transform-origin: center; transition: scale .16s cubic-bezier(.3,1.6,.5,1), filter .16s; } .ja-kn.ja-lift { scale: 1.2; }
@keyframes jaLand { 0% { translate: 0 -5px; } 45% { translate: 0 2px; } 72% { translate: 0 -1px; } 100% { translate: 0 0; } } .ja-land:not(.ja-kn):not(.ja-kg) { animation: jaLand .32s ease-out; }
/* 엎어 둔 카드의 뒷면: √ π x² ÷ ∠ 무늬 */
.mcard .ba.ba, .pcell.pcell, .g1-mc i.bk.bk, .ja-back { color: transparent; text-shadow: none; background: url("${BACK}") center / 108px 72px round, linear-gradient(150deg, #f3ab4c, #d9772b 72%, #c5631d); border: 5px solid #fff3d9; box-shadow: inset 0 0 0 2px rgba(150, 70, 14, .45), 0 4px 0 #b3622a, 0 10px 16px rgba(90, 52, 16, .26); }
body.lite .stage [class*="ja-"], body.lite .ja-scene * { animation: none !important; } @media (prefers-reduced-motion: reduce) { [class*="ja-"] { animation: none !important; transition: none !important; } }
`);
  M.art = { desk, tool, wallDeco, sheet, cardBack: BACK, quiet, def, lin, mat, person, wheelchair, PEOPLE, scene, tree, bush, cloud, house, building, lamp, grass, flower, flag, shadow, tween, E, drop, pop, nudge, burst, win, count, W, B, rng, hues: CONF };
  if (document.body) defs();
})();
