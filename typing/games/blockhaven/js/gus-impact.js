import * as THREE from "../lib/three.module.min.js";

const CONTACT = {
  block: { color: 0xafdcff, label: "Guarded", cue: "punch-blocked", priority: 1 },
  hit: { color: 0xffc188, label: "Hit landed", cue: "punch-impact", priority: 2 },
  open: { color: 0x9effd9, label: "Guard opened", cue: "guard-break", priority: 3 }
};
const SPARK_LIFETIME = 0.29;

export function createGusImpact(scene, cube, status, sound, fastGraphics) {
  const count = fastGraphics ? 4 : 10;
  const stamp = new THREE.Object3D();
  const bursts = Array.from({ length: 4 }, (_, index) => {
    const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
    const mesh = new THREE.InstancedMesh(cube, material, count);
    mesh.name = `Gus contact sparks ${index + 1}`;
    mesh.visible = false;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { mesh, elapsed: 0, block: false };
  });
  let cursor = 0;
  let captionTime = 0;

  function draw({ mesh, elapsed, block }, still) {
    const progress = elapsed / SPARK_LIFETIME;
    mesh.material.opacity = 1 - progress;
    mesh.count = still ? 1 : count;
    for (let i = 0; i < mesh.count; i++) {
      const angle = i * 2.39996;
      const distance = still ? 0 : (0.12 + progress * 0.53) * (0.75 + (i % 4) * 0.16);
      stamp.position.set(Math.cos(angle) * distance, still ? 0 : Math.sin(angle) * distance + progress * 0.22,
        (i % 3 - 1) * distance * 0.42);
      stamp.rotation.set(0, 0, still ? Math.PI / 4 : angle);
      const width = still ? 0.17 : 0.11 * (1 - progress * 0.57);
      stamp.scale.set(still || block ? width : width * 1.85, width, width * 0.7);
      stamp.updateMatrix();
      mesh.setMatrixAt(i, stamp.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  function strike(contacts, player, slam, still) {
    let strongest;
    for (const { kind, position } of contacts) {
      const cue = CONTACT[kind];
      const burst = bursts[cursor];
      cursor = (cursor + 1) % bursts.length;
      const dx = player.x - position.x, dz = player.z - position.z;
      const distance = Math.max(0.001, Math.hypot(dx, dz));
      const offset = Math.min(0.48, distance * 0.32);
      burst.mesh.position.set(position.x + offset * dx / distance, position.y + 1.57,
        position.z + offset * dz / distance);
      burst.mesh.rotation.y = Math.atan2(dx, dz);
      burst.mesh.material.color.setHex(cue.color);
      burst.mesh.visible = true;
      burst.elapsed = 0;
      burst.block = kind === "block";
      draw(burst, still);
      if (!strongest || cue.priority > strongest.priority) strongest = cue;
    }
    if (slam) sound("slam-impact");
    if (!strongest) {
      captionTime = 0;
      status.hidden = true;
      return;
    }
    if (!slam || strongest !== CONTACT.hit) sound(strongest.cue);
    status.textContent = strongest.label;
    status.dataset.kind = strongest === CONTACT.block ? "block" : strongest === CONTACT.open ? "open" : "hit";
    status.hidden = false;
    captionTime = 0.64;
  }

  return {
    strike,
    update(dt, still) {
      for (const burst of bursts) {
        if (!burst.mesh.visible) continue;
        burst.elapsed += dt;
        burst.mesh.visible = burst.elapsed < SPARK_LIFETIME;
        if (burst.mesh.visible) draw(burst, still);
      }
      if (captionTime > 0) {
        captionTime = Math.max(0, captionTime - dt);
        status.hidden = captionTime === 0;
      }
    },
    reset() {
      for (const { mesh } of bursts) mesh.visible = false;
      cursor = captionTime = 0;
      status.hidden = true;
      status.textContent = "";
    }
  };
}
