import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { EJECTION_TIME } from './vehicles.js';

export function createRoboRex(kit, scene) {
  const { box, ellipsoid, group, mesh, tube } = kit;
  const dark = kit.material(0x242a2d, { metalness: 0.55, roughness: 0.43 });
  const shell = kit.material(0x849855, { metalness: 0.35, roughness: 0.39 });
  const steel = kit.material(0x9baeb5, { metalness: 0.52, roughness: 0.38 });
  const amber = kit.material(0xe8a846, { metalness: 0.26, roughness: 0.34 });
  const cyan = kit.unlit(0x9cfce6);
  const warning = kit.unlit(0xffd07b);
  const glass = kit.material(0x6db4af, { transparent: true, opacity: 0.31, depthWrite: false, roughness: 0.12 });
  const chest = kit.bevel(1.07, 0.66, 0.71, 0.13);
  const muzzle = kit.bevel(0.94, 0.48, 0.56, 0.10);
  const chin = kit.bevel(0.79, 0.16, 0.42, 0.065);
  const housing = kit.bevel(0.32, 0.47, 0.34, 0.071);
  const footPlate = kit.bevel(0.55, 0.19, 0.32, 0.055);
  const tooth = kit.own(new T.ConeGeometry(0.056, 0.137, 4));
  const root = group(scene);
  root.visible = false;
  const torso = group(root);
  mesh(torso, chest, dark, -0.23, 1.04, 0, 1.13, 0.98, 0.92);
  mesh(torso, chest, shell, -0.22, 1.21, 0, 1.02, 0.76, 1.04);
  for (const side of [-1, 1]) {
    box(torso, amber, -0.32, 1.25, side * 0.397, 0.68, 0.117, 0.047).rotation.z = 0.12;
    box(torso, cyan, -0.40, 1.18, side * 0.427, 0.37, 0.035, 0.025).rotation.z = 0.12;
    for (const x of [-0.55, -0.40, -0.25]) box(torso, dark, x, 1.05, side * 0.36, 0.051, 0.134, 0.054).rotation.z = -0.36;
  }
  const cockpit = group(torso, -0.32, 1.40, 0);
  box(cockpit, dark, 0, 0.035, 0, 0.55, 0.17, 0.47);
  const screen = mesh(cockpit, chest, glass, 0.033, 0.245, 0, 0.49, 0.50, 0.63);
  screen.rotation.z = -0.13;
  for (const side of [-1, 1]) {
    box(cockpit, steel, -0.225, 0.204, side * 0.203, 0.046, 0.35, 0.049).rotation.z = 0.20;
    box(cockpit, steel, 0.236, 0.171, side * 0.198, 0.047, 0.34, 0.051).rotation.z = -0.42;
  }
  box(cockpit, amber, 0.003, 0.407, 0, 0.37, 0.060, 0.37);
  box(cockpit, cyan, 0.23, 0.121, 0.02, 0.059, 0.035, 0.31);

  const neck = group(torso, 0.22, 1.22, 0);
  mesh(neck, housing, dark, 0.08, 0.19, 0, 1.30, 1.22, 1.11).rotation.z = -0.49;
  mesh(neck, housing, shell, 0.17, 0.31, 0, 1.42, 1.04, 1.17).rotation.z = -0.59;
  const head = group(neck, 0.36, 0.51, 0);
  mesh(head, muzzle, shell, 0.24, 0.08, 0, 1.08, 1.04, 1.05);
  mesh(head, chin, dark, 0.43, -0.108, 0, 0.80, 0.91, 0.99);
  const jaw = group(head, -0.07, -0.15, 0);
  mesh(jaw, chin, steel, 0.43, -0.055, 0, 1.02, 1.09, 1.02);
  for (const side of [-1, 1]) {
    box(head, dark, 0.29, 0.174, side * 0.309, 0.34, 0.135, 0.055).rotation.z = -0.12;
    box(head, cyan, 0.30, 0.17, side * 0.343, 0.185, 0.063, 0.03).rotation.z = -0.17;
    box(head, amber, 0.28, 0.248, side * 0.291, 0.43, 0.078, 0.107).rotation.z = -0.16;
    box(head, dark, 0.674, 0.142, side * 0.304, 0.079, 0.041, 0.028);
    tube(head, steel, 0.004, -0.049, side * 0.313, 0.110, 0.08).rotation.x = Math.PI / 2;
    for (const x of [0.27, 0.44, 0.61]) {
      mesh(head, tooth, steel, x, -0.119, side * 0.195).rotation.z = Math.PI;
      mesh(jaw, tooth, amber, x + 0.068, 0.027, side * 0.161, 0.78, 0.67, 0.79);
    }
  }

  const legs = [-1, 1].map(side => {
    const arm = group(torso, 0.40, 1.16, side * 0.303);
    tube(arm, dark, 0.005, -0.071, 0, 0.058, 0.16).rotation.z = 0.34;
    mesh(arm, chin, shell, 0.102, -0.154, 0, 0.28, 0.44, 0.29).rotation.z = 0.11;
    for (const z of [-0.043, 0.043]) mesh(arm, tooth, steel, 0.214, -0.152, z, 0.63, 0.67, 0.71).rotation.z = -1.69;
    const hip = group(root, -0.38, 0.94, side * 0.33);
    mesh(hip, housing, shell, 0.047, -0.194, 0, 1.31, 1.15, 1.01).rotation.z = 0.32;
    tube(hip, steel, 0.0, -0.103, side * 0.19, 0.14, 0.086).rotation.x = Math.PI / 2;
    tube(hip, warning, 0, -0.103, side * 0.243, 0.061, 0.028).rotation.x = Math.PI / 2;
    const knee = group(hip, 0.12, -0.46, 0);
    mesh(knee, housing, dark, -0.08, -0.161, 0, 0.82, 1.06, 0.77).rotation.z = -0.38;
    const cylinder = group(knee, 0.07, -0.15, side * 0.124);
    tube(cylinder, steel, 0, 0, 0, 0.045, 0.34).rotation.z = -0.38;
    const ankle = group(knee, -0.12, -0.37, 0);
    mesh(ankle, footPlate, dark, 0.114, -0.007, 0);
    for (const z of [-0.102, 0.002, 0.104]) box(ankle, amber, 0.343, 0.047, z, 0.123, 0.084, 0.072).rotation.z = -0.17;
    for (const part of [arm, hip, knee, ankle]) batchStatic(part, kit);
    return { hip, knee, ankle, cylinder, arm, side };
  });

  const tail = [];
  let parent = torso;
  for (let index = 0; index < 5; index++) {
    const link = group(parent, index === 0 ? -0.73 : -0.27, index === 0 ? 1.09 : -0.042, 0);
    const size = 1 - index * 0.149;
    mesh(link, housing, dark, -0.11, 0, 0, 0.89, 0.59 * size, size);
    mesh(link, housing, shell, -0.12, 0.045, 0, 0.74, 0.46 * size, 1.12 * size);
    box(link, amber, -0.14, 0.141 * size, 0, 0.069, 0.063 * size, 0.319 * size);
    tail.push(link);
    parent = link;
  }
  for (const part of [torso, cockpit, neck, head, jaw]) batchStatic(part, kit);

  return {
    root,
    pose({ x, y, vy, time, grounded, mount, wreckAge, preview, rotation, reducedMotion, landAge }) {
      const wrecked = wreckAge !== undefined;
      const age = wrecked ? Math.min(1, wreckAge / EJECTION_TIME) : 0;
      const stride = grounded && !wrecked && !preview ? time * 11.2 : 0;
      const impact = !reducedMotion && grounded && landAge < 0.23 ? (1 - landAge / 0.23) * 0.19 : 0;
      root.position.set(x - age * 0.91, Math.max(0, y - 2.8 * age ** 2), 0);
      root.rotation.set(0, preview ? rotation : -0.22 - age * 0.86, reducedMotion ? 0 : age * 1.64);
      root.scale.setScalar((0.53 + 0.47 * mount) * (1 - 0.57 * age) * (preview ? 2.12 : 1));
      torso.position.y = (stride ? Math.sin(stride * 2) * 0.035 : 0) - impact;
      torso.rotation.z = wrecked ? age * -1.1 : preview || reducedMotion ? 0 : T.MathUtils.clamp(vy * 0.013, -0.15, 0.19);
      cockpit.rotation.z = (1 - mount) * 0.26 + age * 1.16;
      neck.rotation.z = reducedMotion ? 0 : Math.sin(stride) * -0.058 - age * 0.51;
      jaw.rotation.z = wrecked ? -0.55 * age : preview ? -0.13 - (reducedMotion ? 0 : 0.05 * Math.sin(time * 1.7))
        : reducedMotion ? 0 : -(0.12 + 0.14 * Math.sin(time * 7) ** 2 + impact * 2);
      for (const { hip, knee, ankle, cylinder, arm, side } of legs) {
        const swing = stride ? Math.sin(stride + (side < 0 ? Math.PI : 0)) : 0;
        hip.rotation.z = swing * 0.68 + (grounded || preview ? 0.03 : 0.56 * side) + age * side * 2.15;
        knee.rotation.z = -0.06 - Math.max(0, swing) * 0.58 - impact * 2.8 - (grounded || preview ? 0 : 0.39);
        ankle.rotation.z = -(hip.rotation.z + knee.rotation.z) * 0.77;
        cylinder.scale.y = 1 + Math.abs(knee.rotation.z) * 0.40;
        arm.rotation.z = swing * -0.13 + age * side;
      }
      tail.forEach((link, index) => {
        link.rotation.y = reducedMotion ? 0 : Math.sin(time * 4.5 - 0.63 * index) * 0.12 + age * 0.34;
        link.rotation.z = -torso.rotation.z * 0.27 + age * 0.21;
      });
    },
  };
}
