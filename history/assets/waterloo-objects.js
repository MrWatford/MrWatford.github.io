(() => {
 'use strict';
 const room=document.querySelector('[data-waterloo-objects]');
 if(!room)return;
 const q=s=>room.querySelector(s), all=s=>[...room.querySelectorAll(s)];
 const controls=all('[data-wo-key]'), highlights=all('[data-wo-highlight]'), answers=all('[data-wo-answer]');
 const note=q('[data-wo-note]'), final=q('[data-wo-final]'), result=q('[data-wo-result]'), meter=q('progress'), count=q('[data-wo-count]');
 const inspected=new Set();let active='', complete=false;
 function render(){
  controls.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.woKey===active));b.querySelector('[data-wo-tick]').textContent=inspected.has(b.dataset.woKey)?' ✓':'';});
  highlights.forEach(h=>h.classList.toggle('wo-active',h.dataset.woHighlight===active));
  q('[data-wo-catalog]').hidden=active!=='care';
  meter.value=inspected.size;
  count.textContent=inspected.size+' of 3 clues inspected';
  final.hidden=inspected.size!==3;
 }
 controls.forEach(b=>b.addEventListener('click',()=>{
  active=b.dataset.woKey;inspected.add(active);note.textContent=q('#wo-'+active).content.textContent;
  render();
 }));
 answers.forEach(b=>b.addEventListener('click',()=>{
  if(complete||inspected.size!==3)return;
  if(b.dataset.woAnswer==='no'){result.textContent='Try again. Check which claim needs the museum record, and compare the dates.';return;}
  complete=true;result.textContent='Museum label filed. You kept the event, the sources, and the later memorial separate.';
  answers.forEach(a=>a.setAttribute('aria-disabled','true'));
  document.dispatchEvent(new CustomEvent('history:waterloo-checkpoint',{detail:'objects'}));
 }));
 q('[data-wo-reset]').addEventListener('click',()=>{
  inspected.clear();active='';complete=false;
  note.textContent='Choose a clue to begin.';result.textContent='';
  answers.forEach(a=>a.removeAttribute('aria-disabled'));
  render();controls[0].focus();
 });
 render();q('[data-wo-play]').hidden=false;
})();
