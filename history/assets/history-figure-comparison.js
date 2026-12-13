(() => {
  'use strict';
  const controls=document.querySelector('[data-comp-controls]');
  if(!controls)return;
  const a=controls.querySelector('[data-comp-select-a]'),b=controls.querySelector('[data-comp-select-b]');
  const status=controls.querySelector('[data-comp-status]'),prompt=document.querySelector('[data-comp-inquiry]');
  const people=new Map([...document.querySelectorAll('[data-comp-person]')].map(t=>[t.dataset.compPerson,t]));
  const presets=[...controls.querySelectorAll('[data-comp-preset]')];
  const defaults=[a.value,b.value];
  let drawn=null;
  function render(x,y,write){
    if(!people.has(x)||!people.has(y)||x===y)return false;
    for(const [side,id] of [['a',x],['b',y]]){
      const person=people.get(id);
      for(const cell of document.querySelectorAll('[data-comp-'+side+']')){
        const part=cell.getAttribute('data-comp-'+side);
        const template=person.content.querySelector('[data-comp-part="'+part+'"]');
        cell.replaceChildren(...[...template.childNodes].map(n=>n.cloneNode(true)));
        cell.setAttribute('aria-label',person.dataset.compName);
      }
    }
    a.value=x;b.value=y;
    const preset=presets.find(p=>(p.dataset.compFirst===x&&p.dataset.compSecond===y)||(p.dataset.compFirst===y&&p.dataset.compSecond===x));
    presets.forEach(p=>p.setAttribute('aria-pressed',String(p===preset)));
    prompt.textContent=preset?.dataset.compPrompt||prompt.dataset.compDefault;
    status.textContent='Comparing '+people.get(x).dataset.compName+' and '+people.get(y).dataset.compName+'.';
    const changed=!drawn||drawn[0]!==x||drawn[1]!==y;
    drawn=[x,y];
    if(write&&changed){
      const url=new URL(location.href);
      url.searchParams.set('a',x);url.searchParams.set('b',y);
      history.pushState(null,'',url);
    }
    return true;
  }
  function fromUrl(){
    const q=new URL(location.href).searchParams;
    const x=people.has(q.get('a'))?q.get('a'):defaults[0];
    const y=people.has(q.get('b'))&&q.get('b')!==x?q.get('b'):[defaults[1],defaults[0]].find(id=>id!==x);
    return render(x,y,false);
  }
  controls.querySelector('[data-comp-form]').addEventListener('submit',e=>{
    e.preventDefault();
    if(a.value===b.value){status.textContent='Choose two different '+({technology:'technologies',society:'societies',figure:'figures'}[controls.dataset.compNoun]||'subjects')+' to compare.';b.focus();return;}
    render(a.value,b.value,true);
  });
  controls.querySelector('[data-comp-swap]').addEventListener('click',()=>render(drawn[1],drawn[0],true));
  presets.forEach(p=>p.addEventListener('click',()=>render(p.dataset.compFirst,p.dataset.compSecond,true)));
  window.addEventListener('popstate',fromUrl);
  if(fromUrl())controls.hidden=false;
})();
