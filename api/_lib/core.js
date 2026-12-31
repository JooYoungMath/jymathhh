/* 학생, 선생님 계정과 학습 기록 서버의 알맹이. 데이터베이스(query)를 밖에서 받아서 쓰므로 시험하기 쉽다.
   모으는 것: 아이디, 별명, 학년, 학습 기록. 이름, 이메일, 전화번호는 받지 않는다.
   비밀번호와 복구 코드는 되돌릴 수 없는 값(해시)으로만 저장한다. */
import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(scryptCb);

const DAY = 86400;
export const KEEP_SEC = 30 * DAY;     /* 이 기기에서 계속 로그인 */
export const SHORT_SEC = 12 * 3600;   /* 함께 쓰는 기기 */
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const sha = (s) => createHash('sha256').update(s).digest('hex');

export class ApiError extends Error { constructor(status, code, msg) { super(msg); this.status = status; this.code = code; } }
const bad = (msg, code = 'bad') => new ApiError(400, code, msg);

/* ---------- 비밀번호, 복구 코드 ---------- */
async function hashPw(pw) { const salt = randomBytes(16); const k = await scrypt(pw.normalize('NFC'), salt, 32, SCRYPT); return salt.toString('hex') + ':' + k.toString('hex'); }
async function checkPw(pw, stored) {
  const [s, k] = String(stored).split(':'); const want = Buffer.from(k, 'hex');
  const got = await scrypt(pw.normalize('NFC'), Buffer.from(s, 'hex'), 32, SCRYPT);
  return want.length === got.length && timingSafeEqual(want, got);
}
const DUMMY = '00000000000000000000000000000000:' + '00'.repeat(32);
const RC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; /* 헷갈리는 0, O, 1, I, L은 뺐다 */
function newCode() { let o = ''; while (o.length < 12) for (const b of randomBytes(24)) if (b < 248 && o.length < 12) o += RC[b % 31]; return o.slice(0, 4) + '-' + o.slice(4, 8) + '-' + o.slice(8); }
/* 선생님 코드: 진짜 코드는 선생님만 알고, 서버에는 알아볼 수 없게 바꾼 값(환경 변수 TEACHER_CODE_HASH)만 있다 */
export const teacherHash = (c) => sha('tc:' + String(c).toUpperCase().replace(/[^A-Z0-9]/g, ''));
const codeHash = (c) => sha('rc:' + String(c).toUpperCase().replace(/[^A-Z0-9]/g, ''));

/* ---------- 입력 확인 ---------- */
const str = (v) => (typeof v === 'string' ? v : '');
function cleanId(v) { const s = str(v).trim().toLowerCase(); if (!/^[a-z][a-z0-9_]{3,15}$/.test(s)) throw bad('아이디는 영어 소문자로 시작하고, 영어 소문자, 숫자, 밑줄(_)로 4~16자여야 해요.', 'id'); return s; }
function cleanPw(v, id) {
  const s = str(v); if (s.length < 8) throw bad('비밀번호는 8자 이상이어야 해요.', 'pw'); if (s.length > 100) throw bad('비밀번호가 너무 길어요.', 'pw');
  const low = s.toLowerCase();
  if (id && (low === id || low.includes(id))) throw bad('비밀번호에 아이디를 넣지 마세요.', 'pw');
  if (/^(.)\1+$/.test(s) || /^(12345678|123456789|1234567890|87654321|password|password1|qwertyui|qwerty123|asdfasdf|abcd1234|1q2w3e4r|11112222)$/.test(low)) throw bad('너무 쉬운 비밀번호예요. 다른 것으로 정해 주세요.', 'pw');
  return s;
}
function cleanNick(v) { const s = str(v).normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim(); const n = [...s].length; if (n < 1 || n > 10) throw bad('별명은 1~10자로 적어 주세요.', 'nick'); return s; }
const cleanGrade = (v) => ([1, 2, 3].includes(+v) ? +v : null);

/* ---------- 학습 기록 한 칸: 활동 하나 ----------
   v 연 횟수, s 머문 시간(초), ok 맞힌 횟수, f 처음, t 마지막, dn 다 했는지, dt 표시한 때,
   q {b 최고 점수, l 최근 점수, n 문제 수, c 끝까지 푼 횟수, w 다시 볼 문제 번호, t}, m 노트, mt 노트 쓴 때.  '_days' 칸은 공부한 날 */
