// Shared by the three bone labs: takes real bones and muscles out of the 3D body so they can be moved.
import { THREE as T, natural } from './stage.js?v=5';
import { loadPack } from './pack.js?v=5';
export { T };
export const ARM = ['upper-arm', 'radius', 'ulna', 'wrist', 'hand'], HEAD = ['skull', 'jaw', 'teeth'];
export async function rig(A, files, view) {
  const S = A.stage, G = new T.Group(), made = [], packs = Object.fromEntries(await Promise.all(files.map(async f => [f, await loadPack(`assets/${f}.bin?v=2`)])));
  const geo = (f, test) => { const p = packs[f], pos = [], ix = []; for (const q of p.parts) { if (!test(q)) continue; const o = pos.length / 3 - q.v0; for (let i = q.v0 * 3; i < (q.v0 + q.vn) * 3; i++) pos.push(p.position[i]); for (let i = q.t0; i < q.t0 + q.tn; i++) ix.push(p.index[i] + o); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingBox(); return g; };
  /** The middle of the points that pass a test. Used to find where a joint turns. */
  const mid = (g, test) => { const a = g.attributes.position, v = new T.Vector3(), q = new T.Vector3(); let n = 0; for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i); if (test(q)) { v.add(q); n++; } } return v.multiplyScalar(1 / Math.max(1, n)); };
  const bone = (o = {}) => natural(new T.MeshStandardMaterial({ color: 0xe9ddc0, roughness: .5, envMapIntensity: .75, side: T.DoubleSide, ...o }), [.05, .035, .05], .1, { key: 'rig' });
  /** Adds a mesh that turns around "pivot". */
  const add = (g, m, pivot = new T.Vector3(), to = G) => { const h = new T.Group(), q = new T.Mesh(g, m); q.frustumCulled = false; q.position.copy(pivot).negate(); h.position.copy(pivot); h.add(q); h.mesh = q; to.add(h); made.push(q); return h; };
  S.scene.add(G); S.body.visible = false; S.useView(view(S.w < 640)); 
  return { S, G, geo, mid, bone, add, view: (v) => S.useView(v), leave() { S.setOffset(0, 0); S.extra = null; S.useView(null); made.forEach(m => { m.geometry.dispose(); if (m.material !== S.figure.m) m.material.dispose(); }); S.scene.remove(G); S.body.visible = true; S.dirty = true; } };
}
/** The bar at the bottom of a bone lab. */
export function dash(A, title, middle = '') {
  const { ui, el, $, live } = A, b = el('we-bar bx-dash bx-breathe', `<div class="txt" role="status"></div>${middle}<div class="bx-row3"><button type="button" class="we-btn" data-n hidden>Next</button><button type="button" class="we-btn ghost" data-h>Hint</button><button type="button" class="we-btn ghost" data-x>Leave</button></div>`); ui.append(b); const n = $('[data-n]', b), h = $('[data-h]', b), S = A.stage, fit = () => { if (S && b.isConnected) S.setOffset(0, (b.offsetHeight + 10) / S.h); }, ro = new ResizeObserver(fit); ro.observe(b); $('[data-x]', b).onclick = () => A.go('explore');
  return { b, n, h, say(t, good) { $('.txt', b).innerHTML = `<b>${title}</b><span class="${good ? 'good' : ''}">${t}</span>`; live(t.replace(/<[^>]+>/g, '')); }, end(qs, done) { b.remove(); if (S) S.setOffset(0, 0); const c = el('bx-card'); ui.append(c); const one = (i) => { if (i === qs.length) { c.remove(); done(); return; } const q = qs[i]; A.ask(c, q.q, q.a, q.right, q.why, q.wrong, () => one(i + 1)); }; one(0); }, off() { ro.disconnect(); } };
}
/** Runs f(dt) again and again, with or without 3D. */
export function run(A, f) { if (A.stage) { A.stage.extra = (now, dt) => { f(dt, now / 1000); A.stage.dirty = true; }; return () => { }; } let raf = 0, l = performance.now(); const t = (n) => { f(Math.min(.05, (n - l) / 1000), n / 1000); l = n; raf = requestAnimationFrame(t); }; raf = requestAnimationFrame(t); return () => cancelAnimationFrame(raf); }
