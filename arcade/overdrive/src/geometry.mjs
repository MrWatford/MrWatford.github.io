import * as T from '../lib/three.module.min.js';

export function sheet(rows, cols, point) {
  const position = [], uv = [], index = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      const a = i / rows, b = j / cols;
      position.push(...point(a, b));
      uv.push(b, a);
      if (i === rows || j === cols) continue;
      const k = i * (cols + 1) + j;
      index.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function tube(points, radius, material, detail = 5) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  return new T.Mesh(new T.TubeGeometry(curve, Math.max(7, points.length * 4), radius, detail, false), material);
}

export const metal = (color, roughness = .46, metalness = .55) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });

export function mergeMeshes(meshes) {
  const groups = new Map();
  for (const mesh of meshes) {
    mesh.updateMatrix();
    const group = groups.get(mesh.material) ?? [];
    group.push(mesh);
    groups.set(mesh.material, group);
  }
  return Array.from(groups, ([material, members]) => {
    if (members.length === 1) return members[0];
    const total = members.reduce((sum, mesh) => sum + (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count), 0);
    const position = new Float32Array(total * 3), normal = new Float32Array(total * 3), uv = new Float32Array(total * 2);
    const vec = new T.Vector3(), nmat = new T.Matrix3();
    let offset = 0;
    for (const mesh of members) {
      const g = mesh.geometry;
      const p = g.attributes.position, n = g.attributes.normal, tex = g.attributes.uv;
      const count = g.index?.count ?? p.count;
      nmat.getNormalMatrix(mesh.matrix);
      for (let j = 0; j < count; j++, offset++) {
        const i = g.index ? g.index.getX(j) : j;
        vec.fromBufferAttribute(p, i).applyMatrix4(mesh.matrix).toArray(position, offset * 3);
        if (n) vec.fromBufferAttribute(n, i).applyNormalMatrix(nmat).toArray(normal, offset * 3);
        if (tex) {
          uv[offset * 2] = tex.getX(i);
          uv[offset * 2 + 1] = tex.getY(i);
        }
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(position, 3));
    geometry.setAttribute('normal', new T.BufferAttribute(normal, 3));
    geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const merged = new T.Mesh(geometry, material);
    merged.castShadow = members.some(mesh => mesh.castShadow);
    merged.receiveShadow = members.some(mesh => mesh.receiveShadow);
    return merged;
  });
}
