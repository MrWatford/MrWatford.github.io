(() => {
  'use strict';
  const sections=[...document.querySelectorAll('[data-pt-lens]')];
  if(!sections.length)return;
  const choices=[...document.querySelectorAll('[data-pt-choice]')];
  const yearAt=slot=>slot<=0?slot-1:slot;
  const label=y=>y<0?(-y)+' BC':'AD '+y;
  function select(){
    const key=location.hash.slice(1);
    const active=sections.find(s=>s.dataset.ptLens===key)||sections[0];
    for(const s of sections)s.hidden=s!==active;
    for(const a of choices){
      if(a.dataset.ptChoice===active.dataset.ptLens)a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
  }
  for(const a of choices)a.addEventListener('click',()=>{
    const target=sections.find(s=>s.dataset.ptLens===a.dataset.ptChoice);
    if(target)target.hidden=false;
  });
  for(const s of sections){
    const at=k=>s.querySelector('[data-pt-'+k+']'), slider=at('slider'), filter=at('filter');
    const entries=[...s.querySelectorAll('[data-pt-event]')];
    const steps=[...s.querySelectorAll('[data-pt-step]')];
    function update(){
      const slot=Number(slider.value),year=yearAt(slot),lo=Number(slider.min),hi=Number(slider.max);
      slider.setAttribute('aria-valuetext',label(year));at('year').textContent=label(year);
      s.style.setProperty('--cursor',((slot-lo)/(hi-lo)*100)+'%');
      let shown=0,active=0;
      for(const entry of entries){
        const matches=Number(entry.dataset.ptStart)<=year&&Number(entry.dataset.ptEnd)>=year;
        active+=Number(matches);entry.hidden=filter.checked&&!matches;
        shown+=Number(!entry.hidden);entry.dataset.ptMatch=String(matches);
      }
      at('status').textContent=active+' of '+entries.length+' selected records overlap '+label(year)+'.';
      at('empty').hidden=shown>0;
      for(const step of steps)step.disabled=Number(step.dataset.ptStep)<0?slot<=lo:slot>=hi;
    }
    slider.addEventListener('input',update);filter.addEventListener('change',update);
    for(const step of steps)step.addEventListener('click',()=>{slider.value=Number(slider.value)+Number(step.dataset.ptStep);update();});
    s.classList.add('pt-interactive');at('seek').hidden=false;update();
  }
  window.addEventListener('hashchange',select);select();
})();
