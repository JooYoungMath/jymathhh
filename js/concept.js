/* 움직이는 개념 정리 (tools.js 뒤에 읽는다)
   M.concepts = { 개념id: { title, grade, unit, acts: [활동 id], scenes: [{ say, ms }], make(K) } }
   - 활동 화면의 "개념 정리" 맨 위에 붙고(M.onAct), 모두 모은 화면은 #/concept (M.pages.concept)
   - 시간 T: 0 ~ 장면 수. 정수 부분이 장면 번호, 소수 부분이 그 장면의 진행. 모든 움직임은 T만으로 정해지므로 어느 장면으로든 바로 갈 수 있다.
   K.key([[T, 값]...], fn)   T에 따라 값을 이어서 바꾼다 (값은 수 또는 배열)
   K.in(el, T) K.out(el, T) K.dim(el, T, 값) K.draw(path, T, 길이) K.move(el, [[T, dx, dy]...])  나타나기, 사라지기, 옅게, 선 긋기, 옮기기
   K.t(x, y, 글, {s, a, c, h})  수식 글: ^2 ^{12} 지수, @f{a}{b} 분수, @r{2} 근호, @d3 순환마디 점, @B{} @O{} @G{} @P{} @Y{} 색
   K.ok(이름, 그린 값, 맞는 값)  수학 검산 기록 (M.conceptCheck()로 모두 본다) */
