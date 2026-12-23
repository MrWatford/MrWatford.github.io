// Roblux — cosmetics catalog (data only). Cosmetics change looks only: no gameplay advantage, no real money.
// price 0 = free from the start. "unlock" = earned through an achievement instead of tokens.
// To add an item: add one entry here, then (if it is a new shape) teach avatar.js how to build it.

export const SKIN_TONES = ["#ffe0c6", "#f6cfa8", "#eab98e", "#d9a273", "#c08456", "#9c6640", "#7a4c2e", "#5a3720"];
export const HAIR_COLORS = ["#2a1a12", "#5a3420", "#8a5a32", "#c98a48", "#e6c27a", "#b8452e", "#1c1c22", "#7a7f8a"];
export const CLOTH_COLORS = ["#2f6fe0", "#e2453c", "#2fa86a", "#f2b632", "#8a5ad8", "#ef7fae", "#1fb3b0", "#f4f1ea", "#343a4a", "#e9853a", "#6b4a2e", "#9fb8d8"];

export const BODY_STYLES = [
  { id: "standard", name: "Standard", shoulders: 1, hips: 1, height: 1 },
  { id: "slim", name: "Slim", shoulders: 0.9, hips: 0.92, height: 1.02 },
  { id: "sturdy", name: "Sturdy", shoulders: 1.12, hips: 1.08, height: 0.98 },
];

export const FACES = [
  { id: "smile", name: "Sunny Smile" }, { id: "grin", name: "Big Grin" }, { id: "calm", name: "Calm" },
  { id: "determined", name: "Determined" }, { id: "joy", name: "Joyful" }, { id: "curious", name: "Curious" },
];

// cat: hair | top | bottom | shoes | hat | glasses | back | neck
export const ITEMS = [
  // hair (free)
  { id: "hair-spiky", cat: "hair", name: "Spiky Swoop", price: 0 },
  { id: "hair-short", cat: "hair", name: "Short Crop", price: 0 },
  { id: "hair-curly", cat: "hair", name: "Cloud Curls", price: 0 },
  { id: "hair-long", cat: "hair", name: "Long Waves", price: 0 },
  { id: "hair-bun", cat: "hair", name: "Top Bun", price: 0 },
  { id: "hair-ponytail", cat: "hair", name: "Ponytail", price: 0 },
  { id: "hair-bob", cat: "hair", name: "Neat Bob", price: 0 },
  { id: "hair-buzz", cat: "hair", name: "Buzz Cut", price: 0 },
  // tops
  { id: "top-tee", cat: "top", name: "Crew Tee", price: 0 },
  { id: "top-hoodie", cat: "top", name: "Comfy Hoodie", price: 0 },
  { id: "top-sweater", cat: "top", name: "Knit Sweater", price: 0 },
  { id: "top-flannel", cat: "top", name: "Check Flannel", price: 60 },
  { id: "top-jacket", cat: "top", name: "Trail Jacket", price: 90 },
  { id: "top-starhoodie", cat: "top", name: "Starfield Hoodie", price: 180 },
  { id: "top-sky", cat: "top", name: "Skybreak Runner Top", price: 0, unlock: "meadow-gold" },
  // bottoms
  { id: "bottom-joggers", cat: "bottom", name: "Joggers", price: 0 },
  { id: "bottom-jeans", cat: "bottom", name: "Classic Jeans", price: 0 },
  { id: "bottom-shorts", cat: "bottom", name: "Knee Shorts", price: 0 },
  { id: "bottom-cargo", cat: "bottom", name: "Cargo Pants", price: 50 },
  // shoes
  { id: "shoes-sneakers", cat: "shoes", name: "Sneakers", price: 0 },
  { id: "shoes-hightops", cat: "shoes", name: "High-Tops", price: 40 },
  { id: "shoes-boots", cat: "shoes", name: "Trail Boots", price: 70 },
  // hats
  { id: "hat-none", cat: "hat", name: "No Hat", price: 0 },
  { id: "hat-cap", cat: "hat", name: "Ball Cap", price: 0 },
  { id: "hat-beanie", cat: "hat", name: "Beanie", price: 35 },
  { id: "hat-sun", cat: "hat", name: "Sun Hat", price: 80 },
  { id: "hat-explorer", cat: "hat", name: "Explorer Hat", price: 150 },
  { id: "hat-crown", cat: "hat", name: "Junction Crown", price: 0, unlock: "hub-collector" },
  { id: "hat-hardhat", cat: "hat", name: "Builder's Hard Hat", price: 0, unlock: "creator-builder" },
  { id: "hat-helmet", cat: "hat", name: "Star Helmet", price: 0, unlock: "discovery-launch" },
  { id: "hat-sailor", cat: "hat", name: "Sailor Cap", price: 0, unlock: "cove-regular" },
  // glasses
  { id: "glasses-none", cat: "glasses", name: "None", price: 0 },
  { id: "glasses-round", cat: "glasses", name: "Round Specs", price: 0 },
  { id: "glasses-shades", cat: "glasses", name: "Sunglasses", price: 45 },
  { id: "glasses-goggles", cat: "glasses", name: "Sky Goggles", price: 120 },
  { id: "glasses-canyon", cat: "glasses", name: "Sunset Goggles", price: 0, unlock: "canyon-gold" },
  // back
  { id: "back-none", cat: "back", name: "Nothing", price: 0 },
  { id: "back-pack", cat: "back", name: "School Pack", price: 0 },
  { id: "back-explorer", cat: "back", name: "Explorer Pack", price: 100 },
  { id: "back-glow", cat: "back", name: "Glow Pack", price: 220 },
  { id: "back-glider", cat: "back", name: "Glider Wings", price: 0, unlock: "stormspire-gold" },
  { id: "back-cape", cat: "back", name: "Crownvale Cape", price: 0, unlock: "crownvale-crown" },
  // neck
  { id: "neck-none", cat: "neck", name: "Nothing", price: 0 },
  { id: "neck-scarf", cat: "neck", name: "Cozy Scarf", price: 30 },
  { id: "neck-headphones", cat: "neck", name: "Headphones", price: 90 },
];
export const CATS = [
  { id: "hair", name: "Hair" }, { id: "top", name: "Tops" }, { id: "bottom", name: "Bottoms" }, { id: "shoes", name: "Shoes" },
  { id: "hat", name: "Hats" }, { id: "glasses", name: "Glasses" }, { id: "back", name: "Backpacks" }, { id: "neck", name: "Extras" },
];
export const itemById = (id) => ITEMS.find((i) => i.id === id);

