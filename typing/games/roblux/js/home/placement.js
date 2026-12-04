// Roblux — furniture placement rules (pure functions, unit-tested). Grid snap, rotation, footprint, room
// bounds, keep-the-doorway-clear, and overlap checks (rugs may sit under furniture but not under other rugs).
import { CELL, ROOM, decorById } from "./decor-data.js";

// Footprint size in metres after rotation r (quarter turns).
export function size(item, r) { const odd = (r & 1) === 1; return { w: (odd ? item.d : item.w) * CELL, d: (odd ? item.w : item.d) * CELL }; }
// Snap a wished centre so the footprint's edges land on the 0.5 m grid.
export function snap(item, r, x, z) {
  const s = size(item, r), hx = s.w / 2, hz = s.d / 2;
  const sx = Math.round((x - hx) / CELL) * CELL + hx, sz = Math.round((z - hz) / CELL) * CELL + hz;
  return { x: Math.min(ROOM.maxX - hx, Math.max(ROOM.minX + hx, sx)), z: Math.min(ROOM.maxZ - hz, Math.max(ROOM.minZ + hz, sz)) };
}
export function rect(entry) { const it = decorById(entry.id); if (!it) return null; const s = size(it, entry.r || 0); return { minX: entry.x - s.w / 2, maxX: entry.x + s.w / 2, minZ: entry.z - s.d / 2, maxZ: entry.z + s.d / 2, rug: it.layer === "rug" }; }
const overlap = (a, b) => a.minX < b.maxX - 1e-6 && a.maxX > b.minX + 1e-6 && a.minZ < b.maxZ - 1e-6 && a.maxZ > b.minZ + 1e-6;
// Is this entry allowed in the layout? (ignoreIndex = the item being moved). Returns {ok, why}.
export function check(layout, entry, ignoreIndex = -1) {
  const r = rect(entry); if (!r) return { ok: false, why: "unknown" };
  if (r.minX < ROOM.minX - 1e-6 || r.maxX > ROOM.maxX + 1e-6 || r.minZ < ROOM.minZ - 1e-6 || r.maxZ > ROOM.maxZ + 1e-6) return { ok: false, why: "outside" };
  if (!r.rug && overlap(r, ROOM.door)) return { ok: false, why: "door" };
  for (let i = 0; i < layout.length; i++) {
    if (i === ignoreIndex) continue; const o = rect(layout[i]); if (!o) continue;
    if (r.rug !== o.rug) continue; // rugs and furniture live on different layers
    if (overlap(r, o)) return { ok: false, why: "overlap" };
  }
  return { ok: true };
}
// Clean a saved layout: drop unknown items, items you don't own enough of, out-of-room or overlapping items.
export function cleanLayout(layout, counts) {
  const out = [], used = {};
  for (const e of Array.isArray(layout) ? layout : []) {
    if (!e || typeof e.id !== "string" || !decorById(e.id)) continue;
    const entry = { id: e.id, x: Number(e.x) || 0, z: Number(e.z) || 0, r: ((Number(e.r) || 0) | 0) & 3 };
    if ((used[e.id] || 0) >= (counts[e.id] || 0)) continue;
    if (!check(out, entry).ok) continue;
    used[e.id] = (used[e.id] || 0) + 1; out.push(entry);
  }
  return out;
}
export function placedCount(layout, id) { return layout.filter((e) => e.id === id).length; }
