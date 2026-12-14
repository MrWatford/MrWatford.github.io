import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function createRobotics(kit, scene) {
  const { box, tube, mesh, group } = kit;
  const iron = kit.material(0x303942, { metalness: 0.57, roughness: 0.48 });
  const floor = kit.material(0x292d31, { metalness: 0.48, roughness: 0.57 });
  const graphite = kit.material(0x1a2329, { metalness: 0.36, roughness: 0.65 });
  const panel = kit.material(0x4f5457, { metalness: 0.38, roughness: 0.54 });
  const steel = kit.material(0x888b83, { metalness: 0.48, roughness: 0.43 });
  const ochre = kit.material(0xc2742a, { metalness: 0.24, roughness: 0.56 });
  const alloy = kit.material(0xf3a533, { metalness: 0.29, roughness: 0.46 });
  const amber = kit.material(0xffa839, { emissive: 0xe27c1c, emissiveIntensity: 0.58 });
  const lamp = kit.unlit(0xffdf9b);
  const beltRidged = kit.material(0x252822, { metalness: 0.29, roughness: 0.64 });
  const railShape = kit.bevel(0.45, 1.55, 0.33, 0.088);
  const gripperShape = kit.bevel(0.62, 0.36, 0.47, 0.068);
  const baseShape = kit.bevel(1.11, 0.39, 1.04, 0.12);
  const crateShape = kit.bevel(0.98, 0.75, 0.81, 0.077);
  const signShape = kit.own(new T.PlaneGeometry(5.25, 1.20));
  const signPaint = kit.texture(560, 128, context => {
    context.fillStyle = '#251f1a';
    context.fillRect(0, 0, 560, 128);
    context.strokeStyle = '#8e7047';
    context.lineWidth = 3;
    context.strokeRect(2, 2, 556, 124);
    context.fillStyle = '#e8a746';
    context.fillRect(20, 19, 75, 90);
    context.font = '900 52px system-ui';
    context.fillStyle = '#2d2117';
    context.fillText('02', 26, 82);
    context.fillStyle = '#fff0d3';
    context.font = '900 35px system-ui';
    context.fillText('ROBOTICS DIVISION', 115, 60);
    context.fillStyle = '#ddac6d';
    context.font = '600 20px monospace';
    context.fillText('NEXUS / AUTOMATED ASSEMBLY', 116, 92);
  });
  const sign = kit.unlit(0xffffff, { map: signPaint });
  const safetyPaint = kit.texture(128, 32, context => {
    context.fillStyle = '#221e18';
    context.fillRect(0, 0, 128, 32);
    context.lineWidth = 10;
    context.strokeStyle = '#c99042';
    for (let x = -32; x < 142; x += 21) {
      context.beginPath();
      context.moveTo(x, 32);
      context.lineTo(x + 32, 0);
      context.stroke();
    }
  });
  const safety = kit.material(0xffffff, { map: safetyPaint });
  const safetyShape = kit.own(new T.PlaneGeometry(2.5, 0.35));

  function buildArm(parent, x, z, facing) {
    const base = group(parent, x, 0, z);
    base.rotation.y = facing;
    mesh(base, baseShape, graphite, 0, 0.24, 0);
    mesh(base, baseShape, iron, 0, 0.43, 0, 0.92, 0.36, 0.92);
    tube(base, steel, 0, 0.6, 0, 0.42, 0.34);
    tube(base, amber, 0, 0.71, 0, 0.43, 0.068);
    const shoulder = group(base, 0, 1.12, 0);
    const upper = group(shoulder, 0, 0, 0);
    const elbow = group(upper, 0, 1.55, 0);
    const wrist = group(elbow, 0, 1.26, 0);
    function servo(parent, radius, depth) {
      tube(parent, graphite, 0, 0, 0, radius * 1.16, depth).rotation.x = Math.PI / 2;
      tube(parent, steel, 0, 0, depth / 2, radius * 0.78, 0.11).rotation.x = Math.PI / 2;
      tube(parent, alloy, 0, 0, depth / 2 + 0.06, radius * 0.29, 0.04).rotation.x = Math.PI / 2;
    }
    servo(shoulder, 0.46, 0.54);
    mesh(upper, railShape, ochre, 0, 0.75, 0, 1, 1, 1);
    mesh(upper, railShape, alloy, 0, 0.79, 0.15, 0.71, 0.74, 0.31);
    tube(upper, steel, 0.29, 0.74, 0, 0.082, 1.21);
    servo(elbow, 0.35, 0.48);
    mesh(elbow, railShape, ochre, 0, 0.61, 0, 0.82, 0.83, 0.89);
    mesh(elbow, railShape, alloy, 0, 0.63, 0.15, 0.54, 0.64, 0.29);
    tube(elbow, steel, -0.24, 0.65, 0, 0.062, 0.91);
    servo(wrist, 0.26, 0.40);
    mesh(wrist, gripperShape, iron, 0, 0.31, 0);
    box(wrist, amber, 0, 0.34, 0.25, 0.25, 0.072, 0.036);
    const jaws = [-1, 1].map(side => {
      const jaw = group(wrist, side * 0.22, 0.42, 0);
      box(jaw, steel, 0, 0.15, 0, 0.12, 0.36, 0.31);
      box(jaw, graphite, -side * 0.078, 0.29, 0, 0.21, 0.12, 0.31);
      return jaw;
    });
    function pose(time, reduced) {
      const cycle = reduced ? 0.28 : Math.sin(time * 0.93 + x * 0.31);
      const secondary = reduced ? 0.22 : Math.sin(time * 0.93 + 1.1 + x * 0.31);
      upper.rotation.z = 0.38 + cycle * 0.68;
      elbow.rotation.z = 1.09 + secondary * 0.43;
      wrist.rotation.z = 1.29 - cycle * 0.44 - secondary * 0.29;
      jaws[0].rotation.z = 0.17 + secondary * 0.17;
      jaws[1].rotation.z = -jaws[0].rotation.z;
    }
    return { root: base, pose };
  }

  function buildCrate(parent, x, y, z) {
    const crate = group(parent, x, y, z);
    mesh(crate, crateShape, iron, 0, 0, 0);
    for (const side of [-1, 1]) {
      box(crate, ochre, side * 0.32, 0, 0.42, 0.09, 0.69, 0.054);
      box(crate, alloy, side * 0.32, 0.30, 0.42, 0.14, 0.08, 0.06);
    }
    box(crate, graphite, 0, 0.1, 0.42, 0.4, 0.17, 0.055);
    box(crate, lamp, 0, 0.10, 0.46, 0.15, 0.037, 0.022);
    batchStatic(crate, kit);
    return crate;
  }

  return function buildRoom(arrangement) {
    const room = group(scene);
    const floorSlab = box(room, floor, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.9, 16.7);
    floorSlab.receiveShadow = true;
    box(room, graphite, 0, 4.20, -9.8, ROOM_SIZE + 0.01, 9.8, 0.48);
    box(room, graphite, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, iron, 0, -0.22, 3.96, ROOM_SIZE, 0.28, 0.37);
    box(room, amber, 0, -0.025, 2.83, ROOM_SIZE - 0.1, 0.024, 0.037);
    box(room, steel, 0, 0.008, 2.33, ROOM_SIZE, 0.015, 0.049);
    box(room, ochre, 0, 0.01, -2.94, ROOM_SIZE, 0.016, 0.068);
    box(room, iron, 0, 8.83, -7.84, ROOM_SIZE, 0.43, 1.36);
    box(room, ochre, 0, 7.93, -8.91, ROOM_SIZE, 0.34, 0.35);
    box(room, graphite, 0, 1.1, -9.43, ROOM_SIZE, 1.8, 0.31);
    box(room, iron, 0, 2.46, -9.09, ROOM_SIZE, 0.28, 0.33);
    for (const x of [-6.3, -1.9, 2.5, 6.9]) {
      box(room, iron, x, 4.77, -9.4, 4.08, 3.99, 0.18);
      box(room, panel, x, 4.76, -9.27, 3.69, 3.52, 0.13);
      box(room, graphite, x, 4.57, -9.15, 3.46, 2.32, 0.10);
      for (let slat = 0; slat < 6; slat++) {
        box(room, iron, x, 3.61 + slat * 0.34, -9.06, 3.26, 0.14, 0.18).rotation.x = -0.26;
      }
      box(room, ochre, x - 2.08, 4.51, -8.81, 0.27, 8.47, 0.6);
      box(room, lamp, x - 2.09, 7.28, -8.48, 0.15, 0.42, 0.05);
    }
    for (const x of [-5.41, 0.0, 5.41]) {
      box(room, graphite, x, 8.68, -6.83, 2.48, 0.25, 0.74);
      box(room, lamp, x, 8.53, -6.78, 2.16, 0.06, 0.31);
      const stripe = mesh(room, safetyShape, safety, x, 0.025, 3.44);
      stripe.rotation.x = -Math.PI / 2;
    }
    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 ? graphite : iron, x, 0.006, -0.64, i % 5 ? 0.036 : 0.075, 0.012, 4.1);
      box(room, graphite, x + 0.42, 0.004, 2.51, 0.82, 0.018, 0.16);
    }
    mesh(room, signShape, sign, arrangement === 1 ? 3.09 : -0.5, 6.87, -8.20);

    const frame = group(room, -6.93, 0, -3.65);
    box(frame, graphite, 0, 4.09, 0, 0.68, 8.18, 0.58);
    box(frame, ochre, 0.044, 4.22, 0.35, 0.41, 7.76, 0.15);
    box(frame, lamp, 0.05, 6.94, 0.44, 0.08, 0.72, 0.06);
    box(frame, graphite, 0, 0.27, 0.38, 1.32, 0.54, 1.24);
    box(frame, alloy, 0, 0.16, 1, 1.04, 0.12, 0.045);

    const belt = group(room, 0.29, 0, -5.16);
    box(belt, iron, 0, 0.84, 0, 12.5, 0.26, 1.7);
    box(belt, ochre, 0, 1.01, 0.86, 12.64, 0.16, 0.15);
    box(belt, iron, 0, 1.00, -0.87, 12.64, 0.20, 0.15);
    box(belt, beltRidged, 0, 0.95, 0, 12.4, 0.23, 1.55);
    for (let slat = 0; slat < 26; slat++) {
      box(belt, slat % 3 ? graphite : panel, -6.0 + slat * 0.48, 1.07, 0, 0.417, 0.045, 1.55);
    }
    for (const x of [-5.4, -1.81, 1.79, 5.32]) {
      box(belt, graphite, x, 0.39, 0.38, 0.32, 0.79, 0.72);
      box(belt, graphite, x, 0.39, -0.52, 0.32, 0.79, 0.52);
      box(belt, steel, x, 0.6, 0.75, 0.72, 0.16, 0.2);
      box(belt, lamp, x, 0.98, 0.96, 0.24, 0.038, 0.048);
    }
    // Cover the conveyor's feed and return so parts emerge from machinery.
    for (const x of [-5, 5]) {
      box(belt, graphite, x, 1.50, 0.81, 1.91, 0.84, 0.14);
      box(belt, iron, x, 1.98, 0.12, 1.91, 0.18, 1.51);
      box(belt, ochre, x, 1.78, 0.90, 1.89, 0.12, 0.06);
    }

    const armX = [1.6, -2.7, 2.85, -4.63, 3.64, -2.4, 0, 3.8][arrangement];
    const arm = buildArm(room, armX, -6.72, arrangement === 1 ? 0.17 : -0.22);
    const extra = arrangement === 0 ? buildArm(room, -3.25, -6.85, 0.21)
      : arrangement === 6 ? buildArm(room, 4.2, -6.64, -0.34) : null;
    const hasConveyor = arrangement < 3 || arrangement === 5;
    const cargo = hasConveyor ? [-3.8, -0.45, 2.9].map(x => buildCrate(belt, x, 1.49, 0.03)) : [];
    if (!hasConveyor) belt.removeFromParent();
    if (arrangement === 1) {
      box(room, graphite, 3.35, 2.99, -7.83, 3.55, 1.37, 0.55);
      box(room, ochre, 3.35, 3.71, -7.81, 3.78, 0.34, 0.67);
      tube(room, steel, 3.35, 2.15, -7.76, 0.29, 1.24);
      mesh(room, gripperShape, graphite, 3.35, 1.52, -7.75);
    }
    if (arrangement === 2) {
      for (const x of [-4.15, -2.95]) {
        buildCrate(room, x, 0.42, -7.62);
        buildCrate(room, x, 1.25, -7.62);
        buildCrate(room, x, 2.08, -7.62);
      }
    }
    if (arrangement === 3) {
      for (const x of [-0.5, 4.15]) {
        box(room, iron, x, 1.88, -6.82, 3.40, 3.76, 1.14);
        box(room, graphite, x, 2.08, -6.21, 2.96, 3.01, 0.13);
        box(room, lamp, x, 3.27, -6.12, 2.61, 0.09, 0.05);
        buildCrate(room, x, 0.92, -5.77);
      }
    } else if (arrangement === 4) {
      box(room, ochre, -1.22, 5.53, -6.05, 10.68, 0.38, 0.73);
      for (const x of [-5.79, 2.86]) box(room, iron, x, 2.74, -6.24, 0.48, 5.49, 0.51);
      tube(room, steel, -2.4, 4.67, -6.02, 0.22, 1.36);
      mesh(room, gripperShape, graphite, -2.4, 3.88, -6.02);
      buildCrate(room, -2.4, 2.83, -6.02);
    } else if (arrangement === 5) {
      for (const x of [0.55, 3.66]) {
        box(room, ochre, x, 2.94, -7.72, 2.7, 2.12, 0.66);
        box(room, graphite, x, 2.92, -7.36, 2.29, 1.61, 0.14);
        for (const y of [2.49, 2.80, 3.11, 3.42]) box(room, lamp, x, y, -7.27, 1.51, 0.049, 0.041);
      }
    } else if (arrangement === 6) {
      tube(room, iron, -2.78, 0.24, -5.80, 2.55, 0.47);
      tube(room, amber, -2.78, 0.49, -5.80, 2.45, 0.055);
      buildCrate(room, -2.78, 0.91, -5.80);
    } else if (arrangement === 7) {
      for (const x of [-4.65, -2.74, -0.83]) {
        box(room, graphite, x, 2.12, -6.55, 1.73, 4.23, 1.37);
        for (const y of [0.49, 1.76, 3.04]) {
          box(room, ochre, x, y - 0.45, -5.87, 1.72, 0.11, 0.08);
          buildCrate(room, x, y, -5.87);
        }
      }
    }
    batchStatic(frame, kit);
    if (hasConveyor) batchStatic(belt, kit);
    batchStatic(room, kit);
    return {
      root: room,
      animate(time, reducedMotion, low) {
        arm.pose(time, reducedMotion);
        if (extra) {
          extra.root.visible = !low;
          if (!low) extra.pose(time, reducedMotion);
        }
        cargo.forEach((crate, i) => {
          crate.position.x = -4.65 + (i * 3.1 + (reducedMotion ? 0 : time * 0.7) + arrangement * 0.25) % 9.3;
        });
      },
    };
  };
}
