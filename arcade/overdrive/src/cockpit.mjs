import * as T from '../lib/three.module.min.js';
import { IDLE, LIMITER } from './transmission.mjs';
import { electricLoad, presentationFor, revFraction, shiftPoint } from './vehicle-presentation.mjs';
import { cockpitHardware } from './cockpit-hardware.mjs';

const W=640, H=240;
const INK='#eef4f3', DIM='#a1afb3', TRACK='#2c373c', RED='#ff614d';
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));

function text(c,value,x,y,size,color=INK,align='left',font='system-ui,sans-serif') {
  c.font=`700 ${size}px ${font}`;
  c.fillStyle=color;
  c.textAlign=align;
  c.fillText(value,x,y);
}

function box(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(x,y,w,h);
}

function bar(c,x,y,w,h,value,color) {
  box(c,x,y,w,h,TRACK);
  box(c,x,y,w*clamp(value,0,1),h,color);
}

function shiftLights(c,x,y,w,rpm,accent) {
  const stride=w/22;
  for(let i=0;i<22;i++){
    const at=(i+1)/22, high=at>shiftPoint;
    box(c,x+i*stride,y,stride-3,12,at<=rpm?(high?RED:accent):(high?'#63302b':TRACK));
  }
}

function gear(c,x,y,value,accent) {
  box(c,x-28,y-44,56,51,'#192328');
  text(c,value,x,y,40,accent,'center');
}

function readouts(c,x,y,w,{charge,damage}) {
  text(c,'N₂O',x,y,18,'#a5cffa');
  bar(c,x,y+9,w,7,charge,'#6db7ff');
  text(c,'DMG '+Math.round(damage*100)+'%',x,y+41,18,damage>.005?RED:DIM);
}

function dial(c,x,y,radius,value,marks,label,accent,redAt=2) {
  const start=.76*Math.PI, sweep=1.48*Math.PI;
  const rim=c.createLinearGradient(x-radius,y-radius,x+radius,y+radius);
  rim.addColorStop(0,'#b1b9b8');
  rim.addColorStop(.38,'#21292d');
  rim.addColorStop(.69,'#606c71');
  rim.addColorStop(1,'#11191d');
  for(const [size,fill] of [[1.04,rim],[.98,'#101519'],[.89,'#1a2124']]) {
    c.beginPath();c.arc(x,y,radius*size,0,Math.PI*2);c.fillStyle=fill;c.fill();
  }
  const ticks=(marks.length-1)*4;
  for(let i=0;i<=ticks;i++) {
    const fraction=i/ticks, angle=start+sweep*fraction, major=i%4===0;
    const outer=radius*.84, inner=outer-(major?radius*.15:radius*.066);
    const dx=Math.cos(angle), dy=Math.sin(angle);
    c.beginPath();c.moveTo(x+dx*inner,y+dy*inner);c.lineTo(x+dx*outer,y+dy*outer);
    c.lineWidth=major?2.5:1.5;c.strokeStyle=fraction>redAt?RED:major?INK:DIM;c.stroke();
    if(major)text(c,marks[i/4],x+dx*radius*.53,y+dy*radius*.53+5,Math.round(radius*.153),INK,'center');
  }
  const angle=start+sweep*clamp(value,0,1), dx=Math.cos(angle), dy=Math.sin(angle);
  c.beginPath();c.moveTo(x-dx*radius*.23,y-dy*radius*.23);c.lineTo(x+dx*radius*.78,y+dy*radius*.78);
  c.strokeStyle=accent;c.lineWidth=4;c.stroke();
  c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fillStyle='#8d9798';c.fill();
  text(c,label,x,y+radius*.49,Math.round(radius*.155),DIM,'center');
}

function speedMarks(unit) {
  return unit==='mph'?[0,50,100,150,200,250]:[0,80,160,240,320,400];
}

function analog(c,{speed,unit,rpm,gear:current,...info},{layout,accent}) {
  const marks=speedMarks(unit);
  const speedRatio=speed/marks.at(-1);
  if(layout==='single') {
    dial(c,228,120,99,speedRatio,marks,unit,accent);
    gear(c,448,112,current,accent);
    shiftLights(c,376,38,209,rpm,accent);
    readouts(c,376,151,195,info);
    return;
  }
  dial(c,128,121,88,speedRatio,marks,unit,accent);
  const tachScale=(LIMITER-IDLE)/(8000-IDLE);
  dial(c,512,121,88,rpm*tachScale,[1,2,3,4,5,6,7,8],'RPM ×1000',accent,shiftPoint*tachScale);
  gear(c,320,106,current,accent);
  readouts(c,248,153,144,info);
}

function sweep(c,{speed,unit,gear:current,rpm,...info},{accent}) {
  const marks=speedMarks(unit), x=38, width=564;
  text(c,unit,320,61,20,DIM,'center');
  bar(c,x,105,width,14,speed/marks.at(-1),accent);
  for(const [i,mark] of marks.entries()) {
    const tick=x+i*width/(marks.length-1);
    box(c,tick-1,90,2,10,INK);
    text(c,mark,tick,83,18,INK,'center');
  }
  shiftLights(c,38,159,205,rpm,accent);
  gear(c,314,200,current,accent);
  readouts(c,412,159,170,info);
}

