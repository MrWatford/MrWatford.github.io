import * as T from '../lib/three.module.min.js';
import { CRYO_BOTTOM, CRYO_HALF_WIDTH, cryoBlast } from './hazards.js';

export function createCryoEmitterFactory(kit, palette, texture) {
  const housing = kit.bevel(1.53, 0.52, 0.73, 0.105);
  const panel = kit.bevel(0.92, 0.15, 0.068, 0.039);
  const nozzle = kit.lathe([[0, -0.49], [0.28, -0.49], [0.37, -0.29], [0.55, -0.22], [0.55, 0.14], [0, 0.14]]);
  const standBy = kit.unlit(0x709cae);
  const heat = kit.unlit(0xffd094);
  const ice = kit.unlit(0xadeeff);
  const haze = kit.unlit(0x9ee7ff, { transparent: true, opacity: 0.23, depthWrite: false });
  const border = kit.unlit(0xe2f8ff, { transparent: true, opacity: 0.74, depthWrite: false });
  const guide = kit.unlit(0xffc68e, { transparent: true, opacity: 0.53, depthWrite: false });

  return function buildEmitter(parent) {
    const root = kit.group(parent);
    const frame = kit.group(root);
    kit.box(frame, palette.ink, 0, 0.23, -1.95, 1.09, 0.33, 4.11);
    kit.mesh(frame, housing, palette.ink, 0, 0.03, 0);
    kit.mesh(frame, housing, palette.silver, 0, 0.08, -0.062, 0.83, 0.67, 0.93);
    kit.mesh(frame, nozzle, palette.ink, 0, 0.023, 0);
    const nozzleLight = kit.tube(frame, standBy, 0, -0.475, 0, 0.256, 0.055);
    kit.mesh(frame, panel, palette.ink, 0, -0.011, 0.378);
    const meter = kit.box(frame, heat, 0, -0.011, 0.435, 0.81, 0.064, 0.03);
    const beam = kit.tube(root, haze, 0, 0, 0, CRYO_HALF_WIDTH, 1, 0.26);
    const lowerEdge = kit.box(root, border, 0, 0, 0.21, CRYO_HALF_WIDTH * 1.9, 0.04, 0.024);
    const warning = kit.group(root);
    for (let i = 0; i < 7; i++) {
      const y = -(0.78 + i * 0.59);
      kit.box(warning, guide, -CRYO_HALF_WIDTH, y, 0.08, 0.037, 0.28, 0.033);
      kit.box(warning, guide, CRYO_HALF_WIDTH, y, 0.08, 0.037, 0.28, 0.033);
    }
    const warningEdge = kit.box(warning, guide, 0, 0, 0.06, CRYO_HALF_WIDTH * 1.95, 0.035, 0.032);
    const puffs = Array.from({ length: 6 }, () => {
      const material = kit.own(new T.SpriteMaterial({
        map: texture, color: 0xd1f2ff, transparent: true, opacity: 0.75, depthWrite: false,
      }));
      const item = new T.Sprite(material);
      root.add(item);
      return item;
    });

    return {
      root,
      update(gate, time, options) {
        root.position.set(gate.x, gate.y, 0);
        const blast = cryoBlast(gate, time);
        const firing = blast.length > 0;
        const charging = blast.charge > 0 && !firing;
        nozzleLight.material = firing ? ice : charging ? heat : standBy;
        meter.visible = charging || firing;
        meter.material = firing ? ice : heat;
        meter.scale.x = Math.max(0.022, 0.81 * blast.charge);
        meter.position.x = -0.4 + meter.scale.x / 2;
        warning.visible = charging;
        warningEdge.position.y = CRYO_BOTTOM - gate.y;
        beam.visible = firing;
        beam.scale.y = blast.length;
        beam.position.y = -blast.length / 2;
        lowerEdge.visible = firing && options.highContrast;
        lowerEdge.position.y = -blast.length;
        for (let i = 0; i < puffs.length; i++) {
          const item = puffs[i];
          item.visible = firing;
          if (!firing) continue;
          const phase = options.reducedMotion ? (i + 0.5) / puffs.length : (i / puffs.length + time * 2.35) % 1;
          const width = 0.68 + phase * 0.71;
          item.position.set(Math.cos(i * 2.3 + phase * 7) * 0.135, -blast.length * phase, 0.20);
          item.scale.set(width, width * 1.31, 1);
          item.material.opacity = 0.84 - phase * 0.25;
        }
      },
    };
  };
}
