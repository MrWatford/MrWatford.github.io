import * as T from '../lib/three.module.min.js';
import { LASER_RADIUS, laserHeight, laserPhase } from './hazards.js';
import { batchStatic } from './kit.js';

export function createLaserBarrierFactory(kit, palette) {
  const casing = kit.bevel(0.63, 0.54, 0.55, 0.089);
  const lens = kit.bevel(0.19, 0.34, 0.313, 0.055);
  const violet = kit.unlit(0xff69c5);
  const idle = kit.unlit(0x55779e);
  const amber = kit.unlit(0xffc78b);
  const beam = kit.unlit(0xff6fcf);
  const white = kit.unlit(0xffe8f9);
  const halo = kit.unlit(0xff65c8, { transparent: true, opacity: 0.34, depthWrite: false, blending: T.AdditiveBlending });
  const forecast = kit.unlit(0xffca91, { transparent: true, opacity: 0.73, depthWrite: false });
  const rail = kit.material(0x3f4558, { metalness: 0.48, roughness: 0.51 });

  function endpoints(parent) {
    return [-1, 1].map(side => {
      const fixture = kit.group(parent);
      kit.mesh(fixture, casing, palette.ink, side * 0.16, 0, 0);
      kit.mesh(fixture, casing, palette.silver, side * 0.18, 0.02, 0.10, 0.82, 0.78, 0.71);
      kit.mesh(fixture, lens, palette.ink, side * -0.095, 0, 0);
      const emitter = kit.mesh(fixture, lens, idle, side * -0.163, 0, 0.016, 0.50, 0.57, 0.89);
      kit.box(fixture, palette.safety, side * 0.24, -0.16, 0.27, 0.19, 0.059, 0.039);
      kit.box(fixture, palette.silver, side * 0.12, 0.16, 0.27, 0.18, 0.068, 0.036);
      return { fixture, emitter, side };
    });
  }

  return function buildLaser(parent) {
    const root = kit.group(parent);
    const mounts = [-1, 1].map(() => kit.box(root, rail, 0, 0, -0.36, 0.17, 1, 0.155));
    const bands = Array.from({ length: 2 }, () => {
      const band = kit.group(root);
      const core = kit.group(band);
      kit.box(core, beam, 0, 0, 0.018, 2, 0.13, 0.10);
      kit.box(core, white, 0, 0, 0.075, 2, 0.053, 0.032);
      const edge = kit.box(core, halo, 0, 0, 0.006, 2, LASER_RADIUS * 2, 0.13);
      const guide = kit.group(band);
      for (let i = 0; i < 9; i++) {
        kit.box(guide, forecast, (i - 4) * 0.208, 0, 0.08, 0.12, 0.045, 0.032);
      }
      batchStatic(core, kit);
      return { root: band, core, edge, guide, ends: endpoints(band) };
    });

    return {
      root,
      update(gate, time, options) {
        root.position.x = gate.x;
        const state = laserPhase(gate, time);
        for (const [i, mount] of mounts.entries()) {
          mount.visible = Boolean(gate.sweep);
          mount.position.set((i ? 1 : -1) * (gate.half + 0.12), gate.heights[0], -0.36);
          mount.scale.y = (gate.sweep ?? 0) * 2 + 0.65;
        }
        for (const [index, band] of bands.entries()) {
          band.root.visible = index < gate.heights.length;
          if (!band.root.visible) continue;
          band.root.position.y = laserHeight(gate, index, time);
          for (const { fixture, emitter, side } of band.ends) {
            fixture.position.x = side * gate.half;
            emitter.material = state === 'live' ? violet : state === 'warning' ? amber : idle;
          }
          band.guide.visible = state === 'warning';
          band.guide.scale.x = gate.half;
          band.core.visible = state === 'live';
          band.core.scale.x = gate.half;
          band.edge.scale.y = LASER_RADIUS * (options.highContrast ? 2.5 : 2);
        }
      },
    };
  };
}
