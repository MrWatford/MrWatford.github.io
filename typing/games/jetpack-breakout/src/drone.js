import * as T from '../lib/three.module.min.js';
import { DRONE_TRAVEL, droneHeight } from './hazards.js';

export function createDroneFactory(kit, palette) {
  const frame = kit.bevel(0.73, 0.47, 0.37, 0.095);
  const shell = kit.bevel(0.49, 0.28, 0.22, 0.065);
  const shroud = kit.own(new T.TorusGeometry(0.202, 0.052, 8, 24));
  const alloy = kit.material(0x7796aa, { roughness: 0.46, metalness: 0.44 });
  const lamp = kit.unlit(0xff674a);
  const white = kit.unlit(0xffebe4);
  const track = kit.unlit(0xff7259, { transparent: true, opacity: 0.33, depthWrite: false });

  return function buildDrone(parent) {
    const root = kit.group(parent);
    const hover = kit.group(root);
    kit.mesh(hover, frame, alloy, 0, 0, 0);
    kit.mesh(hover, shell, palette.ink, 0, 0.13, -0.02, 1.18, 0.91, 1.56);
    kit.mesh(hover, shell, palette.safety, 0, -0.083, 0.06, 0.97, 0.91, 1.12);
    kit.mesh(hover, shell, palette.ink, 0, 0.02, 0.21, 1, 0.73, 0.36);
    const fans = [-1, 1].map(side => {
      const duct = kit.group(hover, side * 0.57, 0.014, 0);
      duct.rotation.x = Math.PI / 2 - 0.37;
      kit.mesh(duct, shroud, palette.ink, 0, 0, 0);
      kit.mesh(duct, shroud, alloy, 0, 0, 0.042, 0.93, 0.93, 0.58);
      kit.box(hover, palette.silver, side * 0.36, -0.04, 0, 0.25, 0.10, 0.17);
      kit.box(hover, lamp, side * 0.62, -0.046, 0.192, 0.153, 0.06, 0.034);
      kit.box(hover, lamp, side * 0.106, 0.034, 0.26, 0.145, 0.094, 0.023);
      const fan = kit.group(duct);
      kit.box(fan, palette.silver, 0, 0, 0, 0.312, 0.056, 0.023);
      kit.box(fan, palette.silver, 0, 0, 0, 0.056, 0.312, 0.023);
      return fan;
    });
    kit.box(hover, white, 0, 0.044, 0.273, 0.036, 0.087, 0.028);
    kit.box(root, track, 0, 0, -0.31, 0.043, DRONE_TRAVEL * 2, 0.03);
    for (const side of [-1, 1]) {
      kit.box(root, track, 0, DRONE_TRAVEL * side, -0.31, 0.32, 0.042, 0.03);
    }

    return {
      root,
      update(gate, time, { reducedMotion }) {
        root.position.set(gate.x, gate.y, 0);
        hover.position.y = droneHeight(gate, time) - gate.y;
        fans.forEach((fan, index) => {
          fan.rotation.z = (reducedMotion ? 0.25 : time * 22) * (index ? -1 : 1);
        });
      },
    };
  };
}
