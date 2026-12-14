import * as T from '../lib/three.module.min.js';
import { ringSurface } from './pilot-skin.js';

function aviatorShape() {
  const shape = new T.Shape();
  shape.moveTo(-0.064, 0.026);
  shape.quadraticCurveTo(-0.053, 0.043, -0.029, 0.044);
  shape.lineTo(0.048, 0.035);
  shape.quadraticCurveTo(0.071, 0.031, 0.069, 0.013);
  shape.lineTo(0.056, -0.022);
  shape.quadraticCurveTo(0.038, -0.043, 0.009, -0.043);
  shape.lineTo(-0.041, -0.039);
  shape.quadraticCurveTo(-0.065, -0.032, -0.069, -0.004);
  shape.closePath();
  return shape;
}

export function buildPilotHead(kit, parent, palette) {
  const head = kit.group(parent, 0, 0.48, 0.003);
  head.name = 'jett-head';
  const hair = kit.group(head);
  const goggles = kit.group(head);
  const skin = kit.material(0xc79271, { roughness: 0.74 });
  const warmSkin = kit.material(0xa16750, { roughness: 0.78 });
  const hairBase = kit.material(0x2e211a, { roughness: 0.74 });
  const hairRidges = kit.material(0x483025, { roughness: 0.65 });
  const polymer = kit.material(0x17242e, { roughness: 0.46 });
  const strap = kit.material(0x354650, { roughness: 0.74 });
  const lens = kit.material(0x35bff4, { emissive: 0x159de9, emissiveIntensity: 0.32, transparent: true,
    opacity: 0.49, depthWrite: false, roughness: 0.20, metalness: 0.09 });
  const glassEdge = kit.unlit(0x8fe9ff);
  const sclera = kit.material(0xf2dec5, { roughness: 0.57 });
  const iris = kit.material(0x55382a, { roughness: 0.48 });

  const gaussian = (value, width) => Math.exp(-((value / width) ** 2));
  const face = ringSurface(kit, [
    [0.374, 0.003, 0.003, -0.025], [0.352, 0.075, 0.078, -0.021], [0.317, 0.135, 0.123, -0.013],
    [0.266, 0.159, 0.141, 0.003], [0.222, 0.166, 0.145, 0.009], [0.200, 0.165, 0.143, 0.014],
    [0.181, 0.161, 0.143, 0.013], [0.164, 0.160, 0.145, 0.010], [0.147, 0.157, 0.142, 0.016],
    [0.126, 0.152, 0.139, 0.017], [0.106, 0.145, 0.137, 0.016], [0.082, 0.132, 0.130, 0.019],
    [0.056, 0.115, 0.110, 0.024], [0.027, 0.079, 0.081, 0.035], [0.020, 0.031, 0.038, 0.045],
    [0.020, 0.002, 0.002, 0.045],
  ], 40, (x, y, front) => {
    const nose = gaussian(x, 0.035) * (gaussian(y - 0.143, 0.026) * 0.035 + gaussian(y - 0.174, 0.039) * 0.015);
    const cheeks = gaussian(Math.abs(x) - 0.080, 0.047) * gaussian(y - 0.132, 0.030) * 0.017;
    const eyeSocket = gaussian(Math.abs(x) - 0.065, 0.038) * gaussian(y - 0.198, 0.021) * 0.012;
    return Math.max(0, front) ** 2 * (nose + cheeks - eyeSocket);
  });
  kit.mesh(head, face, skin, 0, 0, 0);
  const crown = ringSurface(kit, [[0.407, 0.008, 0.013], [0.385, 0.095, 0.070], [0.352, 0.147, 0.124],
    [0.312, 0.170, 0.155], [0.264, 0.174, 0.162], [0.217, 0.170, 0.152], [0.179, 0.158, 0.139]], 32);
  const crownVertices = crown.getAttribute('position');
  for (let i = 0; i < crownVertices.count; i++) {
    const y = crownVertices.getY(i);
    const front = T.MathUtils.smoothstep(crownVertices.getZ(i), -0.016, 0.12);
    crownVertices.setY(i, y + front * T.MathUtils.smoothstep(0.32 - y, 0, 0.141) * 0.109);
  }
  crown.computeVertexNormals();
  kit.mesh(hair, crown, hairBase, 0, 0, -0.018);
  for (let index = 0; index < 5; index++) {
    const crest = ringSurface(kit, [[0.103, 0.001, 0.003, -0.053], [0.079, 0.031, 0.052, -0.035],
      [0.045, 0.047, 0.084, -0.016], [0, 0.047, 0.092], [-0.026, 0.026, 0.07, 0.014]], 16);
    const lock = kit.mesh(hair, crest, index % 2 ? hairRidges : hairBase, (index - 2) * 0.047, 0.328 + 0.006 * index, 0.027 - index * 0.014);
    lock.rotation.set(0.13 + index * 0.04, -0.27, -0.60 + index * 0.06);
  }

  const eyes = [];
  const plateShape = aviatorShape();
  const edgeShape = aviatorShape();
  const opening = new T.Path(plateShape.getPoints(18).map(point => point.multiplyScalar(0.85)));
  edgeShape.holes.push(opening);
  const bezel = kit.own(new T.ExtrudeGeometry(edgeShape, { depth: 0.012, bevelEnabled: true,
    bevelThickness: 0.0035, bevelSize: 0.0045, bevelSegments: 1, curveSegments: 8 }));
  const glazing = kit.own(new T.ShapeGeometry(plateShape, 10));
  for (const side of [-1, 1]) {
    kit.ellipsoid(head, skin, side * 0.155, 0.143, 0.001, 0.035, 0.051, 0.032).rotation.z = side * 0.16;
    kit.ellipsoid(head, warmSkin, side * 0.170, 0.144, 0.018, 0.013, 0.031, 0.017);
    const eye = kit.group(head, side * 0.063, 0.196, 0.151);
    eye.rotation.y = side * 0.31;
    kit.ellipsoid(eye, sclera, 0, 0, 0, 0.038, 0.020, 0.018);
    kit.ellipsoid(eye, iris, 0.005, -0.001, 0.013, 0.016, 0.018, 0.009);
    kit.ellipsoid(eye, polymer, 0.005, -0.001, 0.020, 0.008, 0.011, 0.004);
    eyes.push({ eye, brow: kit.ellipsoid(head, hairBase, side * 0.063, 0.227, 0.158, 0.038, 0.008, 0.011), side });
    const goggle = kit.group(goggles, side * 0.078, 0.199, 0.177);
    goggle.rotation.y = side * 0.33;
    kit.mesh(goggle, bezel, polymer, 0, 0, 0);
    kit.mesh(goggle, glazing, lens, 0, 0, 0.008);
    kit.box(goggle, glassEdge, -0.024, 0.020, 0.011, 0.027, 0.003, 0.002).rotation.z = -0.28;
    kit.box(goggles, strap, side * 0.148, 0.194, 0.078, 0.023, 0.025, 0.105).rotation.y = side * 0.26;
    kit.box(goggles, palette.silver, side * 0.144, 0.196, 0.139, 0.014, 0.027, 0.024);
  }
  kit.box(goggles, palette.silver, 0, 0.208, 0.177, 0.028, 0.013, 0.019);
  const lip = kit.material(0x7c4839, { roughness: 0.85 });
  const mouth = kit.group(head, 0, 0.086, 0.153);
  const line = new T.CatmullRomCurve3([new T.Vector3(-0.036, 0, -0.004), new T.Vector3(-0.013, -0.004, 0.004),
    new T.Vector3(0.012, -0.002, 0.004), new T.Vector3(0.036, 0.009, -0.004)]);
  kit.mesh(mouth, kit.own(new T.TubeGeometry(line, 12, 0.0044, 5, false)), lip, 0, 0, 0);
  const teeth = kit.ellipsoid(mouth, sclera, 0.008, 0.003, 0.005, 0.023, 0.0049, 0.004);

  return { head, hair, goggles, lens, animate(time, reducedMotion, strain, celebrating) {
    const blinkTime = (time + 1.23) % 4.81;
    const blink = reducedMotion ? 0 : Math.max(0, 1 - Math.abs(blinkTime - 0.12) / 0.11);
    for (const { eye, brow, side } of eyes) {
      eye.scale.y = 1 - Math.max(blink * 0.93, strain * 0.43);
      brow.rotation.z = side * (0.12 + strain * 0.25 - celebrating * 0.16);
      brow.position.y = 0.227 - strain * 0.006 + celebrating * 0.004;
    }
    mouth.scale.set(1 - strain * 0.14 + celebrating * 0.14, 1 + celebrating * 0.42, 1);
    mouth.rotation.z = -strain * 0.16 + celebrating * 0.08;
    teeth.visible = celebrating > 0.34;
  } };
}
