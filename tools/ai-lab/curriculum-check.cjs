const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const memory={};let c={window:{},localStorage:{getItem:k=>memory[k]||null,setItem:(k,v)=>memory[k]=v},console};vm.createContext(c);
for(let f of ["catalog","projects","artifacts","core","agents","tools","curriculum"])vm.runInContext(fs.readFileSync("js/academy/ai/"+f+".js","utf8"),c);
const {AILabCore:K,AILabCurriculum:M,AILabAgents:G,AILabTools:T,AILabCatalog:C}=c.window;
assert.equal(M.missions.length,20);let complete=0;
const prep=(s,fields)=>{Object.assign(s.fields,fields);s.fields.composed=["goal","context","details","constraints","output"].map(k=>k.toUpperCase()+": "+(s.fields[k]||"")).join("\n")};
const apply=(d,s,...prompts)=>prompts.forEach(p=>assert(M.apply(d,s,p),d.title+": "+s.feedback));
for(let d of M.missions){let s=M.get(d);assert(!M.ready(d,s),d.title+" must start incomplete");s.reflection="I learned to check evidence and work responsibly.";
 switch(d.number){
 case 6:prep(s,{goal:"Build a science website",context:"For seventh grade students",details:"Include two sections and readable text",constraints:"Avoid private details",output:"An interactive project preview"});break;
 case 7:apply(d,s,"Make the background blue for seventh grade students with a readable preview, keep the title.");break;
 case 8:prep(s,{goal:"Create a library website",context:"For middle school readers",details:"Use a simple layout with three sections",constraints:"No private student names",output:"A website preview for review"});break;
 case 9:apply(d,s,"Make the background blue","Make the background dark blue");break;
 case 10:s.compared=[{model:"sol",level:"low",response:"Example"},{model:"opus56",level:"medium",response:"Example"}];s.fields.pick="sol";s.fields.reason="A focused task doesn't need the highest effort.";break;
 case 11:apply(d,s,"Change the title to Garden Club","Add a section called News");s.exported=true;break;
 case 12:apply(d,s,"Change the title to School Open House","Change the theme to dark blue");s.checkedAfter=true;break;
 case 13:apply(d,s,"Change the title to Star Adventure","Make the game harder");s.checkedAfter=true;s.fields.played="yes";break;
 case 14:Object.assign(s.fields,{analyzed:"yes",total:"52",mean:"13",max:"D"});break;
 case 15:s.checkedBefore=true;apply(d,s,"Add a navigation bar");s.checkedAfter=true;break;
 case 16:Object.assign(s.fields,{model:"sol",simple:"low",complex:"high",reason:"A difficult project needs additional verification."});break;
 case 17:Object.assign(s.fields,{to:"opus56",title:"yes",settings:"yes",private:"",transferred:"yes"});break;
 case 18:Object.assign(s.fields,{format:"csv",file:T.sampleCSV,analyzed:"yes",answer:"4"});break;
 case 19:case 22:{
 assert(K.newSlot({...s.old,title:"Mission "+d.number+" practice site"}));s.taskSlot=K.state.activeSlot;s.old=JSON.parse(JSON.stringify(K.state.project));
 let p=G.create("planning","Plan this project","sol","low");G.advance(p.id);G.advance(p.id);G.execute(p.id);G.finish(p.id);
 let dev=G.create("developer","Add a section called Resources","sol","medium",p.id);G.advance(dev.id);G.advance(dev.id);assert(G.approve(dev.id).ok);G.finish(dev.id);
 if(d.number===22){let test=G.create("testing","Test actual site","sol","high",dev.id);G.advance(test.id);G.advance(test.id);G.execute(test.id);G.finish(test.id)}
 s.agentChecked=true;break}
 case 20:Object.assign(s.fields,{model:"sol",effort:"low",count:"1"});apply(d,s,"Change the title to Discovery Lab");s.checkedAfter=true;break;
 case 21:s.sources=G.search("solar renewable energy");s.fields.correction="Solar panels produce different electrical output depending on sunlight and conditions.";break;
 case 23:apply(d,s,"Change the title to Garden Club","Add a section called Meeting Times");s.exported=true;break;
 case 24:s.checkedBefore=true;apply(d,s,"Remove the section About","Add a section called About Us","Add a navigation bar");s.checkedAfter=true;break;
 case 25:prep(s,{goal:"Build a school club website",context:"Seventh grade students",details:"Include title and resources",constraints:"No personal details",output:"Download the completed website",model:"sol",effort:"medium",modelReason:"A balanced model is suitable for this website task.",verifyReason:"I verified navigation and the new title, but content should be fact checked.",responsible:"yes"});apply(d,s,"Change the title to My Learning Lab","Add a section called Discoveries");s.checkedAfter=true;s.exported=true;assert.equal(M.score(s).total,100);break
 }
 let failures=M.conditions(d,s).filter(x=>!x.ok);assert.equal(failures.length,0,d.title+": "+JSON.stringify(failures));assert(M.ready(d,s),d.title+" completion");M.set(d,s);complete++;
}
console.log("PASS: all "+complete+" advanced mission success check paths, real project changes, agent dependencies/approval, calculation, capstone 100-point evidence.");
