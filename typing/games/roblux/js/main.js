// Roblux — game shell. Boots the engine, runs the ONE game loop (fixed 1/60 s simulation steps with
// interpolated rendering), routes between title → creator → worlds, and owns the menus that wrap the
// shared systems. Worlds are separate modules loaded on demand (see js/game/worlds.js).
import * as THREE from "../lib/three.module.min.js";
import { BRAND, QUALITY, MOVE } from "./config.js";
import { Renderer } from "./engine/renderer.js";
import { Input } from "./engine/input.js";
import { PhysicsWorld } from "./engine/physics.js";
import { Controller } from "./engine/controller.js";
import { FollowCamera } from "./engine/camera.js";
import { Particles } from "./engine/fx.js";
import { Audio } from "./engine/audio.js?v=0.12.0";
import * as K from "./engine/kit.js";
import { setTextureQuality, glowSprite } from "./engine/textures.js";
import { Avatar } from "./avatar/avatar.js";
import { DEFAULT_LOOK } from "./avatar/catalog.js";
import { SaveStore, SLOTS, newProfile, keyLabel, loadSettings, saveSettings, exportText, importText } from "./game/save.js";
import { GameState, levelInfo } from "./game/state.js";
import { WORLDS, worldById, isUnlocked, portalEntries } from "./game/worlds.js";
import { TRACKS } from "./race/tracks.js";
import { GARAGE, garageById } from "./race/garage-data.js";
import { CAR_BODIES } from "./race/car-physics.js";
import { UI, $, el, fmtTime } from "./ui/ui.js";
import { Creator } from "./ui/creator.js";
import { PadNav } from "./ui/pad-nav.js";

const STEP = 1 / 60, params = new URLSearchParams(location.search);
const G = { mode: "boot", world: null, worldId: null, paused: false, state: null, slot: "slot1", time: 0, interacts: [], near: null, runData: null, fpsAcc: [], lowFpsT: 0 };
let settings, renderer, input, audio, ui, store, physics, controller, cam, avatar, particles, creator, root, blob, padNav;

// ---------------------------------------------------------------- boot
const setLoad = (k, msg) => { $("#loadBar").style.width = Math.round(k * 100) + "%"; $("#loadMsg").textContent = msg; };
async function boot() {
  document.title = `${BRAND.name} | Mr. Watford Arcade`; document.querySelectorAll("[data-brand]").forEach((e) => (e.textContent = BRAND.name));
  document.querySelectorAll("[data-backlabel]").forEach((e) => (e.textContent = BRAND.backLabel)); $("#btnBack").href = BRAND.backUrl;
  $("#tagline").textContent = BRAND.tagline; $("#verTag").textContent = `Version ${BRAND.version} · Early development build`;
  setLoad(0.05, "Reading settings…");
  settings = loadSettings(BRAND.storagePrefix);
  try { renderer = new Renderer($("#game"), (lost) => ui && ui.toast("⚠️", lost ? "Graphics paused" : "Graphics restored", lost ? "Your graphics card reset. Restoring…" : "")); }
  catch (e) { return fail(e.message + " Try a different browser (Chrome, Edge, Firefox or Safari) or update this one."); }
  applyQuality(true);
  document.documentElement.classList.toggle("big-text", !!settings.bigText);
  input = new Input($("#game"), $("#touch"));
  audio = new Audio(settings);
  ui = new UI((n) => audio.play(n));
  physics = new PhysicsWorld();
  controller = new Controller(physics, onPlayerEvent);
  cam = new FollowCamera(renderer.camera, physics);
  particles = new Particles(renderer.scene, 1400); particles.mult = renderer.q.particles * (settings.reducedMotion ? 0.5 : 1); particles.reduced = settings.reducedMotion;
  avatar = new Avatar(DEFAULT_LOOK);
  blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowSprite().map, color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false }));
  blob.renderOrder = 3;
  creator = new Creator({ get state() { return G.state; }, ui, sfx: (n) => audio.play(n), avatarRefresh: (look) => avatar.build(look), wave: () => (avatar.wave = 1.6), onDone: creatorDone });
  setLoad(0.15, "Opening your saves…");
  store = new SaveStore(BRAND.storagePrefix); const mode = await store.open();
  if (mode === "memory") ui.toast("⚠️", "Saving is blocked", "This browser won't let the game save. Progress will be lost when you close the tab.");
  G.slotInfo = await readSlots();
  const lastP = G.slotInfo[settings.lastSlot]?.profile || Object.values(G.slotInfo).find((s) => s.profile)?.profile || null;
  G.state = new GameState(lastP || newProfile("Explorer"), stateHooks());
  if (lastP) avatar.build(lastP.look);
  setLoad(0.25, "Loading fonts…");
  try { await Promise.race([document.fonts.load('800 40px "Baloo 2"'), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* fallback font is fine */ }
  setLoad(0.3, "Building Aurora Junction…");
  await new Promise((r) => setTimeout(r, 30));
  try { await loadWorld("hub", "arrival", {}, (k) => setLoad(0.3 + k * 0.55, "Building Aurora Junction…")); }
  catch (e) { console.error(e); return fail("Something went wrong while building the world: " + e.message); }
  setLoad(0.9, "Preparing shaders…"); await new Promise((r) => setTimeout(r, 20));
  try { renderer.r.compile(renderer.scene, renderer.camera); } catch (e) { /* optional */ }
  setLoad(1, "Ready!");
  bindGlobal();
  showTitle();
  $("#loading").hidden = true;
  requestAnimationFrame(loop);
}
function fail(msg) { $("#loadErr").hidden = false; $("#loadErr").textContent = msg; $("#loadMsg").textContent = "Could not start"; }
async function readSlots() { const o = {}; for (const s of SLOTS) { o[s] = await store.load(s); } return o; }
function resolveQuality() {
  if (settings.quality !== "auto") return settings.quality;
  if (params.get("gfx") && QUALITY[params.get("gfx")]) return params.get("gfx");
  const cores = navigator.hardwareConcurrency || 4, touch = matchMedia("(pointer: coarse)").matches;
  return touch || cores <= 4 ? "low" : cores <= 8 ? "medium" : "high";
}
function applyQuality(first) {
  const q = G.qualityOverride || resolveQuality(); G.quality = q; renderer.setQuality(q); setTextureQuality(q);
  if (!first && particles) particles.mult = renderer.q.particles * (settings.reducedMotion ? 0.5 : 1);
}

// ---------------------------------------------------------------- state + saving
function stateHooks() { return { save: (w) => save(w), changed: (kind, d) => onStateChange(kind, d) }; }
let saveTimer = 0;
function save(when) {
  if (!G.profileActive) return;
  clearTimeout(saveTimer);
  const go = async () => { const p = G.state.p; p.meta.updated = Date.now(); p.meta.gameVersion = BRAND.version; await store.save(G.slot, p); };
  if (when === "now") saveTimer = setTimeout(go, 120); else saveTimer = setTimeout(go, 600);
}
function onStateChange(kind, d) {
  if (!G.profileActive) return;
  ui.hud(G.state);
  if (kind === "reward" && d.levelUp) { ui.banner(`Level ${d.levelUp}!`, "You're growing as an explorer"); audio.play("achievement"); }
  if (kind === "challenge") { ui.toast(d.card.icon, "Challenge done: " + d.card.name, d.paid ? `+${d.paid.tokens} Lux Tokens` : ""); audio.play("medal"); }
  if (kind === "achievement") { ui.toast(d.icon, "Achievement: " + d.name, d.desc, "ach"); audio.play("achievement"); }
}

// ---------------------------------------------------------------- worlds
const ctx = {
  get root() { return root; }, get physics() { return physics; }, get controller() { return controller; }, get avatar() { return avatar; }, get particles() { return particles; },
  get audio() { return audio; }, get ui() { return ui; }, get state() { return G.state; }, get input() { return input; }, get quality() { return renderer.q; }, get settings() { return settings; },
  get wonderworksPreview() { return !!BRAND.wonderworksPreview; },
  openWonderworks,
  get parkSaveKey() { return wonderworksSaveKey(); },
  enterWonderworks: () => travel("wonderworks-park"),
  get rescuePreview() { return !!BRAND.rescuePreview; },
  get time() { return G.time; }, params: {}, get renderer() { return renderer; },
  addInteract(o) { G.interacts.push(o); return o; },
  removeInteract(o) { const i=G.interacts.indexOf(o); if(i>=0)G.interacts.splice(i,1); if(G.near===o)G.near=null; },
  travel: (id, spawn, p) => travel(id, spawn, p),
  openPortal, openWardrobe: () => openCreator("wardrobe"), openAchievements: () => ui.openPanel("Trophy Gallery", ui.achievementsBody(G.state), { onClose: resume }) || pause(true, true),
  save, snapCamera: () => cam.snap(controller.pos, controller.yaw), runHud, showResults, flash,
  get camera() { return renderer.camera; }, get follow() { return cam; },
  raceHud: (d) => raceHud(d),
  pauseFor(on) { G.paused = !!on; if (on) input.reset(); audio.setPaused(!!on); },
  openPortalById(key) { const e = portalEntries().find((q) => q.key === key); if (e) { G.paused = false; openPortal(e); } },
  setMode(m) { G.mode = m; input.reset(); showHud(m === "play"); if (m === "play") { G.paused = false; audio.setPaused(false); } },
  hudAction(label, fn) { const b = $("#btnAction"); if (!label) { b.hidden = true; b.onclick = null; return; } b.textContent = label; b.hidden = false; b.onclick = fn; },
};
async function loadWorld(id, spawn, p = {}, progress) {
  const def = worldById(id); if (!def || def.status !== "playable" || (def.previewOnly && !(id === "wonderworks-park" ? BRAND.wonderworksPreview : BRAND.rescuePreview))) { id = "hub"; spawn = "arrival"; }
  // G.world stays empty until the new one is ready, so the old world can't keep running while files download
  if (G.world) { const old = G.world; G.world = null; try { old.exit(); old.dispose(); } catch (e) { console.warn(e); } }
  if (root) { const seen = new Set(); root.traverse((o) => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m && m.userData && m.userData.own && !seen.has(m)) { seen.add(m); if (m.map) m.map.dispose(); m.dispose(); } }); }
  physics.clear(); G.interacts = []; G.near = null; G.nearLabel = null; ui.prompt(null); K.resetKitAnim(); particles.clear(); K.clearProtos();
  renderer.resetScene(); root = new THREE.Group(); root.name = "world"; renderer.scene.add(root, avatar.root, particles.pts, blob);
  progress && progress(0.1);
  const mod = await worldById(id).load(); progress && progress(0.4);
  ctx.params = Object.assign({}, p, { def: worldById(id) });
  G.world = mod.create(ctx); G.worldId = id; progress && progress(0.9);
  try { G.batch = K.batchStatic(root); } catch (e) { console.warn("batching skipped", e); }
  renderer.setAtmosphere(G.world.atmosphere);
  controller.extForce.set(0, 0, 0); controller.frozen = false;
  G.world.enter(spawn);
  cam.snap(controller.pos, controller.yaw);
  audio.setMusic(G.world.music, id); audio.setAmbience(G.world.ambience);
  if (G.profileActive) { const P = G.state.p; P.world.last = id; if (!P.progress.visited.includes(id)) P.progress.visited.push(id); save(); }
}
let traveling = false;
async function travel(id, spawn = "start", p = {}) {
  if (traveling) return; traveling = true;
  ui.closePanel(true); G.paused = false; audio.setPaused(false); input.reset();
  audio.play("portal-enter"); $("#fade").classList.add("on");
  await new Promise((r) => setTimeout(r, 480)); ui.clearBanner();
  try { await loadWorld(id, spawn, p); }
  catch (e) { console.error(e); ui.toast("⚠️", "Couldn't open that world", "Returning to Aurora Junction."); await loadWorld("hub", "arrival"); }
  G.mode = "play"; showHud(true);
  setTimeout(() => $("#fade").classList.remove("on"), 120); traveling = false;
}

