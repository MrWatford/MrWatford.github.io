(() => {
  'use strict';
  const bench=document.querySelector('.match-bench');
  if(!bench) return;
  const $=selector=>bench.querySelector(selector);
  const tiles=[...bench.querySelectorAll('[data-bin]')];
  const play=$('[data-bench-play]'), source=$('[data-bench-source]'), prompt=$('[data-bench-prompt]');
  const feedback=$('[data-bench-feedback]'), marker=$('[data-bench-progress]'), meter=$('progress');
  const hint=$('[data-bench-hint]'), next=$('[data-bench-next]'), replay=$('[data-bench-replay]');
  const review=$('[data-bench-review]'), reviewed=$('[data-bench-reviewed]');
  const bank=[...source.children].map(item=>({clue:item.querySelector('summary').textContent,why:item.querySelector('span').textContent,answer:Number(item.dataset.answer),item}));
  let order=[], cursor=0, locked=false, finished=false;
  function setMeter(n){meter.value=n; marker.textContent=n+' / '+bank.length+' matched';}
  function shuffle(previous){
    const pool=bank.slice();
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];
    }
    if(previous && pool[0]===previous) [pool[0],pool[1]]=[pool[1],pool[0]];
    return pool;
  }
  function clearTiles(){
    tiles.forEach(t=>{t.removeAttribute('data-chosen');t.removeAttribute('aria-disabled');});
  }
  function showClue(focus){
    locked=false;clearTiles();setMeter(cursor);
    prompt.textContent=order[cursor].clue;
    feedback.textContent='';delete feedback.dataset.tone;
    hint.hidden=false;next.hidden=true;replay.hidden=true;
    if(focus)prompt.focus();
  }
  function start(focus){
    order=shuffle(order[0]);cursor=0;finished=false;
    reviewed.replaceChildren();review.open=false;review.hidden=true;
    tiles.forEach(t=>t.hidden=false);showClue(focus);
  }
  function match(key){
    if(locked||finished)return;
    const current=order[cursor];
    clearTiles();
    if(key!==current.answer){
      tiles[key].dataset.chosen='try';feedback.dataset.tone='try';
      feedback.textContent='Not this one. Try another match, or use the hint.';
      return;
    }
    locked=true;
    tiles[key].dataset.chosen='matched';
    tiles.forEach(t=>t.setAttribute('aria-disabled','true'));
    feedback.dataset.tone='good';
    feedback.textContent='Matched: '+tiles[key].querySelector('span').textContent+'. '+current.why;
    hint.hidden=true;next.hidden=false;next.textContent=cursor===order.length-1?'See your matches →':'Next clue →';
    setMeter(cursor+1);
  }
  function finish(){
    finished=true;
    prompt.textContent='All '+order.length+' clues matched!';
    feedback.textContent='Review your matches or shuffle the clues and play again.';
    tiles.forEach(t=>t.hidden=true);next.hidden=true;replay.hidden=false;review.hidden=false;
    order.forEach(clue=>{
      const result=clue.item.cloneNode(true);result.querySelector('details').open=true;reviewed.append(result);
    });
    prompt.focus();
  }
  tiles.forEach((t,i)=>t.addEventListener('click',()=>match(i)));
  hint.addEventListener('click',()=>{
    delete feedback.dataset.tone;
    feedback.textContent='Hint: '+order[cursor].why;
  });
  next.addEventListener('click',()=>{
    if(!locked)return;
    cursor++;
    if(cursor===order.length)finish();else showClue(true);
  });
  replay.addEventListener('click',()=>start(true));
  start(false);source.hidden=true;play.hidden=false;
})();
