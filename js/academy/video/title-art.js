/* Vector title art, drawn by the same compositor as all finished exports. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.WatfordTitleArt=api;})(globalThis,function(){
"use strict";
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const color=(v,fall)=>/^#[0-9a-f]{6}$/i.test(v||"")?v:fall;
function rounded(ctx,x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));else ctx.rect(x,y,w,h);}
function box(c,x,y,w,h,fill,r=0,alpha=1){c.save();c.globalAlpha*=alpha;c.fillStyle=fill;rounded(c,x,y,w,h,r);c.fill();c.restore();}
function line(c,x,y,X,Y,stroke,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
function font(v,size,bold=true){const names={"Georgia":"Georgia, DejaVu Serif, serif","Fredoka":"Fredoka, DejaVu Sans, sans-serif","Nunito Sans":"Nunito Sans, DejaVu Sans, sans-serif","Monospace":"DejaVu Sans Mono, monospace","Sans":"DejaVu Sans, sans-serif"};return (bold?"700 ":"400 ")+size+"px "+(names[v.fontFamily]||names["Nunito Sans"]);}
function wrap(c,text,max,limit=4){const result=[];for(const para of String(text).split("\n")){let s="";for(const word of para.split(/\s+/)){const test=s?s+" "+word:word;if(c.measureText(test).width>max&&s){result.push(s);s=word;}else s=test;}result.push(s);}return result.slice(0,limit);}
function txt(c,v,text,x,y,size,max,fill,align="center",bold=true,lines=4,maxHeight=Infinity){
 c.fillStyle=fill;c.textAlign=align;c.textBaseline="middle";let arr=[];
 for(let i=0;i<24;i++){c.font=font(v,size,bold);arr=wrap(c,text,max,999);if((arr.length<=lines&&arr.length*size*1.18<=maxHeight&&arr.every(t=>c.measureText(t).width<=max))||size<=8)break;size*=.92;}
 if(arr.length>lines){arr=arr.slice(0,lines);arr[lines-1]+="…";}
 const lh=size*1.18;arr.forEach((t,i)=>{const yy=y+(i-(arr.length-1)/2)*lh;if(v.titleStyle==="subtitle"){c.strokeStyle="#08101a";c.lineWidth=Math.max(1,size*.09);c.strokeText(t,x,yy,max);}c.fillText(t,x,yy,max);});return arr.length*lh;
}
function draw(ctx,c,v,w,h,local){
 if(!v.titleStyle)return false;
 const style=v.titleStyle,motion=v.titleMotion||"fade",primary=color(v.color,"#f7f9ff"),accent=color(v.titleAccent,"#f3cc78"),bg=color(v.titleBg,"#162d45");
 const size=Math.min(h*clamp(Number(v.fontSize)||.06,.02,.3),w*(w<h?.080:.11)),small=Math.min(size*.45,h*.038,w*.042),tiny=Math.min(size*.34,h*.026,w*.032),safe=w*.82,gap=h*.033;
 const sub=String(v.subtitle||"").slice(0,500),total=c.duration,opening=clamp(local/Math.min(24,total*.25),0,1),closing=clamp((total-local)/Math.min(15,total*.15),0,1),ease=1-Math.pow(1-opening,3);
 let text=String(c.text||"").slice(0,3000);ctx.save();if(motion==="rise")ctx.translate(0,(1-ease)*h*.08);if(motion==="slide")ctx.translate(-(1-ease)*w*.18,0);if(motion==="scale")ctx.scale(.84+.16*ease,.84+.16*ease);if(motion==="wide")ctx.scale(.96+.04*ease,.96+.04*ease);if(motion!=="roll")ctx.globalAlpha*=Math.min(1,(motion==="type"?1:opening)*1.3,closing);
 const T=(s,y=0,max=safe,fill=primary,align="center",x=0)=>txt(ctx,v,s,x,y,size,max,fill,align,v.bold!==false,2,sub?h*.082:h*.13);
 const U=(s,y,max=safe,fill=accent,align="center",x=0)=>txt(ctx,v,s,x,y,small,max,fill,align,true,2,h*.037);
 const badge=(s,x,y,W,H,fill=accent,ink=bg)=>{box(ctx,x-W/2,y-H/2,W,H,fill,Math.min(H/4,10));txt(ctx,v,s,x,y,tiny,W*.88,ink,"center",true,1);};
 const lower=(mode)=>{
   const width=Math.min(w*.52,w-2*Math.abs(v.x)*w-w*.10),X=-width/2,H=h*.20,Y=-H/2;
   box(ctx,X,Y,width,H,bg,Math.min(h*.013,14),.97);box(ctx,X,Y,width*.018,H,accent,h*.006);const start=X+width*.055;const tw=width*.90;
   if(mode==="name-role"){T(text,-H*.14,tw,primary,"left",start);U(sub,H*.28,tw,accent,"left",start);}
   if(mode==="location"){const r=H*.14;ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.beginPath();ctx.arc(start+r,-H*.04,r,0,Math.PI*2);ctx.stroke();line(ctx,start+r,H*.12,start+r,H*.29,accent,3);T(text,-H*.10,tw-r*3,primary,"left",start+r*3);U(sub,H*.27,tw-r*3,accent,"left",start+r*3);}
   if(mode==="news"){box(ctx,X,Y,width,H*.32,accent,0);txt(ctx,v,text,start,Y+H*.16,small,tw,bg,"left",true,1);txt(ctx,v,sub,start,Y+H*.67,size*.85,tw,primary,"left",true,2);}
   if(mode==="fact"){badge(text,start+tw*.26,Y+H*.24,tw*.52,H*.25);txt(ctx,v,sub,start,Y+H*.68,size*.76,tw,primary,"left",true,3);}
   if(mode==="speaker"){ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.beginPath();ctx.arc(start+H*.13,0,H*.12,0,Math.PI*2);ctx.stroke();for(let i=0;i<3;i++)line(ctx,start+H*.04+i*H*.08,-H*(.04+i*.01),start+H*.04+i*H*.08,H*(.04+i*.01),accent,2);T(text,-H*.12,tw-H*.35,primary,"left",start+H*.34);U(sub,H*.24,tw-H*.35,accent,"left",start+H*.34);}
 };
 switch(style){
  case "clean":box(ctx,-safe*.51,-h*.15,safe*1.02,h*.30,bg,h*.02,.76);T(text,-gap*.2);line(ctx,-safe*.18,gap*1.08,safe*.18,gap*1.08,accent,Math.max(2,h*.006));U(sub,gap*2.25);break;
  case "cinematic":box(ctx,-w/2,-h*.18,w,h*.36,bg,0,.75);line(ctx,-safe*.46,-h*.13,safe*.46,-h*.13,accent,2);T(text,-gap*.2);U(sub,gap*2.2);line(ctx,-safe*.46,h*.13,safe*.46,h*.13,accent,2);break;
  case "documentary":box(ctx,-safe/2,-h*.16,safe,h*.32,bg,h*.016,.95);box(ctx,-safe/2,-h*.16,safe,h*.05,accent);txt(ctx,v,sub,-safe*.46,-h*.135,small,safe*.9,bg,"left",true,1);T(text,h*.025,safe*.9,primary,"left",-safe*.46);break;
  case "lower-center":box(ctx,-safe*.46,-h*.095,safe*.92,h*.19,bg,h*.012,.88);line(ctx,-safe*.38,-h*.075,-safe*.38,h*.075,accent,5);T(text,-gap*.55,safe*.75);U(sub,gap*1.2);break;
  case "sports":ctx.beginPath();ctx.moveTo(-safe*.5,-h*.16);ctx.lineTo(safe*.46,-h*.16);ctx.lineTo(safe*.5,h*.13);ctx.lineTo(-safe*.46,h*.13);ctx.closePath();ctx.fillStyle=bg;ctx.fill();box(ctx,-safe*.47,-h*.13,safe*.1,h*.22,accent,0);T(text,-gap*.5,safe*.7);U(sub,gap*2.1);break;
  case "chapter":box(ctx,-safe*.47,-h*.19,safe*.94,h*.38,bg,h*.02,.95);box(ctx,-safe*.43,-h*.145,safe*.86,h*.29,accent,h*.01,.13);badge(text,0,-h*.095,safe*.44,h*.055);T(sub,h*.04,safe*.75);line(ctx,-safe*.22,h*.124,safe*.22,h*.124,accent,2);break;
  case "type-on":text=Array.from(text).slice(0,Math.floor(clamp(local/Math.max(1,total*.65),0,1)*Array.from(text).length)).join("");box(ctx,-safe*.48,-h*.082,safe*.96,h*.164,bg,h*.025,.88);T(text+((Math.floor(local/8)%2===0&&local<total*.7)?" ▌":""),0,safe*.86);break;
  case "soft-fade":{const gradient=ctx.createLinearGradient(0,-h*.2,0,h*.2);gradient.addColorStop(0,"rgba(0,0,0,0)");gradient.addColorStop(.5,bg);gradient.addColorStop(1,"rgba(0,0,0,0)");box(ctx,-w/2,-h*.2,w,h*.4,gradient,0,.85);T(text,-gap*.45);U(sub,gap*1.9);break;}
  case "name-role":case "location":case "news":case "fact":case "speaker":lower(style);break;
  case "score":box(ctx,-safe*.43,-h*.08,safe*.86,h*.16,bg,h*.02,.96);line(ctx,-safe*.38,-h*.064,safe*.38,-h*.064,accent,Math.max(2,h*.005));T(text,-h*.018,safe*.78);U(sub,h*.048,safe*.75,accent);break;
  case "subtitle":ctx.shadowColor="#000";ctx.shadowBlur=9;ctx.shadowOffsetY=3;T(text,0,safe);break;
  case "backed":box(ctx,-safe*.49,-h*.06,safe*.98,h*.12,bg,h*.012,.94);line(ctx,-safe*.43,h*.046,safe*.43,h*.046,accent,2);T(text,-h*.006,safe*.9);break;
  case "annotation":{const width=Math.min(w*.55,w-2*Math.abs(v.x)*w-w*.10);box(ctx,-width/2,-h*.105,width,h*.21,bg,h*.012,.93);U(sub,-h*.065,width*.9,accent,"left",-width*.45);T(text,h*.015,width*.9,primary,"left",-width*.45);line(ctx,width*.5,h*.07,width*.65,h*.14,accent,3);break;}
  case "question":box(ctx,-safe*.49,-h*.17,safe*.98,h*.34,bg,h*.025,.98);badge("?",-safe*.38,-h*.115,h*.06,h*.06,accent,primary);U(sub,-h*.10,safe*.70,primary);T(text,h*.03,safe*.84);break;
  case "quote":box(ctx,-safe*.49,-h*.18,safe*.98,h*.36,bg,h*.018,.83);txt(ctx,v,"“",-safe*.38,-h*.112,size*1.4,safe*.2,accent,"center",true,1);T(text,0,safe*.84);U(sub,h*.135,safe*.72);break;
  case "step":{const width=Math.min(w*.5,w-2*Math.abs(v.x)*w-w*.10);box(ctx,-width/2,-h*.10,width,h*.2,bg,h*.014,.94);badge(text,0,-h*.058,width*.72,h*.044);txt(ctx,v,sub,0,h*.035,size*.95,width*.9,primary,"center",true,2,h*.10);break;}
  case "roll":{box(ctx,-safe/2,-h*.38,safe,h*.76,bg,0,.92);U(sub,-h*.33,safe*.84);line(ctx,-safe*.36,-h*.29,safe*.36,-h*.29,accent,2);ctx.save();ctx.beginPath();ctx.rect(-safe/2,-h*.275,safe,h*.64);ctx.clip();const y=h*.50-(local/Math.max(1,total-1))*h*1.0;txt(ctx,v,text,0,y,size*.85,safe*.87,primary,"center",true,12,h*.50);ctx.restore();break;}
  case "crew":box(ctx,-safe*.45,-h*.17,safe*.90,h*.34,bg,h*.02,.95);U(text,-h*.09);line(ctx,-safe*.12,-h*.038,safe*.12,-h*.038,accent,3);T(sub,h*.055,safe*.72);break;
  case "sources":box(ctx,-safe*.47,-h*.19,safe*.94,h*.38,bg,h*.014,.98);box(ctx,-safe*.47,-h*.19,safe*.94,h*.07,accent,0);txt(ctx,v,text,-safe*.42,-h*.155,small,safe*.8,bg,"left",true,1);txt(ctx,v,sub,-safe*.42,h*.018,size*.78,safe*.84,primary,"left",false,5);break;
  case "thanks":box(ctx,-safe*.44,-h*.17,safe*.88,h*.34,bg,h*.025,.96);ctx.strokeStyle=accent;ctx.lineWidth=2;rounded(ctx,-safe*.40,-h*.135,safe*.8,h*.27,h*.018);ctx.stroke();T(text,-h*.025,safe*.65);U(sub,h*.075);break;
  case "end":box(ctx,-w/2,-h*.21,w,h*.42,bg,0,.92);line(ctx,-safe*.38,-h*.16,safe*.38,-h*.16,accent,3);T(text,-h*.025);U(sub,h*.10,safe*.8);line(ctx,-safe*.38,h*.16,safe*.38,h*.16,accent,3);break;
  case "split":line(ctx,0,-h*.42,0,h*.42,accent,h*.006);line(ctx,-safe*.5,-h*.4,safe*.5,-h*.4,accent,2);badge(text,0,h*.38,safe*.38,h*.058);U(sub,-h*.35,safe*.28);break;
  case "photo":ctx.save();ctx.strokeStyle=bg;ctx.lineWidth=h*.038;ctx.strokeRect(-w*.43,-h*.385,w*.86,h*.77);ctx.restore();box(ctx,-w*.45,h*.31,w*.9,h*.105,bg,h*.008);txt(ctx,v,text,-w*.39,h*.346,small,safe*.88,primary,"left",true,1);txt(ctx,v,sub,-w*.39,h*.385,tiny,safe*.88,primary,"left",false,1);break;
  case "gradient":{const g=ctx.createLinearGradient(0,-h*.16,0,h*.19);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,bg);box(ctx,-w/2,-h*.16,w,h*.35,g,0,.97);T(text,-h*.006,safe);U(sub,h*.068);break;}
  case "stamp":{const width=Math.min(w*.48,w-2*Math.abs(v.x)*w-w*.1);box(ctx,-width/2,-h*.07,width,h*.14,bg,h*.012,.92);box(ctx,-width/2,-h*.07,width*.018,h*.14,accent);txt(ctx,v,text,-width*.43,-h*.019,size*.88,width*.86,primary,"left",true,2);txt(ctx,v,sub,-width*.43,h*.038,tiny,width*.86,accent,"left",true,1);break;}
  case "callout":{const width=Math.min(w*.47,w-2*Math.abs(v.x)*w-w*.1);box(ctx,-width/2,-h*.09,width,h*.18,bg,h*.015,.93);T(text,-h*.025,width*.9);U(sub,h*.045,width*.9);const start=width/2,end=start+w*.13;line(ctx,start,0,end,h*.10,accent,h*.008);ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(end,h*.10);ctx.lineTo(end-w*.055,h*.082);ctx.lineTo(end-w*.023,h*.045);ctx.closePath();ctx.fill();break;}
  default:T(text,0);break;
 }
 ctx.restore();return true;
}
return {draw};
});
