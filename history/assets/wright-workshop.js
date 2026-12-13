(() => {
 'use strict';
 const root=document.querySelector('[data-wright-workshop]');
 if(!root)return;
 const q=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
 const parts=all('[data-fw-part]'), slots=all('[data-fw-slot]'), mounted=new Set(), status=q('[data-fw-status]');
 const item=k=>q('#fw-'+k);
 const goalRows=all('[data-fw-goal]'), goalDone=new Set();
 const goalKey='history-explorer.first-flight-journal.v1';
 function renderGoals(){
  goalRows.forEach(row=>{
   const done=goalDone.has(row.dataset.fwGoal);
   row.dataset.goalState=done?'done':'waiting';
   row.querySelector('.tm-checkmark').textContent=done?'✓':'';
   row.querySelector('.tm-check-status').textContent=done?'Completed: ':'';
  });
 }
 function loadGoals(raw){
  goalDone.clear();
  try{const data=JSON.parse(raw||'{}');if(Array.isArray(data?.checkpoints))data.checkpoints.forEach(k=>goalDone.add(k));}catch{}
  renderGoals();
 }
 try{loadGoals(localStorage.getItem(goalKey));}catch{renderGoals();}
 document.addEventListener('history:first-flight-checkpoint',event=>{goalDone.add(event.detail);renderGoals();});
 window.addEventListener('storage',event=>{if(event.key===goalKey)loadGoals(event.newValue);});
 document.querySelector('[data-field-journal="first-flight"] [data-giza-clear]')?.addEventListener('click',()=>{goalDone.clear();renderGoals();});

 let selected='';
 function paint(){
  parts.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.fwPart===selected));b.setAttribute('aria-disabled',String(mounted.has(b.dataset.fwPart)));});
  slots.forEach(b=>{const filled=mounted.has(b.dataset.fwSlot);b.classList.toggle('fw-fitted',filled);b.setAttribute('aria-disabled',String(filled));});
  all('[data-fw-piece]').forEach(g=>g.classList.toggle('fw-installed',mounted.has(g.dataset.fwPiece)));
  q('progress').value=mounted.size;q('[data-fw-count]').textContent=mounted.size+' of 4 installed';
 }
 parts.forEach(b=>b.addEventListener('click',()=>{
  if(mounted.has(b.dataset.fwPart))return;
  selected=b.dataset.fwPart;paint();status.textContent=item(selected).dataset.name+' selected. Choose its place.';
 }));
 slots.forEach(b=>b.addEventListener('click',()=>{
  const key=b.dataset.fwSlot;
  if(mounted.has(key))return;
  if(!selected){status.textContent='Choose a part first, then its numbered socket.';return;}
  if(key!==selected){status.textContent='That part does not go there. Read its job and try a different socket.';return;}
  const record=item(key);mounted.add(key);selected='';paint();status.textContent=record.content.textContent;
  if(mounted.size===parts.length){
   status.textContent+=' Four pieces installed. Assembly complete.';
   document.dispatchEvent(new CustomEvent('history:first-flight-checkpoint',{detail:'workshop'}));
  }
 }));
 q('[data-fw-reset]').addEventListener('click',()=>{mounted.clear();selected='';paint();status.textContent='Workshop reset. Pick a part to start.';parts[0].focus();});
 paint();all('[data-fw-controls]').forEach(el=>el.hidden=false);
})();
