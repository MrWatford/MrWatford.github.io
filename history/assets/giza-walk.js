(() => {
 'use strict';
 for(const area of document.querySelectorAll('[data-field-walk]')) mount(area);
 function mount(area){
 const $=s=>area.querySelector(s), all=s=>[...area.querySelectorAll(s)];
 const stage=$('.gw-stage'), avatar=$('.gw-avatar'), prompt=$('[data-walk-objective]');
 const status=$('[data-walk-status]'), start=$('[data-walk-start]'), play=$('[data-walk-play]');
 const notebook=$('[data-walk-notebook]'), finish=$('[data-walk-finish]'), inspect=$('[data-walk-interact]');
 const choice=$('[data-walk-choice]'), choiceTitle=$('[data-walk-choice-title]');
 const choiceOptions=$('[data-walk-options]'), choiceFeedback=$('[data-walk-choice-feedback]');
 const config=JSON.parse($('[data-walk-config]').textContent), {tasks,walls,areas,follow}=config;
 const carrier=$('[data-walk-carrier]'), cargo=$('[data-walk-cargo]');
 const lamp=$('[data-walk-lamp]');
 const dir={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
 const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
 const keyboard=new Set(), touch=new Map();
 let [x,y]=config.start;
 let at=0, near=false, frame=0, last=-1, face=1, stop=0;
 const following=()=>Boolean(follow&&at===follow.after&&stop<follow.points.length-1);
 function current(){
  if(!following())return tasks[at];
  const [x,y]=follow.points[stop];
  return {x,y,name:follow.name,where:'where he is waiting'};
 }
 function within(t){return t&&Math.hypot(x-t.x,y-t.y)<(following()?66:43);}
 function valid(a,b){return a>=26&&a<=934&&b>=32&&b<=508&&(!areas||areas.some(([l,t,r,z])=>a>=l&&a<=r&&b>=t&&b<=z))&&!walls.some(([l,t,r,z])=>a>l-12&&a<r+12&&b>t-12&&b<z+12);}
 function draw(){
  avatar.style.setProperty('--px',x/9.6+'%');avatar.style.setProperty('--py',y/5.4+'%');avatar.style.setProperty('--face',face);
  if(lamp){stage.style.setProperty('--lamp-x',x/9.6+'%');stage.style.setProperty('--lamp-y',(y-16)/5.4+'%');}
  avatar.dataset.x=x.toFixed(2);avatar.dataset.y=y.toFixed(2);
  if(carrier){
   const [cx,cy]=follow.points[stop];
   carrier.style.setProperty('--gx',cx/9.6+'%');carrier.style.setProperty('--gy',cy/5.4+'%');
   carrier.dataset.waypoint=String(stop);carrier.classList.toggle('gw-carrier-active',following());
  }
  if(config.carry){
   const carrying=at>=config.carry.after&&at<config.carry.until;
   stage.dataset.carry=carrying?'yes':'no';
   stage.style.setProperty('--carry-x',x/9.6+'%');stage.style.setProperty('--carry-y',y/5.4+'%');
   cargo.hidden=!carrying;
   if(carrying&&!cargo.textContent)cargo.textContent='Carrying: '+config.carry.name;
  }
  const task=current(), moving=following(), now=Boolean(within(task));
  inspect.textContent=moving?'Follow the water carrier':now?'Inspect '+task.name:'Inspect nearby';
  if(now&&!near)status.textContent=moving?'You caught up. Select Follow to take the next turn.':'In range: '+task.name+'. Inspect to log it.';
  if(!now&&near&&task)status.textContent=moving?'The carrier is waiting. Walk toward him.':'Walk back toward '+task.name+' to inspect it.';
  near=now;
 }
 function move(dx,dy,delta){
  if(!choice.hidden)return;
  if(dx)face=dx<0?-1:1;
  if(valid(x+dx*delta,y))x+=dx*delta;
  if(valid(x,y+dy*delta))y+=dy*delta;
  draw();
 }
 function active(){return new Set([...keyboard,...touch.values()]);}
 function tick(t){
  frame=0;
  const held=active();if(!held.size){last=-1;avatar.dataset.moving='no';return;}
  avatar.dataset.moving='yes';
  let dx=0,dy=0;
  held.forEach(k=>{dx+=dir[k][0];dy+=dir[k][1];});
  const length=Math.hypot(dx,dy);
  if(length&&last>=0)move(dx/length,dy/length,Math.min(32,t-last)*.24);
  last=t;frame=requestAnimationFrame(tick);
 }
 function run(){if(!frame)frame=requestAnimationFrame(tick);}
 function clear(){keyboard.clear();touch.clear();if(frame)cancelAnimationFrame(frame);frame=0;last=-1;avatar.dataset.moving='no';}
 function update(){
  play.querySelector('progress').value=at;
  $('[data-walk-progress]').textContent=at+' / '+tasks.length+' '+config.unit;
  prompt.textContent=following()?'Follow the water carrier':tasks[at]?.label||({camp:'Survey notes complete',cargo:'Shipment recorded',interior:'Chamber survey complete',jerusalem:'Three city stops recorded'}[area.dataset.fieldWalk]||'Mission complete');
  area.dataset.phase=String(at);
  all('[data-zone]').forEach((z,i)=>{z.dataset.active=i===at&&!following()?'yes':'no';z.dataset.done=i<at?'yes':'no';});
  finish.hidden=at!==tasks.length;
  draw();
 }
 function closeChoice(focus){
  choice.hidden=true;choiceFeedback.textContent='';choiceOptions.replaceChildren();
  if(focus)stage.focus();
 }
 function record(t){
  const li=document.createElement('li');li.textContent=t.fact;notebook.querySelector('ul').append(li);notebook.hidden=false;
  at++;near=false;update();status.textContent=t.after;
  if(at===tasks.length){
   const id=area.dataset.fieldWalk;
   const journal=id.startsWith('pompeii')?'pompeii':id==='jerusalem'||id==='passover'?'jerusalem':id==='great-wall'?'great-wall':id==='mainz-apprentice'?'mainz':'giza';
   document.dispatchEvent(new CustomEvent('history:'+journal+'-checkpoint',{detail:id}));
  }
 }
 function act(){
  if(at===tasks.length){status.textContent='This mission is complete. Open the next activity when you’re ready.';return;}
  if(!choice.hidden)return;
  if(following()){
   if(!within(current())){status.textContent='The carrier is waiting. Move closer and select Follow again.';return;}
   stop++;near=false;update();
   status.textContent=following()?'The carrier has moved to the next turn and is waiting.':'The carrier has reached the house. Walk to the entrance and inspect it.';
   return;
  }
  const t=tasks[at];
  if(!within(t)){status.textContent='Walk to '+t.name+' '+t.where+', then inspect it.';return;}
  if(!t.choices){record(t);return;}
  clear();
  choiceTitle.textContent=t.choices.prompt;
  const evidence=$('[data-walk-choice-evidence]');
  evidence.textContent=t.choices.evidence||'';evidence.hidden=!t.choices.evidence;
  t.choices.options.forEach((text,index)=>{
   const button=document.createElement('button');button.type='button';button.className='outline';button.textContent=text;
   button.addEventListener('click',()=>{
    if(tasks[at]!==t||choice.hidden)return;
    if(index!==t.choices.answer){choiceFeedback.textContent='Try again. '+t.choices.hint;return;}
    closeChoice(true);record(t);
   });
   choiceOptions.append(button);
  });
  choice.hidden=false;choiceTitle.focus();
 }
 function reset(){
  clear();closeChoice(false);[x,y]=config.start;at=0;stop=0;near=false;face=1;
  notebook.querySelector('ul').replaceChildren();notebook.hidden=true;
  update();status.textContent=config.opening;stage.focus();
 }
 if(lamp)lamp.addEventListener('click',()=>{
  const focused=lamp.getAttribute('aria-pressed')!=='true';
  lamp.setAttribute('aria-pressed',String(focused));
  stage.classList.toggle('gw-focus-lantern',focused);
  lamp.textContent=focused?'Restore full light':'Focus lantern';
 });
 $('[data-walk-dismiss]').addEventListener('click',()=>closeChoice(true));
 start.addEventListener('click',()=>{play.hidden=false;start.hidden=true;reset();});
 stage.addEventListener('keydown',e=>{
  if(e.target!==stage||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=keys[e.key]||keys[e.key.toLowerCase()];
  if(k){e.preventDefault();if(!keyboard.has(k)){keyboard.add(k);move(...dir[k],12);run();}}
  else if(!e.repeat&&['e','E','Enter',' '].includes(e.key)){e.preventDefault();act();}
 });
 stage.addEventListener('keyup',e=>{const k=keys[e.key]||keys[e.key.toLowerCase()];if(k)keyboard.delete(k);});
 stage.addEventListener('blur',()=>{keyboard.clear();});
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 all('[data-gw-dir]').forEach(button=>{
  const d=button.dataset.gwDir;
  button.addEventListener('pointerdown',e=>{if(e.button!==0)return;button.setPointerCapture(e.pointerId);touch.set(e.pointerId,d);move(...dir[d],24);run();});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>touch.delete(e.pointerId));
  button.addEventListener('click',e=>{if(e.detail===0)move(...dir[d],24);});
 });
 inspect.addEventListener('click',act);
 $('[data-walk-reset]').addEventListener('click',reset);
 start.hidden=false;
 }
})();
