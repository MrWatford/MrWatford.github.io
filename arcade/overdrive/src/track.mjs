export const WIDTH = 17.2;
export const FINISH = 1340;
export const RAMP = 413;

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

export const roadSurface = (track,s) => track.surfaceAt?.(s) ?? track.surface ?? null;

export const station = (track,s) => track.loop ? ((s%track.loop)+track.loop)%track.loop : s;
export const courseGap = (track,delta) => track.loop ? delta-Math.round(delta/track.loop)*track.loop : delta;

export function reverseRoute(track,description=track.reverseDescription??track.description) {
  const {finish,sectors}=track;
  const reverseInterval=([a,b])=>[finish-b,finish-a];
  return Object.freeze({
    ...track,direction:'reverse',subtitle:track.subtitle+' · reverse',description,ramp:null,
    course(s){
      const row=track.course(finish-s);
      return {...row,dx:-row.dx,yaw:row.yaw+Math.PI,bank:-row.bank,curvature:-row.curvature};
    },
    height:(s,u)=>track.height(finish-s,-u),
    worldPoint:(s,u,lift)=>track.worldPoint(finish-s,-u,lift),
    gates:track.gates.map(s=>finish-s).reverse(),
    sectors:[[0,sectors.at(-1)[1]],...sectors.slice(1).map(([s],i)=>[finish-s,sectors[i][1]]).reverse()],
    reflectionSites:track.reflectionSites?.map(site=>({...site,at:finish-site.at})).reverse(),
    props:track.props?.map(([kind,s,u])=>[kind,finish-s,-u]).reverse(),
    grit:track.grit?.map(({from,to,min,max})=>({from:finish-to,to:finish-from,min:-max,max:-min})),
    enclosure:track.enclosure&&reverseInterval(track.enclosure),
    surfaceAt:track.surfaceAt?s=>track.surfaceAt(finish-s):undefined,
    shortcuts:track.shortcuts?.map(cut=>({...cut,side:-cut.side,from:finish-cut.to,to:finish-cut.from,
      split:finish-cut.merge,merge:finish-cut.split})).reverse(),
  });
}

export function withLaps(circuit,count) {
  const laps=Number.isInteger(count) ? clamp(count,1,5) : 2;
  return Object.freeze({...circuit,laps,finish:circuit.loop*laps,distance:circuit.loop*laps});
}

export function center(s) {
  return -49 * smooth((s - 77) / 188)
    + 91 * smooth((s - 276) / 225)
    - 44 * smooth((s - 558) / 176)
    + 43 * smooth((s - 844) / 223)
    - 39 * smooth((s - 1093) / 230);
}

export function metropolitanGrade(s) {
  const viaduct = 3.6 * smooth((s - 585) / 180) + 6 * smooth((s - 795) / 140) - 5 * smooth((s - 1100) / 200);
  return .12 + .36 * Math.sin(s / 96) + viaduct;
}

function elevation(s) {
  const t = clamp((s - 387) / 26, 0, 1);
  const ramp = 2.35 * t * t * (1 - smooth((s - RAMP) / 25));
  return metropolitanGrade(s)+ramp;
}

export function course(s) {
  const dx = (center(s + .35) - center(s - .35)) / .7;
  const yaw = Math.atan(dx);
  const curvature = (center(s + 1) - 2 * center(s) + center(s - 1)) / Math.pow(1 + dx * dx, 1.5);
  const bank = clamp(curvature * 7, -.102, .102);
  return { x: center(s), y: elevation(s), z: -s, yaw, dx, curvature, bank };
}

export function height(s, u) {
  const row = course(s);
  return row.y - row.bank * u - Math.abs(u) * .008;
}

export function worldPoint(s, u, lift = 0) {
  const row = course(s);
  return [row.x + Math.cos(row.yaw) * u, row.y - row.bank * u - Math.abs(u) * .008 + lift, row.z + Math.sin(row.yaw) * u];
}

export const METROPOLITAN = Object.freeze({
  id:'metropolitan-rush', name:'Metropolitan Rush', title:['Metropolitan','Rush'], subtitle:'Dockside sprint',
  description:'Four cars. One sprint through the freight district and out across the North Span.',
  width:WIDTH, finish:FINISH, distance:FINISH, ramp:RAMP, course, height, worldPoint,
  sectors:[[0,'Freight District'],[320,'Breakwater Crest'],[490,'North Approach'],[785,'North Span']],
  gates:[],
});

// Open routes share a coordinate system: s advances down the course and u is distance across it.
export function openRoute(definition, centerline, elevation) {
  function course(s) {
    const x=centerline(s), dx=(centerline(s+.35)-centerline(s-.35))/.7;
    const curvature=(centerline(s+1)-2*x+centerline(s-1))/Math.pow(1+dx*dx,1.5);
    return {x,y:elevation(s),z:-s,dx,yaw:Math.atan(dx),curvature,bank:clamp(curvature*7,-.105,.105)};
  }
  function atHeight(row,u) {
    return row.y-row.bank*u-Math.abs(u)*.008;
  }
  function height(s,u) {
    return atHeight(course(s),u);
  }
  function worldPoint(s,u,lift=0) {
    const row=course(s);
    return [row.x+Math.cos(row.yaw)*u,atHeight(row,u)+lift,row.z+Math.sin(row.yaw)*u];
  }
  let distance=0, previous=course(0);
  for(let s=1;s<=definition.finish;s++) {
    const next=course(s);
    distance+=Math.hypot(next.x-previous.x,next.y-previous.y,1);
    previous=next;
  }
  return Object.freeze({ramp:null,gates:[],...definition,distance,course,height,worldPoint});
}
