(() => {
 'use strict';
 const room=document.querySelector('[data-wright-replay]');
 if(!room)return;
 const q=s=>room.querySelector(s), all=s=>[...room.querySelectorAll(s)];
 const cards=all('[data-wr-flight]'), toggle=q('[data-wr-toggle]'), status=q('[data-wr-status]');
 const plane=q('[data-wr-plane]'), line=q('[data-wr-range]'), dot=q('[data-wr-dot]'), end=q('[data-wr-end]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let selected=cards[0], shown=new Set(), completed=false, elapsed=0, last=null, frame=null, playing=false, finished=false;
 const distance=()=>Number(selected.dataset.distance), duration=()=>Number(selected.dataset.time)*1000/6;
 function draw(p,landed=false){
  const x=62+distance()*.72*p;
  const y=255-(landed?0:34*Math.sin(Math.PI*p));
  plane.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
  line.setAttribute('d','M62 285H'+x.toFixed(2));dot.setAttribute('cx',x.toFixed(2));
 }
 function stop(){
  if(frame!==null)cancelAnimationFrame(frame);
  frame=null;last=null;playing=false;
 }
 function result(){
  stop();elapsed=duration();finished=true;draw(1,true);
  const n=selected.dataset.wrFlight;
  shown.add(n);q('[data-wr-check]').hidden=!(shown.has('1')&&shown.has('2'));
  status.textContent='Recorded result: Flight '+n+', '+selected.dataset.pilot+' Wright, '+distance()+' feet in '+selected.dataset.time+' seconds.';
  toggle.textContent=reduced.matches?'Show flight result':'Replay this flight';
 }
 function tick(now){
  if(!playing)return;
  if(last!==null)elapsed+=now-last;
  last=now;
  if(elapsed>=duration()){result();return;}
  draw(elapsed/duration());frame=requestAnimationFrame(tick);
 }
 function select(card){
  stop();selected=card;elapsed=0;finished=false;
  cards.forEach(b=>b.setAttribute('aria-pressed',String(b===card)));
  const x=(62+distance()*.72).toFixed(2);end.setAttribute('x1',x);end.setAttribute('x2',x);
  q('[data-wr-summary]').textContent='Flight '+card.dataset.wrFlight+' · '+card.dataset.pilot+' Wright · '+distance()+' feet · '+card.dataset.time+' seconds';
  status.textContent='';toggle.textContent=reduced.matches?'Show flight result':'Play replay';draw(0);
 }
 cards.forEach(b=>b.addEventListener('click',()=>select(b)));
 toggle.addEventListener('click',()=>{
  if(reduced.matches){result();return;}
  if(playing){stop();toggle.textContent='Resume replay';status.textContent='Replay paused.';return;}
  if(finished){elapsed=0;finished=false;draw(0);}
  playing=true;toggle.textContent='Pause replay';status.textContent='Replay playing at six times the recorded pace.';
  frame=requestAnimationFrame(tick);
 });
 reduced.addEventListener('change',()=>{if(reduced.matches&&playing)result();else if(!playing)toggle.textContent=reduced.matches?'Show flight result':finished?'Replay this flight':elapsed?'Resume replay':'Play replay';});
 q('[data-wr-show]').addEventListener('click',result);
 all('[data-wr-answer]').forEach(b=>b.addEventListener('click',()=>{
  if(completed||q('[data-wr-check]').hidden)return;
  if(b.dataset.wrAnswer!=='2'){q('[data-wr-feedback]').textContent='Try again. Compare the feet, not the seconds.';return;}
  completed=true;q('[data-wr-feedback]').textContent='Flight 2 went 175 feet, 55 feet farther than Flight 1 in the same time.';
  all('[data-wr-answer]').forEach(b=>b.setAttribute('aria-disabled','true'));
  document.dispatchEvent(new CustomEvent('history:first-flight-checkpoint',{detail:'replay'}));
 }));
 document.addEventListener('history:first-flight-journal-reset',()=>{
  shown.clear();completed=false;
  q('[data-wr-check]').hidden=true;q('[data-wr-feedback]').textContent='';
  all('[data-wr-answer]').forEach(b=>b.removeAttribute('aria-disabled'));
  select(cards[0]);
 });
 select(selected);q('[data-wr-play]').hidden=false;
})();
