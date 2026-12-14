import * as T from '../lib/three.module.min.js';
import { SURGE_HEIGHT, floorSurge } from './hazards.js';
import { batchStatic } from './kit.js';

export function createFloorSurgeFactory(kit, palette) {
  const tray = kit.bevel(1.99, 0.10, 1.84, 0.047);
  const meshPlate = kit.bevel(0.205, 0.046, 0.92, 0.017);
  const alloy = kit.material(0x545a75, { roughness: 0.53, metalness: 0.44 });
  const idleLamp = kit.unlit(0x5e6a92);
  const amberLamp = kit.unlit(0xffc482);
  const hotLamp = kit.unlit(0xe4f9ff);
  const violetLamp = kit.unlit(0x904fff);
  const field = kit.unlit(0xa479ff, { transparent: true, opacity: 0.23, depthWrite: false, blending: T.AdditiveBlending });
  const contrastLine = kit.unlit(0xe3d9ff, { transparent: true, opacity: 0.68, depthWrite: false });
  const sparks = kit.own(new T.LineBasicMaterial({ color: 0xa6cdff }));

  return function buildSurge(parent) {
    const root = kit.group(parent);
    const pad = kit.group(root);
    const surface = kit.group(pad);
    kit.mesh(surface, tray, palette.ink, 0, 0.043, 0);
    for (let i = 0; i < 9; i++) {
      const x = -0.88 + i * 0.22;
      kit.mesh(surface, meshPlate, alloy, x, 0.105, 0);
      kit.box(surface, palette.ink, x, 0.134, 0.13, 0.183, 0.018, 0.068);
      kit.box(surface, palette.ink, x, 0.134, -0.13, 0.183, 0.018, 0.068);
    }
    for (const side of [-1, 1]) {
      kit.box(surface, alloy, 0, 0.125, side * 0.73, 1.9, 0.17, 0.26);
      kit.box(surface, palette.ink, 0, 0.18, side * 0.91, 1.96, 0.047, 0.05);
    }
    batchStatic(surface, kit);

    const charge = [];
    for (let i = 0; i < 8; i++) {
      const x = -0.83 + i * (1.66 / 7);
      charge.push(kit.box(pad, idleLamp, x, 0.185, 0.876, 0.128, 0.043, 0.07));
    }
    const ends = [-1, 1].map(side => kit.box(pad, idleLamp, side * 0.956, 0.22, 0.28, 0.049, 0.16, 0.77));
    const energized = kit.group(pad);
    kit.box(energized, field, 0, SURGE_HEIGHT / 2, 0.03, 2, SURGE_HEIGHT, 0.47);
    kit.box(energized, violetLamp, 0, 0.146, 0.54, 1.94, 0.044, 0.067);
    const contour = kit.box(energized, contrastLine, 0, SURGE_HEIGHT, 0.23, 2, 0.038, 0.038);

    const arcs = 5;
    const segments = 8;
    const coords = new Float32Array(arcs * segments * 6);
    const geometry = kit.own(new T.BufferGeometry());
    const positions = new T.BufferAttribute(coords, 3).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position', positions);
    const electricity = new T.LineSegments(geometry, sparks);
    electricity.frustumCulled = false;
    energized.add(electricity);

    return {
      root,
      update(gate, time, options) {
        root.position.x = gate.x;
        pad.scale.x = gate.half;
        const { active, charge: progress } = floorSurge(gate, time);
        charge.forEach((lamp, i) => { lamp.material = active ? hotLamp : progress > i / charge.length ? amberLamp : idleLamp; });
        const steady = options.reducedFlashing || options.reducedMotion;
        const on = progress > 0 && (steady || Math.sin(time * 17) > -0.4);
        ends.forEach(lamp => { lamp.material = active ? violetLamp : on ? amberLamp : idleLamp; });
        energized.visible = active;
        contour.visible = options.highContrast;
        if (!active) return;

        let offset = 0;
        const flicker = steady ? 0.57 : time * 22;
        for (let arc = 0; arc < arcs; arc++) {
          for (let step = 0; step < segments; step++) {
            for (const endpoint of [step, step + 1]) {
              const t = endpoint / segments;
              const rise = Math.sin(Math.PI * t);
              coords[offset++] = -0.93 + 0.37 * arc + 0.37 * t;
              coords[offset++] = 0.15 + rise * (0.52 + Math.sin(endpoint * 3.4 + arc * 13 + flicker) * 0.35);
              coords[offset++] = 0.24 + rise * Math.sin(arc * 2.2 + t * 5 + flicker) * 0.17;
            }
          }
        }
        positions.needsUpdate = true;
      },
    };
  };
}
