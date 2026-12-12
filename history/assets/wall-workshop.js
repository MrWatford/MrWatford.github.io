(() => {
 'use strict';
 for(const work of document.querySelectorAll('[data-wall-workshop]')){
  const $=s=>work.querySelector(s);
  const earth=$('[data-earth-picture]'), earthStatus=$('[data-earth-status]'), stoneStatus=$('[data-stone-status]');
  const add=$('[data-earth-add]'), press=$('[data-earth-press]'), forms=$('[data-earth-forms]'), undo=$('[data-stone-undo]');
  const build=[...work.querySelectorAll('[data-stone-lay]')], stack=$('[data-stone-stack]'), verdict=$('[data-wall-verdict]');
  let lifts=0, loose=false, removed=false, courses=[];
  function draw(){
   earth.dataset.compacted=String(lifts);earth.dataset.loose=String(loose);earth.dataset.forms=removed?'off':'on';
   earth.style.setProperty('--wall-lifts',lifts);
   add.setAttribute('aria-disabled',String(loose||lifts===3||removed));
   press.setAttribute('aria-disabled',String(!loose||removed));
   forms.setAttribute('aria-disabled',String(lifts!==3||removed));
   build.forEach(b=>b.setAttribute('aria-disabled',String(courses.length===3)));
   undo.setAttribute('aria-disabled',String(courses.length===0));
   verdict.hidden=!(removed&&courses.length===3);
  }
  function record(){
   if(removed&&courses.length===3)document.dispatchEvent(new CustomEvent('history:great-wall-checkpoint',{detail:'materials'}));
  }
  function redrawStone(){
   stack.replaceChildren(...courses.map(style=>{
    const row=document.createElement('div');row.className='wall-course '+style;
    for(let i=0;i<(style==='whole'?3:4);i++)row.append(document.createElement('span'));
    return row;
   }));
  }
  add.addEventListener('click',()=>{
   if(loose||lifts>=3||removed)return;
   loose=true;draw();earthStatus.textContent='Loose earth added. Compact it before adding another lift.';
  });
  press.addEventListener('click',()=>{
   if(!loose||removed)return;
   loose=false;lifts++;draw();earthStatus.textContent=lifts===3?'Three lifts compacted. Remove the forms to reveal the sample.':lifts+' of 3 lifts compacted. Add another lift.';
  });
  forms.addEventListener('click',()=>{
   if(lifts!==3||removed)return;
   removed=true;draw();record();earthStatus.textContent='Earth sample finished. The bands show the three compacted lifts.';
  });
  $('[data-earth-reset]').addEventListener('click',()=>{
   lifts=0;loose=false;removed=false;draw();earthStatus.textContent='Earth bench cleared. Add the first lift.';
  });
  build.forEach(b=>b.addEventListener('click',()=>{
   if(courses.length===3)return;
   const style=b.dataset.stoneLay;
   if(courses.at(-1)===style){stoneStatus.textContent='Those seams would line up with the row below. Try the other layout.';return;}
   courses.push(style);redrawStone();draw();record();
   stoneStatus.textContent=courses.length===3?'Masonry sample finished. Compare the staggered vertical seams.':courses.length+' of 3 rows laid. Use the other layout to offset the seams.';
  }));
  undo.addEventListener('click',()=>{
   if(!courses.length)return;
   courses.pop();redrawStone();draw();stoneStatus.textContent='Last row removed. '+courses.length+' of 3 rows remain.';
  });
  $('[data-stone-reset]').addEventListener('click',()=>{
   courses=[];redrawStone();draw();stoneStatus.textContent='Stone bench cleared. Choose a layout for the bottom row.';
  });
  earthStatus.textContent='Start by adding the first lift.';
  stoneStatus.textContent='Choose either layout for the first row.';
  draw();$('[data-earth-controls]').hidden=false;$('[data-stone-controls]').hidden=false;
 }
})();
