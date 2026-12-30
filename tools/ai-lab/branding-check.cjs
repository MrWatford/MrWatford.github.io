const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
let c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync("js/academy/ai/catalog.js","utf8"),c);
const C=c.window.AILabCatalog;assert.equal(Object.keys(C.brands).length,4);
const hashes=new Set();
for(let p of C.platforms){let b=C.brands[p],wrapped=fs.readFileSync("images/academy/ai-platforms/"+b.icon,"utf8"),encoded=wrapped.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)"/);assert(encoded);let buf=Buffer.from(encoded[1],"base64");
assert.equal(buf.subarray(0,8).toString("hex"),"89504e470d0a1a0a");assert(buf.readUInt32BE(16)>=48&&buf.readUInt32BE(20)>=48);assert(b.source.startsWith("https://"));hashes.add(crypto.createHash("sha256").update(buf).digest("hex"))}
assert.equal(hashes.size,4);assert.equal(C.forPlatform("Gemini").length,4);
console.log("PASS: four unique local first-party product icons, catalog provider labels and verified PNG format.");
