import * as T from '../lib/three.module.min.js';
import { batchStatic } from './kit.js';
import { EJECTION_TIME } from './vehicles.js';

export function createAlienPrototype(kit, scene, glowTexture) {
  const { box, ellipsoid, group, mesh, tube } = kit;
  const titanium = kit.material(0x9cafba, { metalness: 0.62, roughness: 0.33 });
  const graphite = kit.material(0x1d2f36, { metalness: 0.58, roughness: 0.42 });
  const jade = kit.material(0x337b69, { metalness: 0.38, roughness: 0.29, emissive: 0x064536, emissiveIntensity: 0.31 });
  const mint = kit.unlit(0xa6ffd0);
  const lime = kit.unlit(0x47ffaa);
  const cockpitGlass = kit.material(0x83d9cb, {
    transparent: true, opacity: 0.30, depthWrite: false, roughness: 0.13, metalness: 0.28,
    emissive: 0x0b5646, emissiveIntensity: 0.35,
  });
  const root = group(scene);
  root.visible = false;
  const hull = group(root);
  const fuselage = kit.lathe([[0, 0.19], [0.38, 0.19], [0.66, 0.27], [0.93, 0.37], [1.13, 0.43],
    [1.26, 0.53], [1.23, 0.64], [0.94, 0.77], [0.66, 0.87], [0.53, 0.91], [0, 0.91]], 40);
  mesh(hull, fuselage, titanium, 0, 0, 0);
  tube(hull, graphite, 0, 0.31, 0, 0.65, 0.13);
  tube(hull, jade, 0, 0.24, 0, 0.48, 0.075);
  tube(hull, lime, 0, 0.197, 0, 0.355, 0.038);
  tube(hull, graphite, 0, 0.176, 0, 0.24, 0.048);
  tube(hull, mint, 0, 0.142, 0, 0.152, 0.028);

  function horizontalRing(parent, radius, wire, material, y) {
    const ring = kit.own(new T.TorusGeometry(radius, wire, 8, 48));
    mesh(parent, ring, material, 0, y, 0).rotation.x = Math.PI / 2;
  }

  const outerRing = group(root, 0, 0.55, 0);
  horizontalRing(outerRing, 1.215, 0.055, jade, 0);
  horizontalRing(outerRing, 1.265, 0.024, lime, 0.033);
  const bottomRing = group(root, 0, 0.35, 0);
  horizontalRing(bottomRing, 0.86, 0.040, graphite, 0);
  horizontalRing(bottomRing, 0.88, 0.022, mint, -0.018);
  for (let index = 0; index < 12; index++) {
    const holder = group(outerRing);
    holder.rotation.y = index / 12 * Math.PI * 2;
    box(holder, graphite, 1.248, 0.005, 0, 0.117, 0.15, 0.18);
    box(holder, index % 3 === 0 ? mint : jade, 1.309, 0.028, 0, 0.023, 0.069, 0.133);
    box(holder, titanium, 1.142, 0.124, 0, 0.28, 0.048, 0.107).rotation.z = -0.15;
    const rotor = group(bottomRing);
    rotor.rotation.y = (index + 0.5) / 12 * Math.PI * 2;
    box(rotor, index % 2 === 0 ? titanium : jade, 0.875, -0.019, 0, 0.16, 0.085, 0.16);
  }

  const cabin = group(root);
  const canopy = kit.lathe([[0.55, 0], [0.54, 0.12], [0.46, 0.28], [0.33, 0.43], [0.19, 0.51], [0, 0.55]], 32);
  mesh(cabin, canopy, cockpitGlass, 0, 0.89, 0);
  horizontalRing(cabin, 0.551, 0.047, graphite, 0.89);
  horizontalRing(cabin, 0.49, 0.021, mint, 1.10);
  tube(cabin, titanium, 0, 1.435, 0, 0.133, 0.045);
  tube(cabin, mint, 0, 1.46, 0, 0.085, 0.021);
  for (let index = 0; index < 6; index++) {
    const wedge = group(cabin);
    wedge.rotation.y = index / 6 * Math.PI * 2;
    box(wedge, graphite, 0.455, 1.17, 0, 0.045, 0.29, 0.069).rotation.z = 0.52;
    box(wedge, jade, 0.343, 1.34, 0, 0.042, 0.155, 0.065).rotation.z = 0.97;
  }

  const field = group(root, 0, 0.18, 0);
  ellipsoid(field, lime, 0, -0.07, 0, 0.22, 0.12, 0.22);
  ellipsoid(field, mint, 0, -0.039, 0, 0.13, 0.096, 0.13);
  const glow = new T.Sprite(kit.own(new T.SpriteMaterial({
    map: glowTexture, color: 0x49ffab, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.57,
  })));
  glow.scale.set(1.85, 0.98, 1);
  glow.position.set(0, -0.16, 0.079);
  field.add(glow);
  for (const part of [hull, outerRing, bottomRing, cabin]) batchStatic(part, kit);

  return {
    root,
    pose({ x, y, vy, time, thrust, mount, wreckAge, preview, rotation, reducedMotion, reducedFlashing }) {
      const wrecked = wreckAge !== undefined;
      const age = wrecked ? Math.min(1, wreckAge / EJECTION_TIME) : 0;
      const deploy = 1 - mount;
      const pulse = reducedMotion || reducedFlashing || preview ? 0 : Math.sin(time * 17.6);
      const pitch = preview ? 0.07 : T.MathUtils.clamp(vy * 0.027, -0.16, 0.16);
      root.scale.setScalar((0.61 + 0.39 * mount) * (1 - 0.59 * age) * (preview ? 2.36 : 1));
      root.position.set(x - 1.43 * age, Math.max(0, y - 2.31 * age ** 2) + (preview ? 0.45 : 0), 0);
      root.rotation.set(preview ? 0.20 : 0, preview ? rotation : 0.14 + 2.0 * age,
        pitch + (reducedMotion ? 0 : 1.65 * age));
      outerRing.position.y = 0.55 + deploy * 0.24 + age * 0.72;
      outerRing.rotation.y = reducedMotion ? 0.18 : preview ? 0.18 + time * 0.55 : time * 1.84;
      outerRing.rotation.x = age * 1.47;
      bottomRing.position.y = 0.35 - deploy * 0.16 - age * 0.26;
      bottomRing.rotation.y = reducedMotion ? -0.22 : preview ? -0.22 - time * 0.68 : -time * 2.21;
      bottomRing.rotation.z = age * -2.28;
      cabin.position.set(deploy * -0.22 + age * 0.61, deploy * 0.20 + age * 0.41, 0);
      cabin.rotation.z = (deploy + age) * -0.38;
      field.visible = !wrecked;
      field.scale.set(1 + 0.04 * pulse, (thrust ? 1.14 : 0.67) + 0.08 * pulse, 1 + 0.04 * pulse);
      glow.material.opacity = (thrust ? 0.62 : 0.40) + 0.07 * pulse;
    },
  };
}
