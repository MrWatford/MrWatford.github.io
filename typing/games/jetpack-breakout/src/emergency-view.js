import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { createPilot } from './pilot.js';
import { EMERGENCY_PACK, ESCAPE_DURATION, ESCAPE_RING_COUNT, ESCAPE_SPEED } from './emergency-escape.js';

const SPAN = 14;
const CYAN = 0x94ffeb;
const AMBER = 0xffbe70;

export function createEmergencyView(kit, palette, texture) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x09151e);
  scene.fog = new T.Fog(0x09151e, 24, 52);
  scene.add(new T.HemisphereLight(0xb8e6ec, 0x865538, 2.3));
  const key = new T.DirectionalLight(0xffecbd, 2.0);
  key.position.set(0, 6, 9);
  const booster = new T.PointLight(0x7bffe3, 23, 7, 2);
  scene.add(key, booster);
  const camera = new T.OrthographicCamera(-10, 10, 5, -5, 0.2, 65);
  const pilot = createPilot(kit, scene, palette);
  const steel = kit.material(0x273746, { metalness: 0.54, roughness: 0.49 });
  const cladding = kit.material(0x152930, { metalness: 0.6 });
  const black = kit.material(0x101922);
  const copper = kit.material(0xc07537, { metalness: 0.52 });
  const pale = kit.unlit(0xffa955, { toneMapped: false });
  const green = kit.unlit(0x5dc8bd, { toneMapped: false });
  const signal = kit.unlit(CYAN, { toneMapped: false });
  const lamp = kit.own(new T.CylinderGeometry(0.11, 0.11, 0.12, 12));
  const modules = Array.from({ length: 5 }, () => {
    const frame = kit.group(scene);
    kit.box(frame, cladding, 0, 3.9, -5.55, SPAN - 0.02, 7.8, 0.7);
    kit.box(frame, steel, 0, -0.26, -1.65, SPAN - 0.02, 0.52, 8.4);
    kit.box(frame, black, 0, 8.05, -2.9, SPAN - 0.02, 0.34, 5.5);
    kit.box(frame, black, 0, 4.1, -5.05, SPAN - 1.35, 4.05, 0.52);
    kit.box(frame, cladding, 0, 4.1, -4.77, SPAN - 2.15, 3.65, 0.17);
    for (const y of [1.16, 6.92]) {
      kit.box(frame, steel, 0, y, -4.9, SPAN, 0.19, 0.36);
      kit.box(frame, copper, 0, y - 0.23, -4.9, SPAN, 0.08, 0.4);
    }
    for (const x of [-5.9, -1.95, 1.95, 5.9]) {
      kit.box(frame, steel, x, 4.1, -4.59, 0.24, 4.04, 0.3);
      kit.box(frame, copper, x, 4.1, -4.4, 0.10, 1.85, 0.07);
      kit.box(frame, green, x + 0.58, 6.1, -4.78, 0.73, 0.065, 0.035);
    }
    kit.box(frame, steel, -6.83, 4, -4.13, 0.36, 8.05, 0.95);
    kit.box(frame, black, -6.83, 7.5, -2.93, 0.36, 0.44, 3.12);
    kit.box(frame, pale, -6.83, 6.9, -3.64, 0.088, 1.22, 0.1);
    kit.mesh(frame, lamp, pale, -6.83, 0.11, 0.98);
    kit.box(frame, green, 0, 0.013, -1.65, SPAN - 0.46, 0.025, 0.046);
    for (let x = -5.3; x < 6; x += 0.85) {
      kit.box(frame, steel, x, 0.015, 1.2, 0.46, 0.025, 0.19).rotation.y = -0.49;
    }
    batchStatic(frame, kit);
    return frame;
  });

  const exit = kit.group(scene, ESCAPE_DURATION * ESCAPE_SPEED + 1.15, 0, -3.85);
  kit.box(exit, black, 0, 3.3, -0.23, 7.2, 6.6, 0.75);
  kit.box(exit, cladding, 0, 3.13, 0.17, 6.6, 6.13, 0.54);
  for (const side of [-1, 1]) {
    kit.box(exit, steel, side * 3.1, 3.1, 0.5, 0.35, 6.2, 0.74);
    kit.box(exit, signal, side * 2.75, 3.2, 0.78, 0.085, 5.5, 0.042);
  }
  const label = kit.texture(520, 108, ctx => {
    ctx.fillStyle = '#0b1820'; ctx.fillRect(0, 0, 520, 108);
    ctx.fillStyle = '#8dfce7'; ctx.fillRect(16, 26, 7, 56);
    ctx.font = '800 37px system-ui'; ctx.fillText('EMERGENCY EXIT', 42, 65);
  });
  kit.mesh(exit, kit.own(new T.PlaneGeometry(5.2, 1.08)), kit.unlit(0xffffff, { map: label }), 0, 6.68, 0.41);
  batchStatic(exit, kit);

  const core = kit.own(new T.TorusGeometry(1, 0.061, 10, 48));
  const casing = kit.own(new T.TorusGeometry(1.08, 0.057, 8, 48));
  const disc = kit.own(new T.CircleGeometry(1, 48));
  const rings = Array.from({ length: ESCAPE_RING_COUNT }, () => {
    const root = kit.group(scene);
    const material = kit.unlit(CYAN, { toneMapped: false });
    const fill = kit.unlit(CYAN, { transparent: true, opacity: 0.07, depthWrite: false, toneMapped: false });
    kit.mesh(root, casing, steel, 0, 0, -0.058);
    kit.mesh(root, core, material, 0, 0, 0);
    kit.mesh(root, disc, fill, 0, 0, -0.1);
    const glint = kit.own(new T.SpriteMaterial({ map: texture, color: CYAN, opacity: 0.19, transparent: true,
      depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    const glow = new T.Sprite(glint);
    glow.position.z = -0.17;
    glow.scale.set(3.4, 3.4, 1);
    root.add(glow);
    for (const sign of [-1, 1]) kit.box(root, material, 0, sign * 1.29, 0, 0.22, 0.055, 0.075);
    return { root, material, fill, glint };
  });

  return {
    draw(renderer, { round, alpha, aspect, thrust, outfit, reducedMotion, reducedFlashing, highContrast }) {
      const x = T.MathUtils.lerp(round.previousX, round.x, alpha);
      const y = T.MathUtils.lerp(round.previousY, round.y, alpha);
      const halfHeight = Math.max(5.05, 7.5 / aspect);
      const halfWidth = halfHeight * aspect;
      const center = x + halfWidth * 0.49;
      camera.left = -halfWidth; camera.right = halfWidth;
      camera.top = halfHeight; camera.bottom = -halfHeight;
      camera.position.set(center - 2.85, 5.64, 20);
      camera.lookAt(center, 3.95, 0);
      camera.updateProjectionMatrix();
      const bay = Math.floor(x / SPAN);
      modules.forEach((frame, index) => { frame.position.x = (bay + index - 1) * SPAN; });
      pilot.pose({ time: round.time, x, y, vy: round.vy, grounded: round.grounded, active: true,
        thrust, reducedMotion, reducedFlashing, outfit, jetpack: EMERGENCY_PACK });
      booster.position.set(x - 0.4, y + 0.48, 0.7);
      booster.intensity = thrust ? (reducedFlashing ? 10 : 29) : 4;
      rings.forEach(({ root, material, fill, glint }, index) => {
        const ring = round.rings[index];
        const distance = ring.x - x;
        root.visible = distance > -4.5 && distance < halfWidth * 1.65 + 2;
        if (!root.visible) return;
        root.position.set(ring.x, ring.y, -0.36);
        root.rotation.y = -0.55;
        root.scale.setScalar(ring.radius);
        const color = ring.result === 'hit' ? 0xd5ff97 : ring.result === 'miss' ? 0xdf795b : index >= 7 ? AMBER : CYAN;
        material.color.setHex(highContrast && !ring.result ? 0xffffff : color);
        fill.color.setHex(color);
        glint.color.setHex(color);
        fill.opacity = ring.result ? 0.14 : highContrast ? 0.12 : 0.045;
        glint.opacity = index === round.next ? 0.27 : 0.13;
      });
      renderer.render(scene, camera);
    },
    dispose() { pilot.dispose(); },
  };
}
