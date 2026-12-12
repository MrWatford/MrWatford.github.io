(() => {
  const clues = window.MAP_DETECTIVE;
  const get = id => document.getElementById(id);
  const work = get('case-work');
  if (!work || !Array.isArray(clues) || clues.length !== 4) return;
  const progress=get('case-progress'), question=get('case-question'), prompt=get('case-prompt'), feedback=get('case-feedback');
  const next=get('case-next'), hint=get('case-hint'), reset=get('case-reset'), answers=get('case-answers');
  const pins=[...document.querySelectorAll('[data-pin]')], letters=['A','B','C'];
  let i=0, solved=false;
  const say=(line,kind='note')=>{feedback.textContent=line;feedback.dataset.kind=kind;};
  const select=(key) => {
    if (solved || i>=clues.length) return;
    const clue=clues[i];
    if(key !== clue.answer) { say('Not quite. Try another choice, or ask for a hint.', 'retry'); return; }
    solved=true;
    say(clue.result,'correct');
    next.hidden=false;
    next.textContent=i===clues.length-1?'Finish the case →':'Next clue →';
    const selected=pins.find(p=>p.dataset.pin===key);
    if(selected) selected.dataset.correct='true';
    for(const b of answers.querySelectorAll('button')) b.setAttribute('aria-disabled','true');
  };
  const option=(key,label) => {
    const b=document.createElement('button');
    b.type='button'; b.className='outline'; b.textContent=label;
    b.addEventListener('click',()=>select(key));answers.append(b);
  };
  const show=(focus=false) => {
    solved=false; answers.replaceChildren(); say(''); next.hidden=true;
    const complete=i>=clues.length;
    const clue=clues[i];
    progress.textContent=complete?'Case closed · 4 of 4':'Clue '+(i+1)+' of '+clues.length;
    question.textContent=complete?'You solved the map case':clue.title;
    prompt.textContent=complete?'A historical map can answer some questions and leave others open. Take that habit to the next map you read.':clue.prompt;
    hint.hidden=complete; reset.hidden=i===0;
    get('case-soundings').hidden=i!==2;
    get('case-reference').hidden=i!==3;
    pins.forEach(p=>{p.hidden=complete||clue.kind!=='pin';delete p.dataset.correct;});
    if(!complete){
      if(clue.kind==='pin') pins.forEach((p,n)=>option(p.dataset.pin,'Choose pin '+letters[n]));
      else clue.choices.forEach(([key,label])=>option(key,label));
    }
    if(focus) question.focus();
  };
  pins.forEach(p=>p.addEventListener('click',()=>select(p.dataset.pin)));
  hint.addEventListener('click',()=>{if(!solved&&i<clues.length)say(clues[i].hint,'hint');});
  next.addEventListener('click',()=>{if(solved){i++;show(true);}});
  reset.addEventListener('click',()=>{i=0;show(true);});
  get('case-paper').hidden=true; work.hidden=false; show();
})();