function digital(c,{speed,unit,gear:current,rpm,load,reverse,...info},{layout,accent}) {
  if(layout==='ev') {
    const center=320;
    box(c,34,49,572,7,TRACK);
    box(c,center+Math.min(0,load)*286,49,Math.abs(load)*286,7,load<0?'#8dfb91':accent);
    text(c,'REGEN',34,40,18,DIM);
    text(c,'POWER',606,40,18,DIM,'right');
    text(c,speed,320,174,110,INK,'center');
    text(c,unit,320,204,21,DIM,'center');
    readouts(c,470,137,130,info);
    text(c,reverse?'REVERSE':'DRIVE',43,171,25,accent);
    return;
  }
  if(layout==='rally') {
    shiftLights(c,31,38,578,rpm,accent);
    text(c,speed,270,169,110,INK,'right','monospace');
    text(c,unit,273,164,21,DIM);
    gear(c,383,159,current,accent);
    readouts(c,463,135,143,info);
    return;
  }
  if(layout==='utility') {
    const marks=speedMarks(unit);
    dial(c,167,125,98,speed/marks.at(-1),marks,unit,accent);
    text(c,'RPM',317,66,20,DIM);
    shiftLights(c,317,76,269,rpm,accent);
    gear(c,349,163,current,accent);
    readouts(c,436,136,150,info);
    return;
  }
  shiftLights(c,35,44,570,rpm,accent);
  text(c,speed,294,179,118,INK,'right');
  text(c,unit,311,174,24,DIM);
  gear(c,419,165,current,accent);
  readouts(c,481,133,120,info);
}

function housingShape(w,h,layout) {
  const shape=new T.Shape();
  const wide=layout==='twin'||layout==='sweep', edge=layout==='rally'?.18:.13;
  const b=w*edge;
  shape.moveTo(-w/2+b,-h/2);
  shape.lineTo(w/2-b,-h/2);
  shape.quadraticCurveTo(w/2,-h/2,w/2,-h*.27);
  shape.lineTo(w/2,h*.18);
  shape.quadraticCurveTo(w/2,h/2,w/2-b,h/2);
  if(wide)shape.quadraticCurveTo(0,h*.64,-w/2+b,h/2);
  else shape.lineTo(-w/2+b,h/2);
  shape.quadraticCurveTo(-w/2,h/2,-w/2,h*.18);
  shape.lineTo(-w/2,-h*.27);
  shape.quadraticCurveTo(-w/2,-h/2,-w/2+b,-h/2);
  return shape;
}

export function makeCockpit(model) {
  const {dash}=presentationFor(model.recipe.id);
  const showHardware=cockpitHardware(model,dash);
  const {width,height,layout,trim}=dash;
  const drawFace=layout==='sweep'?sweep:layout==='single'||layout==='twin'?analog:digital;
  const canvas=document.createElement('canvas');
  canvas.width=W;
  canvas.height=H;
  const c=canvas.getContext('2d');
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;

  const pod=new T.Group();
  const [x,y,z]=model.recipe.cockpit.screen;
  pod.position.set(x,y+.047,z+.034);
  pod.rotation.x=.065;
  pod.visible=false;
  model.body.add(pod);

  const shell=new T.Mesh(
    new T.ExtrudeGeometry(housingShape(width+.012,height+.011,layout),{
      depth:.019,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:6,steps:1,
    }),
    new T.MeshStandardMaterial({color:trim,metalness:.53,roughness:.39}),
  );
  shell.position.z=-.023;
  pod.add(shell);
  const lens=new T.ShapeGeometry(housingShape(width,height,layout),12);
  const uv=lens.getAttribute('uv'), position=lens.getAttribute('position');
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/width,.5+position.getY(i)/height);
  const screen=new T.Mesh(lens,new T.MeshBasicMaterial({map:texture,toneMapped:false}));
  pod.add(screen);

  const background=c.createLinearGradient(0,0,0,H);
  background.addColorStop(0,'#1c272c');
  background.addColorStop(.31,'#10171b');
  background.addColorStop(1,'#0a0f12');
  const glass=c.createLinearGradient(0,0,W*.4,H);
  glass.addColorStop(0,'#cceeff15');
  glass.addColorStop(.63,'#cceeff00');
  let last=-Infinity, key='';

  return {
    update(car, active, time, speed, unit, damage) {
      const entering=active&&!pod.visible;
      if(active!==pod.visible)showHardware(active);
      pod.visible=active;
      if(!active || (!entering && time-last<.05))return;
      const data={speed,unit,damage,gear:car.gear,charge:car.charge,rpm:revFraction(car.rpm),reverse:car.v<-.15,
        load:layout==='ev'?electricLoad(car.v,car.throttle,car.brake):0};
      const next=[speed,unit,car.gear,data.reverse,Math.round(data.rpm*150),Math.round(data.load*80),
        Math.round(car.charge*80),Math.round(damage*100)].join();
      if(next===key)return;
      key=next;
      last=time;
      box(c,0,0,W,H,background);
      drawFace(c,data,dash);
      box(c,0,0,W,H,glass);
      texture.needsUpdate=true;
    },
    status:()=>({layout,visible:pod.visible}),
  };
}