// ---------------------------------------------------------------- title / profiles / creator
function showTitle() {
  G.mode = "title"; G.profileActive = false; audio.setPaused(false); showHud(false); $("#title").hidden = false; ui.closePanel(true);
  avatar.root.visible = false; blob.visible = false;
  const last = G.slotInfo[settings.lastSlot]?.profile, any = SLOTS.some((s) => G.slotInfo[s]?.profile);
  $("#btnContinue").hidden = !last; $("#btnPlayNew").hidden = !!last;
  if (last) { const li = levelInfo(last.xp.total); $("#continueInfo").textContent = `${last.nickname} · Level ${li.level} · ◆ ${last.wallet.tokens}`; G.slot = settings.lastSlot; }
  $("#btnProfiles").querySelector("small").textContent = any ? "Switch or start a new profile" : "Up to 3 profiles on this device";
  audio.setMusic("title");
  setTimeout(() => (last ? $("#btnContinue") : $("#btnPlayNew")).focus({ preventScroll: true }), 50);
}
function startAudio() { audio.unlock(); }
// The site's shared play counter (js/play-counter.js): one "+1 for Roblux" per visit when someone starts playing.
// Nothing about the player is sent. Counted at most once per page load.
let playCounted = false;
function countPlay() { if (playCounted) return; playCounted = true; try { if (window.PlayCount) window.PlayCount.hit("roblux"); } catch (e) { /* offline is fine */ } }
async function continueGame(slot) {
  const info = G.slotInfo[slot]; if (!info?.profile) return;
  G.slot = slot; settings.lastSlot = slot; saveSettings(BRAND.storagePrefix, settings);
  await store.backup(slot, info.profile); // keep a safety copy each session
  G.state = new GameState(info.profile, stateHooks()); G.profileActive = true; avatar.build(G.state.p.look); countPlay();
  $("#title").hidden = true; avatar.root.visible = true; blob.visible = true;
  const last = G.state.p.world.last, w = worldById(last);
  await travel(w && w.status === "playable" ? last : "hub", w && w.id !== "hub" ? "start" : "arrival");
  ui.hud(G.state);
}
function newProfileFlow(slot) {
  G.slot = slot; G.pendingNew = true; $("#title").hidden = true; ui.closePanel(true);
  avatar.build(DEFAULT_LOOK); openCreator("new");
}
function openCreator(mode) {
  if (G.worldId !== "hub") { ui.toast("👕", "Wardrobe", "Visit the Wardrobe Pavilion in Aurora Junction to change your look."); return; }
  G.mode = "creator"; G.creatorMode = mode; ui.closePanel(true); G.paused = false; showHud(false); input.reset();
  const w = G.world.wardrobe; avatar.root.visible = true; blob.visible = true;
  avatar.root.position.copy(w.pos).setY(1.0); avatar.root.rotation.y = w.yaw; G.spin = w.yaw;
  creator.open(mode);
}
async function creatorDone(look, nickname) {
  if (G.creatorMode === "new") {
    const p = newProfile(nickname, look); G.state = new GameState(p, stateHooks()); G.profileActive = true; G.pendingNew = false; countPlay();
    settings.lastSlot = G.slot; saveSettings(BRAND.storagePrefix, settings);
    await store.save(G.slot, p); G.slotInfo[G.slot] = { profile: p };
    await travel("hub", "arrival"); ui.hud(G.state); return;
  }
  const changed = G.state.setLook(look); if (changed) G.state.achieve("new-look");
  avatar.build(G.state.p.look);
  G.mode = "play"; showHud(true);
  const w = G.world.wardrobe; controller.teleport(new THREE.Vector3(w.pos.x + 2.2, 0.62, w.pos.z), Math.PI / 2); cam.snap(controller.pos, controller.yaw);
  if (changed) ui.toast("👕", "Looking good!", "Your new look is saved.");
}
function profilesPanel() {
  const body = el("div", {}, el("p", {}, "Each profile has its own avatar, tokens and progress. Profiles are saved only in this browser on this device."));
  for (const s of SLOTS) {
    const p = G.slotInfo[s]?.profile, corrupt = G.slotInfo[s]?.corrupt;
    const info = p ? `Level ${levelInfo(p.xp.total).level} · ◆ ${p.wallet.tokens} · last played ${new Date(p.meta.updated).toLocaleDateString()}` : corrupt ? "This save could not be read (it was kept, not deleted)." : "Empty";
    const btns = el("div", { class: "row" });
    if (p) { btns.append(el("button", { class: "btn primary", onclick: () => { startAudio(); ui.closePanel(true); continueGame(s); } }, "Play")); btns.append(el("button", { class: "btn ghost", onclick: async () => { if (await ui.confirm("Delete " + p.nickname + "?", "This removes this profile's avatar, tokens and progress from this device. A backup copy stays in this browser until another profile replaces it. Export it first if you want to keep it.", "Delete", "Keep it")) { await store.backup(s, p); await store.remove(s); G.slotInfo[s] = { profile: null }; if (settings.lastSlot === s) settings.lastSlot = SLOTS.find((q) => G.slotInfo[q]?.profile) || "slot1"; saveSettings(BRAND.storagePrefix, settings); showTitle(); profilesPanel(); } else profilesPanel(); } }, "Delete")); }
    else btns.append(el("button", { class: "btn warm", onclick: () => { startAudio(); newProfileFlow(s); } }, "New profile"));
    body.append(el("div", { class: "slot" + (s === settings.lastSlot && p ? " cur" : "") }, el("div", {}, el("b", {}, p ? p.nickname : `Profile ${s.slice(-1)}`), el("small", {}, info)), btns));
  }
  ui.openPanel("Profiles", body);
}

