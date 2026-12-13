(() => {
 const game=document.querySelector('[data-rc-game]');
 if(!game)return;
 const tiles=[...game.querySelectorAll('[data-rc-item]')];
 const bins=[...game.querySelectorAll('[data-rc-bin]')];
 const facts=new Map([...game.querySelectorAll('[data-rc-note]')].map(t=>[t.dataset.rcNote,t.content.textContent.trim()]));
 const report=game.querySelector('[data-rc-feedback]');
 const reset=game.querySelector('[data-rc-reset]');
 let active=null;
 const done=new Set();
 const name=b=>b.querySelector('[data-rc-label]').textContent.trim();
 function render(){
  for(const t of tiles){
   const key=t.dataset.rcItem,checked=done.has(key);
   t.setAttribute('aria-pressed',String(t===active));
   t.setAttribute('aria-label',name(t)+(checked?', sorted':''));
   t.dataset.sorted=String(checked);
   t.querySelector('.rc-mark').textContent=checked?'✓':'';
  }
  for(const b of bins){
   const total=tiles.filter(t=>done.has(t.dataset.rcItem)&&t.dataset.answer===b.dataset.rcBin).length;
   b.querySelector('[data-rc-bin-count]').textContent=total+' sorted';
  }
 }
 function say(msg){report.textContent=done.size+' of '+tiles.length+' clues sorted. '+msg;}
 for(const t of tiles)t.addEventListener('click',()=>{
  if(done.has(t.dataset.rcItem)){say(facts.get(t.dataset.rcItem));return;}
  active=active===t?null:t;
  render();say(active?name(active)+' selected. Choose a recipe tray.':'Selection cleared.');
 });
 for(const b of bins)b.addEventListener('click',()=>{
  if(!active){say('Choose a clue before choosing a recipe tray.');return;}
  if(b.dataset.rcBin!==active.dataset.answer){
   say('Not quite. Check both recipe cards for '+name(active).toLowerCase()+'. Your clue stays selected.');return;
  }
  const key=active.dataset.rcItem;
  done.add(key);
  active=null;
  render();say(facts.get(key)+(done.size===tiles.length?' All six clues are sorted!':' Choose another clue.'));
 });
 function clear(){active=null;done.clear();render();say('Choose a clue to get started.');}
 reset.addEventListener('click',clear);
 clear();game.hidden=false;
})();
