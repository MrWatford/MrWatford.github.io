import * as T from '../lib/three.module.min.js';
import { PRESS_HEAD_HEIGHT, PRESS_PLATEN_BOTTOM, PRESS_PLATEN_TOP, freightPress } from './hazards.js';
import { batchStatic } from './kit.js';

export function createFreightPressFactory(kit, palette) {
  const headShape = kit.bevel(2, PRESS_HEAD_HEIGHT - 0.041, 1.87, 0.070);
  const deckShape = kit.bevel(2, PRESS_PLATEN_TOP - PRESS_PLATEN_BOTTOM - 0.039, 1.98, 0.061);
  const chassisShape = kit.bevel(2.35, 0.53, 2.07, 0.10);
  const stripShape = kit.own(new T.PlaneGeometry(1.75, 0.248));
  const gold = kit.material(0xc89344, { metalness: 0.42, roughness: 0.51 });
  const iron = kit.material(0x42484b, { metalness: 0.52, roughness: 0.45 });
  const amber = kit.unlit(0xffcc79);
  const red = kit.unlit(0xff8a65);
  const green = kit.unlit(0xa6f6e3);
  const idle = kit.unlit(0x738d89);
  const glow = kit.unlit(0xffcf80, { transparent: true, opacity: 0.57, depthWrite: false });
  const stripes = kit.texture(256, 36, context => {
    context.fillStyle = '#232b2e';
    context.fillRect(0, 0, 256, 36);
    context.lineWidth = 11;
    context.strokeStyle = '#e2af65';
    for (let x = -22; x < 278; x += 24) {
      context.beginPath();
      context.moveTo(x, 36);
      context.lineTo(x + 32, 0);
      context.stroke();
    }
  });
  const stripe = kit.unlit(0xffffff, { map: stripes });

  return function buildPress(parent) {
    const root = kit.group(parent);
    const housing = kit.group(root);
    kit.mesh(housing, chassisShape, palette.ink, 0, 0.10, -1.01);
    kit.mesh(housing, chassisShape, iron, 0, 0.13, -0.92, 0.81, 0.81, 0.91);
    kit.box(housing, palette.ink, 0, 0.38, -2.08, 1.72, 0.32, 3.47);
    const lamp = Array.from({ length: 8 }, (_, i) => kit.box(housing, idle, (i - 3.5) * 0.194, 0.024, 0.096, 0.132, 0.059, 0.042));
    const guides = kit.group(root);
    kit.box(guides, iron, 0, 4.9, -1.91, 1.38, 6.47, 0.14);
    for (const side of [-1, 1]) kit.tube(guides, palette.ink, 0.79 * side, 5.16, -1.77, 0.16, 6.16);
    const ram = kit.tube(root, palette.silver, 0, 0, -1.66, 0.346, 1, 0.24);
    const deck = kit.group(root, 0, (PRESS_PLATEN_BOTTOM + PRESS_PLATEN_TOP) * 0.5, -0.80);
    kit.mesh(deck, deckShape, palette.ink, 0, 0, 0);
    kit.box(deck, gold, 0, 0.12, 0.11, 1.91, 0.085, 1.63);
    kit.box(deck, green, 0, -0.14, 0.997, 1.82, 0.063, 0.051);
    kit.box(deck, palette.ink, 0, -0.064, 1.008, 1.89, 0.063, 0.078);
    kit.box(deck, iron, 0, 0, -1.74, 1.08, 0.37, 1.61);
    const head = kit.group(root, 0, 0, -0.80);
    kit.mesh(head, headShape, iron, 0, 0, 0);
    kit.box(head, palette.ink, 0, -0.015, 0.951, 1.75, 0.66, 0.066);
    kit.mesh(head, stripShape, stripe, 0, -0.02, 1.004);
    kit.box(head, gold, 0, -0.39, 0, 1.96, 0.14, 1.84);
    kit.box(head, amber, 0, -0.336, 0.954, 1.79, 0.069, 0.052);
    for (const side of [-1, 1]) {
      kit.tube(head, palette.silver, 0.86 * side, 0.27, 0.96, 0.071, 0.068).rotation.x = Math.PI / 2;
    }
    batchStatic(head, kit);
    const forecast = kit.group(root);
    for (let i = 0; i < 8; i++) {
      const y = 2.81 + i * 0.61;
      for (const side of [-1, 1]) kit.box(forecast, glow, side * 1.035, y, 0.33, 0.043, 0.27, 0.043);
    }

    return {
      root,
      update(gate, time, options) {
        root.position.set(gate.x, gate.inverted ? gate.ceiling : 0, 0);
        root.rotation.z = gate.inverted ? Math.PI : 0;
        housing.position.y = gate.ceiling;
        const state = freightPress(gate, time);
        const extended = state.edge < gate.ceiling - 0.015;
        const height = Math.max(0.11, gate.ceiling - state.edge - PRESS_HEAD_HEIGHT * 0.68);
        ram.scale.y = height;
        ram.position.y = gate.ceiling - height * 0.5;
        ram.visible = extended;
        head.position.y = state.edge + PRESS_HEAD_HEIGHT * 0.5;
        head.scale.x = deck.scale.x = forecast.scale.x = gate.half;
        forecast.visible = state.warning;
        const warningPulse = options.reducedFlashing || options.reducedMotion || Math.sin(time * 10) > -0.25;
        lamp.forEach((item, i) => { item.material = extended ? red : state.charge > i / lamp.length && warningPulse ? amber : idle; });
      },
    };
  };
}
