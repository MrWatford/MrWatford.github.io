import * as T from '../lib/three.module.min.js';

export function createCrashEffects(kit, scene, texture) {
  const root = kit.group(scene);
  const fragment = kit.own(new T.DodecahedronGeometry(0.14));
  const slag = kit.material(0xb3c7ce, { metalness: 0.62, roughness: 0.33 });
  const shell = kit.material(0x354750, { metalness: 0.69 });
  const shards = Array.from({ length: 11 }, (_, index) => kit.mesh(root, fragment, index % 3 ? slag : shell, 0, 0, 0));
  const vapor = Array.from({ length: 9 }, () => {
    const material = kit.own(new T.SpriteMaterial({ map: texture, color: 0xd1e8ef, opacity: 0.36, transparent: true, depthWrite: false }));
    const sprite = new T.Sprite(material);
    root.add(sprite);
    return sprite;
  });
  const arcPoints = new Float32Array(24 * 3);
  const arcGeometry = kit.own(new T.BufferGeometry());
  arcGeometry.setAttribute('position', new T.BufferAttribute(arcPoints, 3));
  const line = kit.own(new T.LineBasicMaterial({ color: 0xa7eeff, transparent: true, depthWrite: false, toneMapped: false }));
  const arcs = new T.LineSegments(arcGeometry, line);
  arcs.frustumCulled = false;
  root.add(arcs);

  return (type, x, y, elapsed, reduced, low, steady) => {
    root.visible = Boolean(type) && elapsed > 0 && elapsed < 0.74;
    if (!root.visible) return;
    root.position.set(x, y + 0.68, 0.12);
    const t = reduced ? elapsed * 0.36 : elapsed;
    shards.forEach((mesh, index) => {
      mesh.visible = type === 'drone' && (!low || index < 6);
      if (!mesh.visible) return;
      const direction = index * 2.4;
      mesh.position.set(Math.cos(direction) * t * (2.7 + index * 0.14), Math.sin(direction) * t * 2.9 - t ** 2 * 3.4, t * 0.96);
      mesh.rotation.set(direction + t * 4, index * 1.1, t * 5);
      mesh.scale.setScalar(Math.max(0.1, 1.07 - elapsed * 1.0));
    });
    vapor.forEach((sprite, index) => {
      sprite.visible = (type === 'steam' || type === 'zapper') && (!low || index < 5);
      if (!sprite.visible) return;
      const plume = type === 'steam';
      sprite.position.set((index - 4) * 0.11 + t * (index - 4) * 0.48, t * (1.1 + index * 0.18) - 0.36, -0.14 + index * 0.065);
      sprite.material.color.setHex(plume ? 0xd1e8ef : 0x424e57);
      sprite.material.opacity = (plume ? 0.47 : 0.24) * (1 - elapsed / 0.74);
      sprite.scale.setScalar((plume ? 0.8 : 0.47) + t * (2.1 + index * 0.24));
    });
    arcs.visible = (type === 'zapper' || type === 'surge') && elapsed < 0.46;
    if (arcs.visible) {
      line.opacity = (steady ? 0.47 : 0.80) * (1 - elapsed / 0.46);
      const turn = steady ? 0 : Math.floor(t * 15) * 0.61;
      for (let arc = 0; arc < 4; arc++) {
        const angle = 1.57 * arc + turn;
        for (let segment = 0; segment < 3; segment++) {
          for (let endpoint = 0; endpoint < 2; endpoint++) {
            const point = segment + endpoint;
            const reach = point * (0.38 + elapsed * 0.53);
            const fork = angle + (point % 2 ? 0.32 : -0.12);
            const index = (arc * 6 + segment * 2 + endpoint) * 3;
            arcPoints[index] = Math.cos(fork) * reach;
            arcPoints[index + 1] = Math.sin(fork) * reach;
            arcPoints[index + 2] = 0.20;
          }
        }
      }
      arcGeometry.attributes.position.needsUpdate = true;
    }
  };
}
