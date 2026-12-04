// Roblux — avatar creator / Wardrobe. Tabs per category, colour swatches, item cards whose thumbnails are
// rendered from the real 3D avatar (not drawings), prices and lock reasons, live preview on the main
// avatar, Undo / Restore defaults, and buying items through GameState (never directly).
import * as THREE from "../../lib/three.module.min.js";
import { Avatar } from "../avatar/avatar.js";
import { ITEMS, CATS, SKIN_TONES, HAIR_COLORS, CLOTH_COLORS, BODY_STYLES, FACES, DEFAULT_LOOK, itemById } from "../avatar/catalog.js";
import { cleanNick, randomNick } from "../game/save.js";
import { ACHIEVEMENTS } from "../game/state.js";
import { $, el } from "./ui.js";

const TABS = [{ id: "body", name: "Body" }, { id: "face", name: "Face" }, ...CATS];
const COLOR_KEY = { hair: ["hairColor", HAIR_COLORS, "Hair colour"], top: ["topColor", CLOTH_COLORS, "Top colour"], bottom: ["bottomColor", CLOTH_COLORS, "Bottom colour"], shoes: ["shoesColor", CLOTH_COLORS, "Shoe colour"], hat: ["hatColor", CLOTH_COLORS, "Hat colour"], back: ["backColor", CLOTH_COLORS, "Pack colour"], neck: ["hatColor", CLOTH_COLORS, "Accent colour"], body: ["skin", SKIN_TONES, "Skin tone"] };
// camera framing per category for thumbnails: [y, distance]
const FRAME = { hair: [1.68, 1.15], hat: [1.74, 1.25], glasses: [1.7, 0.7], neck: [1.45, 1.0], top: [1.18, 1.6], bottom: [0.55, 1.6], shoes: [0.1, 0.9], back: [1.2, 1.6], face: [1.69, 0.7], body: [0.95, 3.1] };

let thumbR = null, thumbScene, thumbCam, thumbAv;
const thumbCache = new Map();
function initThumbs() {
  if (thumbR) return;
  thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setSize(128, 128); thumbR.outputColorSpace = THREE.SRGBColorSpace; thumbR.toneMapping = THREE.ACESFilmicToneMapping;
  thumbScene = new THREE.Scene(); thumbCam = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
  const k = new THREE.DirectionalLight(0xfff2dc, 2.6); k.position.set(1.5, 3, 3); thumbScene.add(k, new THREE.HemisphereLight(0xcfe4ff, 0x4a3a5a, 1.4));
  const rim = new THREE.DirectionalLight(0x7ff2e6, 1.4); rim.position.set(-2, 2, -2); thumbScene.add(rim);
}
// Shared thumbnail camera for other 3D objects (used by the Decor Catalog). Cached by key.
export function objectThumb(key, obj, camPos, look) {
  if (thumbCache.has(key)) return thumbCache.get(key);
  try { initThumbs(); if (thumbAv) thumbAv.root.visible = false; thumbScene.add(obj); thumbCam.position.copy(camPos); thumbCam.lookAt(look); thumbR.render(thumbScene, thumbCam); const url = thumbR.domElement.toDataURL("image/png"); thumbScene.remove(obj); if (thumbAv) thumbAv.root.visible = true; thumbCache.set(key, url); return url; }
  catch (e) { return ""; }
}
function thumbnail(look, cat, back) {
  const key = JSON.stringify(look) + cat + (back ? "b" : ""); if (thumbCache.has(key)) return thumbCache.get(key);
  try {
    initThumbs();
    if (thumbAv) { thumbScene.remove(thumbAv.root); thumbAv.dispose(); }
    thumbAv = new Avatar(look); thumbAv.animate(0.016, { speed: 0, grounded: true }); thumbScene.add(thumbAv.root); thumbAv.root.rotation.y = back ? Math.PI + 0.5 : 0.35;
    const [y, d] = FRAME[cat] || [1, 2]; const s = 0.92;
    thumbCam.position.set(0, y * s + 0.04, d); thumbCam.lookAt(0, y * s, 0);
    thumbR.render(thumbScene, thumbCam); const url = thumbR.domElement.toDataURL("image/png"); thumbCache.set(key, url); return url;
  } catch (e) { return ""; }
}

