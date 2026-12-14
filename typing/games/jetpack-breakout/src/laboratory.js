import * as T from '../lib/three.module.min.js';
import { seededRandom } from './random.js';
import { batchStatic } from './kit.js';
import { ROOM_SIZE } from './sectors.js';

export function createLaboratory(kit, scene, p) {
  const { box, tube, mesh, ellipsoid, group } = kit;
  const slab = kit.material(0x1b3242, { metalness: 0.28, roughness: 0.48 });
  const stripe = kit.material(0xd09239, { metalness: 0.31 });
  const grating = kit.material(0x152431, { roughness: 0.84 });
  const white = kit.material(0x7893a6, { roughness: 0.44, metalness: 0.46 });
  const trim = kit.material(0x294759, { metalness: 0.53 });
  const warm = kit.material(0xcc6d43, { emissive: 0xb7360f, emissiveIntensity: 0.64 });
  const glass = kit.material(0x397291, { emissive: 0x185a7c, emissiveIntensity: 0.25, roughness: 0.23, metalness: 0.42 });
  const signGeometry = kit.own(new T.PlaneGeometry(5.5, 1.375));
  const consoleGeometry = kit.bevel(1.86, 0.85, 0.29, 0.1);
  const ringGeometry = kit.own(new T.TorusGeometry(0.79, 0.04, 8, 36));
  const railGeometry = kit.bevel(0.53, 0.93, 0.24, 0.06);
  const signTexture = kit.texture(640, 160, ctx => {
    ctx.fillStyle = '#102437';
    ctx.fillRect(0, 0, 640, 160);
    ctx.strokeStyle = '#305c72';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 632, 152);
    ctx.strokeStyle = '#73ddf4';
    ctx.lineWidth = 8;
    ctx.beginPath();
    [[42, 48], [72, 106], [102, 48], [102, 106]].forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
    ctx.fillStyle = '#dff5ff';
    ctx.font = '900 52px system-ui';
    ctx.fillText('NEXUS', 130, 85);
    ctx.fillStyle = '#83bbd2';
    ctx.font = '600 21px monospace';
    ctx.fillText('01 / PROTOTYPE LABORATORY', 133, 121);
    ctx.fillStyle = '#f99c51';
    ctx.fillRect(600, 27, 12, 105);
  });
  const sign = kit.unlit(0xffffff, { map: signTexture });
  const screenTexture = kit.texture(256, 128, ctx => {
    ctx.fillStyle = '#09283b';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#174959';
    for (let x = 5; x < 256; x += 12) ctx.fillRect(x, 8, 1, 108);
    for (let y = 8; y < 120; y += 12) ctx.fillRect(5, y, 245, 1);
    ctx.fillStyle = '#b9ffff';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('OVERDRIVE / STATUS', 14, 29);
    ctx.strokeStyle = '#5eeaff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 14; x < 242; x += 3) {
      const center = 73 + 26 * Math.sin(x * 0.08) * Math.sin(x * 0.015);
      x === 14 ? ctx.moveTo(x, center) : ctx.lineTo(x, center);
    }
    ctx.stroke();
    ctx.fillStyle = '#e68b58';
    ctx.fillRect(15, 107, 83, 4);
  });
  const monitor = kit.unlit(0xc2f8ff, { map: screenTexture });
  const screen = kit.own(new T.PlaneGeometry(1.71, 0.73));
  const chamber = kit.own(new T.CylinderGeometry(0.95, 0.95, 2.44, 28, 1, true));
  const chamberMaterial = kit.unlit(0x47c1ef, { transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });
  const crystal = kit.own(new T.OctahedronGeometry(0.61));

  function containment(room, x, z, animated) {
    const pod = group(room, x, 0, z);
    tube(pod, p.ink, 0, 0.22, 0, 1.35, 0.43);
    tube(pod, white, 0, 0.55, 0, 1.22, 0.31);
    tube(pod, p.cyan, 0, 0.73, 0, 0.99, 0.048);
    tube(pod, p.ink, 0, 3.37, 0, 1.24, 0.29);
    tube(pod, p.cyan, 0, 3.22, 0, 0.99, 0.046);
    for (const side of [-1, 1]) {
      box(pod, trim, side * 1.02, 2.04, 0.13, 0.18, 2.82, 0.36);
      box(pod, p.cyan, side * 1.02, 2.04, 0.32, 0.055, 2.45, 0.051);
    }
    const core = group(pod, 0, 1.95, 0);
    mesh(pod, chamber, chamberMaterial, 0, 1.99, 0);
    mesh(core, crystal, p.cyan, 0, 0, 0, 0.76, 1.36, 0.75);
    const ring = mesh(core, ringGeometry, white, 0, 0, 0, 0.98, 0.98, 0.98);
    ring.rotation.x = 1.04;
    animated.push({ item: core, axis: 'y', rate: 0.54, initial: x * 0.25 });
    batchStatic(pod, kit);
  }

  function workbench(room, x, z, y = 0) {
    const desk = group(room, x, y, z);
    box(desk, p.ink, 0, 0.48, 0, 3.14, 0.92, 1.21);
    box(desk, white, 0, 0.99, 0, 3.24, 0.14, 1.36);
    box(desk, p.cyan, 0, 0.91, 0.63, 2.85, 0.033, 0.039);
    for (const offset of [-0.07, 0.1, 0.27]) box(desk, trim, -0.49, 0.42 + offset, 0.61, 1.79, 0.04, 0.04);
    const display = group(desk, 0, 1.55, -0.09);
    display.rotation.x = -0.13;
    mesh(display, consoleGeometry, p.ink, 0, 0, 0);
    mesh(display, screen, monitor, 0, 0, 0.184);
    box(desk, trim, 0, 1.12, 0, 0.2, 0.25, 0.25);
    for (let i = 0; i < 8; i++) {
      box(desk, i < 5 ? p.cyan : warm, (i - 3.5) * 0.17, 1.07, 0.43, 0.1, 0.025, 0.1);
    }
    batchStatic(desk, kit);
  }

  function testStand(room, x, z) {
    tube(room, p.ink, x, 0.20, z, 1.36, 0.40);
    tube(room, p.cyan, x, 0.42, z, 1.16, 0.06);
    box(room, trim, x, 1.93, z - 0.46, 0.36, 3.9, 0.35);
    box(room, white, x, 2.61, z - 0.16, 0.94, 1.12, 0.44);
    for (const side of [-1, 1]) {
      tube(room, p.silver, x + side * 0.64, 2.43, z, 0.26, 1.34);
      tube(room, warm, x + side * 0.64, 1.67, z, 0.20, 0.22);
    }
    box(room, p.cyan, x, 2.69, z + 0.09, 0.44, 0.18, 0.06);
  }

  return function makeRoom(index) {
    const animated = [];
    const detail = [];
    const random = seededRandom(9016 + index);
    const room = group(scene);
    box(room, slab, 0, -0.45, -4.25, ROOM_SIZE + 0.02, 0.9, 16.7).receiveShadow = true;
    box(room, p.ink, 0, -0.28, 3.97, ROOM_SIZE, 0.3, 0.35);
    box(room, trim, 0, -0.11, 4.08, ROOM_SIZE, 0.08, 0.14);
    box(room, white, 0, 0.008, 2.33, ROOM_SIZE, 0.016, 0.048);
    box(room, stripe, 0, 0.012, -2.94, ROOM_SIZE, 0.024, 0.062);
    box(room, glass, 0, -0.045, 1.21, ROOM_SIZE, 0.015, 0.065);
    box(room, p.ink, 0, -0.18, 2.83, ROOM_SIZE, 0.3, 0.45);
    box(room, p.cyan, 0, -0.028, 2.83, ROOM_SIZE - 0.14, 0.018, 0.036);
    box(room, p.ink, 0, 4.2, -9.8, ROOM_SIZE + 0.01, 9.8, 0.45);
    box(room, p.ink, 0, 9.38, -5.15, ROOM_SIZE + 0.01, 0.61, 8.9);
    box(room, trim, 0, 8.83, -7.45, ROOM_SIZE, 0.21, 2.93);
    box(room, trim, 0, 0.14, -8.85, ROOM_SIZE, 0.32, 1.64);
    box(room, p.cyan, 0, 0.35, -8.15, ROOM_SIZE - 0.1, 0.046, 0.09);
    for (const z of [-8.04, -6.2, -3.75]) {
      box(room, p.ink, 0, 8.88, z, ROOM_SIZE - 0.13, 0.16, 0.35);
      box(room, z === -6.2 ? p.whiteGlow : p.cyan, 0, 8.775, z, ROOM_SIZE - 0.68, 0.058, 0.11);
    }
    for (let column = -1; column <= 1; column++) {
      const x = column * 5;
      box(room, trim, x, 3.45, -9.51, 4.72, 6.5, 0.15);
      box(room, slab, x, 6.36, -9.25, 4.58, 1.1, 0.31);
      box(room, glass, x, 4.32, -9.06, 4.11, 2.39, 0.2);
      box(room, p.ink, x, 4.34, -8.92, 3.81, 2.05, 0.13);
      box(room, glass, x, 4.34, -8.83, 3.56, 1.83, 0.07);
      box(room, p.cyan, x, 5.3, -8.94, 3.73, 0.049, 0.049);
      box(room, trim, x, 4.34, -8.77, 0.13, 2.04, 0.15);
      box(room, trim, x - 2.43, 4.54, -8.94, 0.26, 8.47, 0.74);
      box(room, white, x - 2.43, 5.16, -8.48, 0.09, 5.73, 0.11);
      box(room, warm, x - 2.43, 1.05, -8.49, 0.09, 0.2, 0.08);

      if ((index + column) % 2 === 0) {
        const vent = group(room, x, 4.33, -8.71);
        const ring = mesh(vent, ringGeometry, trim, 0, 0, 0, 1.15, 1.15, 1.15);
        ring.rotation.z = random();
        const fan = group(vent);
        for (let blade = 0; blade < 5; blade++) {
          const pivot = group(fan);
          pivot.rotation.z = blade * Math.PI * 2 / 5;
          kit.mesh(pivot, railGeometry, slab, 0, 0.44, 0, 0.7, 0.9, 0.29).rotation.z = -0.32;
        }
        ellipsoid(vent, p.silver, 0, 0, 0.11, 0.21, 0.21, 0.12);
        animated.push({ item: fan, rate: 0.52 + random() * 1.3, initial: index });
        detail.push(vent);
      }
    }

    for (let i = 0; i < 15; i++) {
      const x = i - 7;
      box(room, i % 5 === 0 ? white : trim, x, 0.005, -0.75, i % 5 === 0 ? 0.044 : 0.021, 0.01, 3.97);
      box(room, grating, x + 0.45, 0.003, 3.33, 0.92, 0.015, 0.59);
      box(room, stripe, x + 0.34, 0.015, 3.58, 0.041, 0.022, 0.42).rotation.y = -0.35;
      box(room, grating, x, 0.009, -2.75, 0.7, 0.01, 0.07);
    }

    if (index !== 1) {
      mesh(room, signGeometry, sign, -0.6, 6.38, -8.99);
    }
    if (index === 0) {
      containment(room, 3.53, -6.16, animated);
      workbench(room, -4.35, -6.12);
    } else if (index === 1) {
      testStand(room, -2.83, -6.40);
      workbench(room, 3, -6.12);
    } else if (index === 2) {
      for (const x of [-4.2, 0, 4.2]) containment(room, x, -6.65, animated);
    } else if (index === 3) {
      box(room, trim, 0, 0.33, -6.22, 11.8, 0.65, 2.72);
      box(room, p.cyan, 0, 0.64, -4.85, 11.38, 0.047, 0.042);
      for (const x of [-3.75, 0, 3.75]) workbench(room, x, -6.4, 0.66);
    } else if (index === 4) {
      testStand(room, -3.56, -6.48);
      testStand(room, 0.19, -6.48);
      containment(room, 4.43, -6.92, animated);
    } else if (index === 5) {
      workbench(room, -4.52, -6.14);
      for (const x of [-1.40, 0.2, 1.8, 3.4, 5]) {
        box(room, trim, x, 2.35, -7.30, 1.48, 4.70, 0.93);
        box(room, glass, x, 3.16, -6.80, 1.23, 1.55, 0.07);
        box(room, p.cyan, x + 0.43, 2.27, -6.78, 0.054, 0.49, 0.045);
      }
    } else if (index === 6) {
      containment(room, -4.35, -6.80, animated);
      workbench(room, 0.16, -5.61);
      testStand(room, 4.42, -6.64);
    } else {
      workbench(room, -4.38, -6.41);
      workbench(room, 4.38, -6.41);
      const projection = mesh(room, screen, monitor, 0, 3.05, -7.20, 2.52, 2.84, 1);
      box(room, trim, 0, 3.05, -7.35, 4.56, 2.3, 0.22);
      projection.rotation.x = -0.04;
    }

    const frame = group(room, -6.92, 0, 0);
    box(frame, p.ink, 0, 4.09, -3.65, 0.68, 8.18, 0.57);
    box(frame, white, 0.07, 4.22, -3.3, 0.4, 7.76, 0.13);
    box(frame, p.cyan, 0.15, 5.47, -3.21, 0.074, 2.16, 0.07);
    box(frame, trim, 0, 8.66, -3.08, 0.7, 0.28, 2.13);
    box(frame, p.ink, 0, 0.27, -3.27, 1.32, 0.54, 1.24);
    box(frame, stripe, 0, 0.16, -2.645, 1.04, 0.12, 0.045);
    batchStatic(frame, kit);
    batchStatic(room, kit);
    return {
      root: room,
      animate(time, reducedMotion, low) {
        for (const { item, rate, initial, axis = 'z' } of animated) {
          item.rotation[axis] = initial + (reducedMotion || low ? 0 : time * rate);
        }
        detail.forEach(item => { item.visible = !low; });
      },
    };
  };
}
