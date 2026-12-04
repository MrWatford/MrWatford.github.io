// Roblux — Cove Life job rules (pure JS, no 3D, so Node tests can run them). The world calls these when the
// player picks things up, delivers, waters, etc.; GameState.finishJob() uses isComplete() to validate a job
// before paying, so a reward can never be granted for a job that wasn't actually done.

export const HOUSES = [
  { id: "seagull", n: 1, name: "Seagull Cottage" },
  { id: "starfish", n: 2, name: "Starfish Cottage" },
  { id: "driftwood", n: 3, name: "Driftwood Cottage" },
  { id: "sandpiper", n: 4, name: "Sandpiper Cottage" },
  { id: "coral", n: 5, name: "Coral Cottage" },
  { id: "lantern", n: 6, name: "Lantern Cottage" },
];
export const houseById = (id) => HOUSES.find((h) => h.id === id);

export const BEDS = ["bed-a", "bed-b", "bed-c", "bed-d", "bed-e"];
export const LITTER_SPOTS = ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8"];
export const CAN_SIZE = 3; // the watering can holds enough for 3 beds, then refill it at the pump

export const CAFE_ITEMS = {
  milk: { name: "Milk crate", from: "dock", where: "the harbour dock" },
  flour: { name: "Flour sack", from: "market", where: "the Mill & Market stall" },
  berries: { name: "Berry basket", from: "farm", where: "the berry farm stand" },
};
export const CAFE_ORDERS = { small: { milk: 1, flour: 1, berries: 1 }, big: { milk: 2, flour: 2, berries: 1 } };

// tiny seeded random so tests are repeatable
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function pick(list, n, R) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }

// ---------- parcel delivery ----------
export function makeParcelJob(R = Math.random, count = 3) {
  return { kind: "parcel", step: "collect", parcels: pick(HOUSES, count, R).map((h) => ({ house: h.id, delivered: false })), wrong: 0 };
}
export function parcelCollect(job) { if (job.kind !== "parcel" || job.step !== "collect") return false; job.step = "deliver"; return true; }
export function parcelDeliver(job, houseId) {
  if (job.kind !== "parcel" || job.step !== "deliver") return { ok: false, why: "no-parcels" };
  const p = job.parcels.find((q) => q.house === houseId && !q.delivered);
  if (!p) { job.wrong++; return { ok: false, why: job.parcels.some((q) => q.house === houseId) ? "already" : "wrong-address" }; }
  p.delivered = true; if (job.parcels.every((q) => q.delivered)) job.step = "return";
  return { ok: true, left: job.parcels.filter((q) => !q.delivered).length };
}

// ---------- park caretaker ----------
export function makeParkJob(R = Math.random, litter = 6) {
  return { kind: "park", step: "tools", hasTools: false, water: 0, watered: [], litter: pick(LITTER_SPOTS, litter, R), picked: [], returned: false };
}
export function parkTakeTools(job) { if (job.kind !== "park" || job.hasTools || job.returned) return false; job.hasTools = true; job.water = CAN_SIZE; job.step = "work"; return true; }
export function parkRefill(job) { if (!job.hasTools) return false; job.water = CAN_SIZE; return true; }
export function parkWater(job, bed) {
  if (!job.hasTools) return { ok: false, why: "no-tools" };
  if (!BEDS.includes(bed) || job.watered.includes(bed)) return { ok: false, why: "done" };
  if (job.water <= 0) return { ok: false, why: "empty" };
  job.water--; job.watered.push(bed); parkStep(job); return { ok: true };
}
export function parkPick(job, spot) {
  if (!job.hasTools) return { ok: false, why: "no-tools" };
  if (!job.litter.includes(spot) || job.picked.includes(spot)) return { ok: false, why: "done" };
  job.picked.push(spot); parkStep(job); return { ok: true };
}
function parkStep(job) { if (job.watered.length === BEDS.length && job.picked.length === job.litter.length) job.step = "return-tools"; }
export function parkReturnTools(job) {
  if (!job.hasTools) return { ok: false, why: "no-tools" };
  if (job.step !== "return-tools") return { ok: false, why: "not-finished" };
  job.hasTools = false; job.returned = true; job.step = "return"; return { ok: true };
}

