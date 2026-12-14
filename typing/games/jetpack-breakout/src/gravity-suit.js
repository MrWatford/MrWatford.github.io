import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { EJECTION_TIME, GRAVITY_SUIT, suitAngle } from './vehicles.js';

export function createGravitySuit(kit, scene) {
  const { box, ellipsoid, group, mesh, tube } = kit;
  const graphite = kit.material(0x292137, { roughness: 0.48, metalness: 0.46 });
  const armor = kit.material(0x7d5ab4, { roughness: 0.35, metalness: 0.43, emissive: 0x27164d, emissiveIntensity: 0.23 });
  const porcelain = kit.material(0xa5a7c5, { roughness: 0.36, metalness: 0.49 });
  const copper = kit.material(0xda925e, { roughness: 0.43, metalness: 0.34 });
  const amber = kit.unlit(0xffd68f);
  const violet = kit.unlit(0xd9beff);
  const visor = kit.material(0x2d425f, { roughness: 0.14, metalness: 0.60, emissive: 0x15354c, emissiveIntensity: 0.36 });
  const chestPlate = kit.bevel(0.43, 0.49, 0.44, 0.078);
  const helmetShape = kit.bevel(0.38, 0.30, 0.37, 0.058);
  const limbPlate = kit.bevel(0.22, 0.26, 0.19, 0.037);
  const sole = kit.bevel(0.34, 0.136, 0.22, 0.043);
  const spool = kit.own(new T.TorusGeometry(0.12, 0.016, 8, 28));
  const root = group(scene);
  root.visible = false;
  const rig = group(root, 0, -GRAVITY_SUIT.height / 2, 0);
  const trunk = group(rig, 0, 0.72, 0);
  mesh(trunk, chestPlate, graphite, 0, 0.23, 0, 0.99, 1.06, 0.91);
  mesh(trunk, chestPlate, armor, 0.11, 0.285, 0, 0.61, 0.73, 1.03);
  box(trunk, porcelain, 0.24, 0.31, 0, 0.08, 0.201, 0.35).rotation.z = -0.18;
  box(trunk, violet, 0.282, 0.33, 0, 0.026, 0.043, 0.22).rotation.z = -0.18;
  box(trunk, graphite, 0.021, -0.018, 0, 0.36, 0.18, 0.40);
  box(trunk, copper, 0.18, -0.013, 0, 0.045, 0.126, 0.30);

  const regulator = group(trunk, -0.24, 0.26, 0);
  mesh(regulator, chestPlate, graphite, -0.036, 0, 0, 0.51, 0.87, 0.99);
  for (const side of [-1, 1]) {
    const z = side * 0.19;
    box(regulator, armor, -0.097, 0, z, 0.17, 0.38, 0.11);
    box(regulator, copper, -0.10, -0.14, z, 0.18, 0.105, 0.12);
    mesh(regulator, spool, porcelain, -0.095, 0.066, z + side * 0.067, 0.75, 0.75, 0.75);
    ellipsoid(regulator, violet, -0.095, 0.066, z + side * 0.072, 0.049, 0.049, 0.019);
  }

  const head = group(trunk, 0.054, 0.638, 0);
  mesh(head, helmetShape, armor, 0, 0.076, 0);
  mesh(head, helmetShape, visor, 0.103, 0.058, 0, 0.59, 0.63, 0.89);
  box(head, porcelain, 0.132, 0.168, 0, 0.24, 0.049, 0.34).rotation.z = -0.21;
  box(head, violet, 0.208, 0.097, 0, 0.026, 0.029, 0.254);
  box(head, graphite, 0.129, -0.033, 0, 0.23, 0.049, 0.34);
  const limbs = [-1, 1].map(side => {
    const shoulder = group(trunk, 0.02, 0.44, side * 0.275);
    mesh(shoulder, limbPlate, armor, -0.03, -0.039, 0, 1.23, 0.94, 1.13).rotation.z = -0.16;
    box(shoulder, porcelain, -0.052, 0.064, side * 0.013, 0.22, 0.072, 0.205);
    const elbow = group(shoulder, -0.018, -0.22, 0);
    tube(elbow, graphite, 0, 0.022, 0, 0.074, 0.12).rotation.x = Math.PI / 2;
    mesh(elbow, limbPlate, porcelain, 0.027, -0.083, 0, 0.70, 0.68, 0.79);
    box(elbow, violet, 0.044, -0.093, side * 0.092, 0.102, 0.032, 0.021);
    box(elbow, graphite, 0.042, -0.186, 0, 0.112, 0.103, 0.110);
    const hip = group(rig, 0, 0.71, side * 0.151);
    mesh(hip, limbPlate, graphite, 0.002, -0.146, 0, 0.91, 1.35, 0.91);
    mesh(hip, limbPlate, armor, 0.066, -0.129, 0, 0.55, 0.89, 1.02);
    const knee = group(hip, 0.004, -0.313, 0);
    tube(knee, graphite, 0, 0.013, 0, 0.086, 0.19).rotation.x = Math.PI / 2;
    mesh(knee, limbPlate, armor, -0.015, -0.124, 0, 0.86, 1.19, 0.93);
    box(knee, porcelain, 0.085, -0.108, 0, 0.042, 0.188, 0.13);
    const foot = group(knee, 0.02, -0.299, 0);
    mesh(foot, sole, graphite, 0.062, 0, 0);
    box(foot, copper, 0.114, 0.044, 0, 0.18, 0.079, 0.198);
    box(foot, violet, 0.052, -0.066, 0, 0.272, 0.028, 0.180);
    for (const part of [shoulder, elbow, hip, knee, foot]) batchStatic(part, kit);
    return { shoulder, elbow, hip, knee, foot, side };
  });
  for (const part of [trunk, regulator, head]) batchStatic(part, kit);

  const ripple = group(root, 0, -0.03, -0.075);
  const distortion = kit.unlit(0xd9b5ff, { transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const rippleShape = kit.own(new T.TorusGeometry(0.62, 0.035, 5, 40));
  mesh(ripple, rippleShape, distortion, 0, 0, 0);
  mesh(ripple, rippleShape, distortion, -0.06, 0, -0.018, 1.22, 1.22, 1.22);
  const contacts = [-1, 1].map(side => box(root, amber, 0.08, -0.837, side * 0.150, 0.40, 0.028, 0.20));

  return {
    root,
    pose({ x, y, time, mount, wreckAge, preview, previewScale, rotation, reducedMotion, roll, surface, flipAge }) {
      const wrecked = wreckAge !== undefined;
      const age = wrecked ? Math.min(1, wreckAge / EJECTION_TIME) : 0;
      const upright = reducedMotion ? Number(roll >= 0.5) : roll;
      const turn = preview ? 0 : suitAngle(upright);
      const stride = surface && !wrecked && !preview ? time * (reducedMotion ? 11.5 : 16.4) : 0;
      root.position.set(x - 0.62 * age, Math.max(0, y - 2.8 * age ** 2) + GRAVITY_SUIT.height / 2, 0);
      // Scale about the floor during inspection so the boots sit on the stand.
      const displayScale = preview ? previewScale ?? 2.44 : 1;
      if (preview) root.position.y += GRAVITY_SUIT.height / 2 * (displayScale - 1);
      root.rotation.z = turn + (reducedMotion ? 0 : age * 1.65);
      root.scale.setScalar((0.89 + 0.11 * mount) * (1 - 0.62 * age) * displayScale);
      // Keep the visor facing the course when the rig finishes turning upside down.
      rig.rotation.y = preview ? rotation : -0.23 + turn;
      trunk.rotation.z = (stride ? -0.13 : -0.025) - 0.12 * age;
      head.rotation.y = preview ? 0.09 : -0.10;
      for (const { shoulder, elbow, hip, knee, foot, side } of limbs) {
        const swing = stride ? Math.sin(stride + (side < 0 ? Math.PI : 0)) : 0;
        shoulder.rotation.z = 0.10 - swing * 0.64 + side * age * 1.51;
        elbow.rotation.z = stride ? 0.79 : 0.34 + age;
        hip.rotation.z = stride ? swing * 0.68 : -side * 0.19 - 0.14 * age;
        knee.rotation.z = stride ? -Math.max(0, swing) * 0.93 : -0.42 - age * 0.61;
        foot.rotation.z = -(hip.rotation.z + knee.rotation.z) * 0.82;
      }
      contacts.forEach((pad, index) => { pad.visible = Boolean(surface && stride && !wrecked && Math.sin(stride + index * Math.PI) < -0.20); });
      ripple.visible = !preview && !wrecked && !reducedMotion && flipAge < 0.36;
      if (ripple.visible) {
        const phase = flipAge / 0.36;
        ripple.scale.setScalar(0.67 + phase * 1.27);
        ripple.rotation.y = 0.60 - phase * 0.78;
        distortion.opacity = (1 - phase) * 0.74;
      }
    },
  };
}
