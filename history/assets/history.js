(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try { theme = localStorage.getItem('history-appearance') || theme; } catch {}
  const themeBtn = document.querySelector('.theme');
  function paint() {
    document.documentElement.dataset.theme = theme;
    if (themeBtn) {
      themeBtn.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
      themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Use light appearance' : 'Use dark appearance');
    }
  }
  paint();
  if (themeBtn) themeBtn.hidden = false;
  themeBtn?.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('history-appearance',theme); } catch {}
    paint();
  });
  const mode = $('reading-mode');
  if (mode) {
    mode.hidden = false;
    const controls = [...mode.querySelectorAll('button')];
    function choose(n) {
      controls.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)));
      document.querySelectorAll('[data-reading]').forEach((part,i)=>part.hidden=i>n);
    }
    controls.forEach((btn,i)=>btn.addEventListener('click',()=>choose(i)));
    choose(1);
  }
  const records = window.HISTORY_INDEX;
  if (!records || !$('results')) return;
  const query = $('query'), dept = $('dept'), era = $('era');
  for (const id of ['hero-search','filters','surprise']) $(id).hidden=false;
  const depts = [...new Set(records.flatMap(r=>r.departments))].sort();
  const eras = [...new Set(records.map(r=>r.era))];
  for (const d of depts) dept.add(new Option(d,d));
  for (const e of eras) era.add(new Option(e,e));
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const symbols = {'code-of-hammurabi':'law-stele','great-isaiah-scroll':'scroll','magna-carta':'charter','jikji':'printing','declaration-of-independence':'charter','thirteenth-amendment':'charter','wright-flyer':'biplane','selma-to-montgomery':'bridge','mansa-musa-atlas':'map-icon','great-mosque-djenne':'earthen-building','benin-brass-plaques':'plaque-icon','cahokia-mounds':'terraces-icon','cliff-palace':'cliff-icon','hiawatha-belt':'beads-icon','nasca-lines':'lines-icon','machu-picchu':'terraces-icon','inka-khipu':'cords-icon'};
  const texts = records.map(r=>({r,title:norm(r.title),all:norm([r.title,r.summary,r.date,r.sort,r.region,r.era,r.kind,...r.tags,...r.departments].join(' '))}));
  const node = (tag,content,cls) => {
    const el = document.createElement(tag);
    el.textContent = content;
    if (cls) el.className=cls;
    return el;
  };
  function update(){
    const q=norm(query.value);
    const words=q ? q.split(' ') : [];
    const matches=texts.filter(({r,all})=>(!dept.value||r.departments.includes(dept.value))&&(!era.value||r.era===era.value)&&words.every(w=>all.includes(w)))
      .sort((a,b)=>(Number(b.title.includes(q))-Number(a.title.includes(q))) || (a.r.sort??Infinity)-(b.r.sort??Infinity) || a.r.title.localeCompare(b.r.title));
    $('results-status').textContent=matches.length ? matches.length + (matches.length===1?' article':' articles') : 'No articles match those filters. Try a shorter search or clear the filters.';
    $('results').replaceChildren(...matches.map(({r})=>{
      const c=node('article','','card');
      c.dataset.kind=r.kind;
      c.dataset.exhibit=r.id;
      const art=node('div','','exhibit-art');
      art.setAttribute('aria-hidden','true');
      const ns='http://www.w3.org/2000/svg';
      const svg=document.createElementNS(ns,'svg');
      svg.setAttribute('viewBox','0 0 170 108');
      const use=document.createElementNS(ns,'use');
      use.setAttribute('href','#'+(symbols[r.id]||r.id));
      svg.append(use);
      art.append(svg);
      const contents=node('div','','exhibit-body');
      const a=node('a','Read article →');
      a.href='articles/'+r.id+'.html';
      a.setAttribute('aria-label','Read '+r.title);
      contents.append(node('p',r.kind+' · '+r.date,'eyebrow'),node('h3',r.title),node('p',r.summary),a);
      c.append(art,contents);
      return c;
    }));
  }
  $('hero-search').addEventListener('submit',e=>{
    e.preventDefault();
    query.value=$('start-query').value;dept.value='';era.value='';
    update();$('encyclopedia').scrollIntoView();$('catalog-title').focus({preventScroll:true});
  });
  $('filters').addEventListener('input',update);
  $('filters').addEventListener('submit',e=>{e.preventDefault();update();});
  $('filters').addEventListener('reset',e=>{e.preventDefault();query.value='';dept.value='';era.value='';update();});
  $('surprise').addEventListener('click',()=>location.href='articles/'+records[Math.floor(Math.random()*records.length)].id+'.html');
  update();
})();
