/* 수학 실험실 입구 (#/lab). 각 실험은 자기 파일에서 M.labs.push({...})와 M.pages['lab-이름']을 등록한다.
   M.labs 항목: { id: 'lab-graph', group: 0~3, order, title, desc, grade: '1~3학년', art: () => 300×170 SVG 요소 } */
(function () {
  const { h } = M; M.labs = M.labs || []; M.pages = M.pages || {};
  const G = [['실험실', '숫자와 도형을 마음대로 바꿔 보며 확인하는 곳'], ['이야기 속 실험', '옛날 수학자의 방법을 직접 따라 해 봐요'], ['이상한 수학', '분명히 맞는 것 같은데 왜 그럴까? 까닭을 찾아봐요'], ['만들기와 프로젝트', '배운 수학으로 작품을 만들고 문제를 차례로 풀어요']];
  M.addCss('lab', `
    .lab-g { margin: 6px 0 26px; } .lab-g h2 { font-family: var(--title); font-weight: 400; font-size: 1.5rem; margin: 0 0 2px; color: #0a63b8; } .lab-g > p { margin: 0 0 12px; color: var(--sub); }
    .lab-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(270px, 100%), 1fr)); gap: 16px; }
    .lab-c { display: flex; flex-direction: column; background: #fff; border-radius: 18px; overflow: hidden; color: inherit; text-decoration: none; border: 1px solid #c9e2f4; box-shadow: 0 5px 0 #c9e2f4, 0 14px 24px rgba(16, 80, 140, .13); transition: transform .18s, box-shadow .18s; }
    .lab-c:hover { transform: translateY(-4px); box-shadow: 0 9px 0 #c9e2f4, 0 22px 30px rgba(16, 80, 140, .18); } .lab-c:active { transform: translateY(3px); box-shadow: 0 2px 0 #c9e2f4, 0 6px 12px rgba(16, 80, 140, .16); }
    .lab-c .pic { aspect-ratio: 300 / 170; background: linear-gradient(180deg, #e2f3fe, #f7fcff); overflow: hidden; } .lab-c .pic svg { display: block; width: 100%; height: 100%; transition: transform .5s; } .lab-c:hover .pic svg { transform: scale(1.05); }
    .lab-c .tx { padding: 12px 16px 16px; display: grid; gap: 4px; } .lab-c b { font-size: 1.2rem; color: #10243a; } .lab-c span { color: var(--sub); line-height: 1.5; word-break: keep-all; } .lab-c small { justify-self: start; background: #e5f3fe; color: #0a63b8; font-weight: 800; border-radius: 999px; padding: 2px 11px; font-size: .86rem; }
    @media (prefers-reduced-motion: reduce) { .lab-c, .lab-c .pic svg { transition: none; } }`);
  M.pages.lab = { title: '수학 실험실', badge: '만지고 확인하기', desc: '정해진 문제 없이 직접 바꿔 보고, 만들고, 까닭을 찾아보는 곳이에요.', mount(stage) {
    G.forEach(([t, d], g) => { const L = M.labs.filter((x) => (x.group || 0) === g && M.pages[x.id]).sort((a, b) => (a.order || 0) - (b.order || 0)); if (!L.length) return;
      stage.append(h('section', { class: 'lab-g' }, h('h2', null, t), h('p', null, d), h('div', { class: 'lab-grid' }, L.map((x) => { const pic = h('div', { class: 'pic', 'aria-hidden': 'true' }); try { pic.append(x.art()); } catch (e) { console.error(e); } return h('a', { class: 'lab-c', href: '#/' + x.id }, pic, h('div', { class: 'tx' }, h('small', null, x.grade || '1~3학년'), h('b', null, x.title), h('span', null, x.desc))); })))); });
  } };
})();
