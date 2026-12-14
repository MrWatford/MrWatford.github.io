import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';

export function buildOverdrive(kit, root, { body, trim, dark, light, core }, motion) {
  const ceramic = kit.material(0x4f6977, { roughness: 0.37, metalness: 0.64 });
  const brushed = kit.material(0xb4c4c8, { roughness: 0.31, metalness: 0.63 });
  const shield = kit.bevel(0.278, 0.392, 0.176, 0.047);
  kit.mesh(root, shield, body, 0, 0.015, -0.006);
  const front = kit.group(root, 0, 0.020, -0.099);
  kit.mesh(front, kit.bevel(0.219, 0.315, 0.055, 0.031), dark, 0, 0, 0);
  kit.mesh(front, kit.bevel(0.169, 0.276, 0.019, 0.024), ceramic, 0, 0.009, -0.034);
  kit.mesh(front, kit.bevel(0.098, 0.155, 0.016, 0.017), dark, 0, 0.008, -0.049);
  kit.mesh(front, kit.bevel(0.076, 0.126, 0.010, 0.014), core, 0, 0.008, -0.062);
  for (let index = 0; index < 4; index++) {
    kit.box(front, brushed, 0, -0.046 + index * 0.035, -0.071, 0.109, 0.007, 0.008);
  }
  for (const side of [-1, 1]) {
    kit.box(front, trim, side * 0.087, 0.041, -0.052, 0.017, 0.128, 0.015);
    kit.box(front, light, side * 0.088, 0.058, -0.062, 0.006, 0.067, 0.009);
    for (const y of [-0.112, 0.128]) kit.box(front, brushed, side * 0.083, y, -0.044, 0.015, 0.014, 0.011);
  }
  for (const x of [-0.054, -0.025, 0.004]) {
    kit.box(front, light, x, -0.112, -0.050, 0.016, 0.012, 0.010).rotation.z = -0.51;
  }
  batchStatic(front, kit);

  const chamber = kit.lathe([[0, -0.131], [0.075, -0.131], [0.091, -0.099], [0.095, -0.046],
    [0.101, -0.008], [0.103, 0.103], [0.089, 0.140], [0.064, 0.158], [0, 0.158]], 28);
  const nozzle = kit.lathe([[0.039, -0.033], [0.057, -0.056], [0.071, -0.056], [0.081, -0.038],
    [0.068, 0.013], [0.052, 0.03], [0.037, 0.027]], 28);
  const outlets = [];
  for (const side of [-1, 1]) {
    const mount = kit.group(root, side * 0.181, 0.008, -0.043);
    mount.rotation.z = -side * 0.1;
    kit.box(root, ceramic, side * 0.112, 0.069, -0.020, 0.129, 0.11, 0.105).rotation.z = side * 0.19;
    kit.mesh(mount, chamber, ceramic, 0, 0, 0);
    kit.tube(mount, body, 0, 0.10, 0, 0.102, 0.065);
    kit.tube(mount, brushed, 0, 0.131, 0, 0.093, 0.019);
    kit.tube(mount, trim, 0, -0.079, 0, 0.096, 0.028);
    for (let rib = 0; rib < 4; rib++) kit.tube(mount, dark, 0, -0.052 + rib * 0.028, 0, 0.104, 0.009);
    const intake = kit.group(mount, 0, 0.149, 0);
    kit.tube(intake, dark, 0, 0.006, 0, 0.064, 0.013);
    const rotor = kit.group(intake, 0, 0.017, 0);
    for (let blade = 0; blade < 6; blade++) {
      const angle = blade * Math.PI / 3;
      const fin = kit.box(rotor, body, 0.031 * Math.cos(angle), 0, 0.031 * Math.sin(angle), 0.039, 0.009, 0.009);
      fin.rotation.y = -angle + 0.37;
    }
    kit.tube(rotor, light, 0, 0.004, 0, 0.015, 0.009);
    const exhaustJoint = kit.group(mount, 0, -0.125, 0);
    exhaustJoint.name = side < 0 ? 'overdrive-nozzle-left' : 'overdrive-nozzle-right';
    kit.mesh(exhaustJoint, nozzle, brushed, 0, 0, 0);
    kit.tube(exhaustJoint, light, 0, -0.039, 0, 0.055, 0.008);
    outlets.push({ group: kit.group(exhaustJoint, 0, -0.053, 0), radius: 0.054 });
    const feed = kit.own(new T.TubeGeometry(new T.CatmullRomCurve3([
      new T.Vector3(side * 0.094, 0.109, -0.109), new T.Vector3(side * 0.131, 0.151, -0.122),
      new T.Vector3(side * 0.176, 0.151, -0.108), new T.Vector3(side * 0.193, 0.123, -0.109),
    ]), 14, 0.011, 8, false));
    kit.mesh(root, feed, trim, 0, 0, 0);
    batchStatic(rotor, kit);
    batchStatic(mount, kit);
    motion.push((time, thrust) => {
      rotor.rotation.y = time * (thrust ? 24 : 3.8) * side;
      exhaustJoint.rotation.z = side * (thrust ? -0.11 : -0.026);
      exhaustJoint.position.y = thrust ? -0.141 : -0.125;
    });
  }
  motion.push((time, thrust, steady) => {
    core.emissiveIntensity = thrust ? 0.85 + (steady ? 0 : Math.sin(time * 29) * 0.13) : 0.27;
    light.emissiveIntensity = thrust ? 1.08 : 0.5;
  });
  return outlets;
}
