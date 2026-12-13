(() => {
 'use strict';
 const root=document.getElementById('giza-plumb-bench');if(!root)return;
 const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
 const floor=q('[data-gp-floor]'),post=q('[data-gp-post]'),reading=q('[data-gp-reading]'),status=q('[data-gp-status]');
 const lower=q('[data-gp-lower]'),raise=q('[data-gp-raise]'),check=q('[data-gp-check]'),next=q('[data-gp-next]');
 const heading=q('[data-gp-heading]'),guide=q('[data-gp-guide]');
 let step=0, f=-3,p=4;
 function render(){
  floor.setAttribute('transform','rotate('+(-f*2.4)+' 145 153)');
  post.setAttribute('transform','rotate('+p*2.4+' 248 177)');
  reading.textContent=step===0?'Course: '+(f===0?'level':f<0?'right end is low':'right end is high'):
   'Post: '+(p===0?'parallel to the hanging cord':p<0?'top leans left':'top leans right');
 }
 function begin(focus=false){
  q('[data-gp-step]').textContent='Survey check '+(step+1)+' of 2';
  heading.textContent=step===0?'Make the course level':'Make the post plumb';
  guide.textContent=step===0?'Move the right end until the top of the course lines up with the horizontal mark.':'Move the top of the post until its sides are parallel to the hanging cord.';
  lower.textContent=step===0?'Lower right end':'Move top left';raise.textContent=step===0?'Raise right end':'Move top right';
  status.textContent='';lower.disabled=raise.disabled=check.disabled=false;next.hidden=true;render();
  if(focus)heading.focus();
 }
 function adjust(by){
  if(step===0)f=Math.max(-6,Math.min(6,f+by));else p=Math.max(-6,Math.min(6,p+by));
  status.textContent='';render();
 }
 lower.addEventListener('click',()=>adjust(-1));raise.addEventListener('click',()=>adjust(1));
 check.addEventListener('click',()=>{
  const amount=step===0?f:p;
  if(amount){
   status.textContent=step===0?(f<0?'The right end is too low. Raise it.':'The right end is too high. Lower it.'):
    (p<0?'The post leans left. Move the top right.':'The post leans right. Move the top left.');
   return;
  }
  const g=q('[data-gp-goal="'+step+'"]');g.dataset.done='true';g.textContent=step===0?'✓ Course level':'✓ Post plumb';
  status.textContent=step===0?'The course is horizontal.':'Survey complete. The course is level and the post is vertical.';
  lower.disabled=raise.disabled=check.disabled=true;next.hidden=false;next.textContent=step===0?'Try the post →':'Replay the survey';next.focus();
 });
 next.addEventListener('click',()=>{
  step=1-step;
  if(!step){f=-3;p=4;qa('[data-gp-goal]').forEach((g,i)=>{delete g.dataset.done;g.textContent=i?'Plumb the post':'Level the stone course';});}
  begin(true);
 });
 begin();q('[data-gp-play]').hidden=false;
})();
