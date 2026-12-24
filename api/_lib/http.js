/* 요청을 확인하고 쿠키를 다루는 부분. api/jm.js와 시험용 서버가 함께 쓴다. */
import { ApiError } from './core.js';
const NAME = 'jm_s';
const cookie = (v, maxAge, secure) => `${NAME}=${v}; Path=/api; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}${maxAge == null ? '' : '; Max-Age=' + maxAge}`;
const tokenOf = (req) => { const m = /(?:^|;\s*)jm_s=([A-Za-z0-9_-]{20,100})/.exec(req.headers.cookie || ''); return m ? m[1] : ''; };

/* 본문은 128KB까지만 */
async function readBody(req) {
  if (req.body !== undefined) { if (typeof req.body === 'string') return req.body ? JSON.parse(req.body) : {}; if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString('utf8') || '{}'); return req.body || {}; }
  const parts = []; let n = 0; for await (const c of req) { n += c.length; if (n > 131072) throw new ApiError(413, 'big', '보낸 내용이 너무 커요.'); parts.push(c); }
  return JSON.parse(Buffer.concat(parts).toString('utf8') || '{}');
}

export function makeHandler(getApi, { secure = true } = {}) {
  return async function handler(req, res) {
    const send = (status, obj, ck) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff'); if (ck) res.setHeader('Set-Cookie', ck); res.end(JSON.stringify(obj)); };
    try {
      if (req.method !== 'POST') return send(405, { ok: false, code: 'method', msg: '쓸 수 없는 방법이에요.' });
      /* 다른 사이트가 학생 대신 요청하지 못하게 */
      if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw new ApiError(415, 'type', '잘못된 요청이에요.');
      const og = req.headers.origin; let same = false; try { same = !!og && new URL(og).host === (req.headers['x-forwarded-host'] || req.headers.host); } catch (e) {}
      if (!same) throw new ApiError(403, 'origin', '이 사이트에서만 쓸 수 있어요.');
      const api = await getApi(); if (!api) return send(503, { ok: false, code: 'off', msg: '아직 로그인 기능을 켜지 않았어요.' });
      let body; try { body = await readBody(req); } catch (e) { if (e instanceof ApiError) throw e; throw new ApiError(400, 'json', '잘못된 요청이에요.'); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApiError(400, 'json', '잘못된 요청이에요.');
      const name = new URL(req.url, 'http://x').searchParams.get('a') || '';
      const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim();
      const { set, clear, ...out } = await api(name, body, { token: tokenOf(req), ip });
      send(200, { ok: true, ...out }, set ? cookie(set.token, set.maxAge, secure) : clear ? cookie('', 0, secure) : null);
    } catch (e) {
      if (e instanceof ApiError) return send(e.status, { ok: false, code: e.code, msg: e.message });
      console.error('jm api', e && e.message); send(500, { ok: false, code: 'server', msg: '서버에 문제가 생겼어요. 잠시 뒤에 다시 해 주세요.' });
    }
  };
}
