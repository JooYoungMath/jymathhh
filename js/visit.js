/* 오른쪽 위 방문자 수. 기기에는 '마지막으로 센 날짜'만 남기고, 서버에는 날짜별 숫자만 쌓인다 */
(function () {
  const box = document.getElementById('visit'); if (!box) return;
  const get = () => { try { return JSON.parse(localStorage.getItem('jm-visit') || '{}') || {}; } catch (e) { return {}; } };
  const put = (v) => { try { localStorage.setItem('jm-visit', JSON.stringify(v)); } catch (e) {} };
  const nf = (n) => Number(n || 0).toLocaleString('ko-KR');
  const draw = (v) => { M.clear(box).append(M.h('span', null, '오늘 ', M.h('b', null, nf(v.today))), M.h('i', { 'aria-hidden': 'true' }), M.h('span', null, '누적 ', M.h('b', null, nf(v.total)))); box.title = '방문자 수: 오늘 ' + nf(v.today) + '명, 누적 ' + nf(v.total) + '명. 같은 기기는 하루에 한 번만 세요.'; box.hidden = false; };
  let busy = false, last = 0;
  async function load() {
    if (busy || document.hidden || Date.now() - last < 6e5) return; busy = true;
    try {
      const old = get(), r = await fetch('/api/jm?a=visit', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ d: old.day || '' }) }), v = await r.json();
      if (v && v.ok && v.day) { put({ day: v.day }); last = Date.now(); draw(v); }
    } catch (e) { /* 인터넷이 끊기면 숨긴 채로 둔다 */ }
    busy = false;
  }
  load(); addEventListener('focus', load);
})();
