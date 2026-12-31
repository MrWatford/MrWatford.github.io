/* Classroom video grader deterministic checks. No video upload/network required. */
const assert=require("node:assert/strict");
globalThis.WatfordVideoEngine=require("../../js/academy/video/engine.js");
globalThis.WatfordVideoLessons=require("../../js/academy/video/lessons.js");
globalThis.WatfordVideoAssignments=require("../../js/academy/video/assignments.js");
require("../../js/academy/video/classroom-data.js");
const G=require("../../js/academy/video/classroom-grader.js"),E=globalThis.WatfordVideoEngine,L=globalThis.WatfordVideoLessons,A=globalThis.WatfordVideoAssignments,R=globalThis.WatfordClassroomLessons,C=require("../../images/academy/video-stock/catalog.json").assets;
const storage={data:{},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}};
for(const r of R){
 const rule=G.rules(r.id),meta={width:rule.ratio==="9:16"?480:640,height:rule.ratio==="1:1"?640:rule.ratio==="9:16"?854:360,duration:rule.duration?rule.duration[0]:8},partial=G.grade(r.id,meta);
 assert.equal(partial.rows.reduce((n,x)=>n+x.max,0),100);
 assert.equal(partial.checked+partial.pending,100);assert(!partial.full);
 assert(partial.rows.filter(x=>x.status==="pending").every(x=>x.points===null));
 if(rule.duration)assert.equal(G.grade(r.id,{...meta,duration:rule.duration[1]+4}).rows.find(x=>x.label==="Required video length").status,"fix");
 let p=r.stage==="Create"?A.starter(r.source,C):L.createStarter(r.source,C);
 if(E.extent(p)===0){const a=p.assets.find(a=>a.type==="image"||a.type==="video"),e=new E.Engine(p);e.insert(p.tracks[2].id,a.id,0,Math.min(120,a.type==="video"?Math.floor(a.duration*30):120));p=e.project;}
 const hash=Number(r.id).toString(16).padStart(2,"0").repeat(32),actual={width:p.format==="9:16"?480:640,height:p.format==="1:1"?640:p.format==="9:16"?854:360,duration:E.extent(p)/30};
 G.register(r.id,hash,actual,p,{},storage);
 const receipt=G.findReceipt(r.id,hash,actual,storage);assert(receipt);
 assert.equal(G.findReceipt(r.id,"f".repeat(64),actual,storage),null);
 assert.equal(G.findReceipt(r.id,hash,{...actual,width:123},storage),null);
 assert.equal(G.grade(r.id,actual,receipt).checked,100);
}
const e=new E.Engine(L.createStarter("L21",C)),a=L.A;
e.edit("repair order",p=>p.tracks[2].clips.forEach(c=>c.start=[a.forest,a.fern,a.water].indexOf(c.assetId)*120));
const meta={width:854,height:480,duration:12},h="a".repeat(64);
const receipt=G.register("21",h,meta,e.project,{played:true},storage),g=G.grade("21",meta,G.findReceipt("21",h,meta,storage));
assert.equal(g.earned,100);assert.equal(g.pending,0);
assert.equal(G.findReceipt("22",h,meta,storage),null);assert.equal(G.alternateLesson("22",h,storage),"21");
assert.equal(G.grade("21",meta).full,false);
assert(!storage.getItem(G.KEY).includes(e.project.name),"no project name or media");
assert.throws(()=>G.register("21",h,{...meta,duration:120},e.project,{played:true},storage));
console.log("PASS 25 per-lesson point totals, video-only pending, exact export receipts, wrong file rejection, and perfect repaired timeline.");