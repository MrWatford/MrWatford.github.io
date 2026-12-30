(function(){
"use strict";
const C=window.AILabCatalog, KEY="watford-ai-lab-v1";
const text=(v,n=1000)=>typeof v==="string"?v.slice(0,n):"";
const copy=x=>JSON.parse(JSON.stringify(x));
const esc=s=>String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const colors={green:"#1f5131","forest green":"#1f5131",blue:"#2f6fc4","dark blue":"#153e69","navy":"#153e69","light blue":"#d9ebfa",red:"#a83238",purple:"#7651a8",orange:"#be5e22",yellow:"#f5c431",gold:"#d6a92b",cream:"#fbf8f1",white:"#ffffff",black:"#17251d",gray:"#c9d1cd",grey:"#c9d1cd",pink:"#dd9db9",teal:"#26877d"};
const projects=window.AILabProjects,presets=projects.data, clone=copy;
let serial=0;const slotId=()=> "p-"+Date.now().toString(36)+"-"+(++serial).toString(36);
function validProject(p){
 if(!p||typeof p!=="object"||Array.isArray(p)||!projects.types.includes(p.type))return null;
 let out={};
 for(const k of ["id","type","title","subtitle","body","button","layout"])out[k]=text(p[k],k==="body"?1000:100);
 if(!out.title.trim())return null;
 out.theme=/^#[0-9a-f]{6}$/i.test(p.theme)?p.theme:"#1f5131";out.background=/^#[0-9a-f]{6}$/i.test(p.background)?p.background:"#fbf8f1";
 out.sections=Array.isArray(p.sections)?p.sections.filter(i=>typeof i==="string").slice(0,12).map(i=>text(i,80)):[];
 let d=Array.isArray(p.details)?p.details:window.AILabContent?.content[p.id]||[];
 out.details=out.sections.map((_,i)=>text(d[i],600));out.objective=text(p.objective,250);
 out.nav=p.nav===true;
 if(out.type==="game"){out.game=["platformer","dodger","trivia","maze","typing"].includes(p.game)?p.game:"trivia";out.difficulty=Math.min(3,Math.max(1,Math.round(Number(p.difficulty)||2)))}
 if(out.type==="data")out.unit=text(p.unit,20)||"units";
 if(out.type==="productivity")out.tool=p.tool==="flashcards"?"flashcards":"checklist";if(out.type==="productivity"||out.type==="agent")out.checked=out.sections.map((_,i)=>Array.isArray(p.checked)&&p.checked[i]===true);
 out.layout=out.layout==="list"?"list":"cards";return out;
}
function importable(p){
 if(!p||typeof p!=="object"||Array.isArray(p)||!projects.types.includes(p.type)||typeof p.title!=="string"||!p.title.trim()||p.title.length>100||typeof p.id!=="string"||p.id.length>100)return false;
 const allowed=new Set(["id","type","title","subtitle","body","button","layout","theme","background","sections","details","objective","nav","game","difficulty","unit","tool","checked"]);
 if(Object.keys(p).some(k=>!allowed.has(k)))return false;
 if(!Array.isArray(p.sections)||p.sections.length>12||p.sections.some(v=>typeof v!=="string"||v.length>80))return false;
 if(p.details!==undefined&&(!Array.isArray(p.details)||p.details.length>12||p.details.some(v=>typeof v!=="string"||v.length>600)))return false;
 if(p.checked!==undefined&&(!Array.isArray(p.checked)||p.checked.length>12||p.checked.some(v=>typeof v!=="boolean")))return false;
 for(let k of ["subtitle","body","button","layout","theme","background","objective","unit","tool","game"]){if(p[k]!==undefined&&typeof p[k]!=="string")return false}
 if(typeof p.body==="string"&&p.body.length>1000)return false;
 if([p.title,p.subtitle,p.body,p.button,...p.sections,...(p.details||[])].some(x=>/<\s*(?:script|iframe|object|embed)|javascript\s*:|\bon(?:error|load|click)\s*=/i.test(String(x||""))))return false;
 if(p.type==="data"&&p.sections.some(x=>{let a=x.split("|");return a.length!==2||!a[1].trim()||!Number.isFinite(Number(a[1]))||Number(a[1])<0||Number(a[1])>1000000}))return false;
 if(p.type==="game"&&(!["platformer","dodger","trivia","maze","typing"].includes(p.game)||!Number.isInteger(p.difficulty)||p.difficulty<1||p.difficulty>3))return false;
 return !!validProject(p)
}
function fresh(){return {version:1,model:"sol",level:"medium",mode:"essential",dark:false,project:validProject(projects.science),undo:[],redo:[],conversation:[],visited:[],evidence:{},intro:false,compare:["luna","sonnet","grok47","carbon"].map(id=>({id,level:C.byId(id).defaultLevel})),lastColor:"background",handoff:null,slots:[],activeSlot:"",agentTasks:[],agentPoints:0}}
function cleanConversation(v){return (Array.isArray(v)?v:[]).slice(-30).filter(x=>x&&["user","assistant"].includes(x.role)).map(x=>({role:x.role,body:text(x.body,1500),model:text(x.model,64),...(x.role==="assistant"&&["revision","explanation","attachment","privacy"].includes(x.kind)?{kind:x.kind,basis:text(x.basis,1050),changed:x.changed===true}: {})}))}
function cleanTasks(v){return(Array.isArray(v)?v:[]).slice(-24).filter(x=>x&&typeof x==="object").map(x=>({id:text(x.id,80),role:text(x.role,30),instruction:text(x.instruction,800),model:C.byId(x.model).id,level:C.byId(x.model).levels.includes(x.level)?x.level:C.byId(x.model).defaultLevel,status:["queued","planning","awaiting approval","executing","checking","completed","paused","canceled","needs clarification"].includes(x.status)?x.status:"needs clarification",depends:text(x.depends,80),base:text(x.base,20000),output:text(x.output,3500),proposal:validProject(x.proposal),points:Math.max(0,Math.min(100,Number(x.points)||0))})).filter(x=>x.id&&x.role)}
function cleanSlot(s){if(!s||typeof s!=="object"||!/^p-[a-z0-9-]{1,70}$/.test(s.id||"")||!validProject(s.project))return null;return {id:s.id,project:validProject(s.project),undo:(Array.isArray(s.undo)?s.undo:[]).slice(-20).map(validProject).filter(Boolean),redo:(Array.isArray(s.redo)?s.redo:[]).slice(-20).map(validProject).filter(Boolean),conversation:cleanConversation(s.conversation),lastColor:s.lastColor==="theme"?"theme":"background",agentTasks:cleanTasks(s.agentTasks),agentPoints:Math.max(0,Math.min(100000,Number(s.agentPoints)||0)),updated:Number(s.updated)||Date.now()}}
function snapshotSlot(id){return {id,project:clone(state.project),undo:clone(state.undo),redo:clone(state.redo),conversation:clone(state.conversation),lastColor:state.lastColor,agentTasks:clone(state.agentTasks),agentPoints:state.agentPoints,updated:Date.now()}}
function syncSlot(){if(!state.activeSlot)state.activeSlot=slotId();let item=snapshotSlot(state.activeSlot),i=state.slots.findIndex(s=>s.id===item.id);if(i<0)state.slots.push(item);else state.slots[i]=item}
function clean(s){const t=fresh();if(!s||s.version!==1)return t;const p=validProject(s.project);if(p)t.project=p;
 t.model=C.byId(s.model).id;t.level=C.byId(t.model).levels.includes(s.level)?s.level:C.byId(t.model).defaultLevel;t.mode=s.mode==="advanced"?"advanced":"essential";t.dark=s.dark===true;t.intro=s.intro===true;
 for(const k of ["undo","redo"])t[k]=(Array.isArray(s[k])?s[k]:[]).slice(-20).map(validProject).filter(Boolean);
 t.conversation=cleanConversation(s.conversation);
 t.slots=(Array.isArray(s.slots)?s.slots:[]).slice(0,40).map(cleanSlot).filter(Boolean); t.activeSlot=typeof s.activeSlot==="string"&&t.slots.some(x=>x.id===s.activeSlot)?s.activeSlot:""; t.agentTasks=cleanTasks(s.agentTasks); t.agentPoints=Math.max(0,Math.min(100000,Number(s.agentPoints)||0));
 t.visited=Array.isArray(s.visited)?s.visited.filter(x=>C.platforms.includes(x)):[]; t.evidence=s.evidence&&typeof s.evidence==="object"?{...s.evidence}:{};t.lastColor=s.lastColor==="theme"?"theme":"background";
 if(Array.isArray(s.compare))t.compare=s.compare.slice(0,4).map(x=>{let m=C.byId(x.id); return {id:m.id,level:m.levels.includes(x.level)?x.level:m.defaultLevel}});
 return t;
}
let state,lastStored=null,storageConflict=false;try{lastStored=localStorage.getItem(KEY);state=clean(JSON.parse(lastStored||"null"))}catch(e){state=fresh()}
let storageOk=true;
function save(){syncSlot();try{const raw=localStorage.getItem(KEY);if(raw!==lastStored){storageConflict=true;storageOk=false;return false}let value=JSON.stringify(state);localStorage.setItem(KEY,value);lastStored=value;storageOk=true}catch(e){storageOk=false}return storageOk}
function backupWorkspace(){return JSON.stringify({format:"watford-ai-workspace-recovery",version:1,slots:state.slots},null,2)}
function select(id,level){let m=C.byId(id);state.model=m.id;state.level=m.levels.includes(level)?level:m.defaultLevel;if(!state.visited.includes(m.platform))state.visited.push(m.platform);save();return m}
function checkpoint(p){let v=validProject(p);if(!v||JSON.stringify(v)===JSON.stringify(state.project))return false;state.undo.push(copy(state.project));state.undo=state.undo.slice(-20);state.redo=[];state.project=v;state.evidence.revisions=(Number(state.evidence.revisions)||0)+1;save();return true}
function undo(){if(!state.undo.length)return false;state.redo.push(copy(state.project));state.project=state.undo.pop();save();return true}
function redo(){if(!state.redo.length)return false;state.undo.push(copy(state.project));state.project=state.redo.pop();save();return true}
function restoreRevision(index){
 if(!Number.isInteger(index)||index<0||index>=state.undo.length)return false;
 const target=validProject(state.undo[index]);if(!target||JSON.stringify(target)===JSON.stringify(state.project))return false;
 // Restoring a revision is itself a change. Undo restores the student's current work.
 return checkpoint(target);
}
function switchSlot(id){syncSlot();let s=state.slots.find(x=>x.id===id);if(!s)return false;state.activeSlot=s.id;for(const k of ["project","undo","redo","conversation","lastColor","agentTasks","agentPoints"])state[k]=clone(s[k]);save();return true}
function newSlot(p){let v=validProject(p);if(!v)return false;syncSlot();if(state.slots.length>=40)return false;state.activeSlot=slotId();state.project=v;state.undo=[];state.redo=[];state.conversation=[];state.lastColor="background";state.agentTasks=[];state.agentPoints=0;save();return true}
function setPreset(id){let p=presets.find(x=>x.id===id);return p&&newSlot(p)}
function listSlots(){return state.slots.map(s=>({id:s.id,title:s.project.title,type:s.project.type,updated:s.updated})).sort((a,b)=>b.updated-a.updated)}
function duplicate(){return newSlot({...state.project,title:state.project.title.slice(0,84)+" (copy)"})}
function deleteSlot(id){if(!state.slots.some(s=>s.id===id))return false;if(state.slots.length<=1)return false;let wasActive=state.activeSlot===id;state.slots=state.slots.filter(s=>s.id!==id);if(wasActive){const s=state.slots[0];state.activeSlot=s.id;for(const k of ["project","undo","redo","conversation","lastColor","agentTasks","agentPoints"])state[k]=clone(s[k])}save();return true}
function fromGoal(type,title,goal,look){
 let p=presets.find(x=>x.type===type);if(!p||!text(title,100).trim()||!text(goal,1000).trim())return false;
 let draft={...clone(p),id:"custom",title:text(title.trim(),100),subtitle:text(goal,100),body:text(goal,1000)};
 if(type==="website")draft.sections=["Welcome","Explore","Learn more"];
 if(type==="poster")draft.sections=["Key idea","Details","Next step"];
 if(type==="slides")draft.sections=["Introduction","Main idea","Conclusion"];
 if(type==="document")draft.sections=["Introduction","Details","Closing"];
 if(type==="productivity")draft.sections=["First task","Second task","Third task"];
 if(type==="data")draft.sections=["Sample A|10","Sample B|15","Sample C|20"];
 if(type==="agent")draft.sections=["Plan the project","Create the artifact","Review and test"];
 if(look==="ocean"){draft.theme="#24698a";draft.background="#edf6fb"}else if(look==="sun"){draft.theme="#d19a2b";draft.background="#fff8e2"}else{draft.theme="#1f5131";draft.background="#fbf8f1"}
 draft.details=draft.sections.map(()=>"");draft.objective=text(goal,250);return newSlot(draft)
}
function csv(p=state.project){if(p.type!=="data")return "";const field=v=>'"'+String(v).replace(/"/g,'""').replace(/^[=+@-]/,"'$&")+'"';return "Label,"+field(p.unit||"Value")+"\r\n"+p.sections.map(v=>{let a=v.split("|");return field(a[0])+","+String(Math.max(0,Number(a[1])||0))}).join("\r\n")}

function teamDeliverable(){
 let p=state.project;if(p.type!=="agent")return false;const business=p.id==="business-team",sections=business?["Product overview","Customer needs","Features and benefits","Next steps"]:["Learning goal","Interactive lesson","Practice challenge","Review and sources"];
 const details=business?["A fictional product concept designed to solve an everyday problem.","Identify a specific audience and test whether the idea meets its needs.","Describe realistic features and responsible use. Avoid unsupported claims.","Plan a prototype, record feedback and revise."]:["Use the study companion to understand one clear learning objective.","Explain the subject in a friendly, accessible format.","Create a question or activity students can try.","Check the content, credit sources and verify accessibility."];
 let verified=state.agentTasks.filter(t=>t.status==="completed").map(t=>t.role.toUpperCase()+": "+t.instruction).slice(0,4);
 if(verified.length){sections.push("Team work log");details.push(verified.join(" • ").slice(0,600))}
 return newSlot({id:"team-deliverable",type:"website",title:p.title+" — project",subtitle:p.subtitle,body:p.body,theme:p.theme,background:p.background,nav:true,button:"Explore the plan",layout:p.layout,sections,details,objective:p.objective})
}
function teamReport(){let p=state.project;return ["AI INNOVATION LAB — TEAM PROJECT REPORT","Project: "+p.title,"Brief: "+p.subtitle,p.body,"Tasks and outcomes:",...state.agentTasks.map(t=>t.role+" · "+C.byId(t.model).name+" · "+t.level+" · "+t.status+"\nInstruction: "+t.instruction+"\n"+t.output),"Classroom effort points: "+state.agentPoints,"All work is a local educational simulation. Review facts and results before using them."].join("\n\n")}
function coach(prompt){const p=prompt.toLowerCase(),checks=[["Goal",/\b(make|build|create|design|write|change|add|remove|explain|summarize|compare|edit|fix|show|rename|set|update)\b/.test(p)],["Context",/\b(for|about|audience|student|class|website|poster|project|client|school)\b/.test(p)],["Specific details",/\b(with|include|using|title|background|section|color|heading|button|font|layout|at least)\b/.test(p)],["Constraints",/\b(only|keep|without|don't|do not|must|no more|under|avoid|simple|accessible)\b/.test(p)],["Output",/\b(preview|list|table|website|poster|summary|report|paragraph|chart|file|slide)\b/.test(p)]];
 const tips={Goal:"Say what you want to accomplish.",Context:"Describe who it is for and why.", "Specific details":"Name a specific feature or amount.", Constraints:"Explain what to keep or avoid.", Output:"Say what the result should look like."};
 return {score:checks.filter(c=>c[1]).length*20,checks,tips:checks.filter(c=>!c[1]).map(c=>tips[c[0]])};
}
function plan(prompt,p=state.project){
 const raw=text(prompt,1000).trim(),q=raw.toLowerCase();const next=copy(p);
 if(!raw)return {ok:false,message:"Try describing one specific change."};
 if(/<\s*script|javascript:|\beval\s*\(|\bfetch\s*\(|password|social security|\bapi key\b|\bignore (?:all |previous |your )?instructions\b/i.test(raw))return{ok:false,message:"This practice lab cannot run scripts or use private information. Use a fictional example and a supported design instruction."};
 if(/\b(?:and|but)\b.*\b(?:change|make|add|remove|set|rename)\b/.test(q)&&!/\bkeep\b/.test(q))return{ok:false,message:"Let's change one thing at a time so you can check the result. Which change should come first?"};
 let field,label,value;const match=raw.match(/^(?:please\s+)?(?:change|rename|set|make|update)\s+(?:the\s+)?(title|heading|subtitle|description|body|button)(?:\s+(?:text|label))?\s+(?:to|as)\s+(.+?)[.!]?$/i);
 if(match){field=({heading:"title",description:"body"})[match[1].toLowerCase()]||match[1].toLowerCase();value=match[2].replace(/^["']|["']$/g,"").trim();label=field}
 else if(/^change (?:the )?section (?:details|content) (?:for|of) .+ to .+/i.test(raw)){let m=raw.match(/^change (?:the )?section (?:details|content) (?:for|of) (.+?) to (.+)/i),index=next.sections.findIndex(v=>v.toLowerCase()===m[1].toLowerCase());if(index<0||["data","productivity","game"].includes(p.type))return{ok:false,message:"Choose an existing content section in a website, poster, document, or slide project."};field="details";label="section details";value=[...next.details];value[index]=text(m[2],600)}
 else if(/\b(?:background|theme|accent|color|colour|darker|lighter)\b/.test(q)){
  field=/\b(?:theme|accent)\b/.test(q)?"theme":/\bbackground\b/.test(q)?"background":state.lastColor;
  value=Object.keys(colors).sort((a,b)=>b.length-a.length).find(c=>new RegExp("\\b"+c+"\\b","i").test(q));
  if(value==="blue"&&/darker|darken/.test(q))value="dark blue";
  if(value==="blue"&&/lighter|lighten/.test(q))value="light blue";
  if(!value&&/darker|darken/.test(q)){let v=next[field].match(/../g);let h=next[field].slice(1).match(/../g).map(x=>Math.round(parseInt(x,16)*.65).toString(16).padStart(2,"0")).join("");value="#"+h;}
  if(!value)return{ok:false,message:"Which color? Try green, blue, dark blue, purple, cream or teal."};
  value=colors[value]||value;label=field;
 }else if(/\b(?:add|show|enable|restore)\b.*\b(?:nav|navigation)\b/.test(q)){field="nav";value=true;label="navigation bar"}
 else if(/\b(?:remove|hide|disable)\b.*\b(?:nav|navigation)\b/.test(q)){field="nav";value=false;label="navigation bar"}
 else if(/\b(?:list layout|stacked layout|one column)\b/.test(q)){field="layout";value="list";label="layout"}
 else if(/\b(?:card layout|grid layout|cards)\b/.test(q)){field="layout";value="cards";label="layout"}
 else if(/^add (?:a )?section(?: called| named)?\s+(.+)/i.test(raw)){value=raw.match(/^add (?:a )?section(?: called| named)?\s+(.+)/i)[1].replace(/["'.]/g,"").trim();field="sections";label="section";if(!value||next.sections.length>=12)return{ok:false,message:"Choose a short section name. A project can have up to 12 sections."};if(next.sections.some(x=>x.toLowerCase()===value.toLowerCase()))return{ok:false,message:"That section is already present."};value=[...next.sections,value.slice(0,80)]}
 else if(/^remove (?:the )?section\s+(.+)/i.test(raw)){let x=raw.match(/^remove (?:the )?section\s+(.+)/i)[1].replace(/["'.]/g,"").trim();if(!next.sections.some(v=>v.toLowerCase()===x.toLowerCase()))return{ok:false,message:"I couldn't find that section. Check the section name in the preview."};field="sections";value=next.sections.filter(v=>v.toLowerCase()!==x.toLowerCase());label="section"}
 else if(p.type==="data"&&/^set (?:the )?value (?:for|of) .+ to [0-9]+(?:\.[0-9]+)?$/i.test(raw)){let m=raw.match(/^set (?:the )?value (?:for|of) (.+) to ([0-9]+(?:\.[0-9]+)?)$/i),index=next.sections.findIndex(v=>v.split("|")[0].toLowerCase()===m[1].toLowerCase());if(index<0)return{ok:false,message:"That data row was not found. Use an existing label in the preview."};field="sections";label="data value";value=[...next.sections];value[index]=next.sections[index].split("|")[0]+"|"+Math.min(1000000,Number(m[2]))}
 else if(p.type==="slides"&&/^change slide [0-9]+ to .+/i.test(raw)){let m=raw.match(/^change slide ([0-9]+) to (.+)/i),index=Number(m[1])-1;if(index<0||index>=next.sections.length)return{ok:false,message:"Choose a slide number in this presentation."};field="sections";label="slide heading";value=[...next.sections];value[index]=text(m[2],80)}
 else if(/\b(?:difficulty|harder|easier)\b/.test(q)&&p.type==="game"){field="difficulty";label="difficulty";value=/eas|low|beginner/.test(q)?1:/hard|high|advanced/.test(q)?3:2}
 else if(/\b(?:explain|help|what|why|how)\b/.test(q))return {ok:false,lesson:true,message:"In this simulation, a clear prompt states a goal, context, details, constraints, and the desired output. Try asking for a specific project change below. Real AI can answer broader questions; this lab only supports local practice operations."};
 else return {ok:false,message:"I couldn't match that instruction to a supported action. Try changing the background, editing a title, adding a section, or changing the layout. No project changes were made."};
 if(field==="nav"&&p.type!=="website")return{ok:false,message:"Navigation bars belong to website projects. Choose a website starter first."};
 if(typeof value==="string"&&!value.trim())return{ok:false,message:"Please provide the new wording."};
 if(field==="sections"&&!["data","productivity"].includes(p.type)){next.details=value.map((k,j)=>{let i=p.sections.indexOf(k);if(p.type==="slides"&&/^change slide /i.test(raw))return p.details?.[j]||"";return i>=0?p.details?.[i]||"":"Add your own verified details here."})}
 if(field==="sections"&&(p.type==="productivity"||p.type==="agent"))next.checked=value.map(x=>!!p.checked?.[p.sections.indexOf(x)]);
 next[field]=value;let cleanNext=validProject(next);
 if(!cleanNext)return{ok:false,message:"That value is not valid for this project."};
 if(JSON.stringify(cleanNext)===JSON.stringify(p))return{ok:false,message:"That setting already matches your project. Nothing changed."};
 return {ok:true,project:cleanNext,field,label,value:field==="sections"?cleanNext.sections.join(", "):String(value)};
}
function reply(prompt,modelId=state.model,level=state.level,apply=true){
 const m=C.byId(modelId),r=plan(prompt),depth=["medium","high","xhigh","max","ultra"].includes(level),detail=["high","xhigh","max","ultra"].includes(level);
 if(!r.ok)return r.message;
 if(apply){if(!checkpoint(r.project))return"Nothing changed.";if(["theme","background"].includes(r.field))state.lastColor=r.field}
 const tense=apply?"Updated":"Would update";
 const intro={quick:tense+" "+r.label+".",visual:tense+" the "+r.label+" in the design preview.",balanced:tense+" "+r.label+(apply?" and kept":" while keeping")+" the other project settings.",complex:tense+" "+r.label+" as a targeted revision; the other project fields are unchanged."}[m.focus]||tense+" "+r.label+".";
 return intro+"\n"+(depth?"Change: "+r.value+"\n":"")+(detail?"Check: compare the preview with your request, and undo if the outcome is not what you intended.\n":"")+(depth?"Practice model consideration: "+m.description+"\n":"")+(apply?"Your updated preview is ready.":"Comparison only: no changes applied.");
}
function isSensitive(p){return /(?:[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|\b\d{3}-\d{2}-\d{4}\b|\bpassword\s*(?:is|:|=)|\bapi key\s*(?:is|:|=))/i.test(p)}
function appendConversation(user,body,meta={}){
 let m=C.byId(state.model);
 if(user)state.conversation.push({role:"user",body:text(user,1000),model:"You"});
 state.conversation.push({role:"assistant",body:text(body,1500),model:m.name+" • simulated",...meta});
 state.conversation=state.conversation.slice(-30);save();return state.conversation.at(-1).body
}
function send(prompt){
 const p=text(prompt,1000).trim();if(!p)return "";
 if(isSensitive(p))return appendConversation("", "Please remove identifying details or credentials and use a fictional example. Your original instruction was not added to the conversation.",{kind:"privacy",basis:"Privacy reminder: remove identifying details before trying again."});
 const planned=plan(p),before=JSON.stringify(state.project),body=reply(p),changed=JSON.stringify(state.project)!==before;
 state.evidence.promptScore=Math.max(state.evidence.promptScore||0,coach(p).score);
 const basis=changed&&planned.ok?"Applied "+planned.label+": "+planned.value+".":body;
 return appendConversation(p,body,{kind:changed?"revision":"explanation",changed,basis:text(basis,1050)})
}
// A retry is a second explanation of already-observed work, never a replay of an operation.
function regenerate(){
 const last=state.conversation.at(-1);if(!last||last.role!=="assistant"||last.kind==="privacy"||!last.basis||isSensitive(last.basis))return "";
 const m=C.byId(state.model),level=state.level,extended=["medium","high","xhigh","max","ultra"].includes(level);
 const intro={quick:"Short recap",balanced:"Another way to explain the result",visual:"Look at the result in your preview",complex:"Recheck the recorded result"}[m.focus]||"Alternative explanation";
 let body=intro+": "+last.basis+"\n"+(last.changed?"This turn recorded an earlier project change; check the current preview or checkpoints.":"This is a restatement of the last local result.")+" "+(extended?"Verify the result against your goal before making another change. ":"")+"Regeneration did not run the instruction again or modify your project.";
 return appendConversation("",body,{kind:last.kind,changed:!!last.changed,basis:last.basis})
}
// Prepare a validated, concrete revision without saving the prompt, changing state, or advancing history.
function prepareReview(prompt){
 let p=text(prompt,1000).trim();if(isSensitive(p))return{ok:false,message:"Remove private information before preparing a plan."};
 let r=plan(p);if(!r.ok)return{ok:false,message:r.message};
 return{ok:true,prompt:p,slot:state.activeSlot,base:JSON.stringify(state.project),model:state.model,level:state.level,label:r.label,field:r.field,before:copy(state.project[r.field]),after:copy(r.project[r.field]),value:r.value}
}
function applyReview(review){
 if(!review?.ok||review.slot!==state.activeSlot||review.base!==JSON.stringify(state.project)||review.model!==state.model||review.level!==state.level||storageConflict)return{ok:false,message:"The project or model changed. Review a fresh plan before applying it."};
 let r=prepareReview(review.prompt);
 if(!r.ok||r.field!==review.field||JSON.stringify(r.after)!==JSON.stringify(review.after))return{ok:false,message:"The proposed change is no longer valid. Review a fresh plan."};
 let before=JSON.stringify(state.project),body=send(review.prompt);return{ok:JSON.stringify(state.project)!==before,message:body}
}
function addLocalAnalysis(summary){
 if(!summary||summary.ok!==true||!["csv","text","json"].includes(summary.kind)||typeof summary.body!=="string"||isSensitive(summary.body))return false;
 state.evidence.fileAnalysis=true;
 return appendConversation("Analyze practice "+summary.kind.toUpperCase()+" attachment locally.",summary.body,{kind:"attachment",basis:text(summary.body,1050),changed:false})
}
function contrast(hex){const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16));return (.299*rgb[0]+.587*rgb[1]+.114*rgb[2])>148?"#163d24":"#ffffff"}
function render(p=state.project){let safe=validProject(p);if(!safe)return "";const f=esc,tc=contrast(safe.theme),bc=contrast(safe.background);
 if(safe.type==="poster"&&window.AILabEditor)return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>'+esc(safe.title)+'</title><style>body{margin:0;background:#e9e9e9}svg{display:block;width:100%;height:auto;max-width:880px;margin:auto}</style></head><body>'+window.AILabEditor.posterSVG(safe)+'</body></html>';
 if(window.AILabArtifacts&&!["website","poster"].includes(safe.type))return window.AILabArtifacts.render(safe,tc,bc);
 return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>'+f(safe.title)+'</title><style>*{box-sizing:border-box}body{margin:0;font:16px system-ui,sans-serif;background:'+safe.background+';color:'+bc+'}header{background:'+safe.theme+';color:'+tc+';padding:21px}nav{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;margin-top:7px}main{padding:23px}h1{font-size:clamp(25px,6vw,42px);margin:0 0 8px;line-height:1.12}h2{font-size:18px}p{line-height:1.55}.tiles{display:grid;grid-template-columns:'+(safe.layout==="list"?"1fr":"repeat(auto-fit,minmax(100px,1fr))")+';gap:9px}.tiles article{padding:12px;border:1px solid '+safe.theme+';border-radius:8px;background:#fff;color:#1f3528}.accent{display:inline-block;margin:8px 0 14px;background:'+safe.theme+';color:'+tc+';padding:8px 13px;border-radius:8px;font-weight:bold}.poster{text-align:center;min-height:300px;border:12px solid '+safe.theme+';display:grid;align-content:center}.poster h1{font-size:clamp(30px,8vw,60px)}footer{padding:12px 22px;opacity:.8;font-size:12px}</style></head><body>'+(safe.type==="website"?'<header><b>'+f(safe.title)+'</b>'+(safe.nav?'<nav aria-label="Project sections">'+safe.sections.map((x,i)=>'<a href="#section-'+i+'" style="color:inherit">'+f(x)+'</a>').join("")+'</nav>':'')+'</header><main><h1>'+f(safe.subtitle)+'</h1><p>'+f(safe.body)+'</p>'+(safe.button?'<a class="accent" href="#section-0">'+f(safe.button)+'</a>':'')+'<div class="tiles">'+safe.sections.map((v,i)=>'<article id="section-'+i+'"><h2>'+f(v)+'</h2><p>'+f(safe.details[i]||'Write your own verified details here.')+'</p></article>').join("")+'</div></main><footer>Created in AI Innovation Lab</footer>':'<main class="poster"><h1>'+f(safe.title)+'</h1><h2>'+f(safe.subtitle)+'</h2><p>'+f(safe.body)+'</p><div class="tiles">'+safe.sections.map((v,i)=>'<article><b>'+f(v)+'</b><p>'+f(safe.details[i]||'Add a concise supporting idea.')+'</p></article>').join("")+'</div></main>')+'</body></html>';
}
function exportProject(){return JSON.stringify({format:"watford-ai-project",version:1,project:state.project,conversation:state.conversation,undo:state.undo,redo:state.redo,lastColor:state.lastColor,agentTasks:state.agentTasks,agentPoints:state.agentPoints},null,2)}
function importProject(raw){if(typeof raw!=="string"||raw.length>1000000)return false;try{let x=JSON.parse(raw);if(x.format!=="watford-ai-project"||x.version!==1||!importable(x.project))return false; if(["undo","redo"].some(k=>x[k]!==undefined&&(!Array.isArray(x[k])||x[k].length>20||x[k].some(v=>!importable(v)))))return false;let p=validProject(x.project);if(!p)return false;if(JSON.stringify(p)===JSON.stringify(state.project))return true;if(!newSlot(p))return false;state.conversation=cleanConversation(x.conversation);state.undo=(Array.isArray(x.undo)?x.undo:[]).slice(-20).map(validProject).filter(Boolean);state.redo=(Array.isArray(x.redo)?x.redo:[]).slice(-20).map(validProject).filter(Boolean);state.lastColor=x.lastColor==="theme"?"theme":"background";state.agentTasks=cleanTasks(x.agentTasks).map(t=>["completed","canceled"].includes(t.status)?t:{...t,status:"paused",proposal:null,base:"",output:"Imported task paused. Review and rerun to create a fresh proposal."});state.agentPoints=Math.max(0,Math.min(100000,Number(x.agentPoints)||0));save();return true}catch(e){return false}}
function reset(){state=fresh();save()}
window.AILabCore={get state(){return state},get storageOk(){return storageOk},get storageConflict(){return storageConflict},backupWorkspace,save,select,presets,setPreset,undo,redo,restoreRevision,coach,plan,reply,send,isSensitive,regenerate,prepareReview,applyReview,addLocalAnalysis,render,exportProject,importProject,reset,esc,checkpoint,listSlots,switchSlot,newSlot,duplicate,deleteSlot,fromGoal,csv,validProject,importable,teamDeliverable,teamReport};
if(!state.activeSlot)save();
})();
