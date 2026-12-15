import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { AERO_ARMOR, ALIEN_PROTOTYPE, GRAVITY_SUIT, MECHA_DRAGON, ROBO_REX, TITAN, VELOCITY, WRECKING_POD } from './vehicles.js';

export function createVehiclePickups(kit, scene, ceiling) {
  const { box, group, mesh, tube } = kit;
  const dark = kit.material(0x242a34, { metalness: 0.36 });
  const orange = kit.material(0xef873b, { metalness: 0.42, roughness: 0.42 });
  const blue = kit.material(0x3279ee, { metalness: 0.42, roughness: 0.34 });
  const plum = kit.material(0x914765, { metalness: 0.36, roughness: 0.35 });
  const green = kit.material(0x398e71, { metalness: 0.44, roughness: 0.32 });
  const purple = kit.material(0x8270bb, { metalness: 0.37, roughness: 0.35 });
  const olive = kit.material(0x718648, { metalness: 0.36, roughness: 0.42 });
  const ceramic = kit.material(0xd9e8df, { metalness: 0.28, roughness: 0.43 });
  const ochre = kit.material(0xdab441, { metalness: 0.44, roughness: 0.35 });
  const amber = kit.unlit(0xffcc72);
  const signal = kit.unlit(0x9bf3fd);
  const jade = kit.unlit(0xa4ffca);
  const shell = kit.bevel(1.03, 0.82, 0.69, 0.10);
  const ring = kit.own(new T.TorusGeometry(0.67, 0.021, 6, 32));
  const plate = kit.own(new T.PlaneGeometry(0.77, 0.39));
  const appearances = [[TITAN, orange, amber, '#d88c51'], [VELOCITY, blue, signal, '#3fa4f9'],
    [MECHA_DRAGON, plum, amber, '#d87e9b'], [ALIEN_PROTOTYPE, green, jade, '#70e5a9'], [GRAVITY_SUIT, purple, amber, '#ba9be8'],
    [ROBO_REX, olive, amber, '#e4bf60'], [AERO_ARMOR, ceramic, jade, '#90eee1'], [WRECKING_POD, ochre, signal, '#ffda68']];
  const crates = new Map(appearances.map(([profile, shellPaint, accent, border]) => {
    const map = kit.texture(232, 116, ctx => {
      ctx.fillStyle = '#101c2a';
      ctx.fillRect(0, 0, 232, 116);
      ctx.strokeStyle = border;
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 224, 108);
      ctx.fillStyle = '#e4f7ff';
      ctx.font = '900 36px monospace';
      ctx.fillText(profile.label, 17, 50, 198);
      ctx.fillStyle = '#99e7ef';
      ctx.font = '700 22px monospace';
      ctx.fillText('PROTOTYPE', 18, 85);
    });
    const root = group(scene);
    mesh(root, shell, dark, 0, 0, 0, 1.06, 1.05, 1);
    mesh(root, shell, shellPaint, 0, 0, 0.04, 0.94, 0.92, 0.98);
    mesh(root, plate, kit.unlit(0xffffff, { map }), 0, 0, 0.443);
    const hoop = mesh(root, ring, signal, 0, 0, -0.08);
    for (const side of [-1, 1]) {
      box(root, accent, side * 0.41, 0.23, 0.389, 0.062, 0.23, 0.033).rotation.z = side * 0.19;
      box(root, dark, side * 0.43, 0, -0.357, 0.15, 0.70, 0.079);
    }
    batchStatic(root, kit);
    return [profile, { root, hoop }];
  }));
  const marker = group(scene);
  tube(marker, dark, 0, 0.08, -0.07, 0.39, 0.16, 0.33);
  for (const x of [-0.16, 0.16]) {
    box(marker, orange, x, 0.39, -0.04, 0.21, 0.63, 0.24).rotation.z = x * 0.65;
    box(marker, amber, x, 0.54, 0.087, 0.18, 0.064, 0.025);
  }
  batchStatic(marker, kit);

  const guide = group(scene);
  for (const x of [-13.2, -10.2, -7.2, -4.2]) {
    const pip = group(guide, x, 0, 0.29);
    for (const side of [-1, 1]) box(pip, signal, 0, side * 0.08, 0, 0.24, 0.057, 0.045).rotation.z = -side * 0.69;
    batchStatic(pip, kit);
  }
  const jumpMarker = group(scene);
  box(jumpMarker, dark, 0, 0.024, 0, 2.10, 0.045, 1.18);
  for (const x of [-0.52, 0.52]) {
    for (const side of [-1, 1]) box(jumpMarker, signal, x, 0.052, side * 0.22, 0.61, 0.029, 0.075).rotation.y = side * 0.63;
  }
  box(jumpMarker, signal, 0, 0.031, 0.59, 1.74, 0.045, 0.058);
  batchStatic(jumpMarker, kit);

  return {
    update(run, x, time, reducedMotion) {
      marker.visible = false;
      for (const { root } of crates.values()) root.visible = false;
      for (const { crate } of run?.gates ?? []) {
        if (!crate || crate.x < x - 10 || crate.x > x + 35) continue;
        if (!crate.collected) {
          const { root, hoop } = crates.get(crate.vehicle);
          root.visible = true;
          root.position.set(crate.x, crate.y + (reducedMotion ? 0 : Math.sin(time * 3.2) * 0.072), 0);
          hoop.rotation.y = reducedMotion ? 0.19 : Math.sin(time * 2.2) * 0.47;
        }
        if (crate.vehicle === TITAN && !crate.markerBroken) {
          marker.visible = true;
          marker.position.x = crate.x + 5.2;
        }
      }
      const profile = run?.vehicle?.profile;
      const jumpAt = profile?.jumpCue?.(run) ?? null;
      jumpMarker.visible = jumpAt !== null && jumpAt > x - 3 && jumpAt < x + 36;
      if (jumpMarker.visible) jumpMarker.position.x = jumpAt;
      const next = profile && run.gates.find(gate => gate.x - x > 3.5 && gate.x - x <= 38);
      guide.visible = Boolean(next && !profile.jumpCue);
      if (guide.visible) {
        guide.position.set(next.x, profile.lane(next, ceiling) + profile.coinCenter, 0);
        guide.scale.x = profile === GRAVITY_SUIT ? 1.48 : profile === MECHA_DRAGON || profile === ALIEN_PROTOTYPE ? 1.35 : profile.speedScale;
      }
    },
  };
}
