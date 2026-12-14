import * as T from '../lib/three.module.min.js';
import { createJetpackSlot } from './jetpack-model.js';
import { findOutfit } from './outfits.js';
import { createPilot } from './pilot.js';
import { seededRandom } from './random.js';
import { BREACH_TIME, BREACH_X } from './opening.js';

export function createOpeningView(kit, scene, palette, texture) {
  const root = kit.group(scene);
  const pedestal = kit.group(root, -4.78, 0, -0.82);
  const dark = palette.ink;
  const silver = palette.silver;
  const lamp = kit.unlit(0xfba15c, { toneMapped: false });
  const slate = kit.material(0x344a58, { metalness: 0.2, roughness: 0.84 });
  const concrete = kit.material(0x657581, { roughness: 0.92 });
  const glass = kit.unlit(0x79e8ff, { transparent: true, opacity: 0.11, depthWrite: false, side: T.DoubleSide });
  kit.tube(pedestal, dark, 0, 0.25, 0, 0.92, 0.50);
  kit.tube(pedestal, palette.cyan, 0, 0.51, 0, 0.78, 0.047);
  kit.tube(pedestal, dark, 0, 2.43, 0, 0.86, 0.20);
  const chamber = kit.mesh(pedestal, kit.own(new T.CylinderGeometry(0.81, 0.81, 1.83, 32, 1, true)), glass, 0, 1.46, 0);
  const display = kit.group(pedestal, 0, 1.48, 0);
  display.scale.setScalar(1.65);
  const pack = createJetpackSlot(display);
  const clamps = [-1, 1].map(side => {
    const rail = kit.group(pedestal, side * 0.78, 1.49, -0.13);
    kit.box(rail, silver, 0, 0, 0, 0.13, 1.9, 0.18);
    kit.box(rail, palette.cyan, -side * 0.013, 0, 0.1, 0.055, 1.48, 0.046);
    return rail;
  });

  const wall = kit.group(root, BREACH_X, 0, 0);
  for (const z of [-2.16, 1.47]) {
    kit.box(wall, dark, 0, 2.12, z, 0.64, 4.26, 0.21);
    kit.box(wall, silver, -0.34, 2.12, z, 0.057, 4.26, 0.25);
    kit.box(wall, lamp, -0.38, 3.62, z, 0.047, 0.53, 0.10);
  }
  kit.box(wall, dark, 0, 4.18, -0.32, 0.72, 0.24, 3.91);
  const random = seededRandom(1529);
  const chips = [];
  const panel = kit.own(new T.BoxGeometry());
  const rubble = kit.own(new T.IcosahedronGeometry(1, 0));
  const slabs = Array.from({ length: 24 }, (_, index) => {
    const y = Math.floor(index / 4) * 0.61 + 0.35;
    const z = (index % 4) * 0.86 - 1.64;
    const mesh = kit.mesh(root, panel, index % 5 === 0 ? silver : slate, BREACH_X, y, z, 0.35, 0.594, 0.844);
    const latch = kit.box(mesh, index % 2 ? dark : silver, -0.53, 0.24, 0, 0.075, 0.105, 0.81);
    latch.castShadow = false;
    return { mesh, y, z, vx: 2.0 + random() * 2.8, vy: 0.5 + random() * 3.4, vz: (z + 0.5) * (1.0 + random()) };
  });
  for (let index = 0; index < 30; index++) {
    const mesh = kit.mesh(root, rubble, index % 4 ? concrete : silver, BREACH_X, 2, 0);
    const size = 0.04 + random() * 0.11;
    mesh.scale.set(size * 1.2, size, size * 0.8);
    chips.push({ mesh, vx: 2.2 + random() * 5.2, vy: -1.7 + random() * 6.7, vz: (random() - 0.5) * 6 });
  }
  const dust = Array.from({ length: 7 }, (_, index) => {
    const material = kit.own(new T.SpriteMaterial({ color: 0x85949a, map: texture, transparent: true, depthWrite: false, opacity: 0 }));
    const sprite = new T.Sprite(material);
    sprite.position.set(BREACH_X, 1.8, -0.16);
    root.add(sprite);
    return { sprite, offset: index * 0.13 };
  });
  const workers = [-7.9, -3.7].map((x, index) => {
    const actors = kit.group(root, x, 0, -4.4 - index * 0.55);
    const staff = createPilot(kit, actors, palette);
    const desk = kit.group(root, x, 0, -3.29 - index * 0.55);
    kit.box(desk, dark, 0, 0.42, 0, 1.29, 0.83, 0.58);
    kit.box(desk, silver, 0, 0.86, 0, 1.49, 0.10, 0.72);
    kit.box(desk, palette.cyan, 0, 1.13, -0.11, 0.82, 0.39, 0.088);
    return staff;
  });
  const scientist = findOutfit('scientist');

  return {
    update(shot, jetpack, low) {
      root.visible = Boolean(shot);
      if (!shot) return;
      const { t, follow, alarm, equipped } = shot;
      const flight = Math.max(0, t - BREACH_TIME);
      const drift = Math.min(1, flight / 0.36) * flight * 0.43 + Math.max(0, flight - 0.65) * 0.58;
      const seal = Math.min(1, Math.max(0, t - 9.42) / 2.37);
      const release = Math.min(1, Math.max(0, t - 6.45) / 1.27);
      pedestal.visible = follow < 0.86;
      display.visible = !equipped;
      if (!equipped) {
        pack.select(jetpack);
        pack.pose(t, false, false);
        display.rotation.y = t * 0.38 - 0.7;
      }
      chamber.visible = release < 1;
      chamber.position.y = 1.46 + release * 0.84;
      glass.opacity = 0.13 * (1 - release);
      clamps.forEach((rail, index) => { rail.position.x = (index ? 1 : -1) * (0.78 + release * 0.23); });
      wall.visible = follow < 0.87;
      slabs.forEach(({ mesh, y, z, vx, vy, vz }, index) => {
        mesh.visible = flight < 1.75;
        const lift = (y - 1.88) * Math.min(flight, 1) * 1.4;
        mesh.position.set(BREACH_X + vx * drift, Math.max(0.02, y + lift + vy * drift - 4.8 * drift ** 2) + (1 - seal) * 4.3, z + vz * drift);
        mesh.rotation.set(drift * (index % 4 - 1.5), drift * 2.1, drift * (index % 3 - 1));
      });
      chips.forEach(({ mesh, vx, vy, vz }, index) => {
        mesh.visible = flight > 0 && flight < 1.38 && (!low || index < 12);
        mesh.position.set(BREACH_X + vx * drift, Math.max(0.10, 1.9 + vy * drift - 4.5 * drift ** 2), vz * drift);
        mesh.rotation.set(drift * 4.8, index + drift * 3.4, drift * 2.5);
      });
      dust.forEach(({ sprite, offset }, index) => {
        const age = flight - offset;
        sprite.visible = age > 0 && age < 1.25 && (!low || index < 4);
        sprite.position.set(BREACH_X + age * (1.7 + index * 0.24), 1.25 + index * 0.23 + age * 0.36, 0.22 + index * 0.11);
        sprite.scale.setScalar(1.15 + age * 2.4);
        sprite.material.opacity = Math.max(0, 0.23 * (1 - age / 1.25));
      });
      workers.forEach((staff, index) => {
        const retreat = Math.max(0, t - 9.4 - index * 0.27);
        staff.root.visible = retreat < 3.4;
        if (staff.root.visible) staff.pose({ time: t, x: -(index ? 0.9 : 1.5) * retreat, y: 0, vy: 0, grounded: true,
          active: retreat > 0, previewRotation: retreat ? -1.45 : 0.54, outfit: scientist, showJetpack: false,
          cinematicIdle: !retreat,
          reach: !alarm ? 0.13 + Math.sin(t * 3.5 + index) * 0.10 : 0 });
      });
    },
    dispose() { pack.dispose(); workers.forEach(staff => staff.dispose()); },
  };
}
