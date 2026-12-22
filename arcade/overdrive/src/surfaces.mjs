import * as T from '../lib/three.module.min.js';
import { grit } from './materials.mjs';

const positionGLSL = 'varying vec3 surfacePosition;';

function worldPosition(shader) {
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+positionGLSL)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 surfacePoint=vec4(position,1.);
      #ifdef USE_INSTANCING
        surfacePoint=instanceMatrix*surfacePoint;
      #endif
      surfacePosition=(modelMatrix*surfacePoint).xyz;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+positionGLSL);
}

const noise = `
float surfaceHash(vec2 point) {
  vec3 p = fract(point.xyx * .1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x+p.y)*p.z);
}
float surfaceNoise(vec2 point) {
  vec2 i = floor(point), f = fract(point);
  f = f*f*(3.-2.*f);
  return mix(mix(surfaceHash(i),surfaceHash(i+vec2(1.,0.)),f.x),
    mix(surfaceHash(i+vec2(0.,1.)),surfaceHash(i+1.),f.x),f.y);
}
`;

export function asphaltSurface(span) {
  const map=grit(76,[99,97,94],41);
  map.repeat.set(9,span/2.15);
  const material = new T.MeshStandardMaterial({
    color:0xffffff, map, bumpMap:map, bumpScale:.007, roughness:.89, vertexColors:true,
  });
  material.userData.raceRoad=true;
  material.onBeforeCompile=shader=>{
    worldPosition(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+noise)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p = surfacePosition.xz;
        float resurfacing = smoothstep(.22,.76,surfaceNoise(p*vec2(.52,.072) + vec2(.0,2.)));
        float wash = surfaceNoise(p*vec2(.15,.18))*.58 + surfaceNoise(p*.63)*.42;
        vec2 lay = p*vec2(1.4,.091);
        float longitudinal = surfaceNoise(lay)*.09;
        float joint = abs(fract(p.y*.0208 + surfaceNoise(vec2(p.x*.18,p.y*.019))*.018) - .5);
        float seal = (1.-smoothstep(.001,.005+fwidth(joint),joint)) * smoothstep(.20,.48,wash);
        float tar = smoothstep(.80,.91,surfaceNoise(p*vec2(.31,.069))) * .26;
        float deposits = smoothstep(.67,.86,surfaceNoise(p*.75)) * .18;
        diffuseColor.rgb *= .79 + resurfacing*.25 + wash*.19 + longitudinal - seal*.29 - tar;
        diffuseColor.rgb += vec3(.026,.018,.009)*deposits;
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor *= .99 - resurfacing*.064 - tar*.3;
      `);
  };
  return material;
}

export function paintedLine(color) {
  const material=new T.MeshStandardMaterial({color,roughness:.84});
  material.onBeforeCompile=shader=>{
    worldPosition(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+noise)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p = surfacePosition.xz;
        float grain = surfaceNoise(p*31.);
        float wear = surfaceNoise(p*1.4)*.72 + grain*.28;
        float distanceFade = 1. - smoothstep(.22,1.65,length(fwidth(p)));
        float worn = smoothstep(.68,.86,wear)*distanceFade;
        diffuseColor.rgb *= .91 + .12*grain - worn*.60;
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.065,.061,.058),worn*.34);
      `);
  };
  return material;
}

