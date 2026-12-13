(() => {
  'use strict';
  const form=document.querySelector('[data-wy-form]');
  if(!form)return;
  const input=form.querySelector('[data-wy-year]'),era=form.querySelector('[data-wy-era]');
  const status=document.querySelector('[data-wy-status]');
  const result=document.querySelector('[data-wy-results]'),title=document.querySelector('[data-wy-result-title]');
  const list=document.querySelector('[data-wy-results-list]'),empty=document.querySelector('[data-wy-empty]');
  const features=[...document.querySelectorAll('[data-wy-panel]')];
  const choices=[...document.querySelectorAll('[data-wy-feature]')];
  const records=[...document.querySelectorAll('[data-wy-record]')];
  const pretty=y=>y<0?(-y)+' BC':'AD '+y;
  function view(y){
    if(!y||Math.abs(y)>9999)return;
    input.value=Math.abs(y);era.value=y<0?'BC':'AD';
    const featured=features.find(x=>Number(x.dataset.wyPanel)===y);
    for(const panel of features)panel.hidden=panel!==featured;
    for(const a of choices){
      if(Number(a.dataset.wyFeature)===y)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
    list.replaceChildren();result.hidden=!!featured;
    if(featured){
      status.textContent=featured.querySelectorAll('.wy-record').length+' selected records for '+pretty(y)+'.';return;
    }
    const picked=records.filter(t=>Number(t.dataset.wyStart)<=y&&Number(t.dataset.wyEnd)>=y);
    title.textContent='Dated records for '+pretty(y);
    for(const t of picked){
      const card=t.content.firstElementChild.cloneNode(true);
      card.id='lookup-'+t.dataset.wyRecord;
      if(Number(t.dataset.wyStart)!==y)card.querySelector('.wy-date span').textContent='Range overlaps the year';
      list.append(card);
    }
    empty.hidden=picked.length>0;
    status.textContent=picked.length+' matching '+(picked.length===1?'record':'records')+' for '+pretty(y)+'.';
  }
  function route(){
    const hash=location.hash;
    const match=/^#year-(bc-)?([1-9][0-9]{0,3})$/.exec(hash);
    if(match)view(Number(match[2])*(match[1]?-1:1));
    else if(hash.startsWith('#year-record-')){
      const selected=features.find(panel=>[...panel.querySelectorAll('article[id]')].some(card=>'#'+card.id===hash));
      if(selected)view(Number(selected.dataset.wyPanel));
    }else if(!hash)view(1969);
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const absolute=Number(input.value);
    if(!Number.isInteger(absolute)||absolute<1||absolute>9999)return;
    const next='#year-'+(era.value==='BC'?'bc-':'')+absolute;
    if(location.hash===next)route();else location.hash=next;
  });
  for(const choice of choices)choice.addEventListener('click',()=>{
    const target=features.find(p=>p.dataset.wyPanel===choice.dataset.wyFeature);
    if(target)target.hidden=false;
  });
  window.addEventListener('hashchange',route);
  form.hidden=false;
  view(1969);
  route();
})();
