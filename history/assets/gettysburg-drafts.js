(() => {
 'use strict';
 const root=document.querySelector('[data-gettysburg-drafts]');
 if(!root)return;
 const q=s=>root.querySelector(s),rounds=[...root.querySelectorAll('[data-gd-round]')];
 const next=q('[data-gd-next]'),status=q('[data-gd-status]');
 let index=0,done=0,correct=false;
 function show(focus=false){
  rounds.forEach((a,i)=>a.hidden=i!==index);
  next.hidden=true;status.textContent='';
  if(focus)rounds[index].querySelector('h3').focus();
 }
 function meter(){q('progress').value=done;q('[data-gd-count]').textContent=done+' of 3 checks complete';}
 rounds.forEach((a,i)=>a.querySelectorAll('[data-gd-answer]').forEach(b=>b.addEventListener('click',()=>{
  if(i!==index||correct)return;
  if(b.dataset.gdAnswer!==a.dataset.gdRound){status.textContent='Try again. Read the two excerpts, or think about what a written draft can prove.';return;}
  correct=true;done++;meter();status.textContent=a.querySelector('template').content.textContent;
  if(done===rounds.length){
   status.textContent+=' Manuscript comparison complete.';
   document.dispatchEvent(new CustomEvent('history:gettysburg-checkpoint',{detail:'drafts'}));
  }else next.hidden=false;
 })));
 next.addEventListener('click',()=>{if(!correct||index>=rounds.length-1)return;index++;correct=false;show(true);});
 q('[data-gd-reset]').addEventListener('click',()=>{index=0;done=0;correct=false;meter();show(true);});
 show();q('[data-gd-play]').hidden=false;
})();
