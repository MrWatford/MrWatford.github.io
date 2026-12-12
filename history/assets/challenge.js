(() => {
 'use strict';
 const app=document.getElementById('timeline-game');
 if(!app)return;
 const decks=[...app.querySelectorAll('[data-challenge]')], progress=document.getElementById('deck-progress'),done=new Set();
 function refresh(){
  progress.textContent=done.size+' of '+decks.length+' decks completed this visit.';
  if(done.size===decks.length)window.HistoryPassport?.enable(app.querySelector('.passport-claim'),'challenge-timeline');
 }
 for(const deck of decks){
  const list=deck.querySelector('.challenge-cards'),hint=deck.querySelector('[data-show-dates]'),status=deck.querySelector('[data-deck-status]');
  const cards=()=>[...list.children];
  let dates=false;
  function clearFeedback(){
   for(const card of cards()){
    card.classList.remove('order-right','order-recheck');card.querySelector('.challenge-feedback').hidden=true;
   }
  }
  function paint(){
   for(const [i,card] of cards().entries()){
    card.querySelector('.challenge-position').textContent=i+1;
    card.querySelector('[data-move=up]').disabled=i===0;
    card.querySelector('[data-move=down]').disabled=i===list.children.length-1;
    card.querySelector('.challenge-date').hidden=!dates;
   }
   hint.setAttribute('aria-pressed',String(dates));hint.textContent=dates?'Hide date guide':'Show date guide';
  }
  function scramble(){
   const old=cards(), chosen=old.slice();
   for(let i=chosen.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [chosen[i],chosen[j]]=[chosen[j],chosen[i]];
   }
   if(chosen.every((n,i)=>n===old[i])||chosen.every((n,i)=>+n.dataset.order===i)){
    for(let j=1;j<chosen.length;j++){
     [chosen[j],chosen[0]]=[chosen[0],chosen[j]];
     if(!chosen.every((n,i)=>n===old[i])&&!chosen.every((n,i)=>+n.dataset.order===i))break;
     [chosen[j],chosen[0]]=[chosen[0],chosen[j]];
    }
   }
   list.append(...chosen);clearFeedback();paint();
  }
  deck.addEventListener('click',event=>{
   const button=event.target.closest('[data-move]');
   if(!button||button.disabled)return;
   const card=button.closest('.challenge-card'),dir=button.dataset.move;
   const other=dir==='up'?card.previousElementSibling:card.nextElementSibling;
   if(!other)return;
   if(dir==='up')list.insertBefore(card,other);
   else list.insertBefore(other,card);
   clearFeedback();paint();
   const index=cards().indexOf(card);
   status.textContent=card.querySelector('h3').textContent+' moved to position '+(index+1)+' of '+list.children.length+'.';
   (button.disabled?card.querySelector('[data-move]:not(:disabled)'):button).focus({preventScroll:true});
  });
  hint.addEventListener('click',()=>{dates=!dates;paint();status.textContent=dates?'Date guide shown.':'Date guide hidden.';});
  deck.querySelector('[data-shuffle]').addEventListener('click',()=>{dates=false;scramble();status.textContent='Deck shuffled. The date guide is hidden.';});
  deck.querySelector('[data-check-order]').addEventListener('click',()=>{
   const inOrder=cards();let correct=0;
   for(const [i,card] of inOrder.entries()){
    const ok=+card.dataset.order===i;
    card.classList.toggle('order-right',ok);card.classList.toggle('order-recheck',!ok);
    const feedback=card.querySelector('.challenge-feedback');
    feedback.textContent=ok?'In the right position.':'Not in the right position yet.';
    feedback.hidden=false;if(ok)correct++;
   }
   if(correct===inOrder.length){
    dates=true;paint();done.add(deck.dataset.challenge);refresh();
    status.textContent=done.size===decks.length?'Both decks complete. You can now collect the Passport stamp.':'Deck complete. Compare the dates below each title or try the other deck.';
   }else status.textContent=correct+' of '+inOrder.length+' positions are correct. Move the other cards and try again.';
   status.focus();
  });
  scramble();
 }
 app.hidden=false;refresh();
})();
