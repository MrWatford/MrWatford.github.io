(() => {
 'use strict';
 const root=document.querySelector('[data-titanic-rescue]');
 if(!root)return;
 const q=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
 const cards=all('[data-tr-choice]'), steps=all('[data-tr-step]'), status=q('[data-tr-status]'), log=q('[data-tr-log]'), board=q('.tr-board');
 let index=0;
 function render(){
  const done=new Map(steps.slice(0,index).map((t,i)=>[t.dataset.trStep,i+1]));
  cards.forEach(b=>{
   const n=done.get(b.dataset.trChoice);
   b.setAttribute('aria-disabled',String(Boolean(n)));
   b.querySelector('[data-tr-badge]').textContent=n?'Placed '+n:'';
  });
  all('[data-tr-layer]').forEach(g=>g.classList.toggle('tr-visible',done.has(g.dataset.trLayer)));
  board.classList.toggle('tr-responded',done.has('hear'));
  q('progress').value=index;q('[data-tr-count]').textContent=index+' of 4 placed';
 }
 cards.forEach(b=>b.addEventListener('click',()=>{
  if(b.getAttribute('aria-disabled')==='true')return;
  const t=steps[index];
  if(!t||b.dataset.trChoice!==t.dataset.trStep){
   status.textContent='Not yet. Ask what had to happen before that record.';return;
  }
  const li=document.createElement('li');li.textContent=t.dataset.title;log.append(li);
  index++;render();status.textContent=t.content.textContent;
  if(index===steps.length){
   status.textContent+=' Rescue sequence recorded.';
   document.dispatchEvent(new CustomEvent('history:titanic-checkpoint',{detail:'rescue'}));
  }
 }));
 q('[data-tr-reset]').addEventListener('click',()=>{
  index=0;log.replaceChildren();render();status.textContent='Choose the event that starts the sequence.';cards[0].focus();
 });
 render();q('[data-tr-play]').hidden=false;
})();