// ---------------------------------------------------------------- pause & panels
function pause(on, keepPanel) {
  if (G.mode !== "play" || !G.world || (on && traveling)) return;
  G.paused = on; audio.setPaused(on); input.reset();
  if (!on) { ui.closePanel(true); return; }
  if (!keepPanel) pauseMenu();
}
function resume() { if (G.mode === "play") { G.paused = false; audio.setPaused(false); } }
function pauseMenu() {
  const inHub = G.worldId === "hub", W = G.world;
  const b = (icon, label, fn, cls = "") => el("button", { class: "btn " + cls, onclick: fn }, el("span", {}, icon), label);
  const grid = el("div", { class: "pause-grid" },
    b("▶", "Resume", () => pause(false), "primary"),
    !inHub ? b("🏠", "Return to Hub", async () => { if (W.activeRun && W.activeRun() && !(await ui.confirm("Leave this run?", "Your current run's time won't count. Medallions you already found stay collected.", "Leave", "Keep playing"))) return pauseMenu(); travel("hub", W.id === "wonderworks-park" ? "wonderworks" : W.id === "summit-rescue" || W.id === "redbank-creek" ? "rescue-post" : "portal"); }) : null,
    W.isCourse ? b("↺", W.isRace ? "Restart race" : "Restart run", () => { W.restart(); pause(false); }) : null,
    W.isCourse && !(W.isRace && !W.activeRun()) ? b("⚑", W.isRace ? "Put car back on the road" : "Back to checkpoint", () => { W.respawn(); pause(false); }) : null,
    ...(W.pauseItems ? W.pauseItems().map(([i, l, f]) => b(i, l, () => { pause(false); f(); })) : []),
    W.isCourse && !W.isRace && W.togglePractice ? b("🎯", W.practice ? "Switch to timed run" : "Practice mode (no timer)", () => { W.togglePractice(); pause(false); }) : null,
    inHub ? b("👕", "Wardrobe", () => openCreator("wardrobe")) : null,
    inHub ? b("🏠", "Go to my home", () => travel("home", "door")) : null,
    inHub && G.state.p.progress.tutorial === "pending" ? b("⏭", "Skip the tour", () => { W.skipTour(); pause(false); }) : null,
    b("🏆", "Achievements", () => ui.openPanel("Achievements", ui.achievementsBody(G.state), { onClose: pauseMenu })),
    b("🗺", "Map", () => mapPanel()),
    b("🎮", "Controls", () => ui.openPanel("How to Play", ui.helpBody(input.isTouch, settings.keys), { onClose: pauseMenu })),
    b("⚙", "Settings", () => settingsPanel(pauseMenu)),
    b("💾", "Save Backup", () => savesPanel()),
    b("🚪", "Quit to title", async () => { if (W.activeRun && W.activeRun() && !(await ui.confirm("Quit this run?", "Your current run's time won't count.", "Quit", "Keep playing"))) return pauseMenu(); await flushSave(); G.paused = false; G.slotInfo = await readSlots(); await loadWorld("hub", "arrival"); showTitle(); }),
  );
  const P = G.state.p, li = levelInfo(P.xp.total);
  ui.openPanel("Paused", el("div", {}, el("p", {}, `${P.nickname} · Level ${li.level} · ◆ ${P.wallet.tokens} Lux Tokens · ${Object.keys(P.achievements).length} achievements`), grid), { onClose: () => pause(false) });
}
async function flushSave() { clearTimeout(saveTimer); if (G.profileActive) { G.state.p.meta.updated = Date.now(); await store.save(G.slot, G.state.p); } }
function settingsPanel(back) {
  const body = ui.settingsBody(settings, (key) => {
    saveSettings(BRAND.storagePrefix, settings);
    if (["master", "music", "sfx", "muted"].includes(key)) audio.setVolumes(settings);
    if (key === "quality") { G.qualityOverride = null; applyQuality(); if (G.world) renderer.setAtmosphere(G.world.atmosphere); ui.toast("⚙", "Graphics: " + renderer.q.label, "Changed. Pick Low if the game feels slow."); }
    if (key === "showFps") $("#fps").hidden = !settings.showFps;
    if (key === "bigText") document.documentElement.classList.toggle("big-text", !!settings.bigText);
    if (key === "reducedMotion") { particles.reduced = settings.reducedMotion; particles.mult = renderer.q.particles * (settings.reducedMotion ? 0.5 : 1); }
  });
  ui.openPanel("Settings", body, { onClose: back || (() => {}) });
}
function savesPanel() {
  const P = G.state.p;
  const file = el("input", { type: "file", accept: ".json,application/json,text/plain", hidden: true });
  file.addEventListener("change", async () => {
    const f = file.files[0]; if (!f) return;
    if (f.size > 256 * 1024) { ui.toast("⚠️", "That file is too big", "Saves are small text files."); return; }
    const text = await f.text(); let prof;
    try { prof = importText(text); } catch (e) { audio.play("error"); ui.openPanel("Couldn't load that file", el("div", {}, el("p", {}, e.message + " Nothing was changed."), el("div", { class: "row end" }, el("button", { class: "btn", onclick: savesPanel }, "OK"))), { narrow: true, onClose: pauseMenu }); return; }
    if (!(await ui.confirm("Replace this profile?", `Load "${prof.nickname}" (Level ${levelInfo(prof.xp.total).level}, ◆ ${prof.wallet.tokens}) into this profile slot? Your current profile "${P.nickname}" is kept as a backup copy in this browser.`, "Load backup", "Cancel"))) return savesPanel();
    await store.backup(G.slot, G.state.p); await store.save(G.slot, prof); G.slotInfo[G.slot] = { profile: prof };
    G.state = new GameState(prof, stateHooks()); avatar.build(prof.look); ui.hud(G.state);
    await travel("hub", "arrival"); ui.toast("💾", "Backup loaded", `Welcome back, ${prof.nickname}!`);
  });
  const body = el("div", {},
    el("p", {}, "Your progress is saved automatically, but only in this browser on this device. Clearing browsing data, using a private window, or switching computers starts fresh. Download a backup file to keep a copy you can load later — it's a plain text file with no personal information."),
    el("div", { class: "row" },
      el("button", { class: "btn primary", onclick: () => { const blobF = new Blob([exportText(P)], { type: "application/json" }); const a = el("a", { href: URL.createObjectURL(blobF), download: `roblux-save-${P.nickname.replace(/\s+/g, "-")}.json` }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); ui.toast("💾", "Backup downloaded", "Keep the file somewhere safe."); } }, "⬇ Download backup"),
      el("button", { class: "btn", onclick: () => file.click() }, "⬆ Load a backup"), file),
    el("h3", {}, "Start over"),
    el("p", {}, "Resetting erases this profile's tokens, items and progress. A backup copy is kept in this browser."),
    el("button", { class: "btn danger", onclick: async () => { if (await ui.confirm("Reset this profile?", `Erase all of ${P.nickname}'s progress and start again? This can't be undone (except by loading a backup file).`, "Reset", "Cancel")) { await store.backup(G.slot, P); await store.remove(G.slot); G.slotInfo[G.slot] = { profile: null }; G.profileActive = false; await loadWorld("hub", "arrival"); showTitle(); } else savesPanel(); } }, "Reset profile"));
  ui.openPanel("Save Backup", body, { onClose: pauseMenu });
}
function mapPanel() {
  if (!G.world || traveling) return;
  if (G.world.mapPanel) { G.world.mapPanel(); return; }
  if (G.worldId !== "hub") {
    const W = G.world, wd = worldById(G.worldId) || {}; const SECTIONS = { "meadow-run": ["Stepping stones", "Balance beams", "Moving platforms", "Bounce pad to the high meadow", "Crumbly bridge", "Sweeper log + updraft fan", "Spiral climb to the Summit Bell"], "canyon-crossing": ["Glow bridge (panels vanish in a wave)", "Spinning stones", "Swing bridge", "Windy steps", "Cross sweeper + lift", "Crumbling stairs to the Sunset Bell"], "stormspire-summit": ["Gusty beams", "Vanishing panels + slider", "Storm wheel", "Swing bridge", "Updraft ladder", "Crumbling stairs + lift to the Storm Bell"] };
    const body = el("div", {}, el("p", {}, `${wd.short || "This course"}: follow the glowing arrows. Each flag is a checkpoint — fall off and you'll pop back at the last one.`),
      el("ol", {}, ...(SECTIONS[G.worldId] || []).map((s) => el("li", {}, s))),
      el("div", { class: "row end" }, el("button", { class: "btn", onclick: () => travel("hub", "portal") }, "Return to Aurora Junction"), el("button", { class: "btn primary", onclick: () => pause(false) }, "Back to the run")));
    void W; ui.openPanel("Course map", body, { onClose: () => pause(false) }); G.paused = true; return;
  }
  const c = el("canvas", { id: "mapCanvas", width: 640, height: 512 }); const x = c.getContext("2d"); const P = G.state.p, W = G.world;
  const S = 4.4, ox = 320, oz = 250, tx = (v) => ox + v * S, tz = (v) => oz + v * S;
  x.fillStyle = "#2f5a3a"; x.beginPath(); x.arc(ox, oz, 64 * S, 0, 7); x.fill();
  x.fillStyle = "#cfc6d6"; x.beginPath(); x.arc(ox, oz, 24 * S, 0, 7); x.fill();
  x.fillStyle = "#7fd0ff"; x.beginPath(); x.arc(ox, oz, 6.3 * S, 0, 7); x.fill();
  x.strokeStyle = "#b39f86"; x.lineWidth = 4 * S; for (const a of [-0.5, 0.5, 0.25, -0.25, 0.75]) { x.beginPath(); x.moveTo(ox, oz); x.lineTo(ox + Math.cos(a * Math.PI) * 44 * S, oz + Math.sin(a * Math.PI) * 44 * S); x.stroke(); }
  x.font = "bold 15px Nunito, sans-serif"; x.textAlign = "center";
  for (const pl of W.places) { const found = pl.known || P.progress.discovered.includes(pl.id); x.fillStyle = found ? "#ffd27a" : "#7a86a8"; x.beginPath(); x.arc(tx(pl.x), tz(pl.z), 9, 0, 7); x.fill(); x.fillStyle = "#fff4dc"; x.strokeStyle = "rgba(13,22,48,.9)"; x.lineWidth = 4; x.strokeText(found ? pl.name : "???", tx(pl.x), tz(pl.z) - 14); x.fillText(found ? pl.name : "???", tx(pl.x), tz(pl.z) - 14); }
  x.fillStyle = "#37d6c6"; x.fillText("Portals", tx(0), tz(-23));
  const pp = controller.pos; x.save(); x.translate(tx(pp.x), tz(pp.z)); x.rotate(-controller.yaw + Math.PI); x.fillStyle = "#ff8a3a"; x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -11); x.lineTo(8, 8); x.lineTo(0, 4); x.lineTo(-8, 8); x.closePath(); x.fill(); x.stroke(); x.restore();
  const travelBtns = el("div", { class: "row" }, ...W.places.filter((pl) => pl.known || P.progress.discovered.includes(pl.id)).map((pl) => el("button", { class: "btn", onclick: () => { ui.closePanel(true); G.paused = false; audio.setPaused(false); audio.play("whoosh"); flash(); controller.teleport(pl.spawn.pos, pl.spawn.yaw); cam.snap(controller.pos, controller.yaw); } }, "→ " + pl.name)));
  ui.openPanel("Aurora Junction map", el("div", {}, c, el("h3", {}, "Fast travel (places you've discovered)"), travelBtns, el("p", {}, `Lumen Shards found: ${P.progress.hubShards.length}/8`)), { onClose: () => pause(false) });
  G.paused = true;
}
// Portal card: one row per course in the portal's group (locked courses say how to unlock them).
function openPortal(entry) {
  G.paused = true; audio.setPaused(true);
  const P = G.state.p, medalName = (m) => (m && m !== "none" ? { gold: "🥇 Gold", silver: "🥈 Silver", bronze: "🥉 Bronze" }[m] : "—");
  const body = el("div", { class: "portal-card" }, el("p", {}, entry.worlds.length > 1 ? "Pick a course. Each one unlocks after you finish the one before it." : entry.lead.objective));
  let first = true;
  if (entry.lead.kind === "life") {
    const cv = P.progress.cove || { jobs: {}, shells: [], quests: [] }, jobs = Object.values(cv.jobs || {}).reduce((a, b) => a + b, 0);
    body.append(el("div", { class: "course-row" }, el("div", { class: "cr-top" }, el("b", {}, "Cove Life"), el("span", { class: "tag" }, "Relaxed")),
      el("p", {}, "Three jobs (parcels, park, café) pay ◆ 20–30 each time. Help two neighbours, find 8 sea shells, and shop for seaside decor for your home."),
      el("div", { class: "stats" }, el("div", { class: "stat" }, el("small", {}, "Jobs done"), String(jobs)), el("div", { class: "stat" }, el("small", {}, "Sea shells"), `${(cv.shells || []).length}/8`), el("div", { class: "stat" }, el("small", {}, "Favours"), `${(cv.quests || []).length}/2`)),
      el("div", { class: "row" }, el("button", { class: "btn warm", autofocus: true, onclick: () => { ui.closePanel(true); travel("cove-life", "start"); } }, "▶ Visit Cove Life"))));
    body.append(el("div", { class: "row end" }, el("button", { class: "btn ghost", onclick: () => ui.closePanel() }, "Close")));
    ui.openPanel(entry.title, body, { onClose: resume }); return;
  }
  if(entry.lead.kind === "explore" && entry.lead.status === "playable") {
    body.append(el("div", {class:"row end"}, el("button", {class:"btn ghost", onclick:()=>ui.closePanel()}, "Close"),
      el("button", {class:"btn warm", autofocus:true, onclick:()=>{ui.closePanel(true);travel(entry.lead.id,"start");}}, "▶ " + (entry.lead.cta || "Explore " + entry.lead.short))));
    ui.openPanel(entry.title, body, {onClose:resume}); return;
  }
  const racing = entry.lead.kind === "racing";
  if (racing) { body.firstChild.textContent = "Pick a track. Race 4 computer drivers, or do a time trial on your own. Each track unlocks after you finish the one before it."; body.append(el("div", { class: "row" }, el("button", { class: "btn", onclick: () => garagePanel(entry) }, "🔧 Garage — car, paint & wheels"))); }
  for (const w of entry.worlds) {
    if (w.status !== "playable") continue;
    if (racing) {
      const tr = TRACKS[w.track], rr = P.progress.races[w.track] || {}, open = isUnlocked(w, P.progress), req = w.requires ? worldById(w.requires) : null;
      const btns = open ? el("div", { class: "row" }, el("button", { class: "btn", onclick: () => { ui.closePanel(true); travel(w.id, "start", { mode: "trial" }); } }, "⏱ Time trial"), el("button", { class: "btn warm", autofocus: first, onclick: () => { ui.closePanel(true); travel(w.id, "start", { mode: "race" }); } }, "🏁 Race")) : el("div", { class: "lock" }, `🔒 Finish a race or time trial on ${req ? req.short : "the track before"} to unlock`);
      if (open) first = false;
      body.append(el("div", { class: "course-row" + (open ? "" : " locked") }, el("div", { class: "cr-top" }, el("b", {}, w.short), el("span", { class: "tag" }, w.difficulty)), el("p", {}, w.objective),
        el("div", { class: "stats" }, el("div", { class: "stat" }, el("small", {}, "Best finish"), rr.bestPlace ? ["🥇 1st", "🥈 2nd", "🥉 3rd", "4th", "5th"][rr.bestPlace - 1] : "—"), el("div", { class: "stat" }, el("small", {}, "Best lap"), rr.bestLap != null ? fmtTime(rr.bestLap) : "—"), el("div", { class: "stat" }, el("small", {}, "Time trial"), rr.trialBest != null ? `${fmtTime(rr.trialBest)} ${medalName(rr.trialMedal)}` : "—"), el("div", { class: "stat" }, el("small", {}, "Trial goals"), `🥇 ${fmtTime(tr.trial.gold)} · 🥈 ${fmtTime(tr.trial.silver)} · 🥉 ${fmtTime(tr.trial.bronze)}`)),
        el("p", { class: "fine" }, `${tr.laps} laps · first race pays 30–60 tokens by place · first win +20`), btns));
      continue;
    }
    const rec = P.progress.parkour[w.id] || {}, open = isUnlocked(w, P.progress), M = w.medals || {};
    const req = w.requires ? worldById(w.requires) : null;
    const btns = open ? el("div", { class: "row" }, el("button", { class: "btn", onclick: () => { ui.closePanel(true); travel(w.id, "start", { practice: true }); } }, "Practice"), el("button", { class: "btn warm", autofocus: first, onclick: () => { ui.closePanel(true); travel(w.id, "start"); } }, "▶ Play")) : el("div", { class: "lock" }, `🔒 Finish ${req ? req.short : "the course before"} to unlock`);
    if (open) first = false;
    body.append(el("div", { class: "course-row" + (open ? "" : " locked") },
      el("div", { class: "cr-top" }, el("b", {}, w.short), el("span", { class: "tag" }, w.difficulty)),
      el("p", {}, w.objective),
      el("div", { class: "stats" },
        el("div", { class: "stat" }, el("small", {}, "Your best"), rec.best != null ? fmtTime(rec.best) : "—"),
        el("div", { class: "stat" }, el("small", {}, "Best medal"), medalName(rec.bestMedal)),
        el("div", { class: "stat" }, el("small", {}, "Medallions"), `${(rec.medallions || []).length}/3`),
        el("div", { class: "stat" }, el("small", {}, "Goals"), M.gold ? `🥇 ${fmtTime(M.gold)} · 🥈 ${fmtTime(M.silver)} · 🥉 ${fmtTime(M.bronze)}` : "")),
      el("p", { class: "fine" }, w.rewards || ""), btns));
  }
  body.append(el("div", { class: "row end" }, el("button", { class: "btn ghost", onclick: () => ui.closePanel() }, "Not now")));
  ui.openPanel(entry.title, body, { onClose: () => { G.paused = false; audio.setPaused(false); } });
}
// Garage: pick a car body, paint and wheels (cosmetic only; the three cars are balanced). Buying uses GameState.
function garagePanel(entry) {
  const P = G.state.p, sel = P.garage.sel, body = el("div", {});
  body.append(el("p", {}, `Cars handle a little differently but are balanced overall. Paint and wheels only change looks. You have ◆ ${P.wallet.tokens}.`));
  for (const kind of ["car", "paint", "wheels"]) {
    body.append(el("h3", {}, { car: "Car", paint: "Paint", wheels: "Wheels" }[kind]));
    const grid = el("div", { class: "garage-grid" });
    for (const it of GARAGE.filter((g) => g.kind === kind)) {
      const owned = G.state.ownsGarage(it.id), on = sel[kind] === it.id;
      const sw = kind === "paint" ? el("span", { class: "swatch", style: `background:${["#2f6fe0", "#e2453c", "#2fa86a", "#f2b632", "#8a5ad8", "#ef7fae", "#1fb3b0", "#f4f1ea", "#343a4a", "#e9853a", "#c9a227", "#5ad6ff"][it.value]}` }) : el("span", { class: "gicon" }, kind === "car" ? "🏎️" : "⚙️");
      const sub = kind === "car" ? `${CAR_BODIES[it.value].name}: ${it.desc}` : (owned ? (on ? "Equipped" : "Owned") : it.unlock ? "🔒 " + (({ "volt-winner": "Win a race", "volt-champion": "Win on all 3 tracks", "volt-time-gold": "Gold time trial" })[it.unlock] || "Achievement") : `◆ ${it.price}`);
      grid.append(el("button", { class: "garage-item" + (on ? " on" : "") + (owned ? "" : " locked"), onclick: async () => {
        if (!owned) { if (it.unlock) { ui.toast("🔒", it.name, sub.replace("🔒 ", "Unlock: ")); return; } const ok = await ui.confirm(`Buy ${it.name}?`, `This costs ◆ ${it.price} Lux Tokens (you have ${P.wallet.tokens}).`, "Buy it", "Not now"); if (!ok) return garagePanel(entry); const r = G.state.buyGarage(it.id); if (!r.ok) { ui.toast("◆", "Not enough Lux Tokens", `${it.name} costs ${it.price}.`); return garagePanel(entry); } audio.play("purchase"); }
        G.state.setGarage({ [kind]: it.id }); audio.play("equip"); garagePanel(entry);
      } }, sw, el("b", {}, it.name), el("small", {}, sub)));
    }
    body.append(grid);
  }
  body.append(el("div", { class: "row end" }, el("button", { class: "btn primary", onclick: () => openPortal(entry) }, "← Back to tracks")));
  ui.openPanel("Volt Garage", body, { onClose: () => { G.paused = false; audio.setPaused(false); } });
}
function showResults(r, actions) {
  G.paused = true; runHud(null);
  const medal = r.medal || "none";
  const body = el("div", { class: "results" },
    el("div", { class: "big" }, fmtTime(r.time)),
    el("div", { class: "row" }, el("span", { class: "medal " + medal }, r.practice ? "Practice run" : medal === "none" ? "No medal yet" : `${{ gold: "🥇", silver: "🥈", bronze: "🥉" }[medal]} ${medal[0].toUpperCase() + medal.slice(1)} medal`), r.newBest ? el("span", { class: "medal gold" }, "⏱ New personal best!") : null),
    el("p", {}, r.practice ? "Practice runs don't give rewards. Ready for a timed run?" : `Best: ${fmtTime(Math.min(r.time, r.prevBest ?? Infinity))} · Gold ${fmtTime(r.medalTimes.gold)} · Silver ${fmtTime(r.medalTimes.silver)} · Bronze ${fmtTime(r.medalTimes.bronze)}`),
    r.rewards && r.rewards.length ? el("ul", { class: "reward-list" }, ...r.rewards.map((w) => el("li", {}, el("span", {}, w.label), el("b", {}, `◆ +${w.tokens}  ·  +${w.xp} XP`)))) : (!r.practice ? el("p", {}, "No new rewards this time — beat your best or a medal time to earn more.") : null),
    el("div", { class: "row end" }, el("button", { class: "btn", onclick: () => { ui.closePanel(true); actions.hub(); } }, "🏠 Return to Hub"), el("button", { class: "btn warm", autofocus: true, onclick: () => { ui.closePanel(true); G.paused = false; actions.retry(); } }, r.practice ? "▶ Timed run" : "↺ Run again")));
  if (r.practice) body.querySelector(".btn.warm").onclick = () => { ui.closePanel(true); G.paused = false; if (G.world.practice) G.world.togglePractice(); else actions.retry(); };
  ui.openPanel(`${r.courseName} complete!`, body, { closable: false });
  audio.play(medal !== "none" ? "medal" : "token");
}
function raceHud(d) {
  const h = $("#raceHud"); $("#hud").classList.toggle("running", !!d); if (!d) { h.hidden = true; return; } h.hidden = false;
  $("#rhPos").textContent = d.pos; $("#rhLap").textContent = d.lap; $("#rhTime").textContent = d.time; $("#rhBest").textContent = "Best lap " + d.best;
  $("#rhSpeed").textContent = d.speed; $("#rhCharge").style.width = Math.round(Math.min(1, d.charge) * 100) + "%"; $("#rhCharge").classList.toggle("hot", d.charge > 0.32); h.classList.toggle("boost", d.boosting);
  $("#rhWrong").hidden = !d.wrong;
}
function runHud(d) {
  G.runData = d; $("#hudRun").hidden = !d; $("#hud").classList.toggle("running", !!d); if (!d) return;
  $("#runCp").hidden = !!d.medalWord && !d.cps; $("#runMed").hidden = !!d.medalWord && !d.medalsTotal;
  $("#runTime").textContent = d.practice ? "Practice" : fmtTime(d.time); $("#runCp").textContent = `Checkpoint ${d.cp}/${d.cps}`; $("#runMed").textContent = d.medalWord ? `${d.medalWord} ${d.medals}/${d.medalsTotal}` : `Medallions ${d.medals}/3`; $("#runGoal").textContent = d.goal;
}
function flash() { const f = $("#fade"); f.style.transition = "opacity .12s"; f.classList.add("on"); setTimeout(() => { f.classList.remove("on"); setTimeout(() => (f.style.transition = ""), 300); }, 140); }
function showHud(on) {
  const W = G.world, race = !!(W && W.isRace), rs = $("#tcReset"), jb = $("#tcJump");
  rs.hidden = !(W && W.isCourse); rs.setAttribute("aria-label", race ? "Put the car back on the road" : "Back to the last checkpoint");
  jb.textContent = race ? "Drift" : "⤒"; jb.setAttribute("aria-label", race ? "Drift" : "Jump"); jb.classList.toggle("word", race);
  $(".tc-act").hidden = race; document.documentElement.classList.toggle("touch-on", input.isTouch);
  $("#hud").hidden = !on; $("#hud").classList.toggle("touch-hud", input.isTouch); $("#touch").hidden = !(on && input.isTouch); $("#fps").hidden = !(on && settings.showFps); if (!on) { ui.prompt(null); G.near = null; }
}

