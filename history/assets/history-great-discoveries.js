(() => {
  'use strict';
  const lab=document.querySelector('[data-gd-lab]');if(!lab)return;
  const at=k=>lab.querySelector('[data-gd-'+k+']'), files=[...lab.querySelectorAll('[data-gd-case]')];
  let index=0,complete=0,locked=false;
  const read=(f,k)=>f.content.querySelector('[data-gd-case-'+k+']').textContent;
  function progress(){
    at('count').textContent=complete+' of '+files.length+' labels written';
    at('markers').replaceChildren(...files.map((_,i)=>{
      const li=document.createElement('li'),done=i<complete;li.dataset.done=String(done);li.textContent=done?'✓':i+1;
      li.setAttribute('aria-label','File '+(i+1)+(done?' completed':' not completed'));return li;
    }));
  }
  function draw(focus){
    locked=false;const f=files[index],options=at('options');
    at('title').textContent=read(f,'title');at('clue').textContent=read(f,'clue');at('question').textContent=read(f,'question');
    at('feedback').textContent='';at('source').hidden=true;at('next').hidden=true;
    options.replaceChildren(...[...f.content.querySelectorAll('li')].map((li,n)=>{
      const button=document.createElement('button');button.type='button';button.className='outline';button.textContent=li.textContent;
      button.addEventListener('click',()=>{
        if(locked)return;
        if(n!==Number(f.dataset.answer)){
          at('feedback').textContent='Try again. Which label sticks to what this evidence can show?';return;
        }
        locked=true;complete++;progress();button.dataset.gdChosen='true';
        at('feedback').textContent='Supported. '+read(f,'why');at('source').href=f.dataset.source;at('source').hidden=false;
        for(const b of options.querySelectorAll('button'))b.disabled=true;
        at('next').textContent=complete===files.length?'Finish notebook':'Next file';at('next').hidden=false;at('next').focus();
      });return button;
    }));
    progress();if(focus)at('question').focus();
  }
  at('next').addEventListener('click',()=>{
    if(!locked)return;
    if(complete===files.length){
      at('title').textContent='Notebook complete';at('clue').textContent='';at('question').textContent='All four evidence labels are ready!';
      at('feedback').textContent='You wrote conclusions the surviving evidence can support.';at('next').hidden=true;at('source').hidden=true;
      at('options').replaceChildren();at('question').focus();return;
    }
    index++;draw(true);
  });
  at('reset').addEventListener('click',()=>{index=0;complete=0;draw(true);});
  if(files.length){lab.hidden=false;draw(false);}
})();
