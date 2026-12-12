(() => {
 'use strict';
 const panel=document.getElementById('giza-ramp');
 if(!panel)return;
 const $=q=>panel.querySelector(q), all=q=>[...panel.querySelectorAll(q)];
 const ramps={short:{length:5,name:'Short ramp'},long:{length:10,name:'Long ramp'}};
 const height=3, weight=100, scale=40, finishX=650, finishY=138;
 const status=$('[data-ramp-info]'), pull=$('[data-ramp-pull]'), sledge=$('[data-ramp-sledge]'), rope=$('[data-ramp-rope]');
 const conclusions=$('[data-ramp-claims]'), conclusion=$('[data-ramp-claim-result]'), next=$('[data-ramp-next]');
 let chosen='short', distances={short:0,long:0}, complete={short:false,long:false}, decided=false;
 const force=r=>weight*height/r.length;
 const work=r=>r.length*force(r);
 function render(){
  const ramp=ramps[chosen], traveled=distances[chosen], frac=traveled/ramp.length;
  const rise=height*scale, run=scale*Math.sqrt(ramp.length**2-height**2);
  const startX=finishX-run, startY=finishY+rise;
  const rampPath='M'+startX+' '+startY+' L'+finishX+' '+finishY;
  $('[data-ramp-track]').setAttribute('d',rampPath+' v'+rise+' Z');
  $('[data-ramp-texture]').setAttribute('d',rampPath+' v'+rise+' Z');
  $('[data-ramp-top]').setAttribute('d',rampPath);
  const x=startX+frac*run,y=startY-frac*rise;
  const angle=traveled===ramp.length?0:-Math.atan2(rise,run)*180/Math.PI;
  sledge.style.transform='translate('+x+'px, '+(y-2)+'px) rotate('+angle+'deg)';
  sledge.dataset.metres=String(traveled);
  rope.setAttribute('x1',String(x+20));rope.setAttribute('y1',String(y-15));
  $('[data-ramp-length]').textContent=ramp.length+' m';
  $('[data-ramp-force]').textContent=force(ramp)+' N';
  $('[data-ramp-progress]').textContent=traveled+' / '+ramp.length+' m';
  pull.setAttribute('aria-disabled',String(traveled===ramp.length));
  all('[data-ramp-pick]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rampPick===chosen)));
  for(const [id,r] of Object.entries(ramps)){
   $('[data-ramp-result="'+id+'"]').textContent=r.name+(complete[id]?': '+force(r)+' N × '+r.length+' m = '+work(r)+' J':': not tested yet');
  }
  conclusions.hidden=!(complete.short&&complete.long);
  next.hidden=!decided;
  $('[data-ramp-interior]').hidden=!decided;
 }
 all('[data-ramp-pick]').forEach(btn=>btn.addEventListener('click',()=>{
  chosen=btn.dataset.rampPick;status.textContent=ramps[chosen].name+' selected.';render();
 }));
 pull.addEventListener('click',()=>{
  const r=ramps[chosen];
  if(distances[chosen]===r.length)return;
  distances[chosen]++;
  if(distances[chosen]===r.length){
   complete[chosen]=true;
   status.textContent=complete.short&&complete.long?'Both trials complete. Compare the results and answer the mission question.':'Block delivered. Switch ramps to test the other route.';
  } else status.textContent='Pulled '+distances[chosen]+' of '+r.length+' metres.';
  render();
 });
 $('[data-ramp-retry]').addEventListener('click',()=>{
  distances[chosen]=0;
  status.textContent=ramps[chosen].name+' reset. Your completed measurements are kept.';
  render();
 });
 $('[data-ramp-reset]').addEventListener('click',()=>{
  chosen='short';distances={short:0,long:0};complete={short:false,long:false};decided=false;
  status.textContent='Workshop reset. Choose a ramp and pull.';conclusion.textContent='';
  all('[data-ramp-answer]').forEach(b=>b.removeAttribute('aria-disabled'));
  render();
 });
 all('[data-ramp-answer]').forEach(b=>b.addEventListener('click',()=>{
  if(conclusions.hidden||decided)return;
  switch(b.dataset.rampAnswer){
   case 'history': conclusion.textContent='Try again. This model tests physics. It cannot identify the original construction method.'; break;
   case 'work': conclusion.textContent='Try again. Less force does not mean less ideal work here. Multiply force by distance for both ramps.'; break;
   default:
    decided=true;
    all('[data-ramp-answer]').forEach(button=>button.setAttribute('aria-disabled','true'));
    conclusion.textContent='Workshop complete. The longer ramp needs half the pull force over twice the distance. Ideal work is 300 J either way.';
    render();document.dispatchEvent(new CustomEvent('history:giza-checkpoint',{detail:'ramp'}));break;
  }
 }));
 render();$('[data-ramp-game]').hidden=false;
})();
