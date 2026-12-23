/* 화면 구성과 이동 */
(function () {
  const { h } = M;
  const app = document.getElementById('app');
  const crumbs = document.getElementById('crumbs');
  let cleanup = null;
  const actsOf = (uid) => Object.values(M.acts).filter((a) => a.unit === uid).sort((a, b) => a.sec - b.sec || (a.page || 0) - (b.page || 0));
  const area = (k) => M.areas.find((a) => a.key === k);

  /* 글자 크기 & 전체 화면 */
  let zoom = +(localStorage.getItem('jm-zoom') || 100);
  const applyZoom = () => { document.documentElement.style.fontSize = zoom + '%'; localStorage.setItem('jm-zoom', zoom); };
  applyZoom();
  document.getElementById('zoomIn').onclick = () => { zoom = Math.min(160, zoom + 10); applyZoom(); };
  document.getElementById('zoomOut').onclick = () => { zoom = Math.max(70, zoom - 10); applyZoom(); };
  const toggleFull = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
  document.getElementById('fullBtn').onclick = toggleFull;
  document.addEventListener('keydown', (e) => { if (e.target.closest('input,select,textarea')) return; if (e.key === 'f' || e.key === 'F') toggleFull(); });

  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    window.scrollTo(0, 0);
    if (!parts.length) return home();
    const u = M.units.find((x) => x.id === parts[0]);
    if (!u) return home();
    const list = actsOf(u.id);
    const act = list.find((a) => a.id === parts[1]) || list[0];
    unitPage(u, list, act);
  }

  function home() {
    crumbs.innerHTML = '';
    document.title = '주영쌤, 매쓰 주세요 | 중학교 수학 3 수업 활동';
    const total = Object.keys(M.acts).length;
    M.clear(app).append(
      h('section', { class: 'hero' },
        h('div', { class: 'hero-text' },
          h('div', { class: 'eyebrow' }, '중학교 수학 3 · 수업용 활동 모음'),
          h('h1', { html: '주영쌤,<br><em>매쓰</em> 주세요!' }),
          h('p', { class: 'lead', html: '수술실에는 <b>메스</b>, 수학 시간에는 <b>매쓰(Math)</b>.<br>개념을 직접 끌고, 돌리고, 맞혀 보며 이해하는 활동 ' + total + '개를 단원별로 모았어요.' }),
          h('div', { class: 'hero-cta' },
            h('a', { class: 'btn primary lg', href: '#/u1' }, 'Ⅰ단원부터 시작하기'),
            h('a', { class: 'btn ghost lg', href: '#units' , onclick: (e) => { e.preventDefault(); document.getElementById('units').scrollIntoView({ behavior: 'smooth' }); } }, '단원 고르기'))),
        h('div', { class: 'hero-art' }, h('img', { src: 'assets/hero.svg', alt: '의사 학생이 주영쌤에게 매쓰를 달라고 하는 그림' }))),
      h('section', { id: 'units', class: 'areas' },
        M.areas.map((ar) => {
          const us = M.units.filter((u) => u.area === ar.key);
          return h('div', { class: 'area', style: { '--ac': ar.color } },
            h('h2', { class: 'area-name' }, h('span', { class: 'dot' }), ar.name),
            h('div', { class: 'ucards' }, us.map((u) => {
              const list = actsOf(u.id);
              const kinds = {}; list.forEach((a) => (kinds[a.kind] = (kinds[a.kind] || 0) + 1));
              return h('a', { class: 'ucard', href: '#/' + u.id },
                h('div', { class: 'uno' }, u.no),
                h('div', { class: 'ubody' },
                  h('div', { class: 'utitle' }, u.title),
                  h('div', { class: 'uhook' }, '“' + u.hook + '”'),
                  h('div', { class: 'ukinds' }, Object.entries(kinds).map(([k, n]) => h('span', { class: 'kchip', style: { '--kc': M.kinds[k].color } }, M.kinds[k].label + ' ' + n)))),
                h('div', { class: 'uarrow' }, '→'));
            })));
        })),
      h('footer', { class: 'foot' }, '미래엔 중학교 수학 3 교과서의 단원 순서를 따라 만든 수업 보조 자료입니다. 활동 설명과 문제는 새로 만들었어요. 단축키: F 전체 화면, ←/→ 풀이 단계 이동'));
  }

  function unitPage(u, list, act) {
    const ar = area(u.area);
    document.title = `${u.no}. ${u.title} · ${act.title} | 주영쌤, 매쓰 주세요`;
    crumbs.innerHTML = '';
    crumbs.append(h('a', { href: '#/' }, '홈'), h('span', { class: 'sep' }, '›'), h('span', { style: { color: ar.color } }, ar.name), h('span', { class: 'sep' }, '›'), h('b', null, `${u.no}. ${u.title}`));

    const nav = h('aside', { class: 'side' });
    nav.append(h('div', { class: 'side-head', style: { '--ac': ar.color } }, h('div', { class: 'side-no' }, u.no), h('div', null, h('div', { class: 'side-t' }, u.title), h('div', { class: 'side-p' }, '교과서 ' + u.pages))));
    const unitSel = h('div', { class: 'unitjump' }, M.units.map((x) => h('a', { href: '#/' + x.id, class: x.id === u.id ? 'on' : '', title: x.title, style: { '--ac': area(x.area).color } }, x.no)));
    nav.append(unitSel);
    u.secs.forEach((s, si) => {
      const items = list.filter((a) => a.sec === si);
      if (!items.length) return;
      nav.append(h('div', { class: 'sec' }, s));
      items.forEach((a) => nav.append(h('a', { class: 'item' + (a === act ? ' on' : ''), href: `#/${u.id}/${a.id}` },
        h('span', { class: 'kdot', style: { background: M.kinds[a.kind].color } }), h('span', { class: 'it' }, a.title), a.page ? h('span', { class: 'pg' }, a.page + '쪽') : null)));
    });

    const idx = list.indexOf(act);
    const stage = h('div', { class: 'stage' });
    const concept = act.concept ? h('details', { class: 'concept', open: true }, h('summary', null, '개념 한눈에'), h('div', { class: 'cbody', html: act.concept })) : null;
    const main = h('section', { class: 'main', style: { '--ac': ar.color } },
      h('div', { class: 'ahead' },
        h('div', { class: 'ameta' },
          h('span', { class: 'kbadge', style: { '--kc': M.kinds[act.kind].color } }, M.kinds[act.kind].label),
          h('span', { class: 'asec' }, u.secs[act.sec]),
          act.page ? h('span', { class: 'apg' }, '교과서 ' + act.page + '쪽') : null),
        h('h1', { class: 'atitle', html: act.title })),
      concept, stage,
      h('div', { class: 'anav' },
        idx > 0 ? h('a', { class: 'btn ghost', href: `#/${u.id}/${list[idx - 1].id}` }, '◀ ' + list[idx - 1].title) : h('span'),
        idx < list.length - 1 ? h('a', { class: 'btn primary', href: `#/${u.id}/${list[idx + 1].id}` }, list[idx + 1].title + ' ▶')
          : (M.units[M.units.indexOf(u) + 1] ? h('a', { class: 'btn primary', href: '#/' + M.units[M.units.indexOf(u) + 1].id }, '다음 단원으로 ▶') : h('span'))));
    M.clear(app).append(h('div', { class: 'unit' }, nav, main));
    try { cleanup = act.mount(stage) || null; }
    catch (e) { console.error(e); stage.append(h('div', { class: 'infobox' }, '활동을 불러오지 못했어요: ' + e.message)); }
  }

  window.addEventListener('hashchange', route);
  route();
})();
