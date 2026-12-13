(() => {
 'use strict';
 const root=document.getElementById('constantinople-mosaic');if(!root)return;
 const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
 const tiles={g:['Gold','✦'],b:['Blue','●'],r:['Red','◆'],v:['Green','▰']};
 const rounds=[
  {title:'Vine panel',axis:'vertical', guide:'Mirror left and right. Match the tile in the same row on the opposite side of the center stripe.', pattern:'ggvgg gvgvg grvrg gvgvg bgggb'.replaceAll(' ',''), gaps:[3,8,9,13,19,24]},
  {title:'Rosette panel',axis:'horizontal',guide:'Mirror top and bottom. Match the tile in the same column on the opposite side of the center stripe.',pattern:'gbrbg bvrvb rrgrr bvrvb gbrbg'.replaceAll(' ',''),gaps:[15,17,19,20,21,23,24]}
 ];
 const panel=q('[data-cs-tiling]'),palette=q('[data-cs-palette]'),status=q('[data-cs-feedback]'),next=q('[data-cs-next]'),check=q('[data-cs-check]'),reset=q('[data-cs-reset]');
 let step=0, color='', filled={}, won=false, squares=new Map();
 const makeButton=(text)=>{const b=document.createElement('button');b.textContent=text;b.type='button';return b;};
 for(const [key,[name,glyph]] of Object.entries(tiles)){
  const b=makeButton(glyph+' '+name);b.dataset.csTile=key;
  b.addEventListener('click',()=>{color=key;status.textContent=name+' selected. Choose a gap.';draw();});palette.append(b);
 }
 function draw(){
  for(const b of palette.children){b.setAttribute('aria-pressed',String(b.dataset.csTile===color));b.disabled=won;}
  rounds[step].pattern.split('').forEach((v,i)=>{
   const el=squares.get(i),gap=el.tagName==='BUTTON';
   const val=gap?filled[i]:v;
   el.dataset.tone=val||'empty';el.textContent=val?tiles[val][1]:'＋';
   el.setAttribute('aria-label','Row '+(Math.floor(i/5)+1)+', column '+(i%5+1)+': '+(val?tiles[val][0]+(gap?', editable':' tile'):'empty, editable'));
   if(gap)el.disabled=won;
  });
 }
 function begin(focus){
  const r=rounds[step];filled={};color='';won=false;squares=new Map();panel.replaceChildren();panel.dataset.axis=r.axis;
  q('[data-cs-title]').textContent=r.title;q('[data-cs-guide]').textContent=r.guide;
  r.pattern.split('').forEach((_,i)=>{
   const gap=r.gaps.includes(i),el=gap?makeButton('＋'):document.createElement('span');
   el.className='cs-tessera';el.dataset.csIndex=i;
   if(!gap)el.setAttribute('role','img');
   if(gap){
    el.dataset.csGap='';
    el.addEventListener('click',()=>{
     if(!color){status.textContent='Pick a tile from the tray first.';return;}
     filled[i]=color;el.removeAttribute('data-wrong');status.textContent='';draw();
    });
   }
   squares.set(i,el);panel.append(el);
  });
  status.textContent='';next.hidden=true;check.disabled=false;reset.disabled=false;draw();
  if(focus)q('[data-cs-title]').focus();
 }
 check.addEventListener('click',()=>{
  const round=rounds[step];
  qa('[data-wrong]').forEach(el=>el.removeAttribute('data-wrong'));
  if(round.gaps.some(i=>!filled[i])){status.textContent='Fill all the gaps before checking the pattern.';return;}
  const wrong=round.gaps.filter(i=>filled[i]!==round.pattern[i]);
  if(wrong.length){
   for(const i of wrong)squares.get(i).dataset.wrong='true';
   const i=wrong[0];status.textContent=wrong.length+' mismatched '+(wrong.length===1?'tile':'tiles')+'. Start at row '+(Math.floor(i/5)+1)+', column '+(i%5+1)+'. Compare it to its mirror tile.';return;
  }
  won=true;check.disabled=true;reset.disabled=true;
  const goal=q('[data-cs-goal="'+step+'"]');goal.dataset.done='true';goal.textContent='✓ '+(step===0?'Vine panel complete':'Rosette panel complete');
  status.textContent=step===0?'The vine panel matches on both sides.':'Studio complete. Both mosaic panels are finished.';
  next.hidden=false;next.textContent=step===0?'Try the rosette →':'Replay the studio';draw();next.focus();
 });
 reset.addEventListener('click',()=>{begin(false);status.textContent='The panel is clear.';});
 next.addEventListener('click',()=>{
  step=1-step;
  if(!step)qa('[data-cs-goal]').forEach((el,i)=>{delete el.dataset.done;el.textContent=i?'Complete the rosette panel':'Complete the vine panel';});
  begin(true);
 });
 begin(false);q('[data-cs-play]').hidden=false;
})();
