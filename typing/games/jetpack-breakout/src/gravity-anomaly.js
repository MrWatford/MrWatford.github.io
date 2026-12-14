import * as T from '../lib/three.module.min.js';
import { GRAVITY_CORE_RADIUS, GRAVITY_FIELD_HALF_WIDTH } from './hazards.js';

export function createGravityFactory(kit, palette, glowMap) {
  const crystal = kit.own(new T.IcosahedronGeometry(GRAVITY_CORE_RADIUS, 1));
  const ring = kit.own(new T.TorusGeometry(0.88, 0.046, 7, 36));
  const cyan = kit.unlit(0x84f5ff);
  const amber = kit.unlit(0xffc471);
  const pearl = kit.unlit(0xe8f4ff);
  const hull = kit.material(0x39324e, { metalness: 0.50, roughness: 0.41 });
  const projectorCap = kit.bevel(0.65, 0.25, 0.88, 0.082);
  const waves = 5, segments = 23;
  const width = GRAVITY_FIELD_HALF_WIDTH * 2;

  return function build(parent) {
    const root = kit.group(parent);
    const core = kit.group(root);
    const heart = kit.mesh(core, crystal, pearl, 0, 0, 0);
    const retainer = kit.mesh(core, ring, hull, 0, 0, -0.084);
    retainer.rotation.y = 0.68;
    const spin = kit.mesh(core, ring, cyan, 0, 0, 0.092, 0.83, 0.83, 0.83);
    const haloStyle = kit.own(new T.SpriteMaterial({
      map: glowMap, color: 0x75b8ff, opacity: 0.55, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    }));
    const halo = new T.Sprite(haloStyle);
    halo.position.z = -0.16;
    halo.scale.setScalar(2.39);
    core.add(halo);

    const guides = [-1, 1].map(side => {
      const projector = kit.group(root, side * GRAVITY_FIELD_HALF_WIDTH, 0, 0);
      kit.mesh(projector, projectorCap, palette.ink, 0, 0.10, 0);
      kit.mesh(projector, projectorCap, hull, 0, 0.23, 0, 0.82, 0.40, 0.84);
      return kit.box(projector, cyan, 0, 0.26, 0.32, 0.43, 0.065, 0.035);
    });
    const floorTrail = kit.box(root, cyan, 0, 0.043, -0.55, width, 0.045, 0.038);
    const positions = new Float32Array(waves * segments * 6);
    const geometry = kit.own(new T.BufferGeometry());
    const vertices = new T.BufferAttribute(positions, 3).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position', vertices);
    const currentMat = kit.own(new T.LineBasicMaterial({ color: 0x8fcaff, transparent: true, opacity: 0.23, depthWrite: false }));
    const current = new T.LineSegments(geometry, currentMat);
    current.frustumCulled = false;
    root.add(current);

    return {
      root,
      update(gate, time, options) {
        root.position.x = gate.x;
        core.position.y = gate.y;
        const heavy = gate.gravity > 1;
        const color = heavy ? amber : cyan;
        guides.forEach(guide => { guide.material = color; });
        floorTrail.material = color;
        spin.material = color;
        haloStyle.color.copy(color.color);
        currentMat.color.copy(color.color);
        currentMat.opacity = options.highContrast ? 0.36 : 0.23;
        const phase = options.reducedMotion ? 0.9 : time;
        spin.rotation.set(phase * 0.68, 0.29 + phase * 0.41, phase * -0.49);
        heart.rotation.set(phase * 0.43, phase * 0.81, phase * 0.19);
        let offset = 0;
        for (let wave = 0; wave < waves; wave++) {
          for (let segment = 0; segment < segments; segment++) {
            for (let end = 0; end < 2; end++) {
              const t = (segment + end) / segments;
              const x = -GRAVITY_FIELD_HALF_WIDTH + width * t;
              const dip = Math.sin(t * Math.PI);
              positions[offset++] = x;
              positions[offset++] = 0.52 + wave * 1.73 + dip * (0.33 * Math.sin(t * 14 + phase * 1.46 + wave * 0.88)
                + (heavy ? -0.34 : 0.34));
              positions[offset++] = -0.65 - 0.30 * Math.cos(t * 12 + wave);
            }
          }
        }
        vertices.needsUpdate = true;
      },
    };
  };
}
