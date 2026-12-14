export function readInventory(source, catalog) {
  const starter = catalog[0].id;
  const purchased = Array.isArray(source?.owned) ? new Set(source.owned) : new Set();
  const owned = catalog.filter(({ id }) => id === starter || purchased.has(id)).map(({ id }) => id);
  return { owned, equipped: owned.includes(source?.equipped) ? source.equipped : starter };
}
