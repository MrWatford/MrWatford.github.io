(() => {
 const rows=[...document.querySelectorAll('[data-mf-case]')];
 const nav=document.querySelector('[data-mf-nav]');
 if(!rows.length||!nav)return;
 const find=(root,name)=>root.querySelector('[data-mf-'+name+']');
 const solved=new Set(),bar=find(nav,'progress');
 let index=0;
 function draw(moveFocus=false){
  rows.forEach((row,i)=>{
   row.hidden=i!==index;
   row.dataset.checked=String(solved.has(i));
   find(row,'play').hidden=false;
   row.querySelectorAll('[data-mf-choice]').forEach(b=>b.setAttribute('aria-disabled',String(solved.has(i))));
  });
  const complete=solved.size===rows.length;
  bar.textContent='Claim '+(index+1)+' of '+rows.length+' · '+solved.size+' checked'+(complete?' · Lab complete!':'');
  if(moveFocus)rows[index].querySelector('h3').focus();
 }
 rows.forEach((row,i)=>{
  const feedback=find(row,'feedback'),notes=row.querySelector('.mf-notes');
  row.querySelectorAll('[data-mf-choice]').forEach(choice=>choice.addEventListener('click',()=>{
   if(solved.has(i))return;
   if(choice.dataset.mfChoice!==row.dataset.mfAnswer){feedback.textContent='Not quite. Recheck what the cited source establishes and what it leaves open.';return;}
   solved.add(i);notes.open=true;
   feedback.textContent='✓ Verdict confirmed: '+choice.textContent.trim()+'. See the explanation below.';
   draw();
  }));
 });
 find(nav,'prev').addEventListener('click',()=>{index=(index+rows.length-1)%rows.length;draw(true);});
 find(nav,'next').addEventListener('click',()=>{index=(index+1)%rows.length;draw(true);});
 find(nav,'reset').addEventListener('click',()=>{
  solved.clear();index=0;
  rows.forEach(row=>{row.querySelector('.mf-notes').open=false;find(row,'feedback').textContent='';});
  draw(true);
 });
 nav.hidden=false;
 draw();
})();
