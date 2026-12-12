(() => {
 'use strict';
 for(const area of document.querySelectorAll('[data-field-walk]')){
  const $=s=>area.querySelector(s),stage=$('.gw-stage'),meta=$('[data-tm-npc-config]');
  if(!meta||!stage)continue;
  const cast=JSON.parse(meta.textContent), figures=[...stage.querySelectorAll('[data-tm-npc]')], player=$('.gw-avatar');
  const tools=$('[data-tm-npc-tools]'), pause=$('[data-tm-pause]'), talk=$('[data-tm-talk]');
  const status=$('[data-tm-talk-status]'), card=$('[data-tm-talk-card]'),name=$('[data-tm-talk-name]'),copy=$('[data-tm-talk-copy]');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=reduced.matches, opened=false;
  const btn=$('[data-walk-choice]');
  function sync(){
   stage.dataset.npcRun=stopped||opened||document.hidden?'off':'on';
   pause.setAttribute('aria-pressed',String(stopped));
   pause.textContent=stopped?'Let guides walk':'Pause guides';
  }
  function converse(){
   if(opened||(btn&&!btn.hidden))return;
   const bounds=stage.getBoundingClientRect();
   if(!bounds.width||!bounds.height)return;
   const x=Number(player.dataset.x),y=Number(player.dataset.y);
   const d=figures.map((f,i)=>{
    const style=getComputedStyle(f);
    return [i,Math.hypot(x-parseFloat(style.left)*960/bounds.width,y-parseFloat(style.top)*540/bounds.height)];
   }).sort((a,b)=>a[1]-b[1]);
   if(!d.length||!(d[0][1]<86)){
    status.textContent='Walk a little closer to a labeled guide, then try again. You can also open the guide notes below.';
    return;
   }
   const npc=cast[d[0][0]];
   opened=true;name.textContent=npc.name;copy.textContent=npc.hint;
   card.hidden=false;status.textContent='Guide found.';sync();name.focus();
  }
  talk.addEventListener('click',converse);
  stage.addEventListener('keydown',e=>{if(e.target===stage&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.toLowerCase()==='t'&&!e.repeat){e.preventDefault();converse();}});
  $('[data-tm-talk-close]').addEventListener('click',()=>{opened=false;card.hidden=true;status.textContent='';sync();stage.focus();});
  $('[data-walk-reset]').addEventListener('click',()=>{opened=false;card.hidden=true;status.textContent='';sync();});
  pause.addEventListener('click',()=>{stopped=!stopped;sync();});
  reduced.addEventListener('change',()=>{stopped=reduced.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  tools.hidden=false;sync();
 }
})();