export const DEFAULT_LOOK = {
  body: "standard", skin: 2, face: "smile", hairColor: 1,
  hair: "hair-spiky", top: "top-hoodie", topColor: 0, bottom: "bottom-joggers", bottomColor: 8, shoes: "shoes-sneakers", shoesColor: 7,
  hat: "hat-none", hatColor: 1, glasses: "glasses-none", back: "back-pack", backColor: 8, neck: "neck-none",
};
export const FREE_ITEMS = ITEMS.filter((i) => i.price === 0 && !i.unlock).map((i) => i.id);

// Keeps a look valid: unknown ids / out-of-range colours fall back to defaults.
export function sanitizeLook(look, owned) {
  const L = Object.assign({}, DEFAULT_LOOK, look || {}); const own = new Set(owned || FREE_ITEMS);
  for (const c of CATS) { const it = itemById(L[c.id]); if (!it || it.cat !== c.id || !own.has(it.id)) L[c.id] = DEFAULT_LOOK[c.id]; }
  if (!BODY_STYLES.some((b) => b.id === L.body)) L.body = "standard";
  if (!FACES.some((f) => f.id === L.face)) L.face = "smile";
  const ci = (v, n) => (Number.isInteger(v) && v >= 0 && v < n ? v : 0);
  L.skin = ci(L.skin, SKIN_TONES.length); L.hairColor = ci(L.hairColor, HAIR_COLORS.length);
  for (const k of ["topColor", "bottomColor", "shoesColor", "hatColor", "backColor"]) L[k] = ci(L[k], CLOTH_COLORS.length);
  for (const k of Object.keys(L)) if (!(k in DEFAULT_LOOK)) delete L[k];
  return L;
}
