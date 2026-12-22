// Every map region: [centre lon, centre lat, width in degrees]. Height follows from 16:9.
export const REGIONS={
 levant:[36.2,31.9,15],meso:[45.2,32.4,13],neareast:[43.5,33.2,42],persia:[48,32,74],caliph:[34,30,104],aegean:[25,38.2,14.5],
 india:[80,21.5,56],china:[107,32,62],med:[17,41.5,68],europe:[12,50,60],north:[0,54.5,122],france:[2,47.6,23],central:[10,50,29],
 asia:[76,42,134],capeindia:[38,3,142],armada:[-3,50,70],napoleon:[28.5,54.4,27],atlantic:[-25,22,132],southam:[-62,-11,96],judson:[12.5,5,188],
 africa:[20,1.5,131],russia:[62,56,114],pacific:[145,20,150],ww2:[22,46,90],soviet:[98,58,172],germany:[10.6,51.6,14.5],caribbean:[-82.5,26,38],
 nile:[31,25.2,31],kush:[37.5,19.6,46],iberia:[-3.5,40,22.5],americas:[-76,3,128],unify:[13,46,48],holyland:[34.7,31.3,9.4]};
export const W=1600,H=900;
export function frame(id){const [lo,la,w]=REGIONS[id];const k=id==='judson'||id==='capeindia'||id==='africa'||id==='southam'?1:Math.cos(la*Math.PI/180);const h=w*k*H/W;return{l:lo-w/2,r:lo+w/2,t:la+h/2,b:la-h/2,w,h}}