const int = (v, max) => { v = Math.floor(+v); return Number.isFinite(v) && v > 0 ? Math.min(v, max) : 0; };
const HOUR = 3600e3;
const time = (v, now) => Math.min(int(v, 1e14), now + HOUR); /* 시계가 빠른 기기가 앞으로의 기록을 막지 않게 */
export function cleanRec(act, d, now) {
  d = d && typeof d === 'object' && !Array.isArray(d) ? d : {};
  if (act === '_days') return { days: [...new Set((Array.isArray(d.days) ? d.days : []).filter((x) => typeof x === 'string' && /^20\d{6}$/.test(x)))].sort().slice(-400) };
  const r = { v: int(d.v, 9999), s: int(d.s, 999999), ok: int(d.ok, 99999), f: time(d.f, now), t: time(d.t, now) };
  if (d.dt) { r.dn = d.dn ? 1 : 0; r.dt = time(d.dt, now); }
  if (d.q && typeof d.q === 'object') { const n = int(d.q.n, 60); r.q = { b: Math.min(int(d.q.b, 60), n), l: Math.min(int(d.q.l, 60), n), n, c: int(d.q.c, 999), w: [...new Set((Array.isArray(d.q.w) ? d.q.w : []).filter((x) => Number.isInteger(x) && x >= 0 && x < 60))].slice(0, 60), t: time(d.q.t, now) }; }
  if (d.mt) { r.m = [...str(d.m)].slice(0, 500).join('').replace(/\u0000/g, ''); r.mt = time(d.mt, now); }
  return r;
}
/* 두 기기의 기록을 합친다. 같은 것을 여러 번 보내도 결과가 같다. */
export function mergeRec(act, a, b) {
  if (!a) return b; if (!b) return a;
  if (act === '_days') return { days: [...new Set([...(a.days || []), ...(b.days || [])])].sort().slice(-400) };
  const mx = (k) => Math.max(a[k] || 0, b[k] || 0);
  const r = { v: mx('v'), s: mx('s'), ok: mx('ok'), t: mx('t'), f: Math.min(a.f || Infinity, b.f || Infinity) }; if (!Number.isFinite(r.f)) r.f = 0;
  const later = (k) => ((b[k] || 0) >= (a[k] || 0) ? b : a);
  const d = later('dt'); if (d.dt) { r.dn = d.dn ? 1 : 0; r.dt = d.dt; }
  if (a.q || b.q) { const qa = a.q || {}, qb = b.q || {}, q = (qb.t || 0) >= (qa.t || 0) ? qb : qa; r.q = { b: Math.max(qa.b || 0, qb.b || 0), l: q.l || 0, n: q.n || 0, c: Math.max(qa.c || 0, qb.c || 0), w: q.w || [], t: q.t || 0 }; }
  const m = later('mt'); if (m.mt) { r.m = m.m || ''; r.mt = m.mt; }
  return r;
}

/* ---------- 표 만들기 ---------- */
export const SCHEMA = [
  `create table if not exists jm_users (id serial primary key, uid text not null unique, nick text not null, grade int, pw text not null, rc text not null, created timestamptz not null default now(), seen timestamptz not null default now())`,
  `alter table jm_users add column if not exists role text not null default 'student'`,
  `create table if not exists jm_sess (th text primary key, user_id int not null references jm_users(id) on delete cascade, keep boolean not null default false, exp timestamptz not null)`,
  `create index if not exists jm_sess_user on jm_sess (user_id)`,
  `create table if not exists jm_prog (user_id int not null references jm_users(id) on delete cascade, act text not null, d jsonb not null, ver int not null default 1, at timestamptz not null default now(), primary key (user_id, act))`,
  `create table if not exists jm_rate (k text primary key, n int not null, exp timestamptz not null)`,
  `create table if not exists jm_visit (day date primary key, n int not null default 0)`,
];

