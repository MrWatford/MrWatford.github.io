(() => {
 const lab=document.querySelector('[data-ho-game]');
 if(!lab)return;
 const at=id=>lab.querySelector('[data-ho-'+id+']');
 const modes=[...lab.querySelectorAll('[data-ho-mode]')];
 const goals=[...lab.querySelectorAll('[data-ho-goal]')];
 const expose=at('expose'),extra=at('extra'),tray=at('tray');
 const subjects=['Studio window','Vase on the sill','Workshop clock'];
 const icons=[
  '<path d="M15 10h34v34H15zM32 10v34M15 27h34"/><path d="m19 24 9-10m9 9 8-9" opacity=".55"/>',
  '<path d="M25 23h14l-1 6q12 13 1 17H25q-11-4 1-17zM31 22V12m0 7-9-5m11 4 9-7M15 47h34"/>',
  '<circle cx="32" cy="28" r="17"/><path d="M32 17v11l7 4M32 12v3m0 26v3m14-16h3m-34 0h3"/>'
 ];
 const names={plate:'Silvered plate',paper:'Paper negative',roll:'Roll film'};
 const notes={
  plate:'Make a direct image on silver-plated copper. The plate is itself the finished image, not a negative for printing copies.',
  paper:'Expose one paper negative, then make three positive prints. Each print shows the same studio window.',
  roll:'Expose the current frame, wind to fresh film, and repeat. The sample shows a new subject at each position.'
 };
 let mode,plate,negative,prints,roll,frame,done;
 const button=(el,label,enabled)=>{el.textContent=label;el.setAttribute('aria-disabled',String(!enabled));};
 const ok=el=>el.getAttribute('aria-disabled')==='false';
 function tile(kind,title,subject,detail){
  const li=document.createElement('li');
  li.className='ho-piece';
  li.dataset.medium=kind;
  const figure=document.createElement('span');
  figure.className='ho-picture';
  if (subject!==null) figure.innerHTML='<svg viewBox="0 0 64 55" width="64" height="55" aria-hidden="true">'+icons[subject]+'</svg>';
  const text=document.createElement('strong');
  text.textContent=title;
  const label=document.createElement('small');
  label.textContent=detail;
  li.append(figure,text,label);
  tray.append(li);
 }
 function render(){
  modes.forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.hoMode)));
  goals.forEach(g=>{
   const complete=done.has(g.dataset.hoGoal);
   g.dataset.complete=String(complete);
   g.querySelector('span').textContent=complete?'✓':'○';
   g.setAttribute('aria-label',g.textContent.slice(1).trim()+(complete?', complete':', not complete'));
  });
  at('title').textContent=names[mode];
  at('note').textContent=notes[mode];
  extra.hidden=mode==='plate';
  tray.replaceChildren();
  if(mode==='plate'){
   tile('plate','Silvered plate',plate?0:null,plate?'Direct image':'Unexposed');
   button(expose,'Expose plate',!plate);
  } else if(mode==='paper'){
   tile('negative','Paper negative',negative?0:null,negative?'Ready to print':'Unexposed');
   for(let i=1;i<=3;i++)tile('print','Print '+i,i<=prints?0:null,i<=prints?'Same window':'Empty tray');
   button(expose,'Expose negative',!negative);
   button(extra,'Make a print',negative && prints<3);
  } else {
   roll.forEach((made,i)=>tile('roll','Frame '+(i+1),made?i:null,made?subjects[i]:i===frame?'Ready to expose':'Unexposed'));
   button(expose,'Expose frame '+(frame+1),!roll[frame]);
   button(extra,'Wind to next frame',roll[frame] && frame<2);
  }
 }
 function say(msg){at('status').textContent=done.size+' of 3 jobs complete. '+msg;}
 modes.forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.hoMode; render(); say(names[mode]+' selected.');}));
 expose.addEventListener('click',()=>{
  if(!ok(expose))return;
  if(mode==='plate'){plate=true;say('The image is on the plate. Check the studio job.');}
  if(mode==='paper'){negative=true;say('The paper negative is ready. Make positive prints from it.');}
  if(mode==='roll'){roll[frame]=true;say('Recorded '+subjects[frame].toLowerCase()+'. '+(frame<2?'Wind to a fresh frame.':'Check the studio job.'));}
  render();
 });
 extra.addEventListener('click',()=>{
  if(extra.hidden||!ok(extra))return;
  if(mode==='paper'){prints++;say('Print '+prints+' shows the same studio window.');}
  else{frame++;say('Frame '+(frame+1)+' is ready for '+subjects[frame].toLowerCase()+'.');}
  render();
 });
 at('check').addEventListener('click',()=>{
  const finish=mode==='plate'?plate:mode==='paper'?prints===3:roll.every(Boolean);
  if(!finish){say(mode==='plate'?'Expose the plate first.':mode==='paper'?'Expose the negative and make three prints.':'Expose all three frames. Wind between pictures.');return;}
  done.add(mode);
  render();
  say(done.size===3?'Workshop complete! You made one direct image, three copies of one image, and three different photographs.':'Job checked. Try another medium when you’re ready.');
 });
 function reset(){mode='plate';plate=negative=false;prints=0;roll=[false,false,false];frame=0;done=new Set();render();say('Start with the silvered plate or try another medium.');}
 at('reset').addEventListener('click',reset);
 reset();
 lab.hidden=false;
})();
