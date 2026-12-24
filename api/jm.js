/* 학생·선생님 로그인과 학습 기록 저장 (Vercel 함수). 데이터베이스 주소(DATABASE_URL)와 선생님 코드의 해시(TEACHER_CODE_HASH)는 Vercel 환경 변수에만 있다. */
import { neon } from '@neondatabase/serverless';
import { makeApi } from './_lib/core.js';
import { makeHandler } from './_lib/http.js';
let api = null;
const getApi = () => {
  if (api) return api;
  const url = process.env.DATABASE_URL; if (!url) return null;
  const sql = neon(url);
  return (api = makeApi((text, params) => sql.query(text, params), { pepper: url, teacher: process.env.TEACHER_CODE_HASH || '' }));
};
export default makeHandler(getApi);
