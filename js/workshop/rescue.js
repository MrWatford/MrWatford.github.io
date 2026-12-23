/* Science Fair Workshop | Project Rescue Station. Original project records remain canonical. */
(function(){
"use strict";
const GENERAL = [
 {symptom:"My prediction was wrong",check:"Check whether the original procedure was followed and the measurements are correctly labeled.",recovery:"A contradicted prediction is not a failed project. Compare actual observations with the prediction; report evidence and limits. Do not redo a valid trial just to get the result you wanted."},
 {symptom:"My results don’t form a clear pattern",check:"Compare repeated trials, measurement units, labels, and any documented deviations.",recovery:"Natural variation or measurement uncertainty may hide a pattern. Keep all valid readings, consider ranges and repeated trials, and describe what is unclear. Ask the teacher before a substantial change."},
 {symptom:"A tool broke or a material is unavailable",check:"Stop using broken equipment. Compare your materials with the approved list.",recovery:"Check for a matching replacement with the teacher, especially if its size, strength, concentration, or measuring precision matters. Record any change and decide with the teacher whether fair comparison requires a matched restart."},
 {symptom:"I am running out of time",check:"Compare the project’s documented active time and waiting time with the official roadmap.",recovery:"Schedule the remaining required observations with a buffer for safe cleanup or drying. Never rush a safety step, shorten an observation without permission, fabricate data, or assume an extension. Ask your teacher about substantial changes or deadline concerns."},
 {symptom:"I think something is unsafe",check:"Stop. Do not touch, operate, open, repair, or investigate the unsafe item yourself.",recovery:"Step away and tell your teacher or supervising adult. Follow the original safety instructions and only restart when the adult decides it is safe."}
];
const OBS=[["mismatch","A part of the setup or method was different"],["same","Everything I can safely check matches"],["unsure","I am not sure what happened"],["unsafe","Something may be unsafe"]];
const chosen=(id)=>window.RESCUE_SCENARIOS[id]||[];
const scenarioList=(id)=>[...chosen(id),...GENERAL];
const isIndex=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
function validateState(s,p){
 if(!s||typeof s!=="object"||Array.isArray(s))return false;
 const n=scenarioList(p.id).length;
 return (s.issue==null||isIndex(s.issue,n)) &&
 (s.stage==null||[0,1,2,3].includes(s.stage)) &&
 (s.mode==null||["guided","quick"].includes(s.mode)) &&
 (s.observation==null||OBS.some(o=>o[0]===s.observation)) &&
 (s.notes==null||typeof s.notes==="string"&&s.notes.length<=4000) &&
 (s.checked==null||typeof s.checked==="boolean");
}
function badge(type){const shapes={
 search:'<circle cx="12" cy="12" r="7"/><path d="m17 17 6 6"/>',
 check:'<rect x="5" y="3" width="15" height="19" rx="2"/><path d="M9 9l2 2 5-5m-7 9h7m-7 3h7"/>',
 note:'<path d="M5 4h12l4 4v13H5zM17 4v5h4M9 12h8m-8 4h8"/>',
 lamp:'<path d="M8 15c-2-2-3-4-3-7a7 7 0 0 1 14 0c0 3-2 5-4 7l-1 3h-5zM9 21h5M2 2l2 2m16 0 2-2"/>'};
 return '<svg class="rescue-icon" width="28" height="28" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[type]||shapes.check)+'</svg>';
}
function sketch(){
 return `<svg class="rescue-sketch" width="250" height="154" viewBox="0 0 250 154" role="img" aria-label="Illustrated science logbook, ruler, magnifying glass and pencil on a workbench">
 <defs><pattern id="rs-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#98b6a4" stroke-width=".6" opacity=".6"/></pattern></defs>
 <rect x="8" y="16" width="234" height="126" rx="16" fill="#ded0ae" stroke="#9d7950"/>
 <path d="M13 34h224M13 108h224M13 70h224" stroke="#ae8a64" opacity=".5"/>
 <g transform="rotate(-5 88 76)"><rect x="30" y="29" width="110" height="102" rx="6" fill="#526958" opacity=".28"/><rect x="27" y="23" width="110" height="103" rx="6" fill="#fff9df" stroke="#6c8168" stroke-width="2"/><rect x="36" y="34" width="92" height="82" fill="url(#rs-grid)"/><path d="M38 40v70" stroke="#d0a470" stroke-width="2"/><path d="M48 64l13 13 28-31M48 92h60M48 103h44" fill="none" stroke="#39714b" stroke-width="4" stroke-linecap="round"/><path d="M26 43h13m-13 17h13m-13 17h13m-13 17h13" stroke="#3b5949" stroke-width="3" stroke-linecap="round"/></g>
 <g class="rescue-magnifier"><circle cx="167" cy="55" r="29" fill="#d7e7e9" stroke="#2d4f4b" stroke-width="7"/><path d="M146 49q5-15 19-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="m186 78 27 28" stroke="#45685a" stroke-width="13" stroke-linecap="round"/><path d="m190 83 18 19" stroke="#91b08d" stroke-width="5" stroke-linecap="round"/></g>
 <g transform="rotate(-12 175 120)"><rect x="131" y="114" width="98" height="22" rx="3" fill="#f8d279" stroke="#bc8b35" stroke-width="1.5"/><path d="M139 115v10m8-10v6m8-6v10m8-10v6m8-6v10m8-10v6m8-6v10m8-10v6m8-6v10m8-10v6" stroke="#765a32" stroke-width="1.5"/></g></svg>`;
}
function render(ctx){
 const {root,project:p,state:s,save,escape:e,download,notify}=ctx;
 if(!p)return;
 const local=chosen(p.id), items=scenarioList(p.id);
 if(local.length!==3){root.innerHTML='<p>Project rescue scenarios are unavailable. Please use the original project instructions.</p>';return;}
 s.mode=s.mode||"guided";s.stage=s.stage||0;
 if(s.issue==null){s.stage=0;} else if(!isIndex(s.issue,items.length)){s.issue=null;s.stage=0;}
 function orig(){return "project-center.html#project-"+encodeURIComponent(p.id);}
 const control=()=>p.controlled.map(c=>"<li>"+e(c)+"</li>").join("");
 const safety=()=>p.safety.map(x=>"<li>"+e(x)+"</li>").join("");
 function summary(item){
  const observation=OBS.find(o=>o[0]===s.observation)?.[1]||"Not selected";
  const next=s.observation==="unsafe"||s.issue===7?"STOP and seek adult guidance before doing anything else.":s.observation==="mismatch"?"Preserve previous records. Mark which trials changed conditions; ask your teacher whether a matched repeat is needed.":s.observation==="same"?"If the setup and procedure were followed, keep the result even if your prediction was wrong.": "Record what you observed. Ask your teacher for help distinguishing a real outcome from a procedural mistake.";
  return {observation,next,text:[
   "SCIENCE PROJECT RESCUE NOTE","Project: "+p.title,"Project question: "+p.question,"Issue: "+item.symptom,"First check: "+item.check,"Observation: "+observation,"Check attempted: "+(s.checked?"Yes, student marked a safe check completed":"Not marked completed"),"Student’s logbook note: "+(s.notes||"Not entered"),"Possible cause and recovery: "+(s.observation==="unsafe"||s.issue===7?"Stop and seek adult guidance before investigating.":item.recovery),"Next action: "+next,"Fair-test reminders: "+p.controlled.join("; "),"Original repeat guidance: "+p.repeat,"Safety: "+p.safety.join("; "),"Original project instructions: https://mrwatford.github.io/science/"+orig(),"This is a student planning note, not teacher approval."
  ].join("\n\n")};
 }
 function safetyBox(){return '<details class="rescue-reference"'+(s.observation==="unsafe"?' open':'')+'><summary>Original project safety &amp; fair-test rules</summary><h4>Safety instructions</h4><ul>'+safety()+'</ul><h4>Keep these things the same</h4><ul>'+control()+'</ul><p><b>Original trial guidance:</b> '+e(p.repeat)+'</p><a href="'+orig()+'">View full original instructions →</a></details>'}
 function timeBox(){
 const milestones=[["2027-01-22","Choose an approved project"],["2027-02-10","First logbook check"],["2027-02-17","Second logbook check"],["2027-02-24","Virtual board plan"],["2027-02-26","Research paper"],["2027-03-08","Materials & physical board"],["2027-03-09","Science fair"]];
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 const today=parts.year+"-"+parts.month+"-"+parts.day, m=milestones.find(x=>x[0]>=today);
 const remaining=m?(Date.parse(m[0])-Date.parse(today))/86400000:null;
 const milestone=m?'<p><b>Next official checkpoint:</b> '+e(m[1])+' — '+e(new Date(m[0]+"T12:00:00Z").toLocaleDateString("en-US",{timeZone:"America/Chicago",month:"short",day:"numeric",year:"numeric"}))+' ('+(remaining===0?"today":remaining+" days away")+').</p>':'';
 return '<div class="rescue-time"><b>Project time:</b> '+e(p.time.active)+' hands-on · '+e(p.time.waiting)+' waiting/observation.'+milestone+'<p>Allow extra time for setup, cleanup, drying, repeated checks, and teacher help. Keep the full waiting/observation period shown above. Use the <a href="project-center.html#road-to-fair">official project center</a> and <a href="handouts/roadmap-to-the-science-fair-grades-6-8.pdf?v=2">roadmap PDF</a> to choose your next task. The schedule shown is not an extension.</p></div>';
}
 function card(item,i){return '<button type="button" class="rescue-issue" data-issue="'+i+'">'+badge(i<3?"search":"note")+'<span><b>'+e(item.symptom)+'</b><small>'+(i<3?"Specific to your project":"General help")+'</small></span><strong aria-hidden="true">›</strong></button>'}
 function learning(){return '<details class="rescue-learning"><summary>'+badge("lamp")+'<span><b>Science Mistakes That Aren’t Really Mistakes</b><small>Explore a real scientific habit.</small></span></summary><p>A result and a mistake are not the same thing. Valid unexpected results are evidence. A trial with changed conditions or a measurement error needs a documented review.</p><div class="rescue-cases"><div><b>Prediction did not match</b><p>Keep the actual data and explain why you think it happened.</p></div><div><b>One value looks unusual</b><p>Check the setup and measurement. Label an outlier, don’t silently delete it.</p></div><div><b>Conditions changed mid-trial</b><p>Keep the old record, explain the deviation, and discuss a comparable repeat with your teacher.</p></div></div><p>No clear pattern is a real outcome. A model that fails a valid test can teach you something. Repeating and recording changes is normal science.</p></details>'}
 function draw(moveFocus=false){
  const item=s.issue==null?null:items[s.issue], stage=s.stage;
  let body="";
  if(s.mode==="quick"){
   body='<section class="rescue-sheet"><h2>Browse common problems</h2><p>Choose a card to see the check and possible causes. Use the guided route to make a rescue note.</p>'+items.map((it,i)=>'<details class="rescue-quick"><summary>'+e(it.symptom)+'</summary><p><b>Check first:</b> '+e(it.check)+'</p><p><b>Possible causes &amp; recovery:</b> '+e(it.recovery)+'</p>'+(i===6?timeBox():"")+'<button class="ws-btn" type="button" data-start="'+i+'">Make a rescue plan →</button></details>').join("")+'</section>'+safetyBox();
  } else if(stage===0||!item){
   body='<section class="rescue-sheet"><h2 tabindex="-1" id="rs-stage">What happened?</h2><p>Pick the problem that sounds closest. These first three tips were selected just for '+e(p.title)+'.</p><div class="rescue-issues">'+local.map(card).join("")+'</div><details class="rescue-more"><summary>Other things I need help with</summary><div class="rescue-issues">'+GENERAL.map((a,i)=>card(a,i+3)).join("")+'</div></details></section>';
  } else if(stage===1){
   body='<section class="rescue-sheet rescue-symptom"><p class="rescue-chip">YOUR SYMPTOM</p><h2 id="rs-stage" tabindex="-1">'+e(item.symptom)+'</h2><h3>'+badge("check")+' Check this first</h3><p class="rescue-check">'+e(item.check)+'</p><p class="rescue-muted">Only perform safe checks. An adult must handle heat, electricity, sharp tools, damaged equipment, leaks, and anything unsafe.</p><label class="rescue-checkmark"><input id="rs-checked" type="checkbox" '+(s.checked?"checked":"")+'> I tried the safe check or asked an adult to help.</label><h3>What did you observe?</h3><div class="rescue-observations">'+OBS.map(([id,label])=>'<button type="button" class="rescue-observe" data-observation="'+id+'">'+e(label)+' <span aria-hidden="true">›</span></button>').join("")+'</div><button class="ws-outline" data-back="0">← Different problem</button></section>'+safetyBox();
  } else if(stage===2){
   let su=summary(item);
   body='<section class="rescue-sheet"><p class="rescue-chip">RECOVERY PLAN</p><h2 id="rs-stage" tabindex="-1">Your next safe step</h2><p><b>You observed:</b> '+e(su.observation)+'</p><div class="rescue-next '+(s.observation==="unsafe"?'rescue-danger':'')+'">'+badge("check")+'<div><h3>'+e(s.observation==="unsafe"?"Stop and get help":"Try this")+'</h3><p>'+e(su.next)+'</p></div></div>'+(s.observation==="unsafe"?'':'<div class="rescue-plan"><h3>Possible causes &amp; recovery</h3><p>'+e(item.recovery)+'</p></div>')+(s.issue===6?timeBox():"")+'<details class="rescue-reference" open><summary>Keep your test fair</summary><ul>'+control()+'</ul><p><b>Trials:</b> '+e(p.repeat)+'</p></details><h3>'+badge("note")+' Make a logbook note</h3><label for="rs-notes">What happened? Which check did you try? What will you change, repeat, or ask your teacher?</label><textarea maxlength="4000" id="rs-notes" rows="5" placeholder="Write what you actually noticed…" >'+e(s.notes||"")+'</textarea><div class="rescue-actions"><button class="ws-outline" data-back="1">← Revisit check</button><button class="ws-btn" id="rs-summary">Review rescue note →</button></div></section>'+safetyBox();
  } else{
   const su=summary(item);
   body='<section class="rescue-sheet" id="rs-print"><p class="rescue-chip">MY RESCUE NOTE</p><h2 id="rs-stage" tabindex="-1">'+e(p.title)+'</h2><p><b>Problem:</b> '+e(item.symptom)+'</p><p><b>First check:</b> '+e(item.check)+'</p><p><b>Safe check marked complete:</b> '+(s.checked?"Yes":"No")+'</p><p><b>Observation:</b> '+e(su.observation)+'</p><p><b>Possible cause / plan:</b> '+e(s.observation==="unsafe"?"Seek adult help before investigating further.":item.recovery)+'</p><p><b>Logbook note:</b></p><p class="rescue-note-output">'+e(s.notes||"No note entered yet.")+'</p><p><b>Next action:</b> '+e(su.next)+'</p><p><b>Fair test:</b></p><ul>'+control()+'</ul><p><b>Original repeat guidance:</b> '+e(p.repeat)+'</p><p><b>Safety:</b></p><ul>'+safety()+'</ul><p><a href="'+orig()+'">Original project instructions</a></p><small>This is your own planning note, not teacher approval.</small><div class="rescue-actions rescue-print-hide"><button class="ws-outline" data-back="2">← Edit note</button><button class="ws-outline" id="rs-download">Download note</button><button class="ws-btn" id="rs-print-button">Print / Save PDF</button><button class="ws-outline" id="rs-restart">New problem</button></div></section>';
  }
  root.innerHTML='<article class="ws-rescue"><div class="rescue-welcome"><div><p class="rescue-kicker">THE TROUBLESHOOTING BENCH</p><h2>Let’s solve one problem at a time.</h2><p>Good scientists notice what went wrong, make safe checks and record what actually happened.</p><div class="rescue-tabs" role="group" aria-label="Rescue mode"><button data-mode="guided" aria-pressed="'+(s.mode==="guided")+'">Guided rescue</button><button data-mode="quick" aria-pressed="'+(s.mode==="quick")+'">Quick help</button></div></div>'+sketch()+'</div>'+(s.mode==="guided"?'<ol class="rescue-progress" aria-label="Rescue steps">'+["Problem","Check","Recover","Logbook"].map((x,i)=>'<li '+(stage===i?'aria-current="step"':'')+' class="'+(i<stage?'done':'')+'"><span>'+(i<stage?"✓":i+1)+'</span>'+x+'</li>').join("")+'</ol>':"")+body+'<div class="rescue-resource"><a href="'+orig()+'">Open original instructions →</a><button class="ws-outline" id="rs-data">Continue to Data &amp; Graph Studio</button></div>'+learning()+'</article>';
  for(const b of root.querySelectorAll("[data-mode]"))b.onclick=()=>{s.mode=b.dataset.mode;save();draw();};
  const select=i=>{if(s.issue!==i&&s.notes&&!window.confirm("Start a new rescue problem? Download your existing note first if you want to keep it."))return;const changed=s.issue!==i;s.issue=i;s.stage=i===7?2:1;s.mode="guided";if(changed){s.checked=false;s.notes="";s.observation=i===7?"unsafe":null;}save();draw(true);};
  for(const b of root.querySelectorAll("[data-issue],[data-start]"))b.onclick=()=>select(Number(b.dataset.issue??b.dataset.start));
  const checked=root.querySelector("#rs-checked");if(checked)checked.onchange=()=>{s.checked=checked.checked;save();};
  for(const b of root.querySelectorAll("[data-observation]"))b.onclick=()=>{s.observation=b.dataset.observation;s.stage=2;save();draw(true);};
  for(const b of root.querySelectorAll("[data-back]"))b.onclick=()=>{s.stage=s.issue===7&&Number(b.dataset.back)===1?0:Number(b.dataset.back);save();draw(true);};
  const note=root.querySelector("#rs-notes");if(note)note.oninput=()=>{s.notes=note.value;save();};
  const next=root.querySelector("#rs-summary");if(next)next.onclick=()=>{s.stage=3;save();draw(true);};
  const dl=root.querySelector("#rs-download");if(dl)dl.onclick=()=>{download("Rescue-"+p.id+".txt",summary(item).text,"text/plain;charset=utf-8");notify("Rescue note downloaded.");};
  const print=root.querySelector("#rs-print-button");if(print)print.onclick=()=>{const copy=root.querySelector("#rs-print").cloneNode(true);copy.id="rescue-print-copy";copy.querySelector(".rescue-print-hide")?.remove();document.body.append(copy);document.body.classList.add("rescue-printing");const clear=()=>{document.body.classList.remove("rescue-printing");copy.remove();};window.addEventListener("afterprint",clear,{once:true});window.print();setTimeout(clear,1000);};
  const restart=root.querySelector("#rs-restart");if(restart)restart.onclick=()=>{s.stage=0;save();draw(true);};
  root.querySelector("#rs-data").onclick=()=>ctx.go("data",p.id);
  if(moveFocus){const head=root.querySelector("#rs-stage");if(head){head.focus({preventScroll:true});head.scrollIntoView({block:"nearest",behavior:"auto"});}}
 }
 draw();
}
Workshop.tools.rescue={render,validateState,scenarioCount:id=>chosen(id).length};
})();
