// A separate preview-only waystation; the four Portal Gardens arches keep their original coordinates.
import * as T from '../../lib/three.module.min.js';
import * as K from '../engine/kit.js';
import { el } from '../ui/ui.js';
import { DRILL_AWARD } from './summit-rescue-drill.js';

export const RESCUE_POST = Object.freeze({id:'rescue-post', name:'Rescue Post', x:13.05, z:25.1});
export const RESCUE_ROUTES = Object.freeze([
 {id:'summit-rescue', number:'01', name:'Snowline Pass', hazard:'Avalanche drill', award:DRILL_AWARD,
  description:'Follow the teal markers through a snowy valley and wait inside the warming hut.',tone:'snow'},
 {id:'redbank-creek', number:'02', name:'Redbank Creek', hazard:'High water drill', award:'summit-rescue:redbank-cleared',
  description:'Follow the amber trail uphill to the overlook before the creek rises.',tone:'creek'}
].map(Object.freeze));
export function rescuePostBody(state, launch, close) {
 return el('div',{class:'rescue-dispatch'},
   el('p',{class:'rescue-kicker'},'AURORA JUNCTION  /  DISPATCH'),
   el('p',{class:'rescue-intro'},'Two practice drills. You can explore before starting either one.'),
   el('div',{class:'rescue-options'},RESCUE_ROUTES.map(d=>el('article',{class:'rescue-route '+d.tone},
     el('div',{class:'rescue-illustration','aria-hidden':'true'},el('span',{},'DRILL '+d.number)),
     el('div',{class:'rescue-route-text'},
       el('p',{class:'rescue-hazard'},d.hazard),
       el('h3',{},d.name),
       el('p',{},d.description),
       el('div',{class:'rescue-route-actions'},el('span',{class:'rescue-status'+(state.has(d.award)?' done':'')},state.has(d.award)?'✓ Completed':'Ready to explore'),
        el('button',{class:'btn '+(d.tone==='snow'?'primary':'warm'),'aria-label':'Visit '+d.name,onclick:()=>launch(d.id)},'Visit'))
      )))),
   el('div',{class:'row end'},el('button',{class:'btn ghost',onclick:close},'Back to the hub')));
}

export function buildRescuePost(ctx,{ground,boxCollider,scatter,animate}) {
 const {x,z}=RESCUE_POST, y=ground(x,z), group=new T.Group(), yaw=-Math.PI/2, V=T.Vector3;
 group.name='Summit Rescue Post';group.rotation.y=yaw;group.position.set(x,y,z);ctx.root.add(group);
 const world=(x0,y0,z0)=>new V(x0,y0,z0).applyAxisAngle(new V(0,1,0),yaw).add(group.position);
 const solid=(x0,y0,z0,w,h,d)=>{const p=world(x0,y0,z0);boxCollider(p.x,p.y,p.z,w,h,d,yaw);};
 const add=(g,m,x0,y0,z0)=>{const o=new T.Mesh(g,m);o.position.set(x0,y0,z0);o.castShadow=ctx.quality.shadows;o.receiveShadow=true;group.add(o);return o;};
 const block=(w,h,d,m,x0,y0,z0)=>add(new T.BoxGeometry(w,h,d),K.mat(m),x0,y0,z0);
 block(5.08,.22,3.64,'ashlarGrey',0,.075,.16);solid(0,.075,.16,5.08,.22,3.64);
 block(4.87,.034,3.33,'flagWarm',0,.205,.16);
 block(3.65,.103,1.25,'ashlar',0,.034,2.24);solid(0,.034,2.24,3.65,.103,1.25);
 const arch=K.archFrame(2.65,3.85,.65,{gem:0x7dc9e5,stone:'ashlar',thick:.43});arch.position.y=.22;group.add(arch);
 for(const i of [-1,1]){
   solid(i*1.52,1.57,0,.46,2.63,.66);
   const poleX=i*2.25;block(.14,2.62,.14,'iron',poleX,1.47,-.81);
   const flag=K.bannerMesh(.76,1.38,i<0?'#32768a':'#b36841','#ffd27a');flag.position.set(poleX,2.72,-.73);group.add(flag);
   const p=world(i*2.04,.2,.58);scatter.add('lamp',K.lampParts,p.x,p.y,p.z,0,.62);
 }
 const s=new T.Shape();s.moveTo(-1.30,0);s.lineTo(1.30,0);s.lineTo(1.30,2.52);s.absarc(0,2.52,1.30,0,Math.PI,false);s.lineTo(-1.30,0);
 const veil=new T.MeshBasicMaterial({color:0x73c7e0,opacity:.67,transparent:true,side:T.DoubleSide,depthWrite:false});
 veil.userData.own=true;
 const opening=add(new T.ShapeGeometry(s,24),veil,0,.23,.012);opening.castShadow=false;
 const mark=new T.MeshBasicMaterial({color:0xadf0fc,transparent:true,opacity:.52,side:T.DoubleSide,depthWrite:false});mark.userData.own=true;
 for(const [rx,ry,rz] of [[0,1.72,.024],[-.41,1.43,.029],[.46,1.98,.027]])add(new T.PlaneGeometry(.82,.017),mark,rx,ry,rz).rotation.z=.37;
 const compass=K.signpost(['SUMMIT RESCUE','Drill dispatch'],{w:3.65,h:1.10,postH:4.91,bg:'#20475f',trim:'#ffd58b',sizes:[43,25]});
 // Use the painted face and mount it on short brackets above the arch.
 if (compass.children[0]) {const posts=compass.children[0];compass.remove(posts);posts.geometry.dispose();}
 compass.position.set(0,.015,.19);group.add(compass);
 const arrow=K.signpost(['RESCUE POST','Near the Arrival Terrace'],{w:2.45,h:.89,postH:1.4,bg:'#20475f',trim:'#ffd58b',sizes:[47,25]});
 arrow.position.set(6.77,ground(6.77,22.96),22.96);arrow.rotation.y=.36;ctx.root.add(arrow);
 animate(t=>{if(!ctx.settings.reducedMotion){veil.opacity=.62+.07*Math.sin(t*1.25);mark.opacity=.38+.13*Math.sin(t*1.7);if(arch.userData.gem)arch.userData.gem.rotation.y=t*.48;}else{veil.opacity=.69;mark.opacity=.48;}});
 const approach=world(0,.12,2.14), respawn=world(0,.10,3.55);
 const open=()=>{
   ctx.pauseFor(true);
   ctx.ui.openPanel('Summit Rescue',rescuePostBody(ctx.state,id=>ctx.travel(id,'start'),()=>ctx.ui.closePanel()),{cls:'rescue-panel',onClose:()=>ctx.pauseFor(false)});
 };
 ctx.addInteract({pos:approach,radius:2.45,label:'Open Summit Rescue dispatch',act:open});
 return { ...RESCUE_POST, known:true, spawn:{pos:respawn,yaw:Math.PI/2}, open };
}
