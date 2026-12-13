(() => {
 const tools=document.querySelector('[data-lc-tools]');
 if(!tools)return;
 const buttons=[...tools.querySelectorAll('[data-lc-choice]')];
 const panels=[...document.querySelectorAll('[data-lc-lens]')];
 const live=tools.querySelector('[data-lc-live]');
 const select=i=>{
  const b=buttons[i],key=b.dataset.lcChoice;
  for(const node of buttons)node.setAttribute('aria-pressed',String(node===b));
  for(const panel of panels)panel.hidden=panel.dataset.lcLens!==key;
  live.textContent=b.textContent.trim()+' · '+panels.filter(p=>!p.hidden).length+' sites shown.';
 };
 buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>select(i));
  button.addEventListener('keydown',ev=>{
   const dir=ev.key==='ArrowLeft'?-1:ev.key==='ArrowRight'?1:0;
   if(!dir)return;
   ev.preventDefault();
   const target=(i+dir+buttons.length)%buttons.length;
   select(target);buttons[target].focus();
  });
 });
 if(buttons.length){select(0);tools.hidden=false;}
})();
