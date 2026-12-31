/* 판서: 되돌리기, 활동마다 저장, 도형 도구, 빈 칠판(#/board)
   획은 점 목록으로 기억한다. 좌표는 본문 너비를 1000으로 본 값이라 창 크기가 달라져도 제자리에 온다. */
(function () {
  const { h } = M;
  const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
  const COLORS = [['#e5484d', '빨강'], ['#1f6fe0', '파랑'], ['#111111', '검정'], ['#0e8f5e', '초록']], DARK = [['#ffffff', '하양'], ['#ffe066', '노랑'], ['#ff9aa2', '분홍'], ['#8fd0ff', '하늘']];
  const WID = [[4, '가늘게'], [7, '보통'], [12, '굵게']];
  const IC = (d) => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const TOOLS = [['pen', '펜', '<path d="M4 20l4-1L20 7l-3-3L5 16z"/>'], ['hl', '형광펜', '<path d="M4 21h16M7 15l8-11 4 3-8 11H7z"/>'], ['er', '지우개', '<path d="M8 20h12M5 15L14 5l6 5-9 10H8z"/>'], ['line', '직선', '<path d="M4 20L20 4"/>'], ['arrow', '화살표', '<path d="M4 20L20 4M11 4h9v9"/>'], ['circle', '원 (가운데에서 끌기)', '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r=".8"/>'], ['rect', '사각형', '<rect x="4" y="6" width="16" height="12"/>'], ['tri', '삼각형', '<path d="M12 4l9 16H3z"/>'], ['plane', '좌표평면', '<path d="M3 12h18M12 3v18M18 9l3 3-3 3M9 6l3-3 3 3"/>']];
  const SHAPE = /^(line|arrow|circle|rect|tri|plane)$/;

  /* ---------- 그리기 (화면과 그림 파일이 함께 쓴다) ---------- */
  function paint(c, s, X, Y, k) {
    const p = s.p, n = p.length / 2; if (!n || s.k === 'clr') return;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalCompositeOperation = s.k === 'er' ? 'destination-out' : 'source-over'; c.strokeStyle = c.fillStyle = s.c; c.lineWidth = s.w * k;
    const x0 = X(p[0]), y0 = Y(p[1]), x1 = X(p[p.length - 2]), y1 = Y(p[p.length - 1]);
    if (s.k === 'pen' || s.k === 'hl' || s.k === 'er') {
      if (s.k === 'hl') { c.globalAlpha = .38; c.lineCap = 'butt'; }
      c.beginPath(); c.moveTo(x0, y0); if (n < 3) c.lineTo(x1 + .01, y1); else { for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(X(p[2 * i]), Y(p[2 * i + 1]), (X(p[2 * i]) + X(p[2 * i + 2])) / 2, (Y(p[2 * i + 1]) + Y(p[2 * i + 3])) / 2); c.lineTo(x1, y1); } c.stroke();
    } else if (s.k === 'line' || s.k === 'arrow') {
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      if (s.k === 'arrow') { const a = Math.atan2(y1 - y0, x1 - x0), L = (12 + s.w * 1.6) * k; c.beginPath(); c.moveTo(x1 - L * Math.cos(a - .5), y1 - L * Math.sin(a - .5)); c.lineTo(x1, y1); c.lineTo(x1 - L * Math.cos(a + .5), y1 - L * Math.sin(a + .5)); c.stroke(); }
    } else if (s.k === 'circle') { c.beginPath(); c.arc(x0, y0, Math.hypot(x1 - x0, y1 - y0), 0, 7); c.stroke(); c.beginPath(); c.arc(x0, y0, Math.max(2.5, s.w * .6 * k), 0, 7); c.fill();
    } else if (s.k === 'rect') { c.beginPath(); c.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)); c.stroke();
    } else if (s.k === 'tri') { c.beginPath(); c.moveTo((x0 + x1) / 2, y0); c.lineTo(x1, y1); c.lineTo(x0, y1); c.closePath(); c.stroke();
    } else if (s.k === 'plane') axes(c, Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0), s.c, s.w * k);
    c.restore();
  }
  function axes(c, x, y, w, ht, col, lw) {
    const cell = Math.max(w, ht) / 12, cx = x + w / 2, cy = y + ht / 2, nx = Math.floor((w / 2 - 6) / cell), ny = Math.floor((ht / 2 - 6) / cell), fs = Math.max(11, cell * .42);
    c.save(); c.strokeStyle = c.fillStyle = col; c.lineCap = 'butt';
    c.globalAlpha = .28; c.lineWidth = 1; c.beginPath(); for (let i = -nx; i <= nx; i++) { c.moveTo(cx + i * cell, y); c.lineTo(cx + i * cell, y + ht); } for (let i = -ny; i <= ny; i++) { c.moveTo(x, cy + i * cell); c.lineTo(x + w, cy + i * cell); } c.stroke();
    c.globalAlpha = 1; c.lineWidth = Math.max(1.6, Math.min(3, lw * .5)); const a = 9; c.beginPath(); c.moveTo(x, cy); c.lineTo(x + w, cy); c.moveTo(x + w - a, cy - a * .6); c.lineTo(x + w, cy); c.lineTo(x + w - a, cy + a * .6); c.moveTo(cx, y + ht); c.lineTo(cx, y); c.moveTo(cx - a * .6, y + a); c.lineTo(cx, y); c.lineTo(cx + a * .6, y + a); c.stroke();
    if (cell > 15) { c.font = '700 ' + fs + 'px NanumSquareRound, Pretendard, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'top'; for (let i = -nx; i <= nx; i++) if (i) c.fillText(M.minus(i), cx + i * cell, cy + 4); c.textAlign = 'right'; c.textBaseline = 'middle'; for (let i = -ny; i <= ny; i++) if (i) c.fillText(M.minus(-i), cx - 5, cy + i * cell); c.textBaseline = 'top'; c.fillText('O', cx - 5, cy + 4); c.font = 'italic 700 ' + fs * 1.25 + 'px Georgia, serif'; c.textAlign = 'right'; c.textBaseline = 'bottom'; c.fillText('x', x + w - 2, cy - 7); c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('y', cx + 9, y); }
    c.restore();
  }

  /* ---------- 저장 (이 컴퓨터에만) ---------- */
  const IK = 'jm-ink', MAXK = 60;
  const store = {
    load: (key) => { const a = LS.get(IK + '-' + key, []); return Array.isArray(a) ? a.filter((s) => s && Array.isArray(s.p)) : []; },
    save(key, list) {
      const i = list.map((s) => s.k).lastIndexOf('clr'), l = list.slice(i + 1), ix = LS.get(IK, {});
      if (!l.length) { LS.del(IK + '-' + key); delete ix[key]; LS.set(IK, ix); return; }
      ix[key] = Date.now(); const old = () => Object.keys(ix).filter((k) => k !== key && !/^board/.test(k)).sort((a, b) => ix[a] - ix[b])[0];
      while (Object.keys(ix).length > MAXK) { const k = old(); if (!k) break; delete ix[k]; LS.del(IK + '-' + k); }
      while (!LS.set(IK + '-' + key, l)) { const k = old(); if (!k) { M.cheer('저장 공간이 꽉 차서 이 판서는 저장하지 못했어요', 'info'); break; } delete ix[k]; LS.del(IK + '-' + k); }
      LS.set(IK, ix);
    },
    has: (key) => !!LS.get(IK, {})[key],
  };

  /* ---------- 판서 펜 ---------- */
  const Pen = (M.pen = (() => {
    let cv = null, tp = null, bar = null, cx = null, tx = null, on = false, pass = false, tool = 'pen', color = '#e5484d', width = 7, list = [], redo = [], key = '', geo = null, cur = null, pid = null, dirty = null, saveT = 0, lastPen = 0, sheet = null;
    const curKey = () => { if (sheet) return sheet.key; const id = location.hash.split('/')[2]; return id && M.acts[id] ? 'a-' + id : document.querySelector('.unit') ? 'u-' + (location.hash.split('/')[1] || '') : ''; };
    const measure = () => {
      const a = (sheet && sheet.el) || document.querySelector('.unit .main') || document.getElementById('app'), r = a.getBoundingClientRect(), ap = document.getElementById('app').getBoundingClientRect();
      const W = document.documentElement.clientWidth, H = sheet ? Math.ceil(r.bottom + scrollY) : Math.max(innerHeight, Math.ceil(ap.bottom + scrollY)), q = Math.min(1.5, devicePixelRatio || 1);
      geo = { ox: r.left + scrollX, oy: r.top + scrollY, k: r.width / 1000, W, H, q: W * H * q * q > 12e6 ? 1 : q };
    };
    const X = (v) => geo.ox + v * geo.k, Y = (v) => geo.oy + v * geo.k;
    function size() {
      if (!cv) return; measure();
      [cv, tp].forEach((c) => { c.width = Math.round(geo.W * geo.q); c.height = Math.round(geo.H * geo.q); c.style.width = geo.W + 'px'; c.style.height = geo.H + 'px'; });
      cx.setTransform(geo.q, 0, 0, geo.q, 0, 0); tx.setTransform(geo.q, 0, 0, geo.q, 0, 0); area(); redraw();
    }
    /* 빈 칠판에서는 칠판 안만 펜을 받는다. 밖의 단추는 그대로 눌린다 */
    const area = () => { tp.style.clipPath = sheet ? 'inset(' + geo.oy + 'px ' + Math.max(0, geo.W - geo.ox - 1000 * geo.k) + 'px 0 ' + geo.ox + 'px round 18px)' : ''; };
    const inside = (e) => !sheet || (e.pageX >= geo.ox && e.pageX <= geo.ox + 1000 * geo.k && e.pageY >= geo.oy && e.pageY <= geo.H);
    const clip = (c) => { if (sheet) { const s = geo; c.beginPath(); c.rect(s.ox, s.oy, 1000 * s.k, s.H - s.oy); c.clip(); } };
    function redraw() { cx.clearRect(0, 0, geo.W, geo.H); cx.save(); clip(cx); const i = list.map((s) => s.k).lastIndexOf('clr'); for (let j = i + 1; j < list.length; j++) paint(cx, list[j], X, Y, geo.k); cx.restore(); }
    const later = () => { clearTimeout(saveT); saveT = setTimeout(flush, 500); };
    const flush = () => { clearTimeout(saveT); saveT = 0; if (key) store.save(key, list); };
    const push = (s) => { list.push(s); redo = []; later(); drawBar(); };
    const undo = () => { if (!list.length) return; redo.push(list.pop()); redraw(); later(); drawBar(); };
    const redoF = () => { if (!redo.length) return; list.push(redo.pop()); redraw(); later(); drawBar(); };
    const empty = () => !list.length || list[list.length - 1].k === 'clr';
    const clear = () => { if (empty()) return; list.push({ k: 'clr', p: [] }); redo = []; redraw(); later(); drawBar(); };
    const pt = (e) => [+((e.pageX - geo.ox) / geo.k).toFixed(1), +((e.pageY - geo.oy) / geo.k).toFixed(1)];
    const wipe = () => { if (dirty) { tx.clearRect(dirty[0], dirty[1], dirty[2] - dirty[0], dirty[3] - dirty[1]); dirty = null; } };
    function preview() {
      wipe(); const p = cur.p, m = 30 + cur.w * geo.k; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, X(p[i])); c = Math.max(c, X(p[i])); b = Math.min(b, Y(p[i + 1])); d = Math.max(d, Y(p[i + 1])); }
      if (cur.k === 'circle') { const r = Math.hypot(X(p[2]) - X(p[0]), Y(p[3]) - Y(p[1])); a = X(p[0]) - r; c = X(p[0]) + r; b = Y(p[1]) - r; d = Y(p[1]) + r; }
      dirty = [a - m, b - m, c + m, d + m]; tx.save(); clip(tx); paint(tx, cur, X, Y, geo.k); tx.restore();
    }
    /* 도형: 거의 반듯하면 반듯하게 (직선은 15도마다, 사각형은 정사각형) */
    function snap(q, hard) {
      const [x0, y0] = cur.p, dx = q[0] - x0, dy = q[1] - y0;
      if (cur.k === 'line' || cur.k === 'arrow') { const L = Math.hypot(dx, dy), a = Math.atan2(dy, dx), u = Math.PI / 12, n = Math.round(a / u) * u; if (hard || Math.abs(a - n) < .05) return [x0 + L * Math.cos(n), y0 + L * Math.sin(n)]; }
      if (cur.k === 'rect' || cur.k === 'plane') { const w = Math.abs(dx), z = Math.abs(dy), m = Math.max(w, z); if (hard || Math.abs(w - z) < m * .06) return [x0 + (dx < 0 ? -m : m), y0 + (dy < 0 ? -m : m)]; }
      return q;
    }
    function down(e) {
      if (!on || pid != null || e.button > 0) return; if (e.pointerType === 'pen') lastPen = Date.now(); else if (e.pointerType === 'touch' && Date.now() - lastPen < 2500) return; /* 펜을 쓸 때 손바닥은 무시 */
      measure(); if (!inside(e)) return; e.preventDefault(); pid = e.pointerId; tp.setPointerCapture(pid); const p = pt(e);
      cur = { k: tool, c: tool === 'hl' ? '#ffd400' : tool === 'er' ? '#000' : color, w: tool === 'hl' ? 26 : tool === 'er' ? 34 : width, p: SHAPE.test(tool) ? [p[0], p[1], p[0], p[1]] : [p[0], p[1]] }; if (cur.k === 'er') paint(cx, cur, X, Y, geo.k); else preview();
    }
    function move(e) {
      if (!cur || e.pointerId !== pid) return; if (e.pointerType === 'mouse' && !(e.buttons & 1)) return up(e); /* 창 밖에서 단추를 뗐을 때 */ if (e.pointerType === 'pen') lastPen = Date.now();
      if (SHAPE.test(cur.k)) { const q = snap(pt(e), e.shiftKey); cur.p[2] = +q[0].toFixed(1); cur.p[3] = +q[1].toFixed(1); return preview(); }
      (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e).forEach((v) => { const q = pt(v), n = cur.p.length; if (Math.hypot(q[0] - cur.p[n - 2], q[1] - cur.p[n - 1]) < 1.6) return; if (cur.k === 'er') { cx.save(); clip(cx); paint(cx, { k: 'er', c: '#000', w: cur.w, p: [cur.p[n - 2], cur.p[n - 1], q[0], q[1]] }, X, Y, geo.k); cx.restore(); } cur.p.push(q[0], q[1]); });
      if (cur.k !== 'er') preview();
    }
    function up(e) {
      if (!cur || e.pointerId !== pid) return; const s = cur; cur = null; pid = null; wipe(); if (s.k === 'er') { push(s); redraw(); return; }
      if (SHAPE.test(s.k) && Math.hypot(s.p[2] - s.p[0], s.p[3] - s.p[1]) < 12) { if (s.k !== 'plane') return; const [a, b] = s.p; s.p = [a - 180, b - 180, a + 180, b + 180]; } /* 좌표평면은 콕 찍기만 해도 놓인다 */
      cx.save(); clip(cx); paint(cx, s, X, Y, geo.k); cx.restore(); push(s);
    }
    const B = (cls, name, fn, inner, o = {}) => h('button', Object.assign({ class: cls, title: name, 'aria-label': name, onclick: fn, html: inner }, o));
    function drawBar() {
      if (!bar) return; const foc = document.activeElement && bar.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : null; M.clear(bar);
      const pal = sheet && sheet.dark ? DARK : COLORS; if (!pal.some(([c]) => c === color)) color = pal[0][0]; const noCol = tool === 'er' || tool === 'hl';
      bar.append(h('span', { class: 'pn-g', role: 'group', 'aria-label': '도구' }, TOOLS.map(([k, t, d]) => B('pn-i' + (tool === k && !pass ? ' on' : ''), t, () => { tool = k; setPass(false); }, IC(d), { 'aria-pressed': tool === k ? 'true' : 'false' }))),
        h('span', { class: 'pn-g' + (noCol ? ' dim' : ''), role: 'group', 'aria-label': '색과 굵기' }, pal.map(([c, t]) => B('pn-c' + (color === c && !noCol ? ' on' : ''), t, () => { color = c; if (noCol) tool = 'pen'; setPass(false); }, '', { style: { background: c } })), WID.map(([w, t]) => B('pn-w' + (width === w ? ' on' : ''), t, () => { width = w; if (noCol) tool = 'pen'; setPass(false); }, '<i style="height:' + w * .8 + 'px"></i>'))),
        h('span', { class: 'pn-g', role: 'group', 'aria-label': '고치기' }, B('pn-t', '되돌리기 (Ctrl+Z)', undo, '되돌리기', { disabled: !list.length }), B('pn-t', '다시 하기 (Ctrl+Y)', redoF, '다시', { disabled: !redo.length }), B('pn-t', '모두 지우기', clear, '모두 지우기', { disabled: empty() }), B('pn-t', '판서를 그림 파일로 저장', png, '그림 저장', { disabled: empty() }),
          sheet ? null : B('pn-t' + (pass ? ' on' : ''), pass ? '다시 쓰기' : '펜을 잠시 내려놓고 활동 조작하기', () => setPass(!pass), pass ? '다시 쓰기' : '활동 조작'), sheet ? null : B('pn-t close', '판서 닫기 (P)', () => toggle(false), '닫기')));
      if (foc) { const b = [...bar.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === foc); if (b && !b.disabled) b.focus({ preventScroll: true }); }
    }
    const setPass = (v) => { pass = v; tp.classList.toggle('pass', v); drawBar(); };
    function png() {
      measure(); const c = document.createElement('canvas'), z = 2; let x0 = 0, y0 = 0, w = 1000, ht;
      const i = list.map((s) => s.k).lastIndexOf('clr'), l = list.slice(i + 1);
      if (sheet) ht = (geo.H - geo.oy) / geo.k; else { let b = 1e9, d = -1e9, a = 0, r = 1000; l.forEach((s) => { const ex = s.k === 'circle' ? Math.hypot(s.p[2] - s.p[0], s.p[3] - s.p[1]) : 0; for (let j = 0; j < s.p.length; j += 2) { a = Math.min(a, s.p[j] - ex); r = Math.max(r, s.p[j] + ex); b = Math.min(b, s.p[j + 1] - ex); d = Math.max(d, s.p[j + 1] + ex); } }); x0 = a - 20; w = r - a + 40; y0 = b - 30; ht = d - b + 60; }
      c.width = w * z; c.height = Math.min(16000, ht * z); const g = c.getContext('2d'), L = document.createElement('canvas'); L.width = c.width; L.height = c.height; const lg = L.getContext('2d');
      if (sheet) paper(g, c.width, c.height, sheet.bg); else { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } l.forEach((s) => paint(lg, s, (v) => (v - x0) * z, (v) => (v - y0) * z, z)); g.drawImage(L, 0, 0);
      const t = sheet ? '빈칠판' : (document.querySelector('.atitle') ? document.querySelector('.atitle').textContent : '판서'), d = new Date(), nm = '판서_' + t.replace(/[\\/:*?"<>|]/g, '').slice(0, 30) + '_' + (d.getMonth() + 1) + '월' + d.getDate() + '일.png';
      c.toBlob((b) => { const a = h('a', { href: URL.createObjectURL(b), download: nm }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); M.cheer(sheet ? '칠판을 그림으로 저장했어요' : '글씨를 그림으로 저장했어요', 'info'); }, 'image/png');
    }
    function build() {
      if (cv) return; cv = h('canvas', { class: 'pen-cv', 'aria-hidden': 'true' }); tp = h('canvas', { class: 'pen-cv top', 'aria-hidden': 'true' }); bar = h('div', { class: 'pen-bar', role: 'toolbar', 'aria-label': '판서 도구' }); cx = cv.getContext('2d'); tx = tp.getContext('2d');
      tp.addEventListener('pointerdown', down); tp.addEventListener('pointermove', move); tp.addEventListener('pointerup', up); tp.addEventListener('pointercancel', up); tp.addEventListener('lostpointercapture', up); document.body.append(cv, tp, bar);
      let rt = 0; const re = () => { clearTimeout(rt); rt = setTimeout(() => on && !cur && size(), 120); }; addEventListener('resize', re); new ResizeObserver(re).observe(document.getElementById('app'));
    }
    const load = () => { key = curKey(); list = key ? store.load(key) : []; redo = []; };
    function toggle(v) {
      v = v === undefined ? !on : v; if (v === on) return; on = v;
      if (on) { build(); load(); pass = false; tp.classList.remove('pass'); cv.hidden = tp.hidden = bar.hidden = false; document.body.classList.add('pen-on'); size(); drawBar(); }
      else { flush(); cv.hidden = tp.hidden = bar.hidden = true; document.body.classList.remove('pen-on'); mark(); }
    }
    /* 활동을 옮기면 그 활동의 판서로 바꾼다 */
    addEventListener('hashchange', () => { if (!on) return; flush(); cur = null; pid = null; const was = !!sheet; setTimeout(() => { if (!on) return; if (was && !sheet) { toggle(false); return; } load(); size(); drawBar(); }, 60); });
    addEventListener('pagehide', () => on && saveT && flush());
    document.addEventListener('keydown', (e) => { if (!on || !(e.ctrlKey || e.metaKey) || (e.target.closest && e.target.closest('input,textarea'))) return; const k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redoF(); } });
    return { toggle, clear, undo, refresh: () => { if (on && !cur) size(); }, redo: redoF, get on() { return on; }, get board() { return !!sheet; }, has: (id) => store.has('a-' + id), setSheet(s) { if (on) { flush(); } sheet = s; if (!s) { if (on) toggle(false); return; } if (on) { load(); size(); drawBar(); } else toggle(true); }, get count() { return list.length; } };
  })());

  /* 전에 쓴 판서가 있으면 활동 화면에 알려 준다 */
  function mark() { const m = document.querySelector('.unit .ameta'), id = location.hash.split('/')[2]; if (!m) return; const o = m.querySelector('.ink-b'); if (o) o.remove(); if (id && Pen.has(id) && !Pen.on) m.append(h('button', { class: 'btn sm ink-b', onclick: (e) => { e.currentTarget.remove(); Pen.toggle(true); } }, '지난 판서 보기')); }
  const pa = M.onAct; M.onAct = (act, main) => { pa && pa(act, main); mark(); };

  /* ---------- 빈 칠판 ---------- */
  const BGS = [['white', '흰 종이'], ['grid', '모눈종이'], ['plane', '좌표평면'], ['dark', '초록 칠판']];
  function paper(c, W, H, bg) {
    c.fillStyle = bg === 'dark' ? '#1f5b48' : '#fff'; c.fillRect(0, 0, W, H); if (bg === 'white' || bg === 'dark') return;
    const cell = W / 36; if (bg === 'grid') { c.strokeStyle = '#cfe4f5'; c.lineWidth = Math.max(1, W / 1400); c.beginPath(); for (let x = cell; x < W; x += cell) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = cell; y < H; y += cell) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); return; }
    const nx = 17, cx = W / 2, cy = H / 2, ny = Math.floor(H / 2 / cell); c.strokeStyle = '#d5e7f5'; c.lineWidth = Math.max(1, W / 1400); c.beginPath(); for (let i = -nx; i <= nx; i++) { c.moveTo(cx + i * cell, 0); c.lineTo(cx + i * cell, H); } for (let i = -ny; i <= ny; i++) { c.moveTo(0, cy + i * cell); c.lineTo(W, cy + i * cell); } c.stroke();
    c.strokeStyle = c.fillStyle = '#33485c'; c.lineWidth = Math.max(2, W / 600); c.beginPath(); c.moveTo(0, cy); c.lineTo(W, cy); c.moveTo(cx, 0); c.lineTo(cx, H); c.stroke(); const fs = cell * .42; c.font = '700 ' + fs + 'px NanumSquareRound, Pretendard, sans-serif'; c.textBaseline = 'top'; c.textAlign = 'center'; for (let i = -nx; i <= nx; i++) if (i) c.fillText(M.minus(i), cx + i * cell, cy + cell * .12); c.textAlign = 'right'; c.textBaseline = 'middle'; for (let i = -ny; i <= ny; i++) if (i && Math.abs(i * cell) < H / 2 - fs) c.fillText(M.minus(-i), cx - cell * .16, cy + i * cell); c.textBaseline = 'top'; c.fillText('O', cx - cell * .16, cy + cell * .12);
    c.font = 'italic 700 ' + fs * 1.4 + 'px Georgia, serif'; c.textBaseline = 'bottom'; c.fillText('x', W - cell * .3, cy - cell * .15); c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('y', cx + cell * .25, cell * .15);
  }
  M.pages = M.pages || {};
  M.pages.board = { title: '빈 칠판', badge: '수업 도구', mount(stage) {
    document.body.classList.add('board-mode');
    let st = LS.get('jm-board', null); if (!st || !Array.isArray(st.pages) || !st.pages.length) st = { cur: 0, n: 1, pages: [{ id: 1, bg: 'grid' }] }; st.cur = Math.min(st.cur || 0, st.pages.length - 1);
    const bgc = h('canvas', { 'aria-hidden': 'true' }), sheet = h('div', { class: 'board-sheet', role: 'img', 'aria-label': '빈 칠판. 펜이나 손가락으로 쓰는 곳' }, bgc), ctl = h('div', { class: 'board-ctl' }); stage.append(ctl, sheet);
    const P = () => st.pages[st.cur], save = () => LS.set('jm-board', st);
    const bgDraw = () => { const r = sheet.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); bgc.width = r.width * q; bgc.height = r.height * q; paper(bgc.getContext('2d'), bgc.width, bgc.height, P().bg); };
    const go = () => { save(); bgDraw(); Pen.setSheet({ el: sheet, key: 'board' + P().id, dark: P().bg === 'dark', bg: P().bg }); draw(); };
    const draw = () => M.clear(ctl).append(M.seg(BGS.map(([value, label]) => ({ value, label })), P().bg, (v) => { P().bg = v; go(); }),
      h('span', { class: 'board-pg' }, h('button', { class: 'btn sm', disabled: st.cur === 0, 'aria-label': '이전 쪽', onclick: () => { st.cur--; go(); } }, '◀'), h('b', { 'aria-live': 'polite' }, (st.cur + 1) + ' / ' + st.pages.length + '쪽'), h('button', { class: 'btn sm', disabled: st.cur === st.pages.length - 1, 'aria-label': '다음 쪽', onclick: () => { st.cur++; go(); } }, '▶'),
        h('button', { class: 'btn sm', disabled: st.pages.length >= 20, onclick: () => { st.n = (st.n || st.pages.length) + 1; st.pages.splice(st.cur + 1, 0, { id: st.n, bg: P().bg }); st.cur++; go(); } }, '새 쪽'),
        h('button', { class: 'btn sm', disabled: st.pages.length < 2, onclick: () => { if (!confirm('이 쪽을 지울까요? 쓴 글씨도 함께 지워져요.')) return; const p = P(); Pen.clear(); Pen.setSheet(null); LS.del('jm-ink-board' + p.id); const ix = LS.get('jm-ink', {}); delete ix['board' + p.id]; LS.set('jm-ink', ix); st.pages.splice(st.cur, 1); st.cur = Math.min(st.cur, st.pages.length - 1); go(); } }, '이 쪽 지우기')),
      h('a', { class: 'btn sm board-out', href: '#/', onclick: (e) => { if (history.length > 1 && M._from && M._from !== '#/board') { e.preventDefault(); location.hash = M._from; } } }, '칠판 나가기'));
    go(); const rs = () => { bgDraw(); Pen.refresh(); }; addEventListener('resize', rs); const ro = new ResizeObserver(rs); ro.observe(ctl); ro.observe(sheet); /* 글자 크기를 바꿔 칠판 자리가 움직일 때 */
    return () => { removeEventListener('resize', rs); ro.disconnect(); document.body.classList.remove('board-mode'); Pen.setSheet(null); };
  } };

  M.addCss('board', `
.pen-cv { position: absolute; left: 0; top: 0; z-index: 57; pointer-events: none; }
.pen-cv.top { z-index: 58; pointer-events: auto; touch-action: none; cursor: crosshair; }
.pen-cv.top.pass { pointer-events: none; }
body.board-mode .pen-cv { z-index: 2; } body.board-mode .pen-cv.top { z-index: 3; }
.pen-cv[hidden], .pen-bar[hidden] { display: none !important; }
body .pen-bar { position: fixed; top: auto; bottom: 14px; left: 50%; transform: translateX(-50%); z-index: 62; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 12px; width: max-content; max-width: 97vw; padding: 8px 12px; background: rgba(255,255,255,.98); border: 2px solid #9fcdec; border-radius: 22px; box-shadow: 0 12px 32px rgba(6,60,115,.3); color: #10243a; }
.pn-g { display: inline-flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: center; } .pn-g.dim .pn-c, .pn-g.dim .pn-w { opacity: .55; }
.pn-i { width: 42px; height: 40px; border: 0; border-radius: 12px; background: #eef7ff; color: #10243a; cursor: pointer; display: grid; place-items: center; } .pn-i:hover { background: #d5ebfd; } .pn-i.on { background: #0b74d1; color: #fff; }
body .pn-c { width: 32px; height: 32px; border: 2px solid #c4d9ea; border-radius: 50%; cursor: pointer; padding: 0; } body .pn-c.on { box-shadow: 0 0 0 3px #0b74d1; border-color: #fff; }
body .pn-w { width: 36px; height: 36px; border: 0; border-radius: 10px; background: #eef7ff; cursor: pointer; display: grid; place-items: center; padding: 0; } .pn-w i { display: block; width: 18px; border-radius: 9px; background: #10243a; } body .pn-w.on { background: #b9defb; }
body .pn-t { color: #10243a; padding: 9px 11px; font: inherit; font-size: .92rem; font-weight: 800; border: 0; border-radius: 12px; cursor: pointer; white-space: nowrap; } .pn-t:disabled { opacity: .4; cursor: default; } .pn-t.close { background: #10243a !important; color: #fff; }
.board-mode .foot, .board-mode .tp-head { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
body.board-mode .toolwrap, body.board-mode .toolwrap .main { max-width: none; padding: 0; margin: 0; } body.board-mode { overflow: hidden; -webkit-user-select: none; user-select: none; }
body.board-mode .stage { border: 0; border-image: none; background: transparent; box-shadow: none; padding: 8px 14px 0; margin: 0; min-height: 0; }
.board-ctl { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; margin-bottom: 8px; } .board-pg { display: inline-flex; gap: 6px; align-items: center; flex-wrap: wrap; } .board-pg b { background: #fff; border-radius: 99px; padding: 6px 14px; } .board-out { margin-left: auto; }
.board-sheet { height: calc(100vh - 142px); height: calc(100dvh - 142px); border-radius: 18px; overflow: hidden; box-shadow: 0 10px 30px rgba(6,60,115,.3); background: #fff; } .board-sheet canvas { display: block; width: 100%; height: 100%; }
@media (max-width: 1100px) { body.board-mode #visit { display: none; } }
@media (max-width: 700px) { .board-sheet { height: calc(100dvh - 330px); } body .pen-bar { bottom: 6px; padding: 6px 8px; gap: 5px 8px; border-radius: 16px; } .pn-i { width: 35px; height: 34px; } body .pn-c { width: 27px; height: 27px; } body .pn-w { width: 30px; height: 30px; } body .pn-t { padding: 6px 9px; font-size: .84rem; } }
@media print { .pen-bar, .pen-cv { display: none !important; } }
`);
})();
