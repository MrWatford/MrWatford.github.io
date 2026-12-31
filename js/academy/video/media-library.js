/* Stock library utilities: no external student data, local-only favorites. */
(function(root,factory){const a=factory();if(typeof module==="object"&&module.exports)module.exports=a;else root.WatfordVideoLibrary=a;})(globalThis,function(){
"use strict";
const KEY="watford-video-library-favorites-v1";
function favorites(storage=globalThis.localStorage){try{const p=JSON.parse(storage?.getItem(KEY)||"[]");return new Set(Array.isArray(p)?p.filter(x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,120}$/.test(x)).slice(0,2000):[]);}catch{return new Set();}}
function toggle(id,storage=globalThis.localStorage){const set=favorites(storage);if(set.has(id))set.delete(id);else set.add(id);try{storage.setItem(KEY,JSON.stringify([...set]));}catch{throw Error("This browser could not save favorites on this device.");}return set.has(id);}
function filter(rows,{query="",type="",category="",favorite=false,sort="default"}={},fav=new Set()){
 const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);let result=rows.filter(a=>(!type||a.type===type)&&(!category||a.category===category)&&(!favorite||fav.has(a.id))&&words.every(w=>[a.name,a.category,...(a.tags||[])].join(" ").toLowerCase().includes(w)));
 if(sort==="name")result.sort((a,b)=>a.name.localeCompare(b.name));if(sort==="duration")result.sort((a,b)=>(a.duration||0)-(b.duration||0)||a.name.localeCompare(b.name));return result;
}
function presets(titles,transitions){return [...titles.map(a=>({...a,type:"title",tags:["editable title",a.category]})),...transitions.map(k=>({id:"transition-"+k,name:k.replaceAll("-"," ").replace(/^./,s=>s.toUpperCase()),type:"transition",category:"Transitions",poster:"../../../images/academy/video-stock/presets/transition-"+k+".jpg",tags:["transition","overlap"],creator:"Mr. Watford Video Editing Studio original design",license:"Original editable canvas transition; no external template asset."}))];}
function localPath(src,locationURL){try{const u=new URL(src,locationURL);const loc=new URL(locationURL);return u.origin===loc.origin&&u.pathname.includes("/images/academy/video-stock/")&&/^https?:$/.test(u.protocol)?u.href:null;}catch{return null;}}
return{favorites,toggle,filter,presets,localPath};
});
