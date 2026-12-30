/* 실험실 1: 그래프 그리기 판(#/lab-graph), 자료 실험실(#/lab-data), 확률 실험실(#/lab-prob)
   계산 부분은 화면과 떼어 M.lab1.graph / data / prob 에 두었다 (검산 스크립트가 그대로 불러 쓴다). */
(function () {
  const M = window.M; M.pages = M.pages || {}; M.labs = M.labs || []; M.lab1 = M.lab1 || {};
  M.lab1.LS = (key) => ({ get(d) { try { const v = localStorage.getItem(key); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }, del() { try { localStorage.removeItem(key); } catch (e) {} } });
  /* 화면 크기에 맞춰 1:1 크기로 그리는 SVG. draw(svg, w, h)는 크기가 바뀔 때마다 부른다 */
  M.lab1.fit = (host, hOf, draw) => {
    const svg = M.s('svg', { class: 'l1-svg' }); host.append(svg); let W = 0, H = 0;
    const size = () => { const w = Math.round(host.clientWidth); if (!w) return; const hh = Math.round(hOf(w)); if (w === W && hh === H) return; W = w; H = hh; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H); draw(svg, W, H); };
    let rq = 0; const ro = new ResizeObserver(() => { cancelAnimationFrame(rq); rq = requestAnimationFrame(size); }); ro.observe(host);
    return { svg, size, redraw() { if (!W) size(); else draw(svg, W, H); }, refit() { W = 0; size(); }, stop() { ro.disconnect(); }, get w() { return W; }, get h() { return H; } };
  };
  M.addCss('lab1', `
    .l1-svg { display: block; width: 100%; user-select: none; -webkit-user-select: none; }
    .l1-two { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(310px, 1fr); gap: 18px; align-items: start; } .l1-two > * { min-width: 0; }
    .l1-side { display: grid; gap: 14px; }
    .l1-ex { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 0 0 14px; } .l1-ex > b { margin-right: 4px; color: #0a63b8; }
    .l1-ex .btn, .l1-opt .btn, .l1-bar .btn { min-height: 44px; }
    .l1-say { background: #fff8dc; border: 1px solid #f0dc9a; color: #4b3a0a; border-radius: 14px; padding: 10px 16px; margin: 0 0 14px; line-height: 1.6; font-size: 1.08rem; word-break: keep-all; }
    .l1-err { background: #ffeceb; border: 1px solid #f5b9b6; color: #8c1d18; border-radius: 12px; padding: 9px 14px; line-height: 1.55; word-break: keep-all; }
    .l1-opt { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; } .l1-tg { min-height: 44px; border-radius: 999px; border: 2px solid #b9d8ee; background: #fff; color: #33506d; font: inherit; font-weight: 700; padding: 6px 15px; cursor: pointer; }
    .l1-tg[aria-pressed="true"] { background: #0f6fc4; border-color: #0f6fc4; color: #fff; box-shadow: 0 3px 0 #07529a; }
    .l1-paper { position: relative; background: #fff; border-radius: 16px; border: 1px solid #c5dcec; box-shadow: inset 0 2px 7px rgba(18, 60, 100, .13), 0 1px 0 #fff; overflow: hidden; }
    .l1-bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; } .l1-small { color: var(--sub); font-size: .95rem; line-height: 1.55; word-break: keep-all; }
    .l1-h { font-weight: 800; margin: 0 0 6px; }
    @media (max-width: 940px) { .l1-two { grid-template-columns: minmax(0, 1fr); } }`);
})();

