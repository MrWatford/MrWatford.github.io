(() => {
  const map=document.querySelector('.br-map-section');
  if(!map)return;
  const choices=[...map.querySelectorAll('[data-br-map]')];
  const notes=[...map.querySelectorAll('[data-br-place]')];
  function go(){
    const k=location.hash.startsWith('#region-')&&location.hash!=='#region-notes'?location.hash.slice(8):'';
    const selected=notes.find(el=>el.dataset.brPlace===k);
    for(const n of notes)n.hidden=!!selected&&n!==selected;
    for(const link of choices){
      if(selected&&link.dataset.brMap===k)link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
  }
  for(const link of choices)link.addEventListener('click',()=>{
    // Unhide the target before default fragment navigation; all notes remain in the no-script document.
    for(const n of notes)if(n.dataset.brPlace===link.dataset.brMap)n.hidden=false;
  });
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#region-"]');
    if(!link)return;
    for(const n of notes)if(n.id===link.hash.slice(1))n.hidden=false;
  });
  window.addEventListener('hashchange',go);
  go();
})();
