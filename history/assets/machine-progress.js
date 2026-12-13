(() => {
 'use strict';
 const board=document.querySelector('[data-tm-board]');
 if(!board)return;
 const cards=[...document.querySelectorAll('[data-tm-journal]')].map(el=>({
  el, key:'history-explorer.'+el.dataset.tmJournal+'-journal.v1',
  base:el.getAttribute('href'), place:el.dataset.tmPlace,
  required:el.dataset.tmRequired.split(','), anchor:el.dataset.tmAnchor,
  button:el.querySelector('[data-tm-enter]'), badge:el.querySelector('[data-tm-state]')
 }));
 const meter=board.querySelector('[data-tm-board-meter]'), copy=board.querySelector('[data-tm-progress-status]'), go=board.querySelector('[data-tm-continue]');
 function state(card){
  let raw;
  try{raw=localStorage.getItem(card.key);}catch{return {unavailable:true};}
  try{
   const data=JSON.parse(raw||'{}');
   const entries=new Set(Array.isArray(data?.checkpoints)?data.checkpoints:[]);
   const count=card.required.filter(key=>entries.has(key)).length;
   return {count,started:count>0,complete:count===card.required.length&&data?.report===true};
  }catch{return {count:0,started:false,complete:false};}
 }
 function render(){
  const states=cards.map(state), blocked=states.some(s=>s.unavailable);
  const complete=states.filter(s=>s.complete).length;
  const active=states.filter(s=>s.started&&!s.complete).length;
  meter.hidden=blocked;
  meter.max=cards.length;meter.value=complete;
  copy.textContent=blocked?'This browser can’t show saved progress. All destinations are still open.':
    complete+' of '+cards.length+' field reports finished'+(active?' · '+active+' in progress':'')+'.';
  cards.forEach((card,i)=>{
   const {el,base,anchor,button,badge,place,required}=card, info=states[i];
   const continuing=!blocked&&info.started;
   el.href=continuing?base+'#'+anchor:base;
   button.textContent=(info.complete?'Revisit ':continuing?'Continue ':'Enter ')+place+' →';
   badge.hidden=blocked;
   badge.dataset.state=info.complete?'done':info.started?'active':'new';
   badge.textContent=info.complete?'✓ Field report finished':info.started?
     info.count===required.length?'Ready for the evidence check':info.count+' of '+required.length+' core stops recorded':'Not started';
  });
  const choice=blocked?-1:states.findIndex(s=>s.started&&!s.complete);
  const untouched=blocked?-1:states.findIndex(s=>!s.started);
  const next=cards[choice<0?untouched:choice];
  if(next){
   go.href=next.base+(choice>=0?'#'+next.anchor:'');
   go.textContent=(choice>=0?'Continue ':'Start at ')+next.place+' →';
  }
  go.hidden=!next;
  board.hidden=false;
 }
 render();
 window.addEventListener('pageshow',render);
 window.addEventListener('storage',e=>{if(e.key===null||cards.some(c=>c.key===e.key))render();});
})();
