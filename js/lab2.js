/* 실험실 2: 작도 실험실(#/lab-draw), 사진 속 수학(#/lab-photo)
   계산은 화면과 떼어 M.lab2.geo(작도), M.lab2.ph(사진)에 두었다. 검산 스크립트(.internal/lab2-check.js)가 그대로 불러 쓴다. */
/* ==================== 0. 작도 계산 ==================== */
(function () {
  const M = window.M; M.pages = M.pages || {}; M.labs = M.labs || []; const L2 = M.lab2 = M.lab2 || {};
  const hy = Math.hypot, D = (a, b) => hy(a.x - b.x, a.y - b.y), EPS = 1e-9, TAU = Math.PI * 2;
  const norm = (a) => { a %= TAU; if (a > Math.PI) a -= TAU; if (a <= -Math.PI) a += TAU; return a; };
  /* 물체: 점 free{x,y} on{o,k} x{a,b,i} / 선 lin{k:seg|ray|line,p,q} / 원 circ{c,a,b}: 중심 c, 반지름은 두 점 a, b 사이의 거리 */
  const lo = (L) => (L.k === 'line' ? -Infinity : 0), hi = (L) => (L.k === 'seg' ? 1 : Infinity);
  const inR = (L, t, e = EPS) => t >= lo(L) - e && t <= hi(L) + e;
  const at = (L, t) => ({ x: L.p.x + (L.q.x - L.p.x) * t, y: L.p.y + (L.q.y - L.p.y) * t });
  /* 두 물체의 교점. 자리(0, 1)는 선의 방향이나 두 중심의 순서로 정해져서 점을 끌어도 바뀌지 않는다. 없으면 null */
  const inter = (A, B) => {
    if (!A || !B) return [null, null];
    if (A.t === 'lin' && B.t === 'lin') {
      const ax = A.q.x - A.p.x, ay = A.q.y - A.p.y, bx = B.q.x - B.p.x, by = B.q.y - B.p.y, det = ax * by - ay * bx; if (Math.abs(det) < 1e-10 * (hy(ax, ay) * hy(bx, by) || 1)) return [null, null];
      const cx = B.p.x - A.p.x, cy = B.p.y - A.p.y, t = (cx * by - cy * bx) / det, u = (cx * ay - cy * ax) / det; return [inR(A, t) && inR(B, u) ? at(A, t) : null, null];
    }
    if (A.t === 'circ' && B.t === 'lin') return inter(B, A);
    if (A.t === 'lin') {
      const dx = A.q.x - A.p.x, dy = A.q.y - A.p.y, l2 = dx * dx + dy * dy; if (l2 < 1e-18) return [null, null];
      const t0 = ((B.c.x - A.p.x) * dx + (B.c.y - A.p.y) * dy) / l2, f = at(A, t0); let h2 = B.r * B.r - (f.x - B.c.x) ** 2 - (f.y - B.c.y) ** 2; if (h2 < 0) { if (h2 < -1e-9 * B.r * B.r) return [null, null]; h2 = 0; }
      const s = Math.sqrt(h2 / l2); return [t0 - s, t0 + s].map((t) => (inR(A, t) ? at(A, t) : null));
    }
    const dx = B.c.x - A.c.x, dy = B.c.y - A.c.y, d = hy(dx, dy); if (d < 1e-9) return [null, null];
    const a = (d * d + A.r * A.r - B.r * B.r) / (2 * d); let h2 = A.r * A.r - a * a; if (h2 < 0) { if (h2 < -1e-9 * A.r * A.r) return [null, null]; h2 = 0; }
    const hh = Math.sqrt(h2), mx = A.c.x + a * dx / d, my = A.c.y + a * dy / d; return [{ x: mx - hh * dy / d, y: my + hh * dx / d }, { x: mx + hh * dy / d, y: my - hh * dx / d }];
  };
  const isPt = (o) => o.t === 'free' || o.t === 'on' || o.t === 'x';
  const ev = (O) => {
    const V = {};
    for (const o of O) {
      let v = null;
      if (o.t === 'free') v = { x: o.x, y: o.y };
      else if (o.t === 'on') { const c = V[o.o]; if (c) v = c.t === 'lin' ? at(c, o.k) : { x: c.c.x + c.r * Math.cos(o.k), y: c.c.y + c.r * Math.sin(o.k) }; }
      else if (o.t === 'x') v = inter(V[o.a], V[o.b])[o.i];
      else if (o.t === 'lin') { const p = V[o.p], q = V[o.q]; if (p && q && D(p, q) > 1e-7) v = { t: 'lin', k: o.k, p, q }; }
      else if (o.t === 'circ') { const c = V[o.c], a = V[o.a], b = V[o.b]; if (c && a && b && D(a, b) > 1e-7) v = { t: 'circ', c, r: D(a, b) }; }
      V[o.id] = v;
    }
    return V;
  };
  const refs = (o) => (o.t === 'on' ? [o.o] : o.t === 'x' ? [o.a, o.b] : o.t === 'lin' ? [o.p, o.q] : o.t === 'circ' ? [o.c, o.a, o.b] : []);
  /* id와 거기에 딸린 것 모두 */
  const deps = (O, id) => { const S = new Set([id]); O.forEach((o) => { if (refs(o).some((r) => S.has(r))) S.add(o.id); }); return S; };
  const proj = (c, m) => { if (c.t === 'circ') { const k = Math.atan2(m.y - c.c.y, m.x - c.c.x); return { k, x: c.c.x + c.r * Math.cos(k), y: c.c.y + c.r * Math.sin(k) }; } const dx = c.q.x - c.p.x, dy = c.q.y - c.p.y; let k = ((m.x - c.p.x) * dx + (m.y - c.p.y) * dy) / (dx * dx + dy * dy); k = Math.max(lo(c), Math.min(hi(c), k)); return { k, ...at(c, k) }; };
  /* 호가 보이는 범위 [가운데 각, 반쪽 크기]. 딸린 교점이 늘 보이게 넓힌다 */
  const arcOf = (o, V, O) => { if (!o.arc || !V[o.id]) return null; let [m, w] = o.arc; const c = V[o.id].c; O.forEach((p) => { if (V[p.id] && ((p.t === 'x' && (p.a === o.id || p.b === o.id)) || (p.t === 'on' && p.o === o.id))) w = Math.max(w, Math.abs(norm(Math.atan2(V[p.id].y - c.y, V[p.id].x - c.x) - m)) + .12); }); return w >= Math.PI ? null : [m, w]; };

  /* ---------- 관계 ---------- */
  const ang = (o, a, b) => Math.abs(norm(Math.atan2(a.y - o.y, a.x - o.x) - Math.atan2(b.y - o.y, b.x - o.x)));
  const off = (L, p) => { const dx = L.q.x - L.p.x, dy = L.q.y - L.p.y; return Math.abs((p.x - L.p.x) * dy - (p.y - L.p.y) * dx) / hy(dx, dy); };
  const cover = (L, p, e) => { if (off(L, p) > e) return false; const dx = L.q.x - L.p.x, dy = L.q.y - L.p.y, l2 = dx * dx + dy * dy; return inR(L, ((p.x - L.p.x) * dx + (p.y - L.p.y) * dy) / l2, e / Math.sqrt(l2) + EPS); };
  const joined = (X, a, b, e) => X.lin.some((L) => cover(L, a, e) && cover(L, b, e));
  /* 꼭짓점 o에서 선 L을 따라 갈 수 있는 방향의 점들 */
  const dirs = (L, o, e) => { const out = [], u = { x: L.q.x - L.p.x, y: L.q.y - L.p.y }, l = hy(u.x, u.y); [1, -1].forEach((s) => { const p = { x: o.x + u.x / l * s * 20, y: o.y + u.y / l * s * 20 }; if (cover(L, o, e) && cover(L, p, e + 1e-6)) out.push(p); }); return out; };
  const isBis = (L, a, b, e) => off(L, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }) <= e && Math.abs((L.q.x - L.p.x) * (b.x - a.x) + (L.q.y - L.p.y) * (b.y - a.y)) <= e * .01 * hy(L.q.x - L.p.x, L.q.y - L.p.y) * D(a, b);
  const isHalf = (L, o, a, b, e) => dirs(L, o, e).some((p) => Math.abs(ang(o, p, a) - ang(o, p, b)) <= e * .01 && ang(o, p, a) < Math.PI / 2 && Math.abs(ang(o, p, a) * 2 - ang(o, a, b)) <= e * .02);
  const circum = (a, b, c) => { const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y)), q = (p) => p.x * p.x + p.y * p.y; return { x: (q(a) * (b.y - c.y) + q(b) * (c.y - a.y) + q(c) * (a.y - b.y)) / d, y: (q(a) * (c.x - b.x) + q(b) * (a.x - c.x) + q(c) * (b.x - a.x)) / d }; };
  const incen = (A, B, C) => { const a = D(B, C), b = D(C, A), c = D(A, B), s = a + b + c; return { x: (a * A.x + b * B.x + c * C.x) / s, y: (a * A.y + b * B.y + c * C.y) / s, r: Math.abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x)) / s }; };
  const ctx = (O, V) => { const X = { V, O, lin: [], circ: [], pt: [] }; O.forEach((o) => { const v = V[o.id]; if (!v) return; if (isPt(o)) X.pt.push(v); else { X[o.t].push(v); } }); return X; };
  const PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const near = (a, b, e) => Math.abs(a - b) <= e;

  /* ---------- 도전 과제 ---------- */
  const F = (id, x, y, n) => ({ id, t: 'free', x, y, n }), On = (id, o, k, n) => ({ id, t: 'on', o, k, n }), X = (id, a, b, nx, ny, n) => ({ id, t: 'x', a, b, near: [nx, ny], n }), Ln = (id, k, p, q, n) => ({ id, t: 'lin', k, p, q, n }), C = (id, c, a, b) => ({ id, t: 'circ', c, a, b });
  const lines = (O) => O.filter((o) => o.t === 'lin' && !o.g).map((o) => [o.id]), points = (O) => O.filter((o) => isPt(o) && !o.g).map((o) => [o.id]), circles = (O) => O.filter((o) => o.t === 'circ' && !o.g).map((o) => [o.id]);
  const triples = (O) => { const P = O.filter(isPt).map((o) => o.id), R = []; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (let k = j + 1; k < P.length; k++) R.push([P[i], P[j], P[k]]); return R; };
  const tri = (len) => (x, c, e) => { const p = c.map((i) => x.V[i]); return p.every(Boolean) && Math.min(D(p[0], p[1]), D(p[1], p[2]), D(p[0], p[2])) > 5 && PERM.some((m) => len(x.V, p[m[0]], p[m[1]], p[m[2]], e)) && joined(x, p[0], p[1], e) && joined(x, p[1], p[2], e) && joined(x, p[0], p[2], e); };
  const segL = (V, id) => D(V[id].p, V[id].q);
  const hasC = (x, c, r) => x.circ.some((k) => D(k.c, c) < 1e-6 && (r == null || near(k.r, r, 1e-6)));
  const hasP = (x, f) => x.pt.some(f);
  const giv = (x) => new Set(x.O.filter((o) => o.g).map((o) => o.id));
  const mineL = (x) => { const g = giv(x); return x.O.filter((o) => o.t === 'lin' && !g.has(o.id) && x.V[o.id]).map((o) => x.V[o.id]); };
  const mineP = (x) => { const g = giv(x); return x.O.filter((o) => isPt(o) && !g.has(o.id) && x.V[o.id]).map((o) => x.V[o.id]); };
  /* 두 끝점에 같은 반지름의 원 */
  const twin = (x, a, b) => x.circ.some((k) => D(k.c, a) < 1e-6 && 2 * k.r > D(a, b) && x.circ.some((m) => D(m.c, b) < 1e-6 && near(m.r, k.r, 1e-6)));
  const TRI = (V) => [V.A, V.B, V.C], sides = (V) => [[V.A, V.B], [V.B, V.C], [V.C, V.A]], corners = (V) => [[V.A, V.B, V.C], [V.B, V.C, V.A], [V.C, V.A, V.B]];
  const nBis = (x) => sides(x.V).filter(([a, b]) => mineL(x).some((L) => isBis(L, a, b, 1e-6))).length, nHalf = (x) => corners(x.V).filter(([o, a, b]) => mineL(x).some((L) => isHalf(L, o, a, b, 1e-6))).length;
  const near2 = (x, c, a, b) => x.circ.some((k) => D(k.c, c) < 1e-6 && x.pt.some((p) => near(D(p, c), k.r, 1e-6) && ang(c, p, a) < 1e-6) && x.pt.some((p) => near(D(p, c), k.r, 1e-6) && ang(c, p, b) < 1e-6));
  /* 만든 선분(길이 a)의 양 끝 */
  const bases = (x, a) => { const P = mineP(x), R = []; P.forEach((p) => P.forEach((q) => { if (p !== q && near(D(p, q), a, 1e-6) && joined(x, p, q, 1e-6)) R.push([p, q]); })); return R; };
  const hasAng = (x, o, b, t) => mineL(x).some((L) => dirs(L, o, 1e-6).some((p) => near(ang(o, p, b), t, 1e-8)));

  /* 각 옮기기: 꼭짓점 o(변 r1, r2)를 꼭짓점 v, 기준선 base 위로 */
  const copyAng = (k, r1, r2, o, v, base, d, e, q) => [[On(k + 'P', r1, q), C(k + '1', o, o, k + 'P'), X(k + 'Q', k + '1', r2, ...e)], [C(k + '2', v, o, k + 'P'), X(k + 'D', k + '2', base, ...d)], [C(k + '3', k + 'D', k + 'P', k + 'Q')]];
  const T = [
    { id: 'seg', set: 0, title: '길이가 같은 선분', page: '1학년 165쪽', box: [90, 70, 740, 400], say: '선분 AB와 길이가 같은 선분 PQ를 직선 <i>l</i> 위에 작도해요.',
      given: [F('A', 150, 140, 'A'), F('B', 400, 140, 'B'), Ln('AB', 'seg', 'A', 'B'), F('P', 220, 370, 'P'), F('H', 730, 390, ''), Ln('l', 'line', 'P', 'H', 'l')],
      cand: points, test: (x, [i], e) => { const q = x.V[i]; return q && near(D(q, x.V.P), D(x.V.A, x.V.B), e) && off(x.V.l, q) <= e; },
      sol: [['컴퍼스를 선분 AB의 길이만큼 벌린 다음, 바늘을 점 P로 옮겨 원을 그려요. 컴퍼스의 <b>길이 옮기기</b>를 쓰면 돼요.', [C('c1', 'P', 'A', 'B')], (x) => hasC(x, x.V.P, D(x.V.A, x.V.B))], ['원과 직선 <i>l</i>이 만나는 점을 <b>교점 찍기</b>로 찍어요. 그 점이 Q예요.', [X('Q', 'c1', 'l', 470, 380, 'Q')], () => false]],
      why: '컴퍼스를 벌린 길이가 그대로 반지름이 되니까, 자로 재지 않아도 PQ의 길이는 언제나 AB와 같아요.' },
    { id: 'angle', set: 0, title: '크기가 같은 각', page: '1학년 166쪽', box: [60, 70, 800, 330], say: '∠XOY와 크기가 같고 반직선 AB를 한 변으로 하는 각을 작도해요.',
      given: [F('O', 110, 320, 'O'), F('X', 390, 350, 'X'), F('Y', 310, 130, 'Y'), Ln('OX', 'ray', 'O', 'X'), Ln('OY', 'ray', 'O', 'Y'), F('A', 510, 280, 'A'), F('B', 800, 280, 'B'), Ln('AB', 'ray', 'A', 'B')],
      cand: lines, test: (x, [i], e) => { const L = x.V[i]; return L && dirs(L, x.V.A, e).some((p) => near(ang(x.V.A, p, x.V.B), ang(x.V.O, x.V.X, x.V.Y), e * .01)); },
      sol: [['점 O에 바늘을 꽂고 적당한 크기의 원을 그려요. 원이 반직선 OX, OY와 만나는 두 점이 필요해요. (교점 P, Q)', [On('P', 'OX', .6, 'P'), C('c1', 'O', 'O', 'P'), X('Q', 'c1', 'OY', 230, 200, 'Q')], (x) => near2(x, x.V.O, x.V.X, x.V.Y)],
        ['컴퍼스를 벌린 길이 OP를 그대로 두고, 바늘을 점 A로 옮겨 원을 그려요. 이 원과 반직선 AB의 교점 D를 찍어요.', [C('c2', 'A', 'O', 'P'), X('D', 'c2', 'AB', 680, 280, 'D')], (x) => x.circ.some((k) => D(k.c, x.V.O) < 1e-6 && x.circ.some((m) => D(m.c, x.V.A) < 1e-6 && near(m.r, k.r, 1e-6)) && hasP(x, (p) => near(D(p, x.V.A), k.r, 1e-6) && ang(x.V.A, p, x.V.B) < 1e-6))],
        ['이번에는 컴퍼스로 PQ의 길이를 재요. 점 D에 바늘을 꽂고 그 길이로 원을 그려, 앞에서 그린 원과의 교점 C를 찍어요.', [C('c3', 'D', 'P', 'Q'), X('C', 'c2', 'c3', 610, 150, 'C')], (x) => hasP(x, (p) => near(ang(x.V.A, p, x.V.B), ang(x.V.O, x.V.X, x.V.Y), 1e-8) && D(p, x.V.A) > 1)],
        ['점 A에서 점 C를 지나는 <b>반직선</b>을 그으면 끝이에요.', [Ln('AC', 'ray', 'A', 'C')], () => false]],
      why: '점 O와 A에 그린 두 원의 반지름이 같고 PQ와 DC의 길이도 같아요. 세 변의 길이가 각각 같은 두 삼각형은 합동(SSS 합동)이니까 각의 크기도 같아요.' },
    { id: 'par', set: 0, title: '평행선', page: '1학년 167쪽', box: [100, 60, 740, 440], say: '점 P를 지나고 직선 <i>l</i>에 평행한 직선을 작도해요.',
      given: [F('E', 160, 410, ''), F('F', 780, 410, ''), Ln('l', 'line', 'E', 'F', 'l'), F('P', 430, 230, 'P')],
      cand: lines, test: (x, [i], e) => { const L = x.V[i], l = x.V.l; if (!L) return false; const c = (L.q.x - L.p.x) * (l.q.y - l.p.y) - (L.q.y - L.p.y) * (l.q.x - l.p.x); return cover(L, x.V.P, e) && Math.abs(c) <= e * .01 * D(L.p, L.q) * D(l.p, l.q) && off(l, L.p) > 5; },
      sol: [['점 P를 지나면서 직선 <i>l</i>과 만나는 직선을 하나 그어요. <i>l</i>과 만나는 점을 A라고 할게요.', [On('A', 'l', .28, 'A'), Ln('m', 'line', 'A', 'P')], (x) => mineL(x).some((L) => cover(L, x.V.P, 1e-6) && hasP(x, (p) => off(x.V.l, p) < 1e-6 && cover(L, p, 1e-6)))],
        ['점 A에 바늘을 꽂고 원을 그려, 두 직선과 만나는 점 B와 C를 찍어요.', [On('B', 'l', .46, 'B'), C('c1', 'A', 'A', 'B'), X('C', 'c1', 'm', 400, 300, 'C')], (x) => x.circ.some((k) => off(x.V.l, k.c) < 1e-6 && mineL(x).some((L) => cover(L, x.V.P, 1e-6) && cover(L, k.c, 1e-6) && hasP(x, (p) => near(D(p, k.c), k.r, 1e-6) && cover(L, p, 1e-6))) && hasP(x, (p) => near(D(p, k.c), k.r, 1e-6) && off(x.V.l, p) < 1e-6))],
        ['컴퍼스를 벌린 길이 그대로 바늘을 점 P로 옮겨 원을 그리고, 처음 그은 직선과의 교점 D를 찍어요.', [C('c2', 'P', 'A', 'B'), X('D', 'c2', 'm', 480, 90, 'D')], (x) => x.circ.some((k) => off(x.V.l, k.c) < 1e-6 && x.circ.some((m) => D(m.c, x.V.P) < 1e-6 && near(m.r, k.r, 1e-6) && hasP(x, (p) => near(D(p, x.V.P), m.r, 1e-6))))],
        ['BC의 길이를 재서, 점 D에 바늘을 꽂고 원을 그려요. 앞의 원과 만나는 점 Q를 찍어요.', [C('c3', 'D', 'B', 'C'), X('Q', 'c2', 'c3', 540, 230, 'Q')], (x) => hasP(x, (p) => D(p, x.V.P) > 1 && Math.abs((p.x - x.V.P.x) * (x.V.F.y - x.V.E.y) - (p.y - x.V.P.y) * (x.V.F.x - x.V.E.x)) < 1e-5 * D(x.V.E, x.V.F))],
        ['점 P와 점 Q를 지나는 직선을 그어요.', [Ln('PQ', 'line', 'P', 'Q')], () => false]],
      why: '크기가 같은 각을 옮겨서 동위각의 크기를 같게 만들었어요. 동위각의 크기가 같으면 두 직선은 평행해요.' },
    { id: 'sss', set: 0, title: '삼각형: 세 변', page: '1학년 169쪽', box: [50, 60, 830, 470], say: '길이가 <i>a</i>, <i>b</i>, <i>c</i>인 선분을 세 변으로 하는 삼각형을 작도해요. 오른쪽 빈 곳에 그려 보세요.',
      given: [F('a1', 80, 110, ''), F('a2', 310, 110, ''), Ln('a', 'seg', 'a1', 'a2', 'a'), F('b1', 80, 190, ''), F('b2', 280, 190, ''), Ln('b', 'seg', 'b1', 'b2', 'b'), F('c1', 80, 270, ''), F('c2', 240, 270, ''), Ln('c', 'seg', 'c1', 'c2', 'c')],
      cand: triples, test: tri((V, p, q, r, e) => near(D(p, q), segL(V, 'a'), e) && near(D(q, r), segL(V, 'b'), e) && near(D(p, r), segL(V, 'c'), e)),
      sol: [['직선을 하나 긋고, 그 위에 길이가 <i>a</i>인 선분 BC를 작도해요. 직선 위의 한 점 B에 바늘을 꽂고 <i>a</i>의 길이로 원을 그리면 C가 정해져요.', [F('B', 480, 460, 'B'), F('H', 830, 460, ''), Ln('l', 'line', 'B', 'H', 'l'), C('k1', 'B', 'a1', 'a2'), X('C', 'k1', 'l', 710, 460, 'C')], (x) => bases(x, segL(x.V, 'a')).length > 0],
        ['점 B에 바늘을 꽂고 반지름의 길이가 <i>c</i>인 원을 그려요.', [C('k2', 'B', 'c1', 'c2')], (x) => bases(x, segL(x.V, 'a')).some(([p]) => hasC(x, p, segL(x.V, 'c')))],
        ['점 C에 바늘을 꽂고 반지름의 길이가 <i>b</i>인 원을 그려, 두 원의 교점 A를 찍어요.', [C('k3', 'C', 'b1', 'b2'), X('A', 'k2', 'k3', 560, 320, 'A')], (x) => bases(x, segL(x.V, 'a')).some(([p, q]) => hasP(x, (r) => near(D(p, r), segL(x.V, 'c'), 1e-6) && near(D(q, r), segL(x.V, 'b'), 1e-6)))],
        ['점 A와 B, 점 A와 C를 각각 <b>선분</b>으로 이어요.', [Ln('AB', 'seg', 'A', 'B'), Ln('AC', 'seg', 'A', 'C')], () => false]],
      why: '세 변의 길이가 정해지면 삼각형의 모양과 크기는 한 가지로 정해져요. 한 변이 다른 두 변의 길이의 합보다 길어지면 두 원이 만나지 않아서 삼각형이 사라져요.' },
    { id: 'sas', set: 0, title: '삼각형: 두 변과 끼인각', page: '1학년 170쪽', box: [50, 60, 830, 490], say: '길이가 <i>a</i>, <i>c</i>인 두 변과 그 끼인각 ∠B가 주어진 삼각형을 작도해요.',
      given: [F('a1', 80, 110, ''), F('a2', 310, 110, ''), Ln('a', 'seg', 'a1', 'a2', 'a'), F('c1', 80, 180, ''), F('c2', 270, 180, ''), Ln('c', 'seg', 'c1', 'c2', 'c'), F('V', 90, 430, 'B'), F('V1', 300, 430, ''), F('V2', 200, 260, ''), Ln('r1', 'seg', 'V', 'V1'), Ln('r2', 'seg', 'V', 'V2')],
      cand: triples, test: tri((V, p, q, r, e) => near(D(p, q), segL(V, 'a'), e) && near(D(p, r), segL(V, 'c'), e) && near(ang(p, q, r), ang(V.V, V.V1, V.V2), e * .01)),
      sol: [['직선을 하나 긋고, 그 위에 길이가 <i>a</i>인 선분 B′C′을 작도해요.', [F('B', 500, 480, 'B′'), F('H', 850, 480, ''), Ln('l', 'line', 'B', 'H', 'l'), C('k1', 'B', 'a1', 'a2'), X('C', 'k1', 'l', 730, 480, 'C′')], (x) => bases(x, segL(x.V, 'a')).length > 0],
        ['∠B와 크기가 같은 각을 점 B′에 작도해요. 먼저 ∠B의 꼭짓점과 점 B′에 같은 크기의 원을 그리고, 벌어진 길이를 옮겨요.', [...copyAng('u', 'r1', 'r2', 'V', 'B', 'l', [600, 480], [140, 345], .48).flat(), X('uE', 'u2', 'u3', 550, 395), Ln('BP', 'ray', 'B', 'uE')], (x) => bases(x, segL(x.V, 'a')).some(([p, q]) => hasAng(x, p, q, ang(x.V.V, x.V.V1, x.V.V2)))],
        ['점 B′에 바늘을 꽂고 반지름의 길이가 <i>c</i>인 원을 그려, 각의 변과 만나는 점 A′을 찍어요.', [C('k3', 'B', 'c1', 'c2'), X('A', 'k3', 'BP', 600, 315, 'A′')], (x) => bases(x, segL(x.V, 'a')).some(([p, q]) => hasP(x, (r) => near(D(p, r), segL(x.V, 'c'), 1e-6) && near(ang(p, q, r), ang(x.V.V, x.V.V1, x.V.V2), 1e-8)))],
        ['점 A′과 C′을 <b>선분</b>으로 이어요.', [Ln('AC', 'seg', 'A', 'C')], () => false]],
      why: '두 변의 길이와 그 끼인각의 크기가 정해지면 삼각형은 한 가지로 정해져요.' },
    { id: 'asa', set: 0, title: '삼각형: 한 변과 양 끝 각', page: '1학년 171쪽', box: [50, 50, 840, 530], say: '길이가 <i>a</i>인 한 변과 그 양 끝 각 ∠B, ∠C가 주어진 삼각형을 작도해요.',
      given: [F('a1', 80, 90, ''), F('a2', 320, 90, ''), Ln('a', 'seg', 'a1', 'a2', 'a'), F('V', 90, 300, 'B'), F('V1', 290, 300, ''), F('V2', 190, 150, ''), Ln('r1', 'seg', 'V', 'V1'), Ln('r2', 'seg', 'V', 'V2'), F('W', 300, 540, 'C'), F('W1', 100, 540, ''), F('W2', 170, 390, ''), Ln('s1', 'seg', 'W', 'W1'), Ln('s2', 'seg', 'W', 'W2')],
      cand: triples, test: tri((V, p, q, r, e) => near(D(p, q), segL(V, 'a'), e) && near(ang(p, q, r), ang(V.V, V.V1, V.V2), e * .01) && near(ang(q, p, r), ang(V.W, V.W1, V.W2), e * .01)),
      sol: [['직선을 하나 긋고, 그 위에 길이가 <i>a</i>인 선분 B′C′을 작도해요.', [F('B', 510, 470, 'B′'), F('H', 870, 470, ''), Ln('l', 'line', 'B', 'H', 'l'), C('k1', 'B', 'a1', 'a2'), X('C', 'k1', 'l', 750, 470, 'C′')], (x) => bases(x, segL(x.V, 'a')).length > 0],
        ['점 B′에 ∠B와 크기가 같은 각을 작도해요. 두 꼭짓점에 같은 크기의 원을 그리고, 벌어진 길이를 옮겨요.', [...copyAng('u', 'r1', 'r2', 'V', 'B', 'l', [600, 470], [140, 225], .45).flat(), X('uE', 'u2', 'u3', 560, 395), Ln('BP', 'ray', 'B', 'uE')], (x) => bases(x, segL(x.V, 'a')).some(([p, q]) => hasAng(x, p, q, ang(x.V.V, x.V.V1, x.V.V2)))],
        ['점 C′에 ∠C와 크기가 같은 각을 작도해요. 방법은 앞과 같아요.', [...copyAng('w', 's1', 's2', 'W', 'C', 'l', [660, 470], [235, 475], .45).flat(), X('wE', 'w2', 'w3', 685, 405), Ln('CQ', 'ray', 'C', 'wE')], (x) => bases(x, segL(x.V, 'a')).some(([p, q]) => hasAng(x, p, q, ang(x.V.V, x.V.V1, x.V.V2)) && hasAng(x, q, p, ang(x.V.W, x.V.W1, x.V.W2)))],
        ['두 반직선의 교점 A′을 찍으면 삼각형 A′B′C′이 완성돼요.', [X('A', 'BP', 'CQ', 630, 300, 'A′')], () => false]],
      why: '한 변의 길이와 그 양 끝 각의 크기가 정해지면 삼각형은 한 가지로 정해져요. 두 각의 크기의 합이 180°보다 작아야 두 반직선이 만나요.' },
    { id: 'eq', set: 0, title: '정삼각형', page: '1학년 172쪽', box: [130, 70, 660, 500], say: '선분 AB를 한 변으로 하는 정삼각형을 작도해요.',
      given: [F('A', 340, 420, 'A'), F('B', 580, 420, 'B'), Ln('AB', 'seg', 'A', 'B')],
      cand: triples, test: tri((V, p, q, r, e) => { const a = D(V.A, V.B); return near(D(p, q), a, e) && near(D(q, r), a, e) && near(D(p, r), a, e); }),
      sol: [['점 A에 바늘을 꽂고, 반지름이 선분 AB인 원을 그려요.', [C('c1', 'A', 'A', 'B')], (x) => hasC(x, x.V.A, D(x.V.A, x.V.B))], ['점 B에 바늘을 꽂고, 같은 길이로 원을 그려요.', [C('c2', 'B', 'A', 'B')], (x) => hasC(x, x.V.B, D(x.V.A, x.V.B))], ['두 원이 만나는 점을 <b>교점 찍기</b>로 찍어요. 그 점이 C예요.', [X('C', 'c1', 'c2', 460, 212, 'C')], (x) => hasP(x, (p) => near(D(p, x.V.A), D(x.V.A, x.V.B), 1e-6) && near(D(p, x.V.B), D(x.V.A, x.V.B), 1e-6))], ['점 C와 A, 점 C와 B를 각각 <b>선분</b>으로 이어요.', [Ln('AC', 'seg', 'A', 'C'), Ln('BC', 'seg', 'B', 'C')], () => false]],
      why: '두 원의 반지름이 모두 AB의 길이라서 세 변의 길이가 모두 같아요.' },
    { id: 'perp', set: 1, title: '선분의 수직이등분선', page: '', box: [150, 40, 620, 520], say: '선분 AB의 수직이등분선을 작도해요. 수직이등분선은 선분의 중점을 지나고 그 선분에 수직인 직선이에요.',
      given: [F('A', 310, 300, 'A'), F('B', 610, 300, 'B'), Ln('AB', 'seg', 'A', 'B')],
      cand: lines, test: (x, [i], e) => { const L = x.V[i]; return L && isBis(L, x.V.A, x.V.B, e) && cover(L, { x: (x.V.A.x + x.V.B.x) / 2, y: (x.V.A.y + x.V.B.y) / 2 }, e); },
      sol: [['컴퍼스를 선분 AB의 절반보다 길게 벌려서, 점 A에 바늘을 꽂고 원을 그려요.', [On('R', 'AB', .72, ''), C('c1', 'A', 'A', 'R')], (x) => x.circ.some((k) => D(k.c, x.V.A) < 1e-6 || D(k.c, x.V.B) < 1e-6)], ['벌린 길이를 바꾸지 말고, 바늘을 점 B로 옮겨 원을 그려요.', [C('c2', 'B', 'A', 'R')], (x) => twin(x, x.V.A, x.V.B)], ['두 원이 만나는 두 점을 찍어요.', [X('P', 'c1', 'c2', 460, 145, 'P'), X('Q', 'c1', 'c2', 460, 455, 'Q')], (x) => x.pt.filter((p) => near(D(p, x.V.A), D(p, x.V.B), 1e-6)).length > 1], ['두 교점을 지나는 직선을 그어요.', [Ln('m', 'line', 'P', 'Q')], () => false]],
      why: '두 교점은 모두 점 A와 B에서 같은 거리에 있어요. 두 점 A, B에서 같은 거리에 있는 점들은 모두 수직이등분선 위에 있어요.' },
    { id: 'bis', set: 1, title: '각의 이등분선', page: '', box: [140, 60, 640, 470], say: '∠XOY를 크기가 같은 두 각으로 나누는 반직선을 작도해요.',
      given: [F('O', 220, 440, 'O'), F('X', 700, 440, 'X'), F('Y', 520, 130, 'Y'), Ln('OX', 'ray', 'O', 'X'), Ln('OY', 'ray', 'O', 'Y')],
      cand: lines, test: (x, [i], e) => { const L = x.V[i]; return L && isHalf(L, x.V.O, x.V.X, x.V.Y, e); },
      sol: [['점 O에 바늘을 꽂고 적당한 크기의 원을 그려요. 각의 두 변과 만나는 점 A와 B를 찍어요.', [On('A', 'OX', .48, 'A'), C('c1', 'O', 'O', 'A'), X('B', 'c1', 'OY', 380, 270, 'B')], (x) => near2(x, x.V.O, x.V.X, x.V.Y)], ['점 A와 점 B에 차례로 바늘을 꽂고, 같은 길이로 원을 하나씩 그려요.', [C('c2', 'A', 'O', 'A'), C('c3', 'B', 'O', 'A')], (x) => x.pt.some((a) => ang(x.V.O, a, x.V.X) < 1e-6 && D(a, x.V.O) > 1 && x.pt.some((b) => ang(x.V.O, b, x.V.Y) < 1e-6 && near(D(a, x.V.O), D(b, x.V.O), 1e-6) && D(b, x.V.O) > 1 && twin(x, a, b)))], ['두 원이 각의 안쪽에서 만나는 점 C를 찍어요.', [X('C', 'c2', 'c3', 590, 230, 'C')], (x) => hasP(x, (p) => D(p, x.V.O) > 1 && near(ang(x.V.O, p, x.V.X), ang(x.V.O, p, x.V.Y), 1e-8))], ['점 O에서 점 C를 지나는 <b>반직선</b>을 그어요.', [Ln('OC', 'ray', 'O', 'C')], () => false]],
      why: '△OAC와 △OBC는 세 변의 길이가 각각 같아서 합동(SSS 합동)이에요. 그래서 점 O에 모인 두 각의 크기가 같아요.' },
    { id: 'circ', set: 1, title: '외심과 외접원', page: '개념은 2학년 162~163쪽', box: [120, 20, 700, 570], say: '△ABC의 외심을 찾고, 세 꼭짓점을 모두 지나는 외접원을 그려요.',
      given: [F('A', 400, 130, 'A'), F('B', 270, 420, 'B'), F('C', 650, 420, 'C'), Ln('AB', 'seg', 'A', 'B'), Ln('BC', 'seg', 'B', 'C'), Ln('CA', 'seg', 'C', 'A')],
      cand: circles, test: (x, [i], e) => { const k = x.V[i]; return k && TRI(x.V).every((p) => near(D(p, k.c), k.r, e)); },
      sol: [['한 변의 양 끝점에 같은 반지름의 원을 하나씩 그려요. 두 원의 교점을 이으면 그 변의 수직이등분선이 돼요.', [C('c1', 'A', 'A', 'B'), C('c2', 'B', 'A', 'B'), X('p1', 'c1', 'c2', 60, 160), X('p2', 'c1', 'c2', 590, 390), Ln('m1', 'line', 'p1', 'p2')], (x) => nBis(x) > 0], ['다른 한 변의 수직이등분선도 같은 방법으로 그어요.', [C('c3', 'B', 'B', 'C'), C('c4', 'C', 'B', 'C'), X('p3', 'c3', 'c4', 460, 90), X('p4', 'c3', 'c4', 460, 750), Ln('m2', 'line', 'p3', 'p4')], (x) => nBis(x) > 1], ['두 수직이등분선의 교점 O를 찍어요. 이 점이 외심이에요.', [X('O', 'm1', 'm2', 460, 320, 'O')], (x) => { const c = circum(...TRI(x.V)); return hasP(x, (p) => D(p, c) < 1e-6); }], ['점 O에 바늘을 꽂고 꼭짓점 A까지 벌려서 원을 그려요.', [C('k', 'O', 'O', 'A')], () => false]],
      why: '외심에서 세 꼭짓점에 이르는 거리는 모두 같아요. 그래서 한 꼭짓점을 지나게 그린 원이 나머지 두 꼭짓점도 지나요.' },
    { id: 'inc', set: 1, title: '내심과 내접원', page: '개념은 2학년 166~167쪽', box: [110, 20, 720, 570], say: '△ABC의 내심을 찾고, 세 변에 모두 접하는 내접원을 그려요.',
      given: [F('A', 380, 90, 'A'), F('B', 190, 470, 'B'), F('C', 740, 470, 'C'), Ln('AB', 'seg', 'A', 'B'), Ln('BC', 'seg', 'B', 'C'), Ln('CA', 'seg', 'C', 'A')],
      cand: circles, test: (x, [i], e) => { const k = x.V[i], c = incen(...TRI(x.V)); return k && D(k.c, c) <= e && near(k.r, c.r, e); },
      sol: [['한 내각의 이등분선을 그어요. 꼭짓점에 원을 그려 두 변과의 교점을 찍고, 그 두 점에 같은 반지름의 원을 하나씩 그려요.', [On('b1', 'BC', .36), C('c1', 'B', 'B', 'b1'), X('b2', 'c1', 'AB', 280, 290), C('c2', 'b1', 'B', 'b1'), C('c3', 'b2', 'B', 'b1'), X('b3', 'c2', 'c3', 470, 300), Ln('m1', 'ray', 'B', 'b3')], (x) => nHalf(x) > 0], ['다른 한 내각의 이등분선도 같은 방법으로 그어요.', [On('d1', 'BC', .64), C('c4', 'C', 'C', 'd1'), X('d2', 'c4', 'CA', 590, 310), C('c5', 'd1', 'C', 'd1'), C('c6', 'd2', 'C', 'd1'), X('d3', 'c5', 'c6', 400, 320), Ln('m2', 'ray', 'C', 'd3')], (x) => nHalf(x) > 1], ['두 이등분선의 교점 I를 찍어요. 이 점이 내심이에요.', [X('I', 'm1', 'm2', 420, 330, 'I')], (x) => { const c = incen(...TRI(x.V)); return hasP(x, (p) => D(p, c) < 1e-6); }],
        ['내접원의 반지름은 점 I에서 변까지의 거리예요. 점 I에서 한 변에 수선을 그어요. I를 중심으로 변과 두 점에서 만나는 원을 그리고, 그 두 점의 수직이등분선을 그으면 돼요. 수선의 발 D도 찍어요.', [F('K', 500, 505), C('e1', 'I', 'I', 'K'), X('s1', 'e1', 'BC', 300, 470), X('s2', 'e1', 'BC', 560, 470), C('e2', 's1', 's1', 's2'), C('e3', 's2', 's1', 's2'), X('w', 'e2', 'e3', 420, 700), Ln('m3', 'line', 'I', 'w'), X('D', 'm3', 'BC', 420, 470, 'D')], (x) => { const c = incen(...TRI(x.V)); return hasP(x, (p) => near(D(p, c), c.r, 1e-6) && [x.V.AB, x.V.BC, x.V.CA].some((L) => off(L, p) < 1e-6)); }],
        ['점 I에 바늘을 꽂고 수선의 발 D까지 벌려서 원을 그려요.', [C('k', 'I', 'I', 'D')], () => false]],
      why: '내심에서 세 변에 이르는 거리는 모두 같아요. 그래서 한 변에 접하게 그린 원이 나머지 두 변에도 접해요.' },
  ];
  /* 교점의 자리(0, 1)를 가까운 쪽으로 정한다 */
  const settle = (O) => { const R = []; O.forEach((o) => { o = { ...o }; if (o.near) { const V = ev(R), c = inter(V[o.a], V[o.b]), m = { x: o.near[0], y: o.near[1] }, d = c.map((p) => (p ? D(p, m) : Infinity)); if (d[0] === Infinity && d[1] === Infinity) throw new Error('교점 없음 ' + o.id); o.i = d[0] <= d[1] ? 0 : 1; delete o.near; } R.push(o); }); return R; };
  const givenOf = (t) => t.given.map((o) => ({ ...o, g: 1 }));
  const solOf = (t) => settle([...givenOf(t), ...t.sol.flatMap((s) => s[1])]);
  /* 점들을 조금씩 흔든 배치 */
  const rng = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const jiggle = (O, rd, amp) => O.map((o) => (o.t === 'free' ? { ...o, x: o.x + (rd() - .5) * 2 * amp * (o.g ? 1 : .3), y: o.y + (rd() - .5) * 2 * amp * (o.g ? 1 : .3) } : o.t === 'on' ? { ...o, k: o.k + (rd() - .5) * .06 } : o));
  /* 작도 확인: 지금 맞는가 + 점을 움직여도 유지되는가. ok / shaky(우연히 맞은 것) / near(눈으로만 비슷한 것) */
  const check = (t, O, seed = 7) => {
    const x = ctx(O, ev(O)); if (t.given.some((g) => !x.V[g.id])) return { ok: false };
    const all = t.cand(O), hit = all.filter((c) => t.test(x, c, 1e-6)); let shaky = false;
    if (hit.length) {
      const rd = rng(seed), W = [], cfg = (i) => { while (W.length <= i) { const Q = jiggle(O, rd, [9, 26, 4][W.length % 3]); W.push(ctx(Q, ev(Q))); } return W[i]; };
      for (const c of hit) { let n = 0, bad = 0; for (let i = 0; i < 90 && n < 14 && !bad; i++) { const w = cfg(i); if (c.some((i) => !w.V[i]) || t.given.some((g) => !w.V[g.id])) continue; if (c.length === 3 && Math.min(D(w.V[c[0]], w.V[c[1]]), D(w.V[c[1]], w.V[c[2]]), D(w.V[c[0]], w.V[c[2]])) < 6) continue; if (t.test(w, c, 1e-5)) n++; else bad++; } if (!bad && n >= 4) return { ok: true, cand: c, trials: n }; if (bad) shaky = true; }
    }
    return { ok: false, shaky, near: shaky || all.some((c) => t.test(x, c, 5)) };
  };
  /* 아직 하지 않은 첫 단계 */
  const nextStep = (t, O) => { const x = ctx(O, ev(O)); for (let i = 0; i < t.sol.length; i++) if (!t.sol[i][2](x)) return i; return t.sol.length - 1; };
  L2.geo = { D, norm, inter, ev, isPt, refs, deps, proj, arcOf, ang, off, cover, circum, incen, ctx, T, settle, givenOf, solOf, jiggle, rng, check, nextStep, at, lo, hi };
})();

