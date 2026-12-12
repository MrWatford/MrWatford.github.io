(() => {
  'use strict';
  const mission=document.getElementById('giza-mission');
  if(!mission)return;
  const $=s=>mission.querySelector(s), all=s=>[...mission.querySelectorAll(s)];
  const clues=all('[data-clue]'), buttons=all('[data-point]');
  const display=$('[data-survey-question]'), feedback=$('[data-survey-feedback]');
  const next=$('[data-survey-next]'), done=$('[data-survey-complete]');
  let cursor=0, locked=false;
  function reset(){
    cursor=0;locked=false;
    buttons.forEach(b=>{delete b.dataset.found;b.removeAttribute('aria-disabled');});
    done.hidden=true; show();
  }
  function show(focus){
    locked=false;
    next.hidden=true;feedback.textContent='';
    display.textContent=cursor===clues.length?'All locations surveyed.':clues[cursor].querySelector('summary').textContent;
    buttons.forEach(b=>b.setAttribute('aria-disabled',String(cursor===clues.length)));
    done.hidden=cursor!==clues.length;
    if(focus)display.focus();
  }
  function score(n){$('progress').value=n;$('[data-survey-count]').textContent=n+' / '+clues.length+' locations found';}
  buttons.forEach(b=>b.addEventListener('click',()=>{
    if(locked||cursor>=clues.length)return;
    const clue=clues[cursor];
    if(b.dataset.point!==clue.dataset.clue){feedback.textContent='Not that marker. Follow the clue and check whether the passage rises, descends, or stays level.';return;}
    buttons.filter(x=>x.dataset.point===b.dataset.point).forEach(x=>{x.dataset.found='yes';});
    buttons.forEach(x=>x.setAttribute('aria-disabled','true'));
    feedback.textContent='Located: '+clue.dataset.name+'. '+clue.dataset.fact;
    locked=true;next.hidden=false;next.textContent=cursor===clues.length-1?'Finish survey →':'Next clue →';
    score(cursor+1);
  }));
  next.addEventListener('click',()=>{if(locked){cursor++;show(true);if(cursor===clues.length)document.dispatchEvent(new CustomEvent('history:giza-checkpoint',{detail:'cutaway'}));}});
  $('[data-survey-reset]').addEventListener('click',()=>{reset();score(0);display.focus();});
  reset();$('[data-survey]').hidden=false;$('[data-survey-fallback]').hidden=true;
})();