// ---------- café stock runner ----------
export function makeCafeJob(size = "small") {
  const need = Object.assign({}, CAFE_ORDERS[size] || CAFE_ORDERS.small);
  return { kind: "cafe", size: CAFE_ORDERS[size] ? size : "small", step: "fetch", need, delivered: { milk: 0, flour: 0, berries: 0 }, carrying: null };
}
export function cafeStillNeeded(job, item) { return (job.need[item] || 0) - (job.delivered[item] || 0) - (job.carrying === item ? 1 : 0); }
export function cafePickUp(job, item) {
  if (job.kind !== "cafe" || !CAFE_ITEMS[item]) return { ok: false, why: "unknown" };
  if (job.carrying) return { ok: false, why: "hands-full" };
  if (cafeStillNeeded(job, item) <= 0) return { ok: false, why: "not-needed" };
  job.carrying = item; return { ok: true };
}
export function cafeDeliver(job) {
  if (!job.carrying) return { ok: false, why: "empty-hands" };
  job.delivered[job.carrying]++; job.carrying = null;
  if (Object.keys(job.need).every((k) => job.delivered[k] >= job.need[k])) job.step = "return";
  return { ok: true };
}

// ---------- shared ----------
export function isComplete(job) {
  if (!job) return false;
  if (job.kind === "parcel") return job.parcels.length > 0 && job.parcels.every((p) => p.delivered);
  if (job.kind === "park") return job.returned && job.watered.length === BEDS.length && job.picked.length === job.litter.length && job.litter.length > 0;
  if (job.kind === "cafe") return !job.carrying && Object.keys(job.need).every((k) => job.delivered[k] >= job.need[k]);
  return false;
}
// The objective list shown on screen (first line = title).
export function objectiveLines(job) {
  if (!job) return [];
  const tick = (b) => (b ? "✓ " : "• ");
  if (job.kind === "parcel") {
    const done = job.parcels.filter((p) => p.delivered).length;
    if (job.step === "collect") return ["Parcel Delivery", "• Collect the parcels from the sorting shelf in Cove Post"];
    const L = [`Parcel Delivery — ${done}/${job.parcels.length} delivered`, ...job.parcels.map((p) => { const h = houseById(p.house); return tick(p.delivered) + `${h.name} (No. ${h.n}) mailbox`; })];
    if (job.step === "return") L.push("• Tell Rosa at Cove Post you're done");
    return L;
  }
  if (job.kind === "park") {
    if (job.step === "tools") return ["Park Caretaker", "• Get the watering can and litter grabber from the tool shed"];
    const L = ["Park Caretaker", tick(job.watered.length === BEDS.length) + `Water the dry flower beds (${job.watered.length}/${BEDS.length}) · can: ${job.water}/${CAN_SIZE}`, tick(job.picked.length === job.litter.length) + `Pick up litter (${job.picked.length}/${job.litter.length})`];
    if (job.hasTools && job.water === 0 && job.watered.length < BEDS.length) L.push("• The can is empty — refill it at the pond pump");
    L.push(tick(job.returned) + "Put the tools back in the shed");
    if (job.step === "return") L.push("• Tell Hazel the park is tidy");
    return L;
  }
  if (job.kind === "cafe") {
    const L = [`Café Stock Run (${job.size === "big" ? "big order" : "morning order"})`];
    for (const k of Object.keys(job.need)) L.push(tick(job.delivered[k] >= job.need[k]) + `${CAFE_ITEMS[k].name}: ${job.delivered[k]}/${job.need[k]} — from ${CAFE_ITEMS[k].where}`);
    if (job.carrying) L.push(`• Carry the ${CAFE_ITEMS[job.carrying].name.toLowerCase()} to the café pantry`);
    if (job.step === "return") L.push("• Tell Theo the pantry is stocked");
    return L;
  }
  return [];
}
// which reward table a finished job uses
export function jobRewardKey(job) { return job.kind === "cafe" && job.size === "big" ? "cafeBig" : job.kind; }
