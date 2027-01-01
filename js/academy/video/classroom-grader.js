/* Local classroom video grading. An export receipt stores ONLY its SHA-256,
   lesson ID, measured dimensions/duration and objective check booleans on this browser.
   No student name, video bytes, remote submissions or final teacher grade. */
(function(root,factory){const api=factory(root.WatfordVideoEngine,root.WatfordVideoLessons,root.WatfordVideoAssignments,root.WatfordClassroomLessons);if(typeof module==="object"&&module.exports)module.exports=api;else root.WatfordVideoGrade=api;})(globalThis,function(E,L,A,rows){
"use strict";
const KEY="watford-video-classroom-grade-v1",LIMIT=40,VERSION=2;
const lesson=id=>rows.find(r=>r.id===id);
const near=(v,target,tolerance)=>Math.abs(v-target)<=tolerance;
const validHash=s=>typeof s==="string"&&/^[a-f0-9]{64}$/i.test(s);
const round=n=>Math.round(n*10)/10;
function spec(id){
 const r=lesson(id);if(!r)throw Error("Choose one of the 25 classroom lessons.");
 let duration=null,ratio=null;
 if(r.stage==="Create"){const a=A.assignments.find(x=>x.id===r.source);duration=a.length;ratio=a.ratio;}
 if(["21","22","23","24","25"].includes(id)){if(["21","25"].includes(id))duration=[12,12];if(id==="24")ratio="9:16";}
 return {r,duration,ratio};
}
function visibleProject(project){
 const p=E.clone(project);
 const solo=p.tracks.some(t=>t.solo);
 for(const t of p.tracks){
   if((solo&&!t.solo)||(t.kind==="visual"&&!t.visible)||(t.kind==="audio"&&(t.muted||p.masterGain===0))){t.clips=[];continue;}
   t.clips=t.clips.filter(c=>t.kind==="audio"?c.props.gain>0:c.props.opacity>0.05);
 }
 return E.validate(p);
}
function checksFor(id,p,events={}){
 const {r}=spec(id);
 E.validate(p);
 if(r.stage==="Create"){
  const filtered=visibleProject(p),result=A.check(r.source,filtered,events);
  return result.tests.slice(2).map(c=>({label:c.label,met:c.met===null?null:!!c.met}));
 }
 const technical=L.check(r.source,p,{events}).results.map(c=>({label:c.text,met:!!c.met,tip:c.hint}));
 // Grade the independently demonstrated skills. Playback is not a second deduction
 // for an earlier missing edit; repair-specific checkboxes do not double-charge one error.
 technical.forEach(c=>{if(/^(Play|Preview your sequence)/.test(c.label))c.met=events.played===true;});
 const main=p.tracks.find(t=>t.name==="Main video")?.clips.slice().sort((a,b)=>a.start-b.start)||[],texts=p.tracks.flatMap(t=>t.clips).filter(c=>c.type==="text"),music=p.tracks.flatMap(t=>t.clips).filter(c=>c.type==="audio"&&p.assets.find(a=>a.id===c.assetId)?.category==="Music");
 if(id==="21")technical[1].met=main.length===3&&main[0].start===0&&main.every((c,i)=>!i||c.start===main[i-1].start+main[i-1].duration);
 if(id==="22")technical[2].met=music.some(c=>c.props.fadeIn>=15&&c.props.fadeOut>=15);
 if(id==="23")technical[2].met=texts.some(c=>c.start===0&&c.duration>=90);
 if(id==="24"){technical[2].met=main.length===3&&main.every(c=>c.props.fit==="contain");technical.shift();}
 return technical;
}
function rules(id){
 const {r,duration,ratio}=spec(id),blank=E.create("Practice",ratio||"16:9");
 const model=checksFor(id,blank,{});const fixed=10+(duration?15:0)+(ratio?10:0),left=100-fixed;
 const weights=model.map((_,i)=>Math.floor((i+1)*left/model.length)-Math.floor(i*left/model.length));
 return {r,duration,ratio,fixed,model:model.map((c,i)=>({...c,max:weights[i]}))};
}
function validMeta(v){return v&&Number.isFinite(v.duration)&&v.duration>0&&v.duration<=901&&Number.isInteger(v.width)&&v.width>0&&v.width<=16384&&Number.isInteger(v.height)&&v.height>0&&v.height<=16384;}
function read(storage){try{const v=JSON.parse(storage?.getItem(KEY)||"[]");return Array.isArray(v)?v.filter(x=>x&&[1,VERSION].includes(x.version)&&validHash(x.hash)&&lesson(x.lessonId)&&validMeta(x.meta)&&Array.isArray(x.results)&&x.results.every(y=>typeof y==="boolean"||y===null)&&Number.isFinite(x.created)).slice(0,LIMIT):[];}catch{return [];}}
function register(id,hash,meta,project,events,storage){
 const {r}=spec(id);if(!validHash(hash)||!validMeta(meta))throw Error("The export could not be verified.");
 const p=E.validate(project),expected=rules(id);
 if(!near(E.extent(p)/E.FPS,meta.duration,Math.max(.4,meta.duration*.04)))throw Error("The export duration doesn't match your project.");
 const results=checksFor(id,p,events).map(x=>x.met);
 if(results.length!==expected.model.length)throw Error("The lesson checks changed.");
 const receipt={version:VERSION,lessonId:r.id,hash:hash.toLowerCase(),meta:{duration:meta.duration,width:meta.width,height:meta.height},results,created:Date.now()};
 const records=read(storage).filter(x=>x.hash!==receipt.hash||x.lessonId!==id);
 storage.setItem(KEY,JSON.stringify([receipt,...records].slice(0,LIMIT)));
 return receipt;
}
function findReceipt(id,hash,meta,storage){
 if(!validHash(hash)||!validMeta(meta))return null;
 const record=read(storage).find(x=>x.lessonId===id&&x.hash===hash.toLowerCase()&&x.results.length===rules(id).model.length&&x.meta.width===meta.width&&x.meta.height===meta.height&&near(x.meta.duration,meta.duration,Math.max(.4,meta.duration*.04)));
 return record||null;
}
function alternateLesson(id,hash,storage){if(!validHash(hash))return null;return read(storage).find(x=>x.lessonId!==id&&x.hash===hash.toLowerCase())?.lessonId||null;}
function resolveLesson(query,activeLesson,activeAssignment){
 const r=lesson(query);
 if(r&&((r.stage==="Create"&&r.source===activeAssignment)||(r.stage!=="Create"&&r.source===activeLesson)))return r.id;
 const bySource=rows.find(x=>x.stage==="Create"?x.source===activeAssignment:x.source===activeLesson);return bySource?.id||null;
}
function grade(id,meta,receipt=null){
 const {r,duration,ratio,model}=rules(id);if(!validMeta(meta))throw Error("Choose a readable exported video.");
 const out=[];
 const add=(label,max,met,tip)=>out.push({label,max,status:met===null?"pending":met?"pass":"fix",points:met===null?null:met?max:0,tip});
 add("Playable video file",10,true,"The browser opened the video and decoded a frame.");
 if(duration){const tolerance=duration[0]===duration[1]?0.45:0.35,met=meta.duration>=duration[0]-tolerance&&meta.duration<=duration[1]+tolerance;add("Required video length",15,met,"Target "+(duration[0]===duration[1]?duration[0]:duration.join("–"))+" seconds; your export is "+round(meta.duration)+" seconds.");}
 if(ratio){const [w,h]=ratio.split(":").map(Number),met=Math.abs(meta.width/meta.height-w/h)/(w/h)<=.025;add("Required video format",10,met,"Target "+ratio+"; your export is "+meta.width+" × "+meta.height+".");}
 // A receipt is only passed by findReceipt after SHA-256 and the decoded metadata match.
 const matched=receipt&&receipt.lessonId===id&&receipt.results?.length===model.length&&receipt.results.every(v=>typeof v==="boolean"||v===null);
 for(let i=0;i<model.length;i++){const c=model[i],alternate=/recorded narration/.test(c.label),met=matched?(alternate&&receipt.version===1?null:receipt.results[i]):null;add(c.label,c.max,met,alternate&&met===null&&matched?"Have your teacher listen to the narration and review the explanation; these points are not deducted.":c.tip||"Review this requirement in the assignment instructions or editor's Check project panel.");}
 const checked=out.filter(x=>x.points!==null).reduce((n,x)=>n+x.max,0),earned=out.reduce((n,x)=>n+(x.points??0),0);
 return {id,title:r.name,checked,earned,pending:100-checked,full:checked===100,rows:out,meta,teacher:"Your teacher separately reviews creativity, accuracy, source credits, storytelling, visual clarity and overall quality. This is a technical practice score, not an official course grade."};
}
return {KEY,VERSION,spec,rules,grade,checksFor,register,findReceipt,alternateLesson,resolveLesson,validMeta,round};
});