(() => {
 'use strict';
 const root=document.getElementById('pompeii-waterworks');
 if(!root)return;
 const q=s=>root.querySelector(s), board=q('[data-pw-board]'), status=q('[data-pw-status]');
 const labels=['north','east','south','west'], delta=[[0,-1],[1,0],[0,1],[-1,0]];
 // Masks on a 5×3 board: N=1, E=2, S=4, W=8.
 const pieces={0:['Tower',2],1:['Upper straight',5],2:['Junction',11],3:['North elbow',3],8:['Fountain elbow',6],9:['Fountain',8],7:['Lower straight',10],12:['Bath elbow',12],13:['Bath straight',5],14:['Baths',8]};
 const endpoints={0:'Tower',9:'Fountain',14:'Baths'}, nodes=new Map();
 let masks, initialized;
 function update(){
  for(const [i,el] of nodes){
   const title=pieces[i][0];
   if(!endpoints[i]){
    el.setAttribute('aria-label',title+': '+labels.filter((_,d)=>masks[i]&(1<<d)).join(' and '));
    for(let d=0;d<4;d++)el.querySelector('.pw-arm-'+d).hidden=!(masks[i]&(1<<d));
   }
  }
 }
 function feedback(){
  const seen=new Set([0]), queue=[0], spills=new Set();
  while(queue.length){
   const here=queue.shift(), col=here%5, row=Math.floor(here/5);
   delta.forEach(([x,y],d)=>{
    if(!(masks[here]&(1<<d)))return;
    const c=col+x,r=row+y,next=r*5+c;
    if(c<0||c>=5||r<0||r>=3||!(masks[next]&(1<<((d+2)%4)))){spills.add(here);return;}
    if(!seen.has(next)){seen.add(next);queue.push(next);}
   });
  }
  for(const [i,el] of nodes){
   el.classList.toggle('pw-wet',seen.has(i)); el.classList.toggle('pw-spill',spills.has(i));
  }
  const n=Number(seen.has(9))+Number(seen.has(14));
  for(const [i,key,text] of [[9,'fountain','Supply the street fountain'],[14,'baths','Supply the public baths']]){
   const el=q('[data-pw-goal="'+key+'"]');el.dataset.done=String(seen.has(i));el.textContent=(seen.has(i)?'✓ ':'')+text;
  }
  return {n,spills:[...spills].map(i=>pieces[i][0])};
 }
 function clearChecks(){
  for(const el of nodes.values())el.classList.remove('pw-wet','pw-spill');
  q('[data-pw-goal="fountain"]').textContent='Supply the street fountain';q('[data-pw-goal="baths"]').textContent='Supply the public baths';
  root.querySelectorAll('[data-pw-goal]').forEach(el=>el.dataset.done='false');
 }
 for(let i=0;i<15;i++){
  const el=document.createElement(pieces[i]&&!endpoints[i]?'button':'div');
  el.className='pw-cell';
  if(pieces[i]){
   nodes.set(i,el);el.dataset.pwPart=i;
   if(endpoints[i]){
    el.classList.add('pw-end');el.textContent=endpoints[i];
   }else{
    el.type='button';el.classList.add('pw-pipe');
    for(let d=0;d<4;d++){
     const arm=document.createElement('span');arm.className='pw-arm pw-arm-'+d;arm.setAttribute('aria-hidden','true');el.append(arm);
    }
    const collar=document.createElement('span');collar.className='pw-collar';collar.setAttribute('aria-hidden','true');el.append(collar);
    el.addEventListener('click',()=>{
     masks[i]=((masks[i]<<1)|(masks[i]>>>3))&15;
     update();if(initialized){clearChecks();status.textContent='Pipe turned. Test the new layout.';initialized=false;}
    });
   }
  }else el.setAttribute('aria-hidden','true');
  board.append(el);
 }
 function reset(){
  masks=Object.fromEntries(Object.entries(pieces).map(([i,[,mask]])=>[i,mask]));
  clearChecks();initialized=false;update();status.textContent='No flow test yet.';
 }
 q('[data-pw-test]').addEventListener('click',()=>{
  const {n,spills}=feedback();initialized=true;
  status.textContent=n===2&&!spills.length?'Challenge complete. The fountain and baths are both receiving water.':
   n+' of 2 sites supplied. '+(spills.length?'Open pipe ends: '+spills.join(', ')+'. Orange marks show their locations.':'Check the junction and both branches.');
 });
 q('[data-pw-reset]').addEventListener('click',reset);
 reset();q('[data-pw-play]').hidden=false;
})();
