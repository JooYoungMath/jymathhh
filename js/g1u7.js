/* 1학년 Ⅶ. 입체도형의 성질 : 손으로 돌리고, 접고, 자르고, 부어 보며 입체도형을 발견하는 활동 */
(function () {
  const { h, s, fr } = M;
  const U = 'g1u7';
  const RED = '#d23f3a', BLUE = '#2f6fd0', GREEN = '#1f9a6c', VIO = '#7a5ae0', ORG = '#e08a2c', TEAL = '#2aa3a0', INK = '#112135', SAND = '#e2b04f', WATER = '#4aa8e0', GLASS = '#b9d9e6';
  const NM = { 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구', 10: '십', 11: '십일', 12: '십이' };
  const PI = Math.PI, D2R = PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lp = (a, b, t) => a + (b - a) * t;

  M.addCss('g1u7', `
    .m7-wide { flex: 1.6 1 400px !important; }
    .m7-side { flex: 1 1 300px !important; min-width: 0 !important; }
    .m7-3d { cursor: grab; touch-action: pan-y !important; }
    .m7-3d:active { cursor: grabbing; }
    .m7-bar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .m7-bar .slider { flex: 1 1 210px; }
    .m7-bar .btn { padding: 8px 13px; font-size: .95rem; }
    .m7-rr { display: flex; justify-content: space-between; align-items: center; gap: 10px; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 7px 14px; font-size: 1.08rem; box-shadow: 0 2px 5px rgba(31, 67, 114, .08); }
    .m7-rr b { font-size: 1.22rem; text-align: right; }
    .m7-rr.ok { background: #e5f6ec; border-color: #9fd6b7; }
    .m7-read { display: grid; gap: 7px; }
    .m7-say { background: linear-gradient(180deg, #eff8fe, #e1f2fe); border: 2px solid #97ccfe; border-radius: 14px; padding: 11px 15px; font-size: 1.1rem; line-height: 1.55; box-shadow: 0 4px 10px rgba(21, 109, 174, .14); }
    .stage .m7-say { color: #192d47; }
    .m7-say b { color: #0e6aaa; }
    .m7-say.good { background: linear-gradient(180deg, #effaf3, #d9f2e4); border-color: #7cc79c; } .m7-say.good b { color: #0b7a50; }
    .m7-say.bad { background: linear-gradient(180deg, #fff3ef, #fde2dc); border-color: #ecae9f; } .m7-say.bad b { color: #b8321f; }
    .m7-cards { display: flex; flex-wrap: wrap; gap: 8px; }
    .m7-card { border: 2px solid #acd1ea; background: linear-gradient(180deg, #ffffff, #daf0ff); border-radius: 13px; padding: 9px 14px; font: inherit; font-size: 1.06rem; font-weight: 800; color: #192d47; cursor: pointer; box-shadow: 0 4px 0 #9ec8e5, 0 7px 12px rgba(31, 67, 114, .14); transition: transform .15s; }
    .m7-card:hover { transform: translateY(-2px); }
    .m7-card.on { background: linear-gradient(180deg, #1d2f46, #0b1b2f); border-color: #0b1b2f; color: #c0e5fe; box-shadow: 0 2px 0 #010c1e; transform: translateY(2px); }
    .m7-card:disabled { opacity: .45; cursor: default; transform: none; }
    .m7-card.right { opacity: 1; background: #dcf3e6; border-color: #7cc79c; color: #0b7a50; }
    .m7-board { display: flex; flex-wrap: wrap; gap: 7px; }
    .m7-b { border: 2px dashed #a4cde8; border-radius: 12px; padding: 6px 11px; color: #617d96; font-weight: 700; font-size: 1rem; }
    .m7-b.got { border: 2px solid #7cc79c; background: #e5f6ec; color: #0b7a50; }
    .m7-ord .stepnum { justify-content: space-between; margin-bottom: 7px; }
    .m7-q { font-size: 1.16rem; font-weight: 800; line-height: 1.5; margin-bottom: 9px; }
    .m7-tw { overflow-x: auto; margin-top: 14px; }
    .m7-hide { display: none !important; }
    @media (max-width: 640px) { .m7-rr { font-size: .98rem; padding: 6px 10px; } .m7-rr b { font-size: 1.06rem; } .m7-card { font-size: .98rem; padding: 8px 11px; } .m7-tw .tbl td, .m7-tw .tbl th { padding: 4px 4px; font-size: .85rem; } }
  `);

  /* ================= 3D 그리기 도구 (z가 위쪽, 평행투영) ================= */
  const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
  const vlen = (a) => Math.hypot(a[0], a[1], a[2]), vu = (a) => { const l = vlen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const vavg = (p) => v3.mul(p.reduce(v3.add, [0, 0, 0]), 1 / p.length);
  const normal = (p) => { let n = [0, 0, 0]; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); } return vu(n); };
  const LT = vu([-.45, .62, .64]);
  const shadeC = (c, lam, lv = 14) => { const k = Math.round((-.5 + 1.2 * Math.max(0, lam)) * lv) / lv; return k >= 0 ? M.mixColor(c, '#f8fbfd', k * .55) : M.mixColor(c, '#2a1408', -k * .62); };
  let gDefs = null, gMade = new Set();
  const softGrad = (c) => { const d = M.d3.ensure(); if (d !== gDefs) { gDefs = d; gMade = new Set(); } const id = 'm7g' + c.slice(1); if (!gMade.has(id)) { gMade.add(id); d.insertAdjacentHTML('beforeend', '<linearGradient id="' + id + '" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="' + M.mixColor(c, '#ffffff', .2) + '"/><stop offset="1" stop-color="' + M.mixColor(c, '#2a1408', .13) + '"/></linearGradient>'); } return 'url(#' + id + ')'; };
  /* 볼록한 입체: 꼭짓점, 면 → 바깥쪽 법선과 모서리까지 */
  const mk = (v, f, c, o = {}) => {
    const cen = vavg(v), E = new Map();
    const F = f.map((x, i) => { const id = x.v || x, p = id.map((k) => v[k]); let n = normal(p); if (v3.dot(n, v3.sub(vavg(p), cen)) < 0) n = v3.mul(n, -1); id.forEach((a, j) => { const b = id[(j + 1) % id.length], key = a < b ? a + '_' + b : b + '_' + a; if (!E.has(key)) E.set(key, { a, b, f: [] }); E.get(key).f.push(i); }); return { v: id, n, c: x.c || c, sm: x.sm }; });
    const ED = [...E.values()]; ED.forEach((e) => { e.hard = e.f.length < 2 || v3.dot(F[e.f[0]].n, F[e.f[1]].n) < .9; });
    return Object.assign({ v, F, E: ED, c }, o);
  };
  const ngon = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(a0 + i * 2 * PI / n), r * Math.sin(a0 + i * 2 * PI / n)]);
  const rot0 = (n) => -PI / 2 + PI / n;
  /* 밑면 다각형에서 윗면(또는 꼭짓점)까지 */
  const loft = (bot, zb, top, zt, c, o = {}) => { const n = bot.length, v = bot.map((p) => [p[0], p[1], zb]); const f = [{ v: bot.map((_, i) => i), c: o.cb }]; if (top.length === 1) { v.push([top[0][0], top[0][1], zt]); for (let i = 0; i < n; i++) f.push({ v: [i, (i + 1) % n, n] }); } else { top.forEach((p) => v.push([p[0], p[1], zt])); for (let i = 0; i < n; i++) f.push({ v: [i, (i + 1) % n, n + (i + 1) % n, n + i] }); f.push({ v: top.map((_, i) => n + i), c: o.ct || o.cb }); } return mk(v, f, c, o); };
  /* 회전체: 아래에서 위로 이어지는 옆모습 [반지름, 높이] 목록 */
  const rev = (prof, c, o = {}) => {
    const half = o.a0 != null, N = half ? 32 : 64, cnt = half ? N + 1 : N, off = o.off || [0, 0, 0], v = [], f = [], ring = [];
    prof.forEach(([r, z]) => { if (r < 1e-6) { ring.push([v.length]); v.push(v3.add([0, 0, z], off)); } else { const id = []; for (let i = 0; i < cnt; i++) { const a = (half ? o.a0 * D2R + PI * i / N : 2 * PI * i / N); id.push(v.length); v.push(v3.add([r * Math.cos(a), r * Math.sin(a), z], off)); } ring.push(id); } });
    for (let k = 0; k + 1 < ring.length; k++) for (let i = 0; i < N; i++) { const j = half ? i + 1 : (i + 1) % N, A = ring[k], B = ring[k + 1], q = []; if (A.length > 1) q.push(A[i], A[j]); else q.push(A[0]); if (B.length > 1) q.push(B[j], B[i]); else q.push(B[0]); f.push({ v: q, sm: 1 }); }
    const L = ring.length - 1; if (ring[0].length > 1) f.push({ v: ring[0], c: o.cb }); if (ring[L].length > 1) f.push({ v: ring[L], c: o.ct });
    if (half) { const id = []; ring.forEach((r) => id.push(r[0])); for (let k = L; k >= 0; k--) if (ring[k].length > 1) id.push(ring[k][ring[k].length - 1]); f.push({ v: id, c: o.cs }); }
    return mk(v, f, c, o);
  };
  const boxB = (a, b, t, c, o = {}) => loft([[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]], o.z || 0, [[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]], t, c, o);
  /* 볼록 다면체의 면 찾기 (정다면체용) */
  const hull = (v) => { const out = [], seen = new Set(), n = v.length; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { let m = v3.cross(v3.sub(v[j], v[i]), v3.sub(v[k], v[i])); if (vlen(m) < 1e-6) continue; m = vu(m); const d = v.map((p) => v3.dot(m, v3.sub(p, v[i]))); if (d.some((x) => x > 1e-6)) { if (d.some((x) => x < -1e-6)) continue; m = v3.mul(m, -1); } const id = d.map((x, q) => Math.abs(x) < 1e-6 ? q : -1).filter((q) => q >= 0), key = id.join(); if (seen.has(key)) continue; seen.add(key); const c = vavg(id.map((q) => v[q])), a = vu(v3.sub(v[id[0]], c)), b = v3.cross(m, a); id.sort((p, q) => Math.atan2(v3.dot(v3.sub(v[p], c), b), v3.dot(v3.sub(v[p], c), a)) - Math.atan2(v3.dot(v3.sub(v[q], c), b), v3.dot(v3.sub(v[q], c), a))); out.push(id); } return out; };

  let uid = 0;
  const View = (W, H, o = {}) => {
    M.d3.ensure();
    const svg = M.svg(W, H, 'm7-3d'), st = { yaw: o.yaw == null ? 24 : o.yaw, pitch: o.pitch == null ? 22 : o.pitch, sc: o.sc || 50, cx: o.cx || W / 2, cy: o.cy || H * .7 };
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', o.label || '손으로 끌어서 돌려 볼 수 있는 입체도형');
    const id = 'm7bg' + (++uid), df = s('defs'); df.innerHTML = '<radialGradient id="' + id + '" cx=".45" cy=".38" r=".85"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="#fbeed3"/><stop offset="1" stop-color="#e6c798"/></radialGradient>';
    const back0 = o.plain ? null : s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#' + id + ')' }); if (back0) { svg.append(back0, df); const pr0 = s('g', { opacity: .5, 'pointer-events': 'none' }), kz = Math.min(1, H / 420); [['ruler', 74, 34, -14], ['pencil', W - 70, 36, 24], ['scissors', W - 62, H - 34, -18]].forEach(([n, x, y, r]) => pr0.append(M.art.tool(n, x, y, r, kz))); svg.append(pr0); }
    const gS = s('g', { 'data-flat': 1 }), gP = s('g', { 'data-flat': 1 }), gT = s('g'), gW = s('g', { 'pointer-events': 'none' }); svg.append(gS, gW, gP, gT); let gl = null;
    const pS = [], pP = [], pT = []; let iS = 0, iP = 0, iT = 0, scene = () => [];
    let cy, sy, cp, sp;
    const trig = () => { cy = Math.cos(st.yaw * D2R); sy = Math.sin(st.yaw * D2R); cp = Math.cos(st.pitch * D2R); sp = Math.sin(st.pitch * D2R); };
    const cam = (p) => { const x = p[0] * cy - p[1] * sy, y = p[0] * sy + p[1] * cy; return [x, p[2] * cp + y * sp, -y * cp + p[2] * sp]; };
    const pr = (p) => { const q = cam(p); return [st.cx + q[0] * st.sc, st.cy - q[1] * st.sc, q[2]]; };
    const pth = (ps, close = true) => 'M' + ps.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + (close ? 'Z' : '');
    const put = (d, fill, a = {}) => { let e = pP[iP]; if (!e) { e = s('path', { 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'pointer-events': 'none' }); pP.push(e); gP.append(e); } iP++; e.setAttribute('d', d); e.setAttribute('fill', fill); e.setAttribute('opacity', a.op == null ? 1 : a.op); e.setAttribute('stroke', a.st || 'none'); e.setAttribute('stroke-width', a.sw || 0); e.setAttribute('stroke-dasharray', a.da || 'none'); };
    const text = (x, y, t, a = {}) => { let e = pT[iT]; if (!e) { e = s('text', { 'text-anchor': 'middle', 'font-weight': 800, 'paint-order': 'stroke', stroke: '#fbfdff', 'stroke-width': 5, 'stroke-linejoin': 'round', 'pointer-events': 'none' }); pT.push(e); gT.append(e); } iT++; e.setAttribute('x', x.toFixed(1)); e.setAttribute('y', y.toFixed(1)); e.setAttribute('font-size', a.sz || 21); e.setAttribute('fill', a.c || INK); if (e.textContent !== t) e.textContent = t; };
    const body = (b, a = {}) => {
      const P2 = b.v.map(pr), nv = b.F.map((f) => cam(f.n)), front = nv.map((n) => n[2] > 1e-4), ec = a.ec || b.ec || M.mixColor(b.c, '#031024', .62), op = a.op == null ? (b.op == null ? 1 : b.op) : a.op;
      const faces = (want) => { const grp = new Map(); b.F.forEach((f, i) => { if (front[i] !== want) return; const n = want ? nv[i] : v3.mul(nv[i], -1), col = shadeC(f.c, v3.dot(n, LT) * (want ? 1 : .55), f.sm ? 34 : 14), d = pth(f.v.map((k) => P2[k])); if (f.sm) grp.set(col, (grp.get(col) || '') + d); else put(d, softGrad(col), { op }); }); grp.forEach((d, col) => put(d, col, { op, st: op === 1 ? col : null, sw: 1 })); };
      const lines = (want, da, lo) => { let d = ''; b.E.forEach((e) => { const f = e.f.map((i) => front[i]), any = f.some(Boolean), all = f.every(Boolean); if (want ? (e.hard ? any : any && !all) : (e.hard && !any)) d += pth([P2[e.a], P2[e.b]], false); }); if (d) put(d, 'none', { st: ec, sw: a.ew || b.ew || 2.6, da, op: lo }); };
      if (a.part !== 'front' && (a.part === 'back' || op < 1)) faces(false);
      if (a.part === 'back') { lines(false, '6 7', .5); return; }
      faces(true);
      if (a.part !== 'front' && a.hid !== false && b.hid !== false) lines(false, '6 8', .5);
      lines(true, null, .95);
    };
    /* 낱장 면들: 먼 것부터 */
    const open = (fs, a = {}) => fs.map((f) => { const c = f.v.map(cam); let n = normal(c); if (n[2] < 0) n = v3.mul(n, -1); return { f, n, key: vavg(c)[2] + (f.k || 0) }; }).sort((p, q) => p.key - q.key).forEach(({ f, n }) => { const col = shadeC(f.c, v3.dot(n, LT), f.sm ? 34 : 14); put(pth(f.v.map(pr)), f.sm ? col : softGrad(col), { op: f.op == null ? 1 : f.op, st: f.sm ? col : (f.st || M.mixColor(f.c, '#031024', .6)), sw: f.sm ? 1 : (a.ew || 2.4) }); });
    /* 덜 돌린 회전체: 축을 둘러싼 쐐기를 먼 것부터 */
    const wedge = (w) => {
      const N = Math.max(1, Math.round(w.deg / 8)), da = w.deg / N, pf = w.prof, m = pf.length, cr = pf.reduce((t, p) => t + p[0], 0) / m, cz = pf.reduce((t, p) => t + p[1], 0) / m, full = w.deg >= 359.9, ec = M.mixColor(w.c, '#031024', .6);
      const ns = pf.map((p, i) => { const q = pf[(i + 1) % m]; let n = [q[1] - p[1], p[0] - q[0]]; const l = Math.hypot(n[0], n[1]) || 1; n = [n[0] / l, n[1] / l]; if (n[0] * ((p[0] + q[0]) / 2 - cr) + n[1] * ((p[1] + q[1]) / 2 - cz) < 0) n = [-n[0], -n[1]]; return n; });
      const hard = pf.map((p, i) => { const a = ns[(i + m - 1) % m], b = ns[i]; return p[0] > .01 && a[0] * b[0] + a[1] * b[1] < .9; });
      const at = (p, t) => [p[0] * Math.cos(t), p[0] * Math.sin(t), p[1]], L = [];
      for (let i = 0; i < N; i++) { const t0 = (w.a0 + i * da) * D2R, t1 = (w.a0 + (i + 1) * da) * D2R, tm = (t0 + t1) / 2; L.push({ i, t0, t1, tm, key: cam([Math.cos(tm), Math.sin(tm), 0])[2] }); }
      L.sort((a, b) => a.key - b.key).forEach(({ i, t0, t1, tm }) => {
        const vis = pf.map((p, k) => { const q = pf[(k + 1) % m]; if (p[0] < .01 && q[0] < .01) return false; const n = cam([ns[k][0] * Math.cos(tm), ns[k][0] * Math.sin(tm), ns[k][1]]); if (n[2] <= 1e-4) return false; const col = shadeC(w.c, v3.dot(n, LT), 60); put(pth([at(p, t0), at(q, t0), at(q, t1), at(p, t1)].map(pr)), col, { st: col, sw: 1 }); return true; });
        pf.forEach((p, k) => { if (hard[k] && (vis[k] || vis[(k + m - 1) % m])) put(pth([at(p, t0), at(p, t1)].map(pr), false), 'none', { st: ec, sw: 2.4 }); });
        if (!full) [[0, t0, -1], [N - 1, t1, 1]].forEach(([k, t, sg]) => { if (i !== k) return; const n = cam([-Math.sin(t) * sg, Math.cos(t) * sg, 0]); if (n[2] <= 1e-4) return; put(pth(pf.map((p) => pr(at(p, t)))), softGrad(shadeC(w.fc || ORG, v3.dot(n, LT))), { st: M.mixColor(w.fc || ORG, '#031024', .55), sw: 3 }); });
      });
    };
    /* 3D를 못 쓸 때 캐러멜 쌓기를 선으로 */
    const cubeSvg = (x) => { const [a, b, t] = x.cubes, A = a / 2, B2 = b / 2; body(boxB(a, b, t, '#e0983f'), { hid: false, ec: '#a8651f', ew: 2 }); const L = (p, q) => put(pth([pr(p), pr(q)], false), 'none', { st: '#ffe3b4', sw: 1.8, op: .8 }), sy1 = cam([0, 1, 0])[2] > 0 ? B2 : -B2, sx1 = cam([1, 0, 0])[2] > 0 ? A : -A; for (let i = 1; i < a; i++) { L([i - A, -B2, t], [i - A, B2, t]); L([i - A, sy1, 0], [i - A, sy1, t]); } for (let j = 1; j < b; j++) { L([-A, j - B2, t], [A, j - B2, t]); L([sx1, j - B2, 0], [sx1, j - B2, t]); } for (let k = 1; k < t; k++) { L([-A, sy1, k], [A, sy1, k]); L([sx1, -B2, k], [sx1, B2, k]); } };
    const V = {
      svg, st, pr, cam, H, W, is3d: () => !!(gl && gl.on),
      set(fn) { scene = fn; V.draw(); return V; },
      draw() {
        trig(); iS = iP = iT = 0; const list = scene(V), three = gl && gl.on; if (three) gl.draw(list);
        list.forEach((x) => { if (!x || (three && !x.raw && x.t == null)) return;
          if (x.cubes) return cubeSvg(x);
          if (x.sh) { let e = pS[iS]; if (!e) { e = s('ellipse', { fill: '#0d1e35', filter: 'url(#jm-blur)', 'pointer-events': 'none' }); pS.push(e); gS.append(e); } iS++; const p = pr(x.sh); e.setAttribute('cx', p[0] + 5); e.setAttribute('cy', p[1] + 5); e.setAttribute('rx', x.r * st.sc * 1.06); e.setAttribute('ry', Math.max(5, x.r * st.sc * 1.06 * sp)); e.setAttribute('opacity', x.op == null ? .26 : x.op); }
          else if (x.b) body(x.b, x);
          else if (x.open) open(x.open, x);
          else if (x.wed) wedge(x.wed);
          else if (x.ball) { const p = pr(x.ball), r = x.r * st.sc; put('M' + (p[0] - r) + ',' + p[1] + 'a' + r + ',' + r + ' 0 1 0 ' + 2 * r + ',0a' + r + ',' + r + ' 0 1 0 ' + (-2 * r) + ',0Z', M.d3.ball(x.c), { op: x.op, st: M.mixColor(x.c, '#031024', .5), sw: 1.6 }); }
          else if (x.ln) put(pth(x.ln.map(pr), !!x.close), x.f || 'none', { st: x.c || INK, sw: x.w || 3, da: x.da, op: x.op });
          else if (x.raw) put(x.raw, x.f || 'none', { st: x.c, sw: x.w, op: x.op, da: x.da });
          else if (x.t != null) { const p = x.at || pr(x.p); text(p[0] + (x.dx || 0), p[1] + (x.dy || 0) + 7, x.t, x); }
        });
        for (let i = iS; i < pS.length; i++) pS[i].setAttribute('opacity', 0);
        for (let i = iP; i < pP.length; i++) pP[i].setAttribute('d', '');
        for (let i = iT; i < pT.length; i++) if (pT[i].textContent) pT[i].textContent = '';
        return V;
      },
    };
    const run = Run(), lo = o.lo == null ? 0 : o.lo;
    const turn = M.slider({ label: '돌리기', min: -180, max: 180, value: Math.round(st.yaw), fmt: (v) => M.minus(v) + '°', onInput: (v) => { run.stop(); st.yaw = v; V.draw(); } });
    const sync = () => { let y = ((st.yaw + 180) % 360 + 360) % 360 - 180; turn.set(Math.round(y)); };
    const home = { yaw: st.yaw, pitch: st.pitch }, near = (a) => ((a + 180) % 360 + 360) % 360 - 180;
    const goHome = () => { const a = near(st.yaw - home.yaw) + home.yaw, b = st.pitch; run.go(500, (t) => { st.yaw = lp(a, home.yaw, t); st.pitch = lp(b, home.pitch, t); sync(); V.draw(); }); };
    const go = (p) => { const a = st.pitch; run.go(500, (t) => { st.pitch = lp(a, p, t); V.draw(); }); };
    V.bar = h('div', { class: 'm7-bar' }, turn.el, M.btn('위에서', () => go(88)), M.btn('앞에서', () => go(Math.max(lo, 2))), M.btn('비스듬히', () => go(o.pitch == null ? 22 : o.pitch)), M.btn('처음 방향', goHome));
    if (!o.plain) { svg.setAttribute('tabindex', 0); svg.setAttribute('aria-label', (o.label || '손으로 끌어서 돌려 볼 수 있는 입체도형') + '. 화살표 키로도 돌릴 수 있어요'); svg.addEventListener('keydown', (e) => { const k = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (!k || e.ctrlKey || e.altKey || e.metaKey) return; e.preventDefault(); e.stopPropagation(); run.stop(); st.yaw += k[0]; if (!o.lockPitch) st.pitch = clamp(st.pitch + k[1], lo, 90); sync(); V.draw(); }); }
    /* 옆에서 지켜보는 사람 */
    let man = null; V.who = (nm, x, y, hh, look = .7) => { M.clear(gW); man = M.art.PEOPLE[nm]({ h: hh || 108, pose: 'stand', face: 'smile', look }); gW.append(s('g', { transform: 'translate(' + x + ',' + y + ')' }, man)); return V; };
    V.mood = (k) => { if (!man) return; const [p, f] = { ok: ['cheer', 'happy'], no: ['think', 'think'], hm: ['point', 'smile'] }[k] || ['stand', 'smile']; man.pose(p); man.face(f); };
    /* 성공 장면: 빛 고리와 함께 한 바퀴 천천히 돈다 */
    V.win = (p, spin = true) => { V.mood('ok'); const q = Array.isArray(p) && p.length === 2 ? p : pr(p || [0, 0, 1.6]); M.art.win(svg, q[0], q[1]); if (!spin || M.art.quiet() || !svg.isConnected) return; const a = st.yaw; run.go(1300, (t) => { st.yaw = a + 360 * t; sync(); V.draw(); }); };
    let last = null;
    const dn = (e) => { if (e.button) return; run.stop(); last = [e.clientX, e.clientY]; try { svg.setPointerCapture(e.pointerId); } catch (x) {} };
    const mv = (e) => { if (!last) return; const k = 380 / (svg.getBoundingClientRect().width || 600); st.yaw += (e.clientX - last[0]) * k * .8; if (!o.lockPitch) st.pitch = clamp(st.pitch + (e.clientY - last[1]) * k * .6, lo, 90); last = [e.clientX, e.clientY]; sync(); V.draw(); };
    const up = () => { last = null; };
    svg.addEventListener('pointerdown', dn); svg.addEventListener('pointermove', mv); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    V.stop = () => run.stop(); V.sync = sync;
    V.box = h('div', { class: 'svgbox jm3-box' }, svg);
    if (!o.plain && !o.flat && M.solid) gl = M.solid.layer({ svg, box: V.box, st, W, H, list: () => scene(V), ready() { if (back0) back0.style.display = 'none'; V.draw(); }, lost() { if (back0) back0.style.display = ''; V.draw(); } });
    return V;
  };
  /* 부드럽게 움직이기: 화면을 떠나면 stop */
  function Run() { let id = 0, dead = true; const R = { stop() { dead = true; cancelAnimationFrame(id); }, busy: () => !dead, go(ms, fn, done) { R.stop(); dead = false; if (document.hidden) { fn(1); dead = true; done && done(); return; } let t0 = 0; const f = (t) => { if (dead) return; if (!t0) t0 = t; const k = Math.min(1, (t - t0) / ms); fn(k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); if (dead) return; if (k < 1) id = requestAnimationFrame(f); else { dead = true; done && done(); } }; id = requestAnimationFrame(f); } }; return R; }
  const pic = (W, H, o, items) => { const V = View(W, H, Object.assign({ plain: true }, o)); V.set(() => items); return V.svg.outerHTML.replace(/class="[^"]*"/, 'class="stage-svg"'); };
  const rr = (l, v, cls = '') => h('div', { class: 'm7-rr ' + cls }, h('span', { html: l }), h('b', { html: v }));
  const lay = (el, left, side) => el.append(M.row(h('div', { class: 'col m7-wide' }, left), h('div', { class: 'col m7-side' }, side)));
  const say = (html, cls = '') => h('div', { class: 'm7-say ' + cls, html });
  const card = (label, f) => h('button', { class: 'm7-card', html: label, onclick: f });
  /* 한 문제씩 이어 푸는 작은 질문 */
  const ask = (qs, done) => { const box = h('div', { class: 'panel' }); let i = 0; const draw = () => { M.clear(box); const q = qs[i], fb = h('div'), cs = h('div', { class: 'm7-cards' }); box.append(h('div', { class: 'm7-q', html: (qs.length > 1 ? (i + 1) + '. ' : '') + q.q }), cs, fb); q.ch.forEach((t, k) => { const b = card(t, () => { M.clear(fb); if (k !== q.a) { b.disabled = true; M.shake(b); fb.append(h('div', { class: 'm7-say bad', style: { marginTop: '9px' }, html: q.hint || '그림을 돌려 보며 다시 세어 봐요.' })); return; } [...cs.children].forEach((x) => (x.disabled = true)); b.classList.add('right'); fb.append(h('div', { class: 'm7-say good', style: { marginTop: '9px' }, html: q.ex })); if (i < qs.length - 1) fb.append(h('div', { class: 'ctrls' }, M.btn('다음 질문 ▶', () => { i++; draw(); }, 'primary'))); else done && done(fb); }); cs.append(b); }); }; draw(); return box; };

  /* ========== 1. 모형 재료 주문 : 다면체의 면, 모서리, 꼭짓점 ========== */
  M.reg('g1u7a1', {
    unit: U, sec: 0, order: 1, page: 212, kind: 'op', title: '모형 공방의 재료 주문서',
    scene: { icon: '⬡', tag: '막대와 구슬로 만드는 뼈대', html: '막대로 <b>모서리</b>를, 구슬로 <b>꼭짓점</b>을, 색종이로 <b>면</b>을 만들어요. 재료가 하나라도 모자라거나 남으면 주문을 다시 해야 해요. 모형을 돌려 뒤쪽까지 살펴보고 꼭 맞게 주문해요.', q: '하나하나 세지 않고도 재료의 개수를 알 수 있을까?' },
    concept: '<ul><li><b>다면체</b>: 다각형인 면으로만 둘러싸인 입체도형. 면의 개수에 따라 사면체, 오면체, 육면체, …라고 해요.</li><li><b>각뿔대</b>: 각뿔을 밑면에 평행한 평면으로 자를 때 생기는 두 입체도형 중 각뿔이 아닌 쪽이에요. 옆면은 모두 사다리꼴이에요.</li></ul><table class="tbl"><tr><th></th><th>n각기둥</th><th>n각뿔</th><th>n각뿔대</th></tr><tr><th>면</th><td>n + 2</td><td>n + 1</td><td>n + 2</td></tr><tr><th>모서리</th><td>3n</td><td>2n</td><td>3n</td></tr><tr><th>꼭짓점</th><td>2n</td><td>n + 1</td><td>2n</td></tr><tr><th>옆면의 모양</th><td>직사각형</td><td>삼각형</td><td>사다리꼴</td></tr></table>',
    notes: { ask: ['뒤에 숨은 모서리는 어떻게 셌나요?', '각기둥과 각뿔대는 재료의 개수가 왜 똑같을까요?', '각뿔은 왜 면의 개수와 꼭짓점의 개수가 같을까요?'], err: ['점선으로 나타낸 뒤쪽 모서리와 바닥의 밑면을 빼고 셈', '각뿔대의 윗면을 빼고 면을 셈'], min: 12 },
    mount(el) {
      let kd = '기둥', n = 5, mode = '', lift = 0, good = false, asm = 1; const run = Run(); const log = new Map(), keyOf = () => n + kd;
      const cnt = () => kd === '뿔' ? [n + 1, 2 * n, n + 1] : [n + 2, 3 * n, 2 * n];
      const V = View(640, 440, { sc: 56, cy: 330, yaw: 18, pitch: 24 }).who('doyun', 58, 414, 116);
      const scene = () => {
        const R = 2.1, a = rot0(n), bot = ngon(n, R, a), col = good ? GREEN : BLUE, out = [{ sh: [0, 0, 0], r: R }]; let b;
        if (kd === '기둥') b = loft(bot, 0, bot, 3.7, col, { cb: ORG });
        else if (kd === '뿔') b = loft(bot, 0, [[0, 0]], 4.2, col, { cb: ORG });
        else b = loft(bot, 0, ngon(n, R * .5, a), 2.2, col, { cb: ORG });
        if (asm < 1) { /* 주문이 맞으면: 구슬 → 막대 → 색종이 순서로 조립 */ const k1 = clamp(asm / .3, 0, 1), k2 = clamp((asm - .2) / .45, 0, 1), k3 = clamp((asm - .55) / .45, 0, 1); b.v.forEach((p) => out.push({ ball: [p[0], p[1], p[2] + (1 - k1) * 1.4], r: .17 * k1 + .01, c: RED })); if (k2 > 0) b.E.forEach((e) => out.push({ ln: [b.v[e.a], v3.add(b.v[e.a], v3.mul(v3.sub(b.v[e.b], b.v[e.a]), k2))], c: '#c98f4e', w: 6 })); if (k3 > 0) out.push({ open: b.F.map((f) => { const p = f.v.map((i) => b.v[i]), q = vavg(p); return { v: p.map((z) => v3.add(q, v3.mul(v3.sub(z, q), k3 * .97))), c: f.c }; }), ew: 1 }); return out; }
        if (mode === 'f') b.F.forEach((f, i) => (f.c = [RED, ORG, GREEN, BLUE, VIO, TEAL, '#c25aa5', '#8a9a2c', '#b5703c', '#5a7a9a'][i % 10]));
        out.push({ b, ew: mode === 'e' ? 7 : 3, ec: mode === 'e' ? RED : null });
        if (mode === 'v') { const cn = b.v.map((_, i) => b.F.some((f) => f.v.includes(i) && V.cam(f.n)[2] > 0)); b.v.forEach((p, i) => { if (!cn[i]) out.push({ ball: p, r: .13, c: '#e8a59f', op: .75 }); }); b.v.forEach((p, i) => { if (cn[i]) out.push({ ball: p, r: .17, c: RED }); }); }
        if (kd === '뿔대') { const dz = lift * 1.05; out.push({ b: loft(ngon(n, R * .5, a), 2.2 + dz, [[0, 0]], 4.4 + dz, '#94bdd8', { cb: '#efc98a' }), op: .5, ew: 1.6 }); }
        return out;
      };
      const names = ['면 (색종이)', '모서리 (막대)', '꼭짓점 (구슬)'], units = ['장', '개', '개'];
      const nums = names.map((t) => M.stepperNum({ label: t, min: 0, max: 30, value: 6, onChange: () => reset() }));
      const fb = h('div'), tb = h('div', { class: 'm7-tw' }), qz = h('div');
      const reset = () => { M.clear(fb); run.stop(); asm = 1; V.mood(); if (good) { good = false; V.draw(); } };
      const sN = M.slider({ label: '밑면의 변의 개수', min: 3, max: 8, value: n, fmt: (v) => v + '개', onInput: (v) => { n = v; reset(); V.draw(); title(); } });
      const nameB = h('div', { class: 'big', style: { textAlign: 'center' } }), title = () => { nameB.textContent = NM[n] + '각' + kd; };
      const sL = M.slider({ label: '윗부분 들어 올리기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { lift = v / 100; V.draw(); } }); sL.el.classList.add('m7-hide');
      const table = () => { M.clear(tb); if (!log.size) { tb.append(M.info('꼭 맞게 주문한 모형이 여기에 표로 쌓여요. 밑면의 변의 개수를 바꾸어 세 가지 이상 만들고 규칙을 찾아봐요.')); return; } const L = [...log.values()].sort((a, b) => a.k.localeCompare(b.k) || a.n - b.n); tb.append(h('table', { class: 'tbl', html: '<tr><th>모형</th><th>밑면의 변</th><th>면</th><th>모서리</th><th>꼭짓점</th></tr>' + L.map((r) => '<tr><td><b>' + NM[r.n] + '각' + r.k + '</b></td><td>' + r.n + '</td>' + r.c.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('') })); };
      const chal = () => { const t = M.pick(['기둥', '뿔', '뿔대']), k = M.rand(6, 10), e = t === '뿔' ? 2 * k : 3 * k, f = t === '뿔' ? k + 1 : k + 2, ch = M.shuffle([f, f - 1, f + 1, f + 2]); M.clear(qz).append(ask([{ q: '모서리가 ' + e + '개인 각' + t + '의 면은 모두 몇 개일까요?', ch: ch.map((x) => x + '개'), a: ch.indexOf(f), hint: '모서리의 개수로 밑면의 변의 개수부터 찾아봐요. 각기둥과 각뿔대는 3배, 각뿔은 2배예요.', ex: e + ' ÷ ' + (t === '뿔' ? 2 : 3) + ' = ' + k + '이므로 ' + NM[k] + '각' + t + '예요. 면은 ' + k + ' + ' + (t === '뿔' ? 1 : 2) + ' = <b>' + f + '(개)</b>예요.' }], (b) => { M.cheer('규칙을 찾았어요!'); b.append(h('div', { class: 'ctrls' }, M.btn('다른 문제', chal))); })); };
      const check = () => {
        const c = cnt(), d = nums.map((x, i) => x.get() - c[i]); M.clear(fb);
        if (d.every((x) => x === 0)) { good = true; log.set(keyOf(), { n, k: kd, c }); table(); V.draw(); fb.append(say('재료가 꼭 맞아요! 면이 ' + c[0] + '개이므로 이 모형은 <b>' + (NM[c[0]] || c[0]) + '면체</b>예요.', 'good')); M.cheer('딱 맞게 주문했어요!'); if (!M.art.quiet()) { asm = 0; run.go(1500, (t) => { asm = t; V.draw(); }, () => { asm = 1; V.draw(); V.win([0, 0, 1.8]); }); } else V.mood('ok'); if (log.size === 3 && !qz.firstChild) chal(); }
        else fb.append(say(d.map((x, i) => x === 0 ? null : names[i].replace(/ .*/, '') + ' 재료: <b>' + Math.abs(x) + units[i] + (x > 0 ? '</b> 남아요' : '</b> 모자라요')).filter(Boolean).join('<br>') + '<br>뒤쪽과 바닥도 돌려서 확인해 봐요.', 'bad')), V.mood('no');
      };
      const kseg = M.seg(['기둥', '뿔', '뿔대'].map((k) => ({ label: '각' + k, value: k })), kd, (v) => { kd = v; reset(); sL.el.classList.toggle('m7-hide', v !== '뿔대'); title(); V.draw(); });
      const mseg = M.seg([{ label: '그대로', value: '' }, { label: '면', value: 'f' }, { label: '모서리', value: 'e' }, { label: '꼭짓점', value: 'v' }], '', (v) => { mode = v; V.draw(); });
      lay(el, [h('div', { class: 'm7-bar' }, h('b', null, '도드라지게'), mseg), V.box, V.bar, sL.el], [kseg, sN.el, nameB, h('div', { class: 'm7-ord' }, nums.map((x) => x.el)), M.btn('이대로 주문하기', check, 'primary lg'), fb, qz]);
      el.append(tb); title(); table(); V.set(scene);
      return () => { run.stop(); V.stop(); };
    },
  });

  /* ========== 2. 정다면체가 다섯 가지뿐인 까닭 ========== */
  const G = (1 + Math.sqrt(5)) / 2, sg = [1, -1];
  const RAW = { '3,3': [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], '4,3': sg.flatMap((a) => sg.flatMap((b) => sg.map((c) => [a, b, c]))), '3,4': sg.flatMap((a) => [[a, 0, 0], [0, a, 0], [0, 0, a]]), '3,5': sg.flatMap((a) => sg.flatMap((b) => [[0, a, b * G], [a, b * G, 0], [b * G, 0, a]])) };
  RAW['5,3'] = RAW['4,3'].concat(sg.flatMap((a) => sg.flatMap((b) => [[0, a / G, b * G], [a / G, b * G, 0], [b * G, 0, a / G]])));
  const SNAME = { '3,3': '정사면체', '4,3': '정육면체', '3,4': '정팔면체', '5,3': '정십이면체', '3,5': '정이십면체' };
  const solids = {};
  /* 한 꼭짓점이 맨 위에 오고, 한 모서리의 길이가 2인 정다면체 */
  const solid = (key) => { if (solids[key]) return solids[key]; let v = RAW[key]; const F = hull(v), f0 = F.find((f) => f.includes(0)), i0 = f0.indexOf(0), e = vlen(v3.sub(v[f0[i0]], v[f0[(i0 + 1) % f0.length]])); v = v.map((p) => v3.mul(p, 2 / e)); const z = vu(v[0]), d = v3.sub(vavg(f0.map((i) => v[i])), v[0]), x = vu(v3.sub(d, v3.mul(z, v3.dot(d, z)))), y = v3.cross(z, x); return (solids[key] = { R: vlen(v[0]), v: v.map((p) => [v3.dot(p, x), v3.dot(p, y), v3.dot(p, z)]), F }); };
  const PN = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형' }, PA = { 3: 60, 4: 90, 5: 108, 6: 120 }, PC = { 3: ORG, 4: BLUE, 5: VIO, 6: GREEN };
  M.reg('g1u7a2', {
    unit: U, sec: 0, order: 2, page: 214, kind: 'op', title: '타일을 모아 뾰족한 꼭짓점 만들기',
    scene: { icon: '△', tag: '정다면체 조립 대회', html: '똑같은 정다각형 타일을 한 점에 모아 붙인 다음 가운데를 들어 올려요. 뾰족하게 솟으면 <b>정다면체의 꼭짓점</b>이 될 수 있어요. 타일의 모양과 개수를 바꾸며 만들 수 있는 정다면체를 모두 찾아요.', q: '타일의 모양은 끝없이 많은데, 정다면체도 끝없이 많을까?' },
    concept: '<ul><li><b>정다면체</b>: ① 모든 면이 합동인 정다각형이고 ② 각 꼭짓점에 모인 면의 개수가 모두 같은 다면체</li><li>한 꼭짓점에 모인 면은 3개 이상이고, 모인 각의 크기의 합은 <b>360°보다 작아야</b> 해요. 360°이면 평평해지고, 360°보다 크면 겹쳐요.</li><li>정다면체는 <b>정사면체, 정육면체, 정팔면체, 정십이면체, 정이십면체</b>의 다섯 가지뿐이에요.</li></ul>',
    notes: { ask: ['정삼각형 타일은 6개를 모으면 왜 솟지 않을까요?', '정육각형 타일로는 왜 정다면체를 만들 수 없나요?', '정칠각형, 정팔각형은 직접 해 보지 않아도 알 수 있나요?'], err: ['모든 면이 합동인 정다각형이기만 하면 정다면체라고 생각함 (한 꼭짓점에 모인 면의 개수도 모두 같아야 함)', '정이십면체의 면을 정오각형으로 착각함'], min: 12 },
    mount(el) {
      let p = 3, k = 3, f = 0, g = 0; const run = Run(), got = new Set(), fail = new Set();
      const V = View(640, 440, { sc: 62, cy: 235, yaw: 12, pitch: 38 }).who('haneul', 54, 418, 112);
      const key = () => p + ',' + k, S = () => PA[p] * k;
      const scene = () => {
        const al = PA[p] * D2R, ok = S() < 360, c = PC[p], R = ok ? solid(key()).R : 1; 
        const d1 = ok ? Math.acos(clamp(Math.tan(al / 2) / Math.tan(PI / k), -1, 1)) : 0, de = d1 * (ok ? f : 0), ph = Math.atan2(Math.sin(al / 2), Math.cos(al / 2) * Math.cos(de)), top = ok ? f * R : 0, floor = lp(-.15, -R, ok ? f : 0);
        const out = [{ sh: [0, 0, floor], r: lp(p === 3 ? 1.9 : p === 4 ? 2.4 : 2.9, R * .85, ok ? f : 0) }];
        if (g >= 1) { const q = solid(key()); out.push({ b: mk(q.v, q.F, c), ew: 3.4 }); return out; }
        const Rc = 1 / Math.sin(PI / p), fs = [];
        for (let i = 0; i < k; i++) { const ps = 2 * ph * i, ax = [Math.cos(de) * Math.cos(ps), Math.cos(de) * Math.sin(ps), -Math.sin(de)], si = [-Math.sin(ps), Math.cos(ps), 0]; const over = S() > 360 && i === k - 1; fs.push({ v: Array.from({ length: p }, (_, j) => { const t = PI + j * 2 * PI / p; return v3.add(v3.add(v3.mul(ax, Rc + Rc * Math.cos(t)), v3.mul(si, Rc * Math.sin(t))), [0, 0, top + (S() > 360 ? i * .05 : 0)]); }), c: over ? RED : c, op: over ? .72 : 1, k: S() > 360 ? i * 9 : 0 }); }
        if (g > 0) { const q = solid(key()); q.F.forEach((id) => { if (id.includes(0)) return; const v = id.map((i) => q.v[i]), n = vu(vavg(v)); fs.push({ v: v.map((x) => v3.add(x, v3.mul(n, (1 - g) * 2.2))), c, op: Math.min(1, g * 1.3) }); }); }
        out.push({ open: fs, ew: 3 });
        if (f < .02) out.push({ ball: [0, 0, top], r: .1, c: RED });
        return out;
      };
      const read = h('div', { class: 'm7-read' }), fb = h('div'), bd = h('div', { class: 'm7-board' }), pb = h('div', { class: 'm7-cards' });
      const sF = M.slider({ label: '들어 올리기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { run.stop(); if (S() >= 360) { sF.set(0); M.clear(fb).append(say(S() === 360 ? '모인 각의 합이 360°라 빈틈이 없어요. 들어 올릴 수 없어요.' : '타일이 이미 겹쳤어요. 들어 올릴 수 없어요.', 'bad')); return; } f = v / 100; g = 0; V.draw(); } });
      const board = () => { M.clear(bd); Object.keys(SNAME).forEach((q) => bd.append(h('span', { class: 'm7-b' + (got.has(q) ? ' got' : '') }, got.has(q) ? SNAME[q] : '?'))); };
      const info = () => M.clear(read).append(rr('한 점에 모인 타일', PN[p] + ' ' + k + '개'), rr('모인 각의 크기의 합', PA[p] + '° × ' + k + ' = ' + S() + '°'));
      const change = () => { run.stop(); V.mood(); f = g = 0; sF.set(0); M.clear(fb); [...pb.children].forEach((b) => (b.disabled = false)); info(); V.draw(); };
      const guess = (a) => {
        const r = S() < 360 ? 0 : S() === 360 ? 1 : 2; M.clear(fb);
        if (a !== r) { fb.append(say('모인 각의 크기의 합 <b>' + S() + '°</b>를 360°와 비교해 봐요.', 'bad')); return; }
        [...pb.children].forEach((b) => (b.disabled = true));
        if (r) { fail.add(key()); fb.append(say(r === 1 ? '합이 꼭 <b>360°</b>라서 바닥처럼 평평해져요. 꼭짓점이 될 수 없어요.' : '합이 <b>360°보다 커서</b> 타일이 겹쳐요. 한 점에 모을 수도 없어요.', 'good')); V.mood('ok'); M.cheer('예상이 맞았어요!'); return; }
        run.go(1300, (t) => { f = t; sF.set(Math.round(t * 100)); V.draw(); }, () => run.go(1300, (t) => { g = t; V.draw(); }, () => { const nw = !got.has(key()); got.add(key()); board(); const q = solid(key()); M.clear(fb).append(say('빈틈 ' + (360 - S()) + '°가 닫히며 솟았어요. 모든 꼭짓점을 이렇게 만들면 면이 ' + q.F.length + '개인 <b>' + SNAME[key()] + '</b>가 돼요.' + (got.size === 5 ? '<br><b>다섯 가지를 모두 찾았어요!</b> 정육각형부터는 3개만 모아도 360° 이상이라 더는 없어요.' : ''), 'good')); M.cheer(got.size === 5 && nw ? '정다면체 다섯 가지 완성!' : SNAME[key()] + ' 완성!'); V.win([0, 0, 0]); }));
      };
      ['뾰족하게 솟아요', '평평해져요', '서로 겹쳐요'].forEach((t, i) => pb.append(card(t, () => guess(i))));
      const sp = M.seg([3, 4, 5, 6].map((x) => ({ label: PN[x], value: x })), 3, (v) => { p = v; change(); }), sk = M.seg([3, 4, 5, 6].map((x) => ({ label: x + '개', value: x })), 3, (v) => { k = v; change(); });
      lay(el, [V.box, V.bar, sF.el], [h('div', { class: 'ptitle' }, '타일의 모양'), sp, h('div', { class: 'ptitle' }, '한 점에 모을 개수'), sk, read, h('div', { class: 'm7-q', style: { margin: '4px 0 0' } }, '가운데를 들어 올리면 어떻게 될까요?'), pb, fb, h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '찾은 정다면체'), bd)]);
      board(); info(); V.set(scene);
      return () => { run.stop(); V.stop(); };
    },
  });

  /* ========== 3. 깃발을 돌려 만드는 회전체 ========== */
  const arc = (r, z0, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * D2R; return [Math.max(0, r * Math.cos(t)), z0 + r * Math.sin(t)]; });
  const FIG = [
    { f: '직사각형', nm: '원기둥', p: [[0, 0], [1.9, 0], [1.9, 3.8], [0, 3.8]], why: '축과 평행한 변이 옆면을, 축과 수직인 두 변이 두 밑면을 만들어요.' },
    { f: '직각삼각형', nm: '원뿔', p: [[0, 0], [2.2, 0], [0, 4]], why: '비스듬한 변이 지나간 자리가 옆면이 돼요. 이 변이 모선이에요.' },
    { f: '사다리꼴', nm: '원뿔대', p: [[0, 0], [2.4, 0], [1.3, 3.2], [0, 3.2]], why: '길이가 다른 두 변이 크기가 다른 두 밑면을 만들어요.' },
    { f: '반원', nm: '구', p: arc(2, 2, -90, 90, 36), why: '반원의 호가 지나간 자리가 구의 겉면이 돼요.' },
    { f: '축에서 떨어진 직사각형', nm: '가운데가 뚫린 원기둥', p: [[1, 0], [2.3, 0], [2.3, 3.2], [1, 3.2]], why: '축과 도형 사이의 빈 곳도 함께 돌아서 구멍이 생겨요.' },
    { f: '한쪽이 뾰족한 사각형', nm: '원기둥 위에 원뿔', p: [[0, 0], [1.7, 0], [1.7, 2.3], [0, 4.1]], why: '세로 변은 원기둥의 옆면을, 비스듬한 변은 원뿔의 옆면을 만들어요.' },
  ];
  M.reg('g1u7a3', {
    unit: U, sec: 1, order: 1, page: 218, kind: 'op', title: '회전 깃발 공연',
    scene: { icon: '◗', tag: '막대에 종이를 붙이고 빙글', html: '막대에 종이 한 장을 붙이고 빠르게 돌리면, 종이가 지나간 자리가 입체도형처럼 보여요. 돌리기 전에 <b>어떤 모양이 될지 먼저 예상</b>하고, 천천히 돌려서 확인해요.', q: '납작한 종이의 어느 변이 입체도형의 어느 면을 만들까?' },
    concept: '<ul><li><b>회전체</b>: 평면도형을 한 직선을 축으로 하여 1회전 시킬 때 생기는 입체도형. 이때 축으로 사용한 직선이 <b>회전축</b>이에요.</li><li>직사각형 → 원기둥, 직각삼각형 → 원뿔, 반원 → 구</li><li><b>원뿔대</b>: 원뿔을 밑면에 평행한 평면으로 자를 때 생기는 두 입체도형 중 원뿔이 아닌 쪽</li><li>원뿔과 원뿔대에서 옆면을 만드는 선분을 <b>모선</b>이라고 해요.</li></ul>',
    notes: { ask: ['종이의 어느 변이 옆면을 만들었나요?', '종이를 축에서 조금 떼어 붙이면 무엇이 달라지나요?', '직각삼각형의 다른 변을 막대에 붙이면 어떤 모양이 될까요?'], err: ['평면도형이 축에서 떨어져 있어도 속이 꽉 찬 입체가 된다고 생각함', '원뿔의 높이와 모선의 길이를 같다고 봄'], min: 10 },
    mount(el) {
      let i = 0, deg = 0; const run = Run(), done = new Set();
      const V = View(640, 440, { sc: 68, cy: 365, yaw: 0, pitch: 20 }).who('seoa', 62, 412, 124);
      const scene = () => { const F = FIG[i], rm = Math.max(...F.p.map((q) => q[0])), zm = Math.max(...F.p.map((q) => q[1])), out = [{ sh: [0, 0, 0], r: rm * lp(.45, 1, deg / 360), op: .22 }, { ln: [[0, 0, -.45], [0, 0, i === 4 ? zm : .4]], c: RED, w: 4 }]; if (deg < 4) out.push({ open: [{ v: F.p.map((q) => [q[0], 0, q[1]]), c: ORG }], ew: 3.4 }, { ln: [[0, 0, 0], [0, 0, zm]], c: RED, w: 5 }); else out.push({ wed: { prof: F.p, a0: 0, deg, c: BLUE, fc: ORG } }); out.push({ ln: [[0, 0, zm], [0, 0, zm + .55]], c: RED, w: 5 }, { t: 'l', p: [0, 0, zm + .55], dx: 16, dy: 2, c: RED, sz: 24 }); return out; };
      const fb = h('div'), pb = h('div', { class: 'm7-cards' }), bd = h('div', { class: 'm7-board' }), fig = h('div', { class: 'm7-cards' });
      const sD = M.slider({ label: '회전한 각도', min: 0, max: 360, step: 4, value: 0, fmt: (v) => v + '°', onInput: (v) => { run.stop(); deg = v; V.draw(); } });
      const spin = (dn) => { const a = deg >= 360 ? 0 : deg; run.go(2200, (t) => { deg = lp(a, 360, t); sD.set(Math.round(deg / 4) * 4); V.draw(); }, dn); };
      const board = () => M.clear(bd).append(...FIG.map((F, k) => h('span', { class: 'm7-b' + (done.has(k) ? ' got' : '') }, done.has(k) ? F.nm : '?')));
      const pick = (k) => { run.stop(); V.mood(); i = k; deg = 0; sD.set(0); [...fig.children].forEach((b, j) => b.classList.toggle('on', j === k)); [...pb.children].forEach((b) => { b.disabled = false; b.classList.remove('right'); }); M.clear(fb); V.draw(); };
      FIG.forEach((F, k) => fig.append(card(F.f, () => pick(k))));
      [0, 4, 2, 5, 3, 1].forEach((k) => pb.append(card(FIG[k].nm, (e) => { const b = e.currentTarget, F = FIG[i]; M.clear(fb); if (k !== i) { b.disabled = true; fb.append(say('그 모양은 아니에요. 회전한 각도를 조금씩 늘리며 종이의 끝이 그리는 선을 따라가 봐요.', 'bad')); return; } [...pb.children].forEach((x) => (x.disabled = true)); b.classList.add('right'); if (deg >= 360) deg = 0; spin(() => { done.add(i); board(); M.clear(fb).append(say('<b>' + F.nm + '</b>! ' + F.why, 'good')); M.cheer(done.size === FIG.length ? '회전체 여섯 가지 완성!' : '예상 적중!'); V.win([0, 0, 2]); }); })));
      lay(el, [V.box, V.bar, h('div', { class: 'm7-bar' }, sD.el, M.btn('한 바퀴 돌리기', () => spin(), 'primary'))], [h('div', { class: 'ptitle' }, '막대에 붙일 종이'), fig, h('div', { class: 'm7-q', style: { margin: '6px 0 0' } }, '한 바퀴 돌리면 어떤 모양이 될까요?'), pb, fb, h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '예상에 성공한 회전체'), bd)]);
      board(); V.set(scene); pick(0);
      return () => { run.stop(); V.stop(); };
    },
  });

  /* ========== 4. 회전체 자르기 ========== */
  const SOL = {
    원기둥: [[1.9, 0], [1.9, 4]], 원뿔: [[2.3, 0], [0, 4]], 원뿔대: [[2.4, 0], [1.2, 4]], 구: arc(2, 2, -90, 90, 32),
  };
  const rAt = (pf, z) => { for (let i = 0; i + 1 < pf.length; i++) if (z >= pf[i][1] - 1e-9 && z <= pf[i + 1][1] + 1e-9) return lp(pf[i][0], pf[i + 1][0], (z - pf[i][1]) / (pf[i + 1][1] - pf[i][1] || 1)); return 0; };
  const MIS = [
    { q: '단면이 <b>직사각형</b>이 되게 잘라 주세요.', ok: (a, c) => a === '원기둥' && c === 'v', ex: '원기둥을 회전축을 포함하는 평면으로 자르면 직사각형이에요.' },
    { q: '단면이 <b>이등변삼각형</b>이 되게 잘라 주세요.', ok: (a, c) => a === '원뿔' && c === 'v', ex: '원뿔을 회전축을 포함하는 평면으로 자르면 이등변삼각형이에요.' },
    { q: '회전축에 수직으로 자를 때, 자르는 <b>높이를 바꾸어도 항상 합동인 원</b>이 나오는 것을 찾아 잘라 주세요.', ok: (a, c) => a === '원기둥' && c === 'h', ex: '원기둥은 어느 높이에서 수직으로 잘라도 밑면과 합동인 원이 나와요.' },
    { q: '단면이 <b>직사각형이 아닌 사다리꼴</b>이 되게 잘라 주세요.', ok: (a, c) => a === '원뿔대' && c === 'v', ex: '원뿔대를 회전축을 포함하는 평면으로 자르면 사다리꼴이에요. 두 옆변의 길이도 같아요.' },
    { q: '회전축을 <b>포함하는</b> 평면으로 잘랐는데 단면이 <b>원</b>이 되게 해 주세요.', ok: (a, c) => a === '구' && c === 'v', ex: '구는 회전축을 포함하는 평면으로 잘라도 단면이 원이에요.' },
  ];
  M.reg('g1u7a4', {
    unit: U, sec: 1, order: 2, page: 219, kind: 'op', title: '단면 주문을 받는 요리사',
    scene: { icon: '◎', tag: '두부와 당근, 어떻게 자를까', html: '손님은 재료 이름 대신 <b>자른 면의 모양</b>으로 주문해요. 재료를 고르고, 칼을 <b>회전축에 수직</b>으로 댈지 <b>회전축을 따라</b> 댈지 정한 다음 잘라요. 잘린 면은 오른쪽 도마에 그대로 보여요.', q: '자르는 위치와 방향을 바꾸면 단면은 어떻게 달라질까?' },
    concept: '<ul><li>회전체를 <b>회전축에 수직인 평면</b>으로 자를 때 생기는 단면의 경계는 항상 <b>원</b>이에요.</li><li>회전체를 <b>회전축을 포함하는 평면</b>으로 자를 때 생기는 단면은 회전축을 대칭축으로 하는 <b>선대칭도형</b>이고, 모두 <b>합동</b>이에요.</li><li>회전축을 포함하는 단면: 원기둥은 직사각형, 원뿔은 이등변삼각형, 원뿔대는 사다리꼴, 구는 원</li></ul>',
    notes: { ask: ['칼의 방향을 돌려도 단면의 모양이 그대로인 까닭은 무엇일까요?', '원뿔을 수직으로 자를 때 높이를 올리면 원은 어떻게 변하나요?', '단면에 그린 빨간 선은 단면을 어떻게 나누나요?'], err: ['회전축에 수직인 단면과 회전축을 포함하는 단면을 서로 바꾸어 말함', '회전축에 수직인 단면은 높이가 달라도 모두 합동이라고 생각함 (원기둥만 그러함)'], min: 12 },
    mount(el) {
      let a = '원기둥', c = 'h', z = 50, dir = 30, gap = 0, mi = 0; const run = Run();
      const V = View(640, 440, { sc: 56, cy: 362, yaw: 10, pitch: 22 }).who('jiu', 60, 414, 122);
      const COL = { 원기둥: '#e8d6a8', 원뿔: '#ee8a3a', 원뿔대: '#c98a4a', 구: '#d9574a' }, CUT = '#fff0c2', cache = new Map(), mem = (k, f) => { if (!cache.has(k)) { if (cache.size > 6) cache.clear(); cache.set(k, f()); } return cache.get(k); };
      const scene = () => {
        const pf = SOL[a], out = [], c0 = COL[a], rm = Math.max(...pf.map((p) => p[0]));
        if (c === 'h') {
          const zc = z / 100 * 4, r = rAt(pf, zc), lo = pf.filter((p) => p[1] < zc - .01).concat([[r, zc]]), hi = [[r, zc]].concat(pf.filter((p) => p[1] > zc + .01)), up = gap * 1.1;
          const lb = mem(a + z, () => rev(lo, c0, { cb: c0, ct: CUT })), hb = mem(a + z + '|' + up, () => rev(hi, c0, { off: [0, 0, up], cb: CUT, ct: c0 }));
          out.push({ sh: [0, 0, 0], r: rm }, { ln: [[0, 0, -.5], [0, 0, 0]], c: RED, w: 3.5 }, { b: lb }); const e = 2.75, pl = [[-e, -e, zc], [e, -e, zc], [e, e, zc], [-e, e, zc]];
          if (gap < .05) { const q = [[-e, -e], [e, -e], [e, e], [-e, e]].map((p) => [p[0], p[1], zc]); out.push({ ln: q, close: 1, f: '#8ec7ef', c: BLUE, w: 2, op: .55 }); }
          if (up) out.push({ ln: [[0, 0, zc], [0, 0, zc + up]], c: RED, w: 3, da: '5 6' });
          out.push({ b: hb }, { ln: [[0, 0, 4 + up], [0, 0, 4.6 + up]], c: RED, w: 4 }, { t: 'l', p: [0, 0, 4.6 + up], dx: 15, c: RED, sz: 24 });
        } else {
          const m = [Math.cos((dir + 90) * D2R), Math.sin((dir + 90) * D2R), 0], g = gap * .95, mkH = (a0, k) => ({ b: mem([a, a0, g].join(), () => rev(pf, c0, { a0, off: v3.mul(m, k * g), cb: c0, ct: c0, cs: CUT })), hid: gap < .05 ? false : undefined }), A = mkH(dir, 1), B = mkH(dir + 180, -1);
          out.push({ sh: v3.mul(m, g), r: rm }, { sh: v3.mul(m, -g), r: rm }); const near = V.cam(m)[2] > 0, u = [Math.cos(dir * D2R), Math.sin(dir * D2R)], e = rm + .55; out.push(near ? B : A);
          out.push({ ln: [[-u[0] * e, -u[1] * e, -.35], [u[0] * e, u[1] * e, -.35], [u[0] * e, u[1] * e, 4.4], [-u[0] * e, -u[1] * e, 4.4]], close: 1, f: '#8ec7ef', c: BLUE, w: 2, op: gap < .05 ? .55 : .14 });
          out.push({ ln: [[0, 0, -.35], [0, 0, 4.6]], c: RED, w: 3, da: '7 6' }, near ? A : B, { ln: [[0, 0, 4], [0, 0, 4.6]], c: RED, w: 4 }, { t: 'l', p: [0, 0, 4.6], dx: 15, c: RED, sz: 24 });
        }
        return out;
      };
      const sec = M.svg(320, 236), sg2 = s('g'), nm = h('div', { class: 'big', style: { textAlign: 'center' } });
      sec.append(s('rect', { x: 0, y: 0, width: 320, height: 236, fill: M.art.mat.wood('#d9b07a') }), s('rect', { x: 0, y: 0, width: 320, height: 236, fill: 'url(#ja-vig)' }), s('path', { d: 'M2,234 V2 H318', fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: .4 }), sg2);
      const drawSec = () => { M.clear(sg2); const pf = SOL[a], K = 45, cx = 160, y0 = 208; let shape; if (c === 'h') { const r = rAt(pf, z / 100 * 4); shape = s('circle', { cx, cy: 118, r: r * K, fill: CUT, stroke: COL[a], 'stroke-width': 6, filter: 'url(#jm-sh-lg)', 'data-d3': 1 }); sg2.append(shape, s('circle', { cx, cy: 118, r: 4, fill: RED, 'data-d3': 1 })); nm.textContent = '원'; } else { const R = pf.map((p) => [cx + p[0] * K, y0 - p[1] * K]), L = pf.map((p) => [cx - p[0] * K, y0 - p[1] * K]).reverse(); sg2.append(s('polygon', { points: R.concat(L).map((p) => p.map((x) => x.toFixed(1)).join()).join(' '), fill: CUT, stroke: COL[a], 'stroke-width': 6, 'stroke-linejoin': 'round', filter: 'url(#jm-sh-lg)' }), s('line', { x1: cx, x2: cx, y1: 14, y2: 226, stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '8 6' })); nm.textContent = { 원기둥: '직사각형', 원뿔: '이등변삼각형', 원뿔대: '사다리꼴', 구: '원' }[a]; } };
      const board = h('div', { class: 'svgbox' }, sec), hold = h('div', { class: 'panel', style: { textAlign: 'center', fontWeight: 700 } }, '자르면 여기에 단면이 보여요.');
      const showSec = (v) => { board.classList.toggle('m7-hide', !v); nm.classList.toggle('m7-hide', !v); hold.classList.toggle('m7-hide', v); if (v) drawSec(); };
      const close = () => { run.stop(); V.mood(); gap = 0; showSec(false); V.draw(); };
      const sZ = M.slider({ label: '칼의 높이', min: 10, max: 90, value: z, fmt: (v) => v + '%', onInput: (v) => { z = v; if (gap) drawSec(); V.draw(); } });
      const sA = M.slider({ label: '칼의 방향', min: 0, max: 175, step: 5, value: dir, fmt: (v) => v + '°', onInput: (v) => { dir = v; V.draw(); } }); sA.el.classList.add('m7-hide');
      const fb = h('div'), mq = h('div', { class: 'm7-q' }), nextB = h('div', { class: 'ctrls m7-hide' }); let solved = false;
      const mis = () => { solved = false; M.clear(fb); nextB.classList.add('m7-hide'); mq.innerHTML = '주문 ' + (mi + 1) + ' / ' + MIS.length + '. ' + MIS[mi].q; };
      nextB.append(M.btn('다음 주문 ▶', () => { mi = (mi + 1) % MIS.length; mis(); close(); }, 'primary'));
      const cut = () => { showSec(true); M.art.pop(sg2); const from = gap >= 1 ? 0 : gap; run.go(900, (t) => { gap = lp(from, 1, t); V.draw(); }, () => { if (solved) return; const m = MIS[mi]; M.clear(fb); if (m.ok(a, c)) { solved = true; fb.append(say(m.ex, 'good')); nextB.classList.remove('m7-hide'); M.cheer(mi === MIS.length - 1 ? '주문 다섯 가지 완성!' : '주문대로 잘랐어요!'); V.mood('ok'); M.art.win(sec, 160, 118); } else fb.append(say('나온 단면은 <b>' + nm.textContent + '</b>이에요. 주문과 견주어 보고 재료나 칼의 방향을 바꾸어 봐요.', 'bad')), V.mood('no'); }); };
      const sS = M.seg(Object.keys(SOL).map((k) => ({ label: k, value: k })), a, (v) => { a = v; close(); }), sC = M.seg([{ label: '회전축에 수직으로', value: 'h' }, { label: '회전축을 포함하게', value: 'v' }], c, (v) => { c = v; sZ.el.classList.toggle('m7-hide', v !== 'h'); sA.el.classList.toggle('m7-hide', v !== 'v'); close(); });
      lay(el, [V.box, V.bar, h('div', { class: 'm7-bar' }, sZ.el, sA.el, M.btn('자르기', cut, 'primary'), M.btn('다시 붙이기', close))], [h('div', { class: 'panel' }, mq, fb, nextB), sS, sC, hold, board, nm]);
      showSec(false); mis(); V.set(scene);
      return () => { run.stop(); V.stop(); };
    },
  });

  /* ========== 5. 기둥의 부피 ========== */
  const VES = {
    A: { nm: '사각기둥', S: 24, w: '가로 6 cm, 세로 4 cm', p: [[-3, -2], [3, -2], [3, 2], [-3, 2]] },
    B: { nm: '삼각기둥', S: 18, w: '밑변 6 cm, 높이 6 cm인 삼각형', p: [[-3, -2.2], [3, -2.2], [0, 3.8]] },
    C: { nm: '좁은 사각기둥', S: 12, w: '가로 4 cm, 세로 3 cm', p: [[-2, -1.5], [2, -1.5], [2, 1.5], [-2, 1.5]] },
    D: { nm: '사다리꼴 기둥', S: 36, w: '윗변 4 cm, 아랫변 8 cm, 높이 6 cm인 사다리꼴', p: [[-4, -3], [4, -3], [2, 3], [-2, 3]] },
  };
  const RND = [['A', 3, 'C', 6], ['C', 6, 'B', 4], ['B', 6, 'D', 3], ['D', 2, 'A', 3], ['A', 6, 'D', 4], ['D', 3, 'B', 6]];
  const mv = (p, o) => p.map((q) => [q[0] + o[0], q[1] + o[1]]);
  /* 화면의 왼쪽, 오른쪽에 나란히 두고 제자리에서 돌게 하는 위치 */
  const beside = (V, k) => [k * Math.cos(V.st.yaw * D2R), -k * Math.sin(V.st.yaw * D2R), 0];
  M.reg('g1u7a5', {
    unit: U, sec: 2, order: 1, page: 223, kind: 'op', title: '그릇을 바꾸면 물 높이는?',
    scene: { icon: '▤', tag: '모양이 다른 수조에 옮겨 담기', html: '수조의 물을 모양이 다른 수조에 <b>한 방울도 흘리지 않고</b> 옮겨요. 붓기 전에 새 수조의 물 높이를 예상해 빨간 선을 맞춰요. 두 번째 화면에서는 기둥을 잘게 나누며 까닭을 찾아요.', q: '물의 양은 그대로인데 높이는 왜 달라질까?' },
    concept: '<ul><li>기둥에서 한 밑면의 넓이를 간단히 <b>밑넓이</b>라고 해요.</li><li>각기둥은 여러 개의 삼각기둥으로 나눌 수 있어서 <b>(기둥의 부피) = (밑넓이) × (높이)</b>예요.</li><li>밑면의 변의 개수를 계속 늘리면 각기둥은 원기둥에 가까워져요. 밑면인 원의 반지름의 길이가 r, 높이가 h인 원기둥의 부피는 <b>πr<sup>2</sup>h</b>예요.</li></ul>',
    notes: { ask: ['밑넓이가 2배인 수조로 옮기면 물 높이는 어떻게 되나요?', '밑면의 모양이 달라도 밑넓이만 알면 되는 까닭은 무엇일까요?', '밑면의 변의 개수를 아주 많이 늘리면 어떤 입체도형에 가까워지나요?'], err: ['삼각기둥의 밑넓이를 구할 때 2로 나누지 않음', '눕혀 놓은 기둥에서 바닥에 닿은 면을 무조건 밑면으로 봄'], min: 12 },
    mount(el) {
      let clean = () => {}; const box = h('div');
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, M.seg([{ label: '물 옮겨 담기', value: 1 }, { label: '기둥을 잘게 나누기', value: 2 }], 1, (v) => { clean(); M.clear(box); (v === 1 ? pour : split)(); })), box);
      function pour() {
        let i = 0, g = 5, t = 0; const ok = new Set(), run = Run(), V = View(640, 430, { sc: 28, cy: 346, yaw: 24, pitch: 24, label: '두 개의 투명한 수조' });
        const scene = () => { const [a, ha, b, hb] = RND[i], out = []; [[a, -5.1, ha * (1 - t)], [b, 5.1, hb * t]].forEach(([k, x, lv], q) => { const o = beside(V, x), p = mv(VES[k].p, o), gl = loft(p, 0, p, 8, GLASS); out.push({ sh: [o[0], o[1], 0], r: 3, op: .2 }, { b: gl, part: 'back', op: .3 }); if (lv > .02) out.push({ b: loft(p, 0, p, lv, WATER, { cb: '#7cc6ee' }), hid: false, op: .93, ew: 1.6 }); out.push({ b: gl, part: 'front', op: .16, ew: 2.4 }); if (q) out.push({ ln: p.map((z) => [z[0], z[1], g]), close: 1, c: RED, w: 3.4, da: '9 6' }, { t: '예상 ' + M.num(g, 1) + ' cm', p: [o[0], o[1], g], dx: 0, dy: -2, c: RED, sz: 20 }); out.push({ t: VES[k].nm, p: [o[0], o[1], 8], dy: -66, sz: 22 }, { t: '밑넓이 ' + VES[k].S + ' cm²', p: [o[0], o[1], 0], dy: 66, sz: 20, c: '#6b4a1c' }); });
          if (t > .02 && t < .98) { const A = V.pr(v3.add(beside(V, -5.1), [0, 0, 8])), B = V.pr(v3.add(beside(V, 5.1), [0, 0, Math.max(.2, hb * t)])); out.push({ raw: 'M' + (A[0] + 50) + ',' + (A[1] - 4) + 'C' + (A[0] + 150) + ',' + (A[1] - 70) + ' ' + B[0] + ',' + (A[1] - 60) + ' ' + B[0] + ',' + B[1], c: WATER, w: 11, op: .85 }, { raw: 'M' + (A[0] + 50) + ',' + (A[1] - 6) + 'C' + (A[0] + 150) + ',' + (A[1] - 73) + ' ' + (B[0] - 2) + ',' + (A[1] - 62) + ' ' + (B[0] - 2) + ',' + B[1], c: '#e4f6ff', w: 3, op: .9 }); }
          return out; };
        const info = h('div', { class: 'm7-read' }), fb = h('div'), bt = h('div', { class: 'ctrls' });
        const sG = M.slider({ label: '예상 높이', min: 1, max: 8, step: .5, value: g, fmt: (v) => M.num(v, 1) + ' cm', onInput: (v) => { g = v; if (t) { run.stop(); t = 0; btns(); } M.clear(fb); V.draw(); } });
        const load = () => { const [a, ha, b] = RND[i]; run.stop(); t = 0; g = 5; sG.set(5); M.clear(fb); M.clear(info).append(rr('왼쪽 수조의 밑넓이', VES[a].S + ' cm²'), rr('왼쪽 수조의 물 높이', ha + ' cm'), rr('오른쪽 수조의 밑면', '<small>' + VES[b].w + '</small>'), rr('오른쪽 수조의 밑넓이', VES[b].S + ' cm²')); btns(); V.draw(); };
        const go = () => { const [a, ha, b, hb] = RND[i], W = VES[a].S * ha; run.stop(); t = 0; M.clear(fb); run.go(1900, (k) => { t = k; V.draw(); }, () => { const good = g === hb; M.clear(fb).append(good ? say('빨간 선에 딱 맞았어요! 물의 부피는 ' + VES[a].S + ' × ' + ha + ' = <b>' + W + ' (cm<sup>3</sup>)</b>, 새 수조에서도 ' + VES[b].S + ' × ' + hb + ' = <b>' + W + ' (cm<sup>3</sup>)</b>예요.', 'good') : say('물이 빨간 선보다 ' + (hb > g ? '높이' : '낮게') + ' 찼어요. 높이가 1 cm인 물 한 층의 부피는 (밑넓이) × 1이에요. 물이 몇 층이 될지 생각하고 다시 예상해 봐요.', 'bad')); if (good) { ok.add(i); V.win(v3.add(beside(V, 5.1), [0, 0, g]), false); M.cheer(ok.size === RND.length ? '모든 수조를 맞혔어요!' : '물 높이 적중!'); } btns(good); }); };
        const btns = (n) => M.clear(bt).append(M.btn('물 옮겨 붓기', go, n ? '' : 'primary'), n ? M.btn('다음 수조 ▶', () => { i = (i + 1) % RND.length; load(); }, 'primary') : null);
        box.append(M.row()); M.clear(box); lay(box, [V.box, V.bar], [info, sG.el, bt, fb]); V.set(scene); load(); clean = () => { run.stop(); V.stop(); };
      }
      function split() {
        let n = 6, e = 0; const V = View(640, 430, { sc: 50, cy: 345, yaw: 14, pitch: 32 }), r = 2.4, H = 4.2;
        const scene = () => { const P = ngon(n, r, rot0(n)), out = [{ sh: [0, 0, 0], r: r + e * .8 }], cg = rev([[r, 0], [r, H]], GLASS); if (e < .02) out.push({ b: cg, part: 'back', op: .25 }); if (e < .02) out.push({ b: loft(P, 0, P, H, BLUE, { cb: ORG }), ew: 2.6 }); else P.map((p, i) => { const q = P[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(m[0], m[1]), o = [m[0] / l * e * .8, m[1] / l * e * .8]; return { o, k: V.cam([m[0], m[1], 0])[2], b: loft(mv([[0, 0], p, q], o), 0, mv([[0, 0], p, q], o), H, i % 2 ? BLUE : TEAL, { cb: i % 2 ? ORG : '#f0b45c' }), i }; }).sort((a, b) => a.k - b.k).forEach((x) => out.push({ b: x.b, hid: false, ew: n > 14 ? 1.2 : 2 })); if (e < .02) out.push({ b: cg, part: 'front', op: .13, ew: 1.8 }); return out; };
        const rd = h('div', { class: 'm7-read' }), upd = () => { const f = n / (2 * PI) * Math.sin(2 * PI / n) * 100; M.clear(rd).append(rr('지금 만든 기둥', NM[n] ? '밑면이 정' + NM[n] + '각형인 각기둥' : '밑면이 정다각형인 각기둥'), rr('나눈 삼각기둥', n + '개'), rr('원기둥 부피와 비교하면', '약 ' + M.num(f, 1) + '%')); V.draw(); };
        const sn = M.slider({ label: '밑면의 변의 개수', min: 3, max: 40, value: n, fmt: (v) => v + '개', onInput: (v) => { n = v; upd(); } }), se = M.slider({ label: '삼각기둥으로 벌리기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { e = v / 100; V.draw(); } });
        const q = ask([{ q: '나눈 삼각기둥들에서 서로 모두 같은 것은 무엇일까요?', ch: ['높이', '투명한 통의 밑넓이', '자른 개수'], a: 0, hint: '벌려 놓고 앞에서 보며, 모든 조각이 함께 갖는 길이를 찾아봐요.', ex: '높이가 모두 같으니 <b>밑넓이를 모두 더한 뒤 높이를 곱하면</b> 기둥의 부피예요.' }, { q: '변의 개수를 40개까지 늘리면 각기둥은 어떤 도형에 가까워지나요?', ch: ['구', '원뿔', '원기둥'], a: 2, hint: '벌린 조각을 0%로 모으고 변의 개수를 끝까지 늘려 봐요.', ex: '투명한 원기둥에 거의 꼭 맞아요. 그래서 원기둥의 부피도 <b>(밑넓이) × (높이)</b>예요.' }], () => { V.win([0, 0, 2]); M.cheer('기둥의 부피를 밝혀냈어요!'); });
        lay(box, [V.box, V.bar], [sn.el, se.el, rd, q]); V.set(scene); upd(); clean = () => V.stop();
      }
      pour();
      return () => clean();
    },
  });

  /* ========== 뿔과 반구로 붓기 (활동 6, 8 공통) ========== */
  const SQ = (a) => [[-a, -a], [a, -a], [a, a], [-a, a]];
  const pourLab = (el, modes, tail) => {
    let m = modes[0], n = 0, k = 0; const run = Run(), Z = 6.8, H = 6;
    const V = View(640, 480, { sc: 28, cy: 435, yaw: 26, pitch: 15, label: '위쪽 그릇의 모래를 아래쪽 기둥에 붓는 실험' }).who('minjun', 84, 452, 138);
    const upper = (f) => { const c = Math.cbrt(f), hh = m.h, sq = m.k === 'pyr', full = m.k === 'hemi' ? rev(arc(3, Z + 3, -90, 0, 14), GLASS) : sq ? loft(SQ(2.6), Z + hh, [[0, 0]], Z, GLASS) : rev([[0, Z], [3, Z + hh]], GLASS); let sand = null; if (f > .002) { if (m.k === 'hemi') { let lo = 0, up = 3; for (let i = 0; i < 30; i++) { const y = (lo + up) / 2; if (y * y * (9 - y) / 54 < f) lo = y; else up = y; } sand = rev(arc(3, Z + 3, -90, Math.asin(clamp((lo - 3) / 3, -1, 0)) / D2R, 12), SAND); } else sand = sq ? loft(SQ(2.6 * c), Z + hh * c, [[0, 0]], Z, SAND) : rev([[0, Z], [3 * c, Z + hh * c]], SAND); } return [{ b: full, part: 'back', op: .3 }, sand && { b: sand, hid: false, ew: 1.4 }, { b: full, part: 'front', op: .17, ew: 2.4 }]; };
    const scene = () => { const sq = m.k === 'pyr', B = sq ? loft(SQ(2.6), 0, SQ(2.6), H, GLASS) : rev([[3, 0], [3, H]], GLASS), lv = Math.min(H, (n + k) * H / m.need), out = [{ sh: [0, 0, 0], r: 3.2 }, { b: B, part: 'back', op: .3 }]; if (lv > .02) out.push({ b: sq ? loft(SQ(2.6), 0, SQ(2.6), lv, SAND) : rev([[3, 0], [3, lv]], SAND), hid: false, ew: 1.4 }); if (k > .01 && k < .99) out.push({ ln: [[0, 0, Z], [0, 0, lv]], c: '#c98f2c', w: 8 }, { ln: [[0, 0, Z], [0, 0, lv]], c: '#f7dc96', w: 2.5 }); out.push({ b: B, part: 'front', op: .15, ew: 2.4 }, ...upper(n >= m.need ? 0 : 1 - k)); const w = sq ? 3.8 : 3.3, d = beside(V, w + 1), yy = d; const dm = (z0, z1, t) => out.push({ ln: [[yy[0], yy[1], z0], [yy[0], yy[1], z1]], c: '#8a5a12', w: 2.5 }, { t, p: [yy[0], yy[1], (z0 + z1) / 2], dx: 46, c: '#8a5a12', sz: 20 }); dm(0, H, '6 cm'); dm(Z, Z + m.h, m.h + ' cm'); return out; };
    const fb = h('div'), bt = h('div', { class: 'ctrls' }), cnt = rr('지금까지 부은 횟수', '0번');
    const sG = M.stepperNum({ label: '가득 찰 때까지 몇 번?', min: 1, max: 9, value: 5, onChange: () => { if (n >= m.need) reset(); } });
    const reset = () => { run.stop(); n = k = 0; cnt.lastChild.textContent = '0번'; V.mood(); M.clear(fb); btns(); V.draw(); };
    const once = (then) => { if (n >= m.need) return; if (k > 0) { run.stop(); k = 0; n++; } if (n >= m.need) return fin(); run.go(1500, (t) => { k = t; V.draw(); }, () => { n++; k = 0; cnt.lastChild.textContent = n + '번'; V.draw(); if (n >= m.need) fin(); else if (then) then(); }); };
    const all = () => once(all);
    const fin = () => { cnt.lastChild.textContent = n + '번'; V.draw(); const good = sG.get() === m.need; M.clear(fb).append(say((good ? '예상이 맞았어요! ' : '예상은 ' + sG.get() + '번이었는데, ') + '꼭 <b>' + m.need + '번</b>을 부으니 가득 찼어요. ' + m.ex, good ? 'good' : '')); btns(); if (good) { V.win([0, 0, 3]); M.cheer('예상한 횟수 그대로!'); } };
    const btns = () => M.clear(bt).append(...(n >= m.need ? [M.btn('비우고 다시', reset, 'primary')] : [M.btn('한 번 붓기', () => once(), 'primary'), M.btn('가득 찰 때까지', all)]));
    const info = h('div'), show = () => M.clear(info).append(M.info(m.about));
    const seg = modes.length > 1 ? M.seg(modes.map((x, i) => ({ label: x.label, value: i })), 0, (v) => { m = modes[v]; show(); reset(); }) : null;
    lay(el, [V.box, V.bar], [seg, info, sG.el, bt, cnt, fb, tail]); show(); btns(); V.set(scene);
    return () => { run.stop(); V.stop(); };
  };

  M.reg('g1u7a6', {
    unit: U, sec: 2, order: 2, page: 225, kind: 'op', title: '뾰족한 깔때기로 모래 채우기',
    scene: { icon: '▽', tag: '아래 마개를 열면 모래가 쏴르르', html: '뾰족한 쪽이 아래로 가게 매단 뿔 모양 그릇에 모래를 가득 담고 마개를 열어요. 뿔과 기둥의 <b>밑면은 합동</b>이에요. 몇 번 부으면 기둥이 가득 찰지 먼저 예상하고 부어요.', q: '눈으로는 절반쯤 되어 보이는데, 정말 두 번이면 가득 찰까?' },
    concept: '<ul><li>뿔의 부피는 밑면이 합동이고 높이가 같은 기둥의 부피의 <b>' + fr(1, 3) + '</b>이에요.</li><li><b>(뿔의 부피) = ' + fr(1, 3) + ' × (밑넓이) × (높이)</b></li><li>밑면인 원의 반지름의 길이가 r, 높이가 h인 원뿔의 부피는 ' + fr(1, 3) + 'πr<sup>2</sup>h예요.</li></ul>',
    notes: { ask: ['원뿔에서도 사각뿔에서도 횟수가 같은 까닭은 무엇일까요?', '뿔의 높이만 절반이면 부어야 하는 횟수는 어떻게 달라지나요?', '원뿔대의 부피는 두 원뿔을 이용해 어떻게 구할 수 있을까요?'], err: ['뿔의 부피에서 ' + fr(1, 3) + '을 곱하지 않음', '높이 대신 모선의 길이나 옆면의 높이를 곱함'], min: 10 },
    mount(el) {
      return pourLab(el, [
        { label: '원뿔', k: 'cone', h: 6, need: 3, about: '밑면인 원의 반지름의 길이는 둘 다 3 cm, 높이는 둘 다 6 cm예요.', ex: '원기둥의 부피는 9π × 6 = 54π (cm<sup>3</sup>), 원뿔의 부피는 ' + fr(1, 3) + ' × 54π = <b>18π (cm<sup>3</sup>)</b>예요.' },
        { label: '사각뿔', k: 'pyr', h: 6, need: 3, about: '밑면은 둘 다 한 변의 길이가 5 cm인 정사각형, 높이는 둘 다 6 cm예요.', ex: '사각기둥의 부피는 25 × 6 = 150 (cm<sup>3</sup>), 사각뿔의 부피는 ' + fr(1, 3) + ' × 150 = <b>50 (cm<sup>3</sup>)</b>예요.' },
        { label: '높이가 절반인 원뿔', k: 'cone', h: 3, need: 6, about: '밑면은 합동이지만 원뿔의 높이는 3 cm, 원기둥의 높이는 6 cm예요.', ex: '원뿔의 부피는 ' + fr(1, 3) + ' × 9π × 3 = <b>9π (cm<sup>3</sup>)</b>, 원기둥의 부피는 54π cm<sup>3</sup>예요. 높이가 절반이면 부피도 절반이라 횟수가 2배가 돼요.' },
      ]);
    },
  });

  /* ========== 7. 전개도로 겉넓이 ========== */
  const fX = (p, y0, a) => { const d = p[1] - y0, c = Math.cos(a * D2R), q = Math.sin(a * D2R); return [p[0], y0 + d * c - p[2] * q, d * q + p[2] * c]; };
  const fY = (p, x0, a) => { const d = p[0] - x0, c = Math.cos(a * D2R), q = Math.sin(a * D2R); return [x0 + d * c - p[2] * q, p[1], d * q + p[2] * c]; };
  const circ = (cx, cyy, r, n = 40) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(2 * PI * i / n), cyy + r * Math.sin(2 * PI * i / n), 0]);
  const BASE = ORG, LAT = TEAL;
  const NETS = {
    p3: {
      nm: '삼각기둥', sc: [38, 25], mid: 3.5, size: 3.4, build(t) {
        const u = 1 - t, H = 7, an = 180 - Math.acos(.6) / D2R, st = (ps) => ps.map((p) => fX([p[0] - 3, p[1], p[2]], 0, 90 * u)), q = (ps) => ps.map((p) => [p[0], p[1], 0]);
        const f1 = q([[0, 0], [6, 0], [6, H], [0, H]]), f2 = q([[6, 0], [11, 0], [11, H], [6, H]]).map((p) => fY(p, 6, an * u)), f3 = q([[0, 0], [-5, 0], [-5, H], [0, H]]).map((p) => fY(p, 0, -an * u)), tp = q([[0, H], [6, H], [3, H + 4]]).map((p) => fX(p, H, 90 * u));
        return { f: [{ v: [[-3, 0, 0], [3, 0, 0], [0, -4, 0]], c: BASE, base: 1 }, { v: st(f1), c: LAT }, { v: st(f2), c: '#46b5a0' }, { v: st(f3), c: '#46b5a0' }, { v: st(tp), c: BASE }], l: t > .97 ? [['6 cm', [0, .5, 0]], ['5 cm', [5.5, .5, 0]], ['5 cm', [-5.5, .5, 0]], ['7 cm', [9.1, 3.5, 0]], ['4 cm', [1.05, -1.5, 0]]] : [], ln: t > .97 ? [[[0, 0, 0], [0, -4, 0]]] : [] };
      },
      qs: [
        { q: '밑면은 밑변의 길이가 6 cm, 높이가 4 cm인 삼각형이에요. 밑넓이는?', ch: ['24 cm²', '12 cm²', '10 cm²', '6 cm²'], a: 1, hint: '삼각형의 넓이는 직사각형 넓이의 절반이에요.', ex: fr(1, 2) + ' × 6 × 4 = <b>12 (cm²)</b>' },
        { q: '옆면 세 개를 이어 붙인 큰 직사각형의 가로의 길이는?', ch: ['7 cm', '11 cm', '18 cm', '16 cm'], a: 3, hint: '전개도를 펼치고 옆면의 가로의 길이를 모두 더해 봐요.', ex: '5 + 6 + 5 = <b>16 (cm)</b>, 밑면의 둘레의 길이와 같아요. 옆넓이는 16 × 7 = 112 (cm²)예요.' },
        { q: '이 삼각기둥의 겉넓이는?', ch: ['136 cm²', '124 cm²', '112 cm²', '84 cm²'], a: 0, hint: '밑면이 몇 개인지 전개도에서 세어 봐요.', ex: '12 × 2 + 112 = <b>136 (cm²)</b>, 밑면은 2개예요.' }],
    },
    cy: {
      nm: '원기둥', cy: 315, sc: [40, 25], mid: 2.5, size: 3.2, build(t) {
        const u = 1 - t, r = 3, H = 5, N = 40, L = PI * r, pt = (x, y) => { const k = u / r; return k < 1e-4 ? [x, y, 0] : [Math.sin(k * x) / k, y, (1 - Math.cos(k * x)) / k]; }, st = (ps) => ps.map((p) => fX(p, 0, 90 * u)), f = [];
        for (let i = 0; i < N; i++) { const a = -L + 2 * L * i / N, b = -L + 2 * L * (i + 1) / N; f.push({ v: st([pt(a, 0), pt(b, 0), pt(b, H), pt(a, H)]), c: LAT, sm: 1 }); }
        f.push({ v: circ(0, -r, r), c: BASE, base: 1 }, { v: st(circ(0, H + r, r).map((p) => fX(p, H, 90 * u))), c: BASE });
        const e = [st([pt(-L, 0), pt(-L, H)]), st([pt(L, 0), pt(L, H)])], hz = (y) => st(Array.from({ length: 41 }, (_, i) => pt(-L + 2 * L * i / 40, y)));
        return { f, edge: t > .35 ? [...e, hz(0), hz(H)] : [], eop: clamp((t - .35) * 2.5, 0, 1), l: t > .97 ? [['?', [0, .55, 0]], ['5 cm', [8.1, 2.5, 0]], ['3 cm', [1.5, -2.5, 0]]] : [], ln: t > .97 ? [[[0, -3, 0], [3, -3, 0]]] : [] };
      },
      qs: [
        { q: '밑면인 원의 반지름의 길이는 3 cm예요. 옆면인 직사각형의 가로의 길이는?', ch: ['3π cm', '9π cm', '6π cm', '6 cm'], a: 2, hint: '접기를 천천히 움직여요. 직사각형의 가로가 원의 어느 부분에 감기나요?', ex: '밑면인 원의 둘레의 길이와 같아요. 2π × 3 = <b>6π (cm)</b>' },
        { q: '옆넓이는?', ch: ['30π cm²', '15π cm²', '45π cm²', '11π cm²'], a: 0, hint: '직사각형의 넓이는 (가로) × (세로)예요. 세로는 원기둥의 높이 5 cm예요.', ex: '6π × 5 = <b>30π (cm²)</b>' },
        { q: '이 원기둥의 겉넓이는?', ch: ['36π cm²', '39π cm²', '42π cm²', '48π cm²'], a: 3, hint: '밑넓이는 9π cm²이고, 밑면은 2개예요.', ex: '9π × 2 + 30π = <b>48π (cm²)</b>' }],
    },
    p4: {
      nm: '사각뿔', sc: [48, 24], mid: 0, size: 3, build(t) {
        const u = 1 - t, a = 2.5, S = 6, th = u * (180 - Math.acos(a / S) / D2R) * D2R, f = [{ v: SQ(a).map((p) => [p[0], p[1], 0]), c: BASE, base: 1 }], ap = [0, -a - S * Math.cos(th), S * Math.sin(th)];
        for (let k = 0; k < 4; k++) { const c = Math.cos(k * PI / 2), q = Math.sin(k * PI / 2); f.push({ v: [[-a, -a, 0], [a, -a, 0], ap].map((p) => [p[0] * c - p[1] * q, p[0] * q + p[1] * c, p[2]]), c: k % 2 ? '#46b5a0' : LAT }); }
        return { f, l: t > .97 ? [['5 cm', [0, -1.9, 0]], ['6 cm', [1.15, -5, 0]]] : [], ln: t > .97 ? [[[0, -a, 0], [0, -a - S, 0]]] : [] };
      },
      qs: [
        { q: '옆면은 밑변의 길이가 5 cm, 높이가 6 cm인 삼각형이에요. 옆면 하나의 넓이는?', ch: ['30 cm²', '15 cm²', '11 cm²', '25 cm²'], a: 1, hint: '삼각형의 넓이예요.', ex: fr(1, 2) + ' × 5 × 6 = <b>15 (cm²)</b>' },
        { q: '이 사각뿔의 겉넓이는?', ch: ['40 cm²', '60 cm²', '85 cm²', '110 cm²'], a: 2, hint: '전개도에서 밑면은 몇 개, 옆면은 몇 개인지 세어 봐요.', ex: '밑면은 1개, 합동인 옆면은 4개예요. 5 × 5 + 15 × 4 = <b>85 (cm²)</b>' }],
    },
    co: {
      nm: '원뿔', sc: [56, 36], mid: -5, size: 2.4, build(t) {
        const r = 2, l = 6, R = lp(r, l, t), A = PI * r / R, H = Math.sqrt(Math.max(0, l * l - R * R)), be = PI * t, up = r * Math.sin(be), N = 40, f = [], rim = [], ap = [0, 0, H + up];
        for (let i = 0; i <= N; i++) { const q = -A + 2 * A * i / N; rim.push([R * Math.sin(q), -R * Math.cos(q), up]); }
        for (let i = 0; i < N; i++) f.push({ v: [rim[i], rim[i + 1], ap], c: LAT, sm: 1 });
        f.push({ v: circ(0, 0, r).map((p) => { const d = p[1] + r; return [p[0], -R + d * Math.cos(be), up - d * Math.sin(be)]; }), c: BASE, base: 1 });
        return { f, edge: t > .2 ? [[ap, rim[0]], [ap, rim[N]], rim] : [rim], eop: t > .2 ? clamp((t - .2) * 2.5, .3, 1) : .3, l: t > .97 ? [['6 cm', [3.1, -1.1, 0]], ['?', [0, -5.35, 0]], ['2 cm', [1, -7.6, 0]]] : [], ln: t > .97 ? [[[0, -8, 0], [2, -8, 0]]] : [] };
      },
      qs: [
        { q: '밑면인 원의 반지름의 길이는 2 cm, 모선의 길이는 6 cm예요. 옆면인 부채꼴의 호의 길이는?', ch: ['2π cm', '6π cm', '12π cm', '4π cm'], a: 3, hint: '다시 접으면 호는 밑면인 원의 어느 부분과 맞닿나요?', ex: '밑면인 원의 둘레의 길이와 같아요. 2π × 2 = <b>4π (cm)</b>' },
        { q: '옆넓이는?', ch: ['12π cm²', '24π cm²', '36π cm²', '8π cm²'], a: 0, hint: '부채꼴의 넓이는 ' + fr(1, 2) + ' × (반지름의 길이) × (호의 길이)예요.', ex: '부채꼴의 반지름은 모선이에요. ' + fr(1, 2) + ' × 6 × 4π = <b>12π (cm²)</b>' },
        { q: '이 원뿔의 겉넓이는?', ch: ['14π cm²', '16π cm²', '20π cm²', '40π cm²'], a: 1, hint: '밑넓이는 4π cm²이고, 밑면은 1개예요.', ex: '4π + 12π = <b>16π (cm²)</b>' }],
    },
  };
  M.reg('g1u7a7', {
    unit: U, sec: 3, order: 1, page: 228, kind: 'op', title: '포장지를 펼치는 디자이너',
    scene: { icon: '▦', tag: '상자를 뜯지 않고 종이 넓이 구하기', html: '선물 상자를 빈틈도 겹침도 없이 포장하려고 해요. 입체도형을 <b>펼쳐서 전개도</b>로 만들고, 접었다 폈다 하며 길이가 같은 곳을 찾아 포장지의 넓이를 구해요.', q: '둥근 옆면을 펼치면 어떤 모양이 되고, 그 길이는 어디서 왔을까?' },
    concept: '<ul><li><b>(기둥의 겉넓이) = (밑넓이) × 2 + (옆넓이)</b></li><li><b>(뿔의 겉넓이) = (밑넓이) + (옆넓이)</b></li><li>원기둥의 옆면을 펼친 직사각형의 가로의 길이, 원뿔의 옆면을 펼친 부채꼴의 호의 길이는 모두 <b>밑면인 원의 둘레의 길이</b>와 같아요.</li><li>밑면인 원의 반지름의 길이가 r, 모선의 길이가 l인 원뿔의 옆넓이는 ' + fr(1, 2) + ' × l × 2πr = <b>πrl</b>이에요.</li></ul>',
    notes: { ask: ['전개도에서 길이가 서로 같은 곳을 짚어 볼까요?', '기둥에는 밑면이 두 개인데 뿔에는 왜 하나뿐일까요?', '원뿔의 부채꼴에서 반지름은 원뿔의 어느 부분인가요?'], err: ['기둥의 겉넓이에서 밑넓이를 한 번만 더함', '원뿔의 옆넓이를 구할 때 모선의 길이 대신 높이를 씀'], min: 15 },
    mount(el) {
      let k = 'p3', t = 0; const run = Run(), ok = new Set(), V = View(640, 440, { yaw: 24, pitch: 20 }).who('seoa', 44, 420, 104);
      const cam = () => { const N = NETS[k], z = t * t * (3 - 2 * t), q = Math.min(1, z * 1.6); V.st.sc = lp(N.sc[0], N.sc[1], q); V.st.pitch = lp(20, 88, z); V.st.yaw = lp(24, 0, z); V.st.cy = lp(N.cy || 355, 220 + N.mid * N.sc[1], q) + (k === 'co' ? 330 * t * (1 - t) : 0); V.sync(); };
      const scene = () => { const b = NETS[k].build(t), bias = 40 * (1 - t), out = [{ sh: [0, k[0] === 'c' && k === 'cy' ? -3 * (1 - t) : k === 'p3' ? -1.5 * (1 - t) : 0, Math.min(0, ...b.f.flatMap((f) => f.v.map((p) => p[2])))], r: NETS[k].size, op: .24 * (1 - t) }]; const cen = vavg(b.f.map((f) => vavg(f.v))); b.f.forEach((f) => { if (t > .985) return; const c = vavg(f.v); let n = normal(f.v); if (v3.dot(n, v3.sub(c, cen)) < 0) n = v3.mul(n, -1); f.k = (V.cam(n)[2] > 0 ? bias : 0); }); out.push({ open: b.f, ew: 2.8 }); (b.edge || []).forEach((e) => out.push({ ln: e, c: '#14514f', w: 2.8, op: b.eop })); b.ln.forEach((l) => out.push({ ln: l, c: '#7a3c10', w: 2.6, da: '6 5' })); b.l.forEach(([x, p]) => out.push({ t: x, p, sz: 20, c: x === '?' ? RED : INK })); return out; };
      const qb = h('div'), bd = h('div', { class: 'm7-board' });
      const sT = M.slider({ label: '펼치기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { run.stop(); t = v / 100; cam(); V.draw(); } });
      const fold = (to, end) => { const a = t; run.go(1700, (x) => { t = lp(a, to, x); sT.set(Math.round(t * 100)); cam(); V.draw(); }, end); };
      const board = () => M.clear(bd).append(...Object.keys(NETS).map((x) => h('span', { class: 'm7-b' + (ok.has(x) ? ' got' : '') }, NETS[x].nm)));
      const load = (x) => { run.stop(); V.stop(); V.mood(); k = x; t = 0; sT.set(0); cam(); V.draw(); M.clear(qb).append(ask(NETS[k].qs, () => { ok.add(k); board(); V.mood('ok'); fold(0, () => V.win([0, 0, 1.8])); M.cheer(ok.size === 4 ? '네 가지 포장지 완성!' : NETS[k].nm + ' 포장 완성!'); })); };
      lay(el, [V.box, h('div', { class: 'm7-bar' }, sT.el, M.btn('모두 펼치기', () => fold(1), 'primary'), M.btn('다시 접기', () => fold(0))), V.bar], [M.seg(Object.keys(NETS).map((x) => ({ label: NETS[x].nm, value: x })), k, load), qb, h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '포장을 마친 도형'), bd)]);
      V.set(scene); board(); load('p3');
      return () => { run.stop(); V.stop(); };
    },
  });

  /* ========== 8. 구의 부피와 겉넓이 ========== */
  M.reg('g1u7a8', {
    unit: U, sec: 4, order: 1, page: 233, kind: 'op', title: '둥근 귤의 비밀 두 가지',
    scene: { icon: '●', tag: '펼칠 수 없는 도형을 재는 법', html: '구는 전개도로 펼칠 수 없어요. 그래서 다른 도형의 힘을 빌려요. 반구 그릇으로 원기둥을 채워 <b>부피</b>를, 귤껍질로 원을 채워 <b>겉넓이</b>를 알아내요.', q: '귤껍질을 모두 벗기면 귤과 반지름이 같은 원을 몇 개나 채울까?' },
    concept: '<ul><li>구의 부피는 구가 꼭 맞게 들어가는 원기둥의 부피의 ' + fr(2, 3) + '예요. 반지름의 길이가 r인 구의 부피는 ' + fr(2, 3) + ' × πr<sup>2</sup> × 2r = <b>' + fr(4, 3) + 'πr<sup>3</sup></b></li><li>구의 겉넓이는 반지름의 길이가 같은 원의 넓이의 4배예요. 반지름의 길이가 r인 구의 겉넓이는 <b>4πr<sup>2</sup></b></li><li>꼭 맞게 들어가는 원뿔, 구, 원기둥의 부피의 비는 <b>1 : 2 : 3</b>이에요.</li></ul>',
    notes: { ask: ['반구를 세 번 부어 가득 찼다면, 구는 원기둥의 몇 배일까요?', '귤이 커져도 채우는 원의 개수가 그대로인 까닭은 무엇일까요?', '반구의 겉넓이를 구할 때 빠뜨리기 쉬운 면은 어디인가요?'], err: ['부피와 겉넓이 공식을 바꾸어 씀', '반구의 겉넓이에서 평평한 원의 넓이를 빼먹음'], min: 14 },
    mount(el) {
      let clean = () => {}; const box = h('div');
      el.append(h('div', { class: 'ctrls', style: { marginTop: 0 } }, M.seg([{ label: '부피: 반구로 붓기', value: 1 }, { label: '겉넓이: 귤껍질 붙이기', value: 2 }, { label: '원뿔, 구, 원기둥 비교', value: 3 }], 1, (v) => { clean(); M.clear(box); [vol, peel, trio][v - 1](); })), box);
      function vol() { clean = pourLab(box, [{ label: '반구', k: 'hemi', h: 3, need: 3, about: '반구의 반지름의 길이는 3 cm예요. 원기둥은 이 구가 꼭 맞게 들어가도록 반지름의 길이를 3 cm, 높이를 6 cm로 만들었어요.', ex: '반구는 원기둥의 ' + fr(1, 3) + '이니 구는 원기둥의 ' + fr(2, 3) + '예요. 구의 부피는 ' + fr(2, 3) + ' × 54π = <b>36π (cm<sup>3</sup>)</b>예요.' }]); }
      function peel() {
        const T = 128, R = 64; let g = 3, q = 0; const run = Run(), V = View(640, 420, { sc: R, cx: 150, cy: 165, yaw: 20, pitch: 24, label: '껍질을 벗길 귤' });
        const cc = (j) => [400 + (j % 2) * 142, 78 + Math.floor(j / 2) * 136], rg = [0, Math.sqrt(1 / 8), Math.sqrt(1 / 2), 1];
        const cell = (i) => { const j = Math.floor(i / 32), m = i % 32, k = m < 4 ? 0 : m < 16 ? 1 : 2, nn = [4, 12, 16][k], a0 = (m - [0, 4, 16][k]) / nn * 2 * PI, da = 2 * PI / nn, sc = j < g ? R : 30, c = j < g ? cc(j) : [80 + (j - g) * 74, 352], o = []; for (let x = 0; x < 5; x++) o.push([a0 + da * x / 4, rg[k]]); for (let x = 4; x >= 0; x--) o.push([a0 + da * x / 4, rg[k + 1]]); return o.map(([a, r]) => [c[0] + sc * r * Math.cos(a), c[1] + sc * r * Math.sin(a)]); };
        const patch = (i) => { const b = Math.floor(i / 16), m = i % 16, z1 = 1 - b / 4, z0 = z1 - .25, o = []; const P = (l, z) => { const w = Math.sqrt(Math.max(0, 1 - z * z)), a = l / 16 * 2 * PI, p = V.cam([w * Math.cos(a), w * Math.sin(a), z]); if (p[2] < 0) { const d = Math.hypot(p[0], p[1]) || 1; p[0] /= d; p[1] /= d; } return [150 + p[0] * R, 165 - p[1] * R]; }; for (let x = 0; x < 5; x++) o.push(P(m + x / 4, z1)); for (let x = 4; x >= 0; x--) o.push(P(m + x / 4, z0)); const zc = (z0 + z1) / 2, w = Math.sqrt(1 - zc * zc), a = (m + .5) / 16 * 2 * PI; return { o, n: V.cam([w * Math.cos(a), w * Math.sin(a), zc]) }; };
        /* 3D: 껍질 한 조각을 구면 위의 작은 면 네 개로 */
        const patch3 = (i) => { const b = Math.floor(i / 16), m = i % 16, z1 = 1 - b / 4, z0 = z1 - .25, a1 = Math.asin(z1), a0 = Math.asin(z0), P = (l, w) => { const a = l / 16 * 2 * PI; return [Math.cos(w) * Math.cos(a), Math.cos(w) * Math.sin(a), Math.sin(w)]; }, o = [], c = M.mixColor('#f0892a', i % 3 ? '#ffb45c' : '#e0720f', .12 + (i * 7 % 5) * .05); for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { const l0 = m + x / 2, l1 = l0 + .5, w0 = lp(a0, a1, y / 2), w1 = lp(a0, a1, (y + 1) / 2); o.push({ v: a1 > 1.5 && y ? [P(l0, w0), P(l1, w0), P(l0, w1)] : a0 < -1.5 && !y ? [P(l0, w0), P(l1, w1), P(l0, w1)] : [P(l0, w0), P(l1, w0), P(l1, w1), P(l0, w1)], c, sm: 1 }); } return o; };
        const pa = (o) => 'M' + o.map((p) => p.map((x) => x.toFixed(1)).join()).join('L') + 'Z', disk = (c, r) => 'M' + (c[0] - r) + ',' + c[1] + 'a' + r + ',' + r + ' 0 1 0 ' + 2 * r + ',0a' + r + ',' + r + ' 0 1 0 ' + (-2 * r) + ',0Z';
        const scene = () => { const out = [], P = q * (T + 12); for (let j = 0; j < g; j++) out.push({ raw: disk([cc(j)[0] + 4, cc(j)[1] + 6], R), f: '#94bdd8', op: .35 }, { raw: disk(cc(j), R), f: '#fbfdff', c: '#b89a63', w: 3 }); const D3 = V.is3d(), sk = []; out.push(D3 ? { sh: [0, 0, -1.02], r: .8, op: .24 } : { raw: 'M95,248a56,11 0 1 0 112,0a56,11 0 1 0 -112,0Z', f: '#122a49', op: .18 }, { ball: [0, 0, 0], r: D3 ? .965 : 1, c: '#fbe3b0' }); const fly = []; for (let i = 0; i < T; i++) { const w = clamp((P - i) / 12, 0, 1); if (w <= 0 && D3) { sk.push(...patch3(i)); } else if (w <= 0) { const p = patch(i); if (p.n[2] > -.24) { const col = shadeC('#f0892a', Math.max(.05, v3.dot(p.n, LT))); out.push({ raw: pa(p.o), f: col, c: M.mixColor(col, '#7a3a08', .25), w: .8 }); } } else fly.push([i, w]); } if (sk.length) out.push({ open: sk }); fly.forEach(([i, w]) => { const c = cell(i), col = M.mixColor('#f0892a', i % 3 === 0 ? '#ffd08a' : '#d86a14', .18 + (i % 5) * .05); let o = c; if (w < 1) { const p = patch(i).o, e = w * w * (3 - 2 * w); o = c.map((x, m) => [lp(p[m][0], x[0], e), lp(p[m][1], x[1], e) - 60 * Math.sin(PI * e)]); } out.push({ raw: pa(o), f: col, c: '#b0560f', w: 1 }); }); out.push({ t: '반지름이 같은 원 ' + g + '개', at: [470, 402], sz: 20 }); if (g < 4 && q > .5) out.push({ t: '남은 껍질', at: [118, 402], sz: 19, c: RED }); return out; };
        const fb = h('div'), sQ = M.slider({ label: '껍질 옮기기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { run.stop(); q = v / 100; V.draw(); if (v === 100) judge(); else M.clear(fb); } });
        const judge = () => { M.clear(fb).append(g === 4 ? say('껍질이 원 <b>4개</b>를 꼭 맞게 채웠어요! 구의 겉넓이는 반지름의 길이가 같은 원의 넓이의 4배, 곧 <b>4πr<sup>2</sup></b>이에요.', 'good') : say(g < 4 ? '원을 모두 채우고도 껍질이 남았어요. 원의 개수를 다시 정해 봐요.' : '껍질을 다 썼는데 빈 원이 남았어요. 원의 개수를 다시 정해 봐요.', 'bad')); if (g === 4) { V.win([471, 146], false); M.cheer('껍질로 원 네 개를 딱!'); } };
        const back = () => { run.stop(); q = 0; sQ.set(0); M.clear(fb); V.draw(); };
        const sG = M.stepperNum({ label: '채울 원의 개수', min: 1, max: 6, value: g, onChange: (v) => { g = v; back(); } });
        const go = () => { back(); run.go(3600, (x) => { q = x; sQ.set(Math.round(x * 100)); V.draw(); }, judge); };
        lay(box, [V.box, V.bar], [M.info('귤은 완전한 구라고 생각해요. 오른쪽 원의 반지름은 귤의 반지름과 같아요. 껍질을 남김없이 옮겨 붙이면 원을 몇 개 채울지 예상해요.'), sG.el, sQ.el, h('div', { class: 'ctrls' }, M.btn('껍질 벗겨 붙이기', go, 'primary'), M.btn('처음으로', back)), fb]);
        V.set(scene); clean = () => { run.stop(); V.stop(); };
      }
      function trio() {
        let r = 3; const V = View(640, 420, { sc: 30, cy: 330, yaw: 20, pitch: 14 });
        const scene = () => { const w = .9 + r * .34, out = []; [-7, 0, 7].forEach((x, i) => { const o = beside(V, x), cy = rev([[w, 0], [w, 2 * w]], GLASS, { off: o }); out.push({ sh: o, r: w, op: .2 }, { b: cy, part: 'back', op: .28 }); if (i === 0) out.push({ b: rev([[w, 0], [0, 2 * w]], RED, { off: o }), hid: false, ew: 1.6 }); else if (i === 1) out.push({ ball: v3.add(o, [0, 0, w]), r: w * .994, c: ORG }); else out.push({ b: rev([[w * .995, 0], [w * .995, 2 * w]], BLUE, { off: o }), hid: false, ew: 1.6 }); out.push({ b: cy, part: 'front', op: .13, ew: 2 }, { t: ['원뿔', '구', '원기둥'][i], p: v3.add(o, [0, 0, 0]), dy: 50, sz: 23 }); }); return out; };
        const rd = h('div', { class: 'm7-read' }), pi = (a, b) => { const x = M.fracHTML(a, b); return (x === '1' ? '' : x) + 'π cm<sup>3</sup>'; }, upd = () => { const c = r * r * r; M.clear(rd).append(rr('원뿔의 부피', pi(2 * c, 3)), rr('구의 부피', pi(4 * c, 3)), rr('원기둥의 부피', pi(2 * c, 1))); V.draw(); };
        const sR = M.slider({ label: '반지름의 길이', min: 1, max: 6, value: r, fmt: (v) => v + ' cm', onInput: (v) => { r = v; upd(); } });
        const q = ask([{ q: '원뿔에 가득 담은 물이 1컵이라면, 구와 원기둥에는 각각 몇 컵이 들어갈까요?', ch: ['구 2컵, 원기둥 4컵', '구 1컵, 원기둥 3컵', '구 2컵, 원기둥 3컵', '구 3컵, 원기둥 4컵'], a: 2, hint: '반지름의 길이를 3 cm로 맞추고 세 부피를 비교해 봐요.', ex: '반지름의 길이를 바꾸어도 원뿔 : 구 : 원기둥 = <b>1 : 2 : 3</b>이에요.' }], () => { V.win([0, 0, 2]); M.cheer('세 도형의 비밀을 풀었어요!'); });
        lay(box, [V.box, V.bar], [M.info('원뿔과 원기둥의 높이는 모두 구의 지름의 길이와 같아요.'), sR.el, rd, q]); V.set(scene); upd(); clean = () => V.stop();
      }
      vol();
      return () => clean();
    },
  });

  /* 다른 파일(solid.js 작업대, g1x.js 캐러멜)에서 함께 쓰는 도구 */
  M.m7 = { v3, vu, vlen, vavg, normal, mk, ngon, rot0, loft, rev, hull, boxB, arc, RAW, SQ, View, Run, rr, lay, say, card, NM };

  /* ========== 9. 보스 퀴즈 ========== */
  const bipy = () => mk([...ngon(3, 1.6, -PI / 2 + .5).map((p) => [p[0], p[1], 2.2]), [0, 0, 4.46], [0, 0, -.06]], [[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 1, 4], [1, 2, 4], [2, 0, 4]], VIO);
  const QZ = [
    { q: '육각기둥 모양 뼈대를 막대로 만들어요. 모서리에 쓸 막대는 모두 몇 개 필요할까요?', fig: () => pic(420, 230, { sc: 48, cy: 192, yaw: 16, pitch: 24 }, [{ sh: [0, 0, 0], r: 1.8 }, { b: loft(ngon(6, 1.8, rot0(6)), 0, ngon(6, 1.8, rot0(6)), 2.8, BLUE, { cb: ORG }) }]), choices: ['12개', '18개', '8개', '24개'], a: 1, ex: '두 밑면에 6개씩, 옆에 6개가 있어요. 6 × 3 = 18(개)예요.' },
    { q: '모서리가 16개인 각뿔이 있어요. 이 각뿔의 면은 모두 몇 개인가요?', choices: ['8개', '10개', '16개', '9개'], a: 3, ex: '각뿔의 모서리의 개수는 밑면의 변의 개수의 2배이므로 16 ÷ 2 = 8, 팔각뿔이에요. 옆면 8개와 밑면 1개로 면은 9개예요.' },
    { q: '크기가 같은 정사면체 두 개를 한 면끼리 꼭 맞닿게 붙였어요. 이 입체도형이 정다면체가 아닌 까닭은?', fig: () => pic(420, 250, { sc: 46, cy: 222, yaw: 14, pitch: 14 }, [{ sh: [0, 0, 0], r: 1 }, { b: bipy() }]), choices: ['각 꼭짓점에 모인 면의 개수가 모두 같지는 않아서', '면이 모두 합동은 아니어서', '면이 정다각형이 아니어서', '면의 개수가 짝수여서'], a: 0, ex: '면은 모두 합동인 정삼각형이지만, 위와 아래 꼭짓점에는 면이 3개, 가운데 꼭짓점에는 면이 4개 모여요.' },
    { q: '한 꼭짓점에 정오각형인 면이 3개씩 모인 정다면체는 무엇인가요?', choices: ['정육면체', '정팔면체', '정십이면체', '정이십면체'], a: 2, ex: '면이 정오각형인 정다면체는 정십이면체뿐이에요.' },
    { q: '두 밑면의 반지름의 길이가 2 cm, 5 cm이고 높이가 4 cm인 원뿔대가 있어요. 회전축을 포함하는 평면으로 자를 때 생기는 단면의 넓이는?', fig: () => pic(420, 230, { sc: 40, cy: 178, yaw: 0, pitch: 20 }, [{ sh: [0, 0, 0], r: 3 }, { b: rev([[3, 0], [1.2, 2.4]], TEAL, { cb: '#7ecfc4' }) }, { ln: [[0, 0, 2.4], [1.2, 0, 2.4]], c: RED, w: 3 }, { t: '2 cm', p: [.6, 0, 2.4], dy: -26, sz: 18 }, { t: '5 cm', p: [0, 0, 0], dy: 40, dx: 60, sz: 18 }, { ln: [[0, 0, 0], [3, 0, 0]], c: RED, w: 3, da: '6 5' }, { ln: [[3.3, 0, 0], [3.3, 0, 2.4]], c: '#8a5a12', w: 2.5 }, { t: '4 cm', p: [3.3, 0, 1.2], dx: 32, c: '#8a5a12', sz: 18 }]), choices: ['14 cm²', '28 cm²', '20 cm²', '56 cm²'], a: 1, ex: '단면은 윗변이 4 cm, 아랫변이 10 cm, 높이가 4 cm인 사다리꼴이에요. ' + fr(1, 2) + ' × (4 + 10) × 4 = 28 (cm²)예요.' },
    { q: '밑면의 반지름의 길이가 6 cm인 원기둥 모양 그릇에 물이 4 cm 높이로 들어 있어요. 이 물을 밑면의 반지름의 길이가 4 cm인 원기둥 모양 그릇에 모두 옮기면 물의 높이는? (물은 넘치지 않아요.)', choices: ['6 cm', '8 cm', '9 cm', '12 cm'], a: 2, ex: '물의 부피는 36π × 4 = 144π (cm³)예요. 새 그릇의 밑넓이는 16π cm²이므로 높이는 144π ÷ 16π = 9 (cm)예요.' },
    { q: '밑면이 가로 6 cm, 세로 5 cm인 직사각형이고 높이가 7 cm인 사각뿔의 부피는?', choices: ['70 cm³', '105 cm³', '140 cm³', '210 cm³'], a: 0, ex: fr(1, 3) + ' × (6 × 5) × 7 = 70 (cm³)예요.' },
    { q: '밑면의 반지름의 길이가 3 cm, 높이가 8 cm인 원기둥 모양 통의 겉면을 뚜껑과 바닥까지 모두 색칠해요. 색칠할 넓이는?', choices: ['48π cm²', '57π cm²', '72π cm²', '66π cm²'], a: 3, ex: '밑넓이는 9π cm², 옆넓이는 6π × 8 = 48π (cm²)예요. 9π × 2 + 48π = 66π (cm²)예요.' },
    { q: '밑면의 반지름의 길이가 4 cm, 모선의 길이가 9 cm인 원뿔의 겉넓이는?', choices: ['36π cm²', '52π cm²', '88π cm²', '40π cm²'], a: 1, ex: '옆넓이는 ' + fr(1, 2) + ' × 9 × 8π = 36π (cm²), 밑넓이는 16π cm²예요. 더하면 52π cm²예요.' },
    { q: '반지름의 길이가 6 cm인 구 모양 찰흙을 남김없이 써서 반지름의 길이가 3 cm인 구를 여러 개 빚어요. 모두 몇 개를 만들 수 있나요?', choices: ['8개', '2개', '4개', '6개'], a: 0, ex: '큰 구의 부피는 288π cm³, 작은 구의 부피는 36π cm³예요. 288π ÷ 36π = 8(개)예요.' },
    { q: '반지름의 길이가 4 cm인 반구의 겉넓이는?', fig: () => pic(420, 210, { sc: 56, cy: 72, yaw: 0, pitch: 20 }, [{ sh: [0, 0, -1.9], r: 1.2 }, { b: rev(arc(2, 0, -90, 0, 14), ORG, { ct: '#f6c98a' }) }, { ln: [[0, 0, 0], [2, 0, 0]], c: RED, w: 3 }, { t: '4 cm', p: [1, 0, 0], dy: -16, sz: 18 }]), choices: ['16π cm²', '32π cm²', '64π cm²', '48π cm²'], a: 3, ex: '구의 겉넓이의 절반은 32π cm²이고, 평평한 면인 원의 넓이는 16π cm²예요. 더하면 48π cm²예요.' },
  ];
  M.reg('g1u7a9', {
    unit: U, sec: 5, order: 1, page: 237, kind: 'quiz', title: 'Ⅶ단원 보스 퀴즈',
    scene: { icon: '★', tag: '입체도형 박물관의 마지막 방', html: '세고, 돌리고, 자르고, 붓고, 펼치며 알아낸 것을 모두 꺼낼 시간이에요. 답을 고르기 전에 <b>머릿속에서 도형을 한 바퀴</b> 돌려 보세요.', q: '숨은 면까지 빠뜨리지 않고 셈할 수 있을까?' },
    concept: '<ul><li>n각기둥과 n각뿔대: 면 (n + 2)개, 모서리 3n개, 꼭짓점 2n개 / n각뿔: 면 (n + 1)개, 모서리 2n개, 꼭짓점 (n + 1)개</li><li>정다면체: 정사면체, 정육면체, 정팔면체, 정십이면체, 정이십면체</li><li>(기둥의 부피) = (밑넓이) × (높이), (뿔의 부피) = ' + fr(1, 3) + ' × (밑넓이) × (높이)</li><li>(기둥의 겉넓이) = (밑넓이) × 2 + (옆넓이), (뿔의 겉넓이) = (밑넓이) + (옆넓이)</li><li>반지름의 길이가 r인 구: 부피 ' + fr(4, 3) + 'πr<sup>3</sup>, 겉넓이 4πr<sup>2</sup></li></ul>',
    notes: { ask: ['식을 쓰기 전에 부피와 겉넓이 중 무엇을 묻는지 확인했나요?', '밑면이 몇 개인지 어떻게 알 수 있나요?'], err: ['뿔의 부피에서 ' + fr(1, 3) + '을 빠뜨림', '반구의 겉넓이에서 평평한 면을 빠뜨림'], min: 15 },
    mount(el) { M.d3.ensure(); el.append(M.quiz(QZ.map((q) => Object.assign({}, q, q.fig ? { fig: q.fig() } : {})))); },
  });

  /* ================= 수업 도구용 자료 ================= */
  const R = M.rand;
  M.genBank[U] = [
    () => { const n = R(3, 12), k = M.pick(['기둥', '뿔대']); return { q: NM[n] + '각' + k + '의 모서리는 모두 몇 개인가?', n: 3 * n }; },
    () => { const n = R(3, 12), t = R(0, 1); return { q: NM[n] + '각' + (t ? '뿔' : '뿔대') + '의 면은 모두 몇 개인가?', n: n + (t ? 1 : 2) }; },
    () => { const n = R(3, 12); return { q: '모서리가 ' + 2 * n + '개인 각뿔의 꼭짓점은 모두 몇 개인가?', n: n + 1 }; },
    () => { const a = R(3, 9), b = 2 * R(2, 5), c = R(4, 10); return { q: '밑면이 밑변의 길이 ' + a + ' cm, 높이 ' + b + ' cm인 삼각형이고 높이가 ' + c + ' cm인 삼각기둥의 부피는 몇 cm³인가?', n: a * b / 2 * c }; },
    () => { const r = R(2, 6), t = 3 * R(1, 4); return { q: '밑면의 반지름의 길이가 ' + r + ' cm, 높이가 ' + t + ' cm인 원뿔의 부피가 aπ cm³일 때, a의 값은?', n: r * r * t / 3 }; },
    () => { const r = R(2, 6), t = R(3, 10); return { q: '밑면의 반지름의 길이가 ' + r + ' cm, 높이가 ' + t + ' cm인 원기둥의 겉넓이가 aπ cm²일 때, a의 값은?', n: 2 * r * r + 2 * r * t }; },
    () => { const r = R(2, 6), l = r + R(2, 6); return { q: '밑면의 반지름의 길이가 ' + r + ' cm, 모선의 길이가 ' + l + ' cm인 원뿔의 겉넓이가 aπ cm²일 때, a의 값은?', n: r * r + r * l }; },
    () => { const r = 3 * R(1, 3), t = R(0, 1); return { q: '반지름의 길이가 ' + r + ' cm인 구의 ' + (t ? '부피가 aπ cm³' : '겉넓이가 aπ cm²') + '일 때, a의 값은?', n: t ? 4 * r * r * r / 3 : 4 * r * r }; },
  ];
  M.detectCases.push(
    [U, '밑면의 반지름의 길이가 2 cm, 높이가 5 cm인 원기둥의 겉넓이 구하기', ['(밑넓이) = π × 2² = 4π (cm²)', '(옆넓이) = 2π × 2 × 5 = 20π (cm²)', '(겉넓이) = 4π + 20π = 24π (cm²)'], 2, '원기둥의 밑면은 위와 아래에 하나씩 2개예요. 밑넓이를 두 번 더해야 해요.', '4π × 2 + 20π = 28π (cm²)'],
    [U, '밑면의 반지름의 길이가 6 cm, 높이가 8 cm, 모선의 길이가 10 cm인 원뿔의 부피 구하기', ['(밑넓이) = π × 6² = 36π (cm²)', '(부피) = 1/3 × 36π × 10', '= 120π (cm³)'], 1, '부피를 구할 때는 모선의 길이가 아니라 높이 8 cm를 곱해야 해요.', '1/3 × 36π × 8 = 96π (cm³)'],
    [U, '모서리가 12개인 각뿔의 이름과 면의 개수 구하기', ['각뿔의 모서리의 개수는 밑면의 변의 개수의 3배이다', '12 ÷ 3 = 4이므로 사각뿔이다', '사각뿔의 면은 4 + 1 = 5(개)이다'], 0, '각뿔에는 윗면이 없어서 모서리의 개수가 밑면의 변의 개수의 2배예요. 3배인 것은 각기둥과 각뿔대예요.', '12 ÷ 2 = 6이므로 육각뿔이고, 면은 7개이다'],
    [U, '반지름의 길이가 3 cm인 구의 부피와 겉넓이 구하기', ['(부피) = 4/3 × π × 3³', '= 36π (cm³)', '(겉넓이) = 4π × 3² = 36π (cm²)'], -1, '반지름의 길이가 3 cm이면 부피와 겉넓이의 수가 우연히 같아요. 단위는 서로 달라요.', '부피 36π cm³, 겉넓이 36π cm²']
  );
  M.raidBank.push(
    [U, '정다면체가 아닌 것은?', ['정십이면체', '정팔면체', '정십면체', '정이십면체'], 2],
    [U, '원뿔을 회전축을 포함하는 평면으로 자를 때 생기는 단면은?', ['이등변삼각형', '원', '직사각형', '사다리꼴'], 0],
    [U, '뿔의 부피는 밑면이 합동이고 높이가 같은 기둥의 부피의 몇 배일까?', ['1/2배', '1/3배', '2/3배', '1/4배'], 1],
    [U, '구의 겉넓이는 반지름의 길이가 같은 원의 넓이의 몇 배일까?', ['2배', '3배', '6배', '4배'], 3]
  );
  M.gradeTasks.push({ u: U, q: '밑면인 원의 반지름의 길이가 5 cm, 모선의 길이가 8 cm인 원뿔의 겉넓이를 구하는 풀이 과정과 답을 쓰시오.', a: ['밑넓이는 π × 5² = 25π (cm²)이다.', '옆면인 부채꼴의 호의 길이는 2π × 5 = 10π (cm)이다.', '옆넓이는 8 × 10π = 80π (cm²)이다.', '따라서 겉넓이는 25π + 80π = 105π (cm²)이다.'],
    c: [['밑넓이를 바르게 구하였다', 1, 1, 'π × 5² = 25π (cm²)로 바르게 구했어요.'], ['부채꼴의 호의 길이가 밑면의 둘레의 길이와 같음을 이용하였다', 1, 1, '호의 길이 10π cm를 바르게 구했어요.'], ['옆넓이를 바르게 구하였다', 2, 0, '부채꼴의 넓이에는 1/2을 곱해야 해요. 1/2 × 8 × 10π = 40π (cm²)예요.'], ['밑넓이와 옆넓이를 더하여 겉넓이를 바르게 구하였다', 1, 0, '더하는 방법은 맞았지만 옆넓이가 틀려 답이 달라졌어요. 바른 답은 65π cm²예요.']] });
})();
