(() => {
 'use strict';
 const root=document.querySelector('[data-dispatch-desk]');
 if(!root)return;
 const q=s=>root.querySelector(s), rounds=[...root.querySelectorAll('[data-dd-round]')], next=q('[data-dd-next]'), status=q('[data-dd-status]');
 let index=0,correct=false,count=0;
 function show(focus=false){
  rounds.forEach((r,i)=>r.hidden=i!==index);
  next.hidden=true;
  status.textContent='';
  if(focus)rounds[index].querySelector('h3').focus();
 }
 function meter(){q('progress').value=count;q('[data-dd-count]').textContent=count+' of '+rounds.length+' checks completed';}
 rounds.forEach((r,i)=>r.querySelectorAll('[data-dd-answer]').forEach(b=>b.addEventListener('click',()=>{
  if(i!==index||correct)return;
  if(b.dataset.ddAnswer!==r.dataset.ddRound){status.textContent='Not quite. Inspect both sheets and check their imprint, date or names before trying again.';return;}
  correct=true;count++;meter();status.textContent=r.querySelector('template').content.textContent;
  if(count===rounds.length){
   status.textContent+=' Dispatch complete.';
   document.dispatchEvent(new CustomEvent('history:declaration-checkpoint',{detail:'dispatch'}));
  }else next.hidden=false;
 })));
 next.addEventListener('click',()=>{if(!correct||index>=rounds.length-1)return;index++;correct=false;show(true);});
 q('[data-dd-reset]').addEventListener('click',()=>{index=0;count=0;correct=false;meter();show(true);});
 show();q('[data-dd-play]').hidden=false;
})();