// The road and its markings share the same banked mesh. Interpolating the
// route coordinates on that mesh keeps the paint attached on curves and steep sections.
export function stripedAsphalt(width,from,to,gates,shoulderDust=1,neon=false,frost=null) {
  const material=new T.MeshStandardMaterial({roughness:.92});
  material.userData.raceRoad=true;
  const gateMask=gates.map(s=>`(1. - step(.51, abs(s - ${s.toFixed(2)} - parity*.47)))`).join(' + ');
  material.onBeforeCompile=shader=>{
    worldPosition(shader);
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 roadUV;')
      .replace('#include <uv_vertex>','#include <uv_vertex>\nroadUV=uv;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 roadUV;\n'+noise)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=surfacePosition.xz;
        float u=(roadUV.x-.5)*${width.toFixed(2)};
        float s=mix(${from.toFixed(2)},${to.toFixed(2)},roadUV.y);
        float fine=surfaceNoise(p*12.);
        float surfaceMix=surfaceNoise(p*.83)*.42+surfaceNoise(p*vec2(.21,.05))*.58;
        float dust=smoothstep(${(width*.385).toFixed(2)},${(width*.495).toFixed(2)},abs(u))
          *surfaceNoise(p*1.85)*${shoulderDust.toFixed(2)};
        float seam=abs(fract(s*.028+.017*surfaceNoise(vec2(u*.33,s*.10)))-.48);
        float tar=(1.-smoothstep(.002,.008+fwidth(seam),seam))*.18;
        float rubber=(abs(mod(u,4.)-2.)-.78)*2.4;
        float gripLine=exp(-rubber*rubber);
        vec3 dry=vec3(.119,.112,.105)*( .72+.44*surfaceMix+.22*fine-.16*gripLine-tar);
        dry+=dust*vec3(.113,.074,.044);
        float edgeDist=abs(abs(u)-${(width*.5-.41).toFixed(2)}), laneDist=abs(abs(u)-${(width*.25).toFixed(2)});
        float middleDist=abs(abs(u)-.105);
        float aa=max(.011,fwidth(u)*.63);
        float dash=1.-smoothstep(4.43,4.48+fwidth(s),mod(s,11.));
        float white=max(1.-smoothstep(.045,.045+aa,edgeDist),
          (1.-smoothstep(.042,.042+aa,laneDist))*dash);
        float yellow=1.-smoothstep(.045,.045+aa,middleDist);
        float parity=mod(floor(u+${(width*.5).toFixed(2)}),2.);
        float gate=min(1.,${gateMask});
        float wear=smoothstep(.68,.93,.46*fine+.54*surfaceNoise(p*1.95));
        diffuseColor.rgb *= mix(mix(dry,vec3(.57,.358,.057),yellow*(1.-wear*.57)),
          vec3(.65,.611,.533),max(white,gate)*(1.-wear*.57));
      `);
    if(frost) {
      const {zones,fade,tunnel}=frost;
      const boundary=n=>n.toFixed(2);
      const iceMask=zones.map(({from,to})=>`(smoothstep(${boundary(from)},${boundary(from+fade)},s)*
        (1.-smoothstep(${boundary(to-fade)},${boundary(to)},s)))`).join('+');
      shader.fragmentShader=shader.fragmentShader.replace('float edgeDist=',`
        float ice=${iceMask};
        float tunnel=smoothstep(${boundary(tunnel[0])},${boundary(tunnel[0]+22)},s)*
          (1.-smoothstep(${boundary(tunnel[1]-18)},${boundary(tunnel[1])},s));
        float hoar=smoothstep(.25,.81,surfaceMix*.7+surfaceNoise(vec2(u*1.41,s*.22))*.3);
        float trackSalt=smoothstep(.61,.89,abs(u)/${boundary(width*.5)}+surfaceMix*.14)*(1.-tunnel);
        dry=mix(dry,vec3(.184,.249,.297)*(.78+.32*hoar),ice*(.50+.43*hoar));
        dry=mix(dry,vec3(.448,.488,.515),trackSalt*(.18+.50*fine));
        dry*=1.-tunnel*.31;
        float edgeDist=`)
        .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=mix(.90,mix(.46,.20,hoar),ice);
        `)
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          float run=abs(mod(s+6.,12.)-6.);
          float ceilingLight=exp(-run*.34)*exp(-pow((abs(u)-4.4)*.23,2.));
          totalEmissiveRadiance+=tunnel*ceilingLight*vec3(.055,.075,.086);
        `);
    }
    if(neon) {
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          float run=abs(mod(s+12.,24.)-12.);
          float laneDistance=(abs(u)-5.85)*.67;
          float lamps=exp(-laneDistance*laneDistance)*exp(-run*.21);
          vec3 edgeLight=mix(vec3(.23,.045,.125),vec3(.035,.156,.25),step(0.,u));
          totalEmissiveRadiance+=edgeLight*lamps*(.26+.38*surfaceMix);
          totalEmissiveRadiance+=diffuseColor.rgb*max(white,yellow)*.065;
        `);
    }
  };
  return material;
}

