import * as T from '../lib/three.module.min.js';
import { mergeMeshes, metal, seeded, sheet } from './geometry.mjs';
import { grit } from './materials.mjs';
import { center, clamp, mix, worldPoint } from './track.mjs';
import { facadeSurface, paintedLine } from './surfaces.mjs';

const waterline = -3.5;
const boxGeometry = new T.BoxGeometry(1,1,1);
export const shoreEdge = s => center(s)-52-8*Math.sin(s*.016)-6*Math.cos(s*.039);

function staging() {
  const meshes=[];
  function box(material, position, size, yaw=0) {
    const mesh=new T.Mesh(boxGeometry,material);
    mesh.position.fromArray(position);
    mesh.scale.fromArray(size);
    mesh.rotation.y=yaw;
    meshes.push(mesh);
    return mesh;
  }
  function add(geometry,material) {
    const mesh=new T.Mesh(geometry,material);
    meshes.push(mesh);
    return mesh;
  }
  function addTo(group) {
    group.add(...mergeMeshes(meshes));
    for(const mesh of group.children)mesh.receiveShadow=true;
  }
  return {box,add,addTo};
}

function freighter(paint, size, cargo, materials) {
  const shell = new T.Group(), deck = staging();
  const {box,add} = deck;
  const [length,width] = size;
  const weatherHull = metal(0x824739,.68,.25);
  const darkPaint = metal(paint,.64,.38);
  darkPaint.side=weatherHull.side=T.DoubleSide;
  const [steel,white,glazing,rubber,yellow] = materials;
  const hull = [[0,.06,2.76],[.061,.38,2.28],[.165,.79,1.81],[.26,.98,1.56],
    [.77,1,1.57],[.89,.86,1.71],[.969,.68,1.95],[1,.55,2.01]];
  function profile(t) {
    const upper=clamp(hull.findIndex(station=>station[0]>=t),1,hull.length-1);
    const [ta,wa,ha]=hull[upper-1], [tb,wb,hb]=hull[upper];
    const f=clamp((t-ta)/(tb-ta),0,1);
    return [mix(wa,wb,f)*width/2,mix(ha,hb,f)];
  }
  for(const side of [-1,1]){
    for(const upper of [false,true]){
      add(sheet(44,5,(t,v)=>{
        const [w,gunwale]=profile(t), z=mix(-length/2,length/2,t);
        if(upper)return [side*w*(.975+.025*v),mix(.28,gunwale,v),z];
        return [side*w*mix(.59,.975,v),mix(-1.9,.28,v),z];
      }),upper?darkPaint:weatherHull);
    }
    for(let i=3;i<=22;i++){
      const t=i/25,[w,h]=profile(t);
      const z=mix(-length/2,length/2,t);
      box(steel,[side*w,h-.16,z],[.073,.15,length*.042]);
      box(white,[side*w*.92,h+.30,z],[.043,.61,.061]);
      box(rubber,[side*w*.98,.63,z],[.164,.15,.16]);
    }
  }
  const deckMat=metal(0x5e6963,.83,.11);
  add(sheet(44,9,(t,u)=>{
    const [w,gunwale]=profile(t);
    return [mix(w,-w,u),gunwale-.17,mix(-length/2,length/2,t)];
  }),deckMat);
  const lengthScale=cargo?1.0:.67;
  for(const [y,w,h,d,z] of [[2.55,.72,.76,4.90, .22],[3.17,.55,.65,3.86,.245],[3.76,.58,.43,3.65,.231]]) {
    box(white,[0,y,z*length],[w*width,h,d*lengthScale]);
  }
  box(steel,[0,4.14,length*.237],[width*.61,.19,4.2*lengthScale]);
  for(let i=-3;i<=3;i++){
    box(glazing,[i*width*.070,3.78,length*.231-1.83*lengthScale],[width*.059,.285,.044]);
  }
  for(const side of [-1,1]){
    box(glazing,[side*width*.30,3.76,length*.231],[.05,.27,3.24*lengthScale]);
    box(yellow,[side*width*.284,3.20,length*.249+2.47*lengthScale],[.04,.64,.24]);
    box(steel,[side*width*.35,1.95,length*.16],[.055,.13,4]);
  }
  box(steel,[0,4.79,length*.248],[.14,1.43,.14]);
  box(white,[0,5.53,length*.248],[1.25,.12,.27]);
  box(white,[width*.22,2.19,-length*.234],[.59,.48,.42]);
  box(steel,[-width*.21,2.25,-length*.213],[.44,.75,.50]);
  if(cargo){
    for(let row=0;row<6;row++){
      for(const side of [-1,1]){
        const z=mix(-length*.26,length*.092,row/5);
        const paint=materials[5+(row+Number(side>0))%3];
        box(paint,[side*width*.23,2.47,z],[width*.38,1.25,length*.059]);
        box(steel,[side*width*.23,3.11,z],[width*.38,.065,length*.059]);
        for(const corner of [-1,1])box(steel,[side*width*.23+corner*width*.174,2.47,z-length*.0299],[.057,1.27,.032]);
      }
    }
  } else {
    for(const side of [-1,1])for(let i=0;i<4;i++){
      box(rubber,[side*width*.43,1.12,length*(i*.108-.17)],[.31,.47,.44]);
    }
    box(yellow,[0,2.63,-length*.17],[width*.61,.84,length*.19]);
    box(steel,[0,3.05,-length*.17],[width*.65,.11,length*.21]);
  }
  deck.addTo(shell);
  return shell;
}

