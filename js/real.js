/* 실생활 활동 115개의 공통 뼈대와 목록.
   활동 코드는 무거우므로 js/n/<단원>.js에 나누어 두고, 그 단원을 열 때만 읽는다. 여기에는 제목, 장면 글, 개념 정리와 공통 부품(M.rl)만 있다.
   js/n/<단원>.js 안에서:  M.rl.put('u1r1', (host, R) => { ... return 정리함수; });
   R.lay(host)                 → { fig, side, foot }  그림(왼쪽) + 조작(오른쪽) + 아래 칸. 좁은 화면에서는 세로로
   R.svg(w, h)                 → fig에 넣을 M.svg
   R.t(x, y, 글, {size, fill, anchor, weight, it, cls})  흰 테두리 글자 <text>. 글자 바꿀 때 e.textContent
   R.q(html)                   → { el, set(html) }  문제 줄
   R.fb(html)                  → { el, say(html, 'g'|'r'|'')}  설명 줄(aria-live)
   R.goals([글...], onAll)     → { el, ok(i, 축하말), is(i), reset(), left() }  해 볼 일 목록. ok는 처음 한 번만 M.cheer
   R.pick([글 | {t, v, sub}], fn(v, 버튼, 번호), {col})  → { el, mark(번호, 'ok'|'no'), lock(), free() }  크게 고르기
   R.ask({ label, unit, ok(v) → true | 글, win(v), btn })  → { el, set(v), input }  수를 적고 확인. 틀리면 글을 보여 준다
   R.step({ label, min, max, step, value, unit, fmt, on })  → { el, get, set }  큰 − + 단추
   R.eq(html)                  → { el, set }  큰 식 줄
   R.slip(제목, [[왼쪽, 오른쪽, 'sum'|'hl'|'']...], {foot})  → { el, set(줄들) }  영수증
   R.phone(제목, ...안)        → { el, body }  휴대폰 화면 틀
   R.table(머리, 줄들, {hl})   → { el, set(줄들) }
   R.stat([[이름, 값]...])     → { el, set(번호, 값) }  큰 숫자 칸
   R.note(html)                → 실제 자료인지 예시 수치인지 밝히는 작은 글
   R.rounds(host, 문제 수, (i, S) => {...}, 끝말)  여러 판 게임. S.q.innerHTML, S.body.append(...), S.miss(설명), S.win(설명), S.lose(설명)
   R.car('car'|'taxi'|'bus'|'truck', 색, 배율) → 옆에서 본 차 <g>. g.at(x, y), g.roll(움직인 거리)
   R.btns(...단추)  R.wait(ms) 화면을 떠나면 멈추는 기다림  R.live(host) 아직 보이는지 */
