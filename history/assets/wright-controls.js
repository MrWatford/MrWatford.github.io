(() => {
 'use strict';
 const room=document.querySelector('[data-wright-controls]');
 if(!room)return;
 const q=s=>room.querySelector(s), all=s=>[...room.querySelectorAll(s)];
 const rounds=all('[data-wc-exercise]'), choices=all('[data-wc-choice]'), views=all('[data-wc-view]');
 const next=q('[data-wc-next]'), status=q('[data-wc-status]'), task=q('[data-wc-task]'), motion=q('[data-wc-motion]');
 let i=0,done=0,answered=false;
 function paint(focus=false){
  const r=rounds[i];
  views.forEach(v=>{const active=v.dataset.wcView===r.dataset.wcExercise;v.classList.toggle('wc-view-active',active);v.classList.remove('wc-reacted');});
  choices.forEach(c=>c.setAttribute('aria-disabled','false'));
  motion.textContent='Flyer is level.';
  task.textContent=r.dataset.task;next.hidden=true;status.textContent='';
  if(focus)task.focus();
 }
 function meter(){q('progress').value=done;q('[data-wc-count]').textContent=done+' of 3 tests complete';}
 choices.forEach(c=>c.addEventListener('click',()=>{
  if(answered)return;
  const r=rounds[i];
  if(c.dataset.wcChoice!==r.dataset.answer){status.textContent='That control changes a different movement. Try another control.';return;}
  answered=true;done++;meter();q('.wc-view-active').classList.add('wc-reacted');
  motion.textContent=['Nose tipped up.','Nose swung right.','Left wing lowered.'][i];
  choices.forEach(b=>b.setAttribute('aria-disabled','true'));status.textContent=r.content.textContent;
  if(done===rounds.length){
   status.textContent+=' All three control tests complete.';
   document.dispatchEvent(new CustomEvent('history:first-flight-checkpoint',{detail:'controls'}));
  }else next.hidden=false;
 }));
 next.addEventListener('click',()=>{if(!answered||i>=rounds.length-1)return;i++;answered=false;paint(true);});
 function reset(focus=false){i=0;done=0;answered=false;meter();paint(focus);}
 q('[data-wc-reset]').addEventListener('click',()=>reset(true));
 document.addEventListener('history:first-flight-journal-reset',()=>reset());
 paint();q('[data-wc-play]').hidden=false;
})();
