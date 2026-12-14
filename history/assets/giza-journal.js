(() => {
 'use strict';
 const board=document.querySelector('[data-field-journal]');
 const report=board&&document.getElementById(board.dataset.journalReport);
 if(!board||!report)return;
 const $=s=>board.querySelector(s), r=s=>report.querySelector(s);
 const cards=[...board.querySelectorAll('[data-checkpoint]')], keys=cards.map(x=>x.dataset.checkpoint);
 const required=cards.filter(x=>!x.hasAttribute('data-optional')).map(x=>x.dataset.checkpoint);
 const complete=(done=stops)=>required.every(k=>done.has(k));
 const list=r('[data-giza-claims]'), claims=[...list.children];
 const quiz=r('[data-giza-quiz]'), locked=r('[data-giza-locked]'), finished=r('[data-giza-finished]');
 const clue=r('[data-giza-clue]'), status=r('[data-giza-report-status]'), follow=r('[data-giza-report-next]');
 const doneTitle=r('[data-giza-done-title]'), reset=$('[data-giza-reset]'), confirm=$('[data-giza-confirm]');
 const place=board.dataset.journalPlace, journal=board.dataset.fieldJournal;
 const key='history-explorer.'+journal+'-journal.v1';
 const notifyReset=()=>document.dispatchEvent(new Event('history:'+journal+'-journal-reset'));
 let stops=new Set(), reportDone=false, persist=true, position=0, answered=false, replay=false;
 function read(raw){
  const data=JSON.parse(raw||'{}');
  const keep=new Set(Array.isArray(data?.checkpoints)?data.checkpoints.filter(x=>keys.includes(x)):[]);
  return {stops:keep,reportDone:complete(keep)&&data?.report===true};
 }
 function refreshFromStorage(){
  if(!persist)return;
  let raw;
  try{raw=localStorage.getItem(key);}catch{persist=false;return;}
  const previous=stops, wasDone=reportDone;
  try{({stops,reportDone}=read(raw));}catch{({stops,reportDone}=read(null));}
  if((wasDone&&!reportDone)||[...previous].some(id=>!stops.has(id)))resetQuiz();
  if(previous.size&&!stops.size)notifyReset();
 }
 function changeJournal(change,done){
  const commit=()=>{
   refreshFromStorage();
   const changed=change();
   if(changed&&persist){
    try{localStorage.setItem(key,JSON.stringify({checkpoints:keys.filter(k=>stops.has(k)),report:reportDone}));}
    catch{persist=false;}
   }
   return changed;
  };
  // Serialize the read and write so a second page cannot save a stale journal.
  if(persist&&navigator.locks)navigator.locks.request(key,commit).catch(commit).then(done);
  else done(commit());
 }
 function displayClue(focus=false){
  answered=false;follow.hidden=true;
  clue.textContent=claims[position].querySelector('summary').textContent;status.textContent='';
  if(focus)clue.focus();
 }
 function render(){
  const n=required.filter(k=>stops.has(k)).length, ready=complete();
  $('progress').value=n;$('[data-giza-count]').textContent=n+' / '+required.length+(required.length===keys.length?' stops recorded':' core stops recorded');
  for(const card of cards){
   const checked=stops.has(card.dataset.checkpoint), marker=card.querySelector('[data-giza-state]');
   marker.textContent=checked?'Recorded':card.hasAttribute('data-optional')?'Optional · Not recorded':'Not recorded';marker.hidden=false;card.classList.toggle('gj-complete',checked);
  }
  const target=cards.find(c=>required.includes(c.dataset.checkpoint)&&!stops.has(c.dataset.checkpoint));
  const button=$('[data-giza-next]');
  button.href=target?target.querySelector('a').getAttribute('href'):'#'+report.id;
  button.textContent=target?(n?'Next: ':'Start with ')+target.querySelector('strong').textContent+' →':(!reportDone?'Open the evidence check →':'Review your finished report →');
  $('[data-giza-data]').textContent=persist?'No account or grade. Completed checkpoints are saved in this browser.':'No account or grade. This browser isn’t saving progress after you leave.';
  locked.hidden=ready;
  quiz.hidden=!ready||(reportDone&&!replay);
  finished.hidden=!(ready&&reportDone&&!replay);
  const reward=finished.querySelector('[data-tm-report-stamp]');
  if(reward&&!finished.hidden)window.HistoryPassport?.enable(reward,reward.dataset.tmReportStamp);
  board.dispatchEvent(new CustomEvent('history:'+journal+'-journal-update',{bubbles:true,detail:[...stops]}));
 }
 function resetQuiz(){
  position=0;answered=false;replay=false;displayClue();
 }
 document.addEventListener('history:'+journal+'-checkpoint',ev=>{
  const id=ev.detail;
  if(!keys.includes(id))return;
  let unlocked=false;
  changeJournal(()=>{
   if(stops.has(id))return false;
   const wasReady=complete();stops.add(id);unlocked=!wasReady&&complete();
   return true;
  },changed=>{
   render();
   if(changed)$('[data-giza-journal-status]').textContent=unlocked?'Core stops recorded. The final evidence check is ready.':'Checkpoint recorded: '+cards.find(c=>c.dataset.checkpoint===id).querySelector('strong').textContent+'.';
  });
 });
 report.querySelectorAll('[data-giza-classify]').forEach(b=>b.addEventListener('click',()=>{
  if(quiz.hidden||answered)return;
  const card=claims[position];
  if(b.dataset.gizaClassify!==card.dataset.gizaClaim){
   status.textContent='Try again. '+(report.dataset.journalRetry||'Did this come from a historical source, the classroom model, or neither?');return;
  }
  answered=true;status.textContent='Correct. '+card.querySelector('p').textContent;
  follow.textContent=position===claims.length-1?'Close the report →':'Next claim →';follow.hidden=false;
 }));
 follow.addEventListener('click',()=>{
  if(!answered||quiz.hidden)return;
  if(position<claims.length-1){position++;displayClue(true);return;}
  follow.disabled=true;
  changeJournal(()=>{
   if(!complete())return false;
   reportDone=true;replay=false;
   return true;
  },finishedReport=>{
   follow.disabled=false;
   render();
   if(finishedReport){$('[data-giza-journal-status]').textContent='Field report complete.';doneTitle.focus();}
  });
 });
 r('[data-giza-replay]').addEventListener('click',()=>{position=0;replay=true;render();displayClue(true);});
 reset.addEventListener('click',()=>{confirm.hidden=false;$('[data-giza-clear]').focus();});
 $('[data-giza-cancel]').addEventListener('click',()=>{confirm.hidden=true;reset.focus();});
 $('[data-giza-clear]').addEventListener('click',()=>{
  confirm.hidden=true;reset.focus();
  changeJournal(()=>{stops.clear();reportDone=false;return true;},()=>{
   resetQuiz();render();notifyReset();
   $('[data-giza-journal-status]').textContent=place+' journal cleared. Explorer Passport was not changed.';
  });
 });
 function syncJournal(){refreshFromStorage();render();}
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)syncJournal();});
 window.addEventListener('pageshow',syncJournal);
 $('[data-giza-progress]').hidden=false;$('[data-giza-data]').hidden=false;reset.hidden=false;list.hidden=true;
 displayClue();syncJournal();
})();
