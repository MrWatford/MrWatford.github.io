(() => {
  'use strict';
  const el=document.querySelector('[data-bv-game]');
  if(!el)return;
  const q=k=>el.querySelector('[data-bv-'+k+']');
  const keys=[...q('answers').content.querySelectorAll('[data-bv-id]')];
  const tiles=[...el.querySelectorAll('[data-bv-tile]')];
  if(!keys.length||keys.length!==tiles.length)return;
  const heading=q('heading'),feedback=q('feedback'),filed=q('filed');
  let index=0;
  function markers(){
    q('count').textContent=index+' of '+keys.length+' records filed';
    q('markers').replaceChildren(...keys.map((_,i)=>{
      const li=document.createElement('li');
      li.dataset.done=String(i<index);li.textContent=i<index?'✓':String(i+1);
      li.setAttribute('aria-label','Record '+(i+1)+(i<index?' filed':' not yet filed'));
      return li;
    }));
  }
  for(const tile of tiles)tile.addEventListener('click',()=>{
    if(index>=keys.length)return;
    const key=keys[index];
    if(key.dataset.bvId!==tile.dataset.bvTile){
      feedback.textContent='Not yet. Look for the oldest record still on the desk.';return;
    }
    const li=document.createElement('li'), name=document.createElement('a'), date=document.createElement('strong');
    name.href='#voice-'+key.dataset.bvId;name.textContent=key.textContent;
    date.textContent=key.dataset.bvDate;
    li.append(date,name);filed.append(li);index++;tile.disabled=true;tile.dataset.filed='true';markers();
    heading.textContent=index===keys.length?'Timeline complete!':'Choose the next record';
    feedback.textContent='Filed: '+key.textContent+' ('+key.dataset.bvDate+').';
    heading.focus();
  });
  q('reset').addEventListener('click',()=>{
    index=0;filed.replaceChildren();feedback.textContent='';heading.textContent='Choose the first record';
    for(const tile of tiles){tile.disabled=false;delete tile.dataset.filed;}markers();heading.focus();
  });
  el.hidden=false;markers();
})();
