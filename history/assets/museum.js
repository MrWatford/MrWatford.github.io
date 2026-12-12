(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const viewer=$('artifact-inspector'), quiz=$('museum-check');
 if(!viewer||!quiz)return;
 const photos=[...document.querySelectorAll('.museum-photo[data-side]')];
 const switches=[...document.querySelectorAll('[data-photo]')];
 const records=[...document.querySelectorAll('.artifact-record')];
 const pins=[...document.querySelectorAll('[data-object-detail]')];
 function paint(record,focus){
   const side=record.dataset.side;
   photos.forEach(photo=>photo.hidden=photo.dataset.side!==side);
   switches.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.photo===side)));
   pins.forEach(pin=>{
     if(pin.dataset.objectDetail===record.dataset.detail)pin.setAttribute('aria-current','true');
     else pin.removeAttribute('aria-current');
   });
   $('artifact-detail-label').textContent='Detail '+record.dataset.order+' of '+records.length+' · '+record.dataset.view;
   $('artifact-current').textContent=record.querySelector('h3').textContent;
   const fig=document.createElement('figure'),img=document.createElement('img'),cap=document.createElement('figcaption');
   img.src=record.dataset.crop;img.alt=record.dataset.alt;
   cap.textContent='Detail cropped from The Met’s photograph.';
   fig.className='artifact-crop';fig.append(img,cap);
   $('artifact-detail-content').replaceChildren(fig,record.querySelector('.artifact-detail-copy').cloneNode(true));
   if(focus)$('artifact-current').focus();
 }
 viewer.hidden=false; document.querySelector('.photo-switch').hidden=photos.length<2;
 photos.forEach(p=>p.querySelector('.artifact-pins').hidden=false);
 switches.forEach(btn=>btn.addEventListener('click',()=>paint(records.find(r=>r.dataset.side===btn.dataset.photo),false)));
 function steer(id){const item=records.find(r=>r.dataset.detail===id);if(item)paint(item,true)}
 pins.forEach(b=>b.addEventListener('click',()=>steer(b.dataset.objectDetail)));
 document.querySelectorAll('[data-jump-detail]').forEach(b=>{b.hidden=false;b.addEventListener('click',()=>steer(b.dataset.jumpDetail))});
 paint(records[0],false);
 quiz.hidden=false;
 const questions=[...quiz.querySelectorAll('.museum-q')], out=$('museum-result');
 quiz.addEventListener('submit',evt=>{
   evt.preventDefault();
   const answered=questions.map(q=>q.querySelector('input:checked'));
   const missing=answered.findIndex(a=>!a);
   if(missing!==-1){out.textContent='Choose an answer for each question first.';questions[missing].querySelector('input').focus();return}
   let n=0;
   for(const [i,q] of questions.entries()){
     const ok=answered[i].value===q.dataset.answer;
     if(ok)n++;
     const fb=q.querySelector('.museum-feedback');
     fb.hidden=false;fb.dataset.correct=String(ok);fb.textContent=(ok?'Correct. ':'Take another look. ')+q.dataset.why;
   }
   out.textContent=n+' of '+questions.length+' correct.';
   if(n===questions.length)window.HistoryPassport?.enable(document.querySelector('.passport-claim'),quiz.dataset.passportReward);
   out.focus();
 });
 quiz.addEventListener('reset',()=>{
   out.textContent='';questions.forEach(q=>{const fb=q.querySelector('.museum-feedback');fb.hidden=true;fb.textContent=''});
 });
 quiz.addEventListener('change',()=>{if(out.textContent){out.textContent='';questions.forEach(q=>q.querySelector('.museum-feedback').hidden=true)}});
})();