export function makeApi(query, opt = {}) {
  const rows = async (text, params = []) => { const r = await query(text, params); return Array.isArray(r) ? r : r.rows; };
  let ready = null;
  const ensure = () => (ready = ready || (async () => { for (const s of SCHEMA) { try { await rows(s); } catch (e) { /* 두 서버가 동시에 만들면 한쪽이 실패할 수 있어 한 번 더 */ await rows(s); } } })().catch((e) => { ready = null; throw e; }));

  /* 너무 많은 시도 막기. 주소(IP)는 저장하지 않고 잠깐 쓰는 해시로만 센다 */
  const rk = (kind, v) => kind + ':' + sha((opt.pepper || 'jm') + '|' + kind + '|' + v).slice(0, 32);
  const hit = async (k, sec) => (await rows(`insert into jm_rate (k, n, exp) values ($1, 1, now() + make_interval(secs => $2)) on conflict (k) do update set n = case when jm_rate.exp < now() then 1 else jm_rate.n + 1 end, exp = case when jm_rate.exp < now() then excluded.exp else jm_rate.exp end returning n`, [k, sec]))[0].n;
  const peek = async (ks) => { const o = {}; (await rows(`select k, n from jm_rate where k = any($1::text[]) and exp > now()`, [ks])).forEach((r) => (o[r.k] = r.n)); return o; };
  const slow = () => new ApiError(429, 'slow', '너무 여러 번 시도했어요. 10분쯤 뒤에 다시 해 주세요.');
  const tidy = async () => { await rows(`delete from jm_sess where exp < now()`); await rows(`delete from jm_rate where exp < now()`); await rows(`delete from jm_users where seen < now() - interval '1 year'`); };

  const pub = (u) => ({ id: u.uid, nick: u.nick, grade: u.grade, role: u.role === 'teacher' ? 'teacher' : 'student' });
  /* 선생님 코드 확인. 한 곳에서 10분에 8번, 모두 합쳐 한 시간에 60번 틀리면 잠깐 막는다 */
  const checkTeacher = async (ctx, code) => {
    const want = str(opt.teacher); if (!/^[0-9a-f]{64}$/.test(want)) throw new ApiError(503, 'noteacher', '아직 선생님 계정을 만들 수 없어요.');
    const kIp = rk('t', ctx.ip), kAll = rk('t', 'all'), n = await peek([kIp, kAll]); if ((n[kIp] || 0) >= 8 || (n[kAll] || 0) >= 60) throw slow();
    if (!timingSafeEqual(Buffer.from(want), Buffer.from(teacherHash(str(code).slice(0, 60))))) { await hit(kIp, 600); await hit(kAll, 3600); throw new ApiError(400, 'tcode', '선생님 코드가 맞지 않아요.'); }
  };
  const openSess = async (userId, keep) => { const tk = randomBytes(32).toString('base64url'), sec = keep ? KEEP_SEC : SHORT_SEC; await rows(`insert into jm_sess (th, user_id, keep, exp) values ($1, $2, $3, now() + make_interval(secs => $4))`, [sha(tk), userId, !!keep, sec]); return { token: tk, maxAge: keep ? KEEP_SEC : null }; };
  const who = async (token) => { if (!token || token.length > 100) return null; return (await rows(`select u.*, s.keep from jm_sess s join jm_users u on u.id = s.user_id where s.th = $1 and s.exp > now()`, [sha(token)]))[0] || null; };
  const need = async (ctx) => { const u = await who(ctx.token); if (!u) throw new ApiError(401, 'login', '로그인이 필요해요.'); return u; };
  const loadProg = async (id) => { const o = {}; (await rows(`select act, d from jm_prog where user_id = $1`, [id])).forEach((r) => (o[r.act] = r.d)); return o; };

  /* 비밀번호(또는 복구 코드) 확인. 틀린 횟수는 아이디와 접속한 곳을 묶어서 세므로, 친구가 장난쳐도 다른 곳의 본인은 막히지 않는다 */
  const guard = async (ctx, id, test) => {
    const kPair = rk('p', id + '|' + ctx.ip), kIp = rk('i', ctx.ip), kId = rk('u', id);
    const n = await peek([kPair, kIp, kId]);
    if ((n[kPair] || 0) >= 10 || (n[kIp] || 0) >= 400 || (n[kId] || 0) >= 100) throw slow();
    const ok = await test();
    if (!ok) { await hit(kPair, 600); await hit(kIp, 600); await hit(kId, 3600); }
    else await rows(`delete from jm_rate where k = $1`, [kPair]);
    return ok;
  };

  const acts = {
    /* 방문자 수. 날짜마다 숫자 하나만 저장하고 누가 왔는지는 남기지 않는다. 같은 기기는 하루에 한 번만 센다(기기가 마지막으로 센 날짜 d를 보낸다) */
    async visit(b, ctx) {
      const day = (await rows(`select to_char(now() at time zone 'Asia/Seoul', 'YYYY-MM-DD') as d`))[0].d;
      if (str(b.d) !== day && await hit(rk('v', ctx.ip), 3600) <= 1500) { await rows(`insert into jm_visit (day, n) values ($1::date, 1) on conflict (day) do update set n = jm_visit.n + 1`, [day]); await rows(`delete from jm_rate where exp < now()`).catch(() => {}); }
      const r = (await rows(`select coalesce(sum(n), 0)::int as total, coalesce(sum(n) filter (where day = $1::date), 0)::int as today from jm_visit`, [day]))[0];
      return { day, today: r.today, total: r.total };
    },
    async me(b, ctx) {
      const u = await who(ctx.token); if (!u) return { user: null, clear: !!ctx.token };
      await rows(`update jm_users set seen = now() where id = $1 and seen < now() - interval '6 hours'`, [u.id]);
      return { user: pub(u), keep: u.keep, prog: await loadProg(u.id) };
    },
    async signup(b, ctx) {
      if (b.agree !== true) throw bad('안내를 읽고 확인란에 표시해 주세요.', 'agree');
      const id = cleanId(b.id), pw = cleanPw(b.pw, id), nick = cleanNick(b.nick);
      const kIp = rk('s', ctx.ip); if (((await peek([kIp]))[kIp] || 0) >= 150) throw slow();
      const role = b.role === 'teacher' ? 'teacher' : 'student'; if (role === 'teacher') await checkTeacher(ctx, b.tcode);
      const code = newCode();
      const u = (await rows(`insert into jm_users (uid, nick, grade, pw, rc, role) values ($1, $2, $3, $4, $5, $6) on conflict (uid) do nothing returning *`, [id, nick, role === 'teacher' ? null : cleanGrade(b.grade), await hashPw(pw), codeHash(code), role]))[0];
      if (!u) throw new ApiError(409, 'taken', '이미 쓰고 있는 아이디예요. 다른 아이디로 정해 주세요.');
      await hit(kIp, 3600);
      return { user: pub(u), keep: !!b.keep, code, prog: {}, set: await openSess(u.id, b.keep) };
    },
    async login(b, ctx) {
      const id = str(b.id).trim().toLowerCase().slice(0, 40), pw = str(b.pw).slice(0, 200); let u = null;
      const ok = await guard(ctx, id, async () => { u = (await rows(`select * from jm_users where uid = $1`, [id]))[0]; const good = await checkPw(pw, u ? u.pw : DUMMY); return !!u && good; });
      if (!ok) throw new ApiError(401, 'wrong', '아이디나 비밀번호가 맞지 않아요.');
      await rows(`update jm_users set seen = now() where id = $1`, [u.id]);
      if (Math.random() < .1) await tidy().catch(() => {}); else await rows(`delete from jm_rate where exp < now()`).catch(() => {});
      return { user: pub(u), keep: !!b.keep, prog: await loadProg(u.id), set: await openSess(u.id, b.keep) };
    },
    async logout(b, ctx) { if (ctx.token) await rows(`delete from jm_sess where th = $1`, [sha(ctx.token)]); return { user: null, clear: true }; },
    async save(b, ctx) {
      const u = await need(ctx);
      if (str(b.uid) !== u.uid) throw new ApiError(409, 'other', '다른 계정으로 로그인되어 있어요.');
      const now = Date.now(), items = b.items && typeof b.items === 'object' && !Array.isArray(b.items) ? b.items : {};
      let todo = Object.keys(items).filter((k) => /^([a-z][a-z0-9]{2,11}|_days)$/.test(k)).slice(0, 80);
      const out = {}; if (!todo.length) return { prog: out };
      const cnt = (await rows(`select count(*)::int as n from jm_prog where user_id = $1`, [u.id]))[0].n;
      if (cnt > 600) throw bad('기록이 너무 많아요.');
      for (let round = 0; round < 4 && todo.length; round++) {
        const cur = {}; (await rows(`select act, d, ver from jm_prog where user_id = $1 and act = any($2::text[])`, [u.id, todo])).forEach((r) => (cur[r.act] = r));
        const put = todo.map((act) => ({ act, d: mergeRec(act, cur[act] && cur[act].d, cleanRec(act, items[act], now)), ver: cur[act] ? cur[act].ver : 0 }));
        /* 그사이 다른 기기가 먼저 저장했으면(ver가 다르면) 다시 읽어서 합친다 */
        const done = (await rows(`with x as (select * from jsonb_to_recordset($2::jsonb) as t(act text, d jsonb, ver int)),
          up as (update jm_prog p set d = x.d, ver = p.ver + 1, at = now() from x where p.user_id = $1 and p.act = x.act and p.ver = x.ver returning p.act),
          ins as (insert into jm_prog (user_id, act, d) select $1, x.act, x.d from x where x.ver = 0 on conflict do nothing returning act)
          select act from up union all select act from ins`, [u.id, JSON.stringify(put)])).map((r) => r.act);
        put.forEach((p) => { if (done.includes(p.act)) out[p.act] = p.d; }); todo = todo.filter((a) => !done.includes(a));
      }
      if (todo.length) throw new ApiError(503, 'busy', '잠시 뒤에 다시 저장할게요.');
      return { prog: out };
    },
    async profile(b, ctx) { const u = await need(ctx); const r = (await rows(`update jm_users set nick = $2, grade = $3 where id = $1 returning *`, [u.id, cleanNick(b.nick), cleanGrade(b.grade)]))[0]; return { user: pub(r) }; },
    async teacher(b, ctx) { /* 이미 만든 계정을 선생님 계정으로 바꾸기 */
      const u = await need(ctx); await checkTeacher(ctx, b.tcode);
      const r = (await rows(`update jm_users set role = 'teacher' where id = $1 returning *`, [u.id]))[0]; return { user: pub(r) };
    },
    async password(b, ctx) {
      const u = await need(ctx); if (!await guard(ctx, u.uid, () => checkPw(str(b.old).slice(0, 200), u.pw))) throw new ApiError(400, 'wrong', '지금 비밀번호가 맞지 않아요.');
      const pw = cleanPw(b.pw, u.uid); await rows(`update jm_users set pw = $2 where id = $1`, [u.id, await hashPw(pw)]); await rows(`delete from jm_sess where user_id = $1`, [u.id]);
      return { user: pub(u), set: await openSess(u.id, u.keep) };
    },
    async code(b, ctx) { /* 복구 코드 새로 받기 */
      const u = await need(ctx); if (!await guard(ctx, u.uid, () => checkPw(str(b.pw).slice(0, 200), u.pw))) throw new ApiError(400, 'wrong', '비밀번호가 맞지 않아요.');
      const code = newCode(); await rows(`update jm_users set rc = $2 where id = $1`, [u.id, codeHash(code)]); return { code };
    },
    async reset(b, ctx) { /* 비밀번호를 잊었을 때: 아이디 + 복구 코드 */
      const id = str(b.id).trim().toLowerCase().slice(0, 40); let u = null;
      const ok = await guard(ctx, id, async () => { u = (await rows(`select * from jm_users where uid = $1`, [id]))[0]; return !!u && timingSafeEqual(Buffer.from(u.rc), Buffer.from(codeHash(str(b.code).slice(0, 60)))); });
      if (!ok) throw new ApiError(401, 'wrong', '아이디나 복구 코드가 맞지 않아요.');
      const pw = cleanPw(b.pw, u.uid), code = newCode();
      await rows(`update jm_users set pw = $2, rc = $3, seen = now() where id = $1`, [u.id, await hashPw(pw), codeHash(code)]); await rows(`delete from jm_sess where user_id = $1`, [u.id]);
      return { user: pub(u), keep: false, code, prog: await loadProg(u.id), set: await openSess(u.id, false) };
    },
    async wipe(b, ctx) { /* 회원 탈퇴: 계정과 기록을 모두 지운다 */
      const u = await need(ctx); if (!await guard(ctx, u.uid, () => checkPw(str(b.pw).slice(0, 200), u.pw))) throw new ApiError(400, 'wrong', '비밀번호가 맞지 않아요.');
      await rows(`delete from jm_users where id = $1`, [u.id]); return { user: null, clear: true };
    },
  };
  return async (name, body, ctx) => { if (!Object.hasOwn(acts, name)) throw new ApiError(404, 'none', '없는 기능이에요.'); await ensure(); return acts[name](body, ctx); };
}