(function () {
  const { h, s } = M, INK = '#10243a', RE = {}, impl = {}, load = {};
  const add = (el, k) => { k.flat(9).forEach((x) => x != null && x !== false && el.append(x.el || x)); return el; };
  const css = `
.rl { display: grid; gap: 14px; color: #10243a; font-size: 1.12rem; line-height: 1.55; word-break: keep-all; }
.rl-two { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); grid-template-rows: auto 1fr; gap: 14px 16px; align-items: start; } .rl-two > .rl-side { grid-column: 2; grid-row: 1 / 3; } .rl-two > * { min-width: 0; } .rl-side, .rl-foot { display: grid; gap: 12px; min-width: 0; } .rl-foot:empty { display: none; }
.rl-fig { background: linear-gradient(180deg, #fff, #e8f5fe); border: 1px solid #c3e0f4; border-radius: 18px; overflow: hidden; box-shadow: inset 0 2px 0 #fff, 0 5px 14px rgba(16,60,110,.12); } .rl-fig .stage-svg { display: block; width: 100%; max-height: 520px; }
.rl-t { font-family: var(--sans); font-weight: 800; fill: #10243a; paint-order: stroke; stroke: #fff; stroke-width: 6px; stroke-linejoin: round; }
.rl-q { font-size: 1.36rem; font-weight: 800; line-height: 1.45; background: #fff; border: 2px solid #bfdff5; border-radius: 16px; padding: 12px 18px; box-shadow: 0 4px 0 #cfe6f7; } .rl-q b { color: #0b5fb0; }
.rl-fb { min-height: 58px; background: #fff; border-radius: 14px; padding: 12px 16px; border: 1px solid #d5e8f6; border-left: 7px solid #b9d8ee; font-size: 1.14rem; } .rl-fb.g { border-left-color: #18a673; background: #effbf5; } .rl-fb.r { border-left-color: #ef8a3c; background: #fff7ee; }
.rl-goal { list-style: none; margin: 0; padding: 12px 14px; display: grid; gap: 8px; background: #fffbea; border: 1px solid #f0dc98; border-radius: 16px; } .rl-goal li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; font-weight: 700; } .rl-goal li::before { content: attr(data-n); width: 28px; height: 28px; border-radius: 50%; background: #fff; border: 2px solid #d9b44a; display: grid; place-items: center; font-size: 1rem; line-height: 1; color: #6b5310; } .rl-goal li.ok { color: #0a6b49; } .rl-goal li.ok::before { content: '✓'; background: #18a673; border-color: #18a673; color: #fff; }
.rl-pick { display: grid; gap: 10px; grid-template-columns: repeat(var(--n, 2), minmax(0, 1fr)); } .rl-p { font: inherit; font-weight: 800; font-size: 1.14rem; min-height: 54px; color: #10243a; background: linear-gradient(180deg, #fff, #eaf6ff); border: 2px solid #b5d9f2; border-radius: 16px; padding: 9px 12px; cursor: pointer; box-shadow: 0 4px 0 #b5d9f2; display: grid; gap: 1px; align-content: center; justify-items: center; text-align: center; } .rl-p small { font-weight: 600; font-size: .95rem; color: #3f5a72; } .rl-p:hover { background: #f4fbff; } .rl-p:active { transform: translateY(3px); box-shadow: 0 1px 0 #b5d9f2; } .rl-p:focus-visible { outline: 4px solid #ff8a00; } .rl-p:disabled { cursor: default; opacity: .75; } .rl-p.ok { background: #c9f3e0; border-color: #18a673; box-shadow: 0 4px 0 #18a673; opacity: 1; } .rl-p.no { background: #ffe9d2; border-color: #ef8a3c; box-shadow: 0 4px 0 #ef8a3c; }
.rl-ask { display: flex; flex-wrap: wrap; gap: 9px; align-items: center; background: #fff; border: 2px solid #bfdff5; border-radius: 16px; padding: 10px 14px; font-weight: 700; } .rl-ask input { width: 128px; font: inherit; font-size: 1.36rem; font-weight: 800; padding: 6px 10px; border: 2px solid #8fc3e8; border-radius: 12px; text-align: right; color: #10243a; background: #fff; } .rl-ask .btn { min-height: 46px; } .rl-ask p { flex: 1 1 100%; margin: 0; font-size: 1.05rem; font-weight: 600; color: #8a4310; } .rl-ask p:empty { display: none; } .rl-ask.ok { border-color: #18a673; background: #effbf5; } .rl-ask.ok p { color: #0a6b49; }
.rl-step { display: grid; grid-template-columns: 1fr 48px minmax(84px, auto) 48px; gap: 8px; align-items: center; background: #fff; border: 1px solid #d5e8f6; border-radius: 14px; padding: 7px 12px; font-weight: 700; } .rl-step > b { text-align: center; font-size: 1.32rem; } .rl-step .btn { width: 46px; height: 46px; padding: 0; font-size: 1.4rem; }
.rl-eq { font-size: 1.5rem; font-weight: 800; text-align: center; background: #fff; border-radius: 14px; border: 1px solid #d5e8f6; padding: 12px 14px; line-height: 1.6; } .rl-eq b { color: #0b5fb0; } .rl-eq em { font-style: normal; color: #b3261e; }
.rl-slip { background: #fffef8; border: 1px solid #e3dcc4; border-radius: 6px; padding: 14px 16px; box-shadow: 0 6px 14px rgba(60,50,20,.14); font-weight: 700; } .rl-slip h4 { margin: 0 0 8px; text-align: center; font-size: 1.16rem; border-bottom: 2px dashed #b9ae8c; padding-bottom: 8px; } .rl-slip div { display: flex; justify-content: space-between; gap: 14px; padding: 4px 0; } .rl-slip div > span:last-child { text-align: right; font-variant-numeric: tabular-nums; } .rl-slip div.sum { border-top: 2px dashed #b9ae8c; margin-top: 6px; padding-top: 9px; font-size: 1.22rem; } .rl-slip div.hl { background: #fff0b8; margin: 0 -8px; padding: 4px 8px; border-radius: 6px; } .rl-slip p { margin: 8px 0 0; font-size: 1rem; font-weight: 600; color: #5a5136; }
.rl-phone { justify-self: center; width: 100%; max-width: 340px; background: #16293f; border-radius: 30px; padding: 12px; box-shadow: 0 12px 26px rgba(10,30,60,.3), inset 0 2px 0 rgba(255,255,255,.25); } .rl-phone > div { background: #f6fbff; border-radius: 20px; padding: 12px 14px 16px; display: grid; gap: 10px; } .rl-phone h4 { margin: 0; font-size: 1.1rem; text-align: center; padding-bottom: 8px; border-bottom: 1px solid #d5e8f6; }
.rl-tb { overflow-x: auto; } .rl-tb table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; font-weight: 700; } .rl-tb th, .rl-tb td { border: 1px solid #c8e0f2; padding: 8px 9px; text-align: center; font-variant-numeric: tabular-nums; } .rl-tb th { background: #dff0fd; } .rl-tb tr.hl td { background: #fff3c4; }
.rl-stat { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); } .rl-stat div { background: #fff; border: 1px solid #d5e8f6; border-radius: 14px; padding: 8px 10px; text-align: center; display: grid; } .rl-stat small { font-weight: 700; font-size: .98rem; color: #3f5a72; } .rl-stat b { font-size: 1.5rem; font-variant-numeric: tabular-nums; line-height: 1.35; }
.rl-note { font-size: 1rem; color: #3f5a72; margin: 0; } .rl-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; } .rl-row .btn { min-height: 46px; } .rl .slider { background: #fff; border: 1px solid #d5e8f6; border-radius: 14px; padding: 8px 12px; }
.rl-top { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; font-weight: 700; } .rl-dots { display: flex; gap: 6px; } .rl-dots i { width: 16px; height: 16px; border-radius: 50%; background: #d3e6f5; box-shadow: inset 0 2px 3px rgba(16,36,58,.25); } .rl-dots i.now { background: #fff; outline: 3px solid #0b74d1; } .rl-dots i.ok { background: #18a673; } .rl-dots i.no { background: #f0a63a; }
.rl-end { text-align: center; display: grid; gap: 14px; justify-items: center; padding: 26px 14px; background: #fff; border-radius: 18px; } .rl-end > b { font-size: 1.8rem; color: #0b5fb0; } .rl-end p { margin: 0; font-size: 1.18rem; }
.rl-wait { text-align: center; padding: 60px 10px; font-weight: 800; font-size: 1.2rem; }
.rl [tabindex]:focus { outline: none; } .rl svg [tabindex]:focus-visible { outline: 4px solid #ff8a00; outline-offset: 2px; }
@media (max-width: 900px) { .rl-two { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; } .rl-two > .rl-side { grid-column: 1; grid-row: auto; } }
@media (max-width: 560px) { .rl { font-size: 1.02rem; gap: 11px; } .rl-q { font-size: 1.14rem; padding: 10px 12px; } .rl-fb { font-size: 1.03rem; padding: 10px 12px; } .rl-eq { font-size: 1.22rem; padding: 10px 8px; } .rl-pick { grid-template-columns: repeat(var(--m, 2), minmax(0, 1fr)); gap: 8px; } .rl-p { font-size: 1.02rem; padding: 8px 6px; } .rl-step { grid-template-columns: 1fr 44px minmax(66px, auto) 44px; padding: 6px 8px; } .rl-step .btn { width: 44px; height: 44px; } .rl-tb th, .rl-tb td { padding: 6px 4px; font-size: .95rem; } .rl-fig .stage-svg { max-height: none; } }
`;
  const R = {
    INK, BLUE: '#0b74d1', RED: '#d23f3a', GREEN: '#0f8a5f', ORANGE: '#c2620c', VIOLET: '#6b46c1', SUB: '#3f5a72', add,
    live: (el) => !!el && el.isConnected, wait: (ms) => new Promise((r) => setTimeout(r, ms)),
    lay(host) { const fig = h('div', { class: 'rl-fig' }), side = h('div', { class: 'rl-side' }), foot = h('div', { class: 'rl-foot' }), root = h('div', { class: 'rl' }, h('div', { class: 'rl-two' }, fig, side, foot)); host.append(root); return { root, fig, side, foot }; },
    svg: (w, hh) => M.svg(w, hh),
    t(x, y, txt, o = {}) { const e = s('text', { x, y, class: 'rl-t ' + (o.cls || ''), 'text-anchor': o.anchor || 'middle' }); e.style.fontSize = (o.size || 20) + 'px'; if (o.fill) e.style.fill = o.fill; if (o.weight) e.style.fontWeight = o.weight; if (o.it) { e.style.fontStyle = 'italic'; e.style.fontFamily = 'Georgia, serif'; } if (o.bare) e.style.stroke = 'none'; e.textContent = txt; return e; },
    q(html) { const el = h('div', { class: 'rl-q', html: html || '' }); return { el, set: (t) => (el.innerHTML = t) }; },
    fb(html) { const el = h('div', { class: 'rl-fb', 'aria-live': 'polite', role: 'status', html: html || '' }); return { el, say: (t, k) => { el.className = 'rl-fb ' + (k || ''); el.innerHTML = t; } }; },
    goals(list, onAll) { const done = list.map(() => false), li = list.map((t, i) => h('li', { 'data-n': i + 1, html: '<span>' + t + '</span>' })), el = h('ul', { class: 'rl-goal', 'aria-label': '해 볼 일' }, li);
      return { el, is: (i) => done[i], left: () => done.filter((x) => !x).length, reset() { done.fill(false); li.forEach((x) => x.classList.remove('ok')); }, ok(i, msg) { if (done[i]) return false; done[i] = true; li[i].classList.add('ok'); M.cheer(msg || '좋아요!'); if (done.every(Boolean) && onAll) setTimeout(() => el.isConnected && onAll(), 650); return true; } }; },
    pick(list, fn, o = {}) { const L = list.map((x) => (typeof x === 'object' ? x : { t: x, v: x })), b = L.map((x, i) => h('button', { class: 'rl-p', onclick: () => fn(x.v === undefined ? i : x.v, b[i], i), html: x.t + (x.sub ? '<small>' + x.sub + '</small>' : '') })), n = o.col || Math.min(L.length, 4), el = h('div', { class: 'rl-pick' }, b); el.style.setProperty('--n', n); el.style.setProperty('--m', o.colM || Math.min(n, 2));
      return { el, b, mark: (i, k) => b[i].classList.add(k), lock: () => b.forEach((x) => (x.disabled = true)), free: () => b.forEach((x) => { x.disabled = false; x.classList.remove('ok', 'no'); }) }; },
    ask({ label = '', unit = '', ok, win, btn = '확인' }) { const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': (label + ' ' + unit).replace(/<[^>]+>/g, ' ').trim() || '답' }), p = h('p', { 'aria-live': 'polite' }); let end = false;
      const go = () => { if (end) return; let t = inp.value.replace(/[,\s]/g, '').replace(/[−–]/g, '-'); const f = /^(-?\d+)\/(\d+)$/.exec(t), v = f && +f[2] ? f[1] / f[2] : t === '' || isNaN(t) ? NaN : +t; if (Number.isNaN(v)) { p.textContent = '수를 적어 주세요.'; inp.focus(); return; } const r = ok(v); if (r === true) { end = true; el.classList.add('ok'); p.textContent = ''; inp.disabled = true; b.disabled = true; win && win(v); } else { p.innerHTML = r || '다시 생각해 봐요.'; M.cheer('다시 생각해 봐요', 'bad'); } };
      const b = M.btn(btn, go, 'primary'), el = h('div', { class: 'rl-ask' }, h('span', { html: label }), inp, unit ? h('span', { html: unit }) : null, b, p); inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); go(); } });
      return { el, input: inp, set: (v) => (inp.value = v), reset() { end = false; el.classList.remove('ok'); inp.disabled = b.disabled = false; inp.value = ''; p.textContent = ''; } }; },
    step({ label, min, max, step = 1, value, unit = '', fmt, on }) { let v = value; const f = (x) => (fmt ? fmt(x) : M.num(x) + unit), nm = String(label).replace(/<[^>]+>/g, ''), out = h('b', { 'aria-live': 'polite', html: f(v) }), set = (x, quiet) => { v = Math.max(min, Math.min(max, +(+x).toFixed(6))); out.innerHTML = f(v); if (!quiet && on) on(v); };
      return { el: h('div', { class: 'rl-step' }, h('span', { html: label }), h('button', { class: 'btn', 'aria-label': nm + ' 줄이기', onclick: () => set(v - step) }, '−'), out, h('button', { class: 'btn', 'aria-label': nm + ' 늘리기', onclick: () => set(v + step) }, '+')), get: () => v, set: (x) => set(x, true) }; },
    eq(html) { const el = h('div', { class: 'rl-eq', html: html || '' }); return { el, set: (t) => (el.innerHTML = t) }; },
    slip(title, rows, o = {}) { const box = h('section'), draw = (rs) => { M.clear(box); rs.forEach(([a, b, k]) => box.append(h('div', { class: k || '' }, h('span', { html: a }), h('span', { html: b == null ? '' : b })))); }; draw(rows || []); return { el: h('div', { class: 'rl-slip' }, h('h4', { html: title }), box, o.foot ? h('p', { html: o.foot }) : null), set: draw }; },
    phone(title, ...kids) { const body = h('div', null, h('h4', { html: title })); add(body, kids); return { el: h('div', { class: 'rl-phone' }, body), body }; },
    table(head, rows, o = {}) { const tb = h('tbody'), draw = (rs, hl) => { M.clear(tb); rs.forEach((r, i) => tb.append(h('tr', { class: (hl != null ? hl : o.hl) === i ? 'hl' : '' }, r.map((c) => h('td', { html: c == null ? '' : String(c) }))))); }; draw(rows || []); return { el: h('div', { class: 'rl-tb' }, h('table', null, head ? h('thead', null, h('tr', null, head.map((c) => h('th', { html: c })))) : null, tb)), set: draw }; },
    stat(list) { const b = list.map(([, v]) => h('b', { html: v == null ? '' : String(v) })); return { el: h('div', { class: 'rl-stat' }, list.map(([n], i) => h('div', null, h('small', { html: n }), b[i]))), set: (i, v) => (b[i].innerHTML = v) }; },
    note: (html) => h('p', { class: 'rl-note', html }), btns: (...k) => add(h('div', { class: 'rl-row' }), k),
    rounds(host, total, onRound, endText) {
      let i = 0, tries = 0, done = false; const res = [], dots = h('div', { class: 'rl-dots', role: 'img' }), no = h('span'), q = h('div', { class: 'rl-q' }), body = h('div', { class: 'rl' }), f = R.fb(), next = M.btn('다음 ▶', () => { i++; go(); }, 'primary'), nav = h('div', { class: 'rl-row', style: { justifyContent: 'center' } }, next), root = h('div', { class: 'rl' }, h('div', { class: 'rl-top' }, no, dots), q, body, f.el, nav); host.append(root);
      const n = () => res.filter((x) => x).length, draw = () => { M.clear(dots); for (let k = 0; k < total; k++) dots.append(h('i', { class: res[k] === true ? 'ok' : res[k] === false ? 'no' : k === i ? 'now' : '' })); dots.setAttribute('aria-label', '한 번에 맞힌 문제 ' + n() + '개'); no.textContent = Math.min(i + 1, total) + ' / ' + total + ' · 한 번에 맞힌 문제 ' + n() + '개'; };
      const fin = (ok, html, msg) => { if (done) return; done = true; res[i] = ok && tries === 0; f.say(html, ok ? 'g' : 'r'); M.cheer(msg || (ok ? '정답!' : '아쉬워요'), ok ? 'good' : 'bad'); next.style.visibility = ''; next.textContent = i === total - 1 ? '결과 보기 ▶' : '다음 ▶'; draw(); };
      const S = { q, body, get done() { return done; }, get tries() { return tries; }, say: f.say, miss(html, msg) { if (done) return; tries++; f.say(html, 'r'); M.cheer(msg || '다시 생각해 봐요', 'bad'); }, win: (t, m) => fin(true, t, m), lose: (t, m) => fin(false, t, m) };
      function go() { M.clear(body); tries = 0; done = false; next.style.visibility = 'hidden';
        if (i >= total) { draw(); q.hidden = f.el.hidden = nav.hidden = true; body.append(h('div', { class: 'rl-end' }, h('b', null, '모두 끝냈어요!'), h('p', null, total + '문제 가운데 ' + n() + '문제를 한 번에 맞혔어요.'), endText ? h('p', { html: endText }) : null, M.btn('새 문제로 다시 하기', () => { i = 0; res.length = 0; q.hidden = f.el.hidden = nav.hidden = false; go(); }, 'primary'))); M.cheer('끝까지 해냈어요!'); return; }
        draw(); f.say('먼저 그림과 숫자를 살펴보세요.'); onRound(i, S); }
      go(); return S; },
  };
  /* 옆에서 본 차. 바퀴가 닿는 바닥 가운데가 (0,0), 오른쪽을 본다. kind: car taxi bus truck. g.roll(거리)로 바퀴가 구른다 */
  R.car = (kind = 'car', color = '#2a8fe6', k = 1) => {
    const g = s('g', { class: 'rl-car' }), b = s('g', { transform: 'scale(' + k + ')' }), F = M.d3.face(color), D = M.mixColor(color, '#0a1a2c', .28), W = M.art.mat.glass('#bfe4fb'), P = (d, f, a) => s('path', Object.assign({ d, fill: f }, a || {})), wh = [];
    g.append(b); const big = kind === 'bus' || kind === 'truck', L = big ? 112 : 74; b.append(M.art.shadow(4, 2, L));
    if (kind === 'bus') { b.append(P('M-108,-14V-92Q-108,-106 -94,-106H94Q108,-106 110,-92L112,-14Z', F), P('M-108,-30H112V-14H-108Z', D)); for (let i = 0; i < 5; i++) b.append(s('rect', { x: -98 + i * 34, y: -92, width: 28, height: 32, rx: 5, fill: W })); b.append(P('M76,-92H100Q104,-92 105,-86L107,-44H76Z', W), s('rect', { x: 104, y: -28, width: 8, height: 9, rx: 3, fill: '#fff2b0' })); }
    else if (kind === 'truck') { b.append(P('M-110,-16V-110H52V-16Z', M.d3.face('#f4f7fa')), P('M-110,-24H52V-16H-110Z', '#c3cfda'), P('M56,-16V-78Q56,-84 62,-84H86Q93,-84 96,-77L108,-46V-16Z', F), P('M70,-76H85Q89,-76 91,-71L100,-46H70Z', W), s('rect', { x: 101, y: -34, width: 8, height: 9, rx: 3, fill: '#fff2b0' })); }
    else { b.append(P('M-72,-14V-34Q-72,-42 -60,-44L-40,-47Q-28,-70 -8,-71H14Q30,-71 44,-47L62,-42Q73,-39 73,-28V-14Z', F), P('M-72,-24H73V-14H-72Z', D), P('M-32,-47Q-23,-63 -7,-64H1V-47Z', W), P('M7,-64H13Q25,-63 35,-47H7Z', W), s('rect', { x: 65, y: -34, width: 8, height: 8, rx: 3, fill: '#fff2b0' }), s('rect', { x: -72, y: -35, width: 6, height: 8, rx: 2, fill: '#d23f3a' })); if (kind === 'taxi') b.append(s('rect', { x: -14, y: -84, width: 32, height: 14, rx: 4, fill: '#ffd34d', stroke: '#b88a10', 'stroke-width': 1.5 })); }
    (big ? [-68, 72] : [-42, 43]).forEach((x) => { const w = s('g'); w.append(s('circle', { r: big ? 17 : 14, fill: '#22303e' }), s('circle', { r: big ? 9 : 7.5, fill: '#cfd9e2' }), s('path', { d: 'M-6,0H6M0,-6V6', stroke: '#7d8d9b', 'stroke-width': 2.4 })); const o = s('g', { transform: 'translate(' + x + ',' + (big ? -17 : -14) + ')' }); o.append(w); wh.push(w); b.append(o); });
    g.roll = (d) => wh.forEach((w) => w.setAttribute('transform', 'rotate(' + (d / (big ? 17 : 14) / k * 57.3 % 360).toFixed(1) + ')')); g.at = (x, y) => g.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')'); return g; };
  R.put = (id, fn) => { impl[id] = fn; };
  /* 그 단원의 활동 코드를 한 번만 읽는다. 실패하면 다음에 다시 시도한다 */
  const need = (u) => load[u] || (load[u] = new Promise((ok, no) => { const f = 'js/n/' + u + '.js', e = document.createElement('script'); e.src = (window.__ov && window.__ov[f]) || f + '?v=' + M.rlV; e.onload = ok; e.onerror = () => { load[u] = null; e.remove(); no(new Error('인터넷 연결을 확인하고 다시 눌러 주세요.')); }; document.head.append(e); }));
  R.need = need;
  R.unit = (u, list) => list.forEach(([n, sec, kind, title, tag, h0, q0, c0]) => { const id = u + 'r' + n, rt = (t) => t.replace(/√\(([^()]+)\)/g, (_, x) => M.r(x)).replace(/√(\d+|[a-z](?![a-z]))/g, (_, x) => M.r(x)), html = rt(h0), q = rt(q0), concept = rt(c0);
    M.reg(id, { unit: u, sec, order: 60 + n, kind, title, scene: { tag, html, q }, concept, real: true, mount(stage) {
      M.addCss('rl', css); let end = null, off = false; const box = h('div', { class: 'rl-box' }), wait = h('div', { class: 'rl-wait' }, '활동을 불러오는 중이에요.'); stage.append(box); box.append(wait);
      const start = () => { if (off) return; wait.remove(); if (!impl[id]) { box.append(h('div', { class: 'infobox' }, '이 활동은 아직 준비 중이에요.')); return; } try { end = impl[id](box, R) || null; } catch (e) { console.error(e); box.append(h('div', { class: 'infobox' }, '활동을 불러오지 못했어요: ' + e.message)); } box.querySelectorAll('svg.stage-svg:not([aria-label])').forEach((v) => { v.setAttribute('role', 'group'); v.setAttribute('aria-label', '활동 그림: ' + title.replace(/<[^>]+>/g, '')); }); if (stage.isConnected && M.fitStage) M.fitStage(stage); };
      const tryLoad = () => need(u).then(start, (e) => { if (off) return; M.clear(wait).append('활동을 불러오지 못했어요. ' + e.message + ' ', M.btn('다시 불러오기', () => { M.clear(wait).append('활동을 불러오는 중이에요.'); tryLoad(); }, 'primary')); });
      impl[id] ? start() : tryLoad();
      return () => { off = true; if (end) end(); };
    } }); });
  M.rl = R; M.rlV = '31';

  /* ---------- 목록: [번호, 소단원, 종류, 제목, 장면 이름, 장면 글, 질문, 개념 정리] ---------- */
  R.unit('g1u1', [
    [1,0,"game","소수의 날 할인: 달력에서 할인받는 날 찾기","동네 빵집 행사","동네 빵집에서 <b>날짜가 소수인 날</b>에만 빵을 할인해요. 이번 달 달력에 할인받는 날을 모두 표시해 봐요.","1일은 할인되는 날일까? 2일은?","<b>소수</b>는 1보다 큰 자연수 가운데 약수가 1과 자기 자신뿐인 수예요. 1은 소수도 합성수도 아니고, 2는 하나뿐인 짝수 소수예요."],
    [2,1,"op","곱하기는 쉽고 쪼개기는 어렵다: 인터넷 자물쇠","메신저와 은행의 암호","인터넷에서 비밀 대화를 지키는 자물쇠 가운데에는 <b>큰 두 소수를 곱한 수</b>를 쓰는 것이 있어요. 두 소수를 알면 바로 열리지만 곱한 수만 보고는 열기 어려워요.","91을 보고 어떤 두 소수를 곱했는지 알아낼 수 있을까?","합성수를 소인수들만의 곱으로 나타내는 것을 <b>소인수분해</b>라고 해요. 작은 소수부터 차례로 나누어 보면 찾을 수 있어요."],
    [3,2,"op","17년 매미: 왜 하필 소수일까?","숲속 생물 이야기","북아메리카에는 땅속에서 <b>13년이나 17년</b>을 보내고 한꺼번에 나오는 매미가 있어요. 천적이 2년, 3년, 4년마다 늘어난다고 하면 서로 몇 년 만에 만날까요?","매미가 나오는 간격을 몇 년으로 하면 천적을 가장 드물게 만날까?","두 자연수의 공배수 가운데 가장 작은 수가 <b>최소공배수</b>예요. 두 수가 서로소이면 최소공배수는 두 수의 곱이라서, 만나는 때가 아주 드물어져요."],
    [4,2,"op","환승 정류장: 두 버스가 다시 함께 출발하는 시각","버스 종점 시간표","마을버스와 초록 버스가 <b>오전 7시에 함께</b> 출발해요. 마을버스는 12분마다, 초록 버스는 18분마다 떠나요.","다음에 두 버스가 함께 떠나는 시각은 몇 시 몇 분일까?","두 버스가 함께 떠나는 때는 12와 18의 <b>공배수</b>인 분마다 돌아와요. 처음 함께 떠나는 때는 최소공배수로 구해요."],
    [5,2,"game","욕실 벽 타일: 자르지 않고 가장 큰 정사각형으로","집수리 현장","욕실 벽을 <b>크기가 같은 정사각형 타일</b>로 빈틈없이 붙이려고 해요. 타일을 자르지 않으면서 되도록 큰 타일을 고르면 일이 빨리 끝나요.","가로 240 cm, 세로 180 cm 벽에는 한 변이 몇 cm인 타일이 가장 클까?","남는 부분이 없으려면 타일의 한 변은 가로와 세로의 <b>공약수</b>여야 해요. 가장 큰 타일의 한 변은 최대공약수예요."]
  ]);
  R.unit('g1u2', [
    [1,1,"game","오늘의 날씨 지도: 추운 도시부터 줄 세우기","겨울 아침 일기예보","겨울 아침, 도시마다 기온이 달라요. 기상 캐스터가 되어 <b>가장 추운 곳부터</b> 순서대로 알려 주세요.","영하 7.5도와 영하 12도, 어디가 더 추울까?","음수는 절댓값이 클수록 작아요. 수직선에서는 왼쪽에 있는 수일수록 작은 수예요."],
    [2,2,"op","용돈 기입장: 들어온 돈과 나간 돈","한 달 용돈 정리","용돈을 받으면 <b>+</b>, 쓰면 <b>−</b>로 적어요. 하나씩 계산해도 되고, 더하기 쉬운 것끼리 먼저 묶어도 돼요.","어떤 순서로 더하면 암산으로 끝낼 수 있을까?","덧셈은 순서를 바꾸거나 묶는 방법을 바꾸어도 결과가 같아요(덧셈의 <b>교환법칙</b>, <b>결합법칙</b>). 양수끼리, 음수끼리 먼저 모으면 편해요."],
    [3,3,"op","세계 시계: 서울이 밤 9시면 런던은 몇 시?","해외 경기 생중계","서울은 세계 표준시보다 <b>+9시간</b>, 뉴욕은 <b>−5시간</b>이에요. 외국 친구에게 전화하거나 경기를 보려면 시차를 알아야 해요.","서울과 뉴욕의 시차는 9 − (−5)로 구할 수 있을까?","뺄셈은 빼는 수의 부호를 바꾸어 더해요. 9 − (−5) = 9 + 5 = 14예요."],
    [4,4,"op","산을 오르내리면 기온은? 1 km에 6도씩","등산과 비행기","땅에서 하늘로 <b>1 km 올라갈 때마다 기온이 약 6도씩</b> 내려간다고 해요. 올라가는 것을 +, 내려가는 것을 −로 나타내면 기온 변화를 곱셈으로 구할 수 있어요.","산꼭대기에서 2 km 내려오면 (−6) × (−2)는 무엇을 뜻할까?","부호가 같은 두 수의 곱은 양수, 다른 두 수의 곱은 음수예요. 내려오면(−) 기온이 낮아지는 변화(−)가 거꾸로 되어 따뜻해져요(+)."],
    [5,5,"game","영수증 검산: 어디서 계산이 틀렸을까?","문구점 계산대","계산대 직원이 급하게 계산하다가 순서를 틀렸어요. 물건값은 +, 할인과 쿠폰은 −로 적었어요.","곱셈과 덧셈이 섞여 있으면 무엇부터 계산해야 할까?","거듭제곱, 괄호, 곱셈과 나눗셈, 덧셈과 뺄셈 순서로 계산해요. 순서를 바꾸면 값이 달라져요."]
  ]);
  R.unit('g1u3', [
    [1,0,"op","택시 미터기: 요금을 식 하나로","택시 안","택시 요금은 <b>기본요금 4800원</b>에서 시작해 일정한 거리를 더 갈 때마다 <b>100원씩</b> 올라가요. 몇 번 올랐는지만 알면 요금을 알 수 있어요.","미터기가 n번 올랐을 때 요금을 식으로 쓰면?","변하는 수를 <b>문자</b>로 나타내면 긴 말도 짧은 식 하나가 돼요. 문자에 수를 넣어 계산한 값이 <b>식의 값</b>이에요."],
    [2,0,"game","외국 요리책: 350°F는 우리 오븐으로 몇 도?","쿠키 굽는 날","외국 요리책의 온도는 섭씨가 아니라 <b>화씨(°F)</b>로 적혀 있어요. 화씨 온도에서 32를 빼고 5/9를 곱하면 섭씨 온도가 돼요.","화씨 온도를 F라고 하면 섭씨 온도는 어떤 식일까?","식의 문자에 수를 넣는 것을 <b>대입</b>한다고 해요. 음수를 대입할 때는 괄호를 써요."],
    [3,2,"op","우리 가족 통신비: 고지서 합치기","가족 결합 할인","가족이 쓰는 휴대폰 요금은 <b>기본요금 a원</b>과 <b>데이터 1 GB에 b원</b>으로 정해져요. 네 장의 고지서를 한 장으로 합치면 간단해져요.","(2a + 3b)와 (a + 5b)를 더하면?","문자와 차수가 같은 <b>동류항</b>끼리만 모아 계산해요. 괄호 앞에 −가 있으면 괄호 안의 부호를 모두 바꾸어요."],
    [4,4,"op","배달 영수증: 치킨은 몇 마리였을까?","토요일 저녁 배달 앱","영수증이 젖어서 <b>치킨 수량</b>이 안 보여요. 치킨 값, 배달비, 낸 돈은 보여요.","치킨 수를 x로 놓으면 어떤 등식이 될까?","등식의 양쪽에서 같은 수를 빼거나 같은 수(0이 아닌 수)로 나누어도 등식은 성립해요. 이 성질로 x만 남기면 돼요."],
    [5,4,"op","지각 직전: 몇 분 걷고 몇 분 뛰어야 할까?","등굣길 1200 m","학교까지 <b>1200 m</b>, 남은 시간은 <b>14분</b>이에요. 걸으면 1분에 60 m, 뛰면 1분에 150 m를 가요. 처음에는 걷다가 나중에 뛰려고 해요.","딱 맞게 도착하려면 걷는 시간은 최대 몇 분일까?","걷는 시간을 x분으로 놓으면 뛰는 시간은 (14 − x)분이에요. 구하려는 것을 x로 놓고, 거리가 같다는 것으로 방정식을 세워요."]
  ]);
  R.unit('g1u4', [
    [1,0,"game","산에서 길을 잃었어요: 위치를 숫자로 신고하기","119 구조 신고","산에서 신고할 때는 나무나 바위 말고 <b>숫자로 된 위치</b>를 말해야 구조대가 빨리 와요. 대피소를 (0, 0)으로 정하고 동쪽과 북쪽을 +로 읽어요.","(3, −2)와 (−2, 3)은 같은 곳일까?","두 수의 순서를 정해 짝 지은 것이 <b>순서쌍</b>이에요. x좌표를 먼저, y좌표를 나중에 적고, 순서가 바뀌면 다른 점이 돼요."],
    [2,1,"op","휴대폰 배터리 그래프: 하루를 읽어라","설정 화면 속 그래프","휴대폰 설정에는 <b>하루 동안 배터리가 어떻게 변했는지</b> 보여 주는 그래프가 있어요. 선만 보고도 언제 무엇을 했는지 짐작할 수 있어요.","가장 빨리 닳은 때는 언제일까? 선의 모양에서 무엇을 보면 될까?","<b>그래프</b>에서는 한 양이 변할 때 다른 양이 어떻게 변하는지 한눈에 보여요. 올라가면 늘어남, 내려가면 줄어듦, 평평하면 그대로예요."],
    [3,1,"op","갯벌에 들어가도 되는 시간: 밀물과 썰물 그래프","서해안 갯벌 체험","갯벌은 물이 빠졌을 때만 들어갈 수 있어요. 시간에 따른 <b>바닷물 높이 그래프</b>를 보고 안전한 시간을 정해요.","물 높이가 2 m보다 낮은 때는 몇 시부터 몇 시까지일까?","그래프의 가로 위치는 시각, 세로 위치는 물 높이예요. 어떤 높이에 가로선을 긋고 그래프가 그 아래에 있는 구간을 찾으면 돼요."],
    [4,2,"op","환전 계산기: 여행 갈 돈 바꾸기","공항 환전소","외국 돈으로 바꿀 때 <b>바꾸는 돈이 2배가 되면 받는 돈도 2배</b>가 돼요. 환율은 날마다 달라요.","1달러가 1400원인 날과 1300원인 날, 그래프는 어떻게 다를까?","x가 2배, 3배가 될 때 y도 2배, 3배가 되면 y는 x에 <b>정비례</b>하고 y = ax로 나타내요. 그래프는 원점을 지나는 직선이에요."],
    [5,3,"op","12 km를 가는 방법: 걷기, 자전거, 버스","주말 나들이 길","집에서 바다까지 <b>12 km</b>예요. 빨리 가면 걸리는 시간이 줄어요. 빠르기를 2배로 하면 시간은 몇 배가 될까요?","속력과 시간을 곱하면 항상 얼마일까?","x가 2배, 3배가 될 때 y가 1/2배, 1/3배가 되면 y는 x에 <b>반비례</b>하고 y = a/x로 나타내요. x와 y의 곱은 항상 a예요."]
  ]);
  R.unit('g1u5', [
    [1,1,"op","시곗바늘이 이루는 각: 몇 시일 때 직각일까?","교실 벽시계","벽시계의 두 바늘은 늘 어떤 각을 이뤄요. 점심시간 12시 30분에는 <b>평각처럼 보이지만</b> 정말 180°일까요?","시침도 조금씩 움직인다면 12시 30분의 각은 몇 도일까?","0°보다 크고 90°보다 작은 각은 <b>예각</b>, 90°는 <b>직각</b>, 90°보다 크고 180°보다 작은 각은 <b>둔각</b>, 180°는 <b>평각</b>이에요."],
    [2,2,"op","입체 교차로: 두 도로는 만날까?","하늘에서 본 고속도로","지도에서는 두 도로가 엇갈려 만나는 것처럼 보이지만, 실제로는 <b>하나가 다른 하나의 위</b>로 지나가기도 해요.","만나지도 않고 나란하지도 않은 두 길을 무엇이라고 할까?","공간에서 두 직선이 만나지도 않고 평행하지도 않으면 <b>꼬인 위치</b>에 있다고 해요. 한 평면 위에서는 있을 수 없는 관계예요."],
    [3,3,"op","잠망경 만들기: 거울은 왜 45°일까?","담장 너머 공연 보기","키 큰 담장 너머를 보려고 거울 두 장으로 <b>잠망경</b>을 만들어요. 거울이 놓인 각도가 맞아야 눈앞에 똑바른 모습이 보여요.","들어오는 빛과 나가는 빛이 나란하려면 두 거울은 어떻게 놓아야 할까?","평행한 두 직선이 다른 한 직선과 만나면 <b>엇각</b>의 크기가 서로 같아요. 거꾸로 엇각의 크기가 같으면 두 직선은 평행해요."],
    [4,4,"op","지도에서 산책 거리 재기: 컴퍼스로 길이 옮기기","공원 안내 지도","꺾인 산책길의 길이를 자로 하나하나 재기는 번거로워요. <b>컴퍼스로 길이를 그대로 옮겨</b> 한 줄로 이어 붙이면 한 번에 잴 수 있어요.","지도 속 꺾인 길을 곧은 직선 위에 옮기려면 컴퍼스를 어떻게 쓸까?","눈금 없는 자와 컴퍼스만으로 도형을 그리는 것이 <b>작도</b>예요. 컴퍼스는 길이를 재어 다른 곳으로 옮길 때 써요."],
    [5,6,"op","강을 건너지 않고 강 너비 재기","고대부터 쓴 측량법","강 건너 나무까지의 거리를 직접 잴 수 없어요. 강가에 <b>똑같은 삼각형을 하나 더</b> 만들면 땅 위에서 잴 수 있어요.","땅 위의 어느 길이를 재면 강 너비와 같을까?","한 변의 길이와 그 양 끝 각의 크기가 각각 같은 두 삼각형은 합동이에요(<b>ASA 합동</b>). 합동인 도형에서 대응변의 길이는 같아요."]
  ]);
  R.unit('g1u6', [
    [1,0,"op","맨홀 뚜껑은 왜 둥글까?","길 위의 뚜껑","길에 있는 맨홀 뚜껑은 대부분 <b>둥근 모양</b>이에요. 네모나 세모 뚜껑은 비스듬히 세우면 어떤 일이 생길까요?","네모 뚜껑의 한 변과 대각선 가운데 어느 쪽이 더 길까?","다각형에서 이웃하지 않는 두 꼭짓점을 이은 선분이 <b>대각선</b>이에요. 정사각형의 대각선은 한 변보다 길지만, 원은 어느 방향으로 재도 너비가 지름으로 같아요."],
    [2,1,"op","태블릿 받침대: 화면 각도는 몇 도?","책상 위 받침대","접이식 받침대를 펴면 <b>삼각형</b>이 생겨요. 삼각형의 두 각만 알면 화면이 벌어진 각도를 재지 않고 알 수 있어요.","받침대의 바깥쪽 각은 안쪽 두 각과 어떤 관계일까?","삼각형의 한 외각의 크기는 그와 이웃하지 않는 두 내각의 크기의 합과 같아요. 세 내각의 크기의 합은 180°예요."],
    [3,2,"op","카메라 조리개: 날 여섯 장이 만드는 도형","카메라 렌즈 속","카메라 렌즈 안에는 얇은 날들이 겹쳐 가운데에 <b>정다각형 구멍</b>을 만들어요. 날이 많을수록 구멍이 둥글어져요.","날이 8장이면 구멍의 한 내각은 몇 도일까?","n각형의 내각의 크기의 합은 180° × (n − 2), 외각의 크기의 합은 항상 360°예요. 정n각형의 한 외각은 360° ÷ n이에요."],
    [4,4,"op","와이퍼가 닦는 넓이: 비 오는 날 앞 유리","자동차 앞 유리","자동차 와이퍼는 <b>부채꼴에서 안쪽 작은 부채꼴을 뺀</b> 모양으로 유리를 닦아요.","와이퍼 고무가 길어지면 닦는 넓이는 어떻게 달라질까?","반지름이 r, 중심각이 x°인 부채꼴의 넓이는 πr² × x/360이에요. 닦이는 부분은 큰 부채꼴에서 작은 부채꼴을 빼면 돼요."],
    [5,4,"op","육상 트랙의 비밀: 바깥 레인은 왜 앞에서 출발할까?","운동회 한 바퀴 달리기","트랙은 양쪽이 반원이에요. 바깥 레인은 반원이 더 커서 한 바퀴가 길어요. 그래서 <b>출발선을 앞으로</b> 옮겨 줘요.","레인 폭이 1 m라면 옆 레인은 몇 m 앞에서 출발해야 공평할까?","반지름이 r인 원의 둘레의 길이는 2πr이에요. 반지름이 1 m 커지면 둘레는 반지름과 상관없이 항상 2π m(약 6.28 m) 길어져요."]
  ]);
  R.unit('g1u7', [
    [1,0,"game","과자 상자 전개도 검사관: 접으면 이 상자가 될까?","과자 상자 공장","상자는 펼친 종이 한 장으로 인쇄해서 접어요. 전개도가 틀리면 상자가 안 만들어져요. <b>불량 전개도</b>를 찾아 주세요.","면이 여섯 개이기만 하면 항상 직육면체가 될까?","다각형인 면으로만 둘러싸인 입체도형이 <b>다면체</b>예요. 두 밑면이 평행하고 합동이며 옆면이 직사각형이면 <b>각기둥</b>이에요."],
    [2,2,"op","빗물 저금통: 지붕에 내린 비는 몇 L일까?","빗물 재활용 시설","비가 30 mm 왔다는 것은 <b>바닥에 물이 30 mm 높이로 고이는 양</b>이라는 뜻이에요. 지붕에 내린 빗물을 모아 화분에 줘요.","지붕 넓이가 20 m²일 때 비가 30 mm 오면 물통은 몇 L가 찰까?","기둥의 부피는 (밑넓이) × (높이)예요. 1 m³는 1000 L이고, 1 cm³는 1 mL예요."],
    [3,2,"game","팝콘은 어느 통이 이득일까?","영화관 매점","같은 값인데 통 모양이 달라요. <b>원기둥 통, 네모 통, 원뿔 컵</b> 가운데 어디에 팝콘이 가장 많이 들어갈까요?","원뿔 컵은 같은 크기의 원기둥 통의 몇 분의 몇일까?","뿔의 부피는 밑넓이와 높이가 같은 기둥의 부피의 <b>1/3</b>이에요."],
    [4,3,"op","내 방 벽 칠하기: 페인트는 몇 통?","방 꾸미기","방의 네 벽만 칠하려고 해요. 문과 창문은 빼고, <b>페인트 한 통으로 몇 m²</b>를 칠할 수 있는지 보고 사야 해요.","네 벽을 펼치면 어떤 모양일까?","기둥의 겉넓이는 (밑넓이) × 2 + (옆넓이)이고, 옆넓이는 (밑면의 둘레) × (높이)예요."],
    [5,4,"op","아이스크림이 녹으면 콘에서 넘칠까?","여름날 아이스크림 가게","동그란 아이스크림 한 덩이를 콘 위에 얹었어요. 다 녹으면 콘 안에 <b>모두 담길까요, 넘칠까요?</b>","반지름이 3 cm인 공 모양이 녹으면 반지름이 3 cm인 콘의 높이가 몇 cm여야 다 담길까?","반지름이 r인 구의 부피는 4/3 × πr³, 밑면의 반지름이 r이고 높이가 h인 원뿔의 부피는 1/3 × πr²h예요."]
  ]);
  R.unit('g1u8', [
    [1,0,"op","별점 4.0의 비밀: 평균만 믿어도 될까?","배달 앱 별점","두 가게의 별점 평균이 <b>똑같이 4.0</b>이에요. 그런데 한 곳은 모두 비슷하게 주었고, 한 곳은 5점과 1점으로 나뉘었어요.","평균, 중앙값, 최빈값 가운데 무엇을 보면 차이가 보일까?","자료 전체의 특징을 하나의 수로 나타낸 것이 <b>대푯값</b>이에요. 평균, 중앙값, 최빈값이 있고 자료에 따라 알맞은 것이 달라요."],
    [2,1,"op","정류장 시간표는 줄기와 잎 그림","버스 정류장 안내판","버스 정류장 시간표를 보면 왼쪽에 <b>시</b>, 오른쪽에 <b>분</b>이 줄지어 있어요. 어디서 본 그림 같지 않나요?","7시 줄에 05 17 29 41 53이라고 있으면 버스는 몇 분마다 올까?","줄기와 잎 그림은 자료를 <b>줄기</b>와 <b>잎</b>으로 나누어 나타내요. 자료의 값을 그대로 알 수 있고, 어디에 몰려 있는지도 보여요."],
    [3,2,"op","걸음 수 30일: 휴대폰 기록을 표로 정리하기","만보기 앱","휴대폰에 30일 동안의 걸음 수가 쌓였어요. 하루하루 숫자만 보면 어지러워요. <b>몇 걸음씩 묶으면</b> 내 습관이 보일까요?","2000걸음씩 묶으면 어느 구간이 가장 많을까?","변량을 일정한 간격으로 나눈 구간이 <b>계급</b>, 각 계급에 속하는 자료의 수가 <b>도수</b>예요. 이를 표로 만든 것이 도수분포표, 직사각형으로 나타낸 것이 <b>히스토그램</b>이에요."],
    [4,3,"op","헌혈 준비: 혈액형은 어떤 비율로 필요할까?","헌혈의 집","어느 학교 학생들의 혈액형을 조사했더니 <b>상대도수</b>가 A형 0.34, B형 0.27, O형 0.28이었어요. AB형 칸은 번져서 안 보여요. 다른 학교에 가면 몇 명쯤 될까요?","전체가 200명인 학교라면 O형은 약 몇 명일까?","(상대도수) = (그 계급의 도수) ÷ (도수의 총합)이고, 상대도수의 총합은 <b>항상 1</b>이에요. 도수는 도수의 총합에 상대도수를 곱해 구해요."],
    [5,4,"op","횡단보도 초록불, 충분할까? 직접 조사하기","학교 앞 건널목","학교 앞 건널목의 초록불이 너무 짧다는 말이 나와요. 느낌이 아니라 <b>자료를 모아</b> 구청에 알려 주려고 해요.","누구의 걷는 빠르기를 재야 공평한 조사가 될까?","통계적 문제해결은 <b>문제 설정, 자료 수집, 자료 분석, 결과 해석</b> 순서로 해요. 자료를 어떻게 모으느냐에 따라 결론이 달라질 수 있어요."]
  ]);
  R.unit('g2u1', [
    [1,0,"op","공구 상자의 분수: 3/8인치는 몇 mm?","자전거 수리점","외국에서 만든 공구에는 <b>3/8, 5/16</b>처럼 인치 크기가 분수로 적혀 있어요. 우리나라 볼트는 mm로 적혀 있으니 바꿔야 맞는 공구를 찾아요. 1인치는 정확히 25.4 mm예요.","3/8을 소수로 고치면 끝이 있을까?","소수점 아래에 0이 아닌 숫자가 유한 번 나타나는 소수를 <b>유한소수</b>, 무한 번 나타나는 소수를 <b>무한소수</b>라고 해요."],
    [2,1,"game","타율 0.333의 진짜 얼굴: 전광판 속 순환소수","야구장 전광판","타율은 <b>안타 수를 타수로 나눈 값</b>이에요. 전광판에는 소수 셋째 자리까지만 나와요. 0.333이라고 적힌 선수의 진짜 타율은 얼마일까요?","30타수 10안타와 1000타수 333안타는 전광판에서 구별될까?","소수점 아래의 어떤 자리부터 일정한 숫자의 배열이 한없이 되풀이되는 무한소수가 <b>순환소수</b>예요. 기약분수의 분모의 소인수가 2나 5뿐이면 유한소수, 그 밖의 소인수가 있으면 순환소수예요."],
    [3,1,"op","되풀이 조명 줄: 100번째 전구는 무슨 숫자?","축제 거리 조명","거리 조명이 <b>1/7의 소수점 아래 숫자</b> 순서대로 켜져요. 1, 4, 2, 8, 5, 7이 계속 되풀이돼요.","전구를 다 세지 않고 100번째 전구의 숫자를 알 수 있을까?","되풀이되는 가장 짧은 배열이 <b>순환마디</b>예요. 순환마디의 숫자가 6개이면 6으로 나눈 나머지로 몇 번째 숫자인지 알 수 있어요."],
    [4,2,"op","셋이 나눠 낸 10000원: 남은 1원은 어디로?","정산 앱","떡볶이 값 10000원을 셋이 똑같이 나누면 앱에는 <b>3333원</b>이라고 나와요. 셋이 내면 9999원이에요.","0.333…을 세 번 더하면 0.999…일까, 1일까?","순환소수는 분수로 나타낼 수 있어요. 0.333…은 1/3이므로 세 배를 하면 정확히 1이에요. 그래서 0.999…는 1과 <b>같은 수</b>예요."],
    [5,2,"game","계산기 화면 수사대: 이 수는 원래 어떤 분수?","책상 위 계산기","계산기에 <b>0.27272727</b>이 떠 있어요. 누가 어떤 나눗셈을 했을까요? 되풀이되는 숫자가 단서예요.","순환마디가 두 자리이면 양변에 얼마를 곱해서 빼면 될까?","양변에 10, 100, 1000…을 알맞게 곱해 소수점 아래가 똑같은 두 식을 만들어요. 두 식을 빼면 소수점 아래 부분이 없어져서 분수로 고칠 수 있어요."]
  ]);
  R.unit('g2u2', [
    [1,0,"op","1 GB에는 사진이 몇 장? 2의 거듭제곱 저장 공간","꽉 찬 휴대폰","휴대폰 저장 공간은 <b>2의 거듭제곱</b>으로 세요. 여기서는 1 KB = 2<sup>10</sup> B, 1 MB = 2<sup>10</sup> KB, 1 GB = 2<sup>10</sup> MB로 셀게요.","4 MB짜리 사진은 64 GB 휴대폰에 몇 장까지 들어갈까?","밑이 같은 거듭제곱의 곱은 지수를 더해요. a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup>이에요. 큰 수도 지수만 더하고 빼면 돼요."],
    [2,1,"op","도시락을 밖에 두면: 세균은 20분마다 2배","여름 소풍 도시락","따뜻한 곳에서 어떤 세균은 <b>20분마다 2배</b>로 늘어난다고 해요. 냉장고에 넣으면 거의 늘지 않아요.","3시간 뒤에는 처음의 몇 배일까? 1시간 일찍 냉장고에 넣으면?","a ≠ 0이고 m, n이 자연수일 때, a<sup>m</sup> ÷ a<sup>n</sup>은 m > n이면 a<sup>m−n</sup>, m = n이면 1, m < n이면 1/a<sup>n−m</sup>이에요."],
    [3,2,"op","벽지는 몇 장? 문자로 세는 벽 넓이","도배하는 날","벽의 가로는 <b>6a</b>, 세로는 <b>4b</b>예요. 벽지 한 장은 가로 <b>2a</b>, 세로 <b>b</b>예요. 크기를 몰라도 몇 장이 필요한지 알 수 있어요.","벽 넓이를 벽지 넓이로 나누면 문자는 어디로 갈까?","단항식의 나눗셈은 분수로 고쳐서 계수는 계수끼리, 문자는 문자끼리 계산해요. 24ab ÷ 2ab = 12처럼 문자가 모두 약분되기도 해요."],
    [4,3,"op","버스 계수기: 타고 내린 사람을 식으로","출근길 버스","버스에 어른 x명, 학생 y명씩 무리 지어 타고 내려요. 카드 단말기는 <b>몇 무리가 탔는지</b>만 기록해요.","(3x + 5y) − (x + 2y)는 버스에 남은 사람을 뜻할까?","다항식의 덧셈과 뺄셈은 괄호를 풀고 <b>동류항</b>끼리 모아 계산해요. 뺄셈은 빼는 식의 각 항의 부호를 바꾸어 더해요."],
    [5,4,"op","우리 집 평면도: 방 넓이를 식으로 읽기","아파트 평면도","평면도에 방의 길이가 식으로 적혀 있어요. 거실의 세로는 <b>2a</b>, 가로는 <b>3a + b</b>예요.","전체 넓이를 알 때 지워진 가로 길이는 어떻게 찾을까?","단항식과 다항식의 곱은 <b>분배법칙</b>으로 전개해요. 다항식을 단항식으로 나눌 때는 각 항을 단항식으로 나누어요."]
  ]);
  R.unit('g2u3', [
    [1,0,"game","기내 가방 검사대: 이 가방은 들고 탈 수 있을까?","공항 검색대","비행기에 들고 타는 가방에는 규칙이 있어요. 여기서는 <b>세 변의 길이의 합이 115 cm 이하, 무게가 10 kg 이하</b>여야 해요.","딱 115 cm인 가방은 통과할까?","부등호 <, >, ≤, ≥를 써서 수나 식의 크기 관계를 나타낸 것이 <b>부등식</b>이에요. \"이하\"는 ≤, \"미만\"은 <이에요."],
    [2,1,"op","두 가게에 같은 쿠폰: 순서가 바뀔까?","온라인 쇼핑","운동화가 가 가게는 a원, 나 가게는 b원이고 <b>a < b</b>예요. 두 가게에 똑같은 쿠폰을 쓰면 여전히 가 가게가 쌀까요?","양쪽에 음수를 곱하면 왜 방향이 바뀔까?","부등식의 양변에 같은 수를 더하거나 빼도, 같은 양수를 곱하거나 나누어도 부등호의 방향은 그대로예요. 같은 <b>음수</b>를 곱하거나 나누면 방향이 바뀌어요."],
    [3,2,"op","데이터 요금제: 몇 GB부터 무제한이 이득일까?","휴대폰 대리점","기본 요금제는 <b>월 20000원에 1 GB마다 3000원</b>, 무제한은 <b>월 50000원</b>이에요.","한 달에 몇 GB보다 많이 쓰면 무제한이 유리할까?","구하려는 수를 x로 놓고 크기를 비교하는 부등식을 세워요. 풀이가 끝나면 해가 문제의 뜻에 맞는지 확인해요."],
    [4,2,"op","엘리베이터에 상자 몇 개까지 실을까?","이사하는 날","엘리베이터에는 <b>최대 600 kg</b>까지 실을 수 있어요. 몸무게 70 kg인 기사님이 20 kg짜리 상자를 싣고 함께 타요.","한 번에 상자를 최대 몇 개까지 실을 수 있을까?","개수를 구하는 문제에서는 해가 되는 수 가운데 <b>자연수</b>만 답이 돼요. 26.5보다 작거나 같은 가장 큰 자연수는 26이에요."],
    [5,2,"op","기차 출발 40분 전: 어디까지 다녀올 수 있을까?","기차역 앞","기차가 떠나기까지 <b>40분</b> 남았어요. 갈 때는 시속 4 km, 올 때는 짐이 있어서 시속 3 km로 걸어요. 물건 사는 데 5분이 걸려요.","역에서 몇 km 안에 있는 가게까지 다녀올 수 있을까?","(시간) = (거리) ÷ (속력)이에요. 가는 시간, 머무는 시간, 오는 시간을 더한 것이 남은 시간 이하여야 해요. 단위를 먼저 맞추어요."]
  ]);
  R.unit('g2u4', [
    [1,0,"op","농구 20점의 비밀: 2점 슛과 3점 슛","농구 경기 기록지","우리 팀이 골을 <b>9번</b> 넣어 <b>20점</b>을 얻었어요. 2점 슛과 3점 슛을 각각 몇 번 넣었는지는 기록지가 찢어져 보이지 않아요. 자유투는 없었어요.","골의 수만 알 때와 점수까지 알 때, 가능한 경우는 어떻게 달라질까?","두 일차방정식을 한 쌍으로 묶은 것이 <b>연립일차방정식</b>이고, 두 식을 동시에 참이 되게 하는 x, y의 값의 순서쌍이 그 <b>해</b>예요."],
    [2,1,"op","동전 저금통: 세지 않고 개수 알아내기","은행 동전 창구","은행에서는 동전을 하나씩 세지 않고 <b>무게</b>로도 확인할 수 있어요. 100원짜리는 5.42 g, 500원짜리는 7.7 g이에요. 여기서는 계산하기 쉽게 5 g과 8 g으로 할게요.","동전 수와 전체 무게를 알면 각각 몇 개인지 알 수 있을까?","한 문자를 없애서 해를 구해요. 식을 한 문자에 대해 풀어 다른 식에 넣는 방법이 <b>대입법</b>, 두 식을 더하거나 빼서 없애는 방법이 <b>가감법</b>이에요."],
    [3,1,"op","원두 섞기: 값과 무게를 모두 맞춰라","동네 카페","고소한 원두는 <b>100 g에 3000원</b>, 향긋한 원두는 <b>100 g에 5000원</b>이에요. 둘을 섞어 <b>500 g에 19000원</b>짜리를 만들려고 해요.","두 원두를 각각 몇 g씩 섞어야 할까?","무엇을 x, y로 놓을지 먼저 정하고, 무게에 대한 식과 값에 대한 식을 하나씩 세워요."],
    [4,1,"op","강 위의 배: 올라갈 때와 내려올 때","강을 오가는 유람선","같은 배인데 강을 <b>거슬러 올라가면 2시간, 내려오면 1시간</b>이 걸려요. 강물도 흐르기 때문이에요. 거리는 12 km예요.","배의 속력과 강물의 속력은 각각 얼마일까?","거슬러 올라갈 때의 속력은 (배) − (강물), 내려올 때는 (배) + (강물)이에요. 두 상황에서 식을 하나씩 세워요."],
    [5,1,"game","영양 성분표 맞추기: 달걀과 우유로 단백질 채우기","아침 식단 짜기","달걀 한 개에는 단백질 <b>6 g</b>, 우유 한 컵에도 <b>6 g</b>이 있지만 열량은 달라요. 성분표를 보고 두 가지 목표를 한꺼번에 맞춰요.","두 조건을 식 두 개로 쓰면 어떤 음식을 얼마나 먹을지 정할 수 있을까?","문제의 뜻에 맞게 연립방정식을 세우고 풀어요. 구한 해가 문제에 맞는지 꼭 확인해요."]
  ]);
  R.unit('g2u5', [
    [1,0,"game","택배 요금표는 함수일까?","택배 접수대","무게를 재면 요금이 정해져요. 그렇다면 거꾸로 <b>요금만 보고 무게를 알 수</b> 있을까요?","어느 쪽이 함수이고, 어느 쪽이 함수가 아닐까?","x의 값이 변함에 따라 y의 값이 <b>하나씩</b> 정해지는 관계가 있을 때, y를 x의 <b>함수</b>라고 해요."],
    [2,2,"op","비행기 착륙: 고도 그래프의 두 절편","공항 관제탑","비행기가 <b>9000 m</b> 높이에서 1분에 600 m씩 내려오기 시작해요. 관제탑은 몇 분 뒤에 땅에 닿을지 미리 알아야 해요.","그래프가 y축, x축과 만나는 점은 각각 무엇을 뜻할까?","그래프가 x축과 만나는 점의 x좌표가 <b>x절편</b>, y축과 만나는 점의 y좌표가 <b>y절편</b>이에요."],
    [3,3,"game","어디가 더 가파를까? 표지판, 경사로, 계단","동네 경사 탐사","도로 표지판의 <b>10%</b>는 수평으로 100 m 가는 동안 10 m 올라간다는 뜻이에요. 휠체어 경사로는 <b>1/12</b>, 계단은 그보다 훨씬 가팔라요.","서로 다르게 적힌 가파르기를 한 가지 수로 비교할 수 있을까?","x의 값의 증가량에 대한 y의 값의 증가량의 비율이 <b>기울기</b>예요. 기울기의 절댓값이 클수록 그래프가 가팔라요."],
    [4,4,"op","천둥은 몇 km 밖일까? 기온과 소리의 빠르기","비 오는 날 창밖","번개가 번쩍하고 몇 초 뒤에 천둥소리가 들려요. 소리의 빠르기는 <b>0℃일 때 초속 331 m</b>이고 기온이 1℃ 오를 때마다 <b>초속 0.6 m씩</b> 빨라져요.","기온이 25℃일 때 소리의 빠르기를 식으로 구할 수 있을까?","처음 값이 y절편, 1만큼 변할 때마다 달라지는 양이 기울기예요. 두 가지를 알면 일차함수의 식 <b>y = ax + b</b>를 세울 수 있어요."],
    [5,6,"op","전기차와 휘발유차: 몇 km부터 이득일까?","자동차 고르기","전기차는 처음 값이 더 비싸지만 달리는 데 드는 돈이 적어요. <b>오래 탈수록</b> 이야기가 달라져요.","두 비용이 같아지는 거리는 그래프의 어디에서 보일까?","두 일차함수의 그래프의 <b>교점의 좌표</b>는 두 식을 묶은 연립방정식의 해와 같아요. 교점의 양쪽에서는 어느 쪽이 더 큰지가 바뀌어요."]
  ]);
  R.unit('g2u6', [
    [1,0,"op","실과 추로 만든 수평계: 이등변삼각형의 힘","옛날 건축가의 도구","옛날 사람들은 <b>길이가 같은 막대 두 개</b>로 A자 모양을 만들고, 꼭대기에 추를 매달아 바닥이 평평한지 알아냈어요.","추의 실이 가로 막대의 한가운데를 지나면 왜 바닥이 수평일까?","이등변삼각형의 꼭지각의 이등분선은 밑변을 <b>수직이등분</b>해요. 그래서 꼭짓점에서 내린 실이 밑변의 가운데를 지나면, 그 실이 꼭지각의 이등분선이고 실과 밑변은 수직이에요."],
    [2,2,"op","미끄러지는 사다리: 한가운데 고양이가 지나간 길","담벼락 사다리","벽에 기댄 사다리가 스르르 미끄러져요. 사다리 <b>한가운데 앉은 고양이</b>는 어떤 길을 따라 움직일까요?","벽 모서리에서 고양이까지의 거리는 변할까?","직각삼각형의 <b>외심</b>은 빗변의 중점이에요. 외심에서 세 꼭짓점까지의 거리는 모두 같으므로, 빗변의 길이가 그대로이면 거리도 그대로예요."],
    [3,3,"op","세 도로 사이 소방서: 어느 도로로든 똑같이 빨리","도시 계획실","세 도로로 둘러싸인 마을에 소방서를 지어요. <b>세 도로까지의 거리가 모두 같아야</b> 어느 쪽으로든 빨리 나갈 수 있어요.","세 도로까지의 거리가 모두 같은 곳은 어떻게 찾을까?","삼각형의 세 내각의 이등분선은 한 점에서 만나고, 그 점이 <b>내심</b>이에요. 내심에서 세 변까지의 거리는 모두 같아요."],
    [4,6,"op","줄자 하나로 창틀이 반듯한지 검사하기","목공소 창틀 검사","목수는 각도기 없이 <b>줄자로 대각선 두 개</b>를 재서 창틀이 직사각형인지 확인해요.","네 변의 길이만 재면 직사각형이라고 할 수 있을까?","두 대각선의 길이가 같은 <b>평행사변형</b>은 직사각형이에요. 두 쌍의 대변의 길이가 각각 같으면 평행사변형이에요."],
    [5,6,"op","꺾인 땅 경계 펴기: 넓이는 그대로","이웃한 두 밭","두 밭의 경계가 <b>꺾여 있어서</b> 농사짓기 불편해요. 두 사람의 땅 넓이는 그대로 두고 경계를 곧게 펴고 싶어요.","삼각형의 넓이를 그대로 두고 꼭짓점을 옮기려면 어느 길로 움직여야 할까?","밑변이 공통이고 꼭짓점이 밑변과 <b>평행한 직선</b> 위에 있는 삼각형들은 넓이가 모두 같아요. 밑변의 길이와 높이가 같기 때문이에요."]
  ]);
  R.unit('g2u7', [
    [1,0,"op","지도 축척: 3 cm는 실제로 몇 km?","등산 지도","축척 <b>1 : 50000</b>인 지도에서 1 cm는 실제로 50000 cm예요. 지도와 실제 땅은 서로 닮은 도형이에요.","지도에서 길이가 4 cm인 길은 실제로 몇 km일까? 넓이는?","닮은 두 평면도형에서 대응변의 길이의 비가 <b>닮음비</b>예요. 닮음비가 m : n이면 넓이의 비는 m² : n²이에요."],
    [2,1,"op","엄지손가락으로 거리 재기","야영장 거리 어림","팔을 쭉 펴고 엄지를 세운 다음 한쪽 눈을 번갈아 감으면 엄지가 <b>옆으로 뛰어 보여요</b>. 이것으로 멀리 있는 물건까지의 거리를 어림할 수 있어요.","엄지가 뛴 거리에 10을 곱하면 왜 거리가 될까?","두 쌍의 대응각의 크기가 각각 같은 두 삼각형은 닮음이에요(<b>AA 닮음</b>). 닮은 삼각형에서 대응변의 길이의 비는 일정해요."],
    [3,2,"op","빔 프로젝터를 얼마나 뒤로 옮길까?","교실 영화 상영","빔 프로젝터를 뒤로 옮기면 화면이 커져요. 지금은 <b>2 m 거리에서 화면 폭이 1.5 m</b>예요.","화면 폭을 3 m로 만들려면 몇 m 뒤에 놓아야 할까?","삼각형의 한 변에 평행한 직선이 다른 두 변과 만나면, 잘려 나온 작은 삼각형은 처음 삼각형과 닮음이에요. 그래서 거리의 비와 화면 폭의 비가 같아요."],
    [4,4,"game","TV 크기의 비밀: 65인치는 거실장에 들어갈까?","가전제품 매장","TV의 \"인치\"는 <b>화면 대각선의 길이</b>예요. 가로와 세로는 직접 계산해야 거실에 들어가는지 알 수 있어요.","가로 120 cm, 세로 90 cm인 화면의 대각선은 몇 cm일까?","직각삼각형에서 직각을 낀 두 변의 길이를 a, b, 빗변의 길이를 c라고 하면 <b>a² + b² = c²</b>이에요."],
    [5,4,"op","긴 낚싯대를 엘리베이터에 실을 수 있을까?","바다낚시 가는 날","길이가 <b>2.6 m</b>인 낚싯대를 높이 2.4 m, 폭 1 m인 엘리베이터에 실어야 해요. 똑바로 세우면 천장에 닿아요.","비스듬히 기울이면 들어갈까? 가장 긴 길은 어디일까?","직사각형의 대각선의 길이를 직접 구하지 않아도, 두 변의 제곱의 합과 막대 길이의 제곱을 <b>비교</b>하면 막대가 비스듬히 들어가는지 알 수 있어요."]
  ]);
  R.unit('g2u8', [
    [1,0,"op","자물쇠 비밀번호: 다 눌러 보면 얼마나 걸릴까?","자전거 자물쇠","숫자 네 개를 맞추는 자물쇠가 있어요. 0부터 9까지 고를 수 있어요. <b>번호를 잊어버리면</b> 최대 몇 번 돌려 봐야 할까요?","한 자리가 늘어날 때마다 경우의 수는 몇 배가 될까?","두 사건이 <b>동시에</b> 일어나는 경우의 수는 각각의 경우의 수의 곱이에요. 자리마다 10가지이면 10 × 10 × 10 × 10이에요."],
    [2,0,"op","집에서 도서관까지: 길은 모두 몇 가지?","버스와 지하철 노선도","집에서 역까지는 버스 3가지, 역에서 도서관까지는 지하철 2가지가 있어요. <b>곧장 가는 버스</b>도 2가지 있어요.","더해야 할 때와 곱해야 할 때는 어떻게 다를까?","두 사건이 동시에 일어나지 않으면 경우의 수를 <b>더하고</b>, 두 사건이 동시에(잇달아) 일어나면 <b>곱해요</b>."],
    [3,1,"op","우리 반에 생일이 같은 친구가 있을까?","새 학기 교실","한 반이 <b>25명</b>이면 생일이 같은 두 사람이 있을 확률은 얼마나 될까요? 1년은 365일이나 되는데 말이에요.","짐작해 봐요: 10%쯤? 50%쯤?","같은 실험을 여러 번 되풀이할 때 어떤 사건이 일어나는 상대도수가 가까워지는 일정한 값이 그 사건의 <b>확률</b>이에요."],
    [4,2,"op","비 올 확률 30%: 우산을 챙길까?","아침 일기예보","일기예보에서 비 올 확률이 <b>30%</b>라고 했는데 비가 왔어요. 예보가 틀린 걸까요?","비가 오지 않을 확률은 얼마일까?","사건 A가 일어날 확률이 p이면 일어나지 않을 확률은 <b>1 − p</b>예요. 확률은 0보다 크거나 같고 1보다 작거나 같아요."],
    [5,3,"op","초록불만 만날 확률: 등굣길 신호등 세 개","등굣길 건널목","학교 가는 길에 건널목이 세 개 있어요. 신호등마다 도착했을 때 <b>초록불일 확률이 1/2</b>이고 서로 영향을 주지 않는다고 해요.","한 번도 멈추지 않고 학교에 갈 확률은 얼마일까?","두 사건 A, B가 서로 영향을 끼치지 않을 때 두 사건이 <b>동시에 일어날 확률</b>은 (A의 확률) × (B의 확률)이에요. \"적어도 하나\"는 1에서 빼면 편해요."]
  ]);
  R.unit('u1', [
    [1,0,"op","1600만 화소 사진: 정사각형이면 한 변에 점이 몇 개?","휴대폰 카메라 설정","휴대폰 사진은 작은 점(화소)이 모여 만들어져요. <b>1600만 화소</b>로 정사각형 사진을 찍으면 가로에 점이 몇 개 늘어설까요?","제곱해서 16000000이 되는 양수는 무엇일까?","어떤 수 x를 제곱하여 a가 될 때, x를 a의 <b>제곱근</b>이라고 해요. 양수의 제곱근은 양수와 음수 2개이고, 음수의 제곱근은 생각하지 않아요."],
    [2,1,"op","전망대에서는 몇 km까지 보일까?","바닷가 전망대","높이 올라갈수록 멀리 보여요. 눈높이가 h m일 때 수평선까지의 거리는 약 <b>√(13h) km</b>로 어림할 수 있어요.","눈높이가 4배가 되면 보이는 거리도 4배가 될까?","a > 0, b > 0일 때 a < b이면 √a < √b이고, √a < √b이면 a < b예요. 수가 커지면 제곱근도 커지지만 같은 비율로 커지지는 않아요."],
    [3,3,"op","사고 조사관: 타이어 자국으로 속력 구하기","도로 위의 단서","급하게 멈춘 차는 길에 <b>타이어 자국</b>을 남겨요. 마른 도로에서 자국 길이가 d m이면 속력은 약 <b>시속 √(200d) km</b>로 어림할 수 있어요.","자국이 2배 길면 속력도 2배였을까?","a > 0, b > 0일 때 √a × √b = <b>√(ab)</b>이고, √(a²b) = a√b예요. 근호 안의 제곱인 인수는 밖으로 꺼낼 수 있어요."],
    [4,4,"op","카메라 렌즈 숫자 1.4, 2, 2.8, 4의 비밀","사진 동아리","카메라 렌즈의 조리개 숫자는 <b>1.4, 2, 2.8, 4, 5.6, 8</b>이에요. 간격이 이상해 보이지만 숨은 규칙이 있어요.","옆 숫자로 나누면 항상 얼마가 될까?","a > 0, b > 0일 때 √a ÷ √b = √(a/b)예요. 분모에 근호가 있으면 분모와 분자에 같은 수를 곱해 분모를 <b>유리화</b>해요."],
    [5,5,"game","전선은 모두 몇 m? √ 길이 더하기","전기 배선 공사","벽의 모눈판에 전선을 비스듬히 연결해요. 한 칸 대각선은 <b>√2 m</b>, 두 칸은 <b>2√2 m</b>예요. 필요한 전선을 정확히 주문해요.","√2 + √8은 √10일까?","근호 안의 수가 같은 것끼리 모아 계산해요. √8 = 2√2이므로 √2 + √8 = 3√2예요. √2 + √3은 더 간단히 할 수 없어요."]
  ]);
  R.unit('u2', [
    [1,0,"op","공연 표값을 올리면 수입은? (a + x)(b − y)","학교 밴드 공연","표 한 장을 1000원 올리면 사는 사람이 조금 줄어요. <b>늘어난 돈과 줄어든 돈</b>을 넓이로 보면 한눈에 보여요.","(5 + x)(40 − 2x)를 펼치면 네 조각은 각각 무엇을 뜻할까?","다항식의 곱은 분배법칙으로 전개해요. (a + b)(c + d) = ac + ad + bc + bd예요. 동류항이 있으면 모아서 간단히 해요."],
    [2,1,"op","땅 바꾸기 제안: 10 m 늘리고 10 m 줄이면 똑같을까?","오래된 땅 이야기","한 변이 50 m인 정사각형 밭 주인에게 누가 말해요. \"가로를 <b>10 m 늘리고</b> 세로를 <b>10 m 줄인</b> 밭과 바꿉시다. 둘레는 똑같아요.\"","둘레가 같으면 넓이도 같을까?","합과 차의 곱은 <b>(a + b)(a − b) = a² − b²</b>이에요. 그래서 넓이는 항상 b²만큼 줄어요."],
    [3,1,"game","달력 속 네모: 대각선으로 곱하면 왜 늘 7일까?","벽에 걸린 달력","달력에서 네 날짜를 네모로 골라 <b>대각선끼리 곱해서</b> 빼 봐요. 어느 달, 어느 자리에서 골라도 같은 수가 나와요.","왼쪽 위 날짜를 x라고 하면 나머지 세 수는 어떻게 쓸까?","(x + a)(x + b) = x² + (a + b)x + ab예요. (x + 1)(x + 7) − x(x + 8)을 전개하면 x가 사라지고 7만 남아요."],
    [4,2,"game","한꺼번에 묶는 영수증: 3.7 × 12 + 6.3 × 12","과일 가게 계산대","사과 <b>3.7 kg</b>과 배 <b>6.3 kg</b>을 샀어요. 둘 다 1 kg에 12천 원이에요. 따로 곱하지 않고 한 번에 계산하는 방법이 있어요.","두 곱셈에 똑같이 들어 있는 것은 무엇일까?","하나의 다항식을 두 개 이상의 다항식의 곱으로 나타내는 것이 <b>인수분해</b>예요. 공통으로 들어 있는 인수로 묶는 것이 가장 먼저예요: ma + mb = m(a + b)."],
    [5,3,"op","두루마리 화장지, 얼마나 남았을까?","마트 화장지 코너","감긴 화장지를 옆에서 보면 <b>큰 원에서 작은 원을 뺀</b> 고리 모양이에요. 고리의 넓이를 종이 두께로 나누면 남은 길이를 알 수 있어요.","6² − 2²을 쉽게 계산하는 방법이 있을까?","제곱의 차는 <b>a² − b² = (a + b)(a − b)</b>로 인수분해해요. πR² − πr² = π(R + r)(R − r)이에요."]
  ]);
  R.unit('u3', [
    [1,1,"op","모두 한 번씩 겨루면 45경기: 참가한 팀은 몇 팀?","동네 축구 리그","모든 팀이 서로 <b>한 번씩</b> 경기하는 대회예요. 경기를 모두 세어 보니 <b>45경기</b>였어요.","팀이 n팀이면 경기는 모두 몇 번일까?","AB = 0이면 A = 0 또는 B = 0이에요. 인수분해하여 해를 구한 뒤, 문제의 뜻에 맞는 해만 답으로 골라요."],
    [2,1,"op","단체 버스 빌리기: 사람이 늘면 할인","체험학습 버스","버스 회사는 20명이면 한 사람에 <b>10000원</b>, 한 명 늘 때마다 모두에게 <b>200원씩</b> 깎아 줘요. 단, 한 사람 요금은 <b>7000원 이상</b>이에요. 모두 240000원을 냈어요.","20명보다 몇 명이 더 탔을까?","이차방정식은 먼저 (이차식) = 0 꼴로 정리한 다음 인수분해해요. 해가 두 개 나오면 조건(좌석 수, 가장 낮은 요금 등)에 맞는지 확인해요."],
    [3,2,"op","다이빙대에서 물까지 몇 초?","수영장 다이빙대","높은 곳에서 떨어지는 물체는 t초 동안 약 <b>5t² m</b>를 내려가요. 10 m 다이빙대에서 뛰어내리면 물에 닿기까지 몇 초일까요?","5t² = 10을 풀면 t는 얼마일까?","x² = q (q > 0)의 해는 <b>x = ±√q</b>예요. 시간은 양수이므로 양수인 해만 답이 돼요."],
    [4,3,"op","신용카드와 황금비: 소문은 사실일까?","지갑 속 카드","\"신용카드는 가장 아름다운 <b>황금비</b>로 만들었다\"는 말이 있어요. 황금비는 긴 변에서 정사각형을 떼어내도 모양이 그대로인 비율이에요.","짧은 변을 1, 긴 변을 x라고 하면 어떤 방정식이 될까?","ax² + bx + c = 0 (a ≠ 0)의 해는 x = {−b ± √(b² − 4ac)} / 2a예요. 단, b² − 4ac ≥ 0이에요. x² − x − 1 = 0의 양수인 해가 황금비예요."],
    [5,1,"op","종이 한 장으로 상자 접기: 귀퉁이를 얼마나 자를까?","선물 상자 공방","가로 <b>30 cm</b>, 세로 <b>20 cm</b>인 종이의 네 귀퉁이에서 같은 크기의 정사각형을 잘라 뚜껑 없는 상자를 접어요.","밑면의 넓이가 336 cm²가 되려면 몇 cm씩 잘라야 할까?","구하려는 길이를 x로 놓으면 밑면은 (30 − 2x)(20 − 2x)예요. 해 가운데 종이에서 자를 수 있는 길이(0 < x < 10)만 답이에요."]
  ]);
  R.unit('u4', [
    [1,0,"op","피자 지름이 2배면 값도 2배가 맞을까?","피자 가게 메뉴판","지름 20 cm 피자는 9000원, 지름 40 cm 피자는 <b>2배인 18000원</b>이에요. 어느 쪽이 더 이득일까요?","피자의 양은 지름의 몇 제곱에 따라 달라질까?","y가 x에 대한 이차식 y = ax² + bx + c (a ≠ 0)로 나타내어질 때 y를 x의 <b>이차함수</b>라고 해요. 원의 넓이 y = πr²도 이차함수예요."],
    [2,1,"op","위성 안테나는 왜 오목할까? 한 점에 모이는 전파","아파트 옥상 안테나","위성 안테나의 단면은 <b>y = ax²</b> 모양이에요. 나란히 들어온 전파가 접시에 부딪쳐 <b>한 점</b>으로 모여요.","a가 커지면 모이는 점은 접시 쪽으로 내려올까, 멀어질까?","y = ax²의 그래프는 꼭짓점이 (0, 0), 축이 y축인 포물선이에요. a > 0이면 아래로 볼록하고, a의 절댓값이 클수록 폭이 좁아져요."],
    [3,2,"game","다리 아치에 그래프 겹치기: y = a(x − p)² + q","강 위의 아치 다리","사진 속 <b>아치</b>를 식 하나로 나타내 보세요. 꼭짓점의 위치와 벌어진 정도만 맞추면 돼요.","아치가 위로 볼록하면 a의 부호는 무엇일까?","y = a(x − p)² + q의 그래프는 y = ax²의 그래프를 x축의 방향으로 p만큼, y축의 방향으로 q만큼 <b>평행이동</b>한 것이고 꼭짓점은 (p, q)예요."],
    [4,3,"op","불꽃놀이: 가장 높은 곳에서 터뜨려라","여름밤 불꽃 축제","쏘아 올린 불꽃의 t초 뒤 높이는 <b>h = −5t² + 40t</b> m예요. 가장 높이 올라갔을 때 터져야 멀리서도 잘 보여요.","심지를 몇 초로 맞춰야 할까?","y = ax² + bx + c는 y = a(x − p)² + q 꼴로 고쳐서 꼭짓점을 찾아요. −5t² + 40t = −5(t − 4)² + 80이에요."],
    [5,3,"op","연비가 가장 좋은 속력은?","고속도로 운전","자동차는 너무 느려도, 너무 빨라도 기름을 많이 써요. 어떤 차의 속력 x(시속 km)와 연비 y(1 L로 가는 거리 km)는 <b>y = −1/200 x² + 7/10 x − 9.5</b> 모양이라고 해요.","연비가 가장 좋은 속력은 그래프의 어디일까?","이차함수의 그래프에서 꼭짓점의 y좌표는 a < 0일 때 가장 큰 값이에요. 축은 가장 큰 값을 갖는 x의 위치를 알려 줘요."]
  ]);
  R.unit('u5', [
    [1,0,"op","경사 12% 표지판: 이 고개는 몇 도일까?","고갯길 표지판","도로 표지판에 <b>경사 12%</b>라고 적혀 있어요. 수평으로 100 m 갈 때 12 m 올라간다는 뜻이에요.","12%는 sin, cos, tan 가운데 어느 것일까?","∠B = 90°인 직각삼각형 ABC에서 sin A = (높이)/(빗변), cos A = (밑변)/(빗변), <b>tan A = (높이)/(밑변)</b>이에요."],
    [2,1,"op","육각 볼트와 렌치: 13 mm 렌치에 맞는 볼트","자전거 정비대","육각 볼트의 머리는 <b>정육각형</b>이에요. 렌치 크기는 마주 보는 두 변 사이의 거리(13 mm)인데, 꼭짓점까지 재면 더 길어요.","마주 보는 꼭짓점 사이의 거리는 몇 mm일까?","cos 30° = √3/2, sin 30° = 1/2, tan 30° = √3/3처럼 30°, 45°, 60°의 삼각비의 값은 <b>정확한 값</b>으로 구할 수 있어요."],
    [3,3,"game","비행기 착륙각 3°: 지금 높이는 알맞을까?","공항 활주로 앞","비행기는 보통 <b>약 3°</b>로 비스듬히 내려와요. 활주로까지 남은 거리를 알면 지금 있어야 할 높이를 구할 수 있어요.","활주로까지 수평으로 10 km 남았다면 높이는 약 몇 m여야 할까?","한 예각의 크기와 한 변의 길이를 알면 삼각비로 다른 변의 길이를 구해요. (높이) = (수평 거리) × tan 3°이에요."],
    [4,3,"op","처마의 지혜: 여름에는 그늘, 겨울에는 햇볕","한옥 마루","한옥의 처마는 <b>여름 한낮의 높은 해</b>는 가리고 <b>겨울 한낮의 낮은 해</b>는 방 안까지 들여보내요. 서울에서 한낮 해의 높이(각)는 하지에 약 76°, 동지에 약 29°예요.","처마가 1.2 m 나와 있으면 여름 그늘은 벽 아래로 몇 m까지 내려올까?","태양을 올려다본 각의 크기와 처마 길이를 알면 (그늘의 길이) = (처마 길이) × <b>tan(각)</b>으로 구해요."],
    [5,3,"op","전망대에서 배까지: 내려다본 각으로 거리 재기","항구 전망대","높이 <b>60 m</b> 전망대에서 배를 내려다본 각이 <b>30°</b>였어요. 잠시 뒤에는 45°가 되었어요. 배가 다가오고 있어요.","배는 그동안 몇 m를 다가왔을까?","내려다본 각은 엇각이라서 배에서 올려다본 각과 같아요. 직각삼각형을 두 개 그리고 각각의 밑변을 삼각비로 구해 빼면 돼요."]
  ]);
  R.unit('u6', [
    [1,0,"op","터널과 트럭: 키 큰 트럭이 지나갈 수 있을까?","반원 모양 터널 앞","단면이 <b>반지름 5 m인 반원</b> 모양 터널이 있어요. 짐을 실은 트럭의 높이는 4 m, 폭은 2.4 m예요. 차선이 둘이라 트럭은 한쪽으로만 달려요.","높이 4 m인 곳에서 터널의 폭은 몇 m일까?","원의 중심에서 현에 내린 수선은 그 현을 <b>이등분</b>해요. 반지름, 중심에서 현까지의 거리, 현의 절반이 직각삼각형을 이루어요."],
    [2,1,"op","우주정거장에서 보이는 지구: 접선의 길이","우주정거장 창밖","우주정거장은 땅에서 약 <b>400 km</b> 위를 돌아요. 창밖으로 보이는 지구의 끝은 시선이 지구에 <b>살짝 닿는 점</b>, 곧 접점이에요.","보이는 끝까지의 거리는 몇 km일까?","원의 접선은 그 접점을 지나는 반지름에 <b>수직</b>이에요. 그래서 중심, 접점, 바깥의 점이 직각삼각형을 이루고, 바깥의 한 점에서 그은 두 접선의 길이는 같아요."],
    [3,2,"op","목수의 ㄱ자로 둥근 상의 중심 찾기","목공소의 둥근 상","둥근 나무 상의 한가운데에 구멍을 뚫어야 해요. 목수는 <b>직각으로 꺾인 ㄱ자</b> 하나만으로 중심을 찾아요.","직각의 꼭짓점을 원 위에 대면 두 변이 원과 만나는 두 점을 이은 선은 무엇일까?","반원에 대한 원주각의 크기는 <b>90°</b>예요. 거꾸로 원주각이 90°이면 그 현은 원의 지름이에요. 지름 두 개가 만나는 점이 중심이에요."],
    [4,2,"game","암초를 피하는 각: 등대 두 개와 위험한 바다","바닷길 항해사","바다의 위험한 곳은 <b>두 등대를 지나는 원 안</b>에 있어요. 항해사는 배에서 두 등대를 바라본 각만 재고도 원 안인지 밖인지 알 수 있어요.","각이 정해진 크기보다 커지면 배는 원의 안쪽일까, 바깥쪽일까?","한 호에 대한 원주각의 크기는 모두 같아요. 두 등대를 잇는 직선의 같은 쪽에서 보면, 원 안에서 본 각은 원주각보다 크고 원 밖에서 본 각은 원주각보다 작아요."],
    [5,3,"op","휘어진 철길 놓기: 각도만 재며 점 찍기","철도 공사 현장","곧은 철길이 <b>둥글게 휘기 시작하는 점</b>에 측량사가 서요. 원의 중심은 산속이라 갈 수 없지만, 각도와 줄자만으로 둥근 길을 그릴 수 있어요.","접선에서 5°씩 돌리며 점을 찍으면 왜 원 위에 놓일까?","원의 접선과 그 접점을 지나는 현이 이루는 각의 크기는 그 각의 안쪽에 있는 호에 대한 <b>원주각</b>의 크기와 같아요."]
  ]);
  R.unit('u7', [
    [1,0,"op","버스가 몰려서 와요: 배차 간격의 표준편차","정류장에서 기다리기","두 노선 모두 <b>평균 10분</b>마다 와요. 그런데 한 노선은 두 대가 붙어 오고 한참 안 오기도 해요.","평균이 같은 두 노선의 차이를 수로 나타내려면?","편차는 (변량) − (평균), <b>분산</b>은 편차의 제곱의 평균, <b>표준편차</b>는 분산의 음이 아닌 제곱근이에요. 표준편차가 작을수록 고르게 모여 있어요."],
    [2,1,"game","어느 도시로 떠날까? 기온 상자그림 읽기","봄 여행 계획","세 도시의 4월 낮 기온을 <b>상자그림</b>으로 나타냈어요. 얇은 옷만 챙겨도 되는 곳은 어디일까요?","상자가 짧은 도시는 무엇이 다를까?","상자그림은 최솟값, 제1사분위수, 중앙값, 제3사분위수, 최댓값을 나타내요. 상자에는 자료의 <b>가운데 절반쯤</b>이 들어 있어요."],
    [3,1,"op","달리기 앱의 \"상위 25%\"는 무슨 뜻일까?","달리기 기록 앱","달리기 앱이 <b>\"친구 20명 가운데 상위 25%\"</b>라고 알려 줬어요. 1 km 기록은 짧을수록 좋아요.","상위 25%의 경계가 되는 기록은 몇 사분위수일까?","자료를 크기순으로 나열해 네 부분으로 나누는 세 수가 <b>사분위수</b>예요. 작은 쪽부터 제1사분위수, 제2사분위수(중앙값), 제3사분위수예요."],
    [4,2,"game","아이스크림이 물놀이 사고를 부른다고? 숨은 원인 찾기","뉴스 다시 읽기","아이스크림이 많이 팔린 달에는 물놀이 사고도 많았어요. 그렇다면 <b>아이스크림을 못 팔게 하면</b> 사고가 줄어들까요?","두 자료를 함께 움직이게 하는 다른 까닭은 무엇일까?","한 값이 커질 때 다른 값도 커지는 경향이 있으면 <b>양의 상관관계</b>, 작아지는 경향이 있으면 <b>음의 상관관계</b>가 있다고 해요. 상관관계가 있다고 해서 한쪽이 다른 쪽의 원인인 것은 아니에요."],
    [5,2,"op","중고 휴대폰, 이 값이 알맞을까?","중고 거래 앱","같은 기종의 중고 휴대폰 20대의 <b>쓴 기간과 값</b>을 모았어요. 흐름에서 많이 벗어난 물건을 찾으면 좋은 물건인지 수상한 물건인지 살펴볼 수 있어요.","2년 쓴 휴대폰의 값은 얼마쯤이 알맞을까?","두 변량의 순서쌍을 좌표평면에 점으로 나타낸 그림이 <b>산점도</b>예요. 점들이 한 직선 주위에 모일수록 상관관계가 강하다고 해요."]
  ]);
})();
