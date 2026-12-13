(() => {
 'use strict';
 const room=document.querySelector('[data-titanic-boats]');
 if(!room)return;
 const q=s=>room.querySelector(s), rounds=[...room.querySelectorAll('[data-tb-scene]')];
 const status=q('[data-tb-status]'),next=q('[data-tb-next]'),board=q('[data-tb-view]');
 let index=0,done=0,answered=false;
 function render(focus=false){
  const r=rounds[index];
  rounds.forEach((node,i)=>node.hidden=i!==index);
  board.dataset.tbView=r.dataset.tbScene;q('[data-tb-caption]').textContent=r.querySelector('p').textContent+'.';
  next.hidden=true;status.textContent='';
  if(focus)r.querySelector('h3').focus();
 }
 function meter(){q('progress').value=done;q('[data-tb-count]').textContent=done+' of 3 checks';}
 rounds.forEach((node,i)=>node.querySelectorAll('[data-tb-answer]').forEach(b=>b.addEventListener('click',()=>{
  if(i!==index||answered)return;
  if(b.dataset.tbAnswer!=='true'){status.textContent='Not quite. Look at what each choice says and try again.';return;}
  answered=true;done++;meter();status.textContent=node.querySelector('template').content.textContent;
  if(done===rounds.length){
   status.textContent+=' Boat-deck scenes complete.';
   document.dispatchEvent(new CustomEvent('history:titanic-checkpoint',{detail:'boats'}));
  }else next.hidden=false;
 })));
 next.addEventListener('click',()=>{if(!answered||index>=rounds.length-1)return;index++;answered=false;render(true);});
 q('[data-tb-reset]').addEventListener('click',()=>{index=0;done=0;answered=false;meter();render(true);});
 render();q('[data-tb-play]').hidden=false;
})();
