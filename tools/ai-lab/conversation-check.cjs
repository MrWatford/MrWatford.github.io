const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
let memory={};function context(){let c={window:{},localStorage:{getItem:k=>memory[k]??null,setItem:(k,v)=>memory[k]=v},console};vm.createContext(c);for(let f of ["catalog","content","projects","artifacts","core","agents","tools"])vm.runInContext(fs.readFileSync("js/academy/ai/"+f+".js","utf8"),c);return c.window}
let w=context(),K=w.AILabCore,T=w.AILabTools;
assert(K.setPreset("portfolio"));const original=JSON.stringify(K.state.project),originalHistory=K.state.undo.length;
let plan=K.prepareReview("Add a section called Explorers");assert(plan.ok);assert.equal(JSON.stringify(K.state.project),original);assert.equal(K.state.undo.length,originalHistory);assert(!K.state.conversation.length);assert(K.applyReview(plan).ok);assert(K.state.project.sections.includes("Explorers"));assert.equal(K.state.undo.length,originalHistory+1);assert(!K.applyReview(plan).ok);let changed=JSON.stringify(K.state.project),history=K.state.undo.length;
const old=K.state.conversation.at(-1).body;assert(K.regenerate());assert.notEqual(K.state.conversation.at(-1).body,old);assert.equal(K.state.undo.length,history);assert.equal(JSON.stringify(K.state.project),changed);assert.equal(K.state.project.sections.filter(x=>x==="Explorers").length,1);
K.select("opus56","high");assert(K.regenerate());assert(K.state.conversation.at(-1).model.includes("Claude"));assert.equal(JSON.stringify(K.state.project),changed);
w=context();K=w.AILabCore;T=w.AILabTools;assert(K.regenerate());assert.equal(JSON.stringify(K.state.project),changed);
let stale=K.prepareReview("Change the title to Stale Plan");K.send("Make the background blue");assert(!K.applyReview(stale).ok);assert.notEqual(K.state.project.title,"Stale Plan");
let modelStale=K.prepareReview("Change the title to Old Model");K.select("grok47","low");assert(!K.applyReview(modelStale).ok);
assert(!K.prepareReview("Change the title to student@example.com").ok);assert(!K.prepareReview("Run <script>alert(1)</script>").ok);
K.send("Change the title to student@example.com");assert(!K.regenerate());assert(!JSON.stringify(K.state.conversation).includes("student@example.com"));
const sample=T.chatAttachment(T.sampleCSV,"csv");assert(sample.ok);assert(sample.body.includes("total 52.00"));assert(sample.body.includes("mean 13.00"));assert(!sample.body.includes("Plant"));assert(K.addLocalAnalysis(sample));assert(K.state.evidence.fileAnalysis);assert(!JSON.stringify(K.state.conversation).includes(T.sampleCSV));assert(K.regenerate());
assert(!T.chatAttachment("name,email\nPerson,person@example.com","csv").ok);
assert(!T.chatAttachment("x".repeat(100001),"text").ok);assert(!T.chatAttachment("fake PDF","pdf").ok);assert(!T.chatAttachment("malformed","json").ok);
const txt=T.chatAttachment("Fictional confidential sample words.","text");assert(txt.ok);assert(txt.body.includes("Words: 4"));assert(!txt.body.includes("confidential"));
assert(T.chatAttachment(T.sampleJSON,"json").ok);assert(!T.chatAttachment(T.sampleJSON,"json").body.includes("School garden"));
console.log("PASS: reviewed plan has no pre-approval side effects; approvals apply once, stale plans fail; regeneration preserves project and history across model change/reload; local attachment statistics, privacy and limits.");
(async()=>{
 const raw=fs.readFileSync("tools/ai-lab/conversation-check.cjs","utf8");
 const local={name:"practice.csv",size:Buffer.byteLength(T.sampleCSV),text:async()=>T.sampleCSV};
 const result=await T.readChatFile(local);assert(result.ok);assert.equal(result.kind,"csv");assert.equal(result.raw,T.sampleCSV);
 assert(!(await T.readChatFile({name:"unsupported.pdf",size:5,text:async()=>""})).ok);
 assert(!(await T.readChatFile({name:"large.txt",size:100001,text:async()=>raw})).ok);
 assert(!(await T.readChatFile({name:"damaged.txt",size:5,text:async()=>{throw Error("unreadable")}})).ok);
 console.log("PASS: local file reader validates extension/size and handles read errors before analysis.");
})().catch(e=>{console.error(e);process.exitCode=1});
