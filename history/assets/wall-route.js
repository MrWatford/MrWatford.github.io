(() => {
 'use strict';
 for(const mission of document.querySelectorAll('[data-wall-delivery]')){
  const $=s=>mission.querySelector(s), {places,legs}=JSON.parse($('[data-wall-graph]').textContent);
  const board=$('[data-wall-options]'), current=$('[data-wall-current]'), distance=$('[data-wall-distance]'), log=$('[data-wall-log]'), status=$('[data-wall-route-status]');
  const mapButtons=[...mission.querySelectorAll('[data-wall-place]')], trace=$('[data-wall-trace]'), undo=$('[data-wall-back]'), reset=$('[data-wall-restart]');
  const success=$('[data-wall-delivered]'), comparison=$('[data-wall-comparison]');
  let stops=['depot'], total=0;
  const title=k=>places[k][0];
  function render(){
   const from=stops.at(-1), available=legs.filter(([a])=>a===from);
   current.textContent=title(from);distance.textContent='Distance traveled: '+total+' units';
   log.textContent=stops.map(title).join(' → ');
   trace.setAttribute('points',stops.map(k=>places[k].slice(1).join(',')).join(' '));
   mapButtons.forEach(b=>{
    b.dataset.current=String(b.dataset.wallPlace===from);
    b.setAttribute('aria-disabled',String(!available.some(x=>x[1]===b.dataset.wallPlace)));
   });
   board.replaceChildren(...available.map(([,toward,cost,steep])=>{
    const b=document.createElement('button');b.type='button';b.dataset.wallLeg=toward;b.className='outline';
    b.textContent=title(toward)+' · '+cost+' units'+(steep?' · steep':' · gradual');
    b.addEventListener('click',()=>travel(toward,true));return b;
   }));
   undo.disabled=stops.length===1;success.hidden=from!=='yard';
   if(from==='yard')comparison.textContent=total===11?'You took the shorter usable route: 11 units. The terrace route also delivers the cart, but takes 13 units.':'You delivered using the terrace route in 13 units. Try again over the switchback to compare it with the 11-unit route.';
  }
  function travel(to,focus){
   const leg=legs.find(([a,b])=>a===stops.at(-1)&&b===to);
   if(!leg)return;
   if(leg[3]){status.textContent='The cut is too steep for this model cart. The cart stays at '+title(stops.at(-1))+'. Choose a gradual trail.';return;}
   stops.push(to);total+=leg[2];render();
   status.textContent=to==='yard'?'Stone delivered. '+total+' distance units traveled.':'Arrived at '+title(to)+'. '+total+' distance units traveled.';
   if(to==='yard')document.dispatchEvent(new CustomEvent('history:great-wall-checkpoint',{detail:'route'}));
   if(focus)current.focus({preventScroll:true});
  }
  mapButtons.forEach(b=>b.addEventListener('click',()=>travel(b.dataset.wallPlace,false)));
  undo.addEventListener('click',()=>{
   if(stops.length===1)return;
   const end=stops.pop(), prev=stops.at(-1);
   total-=legs.find(([a,b])=>a===prev&&b===end)[2];
   render();status.textContent='Back at '+title(prev)+'.';if(undo.disabled)reset.focus();
  });
  reset.addEventListener('click',()=>{
   stops=['depot'];total=0;render();status.textContent='Route cleared. Start at the supply yard.';
  });
  render();$('[data-wall-route-controls]').hidden=false;$('[data-wall-map-ui]').hidden=false;
 }
})();