// ---------------------------------------------------------------- player events → sound & particles
function onPlayerEvent(name, d) {
  if (name === "jump") { audio.play("jump"); }
  else if (name === "land") { audio.play("land", { vol: Math.min(1, 0.3 + d.speed / 18) }); if (d.speed > 9) particles.dust(controller.pos.clone(), Math.round(d.speed / 2)); }
  else if (name === "step") { audio.play("step-" + (d.surface === "grass" ? "grass" : d.surface === "wood" ? "wood" : "stone"), { vol: d.run ? 0.55 : 0.4 }); if (d.run && d.surface !== "stone" && Math.random() < 0.5) particles.dust(controller.pos.clone(), 2); }
  else if (name === "bounce") { audio.play("bounce"); particles.sparkle(controller.pos.clone(), [0xffb04a, 0xfff2a8], 16); }
  else if (name === "fell") { if (G.world && G.world.onFall) G.world.onFall(); else { controller.respawn(); flash(); } }
  else if (name === "respawn") { audio.play("respawn"); cam.snap(controller.pos, controller.yaw); }
}

// The builder is optional: keep the walkable park loaded and return to the same spot.
let parkOpen = false;
function wonderworksSaveKey() {
  return BRAND.storagePrefix + "-wonderworks-v1-" + G.slot + "-" + G.state.p.meta.created;
}
function openWonderworks(refreshPark) {
  if (parkOpen || G.mode !== "play" || G.worldId !== "wonderworks-park") return;
  const dialog = $("#wonderworks-overlay");
  if (!dialog) return;
  const holder = $("#wonderworks-holder"), exit = $("#wonderworks-return");
  const frame = document.createElement("iframe");
  frame.title = "Wonderworks Park builder";
  frame.dataset.graphics = G.quality;
  frame.dataset.saveKey = wonderworksSaveKey();
  frame.src = "wonderworks/index.html";
  parkOpen = true;
  ctx.pauseFor(true);
  holder.append(frame);
  dialog.showModal();
  exit.focus();
  function leave() {
    frame.remove();
    if (dialog.open) dialog.close();
    parkOpen = false;
    input.reset();
    ctx.pauseFor(false);
    refreshPark?.();
    $("#game").focus({preventScroll:true});
  }
  exit.onclick = leave;
  dialog.oncancel = event => { event.preventDefault(); leave(); };
}