export function weatherRoad(material,uniforms) {
  const prior=material.onBeforeCompile, key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|weather';
  material.onBeforeCompile=(shader,renderer)=>{
    prior.call(material,shader,renderer);
    if(!shader.fragmentShader.includes(positionGLSL))worldPosition(shader);
    if(!shader.fragmentShader.includes('float surfaceNoise(')){
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+noise);
    }
    Object.assign(shader.uniforms,uniforms);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      uniform float roadRain, roadSnow, roadMirrorWeight;
      uniform vec2 roadShelter;
      uniform sampler2D roadMirror;
      uniform mat4 roadMirrorVP;
      uniform vec4 roadMirrorPlane;
      uniform vec3 roadMirrorAnchor;
    `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      vec2 roadPoint=surfacePosition.xz;
      float station=-roadPoint.y;
      float covered=smoothstep(roadShelter.x,roadShelter.x+13.,station)*
        (1.-smoothstep(roadShelter.y-13.,roadShelter.y,station));
      float moisture=roadRain*(1.-covered*.77);
      float powder=roadSnow*(1.-covered);
      float ruts=.5, aggregate=.5, puddle=0., film=0.;
      if(roadRain+roadSnow>.001){
        ruts=surfaceNoise(roadPoint*vec2(.79,.115));
        aggregate=surfaceNoise(roadPoint*3.8);
        puddle=smoothstep(.28,.74,ruts*.76+aggregate*.24);
        film=moisture*(.52+puddle*.48);
        roughnessFactor=mix(roughnessFactor,mix(.42,.23,puddle),film);
        diffuseColor.rgb*=1.-film*.42;
        float dusting=powder*smoothstep(.37,.79,ruts*.76+aggregate*.24)*.42;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.58,.69),dusting);
      }
    `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      metalnessFactor=mix(metalnessFactor,.28,film);
    `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      if(roadMirrorWeight>.001 && film>.04){
        vec4 projected=roadMirrorVP*vec4(surfacePosition,1.);
        vec2 image=projected.xy/max(.01,projected.w)*.5+.5;
        float screenFade=1.-smoothstep(.39,.493,max(abs(image.x-.5),abs(image.y-.5)));
        float planeError=abs(dot(roadMirrorPlane,vec4(surfacePosition,1.)));
        float range=1.-smoothstep(49.,93.,distance(surfacePosition,roadMirrorAnchor));
        float valid=step(.01,projected.w)*screenFade*(1.-smoothstep(.25,.94,planeError))*range;
        float angle=abs(dot(normalize(cameraPosition-surfacePosition),roadMirrorPlane.xyz));
        float glancing=.38+.62*pow(1.-clamp(angle,0.,1.),3.);
        vec2 ripple=vec2(aggregate-.5,ruts-.5)*(.015-.009*puddle);
        totalEmissiveRadiance+=texture2D(roadMirror,clamp(image+ripple,0.,1.)).rgb
          *valid*roadMirrorWeight*glancing*film*(.12+.37*puddle);
      }
    `);
  };
}

export function alpineGround() {
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
  material.onBeforeCompile=shader=>{
    worldPosition(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+noise)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=surfacePosition;
        float drift=surfaceNoise(p.xz*.075+p.y*.018);
        float ribs=surfaceNoise(vec2(p.x+p.z*.38,p.y+p.z*.13)*.22);
        float layers=surfaceNoise(vec2(p.x*.16+p.z*.075,p.y*.51+p.x*.13+ribs*.64));
        float grain=surfaceNoise(vec2(p.x-p.y*.41,p.z+p.y)*4.7);
        float quartz=smoothstep(.63,.90,grain)*(.5+.5*ribs);
        float rock=1.-smoothstep(.28,.73,diffuseColor.r);
        diffuseColor.rgb*=.74+.21*drift+.13*ribs+.14*grain+rock*(layers*.24-.13);
        diffuseColor.rgb+=rock*vec3(.055,.069,.084)*quartz;
      `);
  };
  return material;
}

// Sandstone strata follow the rock in 3D, including the walls and scattered rockfall.
export function sandstone() {
  const material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.97});
  material.onBeforeCompile=shader=>{
    worldPosition(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+noise)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p = surfacePosition;
        float warp = surfaceNoise(p.xz*.024) * 4.7 + surfaceNoise(p.xz*.096) * .82;
        float layer = (p.y + warp + p.z*.024) * .27;
        float bedding = surfaceNoise(vec2(layer*2.7, p.x*.08 + p.z*.043));
        float seam = abs(fract(layer) - .60);
        seam = (1. - smoothstep(.026,.085 + fwidth(layer),seam)) * .24;
        float inclusions = surfaceNoise(vec2(p.x + p.z*.36,p.y)*1.8);
        float grain = surfaceNoise(p.xz*3.9 + p.y*.27);
        float fissure = surfaceNoise(vec2(p.x*.63+p.z*.29,p.y*.093));
        float splits = smoothstep(.72,.90,fissure)*.26;
        float lightBand = smoothstep(.66,.85,bedding);
        diffuseColor.rgb *= .68 + bedding*.27 + inclusions*.23 + grain*.17 - seam - splits;
        diffuseColor.rgb += lightBand*vec3(.074,.039,.019);
      `);
  };
  return material;
}

