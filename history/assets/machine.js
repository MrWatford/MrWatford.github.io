(() => {
 'use strict';
 const $=id=>document.getElementById(id), scene=$('machine-scene');
 if(!scene)return;
 const stops=[...document.querySelectorAll('.scene-note')].map(el=>({id:el.dataset.stop,x:+el.dataset.x,y:+el.dataset.y,name:el.querySelector('h3').textContent,el}));
 const pins=[...scene.querySelectorAll('[data-go]')], compass=scene.querySelector('.machine-player'), seen=new Set();
 const axes={up:[0,-25],down:[0,25],left:[-25,0],right:[25,0]};
 const keys={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
 let x=500,y=502, guided=false, hints=true, current=null, near=null;
 const count=()=>seen.size+'/'+stops.length+' stops visited.';
 function update(){
   compass.style.setProperty('--x',x/10+'%');compass.style.setProperty('--y',y/5.9+'%');
   near=stops.find(s=>Math.hypot(s.x-x,s.y-y)<=50)||null;
   $('inspect-near').disabled=guided||!near;
   for(const pin of pins){pin.classList.toggle('is-near',pin.dataset.go===near?.id);pin.classList.toggle('was-visited',seen.has(pin.dataset.go));if(pin.dataset.go===current?.id)pin.setAttribute('aria-current','location');else pin.removeAttribute('aria-current');}
 }
 function tourButtons(){
   const i=stops.indexOf(current);
   $('tour-back').disabled=i<=0;
   $('tour-next').textContent=i===stops.length-1?'Finish tour':'Next stop';
 }
 function open(s,{focus=true,move=true}={}){
   current=s;seen.add(s.id);
   if(move){x=s.x;y=s.y+65;}
   $('station-mode').textContent=(guided?'Guided tour · Stop '+(stops.indexOf(s)+1)+' of '+stops.length:'Free exploration')+' · '+count();
   $('station-name').textContent=s.name;
   $('station-body').replaceChildren(s.el.querySelector('.stop-copy').cloneNode(true));
   $('station-hint').textContent=s.el.dataset.hint;
   $('station-guide').hidden=!hints;
   $('walk-status').textContent=s.name+' · '+count();
   update();tourButtons();
   if(focus)$('station-name').focus();
 }
 function step(direction){
   if(guided)return;
   const [dx,dy]=axes[direction], old=near;
   x=Math.max(45,Math.min(955,x+dx));y=Math.max(52,Math.min(545,y+dy));
   update();
   if(near?.id!==old?.id)$('walk-status').textContent=near?'Near '+near.name+'. Inspect to read the evidence.':count();
 }
 function setMode(value,focus=false){
   guided=value;
   $('tour-controls').hidden=!guided;
   $('free-mode').setAttribute('aria-pressed',String(!guided));
   $('tour-mode').setAttribute('aria-pressed',String(guided));
   for(const b of [...document.querySelectorAll('[data-step]'),...pins])b.disabled=guided;
   $('machine-help').textContent=guided?'Use Next and Previous to follow the tour. You can switch to free exploration any time.':'Select a gold marker, or focus the scene and move with arrows or WASD. Press Enter near a marker to inspect. On a phone, use the arrows below the scene.';
   if(guided)open(stops[0],{focus});
   else if(current)open(current,{focus:false,move:false});
   update();tourButtons();
 }
 $('free-mode').addEventListener('click',()=>setMode(false));
 $('tour-mode').addEventListener('click',()=>setMode(true));
 $('guide-toggle').addEventListener('click',e=>{hints=!hints;e.currentTarget.setAttribute('aria-pressed',String(hints));$('station-guide').hidden=!hints||!current;});
 $('reset-walk').addEventListener('click',()=>{
   x=500;y=502;current=null;seen.clear();setMode(false);$('station-mode').textContent='';$('station-name').textContent='Choose your first stop';
   $('station-body').textContent='Start wherever you like. You can stop anywhere or follow the full tour.';
   $('station-guide').hidden=true;$('walk-status').textContent='Visit reset. '+count();
 });
 $('tour-back').addEventListener('click',()=>{const n=stops.indexOf(current)-1;if(n>=0)open(stops[n],{focus:false})});
 $('tour-next').addEventListener('click',()=>{
   const n=stops.indexOf(current)+1;
   if(n<stops.length)open(stops[n],{focus:false});
   else {
     setMode(false);$('walk-status').textContent='Tour complete. '+count()+' You can keep exploring.';
     const reward=document.querySelector('.passport-claim');
     window.HistoryPassport?.enable(reward,$('experience').dataset.passportReward);
     if(reward&&!reward.hidden)(reward.querySelector('button:not(:disabled)')||reward.querySelector('a')).focus();
     else $('free-mode').focus();
   }
 });
 for(const b of pins)b.addEventListener('click',()=>open(stops.find(s=>s.id===b.dataset.go)));
 for(const b of document.querySelectorAll('[data-step]'))b.addEventListener('click',()=>step(b.dataset.step));
 $('inspect-near').addEventListener('click',()=>{if(near)open(near,{move:false})});
 scene.addEventListener('keydown',ev=>{
   if(ev.target!==scene || ev.ctrlKey || ev.metaKey || ev.altKey)return;
   const key=ev.key.toLowerCase();
   if(keys[key]&&!guided){ev.preventDefault();step(keys[key]);}
   else if(key==='enter'&&near&&!guided){ev.preventDefault();open(near,{move:false});}
 });
 $('experience').hidden=false;update();
})();
