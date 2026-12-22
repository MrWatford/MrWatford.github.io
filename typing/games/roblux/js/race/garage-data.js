// Roblux — Volt Circuit garage catalog (data only). Cars handle differently but are balanced overall;
// paints and wheels are purely cosmetic. price 0 = free; unlock = earned by an achievement.
export const GARAGE = [
  { id: "car-comet", kind: "car", value: "comet", name: "Comet", desc: "Balanced all-rounder", price: 0 },
  { id: "car-zephyr", kind: "car", value: "zephyr", name: "Zephyr", desc: "Nimble: turns sharper, slightly lower top speed", price: 90 },
  { id: "car-rhino", kind: "car", value: "rhino", name: "Rhino", desc: "Steady: higher top speed, wider turns", price: 90 },
  ...[0, 1, 2, 3].map((i) => ({ id: "paint-" + i, kind: "paint", value: i, name: ["Volt Blue", "Rally Red", "Pine Green", "Sun Yellow"][i], price: 0 })),
  ...[4, 5, 6, 7, 8, 9].map((i, k) => ({ id: "paint-" + i, kind: "paint", value: i, name: ["Grape", "Bubblegum", "Lagoon", "Pearl", "Midnight", "Sunset"][k], price: 40 })),
  { id: "paint-10", kind: "paint", value: 10, name: "Victory Gold", price: 0, unlock: "volt-winner" },
  { id: "paint-11", kind: "paint", value: 11, name: "Neon Ice", price: 0, unlock: "volt-champion" },
  { id: "wheels-classic", kind: "wheels", value: "classic", name: "Classic Rims", price: 0 },
  { id: "wheels-spoke", kind: "wheels", value: "spoke", name: "Star Spokes", price: 50 },
  { id: "wheels-gold", kind: "wheels", value: "gold", name: "Gold Rims", price: 120 },
  { id: "wheels-neon", kind: "wheels", value: "neon", name: "Neon Rims", price: 0, unlock: "volt-time-gold" },
];
export const garageById = (id) => GARAGE.find((g) => g.id === id);
export const GARAGE_FREE = GARAGE.filter((g) => g.price === 0 && !g.unlock).map((g) => g.id);
export const DEFAULT_GARAGE = { car: "car-comet", paint: "paint-0", wheels: "wheels-classic" };
export function sanitizeGarage(sel, owned) {
  const own = new Set(owned || GARAGE_FREE), out = Object.assign({}, DEFAULT_GARAGE);
  for (const k of ["car", "paint", "wheels"]) { const it = garageById(sel?.[k]); if (it && it.kind === k && own.has(it.id)) out[k] = it.id; }
  return out;
}
// race rewards: first completion of a track pays by finishing place (30–60); later races pay a small fixed amount
export const RACE_FIRST = [60, 45, 38, 32, 30];
export const RACE_REPEAT = [20, 16, 14, 12, 10];
