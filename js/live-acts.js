/* 휴대폰 참여 활동(교사 화면): 투표, 보스 레이드, 연결 점검, 단원별 휴대폰 활동 */
(function () {
  const { h, s } = M;
  const r = M.r, fr = M.fr;
  M.toolPages = M.toolPages || {};
  const top = (el, api, ...ctl) => { const t = h('div', { class: 'lh-top' }, M.live.panel(api), h('div', { class: 'lh-ctl' }, ...ctl)); el.append(t); return t; };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nameOf = (c) => c.name || '학생 ' + c.no;
  const fmtT = (sec) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  const rec = (o) => { try { M.rec && M.rec.add(o); } catch (e) {} };

  /* ================= 휴대폰 투표 ================= */
  function pollPage(el) {
    const st = { q: null, ans: new Map(), shown: true, kind: 'c4', seq: 0, correct: null };
    const api = M.live.host({
      app: 'poll', el,
      welcome: (c) => ({ title: '휴대폰 투표', q: st.q, mine: st.ans.get(c.cid), rev: st.rev }),
      onMsg: (c, m) => { if (m.t === 'a' && st.q && m.id === st.q.id && !st.rev) { st.ans.set(c.cid, st.q.kind === 'num' ? String(m.v).slice(0, 12) : m.v | 0); draw(); } },
      onRoster: () => draw(),
    });
    const qIn = h('textarea', { class: 'lh-qin', rows: 2, placeholder: '문제를 적어도 되고, 비워 두고 말로 내도 돼요. (예: 다음 중 무리수는?)' });
    const kindSeg = M.seg([{ label: 'O / X', value: 'ox' }, { label: '①~④', value: 'c4' }, { label: '①~⑤', value: 'c5' }, { label: '숫자 답', value: 'num' }], st.kind, (v) => (st.kind = v));
    const numAns = h('input', { class: 'lh-in', placeholder: '숫자 답의 정답 (선택)', style: { width: '200px' } });
    const res = h('div', { class: 'lh-res' });
    const info = h('div', { class: 'lh-info' });
    const ros = M.live.roster(api, (c) => st.ans.has(c.cid));
    const send = () => {
      st.seq++; st.ans.clear(); st.rev = null; st.correct = null;
      const k = st.kind;
      st.q = { id: 'p' + Date.now().toString(36) + st.seq, kind: k === 'ox' ? 'ox' : k === 'num' ? 'num' : 'choice', n: k === 'c5' ? 5 : 4, html: esc(qIn.value.trim()) };
      api.bcast({ t: 'q', q: st.q }); draw();
    };
    const reveal = (a) => {
      if (!st.q) return;
      if (st.q.kind === 'num') a = numAns.value.trim() || null;
      st.correct = a; st.rev = { t: 'rev', id: st.q.id, a }; api.bcast(st.rev); draw();
    };
    const clr = () => { st.q = null; st.ans.clear(); st.rev = null; api.bcast({ t: 'clr' }); draw(); };
    top(el, api,
      qIn, h('div', { class: 'lh-row' }, kindSeg, M.btn('문제 보내기', send, 'primary')),
      h('div', { class: 'lh-row' }, numAns, M.btn('정답 공개', () => reveal(st.correct)), M.btn('결과 가리기/보이기', () => { st.shown = !st.shown; draw(); }, 'ghost'), M.btn('화면 비우기', clr, 'ghost'),
        M.btn('기록 저장', () => { if (!st.q) return; rec({ type: '투표', title: qIn.value.trim() || '휴대폰 투표', summary: summary() }); M.cheer('기록했어요', 'info'); }, 'ghost')));
    el.append(info, res, h('div', { class: 'lh-sub' }, '들어온 학생 (답한 학생은 초록)'), ros);
    const MARK = ['①', '②', '③', '④', '⑤'];
    function counts() {
      const q = st.q; if (!q) return [];
      if (q.kind === 'num') { const m = new Map(); st.ans.forEach((v) => m.set(v, (m.get(v) || 0) + 1)); return [...m.entries()].sort((a, b) => b[1] - a[1]); }
      const n = q.kind === 'ox' ? 2 : q.n, arr = Array(n).fill(0); st.ans.forEach((v) => { if (v >= 0 && v < n) arr[v]++; });
      return arr.map((c, i) => [q.kind === 'ox' ? (i ? 'X' : 'O') : MARK[i], c, i]);
    }
    function summary() { return counts().map(([l, c]) => l + ' ' + c + '명').join(', ') + (st.correct != null ? ' / 정답 ' + (st.q.kind === 'num' ? st.correct : counts()[st.correct] ? counts()[st.correct][0] : '') : ''); }
    function draw() {
      ros.upd();
      const on = api.on.length;
      info.innerHTML = st.q ? `응답 <b>${st.ans.size}</b> / 접속 ${on}명` + (st.rev ? ' · <b>정답 공개함</b>' : '') : '문제를 보내면 학생 휴대폰에 답 버튼이 떠요.';
      M.clear(res);
      if (!st.q) return;
      const cs = counts(), tot = Math.max(1, st.ans.size);
      if (st.q.kind === 'num') {
        if (!cs.length) { res.append(h('div', { class: 'lh-empty' }, '아직 답이 없어요.')); return; }
        cs.slice(0, 12).forEach(([v, c]) => res.append(h('div', { class: 'lh-bar' + (st.rev && st.correct != null && String(v) === String(st.correct) ? ' right' : '') }, h('span', { class: 'lh-bl' }, st.shown ? v : '?'), h('div', { class: 'lh-bt' }, h('i', { style: { width: (c / tot * 100) + '%' } })), h('b', null, st.shown ? c + '명' : ''))));
        return;
      }
      cs.forEach(([lab, c, i]) => res.append(h('div', { class: 'lh-bar' + (st.rev && st.correct === i ? ' right' : '') },
        h('span', { class: 'lh-bl' }, lab), h('div', { class: 'lh-bt' }, h('i', { style: { width: st.shown ? (c / tot * 100) + '%' : '0%' } })), h('b', null, st.shown ? c + '명 (' + Math.round(c / tot * 100) + '%)' : '?'),
        st.rev ? null : h('button', { class: 'btn sm', onclick: () => reveal(i) }, '정답으로 공개'))));
    }
    draw();
    return () => api.close();
  }
  M.toolPages.poll = { title: '휴대폰 투표', desc: 'O/X, 객관식, 숫자 답을 휴대폰으로 받아 바로 막대그래프로 보여 줘요.', mount: pollPage };

  /* ================= 전 단원 보스 레이드 ================= */
  const RAID = [
    ['u1', `${r(64)}의 값은?`, ['8', '−8', '±8', '32'], 0],
    ['u1', '다음 중 무리수는?', [r(16), '0.5', r(7), fr(1, 3)], 2],
    ['u1', `2${r(3)} + 5${r(3)} = ?`, [`7${r(3)}`, `7${r(6)}`, `10${r(3)}`, '7'], 0],
    ['u1', `${r(2)} × ${r(8)} = ?`, ['4', r(10), '16', `2${r(2)}`], 0],
    ['u2', '(x + 3)²을 전개하면?', ['x² + 6x + 9', 'x² + 9', 'x² + 3x + 9', 'x² + 6x + 6'], 0],
    ['u2', '(x + 2)(x − 5)를 전개하면?', ['x² − 3x − 10', 'x² + 3x − 10', 'x² − 7x − 10', 'x² − 3x + 10'], 0],
    ['u2', 'x² − 9를 인수분해하면?', ['(x + 3)(x − 3)', '(x − 3)²', '(x + 9)(x − 1)', '(x + 3)²'], 0],
    ['u2', 'x² + 5x + 6을 인수분해하면?', ['(x + 2)(x + 3)', '(x + 1)(x + 6)', '(x − 2)(x − 3)', '(x + 5)(x + 1)'], 0],
    ['u3', 'x² − 4x = 0의 해는?', ['x = 0 또는 x = 4', 'x = 4', 'x = 0 또는 x = −4', 'x = ±2'], 0],
    ['u3', '(x − 1)² = 9의 해는?', ['x = 4 또는 x = −2', 'x = ±3', 'x = 10', 'x = 1 또는 x = 9'], 0],
    ['u3', 'x² − 5x + 6 = 0의 해는?', ['x = 2 또는 x = 3', 'x = −2 또는 x = −3', 'x = 1 또는 x = 6', 'x = −1 또는 x = 6'], 0],
    ['u3', 'x² + 3x + 1 = 0의 해는?', [fr(`−3 ± ${r(5)}`, 2), fr(`3 ± ${r(5)}`, 2), fr(`−3 ± ${r(13)}`, 2), `−3 ± ${r(5)}`], 0],
    ['u4', 'y = (x − 3)² + 1의 꼭짓점은?', ['(3, 1)', '(−3, 1)', '(3, −1)', '(1, 3)'], 0],
    ['u4', 'y = −x² + 4의 그래프는?', ['위로 볼록, 꼭짓점 (0, 4)', '아래로 볼록, 꼭짓점 (0, 4)', '위로 볼록, 꼭짓점 (4, 0)', '아래로 볼록, 꼭짓점 (0, −4)'], 0],
    ['u4', 'y = x²을 x축 방향으로 2, y축 방향으로 −3만큼 평행이동하면?', ['y = (x − 2)² − 3', 'y = (x + 2)² − 3', 'y = (x − 2)² + 3', 'y = (x + 3)² − 2'], 0],
    ['u4', 'y = x² − 6x + 5의 꼭짓점의 x좌표는?', ['3', '−3', '5', '6'], 0],
    ['u5', '∠C = 90°, BC = 3, AB = 5인 직각삼각형 ABC에서 sin A는?', [fr(3, 5), fr(4, 5), fr(3, 4), fr(5, 3)], 0],
    ['u5', 'sin 30°의 값은?', [fr(1, 2), fr(r(3), 2), fr(r(2), 2), '1'], 0],
    ['u5', 'tan 45°의 값은?', ['1', '0', r(3), fr(1, 2)], 0],
    ['u5', 'cos 60° + sin 30°의 값은?', ['1', r(3), fr(1, 2), '2'], 0],
    ['u6', '원의 중심에서 현에 내린 수선은 그 현을 어떻게 할까?', ['이등분한다', '삼등분한다', '지나지 않는다', '두 배로 늘인다'], 0],
    ['u6', '원 밖의 한 점에서 그 원에 그은 두 접선의 길이는?', ['서로 같다', '항상 다르다', '반지름과 같다', '지름과 같다'], 0],
    ['u6', '중심각의 크기가 100°인 호에 대한 원주각의 크기는?', ['50°', '100°', '200°', '80°'], 0],
    ['u6', '반원(지름)에 대한 원주각의 크기는?', ['90°', '180°', '45°', '60°'], 0],
    ['u7', '자료 2, 4, 6, 8의 평균은?', ['5', '4', '6', '20'], 0],
    ['u7', '분산이 4일 때 표준편차는?', ['2', '16', '4', '±2'], 0],
    ['u7', '변량이 모두 같은 자료의 분산은?', ['0', '1', '평균과 같다', '알 수 없다'], 0],
    ['u7', '키가 클수록 발 길이도 대체로 길다면 두 변량의 관계는?', ['양의 상관관계', '음의 상관관계', '상관관계가 없다', '항상 정비례'], 0],
  ];
  M.raidBank = RAID;
  function raidPage(el) {
    const units = new Set(M.gradeUnits().map((u) => u.id));
    const st = { phase: 'set', list: [], i: -1, ans: new Map(), t0: 0, lim: 20, hp: 0, hpMax: 1, q: null, rev: null, score: new Map(), timerT: 0, nQ: 10 };
    const api = M.live.host({
      app: 'poll', el,
      welcome: (c) => ({ title: '보스 레이드', q: st.q, mine: st.ans.has(c.cid) ? st.ans.get(c.cid).v : null, rev: st.rev }),
      onMsg: (c, m) => {
        if (m.t !== 'a' || !st.q || m.id !== st.q.id || st.rev || st.ans.has(c.cid)) return;
        st.ans.set(c.cid, { v: m.v | 0, t: (performance.now() - st.t0) / 1000 });
        draw(); if (st.ans.size >= api.on.length && api.on.length) setTimeout(reveal, 600);
      },
      onRoster: () => draw(),
    });
    const unitBox = h('div', { class: 'lh-chips' });
    const drawUnits = () => { M.clear(unitBox); M.gradeUnits().forEach((u) => unitBox.append(h('button', { class: 'lh-chip' + (units.has(u.id) ? ' on' : ''), onclick: () => { units.has(u.id) ? units.delete(u.id) : units.add(u.id); drawUnits(); } }, u.no + ' ' + u.title))); };
    drawUnits();
    const nSel = h('select', { class: 'lh-sel' }, [8, 10, 15, 20, 30].map((v) => h('option', { value: v, selected: v === 10 }, v + '문제')));
    const tSel = h('select', { class: 'lh-sel' }, [15, 20, 30, 45].map((v) => h('option', { value: v, selected: v === 20 }, v + '초')));
    const stage = h('div', { class: 'raid' });
    top(el, api, h('div', { class: 'lh-sub' }, '출제 단원'), unitBox, h('div', { class: 'lh-row' }, nSel, tSel, M.btn('레이드 시작', start, 'primary'), M.btn('처음으로', reset, 'ghost')));
    el.append(stage);
    function reset() { clearInterval(st.timerT); st.phase = 'set'; st.q = null; st.rev = null; api.bcast({ t: 'clr' }); draw(); }
    function start() {
      const pool = RAID.filter((q) => units.has(q[0]));
      if (!pool.length) { M.cheer('단원을 골라 주세요', 'bad'); return; }
      st.nQ = Math.min(+nSel.value, pool.length); st.lim = +tSel.value;
      st.list = M.shuffle(pool).slice(0, st.nQ).map((q) => { const idx = M.shuffle(q[2].map((_, k) => k)); return { u: q[0], html: q[1], choices: idx.map((k) => q[2][k]), a: idx.indexOf(q[3]) }; });
      const n = Math.max(1, api.on.length);
      st.hpMax = Math.max(3, Math.round(st.nQ * n * 0.6)); st.hp = st.hpMax; st.score.clear(); st.i = -1; st.phase = 'play';
      next();
    }
    function next() {
      st.i++; if (st.i >= st.list.length || st.hp <= 0) return finish();
      const q = st.list[st.i]; st.ans.clear(); st.rev = null; st.t0 = performance.now();
      st.q = { id: 'r' + Date.now().toString(36) + st.i, kind: 'choice', n: q.choices.length, html: q.html, choices: q.choices, lock: true, top: `보스 체력 ${st.hp} / ${st.hpMax} · ${st.i + 1}번째 문제` };
      api.bcast({ t: 'q', q: st.q });
      clearInterval(st.timerT); st.timerT = setInterval(() => { if ((performance.now() - st.t0) / 1000 >= st.lim) reveal(); else drawTime(); }, 250);
      draw();
    }
    function reveal() {
      if (!st.q || st.rev) return; clearInterval(st.timerT);
      const q = st.list[st.i]; let hit = 0;
      st.ans.forEach((a, cid) => { const sc = st.score.get(cid) || { ok: 0, t: 0 }; if (a.v === q.a) { hit++; sc.ok++; sc.t += a.t; } st.score.set(cid, sc); });
      st.hp = Math.max(0, st.hp - hit); st.lastHit = hit;
      st.rev = { t: 'rev', id: st.q.id, a: q.a }; api.bcast(st.rev);
      draw(); const b = stage.querySelector('.raid-boss'); if (b && hit) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
    }
    function finish() {
      clearInterval(st.timerT); st.phase = 'end'; st.q = null; api.bcast({ t: 'clr' });
      const win = st.hp <= 0;
      rec({ type: '보스 레이드', title: '전 단원 보스 레이드', summary: (win ? '승리' : '패배') + ` · 남은 체력 ${st.hp}/${st.hpMax} · ${st.i}문제` });
      draw();
    }
    let timeEl = null;
    function drawTime() { if (timeEl && st.q && !st.rev) { const left = Math.max(0, st.lim - (performance.now() - st.t0) / 1000); timeEl.textContent = Math.ceil(left) + '초'; timeEl.classList.toggle('low', left < 5); } }
    function boss() {
      const k = st.hp / st.hpMax;
      return h('div', { class: 'raid-bosswrap' },
        h('div', { class: 'raid-boss' + (st.hp <= 0 ? ' dead' : ''), html: `<svg viewBox="0 0 200 170"><ellipse cx="100" cy="158" rx="70" ry="9" fill="#000" opacity=".18"/><path d="M30 150 C10 90 40 20 100 20 C160 20 190 90 170 150 Z" fill="#7a4ff0"/><path d="M48 140 C35 95 55 42 100 40" fill="none" stroke="#a98bff" stroke-width="8" stroke-linecap="round" opacity=".7"/><circle cx="75" cy="80" r="17" fill="#fff"/><circle cx="125" cy="80" r="17" fill="#fff"/><circle cx="79" cy="84" r="8" fill="#1a1030"/><circle cx="121" cy="84" r="8" fill="#1a1030"/><path d="M68 118 Q100 102 132 118" fill="none" stroke="#1a1030" stroke-width="7" stroke-linecap="round"/><path d="M60 22 L50 0 L78 18 M140 22 L150 0 L122 18" fill="#5b33c9"/><text x="100" y="146" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">오답 괴물</text></svg>` }),
        h('div', { class: 'raid-hp' }, h('i', { style: { width: (k * 100) + '%' } }), h('span', null, `체력 ${st.hp} / ${st.hpMax}`)));
    }
    function draw() {
      M.clear(stage);
      const on = api.on.length;
      if (st.phase === 'set') {
        stage.append(h('div', { class: 'raid-intro' }, boss(), h('div', null, h('h3', null, '반 전체가 힘을 모아 오답 괴물을 물리쳐요'), h('p', null, `학생이 맞힐 때마다 괴물 체력이 1씩 줄어요. 체력은 시작할 때 접속한 인원과 문제 수에 맞춰 정해져요. (지금 접속 ${on}명)`), h('p', null, '단원별로 4문제씩, 모두 29문제가 준비되어 있어요. 보기 순서는 매번 섞여요.'))));
        return;
      }
      if (st.phase === 'end') {
        const win = st.hp <= 0;
        const best = [...st.score.entries()].map(([cid, sc]) => ({ c: api.clients.get(cid), ...sc })).filter((x) => x.c && x.ok).sort((a, b) => b.ok - a.ok || a.t - b.t).slice(0, 5);
        stage.append(h('div', { class: 'raid-end' }, boss(), h('div', null, h('h3', null, win ? '오답 괴물을 물리쳤어요!' : '아쉽게 괴물이 버텼어요'), h('p', null, `남은 체력 ${st.hp} / ${st.hpMax}`), h('div', { class: 'lh-sub' }, '많이, 빨리 맞힌 학생'), h('ol', { class: 'raid-best' }, best.map((x) => h('li', null, nameOf(x.c) + ' · ' + x.ok + '문제 (평균 ' + (x.t / x.ok).toFixed(1) + '초)'))))));
        return;
      }
      const q = st.list[st.i];
      timeEl = h('b', { class: 'raid-time' });
      const MARK = ['①', '②', '③', '④'];
      const cnt = q.choices.map(() => 0); st.ans.forEach((a) => cnt[a.v] != null && cnt[a.v]++);
      stage.append(h('div', { class: 'raid-play' },
        h('div', { class: 'raid-left' }, boss(), st.rev ? h('div', { class: 'raid-hit' }, st.lastHit ? '-' + st.lastHit + '!' : '빗나감') : null),
        h('div', { class: 'raid-right' },
          h('div', { class: 'raid-meta' }, h('span', null, `${st.i + 1} / ${st.list.length}번째 문제 · ${M.units.find((u) => u.id === q.u).no}단원`), h('span', null, `응답 ${st.ans.size} / ${on}`), st.rev ? h('b', null, '정답 공개') : timeEl),
          h('div', { class: 'raid-q', html: q.html }),
          h('div', { class: 'raid-ch' }, q.choices.map((c, k) => h('div', { class: 'raid-c' + (st.rev ? (k === q.a ? ' right' : ' dim') : '') }, h('b', null, MARK[k]), h('span', { html: c }), st.rev ? h('em', null, cnt[k] + '명') : null))),
          h('div', { class: 'lh-row' }, st.rev ? M.btn(st.i + 1 >= st.list.length || st.hp <= 0 ? '결과 보기' : '다음 문제 ▶', next, 'primary') : M.btn('지금 정답 공개', reveal)))));
      drawTime();
    }
    draw();
    return () => { clearInterval(st.timerT); api.close(); };
  }
  M.toolPages.raid = { title: '전 단원 보스 레이드', byGrade: true, desc: '반 전체가 휴대폰으로 문제를 풀어 오답 괴물의 체력을 깎는 협동 퀴즈예요.', mount: raidPage };

  /* ================= 연결 점검 ================= */
  function netPage(el) {
    const rows = h('div', { class: 'net-rows' });
    const verdict = h('div', { class: 'net-verdict' }, '점검하는 중…');
    const list = h('div', { class: 'lh-res' });
    const rtt = new Map();
    const api = M.live.host({ app: 'ping', el, welcome: () => ({ title: '연결 점검' }), onMsg: (c, m) => { if (m.t === 'pong') { const ms = Date.now() - m.ts; rtt.set(c.cid, ms); api.send(c.cid, { t: 'rtt', ms }); drawList(); } }, onRoster: () => drawList() });
    const pingT = setInterval(() => api.on.forEach((c) => api.send(c.cid, { t: 'png', ts: Date.now() })), 3000);
    el.append(h('div', { class: 'lh-sub' }, '1단계: 이 컴퓨터에서 연결 서버 확인'), rows, verdict,
      h('div', { class: 'lh-sub' }, '2단계: 학생 휴대폰으로 들어와 보기 (교실 와이파이 또는 데이터)'), h('div', { class: 'lh-top' }, M.live.panel(api), h('div', { class: 'lh-ctl' }, h('p', { class: 'lh-p' }, '학생들이 QR을 찍거나 코드를 넣고 들어오면 아래에 응답 시간이 떠요. 400ms 아래면 아주 좋고, 1200ms를 넘으면 느린 편이에요.'), M.btn('다시 점검', run, 'ghost'))), list);
    const BR = M.BROKERS || [];
    const names = ['중계 서버 1 (EMQX)', '중계 서버 2 (HiveMQ)', '중계 서버 3 (Mosquitto)'];
    function run() {
      M.clear(rows); let ok = 0, done = 0;
      verdict.textContent = '점검하는 중…'; verdict.className = 'net-verdict';
      const total = BR.length + 1;
      const fin = () => { done++; if (done < total) return; verdict.className = 'net-verdict ' + (ok ? 'good' : 'bad'); verdict.innerHTML = ok ? `<b>휴대폰 활동을 쓸 수 있어요.</b> 중계 서버 ${ok}/${BR.length}개가 연결돼요. 학생 휴대폰도 2단계로 확인해 보세요.` : '<b>중계 서버에 연결되지 않아요.</b> 학교 방화벽이 막고 있을 수 있어요. 휴대폰 데이터로 연결한 노트북(핫스팟)에서 다시 점검해 보세요.'; };
      BR.forEach((url, i) => {
        const row = h('div', { class: 'net-row' }, h('span', null, names[i] || url), h('b', null, '확인 중…'));
        rows.append(row);
        const t0 = performance.now(); let fired = false;
        const end = (good, txt) => { if (fired) return; fired = true; row.lastChild.textContent = txt; row.className = 'net-row ' + (good ? 'good' : 'bad'); if (good) ok++; fin(); };
        const cl = M.mqtt(url, () => {}, (a) => { end(true, '연결됨 · ' + Math.round(performance.now() - t0) + 'ms'); setTimeout(() => a.close(), 300); }, () => end(false, '연결 안 됨'));
        if (!cl) end(false, '연결 안 됨');
        setTimeout(() => { end(false, '응답 없음 (8초)'); try { cl && cl.close(); } catch (e) {} }, 8000);
      });
      const prow = h('div', { class: 'net-row' }, h('span', null, '직접 연결 서버 (PeerJS, 눈싸움 전용 보조)'), h('b', null, '확인 중…')); rows.append(prow);
      let pf = false; const pend = (good, txt) => { if (pf) return; pf = true; prow.lastChild.textContent = txt; prow.className = 'net-row ' + (good ? 'good' : 'warn'); fin(); };
      try { const pr = new Peer({ debug: 0 }); const t0 = performance.now(); pr.on('open', () => { pend(true, '연결됨 · ' + Math.round(performance.now() - t0) + 'ms'); pr.destroy(); }); pr.on('error', () => { pend(false, '안 됨 (중계 서버로 대신 연결돼요)'); try { pr.destroy(); } catch (e) {} }); setTimeout(() => { pend(false, '응답 없음 (중계 서버로 대신 연결돼요)'); try { pr.destroy(); } catch (e) {} }, 8000); } catch (e) { pend(false, '쓸 수 없음'); }
    }
    function drawList() {
      M.clear(list);
      const cs = [...api.clients.values()];
      if (!cs.length) { list.append(h('div', { class: 'lh-empty' }, '아직 들어온 휴대폰이 없어요.')); return; }
      list.append(h('div', { class: 'lh-info' }, `들어온 휴대폰 ${cs.filter((c) => c.on).length}대`));
      cs.forEach((c) => { const ms = rtt.get(c.cid); list.append(h('div', { class: 'net-row ' + (!c.on ? 'bad' : ms == null ? '' : ms < 400 ? 'good' : ms < 1200 ? 'warn' : 'bad') }, h('span', null, nameOf(c)), h('b', null, !c.on ? '연결 끊김' : ms == null ? '응답 기다리는 중' : ms + 'ms'))); });
    }
    run(); drawList();
    return () => { clearInterval(pingT); api.close(); };
  }
  M.toolPages.net = { title: '수업 전 연결 점검', desc: '교실 컴퓨터와 학생 휴대폰이 휴대폰 활동(투표, 레이드, 눈싸움 등)에 연결되는지 미리 확인해요.', mount: netPage };

  /* ================= Ⅰ. 제곱근 줄서기 ================= */
  const POOL_POS = [[fr(1, 2), 0.5], ['1', 1], [r(2), Math.SQRT2], [fr(3, 2), 1.5], [r(3), Math.sqrt(3)], ['2', 2], [r(5), Math.sqrt(5)], [fr(5, 2), 2.5], [r(6), Math.sqrt(6)], [r(7), Math.sqrt(7)], [`2${r(2)}`, 2 * Math.SQRT2], ['3', 3], [r(10), Math.sqrt(10)], [r(11), Math.sqrt(11)], [`2${r(3)}`, 2 * Math.sqrt(3)], [fr(7, 2), 3.5], [r(13), Math.sqrt(13)], [r(14), Math.sqrt(14)], [r(15), Math.sqrt(15)], ['4', 4], [r(17), Math.sqrt(17)], [`3${r(2)}`, 3 * Math.SQRT2], [r(19), Math.sqrt(19)], [`2${r(5)}`, 2 * Math.sqrt(5)], [fr(9, 2), 4.5], [r(21), Math.sqrt(21)], [r(22), Math.sqrt(22)], [r(23), Math.sqrt(23)], ['5', 5], [`2${r(7)}`, 2 * Math.sqrt(7)], [`3${r(3)}`, 3 * Math.sqrt(3)], ['6', 6], [r(30), Math.sqrt(30)], [`${r(8)} − 1`, 2 * Math.SQRT2 - 1], [`1 + ${r(2)}`, 1 + Math.SQRT2]];
  const POOL_NEG = [['0', 0], ['−1', -1], [`−${r(2)}`, -Math.SQRT2], ['−2', -2], [`−${r(5)}`, -Math.sqrt(5)], ['−3', -3], [`−${r(10)}`, -Math.sqrt(10)], [`−${fr(1, 2)}`, -0.5], [`−${r(3)}`, -Math.sqrt(3)], [`−${r(7)}`, -Math.sqrt(7)]];
  M.reg('u1a12', {
    unit: 'u1', sec: 1, order: 9, kind: 'live', title: '휴대폰 줄서기: 작은 수부터 한 줄로',
    scene: { icon: '⇆', tag: '체육 시간 줄서기', html: '반 친구들이 휴대폰에 수 카드를 한 장씩 받았어요. 2, ' + r(5) + ', ' + fr(7, 2) + ', 2' + r(3) + '처럼 생김새가 모두 달라요. 내 수는 나만 알고, 바로 옆 친구의 수만 보여요.', q: '옆 친구와 자리를 바꾸는 것만으로 반 전체가 작은 수부터 한 줄로 설 수 있을까?' },
    concept: '<ul><li>a, b가 양수일 때 a &lt; b이면 ' + r('a') + ' &lt; ' + r('b') + '예요. 근호 밖의 수는 제곱해서 근호 안으로 넣어 비교해요. 예) 2' + r(3) + ' = ' + r(12) + ', ' + fr(7, 2) + ' = ' + r(fr(49, 4)) + ' = ' + r('12.25') + '</li><li>음수끼리는 절댓값이 클수록 작아요. −' + r(10) + ' &lt; −3 &lt; −' + r(5) + '</li><li>옆끼리만 비교하고 바꿔도 결국 전체가 정렬돼요. 컴퓨터의 정렬 방법(버블 정렬)과 같은 원리예요.</li></ul>',
    notes: { ask: ['옆 친구와 바꿀지 말지 어떻게 정했나요?', '2' + r(3) + '과 ' + fr(7, 2) + '은 어떻게 비교했나요?'], err: ['근호 밖 수를 그대로 근호 안 수와 비교 (2' + r(3) + ' vs ' + r(5) + ' → "2 < 5니까" 같은 오류)', '음수에서 절댓값이 큰 쪽을 더 크다고 판단'], min: 15 },
    mount(el) {
      const st = { line: [], vals: new Map(), show: false, neg: false, res: null };
      const api = M.live.host({
        app: 'line', el,
        welcome: (c) => ({ title: '수 줄서기', nb: nb(c.cid) }),
        onJoin: (c) => { if (st.line.length) { give(c.cid); st.line.splice(Math.floor(Math.random() * (st.line.length + 1)), 0, c.cid); pushAll(); } },
        onLeave: (c, gone) => { if (gone) { st.line = st.line.filter((x) => x !== c.cid); pushAll(); } draw(); },
        onMsg: (c, m) => { if (m.t === 'sw') { const i = st.line.indexOf(c.cid), j = i + (m.d < 0 ? -1 : 1); if (i < 0 || j < 0 || j >= st.line.length) return; [st.line[i], st.line[j]] = [st.line[j], st.line[i]]; st.res = null; pushAll(); draw(); } },
        onRoster: () => draw(),
      });
      const used = new Set();
      function give(cid) { const pool = POOL_POS.concat(st.neg ? POOL_NEG : []).filter((p) => p[0] && !used.has(p[0])); const p = pool.length ? M.pick(pool) : M.pick(POOL_POS); used.add(p[0]); st.vals.set(cid, p); }
      function nb(cid) { const i = st.line.indexOf(cid); if (i < 0) return null; const v = (k) => (k >= 0 && k < st.line.length ? st.vals.get(st.line[k])[0] : null); return { me: v(i), L: v(i - 1), R: v(i + 1), pos: i, n: st.line.length }; }
      function pushAll(keep) { st.line.forEach((cid) => { const n = nb(cid); if (n) api.send(cid, Object.assign({ t: 'nb', keep }, n)); }); }
      function deal() {
        used.clear(); st.vals.clear(); st.res = null;
        st.line = M.shuffle(api.on.map((c) => c.cid)); st.line.forEach(give);
        if (!st.line.length) { M.cheer('먼저 휴대폰으로 들어와요', 'bad'); }
        pushAll(); draw();
      }
      function check() {
        if (!st.line.length) return;
        const bad = []; for (let i = 0; i + 1 < st.line.length; i++) if (st.vals.get(st.line[i])[1] > st.vals.get(st.line[i + 1])[1]) bad.push(i);
        st.res = bad; st.show = true;
        st.line.forEach((cid, i) => api.send(cid, { t: 'res', ok: !bad.length, text: bad.includes(i) || bad.includes(i - 1) ? '내 옆에 순서가 틀린 곳이 있어요' : '내 주변은 맞아요. 다른 곳이 틀렸어요' }));
        if (!bad.length) { M.cheer('줄 완성!'); rec({ type: '줄서기', title: 'Ⅰ 제곱근 줄서기', summary: st.line.length + '명 정렬 완성' }); }
        draw();
      }
      const lineEl = h('div', { class: 'ln-line' }), info = h('div', { class: 'lh-info' });
      top(el, api,
        h('div', { class: 'lh-row' }, M.seg([{ label: '양수만', value: false }, { label: '음수·0 포함', value: true }], false, (v) => (st.neg = v)), M.btn('수 나눠 주기', deal, 'primary'), M.btn('확인하기', check)),
        h('div', { class: 'lh-row' }, M.btn('수 보이기/가리기', () => { st.show = !st.show; draw(); }, 'ghost'), h('span', { class: 'lh-p' }, '학생 휴대폰에는 자기 수와 양옆 친구의 수만 보여요.')));
      el.append(info, lineEl);
      function draw() {
        const n = st.line.length;
        info.innerHTML = n ? `${n}명이 줄을 서는 중 · 왼쪽이 작은 수, 오른쪽이 큰 수` + (st.res ? (st.res.length ? ` · <b style="color:#c9483a">틀린 곳 ${st.res.length}군데</b>` : ' · <b style="color:#12a36d">완성!</b>') : '') : `접속 ${api.on.length}명 · [수 나눠 주기]를 누르면 줄이 생겨요.`;
        M.clear(lineEl);
        st.line.forEach((cid, i) => {
          const c = api.clients.get(cid), v = st.vals.get(cid);
          const wrong = st.res && (st.res.includes(i) || st.res.includes(i - 1));
          lineEl.append(h('div', { class: 'ln-card' + (wrong ? ' bad' : st.res && !st.res.length ? ' good' : '') + (c && !c.on ? ' off' : '') }, h('b', { html: st.show ? v[0] : '?' }), h('small', null, c ? nameOf(c) : '')));
        });
      }
      draw();
      return () => api.close();
    },
  });

  /* ================= Ⅱ. 인수분해 짝 찾기 ================= */
  const lin = (m) => (m === 0 ? 'x' : '(x ' + (m > 0 ? '+ ' + m : '− ' + -m) + ')');
  const factHTML = (m, n) => (m === n ? lin(m) + '²' : lin(m) + lin(n));
  const expHTML = (m, n) => M.poly([[1, 'x²'], [m + n, 'x'], [m * n, '']]);
  function makePairs(k) {
    const seen = new Set(), out = [];
    const cand = [];
    for (let m = -7; m <= 7; m++) for (let n = m; n <= 7; n++) if (m !== 0 && n !== 0) cand.push([m, n]);
    for (const [m, n] of M.shuffle(cand)) {
      const key = (m + n) + ',' + m * n; if (seen.has(key)) continue; seen.add(key); out.push([m, n]); if (out.length >= k) break;
    }
    return out;
  }
  M.reg('u2a8', {
    unit: 'u2', sec: 4, order: 9, kind: 'live', title: '휴대폰 짝 찾기: 전개한 식과 인수분해한 식',
    scene: { icon: '⇄', tag: '교실 짝 찾기', html: '휴대폰마다 식 카드가 한 장씩 와요. 누구는 x² − x − 12 같은 <b>전개한 식</b>, 누구는 (x + 3)(x − 4) 같은 <b>인수분해한 식</b>을 받아요. 같은 식끼리 짝이에요.', q: '교실을 돌아다니며 나와 같은 식을 가진 친구를 가장 빨리 찾으려면 어떻게 할까?' },
    concept: '<ul><li>x² + (a + b)x + ab = (x + a)(x + b): 곱해서 상수항, 더해서 x의 계수가 되는 두 수 a, b를 찾아요.</li><li>상수항이 음수면 두 수의 부호가 달라요. 상수항이 양수고 x의 계수가 음수면 두 수 모두 음수예요.</li><li>a = b이면 완전제곱식 (x + a)²이에요.</li></ul>',
    notes: { ask: ['상수항만 보고 짝 후보를 줄일 수 있나요?', '부호는 어떻게 정했나요?'], err: ['곱은 맞추고 합의 부호를 틀림 ((x − 3)(x + 4)와 (x + 3)(x − 4) 혼동)', '(x + a)²을 x² + a²으로 전개'], min: 12 },
    mount(el) {
      const st = { cards: new Map(), pairs: [], done: new Set(), teacher: null, t0: 0, show: false, tm: 0 };
      const api = M.live.host({
        app: 'pair', el,
        welcome: (c) => ({ title: '인수분해 짝 찾기', card: pub(st.cards.get(c.cid)), done: doneInfo(c.cid) }),
        onMsg: (c, m) => {
          if (m.t !== 'try') return;
          const mine = st.cards.get(c.cid); if (!mine) return;
          const code = String(m.code);
          if (code === mine.code) { api.send(c.cid, { t: 'res', ok: false, msg: '내 카드 번호예요. 짝의 번호를 넣어요.' }); return; }
          let other = null, ocid = null;
          for (const [cid, cd] of st.cards) if (cd.code === code) { other = cd; ocid = cid; }
          if (!other && st.teacher && st.teacher.code === code) other = st.teacher;
          if (!other) { api.send(c.cid, { t: 'res', ok: false, msg: '그 번호의 카드가 없어요.' }); return; }
          if (other.pid !== mine.pid) { api.send(c.cid, { t: 'res', ok: false, msg: '짝이 아니에요. 두 식을 다시 비교해 봐요.' }); return; }
          st.done.add(c.cid); api.send(c.cid, { t: 'res', ok: true, html: other.html, name: ocid ? nameOf(api.clients.get(ocid)) : '선생님 카드' });
          if (ocid) { st.done.add(ocid); api.send(ocid, { t: 'res', ok: true, html: mine.html, name: nameOf(c) }); }
          if (!st.pairs[mine.pid].t) st.pairs[mine.pid].t = (performance.now() - st.t0) / 1000;
          draw();
          if (st.done.size >= st.cards.size) { M.cheer('모두 짝을 찾았어요!'); rec({ type: '짝 찾기', title: 'Ⅱ 인수분해 짝 찾기', summary: st.cards.size + '명 · ' + fmtT((performance.now() - st.t0) / 1000) }); }
        },
        onRoster: () => draw(),
      });
      const pub = (cd) => (cd ? { html: cd.html, code: cd.code, kind: cd.kind } : null);
      function doneInfo(cid) { if (!st.done.has(cid)) return null; const me = st.cards.get(cid); for (const [o, cd] of st.cards) if (o !== cid && cd.pid === me.pid) return { html: cd.html, name: nameOf(api.clients.get(o)) }; return st.teacher && st.teacher.pid === me.pid ? { html: st.teacher.html, name: '선생님 카드' } : null; }
      function deal() {
        const ids = M.shuffle(api.on.map((c) => c.cid));
        if (ids.length < 1) { M.cheer('먼저 휴대폰으로 들어와요', 'bad'); return; }
        const k = Math.ceil(ids.length / 2), ps = makePairs(k), codes = new Set();
        const code = () => { let c; do c = String(100 + Math.floor(Math.random() * 900)); while (codes.has(c)); codes.add(c); return c; };
        st.pairs = ps.map(([m, n]) => ({ m, n, t: 0 }));
        const cards = []; ps.forEach(([m, n], pid) => { cards.push({ pid, kind: 'e', html: expHTML(m, n), code: code() }, { pid, kind: 'f', html: factHTML(m, n), code: code() }); });
        st.cards.clear(); st.done.clear(); st.teacher = null;
        ids.forEach((cid, i) => st.cards.set(cid, cards[i]));
        if (cards.length > ids.length) st.teacher = cards[cards.length - 1];
        st.t0 = performance.now(); st.show = false;
        ids.forEach((cid) => api.send(cid, { t: 'card', card: pub(st.cards.get(cid)) }));
        draw();
      }
      const info = h('div', { class: 'lh-info' }), grid = h('div', { class: 'pr-grid' }), tcard = h('div');
      top(el, api, h('div', { class: 'lh-row' }, M.btn('카드 나눠 주기', deal, 'primary'), M.btn('모든 짝 보기/가리기', () => { st.show = !st.show; draw(); }, 'ghost')), h('p', { class: 'lh-p' }, '인원이 홀수면 남는 카드 한 장은 선생님 카드로 이 화면에 떠요. 그 카드의 짝은 화면의 번호를 넣으면 돼요.'));
      el.append(info, tcard, grid);
      clearInterval(st.tm); st.tm = setInterval(() => { if (st.cards.size && st.done.size < st.cards.size) drawInfo(); }, 1000);
      function drawInfo() {
        const n = st.cards.size;
        info.innerHTML = n ? `짝 완성 <b>${st.done.size / 1 >> 0}</b> / ${n}명 · 걸린 시간 <b>${fmtT((performance.now() - st.t0) / 1000)}</b>` : `접속 ${api.on.length}명 · [카드 나눠 주기]를 누르면 시작해요.`;
      }
      function draw() {
        drawInfo();
        M.clear(tcard);
        if (st.teacher) tcard.append(h('div', { class: 'pr-teacher' }, h('small', null, '선생님 카드'), h('b', { html: st.teacher.html }), h('span', null, '카드 번호 ' + st.teacher.code)));
        M.clear(grid);
        st.pairs.forEach((p, pid) => {
          const ok = p.t > 0;
          if (!ok && !st.show) { grid.append(h('div', { class: 'pr-card hide' }, '?')); return; }
          grid.append(h('div', { class: 'pr-card' + (ok ? ' ok' : '') }, h('b', { html: expHTML(p.m, p.n) }), h('span', null, '='), h('b', { html: factHTML(p.m, p.n) }), ok ? h('small', null, fmtT(p.t)) : null));
        });
      }
      draw();
      return () => { clearInterval(st.tm); api.close(); };
    },
  });

  /* ================= Ⅲ. 근 빙고 ================= */
  function eqHTML(a, b) { return M.poly([[1, 'x²'], [-(a + b), 'x'], [a * b, '']]) + ' = 0'; }
  function solHTML(a, b) { return a === b ? 'x = ' + M.minus(a) + ' (중근)' : 'x = ' + M.minus(Math.min(a, b)) + ' 또는 x = ' + M.minus(Math.max(a, b)); }
  M.reg('u3a8', {
    unit: 'u3', sec: 1, order: 9, kind: 'live', title: '휴대폰 근 빙고: 인수분해로 근 찾기',
    scene: { icon: '▦', tag: '반 대항 빙고', html: '휴대폰마다 −8부터 8까지의 정수 16개가 적힌 빙고판이 와요. 선생님 화면에 이차방정식이 하나씩 나오면, 그 방정식의 근을 내 판에서 찾아 눌러요.', q: 'x² − x − 6 = 0이 나왔다면 내 판에서 어떤 수를 눌러야 할까?' },
    concept: '<ul><li>AB = 0이면 A = 0 또는 B = 0이에요. 그래서 x² − x − 6 = (x + 2)(x − 3) = 0의 근은 x = −2 또는 x = 3이에요.</li><li>(x − a)² = 0처럼 같은 근이 두 번 나오면 <b>중근</b>이라고 해요.</li><li>상수항이 0이면 x로 묶어요. x² − 5x = x(x − 5) = 0 → x = 0 또는 x = 5</li></ul>',
    notes: { ask: ['근 두 개를 더하면 x의 계수와 어떤 관계가 있나요?', '중근이 나오는 방정식은 모양이 어떤가요?'], err: ['(x + 2)(x − 3) = 0의 근을 2와 −3으로 부호 반대로 답함', 'x² − 5x = 0을 양변 x로 나눠 x = 0을 빠뜨림'], min: 15 },
    mount(el) {
      const st = { boards: new Map(), marks: new Map(), calls: [], roots: new Set(), wins: [], showSol: true };
      const api = M.live.host({
        app: 'bingo', el,
        welcome: (c) => ({ title: '근 빙고', board: st.boards.get(c.cid) || null, marks: [...(st.marks.get(c.cid) || [])], eq: st.calls.length ? st.calls[st.calls.length - 1].html : '', lines: lines(c.cid) }),
        onJoin: (c) => { if (st.boards.size) { st.boards.set(c.cid, newBoard()); st.marks.set(c.cid, new Set()); } },
        onMsg: (c, m) => {
          if (m.t !== 'mk') return; const b = st.boards.get(c.cid); if (!b) return;
          const n = m.n | 0; if (!b.includes(n)) return;
          if (!st.roots.has(n)) { api.send(c.cid, { t: 'mk', n, ok: false }); return; }
          st.marks.get(c.cid).add(n);
          const L = lines(c.cid); const call = st.calls.find((q) => q.a === n || q.b === n);
          api.send(c.cid, { t: 'mk', n, ok: true, lines: L, why: call ? call.html.replace(' = 0', '') + '의 근' : '' });
          if (L >= 3 && !st.wins.includes(c.cid)) { st.wins.push(c.cid); api.send(c.cid, { t: 'win', rank: st.wins.length }); }
          draw();
        },
        onRoster: () => draw(),
      });
      const NUMS = []; for (let i = -8; i <= 8; i++) NUMS.push(i);
      const newBoard = () => M.shuffle(NUMS).slice(0, 16);
      function lines(cid) {
        const b = st.boards.get(cid), mk = st.marks.get(cid); if (!b || !mk) return 0;
        const on = (i) => mk.has(b[i]); let k = 0;
        for (let i = 0; i < 4; i++) { if ([0, 1, 2, 3].every((j) => on(i * 4 + j))) k++; if ([0, 1, 2, 3].every((j) => on(j * 4 + i))) k++; }
        if ([0, 5, 10, 15].every(on)) k++; if ([3, 6, 9, 12].every(on)) k++;
        return k;
      }
      function deal() { st.boards.clear(); st.marks.clear(); st.calls = []; st.roots.clear(); st.wins = []; api.on.forEach((c) => { const b = newBoard(); st.boards.set(c.cid, b); st.marks.set(c.cid, new Set()); api.send(c.cid, { t: 'board', board: b }); }); draw(); }
      function call() {
        if (!st.boards.size) deal();
        const fresh = NUMS.filter((n) => !st.roots.has(n));
        let a, b;
        if (fresh.length) { a = M.pick(fresh); const r2 = Math.random(); b = r2 < 0.12 ? a : r2 < 0.2 && a !== 0 ? 0 : M.pick(NUMS.filter((n) => n !== a && Math.abs(a * n) <= 40)); }
        else { a = M.pick(NUMS); b = M.pick(NUMS); }
        const q = { a, b, html: eqHTML(a, b) }; st.calls.push(q); st.roots.add(a); st.roots.add(b);
        api.bcast({ t: 'call', html: q.html, n: st.calls.length }); draw();
      }
      const cur = h('div', { class: 'bg-cur' }), hist = h('div', { class: 'bg-hist' }), board = h('div', { class: 'bg-rank' });
      top(el, api, h('div', { class: 'lh-row' }, M.btn('빙고판 나눠 주기', deal), M.btn('다음 방정식', call, 'primary')), h('div', { class: 'lh-row' }, M.btn('이전 방정식 풀이 보이기/가리기', () => { st.showSol = !st.showSol; draw(); }, 'ghost'), h('span', { class: 'lh-p' }, '근이 아닌 수를 누르면 표시되지 않아요. 3줄을 먼저 채우면 순위에 올라요.')));
      el.append(h('div', { class: 'bg-wrap' }, h('div', null, cur, hist), board));
      function draw() {
        const q = st.calls[st.calls.length - 1];
        M.clear(cur).append(h('small', null, q ? st.calls.length + '번째 방정식' : `접속 ${api.on.length}명 · 판 ${st.boards.size}개`), h('b', { html: q ? q.html : '[다음 방정식]을 눌러 시작해요' }));
        M.clear(hist);
        st.calls.slice(0, -1).reverse().forEach((c, i) => hist.append(h('div', { class: 'bg-h' }, h('span', { html: c.html }), st.showSol ? h('em', null, solHTML(c.a, c.b)) : null)));
        M.clear(board).append(h('div', { class: 'lh-sub' }, '빙고 순위 (3줄)'));
        st.wins.forEach((cid, i) => board.append(h('div', { class: 'bg-r' }, h('b', null, (i + 1) + '등'), h('span', null, nameOf(api.clients.get(cid))))));
        const near = [...st.boards.keys()].filter((cid) => !st.wins.includes(cid)).map((cid) => [cid, lines(cid)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
        if (near.length) { board.append(h('div', { class: 'lh-sub' }, '빙고 줄 수')); near.forEach(([cid, k]) => board.append(h('div', { class: 'bg-r dim' }, h('b', null, k + '줄'), h('span', null, nameOf(api.clients.get(cid)))))); }
      }
      draw();
      return () => api.close();
    },
  });

  /* ================= Ⅳ. 포물선 맞추기 대결 ================= */
  const COL = ['#2f6fed', '#e5484d', '#12a36d', '#7a4ff0', '#d9741f', '#0ea5b7', '#c2410c', '#be185d', '#4d7c0f', '#6d28d9'];
  M.reg('u4a8', {
    unit: 'u4', sec: 2, order: 9, kind: 'live', title: '휴대폰 포물선 맞추기 대결',
    scene: { icon: '⌒', tag: '분수 쇼 리허설', html: '분수 쇼 감독님이 화면에 물줄기 모양(포물선)을 보여 줬어요. 우리는 휴대폰으로 y = a(x − p)² + q의 a, p, q를 조절해서 물줄기를 똑같이 만들어야 해요.', q: '목표 그래프에서 무엇을 먼저 읽으면 가장 빨리 맞출 수 있을까?' },
    concept: '<ul><li>y = a(x − p)² + q의 그래프는 y = ax²을 x축 방향으로 p, y축 방향으로 q만큼 평행이동한 것이에요.</li><li>꼭짓점은 (p, q), 축은 x = p예요.</li><li>a &gt; 0이면 아래로 볼록, a &lt; 0이면 위로 볼록이고, |a|가 클수록 폭이 좁아요. 꼭짓점에서 x가 1 늘 때 y는 a만큼 변해요.</li></ul>',
    notes: { ask: ['꼭짓점을 먼저 맞췄나요, 폭을 먼저 맞췄나요?', '꼭짓점에서 오른쪽으로 1칸 가면 몇 칸 올라가나요? 그게 a와 어떤 관계예요?'], err: ['y = (x − 2)²의 꼭짓점을 (−2, 0)으로 읽음', 'a의 부호와 볼록 방향 혼동'], min: 12 },
    mount(el) {
      const st = { tgt: null, vals: new Map(), ok: [], n: 0, mode: 'graph', reveal: false };
      const api = M.live.host({
        app: 'para', el,
        welcome: (c) => ({ title: '포물선 맞추기', mine: st.vals.get(c.cid) || null }),
        onMsg: (c, m) => {
          if (m.t !== 'v') return;
          const v = { a: +m.a, p: +m.p, q: +m.q }; if (![v.a, v.p, v.q].every(isFinite)) return;
          st.vals.set(c.cid, v);
          if (st.tgt && !st.ok.includes(c.cid) && v.a === st.tgt.a && v.p === st.tgt.p && v.q === st.tgt.q) { st.ok.push(c.cid); api.send(c.cid, { t: 'ok', rank: st.ok.length }); drawSide(); }
          dirty = true;
        },
        onRoster: () => { drawSide(); dirty = true; },
      });
      const cv = h('canvas', { class: 'pa-cv', width: 1100, height: 760 });
      const side = h('div', { class: 'pa-side' }), eqEl = h('div', { class: 'pa-eq' });
      function newTarget() {
        const As = [-2, -1, -0.5, 0.5, 1, 2, 3, -3]; let t;
        do t = { a: M.pick(As), p: M.rand(-4, 4), q: M.rand(-4, 4) }; while (st.tgt && t.a === st.tgt.a && t.p === st.tgt.p && t.q === st.tgt.q);
        if (t.a > 0 && t.q > 2) t.q -= 3; if (t.a < 0 && t.q < -2) t.q += 3;
        st.tgt = t; st.ok = []; st.n++; st.reveal = st.mode === 'graph';
        api.bcast({ t: 'round', n: st.n, reset: true }); drawSide(); dirty = true;
      }
      const fmt = (t) => { const A = t.a === 1 ? '' : t.a === -1 ? '−' : M.num(t.a, 1); const P = t.p === 0 ? 'x' : '(x ' + (t.p > 0 ? '− ' + t.p : '+ ' + -t.p) + ')'; const Q = t.q === 0 ? '' : t.q > 0 ? ' + ' + t.q : ' − ' + -t.q; return 'y = ' + A + P + '²' + Q; };
      top(el, api,
        h('div', { class: 'lh-row' }, M.seg([{ label: '그래프 보고 식 맞히기', value: 'graph' }, { label: '식 보고 그래프 맞히기', value: 'eq' }], 'graph', (v) => { st.mode = v; st.reveal = v === 'graph'; drawSide(); dirty = true; }), M.btn('새 목표', newTarget, 'primary')),
        h('div', { class: 'lh-row' }, M.btn('목표 그래프 보이기/가리기', () => { st.reveal = !st.reveal; dirty = true; }, 'ghost'), h('span', { class: 'lh-p' }, '학생 휴대폰에는 자기 그래프만 보여요. 이 화면에는 모든 학생의 그래프가 옅게 겹쳐 보여요.')));
      el.append(h('div', { class: 'pa-wrap' }, h('div', null, eqEl, cv), side));
      let dirty = true, raf = 0;
      function drawSide() {
        eqEl.textContent = !st.tgt ? '[새 목표]를 누르면 시작해요' : st.mode === 'eq' ? '목표: ' + fmt(st.tgt) : st.ok.length ? '목표: ' + fmt(st.tgt) + ' (맞힌 학생이 나왔어요)' : '목표 그래프를 보고 식을 맞혀요';
        M.clear(side).append(h('div', { class: 'lh-sub' }, `맞힌 순서 (${st.ok.length} / ${api.on.length})`));
        st.ok.forEach((cid, i) => side.append(h('div', { class: 'bg-r' }, h('b', null, (i + 1) + '등'), h('span', null, nameOf(api.clients.get(cid))))));
      }
      function paint() {
        raf = requestAnimationFrame(paint);
        if (!dirty) return; dirty = false;
        const c = cv.getContext('2d'), W = 1100, H = 760, R = 8, U = H / (2 * R) * 0.95, X = (x) => W / 2 + x * U, Y = (y) => H / 2 - y * U;
        c.fillStyle = '#fffdf7'; c.fillRect(0, 0, W, H); const gl = (i) => { c.strokeStyle = i % 5 ? '#dbe6ee' : '#b4c9d8'; c.lineWidth = i % 5 ? 1.3 : 2; };
        for (let i = -12; i <= 12; i++) { gl(i); c.beginPath(); c.moveTo(X(i), 0); c.lineTo(X(i), H); c.stroke(); }
        for (let i = -R; i <= R; i++) { gl(i); c.beginPath(); c.moveTo(0, Y(i)); c.lineTo(W, Y(i)); c.stroke(); }
        c.strokeStyle = c.fillStyle = '#1d3a5c'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(W - 11, Y(0)); c.moveTo(X(0), 11); c.lineTo(X(0), H); c.stroke(); c.beginPath(); c.moveTo(W, Y(0)); c.lineTo(W - 19, Y(0) - 9); c.lineTo(W - 19, Y(0) + 9); c.fill(); c.beginPath(); c.moveTo(X(0), 0); c.lineTo(X(0) - 9, 19); c.lineTo(X(0) + 9, 19); c.fill();
        const num = (t, x, y) => { c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeText(t, x, y); c.fillText(t, x, y); }; c.fillStyle = '#16304e'; c.font = '800 24px Pretendard, sans-serif'; c.textAlign = 'center';
        for (let i = -10; i <= 10; i += 2) if (i) num(String(i).replace('-', '−'), X(i), Y(0) + 29);
        c.textAlign = 'right'; for (let i = -R + 1; i < R; i += 2) if (i) num(String(i).replace('-', '−'), X(0) - 9, Y(i) + 8);
        const curve = (t, col, w, alpha) => { c.globalAlpha = alpha; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 240; i++) { const x = -12 + i * 24 / 240, y = t.a * (x - t.p) ** 2 + t.q; i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)); } c.stroke(); c.globalAlpha = 1; };
        let k = 0; for (const [cid, v] of st.vals) { const cl = api.clients.get(cid); if (!cl || !cl.on) continue; curve(v, COL[k++ % COL.length], 4, st.ok.includes(cid) ? 0.85 : 0.45); }
        if (st.tgt && st.reveal) { curve(st.tgt, '#f0b429', 16, 0.35); curve(st.tgt, '#fff', 12, 1); curve(st.tgt, '#e4631b', 6.5, 1); c.fillStyle = '#e4631b'; c.beginPath(); c.arc(X(st.tgt.p), Y(st.tgt.q), 11, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); }
      }
      paint(); drawSide();
      return () => { cancelAnimationFrame(raf); api.close(); };
    },
  });

  /* ================= Ⅴ. 휴대폰 각도계로 높이 재기 ================= */
  M.reg('u5a8', {
    unit: 'u5', sec: 3, order: 9, kind: 'live', title: '휴대폰 각도계로 학교 건물 높이 재기',
    scene: { icon: '∠', tag: '운동장 측량단', html: '모둠마다 휴대폰 한 대를 각도계로 써요. 건물에서 떨어진 거리를 줄자나 걸음으로 재고, 휴대폰 윗모서리를 꼭대기에 겨눠 올려본각을 재요.', q: '거리와 각도, 눈높이만 알면 올라가지 않고도 높이를 알 수 있을까?' },
    concept: '<ul><li>높이 = (수평 거리) × tan(올려본각) + (눈높이)</li><li>같은 건물이라도 모둠마다 값이 조금씩 달라요. 각도 1°의 차이가 거리가 멀수록 큰 높이 차이를 만들어요.</li><li>여러 모둠의 값을 평균하면 측정 오차를 줄일 수 있어요.</li></ul>',
    notes: { ask: ['모둠마다 결과가 왜 다를까요?', '더 정확하게 재려면 어떻게 해야 할까요?'], err: ['눈높이를 더하지 않음', 'tan 대신 sin을 사용 (빗변이 아닌 수평 거리를 쟀는데)'], min: 25 },
    mount(el) {
      const st = { target: '학교 본관 건물', res: new Map(), real: null };
      const api = M.live.host({
        app: 'clino', el,
        welcome: () => ({ title: '높이 재기', target: st.target }),
        onMsg: (c, m) => { if (m.t !== 'v') return; const d = +m.d, e = +m.e, a = +m.a; if (!(d > 0 && d < 1000 && e >= 0 && e < 3 && a > 0 && a < 90)) return; const hh = d * Math.tan(M.rad(a)) + e; st.res.set(c.cid, { d, e, a, h: hh }); api.send(c.cid, { t: 'ok', h: hh }); draw(); },
        onRoster: () => draw(),
      });
      const tIn = h('input', { class: 'lh-in', value: st.target, style: { width: '260px' } });
      const realIn = h('input', { class: 'lh-in', placeholder: '실제 높이 (m, 선택)', style: { width: '180px' } });
      const tbl = h('div'), plot = h('div');
      top(el, api,
        h('div', { class: 'lh-row' }, h('span', { class: 'lh-p' }, '잴 대상'), tIn, M.btn('바꾸기', () => { st.target = tIn.value.trim() || '높은 곳'; api.bcast({ t: 'tgt', target: st.target }); }, 'ghost')),
        h('div', { class: 'lh-row' }, realIn, M.btn('실제 높이와 비교', () => { const v = parseFloat(realIn.value); st.real = v > 0 ? v : null; draw(); }, 'ghost'), M.btn('예시 값 넣기', () => { for (let i = 0; i < 6; i++) { const d = 15 + Math.random() * 10, a = M.deg(Math.atan((14 - 1.5) / d)) + (Math.random() - 0.5) * 4; st.res.set('demo' + i, { d, e: 1.5, a, h: d * Math.tan(M.rad(a)) + 1.5, demo: i + 1 }); } draw(); }, 'ghost')),
        h('p', { class: 'lh-p' }, '휴대폰 기울기 센서가 안 되면 종이 각도기로 잰 값을 직접 넣어도 돼요. 아이폰은 [기울기 센서 켜기]를 누른 뒤 허용해야 해요.'));
      el.append(h('div', { class: 'cl-wrap' }, tbl, plot));
      function draw() {
        const rows = [...st.res.entries()].map(([cid, v]) => ({ name: v.demo ? '예시 ' + v.demo : nameOf(api.clients.get(cid) || { no: '?' }), ...v }));
        M.clear(tbl);
        tbl.append(h('table', { class: 'cl-tbl' }, h('tr', null, h('th', null, '모둠'), h('th', null, '거리'), h('th', null, '각도'), h('th', null, '눈높이'), h('th', null, '높이 = 거리 × tan(각) + 눈높이')),
          rows.map((v) => h('tr', null, h('td', null, v.name), h('td', null, M.num(v.d, 1) + ' m'), h('td', null, M.num(v.a, 1) + '°'), h('td', null, M.num(v.e, 2) + ' m'), h('td', null, h('b', null, M.num(v.h, 1) + ' m'), h('small', null, `  (${M.num(v.d, 1)} × ${M.num(Math.tan(M.rad(v.a)), 3)} + ${M.num(v.e, 2)})`))))));
        if (!rows.length) tbl.append(h('div', { class: 'lh-empty' }, `접속 ${api.on.length}모둠 · 측정값이 들어오면 여기에 계산돼요.`));
        M.clear(plot);
        if (!rows.length) return;
        const hs = rows.map((v) => v.h), mean = hs.reduce((a, b) => a + b, 0) / hs.length, lo = Math.min(...hs, st.real || Infinity), hi = Math.max(...hs, st.real || -Infinity);
        const pad = Math.max(1, (hi - lo) * 0.2), a0 = lo - pad, a1 = hi + pad, W = 640, X = (v) => 30 + (v - a0) / (a1 - a0) * (W - 60);
        const svg = M.svg(W, 150);
        svg.append(s('line', { x1: 30, y1: 100, x2: W - 30, y2: 100, stroke: '#6c859a', 'stroke-width': 2 }));
        for (let t = Math.ceil(a0); t <= a1; t += Math.max(1, Math.round((a1 - a0) / 8))) svg.append(s('text', { x: X(t), y: 124, 'text-anchor': 'middle', class: 'tick', text: t + 'm' }));
        hs.forEach((v, i) => svg.append(s('circle', { cx: X(v), cy: 86 - (i % 3) * 14, r: 8, fill: '#2f6fed' })));
        svg.append(s('line', { x1: X(mean), y1: 30, x2: X(mean), y2: 104, stroke: '#d9741f', 'stroke-width': 3 }), s('text', { x: X(mean), y: 24, 'text-anchor': 'middle', fill: '#d9741f', 'font-weight': 800, text: '평균 ' + M.num(mean, 1) + 'm' }));
        if (st.real) svg.append(s('line', { x1: X(st.real), y1: 40, x2: X(st.real), y2: 104, stroke: '#12a36d', 'stroke-width': 3, 'stroke-dasharray': '6 4' }), s('text', { x: X(st.real), y: 146, 'text-anchor': 'middle', fill: '#12a36d', 'font-weight': 800, text: '실제 ' + st.real + 'm' }));
        plot.append(svg, h('div', { class: 'lh-info' }, `모둠 ${rows.length}개 · 평균 ${M.num(mean, 2)} m · 가장 큰 값과 작은 값의 차이 ${M.num(Math.max(...hs) - Math.min(...hs), 2)} m` + (st.real ? ` · 평균과 실제의 차이 ${M.num(Math.abs(mean - st.real), 2)} m` : '')));
      }
      draw();
      return () => api.close();
    },
  });

  /* ================= Ⅶ. 우리 반 자료 실시간 수집 ================= */
  const DQ = [
    { key: 'commute', label: '집에서 학교까지 오는 시간', unit: '분', min: 0, max: 120 },
    { key: 'sleep', label: '어젯밤 잠잔 시간', unit: '시간', min: 0, max: 14 },
    { key: 'phone', label: '어제 스마트폰을 쓴 시간', unit: '분', min: 0, max: 900 },
    { key: 'span', label: '내 한 뼘의 길이', unit: 'cm', min: 10, max: 30 },
  ];
  const DQ2 = [
    { key: 'arm', label: '키와 양팔을 벌린 길이', qs: [{ label: '키', unit: 'cm', min: 120, max: 210 }, { label: '양팔을 벌린 길이', unit: 'cm', min: 110, max: 220 }] },
    { key: 'foot', label: '한 뼘 길이와 발 길이', qs: [{ label: '한 뼘 길이', unit: 'cm', min: 10, max: 30 }, { label: '발 길이', unit: 'cm', min: 18, max: 32 }] },
    { key: 'sp', label: '잠잔 시간과 스마트폰 쓴 시간', qs: [{ label: '어젯밤 잠잔 시간', unit: '시간', min: 0, max: 14 }, { label: '어제 스마트폰을 쓴 시간', unit: '분', min: 0, max: 900 }] },
  ];
  const quart = (arr) => {
    const a = arr.slice().sort((x, y) => x - y), n = a.length, med = (b) => { const m = b.length; return m % 2 ? b[(m - 1) / 2] : (b[m / 2 - 1] + b[m / 2]) / 2; };
    const lo = a.slice(0, Math.floor(n / 2)), hi = a.slice(Math.ceil(n / 2));
    return { min: a[0], max: a[n - 1], q2: med(a), q1: lo.length ? med(lo) : a[0], q3: hi.length ? med(hi) : a[n - 1] };
  };
  M.reg('u7a7', {
    unit: 'u7', sec: 1, order: 9, kind: 'live', title: '휴대폰으로 모으는 우리 반 자료: 상자그림과 산점도',
    scene: { icon: '▤', tag: '우리 반 설문', html: '교과서 속 남의 자료 말고, 지금 우리 반의 자료로 통계를 해 봐요. 각자 휴대폰으로 숫자 하나(또는 두 개)를 보내면 이름 없이 점으로 찍혀요.', q: '우리 반의 통학 시간은 얼마나 고르게 퍼져 있을까? 키가 크면 양팔 길이도 길까?' },
    concept: '<ul><li>상자그림: 최솟값, 제1사분위수, 중앙값, 제3사분위수, 최댓값 다섯 수로 자료의 퍼진 정도를 보여 줘요.</li><li>분산 = (편차)²의 평균, 표준편차 = √분산. 자료가 평균 주위에 모여 있을수록 작아요.</li><li>산점도에서 점들이 오른쪽 위로 향하면 양의 상관관계, 오른쪽 아래로 향하면 음의 상관관계예요.</li></ul>',
    notes: { ask: ['평균과 중앙값 중 우리 반을 더 잘 나타내는 값은?', '튀는 값(이상값)이 하나 있으면 무엇이 크게 변하나요?'], err: ['사분위수를 자료 개수의 1/4 위치 값으로 바로 읽음', '상관관계를 인과관계로 해석'], min: 15 },
    mount(el) {
      const st = { mode: 'one', q: DQ[0], q2: DQ2[0], vals: new Map() };
      const qsNow = () => (st.mode === 'one' ? [st.q] : st.q2.qs);
      const api = M.live.host({
        app: 'data', el,
        welcome: (c) => ({ title: '우리 반 자료', qs: qsNow(), vals: st.vals.get(c.cid) || null }),
        onMsg: (c, m) => { if (m.t !== 'v' || !Array.isArray(m.vals)) return; const qs = qsNow(); const v = m.vals.slice(0, qs.length).map(Number); if (v.length !== qs.length || v.some((x, i) => !isFinite(x) || x < qs[i].min || x > qs[i].max)) return; st.vals.set(c.cid, v); api.send(c.cid, { t: 'ok' }); draw(); },
        onRoster: () => draw(),
      });
      const send = () => { st.vals.clear(); api.bcast({ t: 'qs', qs: qsNow() }); draw(); };
      const sel = h('select', { class: 'lh-sel', onchange: () => { const v = sel.value; if (v.startsWith('2:')) { st.mode = 'two'; st.q2 = DQ2.find((q) => q.key === v.slice(2)); } else { st.mode = 'one'; st.q = DQ.find((q) => q.key === v); } send(); } },
        h('optgroup', { label: '변량 하나 (상자그림, 분산)' }, DQ.map((q) => h('option', { value: q.key }, q.label + ' (' + q.unit + ')'))),
        h('optgroup', { label: '변량 둘 (산점도)' }, DQ2.map((q) => h('option', { value: '2:' + q.key }, q.label))));
      const out = h('div', { class: 'dt-out' });
      top(el, api, h('div', { class: 'lh-row' }, sel, M.btn('질문 다시 보내기(값 지우기)', send, 'ghost')),
        h('div', { class: 'lh-row' }, M.btn('예시 자료 채우기', () => { const qs = qsNow(); for (let i = 0; i < 24; i++) { let v; if (qs.length === 1) { const q = qs[0], mid = (q.min + q.max) / (q.unit === '분' ? 5 : 2); v = [Math.max(q.min, Math.min(q.max, Math.round(mid + (Math.random() + Math.random() - 1) * (q.max - q.min) / 4)))]; } else { const x = qs[0].min + Math.random() * (qs[0].max - qs[0].min) * 0.6 + (qs[0].max - qs[0].min) * 0.2; const k = (x - qs[0].min) / (qs[0].max - qs[0].min); const y = qs[1].min + (st.q2.key === 'sp' ? 1 - k : k) * (qs[1].max - qs[1].min) * 0.7 + (Math.random() - 0.5) * (qs[1].max - qs[1].min) * 0.25 + (qs[1].max - qs[1].min) * 0.1; v = [Math.round(x * 10) / 10, Math.round(Math.max(qs[1].min, Math.min(qs[1].max, y)) * 10) / 10]; } st.vals.set('demo' + i, v); } draw(); }, 'ghost'), h('span', { class: 'lh-p' }, '예시 자료는 학생 자료 없이 미리 보기용이에요. [질문 다시 보내기]를 누르면 지워져요.')));
      el.append(out);
      function draw() {
        M.clear(out);
        const V = [...st.vals.values()], n = V.length;
        out.append(h('div', { class: 'lh-info' }, `응답 ${n}개 · 접속 ${api.on.length}명`));
        if (!n) { out.append(h('div', { class: 'lh-empty' }, '학생들이 숫자를 보내면 바로 그래프가 그려져요.')); return; }
        if (st.mode === 'one') {
          const q = st.q, xs = V.map((v) => v[0]), mean = xs.reduce((a, b) => a + b, 0) / n, vr = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / n, Q = quart(xs);
          let a0 = Math.min(...xs), a1 = Math.max(...xs); if (a1 - a0 < 1) { a0 -= 1; a1 += 1; } const pad = (a1 - a0) * 0.08; a0 -= pad; a1 += pad;
          const W = 900, X = (v) => 40 + (v - a0) / (a1 - a0) * (W - 80);
          const svg = M.svg(W, 330); const stack = new Map();
          svg.append(M.axis(24, 200, W - 14, 200, { both: true }));
          const step = (() => { const raw = (a1 - a0) / 8, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; })();
          for (let t = Math.ceil(a0 / step) * step; t <= a1; t += step) { svg.append(s('line', { x1: X(t), y1: 200, x2: X(t), y2: 209, class: 'ax' }), s('line', { x1: X(t), y1: 34, x2: X(t), y2: 198, class: 'gl' }), s('text', { x: X(t), y: 230, 'text-anchor': 'middle', class: 'tick', text: M.num(t, 1) })); }
          const bw = Math.max(1, step / 2);
          xs.slice().sort((a, b) => a - b).forEach((v) => { const k = Math.round(v / bw); const c = stack.get(k) || 0; stack.set(k, c + 1); svg.append(s('circle', { cx: X(v), cy: 187 - c * 16, r: 8, fill: M.d3.ball('#0b63c4'), stroke: '#fff', 'stroke-width': 1.8, 'data-d3': 1 })); });
          const by = 275; svg.append(s('line', { x1: X(Q.min), y1: by, x2: X(Q.q1), y2: by, stroke: '#112135', 'stroke-width': 4.5 }), s('line', { x1: X(Q.q3), y1: by, x2: X(Q.max), y2: by, stroke: '#112135', 'stroke-width': 4.5 }),
            s('rect', { x: X(Q.q1), y: by - 22, width: Math.max(2, X(Q.q3) - X(Q.q1)), height: 44, fill: M.d3.face('#ffcf6b'), stroke: '#a8742c', 'stroke-width': 3.5, rx: 4 }), s('line', { x1: X(Q.q2), y1: by - 22, x2: X(Q.q2), y2: by + 22, stroke: '#c2410c', 'stroke-width': 7 }),
            s('line', { x1: X(Q.min), y1: by - 12, x2: X(Q.min), y2: by + 12, stroke: '#112135', 'stroke-width': 5 }), s('line', { x1: X(Q.max), y1: by - 12, x2: X(Q.max), y2: by + 12, stroke: '#112135', 'stroke-width': 5 }),
            s('line', { x1: X(mean), y1: 30, x2: X(mean), y2: 205, stroke: '#e4631b', 'stroke-width': 4, 'stroke-dasharray': '11 8' }), s('text', { x: X(mean), y: 22, 'text-anchor': 'middle', fill: '#b8480c', 'font-size': 20, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', 'font-weight': 800, text: '평균 ' + M.num(mean, 1) }));
          out.append(h('div', { class: 'dt-title' }, q.label + ' (' + q.unit + ')'), svg,
            h('div', { class: 'dt-stats' }, [['자료 수', n], ['평균', M.num(mean, 2)], ['분산', M.num(vr, 2)], ['표준편차', M.num(Math.sqrt(vr), 2)], ['최솟값', M.num(Q.min, 1)], ['제1사분위수', M.num(Q.q1, 1)], ['중앙값', M.num(Q.q2, 1)], ['제3사분위수', M.num(Q.q3, 1)], ['최댓값', M.num(Q.max, 1)]].map(([k, v]) => h('div', null, h('small', null, k), h('b', null, v)))));
        } else {
          const qs = st.q2.qs, xs = V.map((v) => v[0]), ys = V.map((v) => v[1]);
          const rng = (a) => { let lo = Math.min(...a), hi = Math.max(...a); if (hi - lo < 1) { lo -= 1; hi += 1; } const p = (hi - lo) * 0.1; return [lo - p, hi + p]; };
          const [x0, x1] = rng(xs), [y0, y1] = rng(ys), W = 760, H = 480, X = (v) => 70 + (v - x0) / (x1 - x0) * (W - 100), Y = (v) => H - 50 - (v - y0) / (y1 - y0) * (H - 80);
          const svg = M.svg(W, H);
          svg.append(s('rect', { x: 70, y: 20, width: W - 90, height: H - 70, class: 'gpaper' }));
          for (let i = 0; i <= 5; i++) { const xv = x0 + (x1 - x0) * i / 5, yv = y0 + (y1 - y0) * i / 5; svg.append(s('line', { x1: X(xv), y1: 20, x2: X(xv), y2: H - 50, class: 'gl' }), s('line', { x1: 70, y1: Y(yv), x2: W - 20, y2: Y(yv), class: 'gl' }), s('text', { x: X(xv), y: H - 28, 'text-anchor': 'middle', class: 'tick', text: M.num(xv, 0) }), s('text', { x: 62, y: Y(yv) + 5, 'text-anchor': 'end', class: 'tick', text: M.num(yv, 0) })); }
          svg.append(M.axis(70, H - 50, W - 4, H - 50), M.axis(70, H - 50, 70, 4));
          svg.append(s('text', { x: W - 20, y: H - 6, 'text-anchor': 'end', class: 'tick', 'font-weight': 800, text: qs[0].label + ' (' + qs[0].unit + ')' }), s('text', { x: 86, y: 18, class: 'tick', 'font-weight': 800, text: qs[1].label + ' (' + qs[1].unit + ')' }));
          V.forEach((v) => svg.append(s('circle', { cx: X(v[0]), cy: Y(v[1]), r: 10, fill: M.d3.ball('#7a49c9'), stroke: '#fff', 'stroke-width': 2.6, 'data-d3': 1 })));
          const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
          let sxy = 0, sxx = 0, syy = 0; V.forEach((v) => { sxy += (v[0] - mx) * (v[1] - my); sxx += (v[0] - mx) ** 2; syy += (v[1] - my) ** 2; });
          const rr = sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
          const word = n < 5 ? '자료가 더 모이면 판단해요' : Math.abs(rr) < 0.25 ? '상관관계가 거의 없어 보여요' : (rr > 0 ? '양의' : '음의') + ' 상관관계' + (Math.abs(rr) > 0.7 ? '가 강해 보여요' : '가 약하게 보여요');
          out.append(h('div', { class: 'dt-title' }, st.q2.label), svg, h('div', { class: 'dt-word' }, '점들의 모양: ', h('b', null, word)));
        }
      }
      draw();
      return () => api.close();
    },
  });

  M.addCss('live-acts', `
.lh-top { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: start; margin-bottom: 14px; }
.lh-ctl { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.lh-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.lh-qin { font: inherit; font-size: 1.2rem; padding: 10px 14px; border-radius: 14px; border: 1px solid #afd1e8; background: #fff; width: 100%; resize: vertical; color: var(--ink); }
.lh-in, .lh-sel { font: inherit; padding: 8px 12px; border-radius: 12px; border: 1px solid #afd1e8; background: #fff; color: #112135; }
.lh-p { color: #587186; font-size: .95rem; margin: 0; }
.lh-info { font-size: 1.15rem; color: #233b5a; margin: 8px 0; }
.lh-sub { font-weight: 800; color: #266ba2; margin: 14px 0 6px; }
.lh-empty { color: #7691a8; padding: 20px; text-align: center; }
.lh-res { display: flex; flex-direction: column; gap: 10px; }
.lh-bar { display: grid; grid-template-columns: 70px 1fr 150px auto; gap: 12px; align-items: center; font-size: 1.4rem; font-weight: 800; color: #112135; }
.lh-bt { height: 40px; background: #d2e8f7; border-radius: 12px; overflow: hidden; }
.lh-bt i { display: block; height: 100%; background: linear-gradient(90deg, #b2dffe, #3e99e3); border-radius: 12px; transition: width .4s; }
.lh-bar.right .lh-bt i { background: linear-gradient(90deg, #8fe0b4, #12a36d); }
.lh-bar.right .lh-bl { color: #12a36d; }
.lh-chips { display: flex; gap: 6px; flex-wrap: wrap; }
.lh-chip { font: inherit; border: 1px solid #afd1e8; background: #fff; border-radius: 999px; padding: 5px 12px; font-weight: 700; color: #587186; cursor: pointer; }
.lh-chip.on { background: #112135; color: #b2dffe; border-color: #112135; }
.raid-intro, .raid-end { display: grid; grid-template-columns: 300px 1fr; gap: 26px; align-items: center; color: #112135; }
.raid-intro h3, .raid-end h3 { font-family: var(--title); font-size: 2rem; margin: 0 0 8px; }
.raid-best { font-size: 1.2rem; font-weight: 700; }
.raid-boss svg { width: 100%; display: block; }
.raid-boss.hit { animation: raidHit .6s; }
.raid-boss.dead { filter: grayscale(1); opacity: .5; transform: rotate(-8deg); }
@keyframes raidHit { 0%,100% { transform: none; } 20% { transform: translateX(-14px) rotate(-4deg); filter: brightness(1.8); } 50% { transform: translateX(12px) rotate(3deg); } 75% { transform: translateX(-6px); } }
.raid-hp { position: relative; height: 30px; background: #1d2f46; border-radius: 999px; overflow: hidden; margin-top: 8px; }
.raid-hp i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, #ff7a6b, #e5484d); transition: width .6s; }
.raid-hp span { position: relative; display: block; text-align: center; color: #fff; font-weight: 900; line-height: 30px; }
.raid-play { display: grid; grid-template-columns: 260px 1fr; gap: 26px; align-items: start; }
.raid-left { position: relative; }
.raid-hit { position: absolute; top: 10px; right: 10px; font-size: 2.6rem; font-weight: 900; color: #e5484d; text-shadow: 0 3px 0 #fff; }
.raid-meta { display: flex; gap: 16px; justify-content: space-between; color: #587186; font-weight: 800; align-items: center; }
.raid-time { font-size: 2rem; color: #112135; min-width: 70px; text-align: right; }
.raid-time.low { color: #e5484d; }
.raid-q { font-size: 2rem; font-weight: 900; color: #112135; margin: 10px 0 14px; line-height: 1.4; }
.raid-ch { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }
.raid-c { display: flex; gap: 12px; align-items: center; background: #fff; border: 2px solid #b9d8ed; border-radius: 16px; padding: 14px 18px; font-size: 1.5rem; font-weight: 800; color: #112135; }
.raid-c b { color: #2c85cc; }
.raid-c em { margin-left: auto; font-style: normal; color: #587186; font-size: 1.1rem; }
.raid-c.right { border-color: #12a36d; background: #e5f6ec; }
.raid-c.dim { opacity: .45; }
.net-rows { display: flex; flex-direction: column; gap: 6px; }
.net-row { display: flex; justify-content: space-between; gap: 12px; padding: 10px 14px; border-radius: 12px; background: #fff; border: 1px solid #b9d8ed; font-weight: 700; color: #112135; }
.net-row.good b { color: #12a36d; } .net-row.bad b { color: #e5484d; } .net-row.warn b { color: #318ed7; }
.net-verdict { margin: 12px 0; padding: 14px 18px; border-radius: 14px; background: #e2eff8; color: #112135; font-size: 1.1rem; }
.net-verdict.good { background: #e5f6ec; } .net-verdict.bad { background: #fdebe7; }
.ln-line { display: flex; flex-wrap: wrap; gap: 10px; align-items: stretch; padding: 10px 0; }
.ln-card { min-width: 92px; padding: 12px 10px; border-radius: 16px; background: #fff; border: 2px solid #b9d8ed; display: flex; flex-direction: column; align-items: center; gap: 4px; box-shadow: 0 4px 0 #b9d8ed; color: #112135; }
.ln-card b { font-size: 1.6rem; }
.ln-card small { color: #587186; font-weight: 700; }
.ln-card.bad { border-color: #e5484d; background: #fdebe7; }
.ln-card.good { border-color: #12a36d; background: #e5f6ec; }
.ln-card.off { opacity: .45; }
.pr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 10px; }
.pr-card { display: flex; gap: 10px; align-items: center; justify-content: center; flex-wrap: wrap; padding: 14px; border-radius: 14px; background: #fff; border: 2px dashed #b9d8ed; font-size: 1.3rem; color: #112135; min-height: 64px; }
.pr-card.hide { color: #98bcd5; font-size: 1.8rem; font-weight: 900; }
.pr-card.ok { border: 2px solid #12a36d; background: #e5f6ec; }
.pr-card small { color: #12a36d; font-weight: 800; }
.pr-teacher { display: inline-flex; gap: 14px; align-items: center; padding: 12px 18px; border-radius: 16px; background: #eef7fe; border: 2px solid #99cefe; margin: 6px 0 12px; font-size: 1.3rem; color: #112135; }
.pr-teacher span { font-weight: 800; color: #146aa9; }
.bg-wrap { display: grid; grid-template-columns: 1fr 280px; gap: 20px; }
.bg-cur { background: #16243a; color: #cfe0ff; border-radius: 20px; padding: 22px; text-align: center; }
.bg-cur b { display: block; color: #fff; font-size: 2.6rem; margin-top: 6px; }
.bg-hist { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
.bg-h { display: flex; justify-content: space-between; gap: 12px; padding: 8px 14px; background: #fff; border-radius: 12px; border: 1px solid #b9d8ed; font-size: 1.15rem; color: #112135; }
.bg-h em { color: #12a36d; font-style: normal; font-weight: 800; }
.bg-r { display: flex; gap: 10px; padding: 6px 10px; border-radius: 10px; background: #fff; margin-bottom: 4px; color: #112135; }
.bg-r b { color: #c2410c; min-width: 42px; }
.bg-r.dim b { color: #587186; }
.pa-wrap { display: grid; grid-template-columns: 1fr 240px; gap: 18px; }
.pa-cv { width: 100%; border-radius: 16px; border: 1px solid #b9d8ed; display: block; }
.pa-eq { font-size: 1.6rem; font-weight: 900; color: #112135; margin-bottom: 8px; }
.cl-wrap { display: grid; gap: 14px; }
.cl-tbl { border-collapse: collapse; width: 100%; background: #fff; border-radius: 12px; overflow: hidden; color: #112135; }
.cl-tbl th, .cl-tbl td { padding: 8px 12px; border-bottom: 1px solid #d2e8f7; text-align: left; }
.cl-tbl th { background: #e1f1fd; }
.cl-tbl small { color: #587186; }
.dt-title { font-size: 1.4rem; font-weight: 900; color: #112135; margin-top: 6px; }
.dt-stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px; }
.dt-stats div { background: #fff; border: 1px solid #b9d8ed; border-radius: 12px; padding: 8px 12px; display: flex; flex-direction: column; }
.dt-stats small { color: #587186; font-weight: 700; }
.dt-stats b { font-size: 1.4rem; color: #112135; }
.dt-word { font-size: 1.3rem; color: #112135; }
@media (max-width: 900px) { .lh-top, .bg-wrap, .pa-wrap, .raid-play, .raid-intro, .raid-end { grid-template-columns: 1fr; } }
`);
})();
