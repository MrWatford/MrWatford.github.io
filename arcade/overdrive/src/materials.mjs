import * as T from '../lib/three.module.min.js';
import { seeded } from './geometry.mjs';

export function texture(size, draw, data = false) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const map = new T.CanvasTexture(canvas);
  if (!data) map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}

export function grit(seed, base, variation) {
  return texture(256,(ctx,n) => {
    const pixels = ctx.createImageData(n,n), rng = seeded(seed);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const x = (i / 4) % n, y = Math.floor(i / 4 / n);
      const f = (rng()-.5) * variation + Math.sin(x*.147+y*.092)*3 + Math.cos(x*.7-y*.17)*2;
      for (let j=0;j<3;j++) pixels.data[i+j] = base[j]+f;
      pixels.data[i+3] = 255;
    }
    ctx.putImageData(pixels,0,0);
    for (let i=0;i<2400;i++) {
      const l = rng()>.51 ? 180 : 24;
      ctx.fillStyle = 'rgba('+l+','+l+','+l+','+(rng()*.19)+')';
      ctx.fillRect(rng()*n,rng()*n,.4+rng()*2,.4+rng()*1.85);
    }
  });
}

export function steelMap() {
  return texture(256,(ctx,n) => {
    const rng=seeded(140);
    ctx.fillStyle='#9d9d9a';
    ctx.fillRect(0,0,n,n);
    for(let i=0;i<32;i++) {
      const x=i*8;
      const g=ctx.createLinearGradient(x,0,x+8,0);
      g.addColorStop(0,'#646561');g.addColorStop(.24,'#787973');g.addColorStop(.45,'#c2c1bb');
      g.addColorStop(.70,'#b3b2ab');g.addColorStop(1,'#646561');
      ctx.fillStyle=g;
      ctx.fillRect(x,0,8,n);
      ctx.fillStyle='rgba(63,31,17,'+(rng()*.18)+')';
      ctx.fillRect(x+rng()*4,rng()*n,1+rng()*2,rng()*n);
    }
    for(let i=0;i<900;i++){
      ctx.fillStyle=rng()>.5?'#c7c3b518':'#2b201548';
      ctx.fillRect(rng()*n,rng()*n,rng()*2,rng()*10);
    }
  });
}

export function leafSpray() {
  return texture(256,(ctx,n)=>{
    const random=seeded(90752);
    for(let twig=0;twig<25;twig++){
      const angle=twig*2.399963+random()*.34;
      const spread=(.30+random()*.17)*n;
      const baseX=n*.5+Math.cos(angle)*n*.035;
      const baseY=n*.53+Math.sin(angle)*n*.035;
      const tipX=baseX+Math.cos(angle)*spread;
      const tipY=baseY+Math.sin(angle)*spread;
      ctx.strokeStyle='#6d7054';
      ctx.lineWidth=.85+random()*1.05;
      ctx.beginPath();
      ctx.moveTo(baseX,baseY);ctx.lineTo(tipX,tipY);ctx.stroke();
      for(let j=2;j<=12;j++){
        const t=j/13;
        for(const side of [-1,1]){
          const x=baseX+(tipX-baseX)*t+random()*8-4;
          const y=baseY+(tipY-baseY)*t+random()*8-4;
          const r=(4+random()*4.8)*(1-.47*t);
          const heading=angle+side*(.68+random()*.96);
          ctx.save();
          ctx.translate(x,y);ctx.rotate(heading);
          ctx.fillStyle=['#c0c58c','#aab37b','#a0ad73','#cfcd96','#86955d'][Math.floor(random()*5)];
          ctx.beginPath();
          ctx.moveTo(0,0);
          ctx.quadraticCurveTo(r*.43,-r*.71,r*2.23,-r*.36);
          ctx.quadraticCurveTo(r*1.53,r*.90,0,0);
          ctx.fill();
          ctx.strokeStyle='#bcc4869d';
          ctx.lineWidth=.55;
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(r*1.68,-r*.21);ctx.stroke();
          ctx.restore();
        }
      }
    }
  });
}

export function signTexture(heading, sub, variant = 'route') {
  return texture(512,(ctx,n)=>{
    ctx.fillStyle=variant==='hazard'?'#c88a34':'#192a33';
    ctx.fillRect(0,0,n,n);
    ctx.strokeStyle=variant==='hazard'?'#2b2929':'#92b1bb';
    ctx.lineWidth=5;
    ctx.strokeRect(13,16,486,480);
    const rng=seeded(84);
    for(let i=0;i<230;i++){
      ctx.fillStyle=rng()>.25?'#ffffff0b':'#00000020';
      ctx.fillRect(rng()*n,rng()*n,rng()*19,rng()*3);
    }
    ctx.fillStyle=variant==='hazard'?'#292722':'#e0ebea';
    ctx.font='900 102px Arial';
    ctx.textAlign='center';
    ctx.fillText(heading,256,250,467);
    ctx.font='700 37px Arial';
    ctx.fillText(sub,256,339,439);
    ctx.fillRect(54,391,404,4);
  });
}

export function routeBoard(heading, sub, direction, warning = false) {
  return texture(1024,(ctx,n)=>{
    ctx.fillStyle=warning?'#dba646':'#234448';
    ctx.fillRect(0,0,n,n);
    const rng=seeded(warning?113:604);
    for(let i=0;i<4400;i++){
      ctx.fillStyle=rng()>.5?'#ffffff12':'#101c1a19';
      ctx.fillRect(rng()*n,rng()*n,1+rng()*14,1+rng()*5);
    }
    ctx.strokeStyle=warning?'#393124':'#b4cac0';
    ctx.lineWidth=13;
    ctx.strokeRect(27,53,n-54,n-106);
    ctx.fillStyle=warning?'#332819':'#f0f4df';
    ctx.save();
    const aspect=3.8;
    ctx.scale(1,aspect);
    ctx.textAlign='left';
    ctx.font='900 86px Arial';
    ctx.fillText(heading,76,478/aspect,855);
    ctx.font='750 49px Arial';
    ctx.fillText(sub,78,754/aspect,650);
    ctx.font='900 69px Arial';
    ctx.textAlign='right';
    ctx.fillText(direction,n-70,768/aspect,170);
    ctx.restore();
    for(const x of [56,n-56]) for(const y of [106,n-106]){
      ctx.fillStyle='#7a8382';
      ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#cfceaf';
      ctx.fillRect(x-6,y-4,11,3);
    }
  });
}

export function chevronFace(direction) {
  return texture(384,(ctx,n)=>{
    ctx.fillStyle='#dca53e';
    ctx.fillRect(0,0,n,n);
    ctx.save();
    if(direction<0){ctx.translate(n,0);ctx.scale(-1,1);}
    ctx.fillStyle='#292929';
    ctx.beginPath();
    ctx.moveTo(n*.24,n*.12);ctx.lineTo(n*.54,n*.12);ctx.lineTo(n*.78,n*.50);
    ctx.lineTo(n*.54,n*.88);ctx.lineTo(n*.24,n*.88);ctx.lineTo(n*.49,n*.50);
    ctx.closePath();ctx.fill();
    ctx.restore();
    const rng=seeded(831);
    for(let i=0;i<650;i++){
      ctx.fillStyle=rng()>.49?'#f0dfb21c':'#3a21142a';
      ctx.fillRect(rng()*n,rng()*n,1+rng()*10,1+rng()*3);
    }
  });
}
