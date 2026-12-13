(() => {
 const board=document.querySelector('[data-tn-game]');
 if(!board)return;
 const root=board.parentElement;
 const qs=k=>root.querySelector('[data-tn-'+k+']');
 const list=k=>[...root.querySelectorAll('[data-tn-'+k+']')];
 const west=list('west'), photo=list('photo'), goals=list('goal');
 const facts=new Map(list('fact').map(t=>[t.dataset.tnFact,t.content.textContent.trim()]));
 const labels={west:[],photo:[]};
 const match=new Set();
 let current=null;
 for(const [side,pins] of [['west',west],['photo',photo]]){
  const dest=qs(side+'-labels');
  dest.setAttribute('role','group');
  dest.setAttribute('aria-label',side==='west'?'Drawing choices':'Photo choices');
  pins.forEach(pin=>{
   const btn=document.createElement('button');
   btn.type='button';btn.className='outline tn-choice';
   btn.textContent=pin.getAttribute('aria-label');
   btn.addEventListener('click',()=>choose(side,pin));
   pin.addEventListener('click',()=>choose(side,pin));
   labels[side].push(btn);dest.append(btn);
   pin.hidden=false;
  });
  dest.hidden=false;
 }
 function say(msg){qs('feedback').textContent=match.size+' of '+west.length+' matched. '+msg;}
 function render(){
  const chosen = west.find(pin => pin.dataset.tnWest === current);
  qs("target").textContent = chosen ? "Looking for clue " + chosen.textContent + " in this photo." : match.size === west.length ? "All three features matched." : "Pick a drawing clue first.";
  qs("target").hidden = false;
  for(const [side,pins] of [['west',west],['photo',photo]]){
   pins.forEach((pin,i)=>{
    const key=side==='west'?pin.dataset.tnWest:pin.dataset.tnPhoto;
    for(const b of [pin, labels[side][i]]){
     b.dataset.matched=String(match.has(key));
     if(side==='west')b.setAttribute('aria-pressed',String(key===current));
     if(match.has(key))b.setAttribute('aria-description','Matched.');
     else b.removeAttribute('aria-description');
    }
   });
  }
  goals.forEach(g=>{
   const done=match.has(g.dataset.tnGoal);
   g.dataset.done=String(done);
   g.querySelector('span').textContent=done?'✓':'○';
   g.setAttribute('aria-label',g.textContent.slice(1).trim()+(done?', matched':', not matched'));
  });
 }
 function choose(side,pin){
  const id=side==='west'?pin.dataset.tnWest:pin.dataset.tnPhoto;
  if(side==='west'){
   if(match.has(id)){say('Already matched. '+facts.get(id));return;}
   current=id;
   render();
   say('Drawing clue '+pin.textContent+' selected. Choose its match on the photo.');
   return;
  }
  if(!current){say('Choose a numbered drawing clue first.');return;}
  if(id!==current){say('Not quite. Compare the shape and where it sits on the building. Your drawing clue is still selected.');return;}
  match.add(id);current=null;render();
  say(facts.get(id)+(match.size===west.length?' Photo hunt complete! Read what changed below.':' Choose another drawing clue.'));
 }
 qs('reset').addEventListener('click',()=>{match.clear();current=null;render();say('Start with any number on the drawing.');});
 render();qs('instructions').hidden=false;qs('results').hidden=false;
})();