(function () {
  const { h, s } = M, W = 440, H = 290, PI = Math.PI, FF = "NanumSquareRound, Pretendard, 'Malgun Gothic', sans-serif";
  const C = { ink: '#10243a', b: '#1266b8', o: '#c8430a', g: '#0b7a50', p: '#7438bd', m: '#5f7890', fb: '#cfe6fb', fo: '#ffd9bf', fg: '#c5edd9', fp: '#e3d3f8', fy: '#ffe9a8', gr: '#dbe8f2' };
  const defs = (M.concepts = M.concepts || {}), quiet = () => (M.art ? M.art.quiet() : document.body.classList.contains('lite') || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const def = (id, o) => { o.scenes = o.scenes.map((x) => (typeof x === 'string' ? { say: x, ms: 2100 } : { say: x[0], ms: x[1] })); defs[id] = o; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), mid = (a, b, k = .5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const degAt = (v, p, q) => { const d = Math.abs(Math.atan2(p[1] - v[1], p[0] - v[0]) - Math.atan2(q[1] - v[1], q[0] - v[0])) * 180 / PI; return d > 180 ? 360 - d : d; };

  /* ---------- 수식 글 짜기 ---------- */
  let mc; const mw = (t, z) => { mc = mc || document.createElement('canvas').getContext('2d'); mc.font = '700 ' + z + 'px ' + FF; return mc.measureText(t).width; };
  const COL = { B: 'b', O: 'o', G: 'g', P: 'p', Y: 'm' };
  const row = (t, z, c, halo) => {
    const L = []; let i = 0; const hs = halo ? { stroke: '#fff', 'stroke-width': z * .2, 'paint-order': 'stroke', 'stroke-linejoin': 'round' } : {};
    const grp = () => { if (t[i] !== '{') return t[i++]; let d = 1, j = ++i; while (d) { if (t[j] === '{') d++; else if (t[j] === '}') d--; j++; } const r = t.slice(i, j - 1); i = j; return r; };
    while (i < t.length) {
      const ch = t[i];
      if (ch === ' ') { i++; L.push({ w: z * .27, up: 0, dn: 0, put() {} }); }
      else if (ch === '^') { i++; const b = row(grp(), z * .7, c, halo); L.push({ w: b.w + 1, up: b.up + z * .4, dn: 0, put: (g, x, y) => b.put(g, x + 1, y - z * .4) }); }
      else if (ch === '@') {
        const k = t[i + 1]; i += 2;
        if (k === 'f') { const a = row(grp(), z * .92, c, halo), b = row(grp(), z * .92, c, halo), w = Math.max(a.w, b.w) + z * .3, m = z * .32; L.push({ w: w + z * .16, up: m + 4 + a.dn + a.up, dn: b.up + b.dn + 4 - m, put: (g, x, y) => { a.put(g, x + z * .08 + (w - a.w) / 2, y - m - 4 - a.dn); b.put(g, x + z * .08 + (w - b.w) / 2, y - m + 5 + b.up); g.append(s('line', { x1: x + z * .08, x2: x + z * .08 + w, y1: y - m, y2: y - m, stroke: c, 'stroke-width': Math.max(1.6, z * .08) })); } }); }
        else if (k === 'r') { const b = row(grp(), z, c, halo), q = z * .46; L.push({ w: b.w + q + 3, up: b.up + 5, dn: b.dn, put: (g, x, y) => { const u = y - b.up - 3; g.append(s('path', { d: `M${x + 1},${y - z * .3} l${z * .11},${-z * .06} L${x + q * .55},${y + 1} L${x + q - 1},${u} H${x + q + b.w + 2}`, fill: 'none', stroke: c, 'stroke-width': Math.max(1.6, z * .08), 'stroke-linejoin': 'round' })); b.put(g, x + q, y); } }); }
        else if (k === 'd') { const b = row(grp(), z, c, halo); L.push({ w: b.w, up: b.up + z * .22, dn: b.dn, put: (g, x, y) => { b.put(g, x, y); g.append(s('circle', { cx: x + b.w / 2, cy: y - z * .9, r: z * .075, fill: c, 'data-d3': 1 })); } }); }
        else L.push(row(grp(), z, C[COL[k]], halo));
      } else { let j = i; while (j < t.length && !' ^@'.includes(t[j])) j++; const r = t.slice(i, j); i = j; L.push({ w: mw(r, z), up: z * .74, dn: z * .2, put: (g, x, y) => g.append(s('text', Object.assign({ x, y, fill: c, 'font-size': z, 'font-weight': 700, 'font-family': FF }, hs), r)) }); }
    }
    return { w: L.reduce((a, b) => a + b.w, 0), up: Math.max(0, ...L.map((b) => b.up)), dn: Math.max(0, ...L.map((b) => b.dn)), put(g, x, y) { L.forEach((b) => { b.put(g, x, y); x += b.w; }); } };
  };

  /* ---------- 그림판 ---------- */
  const E = (p) => p * p * (3 - 2 * p);
  const val = (st, T, lin) => { if (T <= st[0][0]) return st[0][1]; for (let i = 1; i < st.length; i++) if (T <= st[i][0]) { const [a, u] = st[i - 1], [b, v] = st[i]; let p = b > a ? (T - a) / (b - a) : 1; if (!lin) p = E(p); return Array.isArray(u) ? u.map((x, k) => x + (v[k] - x) * p) : u + (v - u) * p; } return st[st.length - 1][1]; };
  const angd = (v, p, q, r) => { const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]); let d = b - a; while (d > PI + 1e-9) d -= 2 * PI; while (d < -PI - 1e-9) d += 2 * PI; return `M${v[0]},${v[1]} L${v[0] + r * Math.cos(a)},${v[1] + r * Math.sin(a)} A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${v[0] + r * Math.cos(b)},${v[1] + r * Math.sin(b)} Z`; };
  const build = (c) => {
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'cq-svg', role: 'img', 'data-flat': 1 }), tr = [], facts = []; let cur = svg;
    const add = (e) => { cur.append(e); return e; }, each = (el, f) => (Array.isArray(el) ? el.flat(9).forEach(f) : f(el));
    const slot = (el, v0) => { el.__o = el.__o || []; const i = el.__o.push(v0) - 1; return (v) => { el.__o[i] = v; const o = el.__o.reduce((a, b) => a * b, 1); el.style.opacity = o; el.style.visibility = o < .01 ? 'hidden' : ''; }; };
    const K = {
      svg, C, W, H, facts, mid, dist, degAt, angd,
      ok: (n, a, e, tol = .01) => facts.push([n, a, e, Math.abs(a - e) <= tol]),
      grp(f) { const g = s('g'); add(g); const o = cur; cur = g; f && f(g); cur = o; return g; },
      key(st, fn, lin) { tr.push({ st, fn, lin, l: null }); },
      in(el, t, d = .28, dy = 6) { each(el, (e) => { const o = slot(e, 0); K.key([[t, 0], [t + d, 1]], (p) => { o(p); if (dy) e.style.translate = p >= 1 ? '' : `0px ${(1 - p) * dy}px`; }); }); return el; },
      out(el, t, d = .2) { each(el, (e) => K.key([[t, 1], [t + d, 0]], slot(e, 1))); return el; },
      dim(el, t, v, d = .25) { each(el, (e) => K.key([[t, 1], [t + d, v]], slot(e, 1))); return el; },
      show(el, a, b) { K.in(el, a); if (b != null) K.out(el, b - .02, .16); return el; },
      draw(el, t, d = .5) { each(el, (e) => { e.setAttribute('pathLength', 1); const o = slot(e, 0); K.key([[t, 0], [t + d, 1]], (p) => { o(p > .001 ? 1 : 0); if (p >= 1) e.removeAttribute('stroke-dasharray'); else { e.setAttribute('stroke-dasharray', '1 1'); e.setAttribute('stroke-dashoffset', 1 - p); } }); }); return el; },
      move(el, st) { K.key(st.map(([t, x, y]) => [t, [x, y]]), ([x, y]) => el.setAttribute('transform', `translate(${x} ${y})`)); return el; },
      t(x, y, str, o = {}) { const z = o.s || 22, b = row(String(str).replace(/-/g, '−'), z, C[o.c] || o.c || C.ink, o.h !== 0), g = s('g'); b.put(g, o.a === 's' ? x : o.a === 'e' ? x - b.w : x - b.w / 2, y); g.w = b.w; return add(g); },
      L: (p, q, c = C.ink, w = 3, o = {}) => add(s('path', Object.assign({ d: `M${p[0]},${p[1]} L${q[0]},${q[1]}`, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round' }, o))),
      P: (d, o = {}) => add(s('path', Object.assign({ d, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, o))),
      G: (pts, fill, st = C.ink, w = 3, o = {}) => add(s('path', Object.assign({ d: 'M' + pts.map((p) => p.join(',')).join(' L') + ' Z', fill, stroke: st, 'stroke-width': w, 'stroke-linejoin': 'round' }, o))),
      R: (x, y, w, ht, fill, o = {}) => add(s('rect', Object.assign({ x, y, width: w, height: ht, fill }, o))),
      O: (x, y, r, fill, o = {}) => add(s('circle', Object.assign({ cx: x, cy: y, r, fill, 'data-d3': 1 }, o))),
      dot: (p, c = C.ink, r = 5) => add(s('circle', { cx: p[0], cy: p[1], r, fill: c, stroke: '#fff', 'stroke-width': 1.5, 'data-d3': 1 })),
      ang(v, p, q, r, f, c, o = {}) { if (o.deg != null) K.ok('각 ' + o.deg + '°', degAt(v, p, q), o.deg, .02); return add(s('path', { d: angd(v, p, q, r), fill: f, stroke: c, 'stroke-width': 2, 'stroke-linejoin': 'round' })); },
      right(v, p, q, z = 13, c = C.ink) { K.ok('직각', degAt(v, p, q), 90, .02); const u = (a) => { const d = dist(v, a); return [(a[0] - v[0]) / d * z, (a[1] - v[1]) / d * z]; }, a = u(p), b = u(q); return add(s('path', { d: `M${v[0] + a[0]},${v[1] + a[1]} l${b[0]},${b[1]} L${v[0] + b[0]},${v[1] + b[1]}`, fill: 'none', stroke: c, 'stroke-width': 2 })); },
      tick(p, q, n = 1, c = C.o) { const d = dist(p, q), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], m = mid(p, q); let a = ''; for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * 6, x = m[0] + u[0] * k, y = m[1] + u[1] * k; a += `M${x - u[1] * 8},${y + u[0] * 8} L${x + u[1] * 8},${y - u[0] * 8} `; } return add(s('path', { d: a, stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round' })); },
      arrow(p, q, t, d, c = C.b, w = 4) { const e = add(s('path', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })), a = Math.atan2(q[1] - p[1], q[0] - p[0]), z = w * 2.4, o = slot(e, 0); K.key([[t, 0], [t + d, 1]], (k) => { o(k > .02 ? 1 : 0); const m = mid(p, q, k); e.setAttribute('d', `M${p[0]},${p[1]} L${m[0]},${m[1]} M${m[0] - z * Math.cos(a - .5)},${m[1] - z * Math.sin(a - .5)} L${m[0]},${m[1]} L${m[0] - z * Math.cos(a + .5)},${m[1] - z * Math.sin(a + .5)}`); }); return e; },
      plane(ox, oy, u, xr, yr, o = {}) {
        const X = (x) => ox + x * u, Y = (y) => oy - y * u; let d = ''; for (let x = Math.ceil(xr[0]); x <= xr[1]; x++) d += `M${X(x)},${Y(yr[0])} V${Y(yr[1])} `; for (let y = Math.ceil(yr[0]); y <= yr[1]; y++) d += `M${X(xr[0])},${Y(y)} H${X(xr[1])} `;
        K.P(d, { stroke: '#cbdae5', 'stroke-width': 1.1 }); K.P(`M${X(xr[0])},${oy} H${X(xr[1]) + 6} m-7,-4 l7,4 l-7,4 M${ox},${Y(yr[0])} V${Y(yr[1]) - 6} m-4,7 l4,-7 l4,7`, { stroke: '#1d3a5c', 'stroke-width': 2.8, 'stroke-linejoin': 'round' });
        K.t(X(xr[1]) + 2, oy + 22, 'x', { s: 20, c: 'm' }); K.t(ox - 13, Y(yr[1]) + 8, 'y', { s: 20, c: 'm' }); if (!o.noO) K.t(ox - 11, oy + 19, 'O', { s: 18, c: 'm' });
        const pt = (x, y) => [X(x), Y(y)], fn = (f, a, b, n = 60) => { let q = ''; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; q += (i ? ' L' : 'M') + X(x).toFixed(2) + ',' + Y(f(x)).toFixed(2); } return q; };
        return { X, Y, pt, fn, u };
      },
    };
    c.make(K);
    return { svg, facts, at(T) { tr.forEach((k) => { const v = val(k.st, T, k.lin), q = String(v); if (k.l !== q) { k.l = q; k.fn(v); } }); } };
  };
  M.conceptCheck = () => Object.keys(defs).map((id) => { const b = build(defs[id]); b.at(defs[id].scenes.length); return [id, b.facts.length, b.facts.filter((f) => !f[3])]; });

  /* ================= 1학년 ================= */
  def('factor', { title: '소인수분해', grade: 1, unit: 'g1u1', acts: ['g1u1a3'], scenes: [
    '60을 두 수의 곱으로 갈라요. 약수 중 가장 작은 소수 2부터 시작해요.', '30은 소수가 아니니까 2로 한 번 더 갈라요.', '15를 3과 5로 가르면 가지 끝에 소수만 남아요.', '가지 끝의 소수를 모두 곱하고, 같은 수의 곱은 거듭제곱으로 써요.'],
  make(K) {
    const N = [[60, 130, 40], [2, 75, 105, 1], [30, 185, 105], [2, 130, 170, 1], [15, 240, 170], [3, 185, 235, 1], [5, 295, 235, 1]], at = [0, .3, .3, 1.2, 1.2, 2.2, 2.2];
    [[0, 1, 0], [0, 2, 0], [2, 3, 1], [2, 4, 1], [4, 5, 2], [4, 6, 2]].forEach(([a, b, t]) => K.draw(K.L([N[a][1], N[a][2] + 14], [N[b][1], N[b][2] - 14], '#8a6a45', 4), t + .05, .35));
    const node = ([v, x, y, p], z = 1) => K.grp(() => { p ? K.O(x, y, 21 * z, C.b) : K.R(x - 25, y - 19, 50, 38, C.fy, { rx: 11, stroke: '#d9a514', 'stroke-width': 2 }); K.t(x, y + 8 * z, v, { s: 23 * z, c: p ? '#fff' : 'ink', h: 0 }); });
    N.forEach((n, i) => { const g = node(n); if (i) K.in(g, at[i]); });
    K.ok('60', 2 * 30, 60); K.ok('30', 2 * 15, 30); K.ok('15', 3 * 5, 15); K.ok('2²×3×5', 2 ** 2 * 3 * 5, 60);
    [1, 3, 5, 6].forEach((i, k) => { const g = node(N[i], .84); K.in(g, 3, .05, 0); K.move(g, [[3.05 + k * .08, 0, 0], [3.4 + k * .08, 262 + k * 50 - N[i][1], 48 - N[i][2]]]); if (k) K.in(K.t(237 + k * 50, 55, '×', { s: 18 }), 3.6); });
    K.in(K.t(336, 118, '60 = @B{2^2 × 3 × 5}', { s: 27 }), 3.75, .2);
  } });

  def('gcdlcm', { title: '최대공약수와 최소공배수', grade: 1, unit: 'g1u1', acts: ['g1u1a5', 'g1u1a6'], scenes: [
    '12와 18을 소인수분해 해서 같은 소인수끼리 줄을 맞춰요.', '두 수에 공통으로 들어 있는 소인수는 2 한 개와 3 한 개예요.', '공통인 소인수만 곱하면 최대공약수, 2 × 3 = 6이에요.', '공통인 것은 한 번씩, 나머지도 빠짐없이 곱하면 최소공배수 36이에요.'],
  make(K) {
    const X = (i) => 152 + i * 54, Y = [30, 86, 158, 222], R = [[2, 2, 3, 0], [2, 0, 3, 3], [2, 0, 3, 0], [2, 2, 3, 3]], nm = ['12', '18', '최대공약수', '최소공배수'], prod = R.map((r) => r.reduce((a, b) => a * (b || 1), 1));
    [12, 18, 6, 36].forEach((v, i) => K.ok(nm[i], prod[i], v));
    const box = (v, i, r) => K.grp(() => { K.R(X(i), Y[r], 44, 40, v === 2 ? C.b : C.g, { rx: 9 }); K.t(X(i) + 22, Y[r] + 29, v, { s: 25, c: '#fff', h: 0 }); });
    const hi = [0, 2].map((i) => K.R(X(i) - 5, Y[0] - 6, 54, 108, C.fy, { rx: 13, stroke: '#e0a800', 'stroke-width': 2 })); K.in(hi, 1.1, .4, 0);
    R.forEach((r, ri) => { K.show(K.t(16, Y[ri] + 28, nm[ri], { a: 's', s: ri < 2 ? 26 : 22, c: ri < 2 ? 'ink' : ri === 2 ? 'b' : 'o' }), [0, .3, 2, 3][ri]); r.forEach((v, i) => { if (!v) return; const g = box(v, i, ri); if (ri < 2) K.in(g, [.05, .4][ri] + i * .07); else { const src = R[0][i] ? 0 : 1; K.in(g, ri + .05, .05, 0); K.move(g, [[ri + .1 + i * .08, 0, Y[src] - Y[ri]], [ri + .55 + i * .08, 0, 0]]); } }); if (ri > 1) K.in(K.t(394, Y[ri] + 29, '= ' + prod[ri], { s: 26, c: ri === 2 ? 'b' : 'o' }), ri + .8, .2); });
    K.in(K.L([14, 142], [426, 142], '#b9cddd', 2), 2, .2, 0);
  } });

  def('intadd', { title: '정수의 덧셈', grade: 1, unit: 'g1u2', acts: ['g1u2a4'], scenes: [
    '수직선의 0에서 출발해요. 양수는 오른쪽, 음수는 왼쪽으로 움직여요.', '+3을 더하면 오른쪽으로 3칸 움직여요.', '이어서 −5를 더하면 왼쪽으로 5칸 움직여요.', '도착한 곳은 −2예요. 절댓값의 차 2에 절댓값이 큰 −5의 부호를 붙인 값이에요.'],
  make(K) {
    const u = 40, X = (v) => 220 + v * u, y = 165; K.ok('3+(−5)', 3 + -5, -2);
    K.P(`M8,${y} H432 M18,${y - 6} L8,${y} L18,${y + 6} M422,${y - 6} L432,${y} L422,${y + 6}`, { stroke: C.ink, 'stroke-width': 3 });
    for (let v = -5; v <= 5; v++) { K.L([X(v), y - 7], [X(v), y + 7], v ? '#5f7890' : C.ink, v ? 2 : 4); K.t(X(v), y + 29, v, { s: 20, c: v ? 'm' : 'ink' }); }
    K.arrow([X(0), 220], [X(3), 220], 1.1, .7, C.b, 5); K.in(K.t(X(3) + 26, 227, '+3', { c: 'b', s: 24 }), 1.6); K.ok('화살표 +3', (X(3) - X(0)) / u, 3);
    K.arrow([X(3), 256], [X(-2), 256], 2.1, .75, C.o, 5); K.in(K.t(X(-2) - 26, 263, '-5', { c: 'o', s: 24 }), 2.7); K.ok('화살표 −5', (X(-2) - X(3)) / u, -5);
    K.in(K.O(X(-2), y, 10, 'none', { stroke: C.g, 'stroke-width': 4 }), 3);
    const w = K.grp(); if (M.art) { const g = M.art.PEOPLE.jiu({ h: 84, shadow: false }); w.append(g); } else K.dot([0, 0], C.g, 9);
    K.key([[0, 0], [1.1, 0], [1.8, 3], [2.1, 3], [2.85, -2]], (v) => w.setAttribute('transform', `translate(${X(v)} ${y - 3})`));
    K.in(K.t(168, 50, '(@B{+3})', { s: 29 }), 1); K.in(K.t(248, 50, '+ (@O{-5})', { s: 29 }), 2);
    K.in(K.t(338, 50, '= @G{-2}', { s: 29 }), 3.15);
  } });

  def('transpose', { title: '이항으로 일차방정식 풀기', grade: 1, unit: 'g1u3', acts: ['g1u3a7', 'g1u3a6'], scenes: [
    '방정식 3x − 4 = x + 6이에요. x가 있는 항은 왼쪽, 수는 오른쪽으로 모을 거예요.', '−4를 우변으로 옮기면 부호가 바뀌어 +4가 돼요. 양변에 4를 더한 것과 같아요.', 'x를 좌변으로 옮기면 −x가 돼요. 이렇게 부호를 바꾸어 다른 변으로 옮기는 것이 이항이에요.', '양쪽을 각각 정리하면 2x = 10이에요.', '양변을 2로 나누면 x = 5예요. 처음 식에 넣으면 양쪽 다 11이 돼요.'],
  make(K) {
    const Y = [42, 94, 146, 198, 250], EQ = 196, o = { s: 28 }; K.R(8, 10, 424, 270, 'none'); K.ok('좌변', 3 * 5 - 4, 11); K.ok('우변', 5 + 6, 11); K.ok('x', 10 / 2, 5);
    K.t(80, Y[0], '3x', o); const m4 = K.t(132, Y[0], '@O{-4}', o); K.t(EQ, Y[0], '=', o); K.t(236, Y[0], '@B{x}', o); K.t(290, Y[0], '+ 6', o);
    const L = (r, t, a) => a.map(([x, q]) => K.in(K.t(x, Y[r], q, o), t));
    L(1, 1.05, [[80, '3x'], [EQ, '='], [236, 'x'], [290, '+ 6']]); L(2, 2.05, [[80, '3x'], [EQ, '='], [236, '6'], [290, '@O{+ 4}']]); L(3, 3.1, [[100, '@B{2x}']]); L(3, 3.3, [[EQ, '='], [252, '@O{10}']]); L(4, 4.1, [[100, 'x'], [EQ, '=']]); L(4, 4.35, [[252, '@G{5}']]);
    const fly = (x0, y0, x1, y1, a, b, t) => { const g = K.grp(), A = s('g'), B = s('g'); g.append(A, B); const pa = K.t(0, 0, a, o), pb = K.t(0, 0, b, o); A.append(pa); B.append(pb); K.in(g, t, .05, 0); K.key([[t + .1, 0], [t + .8, 1]], (p) => { const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - Math.sin(p * PI) * 16; g.setAttribute('transform', `translate(${x} ${y})`); const past = (x - EQ) * (x1 - EQ) > 0; A.style.opacity = past ? 0 : 1; B.style.opacity = past ? 1 : 0; }); };
    fly(132, Y[0], 348, Y[1], '@O{-4}', '@O{+ 4}', 1.05); fly(236, Y[1], 136, Y[2], '@B{x}', '@B{- x}', 2.05);
    K.in(K.t(372, Y[3], '÷ 2', { s: 22, c: 'm' }), 4); K.in(K.t(372, Y[4], '확인 11 = 11', { s: 20, c: 'g' }), 4.6);
  } });

  const table = (K, x, w, rows, hd, c) => { K.R(x, 26, w * 2, 34 * (rows.length + 1), '#fff', { rx: 8, stroke: '#9fc3de', 'stroke-width': 2 }); K.R(x + 1, 27, w * 2 - 2, 33, '#e4f2fd', { rx: 7 }); K.L([x + w, 26], [x + w, 26 + 34 * (rows.length + 1)], '#9fc3de', 1.5); hd.forEach((t, i) => K.t(x + w * (i + .5), 51, t, { s: 22 })); return rows.map((r, i) => K.grp(() => r.forEach((v, j) => K.t(x + w * (j + .5), 85 + 34 * i, v, { s: 22, c: j ? c : 'ink' })))); };
  def('direct', { title: '정비례와 그 그래프', grade: 1, unit: 'g1u4', acts: ['g1u4a5', 'g1u4a7'], scenes: [
    'x가 2배, 3배가 되면 y도 2배, 3배가 되는 관계가 정비례예요.', '순서쌍 (1, 2), (2, 4), (3, 6)을 좌표평면에 점으로 찍어요.', 'x의 값이 모든 수이면 점들이 이어져 원점을 지나는 직선 y = 2x가 돼요.', 'y = ax에서 a의 절댓값이 클수록 그래프는 y축에 가까워져요.'],
  make(K) {
    const g = K.plane(128, 147, 19, [-5.6, 5.6], [-6.5, 6.5]), P = [[1, 2], [2, 4], [3, 6]];
    table(K, 290, 62, P, ['x', 'y'], 'b').forEach((r, i) => K.in(r, .1 + i * .28));
    K.in(K.t(352, 194, '@f{y}{x} = 2로 일정', { s: 20, c: 'm' }), .95, .05); K.out(K.svg.lastChild, 3);
    P.forEach(([x, y], i) => { K.ok('y/x', y / x, 2); K.in(K.dot(g.pt(x, y), C.b, 6), 1.1 + i * .25, .2, -10); });
    K.draw(K.P(g.fn((x) => 2 * x, -3.2, 3.2, 1), { stroke: C.b, 'stroke-width': 4 }), 2.1, .7); K.in(K.t(352, 229, 'y = 2x', { c: 'b', s: 24 }), 2.6);
    K.draw(K.P(g.fn((x) => 4 * x, -1.6, 1.6, 1), { stroke: C.o, 'stroke-width': 3.5 }), 3.05, .5); K.draw(K.P(g.fn((x) => x / 2, -5.4, 5.4, 1), { stroke: C.g, 'stroke-width': 3.5 }), 3.35, .5);
    K.in(K.t(352, 194, 'y = 4x', { c: 'o', s: 24 }), 3.2); K.in(K.t(352, 267, 'y = @f{1}{2}x', { c: 'g', s: 22 }), 3.5);
  } });

  def('inverse', { title: '반비례와 그 그래프', grade: 1, unit: 'g1u4', acts: ['g1u4a6', 'g1u4a7'], scenes: [
    'x가 2배, 3배가 될 때 y가 1/2배, 1/3배가 되는 관계가 반비례예요.', '점마다 가로가 x, 세로가 y인 직사각형을 그리면 넓이 xy가 모두 6이에요.', '사이를 촘촘히 채우면 매끄러운 곡선이 돼요.', 'x가 음수인 쪽도 그리면 한 쌍의 곡선이에요. 축에 점점 가까워지지만 만나지는 않아요.'],
  make(K) {
    const u = 19, g = K.plane(138, 147, u, [-6.5, 6.5], [-6.6, 6.6]), P = [[1, 6], [2, 3], [3, 2], [6, 1]], cs = [C.fb, C.fo, C.fg, C.fp];
    table(K, 302, 58, P, ['x', 'y'], 'b').forEach((r, i) => K.in(r, .08 + i * .22));
    P.forEach(([x, y], i) => { K.ok('xy', x * y, 6); const r = K.R(g.X(0), g.Y(y), x * u, y * u, cs[i], { stroke: C.m, 'stroke-width': 1.5, 'fill-opacity': .75 }); K.ok('넓이', (x * u) * (y * u) / u / u, 6); K.in(r, 1.05 + i * .2, .2, 0); K.dim(r, 2, .25); K.in(K.dot(g.pt(x, y), C.b, 5.5), .5 + i * .1, .2, 0); });
    K.in(K.t(360, 226, 'xy = 6', { s: 25, c: 'o' }), 1.5);
    K.draw(K.P(g.fn((x) => 6 / x, .93, 6.4, 80), { stroke: C.b, 'stroke-width': 4 }), 2.1, .7); K.in(K.t(360, 262, 'y = @f{6}{x}', { s: 24, c: 'b' }), 2.7);
    K.draw(K.P(g.fn((x) => 6 / x, -.93, -6.4, 80), { stroke: C.b, 'stroke-width': 4 }), 3.1, .7);
  } });

  def('parallel', { title: '평행선과 동위각, 엇각', grade: 1, unit: 'g1u5', acts: ['g1u5a5', 'g1u5a11'], scenes: [
    '평행한 두 직선 l, m이 다른 한 직선 n과 만나요.', '서로 같은 위치에 있는 두 각이 동위각이에요.', '두 직선이 평행하면 각을 n을 따라 내려도 꼭 맞아요. 동위각의 크기가 같아요.', '서로 엇갈린 위치에 있는 두 각은 엇각이에요. 평행하면 엇각의 크기도 같아요.'],
  make(K) {
    const y1 = 98, y2 = 206, T = Math.tan(PI / 3), P2 = [160, y2], P1 = [160 + (y2 - y1) / T, y1], n = (y) => [160 + (y2 - y) / T, y];
    const up = n(26), dn = n(280), r = 44; K.ok('동위각', K.degAt(P1, [430, y1], up), K.degAt(P2, [430, y2], P1)); K.ok('엇각', K.degAt(P1, [0, y1], P2), K.degAt(P2, [430, y2], P1));
    const a1 = K.show(K.ang(P1, [430, y1], up, r, C.fb, C.b, { deg: 60 }), 1.05), a2 = K.show(K.ang(P2, [430, y2], P1, r, C.fb, C.b, { deg: 60 }), 1.35);
    K.dim(a1, 3, .25); const mv = K.ang(P1, [430, y1], up, r, '#9ccbf5', C.b); K.in(mv, 2, .05, 0); K.move(mv, [[2.1, 0, 0], [2.8, P2[0] - P1[0], y2 - y1]]);
    const z = K.ang(P1, [0, y1], P2, r, C.fo, C.o, { deg: 60 }); K.in(z, 3.1); const M0 = K.mid(P1, P2), zz = K.ang(P1, [0, y1], P2, r, 'rgba(255,170,110,.6)', C.o); K.in(zz, 3.35, .05, 0); K.key([[3.4, 0], [3.95, 180]], (d) => zz.setAttribute('transform', `rotate(${d} ${M0[0]} ${M0[1]})`));
    K.draw(K.L([20, y1], [400, y1], C.ink, 4), 0, .4); K.draw(K.L([20, y2], [400, y2], C.ink, 4), .15, .4); K.draw(K.L(dn, up, C.p, 4), .5, .4);
    K.t(418, y1 + 7, 'l', { s: 24 }); K.t(418, y2 + 7, 'm', { s: 24 }); K.in(K.t(up[0] + 17, 38, 'n', { s: 24, c: 'p' }), .8);
    K.dim(K.in(K.t(P1[0] + 68, y1 - 16, '60°', { c: 'b', s: 23 }), 1.2), 3, .3); K.in(K.t(P2[0] + 68, y2 - 16, '60°', { c: 'b', s: 23 }), 2.75, .2); K.in(K.t(P1[0] - 66, y1 + 34, '60°', { c: 'o', s: 23 }), 3.25);
    K.show(K.t(352, 158, '동위각', { c: 'b', s: 25 }), 1.4, 3.05); K.in(K.t(352, 158, '엇각', { c: 'o', s: 25 }), 3.2);
  } });

  def('congruent', { title: '삼각형의 합동 조건', grade: 1, unit: 'g1u5', acts: ['g1u5a8', 'g1u5a12'], scenes: [
    '모양과 크기가 같아서 옮기면 완전히 포개지는 두 삼각형은 합동이에요.', '대응하는 세 변의 길이가 각각 같으면 합동이에요.', '대응하는 두 변의 길이가 각각 같고, 그 끼인각의 크기가 같으면 합동이에요.', '대응하는 한 변의 길이가 같고, 그 양 끝 각의 크기가 각각 같으면 합동이에요.'],
  make(K) {
    const u = 25, ax = (49 + 25 - 36) / 14, ay = Math.sqrt(25 - ax * ax), tri = (x) => [[x + ax * u, 218 - ay * u], [x, 218], [x + 7 * u, 218]], T1 = tri(26), T2 = tri(240), S = 'ABC', D = 'DEF';
    [T1, T2].forEach((t) => { K.ok('변 5', K.dist(t[0], t[1]) / u, 5); K.ok('변 6', K.dist(t[0], t[2]) / u, 6); K.ok('변 7', K.dist(t[1], t[2]) / u, 7); });
    K.G(T1, C.fb, C.b, 3.5); K.G(T2, 'none', '#8aa0b5', 2.5, { 'stroke-dasharray': '7 7' });
    const cp = K.G(T1, C.fy, C.o, 3.5); K.in(cp, .1, .1, 0); K.move(cp, [[.2, 0, 0], [.8, 214, 0]]); K.out(cp, 1, .15);
    const mk = (k, f) => [T1, T2].forEach((t, i) => { const l = f(t); K.show(l, k + .1 + i * .3, k + 1); });
    [1, 2, 3].forEach((k) => { const fl = K.G(T2, C.fg, C.g, 3.5); K.in(fl, k + .65, .2, 0); if (k < 3) K.out(fl, k + .98, .15); });
    mk(1, (t) => [K.tick(t[0], t[1], 1), K.tick(t[0], t[2], 2), K.tick(t[1], t[2], 3)]);
    mk(2, (t) => [K.tick(t[0], t[1], 1), K.tick(t[1], t[2], 3), K.ang(t[1], t[0], t[2], 27, C.fp, C.p)]);
    const last = [T1, T2].map((t) => [K.tick(t[1], t[2], 3), K.ang(t[1], t[0], t[2], 27, C.fp, C.p), K.ang(t[2], t[0], t[1], 32, C.fo, C.o)]); last.forEach((l, i) => K.in(l, 3.1 + i * .3));
    [T1, T2].forEach((t, i) => t.forEach((p, k) => K.t(p[0] + [0, 2, -2][k], p[1] + [-9, 24, 24][k], (i ? D : S)[k], { s: 21 })));
    ['△ABC ≡ △DEF', 'SSS 합동', 'SAS 합동', 'ASA 합동'].forEach((t, k) => { const e = K.t(220, 48, t, { s: 29, c: k ? 'g' : 'ink' }); K.in(e, k ? k + .15 : .8, .2); if (k < 3) K.out(e, k + 1, .1); });
    K.in(K.t(220, 276, 'S는 변, A는 각', { s: 20, c: 'm' }), 1.2);
  } });

  def('anglesum', { title: '삼각형의 내각과 외각', grade: 1, unit: 'g1u6', acts: ['g1u6a2', 'g1u6a3'], scenes: [
    '삼각형 ABC에는 내각이 세 개 있어요.', '변 BC를 늘이고, 점 C에서 변 BA와 평행한 반직선 CE를 그어요.', '∠A는 엇각 자리로, ∠B는 동위각 자리로 옮겨 가요. 평행하니까 크기가 같아요.', '세 각이 한 직선 위에 모였어요. 삼각형의 세 내각의 크기의 합은 180°예요.', '한 외각의 크기는 그와 이웃하지 않는 두 내각의 크기의 합과 같아요.'],
  make(K) {
    const A = [135, 62], B = [45, 218], Cc = [262, 218], D = [425, 218], E = [Cc[0] + (A[0] - B[0]) * .98, Cc[1] + (A[1] - B[1]) * .98], r = 40, m = K.mid(A, Cc);
    const sum = K.degAt(A, B, Cc) + K.degAt(B, A, Cc) + K.degAt(Cc, A, B); K.ok('내각의 합', sum, 180, 1e-6); K.ok('엇각', K.degAt(Cc, A, E), K.degAt(A, B, Cc), 1e-6); K.ok('동위각', K.degAt(Cc, E, D), K.degAt(B, A, Cc), 1e-6); K.ok('외각', K.degAt(Cc, A, D), K.degAt(A, B, Cc) + K.degAt(B, A, Cc), 1e-6);
    K.G([A, B, Cc], '#f2f9ff', 'none', 0);
    const a = K.ang(A, B, Cc, r, C.fo, C.o), b = K.ang(B, A, Cc, r, C.fb, C.b), c = K.ang(Cc, A, B, r, C.fg, C.g); K.in([a, b, c], .15, .4, 0); K.dim(c, 4, .3);
    const a2 = K.ang(A, B, Cc, r, '#ffc199', C.o), b2 = K.ang(B, A, Cc, r, '#a6d0f6', C.b); K.in([a2, b2], 2, .04, 0); K.key([[2.08, 0], [2.5, 180]], (d) => a2.setAttribute('transform', `rotate(${d} ${m[0]} ${m[1]})`)); K.move(b2, [[2.5, 0, 0], [2.95, Cc[0] - B[0], 0]]);
    K.draw(K.L(Cc, D, C.ink, 4), 1.05, .35); K.draw(K.L(Cc, E, C.p, 4), 1.45, .4); K.G([A, B, Cc], 'none', C.ink, 4); K.in(K.tick(A, B, 1, C.p), 1.7); K.in(K.tick(Cc, E, 1, C.p), 1.75);
    K.t(A[0], A[1] - 11, 'A'); K.t(B[0] - 15, B[1] + 18, 'B'); K.t(Cc[0], Cc[1] + 27, 'C'); K.in(K.t(D[0] - 8, D[1] + 27, 'D'), 1.3); K.in(K.t(E[0] + 17, E[1] + 12, 'E'), 1.8);
    K.show(K.t(220, 278, '∠A + ∠B + ∠C = 180°', { s: 25, c: 'g' }), 3.2, 4.05); const half = K.P(`M${Cc[0] - 62},218 A62,62 0 0 1 ${Cc[0] + 62},218`, { stroke: C.g, 'stroke-width': 4 }); K.draw(half, 3.05, .6); K.out(half, 4, .1);
    K.in(K.t(220, 278, '∠ACD = @O{∠A} + @B{∠B}', { s: 25 }), 4.25);
  } });

  def('sector', { title: '부채꼴의 호의 길이와 넓이', grade: 1, unit: 'g1u6', acts: ['g1u6a6', 'g1u6a7'], scenes: [
    '두 반지름과 호로 이루어진 도형이 부채꼴이고, 두 반지름이 이루는 각이 중심각이에요.', '같은 부채꼴을 하나 더 붙이면 중심각이 2배, 호의 길이와 넓이도 2배가 돼요.', '60° 부채꼴 6개가 모이면 원 전체, 360°가 돼요.', '그래서 중심각이 x°이면 원의 둘레와 넓이에 360분의 x를 곱해요.'],
  make(K) {
    const O = [126, 150], R = 100, p = (d) => [O[0] + R * Math.cos(d * PI / 180), O[1] - R * Math.sin(d * PI / 180)], cs = [C.fo, C.fy, C.fb, C.fg, C.fp, '#ffd6e4'];
    K.O(O[0], O[1], R, '#fff', { stroke: '#b9cddd', 'stroke-width': 3 }); K.ok('60°×6', 60 * 6, 360);
    for (let i = 5; i >= 0; i--) { const g = K.ang(O, p(0), p(60), R, cs[i], C.ink, { deg: 60 }); const t = i === 0 ? 0 : i === 1 ? 1 : 2 + (i - 2) * .17; if (i) K.in(g, t, .04, 0); K.key([[t + .05, i ? -(i - 1) * 60 : 0], [t + (i === 1 ? .6 : .3), -i * 60]], (d) => g.setAttribute('transform', `rotate(${d} ${O[0]} ${O[1]})`)); }
    K.draw(K.P(angd(O, p(0), p(60), R).replace(/^M[^A]*/, `M${p(0).join(',')} `).replace(' Z', ''), { stroke: C.o, 'stroke-width': 7 }), .3, .4);
    K.dot(O, C.ink, 5); K.t(O[0] - 14, O[1] + 24, 'O'); K.t(O[0] + 36, O[1] - 11, '60°', { s: 21 });
    K.show(K.t(p(30)[0] + 24, p(30)[1] + 4, '호', { s: 24, c: 'o' }), .6, 3); K.out(K.t(335, 230, '중심각 60°', { s: 23, c: 'm' }), 1);
    K.show(K.t(342, 98, '중심각 120°', { s: 24 }), 1.3, 2); K.show(K.t(342, 150, '호의 길이 @O{2배}', { s: 24 }), 1.5, 2); K.show(K.t(342, 192, '넓이 @O{2배}', { s: 24 }), 1.65, 2);
    K.show(K.t(342, 130, '원의 @f{60}{360}', { s: 26 }), 2.3, 3); K.show(K.t(342, 190, '= @f{1}{6}', { s: 26 }), 2.6, 3);
    K.in(K.t(338, 98, 'l = 2πr × @f{x}{360}', { s: 25, c: 'o' }), 3.15); K.in(K.t(338, 190, 'S = πr^2 × @f{x}{360}', { s: 25, c: 'b' }), 3.5);
  } });

  def('cylnet', { title: '원기둥의 전개도와 겉넓이', grade: 1, unit: 'g1u7', acts: ['g1u7a7'], scenes: [
    '원기둥은 합동인 두 밑면과 굽은 옆면으로 되어 있어요.', ['옆면을 세로로 잘라 펼치면 직사각형이 돼요.', 2800], '직사각형의 가로는 밑면인 원의 둘레의 길이 2πr와 같아요.', '겉넓이는 밑넓이의 2배와 옆넓이를 더한 값이에요.'],
  make(K) {
    const r = 33, ht = 84, cx = 126, y0 = 102, n = 28, bot = s('ellipse'), top = s('ellipse'), g = K.grp(); K.ok('가로 = 둘레', 2 * PI * r, 207.345, .01);
    const st = { fill: '#ffd2ae', stroke: C.o, 'stroke-width': 3 }; Object.entries(st).forEach(([k, v]) => { bot.setAttribute(k, v); top.setAttribute(k, v); }); g.append(bot);
    const S = Array.from({ length: n }, () => s('path', { 'stroke-width': 1 })), box = K.grp(); S.forEach((e) => box.append(e)); const edge = K.P('', { stroke: C.b, 'stroke-width': 2.5 }); const tg = K.grp(); tg.append(top);
    K.key([[1.05, 0], [1.9, 1]], (p) => {
      const k = (1 - p) / r, tl = .3 * (1 - p), at = (w) => (k < 1e-5 ? [w, 0] : [Math.sin(k * w) / k, (1 - Math.cos(k * w)) / k]), L = PI * r;
      const q = S.map((e, i) => { const a = -L + 2 * L * i / n, b = a + 2 * L / n; return { a: at(a), b: at(b), m: at((a + b) / 2), i }; }); if (p >= 1) K.ok('펼친 가로', q[n - 1].b[0] - q[0].a[0], 2 * PI * r, .01);
      const pt = ([x, z], d) => (cx + x).toFixed(2) + ',' + (y0 - z * tl + d).toFixed(2);
      q.sort((a, b) => b.m[1] - a.m[1]).forEach((o, j) => { const e = S[j], back = k > 1e-5 && Math.cos(k * (-L + 2 * L * (o.i + .5) / n)) < 0, sh = Math.min(1, Math.abs(o.m[0] / r - -.35) * .5) * (1 - p), f = back ? '#8fb8da' : M.mixColor('#bfe0fb', '#3f86bd', sh * .8); e.setAttribute('d', `M${pt(o.a, 0)} L${pt(o.b, 0)} L${pt(o.b, ht)} L${pt(o.a, ht)} Z`); e.setAttribute('fill', f); e.setAttribute('stroke', f); });
      const A0 = q.slice().sort((a, b) => a.i - b.i), up = A0.map((o) => pt(o.a, 0)).concat(pt(A0[n - 1].b, 0)), lo = A0.map((o) => pt(o.a, ht)).concat(pt(A0[n - 1].b, ht)).reverse(); edge.setAttribute('d', p > .02 ? 'M' + up.join(' L') + ' L' + lo.join(' L') + ' Z' : `M${cx - r},${y0 - r * .3} v${ht} A${r},${r * .3} 0 0 0 ${cx + r},${y0 - r * .3 + ht} v${-ht}`);
      const ry = r * (.3 + .7 * p), rb = r * (-.3 + 1.3 * p); top.setAttribute('cx', cx); top.setAttribute('rx', r); top.setAttribute('ry', ry); top.setAttribute('cy', y0 - ry); bot.setAttribute('cx', cx); bot.setAttribute('rx', r); bot.setAttribute('ry', Math.abs(rb)); bot.setAttribute('cy', y0 + ht + rb);
    });
    K.out(K.t(cx + r + 38, 74, '밑면', { s: 22, c: 'o' }), 1.02); K.out(K.t(cx + r + 38, 148, '옆면', { s: 22, c: 'b' }), 1.02);
    const x0 = cx - PI * r, x1 = cx + PI * r; K.draw(K.L([x0, y0], [x1, y0], C.p, 6), 2.1, .6); const ring = K.P(`M${cx},${y0} A${r},${r} 0 1 1 ${cx},${y0 - 2 * r} A${r},${r} 0 1 1 ${cx},${y0}`, { stroke: C.p, 'stroke-width': 6 }); K.draw(ring, 2.1, .6);
    K.in(K.t(x1 - 32, y0 - 13, '2πr', { s: 24, c: 'p' }), 2.6); K.in(K.t(x1 + 16, y0 + ht / 2 + 8, 'h', { s: 24, c: 'b' }), 2.2); K.in([K.L([cx, y0 - r], [cx + r, y0 - r], C.o, 2.5), K.t(cx + r / 2, y0 - r - 5, 'r', { s: 20, c: 'o' })], 2.2);
    K.in(K.t(346, 50, '밑넓이의 2배', { s: 21, c: 'm' }), 3.05); K.in(K.t(346, 80, '2πr^2', { s: 26, c: 'o' }), 3.15); K.in(K.t(346, 122, '옆넓이', { s: 21, c: 'm' }), 3.3); K.in(K.t(350, 152, '2πr × h', { s: 26, c: 'b' }), 3.4); K.in(K.t(342, 226, '겉넓이', { s: 21, c: 'm' }), 3.6); K.in(K.t(334, 260, '@O{2πr^2} + @B{2πrh}', { s: 27 }), 3.65);
  } });

  /* ================= 2학년 ================= */
  def('recur', { title: '순환소수를 분수로', grade: 2, unit: 'g2u1', acts: ['g2u1a5'], scenes: [
    '순환소수 0.272727…을 x라고 해요. 순환마디는 27이에요.', '순환마디가 두 자리니까 양변에 100을 곱해요. 소수점 아래는 그대로 27이 되풀이돼요.', '두 식을 변끼리 빼면 끝없이 이어지는 소수점 아래 부분이 사라져요.', '99x = 27이므로 x는 99분의 27, 약분하면 11분의 3이에요.'],
  make(K) {
    const X = (i) => 196 + i * 21, Y1 = 48, Y2 = 100, o = { s: 28 }; K.ok('27/99', 27 / 99, 3 / 11, 1e-12); K.ok('0.2727…', 3 / 11, .2727272727, 1e-9); K.ok('100x−x', 100 * 3 / 11 - 3 / 11, 27, 1e-9);
    const tails = [], rows = [1, 0].map((r) => K.grp(() => { K.t(X(0), Y2, '.', o); tails.push(K.grp(() => { [2, 7, 2, 7, 2, 7].forEach((v, i) => K.t(X(i + 1), Y2, v, Object.assign({ c: i % 4 < 2 ? 'b' : 'o' }, o))); K.t(X(7.1), Y2, '…', o); })); if (!r) K.t(X(-1), Y2, '0', o); }));
    const big = rows[0]; K.in(big, 1.05, .05, 0); K.move(big, [[1.1, 0, 0], [1.75, 0, Y1 - Y2]]);
    K.in(K.t(X(-2), Y1, '2', { s: 28, c: 'g' }), 1.55, .25); K.in(K.t(X(-1), Y1, '7', { s: 28, c: 'g' }), 1.6, .25);
    K.t(72, Y2, 'x', o); K.t(118, Y2, '=', o); K.in(K.t(66, Y1, '100x', o), 1.15); K.in(K.t(118, Y1, '=', o), 1.2);
    const ln = [K.L([30, 118], [370, 118], C.ink, 2.5), K.t(26, Y2, '-', o)]; K.in(ln, 2.05, .2, 0);
    const box = K.R(X(.45), Y1 - 30, 21 * 7.3, 90, 'rgba(255,214,102,.45)', { rx: 10 }); K.show(box, 2.2, 2.75); K.dim(tails, 2.55, .22);
    K.in([K.t(72, 154, '99x', o), K.t(118, 154, '=', o), K.t(X(-1.5), 154, '27', { s: 28, c: 'g' })], 2.6);
    K.in(K.t(150, 226, 'x = @f{27}{99}', { s: 30 }), 3.1); K.in(K.t(262, 226, '= @G{@f{3}{11}}', { s: 30 }), 3.45); K.out(K.t(220, 226, 'x = 0.@d2@d7', { s: 30, c: 'b' }), 1);
  } });

  def('exponent', { title: '지수법칙', grade: 2, unit: 'g2u2', acts: ['g2u2a1', 'g2u2a2', 'g2u2a3'], scenes: [
    'a를 3번 곱한 것에 a를 2번 더 곱하면 a를 모두 5번 곱한 것이에요.', 'a<sup>3</sup>을 2번 곱하면 a를 3개씩 두 묶음, 모두 6번 곱한 것이에요.', 'a<sup>5</sup>을 a<sup>2</sup>으로 나누면 분모와 분자에서 a가 2개씩 지워지고 3개가 남아요. (a는 0이 아닌 수)', '곱셈은 지수의 합, 거듭제곱은 지수의 곱, m이 n보다 큰 나눗셈은 지수의 차예요.'],
  make(K) {
    [[2 ** 3 * 2 ** 2, 2 ** 5], [(2 ** 3) ** 2, 2 ** 6], [2 ** 5 / 2 ** 2, 2 ** 3], [3 ** 3 * 3 ** 2, 3 ** 5], [(3 ** 3) ** 2, 3 ** 6], [3 ** 5 / 3 ** 2, 3 ** 3]].forEach(([a, e], i) => K.ok('지수 ' + i, a, e, 1e-9));
    const B = (x, y, c) => K.grp(() => { K.R(x - 21, y - 21, 42, 42, c, { rx: 9 }); K.t(x, y + 8, 'a', { s: 25, c: '#fff', h: 0 }); });
    const s0 = K.grp(() => { K.t(220, 58, 'a^3 × a^2 = @G{a^{3+2}} = @G{a^5}', { s: 32 }); const a = K.grp(() => [0, 1, 2].forEach((i) => B(82 + i * 48, 150, C.b))), b = K.grp(() => [0, 1].forEach((i) => B(270 + i * 48, 150, C.o))); K.move(a, [[.35, 0, 0], [.75, 20, 0]]); K.move(b, [[.35, 0, 0], [.75, -24, 0]]); K.in(K.P('M78,192 v10 h240 v-10', { stroke: C.g, 'stroke-width': 3 }), .78, .15); K.in(K.t(198, 236, '3 + 2 = 5개', { s: 25, c: 'g' }), .8, .18); }); K.out(s0, 1);
    const s1 = K.grp(() => { K.t(220, 58, '(a^3)^2 = @G{a^{3×2}} = @G{a^6}', { s: 32 }); [0, 1].forEach((r) => { const g = K.grp(() => { K.R(136, 88 + r * 62, 168, 54, r ? C.fo : C.fb, { rx: 12, stroke: r ? C.o : C.b, 'stroke-width': 2 }); [0, 1, 2].forEach((i) => B(172 + i * 48, 115 + r * 62, r ? C.o : C.b)); }); K.in(g, 1.15 + r * .3); }); K.in(K.t(220, 244, '3개씩 2묶음, 3 × 2 = 6개', { s: 24, c: 'g' }), 1.75, .2); }); K.show(s1, 1.05, 2);
    const s2 = K.grp(() => { K.t(220, 58, 'a^5 ÷ a^2 = @G{a^{5-2}} = @G{a^3}', { s: 32 }); [0, 1, 2, 3, 4].forEach((i) => { const g = B(124 + i * 48, 122, i < 2 ? C.o : C.b); if (i < 2) K.dim(g, 2.6, .3); }); K.L([94, 157], [346, 157], C.ink, 3); [0, 1].forEach((i) => { K.dim(B(124 + i * 48, 192, C.o), 2.6, .3); K.draw(K.L([104 + i * 48, 212], [144 + i * 48, 102], C.ink, 3.5), 2.35 + i * .15, .2); }); K.in(K.t(292, 200, '5 − 2 = 3개', { s: 24, c: 'g' }), 2.7, .2); }); K.show(s2, 2.05, 3);
    [['a^m × a^n = @B{a^{m+n}}', 78], ['(a^m)^n = @O{a^{mn}}', 150], ['a^m ÷ a^n = @G{a^{m-n}}', 222]].forEach(([t, y], i) => K.in(K.t(i === 2 ? 170 : 220, y, t, { s: 32 }), 3.1 + i * .22)); K.in(K.t(362, 220, '(m > n)', { s: 21, c: 'm' }), 3.6);
  } });

  def('elim', { title: '연립방정식의 가감법', grade: 2, unit: 'g2u4', acts: ['g2u4a2', 'g2u4a4'], scenes: [
    '두 방정식을 모두 만족하는 x와 y를 찾아요. y의 계수는 +1과 −1로 절댓값이 같아요.', '변끼리 더하면 +y와 −y의 합이 0이라 y가 사라져요. 이것을 y를 소거한다고 해요.', '미지수가 하나만 남았어요. 3x = 9이므로 x = 3이에요.', 'x = 3을 첫째 식에 넣으면 y = 1이에요. 둘째 식도 3 − 1 = 2로 맞아요.'],
  make(K) {
    const cx = [96, 160, 218, 274], o = { s: 31 }, Y = [54, 104, 168]; K.ok('2x+y', 2 * 3 + 1, 7); K.ok('x−y', 3 - 1, 2); K.ok('합 x', 2 + 1, 3); K.ok('합 수', 7 + 2, 9);
    [['2x', '@O{+ y}', '=', '7'], ['x', '@O{- y}', '=', '2']].forEach((r, i) => r.forEach((t, j) => { if (j !== 1) K.t(cx[j], Y[i], t, o); }));
    const up = K.t(cx[1], Y[0], '@O{+ y}', o), dn = K.t(cx[1], Y[1], '@O{- y}', o); K.dim([up, dn], 1.55, .28); K.t(382, 54, '①', { s: 24, c: 'm' }); K.t(382, 104, '②', { s: 24, c: 'm' });
    K.in(K.t(44, Y[1], '+', { s: 33, c: 'g' }), 1.05); K.draw(K.L([26, 122], [318, 122], C.ink, 3), 1.15, .3); const ring = K.R(cx[1] - 32, 22, 64, 98, 'none', { rx: 14, stroke: C.o, 'stroke-width': 3 }); K.in(ring, 1.3, .2, 0); K.in(K.t(cx[1], Y[2], '@Y{0}', o), 1.55); K.out(K.svg.lastChild, 2);
    K.in(K.t(cx[0], Y[2], '@B{3x}', o), 1.6); K.in([K.t(cx[2], Y[2], '=', o), K.t(cx[3], Y[2], '9', o)], 1.7);
    K.in(K.t(372, Y[2], '÷ 3', { s: 24, c: 'm' }), 2.1); K.in(K.t(cx[0], 218, '@B{x}', o), 2.3); K.in(K.t(cx[2], 218, '=', o), 2.35); K.in(K.t(cx[3], 218, '@B{3}', o), 2.45);
    const L = K.t(134, 268, '2 × @B{3} + y = 7', { s: 26 }); K.in(L, 3.1); K.in(K.t(300, 268, '@O{y = 1}', { s: 31 }), 3.5);
  } });

  def('linear', { title: '일차함수의 평행이동과 기울기', grade: 2, unit: 'g2u5', acts: ['g2u5a2', 'g2u5a4'], scenes: [
    'y = 2x의 그래프는 원점을 지나는 직선이에요.', '모든 점을 위로 3만큼 옮기면 y = 2x + 3의 그래프가 돼요. y축의 방향으로 3만큼 평행이동한 것이에요.', 'x의 값이 2만큼 늘 때 y의 값은 4만큼 늘어요. 그 비율 2가 기울기예요.', '어디에서 재도 비율은 2예요. 기울기가 같은 두 직선은 평행해요.'],
  make(K) {
    const g = K.plane(118, 196, 22, [-4.6, 4.6], [-3.6, 7.4]), ln = (b, a, e) => g.fn((x) => 2 * x + b, a, e, 1); [-1, 0, 1].forEach((x) => K.ok('차이 3', (2 * x + 3) - 2 * x, 3));
    K.draw(K.P(ln(0, -1.75, 3.5), { stroke: C.b, 'stroke-width': 4 }), .1, .6); K.in(K.t(346, 62, 'y = 2x', { s: 27, c: 'b' }), .6);
    const mv = K.P(ln(0, -3.2, 2.1), { stroke: C.o, 'stroke-width': 4 }); K.in(mv, 1, .05, 0); K.move(mv, [[1.1, 0, 0], [1.75, 0, -3 * 22]]); K.ok('올린 거리', 3 * 22 / g.u, 3);
    const ar = [-1, 0, 1].map((x, i) => K.arrow(g.pt(x, 2 * x), g.pt(x, 2 * x + 3), 1.1 + i * .05, .6, C.g, 3)); K.out(ar, 2); K.show(K.t(g.X(1) + 20, g.Y(3.2), '3', { s: 22, c: 'g' }), 1.7, 2); K.in(K.t(346, 104, 'y = 2x + 3', { s: 27, c: 'o' }), 1.7);
    const st = (x, n) => { const A = g.pt(x, 2 * x + 3), B = g.pt(x + n, 2 * x + 3), D = g.pt(x + n, 2 * (x + n) + 3); K.ok('기울기', ((A[1] - D[1]) / g.u) / ((B[0] - A[0]) / g.u), 2, 1e-9); return [A, B, D]; };
    const [a, b, d] = st(-1, 2), t1 = [K.G([a, b, d], 'rgba(200,170,245,.45)', 'none', 0), K.L(a, b, C.p, 4), K.L(b, d, C.g, 4)]; K.in(t1[0], 2.1, .2, 0); K.draw(t1[1], 2.1, .3); K.draw(t1[2], 2.45, .3); K.in(K.t((a[0] + b[0]) / 2 + 9, a[1] + 21, '2', { s: 22, c: 'p' }), 2.3); K.in(K.t(b[0] + 14, (b[1] + d[1]) / 2 + 8, '4', { s: 22, c: 'g' }), 2.65);
    K.in(K.t(340, 186, '기울기 = @f{@G{4}}{@P{2}} = 2', { s: 26 }), 2.75, .2);
    const q = st(-3, 1), t2 = [K.G(q, 'rgba(200,170,245,.45)', 'none', 0), K.L(q[0], q[1], C.p, 4), K.L(q[1], q[2], C.g, 4)]; K.in(t2, 3.1); K.in(K.t(340, 250, '@f{@G{2}}{@P{1}} = 2', { s: 26 }), 3.3);
  } });

  def('isosceles', { title: '이등변삼각형의 성질', grade: 2, unit: 'g2u6', acts: ['g2u6a1'], scenes: [
    '두 변의 길이가 같은 삼각형이 이등변삼각형이에요. 두 변 사이의 각은 꼭지각이에요.', '꼭지각 A의 이등분선을 그어 밑변과 만나는 점을 D라고 해요.', '이등분선을 따라 접으면 두 쪽이 완전히 포개져요.', '그래서 두 밑각의 크기가 같고, 꼭지각의 이등분선은 밑변을 수직이등분해요.'],
  make(K) {
    const A = [170, 46], B = [68, 238], Cc = [272, 238], D = [170, 238]; K.ok('AB=AC', K.dist(A, B), K.dist(A, Cc)); K.ok('밑각', K.degAt(B, A, Cc), K.degAt(Cc, A, B)); K.ok('BD=CD', K.dist(B, D), K.dist(Cc, D)); K.ok('이등분', K.degAt(A, B, D), K.degAt(A, D, Cc));
    K.G([A, B, D], C.fb, C.b, 3.5); const half = K.G([A, D, Cc], C.fb, C.b, 3.5), base = K.L(B, Cc, C.b, 3.5); K.out(base, 1.95, .1);
    const back = K.G([A, D, Cc], 'none', '#8aa0b5', 2.5, { 'stroke-dasharray': '7 7' }); K.show(back, 2, 3.1);
    const f = K.grp(() => { K.G([A, D, Cc], '#ffe0a3', C.o, 3.5, { 'fill-opacity': .85 }); }); K.in(f, 2, .06, 0); K.out(f, 3.4, .1); K.key([[2.1, 1], [2.85, -1], [3.02, -1], [3.4, 1]], (k) => f.setAttribute('transform', 'translate(' + 170 * (1 - k) + ' 0) scale(' + (Math.abs(k) < .01 ? .01 : k) + ' 1)')); K.dim(half, 2, 0, .06); K.key([[3.4, 0], [3.5, 1]], (p) => { half.style.opacity = p > 0 ? p : half.__o.reduce((a, b) => a * b, 1); half.style.visibility = p > 0 ? '' : half.__o[0] < .01 ? 'hidden' : ''; });
    K.in([K.ang(A, B, D, 36, C.fp, C.p), K.ang(A, D, Cc, 36, C.fp, C.p)], 1.5); K.draw(K.L(A, D, C.p, 4), 1.1, .5); K.dim(K.in([K.tick(A, B, 1), K.tick(A, Cc, 1)], .2)[1], 2, 0); K.in(K.tick(A, Cc, 1), 3.5, .1, 0);
    K.in([K.ang(B, A, Cc, 34, C.fg, C.g), K.ang(Cc, A, B, 34, C.fg, C.g)], 3.55); K.in([K.right(D, A, Cc), K.tick(B, D, 2, C.b), K.tick(D, Cc, 2, C.b)], 3.65);
    K.t(170, 34, 'A'); K.t(52, 252, 'B'); K.t(289, 252, 'C'); K.in(K.t(170, 266, 'D'), 1.5);
    K.out(K.t(358, 104, 'AB = AC', { s: 25, c: 'o' }), 1); K.show(K.t(358, 104, '∠BAD = ∠CAD', { s: 20, c: 'p' }), 1.5, 3); K.show(K.t(358, 150, '완전히 포개져요', { s: 21, c: 'o' }), 2.7, 3); K.in(K.t(358, 96, '@G{∠B = ∠C}', { s: 26 }), 3.55); K.in(K.t(358, 144, '@B{BD = CD}', { s: 26 }), 3.65); K.in(K.t(358, 192, '@P{AD ⊥ BC}', { s: 26 }), 3.7);
  } });

  const foot = (P, a, b) => { const k = ((P[0] - a[0]) * (b[0] - a[0]) + (P[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2; return mid(a, b, k); };
  def('circumcenter', { title: '삼각형의 외심', grade: 2, unit: 'g2u6', acts: ['g2u6a3'], scenes: [
    '변 AB의 수직이등분선을 그어요. 이 선 위의 점은 A와 B에서 같은 거리에 있어요.', '변 BC의 수직이등분선도 그어 만나는 점을 O라고 해요.', '나머지 변 CA의 수직이등분선도 O를 지나요. O에서 세 꼭짓점까지의 거리가 모두 같아요.', 'O를 중심으로 세 꼭짓점을 지나는 원이 외접원이고, 점 O가 외심이에요.'],
  make(K) {
    const O = [186, 150], R = 116, p = (d) => [O[0] + R * Math.cos(d * PI / 180), O[1] - R * Math.sin(d * PI / 180)], A = p(112), B = p(206), Cc = p(334), S = [[A, B], [B, Cc], [Cc, A]];
    K.in(K.O(O[0], O[1], R, '#eaf5ff', { stroke: C.b, 'stroke-width': 4 }), 3.2, .4, 0); K.G([A, B, Cc], '#fff', C.ink, 4, { 'fill-opacity': .75 });
    S.forEach(([a, b], i) => { const m = K.mid(a, b), d = dist(m, O), u = [(O[0] - m[0]) / d, (O[1] - m[1]) / d], f = (k) => [m[0] + u[0] * k, m[1] + u[1] * k]; K.ok('수직이등분', degAt(m, a, O), 90, 1e-6); K.dim(K.draw(K.L(f(-22), f(d + 30), C.p, 3), i + .15, .5), 3, .35); const e = [K.right(m, a, O, 12, C.p), K.tick(K.mid(a, m, 0), m, i + 1, C.o), K.tick(m, b, i + 1, C.o)]; K.in(e, i + .5); K.dim(e, 3, .35); });
    K.in([A, B, Cc].map((q) => { K.ok('OA=OB=OC', dist(O, q), R, 1e-6); return K.L(O, q, C.g, 4); }), 2.65, .3, 0); K.in(K.dot(O, C.o, 7), 1.7);
    K.t(A[0] - 6, A[1] - 12, 'A'); K.t(B[0] - 17, B[1] + 14, 'B'); K.t(Cc[0] + 17, Cc[1] + 14, 'C'); K.in(K.t(O[0] + 5, O[1] + 31, 'O', { c: 'o' }), 1.75);
    K.in(K.t(368, 120, 'OA = OB', { s: 23, c: 'g' }), 2.7); K.in(K.t(368, 152, '= OC', { s: 23, c: 'g' }), 2.75); K.in(K.t(368, 52, '외접원', { s: 25, c: 'b' }), 3.4);
  } });

  def('incenter', { title: '삼각형의 내심', grade: 2, unit: 'g2u6', acts: ['g2u6a4'], scenes: [
    '∠A의 이등분선을 그어요. 이 선 위의 점은 각의 두 변에서 같은 거리에 있어요.', '∠B의 이등분선도 그어 만나는 점을 I라고 해요.', '∠C의 이등분선도 I를 지나요. I에서 세 변까지의 거리가 모두 같아요.', 'I를 중심으로 세 변에 모두 접하는 원이 내접원이고, 점 I가 내심이에요.'],
  make(K) {
    const A = [140, 40], B = [40, 248], Cc = [330, 248], a = dist(B, Cc), b = dist(Cc, A), c = dist(A, B), I = [0, 1].map((i) => (a * A[i] + b * B[i] + c * Cc[i]) / (a + b + c)), T = [A, B, Cc], S = [[A, B], [B, Cc], [Cc, A]], F = S.map(([p, q]) => foot(I, p, q)), r = dist(I, F[0]);
    F.forEach((f) => K.ok('내접원 반지름', dist(I, f), r, 1e-6)); T.forEach((v, i) => K.ok('각의 이등분', degAt(v, T[(i + 1) % 3], I), degAt(v, I, T[(i + 2) % 3]), 1e-6));
    K.G(T, '#f4faff', C.ink, 4); K.in(K.O(I[0], I[1], r, C.fb, { stroke: C.b, 'stroke-width': 4 }), 3.15, .4, 0);
    T.forEach((v, i) => { const p = T[(i + 1) % 3], q = T[(i + 2) % 3], cs = [[C.fo, C.o], [C.fg, C.g], [C.fp, C.p]][i], e = [K.ang(v, p, I, 34, cs[0], cs[1]), K.ang(v, I, q, 34, cs[0], cs[1])]; K.in(e, i + .1); const d = dist(v, I); K.dim(K.draw(K.L(v, K.mid(v, I, (d + 26) / d), cs[1], 3), i + .25, .5), 3, .45); });
    F.forEach((f, i) => { K.in([K.L(I, f, C.b, 4), K.right(f, I, S[i][0], 11, C.b)], 2.6, .25, 0); }); K.in(K.dot(I, C.o, 7), 1.7); K.in(K.t(I[0] + 27, I[1] + 4, 'I', { c: 'o' }), 1.75);
    K.t(A[0], A[1] - 11, 'A'); K.t(B[0] - 14, B[1] + 18, 'B'); K.t(Cc[0] + 14, Cc[1] + 18, 'C'); K.in(K.t(352, 92, '세 변까지의', { s: 22, c: 'b' }), 2.7); K.in(K.t(352, 122, '거리가 같아요', { s: 22, c: 'b' }), 2.7); K.in(K.t(366, 48, '내접원', { s: 25, c: 'b' }), 3.4);
  } });

  def('similar', { title: '닮음비와 넓이의 비', grade: 2, unit: 'g2u7', acts: ['g2u7a1', 'g2u7a2'], scenes: [
    '세 삼각형은 서로 닮은 도형이에요. 대응변의 길이의 비는 1 : 2 : 3이에요.', '길이를 2배로 한 삼각형에는 처음 삼각형이 4개 들어가요.', '길이를 3배로 하면 9개가 들어가요.', '닮음비가 m : n이면 넓이의 비는 m<sup>2</sup> : n<sup>2</sup>이에요.'],
  make(K) {
    const u = 62, hh = 50, by = 188, ox = [22, 100, 238], ap = .4, P = (o, k, i, j) => [o + (i + j * ap) * u, by - j * hh], ar = (t) => Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) / 2;
    [1, 2, 3].forEach((k, n) => { const o = ox[n], T = [P(o, k, 0, 0), P(o, k, k, 0), P(o, k, 0, k)]; const T1 = [P(ox[0], 1, 0, 0), P(ox[0], 1, 1, 0), P(ox[0], 1, 0, 1)]; K.ok('넓이 ' + k * k + '배', ar(T) / ar(T1), k * k, 1e-6); K.G(T, [C.fo, C.fb, C.fg][n], 'none', 0); let cnt = 0;
      for (let j = 0; j < k; j++) for (let i = 0; i < k - j; i++) { const c = [K.G([P(o, k, i, j), P(o, k, i + 1, j), P(o, k, i, j + 1)], k === 1 ? C.fo : '#ffd9bf', C.o, 2)]; cnt++; if (i < k - j - 1) { c.push(K.G([P(o, k, i + 1, j), P(o, k, i + 1, j + 1), P(o, k, i, j + 1)], '#ffeedd', C.o, 2)); cnt++; } if (k > 1) K.in(c, k - 1 + .1 + (cnt - 1) * (k === 2 ? .13 : .07), .2, -8); }
      K.ok('조각 수', cnt, k * k); K.G(T, 'none', C.ink, 3.5); K.t(o + k * u / 2, by + 27, k, { s: 24, c: 'b' }); const a = K.t(o + k * u / 2, by + 64, k * k, { s: 26, c: 'o' }); K.in(a, n ? n + .7 : .75); });
    const e = K.t(12, 34, '밑변의 길이 @B{1 : 2 : 3}', { s: 23, a: 's' }); K.in(K.t(12, 66, '넓이 @O{1 : 4 : 9}', { s: 23, a: 's' }), 2.8, .15);
    K.in(K.t(220, 282, '닮음비 @B{m : n}  넓이의 비 @O{m^2 : n^2}', { s: 23 }), 3.15);
  } });

  def('pythagoras', { title: '피타고라스 정리', grade: 2, unit: 'g2u7', acts: ['g2u7a7', 'g2u7a8'], scenes: [
    '한 변의 길이가 a + b인 정사각형 안에 똑같은 직각삼각형 4개를 놓았어요.', '가운데 남은 정사각형은 한 변이 빗변 c이니까 넓이가 c<sup>2</sup>이에요.', ['삼각형을 옮겨도 남는 넓이는 변하지 않아요.', 2700], '남은 곳이 넓이 a<sup>2</sup>과 b<sup>2</sup>인 두 정사각형이 되었어요. 그래서 a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup>이에요.'],
  make(K) {
    const a = 96, b = 128, S = a + b, x = 34, y = 36, q = (p) => [x + p[0], y + p[1]], cc = Math.hypot(a, b), hole = [[a, 0], [S, a], [b, S], [0, b]].map(q); hole.forEach((p, i) => { K.ok('빗변 c', dist(p, hole[(i + 1) % 4]), cc, 1e-6); K.ok('c² 직각', degAt(p, hole[(i + 1) % 4], hole[(i + 3) % 4]), 90, 1e-6); }); K.ok('a²+b²=c²', a * a + b * b, cc * cc, 1e-6); K.ok('남은 넓이', S * S - 2 * a * b, a * a + b * b, 1e-6);
    K.R(x, y, S, S, '#fff'); const h0 = K.G(hole, C.fy, 'none', 0); K.in(h0, 1.05); K.out(h0, 2, .15); const sq = [K.R(x, y + b, a, a, C.fo), K.R(x + a, y + a, b, b, C.fg)]; K.in(sq, 3, .3, 0);
    const T = [[[0, 0], [a, 0], [0, b]], [[a, 0], [S, 0], [S, a]], [[S, a], [S, S], [b, S]], [[0, b], [0, S], [b, S]]].map((t, i) => { const g = K.G(t.map(q), C.fb, C.b, 3); K.in(g, .05 + i * .12); return g; });
    K.move(T[2], [[2.1, 0, 0], [2.48, -b, -a]]); K.move(T[3], [[2.52, 0, 0], [2.92, a, -b]]); K.R(x, y, S, S, 'none', { stroke: C.ink, 'stroke-width': 4, rx: 2 });
    K.t(x + a / 2, 25, 'a', { c: 'o', s: 24 }); K.t(x + a + b / 2, 25, 'b', { c: 'g', s: 24 }); K.t(17, y + b / 2 + 7, 'b', { c: 'g', s: 24 }); K.t(17, y + b + a / 2 + 7, 'a', { c: 'o', s: 24 });
    K.show(K.t(x + S / 2, y + S / 2 + 10, 'c^2', { s: 32 }), 1.3, 2); K.show(K.t(x + a / 2 + 15, y + b / 2 + 14, 'c', { s: 24 }), .5, 2.05); K.in(K.t(x + a / 2, y + b + a / 2 + 9, 'a^2', { s: 29, c: 'o' }), 3.2); K.in(K.t(x + a + b / 2, y + a + b / 2 + 9, 'b^2', { s: 31, c: 'g' }), 3.3);
    K.in(K.t(350, 92, '남은 넓이', { s: 22, c: 'm' }), 1.4); K.in(K.t(350, 128, 'c^2', { s: 30 }), 1.5); K.in(K.t(350, 206, '@O{a^2} + @G{b^2} = c^2', { s: 27 }), 3.5);
  } });

  def('dice', { title: '경우의 수와 확률', grade: 2, unit: 'g2u8', acts: ['g2u8a1', 'g2u8a4'], scenes: [
    '주사위 한 개를 던지면 나오는 눈은 1부터 6까지 6가지예요.', '첫째 눈 6가지 각각에 둘째 눈이 6가지씩 있어요. 모든 경우의 수는 6 × 6 = 36이에요.', '눈의 수의 합이 7인 경우는 (1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1)의 6가지예요.', '36가지가 일어날 가능성이 모두 같으니까 합이 7일 확률은 36분의 6, 곧 6분의 1이에요.'],
  make(K) {
    const z = 35, x0 = 58, y0 = 60, all = []; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) all.push([i, j]); const w = all.filter(([i, j]) => i + j === 7); K.ok('전체', all.length, 36); K.ok('합 7', w.length, 6); K.ok('확률', w.length / all.length, 1 / 6, 1e-12);
    for (let i = 1; i <= 6; i++) { K.in(K.t(x0 + (i - .5) * z, 46, i, { s: 22, c: 'b' }), .1 + i * .08); K.in(K.t(36, y0 + (i - .5) * z + 8, i, { s: 22, c: 'o' }), 1 + i * .04); }
    K.t(x0 + 3 * z, 20, '첫째 눈', { s: 20, c: 'b' }); K.in(K.t(34, 48, '둘째', { s: 18, c: 'o' }), 1);
    all.forEach(([i, j]) => { const g = K.R(x0 + (i - 1) * z + 2, y0 + (j - 1) * z + 2, z - 4, z - 4, '#e6f1fa', { rx: 7, stroke: '#a9c8df', 'stroke-width': 1.2 }); K.in(g, 1.1 + (i - 1) * .1 + j * .015, .15, 0); if (i + j === 7) { K.in(K.grp(() => { K.R(x0 + (i - 1) * z + 2, y0 + (j - 1) * z + 2, z - 4, z - 4, C.g, { rx: 7 }); K.t(x0 + (i - .5) * z, y0 + (j - .5) * z + 7, '7', { s: 20, c: '#fff', h: 0 }); }), 2.1 + i * .1, .15, -6); } });
    K.out(K.t(354, 140, '6가지', { s: 27, c: 'b' }), 1); K.show(K.t(354, 140, '6 × 6 = 36', { s: 27 }), 1.75, 3); K.show(K.t(354, 186, '합이 7: @G{6가지}', { s: 23 }), 2.75, 3); K.in(K.t(354, 126, '확률', { s: 23, c: 'm' }), 3.1); K.in(K.t(354, 180, '@f{@G{6}}{36} = @G{@f{1}{6}}', { s: 32 }), 3.25);
  } });

  /* ================= 3학년 ================= */
  def('sqroot', { title: '제곱근의 뜻', grade: 3, unit: 'u1', acts: ['u1a1', 'u1a4'], scenes: [
    '넓이가 1인 정사각형 4칸의 한가운데에 기울어진 정사각형을 그려요. 각 칸의 절반씩이라 넓이는 2예요.', '한 변의 길이는 제곱해서 2가 되는 양수예요. 이 수를 √2라고 써요.', '정사각형을 돌려 수직선에 놓으면 √2는 1.4보다 조금 큰 곳, 1.41421356…에 있어요.', '−√2도 제곱하면 2가 돼요. 그래서 2의 제곱근은 √2와 −√2, 두 개예요.'],
  make(K) {
    const u = 78, y = 226, O = [186, y], X = (v) => O[0] + v * u, r2 = Math.SQRT2, V = [[1, 0], [2, 1], [1, 2], [0, 1]].map(([a, b]) => [X(a), y - b * u]), c = [X(1), y - u]; V.forEach((p, i) => K.ok('한 변 √2', dist(p, V[(i + 1) % 4]) / u, r2, 1e-9)); K.ok('넓이 2', (dist(V[0], V[1]) / u) ** 2, 2, 1e-9);
    const gr = K.grp(() => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) K.R(X(i), y - (j + 1) * u, u, u, '#f4faff', { stroke: '#8aa0b5', 'stroke-width': 2, 'stroke-dasharray': '6 5' }); }); K.dim(gr, 2.6, 0);
    const one = K.t(X(0) + 17, y - 2 * u + 25, '1', { s: 22, c: 'm' }); K.out(one, 2.05);
    const sq = K.grp(() => { K.G(V, C.fy, C.o, 4, { 'fill-opacity': .9 }); }); K.in(sq, .2, .3, 0); const h = r2 / 2 * u, to = [X(0) + h, y - h]; K.key([[2.05, [0, 0, 0]], [2.45, [-45, 0, 0]], [2.8, [-45, to[0] - c[0], to[1] - c[1]]]], ([d, a, b]) => sq.setAttribute('transform', 'translate(' + a + ' ' + b + ') rotate(' + d + ' ' + c[0] + ' ' + c[1] + ')'));
    K.show(K.t(c[0], c[1] + 10, '넓이 2', { s: 25 }), .55, 2.05); K.show(K.t(V[1][0] - u / 2 + 30, y - 1.5 * u - 6, '@O{@r{2}}', { s: 26 }), 1.2, 2.05); K.show(K.t(92, 60, '(@O{@r{2}})^2 = 2', { s: 25 }), 1.35, 3.05);
    const nl = K.grp(() => { K.P('M10,' + y + ' H430 M20,' + (y - 6) + ' L10,' + y + ' L20,' + (y + 6) + ' M420,' + (y - 6) + ' L430,' + y + ' L420,' + (y + 6), { stroke: C.ink, 'stroke-width': 3 }); [-2, -1, 0, 1, 2, 3].forEach((v) => { K.L([X(v), y - 7], [X(v), y + 7], C.ink, 2.5); K.t(X(v), y + 30, v, { s: 20, c: 'm' }); }); }); K.in(nl, 2.02, .2, 0);
    K.ok('수직선 위 √2', (to[0] + h - X(0)) / u, r2, 1e-9); K.in(K.dot([X(r2), y], C.o, 7), 2.82, .12); K.in(K.t(X(r2) + 26, y - 14, '@O{@r{2}}', { s: 25 }), 2.85, .14); K.in(K.t(362, 100, '1.41421356…', { s: 21, c: 'o' }), 2.7);
    K.arrow([X(0), y - 14], [X(-r2), y - 14], 3.1, .45, C.b, 4); K.in(K.dot([X(-r2), y], C.b, 7), 3.5); K.in(K.t(X(-r2) - 4, y - 28, '@B{-@r{2}}', { s: 25 }), 3.5); K.in(K.t(92, 60, '(@B{-@r{2}})^2 = 2', { s: 25 }), 3.65);
  } });

  def('expand', { title: '곱셈 공식을 넓이로', grade: 3, unit: 'u2', acts: ['u2a1', 'u2a2'], scenes: [
    '한 변의 길이가 a인 정사각형이에요. 넓이는 a<sup>2</sup>이에요.', '가로와 세로를 b만큼씩 늘이면 한 변이 a + b인 정사각형이 돼요.', '전체를 네 조각으로 나누면 a<sup>2</sup>, ab, ab, b<sup>2</sup>이에요.', '네 조각을 더하면 (a + b)<sup>2</sup> = a<sup>2</sup> + 2ab + b<sup>2</sup>이에요. 가운데 2ab를 빠뜨리지 마세요.'],
  make(K) {
    const a = 126, b = 66, x = 112, y = 38, S = a + b; K.ok('네 조각', a * a + 2 * a * b + b * b, S * S); K.ok('ab', a * b * 2, S * S - a * a - b * b);
    const big = K.R(x, y, a, a, '#eef7ff', { stroke: C.m, 'stroke-width': 3 }); K.key([[1.1, a], [1.7, S]], (v) => { big.setAttribute('width', v); big.setAttribute('height', v); });
    const P = [[0, a, a, b, C.fo, 'ab', 'o'], [a, 0, b, a, C.fo, 'ab', 'o'], [a, a, b, b, C.fg, 'b^2', 'g']]; K.R(x, y, a, a, C.fb, { stroke: C.b, 'stroke-width': 3 }); K.t(x + a / 2, y + a / 2 + 10, 'a^2', { s: 31, c: 'b' });
    P.forEach(([dx, dy, w, h, f, t, c], i) => { const g = K.grp(() => { K.R(x + dx, y + dy, w, h, f, { stroke: C[c], 'stroke-width': 3 }); K.t(x + dx + w / 2, y + dy + h / 2 + 9, t, { s: 27, c }); }); K.in(g, 2.05 + i * .25); });
    K.t(x + a / 2, 27, 'a', { s: 25, c: 'b' }); K.t(x - 18, y + a / 2 + 8, 'a', { s: 25, c: 'b' }); K.in([K.t(x + a + b / 2, 27, 'b', { s: 25, c: 'g' }), K.t(x - 18, y + a + b / 2 + 8, 'b', { s: 25, c: 'g' })], 1.4); K.show(K.t(372, 130, '(a + b)^2', { s: 28 }), 1.6, 3.05);
    K.in(K.t(220, 272, '(a + b)^2 = @B{a^2} + @O{2ab} + @G{b^2}', { s: 30 }), 3.15);
  } });

  def('factoring', { title: '인수분해', grade: 3, unit: 'u2', acts: ['u2a4', 'u2a9'], scenes: [
    'x<sup>2</sup> 한 장, x 다섯 장, 1 여섯 장이 있어요. 넓이를 모두 더하면 x<sup>2</sup> + 5x + 6이에요.', '더해서 5, 곱해서 6이 되는 두 수는 2와 3이에요.', ['x 다섯 장을 3장과 2장으로 나누어 붙이면 빈틈없는 직사각형이 돼요.', 2700], '넓이를 가로와 세로의 곱으로 나타냈어요. 이렇게 다항식을 곱으로 나타내는 것이 인수분해예요.'],
  make(K) {
    const u = 27, X = 108, x0 = 60, y0 = 46; [1, 4.5, -7].forEach((x) => K.ok('x=' + x, x * x + 5 * x + 6, (x + 2) * (x + 3))); K.ok('넓이', X * X + 5 * u * X + 6 * u * u, (X + 3 * u) * (X + 2 * u));
    const pc = (w, h, f, c, t, z) => K.grp(() => { K.R(-w / 2, -h / 2, w, h, f, { stroke: C[c], 'stroke-width': 2, rx: 2 }); if (t) K.t(0, z * .34, t, { s: z, c }); }), mv = (g, a, b, t) => K.key([[t, a], [t + .3, b]], ([x, y, d]) => g.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + d + ')'));
    mv(pc(X, X, C.fb, 'b', 'x^2', 30), [70, 100, 0], [x0 + X / 2, y0 + X / 2, 0], 2.02);
    for (let i = 0; i < 5; i++) { const g = pc(u, X, C.fo, 'o', 'x', 20); mv(g, [150 + i * 34, 100, 0], i < 3 ? [x0 + X + u * (i + .5), y0 + X / 2, 0] : [x0 + X / 2, y0 + X + u * (i - 3 + .5), 90], 2.15 + i * .07); }
    for (let i = 0; i < 6; i++) mv(pc(u, u, C.fg, 'g', '1', 19), [338 + (i % 3) * 34, 66 + Math.floor(i / 3) * 34, 0], [x0 + X + u * (i % 3 + .5), y0 + X + u * (Math.floor(i / 3) + .5), 0], 2.42 + i * .035);
    K.show(K.t(220, 200, '@O{2} + @O{3} = 5', { s: 28 }), 1.1, 2); K.show(K.t(220, 242, '@O{2} × @O{3} = 6', { s: 28 }), 1.4, 2); K.show(K.t(220, 212, '@B{x^2} + @O{5x} + @G{6}', { s: 29 }), .3, 1);
    K.R(x0, y0, X + 3 * u, X + 2 * u, 'none', { stroke: C.ink, 'stroke-width': 4 }); K.in(K.svg.lastChild, 2.85, .13, 0); K.in(K.t(x0 + (X + 3 * u) / 2, 32, 'x + 3', { s: 25 }), 3.05); K.in(K.t(x0 + X + 3 * u + 42, y0 + (X + 2 * u) / 2 + 8, 'x + 2', { s: 25 }), 3.2);
    K.in(K.t(220, 262, 'x^2 + 5x + 6 = @B{(x + 2)(x + 3)}', { s: 28 }), 3.4);
  } });

  def('quadratic', { title: '완전제곱식과 근의 공식', grade: 3, unit: 'u3', acts: ['u3a4', 'u3a9'], scenes: [
    'x<sup>2</sup> + 6x = 7을 넓이로 그려요. 한 변이 x인 정사각형과 가로가 6인 띠예요.', '띠를 반으로 나누어 하나를 아래에 붙여요. 모퉁이가 비어 있어요.', '빈 모퉁이의 넓이는 3<sup>2</sup> = 9예요. 양변에 9를 더하면 (x + 3)<sup>2</sup> = 16이 돼요.', 'x + 3은 16의 제곱근 4 또는 −4예요. 그래서 x = 1 또는 x = −7이에요.', 'ax<sup>2</sup> + bx + c = 0도 같은 방법으로 완전제곱식을 만들어 풀면 근의 공식을 얻어요. (a는 0이 아닌 수)'],
  make(K) {
    const u = 40, x0 = 44, y0 = 48, X = u; [1, -7].forEach((x) => K.ok('근 ' + x, x * x + 6 * x, 7)); K.ok('16', 7 + 9, 16); K.ok('(1+3)²', (X / u + 3) ** 2, 16);
    [[1, 2, -8], [2, -3, -5], [1, 6, 9]].forEach(([a, b, c]) => { const D = b * b - 4 * a * c; [1, -1].forEach((k) => { const x = (-b + k * Math.sqrt(D)) / 2 / a; K.ok('근의 공식', a * x * x + b * x + c, 0, 1e-9); }); });
    const all = K.grp(() => {
      K.R(x0, y0, X, X, C.fb, { stroke: C.b, 'stroke-width': 3 }); K.t(x0 + X / 2, y0 + X / 2 + 8, 'x^2', { s: 21, c: 'b' });
      const st = (g) => { K.R(-60, -20, 120, 40, C.fo, { stroke: C.o, 'stroke-width': 3 }); }; const a = K.grp(st), b = K.grp(st); a.setAttribute('transform', 'translate(' + (x0 + X + 60) + ' ' + (y0 + 20) + ')');
      K.key([[1.15, [x0 + X + 180, y0 + 20, 0]], [1.8, [x0 + 20, y0 + X + 60, 90]]], ([p, q, d]) => b.setAttribute('transform', 'translate(' + p + ' ' + q + ') rotate(' + d + ')'));
      K.out(K.t(x0 + X + 120, y0 + 28, '6x', { s: 24, c: 'o' }), 1); K.in(K.t(x0 + X + 60, y0 + 28, '3x', { s: 23, c: 'o' }), 1.2); K.in(K.t(x0 + 20, y0 + X + 68, '3x', { s: 22, c: 'o' }), 1.75);
      const gap = K.R(x0 + X, y0 + X, 120, 120, 'none', { stroke: C.g, 'stroke-width': 2.5, 'stroke-dasharray': '7 6' }); K.in(gap, 1.8, .15, 0); const c9 = K.grp(() => { K.R(x0 + X, y0 + X, 120, 120, C.fg, { stroke: C.g, 'stroke-width': 3 }); K.t(x0 + X + 60, y0 + X + 70, '9', { s: 32, c: 'g' }); }); K.in(c9, 2.15, .3, -12);
      K.t(x0 + 20, 35, 'x', { s: 23, c: 'b' }); K.t(x0 - 17, y0 + 27, 'x', { s: 23, c: 'b' }); K.out(K.t(x0 + X + 120, 35, '6', { s: 23, c: 'o' }), 1); K.in([K.t(x0 + X + 60, 35, '3', { s: 23, c: 'o' }), K.t(x0 - 17, y0 + X + 68, '3', { s: 23, c: 'o' })], 1.7);
    }); K.dim(all, 4, .3);
    const e = [K.t(334, 130, 'x^2 + 6x = 7', { s: 25 })]; K.out(e, 4, .12); const e2 = [K.t(334, 160, '@G{+ 9}', { s: 21 }), K.t(334, 196, '(x + 3)^2 = 16', { s: 25 })]; K.in(e2, 2.5); K.out(e2, 4, .12);
    const e3 = [K.t(334, 232, 'x + 3 = ±4', { s: 25 }), K.t(334, 270, '@O{x = 1} 또는 @O{x = -7}', { s: 22 })]; K.in(e3[0], 3.1); K.in(e3[1], 3.45); K.out(e3, 4, .12);
    K.in(K.t(322, 118, 'ax^2 + bx + c = 0', { s: 25 }), 4.1); K.in(K.t(322, 206, 'x = @f{-b ± @r{b^2 - 4ac}}{2a}', { s: 25, c: 'o' }), 4.35);
  } });

  def('parabola', { title: '이차함수의 평행이동', grade: 3, unit: 'u4', acts: ['u4a3', 'u4a4'], scenes: [
    'y = x<sup>2</sup>의 그래프는 꼭짓점이 (0, 0)이고 아래로 볼록한 포물선이에요.', 'x축의 방향으로 3만큼 옮기면 y = (x − 3)<sup>2</sup>, 꼭짓점은 (3, 0)이에요.', '이어서 y축의 방향으로 1만큼 옮기면 y = (x − 3)<sup>2</sup> + 1, 꼭짓점은 (3, 1)이에요.', 'y = a(x − p)<sup>2</sup> + q는 y = ax<sup>2</sup>을 평행이동한 것이에요. 모양과 폭은 그대로예요.'],
  make(K) {
    const u = 24, g = K.plane(98, 244, u, [-3.4, 6.4], [-1.4, 8.8]), f = (x) => x * x; [1, 2, 4, 5].forEach((x) => { K.ok('x 방향', f(x - 3), (x - 3) ** 2); });
    const base = K.P(g.fn(f, -2.7, 2.7), { stroke: C.b, 'stroke-width': 4 }); K.draw(base, .05, .7); K.dim(base, 1.05, .35);
    const ax = K.L([g.X(3), g.Y(-1.2)], [g.X(3), g.Y(8.6)], C.g, 2, { 'stroke-dasharray': '6 5' }); K.in(ax, 1.75, .2, 0);
    const mv = K.grp(() => { K.P(g.fn(f, -2.7, 2.7), { stroke: C.o, 'stroke-width': 4 }); K.dot(g.pt(0, 0), C.o, 7); }); K.in(mv, 1, .05, 0); K.move(mv, [[1.1, 0, 0], [1.7, 3 * u, 0], [2.1, 3 * u, 0], [2.65, 3 * u, -u]]); K.ok('이동 x', (g.X(3) - g.X(0)) / u, 3); K.ok('이동 y', (g.Y(0) - g.Y(1)) / u, 1);
    K.dim(K.dot(g.pt(0, 0), C.b, 6), 1.05, .5); K.show(K.arrow(g.pt(0, 0), g.pt(3, 0), 1.1, .6, C.p, 4), 1.1, 3); K.show(K.t(g.X(1.5), g.Y(0) + 25, '3', { s: 22, c: 'p' }), 1.6, 3);
    K.in(K.t(g.X(3) + 41, g.Y(1) + 7, '(3, 1)', { s: 20, c: 'o' }), 2.7, .15); K.show(K.t(g.X(3) + 38, g.Y(0) + 24, '(3, 0)', { s: 20, c: 'o' }), 1.7, 2.05);
    K.in(K.t(352, 62, 'y = x^2', { s: 25, c: 'b' }), .5); K.show(K.t(352, 104, 'y = (x - 3)^2', { s: 25, c: 'o' }), 1.65, 2.1); K.in(K.t(350, 104, 'y = (x - 3)^2 + 1', { s: 23, c: 'o' }), 2.5); K.in(K.t(350, 170, 'y = a(x - p)^2 + q', { s: 22 }), 3.1); K.in(K.t(350, 206, '꼭짓점 (p, q)', { s: 22, c: 'm' }), 3.3); K.in(K.t(350, 238, '축 x = p', { s: 22, c: 'g' }), 3.45);
  } });

  def('trig', { title: '삼각비의 뜻', grade: 3, unit: 'u5', acts: ['u5a1', 'u5a3'], scenes: [
    '∠C가 직각인 직각삼각형 ABC에서 ∠A를 기준으로 빗변, 높이, 밑변을 봐요.', '삼각형을 2배로 키워도 ∠A가 같으면 닮은 도형이에요. 변의 길이의 비는 그대로예요.', '빗변에 대한 높이의 비가 sin A, 빗변에 대한 밑변의 비가 cos A예요.', '밑변에 대한 높이의 비가 tan A예요. 세 비를 모두 ∠A의 삼각비라고 해요.'],
  make(K) {
    const A = [34, 232], z = 22, T = (k) => [A, [A[0] + 4 * k * z, A[1]], [A[0] + 4 * k * z, A[1] - 3 * k * z]]; const [, C1, B1] = T(1), [, C2, B2] = T(2.35); [[C1, B1], [C2, B2]].forEach(([c, b]) => { K.ok('sin', dist(b, c) / dist(A, b), .6, 1e-9); K.ok('cos', dist(A, c) / dist(A, b), .8, 1e-9); K.ok('tan', dist(b, c) / dist(A, c), .75, 1e-9); });
    const [, Cs, Bs] = T(1.175); K.ok('2배', dist(A, C2) / dist(A, Cs), 2, 1e-9);
    const fill = K.G([A, C2, B2], '#eef7ff', 'none', 0), L = [K.L(A, C2, C.b, 5), K.L(C2, B2, C.o, 5), K.L(A, B2, C.p, 5)], rt = K.P('', { stroke: C.ink, 'stroke-width': 2.5 }), lt = [K.grp(), K.grp()], ls = lt.map((g, i) => g.append(K.t(0, 0, 'BC'[i], { s: 24 })));
    const lab = [['밑변', 'b'], ['높이', 'o'], ['빗변', 'p']].map(([n, c]) => K.grp(() => { K.t(0, 0, n, { s: 22, c }); })), nu = [['4', '8', 'b'], ['3', '6', 'o'], ['5', '10', 'p']].map(([a, b, c]) => K.grp(() => { const x = K.t(0, 0, a, { s: 22, c }), y = K.t(0, 0, b, { s: 22, c }); K.out(x, 1.5, .1); K.in(y, 1.6, .15, 0); })); 
    K.key([[0, 1.175], [1.3, 1.175], [1.75, 2.35]], (k) => { const [, c, b] = T(k), P = (e, p, q) => e.setAttribute('d', 'M' + p + ' L' + q); fill.setAttribute('d', 'M' + A + ' L' + c + ' L' + b + ' Z'); P(L[0], A, c); P(L[1], c, b); P(L[2], A, b); rt.setAttribute('d', 'M' + (c[0] - 15) + ',' + c[1] + ' v-15 h15'); const m = (g, x, y) => g.setAttribute('transform', 'translate(' + x + ' ' + y + ')'), h = mid(A, b), pl = [[mid(A, c)[0], c[1] + 28], [c[0] + 30, mid(c, b)[1] + 8], [h[0] - 24, h[1] - 16]]; lab.forEach((g, i) => m(g, pl[i][0], pl[i][1])); nu.forEach((g, i) => m(g, pl[i][0] - (i === 1 ? 10 : 0), pl[i][1])); m(lt[0], b[0] + 5, b[1] - 10); m(lt[1], c[0] + 16, c[1] + 20); });
    K.out(lab, 1, .06); K.show(nu, 1.05, 2); const lb2 = [['밑변', 'b', [A[0] + 2 * 2.35 * z, A[1] + 28]], ['높이', 'o', [C2[0] + 30, A[1] - 1.5 * 2.35 * z + 8]], ['빗변', 'p', [A[0] + 2 * 2.35 * z - 24, A[1] - 1.5 * 2.35 * z - 16]]].map(([t, c, p]) => K.t(p[0], p[1], t, { s: 22, c })); K.in(lb2, 2);
    K.ang(A, C2, B2, 42, C.fg, C.g); K.t(A[0] - 15, A[1] + 20, 'A', { s: 24 });
    K.show(K.t(364, 120, '@f{@O{3}}{@P{5}} = @f{@O{6}}{@P{10}}', { s: 27 }), 1.75, 2); K.in(K.t(364, 64, 'sin A = @f{@O{높이}}{@P{빗변}}', { s: 21 }), 2.15); K.in(K.t(364, 144, 'cos A = @f{@B{밑변}}{@P{빗변}}', { s: 21 }), 2.5); K.in(K.t(364, 224, 'tan A = @f{@O{높이}}{@B{밑변}}', { s: 21 }), 3.15);
  } });

  def('inscribed', { title: '원주각과 중심각', grade: 3, unit: 'u6', acts: ['u6a4', 'u6a7', 'u6a11', 'u6a20'], scenes: [
    '호 AB에 대한 중심각은 ∠AOB, 원 위의 점 P에서 본 ∠APB는 원주각이에요.', '점 P가 원 위에서 움직여도 호 AB에 대한 원주각의 크기는 모두 같아요.', '지름 PQ를 그으면 이등변삼각형이 두 개 생겨요. 외각의 성질로 중심각은 원주각의 2배예요.', '호 AB가 반원이면 중심각이 180°이니까 원주각은 90°예요.'],
  make(K) {
    const O = [150, 147], R = 112, p = (d) => [O[0] + R * Math.cos(d * PI / 180), O[1] - R * Math.sin(d * PI / 180)]; K.O(O[0], O[1], R, '#f6fbff', { stroke: C.ink, 'stroke-width': 4 });
    const cen = K.P('', { fill: C.fo, stroke: C.o, 'stroke-width': 2 }), ins = K.P('', { fill: C.fb, stroke: C.b, 'stroke-width': 2 }), arc = K.P('', { stroke: C.g, 'stroke-width': 8 }), r1 = K.P('', { stroke: C.o, 'stroke-width': 3.5 }), r2 = K.P('', { stroke: C.b, 'stroke-width': 3.5 }), dot = K.grp(() => ['A', 'B', 'P'].forEach((t, i) => K.grp(() => { K.dot([0, 0], i === 2 ? C.b : C.g, 7); })));
    const lt = ['A', 'B', 'P'].map((t, i) => K.grp(() => K.t(0, 8, t, { s: 24, c: i === 2 ? 'b' : 'ink' })));
    K.key([[0, [215, 315, 115]], [1.1, [215, 315, 115]], [1.4, [215, 315, 160]], [1.8, [215, 315, 25]], [1.95, [215, 315, 75]], [2.99, [215, 315, 75]], [3.15, [215, 315, 75]], [3.65, [180, 360, 60]]], ([a, b, c]) => { const A = p(a), B = p(b), P = p(c), D = [A, B, P]; cen.setAttribute('d', angd(O, A, B, 34)); ins.setAttribute('d', angd(P, A, B, 36)); arc.setAttribute('d', 'M' + A + ' A' + R + ',' + R + ' 0 0 0 ' + B); r1.setAttribute('d', 'M' + A + ' L' + O + ' L' + B); r2.setAttribute('d', 'M' + A + ' L' + P + ' L' + B); [...dot.children].forEach((e, i) => { e.setAttribute('transform', 'translate(' + D[i] + ')'); const an = [a, b, c][i] * PI / 180; lt[i].setAttribute('transform', 'translate(' + (O[0] + (R + 21) * Math.cos(an)) + ' ' + (O[1] - (R + 19) * Math.sin(an)) + ')'); }); });
    [[215, 315, 115], [215, 315, 160], [215, 315, 25], [215, 315, 75]].forEach(([a, b, c]) => K.ok('원주각 50°', degAt(p(c), p(a), p(b)), 50, 1e-6)); K.ok('중심각', degAt(O, p(215), p(315)), 100, 1e-6); K.ok('반원 90°', degAt(p(60), p(180), p(360)), 90, 1e-6); K.ok('외각', degAt(O, p(215), p(255)), 2 * degAt(p(75), p(215), O), 1e-6);
    const dia = K.L(p(75), p(255), C.p, 3.5, { 'stroke-dasharray': '8 6' }); K.show(dia, 2.1, 3.1); K.show([K.tick(O, p(75), 1, C.p), K.tick(O, p(215), 1, C.p), K.tick(O, p(315), 1, C.p)], 2.4, 3.1); K.show(K.t(p(255)[0] - 5, p(255)[1] + 26, 'Q', { s: 22, c: 'p' }), 2.3, 3.1);
    K.dot(O, C.o, 6); K.out(K.t(O[0] + 2, O[1] - 13, 'O', { s: 21, c: 'o' }), 3);
    K.out(K.t(360, 92, '원주각 @B{50°}', { s: 25 }), 3.1); K.out(K.t(360, 138, '중심각 @O{100°}', { s: 25 }), 3.1); K.show(K.t(360, 200, '∠AOB = 2∠APB', { s: 20 }), 2.6, 3.1); K.in(K.t(360, 92, '중심각 @O{180°}', { s: 25 }), 3.6); K.in(K.t(360, 138, '원주각 @B{90°}', { s: 25 }), 3.75, .2);
  } });

  def('stdev', { title: '분산과 표준편차', grade: 3, unit: 'u7', acts: ['u7a1', 'u7a2', 'u7a8'], scenes: [
    '다섯 개의 점수 4, 6, 7, 8, 10의 평균은 7이에요.', '변량에서 평균을 뺀 값이 편차예요. 편차를 모두 더하면 0이 돼요.', '편차를 제곱하면 정사각형의 넓이로 볼 수 있어요. 편차가 클수록 정사각형도 커요.', '제곱의 평균 4가 분산이에요. 분산의 양의 제곱근 2가 표준편차예요.'],
  make(K) {
    const D = [4, 6, 7, 8, 10], m = D.reduce((a, b) => a + b, 0) / 5, dv = D.map((v) => v - m), v = dv.reduce((a, b) => a + b * b, 0) / 5; K.ok('평균', m, 7); K.ok('편차의 합', dv.reduce((a, b) => a + b, 0), 0); K.ok('분산', v, 4); K.ok('표준편차', Math.sqrt(v), 2);
    const u = 22, y = 108, X = (i) => 26 + [0, 78, 112, 146, 180][i], Y = (q) => y - (q - 7) * u; K.L([10, y], [306, y], C.g, 3, { 'stroke-dasharray': '8 6' }); K.in(K.t(352, y + 8, '평균 7', { s: 24, c: 'g' }), .3);
    D.forEach((q, i) => { const w = Math.abs(dv[i]) * u; if (w) { const r = K.R(X(i), Math.min(Y(q), y), w, w, dv[i] > 0 ? C.fb : C.fo, { stroke: dv[i] > 0 ? C.b : C.o, 'stroke-width': 2 }); K.ok('제곱 넓이', w * w / u / u, dv[i] ** 2); K.in(r, 2.05 + i * .12, .25, 0); K.in(K.t(X(i) + w / 2, (Y(q) + y) / 2 + 7, dv[i] ** 2, { s: w > 40 ? 26 : 19 }), 2.2 + i * .12); K.draw(K.L([X(i), y], [X(i), Y(q)], dv[i] > 0 ? C.b : C.o, 5), 1.05 + i * .08, .25); }
      K.in(K.dot([X(i), Y(q)], C.ink, 7), .05 + i * .1, .2, -14); K.out(K.t(X(i), q >= 7 ? Y(q) - 14 : Y(q) + 26, q, { s: 22 }), 1, .1); const s1 = (dv[i] > 0 ? '+' : '') + dv[i]; K.show(K.t(X(i), q >= 7 ? Y(q) - 14 : Y(q) + 26, s1, { s: 21, c: dv[i] > 0 ? 'b' : dv[i] ? 'o' : 'm' }), 1.15 + i * .08, 2.05); });
    K.show(K.t(200, 224, '편차의 합 (-3) + (-1) + 0 + 1 + 3 = 0', { s: 20 }), 1.65, 2.05); K.in(K.t(146, 224, '9 + 1 + 0 + 1 + 9 = 20', { s: 23 }), 2.7, .2); K.in(K.t(146, 262, '분산 @f{20}{5} = @P{4}', { s: 23 }), 3.05); K.in(K.R(330, 168, 2 * u, 2 * u, C.fp, { stroke: C.p, 'stroke-width': 3 }), 3.3); K.in(K.t(352, 198, '4', { s: 24, c: 'p' }), 3.35); K.in(K.t(388, 198, '2', { s: 24, c: 'p' }), 3.5); K.in(K.t(344, 258, '표준편차 @r{4} = @P{2}', { s: 21 }), 3.6);
  } });

  def('boxplot', { title: '사분위수와 상자그림', grade: 3, unit: 'u7', acts: ['u7a3'], scenes: [
    '변량 11개를 작은 값부터 순서대로 나열해요. 가장 작은 값은 2, 가장 큰 값은 19예요.', '한가운데 있는 여섯째 값 9가 중앙값, 곧 제2사분위수예요.', '중앙값의 왼쪽 자료와 오른쪽 자료에서 다시 중앙값을 구하면 제1사분위수 5, 제3사분위수 14예요.', '다섯 값으로 상자와 선을 그리면 상자그림이에요. 네 구간에 변량이 25 % 정도씩 들어 있어요.'],
  make(K) {
    const D = [2, 4, 5, 6, 8, 9, 11, 12, 14, 15, 19], md = (a) => { const n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }, q2 = md(D), q1 = md(D.filter((v) => v < q2)), q3 = md(D.filter((v) => v > q2)); K.ok('Q1', q1, 5); K.ok('Q2', q2, 9); K.ok('Q3', q3, 14); K.ok('최솟값', Math.min(...D), 2); K.ok('최댓값', Math.max(...D), 19);
    const X = (v) => 24 + v * 20, cx = (i) => 30 + i * 38, ay = 246; D.forEach((v, i) => { const w = v === q1 || v === q2 || v === q3, g = K.grp(() => { K.R(cx(i) - 17, 34, 34, 38, '#e4f2fd', { rx: 8, stroke: '#8fbbdc', 'stroke-width': 1.5 }); if (w) { const c = v === q2 ? C.o : C.b, h = K.R(cx(i) - 17, 34, 34, 38, c, { rx: 8 }); K.in(h, v === q2 ? 1.1 : 2.3, .2, 0); } const t = K.t(cx(i), 61, v, { s: 22, h: 0 }); if (w) { K.out(t, v === q2 ? 1.1 : 2.3); K.in(K.t(cx(i), 61, v, { s: 22, c: '#fff', h: 0 }), v === q2 ? 1.1 : 2.3); } }); K.in(g, .03 + i * .06, .18); });
    K.in(K.L([X(0), ay], [X(20), ay], C.ink, 2.5), .4, .2, 0); [0, 5, 10, 15, 20].forEach((v) => K.in([K.L([X(v), ay - 5], [X(v), ay + 5], C.ink, 2), K.t(X(v), ay + 27, v, { s: 20, c: 'm' })], .4, .2, 0));
    K.in(K.t(cx(5), 98, 'Q2', { s: 21, c: 'o' }), 1.4); K.in([K.P('M' + (cx(0) - 16) + ',80 v6 H' + (cx(4) + 16) + ' v-6', { stroke: C.b, 'stroke-width': 2.5 }), K.P('M' + (cx(6) - 16) + ',80 v6 H' + (cx(10) + 16) + ' v-6', { stroke: C.b, 'stroke-width': 2.5 })], 2.05, .2, 0); K.in([K.t(cx(2), 107, 'Q1', { s: 21, c: 'b' }), K.t(cx(8), 107, 'Q3', { s: 21, c: 'b' })], 2.5);
    const y1 = 160, h = 48; [[2, 0], [q1, 2], [q2, 1], [q3, 2], [19, 0]].forEach(([v, t]) => K.dim(K.in(K.L([X(v), y1 + h + 8], [X(v), ay], '#8aa0b5', 1.6, { 'stroke-dasharray': '4 4' }), Math.max(.8, t + .6)), 4, 1)); K.draw([K.L([X(2), y1 + h / 2], [X(q1), y1 + h / 2], C.ink, 3.5), K.L([X(q3), y1 + h / 2], [X(19), y1 + h / 2], C.ink, 3.5)], 3.4, .25); K.in([K.L([X(2), y1 + 12], [X(2), y1 + h - 12], C.ink, 3.5), K.L([X(19), y1 + 12], [X(19), y1 + h - 12], C.ink, 3.5)], 3.6, .15, 0); const b = K.R(X(q1), y1, 0, h, C.fb, { stroke: C.ink, 'stroke-width': 3.5 }); K.in(b, 3.05, .05, 0); K.key([[3.05, 0], [3.4, X(q3) - X(q1)]], (w) => b.setAttribute('width', w)); K.in(K.L([X(q2), y1], [X(q2), y1 + h], C.o, 5), 3.3, .15, 0);
    [[2, '2'], [q1, '5'], [q2, '9'], [q3, '14'], [19, '19']].forEach(([v, t], i) => K.in(K.t(X(v), y1 - 12, t, { s: 21, c: i === 2 ? 'o' : i % 2 ? 'b' : 'ink' }), 3.65, .2));
  } });

  /* ================= 재생기 ================= */
  M.addCss('concept', `
    .cq { background: #fff; border: 2px solid #cfe5f6; border-radius: 18px; padding: 12px 14px 14px; margin: 4px 0 14px; max-width: 760px; box-shadow: 0 4px 0 #cfe5f6, 0 12px 22px rgba(16, 80, 140, .1); color: var(--ink); }
    .cq-h { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 8px; } .cq-h b { font-family: var(--title); font-weight: 400; font-size: 1.3rem; color: #0a63b8; margin-right: auto; }
    .cq-pic { background: linear-gradient(180deg, #ffffff, #f5fbff); border-radius: 12px; box-shadow: inset 0 0 0 1px #dcedf9, inset 0 3px 8px rgba(16, 60, 110, .07); overflow: hidden; } .cq-svg { display: block; width: 100%; height: auto; max-height: 68vh; }
    .cq-say { display: flex; gap: 10px; align-items: flex-start; min-height: 3.2em; margin: 10px 2px 8px !important; font-size: 1.15rem; line-height: 1.55; font-weight: 700; word-break: keep-all; } .cq-say .n { flex: none; background: #0b76d1; color: #fff; border-radius: 999px; padding: 0 11px; font-size: .92em; line-height: 1.7; }
    .cq-ctl { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; } .cq-b { min-height: 48px; min-width: 48px; padding: 0 16px; border-radius: 14px; border: 2px solid #b9daf1; background: #fff; color: #0a4f94; font: 700 1.02rem var(--sans); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px; text-decoration: none; }
    .cq-b svg { width: 18px; height: 18px; fill: currentColor; flex: none; } .cq-b:hover { background: #edf7ff; } .cq-b:active { transform: translateY(2px); } .cq-b:disabled { opacity: .4; cursor: default; } .cq-b.go { background: #0b76d1; border-color: #0b76d1; color: #fff; min-width: 104px; } .cq-b:focus-visible, .cq-d:focus-visible, .cq-l:focus-visible { outline: 3px solid #ff9f1c; outline-offset: 2px; }
    .cq-ds { display: flex; margin-left: auto; } .cq-d { width: 44px; height: 44px; border: 0; background: none; padding: 0; cursor: pointer; display: grid; place-items: center; } .cq-d i { width: 16px; height: 16px; border-radius: 50%; background: #c3dcef; transition: transform .2s; } .cq-d.ok i { background: #6fb4ec; } .cq-d.on i { background: #0b76d1; transform: scale(1.45); }
    .cq-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; } .cq-tag { font: 700 .86rem var(--sans); font-style: normal; background: #e5f3fe; color: #0a63b8; border-radius: 999px; padding: 2px 11px; letter-spacing: 0; }
    .cq.still .go, .cq.still .re { display: none; } body.lite .cq .go, body.lite .cq .re { display: none; }
    .cq.big { max-width: none; margin: 0; } .cq.big .cq-say { font-size: clamp(1.2rem, 2.1vw, 1.75rem); } .cq.big .cq-svg { max-height: 58vh; }
    .cq:fullscreen { background: #f3faff; display: flex; flex-direction: column; justify-content: center; border: 0; border-radius: 0; padding: 2vh 4vw; max-width: none; } .cq:fullscreen .cq-pic { flex: 1; min-height: 0; } .cq:fullscreen .cq-svg { height: 100%; max-height: none; } .cq:fullscreen .cq-say { font-size: clamp(1.5rem, 2.7vw, 2.7rem); } .cq:fullscreen .cq-b { min-height: 58px; font-size: 1.25rem; } .cq:fullscreen .cq-h b { font-size: 2rem; } .cq:fullscreen .cq-more { display: none; }
    .cq-pick { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 8px; } .cq-pick .cq-b.on { background: #0b76d1; border-color: #0b76d1; color: #fff; }
    .cq-top { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; } .cq-u { margin: 4px 0 24px; } .cq-u h2 { font-family: var(--title); font-weight: 400; font-size: 1.4rem; color: #0a63b8; margin: 0 0 10px; }
    .cq-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr)); gap: 16px; } .cq-c { text-align: left; padding: 0; font: inherit; cursor: pointer; background: #fff; color: inherit; border: 1px solid #c9e2f4; border-radius: 18px; overflow: hidden; box-shadow: 0 5px 0 #c9e2f4, 0 14px 24px rgba(16, 80, 140, .13); transition: transform .18s; } .cq-c:hover { transform: translateY(-4px); } .cq-c:focus-visible { outline: 3px solid #ff9f1c; outline-offset: 3px; }
    .cq-c .pic { display: block; aspect-ratio: 440 / 290; background: linear-gradient(180deg, #fff, #eff8ff); } .cq-c .pic svg { max-height: none; } .cq-c .tx { display: grid; gap: 2px; padding: 11px 16px 15px; border-top: 1px solid #dcedf9; } .cq-c b { font-size: 1.18rem; } .cq-c small { color: var(--sub); font-size: .95rem; }
    .cq-ls { list-style: none; padding: 0; margin: 16px 0; display: grid; gap: 8px; } .cq-l { width: 100%; min-height: 48px; text-align: left; font: 600 1.08rem/1.5 var(--sans); color: var(--ink); background: #f4faff; border: 1px solid #cfe5f6; border-radius: 12px; padding: 9px 14px; cursor: pointer; display: flex; gap: 10px; word-break: keep-all; } .cq-l.on { background: #dff0fe; border-color: #6fb4ec; } .cq-l span { color: #0a63b8; font-weight: 800; }
    .cq-go h3 { font-family: var(--title); font-weight: 400; font-size: 1.2rem; margin: 6px 0 8px; } .cq-go div { display: flex; flex-wrap: wrap; gap: 8px; } .cq-go .cq-b { text-align: left; padding: 8px 16px; }
    @media (max-width: 620px) { .cq { padding: 8px 8px 12px; border-radius: 14px; } .cq-h b { font-size: 1.15rem; flex-basis: 100%; } .cq-ctl { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; } .cq.still .cq-ctl { grid-template-columns: 1fr 1fr; } .cq-ctl .cq-b { padding: 0 2px; min-width: 0; font-size: .93rem; flex-direction: column; gap: 2px; min-height: 56px; } .cq-ds { grid-column: 1 / -1; margin: 0 auto; } .cq-say { font-size: 1.06rem; min-height: 4.7em; } }
    @media (prefers-reduced-motion: reduce) { .cq-c, .cq-d i { transition: none; } .cq .go, .cq .re { display: none; } }`);
  const IC = { play: 'M4 2 L16 9 L4 16 Z', stop: 'M3 2 h4.5 v14 H3 Z M10.5 2 H15 v14 h-4.5 Z', prev: 'M13 2 L4 9 L13 16 Z', next: 'M5 2 L14 9 L5 16 Z', re: 'M9 2.2 A6.8 6.8 0 1 0 15.8 9 H13.2 A4.2 4.2 0 1 1 9 4.8 V7.6 L14 3.6 L9 0 Z' };
  const ic = (k) => s('svg', { viewBox: '0 0 18 18', 'aria-hidden': 'true' }, s('path', { d: IC[k] }));
  const plain = (t) => t.replace(/<sup>2<\/sup>/g, ' 제곱').replace(/<sup>3<\/sup>/g, ' 세제곱').replace(/<sup>(.*?)<\/sup>/g, '의 $1 제곱').replace(/<[^>]+>/g, '');

  /* 재생기 하나. onScene(k)는 장면이 바뀔 때 */
  const player = (id, o = {}) => {
    const c = defs[id], n = c.scenes.length, b = build(c); let k = 0, p = 1, on = false, one = false, hold = 0, fresh = true, last = 0, raf = 0, ob = null;
    const say = h('p', { class: 'cq-say' }), live = h('div', { class: 'cq-sr', 'aria-live': 'polite' });
    const go = h('button', { type: 'button', class: 'cq-b go', onclick: () => (on ? stop() : play()) }), pv = h('button', { type: 'button', class: 'cq-b', onclick: () => jump(k - 1) }, ic('prev'), '앞 장면'), nx = h('button', { type: 'button', class: 'cq-b', onclick: () => jump(k + 1) }, '다음 장면', ic('next')), re = h('button', { type: 'button', class: 'cq-b re', onclick: () => { stop(); fresh = true; play(); } }, ic('re'), '다시 보기');
    const ds = c.scenes.map((x, i) => h('button', { type: 'button', class: 'cq-d', 'aria-label': `장면 ${i + 1}`, onclick: () => jump(i) }, h('i')));
    const fsb = document.fullscreenEnabled ? h('button', { type: 'button', class: 'cq-b', onclick: () => { document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen().catch(() => {}); } }, '전체 화면') : null;
    const root = h('div', { class: 'cq' + (o.big ? ' big' : ''), role: 'group', 'aria-label': '움직이는 개념 정리: ' + c.title }, h('div', { class: 'cq-h' }, h('b', null, c.title), o.extra || null, fsb), h('div', { class: 'cq-pic' }, b.svg), say, live, h('div', { class: 'cq-ctl' }, pv, go, nx, re, h('div', { class: 'cq-ds', role: 'group', 'aria-label': '장면 고르기' }, ds)));
    let shown = -1, lab = null;
    const ui = () => {
      root.classList.toggle('still', quiet()); pv.disabled = k === 0; nx.disabled = k === n - 1;
      const t = on ? 'stop' : 'play'; if (lab !== t) { lab = t; M.clear(go).append(ic(t), on ? '멈춤' : '재생'); }
      if (shown === k) return; const first = shown < 0; shown = k; M.clear(say).append(h('span', { class: 'n', 'aria-hidden': 'true' }, (k + 1) + ' / ' + n), h('span', { html: c.scenes[k].say, 'aria-hidden': 'true' }), h('span', { class: 'cq-sr' }, `장면 ${k + 1}. ` + plain(c.scenes[k].say)));
      if (!first) live.textContent = `장면 ${k + 1}. ` + plain(c.scenes[k].say); b.svg.setAttribute('aria-label', c.title + ' 그림. ' + plain(c.scenes[k].say));
      ds.forEach((d, i) => { d.classList.toggle('on', i === k); d.classList.toggle('ok', i < k); i === k ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'); }); o.onScene && o.onScene(k);
    };
    const set = (a, q) => { k = a; p = q; b.at(k + p); ui(); };
    const stop = () => { on = false; cancelAnimationFrame(raf); raf = 0; ui(); };
    const run = () => { if (raf) cancelAnimationFrame(raf); on = true; last = 0; raf = requestAnimationFrame(tick); ui(); };
    const tick = (t) => {
      raf = 0; if (!on) return; if (!root.isConnected) { on = false; return; } if (quiet()) { set(k, 1); return stop(); }
      const dt = last ? Math.min(60, t - last) : 0; last = t;
      if (p < 1) { set(k, Math.min(1, p + dt / c.scenes[k].ms)); hold = 0; if (p >= 1 && (one || k === n - 1)) return stop(); }
      else { hold += dt; if (hold >= 1100) set(k + 1, 0); }
      raf = requestAnimationFrame(tick);
    };
    const play = () => { if (quiet()) return ui(); if (fresh || (k === n - 1 && p >= 1)) set(0, 0); else if (p >= 1) set(k + 1, 0); fresh = false; one = false; run(); };
    const jump = (i) => { if (i < 0 || i >= n) return; const all = on && !one; fresh = false; hold = 0; if (quiet()) { stop(); return set(i, 1); } set(i, 0); one = !all; run(); };
    set(0, 1);
    if (window.IntersectionObserver) { ob = new IntersectionObserver((L) => { if (!root.isConnected) { stop(); ob.disconnect(); } else if (on && !L[L.length - 1].isIntersecting) stop(); }); ob.observe(root); }
    return { root, play, stop, jump, toggle: () => (on ? stop() : play()), get k() { return k; }, set, destroy: () => { on = false; cancelAnimationFrame(raf); ob && ob.disconnect(); } };
  };
  M.conceptPlayer = player;

  /* ================= 활동 화면의 개념 정리에 붙이기 ================= */
  const pre = M.onAct;
  M.onAct = (act, main) => {
    if (pre) pre(act, main);
    const box = main.querySelector('details.concept:not(.story-d)'), body = box && box.querySelector('.cbody'), ids = Object.keys(defs).filter((id) => defs[id].acts.includes(act.id)); if (!body || !ids.length) return;
    const sm = box.querySelector('summary'); if (sm) sm.append(h('em', { class: 'cq-tag' }, '움직이는 그림')); let P = null;
    const put = (id, slot) => { if (P) P.destroy(); P = player(id, { extra: h('a', { class: 'cq-b cq-more', href: '#/concept', onclick: () => { try { sessionStorage.setItem('jm-concept-id', id); } catch (e) {} } }, '크게 보기') }); M.clear(slot).append(P.root); };
    const open = () => {
      if (!box.open) { if (P) P.stop(); return; } if (P) return; const slot = h('div', null), wrap = h('div', null);
      if (ids.length > 1) { const bs = ids.map((id) => h('button', { type: 'button', class: 'cq-b', onclick: () => pick(id) }, defs[id].title)), pick = (id) => { bs.forEach((x, i) => { x.classList.toggle('on', ids[i] === id); x.setAttribute('aria-pressed', ids[i] === id); }); put(id, slot); }; wrap.append(h('div', { class: 'cq-pick', role: 'group', 'aria-label': '개념 고르기' }, bs)); pick(ids[0]); } else put(ids[0], slot);
      wrap.append(slot); body.prepend(wrap);
    };
    box.addEventListener('toggle', open); if (box.open) open();
  };

  /* ================= 모아 보기 #/concept ================= */
  M.pages = M.pages || {};
  M.pages.concept = { title: '움직이는 개념 정리', badge: '그림으로 다시 보기', desc: '교과서의 중요한 개념을 짧은 그림으로 모았어요. 카드를 고르고 재생을 눌러 보세요.', mount(stage) {
    let P = null, g = M.grade || 1; const all = Object.keys(defs), uOf = (id) => M.units.findIndex((u) => u.id === defs[id].unit), end = () => { if (P) { P.destroy(); P = null; } };
    const clean = (t) => String(t).replace(/<[^>]+>/g, '');
    const list = (back) => {
      end(); M.clear(stage); const box = h('div');
      const fill = () => { M.clear(box); [1, 2, 3].filter((n) => !g || n === g).forEach((n) => { const L = all.filter((id) => defs[id].grade === n).sort((a, b) => uOf(a) - uOf(b)), un = (id) => { const u = M.units[uOf(id)]; return u ? u.no + '. ' + u.title : ''; };
        box.append(h('section', { class: 'cq-u' }, h('h2', null, n + '학년'), h('div', { class: 'cq-grid' }, L.map((id) => { const pic = h('span', { class: 'pic', 'aria-hidden': 'true' }); try { const b = build(defs[id]); b.at(defs[id].scenes.length); pic.append(b.svg); } catch (e) { console.error(e); } return h('button', { type: 'button', class: 'cq-c', 'data-id': id, onclick: () => one(id) }, pic, h('span', { class: 'tx' }, h('small', null, un(id)), h('b', null, defs[id].title))); })))); }); };
      stage.append(h('div', { class: 'cq-top' }, M.seg([[1, '1학년'], [2, '2학년'], [3, '3학년'], [0, '모두']].map(([value, label]) => ({ value, label })), g, (v) => { g = v; fill(); })), box); fill();
      if (back) { const e = stage.querySelector(`[data-id="${back}"]`); if (e) { e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); } }
    };
    const one = (id) => {
      end(); M.clear(stage); const c = defs[id], i = all.indexOf(id), ls = c.scenes.map((x, k) => h('button', { type: 'button', class: 'cq-l', onclick: () => { P.jump(k); P.root.scrollIntoView({ block: 'nearest' }); } }, h('span', null, k + 1), h('div', { html: x.say })));
      const top = h('div', { class: 'cq-top' }, h('button', { type: 'button', class: 'cq-b', onclick: () => { g = g && c.grade; list(id); } }, ic('prev'), '모두 보기'), i > 0 ? h('button', { type: 'button', class: 'cq-b', onclick: () => one(all[i - 1]) }, '앞 개념: ' + defs[all[i - 1]].title) : null, i < all.length - 1 ? h('button', { type: 'button', class: 'cq-b', onclick: () => one(all[i + 1]) }, '다음 개념: ' + defs[all[i + 1]].title) : null);
      P = player(id, { big: true, onScene: (k) => ls.forEach((b, j) => b.classList.toggle('on', j === k)) });
      stage.append(top, P.root, h('ol', { class: 'cq-ls', 'aria-label': '장면 설명' }, ls.map((b) => h('li', null, b))), h('div', { class: 'cq-go' }, h('h3', null, '이 개념을 배우는 활동'), h('div', null, c.acts.filter((a) => M.acts[a]).map((a) => h('a', { class: 'cq-b', href: '#/' + M.acts[a].unit + '/' + a }, clean(M.acts[a].title))))));
      window.scrollTo(0, Math.max(0, P.root.getBoundingClientRect().top + window.scrollY - 70)); const f = P.root.querySelector('.go'); if (f && !quiet()) f.focus({ preventScroll: true });
    };
    const key = (e) => { if (!P || !stage.isConnected || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input, select, textarea, dialog')) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); P.jump(P.k + (e.key === 'ArrowRight' ? 1 : -1)); } };
    document.addEventListener('keydown', key);
    let want = null; try { want = sessionStorage.getItem('jm-concept-id'); sessionStorage.removeItem('jm-concept-id'); } catch (e) {}
    if (want && defs[want]) one(want); else list();
    return () => { end(); document.removeEventListener('keydown', key); };
  } };
})();
