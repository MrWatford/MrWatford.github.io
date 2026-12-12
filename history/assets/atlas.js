(() => {
 'use strict';
 const $=id=>document.getElementById(id), filter=$('atlas-filter'), frames=window.HISTORY_ATLAS_FRAMES;
 if(!filter||!frames)return;
 const svg=$('atlas-svg'), markerHost=$('atlas-markers'), stage=markerHost.parentElement;
 const query=$('atlas-query'), region=$('atlas-region'), kind=$('atlas-kind');
 const rows=[...document.querySelectorAll('.atlas-place')].map(el=>({
  el,key:el.dataset.key,region:el.dataset.region,kind:el.dataset.kind,
  title:el.querySelector('.place-title').textContent, x:Number(el.dataset.x),y:Number(el.dataset.y),
  text:el.textContent.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 }));
 const index=new Map(rows.map(r=>[r.key,r]));
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 let view=[0,0,1000,500], list=rows, selected=null;
 function setView(cx,cy,w){
  w=clamp(w,24,1000);
  view=[clamp(cx-w/2,0,1000-w),clamp(cy-w/4,0,500-w/2),w,w/2];
  renderMap();
 }
 function resetMap(){
  const frame=frames[region.value];
  if(!frame){setView(500,250,1000);return;}
  const [[a,b],[x,y]]=frame;
  setView((a+x)/2,(b+y)/2,Math.max(x-a,2*(y-b))*1.12);
 }
 function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
 function renderMap(){
  svg.setAttribute('viewBox',view.join(' '));
  const [x,y,w,h]=view;
  const pWidth=stage.clientWidth||600,pHeight=stage.clientHeight||300;
  const visible=list.filter(p=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h).map(r=>({
   r, px:100*(r.x-x)/w,py:100*(r.y-y)/h
  }));
  const groups=[];
  for(const p of visible){
   const group=groups.find(g=>Math.hypot((g.px-p.px)*pWidth/100,(g.py-p.py)*pHeight/100)<31);
   if(group)group.list.push(p.r);
   else groups.push({px:p.px,py:p.py,list:[p.r]});
  }
  const controls=groups.map(g=>{
   const b=document.createElement('button');
   b.className='atlas-marker'+(g.list.length>1?' atlas-group':'');
   b.type='button';
   b.style.insetInlineStart=clamp(g.px,5,95)+'%';
   b.style.insetBlockStart=clamp(g.py,8,92)+'%';
   if(g.list.length===1){
    const r=g.list[0];
    b.dataset.place=r.key;b.setAttribute('aria-label',r.title);b.title=r.title;
    if(selected===r)b.setAttribute('aria-current','location');
    b.addEventListener('click',()=>selectPlace(r,true));
   }else{
    const names=g.list.map(x=>x.title).join(', ');
    b.textContent=String(g.list.length);
    b.setAttribute('aria-label','Zoom to '+g.list.length+' places: '+names);
    b.addEventListener('click',()=>{
     const center=g.list.reduce(([x,y],r)=>[x+r.x/g.list.length,y+r.y/g.list.length],[0,0]);
     if(w<=26){selectPlace(g.list[0],true);return;}
     setView(...center,w*.44);
     const next=markerHost.querySelector('[data-place="'+g.list[0].key+'"]')||markerHost.querySelector('.atlas-marker');
     next?.focus({preventScroll:true});
    });
   }
   return b;
  });
  markerHost.replaceChildren(...controls);
  $('atlas-status').textContent=list.length===0?'No places match. Try a different search or region.':list.length+(list.length===1?' place matches':' places match')+' · '+visible.length+' in the current map view';
 }
 function selectPlace(r,focus){
  selected=r;
  const title=$('atlas-selection-title'), details=$('atlas-selected-content');
  if(r){
   title.textContent=r.title;
   details.replaceChildren(r.el.querySelector('.place-body').cloneNode(true));
  }else{
   title.textContent='Pick a marker';
   const p=document.createElement('p');p.textContent='Choose a dot or select a place from the list.';
   details.replaceChildren(p);
  }
  renderMap();
  if(focus)title.focus();
 }
 function update(){
  const terms=norm(query.value.trim()).split(/\s+/).filter(Boolean);
  list=rows.filter(r=>(!region.value||r.region===region.value)&&(!kind.value||r.kind===kind.value)
   &&terms.every(term=>r.text.includes(term)));
  rows.forEach(r=>{r.el.hidden=!list.includes(r)});
  if(selected&&!list.includes(selected))selectPlace(null,false);else renderMap();
 }
 function reveal(r){
  if(!list.includes(r)){
   query.value='';region.value='';kind.value='';update();
  }
  const width=Math.min(160,view[2]);
  setView(r.x,r.y,width);
  selectPlace(r,true);
 }
 filter.hidden=false;
 $('atlas-status').hidden=false;
 document.querySelector('.atlas-controls').hidden=false;
 $('atlas-selection').hidden=false;
 filter.addEventListener('input',e=>{
  update();
  if(e.target===region)resetMap();
 });
 filter.addEventListener('submit',e=>{e.preventDefault();update();});
 filter.addEventListener('reset',e=>{
  e.preventDefault();query.value='';region.value='';kind.value='';update();selectPlace(null,false);resetMap();
 });
 document.querySelectorAll('[data-show-place]').forEach(b=>{
  b.hidden=false;b.addEventListener('click',()=>reveal(index.get(b.dataset.showPlace)));
 });
 document.querySelectorAll('[data-map-move]').forEach(b=>b.addEventListener('click',()=>{
  let [x,y,w,h]=view, cx=x+w/2,cy=y+h/2;
  switch(b.dataset.mapMove){
   case 'left': cx-=w/5; break;
   case 'right': cx+=w/5; break;
   case 'up': cy-=h/5; break;
   case 'down': cy+=h/5; break;
   case 'zoom-in': w*=.68; break;
   case 'zoom-out': w/=.68; break;
   case 'reset': resetMap(); return;
  }
  setView(cx,cy,w);
 }));
 if('ResizeObserver' in window)new ResizeObserver(()=>renderMap()).observe(stage);
 update();
 const match=location.hash.match(/^#place-([a-z0-9-]+)$/);
 if(match&&index.has(match[1]))requestAnimationFrame(()=>reveal(index.get(match[1])));
})();
