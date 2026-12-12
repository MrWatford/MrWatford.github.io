(() => {
 const $=id=>document.getElementById(id), data=window.CLOSE_LOOK, work=$('close-look-work');
 if(!work||!data||!Array.isArray(data.clues)||data.clues.length!==4||data.objects.length!==4)return;
 const opts=$('close-look-options'), heading=$('close-look-q'), status=$('close-look-result'), detail=$('close-look-image');
 const progress=$('close-look-progress'), zoom=$('close-look-enlarge'), zoomLabel=$('close-look-zoom-label');
 const next=$('close-look-next'), reset=$('close-look-reset'), hint=$('close-look-hint'), exhibit=$('close-look-exhibit');
 let step=0,solved=false;
 function zoomed(value){
  zoom.setAttribute('aria-pressed',String(value));
  zoom.classList.toggle('is-zoomed',value);
  zoomLabel.textContent=value?'Reduce detail':'Enlarge detail';
 }
 function say(text, kind='note'){status.textContent=text;status.dataset.kind=kind;}
 function show(focus=false){
  opts.replaceChildren();solved=false;next.hidden=true;exhibit.hidden=true;zoomed(false);say('');
  const done=step===data.clues.length, clue=data.clues[step];
  progress.textContent=done?'Case complete · 4 of 4':'Detail '+(step+1)+' of '+data.clues.length;
  heading.textContent=done?'You matched all four objects':'Which object is this?';
  hint.hidden=done;reset.hidden=step===0;zoom.closest("figure").hidden=done;work.classList.toggle("is-complete",done);
  if(done)say('A photo can show a texture or shape. An exhibit label can tell you more about what it meant or how it was used.');
  else{
   detail.src=clue.file;detail.alt=clue.alt;
   const order=[[2,0,1,3],[1,3,2,0],[0,3,1,2],[1,0,3,2]][step].map(i=>data.objects[i]);
   for(const obj of order){
    const b=document.createElement('button'),img=document.createElement('img'),text=document.createElement('span');
    b.type='button';b.className='close-look-option';img.src=obj.file;img.alt='';img.width=180;img.height=140;text.textContent=obj.name;
    b.append(img,text);
    b.addEventListener('click',()=>{
     if(solved)return;
     if(obj.id!==clue.id){say('Not quite. Compare the close-up with the material and shapes in the full photos, or ask for a hint.','retry');return;}
     solved=true; b.dataset.correct='true';
     opts.querySelectorAll('button').forEach(x=>x.setAttribute('aria-disabled','true'));
     say('Correct. '+clue.fact,'correct');
     exhibit.href=obj.url;exhibit.hidden=false;next.hidden=false;next.textContent=step===data.clues.length-1?'Finish the case →':'Next detail →';
    });
    opts.append(b);
   }
  }
  if(focus)heading.focus();
 }
 zoom.addEventListener('click',()=>zoomed(zoom.getAttribute('aria-pressed')!=='true'));
 hint.addEventListener('click',()=>{if(!solved&&data.clues[step])say(data.clues[step].hint,'hint');});
 next.addEventListener('click',()=>{if(solved){step++;show(true);}});
 reset.addEventListener('click',()=>{step=0;show(true);});
 work.hidden=false;$('close-look-paper').hidden=true;show();
})();
