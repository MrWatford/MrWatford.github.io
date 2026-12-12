(() => {
 'use strict';
 for(const button of document.querySelectorAll('[data-v-pause]'))button.addEventListener('click',()=>{
  const pause=button.getAttribute('aria-pressed')!=='true';
  button.setAttribute('aria-pressed',String(pause));
  button.textContent=pause?'Resume ash effects':'Pause ash effects';
 });
 for(const lab of document.querySelectorAll('[data-vesuvius]')){
  const $=s=>lab.querySelector(s), all=s=>[...lab.querySelectorAll(s)];
  const shots=all('[data-v-shot]'), tiles=all('[data-v-tile]'), prev=$('[data-v-prev]'), next=$('[data-v-next]'), page=$('[data-v-page]');
  const stack=$('[data-v-stack]'), undo=$('[data-v-undo]'), check=$('[data-v-check]'), reset=$('[data-v-reset]'), message=$('[data-v-message]');
  const expected=['street','pumice','ash'], placed=[];
  let frame=0;
  function display(){
   shots.forEach((shot,i)=>shot.hidden=i!==frame);
   prev.setAttribute('aria-disabled',String(frame===0));
   next.setAttribute('aria-disabled',String(frame===shots.length-1));
   page.textContent='Scene '+(frame+1)+' of '+shots.length;
  }
  function step(delta){
   frame=Math.min(shots.length-1,Math.max(0,frame+delta));display();
  }
  function draw(){
   stack.replaceChildren();
   placed.forEach((key,index)=>{
    const tile=tiles.find(b=>b.dataset.vTile===key), item=document.createElement('li');
    item.className='v-'+key;item.textContent=(index+1)+'. '+tile.textContent.trim();stack.append(item);
   });
   tiles.forEach(tile=>tile.setAttribute('aria-disabled',String(placed.includes(tile.dataset.vTile))));
   undo.disabled=placed.length===0;check.disabled=placed.length!==3;
  }
  for(const tile of tiles)tile.addEventListener('click',()=>{
   const key=tile.dataset.vTile;
   if(placed.includes(key))return;
   placed.push(key);draw();
   message.textContent=placed.length===3?'All layers placed. Check your stack.':tile.textContent.trim()+' added. Choose the next layer.';
  });
  undo.addEventListener('click',()=>{placed.pop();draw();if(!placed.length)tiles[0].focus();message.textContent='Last layer removed.';});
  reset.addEventListener('click',()=>{placed.length=0;draw();message.textContent='Stack cleared. Start with the oldest surface.';});
  check.addEventListener('click',()=>{
   if(placed.length!==3)return;
   const mismatch=placed.findIndex((key,index)=>key!==expected[index]);
   if(mismatch===-1)document.dispatchEvent(new CustomEvent('history:pompeii-checkpoint',{detail:'deposits'}));
   message.textContent=mismatch===-1?'Evidence reconstructed: the Roman street was there first, pumice fell onto it, and later hot currents left ash deposits above.':mismatch===0?'Look at the bottom: which surface was already there before the eruption?':'The paving is right. Which material fell before the later hot currents?';
  });
  next.addEventListener('click',()=>step(1));prev.addEventListener('click',()=>step(-1));
  display();draw();$('[data-v-controls]').hidden=false;$('[data-v-lab]').hidden=false;
 }
})();

(() => {
 'use strict';
 const box=document.querySelector('[data-ves-opening]');
 if(!box)return;
 const $=s=>box.querySelector(s), film=$('[data-ves-film]'), title=$('[data-ves-title]'), caption=$('[data-ves-caption]');
 const play=$('[data-ves-play]'), enter=$('[data-ves-enter]');
 const mission=document.querySelector('#pompeii-evacuation'), start=mission?.querySelector('[data-walk-start]');
 if(!start)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let timers=[];
 const clear=()=>{timers.forEach(clearTimeout);timers=[];};
 const cues={
  rest:['Vesuvius above Pompeii','An artist’s view from the city before the cloud rises.'],
  lift:['The eruption bursts upward','A rising column carries ash, gas and volcanic fragments above Vesuvius.'],
  fall:['Pumice begins to fall','The cloud spreads above the city and material begins to fall.'],
  still:['The cloud over Pompeii','The eruption column rose and spread. Pumice fell on the city below.']
 };
 const show=state=>{film.dataset.state=state;[title.textContent,caption.textContent]=cues[state];};
 const finish=()=>{
  clear();show('still');play.disabled=false;play.textContent=reduce.matches?'Show still of the eruption':'Replay eruption opening';enter.textContent='Enter the ash-filled street';
 };
 play.addEventListener('click',()=>{
  clear();
  if(reduce.matches){finish();return;}
  show('lift');play.disabled=true;
  timers.push(setTimeout(()=>show('fall'),1800),setTimeout(finish,4300));
 });
 enter.addEventListener('click',()=>{
  finish();
  if(!start.hidden)start.click();
  else mission.querySelector('.gw-stage')?.focus();
 });
 reduce.addEventListener('change',()=>{
  if(reduce.matches&&film.dataset.state!=='rest')finish();
  else if(!reduce.matches&&!play.disabled)play.textContent=film.dataset.state==='rest'?'Play eruption opening':'Replay eruption opening';
 });
 if(reduce.matches)play.textContent='Show still of the eruption';
 play.hidden=false;enter.hidden=false;box.dataset.interactive='yes';
})();
