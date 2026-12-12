(() => {
 'use strict';
 const $=id=>document.getElementById(id), panel=$('map-readout'),controls=$('map-compare-controls');
 if(!panel||!controls)return;
 const buttons=[...controls.querySelectorAll('[data-chart-select]')],points=[...document.querySelectorAll('[data-chart-point]')];
 function show(key){
  const idx=buttons.findIndex(b=>b.dataset.chartSelect===key);
  const note=document.querySelector('[data-chart-note="'+key+'"]');
  if(idx<0||!note)return;
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.chartSelect===key));
  for(const p of points)p.classList.toggle('chart-active',p.dataset.chartPoint===key);
  $('map-readout-index').textContent='Place '+(idx+1)+' of '+buttons.length+' · highlighted on both maps';
  $('map-readout-title').textContent=note.querySelector('h3').textContent;
  $('map-readout-copy').replaceChildren(note.querySelector('.chart-note-copy').cloneNode(true));
 }
 for(const b of buttons)b.addEventListener('click',()=>show(b.dataset.chartSelect));
 points.forEach(p=>p.hidden=false);controls.hidden=false;panel.hidden=false;
 show(buttons[0].dataset.chartSelect);
})();
