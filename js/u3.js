/* Ⅲ. 이차방정식 */
(function () {
  const { h, s, r, fr } = M;
  const U = 'u3';
  const sp = (t) => t.replace(/²/g, '<sup>2</sup>');

  /* 1. 대입해서 해 찾기: 저울 */
  M.reg('u3a1', {
    unit: U, sec: 0, page: 82, kind: 'op', title: 'x를 넣어 보며 해 찾기',
    concept: `<p>(x에 대한 이차식) = 0 꼴로 나타낼 수 있는 방정식을 <b>이차방정식</b>이라고 해요.</p><p>이차방정식을 참이 되게 하는 x의 값이 <b>해(근)</b>예요. x에 값을 하나씩 넣어서 좌변이 0이 되는지, 즉 저울이 수평이 되는지 확인해 봐요.</p>`,
    mount(el) {
      const E = [
        { t: 'x² − 5x + 6 = 0', f: (x) => x * x - 5 * x + 6, roots: [2, 3], sub: (q) => `${q}<sup>2</sup> − 5 × ${q} + 6` },
        { t: 'x² − x − 6 = 0', f: (x) => x * x - x - 6, roots: [-2, 3], sub: (q) => `${q}<sup>2</sup> − ${q} − 6` },
        { t: 'x² − 4 = 0', f: (x) => x * x - 4, roots: [-2, 2], sub: (q) => `${q}<sup>2</sup> − 4` },
        { t: 'x² + 2x + 1 = 0', f: (x) => x * x + 2 * x + 1, roots: [-1], sub: (q) => `${q}<sup>2</sup> + 2 × ${q} + 1` },
        { t: 'x² − 3x = 0', f: (x) => x * x - 3 * x, roots: [0, 3], sub: (q) => `${q}<sup>2</sup> − 3 × ${q}` },
        { t: '2x² − 3x − 2 = 0', f: (x) => 2 * x * x - 3 * x - 2, roots: [-0.5, 2], sub: (q) => `2 × ${q}<sup>2</sup> − 3 × ${q} − 2` },
      ];
      let e = E[0], found = new Set();
      const W = 640, H = 330, CX = 320, PY = 120;
      const svg = M.svg(W, H);
      svg.append(s('path', { d: `M${CX - 40},300 L${CX},${PY + 8} L${CX + 40},300 Z`, fill: '#9aa6b8' }), s('rect', { x: CX - 90, y: 296, width: 180, height: 16, rx: 6, fill: '#9aa6b8' }));
      const beam = s('g', { style: 'transition: transform .5s; transform-origin: 320px 120px' });
      const mkPan = (gx, label) => {
        const g = s('g');
        g.append(s('line', { x1: gx, y1: PY, x2: gx - 60, y2: PY + 90, stroke: '#4b5468', 'stroke-width': 2 }), s('line', { x1: gx, y1: PY, x2: gx + 60, y2: PY + 90, stroke: '#4b5468', 'stroke-width': 2 }));
        g.append(s('path', { d: `M${gx - 80},${PY + 90} H${gx + 80} Q${gx + 70},${PY + 125} ${gx},${PY + 125} Q${gx - 70},${PY + 125} ${gx - 80},${PY + 90} Z`, fill: '#e7edf7', stroke: '#4b5468', 'stroke-width': 2 }));
        const t = s('text', { x: gx, y: PY + 80, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#172033' });
        g.append(t, s('text', { x: gx, y: PY + 116, 'text-anchor': 'middle', 'font-size': 15, fill: '#5b6680', text: label }));
        return [g, t];
      };
      beam.append(s('rect', { x: CX - 220, y: PY - 6, width: 440, height: 12, rx: 6, fill: '#4b5468' }), s('circle', { cx: CX, cy: PY, r: 10, fill: '#172033' }));
      const [lg, lt] = mkPan(CX - 200, '좌변'); const [rg, rt] = mkPan(CX + 200, '우변');
      beam.append(lg, rg); svg.append(beam);
      const read = h('div', { class: 'col', style: { gap: '8px' } });
      const tbl = h('div', { class: 'chips' });
      const sl = M.slider({ label: 'x =', min: -5, max: 6, step: 0.5, value: 0, fmt: (v) => M.num(v), onInput: upd });
      function upd() {
        const x = sl.get(), v = e.f(x);
        lt.textContent = M.num(v); rt.textContent = '0';
        const ang = Math.max(-14, Math.min(14, -v * 1.6));
        beam.style.transform = `rotate(${ang}deg)`;
        const sx = x < 0 ? `(${M.num(x)})` : M.num(x);
        const body = e.sub(sx);
        const ok = Math.abs(v) < 1e-9;
        if (ok && !found.has(x)) { found.add(x); M.cheer(`x = ${M.num(x)} 은 해!`); }
        M.clear(read).append(
          h('div', { class: 'big', html: `좌변 = ${body} = <b class="${ok ? 'good' : ''}">${M.num(v)}</b>` }),
          h('div', { class: 'big', html: ok ? '<span class="tag g">수평! 이 값은 해예요</span>' : `<span class="tag">${v > 0 ? '좌변이 무거워요' : '좌변이 가벼워요'}</span> 해가 아니에요` }));
        M.clear(tbl).append(h('b', null, '찾은 해: '), ...[...found].sort((p, q) => p - q).map((x) => h('span', { class: 'chip', style: { '--cc': '#12a36d' } }, 'x = ' + M.num(x))));
        if (found.size === e.roots.length) tbl.append(h('span', { class: 'tag g' }, e.roots.length === 1 ? '해가 하나뿐이에요(중근)' : '해를 모두 찾았어요!'));
        else tbl.append(h('span', { class: 'muted' }, ` 해는 모두 ${e.roots.length}개${e.roots.some((x) => !Number.isInteger(x)) ? ' (정수가 아닌 해도 있어요)' : ''}`));
      }
      el.append(h('div', { class: 'ctrls' }, h('b', null, '방정식'), M.seg(E.map((x) => ({ label: sp(x.t), value: x })), e, (v) => { e = v; found = new Set(); upd(); })),
        h('div', { class: 'row' }, h('div', { class: 'svgbox', style: { flex: '1 1 420px', maxWidth: '640px' } }, svg), h('div', { class: 'col' }, sl.el, read, tbl)));
      upd();
    },
  });

  /* 2. AB = 0 이면? (인수분해 풀이) */
  M.reg('u3a2', {
    unit: U, sec: 1, page: 85, kind: 'step', title: '곱해서 0이면 둘 중 하나는 0',
    concept: `<p class="eq">AB = 0 이면 A = 0 또는 B = 0</p><p>그래서 좌변을 인수분해 하면 일차방정식 두 개로 쪼개져요. 해가 하나만 나오면 그 해를 <b>중근</b>이라고 해요.</p>`,
    mount(el) {
      const st = M.stepper([
        { title: sp('x² − 5x + 6 = 0'), steps: [{ html: sp('x² − 5x + 6 = 0') }, { html: '(x − 2)(x − 3) = 0', note: '곱해서 6, 더해서 −5인 두 수: −2, −3' }, { html: 'x − 2 = 0 &nbsp;또는&nbsp; x − 3 = 0', note: 'AB = 0 이면 A = 0 또는 B = 0' }, { html: '<span class="good">x = 2 또는 x = 3</span>' }] },
        { title: sp('x² + 4x = 0'), steps: [{ html: sp('x² + 4x = 0') }, { html: 'x(x + 4) = 0', note: '공통인수 x로 묶어요. 양변을 x로 나누면 x = 0인 해를 잃어버려요!' }, { html: 'x = 0 &nbsp;또는&nbsp; x + 4 = 0' }, { html: '<span class="good">x = 0 또는 x = −4</span>' }] },
        { title: sp('x² − 6x + 9 = 0'), steps: [{ html: sp('x² − 6x + 9 = 0') }, { html: '(x − 3)<sup>2</sup> = 0', note: '완전제곱식이에요' }, { html: 'x − 3 = 0' }, { html: '<span class="good">x = 3 (중근)</span>', note: '두 해가 겹쳐서 하나가 됐어요' }] },
        { title: sp('2x² + x − 3 = 0'), steps: [{ html: sp('2x² + x − 3 = 0') }, { html: '(2x + 3)(x − 1) = 0', note: '전개해서 확인: 2x² − 2x + 3x − 3'.replace('²', '<sup>2</sup>') }, { html: '2x + 3 = 0 &nbsp;또는&nbsp; x − 1 = 0' }, { html: `<span class="good">x = −${fr(3, 2)} 또는 x = 1</span>` }] },
        { title: sp('x² = 2x + 15'), steps: [{ html: sp('x² = 2x + 15') }, { html: sp('x² − 2x − 15 = 0'), note: '먼저 모든 항을 좌변으로 옮겨 (이차식) = 0 꼴로!' }, { html: '(x − 5)(x + 3) = 0' }, { html: '<span class="good">x = 5 또는 x = −3</span>' }] },
      ]);
      el.append(st.el);
      return st.cleanup;
    },
  });

  /* 3. 방정식 풀고 시 완성하기 */
  M.reg('u3a3', {
    unit: U, sec: 1, page: 89, kind: 'game', title: '방정식 풀고 시 완성하기',
    concept: '<p>교과서 89쪽 활동처럼 빈칸마다 숨은 이차방정식을 풀고, 그 해가 적힌 낱말 카드를 골라 윤동주의 「새로운 길」을 완성해요. 낱말 카드에는 함정도 섞여 있어요!</p>',
    mount(el) {
      const B = {
        1: { eq: 'x² − 2x − 8 = 0', sol: 'x = −2 또는 x = 4', w: '어제' },
        2: { eq: 'x² − 9 = 0', sol: 'x = −3 또는 x = 3', w: '오늘' },
        3: { eq: 'x² + 5x = 0', sol: 'x = −5 또는 x = 0', w: '민들레' },
        4: { eq: '(x − 1)² = 0', sol: 'x = 1 (중근)', w: '까치' },
        5: { eq: 'x² − 7x + 12 = 0', sol: 'x = 3 또는 x = 4', w: '바람' },
        6: { eq: '2x² − x − 1 = 0', sol: `x = −${fr(1, 2)} 또는 x = 1`, w: '내일' },
      };
      const decoys = [{ sol: 'x = −4 또는 x = 2', w: '구름' }, { sol: 'x = 0 또는 x = 5', w: '나비' }, { sol: 'x = −1', w: '코스모스' }];
      let sel = null, filled = {};
      const poem = h('div', { class: 'poem' });
      const info = h('div', { class: 'panel' });
      const deck = h('div', { class: 'wcards' });
      const bl = (k) => `<span class="blank" data-k="${k}">${k}</span>`;
      const lines = [
        '내를 건너서 숲으로', '고개를 넘어서 마을로', '',
        `${bl(1)}도 가고 ${bl(2)}도 갈`, '나의 길 새로운 길', '',
        `${bl(3)}가 피고 ${bl(4)}가 날고`, `아가씨가 지나고 ${bl(5)}이 일고`, '',
        '나의 길은 언제나 새로운 길', `${bl(2)}도…… ${bl(6)}도……`, '',
        '내를 건너서 숲으로', '고개를 넘어서 마을로',
      ];
      poem.innerHTML = `<div><span class="ttl">새로운 길</span><span class="au">윤동주</span></div>` + lines.map((l) => (l ? `<div>${l}</div>` : '<div style="height:.6em"></div>')).join('');
      const cards = M.shuffle([...Object.entries(B).map(([k, v]) => ({ k: +k, ...v })), ...decoys]);
      function refresh() {
        poem.querySelectorAll('.blank').forEach((b) => {
          const k = +b.dataset.k;
          b.classList.toggle('sel', sel === k);
          b.classList.toggle('ok', !!filled[k]);
          b.textContent = filled[k] ? B[k].w : k;
        });
        M.clear(info);
        if (sel && !filled[sel]) info.append(h('div', { class: 'muted' }, `빈칸 ${sel}의 방정식`), h('div', { class: 'eq', html: sp(B[sel].eq) }), h('div', { class: 'muted' }, '풀어서 해가 같은 낱말 카드를 고르세요.'));
        else if (Object.keys(filled).length === 6) info.append(h('div', { class: 'big good' }, '시 완성! 다 같이 소리 내어 읽어 볼까요?'));
        else info.append(h('div', { class: 'big' }, '시의 빈칸 번호를 눌러 보세요.'));
        M.clear(deck);
        cards.forEach((c) => {
          const used = c.k && filled[c.k];
          deck.append(h('button', { class: 'wcard' + (used ? ' used' : ''), onclick: () => pick(c) }, h('b', null, c.w), h('span', { html: c.sol })));
        });
      }
      function pick(c) {
        if (!sel) { M.cheer('빈칸부터 골라요', 'info'); return; }
        if (c.k === sel) { filled[sel] = true; M.cheer('정답!'); sel = null; }
        else M.cheer('해가 달라요', 'bad');
        refresh();
      }
      poem.addEventListener('click', (e) => { const b = e.target.closest('.blank'); if (!b) return; const k = +b.dataset.k; if (filled[k]) return; sel = k; refresh(); });
      el.append(h('div', { class: 'row' }, h('div', { style: { flex: '1 1 420px' } }, poem), h('div', { class: 'col' }, info, deck, M.btn('다시 하기', () => { filled = {}; sel = null; refresh(); }, 'ghost'))));
      refresh();
    },
  });

  /* 4. 완전제곱식 만들기 (타일) */
  M.reg('u3a4', {
    unit: U, sec: 2, page: 90, kind: 'step', title: '빈 모서리를 채워 완전제곱식 만들기',
    concept: `<p>x<sup>2</sup> + bx 에 <b>(x의 계수의 절반)<sup>2</sup></b>을 더하면 완전제곱식이 돼요.</p><p class="eq">x<sup>2</sup> + bx + (${fr('b', 2)})<sup>2</sup> = (x + ${fr('b', 2)})<sup>2</sup></p><p>그다음 제곱근을 이용해서 풀어요: (x + p)<sup>2</sup> = q 이면 x + p = ±${r('q')}</p>`,
    mount(el) {
      const P = [[6, 5], [4, 1], [8, 7], [2, -2]];
      const sqrtTxt = (k) => { const v = Math.sqrt(k); return Number.isInteger(v) ? String(v) : M.sqrtHTML(k); };
      const problems = P.map(([b, c]) => {
        const hb = b / 2, k = hb * hb - c, rt = Math.sqrt(k), isInt = Number.isInteger(rt);
        const cS = c > 0 ? `+ ${c}` : `− ${-c}`;
        const res = isInt ? `x = ${M.minus(-hb + rt)} 또는 x = ${M.minus(-hb - rt)}` : `x = −${hb} ± ${sqrtTxt(k)}`;
        return {
          title: sp(`x² + ${b}x ${cS} = 0`), b, c,
          steps: [
            { html: sp(`x² + ${b}x ${cS} = 0`) },
            { html: sp(`x² + ${b}x = ${M.minus(-c)}`), note: '상수항을 우변으로 옮겨요' },
            { html: sp(`x² + ${b}x`) + ' 의 막대를 반으로 나눠 붙이기', note: `x 막대 ${b}개를 ${hb}개씩 오른쪽과 아래에 붙이면 모서리가 비어요` },
            { html: sp(`x² + ${b}x + <span class="badc">${hb * hb}</span> = ${M.minus(-c)} + <span class="badc">${hb * hb}</span>`), note: `빈 모서리 (${hb})<sup>2</sup> = ${hb * hb}칸을 채우고, 양변에 똑같이 더해요` },
            { html: `(x + ${hb})<sup>2</sup> = ${k}`, note: '좌변이 완전한 정사각형이 됐어요' },
            { html: `x + ${hb} = ±${sqrtTxt(k)}`, note: '제곱근을 구해요. ± 를 잊지 마세요' },
            { html: `<span class="good">${res}</span>` },
          ],
        };
      });
      const X = 160, T = 30, OX = 70, OY = 50;
      const st = M.stepper(problems, {
        side: true,
        onStep(pi, si, side) {
          const { b } = problems[pi], hb = b / 2;
          const svg = M.svg(460, 420);
          const tile = (x, y, w, hh, fill, txt, extra = {}) => { svg.append(s('rect', Object.assign({ x, y, width: w, height: hh, rx: 5, fill }, extra))); if (txt) svg.append(s('text', { x: x + w / 2, y: y + hh / 2 + 7, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, 'font-style': 'italic', fill: '#fff', text: txt })); };
          tile(OX, OY, X, X, '#2f6fed', '');
          svg.append(s('text', { x: OX + X / 2, y: OY + X / 2 + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, 'font-style': 'italic', fill: '#fff', text: 'x²' }));
          if (si < 2) {
            for (let i = 0; i < b; i++) tile(OX + X + 14 + i * T, OY, T - 4, X, '#12a36d', 'x');
          } else {
            for (let i = 0; i < hb; i++) tile(OX + X + i * T + 2, OY, T - 4, X, '#12a36d', 'x');
            for (let j = 0; j < hb; j++) tile(OX, OY + X + j * T + 2, X, T - 4, '#12a36d', 'x');
            const filledCorner = si >= 3;
            for (let i = 0; i < hb; i++) for (let j = 0; j < hb; j++) tile(OX + X + i * T + 2, OY + X + j * T + 2, T - 4, T - 4, filledCorner ? '#e8772e' : '#fff', '', filledCorner ? {} : { stroke: '#e5484d', 'stroke-width': 2, 'stroke-dasharray': '4 3' });
            if (si >= 4) {
              svg.append(s('rect', { x: OX - 4, y: OY - 4, width: X + hb * T + 8, height: X + hb * T + 8, fill: 'none', stroke: '#172033', 'stroke-width': 3, rx: 8 }));
              svg.append(s('text', { x: OX + (X + hb * T) / 2, y: OY - 14, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, 'font-style': 'italic', fill: '#172033', text: `x + ${hb}` }));
              svg.append(s('text', { x: OX - 12, y: OY + (X + hb * T) / 2, 'text-anchor': 'end', 'font-size': 24, 'font-weight': 800, 'font-style': 'italic', fill: '#172033', text: `x + ${hb}` }));
            }
            if (si === 2) svg.append(s('text', { x: OX + X + hb * T / 2, y: OY + X + hb * T + 30, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#e5484d', text: `비어 있는 ${hb * hb}칸!` }));
          }
          M.clear(side).append(h('div', { class: 'svgbox' }, svg));
        },
      });
      el.append(st.el);
      return st.cleanup;
    },
  });

  /* 5. 근의 공식 실험실 */
  M.reg('u3a5', {
    unit: U, sec: 3, page: 95, kind: 'op', title: '근의 공식 실험실',
    concept: `<p>이차방정식 ax<sup>2</sup> + bx + c = 0 의 해는</p><p class="eq">x = ${fr(`−b ± ${r('b<sup>2</sup> − 4ac')}`, '2a')} &nbsp;(단, b<sup>2</sup> − 4ac ≥ 0)</p><p>a, b, c를 바꾸면서 근호 안의 값 b<sup>2</sup> − 4ac 에 따라 해가 어떻게 달라지는지, 그래프와 x축이 만나는 점과 함께 살펴봐요.</p>`,
    mount(el) {
      let a = 1, b = -2, c = -3;
      const eqEl = h('div', { class: 'eq' });
      const sub = h('div', { class: 'big' });
      const dEl = h('div', { class: 'big' });
      const res = h('div', { class: 'eq' });
      const svg = M.svg(520, 420);
      const wrap = h('div', { class: 'svgbox', style: { flex: '1 1 360px', maxWidth: '560px' } }, svg);
      const P = (n) => (n < 0 ? `(${M.minus(n)})` : String(n));
      function solveHTML(D) {
        if (D < 0) return '<span class="badc">근호 안이 음수예요 → 실수인 해가 없어요</span>';
        const [k, m] = M.simpSqrt(D);
        if (D === 0) return `<span class="good">x = ${M.fracHTML(-b, 2 * a)} (중근)</span>`;
        if (m === 1) return `<span class="good">x = ${M.fracHTML(-b + k, 2 * a)} 또는 x = ${M.fracHTML(-b - k, 2 * a)}</span>`;
        let p = -b, q = k, d = 2 * a; if (d < 0) { p = -p; d = -d; }
        const g = M.gcd(M.gcd(p, q), d); p /= g; q /= g; d /= g;
        const rad = (q === 1 ? '' : q) + r(m);
        const num = p === 0 ? `±${rad}` : `${M.minus(p)} ± ${rad}`;
        return `<span class="good">x = ${d === 1 ? num : fr(num, d)}</span>`;
      }
      function upd() {
        const D = b * b - 4 * a * c;
        eqEl.innerHTML = M.poly([[a, 'x<sup>2</sup>'], [b, 'x'], [c, '']]) + ' = 0';
        sub.innerHTML = `x = ${fr(`−${P(b)} ± ${r(`${P(b)}<sup>2</sup> − 4 × ${P(a)} × ${P(c)}`)}`, `2 × ${P(a)}`)}`;
        dEl.innerHTML = `근호 안: b<sup>2</sup> − 4ac = ${b * b} − (${M.minus(4 * a * c)}) = <b class="${D > 0 ? 'good' : D === 0 ? '' : 'badc'}">${M.minus(D)}</b> → ${D > 0 ? '서로 다른 해 2개' : D === 0 ? '중근 1개' : '해 없음'}`;
        res.innerHTML = solveHTML(D);
        M.clear(svg);
        const pl = M.plane(svg, { w: 520, h: 420, xmin: -8, xmax: 8, ymin: -10, ymax: 10, grid: 1, label: 2 });
        svg.append(s('path', { d: pl.fpath((x) => a * x * x + b * x + c), fill: 'none', stroke: '#7a4ff0', 'stroke-width': 3.5 }));
        if (D >= 0) [(-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)].forEach((x) => { if (x > -8 && x < 8) svg.append(s('circle', { cx: pl.X(x), cy: pl.Y(0), r: 8, fill: '#e5484d', stroke: '#fff', 'stroke-width': 3 })); });
        svg.append(s('text', { x: 12, y: 404, 'font-size': 15, fill: '#5b6680', text: '그래프 y = ax² + bx + c 와 x축이 만나는 점 = 방정식의 해' }));
      }
      el.append(h('div', { class: 'row' },
        h('div', { class: 'col' }, eqEl,
          M.slider({ label: 'a', min: -3, max: 3, value: a, skip: 0, onInput: (v) => { a = v || 1; upd(); } }).el,
          M.slider({ label: 'b', min: -8, max: 8, value: b, onInput: (v) => { b = v; upd(); } }).el,
          M.slider({ label: 'c', min: -8, max: 8, value: c, onInput: (v) => { c = v; upd(); } }).el,
          sub, dEl, res),
        wrap));
      upd();
    },
  });

  /* 6. 보스 퀴즈 */
  M.reg('u3a6', {
    unit: U, sec: 4, page: 101, kind: 'quiz', title: 'Ⅲ단원 보스 퀴즈',
    mount(el) {
      el.append(M.quiz([
        { q: '다음 중 이차방정식인 것은?', choices: ['x² + 2x', '2x + 1 = 0', 'x² = x² + x', 'x² − x = 2'].map(sp), a: 3, ex: 'x² − x − 2 = 0 꼴로 정리돼요. ③은 정리하면 −x = 0 (일차방정식)'.replace('²', '<sup>2</sup>') },
        { q: 'x = 2가 해가 되는 방정식은?', choices: ['x² − 4x + 3 = 0', 'x² − 3x + 2 = 0', 'x² + 4 = 0', 'x² + x − 2 = 0'].map(sp), a: 1, ex: '4 − 6 + 2 = 0 ✓' },
        { q: sp('(x + 4)(x − 1) = 0 의 해는?'), choices: ['x = 4 또는 x = −1', 'x = −4 또는 x = 1', 'x = 4 또는 x = 1', 'x = −4 또는 x = −1'], a: 1, ex: 'x + 4 = 0 또는 x − 1 = 0' },
        { q: sp('x² − 10x + 25 = 0 의 해는?'), choices: ['x = 5 (중근)', 'x = −5 (중근)', 'x = ±5', 'x = 25'], a: 0, ex: '(x − 5)<sup>2</sup> = 0' },
        { q: sp('(x − 2)² = 7 의 해는?'), choices: [`x = 2 ± ${r(7)}`, `x = −2 ± ${r(7)}`, 'x = 9', `x = ${r(7)} − 2`], a: 0, ex: `x − 2 = ±${r(7)}` },
        { q: sp('x² + 3x − 1 = 0 의 해는?'), choices: [fr(`−3 ± ${r(13)}`, 2), fr(`3 ± ${r(13)}`, 2), fr(`−3 ± ${r(5)}`, 2), `−3 ± ${r(13)}`], a: 0, ex: `x = ${fr(`−3 ± ${r('9 + 4')}`, 2)}` },
        { q: sp('x² + 6x + k = 0 이 중근을 가질 때, k의 값은?'), choices: ['3', '6', '9', '36'], a: 2, ex: '(x + 3)<sup>2</sup> = x<sup>2</sup> + 6x + 9 이므로 k = 9' },
        { q: '연속하는 두 자연수의 곱이 56일 때, 두 수의 합은?', choices: ['13', '14', '15', '16'], a: 2, ex: 'x(x + 1) = 56 → (x + 8)(x − 7) = 0 → x = 7 (자연수). 7 + 8 = 15' },
      ]));
    },
  });
})();