function breakwater(group, side, start, end, seed) {
  const rand=seeded(seed);
  const geometry=new T.IcosahedronGeometry(1,1);
  const rock = new T.InstancedMesh(geometry,metal(0xa6a396,.98,0),Math.ceil((end-start)/1.95)*5);
  const marker = new T.Object3D();
  const tint=new T.Color();
  let index=0;
  for(let s=start;s<end;s+=1.95){
    for(let row=0;row<5;row++){
      const u=side*(29.5+row*.94+rand()*1.28);
      const [x,,z]=side>0?worldPoint(s,u):[shoreEdge(s)+3.1-row*.87,0,-s];
      const jitter=.66+rand()*.88;
      marker.position.set(x,waterline+.96-row*.20+(rand()-.50)*.58,z+rand()*1.7);
      marker.scale.set(jitter*(.88+rand()*.55),jitter*(.46+rand()*.3),jitter*(.94+rand()*.6));
      marker.rotation.set(rand()*2.8,rand()*6.28,rand()*2.1);
      marker.updateMatrix();
      rock.setMatrixAt(index,marker.matrix);
      tint.setHSL(.09+rand()*.06,.045+rand()*.13,.48+rand()*.24);
      rock.setColorAt(index++,tint);
    }
  }
  rock.count=index;
  rock.receiveShadow=true;
  group.add(rock);
}

