(() => {
 const get=(root,key)=>root.querySelector('[data-hm-'+key+']');
 const dial=get(document,'dial');
 if(dial){
  const big=document.querySelector('[data-hm-wheel=main]'),small=document.querySelector('[data-hm-wheel=small]'),motion=get(dial,'motion');
  let step=0;
  function spin(){
   big.setAttribute('transform','rotate('+step*30+' 148 110)');
   small.setAttribute('transform','rotate('+step*-90+' 254 110)');
   const turns=n=>Number(n.toFixed(2)).toLocaleString('en-US');
   motion.textContent='Turns from start: '+turns(step/12)+' clockwise (large), '+turns(step/4)+' counterclockwise (small).';
  }
  get(dial,'turn').addEventListener('click',()=>{step++;spin();});
  get(dial,'zero').addEventListener('click',()=>{step=0;spin();});
  spin();dial.hidden=false;
 }
 const cards=[...document.querySelectorAll('[data-hm-clue]')],progress=get(document,'progress');
 if(!cards.length||!progress)return;
 const found=new Set(),total=get(progress,'total');
 const paint=()=>{total.textContent=found.size+' of '+cards.length+' notes sorted.'+(found.size===cards.length?' Notebook complete.':'');};
 const set=(row,done)=>{
  row.dataset.filed=String(done);
  row.querySelectorAll('[data-hm-choice]').forEach(btn=>btn.setAttribute('aria-disabled',String(done)));
 };
 cards.forEach(row=>{
  const id=row.dataset.hmClue,select=get(row,'select'),feedback=get(select,'reply'),notes=row.querySelector('.hm-answer');
  for(const btn of select.querySelectorAll('[data-hm-choice]')){
   btn.addEventListener('click',()=>{
    if(found.has(id))return;
    if(btn.dataset.hmChoice!==id){feedback.textContent='Not quite. Ask if this is a surviving thing, a conclusion supported by clues, or a proposal for a missing part.';return;}
    found.add(id);notes.open=true;set(row,true);
    feedback.textContent='✓ Filed as '+btn.textContent.trim().toLowerCase()+'.';
    paint();
   });
  }
  set(row,false);select.hidden=false;
 });
 get(progress,'reset').addEventListener('click',()=>{
  found.clear();
  cards.forEach(row=>{set(row,false);get(row,'reply').textContent='';row.querySelector('.hm-answer').open=false;});
  paint();
 });
 paint();progress.hidden=false;
})();