/* ==================== 1. 그래프 그리기 판 ==================== */
(function () {
  const M = window.M, { h, s } = M;
  /* ---------- 정확한 분수 ---------- */
  const abs = (a) => (a < 0n ? -a : a), gcd = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a || 1n; };
  const Q = (n, d = 1) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const Z = Q(0), ONE = Q(1);
  const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), neg = (a) => ({ n: -a.n, d: a.d }), sub = (a, b) => add(a, neg(b)), mul = (a, b) => Q(a.n * b.n, a.d * b.d), div = (a, b) => Q(a.n * b.d, a.d * b.n);
  const isZ = (a) => a.n === 0n, same = (a, b) => a.n === b.n && a.d === b.d, num = (a) => Number(a.n) / Number(a.d), fromDec = (v, k = 100) => Q(Math.round(v * k), k);
  const isqrt = (n) => { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; };
  /* p + q√r */
  const S = (p, q = Z, r = 1n) => (isZ(q) || r === 1n ? { p: isZ(q) ? p : add(p, q), q: Z, r: 1n } : { p, q, r });
  const sNum = (v) => (v.ap != null ? v.ap : num(v.p) + num(v.q) * Math.sqrt(Number(v.r)));
  const sAdd = (a, b) => S(add(a.p, b.p), add(a.q, b.q), a.r > b.r ? a.r : b.r);
  const sMul = (a, b) => { const r = a.r > b.r ? a.r : b.r; return S(add(mul(a.p, b.p), mul(mul(a.q, b.q), Q(r))), add(mul(a.p, b.q), mul(a.q, b.p)), r); };
  const sInv = (a) => { const den = sub(mul(a.p, a.p), mul(mul(a.q, a.q), Q(a.r))); return S(div(a.p, den), neg(div(a.q, den)), a.r); };
  /* √(분수) = 계수 × √(제곱인 인수가 없는 수) */
  const sqrtQ = (v) => { let N = v.n * v.d, c = 1n; for (let k = 2n; k * k <= N && k < 3000n; k++) while (N % (k * k) === 0n) { N /= k * k; c *= k; } const t = isqrt(N); if (t * t === N) { c *= t; N = 1n; } return { c: Q(c, v.d), r: N }; };
  const roots2 = (a, b, c) => {
    if (isZ(a)) return isZ(b) ? [] : [S(neg(div(c, b)))];
    const D = sub(mul(b, b), mul(Q(4), mul(a, c))); if (D.n < 0n) return []; const a2 = mul(Q(2), a), p = neg(div(b, a2)); if (isZ(D)) return [S(p)];
    const { c: k, r } = sqrtQ(D), q = div(k, a2); return [S(p, neg(q), r), S(p, q, r)].sort((x, y) => sNum(x) - sNum(y));
  };
  /* 삼차방정식 (이차함수와 반비례의 만남): 분수인 근을 정확히 찾고, 없으면 어림한다 */
  const roots3 = (a, b, c, d) => {
    if (isZ(a)) return roots2(b, c, d);
    const L = [a, b, c, d].reduce((t, x) => t * x.d / gcd(t, x.d), 1n), I = [a, b, c, d].map((x) => x.n * (L / x.d)), g0 = I.reduce((t, x) => gcd(t, x), 0n), J = I.map((x) => x / g0), F = J.map(Number), f = (x) => ((F[0] * x + F[1]) * x + F[2]) * x + F[3];
    const lim = 1 + Math.max(...F.slice(1).map((v) => Math.abs(v / F[0]))), crit = roots2(Q(3n * J[0]), Q(2n * J[1]), Q(J[2])).map(sNum), pts = [-lim, ...crit, lim], cand = crit.slice(), ns = [];
    for (let i = 0; i + 1 < pts.length; i++) { let lo = pts[i], hi = pts[i + 1]; if (f(lo) * f(hi) > 0) continue; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } ns.push((lo + hi) / 2); cand.push((lo + hi) / 2); }
    for (const x of cand) { const t = Math.round(x * F[0]); if (!Number.isSafeInteger(t)) continue; for (const e of [0, 1, -1]) { const r = Q(BigInt(t + e), J[0]), v = add(mul(add(mul(add(mul(Q(J[0]), r), Q(J[1])), r), Q(J[2])), r), Q(J[3])); if (!isZ(v)) continue; const b2 = add(Q(J[1]), mul(Q(J[0]), r)), c2 = add(Q(J[2]), mul(b2, r)), out = [S(r)]; roots2(Q(J[0]), b2, c2).forEach((y) => { if (!(y.r === 1n && same(y.p, r))) out.push(y); }); return out.sort((x1, y1) => sNum(x1) - sNum(y1)); } }
    return ns.filter((x, i) => !i || Math.abs(x - ns[i - 1]) > 1e-9).map((x) => ({ ap: x }));
  };

  /* ---------- 식 읽기 (직접 만든 해석기) ---------- */
  const bad = (m) => { const e = new Error(m); e.easy = true; throw e; };
  const NAME = { '+': '+', '-': '−', '*': '×', '/': '나누기(/)' };
  const lex = (src) => {
    const T = []; let i = 0; const str = String(src).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248));
    while (i < str.length) {
      const c = str[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) { let j = i; while (j < str.length && /[0-9.]/.test(str[j])) j++; const t = str.slice(i, j); if (!/^(\d+(\.\d+)?|\.\d+)$/.test(t)) bad(`<b>${t}</b>의 소수점을 다시 확인해 주세요.`); const [a, b = ''] = t.split('.'); if (a.length > 6 || b.length > 4) bad('수가 너무 길어요. 여섯 자리까지의 수와 소수점 아래 넷째 자리까지만 넣어 주세요.'); T.push({ t: 'n', v: Q(BigInt((a || '0') + b), 10n ** BigInt(b.length)), x: t }); i = j; continue; }
      if (/[xXｘ𝑥]/.test(c)) T.push({ t: 'x' }); else if (/[yYｙ𝑦]/.test(c)) T.push({ t: 'y' });
      else if (c === '²') T.push({ t: 'p', v: 2 }); else if (c === '³') T.push({ t: 'p', v: 3 });
      else if (c === '^') { const m = /^\^\s*\(?\s*(\d+)\s*\)?/.exec(str.slice(i)); if (!m) bad('^ 뒤에는 지수가 있어야 해요. 예: x^2'); if (+m[1] > 6) bad('지수가 너무 커요. 이 판에서는 이차함수까지만 그려요.'); T.push({ t: 'p', v: +m[1] }); i += m[0].length; continue; }
      else if (/[+＋]/.test(c)) T.push({ t: '+' }); else if (/[-−–—－]/.test(c)) T.push({ t: '-' }); else if (/[*×·∙⋅]/.test(c)) T.push({ t: '*' }); else if (/[/÷／∕]/.test(c)) T.push({ t: '/' });
      else if (/[([{（]/.test(c)) T.push({ t: '(' }); else if (/[)\]}）]/.test(c)) T.push({ t: ')' }); else if (/[=＝]/.test(c)) T.push({ t: '=' });
      else if (/[<>≤≥≠]/.test(c)) bad('부등호가 들어 있어요. 이 판에서는 등호(=)가 있는 식만 그려요.');
      else if (/[√|]/.test(c)) bad(`이 판에서는 <b>${c}</b> 기호가 들어간 식은 그리지 않아요. 수와 x, y로 된 식을 넣어 주세요.`);
      else if (/[a-zA-Z]/.test(c)) bad(`<b>${c}</b>라는 글자가 있어요. 문자는 x와 y만 쓸 수 있어요. a, b 같은 문자는 꼴 고르기 버튼을 누른 뒤 슬라이더로 바꿔요.`);
      else bad(`<b>${c.replace(/[<&]/g, '')}</b>는 읽을 수 없는 글자예요. 수, x, y와 +, −, ×, /, ( ), = 만 써 주세요.`);
      i++;
    }
    return T;
  };
  /* 다항식: { 'i,j': 분수 }  (x의 지수 i, y의 지수 j) */
  const pAdd = (a, b, k = ONE) => { const o = { ...a }; for (const e in b) { const v = add(o[e] || Z, mul(b[e], k)); if (isZ(v)) delete o[e]; else o[e] = v; } return o; };
  const pMul = (a, b) => { let o = {}; for (const e in a) for (const f in b) { const [i, j] = e.split(',').map(Number), [k, l] = f.split(',').map(Number); if (i + k > 8 || j + l > 8) bad('차수가 너무 높은 식이에요. 이차함수까지만 넣어 주세요.'); o = pAdd(o, { [(i + k) + ',' + (j + l)]: mul(a[e], b[f]) }); } return o; };
  const cst = (v) => (isZ(v) ? {} : { '0,0': v }), isC = (p) => Object.keys(p).every((k) => k === '0,0');
  const parseSide = (T, flag) => {
    let i = 0; const pk = () => (T[i] ? T[i].t : null);
    const R = (n, d) => ({ n, d }), one = () => cst(ONE);
    const atom = () => {
      const t = T[i]; if (!t) bad(i ? `식이 <b>${NAME[T[i - 1].t] || ''}</b> 기호로 끝났어요. 뒤에 올 수나 문자를 넣어 주세요.` : '빈 곳이 있어요.');
      if (t.t === 'n') { i++; return R(cst(t.v), one()); } if (t.t === 'x') { i++; return R({ '1,0': ONE }, one()); } if (t.t === 'y') { i++; return R({ '0,1': ONE }, one()); }
      if (t.t === '(') { i++; if (pk() === ')') bad('괄호 안이 비어 있어요.'); const v = sum(); if (pk() !== ')') bad('괄호를 닫지 않았어요. <b>)</b>를 넣어 주세요.'); i++; return v; }
      if (t.t === ')') bad(i && T[i - 1].t !== '(' && NAME[T[i - 1].t] ? `괄호가 <b>${NAME[T[i - 1].t]}</b> 기호로 끝났어요.` : '여는 괄호 <b>(</b>가 모자라요.');
      if (t.t === 'p') bad('제곱할 것이 앞에 없어요. x² 처럼 문자 뒤에 써 주세요.');
      if (i && T[i - 1].t === '(') bad(`괄호 안이 <b>${NAME[t.t]}</b> 기호로 시작했어요. 앞에 올 수나 문자를 넣어 주세요.`);
      bad(i ? `<b>${NAME[T[i - 1].t] || ''}</b> 와 <b>${NAME[t.t]}</b> 기호가 잇달아 나왔어요. 사이에 수나 문자를 넣어 주세요.` : `식이 <b>${NAME[t.t]}</b> 기호로 시작했어요.`);
    };
    const pow = () => { let v = atom(); while (pk() === 'p') { const k = T[i].v; i++; let n = one(), d = one(); for (let c = 0; c < k; c++) { n = pMul(n, v.n); d = pMul(d, v.d); } v = R(n, d); } return v; };
    const un = () => { if (pk() === '-') { i++; const v = un(); return R(pAdd({}, v.n, Q(-1)), v.d); } if (pk() === '+' && i === 0) { i++; return un(); } return pow(); };
    const term = () => {
      let v = un();
      for (;;) {
        const t = pk(), pv = T[i - 1];
        if (t === '*') { i++; const w = un(); v = R(pMul(v.n, w.n), pMul(v.d, w.d)); }
        else if (t === '/') { i++; const w = un(); if (!Object.keys(w.n).length) bad('0으로는 나눌 수 없어요. 분모를 다시 확인해 주세요.'); if (!isC(w.n)) flag.dx = true; if (T[i] && 'xy('.includes(T[i].t) && T[i - 1].t === 'n') flag.note = true; v = R(pMul(v.n, w.d), pMul(v.d, w.n)); }
        else if (t === 'x' || t === 'y' || t === '(') { const w = pow(); v = R(pMul(v.n, w.n), pMul(v.d, w.d)); }
        else if (t === 'n') { if (pv.t === 'x' || pv.t === 'y') bad(`${pv.t} 바로 뒤에 수 ${T[i].x}가 있어요. 제곱이면 <b>²</b> 글쇠를 누르고, 곱이면 <b>${T[i].x}${pv.t}</b>처럼 수를 앞에 써 주세요.`); bad(`수 ${T[i].x} 앞에 기호가 빠졌어요. +, −, × 가운데 하나를 넣어 주세요.`); }
        else return v;
      }
    };
    const sum = () => { let v = term(); while (pk() === '+' || pk() === '-') { const m = pk() === '-'; i++; const w = term(); v = R(pAdd(pMul(v.n, w.d), pMul(w.n, v.d), m ? Q(-1) : ONE), pMul(v.d, w.d)); } return v; };
    const v = sum(); if (i < T.length) bad(pk() === ')' ? '닫는 괄호 <b>)</b>가 하나 더 있어요. 여는 괄호와 짝을 맞춰 주세요.' : '식을 끝까지 읽지 못했어요. 기호를 다시 확인해 주세요.'); return v;
  };
  /* 식 → { form, p, note, gen } */
  const parse = (src) => {
    const T = lex(src); if (!T.length) bad('식을 먼저 넣어 주세요. 예: y = 2x − 1');
    const eq = T.map((t, i) => (t.t === '=' ? i : -1)).filter((i) => i >= 0), flag = {}; let L, Rr, auto = false;
    if (eq.length > 1) bad('등호(=)가 두 개 이상 있어요. 식 하나에 등호는 하나만 써요.');
    if (!eq.length) { if (T.some((t) => t.t === 'y')) bad('등호(=)가 없어요. 예: 2x + 3y = 6'); auto = true; L = [{ t: 'y' }]; Rr = T; } else { L = T.slice(0, eq[0]); Rr = T.slice(eq[0] + 1); }
    if (!L.length) bad('등호(=)의 왼쪽이 비어 있어요. y = 처럼 써 주세요.'); if (!Rr.length) bad('등호(=)의 오른쪽이 비어 있어요. 뒤에 식을 이어서 써 주세요.');
    const a = parseSide(L, flag), b = parseSide(Rr, flag), P = pAdd(pMul(a.n, b.d), pMul(b.n, a.d), Q(-1)), K = Object.keys(P), g = (k) => P[k] || Z;
    if (!T.some((t) => t.t === 'x' || t.t === 'y')) bad('x나 y가 없어요. 수만 있는 식은 그래프로 그릴 수 없어요.');
    if (!K.length) bad('양쪽이 똑같아서 언제나 참인 식이에요. 그래프 하나로 그릴 수 없어요.');
    const xy = g('1,1');
    if (!isZ(xy)) { if (K.every((k) => k === '1,1' || k === '0,0') && K.length === 2) return { form: 'inv', p: { a: neg(div(g('0,0'), xy)) }, auto, gen: !(L.length === 1 && L[0].t === 'y'), note: flag.note }; bad(flag.dx ? '분모에 x가 있는 식은 <b>y = 6/x</b> 꼴(반비례)만 그릴 수 있어요.' : 'x와 y를 곱한 항이 있는 식은 <b>xy = 6</b> 꼴만 그릴 수 있어요.'); }
    if (flag.dx) bad('분모에 문자가 있는 식은 <b>y = 6/x</b> 꼴(반비례)만 그릴 수 있어요.');
    if (K.some((k) => +k.split(',')[1] >= 2)) bad('y를 제곱한 식은 여기에서 그리지 않아요. y는 한 번만 곱해진 식을 넣어 주세요.');
    if (K.some((k) => +k.split(',')[1] === 1 && +k.split(',')[0] >= 1)) bad('x와 y를 곱한 항이 있는 식은 <b>xy = 6</b> 꼴만 그릴 수 있어요.');
    if (K.some((k) => +k.split(',')[0] >= 3)) bad('x를 세 번 이상 곱한 식이에요. 이 판에서는 이차함수까지만 그려요.');
    const x2 = g('2,0'), x1 = g('1,0'), c0 = g('0,0'), y1 = g('0,1'), meta = { auto, gen: !(L.length === 1 && L[0].t === 'y'), note: flag.note };
    if (isZ(y1)) { if (!isZ(x2)) bad('y가 없는 이차식이에요. <b>y = </b> 을 붙이면 이차함수의 그래프를 그릴 수 있어요.'); if (isZ(x1)) bad('정리하면 x와 y가 모두 없어져요. 맞는 x, y가 없는 식이에요.'); return { form: 'ver', p: { p: neg(div(c0, x1)) }, ...meta, gen: false }; }
    const k = (v) => neg(div(v, y1));
    if (!isZ(x2)) { const A = k(x2), B = k(x1), C = k(c0); if (isZ(B) && isZ(C)) return { form: 'q0', p: { a: A }, ...meta }; const sq = T.some((t, i) => t.t === 'p' && i && T[i - 1].t === ')'); return { form: sq ? 'qp' : 'qs', p: sq ? toQp(A, B, C) : { a: A, b: B, c: C }, ...meta }; }
    const m = k(x1), n = k(c0); return isZ(m) ? { form: 'hor', p: { q: n }, ...meta } : isZ(n) ? { form: 'prop', p: { a: m }, ...meta } : { form: 'line', p: { a: m, b: n }, ...meta };
  };
  const toQp = (a, b, c) => { const p = neg(div(b, mul(Q(2), a))); return { a, p, q: sub(c, mul(a, mul(p, p))) }; };
  const toQs = (a, p, q) => ({ a, b: neg(mul(Q(2), mul(a, p))), c: add(mul(a, mul(p, p)), q) });
  /* 꼴 → 계산용 모양 */
  const obj = (f, p) => f === 'inv' ? { k: 'inv', v: p.a } : f === 'ver' ? { k: 'ver', v: p.p } : f === 'q0' ? { k: 'quad', a: p.a, b: Z, c: Z } : f === 'qs' ? { k: 'quad', a: p.a, b: p.b, c: p.c } : f === 'qp' ? { k: 'quad', ...toQs(p.a, p.p, p.q) } : { k: 'line', a: Z, b: p.a || Z, c: f === 'hor' ? p.q : p.b || Z };
  const at = (o, x) => o.k === 'inv' ? sMul(S(o.v), sInv(x)) : sAdd(sAdd(sMul(S(o.a), sMul(x, x)), sMul(S(o.b), x)), S(o.c));
  const atN = (o, x) => o.k === 'inv' ? num(o.v) / x : (num(o.a) * x + num(o.b)) * x + num(o.c);
  /* 두 그래프의 교점: { same, none, pts: [[x, y]] } */
  const meet = (A, B) => {
    if (A.k === 'ver' && B.k === 'ver') return same(A.v, B.v) ? { same: true, pts: [] } : { pts: [] };
    if (A.k === 'ver') return meet(B, A);
    if (B.k === 'ver') return A.k === 'inv' && isZ(B.v) ? { pts: [] } : { pts: [[S(B.v), at(A, S(B.v))]] };
    if (A.k === 'inv' && B.k === 'inv') return same(A.v, B.v) ? { same: true, pts: [] } : { pts: [] };
    if (A.k === 'inv') return meet(B, A);
    const xs = B.k === 'inv' ? roots3(A.a, A.b, A.c, neg(B.v)) : (() => { const a = sub(A.a, B.a), b = sub(A.b, B.b), c = sub(A.c, B.c); return isZ(a) && isZ(b) && isZ(c) ? null : roots2(a, b, c); })();
    if (!xs) return { same: true, pts: [] };
    return { pts: xs.map((x) => [x, x.ap != null ? { ap: B.k === 'inv' ? num(B.v) / x.ap : atN(A, x.ap) } : at(B.k === 'inv' ? B : A.k === 'line' ? A : B, x)]) };
  };

  /* ---------- 수와 식을 화면에 쓰기 ---------- */
  const okDec = (v) => 1000n % v.d === 0n;
  const qH = (v, dec) => { if (v.d === 1n) return M.minus(v.n); if (dec && okDec(v)) return M.minus(String(num(v))); return (v.n < 0n ? '−' : '') + M.fr(String(abs(v.n)), String(v.d)); };
  const ap = (v, k = 2) => { const t = +v.toFixed(k); return M.minus(Object.is(t, -0) ? 0 : t); };
  const big = (v) => abs(v.n) > 9999n || v.d > 9999n;
  const sH = (v, dec, both) => {
    if (v.ap != null) return '≈ ' + ap(v.ap); if (v.r === 1n) return big(v.p) ? '≈ ' + ap(num(v.p)) : qH(v.p, dec); if (v.r > 9999n || big(v.p) || big(v.q)) return '≈ ' + ap(sNum(v));
    const D = v.p.d * v.q.d / gcd(v.p.d, v.q.d), P = v.p.n * (D / v.p.d), K = v.q.n * (D / v.q.d), rad = M.r(String(v.r), abs(K) === 1n ? '' : String(abs(K)));
    const top = P === 0n ? rad : M.minus(P) + (K < 0n ? ' − ' : ' + ') + rad, out = P === 0n ? (K < 0n ? '−' : '') + (D === 1n ? top : M.fr(top, String(D))) : D === 1n ? top : M.fr(top, String(D));
    return out + (both ? ' (≈ ' + ap(sNum(v)) + ')' : '');
  };
  const terms = (L, dec) => { let o = ''; L.forEach(([c, v]) => { if (isZ(c)) return; const a = { n: abs(c.n), d: c.d }, t = (v && same(a, ONE) ? '' : qH(a, dec)) + v; o += o ? (c.n < 0n ? ' − ' : ' + ') + t : (c.n < 0n ? '−' : '') + t; }); return o || '0'; };
  const X = '<i>x</i>', X2 = '<i>x</i><sup>2</sup>', Y = '<i>y</i> = ';
  const eqH = (f, p, dec) => {
    if (f === 'ver') return '<i>x</i> = ' + qH(p.p, dec); if (f === 'hor') return Y + qH(p.q, dec);
    if (f === 'inv') return p.a.d === 1n ? Y + (p.a.n < 0n ? '−' : '') + M.fr(String(abs(p.a.n)), X) : dec && okDec(p.a) ? Y + (p.a.n < 0n ? '−' : '') + M.fr(String(Math.abs(num(p.a))), X) : Y + (p.a.n < 0n ? '−' : '') + M.fr(String(abs(p.a.n)), String(p.a.d) + X);
    if (f === 'qp') { const sq = isZ(p.p) ? X2 : '(' + X + (p.p.n < 0n ? ' + ' : ' − ') + qH({ n: abs(p.p.n), d: p.p.d }, dec) + ')<sup>2</sup>'; return Y + terms([[p.a, sq], [p.q, '']], dec); }
    return Y + (f === 'q0' ? terms([[p.a, X2]], dec) : f === 'qs' ? terms([[p.a, X2], [p.b, X], [p.c, '']], dec) : terms([[p.a, X], [p.b || Z, '']], dec));
  };
  M.lab1.graph = { Q, num, S, sNum, parse, obj, at, atN, meet, roots2, roots3, eqH, sH, toQp, toQs };

  /* ---------- 화면 ---------- */
  const COL = ['#1565d8', '#d92d3f', '#0b8457', '#7a35d6', '#c25a00'], DASH = [null, '13 7', '2 8', '18 6 3 6', '30 7'], CN = ['파랑 실선', '빨강 끊은 선', '초록 점선', '보라 섞은 선', '주황 긴 끊은 선'];
  const FORMS = [['prop', '정비례', Y + '<i>a</i>' + X, { a: 2 }], ['line', '일차함수', Y + '<i>a</i>' + X + ' + <i>b</i>', { a: 2, b: -1 }], ['inv', '반비례', Y + M.fr('<i>a</i>', X), { a: 6 }], ['q0', '이차함수', Y + '<i>a</i>' + X2, { a: 1 }], ['qp', '이차함수', Y + '<i>a</i>(' + X + ' − <i>p</i>)<sup>2</sup> + <i>q</i>', { a: 1, p: 2, q: -3 }], ['qs', '이차함수', Y + '<i>a</i>' + X2 + ' + <i>b</i>' + X + ' + <i>c</i>', { a: 1, b: -4, c: 3 }]];
  const KEYS = { prop: ['a'], line: ['a', 'b'], inv: ['a'], q0: ['a'], qp: ['a', 'p', 'q'], qs: ['a', 'b', 'c'], hor: ['q'], ver: ['p'] };
  const EX = [
    ['두 직선이 만나는 점', ['x + y = 5', '2x - y = 1'], ['cross'], '두 일차방정식을 모두 참이 되게 하는 x, y가 교점의 좌표예요. 슬라이더로 한 직선을 움직이면 해는 어떻게 바뀔까요?'],
    ['평행한 두 직선', ['y = 2x + 3', 'y = 2x - 2'], ['slope', 'inter', 'cross'], '기울기는 같고 y절편이 다른 두 직선이에요. b만 바꾸면 만날까요? a를 조금만 바꾸면 어떻게 될까요?'],
    ['포물선 옮기기', ['y = x^2', 'y = (x - 3)^2 - 2'], ['vertex'], 'p를 바꾸면 x축의 방향으로, q를 바꾸면 y축의 방향으로 움직여요. 폭은 변하나요?'],
    ['이차함수와 직선', ['y = x^2 - 2', 'y = x + 1'], ['cross', 'vertex'], '교점의 좌표에 √가 나와요. 직선을 아래로 내리면 교점은 몇 개가 될까요?'],
    ['정비례와 반비례', ['y = 6/x', 'y = 2/3x'], ['cross'], '두 그래프가 만나는 두 점을 견주어 보세요. 원점을 가운데에 두고 어떤 자리에 있나요?']];
  M.addCss('lab1g', `
    .lg-wrap { display: grid; grid-template-columns: minmax(0, 1.62fr) minmax(330px, 1fr); grid-template-areas: "b a" "b c"; grid-template-rows: auto 1fr; gap: 14px 18px; align-items: start; } .lg-wrap > * { min-width: 0; } .lg-in { grid-area: a; } .lg-b { grid-area: b; } .lg-c { grid-area: c; }
    .lg-in form { display: flex; gap: 8px; } .lg-in input { flex: 1; min-width: 0; font: inherit; font-size: 1.5rem; font-weight: 700; color: #10243a; padding: 8px 16px; min-height: 54px; border: 2px solid #8cc4ea; border-radius: 14px; background: #fff; box-shadow: inset 0 2px 5px rgba(18, 60, 100, .12); } .lg-in input:focus { outline: 3px solid #9fd1ff; }
    .lg-in .btn.primary { min-height: 54px; white-space: nowrap; }
    .lg-pre { min-height: 46px; display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; font-size: 1.25rem; padding: 4px 6px; }
    .lg-keys { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px; } .lg-keys button { height: 46px; border: 0; border-radius: 11px; font: inherit; font-size: 1.2rem; font-weight: 700; color: #123a5c; background: linear-gradient(180deg, #fff, #e6f2fb); box-shadow: 0 3px 0 #a9cbe4, 0 4px 8px rgba(18, 70, 120, .14); cursor: pointer; padding: 0; } .lg-keys button:active { transform: translateY(3px); box-shadow: 0 0 0 #a9cbe4; } .lg-keys .k2 { background: linear-gradient(180deg, #e3f2ff, #c4e2fa); } .lg-keys .fr { font-size: .8em; } .lg-keys .w { font-size: .95rem; }
    .lg-forms { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; align-items: stretch; } .lg-forms > b { align-self: center; color: #0a63b8; } .lg-forms button { min-height: 52px; border: 1px solid #a9d3f0; border-radius: 14px; background: #fff; box-shadow: 0 3px 0 #a9d0ec; font: inherit; padding: 5px 14px; cursor: pointer; color: #10243a; display: grid; justify-items: center; align-content: center; font-weight: 700; } .lg-forms button small { color: #0a63b8; font-size: .88rem; } .lg-forms button:active { transform: translateY(3px); box-shadow: none; } .lg-forms .fr { font-size: .78em; }
    .lg-lb { position: absolute; left: 0; top: 0; white-space: nowrap; font-size: 16px; font-weight: 800; background: rgba(255, 255, 255, .93); border-radius: 8px; padding: 1px 7px; pointer-events: none; line-height: 1.35; border: 1px solid rgba(80, 120, 160, .25); } .lg-lb .fr { font-size: 1em; }
    .lg-zoom { position: absolute; right: 10px; top: 10px; display: grid; gap: 7px; } .lg-zoom button { width: 46px; height: 46px; border-radius: 13px; border: 1px solid #a9d3f0; background: rgba(255, 255, 255, .95); box-shadow: 0 3px 0 #a9d0ec; font: inherit; font-size: 1.4rem; font-weight: 800; color: #0a63b8; cursor: pointer; padding: 0; line-height: 1; } .lg-zoom .w { font-size: .86rem; }
    .lg-it { display: grid; grid-template-columns: 56px minmax(0, 1fr) 46px 46px; align-items: center; border: 2px solid #d2e5f3; border-radius: 14px; background: #fff; margin-bottom: 7px; min-height: 54px; } .lg-it.on { border-color: var(--c); box-shadow: 0 3px 10px rgba(20, 80, 140, .16); } .lg-it button { border: 0; background: none; font: inherit; cursor: pointer; min-height: 46px; color: #33506d; padding: 0; } .lg-it .f { text-align: left; font-size: 1.25rem; font-weight: 700; color: var(--c); overflow-x: auto; } .lg-it .f small { display: block; color: var(--sub); font-size: .86rem; font-weight: 600; } .lg-it .fr { font-size: .8em; } .lg-it.off .f, .lg-it.off svg { opacity: .35; }
    .lg-sl { display: grid; gap: 9px; } .lg-facts { line-height: 1.85; font-size: 1.06rem; word-break: keep-all; } .lg-facts .fr { font-size: .8em; }
    .lg-tri { position: absolute; }
    @media (max-width: 940px) { .lg-wrap { grid-template-columns: minmax(0, 1fr); grid-template-areas: "a" "b" "c"; grid-template-rows: none; } }
    @media (max-width: 640px) { .lg-zoom { position: static; grid-template-columns: repeat(3, 1fr); padding: 8px; border-top: 1px solid #d3e4f0; } .lg-zoom button { width: 100%; } .lg-in input { font-size: 1.25rem; } .lg-forms button { padding: 5px 10px; flex: 1 1 40%; } .lg-forms > b { width: 100%; } }`);

  M.pages['lab-graph'] = { title: '그래프 그리기 판', badge: '실험실', desc: '식을 넣으면 그래프가 나와요. 슬라이더로 식을 바꾸고, 점을 끌어 좌표를 읽어 보세요.', mount(stage) {
    const DB = M.lab1.LS('jm-lab-graph'), saved = DB.get(null);
    const st = { g: [], sel: 0, opt: { inter: true, vertex: true, slope: false, cross: true, point: true }, fine: false, run: 2, px: Q(1), goal: null }; let view = { cx: 0, cy: 0, s: 40 }, stopT = null, plane, dead = false;
    const LAB = { inter: '절편', vertex: '꼭짓점과 축', slope: '기울기 삼각형', cross: '교점', point: '점 끌기' };
    const cur = () => st.g[st.sel] || null, ob = (g) => obj(g.form, g.p), sv = (v) => String(v.n) + '/' + String(v.d);
    const save = () => { if (st.goal) return; DB.set({ g: st.g.map((g) => ({ f: g.form, p: Object.fromEntries(Object.entries(g.p).map(([k, v]) => [k, sv(v)])), dec: g.dec, on: g.on, c: g.c, src: g.src })), sel: st.sel, opt: st.opt }); };
    const flt = (o) => (o.k === 'ver' || o.k === 'inv' ? [num(o.v)] : [num(o.a), num(o.b), num(o.c)]);
    const mk = (form, p, more = {}) => { const used = st.g.map((g) => g.c); return { form, p, dec: false, on: true, c: [0, 1, 2, 3, 4].find((c) => !used.includes(c)) ?? 0, src: '', ...more }; };
    /* 식 넣는 곳 */
    const inp = h('input', { type: 'text', 'aria-label': '그래프로 그릴 식', placeholder: 'y = 2x − 1', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: 60 }), pre = h('div', { class: 'lg-pre', 'aria-live': 'polite' }), say = h('div', { class: 'l1-say', 'aria-live': 'polite' });
    const hint = () => { pre.className = 'lg-pre'; if (!inp.value.trim()) { pre.innerHTML = '<span class="l1-small">예: y = −3x² , y = 6/x , x = 3 , 2x + 3y = 6</span>'; return; } try { const r = parse(inp.value); pre.innerHTML = '<span class="l1-small">이렇게 읽었어요</span> <b>' + eqH(r.form, r.p) + '</b>' + (r.note ? '<span class="l1-small">분모에 x까지 넣으려면 1/(2x)처럼 괄호를 써요.</span>' : ''); } catch (e) { pre.innerHTML = '<span class="l1-small">식을 쓰는 중이에요</span>'; } };
    const submit = () => { try { const r = parse(inp.value); if (st.goal) endGoal(); if (st.g.length >= 5) { fail('그래프는 다섯 개까지 겹칠 수 있어요. 목록에서 하나를 지우고 넣어 주세요.'); return; } st.g.push(mk(r.form, r.p, { src: r.gen ? inp.value.trim() : '' })); st.sel = st.g.length - 1; inp.value = ''; hint(); say.innerHTML = r.auto ? '앞에 <b>y =</b> 이 없어서 붙여서 그렸어요.' : '그래프를 그렸어요. 오른쪽 슬라이더로 식을 바꿔 보세요.'; list(); all(true); } catch (e) { if (!e.easy) console.error(e); fail(e.easy ? e.message : '식을 읽지 못했어요. 기호를 다시 확인해 주세요.'); } };
    const fail = (m) => { pre.className = 'l1-err'; pre.innerHTML = m; M.shake(pre); };
    inp.addEventListener('input', hint);
    const ins = (t, back = 0) => { const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a; if (inp.value.length - (b - a) + t.length > 60) return; inp.setRangeText(t, a, b, 'end'); const c = a + t.length - back; inp.setSelectionRange(c, c); hint(); };
    const mv = (d) => { const c = Math.max(0, Math.min(inp.value.length, (inp.selectionStart ?? 0) + d)); inp.setSelectionRange(c, c); };
    const key = (l, f, cls = '', al) => { const b = h('button', { type: 'button', class: cls, html: l, 'aria-label': al || null, onclick: f }); b.addEventListener('pointerdown', (e) => e.preventDefault()); return b; };
    const nk = (c, t = c) => key(c, () => ins(t)), k2 = (c, t, al) => key(c, () => ins(t), 'k2', al);
    const keys = h('div', { class: 'lg-keys', role: 'group', 'aria-label': '식 글쇠' }, k2('<i>x</i>', 'x', '엑스'), k2('<i>y</i>', 'y', '와이'), k2('=', ' = '), nk('1'), nk('2'), nk('3'), nk('4'), nk('5'), k2('+', ' + '), k2('−', '−', '빼기'), key(M.fr('□', '□'), () => ins('()/()', 4), 'k2', '분수'), k2('□²', '²', '제곱'),
      k2('(', '('), k2(')', ')'), nk('.'), nk('6'), nk('7'), nk('8'), nk('9'), nk('0'), key('◀', () => mv(-1), 'w', '커서 왼쪽으로'), key('▶', () => mv(1), 'w', '커서 오른쪽으로'), key('⌫', () => { const a = inp.selectionStart, b = inp.selectionEnd; if (a !== b) inp.setRangeText('', a, b, 'end'); else if (a) inp.setRangeText('', a - 1, a, 'end'); hint(); }, 'w', '한 글자 지우기'), key('비움', () => { inp.value = ''; hint(); }, 'w'));
    /* 꼴 고르기 */
    const forms = h('div', { class: 'lg-forms' }, h('b', null, '꼴 고르기'), FORMS.map(([f, n, e, d]) => h('button', { type: 'button', onclick: () => { if (st.goal) endGoal(); if (st.g.length >= 5) return fail('그래프는 다섯 개까지 겹칠 수 있어요. 목록에서 하나를 지우고 넣어 주세요.'); st.g.push(mk(f, Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Q(v)])))); st.sel = st.g.length - 1; list(); all(true); } }, h('small', null, n), h('span', { html: e }))));
    /* 좌표평면 */
    const paper = h('div', { class: 'l1-paper' }), side = h('div', { class: 'l1-side lg-c' }), lb = h('div', { class: 'lg-lbs', 'aria-hidden': 'true' }); let gGrid, gGoal, gCur, gMark, gPt, hd;
    const PX = (x) => plane.w / 2 + (x - view.cx) * view.s, PY = (y) => plane.h / 2 - (y - view.cy) * view.s, IX = (px) => view.cx + (px - plane.w / 2) / view.s, IY = (py) => view.cy - (py - plane.h / 2) / view.s;
    const grid = () => {
      M.clear(gGrid); const W = plane.w, H = plane.h; let u = 1; const c = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500]; u = c.find((x) => x * view.s >= 33) || 1000; const lu = c.find((x) => x * view.s >= 33 && Math.abs(x / u - Math.round(x / u)) < 1e-9) || u;
      let d = ''; for (let i = Math.ceil(IX(0) / u); i * u <= IX(W); i++) d += `M${PX(i * u).toFixed(1)},0V${H}`; for (let i = Math.ceil(IY(H) / u); i * u <= IY(0); i++) d += `M0,${PY(i * u).toFixed(1)}H${W}`;
      const x0 = PX(0), y0 = PY(0); gGrid.append(s('path', { d, stroke: '#cbdae5', 'stroke-width': 1.1, fill: 'none' }));
      gGrid.append(s('path', { d: `M0,${y0}H${W - 8}M${x0},${H}V8`, stroke: '#1d3a5c', 'stroke-width': 2.8, fill: 'none' }), s('path', { d: `M${W - 1},${y0}l-14,-6.5v13ZM${x0},1l-6.5,14h13Z`, fill: '#1d3a5c' }));
      const T = (x, y, t, a = 'middle', o = {}) => s('text', { x, y, 'text-anchor': a, 'font-size': 16.5, 'font-weight': 700, fill: '#16304e', stroke: '#fff', 'stroke-width': 4.5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', text: t, ...o });
      const ty = Math.max(16, Math.min(H - 7, y0 + 19)), tx = Math.max(30, Math.min(W - 6, x0 - 8)); const dg = lu < 1 ? 1 : 0;
      for (let i = Math.ceil(IX(8) / lu); i * lu <= IX(W - 26); i++) if (i) gGrid.append(T(PX(i * lu), ty, M.minus((i * lu).toFixed(dg)))); for (let i = Math.ceil(IY(H - 10) / lu); i * lu <= IY(26); i++) if (i) gGrid.append(T(tx, PY(i * lu) + 5, M.minus((i * lu).toFixed(dg)), 'end'));
      const inX = x0 > 0 && x0 < W, inY = y0 > 0 && y0 < H, AX = { 'font-size': 20, 'font-weight': 800, 'font-style': 'italic', fill: '#22394f' }; if (inX && inY) gGrid.append(T(x0 - 8, y0 + 19, 'O', 'end', { 'font-style': 'italic', 'font-weight': 700 })); if (inY) gGrid.append(T(W - 8, y0 - 11, 'x', 'end', AX)); if (inX) gGrid.append(T(x0 + 13, 20, 'y', 'start', AX));
    };
    const pathOf = (k, f) => { const W = plane.w, H = plane.h; if (k === 'ver') return `M${PX(f[0]).toFixed(2)},-5V${H + 5}`; const y = k === 'inv' ? (x) => f[0] / x : (x) => (f[0] * x + f[1]) * x + f[2]; if (k === 'line') return `M-5,${PY(y(IX(-5))).toFixed(2)}L${W + 5},${PY(y(IX(W + 5))).toFixed(2)}`;
      let d = '', pen = false, last = null; for (let px = -4; px <= W + 4; px += 1.5) { const x = IX(px); if (k === 'inv' && (Math.abs(x) < 1e-9 || (last != null && last * x < 0))) { pen = false; } last = x; const py = PY(y(x)); if (!isFinite(py) || py < -H * 2 || py > H * 3) { pen = false; continue; } d += (pen ? 'L' : 'M') + px.toFixed(1) + ',' + py.toFixed(2); pen = true; } return d; };
    const curves = () => {
      M.clear(gCur); M.clear(gGoal); if (st.goal) gGoal.append(s('path', { d: pathOf(st.goal.o.k, flt(st.goal.o)), fill: 'none', stroke: '#ffcf3f', 'stroke-width': 13, opacity: .62, 'stroke-linecap': 'round' }));
      st.g.forEach((g, i) => { if (!g.on) return; const o = ob(g), d = pathOf(o.k, g.f || flt(o)); g.el = s('path', { d, fill: 'none', stroke: COL[g.c], 'stroke-width': i === st.sel ? 5.4 : 4.4, 'stroke-dasharray': st.goal ? null : DASH[g.c], 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); if (i === st.sel) gCur.append(s('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 10.5, opacity: .9 })); gCur.append(g.el); });
    };
    let boxes = [];
    const label = (x, y, html, c, pri) => { const px = PX(x), py = PY(y); if (px < 0 || py < 0 || px > plane.w || py > plane.h) return; if (boxes.some((b) => b.html === html && Math.hypot(b.px - px, b.py - py) < 2)) return;
      const e = h('div', { class: 'lg-lb', html, style: { color: c } }); lb.append(e); const w = e.offsetWidth, hh = e.offsetHeight; let best = null, bs = 1e9; for (const [dx, dy] of [[12, -hh - 8], [-w - 12, -hh - 8], [12, 9], [-w - 12, 9], [-w / 2, -hh - 16], [-w / 2, 18], [26, -hh / 2], [-w - 26, -hh / 2], [20, -hh * 2 - 12], [-w - 20, -hh * 2 - 12], [20, hh + 14], [-w - 20, hh + 14]]) { const L = Math.max(3, Math.min(plane.w - w - 3, px + dx)), T = Math.max(3, Math.min(plane.h - hh - 3, py + dy)); let sc = 0; if (plane.w > 560 && L + w > plane.w - 62 && T < 176) sc += 400; for (const b of boxes) { const ox = Math.min(L + w, b.L + b.w) - Math.max(L, b.L), oy = Math.min(T + hh, b.T + b.h) - Math.max(T, b.T); if (ox > -2 && oy > -2) sc += 300 + ox * oy; if (b.px > L - 5 && b.px < L + w + 5 && b.py > T - 5 && b.py < T + hh + 5) sc += 120; } if (px > L && px < L + w && py > T && py < T + hh) sc += 500; if (sc < bs) { bs = sc; best = { L, T }; } if (!sc) break; }
      e.style.transform = `translate(${best.L}px,${best.T}px)`; boxes.push({ ...best, w, h: hh, px, py, html }); };
    const dot = (x, y, c, r = 7) => gMark.append(s('circle', { cx: PX(x), cy: PY(y), r, fill: c, stroke: '#fff', 'stroke-width': 2.5, 'data-d3': 1 }));
    const near0 = (v, k) => v > -k && v < k;
    const yAt = (o, x) => at(o, S(x)).p;
    const marks = () => {
      M.clear(gMark); M.clear(lb); boxes = [{ L: PX(0) + 6, T: 0, w: 22, h: 26, px: -99, py: -99 }, { L: plane.w - 26, T: PY(0) - 30, w: 26, h: 24, px: -99, py: -99 }]; const g = cur(), o = g && g.on ? ob(g) : null, F = [], dec = st.g.some((x) => x.dec);
      const pt = (x, y) => '(' + sH(x, dec) + ', ' + sH(y, dec) + ')', put = (x, y, c, pre2 = '') => { const X1 = sNum(x), Y1 = sNum(y); dot(X1, Y1, c); label(X1, Y1, pre2 + pt(x, y), c); };
      if (o && !st.goal) {
        const c = COL[g.c]; F.push('<b style="color:' + c + '">' + eqH(g.form, g.p, g.dec) + '</b>');
        if (o.k === 'quad') { const v = toQp(o.a, o.b, o.c); F.push('꼭짓점 (' + qH(v.p, g.dec) + ', ' + qH(v.q, g.dec) + '), 축 <i>x</i> = ' + qH(v.p, g.dec), (o.a.n > 0n ? '아래로 볼록' : '위로 볼록') + '한 포물선이에요.');
          if (st.opt.vertex) { gMark.append(s('path', { d: `M${PX(num(v.p))},0V${plane.h}`, stroke: c, 'stroke-width': 2, 'stroke-dasharray': '7 6', opacity: .75 })); put(S(v.p), S(v.q), c, '꼭짓점 '); } }
        if (o.k === 'line') F.push(isZ(o.b) ? 'x축에 평행하거나 x축과 겹치는 직선이에요. 기울기는 0이에요.' : '기울기 ' + qH(o.b, g.dec) + ', y절편 ' + qH(o.c, g.dec)); if (o.k === 'ver') F.push('y축에 평행하거나 y축과 겹치는 직선이에요. y가 x의 함수는 아니에요.'); if (o.k === 'inv') F.push('x축, y축에 가까워지지만 만나지 않는 한 쌍의 곡선이에요. x = 0일 때는 값이 없어요.');
        if (st.opt.inter) { const list0 = []; if (o.k === 'ver') list0.push([S(o.v), S(Z)]); else if (o.k !== 'inv') { list0.push([S(Z), S(o.c)]); if (!(o.k === 'line' && isZ(o.b))) roots2(o.a, o.b, o.c).forEach((x) => list0.push([x, S(Z)])); } const seen = []; list0.forEach(([x, y]) => { const kk = sNum(x) + ',' + sNum(y); if (!seen.includes(kk)) { seen.push(kk); put(x, y, c); } }); if (o.k === 'quad') { const r = roots2(o.a, o.b, o.c); F.push(r.length ? 'x축과 만나는 점의 x좌표: ' + r.map((x) => sH(x, g.dec, x.r !== 1n)).join(', ') : 'x축과 만나지 않아요.'); } else if (o.k === 'line' && !isZ(o.b)) F.push('x절편 ' + sH(roots2(o.a, o.b, o.c)[0], g.dec)); }
        if (st.opt.slope) { if (o.k === 'line') { const x1 = st.px, x2 = add(x1, Q(st.run)), y1 = yAt(o, x1), y2 = yAt(o, x2), dy = sub(y2, y1), ax = PX(num(x1)), ay = PY(num(y1)), bx = PX(num(x2)), by = PY(num(y2));
          gMark.append(s('path', { d: `M${ax},${ay}H${bx}V${by}Z`, fill: '#ffd766', opacity: .34 }), s('path', { d: `M${ax},${ay}H${bx}`, stroke: '#a45a00', 'stroke-width': 3.5 }), s('path', { d: `M${bx},${ay}V${by}`, stroke: '#0a7a72', 'stroke-width': 3.5 }));
          label(num(x1) + st.run / 2, num(y1), 'x의 증가량 ' + st.run, '#a45a00'); if (!isZ(dy)) label(num(x2), (num(y1) + num(y2)) / 2, 'y의 증가량 ' + qH(dy, dec), '#0a7a72'); F.push('기울기 = ' + M.fr('y의 증가량', 'x의 증가량') + ' = ' + M.fr(dy.d === 1n || okDec(dy) ? M.minus(num(dy)) : qH(dy), String(st.run)) + ' = ' + qH(o.b, g.dec)); } else F.push('기울기 삼각형은 일차함수의 그래프를 골랐을 때 나와요.'); }
      }
      if (st.opt.cross && !st.goal) { const V = st.g.filter((x) => x.on), C = []; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const A = ob(V[i]), B = ob(V[j]), r = meet(A, B), nm = `<b style="color:${COL[V[i].c]}">${CN[V[i].c].split(' ')[0]}</b>과 <b style="color:${COL[V[j].c]}">${CN[V[j].c].split(' ')[0]}</b>: `; r.pts.forEach(([x, y]) => put(x, y, '#22394f')); C.push(nm + (r.same ? '두 그래프가 완전히 겹쳐요.' : r.pts.length ? r.pts.map(([x, y]) => '(' + sH(x, dec, x.r !== 1n && x.ap == null) + ', ' + sH(y, dec, y.r !== 1n && y.ap == null) + ')').join(' , ') : (A.k === 'line' && B.k === 'line') || (A.k === 'ver' && B.k === 'ver') ? '평행해서 만나지 않아요.' : '만나지 않아요.')); } if (C.length) F.push('<b>교점</b><br>' + C.join('<br>')); }
      facts.innerHTML = F.length ? F.join('<br>') : st.goal ? '노란 그래프와 겹치도록 슬라이더를 움직여 보세요.' : '식을 넣거나 꼴을 골라 주세요.'; point(o, g);
    };
    const point = (o, g) => {
      M.clear(gPt); if (!o || !st.opt.point || st.goal) { hd.style.display = 'none'; return; }
      if (o.k === 'inv' && isZ(st.px)) st.px = ONE; const x = o.k === 'ver' ? o.v : st.px, y = o.k === 'ver' ? st.px : yAt(o, x), X1 = PX(num(x)), Y1 = PY(num(y)), c = '#e8590c';
      gPt.append(s('path', { d: `M${X1},${Y1}V${PY(0)}M${X1},${Y1}H${PX(0)}`, stroke: c, 'stroke-width': 2, 'stroke-dasharray': '4 5', fill: 'none' }));
      hd.style.display = ''; hd.setAttribute('cx', Math.max(12, Math.min(plane.w - 12, X1))); hd.setAttribute('cy', Math.max(12, Math.min(plane.h - 12, Y1)));
      const t = (v) => (okDec(v) ? qH(v, true) : v.d <= 20n ? qH(v) : '≈ ' + ap(num(v))); hd.setAttribute('aria-label', '그래프 위의 점. 화살표 키로 움직이기'); hd.setAttribute('aria-valuetext', `x ${ap(num(x))}, y ${ap(num(y))}`); label(num(x), num(y), 'P(' + t(x) + ', ' + t(y) + ')', c);
    };
    const movePt = (p) => {
      const g = cur(); if (!g || !g.on) return; const o = ob(g), stp = view.s < 18 ? 2 : 10; let v;
      if (o.k === 'ver') v = IY(p.y); else { let bd = 1e18; v = 0; for (let px = 6; px <= plane.w - 6; px += 1) { const x = IX(px); if (o.k === 'inv' && Math.abs(x) < 1e-6) continue; const d = (px - p.x) ** 2 + (PY(atN(o, x)) - p.y) ** 2; if (d < bd) { bd = d; v = x; } } }
      const r = Math.round(v); v = Math.abs(r - v) * view.s < 5 ? r : Math.round(v * stp) / stp; if (o.k === 'inv' && v === 0) return; if (num(st.px) === v) return; st.px = Q(Math.round(v * 10), 10); marks();
    };
    const all = (anim) => { if (!plane || !plane.w) return; if (stopT) { stopT(); stopT = null; } const J = st.g.map((g) => { const o = ob(g), to = flt(o), fr = g.f && g.fk === o.k ? g.f.slice() : to; g.fk = o.k; return { g, fr, to }; }); marks(); if (!anim || !J.some((j) => j.fr.some((v, i) => Math.abs(v - j.to[i]) > 1e-9))) { J.forEach((j) => { j.g.f = j.to; }); curves(); } else stopT = M.art.tween(230, (p) => { if (dead) return; J.forEach((j) => { j.g.f = j.fr.map((v, i) => v + (j.to[i] - v) * p); }); curves(); }, 'out'); save(); };
    /* 목록과 슬라이더 */
    const facts = h('div', { class: 'lg-facts', 'aria-live': 'polite' }), listEl = h('div'), slEl = h('div', { class: 'lg-sl' });
    const list = () => {
      M.clear(listEl); st.sel = Math.max(0, Math.min(st.sel, st.g.length - 1));
      st.g.forEach((g, i) => { const f = h('button', { type: 'button', class: 'f', 'aria-pressed': i === st.sel ? 'true' : 'false', onclick: () => { st.sel = i; list(); all(); } }); g.lab = () => { f.innerHTML = eqH(g.form, g.p, g.dec) + (g.src ? '<small>넣은 식: ' + g.src.replace(/[<&]/g, '').replace(/-/g, '−').replace(/\^2/g, '²') + '</small>' : ''); }; g.lab();
        listEl.append(h('div', { class: 'lg-it' + (i === st.sel ? ' on' : '') + (g.on ? '' : ' off'), style: { '--c': COL[g.c] } }, s('svg', { width: 40, height: 20, viewBox: '0 0 40 20', style: 'margin-left:6px', 'aria-hidden': 'true' }, s('path', { d: 'M3,10H38', stroke: COL[g.c], 'stroke-width': 4, 'stroke-dasharray': DASH[g.c], 'stroke-linecap': 'round' })), f, h('button', { type: 'button', 'aria-label': CN[g.c] + ' 그래프 ' + (g.on ? '숨기기' : '보이기'), onclick: () => { g.on = !g.on; list(); all(); } }, g.on ? '숨김' : '보임'), h('button', { type: 'button', 'aria-label': CN[g.c] + ' 그래프 지우기', onclick: () => { if (st.goal) endGoal(); st.g.splice(i, 1); if (st.sel >= i && st.sel) st.sel--; list(); all(); } }, '✕'))); });
      if (!st.g.length) listEl.append(h('div', { class: 'l1-small' }, '아직 그래프가 없어요. 식을 넣거나 꼴 고르기를 눌러 보세요.'));
      sliders();
    };
    const sliders = () => {
      M.clear(slEl); const g = cur(); if (!g) return;
      if (g.form === 'qp' || g.form === 'qs') slEl.append(M.seg([{ value: 'qp', label: '<i>a</i>(' + X + ' − <i>p</i>)<sup>2</sup> + <i>q</i>' }, { value: 'qs', label: '<i>a</i>' + X2 + ' + <i>b</i>' + X + ' + <i>c</i>' }], g.form, (f) => { if (f === g.form || st.goal) return list(); g.p = f === 'qp' ? toQp(g.p.a, g.p.b, g.p.c) : toQs(g.p.a, g.p.p, g.p.q); g.form = f; list(); all(); }));
      KEYS[g.form].forEach((k) => { const noZ = k === 'a' && g.form !== 'line', R = k === 'a' ? (g.form === 'inv' ? 12 : 5) : 10, stp = st.fine ? .1 : g.form === 'inv' ? 1 : .5; let ex = g.p[k]; const S1 = M.slider({ label: '<i>' + k + '</i>', min: -R, max: R, step: stp, value: Math.max(-R, Math.min(R, num(ex))), skip: noZ ? 0 : null, fmt: (v) => (ex ? qH(ex, g.dec) : M.minus(+v.toFixed(1))), onInput: (v) => { ex = null; g.p[k] = fromDec(v, 10); g.dec = true; g.src = ''; S1.set(v); g.lab(); all(true); check(); } }); slEl.append(S1.el); });
      slEl.append(h('div', { class: 'l1-bar' }, h('button', { type: 'button', class: 'l1-tg', 'aria-pressed': st.fine ? 'true' : 'false', onclick: () => { st.fine = !st.fine; sliders(); } }, '0.1씩 움직이기')));
      if (st.opt.slope && ob(g).k === 'line') slEl.append(M.stepperNum({ label: 'x의 증가량', min: 1, max: 6, value: st.run, onChange: (v) => { st.run = v; marks(); } }).el);
    };
    /* 숨은 식 찾기 */
    let keep = null; const endGoal = () => { if (!st.goal) return; st.goal = null; st.g = keep || st.g; keep = null; st.g.forEach((x) => { x.f = null; }); list(); };
    const goal = () => { inp.value = ''; hint(); if (!st.goal) keep = st.g; const f = M.pick(['line', 'qp', 'q0', 'inv']), nz = (a, b) => { let v = 0; while (!v) v = M.rand(a, b); return v; }; const d = FORMS.find((x) => x[0] === f)[3]; let p; do p = f === 'line' ? { a: nz(-3, 3), b: M.rand(-4, 4) } : f === 'qp' ? { a: M.pick([-2, -1, 1, 2]), p: M.rand(-3, 3), q: M.rand(-4, 4) } : f === 'q0' ? { a: M.pick([-3, -2, -1, 2, 3]) } : { a: nz(-9, 9) }; while (Object.keys(p).every((k) => p[k] === (d[k] ?? 0)));
      const q = (z) => Object.fromEntries(Object.entries(z).map(([k, v]) => [k, Q(v)])); st.goal = { o: obj(f, q(p)), done: false }; st.g = []; st.g = [mk(f, q(d))]; st.sel = 0; view = { cx: 0, cy: 0, s: Math.min(40, plane.w / 13) }; grid(); list(); all(); say.innerHTML = '노란 그래프의 식은 무엇일까요? <b>' + FORMS.find((x) => x[0] === f)[2] + '</b> 꼴이에요. 슬라이더를 움직여 파란 그래프를 겹쳐 보세요.'; };
    const check = () => { if (!st.goal || st.goal.done) return; const o = ob(cur()), t = st.goal.o; if (o.k !== t.k || !(o.k === 'inv' ? same(o.v, t.v) : same(o.a, t.a) && same(o.b, t.b) && same(o.c, t.c))) return; st.goal.done = true; const g = cur(); say.innerHTML = '찾았어요! 노란 그래프의 식은 <b>' + eqH(g.form, g.p, g.dec) + '</b> 이에요. <b>숨은 식 찾기</b>를 다시 누르면 새 문제가 나와요.'; setTimeout(() => { if (!dead) { M.cheer('두 그래프가 겹쳤어요!'); M.art.win(plane.svg, plane.w / 2, plane.h / 2); } }, 260); };
    const load = (L, on, msg) => { inp.value = ''; hint(); st.goal = null; keep = null; st.g = []; L.forEach((x) => { const r = parse(x); st.g.push(mk(r.form, r.p, { src: r.gen ? x : '' })); }); st.sel = st.g.length - 1; if (on) for (const k in st.opt) st.opt[k] = on.includes(k) || k === 'point'; view = { cx: 0, cy: 0, s: Math.min(40, (plane && plane.w ? plane.w : 700) / 13) }; if (msg) say.textContent = msg; tog(); list(); if (plane && plane.w) { grid(); all(); } };
    const opts = h('div', { class: 'l1-opt' }), tog = () => { M.clear(opts); for (const k in LAB) opts.append(h('button', { type: 'button', class: 'l1-tg', 'aria-pressed': st.opt[k] ? 'true' : 'false', onclick: () => { st.opt[k] = !st.opt[k]; tog(); sliders(); marks(); save(); } }, LAB[k])); };
    const zoom = (k, px, py) => { const a = px ?? plane.w / 2, b = py ?? plane.h / 2, x = IX(a), y = IY(b), n = Math.max(6, Math.min(320, view.s * k)); view.s = n; view.cx = x - (a - plane.w / 2) / n; view.cy = y + (b - plane.h / 2) / n; redraw(); };
    const pan = (dx, dy) => { view.cx = Math.max(-300, Math.min(300, view.cx - dx / view.s)); view.cy = Math.max(-300, Math.min(300, view.cy + dy / view.s)); redraw(); };
    let rq = 0; const redraw = () => { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; if (dead) return; grid(); curves(); marks(); }); };
    const smooth = (k) => { let last = 1; M.art.tween(220, (p) => { if (dead) return; const t = Math.pow(k, p); zoom(t / last); last = t; }, 'out'); };
    stage.append(h('div', { class: 'l1-ex' }, h('b', null, '이렇게 해 보세요'), EX.map(([t, L, on, m]) => M.btn(t, () => load(L, on, m), 'sm')), M.btn('숨은 식 찾기', goal, 'sm primary')), say,
      h('div', { class: 'lg-wrap' }, h('div', { class: 'lg-in' }, h('div', null, h('form', { onsubmit: (e) => { e.preventDefault(); submit(); } }, inp, h('button', { class: 'btn primary', type: 'submit' }, '그리기')), pre), keys),
      h('div', { class: 'lg-b' }, paper, opts, forms), side));
    side.append(M.panel('그래프 목록', listEl), M.panel('식 바꾸기', slEl), M.panel('읽어 보기', facts), h('div', { class: 'l1-bar' }, M.btn('저장한 것 지우고 처음으로', () => { DB.del(); load(EX[0][1], EX[0][2], EX[0][3]); DB.del(); }, 'sm')), h('p', { class: 'l1-small' }, '그린 그래프는 이 기기에만 저장돼요.'));
    plane = M.lab1.fit(paper, (w) => Math.min(w * (w < 560 ? 1.02 : .78), Math.max(430, innerHeight * .76)), (svg, w, hh) => {
      if (!gGrid) { svg.append(gGrid = s('g'), gGoal = s('g'), gCur = s('g'), gMark = s('g'), gPt = s('g'), hd = s('circle', { r: 12, class: 'l1-hd', style: 'fill:' + M.d3.ball('#e8590c'), stroke: '#fff', 'stroke-width': 3, 'data-d3': 1 })); svg.style.touchAction = 'none'; svg.style.cursor = 'move'; M.drag(svg, hd, movePt); view.s = Math.min(40, w / 13); bind(svg); }
      grid(); all();
    });
    const bind = (svg) => {
      const P = new Map(); let pd = 0; svg.setAttribute('tabindex', '0'); svg.setAttribute('role', 'application'); svg.setAttribute('aria-label', '좌표평면. 화살표 키로 옮기고 더하기와 빼기 키로 확대, 축소해요');
      svg.addEventListener('pointerdown', (e) => { if (e.target === hd) return; svg.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; });
      svg.addEventListener('pointermove', (e) => { const a = P.get(e.pointerId); if (!a) return; if (P.size === 1) pan(e.clientX - a[0], e.clientY - a[1]); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [p, q] = [...P.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]), r = svg.getBoundingClientRect(); if (pd) zoom(d / pd, (p[0] + q[0]) / 2 - r.left, (p[1] + q[1]) / 2 - r.top); pd = d; } });
      ['pointerup', 'pointercancel'].forEach((k) => svg.addEventListener(k, (e) => { P.delete(e.pointerId); pd = 0; }));
      svg.addEventListener('wheel', (e) => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
      svg.addEventListener('keydown', (e) => { if (e.target !== svg) return; const D = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (D) { e.preventDefault(); pan(...D); } else if (e.key === '+' || e.key === '=') zoom(1.2); else if (e.key === '-') zoom(1 / 1.2); });
    };
    paper.append(lb, h('div', { class: 'lg-zoom' }, h('button', { type: 'button', 'aria-label': '확대', onclick: () => smooth(1.4) }, '+'), h('button', { type: 'button', 'aria-label': '축소', onclick: () => smooth(1 / 1.4) }, '−'), h('button', { type: 'button', class: 'w', onclick: () => { view = { cx: 0, cy: 0, s: Math.min(40, plane.w / 13) }; redraw(); } }, '처음')));
    hint(); let back = false;
    if (saved && Array.isArray(saved.g) && saved.g.length) try { const rq2 = (t) => { const [a, b] = String(t).split('/'); return Q(a, b); }; st.g = saved.g.slice(0, 5).map((g) => { if (!KEYS[g.f]) throw 0; const p = {}; KEYS[g.f].forEach((k) => { p[k] = rq2(g.p[k]); }); return { form: g.f, p, dec: !!g.dec, on: g.on !== false, c: Math.max(0, Math.min(4, g.c | 0)), src: String(g.src || '').slice(0, 60) }; }); st.sel = saved.sel | 0; Object.keys(LAB).forEach((k) => { if (saved.opt && k in saved.opt) st.opt[k] = !!saved.opt[k]; }); back = true; } catch (e) { st.g = []; }
    if (back) { say.textContent = '지난번에 그리던 그래프를 그대로 가져왔어요. 이어서 해 보세요.'; tog(); list(); } else load(EX[0][1], EX[0][2], EX[0][3]);
    plane.size();
    return () => { dead = true; plane.stop(); if (stopT) stopT(); if (rq) cancelAnimationFrame(rq); };
  } };

  M.labs.push({ id: 'lab-graph', group: 0, order: 10, title: '그래프 그리기 판', desc: '식을 넣으면 그래프가 나와요. 식을 바꾸면 그래프가 움직이고, 교점과 꼭짓점도 바로 보여요.', grade: '1~3학년', art: () => {
    const v = M.svg(300, 170); v.append(M.art.shadow(158, 156, 118, 8), s('rect', { x: 42, y: 12, width: 216, height: 142, rx: 12, fill: M.art.mat.wood('#c98f55') }), s('rect', { x: 50, y: 20, width: 200, height: 126, rx: 6, fill: '#fff' }));
    let d = ''; for (let x = 60; x < 250; x += 18) d += `M${x},20V146`; for (let y = 29; y < 146; y += 18) d += `M50,${y}H250`; v.append(s('path', { d, stroke: '#d3e4f0', fill: 'none' }), s('path', { d: 'M50,101H247M132,146V22', stroke: '#1d3a5c', 'stroke-width': 2 }));
    let p = ''; for (let x = -3.1; x <= 3.11; x += .1) p += (p ? 'L' : 'M') + (168 + x * 18) + ',' + (128 - x * x * 10.4); v.append(s('path', { d: p, fill: 'none', stroke: COL[0], 'stroke-width': 4.5, 'stroke-linecap': 'round' }), s('path', { d: 'M66,140L236,38', stroke: COL[1], 'stroke-width': 4, 'stroke-dasharray': '11 7', 'stroke-linecap': 'round' }));
    /* 교점: y = 128 - 10.4t², 직선과 만나는 두 점 */
    const m = -102 / 170, f = (x) => 140 + (x - 66) * m, A = 10.4 / 324; const B = m, C = f(168) - 128, D = Math.sqrt(B * B - 4 * A * C); [(-B - D) / (2 * A), (-B + D) / (2 * A)].forEach((t) => v.append(s('circle', { cx: 168 + t, cy: f(168 + t), r: 7, fill: M.d3.ball('#ffb020'), stroke: '#fff', 'stroke-width': 2, 'data-d3': 1 }))); return v; } });
})();

