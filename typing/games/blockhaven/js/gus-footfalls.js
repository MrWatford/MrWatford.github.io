import * as THREE from "../lib/three.module.min.js";

const DUST_COLOR = { stone: 0xb7a598, earth: 0xb3976e, wood: 0xb4967e, metal: 0xb2c3c8 };
const DUST_TIME = 0.32;

export function createGusFootfalls(scene, cube, sound, fastGraphics) {
  const count = fastGraphics ? 3 : 7;
  const stamp = new THREE.Object3D();
  const puffs = Array.from({ length: 3 }, (_, i) => {
    const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false });
    const mesh = new THREE.InstancedMesh(cube, material, count);
    mesh.name = `Gus footfall dust ${i + 1}`;
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, elapsed: 0 };
  });
  let next = 0;

  function draw({ mesh, elapsed }) {
    const progress = elapsed / DUST_TIME;
    mesh.material.opacity = 0.78 * (1 - progress);
    for (let i = 0; i < count; i++) {
      const angle = i * (2 * Math.PI / count) + 0.4;
      const spread = (0.17 + 0.47 * progress) * (i % 2 ? 1 : 0.68);
      const size = (0.068 + i % 3 * 0.022) * (1 - progress * 0.74);
      stamp.position.set(Math.cos(angle) * spread, 0.035 + Math.sin(progress * Math.PI) * (0.10 + i % 3 * 0.044),
        Math.sin(angle) * spread);
      stamp.rotation.set(0, angle, progress * 0.76);
      stamp.scale.set(size, size * 0.71, size);
      stamp.updateMatrix();
      mesh.setMatrixAt(i, stamp.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  return {
    land(position, floorY, surface, reducedMotion) {
      sound(`step-${surface}`);
      if (reducedMotion) return;
      const puff = puffs[next];
      next = (next + 1) % puffs.length;
      puff.mesh.position.set(position.x, floorY, position.z);
      puff.mesh.material.color.setHex(DUST_COLOR[surface]);
      puff.mesh.visible = true;
      puff.elapsed = 0;
      draw(puff);
    },
    update(dt, reducedMotion) {
      for (const puff of puffs) {
        if (!puff.mesh.visible) continue;
        puff.elapsed += dt;
        puff.mesh.visible = !reducedMotion && puff.elapsed < DUST_TIME;
        if (puff.mesh.visible) draw(puff);
      }
    },
    reset() {
      for (const puff of puffs) puff.mesh.visible = false;
      next = 0;
    }
  };
}
