// Builds the terrain pictures and coastline files for Moving Maps.
// node tools/moving-maps/build-regions.mjs <NASA Blue Marble July 2004, 21600x10800 jpg> <temp folder> [region ids]
import fs from 'node:fs';import {execFile} from 'node:child_process';import {promisify} from 'node:util';import {pathToFileURL} from 'node:url';
import {REGIONS,W,H,frame} from './regions.mjs';import {browser} from './chrome.mjs';
const run=promisify(execFile);const [,,SRC,TMP,...only]=process.argv;const root=new URL('../../history/',import.meta.url).pathname.replace(/%20/g,' ');
const OUT=root+'moving-maps/regions/';const world=JSON.parse(fs.readFileSync(root+'world-explorer/data/geo/world.json')).countries;const water=JSON.parse(fs.readFileSync(root+'world-explorer/data/geo/water-world.json'));
const ids=only.length?only:Object.keys(REGIONS);const PX=60,FW=21600,FH=10800;
async function crop(l,r,t,b,name){const x=Math.max(0,Math.round((l+180)*PX)),y=Math.max(0,Math.round((90-t)*PX)),w=Math.min(FW-x,Math.round((r-l)*PX)),h=Math.min(FH-y,Math.round((t-b)*PX));
 const f=`${TMP}/${name}.jpg`;const a=['-c',h,w,'--cropOffset',y||1,x||1,SRC,'--out',f];await run('/usr/bin/sips',a.map(String),{maxBuffer:1e7});if(Math.max(w,h)>3400)await run('/usr/bin/sips',['-Z','3200',f]);return f}
function dp(p,tol){if(p.length<3)return p;const k=new Uint8Array(p.length);k[0]=k[p.length-1]=1;const s=[[0,p.length-1]];while(s.length){const [a,b]=s.pop();let m=0,q=0;const [ax,ay]=p[a],[bx,by]=p[b],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy);for(let i=a+1;i<b;i++){const d=L?Math.abs(dy*p[i][0]-dx*p[i][1]+bx*ay-by*ax)/L:Math.hypot(p[i][0]-ax,p[i][1]-ay);if(d>m){m=d;q=i}}if(m>tol){k[q]=1;s.push([a,q],[q,b])}}return p.filter((_,i)=>k[i])}
function clip(p){ // Sutherland-Hodgman to the picture plus a margin
 const M=40;const E=[[p=>p[0]>=-M,(a,b)=>ix(a,b,0,-M)],[p=>p[0]<=W+M,(a,b)=>ix(a,b,0,W+M)],[p=>p[1]>=-M,(a,b)=>ix(a,b,1,-M)],[p=>p[1]<=H+M,(a,b)=>ix(a,b,1,H+M)]];
 function ix(a,b,ax,v){const t=(v-a[ax])/(b[ax]-a[ax]);return[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]}
 for(const [inside,cut] of E){const o=[];for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i];const A=inside(a),B=inside(b);if(B){if(!A)o.push(cut(a,b));o.push(b)}else if(A)o.push(cut(a,b))}p=o;if(!p.length)break}return p}
const B=await browser(TMP+'/chr-r',9341);
async function one(id){const f=frame(id);const X=l=>(l-f.l)/f.w*W,Y=a=>(f.t-a)/f.h*H;const parts=[];
 const pieces=f.r>180?[[f.l,180,0],[-180,f.r-360,360]]:[[f.l,f.r,0]];let n=0;for(const [l,r,s] of pieces){const file=await crop(l,r,f.t,f.b,`${id}-${n++}`);parts.push({u:pathToFileURL(file).href,x:X(l+s),w:X(r+s)-X(l+s)})}
 const land=[];for(const c of world)for(const poly of c.p){const ring=poly[0];for(const s of f.r>180?[0,360]:[0]){let p=[];for(let i=0;i<ring.length;i+=2)p.push([X(ring[i]+s),Y(ring[i+1])]);p=clip(dp(p,.55));if(p.length>2){land.push(p.map(q=>[Math.round(q[0]*2)/2,Math.round(q[1]*2)/2]).flat())}}}
 const rivers=[];const lim=f.w<30?9:f.w<75?4:2;for(const r of water.rivers){if(r.rank>lim)continue;for(const l of r.l){let p=[];for(let i=0;i<l.length;i+=2)p.push([X(l[i]),Y(l[i+1])]);if(p.some(q=>q[0]>-20&&q[0]<W+20&&q[1]>-20&&q[1]<H+20))rivers.push(dp(p,.7).map(q=>[Math.round(q[0]*2)/2,Math.round(q[1]*2)/2]).flat())}}
 const js=`(async()=>{const c=document.createElement('canvas');c.width=${W};c.height=${H};const g=c.getContext('2d');g.imageSmoothingQuality='high';g.filter='brightness(1.42) saturate(.78) contrast(.94)';for(const p of ${JSON.stringify(parts)}){const i=new Image();i.src=p.u;await i.decode();g.drawImage(i,p.x,0,p.w,${H})}g.filter='none';g.globalCompositeOperation='lighten';g.fillStyle='#123a45';g.fillRect(0,0,${W},${H});g.globalCompositeOperation='soft-light';g.fillStyle='rgba(214,170,96,.22)';g.fillRect(0,0,${W},${H});return c.toDataURL('image/webp',.74)})()`;
 const d=await B.eval(js,pathToFileURL(TMP+'/blank.html').href);fs.writeFileSync(`${OUT}${id}.webp`,Buffer.from(d.split(',')[1],'base64'));
 fs.writeFileSync(`${OUT}${id}.json`,JSON.stringify({id,l:+f.l.toFixed(4),t:+f.t.toFixed(4),w:f.w,h:+f.h.toFixed(4),land,rivers}));
 console.log(id,f.b.toFixed(1),f.t.toFixed(1),(fs.statSync(`${OUT}${id}.webp`).size/1024|0)+'KB',(fs.statSync(`${OUT}${id}.json`).size/1024|0)+'KB')}
fs.writeFileSync(TMP+'/blank.html','<!doctype html>');const q=[...ids];await Promise.all([0,1,2].map(async()=>{while(q.length)await one(q.shift())}));B.close();
