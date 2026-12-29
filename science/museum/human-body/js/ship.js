// The tiny ship, seen from outside and from the pilot's seat. Shared by every trip. (The Bloodstream Ride has its own copy.)
import { THREE as T } from './stage.js?v=5';

/** The ship from outside. Its nose points down -z. */
export function buildShip() {
  const ship = new T.Group(), beams = [];
  const hull = new T.MeshStandardMaterial({ color: 0xeef3f2, roughness: .28, metalness: .25 });
  const trim = new T.MeshStandardMaterial({ color: 0x1b8f83, roughness: .35, metalness: .3 });
  const dark = new T.MeshStandardMaterial({ color: 0x24343a, roughness: .4, metalness: .6 });
  const glass = new T.MeshPhysicalMaterial({ color: 0xffe2a8, emissive: 0xffb64a, emissiveIntensity: .75, roughness: .08, transparent: true, opacity: .82 });
  const lit = (c) => new T.MeshBasicMaterial({ color: c });
  const add = (g, m, x, y, z, f) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (f) f(o); ship.add(o); return o; };
  add(new T.CapsuleGeometry(2.1, 4.6, 12, 28), hull, 0, 0, 0, o => { o.rotation.x = Math.PI / 2; });
  add(new T.TorusGeometry(2.14, .22, 10, 36), trim, 0, 0, -1.1);
  add(new T.TorusGeometry(2.14, .22, 10, 36), trim, 0, 0, 1.7);
  add(new T.SphereGeometry(1.5, 28, 18), glass, 0, 1.45, -.5, o => o.scale.set(1, .8, 1.5));
  for (const s of [-1, 1]) {
    add(new T.CapsuleGeometry(.62, 3, 8, 16), trim, s * 2.75, -.7, .9, o => { o.rotation.x = Math.PI / 2; });
    add(new T.CylinderGeometry(.5, .66, .5, 18), dark, s * 2.75, -.7, 3, o => { o.rotation.x = Math.PI / 2; });
    add(new T.CircleGeometry(.42, 18), lit(0x9ffcff), s * 2.75, -.7, 3.27);
    add(new T.BoxGeometry(1.3, .2, 1.5), hull, s * 2.1, -.4, 1);
    for (const z of [-.8, 1.2]) add(new T.CylinderGeometry(.46, .46, .2, 20), lit(0xffdf9c), s * 2.02, .15, z, o => { o.rotation.z = Math.PI / 2; });
    add(new T.SphereGeometry(.36, 14, 10), lit(0xffffff), s * .95, -.55, -4.15);
  }
  add(new T.BoxGeometry(.24, 2, 1.7), trim, 0, 1.7, 3, o => { o.rotation.x = .35; });
  add(new T.TorusGeometry(1.1, .2, 8, 24), dark, 0, 0, 4.5);
  // headlight beams
  const c = document.createElement('canvas'); c.width = 4; c.height = 128;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgb(255,236,205)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128);
  const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: .1, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
  for (const s of [-1, 1]) { const q = new T.CylinderGeometry(.3, 6.5, 44, 24, 1, true); q.translate(0, -22, 0); q.rotateX(Math.PI / 2); const o = new T.Mesh(q, m); o.position.set(s * .95, -.55, -4.2); o.rotation.y = s * -.05; o.renderOrder = 6; ship.add(o); beams.push(o); }
  return { ship, beams };
}

/** The cockpit window frame, a real 3D frame around the camera, tinted by the light outside. */
export class Cab {
  constructor() { this.group = new T.Group(); this.mats = []; this.trim = null; this.bulbs = []; }
  bake(g, hex) { g.computeVertexNormals(); const N = g.attributes.normal, c = new Float32Array(N.count * 3), k = new T.Color(hex); for (let i = 0; i < N.count; i++) { const l = .34 + .5 * Math.max(0, N.getY(i)) + .3 * Math.max(0, N.getZ(i)); c[i * 3] = k.r * l; c[i * 3 + 1] = k.g * l; c[i * 3 + 2] = k.b * l; } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; }
  mat() { const m = new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }); this.mats.push(m); return m; }
  build(w, h) {
    this.dispose(); const Z = 3, hh = Math.tan(35 * Math.PI / 180) * Z, ww = hh * w / h, tall = w < h, x = ww * 1.02, y1 = hh * (tall ? .73 : .78), y0 = -hh * (tall ? .84 : .98), r = Math.min(.55, x * .4);
    const rr = (s, x, y0, y1, r) => { s.moveTo(-x + r, y0); s.lineTo(x - r, y0); s.quadraticCurveTo(x, y0, x, y0 + r); s.lineTo(x, y1 - r); s.quadraticCurveTo(x, y1, x - r, y1); s.lineTo(-x + r, y1); s.quadraticCurveTo(-x, y1, -x, y1 - r); s.lineTo(-x, y0 + r); s.quadraticCurveTo(-x, y0, -x + r, y0); return s; };
    const outer = new T.Shape(), W = ww * 2.4, H = hh * 2.6; outer.moveTo(-W, -H); outer.lineTo(W, -H); outer.lineTo(W, H); outer.lineTo(-W, H); outer.lineTo(-W, -H); outer.holes.push(rr(new T.Path(), x, y0, y1, r));
    const g = new T.ExtrudeGeometry(outer, { depth: .1, bevelEnabled: true, bevelSize: .09, bevelThickness: .12, bevelSegments: 4, curveSegments: 16 }); g.translate(0, 0, -Z - .1);
    const f = new T.Mesh(this.bake(g, 0x24413f), this.mat()); f.renderOrder = 30; this.group.add(f);
    const pts = rr(new T.Path(), x - .11, y0 + .1, y1 - .11, r).getPoints(18).map(p => new T.Vector3(p.x, p.y, -Z + .15));
    const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true, 'centripetal'), 180, .013, 6, true), new T.MeshBasicMaterial({ color: 0x8ff5e4, fog: false })); tb.renderOrder = 31; this.group.add(tb); this.trim = tb.material;
    for (const s of [-1, 1]) {
      if (!tall) { const p = new T.Mesh(this.bake(new T.CylinderGeometry(.028, .042, (y1 - y0) * 1.05, 12), 0x35605b), this.mat()); p.position.set(s * x * .52, (y0 + y1) / 2, -Z - .05); p.rotation.z = s * .22; p.renderOrder = 30; this.group.add(p); }
      for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.SphereGeometry(.017, 8, 6), new T.MeshBasicMaterial({ color: [0x8ff5e4, 0xffd27a, 0xff8a70][i % 3], fog: false })); b.position.set(s * (x - .075), y0 + (y1 - y0) * (i + 1) / 10, -Z + .16); b.renderOrder = 32; b.userData.i = i + (s > 0 ? 4 : 0); this.group.add(b); this.bulbs.push(b); }
    }
  }
  tint(color, t) { this.mats.forEach(m => m.color.copy(color)); if (this.trim) this.trim.color.set(0x8ff5e4).multiplyScalar(.9); this.bulbs.forEach(b => { b.visible = Math.sin(t * 2.2 + b.userData.i * 1.9) > -.35; }); }
  dispose() { this.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); this.group.clear(); this.mats.length = 0; this.bulbs.length = 0; }
}
