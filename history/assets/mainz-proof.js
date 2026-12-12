(() => {
 'use strict';
 for(const bench of document.querySelectorAll('[data-mainz-proof]')){
  const $=s=>bench.querySelector(s), controls=$('[data-proof-controls]');
  const page=$('[data-proof-sheet]'), columns=$('[data-proof-columns]'), caption=$('[data-proof-caption]'), status=$('[data-proof-status]');
  const selected=k=>$('input[name="proof-'+k+'"]:checked').value;
  function render(){
   const count=Number(selected('columns')), lines=Number(selected('lines')), bottom=selected('cue')==='bottom';
   columns.replaceChildren(...Array.from({length:count},(_,c)=>{
    const col=document.createElement('div');col.className='mainz-proof-col';
    for(let i=0;i<lines;i++){
     const line=document.createElement('span');
     line.style.setProperty('--proof-width',(i!==lines-1?89+(i*7+c*4)%12:67+c*8)+'%');
     col.append(line);
    }
    return col;
   }));
   page.dataset.cue=bottom?'bottom':'top';
   caption.textContent=count+' '+(count===1?'column':'columns')+', '+lines+' lines per column. Catchword '+(bottom?'in lower-right margin.':'above the first column.');
  }
  controls.addEventListener('change',()=>{render();status.textContent='';});
  $('[data-proof-check]').addEventListener('click',()=>{
   const wrong=[];
   if(selected('columns')!=='2')wrong.push('Separate the body text into two columns.');
   if(selected('lines')!=='42')wrong.push('Use the line count that gives the B42 its name.');
   if(selected('cue')!=='bottom')wrong.push('Look below the text for the binder’s cue, not at the running title.');
   status.textContent=wrong.length?wrong.join(' '):'Proof approved. You matched the two columns, the 42-line setting, and the lower-right catchword.';
   page.dataset.checked=wrong.length?'retry':'yes';
   if(!wrong.length)document.dispatchEvent(new CustomEvent('history:mainz-checkpoint',{detail:'proof'}));
  });
  $('[data-proof-reset]').addEventListener('click',()=>{
   ['columns','lines','cue'].forEach(k=>$('input[name="proof-'+k+'"][checked]').checked=true);
   delete page.dataset.checked;render();status.textContent='Practice page reset.';
  });
  controls.addEventListener('change',()=>delete page.dataset.checked);
  render();controls.hidden=false;
 }
})();
