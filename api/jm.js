/* 학생 로그인과 학습 기록 저장 (Vercel 함수). 데이터베이스 주소는 Vercel 환경 변수 DATABASE_URL에만 있다. */
import { neon } from '@neondatabase/serverless';
import { makeApi } from './_lib/core.js';
import { makeHandler } from './_lib/http.js';
let api = null;
const getApi = () => {
  if (api) return api;
  const url = process.env.DATABASE_URL; if (!url) return null;
  const sql = neon(url);
  return (api = makeApi((text, params) => sql.query(text, params), { pepper: url }));
};
export default makeHandler(getApi);