// ---------------------------------------------------------------- input wiring
function bindGlobal() {
  $("#btnContinue").onclick = () => { startAudio(); continueGame(settings.lastSlot); };
  $("#btnPlayNew").onclick = () => { startAudio(); newProfileFlow(SLOTS.find((s) => !G.slotInfo[s]?.profile) || "slot1"); };
  $("#btnProfiles").onclick = () => { startAudio(); profilesPanel(); };
  $("#btnSettings").onclick = () => { startAudio(); settingsPanel(); };
  $("#btnHelp").onclick = () => { startAudio(); ui.openPanel("How to Play", ui.helpBody(input.isTouch, settings.keys)); };
  input.on("pad", (what) => { startAudio(); if (G.mode !== "play" || parkOpen) return; if (what === "pause") { if (ui.isOpen()) { if (ui.panelEsc !== false) ui.closePanel(); } else pause(!G.paused); } if (what === "map" && !G.paused && !ui.isOpen()) { pause(true, true); mapPanel(); } });
  input.on("device", () => { if (G.mode === "play") showHud(true); G.nearLabel = null; /* redraw the prompt with the right button name */ });
  padNav = new PadNav(() => { // B button: back out of whatever is open
    if (ui.isOpen()) { if (ui.panelEsc !== false) ui.closePanel(); } else if (G.mode === "decorate") G.world.onKey({ code: "Escape" });
  });
  $("#btnPause").onclick = () => pause(true);
  $("#btnMap").onclick = () => { pause(true, true); mapPanel(); };
  document.addEventListener("pointerdown", startAudio, { once: true });
  input.on("key", (e) => {
    if (parkOpen) return;
    startAudio();
    if (G.mode === "decorate") { if (!ui.isOpen() && G.world && G.world.onKey) G.world.onKey(e); else if (e.code === "Escape" && ui.isOpen()) ui.closePanel(); return; }
    if (e.code === "Escape") {
      if (G.mode === "creator") return; // creator uses its own buttons
      if (ui.isOpen()) { if (ui.panelEsc !== false && $("#panelClose").hidden === false) ui.closePanel(); return; }
      if (G.mode === "play") pause(!G.paused);
    }
    if (G.mode === "play" && !G.paused && !ui.isOpen()) {
      if (e.code === (settings.keys.map || "KeyM")) { pause(true, true); mapPanel(); }
      if (e.code === "KeyC") cam.snap(controller.pos, controller.yaw);
    }
  });
  window.addEventListener("resize", () => { renderer.resize(); particles.setScale(window.innerHeight); });
  particles.setScale(window.innerHeight);
  window.addEventListener("blur", () => { if (G.mode === "play" && !G.paused && !window.__rxNoBlur) pause(true); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && G.mode === "play" && !G.paused && !window.__rxNoBlur) pause(true); if (document.hidden) flushSave(); });
  window.addEventListener("pagehide", () => flushSave());
  setInterval(() => { if (G.mode === "play" && G.profileActive && !G.paused) { G.state.p.meta.playTime += 30; save(); } }, 30000);
}

