(() => {
  'use strict';
  const root=document.querySelector('[data-caribbean-desk]');
  if(!root)return;
  const q=s=>root.querySelector(s), qa=s=>[...root.querySelectorAll(s)];
  const cards=qa('[data-cb-card]'), drawers=qa('[data-cb-dock]'), marks=qa('[data-cb-plot]');
  const note=q('[data-cb-clue]'), status=q('[data-cb-status]'), filed=new Set();
  let card=cards[0].dataset.cbCard;
  const data=()=>q('#cb-'+card);
  function paint(){
    cards.forEach(b=>{
      const key=b.dataset.cbCard;
      b.setAttribute('aria-pressed',String(key===card));
      b.querySelector('[data-cb-tick]').innerHTML=filed.has(key)?'<span aria-hidden="true"> ✓</span><span class="cb-quiet">, filed</span>':'';
    });
    drawers.forEach(b=>{
      const key=b.dataset.cbDock;
      b.setAttribute('aria-disabled',String(filed.has(card)));
      b.querySelector('[data-cb-slot]').innerHTML=filed.has(key)?'<span aria-hidden="true"> ✓</span><span class="cb-quiet">, filled</span>':'';
    });
    marks.forEach(m=>m.classList.toggle('cb-filed',filed.has(m.dataset.cbPlot)));
    note.textContent=data().content.textContent;
    q('[data-cb-chart-count]').textContent=filed.size+' / '+cards.length+' clues filed';
  }
  cards.forEach(b=>b.addEventListener('click',()=>{
    card=b.dataset.cbCard;
    status.textContent=filed.has(card)?data().dataset.note:'';
    paint();
  }));
  drawers.forEach(b=>b.addEventListener('click',()=>{
    if(filed.has(card))return;
    if(b.dataset.cbDock!==card){
      status.textContent='Try another drawer. What does this clue actually document?';
      return;
    }
    filed.add(card);paint();
    status.textContent=data().dataset.note;
    if(filed.size===cards.length){
      status.textContent+=' All four clues filed. Caribbean investigation complete.';
      document.dispatchEvent(new CustomEvent('history:columbus-atlantic-checkpoint',{detail:'caribbean-desk'}));
    }
  }));
  q('[data-cb-reset]').addEventListener('click',()=>{
    filed.clear();card=cards[0].dataset.cbCard;status.textContent='Chart reset.';paint();cards[0].focus();
  });
  paint();q('[data-cb-play]').hidden=false;
})();
