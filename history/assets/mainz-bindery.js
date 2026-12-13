(() => {
 'use strict';
 const root=document.querySelector('#mainz-bindery');
 if(!root)return;
 const q=s=>root.querySelector(s), qa=s=>[...root.querySelectorAll(s)];
 // Each view is face up, top edge upright. The inside is viewed after a left-to-right flip.
 const rounds=[
  {label:'Round 1 · Make a four-page booklet',sheets:['Practice sheet'],orderedSlots:[1,2,3,0],tiles:[3,1,4,2],
   hint:'The front page belongs on the right of the outside face. The last page shares that face on the left.'},
  {label:'Round 2 · Make an eight-page booklet',sheets:['Outer sheet','Inner sheet'],orderedSlots:[1,2,5,6,7,4,3,0],tiles:[5,2,8,4,1,7,3,6],
   hint:'Put the first and last pages on the outer sheet. The two middle pages face one another on the inside of the inner sheet.'}
 ];
 const sheets=q('[data-mb-sheets]'), tray=q('[data-mb-tiles]'), status=q('[data-mb-status]'), proof=q('[data-mb-proof]'), order=q('[data-mb-order]'), next=q('[data-mb-next]');
 const fold=q('[data-mb-fold]'), clear=q('[data-mb-clear]'), meter=q('#mb-count');
 let round=0, selection=0, positions=[], solved=false;
 const btn=(label,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;return b;};
 function update(){
  for(const el of qa('[data-page-tile]')){
   const n=+el.dataset.pageTile;
   el.setAttribute('aria-pressed',String(n===selection));
   el.setAttribute('aria-label','Page '+n+(positions.includes(n)?', placed':''));
   el.dataset.placed=String(positions.includes(n));el.disabled=solved;
  }
  for(const el of qa('[data-mb-slot]')){
   const val=positions[+el.dataset.mbSlot];
   el.textContent=val?'Page '+val:'Place page';
   el.dataset.filled=String(Boolean(val));
   el.setAttribute('aria-label',el.dataset.place+': '+el.textContent);el.disabled=solved;
  }
  q('[data-mb-pick]').textContent=selection?'Page '+selection+' selected. Pick a space.':'Pick a page tile.';
 }
 function makeRound(){
  const data=rounds[round];
  selection=0;positions=Array(data.tiles.length).fill(0);solved=false;
  q('[data-mb-title]').textContent=data.label;q('[data-mb-hint]').textContent=data.hint;
  sheets.replaceChildren();tray.replaceChildren();proof.hidden=true;next.hidden=true;fold.disabled=false;
  clear.textContent='Clear this round';status.textContent='';
  data.sheets.forEach((label,i)=>{
   const section=document.createElement('section');section.className='mb-sheet';
   const title=document.createElement('h4');title.textContent=label;section.append(title);
   ['Outside face','Inside face'].forEach((face,f)=>{
    const group=document.createElement('div');group.className='mb-face';
    const tag=document.createElement('p');tag.textContent=face;group.append(tag);
    const slots=document.createElement('div');slots.className='mb-pair';
    ['Left','Right'].forEach((side,j)=>{
     const idx=i*4+f*2+j;
     const b=btn('Place page','mb-slot');b.dataset.mbSlot=idx;b.dataset.place=label+', '+face.toLowerCase()+', '+side.toLowerCase();
     b.addEventListener('click',()=>{
      if(!selection){
       if(positions[idx]){status.textContent='Removed page '+positions[idx]+'.';positions[idx]=0;proof.hidden=true;update();}
       else status.textContent='Pick a numbered page tile first.';
       return;
      }
      const old=positions.indexOf(selection);
      if(old>=0)positions[old]=0;
      positions[idx]=selection;selection=0;proof.hidden=true;status.textContent='';update();
     });slots.append(b);
    });group.append(slots);section.append(group);
   });sheets.append(section);
  });
  data.tiles.forEach(n=>{
   const b=btn(n,'mb-tile');b.dataset.pageTile=n;
   b.addEventListener('click',()=>{selection=selection===n?0:n;status.textContent='';update();});
   tray.append(b);
  });update();
 }
 fold.addEventListener('click',()=>{
  if(positions.includes(0)){status.textContent='Fill every page space before you test the fold.';return;}
  const read=rounds[round].orderedSlots.map(i=>positions[i]);
  const wrong=read.findIndex((n,i)=>n!==i+1);
  order.replaceChildren(...read.map((n,i)=>{const li=document.createElement('li');li.textContent=''+n;if(i===wrong){li.dataset.wrong='true';li.setAttribute('aria-label','Page '+n+', first out of order');}return li;}));
  proof.hidden=false;
  if(wrong>=0){status.textContent='Page '+read[wrong]+' appears where page '+(wrong+1)+' should be. Move a tile and fold again.';return;}
  solved=true;meter.value=round+1;const goal=q('[data-mb-goal="'+round+'"]');goal.dataset.done='true';goal.textContent='✓ '+(round===0?'Fold one sheet':'Nest two sheets');
  fold.disabled=true;next.hidden=false;next.textContent=round===0?'Try two sheets →':'Replay the bench';
  clear.disabled=true;update();
  status.textContent=round===0?'Correct. One fold gives two leaves and four readable pages.':'Bindery complete. The two folded sheets read from page 1 to page 8.';
  next.focus();
 });
 clear.addEventListener('click',()=>{makeRound();clear.focus();});
 next.addEventListener('click',()=>{
  if(round===0)round=1;
  else{round=0;meter.value=0;qa('[data-mb-goal]').forEach((x,i)=>{delete x.dataset.done;x.textContent=i?'Nest two sheets':'Fold one sheet';});}
  clear.disabled=false;makeRound();tray.querySelector('button').focus();
 });
 makeRound();q('[data-mb-play]').hidden=false;
})();
