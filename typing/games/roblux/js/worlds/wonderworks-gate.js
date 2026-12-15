import * as T from '../../lib/three.module.min.js';
import * as K from '../engine/kit.js';
// Private gate across from Rescue Post; Portal Gardens remain untouched.
export const WONDERWORKS=Object.freeze({id:'wonderworks',name:'Wonderworks Park',x:-12.7,z:25});
export function buildWonderworksGate(ctx,{ground,boxCollider,scatter,animate}){
 const {x,z}=WONDERWORKS,y=ground(x,z),yaw=Math.PI/2;
 const gate=new T.Group();gate.name='Wonderworks Boardwalk Gate';
 gate.position.set(x,y,z);gate.rotation.y=yaw;ctx.root.add(gate);
 const world=(a,b,c)=>new T.Vector3(x+c,y+b,z-a);
 function block(w,h,d,a,b,c,mat){
  const item=new T.Mesh(new T.BoxGeometry(w,h,d),K.mat(mat));
  item.position.set(a,b,c);item.castShadow=ctx.quality.shadows;item.receiveShadow=true;gate.add(item);
 }
 block(4.7,.12,4.25,0,.045,.7,'ashlarGrey');
 for(let i=0;i<17;i++) block(4.55,.032,.22,0,.113,-1.25+i*.24,i%3===0?'flagWarm':'wood');
 const arch=K.archFrame(2.75,3.85,.66,{gem:0xffb26b,stone:'ashlar',thick:.42});
 arch.position.y=.13;gate.add(arch);
 for(const side of [-1,1]){
  const p=world(side*1.59,1.4,0);boxCollider(p.x,p.y,p.z,.44,2.55,.66,yaw);
  const lamp=world(side*2.06,.13,1.18);scatter.add('lamp',K.lampParts,lamp.x,lamp.y,lamp.z,0,.68);
  const flag=K.bannerMesh(.66,1.23,side<0?'#11666e':'#bd554a','#ffe59c');
  flag.position.set(side*1.88,3.27,.38);gate.add(flag);
 }
 const marquee=K.signpost(['WONDERWORKS','SUNSET BOARDWALK'],{w:3.96,h:1.04,postH:4.72,bg:'#153b48',trim:'#ffce78',sizes:[42,27]});
 const poles=marquee.children[0];if(poles){marquee.remove(poles);poles.geometry.dispose();}
 marquee.position.z=.38;gate.add(marquee);
 const contour=new T.Shape();contour.moveTo(-1.33,0);contour.lineTo(1.33,0);contour.lineTo(1.33,2.47);
 contour.absarc(0,2.47,1.33,0,Math.PI,false);contour.lineTo(-1.33,0);
 const glow=new T.MeshBasicMaterial({color:0xff996d,opacity:.62,transparent:true,side:T.DoubleSide,depthWrite:false});
 glow.userData.own=true;
 const veil=new T.Mesh(new T.ShapeGeometry(contour,24),glow);veil.position.y=.14;gate.add(veil);
 animate(t=>{glow.opacity=ctx.settings.reducedMotion ? .65 : .6+.08*Math.sin(t*1.45);});
 ctx.addInteract({pos:world(0,.1,2.15),radius:2.65,label:'Enter Wonderworks Park',act:ctx.enterWonderworks});
 return {...WONDERWORKS,known:true,spawn:{pos:world(0,.1,3.55),yaw:-Math.PI/2}};
}
