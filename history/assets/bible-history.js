(() => {
  'use strict';
  const mapLinks = [...document.querySelectorAll('[data-bh-map]')];
  function markMap(){
    const key = location.hash.startsWith('#place-') ? location.hash.slice(7) : '';
    for(const link of mapLinks){
      if(link.dataset.bhMap===key) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange',markMap); markMap();
  const game=document.querySelector('[data-bh-game]');
  if(!game)return;
  const q=s=>game.querySelector(s);
  const source=q('[data-bh-source-link]'),count=q('[data-bh-count]'),
    question=q('[data-bh-question]'),feedback=q('[data-bh-feedback]'),
    markers=q('[data-bh-markers]'),next=q('[data-bh-next]'),reset=q('[data-bh-reset]');
  const bins=[...game.querySelectorAll('[data-bh-bin]')];
  const deck=[...q('[data-bh-prompts]').content.querySelectorAll('li')].map(li=>({
    kind:li.dataset.bhAnswer, prompt:li.querySelector('span').textContent,
    note:li.querySelector('p').textContent, source:li.dataset.bhSource,
  }));
  if(!deck.length)return;
  game.hidden=false;
  let index=0,filed=0,locked=false,finished=false;
  function progress(){
    count.textContent=`${filed} of ${deck.length} cards filed`;
    markers.replaceChildren(...deck.map((_,i)=>{
      const li=document.createElement('li'),done=i<filed;
      li.dataset.done=String(done);
      li.textContent=done?'✓':String(i+1);
      li.setAttribute('aria-label',`Card ${i+1}: ${done?'filed':'not yet filed'}`);
      return li;
    }));
  }
  function turn(focus){
    locked=false;finished=false;
    question.textContent=deck[index].prompt;feedback.textContent='';
    next.hidden=true;source.hidden=true;
    bins.forEach(b=>{b.disabled=false;b.removeAttribute('data-filed');});
    progress(); if(focus)question.focus();
  }
  for(const b of bins)b.addEventListener('click',()=>{
    if(locked||finished)return;
    const card=deck[index];
    if(b.dataset.bhBin!==card.kind){
      feedback.textContent=game.dataset.bhMiss||'Try another tray. Ask whether the sentence reports a verse or a physical find, draws an inference, or offers a Christian reflection.';
      return;
    }
    locked=true;filed++;progress();
    b.dataset.filed='true';
    feedback.textContent='Correct. '+card.note;
    source.href=card.source;source.hidden=false;
    next.textContent=filed===deck.length?'Finish activity':'Next card';next.hidden=false;
    bins.forEach(btn=>btn.disabled=true);next.focus();
  });
  next.addEventListener('click',()=>{
    if(!locked||finished)return;
    if(filed===deck.length){
      finished=true;question.textContent=game.dataset.bhFinish||'Field notes filed!';
      feedback.textContent=game.dataset.bhWrap||'You separated Scripture, evidence, interpretation, and Christian reflection.';
      source.hidden=true;next.hidden=true;question.focus();return;
    }
    index++;turn(true);
  });
  reset.addEventListener('click',()=>{index=0;filed=0;turn(true);});
  turn(false);
})();
