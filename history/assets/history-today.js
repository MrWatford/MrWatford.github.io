(() => {
 const get = k=>document.querySelector('[data-th-'+k+']');
 const form=get('form');
 if(!form)return;
 // 2024 supplies all 366 possible month/day combinations, not a historical year filter.
 const anchor=2024, key=(m,d)=>String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 const count=m=>new Date(Date.UTC(anchor,m,0)).getUTCDate();
 const day=get('day'),month=get('month'),out=get('results');
 const buckets=new Map([...document.querySelectorAll('details[data-th-date]')].map(x=>[x.dataset.thDate,x.querySelector('.th-events')]));
 const nextRecord=get('next-record');
 const chicago=new Intl.DateTimeFormat('en-US',{month:'numeric',day:'numeric',timeZone:'America/Chicago'});
 const shown=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',timeZone:'UTC'});
 let selected;
 function schoolNow(){
  const bits=chicago.formatToParts(new Date());
  return ['month','day'].map(t=>Number(bits.find(p=>p.type===t).value));
 }
 function fromHash(){
  const find=location.hash.match(/^#date-(\d{2})-(\d{2})$/);
  if(!find)return null;
  const m=Number(find[1]),d=Number(find[2]);
  return m>=1&&m<=12&&d>=1&&d<=count(m)?[m,d]:null;
 }
 function rebuildDays(m,wanted){
  const options=document.createDocumentFragment();
  const max=count(m);
  for(let i=1;i<=max;i++){
   const opt=document.createElement('option');opt.textContent=String(i);opt.value=String(i);options.append(opt);
  }
  day.replaceChildren(options);day.value=String(Math.min(max,wanted));
 }
 function show(m,d,share=false){
  selected=[m,d];month.value=String(m);rebuildDays(m,d);
  const matching=buckets.get(key(m,d)),label=shown.format(new Date(Date.UTC(anchor,m-1,d)));
  get('heading').textContent=label;
  out.replaceChildren();
  if(matching){
   const records=[...matching.children].map(el=>el.cloneNode(true));
   out.append(...records);
   out.querySelectorAll('img').forEach(img=>img.loading='eager');
   get('status').textContent=label+': '+records.length+' verified '+(records.length===1?'record.':'records.');
  }else{
   get('status').textContent='No verified entry for '+label+' in this starter archive. Try another date or open one below.';
  }
  if(nextRecord){
   const next = [...buckets.keys()].find(x=>x>key(m,d)) ?? buckets.keys().next().value;
   nextRecord.hidden=!!matching || !next;
   if(next){
    nextRecord.dataset.nextKey=next;
    const [nm,nd]=next.split('-').map(Number);
    nextRecord.textContent='Next documented date: '+shown.format(new Date(Date.UTC(anchor,nm-1,nd)))+' →';
   }
  }
  if(share){
   const fragment='#date-'+key(m,d);
   // Avoid scrolling away from the date controls, and do not request access to location.
   try { history.replaceState(null,'',fragment); }
   catch { location.hash=fragment; }
  }
 }
 month.addEventListener('change',()=>rebuildDays(Number(month.value),Number(day.value)));
 form.addEventListener('submit',ev=>{ev.preventDefault();show(Number(month.value),Number(day.value),true);});
 const move=offset=>{
  const date=new Date(Date.UTC(anchor,selected[0]-1,selected[1]+offset));
  show(date.getUTCMonth()+1,date.getUTCDate(),true);
 };
 if(nextRecord)nextRecord.addEventListener('click',()=>{
  if(nextRecord.hidden || !nextRecord.dataset.nextKey)return;
  const [m,d]=nextRecord.dataset.nextKey.split('-').map(Number);
  show(m,d,true);
  get('heading').setAttribute('tabindex','-1');
  get('heading').focus({preventScroll:true});
 });
 get('prev').addEventListener('click',()=>move(-1));
 get('next').addEventListener('click',()=>move(1));
 get('today').addEventListener('click',()=>{const [m,d]=schoolNow();show(m,d,true);});
 window.addEventListener('hashchange',()=>{const [m,d]=fromHash()??schoolNow();show(m,d);});
 const [m,d]=fromHash()??schoolNow();
 show(m,d);
 get('controls').hidden=false;
})();