/* ==================== 2. 자료 실험실 ==================== */
(function () {
  const M = window.M, { h, s } = M, { Q, num } = M.lab1.graph;
  const K = 1000, I = (v) => Math.round(v * K), qv = (v) => Q(I(v), K), qa = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), half = (a) => Q(a.n, a.d * 2n);
  /* 숫자 읽기: 쉼표, 줄바꿈, 빈칸, 엑셀 칸. 두 칸씩 줄지어 있으면 두 자료로 */
  const NUM = /^-?\d{1,6}(\.\d{1,3})?$/;
  const read = (text) => {
    const t = String(text).replace(/[−–－]/g, '-').replace(/[，、;]/g, ','), rows = t.split(/\r?\n/).map((r) => r.split('\t').map((c) => c.trim())).filter((r) => r.some(Boolean));
    const nums = rows.filter((r) => r.length === 2 && r.every((c) => NUM.test(c))); if (rows.length >= 2 && nums.length >= 2 && rows.length - nums.length <= 1) return { a: nums.map((r) => +r[0]).slice(0, 200), b: nums.map((r) => +r[1]).slice(0, 200), skip: rows.length - nums.length, cut: nums.length > 200 };
    const tk = t.split(/[\s,]+/).filter(Boolean), ok = tk.filter((x) => NUM.test(x)).map((x) => +x); return { a: ok.slice(0, 200), b: null, skip: tk.length - ok.length, cut: ok.length > 200 };
  };
  const med = (S) => { const n = S.length, m = n >> 1; return n % 2 ? qv(S[m]) : half(qa(qv(S[m - 1]), qv(S[m]))); };
  /* 교과서 기준: 분산은 편차의 제곱의 평균(n으로 나눔), 사분위수는 중앙값을 기준으로 왼쪽 자료와 오른쪽 자료의 중앙값 (변량이 홀수 개면 가운데 값은 빼고 나눔) */
  const stats = (v) => {
    const S = v.slice().sort((a, b) => a - b), n = S.length; if (!n) return null; let s1 = 0n, s2 = 0n; S.forEach((x) => { const i = BigInt(I(x)); s1 += i; s2 += i * i; }); const N = BigInt(n), KK = BigInt(K);
    const mean = Q(s1, N * KK), vr = Q(N * s2 - s1 * s1, N * N * KK * KK), cnt = new Map(); S.forEach((x) => cnt.set(x, (cnt.get(x) || 0) + 1)); const mx = Math.max(...cnt.values()), modes = mx === 1 && n > 1 ? [] : [...cnt].filter(([, c]) => c === mx).map(([x]) => x), hf = n >> 1;
    const r = Q(Math.round(Math.sqrt(num(vr)) * 1e4), 10000), exact = r.n * r.n * vr.d === vr.n * r.d * r.d;
    return { n, S, sum: Q(s1, KK), mean, med: med(S), modes, mx, q1: hf ? med(S.slice(0, hf)) : null, q3: hf ? med(S.slice(n - hf)) : null, L: S.slice(0, hf), R: S.slice(n - hf), min: S[0], max: S[n - 1], vr, sd: exact ? r : null, sdN: Math.sqrt(num(vr)) };
  };
  const decOf = (v) => Math.min(3, Math.max(0, ...v.map((x) => { const t = String(+x.toFixed(3)); return t.includes('.') ? t.split('.')[1].length : 0; })));
  /* 고를 수 있는 계급의 크기 */
  const sizes = (v) => { const lo = Math.min(...v), hi = Math.max(...v), u = Math.pow(10, -decOf(v)), out = []; for (let k = -3; k <= 6; k++) for (const m of [1, 2, 3, 4, 5]) { const w = +(m * Math.pow(10, k)).toFixed(3); if (w < u - 1e-9) continue; const c = bins(v, w, lo, hi).length; if (c >= 2 && c <= 16) out.push(w); } return out.length ? out : [Math.max(u, 1)]; };
  const bins = (v, w, lo = Math.min(...v), hi = Math.max(...v)) => { const W = I(w), a = Math.floor(I(lo) / W), b = Math.floor(I(hi) / W); if (b - a > 400) return { length: 999 }; const o = []; for (let k = a; k <= b; k++) o.push({ a: k * W / K, b: (k + 1) * W / K, n: 0 }); v.forEach((x) => { o[Math.floor(I(x) / W) - a].n++; }); return o; };
  const stem = (v) => { const d = decOf(v), p = Math.pow(10, d); if (Math.min(...v) < 0) return { err: '0보다 작은 수가 있는 자료는 줄기와 잎 그림으로 나타내기에 알맞지 않아요. 히스토그램이나 상자그림으로 보세요.' }; const J = v.map((x) => Math.round(x * p)).sort((a, b) => a - b), a = Math.floor(J[0] / 10), b = Math.floor(J[J.length - 1] / 10); if (b - a > 17) return { err: '줄기가 ' + (b - a + 1) + '개나 필요해요. 값이 넓게 퍼진 자료는 히스토그램으로 보는 것이 편해요.' }; const rows = [], nm = (k) => (d ? String(+(k * 10 / p).toFixed(Math.max(0, d - 1))) : String(k)); for (let k = a; k <= b; k++) rows.push({ stem: nm(k), leaves: J.filter((x) => Math.floor(x / 10) === k).map((x) => x % 10) }); return { rows, key: nm(a) + '|' + J[0] % 10, val: (J[0] / p).toFixed(d) }; };
  const corr = (a, b) => { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let sab = 0, sa = 0, sb = 0; a.forEach((x, i) => { sab += (x - ma) * (b[i] - mb); sa += (x - ma) ** 2; sb += (b[i] - mb) ** 2; }); return sa < 1e-12 || sb < 1e-12 ? null : sab / Math.sqrt(sa * sb); };
  M.lab1.data = { read, stats, bins, sizes, stem, corr, decOf };
  const T = (v) => M.minus(+(+v).toFixed(3)), F = (q) => (10000n % q.d === 0n ? M.minus(+num(q).toFixed(4)) : '≈ ' + M.minus(+num(q).toFixed(2)));

  const EX = [
    { t: '줄넘기 횟수', a: '1반이 1분 동안 줄넘기한 횟수(회)', b: '2반이 1분 동안 줄넘기한 횟수(회)', A: [32, 45, 51, 38, 47, 56, 62, 44, 49, 53, 41, 58, 67, 35, 48, 52, 46, 55, 43, 60, 47, 39, 50, 71], B: [54, 61, 48, 66, 72, 57, 63, 59, 45, 68, 56, 74, 62, 51, 65, 58, 69, 60, 55, 64], pair: false, view: 'stem', m: '점 하나를 끌어 값을 바꿔 보세요. 줄기와 잎 그림, 평균, 중앙값이 바로 따라 바뀌어요.' },
    { t: '하루 최고 기온', a: '가 도시의 최고 기온(°C)', b: '나 도시의 최고 기온(°C)', A: [21.5, 23, 24.5, 22, 25.5, 27, 26.5, 24, 23.5, 25, 28, 26, 24.5, 22.5], B: [18, 24.5, 29, 20.5, 26, 31, 27.5, 19, 22, 30, 25.5, 28.5, 21, 23], pair: true, view: 'box', m: '두 도시의 상자그림을 견주어 보세요. 어느 도시의 기온이 더 넓게 흩어져 있나요?' },
    { t: '읽은 시간과 쪽수', a: '책을 읽은 시간(분)', b: '읽은 쪽수(쪽)', A: [10, 15, 20, 20, 25, 30, 30, 35, 40, 45, 45, 50, 55, 60, 60, 70], B: [8, 14, 15, 22, 21, 24, 33, 30, 36, 34, 45, 42, 50, 47, 58, 62], pair: true, view: 'scat', m: '한 점이 학생 한 명이에요. 점을 끌어 흩어진 모양을 바꾸면 어떤 관계로 보일까요?' },
    { t: '기온과 핫초코', a: '하루 평균 기온(°C)', b: '팔린 핫초코(잔)', A: [-6, -4, -3, -1, 0, 1, 2, 4, 5, 7, 8, 10, 12, 14], B: [58, 60, 52, 55, 47, 49, 42, 40, 33, 35, 28, 22, 24, 15], pair: true, view: 'scat', m: '기온이 높아질 때 팔린 잔의 수는 어떻게 되나요? 점들이 어느 쪽으로 내려가는지 보세요.' },
    { t: '유난히 큰 값', a: '하루에 본 동영상 시간(분)', b: '', A: [12, 15, 15, 18, 20, 22, 24, 25, 28, 150], B: null, pair: false, view: 'hist', m: '혼자 멀리 떨어진 150을 끌어 가까이 가져와 보세요. 평균과 중앙값 가운데 어느 것이 많이 움직이나요?' }];
  const CA = '#1f7fe0', CB = '#e0453a', VIEWS = [['stem', '줄기와 잎'], ['hist', '히스토그램'], ['rel', '상대도수'], ['box', '상자그림'], ['scat', '산점도']];
  const ticks = (lo, hi, n) => { const r = (hi - lo) / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(r))), u = [1, 2, 5, 10].map((m) => m * p).find((x) => x >= r - 1e-9), o = []; for (let i = Math.ceil(lo / u - 1e-9); i * u <= hi + 1e-9; i++) o.push(+(i * u).toFixed(4)); return o; };
  const tx = (x, y, t, o = {}) => s('text', { x, y, 'text-anchor': 'middle', 'font-size': 16.5, fill: '#16304e', stroke: '#fff', 'stroke-width': 4.5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', 'font-weight': 700, text: t, ...o });
  M.addCss('lab1d', `
    .ld-in { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .ld-in label { display: grid; gap: 4px; font-weight: 700; } .ld-in textarea { font: inherit; font-size: 1.05rem; min-height: 86px; border: 2px solid #a9d3f0; border-radius: 12px; padding: 8px 10px; resize: vertical; width: 100%; box-sizing: border-box; background: #fff; }
    .ld-st { display: grid; grid-template-columns: repeat(auto-fit, minmax(104px, 1fr)); gap: 8px; } .ld-st > div { background: #fff; border: 1px solid #cfe4f3; border-radius: 12px; padding: 7px 10px; box-shadow: 0 2px 0 #cfe4f3; } .ld-st small { display: block; color: var(--sub); font-size: .9rem; font-weight: 700; } .ld-st b { font-size: 1.28rem; color: #10243a; font-variant-numeric: tabular-nums; } .ld-st .m1 { border-color: #f3b15a; } .ld-st .m2 { border-color: #69b98f; }
    .ld-view { margin-top: 14px; display: grid; gap: 12px; } .ld-tb { border-collapse: collapse; width: 100%; background: #fff; border-radius: 12px; overflow: hidden; font-size: 1.05rem; } .ld-tb th { background: #dcedf9; padding: 7px 8px; } .ld-tb td { padding: 6px 8px; text-align: center; border-top: 1px solid #dceaf4; font-variant-numeric: tabular-nums; } .ld-tb tr:last-child td { font-weight: 800; background: #f3f9fd; }
    .ld-stem { background: #fff; border: 1px solid #c5dcec; border-radius: 14px; padding: 12px 16px; overflow-x: auto; box-shadow: inset 0 2px 7px rgba(18, 60, 100, .1); } .ld-stem .k { text-align: right; color: var(--sub); font-weight: 700; } .ld-stem .r { display: grid; grid-template-columns: 74px 1fr; font-size: 1.3rem; font-weight: 700; line-height: 1.7; } .ld-stem .r > b { text-align: right; padding-right: 14px; border-right: 3px solid #1d3a5c; color: #0a63b8; } .ld-stem .r > span { padding-left: 10px; white-space: nowrap; } .ld-stem i { font-style: normal; display: inline-block; min-width: 24px; text-align: center; border-radius: 6px; } .ld-stem i.on { background: #ffd766; } .ld-stem .hd { font-size: 1rem; }
    .ld-sort { display: flex; flex-wrap: wrap; gap: 5px; } .ld-sort span { min-width: 30px; text-align: center; padding: 3px 6px; border-radius: 8px; font-weight: 700; background: #d8ebff; } .ld-sort .c { background: #ffd766; } .ld-sort .r { background: #d6f3e2; } .ld-sort .q { outline: 3px solid #0a63b8; }
    .ld-wide { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(210px, 1fr); gap: 12px; align-items: start; } @media (max-width: 640px) { .ld-wide { grid-template-columns: minmax(0, 1fr); } .ld-in { grid-template-columns: minmax(0, 1fr); } }`);

  M.pages['lab-data'] = { title: '자료 실험실', badge: '실험실', desc: '같은 자료를 여러 가지 그림으로 바꿔 보고, 점을 끌어 값을 바꾸면 무엇이 달라지는지 확인해요.', mount(stage) {
    const DB = M.lab1.LS('jm-lab-data'); let dead = false, D, orig, dom = null, dragging = false;
    const say = h('div', { class: 'l1-say', 'aria-live': 'polite' }), dotP = h('div', { class: 'l1-paper' }), view = h('div', { class: 'ld-view' }), stEl = h('div', { class: 'ld-st', 'aria-live': 'polite' }), how = h('div', { class: 'l1-small' }), tabs = h('div'), curEl = h('div', { class: 'l1-bar' }), selEl = h('div', { class: 'l1-bar' }), fits = [];
    const V = () => D[D.cur], O = () => (D.cur === 'A' ? D.B : D.A), nm = (k) => (k === 'A' ? D.a || '자료 1' : D.b || '자료 2'), col = (k) => (k === 'A' ? CA : CB), sizeKey = () => { const L = sizes(all()); return L.includes(D.w) ? L : ((D.w = L.reduce((a, b) => (Math.abs(bins(all(), b).length - 7) < Math.abs(bins(all(), a).length - 7) ? b : a))), L); };
    const all = () => (D.view === 'rel' && D.both && D.B ? D.A.concat(D.B) : V());
    const save = () => DB.set({ A: D.A, B: D.B, a: D.a, b: D.b, pair: D.pair, view: D.view, w: D.w, poly: D.poly, both: D.both, cur: D.cur });
    const setData = (d, msg) => { D = { cur: 'A', sel: 0, w: 0, poly: true, both: true, view: 'hist', ...d, A: d.A.slice(), B: d.B ? d.B.slice() : null }; if (!D.B) D.cur = 'A'; orig = { A: D.A.slice(), B: D.B && D.B.slice() }; dom = null; if (msg) say.textContent = msg; if (dotF) { full(true); } };
    /* 점그림: 값을 바꾸는 곳 */
    let dots = [], gAx, gDot, gMk, dotF; const DY = 86;
    const domain = () => { const v = V(), lo = Math.min(...v), hi = Math.max(...v), r = hi - lo || Math.max(1, Math.abs(hi) * .2), t = ticks(lo - r * .12, hi + r * .12, 8), u = t[1] - t[0] || 1; return [t[0] - u * .5, t[t.length - 1] + u * .5]; };
    const X = (v) => 26 + (v - dom[0]) / (dom[1] - dom[0]) * (dotF.w - 52);
    const place = () => { const v = V(), H = dotF.h, base = H - DY; let r = Math.min(11, dotF.w < 500 ? 9 : 11), pos; for (;; r -= 1) { const P = []; pos = []; v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(([x, i]) => { const px = X(x); let y = base - r - 1; for (let g = 0; g < 220; g++) { const c = P.find((p) => Math.abs(p[0] - px) < 2 * r + .5 && (p[0] - px) ** 2 + (p[1] - y) ** 2 < (2 * r) ** 2 - .5); if (!c) break; y = c[1] - Math.sqrt(Math.max(0, (2 * r + .3) ** 2 - (c[0] - px) ** 2)); } P.push([px, y]); pos[i] = [px, y]; }); if (r <= 4 || P.every((p) => p[1] - r > 6)) break; } return { pos, r }; };
    const drawDots = (rebuild) => {
      if (!dotF.w) return; const v = V(), H = dotF.h, base = H - DY, W = dotF.w; if (!dom) { dom = domain(); rebuild = true; }
      if (rebuild) { M.clear(gAx); gAx.append(s('path', { d: `M12,${base}H${W - 12}`, stroke: '#1d3a5c', 'stroke-width': 2.5 })); ticks(dom[0], dom[1], W < 500 ? 6 : 11).forEach((t) => { gAx.append(s('path', { d: `M${X(t)},${base}v7`, stroke: '#1d3a5c', 'stroke-width': 2 }), tx(X(t), base + 35, T(t))); });
        M.clear(gDot); dots = v.map((x, i) => { const c = s('circle', { stroke: '#fff', 'stroke-width': 1.5, fill: M.d3.ball(col(D.cur)), 'data-d3': 1 }); gDot.append(c); c.addEventListener('pointerdown', () => { D.sel = i; selBar(); marksSel(); }); c.addEventListener('focus', () => { if (D.sel !== i) { D.sel = i; selBar(); marksSel(); } });
          M.drag(dotF.svg, c, (p) => { dragging = true; D.sel = i; const u = Math.pow(10, -decOf(orig[D.cur] || V())), lo = dom[0], hi = dom[1]; let nv = Math.round(Math.max(lo, Math.min(hi, lo + (p.x - 26) / (W - 52) * (hi - lo))) / u) * u; nv = +nv.toFixed(3); if (nv < lo) nv = +(nv + u).toFixed(3); if (nv > hi) nv = +(nv - u).toFixed(3); if (nv === V()[i]) return; V()[i] = nv; live(); }, () => { dragging = false; dom = null; full(); }); return c; }); }
      const { pos, r } = place(); dots.forEach((c, i) => { c.setAttribute('cx', pos[i][0].toFixed(1)); c.setAttribute('cy', pos[i][1].toFixed(1)); c.setAttribute('r', r); c.setAttribute('aria-label', '값 ' + T(v[i]) + ', 화살표 키로 바꾸기'); }); marksSel();
      const S = stats(v), a = X(num(S.mean)), b = X(num(S.med)); M.clear(gMk); const cl = (x, w) => Math.max(w, Math.min(W - w, x)); gMk.append(s('path', { d: `M${a},${base + 2}l-10,17h20Z`, fill: M.d3.face('#f08c1a'), stroke: '#fff', 'stroke-width': 1.5 }), s('path', { d: `M${b},8V${base + 2}`, stroke: '#0e8f5e', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }), tx(cl(a, 62), base + 56, '평균 ' + F(S.mean), { fill: '#b45309', 'font-size': 17, 'font-weight': 800 }), tx(cl(b, 62), base + 77, '중앙값 ' + F(S.med), { fill: '#0b7a4f', 'font-size': 17, 'font-weight': 800 }));
    };
    const marksSel = () => dots.forEach((c, i) => { c.setAttribute('stroke', i === D.sel ? '#10243a' : '#fff'); c.setAttribute('stroke-width', i === D.sel ? 3 : 1.5); });
    /* 값 카드 */
    const drawStats = () => { const S = stats(V()), C = (n, v, c = '') => h('div', { class: c }, h('small', null, n), h('b', { html: v })); M.clear(stEl).append(C('변량의 개수', S.n), C('평균', F(S.mean), 'm1'), C('중앙값', F(S.med), 'm2'), C('최빈값', S.modes.length ? (S.modes.length > 4 ? S.modes.slice(0, 4).map(T).join(', ') + ' 등' : S.modes.map(T).join(', ')) : '없음'), C('최솟값', T(S.min)), C('제1사분위수', S.q1 ? F(S.q1) : '없음'), C('제3사분위수', S.q3 ? F(S.q3) : '없음'), C('최댓값', T(S.max)), C('분산', F(S.vr)), C('표준편차', S.sd ? F(S.sd) : '≈ ' + +S.sdN.toFixed(2)));
      const sq = Q(S.vr.n * BigInt(S.n), S.vr.d), eq = (q) => (F(q)[0] === '≈' ? ' ' : ' = ') + F(q); how.innerHTML = `평균 = ${M.fr('변량의 총합', '변량의 개수')} = ${M.fr(F(S.sum), S.n)}${eq(S.mean)}<br>분산 = ${M.fr('(편차)<sup>2</sup>의 총합', '변량의 개수')}${F(sq)[0] === '≈' ? '' : ' = '}${F(sq)[0] === '≈' ? '' : M.fr(F(sq), S.n)}${F(sq)[0] === '≈' ? ' ' + F(S.vr).replace(/^(?!≈)/, '= ') : eq(S.vr)}<br>표준편차는 분산의 음이 아닌 제곱근이에요.${S.modes.length ? '' : '<br>모든 값이 한 번씩만 나와서 가장 많이 나타나는 값을 정할 수 없어요.'}`; };
    /* 아래 그림들 */
    const addFit = (host, hOf, draw) => { const f = M.lab1.fit(host, hOf, draw); fits.push(f); f.size(); return f; };
    let redrawView = () => {};
    const axes = (svg, W, H, L, B, yt, ymax, yl) => { const Yy = (v) => H - B - v / ymax * (H - B - 40); yt.forEach((t) => svg.append(s('path', { d: `M${L},${Yy(t)}H${W - 10}`, stroke: t ? '#c3d5e2' : '#1d3a5c', 'stroke-width': t ? 1.4 : 3 }), tx(L - 9, Yy(t) + 5, T(t), { 'text-anchor': 'end' }))); svg.append(s('path', { d: `M${L},${H - B}V22`, stroke: '#1d3a5c', 'stroke-width': 2.5 }), tx(L - 4, 15, yl, { 'text-anchor': 'start' })); return Yy; };
    const sizeSl = () => { const L = sizeKey(); return L.length < 2 ? null : M.slider({ label: '계급의 크기', min: 0, max: L.length - 1, value: L.indexOf(D.w), fmt: (i) => T(sizes(all())[i] ?? D.w), onInput: (i) => { const t = sizes(all()); D.w = t[Math.min(i, t.length - 1)]; redrawView(); save(); } }).el; };
    const nameOf = (k) => h('b', { style: { color: k === 'A' ? '#0a63b8' : '#b3261e' } }, nm(k));
    const cls = (b, i) => i ? `${T(b.a)} ~ ${T(b.b)}` : `${T(b.a)}<small>이상</small> ~ ${T(b.b)}<small>미만</small>`;
    const VW = {
      stem() { const box = h('div', { class: 'ld-stem' }); view.append(box); redrawView = () => { const r = stem(V()); M.clear(box); if (r.err) { box.append(h('div', { class: 'l1-err' }, r.err)); return; } const sv = V()[D.sel], d = decOf(V()), J = sv == null ? -1 : Math.round(sv * Math.pow(10, d)), a0 = Math.floor(Math.round(Math.min(...V()) * Math.pow(10, d)) / 10); let hit = false; box.append(h('div', { class: 'k' }, r.key + (/[013678]$/.test(r.val) ? '은 ' : '는 ') + M.minus(r.val)), h('div', { class: 'r hd' }, h('b', null, '줄기'), h('span', null, '잎')), ...r.rows.map((o, k) => h('div', { class: 'r' }, h('b', null, o.stem), h('span', null, o.leaves.map((l) => { const on = !hit && (a0 + k) * 10 + l === J; if (on) hit = true; return h('i', { class: on ? 'on' : null }, l); }))))); }; },
      hist() { const p = h('div', { class: 'l1-paper' }), tb = h('div'), sl = h('div', { class: 'l1-bar' }); view.append(sl, h('div', { class: 'ld-wide' }, p, tb)); sl.append(sizeSl() || '', h('button', { type: 'button', class: 'l1-tg', 'aria-pressed': D.poly ? 'true' : 'false', onclick: (e) => { D.poly = !D.poly; e.currentTarget.setAttribute('aria-pressed', D.poly); redrawView(); save(); } }, '도수분포다각형'));
        const f = addFit(p, (w) => Math.max(270, Math.min(390, w * .66)), (svg, W, H) => { M.clear(svg); sizeKey(); const b = bins(V(), D.w), mx = Math.max(...b.map((x) => x.n)), yt = ticks(0, mx, 5).filter(Number.isInteger), top = Math.max(mx, 1), Yy = axes(svg, W, H, 40, 40, yt, top, '도수'), w = (W - 60) / (b.length + 2), x0 = 44 + w, c = col(D.cur);
          b.forEach((o, i) => { if (!o.n) return; const x = x0 + i * w, y = Yy(o.n); svg.append(s('rect', { x, y, width: w, height: H - 40 - y, fill: M.d3.face(c), stroke: '#fff', 'stroke-width': 1.5, opacity: .9 }), s('path', { d: `M${x + 3},${H - 41}V${y + 3}H${x + w - 3}`, stroke: '#fff', 'stroke-width': 2, opacity: .45, fill: 'none' })); });
          const sk = Math.max(1, Math.ceil(b.length * 40 / (W - 60))); b.concat([{ a: b[b.length - 1].b }]).forEach((o, i) => { if (i % sk === 0) svg.append(tx(x0 + i * w, H - 18, T(o.a))); svg.append(s('path', { d: `M${x0 + i * w},${H - 40}v6`, stroke: '#1d3a5c', 'stroke-width': 2 })); });
          const P = [[x0 - w / 2, Yy(0)], ...b.map((o, i) => [x0 + (i + .5) * w, Yy(o.n)]), [x0 + (b.length + .5) * w, Yy(0)]]; if (D.poly) svg.append(s('path', { d: 'M' + P.map((q) => q.join(',')).join('L'), fill: 'none', stroke: '#e07b00', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }), ...P.map(([x, y]) => s('circle', { cx: x, cy: y, r: 5, fill: '#e07b00', stroke: '#fff', 'stroke-width': 1.5, 'data-d3': 1 }))); if (w > 26) b.forEach((o, i) => { if (o.n) svg.append(tx(x0 + (i + .5) * w, Yy(o.n) - 11, o.n, { 'font-weight': 800, 'font-size': 16 })); }); });
        redrawView = () => { sizeKey(); f.redraw(); const b = bins(V(), D.w); tb.innerHTML = '<table class="ld-tb"><tr><th>계급</th><th>도수</th></tr>' + b.map((o, i) => `<tr><td>${cls(o, i)}</td><td>${o.n}</td></tr>`).join('') + `<tr><td>합계</td><td>${V().length}</td></tr></table>`; }; },
      rel() { const p = h('div', { class: 'l1-paper' }), tb = h('div'), sl = h('div', { class: 'l1-bar' }), lg = h('div', { class: 'l1-bar' }); view.append(sl, lg, D.both && D.B ? h('div', { class: 'ld-view' }, p, tb) : h('div', { class: 'ld-wide' }, p, tb)); sl.append(sizeSl() || '', D.B ? h('button', { type: 'button', class: 'l1-tg', 'aria-pressed': D.both ? 'true' : 'false', onclick: () => { D.both = !D.both; tabView(); save(); } }, '두 자료 견주기') : '');
        const sets = () => (D.both && D.B ? ['A', 'B'] : [D.cur]), calc = () => { sizeKey(); const u = all(), lo = Math.min(...u), hi = Math.max(...u); return sets().map((k) => ({ k, n: D[k].length, b: bins(D[k], D.w, lo, hi) })); };
        const f = addFit(p, (w) => Math.max(270, Math.min(390, w * .66)), (svg, W, H) => { M.clear(svg); const C = calc(), b = C[0].b, mx = Math.max(...C.flatMap((c) => c.b.map((o) => o.n / c.n))), yt = ticks(0, mx, 5), Yy = axes(svg, W, H, 50, 40, yt, mx, '상대도수'), w = (W - 70) / (b.length + 2), x0 = 54 + w, sk = Math.max(1, Math.ceil(b.length * 40 / (W - 70)));
          b.concat([{ a: b[b.length - 1].b }]).forEach((o, i) => { if (i % sk === 0) svg.append(tx(x0 + i * w, H - 18, T(o.a))); svg.append(s('path', { d: `M${x0 + i * w},${H - 40}v6`, stroke: '#1d3a5c', 'stroke-width': 2 })); });
          C.forEach((c, j) => { const P = [[x0 - w / 2, Yy(0)], ...c.b.map((o, i) => [x0 + (i + .5) * w, Yy(o.n / c.n)]), [x0 + (b.length + .5) * w, Yy(0)]]; svg.append(s('path', { d: 'M' + P.map((q) => q.join(',')).join('L') + 'Z', fill: col(c.k), opacity: .1 }), s('path', { d: 'M' + P.map((q) => q.join(',')).join('L'), fill: 'none', stroke: col(c.k), 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-dasharray': c.k === 'B' ? '12 6' : null }), ...P.map(([x, y]) => s('circle', { cx: x, cy: y, r: 6, fill: M.d3.ball(col(c.k)), stroke: '#fff', 'stroke-width': 1.5, 'data-d3': 1 }))); }); });
        redrawView = () => { f.redraw(); const C = calc(); M.clear(lg).append(...C.map((c) => h('span', { html: `<b style="color:${c.k === 'A' ? '#0a63b8' : '#b3261e'}">${c.k === 'A' ? '실선' : '끊은 선'}: ${nm(c.k)}</b> (도수의 총합 ${c.n})` }))); tb.innerHTML = '<table class="ld-tb"><tr><th>계급</th>' + C.map((c) => `<th style="color:${c.k === 'A' ? '#0a63b8' : '#b3261e'}">도수</th><th>상대도수</th>`).join('') + '</tr>' + C[0].b.map((o, i) => `<tr><td>${cls(o, i)}</td>` + C.map((c) => `<td>${c.b[i].n}</td><td>${F(Q(c.b[i].n, c.n))}</td>`).join('') + '</tr>').join('') + '<tr><td>합계</td>' + C.map((c) => `<td>${c.n}</td><td>1</td>`).join('') + '</tr></table>'; }; },
      box() { const p = h('div', { class: 'l1-paper' }), ex = h('div', { class: 'ld-sort' }), nt = h('div', { class: 'l1-small' }); view.append(p, h('div', { class: 'l1-h' }, '사분위수를 구하는 방법: ', nameOf(D.cur)), ex, nt);
        const ks = () => (D.B ? ['A', 'B'] : ['A']).filter((k) => D[k].length > 1), f = addFit(p, () => 62 + ks().length * 134, (svg, W, H) => { M.clear(svg); const L = ks(); if (!L.length) { svg.append(tx(W / 2, H / 2, '변량이 두 개 이상 있어야 해요')); return; } const u = L.flatMap((k) => D[k]), lo = Math.min(...u), hi = Math.max(...u), r = hi - lo || 1, t = ticks(lo - r * .05, hi + r * .05, W < 500 ? 6 : 11), a = Math.min(t[0], lo - r * .05), b = Math.max(t[t.length - 1], hi + r * .05), Xx = (v) => 30 + (v - a) / (b - a) * (W - 60); t.forEach((v) => svg.append(s('path', { d: `M${Xx(v)},12V${H - 34}`, stroke: '#d3e4f0' }), tx(Xx(v), H - 12, T(v)))); svg.append(s('path', { d: `M14,${H - 34}H${W - 14}`, stroke: '#1d3a5c', 'stroke-width': 2.5 }));
          L.forEach((k, i) => { const S = stats(D[k]), y = 86 + i * 134, c = col(k), [m0, q1, q2, q3, m4] = [S.min, num(S.q1), num(S.med), num(S.q3), S.max].map(Xx), sw = { stroke: M.mixColor(c, '#000000', .25), 'stroke-width': 3, fill: 'none' }; svg.append(tx(16, y - 57, nm(k), { 'text-anchor': 'start', fill: k === 'A' ? '#0a63b8' : '#b3261e', 'font-weight': 800, 'font-size': 16 }), s('ellipse', { cx: (q1 + q3) / 2 + 3, cy: y + 30, rx: (q3 - q1) / 2 + 4, ry: 5, fill: '#0f2340', opacity: .12 }), s('path', { d: `M${m0},${y}H${q1}M${q3},${y}H${m4}M${m0},${y - 13}v26M${m4},${y - 13}v26`, ...sw }), s('rect', { x: q1, y: y - 27, width: Math.max(1, q3 - q1), height: 54, rx: 3, fill: M.d3.face(M.mixColor(c, '#ffffff', .45)), stroke: sw.stroke, 'stroke-width': 3 }), s('path', { d: `M${q2},${y - 27}v54`, stroke: '#10243a', 'stroke-width': 5 }));
            let last = -99; [[m0, T(S.min)], [q1, F(S.q1)], [q2, F(S.med)], [q3, F(S.q3)], [m4, T(S.max)]].forEach(([x, v], j) => { const up = j % 2 === 0 ? 0 : 1; if (up && x - last < 0) return; svg.append(tx(x, up ? y - 33 : y + 47, v, { 'font-weight': 800 })); }); }); });
        redrawView = () => { f.refit(); const S = stats(V()), hf = S.n >> 1, od = S.n % 2; M.clear(ex); const show = S.n <= 60; if (show) S.S.forEach((v, i) => ex.append(h('span', { class: od && i === hf ? 'c' : i >= S.n - hf ? 'r' : null }, T(v)))); nt.innerHTML = S.q1 ? (od ? `변량이 ${S.n}개(홀수)라서 가운데 값 <b>${F(S.med)}</b>${/[2459]$/.test(F(S.med)) ? '를' : '을'} 빼고 왼쪽 ${hf}개와 오른쪽 ${hf}개로 나눠요.` : `변량이 ${S.n}개(짝수)라서 왼쪽 ${hf}개와 오른쪽 ${hf}개로 똑같이 나눠요. 중앙값은 가운데 두 값의 평균 <b>${F(S.med)}</b>이에요.`) + ` 왼쪽 자료의 중앙값이 제1사분위수 <b>${F(S.q1)}</b>, 오른쪽 자료의 중앙값이 제3사분위수 <b>${F(S.q3)}</b>이에요. 네 구간에는 각각 25% 정도의 변량이 들어 있어요.` : '변량이 두 개 이상 있어야 사분위수를 구할 수 있어요.'; }; },
      scat() { if (!D.B) { view.append(h('div', { class: 'l1-err' }, '산점도는 짝을 이룬 두 자료가 있어야 그릴 수 있어요. 자료 2도 넣거나, 위의 <읽은 시간과 쪽수> 예시를 눌러 보세요.')); redrawView = () => {}; return; }
        const p = h('div', { class: 'l1-paper' }), nt = h('div', { class: 'infobox' }); view.append(p, nt); let c = [], R = null, g1, g2, XX, YY, live2 = false; const n = () => Math.min(D.A.length, D.B.length);
        const note = () => { const m = n(), r = m > 2 ? corr(D.A.slice(0, m), D.B.slice(0, m)) : null, t = r == null ? '한쪽 값이 모두 같거나 점이 너무 적어서 경향을 말하기 어려워요.' : r > .5 ? '한쪽 값이 커질 때 다른 쪽 값도 대체로 커지는 경향이 보여요. <b>양의 상관관계</b>예요.' : r < -.5 ? '한쪽 값이 커질 때 다른 쪽 값은 대체로 작아지는 경향이 보여요. <b>음의 상관관계</b>예요.' : '한쪽 값이 커질 때 다른 쪽 값이 커지는지 작아지는지 뚜렷하지 않아요.'; nt.innerHTML = t + ' 상관관계가 있다고 해서 하나가 다른 하나의 원인이라고 말할 수는 없어요.' + (D.A.length !== D.B.length ? `<br>두 자료의 개수가 달라서 앞에서부터 ${m}개씩만 짝지었어요.` : D.pair ? '' : '<br>넣은 차례대로 짝을 지었어요. 정말 짝을 이룬 자료인지 확인해 보세요.'); };
        const f = addFit(p, (w) => Math.max(320, Math.min(480, w * .72)), (svg, W, H) => { M.clear(svg); const rg = (v) => { const lo = Math.min(...v), hi = Math.max(...v), r = hi - lo || 1; return [lo - r * .1, hi + r * .1]; }; if (!live2 || !R) R = [rg(D.A), rg(D.B)]; const [[a, b], [e, d]] = R, L = 56, B = 56; XX = (v) => L + (v - a) / (b - a) * (W - L - 18); YY = (v) => H - B - (v - e) / (d - e) * (H - B - 34); ticks(a, b, W < 500 ? 5 : 9).forEach((t) => svg.append(s('path', { d: `M${XX(t)},30V${H - B}`, stroke: '#d3e4f0' }), tx(XX(t), H - B + 20, T(t)))); ticks(e, d, 6).forEach((t) => svg.append(s('path', { d: `M${L},${YY(t)}H${W - 12}`, stroke: '#d3e4f0' }), tx(L - 8, YY(t) + 5, T(t), { 'text-anchor': 'end' })));
          svg.append(s('path', { d: `M${L},26V${H - B}H${W - 10}`, fill: 'none', stroke: '#1d3a5c', 'stroke-width': 2.5 }), tx(W - 12, H - 10, nm('A'), { 'text-anchor': 'end', fill: '#0a63b8', 'font-weight': 800 }), tx(10, 18, nm('B'), { 'text-anchor': 'start', fill: '#b3261e', 'font-weight': 800 }));
          c = []; for (let i = 0; i < n(); i++) { const o = s('circle', { cx: XX(D.A[i]), cy: YY(D.B[i]), r: 10, fill: M.d3.ball('#7a4fe0'), stroke: i === D.sel ? '#10243a' : '#fff', 'stroke-width': i === D.sel ? 3 : 1.5, 'data-d3': 1, 'aria-label': `(${T(D.A[i])}, ${T(D.B[i])}), 화살표 키로 옮기기` }); svg.append(o); c.push(o); o.addEventListener('pointerdown', () => { D.sel = i; selBar(); marksSel(); });
            M.drag(svg, o, (q) => { live2 = dragging = true; D.sel = i; const ua = Math.pow(10, -decOf(orig.A)), ub = Math.pow(10, -decOf(orig.B)), cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v)); D.A[i] = +(Math.round(cl(a + (q.x - L) / (W - L - 18) * (b - a), a, b) / ua) * ua).toFixed(3); D.B[i] = +(Math.round(cl(e + (H - B - q.y) / (H - B - 34) * (d - e), e, d) / ub) * ub).toFixed(3); o.setAttribute('cx', XX(D.A[i])); o.setAttribute('cy', YY(D.B[i])); note(); drawStats(); dom = null; drawDots(true); selBar(); }, () => { live2 = dragging = false; dom = null; full(); }); } });
        redrawView = () => { f.redraw(); note(); }; },
    };
    const tabView = () => { while (fits.length > 1) fits.pop().stop(); M.clear(view); VW[D.view](); redrawView(); };
    const selBar = () => { const v = V()[D.sel], u = Math.pow(10, -decOf(orig[D.cur] || V())), st = (d) => () => { if (V()[D.sel] == null) return; V()[D.sel] = +(V()[D.sel] + d * u).toFixed(3); dom = null; full(); }; M.clear(selEl).append(h('span', { html: '고른 값 <b>' + (v == null ? '없음' : T(v)) + '</b>' }), h('button', { class: 'btn round', 'aria-label': '고른 값 줄이기', onclick: st(-1) }, '−'), h('button', { class: 'btn round', 'aria-label': '고른 값 늘리기', onclick: st(1) }, '+'), M.btn('값 더하기', () => { if (V().length >= 200) return; const add = (k) => { const S = stats(D[k]), d = Math.pow(10, decOf(orig[k])); D[k].push(Math.round(num(S.med) * d) / d); }; if (D.pair && D.B) { add('A'); add('B'); } else add(D.cur); D.sel = V().length - 1; dom = null; full(true); M.art.drop(dots[D.sel], { h: 60 }); }, 'sm'), M.btn('고른 값 빼기', () => { if (V().length < 3 || V()[D.sel] == null) return M.cheer('값이 두 개는 남아 있어야 해요', 'info'); (D.pair && D.B ? ['A', 'B'] : [D.cur]).forEach((k) => D[k].splice(D.sel, 1)); D.sel = Math.max(0, D.sel - 1); dom = null; full(true); }, 'sm'), M.btn('처음 값으로', () => { D.A = orig.A.slice(); D.B = orig.B && orig.B.slice(); D.sel = 0; dom = null; full(true); }, 'sm')); };
    let rq = 0; const live = () => { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; if (dead) return; drawDots(); drawStats(); selBar(); if (D.view !== 'scat') redrawView(); else redrawView(); }); };
    const full = (tab) => { if (dead) return; if (rq) { cancelAnimationFrame(rq); rq = 0; } drawDots(true); drawStats(); selBar(); if (tab) { head(); tabView(); } else redrawView(); save(); };
    const head = () => { M.clear(curEl); if (D.B) curEl.append(M.seg([{ value: 'A', label: nm('A') }, { value: 'B', label: nm('B') }], D.cur, (k) => { D.cur = k; D.sel = 0; dom = null; full(true); })); else curEl.append(nameOf('A')); M.clear(tabs).append(M.seg(VIEWS.map(([value, label]) => ({ value, label })), D.view, (k) => { D.view = k; tabView(); save(); })); };
    /* 자료 넣기 */
    const tA = h('textarea', { placeholder: '예: 12, 15, 18, 20', 'aria-label': '자료 1' }), tB = h('textarea', { placeholder: '두 자료를 견줄 때만', 'aria-label': '자료 2' }), er = h('div', { 'aria-live': 'polite' });
    const put = () => { const a = read(tA.value); let b = a.b || (tB.value.trim() ? read(tB.value).a : null); er.className = 'l1-err'; if (a.a.length < 2) { er.textContent = '숫자를 두 개 이상 넣어 주세요. 여섯 자리까지의 수와 소수점 아래 셋째 자리까지 읽을 수 있어요.'; return M.shake(er); } if (b && b.length < 2) b = null; const sk = a.skip + (tB.value.trim() && !a.b ? read(tB.value).skip : 0); er.className = 'l1-small'; er.textContent = `자료 1에서 ${a.a.length}개` + (b ? `, 자료 2에서 ${b.length}개` : '') + '를 읽었어요.' + (sk ? ` 숫자로 읽을 수 없는 ${a.b ? '줄' : '것'} ${sk}개는 뺐어요.` : '') + (a.cut ? ' 200개까지만 써요.' : ''); tA.value = a.a.join(', '); tB.value = b ? b.join(', ') : ''; setData({ a: '', b: '', A: a.a, B: b, pair: !!a.b, view: 'hist' }, '넣은 자료를 그림으로 나타냈어요. 아래에서 다른 그림으로 바꿔 보세요.'); };
    stage.append(h('div', { class: 'l1-ex' }, h('b', null, '이렇게 해 보세요'), EX.map((e) => M.btn(e.t, () => setData(e, e.m), 'sm'))), say,
      h('div', { class: 'l1-two' }, h('div', null, curEl, h('div', { style: { height: '10px' } }), dotP, h('div', { style: { height: '12px' } }), selEl, h('div', { style: { height: '16px' } }), tabs, view),
        h('div', { class: 'l1-side' }, M.panel('대푯값과 흩어진 정도', stEl, h('div', { style: { height: '10px' } }), how), M.panel('내 자료 넣기', h('div', { class: 'ld-in' }, h('label', null, '자료 1', tA), h('label', null, '자료 2', tB)), h('div', { class: 'l1-bar', style: { margin: '10px 0' } }, M.btn('그림으로 나타내기', put, 'primary')), er, h('p', { class: 'l1-small' }, '쉼표나 줄바꿈으로 나누거나 엑셀의 칸을 붙여 넣어요. 두 열을 함께 붙이면 자료 1과 자료 2로 짝지어요. 이름은 넣지 말고 숫자만 넣어 주세요.')), h('div', { class: 'l1-bar' }, M.btn('저장한 것 지우고 처음으로', () => { tA.value = tB.value = ''; er.textContent = ''; setData(EX[0], EX[0].m); DB.del(); }, 'sm')), h('p', { class: 'l1-small' }, '예시는 연습하려고 지어낸 자료예요. 자료는 이 기기에만 저장돼요.'))));
    const sv = DB.get(null); let ok = false; if (sv && Array.isArray(sv.A) && sv.A.length > 1 && sv.A.every(Number.isFinite) && (!sv.B || (Array.isArray(sv.B) && sv.B.length > 1 && sv.B.every(Number.isFinite))) && VW[sv.view]) { ok = true; }
    if (ok) { setData({ ...sv }, '지난번에 쓰던 자료를 그대로 가져왔어요. 이어서 해 보세요.'); } else setData(EX[0], EX[0].m);
    dotF = M.lab1.fit(dotP, (w) => (w < 500 ? 272 : 300), (svg) => { if (!gAx) svg.append(gAx = s('g'), gMk = s('g'), gDot = s('g')); drawDots(true); }); fits.push(dotF); dotF.size(); full(true);
    return () => { dead = true; if (rq) cancelAnimationFrame(rq); fits.forEach((f) => f.stop()); };
  } };

  M.labs.push({ id: 'lab-data', group: 0, order: 40, title: '자료 실험실', desc: '숫자를 넣으면 히스토그램, 상자그림, 산점도로 바꿔 보여요. 점을 끌면 평균과 중앙값이 움직여요.', grade: '1, 3학년', art: () => {
    const v = M.svg(300, 170); v.append(M.art.shadow(155, 156, 122, 8), s('rect', { x: 36, y: 14, width: 228, height: 138, rx: 10, fill: '#fff', filter: 'url(#jm-sh)' })); [1, 3, 6, 4, 2].forEach((n, i) => { const x = 62 + i * 36, hh = n * 16; v.append(s('rect', { x, y: 136 - hh, width: 35, height: hh, fill: M.d3.face(['#4aa3f0', '#3b93e6', '#1f7fe0', '#3b93e6', '#4aa3f0'][i]) }), s('path', { d: `M${x + 2.5},135V${138.5 - hh}H${x + 33}`, stroke: '#fff', 'stroke-width': 2, opacity: .5, fill: 'none' })); });
    const P = [[44, 136], [79.5, 120], [115.5, 88], [151.5, 40], [187.5, 72], [223.5, 104], [256, 136]]; v.append(s('path', { d: 'M46,136H256', stroke: '#1d3a5c', 'stroke-width': 3 }), s('path', { d: 'M' + P.map((p) => p.join(',')).join('L'), fill: 'none', stroke: '#f08c1a', 'stroke-width': 4, 'stroke-linejoin': 'round' })); P.slice(1, 6).forEach(([x, y]) => v.append(s('circle', { cx: x, cy: y, r: 6.5, fill: M.d3.ball('#f08c1a'), stroke: '#fff', 'stroke-width': 1.5, 'data-d3': 1 }))); return v; } });
})();

/* ==================== 3. 확률 실험실 ==================== */
(function () {
  const M = window.M, { h, s } = M, { Q, num } = M.lab1.graph;
  const PAL = [['빨간색', '#e5484d', '빨강'], ['파란색', '#2b7de0', '파랑'], ['노란색', '#f5b921', '노랑'], ['초록색', '#23a06b', '초록'], ['보라색', '#8a56d8', '보라'], ['주황색', '#ee7f2d', '주황']];
  /* 일어날 수 있는 모든 경우: [값, 무게]. 무게의 비가 일어날 가능성의 비 */
  const space = (c) => { if (c.k === 'spin') return c.spin.map((x, i) => [{ i, c: x.c }, x.w]); if (c.k === 'bag') return c.bag.map((n, i) => [{ c: i }, n]).filter((x) => x[1] > 0); const o = []; if (c.k === 'dice') { if (c.dice === 1) for (let a = 1; a <= 6; a++) o.push([[a], 1]); else for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) o.push([[a, b], 1]); } else for (let m = 0; m < 1 << c.coin; m++) o.push([Array.from({ length: c.coin }, (_, j) => (m >> j) & 1), 1]); return o; };
  const sum = (v) => v.reduce((a, b) => a + b, 0);
  const events = (c) => {
    const E = [], A = (id, t, f) => E.push({ id, t, f });
    if (c.k === 'spin' || c.k === 'bag') { const L = [...new Set(space(c).map((x) => x[0].c))].sort(); L.forEach((k) => A('c' + k, PAL[k][0] + '이 나온다', (o) => o.c === k)); if (L.length > 2) L.forEach((k) => A('n' + k, PAL[k][0] + '이 아닌 색이 나온다', (o) => o.c !== k)); }
    if (c.k === 'dice' && c.dice === 1) { for (let k = 1; k <= 6; k++) A('e' + k, '눈의 수가 ' + k + '이다', (o) => o[0] === k); A('even', '짝수의 눈이 나온다', (o) => o[0] % 2 === 0); A('odd', '홀수의 눈이 나온다', (o) => o[0] % 2 === 1); A('m3', '3의 배수의 눈이 나온다', (o) => o[0] % 3 === 0); A('pr', '소수의 눈이 나온다', (o) => [2, 3, 5].includes(o[0])); A('g5', '5 이상의 눈이 나온다', (o) => o[0] >= 5); A('g7', '7의 눈이 나온다', () => false); A('l6', '6 이하의 눈이 나온다', () => true); }
    if (c.k === 'dice' && c.dice === 2) { for (let k = 2; k <= 12; k++) A('s' + k, '두 눈의 수의 합이 ' + k + '이다', (o) => o[0] + o[1] === k); A('same', '두 눈의 수가 서로 같다', (o) => o[0] === o[1]); A('d1', '두 눈의 수의 차가 1이다', (o) => Math.abs(o[0] - o[1]) === 1); A('six', '적어도 하나는 6의 눈이다', (o) => o.includes(6)); A('po', '두 눈의 수의 곱이 홀수이다', (o) => o[0] * o[1] % 2 === 1); A('pe', '두 눈의 수의 곱이 짝수이다', (o) => o[0] * o[1] % 2 === 0); A('l4', '두 눈의 수의 합이 4 이하이다', (o) => o[0] + o[1] <= 4); }
    if (c.k === 'coin') { if (c.coin === 1) { A('h1', '앞면이 나온다', (o) => o[0] === 1); A('h0', '뒷면이 나온다', (o) => o[0] === 0); } else { for (let k = 0; k <= c.coin; k++) A('h' + k, k ? '앞면이 ' + k + '개 나온다' : '모두 뒷면이 나온다', (o) => sum(o) === k); A('any', '적어도 한 개는 앞면이 나온다', (o) => sum(o) > 0); A('all', '모두 같은 면이 나온다', (o) => sum(o) === 0 || sum(o) === o.length); } }
    return E;
  };
  const prob = (c, f) => { const S = space(c), T = S.reduce((a, x) => a + x[1], 0), g = S.reduce((a, x) => a + (f(x[0]) ? x[1] : 0), 0); return { g, T, q: Q(g, T) }; };
  const pickI = (S, u) => { const T = S.reduce((a, x) => a + x[1], 0); let r = Math.floor(u * T); for (let i = 0; i < S.length; i++) { r -= S[i][1]; if (r < 0) return i; } return S.length - 1; };
  const groups = (c) => (c.k === 'spin' || c.k === 'bag' ? [...new Set(space(c).map((x) => x[0].c))].sort().map((k) => ({ t: PAL[k][0], c: PAL[k][1], f: (o) => o.c === k })) : c.k === 'coin' ? (c.coin === 1 ? [['앞면', 1], ['뒷면', 0]].map(([t, k]) => ({ t, c: k ? '#e0a92e' : '#8b9bab', f: (o) => o[0] === k })) : Array.from({ length: c.coin + 1 }, (_, k) => ({ t: '앞면 ' + k + '개', c: '#e0a92e', f: (o) => sum(o) === k }))) : Array.from({ length: c.dice === 1 ? 6 : 11 }, (_, i) => { const k = c.dice === 1 ? i + 1 : i + 2; return { t: (c.dice === 1 ? '눈 ' : '합 ') + k, c: '#2b7de0', f: (o) => sum(o) === k }; }));
  M.lab1.prob = { space, events, prob, pickI, groups, sum };
  const fr = (q) => (q.d === 1n ? String(q.n) : M.fr(String(q.n), String(q.d))), dec = (v, k = 3) => +v.toFixed(k), pd = (q) => (1000n % q.d === 0n ? '= ' : '≈ ') + dec(num(q));

  /* ---------- 입체 주사위 (면 6개를 실제로 돌려 비춘다) ---------- */
  const EL = 55 * Math.PI / 180, SE = Math.sin(EL), CE = Math.cos(EL), LI = [-.45, -.4, .8];
  const mm = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), rx = (a) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], ry = (a) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], rz = (a) => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
  const FACE = [[1, [0, 0, 1], [1, 0, 0], [0, 1, 0]], [6, [0, 0, -1], [1, 0, 0], [0, -1, 0]], [2, [0, -1, 0], [1, 0, 0], [0, 0, 1]], [5, [0, 1, 0], [-1, 0, 0], [0, 0, 1]], [3, [1, 0, 0], [0, 1, 0], [0, 0, 1]], [4, [-1, 0, 0], [0, -1, 0], [0, 0, 1]]];
  const UPR = { 1: rx(0), 6: rx(Math.PI), 2: rx(-Math.PI / 2), 5: rx(Math.PI / 2), 3: ry(-Math.PI / 2), 4: ry(Math.PI / 2) };
  const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
  const ap = (A, v) => A.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const Die = (sz) => {
    const g = s('g'), F = FACE.map(([n, N, U, V]) => { const sh = s('rect', { x: -1.02, y: -1.02, width: 2.04, height: 2.04, rx: .2, fill: '#0f2340', opacity: 0 }), e = s('g', null, s('rect', { x: -1, y: -1, width: 2, height: 2, rx: .2, fill: '#fffdf6', stroke: '#e9e3d2', 'stroke-width': .07 }), PIP[n].map(([a, b]) => s('g', null, s('circle', { cx: a * .5, cy: b * .5, r: n === 1 ? .27 : .185, fill: n === 1 ? '#c92f35' : '#22303f', 'data-d3': 1 }), s('circle', { cx: a * .5 + .03, cy: b * .5 + .04, r: n === 1 ? .2 : .13, fill: n === 1 ? '#e5484d' : '#3b4c5e', 'data-d3': 1 }))), sh); g.append(e); return { N, U, V, e, sh }; });
    return { g, set(R3, x, y) { F.forEach((f) => { const n = ap(R3, f.N), vis = -n[1] * CE + n[2] * SE; if (vis <= .001) { f.e.setAttribute('display', 'none'); return; } f.e.removeAttribute('display'); const u = ap(R3, f.U), v = ap(R3, f.V), P = (w) => [w[0] * sz, -(w[2] * CE + w[1] * SE) * sz], a = P(u), b = P(v), c = P(n); f.e.setAttribute('transform', 'matrix(' + [a[0], a[1], b[0], b[1], x + c[0], y + c[1]].map((k) => k.toFixed(3)).join(' ') + ')'); f.sh.setAttribute('opacity', Math.max(0, (1 - Math.max(0, n[0] * LI[0] + n[1] * LI[1] + n[2] * LI[2])) * .5 - .08).toFixed(3)); }); } };
  };
  /* ---------- 입체 동전 ---------- */
  const Coin = (r) => {
    const face = (c, t) => s('g', null, s('ellipse', { rx: r, ry: r, fill: M.art.mat.metal(c), 'data-d3': 1 }), s('circle', { r: r * .84, fill: 'none', stroke: M.mixColor(c, '#000000', .3), 'stroke-width': 2.5, 'data-d3': 1 }), s('circle', { r: r * .84, cy: 1.6, fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: .6, 'data-d3': 1 }), s('text', { y: r * .33, 'text-anchor': 'middle', 'font-size': r * .95, 'font-weight': 900, fill: M.mixColor(c, '#000000', .55), text: t }));
    const ed = s('path', { fill: M.d3.cyl('#b98a2b') }), H1 = face('#ecc25a', '앞'), T1 = face('#c3ccd6', '뒤'), g = s('g', null, ed, H1, T1), th = r * .2;
    return { g, set(a, x, y) { const k = Math.sin(EL + a), ry2 = Math.max(.02, Math.abs(k)), d = th * Math.cos(EL + a) * Math.sign(k || 1), up = k > 0, y0 = y, y1 = y + Math.abs(d); const V2 = up ? H1 : T1; (up ? T1 : H1).setAttribute('display', 'none'); V2.removeAttribute('display'); V2.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y0.toFixed(1) + ') scale(1,' + ry2.toFixed(3) + ')'); const e = (r * ry2).toFixed(1); ed.setAttribute('d', 'M' + (x - r) + ',' + y0 + 'V' + y1.toFixed(1) + 'A' + r + ',' + e + ' 0 0 0 ' + (x + r) + ',' + y1.toFixed(1) + 'V' + y0 + 'Z'); } };
  };
  const NM = { spin: '돌림판', dice: '주사위', coin: '동전', bag: '주머니 속 공' }, VB = { spin: '돌리기', dice: '굴리기', coin: '던지기', bag: '꺼내기' }, UN = { spin: '번 돌렸어요', dice: '번 던졌어요', coin: '번 던졌어요', bag: '번 꺼냈어요' };
  const BASE = () => ({ k: 'dice', dice: 2, coin: 2, spin: [{ c: 0, w: 1 }, { c: 1, w: 2 }, { c: 2, w: 3 }], bag: [3, 2, 1, 0, 0, 0] });
  const EX = [
    ['합이 7인가, 8인가?', { k: 'dice', dice: 2 }, 'cmp', 's7', 's8', '두 주사위의 눈의 수의 합이 7이면 (가)가 이기고, 8이면 (나)가 이겨요. 어느 쪽이 유리할까요? 먼저 짐작하고 해 보세요.'],
    ['동전 세 개', { k: 'coin', coin: 3 }, 'cmp', 'all', 'h2', '모두 같은 면이면 (가)가, 앞면이 2개이면 (나)가 이겨요. 두 규칙은 공평할까요?'],
    ['칸의 크기가 다른 돌림판', { k: 'spin', spin: [{ c: 0, w: 1 }, { c: 1, w: 2 }, { c: 2, w: 3 }] }, 'one', 'c0', 'c1', '색은 세 가지지만 칸의 크기가 달라요. 빨간색이 나올 확률은 정말 3분의 1일까요?'],
    ['주머니 속 공', { k: 'bag', bag: [3, 2, 1, 0, 0, 0] }, 'one', 'c0', 'c1', '공을 하나 꺼내 색을 보고 다시 넣어요. 공의 개수를 바꾸면 확률은 어떻게 달라질까요?'],
    ['주사위 한 개', { k: 'dice', dice: 1 }, 'one', 'e6', 'e1', '6의 눈이 나올 상대도수를 지켜보세요. 10번일 때와 1000번일 때 꺾은선의 모양이 어떻게 다른가요?']];
  M.addCss('lab1p', `
    .lp-run { display: flex; flex-wrap: wrap; gap: 9px; margin: 12px 0; align-items: center; } .lp-run .btn { min-height: 50px; font-size: 1.1rem; } .lp-res { font-size: 1.25rem; font-weight: 800; min-height: 2em; display: flex; align-items: center; }
    .lp-set { display: grid; gap: 9px; } .lp-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; } .lp-sw { width: 44px; height: 44px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 2px 6px rgba(15, 35, 64, .35); cursor: pointer; padding: 0; } .lp-row .n { min-width: 26px; text-align: center; font-size: 1.25rem; font-weight: 800; } .lp-row .l { min-width: 52px; font-weight: 700; }
    .lp-ev { display: grid; gap: 8px; } .lp-ev label { display: grid; gap: 4px; font-weight: 800; } .lp-ev select { font: inherit; font-weight: 700; min-height: 48px; border: 2px solid #a9d3f0; border-radius: 12px; padding: 6px 10px; background: #fff; color: #10243a; width: 100%; }
    .lp-pr { background: #fff; border: 1px solid #cfe4f3; border-radius: 12px; padding: 9px 14px; font-size: 1.12rem; line-height: 1.8; }
    .lp-g { display: grid; grid-template-columns: 78px minmax(40px, 1fr) 54px 62px; gap: 5px 9px; align-items: center; font-variant-numeric: tabular-nums; } .lp-g .hd { font-weight: 800; color: var(--sub); font-size: .92rem; } .lp-g .b { position: relative; height: 22px; background: #e3eff8; border-radius: 6px; box-shadow: inset 0 1px 3px rgba(18, 60, 100, .2); } .lp-g .b i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 6px; box-shadow: inset 0 2px 0 rgba(255, 255, 255, .45); } .lp-g .b u { position: absolute; top: -3px; bottom: -3px; width: 3px; background: #10243a; border-radius: 2px; } .lp-g .r { text-align: right; }
    .lp-out { position: relative; } .lp-out .btn[disabled] { opacity: .5; }`);

  M.pages['lab-prob'] = { title: '확률 실험실', badge: '실험실', desc: '돌림판, 주사위, 동전, 주머니를 직접 꾸며 여러 번 해 보고, 상대도수와 계산한 확률을 견주어 봐요.', mount(stage) {
    const DB = M.lab1.LS('jm-lab-prob'); let dead = false, busy = 0, cfg = BASE(), mode = 'cmp', eA = 's7', eB = 's8', guess = null, open = false, S, E, H0 = [], ha = [0], hb = [0], cnt = [], draw3 = null, stopA = null;
    const say = h('div', { class: 'l1-say', 'aria-live': 'polite' }), out = h('div', { class: 'l1-paper lp-out' }), res = h('div', { class: 'lp-res', 'aria-live': 'polite' }), run = h('div', { class: 'lp-run' }), gp = h('div', { class: 'l1-paper' }), note = h('p', { class: 'l1-small' }), setEl = h('div', { class: 'lp-set' }), evEl = h('div', { class: 'lp-ev' }), tb = h('div', { class: 'lp-g' }), dev = h('div');
    const svg = M.svg(640, 380); svg.style.touchAction = 'auto'; svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', '실험하는 물건'); out.append(svg); const bg = s('g'), fg = s('g'); svg.append(bg, fg);
    bg.append(M.art.scene('room', { x: 0, y: 0, w: 640, h: 380, ground: 120, seed: 5 }), s('rect', { x: 0, y: 118, width: 640, height: 262, fill: M.art.mat.wood('#c99561') }), s('rect', { x: 0, y: 118, width: 640, height: 5, fill: '#fff', opacity: .35 }));
    const save = () => DB.set({ cfg, mode, eA, eB });
    const ev = (id) => E.find((x) => x.id === id) || E[0];
    /* ---------- 물건 그리기: play(결과, 걸리는 시간) ---------- */
    const mk = {
      spin() {
        const T = sum(cfg.spin.map((x) => x.w)), cx = 320, cy = 196, r = 158, g = s('g'); let a0 = 0, rot = 0; const seg = cfg.spin.map((x) => { const a = a0 / T * 360, b = (a0 + x.w) / T * 360; a0 += x.w; return [a, b, x.c]; }), P = (d, R1) => [R1 * Math.sin(M.rad(d)), -R1 * Math.cos(M.rad(d))];
        seg.forEach(([a, b, c]) => { const p = P(a, r), q = P(b, r), m = P((a + b) / 2, r * .64), full = b - a > 359.9; g.append(full ? s('circle', { r, fill: PAL[c][1], 'data-d3': 1 }) : s('path', { d: 'M0,0L' + p + 'A' + r + ',' + r + ' 0 ' + (b - a > 180 ? 1 : 0) + ' 1 ' + q + 'Z', fill: PAL[c][1], stroke: '#fff', 'stroke-width': 3, 'stroke-linejoin': 'round' })); if (b - a >= 24) g.append(s('text', { x: m[0], y: m[1], transform: 'rotate(' + (a + b) / 2 + ' ' + m + ')', 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: '#fff', stroke: M.mixColor(PAL[c][1], '#000000', .45), 'stroke-width': 4, 'paint-order': 'stroke', text: PAL[c][2] })); if (!full) g.append(s('circle', { cx: P(a, r - 7)[0], cy: P(a, r - 7)[1], r: 5, fill: M.d3.ball('#ffffff'), 'data-d3': 1 })); });
        const w = s('g', { transform: 'translate(' + cx + ',' + cy + ')' }), pt = s('g', { transform: 'translate(' + cx + ',' + (cy - r - 14) + ')' }, s('path', { d: 'M-17,-10Q0,-20 17,-10L0,36Z', fill: M.d3.face('#d92d3f'), stroke: '#fff', 'stroke-width': 2.5, 'stroke-linejoin': 'round', filter: 'url(#jm-sh)' }), s('circle', { cy: -3, r: 6, fill: M.d3.ball('#ffd766'), 'data-d3': 1 }));
        w.append(s('circle', { r: r + 13, fill: M.art.mat.metal('#d9b25a'), 'data-d3': 1, filter: 'url(#jm-sh-lg)' }), g, s('circle', { r, fill: 'url(#jm-ball-w)', opacity: .16, 'data-d3': 1 }), s('circle', { r: 21, fill: M.art.mat.metal('#c7d0da'), 'data-d3': 1, filter: 'url(#jm-sh)' }), s('circle', { r: 8, fill: M.d3.ball('#8d9cab'), 'data-d3': 1 })); fg.append(w, pt);
        const set = (d) => { rot = d; g.setAttribute('transform', 'rotate(' + d.toFixed(2) + ')'); }; set(-12);
        return (o, ms, done) => { const [a, b] = seg[o.i], pad = Math.min(3, (b - a) * .12), th = a + pad + Math.random() * (b - a - 2 * pad), base = rot, turn = ms > 1500 ? 4 : ms > 200 ? 1 : 0, to = base + turn * 360 + (((-th - base) % 360) + 360) % 360; if (!ms) { set(to % 360); return done(); } return M.art.tween(ms, (p) => set(p >= 1 ? to % 360 : base + (to - base) * p), (t) => 1 - Math.pow(1 - t, 3.2), done); };
      },
      dice() {
        const n = cfg.dice, X1 = n === 1 ? [320] : [222, 418], y0 = 262, sz = 54; fg.append(s('ellipse', { cx: 320, cy: 268, rx: 262, ry: 98, fill: M.art.mat.fabric('#2f8f6b'), stroke: '#8a5a2e', 'stroke-width': 9, filter: 'url(#jm-sh-lg)' }));
        const L = X1.map((x) => { const sh = s('g'), d = Die(sz); sh.append(s('ellipse', { rx: 74, ry: 40, fill: '#0f2340', opacity: .32, filter: 'url(#jm-blur)' })); fg.append(sh); return { x, sh, d, yaw: .3 }; }); L.forEach((q) => fg.append(q.d.g));
        const pose = (q, v, th, x, z) => { q.d.set(mm(ry(th), mm(rz(q.yaw), UPR[v])), x, y0 - z); q.sh.setAttribute('transform', 'translate(' + (x + 10 + z * .16).toFixed(1) + ',' + (y0 + 26) + ') scale(' + (1 - Math.min(.45, z / 420)).toFixed(3) + ')'); }; L.forEach((q, i) => { q.yaw = i ? -.35 : .38; pose(q, i ? 4 : 3, 0, q.x, 0); });
        return (o, ms, done) => { L.forEach((q) => { q.yaw = (Math.random() - .5) * .9; q.sp = (ms > 600 ? 2.2 : 1) * Math.PI * (1 + Math.random() * .4); }); if (!ms) { L.forEach((q, i) => pose(q, o[i], 0, q.x, 0)); return done(); } const hi = ms > 600 ? 130 : 60, from = ms > 600 ? 330 : 0; return M.art.tween(ms, (p) => { const z = p >= 1 ? 0 : Math.abs(Math.cos(p * Math.PI * 2.5)) * hi * Math.pow(1 - p, 1.5), e = 1 - Math.pow(1 - p, 2.2); L.forEach((q, i) => pose(q, o[i], -q.sp * (1 - e) * 2, q.x - from * (1 - e), z)); }, (t) => t, done); };
      },
      coin() {
        const n = cfg.coin, r = n === 1 ? 76 : n === 2 ? 68 : 60, X1 = n === 1 ? [320] : n === 2 ? [220, 420] : [146, 320, 494], y0 = 280; const L = X1.map((x) => { const sh = s('ellipse', { rx: r * 1.05, ry: r * .62, fill: '#0f2340', opacity: .32, filter: 'url(#jm-blur)' }), c = Coin(r); fg.append(sh); return { x, sh, c }; }); L.forEach((q) => fg.append(q.c.g));
        const pose = (q, a, z) => { q.c.set(a, q.x, y0 - z); q.sh.setAttribute('transform', 'translate(' + (q.x + 9 + z * .14).toFixed(1) + ',' + (y0 + r * .22) + ') scale(' + (1 - Math.min(.55, z / 420)).toFixed(3) + ')'); }; L.forEach((q, i) => pose(q, i % 2 ? Math.PI : 0, 0));
        return (o, ms, done) => { if (!ms) { L.forEach((q, i) => pose(q, o[i] ? 0 : Math.PI, 0)); return done(); } const big = ms > 600, hi = big ? 205 : 90, tn = big ? 4 : 2; return M.art.tween(ms, (p) => { L.forEach((q, i) => { const t = Math.max(0, Math.min(1, (p * 1.12 - i * .04) / (1.12 - (L.length - 1) * .04))), A = .72, z = t < A ? 4 * hi * (t / A) * (1 - t / A) : t < 1 ? 4 * 22 * ((t - A) / (1 - A)) * (1 - (t - A) / (1 - A)) : 0, k = Math.min(1, t / A); pose(q, (o[i] ? 0 : Math.PI) + (1 - k) * tn * Math.PI * 2 + (t > A && t < 1 ? Math.sin((t - A) / (1 - A) * Math.PI * 3) * .12 * (1 - t) / (1 - A) : 0), z); }); }, (t) => t, done); };
      },
      bag() {
        const cx = 235, base = 344, balls = cfg.bag.flatMap((n, c) => Array(n).fill(c)); const back = s('path', { d: 'M150,150C96,214 92,300 130,342Q235,366 340,342C378,300 374,214 320,150Z', fill: M.d3.face('#8a5f3c'), filter: 'url(#jm-sh-lg)' }), G1 = s('g'), rad = balls.length > 24 ? 14 : balls.length > 14 ? 17 : 21; fg.append(M.art.shadow(cx + 14, 350, 132, 16), back, G1);
        const pos = []; let row = 0, i = 0; while (i < balls.length) { const y = base - rad - 4 - row * rad * 1.76, w = Math.min(206, 180 + row * 10), per = Math.max(1, Math.floor(w / (rad * 2.05)) - (row % 2)), m = Math.min(per, balls.length - i); for (let k = 0; k < m; k++) pos.push([cx + (k - (m - 1) / 2) * rad * 2.05, y]); i += m; row++; }
        const ord = balls.map((_, k) => k).sort((a, b) => (a * 7919 % 31) - (b * 7919 % 31)), el = []; ord.forEach((b, k) => { const c = s('circle', { cx: 0, cy: 0, r: rad, fill: M.d3.ball(PAL[balls[b]][1]), 'data-d3': 1, transform: 'translate(' + pos[k] + ')' }); el.push([balls[b], c, pos[k]]); G1.append(c); });
        const front = s('g', null, s('path', { d: 'M150,150C96,214 92,300 130,342Q235,366 340,342C378,300 374,214 320,150Z', fill: M.d3.face('#d8a873'), opacity: .3 }), s('path', { d: 'M136,196C112,250 116,300 138,328', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none', opacity: .4 }), s('path', { d: 'M146,154Q235,186 324,154L330,132Q300,146 288,128Q262,146 235,130Q206,146 182,128Q168,146 140,132Z', fill: M.art.mat.fabric('#b98350') }), s('path', { d: 'M146,156Q235,188 324,156', stroke: '#e5484d', 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' })), dish = s('g', null, M.art.shadow(492, 330, 74, 15), s('ellipse', { cx: 485, cy: 318, rx: 78, ry: 25, fill: M.d3.face('#ffffff') }), s('ellipse', { cx: 485, cy: 314, rx: 60, ry: 16, fill: '#d5e2ec' })), one = s('circle', { r: 30, 'data-d3': 1, display: 'none' }); fg.append(dish, front, one); let cur = null;
        const show = (c, x, y, r2) => { one.removeAttribute('display'); one.setAttribute('fill', M.d3.ball(PAL[c][1])); one.setAttribute('cx', x.toFixed(1)); one.setAttribute('cy', y.toFixed(1)); one.setAttribute('r', r2.toFixed(1)); };
        return (o, ms, done) => { if (cur) cur[1].removeAttribute('display'); const L = el.filter((x) => x[0] === o.c), t = M.pick(L); cur = t; if (!ms) { t[1].setAttribute('display', 'none'); show(o.c, 485, 288, 30); return done(); } one.setAttribute('display', 'none'); const wob = ms > 600; return M.art.tween(ms, (p) => { const A = wob ? .3 : .05, B = .62; if (p < A) { const k = p / A; el.forEach(([, c, q], j) => c.setAttribute('transform', 'translate(' + (q[0] + Math.sin(k * 12 + j) * 5 * (1 - k)).toFixed(1) + ',' + (q[1] - Math.abs(Math.sin(k * 9 + j * 2)) * 14 * (1 - k)).toFixed(1) + ')')); return; } t[1].setAttribute('display', 'none'); if (p < B) { const k = (p - A) / (B - A); show(o.c, t[2][0] + (cx - t[2][0]) * k, t[2][1] + (92 - t[2][1]) * k, rad + (30 - rad) * k); } else { const k = (p - B) / (1 - B), f = Math.min(1, k / .62), y = k < .62 ? 92 + 196 * f * f : 288 - Math.abs(Math.sin((k - .62) / .38 * Math.PI)) * 24 * (1 - k); show(o.c, cx + (485 - cx) * Math.min(1, k / .8), p >= 1 ? 288 : y, 30); } if (p >= 1) el.forEach(([, c, q]) => c.setAttribute('transform', 'translate(' + q + ')')); }, (t2) => t2, done); };
      },
    };
    const txt = (o) => (cfg.k === 'spin' || cfg.k === 'bag' ? PAL[o.c][0] : cfg.k === 'dice' ? (o.length === 1 ? o[0] + '의 눈' : o[0] + '와(과) ' + o[1] + ', 합은 ' + (o[0] + o[1])) : o.length === 1 ? (o[0] ? '앞면' : '뒷면') : o.map((x) => (x ? '앞' : '뒤')).join(', ')).replace(/(\d)와\(과\)/, (_, d) => d + ('136'.includes(d) ? '과' : '와'));
    /* ---------- 실험하기 ---------- */
    const rec = () => { const i = pickI(S, Math.random()), o = S[i][0]; H0.push(i); ha.push(ha[ha.length - 1] + (ev(eA).f(o) ? 1 : 0)); hb.push(hb[hb.length - 1] + (ev(eB).f(o) ? 1 : 0)); cnt[i] = (cnt[i] || 0) + 1; return o; };
    const recount = () => { ha = [0]; hb = [0]; const fa = ev(eA).f, fb = ev(eB).f; H0.forEach((i) => { ha.push(ha[ha.length - 1] + (fa(S[i][0]) ? 1 : 0)); hb.push(hb[hb.length - 1] + (fb(S[i][0]) ? 1 : 0)); }); };
    const show = (o) => { res.textContent = o ? '이번 결과: ' + txt(o) : '아직 해 보지 않았어요. 아래 버튼을 눌러 보세요.'; };
    const lock = (v) => { busy = v; [...run.querySelectorAll('button')].forEach((b) => { if (b.dataset.r) b.disabled = !!v; }); };
    const MAXN = 10000; const go = (n) => {
      if (busy) return; if (H0.length + n > MAXN) return M.cheer('모두 ' + MAXN + '번까지 모을 수 있어요. 처음부터 버튼을 눌러 주세요', 'info'); lock(1); const tk = ++go.t, dn = () => tk !== go.t || dead, end = () => { lock(0); upd(true); };
      if (M.art.quiet()) { let o; for (let i = 0; i < n; i++) o = rec(); draw3(o, 0, () => {}); show(o); return end(); }
      if (n === 1) { const o = rec2(); stopA = draw3(o, cfg.k === 'spin' ? 2300 : cfg.k === 'bag' ? 1300 : 1050, () => { if (dn()) return; commit(); show(o); end(); }); return; }
      if (n === 10) { let k = 0; const nx = () => { if (dn()) return; if (k++ >= 10) return end(); const o = rec(); stopA = draw3(o, 290, () => { if (dn()) return; show(o); upd(); setTimeout(nx, 40); }); }; return nx(); }
      const t0 = performance.now(), ms = n === 100 ? 1500 : 2400; let k = 0, lt = 0, lg = 0; const f = (t) => { if (dn()) return; const p = Math.min(1, (t - t0) / ms), to = Math.round(n * p * p * (3 - 2 * p)); let o; while (k < to) { o = rec(); k++; } if (o && t - lt > 110 && p < 1) { lt = t; if (stopA) stopA(); stopA = draw3(o, 100, () => {}); show(o); } if (t - lg > 60) { lg = t; upd(); } if (p < 1) requestAnimationFrame(f); else { const z = S[H0[H0.length - 1]][0]; if (stopA) stopA(); stopA = draw3(z, 420, () => { if (dn()) return; show(z); end(); }); } }; requestAnimationFrame(f);
    }; go.t = 0;
    /* 한 번 할 때는 멈춘 뒤에 결과를 센다 */
    let pend = null; const rec2 = () => { pend = pickI(S, Math.random()); return S[pend][0]; }, commit = () => { const i = pend, o = S[i][0]; pend = null; H0.push(i); ha.push(ha[ha.length - 1] + (ev(eA).f(o) ? 1 : 0)); hb.push(hb[hb.length - 1] + (ev(eB).f(o) ? 1 : 0)); cnt[i] = (cnt[i] || 0) + 1; };
    const reset = () => { go.t++; if (stopA) { stopA(); stopA = null; } pend = null; H0 = []; ha = [0]; hb = [0]; cnt = []; open = false; lock(0); show(null); };
    /* ---------- 상대도수 꺾은선 ---------- */
    const showP = () => mode === 'one' || open;
    let fit; const chart = (sv, W, H) => {
      M.clear(sv); const n = H0.length, N = n <= 10 ? 10 : n, L = 52, B = 52, X = (v) => L + v / N * (W - L - 20), ids = mode === 'cmp' ? [[ha, eA], [hb, eB]] : [[ha, eA]], hi = Math.max(...ids.map(([hh, id]) => { let m = showP() ? num(prob(cfg, ev(id).f).q) * 1.25 : 0; for (let i = Math.min(10, n); i <= n; i++) if (i) m = Math.max(m, hh[i] / i); return m; })), YM = n < 10 ? 1 : [.2, .4, .6, .8, 1].find((v) => v >= Math.min(1, hi)) || 1, Y = (v) => H - B - v / YM * (H - B - 38), t = (x, y, a, o = {}) => s('text', { x, y, 'text-anchor': 'middle', 'font-size': 16.5, fill: '#16304e', stroke: '#fff', 'stroke-width': 4.5, 'stroke-linejoin': 'round', 'paint-order': 'stroke', 'font-weight': 700, text: a, ...o });
      Array.from({ length: Math.round(YM / (YM <= .2 ? .05 : YM <= .6 ? .1 : .2)) + 1 }, (_, i) => dec(i * (YM <= .2 ? .05 : YM <= .6 ? .1 : .2), 2)).forEach((v) => sv.append(s('path', { d: 'M' + L + ',' + Y(v) + 'H' + (W - 12), stroke: v ? '#d3e4f0' : '#1d3a5c', 'stroke-width': v ? 1 : 2.5 }), t(L - 8, Y(v) + 5, v, { 'text-anchor': 'end' }))); const r = N / (W < 480 ? 4 : 8), p10 = Math.pow(10, Math.floor(Math.log10(r))), u = Math.max(1, [1, 2, 5, 10].map((m) => m * p10).find((x) => x >= r)); for (let v = 0; v <= N; v += u) sv.append(s('path', { d: 'M' + X(v) + ',' + Y(0) + 'v6', stroke: '#1d3a5c', 'stroke-width': 2 }), t(X(v), H - B + 22, v));
      sv.append(s('path', { d: 'M' + L + ',' + Y(0) + 'V22', stroke: '#1d3a5c', 'stroke-width': 2.5 }), t(L - 6, 15, '상대도수', { 'text-anchor': 'start' }), t(W - 14, H - 7, '횟수(번)', { 'text-anchor': 'end' }));
      const ln = (hh, id, c, dash, nm) => { const q = num(prob(cfg, ev(id).f).q); if (showP()) { sv.append(s('path', { d: 'M' + L + ',' + Y(q) + 'H' + (W - 12), stroke: c, 'stroke-width': 2.5, 'stroke-dasharray': '4 6', opacity: .8 })); } if (n) { const st = Math.max(1, Math.floor(n / 420)); let d = ''; for (let i = 1; i <= n; i += st) d += (d ? 'L' : 'M') + X(i).toFixed(1) + ',' + Y(hh[i] / i).toFixed(1); d += 'L' + X(n).toFixed(1) + ',' + Y(hh[n] / n).toFixed(1); sv.append(s('svg', { x: 0, y: 26, width: W, height: H - B - 22, viewBox: '0 26 ' + W + ' ' + (H - B - 22), overflow: 'hidden' }, s('path', { d, fill: 'none', stroke: c, 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-dasharray': dash })), s('circle', { cx: X(n), cy: Y(hh[n] / n), r: 6.5, fill: M.d3.ball(c), stroke: '#fff', 'stroke-width': 2, 'data-d3': 1 })); } return [nm, c, q]; };
      const LL = [ln(ha, eA, '#1565d8', null, mode === 'cmp' ? '(가)' : '')]; if (mode === 'cmp') LL.push(ln(hb, eB, '#d92d3f', '9 4', '(나)')); if (showP()) LL.forEach((x, i) => sv.append(t(W - 12 - (LL.length - 1 - i) * 132, 17, (x[0] ? x[0] + ' 확률 ' : '점선: 계산한 확률 ') + dec(x[2]), { 'text-anchor': 'end', fill: x[1], 'font-weight': 800 })));
    };
    const table = () => { const n = H0.length, sp = showP(); M.clear(tb).append(h('span', { class: 'hd' }, '결과'), h('span', { class: 'hd' }, sp ? '상대도수 (검은 선: 확률)' : '상대도수'), h('span', { class: 'hd r' }, '횟수'), h('span', { class: 'hd r' }, '상대도수')); const G = groups(cfg), P = G.map((g) => num(prob(cfg, g.f).q)), C = G.map((g) => S.reduce((a, x, i) => a + (g.f(x[0]) ? cnt[i] || 0 : 0), 0)), mx = Math.max(.02, ...P, ...C.map((c) => (n ? c / n : 0))); G.forEach((g, i) => tb.append(h('b', null, g.t), h('div', { class: 'b' }, h('i', { style: { width: (n ? C[i] / n / mx * 100 : 0) + '%', background: g.c } }), sp ? h('u', { style: { left: 'calc(' + P[i] / mx * 100 + '% - 1.5px)' } }) : null), h('span', { class: 'r' }, C[i]), h('span', { class: 'r' }, n ? dec(C[i] / n) : '0'))); };
    const sumEl = h('div', { class: 'lp-pr', 'aria-live': 'polite' });
    const upd = () => {
      if (dead) return; fit && fit.redraw(); table(); const n = H0.length, L = (nm, id, hh, c) => { const p = prob(cfg, ev(id).f); return '<b style="color:' + c + '">' + nm + ev(id).t.replace(/다$/, '다') + '</b><br>' + (n ? n + '번 가운데 ' + hh[n] + '번, 상대도수 ' + (Number.isInteger(hh[n] / n * 1000) ? '= ' : '≈ ') + dec(hh[n] / n) : '아직 0번') + (showP() ? '<br>계산한 확률 ' + (Number(p.q.d) === p.T || p.q.d === 1n ? '' : M.fr(p.g, p.T) + ' = ') + fr(p.q) + ' ' + (p.q.d === 1n ? '' : pd(p.q)) : ''); };
      sumEl.innerHTML = L(mode === 'cmp' ? '(가) ' : '', eA, ha, '#1254b4') + (mode === 'cmp' ? '<br>' + L('(나) ', eB, hb, '#b3261e') : '');
      note.textContent = n >= 100 ? '많이 할수록 상대도수가 확률에 가까워지는 경향이 있어요. 하지만 꼭 같아지는 것은 아니고, 잠깐 멀어질 때도 있어요.' : n ? '횟수가 적을 때는 상대도수가 크게 출렁여요. 더 많이 해 보세요.' : '한 번씩 해 보다가 횟수를 늘려 보세요.'; cmpBox();
    };
    /* ---------- 두 규칙 견주기 ---------- */
    const cb = h('div', { class: 'lp-set' }); let cbKey = ''; const cmpBox = () => {
      const key = mode + guess + open + (H0.length > 0) + eA + eB + JSON.stringify(cfg); if (key === cbKey) return; cbKey = key; M.clear(cb); if (mode !== 'cmp') return; const a = num(prob(cfg, ev(eA).f).q), b = num(prob(cfg, ev(eB).f).q), ans = Math.abs(a - b) < 1e-12 ? 'E' : a > b ? 'A' : 'B';
      cb.append(h('b', null, '어느 쪽이 유리할까요? 먼저 짐작해 보세요.'), M.seg([{ value: 'A', label: '(가)' }, { value: 'B', label: '(나)' }, { value: 'E', label: '똑같다' }], guess, (v) => { guess = v; open = false; upd(); }), h('div', { class: 'l1-bar' }, M.btn('계산으로 확인하기', () => { if (!guess) return M.cheer('먼저 짐작을 골라 주세요', 'info'); if (!H0.length) return M.cheer('실험을 먼저 해 보세요', 'info'); open = true; upd(); if (guess === ans) { M.cheer('짐작이 맞았어요!'); M.art.win(svg, 320, 190); } }, 'primary')));
      if (open) cb.append(h('div', { class: 'infobox', html: (guess === ans ? '짐작이 맞았어요. ' : '짐작과 달랐어요. ') + (ans === 'E' ? '두 확률이 같아서 어느 쪽도 유리하지 않은 <b>공평한 규칙</b>이에요. 실험에서는 한쪽이 조금 더 많이 나올 수도 있어요.' : '<b>' + (ans === 'A' ? '(가)' : '(나)') + '</b>의 확률이 더 커서 더 유리해요. 하지만 몇 번 안 할 때는 반대쪽이 더 많이 나올 수도 있어요.') }));
    };
    /* ---------- 꾸미기 ---------- */
    const pm = (nm, v, lo, hi, f) => [h('button', { class: 'btn round', 'aria-label': nm + ' 줄이기', disabled: v <= lo, onclick: () => f(v - 1) }, '−'), h('span', { class: 'n' }, v), h('button', { class: 'btn round', 'aria-label': nm + ' 늘리기', disabled: v >= hi, onclick: () => f(v + 1) }, '+')];
    const setup = () => {
      M.clear(setEl); const nseg = (nm, L, v, f) => setEl.append(h('div', { class: 'lp-row' }, h('span', { class: 'l' }, nm), M.seg(L.map((x) => ({ value: x, label: x + '개' })), v, f)));
      if (cfg.k === 'dice') nseg('주사위', [1, 2], cfg.dice, (v) => { cfg.dice = v; fresh(); }); if (cfg.k === 'coin') nseg('동전', [1, 2, 3], cfg.coin, (v) => { cfg.coin = v; fresh(); });
      if (cfg.k === 'spin') { setEl.append(h('div', { class: 'l1-small' }, '색 동그라미를 누르면 색이 바뀌고, 수는 칸의 크기의 비예요.')); cfg.spin.forEach((x, i) => setEl.append(h('div', { class: 'lp-row' }, h('button', { class: 'lp-sw', 'aria-label': (i + 1) + '번째 칸 색 바꾸기, 지금은 ' + PAL[x.c][0], style: { background: PAL[x.c][1] }, onclick: () => { x.c = (x.c + 1) % 6; fresh(); } }), h('span', { class: 'l' }, PAL[x.c][2]), pm('크기', x.w, 1, 8, (v) => { x.w = v; fresh(); }), cfg.spin.length > 2 ? M.btn('빼기', () => { cfg.spin.splice(i, 1); fresh(); }, 'sm') : null))); setEl.append(h('div', { class: 'l1-bar' }, cfg.spin.length < 8 ? M.btn('칸 더하기', () => { const c = [0, 1, 2, 3, 4, 5].find((k) => !cfg.spin.some((x) => x.c === k)) ?? 0; cfg.spin.push({ c, w: 1 }); fresh(); }, 'sm') : null, M.btn('크기를 똑같이', () => { cfg.spin.forEach((x) => { x.w = 1; }); fresh(); }, 'sm'))); }
      if (cfg.k === 'bag') { const T = sum(cfg.bag); cfg.bag.forEach((n, i) => setEl.append(h('div', { class: 'lp-row' }, h('span', { class: 'lp-sw', 'aria-hidden': 'true', style: { background: PAL[i][1], cursor: 'default' } }), h('span', { class: 'l' }, PAL[i][2]), pm(PAL[i][2] + ' 공', n, 0, Math.min(10, n + 30 - T), (v) => { if (T - n + v < 1) return M.cheer('공이 한 개는 있어야 해요', 'info'); cfg.bag[i] = v; fresh(); })))); setEl.append(h('div', { class: 'l1-small' }, '공은 모두 ' + T + '개예요. 꺼낸 공은 색을 보고 다시 넣어요.')); }
    };
    const evs = () => { const sel = (v, f, nm) => h('label', null, nm, h('select', { onchange: (e) => { f(e.target.value); recount(); open = false; guess = null; upd(); save(); } }, E.map((x) => h('option', { value: x.id, selected: x.id === v }, x.t)))); M.clear(evEl).append(M.seg([{ value: 'one', label: '한 사건 살펴보기' }, { value: 'cmp', label: '두 규칙 견주기' }], mode, (v) => { mode = v; open = false; guess = null; evs(); upd(); save(); }), sel(eA, (v) => { eA = v; }, mode === 'cmp' ? '(가)가 이기는 경우' : '살펴볼 사건'), mode === 'cmp' ? sel(eB, (v) => { eB = v; }, '(나)가 이기는 경우') : ''); };
    const devs = () => { M.clear(dev).append(M.seg(Object.keys(NM).map((k) => ({ value: k, label: NM[k] })), cfg.k, (k) => { cfg.k = k; eA = ''; eB = ''; fresh(); })); };
    const runs = () => { M.clear(run); [1, 10, 100, 1000].forEach((n) => { const b = M.btn(n === 1 ? '한 번 ' + VB[cfg.k] : n + '번', () => go(n), n === 1 ? 'primary' : ''); b.dataset.r = 1; run.append(b); }); run.append(M.btn('처음부터', () => { reset(); guess = null; upd(); }, '')); };
    const fresh = () => { S = space(cfg); E = events(cfg); if (!E.some((x) => x.id === eA)) eA = E[0].id; if (!E.some((x) => x.id === eB)) eB = (E.find((x) => x.id !== eA) || E[0]).id; reset(); guess = null; M.clear(fg); draw3 = mk[cfg.k](); devs(); setup(); evs(); runs(); upd(); save(); };
    const ex = (e) => { cfg = { ...cfg, ...JSON.parse(JSON.stringify(e[1])) }; mode = e[2]; eA = e[3]; eB = e[4]; say.textContent = e[5]; fresh(); };
    stage.append(h('div', { class: 'l1-ex' }, h('b', null, '이렇게 해 보세요'), EX.map((e) => M.btn(e[0], () => ex(e), 'sm'))), say, h('div', { class: 'l1-two' }, h('div', null, out, run, res, gp, note), h('div', { class: 'l1-side' }, M.panel('무엇으로 할까요?', h('div', { class: 'lp-set' }, dev, setEl)), M.panel('살펴보기', evEl, h('div', { style: { height: '10px' } }), sumEl, h('div', { style: { height: '10px' } }), cb), M.panel('결과 모아 보기', tb), h('div', { class: 'l1-bar' }, M.btn('저장한 것 지우고 처음으로', () => { cfg = BASE(); ex(EX[0]); DB.del(); }, 'sm')), h('p', { class: 'l1-small' }, '꾸민 것은 이 기기에만 저장돼요. 결과는 컴퓨터가 만든 난수(무작위 수)로 정해요.'))));
    const sv = DB.get(null); let ok = false; try { const c = sv && sv.cfg; ok = !!(c && mk[c.k] && [1, 2].includes(c.dice) && [1, 2, 3].includes(c.coin) && c.spin.length >= 2 && c.spin.length <= 8 && c.spin.every((x) => PAL[x.c] && x.w >= 1 && x.w <= 8) && c.bag.length === 6 && c.bag.every((n) => n >= 0 && n <= 10) && sum(c.bag) > 0); } catch (e) { ok = false; }
    fit = M.lab1.fit(gp, (w) => Math.max(250, Math.min(340, w * .5)), chart); S = space(cfg); E = events(cfg); if (ok) { cfg = sv.cfg; mode = sv.mode === 'one' ? 'one' : 'cmp'; eA = sv.eA; eB = sv.eB; say.textContent = '지난번에 꾸민 것을 그대로 가져왔어요. 실험은 0번부터 다시 해요.'; fresh(); } else ex(EX[0]); fit.size();
    return () => { dead = true; go.t++; if (stopA) stopA(); fit.stop(); };
  } };

  M.labs.push({ id: 'lab-prob', group: 0, order: 50, title: '확률 실험실', desc: '돌림판과 주사위를 꾸며 1000번까지 해 봐요. 상대도수가 확률에 가까워지는 모습이 보여요.', grade: '2학년', art: () => {
    const v = M.svg(300, 170); v.append(M.art.shadow(96, 152, 62, 8)); const g = s('g', { transform: 'translate(92,82)' }); g.append(s('circle', { r: 66, fill: M.art.mat.metal('#d9b25a'), 'data-d3': 1, filter: 'url(#jm-sh)' })); [[0, 60, 0], [60, 180, 1], [180, 360, 2]].forEach(([a, b, c]) => { const p = (d) => [59 * Math.sin(M.rad(d)), -59 * Math.cos(M.rad(d))]; g.append(s('path', { d: 'M0,0L' + p(a) + 'A59,59 0 0 1 ' + p(b) + 'Z', fill: M.d3.face(PAL[c][1]), stroke: '#fff', 'stroke-width': 2 })); }); g.append(s('circle', { r: 9, fill: M.art.mat.metal('#c7d0da'), 'data-d3': 1 }), s('path', { d: 'M-9,-74Q0,-80 9,-74L0,-50Z', fill: M.d3.face('#d92d3f'), stroke: '#fff', 'stroke-width': 1.5 })); v.append(g);
    v.append(M.art.shadow(222, 138, 44, 9)); const d1 = Die(27); d1.set(mm(rz(.5), UPR[5]), 206, 104); const d2 = Die(23); d2.set(mm(rz(-.4), UPR[2]), 258, 128); v.append(d1.g, M.art.shadow(262, 148, 32, 6), d2.g); return v; } });
})();
