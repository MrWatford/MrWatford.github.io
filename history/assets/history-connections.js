(() => {
 const cases=[...document.querySelectorAll('[data-cn-case]')];
 const status=document.querySelector('[data-cn-status]');
 if(!cases.length||!status)return;
 const count=status.querySelector('[data-cn-total]');
 const at=(row,k)=>row.querySelector('[data-cn-'+k+']');
 const confirmed=new Set();
 const say=()=>{
  count.textContent=confirmed.size+' of '+cases.length+' connections confirmed.'+(confirmed.size===cases.length?' Evidence wall complete.':'');
 };
 function show(row,index){
  const active=confirmed.has(row.dataset.cnCase);
  row.dataset.confirmed=String(active);
  at(row,'badge').textContent=active?'✓':index+1;
  if(!active)at(row,'thread').textContent='• • •';
  at(row,'play').hidden=false;
  for(const b of row.querySelectorAll('[data-cn-choice]'))b.setAttribute('aria-disabled',String(active));
 }
 cases.forEach((row,index)=>{
  show(row,index);
  const reply=at(row,'response');
  for(const b of row.querySelectorAll('[data-cn-choice]')){
   b.addEventListener('click',()=>{
    if(confirmed.has(row.dataset.cnCase))return;
    if(b.dataset.cnChoice!==row.dataset.cnAnswer){
     reply.textContent='Not quite. '+at(row,'hint').content.textContent.trim();
     return;
    }
    confirmed.add(row.dataset.cnCase);
    show(row,index);
    at(row,'thread').textContent=b.textContent.trim();
    reply.textContent='Connection confirmed. '+at(row,'explain').content.textContent.trim();
    say();
   });
  }
 });
 status.querySelector('[data-cn-reset]').addEventListener('click',()=>{
  confirmed.clear();
  cases.forEach((row,index)=>{at(row,'response').textContent='';show(row,index);});
  say();
 });
 status.hidden=false;say();
})();
