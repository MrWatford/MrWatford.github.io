(() => {
 'use strict';
 const cfg=window.HISTORY_DIG, $=id=>document.getElementById(id), app=$('dig-interactive');
 if(!cfg||!app)return;
 const finds=new Map(cfg.finds.map(f=>[f.id,{...f,stage:0}]));
 const cells=[...app.querySelectorAll('[data-unit]')],tools=[...app.querySelectorAll('[data-tool]')],form=$('dig-catalog'),status=$('dig-status'),book=$('dig-records'),fieldset=$('dig-debrief'),reward=app.querySelector('.passport-claim');
 const steps=['survey','brush','record','inspect'];
 const labels=['Unsurveyed','Surveyed','Exposed in model','Context recorded','Ready to catalog','Filed'];
 let chosen=null;
 function draw(){
  const n=[...finds.values()].filter(f=>f.stage===5).length;
  for(const c of cells){
   const f=finds.get(c.dataset.unit), lower=f.id.endsWith('lower'),unlocked=!lower||finds.get(f.id.replace('lower','upper')).stage===5;
   c.dataset.ready=String(unlocked);c.setAttribute('aria-pressed',String(chosen?.id===f.id));
   c.querySelector('[data-cell-state]').textContent=unlocked?labels[f.stage]:'File the upper layer first';
  }
  tools.forEach(b=>{
   b.disabled=!chosen||chosen.stage===5;
   b.classList.toggle('dig-next',!!chosen&&steps[chosen.stage]===b.dataset.tool);
  });
  $('dig-count').textContent=n+' of '+finds.size+' records filed.';
  $('dig-log-empty').hidden=n>0;
  fieldset.hidden=n!==finds.size;
  $('dig-locus').textContent=chosen?chosen.unit+' · '+chosen.layer+' · '+chosen.depth:'Field tray';
  $('dig-title').textContent=chosen?'Work square '+chosen.unit:'Choose a square';
  $('dig-inspection').hidden=!chosen||chosen.stage<2;
  if(chosen){
   app.querySelectorAll('[data-shape]').forEach(g=>g.toggleAttribute('hidden',g.dataset.shape!==chosen.art));
   $('dig-clue').textContent=chosen.clue;
  }
  form.hidden=!chosen||chosen.stage!==4;
 }
 function select(id){
  const f=finds.get(id);
  if(id.endsWith('lower')&&finds.get(id.replace('lower','upper')).stage!==5){
   status.textContent='File the upper layer in square '+f.unit+' before opening the lower layer.';
   return;
  }
  chosen=f;form.reset();draw();
  status.textContent=f.stage===5?'This record is already in your field notebook.':'Selected '+f.unit+', '+f.layer.toLowerCase()+'. Next: '+({survey:'survey the square',brush:'brush the model',record:'record the find in place',inspect:'inspect dry'}[steps[f.stage]]||'file the catalog record')+'.';
 }
 function perform(t){
  if(!chosen||chosen.stage>=4){status.textContent=chosen?.stage===4?'Choose a description and handling decision in the catalog.':'Choose an unfiled square first.';return;}
  const now=chosen.stage;
  if(t!==steps[now]){
   status.textContent=['Survey the square before touching the soil model.','Brush the model to reveal the simulated find.','Record its square, depth and layer before inspecting it.','Inspect it dry before making a catalog decision.'][now];
   return;
  }
  chosen.stage++;draw();
  status.textContent=[
    'Survey complete. You know the square and soil layer. Now brush the model.',
    'Find exposed. Record its position before deciding how to handle it.',
    'Context recorded: '+chosen.unit+', '+chosen.layer+', '+chosen.depth+'. Inspect the replica dry.',
    'Inspect the material and choose how to handle it. Not all finds should be lifted or washed.'
  ][now];
  if(chosen.stage===4)$('dig-material').focus({preventScroll:true});
 }
 function catalog(f){
  const row=document.createElement('li'), t=document.createElement('h4'), context=document.createElement('p'), decision=document.createElement('p');
  t.textContent=cfg.materials[f.art];context.textContent=f.unit+' · '+f.layer+' · '+f.depth;
  decision.textContent=f.lesson+' '+(f.handling==='leave'?'Left in place and recorded.':'Cataloged as a loose training replica.');
  row.append(t,context,decision);book.append(row);
 }
 cells.forEach(c=>c.addEventListener('click',()=>select(c.dataset.unit)));
 tools.forEach(b=>b.addEventListener('click',()=>perform(b.dataset.tool)));
 form.addEventListener('submit',ev=>{
  ev.preventDefault();if(chosen?.stage!==4)return;
  const mat=$('dig-material'),hand=$('dig-handling');
  if(mat.value!==chosen.art){status.textContent='Look at the description beside the illustration again. Pick the material that best fits those observations.';mat.focus();return;}
  if(hand.value!==chosen.handling){status.textContent=hand.value==='wash'?'Don’t wash an unidentified find. Recheck the handling choice.':'Decide whether this is a loose replica or a feature that belongs in place.';hand.focus();return;}
  chosen.stage=5;catalog(chosen);form.reset();draw();
  status.textContent='Record filed for '+chosen.unit+'. '+chosen.lesson;
  if(!fieldset.hidden)fieldset.querySelector('input').focus({preventScroll:true});
  else cells.find(c=>c.dataset.unit===chosen.id).focus({preventScroll:true});
 });
 $('dig-check').addEventListener('click',()=>{
  if(fieldset.hidden)return;
  const val=fieldset.querySelector('input:checked')?.value, out=$('dig-conclusion-status');
  if(!val){out.textContent='Choose an interpretation first.';return;}
  if(val!=='one'){out.textContent='Look again: a layer can tell us about order, but not the exact age of every object.';return;}
  out.textContent='Fieldwork complete. '+cfg.interpretation;
  window.HistoryPassport?.enable(reward,'discovery-dig');
 });
 $('dig-reset').addEventListener('click',()=>{
  finds.forEach(f=>f.stage=0);chosen=null;form.reset();reward.hidden=true;
  book.replaceChildren();fieldset.querySelectorAll('input').forEach(i=>i.checked=false);
  $('dig-conclusion-status').textContent='';draw();status.textContent='Training grid cleared. Choose an upper square to start again.';
  cells[0].focus();
 });
 app.hidden=false;draw();
})();
