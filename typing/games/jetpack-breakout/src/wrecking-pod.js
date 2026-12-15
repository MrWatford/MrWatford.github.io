import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { EJECTION_TIME } from './vehicles.js';

export function createWreckingPod(kit, scene) {
  const { box, ellipsoid, group, mesh, tube } = kit;
  const yellow = kit.material(0xdfad38, { roughness: 0.38, metalness: 0.43 });
  const graphite = kit.material(0x222e37, { roughness: 0.55, metalness: 0.47 });
  const silver = kit.material(0x9eb2b7, { roughness: 0.37, metalness: 0.60 });
  const copper = kit.material(0xa56e41, { roughness: 0.41, metalness: 0.59 });
  const cyan = kit.unlit(0x9cf4ee);
  const glass = kit.material(0x9bd2e2, { transparent: true, opacity: 0.28, depthWrite: false, roughness: 0.18, metalness: 0.12 });
  const root = group(scene);
  root.visible = false;
  const cabin = group(root);
  const rotor = group(root);
  const rim = kit.own(new T.TorusGeometry(0.624, 0.047, 8, 48));
  const trim = kit.own(new T.TorusGeometry(0.505, 0.018, 6, 40));
  const glassShell = kit.own(new T.SphereGeometry(1, 36, 20));
  const treadCurve = [-0.54, -0.43, -0.27, 0, 0.27, 0.43, 0.54];
  const contour = z => Math.sqrt(0.778 ** 2 - z ** 2) - 0.679;
  const treadShape = new T.Shape([
    ...treadCurve.map(z => new T.Vector2(z, contour(z))),
    ...[...treadCurve].reverse().map(z => new T.Vector2(z, contour(z) - 0.089)),
  ]);
  const tread = kit.own(new T.ExtrudeGeometry(treadShape, { depth: 0.163, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }));
  const cheek = kit.bevel(0.156, 0.066, 0.143, 0.022);
  const latch = kit.bevel(0.16, 0.086, 0.069, 0.025);

  ellipsoid(cabin, graphite, 0, 0, -0.255, 0.46, 0.49, 0.18);
  mesh(cabin, trim, silver, 0, 0, 0.201);
  box(cabin, graphite, -0.068, -0.297, 0, 0.55, 0.133, 0.365);
  box(cabin, yellow, -0.174, -0.054, -0.101, 0.144, 0.42, 0.268).rotation.z = 0.14;
  box(cabin, graphite, 0.261, -0.148, 0.036, 0.207, 0.132, 0.241).rotation.z = 0.22;
  box(cabin, cyan, 0.253, -0.069, 0.06, 0.12, 0.016, 0.088).rotation.z = 0.22;
  for (const side of [-1, 1]) {
    box(cabin, silver, -0.019, -0.316, side * 0.266, 0.281, 0.064, 0.052).rotation.z = side * 0.08;
    mesh(cabin, latch, yellow, 0.258, -0.314, side * 0.264);
  }
  batchStatic(cabin, kit);
  const glazing = mesh(cabin, glassShell, glass, 0.016, 0.012, 0.055, 0.558, 0.557, 0.54);
  glazing.renderOrder = 1;

  for (const side of [-1, 1]) {
    mesh(rotor, rim, graphite, 0, 0, side * 0.324);
    mesh(rotor, trim, silver, 0, 0, side * 0.356, 1.22, 1.22, 1);
  }
  batchStatic(rotor, kit);
  const shoes = Array.from({ length: 8 }, (_, index) => {
    const angle = index * Math.PI / 4;
    const hinge = group(rotor);
    hinge.rotation.z = angle;
    const pad = group(hinge, 0, 0.679, 0);
    mesh(pad, tread, yellow, -0.0815, 0, 0).rotation.y = Math.PI / 2;
    for (const z of [-0.251, 0, 0.251]) {
      box(pad, graphite, 0, contour(z) + 0.008, z, 0.119, 0.021, 0.144).rotation.x = Math.asin(z / 0.778);
    }
    for (const side of [-1, 1]) {
      mesh(pad, cheek, silver, 0, contour(0.463) - 0.013, side * 0.463).rotation.x = side * 0.62;
      box(pad, cyan, 0, contour(0.472) + 0.018, side * 0.472, 0.083, 0.015, 0.048).rotation.x = side * 0.65;
    }
    batchStatic(pad, kit);
    return { angle, hinge, pad };
  });

  const springs = Array.from({ length: 3 }, (_, index) => {
    const spool = group(root);
    for (let turn = 0; turn < 4; turn++) {
      mesh(spool, trim, copper, 0, turn * 0.038, 0, 0.15, 0.15, 0.15).rotation.x = Math.PI / 2;
    }
    tube(spool, silver, 0, 0.15, 0, 0.038, 0.033);
    batchStatic(spool, kit);
    return { spool, direction: -1.25 + index * 1.24 };
  });

  return {
    root,
    pose({ x, y, time, vy, mount = 1, wreckAge, preview, rotation, reducedMotion, landAge = Infinity }) {
      const wrecked = wreckAge !== undefined;
      const age = wrecked ? Math.min(1, wreckAge / EJECTION_TIME) : 0;
      const entry = reducedMotion ? 0 : 1 - mount;
      const compression = !reducedMotion && !wrecked ? Math.max(0, 1 - landAge / 0.16) : 0;
      root.position.set(x - age * 0.82, Math.max(0, y - age ** 2 * 2.3) + 0.792 - compression * 0.044, 0);
      root.scale.setScalar((1 - 0.22 * entry) * (1 - 0.35 * age));
      root.rotation.y = preview ? rotation : 0.07;
      rotor.rotation.z = reducedMotion ? 0.12 : preview ? -time * 0.38 : -x / 0.759 - age * 2.3;
      rotor.scale.set(1 + compression * 0.075, 1 - compression * 0.059, 1);
      cabin.position.set(age * 0.36, age * 0.46 + entry * 0.22, 0);
      cabin.rotation.z = reducedMotion ? 0 : T.MathUtils.clamp(vy * -0.017, -0.22, 0.22) + age * 0.93;
      for (const { angle, hinge, pad } of shoes) {
        hinge.rotation.z = angle + age * Math.sin(angle * 2.5) * 0.56;
        pad.position.y = 0.679 + age * (0.62 + 0.27 * Math.sin(angle * 3.9)) + entry * 0.085;
        pad.rotation.x = age * 4.35 * Math.cos(angle);
      }
      springs.forEach(({ spool, direction }) => {
        spool.visible = wrecked && !reducedMotion;
        if (!spool.visible) return;
        spool.position.set(direction * age * 0.98, age * (1.48 - age), 0.20 + age * 0.30);
        spool.rotation.z = direction * (1 + age * 5);
      });
    },
  };
}
