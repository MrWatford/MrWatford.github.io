(() => {
 'use strict';
 const root=document.getElementById('titanic-ledger');if(!root)return;
 const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)], data=JSON.parse(q('[data-tl-data]').textContent);
 const fields=q('[data-tl-fields]'), heading=q('[data-tl-heading]'), feedback=q('[data-tl-feedback]'), limit=q('[data-tl-limit]');
 const next=q('[data-tl-next]'),check=q('[data-tl-check]'),labels=['Departure','Arrival','Baggage'];
 let current=0,selected=-1;
 function arrange(focus=false){
  const [title,source,task,rows]=data[current];
  selected=-1;heading.textContent=title;q('[data-tl-source]').textContent=source;q('[data-tl-task]').textContent=task;
  q('[data-tl-number]').textContent='Record '+(current+1)+' of '+data.length;
  fields.replaceChildren(...rows.map(([label,value],i)=>{
   const b=document.createElement('button');b.type='button';b.dataset.tlField=i;b.setAttribute('aria-pressed','false');
   const strong=document.createElement('strong'),span=document.createElement('span');strong.textContent=label;span.textContent=value;b.append(strong,span);
   b.addEventListener('click',()=>{
    selected=i;[...fields.children].forEach((k,j)=>k.setAttribute('aria-pressed',String(i===j)));feedback.textContent='';
   });return b;
  }));
  check.disabled=false;next.hidden=true;limit.hidden=true;feedback.textContent='';
  if(focus)heading.focus();
 }
 check.addEventListener('click',()=>{
  const rec=data[current];
  if(selected<0){feedback.textContent='Choose a line in the document first.';return;}
  if(selected!==rec[4]){
   feedback.textContent=['Compare both counts in each row. Look for more cabin passengers than steerage passengers.','Look for where and when the ship reached port, not where someone filed the paper.','Find the line that counts luggage, not the heading or the claimant.'][current];return;
  }
  const goal=q('[data-tl-goal="'+current+'"]');goal.dataset.done='true';goal.textContent='✓ '+labels[current];
  feedback.textContent=rec[5];limit.textContent=rec[6];limit.hidden=false;
  check.disabled=true;[...fields.children].forEach(x=>x.disabled=true);
  next.hidden=false;next.textContent=current===2?'Replay the ledger':'Next record →';next.focus();
 });
 next.addEventListener('click',()=>{
  current=(current+1)%data.length;
  if(!current)qa('[data-tl-goal]').forEach((x,i)=>{delete x.dataset.done;x.textContent=labels[i];});
  arrange(true);
 });
 arrange();q('[data-tl-play]').hidden=false;
})();