/* ==================== 1. 작도 실험실 ==================== */
(function () {
  const M = window.M, { h, s } = M, G = M.lab2.geo, KEY = 'jm-lab-draw';
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  M.addCss('lab2', `
    .ld-two { display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(300px, 1fr); gap: 18px; align-items: start; } .ld-two > * { min-width: 0; }
    .ld-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 0 0 12px; } .ld-row > b { color: #0a63b8; margin-right: 4px; } .ld-row .btn { min-height: 44px; }
    .ld-tg { min-height: 46px; border-radius: 999px; border: 2px solid #b9d8ee; background: #fff; color: #33506d; font: inherit; font-weight: 700; padding: 6px 16px; cursor: pointer; }
    .ld-tg[aria-pressed="true"] { background: #0f6fc4; border-color: #0f6fc4; color: #fff; box-shadow: 0 3px 0 #07529a; } .ld-tg:disabled { opacity: .45; cursor: default; }
    .ld-tg.ok::after { content: ' ✓'; } .ld-tg.ok:not([aria-pressed="true"]) { background: #e6f7ec; border-color: #8fd0a6; color: #1d6b3a; }
    .ld-paper { position: relative; border-radius: 16px; border: 1px solid #c5dcec; background: #fffdf8; box-shadow: inset 0 2px 7px rgba(18, 60, 100, .13); overflow: hidden; }
    .ld-svg { display: block; width: 100%; user-select: none; -webkit-user-select: none; touch-action: none; }
    .ld-zoom { position: absolute; right: 10px; top: 10px; display: flex; gap: 6px; } .ld-zoom button { min-width: 44px; min-height: 44px; border-radius: 12px; border: 1px solid #b9d8ee; background: rgba(255, 255, 255, .93); font: inherit; font-weight: 800; color: #24507a; cursor: pointer; }
    .ld-now { background: #fff8dc; border: 1px solid #f0dc9a; color: #4b3a0a; border-radius: 14px; padding: 10px 16px; margin: 0 0 12px; line-height: 1.55; font-size: 1.1rem; font-weight: 700; word-break: keep-all; min-height: 48px; }
    .ld-step { min-height: 78px; scroll-margin-top: 76px; } @media (max-width: 560px) { .ld-step { min-height: 106px; } } /* 안내 글이 바뀌어도 종이가 밀리지 않게 */
    .ld-box { background: #fff; border: 1px solid #cfe3f1; border-radius: 16px; padding: 14px 16px; margin-bottom: 14px; line-height: 1.65; word-break: keep-all; } .ld-box h3 { margin: 0 0 6px; font-size: 1.15rem; } .ld-box p { margin: 6px 0; }
    .ld-chips { display: flex; flex-wrap: wrap; gap: 7px; margin: 4px 0 10px; } .ld-chips .ld-tg { min-height: 44px; padding: 5px 13px; font-size: .98rem; }
    .ld-small { color: var(--sub); font-size: .95rem; line-height: 1.55; } .ld-hint { background: #eaf5ff; border-left: 5px solid #2f8fe0; border-radius: 10px; padding: 10px 14px; margin-top: 10px; }
    .ld-win { background: #e6f7ec; border: 1px solid #9ad5ae; color: #17502c; border-radius: 14px; padding: 10px 14px; margin-top: 10px; display: flex; gap: 10px; align-items: center; } .ld-win svg { flex: 0 0 84px; width: 84px; height: 112px; }
    .ld-svg:focus-visible { outline: 3px solid #2f8fe0; outline-offset: -3px; }
    @media (max-width: 940px) { .ld-two { grid-template-columns: minmax(0, 1fr); } }`);
  const INK = '#36424f', TRACE = '#6d90b3', HOT = '#d6336c', R2 = 180 / Math.PI;
  const NAMES = 'CDEFGHIJKLMNPQRSTUVWABXYZ'.split('');
  const EX = [['circ', '외접원'], ['inc', '내접원'], ['perp', '수직이등분선'], ['flower', '컴퍼스 꽃무늬']];
  /* 원 하나와, 그 둘레를 같은 길이로 여섯 번 자른 꽃무늬 */
  const flower = () => { const O = [{ id: 'O', t: 'free', x: 450, y: 300, n: 'O' }, { id: 'A', t: 'free', x: 590, y: 300, n: 'A' }, { id: 'c', t: 'circ', c: 'O', a: 'O', b: 'A' }, { id: 'c0', t: 'circ', c: 'A', a: 'O', b: 'A' }]; let prev = 'c0', P = 'A'; for (let i = 1; i < 6; i++) { O.push({ id: 'p' + i, t: 'x', a: 'c', b: prev, near: [450 + 140 * Math.cos(i * Math.PI / 3), 300 + 140 * Math.sin(i * Math.PI / 3)] }, { id: 'c' + i, t: 'circ', c: 'p' + i, a: 'O', b: 'A' }, { id: 's' + i, t: 'lin', k: 'seg', p: P, q: 'p' + i }); P = 'p' + i; prev = 'c' + i; } O.push({ id: 's6', t: 'lin', k: 'seg', p: P, q: 'A' }); return G.settle(O); };

  M.pages['lab-draw'] = { title: '작도 실험실', badge: '실험실', desc: '눈금 없는 자와 컴퍼스만으로 도형을 그려요. 다 그린 다음 점을 끌어서, 작도가 늘 맞는지 확인해 보세요.', mount(stage) {
    const saved = LS.get(KEY, {}), done = saved.done || {};
    let O = [], undo = [], redo = [], task = null, solved = false, tool = 'move', rule = 'seg', comp = 'radius', arc = false, pend = [], span = null, mouse = null, view = { x: 0, y: 0, s: 1 }, box = [120, 20, 700, 570], W = 0, H = 0, V = {}, seq = 1, demo = 0, dead = false, anim = null, wob = null, hot = [], userView = false;
    const svg = s('svg', { class: 'ld-svg', role: 'application', 'aria-label': '작도 종이. 화살표 키로 십자 표시를 옮기고 Enter로 짚어요' });
    const gC = s('g'), gHot = s('g', { 'pointer-events': 'none' }), gPrev = s('g', { 'pointer-events': 'none' }), gP = s('g', { 'pointer-events': 'none' }), gT = s('g', { 'pointer-events': 'none' }), gTool = s('g', { 'pointer-events': 'none' }), gH = s('g');
    const bgR = s('rect', { x: 0, y: 0, fill: M.art.mat.paper('#fffdf8') }); svg.append(bgR, gC, gHot, gP, gT, gPrev, gTool, gH); M.keyPoint(svg);
    const X = (x) => (x - view.x) * view.s, Y = (y) => (y - view.y) * view.s, SP = (p) => ({ x: X(p.x), y: Y(p.y) }), UN = (p) => ({ x: p.x / view.s + view.x, y: p.y / view.s + view.y });

    /* ---------- 도구 모습 ---------- */
    const ruler = s('g', { style: { display: 'none' } }), RW = 46;
    const rBody = s('rect', { y: 1, height: RW, rx: 4, fill: M.art.mat.wood('#d9ab6c'), filter: 'url(#jm-sh)' }), rEdge = s('rect', { y: 1, height: 5, fill: '#fff', opacity: .45 }), rTx = s('text', { y: 30, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#7a4f20', opacity: .85 }, '눈금 없는 자'); ruler.append(rBody, rEdge, rTx);
    const pencil = s('g', { style: { display: 'none' } }); pencil.append(s('path', { d: 'M4,2 L46,-66 L57,-59 L14,9 Z', fill: '#0f2340', opacity: .14 }), s('path', { d: 'M7,-15 L36,-62 L47,-55 L17,-8 Z', fill: M.d3.face('#ffc53d', 'h') }), s('path', { d: 'M36,-62 L41,-70 L52,-63 L47,-55 Z', fill: '#f08a9b' }), s('path', { d: 'M0,0 L7,-15 L17,-8 Z', fill: '#f0d3a4' }), s('path', { d: 'M0,0 L2.6,-5.6 L6,-3.2 Z', fill: '#2b3440' }));
    const cg = s('g', { style: { display: 'none' } }), cSh = s('path', { fill: 'none', stroke: '#0f2340', 'stroke-width': 7, opacity: .13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const mL = M.art.mat.metal('#aebfcd', 'h'), legA = s('path', { fill: '#a9bac8', stroke: '#70869a', 'stroke-width': 1 }), legAh = s('path', { fill: 'none', stroke: '#f4f9fd', 'stroke-width': 2, 'stroke-linecap': 'round' }), needle = s('path', { fill: 'none', stroke: '#4a5a6b', 'stroke-width': 2.4, 'stroke-linecap': 'round' }), legB = s('path', { fill: '#98abbb', stroke: '#70869a', 'stroke-width': 1 }), legBh = s('path', { fill: 'none', stroke: '#eef5fa', 'stroke-width': 2, 'stroke-linecap': 'round' }), pBody = s('path', { fill: 'none', stroke: '#ffc53d', 'stroke-width': 9 }), pWood = s('path', { fill: '#f0d3a4' }), pTip = s('path', { fill: 'none', stroke: '#2b3440', 'stroke-width': 3, 'stroke-linecap': 'round' });
    const knob = s('g'); knob.append(s('rect', { x: -4.5, y: -30, width: 9, height: 24, rx: 4, fill: mL }), s('circle', { r: 11, fill: M.d3.ball('#aebfcd'), 'data-d3': 1 }), s('circle', { r: 4, fill: '#6d8193', 'data-d3': 1 }));
    cg.append(cSh, legB, legBh, pBody, pWood, pTip, legA, legAh, needle, knob); gTool.append(ruler, pencil, cg);
    const vis = (e, on) => { e.style.display = on ? '' : 'none'; };
    /* 컴퍼스: 바늘 c, 연필 끝 p (화면 좌표) */
    const setComp = (c, p) => {
      const d = Math.hypot(p.x - c.x, p.y - c.y), L = Math.max(118, d * .68), hh = Math.sqrt(Math.max(60 * 60, L * L - d * d / 4)), q = { x: (c.x + p.x) / 2 + (d < 14 ? 7 : 0), y: Math.min(c.y, p.y) * .5 + (c.y + p.y) * .25 - hh };
      const leg = (a, b, k, w) => { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, e = { x: a.x + dx * k, y: a.y + dy * k }; return ['M' + (a.x + nx * w) + ',' + (a.y + ny * w) + 'L' + (e.x + nx * w * .55) + ',' + (e.y + ny * w * .55) + 'L' + (e.x - nx * w * .55) + ',' + (e.y - ny * w * .55) + 'L' + (a.x - nx * w) + ',' + (a.y - ny * w) + 'Z', 'M' + (a.x + dx * .08 + 1) + ',' + (a.y + dy * .08) + 'L' + (a.x + dx * (k - .06) + .6) + ',' + (a.y + dy * (k - .06)), (t) => (a.x + dx * t) + ',' + (a.y + dy * t), nx, ny]; };
      const A = leg(q, c, .86, 5.5), B = leg(q, p, .62, 5.5); legA.setAttribute('d', A[0]); legAh.setAttribute('d', A[1]); needle.setAttribute('d', 'M' + A[2](.84) + 'L' + A[2](1)); legB.setAttribute('d', B[0]); legBh.setAttribute('d', B[1]); pBody.setAttribute('d', 'M' + B[2](.5) + 'L' + B[2](.88));
      const w0 = B[2](.88).split(',').map(Number); pWood.setAttribute('d', 'M' + (w0[0] + B[3] * 4.5) + ',' + (w0[1] + B[4] * 4.5) + 'L' + B[2](1) + 'L' + (w0[0] - B[3] * 4.5) + ',' + (w0[1] - B[4] * 4.5) + 'Z'); pTip.setAttribute('d', 'M' + B[2](.96) + 'L' + B[2](1));
      cSh.setAttribute('d', 'M' + c.x + ',' + c.y + 'L' + (q.x + 24) + ',' + (q.y + 34) + 'L' + p.x + ',' + p.y); knob.setAttribute('transform', 'translate(' + q.x + ',' + q.y + ')'); vis(cg, true);
    };
    const setRuler = (a, b, full) => { let t = Math.atan2(b.y - a.y, b.x - a.x) * R2, d = Math.hypot(b.x - a.x, b.y - a.y), o = a; if (t > 90 || t <= -90) { t += 180; o = b; } const pad = full ? 0 : 46; rBody.setAttribute('x', -pad); rEdge.setAttribute('x', -pad); const w = d + pad * 2; rBody.setAttribute('width', w); rEdge.setAttribute('width', w); rTx.setAttribute('x', d / 2); vis(rTx, w > 130); ruler.setAttribute('transform', 'translate(' + o.x + ',' + o.y + ') rotate(' + t + ')'); vis(ruler, true); };
    const hideTools = () => { vis(ruler, false); vis(pencil, false); vis(cg, false); };

    /* ---------- 그리기 ---------- */
    const EL = {}, LB = {}, HD = {};
    const clip = (L) => { const dx = L.q.x - L.p.x, dy = L.q.y - L.p.y; let a = G.lo(L), b = G.hi(L); const m = 30 / view.s, x0 = view.x - m, x1 = view.x + W / view.s + m, y0 = view.y - m, y1 = view.y + H / view.s + m; for (const [p, q] of [[-dx, L.p.x - x0], [dx, x1 - L.p.x], [-dy, L.p.y - y0], [dy, y1 - L.p.y]]) { if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; } const r = q / p; if (p < 0) a = Math.max(a, r); else b = Math.min(b, r); } return a < b ? [SP(G.at(L, a)), SP(G.at(L, b))] : null; };
    const circD = (c, r, a0, sw) => { const n = (a) => (c.x + r * Math.cos(a)).toFixed(2) + ',' + (c.y + r * Math.sin(a)).toFixed(2), a = 'A' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 0 1 '; return 'M' + n(a0) + a + n(a0 + sw / 2) + a + n(a0 + sw - (sw > 6.28 ? .0001 : 0)); };
    const dOf = (o, v) => { if (o.t === 'lin') { const e = clip(v); return e ? 'M' + e[0].x.toFixed(2) + ',' + e[0].y.toFixed(2) + 'L' + e[1].x.toFixed(2) + ',' + e[1].y.toFixed(2) : ''; } const ac = G.arcOf(o, V, O), c = SP(v.c), a = o.a0 || 0; return ac ? circD(c, v.r * view.s, ac[0] - ac[1], ac[1] * 2) : circD(c, v.r * view.s, a, Math.PI * 2); };
    const movable = (o) => o.t === 'free' || o.t === 'on';
    const draw = () => {
      if (!W) return; V = G.ev(O); const live = new Set(O.map((o) => o.id));
      for (const k in EL) if (!live.has(k)) { EL[k].remove(); delete EL[k]; if (LB[k]) { LB[k].remove(); delete LB[k]; } if (HD[k]) { HD[k].remove(); delete HD[k]; } }
      const pts = [], crv = [];
      O.forEach((o) => {
        const v = V[o.id]; let e = EL[o.id];
        if (G.isPt(o)) {
          if (!e) { e = EL[o.id] = s('g', { 'data-id': o.id }); const m = movable(o); e.append(s('circle', { r: 11, fill: '#0f2340', opacity: m ? .1 : 0, cx: 1.5, cy: 2, 'data-d3': 1 }), s('circle', { r: m ? 7.5 : 4.6, fill: m ? M.d3.ball(o.g ? '#1f7fe0' : '#37a0c9') : '#23303d', stroke: '#fff', 'stroke-width': 1.6, 'data-d3': 1 })); gP.append(e); }
          vis(e, v); if (v) { const q = SP(v); e.setAttribute('transform', 'translate(' + q.x.toFixed(2) + ',' + q.y.toFixed(2) + ')'); pts.push([o, q]); }
          if (movable(o)) { let d = HD[o.id]; if (!d) { d = HD[o.id] = s('circle', { r: 22, fill: '#fff', 'fill-opacity': 0, 'data-d3': 1, 'aria-label': (o.n ? '점 ' + o.n : '이름 없는 점') + ' 끌기' }); let st0 = null; const id = o.id; M.drag(svg, d, (p) => { if (tool !== 'move') return; stopAll(); if (!st0) st0 = JSON.stringify(O); drag(id, UN(p)); }, () => { if (st0) { undo.push(st0); redo = []; st0 = null; after(true); } }); gH.append(d); } vis(d, v && tool === 'move'); if (v) { const q = SP(v); d.setAttribute('cx', q.x); d.setAttribute('cy', q.y); } }
        } else {
          if (!e) { e = EL[o.id] = s('g', { fill: 'none', 'stroke-linecap': 'round' }); const main = o.t === 'lin'; e.append(s('path', { stroke: main ? INK : TRACE, 'stroke-width': main ? 2.7 : 1.9, opacity: main ? .93 : .9, pathLength: 1 }), s('path', { stroke: '#fffdf8', 'stroke-width': main ? .9 : .6, opacity: .28, 'stroke-dasharray': '2 3 1 4 3 2 1 5' })); gC.append(e); }
          const d = v ? dOf(o, v) : ''; e.childNodes[0].setAttribute('d', d || 'M0,0'); e.childNodes[1].setAttribute('d', d || 'M0,0'); vis(e, !!d); if (d) crv.push([o, v]);
        }
      });
      labels(pts, crv); drawHot();
    };
    const label = (id, tx, x, y, c = '#1d3557') => { let t = LB[id]; if (!t) { t = LB[id] = s('text', { 'font-size': 19, 'font-weight': 800, 'text-anchor': 'middle', stroke: '#fffdf8', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round', fill: c }, tx); gT.append(t); } vis(t, true); t.setAttribute('x', x.toFixed(1)); t.setAttribute('y', (y + 7).toFixed(1)); };
    /* 이름표는 둘레의 여덟 자리 가운데 선에서 가장 먼 곳에 */
    const labels = (pts, crv) => {
      for (const k in LB) vis(LB[k], false);
      const S = crv.map(([o, v]) => (o.t === 'lin' ? { l: clip(v) } : { c: SP(v.c), r: v.r * view.s, w: .6 })).filter((k) => k.l || k.c), used = [];
      pts.forEach(([o, q]) => { if (!o.n) return; let best = null; for (let i = 0; i < 8; i++) { const a = -Math.PI * 3 / 4 + i * Math.PI / 4, p = { x: q.x + 21 * Math.cos(a), y: q.y + 20 * Math.sin(a) }; let sc = i * .08; const pen = (d, w = 1) => { if (d < 15) sc += (15 - d) * w; }; S.forEach((k) => { if (k.c) pen(Math.abs(Math.hypot(p.x - k.c.x, p.y - k.c.y) - k.r), k.w); else { const [m, n] = k.l, dx = n.x - m.x, dy = n.y - m.y, t = Math.max(0, Math.min(1, ((p.x - m.x) * dx + (p.y - m.y) * dy) / (dx * dx + dy * dy))); pen(Math.hypot(p.x - m.x - dx * t, p.y - m.y - dy * t)); } }); pts.forEach(([, r]) => { if (r !== q) pen(Math.hypot(p.x - r.x, p.y - r.y) - 4, 1.4); }); used.forEach((r) => pen(Math.hypot(p.x - r.x, p.y - r.y) - 8, 2)); if (p.x < 14 || p.x > W - 14 || p.y < 14 || p.y > H - 14) sc += 50; if (!best || sc < best.sc) best = { sc, ...p }; } used.push(best); label(o.id, o.n, best.x, best.y); });
      crv.forEach(([o, v]) => { if (o.t !== 'lin' || !o.n) return; const e = clip(v); if (!e) return; const seg = o.k === 'seg', t = seg ? .5 : .955, dx = e[1].x - e[0].x, dy = e[1].y - e[0].y, l = Math.hypot(dx, dy) || 1, f = Math.sign(dx || 1); label(o.id, o.n, e[0].x + dx * t + dy / l * 17 * f, e[0].y + dy * t - dx / l * 17 * f, '#b45309'); if (LB[o.id]) LB[o.id].setAttribute('font-style', 'italic'); });
    };
    const drawHot = () => { M.clear(gHot); if (!hot.length) return; const v = hot.map((i) => V[i]); if (v.some((q) => !q)) return; const st = { fill: 'none', stroke: HOT, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }; if (hot.length === 3) gHot.append(s('path', { d: 'M' + v.map((p) => X(p.x) + ',' + Y(p.y)).join('L') + 'Z', ...st, fill: HOT, 'fill-opacity': .1 })); else { const o = O.find((q) => q.id === hot[0]); if (G.isPt(o)) { gHot.append(s('path', { d: 'M' + X(V.P.x) + ',' + Y(V.P.y) + 'L' + X(v[0].x) + ',' + Y(v[0].y), ...st })); gHot.append(s('path', { d: 'M' + X(V.A.x) + ',' + Y(V.A.y) + 'L' + X(V.B.x) + ',' + Y(V.B.y), ...st })); } else gHot.append(s('path', { d: dOf({ ...o, arc: null }, v[0]), ...st })); } };

    /* ---------- 붙기 ---------- */
    const snap = (m, need) => {
      const tol = (matchMedia('(pointer: coarse)').matches ? 26 : 17) / view.s; let b = null, bd = tol;
      if (need !== 'x') for (const o of O) { if (!G.isPt(o) || !V[o.id]) continue; const d = G.D(V[o.id], m) * .8; if (d < bd) { bd = d; b = { t: 'pt', id: o.id, ...V[o.id] }; } }
      if (b) return b;
      const cv = O.filter((o) => !G.isPt(o) && V[o.id] && (V[o.id].t === 'lin' ? G.off(V[o.id], m) : Math.abs(G.D(V[o.id].c, m) - V[o.id].r)) < tol * 1.5), arcs = {}; cv.forEach((o) => { arcs[o.id] = G.arcOf(o, V, O); }); bd = tol * 1.2;
      const onArc = (o, p) => { const a = arcs[o.id]; return !a || Math.abs(G.norm(Math.atan2(p.y - V[o.id].c.y, p.x - V[o.id].c.x) - a[0])) <= a[1] + .03; };
      for (let i = 0; i < cv.length; i++) for (let j = i + 1; j < cv.length; j++) G.inter(V[cv[i].id], V[cv[j].id]).forEach((p, k) => { if (!p || !onArc(cv[i], p) || !onArc(cv[j], p)) return; const d = G.D(p, m); if (d < bd) { bd = d; b = { t: 'x', a: cv[i].id, b: cv[j].id, i: k, x: p.x, y: p.y }; } });
      if (b) { const e = O.find((o) => G.isPt(o) && V[o.id] && G.D(V[o.id], b) < 1e-6); return e ? { t: 'pt', id: e.id, x: b.x, y: b.y } : b; }
      if (need === 'x') return null; bd = tol * .8;
      for (const o of cv) { const p = G.proj(V[o.id], m), d = G.D(p, m); if (d < bd && onArc(o, p)) { bd = d; b = { t: 'on', o: o.id, k: p.k, x: p.x, y: p.y }; } }
      return b || { t: 'free', x: m.x, y: m.y };
    };
    const nid = () => 'n' + seq++, nextName = () => { const u = new Set(O.map((o) => o.n)); return NAMES.find((n) => !u.has(n)) || ''; };
    const mkPt = (q, name) => { if (q.t === 'pt') { const o = O.find((e) => e.id === q.id); if (name && !o.n) { o.n = nextName(); } return q.id; } const id = nid(), n = name ? nextName() : ''; O.push(q.t === 'x' ? { id, t: 'x', a: q.a, b: q.b, i: q.i, n } : q.t === 'on' ? { id, t: 'on', o: q.o, k: q.k, n } : { id, t: 'free', x: q.x, y: q.y, n }); V = G.ev(O); return id; };
    const mark = () => { undo.push(JSON.stringify(O)); if (undo.length > 200) undo.shift(); redo = []; };

    /* ---------- 움직임 ---------- */
    const finish = () => { if (anim) { const a = anim; anim = null; a.stop(); a.end(); } };
    const stopAll = () => { demo++; finish(); if (wob) { wob(); wob = null; } };
    const play = (o, then) => {
      finish(); const e = EL[o.id], v = V[o.id]; if (!e || !v || M.art.quiet() || G.isPt(o)) { if (e && G.isPt(o)) M.art.pop(e); then && then(); return; }
      const p0 = e.childNodes[0], gr = e.childNodes[1]; p0.setAttribute('stroke-dasharray', '0 2'); vis(gr, false); let f, ms;
      if (o.t === 'lin') { const c = clip(v); if (!c) { p0.removeAttribute('stroke-dasharray'); vis(gr, true); then && then(); return; } setRuler(c[0], c[1], o.k !== 'seg'); vis(cg, false); vis(pencil, true); ms = 620; f = (p) => { p0.setAttribute('stroke-dasharray', p + ' 2'); pencil.setAttribute('transform', 'translate(' + (c[0].x + (c[1].x - c[0].x) * p) + ',' + (c[0].y + (c[1].y - c[0].y) * p) + ')'); }; }
      else {
        const ac = G.arcOf(o, V, O), c = SP(v.c), r = v.r * view.s, a0 = ac ? ac[0] - ac[1] : o.a0 || 0, sw = ac ? ac[1] * 2 : Math.PI * 2, mv = o.c !== o.a && o.c !== o.b, A = SP(V[o.a]), B = SP(V[o.b]), st = { x: c.x + r * Math.cos(a0), y: c.y + r * Math.sin(a0) }, lp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); vis(ruler, false); vis(pencil, false); ms = mv ? 1150 : 820; const k = mv ? .38 : 0;
        f = (p) => { if (p < k) { const t = Math.max(0, (p / k - .35) / .65); setComp(lp(A, c, t), lp(B, st, t)); return; } const t = (p - k) / (1 - k), a = a0 + sw * t; p0.setAttribute('stroke-dasharray', t + ' 2'); setComp(c, { x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) }); };
      }
      const end = () => { p0.removeAttribute('stroke-dasharray'); vis(gr, true); hideTools(); }; const stop = M.art.tween(ms, f, 'inout', () => { if (!anim || anim.stop !== stop) return; anim = null; end(); then && then(); }); anim = { stop, end };
    };
    const add = (o) => { const same = O.find((e) => e.t === o.t && ((o.t === 'lin' && e.k === o.k && ((e.p === o.p && e.q === o.q) || (o.k !== 'ray' && e.p === o.q && e.q === o.p))) || (o.t === 'circ' && !o.arc && !e.arc && e.c === o.c && G.D(V[e.a], V[e.b]) === G.D(V[o.a], V[o.b])))); if (same) { now('이미 똑같은 것이 그려져 있어요.'); undo.pop(); return; } O.push(o); draw(); play(o); after(); };
    const drag = (id, m) => { const o = O.find((e) => e.id === id); if (!o) return; if (o.t === 'free') { const mg = 6 / view.s; o.x = Math.max(view.x + mg, Math.min(view.x + W / view.s - mg, m.x)); o.y = Math.max(view.y + mg, Math.min(view.y + H / view.s - mg, m.y)); } else { const c = V[o.o]; if (c) { o.k = G.proj(c, m).k; if (c.t === 'lin' && Math.abs(o.k) < .02) o.k = .02; } } draw(); };

    /* ---------- 상태 알림 ---------- */
    const nowB = h('div', { class: 'ld-now ld-step', 'aria-live': 'polite' }), now = (t) => { nowB.innerHTML = t; };
    const guide = () => {
      if (tool === 'move') return now('<b>파란 점</b>을 끌어 보세요. 딸린 작도가 모두 따라 움직여요. 빈 곳을 끌면 종이가 움직여요.');
      if (tool === 'point') return now('점을 찍을 곳을 짚어 주세요. 선이나 원 가까이를 짚으면 그 위에 찍혀요.');
      if (tool === 'inter') return now('선과 선, 선과 원, 원과 원이 만나는 곳을 짚어 주세요. 교점에 착 붙어요.');
      if (tool === 'erase') return now('지울 것을 짚어 주세요. 그것으로 만든 것도 함께 지워져요. 처음에 주어진 것은 지워지지 않아요.');
      if (tool === 'ruler') return now(pend.length ? '자를 댔어요. <b>둘째 점</b>을 짚으면 ' + { seg: '선분을', ray: '첫 점에서 시작하는 반직선을', line: '직선을' }[rule] + ' 그어요.' : '자를 댈 <b>첫째 점</b>을 짚어 주세요. 끌어서 한 번에 그어도 돼요.');
      if (span && pend[0] != null) return now('컴퍼스를 돌릴 차례예요. 호를 그릴 곳을 <b>짚거나 둥글게 끌어</b> 주세요.');
      if (comp === 'radius') return now(pend.length ? '연필 끝이 닿을 점을 짚어 주세요. 거기까지가 <b>반지름</b>이에요.' : '컴퍼스 <b>바늘을 꽂을 점</b>을 짚어 주세요. 원의 중심이 돼요.');
      if (span) return now('벌린 길이가 그대로예요. <b>바늘을 꽂을 점</b>을 짚으면 같은 길이로 그려요. 여러 번 그릴 수 있어요.');
      now(pend.length ? '길이를 잴 선분의 <b>다른 끝점</b>을 짚어 주세요.' : '옮길 길이를 재요. 선분의 <b>한 끝점</b>을 짚어 주세요.');
    };
    const ring = (q, c = '#2f8fe0') => s('circle', { cx: X(q.x), cy: Y(q.y), r: q.t === 'free' ? 7 : 14, fill: c, 'fill-opacity': .15, stroke: c, 'stroke-width': 2.5, 'data-d3': 1 });
    const TXT = { pt: '점', x: '교점', on: '선 위' };
    const preview = (m) => {
      M.clear(gPrev); if (anim) return; hideTools(); if (tool === 'move' || !W) return;
      const q = m ? (tool === 'erase' ? null : snap(m, tool === 'inter' ? 'x' : '')) : null, pv = (id) => SP(V[id]); if (q && !(span && comp && pend[0] != null)) { gPrev.append(ring(q, q.t === 'x' ? '#2b8a3e' : undefined)); if (TXT[q.t]) gPrev.append(s('text', { x: X(q.x), y: Y(q.y) - 22, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: q.t === 'x' ? '#1f6b30' : '#0a63b8', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }, TXT[q.t])); }
      if (tool === 'erase' && m) { const o = pick(m); if (o) G.deps(O, o.id).forEach((i) => { const v = V[i], e = O.find((z) => z.id === i); if (!v) return; if (G.isPt(e)) gPrev.append(ring({ ...v, t: 'pt' }, '#d92d3f')); else gPrev.append(s('path', { d: dOf(e, v), fill: 'none', stroke: '#d92d3f', 'stroke-width': 6, opacity: .4 })); }); return; }
      const e = q ? SP(q) : null;
      if (tool === 'ruler' && pend.length && V[pend[0]]) { const a = pv(pend[0]); if (e && Math.hypot(e.x - a.x, e.y - a.y) > 4) { setRuler(a, e); const L = { t: 'lin', k: rule, p: V[pend[0]], q }, c = clip(L); if (c) gPrev.append(s('path', { d: 'M' + c[0].x + ',' + c[0].y + 'L' + c[1].x + ',' + c[1].y, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '7 7', opacity: .6 })); } }
      if (tool === 'comp') {
        const pc = (c, r) => gPrev.append(s('path', { d: circD(c, r, 0, Math.PI * 2), fill: 'none', stroke: TRACE, 'stroke-width': 2, 'stroke-dasharray': '6 7', opacity: .75 }));
        if (span && V[span[0]] && V[span[1]]) { const r = G.D(V[span[0]], V[span[1]]) * view.s; if (pend[0] != null && V[pend[0]]) { const c = pv(pend[0]), t = m ? Math.atan2(Y(m.y) - c.y, X(m.x) - c.x) : 0; pc(c, r); setComp(c, { x: c.x + r * Math.cos(t), y: c.y + r * Math.sin(t) }); } else if (e) { pc(e, r); setComp(e, { x: e.x + r, y: e.y }); } else setComp(pv(span[0]), pv(span[1])); }
        else if (pend.length && V[pend[0]] && e) { const c = pv(pend[0]), r = Math.hypot(e.x - c.x, e.y - c.y); if (r > 3) { if (comp === 'radius') pc(c, r); setComp(c, e); } }
        else if (e && !pend.length) setComp(e, { x: e.x + 46, y: e.y });
      }
    };
    const pick = (m) => { const tol = 18 / view.s; let b = null, bd = tol; O.forEach((o) => { const v = V[o.id]; if (!v || o.g) return; const d = G.isPt(o) ? G.D(v, m) * .5 : v.t === 'lin' ? G.D(G.proj(v, m), m) : Math.abs(G.D(v.c, m) - v.r); if (d < bd) { bd = d; b = o; } }); return b; };

    /* ---------- 짚기 ---------- */
    let down = null; svg.addEventListener('mousedown', (e) => e.preventDefault()); /* 끄는 동안 글자가 선택되지 않게 */
    const drawArc = (m, sweep) => { const c = pend[0], t = Math.atan2(m.y - V[c].y, m.x - V[c].x); mark(); const o = { id: nid(), t: 'circ', c, a: span[0], b: span[1], arc: sweep ? [sweep[0], sweep[1]] : [t, .5] }; pend = []; if (comp === 'radius') span = null; add(o); };
    const tap = (m) => {
      if (tool === 'move') return;
      if (tool === 'erase') { const o = pick(m); if (!o) { now('지울 것이 가까이에 없어요. 직접 그린 점이나 선, 원을 짚어 주세요.'); return; } mark(); const D0 = G.deps(O, o.id); O = O.filter((e) => !D0.has(e.id)); draw(); after(); return; }
      if (tool === 'inter') { const q = snap(m, 'x'); if (!q) { now('가까운 곳에 교점이 없어요. 두 선이 실제로 만나는 곳을 짚어 주세요.'); return; } mark(); const id = mkPt(q, true); draw(); if (EL[id]) M.art.pop(EL[id].lastChild); after(); return; }
      if (tool === 'point') { mark(); const id = mkPt(snap(m), true); draw(); M.art.pop(EL[id].lastChild); after(); return; }
      if (tool === 'comp' && span && pend[0] != null) { drawArc(m); return; }
      const q = snap(m); mark(); const n0 = O.length, id = mkPt(q), made = O.length > n0; if (!made) undo.pop(); draw();
      if (tool === 'ruler') { if (!pend.length) { pend = [id]; guide(); return; } if (pend[0] === id) return; const p = pend[0]; pend = []; if (!made) mark(); add({ id: nid(), t: 'lin', k: rule, p, q: id }); return; }
      if (comp === 'copy') {
        if (!span) { if (!pend.length) pend = [id]; else if (pend[0] !== id) { span = [pend[0], id]; pend = []; } guide(); preview(m); return; }
        if (arc) { pend = [id]; guide(); return; } if (!made) mark(); add({ id: nid(), t: 'circ', c: id, a: span[0], b: span[1] }); return;
      }
      if (!pend.length) { pend = [id]; guide(); return; } if (pend[0] === id) return;
      const c = pend[0]; if (arc) { span = [c, id]; pend = [c]; guide(); preview(m); return; }
      pend = []; if (!made) mark(); add({ id: nid(), t: 'circ', c, a: c, b: id, a0: Math.atan2(V[id].y - V[c].y, V[id].x - V[c].x) });
    };
    svg.addEventListener('pointerdown', (e) => {
      if (e.button || (tool === 'move' && e.target.closest && e.target !== bgR && e.target !== svg && gH.contains(e.target))) return; const p = M.svgPt(svg, e), m = UN(p); try { svg.setPointerCapture(e.pointerId); } catch (x) {} finish(); demo++; if (wob) { wob(); wob = null; }
      down = { p, m, v: { ...view }, first: false, a: null, sw: 0 }; if (tool === 'move') return;
      if (tool === 'comp' && span && pend[0] != null) { const c = V[pend[0]]; down.arc = [Math.atan2(m.y - c.y, m.x - c.x), 0]; return; }
      if ((tool === 'ruler' || (tool === 'comp' && !(comp === 'copy' && span))) && !pend.length) { tap(m); down.first = true; } preview(m);
    });
    svg.addEventListener('pointermove', (e) => {
      const p = M.svgPt(svg, e), m = UN(p); mouse = m;
      if (down && tool === 'move') { userView = true; view.x = down.v.x - (p.x - down.p.x) / view.s; view.y = down.v.y - (p.y - down.p.y) / view.s; draw(); return; }
      if (down && down.arc && pend[0] != null) { const c = V[pend[0]], t = Math.atan2(m.y - c.y, m.x - c.x); down.arc[1] += G.norm(t - down.arc[0] - down.arc[1]); preview(m); const a = down.arc, r = G.D(V[span[0]], V[span[1]]) * view.s, sw = Math.min(Math.abs(a[1]), 6.27); gPrev.append(s('path', { d: circD(SP(c), r, a[1] < 0 ? a[0] - sw : a[0], sw), fill: 'none', stroke: INK, 'stroke-width': 3 })); return; }
      preview(m);
    });
    const up = (e) => {
      if (!down) return; const d = down; down = null; if (e.type === 'pointercancel' || tool === 'move') { preview(null); return; } const p = M.svgPt(svg, e), m = UN(p), far = Math.hypot(p.x - d.p.x, p.y - d.p.y) > 22;
      if (d.arc && pend[0] != null) { const sw = Math.min(Math.abs(d.arc[1]), Math.PI * 2); drawArc(m, sw > .15 ? [d.arc[0] + d.arc[1] / 2, sw / 2] : null); }
      else if (d.first) { if (far) tap(m); } else tap(m);
      if (e.pointerType === 'touch') { M.clear(gPrev); if (!anim && !span) hideTools(); } else preview(m);
    };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('pointerleave', () => { if (!down) { mouse = null; preview(null); } });
    const onKey = (e) => { if (!svg.isConnected || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '')) return; if (e.key === 'Escape' && (pend.length || span)) { pend = []; span = null; guide(); preview(mouse); } else if ((e.ctrlKey || e.metaKey) && /^z$/i.test(e.key)) { e.preventDefault(); hist(e.shiftKey ? 1 : -1); } else if ((e.ctrlKey || e.metaKey) && /^y$/i.test(e.key)) { e.preventDefault(); hist(1); } }; document.addEventListener('keydown', onKey);

    /* ---------- 되돌리기, 확인 ---------- */
    const hist = (d) => { stopAll(); const a = d < 0 ? undo : redo, b = d < 0 ? redo : undo; if (!a.length) return; b.push(JSON.stringify(O)); O = JSON.parse(a.pop()); pend = []; span = null; solved = false; hot = []; winB.replaceChildren(); draw(); guide(); after(); };
    const bU = M.btn('되돌리기', () => hist(-1)), bR = M.btn('다시 하기', () => hist(1)), bC = M.btn('모두 지우기', () => { stopAll(); mark(); O = O.filter((o) => o.g); pend = []; span = null; solved = false; hot = []; winB.replaceChildren(); hintB.replaceChildren(); draw(); guide(); after(); });
    const winB = h('div', { 'aria-live': 'polite' }), hintB = h('div', { 'aria-live': 'polite' });
    const save = () => LS.set(KEY, { done, free: task ? saved.free : (saved.free = O) });
    const after = (moved) => {
      bU.disabled = !undo.length; bR.disabled = !redo.length; if (!task) { save(); if (!anim || moved) guide(); return; }
      if (!moved) guide(); const r = G.check(task, O); if (r.ok && !solved) { solved = true; hot = r.cand; setTimeout(() => { if (!dead && solved) succeed(); }, M.art.quiet() ? 0 : anim ? 900 : 200); } else if (!r.ok) { if (solved) { solved = false; hot = []; winB.replaceChildren(); drawHot(); } else if (r.near && !moved) now('눈으로 보면 비슷하지만 점을 움직이면 어긋나요. 점을 눈대중으로 찍지 말고 <b>교점</b>으로 정해 보세요.'); } else drawHot();
    };
    const succeed = () => {
      const by = demoing ? '시범' : ''; drawHot(); if (!by) { done[task.id] = 1; save(); chips(); M.cheer('작도 완성!'); }
      const who = M.art.PEOPLE[['jiu', 'minjun', 'seoa', 'doyun', 'haneul'][G.T.indexOf(task) % 5]]({ h: 100, pose: 'cheer', face: 'happy' }), sv = s('svg', { viewBox: '-42 -108 84 116', 'aria-hidden': 'true' }); sv.append(who);
      winB.replaceChildren(h('div', { class: 'ld-win' }, sv, h('div', { html: '<b>점을 움직여도 늘 맞아요!</b><br>' + task.why })));
      const ce = V[hot[0]]; if (ce) { const p = SP(ce.t === 'lin' ? { x: (ce.p.x + ce.q.x) / 2, y: (ce.p.y + ce.q.y) / 2 } : ce.t === 'circ' ? ce.c : ce); M.art.win(svg, Math.max(60, Math.min(W - 60, p.x)), Math.max(60, Math.min(H - 60, p.y))); }
      /* 주어진 점을 살짝 흔들어, 움직여도 맞는 모습을 보여 준다 */
      if (M.art.quiet()) return; const F0 = O.filter((o) => o.t === 'free' && o.g).map((o, i) => [o.id, o.x, o.y, i]), put = (k) => { F0.forEach(([id, x, y, i]) => { const o = O.find((q) => q.id === id); if (o) { o.x = x + Math.sin(k * Math.PI * 2) * (i % 2 ? 20 : -16); o.y = y + Math.sin(k * Math.PI * 4) * (i % 3 ? 13 : -13); } }); draw(); };
      const st = M.art.tween(1500, put, 'inout', () => { wob = null; put(0); }); wob = () => { st(); put(0); };
    };

    /* ---------- 과제 ---------- */
    let demoing = false;
    const fit = () => { const k = Math.min(W / box[2], H / box[3]); view = { s: k, x: box[0] + box[2] / 2 - W / k / 2, y: box[1] + box[3] / 2 - H / k / 2 }; };
    const load = (list, t, b) => { stopAll(); demoing = false; task = t; O = list; undo = []; redo = []; pend = []; span = null; solved = false; hot = []; box = b; userView = false; for (const k in EL) { EL[k].remove(); delete EL[k]; } for (const k in LB) { LB[k].remove(); delete LB[k]; } for (const k in HD) { HD[k].remove(); delete HD[k]; } winB.replaceChildren(); hintB.replaceChildren(); seq = O.reduce((m, o) => Math.max(m, /^n\d+$/.test(o.id) ? +o.id.slice(1) + 1 : 1), 1); if (W) { fit(); draw(); } hideTools(); M.clear(gPrev); after(); taskUI(); chips(); };
    const openTask = (t) => { load(G.givenOf(t), t, t.box); setTool('comp'); now('<b>' + t.title + '</b> ' + t.say); if (W && W < 560) nowB.scrollIntoView({ block: 'start' }); };
    const example = (id) => { if (id === 'flower') load(flower(), null, [120, 10, 660, 580]); else { const t = G.T.find((e) => e.id === id); load(G.solOf(t).map((o) => ({ ...o, g: undefined })), null, t.box); } setTool('move'); };
    const runDemo = async () => {
      const t = task; if (!t) return; load(G.givenOf(t), t, t.box); demoing = true; setTool('move'); const my = demo, all = G.solOf(t); let k = t.given.length;
      for (let i = 0; i < t.sol.length; i++) { for (let j = 0; j < t.sol[i][1].length; j++) { if (dead || my !== demo) return; const o = all[k++]; O.push(o); draw(); now('<b>' + (i + 1) + '단계</b> ' + t.sol[i][0]); await new Promise((r) => { let f = 0; const g = () => { if (!f) { f = 1; r(); } }; play(o, g); setTimeout(g, 2200); }); await new Promise((r) => setTimeout(r, G.isPt(o) ? 260 : 160)); } await new Promise((r) => setTimeout(r, 500)); }
      if (dead || my !== demo) return; after(true); now('시범이 끝났어요. 파란 점을 끌어 확인하고, <b>다시 해 보기</b>를 눌러 직접 작도해 보세요.');
    };
    const tH = h('div', { class: 'ld-box' }), chipB = [h('div', { class: 'ld-chips' }), h('div', { class: 'ld-chips' })];
    const taskUI = () => {
      if (!task) { tH.replaceChildren(h('h3', {}, '자유 작도'), h('p', {}, '마음대로 그려 보세요. 아래에서 도전 과제를 고르면 맞게 작도했는지 저절로 확인해 줘요.')); return; }
      tH.replaceChildren(h('h3', {}, task.title), h('p', { html: task.say }), h('p', { class: 'ld-small' }, task.set ? '더 해 보기' + (task.page ? ' (' + task.page + ')' : '') + ': 작도 과정은 교과서에 없어요.' : '교과서 ' + task.page),
        h('div', { class: 'ld-row', style: { margin: '10px 0 0' } }, M.btn('다음 한 단계 도움말', () => { if (solved) { hintB.replaceChildren(h('div', { class: 'ld-hint' }, '이미 완성했어요. 파란 점을 끌어 확인해 보세요.')); return; } const i = G.nextStep(task, O); hintB.replaceChildren(h('div', { class: 'ld-hint', html: '<b>' + (i + 1) + '단계</b> ' + task.sol[i][0] })); }), M.btn('시범 보기', runDemo), M.btn('다시 해 보기', () => openTask(task))), hintB, winB);
    };
    const chips = () => [0, 1].forEach((g) => chipB[g].replaceChildren(...G.T.filter((t) => t.set === g).map((t) => h('button', { type: 'button', class: 'ld-tg' + (done[t.id] ? ' ok' : ''), 'aria-pressed': String(task === t), onclick: () => openTask(t) }, t.title))));

    /* ---------- 도구 고르기 ---------- */
    const TL = [['move', '점 끌기'], ['ruler', '자'], ['comp', '컴퍼스'], ['inter', '교점 찍기'], ['point', '점'], ['erase', '지우기']], tB = {}, tRow = h('div', { class: 'ld-row', role: 'group', 'aria-label': '작도 도구' }), sub = h('div', { class: 'ld-row', role: 'group', 'aria-label': '도구 설정' });
    TL.forEach(([k, l]) => { tB[k] = h('button', { type: 'button', class: 'ld-tg', onclick: () => { stopAll(); setTool(k); } }, l); tRow.append(tB[k]); });
    const opt = (l, on, f) => h('button', { type: 'button', class: 'ld-tg', 'aria-pressed': String(!!on), onclick: () => { stopAll(); f(); pend = []; setTool(tool, true); } }, l);
    const setTool = (k, keep) => { tool = k; pend = []; if (!keep || comp === 'radius') span = null; TL.forEach(([n]) => tB[n].setAttribute('aria-pressed', String(n === k))); sub.replaceChildren(...(k === 'ruler' ? [['seg', '선분'], ['ray', '반직선'], ['line', '직선']].map(([v, l]) => opt(l, rule === v, () => { rule = v; })) : k === 'comp' ? [opt('중심과 반지름', comp === 'radius', () => { comp = 'radius'; span = null; }), opt('길이 옮기기', comp === 'copy', () => { comp = 'copy'; }), opt('원', !arc, () => { arc = false; }), opt('호', arc, () => { arc = true; }), ...(comp === 'copy' ? [M.btn('다시 벌리기', () => { span = null; pend = []; guide(); preview(null); })] : [])] : [])); vis(sub, sub.childNodes.length); svg.style.cursor = k === 'move' ? 'default' : 'crosshair'; draw(); preview(null); guide(); };
    const zoom = (f) => { userView = true; const c = UN({ x: W / 2, y: H / 2 }); view.s = Math.max(.25, Math.min(4, view.s * f)); view.x = c.x - W / 2 / view.s; view.y = c.y - H / 2 / view.s; finish(); draw(); };
    const paper = h('div', { class: 'ld-paper' }, svg, h('div', { class: 'ld-zoom' }, h('button', { type: 'button', 'aria-label': '크게 보기', onclick: () => zoom(1.25) }, '+'), h('button', { type: 'button', 'aria-label': '작게 보기', onclick: () => zoom(.8) }, '−'), h('button', { type: 'button', onclick: () => { userView = false; fit(); finish(); draw(); } }, '맞춤')));
    stage.append(h('div', { class: 'ld-row' }, h('b', {}, '이렇게 해 보세요'), EX.map(([id, l]) => M.btn(l, () => example(id))), M.btn('빈 종이', () => { load([], null, [100, 20, 700, 560]); setTool('comp'); })),
      h('div', { class: 'ld-two' }, h('div', {}, tRow, sub, nowB, paper, h('div', { class: 'ld-row', style: { margin: '12px 0 0' } }, bU, bR, bC)),
        h('div', {}, tH, h('div', { class: 'ld-box' }, h('h3', {}, '도전 과제'), h('div', { class: 'ld-small' }, '교과서에 나오는 작도'), chipB[0], h('div', { class: 'ld-small' }, '더 해 보기: 배운 작도를 이어서'), chipB[1], h('p', { class: 'ld-small', html: '<b>작도</b>는 눈금 없는 자와 컴퍼스만을 사용하여 도형을 그리는 것이에요. 자는 두 점을 잇거나 선분을 늘일 때, 컴퍼스는 원을 그리거나 선분의 길이를 옮길 때 써요.' }), M.btn('완성 기록 지우기', () => { for (const k in done) delete done[k]; saved.free = undefined; LS.del(KEY); chips(); now('이 기기에 남긴 완성 기록을 지웠어요.'); }, 'sm')))));
    const size = () => { const w = Math.round(paper.clientWidth); if (!w) return; const hh = Math.round(w < 560 ? w * 1.02 : Math.min(w * .66, 640)); if (w === W && hh === H) return; W = w; H = hh; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', H); bgR.setAttribute('width', W); bgR.setAttribute('height', H); finish(); if (!userView) fit(); draw(); };
    const ro = new ResizeObserver(() => requestAnimationFrame(size)); ro.observe(paper);
    example('circ'); size();
    M.lab2.draw = { get O() { return O; }, get solved() { return solved; }, get view() { return view; }, tap, setTool, openTask, set rule(v) { rule = v; }, set comp(v) { comp = v; } };
    return () => { dead = true; stopAll(); ro.disconnect(); document.removeEventListener('keydown', onKey); delete M.lab2.draw; };
  } };

  M.labs.push({ id: 'lab-draw', group: 0, order: 30, title: '작도 실험실', desc: '눈금 없는 자와 컴퍼스로 직접 그려요. 점을 끌면 작도가 통째로 움직여서 늘 맞는지 알 수 있어요.', grade: '1, 2학년', art: () => {
    const v = M.svg(300, 170), p = { fill: 'none', 'stroke-linecap': 'round' }; v.append(s('rect', { x: 16, y: 12, width: 268, height: 146, rx: 10, fill: '#fffdf8', filter: 'url(#jm-sh)' }));
    v.append(s('path', { d: 'M56,96A62,62 0 0 1 180,96A62,62 0 0 1 56,96M118,96A62,62 0 0 1 242,96', ...p, stroke: TRACE, 'stroke-width': 2, 'clip-path': 'inset(0)' }), s('path', { d: 'M118,96L149,42.3L180,96Z', fill: HOT, 'fill-opacity': .1, stroke: HOT, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
    const r = s('g', { transform: 'translate(118,97)' }); r.append(s('rect', { x: -42, width: 150, height: 26, rx: 3, fill: M.art.mat.wood('#d9ab6c'), filter: 'url(#jm-sh)' })); v.append(r);
    v.append(s('path', { d: 'M180,96L217,20L242,96', ...p, stroke: '#0f2340', opacity: .12, 'stroke-width': 7, transform: 'translate(5,6)' }), s('path', { d: 'M211,26L182,90', ...p, stroke: '#a9bac8', 'stroke-width': 8 }), s('path', { d: 'M210,28L184,84', ...p, stroke: '#f4f9fd', 'stroke-width': 2 }), s('path', { d: 'M211,26L231,72', ...p, stroke: '#98abbb', 'stroke-width': 8 }), s('path', { d: 'M228,64L238,87', ...p, stroke: '#ffc53d', 'stroke-width': 8 }), s('path', { d: 'M239,89L242,96', ...p, stroke: '#2b3440', 'stroke-width': 3.5 }), s('circle', { cx: 211, cy: 26, r: 9, fill: M.d3.ball('#aebfcd'), 'data-d3': 1 }));
    [[118, 96], [180, 96], [149, 42.3]].forEach(([cx, cy]) => v.append(s('circle', { cx, cy, r: 6, fill: M.d3.ball('#1f7fe0'), stroke: '#fff', 'stroke-width': 1.5, 'data-d3': 1 }))); return v; } });
})();

/* ==================== 2. 사진 속 수학 ==================== */
(function () {
  const M = window.M, { h, s } = M, G = M.lab2.geo, KEY = 'jm-lab-photo';
  /* 계산: 좌표는 그림의 길이(px)를 한 칸의 길이 u로 나눈 값, 위쪽이 양수 */
  const PH = M.lab2.ph = {
    xy: (p, o, u) => ({ x: (p.x - o.x) / u, y: (o.y - p.y) / u }),
    slope: (a, b) => { const dx = Math.abs(b.x - a.x) < .5 ? 0 : b.x - a.x; return dx ? -(b.y - a.y) / dx : null; },
    angle: (o, a, b) => G.ang(o, a, b) * 180 / Math.PI,
    para: (v, q, o, u) => { const V = PH.xy(v, o, u), P = PH.xy(q, o, u); return { a: (P.y - V.y) / (P.x - V.x) ** 2, p: V.x, q: V.y }; },
    paraPx: (v, q, x) => v.y + (q.y - v.y) / (q.x - v.x) ** 2 * (x - v.x) ** 2,
    unit: (a, b, val) => G.D(a, b) / val,
    /* 눈금 간격: 1, 2, 5의 10배, 100배, ... 가운데 min px 이상인 가장 작은 것 */
    step: (u, min) => { const r = min / u, k = 10 ** Math.floor(Math.log10(r) + 1e-9); return [1, 2, 5, 10].map((m) => m * k).find((v) => v >= r * (1 - 1e-9)); },
    num: (v) => { if (Math.abs(v) < 5e-7) return '0'; const d = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 1 ? 2 : Math.min(7, 2 - Math.floor(Math.log10(Math.abs(v)))); return M.num(v, d); },
    eq: ({ a, p, q }) => { const n = PH.num, A = n(a), P = n(Math.abs(p)), Q = n(Math.abs(q)); if (A === '0') return 'y = ' + n(q); return 'y = ' + (A === '1' ? '' : A === '−1' ? '−' : A) + (P === '0' ? 'x²' : '(x ' + (p > 0 ? '− ' : '+ ') + P + ')²') + (Q === '0' ? '' : (q > 0 ? ' + ' : ' − ') + Q); },
    /* 예시 장면에 맞았는가 (그림 위의 거리로 잰다) */
    gapPara: (v, q, t) => { let m = 0; for (let i = 0; i <= 20; i++) { const x = t.x0 + (t.x1 - t.x0) * i / 20; m = Math.max(m, Math.abs(PH.paraPx(v, q, x) - PH.paraPx(t.v, { x: t.x0, y: t.y0 }, x))); } return m; },
    gapCirc: (c, e, t) => Math.max(G.D(c, t.c), Math.abs(G.D(c, e) - t.r)),
    gapLine: (a, b, t) => { const L = { p: t.a, q: t.b }; return Math.max(G.off(L, a), G.off(L, b), (300 - G.D(a, b)) / 4); },
  };
  const LS = { get(d) { try { return JSON.parse(localStorage.getItem(KEY)) || d; } catch (e) { return d; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }, del() { try { localStorage.removeItem(KEY); } catch (e) {} } };
  M.addCss('lab2p', `
    .lp-safe { background: #e6f7ec; border: 1px solid #9ad5ae; color: #17502c; border-radius: 14px; padding: 10px 16px; margin: 0 0 12px; line-height: 1.6; word-break: keep-all; }
    .lp-out { display: grid; gap: 8px; } .lp-out > div { border-left: 6px solid #9ab; background: #f7fbfe; border-radius: 10px; padding: 8px 12px; line-height: 1.55; font-size: 1.05rem; } .lp-out b { font-size: 1.14rem; }
    .lp-ref { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 8px; } .lp-ref input { width: 96px; min-height: 44px; font: inherit; font-weight: 700; border: 2px solid #b9d8ee; border-radius: 10px; padding: 4px 10px; } .lp-ref select { min-height: 44px; font: inherit; font-weight: 700; border: 2px solid #b9d8ee; border-radius: 10px; padding: 4px 8px; background: #fff; }
    .lp-pad { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 12px; } .lp-pad .btn { min-width: 48px; min-height: 46px; justify-content: center; }
    .lp-file { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
    .lp-tilt { display: block; width: 100%; max-width: 380px; margin: 4px auto; }`);
  const CO = { line: '#d92d3f', ang: '#7048c9', circ: '#c2570a', para: '#0b7a55', grid: '#1668b3', ref: '#a3166b' }, NM = { line: '직선', ang: '각도기', circ: '원', para: '포물선', grid: '좌표평면', ref: '기준 길이' };
  const T = (tx, x, y, c, o = {}) => s('text', { x, y, 'font-size': 17, 'font-weight': 800, 'text-anchor': 'middle', fill: c, stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', ...o }, tx);
  const A = () => M.art;

  /* ---------- 예시 장면 (960 × 600) ---------- */
  const SC = [
    { id: 'arch', title: '다리의 아치', tool: 'para', say: '다리의 밝은 돌 띠가 포물선과 얼마나 비슷한지 맞춰 보세요. 꼭짓점을 먼저 맞추고, 다른 점으로 벌어진 정도를 맞추면 쉬워요.', o: { x: 240, y: 404 }, ref: { a: { x: 90, y: 404 }, b: { x: 90, y: 244 }, val: 4, unit: 'm', name: '물에서 다리 위까지의 높이 4 m' }, ans: { v: { x: 480, y: 260 }, x0: 240, x1: 720, y0: 404 }, put: { pv: { x: 440, y: 170 }, pp: { x: 660, y: 330 } }, win: '아치의 너비는 12 m, 높이는 3.6 m예요. 꼭짓점의 좌표가 (6, 3.6)이라 식이 y = −0.1(x − 6)² + 3.6이 돼요.',
      draw(g) {
        g.append(A().scene('sea', { x: 0, y: 0, w: 960, h: 600, ground: 396, seed: 5 }));
        const d0 = 'M0,244H960V420H720V404Q480,116 240,404V420H0Z', b = s('g', { filter: 'url(#jm-sh-lg)' }); b.append(s('path', { d: d0, fill: A().mat.stone('#c9bda8') }), s('path', { d: d0, fill: A().lin('lp-br', [[0, '#fff', .3], [.5, '#fff', 0], [1, '#0b2440', .22]]) })); g.append(b);
        g.append(s('path', { d: 'M240,404Q480,116 720,404', fill: 'none', stroke: '#a8987d', 'stroke-width': 17 }), s('path', { d: 'M240,404Q480,116 720,404', fill: 'none', stroke: '#fff3d9', 'stroke-width': 11 }), s('rect', { x: 0, y: 236, width: 960, height: 10, fill: M.d3.face('#e9dfcb') }), s('path', { d: 'M0,404H240M720,404H960', stroke: '#fff', 'stroke-width': 3, opacity: .45 }));
        let d = ''; for (let x = 12; x < 960; x += 24) d += 'M' + x + ',204V236'; g.append(s('path', { d, stroke: '#7b8c9c', 'stroke-width': 3 }), s('rect', { x: 0, y: 200, width: 960, height: 6, rx: 3, fill: A().mat.metal('#93a5b5') }), A().lamp(180, 236, .8), A().lamp(810, 236, .8));
        const p = A().PEOPLE.jiu({ h: 66, pose: 'stand', face: 'smile' }), w = s('g', { transform: 'translate(40,236)' }); w.append(p); g.append(w);
        return () => { p.face('happy'); return A().tween(2200, (t) => { w.setAttribute('transform', 'translate(' + (40 + 560 * t) + ',' + (236 - Math.abs(Math.sin(t * 34)) * 3) + ')'); }, 'inout', () => p.pose('cheer')); };
      } },
    { id: 'fount', title: '분수 물줄기', tool: 'para', say: '물줄기가 그리는 곡선에 포물선을 맞춰 보세요.', o: { x: 320, y: 440 }, ref: { a: { x: 130, y: 456 }, b: { x: 130, y: 336 }, val: 1.5, unit: 'm', name: '아이의 키 1.5 m' }, ans: { v: { x: 480, y: 248 }, x0: 320, x1: 640, y0: 440 }, put: { pv: { x: 540, y: 170 }, pp: { x: 680, y: 300 } }, win: '물줄기는 2.4 m 높이까지 올라가서 4 m 앞에 떨어져요. 식은 y = −0.6(x − 2)² + 2.4예요.',
      draw(g) {
        g.append(A().scene('field', { x: 0, y: 0, w: 960, h: 600, ground: 400, seed: 8 }), A().tree(850, 430, 1.7), A().tree(60, 420, 1.3), A().bush(770, 432, 1.1));
        g.append(A().shadow(490, 505, 260), s('ellipse', { cx: 480, cy: 462, rx: 250, ry: 52, fill: A().mat.stone('#cdd5dc') }), s('ellipse', { cx: 480, cy: 452, rx: 250, ry: 48, fill: M.d3.face('#e8edf1') }), s('ellipse', { cx: 480, cy: 453, rx: 228, ry: 39, fill: A().lin('lp-wa', [[0, '#2f8fcf'], [.5, '#59b7e8'], [1, '#a9e0f7']]) }));
        g.append(s('path', { d: 'M308,470L312,440H328L332,470Z', fill: A().mat.metal('#9aabb9') }));
        const J = 'M320,440Q480,56 640,440'; g.append(s('path', { d: J, fill: 'none', stroke: '#5cb8ea', 'stroke-width': 15, opacity: .4, 'stroke-linecap': 'round' }), s('path', { d: J, fill: 'none', stroke: '#c5ecfd', 'stroke-width': 9, 'stroke-linecap': 'round' }), s('path', { d: J, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '22 9 6 12', 'stroke-linecap': 'round' }));
        [[40, 9], [24, 5]].forEach(([rx, ry]) => g.append(s('ellipse', { cx: 640, cy: 443, rx, ry, fill: 'none', stroke: '#fff', 'stroke-width': 2.5, opacity: .8 })));
        const p = A().PEOPLE.minjun({ h: 120, pose: 'stand' }), w = s('g', { transform: 'translate(130,456)' }); w.append(p); const rb = s('g', { opacity: 0, fill: 'none', 'stroke-width': 9 }); ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'].forEach((c, i) => { const r = 270 - i * 9; rb.append(s('path', { d: 'M' + (480 - r) + ',430A' + r + ',' + r + ' 0 0 1 ' + (480 + r) + ',430', stroke: c })); }); g.append(rb, w);
        return () => { p.pose('cheer'); p.face('happy'); [[480, 248], [640, 435], [560, 296]].forEach(([x, y]) => A().burst(g, x, y, { kind: 'drop', n: 14, spread: 90, size: 9, c: '#8fd8f8' })); return A().tween(1100, (t) => rb.setAttribute('opacity', t * .38), 'out'); };
      } },
    { id: 'wheel', title: '대관람차', tool: 'circ', say: '대관람차의 둥근 틀에 원을 맞춰 보세요. 중심을 축에 놓고, 둘레의 점을 끌어 크기를 맞춰요.', o: { x: 480, y: 530 }, ref: { a: { x: 60, y: 530 }, b: { x: 60, y: 450 }, val: 8, unit: 'm', name: '매표소 건물의 높이 8 m' }, ans: { c: { x: 480, y: 280 }, r: 200 }, put: { cc: { x: 400, y: 340 }, cr: { x: 540, y: 340 } }, win: '반지름은 20 m, 중심은 땅에서 25 m 높이에 있어요. 가장 높은 곳은 25 + 20 = 45 (m)예요.',
      draw(g) {
        g.append(A().scene('city', { x: 0, y: 0, w: 960, h: 600, ground: 500, seed: 4 }), A().shadow(490, 532, 190));
        const bd = s('g', { filter: 'url(#jm-sh)' }); bd.append(s('rect', { x: 80, y: 456, width: 100, height: 74, fill: M.d3.face('#ffe3b3') }), s('rect', { x: 72, y: 450, width: 116, height: 12, rx: 3, fill: M.d3.face('#e8590c') }), s('rect', { x: 94, y: 482, width: 34, height: 24, fill: '#8fd3fb' }), s('rect', { x: 142, y: 486, width: 24, height: 44, fill: M.d3.face('#9c6b3f') })); g.append(bd, A().tree(820, 530, 1.4), A().tree(890, 524, 1.1));
        g.append(s('path', { d: 'M480,280L392,530M480,280L568,530', stroke: '#7d93a8', 'stroke-width': 13, 'stroke-linecap': 'round' }), s('path', { d: 'M477,280L389,530M477,280L565,530', stroke: '#dbe6ef', 'stroke-width': 3 }), s('path', { d: 'M420,450H540', stroke: '#7d93a8', 'stroke-width': 7 }));
        const sp = s('g'); let d = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; d += 'M0,0L' + 200 * Math.cos(a) + ',' + 200 * Math.sin(a); } sp.append(s('path', { d, stroke: '#8fa6ba', 'stroke-width': 3 }), s('circle', { r: 140, fill: 'none', stroke: '#a9bdcd', 'stroke-width': 3, 'data-d3': 1 }), s('circle', { r: 200, fill: 'none', stroke: '#4d7fae', 'stroke-width': 11, 'data-d3': 1 }), s('circle', { r: 200, fill: 'none', stroke: '#dbeaf6', 'stroke-width': 3, 'data-d3': 1 }));
        const C = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#b197fc'], gd = [...Array(12)].map((_, i) => { const e = s('g'); e.append(s('path', { d: 'M0,0V12', stroke: '#5b7288', 'stroke-width': 3 }), s('path', { d: 'M-15,14Q0,6 15,14V20H-15Z', fill: M.d3.face(C[i % 6]) }), s('rect', { x: -13, y: 20, width: 26, height: 10, fill: '#dff2fd' }), s('path', { d: 'M-15,30H15Q14,42 0,42Q-14,42 -15,30Z', fill: M.d3.face(C[i % 6]) })); return e; });
        const w = s('g', { transform: 'translate(480,280)' }); w.append(sp, ...gd, s('circle', { r: 15, fill: M.d3.ball('#ffd43b'), stroke: '#fff', 'stroke-width': 2, 'data-d3': 1 })); g.append(w);
        const put = (t) => { sp.setAttribute('transform', 'rotate(' + t + ')'); gd.forEach((e, i) => { const a = (i * 30 + t) * Math.PI / 180; e.setAttribute('transform', 'translate(' + 200 * Math.cos(a) + ',' + 200 * Math.sin(a) + ')'); }); }; put(0);
        const p = A().PEOPLE.seoa({ h: 62, pose: 'stand' }), q = s('g', { transform: 'translate(690,545)' }); q.append(p); g.append(q);
        return () => { p.pose('cheer'); p.face('happy'); return A().tween(2600, (t) => put(90 * t), 'inout'); };
      } },
    { id: 'ramp', title: '계단과 경사로', tool: 'line', say: '경사로의 윗면에 직선을 맞춰 기울기를 알아보세요. 두 점을 멀리 떨어뜨릴수록 정확해요. 계단에도 맞춰 보고 비교해 보세요.', o: { x: 20, y: 500 }, ref: { a: { x: 752, y: 440 }, b: { x: 752, y: 280 }, val: 2, unit: 'm', name: '문의 높이 2 m' }, ans: { a: { x: 20, y: 500 }, b: { x: 740, y: 440 } }, put: { la: { x: 140, y: 420 }, lb: { x: 560, y: 340 } }, win: '9 m 가는 동안 0.75 m 올라가요. 0.75 ÷ 9 = 1/12이라 기울기는 약 0.083이에요. 계단은 모서리를 이은 직선의 기울기가 −0.5라서 훨씬 가팔라요.',
      draw(g) {
        g.append(A().scene('school', { x: 0, y: 0, w: 960, h: 600, ground: 470, seed: 6 }), A().tree(90, 478, 1.5), A().tree(300, 474, 1.2), A().bush(430, 476, 1));
        const b = s('g', { filter: 'url(#jm-sh-lg)' }); b.append(s('rect', { x: 640, y: 90, width: 330, height: 390, fill: A().mat.brick('#d08a68') }), s('rect', { x: 626, y: 78, width: 350, height: 16, fill: M.d3.face('#f3ece0') })); g.append(b);
        [670, 780, 890].forEach((x) => g.append(s('rect', { x: x - 5, y: 125, width: 70, height: 80, fill: M.d3.face('#ffffff') }), s('rect', { x, y: 130, width: 60, height: 70, fill: A().lin('lp-win', [[0, '#8fd3fb'], [1, '#e3f5ff']]) }), s('path', { d: 'M' + (x + 30) + ',130v70', stroke: '#fff', 'stroke-width': 4 })));
        g.append(s('rect', { x: 764, y: 272, width: 72, height: 168, fill: M.d3.face('#ffffff') }), s('rect', { x: 768, y: 280, width: 64, height: 160, fill: A().mat.wood('#a8703f', 'v') }), s('rect', { x: 778, y: 294, width: 44, height: 56, fill: '#c9ecfb' }), s('circle', { cx: 822, cy: 366, r: 4.5, fill: M.d3.ball('#ffd43b'), 'data-d3': 1 }));
        g.append(s('rect', { x: 0, y: 500, width: 960, height: 100, fill: A().mat.stone('#cbd3da') }), s('rect', { x: 0, y: 500, width: 960, height: 100, fill: A().lin('lp-gr', [[0, '#fff', .35], [1, '#0b2440', .12]]) }));
        g.append(s('path', { d: 'M20,500L740,440V500Z', fill: A().lin('lp-rp', [[0, '#e3e9ee'], [1, '#a5b3c0']]) }), s('path', { d: 'M20,500L740,440', stroke: '#fff', 'stroke-width': 4 }), s('path', { d: 'M20,501.5L740,441.5', stroke: '#6b7d8f', 'stroke-width': 1.4 }));
        let st = 'M740,440H840', x = 840, y = 440; for (let i = 0; i < 4; i++) { y += 12; st += 'V' + y; x += 24; st += 'H' + x; } st += 'V500'; g.append(s('path', { d: st + 'H740Z', fill: A().lin('lp-st', [[0, '#eef2f5'], [1, '#9fafbd']]) }), s('path', { d: st, fill: 'none', stroke: '#66788a', 'stroke-width': 2 }), s('path', { d: 'M740,440H840M840,452H864M864,464H888M888,476H912M912,488H936', stroke: '#fff', 'stroke-width': 3 }));
        let r = ''; for (let i = 0; i <= 8; i++) { const X = 40 + i * 86; r += 'M' + X + ',' + (500 - (X - 20) / 12) + 'v-52'; } g.append(s('path', { d: r + 'M40,446.3L728,389', fill: 'none', stroke: '#7f93a5', 'stroke-width': 4, 'stroke-linecap': 'round' }), s('path', { d: 'M40,445L728,387.7', stroke: '#e6eef4', 'stroke-width': 1.5 }));
        const w = s('g'); w.append(A().wheelchair(A().PEOPLE.doyun({ h: 100, pose: 'sit', shadow: false }), 92)); g.append(w); const put = (t) => { const X = 60 + 610 * t; w.setAttribute('transform', 'translate(' + X + ',' + (500 - (X - 20) / 12) + ') rotate(-4.76)'); }; put(0);
        return () => A().tween(2600, put, 'inout', () => A().burst(g, 690, 330, { kind: 'star', n: 12, spread: 70 }));
      } },
  ];
  PH.SC = SC;

  M.pages['lab-photo'] = { title: '사진 속 수학', badge: '만들기와 프로젝트', desc: '사진 위에 직선, 각도기, 원, 포물선을 겹쳐서 재 보세요. 예시 장면으로 바로 시작할 수 있어요.', mount(stage) {
    const mem = LS.get({ done: {} }); if (!mem.done) mem.done = {};
    let W = 0, H = 0, k = 1, iw = 960, ih = 600, ox = 0, oy = 0, scene = null, P = {}, on = {}, val = 2, unit = 'm', won = false, celebrate = null, stopA = null, last = null, dead = false, token = 0;
    const svg = s('svg', { class: 'ld-svg', role: 'group', 'aria-label': '사진과 겹쳐 보는 도형' }), bg = s('rect', { fill: '#e9f2f8' }), gS = s('g'), gO = s('g', { 'pointer-events': 'none' }), gB = s('g', { 'pointer-events': 'none' }), gH = s('g'), clipR = s('rect'), cp = s('clipPath', { id: 'lp-clip' }); cp.append(clipR); svg.append(cp, bg, gS, gO, gB, gH); svg.addEventListener('mousedown', (e) => { if (!gH.contains(e.target)) e.preventDefault(); });
    const Q = (p) => ({ x: ox + p.x * k, y: oy + p.y * k }), U = () => (on.ref ? PH.unit(P.ra, P.rb, val) : P.gu.x - P.go.x), un = () => (on.ref ? ' ' + unit : '칸');
    /* 손잡이: 무엇에 속하는가, 함께 움직이는 점 */
    const HS = { la: ['line'], lb: ['line'], av: ['ang', 'a1', 'a2'], a1: ['ang'], a2: ['ang'], cc: ['circ', 'cr'], cr: ['circ'], pv: ['para', 'pp'], pp: ['para'], go: ['grid', 'gu'], gu: ['grid'], ra: ['ref'], rb: ['ref'] }, HN = { la: '직선의 한 점', lb: '직선의 다른 점', av: '각의 꼭짓점', a1: '각의 첫째 변', a2: '각의 둘째 변', cc: '원의 중심', cr: '원의 둘레', pv: '포물선의 꼭짓점', pp: '포물선이 지나는 점', go: '원점', gu: '한 칸의 크기', ra: '기준 길이의 한 끝', rb: '기준 길이의 다른 끝' }, HB = {};
    const shown = (id) => on[HS[id][0]] && !(id === 'gu' && on.ref);
    const move = (id, p) => {
      const kin = HS[id].slice(1), dx = Math.max(0, Math.min(iw, p.x)) - P[id].x, dy = Math.max(0, Math.min(ih, p.y)) - P[id].y; [id, ...kin].forEach((j) => { P[j] = { x: P[j].x + dx, y: P[j].y + dy }; });
      if (id === 'pp' && Math.abs(P.pp.x - P.pv.x) < 8) P.pp.x = P.pv.x + (P.pp.x < P.pv.x ? -8 : 8); if (id === 'gu') P.gu = { x: Math.max(P.go.x + 14, P.gu.x), y: P.go.y }; if ((id === 'ra' || id === 'rb') && G.D(P.ra, P.rb) < 12) P[id].x += 14; if (id === 'cr' && G.D(P.cc, P.cr) < 8) P.cr.x = P.cc.x + 8; if ((id === 'a1' || id === 'a2') && G.D(P.av, P[id]) < 12) P[id].x = P.av.x + 14;
    };
    Object.keys(HS).forEach((id) => { const c = CO[HS[id][0]], b = s('g'), t = s('circle', { r: 23, fill: '#fff', 'fill-opacity': 0, 'data-d3': 1, 'aria-label': HN[id] + ' 끌기' }); b.append(s('circle', { r: 11, fill: '#fff', 'fill-opacity': .82, stroke: c, 'stroke-width': 3, 'data-d3': 1 }), s('circle', { r: 3.6, fill: c, 'data-d3': 1 })); M.drag(svg, t, (p) => { stop(); last = id; move(id, { x: (p.x - ox) / k, y: (p.y - oy) / k }); paint(); }, () => { paint(); test(); }); t.addEventListener('focus', () => { if (last !== id) { last = id; paint(); } }); HB[id] = [b, t]; gB.append(b); gH.append(t); });
    const stop = () => { token++; if (stopA) { stopA(); stopA = null; } };

    /* ---------- 겹쳐 그리기 ---------- */
    const outB = h('div', { class: 'lp-out' }), winB = h('div', { 'aria-live': 'polite' }), padN = h('b', {});
    const lab = (tx, x, y, c) => { const w = tx.length * 5.2 + 12; gO.append(T(tx, Math.max(w, Math.min(W - w, x)), Math.max(20, Math.min(H - 10, y)), c)); };
    const paint = () => {
      if (!W || !P.la) return; M.clear(gO); const u = U(), n = PH.num, o = P.go, R = [], crd = (p) => { const c = PH.xy(p, o, u); return '(' + n(c.x) + ', ' + n(c.y) + ')'; }, st = (c, w = 4) => ({ fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const two = (d, c, w = 4, clip) => { const g = s('g', clip ? { 'clip-path': 'url(#lp-clip)' } : {}); g.append(s('path', { d, ...st('#fff', w + 3), opacity: .75 }), s('path', { d, ...st(c, w) })); gO.append(g); };
      if (on.grid) {
        const m = PH.step(u, 46 / k), q = Q(o), D = m * u * k, x0 = Math.ceil((ox - q.x) / D), x1 = Math.floor((ox + iw * k - q.x) / D), y0 = Math.ceil((q.y - oy - ih * k) / D), y1 = Math.floor((q.y - oy) / D); let d = ''; for (let i = x0; i <= x1; i++) d += 'M' + (q.x + i * D).toFixed(1) + ',' + oy + 'v' + ih * k; for (let i = y0; i <= y1; i++) d += 'M' + ox + ',' + (q.y - i * D).toFixed(1) + 'h' + iw * k;
        gO.append(s('path', { d, stroke: '#fff', 'stroke-width': 2.4, opacity: .45 }), s('path', { d, stroke: CO.grid, 'stroke-width': 1, opacity: .5 })); two('M' + ox + ',' + q.y + 'h' + iw * k + 'M' + q.x + ',' + oy + 'v' + ih * k, CO.grid, 2.5, true);
        const sm = { 'font-size': 14, 'stroke-width': 4 }, L = q.x < ox + 42; for (let i = x0; i <= x1; i++) if (i && q.x + i * D > ox + 14 && q.x + i * D < ox + iw * k - 34) gO.append(T(n(i * m), q.x + i * D, Math.min(oy + ih * k - 6, q.y + 18), CO.grid, sm)); for (let i = y0; i <= y1; i++) if (i && q.y - i * D > oy + 34 && q.y - i * D < oy + ih * k - 8) gO.append(T(n(i * m), L ? q.x + 9 : q.x - 8, q.y - i * D + 5, CO.grid, { ...sm, 'text-anchor': L ? 'start' : 'end' }));
        gO.append(T('x', ox + iw * k - 14, q.y - 9, CO.grid, { 'font-style': 'italic' }), T('y', q.x + 15, oy + 19, CO.grid, { 'font-style': 'italic' }), T('O', L ? q.x + 22 : q.x - 20, Math.min(oy + ih * k - 6, q.y + 21), CO.grid)); R.push(['grid', '눈금 한 칸은 <b>' + n(m) + (on.ref ? ' ' + unit : '') + '</b>이에요. 원점 O를 끌어 옮길 수 있어요.']);
      }
      if (on.ref) { const a = Q(P.ra), b = Q(P.rb), l = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / l * 9, ny = (b.x - a.x) / l * 9, up = Math.abs(ny) < 5; two('M' + a.x + ',' + a.y + 'L' + b.x + ',' + b.y + 'M' + (a.x - nx) + ',' + (a.y - ny) + 'l' + nx * 2 + ',' + ny * 2 + 'M' + (b.x - nx) + ',' + (b.y - ny) + 'l' + nx * 2 + ',' + ny * 2, CO.ref, 3); lab(n(val) + ' ' + unit, (a.x + b.x) / 2 - (up ? 34 : 0), (a.y + b.y) / 2 + (up ? 6 : -14), CO.ref); }
      if (on.line) {
        const a = Q(P.la), b = Q(P.lb), m = PH.slope(P.la, P.lb), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / l * 1500, uy = (b.y - a.y) / l * 1500, L = P.la.x <= P.lb.x ? a : b, r = L === a ? b : a, dx = (r.x - L.x) / k / u, dy = (L.y - r.y) / k / u;
        two('M' + (a.x - ux) + ',' + (a.y - uy) + 'L' + (a.x + ux) + ',' + (a.y + uy), CO.line, 4, true); if (m != null && Math.abs(r.y - L.y) > 5) { const d = 'M' + L.x + ',' + L.y + 'H' + r.x + 'V' + r.y; gO.append(s('path', { d, ...st('#fff', 5), opacity: .7 }), s('path', { d, ...st(CO.line, 2.4), 'stroke-dasharray': '7 6' })); }
        lab(m == null ? '세로로 곧은 직선' : '기울기 ' + n(m), (a.x + b.x) / 2, (a.y + b.y) / 2 - 22, CO.line);
        R.push(['line', (m == null ? '세로로 곧은 직선이라 <b>기울기를 정할 수 없어요</b>. 가로로 간 거리가 0이라 나눌 수 없거든요.' : '기울기 약 <b>' + n(m) + '</b><br>오른쪽으로 ' + n(dx) + un() + ' 갈 때 ' + (n(dy) === '0' ? '높이가 그대로예요' : n(Math.abs(dy)) + un() + (dy > 0 ? ' 올라가요' : ' 내려가요')) + '.') + '<br>두 점 사이의 거리 약 ' + n(G.D(P.la, P.lb) / u) + un()]);
      }
      if (on.ang) {
        const v = Q(P.av), a = Q(P.a1), b = Q(P.a2), t = Math.atan2(a.y - v.y, a.x - v.x), dl = G.norm(Math.atan2(b.y - v.y, b.x - v.x) - t), sg = dl < 0 ? -1 : 1, r = Math.max(66, Math.min(118, W * .16)), g = s('g', { transform: 'translate(' + v.x + ',' + v.y + ') rotate(' + t * 180 / Math.PI + ') scale(1,' + sg + ')' }); let d = ''; for (let i = 0; i <= 180; i += 5) { const c = Math.cos(i * Math.PI / 180), z = Math.sin(i * Math.PI / 180), q = r - (i % 30 ? i % 10 ? 6 : 10 : 16); d += 'M' + c * r + ',' + z * r + 'L' + c * q + ',' + z * q; }
        g.append(s('path', { d: 'M' + r + ',0A' + r + ',' + r + ' 0 0 1 ' + -r + ',0Z', fill: '#e4d9ff', 'fill-opacity': .55, stroke: CO.ang, 'stroke-width': 2 }), s('path', { d, stroke: CO.ang, 'stroke-width': 1.3 })); gO.append(g); two('M' + a.x + ',' + a.y + 'L' + v.x + ',' + v.y + 'L' + b.x + ',' + b.y, CO.ang);
        const q = r * .42, tx = n(Math.round(PH.angle(P.av, P.a1, P.a2) * 10) / 10) + '°'; gO.append(s('path', { d: 'M' + (v.x + q * Math.cos(t)) + ',' + (v.y + q * Math.sin(t)) + 'A' + q + ',' + q + ' 0 0 ' + (sg > 0 ? 1 : 0) + ' ' + (v.x + q * Math.cos(t + dl)) + ',' + (v.y + q * Math.sin(t + dl)), ...st(CO.ang, 3) })); lab(tx, v.x + (r + 24) * Math.cos(t + dl / 2), v.y + (r + 24) * Math.sin(t + dl / 2) + 6, CO.ang); R.push(['ang', '각의 크기 약 <b>' + tx + '</b>']);
      }
      if (on.circ) { const c = Q(P.cc), e = Q(P.cr), r = Math.hypot(e.x - c.x, e.y - c.y), R0 = n(G.D(P.cc, P.cr) / u) + un(); two('M' + (c.x - r) + ',' + c.y + 'a' + r + ',' + r + ' 0 1 1 ' + 2 * r + ',0a' + r + ',' + r + ' 0 1 1 ' + -2 * r + ',0', CO.circ, 4, true); two('M' + c.x + ',' + c.y + 'L' + e.x + ',' + e.y, CO.circ, 2.5); lab('반지름 ' + R0, (c.x + e.x) / 2, (c.y + e.y) / 2 - 16, CO.circ); if (on.grid) lab('중심 ' + crd(P.cc), c.x, c.y + 34, CO.circ); R.push(['circ', '반지름 약 <b>' + R0 + '</b><br>' + (on.grid ? '중심의 좌표 약 <b>' + crd(P.cc) + '</b>' : '좌표평면을 켜면 중심의 좌표도 나와요.')]); }
      if (on.para) {
        const e = PH.para(P.pv, P.pp, o, u), v = Q(P.pv), up = e.a < 0; let d = ''; for (let i = 0; i <= 160; i++) { const x = iw * i / 160, y = PH.paraPx(P.pv, P.pp, x); d += (i ? 'L' : 'M') + (ox + x * k).toFixed(1) + ',' + (oy + Math.max(-2000, Math.min(ih + 2000, y)) * k).toFixed(1); } two(d, CO.para, 4, true); lab(PH.eq(e), v.x, v.y + (up ? -24 : 38), CO.para);
        R.push(['para', '식 약 <b>' + PH.eq(e) + '</b><br><i>a</i> = ' + n(e.a) + ', <i>p</i> = ' + n(e.p) + ', <i>q</i> = ' + n(e.q) + '<br>꼭짓점 (' + n(e.p) + ', ' + n(e.q) + '), ' + (n(e.a) === '0' ? '거의 곧은 선' : up ? '위로 볼록' : '아래로 볼록') + (on.grid ? '' : '<br>좌표평면을 켜면 원점의 자리를 볼 수 있어요.')]);
      }
      for (const id in HB) { const show = shown(id), q = Q(P[id]); HB[id].forEach((e) => { e.style.display = show ? '' : 'none'; }); HB[id][0].setAttribute('transform', 'translate(' + q.x + ',' + q.y + ')'); HB[id][0].firstChild.setAttribute('stroke-width', last === id ? 5 : 3); HB[id][1].setAttribute('cx', q.x); HB[id][1].setAttribute('cy', q.y); }
      outB.replaceChildren(...(R.length ? R.map(([c, t]) => { const e = h('div', { html: t }); e.style.borderLeftColor = CO[c]; return e; }) : [h('div', {}, '위에서 겹쳐 볼 도형을 골라 주세요.')])); padN.textContent = last && shown(last) ? HN[last] + ' 조금씩 옮기기' : '흰 손잡이를 누르면 조금씩 옮길 수 있어요';
    };

    /* ---------- 맞추기 ---------- */
    const gap = () => (scene.tool === 'para' ? PH.gapPara(P.pv, P.pp, scene.ans) : scene.tool === 'circ' ? PH.gapCirc(P.cc, P.cr, scene.ans) : PH.gapLine(P.la, P.lb, scene.ans));
    const test = (auto) => {
      if (!scene || won || !on[scene.tool]) return; const g = gap(); if (g > 6) { winB.replaceChildren(h('p', { class: 'ld-small' }, g < 22 ? '거의 다 맞았어요. 아래 화살표로 조금씩 옮겨 보세요.' : '')); return; }
      won = true; if (!auto) { mem.done[scene.id] = 1; LS.set(mem); chips(); M.cheer('딱 맞았어요!'); } winB.replaceChildren(h('div', { class: 'ld-win' }, h('div', { html: '<b>' + (auto ? '이렇게 맞춰요.' : '딱 맞았어요!') + '</b><br>' + scene.win }))); const c = Q(scene.tool === 'para' ? P.pv : scene.tool === 'circ' ? P.cc : { x: 380, y: 470 }); A().win(svg, c.x, c.y); if (celebrate) { const f = celebrate(); stopA = typeof f === 'function' ? f : null; }
    };
    const auto = () => { stop(); won = false; const a = scene.ans, to = scene.tool === 'para' ? { pv: a.v, pp: { x: a.x1, y: a.y0 } } : scene.tool === 'circ' ? { cc: a.c, cr: { x: a.c.x + a.r, y: a.c.y } } : { la: { x: 80, y: 495 }, lb: { x: 680, y: 445 } }, fr = Object.fromEntries(Object.keys(to).map((i) => [i, P[i]])); on[scene.tool] = true; tools(); stopA = A().tween(900, (t) => { for (const i in to) P[i] = { x: fr[i].x + (to[i].x - fr[i].x) * t, y: fr[i].y + (to[i].y - fr[i].y) * t }; if (to.pp && Math.abs(P.pp.x - P.pv.x) < 8) P.pp.x = P.pv.x + 8; paint(); }, 'inout', () => { stopA = null; if (!dead) test(true); }); };

    /* ---------- 장면과 사진 ---------- */
    const base = () => { const x = iw / 2, y = ih / 2, r = Math.min(iw, ih), p = (a, b) => ({ x: x + r * a, y: y + r * b }); P = { la: p(-.3, .12), lb: p(.3, -.12), av: p(-.1, .15), a1: p(.25, .15), a2: p(.1, -.2), cc: p(0, 0), cr: p(.25, 0), pv: p(0, -.2), pp: p(.25, .15), go: p(-.35, .3), gu: p(-.25, .3), ra: p(-.4, .2), rb: p(-.4, -.2) }; };
    const setRef = (v, u0) => { val = v; unit = u0; rIn.value = v; rSel.value = u0; };
    const openScene = (sc) => { stop(); scene = sc; won = false; last = null; iw = 960; ih = 600; base(); P = { ...P, ...JSON.parse(JSON.stringify(sc.put)), go: { ...sc.o }, gu: { x: sc.o.x + 40, y: sc.o.y }, ra: { ...sc.ref.a }, rb: { ...sc.ref.b } }; on = { [sc.tool]: true, grid: true, ref: true }; setRef(sc.ref.val, sc.ref.unit); M.clear(gS); celebrate = sc.draw(gS); winB.replaceChildren(); refresh(); };
    /* 사진은 이 화면의 메모리에만 둔다. 다시 그린 그림만 쓰므로 찍은 곳 같은 숨은 정보도 남지 않는다 */
    const openPhoto = async (f) => {
      if (!f) return; stop(); const my = token; say.textContent = '사진을 여는 중이에요.';
      try {
        let im; try { im = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { const u = URL.createObjectURL(f); try { im = new Image(); im.src = u; await im.decode(); } finally { URL.revokeObjectURL(u); } }
        if (dead || my !== token) return; const w0 = im.width, h0 = im.height, z = Math.min(1, 1600 / Math.max(w0, h0)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * z)); c.height = Math.max(1, Math.round(h0 * z)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); if (im.close) im.close();
        scene = null; won = false; last = null; celebrate = null; if (w0 >= h0) { iw = 960; ih = Math.max(200, 960 * h0 / w0); } else { ih = 960; iw = Math.max(200, 960 * w0 / h0); } base(); on = { line: true }; setRef(2, 'm'); M.clear(gS).append(s('image', { href: c.toDataURL('image/jpeg', .9), x: 0, y: 0, width: iw, height: ih, preserveAspectRatio: 'xMidYMid meet' })); winB.replaceChildren(); refresh();
      } catch (e) { say.textContent = '이 사진은 열 수 없어요. JPG나 PNG 사진으로 다시 해 보세요.'; }
    };
    const file = (cap) => { const i = h('input', { type: 'file', accept: 'image/*', class: 'lp-file', tabindex: '-1', 'aria-hidden': 'true' }); if (cap) i.setAttribute('capture', 'environment'); i.addEventListener('change', () => { const f = i.files[0]; openPhoto(f); i.value = ''; }); return i; }, f1 = file(false), f2 = file(true);

    /* ---------- PNG로 저장 ---------- */
    const picture = async () => {
      const c = svg.cloneNode(true), w = Math.round(iw * k), hh = Math.round(ih * k), z = Math.max(1, Math.min(3, 1600 / w)); c.lastChild.remove(); c.lastChild.remove(); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('viewBox', ox + ' ' + oy + ' ' + w + ' ' + hh); c.setAttribute('width', w * z); c.setAttribute('height', hh * z); c.setAttribute('font-family', 'Pretendard, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif'); c.removeAttribute('class'); c.prepend(M.d3.ensure().cloneNode(true));
      const u = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml' })); try { const i = new Image(); i.src = u; await i.decode(); const cv = document.createElement('canvas'); cv.width = Math.round(w * z); cv.height = Math.round(hh * z); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(i, 0, 0, cv.width, cv.height); return await new Promise((r, j) => cv.toBlob((b) => (b ? r(b) : j(new Error('빈 그림'))), 'image/png')); } finally { URL.revokeObjectURL(u); }
    };
    const savePng = async () => { try { const b = await picture(), u = URL.createObjectURL(b), a = h('a', { href: u, download: '사진 속 수학' + (scene ? ' ' + scene.title : '') + '.png' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); say.textContent = '그림을 이 기기에 저장했어요. 내려받기 폴더를 확인해 보세요.'; } catch (e) { say.textContent = '그림을 만들지 못했어요. 화면 캡처를 써 주세요.'; } };

    /* ---------- 화면 ---------- */
    const say = h('div', { class: 'ld-now', 'aria-live': 'polite' }), tRow = h('div', { class: 'ld-row', role: 'group', 'aria-label': '겹쳐 볼 도형' }), cRow = h('div', { class: 'ld-row' }), mB = h('div', { class: 'ld-box' }), rTx = h('p', { class: 'ld-small' });
    const rIn = h('input', { type: 'number', min: '0.01', max: '100000', step: 'any', inputmode: 'decimal', 'aria-label': '기준 길이의 실제 값' }), rSel = h('select', { 'aria-label': '단위' }, ['m', 'cm', 'mm', 'km'].map((x) => h('option', { value: x }, x))), okV = () => +rIn.value >= .01 && +rIn.value <= 1e5;
    rIn.addEventListener('input', () => { if (okV()) { val = +rIn.value; on.ref = true; tools(); paint(); } }); rIn.addEventListener('blur', () => { if (!okV()) rIn.value = val; }); rSel.addEventListener('change', () => { unit = rSel.value; on.ref = true; tools(); paint(); });
    const tools = () => tRow.replaceChildren(...['line', 'ang', 'circ', 'para', 'grid', 'ref'].map((t) => h('button', { type: 'button', class: 'ld-tg', 'aria-pressed': String(!!on[t]), onclick: () => { on[t] = !on[t]; tools(); paint(); test(); } }, NM[t])));
    const chips = () => cRow.replaceChildren(h('b', {}, '이렇게 해 보세요'), ...SC.map((x) => h('button', { type: 'button', class: 'ld-tg' + (mem.done[x.id] ? ' ok' : ''), 'aria-pressed': String(scene === x), onclick: () => openScene(x) }, x.title)), M.btn('사진 고르기', () => f1.click()), M.btn('사진 찍기', () => f2.click()), f1, f2);
    const refresh = () => { chips(); tools(); say.innerHTML = scene ? '흰 손잡이를 끌어 장면에 <b>' + NM[scene.tool] + '</b>을 맞춰 보세요.' : '사진 위에 겹쳐 볼 도형을 고르고, 흰 손잡이를 끌어 맞춰 보세요.'; rTx.textContent = scene ? '이 장면의 기준: ' + scene.ref.name : '사진에서 실제 길이를 아는 물건의 양 끝에 손잡이를 맞추고 길이를 적어요. 재려는 것과 비슷한 거리에 있는 물건이어야 해요.'; mB.replaceChildren(h('h3', {}, scene ? scene.title : '내 사진'), h('p', {}, scene ? scene.say : '여기에서 나온 식과 값은 어림한 값이에요. 비슷해 보인다고 꼭 포물선이나 원인 것은 아니에요.'), ...(scene ? [h('div', { class: 'ld-row', style: { margin: '8px 0 0' } }, M.btn('맞춘 모습 보기', auto), M.btn('다시 맞추기', () => openScene(scene)))] : []), winB); W = 0; size(); };
    const paper = h('div', { class: 'ld-paper' }, svg);
    const size = () => { const w = Math.round(paper.clientWidth); if (!w) return; const hh = Math.round(Math.min(w * ih / iw, w < 560 ? 520 : 640)); if (w === W && hh === H) return; W = w; H = hh; k = Math.min(W / iw, H / ih); ox = (W - iw * k) / 2; oy = (H - ih * k) / 2; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('height', H); bg.setAttribute('width', W); bg.setAttribute('height', H); [['x', ox], ['y', oy], ['width', iw * k], ['height', ih * k]].forEach(([a, v]) => clipR.setAttribute(a, v)); gS.setAttribute('transform', 'translate(' + ox + ',' + oy + ') scale(' + k + ')'); paint(); };
    const nud = (l, a, dx, dy) => { const b = M.btn(l, () => { if (!last || !shown(last)) return; stop(); move(last, { x: P[last].x + dx, y: P[last].y + dy }); paint(); test(); }); b.setAttribute('aria-label', a + ' 조금 옮기기'); return b; };
    /* 비스듬히 찍으면 */
    const tv = M.svg(380, 170, 'lp-tilt'), tG = s('g'), tO = h('p', { 'aria-live': 'polite' }); tv.append(tG);
    const tilt = (d) => { const c = Math.cos(d * Math.PI / 180); M.clear(tG); const one = (x, q, tx) => { const w = 100 * q; tG.append(A().shadow(x, 124, 54 * q), s('rect', { x: x - w / 2, y: 22, width: w, height: 100, fill: M.d3.face('#ffe3b3') }), s('ellipse', { cx: x, cy: 72, rx: 40 * q, ry: 40, fill: '#bfe6fb', stroke: '#e8710a', 'stroke-width': 4 }), s('path', { d: 'M' + (x - w / 2) + ',122L' + (x + w / 2) + ',22', stroke: CO.line, 'stroke-width': 3 }), T(tx, x, 158, '#1d3557', { 'font-size': 17 })); }; one(100, 1, '앞에서 찍음'); one(280, c, d ? d + '° 비스듬히' : '앞에서 찍음'); tO.innerHTML = d ? '가로가 실제의 약 <b>' + Math.round(c * 100) + '%</b>로 줄어요. 원은 홀쭉해지고, 빨간 대각선의 기울기는 1에서 약 <b>' + PH.num(1 / c) + '</b>로 커져요.' : '앞에서 찍으면 원은 원으로, 기울기 1은 그대로 1로 보여요.'; };
    const tS = M.slider({ label: '비스듬한 정도', min: 0, max: 60, step: 5, value: 40, fmt: (v) => v + '°', onInput: tilt }); tilt(40);
    stage.append(h('div', { class: 'lp-safe', html: '<b>사진은 이 기기 안에서만 열려요.</b> 어디로도 보내지 않고, 사이트에 저장하지도 않아요. 이 화면을 나가면 사라져요. <b>얼굴이나 이름이 나온 사진은 쓰지 마세요.</b>' }), cRow,
      h('div', { class: 'ld-two' }, h('div', {}, tRow, say, paper, h('div', { class: 'lp-pad' }, padN, nud('←', '왼쪽으로', -1, 0), nud('→', '오른쪽으로', 1, 0), nud('↑', '위로', 0, -1), nud('↓', '아래로', 0, 1)), h('div', { class: 'ld-row', style: { margin: '12px 0 0' } }, M.btn('그림을 이 기기에 저장 (PNG)', savePng))),
        h('div', {}, mB, h('div', { class: 'ld-box' }, h('h3', {}, '잰 값'), outB), h('div', { class: 'ld-box' }, h('h3', {}, '기준 길이'), rTx, h('div', { class: 'lp-ref' }, '실제 길이', rIn, rSel)),
          h('div', { class: 'ld-box' }, h('h3', {}, '비스듬히 찍으면?'), tv, tS.el, tO, h('p', { class: 'ld-small' }, '멀리서 찍었다고 보고 계산한 그림이에요. 잴 물건의 바로 앞에서, 카메라를 똑바로 들고 찍어야 값이 덜 달라져요.')), h('div', { class: 'ld-small' }, '맞춘 장면의 표시만 이 기기에 남아요. ', M.btn('표시 지우기', () => { mem.done = {}; LS.del(); chips(); }, 'sm')))));
    const ro = new ResizeObserver(() => requestAnimationFrame(size)); ro.observe(paper); openScene(SC[0]);
    M.lab2.photo = { get P() { return P; }, get on() { return on; }, get won() { return won; }, get k() { return [k, ox, oy]; }, move, paint, test, auto, openPhoto, picture, open: (i) => openScene(SC[i]), tools };
    return () => { dead = true; stop(); ro.disconnect(); M.clear(gS); delete M.lab2.photo; };
  } };

  M.labs.push({ id: 'lab-photo', group: 3, order: 20, title: '사진 속 수학', desc: '다리의 아치, 분수, 대관람차에 포물선과 원을 겹쳐 봐요. 내 사진도 이 기기 안에서만 열어 재 볼 수 있어요.', grade: '1~3학년', art: () => {
    const v = M.svg(300, 170), f = s('g', { transform: 'rotate(-2 150 85)' }), id = 'lp-art' + Math.random().toString(36).slice(2, 7), cp = s('clipPath', { id }), g = s('g', { 'clip-path': 'url(#' + id + ')' }), q = s('g', { transform: 'translate(34,14) scale(.2417)' }), m = (x, y) => [34 + x * .2417, 14 + y * .2417];
    cp.append(s('rect', { x: 34, y: 20, width: 232, height: 130, rx: 4 })); SC[0].draw(q); g.append(q); f.append(s('rect', { x: 24, y: 10, width: 252, height: 150, rx: 8, fill: '#fff', filter: 'url(#jm-sh)' }), cp, g, s('path', { d: 'M' + m(240, 404) + 'Q' + m(480, 116) + ' ' + m(720, 404), fill: 'none', stroke: CO.para, 'stroke-width': 4.5, 'stroke-linecap': 'round' }));
    [[480, 260], [720, 404]].forEach(([x, y]) => { const [cx, cy] = m(x, y); f.append(s('circle', { cx, cy, r: 6.5, fill: '#fff', stroke: CO.para, 'stroke-width': 3, 'data-d3': 1 })); }); v.append(f); return v; } });
})();
