import * as T from '../lib/three.module.min.js';

export function makeKit() {
  const resources = new Set();
  const box = new T.BoxGeometry();
  const sphere = new T.SphereGeometry(1, 20, 14);
  const cylinder = new T.CylinderGeometry(1, 1, 1, 24);
  [box, sphere, cylinder].forEach(item => resources.add(item));

  function mesh(parent, geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) {
    const item = new T.Mesh(geometry, material);
    item.position.set(x, y, z);
    item.scale.set(sx, sy, sz);
    parent.add(item);
    return item;
  }

  return {
    mesh,
    own(resource) { resources.add(resource); return resource; },
    group(parent, x = 0, y = 0, z = 0) {
      const item = new T.Group();
      item.position.set(x, y, z);
      parent.add(item);
      return item;
    },
    material(color, options = {}) {
      const value = new T.MeshStandardMaterial({ color, roughness: 0.57, metalness: 0.16, ...options });
      resources.add(value);
      return value;
    },
    unlit(color, options = {}) {
      const value = new T.MeshBasicMaterial({ color, ...options });
      resources.add(value);
      return value;
    },
    texture(width, height, paint) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      paint(canvas.getContext('2d'));
      const value = new T.CanvasTexture(canvas);
      value.colorSpace = T.SRGBColorSpace;
      value.anisotropy = 4;
      resources.add(value);
      return value;
    },
    box(parent, material, x, y, z, sx, sy, sz) {
      return mesh(parent, box, material, x, y, z, sx, sy, sz);
    },
    ellipsoid(parent, material, x, y, z, sx, sy, sz) {
      return mesh(parent, sphere, material, x, y, z, sx, sy, sz);
    },
    tube(parent, material, x, y, z, radius, height, depth = radius) {
      return mesh(parent, cylinder, material, x, y, z, radius, height, depth);
    },
    lathe(points, segments = 24) {
      const geometry = new T.LatheGeometry(points.map(([radius, height]) => new T.Vector2(radius, height)), segments);
      resources.add(geometry);
      return geometry;
    },
    bevel(width, height, depth, radius) {
      const shape = new T.Shape();
      const x = -width / 2;
      const y = -height / 2;
      shape.moveTo(x + radius, y);
      shape.lineTo(x + width - radius, y);
      shape.quadraticCurveTo(x + width, y, x + width, y + radius);
      shape.lineTo(x + width, y + height - radius);
      shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      shape.lineTo(x + radius, y + height);
      shape.quadraticCurveTo(x, y + height, x, y + height - radius);
      shape.lineTo(x, y + radius);
      shape.quadraticCurveTo(x, y, x + radius, y);
      const geometry = new T.ExtrudeGeometry(shape, {
        depth, bevelEnabled: true, bevelThickness: radius * 0.34,
        bevelSize: radius * 0.3, bevelSegments: 2, curveSegments: 4, steps: 1,
      });
      geometry.translate(0, 0, -depth / 2);
      resources.add(geometry);
      return geometry;
    },
    dispose() { resources.forEach(resource => resource.dispose()); },
  };
}

export function radialTexture(kit) {
  return kit.texture(64, 64, context => {
    const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, 'rgba(255,255,255,1)');
    glow.addColorStop(0.19, 'rgba(255,255,255,.62)');
    glow.addColorStop(0.49, 'rgba(255,255,255,.14)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, 64, 64);
  });
}

export function batchStatic(group, kit) {
  group.updateMatrixWorld(true);
  const batches = new Map();
  for (const mesh of [...group.children]) {
    if (!mesh.isMesh || mesh.material.transparent) continue;
    const key = [mesh.geometry.id, mesh.material.id, mesh.receiveShadow].join(':');
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(mesh);
  }
  for (const meshes of batches.values()) {
    if (meshes.length < 2) continue;
    const batch = kit.own(new T.InstancedMesh(meshes[0].geometry, meshes[0].material, meshes.length));
    meshes.forEach((mesh, index) => {
      batch.setMatrixAt(index, mesh.matrix);
      mesh.removeFromParent();
    });
    batch.receiveShadow = meshes[0].receiveShadow;
    batch.computeBoundingSphere();
    group.add(batch);
  }
}
