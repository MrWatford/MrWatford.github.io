// Roblux — home decor catalog (data only, no 3D code, so tests can run it in Node).
// Footprint w × d is in grid cells of 0.5 m (before rotation). layer "rug" lies flat and other furniture may
// stand on it; "solid" furniture blocks the player. price 0 = part of the free starter set (can't be sold).
// starter = how many copies every new home gets for free.

export const CELL = 0.5;
export const ROOM = { minX: -5.5, maxX: 5.5, minZ: -4.5, maxZ: 4.5, door: { minX: -1.25, maxX: 1.25, minZ: 3.0, maxZ: 4.5 } };
export const MAX_COPIES = 9;
export const SELL_RATE = 0.5;

export const DECOR = [
  { id: "bed", name: "Cozy Bed", price: 0, starter: 1, w: 4, d: 6, h: 0.9, solid: true, icon: "🛏️" },
  { id: "table", name: "Oak Table", price: 0, starter: 1, w: 4, d: 3, h: 0.8, solid: true, icon: "🪵" },
  { id: "chair", name: "Wooden Chair", price: 0, starter: 2, w: 2, d: 2, h: 0.95, solid: true, icon: "🪑" },
  { id: "shelf", name: "Bookshelf", price: 0, starter: 1, w: 4, d: 1, h: 2.0, solid: true, icon: "📚" },
  { id: "lamp", name: "Floor Lamp", price: 0, starter: 1, w: 1, d: 1, h: 1.7, solid: true, icon: "💡" },
  { id: "rug-round", name: "Round Rug", price: 0, starter: 1, w: 5, d: 5, h: 0.02, layer: "rug", icon: "⭕" },
  { id: "plant", name: "Potted Fern", price: 30, w: 2, d: 2, h: 1.2, solid: true, icon: "🪴" },
  { id: "rug-stripe", name: "Striped Rug", price: 40, w: 6, d: 4, h: 0.02, layer: "rug", icon: "🟫" },
  { id: "beanbag", name: "Bean Bag", price: 60, w: 2, d: 2, h: 0.6, solid: true, icon: "🫘" },
  { id: "globe", name: "Explorer's Globe", price: 70, w: 2, d: 2, h: 1.2, solid: true, icon: "🌍" },
  { id: "armchair", name: "Armchair", price: 80, w: 2, d: 2, h: 1.0, solid: true, icon: "💺" },
  { id: "desk", name: "Study Desk", price: 90, w: 4, d: 2, h: 0.8, solid: true, icon: "🖊️" },
  { id: "sofa", name: "Comfy Sofa", price: 120, w: 6, d: 2, h: 0.95, solid: true, icon: "🛋️" },
  { id: "crystal-lamp", name: "Crystal Lamp", price: 150, w: 2, d: 2, h: 1.5, solid: true, icon: "🔮" },
  { id: "telescope", name: "Star Telescope", price: 160, w: 2, d: 2, h: 1.6, solid: true, icon: "🔭" },
  { id: "aquarium", name: "Aquarium", price: 180, w: 4, d: 2, h: 1.3, solid: true, icon: "🐠" },
  { id: "piano", name: "Upright Piano", price: 250, w: 4, d: 2, h: 1.3, solid: true, icon: "🎹" },
  // sold only at Harbor Home Goods in Cove Life (cove: true)
  { id: "ship-bottle", name: "Ship in a Bottle", price: 70, w: 2, d: 2, h: 1.2, solid: true, icon: "⛵", cove: true },
  { id: "shell-lamp", name: "Seashell Lamp", price: 90, w: 2, d: 2, h: 1.4, solid: true, icon: "🐚", cove: true },
  { id: "surfboard", name: "Surfboard Rack", price: 110, w: 4, d: 1, h: 2.0, solid: true, icon: "🏄", cove: true },
  { id: "hammock", name: "Beach Hammock", price: 200, w: 6, d: 2, h: 1.3, solid: true, icon: "🌴", cove: true },
];
export const decorById = (id) => DECOR.find((d) => d.id === id);

// The free starter room (used the first time a home is opened).
export const STARTER_LAYOUT = [
  { id: "rug-round", x: 0.25, z: -0.75, r: 0 },
  { id: "bed", x: -4.0, z: -3.0, r: 0 },
  { id: "table", x: 0.0, z: -0.25, r: 0 },
  { id: "chair", x: -1.5, z: -0.5, r: 1 },
  { id: "chair", x: 1.5, z: -0.5, r: 3 },
  { id: "shelf", x: 3.0, z: -4.25, r: 0 },
  { id: "lamp", x: -5.25, z: -0.75, r: 0 },
];
export function starterCounts() { const c = {}; for (const d of DECOR) if (d.starter) c[d.id] = d.starter; return c; }
