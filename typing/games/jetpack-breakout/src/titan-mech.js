import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { EJECTION_TIME } from './vehicles.js';

export function createTitanMech(kit, scene) {
  const { group, mesh, box, tube, ellipsoid } = kit;
  const frame = kit.material(0x27313a, { metalness: 0.55, roughness: 0.48 });
  const steel = kit.material(0x9dafb9, { metalness: 0.6, roughness: 0.36 });
  const orange = kit.material(0xf3772e, { metalness: 0.38, roughness: 0.41 });
  const enamel = kit.material(0x94411e, { metalness: 0.44, roughness: 0.47 });
  const gold = kit.unlit(0xffcf85);
  const cyan = kit.unlit(0x98effa);
  const glass = kit.material(0x76cade, { transparent: true, depthWrite: false, opacity: 0.24, roughness: 0.1 });
  const flame = kit.unlit(0xffa845);
  const hot = kit.unlit(0xfff1bd);
  const cabinPlate = kit.bevel(1.08, 0.63, 0.63, 0.12);
  const shoulderPlate = kit.bevel(0.47, 0.35, 0.29, 0.065);
  const calfPlate = kit.bevel(0.37, 0.52, 0.31, 0.070);
  const treadShape = kit.bevel(0.63, 0.15, 0.36, 0.047);
  const badge = kit.own(new T.PlaneGeometry(0.26, 0.12));
  const badgeMap = kit.texture(156, 72, ctx => {
    ctx.fillStyle = '#2c2120';
    ctx.fillRect(0, 0, 156, 72);
    ctx.fillStyle = '#ffe7b9';
    ctx.fillRect(9, 9, 138, 4);
    ctx.font = '900 31px monospace';
    ctx.fillText('TITAN', 30, 50);
  });
  const lettering = kit.unlit(0xffffff, { map: badgeMap });
  const root = group(scene);
  root.visible = false;
  const body = group(root, 0, 1.41, 0);
  mesh(body, cabinPlate, orange, -0.06, 0, -0.195);
  box(body, frame, -0.09, -0.21, 0.05, 0.94, 0.20, 0.71);
  box(body, enamel, -0.06, -0.01, 0.158, 0.86, 0.25, 0.09);
  box(body, steel, -0.09, 0.34, -0.03, 0.86, 0.105, 0.55);
  box(body, frame, 0.21, 0.14, 0.26, 0.60, 0.48, 0.10);
  const canopy = mesh(body, kit.bevel(0.48, 0.39, 0.095, 0.07), glass, 0.20, 0.144, 0.47);
  canopy.rotation.z = -0.13;
  for (const side of [-1, 1]) {
    box(body, orange, 0.20 + side * 0.263, 0.14, 0.421, 0.085, 0.49, 0.12).rotation.z = -0.13;
    box(body, gold, -0.43 + side * 0.10, -0.055, 0.32, 0.038, 0.105, 0.022).rotation.z = -0.27;
  }
  box(body, cyan, 0.19, 0.346, 0.501, 0.31, 0.038, 0.032);
  mesh(body, badge, lettering, -0.28, 0.19, 0.205);
  const waist = group(root, -0.05, 0.93, 0);
  tube(waist, frame, 0, 0.07, 0, 0.32, 0.38, 0.47);
  box(waist, steel, 0.075, -0.05, 0.34, 0.35, 0.14, 0.21);

  const legs = [], arms = [], jets = [];
  for (const side of [-1, 1]) {
    const z = side * 0.37;
    const hip = group(root, -0.07, 0.92, z);
    const knee = group(hip, 0.015, -0.39, 0);
    const foot = group(knee, 0.045, -0.44, 0);
    tube(hip, steel, 0, 0, side * 0.03, 0.18, 0.31).rotation.x = Math.PI / 2;
    mesh(hip, shoulderPlate, enamel, 0.011, -0.22, 0, 0.75, 1.31, 0.99);
    tube(knee, frame, 0.0, 0.0, 0, 0.156, 0.31).rotation.x = Math.PI / 2;
    tube(knee, steel, 0.0, 0.0, side * 0.17, 0.092, 0.048).rotation.x = Math.PI / 2;
    mesh(knee, calfPlate, orange, -0.013, -0.22, 0.015, 0.76, 0.75, 0.97);
    const piston = group(knee, -0.167, -0.12, side * 0.11);
    tube(piston, steel, 0, 0, 0, 0.036, 0.31);
    tube(knee, frame, -0.168, -0.30, side * 0.11, 0.051, 0.17);
    mesh(foot, treadShape, frame, 0.09, 0, 0);
    box(foot, enamel, 0.14, 0.085, 0.01, 0.37, 0.07, 0.27);
    for (const x of [-0.13, 0.04, 0.22, 0.345]) box(foot, steel, x, 0.003, side * 0.186, 0.081, 0.076, 0.031);
    const shoulder = group(root, -0.28, 1.42, side * 0.54);
    mesh(shoulder, shoulderPlate, orange, 0, 0.14, 0);
    tube(shoulder, frame, -0.035, -0.17, 0, 0.105, 0.36);
    const bracket = group(shoulder, -0.02, -0.28, 0);
    box(bracket, enamel, 0.04, -0.094, 0, 0.21, 0.28, 0.22);
    box(bracket, gold, 0.04, -0.09, side * 0.12, 0.11, 0.037, 0.023);
    for (const offset of [-0.075, 0.075]) box(bracket, steel, 0.07, -0.245, offset, 0.098, 0.13, 0.053);
    const engine = group(body, -0.54, 0.09, z);
    tube(engine, frame, 0, -0.05, 0, 0.185, 0.51).rotation.z = -0.19;
    tube(engine, steel, -0.06, -0.29, 0, 0.141, 0.114).rotation.z = -0.19;
    tube(engine, gold, -0.072, -0.35, 0, 0.10, 0.021);
    const plume = group(engine, -0.08, -0.36, 0);
    ellipsoid(plume, flame, 0, -0.36, 0, 0.12, 0.41, 0.116);
    ellipsoid(plume, hot, 0, -0.17, 0, 0.076, 0.22, 0.076);
    legs.push({ hip, knee, foot, piston, z });
    arms.push({ shoulder, bracket, side });
    jets.push(plume);
    for (const part of [hip, knee, foot, shoulder, bracket, engine]) batchStatic(part, kit);
  }
  batchStatic(body, kit);

  return {
    root,
    pose({ x, y, time, thrust, grounded, mount, wreckAge, preview, rotation, reducedMotion }) {
      const broken = wreckAge !== undefined;
      const age = broken ? Math.min(1, wreckAge / EJECTION_TIME) : 0;
      const unfold = reducedMotion ? 1 : 0.48 + 0.52 * mount;
      const scale = broken ? 1 - 0.68 * age : unfold * (preview ? 2.62 : 1);
      const stride = grounded && !preview && !broken ? time * 14.3 : 0;
      const bounce = grounded && stride && !reducedMotion ? 0.045 * Math.cos(stride * 2) : 0;
      root.scale.setScalar(scale);
      root.position.set(x - age * 1.20, Math.max(0, y - 2.7 * age ** 2), 0);
      root.rotation.set(0, preview ? rotation : 0.15 + age * 0.7, broken && !reducedMotion ? age * 2.15 : 0);
      body.position.set(-0.05 - age * 0.34, 1.46 + bounce + age * 0.40, 0);
      body.rotation.z = broken ? -age * 1.3 : thrust ? 0.13 : 0;
      canopy.rotation.x = (1 - mount) * -1.12;
      legs.forEach(({ hip, knee, foot, piston, z }, index) => {
        const swing = stride ? Math.sin(stride + index * Math.PI) : 0;
        hip.position.set(-0.07 + age * (index ? 0.75 : -0.55), 0.92 + bounce, z * (1 + 1.3 * age));
        hip.rotation.z = broken ? age * (index ? 2.5 : -1.8) : swing * 0.58 + (thrust ? 0.38 - index * 0.27 : 0);
        knee.rotation.z = stride ? -Math.max(0, swing) * 0.86 : thrust ? -0.66 : -0.045;
        foot.rotation.z = -(hip.rotation.z + knee.rotation.z) * 0.73;
        piston.scale.y = 1 + Math.abs(knee.rotation.z) * 0.45;
      });
      arms.forEach(({ shoulder, bracket, side }) => {
        shoulder.position.z = side * (0.54 + age * 0.76);
        shoulder.rotation.z = broken ? age * side * 3.6 : -side * Math.sin(stride) * 0.43;
        bracket.rotation.z = 0.29 + age;
      });
      jets.forEach((plume, index) => {
        plume.visible = thrust && !broken;
        plume.scale.y = reducedMotion ? 1 : 0.86 + 0.14 * Math.sin(time * 55 + index * 2.2);
      });
    },
  };
}
