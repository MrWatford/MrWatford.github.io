import * as T from '../lib/three.module.min.js';

function material(color,roughness,metalness=0) {
  return new T.MeshStandardMaterial({color,roughness,metalness});
}

function extrude(shape,depth,bevel,mat) {
  return new T.Mesh(new T.ExtrudeGeometry(shape,{
    depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:8,
  }),mat);
}

function block(parent,mat,x,y,z,w,h,d) {
  const part=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
  part.position.set(x,y,z);
  parent.add(part);
}

function fascia(model,dash) {
  const {layout,trim}=dash, {exposed,seats}=model.recipe.body;
  const single=seats===1;
  const [x,y,z]=model.recipe.cockpit.screen;
  const left=single?.195:exposed?.225:.30, right=single?.195:exposed?.37:.88;
  const shape=new T.Shape();
  shape.moveTo(-left,-.35);
  shape.quadraticCurveTo(-left-.016,-.038,-left,.002);
  shape.quadraticCurveTo(-left*.66,.026,-.12,.016);
  shape.lineTo(.14,.011);
  shape.quadraticCurveTo(right*.75,.006,right,.005);
  shape.quadraticCurveTo(right+.012,-.035,right,-.33);
  shape.lineTo(-left,-.35);

  const housing=extrude(shape,.045,.013,material(layout==='twin'||layout==='sweep'?0x292321:0x14191d,.78,.02));
  housing.position.set(x,y-.044,z+.015);
  model.body.add(housing);

  const panel=material(trim,.43,.48), recess=material(0x0f1316,.72,.05);
  const detail=new T.Group();
  detail.position.set(x,y-.044,z+.075);
  model.body.add(detail);
  const carpet=material(0x202226,.97);
  const footwell=new T.Group();
  footwell.position.set(x,y-.40,z+.38);
  block(footwell,carpet,(right-left)/2,0,0,left+right,.04,.90);
  if(!single&&!exposed) {
    block(footwell,carpet,.316,.070,-.032,.168,.15,.68);
    block(footwell,material(0x272c32,.63,.12),.316,.154,-.115,.151,.028,.49);
  }
  model.body.add(footwell);
  if(single||exposed) {
    block(detail,panel,0,-.027,0,.20,.012,.012);
    block(detail,recess,0,-.055,0,.139,.032,.012);
  } else {
    const long=layout==='ev'||layout==='sweep';
    block(detail,panel,.28,-.049,0,long?.99:.93,.012,.012);
    const ventWidth=long?.235:.139;
    for(const ventX of [-.208,.297,.506]){
      block(detail,recess,ventX,-.023,.003,ventWidth,.031,.011);
    }
    const fins=new T.InstancedMesh(new T.BoxGeometry(ventWidth-.013,.0024,.005),panel,9);
    const matrix=new T.Matrix4();
    let index=0;
    for(const ventX of [-.208,.297,.506]) {
      for(let line=0;line<3;line++) {
        fins.setMatrixAt(index++,matrix.makeTranslation(ventX,-.031+line*.008,.010));
      }
    }
    detail.add(fins);
  }
  return [housing,detail,footwell];
}

function steering(model,layout,trim) {
  const race=model.recipe.body.seats===1, legacy=layout==='twin'||layout==='sweep'||layout==='single';
  const pivot=model.steeringWheel.parent, original=model.steeringWheel.children[0];
  const wheel=new T.Group();
  const rubber=material(legacy?0x28211e:0x21272b,.86);
  const spokes=material(legacy?0xa99c89:trim,.37,.66);
  const points=[];
  for(let i=0;i<32;i++) {
    const angle=i/32*Math.PI*2, x=Math.cos(angle), y=Math.sin(angle);
    points.push(new T.Vector3((race?.106:.102)*x,(race?.069:.097)*Math.max(legacy?-1:-.80,y),0));
  }
  const grip=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),48,legacy?.011:.014,8,true),rubber);
  wheel.add(grip);
  for(const side of [-1,1]) {
    const spoke=new T.Mesh(new T.BoxGeometry(.081,.017,.012),spokes);
    spoke.position.set(side*.057,-.013,-.004);
    spoke.rotation.z=side*(legacy?.19:.30);
    wheel.add(spoke);
  }
  if(!race)block(wheel,spokes,0,-.044,-.004,.020,.061,.014);
  const hub=new T.Mesh(new T.SphereGeometry(1,20,10),rubber);
  hub.scale.set(race?.062:.046,.032,.017);
  hub.position.z=.004;
  wheel.add(hub);
  model.steeringWheel.add(wheel);
  const p=pivot.position.clone();
  return active=>{
    original.visible=!active;
    wheel.visible=active;
    pivot.position.set(p.x,p.y-(active?(race?.031:.046):0),p.z+(active?.069:0));
  };
}

export function cockpitHardware(model,dash) {
  const panels=fascia(model,dash);
  const showWheel=steering(model,dash.layout,dash.trim);
  const show=active=>{
    for(const panel of panels)panel.visible=active;
    if(model.cabinSkin)model.cabinSkin.visible=!active;
    if(model.exteriorDash)model.exteriorDash.visible=!active;
    showWheel(active);
  };
  show(false);
  return show;
}
