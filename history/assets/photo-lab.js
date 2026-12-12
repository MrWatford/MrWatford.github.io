(() => {
 'use strict';
 const controls=document.querySelector('#photo-controls');
 if(!controls)return;
 const cases=[...document.querySelectorAll('[data-photo-case]')];
 const claims=[...document.querySelectorAll('.photo-claim')];
 const finish=document.querySelector('.photo-finish');
 const claimStamp=finish.querySelector('.passport-claim');
 const status=document.querySelector('#photo-status');
 const known=new Set(), attempted=new Set();
 let unlocked=false;
 function update() {
   const all=known.size===claims.length;
   status.textContent=all?'All three images checked. Workbench complete.':known.size+' of '+claims.length+' claims supported correctly.';
   finish.hidden=!all;
   if(all&&!unlocked){window.HistoryPassport?.enable(claimStamp,'photo-evidence-lab');unlocked=true;}
 }
 function clear(item){
   item.querySelector('select').removeAttribute('aria-invalid');
   item.removeAttribute('data-result');
   item.querySelector('.photo-feedback').hidden=true;
   item.querySelector('.photo-why').hidden=true;
   known.delete(item);
 }
 for(const card of cases) {
   const inputs=[...card.querySelectorAll('.photo-claim')];
   const result=card.querySelector('[data-photo-result]');
   card.querySelector('.photo-interactive').hidden=false;
   for(const item of inputs)item.querySelector('select').addEventListener('change',()=>{
     const checked=attempted.has(item);clear(item);
     if(checked)result.textContent='Choice changed. Check this image again.';
     update();
   });
   card.querySelector('[data-photo-check]').addEventListener('click',()=>{
     let correct=0, missing=0;
     for(const item of inputs){
       clear(item);attempted.add(item);
       const input=item.querySelector('select'),say=item.querySelector('.photo-feedback');
       if(!input.value){missing++;say.textContent='Choose a category first.';item.dataset.result='missing';}
       else if(input.value===item.dataset.answer){
         correct++;known.add(item);say.textContent='Correct.';item.dataset.result='correct';
         item.querySelector('.photo-why').hidden=false;
       } else {
         say.textContent='Not quite. Is this in the frame, in the record, or beyond the evidence?';
         item.dataset.result='retry';input.setAttribute('aria-invalid','true');
       }
       say.hidden=false;
     }
     result.textContent=correct===inputs.length?'All three claims checked correctly.':correct+' of '+inputs.length+' correct.'+(missing?' '+missing+' still need a choice.':' Revise a choice and check again.');
     update();
   });
 }
 document.querySelector('#photo-reset').addEventListener('click',()=>{
   for(const item of claims){item.querySelector('select').selectedIndex=0;clear(item);}
   for(const card of cases){card.querySelector('[data-photo-result]').textContent='';card.querySelector('.photo-source').open=false;}
   attempted.clear();update();
 });
 controls.hidden=false;update();
})();
