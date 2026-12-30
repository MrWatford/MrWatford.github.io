const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),cp=require("node:child_process");
const base="1efcc57736674eba78d4b681e6050f751b4a73c2";
const original=(path)=>cp.execFileSync("git",["show",base+":"+path],{encoding:"utf8"});
const read=path=>fs.readFileSync(path,"utf8");
let mem={};function context(old=false){let ctx={window:{addEventListener(){}},document:{readyState:"loading",body:null,addEventListener(){}},localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v,removeItem:k=>delete mem[k]},setTimeout(){},clearTimeout(){},console};vm.createContext(ctx);for(let file of ["js/academy/departments.js","js/academy/progress.js"])vm.runInContext(old?original(file):read(file),ctx);return ctx.window}
let old=context(true),before=JSON.stringify(old.AcademyCatalog.DEPARTMENTS),oldCert=old.Academy.CERTIFICATES.filter(c=>c.badge!=="academy-master");
old.Academy.complete("start-01",{score:95,xp:50});let history=old.Academy.get().lessons["start-01"];
let now=context(),a=now.Academy,reg=now.AcademyCatalog;
assert.equal(JSON.stringify(reg.DEPARTMENTS.filter(d=>d.id!=="ai")),before);
assert.equal(reg.DEPARTMENTS.find(d=>d.id==="ai").lessons.length,25);
assert.equal(new Set(reg.allLessons().map(l=>l.id)).size,reg.allLessons().length);
assert.deepEqual(JSON.parse(JSON.stringify(a.get().lessons["start-01"])),JSON.parse(JSON.stringify(history)));
assert.equal(a.ACHIEVEMENTS.find(b=>b.id==="academy-master").progress()[1],oldCert.length);
for(let i=1;i<=25;i++)a.complete("ai-"+String(i).padStart(2,"0"),{score:i===25?70:100,xp:75});
assert(!a.get().achievements["ai-specialist"]);a.complete("ai-25",{score:95,xp:150});assert(a.get().achievements["ai-specialist"]);assert(a.CERTIFICATES.some(x=>x.id==="ai-innovation"&&x.supplemental));assert.equal(a.get().lessons["start-01"].best,95);let xp=a.totalXp();a.complete("ai-25",{score:100,xp:150});assert.equal(a.totalXp(),xp);
console.log("PASS: original Academy registry identical, 25 unique AI mission additions, legacy progress preserved, original master rule unchanged, certificate requires 80+, and XP replay not duplicated.");

// Scoped Lab cleanup must not erase old course progress, XP, achievements or project records.
let nonAiBefore=a.get().lessons["start-01"],oldXp=a.get().xp["lesson:start-01"];
a.resetAIProgress();
assert.deepEqual(JSON.parse(JSON.stringify(a.get().lessons["start-01"])),JSON.parse(JSON.stringify(nonAiBefore)));
assert.equal(a.get().xp["lesson:start-01"],oldXp);
assert(!a.isDone("ai-01"));assert(!a.isDone("ai-25"));assert(!a.get().achievements["ai-specialist"]);
assert.equal(Object.keys(a.get().xp).filter(k=>k.startsWith("lesson:ai-")).length,0);
assert.equal(a.get().achievements["first-lesson"],history.first);
console.log("PASS: Lab-only progress reset preserves unrelated lessons, XP and Academy achievements.");
