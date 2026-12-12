(() => {
 'use strict';
 const area=document.getElementById('giza-briefing');
 if(!area)return;
 const $=s=>area.querySelector(s);
 const frames=[...area.querySelectorAll('[data-gzb-frame]')];
 const back=$('[data-gzb-back]'), next=$('[data-gzb-next]'), enter=$('[data-gzb-enter]'), count=$('[data-gzb-count]');
 const guide=$('[data-gzb-toggle]'), hints=[...document.querySelectorAll('[data-gzb-hint]')];
 const key='history-explorer.giza-guide.v1';
 let position=0, enabled=true;
 try{enabled=localStorage.getItem(key)!=='off';}catch(_){}
 function show(focus=false){
  frames.forEach((frame,i)=>{
   frame.hidden=i!==position;
   frame.dataset.gzbActive=String(i===position&&focus);
  });
  back.disabled=position===0;
  const last=position===frames.length-1;
  next.hidden=last;enter.hidden=!last;
  count.textContent='Briefing '+(position+1)+' of '+frames.length;
  if(focus)frames[position].querySelector('h3').focus();
 }
 function setGuide(){
  guide.setAttribute('aria-pressed',String(enabled));
  guide.textContent=enabled?'Guide hints on':'Guide hints off';
  hints.forEach(h=>{if(!enabled)h.open=false;h.hidden=!enabled;});
 }
 back.addEventListener('click',()=>{if(position>0){position--;show(true);}});
 next.addEventListener('click',()=>{if(position<frames.length-1){position++;show(true);}});
 guide.addEventListener('click',()=>{
  enabled=!enabled;
  try{localStorage.setItem(key,enabled?'on':'off');}catch(_){}
  setGuide();
 });
 $('[data-gzb-controls]').hidden=false;
 $('[data-gzb-guide-control]').hidden=false;
 show();setGuide();
})();
