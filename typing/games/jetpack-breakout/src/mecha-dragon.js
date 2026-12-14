import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { DRAGON_FLAP_PERIOD, DRAGON_POWER_STROKE, EJECTION_TIME } from './vehicles.js';

export function createMechaDragon(kit, scene) {
  const { box, ellipsoid, group, mesh, tube } = kit;
  const frame = kit.material(0x202431, { metalness: 0.61, roughness: 0.43 });
  const armor = kit.material(0x65354c, { metalness: 0.42, roughness: 0.39 });
  const copper = kit.material(0xeb7d52, { metalness: 0.47, roughness: 0.34 });
  const steel = kit.material(0x9bb8c2, { metalness: 0.55, roughness: 0.35 });
  const sail = kit.material(0x9e3855, { side: T.DoubleSide, emissive: 0x57152c, emissiveIntensity: 0.33, metalness: 0.28 });
  const light = kit.unlit(0xa5fff0);
  const flame = kit.unlit(0xff7942);
  const flameCore = kit.unlit(0xffeba6);
  const breast = kit.bevel(1.23, 0.60, 0.61, 0.15);
  const jawShape = kit.bevel(0.69, 0.17, 0.39, 0.07);
  const panel = kit.bevel(0.40, 0.29, 0.35, 0.06);
  const eye = kit.own(new T.OctahedronGeometry(0.10));
  const horn = kit.own(new T.ConeGeometry(0.105, 0.43, 5));
  const ring = kit.own(new T.TorusGeometry(0.185, 0.024, 8, 24));
  const root = group(scene);
  root.visible = false;
  const spine = group(root);
  mesh(spine, breast, frame, -0.07, 0.71, 0, 1.10, 0.92, 0.98);
  mesh(spine, breast, armor, -0.1, 0.87, 0, 0.98, 0.91, 1.10);
  box(spine, frame, -0.27, 1.14, 0, 0.54, 0.13, 0.35);
  box(spine, copper, 0.12, 1.14, 0, 0.14, 0.17, 0.39).rotation.z = -0.21;
  box(spine, copper, -0.24, 0.48, 0, 0.74, 0.13, 0.54);

  const neck = group(spine, 0.33, 0.94, 0);
  for (const [x, y] of [[0.08, 0.03], [0.27, 0.15], [0.47, 0.25]]) {
    mesh(neck, panel, armor, x, y, 0, 0.86, 1.08, 0.91).rotation.z = 0.58;
    mesh(neck, panel, copper, x - 0.03, y + 0.14, 0, 0.55, 0.35, 0.74).rotation.z = 0.58;
    for (const side of [-1, 1]) box(neck, light, x, y, side * 0.172, 0.12, 0.045, 0.03).rotation.z = 0.53;
  }
  const skull = group(neck, 0.61, 0.32, 0);
  mesh(skull, breast, armor, 0.14, 0.01, 0, 0.53, 0.70, 0.69);
  mesh(skull, jawShape, copper, 0.38, -0.041, 0, 0.81, 0.96, 1.15);
  box(skull, frame, 0.39, -0.110, 0, 0.48, 0.065, 0.35);
  const jaw = group(skull, 0.02, -0.155, 0);
  mesh(jaw, jawShape, armor, 0.29, -0.025, 0, 0.92, 0.67, 0.96);
  for (const side of [-1, 1]) {
    mesh(skull, eye, light, 0.25, 0.086, side * 0.264, 1.30, 0.62, 0.46).rotation.z = -0.20;
    box(skull, copper, 0.214, 0.153, side * 0.21, 0.28, 0.062, 0.064).rotation.z = -0.24;
    mesh(skull, horn, steel, -0.17, 0.21, side * 0.165, 0.87, 1.12, 0.91).rotation.z = 0.76;
    box(skull, light, 0.552, -0.024, side * 0.159, 0.062, 0.046, 0.036);
    for (const x of [0.25, 0.37, 0.49]) mesh(jaw, horn, steel, x, 0.038, side * 0.153, 0.26, 0.18, 0.32);
  }
  const breath = group(skull, 0.66, -0.15, 0);
  ellipsoid(breath, flame, 0.17, 0, 0, 0.31, 0.092, 0.10);
  ellipsoid(breath, flameCore, 0.073, 0, 0.018, 0.20, 0.056, 0.067);

  function membrane(parent, vertices, indices) {
    const geometry = kit.own(new T.BufferGeometry());
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices.flat(), 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    mesh(parent, geometry, sail, 0, 0, 0);
  }

  function spar(parent, material, a, b, girth) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b);
    const delta = end.clone().sub(start);
    const item = box(parent, material, 0, 0, 0, girth, delta.length(), girth);
    item.position.copy(start.addScaledVector(delta, 0.5));
    item.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
  }

  const wings = [-1, 1].map(side => {
    const shoulder = group(spine, 0.02, 1.03, side * 0.25);
    const outer = group(shoulder, -0.12, 0.027, side * 0.84);
    const rootJoint = [0.24, 0, 0];
    const wrist = [-0.12, 0.028, side * 0.84];
    const innerLobe = [-0.77, -0.066, side * 0.69];
    const back = [-0.91, -0.015, side * 0.11];
    membrane(shoulder, [rootJoint, wrist, innerLobe, back], [0, 1, 2, 0, 2, 3]);
    spar(shoulder, copper, rootJoint, wrist, 0.106);
    spar(shoulder, frame, wrist, innerLobe, 0.072);
    spar(shoulder, armor, rootJoint, back, 0.058);
    const joint = [0, 0, 0], tip = [-0.61, -0.04, side * 0.97];
    const outerLobe = [-0.91, -0.115, side * 0.49], notch = [-0.57, -0.065, side * 0.39];
    const rear = [-0.68, -0.082, side * 0.057];
    membrane(outer, [joint, tip, outerLobe, notch, rear], [0, 1, 3, 1, 2, 3, 0, 3, 4]);
    spar(outer, copper, joint, tip, 0.067);
    spar(outer, steel, joint, outerLobe, 0.047);
    spar(outer, light, [-0.088, 0.026, side * 0.16], [-0.46, -0.003, side * 0.74], 0.029);
    ellipsoid(outer, frame, 0, 0, 0, 0.14, 0.095, 0.123);
    ellipsoid(outer, copper, 0, 0.078, 0, 0.084, 0.037, 0.088);

    const hip = group(spine, -0.42, 0.64, side * 0.28);
    mesh(hip, panel, frame, 0, -0.09, side * 0.05).rotation.z = -0.43;
    tube(hip, steel, -0.15, -0.23, side * 0.073, 0.056, 0.35).rotation.z = -0.4;
    mesh(hip, panel, armor, -0.19, -0.32, side * 0.09, 0.82, 0.67, 0.55).rotation.z = 0.26;
    for (const z of [-0.08, 0, 0.08]) mesh(hip, horn, copper, -0.039, -0.365, side * 0.085 + z, 0.34, 0.34, 0.43).rotation.z = -1.17;
    mesh(spine, ring, copper, 0.06, 0.84, side * 0.398);
    mesh(spine, eye, light, 0.06, 0.84, side * 0.407, 1.34, 1.34, 0.55);
    for (const part of [shoulder, outer, hip]) batchStatic(part, kit);
    return { shoulder, outer, hip, side };
  });

  const tail = [];
  let parent = spine;
  for (let index = 0; index < 5; index++) {
    const segment = group(parent, index === 0 ? -0.59 : -0.29, index === 0 ? 0.66 : -0.026, 0);
    const scale = 1 - index * 0.126;
    mesh(segment, panel, armor, -0.124, 0, 0, 0.80, scale, scale);
    mesh(segment, panel, copper, -0.225, 0.03, 0, 0.273, scale * 1.18, scale * 1.15);
    box(segment, light, -0.104, 0.074 * scale, 0.18 * scale, 0.10, 0.039, 0.019);
    tail.push(segment);
    parent = segment;
  }
  mesh(parent, horn, steel, -0.29, 0, 0, 0.57, 1.1, 0.79).rotation.z = Math.PI / 2;
  for (const part of [spine, neck, skull, jaw]) batchStatic(part, kit);

  return {
    root,
    pose({ x, y, vy, time, thrust, mount, wreckAge, preview, rotation, reducedMotion, wingPhase, wingActivity }) {
      const wrecked = wreckAge !== undefined;
      const age = wrecked ? Math.min(1, wreckAge / EJECTION_TIME) : 0;
      const pitch = preview ? 0.042 : T.MathUtils.clamp(vy * 0.025, -0.17, 0.19);
      const activity = reducedMotion || wrecked ? 0 : preview ? 0.42 : wingActivity;
      const phase = preview ? 0.05 : wingPhase;
      const stroke = phase < DRAGON_POWER_STROKE ? phase / DRAGON_POWER_STROKE
        : 1 - (phase - DRAGON_POWER_STROKE) / (DRAGON_FLAP_PERIOD - DRAGON_POWER_STROKE);
      const swing = preview ? 0.61 + (reducedMotion ? 0 : 0.10 * Math.sin(time * 1.5))
        : 0.20 + activity * (0.26 - 0.88 * T.MathUtils.smoothstep(stroke, 0, 1));
      root.scale.setScalar((0.50 + 0.50 * mount) * (1 - 0.58 * age) * (preview ? 2.05 : 1));
      root.position.set(x - age * 1.36, Math.max(0, y - 2.1 * age ** 2) + (preview ? 0.38 : 0), 0);
      root.rotation.set(0, preview ? rotation : -0.16 - age * 1.2, pitch - (reducedMotion ? 0 : age * 1.7));
      neck.rotation.z = -pitch * 0.45 + 0.07 * age;
      jaw.rotation.z = thrust && !wrecked ? -0.17 - 0.16 * activity * (1 - stroke) : 0;
      breath.visible = thrust && !wrecked && (reducedMotion || phase < DRAGON_POWER_STROKE);
      breath.scale.x = reducedMotion ? 0.86 : 0.68 + 0.34 * Math.sin(time * 45) ** 2;
      for (const { shoulder, outer, hip, side } of wings) {
        shoulder.rotation.x = side * (-swing + (1 - mount) * 0.96 + age * 1.8);
        shoulder.rotation.y = side * (age * 0.60 + (1 - mount) * 0.75);
        shoulder.position.z = side * (0.25 + age * 0.69);
        outer.rotation.x = side * (preview ? -0.16 : 0.13 - activity * 0.30 * (1 - stroke) + age * 1.01);
        hip.rotation.z = pitch * 0.39 + age * 1.5;
      }
      tail.forEach((piece, index) => {
        piece.rotation.y = reducedMotion ? 0 : 0.14 * Math.sin(time * 5.1 - index * 0.65) + 0.32 * age;
        piece.rotation.z = -pitch * 0.24 + 0.035 * index * age;
      });
    },
  };
}