export function coastalGround() {
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.92});
  material.onBeforeCompile=shader=>{
    worldPosition(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+noise)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p=surfacePosition;
        float canopy=surfaceNoise(p.xz*.59)*.51+surfaceNoise(p.xz*.15)*.49;
        float stone=surfaceNoise(vec2(p.x+p.z*.63,p.y*1.2)*.76);
        float grains=surfaceNoise(p.xz*7.8+p.y*.36);
        float wash=surfaceNoise(p.xz*.033);
        diffuseColor.rgb *= .76+.18*canopy+.19*stone+.11*grains+.17*wash;
      `);
  };
  return material;
}

export function seaSurface(clock) {
  const material = new T.MeshStandardMaterial({
    color:0x326175, metalness:.49, roughness:.215, side:T.DoubleSide,
  });
  material.onBeforeCompile=shader=>{
    worldPosition(shader);
    shader.uniforms.waterTime=clock;
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      uniform float waterTime;
      ${noise}
    `).replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p = surfacePosition.xz;
        float t = waterTime;
        float a = dot(p,vec2(.64,.49)) - t*.9;
        float b = dot(p,vec2(-.83,1.13)) - t*1.47;
        float c = dot(p,vec2(1.91,.54)) + t*1.1;
        float d = dot(p,vec2(-1.37,2.94)) + t*2.18;
        float bathymetry = surfaceNoise(p*.008)*.27 + surfaceNoise(p*.034)*.09;
        float glint = pow(max(0.,sin(b + cos(a)*1.2) * sin(d)),9.);
        diffuseColor.rgb *= .81 + bathymetry + sin(a)*.047 + sin(b)*.041;
        diffuseColor.rgb += vec3(.054,.094,.113)*glint*.46;
      `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        float fade = 1. - smoothstep(.24,2.7,length(fwidth(p)));
        vec2 ripple = vec2(.64,.49)*cos(a)*.029 + vec2(-.83,1.13)*cos(b)*.021;
        ripple += (vec2(1.91,.54)*cos(c)*.014 + vec2(-1.37,2.94)*cos(d)*.009)*fade;
        normal = normalize(normal + mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y));
      `);
  };
  return material;
}

export function facadeSurface(color) {
  const material=new T.MeshStandardMaterial({color,roughness:.63,metalness:.12});
  material.onBeforeCompile=shader=>{
    worldPosition(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+noise)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 p = surfacePosition;
        vec3 face = abs(normalize(cross(dFdx(p),dFdy(p))));
        vec2 floorGrid = vec2(mix(p.z,p.x,step(face.x,face.z)),p.y) / vec2(2.54,3.25);
        vec2 grid = fract(floorGrid);
        float blur = max(fwidth(grid.x),fwidth(grid.y))*.46;
        float panes = smoothstep(.08,.095+blur,grid.x)*(1.-smoothstep(.885,.91+blur,grid.x))
          * smoothstep(.18,.21+blur,grid.y)*(1.-smoothstep(.73,.79+blur,grid.y))*(1.-face.y);
        float edge = step(.49,grid.x)*(1.-step(.525,grid.x));
        panes *= 1. - edge*.77;
        float room = surfaceHash(floor(floorGrid)+floor(p.xz*.046));
        vec3 facade = diffuseColor.rgb*(.78+surfaceNoise(p.xz*.113+p.y*.07)*.38);
        vec3 reflectedSky = mix(vec3(.041,.069,.094),vec3(.162,.218,.241),pow(grid.y,1.7));
        reflectedSky *= .63+room*.71;
        reflectedSky += vec3(.105,.063,.026)*step(.95,room)*(.32+.65*grid.y);
        diffuseColor.rgb = mix(facade,reflectedSky,panes*.93);
      `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,.29,panes);
      `);
  };
  return material;
}
