/* Browser-only educational agent orchestration. No requests to AI providers. */
(function(){
"use strict";
const K=window.AILabCore,C=window.AILabCatalog;
const roles=[
{id:"research",name:"Research",icon:"⌕",tip:"Search the curated practice library and identify source quality.",example:"Research renewable energy"},
{id:"developer",name:"Developer",icon:"⌨",tip:"Propose a supported project revision and show its diff.",example:"Add a section called Safety Tips"},
{id:"design",name:"Design",icon:"✦",tip:"Suggest and apply a specific design change after approval.",example:"Make the background light blue"},
{id:"writing",name:"Writing",icon:"✎",tip:"Draft or revise a precise title, body, subtitle or section.",example:"Change the subtitle to Explore, learn, and create"},
{id:"testing",name:"Testing",icon:"✓",tip:"Check project structure and identify observable defects.",example:"Check the project for problems"},
{id:"planning",name:"Planning",icon:"▤",tip:"Turn a project brief into ordered tasks.",example:"Plan a project about renewable energy"},
{id:"data",name:"Data",icon:"▥",tip:"Analyze the real values in a data starter.",example:"Calculate total, mean, minimum and maximum"},
{id:"review",name:"Review",icon:"◎",tip:"Evaluate the project using clear requirements and checks.",example:"Review the title, content and readability"}];
const corpus=[
{title:"Solar power basics",topic:"solar sun renewable energy electricity",publisher:"Practice science reference",quality:"Reference lesson",fact:"Solar panels convert sunlight into electrical energy. They produce different amounts depending on sunlight and panel conditions.",reason:"Explains a mechanism and relevant variables."},
{title:"Wind energy basics",topic:"wind renewable energy",publisher:"Practice science reference",quality:"Reference lesson",fact:"Wind turbines convert kinetic energy of moving air into useful electrical energy.",reason:"Provides a testable physical explanation."},
{title:"Plant growth and light",topic:"plant growth photosynthesis sunlight science",publisher:"Practice science reference",quality:"Reference lesson",fact:"Plants need water, light, and suitable conditions; photosynthesis uses light energy to make sugars from carbon dioxide and water.",reason:"Describes biological processes without unsupported claims."},
{title:"Solar power miracle advertisement",topic:"solar renewable energy electricity",publisher:"Fictional advertisement — training conflict",quality:"Unverified claim",fact:"Training error: claims every solar panel produces exactly the same amount of electricity in all conditions.",reason:"Conflicts with the reference lesson. No measurements or methods are supplied."},
{title:"Earth and the Moon",topic:"earth moon space planet solar system",publisher:"Practice science reference",quality:"Reference lesson",fact:"Earth rotates on its axis; the Moon orbits Earth. Solar and lunar eclipses involve alignment.",reason:"Distinguishes rotation, orbit, and alignment."},
{title:"Online safety",topic:"privacy safety password cybersecurity data personal",publisher:"Practice digital citizenship guide",quality:"Reference lesson",fact:"Keep passwords, contact information, and identifying details private. Use fictional or anonymous examples in practice activities.",reason:"Makes privacy and responsible behavior specific."},
{title:"Testing a fair experiment",topic:"experiment data science testing variables measurement",publisher:"Practice science reference",quality:"Reference lesson",fact:"Change one independent variable, keep other conditions consistent, measure the outcome, and repeat trials when practical.",reason:"Supports reproducible comparisons."},
{title:"Readable website design",topic:"website accessibility design color contrast text",publisher:"Practice design guide",quality:"Reference lesson",fact:"Readable contrast, descriptive labels, keyboard access, and simple layouts help more people use a website.",reason:"Provides observable design checks."}
];
const activeStatus=["queued","planning","awaiting approval","executing","checking"];
let seq=0;
const find=id=>K.state.agentTasks.find(t=>t.id===id);
const role=id=>roles.find(r=>r.id===id);
const activeCount=()=>K.state.agentTasks.filter(t=>activeStatus.includes(t.status)).length;
function search(q){let tokens=String(q||"").toLowerCase().match(/[a-z]{3,}/g)||[];return corpus.map(s=>({s,n:tokens.filter(t=>(s.topic+" "+s.title).toLowerCase().includes(t)).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n).map(x=>x.s)}
function checks(p,review=false){let issue=[],pass=[];const add=(condition,yes,no)=>condition?pass.push(yes):issue.push(no);
 add(p.title.trim().length>=3,"Project has a title.","Add a clear project title.");
 add(p.body.trim().length>=20,"Project includes a meaningful description.","Write a more informative description.");
 add(p.sections.length>=2,"At least two project components are present.","Add at least two meaningful components.");
 add(new Set(p.sections.map(v=>v.split("|")[0].trim().toLowerCase())).size===p.sections.length,"Component labels are unique.","Remove or rename a duplicate component.");
 if(p.type==="website")add(p.nav,"Navigation is on.","Check whether a navigation bar would help visitors.");
 if(p.type==="data")add(p.sections.every(v=>{let a=v.split("|");return a.length===2&&a[1].trim()!==""&&Number.isFinite(Number(a[1]))&&Number(a[1])>=0}),"Every data row contains a finite nonnegative number.","Fix invalid or missing data values.");
 add(!/https?:\/\/|<script/i.test(p.body),"Description contains no script or remote URL.","Use plain text and local content.");
 let ratio=(a,b)=>{const lum=x=>{let v=x.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};let l=[lum(a),lum(b)].sort((x,y)=>y-x);return(l[0]+.05)/(l[1]+.05)};
 add(Math.max(ratio(p.theme,"#ffffff"),ratio(p.theme,"#163d24"))>=4.5,"Accent can support standard text contrast.","Choose a stronger contrast for the accent.");
 return {pass,issue,text:(review?"Project review":"Project checks")+" — "+pass.length+" passed, "+issue.length+" recommendations.\n"+pass.map(a=>"✓ "+a).concat(issue.map(a=>"Improve: "+a)).join("\n")+"\nThese are local structural checks, not a guarantee of accessibility or accuracy."}
}
function data(p){if(p.type!=="data")return{ok:false,text:"Choose a data and spreadsheets project first."};let rows=p.sections.map(x=>x.split("|")),values=rows.map(x=>Number(x[1]));if(!values.length||rows.some((x,i)=>x.length!==2||!x[1].trim()||!Number.isFinite(values[i])||values[i]<0))return{ok:false,text:"Some data rows are empty or invalid. Check the imported numbers."};let sum=values.reduce((a,b)=>a+b,0),f=n=>Number(n.toFixed(3));return{ok:true,text:"Analyzed "+values.length+" local values ("+p.unit+").\nTotal: "+f(sum)+"\nMean: "+f(sum/values.length)+"\nMinimum: "+Math.min(...values)+"\nMaximum: "+Math.max(...values)+"\nCheck units and source data before interpreting results."}}
function persist(){K.save()}
function create(roleId,instruction,model,level,depends=""){
 if(!role(roleId)||!String(instruction||"").trim()||activeCount()>=4)return {ok:false,message:"Choose a role and instruction. No more than four active agents."};
 if(depends&&!find(depends))return{ok:false,message:"Dependency was not found."};
 if(K.state.agentTasks.length>=24)return{ok:false,message:"Clear completed/canceled tasks before adding more."};
 const m=C.byId(model),t={id:"a-"+Date.now().toString(36)+"-"+(++seq).toString(36),role:roleId,instruction:String(instruction).slice(0,800),model:m.id,level:m.levels.includes(level)?level:m.defaultLevel,status:"queued",depends,base:"",output:"Waiting to plan.",proposal:null,points:0};K.state.agentTasks.push(t);persist();return{ok:true,id:t.id}
}
function cost(t){const p={"none":1,"instant":1,"minimal":1,"low":1,"medium":2,"high":3,"xhigh":4,"max":5,"ultra":6};return 1+(p[t.level]||2)}
function complete(t,out){t.output=out;t.status="completed";t.points=cost(t);K.state.agentPoints+=t.points;persist();return{ok:true}}
function advance(id){
 let t=find(id);if(!t)return{ok:false};
 if(t.status==="queued"){if(t.depends&&find(t.depends)?.status!=="completed"){t.output="Waiting for the selected dependency to complete.";persist();return{ok:false}}t.status="planning";t.output="Planning a bounded local action for the current project.";persist();return{ok:true}}
 if(t.status!=="planning")return{ok:false};
 const p=K.state.project;
 if(["developer","design","writing"].includes(t.role)){
  let r=K.plan(t.instruction,p);if(!r.ok){t.status="needs clarification";t.output=r.message;persist();return{ok:false}}
  t.base=JSON.stringify(p);t.proposal=r.project;t.status="awaiting approval";t.output="Proposed "+r.label+" change.\nBefore: "+JSON.stringify(p[r.field])+"\nAfter: "+JSON.stringify(r.project[r.field])+"\nNothing has been applied yet.";persist();return{ok:true}
 }
 t.status="executing";t.output="Running the selected local analysis. No real AI provider is involved.";persist();return{ok:true}
}
function execute(id){
 const t=find(id);if(!t||t.status!=="executing")return{ok:false}; const p=K.state.project;let out;
 if(t.role==="research"){let hits=search(t.instruction);if(!hits.length){t.status="needs clarification";t.output="No curated matches. Try solar, plants, Earth, privacy, experiment or web design.";persist();return{ok:false}}out=hits.slice(0,3).map(s=>s.title+" — "+s.quality+"\n"+s.fact+"\nSource check: "+s.reason).join("\n\n")}
 else if(t.role==="testing"||t.role==="review")out=checks(p,t.role==="review").text;
 else if(t.role==="data"){let r=data(p);if(!r.ok){t.status="needs clarification";t.output=r.text;persist();return{ok:false}}out=r.text}
 else if(t.role==="planning"){out="Plan for "+p.title+":\n1. Confirm the objective: "+p.subtitle+"\n2. Research necessary facts and constraints.\n3. Build or revise components: "+p.sections.map(x=>x.split("|")[0]).join(", ")+".\n4. Check readability, data and behavior.\n5. Export after review.\nDependencies: research before build; build before testing; review before export."}
 else return{ok:false};
 t.status="checking";t.output=out;persist();return{ok:true}
}
function approve(id){const t=find(id);if(!t||t.status!=="awaiting approval"||!t.proposal)return{ok:false};if(JSON.stringify(K.state.project)!==t.base){t.status="needs clarification";t.output="The project changed since this proposal was prepared. Rerun to produce a fresh diff; no old changes were applied.";persist();return{ok:false}}if(!K.checkpoint(t.proposal)){t.status="needs clarification";t.output="No valid change was applied.";persist();return{ok:false}}t.status="checking";t.output="Applied the approved change to the actual project. The previous version is available under Undo.\n"+t.output;persist();return{ok:true}}
function finish(id){let t=find(id);if(!t||t.status!=="checking")return{ok:false};return complete(t,t.output+"\nResult checked locally.")}
function reject(id){let t=find(id);if(!t||t.status!=="awaiting approval")return false;t.status="canceled";t.proposal=null;t.output="Proposal rejected. Project unchanged.";persist();return true}
function cancel(id){let t=find(id);if(!t||["completed","canceled","checking"].includes(t.status))return false;t.status="canceled";t.proposal=null;t.output="Task canceled. No pending proposal applied.";persist();return true}
function pause(id){let t=find(id);if(!t||!["queued","planning","awaiting approval","executing"].includes(t.status))return false;t.status="paused";t.proposal=null;t.output="Paused. Resume to create a fresh plan.";persist();return true}
function rerun(id,instruction,model,level){let t=find(id);if(!t||activeCount()>=4&&!activeStatus.includes(t.status))return false;if(instruction!==undefined)t.instruction=String(instruction).slice(0,800);if(model){let m=C.byId(model);t.model=m.id;t.level=m.levels.includes(level)?level:m.defaultLevel}t.status="queued";t.proposal=null;t.base="";t.output="Queued for a fresh plan.";t.points=0;persist();return true}
function clearFinished(){K.state.agentTasks=K.state.agentTasks.filter(t=>!["completed","canceled"].includes(t.status)||K.state.agentTasks.some(x=>x.depends===t.id&&!["completed","canceled"].includes(x.status)));persist()}
window.AILabAgents={roles,role,corpus,search,checks,data,create,advance,execute,approve,finish,reject,cancel,pause,rerun,clearFinished,activeCount,cost};
})();
