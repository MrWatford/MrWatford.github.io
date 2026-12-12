(() => {
 'use strict';
 const cfg=window.HISTORY_CURATOR,$=id=>document.getElementById(id),app=$('curator-stage');
 if(!cfg||!app)return;
 const status=$('curator-status'),progress=$('curator-progress'),reward=app.querySelector('.passport-claim'),draft=$('curator-draft');
 const galleries=new Map(cfg.galleries.map(g=>[g.id,{...g,items:[],choice:null,draft:'',approved:false}]));
 const objects=new Map(cfg.objects.map(o=>[o.id,o]));
 const themes=[...app.querySelectorAll('[data-gallery]')],cards=[...app.querySelectorAll('[data-object]')];
 let active=galleries.values().next().value;
 function approved(){return [...galleries.values()].filter(g=>g.approved).length;}
 function summary(){
  const list=$('curator-selected');list.replaceChildren();
  for(let i=0;i<2;i++){
   const id=active.items[i],row=document.createElement('li');
   row.className='curator-display-slot';
   if(id){
    const obj=objects.get(id),img=document.createElement('img'),name=document.createElement('strong');
    img.src='../assets/'+obj.image;img.alt='';name.textContent=obj.name;row.append(img,name);
   }else row.textContent='Display space '+(i+1)+' is empty';
   list.append(row);
  }
  for(const t of themes)t.setAttribute('aria-pressed',String(t.dataset.gallery===active.id));
  for(const c of cards){
   const id=c.dataset.object,yes=active.items.includes(id),elsewhere=[...galleries.values()].find(g=>g!==active&&g.items.includes(id));
   const btn=c.querySelector('button'), object=objects.get(id);
   btn.setAttribute('aria-pressed',String(yes));
   btn.textContent=yes?'Remove from exhibit':elsewhere?'Move to this exhibit':'Add to exhibit';
   btn.setAttribute('aria-label',btn.textContent+': '+object.name);
   c.querySelector('.curator-location').textContent=yes?'In this exhibit':elsewhere?'In: '+elsewhere.title:'On the study table';
  }
  progress.textContent=approved()+' of '+galleries.size+' exhibits approved.';
  if(approved()!==galleries.size)reward.hidden=true;
 }
 function paint(){
  $('curator-brief').textContent=active.brief;
  draft.value=active.draft;
  const opts=$('curator-options');opts.replaceChildren();
  active.choices.forEach((text,i)=>{
   const input=document.createElement('input'),label=document.createElement('label');
   input.type='radio';input.name='curator-label';input.value=String(i);input.checked=active.choice===i;
   input.addEventListener('change',()=>{active.choice=i;active.approved=false;status.textContent='';summary();});
   label.append(input,document.createTextNode(' '+text));opts.append(label);
  });
  summary();
 }
 draft.addEventListener('input',()=>{active.draft=draft.value;});
 themes.forEach(t=>t.addEventListener('click',()=>{active=galleries.get(t.dataset.gallery);status.textContent='';paint();}));
 cards.forEach(c=>c.querySelector('button').addEventListener('click',()=>{
  const id=c.dataset.object,n=objects.get(id).name;
  if(active.items.includes(id)){active.items=active.items.filter(k=>k!==id);status.textContent=n+' returned to the study table.';}
  else {
   if(active.items.length>=2){status.textContent='Both display spaces are full. Remove one object before adding another.';return;}
   const from=[...galleries.values()].find(g=>g!==active&&g.items.includes(id));
   if(from){from.items=from.items.filter(k=>k!==id);from.approved=false;}
   active.items.push(id);status.textContent=n+(from?' moved into this exhibit.':' added to this exhibit.');
  }
  active.approved=false;summary();
 }));
 $('curator-check').addEventListener('click',()=>{
  if(active.items.length!==2)status.textContent='Choose two objects for this exhibit before reviewing it.';
  else if(!active.target.every(k=>active.items.includes(k)))status.textContent='One or both objects do not fit the exhibit brief. Check the catalog notes for where the objects came from and what they were for.';
  else if(active.choice===null)status.textContent='The objects fit. Now choose an evidence-backed label.';
  else if(active.choice!==active.answer)status.textContent='The objects fit, but the label overstates what they tell us. Compare the dates, materials, and catalog notes.';
  else {
   active.approved=true;
   status.textContent='Exhibit approved. '+active.why;
   if(approved()===galleries.size)status.textContent+=' Both exhibits are ready. You can now collect the Passport stamp.';
  }
  summary();
  if(approved()===galleries.size)window.HistoryPassport?.enable(reward,'discovery-curator');
  status.focus();
 });
 $('curator-reset').addEventListener('click',()=>{
  active.items=[];active.choice=null;active.draft='';active.approved=false;paint();
  status.textContent='This exhibit was cleared. The other exhibit was kept.';status.focus();
 });
 app.hidden=false;paint();
})();
