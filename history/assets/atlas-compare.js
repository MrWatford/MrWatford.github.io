(() => {
  const $=id=>document.getElementById(id);
  const tool=$('pair-tool'), stage=$('pair-map-drawing'), cards=$('pair-cards');
  const a=$('pair-a'), b=$('pair-b'), status=$('pair-status'), reflection=$('pair-reflection');
  const world=$('atlas-svg');
  if(!tool||!world||!a||!b)return;
  const plans=[...tool.querySelectorAll('[data-pair]')];
  const place=new Map([...document.querySelectorAll('.atlas-place')].map(el=>[el.dataset.key,el]));
  const background=world.cloneNode(true);
  background.removeAttribute('id');
  background.setAttribute('viewBox','0 0 1000 500');
  background.querySelector('defs')?.remove();
  background.querySelector('[fill="url(#atlas-grid)"]')?.remove();
  const map=document.createElement('div'); map.className='pair-locations'; map.setAttribute('aria-hidden','true');
  stage.append(background,map);
  const card=(el,key) => {
    const out=document.createElement('article');out.className='pair-record';
    const h=document.createElement('h3'); const label=document.createElement('b');
    label.className='pair-mark '+key.toLowerCase();label.textContent=key;
    h.append(label,document.createTextNode(el.querySelector('.place-title').textContent));
    out.append(h);
    const image=document.querySelector('template[data-pair-image="'+el.dataset.key+'"]');
    if(image)out.append(image.content.cloneNode(true));
    out.append(el.querySelector('.place-body').cloneNode(true));
    return out;
  };
  const render = () => {
    const left=place.get(a.value), right=place.get(b.value);
    if(!left||!right)return;
    map.replaceChildren(); cards.replaceChildren();
    const l=left.querySelector('.place-title').textContent,r=right.querySelector('.place-title').textContent;
    if(left===right){
      status.textContent='Choose a different second place to compare with '+l+'.';
      reflection.textContent='';stage.parentElement.hidden=true;plans.forEach(x=>x.setAttribute('aria-pressed','false'));return;
    }
    stage.parentElement.hidden=false;
    status.textContent=l+' and '+r;
    const x1=Number(left.dataset.x),y1=Number(left.dataset.y),x2=Number(right.dataset.x),y2=Number(right.dataset.y);
    // Frame the selected places without changing either coordinate.
    const w=Math.min(1000, Math.max(180,Math.abs(x2-x1)*1.45,Math.abs(y2-y1)*2.9));
    const h=w/2, ox=Math.max(0,Math.min(1000-w,(x1+x2-w)/2)),oy=Math.max(0,Math.min(500-h,(y1+y2-h)/2));
    background.setAttribute('viewBox',[ox,oy,w,h].join(' '));
    [[x1,y1,'A'],[x2,y2,'B']].forEach(([x,y,key])=>{
      const n=document.createElement('span');n.className='pair-mark '+key.toLowerCase();n.textContent=key;
      n.style.left=(100*(x-ox)/w)+'%';n.style.top=(100*(y-oy)/h)+'%';
      if(Math.hypot(100*(x2-x1)/w,100*(y2-y1)/h)<13)n.style.setProperty('--pair-offset',key==='A'?'-50%':'50%');
      map.append(n);
    });
    cards.append(card(left,'A'),card(right,'B'));
    const plan=plans.find(x=>x.dataset.pair===a.value+','+b.value);
    plans.forEach(x=>x.setAttribute('aria-pressed',String(x===plan)));
    reflection.textContent=plan?.dataset.prompt||'What does each date describe? Do the two sources answer the same kind of question?';
  };
  plans.forEach(p=>p.addEventListener('click',()=>{[a.value,b.value]=p.dataset.pair.split(',');render();}));
  [a,b].forEach(s=>s.addEventListener('change',render));
  [a.value,b.value]=plans[0].dataset.pair.split(',');
  tool.hidden=false;$('pair-paper').hidden=true;render();
})();
