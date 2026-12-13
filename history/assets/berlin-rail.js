(() => {
 'use strict';
 const root=document.getElementById('berlin-rail');if(!root)return;
 const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
 const train=q('[data-br-train]'),caption=q('[data-br-caption]'),heading=q('[data-br-heading]');
 const run=q('[data-br-run]'), next=q('[data-br-next]'), feedback=q('[data-br-feedback]'), box=q('[data-br-questions]');
 const stops=[
  ['Nordbahnhof','West Berlin trains reached this platform but did not stop here during the division.',['Pass through','Stop for passengers'],0],
  ['Friedrichstraße','The memorial describes this as an exception, with a checkpoint.',['Pass through','Stop at a restricted station','Stop with no border controls'],1]
 ];
 const after=['Nordbahnhof','The city’s monument office says this station reopened after the Wall fell.',['Pass through','Stop for passengers'],1];
 let round=0,answers=[], animation=0;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function x(n){train.setAttribute('transform','translate('+n+' 0)');}
 function resetScene(){
  if(animation)cancelAnimationFrame(animation);animation=0;x(30);
  qa('[data-br-lamp]').forEach(l=>l.setAttribute('fill','#ad8753'));
  caption.textContent='Train waiting at the edge of the exhibit.';
 }
 function begin(focus=false){
  answers=[];resetScene();feedback.textContent='';run.disabled=false;next.hidden=true;
  q('[data-br-period]').textContent=round===0?'Round 1 · While Berlin was divided':'Round 2 · After Nordbahnhof reopened';
  heading.textContent=round===0?'Two stations, two different rules':'Back on the passenger map';
  q('[data-br-second-name]').textContent=round===0?'Friedrichstraße':'Not modeled';
  q('[data-br-lamp="1"]').style.visibility=round===0?'visible':'hidden';
  q('.br-map svg').setAttribute('aria-label',round===0?'Schematic rail display with Nordbahnhof and Friedrichstraße':'Schematic rail display focused on Nordbahnhof');
  box.replaceChildren();
  (round===0?stops:[after]).forEach(([name,clue,options],i)=>{
   const field=document.createElement('fieldset'), legend=document.createElement('legend'),p=document.createElement('p');
   legend.textContent=name;p.textContent=clue;field.append(legend,p);
   options.forEach((option,j)=>{
    const l=document.createElement('label'),r=document.createElement('input');
    r.type='radio';r.name='br-station-'+i;r.value=String(j);
    r.addEventListener('change',()=>{answers[i]=j;feedback.textContent='';});
    l.append(r,document.createTextNode(option));field.append(l);
   });box.append(field);
  });
  if(focus)heading.focus();
 }
 function animate(stopList){
  resetScene();
  const points=[{to:130,station:0},{to:290,station:1},{to:390,station:-1}];
  const pass=({station})=>{
   if(stopList.includes(station))q('[data-br-lamp="'+station+'"]').setAttribute('fill','#a8edd6');
  };
  if(reduce.matches){points.forEach(pass);x(390);return;}
  let current=30;
  function segment(i){
   if(i===points.length){animation=0;return;}
   const point=points[i], from=current, duration=360, start=performance.now();
   const pause=stopList.includes(point.station)?330:0;
   function frame(t){
    const f=Math.min(1,(t-start)/duration);
    x(from+(point.to-from)*f);
    if(f===1)pass(point);
    if(t-start>=duration+pause){current=point.to;segment(i+1);}
    else animation=requestAnimationFrame(frame);
   }
   animation=requestAnimationFrame(frame);
  }segment(0);
 }
 run.addEventListener('click',()=>{
  const entries=round===0?stops:[after];
  const blank=entries.findIndex((_,i)=>answers[i]===undefined);
  if(blank>=0){feedback.textContent='Choose a rule for '+entries[blank][0]+' first.';return;}
  const wrong=entries.findIndex((entry,i)=>entry[3]!==answers[i]);
  if(wrong>=0){
   feedback.textContent='Check '+entries[wrong][0]+'. '+(round===0&&wrong===1?'A checkpoint means a stop was possible, but travel was restricted.':'Compare passing through a station with stopping there.');
   return;
  }
  const goal=q('[data-br-goal="'+round+'"]');goal.dataset.done='true';goal.textContent=round===0?'✓ Divided service explained':'✓ Reopened service shown';
  feedback.textContent=round===0?'Correct. The model passes Nordbahnhof and stops at restricted Friedrichstraße.':'Correct. Nordbahnhof could serve passengers again.';
  animate(round===0?[1]:[0]);caption.textContent=round===0?'Nordbahnhof: pass through. Friedrichstraße: restricted stop.':'Nordbahnhof: passenger stop again. This round only models Nordbahnhof.';
  next.hidden=false;next.textContent=round===0?'See after reopening →':'Replay the exhibit';
  run.disabled=true;qa('fieldset').forEach(f=>f.disabled=true);next.focus();
 });
 next.addEventListener('click',()=>{
  round=1-round;
  if(round===0)qa('[data-br-goal]').forEach((g,i)=>{delete g.dataset.done;g.textContent=i?'Show Nordbahnhof after reopening':'Explain service in divided Berlin';});
  begin(true);
 });
 begin();q('[data-br-play]').hidden=false;
})();
