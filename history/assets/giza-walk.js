(() => {
 'use strict';
 for(const area of document.querySelectorAll('[data-field-walk]')) mount(area);
 function mount(area){
 const $=s=>area.querySelector(s), all=s=>[...area.querySelectorAll(s)];
 const stage=$('.gw-stage'), avatar=$('.gw-avatar'), prompt=$('[data-walk-objective]');
 const status=$('[data-walk-status]'), start=$('[data-walk-start]'), play=$('[data-walk-play]');
 const progress=play.querySelector('progress');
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
 const goal=config.goal, goalHud=$('[data-tm-goal-hud]'), goalEntry=$('[data-tm-goal-entry]');
 const goalTarget=$('.tm-goal-target'), goalNote=$('[data-tm-goal-note]'), sweep=$('[data-tm-sweep]');
 const scanMeter=$('[data-tm-scan-meter]');
 let inGoal=false, goalIndex=0, surveyLight=false, scanId=0, scanStart=0;
 let guidedPosition;
 const fieldTarget=()=>goal?.points[goalIndex];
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
  if(inGoal){displayGoalPosition();return;}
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
  if(inGoal&&scanId)cancelScan('Scan paused. Stand still near the target and inspect again.');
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
  progress.max=tasks.length;progress.value=at;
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
   const journal=id.startsWith('pompeii')?'pompeii':id==='jerusalem'||id==='passover'?'jerusalem':id==='great-wall'?'great-wall':id==='mainz-apprentice'?'mainz':id==='constantinople'?'constantinople':id==='columbus-atlantic'?'columbus-atlantic':id==='declaration'?'declaration':id==='waterloo'?'waterloo':id==='gettysburg'?'gettysburg':id==='titanic'?'titanic':id==='world-war-i'?'world-war-i':id==='d-day'?'d-day':id==='apollo-11'?'apollo-11':id==='berlin-wall'?'berlin-wall':'giza';
   document.dispatchEvent(new CustomEvent('history:'+journal+'-checkpoint',{detail:id}));
  }
 }
 function act(){
  if(inGoal){actGoal();return;}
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
  clear();cancelScan();if(inGoal){resetGoal();return;}closeChoice(false);[x,y]=config.start;at=0;stop=0;near=false;face=1;
  notebook.querySelector('ul').replaceChildren();notebook.hidden=true;
  update();status.textContent=config.opening;stage.focus();
 }
 function cancelScan(message){
  if(scanId)cancelAnimationFrame(scanId);
  scanId=0;
  if(scanMeter){scanMeter.hidden=true;scanMeter.querySelector('progress').value=0;}
  if(message&&goalNote)goalNote.textContent=message;
 }
 function displayGoalPosition(){
  stage.style.setProperty('--tg-x',x/9.6+'%');
  stage.style.setProperty('--tg-y',y/5.4+'%');
  const target=fieldTarget();
  const bearing=$('[data-tm-goal-bearing]');
  if(!target){bearing.textContent='All goals recorded';stage.dataset.tgVisible='no';inspect.textContent='Challenge complete';return;}
  const dx=target.x-x,dy=target.y-y,distance=Math.hypot(dx,dy),nearTarget=distance<45;
  const heading=Math.abs(dx)>Math.abs(dy)?(dx>0?'right →':'left ←'):(dy>0?'down ↓':'up ↑');
  const bearingCopy=nearTarget?'Survey signal · Nearby':'Survey signal · '+heading+(distance<180?' · Close':' · Far');
  if(bearing.textContent!==bearingCopy)bearing.textContent=bearingCopy;
  goalTarget.style.setProperty('--tg-target-x',target.x/9.6+'%');
  goalTarget.style.setProperty('--tg-target-y',target.y/5.4+'%');
  stage.dataset.tgVisible=surveyLight&&distance<180?'yes':'no';
  stage.dataset.tgNear=surveyLight&&nearTarget?'yes':'no';
  stage.dataset.tgCarry=goalIndex===2?'yes':'no';
  inspect.textContent=surveyLight&&nearTarget?({scan:'Scan the exhibit',station:'Use the hands-on station',pick:'Pick up '+goal.tool,deliver:'Deliver '+goal.tool}[target.action]):'Inspect nearby';
 }
 function renderGoals(){
  const target=fieldTarget();
  prompt.textContent=target?target.title:'Field challenge complete';
  progress.max=goal.points.length;progress.value=goalIndex;
  $('[data-walk-progress]').textContent=goalIndex+' / '+goal.points.length+' goals';
  const list=$('[data-tm-goal-list]');
  list.replaceChildren(...goal.points.map((point,i)=>{
   const li=document.createElement('li');
   li.dataset.goalState=i<goalIndex?'done':i===goalIndex?'current':'waiting';
   const mark=document.createElement('span');mark.setAttribute('aria-hidden','true');mark.className='tm-checkmark';mark.textContent=i<goalIndex?'✓':'';
   const accessibleStatus=document.createElement('span');accessibleStatus.className='tm-check-status';
   accessibleStatus.textContent=i<goalIndex?'Completed: ':'';
   li.append(mark,accessibleStatus,document.createTextNode(point.title));
   if(i===goalIndex)li.setAttribute('aria-current','step');
   return li;
  }));
  status.textContent='';
  if(target)goalNote.textContent=(surveyLight?'Explore near ':'Turn on your survey light, then explore near ')+target.place+'.';
  else goalNote.textContent='Field challenge complete. You completed the station and delivered the field item. Visit the guided walk for historical sources.';
  draw();
 }
 function resetGoal(){
  cancelScan();[x,y]=goal.start;goalIndex=0;surveyLight=false;face=1;
  stage.dataset.tgLight='off';stage.dataset.tgCarry='no';
  sweep.setAttribute('aria-pressed','false');sweep.textContent='Turn on survey light';
  renderGoals();stage.focus();
 }
 function advanceGoal(){
  cancelScan();
  goalIndex++;
  renderGoals();
  if(goalIndex===goal.points.length)stage.dataset.tgCarry='no';
 }
 function onStationRequest(){
  const station=$('[data-tmb-station]');
  if(!station||!station.dataset.ready)return false;
  clear();
  station.dispatchEvent(new CustomEvent('time-machine-station-open',{detail:{
   complete:()=>{if(inGoal&&fieldTarget()?.action==='station')advanceGoal();stage.focus();},
   close:()=>stage.focus(),
  }}));
  return true;
 }
 function actGoal(){
  const target=fieldTarget();
  if(!target||scanId)return;
  if(!surveyLight){goalNote.textContent='Turn on the survey light to reveal the target.';return;}
  if(Math.hypot(x-target.x,y-target.y)>=45){goalNote.textContent='Move closer to '+target.place+'. Watch for the gold diamond in your survey light.';return;}
  if(target.action==='station'){
   if(!onStationRequest()){goalNote.textContent='The station did not load. Return to the guided walk to keep exploring.';}
   return;
  }
  if(target.action!=='scan'){advanceGoal();return;}
  scanMeter.hidden=false;scanStart=performance.now();
  const progress=scanMeter.querySelector('progress');
  function tickScan(t){
   if(!inGoal||!surveyLight){cancelScan();return;}
   const percent=Math.min(100,(t-scanStart)/7);
   progress.value=percent;
   if(percent>=100)advanceGoal();else scanId=requestAnimationFrame(tickScan);
  }
  scanId=requestAnimationFrame(tickScan);
 }
 if(goal){
  goalEntry.hidden=false;
  $('[data-tm-goal-start]').addEventListener('click',()=>{
   clear();
   guidedPosition={x,y,face,status:status.textContent,choiceOpen:!choice.hidden};
   choice.hidden=true;
   inGoal=true;play.hidden=false;start.hidden=true;goalEntry.hidden=true;finish.hidden=true;notebook.hidden=true;
   if(cargo)cargo.hidden=true;
   stage.dataset.carry='no';area.dataset.phase='0';stage.dataset.goalActive='yes';goalHud.hidden=false;resetGoal();
  });
  sweep.addEventListener('click',()=>{
   surveyLight=!surveyLight;stage.dataset.tgLight=surveyLight?'on':'off';
   sweep.setAttribute('aria-pressed',String(surveyLight));sweep.textContent=surveyLight?'Turn off survey light':'Turn on survey light';
   if(!surveyLight)cancelScan();renderGoals();stage.focus();
  });
  $('[data-tm-goal-restart]').addEventListener('click',()=>{clear();resetGoal();});
  $('[data-tm-goal-exit]').addEventListener('click',()=>{
   clear();cancelScan();inGoal=false;stage.dataset.goalActive='no';goalHud.hidden=true;goalEntry.hidden=false;
   ({x,y,face}=guidedPosition);
   notebook.hidden=at===0;choice.hidden=!guidedPosition.choiceOpen;
   update();status.textContent=guidedPosition.status||config.opening;
   (choice.hidden?stage:choiceTitle).focus();
  });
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
