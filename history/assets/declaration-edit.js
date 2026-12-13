(() => {
 'use strict';
 const root=document.getElementById('declaration-editing-room');if(!root)return;
 const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
 const strips=qa('[data-de-strip]'), slots=qa('[data-de-place]'), rows=qa('[data-de-slot]'), status=q('[data-de-status]'), check=q('[data-de-check]');
 const original=strips.reduce((out,b)=>(out[+b.dataset.deStrip]=b.textContent,out),[]);
 let picked=-1, fills=[-1,-1,-1], done=false;
 function clearMarks(){rows.forEach(r=>{delete r.dataset.result;r.querySelector('[data-de-explain]').hidden=true;});}
 function draw(){
  for(const b of strips){
   const n=+b.dataset.deStrip;
   b.dataset.used=String(fills.includes(n));b.setAttribute('aria-pressed',String(n===picked));b.disabled=done;
  }
  for(const b of slots){
   const i=+b.dataset.dePlace, val=fills[i];
   b.textContent=val===-1?'Place final wording':original[val];b.disabled=done;
   b.setAttribute('aria-label',rows[i].querySelector('h3').textContent+': '+b.textContent);
  }
 }
 for(const b of strips)b.addEventListener('click',()=>{
  picked=+b.dataset.deStrip;status.textContent='Strip selected: '+original[picked]+'. Choose where it goes.';draw();
 });
 for(const b of slots)b.addEventListener('click',()=>{
  if(picked<0){status.textContent='Choose a wording strip first.';return;}
  const i=+b.dataset.dePlace, prev=fills.indexOf(picked);
  if(prev>=0)fills[prev]=-1;
  fills[i]=picked;picked=-1;clearMarks();status.textContent='';draw();
 });
 check.addEventListener('click',()=>{
  if(fills.includes(-1)){status.textContent='Place a wording strip on each line, then check the comparison.';return;}
  const misses=fills.reduce((acc,k,i)=>k===i?acc:acc.concat(i),[]);
  for(const [i,row] of rows.entries()){
   row.dataset.result=misses.includes(i)?'revise':'right';
   row.querySelector('[data-de-explain]').hidden=misses.includes(i);
  }
  if(misses.length){status.textContent='Revisit: '+misses.map(i=>rows[i].querySelector('h3').textContent).join(' ');return;}
  done=true;check.disabled=true;status.textContent='✓ All three phrases match the adopted text.';draw();
  q('[data-de-reset]').focus();
 });
 q('[data-de-reset]').addEventListener('click',()=>{
  fills=[-1,-1,-1];picked=-1;done=false;check.disabled=false;clearMarks();status.textContent='The comparison is clear.';draw();
 });
 draw();q('[data-de-play]').hidden=false;
})();
