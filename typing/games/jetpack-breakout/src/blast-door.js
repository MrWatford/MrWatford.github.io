import { DOOR_HALF_WIDTH, doorOpening } from './hazards.js';
import { batchStatic } from './kit.js';

export function createBlastDoorFactory(kit, palette) {
  const leaf = kit.bevel(DOOR_HALF_WIDTH * 2, 1, 2.32, 0.056);
  const casing = kit.bevel(1.49, 0.41, 2.56, 0.065);
  const plate = kit.material(0x59616f, { metalness: 0.52, roughness: 0.40 });
  const iron = kit.material(0x30323d, { metalness: 0.39, roughness: 0.43 });
  const lock = kit.material(0x9d453f, { metalness: 0.31, roughness: 0.45 });
  const amber = kit.unlit(0xffc684);
  const activeLamp = kit.unlit(0xff705c);
  const idleLamp = kit.unlit(0x657287);
  const rimLamp = kit.unlit(0xfff0d6);
  const safeRim = kit.unlit(0x9cf7ef);
  const previewLamp = kit.unlit(0xffda8f, { transparent: true, opacity: 0.58, depthWrite: false });
  const clearanceLamp = kit.unlit(0x9de9e4, { transparent: true, opacity: 0.30, depthWrite: false });

  function buildBlade(parent, upper) {
    const root = kit.group(parent);
    const body = kit.group(root, 0, 0, -0.94);
    kit.mesh(body, leaf, plate, 0, 0, 0);
    kit.box(body, iron, 0, 0, 1.19, 0.92, 0.81, 0.09);
    kit.box(body, lock, 0, 0, 1.25, 0.65, 0.63, 0.041);
    for (let i = 0; i < 5; i++) kit.box(body, iron, 0, (i - 2) * 0.143, 1.28, 0.68, 0.044, 0.048);
    const lip = kit.group(root, 0, 0, -0.83);
    kit.box(lip, palette.ink, 0, 0, 0, DOOR_HALF_WIDTH * 2, 0.17, 2.54);
    kit.box(lip, rimLamp, 0, 0, 1.31, 0.98, 0.044, 0.042);
    kit.box(lip, safeRim, 0, upper ? -0.059 : 0.059, 0.46, 0.77, 0.024, 1.58);
    kit.box(lip, lock, 0, upper ? 0.045 : -0.045, 1.29, 0.79, 0.055, 0.035);
    batchStatic(body, kit);
    return { root, body, lip };
  }

  function arrange(blade, base, edge) {
    const height = Math.abs(base - edge);
    blade.root.visible = height > 0.001;
    if (!blade.root.visible) return;
    blade.body.position.y = (base + edge) * 0.5;
    blade.body.scale.y = height;
    const lipHeight = Math.min(0.17, height);
    blade.lip.position.y = edge + Math.sign(base - edge) * lipHeight * 0.5;
    blade.lip.scale.y = lipHeight / 0.17;
  }

  return function buildDoor(parent) {
    const root = kit.group(parent);
    const mechanism = kit.group(root);
    kit.mesh(mechanism, casing, palette.ink, 0, 0.16, -1.02);
    kit.box(mechanism, iron, 0, 0.38, -1.95, 1.08, 0.28, 4.27);
    kit.mesh(mechanism, casing, plate, 0, 0.15, -1.01, 0.78, 0.73, 0.79);
    kit.box(mechanism, palette.ink, 0, 0.084, 0.287, 1.37, 0.19, 0.14);
    const charge = Array.from({ length: 7 }, (_, i) => kit.box(mechanism, idleLamp, -0.504 + i * 0.168, 0.084, 0.374, 0.127, 0.058, 0.031));
    kit.mesh(root, casing, palette.ink, 0, -0.13, -0.94, 1.00, 1.01, 0.91);
    const stiles = [-1, 1].map(side => kit.box(root, idleLamp, side * 0.67, 0.071, 0.05, 0.092, 0.060, 1.06));
    const topBlade = buildBlade(root, true);
    const bottomBlade = buildBlade(root, false);
    const forecast = kit.group(root);
    const guides = [-1, 1].map(side => {
      const guide = kit.group(forecast);
      for (let i = 0; i < 4; i++) {
        kit.box(guide, previewLamp, (i - 1.5) * 0.31, 0, 0.43, 0.17, 0.039, 0.044);
      }
      kit.box(guide, clearanceLamp, side * 0.66, 0, 0.41, 0.055, 0.26, 0.038);
      return guide;
    });

    return {
      root,
      update(gate, time, options) {
        root.position.x = gate.x;
        mechanism.position.y = gate.ceiling;
        const opening = doorOpening(gate, time);
        const moving = opening.bottom > 0.001 || opening.top < gate.ceiling - 0.001;
        arrange(topBlade, gate.ceiling, opening.top);
        arrange(bottomBlade, 0, opening.bottom);
        for (const [i, lamp] of charge.entries()) {
          lamp.material = moving ? activeLamp : opening.progress > i / charge.length ? amber : idleLamp;
        }
        const pulse = opening.warning && (options.reducedFlashing || options.reducedMotion || Math.sin(time * 11) > -0.33);
        for (const lamp of stiles) lamp.material = moving ? activeLamp : pulse ? amber : idleLamp;
        forecast.visible = opening.warning;
        guides[0].visible = gate.bottom > 0;
        guides[0].position.y = gate.bottom;
        guides[1].visible = gate.top < gate.ceiling;
        guides[1].position.y = gate.top;
      },
    };
  };
}
