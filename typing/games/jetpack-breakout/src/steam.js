import * as T from '../lib/three.module.min.js';
import { STEAM_HALF_WIDTH, STEAM_HEIGHT, steamPhase } from './hazards.js';

export function createSteamFactory(kit, palette, texture) {
  const grate = kit.bevel(1.48, 0.12, 0.76, 0.072);
  const cold = kit.unlit(0x78b6aa);
  const charge = kit.unlit(0xffd078);
  const hot = kit.unlit(0xffad67);
  const haze = kit.unlit(0xe2f6fa, { transparent: true, opacity: 0.14, depthWrite: false });
  const envelope = kit.unlit(0xf2f8ff, { transparent: true, opacity: 0.57, depthWrite: false });

  return function buildVent(parent) {
    const root = kit.group(parent);
    kit.mesh(root, grate, palette.ink, 0, 0.051, 0);
    kit.mesh(root, grate, palette.silver, 0, 0.112, 0, 0.82, 0.26, 0.84);
    for (let slat = 0; slat < 5; slat++) {
      kit.box(root, palette.ink, (slat - 2) * 0.20, 0.129, 0, 0.069, 0.019, 0.57);
    }
    const indicators = [-1, 1].map(side => kit.box(root, cold, side * 0.60, 0.14, 0.08, 0.085, 0.028, 0.36));
    const column = kit.tube(root, haze, 0, STEAM_HEIGHT / 2, 0, STEAM_HALF_WIDTH, STEAM_HEIGHT, 0.19);
    const ceilingLine = kit.box(root, envelope, 0, STEAM_HEIGHT, 0.13, STEAM_HALF_WIDTH * 1.93, 0.035, 0.042);
    const puffs = Array.from({ length: 7 }, () => {
      const material = kit.own(new T.SpriteMaterial({
        map: texture, color: 0xe8faff, opacity: 0.45, transparent: true, depthWrite: false,
      }));
      const sprite = new T.Sprite(material);
      root.add(sprite);
      return sprite;
    });

    return {
      root,
      update(gate, time, options) {
        root.position.x = gate.x;
        const phase = steamPhase(gate, time);
        const active = phase === 'burst';
        const warning = phase === 'warning';
        indicators.forEach(light => { light.material = active ? hot : warning ? charge : cold; });
        column.visible = active;
        ceilingLine.visible = active && options.highContrast;
        const count = active ? 7 : warning ? 3 : 0;
        for (let index = 0; index < puffs.length; index++) {
          const puff = puffs[index];
          puff.visible = index < count;
          if (!puff.visible) continue;
          const progress = options.reducedMotion ? (index + 0.5) / count : (time * (active ? 1.6 : 1.1) + index / count) % 1;
          const lift = active ? STEAM_HEIGHT - 0.14 : 0.71;
          const width = 0.59 + progress * (active ? 0.55 : 0.24);
          puff.position.set(Math.sin(progress * Math.PI * 5 + index * 1.6) * 0.115, 0.11 + progress * lift, 0.12);
          puff.scale.set(width, width * (active ? 1.24 : 0.87), 1);
          puff.material.color.setHex(active ? 0xe9fcff : 0xffd49d);
          puff.material.opacity = (active ? 0.71 : 0.48) * (1 - progress * 0.51);
        }
      },
    };
  };
}
