import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { EJECTION_TIME } from './vehicles.js';

export function createVelocityBike(kit, scene) {
  const { group, mesh, box, tube, ellipsoid } = kit;
  const graphite = kit.material(0x172737, { roughness: 0.43, metalness: 0.52 });
  const steel = kit.material(0x91abc1, { roughness: 0.34, metalness: 0.58 });
  const blue = kit.material(0x286ae6, { roughness: 0.24, metalness: 0.35, emissive: 0x073687, emissiveIntensity: 0.28 });
  const navy = kit.material(0x173878, { roughness: 0.35, metalness: 0.44 });
  const pearl = kit.material(0xc4e6f5, { roughness: 0.31, metalness: 0.29 });
  const glow = kit.unlit(0x60d9ff);
  const plasma = kit.unlit(0x277dff);
  const hot = kit.unlit(0xd1f9ff);
  const brake = kit.unlit(0xff8b63);
  const plane = kit.own(new T.PlaneGeometry(0.46, 0.14));
  const decal = kit.unlit(0xffffff, { map: kit.texture(230, 70, context => {
    context.fillStyle = '#0b2549';
    context.fillRect(0, 0, 230, 70);
    context.fillStyle = '#83e6ff';
    context.fillRect(12, 9, 207, 5);
    context.fillStyle = '#e4f8ff';
    context.font = '900 31px monospace';
    context.fillText('VELOCITY', 32, 48);
  }) });

  const root = group(scene);
  root.visible = false;
  const chassis = group(root, 0, 0.49, 0);
  const fuselage = kit.lathe([[0, -0.94], [0.20, -0.88], [0.32, -0.56], [0.33, 0.01], [0.27, 0.55], [0.16, 0.89], [0, 1.06]], 28);
  mesh(chassis, fuselage, blue, 0, 0.02, 0, 0.78, 1, 1).rotation.z = -Math.PI / 2;
  const keel = kit.bevel(1.72, 0.21, 0.52, 0.09);
  mesh(chassis, keel, navy, -0.045, -0.20, 0);
  box(chassis, glow, 0.05, -0.292, 0.02, 1.42, 0.047, 0.40);
  box(chassis, graphite, -0.24, 0.29, 0, 0.61, 0.14, 0.40);
  box(chassis, steel, -0.41, 0.20, 0, 0.53, 0.16, 0.41);
  const nose = group(chassis, 0.58, 0.08, 0);
  const cowl = kit.bevel(0.64, 0.36, 0.41, 0.075);
  mesh(nose, cowl, blue, 0.08, 0.14, 0).rotation.z = -0.19;
  mesh(nose, cowl, graphite, -0.06, 0.29, 0, 0.62, 0.40, 0.82).rotation.z = -0.37;
  box(nose, glow, 0.39, 0.11, 0, 0.065, 0.091, 0.33).rotation.z = -0.22;
  tube(nose, steel, -0.20, 0.285, 0, 0.051, 0.72).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    box(nose, graphite, -0.21, 0.292, side * 0.39, 0.126, 0.073, 0.12);
    box(nose, pearl, 0.16, 0.19, side * 0.226, 0.295, 0.051, 0.037).rotation.z = -0.20;
  }

  const engineShell = kit.lathe([[0, -0.42], [0.20, -0.38], [0.24, -0.22], [0.23, 0.25], [0.12, 0.43], [0, 0.47]], 24);
  const nozzle = kit.own(new T.TorusGeometry(0.151, 0.026, 8, 28));
  const rotorGeo = kit.own(new T.TorusGeometry(0.093, 0.013, 6, 24));
  const engines = [-1, 1].map(side => {
    const nacelle = group(root, -0.56, 0.44, side * 0.34);
    mesh(nacelle, engineShell, navy, 0.06, 0, 0).rotation.z = -Math.PI / 2;
    mesh(nacelle, engineShell, blue, 0.13, 0.09, 0, 0.76, 0.75, 0.87).rotation.z = -Math.PI / 2;
    mesh(nacelle, nozzle, steel, -0.335, 0, 0).rotation.y = Math.PI / 2;
    mesh(nacelle, rotorGeo, glow, -0.351, 0, 0).rotation.y = Math.PI / 2;
    tube(nacelle, graphite, -0.336, 0, 0, 0.123, 0.098).rotation.z = Math.PI / 2;
    box(nacelle, brake, -0.298, 0.13, side * 0.168, 0.12, 0.067, 0.038);
    for (const x of [-0.10, 0.035, 0.17]) box(nacelle, steel, x, 0.001, side * 0.232, 0.053, 0.15, 0.028).rotation.z = -0.31;
    box(nacelle, glow, 0.155, -0.126, side * 0.195, 0.41, 0.041, 0.035);
    const wing = group(chassis, -0.06, -0.033, side * 0.36);
    wing.rotation.y = side * -0.19;
    mesh(wing, keel, pearl, 0.12, 0, side * 0.093, 0.50, 0.43, 0.25);
    box(wing, graphite, -0.17, -0.09, side * 0.071, 0.35, 0.10, 0.22);
    box(wing, glow, 0.10, -0.04, side * 0.17, 0.52, 0.025, 0.036);
    const badge = mesh(chassis, plane, decal, 0.11, 0.12, side * 0.323);
    badge.rotation.y = side > 0 ? 0 : Math.PI;
    const exhaust = group(nacelle, -0.38, 0, 0);
    ellipsoid(exhaust, plasma, -0.24, 0, 0, 0.33, 0.105, 0.105);
    ellipsoid(exhaust, hot, -0.10, 0, 0, 0.17, 0.065, 0.065);
    batchStatic(nacelle, kit);
    batchStatic(wing, kit);
    return { nacelle, exhaust, wing, side };
  });
  batchStatic(chassis, kit);
  batchStatic(nose, kit);

  return {
    root,
    pose({ x, y, vy, time, thrust, mount, wreckAge, preview, rotation, reducedMotion, reducedFlashing }) {
      const broken = wreckAge !== undefined;
      const age = broken ? Math.min(1, wreckAge / EJECTION_TIME) : 0;
      const pitch = preview ? 0.09 : T.MathUtils.clamp(vy * 0.043, -0.29, 0.31);
      const scale = (0.53 + 0.47 * mount) * (1 - 0.63 * age) * (preview ? 2.58 : 1);
      root.scale.setScalar(scale);
      root.position.set(x - age * 1.85, Math.max(0, y - 2.6 * age ** 2) + (preview ? 0.66 : 0), 0);
      root.rotation.set(reducedMotion ? 0 : -pitch * 0.44, preview ? rotation : -0.19 - age * 1.7,
        pitch - (reducedMotion ? 0 : age * 2.4));
      nose.position.x = 0.58 + (1 - mount) * 0.26 + age * 0.82;
      engines.forEach(({ nacelle, exhaust, wing, side }) => {
        nacelle.position.z = side * (0.34 + (1 - mount) * 0.25 + age * 0.85);
        nacelle.rotation.z = -pitch * 0.27 + side * age * 2.1;
        wing.rotation.x = side * (pitch * 0.51 - age * 1.7);
        exhaust.visible = !preview && !broken;
        const flicker = reducedMotion || reducedFlashing ? 0 : Math.sin(time * 54.7 + side);
        exhaust.scale.set(thrust ? 1.72 + flicker * 0.21 : 0.58, thrust ? 1.12 : 0.79, thrust ? 1.12 : 0.79);
      });
    },
  };
}
