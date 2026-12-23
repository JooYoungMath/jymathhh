/* Ⅰ. 실수와 그 계산 */
(function () {
  const { h, s, r, fr } = M;
  const U = 'u1';

  /* 1. 정사각형으로 제곱근 찾기 */
  M.reg('u1a1', {
    unit: U, sec: 0, page: 12, kind: 'op', title: '정사각형 넓이로 제곱근 찾기',
    concept: `<p>제곱해서 <b>a</b>가 되는 수를 <b>a의 제곱근</b>이라고 해요. 양수 a의 제곱근은 <b>${r('a')}</b>와 <b>−${r('a')}</b> 두 개예요.</p>
      <p>넓이가 a인 정사각형의 한 변의 길이가 바로 ${r('a')}예요. 넓이가 2이면 한 변은 1.4와 1.5 사이 어딘가에 있어요.</p>`,
    mount(el) {
      let A = 2, step = 0.1, side = 1, lo = 0, hi = null;
      const UNIT = 92, O = 20, SZ = 480;
      const svg = M.svg(SZ, SZ);
      for (let i = 0; i <= 5; i++) {
        svg.append(s('line', { x1: O + i * UNIT, y1: SZ - O, x2: O + i * UNIT, y2: SZ - O - 5 * UNIT, stroke: '#e3e8f2' }));
        svg.append(s('line', { x1: O, y1: SZ - O - i * UNIT, x2: O + 5 * UNIT, y2: SZ - O - i * UNIT, stroke: '#e3e8f2' }));
      }
      const sq = s('rect', { x: O, fill: 'rgba(47,111,237,.18)', stroke: '#2f6fed', 'stroke-width': 3 });
      const lbl = s('text', { class: 'sv-lbl', 'text-anchor': 'middle' });
      const albl = s('text', { class: 'sv-lbl', 'text-anchor': 'middle', fill: '#2f6fed' });
      svg.append(sq, lbl, albl);
      const readSide = h('div', { class: 'huge' });
      const readArea = h('div', { class: 'huge' });
      const cmp = h('div', { class: 'big' });
      const range = h('div', { class: 'big' });
      const reveal = h('div', { class: 'infobox', style: { display: 'none' } });
      const sl = M.slider({ label: '한 변의 길이', min: 0, max: 4.5, step: 0.1, value: 1, fmt: (v) => M.num(v, 3), onInput: (v) => { side = v; upd(); } });
      const nudge = (d) => { side = Math.max(0, Math.min(4.5, +(side + d).toFixed(3))); sl.set(side); upd(); };
      function upd() {
        const px = side * UNIT;
        sq.setAttribute('y', SZ - O - px); sq.setAttribute('width', px); sq.setAttribute('height', px);
        lbl.setAttribute('x', O + px / 2); lbl.setAttribute('y', SZ - O - px - 10); lbl.textContent = M.num(side, 3);
        albl.setAttribute('x', O + px / 2); albl.setAttribute('y', SZ - O - px / 2 + 7); albl.textContent = px > 60 ? '넓이 ' + M.num(side * side, 6) : '';
        const a2 = side * side;
        readSide.innerHTML = `한 변 = <span style="color:#2f6fed">${M.num(side, 3)}</span>`;
        readArea.innerHTML = `넓이 = ${M.num(side, 3)}<sup>2</sup> = <span style="color:#2f6fed">${M.num(a2, 6)}</span>`;
        const eps = 1e-9;
        if (Math.abs(a2 - A) < eps) { cmp.innerHTML = `<span class="tag g">딱 맞아요!</span> ${M.num(side, 3)}<sup>2</sup> = ${A}`; M.cheer(`${r(A)} = ${M.num(side, 3)}`); }
        else if (a2 < A) { cmp.innerHTML = `<span class="tag">목표 ${A}보다 작아요</span> 조금 늘려 봐요`; lo = Math.max(lo, side); }
        else { cmp.innerHTML = `<span class="tag r">목표 ${A}보다 커요</span> 조금 줄여 봐요`; hi = hi == null ? side : Math.min(hi, side); }
        const sqrtA = Math.sqrt(A);
        if (Number.isInteger(sqrtA)) range.innerHTML = `찾은 범위: ${M.num(lo, 3)} ≤ ${r(A)} ${hi != null ? '< ' + M.num(hi, 3) : ''}`;
        else range.innerHTML = `찾은 범위: <span style="color:#12a36d">${M.num(lo, 3)}</span> &lt; ${r(A)} &lt; <span style="color:#e5484d">${hi != null ? M.num(hi, 3) : '?'}</span>`;
      }
      const setStep = (st) => { step = st; sl.input.step = st; };
      const setA = (a) => { A = a; lo = 0; hi = null; reveal.style.display = 'none'; upd(); };
      const showReveal = () => {
        const v = Math.sqrt(A);
        reveal.style.display = 'block';
        reveal.innerHTML = Number.isInteger(v)
          ? `<b>${A}의 제곱근</b>: ${v}와 −${v} (제곱해서 ${A}이 되는 수) · 근호 없이 ${r(A)} = ${v}`
          : `<b>${r(A)} = ${v.toFixed(8)}…</b> 소수점 아래가 끝없이 이어지고 반복되지도 않아요.<br><b>${A}의 제곱근</b>: ${r(A)}와 −${r(A)}`;
      };
      el.append(
        h('div', { class: 'ctrls' }, h('b', null, '목표 넓이'), M.seg([2, 3, 5, 9, 10, 16].map((v) => ({ label: '넓이 ' + v, value: v })), 2, setA)),
        h('div', { class: 'row' },
          h('div', { class: 'svgbox', style: { flex: '1 1 380px', maxWidth: '520px' } }, svg),
          h('div', { class: 'col' },
            readSide, readArea, cmp, range,
            sl.el,
            h('div', { class: 'ctrls' }, h('b', null, '움직이는 단위'), M.seg([{ label: '0.1', value: 0.1 }, { label: '0.01', value: 0.01 }, { label: '0.001', value: 0.001 }], 0.1, setStep)),
            h('div', { class: 'ctrls' }, M.btn('− 한 칸', () => nudge(-step)), M.btn('+ 한 칸', () => nudge(step)), M.btn('정답 공개', showReveal, 'primary')),
            reveal)));
      upd();
    },
  });

  /* 2. 크기 순서대로 줄 세우기 */
  const R = (n, c = '') => ({ h: M.r(n, c), t: c + '√' + n, v: (c ? +c : 1) * Math.sqrt(n) });
  const I = (n) => ({ h: M.minus(n), t: M.minus(n), v: n });
  const Nn = (x) => ({ h: '−' + x.h, t: '−' + x.t, v: -x.v });
  const rounds = [
    [R(3), I(2), R(7), I(3), R(10), I(1)],
    [Nn(R(5)), I(-2), I(0), R(0.5), R(2), I(1.5)],
    [R(15), I(3.9), I(4), R(17), R(14), I(3.5)],
    [Nn(R(10)), I(-3), Nn(R(8)), R(8), I(3), R(10)],
    [{ h: fr(1, 3), t: '1/3', v: 1 / 3 }, { h: M.r(fr(1, 4)), t: '√(1/4)', v: 0.5 }, R(0.3), I(0.6), R(0.4), I(0.7)],
  ];
  M.reg('u1a2', {
    unit: U, sec: 1, page: 16, kind: 'game', title: '작은 수부터 줄 세우기',
    concept: `<p>a, b가 양수일 때 <b>a &lt; b 이면 ${r('a')} &lt; ${r('b')}</b>예요.</p>
      <p>정수와 비교할 때는 정수를 근호로 바꿔요. 예) 3 = ${r(9)} 이므로 ${r(8)} &lt; 3 &lt; ${r(10)}. 음수끼리는 절댓값이 클수록 작아요.</p>`,
    mount(el) {
      let ri = 0, next = 0, miss = 0, order = [];
      const info = h('div', { class: 'ctrls' });
      const cards = h('div', { class: 'cards' });
      const slots = h('div', { class: 'slots' });
      const lineBox = h('div', { class: 'svgbox', style: { display: 'none', marginTop: '14px' } });
      function load(i) {
        ri = i; next = 0; miss = 0;
        const set = rounds[ri];
        order = set.slice().sort((a, b) => a.v - b.v);
        M.clear(cards); M.clear(slots); lineBox.style.display = 'none';
        slots.append(h('span', { class: 'muted' }, '가장 작은 수부터 차례로 카드를 눌러요'));
        M.shuffle(set).forEach((it) => {
          const c = h('button', { class: 'ncard', html: it.h, onclick: () => pick(it, c) });
          cards.append(c);
        });
        drawInfo();
      }
      function drawInfo() {
        M.clear(info).append(M.seg(rounds.map((_, i) => ({ label: `${i + 1}라운드`, value: i })), ri, load), h('span', { class: 'tag' }, `실수 ${miss}번`));
      }
      function pick(it, c) {
        if (it !== order[next]) { miss++; M.shake(c); M.cheer('더 작은 수가 있어요', 'bad'); drawInfo(); return; }
        if (next === 0) M.clear(slots);
        if (next > 0) slots.append(h('span', { class: 'lt' }, '<'));
        slots.append(h('div', { class: 'slot', html: it.h + `<small>≈ ${M.num(it.v, 3)}</small>` }));
        c.classList.add('used');
        next++;
        if (next === order.length) { M.cheer(miss === 0 ? '완벽해요!' : '완성!'); drawLine(); }
      }
      function drawLine() {
        const W = 900, H = 130, lo = Math.floor(order[0].v) - 0.5, hiV = Math.ceil(order[order.length - 1].v) + 0.5;
        const X = (v) => 40 + (v - lo) / (hiV - lo) * (W - 80);
        const svg = M.svg(W, H);
        svg.append(s('line', { x1: 20, y1: 70, x2: W - 20, y2: 70, stroke: '#4b5468', 'stroke-width': 2.5 }));
        for (let k = Math.ceil(lo); k <= hiV; k++) svg.append(s('line', { x1: X(k), y1: 64, x2: X(k), y2: 76, stroke: '#4b5468', 'stroke-width': 2 }), s('text', { x: X(k), y: 98, class: 'tick', 'text-anchor': 'middle', text: M.minus(k) }));
        if (hiV - lo < 3) for (let k = Math.ceil(lo * 10) / 10; k <= hiV; k = +(k + 0.1).toFixed(1)) if (!Number.isInteger(k)) svg.append(s('line', { x1: X(k), y1: 67, x2: X(k), y2: 73, stroke: '#9aa3b5' }));
        order.forEach((it, i) => {
          const y = i % 2 ? 36 : 22;
          svg.append(s('circle', { cx: X(it.v), cy: 70, r: 7, fill: '#2f6fed' }), s('line', { x1: X(it.v), y1: 62, x2: X(it.v), y2: y + 4, stroke: '#2f6fed' }), s('text', { x: X(it.v), y, 'text-anchor': 'middle', 'font-weight': 800, 'font-size': 17, fill: '#172033', text: it.t }));
        });
        M.clear(lineBox).append(svg); lineBox.style.display = 'block';
      }
      el.append(info, h('div', { style: { margin: '16px 0' } }, cards), slots, lineBox);
      load(0);
    },
  });

  /* 3. √(a²)은 항상 양수? */
  M.reg('u1a3', {
    unit: U, sec: 1, page: 17, kind: 'op', title: '√a²은 항상 a일까?',
    concept: `<p><b>(${r('a')})² = a</b>, <b>${r('a²')} = |a|</b>예요. 근호를 씌운 값은 항상 0 이상이라서</p>
      <ul><li>a ≥ 0 이면 ${r('a²')} = a</li><li>a &lt; 0 이면 ${r('a²')} = <b>−a</b> (음수에 −를 붙여 양수로 만들어요)</li></ul>`,
    mount(el) {
      const out = h('div', { class: 'col', style: { gap: '18px' } });
      const svg = M.svg(900, 150);
      const W = 900, X = (v) => 450 + v * 62;
      const pa = s('circle', { r: 11, cy: 80, fill: '#e5484d' });
      const pb = s('circle', { r: 11, cy: 80, fill: '#12a36d' });
      const la = s('text', { y: 50, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#e5484d' });
      const lb = s('text', { y: 125, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#12a36d' });
      const arc = s('path', { fill: 'none', stroke: '#9aa3b5', 'stroke-width': 2, 'stroke-dasharray': '6 5' });
      svg.append(s('line', { x1: 20, y1: 80, x2: W - 20, y2: 80, stroke: '#4b5468', 'stroke-width': 2.5 }));
      for (let k = -6; k <= 6; k++) svg.append(s('line', { x1: X(k), y1: 74, x2: X(k), y2: 86, stroke: '#4b5468', 'stroke-width': 2 }), s('text', { x: X(k), y: 104, class: 'tick', 'text-anchor': 'middle', text: M.minus(k) }));
      svg.append(arc, pa, pb, la, lb);
      const sl = M.slider({ label: 'a의 값', min: -6, max: 6, step: 1, value: -3, onInput: upd });
      function upd() {
        const a = sl.get(), A = Math.abs(a);
        pa.setAttribute('cx', X(a)); la.setAttribute('x', X(a)); la.textContent = 'a = ' + M.minus(a);
        pb.setAttribute('cx', X(A)); lb.setAttribute('x', X(A)); lb.textContent = '√a² = ' + A;
        arc.setAttribute('d', a < 0 ? `M${X(a)},70 Q${(X(a) + X(A)) / 2},10 ${X(A)},70` : '');
        const aS = a < 0 ? `(${M.minus(a)})` : a;
        M.clear(out).append(
          h('div', { class: 'eq', html: `${r(aS + '<sup>2</sup>')} = ${r(a * a)} = <span class="good">${A}</span>` }),
          h('div', { class: 'big', html: a < 0
            ? `a = ${M.minus(a)} &lt; 0 이므로 ${r('a²')} = <b class="badc">−a</b> = −(${M.minus(a)}) = ${A}`
            : `a = ${a} ≥ 0 이므로 ${r('a²')} = <b class="good">a</b> = ${a}` }),
          h('div', { class: 'muted', html: '빨간 점(a)이 음수여도 초록 점(결과)은 항상 0 이상이에요.' }));
      }
      el.append(sl.el, h('div', { class: 'svgbox', style: { margin: '14px 0' } }, svg), out,
        M.panel('바로 확인', h('div', { class: 'big', html: `x &lt; 2 일 때, ${r('(x−2)²')} = ?` }),
          M.btn('정답 보기', (e) => { e.target.outerHTML = `<div class="big good">x − 2 &lt; 0 이므로 −(x − 2) = 2 − x</div>`; }, 'primary')));
      upd();
    },
  });

  /* 4. 수직선 위에 무리수 작도 */
  M.reg('u1a4', {
    unit: U, sec: 2, page: 22, kind: 'op', title: '수직선 위에 무리수 찍기',
    concept: `<p>무리수도 수직선 위의 한 점으로 나타낼 수 있어요. 직각삼각형의 빗변(피타고라스 정리)을 컴퍼스로 옮기면 돼요.</p>
      <p>수직선은 유리수와 무리수, 즉 <b>실수</b>로 빈틈없이 꽉 차 있어요.</p>`,
    mount(el) {
      const opts = [
        { k: '√2', x0: 0, a: 1, b: 1, dir: 1 }, { k: '−√2', x0: 0, a: 1, b: 1, dir: -1 },
        { k: '√5', x0: 0, a: 2, b: 1, dir: 1 }, { k: '√10', x0: 0, a: 3, b: 1, dir: 1 },
        { k: '1+√2', x0: 1, a: 1, b: 1, dir: 1 }, { k: '−1−√5', x0: -1, a: 2, b: 1, dir: -1 },
      ];
      let o = opts[0], st = 0, anim = null;
      const W = 960, H = 380, BY = 300, UN = 100, X = (v) => W / 2 + v * UN, Y = (v) => BY - v * UN;
      const svg = M.svg(W, H);
      const layer = s('g');
      svg.append(s('line', { x1: 10, y1: BY, x2: W - 10, y2: BY, stroke: '#4b5468', 'stroke-width': 3 }));
      for (let k = -4; k <= 4; k++) svg.append(s('line', { x1: X(k), y1: BY - 8, x2: X(k), y2: BY + 8, stroke: '#4b5468', 'stroke-width': 2.5 }), s('text', { x: X(k), y: BY + 34, 'text-anchor': 'middle', 'font-size': 20, fill: '#4b5468', 'font-weight': 700, text: M.minus(k) }));
      svg.append(layer);
      const cap = h('div', { class: 'big', style: { minHeight: '84px' } });
      const prev = M.btn('◀ 이전', () => go(st - 1), 'ghost');
      const nxt = M.btn('다음 단계 ▶', () => go(st + 1), 'primary');
      function go(n) { st = Math.max(0, Math.min(4, n)); draw(); }
      function draw() {
        cancelAnimationFrame(anim);
        M.clear(layer);
        const { x0, a, b, dir } = o, d = Math.sqrt(a * a + b * b), x1 = x0 + dir * a;
        const caps = [
          `수직선 위에 <b>${o.k}</b>에 대응하는 점을 찍어 볼까요? 기준점은 <b>${M.minus(x0)}</b>이에요.`,
          `기준점 ${M.minus(x0)}에서 가로 ${a}, 세로 ${b}인 직사각형을 그려요.`,
          `대각선의 길이 = ${r(`${a}<sup>2</sup> + ${b}<sup>2</sup>`)} = <b>${r(a * a + b * b)}</b> (피타고라스 정리)`,
          `컴퍼스 바늘을 ${M.minus(x0)}에 꽂고, 대각선을 수직선까지 돌려요.`,
          `만나는 점이 바로 <b style="color:#e5484d">${o.k}</b> ≈ ${M.num(x0 + dir * d, 4)} 이에요!`,
        ];
        cap.innerHTML = `<span class="tag">${st}/4</span> ` + caps[st];
        prev.disabled = st === 0; nxt.disabled = st === 4;
        layer.append(s('circle', { cx: X(x0), cy: BY, r: 7, fill: '#172033' }));
        if (st >= 1) {
          layer.append(s('rect', { x: Math.min(X(x0), X(x1)), y: Y(b), width: a * UN, height: b * UN, fill: 'rgba(47,111,237,.1)', stroke: '#2f6fed', 'stroke-width': 3 }));
          layer.append(s('text', { x: (X(x0) + X(x1)) / 2, y: BY + 58, 'text-anchor': 'middle', 'font-size': 18, fill: '#2f6fed', 'font-weight': 800, text: '가로 ' + a }));
          layer.append(s('text', { x: X(x1) + dir * 14, y: Y(b / 2) + 6, 'text-anchor': dir > 0 ? 'start' : 'end', 'font-size': 18, fill: '#2f6fed', 'font-weight': 800, text: '세로 ' + b }));
        }
        if (st >= 2) {
          layer.append(s('line', { x1: X(x0), y1: BY, x2: X(x1), y2: Y(b), stroke: '#e5484d', 'stroke-width': 4 }));
          layer.append(s('text', { x: (X(x0) + X(x1)) / 2 - dir * 16, y: Y(b / 2) - 12, 'text-anchor': 'middle', 'font-size': 22, fill: '#e5484d', 'font-weight': 800, text: '√' + (a * a + b * b) }));
        }
        if (st >= 3) {
          const ang0 = Math.atan2(b, dir * a), angEnd = dir > 0 ? 0 : Math.PI;
          const arc = s('path', { fill: 'none', stroke: '#e5484d', 'stroke-width': 2.5, 'stroke-dasharray': '7 6' });
          const rad = s('line', { x1: X(x0), y1: BY, stroke: '#e5484d', 'stroke-width': 3, opacity: .6 });
          const tip = s('circle', { r: 6, fill: '#e5484d' });
          layer.append(arc, rad, tip);
          const setT = (t) => {
            const ang = ang0 + (angEnd - ang0) * t;
            const px = X(x0) + d * UN * Math.cos(ang), py = BY - d * UN * Math.sin(ang);
            const sx = X(x0) + d * UN * Math.cos(ang0), sy = BY - d * UN * Math.sin(ang0);
            arc.setAttribute('d', `M${sx},${sy} A${d * UN},${d * UN} 0 0 ${dir > 0 ? 1 : 0} ${px},${py}`);
            rad.setAttribute('x2', px); rad.setAttribute('y2', py); tip.setAttribute('cx', px); tip.setAttribute('cy', py);
          };
          if (st === 3) { const t0 = performance.now(); const tick = (now) => { const t = Math.min(1, (now - t0) / 1400); setT(t); if (t < 1) anim = requestAnimationFrame(tick); }; anim = requestAnimationFrame(tick); }
          else setT(1);
        }
        if (st >= 4) {
          const px = X(x0 + dir * d);
          layer.append(s('circle', { cx: px, cy: BY, r: 10, fill: '#e5484d', stroke: '#fff', 'stroke-width': 3 }));
          layer.append(s('rect', { x: px - 52, y: BY + 44, width: 104, height: 34, rx: 10, fill: '#e5484d' }));
          layer.append(s('text', { x: px, y: BY + 68, 'text-anchor': 'middle', 'font-size': 21, fill: '#fff', 'font-weight': 800, text: o.k }));
        }
      }
      el.append(h('div', { class: 'ctrls' }, h('b', null, '찍을 수'), M.seg(opts.map((x) => ({ label: x.k, value: x })), o, (v) => { o = v; st = 0; draw(); })),
        h('div', { class: 'svgbox' }, svg), h('div', { style: { margin: '14px 0' } }, cap), h('div', { class: 'ctrls' }, prev, nxt));
      draw();
      return () => cancelAnimationFrame(anim);
    },
  });

  /* 5. 유리수 vs 무리수 */
  const Q = (html, bin, why) => ({ html, bin, why });
  M.reg('u1a5', {
    unit: U, sec: 2, page: 20, kind: 'game', title: '유리수일까, 무리수일까?',
    concept: `<p><b>유리수</b>: 분수 ${fr('a', 'b')} (a, b는 정수, b≠0) 꼴로 나타낼 수 있는 수. 유한소수와 순환소수는 유리수예요.</p>
      <p><b>무리수</b>: 순환하지 않는 무한소수. 예) ${r(2)}, π. 근호가 있다고 다 무리수는 아니에요! ${r(4)} = 2</p>`,
    mount(el) {
      el.append(M.sortGame({
        rounds: 12,
        prompt: '화면의 수를 보고 다 같이 외쳐 보세요. 유리수? 무리수?',
        bins: [{ key: 'q', label: '유리수', sub: '분수로 나타낼 수 있어요', color: '#2f6fed' }, { key: 'i', label: '무리수', sub: '순환하지 않는 무한소수', color: '#e5484d' }],
        items: [
          Q(r(4), 'q', `${r(4)} = 2 이므로 유리수`), Q(r(7), 'i', '7은 제곱수가 아니므로 무리수'), Q('π', 'i', 'π = 3.141592… 순환하지 않는 무한소수'),
          Q('0.333…', 'q', `순환소수 0.333… = ${fr(1, 3)}`), Q('−' + r(9), 'q', `−${r(9)} = −3`), Q('1.010010001…', 'i', '1 사이의 0이 하나씩 늘어나서 순환하지 않아요'),
          Q(r('0.09'), 'q', `${r('0.09')} = 0.3`), Q('2 + ' + r(3), 'i', '유리수 + 무리수 = 무리수'), Q(r(12), 'i', `${r(12)} = 2${r(3)}`),
          Q('0', 'q', `0 = ${fr(0, 1)}`), Q('−' + fr(5, 7), 'q', '분수이므로 유리수'), Q(r('0.4'), 'i', `0.4 = ${fr(2, 5)}는 제곱수가 아니에요`),
          Q('π − 3', 'i', '0.141592… 여전히 순환하지 않아요'), Q('3.14', 'q', `유한소수 3.14 = ${fr(314, 100)}`), Q(r(fr(16, 25)), 'q', `${r(fr(16, 25))} = ${fr(4, 5)}`),
          Q('0.1212…', 'q', `순환소수 = ${fr(12, 99)}`), Q(r(0.1), 'i', `0.1 = ${fr(1, 10)}, 제곱수가 아니에요`), Q(r(49) + ' − 5', 'q', '7 − 5 = 2'),
        ],
      }));
    },
  });

  /* 6. 같은 값 짝 찾기 (도둑을 잡아라 변형) */
  const pairs = [
    [`${r(2)} × ${r(3)}`, r(6)], [`2${r(3)}`, r(12)], [`3${r(2)}`, r(18)], [`2${r(5)}`, r(20)], [`${r(5)} × ${r(5)}`, '5'],
    [`${r(12)} ÷ ${r(3)}`, '2'], [`${r(27)} ÷ ${r(3)}`, '3'], [r(fr(3, 4)), fr(r(3), 2)], [fr(1, r(2)), fr(r(2), 2)], [`5${r(2)}`, r(50)],
    [`${r(2)} × ${r(8)}`, '4'], [`${r(15)} ÷ ${r(5)}`, r(3)], [fr(4, r(2)), `2${r(2)}`], [`${r(3)} × ${r(7)}`, r(21)],
  ];
  M.reg('u1a6', {
    unit: U, sec: 3, page: 32, kind: 'game', title: '값이 같은 카드 짝 찾기',
    concept: `<p><b>곱셈</b>: ${r('a')} × ${r('b')} = ${r('ab')}, &nbsp; ${r('a²b')} = a${r('b')}</p>
      <p><b>나눗셈</b>: ${r('a')} ÷ ${r('b')} = ${r(fr('a', 'b'))} &nbsp; (a &gt; 0, b &gt; 0)</p>
      <p>교과서 32쪽 ‘도둑을 잡아라!’처럼 값이 같은 카드끼리 짝을 지어요. 학생들이 번호로 외치면 선생님이 뒤집어 주세요.</p>`,
    mount(el) {
      let open = [], moves = 0, found = 0, lock = false;
      const grid = h('div', { class: 'mem' });
      const stat = h('div', { class: 'ctrls' });
      const tm = M.timer(120);
      function deal() {
        open = []; moves = 0; found = 0; lock = false;
        const chosen = M.shuffle(pairs).slice(0, 8);
        const deck = M.shuffle(chosen.flatMap((p, i) => [{ id: i, html: p[0] }, { id: i, html: p[1] }]));
        M.clear(grid);
        deck.forEach((c, k) => {
          const b = h('button', { class: 'mcard' }, h('div', { class: 'in' }, h('div', { class: 'ba' }, k + 1), h('div', { class: 'fa', html: c.html })));
          b.onclick = () => flip(b, c);
          grid.append(b);
        });
        upd();
      }
      function upd() { M.clear(stat).append(h('span', { class: 'tag' }, `뒤집은 횟수 ${moves}`), h('span', { class: 'tag g' }, `찾은 짝 ${found} / 8`), tm.el, M.btn('새 카드 섞기', deal, 'ghost')); }
      function flip(b, c) {
        if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
        b.classList.add('open'); open.push([b, c]);
        if (open.length === 2) {
          moves++;
          const [[b1, c1], [b2, c2]] = open;
          if (c1.id === c2.id) { setTimeout(() => { b1.classList.add('done'); b2.classList.add('done'); found++; upd(); M.cheer(found === 8 ? '모두 찾았어요!' : '짝 성공!'); }, 450); open = []; }
          else { lock = true; setTimeout(() => { b1.classList.remove('open'); b2.classList.remove('open'); open = []; lock = false; }, 1300); }
          upd();
        }
      }
      el.append(stat, grid);
      deal();
      return () => tm.stop();
    },
  });

  /* 7. 분모의 유리화 */
  M.reg('u1a7', {
    unit: U, sec: 4, page: 35, kind: 'step', title: '분모의 유리화 한 단계씩',
    concept: `<p>분모에 근호가 있으면 <b>분모와 분자에 같은 수</b>를 곱해서 분모를 유리수로 바꿔요. 이것을 <b>분모의 유리화</b>라고 해요.</p>
      <p>${fr('a', r('b'))} = ${fr(`a × ${r('b')}`, `${r('b')} × ${r('b')}`)} = ${fr(`a${r('b')}`, 'b')} &nbsp; (분모와 분자에 같은 수를 곱해도 값은 그대로)</p>`,
    mount(el) {
      const st = M.stepper([
        { title: fr(1, r(2)), steps: [{ html: fr(1, r(2)) }, { html: fr(`1 × <span class="badc">${r(2)}</span>`, `${r(2)} × <span class="badc">${r(2)}</span>`), note: `분모와 분자에 똑같이 ${r(2)}를 곱해요` }, { html: fr(r(2), 2), note: `${r(2)} × ${r(2)} = 2 이므로 분모가 유리수가 됐어요` }] },
        { title: fr(3, r(3)), steps: [{ html: fr(3, r(3)) }, { html: fr(`3 × <span class="badc">${r(3)}</span>`, `${r(3)} × <span class="badc">${r(3)}</span>`), note: `분모와 분자에 ${r(3)}을 곱해요` }, { html: `${fr(`3${r(3)}`, 3)} = ${r(3)}`, note: '3으로 약분해요' }] },
        { title: fr(r(5), r(2)), steps: [{ html: fr(r(5), r(2)) }, { html: fr(`${r(5)} × <span class="badc">${r(2)}</span>`, `${r(2)} × <span class="badc">${r(2)}</span>`), note: `분모와 분자에 ${r(2)}를 곱해요` }, { html: fr(r(10), 2), note: `${r(5)} × ${r(2)} = ${r(10)}` }] },
        { title: fr(2, `3${r(2)}`), steps: [{ html: fr(2, `3${r(2)}`) }, { html: fr(`2 × <span class="badc">${r(2)}</span>`, `3${r(2)} × <span class="badc">${r(2)}</span>`), note: `근호 부분인 ${r(2)}만 곱하면 충분해요` }, { html: fr(`2${r(2)}`, 6), note: `3 × 2 = 6` }, { html: fr(r(2), 3), note: '2로 약분해요' }] },
        { title: fr(r(3), r(12)), steps: [{ html: fr(r(3), r(12)) }, { html: fr(r(3), `2${r(3)}`), note: `먼저 ${r(12)} = 2${r(3)}로 간단히 해요` }, { html: fr(1, 2), note: `${r(3)}끼리 약분하면 끝! 유리화보다 약분이 먼저일 때도 있어요` }] },
        { title: fr(6, r(8)), steps: [{ html: fr(6, r(8)) }, { html: fr(6, `2${r(2)}`), note: `${r(8)} = 2${r(2)}` }, { html: fr(3, r(2)), note: '2로 약분' }, { html: fr(`3 × ${r(2)}`, `${r(2)} × ${r(2)}`), note: `분모와 분자에 ${r(2)}를 곱해요` }, { html: fr(`3${r(2)}`, 2) }] },
      ]);
      el.append(st.el, h('p', { class: 'muted' }, '키보드 → 키나 스페이스바로 다음 단계를 넘길 수 있어요.'));
      return st.cleanup;
    },
  });

  /* 8. 같은 √끼리 모으기 */
  const COL = { 1: '#7b8496', 2: '#2f6fed', 3: '#e5484d', 5: '#12a36d', 7: '#7a4ff0' };
  const termHTML = (c, n, first) => {
    const sign = c < 0 ? '−' : first ? '' : '+';
    const a = Math.abs(c);
    if (n === 1) return sign + a;
    return sign + (a === 1 ? '' : a) + r(n);
  };
  M.reg('u1a8', {
    unit: U, sec: 5, page: 38, kind: 'op', title: '같은 √끼리 모으기',
    concept: `<p>근호 안의 수가 같은 것끼리만 더하고 뺄 수 있어요. 문자의 동류항처럼 생각하면 쉬워요.</p>
      <p>2a + 3a = 5a 처럼 &nbsp; 2${r(3)} + 3${r(3)} = 5${r(3)} &nbsp; 하지만 ${r(2)} + ${r(3)} ≠ ${r(5)}</p>
      <p>근호 안을 먼저 간단히 하면 숨어 있던 같은 종류가 보여요. ${r(12)} = 2${r(3)}</p>`,
    mount(el) {
      const probs = [
        [[3, 2], [5, 2], [-1, 2]],
        [[2, 3], [1, 12]],
        [[1, 8], [1, 18], [-1, 2]],
        [[4, 3], [2, 2], [-1, 3], [1, 8]],
        [[1, 27], [-1, 12], [1, 50], [-1, 18]],
        [[3, 1], [2, 5], [-1, 1], [1, 20]],
      ];
      let pi = 0, ph = 0;
      const area = h('div', { class: 'chips', style: { fontSize: '1rem' } });
      const msg = h('div', { class: 'big', style: { minHeight: '50px', margin: '10px 0' } });
      const btns = h('div', { class: 'ctrls' });
      const simp = (t) => { const [c, n] = t; const [k, m] = M.simpSqrt(n); return [c * k, m]; };
      function render() {
        const p = probs[pi];
        M.clear(area);
        const sTerms = p.map(simp);
        if (ph === 0) {
          p.forEach(([c, n], i) => area.append(h('span', { class: 'chip', style: { '--cc': M.simpSqrt(n)[1] === n ? COL[n] || '#7b8496' : '#9aa3b5' }, html: termHTML(c, n, i === 0) })));
          msg.innerHTML = '같은 색끼리 모을 수 있어요. 회색 카드는 근호 안을 간단히 해야 정체가 보여요.';
        } else if (ph === 1) {
          sTerms.forEach(([c, n], i) => area.append(h('span', { class: 'chip', style: { '--cc': COL[n] || '#7b8496' }, html: termHTML(c, n, i === 0) })));
          const changed = p.filter((t) => M.simpSqrt(t[1])[0] > 1);
          msg.innerHTML = changed.length ? changed.map(([c, n]) => `${r(n)} = ${M.sqrtHTML(n)}`).join(', &nbsp; ') : '이미 근호 안이 가장 간단해요.';
        } else {
          const groups = [];
          sTerms.forEach(([c, n]) => { let g = groups.find((x) => x.n === n); if (!g) groups.push((g = { n, cs: [] })); g.cs.push(c); });
          groups.forEach((g, gi) => {
            const grp = h('div', { class: 'chipgrp', style: { '--cc': COL[g.n] || '#7b8496' } });
            g.cs.forEach((c, i) => grp.append(h('span', { class: 'chip', style: { '--cc': COL[g.n] || '#7b8496' }, html: termHTML(c, g.n, i === 0 && gi === 0) })));
            area.append(grp);
          });
          if (ph === 2) msg.innerHTML = '같은 종류끼리 모았어요. 이제 계수끼리 계산해요.';
          else {
            const parts = groups.map((g) => ({ n: g.n, c: g.cs.reduce((a, b) => a + b, 0), cs: g.cs }));
            const work = parts.map((g) => `(${g.cs.map((c, i) => (i === 0 ? M.minus(c) : c < 0 ? ' − ' + -c : ' + ' + c)).join('')})${g.n === 1 ? '' : r(g.n)}`).join(' + ');
            const res = parts.filter((g) => g.c !== 0).map((g, i) => termHTML(g.c, g.n, i === 0)).join(' ').replace(/\+/g, ' + ').replace(/−/g, ' − ') || '0';
            msg.innerHTML = `${work} = <span class="good">${res}</span>`;
            M.cheer('계산 끝!');
          }
        }
        M.clear(btns).append(
          M.btn('① 근호 안 간단히', () => { ph = 1; render(); }, ph === 0 ? 'primary' : ''),
          M.btn('② 같은 것끼리 모으기', () => { ph = 2; render(); }, ph === 1 ? 'primary' : ''),
          M.btn('③ 계산하기', () => { ph = 3; render(); }, ph === 2 ? 'primary' : ''),
          M.btn('처음으로', () => { ph = 0; render(); }, 'ghost'));
      }
      el.append(h('div', { class: 'ctrls' }, h('b', null, '문제'), M.seg(probs.map((p, i) => ({ label: `${i + 1}번`, value: i })), 0, (v) => { pi = v; ph = 0; render(); })),
        h('div', { class: 'panel', style: { margin: '10px 0' } }, area), msg, btns,
        h('div', { class: 'ctrls muted' }, '색 안내: ', ...[[2, '√2 묶음'], [3, '√3 묶음'], [5, '√5 묶음'], [1, '유리수']].map(([n, t]) => h('span', { class: 'tag', style: { background: COL[n], color: '#fff' } }, t))));
      render();
    },
  });

  /* 9. 보스 퀴즈 */
  M.reg('u1a9', {
    unit: U, sec: 6, page: 42, kind: 'quiz', title: 'Ⅰ단원 보스 퀴즈',
    concept: '<p>단원 마무리하기 전에 핵심만 빠르게 확인해요. 모둠별로 답을 들게 한 뒤 하나씩 눌러 보세요.</p>',
    mount(el) {
      el.append(M.quiz([
        { q: '49의 제곱근은?', choices: ['7', '−7', '±7', r(7)], a: 2, ex: '제곱해서 49가 되는 수는 7과 −7 두 개예요. (“제곱근 49”라고 하면 ' + r(49) + ' = 7)' },
        { q: `${r('(−5)²')}의 값은?`, choices: ['−5', '5', '±5', '25'], a: 1, ex: `${r('(−5)²')} = ${r(25)} = 5. 근호를 씌운 값은 0 이상이에요.` },
        { q: '다음 중 무리수는?', choices: [r('0.04'), '0.333…', r(fr(9, 4)), r(8)], a: 3, ex: `${r(8)} = 2${r(2)} 는 무리수. 나머지는 0.2, ${fr(1, 3)}, ${fr(3, 2)}로 유리수예요.` },
        { q: '다음 중 가장 큰 수는?', choices: ['3', r(8), r(10), `2${r(2)}`], a: 2, ex: `3 = ${r(9)}, 2${r(2)} = ${r(8)} 이므로 ${r(10)}이 가장 커요.` },
        { q: `${r(3)} × ${r(12)} = ?`, choices: ['6', r(15), '36', `3${r(2)}`], a: 0, ex: `${r(36)} = 6` },
        { q: `${fr(6, r(3))}의 분모를 유리화하면?`, choices: [`2${r(3)}`, `6${r(3)}`, r(2), `3${r(2)}`], a: 0, ex: `${fr(`6${r(3)}`, 3)} = 2${r(3)}` },
        { q: `${r(12)} + ${r(27)} = ?`, choices: [r(39), `5${r(3)}`, `6${r(3)}`, `13${r(3)}`], a: 1, ex: `2${r(3)} + 3${r(3)} = 5${r(3)}` },
        { q: `${r(2)} = 1.414일 때, ${r(200)}의 값은?`, choices: ['14.14', '141.4', '4.47', '1.414'], a: 0, ex: `${r(200)} = ${r('100 × 2')} = 10${r(2)} = 14.14` },
      ]));
    },
  });
})();