export class Creator {
  // hooks: {state, avatarRefresh(look), sfx(name), onDone(look, nickname), ui, mode}
  constructor(hooks) { this.h = hooks; this.tab = "body"; }
  open(mode) {
    this.mode = mode; const s = this.h.state;
    this.start = JSON.parse(JSON.stringify(s ? s.p.look : DEFAULT_LOOK)); this.look = JSON.parse(JSON.stringify(this.start));
    $("#crTitle").textContent = mode === "new" ? "Create your explorer" : "Wardrobe Pavilion";
    $("#nickRow").hidden = mode !== "new"; $("#nickHint").hidden = mode !== "new";
    if (mode === "new") { $("#nickInput").value = randomNick(); $("#nickRandom").onclick = () => { $("#nickInput").value = randomNick(); this.checkNick(); }; $("#nickInput").oninput = () => this.checkNick(); }
    $("#crReset").onclick = () => { this.look = Object.assign({}, DEFAULT_LOOK); this.apply(); };
    $("#crUndo").onclick = () => { this.look = JSON.parse(JSON.stringify(this.start)); this.apply(); };
    $("#crDone").onclick = () => this.done();
    $("#crWave").onclick = () => this.h.wave();
    const tabs = $("#crTabs"); tabs.innerHTML = "";
    for (const t of TABS) tabs.append(el("button", { role: "tab", "aria-selected": String(t.id === this.tab), onclick: () => { this.tab = t.id; this.render(); } }, t.name));
    $("#creator").hidden = false; this.apply();
    setTimeout(() => $("#crDone").focus({ preventScroll: true }), 50);
  }
  close() { $("#creator").hidden = true; }
  owned(id) { return this.mode === "new" ? !!itemById(id) && itemById(id).price === 0 && !itemById(id).unlock : this.h.state.owns(id); }
  checkNick() { const ok = !!cleanNick($("#nickInput").value); const h = $("#nickHint"); h.textContent = ok ? "No real names, please — pick a fun explorer name." : "Use 2–16 letters, numbers, spaces, - or _."; h.classList.toggle("bad", !ok); $("#crDone").disabled = !ok; return ok; }
  apply() { this.h.avatarRefresh(this.look); this.render(); }
  render() {
    for (const b of $("#crTabs").children) b.setAttribute("aria-selected", String(b.textContent === (TABS.find((t) => t.id === this.tab) || {}).name));
    const s = this.h.state; $("#crTokens").textContent = "◆ " + (s ? s.p.wallet.tokens : 40);
    $("#crTokens").hidden = this.mode === "new";
    const sw = $("#crColors"), grid = $("#crGrid"); sw.innerHTML = ""; grid.innerHTML = "";
    const ck = COLOR_KEY[this.tab];
    if (ck) { const [key, list, label] = ck; sw.append(el("span", { class: "lbl" }, label)); list.forEach((c, i) => sw.append(el("button", { style: `background:${c}`, "aria-label": `${label} ${i + 1}`, "aria-pressed": String(this.look[key] === i), onclick: () => { this.look[key] = i; this.h.sfx("ui-click"); this.apply(); } }))); }
    const card = (label, selected, onPick, img, price) => el("button", { class: "item" + (price && price.lock ? " locked" : ""), role: "option", "aria-selected": String(selected), onclick: onPick }, el("img", { src: img || "", alt: "" }), label, price ? el("span", { class: "price" + (price.lock ? " lock" : "") }, price.text) : null);
    if (this.tab === "body") { for (const b of BODY_STYLES) grid.append(card(b.name, this.look.body === b.id, () => { this.look.body = b.id; this.apply(); }, thumbnail(Object.assign({}, this.look, { body: b.id }), "body"))); return; }
    if (this.tab === "face") { for (const f of FACES) grid.append(card(f.name, this.look.face === f.id, () => { this.look.face = f.id; this.apply(); }, thumbnail(Object.assign({}, this.look, { face: f.id }), "face"))); return; }
    const items = ITEMS.filter((i) => i.cat === this.tab);
    // render thumbnails progressively so the panel opens instantly
    items.forEach((it, idx) => {
      const own = this.owned(it.id), unlockAch = it.unlock ? ACHIEVEMENTS.find((a) => a.id === it.unlock) : null;
      const price = own ? null : it.unlock ? { text: "🔒 " + (unlockAch ? unlockAch.name : "Locked"), lock: true } : { text: "◆ " + it.price };
      const c = card(it.name, this.look[it.cat] === it.id, () => this.pick(it), "", price); grid.append(c);
      setTimeout(() => { const img = c.querySelector("img"); if (img && img.isConnected) img.src = thumbnail(Object.assign({}, this.look, { [it.cat]: it.id }), it.cat, it.cat === "back"); }, 16 * idx);
    });
  }
  async pick(it) {
    if (this.owned(it.id)) { this.look[it.cat] = it.id; this.h.sfx("equip"); this.apply(); return; }
    if (this.mode === "new") { this.h.ui.toast("🔒", it.name, it.unlock ? "Earn it later in your adventures." : `Costs ◆ ${it.price} — earn tokens in the worlds first.`); return; }
    if (it.unlock) { const a = ACHIEVEMENTS.find((q) => q.id === it.unlock); this.h.ui.toast("🔒", it.name, "Unlock: " + (a ? a.desc : "a special achievement")); this.h.sfx("error"); return; }
    // preview it on the avatar, then ask to buy
    const prev = this.look[it.cat]; this.look[it.cat] = it.id; this.h.avatarRefresh(this.look);
    const s = this.h.state;
    if (s.tokens < it.price) { this.h.sfx("error"); this.h.ui.toast("◆", "Not enough Lux Tokens", `${it.name} costs ${it.price}. You have ${s.tokens}. Finish courses and find shards to earn more.`); this.look[it.cat] = prev; setTimeout(() => this.h.avatarRefresh(this.look), 900); return; }
    $("#creator").hidden = true;
    const yes = await this.h.ui.confirm("Buy " + it.name + "?", `This costs ◆ ${it.price} Lux Tokens (you have ${s.tokens}). Cosmetics only change how you look. Items you buy are yours to keep.`, "Buy it", "Not now");
    $("#creator").hidden = false;
    if (yes) { const r = s.buy(it.id); if (r.ok) { this.h.sfx("purchase"); this.h.ui.toast("🛍️", "Bought " + it.name, "Equipped and added to your wardrobe."); } else { this.look[it.cat] = prev; } }
    else this.look[it.cat] = prev;
    this.apply();
  }
  done() {
    if (this.mode === "new") { if (!this.checkNick()) return; this.close(); this.h.onDone(this.look, cleanNick($("#nickInput").value)); return; }
    this.close(); this.h.onDone(this.look);
  }
}
