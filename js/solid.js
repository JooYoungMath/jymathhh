/* 실제 3D 입체도형 (three.js 0.169, assets/vendor/three.module.min.js, 필요할 때만 읽음)
   M.solid.ok()      3D를 쓸 수 있는가 (가벼운 모드이거나 WebGL2가 없으면 false → 부르는 쪽이 SVG로 그린다)
   M.solid.layer({ svg, box, st, W, H, ready, lost })  g1u7.js의 View 아래에 까는 3D 화면. SVG와 똑같은 평행투영이라 글자와 그림이 어긋나지 않는다.
       .on  준비됐는가   .draw(items)  그리기 예약   .free()  자원 모두 돌려주기
     items: {b 볼록한 입체, part, op, ew, ec, hid} {open:[낱장 면]} {wed:{prof,a0,deg,c,fc}} {ball,r,c} {ln,close,f,c,w,da} {sh 바닥 그림자 자리} {cubes:[가로,세로,높이], wrap}
   화면은 바뀔 때만 그리고, WebGL 화면은 언제나 하나만 둔다.
   M.pages['lab-solid']  입체도형 작업대 (아래쪽) */
(function () {
  const { h, s, fr } = M, PI = Math.PI, D2R = PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lp = (a, b, t) => a + (b - a) * t;
  const FILE = 'assets/vendor/three.module.min.js';
  let T = null, loading = null, cur = null, broken = false, desk = null;
  const lite = () => document.body.classList.contains('lite');
  const can = () => !!window.WebGL2RenderingContext; /* 정말 켜지는지는 처음 만들 때 확인하고, 안 되면 SVG로 돌아간다 */
  const ok = () => !broken && !lite() && can();
  const load = () => (loading = loading || import((window.__ov && window.__ov[FILE]) || new URL(FILE, document.baseURI).href).then((m) => (T = m), (e) => { broken = true; loading = null; throw e; }));
  M.addCss('solid', `
    .jm3-box { position: relative; background: radial-gradient(120% 90% at 34% 12%, rgba(255,254,249,.94) 0, rgba(253,244,224,.86) 40%, rgba(241,220,180,.66) 80%, rgba(227,195,145,.45) 100%), url(assets/tex/wood.webp) 0 0 / 360px, #f1dcb4; }
    .jm3-box > canvas.jm3 { position: absolute; left: 0; top: 0; display: block; pointer-events: none; }
    .jm3-box > svg { position: relative; }
    .jm3-box > svg:focus-visible { outline: 4px solid #ffb84d; outline-offset: -5px; border-radius: 14px; }
  `);

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const newell = (p) => { const n = [0, 0, 0]; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); } return unit(n); };

  /* ---------- 모양 만들기 ---------- */
  class Buf {
    constructor() { this.p = []; this.n = []; this.c = []; }
    tri(a, b, c, na, nb, nc, col, k) { const w = dot(cross(sub(b, a), sub(c, a)), na) + 0; if (w < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; } [[a, na], [b, nb], [c, nc]].forEach(([q, m]) => { this.p.push(q[0], q[1], q[2]); this.n.push(m[0], m[1], m[2]); const g = k ? k(q) : 1; this.c.push(col.r * g, col.g * g, col.b * g); }); }
    geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return g; }
  }
  /* 아래쪽은 조금 어둡고 위쪽은 조금 밝게: 평평한 면도 살아 보인다 */
  const shadeZ = (z0, z1) => (z1 - z0 < .05 ? null : (q) => .84 + .2 * (q[2] - z0) / (z1 - z0));
  const zr = (v) => v.reduce((a, p) => [Math.min(a[0], p[2]), Math.max(a[1], p[2])], [1e9, -1e9]);
  const bodyGeo = (b) => {
    const B = new Buf(), C = new T.Color(), adj = b.F.some((f) => f.sm) ? b.v.map(() => []) : null, k = shadeZ(...zr(b.v));
    if (adj) b.F.forEach((f) => f.sm && f.v.forEach((i) => adj[i].push(f.n)));
    b.F.forEach((f) => { C.set(f.c); const ns = f.v.map((i) => { if (!f.sm) return f.n; const m = [0, 0, 0]; adj[i].forEach((n) => { if (dot(n, f.n) > .72) { m[0] += n[0]; m[1] += n[1]; m[2] += n[2]; } }); return unit(m); }); for (let j = 1; j + 1 < f.v.length; j++) B.tri(b.v[f.v[0]], b.v[f.v[j]], b.v[f.v[j + 1]], ns[0], ns[j], ns[j + 1], C, k); });
    return B.geo();
  };
  const openGeo = (fs) => {
    const B = new Buf(), C = new T.Color(), key = (p) => p.map((x) => Math.round(x * 500)).join(), at = new Map(), z = zr(fs.flatMap((f) => f.v)), k = z[1] - z[0] > .6 ? shadeZ(...z) : null;
    let pv = null; const N = fs.map((f) => { let n = newell(f.v); if (f.sm) { if (pv && dot(pv, n) < 0) n = n.map((x) => -x); pv = n; f.v.forEach((p) => { const q = key(p); if (!at.has(q)) at.set(q, []); at.get(q).push(n); }); } return n; });
    fs.forEach((f, i) => { C.set(f.c); const n = N[i], ns = f.v.map((p) => { if (!f.sm) return n; const m = [0, 0, 0]; at.get(key(p)).forEach((q) => { if (dot(q, n) > .72) { m[0] += q[0]; m[1] += q[1]; m[2] += q[2]; } }); return unit(m); }); for (let j = 1; j + 1 < f.v.length; j++) B.tri(f.v[0], f.v[j], f.v[j + 1], ns[0], ns[j], ns[j + 1], C, k); });
    return B.geo();
  };
  const wedGeo = (w) => {
    const pf = w.prof, m = pf.length, B = new Buf(), C = new T.Color(w.c), F = new T.Color(w.fc || '#e08a2c'), N = Math.max(2, Math.ceil(w.deg / 5)), k = shadeZ(...zr(pf.map((p) => [0, 0, p[1]])));
    let ar = 0; pf.forEach((p, i) => { const q = pf[(i + 1) % m]; ar += p[0] * q[1] - q[0] * p[1]; });
    const ns = pf.map((p, i) => { const q = pf[(i + 1) % m], l = Math.hypot(q[1] - p[1], p[0] - q[0]) || 1, e = ar > 0 ? 1 : -1; return [(q[1] - p[1]) / l * e, (p[0] - q[0]) / l * e]; });
    const vn = (i, seg) => { const a = ns[(i + m - 1) % m], b = ns[i], c = ns[seg]; if (a[0] * b[0] + a[1] * b[1] < .9) return c; const l = Math.hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
    const at = (p, t) => [p[0] * Math.cos(t), p[0] * Math.sin(t), p[1]], nn = (q, t) => [q[0] * Math.cos(t), q[0] * Math.sin(t), q[1]];
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, p = pf[i], q = pf[j]; if (p[0] < .01 && q[0] < .01) continue; const a = vn(i, i), b = vn(j, i); for (let x = 0; x < N; x++) { const t0 = (w.a0 + w.deg * x / N) * D2R, t1 = (w.a0 + w.deg * (x + 1) / N) * D2R; if (p[0] > .005) B.tri(at(p, t0), at(p, t1), at(q, t0), nn(a, t0), nn(a, t1), nn(b, t0), C, k); if (q[0] > .005) B.tri(at(q, t0), at(p, t1), at(q, t1), nn(b, t0), nn(a, t1), nn(b, t1), C, k); } }
    if (w.deg < 359.9) { const tr = T.ShapeUtils.triangulateShape(pf.map((p) => new T.Vector2(p[0], p[1])), []); [[w.a0, -1], [w.a0 + w.deg, 1]].forEach(([d, sg]) => { const t = d * D2R, n = [-Math.sin(t) * sg, Math.cos(t) * sg, 0]; tr.forEach((q) => B.tri(at(pf[q[0]], t), at(pf[q[1]], t), at(pf[q[2]], t), n, n, n, F, k)); }); }
    return { geo: B.geo(), hard: pf.map((p, i) => { const a = ns[(i + m - 1) % m], b = ns[i]; return p[0] > .01 && a[0] * b[0] + a[1] * b[1] < .9; }), at };
  };
  const blob = (dark) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); (dark ? [[0, 'rgba(12,32,60,.95)'], [.55, 'rgba(12,32,60,.62)'], [.8, 'rgba(12,32,60,.2)'], [1, 'rgba(12,32,60,0)']] : [[0, 'rgba(255,255,255,.95)'], [.5, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]).forEach(([o, x]) => r.addColorStop(o, x)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };

  /* ---------- 3D 화면 ---------- */
  function layer(o) {
    let gone = false; const L = { on: false, draw() {}, free() { gone = true; } }; if (!ok()) return L;
    load().then(() => setTimeout(() => { if (gone || !o.svg.isConnected || !ok()) return; if (cur) cur.free(); try { (desk = desk || makeDesk()).attach(o, L); } catch (e) { broken = true; L.free(); desk = null; o.lost && o.lost(); } }, 20), () => {});
    return L;
  }
  /* 그리는 판은 하나만 만들어 활동끼리 돌려 쓰고, 20초 동안 쓰지 않으면 WebGL까지 모두 돌려준다 */
  function makeDesk() {
      let svg, box, st, W, H, o, L = null, kill = 0;
      const cv = document.createElement('canvas'); cv.className = 'jm3'; cv.setAttribute('aria-hidden', 'true');
      const R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' });
      R.setClearColor(0, 0); R.debug.checkShaderErrors = false; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
      const S = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 400); cam.matrixAutoUpdate = false; S.matrixWorldAutoUpdate = true;
      const hemi = new T.HemisphereLight('#ffffff', '#cfe0ef', 2.2), key = new T.DirectionalLight('#fff8ea', 2.15), fill = new T.DirectionalLight('#e8f4ff', 1.35); hemi.position.set(0, 0, 1);
      key.castShadow = true; key.shadow.mapSize.set(640, 640); key.shadow.radius = 5; key.shadow.bias = -.0009; key.shadow.normalBias = .02; S.add(hemi, key, key.target, fill, fill.target);
      const tDark = blob(true), tGlow = blob(false), plane = new T.PlaneGeometry(1, 1), sph = new T.SphereGeometry(1, 48, 32), cyl = new T.CylinderGeometry(1, 1, 1, 10, 1, true).rotateX(PI / 2), dotG = new T.SphereGeometry(1, 10, 8);
      const glow = new T.Mesh(plane, new T.MeshBasicMaterial({ map: tGlow, transparent: true, depthWrite: false, opacity: .8 })); glow.renderOrder = -9;
      const floor = new T.Mesh(plane, new T.ShadowMaterial({ color: '#0c2a4d', transparent: true, opacity: .2, depthWrite: false })); floor.receiveShadow = true; floor.renderOrder = -8; floor.scale.setScalar(400); S.add(glow, floor);
      const mats = () => new T.MeshPhongMaterial({ vertexColors: true, shininess: 26, specular: '#2c3238', side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.2, polygonOffsetUnits: 1.5 });
      const pool = { body: [], ball: [], flat: [], sh: [], cube: [] }, use = { body: 0, ball: 0, flat: 0, sh: 0, cube: 0 };
      const slot = (k, make) => { const a = pool[k]; let m = a[use[k]]; if (!m) { m = make(); a.push(m); S.add(m); } use[k]++; m.visible = true; return m; };
      const lines = new Map(), LM = new Map(); const mtx = new T.Matrix4(), q4 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), Z = new T.Vector3(0, 0, 1), col = new T.Color(), sc3 = new T.Vector3();
      const seg = (mode, op, p, q, r, c, ends) => { const k = mode + '|' + Math.round(op * 20) / 20; if (!lines.has(k)) lines.set(k, { seg: [], dot: [] }); const g = lines.get(k); g.seg.push([p, q, r, c]); if (ends) g.dot.push([p, r, c], [q, r, c]); };
      const mixP = (p, q, t) => [lp(p[0], q[0], t), lp(p[1], q[1], t), lp(p[2], q[2], t)];
      const line = (mode, op, p, q, w, c, da, ends) => { const r = w / 2 / st.sc; if (!da) return seg(mode, op, p, q, r, c, ends); const d = String(da).split(/[ ,]+/).map((x) => +x / st.sc), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (l < 1e-6) return; if (l < d[0] * .8) return seg(mode, op, p, q, r, c); const n = Math.min(160, Math.max(1, Math.round((l + d[1]) / (d[0] + d[1])))), u = (l + d[1]) / n; for (let i = 0; i < n; i++) seg(mode, op, mixP(p, q, i * u / l), mixP(p, q, Math.min(1, (i * u + d[0]) / l)), r, c); };
      /* 이어진 점선: 둥근 모서리에서도 무늬가 고르게 */
      const dashRun = (ps, mode, op, w, c, da) => { const d = String(da).split(/[ ,]+/).map((x) => +x / st.sc), r = w / 2 / st.sc, per = d[0] + d[1]; let s0 = 0; for (let i = 0; i + 1 < ps.length; i++) { const p = ps[i], q = ps[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); let a = 0; while (a < l - 1e-9) { const ph = (s0 + a) % per, onn = ph < d[0], left = (onn ? d[0] : per) - ph, b = Math.min(l, a + Math.max(left, 1e-4)); if (onn) seg(mode, op, mixP(p, q, a / l), mixP(p, q, b / l), r, c); a = b; } s0 += l; } };
      const chains = (es) => { const m = new Map(), out = []; es.forEach((e, i) => [e[0], e[1]].forEach((k) => { if (!m.has(k)) m.set(k, []); m.get(k).push(i); })); const used = new Set(); es.forEach((e, i) => { if (used.has(i)) return; used.add(i); const c = [e[0], e[1]]; for (;;) { const n = (m.get(c[c.length - 1]) || []).find((x) => !used.has(x)); if (n == null || c.length > 200) break; used.add(n); c.push(es[n][0] === c[c.length - 1] ? es[n][1] : es[n][0]); } out.push(c); }); return out; };
      const setLines = () => {
        LM.forEach((x) => x.forEach((m) => (m.count = 0, m.visible = false)));
        lines.forEach((g, k) => {
          const [mode, op] = k.split('|'); let x = LM.get(k); const mk = (geo, n) => { const mt = new T.MeshBasicMaterial({ transparent: +op < 1, opacity: +op, depthWrite: mode === 'vis' && +op >= 1, depthTest: mode !== 'top', depthFunc: mode === 'hid' ? T.GreaterDepth : T.LessEqualDepth }), m = new T.InstancedMesh(geo, mt, n); m.frustumCulled = false; m.renderOrder = mode === 'hid' ? 5 : 7; m.cap = n; S.add(m); return m; };
          if (!x) LM.set(k, (x = []));
          [[cyl, g.seg], [dotG, g.dot]].forEach(([geo, a], i) => {
            if (!a.length) return; let m = x[i]; if (!m || m.cap < a.length) { if (m) { S.remove(m); m.material.dispose(); m.dispose(); } m = x[i] = mk(geo, Math.ceil(a.length * 1.5) + 16); } m.visible = true; m.count = a.length;
            a.forEach((e, j) => { if (i === 0) { v1.set(...e[0]); v2.set(...e[1]).sub(v1); const l = v2.length() || 1e-6; q4.setFromUnitVectors(Z, v2.clone().divideScalar(l)); mtx.compose(v1.addScaledVector(v2, .5), q4, sc3.set(e[2], e[2], l)); m.setColorAt(j, col.set(e[3])); } else { q4.identity(); mtx.compose(v1.set(...e[0]), q4, sc3.setScalar(e[1])); m.setColorAt(j, col.set(e[2])); } m.setMatrixAt(j, mtx); });
            m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
          });
        }); lines.clear();
      };
      const mesh = () => { const m = new T.Mesh(new T.BufferGeometry(), mats()); m.castShadow = m.receiveShadow = true; return m; };
      const looks = (m, op, glass) => { const t = m.material, tr = op < .995; if (t.transparent !== tr) { t.transparent = tr; t.needsUpdate = true; } t.opacity = op; t.depthWrite = !glass; m.castShadow = !glass; m.receiveShadow = !glass; m.renderOrder = glass ? 3 : tr ? 2 : 0; t.shininess = glass ? 90 : 26; t.polygonOffsetFactor = glass ? .4 : 1.2; };
      let live = false, items = [], raf = 0, ext = 0, trig = [1, 0, 1, 0];
      const camv = (n) => { const [cy, sy, cp, sp] = trig, y = n[0] * sy + n[1] * cy; return -y * cp + n[2] * sp; };
      const edges = (b, x, glass) => {
        const fr = b.F.map((f) => camv(f.n) > 1e-4), ec = x.ec || b.ec || M.mixColor(b.c, '#031024', .58), w = x.ew || b.ew || 2.6, hid = x.hid !== false && b.hid !== false, back = [];
        b.E.forEach((e) => { const f = e.f.map((i) => fr[i]), any = f.some(Boolean), all = f.every(Boolean); if (x.part !== 'back' && (e.hard ? any : any && !all)) line('vis', 1, b.v[e.a], b.v[e.b], e.hard ? w : w * .8, ec, null, e.hard && w > 2.2); else if (e.hard && !any && (glass ? x.part !== 'front' : hid)) back.push([e.a, e.b]); });
        const curved = b.F.some((f) => f.sm); if (back.length) (curved ? chains(back) : back).forEach((c) => (curved ? dashRun(c.map((i) => b.v[i]), glass ? 'vis' : 'hid', .55, w * .8, ec, '7 7') : line(glass ? 'vis' : 'hid', .55, b.v[c[0]], b.v[c[1]], w * .8, ec, '7 7')));
      };
      const sizeUp = () => { const r = svg.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), hh = Math.max(1, Math.round(r.height)), d = Math.min(2, devicePixelRatio || 1); if (cv.w !== w || cv.h !== hh || cv.d !== d) { cv.w = w; cv.h = hh; cv.d = d; R.setPixelRatio(d); R.setSize(w, hh, true); } cv.style.left = svg.offsetLeft + 'px'; cv.style.top = svg.offsetTop + 'px'; return [w, hh]; };
      const paint = (dry) => {
        raf = 0; if (!live) return; if (!cv.isConnected) return L.free(); if (lite()) { L.free(); o.lost && o.lost(); return; }
        const [w, hh] = sizeUp(), k = Math.min(w / W, hh / H), ox = (w - W * k) / 2, oy = (hh - H * k) / 2; if (w < 4) return;
        const cy = Math.cos(st.yaw * D2R), sy = Math.sin(st.yaw * D2R), cp = Math.cos(st.pitch * D2R), sp = Math.sin(st.pitch * D2R); trig = [cy, sy, cp, sp]; const u = st.sc;
        cam.left = (-ox / k - st.cx) / u; cam.right = ((w - ox) / k - st.cx) / u; cam.top = (st.cy + oy / k) / u; cam.bottom = (st.cy - (hh - oy) / k) / u; cam.updateProjectionMatrix();
        cam.matrix.set(cy, sy * sp, -sy * cp, -sy * cp * 200, -sy, cy * sp, -cy * cp, -cy * cp * 200, 0, cp, sp, sp * 200, 0, 0, 0, 1); cam.matrixWorld.copy(cam.matrix); cam.matrixWorldInverse.copy(cam.matrix).invert();
        for (const p in use) use[p] = 0; let fz = null, fo = 0, e2 = 1; const grow = (p) => { const r = Math.max(Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2])); if (r > e2) e2 = r; };
        items.forEach((x) => { if (!x) return;
          if (x.sh) { fz = fz == null ? x.sh[2] : Math.min(fz, x.sh[2]); const op = x.op == null ? .26 : x.op; fo = Math.max(fo, op); const m = slot('sh', () => { const q = new T.Mesh(plane, new T.MeshBasicMaterial({ map: tDark, transparent: true, depthWrite: false })); q.renderOrder = -7; return q; }); m.scale.set(x.r * 2.5, x.r * 2.5, 1); m.position.set(x.sh[0], x.sh[1], x.sh[2] - .02); m.material.opacity = Math.min(1, op * 1.5); grow([x.r, 0, 0]); }
          else if (x.b) { const b = x.b, op = x.op == null ? (b.op == null ? 1 : b.op) : x.op, glass = op < .6; b.v.forEach(grow); if (x.part !== 'back') { const m = slot('body', mesh); if (m.src !== b) { m.geometry.dispose(); m.geometry = bodyGeo(b); m.src = b; } looks(m, glass ? Math.max(.16, Math.min(.34, op * 1.35)) : op, glass); } edges(b, x, glass); }
          else if (x.open) { const gr = new Map(); x.open.forEach((f) => { f.v.forEach(grow); const a = f.op == null ? 1 : Math.round(f.op * 20) / 20; if (!gr.has(a)) gr.set(a, []); gr.get(a).push(f); if (!f.sm) f.v.forEach((p, i) => line('vis', 1, p, f.v[(i + 1) % f.v.length], x.ew || 2.4, f.st || M.mixColor(f.c, '#031024', .55), null, f.v.length < 12)); }); gr.forEach((fs, a) => { if (a <= 0) return; const m = slot('body', mesh); m.geometry.dispose(); m.geometry = openGeo(fs); m.src = null; looks(m, a, false); }); }
          else if (x.wed) { const w0 = x.wed, m = slot('body', mesh), g = wedGeo(w0), ec = M.mixColor(w0.c, '#031024', .55); m.geometry.dispose(); m.geometry = g.geo; m.src = null; looks(m, 1, false); w0.prof.forEach((p) => grow([p[0], p[1], 0])); const N = Math.max(2, Math.ceil(w0.deg / 5)); w0.prof.forEach((p, i) => { if (g.hard[i]) for (let j = 0; j < N; j++) line('vis', 1, g.at(p, (w0.a0 + w0.deg * j / N) * D2R), g.at(p, (w0.a0 + w0.deg * (j + 1) / N) * D2R), 2.4, ec); if (w0.deg < 359.9) [w0.a0, w0.a0 + w0.deg].forEach((d) => line('vis', 1, g.at(p, d * D2R), g.at(w0.prof[(i + 1) % w0.prof.length], d * D2R), 3, M.mixColor(w0.fc || '#e08a2c', '#031024', .5), null, true)); }); }
          else if (x.ball) { const op = x.op == null ? 1 : x.op, m = slot('ball', () => { const q = new T.Mesh(sph, new T.MeshPhongMaterial({ shininess: 60, specular: '#4a4f55' })); return q; }), t = m.material; t.color.set(x.c); const ghost = op < 1 && x.r < .4; if (t.transparent !== op < 1) { t.transparent = op < 1; t.needsUpdate = true; } t.opacity = op; t.depthTest = !ghost; t.depthWrite = !ghost; m.castShadow = m.receiveShadow = !ghost; m.renderOrder = ghost ? 8 : 0; m.position.set(...x.ball); m.scale.setScalar(x.r); grow(x.ball.map((q) => Math.abs(q) + x.r)); }
          else if (x.cubes) cubes(x, grow);
          else if (x.ln) { const c = x.c || '#112135', w = x.w || 3, ps = x.close ? x.ln.concat([x.ln[0]]) : x.ln, op = x.f ? .95 : x.op == null ? 1 : x.op; if (x.f) { const m = slot('flat', () => { const q = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false })); q.renderOrder = 4; return q; }), B = new Buf(), C = new T.Color(x.f), n = newell(x.ln); for (let i = 1; i + 1 < x.ln.length; i++) B.tri(x.ln[0], x.ln[i], x.ln[i + 1], n, n, n, C); m.geometry.dispose(); m.geometry = B.geo(); m.material.color.set(x.f); m.material.opacity = (x.op == null ? 1 : x.op) * .75; }
            if (x.da) { dashRun(ps, 'vis', op, w, c, x.da); if (!x.f) dashRun(ps, 'hid', op * .6, w, c, x.da); } else for (let i = 0; i + 1 < ps.length; i++) line(x.top ? 'top' : 'vis', op, ps[i], ps[i + 1], w, c, null, w > 2 && op >= .95); }
        });
        for (const p in pool) for (let i = use[p]; i < pool[p].length; i++) pool[p][i].visible = false; setLines();
        const has = fz != null; floor.visible = glow.visible = has; if (has) { floor.position.z = fz - .025; glow.position.z = fz - .03; glow.scale.setScalar(e2 * 4.6); floor.material.opacity = Math.min(.3, fo * .95); }
        /* 빛은 늘 화면의 왼쪽 위에서 온다 */
        const dir = (a, b, c) => [a * cy + b * sy, -a * sy + b * cy, c], put = (l, d) => { l.position.set(d[0] * e2 * 4, d[1] * e2 * 4, d[2] * e2 * 4); }; put(key, dir(-.6, .26, .82)); put(fill, dir(-.35, -.85, .4));
        if (Math.abs(ext - e2) > .02) { ext = e2; const c = key.shadow.camera, q = e2 * 1.75; c.left = c.bottom = -q; c.right = c.top = q; c.near = .1; c.far = e2 * 9; c.updateProjectionMatrix(); }
        if (dry !== true) R.render(S, cam);
      };
      /* 작은 정육면체 쌓기 (캐러멜) */
      let cubeG = null;
      const cubes = (x, grow) => {
        const [a, b, c] = x.cubes, off = [-a / 2, -b / 2, 0]; grow([a / 2, b / 2, c]);
        if (!cubeG) { const r = .07, z = .5 - r, sh = new T.Shape(); sh.moveTo(-z, -z); sh.lineTo(z, -z); sh.lineTo(z, z); sh.lineTo(-z, z); sh.closePath(); cubeG = new T.ExtrudeGeometry(sh, { depth: 1 - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r - .008, bevelSegments: 3 }); cubeG.translate(0, 0, -.5 + r); }
        const m = slot('cube', () => { const q = new T.InstancedMesh(cubeG, new T.MeshPhongMaterial({ shininess: 46, specular: '#4a3a28' }), 160); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; return q; }); let n = 0;
        for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (let k = 0; k < c; k++) { if (n >= 160 || (i && j && k && i < a - 1 && j < b - 1 && k < c - 1)) continue; const v = ((i * 7 + j * 13 + k * 5) % 5) / 5; mtx.makeTranslation(i + .5 + off[0], j + .5 + off[1], k + .5); m.setMatrixAt(n, mtx); m.setColorAt(n, col.set(M.mixColor('#d98a33', '#f0b25a', v))); n++; }
        m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
      };
      const ro = window.ResizeObserver ? new ResizeObserver(() => L && L.draw(items)) : null, mo = new MutationObserver(() => { if (live && !cv.isConnected) detach(); }), empty = new T.BufferGeometry();
      const detach = () => { if (!live) return; live = false; L.on = false; L.draw = () => {}; if (cur === L) cur = null; cancelAnimationFrame(raf); raf = 0; items = []; ro && ro.disconnect(); mo.disconnect(); cv.remove(); pool.body.concat(pool.flat).forEach((m) => { m.geometry.dispose(); m.geometry = empty; m.src = null; }); clearTimeout(kill); kill = setTimeout(destroy, 20000); };
      const destroy = () => { clearTimeout(kill); if (desk === D) desk = null; cv.removeEventListener('webglcontextlost', lose); S.traverse((x) => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); if (x.isInstancedMesh) x.dispose(); }); [plane, sph, cyl, dotG, tDark, tGlow, cubeG].forEach((x) => x && x.dispose()); key.shadow.map && key.shadow.map.dispose(); R.dispose(); R.forceContextLoss(); };
      const lose = (e) => { e.preventDefault(); const o1 = o, on = live; detach(); destroy(); on && o1.lost && o1.lost(); };
      cv.addEventListener('webglcontextlost', lose);
      const warm = new T.Mesh(plane, mats()); warm.material.transparent = true; warm.visible = false; S.add(warm);
      const D = { attach(o1, L1) {
        clearTimeout(kill); o = o1; L = L1; ({ svg, box, st, W, H } = o); live = true; cur = L; L.free = () => { if (L === L1) detach(); L1.on = false; };
        L.draw = (it) => { items = it; if (!live || !L.on) return; if (document.hidden) { cancelAnimationFrame(raf); paint(); } else if (!raf) raf = requestAnimationFrame(() => paint()); };
        box.prepend(cv); cv.style.visibility = 'hidden'; items = o.list ? o.list() : []; paint(true); ro && ro.observe(svg); mo.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
        /* 셰이더를 뒤에서 준비하는 동안은 SVG 그림을 그대로 보여 준다 */
        const go = () => { if (!live || L !== L1) return; if (!cv.isConnected) return detach(); cv.style.visibility = ''; L.on = true; o.ready && o.ready(); };
        if (D.used) return go(); D.used = true;
        /* compileAsync는 기다리는 사이 재질이 치워지면 멈추므로 직접 기다린다(길어도 4초) */
        let ms = []; try { ms = [...R.compile(S, cam)]; } catch (e) { return go(); }
        const t0 = performance.now(), wait = () => { if (performance.now() - t0 > 4000 || ms.every((m) => { const p = R.properties.get(m).currentProgram; return !p || p.isReady(); })) go(); else setTimeout(wait, 10); }; setTimeout(wait, 10);
      } };
      return D;
  }
  M.solid = { ok, load, layer, live: () => cur };

  /* ================= 입체도형 작업대 (#/lab-solid) ================= */
  const KEY = 'jm-lab-solid', RED = '#d23f3a', NM = { 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔' };
  const KIND = [['pr', '각기둥'], ['py', '각뿔'], ['pf', '각뿔대'], ['cy', '원기둥'], ['co', '원뿔'], ['cf', '원뿔대'], ['sp', '구'], ['3,3', '정사면체'], ['4,3', '정육면체'], ['3,4', '정팔면체'], ['5,3', '정십이면체'], ['3,5', '정이십면체']];
  const COL = { pr: '#3f8de0', py: '#33a88a', pf: '#8a6fe0', cy: '#2fa3b8', co: '#f0913a', cf: '#e2765a', sp: '#f2a03c', '3,3': '#f0913a', '4,3': '#3f8de0', '3,4': '#33a88a', '5,3': '#8a6fe0', '3,5': '#e0719c' }, CAP = '#ffc861', CUT = '#ffe27a';
  const REG = { '3,3': [4, 6, 4, '정삼각형', 3], '4,3': [6, 12, 8, '정사각형', 3], '3,4': [8, 12, 6, '정삼각형', 4], '5,3': [12, 30, 20, '정오각형', 3], '3,5': [20, 30, 12, '정삼각형', 5] };
  const isReg = (k) => k.includes(','), round = (k) => ['cy', 'co', 'cf', 'sp'].includes(k);
  const polyR = (n, a) => a / (2 * Math.sin(PI / n)), polyA = (n, a) => n * a * a / (4 * Math.tan(PI / n));
  /* 정다면체: 한 면을 바닥에 놓고, 바닥면의 한 변을 앞으로 */
  const regular = (key, e) => {
    const K = M.m7, F = K.hull(K.RAW[key]); let v = K.RAW[key]; const f0 = F[0], len = K.vlen(sub(v[f0[0]], v[f0[1]])); v = v.map((p) => p.map((x) => x * e / len));
    let n = newell(f0.map((i) => v[i])); const c = K.vavg(f0.map((i) => v[i])); if (dot(n, c) < 0) n = n.map((x) => -x); const z = n.map((x) => -x), m = K.vavg([v[f0[0]], v[f0[1]]]), y = unit(sub(c, m)), x = cross(y, z), h0 = dot(c, z);
    return K.mk(v.map((p) => [dot(p, x), dot(p, y), dot(p, z) - h0]), F, COL[key]);
  };
  const build = (q) => {
    const K = M.m7, c = COL[q.k], ng = (n, a) => K.ngon(n, polyR(n, a), K.rot0(n));
    if (q.k === 'pr') return { b: K.loft(ng(q.n, q.a), 0, ng(q.n, q.a), q.h, c, { cb: CAP }), H: q.h, R: polyR(q.n, q.a) };
    if (q.k === 'py') return { b: K.loft(ng(q.n, q.a), 0, [[0, 0]], q.h, c, { cb: CAP }), H: q.h, R: polyR(q.n, q.a) };
    if (q.k === 'pf') return { b: K.loft(ng(q.n, q.a), 0, ng(q.n, q.b), q.h, c, { cb: CAP }), H: q.h, R: polyR(q.n, q.a) };
    if (q.k === 'cy') return { b: K.rev([[q.r, 0], [q.r, q.h]], c, { cb: CAP, ct: CAP }), H: q.h, R: q.r };
    if (q.k === 'co') return { b: K.rev([[q.r, 0], [0, q.h]], c, { cb: CAP }), H: q.h, R: q.r };
    if (q.k === 'cf') return { b: K.rev([[q.r, 0], [q.q, q.h]], c, { cb: CAP, ct: CAP }), H: q.h, R: q.r };
    if (q.k === 'sp') return { b: K.rev(K.arc(q.r, q.r, -90, 90, 32), c), H: 2 * q.r, R: q.r };
    const b = regular(q.k, q.e); return { b, H: Math.max(...b.v.map((p) => p[2])), R: Math.max(...b.v.map((p) => Math.hypot(p[0], p[1]))) };
  };
  /* ---------- 자르기: 볼록한 입체를 평면 n·p = d 로 나누기 ---------- */
  const slice = (b, n, d) => {
    const K = M.m7, ds = b.v.map((p) => { const x = dot(p, n) - d; return Math.abs(x) < 1e-9 ? 0 : x; }), cutP = new Map(), sect = [];
    const cross2 = (i, j) => { const k = i < j ? i + '_' + j : j + '_' + i; if (!cutP.has(k)) { const t = ds[i] / (ds[i] - ds[j]); cutP.set(k, b.v[i].map((x, m) => x + (b.v[j][m] - x) * t)); } return ['x' + k, cutP.get(k)]; };
    const half = (sg) => { const id = new Map(), v = [], f = [], add = (k, p) => { if (!id.has(k)) { id.set(k, v.length); v.push(p); } return id.get(k); };
      b.F.forEach((x) => { const o = []; x.v.forEach((i, m) => { const j = x.v[(m + 1) % x.v.length], a = ds[i] * sg, c = ds[j] * sg; if (a >= 0) o.push(add('v' + i, b.v[i])); if ((a > 0 && c < 0) || (a < 0 && c > 0)) o.push(add(...cross2(i, j))); }); if (o.length > 2 && !x.v.every((i) => ds[i] === 0)) f.push({ v: o, c: x.c, sm: x.sm }); });
      return { v, f, id }; };
    const A = half(-1), B = half(1); b.v.forEach((p, i) => { if (ds[i] === 0) sect.push(['v' + i, p]); }); cutP.forEach((p, k) => sect.push(['x' + k, p])); if (sect.length < 3) return null;
    const c = K.vavg(sect.map((x) => x[1])), u = Math.hypot(n[0], n[1]) < 1e-9 ? [1, 0, 0] : unit(cross([0, 0, 1], n)), w = cross(n, u); sect.sort((p, q) => Math.atan2(dot(sub(p[1], c), w), dot(sub(p[1], c), u)) - Math.atan2(dot(sub(q[1], c), w), dot(sub(q[1], c), u)));
    const body = (h0) => { h0.f.push({ v: sect.map(([k]) => h0.id.get(k)), c: CUT }); return K.mk(h0.v, h0.f, b.c); };
    if (A.f.length < 3 || B.f.length < 3) return null;
    return { lo: body(A), hi: body(B), sec: sect.map((x) => x[1]), flat: sect.map((x) => [dot(sub(x[1], c), u), dot(sub(x[1], c), w)]), c, u, w };
  };
  const E3 = 2e-3, eq = (a, b) => Math.abs(a - b) <= E3 * Math.max(Math.abs(a), Math.abs(b), 1e-6);
  const polyName = (P) => {
    const n = P.length, e = P.map((p, i) => { const q = P[(i + 1) % n]; return [q[0] - p[0], q[1] - p[1]]; }), l = e.map((x) => Math.hypot(...x)), an = e.map((x, i) => { const y = e[(i + 1) % n]; return Math.acos(clamp((x[0] * y[0] + x[1] * y[1]) / (l[i] * l[(i + 1) % n]), -1, 1)) / D2R; }), all = l.every((x) => eq(x, l[0])), sameA = an.every((x) => Math.abs(x - an[0]) < .2);
    const par = (i, j) => Math.abs(e[i][0] * e[j][1] - e[i][1] * e[j][0]) < E3 * l[i] * l[j] * 1.5, right = an.map((x) => Math.abs(x - 90) < .15);
    if (n === 3) return all ? '정삼각형' : (eq(l[0], l[1]) || eq(l[1], l[2]) || eq(l[2], l[0])) ? '이등변삼각형' : right.some(Boolean) ? '직각삼각형' : '삼각형';
    if (n === 4) { const p1 = par(0, 2), p2 = par(1, 3); if (p1 && p2) return right[0] ? (all ? '정사각형' : '직사각형') : all ? '마름모' : '평행사변형'; return p1 || p2 ? '사다리꼴' : '사각형'; }
    const N = { 5: '오각형', 6: '육각형', 7: '칠각형', 8: '팔각형', 9: '구각형', 10: '십각형', 11: '십일각형', 12: '십이각형' }[n] || n + '각형'; return all && sameA ? '정' + N : N;
  };
  const roundName = (q, z0, th) => {
    if (q.k === 'sp') return ['원', '구는 어느 방향으로 잘라도 단면이 항상 원이에요. 구의 중심을 지날 때 원이 가장 커요.'];
    if (th < 1e-6) return ['원', '회전축에 수직인 평면으로 자르면 단면의 경계는 항상 원이에요.'];
    if (th > 89.999) return [{ cy: '직사각형', co: '이등변삼각형', cf: '사다리꼴' }[q.k], '회전축을 포함하는 평면으로 자른 단면이에요. 회전축을 대칭축으로 하는 선대칭도형이에요.'];
    const t = Math.tan(th * D2R), top = q.k === 'cy' ? q.r : q.k === 'cf' ? q.q : 0, dn = z0 / t < q.r - 1e-9, up = top > 0 && (q.h - z0) / t < top - 1e-9;
    if (!dn && !up) return ['길쭉한 원 (타원)', '비스듬히 자르면 원이 한쪽으로 늘어난 모양이 돼요. 이 모양을 타원이라고 해요.'];
    return dn && up ? ['곧은 선 2개와 굽은 선 2개로 둘러싸인 모양', '칼이 두 밑면을 모두 지나서 곧은 선이 두 개 생겼어요.'] : ['곧은 선 1개와 굽은 선 1개로 둘러싸인 모양', '칼이 밑면 하나를 지나서 곧은 선이 생겼어요.'];
  };
  /* ---------- 펼치기 ---------- */
  const spin3 = (p, o, d, a) => { const v = sub(p, o), c = Math.cos(a), q = Math.sin(a), k = cross(d, v), m = dot(d, v) * (1 - c); return [0, 1, 2].map((i) => o[i] + v[i] * c + k[i] * q + d[i] * m); };
  const polyNet = (b, kind, n) => {
    const F = b.F, N = F.length, par = Array(N).fill(-1); let root = 0;
    const nb = (i) => F.map((f, j) => j).filter((j) => j !== i && F[j].v.filter((x) => F[i].v.includes(x)).length === 2);
    if (kind === 'pr') { par[n] = 0; par[n + 1] = n; let l = n, r = n; for (let i = 1; i < n; i++) { if (i % 2) { const x = r === n ? 1 : r + 1; par[x] = r; r = x; } else { const x = l - 1; par[x] = l; l = x; } } }
    else if (kind === 'py' || kind === 'pf') { for (let i = 1; i <= n; i++) par[i] = 0; if (kind === 'pf') par[n + 1] = n; }
    else { root = F.findIndex((f) => f.n[2] < -.999); const seen = new Set([root]), q = [root]; while (q.length) { const i = q.shift(); nb(i).forEach((j) => { if (!seen.has(j)) { seen.add(j); par[j] = i; q.push(j); } }); } }
    const hinge = F.map((f, i) => { if (par[i] < 0) return null; const p = F[par[i]], [x, y] = f.v.filter((k) => p.v.includes(k)), o = b.v[x], d = unit(sub(b.v[y], o)), a = Math.acos(clamp(dot(f.n, p.n), -1, 1)), t = spin3(f.n, [0, 0, 0], d, a); return { o, d, a: dot(t, p.n) > dot(spin3(f.n, [0, 0, 0], d, -a), p.n) ? a : -a }; });
    return (t) => ({ f: F.map((f, i) => { let p = f.v.map((k) => b.v[k]); for (let j = i; par[j] >= 0; j = par[j]) p = p.map((x) => spin3(x, hinge[j].o, hinge[j].d, hinge[j].a * t)); return { v: p, c: f.c }; }), edge: [] });
  };
  const fold = (p, y0, a) => { const d = p[1] - y0, c = Math.cos(a), q = Math.sin(a); return [p[0], y0 + d * c - p[2] * q, d * q + p[2] * c]; }, ring = (y, r, n = 56) => Array.from({ length: n }, (_, i) => [r * Math.cos(2 * PI * i / n), y + r * Math.sin(2 * PI * i / n), 0]);
  const cylNet = (r, H, c) => (t) => { const u = 1 - t, N = 56, L = PI * r, sh = r * u, pt = (x, y) => { const k = u / r; return k < 1e-4 ? [x, y, 0] : [Math.sin(k * x) / k, y, (1 - Math.cos(k * x)) / k]; }, st = (ps) => ps.map((p) => { const q = fold(p, 0, PI / 2 * u); return [q[0], q[1] + sh, q[2]]; }), f = []; for (let i = 0; i < N; i++) { const a = -L + 2 * L * i / N, b = -L + 2 * L * (i + 1) / N; f.push({ v: st([pt(a, 0), pt(b, 0), pt(b, H), pt(a, H)]), c, sm: 1 }); } f.push({ v: ring(-r, r).map((p) => [p[0], p[1] + sh, 0]), c: CAP }, { v: st(ring(H + r, r).map((p) => fold(p, H, PI / 2 * u))), c: CAP }); const hz = (y) => st(Array.from({ length: N + 1 }, (_, i) => pt(-L + 2 * L * i / N, y))); return { f, edge: [hz(0), hz(H)].concat(t > .02 ? [st([pt(-L, 0), pt(-L, H)]), st([pt(L, 0), pt(L, H)])] : []) }; };
  const coneNet = (r, r2, H, c) => { const l = Math.hypot(r - r2, H), L = l * r / (r - r2), k = r2 / r; return (t) => { const R = lp(r, L, t), A = PI * r / R, Hb = Math.sqrt(Math.max(0, L * L - R * R)), be = PI * t, up = 2 * r * Math.sin(be), N = 56, ap = [0, 0, Hb + up], rim = [], inn = [], f = []; for (let i = 0; i <= N; i++) { const q = -A + 2 * A * i / N, p = [R * Math.sin(q), -R * Math.cos(q), up]; rim.push(p); inn.push(ap.map((x, m) => x + (p[m] - x) * k)); } for (let i = 0; i < N; i++) f.push({ v: k ? [rim[i], rim[i + 1], inn[i + 1], inn[i]] : [rim[i], rim[i + 1], ap], c, sm: 1 }); f.push({ v: ring(0, r).map((p) => { const d = p[1] + r; return [p[0], -R + d * Math.cos(be), up - d * Math.sin(be)]; }), c: CAP }); if (k) f.push({ v: ring(-R * k + r2, r2).map((p) => [p[0], p[1], inn[0][2] + .002]), c: CAP }); return { f, edge: [rim].concat(k ? [inn] : [], t > .02 ? [[rim[0], inn[0]], [rim[N], inn[N]]] : []) }; }; };
  const netOf = (q, b) => q.k === 'sp' ? null : q.k === 'cy' ? cylNet(q.r, q.h, COL.cy) : q.k === 'co' ? coneNet(q.r, 0, q.h, COL.co) : q.k === 'cf' ? coneNet(q.r, q.q, q.h, COL.cf) : polyNet(b, q.k, q.n);
  /* ---------- 셈 ---------- */
  const near = (v, d = 1) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '' : '약 ') + M.num(v, d), cm2 = ' cm<sup>2</sup>', cm3 = ' cm<sup>3</sup>';
  const pi = (p, q = 1) => { const x = M.fracHTML(p, q); return (x === '1' ? '' : x) + 'π'; }, piN = (v) => (Math.abs(v - Math.round(v)) < 1e-7 ? (Math.round(v) === 1 ? '' : Math.round(v)) + 'π' : '약 ' + M.num(v, 1) + 'π');
  const measure = (q) => {
    const { n, a, b, r, h: H, e } = q, k = q.k, o = {};
    if (k === 'pr') { const S = polyA(n, a), L = n * a * H; Object.assign(o, { area: 2 * S + L, vol: S * H, rows: [['밑넓이', near(S) + cm2], ['옆넓이', near(L) + cm2]], fa: '(밑넓이) × 2 + (옆넓이)', fv: '(밑넓이) × (높이)' }); }
    if (k === 'py') { const S = polyA(n, a), s2 = Math.hypot(H, a / (2 * Math.tan(PI / n))), L = n * a * s2 / 2; Object.assign(o, { area: S + L, vol: S * H / 3, rows: [['밑넓이', near(S) + cm2], ['옆넓이', near(L) + cm2]], fa: '(밑넓이) + (옆넓이)', fv: fr(1, 3) + ' × (밑넓이) × (높이)' }); }
    if (k === 'pf') { const S = polyA(n, a), s1 = polyA(n, b), s2 = Math.hypot(H, (a - b) / (2 * Math.tan(PI / n))), L = n * (a + b) * s2 / 2, X = H * a / (a - b); Object.assign(o, { area: S + s1 + L, vol: (S * X - s1 * (X - H)) / 3, rows: [['두 밑넓이의 합', near(S + s1) + cm2], ['옆넓이', near(L) + cm2]], fa: '(두 밑넓이의 합) + (옆넓이)', fv: '(큰 각뿔의 부피) − (작은 각뿔의 부피)' }); }
    if (k === 'cy') Object.assign(o, { area: PI * (2 * r * r + 2 * r * H), vol: PI * r * r * H, aH: pi(2 * r * r + 2 * r * H), vH: pi(r * r * H), rows: [['밑넓이', pi(r * r) + cm2], ['옆넓이', pi(2 * r * H) + cm2]], fa: '(밑넓이) × 2 + (옆넓이)', fv: 'πr<sup>2</sup>h' });
    if (k === 'co') { const l = Math.hypot(r, H); Object.assign(o, { area: PI * (r * r + r * l), vol: PI * r * r * H / 3, aH: piN(r * r + r * l), vH: pi(r * r * H, 3), rows: [['모선의 길이', near(l) + ' cm'], ['밑넓이', pi(r * r) + cm2], ['옆넓이', piN(r * l) + cm2]], fa: 'πr<sup>2</sup> + πrl', fv: fr(1, 3) + 'πr<sup>2</sup>h' }); }
    if (k === 'cf') { const p = q.q, l = Math.hypot(r - p, H); Object.assign(o, { area: PI * (r * r + p * p + (r + p) * l), vol: PI * H * (r * r + r * p + p * p) / 3, aH: piN(r * r + p * p + (r + p) * l), vH: pi(H * (r * r + r * p + p * p), 3), rows: [['모선의 길이', near(l) + ' cm'], ['두 밑넓이의 합', pi(r * r + p * p) + cm2], ['옆넓이', piN((r + p) * l) + cm2]], fa: '(두 밑넓이의 합) + (옆넓이)', fv: '(큰 원뿔의 부피) − (작은 원뿔의 부피)' }); }
    if (k === 'sp') Object.assign(o, { area: 4 * PI * r * r, vol: 4 * PI * r ** 3 / 3, aH: pi(4 * r * r), vH: pi(4 * r ** 3, 3), rows: [], fa: '4πr<sup>2</sup>', fv: fr(4, 3) + 'πr<sup>3</sup>' });
    if (isReg(k)) { const s5 = Math.sqrt(5), f1 = polyA(+k[0], e), A = { '3,3': 4, '4,3': 6, '3,4': 8, '5,3': 12, '3,5': 20 }[k] * f1, V = { '3,3': 1 / (6 * Math.SQRT2), '4,3': 1, '3,4': Math.SQRT2 / 3, '5,3': (15 + 7 * s5) / 4, '3,5': 5 * (3 + s5) / 12 }[k] * e ** 3; Object.assign(o, { area: A, vol: V, rows: [['한 면의 넓이', near(f1) + cm2]], fa: '(한 면의 넓이) × ' + REG[k][0], fv: '' }); }
    o.aH = (o.aH || near(o.area)) + cm2; o.vH = (o.vH || near(o.vol)) + cm3; return o;
  };
  const counts = (q) => { const n = q.n; if (isReg(q.k)) return REG[q.k].slice(0, 3); return { pr: [n + 2, 3 * n, 2 * n], py: [n + 1, 2 * n, n + 1], pf: [n + 2, 3 * n, 2 * n] }[q.k] || null; };
  const FACE_NM = { 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구', 10: '십', 12: '십이', 20: '이십' };
  const nameOf = (q) => (['pr', 'py', 'pf'].includes(q.k) ? NM[q.n] + { pr: '각기둥', py: '각뿔', pf: '각뿔대' }[q.k] : KIND.find((x) => x[0] === q.k)[1]);
  const about = (q) => { const n = q.n, k = q.k, c = counts(q);
    if (isReg(k)) return '모든 면이 합동인 <b>' + REG[k][3] + '</b>이고, 각 꼭짓점에 모인 면이 모두 <b>' + REG[k][4] + '개</b>예요.';
    if (c) return '면이 ' + c[0] + '개인 다면체라서 <b>' + FACE_NM[c[0]] + '면체</b>예요. 옆면은 모두 ' + { pr: '직사각형', py: '삼각형', pf: '사다리꼴' }[k] + '이에요.';
    return { cy: '<b>직사각형</b>을 한 변을 축으로 1회전 시키면 생기는 회전체예요. 평평한 밑면 2개와 굽은 옆면이 있어요.', co: '<b>직각삼각형</b>을 직각을 낀 한 변을 축으로 1회전 시키면 생기는 회전체예요. 평평한 밑면 1개와 굽은 옆면이 있어요.', cf: '원뿔을 밑면에 평행한 평면으로 자를 때 생기는 두 입체도형 중 <b>원뿔이 아닌 쪽</b>이에요. 밑면은 2개예요.', sp: '<b>반원</b>을 지름을 축으로 1회전 시키면 생기는 회전체예요. 평평한 면이 없어요.' }[k]; };
  const FIRST = { k: 'pr', n: 5, a: 3, b: 2, r: 3, q: 1, h: 5, e: 4 };
  const TRY = [
    ['정육면체에서 정육각형 찾기', { k: '4,3', e: 4 }, 'cut', { z: 50, th: Math.acos(1 / Math.sqrt(3)) / D2R, dir: 45 }],
    ['정사면체에서 정사각형 찾기', { k: '3,3', e: 6 }, 'cut', { z: 25, th: Math.acos(1 / Math.sqrt(3)) / D2R, dir: 90 }],
    ['원뿔을 비스듬히 자르기', { k: 'co', r: 3, h: 6 }, 'cut', { z: 45, th: 30, dir: 0 }],
    ['정이십면체 펼치기', { k: '3,5', e: 3 }, 'net'],
    ['원뿔대는 어떻게 펼쳐질까', { k: 'cf', r: 4, q: 2, h: 5 }, 'net'],
  ];
  M.addCss('labsolid', `
    .ls-top { display: grid; gap: 10px; margin-bottom: 14px; } .ls-top .m7-card, .ls-try .btn { min-height: 46px; } .ls-try { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .ls-name { font-size: 1.7rem; font-weight: 800; text-align: center; } .ls-cnt { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .ls-cnt div { background: #fff; border: 1px solid var(--line); border-radius: 14px; text-align: center; padding: 8px 4px; box-shadow: 0 2px 5px rgba(31, 67, 114, .08); font-weight: 700; } .ls-cnt b { display: block; font-size: 1.7rem; color: #0a63b8; line-height: 1.2; }
    .ls-hide { display: none !important; } .ls-sec { display: grid; grid-template-columns: minmax(0, 190px) minmax(0, 1fr); gap: 12px; align-items: center; } .ls-sec svg { background: #fff; border-radius: 14px; border: 1px solid var(--line); box-shadow: inset 0 2px 10px rgba(29, 93, 145, .14); } .ls-sec b { font-size: 1.35rem; line-height: 1.35; word-break: keep-all; } .ls-ctl { display: grid; gap: 8px; } .ls-f { font-size: 1.02rem; color: #40586e; text-align: right; }
    @media (max-width: 640px) { .ls-name { font-size: 1.4rem; } .ls-sec { grid-template-columns: 120px minmax(0, 1fr); } .ls-sec b { font-size: 1.12rem; } .ls-top .m7-card { padding: 8px 10px; } }`);
  M.x1 = M.x1 || {}; M.x1.solid = { build, slice, measure, netOf, polyName, roundName, counts, regular };
  M.pages = M.pages || {};
  M.pages['lab-solid'] = {
    title: '입체도형 작업대', badge: '돌리고 자르고 펼치기', desc: '입체도형을 골라 크기를 바꾸고, 돌려 보고, 칼로 자르고, 전개도로 펼쳐 보세요.',
    mount(stage) {
      const K = M.m7; if (!K) { stage.append(M.info('입체도형 그림을 불러오지 못했어요. 화면을 새로 열어 주세요.')); return null; }
      let q = { ...FIRST }; try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && COL[o.k]) for (const x in FIRST) if (x === 'k' || (typeof o[x] === 'number' && isFinite(o[x]))) q[x] = o[x]; } catch (e) {}
      const norm = () => { q.n = clamp(Math.round(q.n), 3, 8); q.a = clamp(Math.round(q.a), 2, 6); q.b = clamp(Math.round(q.b), 1, q.a - 1); q.r = clamp(Math.round(q.r), 2, 6); q.q = clamp(Math.round(q.q), 1, q.r - 1); q.h = clamp(Math.round(q.h), 2, 9); q.e = clamp(Math.round(q.e), 1, 6); }; norm();
      let mode = 'turn', z = 50, th = 0, dir = 0, gap = 0, t = 0, S = build(q), net = null, fit = null, cut = null, saved = 0; const run = K.Run(), W = 680, VH = 460;
      const V = K.View(W, VH, { yaw: 24, pitch: 24, label: '작업대 위의 입체도형' });
      const save = () => { clearTimeout(saved); saved = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(q)); } catch (e) {} }, 300); };
      const aim = (c, sc) => { const y = V.st.yaw * D2R, p = V.st.pitch * D2R, q0 = c[0] * Math.cos(y) - c[1] * Math.sin(y), q1 = c[2] * Math.cos(p) + (c[0] * Math.sin(y) + c[1] * Math.cos(y)) * Math.sin(p); V.st.sc = sc; V.st.cx = W / 2 - q0 * sc; V.st.cy = VH / 2 + q1 * sc; };
      const scSolid = () => Math.min(64, 178 / Math.hypot(S.R, S.H / 2));
      const nrm = () => { const a = th * D2R, d = dir * D2R; return th > 89.999 ? [Math.cos(d), Math.sin(d), 0] : [Math.sin(a) * Math.cos(d), Math.sin(a) * Math.sin(d), Math.cos(a)]; };
      const recut = () => { const n = nrm(), z0 = S.H * z / 100; cut = slice(S.b, n, n[2] * z0); if (cut) cut.key = [z, th, dir].join(); };
      const renet = () => { net = netOf(q, S.b); fit = null; if (net) { const P = net(1).f.flatMap((f) => f.v), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); fit = { c: [(x0 + x1) / 2, (y0 + y1) / 2, 0], sc: Math.min(64, (W - 70) / (x1 - x0), (VH - 56) / (y1 - y0)) }; } };
      const moved = (b, o) => ({ ...b, v: b.v.map((p) => [p[0] + o[0], p[1] + o[1], p[2] + o[2]]) }), whole = () => (q.k === 'sp' ? { ball: [0, 0, q.r], r: q.r, c: COL.sp } : { b: S.b });
      V.set(() => {
        const mid = [0, 0, S.H / 2], out = [], sh = { sh: [0, 0, 0], r: q.k === 'sp' ? q.r * .7 : S.R };
        if (mode === 'net' && net) {
          const e = t * t * (3 - 2 * t), N = net(t); { const y = V.st.yaw * D2R, p = V.st.pitch * D2R; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; N.f.forEach((f) => f.v.forEach((c) => { const u = c[0] * Math.cos(y) - c[1] * Math.sin(y), w = c[2] * Math.cos(p) + (c[0] * Math.sin(y) + c[1] * Math.cos(y)) * Math.sin(p); a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, w); b1 = Math.max(b1, w); })); const sc = Math.min(lp(scSolid(), 64, e), (W - 70) / (a1 - a0), (VH - 56) / (b1 - b0)); V.st.sc = sc; V.st.cx = W / 2 - (a0 + a1) / 2 * sc; V.st.cy = VH / 2 + (b0 + b1) / 2 * sc; }
          const r0 = Math.max(...N.f.flatMap((f) => f.v.map((p) => Math.hypot(p[0], p[1])))); out.push({ sh: [0, 0, Math.min(0, ...N.f.flatMap((f) => f.v.map((p) => p[2]))) - .01], r: lp(S.R, r0 * .8, t), op: .26 * (1 - t * .75) });
          if (t < .004) out.push(whole()); else { const cen = K.vavg(N.f.map((f) => K.vavg(f.v))); if (!V.is3d()) N.f.forEach((f) => { const c = K.vavg(f.v); let n = newell(f.v); if (dot(n, sub(c, cen)) < 0) n = n.map((x) => -x); f.k = V.cam(n)[2] > 0 ? 40 * (1 - t) : 0; }); out.push({ open: N.f, ew: 2.6 }); N.edge.forEach((l) => out.push({ ln: l, c: M.mixColor(COL[q.k], '#031024', .55), w: 2.6 })); }
          return out;
        }
        if (mode === 'cut' && cut) {
          const g = gap * Math.min(1.5, S.H * .3), R = S.R, side = th > 45, d = dir * D2R, hz = [Math.cos(d), Math.sin(d), 0], n = nrm(), up = side ? hz.map((x) => x * g * .7) : n.map((x) => x * g), dn = side ? hz.map((x) => -x * g * .7) : [0, 0, 0];
          aim([mid[0], mid[1], mid[2] + (side ? 0 : g / 2)], scSolid() * .9); sh.r = R; out.push(side && gap > .05 ? { sh: [dn[0], dn[1], 0], r: R } : sh);
          const A = gap > .01 ? moved(cut.lo, dn) : cut.lo, B = gap > .01 ? moved(cut.hi, up) : cut.hi, front = V.cam(n)[2] > 0, bar = Math.hypot(R, S.H / 2) * 1.12, c0 = mid.map((x, i) => x - n[i] * (dot(mid, n) - n[2] * S.H * z / 100)), sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => c0.map((x, i) => x + (cut.u[i] * a + cut.w[i] * b) * bar));
          const plate = { ln: sq, close: 1, f: '#8ec7ef', c: '#2f6fd0', w: 2, op: gap > .05 ? .16 : .5 }, line = (o) => ({ ln: cut.sec.map((p) => p.map((x, i) => x + o[i])), close: 1, c: RED, w: 4 }), LA = { b: A, hid: gap > .05 ? undefined : false }, LB = { b: B, hid: gap > .05 ? undefined : false };
          if (front) out.push(LA, line(dn), plate, LB); else out.push(LB, line(up), plate, LA); if (gap < .05) out.push(line([0, 0, 0])); return out;
        }
        aim(mid, scSolid()); out.push(sh, whole());
        const y = V.st.yaw * D2R, rt = [Math.cos(y), -Math.sin(y)], fw = [-Math.sin(y), -Math.cos(y)], w0 = Math.max(...(q.k === 'sp' ? [q.r] : S.b.v.map((p) => p[0] * rt[0] + p[1] * rt[1]))) + 26 / V.st.sc, C = '#7a4a10';
        if (!isReg(q.k) && q.k !== 'sp') { const p = (zz) => [rt[0] * w0, rt[1] * w0, zz]; out.push({ ln: [p(0), p(q.h)], c: C, w: 2.6 }, { t: '높이 ' + q.h + ' cm', p: p(q.h / 2), dx: 62, c: C, sz: 20 }); }
        if (round(q.k)) { const z1 = q.k === 'sp' ? q.r : q.k === 'cy' ? q.h : 0, a = q.k === 'sp' ? [rt[0] * q.r, rt[1] * q.r] : q.k === 'cy' ? [rt[0] * q.r, rt[1] * q.r] : [fw[0] * q.r, fw[1] * q.r]; out.push({ ln: [[0, 0, z1], [a[0], a[1], z1]], c: RED, w: 3.4, da: q.k === 'cy' ? null : '8 6' }, { t: '반지름 ' + q.r + ' cm', p: q.k === 'cy' ? [a[0] / 2, a[1] / 2, z1] : q.k === 'sp' ? [0, 0, 0] : [a[0], a[1], 0], dy: q.k === 'cy' ? -16 : 30, c: RED, sz: 20 }); if (q.k === 'cf') out.push({ ln: [[0, 0, q.h], [rt[0] * q.q, rt[1] * q.q, q.h]], c: RED, w: 3.4 }, { t: '반지름 ' + q.q + ' cm', p: [0, 0, q.h], dy: -18 - q.q * V.st.sc * Math.sin(V.st.pitch * D2R), c: RED, sz: 20 }); }
        else { const E = S.b.E.filter((e) => Math.abs(S.b.v[e.a][2]) < 1e-6 && Math.abs(S.b.v[e.b][2]) < 1e-6).map((e) => K.vavg([S.b.v[e.a], S.b.v[e.b]])).sort((a, b) => V.cam(b)[2] - V.cam(a)[2])[0]; if (E) out.push({ t: (isReg(q.k) ? q.e : q.a) + ' cm', p: E, dy: 26, c: C, sz: 20 }); if (q.k === 'pf') { const T1 = S.b.E.filter((e) => S.b.v[e.a][2] > q.h - 1e-6 && S.b.v[e.b][2] > q.h - 1e-6).map((e) => K.vavg([S.b.v[e.a], S.b.v[e.b]])).sort((a, b) => V.cam(a)[2] - V.cam(b)[2])[0]; out.push({ t: q.b + ' cm', p: T1, dy: -16, c: C, sz: 20 }); } }
        return out;
      });
      /* 오른쪽 설명 */
      const nameB = h('div', { class: 'ls-name' }), info = h('div', { class: 'm7-read' }), secS = M.svg(200, 200), secN = h('b'), secT = h('div', { style: { lineHeight: 1.5 } }), secB = h('div', { class: 'panel' }, h('div', { class: 'ptitle' }, '잘린 면을 똑바로 본 모양'), h('div', { class: 'ls-sec' }, secS, h('div', null, secN, secT)));
      const showInfo = () => { const m = measure(q), c = counts(q); nameB.textContent = nameOf(q); M.clear(info).append(c ? h('div', { class: 'ls-cnt' }, [['면', c[0]], ['모서리', c[1]], ['꼭짓점', c[2]]].map(([a, b]) => h('div', null, a, h('b', null, b + '개')))) : '', K.say(about(q)), ...m.rows.map(([a, b]) => K.rr(a, b)), K.rr('겉넓이', m.aH, 'ok'), h('div', { class: 'ls-f', html: '(겉넓이) = ' + m.fa }), K.rr('부피', m.vH, 'ok'), m.fv ? h('div', { class: 'ls-f', html: '(부피) = ' + m.fv }) : ''); };
      const showSec = () => {
        M.clear(secS); if (!cut) { secN.textContent = '칼이 지나가지 않아요'; secT.textContent = '높이를 바꿔 보세요.'; return; }
        const P = cut.flat, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), k = Math.min(160 / (Math.max(...xs) - Math.min(...xs)), 160 / (Math.max(...ys) - Math.min(...ys)), 34), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2, fl = nrm()[2] >= 0 ? -1 : -1;
        secS.append(s('polygon', { points: P.map((p) => (100 + (p[0] - cx) * k).toFixed(1) + ',' + (100 + fl * (p[1] - cy) * k).toFixed(1)).join(' '), fill: M.d3.face(CUT), stroke: RED, 'stroke-width': 4, 'stroke-linejoin': 'round', filter: 'url(#jm-sh)' }));
        const [nm, tx] = round(q.k) ? roundName(q, S.H * z / 100, th) : [polyName(P), '다면체를 평면으로 자르면 단면은 항상 다각형이에요. 칼이 지나간 면이 ' + P.length + '개라서 변도 ' + P.length + '개예요.']; secN.textContent = nm; secT.textContent = tx; secS.setAttribute('role', 'img'); secS.setAttribute('aria-label', '단면: ' + nm);
      };
      /* 조절 막대 */
      const mk = (key, o) => { const x = M.slider({ ...o, value: q[key], onInput: (v) => { q[key] = v; const b0 = q.b, q0 = q.q; norm(); if (b0 !== q.b) SL.b.set(q.b); if (q0 !== q.q) SL.q.set(q.q); change(); } }); return x; }, cmF = (v) => v + ' cm';
      const SL = { n: mk('n', { label: '밑면의 변의 개수', min: 3, max: 8, fmt: (v) => v + '개' }), a: mk('a', { label: '밑면의 한 변', min: 2, max: 6, fmt: cmF }), b: mk('b', { label: '윗면의 한 변', min: 1, max: 5, fmt: cmF }), r: mk('r', { label: '밑면의 반지름', min: 2, max: 6, fmt: cmF }), q: mk('q', { label: '윗면의 반지름', min: 1, max: 5, fmt: cmF }), h: mk('h', { label: '높이', min: 2, max: 9, fmt: cmF }), e: mk('e', { label: '한 모서리의 길이', min: 1, max: 6, fmt: cmF }) }, USE = { pr: 'nah', py: 'nah', pf: 'nabh', cy: 'rh', co: 'rh', cf: 'rqh', sp: 'r' };
      const sz = M.slider({ label: '칼의 높이', min: 5, max: 95, value: z, fmt: (v) => v + '%', onInput: (v) => { z = v; knife(); } }), st = M.slider({ label: '칼의 기울기', min: 0, max: 90, value: th, fmt: () => M.num(th, 1) + '°', onInput: (v) => { th = v; st.set(v); knife(); } }), sd = M.slider({ label: '칼의 방향', min: 0, max: 175, step: 5, value: dir, fmt: (v) => v + '°', onInput: (v) => { dir = v; knife(); } });
      const sT = M.slider({ label: '펼치기', min: 0, max: 100, value: 0, fmt: (v) => v + '%', onInput: (v) => { run.stop(); V.stop(); t = v / 100; look(t); V.draw(); } });
      let y0 = 24, p0 = 24; const look = (x) => { const e = x * x * (3 - 2 * x), a = ((y0 + 180) % 360 + 360) % 360 - 180; V.st.yaw = lp(a, 0, e); V.st.pitch = lp(p0, 88, e); V.sync(); };
      const unfold = (to, end) => { V.stop(); const a = t; if (a < .01) { y0 = V.st.yaw; p0 = Math.min(40, V.st.pitch); } run.go(M.art.quiet() ? 1 : 2300, (x) => { t = lp(a, to, x); sT.set(Math.round(t * 100)); look(t); V.draw(); }, end); };
      const opened = (to) => { const a = gap; run.go(M.art.quiet() ? 1 : 750, (x) => { gap = lp(a, to, x); V.draw(); }); };
      const knife = () => { run.stop(); recut(); showSec(); V.draw(); };
      const sizeB = h('div', { class: 'ls-ctl' }, Object.values(SL).map((x) => x.el)), noNet = K.say('<b>구는 전개도가 없어요.</b> 구의 겉면은 어디를 보아도 휘어 있어서, 아무리 가늘게 잘라도 평평하게 펼칠 수 없어요. 귤껍질을 눌러 펴면 찢어지는 것과 같아요.');
      const cutB = h('div', { class: 'ls-ctl' }, sz.el, st.el, sd.el, h('div', { class: 'm7-bar' }, M.btn('자른 뒤 벌리기', () => opened(1), 'primary'), M.btn('다시 붙이기', () => opened(0)), M.btn('수평으로', () => { th = 0; st.set(0); knife(); }), M.btn('똑바로 세워서', () => { th = 90; st.set(90); knife(); }))), netB = h('div', { class: 'ls-ctl' }, sT.el, h('div', { class: 'm7-bar' }, M.btn('천천히 펼치기', () => unfold(1), 'primary'), M.btn('다시 접기', () => unfold(0))));
      const seg = M.seg([{ label: '돌려 보기', value: 'turn' }, { label: '자르기', value: 'cut' }, { label: '펼치기', value: 'net' }], mode, (v) => setMode(v));
      const chips = h('div', { class: 'm7-cards', role: 'group', 'aria-label': '입체도형 고르기' }, KIND.map(([k, nm]) => { const b = K.card(nm, () => { q.k = k; change(true); }); b.dataset.k = k; return b; }));
      const paintUi = () => { [...chips.children].forEach((b) => { b.classList.toggle('on', b.dataset.k === q.k); b.setAttribute('aria-pressed', b.dataset.k === q.k); }); const u = isReg(q.k) ? 'e' : USE[q.k]; for (const x in SL) SL[x].el.classList.toggle('ls-hide', !u.includes(x)); cutB.classList.toggle('ls-hide', mode !== 'cut'); secB.classList.toggle('ls-hide', mode !== 'cut'); netB.classList.toggle('ls-hide', mode !== 'net' || q.k === 'sp'); noNet.classList.toggle('ls-hide', mode !== 'net' || q.k !== 'sp'); sd.el.classList.toggle('ls-hide', round(q.k)); };
      const change = (whole0) => { run.stop(); V.stop(); norm(); S = build(q); if (whole0) gap = 0; const flat = mode === 'net' && t > 0; if (whole0 && t > 0) { t = 0; sT.set(0); look(0); } recut(); renet(); if (!whole0 && flat) look(t); showInfo(); showSec(); paintUi(); save(); V.draw(); };
      function setMode(v) { run.stop(); V.stop(); if (mode === 'net' && t > 0) { look(0); } mode = v; t = 0; sT.set(0); gap = 0; y0 = V.st.yaw; p0 = V.st.pitch; paintUi(); V.draw(); }
      const tryIt = ([, o, m, c]) => { Object.assign(q, o); for (const x in SL) SL[x].set(q[x]); if (c) { z = c.z; th = c.th; dir = c.dir; sz.set(z); st.set(Math.round(th)); sd.set(dir); } V.st.yaw = 24; V.st.pitch = 24; V.sync(); change(true); const i = ['turn', 'cut', 'net'].indexOf(m), b = seg.querySelectorAll('button')[i]; b ? b.click() : setMode(m); if (m === 'net') unfold(1); else if (m === 'cut') setTimeout(() => stage.isConnected && opened(1), 500); };
      const clearB = M.btn('처음 값으로 (저장 지우기)', () => { try { localStorage.removeItem(KEY); } catch (e) {} q = { ...FIRST }; z = 50; th = dir = 0; sz.set(50); st.set(0); sd.set(0); for (const x in SL) SL[x].set(q[x]); V.st.yaw = V.st.pitch = 24; V.sync(); change(true); clearTimeout(saved); seg.querySelectorAll('button')[0].click(); }, 'ghost');
      stage.append(h('div', { class: 'ls-top' }, chips, h('div', { class: 'ls-try' }, h('b', null, '이렇게 해 보세요'), TRY.map((x) => M.btn(x[0], () => tryIt(x))))),
        M.row(h('div', { class: 'col m7-wide' }, seg, V.box, V.bar, cutB, netB, noNet, sizeB, clearB), h('div', { class: 'col m7-side' }, nameB, secB, info)));
      change(true);
      return () => { run.stop(); V.stop(); clearTimeout(saved); const g = cur; g && g.free(); };
    },
  };
  (M.labs = M.labs || []).push({ id: 'lab-solid', group: 0, order: 20, title: '입체도형 작업대', desc: '기둥, 뿔, 구, 정다면체를 돌리고 자르고 펼쳐요', grade: '1학년', art() {
    const K = M.m7, g = M.svg(300, 170), sky = s('rect', { x: 0, y: 0, width: 300, height: 170, fill: M.d3.face('#e4f4fe') }); g.append(sky, s('path', { d: 'M0,122 H300 V170 H0 Z', fill: M.art.mat.wood('#d8ab76') }), s('path', { d: 'M0,122 H300', stroke: '#fff', 'stroke-width': 2, opacity: .7 })); if (!K) return g;
    const put = (x, y, w, items, o) => { const V = K.View(120, 120, { plain: true, sc: w, cx: 60, cy: 104, ...o }); V.set(() => items); const n = s('g', { transform: 'translate(' + (x - 60) + ',' + (y - 104) + ')' }); while (V.svg.firstChild) n.append(V.svg.firstChild); g.append(M.art.shadow(x, y, 34), n); };
    put(62, 146, 21, [{ b: build({ k: 'pr', n: 5, a: 2, h: 3.6 }).b, ew: 1.5 }], { yaw: 20, pitch: 24 }); const c = build({ k: 'cf', r: 1.7, q: .8, h: 3.2 }).b, x = slice(c, unit([.38, 0, 1]), unit([.38, 0, 1])[2] * 1.7); put(150, 154, 21, [{ b: x.lo, hid: false, ew: 1.5 }, { b: { ...x.hi, v: x.hi.v.map((p) => [p[0] + .25, p[1], p[2] + .75]) }, hid: false, ew: 1.5 }], { yaw: 0, pitch: 26 }); const e = build({ k: '3,5', e: 1.9 }); put(240, 148, 20, [{ b: e.b, ew: 1.5 }], { yaw: 14, pitch: 20 }); return g; } });
})();
