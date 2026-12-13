(() => {
 const at=k=>document.querySelector('[data-hd-'+k+']');
 const stage=at('stage');
 if(!stage)return;
 const cards=[...document.querySelectorAll('[data-hd-id]')];
 if(!cards.length)return;
 const display=at('display');
 const recorded=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'numeric',day:'numeric'});
 const short=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'long',day:'numeric'});
 let index,dateKey,browsing=false;
 const wrapped=n=>(n%cards.length+cards.length)%cards.length;
 function day(now){
  const values=Object.fromEntries(recorded.formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
  return Math.floor(Date.UTC(values.year,values.month-1,values.day)/86400000);
 }
 function show(i,label){
  index=wrapped(i);
  const card=cards[index].querySelector('.hd-card').cloneNode(true);
  const img=card.querySelector('img');img.loading='eager';
  display.replaceChildren(card);
  at('heading').textContent=browsing?'From the fact collection':'Today’s feature';
  at('status').textContent=label+' · '+card.querySelector('h3').textContent;
 }
 function showToday(){
  const now=new Date();
  browsing=false;dateKey=day(now);
  show(dateKey,short.format(now)+' · Alabama time');
 }
 function navigate(delta){
  browsing=true;
  const i=wrapped(index+delta);
  show(i,'Fact '+(i+1)+' of '+cards.length);
 }
 function refresh(){
  if(!browsing && day(new Date())!==dateKey)showToday();
 }
 at('next').addEventListener('click',()=>navigate(1));
 at('prev').addEventListener('click',()=>navigate(-1));
 at('today').addEventListener('click',showToday);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 window.addEventListener('pageshow',refresh);
 setInterval(refresh,30000);
 showToday();
 stage.hidden=false;
})();