// ---------------------------------------------------------------- the one loop
let last = performance.now(), acc = 0, fpsT = 0, fpsN = 0;
const _ray = new THREE.Vector3(), _down = new THREE.Vector3(0, -1, 0), _a = new THREE.Vector3(), _look = new THREE.Vector3();
function loop(now) {
  requestAnimationFrame(loop);
  const frameSeconds = (now - last) / 1000; let dt = frameSeconds; last = now;
  if (parkOpen) { if (input.uiPad(0).b) $("#wonderworks-return").click(); return; } // B leaves the park builder
  if (dt > 0.25) dt = 0.25; if (dt <= 0) return;
  G.time += dt; K.tickKit(dt);
  fpsT += dt; fpsN++; if (fpsT >= 0.5) { const f = fpsN / fpsT; G.fps = f; if (settings.showFps) $("#fps").textContent = `${f.toFixed(0)} fps · ${renderer.q.label}`; autoQuality(f, fpsT); fpsT = 0; fpsN = 0; }
  const W = G.world;
  menuPad(dt);
  if (G.mode === "title" && W) {
    const shot = W.titleCamera(G.time, settings.reducedMotion);
    if (shot) { renderer.camera.position.copy(shot.pos); renderer.camera.lookAt(shot.look); }
    W.frame(dt, G.time);
  } else if (G.mode === "creator" && W) {
    const w = W.wardrobe, d = input.takeCamera();
    G.spin += d.dx * 0.01; avatar.root.rotation.y += (G.spin - avatar.root.rotation.y) * Math.min(1, dt * 10);
    // frame the avatar on the right of the screen (panel on the left) or top (panel at the bottom on phones)
    const narrow = window.innerWidth < 700; const cp = w.camPos; renderer.camera.position.set(cp.x + (narrow ? 1.4 : 0), cp.y + (narrow ? -0.2 : 0), cp.z);
    _look.set(w.pos.x, narrow ? 0.3 : 1.55, w.pos.z + (narrow ? 0 : 0.95)); renderer.camera.lookAt(_look);
    avatar.animate(dt, { speed: 0, grounded: true });
    blob.position.set(avatar.root.position.x, avatar.root.position.y + 0.02, avatar.root.position.z); blob.material.opacity = 0.38; blob.scale.setScalar(1);
    W.frame(dt, G.time);
  } else if (G.mode === "decorate" && W) {
    const shot = W.cameraShot(); renderer.camera.position.lerp(shot.pos, Math.min(1, dt * 5)); renderer.camera.lookAt(shot.look);
    if (W.hideBlob) blob.visible = false;
    avatar.animate(dt, { speed: 0, grounded: true }); W.frame(dt, G.time);
  } else if (G.mode === "play" && W) {
    if (!G.paused && !ui.isOpen()) {
      acc += dt; let steps = 0;
      while (acc >= STEP && steps < 5) {
        const inp = input.sample(settings);
        if (inp.reset && W.isCourse && !W.isRace) W.respawn();
        if (inp.reset && !W.isCourse && input.device === "pad" && !$("#btnAction").hidden) { $("#btnAction").click(); acc = 0; break; } // Y = the button at the top right
        controller.step(STEP, inp, cam.yaw);
        W.update(STEP, inp);
        if (W.killY != null && controller.pos.y < W.killY && !controller.frozen) onPlayerEvent("fell");
        if (inp.interact && G.near) { audio.play("interact"); G.near.act(); }
        acc -= STEP; steps++;
      }
      if (steps >= 5) acc = 0; // after a stall, don't try to catch up forever
      W.presentationStep?.(frameSeconds);
      const d = input.takeCamera(); cam.input(d, settings); if (W.cameraMoved && (d.dx || d.dy)) W.cameraMoved(Math.hypot(d.dx, d.dy) * 0.004);
      findInteract();
    } else { input.takeCamera(); acc = 0; }
    if (W.drivesCamera) { // racing: the world places the avatar (in its car) and runs a chase camera
      blob.visible = false; W.frame(dt, G.time); W.cameraFrame(dt, renderer.camera); renderer.followShadow(W.shadowTarget()); particles.update(dt); renderer.render(dt); return;
    }
    const alpha = Math.min(1, acc / STEP);
    avatar.root.position.lerpVectors(controller.prev, controller.pos, alpha);
    let dy = controller.yaw - controller.prevYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); avatar.root.rotation.y = controller.prevYaw + dy * alpha;
    if (!G.paused) avatar.animate(dt, { speed: controller.speed, grounded: controller.grounded || controller.airTime < 0.08, vy: controller.vel.y, landT: controller.landTimer, landImpact: controller.landImpact });
    cam.update(dt, avatar.root.position, controller.speed, controller.yaw, { autoCamera: settings.autoCamera && !settings.reducedMotion ? settings.autoCamera : settings.autoCamera });
    const view = W.viewShot?.();
    if (view) { renderer.camera.position.copy(view.eye); renderer.camera.lookAt(view.target); }
    // contact shadow under the player (helps judge jumps)
    _ray.copy(avatar.root.position).y += 0.3; const hit = physics.raycast(_ray, _down, 30, null);
    if (hit) { const h = hit.t - 0.3; blob.visible = true; blob.position.set(_ray.x, _ray.y - hit.t + 0.03, _ray.z); const k = Math.max(0, 1 - h / 12); blob.material.opacity = 0.42 * k; blob.scale.setScalar(0.8 + (1 - k) * 0.6); } else blob.visible = false;
    W.frame(dt, G.time);
    renderer.followShadow(avatar.root.position);
  }
  particles.update(dt);
  renderer.render(dt);
}
// While a menu is up, the controller moves around the menu instead of the character.
function menuPad(dt) {
  const open = ui.isOpen(); if (G.mode === "play" && !open && !G.paused) return;
  const p = input.uiPad(dt); if (input.device === "pad") document.documentElement.classList.add("pad-nav");
  if (!open && G.mode === "decorate" && G.world.onPad && G.world.onPad(p, dt)) return;
  padNav.update(open ? $("#panel") : G.mode === "title" ? $("#title") : G.mode === "creator" ? $("#creator") : G.mode === "decorate" ? $("#decorTray") : null, p);
}
function findInteract() {
  const p = controller.pos; let best = null, bd = 1e9;
  for (const o of G.interacts) { if (o.enabled && !o.enabled()) continue; const d = Math.hypot(p.x - o.pos.x, p.z - o.pos.z); if (d < o.radius && Math.abs(p.y - o.pos.y) < 3 && d < bd) { bd = d; best = o; } }
  const label = best ? best.label : null;
  if (best !== G.near || label !== G.nearLabel) { G.near = best; G.nearLabel = label; ui.prompt(label, input.device === "pad" ? "B" : input.isTouch ? "Use" : keyLabel(settings.keys.interact)); }
}
function autoQuality(fps, span) {
  if (settings.quality !== "auto" || G.mode !== "play" || G.paused || !G.world) { G.lowFpsT = 0; return; }
  if (fps < 26) G.lowFpsT += span; else G.lowFpsT = Math.max(0, G.lowFpsT - span);
  if (G.lowFpsT > 6) { const order = ["low", "medium", "high"], i = order.indexOf(G.quality); if (i > 0) { G.qualityOverride = order[i - 1]; applyQuality(); renderer.setAtmosphere(G.world.atmosphere); ui.toast("⚙", "Graphics set to " + renderer.q.label, "To keep the game smooth. Change it any time in Settings."); } G.lowFpsT = -1e9; }
}

// test hooks (used by tests/ and manual QA; harmless in normal play)
// Deterministic simulation for automated tests: runs n fixed steps right now with scripted input.
function simSteps(n, inputFn) {
  const W = G.world; for (let i = 0; i < n; i++) { const inp = Object.assign({ x: 0, y: 0, jump: false, jumpPressed: false, sprint: false, interact: false, reset: false }, inputFn ? inputFn(i, controller) : {}); controller.step(STEP, inp, cam.yaw); W.update(STEP, inp); if (W.killY != null && controller.pos.y < W.killY) onPlayerEvent("fell"); G.time += STEP; }
}
window.__rx = { G, sim: simSteps, get renderer() { return renderer; }, get ctx() { return ctx; }, get controller() { return controller; }, get state() { return G.state; }, travel, continueGame, newProfileFlow, pause, get input() { return input; }, get physics() { return physics; }, get cam() { return cam; }, MOVE };
boot();
