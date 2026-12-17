/* =========================================================
   Board Studio — saving on this device (no accounts)
   Designs (with photos) live in IndexedDB in this browser.
   A tiny list of board names is mirrored to localStorage
   ("board-studio-index") so the Project Center can offer
   "Resume My Board" without opening the database.
   Nothing is ever sent to a server.
   ========================================================= */
const DB_NAME = "board-studio", DB_VER = 1, INDEX_KEY = "board-studio-index";
let dbp = null, fallback = false;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    if (!("indexedDB" in window)) { fallback = true; res(null); return; }
    let req;
    try { req = indexedDB.open(DB_NAME, DB_VER); } catch (e) { fallback = true; res(null); return; }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("boards")) db.createObjectStore("boards", { keyPath: "id" });
      if (!db.objectStoreNames.contains("versions")) { const v = db.createObjectStore("versions", { keyPath: "vid" }); v.createIndex("boardId", "boardId"); }
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => { fallback = true; res(null); };
    req.onblocked = () => { fallback = true; res(null); };
  });
  return dbp;
}
function tx(db, store, mode, fn) {
  return new Promise((res, rej) => {
    const t = db.transaction(store, mode), s = t.objectStore(store);
    let out; const r = fn(s);
    if (r && "onsuccess" in r) r.onsuccess = () => { out = r.result; };
    t.oncomplete = () => res(out);
    t.onerror = () => rej(t.error || new Error("Storage error"));
    t.onabort = () => rej(t.error || new Error("Storage was full or blocked"));
  });
}

export function readIndex() {
  try { const v = JSON.parse(localStorage.getItem(INDEX_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function writeIndex(list) {
  try { localStorage.setItem(INDEX_KEY, JSON.stringify(list.slice(0, 60))); } catch (e) {
    // thumbnails are optional: retry without them
    try { localStorage.setItem(INDEX_KEY, JSON.stringify(list.slice(0, 60).map(m => Object.assign({}, m, { thumb: "" })))); } catch (e2) {}
  }
}
function updateIndex(board, thumb) {
  const list = readIndex().filter(m => m.id !== board.id);
  list.unshift({ id: board.id, name: board.name, projectId: board.projectId || "", projectTitle: board._projectTitle || board.customTitle || "", updated: board.updated, thumb: thumb || "" });
  writeIndex(list);
}

export async function saveBoard(board, thumb) {
  board.updated = Date.now();
  const db = await open();
  const copy = JSON.parse(JSON.stringify(board, (k, v) => k.startsWith("_") && k !== "_projectTitle" ? undefined : v));
  if (!db) {
    try { localStorage.setItem("board-studio-board-" + board.id, JSON.stringify(copy)); }
    catch (e) { throw quotaError(e); }
  } else {
    try { await tx(db, "boards", "readwrite", s => s.put(copy)); }
    catch (e) { throw quotaError(e); }
  }
  updateIndex(board, thumb);
}
function quotaError(e) {
  const err = new Error("This device ran out of room for saved boards. Export a backup file, then delete old boards or large photos.");
  err.quota = true; err.cause = e; return err;
}

export async function loadBoard(id) {
  const db = await open();
  if (!db) { try { return JSON.parse(localStorage.getItem("board-studio-board-" + id) || "null"); } catch (e) { return null; } }
  return tx(db, "boards", "readonly", s => s.get(id));
}

export async function listBoards() {
  const db = await open();
  let all = [];
  if (!db) {
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith("board-studio-board-")) { try { all.push(JSON.parse(localStorage.getItem(k))); } catch (e) {} } }
  } else all = await tx(db, "boards", "readonly", s => s.getAll());
  const thumbs = Object.fromEntries(readIndex().map(m => [m.id, m.thumb]));
  const metas = (all || []).filter(Boolean).map(b => ({ id: b.id, name: b.name, projectId: b.projectId, projectTitle: b._projectTitle || b.customTitle || "", updated: b.updated, thumb: thumbs[b.id] || "", photos: Object.keys(b.photos || {}).length }));
  metas.sort((a, b) => b.updated - a.updated);
  // keep the quick index in step with the database
  writeIndex(metas.map(m => ({ id: m.id, name: m.name, projectId: m.projectId, projectTitle: m.projectTitle, updated: m.updated, thumb: m.thumb })));
  return metas;
}

export async function deleteBoard(id) {
  const db = await open();
  if (!db) localStorage.removeItem("board-studio-board-" + id);
  else {
    await tx(db, "boards", "readwrite", s => s.delete(id));
    const vs = await listVersions(id);
    for (const v of vs) await tx(db, "versions", "readwrite", s => s.delete(v.vid));
  }
  writeIndex(readIndex().filter(m => m.id !== id));
}

/* Restore points made by "Save" (up to 6 per board) */
export async function saveVersion(board, label) {
  const db = await open();
  if (!db) return;
  const copy = JSON.parse(JSON.stringify(board, (k, v) => k.startsWith("_") && k !== "_projectTitle" ? undefined : v));
  const v = { vid: board.id + "-" + Date.now(), boardId: board.id, label: label || "Saved", time: Date.now(), board: copy };
  try { await tx(db, "versions", "readwrite", s => s.put(v)); } catch (e) { throw quotaError(e); }
  const all = await listVersions(board.id);
  for (const old of all.slice(6)) await tx(db, "versions", "readwrite", s => s.delete(old.vid));
}
export async function listVersions(boardId) {
  const db = await open();
  if (!db) return [];
  const all = await tx(db, "versions", "readonly", s => s.index("boardId").getAll(boardId));
  return (all || []).sort((a, b) => b.time - a.time);
}

export async function storageInfo() {
  try {
    if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); return { used: e.usage || 0, quota: e.quota || 0, fallback }; }
  } catch (e) {}
  return { used: 0, quota: 0, fallback };
}
export async function askPersistent() { try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch (e) {} return false; }
