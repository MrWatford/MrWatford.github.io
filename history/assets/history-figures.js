(() => {
  'use strict';
  const controls=document.querySelector('[data-hf-controls]');
  if(!controls)return;
  const get=k=>controls.querySelector('[data-hf-'+k+']');
  const search=get('search'),category=get('category'),era=get('era');
  const count=document.querySelector('[data-hf-count]'),empty=document.querySelector('[data-hf-empty]');
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const figures=[...document.querySelectorAll('[data-hf-figure]')].map(el=>({el,text:norm(el.dataset.search)}));
  function update(){
    const terms=norm(search.value).trim().split(/\s+/).filter(Boolean);
    let visible=0;
    for(const f of figures){
      const shown=(!category.value||f.el.dataset.category===category.value)&&(!era.value||f.el.dataset.era===era.value)&&terms.every(t=>f.text.includes(t));
      f.el.hidden=!shown;visible+=Number(shown);
    }
    count.textContent=visible+' of '+figures.length+' '+(controls.dataset.hfNoun||'profiles')+' shown';empty.hidden=visible>0;
  }
  search.addEventListener('input',update);category.addEventListener('change',update);era.addEventListener('change',update);
  get('reset').addEventListener('click',()=>{search.value='';category.value='';era.value='';update();search.focus();});
  controls.hidden=false;update();
  window.addEventListener('pageshow',update);
})();
