/* 눈싸움: 선생님 화면(호스트) + 학생 휴대폰(조종기)
   - 놀이(st.mode): add 유리수·무리수 덧셈과 뺄셈, mul 유리수·무리수 곱셈, int 정수 덧셈(1학년), poly 동류항(2학년). 방 코드와 주소는 모두 같다.
   - 통신: PeerJS(WebRTC). 선생님 화면이 방을 열고, 휴대폰이 코드/QR로 들어온다.
   - 판정은 모두 선생님 화면에서 하고, 휴대폰은 받은 상태를 그린다. */
(function () {
  const { h } = M;
  const FW = 2400, FH = 900, ROW = [800, 100], CR = 34, BS = 256, CS = 420, KR = 22, SEND_MS = 66, STEP = 1 / 90;
  const PFX = 'jymath-snow-', TOP = 'jymathhh/snow1/';
  /* 직접 연결이 막힐 때 쓰는 공개 MQTT 중계 서버 (웹소켓, 보안 연결) */
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
  function mqtt(url, onMsg, onUp, onDown) {
    const enc = new TextEncoder(), dec = new TextDecoder();
    const str = (s) => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const vlen = (n) => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return o; };
    const packet = (type, body) => { const hd = [type, ...vlen(body.length)], out = new Uint8Array(hd.length + body.length); out.set(hd, 0); out.set(body, hd.length); return out; };
    let ws, buf = new Uint8Array(0), up = false, pid = 1, ping = 0, dead = false; const subs = [];
    try { ws = new WebSocket(url, ['mqtt']); } catch (e) { return null; }
    ws.binaryType = 'arraybuffer';
    const sendSub = (t) => { try { ws.send(packet(0x82, [(pid >> 8) & 255, pid & 255, ...str(t), 0])); } catch (e) {} pid = (pid % 65000) + 1; };
    const api = {
      get up() { return up; },
      sub(t) { subs.push(t); if (up) sendSub(t); },
      pub(t, m) { if (!up) return false; const pl = enc.encode(JSON.stringify(m)), tb = str(t), body = new Uint8Array(tb.length + pl.length); body.set(tb); body.set(pl, tb.length); try { ws.send(packet(0x30, body)); return true; } catch (e) { return false; } },
      close() { dead = true; up = false; clearInterval(ping); try { ws.send(new Uint8Array([0xe0, 0])); } catch (e) {} try { ws.close(); } catch (e) {} },
    };
    ws.onopen = () => { try { ws.send(packet(0x10, [...str('MQTT'), 4, 2, 0, 40, ...str('jm' + Math.random().toString(36).slice(2, 12))])); } catch (e) {} };
    ws.onmessage = (e) => {
      const d = new Uint8Array(e.data), nb = new Uint8Array(buf.length + d.length); nb.set(buf); nb.set(d, buf.length); buf = nb;
      while (buf.length >= 2) {
        let mul = 1, n = 0, i = 1, b;
        do { if (i >= buf.length) return; b = buf[i++]; n += (b & 127) * mul; mul *= 128; } while (b & 128);
        if (buf.length < i + n) return;
        const type = buf[0] >> 4, flags = buf[0] & 15, body = buf.subarray(i, i + n); buf = buf.slice(i + n);
        if (type === 2) {
          if (body[1] === 0) { up = true; subs.forEach(sendSub); ping = setInterval(() => { try { ws.send(new Uint8Array([0xc0, 0])); } catch (x) {} }, 25000); onUp && onUp(api); }
          else api.close();
        } else if (type === 3) {
          const tl = (body[0] << 8) | body[1], topic = dec.decode(body.subarray(2, 2 + tl)); let p = 2 + tl; if ((flags >> 1) & 3) p += 2;
          let m; try { m = JSON.parse(dec.decode(body.subarray(p))); } catch (x) { continue; }
          try { onMsg(topic, m); } catch (x) { console.error(x); }
        }
      }
    };
    ws.onclose = ws.onerror = () => { if (dead) return; dead = true; up = false; clearInterval(ping); onDown && onDown(); };
    return api;
  }
  M.mqtt = mqtt; M.BROKERS = BROKERS;
  const TEAM = [
    { name: '파랑 팀', c: '#2f6fed', d: '#16409e', l: '#a8c6ff' },
    { name: '주황 팀', c: '#f07a26', d: '#a84a12', l: '#ffc996' },
  ];
  const FAM = {
    1: { name: '유리수', c: '#ffffff', m: '#e4ecf6', d: '#8394ab', ink: '#1e2b3b' },
    2: { name: '√2 동류항', c: '#ff8a8a', m: '#e5383b', d: '#7a0f12', ink: '#ffffff' },
    3: { name: '√3 동류항', c: '#fff0a6', m: '#f5c518', d: '#94700a', ink: '#3a2a00' },
    5: { name: '√5 동류항', c: '#9ff0b4', m: '#2fb65a', d: '#0d5523', ink: '#ffffff' },
    7: { name: '√7 동류항', c: '#d6b8ff', m: '#8d4fd8', d: '#3b1772', ink: '#ffffff' },
    /* 정수 눈싸움: 양수는 따뜻한 색, 음수는 차가운 색 */
    10: { name: '양의 정수', c: '#ffc2b4', m: '#e8463c', d: '#86150f', ink: '#ffffff' },
    11: { name: '음의 정수', c: '#aeeef5', m: '#128fa6', d: '#07414f', ink: '#ffffff' },
    /* 동류항 눈싸움: 문자 부분마다 색과 무늬가 다름 */
    21: { name: 'x 동류항', html: '<i>x</i>', c: '#ffb7d3', m: '#dc3f7c', d: '#7a1240', ink: '#ffffff' },
    22: { name: 'y 동류항', html: '<i>y</i>', c: '#9ff0b4', m: '#239a4b', d: '#0b4a1f', ink: '#ffffff' },
    23: { name: 'x² 동류항', html: '<i>x</i><sup>2</sup>', c: '#d6b8ff', m: '#8247cf', d: '#371568', ink: '#ffffff' },
    24: { name: 'xy 동류항', html: '<i>xy</i>', c: '#fff0a6', m: '#f5c518', d: '#94700a', ink: '#3a2a00' },
    25: { name: 'y² 동류항', html: '<i>y</i><sup>2</sup>', c: '#a9e6f7', m: '#1583a8', d: '#073f55', ink: '#ffffff' },
  };
  const LETS = { 21: ['x', ''], 22: ['y', ''], 23: ['x', '2'], 24: ['xy', ''], 25: ['y', '2'] };
  /* 부호까지 살핀 눈의 종류(정수는 f = 10이고 p에 부호가 있음) */
  const fk = (f, p) => (f === 10 && p < 0 ? 11 : f), famOf = (f, p) => FAM[fk(f, p)];
  const colOf = (f, p) => { const F = famOf(f, p); return F.m === '#e4ecf6' ? '#ffffff' : F.c; };
  /* [근호 안의 수(1이면 유리수), 계수 분자, 계수 분모] */
  const NUMS = [[1, 2, 3], [1, 2, 1], [1, 4, 1], [2, 1, 2], [2, 1, 1], [2, 2, 1], [3, 1, 2], [3, 1, 1], [3, 2, 1], [5, 1, 2], [5, 1, 1], [5, 2, 1], [7, 1, 2], [7, 1, 1], [7, 2, 1]];
  /* 정수: 두 팀은 부호만 서로 반대인 카드 15장(30장의 합은 0). 단항식: 문자 부분 다섯 가지 × 계수 1, 2, 3 */
  const INTS = [1, 2, 3, 4, 5, -1, -2, -3, -4, -5, 1, 2, 3, -1, -2];
  const POLY = [21, 22, 23, 24, 25].flatMap((f) => [1, 2, 3].map((c) => [f, c, 1]));
  const numOf = (mode, id) => (mode === 'int' ? [10, (id < 15 ? 1 : -1) * INTS[id % 15], 1] : mode === 'poly' ? POLY[id % 15] : NUMS[id % 15]);
  const PLAY = {
    add: { act: 'u1a11', title: '유리수·무리수 눈싸움' },
    mul: { act: 'u1a11', title: '유리수·무리수 눈싸움' },
    int: { act: 'g1u2a21', title: '정수 눈싸움', rule: '부딪히면 두 수를 더해요. 합은 절댓값이 큰 눈이 가던 쪽으로 가고, 0이 되면 사라져요.' },
    poly: { act: 'g2u2a21', title: '동류항 눈싸움', rule: '문자와 차수가 같은 눈끼리만 계산해요. 우리 편끼리는 더하고, 상대 눈과는 빼요.' },
  };
  const playOf = (mode) => PLAY[mode] || PLAY.add;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const val = (f, p, q) => (f >= 10 ? Math.abs(p) / q : p / q * Math.sqrt(f)); /* 크기: 정수는 절댓값, 단항식은 계수 */
  const RMAX = 170, radOf = (f, p, q) => Math.min(f === 10 ? 240 : RMAX, (f > 20 ? 30 : f === 10 ? 17 : KR) * val(f, p, q));
  const coefHTML = (f, p, q) => q === 1 ? (f > 1 && p === 1 ? '' : String(p)) : M.fr(p, q);
  const sgn = (p) => (p < 0 ? '−' : '+');
  const numHTML = (f, p, q) => f === 10 ? '<span class="snow-num"><b>' + sgn(p) + '</b>' + Math.abs(p) + '</span>' : f > 20 ? '<span class="snow-num">' + (p === 1 ? '' : p) + FAM[f].html + '</span>' : f === 1 ? coefHTML(f, p, q) : M.r(f, coefHTML(f, p, q));
  const numTxt = (f, p, q) => { if (f === 10) return sgn(p) + Math.abs(p); if (f > 20) return (p === 1 ? '' : p) + LETS[f][0] + (LETS[f][1] ? '²' : ''); const co = q === 1 ? (f > 1 && p === 1 ? '' : String(p)) : p + '/' + q; return f === 1 ? co : co + '√' + f; };
  const chipCss = (f, p) => { const F = famOf(f, p); return `background: radial-gradient(circle at 32% 28%, #fff 0, ${F.c} 22%, ${F.m} 62%, ${F.d} 100%); color: ${F.ink}; box-shadow: 0 3px 0 ${F.d}, 0 5px 10px rgba(0,0,0,.25);`; };
  const chip = (f, p, q, big) => h('span', { class: 'snow-chip' + (big ? ' big' : ''), style: chipCss(f, p), html: numHTML(f, p, q), title: numTxt(f, p, q) });
  const fmtT = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const now = () => performance.now() / 1000;
  /* 가벼운 모드이거나 기기 설정이 움직임 줄이기이면 조각과 느린 화면을 끔 */
  const RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const calm = () => RM.matches || document.body.classList.contains('lite');

  /* ---------- 캔버스에 수 쓰기 (분수 계수, 근호) ---------- */
  const FONT = (s) => `800 ${s}px Pretendard, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif`;
  const FONTV = (s) => `italic 700 ${s}px Georgia, 'Times New Roman', serif`;
  function tokW(g, t, S) {
    if (typeof t === 'string') { g.font = FONT(S); return g.measureText(t).width + S * 0.16; }
    const [f, p, q] = t; let w = 0;
    if (f === 10) { g.font = FONT(S); return S * 0.68 + g.measureText(String(Math.abs(p))).width; }
    if (f > 20) { const [l, e] = LETS[f]; if (p !== 1) { g.font = FONT(S); w += g.measureText(String(p)).width + S * 0.05; } g.font = FONTV(S * 1.12); w += g.measureText(l).width; if (e) { g.font = FONT(S * 0.6); w += g.measureText(e).width + S * 0.08; } return w; }
    if (q !== 1) { g.font = FONT(S * 0.62); w += Math.max(g.measureText(String(p)).width, g.measureText(String(q)).width) + S * 0.26; }
    else if (f === 1 || p !== 1) { g.font = FONT(S); w += g.measureText(String(p)).width + (f > 1 ? S * 0.04 : 0); }
    if (f > 1) { g.font = FONT(S * 0.94); w += S * 0.5 + g.measureText(String(f)).width + S * 0.08; }
    return w;
  }
  function tokDraw(g, t, x, cy, S, line) {
    const txt = (s, px, py, size) => { g.font = FONT(size); if (line) { g.lineWidth = line; g.strokeText(s, px, py); } else g.fillText(s, px, py); };
    const path = (pts, lw) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.lineWidth = lw + (line || 0); g.stroke(); };
    g.textBaseline = 'middle'; g.textAlign = 'left';
    if (typeof t === 'string') { txt(t, x + S * 0.08, cy, S); return; }
    const [f, p, q] = t; let cx = x;
    if (f === 10) {
      /* 부호는 굵은 선으로 크게 */
      const m = cx + S * 0.3, a = S * 0.25 + (line || 0) / 2, y = cy - S * 0.02; g.lineCap = 'butt';
      path([[m - a, y], [m + a, y]], S * 0.18); if (p > 0) path([[m, y - a], [m, y + a]], S * 0.18);
      g.lineCap = 'round'; txt(String(Math.abs(p)), cx + S * 0.64, cy, S); return;
    }
    if (f > 20) {
      const [l, e] = LETS[f], put = (s, yy, font) => { g.font = font; if (line) { g.lineWidth = line; g.strokeText(s, cx, yy); } else g.fillText(s, cx, yy); cx += g.measureText(s).width; };
      if (p !== 1) { put(String(p), cy, FONT(S)); cx += S * 0.05; }
      put(l, cy - S * 0.03, FONTV(S * 1.12)); if (e) { cx += S * 0.06; put(e, cy - S * 0.36, FONT(S * 0.6)); } return;
    }
    if (q !== 1) {
      const s2 = S * 0.62; g.font = FONT(s2);
      const fw = Math.max(g.measureText(String(p)).width, g.measureText(String(q)).width) + S * 0.1;
      g.textAlign = 'center';
      txt(String(p), cx + S * 0.05 + fw / 2, cy - S * 0.37, s2); txt(String(q), cx + S * 0.05 + fw / 2, cy + S * 0.4, s2);
      g.textAlign = 'left';
      path([[cx + S * 0.05, cy + S * 0.02], [cx + S * 0.05 + fw, cy + S * 0.02]], S * 0.07);
      cx += fw + S * 0.26;
    } else if (f === 1 || p !== 1) { txt(String(p), cx, cy, S); g.font = FONT(S); cx += g.measureText(String(p)).width + (f > 1 ? S * 0.04 : 0); }
    if (f > 1) {
      g.font = FONT(S * 0.94); const wr = g.measureText(String(f)).width;
      g.lineJoin = 'round'; g.lineCap = 'round';
      path([[cx, cy + S * 0.06], [cx + S * 0.1, cy - S * 0.02], [cx + S * 0.24, cy + S * 0.42], [cx + S * 0.44, cy - S * 0.5], [cx + S * 0.56 + wr, cy - S * 0.5]], S * 0.08);
      txt(String(f), cx + S * 0.5, cy + S * 0.04, S * 0.94);
    }
  }
  /* toks: 문자열 또는 [f,p,q]. cols: 토큰별 색. 가운데 정렬 */
  function drawExpr(g, toks, cx, cy, S, cols, outline = 'rgba(12,20,34,.9)', ow = 0.22) {
    const ws = toks.map((t) => tokW(g, t, S)), tot = ws.reduce((a, b) => a + b, 0);
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    if (outline) { g.strokeStyle = outline; let x = cx - tot / 2; toks.forEach((t, i) => { tokDraw(g, t, x, cy, S, S * ow); x += ws[i]; }); }
    let x = cx - tot / 2;
    toks.forEach((t, i) => { const c = Array.isArray(cols) ? cols[i] : cols; g.fillStyle = g.strokeStyle = c; tokDraw(g, t, x, cy, S, 0); x += ws[i]; });
    g.restore(); return tot;
  }

  /* ---------- 눈덩이 그림: 빛 받는 구(고정) + 굴러가는 눈 결(회전) + 반사광(고정) ---------- */
  const BUCK = [16, 32, 64, 128, 256], spr = new Map();
  let PAT = false;
  M.snowPat = (v) => { PAT = !!v; };
  const mkC = (B) => { const c = document.createElement('canvas'); c.width = c.height = 2 * B + 4; return [c, c.getContext('2d'), B + 2]; };
  function ballParts(f, rp) {
    const B = BUCK.find((b) => b >= rp) || 256, pat = f > 20 || (PAT && f !== 1 && f !== 10), key = f + ':' + B + (pat ? ':p' : '');
    let s = spr.get(key); if (s) return s;
    const F = FAM[f];
    const [base, g, o] = mkC(B);
    const gr = g.createRadialGradient(o - B * 0.36, o - B * 0.4, B * 0.05, o + B * 0.08, o + B * 0.1, B * 1.04);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.16, F.c); gr.addColorStop(0.6, F.m); gr.addColorStop(0.92, F.d); gr.addColorStop(1, F.d);
    g.fillStyle = gr; g.beginPath(); g.arc(o, o, B, 0, 7); g.fill();
    /* 아래쪽 반사광: 눈밭에서 튀어 오른 빛 */
    const rb = g.createRadialGradient(o + B * 0.3, o + B * 0.75, 0, o + B * 0.3, o + B * 0.75, B * 0.7);
    rb.addColorStop(0, 'rgba(225,238,255,.45)'); rb.addColorStop(1, 'rgba(225,238,255,0)');
    g.save(); g.beginPath(); g.arc(o, o, B, 0, 7); g.clip(); g.fillStyle = rb; g.fillRect(0, 0, 2 * o, 2 * o); g.restore();
    /* 색약 배려 무늬: √2 빗금, √3 점, √5 격자, √7 동심원 */
    if (pat) {
      g.save(); g.beginPath(); g.arc(o, o, B * 0.97, 0, 7); g.clip();
      const lw = Math.max(1.2, B * 0.11); g.lineWidth = lw; g.strokeStyle = f > 20 ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.55)'; g.fillStyle = f > 20 ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.6)';
      const st2 = B * 0.42;
      if (f === 21 || f === 11) { for (let k = -B; k <= B; k += st2) { g.beginPath(); if (f === 21) { g.moveTo(o + k, o - B); g.lineTo(o + k, o + B); } else { g.moveTo(o - B, o + k); g.lineTo(o + B, o + k); } g.stroke(); } }
      else if (f === 2 || f === 22) { for (let k = -2 * B; k < 2 * B; k += st2) { g.beginPath(); g.moveTo(o + k - B, o - B); g.lineTo(o + k + B, o + B); g.stroke(); } }
      else if (f === 3 || f === 24) { for (let yy = -B; yy <= B; yy += st2) for (let xx = -B; xx <= B; xx += st2) { g.beginPath(); g.arc(o + xx + (Math.round(yy / st2) % 2 ? st2 / 2 : 0), o + yy, lw * 0.75, 0, 7); g.fill(); } }
      else if (f === 5 || f === 23) { for (let k = -B; k <= B; k += st2) { g.beginPath(); g.moveTo(o + k, o - B); g.lineTo(o + k, o + B); g.moveTo(o - B, o + k); g.lineTo(o + B, o + k); g.stroke(); } }
      else if (f === 7 || f === 25) { for (let rr = st2 * 0.6; rr < B; rr += st2 * 0.8) { g.beginPath(); g.arc(o, o, rr, 0, 7); g.stroke(); } }
      g.restore();
    }
    let speck = spr.get('sp:' + B);
    if (!speck) {
      const [c2, g2, o2] = mkC(B); const R = seeded(B * 7 + 3), n = Math.min(70, B * 1.6) | 0;
      for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * B * 0.84, rr = Math.max(0.8, B * (0.03 + R() * 0.07)); g2.fillStyle = R() < 0.62 ? 'rgba(255,255,255,.42)' : 'rgba(20,30,50,.12)'; g2.beginPath(); g2.arc(o2 + Math.cos(a) * d, o2 + Math.sin(a) * d, rr, 0, 7); g2.fill(); }
      /* 눈덩이 이음매: 손으로 뭉친 자국 */
      g2.strokeStyle = 'rgba(255,255,255,.35)'; g2.lineWidth = Math.max(1, B * 0.05); g2.beginPath(); g2.arc(o2, o2 - B * 0.1, B * 0.7, 0.4, 2.6); g2.stroke();
      speck = c2; spr.set('sp:' + B, c2);
    }
    let hi = spr.get('hi:' + B);
    if (!hi) {
      const [c3, g3, o3] = mkC(B);
      const sp = g3.createRadialGradient(o3 - B * 0.38, o3 - B * 0.44, 0, o3 - B * 0.38, o3 - B * 0.44, B * 0.42);
      sp.addColorStop(0, 'rgba(255,255,255,.95)'); sp.addColorStop(0.35, 'rgba(255,255,255,.45)'); sp.addColorStop(1, 'rgba(255,255,255,0)');
      g3.fillStyle = sp; g3.beginPath(); g3.arc(o3, o3, B, 0, 7); g3.fill();
      g3.strokeStyle = 'rgba(255,255,255,.5)'; g3.lineWidth = Math.max(1, B * 0.06); g3.beginPath(); g3.arc(o3, o3, B * 0.88, 0.2, 1.5); g3.stroke();
      g3.strokeStyle = 'rgba(25,40,70,.38)'; g3.lineWidth = Math.max(1, B * 0.045); g3.beginPath(); g3.arc(o3, o3, B - g3.lineWidth / 2, 0, 7); g3.stroke();
      hi = c3; spr.set('hi:' + B, c3);
    }
    s = { B, base, speck, hi }; spr.set(key, s); return s;
  }
  function labelSprite(f, p, q, rp) {
    const B = BUCK.find((b) => b >= rp) || 256, key = 'lb:' + f + ':' + p + ':' + q + ':' + B;
    let c = spr.get(key); if (c) return [c, B];
    if (spr.size > 700) spr.clear();
    const [c2, g, o] = mkC(B); let S = B * (f >= 10 ? 1.02 : 0.62); const F = famOf(f, p), wm = B * (f >= 10 ? 1.72 : 1.6), w = tokW(g, [f, p, q], S); if (w > wm) S *= wm / w;
    drawExpr(g, [[f, p, q]], o, o, S, F.ink, F.ink !== '#ffffff' ? 'rgba(255,255,255,.6)' : f >= 10 ? F.d : 'rgba(0,0,0,.38)', 0.16);
    spr.set(key, c2); return [c2, B];
  }
  let flakeSpr = null;
  function flakeSprite() {
    if (flakeSpr) return flakeSpr;
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); flakeSpr = c; return c;
  }
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { [...spr.keys()].filter((k) => k.startsWith('lb:')).forEach((k) => spr.delete(k)); M._snowCharGen = (M._snowCharGen || 0) + 1; });
  /* 눈 부스러기, 반짝임, 발자국, 몸에 묻은 눈: 한 번만 그려 두고 찍어 쓴다 */
  function bit(kind, col) {
    const key = 'bit:' + kind + (col || ''); let c = spr.get(key); if (c) return c;
    const n = kind === 'splat' ? 96 : kind === 'foot' ? 40 : 28; c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), o = n / 2;
    if (kind === 'crumb') {
      const gr = g.createRadialGradient(o - 4, o - 5, 1, o, o, 12); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, col); gr.addColorStop(1, rgba(col, 0.75));
      g.fillStyle = gr; g.beginPath(); [[0, 11], [0.9, 9], [1.7, 12], [2.7, 9.5], [3.6, 12], [4.5, 9], [5.4, 11.5]].forEach(([a, r], i) => { const x = o + Math.cos(a) * r, y = o + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill();
    } else if (kind === 'star') {
      const gl = g.createRadialGradient(o, o, 0, o, o, o); gl.addColorStop(0, 'rgba(255,250,215,.95)'); gl.addColorStop(0.35, 'rgba(255,232,140,.35)'); gl.addColorStop(1, 'rgba(255,232,140,0)'); g.fillStyle = gl; g.fillRect(0, 0, n, n);
      g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 3 : 13; g.lineTo(o + Math.cos(a) * r, o + Math.sin(a) * r); } g.closePath(); g.fill();
    } else if (kind === 'foot') {
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(o + 2, o + 2, 17, 8, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(112,142,186,.75)'; g.beginPath(); g.ellipse(o, o, 16, 7, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(66,96,145,.5)'; g.beginPath(); g.ellipse(o - 2, o - 1.6, 12, 4, 0, 0, 7); g.fill();
    } else {
      const R = seeded(29);
      for (let i = 0; i < 15; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 33, r = 4 + R() * 9, x = o + Math.cos(a) * d, y = o + Math.sin(a) * d * 0.9; g.fillStyle = 'rgba(70,95,135,.3)'; g.beginPath(); g.arc(x + 1.6, y + 2, r, 0, 7); g.fill(); g.fillStyle = i % 4 === 0 ? col : '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    }
    spr.set(key, c); return c;
  }
  let shSpr = null;
  function shadowSprite() {
    if (shSpr) return shSpr;
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(30,55,95,.6)'); gr.addColorStop(0.55, 'rgba(30,55,95,.32)'); gr.addColorStop(1, 'rgba(30,55,95,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); shSpr = c; return c;
  }
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  /* ---------- 원근 투영: 필드 좌표 → 화면 ---------- */
  function proj(W, H, flip) {
    const kx = W * 0.86 / FW;
    return (x, y) => {
      if (flip) { x = FW - x; y = FH - y; }
      const t = y / FH, s = 0.52 + 0.48 * t;
      return [W / 2 + (x - FW / 2) * s * kx, H * (0.165 + 0.725 * t * (0.72 + 0.28 * t)), s * kx];
    };
  }
  /* 시드 고정 난수(배경이 매번 같게) */
  const seeded = (sd) => () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };

  function drawField(W, H, flip) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const P = proj(W, H, false), R = seeded(7);
    const E = (x, y, hh) => { const [a, b, k] = P(x, y); return [a, b - hh * k]; };
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = fill; g.fill(); };
    const hz = H * 0.165;
    /* 하늘 */
    const sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#4d74b4'); sky.addColorStop(1, '#cfe0f3');
    g.fillStyle = sky; g.fillRect(0, 0, W, hz + 2);
    /* 왼쪽 위의 해무리 */
    const glow = g.createRadialGradient(W * 0.1, 0, 0, W * 0.1, 0, W * 0.34); glow.addColorStop(0, 'rgba(255,246,214,.85)'); glow.addColorStop(0.3, 'rgba(255,238,200,.32)'); glow.addColorStop(1, 'rgba(255,238,200,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W * 0.5, hz + 2);
    /* 먼 산 세 겹: 멀수록 옅게. 왼쪽 비탈은 밝고 오른쪽 비탈은 어둡다 */
    [['#c3d3e9', '#b3c6e0', 0.98, 5, 0.075, 0.5], ['#a3b9d9', '#8ea7cb', 0.8, 3, 0.06, 0.7], ['#8199bf', '#6d87b0', 0.5, 11, 0.045, 0.85]].forEach(([lit, dk, hk, sd, step, sn]) => {
      const r2 = seeded(sd); let x = -W * 0.03;
      while (x < W * 1.03) {
        const w = W * (step + r2() * step), hh = H * 0.11 * hk * (0.55 + r2() * 0.45), px = x + w * (0.4 + r2() * 0.2), py = hz - hh, l = x - w * 0.35, r = x + w * 1.35;
        poly([[px, py], [l, hz + 2], [r, hz + 2]], lit); poly([[px, py], [px + w * 0.06, py + hh * 0.5], [px - w * 0.05, hz + 2], [r, hz + 2]], dk);
        g.save(); g.globalAlpha = sn; poly([[px, py], [px - (px - l) * 0.34, py + hh * 0.34], [px - w * 0.08, py + hh * 0.26], [px, py + hh * 0.4], [px + w * 0.03, py + hh * 0.24]], '#ffffff'); poly([[px, py], [px + w * 0.03, py + hh * 0.24], [px + w * 0.12, py + hh * 0.38], [px + (r - px) * 0.32, py + hh * 0.32]], '#dbe6f5'); g.restore();
        x += w * 0.8;
      }
    });
    /* 산 아래 안개와 먼 숲 */
    const mist = g.createLinearGradient(0, hz - H * 0.05, 0, hz); mist.addColorStop(0, 'rgba(226,237,250,0)'); mist.addColorStop(1, 'rgba(226,237,250,.85)'); g.fillStyle = mist; g.fillRect(0, hz - H * 0.05, W, H * 0.052);
    const rf = seeded(17); for (let x = -4; x < W; x += W * (0.006 + rf() * 0.007)) { const th = H * (0.016 + rf() * 0.02), tw = th * 0.36; poly([[x, hz - th], [x - tw, hz + 2], [x + tw, hz + 2]], '#7f9dbb'); poly([[x, hz - th], [x - tw * 0.6, hz - th * 0.35], [x + tw * 0.1, hz - th * 0.42]], '#e6eff9'); }
    /* 필드 밖 눈밭 */
    const out = g.createLinearGradient(0, hz, 0, H); out.addColorStop(0, '#dfe9f5'); out.addColorStop(1, '#f7fbff');
    g.fillStyle = out; g.fillRect(0, hz, W, H - hz);
    /* 필드 바닥 */
    const corners = [P(0, 0), P(FW, 0), P(FW, FH), P(0, FH)];
    const fg = g.createLinearGradient(0, corners[0][1], 0, corners[2][1]); fg.addColorStop(0, '#e2ecf7'); fg.addColorStop(1, '#ffffff');
    poly(corners, fg);
    for (let i = 0; i < 170; i++) { const [a, b, k] = P(R() * FW, R() * FH); g.fillStyle = R() < 0.5 ? 'rgba(120,150,190,.07)' : 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(a, b, (10 + R() * 40) * k, (4 + R() * 10) * k, 0, 0, 7); g.fill(); }
    /* 바닥 원근선(눈 결): 깊이감 */
    g.save(); g.strokeStyle = 'rgba(120,150,195,.10)'; g.lineWidth = Math.max(1, W * 0.0011);
    for (let x = 0; x <= FW; x += 240) { g.beginPath(); g.moveTo(...P(x, 0).slice(0, 2)); g.lineTo(...P(x, FH).slice(0, 2)); g.stroke(); }
    for (let i = 1; i < 9; i++) { const y = FH * i / 9; g.beginPath(); g.moveTo(...P(0, y).slice(0, 2)); g.lineTo(...P(FW, y).slice(0, 2)); g.stroke(); }
    g.restore();
    /* 벽 밑 그늘(AO) */
    for (let i = 0; i < 6; i++) {
      const w = 10 + i * 12, a = 0.05;
      poly([P(0, 0), P(w, 0), P(w, FH), P(0, FH)], `rgba(70,100,145,${a})`);
      poly([P(FW - w, 0), P(FW, 0), P(FW, FH), P(FW - w, FH)], `rgba(70,100,145,${a})`);
      poly([P(0, 0), P(FW, 0), P(FW, w), P(0, w)], `rgba(70,100,145,${a})`);
    }
    /* 햇빛: 왼쪽 위에서 비스듬히 */
    const sun = g.createLinearGradient(0, hz, W, H); sun.addColorStop(0, 'rgba(241,249,255,.22)'); sun.addColorStop(0.5, 'rgba(255,255,255,0)'); sun.addColorStop(1, 'rgba(60,90,140,.10)');
    poly(corners, sun);
    /* 팀 구역 */
    const zone = (y0, y1, T) => { poly([P(0, y0), P(FW, y0), P(FW, y1), P(0, y1)], T.c + '22'); g.strokeStyle = T.c + '66'; g.lineWidth = 2; g.beginPath(); const [a1, b1] = P(0, y0 > FH / 2 ? y0 : y1), [a2, b2] = P(FW, y0 > FH / 2 ? y0 : y1); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke(); };
    zone(FH - 190, FH, TEAM[flip ? 1 : 0]); zone(0, 190, TEAM[flip ? 0 : 1]);
    /* 가운데 선 */
    g.save(); g.setLineDash([W * 0.012, W * 0.01]); g.strokeStyle = 'rgba(110,140,185,.55)'; g.lineWidth = Math.max(2, W * 0.002);
    g.beginPath(); g.moveTo(...P(0, FH / 2)); g.lineTo(...P(FW, FH / 2).slice(0, 2)); g.stroke(); g.restore();
    /* 눈 벽: 먼 벽 → 양옆 벽 → 가까운 벽 */
    const WT = 50, WH = 50;
    const face = (pts, c1, c2, y0, y1) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, c1); gr.addColorStop(1, c2); poly(pts, gr); };
    face([E(-WT, -WT, WH), E(FW + WT, -WT, WH), E(FW + WT, 0, WH), E(-WT, 0, WH)], '#ffffff', '#f1f6fc', E(0, -WT, WH)[1], E(0, 0, WH)[1]);
    face([E(-WT, 0, WH), E(FW + WT, 0, WH), P(FW + WT, 0), P(-WT, 0)], '#d3e0ee', '#b9cbe0', E(0, 0, WH)[1], P(0, 0)[1]);
    face([E(0, -WT, WH), E(0, FH + WT, WH), P(0, FH + WT), P(0, -WT)], '#c6d6e9', '#dbe6f2', 0, H);
    face([E(FW, -WT, WH), E(FW, FH + WT, WH), P(FW, FH + WT), P(FW, -WT)], '#c6d6e9', '#dbe6f2', 0, H);
    face([E(-WT, -WT, WH), E(0, -WT, WH), E(0, FH + WT, WH), E(-WT, FH + WT, WH)], '#ffffff', '#eef4fb', 0, H);
    face([E(FW, -WT, WH), E(FW + WT, -WT, WH), E(FW + WT, FH + WT, WH), E(FW, FH + WT, WH)], '#ffffff', '#eef4fb', 0, H);
    face([E(-WT, FH, WH), E(FW + WT, FH, WH), E(FW + WT, FH + WT, WH), E(-WT, FH + WT, WH)], '#ffffff', '#f3f7fc', E(0, FH, WH)[1], E(0, FH + WT, WH)[1]);
    face([E(-WT, FH + WT, WH), E(FW + WT, FH + WT, WH), P(FW + WT, FH + WT), P(-WT, FH + WT)], '#c3d3e6', '#9fb4cf', E(0, FH + WT, WH)[1], P(0, FH + WT)[1]);
    /* 눈 쌓인 나무 울타리: 양옆 */
    const fence = (x) => {
      const n = 13, top = 74;
      for (let i = 0; i < n; i++) {
        const y0 = -30 + i * 82, y1 = y0 + 82;
        [30, 56].forEach((hh) => { poly([E(x, y0, hh + 7), E(x, y1, hh + 7), E(x, y1, hh - 5), E(x, y0, hh - 5)], '#8a6749'); poly([E(x, y0, hh + 13), E(x, y1, hh + 13), E(x, y1, hh + 5), E(x, y0, hh + 5)], '#f8fbff'); });
        const [a, b, k] = P(x, y0), w = 15 * k, t = top * k;
        g.fillStyle = 'rgba(60,90,130,.18)'; g.beginPath(); g.ellipse(a + w * 1.6, b + w * 0.2, w * 2.2, w * 0.5, 0, 0, 7); g.fill();
        const pg = g.createLinearGradient(a - w / 2, 0, a + w / 2, 0); pg.addColorStop(0, '#b98f67'); pg.addColorStop(1, '#6a4a32'); g.fillStyle = pg; g.fillRect(a - w / 2, b - t, w, t);
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(a, b - t, w * 0.85, w * 0.5, 0, 0, 7); g.fill();
      }
    };
    fence(-WT - 62); fence(FW + WT + 62);
    /* 소나무: 필드 바깥 양옆, 먼 곳부터 */
    const tree = (x, y, sz) => {
      const [a, b, k] = P(x, y), u = sz * k;
      g.fillStyle = 'rgba(60,90,130,.16)'; g.beginPath(); g.ellipse(a + u * 0.3, b, u * 0.9, u * 0.25, 0, 0, 7); g.fill();
      g.fillStyle = '#6b4a2f'; g.fillRect(a - u * 0.09, b - u * 0.45, u * 0.18, u * 0.45);
      for (let i = 0; i < 3; i++) {
        const tw = u * (0.85 - i * 0.2), ty = b - u * (0.35 + i * 0.55), th = u * 0.9;
        poly([[a, ty - th], [a - tw, ty], [a + tw, ty]], i % 2 ? '#2f6b52' : '#285c47');
        poly([[a, ty - th], [a - tw * 0.32, ty - th * 0.62], [a + tw * 0.12, ty - th * 0.7], [a + tw * 0.4, ty - th * 0.58]], '#f4f9ff');
        poly([[a, ty - th], [a + tw * 0.08, ty], [a + tw, ty]], 'rgba(6,26,40,.2)'); poly([[a - tw * 0.3, ty - th * 0.5], [a - tw, ty], [a - tw * 0.55, ty]], 'rgba(255,255,255,.55)');
      }
    };
    const trees = [];
    for (let i = 0; i < 16; i++) { const y = -40 + i * 62 + R() * 30; trees.push([-WT - 150 - R() * 330, y, 105 + R() * 75], [FW + WT + 150 + R() * 330, y, 105 + R() * 75]); }
    trees.sort((a, b) => a[1] - b[1]).forEach((t) => tree(...t));
    /* 아래 띠(체력 막대 자리) */
    const band = g.createLinearGradient(0, H * 0.925, 0, H); band.addColorStop(0, 'rgba(20,34,58,0)'); band.addColorStop(1, 'rgba(20,34,58,.35)');
    g.fillStyle = band; g.fillRect(0, H * 0.925, W, H * 0.075);
    /* 가장자리 어둡게: 매 프레임 칠하지 않도록 배경에 함께 그려 둠 */
    const vig = g.createRadialGradient(W / 2, H * 0.56, W * 0.32, W / 2, H * 0.56, W * 0.78); vig.addColorStop(0, 'rgba(10,20,45,0)'); vig.addColorStop(1, 'rgba(10,20,45,.34)'); g.fillStyle = vig; g.fillRect(0, 0, W, H);
    return c;
  }

  /* ---------- 캐릭터 (입체: 털모자, 패딩, 목도리, 수 배지) ---------- */
  /* pose: idle, w1·w2(걷기), wind(던지기 전), thr(던짐), foll(던진 뒤), hit(맞음), cheer(이김), down(짐) */
  function drawChar(g, sx, sy0, k, ch, back, pose) {
    const T = TEAM[ch.team], F = famOf(ch.f, ch.p), u = CR * k, down = pose === 'down', sy = sy0 + (down ? u * 0.42 : 0);
    g.save(); if (ch.on === false) g.globalAlpha = 0.45;
    const x = sx;
    /* 부츠: 걸을 때 번갈아 들고, 주저앉으면 앞으로 뻗음 */
    const boots = () => { g.fillStyle = '#3a2a22'; [-1, 1].forEach((s) => { const up = (pose === 'w1' && s < 0) || (pose === 'w2' && s > 0) ? 0.2 : pose === 'cheer' ? 0.05 : 0; g.beginPath(); if (down) g.ellipse(x + s * u * 0.62, sy0 - u * 0.12, u * 0.27, u * 0.24, 0, 0, 7); else g.ellipse(x + s * u * 0.34, sy0 - u * (0.08 + up), u * 0.3, u * 0.17, up * s, 0, 7); g.fill(); }); };
    if (!down) boots();
    /* 팔 */
    const arm = (s, rot, ball) => { g.save(); g.translate(x + s * u * 0.78, sy - u * 1.45); g.rotate(rot); const ag = g.createLinearGradient(-u * 0.2, 0, u * 0.2, 0); ag.addColorStop(0, T.l); ag.addColorStop(1, T.d); g.fillStyle = ag; g.beginPath(); g.ellipse(0, u * 0.36, u * 0.2, u * 0.45, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, u * 0.82, u * 0.16, 0, 7); g.fill(); if (ball) { g.fillStyle = F.m; g.beginPath(); g.arc(0, u * 1.02, u * 0.26, 0, 7); g.fill(); g.fillStyle = F.c; g.beginPath(); g.arc(u * 0.04, u * 1.08, u * 0.13, 0, 7); g.fill(); } g.restore(); };
    const AR = { wind: [0.75, -2.95, 1], thr: [0.5, -2.45], foll: [0.35, -1.25], hit: [1.05, -1.05], cheer: [2.65, -2.65], down: [-0.35, 0.35], w1: [-0.5, -0.05], w2: [0.05, 0.5] }[pose] || [-0.25, 0.25];
    arm(-1, AR[0]); arm(1, AR[1], AR[2]);
    /* 몸통 */
    const bg = g.createRadialGradient(x - u * 0.3, sy - u * 1.45, u * 0.1, x, sy - u * 1.0, u * 1.05);
    bg.addColorStop(0, T.l); bg.addColorStop(0.55, T.c); bg.addColorStop(1, T.d);
    g.fillStyle = bg; g.beginPath(); g.ellipse(x, sy - u * 0.95, u * 0.82, u * 0.92, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(10,20,40,.28)'; g.lineWidth = u * 0.06; g.beginPath(); g.ellipse(x, sy - u * 0.95, u * 0.82, u * 0.92, 0, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = u * 0.06; g.beginPath(); g.moveTo(x, sy - u * 1.75); g.lineTo(x, sy - u * 0.15); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = u * 0.1; g.beginPath(); g.ellipse(x, sy - u * 0.95, u * 0.68, u * 0.78, 0, 3.6, 4.6); g.stroke();
    g.fillStyle = 'rgba(10,20,40,.18)'; g.beginPath(); g.ellipse(x, sy - u * 1.72, u * 0.62, u * 0.22, 0, 0, Math.PI); g.fill();
    /* 목도리 = 내 수의 색 */
    const sg = g.createLinearGradient(0, sy - u * 1.95, 0, sy - u * 1.6); sg.addColorStop(0, F.c); sg.addColorStop(1, F.d);
    g.fillStyle = sg; g.beginPath(); g.ellipse(x, sy - u * 1.76, u * 0.6, u * 0.2, 0, 0, 7); g.fill();
    if (!back) { g.fillRect(x + u * 0.18, sy - u * 1.75, u * 0.2, u * 0.62); }
    /* 머리 */
    const hx = x, hy = sy - u * 2.32, hr = u * 0.6;
    if (back) {
      const hg = g.createRadialGradient(hx - hr * 0.35, hy - hr * 0.3, hr * 0.1, hx, hy, hr); hg.addColorStop(0, '#6b4a36'); hg.addColorStop(1, '#2b1a12');
      g.fillStyle = hg; g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.fill();
    } else {
      const hg = g.createRadialGradient(hx - hr * 0.35, hy - hr * 0.35, hr * 0.1, hx, hy, hr); hg.addColorStop(0, '#fff0e0'); hg.addColorStop(0.6, '#f6c9a2'); hg.addColorStop(1, '#cf916a');
      g.fillStyle = hg; g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,50,30,.3)'; g.lineWidth = u * 0.04; g.stroke();
      g.fillStyle = g.strokeStyle = '#2b1a12'; g.lineWidth = hr * 0.09; g.lineCap = 'round';
      [-1, 1].forEach((s) => { const ex = hx + s * hr * 0.36, ey = hy + hr * 0.05; g.beginPath(); if (pose === 'hit') { g.moveTo(ex + s * hr * 0.12, ey - hr * 0.12); g.lineTo(ex - s * hr * 0.1, ey); g.lineTo(ex + s * hr * 0.12, ey + hr * 0.12); g.stroke(); } else if (pose === 'cheer') { g.arc(ex, ey + hr * 0.06, hr * 0.13, Math.PI, 0); g.stroke(); } else { g.arc(ex, ey, hr * 0.1, 0, 7); g.fill(); if (down) { g.beginPath(); g.moveTo(ex - s * hr * 0.14, ey - hr * 0.26); g.lineTo(ex + s * hr * 0.12, ey - hr * 0.16); g.stroke(); } } });
      g.fillStyle = 'rgba(240,110,110,.45)'; [-1, 1].forEach((s) => { g.beginPath(); g.arc(hx + s * hr * 0.55, hy + hr * 0.32, hr * 0.14, 0, 7); g.fill(); });
      g.strokeStyle = '#7a3b2a'; g.lineWidth = hr * 0.09; g.beginPath(); if (pose === 'hit') { g.arc(hx, hy + hr * 0.46, hr * 0.13, 0, 7); g.stroke(); } else if (pose === 'cheer') { g.fillStyle = '#8a2f2a'; g.arc(hx, hy + hr * 0.3, hr * 0.27, 0, Math.PI); g.fill(); } else if (down) { g.arc(hx, hy + hr * 0.66, hr * 0.24, 3.5, 5.92); g.stroke(); } else { g.arc(hx, hy + hr * 0.22, hr * 0.26, 0.3, 2.84); g.stroke(); }
    }
    /* 털모자 */
    const capg = g.createLinearGradient(0, hy - hr * 1.15, 0, hy - hr * 0.1); capg.addColorStop(0, T.c); capg.addColorStop(1, T.d);
    g.fillStyle = capg; g.beginPath(); g.ellipse(hx, hy - hr * 0.28, hr * 1.02, hr * 0.92, 0, Math.PI, 0); g.fill();
    g.fillStyle = T.l; g.beginPath(); g.ellipse(hx, hy - hr * 0.22, hr * 1.06, hr * 0.24, 0, 0, 7); g.fill();
    const pg = g.createRadialGradient(hx - hr * 0.12, hy - hr * 1.28, hr * 0.02, hx, hy - hr * 1.2, hr * 0.3); pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#c9d5e3');
    g.fillStyle = pg; g.beginPath(); g.arc(hx, hy - hr * 1.18, hr * 0.3, 0, 7); g.fill();
    if (down) boots();
    /* 수 배지: 두께 있는 알약 모양 */
    const S = Math.max(12, u * 0.8), bw = tokW(g, [ch.f, ch.p, ch.q], S) + S * 0.7, bh = S * (ch.q !== 1 ? 1.75 : 1.3), by = hy - hr * 1.5 - bh * 0.62, bx = x - bw / 2, rr = bh / 2;
    const pill = (dy, fill) => { g.beginPath(); g.moveTo(bx + rr, by + dy); g.arcTo(bx + bw, by + dy, bx + bw, by + bh + dy, rr); g.arcTo(bx + bw, by + bh + dy, bx, by + bh + dy, rr); g.arcTo(bx, by + bh + dy, bx, by + dy, rr); g.arcTo(bx, by + dy, bx + bw, by + dy, rr); g.closePath(); g.fillStyle = fill; g.fill(); };
    g.save(); g.shadowColor = 'rgba(10,20,40,.35)'; g.shadowBlur = u * 0.3; g.shadowOffsetY = u * 0.12; pill(u * 0.14, F.d); g.restore();
    const pgr = g.createLinearGradient(0, by, 0, by + bh); pgr.addColorStop(0, F.c); pgr.addColorStop(1, F.m); pill(0, pgr);
    g.save(); g.globalAlpha = 0.45; g.beginPath(); g.ellipse(x, by + bh * 0.26, bw * 0.4, bh * 0.16, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore();
    if (ch.f === 1) { g.strokeStyle = '#9fb0c6'; g.lineWidth = Math.max(1, u * 0.05); g.stroke(); }
    drawExpr(g, [[ch.f, ch.p, ch.q]], x, by + bh / 2, S, F.ink, null);
    /* 이름표 */
    if (ch.name) {
      const ns = Math.max(10, u * 0.5); g.font = FONT(ns); const nw = g.measureText(ch.name).width + ns;
      g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.roundRect ? g.roundRect(x - nw / 2, sy0 + u * 0.2, nw, ns * 1.4, ns * 0.7) : g.rect(x - nw / 2, sy0 + u * 0.2, nw, ns * 1.4); g.fill();
      g.fillStyle = '#1b2a40'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch.name, x, sy0 + u * 0.2 + ns * 0.72);
    }
    if (ch.kh) drawExpr(g, [ch.kh], x, sy0 + u * 0.75, Math.max(10, u * 0.46), '#1b2a40', 'rgba(255,255,255,.9)');
    g.restore();
  }
  function badgeTop(ch, sy, u) { const S = Math.max(12, u * 0.8), bh = S * (ch.q !== 1 ? 1.75 : 1.3); return sy - u * 2.32 - u * 0.9 - bh * 0.62; }
  function drawMeArrow(g, x, by, u, tm) {
    {
      const ay = by - u * 0.5 - Math.abs(Math.sin(tm * 4)) * u * 0.3;
      g.fillStyle = '#ffcf3a'; g.strokeStyle = '#6b4a00'; g.lineWidth = u * 0.06;
      g.beginPath(); g.moveTo(x, ay); g.lineTo(x - u * 0.32, ay - u * 0.42); g.lineTo(x + u * 0.32, ay - u * 0.42); g.closePath(); g.fill(); g.stroke();
      drawExpr(g, ['나'], x, ay - u * 0.82, Math.max(12, u * 0.62), '#ffcf3a', 'rgba(9,44,85,.85)');
    }
  }

  /* ---------- 장면 그리기 (선생님 화면, 휴대폰 공용) ---------- */
  function ballY(b, gt) { return b.y0 + (b.team === 0 ? -1 : 1) * BS * (gt - b.t0); }
  function makeRenderer(cv) {
    const g = cv.getContext('2d');
    let bgKey = '', bg = null, last = now(), fog = null, charGen = -1, ph = '', endT = 0;
    const chSpr = new Map(), cs = new Map(), hv = [null, null], gh = [0, 0];
    /* 자동 품질: 프레임 간격이 길면 해상도·효과를 낮추고, 여유가 생기면 다시 올림 */
    const Q = { lv: 0, ema: 16, slow: 0, fast: 0, lastChange: now() };
    cv._q = 0;
    function charSprite(ch, k, back, pose) {
      const u = CR * k, key = [ch.team, ch.f, ch.p, ch.q, back ? 1 : 0, pose, ch.name || '', ch.kh || '', Math.round(u * 8)].join('|');
      let s = chSpr.get(key); if (s) return s;
      if (chSpr.size > 420) chSpr.clear();
      const c = document.createElement('canvas'), g2 = c.getContext('2d');
      const S = Math.max(12, u * 0.8), bw = tokW(g2, [ch.f, ch.p, ch.q], S) + S * 0.7;
      g2.font = FONT(Math.max(10, u * 0.5)); const nw = ch.name ? g2.measureText(ch.name).width + 20 : 0;
      const cw = Math.ceil(Math.max(u * 3.8, bw + 14, nw + 14)), ay = Math.ceil(u * 5 + 10), chh = Math.ceil(ay + u * 1.1 + 26);
      c.width = cw; c.height = chh;
      drawChar(g2, cw / 2, ay, k, ch, back, pose);
      s = { c, ax: cw / 2, ay }; chSpr.set(key, s); return s;
    }
    /* 눈송이 3겹: 먼 곳(작고 느림) ~ 가까운 곳(크고 빠름, 흐림) */
    const flakes = Array.from({ length: 90 }, () => { const z = Math.random() ** 1.6; return { x: Math.random(), y: Math.random(), z, v: 0.025 + z * 0.11, ph: Math.random() * 9 }; });
    return function render(st, view) {
      const W = cv.width, H = cv.height; if (!W || !H) return;
      const tm = now(), rawDt = tm - last, dt = Math.min(0.1, rawDt); last = tm;
      if (rawDt > 0 && rawDt < 0.25 && !document.hidden && document.hasFocus()) {
        Q.ema = Q.ema * 0.92 + rawDt * 1000 * 0.08;
        if (Q.ema > 24) { Q.slow += rawDt; Q.fast = 0; } else if (Q.ema < 17.5) { Q.fast += rawDt; Q.slow = 0; } else { Q.slow = 0; Q.fast = 0; }
        if (Q.slow > 1.5 && Q.lv < 2) { Q.lv++; Q.slow = 0; Q.lastChange = tm; Q.ema = 16; cv._q = Q.lv; cv._refit && cv._refit(); }
        else if (Q.fast > 8 && Q.lv > 0 && tm - Q.lastChange > 12) { Q.lv--; Q.fast = 0; Q.lastChange = tm; cv._q = Q.lv; cv._refit && cv._refit(); }
      }
      if (charGen !== (M._snowCharGen || 0)) { charGen = M._snowCharGen || 0; chSpr.clear(); }
      const flip = !!view.flip, P = proj(W, H, flip), lite = calm(), lv = lite ? 2 : Q.lv;
      render.quality = lv; st.q = lite ? 3 : lv;
      /* 끝나는 순간: 체력이 0이 된 마지막 한 방은 1초쯤 느리게, 맞은 자리를 확대 */
      if (st.phase !== ph) { ph = st.phase; if (ph === 'end') endT = tm; else endT = 0; if (ph === 'count' || ph === 'lobby') { if (st.foot) st.foot.length = 0; if (st.decals) st.decals.length = 0; } }
      const ending = ph === 'end', eAge = ending ? tm - endT : 0, ko = ending && !lite && st.last && st.win >= 0 && st.hp[1 - st.win] <= 0 && Math.abs(st.last.t0 - endT) < 0.6;
      const slow = ko && eAge < 1.05, pdt = slow ? dt * 0.22 : dt, gt = st.gtNow + (ko ? Math.min(eAge, 1.05) * 0.2 : 0), bAl = ending && !lite ? clamp(1 - (eAge - (ko ? 0.95 : 0.1)) * 2.5, 0, 1) : 1, party = ending && (lite || eAge > (ko ? 0.75 : 0.15));
      const key = W + 'x' + H + ':' + flip;
      if (key !== bgKey) {
        bg = drawField(W, H, flip); bgKey = key; chSpr.clear();
        fog = document.createElement('canvas'); fog.width = 8; fog.height = Math.ceil(H * 0.2); { const fg2 = fog.getContext('2d'), fr = fg2.createLinearGradient(0, 0, 0, fog.height); fr.addColorStop(0, 'rgba(226,236,250,.3)'); fr.addColorStop(0.55, 'rgba(226,236,250,.08)'); fr.addColorStop(1, 'rgba(226,236,250,0)'); fg2.fillStyle = fr; fg2.fillRect(0, 0, 8, fog.height); }
      }
      /* 화면 흔들림 (맞았을 때) */
      g.save();
      if (st.shake && lv < 2) { const age = tm - st.shake.t0; if (age < 0.28) { const a = st.shake.a * H * 0.008 * (1 - age / 0.28); g.translate((Math.random() - 0.5) * 2 * a, (Math.random() - 0.5) * 2 * a); } }
      if (ko && eAge < 1.3) { const e = eAge < 0.18 ? eAge / 0.18 : eAge < 0.95 ? 1 : Math.max(0, 1 - (eAge - 0.95) / 0.35), z = 1 + 0.42 * e * e * (3 - 2 * e), [fx, fy, fk2] = P(st.last.x, ROW[st.last.team]); g.translate(fx, fy - 60 * fk2); g.scale(z, z); g.translate(-fx, -(fy - 60 * fk2)); }
      g.drawImage(bg, 0, 0);
      /* 발자국 */
      if (st.foot && st.foot.length && lv < 2) { const FT = bit('foot'); for (let i = 0; i < st.foot.length; i++) { const f = st.foot[i], age = tm - f.t0; if (age > 6) { st.foot.splice(i--, 1); continue; } const [a, b, k] = P(f.x, f.y), w = 34 * k; g.globalAlpha = 0.8 * (1 - age / 6); g.drawImage(FT, a - w / 2, b - w / 2, w, w); } g.globalAlpha = 1; }
      /* 눈 자국 */
      if (st.decals && lv < 2) for (let i = st.decals.length - 1; i >= 0; i--) {
        const d = st.decals[i], age = tm - d.t0; if (age > 4) { st.decals.splice(i, 1); continue; }
        const [a, b, k] = P(d.x, d.y), al = 0.5 * (1 - age / 4);
        g.fillStyle = rgba(d.c, al * 0.5); g.beginPath(); g.ellipse(a, b, d.r * k, d.r * k * 0.34, 0, 0, 7); g.fill();
        g.fillStyle = `rgba(255,255,255,${al})`; g.beginPath(); g.ellipse(a - d.r * k * 0.15, b - d.r * k * 0.05, d.r * k * 0.55, d.r * k * 0.18, 0, 0, 7); g.fill();
      }
      const items = [], SH = shadowSprite();
      /* 그림자: 해가 왼쪽 위 → 오른쪽 아래로 드리움, 높이 뜰수록 넓고 옅게 */
      for (const ch of st.chars) {
        if (!ch) continue; const [a, b, k0] = P(ch.x, ROW[ch.team]), dz = (flip ? FH - ROW[ch.team] : ROW[ch.team]) / FH, k = k0 * (1.25 - 0.25 * dz) * 1.2, w = CR * k * 2.9, hh = w * 0.36;
        g.globalAlpha = 0.85; g.drawImage(SH, a - w / 2 + CR * k * 0.35, b - hh / 2 + CR * k * 0.05, w, hh); g.globalAlpha = 1;
        items.push({ d: flip ? FH - ROW[ch.team] : ROW[ch.team], ch, a, b, k });
      }
      const ballAt = (bl, y) => {
        const y1 = bl.team === 0 ? ROW[0] - 44 : ROW[1] + 44, y2 = bl.team === 0 ? ROW[1] : ROW[0];
        const pr = clamp((y - y1) / (y2 - y1), 0, 1.2); return 42 + 125 * Math.sin(Math.PI * Math.min(1, pr));
      };
      for (const bl of st.balls.values()) {
        const y = ballY(bl, gt); if (y < -200 || y > FH + 200 || bAl <= 0) continue;
        /* 합쳐지면 살짝 부풀었다가, 빼지면 스르르 줄어 제 크기(수의 크기에 비례)로 */
        const r1 = radOf(bl.f, bl.p, bl.q); let r = r1, pop = 0;
        if (lv < 2) {
          if (bl.vt !== r1) { bl.v0 = bl.vt == null ? r1 * 0.55 : bl.vr; bl.pp = bl.vt != null; bl.vt = r1; bl.vat = tm; }
          const q = (tm - bl.vat) / (bl.pp ? 0.34 : 0.12); if (q < 1) { const e = r1 > bl.v0 && bl.pp ? 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2 : 1 - (1 - q) ** 3; r = bl.v0 + (r1 - bl.v0) * e; if (bl.pp) pop = 1 - q; }
          bl.vr = r;
        }
        const [a, b, k] = P(bl.x, y), ht = ballAt(bl, y);
        const w = r * k * 2.3 * (1 + ht * 0.004), hh = w * 0.36;
        g.globalAlpha = clamp(0.95 - ht * 0.005, 0.35, 0.95) * bAl; g.drawImage(SH, a - w / 2 + ht * k * 0.3, b - hh / 2, w, hh); g.globalAlpha = 1;
        /* 잔상: 0.1초 전 위치에서 지금 위치까지 */
        const yp = y - (bl.team === 0 ? -1 : 1) * BS * 0.1, [pa, pb, pk] = P(bl.x, yp), hp = ballAt(bl, yp);
        items.push({ pop, d: flip ? FH - y : y, bl, a, b: b - (ht + r) * k, k, r, ta: pa, tb: pb - (hp + r) * pk, spin: (BS * (gt - bl.t0)) / Math.max(10, r) * (bl.team === 0 ? 1 : -1) });
      }
      items.sort((p, q) => p.d - q.d);
      for (const it of items) {
        if (it.ch) {
          g.globalAlpha = 1;
          const ch = it.ch, back = (ch.team === 0) !== flip, u = CR * it.k, isMe = ch.id === view.me;
          let s0 = cs.get(ch.id); if (!s0 || Math.abs(s0.x - ch.x) > 400) cs.set(ch.id, s0 = { x: ch.x, v: 0, d: 0, fx: ch.x });
          const dx = ch.x - s0.x; s0.x = ch.x; s0.d += Math.abs(dx); s0.v += ((dt > 0 ? dx / dt : 0) - s0.v) * Math.min(1, dt * 14);
          const mv = Math.abs(s0.v) > 70 && !ending, hAge = tm - (ch.hitT || -9), lAge = tm - (ch.lt || -9), per = val(ch.f, ch.p, ch.q) / 2, win = party && st.win === ch.team, lose = party && st.win >= 0 && st.win !== ch.team;
          if (mv && lv < 2 && Math.abs(ch.x - s0.fx) > 34) { s0.fx = ch.x; s0.s = !s0.s; const F2 = st.foot || (st.foot = []); F2.push({ x: ch.x, y: ROW[ch.team] + (s0.s ? 7 : -7), t0: tm }); if (F2.length > 160) F2.shift(); }
          const pose = lose ? 'down' : win ? 'cheer' : hAge < 0.42 ? 'hit' : lAge < 0.13 ? 'thr' : lAge < 0.26 ? 'foll' : st.phase === 'play' && per - lAge < 0.17 && per - lAge > -0.2 ? 'wind' : mv ? (Math.floor(s0.d / 34) % 2 ? 'w1' : 'w2') : 'idle';
          let ox = 0, oy = 0, sx = 1, sy = 1, rot = 0;
          if (!lite) {
            if (hAge < 0.42) { const e = 1 - hAge / 0.42; ox = Math.sin(hAge * 52) * u * 0.14 * e; sx = 1 + 0.14 * e; sy = 1 - 0.15 * e; oy = (back ? 1 : -1) * u * 0.12 * e; }
            else if (lAge < 0.13) { sx = 0.96; sy = 1.06; }
            if (mv) { oy -= Math.abs(Math.sin(s0.d / 34 * Math.PI)) * u * 0.1; rot = clamp(s0.v / CS, -1, 1) * 0.07 * (flip ? -1 : 1); }
            if (win) { const j = Math.abs(Math.sin(tm * 5.5 + ch.id * 1.7)); oy -= j * u * 0.6; sy = 0.95 + j * 0.08; sx = 1.04 - j * 0.06; }
            if (lose) { const q = Math.min(1, (eAge - (ko ? 0.75 : 0.15)) / 0.3), e = Math.sin(q * Math.PI); sy = 1 - 0.14 * e; sx = 1 + 0.1 * e; oy -= (1 - q) * u * 0.3; }
          }
          if (isMe) { g.strokeStyle = '#ffcf3a'; g.lineWidth = u * 0.16; g.beginPath(); g.ellipse(it.a, it.b, u * 1.45, u * 0.5, 0, 0, 7); g.stroke(); }
          const s = charSprite(ch, it.k, back, pose);
          if (ch.on === false) g.globalAlpha = 0.45;
          if (rot || sx !== 1 || sy !== 1) { g.save(); g.translate(it.a + ox, it.b + oy); if (rot) g.rotate(rot); g.scale(sx, sy); g.drawImage(s.c, -s.ax, -s.ay); g.restore(); }
          else g.drawImage(s.c, Math.round(it.a + ox - s.ax), Math.round(it.b + oy - s.ay));
          /* 몸에 묻은 눈 */
          if (hAge < 2.6 && lv < 2) { const w = u * 1.35, dn = pose === 'down' ? u * 0.42 : 0; g.globalAlpha = Math.min(1, (2.6 - hAge) * 1.2); g.drawImage(bit('splat', FAM[ch.hitF || 1].m), it.a + ox - w / 2, it.b + oy + dn - u * 1.15 - w / 2, w, w); }
          g.globalAlpha = 1;
          if (isMe) drawMeArrow(g, it.a, badgeTop(ch, it.b, u), u, tm);
          continue;
        }
        const rp = it.r * it.k, bk = fk(it.bl.f, it.bl.p), F = FAM[bk]; if (bAl < 1) g.globalAlpha = bAl;
        if (lv === 0 && rp > 4) {
          g.strokeStyle = rgba(F.m === '#e4ecf6' ? '#c9d8ea' : F.m, 0.2); g.lineCap = 'round'; g.lineWidth = rp * 1.3; g.beginPath(); g.moveTo(it.ta, it.tb); g.lineTo(it.a, it.b); g.stroke();
        }
        const s = ballParts(bk, rp), sz = (2 * s.B + 4) * rp / s.B;
        g.drawImage(s.base, it.a - sz / 2, it.b - sz / 2, sz, sz);
        if (rp > 6 && lv < 2) { g.save(); g.translate(it.a, it.b); g.rotate(it.spin); g.drawImage(s.speck, -sz / 2, -sz / 2, sz, sz); g.restore(); }
        g.drawImage(s.hi, it.a - sz / 2, it.b - sz / 2, sz, sz);
        /* 막 더하거나 뺀 눈: 남은 수가 잠깐 커졌다가 제자리로 */
        if (it.pop > 0) { g.strokeStyle = 'rgba(255,255,255,' + (it.pop * 0.85).toFixed(2) + ')'; g.lineWidth = Math.max(2, rp * 0.13); g.beginPath(); g.arc(it.a, it.b, rp * (1.08 + (1 - it.pop) * 0.4), 0, 7); g.stroke(); }
        if (rp >= 13 || bk >= 10 || it.pop > 0) { const lr = (bk >= 10 ? Math.max(rp, W * 0.0125) : rp) * (1 + 0.45 * it.pop), [lc, LB] = labelSprite(it.bl.f, it.bl.p, it.bl.q, lr), ls = (2 * LB + 4) * lr / LB; g.drawImage(lc, it.a - ls / 2, it.b - ls / 2, ls, ls); }
      }
      g.globalAlpha = 1;
      /* 눈가루와 반짝임: 미리 그린 조각만 찍는다 */
      if (lite) st.parts.length = 0;
      for (let i = st.parts.length - 1; i >= 0; i--) {
        const p = st.parts[i]; p.life -= pdt; if (p.life <= 0) { st.parts[i] = st.parts[st.parts.length - 1]; st.parts.pop(); continue; }
        p.x += p.vx * pdt; p.y += p.vy * pdt; p.hh += p.vh * pdt; const q = p.life / p.l0;
        if (p.t === 'crumb') { p.vh -= 620 * pdt; if (p.hh < 0) { p.hh = 0; p.vh *= -0.25; p.vx *= 0.5; p.vy *= 0.5; } } else { const dr = Math.max(0, 1 - pdt * 2.6); p.vx *= dr; p.vy *= dr; p.vh *= dr; }
        const [a, b, k] = P(p.x, p.y), sz = p.t === 'mist' ? p.s * k * (2.6 - q * 1.6) : p.t === 'star' ? p.s * k * Math.sin(Math.min(1, q) * Math.PI) * 1.6 : Math.max(2.5, p.s * k * 2.9); if (sz < 0.5) continue;
        g.globalAlpha = p.t === 'mist' ? q * 0.55 : Math.min(1, q * 2.4);
        g.drawImage(p.t === 'mist' ? flakeSprite() : bit(p.t, p.c), a - sz / 2, b - p.hh * k - sz / 2, sz, sz);
      }
      g.globalAlpha = 1;
      /* 먼 곳 안개 */
      if (lv < 2) g.drawImage(fog, 0, H * 0.12, W, fog.height);
      /* 떠오르는 글자: 뺄셈 식, 피해 */
      for (let i = st.txt.length - 1; i >= 0; i--) {
        const t = st.txt[i], age = tm - t.t0; if (age > t.dur) { st.txt.splice(i, 1); continue; }
        const [a, b, k] = P(t.x, t.y); g.globalAlpha = Math.min(1, (t.dur - age) * 2.5);
        const S = Math.max(H * 0.024, 30 * k * (t.big || 1)) * (1 + 0.25 * Math.max(0, 0.15 - age) / 0.15);
        /* 식은 한 번만 그려 두고 옮긴다 */
        if (!t.im) { const c = document.createElement('canvas'), c2 = c.getContext('2d'), S0 = S; let tw = 0; t.toks.forEach((o) => { tw += tokW(c2, o, S0); }); c.width = Math.ceil(tw + S0 * 0.7); c.height = Math.ceil(S0 * 2.1); drawExpr(c2, t.toks, c.width / 2, c.height / 2, S0, t.cols); t.im = c; t.S0 = S0; }
        { const z = S / t.S0, w = t.im.width * z, hh = t.im.height * z; g.drawImage(t.im, clamp(a, Math.max(W * 0.12, w / 2 + 4), Math.min(W * 0.88, W - w / 2 - 4)) - w / 2, b - 160 * k - age * 50 * k - hh / 2, w, hh); }
        g.globalAlpha = 1;
      }
      /* 눈 내림: 깊이별 크기·속도·흐림 */
      if (lv < 2) {
        const FS = flakeSprite(), nF = lv === 0 ? flakes.length : 40;
        for (let fi = 0; fi < nF; fi++) {
          const f = flakes[fi];
          f.y += f.v * dt; f.x += Math.sin(tm * 0.8 + f.ph) * 0.0004 * (1 + f.z * 2); if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
          const r = W * (0.0012 + f.z * 0.0055), x = f.x * W, y = f.y * H;
          g.drawImage(FS, x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
        }
      }
      g.restore();
      /* 위아래 체력 */
      const topT = flip ? 0 : 1, botT = 1 - topT;
      /* 보이는 체력은 부드럽게 줄고, 방금 잃은 만큼은 밝게 남았다가 뒤따라 줄어듦 */
      for (const T of [0, 1]) { const v = st.hp[T]; if (hv[T] == null || v > hv[T] || lite) { hv[T] = v; if (v >= gh[T] || lite) gh[T] = v; } hv[T] += (v - hv[T]) * Math.min(1, dt * 9); if (Math.abs(hv[T] - v) < 0.05) hv[T] = v; gh[T] = Math.max(hv[T], gh[T] - Math.max(6, (gh[T] - v) * 1.6) * dt); if (v >= (st.maxHp || 100)) gh[T] = v; }
      hpBar(g, W * 0.29, H * 0.028, W * 0.42, H * 0.06, topT, st.hp[topT], (view.me != null ? '상대 · ' : '') + TEAM[topT].name, st.flash && st.flash[topT], st.maxHp || 100, hv[topT], gh[topT], !lite && !ending);
      hpBar(g, W * 0.29, H * 0.928, W * 0.42, H * 0.06, botT, st.hp[botT], (view.me != null ? '우리 · ' : '') + TEAM[botT].name, st.flash && st.flash[botT], st.maxHp || 100, hv[botT], gh[botT], !lite && !ending);
      /* 남은 시간 */
      if (st.limit) { const s = Math.max(14, H * 0.042); g.fillStyle = 'rgba(14,26,46,.6)'; g.beginPath(); g.roundRect ? g.roundRect(W * 0.86, H * 0.03, W * 0.11, H * 0.06, H * 0.03) : g.rect(W * 0.86, H * 0.03, W * 0.11, H * 0.06); g.fill(); drawExpr(g, [fmtT(st.tl)], W * 0.915, H * 0.06, s, st.tl < 15 && st.phase === 'play' ? '#ffb3a8' : '#ffffff', null); }
      /* 단계 안내 */
      if (st.phase === 'count') big3d(g, W / 2, H * 0.5, st.cnt > 0.3 ? String(Math.ceil(st.cnt - 0.3)) : '시작!', H * 0.2);
      else if (st.phase === 'lobby') { if (view.code) codePanel(g, W, H, view.code, view.short); banner(g, W, H, view.lobbyMsg || '선생님이 시작하면 눈싸움이 시작돼요'); }
      if (view.rule && st.phase === 'lobby') banner(g, W, H, view.rule, 0.597, 0.034);
      if (st.phase === 'end' && view.endMsg && party) big3d(g, W / 2, H * 0.47, view.endMsg, H * 0.11);
      if (view.code && st.phase !== 'lobby') { const s = Math.max(12, H * 0.03); g.save(); g.font = FONT(s); const t = '방 코드 ' + view.code, w = g.measureText(t).width + s * 1.4; g.fillStyle = 'rgba(14,26,46,.6)'; g.beginPath(); g.roundRect ? g.roundRect(W * 0.02, H * 0.035, w, s * 1.9, s) : g.rect(W * 0.02, H * 0.035, w, s * 1.9); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, W * 0.02 + s * 0.7, H * 0.035 + s * 0.95); g.restore(); }
    };
  }

  function hpBar(g, x, y, w, hh, T, hp, label, flash, mx = 100, shown = hp, ghost = hp, blink = false) {
    const C = TEAM[T], r = hh / 2, ratio = clamp(shown / mx, 0, 1), gr0 = clamp(ghost / mx, 0, 1), danger = hp > 0 && hp / mx <= 0.25;
    const rr = (x0, y0, w0, h0, f) => { g.beginPath(); g.roundRect ? g.roundRect(x0, y0, w0, h0, Math.min(r, w0 / 2)) : g.rect(x0, y0, w0, h0); g.fillStyle = f; g.fill(); };
    rr(x, y + hh * 0.16, w, hh, 'rgba(8,14,26,.55)');
    if (danger) { const pu = blink ? 0.5 + 0.5 * Math.sin(now() * 7) : 0.7; g.save(); g.globalAlpha = 0.35 + 0.6 * pu; rr(x - hh * 0.1, y - hh * 0.1, w + hh * 0.2, hh * 1.2, '#ff4b3e'); g.restore(); }
    rr(x, y, w, hh, '#15213a');
    if (gr0 > ratio + 0.002) rr(x + 3, y + 3, (w - 6) * gr0, hh - 6, '#fff1c9');
    if (ratio > 0) { const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, C.l); gr.addColorStop(0.5, C.c); gr.addColorStop(1, C.d); rr(x + 3, y + 3, (w - 6) * ratio, hh - 6, gr); g.save(); g.globalAlpha = 0.35; rr(x + hh * 0.3, y + hh * 0.14, Math.max(0, (w - 6) * ratio - hh * 0.6), hh * 0.26, '#ffffff'); g.restore(); }
    if (flash && now() - flash < 0.25) { g.save(); g.globalAlpha = 0.5 * (1 - (now() - flash) / 0.25); rr(x, y, w, hh, '#ffffff'); g.restore(); }
    g.save(); g.font = FONT(hh * 0.5); g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = hh * 0.14; g.strokeStyle = 'rgba(8,14,26,.85)'; g.fillStyle = '#fff';
    g.textAlign = 'left'; g.strokeText(label, x + hh * 0.45, y + hh / 2); g.fillText(label, x + hh * 0.45, y + hh / 2);
    const v = Math.max(0, Math.ceil(hp)) + ' / ' + mx; g.textAlign = 'right'; g.strokeText(v, x + w - hh * 0.45, y + hh / 2); g.fillText(v, x + w - hh * 0.45, y + hh / 2);
    g.restore();
  }
  function big3d(g, x, y, s, S) {
    g.save(); g.font = FONT(S); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 8; i > 0; i--) { g.fillStyle = i > 1 ? '#7a4a12' : '#5a3608'; g.fillText(s, x + i * S * 0.006, y + i * S * 0.012); }
    const gr = g.createLinearGradient(0, y - S / 2, 0, y + S / 2); gr.addColorStop(0, '#fff6d0'); gr.addColorStop(0.5, '#ffd25a'); gr.addColorStop(1, '#f0a020');
    g.lineWidth = S * 0.06; g.strokeStyle = '#5a3608'; g.strokeText(s, x, y); g.fillStyle = gr; g.fillText(s, x, y); g.restore();
  }
  function codePanel(g, W, H, code, short) {
    const pw = W * 0.46, ph = H * 0.27, x = W / 2 - pw / 2, y = H * 0.17;
    g.save();
    g.fillStyle = 'rgba(8,16,30,.35)'; g.beginPath(); g.roundRect ? g.roundRect(x, y + H * 0.012, pw, ph, H * 0.03) : g.rect(x, y + H * 0.012, pw, ph); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect ? g.roundRect(x, y, pw, ph, H * 0.03) : g.rect(x, y, pw, ph); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#2f6fed'; g.font = FONT(H * 0.036); g.fillText('방 코드', W / 2, y + ph * 0.17);
    g.font = FONT(H * 0.125); g.fillStyle = '#d8e3f2'; g.fillText(code.split('').join(' '), W / 2, y + ph * 0.52 + H * 0.008);
    g.fillStyle = '#16243a'; g.fillText(code.split('').join(' '), W / 2, y + ph * 0.52);
    g.fillStyle = '#55657c'; g.font = FONT(H * 0.03); g.fillText(short ? short + ' 에서 코드 입력' : '휴대폰으로 입장하세요', W / 2, y + ph * 0.86);
    g.restore();
  }
  function banner(g, W, H, msg, at = 0.5, sz = 0.042) {
    let S = Math.max(14, H * sz); g.save(); g.font = FONT(S); const tw = g.measureText(msg).width; if (tw + S * 2 > W * 0.94) { S *= W * 0.94 / (tw + S * 2); g.font = FONT(S); } const w = g.measureText(msg).width + S * 2;
    g.fillStyle = 'rgba(14,26,46,.72)'; g.beginPath(); g.roundRect ? g.roundRect(W / 2 - w / 2, H * at, w, S * 2, S) : g.rect(W / 2 - w / 2, H * at, w, S * 2); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(msg, W / 2, H * at + S); g.restore();
  }
  /* 조각 수 상한: 선생님 화면 220, 휴대폰 90. 느린 기기는 더 적게, 가벼운 모드와 움직임 줄이기에서는 없음 */
  function puff(st, x, y, hh, col, n, star) {
    const q = st.q || 0; if (q >= 3) return; const P = st.parts, lim = Math.round((st.pMax || 220) * [1, 0.6, 0.35][q]); n = Math.ceil(n * [1, 0.6, 0.4][q]);
    const push = (o) => { o.l0 = o.life; o.x = x; o.y = y; o.hh = hh; P.push(o); };
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, sp = rnd(60, 240); push({ t: 'crumb', vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6, vh: rnd(90, 330), life: rnd(0.45, 0.95), c: Math.random() < 0.5 ? '#eef4fb' : col, s: rnd(3, 8) }); }
    for (let i = 0; i < 2 && q < 2; i++) push({ t: 'mist', vx: rnd(-50, 50), vy: rnd(-20, 20), vh: rnd(20, 70), life: rnd(0.5, 0.8), s: rnd(50, 80) });
    if (star) for (let i = 0; i < 5 - q * 2; i++) { const a = i * 1.257 + Math.random(); push({ t: 'star', vx: Math.cos(a) * 190, vy: Math.sin(a) * 60, vh: 40 + Math.sin(a) * 160, life: rnd(0.45, 0.75), s: rnd(30, 52) }); }
    if (P.length > lim) P.splice(0, P.length - lim);
  }
  /* 부딪힌 두 수의 식. 정수는 괄호를 붙여 (+5) + (−2) = +3 */
  function eqOf(f, a, b, op, r) {
    const A = [f, a[0], a[1]], B = [f, b[0], b[1]], ca = colOf(f, a[0]), cb = colOf(f, b[0]), R = r ? [f, r[0], r[1]] : '0', cr = r ? colOf(f, r[0]) : '#ffffff';
    if (f === 10) return { toks: ['(', A, ')', '+', '(', B, ')', '=', R], cols: [ca, ca, ca, '#ffe27a', cb, cb, cb, '#ffffff', cr] };
    return { toks: [A, op, B, '=', R], cols: [ca, op === '+' ? '#ffe27a' : '#ffffff', cb, '#ffffff', cr] };
  }
  /* 맞부딪힌 동류항 뺄셈 식 (정수는 덧셈 식) */
  function cancelFx(st, x, y, f, a, b, r) {
    if (!crowded(st, x, y)) st.txt.push(Object.assign({ x, y, t0: now(), dur: 1.5 }, eqOf(f, a, b, '−', r)));
    const lim = st.txtMax || 14; if (st.txt.length > lim) st.txt.splice(0, st.txt.length - lim);
    puff(st, x, y, 80, famOf(f, b[0]).m, r ? 11 : 16);
  }
  /* 가까운 자리에 방금 뜬 식이 있으면 새 식은 띄우지 않음(겹침 방지) */
  const crowded = (st, x, y) => { const t = now(); return st.txt.some((o) => t - o.t0 < 0.7 && Math.abs(o.x - x) < 380 && Math.abs(o.y - y) < 160); };
  function mergeFx(st, x, y, f, a, b, r) {
    if (!crowded(st, x, y)) st.txt.push(Object.assign({ x, y, t0: now(), dur: 1.5 }, eqOf(f, a, b, '+', r)));
    const lim = st.txtMax || 14; if (st.txt.length > lim) st.txt.splice(0, st.txt.length - lim);
    puff(st, x, y, 90, '#fff6c8', 5, true);
  }
  function mulFx(st, x, y, f, a, b, r) {
    const c = FAM[f].m === '#e4ecf6' ? '#ffffff' : FAM[f].c;
    if (!crowded(st, x, y)) st.txt.push({ x, y, toks: [[f, a[0], a[1]], '×', [f, b[0], b[1]], '=', [1, r[0], r[1]]], cols: [c, '#ffe27a', c, '#ffffff', '#ffffff'], t0: now(), dur: 1.6 });
    const lim = st.txtMax || 14; if (st.txt.length > lim) st.txt.splice(0, st.txt.length - lim);
    puff(st, x, y, 95, '#ffffff', 14);
  }
  function hitFx(st, team, x, f, p, q) {
    st.last = { x, team, t0: now() };
    st.txt.push({ x, y: ROW[team], toks: ['−', f >= 10 ? [1, Math.abs(p), q] : [f, p, q]], cols: '#ff6b5e', t0: now(), dur: 1.1, big: 1.15 });
    const lim = st.txtMax || 14; if (st.txt.length > lim) st.txt.splice(0, st.txt.length - lim);
    puff(st, x, ROW[team], 50, famOf(f, p).m, 14);
    (st.flash || (st.flash = [0, 0]))[team] = now();
    const v = val(f, p, q); (st.decals || (st.decals = [])).push({ x, y: ROW[team] + rnd(-25, 25), r: radOf(f, p, q) * 1.25, c: famOf(f, p).m, t0: now() }); if (st.decals.length > 40) st.decals.shift();
    st.shake = { t0: now(), a: Math.min(1, 0.25 + v * 0.15) };
  }

  /* ---------- 게임 판정 (선생님 화면에서만) ---------- */
  function createGame(mode0 = 'add') {
    const st = { mode: mode0, chars: Array(30).fill(null), balls: new Map(), hp: [100, 100], maxHp: 100, phase: 'lobby', gt: 0, gtNow: 0, tl: 180, limit: 180, cnt: 0, parts: [], txt: [], ev: [], win: -1, rosV: 1 };
    let nid = 1, acc = 0;
    const teamChars = (T) => st.chars.filter((c) => c && c.team === T);
    function spotX(T) {
      const xs = teamChars(T).map((c) => c.x); let best = rnd(120, FW - 120), bd = -1;
      for (let i = 0; i < 24; i++) { const x = rnd(80, FW - 80), d = xs.length ? Math.min(...xs.map((v) => Math.abs(v - x))) : 999; if (d > bd) { bd = d; best = x; } }
      return best;
    }
    function add(T, kind, name, want) {
      let free = []; for (let i = 0; i < 15; i++) if (!st.chars[T * 15 + i]) free.push(i);
      if (want != null && want >= 0 && free.includes(want)) free = [want];
      if (!free.length && kind !== 'bot') { const bots = teamChars(T).filter((c) => c.kind === 'bot'); if (bots.length) { const b = bots[Math.floor(Math.random() * bots.length)]; remove(b.id); free = [b.id % 15]; } }
      if (!free.length) return null;
      const i = free[Math.floor(Math.random() * free.length)], id = T * 15 + i, [f, p, q] = numOf(st.mode, id);
      const ch = { id, team: T, f, p, q, x: spotX(T), dir: 0, kind, name: name || '', on: true, cd: rnd(0.1, val(f, p, q) / 2 + 0.3), dmg: 0, blk: 0, mrg: 0, lt: -9, hitT: -9, think: 0, tx: null, aim: null };
      st.chars[id] = ch; st.rosV++; return ch;
    }
    function remove(id) { if (st.chars[id]) { st.chars[id] = null; st.rosV++; } }
    function pickTeam(pref) {
      if (pref === 0 || pref === 1) return pref;
      const hum = (T) => teamChars(T).filter((c) => c.kind !== 'bot').length;
      const a = hum(0), b = hum(1); if (a !== b) return a < b ? 0 : 1;
      const ta = teamChars(0).length, tb = teamChars(1).length; if (ta !== tb) return ta < tb ? 0 : 1;
      return Math.random() < 0.5 ? 0 : 1;
    }
    function join(pref, name, kind = 'human') {
      const T = pickTeam(pref); let ch = add(T, kind, name);
      if (!ch && pref !== 0 && pref !== 1) ch = add(1 - T, kind, name);
      return ch;
    }
    function fillBots(n) {
      for (const T of [0, 1]) {
        const list = teamChars(T), hum = list.filter((c) => c.kind !== 'bot').length, bots = list.filter((c) => c.kind === 'bot');
        const need = Math.max(0, Math.min(15, n) - hum);
        for (let i = bots.length; i < need; i++) add(T, 'bot', '');
        bots.slice(need).forEach((b) => remove(b.id));
      }
    }
    function reset() { st.balls.clear(); st.hp = [st.maxHp, st.maxHp]; st.gt = 0; st.tl = st.limit || 0; st.win = -1; st.parts.length = 0; st.txt.length = 0; st.chars.forEach((c) => { if (c) { c.dmg = 0; c.blk = 0; c.mrg = 0; c.cd = rnd(0.1, val(c.f, c.p, c.q) / 2 + 0.3); } }); st.ev.push(['clr']); }
    function start() { reset(); st.phase = 'count'; st.cnt = 3.3; }
    function emit(e) { st.ev.push(e); }
    /* 이 눈을 내 눈으로 막을 수 있나 / 같이 던지면 커지는 친구인가 */
    const canBlock = (b, c) => (st.mode === 'int' ? b.p * c.p < 0 || Math.abs(c.p) > Math.abs(b.p) : b.f === c.f);
    const pal = (m, c) => m.f === c.f && (st.mode !== 'int' || m.p * c.p > 0);
    function botThink(c) {
      const T = c.team, my = ROW[T], E = 1 - T; let tx = null;
      const mates0 = teamChars(T).sort((p, q) => p.id - q.id), home = ((mates0.indexOf(c) + 0.5) / Math.max(1, mates0.length)) * (FW - 240) + 120;
      const inc = []; for (const b of st.balls.values()) if (b.team === E) { const d = Math.abs(b.y - my); if ((T === 0 ? b.y < my : b.y > my) && d < 820) inc.push([b, d / BS]); }
      /* 피하기: 동류항이 아닌 눈덩이가 곧 맞을 때 */
      const danger = inc.filter(([b, t]) => t < 0.9 && !canBlock(b, c) && Math.abs(b.x - c.x) < b.r + CR + 14);
      if (danger.length && Math.random() < 0.8) {
        const [b] = danger.sort((p, q) => p[1] - q[1])[0]; const gap = b.r + CR + 40;
        const l = b.x - gap, r = b.x + gap; tx = (l < 60 ? false : r > FW - 60 ? true : Math.abs(l - c.x) < Math.abs(r - c.x)) ? l : r;
      } else {
        /* 막기: 같은 동류항 눈덩이 밑으로 */
        const like = inc.filter(([b, t]) => canBlock(b, c) && t > 0.35 && t < 2.2 && Math.abs(b.x - c.x) < CS * (t - 0.25) && Math.abs(b.x - home) < 420).sort((p, q) => p[1] - q[1]);
        if (like.length && Math.random() < 0.7) tx = like[0][0].x + rnd(-6, 6);
        else {
          /* 합체: 가끔 같은 동류항 친구 옆에 붙기 */
          if (c.buddyT > st.gt && c.buddy != null && st.chars[c.buddy]) { c.tx = clamp(st.chars[c.buddy].x + c.buddyDx, CR, FW - CR); return; }
          if (Math.random() < 0.06) { const mates = teamChars(T).filter((m) => m !== c && pal(m, c) && Math.abs(m.x - home) < 450); if (mates.length) { const m = mates[Math.floor(Math.random() * mates.length)]; c.buddy = m.id; c.buddyDx = (Math.random() < 0.5 ? -1 : 1) * rnd(25, 45); c.buddyT = st.gt + rnd(2, 4); } }
          /* 공격: 자기 구역(홈) 근처의 상대를 노려서 한곳에 몰리지 않게 */
          if (!c.aim || !st.chars[c.aim] || Math.random() < 0.06) { const en = teamChars(E).filter((e) => Math.abs(e.x - home) < 390); c.aim = en.length ? en[Math.floor(Math.random() * en.length)].id : null; }
          const en = c.aim != null ? st.chars[c.aim] : null; tx = en && Math.abs(en.x - home) < 540 ? en.x + rnd(-20, 20) : home + rnd(-90, 90);
        }
      }
      c.tx = clamp(tx, CR, FW - CR);
    }
    function tick(dt) {
      if (st.phase === 'count') { st.cnt -= dt; if (st.cnt <= 0) { st.phase = 'play'; } }
      const moving = st.phase !== 'end';
      if (moving) for (const c of st.chars) {
        if (!c) continue;
        let d = c.dir;
        if (c.kind === 'bot') { if ((c.think -= dt) <= 0) { c.think = rnd(0.16, 0.32); if (st.phase === 'play') botThink(c); else if (Math.random() < 0.05) c.tx = clamp(c.x + rnd(-150, 150), CR, FW - CR); } d = c.tx == null || Math.abs(c.tx - c.x) < 8 ? 0 : Math.sign(c.tx - c.x); }
        c.x = clamp(c.x + d * CS * dt, CR, FW - CR);
      }
      if (st.phase !== 'play') return;
      st.gt += dt; if (st.limit) st.tl -= dt;
      const gt = st.gt;
      /* 던지기: 수 v에 대해 v/2초마다 1개 (1이면 1초에 2개) */
      for (const c of st.chars) {
        if (!c) continue; c.cd -= dt;
        if (c.cd <= 0) {
          c.cd += val(c.f, c.p, c.q) / 2;
          const b = { id: nid++, team: c.team, x: c.x, t0: gt, y0: c.team === 0 ? ROW[0] - 44 : ROW[1] + 44, f: c.f, p: c.p, q: c.q, own: c.id };
          st.balls.set(b.id, b); c.lt = now();
          emit(['b', b.id, b.team, Math.round(b.x), +gt.toFixed(3), b.f, b.p, b.q, b.own]);
        }
      }
      const A = [], B = [];
      for (const b of st.balls.values()) { b.y = ballY(b, gt); b.r = radOf(b.f, b.p, b.q); (b.team ? B : A).push(b); }
      const kill = (b) => { b.dead = true; st.balls.delete(b.id); emit(['k', b.id]); };
      /* 합체: 우리 팀 눈덩이끼리 겹치면 동류항은 더해져 하나로 커짐 */
      for (const L of st.mode === 'mul' ? [] : [A, B]) {
        for (let i = 0; i < L.length; i++) {
          const a = L[i]; if (a.dead) continue;
          for (let j = i + 1; j < L.length; j++) {
            const b = L[j]; if (b.dead || a.f !== b.f || (a.mc || 0) + (b.mc || 0) >= 2) continue;
            const rr = a.r + b.r, dx = a.x - b.x, dy = a.y - b.y;
            if (Math.abs(dy) > rr || Math.abs(dx) > rr || dx * dx + dy * dy > rr * rr) continue;
            const va = val(a.f, a.p, a.q), vb = val(b.f, b.p, b.q), big = va >= vb ? a : b, sm = big === a ? b : a, sv = Math.min(va, vb);
            const bp = big.p, bq = big.q;
            let np = big.p * sm.q + sm.p * big.q, nq = big.q * sm.q; const gg = gcd(np, nq); np /= gg; nq /= gg;
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            big.x = (a.x * va + b.x * vb) / (va + vb); big.t0 = (a.t0 * va + b.t0 * vb) / (va + vb); big.y = ballY(big, gt);
            big.p = np; big.q = nq; big.r = radOf(big.f, np, nq); big.mc = (a.mc || 0) + (b.mc || 0) + 1;
            /* 정수: 우리 편끼리도 더해서 0이 되면 사라짐 */
            if (np === 0) { emit(['c', Math.round(mx), Math.round(my), a.f, bp, bq, sm.p, sm.q, 0, 0]); kill(a); kill(b); break; }
            const oa = st.chars[a.own], ob = st.chars[b.own]; if (a.p * b.p > 0 || a.f !== 10) { if (oa) oa.mrg += sv; if (ob && ob !== oa) ob.mrg += sv; }
            emit(['m', big.id, sm.id, np, nq, Math.round(big.x), +big.t0.toFixed(3), Math.round(mx), Math.round(my), a.f, bp, bq, sm.p, sm.q]);
            kill(sm); if (a.dead) break;
          }
        }
      }
      /* 맞부딪힘: 동류항이면 큰 수 − 작은 수, 아니면 그냥 지나감 */
      for (const a of A) {
        if (a.dead) continue;
        for (const b of B) {
          if (b.dead || a.f !== b.f) continue;
          const rr = a.r + b.r, dx = a.x - b.x, dy = a.y - b.y;
          if (Math.abs(dy) > rr || Math.abs(dx) > rr || dx * dx + dy * dy > rr * rr) continue;
          if (st.mode === 'int') {
            /* 정수: 두 수를 더함. 합은 절댓값이 큰 눈이 가던 쪽으로(절댓값이 같으면 먼저 던진 눈이 가던 쪽으로), 합이 0이면 사라짐 */
            const aa = Math.abs(a.p), ab = Math.abs(b.p), big = aa !== ab ? (aa > ab ? a : b) : a.t0 <= b.t0 ? a : b, sm = big === a ? b : a, sv = Math.abs(sm.p), np = a.p + b.p;
            const ob = st.chars[big.own], os = st.chars[sm.own]; if (ob) ob.blk += sv; if (os && a.p * b.p < 0) os.blk += sv;
            emit(['c', Math.round((a.x + b.x) / 2), Math.round((a.y + b.y) / 2), a.f, big.p, 1, sm.p, 1, np, np ? 1 : 0]);
            if (!np) { kill(a); kill(b); break; }
            big.p = np; big.r = radOf(big.f, np, 1); emit(['u', big.id, np, 1]); kill(sm); if (a.dead) break; continue;
          }
          const va = a.p / a.q, vb = b.p / b.q, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          const big = va >= vb ? a : b, sm = big === a ? b : a, sv = val(sm.f, sm.p, sm.q);
          const oa = st.chars[a.own], ob = st.chars[b.own]; if (oa) oa.blk += sv; if (ob) ob.blk += sv;
          if (st.mode === 'mul') { let xp = a.p * b.p * a.f, xq = a.q * b.q; const g2 = gcd(xp, xq); xp /= g2; xq /= g2; if (oa) oa.blk += val(big.f, big.p, big.q) - sv; if (ob) ob.blk += val(big.f, big.p, big.q) - sv; emit(['x', Math.round(mx), Math.round(my), a.f, a.p, a.q, b.p, b.q, xp, xq]); kill(a); kill(b); break; }
          if (va === vb) { emit(['c', Math.round(mx), Math.round(my), a.f, big.p, big.q, sm.p, sm.q, 0, 0]); kill(a); kill(b); break; }
          let np = big.p * sm.q - sm.p * big.q, nq = big.q * sm.q; const gg = gcd(np, nq); np /= gg; nq /= gg;
          emit(['c', Math.round(mx), Math.round(my), a.f, big.p, big.q, sm.p, sm.q, np, nq]);
          big.p = np; big.q = nq; big.r = radOf(big.f, np, nq); emit(['u', big.id, np, nq]);
          kill(sm); if (a.dead) break;
        }
      }
      /* 명중: 상대 줄에 닿으면 그 수만큼 팀 체력이 줄어듦 */
      for (const b of [...A, ...B]) {
        if (b.dead) continue;
        const E = 1 - b.team, ry = ROW[E];
        if (Math.abs(b.y - ry) < b.r + 26) {
          let hit = null, hd = 1e9;
          for (const c of st.chars) { if (!c || c.team !== E) continue; const d = Math.abs(c.x - b.x); if (d < b.r + CR * 0.85 && d < hd) { hd = d; hit = c; } }
          if (hit) {
            const v = val(b.f, b.p, b.q); st.hp[E] = Math.max(0, st.hp[E] - v); hit.hitT = now();
            const o = st.chars[b.own]; if (o) o.dmg += v;
            emit(['h', hit.id, Math.round(b.x), b.f, b.p, b.q]); kill(b); continue;
          }
        }
        if (b.y < -90 || b.y > FH + 90) kill(b);
      }
      if (st.hp[0] <= 0 || st.hp[1] <= 0) end(st.hp[0] <= 0 ? 1 : 0);
      else if (st.limit && st.tl <= 0) end(st.hp[0] === st.hp[1] ? -1 : st.hp[0] > st.hp[1] ? 0 : 1);
    }
    function end(w) { st.phase = 'end'; st.win = w; st.tl = Math.max(0, st.tl); }
    function update(dt) {
      acc = Math.min(acc + dt, 0.25);
      while (acc >= STEP) { tick(STEP); acc -= STEP; }
      st.gtNow = st.gt + (st.phase === 'play' ? acc : 0);
    }
    return { st, add, remove, join, fillBots, start, reset, update, end, teamChars };
  }

  /* ---------- 선생님 화면 ---------- */
  const CSS = `
.snow { display: grid; gap: 14px; color: #16243a; }
.snow-top { display: grid; grid-template-columns: 230px 1fr 1fr; gap: 12px; align-items: stretch; }
.snow-join, .snow-team { background: #fff; border-radius: 16px; padding: 12px 14px; box-shadow: 0 4px 0 #b7d0e7, 0 10px 24px rgba(17,44,80,.12); }
.snow-join { text-align: center; display: flex; flex-direction: column; gap: 6px; align-items: center; justify-content: center; }
.snow-qr { width: 170px; height: 170px; display: grid; place-items: center; background: #fff; border-radius: 10px; }
.snow-qr svg, .snow-qr img { width: 100%; height: 100%; }
.snow-codelbl { font-weight: 900; color: #2f6fed; font-size: 1rem; margin-top: 2px; }
.snow-code { font: 900 3.4rem/1 var(--sans); letter-spacing: .14em; color: #16243a; text-shadow: 0 3px 0 #d8e3f2; }
.snow-url { font-weight: 800; color: #3b4b63; font-size: .95rem; line-height: 1.3; word-break: break-all; }
.snow-net { font-size: .88rem; font-weight: 700; color: #6b7a90; line-height: 1.35; }
.snow-net.err { color: #c9483a; }
.snow-team { border-top: 8px solid var(--tc); }
.snow-team h4 { margin: 0 0 8px; display: flex; justify-content: space-between; align-items: center; font-size: 1.25rem; color: var(--tc); }
.snow-team h4 small { color: #6b7a90; font-size: .95rem; }
.snow-slots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.snow-slot { display: flex; align-items: center; gap: 6px; padding: 4px 6px; border-radius: 12px; background: #f1f4f8; font-size: .92rem; font-weight: 700; min-height: 46px; min-width: 0; }
.snow-slot .nm { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #16243a; }
.snow-slot.empty .nm { color: #a3adbb; font-weight: 600; }
.snow-slot.bot .nm { color: #6b7a90; }
.snow-slot.off { opacity: .5; }
.snow-slot button { border: 0; background: none; color: #9aa6b6; font-size: 1rem; cursor: pointer; padding: 0 2px; }
.snow-chip { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; height: 34px; padding: 0 8px; border-radius: 17px; font-weight: 900; font-size: 1rem; flex: none; }
.snow-chip.big { min-width: 76px; height: 56px; border-radius: 28px; font-size: 1.6rem; padding: 0 14px; }
.snow-chip .fr { font-size: .8em; }
.snow-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.snow-bar label { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; }
.snow-bar select { font: inherit; font-weight: 700; padding: 8px 10px; border-radius: 10px; border: 1px solid #afd1e8; background: #fff; color: #112135; }
.snow-bar .snow-gap { flex: 1; }
.snow-go { font-size: 1.2rem !important; padding: 12px 28px !important; }
.snow-arena { position: relative; background: #0c1526; border-radius: 18px; overflow: hidden; box-shadow: 0 8px 0 #0a101c, 0 22px 50px rgba(0,0,0,.35); display: flex; align-items: center; justify-content: center; }
.snow-arena canvas { display: block; }
.snow-arena:fullscreen { border-radius: 0; box-shadow: none; }
.snow-over { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(8,16,30,.5); padding: 16px; }
.snow-over[hidden] { display: none; }
.snow-card { background: #fff; color: #16243a; border-radius: 22px; padding: 20px 26px; width: min(760px, 100%); text-align: center; box-shadow: 0 8px 0 #c9d6e6, 0 30px 60px rgba(0,0,0,.4); max-height: 100%; overflow: auto; }
.snow-card h3 { margin: 0 0 4px; font-size: 2.2rem; font-family: var(--title); }
.snow-card .hp { font-size: 1.15rem; font-weight: 800; color: #475569; margin-bottom: 10px; }
.snow-mvp { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; text-align: left; margin: 10px 0 14px; }
.snow-mvp div { background: #f1f5fa; border-radius: 14px; padding: 10px 12px; }
.snow-mvp b { display: block; margin-bottom: 4px; }
.snow-mvp p { margin: 3px 0; display: flex; align-items: center; gap: 8px; font-weight: 700; }
.snow-num { white-space: nowrap; }
.snow-num b { display: inline; margin: 0 .04em 0 0; font-size: 1.25em; line-height: 1; }
.snow-num i { font-family: Georgia, 'Times New Roman', serif; font-size: 1.12em; }
.snow-num sup { font-size: .66em; line-height: 0; vertical-align: .5em; }
.snow-oneline { background: #fff; border-radius: 14px; padding: 10px 16px; font-size: 1.2rem; font-weight: 800; line-height: 1.5; box-shadow: 0 3px 0 #c3daea; }
.snow-legend { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; font-weight: 700; font-size: .98rem; }
.snow-legend span.k { display: inline-flex; align-items: center; gap: 6px; }
.snow-legend i { width: 22px; height: 22px; border-radius: 50%; display: inline-block; }
.snow-legend .snow-num i { width: auto; height: auto; border-radius: 0; display: inline; }
.snow-rule { background: #fff; border-radius: 14px; padding: 12px 16px; font-size: 1.02rem; line-height: 1.6; box-shadow: 0 3px 0 #c3daea; }
.snow-rule ol { margin: 0; padding-left: 1.3em; }
.snow.playing .snow-top { display: none; }
.snow-gap { flex: 1; }
@media (max-width: 1100px) { .snow-top { grid-template-columns: 1fr 1fr; } .snow-join { grid-column: 1 / -1; flex-direction: row; flex-wrap: wrap; } }
@media (max-width: 700px) { .snow-top { grid-template-columns: 1fr; } .snow-slots { grid-template-columns: repeat(2, minmax(0, 1fr)); } .snow-mvp { grid-template-columns: 1fr; } }
/* 휴대폰 조종기 */
body.play-mode .topbar, body.play-mode #fx, body.play-mode #plbar, body.play-mode footer { display: none !important; }
body.play-mode { background: #0a4a8a; overflow: hidden; touch-action: manipulation; }
.sp { position: fixed; inset: 0; display: flex; flex-direction: column; color: #eef4ff; font-family: var(--sans); background: radial-gradient(900px 500px at 50% 0, #2488e0, #0a4a8a); z-index: 50; user-select: none; -webkit-user-select: none; }
.sp-join { margin: auto; width: min(440px, 92vw); background: #fff; color: #16243a; border-radius: 24px; padding: 22px; display: grid; gap: 12px; box-shadow: 0 8px 0 #c3d2e6, 0 30px 60px rgba(0,0,0,.45); max-height: 96vh; overflow: auto; }
.sp-join h2 { margin: 0; font-family: var(--title); font-size: 1.7rem; text-align: center; }
.sp-join p { margin: 0; color: #55657c; font-weight: 600; text-align: center; line-height: 1.45; }
.sp-join label { font-weight: 800; display: grid; gap: 4px; min-width: 0; }
.sp-join > * { min-width: 0; }
.sp-join input { font: inherit; font-size: 1.35rem; font-weight: 800; padding: 10px 14px; border-radius: 14px; border: 2px solid #c8d3e0; color: #16243a; background: #f7f9fc; width: 100%; min-width: 0; user-select: text; -webkit-user-select: text; }
.sp-team { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.sp-team button { font: inherit; font-weight: 800; padding: 10px 4px; border-radius: 12px; border: 2px solid #d2dbe7; background: #f4f7fb; color: #33445c; }
.sp-team button.on { border-color: var(--tc, #16243a); background: var(--tc, #16243a); color: #fff; }
.sp-nums { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.sp-nums .note { grid-column: 1 / -1; color: #6b7a90; font-weight: 700; font-size: .92rem; text-align: center; padding: 6px 0; }
.sp-num { font: inherit; border: 2px solid transparent; background: #f2f5f9; border-radius: 12px; padding: 6px 2px 4px; display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: .72rem; font-weight: 800; color: #6b7a90; min-width: 0; }
.sp-num .snow-chip { min-width: 0; width: 100%; max-width: 54px; height: 32px; font-size: .9rem; padding: 0 3px; }
.sp-num.on { border-color: var(--tc, #16243a); background: #eef7fe; color: #16243a; }
.sp-num:disabled { opacity: .32; }
.sp-go { font: inherit; font-size: 1.4rem; font-weight: 900; padding: 14px; border-radius: 16px; background: #2f6fed; color: #fff; border: 0; box-shadow: 0 6px 0 #16409e; }
.sp-go:active { transform: translateY(4px); box-shadow: 0 2px 0 #16409e; }
.sp-msg { text-align: center; font-weight: 800; min-height: 1.4em; color: #c9483a; }
.sp-game { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.sp-cv { display: flex; justify-content: center; flex: none; }
.sp-cv canvas { display: block; }
.sp-info { display: flex; align-items: center; justify-content: center; gap: 12px; padding: 10px 12px; font-weight: 800; flex-wrap: wrap; text-align: center; }
.sp-info .t { font-size: 1.05rem; }
.sp-info small { display: block; color: #b8c6dc; font-weight: 700; font-size: .9rem; }
.sp-rule { margin: 0 14px 8px; background: rgba(255,255,255,.14); border-radius: 12px; padding: 8px 12px; font-weight: 700; font-size: .95rem; line-height: 1.45; text-align: center; }
.sp-rule:empty, .sp.land .sp-rule { display: none; }
.sp-stats { flex: 1; display: flex; flex-direction: column; gap: 8px; padding: 0 14px; min-height: 0; overflow: hidden; }
.sp-st3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.sp-st3 div { background: rgba(255,255,255,.07); border-radius: 14px; padding: 8px 4px; display: flex; flex-direction: column; align-items: center; }
.sp-st3 small, .sp-fr small { color: #b8c6dc; font-weight: 700; font-size: .78rem; }
.sp-st3 b { font-size: 1.5rem; color: #fff; }
.sp-st3 em { font-style: normal; font-size: .75rem; color: #ffd34d; font-weight: 800; }
.sp-fr { background: rgba(255,255,255,.05); border-radius: 14px; padding: 8px 10px; }
.sp-fr div { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.sp-fr span { background: rgba(255,255,255,.12); border-radius: 999px; padding: 2px 10px; font-weight: 800; font-size: .9rem; }
.sp-fr span.near { background: #ffd34d; color: #16243a; }
.sp-fr .none { color: #8394ab; font-size: .85rem; }
.sp.land .sp-stats { display: none; }
.snow-mul { background: #eaf6fe; border: 1px solid #b6e2ff; border-radius: 12px; padding: 10px 14px; margin: 8px 0; color: #233b5a; }
.snow-mul[hidden] { display: none; }
.sp-pad { flex: none; height: min(26vh, 210px); display: grid; grid-template-columns: 1fr 1fr; gap: 14px; padding: 8px 14px 16px; margin-top: auto; }
.sp-pad button { font-size: 1.7rem; font-weight: 900; border-radius: 26px; border: 0; color: #fff; background: linear-gradient(#41598a, #25385a); box-shadow: 0 9px 0 #111a2b, inset 0 2px 0 rgba(255,255,255,.2); touch-action: none; }
.sp-pad button.on { transform: translateY(7px); box-shadow: 0 2px 0 #111a2b; background: linear-gradient(var(--tl), var(--tc)); }
.sp-state { position: fixed; left: 50%; top: 10px; transform: translateX(-50%); background: rgba(201,72,58,.92); color: #fff; font-weight: 800; padding: 6px 14px; border-radius: 999px; z-index: 60; }
.sp-state[hidden] { display: none; }
.sp.land .sp-game { display: block; position: relative; }
.sp.land .sp-info { position: absolute; top: 0; left: 0; right: 0; padding: 4px; pointer-events: none; }
.sp.land .sp-info .t, .sp.land .sp-info .snow-chip { display: none; }
.sp.land .sp-pad { position: absolute; inset: auto 0 0 0; padding: 10px; pointer-events: none; display: flex; justify-content: space-between; height: auto; }
.sp.land .sp-pad button { pointer-events: auto; width: 12vw; height: 24vh; opacity: .82; }
`;

  function fitCanvas(cv, wrap, maxH, caps) {
    const lv = cv._q || 0, cap = (caps || [1920, 1600, 1280])[lv], dpr = Math.min(2, devicePixelRatio || 1) * [1, 0.85, 0.7][lv];
    const aw = wrap.clientWidth, ah = maxH || wrap.clientHeight || aw * 9 / 16;
    let w = Math.min(aw, ah * 16 / 9); w = Math.max(200, Math.floor(w));
    const hh = Math.floor(w * 9 / 16);
    cv.style.width = w + 'px'; cv.style.height = hh + 'px';
    const pw = Math.min(cap, Math.round(w * dpr)), ph = Math.round(pw * 9 / 16);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  }

  const RULE_INT = `<ol>
<li>캐릭터는 <b>좌우로만</b> 움직이고, 자기 수가 적힌 눈덩이를 자동으로 던져요.</li>
<li>상대 줄의 캐릭터가 맞으면 눈에 적힌 수의 <b>절댓값만큼</b> 상대 팀 체력이 줄어요. −3에 맞아도 3만큼 줄어요. 캐릭터는 쓰러지지 않아요.</li>
<li>눈과 눈이 부딪히면 두 수를 <b>더한</b> 눈이 돼요. 예) (+5) + (−2) = +3, (−1) + (−3) = −4</li>
<li>더한 눈은 <b>절댓값이 큰 눈</b>이 가던 쪽으로 계속 날아가요. 두 절댓값이 같으면 먼저 던진 눈이 가던 쪽이에요.</li>
<li>절댓값이 같고 부호가 다르면 합이 <b>0</b>이라 둘 다 사라져요. 예) (+3) + (−3) = 0</li>
<li>우리 팀 눈끼리 겹쳐도 더해져요(최대 3개까지). 부호가 같은 친구 옆에서 던지면 커지고, 부호가 다른 친구 옆에서 던지면 작아져요.</li></ol>`;
  const RULE_POLY = `<ol>
<li>캐릭터는 <b>좌우로만</b> 움직이고, 자기 식이 적힌 눈덩이를 자동으로 던져요.</li>
<li>상대 줄의 캐릭터가 맞으면 눈에 적힌 식의 <b>계수만큼</b> 상대 팀 체력이 줄어요. 캐릭터는 쓰러지지 않아요.</li>
<li><b>동류항</b>은 문자와 차수가 각각 같은 항이에요. 마주 오는 눈덩이가 동류항이면 부딪혀서 <b>빼져요</b>. 예) ${numHTML(23, 3, 1)} − ${numHTML(23, 1, 1)} = ${numHTML(23, 2, 1)}</li>
<li>우리 팀 눈덩이끼리 겹치면 동류항은 <b>더해져</b> 하나로 커져요(최대 3개까지). 예) ${numHTML(24, 2, 1)} + ${numHTML(24, 1, 1)} = ${numHTML(24, 3, 1)}</li>
<li>${numHTML(21, 1, 1)}와 ${numHTML(23, 1, 1)}, ${numHTML(21, 1, 1)}와 ${numHTML(24, 1, 1)}처럼 문자나 차수가 다르면 그냥 <b>통과</b>해요. 막을 수 있는 눈과 피해야 할 눈을 구별하세요!</li></ol>`;
  function hostMount(el, base = 'add') {
    M.addCss('snow', CSS);
    const game = createGame(base), st = game.st, real = base === 'add', PL = playOf(base);
    let peer = null, code = '', alive = true, raf = 0, netOk = false;
    const conns = new Map(), cids = new Map(), offT = new Map();
    const keys = { a: 0, d: 0, l: 0, r: 0 };
    let kb = [null, null];

    /* 입장 상자 */
    const qrBox = h('div', { class: 'snow-qr' }), codeEl = h('div', { class: 'snow-code' }, '····'), urlEl = h('div', { class: 'snow-url' }), netEl = h('div', { class: 'snow-net' }, '방을 여는 중…');
    const joinBox = h('div', { class: 'snow-join' }, h('b', null, '휴대폰으로 입장'), qrBox, h('div', { class: 'snow-codelbl' }, '방 코드'), codeEl, urlEl, netEl);
    const teamBox = [0, 1].map((T) => { const box = h('div', { class: 'snow-team', style: { '--tc': TEAM[T].c } }); return box; });
    const top = h('div', { class: 'snow-top' }, joinBox, teamBox[0], teamBox[1]);

    /* 조작 막대 */
    const botSel = h('select', { title: '빈자리를 로봇으로 채워요' }, [0, 3, 5, 8, 10, 15].map((n) => h('option', { value: n }, n ? '팀당 ' + n + '명까지' : '로봇 없음')));
    const limSel = h('select', null, [[120, '2분'], [180, '3분'], [300, '5분'], [0, '시간 제한 없음']].map(([v, t]) => h('option', { value: v }, t)));
    limSel.value = '180';
    const hpSel = h('select', { title: '길게 하려면 체력을 늘려요' }, [100, 200, 300].map((v) => h('option', { value: v }, v)));
    hpSel.onchange = () => { st.maxHp = +hpSel.value; if (st.phase === 'lobby') st.hp = [st.maxHp, st.maxHp]; };
    const modeSel = h('select', { title: '부딪힐 때 계산 규칙' }, [['add', '덧셈·뺄셈'], ['mul', '곱셈']].map(([v, t]) => h('option', { value: v }, t)));
    modeSel.onchange = () => { st.mode = modeSel.value; ruleMode(); };
    let patOn = !!(M.cvd && M.cvd()); M.snowPat(patOn);
    const patBox = h('input', { type: 'checkbox', checked: patOn, onchange: () => { patOn = patBox.checked; M.snowPat(patOn); try { localStorage.setItem('jm-cvd', JSON.stringify(patOn)); document.body.classList.toggle('cvd', patOn); } catch (e) {} patLeg.hidden = !patOn; } });
    const kbBtn = [0, 1].map((T) => h('button', { class: 'btn', onclick: () => toggleKb(T) }));
    const goBtn = h('button', { class: 'btn primary snow-go', onclick: () => go() }, '눈싸움 시작');
    const stopBtn = h('button', { class: 'btn', onclick: () => toLobby() }, '대기실로');
    const fullBtn = h('button', { class: 'btn', onclick: () => full() }, '전체 화면');
    const newBtn = h('button', { class: 'btn', title: '방 코드를 새로 만들어요', onclick: () => newRoom() }, '새 방 열기');
    const bar = h('div', { class: 'snow-bar' }, goBtn, stopBtn, h('label', null, '로봇', botSel), h('label', null, '시간', limSel), h('label', null, '팀 체력', hpSel), real ? h('label', null, '규칙', modeSel) : null, base === 'poly' ? null : h('label', { title: '색을 구별하기 어려운 학생을 위해 눈덩이에 무늬를 넣어요' }, patBox, '무늬'), kbBtn[0], kbBtn[1], h('span', { class: 'snow-gap' }), newBtn, fullBtn);

    /* 경기장 */
    const cv = h('canvas', { 'aria-label': '눈싸움 경기장' });
    const over = h('div', { class: 'snow-over', hidden: true });
    const arena = h('div', { class: 'snow-arena' }, cv, over);
    const patLeg = h('span', { hidden: !patOn, style: { fontWeight: 800 } }, real ? '· 무늬: √2 빗금, √3 점, √5 격자, √7 동심원' : '· 무늬: 음의 정수에 가로줄');
    const legend = h('div', { class: 'snow-legend' }, h('b', null, '눈 색깔'), ...(real ? [1, 2, 3, 5, 7] : base === 'int' ? [10, 11] : [21, 22, 23, 24, 25]).map((f) => h('span', { class: 'k' }, h('i', { style: chipCss(f) }), h('span', { class: 'snow-num', html: FAM[f].html ? FAM[f].html + ' 동류항' : FAM[f].name }))),
      patLeg, h('span', null, real ? '· 눈 크기 = 수의 크기 · 큰 수일수록 천천히 던져요 (1이면 1초에 2개)' : base === 'int' ? '· 눈 크기 = 절댓값 · 절댓값이 클수록 천천히 던져요 (절댓값이 1이면 1초에 2개)' : '· 눈 크기 = 계수 · 계수가 클수록 천천히 던져요 (계수가 1이면 1초에 2개)'), h('span', null, '· 30명이면 한 판이 30초 안팎이라, 길게 하려면 팀 체력을 200·300으로 늘려요'));
    const rule = h('div', { class: 'snow-rule', html: base === 'int' ? RULE_INT : base === 'poly' ? RULE_POLY : `<ol>
<li>캐릭터는 <b>좌우로만</b> 움직이고, 자기 수가 적힌 눈덩이를 자동으로 던져요.</li>
<li>상대 줄의 캐릭터가 맞으면 그 <b>수만큼</b> 상대 팀 체력(기본 100)이 줄어요. 캐릭터는 쓰러지지 않아요.</li>
<li>마주 오는 눈덩이가 <b>동류항</b>이면 부딪혀서 빼져요. 예) 2${M.r(2)} − ${M.r(2)} = ${M.r(2)} 만큼 남아서 계속 날아가요.</li>
<li>동류항이 아니면(예: ${M.r(2)}와 ${M.r(3)}, ${M.r(5)}와 2) 그냥 <b>통과</b>해요. 막을 수 있는 눈과 피해야 할 눈을 구별하세요!</li>
<li><b>합체!</b> 우리 팀 눈덩이끼리 겹치면 동류항은 <b>더해져</b> 하나로 커져요(최대 3개까지). 예) ${M.r(2)} + 2${M.r(2)} = 3${M.r(2)}. 동류항 친구 옆에 붙어서 함께 던져 보세요.</li></ol>` });
    const mulLi = h('div', { class: 'snow-mul', hidden: true, html: '<b>곱셈 모드</b> 마주 오는 눈덩이가 동류항이면 부딪혀서 <b>곱해져요</b>. 동류항끼리 곱하면 언제나 유리수가 되어 두 눈덩이가 함께 사라져요. 예) 2' + M.r(3) + ' × ' + M.fr(1, 2) + M.r(3) + ' = 3, ' + M.r(5) + ' × 2' + M.r(5) + ' = 10. 동류항이 아니면(' + M.r(2) + ' × ' + M.r(3) + ' = ' + M.r(6) + ' 무리수) 그냥 통과해요. 곱셈 모드에서는 합체가 없어요.' });
    const ruleMode = () => { mulLi.hidden = st.mode !== 'mul'; };
    const root = h('div', { class: 'snow' }, top, bar, PL.rule ? h('div', { class: 'snow-oneline' }, PL.rule) : null, arena, legend, mulLi, rule);
    root._game = game;
    el.append(root);

    const render = makeRenderer(cv);
    const fit = () => fitCanvas(cv, arena, document.fullscreenElement === arena ? arena.clientHeight : Math.min(innerHeight * 0.82, arena.clientWidth * 9 / 16));
    const ro = new ResizeObserver(fit); ro.observe(arena); fit(); cv._refit = fit;
    root._bench = (n) => { const ts = []; for (let i = 0; i < n; i++) { const t0 = performance.now(); game.update(1 / 60); render(st, Object.assign({}, view, { code: '1234', lobbyMsg: '' })); st.ev.length = 0; ts.push(performance.now() - t0); } ts.sort((a, b) => a - b); return { w: cv.width, h: cv.height, q: render.quality, avg: +(ts.reduce((a, b) => a + b, 0) / n).toFixed(2), p90: +ts[Math.floor(n * 0.9)].toFixed(2), balls: st.balls.size }; };

    function full() { if (document.fullscreenElement) document.exitFullscreen(); else arena.requestFullscreen && arena.requestFullscreen().catch(() => {}); }
    function toggleKb(T) {
      if (kb[T] && st.chars[kb[T]] && st.chars[kb[T]].kind === 'key') { game.remove(kb[T]); kb[T] = null; }
      else { const c = game.join(T, T ? '←→ 키' : 'A·D 키', 'key'); if (c) kb[T] = c.id; }
      game.fillBots(+botSel.value); drawRoster();
    }
    botSel.onchange = () => { game.fillBots(+botSel.value); drawRoster(); };
    limSel.onchange = () => { st.limit = +limSel.value; if (st.phase === 'lobby') st.tl = st.limit; };
    function go() {
      if (!st.chars.some((c) => c && c.team === 0) || !st.chars.some((c) => c && c.team === 1)) { flashMsg('두 팀에 한 명 이상씩 있어야 해요. 휴대폰으로 입장하거나 로봇을 채워 주세요.'); return; }
      st.limit = +limSel.value; st.maxHp = +hpSel.value; game.start(); over.hidden = true; root.classList.add('playing'); arena.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function toLobby() { game.reset(); st.phase = 'lobby'; st.tl = st.limit; over.hidden = true; root.classList.remove('playing'); }
    let msgT = 0; const flashMsg = (m) => { view.lobbyMsg = m; clearTimeout(msgT); msgT = setTimeout(() => { view.lobbyMsg = ''; }, 3500); };

    function drawRoster() {
      teamBox.forEach((box, T) => {
        M.clear(box);
        const list = game.teamChars(T), hum = list.filter((c) => c.kind !== 'bot').length;
        box.append(h('h4', null, TEAM[T].name + (T ? ' (위쪽)' : ' (아래쪽)'), h('small', null, '사람 ' + hum + ' · 로봇 ' + (list.length - hum))));
        const g = h('div', { class: 'snow-slots' });
        NUMS.forEach((_, i) => {
          const [f, p, q] = numOf(st.mode, T * 15 + i), c = st.chars[T * 15 + i];
          const nm = !c ? '빈자리' : c.kind === 'bot' ? '로봇' : (c.name || '이름 없음');
          const x = c && c.kind !== 'bot' ? h('button', { title: '내보내기', onclick: () => kick(c.id) }, '×') : null;
          g.append(h('div', { class: 'snow-slot' + (!c ? ' empty' : c.kind === 'bot' ? ' bot' : '') + (c && c.on === false ? ' off' : '') }, chip(f, p, q), h('span', { class: 'nm' }, nm), x));
        });
        box.append(g);
      });
      kbBtn.forEach((b, T) => { b.textContent = (kb[T] && st.chars[kb[T]] ? '키보드 빼기: ' : '키보드로 참가: ') + (T ? '주황 ←→' : '파랑 A·D'); });
    }
    function kick(id) {
      const c = st.chars[id]; if (!c) return;
      if (c.kind === 'key') { kb[c.team] = null; }
      for (const [cn, cid] of conns) if (cid === id) { try { cn.send({ t: 'kick' }); } catch (e) {} setTimeout(() => cn.close(), 200); conns.delete(cn); }
      for (const [k, v] of cids) if (v === id) cids.delete(k);
      game.remove(id); game.fillBots(+botSel.value); drawRoster();
    }
    let rosShown = 0;

    /* 키보드 */
    const kd = (e, v) => {
      if (e.target.closest && e.target.closest('input,select,textarea')) return;
      const k = e.key; let hit = true;
      if (k === 'a' || k === 'A' || k === 'ㅁ') keys.a = v; else if (k === 'd' || k === 'D' || k === 'ㅇ') keys.d = v;
      else if (k === 'ArrowLeft') keys.l = v; else if (k === 'ArrowRight') keys.r = v; else hit = false;
      if (hit && (kb[0] || kb[1])) e.preventDefault();
    };
    const onKd = (e) => kd(e, 1), onKu = (e) => kd(e, 0);
    addEventListener('keydown', onKd); addEventListener('keyup', onKu);

    /* 통신: ① WebRTC 직접 연결(PeerJS)  ② 공개 MQTT 중계(직접 연결이 막힐 때) */
    const relays = [], vconns = new Map(); let relayN = 0, netTried = false;
    const relayPub = (t, m, only) => { let ok = false; relays.forEach((r, i) => { if (only && !only.has(i)) return; if (r && r.up && r.pub(t, m)) ok = true; }); return ok; };
    function netText() {
      const list = [...conns.keys()], nR = list.filter((c) => c.relay).length, nP = list.length - nR, ready = netOk || relayN > 0;
      netEl.classList.toggle('err', !ready && netTried);
      netEl.textContent = ready ? '입장 준비 완료' + (list.length ? ` · 접속 ${list.length}명 (직접 ${nP} · 중계 ${nR})` : ` (직접 ${netOk ? '가능' : '불가'} · 중계 ${relayN}곳)`)
        : netTried ? '인터넷 연결을 확인해 주세요. 로봇·키보드로는 할 수 있어요.' : '방을 여는 중…';
    }
    function showCode() {
      codeEl.textContent = code;
      const link = location.href.split('#')[0] + '#/play/snow/' + code;
      const short = location.protocol.startsWith('http') ? location.host + '/snow' : '';
      urlEl.innerHTML = short ? `${short}<br>접속 후 코드 입력` : '같은 사이트 주소에서 접속';
      M.clear(qrBox);
      if (typeof qrcode !== 'undefined') { const qr = qrcode(0, 'M'); qr.addData(link); qr.make(); qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
    }
    let restored = false, peerTry = 0;
    function openRoom(fresh) {
      let sv = null; try { sv = JSON.parse(localStorage.getItem('jm-snow-room') || 'null'); } catch (e) {}
      if (!fresh && sv && Date.now() - sv.t < 3 * 3600e3 && /^\d{4}$/.test(sv.code)) { code = sv.code; restored = true; try { savedCids = JSON.parse(localStorage.getItem('jm-snow-cids') || '{}'); } catch (e) { savedCids = {}; } }
      else { code = String(1000 + Math.floor(Math.random() * 9000)); restored = false; savedCids = {}; try { localStorage.removeItem('jm-snow-cids'); } catch (e) {} }
      saveRoom(); peerTry = 0;
      showCode(); openRelays(); openPeer(); netText();
      setTimeout(() => { netTried = true; netText(); }, 9000);
    }
    let savedCids = {};
    const saveRoom = () => { try { localStorage.setItem('jm-snow-room', JSON.stringify({ code, t: Date.now() })); } catch (e) {} };
    const roomT = setInterval(() => { if (alive && /^\d{4}$/.test(code)) saveRoom(); }, 30000);
    function openRelays() {
      const my = code;
      BROKERS.forEach((url, i) => {
        const go = () => {
          if (!alive || code !== my) return;
          let was = false;
          relays[i] = mqtt(url, (t, m) => onRelay(m), (api) => { was = true; api.sub(TOP + my + '/u'); relayN = relays.filter((r) => r && r.up).length; netText(); },
            () => { relayN = relays.filter((r) => r && r.up).length; netText(); if (alive && code === my) setTimeout(go, was ? 2000 : 15000); });
          if (!relays[i]) setTimeout(go, 15000);
        };
        go();
      });
    }
    function newRoom() {
      if (conns.size && !confirm('지금 접속한 학생들의 연결이 끊기고 방 코드가 바뀌어요. 새 방을 열까요?')) return;
      for (const [cn, id] of conns) { try { cn.send({ t: 'bye' }); } catch (e) {} try { cn.close(); } catch (e) {} const c = st.chars[id]; if (c) { c.on = false; } }
      conns.clear(); vconns.clear(); cids.clear();
      st.chars.forEach((c) => { if (c && c.kind === 'human') game.remove(c.id); }); game.fillBots(+botSel.value);
      try { peer && peer.destroy(); } catch (e) {} peer = null; netOk = false;
      relays.forEach((r) => r && r.close()); relays.length = 0; relayN = 0;
      codeEl.textContent = '····'; openRoom(true); drawRoster();
    }
    function onRelay(m) {
      if (!m || typeof m !== 'object' || !m.cid) return;
      const cid = String(m.cid).slice(0, 24); let vc = vconns.get(cid);
      if (!vc) { if (m.t !== 'hi' && m.t !== 'q') return; vc = { relay: true, cid, open: true, last: now(), br: -1, send: (x) => relayPub(TOP + code + '/d/' + cid, x, vc.br >= 0 ? new Set([vc.br]) : null), close() { vc.open = false; vconns.delete(cid); } }; vconns.set(cid, vc); }
      vc.last = now(); if (Number.isInteger(m.br)) vc.br = m.br;
      if (m.t === 'bye') { vc.close(); onClose(vc); return; }
      onData(vc, m);
    }
    function openPeer() {
      if (typeof Peer === 'undefined') return;
      try { peer = new Peer(PFX + code, { debug: 0 }); } catch (e) { return; }
      peer.on('open', () => { netOk = true; netText(); });
      peer.on('error', (e) => {
        if (e.type === 'unavailable-id') { try { peer.destroy(); } catch (x) {} if (restored && peerTry++ < 8) { setTimeout(() => alive && openPeer(), 5000); return; } relays.forEach((r) => r && r.close()); relays.length = 0; relayN = 0; if (alive) openRoom(true); return; }
        netText();
      });
      peer.on('disconnected', () => { if (alive) setTimeout(() => { try { if (peer && !peer.destroyed) peer.reconnect(); } catch (e) {} }, 1500); });
      peer.on('connection', (conn) => {
        conn.on('data', (m) => onData(conn, m));
        conn.on('close', () => onClose(conn));
        conn.on('error', () => onClose(conn));
      });
    }
    function initMsg(id) {
      return { t: 'w', pat: patOn ? 1 : 0, mode: st.mode, sc: st.chars.map((c) => (c ? [Math.round(c.dmg * 10) / 10, Math.round(c.blk * 10) / 10, Math.round(c.mrg * 10) / 10] : 0)), me: id, ros: roster(), balls: [...st.balls.values()].map((b) => [b.id, b.team, Math.round(b.x), +b.t0.toFixed(3), b.f, b.p, b.q, b.own]), hp: st.hp, mx: st.maxHp, ph: st.phase, g: st.gtNow, tl: st.tl, lim: st.limit, cnt: st.cnt };
    }
    const roster = () => st.chars.filter(Boolean).map((c) => [c.id, c.name, c.kind[0], c.on === false ? 0 : 1]);
    function onData(conn, m) {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'hi') {
        let id = cids.get(m.cid), c = id != null ? st.chars[id] : null;
        if (!c || c.kind === 'bot') {
          const nm = String(m.name || '').slice(0, 8), T = m.team === 0 || m.team === 1 ? m.team : -1;
          const ix = T >= 0 && Number.isInteger(m.idx) && m.idx >= 0 && m.idx < 15 ? m.idx : -1;
          if (ix >= 0) {
            const cur = st.chars[T * 15 + ix];
            if (cur && cur.kind !== 'bot') { try { conn.send({ t: 'taken', s: freeInfo(), mode: st.mode }); } catch (e) {} return; }
            if (cur) game.remove(cur.id);
            c = game.add(T, 'human', nm, ix);
          } else {
            const sid = savedCids[m.cid], cur2 = sid != null ? st.chars[sid] : null;
            if (sid != null && (!cur2 || cur2.kind === 'bot')) { if (cur2) game.remove(cur2.id); c = game.add(sid < 15 ? 0 : 1, 'human', nm, sid % 15); }
            else c = game.join(T, nm, 'human');
          }
          if (c) { savedCids[m.cid] = c.id; try { localStorage.setItem('jm-snow-cids', JSON.stringify(savedCids)); } catch (e) {} }
          if (!c) { try { conn.send({ t: 'full' }); } catch (e) {} return; }
          cids.set(m.cid, c.id); game.fillBots(+botSel.value);
        }
        clearTimeout(offT.get(c.id)); c.on = true; c.dir = 0; st.rosV++;
        for (const [cn, v] of conns) if (v === c.id && cn !== conn) { conns.delete(cn); try { cn.close(); } catch (e) {} }
        conns.set(conn, c.id);
        try { conn.send(initMsg(c.id)); } catch (e) {}
        netText();
      } else if (m.t === 'q') {
        try { conn.send({ t: 'free', s: freeInfo(), mode: st.mode }); } catch (e) {}
      } else if (m.t === 'd') {
        const c = st.chars[conns.get(conn)]; if (c) c.dir = clamp(Math.round(+m.d || 0), -1, 1);
      }
    }
    function freeInfo() { return [0, 1].map((T) => NUMS.map((_, i) => { const c = st.chars[T * 15 + i]; return !c ? 0 : c.kind === 'bot' ? 1 : 2; })); }
    function onClose(conn) {
      const id = conns.get(conn); if (id == null) return; conns.delete(conn); netText();
      const c = st.chars[id]; if (!c) return;
      if ([...conns.values()].includes(id)) return;
      c.on = false; c.dir = 0; st.rosV++;
      offT.set(id, setTimeout(() => { const cc = st.chars[id]; if (cc && cc.on === false && st.phase === 'lobby') { for (const [k, v] of cids) if (v === id) cids.delete(k); game.remove(id); game.fillBots(+botSel.value); } }, 45000));
    }
    let lastRos = 0, sendT = 0;
    let scN = 0;
    function broadcast() {
      for (const vc of [...vconns.values()]) if (now() - vc.last > 8) { vc.close(); onClose(vc); }
      if (!conns.size) { st.ev.length = 0; return; }
      const msg = { t: 's', g: +st.gtNow.toFixed(3), ph: st.phase, hp: st.hp.map((v) => +v.toFixed(3)), mx: st.maxHp, tl: +st.tl.toFixed(1), lim: st.limit, cnt: +st.cnt.toFixed(2), c: st.chars.map((c) => (c ? Math.round(c.x) : -1)), e: st.ev.splice(0) };
      if (lastRos !== st.rosV) { msg.ros = roster(); lastRos = st.rosV; }
      msg.pat = patOn ? 1 : 0; msg.mode = st.mode;
      if (++scN % 15 === 0 || st.phase === 'end') msg.sc = st.chars.map((c) => (c ? [Math.round(c.dmg * 10) / 10, Math.round(c.blk * 10) / 10, Math.round(c.mrg * 10) / 10] : 0));
      if (st.phase === 'end') msg.win = st.win;
      let anyRelay = false; const brs = new Set();
      for (const [cn] of conns) { if (cn.relay) { anyRelay = true; if (cn.br >= 0) brs.add(cn.br); else brs.add(-1); continue; } if (!cn.open) continue; try { cn.send(msg); } catch (e) {} }
      if (anyRelay) relayPub(TOP + code + '/b', msg, brs.has(-1) ? null : brs);
    }
    sendT = setInterval(broadcast, SEND_MS);

    /* 화면 효과: 이벤트 → 파편, 식 */
    function localFx(ev) {
      for (const e of ev) {
        if (e[0] === 'c') cancelFx(st, e[1], e[2], e[3], [e[4], e[5]], [e[6], e[7]], e[8] ? [e[8], e[9]] : null);
        else if (e[0] === 'm') mergeFx(st, e[7], e[8], e[9], [e[10], e[11]], [e[12], e[13]], [e[3], e[4]]);
        else if (e[0] === 'x') mulFx(st, e[1], e[2], e[3], [e[4], e[5]], [e[6], e[7]], [e[8], e[9]]);
        else if (e[0] === 'h') { const c = st.chars[e[1]]; if (c) c.hitF = fk(e[3], e[4]); if (c) hitFx(st, c.team, e[2], e[3], e[4], e[5]); }
      }
    }
    const view = { flip: false, me: null, lobbyMsg: '', endMsg: '', rule: PL.rule || '' };
    let lastT = now(), shownEnd = false, endAt = 0;
    function loop() {
      if (!alive) return;
      const t = now(), dt = Math.min(0.1, t - lastT); lastT = t;
      for (const T of [0, 1]) { const c = kb[T] != null ? st.chars[kb[T]] : null; if (c) c.dir = T ? keys.r - keys.l : keys.d - keys.a; }
      const before = st.ev.length; game.update(dt); localFx(st.ev.slice(before));
      if (!conns.size) st.ev.length = 0;
      if (rosShown !== st.rosV) { rosShown = st.rosV; drawRoster(); }
      if (st.phase === 'lobby') view.lobbyMsg = view.lobbyMsg || '';
      const lm = view.lobbyMsg;
      if (st.phase === 'lobby' && !lm) view.lobbyMsg = '';
      render(st, Object.assign({}, view, { code: /^\d{4}$/.test(code) ? code : '', short: location.protocol.startsWith('http') ? location.host + '/snow' : '', lobbyMsg: lm || (st.chars.some(Boolean) ? '준비되면 [눈싸움 시작]을 눌러요' : '휴대폰으로 입장하거나 로봇을 채워 보세요') }));
      /* 마지막 한 방과 기뻐하는 모습을 본 뒤에 결과표를 띄움 */
      if (st.phase === 'end') { if (!endAt) { endAt = t; view.endMsg = st.win < 0 ? '무승부!' : TEAM[st.win].name + ' 승리!'; } if (!shownEnd && t - endAt >= (calm() ? 0 : st.win >= 0 && st.hp[1 - st.win] <= 0 ? 3 : 1.8)) { shownEnd = true; view.endMsg = ''; showEnd(); } }
      else { shownEnd = false; endAt = 0; view.endMsg = ''; }
      raf = requestAnimationFrame(loop);
    }
    function showEnd() {
      const w = st.win; M.clear(over);
      try { M.rec && M.rec.add({ type: '눈싸움', title: PL.title + (st.mode === 'mul' ? ' (곱셈)' : ''), summary: (w < 0 ? '무승부' : TEAM[w].name + ' 승리') + ` · 남은 체력 파랑 ${Math.ceil(st.hp[0])} : ${Math.ceil(st.hp[1])} 주황 · 사람 ${st.chars.filter((c) => c && c.kind === 'human').length}명` }); } catch (e) {}
      const top3 = (T, k) => game.teamChars(T).filter((c) => c[k] > 0).sort((a, b) => b[k] - a[k]).slice(0, 3);
      const row = (c, k) => h('p', null, chip(c.f, c.p, c.q), h('span', null, (c.kind === 'bot' ? '로봇' : c.name || '이름 없음') + ' · ' + (+c[k].toFixed(1))));
      const col = (T) => h('div', null, h('b', { style: { color: TEAM[T].c } }, TEAM[T].name), h('small', null, '명중왕(준 피해)'), ...top3(T, 'dmg').map((c) => row(c, 'dmg')), h('small', null, base === 'int' ? '방어왕(더해서 막은 양)' : '방어왕(빼서 없앤 양)'), ...top3(T, 'blk').map((c) => row(c, 'blk')), h('small', null, '합체왕(더해서 키운 양)'), ...top3(T, 'mrg').map((c) => row(c, 'mrg')));
      over.append(h('div', { class: 'snow-card' },
        h('h3', { style: { color: w < 0 ? '#16243a' : TEAM[w].c } }, w < 0 ? '무승부!' : TEAM[w].name + ' 승리!'),
        h('div', { class: 'hp' }, `남은 체력  파랑 ${Math.ceil(st.hp[0])} : ${Math.ceil(st.hp[1])} 주황`),
        h('div', { class: 'snow-mvp' }, col(0), col(1)),
        h('div', { class: 'snow-bar', style: { justifyContent: 'center' } }, h('button', { class: 'btn primary snow-go', onclick: () => go() }, '다시 하기'), h('button', { class: 'btn', onclick: () => toLobby() }, '대기실로'))));
      over.hidden = false;
    }
    game.fillBots(0); st.tl = st.limit; drawRoster(); openRoom(); loop();

    return () => {
      alive = false; cancelAnimationFrame(raf); clearInterval(sendT); clearInterval(roomT); ro.disconnect();
      removeEventListener('keydown', onKd); removeEventListener('keyup', onKu);
      for (const [cn] of conns) { try { cn.send({ t: 'bye' }); cn.close(); } catch (e) {} }
      try { peer && peer.destroy(); } catch (e) {}
      relayPub(TOP + code + '/b', { t: 'bye' }); setTimeout(() => relays.forEach((r) => r && r.close()), 300);
      if (document.fullscreenElement === arena) document.exitFullscreen().catch(() => {});
    };
  }

  /* ---------- 학생 휴대폰 (조종기) ---------- */
  M.snowClient = function (app, code0) {
    M.addCss('snow', CSS);
    document.title = '눈싸움 참가 | 주영쌤, 매쓰 주세요';
    const LSK = 'jm-snow-cid', LSN = 'jm-snow-name';
    /* 탭마다 다른 학생: 새로 고침해도 같은 자리로 돌아오도록 sessionStorage에 보관 */
    let cid = ''; try { cid = sessionStorage.getItem(LSK) || ''; if (!cid) { cid = Math.random().toString(36).slice(2, 12); sessionStorage.setItem(LSK, cid); } } catch (e) { cid = Math.random().toString(36).slice(2, 12); }
    let tr = null, hiT = 0, lastMsg = 0, welcomed = false, attempt = 0;
    let modeNow = 'add', modeKnown = false;
    const send = (m) => { if (tr) try { tr.send(m); } catch (e) {} };
    const sendHi = () => send({ t: 'hi', cid, name: nameIn.value.trim().slice(0, 8), team: joined ? team : pref, idx: joined ? -1 : (pref === 0 || pref === 1 ? pickIdx : -1) });
    const sendQ = () => send({ t: 'q', cid });
    let alive = true, peer = null, raf = 0, retryT = 0, team = -1, wake = null, joined = false, code = (code0 || '').replace(/\D/g, '').slice(0, 4);
    const root = h('div', { class: 'sp' }), stateEl = h('div', { class: 'sp-state', hidden: true });
    M.clear(app); app.append(root, stateEl);

    /* 입장 화면 */
    const codeIn = h('input', { inputmode: 'numeric', maxlength: 4, placeholder: '0000', value: code, 'aria-label': '방 코드' });
    let nm0 = ''; try { nm0 = localStorage.getItem(LSN) || ''; } catch (e) {}
    const nameIn = h('input', { maxlength: 8, placeholder: '예) 3번 눈사람', value: nm0, 'aria-label': '이름이나 별명' });
    let pref = -1, pickIdx = -1, freeInfo = null, wantJoin = false;
    const tb = [[-1, '자동', '#16243a'], [0, '파랑', TEAM[0].c], [1, '주황', TEAM[1].c]].map(([v, t, c]) => h('button', { class: v === -1 ? 'on' : '', style: { '--tc': c }, onclick: (e) => { pref = v; pickIdx = -1; tb.forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); renderNums(); } }, t));
    const numBox = h('div', { class: 'sp-nums' });
    function renderNums() {
      M.clear(numBox);
      if (pref !== 0 && pref !== 1) { numBox.append(h('div', { class: 'note' }, '팀을 고르면 내 눈덩이 수를 직접 고를 수 있어요. (안 고르면 자동)')); return; }
      if (!freeInfo) { numBox.append(h('div', { class: 'note' }, code.length === 4 ? '빈자리를 불러오는 중…' : '방 코드를 넣으면 빈자리가 보여요.')); return; }
      numBox.style.setProperty('--tc', TEAM[pref].c);
      NUMS.forEach((_, i) => {
        const [f, p, q] = numOf(modeNow, pref * 15 + i), s = freeInfo[pref][i], taken = s === 2;
        const b = h('button', { class: 'sp-num' + (pickIdx === i ? ' on' : ''), disabled: taken, title: numTxt(f, p, q), onclick: () => { pickIdx = pickIdx === i ? -1 : i; renderNums(); } }, chip(f, p, q), taken ? '사용 중' : pickIdx === i ? '선택!' : '비어 있음');
        numBox.append(b);
      });
      if (pickIdx >= 0 && freeInfo[pref][pickIdx] === 2) pickIdx = -1;
    }
    renderNums();
    const msg = h('div', { class: 'sp-msg' });
    const goB = h('button', { class: 'sp-go', onclick: () => tryJoin() }, '입장하기');
    /* 방에 연결되면 선생님이 연 놀이(3학년, 1학년 정수, 2학년 동류항)에 맞게 저절로 바뀜 */
    const titleEl = h('h2', null, '우리 반 눈싸움');
    const setMode = (m) => { m = PLAY[m] ? m : 'add'; if (m === modeNow && modeKnown) return; modeNow = m; modeKnown = true; titleEl.textContent = PLAY[m].title; ruleEl.textContent = PLAY[m].rule || ''; };
    const joinBox = h('div', { class: 'sp-join' }, titleEl, h('p', null, '선생님 화면의 코드 4자리를 넣고 입장하세요.'),
      h('label', null, '방 코드', codeIn), h('label', null, '이름 (선택)', nameIn), h('label', null, '팀'), h('div', { class: 'sp-team' }, tb), h('label', null, '내 눈덩이 수 (빈자리)'), numBox, goB, msg,
      h('p', null, h('a', { href: '#/', style: { color: '#55657c' } }, '처음 화면으로')));
    root.append(joinBox);

    /* 게임 화면 */
    const st = { txtMax: 5, pMax: 90, chars: Array(30).fill(null), balls: new Map(), hp: [100, 100], phase: 'lobby', gtNow: 0, tl: 0, limit: 0, cnt: 0, parts: [], txt: [], win: -1 };
    let me = null, sG = 0, sAt = now(), off = null;
    const cv = h('canvas'), cvW = h('div', { class: 'sp-cv' }, cv);
    const infoT = h('div', { class: 't' }), infoChip = h('span'), info = h('div', { class: 'sp-info' }, infoChip, infoT);
    const bL = h('button', { 'aria-label': '왼쪽' }, '◀'), bR = h('button', { 'aria-label': '오른쪽' }, '▶');
    const pad = h('div', { class: 'sp-pad' }, bL, bR);
    const stats = h('div', { class: 'sp-stats' }), ruleEl = h('div', { class: 'sp-rule' });
    let scores = null;
    function drawStats() {
      const c = me != null ? st.chars[me] : null; M.clear(stats); if (!c) return;
      const sc = scores && scores[me] ? scores[me] : [0, 0, 0];
      const mates = st.chars.filter((x) => x && x.team === c.team);
      const rank = scores ? 1 + mates.filter((x) => x.id !== me && scores[x.id] && scores[x.id][0] > sc[0]).length : null;
      stats.append(h('div', { class: 'sp-st3' },
        h('div', null, h('small', null, '준 피해'), h('b', null, M.num(sc[0], 1)), rank && sc[0] > 0 ? h('em', null, '우리 팀 ' + rank + '위') : null),
        h('div', null, h('small', null, modeNow === 'int' ? '더해서 막은 양' : '빼서 막은 양'), h('b', null, M.num(sc[1], 1))),
        h('div', null, h('small', null, '합체로 키운 양'), h('b', null, M.num(sc[2], 1)))));
      const fr2 = mates.filter((x) => x.id !== me && fk(x.f, x.p) === fk(c.f, c.p));
      stats.append(h('div', { class: 'sp-fr' }, h('small', null, (modeNow === 'int' ? '부호가 같은' : famOf(c.f, c.p).name) + ' 친구' + (modeNow === 'mul' ? ' (곱셈 모드: 합체 없음)' : ' (같이 던지면 합체!)')),
        fr2.length ? h('div', null, fr2.map((x) => { let dx = x.x - c.x; if (team === 1) dx = -dx; const near = Math.abs(dx) < 120; return h('span', { class: near ? 'near' : '' }, (near ? '● ' : dx < 0 ? '◀ ' : '') + (x.kind === 'b' || x.kind === 'bot' ? '로봇' : x.name || '친구') + (near || dx < 0 ? '' : ' ▶')); })) : h('div', { class: 'none' }, modeNow === 'int' ? '부호가 같은 친구가 없어요' : '같은 동류항 친구가 없어요')));
    }
    const gameBox = h('div', { class: 'sp-game' }, cvW, info, ruleEl, stats, pad);
    const render = makeRenderer(cv);
    let held = { l: 0, r: 0, kl: 0, kr: 0 }, lastDir = 0;
    const sendDir = (force) => {
      let d = (held.r || held.kr ? 1 : 0) - (held.l || held.kl ? 1 : 0);
      if (team === 1) d = -d; /* 화면을 뒤집어 보므로 방향도 뒤집음 */
      if (d !== lastDir || force) { lastDir = d; send({ t: 'd', d }); }
      bL.classList.toggle('on', !!(held.l || held.kl)); bR.classList.toggle('on', !!(held.r || held.kr));
    };
    const bind = (b, k) => {
      const dn = (e) => { e.preventDefault(); held[k] = 1; try { b.setPointerCapture(e.pointerId); } catch (x) {} sendDir(); };
      const up = (e) => { held[k] = 0; sendDir(); };
      b.addEventListener('pointerdown', dn); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, up));
      b.addEventListener('contextmenu', (e) => e.preventDefault());
    };
    bind(bL, 'l'); bind(bR, 'r');
    const onKd = (e, v) => { if (e.target.closest && e.target.closest('input')) return; if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { held.kl = v; e.preventDefault(); sendDir(); } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { held.kr = v; e.preventDefault(); sendDir(); } };
    const kdn = (e) => onKd(e, 1), kup = (e) => onKd(e, 0);
    addEventListener('keydown', kdn); addEventListener('keyup', kup);
    const keepAlive = setInterval(() => { if (welcomed) sendDir(true); if (welcomed && tr && now() - lastMsg > 7) lost(tr); }, 1500);

    const layout = () => {
      const land = innerWidth > innerHeight && innerHeight < 700; root.classList.toggle('land', land);
      if (land) fitCanvas(cv, cvW, innerHeight, [1280, 1000, 760]); else fitCanvas(cv, cvW, Math.min(innerWidth * 9 / 16, innerHeight * 0.58), [1280, 1000, 760]);
    };
    addEventListener('resize', layout); cv._refit = layout;

    function setInfo() {
      M.clear(infoChip); M.clear(infoT);
      const c = me != null ? st.chars[me] : null; if (!c) return;
      const v = val(c.f, c.p, c.q), per = v / 2;
      infoChip.append(chip(c.f, c.p, c.q, true));
      infoT.append(h('span', { style: { color: TEAM[c.team].l } }, TEAM[c.team].name), h('span', null, ' · ' + famOf(c.f, c.p).name + ' 눈'), h('small', null, `${modeNow === 'int' ? '절댓값 ' + v : modeNow === 'poly' ? '계수 ' + v : '내 수 ≈ ' + v.toFixed(2)} → ${per.toFixed(2)}초마다 1개 (1초에 ${(1 / per).toFixed(1)}개)`));
      document.body.style.setProperty('--tc', TEAM[c.team].c);
      pad.style.setProperty('--tc', TEAM[c.team].c); pad.style.setProperty('--tl', TEAM[c.team].l);
    }
    function applyRos(ros) {
      const keep = new Set();
      for (const [id, name, k, on] of ros) {
        keep.add(id); const [f, p, q] = numOf(modeNow, id); let c = st.chars[id];
        if (!c) c = st.chars[id] = { id, team: id < 15 ? 0 : 1, f, p, q, x: FW / 2, tx: FW / 2, lt: -9, hitT: -9 };
        c.f = f; c.p = p; c.q = q; c.name = k === 'b' ? '' : name; c.kind = k === 'b' ? 'bot' : 'human'; c.on = !!on; c.kh = '';
      }
      st.chars.forEach((c, i) => { if (c && !keep.has(i)) st.chars[i] = null; });
      setInfo();
    }
    const addBall = (a) => { const [id, T, x, t0, f, p, q, own] = a; st.balls.set(id, { id, team: T, x, t0, y0: T === 0 ? ROW[0] - 44 : ROW[1] + 44, f, p, q, own }); };
    function applyEv(ev) {
      for (const e of ev) {
        const k = e[0];
        if (k === 'b') { addBall(e.slice(1)); const o = st.chars[e[8]]; if (o) o.lt = now(); }
        else if (k === 'u') { const b = st.balls.get(e[1]); if (b) { b.p = e[2]; b.q = e[3]; } }
        else if (k === 'k') st.balls.delete(e[1]);
        else if (k === 'm') { const b = st.balls.get(e[1]); if (b) { b.p = e[3]; b.q = e[4]; b.x = e[5]; b.t0 = e[6]; } st.balls.delete(e[2]); mergeFx(st, e[7], e[8], e[9], [e[10], e[11]], [e[12], e[13]], [e[3], e[4]]); }
        else if (k === 'x') mulFx(st, e[1], e[2], e[3], [e[4], e[5]], [e[6], e[7]], [e[8], e[9]]);
        else if (k === 'c') cancelFx(st, e[1], e[2], e[3], [e[4], e[5]], [e[6], e[7]], e[8] ? [e[8], e[9]] : null);
        else if (k === 'h') { const c = st.chars[e[1]]; if (c) { c.hitT = now(); c.hitF = fk(e[3], e[4]); hitFx(st, c.team, e[2], e[3], e[4], e[5]); if (navigator.vibrate && c.team === team) try { navigator.vibrate(c.id === me ? 60 : 15); } catch (x) {} } }
        else if (k === 'clr') { st.balls.clear(); st.txt.length = 0; }
      }
    }
    function onState(m) {
      if (m.ros) applyRos(m.ros);
      st.hp = m.hp; st.maxHp = m.mx || 100; st.tl = m.tl; st.limit = m.lim; st.cnt = m.cnt;
      if (m.ph !== st.phase) { st.phase = m.ph; if (m.ph === 'count') { st.balls.clear(); } }
      if (m.c) m.c.forEach((x, i) => { const c = st.chars[i]; if (c && x >= 0) { if (c.tx == null || Math.abs(c.x - x) > 400) { c.x = x; c.px = null; } c.tx = x; } });
      const sample = now() - m.g; off = off == null || Math.abs(sample - off) > 0.5 ? sample : off * 0.9 + sample * 0.1; sG = m.g; sAt = now();
      if (m.e) applyEv(m.e);
      if (m.win != null) st.win = m.win;
    }
    function loop() {
      if (!alive) return;
      const t = now();
      st.gtNow = st.phase === 'play' && off != null ? Math.max(sG, t - off) : sG;
      const cdt = Math.min(0.1, t - (loop.lt || t)); loop.lt = t;
      for (const c of st.chars) {
        if (!c || c.tx == null) continue;
        if (c.id === me && st.phase !== 'end') {
          if (c.px == null) c.px = c.x;
          let d = (held.r || held.kr ? 1 : 0) - (held.l || held.kl ? 1 : 0); if (team === 1) d = -d;
          c.px = clamp(c.px + d * CS * cdt, CR, FW - CR);
          const err = c.tx - c.px;
          if (!d) c.px += err * Math.min(1, cdt * 5); else if (Math.abs(err) > 260) c.px += err * Math.min(1, cdt * 3);
          c.x = c.px;
        } else c.x += (c.tx - c.x) * Math.min(1, cdt * 14);
      }
      for (const [id, b] of st.balls) { const y = ballY(b, st.gtNow); if (y < -200 || y > FH + 200) st.balls.delete(id); }
      const mine = me != null ? st.chars[me] : null;
      let endMsg = '';
      if (st.phase === 'end') endMsg = st.win < 0 ? '무승부!' : st.win === team ? '우리 팀 승리!' : '아쉽게 졌어요';
      render(st, { flip: team === 1, me, lobbyMsg: mine ? '◀ ▶ 로 움직여 보세요. 곧 시작해요!' : '입장 중…', endMsg });
      raf = requestAnimationFrame(loop);
    }

    function showState(s) { stateEl.hidden = !s; stateEl.textContent = s || ''; }
    function tryJoin() {
      const c4 = codeIn.value.replace(/\D/g, '').slice(0, 4);
      if (c4.length !== 4) { msg.textContent = '코드 4자리를 넣어 주세요.'; return; }
      try { localStorage.setItem(LSN, nameIn.value.trim()); } catch (e) {}
      msg.style.color = '#55657c'; msg.textContent = '입장하는 중…'; goB.disabled = true; wantJoin = true;
      if (tr && c4 === code) { clearTimeout(failT); failT = setTimeout(() => { if (!welcomed) { setMsg('응답이 없어요. 다시 눌러 주세요.', true); goB.disabled = false; wantJoin = false; } }, 12000); startHiRef && startHiRef(tr); }
      else { code = c4; connect(); }
      if (history.replaceState) history.replaceState(null, '', '#/play/snow/' + code);
    }
    let failT = 0, startHiRef = null, lookCode = '';
    function setMsg(t, err) { msg.style.color = err ? '#c9483a' : '#55657c'; msg.textContent = t; }
    function handle(m, from) {
      if (!m || typeof m !== 'object' || from !== tr) return;
      lastMsg = now();
      if (m.t === 'w') {
        clearTimeout(failT); showState(''); welcomed = true; me = m.me; team = m.me < 15 ? 0 : 1; setMode(m.mode);
        st.balls.clear(); applyRos(m.ros); (m.balls || []).forEach(addBall);
        onState({ hp: m.hp, mx: m.mx, ph: m.ph, g: m.g, tl: m.tl, lim: m.lim, cnt: m.cnt });
        M.onLiveJoin && M.onLiveJoin(playOf(modeNow).act); /* 1분 넘게 함께 하면 그 놀이의 활동에 도장 */
        if (!joined) { joined = true; joinBox.remove(); root.append(gameBox); layout(); loop(); try { navigator.wakeLock && navigator.wakeLock.request('screen').then((w) => { wake = w; }).catch(() => {}); } catch (e) {} }
        M.snowPat(!!m.pat); scores = m.sc || null; setInfo(); drawStats(); sendDir(true);
      } else if (m.t === 's') { if (welcomed) { onState(m); if (m.pat != null) M.snowPat(!!m.pat); if (m.mode && m.mode !== modeNow) { setMode(m.mode); drawStats(); } if (m.sc) { scores = m.sc; drawStats(); } } }
      else if (m.t === 'free') { clearTimeout(failT); setMode(m.mode); freeInfo = m.s; if (!wantJoin) setMsg(''); renderNums(); }
      else if (m.t === 'taken') { clearTimeout(failT); clearInterval(hiT); wantJoin = false; freeInfo = m.s || freeInfo; pickIdx = -1; renderNums(); setMsg('그 수는 방금 다른 친구가 골랐어요. 다른 수를 골라 주세요.', true); goB.disabled = false; if (startHiRef && tr) startHiRef(tr); }
      else if (m.t === 'full') { clearTimeout(failT); clearInterval(hiT); wantJoin = false; setMsg('자리가 꽉 찼어요 (팀당 15명).', true); goB.disabled = false; }
      else if (m.t === 'kick') { alive = false; showState(''); try { tr && tr.close(); } catch (e) {} M.clear(root); root.append(h('div', { class: 'sp-join' }, h('h2', null, '퇴장했어요'), h('p', null, '선생님이 자리를 정리했어요.'))); }
      else if (m.t === 'bye') { showState('선생님이 게임을 닫았어요'); if (joined) { clearTimeout(retryT); retryT = setTimeout(() => alive && connect(), 1500 + Math.random() * 1500); } } /* 선생님이 다른 눈싸움을 열면 같은 자리로 다시 들어감 */
    }
    function lost(which) {
      if (!alive || !which || which !== tr) return;
      try { tr.close(); } catch (e) {} tr = null; welcomed = false;
      if (joined) { showState('연결이 끊겼어요. 다시 연결하는 중…'); clearTimeout(retryT); retryT = setTimeout(() => alive && connect(), 1500); }
    }
    function connect() {
      const my = ++attempt; welcomed = false;
      try { tr && tr.close(); } catch (e) {} tr = null; clearTimeout(failT); clearInterval(hiT);
      failT = setTimeout(() => {
        if (my !== attempt || welcomed) return;
        if (!joined) { setMsg('방을 찾지 못했어요. 코드를 확인해 주세요.', true); goB.disabled = false; wantJoin = false; lookCode = ''; attempt++; try { tr && tr.close(); } catch (e) {} tr = null; }
        else { clearTimeout(retryT); retryT = setTimeout(() => alive && connect(), 1000); }
      }, 20000);
      let settled = false, pr = null;
      const killPeer = () => { try { pr && pr.destroy(); } catch (e) {} };
      const relay = () => { if (settled || my !== attempt) return; settled = true; killPeer(); if (!joined) setMsg('중계 서버로 연결하는 중…'); relayTry(my, 0); };
      const startHi = (T) => { tr = T; clearInterval(hiT); if (wantJoin || joined) { sendHi(); hiT = setInterval(() => { if (!welcomed && tr === T && (wantJoin || joined)) sendHi(); }, 1500); } else { sendQ(); hiT = setInterval(() => { if (tr === T && !wantJoin && !joined) sendQ(); }, 2500); } };
      startHiRef = startHi;
      if (typeof Peer === 'undefined') { relay(); return; }
      const fb = setTimeout(relay, 5000);
      try { pr = new Peer({ debug: 0 }); } catch (e) { clearTimeout(fb); relay(); return; }
      peer = pr;
      pr.on('open', () => {
        if (settled || my !== attempt) return;
        const c = pr.connect(PFX + code, { reliable: true, serialization: 'json' });
        const T = { send: (m) => { if (c.open) c.send(m); }, close: () => { try { c.close(); } catch (e) {} killPeer(); } };
        c.on('open', () => { if (settled || my !== attempt) { T.close(); return; } settled = true; clearTimeout(fb); startHi(T); });
        c.on('data', (m) => handle(m, T));
        c.on('close', () => lost(T));
      });
      pr.on('error', () => { if (!settled) { clearTimeout(fb); relay(); } });
      function relayTry(my2, i) {
        if (my2 !== attempt) return;
        if (i >= BROKERS.length) { if (!joined) { setMsg('연결하지 못했어요. 와이파이나 데이터를 확인해 주세요.', true); goB.disabled = false; } else { clearTimeout(retryT); retryT = setTimeout(() => alive && connect(), 3000); } return; }
        const b = TOP + code; let up = false, T = null;
        const cl = mqtt(BROKERS[i], (t, m) => handle(m, T), (api) => {
          if (my2 !== attempt) { api.close(); return; }
          up = true; api.sub(b + '/b'); api.sub(b + '/d/' + cid);
          T = { relay: true, send: (m) => api.pub(b + '/u', Object.assign({ cid, br: i }, m)), close: () => api.close() };
          startHi(T);
        }, () => { if (!up) relayTry(my2, i + 1); else lost(T); });
        if (!cl) relayTry(my2, i + 1);
      }
    }
    const look = () => { const c4 = codeIn.value.replace(/\D/g, '').slice(0, 4); if (c4.length === 4 && c4 !== lookCode && !joined) { lookCode = c4; code = c4; freeInfo = null; renderNums(); setMsg('방에 연결하는 중…'); connect(); } };
    codeIn.addEventListener('input', look);
    if (code.length === 4) { setTimeout(() => nameIn.focus(), 50); look(); }
    return () => {
      send({ t: 'bye' }); alive = false; cancelAnimationFrame(raf); clearTimeout(retryT); clearTimeout(failT); clearInterval(keepAlive); clearInterval(hiT); attempt++;
      removeEventListener('keydown', kdn); removeEventListener('keyup', kup); removeEventListener('resize', layout);
      setTimeout(() => { try { tr && tr.close(); } catch (e) {} try { peer && peer.destroy(); } catch (e) {} }, 200);
      try { wake && wake.release(); } catch (e) {}
      document.body.classList.remove('play-mode'); document.body.style.removeProperty('--tc');
    };
  };

  /* ---------- Ⅰ단원 협동 게임 등록 ---------- */
  M.reg('u1a11', {
    unit: 'u1', sec: 6, order: 1, kind: 'team', title: '유리수·무리수 눈싸움 (반 전체 협동)',
    scene: {
      icon: '✻', tag: '운동장 눈싸움',
      html: `운동장에 눈이 소복이 쌓였어요. 두 팀이 똑같은 수 카드 15장을 한 장씩 나눠 가졌어요. 내 눈덩이는 내 수만큼 크고, 큰 수일수록 천천히 던져져요. 마주 오는 눈덩이가 <b>동류항</b>이면 부딪혀서 <b>큰 수 − 작은 수</b>만 남고, 우리 팀 동류항 눈덩이끼리 겹치면 <b>더해져서</b> 커져요.`,
      q: '어떤 눈덩이는 막고, 어떤 눈덩이는 피해야 할까?',
    },
    concept: `<p><b>동류항</b>: 근호 안의 수가 같은 항끼리는 더하거나 뺄 수 있어요. 2${M.r(2)} − ${M.r(2)} = ${M.r(2)}, ${M.r(3)} − ${M.fr(1, 2)}${M.r(3)} = ${M.fr(1, 2)}${M.r(3)}</p>
      <p>우리 팀 눈덩이끼리는 더해요. ${M.r(5)} + ${M.fr(1, 2)}${M.r(5)} = ${M.fr(3, 2)}${M.r(5)}, 2 + 4 = 6처럼 동류항이면 하나로 합쳐져요.</p>
      <p>근호 안의 수가 다르면 한 항으로 합칠 수 없어요. ${M.r(2)} − ${M.r(3)}은 더 간단히 할 수 없어서 두 눈덩이는 그냥 지나가요. 유리수끼리는 언제나 뺄 수 있어요. 4 − ${M.fr(2, 3)} = ${M.fr(10, 3)}</p>
      <p>눈덩이 크기는 수의 크기에 비례해요. ${M.r(7)} ≈ 2.65, 2${M.r(2)} ≈ 2.83, 2${M.r(5)} ≈ 4.47처럼 어림하면 누가 더 큰지 알 수 있어요.</p>`,
    mount(el) { return hostMount(el, 'add'); },
  });

  /* ---------- 1학년 Ⅱ단원: 정수의 덧셈 ---------- */
  M.reg('g1u2a21', {
    unit: 'g1u2', sec: 2, order: 91, page: 43, kind: 'team', title: '정수 눈싸움: 부딪히면 더해져요',
    scene: {
      icon: '±', tag: '부호가 붙은 눈덩이',
      html: `운동장에 따뜻한 색 눈과 차가운 색 눈이 함께 날아다녀요. 따뜻한 색은 <b>양의 정수</b>, 차가운 색은 <b>음의 정수</b>예요. 두 눈이 부딪히면 두 수를 <b>더한</b> 눈이 되고, 합이 0이면 퐁 하고 사라져요.`,
      q: '날아오는 +4를 없애려면 어떤 수의 눈을 던져야 할까?',
    },
    concept: `<ul><li><b>부호가 같은</b> 두 수의 덧셈은 두 수의 절댓값의 <b>합</b>에 공통인 부호를 붙여요. (+1) + (+2) = +(1 + 2) = +3, (−1) + (−3) = −(1 + 3) = −4</li>
      <li><b>부호가 다른</b> 두 수의 덧셈은 두 수의 절댓값의 <b>차</b>에 절댓값이 큰 수의 부호를 붙여요. (+5) + (−2) = +(5 − 2) = +3, (+1) + (−4) = −(4 − 1) = −3</li>
      <li>절댓값이 같고 부호가 다른 두 수의 합은 <b>0</b>이에요. (+3) + (−3) = 0</li>
      <li><b>절댓값</b>은 수직선 위에서 원점으로부터 그 수를 나타내는 점까지의 거리예요. +3과 −3의 절댓값은 모두 3이라서 눈덩이 크기도 같아요.</li></ul>
      <p>놀이에서는 더한 눈이 절댓값이 큰 눈이 가던 쪽으로 계속 날아가요. 부호가 다를 때 합의 부호가 절댓값이 큰 수의 부호를 따르는 것과 닮았어요.</p>`,
    mount(el) { return hostMount(el, 'int'); },
  });

  /* ---------- 2학년 Ⅱ단원: 동류항의 덧셈과 뺄셈 ---------- */
  M.reg('g2u2a21', {
    unit: 'g2u2', sec: 3, order: 91, page: 48, kind: 'team', title: '동류항 눈싸움: 같은 문자끼리만',
    scene: {
      icon: '≡', tag: '문자가 적힌 눈덩이',
      html: `이번 눈덩이에는 ${numHTML(21, 2, 1)}, ${numHTML(22, 3, 1)}, ${numHTML(23, 1, 1)}, ${numHTML(24, 2, 1)} 같은 식이 적혀 있어요. <b>동류항</b>인 눈끼리만 계산돼요. 우리 편 눈끼리는 더해서 커지고, 상대 눈과는 빼서 작아져요. 동류항이 아니면 그냥 지나가요.`,
      q: `${numHTML(21, 2, 1)}와 ${numHTML(23, 2, 1)}은 둘 다 문자가 <i>x</i>인데, 왜 부딪히지 않고 지나갈까?`,
    },
    concept: `<ul><li><b>동류항</b>: 다항식에서 <b>문자와 차수가 각각 같은 항</b>이에요. ${numHTML(23, 3, 1)}과 ${numHTML(23, 1, 1)}은 동류항이고, ${numHTML(21, 2, 1)}와 ${numHTML(23, 2, 1)}은 차수가 달라서 동류항이 아니에요.</li>
      <li>동류항끼리는 <b>계수끼리</b> 더하거나 빼고 문자 부분은 그대로 써요. ${numHTML(23, 3, 1)} + ${numHTML(23, 1, 1)} = ${numHTML(23, 4, 1)}, ${numHTML(24, 3, 1)} − ${numHTML(24, 1, 1)} = ${numHTML(24, 2, 1)}</li>
      <li>같은 동류항에서 같은 것을 빼면 0이에요. ${numHTML(22, 2, 1)} − ${numHTML(22, 2, 1)} = 0</li>
      <li>다항식의 덧셈과 뺄셈은 괄호가 있으면 먼저 괄호를 풀고 <b>동류항끼리 모아서</b> 계산해요. 동류항이 아닌 항은 한 항으로 합칠 수 없어요. ${numHTML(21, 2, 1)} + ${numHTML(22, 3, 1)}는 더 간단히 쓸 수 없지요.</li></ul>`,
    mount(el) { return hostMount(el, 'poly'); },
  });
})();
