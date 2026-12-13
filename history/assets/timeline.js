(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const filters=$('timeline-filters');
 if(!filters)return;
 const clock=[...document.querySelectorAll('.timeline-event')];
 const byId=new Map(clock.map(el=>[el.id,el]));
 const key='watford-history-timeline-v1';
 let local=true, saved=new Set();
 function readSaved(){
  if(!local)return;
  let raw;
  try{raw=localStorage.getItem(key);}catch{local=false;return;}
  let parsed;
  try{parsed=JSON.parse(raw);}catch{}
  saved=new Set(Array.isArray(parsed)?parsed.filter(id=>byId.has(id)):[]);
 }
 readSaved();
 const query=$('event-query'), layer=$('event-layer'), region=$('event-region'), year=$('event-year'), cal=$('event-calendar'), only=$('show-saved');
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const normalizeYear=y=>y*(cal.value==='BC'?-1:1);
 const touches=(r,from,to)=>Number(r.dataset.start)<=to&&Number(r.dataset.end)>=from;
 const eventStatus=$('event-status');
 const panel=$('year-comparison');
 const pieces=$('comparison-list');
 let trigger=null;
 function paintEventButtons(){
  for(const el of clock){
   const button=el.querySelector('[data-save]'), active=saved.has(el.id);
   button.setAttribute('aria-pressed',String(active));
   button.textContent=active?'Saved':'Save event';
  }
 }
 function update(){
  const q=normalize(query.value);
  const terms=q?q.split(/\s+/):[];
  const y=year.value===''?null:normalizeYear(year.valueAsNumber);
  const valid=!year.validity.badInput&&(y===null||(year.validity.valid&&Number.isInteger(y)&&y!==0));
  year.setAttribute('aria-invalid',String(!valid));
  let count=0;
  for(const el of clock){
   el.hidden=!valid||(layer.value&&el.dataset.layer!==layer.value)||(region.value&&el.dataset.region!==region.value)
    ||(only.checked&&!saved.has(el.id))||(y!==null&&!touches(el,y,y))
    ||!terms.every(t=>normalize(el.dataset.search).includes(t));
   if(!el.hidden)count++;
  }
  for(const era of document.querySelectorAll('.era-block')){
   era.hidden=!era.querySelector('.timeline-event:not([hidden])');
   document.querySelector('.era-guide a[href="#'+era.id+'"]').hidden=era.hidden;
  }
  if(!valid)eventStatus.textContent='Enter a whole year from 1 to 9999, then choose BC or AD. There is no year zero.';
  else if(!count)eventStatus.textContent=only.checked?'No saved events match these filters.':'No dated events match. Try a different year or clear the filters.';
  else eventStatus.textContent=count+(count===1?' dated record':' dated records')+(local?'':' · Bookmarks work for this visit only.');
 }
 function toggleSaved(id){
  readSaved();
  if(saved.has(id))saved.delete(id);else saved.add(id);
  if(local)try{localStorage.setItem(key,JSON.stringify([...saved]));}catch{local=false;}
 }
 function showSaved(){
  const focusedEvent=document.activeElement?.closest('.timeline-event');
  paintEventButtons();update();
  if(focusedEvent?.hidden)only.focus();
 }
 function clear(){
   query.value=''; layer.value=''; region.value=''; year.value=''; cal.value='AD';only.checked=false;
   update();
 }
 function setMode(visual){
   $('comparison-visual').hidden=!visual;
   pieces.hidden=visual;
   $('comparison-visual-mode').setAttribute('aria-pressed',String(visual));
   $('comparison-list-mode').setAttribute('aria-pressed',String(!visual));
 }
 function yearIndex(y){return y<0?y+1:y}
 function showYear(n){return n<=0?(1-n)+' BC':'AD '+n}
 function chart(main,events,from,to){
   const container=$('comparison-visual');
   container.replaceChildren();
   const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
   const leap=from>0&&from%4===0&&(from%100!==0||from%400===0);
   const offsets=[0,31,59,90,120,151,181,212,243,273,304,334,365].map((v,i)=>v+(leap&&i>=2?1:0));
   const same=from===to, low=yearIndex(from),high=yearIndex(to);
   const duration=same?offsets[12]:high-low+1;
   const coord=n=>Math.min(100,Math.max(0,100*n/duration));
   const note=document.createElement('p');
   note.className='comparison-key';
   note.textContent=same?'Dots show known days. Shading marks a month or a wider date window. An approximate year is labeled c.':'The scale is in calendar years. Each shaded band shows the recorded year or span, clipped to the comparison window.';
   container.append(note);
   const scale=document.createElement('div');
   scale.className='lane-scale';scale.setAttribute('aria-hidden','true');
   const ticks=same?[0,3,6,9].map(m=>[coord(offsets[m]),months[m]]):[[0,showYear(low)],[100,showYear(high)]];
   for(const [percent,label] of ticks){
     const tick=document.createElement('span');tick.textContent=label;tick.style.insetInlineStart=percent+'%';
     if(percent===100)tick.className='scale-end';scale.append(tick);
   }
   container.append(scale);
   const list=document.createElement('ul');list.className='visual-lanes';
   for(const item of events){
     const data=item.dataset, row=document.createElement('li'), label=document.createElement('a'), date=document.createElement('small');
     row.className='visual-lane';label.href='#'+item.id;label.textContent=item.querySelector('h4').textContent;
     date.textContent=data.label+' · '+data.region+(item===main?' · Selected event':'');
     const cap=document.createElement('div');cap.className='lane-label';cap.append(label,date);
     const track=document.createElement('div');track.className='lane-track';track.setAttribute('aria-hidden','true');
     const marker=document.createElement('span'), start=Number(data.start), end=Number(data.end), month=Number(data.month), day=Number(data.day);
     marker.className='lane-mark'+(item===main?' is-focused':'');
     let a=0,b=duration;
     if(same&&start===end&&month){
       a=offsets[month-1]+(day?day-0.5:0);b=day?a:offsets[month];
     }else if(!same){
       a=Math.max(0,yearIndex(start)-low);b=Math.min(duration,yearIndex(end)-low+1);
     }
     if(a===b)marker.classList.add('point');
     marker.style.insetInlineStart=coord(a)+'%'; marker.style.inlineSize=(coord(b)-coord(a))+'%';
     track.append(marker);row.append(cap,track);list.append(row);
   }
   container.append(list);
 }
 function compare(r,button){
   trigger=button;
   const a=Number(r.dataset.start), b=Number(r.dataset.end);
   const peers=clock.filter(x=>x!==r&&touches(x,a,b));
   $('comparison-title').textContent='Around '+r.dataset.label;
   $('comparison-note').textContent='Compared with '+r.querySelector('h4').textContent+'. These records share a calendar year or overlapping date range. That does not mean the events happened on the same day or were connected.';
   pieces.replaceChildren();
   if(!peers.length){
    const empty=document.createElement('li');empty.textContent='No other dated records in this collection overlap this period yet.';pieces.append(empty);
   }
   for(const item of peers){
    const li=document.createElement('li'),a=document.createElement('a');
    a.href='#'+item.id;a.textContent=item.querySelector('h4').textContent;
    li.append(a,document.createTextNode(' · '+item.dataset.label+' · '+item.dataset.region));pieces.append(li);
   }
   const compared=new Set([r,...peers]);
   chart(r,clock.filter(x=>compared.has(x)),a,b);
   setMode(true);
   panel.hidden=false;$('comparison-title').focus();
 }
 filters.hidden=false;
 for(const b of document.querySelectorAll('[data-save],[data-compare]'))b.hidden=false;
 filters.addEventListener('input',update);
 filters.addEventListener('submit',e=>{e.preventDefault();update()});
 filters.addEventListener('reset',e=>{e.preventDefault();clear();panel.hidden=true});
 document.addEventListener('click',e=>{
  const example=e.target.closest('[data-compare-example]');
  if(example && byId.has(example.dataset.compareExample)){
   e.preventDefault();
   compare(byId.get(example.dataset.compareExample),example);
   return;
  }
  const btn=e.target.closest('[data-save],[data-compare]');
  if(btn){
   const el=btn.closest('.timeline-event');
   if(btn.matches('[data-compare]')){compare(el,btn);return;}
   const toggle=()=>toggleSaved(el.id);
   if(local&&navigator.locks){
    // Keep the read and write together when tabs save at the same time.
    navigator.locks.request(key,toggle).catch(toggle).then(showSaved);
   }else{toggle();showSaved();}
   return;
  }
  const link=e.target.closest('a[href^="#"]'),el=link&&byId.get(link.hash.slice(1));
  if(el){
   if(el.hidden)clear();
   el.focus({preventScroll:true});
  }
 });
 $('comparison-close').addEventListener('click',()=>{panel.hidden=true;if(trigger&&!trigger.closest('[hidden]'))trigger.focus();else query.focus()});
 $('comparison-visual-mode').addEventListener('click',()=>setMode(true));
 $('comparison-list-mode').addEventListener('click',()=>setMode(false));
 const syncSaved=()=>{
  if(!local)return;
  readSaved();showSaved();
 };
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)syncSaved();});
 window.addEventListener('pageshow',syncSaved);
 showSaved();
 if(byId.has(location.hash.slice(1)))byId.get(location.hash.slice(1)).scrollIntoView();
})();
