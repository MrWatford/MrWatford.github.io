import * as T from '../lib/three.module.min.js';

export function ringSurface(kit, profile, segments, sculpt = () => 0) {
  const positions = [];
  const uv = [];
  const indices = [];
  const step = segments + 1;
  for (let ring = 0; ring < profile.length; ring++) {
    const [y, width, depth, center = 0] = profile[ring];
    for (let side = 0; side <= segments; side++) {
      const angle = side / segments * Math.PI * 2;
      const x = Math.sin(angle) * width;
      const front = Math.cos(angle);
      positions.push(x, y, center + front * depth + sculpt(x, y, front, angle));
      uv.push(side / segments, 1 - ring / (profile.length - 1));
      if (ring < profile.length - 1 && side < segments) {
        const index = ring * step + side;
        indices.push(index, index + step, index + 1, index + 1, index + step, index + step + 1);
      }
    }
  }
  const geometry = kit.own(new T.BufferGeometry());
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normal = geometry.getAttribute('normal');
  const start = new T.Vector3(), end = new T.Vector3();
  for (let ring = 0; ring < profile.length; ring++) {
    const first = ring * step;
    start.fromBufferAttribute(normal, first).add(end.fromBufferAttribute(normal, first + segments)).normalize();
    normal.setXYZ(first, start.x, start.y, start.z);
    normal.setXYZ(first + segments, start.x, start.y, start.z);
  }
  return geometry;
}

export function makeClothLimb(kit, body, upper, lower, material, profile, name, blend) {
  const geometry = ringSurface(kit, profile.map(([y, w, d, z]) => [y + upper.position.y, w, d, z]), 20,
    (x, y, front, angle) => Math.cos(angle * 5 + y * 24) * front * 0.0024);
  const vertices = geometry.getAttribute('position');
  const indices = new Uint16Array(vertices.count * 4);
  const weights = new Float32Array(vertices.count * 4);
  const pivot = upper.position.y + lower.position.y;
  for (let vertex = 0; vertex < vertices.count; vertex++) {
    vertices.setX(vertex, vertices.getX(vertex) + upper.position.x);
    const weight = T.MathUtils.smoothstep(pivot - vertices.getY(vertex), -blend, blend);
    indices[vertex * 4 + 1] = 1;
    weights[vertex * 4] = 1 - weight;
    weights[vertex * 4 + 1] = weight;
  }
  geometry.setAttribute('skinIndex', new T.BufferAttribute(indices, 4));
  geometry.setAttribute('skinWeight', new T.BufferAttribute(weights, 4));
  const mesh = new T.SkinnedMesh(geometry, material);
  mesh.name = name;
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  body.add(mesh);
  body.updateWorldMatrix(true, true);
  mesh.bind(kit.own(new T.Skeleton([upper, lower])));
  return mesh;
}

export function fabricNormal(kit) {
  const size = 32;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 4;
      const thread = ((x >> 2) + (y >> 2)) % 2 ? 1 : -1;
      pixels[index] = 128 + Math.round(27 * Math.sin(x * Math.PI / 2) * thread);
      pixels[index + 1] = 128 + Math.round(27 * Math.sin(y * Math.PI / 2) * -thread);
      pixels[index + 2] = 252;
      pixels[index + 3] = 255;
    }
  }
  const weave = kit.own(new T.DataTexture(pixels, size, size));
  weave.wrapS = weave.wrapT = T.RepeatWrapping;
  weave.repeat.set(3, 3);
  weave.magFilter = T.LinearFilter;
  weave.minFilter = T.LinearMipmapLinearFilter;
  weave.generateMipmaps = true;
  weave.needsUpdate = true;
  return weave;
}
