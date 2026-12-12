(() => {
 const $=id=>document.getElementById(id), panel=$('lock-interactive');
 if(!panel)return;
 const water=$('lock-water'),ship=$('lock-ship'),low=$('lock-lower-gate'),high=$('lock-upper-gate'),status=$('lock-status');
 const actions=['close','fill','open','sail'];
 const notes=[
  'The ship is in the chamber at the lower water level. The lower gate is still open.',
  'The lower gate is shut. Both gates now separate the chamber from the approaches.',
  'Water flowed in by gravity. The ship floated up, and the chamber now matches the upper water level.',
  'The upper gate is open. The vessel can leave at the higher water level.',
  'The vessel reached the next level. This is one step, not the entire Gatún ascent.',
 ];
 const corrections=[
  'Close the lower gate before raising the water.',
  'Raise the chamber water before opening the upper gate.',
  'Open the upper gate before moving the ship out.',
  'The chamber is ready for the ship to sail out.',
  'The ship has already left. Reset to try the sequence again.',
 ];
 let step=0;
 function draw(){
   const full=step>=2;
   water.setAttribute('y',full?'113':'204');
   water.setAttribute('height',full?'151':'60');
   ship.setAttribute('transform','translate('+(step===4?658:375)+' '+(full?111:202)+')');
   low.setAttribute('opacity',step===0?'0':'1');
   high.setAttribute('opacity',step>=3?'0':'1');
   panel.dataset.step=String(step);status.textContent=notes[step];
 }
 panel.addEventListener('click',evt=>{
   const target=evt.target.closest('[data-lock]');
   if(!target)return;
   const action=target.dataset.lock;
   if(action==='reset'){step=0;draw();return;}
   if(actions[step]===action){step++;draw();}
   else status.textContent=corrections[step];
 });
 $('lock-paper').hidden=true;panel.hidden=false;draw();
})();