function waterfrontDistrict(group, concrete, steel, glazing, white, rubber) {
  const map=grit(719,[96,94,88],42);
  map.repeat.set(3.6,168);
  const lawnMap=grit(985,[142,152,104],58);
  lawnMap.repeat.set(21,96);
  const asphalt=new T.MeshStandardMaterial({map,roughness:.92,bumpMap:map,bumpScale:.025});
  const lawn=new T.MeshStandardMaterial({map:lawnMap,color:0xa0ab80,roughness:.98,bumpMap:lawnMap,bumpScale:.038});
  const markings=paintedLine(0xd4d6c2), safety=paintedLine(0xdcb457);
  const district=staging();
  const {box,add}=district;
  const roadX=s=>shoreEdge(s)-34-2.2*Math.sin((s-702)*.019);
  const stretch=(channel,from,to,near,far,y,material)=>{
    const strip=sheet(Math.ceil((to-from)/4),5,(a,b)=>{
      const s=mix(from,to,a);
      return [channel(s)+mix(near,far,b),y,-s];
    });
    add(strip,material);
  };
  stretch(roadX,655,1107,-3.8,3.8,-.835,asphalt);
  stretch(roadX,655,1107,-4.55,-3.8,-.765,concrete);
  stretch(roadX,655,1107,3.8,4.55,-.765,concrete);
  stretch(shoreEdge,691,1078,-92,-52,-.847,lawn);
  stretch(shoreEdge,703,1055,-8.7,-5.2,-.726,concrete);
  for(let s=657;s<1102;s+=10.4) {
    const dx=roadX(s+1)-roadX(s-1);
    box(markings,[roadX(s),-.823,-s],[.119,.012,4.44],-Math.atan(dx*.5));
  }
  for(const s of [740,858,1044]){
    const quay=shoreEdge(s);
    const length=quay-roadX(s)-8.45;
    box(asphalt,[roadX(s)+length*.5,-.839,-s],[length,.068,4.4]);
    for(let j=0;j<5;j++)box(safety,[quay-10.2-j*.46,-.797,-s+1.63],[.24,.012,1.04],-.28);
  }

  const shell=facadeSurface(0x8a9992), roof=metal(0x57706b,.79,.23), trim=metal(0x404d4c,.56,.42);
  const canopy=metal(0x6a9092,.73,.37);
  for(const [s,height,width,length] of [[806,5.4,16.3,38],[946,7.1,23.0,49],[1020,4.5,13.9,23]]) {
    const x=shoreEdge(s)-50.3;
    const loading=x+width/2;
    const floor=-.77;
    const peak=floor+height;
    box(concrete,[x,floor-.075,-s],[width+1.2,.33,length+1.7]);
    box(shell,[x,floor+height*.43,-s],[width,height*.86,length]);
    for(const edge of [-1,1]){
      const pitch=box(roof,[x+edge*width*.248,peak-width*.024,-s],[width*.52,.27,length+1.1]);
      pitch.rotation.z=-edge*.115;
      box(trim,[x+edge*width*.50,peak-width*.055,-s],[.21,.26,length+1.06]);
      for(let z=-length*.38;z<length*.40;z+=3.88){
        box(steel,[x+edge*width*.506,peak-height*.44,-s+z],[.19,height*.88,.135]);
        box(glazing,[x+edge*width*.505,peak-height*.29,-s+z+1.5],[.061,height*.22,2.9]);
      }
    }
    const deck=box(canopy,[loading+1.55,floor+3.07,-s+2],[3.05,.22,length*.68]);
    deck.rotation.z=-.047;
    for(let z=-length*.24;z<length*.40;z+=6.8) {
      box(steel,[loading+2.85,floor+1.45,-s+z],[.15,2.97,.158]);
      box(rubber,[loading+.064,floor+1.29,-s+z],[.10,2.43,2.05]);
      box(white,[loading+.09,floor+2.69,-s+z],[.07,.107,1.89]);
    }
    box(trim,[x+width*.23,peak+.25,-s-length*.23],[width*.31,.59,3.1]);
  }

  for(let s=705;s<1057;s+=19) {
    const x=shoreEdge(s)-6.85;
    box(steel,[x,.633,-s],[.079,2.66,.078]);
    box(steel,[x-.22,1.94,-s],[.50,.078,.094]);
    box(white,[x-.45,1.924,-s],[.19,.147,.22]);
    box(trim,[x+.99,-.459,-s-7],[.24,.36,1.0]);
    box(concrete,[x+.99,-.649,-s-7],[.31,.159,1.105]);
  }
  district.addTo(group);
}

