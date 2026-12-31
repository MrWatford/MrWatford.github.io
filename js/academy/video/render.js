/* Shared visual compositor and deterministic audio mixer for preview/export. */
(function(root,factory){const E=typeof module==="object"&&module.exports?require("./engine.js"):root.WatfordVideoEngine;const A=typeof module==="object"&&module.exports?require("./title-art.js"):root.WatfordTitleArt;const scratch=typeof module==="object"&&module.exports?(w,h)=>require("@napi-rs/canvas").createCanvas(w,h):(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c;};const api=factory(E,A,scratch);if(typeof module==="object"&&module.exports)module.exports=api;else root.WatfordVideoRender=api;})(globalThis,function(E,TitleArt,makeScratch){
"use strict";
const cap=(v,min,max)=>Math.max(min,Math.min(max,v));
function transition(c,frame){let t=frame-c.start;let pin=c.props.transitionIn?cap(t/c.props.transitionIn,0,1):1;let pout=c.props.transitionOut?cap((c.duration-t)/c.props.transitionOut,0,1):1;return Math.min(pin,pout);}
function canvasSize(p,resolution=720){const [w,h]=E.FORMATS[p.format];if(resolution===1080)return {width:w*1.5,height:h*1.5};if(resolution===480)return{width:Math.round(w*2/3/2)*2,height:Math.round(h*2/3/2)*2};return{width:w,height:h};}
function drawText(ctx,c,v,w,h){
 const text=String(c.text||"").slice(0,3000);
 const size=cap(Number(v.fontSize)||.075,.015,.3)*h;
 const fonts={"Fredoka":"Fredoka, sans-serif","Nunito Sans":"Nunito Sans, sans-serif",Georgia:"Georgia, serif",Monospace:"monospace",Sans:"sans-serif"};
 const font=fonts[v.fontFamily]||fonts["Nunito Sans"];ctx.font=(v.bold===false?"400 ":"700 ")+size+"px "+font;
 ctx.textBaseline="middle";ctx.textAlign=["left","center","right"].includes(v.align)?v.align:"center";
 ctx.fillStyle=/^#[0-9a-f]{6}$/i.test(v.color||"")?v.color:"#fff";const max=w*.86;const lines=[];
 for(const para of text.split("\n")){let line="";for(const word of para.split(/\s+/)){const trial=line?line+" "+word:word;if(ctx.measureText(trial).width>max&&line){lines.push(line);line=word;}else line=trial;}lines.push(line);}
 const lineHeight=size*1.18, total=lines.length*lineHeight;
 const x=v.align==="left"?-w*.43:v.align==="right"?w*.43:0;
 if(v.shadow!==false){ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=h*.008;ctx.shadowOffsetY=h*.003;}
 lines.slice(0,20).forEach((line,i)=>ctx.fillText(line,x,(i-(lines.length-1)/2)*lineHeight,max));
}
const scratches=new WeakMap();
function keyedCrop(ctx,source,sx,sy,cw,ch,key,clipId){
 const scale=Math.min(1,1920/Math.max(cw,ch)),width=Math.max(1,Math.round(cw*scale)),height=Math.max(1,Math.round(ch*scale));let cache=scratches.get(ctx);if(!cache){cache=new Map();scratches.set(ctx,cache);}let scratch=cache.get(clipId);if(!scratch){if(cache.size>=4)cache.delete(cache.keys().next().value);scratch=makeScratch(width,height);cache.set(clipId,scratch);}if(scratch.width!==width)scratch.width=width;if(scratch.height!==height)scratch.height=height;
 const sc=scratch.getContext("2d",{willReadFrequently:true});sc.setTransform(1,0,0,1,0,0);sc.globalAlpha=1;sc.filter="none";sc.clearRect(0,0,width,height);sc.drawImage(source,sx,sy,cw,ch,0,0,width,height);const frame=sc.getImageData(0,0,width,height),data=frame.data,match=[parseInt(key.color.slice(1,3),16),parseInt(key.color.slice(3,5),16),parseInt(key.color.slice(5,7),16)],norm=441.67295593;
 for(let i=0;i<data.length;i+=4){const dr=data[i]-match[0],dg=data[i+1]-match[1],db=data[i+2]-match[2],distance=Math.sqrt(dr*dr+dg*dg+db*db)/norm;const alpha=key.feather>0?cap((distance-key.tolerance)/key.feather,0,1):distance>key.tolerance?1:0;data[i+3]=Math.round(data[i+3]*alpha);}sc.putImageData(frame,0,0);return scratch;
}
function drawMedia(ctx,source,v,w,h,blur=0,clipId="media"){
 const sw=source.videoWidth||source.naturalWidth||source.width;const sh=source.videoHeight||source.naturalHeight||source.height;if(!sw||!sh)return;
 const crop=v.crop, sx=sw*crop.left, sy=sh*crop.top, cw=sw*(1-crop.left-crop.right),ch=sh*(1-crop.top-crop.bottom);
 const ratio=v.fit==="cover"?Math.max(w/cw,h/ch):Math.min(w/cw,h/ch);
 const dw=cw*ratio,dh=ch*ratio;
 const preset={grayscale:" grayscale(1)",sepia:" sepia(.9)",warm:" sepia(.20) saturate(1.22)",cool:" hue-rotate(12deg) saturate(.84) brightness(1.04)",cinematic:" contrast(1.20) saturate(.78)"}[v.effect]||"",soft=cap((v.blur||0)+blur,0,45);
 ctx.filter="brightness("+v.brightness+") contrast("+v.contrast+") saturate("+v.saturation+")"+preset+(soft>0?" blur("+soft+"px)":"");
 if(v.chroma?.enabled){const keyed=keyedCrop(ctx,source,sx,sy,cw,ch,v.chroma,clipId);ctx.drawImage(keyed,0,0,keyed.width,keyed.height,-dw/2,-dh/2,dw,dh);}else ctx.drawImage(source,sx,sy,cw,ch,-dw/2,-dh/2,dw,dh);
 if(v.vignette>0&&!v.chroma?.enabled){ctx.filter="none";const radius=Math.hypot(dw,dh)/2,grad=ctx.createRadialGradient(0,0,radius*.34,0,0,radius);grad.addColorStop(0,"rgba(0,0,0,0)");grad.addColorStop(1,"rgba(0,0,0,"+Math.min(1,v.vignette)+")");ctx.fillStyle=grad;ctx.fillRect(-dw/2,-dh/2,dw,dh);}

}
function paintLayer(ctx,entry,source,w,h,fx={}){
 const {clip:c,props:v}=entry;ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
 if(fx.mask){ctx.beginPath();fx.mask(ctx,w,h);ctx.clip();}
 ctx.globalAlpha=v.opacity*cap(fx.alpha===undefined?1:fx.alpha,0,1);
 ctx.translate(w/2+(v.x||0)*w+(fx.x||0)*w,h/2+(v.y||0)*h+(fx.y||0)*h);
 ctx.rotate(v.rotation*Math.PI/180);const scale=v.scale*(fx.scale||1);ctx.scale(scale*(v.flipX?-1:1),scale*(v.flipY?-1:1));
 if(c.type==="text"){if(!TitleArt?.draw(ctx,c,v,w,h,entry.localFrame||0))drawText(ctx,c,v,w,h);}else if(source)drawMedia(ctx,source,v,w,h,fx.blur||0,c.id);ctx.restore();
}
function rectMask(x,y,w,h){return (ctx,W,H)=>ctx.rect(x*W,y*H,w*W,h*H);}
function diagonalMask(f){return(ctx,w,h)=>{const limit=f*(w+h);ctx.moveTo(0,0);ctx.lineTo(Math.min(w,limit),0);if(limit>w)ctx.lineTo(w,Math.min(h,limit-w));if(limit>h)ctx.lineTo(Math.min(w,limit-h),h);ctx.lineTo(0,Math.min(h,limit));ctx.closePath();};}
function diagonalBand(lo,hi){return(ctx,w,h)=>{const clip=x=>Math.max(0,Math.min(w,x));const y0=Math.max(0,lo-w),y1=Math.min(h,hi);const xLeft=y=>clip(lo-y),xRight=y=>clip(hi-y);const ys=[y0,y1,lo,hi,lo-w,hi-w].filter(y=>y>=y0&&y<=y1).sort((a,b)=>a-b);if(ys.length<2){ctx.rect(0,0,0,0);return;}ctx.moveTo(xRight(ys[0]),ys[0]);for(const y of ys.slice(1))ctx.lineTo(xRight(y),y);for(const y of [...ys].reverse())ctx.lineTo(xLeft(y),y);ctx.closePath();};}
function effect(ctx,drawOut,drawIn,kind,f,w,h,color="#182b40"){
 f=cap(f,0,1);if(f===0){drawOut({});return;}if(f===1){drawIn({});return;}
 if(kind==="fade"||kind==="fade-white"||kind==="dip"){ctx.save();ctx.fillStyle=kind==="fade"?"#000":kind==="fade-white"?"#fff":/^#[0-9a-f]{6}$/i.test(color)?color:"#182b40";ctx.fillRect(0,0,w,h);ctx.restore();if(f<.5)drawOut({alpha:1-2*f});else drawIn({alpha:2*f-1});return;}
 if(kind==="cross-dissolve"){drawOut({});drawIn({alpha:f});return;}
 if(["slide-left","slide-right","slide-up","slide-down","push-left","push-right"].includes(kind)){
  const d=kind.endsWith("left")?{x:1,y:0}:kind.endsWith("right")?{x:-1,y:0}:kind.endsWith("up")?{x:0,y:1}:{x:0,y:-1};
  drawOut(kind.startsWith("push")?{x:-d.x*f,y:-d.y*f}:{});drawIn({x:d.x*(1-f),y:d.y*(1-f)});return;
 }
 if(kind==="wipe-left"||kind==="wipe-right"||kind==="wipe-down"||kind==="wipe-up"){
  const mask=kind==="wipe-left"?rectMask(0,0,f,1):kind==="wipe-right"?rectMask(1-f,0,f,1):kind==="wipe-down"?rectMask(0,0,1,f):rectMask(0,1-f,1,f);
  drawOut({});drawIn({mask});return;
 }
 if(kind==="diagonal"){drawOut({});const center=f*(w+h),soft=(w+h)*.055,lo=Math.max(0,center-soft);drawIn({mask:diagonalMask(lo/(w+h))});for(let j=0;j<10;j++){const begin=lo+j*soft*2/10,end=Math.min(w+h,lo+(j+1)*soft*2/10);if(begin>=w+h)break;drawIn({mask:diagonalBand(begin,end),alpha:1-(j+.5)/10});}return;}
 if(kind==="clock"||kind==="iris"){drawOut({});drawIn({mask:(c,W,H)=>{if(kind==="clock"){c.moveTo(W/2,H/2);c.arc(W/2,H/2,Math.hypot(W,H),-Math.PI/2,-Math.PI/2+2*Math.PI*f);c.closePath();}else c.arc(W/2,H/2,Math.hypot(W,H)*.5*f,0,2*Math.PI);}});return;}
 if(kind==="zoom-in"){drawOut({});drawIn({scale:.55+.45*f,alpha:f});return;}
 if(kind==="zoom-out"){drawIn({});drawOut({scale:1+.65*f,alpha:1-f});return;}
 if(kind==="blur-dissolve"){drawOut({blur:18*f});drawIn({alpha:f,blur:18*(1-f)});return;}
 drawOut({});drawIn({alpha:f});
}
class Compositor{
 constructor(canvas,resolveFrame){this.canvas=canvas;this.ctx=canvas.getContext("2d",{alpha:false});this.resolveFrame=resolveFrame;}
 async draw(project,frame,options={}){
  const {width:w,height:h}=canvasSize(project,options.resolution||720);if(this.canvas.width!==w)this.canvas.width=w;if(this.canvas.height!==h)this.canvas.height=h;
  const ctx=this.ctx;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter="none";ctx.fillStyle=project.background;ctx.fillRect(0,0,w,h);
  const active=E.active(project,frame).filter(r=>r.clip.type!=="audio");
  const sources=await Promise.all(active.map(r=>r.clip.type==="text"?null:this.resolveFrame(E.assetBy(project,r.clip.assetId),r.sourceTime,r.clip)));
  for(let i=0;i<active.length;i++){
   const row=active[i],c=row.clip, next=active[i+1];
   const out=fx=>paintLayer(ctx,row,sources[i],w,h,fx);
   if(next&&next.track.id===row.track.id&&next.clip.start<c.start+c.duration){
    const progress=(frame-next.clip.start)/next.clip.props.transitionIn,incoming=fx=>paintLayer(ctx,next,sources[i+1],w,h,fx);
    effect(ctx,out,incoming,next.clip.props.transitionStyle,progress,w,h,next.clip.props.dipColor);i++;continue;
   }
   const f=transition(c,frame);
   if(f<1){
    const kind=c.props.transitionStyle;
    if(kind==="fade"||kind==="fade-white"||kind==="dip"||kind==="cross-dissolve"){if(kind==="fade-white"||kind==="dip"){ctx.save();ctx.fillStyle=kind==="fade-white"?"#fff":c.props.dipColor||"#182b40";ctx.fillRect(0,0,w,h);ctx.restore();}out({alpha:f});}
    else effect(ctx,()=>{},out,kind,f,w,h,c.props.dipColor);
   }else out({});
  }
  return this.canvas;
 }
}
/* Decode audio sources independently; sample-time linear interpolation with common
   source-in/speed/gain rules and track mute/solo. The caller supplies PCM. */
function renderAudio(project,decoded,options={}){
 const rate=options.sampleRate||48000, first=options.startFrame||0, end=options.endFrame??E.extent(project), count=Math.ceil((end-first)/E.FPS*rate);
 const out=[new Float32Array(count),new Float32Array(count)];let maxPeak=0;
 const solo=project.tracks.some(t=>t.solo);
 for(const t of project.tracks){
  if(t.muted||(solo&&!t.solo))continue;
  for(const c of t.clips){
   if(!["audio","video"].includes(c.type)||c.freeze)continue;
   const pcm=decoded.get(c.assetId);if(!pcm)continue;
   const srate=pcm.sampleRate,channels=pcm.channels;
   if(!channels?.length)continue;
   const from=Math.max(0,Math.floor((c.start-first)/E.FPS*rate));
   const to=Math.min(count,Math.ceil((c.start+c.duration-first)/E.FPS*rate));
   for(let i=from;i<to;i++){
    const frame=first+i/rate*E.FPS,relative=frame-c.start;if(relative<0||relative>=c.duration)continue;
    const pos=(c.sourceIn+relative/E.FPS*c.speed)*srate,base=Math.floor(pos),frac=pos-base;
    const gain=E.gainAt(c,frame)*project.masterGain;
    for(let ch=0;ch<2;ch++){const src=channels[Math.min(ch,channels.length-1)];if(base<src.length){const v=src[base]+((src[Math.min(base+1,src.length-1)]||0)-src[base])*frac;out[ch][i]+=v*gain;}}
   }
  }
 }
 for(const ch of out)for(let i=0;i<ch.length;i++){maxPeak=Math.max(maxPeak,Math.abs(ch[i]));ch[i]=cap(ch[i],-1,1);}
 return {sampleRate:rate,channels:out,peak:maxPeak,clipped:maxPeak>1};
}
function drawThumbnail(canvas,source,options={}){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext("2d"),sw=source.naturalWidth||source.videoWidth||source.width,sh=source.naturalHeight||source.videoHeight||source.height;if(!sw||!sh)throw new Error("Choose a real image or video frame.");
 const ratio=Math.min(w/sw,h/sh),dw=sw*ratio,dh=sh*ratio;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter="none";ctx.fillStyle="#14283a";ctx.fillRect(0,0,w,h);ctx.drawImage(source,(w-dw)/2,(h-dh)/2,dw,dh);
 const color=/^#[0-9a-f]{6}$/i.test(options.color||"")?options.color:"#f5d581",title=String(options.title||"").trim().slice(0,100);if(!title)return;
 const left=options.layout==="left",center=options.layout==="center",grad=ctx.createLinearGradient(0,0,left?w*.85:0,left?0:h);if(left){grad.addColorStop(0,"rgba(8,20,31,.92)");grad.addColorStop(1,"rgba(8,20,31,.08)");}else {grad.addColorStop(0,center?"rgba(8,20,31,.4)":"rgba(8,20,31,0)");grad.addColorStop(1,"rgba(8,20,31,.90)");}ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 const maxWidth=w*(left?.62:.88),maxSize=Math.min(h*.115,w*.11);let size=maxSize,lines=[];
 for(;size>=Math.min(w,h)*.035;size-=2){ctx.font="800 "+size+"px Fredoka, Arial, sans-serif";lines=[];let line="";for(const word of title.split(/\s+/)){const trial=line?line+" "+word:word;if(line&&ctx.measureText(trial).width>maxWidth){lines.push(line);line=word;}else line=trial;}if(line)lines.push(line);if(lines.length<=3&&lines.every(t=>ctx.measureText(t).width<=maxWidth))break;}
 const height=lines.length*size*1.15,x=center?w/2:w*.06,y=center?h/2-height/2:left?h*.23:h*.88-height;ctx.textAlign=center?"center":"left";ctx.textBaseline="top";ctx.fillStyle=color;ctx.shadowColor="rgba(0,0,0,.75)";ctx.shadowBlur=h*.012;lines.slice(0,3).forEach((line,i)=>ctx.fillText(line,x,y+i*size*1.15,maxWidth));ctx.shadowBlur=0;ctx.fillStyle=color;ctx.fillRect(center?w*.43:w*.06,Math.max(h*.04,y-h*.035),w*.14,h*.009);
}
return{Compositor,canvasSize,transition,renderAudio,effect,drawThumbnail};
});
