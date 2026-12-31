/* Local-only storage. The portable format is a bounded binary container, not executable ZIP:
   [8 byte magic][uint32 LE header size][UTF-8 versioned manifest][contiguous media blobs].
   No path extraction, compression or network lookups. */
(function(root,factory){const E=typeof module==="object"&&module.exports?require("./engine.js"):root.WatfordVideoEngine;const api=factory(E);if(typeof module==="object"&&module.exports)module.exports=api;else root.WatfordVideoStorage=api;})(globalThis,function(E){
"use strict";
const MAGIC=new Uint8Array([87,65,84,70,86,73,68,49]),MAX_BYTES=500*1024*1024,MAX_HEADER=8*1024*1024,MAX_ASSETS=2000;
const utf=new TextEncoder(),decoder=new TextDecoder("utf-8",{fatal:true});
const approved={image:new Set(["image/jpeg","image/png","image/webp"]),video:new Set(["video/mp4","video/webm","video/quicktime"]),audio:new Set(["audio/mpeg","audio/wav","audio/ogg","audio/webm","audio/mp4","audio/x-wav"])};
const assert=(q,m)=>{if(!q)throw new Error(m);};
async function hash(blob){const buffer=await blob.arrayBuffer();const x=await crypto.subtle.digest("SHA-256",buffer);return [...new Uint8Array(x)].map(v=>v.toString(16).padStart(2,"0")).join("");}
async function signature(blob,type){
 const b=new Uint8Array(await blob.slice(0,32).arrayBuffer()), ascii=(a,n)=>String.fromCharCode(...b.slice(a,a+n));
 if(type==="image/jpeg")return b[0]===255&&b[1]===216;
 if(type==="image/png")return b[0]===137&&ascii(1,3)==="PNG";
 if(type==="image/webp")return ascii(0,4)==="RIFF"&&ascii(8,4)==="WEBP";
 if(type==="video/mp4"||type==="audio/mp4"||type==="video/quicktime")return ["ftyp","moov","mdat","wide"].includes(ascii(4,4));
 if(type==="video/webm"||type==="audio/webm")return b[0]===0x1a&&b[1]===0x45&&b[2]===0xdf&&b[3]===0xa3;
 if(type==="audio/wav"||type==="audio/x-wav")return ascii(0,4)==="RIFF"&&ascii(8,4)==="WAVE";
 if(type==="audio/ogg")return ascii(0,4)==="OggS";
 if(type==="audio/mpeg")return ascii(0,3)==="ID3"||(b[0]===255&&(b[1]&224)===224);
 return false;
}
async function pack(project,getBlob){
 E.validate(project);const p=E.clone(project),entries=[],buffers=[];let offset=0;
 for(const a of p.assets){const blob=await getBlob(a.id);assert(blob instanceof Blob,"Missing local media: "+a.name);assert(approved[a.type].has(blob.type),"Unsupported local media type");assert(await signature(blob,blob.type),"Invalid media signature");assert(blob.size>0&&offset+blob.size<=MAX_BYTES,"Project package exceeds 500 MB");
  const sha=await hash(blob);assert(!a.hash||a.hash===sha,"Media file changed");a.hash=sha;entries.push({id:a.id,mime:blob.type,offset,length:blob.size,sha256:sha});buffers.push(blob);offset+=blob.size;
 }
 const manifest=utf.encode(JSON.stringify({schema:"watford-video",version:1,project:p,entries}));
 assert(manifest.length<=MAX_HEADER&&manifest.length+offset+12<=MAX_BYTES,"Project package too large");
 const header=new Uint8Array(12);header.set(MAGIC);new DataView(header.buffer).setUint32(8,manifest.length,true);
 return new Blob([header,manifest,...buffers],{type:"application/octet-stream"});
}
async function unpack(blob){
 assert(blob instanceof Blob&&blob.size>=12&&blob.size<=MAX_BYTES,"Invalid or oversized project file");
 const header=new Uint8Array(await blob.slice(0,12).arrayBuffer());assert(MAGIC.every((v,i)=>header[i]===v),"Unrecognized project file");
 const length=new DataView(header.buffer).getUint32(8,true);assert(length>0&&length<=MAX_HEADER&&12+length<=blob.size,"Invalid project header");
 const manifest=JSON.parse(decoder.decode(await blob.slice(12,12+length).arrayBuffer()));
 assert(manifest.schema==="watford-video"&&manifest.version===1,"Unsupported project version");
 const p=E.validate(manifest.project);assert(Array.isArray(manifest.entries)&&manifest.entries.length===p.assets.length&&manifest.entries.length<=MAX_ASSETS,"Missing or excess source media");
 const assets=new Map(p.assets.map(a=>[a.id,a])),media=new Map();let end=0;
 for(const entry of manifest.entries){
  const a=assets.get(entry.id);assert(a&&!media.has(entry.id)&&approved[a.type].has(entry.mime),"Invalid media entry");
  assert(Number.isInteger(entry.offset)&&entry.offset===end&&Number.isInteger(entry.length)&&entry.length>0&&12+length+entry.offset+entry.length<=blob.size,"Invalid media bounds");
  const source=blob.slice(12+length+entry.offset,12+length+entry.offset+entry.length,entry.mime);
  assert(await signature(source,entry.mime),"Invalid media signature");const sha=await hash(source);assert(sha===entry.sha256&&sha===a.hash,"Media integrity check failed");media.set(a.id,source);end+=entry.length;
 }
 assert(12+length+end===blob.size,"Unexpected trailing data");return {project:p,media};
}
function req(r){return new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function finished(t){return new Promise((resolve,reject)=>{t.oncomplete=resolve;t.onabort=()=>reject(t.error||new Error("Database write aborted"));t.onerror=()=>reject(t.error||new Error("Database transaction failed"));});}
function safeSession(raw){
 const lesson=typeof raw?.lesson==="string"&&/^L(?:0[1-9]|1[0-9]|2[0-5])$/.test(raw.lesson)?raw.lesson:null,assignment=typeof raw?.assignment==="string"&&/^(?:B(?:0[1-9]|1[0-2])|I(?:0[1-9]|10)|A0[1-8])$/.test(raw.assignment)?raw.assignment:null,events={};
 for(const k of ["selected","seeked","played","imported","zoomed","moved","undone","redone","trackReordered","saved","reopened","exported","alternate","recorded"])if(raw?.events?.[k]===true)events[k]=true;
 if(typeof raw?.events?.savedProjectId==="string"&&/^[a-z0-9_-]{1,100}$/i.test(raw.events.savedProjectId))events.savedProjectId=raw.events.savedProjectId;
 return{lesson,assignment:lesson?null:assignment,events};
}
class LocalStore{
 constructor(name="WatfordVideoStudio-v1"){this.name=name;this.connection=null;}
 async open(){if(this.connection)return this.connection;const r=indexedDB.open(this.name,1);r.onupgradeneeded=()=>{const db=r.result;db.createObjectStore("projects",{keyPath:"id"});db.createObjectStore("media",{keyPath:["projectId","assetId"]});};this.connection=await req(r);return this.connection;}
 async save(project,media,session=null){
  E.validate(project);const db=await this.open(),t=db.transaction(["projects","media"],"readwrite"),done=finished(t),ps=t.objectStore("projects"),ms=t.objectStore("media");
  ps.put({id:project.id,project:E.clone(project),session:safeSession(session),updated:Date.now()});
  for(const [assetId,blob] of media)if(project.assets.some(a=>a.id===assetId))ms.put({projectId:project.id,assetId,blob});
  await done;return project.id;
 }
 async list(){const db=await this.open();const rows=await req(db.transaction("projects").objectStore("projects").getAll());return rows.map(r=>({id:r.id,name:r.project.name,updated:r.updated})).sort((a,b)=>b.updated-a.updated);}
 async load(id){const db=await this.open(),t=db.transaction(["projects","media"]);const p=await req(t.objectStore("projects").get(id));if(!p)return null;const rows=await req(t.objectStore("media").getAll(IDBKeyRange.bound([id,""],[id,"\uffff"])));return{project:E.validate(p.project),session:safeSession(p.session),media:new Map(rows.map(r=>[r.assetId,r.blob]))};}
 async rename(id,name){const db=await this.open(),t=db.transaction("projects","readwrite"),done=finished(t),ps=t.objectStore("projects"),r=await req(ps.get(id));if(!r){t.abort();await done.catch(()=>{});throw Error("Project not found.");}r.project.name=String(name).trim().slice(0,140)||"Untitled video";E.validate(r.project);r.updated=Date.now();ps.put(r);await done;}
 async usage(){const db=await this.open(),t=db.transaction("media"),cursor=t.objectStore("media").openCursor();return new Promise((resolve,reject)=>{let bytes=0,count=0;cursor.onerror=()=>reject(cursor.error);cursor.onsuccess=()=>{const row=cursor.result;if(!row){resolve({bytes,count});return;}bytes+=row.value.blob?.size||0;count++;row.continue();};});}
 async clearAll(){const db=await this.open(),t=db.transaction(["projects","media"],"readwrite"),done=finished(t);t.objectStore("projects").clear();t.objectStore("media").clear();await done;}
 async remove(id){const db=await this.open(),t=db.transaction(["projects","media"],"readwrite"),done=finished(t);t.objectStore("projects").delete(id);t.objectStore("media").delete(IDBKeyRange.bound([id,""],[id,"\uffff"]));await done;}
 close(){this.connection?.close();this.connection=null;}
}
return {pack,unpack,hash,signature,LocalStore,safeSession,MAX_BYTES};
});