export function buildHarbor(group, clock) {
  const steel=metal(0x525e61,.54,.48), white=metal(0xbec4bb,.65,.05);
  const glazing=metal(0x31525e,.31,.48), rubber=metal(0x222e33,.86,.02), yellow=metal(0xc88f38,.69,.24);
  const concreteMap=grit(685,[142,138,130],53);
  concreteMap.repeat.set(4.3,1.2);
  const concrete=new T.MeshStandardMaterial({
    color:0xaba7a0,map:concreteMap,bumpMap:concreteMap,bumpScale:.055,roughness:.89,
  });
  const cargoLiveries=[metal(0x884a35,.7,.23),metal(0xc39853,.68,.18),metal(0x50696b,.61,.24)];
  const apron=staging();
  const {box}=apron;
  for(let s=681;s<=1055;s+=12) {
    const x=shoreEdge(s);
    box(concrete,[x-2.42,-2.33,-s],[5.4,3.52,12.38]);
    box(concrete,[x-1.72,-.587,-s],[5.05,.23,12.0]);
    box(steel,[x+.63,-.115,-s],[.20,.41,.52]);
    box(rubber,[x+.36,-2.01,-s],[.38,2.0,.42]);
    box(steel,[x-1.28,-.29,-s],[.17,.86,.18]);
    box(steel,[x-1.28,.04,-s],[.07,.052,12.07]);
  }
  for(const s of [781,973]){
    const x=shoreEdge(s)+7.0;
    box(concrete,[x,-.99,-s],[24.2,.70,8.4]);
    box(steel,[x,-.56,-s],[24.1,.15,8.01]);
    for(const end of [-1,1])for(let j=0;j<5;j++){
      box(steel,[x-9.8+j*4.8,-2.27,-s+end*3.64],[.27,3.31,.31]);
      box(white,[x-9.8+j*4.8,-.12,-s+end*3.88],[.11,.74,.128]);
    }
    box(white,[x,-.022,-s+3.84],[23.7,.06,.083]);
    box(white,[x,-.022,-s-3.84],[23.7,.06,.083]);
  }
  for(const s of [732,856,1040]){
    const x=shoreEdge(s)-17.3;
    box(concrete,[x,-.45,-s],[17.3,.44,26]);
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      box(cargoLiveries[(i+j)%3],[x+i*3-6,.62,-s+j*12.2-6],[2.43,2.1,11.7]);
      if((s+i+j)%4===1)box(cargoLiveries[(i+j+1)%3],[x+i*3-6,2.74,-s+j*12.2-6],[2.41,2.12,11.7]);
    }
    box(white,[x-4.7,.56,-s-17],[3.4,2.38,5.8]);
    box(glazing,[x-4.7,.92,-s-14.08],[2.95,.59,.055]);
    box(steel,[x-4.7,1.85,-s-17],[3.65,.19,6.11]);
  }
  apron.addTo(group);
  const district=new T.Group();
  waterfrontDistrict(district,concrete,steel,glazing,white,rubber);
  group.add(district);
  breakwater(group,-1,691,1055,678);
  breakwater(group,1,592,727,986);
  const livery=[steel,white,glazing,rubber,yellow,...cargoLiveries];
  const ships=[];
  for(const [s,u,heading,length,width,paint,cargo] of [
    [915,48,.46,25,6.8,0x35555c,false],
    [998,84,-.44,69,12.8,0x394e5b,true],
    [985,-23,-.19,20,5.8,0x625543,false],
  ]){
    const [x,,z]=worldPoint(s,u);
    const ship=freighter(paint,[length,width],cargo,livery);
    ship.position.set(x,waterline,z);
    ship.rotation.y=heading;
    group.add(ship);
    ships.push({ship,phase:s*.08,heading});
  }
  return ()=> {
    for(const {ship,phase,heading} of ships){
      const pulse=clock.value*.98+phase;
      ship.position.y=waterline+Math.sin(pulse)*.092;
      ship.rotation.set(Math.sin(pulse*.87)*.011,heading,Math.cos(pulse)*.019,'YXZ');
    }
  };
}
