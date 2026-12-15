import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { ringSurface } from './pilot-skin.js';
import { EJECTION_TIME } from './vehicles.js';

export function createAeroArmor(kit, scene) {
  const { box, ellipsoid, group, mesh, tube } = kit;
  const ceramic = kit.material(0xd4e2d7, { roughness: 0.31, metalness: 0.36 });
  const graphite = kit.material(0x1f3139, { roughness: 0.52, metalness: 0.42 });
  const teal = kit.material(0x147d77, { roughness: 0.38, metalness: 0.54 });
  const copper = kit.material(0xd4a16f, { roughness: 0.34, metalness: 0.67 });
  const glass = kit.material(0x15364b, { roughness: 0.16, metalness: 0.57, emissive: 0x15506b, emissiveIntensity: 0.35 });
  const strip = kit.unlit(0x7de9dd);
  const core = kit.unlit(0xbcfff6, { toneMapped: false });
  const halo = kit.unlit(0x36ddc8, { transparent: true, opacity: 0.29, depthWrite: false, blending: T.AdditiveBlending });
  const torsoShape = kit.bevel(0.43, 0.54, 0.55, 0.076);
  const helmet = ringSurface(kit, [[0.312, 0.028, 0.043, -0.057], [0.306, 0.098, 0.135, -0.040],
    [0.284, 0.156, 0.170, -0.029], [0.243, 0.188, 0.189, -0.013], [0.173, 0.202, 0.205],
    [0.101, 0.191, 0.206, 0.011], [0.052, 0.147, 0.153, 0.033], [0.027, 0.080, 0.081, 0.024],
    [0.025, 0.011, 0.012, 0.024]], 32);
  const maskShape = new T.Shape([
    [-0.164, 0.211], [-0.112, 0.238], [0.112, 0.238], [0.164, 0.211],
    [0.149, 0.131], [0.109, 0.093], [-0.109, 0.093], [-0.149, 0.131],
  ].map(([x, y]) => new T.Vector2(x, y)));
  const mask = kit.own(new T.ExtrudeGeometry(maskShape, { depth: 0.038, bevelThickness: 0.011, bevelSize: 0.014, bevelSegments: 2 }));
  const plate = kit.bevel(0.19, 0.26, 0.23, 0.042);
  const boot = kit.bevel(0.39, 0.17, 0.22, 0.047);
  const shoulderShell = kit.bevel(0.34, 0.16, 0.31, 0.049);
  const root = group(scene);
  root.visible = false;
  const trunk = group(root, 0, 0.80, 0);
  mesh(trunk, torsoShape, graphite, -0.018, 0.31, 0, 1, 1, 0.91);
  mesh(trunk, torsoShape, teal, -0.043, 0.095, 0, 0.79, 0.47, 0.84);
  box(trunk, copper, 0.13, 0.055, 0, 0.08, 0.071, 0.19);
  const spine = group(trunk, -0.22, 0.32, 0);
  mesh(spine, torsoShape, graphite, -0.053, -0.016, 0, 0.51, 0.91, 0.84);
  box(spine, strip, -0.157, 0.003, 0, 0.017, 0.30, 0.050);
  const neck = group(trunk, 0.039, 0.66, 0);
  tube(neck, graphite, 0, 0.018, 0, 0.13, 0.11);
  mesh(neck, helmet, ceramic, 0, 0, 0).rotation.y = Math.PI / 2;
  mesh(neck, mask, glass, 0.194, 0, 0).rotation.y = Math.PI / 2;
  box(neck, teal, 0.016, 0.301, 0, 0.18, 0.026, 0.071).rotation.z = -0.11;
  for (const side of [-1, 1]) {
    box(neck, strip, 0.241, 0.181, side * 0.071, 0.014, 0.017, 0.126).rotation.x = side * -0.24;
    tube(neck, copper, -0.026, 0.143, side * 0.192, 0.050, 0.024).rotation.x = Math.PI / 2;
  }

  function jet(parent, x, y, radius, reach) {
    const gimbal = group(parent, x, y, 0);
    tube(gimbal, copper, 0, 0.018, 0, radius * 1.16, 0.078);
    tube(gimbal, graphite, 0, -0.027, 0, radius, 0.040);
    tube(gimbal, strip, 0, -0.050, 0, radius * 0.80, 0.016);
    batchStatic(gimbal, kit);
    const plume = group(gimbal, 0, -0.061, 0);
    ellipsoid(plume, halo, 0, -reach * 0.46, 0, radius * 1.25, reach * 0.59, radius * 1.25);
    ellipsoid(plume, core, 0, -reach * 0.31, 0, radius * 0.65, reach * 0.37, radius * 0.65);
    return { gimbal, plume };
  }

  const sides = [-1, 1].map(side => {
    const chest = group(trunk, 0.162, 0.31, side * 0.152);
    mesh(chest, torsoShape, ceramic, 0.069, 0.026, -side * 0.037, 0.35, 0.76, 0.49).rotation.x = -side * 0.19;
    box(chest, teal, 0.144, 0.077, -side * 0.070, 0.039, 0.173, 0.072).rotation.x = -side * 0.42;
    box(chest, strip, 0.171, 0.112, -side * 0.054, 0.015, 0.029, 0.073).rotation.x = -side * 0.42;
    const vane = group(spine, -0.067, 0.021, side * 0.222);
    mesh(vane, shoulderShell, teal, -0.033, 0.073, side * 0.032, 0.92, 1.65, 0.64).rotation.x = side * 0.43;
    box(vane, ceramic, -0.074, 0.136, side * 0.081, 0.22, 0.066, 0.114).rotation.x = side * 0.43;
    const dorsal = jet(vane, -0.071, -0.100, 0.057, 0.32);

    const shoulder = group(trunk, -0.024, 0.493, side * 0.331);
    mesh(shoulder, shoulderShell, ceramic, -0.041, 0.039, side * 0.023).rotation.x = side * 0.40;
    box(shoulder, teal, -0.07, 0.103, side * 0.093, 0.179, 0.027, 0.075).rotation.x = side * 0.36;
    mesh(shoulder, plate, graphite, 0, -0.092, 0, 0.94, 1.02, 0.88);
    const elbow = group(shoulder, 0, -0.202, side * 0.008);
    mesh(elbow, plate, teal, 0.022, -0.076, 0, 0.96, 0.76, 1.02);
    box(elbow, graphite, 0.029, -0.20, 0, 0.106, 0.106, 0.129);
    const wrist = jet(elbow, -0.076, -0.134, 0.059, 0.30);

    const hip = group(root, -0.034, 0.75, side * 0.151);
    mesh(hip, plate, graphite, 0.0, -0.122, 0, 1.06, 1.32, 0.93);
    mesh(hip, plate, ceramic, 0.073, -0.106, 0, 0.54, 1.04, 0.90);
    const knee = group(hip, 0.019, -0.312, 0);
    mesh(knee, plate, ceramic, 0.024, -0.111, 0, 0.95, 1.16, 0.92);
    box(knee, teal, 0.096, -0.117, side * 0.059, 0.085, 0.164, 0.071);
    for (const y of [-0.055, -0.088, -0.121]) {
      box(knee, graphite, 0.067, y, side * 0.108, 0.097, 0.009, 0.014).rotation.z = -0.16;
    }
    const foot = group(knee, 0.015, -0.329, 0);
    mesh(foot, boot, graphite, 0.045, 0.002, 0);
    mesh(foot, boot, ceramic, 0.098, 0.044, 0, 0.70, 0.55, 0.88);
    const heel = jet(foot, -0.106, -0.023, 0.073, 0.55);
    for (const part of [chest, vane, shoulder, elbow, hip, knee, foot]) batchStatic(part, kit);
    return { side, chest, vane, dorsal, shoulder, elbow, wrist, hip, knee, foot, heel };
  });
  for (const part of [trunk, spine, neck]) batchStatic(part, kit);

  return {
    root,
    pose({ x, y, time, vy, thrust, grounded, mount = 1, wreckAge, preview, rotation, reducedMotion, reducedFlashing }) {
      const age = wreckAge === undefined ? 0 : Math.min(1, wreckAge / EJECTION_TIME);
      const open = preview || reducedMotion ? 0 : 1 - T.MathUtils.smoothstep(mount, 0, 1);
      const spread = open + age;
      const boost = !preview && wreckAge === undefined && thrust;
      const pitch = preview || reducedMotion || age ? 0 : T.MathUtils.clamp(vy * -0.024, -0.21, 0.16);
      const stride = !preview && grounded && !reducedMotion && !age ? time * 13.5 : 0;
      root.position.set(x - age * 0.80, Math.max(0, y - age * age * 2.1), 0);
      root.rotation.set(0, preview ? rotation - 0.24 : -0.11, pitch + (reducedMotion ? 0 : age * 1.17));
      root.scale.setScalar((1 - open * 0.14) * (1 - age * 0.32));
      neck.rotation.z = -pitch * 0.44;
      for (const { side, chest, vane, dorsal, shoulder, elbow, wrist, hip, knee, foot, heel } of sides) {
        const swing = stride ? Math.sin(stride + (side < 0 ? Math.PI : 0)) : 0;
        chest.rotation.y = -side * spread * 1.12;
        chest.position.x = 0.162 + spread * 0.081;
        vane.rotation.x = side * (boost ? 0.30 : 0.06) + side * spread * 0.68;
        shoulder.position.z = side * (0.331 + spread * 0.151);
        shoulder.rotation.x = side * (-0.11 - spread * 0.62);
        shoulder.rotation.z = swing * 0.54 + (boost ? 0.42 : 0.05) + age * 0.85;
        elbow.rotation.z = (boost ? 0.39 : 0.18) - swing * 0.20;
        hip.rotation.z = -swing * 0.68 - (boost ? 0.15 + side * 0.08 : 0);
        knee.rotation.z = -Math.max(0, -swing) * 0.77 - (boost ? 0.26 : 0);
        foot.rotation.z = -(hip.rotation.z + knee.rotation.z) * 0.67;
        dorsal.gimbal.rotation.z = boost ? -0.43 : -0.21;
        wrist.gimbal.rotation.z = -0.31 - elbow.rotation.z;
        heel.gimbal.rotation.z = pitch - 0.17;
        dorsal.plume.visible = wrist.plume.visible = heel.plume.visible = boost;
        const pulse = !boost || reducedMotion || reducedFlashing ? 1 : 1 + Math.sin(time * 31 + side) * 0.11;
        dorsal.plume.scale.y = wrist.plume.scale.y = heel.plume.scale.y = pulse;
      }
    },
  };
}
