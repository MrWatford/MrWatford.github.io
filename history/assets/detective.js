(() => {
 'use strict';
 const $=id=>document.getElementById(id),board=$('case-board');
 if(!board)return;
 const folders=[...document.querySelectorAll('[data-clue]')],picks=[...document.querySelectorAll('[data-pick]')],slots=[...board.querySelectorAll('.case-slot')],used=new Map(),opened=new Set();
 const read=$('case-read'),status=$('case-status'),selection=$('case-selection'),verdict=$('case-verdict'),reward=board.querySelector('.passport-claim');
 const labels=Object.fromEntries(folders.map(f=>[f.dataset.clue,f.querySelector('summary strong').textContent]));
 let chosen=null;
 function update(){
  picks.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.pick===chosen)));
  for(const [i,slot] of slots.entries())slot.querySelector('.case-choice span').textContent=labels[used.get(i)]||'No source assigned';
 }
 function clearFeedback(){
  for(const s of slots){s.classList.remove('case-right','case-recheck');s.querySelector('.case-feedback').hidden=true;}
  verdict.hidden=true;reward.hidden=true;status.textContent='';
 }
 for(const f of folders)f.addEventListener('toggle',()=>{
  if(!f.open)return;
  opened.add(f.dataset.clue);read.textContent='Reviewed '+opened.size+' of '+folders.length+' evidence folders.';
 });
 for(const p of picks){
  p.hidden=false;p.addEventListener('click',()=>{
   chosen=p.dataset.pick;update();selection.textContent=labels[chosen]+' selected. Choose an event on the evidence board.';
   slots[0].querySelector('[data-slot]').focus();
  });
 }
 for(const [i,slot] of slots.entries())slot.querySelector('[data-slot]').addEventListener('click',()=>{
  if(!chosen){selection.textContent='Choose a source from an evidence folder first.';return;}
  clearFeedback();
  const previous=[...used.entries()].find(([,v])=>v===chosen);
  if(previous)used.delete(previous[0]);
  used.set(i,chosen);
  selection.textContent=labels[chosen]+' placed at '+slot.querySelector('.eyebrow').textContent+(previous&&previous[0]!==i?' (moved from the other event).':'.');
  chosen=null;update();
 });
 $('case-check').addEventListener('click',()=>{
  clearFeedback();
  if(used.size!==slots.length){
   status.textContent='Assign one source to every event before checking the board.';
   status.focus();return;
  }
  let correct=0;
  for(const [i,s] of slots.entries()){
   const ok=used.get(i)===s.dataset.answer;
   s.classList.add(ok?'case-right':'case-recheck');
   const msg=s.querySelector('.case-feedback');
   if(!msg.dataset.explanation)msg.dataset.explanation=msg.textContent;
   msg.textContent=ok?'Matches the evidence. '+msg.dataset.explanation:'Look again: does this source document the event in this box?';
   msg.hidden=false;if(ok)correct++;
  }
  if(correct===slots.length){
   status.textContent='Case closed. Every match is supported by the records.';
   verdict.hidden=false;window.HistoryPassport?.enable(reward,'case-'+board.dataset.case);
  } else status.textContent=correct+' of '+slots.length+' matches are supported. Review the folders and try again.';
  status.focus();
 });
 $('case-reset').addEventListener('click',()=>{
  used.clear();chosen=null;clearFeedback();update();selection.textContent='';
  status.textContent='Board cleared. The evidence folders are still available.';status.focus();
 });
 board.hidden=false;read.hidden=false;read.textContent='Reviewed 0 of '+folders.length+' evidence folders.';update();
})();
