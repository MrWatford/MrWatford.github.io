(() => {
 'use strict';
 const cfg=window.HISTORY_PASSPORT_CONFIG;
 if(!cfg)return;
 const key='history-explorer.passport.v1', known=new Set(cfg.ids), reportIds=new Set(cfg.reportIds||[]);
 const allIds=new Set([...known,...reportIds]);
 const $=id=>document.getElementById(id);
 function load(){
  try {
   const raw=localStorage.getItem(key);
   if(raw===null)return {ok:true,ids:new Set()};
   try {
    const state=JSON.parse(raw);
    if(state?.version!==1||!Array.isArray(state.stamps))return {ok:false,ids:new Set()};
    return {ok:true,ids:new Set(state.stamps.filter(s=>allIds.has(s)))};
   } catch { return {ok:false,ids:new Set()}; }
  } catch { return {ok:false,ids:new Set()}; }
 }
 function claim(id){
  const state=load();
  if(!state.ok||!allIds.has(id))return 'unavailable';
  if(state.ids.has(id))return 'already';
  state.ids.add(id);
  try{
   localStorage.setItem(key,JSON.stringify({version:1,stamps:[...state.ids]}));
   return load().ids.has(id)?'earned':'unavailable';
  }catch{return 'unavailable';}
 }
 function enable(wrapper,id){
  if(!wrapper||!allIds.has(id))return;
  wrapper.hidden=false;
  if(wrapper.dataset.bound)return;
  wrapper.dataset.bound='true';
  const btn=wrapper.querySelector('[data-claim-stamp]'),msg=wrapper.querySelector('[data-stamp-message]');
  function sync(){
   const {ids}=load(), collected=ids.has(id);
   btn.disabled=collected;
   msg.textContent=collected?'This stamp is already in your Passport.':'';
  }
  sync();
  window.addEventListener('storage',ev=>{if(ev.key===key||ev.key===null)sync();});
  window.addEventListener('pageshow',sync);
  btn.addEventListener('click',()=>{
   const result=claim(id);
   msg.textContent=result==='earned'?'Stamp added to your Passport.':result==='already'?'This stamp is already in your Passport.':'This browser did not save the stamp. The activity still works.';
   if(result!=='unavailable')btn.disabled=true;
  });
 }
 window.HistoryPassport={enable};
 const progress=$('passport-status');
 if(!progress)return;
 const rank=$('passport-rank'),panel=$('passport-reset-confirm'),btn=$('passport-reset');
 function show(){
  const {ok,ids}=load(),n=[...ids].filter(id=>known.has(id)).length;
  const level=cfg.ranks.slice().reverse().find(r=>n>=r.count);
  progress.hidden=false;
  // One rank for the whole site: when the passport book is on the page, js/explorer/passport-book.js fills in the rank line.
  const oneRank=!!document.querySelector('[data-explorer-passport]')&&!!window.ExplorerRegistry;
  if(!oneRank)rank.hidden=!ok;
  progress.textContent=ok?n+' of '+known.size+' History stamps collected.':'Passport progress is unavailable in this browser. You can still explore the activities below.';
  if(!oneRank)rank.textContent=ok?'Rank: '+level.name:'';
  for(const card of document.querySelectorAll('[data-stamp]')){
   const won=ids.has(card.dataset.stamp),st=card.querySelector('.stamp-state');
   card.classList.toggle('stamp-earned',won);st.hidden=!ok;
   st.textContent=won?'Collected':'Not yet collected';
  }
  for(const route of document.querySelectorAll('[data-passport-route]')){
   const cards=[...document.querySelectorAll('[data-stamp-group]')].filter(c=>c.dataset.stampGroup===route.dataset.passportRoute);
   const completed=cards.filter(c=>ids.has(c.dataset.stamp)).length;
   const meter=route.querySelector('.route-meter'), bar=meter.querySelector('progress'), count=meter.querySelector('.route-count'), next=route.querySelector('.route-next');
   meter.hidden=!ok;
   next.href=route.dataset.revisit;
   next.textContent='Browse activities →';
   if(ok&&cards.length){
    count.textContent=completed+' of '+cards.length+' stamps collected';
    bar.max=cards.length;bar.value=completed;
    const suggestion=cards.find(c=>!ids.has(c.dataset.stamp))?.querySelector('a');
    if(suggestion){next.href=suggestion.getAttribute('href');next.textContent='Try next: '+suggestion.textContent.replace(/\s*→\s*$/,'')+' →';}
    else next.textContent='Revisit this collection →';
   }
  }
  let total=0;
  for(const art of document.querySelectorAll('[data-keepsake]')){
   const won=ids.has(art.dataset.keepsake);
   art.hidden=!won;if(won)total++;
  }
  $('keepsakes').hidden=!ok;$('keepsakes-empty').hidden=total>0;
  $('passport-achievements').hidden=!ok;
  for(const a of document.querySelectorAll('[data-requires]')){
   const needed=a.dataset.requires.split(' ').filter(Boolean);
   const won=n>=+a.dataset.minimum&&needed.every(id=>ids.has(id));
   a.querySelector('.achievement-state').textContent=won?'Unlocked':'Not yet unlocked';
   a.classList.toggle('is-unlocked',won);
  }
  const reportTotal=$('report-stamp-total'), crest=$('report-stamp-crest');
  if(reportTotal&&crest){
   const count=[...ids].filter(id=>reportIds.has(id)).length;
   reportTotal.hidden=!ok;reportTotal.textContent=count+' of '+reportIds.size+' Time Traveler stamps collected.';
   crest.hidden=!ok||count!==reportIds.size;
   for(const ticket of document.querySelectorAll('[data-report-stamp]')){
    const won=ids.has(ticket.dataset.reportStamp), label=ticket.querySelector('.tm-report-state');
    ticket.classList.toggle('tm-report-earned',won);label.hidden=!ok;
    label.textContent=won?'✓ Collected':'Not yet collected';
   }
  }
  $('passport-settings').hidden=!ok;
  btn.disabled=ids.size===0;
 }
 function close(){panel.hidden=true;btn.setAttribute('aria-expanded','false');}
 btn.setAttribute('aria-controls','passport-reset-confirm');btn.setAttribute('aria-expanded','false');
 btn.addEventListener('click',()=>{panel.hidden=false;btn.setAttribute('aria-expanded','true');$('passport-keep').focus();});
 $('passport-keep').addEventListener('click',()=>{close();btn.focus();});
 $('passport-clear').addEventListener('click',()=>{
  let removed=false;
  try {localStorage.removeItem(key);removed=localStorage.getItem(key)===null;} catch{}
  close();show();
  dispatchEvent(new Event('history-passport-change'));
  progress.textContent=removed?'History stamps cleared. 0 of '+known.size+' History stamps collected.':'History stamps were not cleared. Browser storage is unavailable.';
  progress.tabIndex=-1;progress.focus();
 });
 addEventListener('storage',ev=>{if(ev.key===key||ev.key===null)show();});
 addEventListener('pageshow',show);
 show();
})();
