import * as T from '../lib/three.module.min.js';
import { interceptorFlight } from './hazards.js';
import { batchStatic } from './kit.js';

export function createInterceptorFactory(kit, palette, glowMap) {
  const shell = kit.lathe([[0, -0.68], [0.12, -0.61], [0.232, -0.48], [0.29, -0.19],
    [0.29, 0.34], [0.252, 0.52], [0.132, 0.63], [0, 0.64]]);
  const dark = kit.material(0x283344, { metalness: 0.51, roughness: 0.4 });
  const red = kit.material(0xca4262, { metalness: 0.39, roughness: 0.39, emissive: 0x68132a, emissiveIntensity: 0.22 });
  const hot = kit.unlit(0xff85a7);
  const rim = kit.unlit(0xffebf2);
  const bracket = kit.bevel(0.21, 0.21, 0.34, 0.06);
  const vapor = kit.own(new T.SpriteMaterial({
    map: glowMap, color: 0xbec3ec, opacity: 0.41, transparent: true, depthWrite: false,
  }));

  return function build(parent) {
    const root = kit.group(parent);
    const packet = kit.group(root);
    kit.mesh(packet, shell, red, 0, 0, 0).rotation.z = -Math.PI / 2;
    kit.tube(packet, dark, 0.20, 0, 0, 0.293, 0.13).rotation.z = Math.PI / 2;
    kit.tube(packet, palette.silver, 0.37, 0, 0, 0.256, 0.085).rotation.z = Math.PI / 2;
    kit.tube(packet, hot, 0.56, 0, 0, 0.198, 0.054).rotation.z = Math.PI / 2;
    for (const side of [-1, 1]) {
      kit.mesh(packet, bracket, palette.ink, 0.29, side * 0.254, 0.02, 1.6, 1.08, 0.72);
      kit.box(packet, rim, -0.03, side * 0.126, 0.261, 0.33, 0.062, 0.028);
    }
    const flame = kit.ellipsoid(packet, hot, 0.74, 0, 0.01, 0.27, 0.104, 0.10);
    kit.ellipsoid(packet, rim, 0.68, 0, 0.028, 0.137, 0.055, 0.060);
    batchStatic(packet, kit);
    const trail = Array.from({ length: 5 }, (_, index) => {
      const sprite = new T.Sprite(vapor);
      sprite.position.set(0.92 + 0.39 * index, 0, -0.019);
      sprite.scale.setScalar(0.47 + index * 0.13);
      packet.add(sprite);
      return sprite;
    });

    return {
      root,
      update(gate, time, options, courseX) {
        const flight = interceptorFlight(gate, courseX, time);
        packet.visible = flight.active;
        if (!flight.active) return;
        packet.position.set(flight.x, flight.y, 0);
        const phase = options.reducedMotion ? 0 : time;
        flame.scale.x = 0.28 + Math.sin(phase * 21) * 0.052;
        trail.forEach((puff, i) => {
          puff.position.y = (i / trail.length) * 0.18 * Math.sin(phase * 9 - i * 0.8);
        });
      },
    };
  };
}
