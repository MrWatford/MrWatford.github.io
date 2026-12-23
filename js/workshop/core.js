/* Science Fair Workshop — private, project-scoped, static web app.
   The project catalog and budget database remain canonical. */
(function(){
"use strict";
const META = {
 data:{title:"Data & Graph Studio",sub:"Measure. Compare. Discover.",description:"Turn your real measurements into clear tables, calculations and beautiful graphs.",label:"Analysis Lab",icon:"analysis",color:"#2b7080",file:"data-graph"},
 rescue:{title:"Project Rescue Station",sub:"Stuck? Let’s work it out.",description:"Diagnose problems, check your setup and find safe next steps for your experiment.",label:"Troubleshooting Bench",icon:"rescue",color:"#ad662c",file:"rescue"},
 finder:{title:"Find My Perfect Project",sub:"Discover what fits you.",description:"Match your interests, materials, budget and available time to approved projects.",label:"Discovery Lab",icon:"finder",color:"#36774a",file:"finder"},
 research:{title:"Research & Writing Center",sub:"Explore. Think. Write.",description:"Find reliable sources, plan your own research paper and review your writing.",label:"Research Library",icon:"research",color:"#625278",file:"research"}
};
const Workshop=window.Workshop={tools:{},meta:META};
const keys=Object.keys(META), storeKey="mw-science-fair-workshop-v1";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function art(p){return p && typeof projectArt==="function"?projectArt(typeof p==="string"?p:p.id):"";}
function project(id){return PROJECTS.find(p=>p.id===id)||null;}
function url(tool,id){let q=new URLSearchParams();if(keys.includes(tool))q.set("tool",tool);if(id&&project(id))q.set("project",id);return "science-fair-workshop.html"+(q.toString()?"?"+q:"");}
function download(name,content,mime="text/plain;charset=utf-8"){const b=content instanceof Blob?content:new Blob([content],{type:mime});const link=document.createElement("a");link.href=URL.createObjectURL(b);link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),15000);}
function safeValue(v,depth=0){
 if(depth>14)throw Error("Backup is too deeply nested.");
 if(v===null||typeof v==="boolean")return v;
 if(typeof v==="string"){if(v.length>120000)throw Error("An entry is too long.");return v;}
 if(typeof v==="number"){if(!Number.isFinite(v))throw Error("Invalid number.");return v;}
 if(Array.isArray(v)){if(v.length>2500)throw Error("Too many entries.");return v.map(x=>safeValue(x,depth+1));}
 if(typeof v==="object"){const o={};const names=Object.keys(v);if(names.length>600)throw Error("Too many fields.");for(const k of names){if(["__proto__","prototype","constructor"].includes(k)||k.length>150)throw Error("Invalid field.");o[k]=safeValue(v[k],depth+1);}return o;}
 throw Error("Unsupported data.");
}
function empty(){return {version:1,selected:null,projects:{},finder:{}};}
function parse(raw){
 if(typeof raw!=="string"||raw.length>4_000_000)throw Error("Backup is too large.");
 const v=safeValue(JSON.parse(raw));
 if(!v||Object.keys(v).some(k=>!["version","selected","projects","finder"].includes(k))||v.version!==1||!v.projects||Array.isArray(v.projects)||typeof v.projects!=="object"||!v.finder||typeof v.finder!=="object"||Array.isArray(v.finder))throw Error("This is not a Workshop backup.");
 if(v.selected!=null&&!project(v.selected))throw Error("Unknown selected project.");
 for(const [id,group] of Object.entries(v.projects)){
   if(!project(id)||!group||typeof group!=="object"||Array.isArray(group))throw Error("Unknown project in backup.");
   for(const [tool,s] of Object.entries(group))if(!keys.includes(tool)||tool==="finder"||!s||typeof s!=="object"||Array.isArray(s))throw Error("Unknown workspace.");
 }
 return v;
}
let db=empty(), status="Saved on this device", loadIssue="", active=null, current=null, renderToken=0, statusTimer;
function announce(msg){const el=document.getElementById("ws-notice");if(el){el.textContent=msg;el.hidden=false;clearTimeout(statusTimer);statusTimer=setTimeout(()=>{el.hidden=true},5500);}}
function statusText(msg,err=false){status=msg;const e=document.getElementById("ws-save-status");if(e){e.textContent=msg;e.dataset.error=err?"yes":"no";}}
function persist(){if(loadIssue){statusText("Not saved — previous storage could not be read. Download a backup.",true);return false;}try{const raw=JSON.stringify(db);if(raw.length>4_000_000)throw Error("Storage limit");localStorage.setItem(storeKey,raw);statusText("Saved on this device");return true;}catch(e){statusText("Not saved — download a backup",true);return false;}}
function getState(tool,id){if(tool==="finder")return db.finder;db.projects[id]??={};return db.projects[id][tool]??={};}
function poster(k){return '<img class="ws-illustration" width="320" height="180" src="../images/workshop/'+META[k].icon+'.svg" alt="" decoding="async">';}
function money(p){const b=PROJECT_BUDGETS[p.id];return !b?"Estimate unavailable":b[0]===b[1]?"$"+b[0]:"$"+b[0]+"–$"+b[1];}
const modulePromises={};
function loadModule(tool){
 const m=META[tool];if(modulePromises[tool])return modulePromises[tool];
 if(Workshop.tools[tool])return Promise.resolve();
 const styles=new Promise((resolve,reject)=>{const css=document.createElement("link");css.rel="stylesheet";css.href="../css/workshop-"+m.file+".css?v=1";css.onload=()=>resolve();css.onerror=()=>reject(Error("The workspace stylesheet could not load."));document.head.append(css);});
 const files=tool==="data"?["data-graph-plan",m.file]:tool==="rescue"?["rescue-data",m.file]:[m.file];
 function script(file){return new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="../js/workshop/"+file+".js?v=1";s.onload=()=>resolve();s.onerror=()=>reject(Error("Could not open this tool. Please reload the page."));document.head.append(s);});}
 modulePromises[tool]=Promise.all([styles,files.reduce((chain,file)=>chain.then(()=>script(file)),Promise.resolve())]).catch(e=>{delete modulePromises[tool];throw e;});
 return modulePromises[tool];
}
function navigate(tool,id,focus=true){if(!keys.includes(tool))tool=null;const dest=project(id)||null;history.pushState({},"",url(tool,dest?.id));render(focus);}
function chooseOptions(filter=""){
 const q=filter.trim().toLowerCase();return ["Easy","Medium","Hard"].map(level=>{const ps=PROJECTS.filter(p=>p.difficulty===level&&(!q||(p.title+" "+p.category+" "+p.keywords).toLowerCase().includes(q))).sort((a,b)=>a.title.localeCompare(b.title));return ps.length?'<optgroup label="'+level+' projects">'+ps.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.title)+'</option>').join("")+"</optgroup>":""}).join("");
}
function chooser(selected){
 return '<form class="ws-selector" id="ws-selector"><div><label for="ws-project-search">Find a project</label><input id="ws-project-search" type="search" placeholder="Search names or topics" autocomplete="off"></div><div><label for="ws-project-picker">Choose from the approved projects</label><select id="ws-project-picker" required><option value="">Choose a project…</option>'+chooseOptions()+'</select></div><button class="ws-btn" type="submit">Open project</button></form>';
}
function attachChooser(selected){const form=document.getElementById("ws-selector");if(!form)return;const sel=form.querySelector("select"),inp=form.querySelector("input");if(selected)sel.value=selected;inp.addEventListener("input",()=>{const old=sel.value;sel.innerHTML='<option value="">Choose a project…</option>'+chooseOptions(inp.value);sel.value=old;});form.addEventListener("submit",e=>{e.preventDefault();if(project(sel.value))navigate(active,sel.value);});}
function nav(tool,id){return '<nav class="ws-toolnav" aria-label="Workshop tools"><a href="'+url(null,id)+'" data-tool="">Workshop</a>'+keys.map(k=>'<a href="'+url(k,id)+'" data-tool="'+k+'" '+(k===tool?'aria-current="page"':'')+'>'+META[k].title+'</a>').join("")+'</nav>';}
function projectCard(p){return '<section class="ws-selected" aria-label="Selected project"><div class="ws-selected-art">'+art(p)+'</div><div class="ws-selected-copy"><p class="ws-eyebrow">YOUR PROJECT · '+esc(p.difficulty)+'</p><h2>'+esc(p.title)+'</h2><p>'+esc(p.question)+'</p><div class="ws-selected-meta"><span>'+esc(money(p))+' estimated supplies</span><a href="project-center.html#project-'+encodeURIComponent(p.id)+'">Original project instructions ↗</a></div></div><button class="ws-outline" id="ws-change" type="button" aria-expanded="false" aria-controls="ws-changebox">Change project</button></section><div id="ws-changebox" hidden>'+chooser(p.id)+'</div>';}
function hub(id){return '<section class="ws-hub-head"><div class="ws-hub-copy"><p class="ws-eyebrow">LIGHTHOUSE BAPTIST ACADEMY · GRADES 6–8</p><h1 id="ws-heading">Science Fair <br><span>Workshop</span></h1><p>From your first question to your final discovery. Choose the tool you need today.</p><div class="ws-hub-tags"><span><b>'+PROJECTS.length+'</b> approved projects</span><span><b>March 9</b> science fair</span></div></div><div class="ws-hub-collage">'+keys.map(k=>'<div class="ws-collage-cell ws-'+k+'-tile">'+poster(k)+'</div>').join("")+'</div></section>'+
 (id?'<div class="ws-resume"><strong>Continue with '+esc(project(id).title)+'</strong><span>Your project will follow you between tools.</span><a href="'+url("data",id)+'" data-tool="data">Open data studio →</a></div>':"")+
 '<h2 class="ws-section-title">What would you like to do?</h2><div class="ws-card-grid">'+keys.map(k=>'<a class="ws-hub-card" href="'+url(k,id)+'" data-tool="'+k+'" style="--accent:'+META[k].color+'">'+poster(k)+'<div class="ws-card-body"><p class="ws-eyebrow">'+META[k].label+'</p><h2>'+META[k].title+'</h2><p>'+META[k].description+'</p><span class="ws-card-launch">Enter '+META[k].label+' <span aria-hidden="true">→</span></span></div></a>').join("")+'</div>';
}
function footer(){return '<section class="ws-resource-row" aria-label="Science fair resources"><a href="project-center.html#ideas"><strong>125 Project Ideas</strong><span>Explore the approved collection →</span></a><a href="project-center.html#method"><strong>Scientific Method</strong><span>Review the process →</span></a><a href="project-center.html#board"><strong>Board Studio &amp; Display Guide</strong><span>Plan your trifold →</span></a><a href="handouts/roadmap-to-the-science-fair-grades-6-8.pdf?v=2"><strong>Official Roadmap (PDF)</strong><span>Check teacher deadlines →</span></a></section>';}
function bindNav(){document.querySelectorAll("#ws-shell a[data-tool]").forEach(a=>a.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();navigate(a.dataset.tool,current?.id||db.selected);}));}
async function render(focus=false){
 const token=++renderToken, host=document.getElementById("ws-shell"),params=new URLSearchParams(location.search);const route=params.get("tool"),wanted=params.get("project");active=keys.includes(route)?route:null;
 current=wanted?project(wanted):project(db.selected);const bad=!!wanted&&!current || !!route&&!active;
 if(current&&!bad){db.selected=current.id;if(!loadIssue)persist();}
 if(!active){host.innerHTML=(bad?'<p class="ws-alert" role="alert">That Workshop link is no longer valid. Pick a tool and an approved project below.</p>':"")+hub(bad?null:current?.id)+footer();bindNav();}
 else{
 const m=META[active];host.innerHTML=nav(active,current?.id)+'<section class="ws-tool-hero" style="--accent:'+m.color+'"><div><p class="ws-eyebrow">'+m.label.toUpperCase()+'</p><h1 id="ws-heading">'+m.title+'</h1><p>'+m.sub+' '+m.description+'</p></div>'+poster(active)+'</section>'+
 (bad?'<p class="ws-alert" role="alert">The requested project wasn’t found. Please choose an approved project.</p>':"")+
 (active==="finder"?"":current?projectCard(current):'<section class="ws-start"><h2>First, choose your project.</h2><p>Not sure which project to pick? <a href="'+url("finder")+'" data-tool="finder">Try Find My Perfect Project.</a></p>'+chooser(null)+'</section>')+
 '<div id="ws-tool" class="ws-tool-host" aria-live="off"></div>'+footer();
 bindNav();attachChooser(current?.id);const ch=document.getElementById("ws-change");if(ch)ch.onclick=()=>{const box=document.getElementById("ws-changebox");box.hidden=!box.hidden;ch.setAttribute("aria-expanded",String(!box.hidden));if(!box.hidden)box.querySelector("input").focus();};
 const root=document.getElementById("ws-tool");if(active==="finder"||current){
 const tool=active,p=current,st=getState(tool,p?.id);root.innerHTML='<div class="ws-loading" role="status">Opening your workspace…</div>';
 try{await loadModule(tool);if(renderToken!==token)return;if(!Workshop.tools[tool]?.render)throw Error("This tool could not load.");
 root.innerHTML="";Workshop.tools[tool].render({root,project:p,projects:PROJECTS,budgets:PROJECT_BUDGETS,state:st,save:persist,go:navigate,escape:esc,download,notify:announce,art});}catch(e){if(renderToken===token){root.textContent="";let p=document.createElement("p");p.className="ws-alert";p.textContent="The workspace could not open. Your saved work has not been changed. Reload the page or try your backup.";root.append(p);console.error(e);}}
 }
 }
 if(focus){document.getElementById("ws-heading")?.setAttribute("tabindex","-1");document.getElementById("ws-heading")?.focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"});}
 statusText(loadIssue||status,!!loadIssue||status.startsWith("Not saved"));
}
async function validateBackup(candidate){
  const used=new Set(["finder"]);
  for(const group of Object.values(candidate.projects))Object.keys(group).forEach(k=>used.add(k));
  for(const k of used)await loadModule(k);
  function check(tool,state,p){
    const m=Workshop.tools[tool];
    if(!m)throw Error("A Workshop tool could not be verified.");
    if(m.validateState){const v=m.validateState(state,p);if(v===false)throw Error("Invalid saved data for "+META[tool].title+(p?" — "+p.title:"")+".");if(v&&typeof v==="object"&&!Array.isArray(v))return v;}
    if(m.validate){const v=m.validate(state,p);if(v===false)throw Error("Invalid saved data for "+META[tool].title+".");if(v&&typeof v==="object"&&!Array.isArray(v))return v;}
    return state;
  }
  candidate.finder=check("finder",candidate.finder,null);
  for(const [id,group] of Object.entries(candidate.projects))for(const [k,st] of Object.entries(group))group[k]=check(k,st,project(id));
  return candidate;
}
function restoreUI(){const dlg=document.getElementById("ws-backup-dialog"),input=document.getElementById("ws-backup-file"),msg=document.getElementById("ws-restore-preview"),ok=document.getElementById("ws-restore-confirm");let candidate,restoreVersion=0;
 document.getElementById("ws-backup-open").onclick=()=>{restoreVersion++;candidate=null;input.value="";msg.textContent="Select a Workshop backup to review before replacing saved work.";ok.disabled=true;dlg.showModal();};
 document.getElementById("ws-backup-download").onclick=()=>download("Science-Fair-Workshop-backup.json",JSON.stringify(db,null,2),"application/json");
 input.onchange=async()=>{const attempt=++restoreVersion;candidate=null;ok.disabled=true;msg.textContent="Checking your backup…";try{const f=input.files[0];if(!f||f.size>5_000_000)throw Error("Choose a Workshop JSON backup under 5 MB.");const parsed=parse(await f.text()),verified=await validateBackup(parsed);if(attempt!==restoreVersion||!dlg.open)return;candidate=verified;const groups=Object.keys(candidate.projects);msg.textContent="Backup: "+groups.length+" project workspace(s). "+(groups.length?groups.slice(0,5).map(id=>project(id).title).join(", ")+(groups.length>5?" and more.":"."):"")+" Restoring replaces this browser’s current Workshop work. Existing Board Studio boards are unaffected.";ok.disabled=false;}catch(e){if(attempt===restoreVersion)msg.textContent=e.message;}};
 ok.onclick=()=>{if(!candidate)return;db=candidate;loadIssue="";persist();dlg.close();render();announce("Backup restored. Check your selected project.");};
 document.getElementById("ws-backup-close").onclick=()=>{restoreVersion++;dlg.close();};
}
document.addEventListener("DOMContentLoaded",()=>{
 try{const saved=localStorage.getItem(storeKey);if(saved)db=parse(saved);}catch(e){loadIssue="Saved work unavailable — download a backup or restore";console.warn("Workshop storage unavailable.");}
 if(typeof PROJECTS==="undefined"||typeof PROJECT_BUDGETS==="undefined"){document.getElementById("ws-shell").textContent="Project data did not load. Please reload or return to the Project Center.";return;}
 restoreUI();window.addEventListener("popstate",()=>render());render();
});
})();
