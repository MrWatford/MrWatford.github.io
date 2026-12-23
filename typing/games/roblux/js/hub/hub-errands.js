// Roblux — the hub notice board and its three errands: the models, sounds and conversations around the pure
// rules in errands.js. hub.js builds this once and calls update()/frame()/exit()/dispose().
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { el } from "../ui/ui.js";
import { signMesh } from "../cove/town-kit.js";
import { ECONOMY } from "../config.js";
import { challengeById } from "../game/challenges.js";
import * as E from "./errands.js";

const V = THREE.Vector3;
export const BOARD = new V(-9.2, 0, 19.6), STONE_MID = new V(-15.2, 0, 20.4);
const STONE_COL = [0x37d6c6, 0xffb03a, 0xff6fa8, 0x8a8cff], STONE_NOTE = [1, 1.2599, 1.4983, 2], STONE_NAME = ["teal circle", "orange triangle", "pink square", "violet star"];
const DUCK_SCARF = [0x37d6c6, 0xff6fa8, 0x8a8cff, 0xff8a3a];

export function buildErrands(ctx, { boxC, cylC, idleObjective, busy = () => false }) {
  const root = ctx.root, state = ctx.state, own = [], keep = (m) => { own.push(m); if (m.isMaterial) m.userData.batch = true; return m; };
  const std = (color, o = {}) => keep(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55 }, o)));
  let run = null; // the errand being played: { id, ... }
  const isDone = (id) => state.errands.includes(id);

  // ---------- notice board ----------
  {
    const g = new THREE.Group(); g.position.copy(BOARD); g.rotation.y = 1.25; root.add(g);
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, typeof mat === "string" ? K.mat(mat) : mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    for (const sx of [-1.45, 1.45]) { add(K.roundBox(0.2, 2.9, 0.2, 0.05, 1, 1), "woodDark", sx, 1.45, 0); add(K.roundBox(0.42, 0.24, 0.42, 0.06, 1, 1), "ashlarGrey", sx, 0.12, 0); }
    add(K.roundBox(3.1, 1.75, 0.12, 0.05, 1, 1), "wood", 0, 1.75, 0);
    for (const s of [-1, 1]) { const r = add(K.roundBox(1.95, 0.12, 0.95, 0.05, 1, 1), "roofTeal", s * 0.88, 2.98, 0); r.rotation.z = -s * 0.3; }
    add(new THREE.SphereGeometry(0.13, 14, 10), "gold", 0, 3.34, 0);
    for (const back of [0, 1]) {
      const f = signMesh(["Notice Board", "Errands · Challenges"], 2.8, 0.62, { bg: "#24356e", sizes: [70, 40] }); f.position.set(0, 2.2, back ? -0.07 : 0.07); if (back) f.rotation.y = Math.PI; g.add(f);
      // pinned cards
      for (let i = 0; i < 6; i++) { const c = add(new THREE.PlaneGeometry(0.5, 0.62), std([0xfff3d6, 0xdff6ff, 0xffe0ea, 0xe8e4ff, 0xe2f8dc, 0xfff3d6][i], { roughness: 0.9 }), -1.15 + (i % 6) * 0.46, 1.42 - (i % 2) * 0.08, (back ? -1 : 1) * 0.075); c.castShadow = false; c.rotation.y = back ? Math.PI : 0; c.rotation.z = [0.05, -0.06, 0.03, -0.03, 0.06, -0.04][i]; const pin = add(new THREE.SphereGeometry(0.035, 8, 6), std([0xe2453c, 0x2f8fc8, 0xf2b632][i % 3]), c.position.x, c.position.y + 0.24, (back ? -1 : 1) * 0.1); pin.castShadow = false; }
    }
    boxC(BOARD.x, 1.5, BOARD.z, 3.2, 3, 0.4, 1.25);
    ctx.addInteract({ pos: BOARD, radius: 2.8, label: "Read the notice board", enabled: () => !busy(), act: () => openBoard() });
  }

  // ---------- singing stones (always there; tap them for a note any time) ----------
  const stones = STONE_COL.map((color, i) => {
    const a = (-150 + i * 40) * Math.PI / 180, pos = new V(STONE_MID.x + Math.cos(a) * 3.1, 0, STONE_MID.z + Math.sin(a) * 3.1), g = new THREE.Group(); g.position.copy(pos); g.rotation.y = Math.atan2(STONE_MID.x - pos.x, STONE_MID.z - pos.z); g.userData.anim = true; root.add(g);
    const rock = new THREE.Mesh(K.lathe([[0.001, 0], [0.5, 0], [0.54, 0.25], [0.46, 0.9], [0.34, 1.35], [0.16, 1.55], [0.001, 1.58]], 9), K.mat("cliff")); rock.scale.z = 0.72; rock.castShadow = rock.receiveShadow = true; g.add(rock);
    const mat = std(color, { emissive: color, emissiveIntensity: 0.55, roughness: 0.3, side: THREE.DoubleSide });
    const star = new THREE.Shape(); for (let k = 0; k < 10; k++) { const b = k / 10 * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.1 : 0.23; k ? star.lineTo(Math.cos(b) * r, Math.sin(b) * r) : star.moveTo(Math.cos(b) * r, Math.sin(b) * r); }
    const geo = [new THREE.CircleGeometry(0.2, 28), new THREE.CircleGeometry(0.24, 3, Math.PI / 2), new THREE.PlaneGeometry(0.34, 0.34), new THREE.ShapeGeometry(star)][i];
    const face = new THREE.Mesh(geo, mat); face.position.set(0, 0.85, 0.36); face.rotation.x = -0.12; g.add(face);
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.8, 36).rotateX(-Math.PI / 2), keep(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, depthWrite: false }))); halo.position.y = 0.06; g.add(halo);
    cylC(pos.x, 0, pos.z, 0.45, 1.5);
    const s = { pos, g, mat, halo, glow: 0 };
    ctx.addInteract({ pos, radius: 1.9, get label() { return `Ring the ${STONE_NAME[i]} stone`; }, enabled: () => !(run && run.id === "tune" && run.show), act: () => touchStone(i) });
    return s;
  });
  function ring(i) { const s = stones[i]; s.glow = 1; ctx.audio.play("stone-note", { pitch: STONE_NOTE[i] }); ctx.particles.sparkle(s.pos.clone().setY(1.7), [STONE_COL[i], 0xffffff], 8); }
  ctx.addInteract({ pos: STONE_MID, radius: 1.5, label: "Hear the tune again", enabled: () => !!run && run.id === "tune" && !run.show, act: () => showTune(0.4) });

  // ---------- ducks ----------
  let duckMeshes = null;
  function duckMesh(i) {
    const g = new THREE.Group(); g.userData.anim = true;
    const body = K.merge([
      K.paintGeo(K.place(K.blob(0.3, 2, 0.02, 3, 0.82).scale(0.95, 1, 1.25), 0, 0.3, 0), 0xffd23a),
      K.paintGeo(new THREE.SphereGeometry(0.19, 16, 12).translate(0, 0.66, 0.2), 0xffd23a),
      K.paintGeo(new THREE.ConeGeometry(0.12, 0.26, 8).rotateX(-0.9).translate(0, 0.42, -0.4), 0xf2b91e),
      K.paintGeo(K.place(K.roundBox(0.17, 0.06, 0.18, 0.03, 1, 1), 0, 0.63, 0.42), 0xff8a2a),
      K.paintGeo(new THREE.TorusGeometry(0.15, 0.05, 8, 18).rotateX(Math.PI / 2).translate(0, 0.52, 0.17), DUCK_SCARF[i]),
      ...[-1, 1].flatMap((s) => [K.paintGeo(new THREE.SphereGeometry(0.034, 8, 6).translate(s * 0.1, 0.71, 0.345), 0x20242e), K.paintGeo(K.blob(0.17, 1, 0.02, 5, 0.7).scale(0.4, 1, 1.3).translate(s * 0.29, 0.34, -0.04), 0xf7c52c), K.paintGeo(K.place(K.roundBox(0.13, 0.05, 0.22, 0.02, 1, 1), s * 0.12, 0.03, 0.05), 0xff8a2a)]),
    ].map((q) => (q.index ? q.toNonIndexed() : q)));
    const m = new THREE.Mesh(body, duckMat); m.castShadow = true; g.add(m);
    const key = new THREE.Group(); key.position.set(0, 0.5, -0.3); key.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 6).rotateX(Math.PI / 2).translate(0, 0, -0.06), K.mat("gold")), ...[-1, 1].map((s) => new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.024, 6, 14).translate(s * 0.085, 0, -0.16), K.mat("gold")))); g.add(key);
    g.key = key; root.add(g); return g;
  }
  const duckMat = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }));

  // ---------- hoops ----------
  const hoopGeo = new THREE.TorusGeometry(1.2, 0.085, 10, 44), hoopOn = std(0xffc23a, { emissive: 0xffa21a, emissiveIntensity: 1.3 }), hoopOff = std(0x9fdcff, { emissive: 0x3f9fe0, emissiveIntensity: 0.35, transparent: true, opacity: 0.42 }); own.push(hoopGeo);
  let hoopMeshes = null;

  // ---------- running an errand ----------
  function objective() {
    if (!run) { idleObjective(); return; }
    if (run.id === "ducks") ctx.ui.objective(`Runaway Ducks: ${run.ducks.filter((d) => d.caught).length}/${E.DUCKS} caught\nChase a duck until its spring runs down, then grab it.`);
    else if (run.id === "hoops") ctx.ui.objective(`Hoop Hop: ${run.at}/${E.HOOPS.length}\nGo through the golden hoop. Jump for the high ones!`);
    else ctx.ui.objective(`Singing Stones: tune ${Math.min(run.tune.round + 1, E.ROUNDS.length)} of ${E.ROUNDS.length}\n${run.show ? "Watch and listen…" : `Your turn! Stand by a stone and ${ctx.input.isTouch ? "tap Use" : "ring it"}. (${run.tune.at}/${E.tuneNow(run.tune).length})`}`);
  }
  function start(id) {
    if (!E.errandById(id)) return; stop(true); ctx.audio.play("checkpoint");
    if (id === "ducks") { run = { id, ducks: E.makeDucks() }; duckMeshes = run.ducks.map((_, i) => duckMesh(i)); frameDucks(0); }
    if (id === "hoops") {
      run = { id, at: 0 };
      hoopMeshes = E.HOOPS.map((h) => { const m = new THREE.Mesh(hoopGeo, hoopOff); m.position.set(h.x, h.y, h.z); m.rotation.y = -h.a; m.userData.anim = true; root.add(m); return m; }); hoopMeshes[0].material = hoopOn;
    }
    if (id === "tune") { run = { id, tune: E.makeTune(), show: null }; showTune(1.2); }
    const e = E.errandById(id); ctx.ui.toast(e.icon, e.name, id === "tune" ? "The stones are beside the notice board." : "Head for the fountain!");
    ctx.hudAction("✕ Stop errand", () => { stop(); ctx.ui.toast("👋", "Errand stopped", "Start it again any time."); }); objective();
  }
  function stop(quiet) {
    if (duckMeshes) { for (const g of duckMeshes) { g.removeFromParent(); g.traverse((o) => o.geometry && o.geometry.dispose()); } duckMeshes = null; }
    if (hoopMeshes) { for (const m of hoopMeshes) m.removeFromParent(); hoopMeshes = null; }
    run = null; ctx.hudAction(null); if (!quiet) objective();
  }
  function finish() {
    const e = E.errandById(run.id), paid = state.finishErrand(run.id); stop();
    ctx.audio.play("finish"); ctx.avatar.cheer = 2; ctx.particles.ring(ctx.controller.pos.clone(), [0xffd23a, 0x37d6c6, 0xff8ed1]);
    ctx.ui.banner(e.name + " — done!", paid ? `+${paid.tokens} Lux Tokens from ${e.who}` : `${e.who} says thanks for playing again!`, 2600);
  }
  function showTune(wait) { run.tune.at = 0; run.show = { i: -1, t: wait }; objective(); }
  function touchStone(i) {
    ring(i); if (!run || run.id !== "tune" || run.show) return;
    const r = E.playStone(run.tune, i);
    if (r === "done") return finish();
    if (r === "round") { ctx.audio.play("checkpoint"); ctx.ui.toast("🎵", "That's it!", "The next tune is one note longer."); showTune(1.4); return; }
    if (r === "wrong") { ctx.ui.toast("🎵", "Not quite", "Listen again. There's no rush."); showTune(1.3); return; }
    objective();
  }

  // ---------- conversations ----------
  const chat = (who, text, options) => {
    const go = (o) => { ctx.ui.closePanel(true); ctx.pauseFor(false); o.fn && o.fn(); };
    const body = el("div", { class: "chat" }, el("p", {}, text), el("div", { class: "row end" }, ...options.map((o) => el("button", { class: "btn " + (o.primary ? "warm" : "ghost"), autofocus: !!o.primary, onclick: () => go(o) }, o.label))));
    ctx.pauseFor(true); ctx.ui.openPanel(who, body, { narrow: true, onClose: () => ctx.pauseFor(false) });
  };
  const PITCH = {
    Milo: ["ducks", "Oh dear! I wound up my four garden ducks and they've waddled off round the fountain. They're quick, but their springs run down after a moment. Could you catch them for me?", "I'll catch them!"],
    Pria: ["hoops", "I've set up a hoop hop around the fountain: eight hoops, one after another, and you'll need to jump for the high ones. No clock, just fun. Want a go?", "Let's hop!"],
    Juniper: ["tune", "Have you heard the singing stones, over by the notice board? They play a little tune, and if you play it back they sing a longer one. Shall I set them going?", "Yes please!"],
  };
  // Returns true if this person had something to say about their errand (otherwise the caller uses the usual lines).
  function talk(who) {
    const p = PITCH[who]; if (!p || isDone(p[0])) return false;
    if (run && run.id === p[0]) { ctx.ui.say(who, { ducks: "They're still out there! Follow one until it stops to rest.", hoops: "Look for the golden hoop. That one's next!", tune: "Watch which stone lights up, then ring them in the same order." }[p[0]]); return true; }
    chat(who, p[1], [{ label: p[2], primary: true, fn: () => start(p[0]) }, { label: "Maybe later" }]); return true;
  }

  // ---------- the board ----------
  function openBoard(note, swapped = -1) {
    const scroller = document.querySelector("#panel .panel"), keepAt = swapped >= 0 && scroller ? scroller.scrollTop : 0;
    const active = state.challenges.active, close = () => { ctx.ui.closePanel(true); ctx.pauseFor(false); };
    const cards = active.map((a, i) => { const c = challengeById(a.id); return el("div", { class: "course-row" },
      el("div", { class: "cr-top" }, el("b", {}, `${c.icon} ${c.name}`), el("span", { class: "tag" }, `◆ ${ECONOMY.challenge.tokens}`)), el("div", { class: "nb-row" }, el("p", {}, c.text + (c.need > 1 ? ` (${Math.floor(a.n)} of ${c.need}${c.unit ? " " + c.unit : ""})` : "")), el("button", { class: "btn ghost", autofocus: i === swapped, "aria-label": "Swap " + c.name + " for another card", onclick: () => { state.swapChallenge(c.id); ctx.audio.play("ui-click"); openBoard("", i); } }, "↻ Swap"))); });
    const errands = E.ERRANDS.map((e) => el("div", { class: "course-row" },
      el("div", { class: "cr-top" }, el("b", {}, `${e.icon} ${e.name}`), el("span", { class: "tag" }, isDone(e.id) ? "✓ Done" : `◆ ${ECONOMY.errand.tokens}`)), el("div", { class: "nb-row" }, el("p", {}, e.text), el("button", { class: "btn " + (isDone(e.id) ? "ghost" : "warm"), onclick: () => { close(); start(e.id); } }, isDone(e.id) ? "Play again" : "Start"))));
    const body = el("div", {}, note ? el("p", { role: "status" }, note) : null,
      el("h3", {}, "Errands around the Junction"), ...errands,
      el("h3", {}, "Challenge cards"), el("p", {}, "Pick up a few ideas for what to play next. Cards wait for you as long as you like, and you can swap any card for free."), ...cards,
      el("p", { class: "fine" }, `Challenge cards finished: ${state.p.challenges.total}`),
      el("div", { class: "row end" }, el("button", { class: "btn primary", onclick: close }, "Close")));
    ctx.pauseFor(true); ctx.ui.openPanel("Notice Board", body, { onClose: () => ctx.pauseFor(false) }); if (scroller) scroller.scrollTop = keepAt;
    if (state.hooks.save) state.hooks.save();
  }

  // ---------- "!" over people who have an errand ----------
  const bubbleTex = keep((() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#ffc23a"; x.beginPath(); x.arc(64, 58, 50, 0, 7); x.fill(); x.beginPath(); x.moveTo(50, 100); x.lineTo(64, 124); x.lineTo(78, 100); x.fill(); x.fillStyle = "#3a2410"; x.font = "bold 80px Nunito, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("!", 64, 62); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })());
  const bubbleMat = keep(new THREE.SpriteMaterial({ map: bubbleTex, transparent: true })), bubbles = [];
  function addBubble(who, pos) { const s = new THREE.Sprite(bubbleMat); s.scale.set(0.7, 0.7, 1); s.userData.anim = true; s.visible = false; root.add(s); bubbles.push({ s, pos, id: PITCH[who][0] }); }

  function frameDucks(dt) {
    run.ducks.forEach((d, i) => { const g = duckMeshes[i]; if (d.caught) { g.visible = false; return; } g.position.set(d.x, 0.04 + Math.abs(Math.sin(d.t * 11)) * 0.05 * Math.min(1, d.speed), d.z); g.rotation.set(0, d.yaw, Math.sin(d.t * 11) * 0.13 * Math.min(1, d.speed)); g.key.rotation.z += dt * (1 + d.speed * 2.4) * (d.rest > 0 ? 0 : 1); });
  }
  let lapA = null, lapSum = 0, ledge = false;
  return {
    board: BOARD, openBoard, talk, start, stop, addBubble,
    get run() { return run; }, stones, touchStone,
    update(dt) {
      const p = ctx.controller.pos;
      if (run && run.id === "ducks") {
        for (const d of run.ducks) E.stepDuck(d, dt, p.x, p.z);
        const c = p.y < 1.4 ? E.catchDuck(run.ducks, p.x, p.z) : null;
        if (c) { ctx.audio.play("duck"); ctx.particles.sparkle(new V(c.duck.x, 0.7, c.duck.z), [0xffd23a, 0xffffff], 18); if (!c.left) return finish(); ctx.ui.toast("🦆", "Got one!", `${c.left} to go`); objective(); }
      } else if (run && run.id === "hoops") {
        const h = E.HOOPS[run.at];
        if (E.hoopHit(h, p.x, p.y, p.z)) { ctx.audio.play("coin", { pitch: 0.8 + run.at * 0.07 }); ctx.particles.sparkle(new V(h.x, h.y, h.z), [0xffc23a, 0xffffff], 18); hoopMeshes[run.at].visible = false; run.at++; if (run.at >= E.HOOPS.length) return finish(); hoopMeshes[run.at].material = hoopOn; objective(); }
      } else if (run && run.show) {
        const S = run.show, seq = E.tuneNow(run.tune); S.t -= dt;
        if (S.t <= 0) { S.i++; if (S.i < seq.length) { ring(seq[S.i]); S.t = 0.72; } else { run.show = null; objective(); } }
      }
      // things the challenge cards count: laps of the fountain and the stepping-stone ledge
      const r = Math.hypot(p.x, p.z);
      if (r > 6.5 && r < 22) { const a = Math.atan2(p.z, p.x); if (lapA != null) { const d = Math.atan2(Math.sin(a - lapA), Math.cos(a - lapA)); if (Math.abs(d) < 0.5) lapSum += d; else lapSum = 0; if (Math.abs(lapSum) >= Math.PI * 2) { lapSum -= Math.sign(lapSum) * Math.PI * 2; state.note("lap"); } } lapA = a; } else { lapA = null; lapSum = 0; }
      const up = ctx.controller.grounded && p.y > 4.7 && Math.hypot(p.x - 14, p.z - 34.4) < 1.8; if (up && !ledge) state.note("ledge"); if (up) ledge = true; else if (p.y < 1) ledge = false;
    },
    frame(dt, t) {
      if (duckMeshes && run) frameDucks(ctx.ui.isOpen && ctx.ui.isOpen() ? 0 : dt);
      if (hoopMeshes && run) { const m = hoopMeshes[run.at]; if (m) m.scale.setScalar(1 + Math.sin(t * 4) * 0.035); }
      for (const s of stones) { s.glow = Math.max(0, s.glow - dt * 1.7); s.mat.emissiveIntensity = 0.12 + s.glow * 2.6; s.halo.material.opacity = 0.2 + s.glow * 0.7; s.halo.scale.setScalar(1 + s.glow * 0.3); s.g.position.y = s.glow * 0.1; }
      for (const b of bubbles) { b.s.visible = !run && !isDone(b.id); if (b.s.visible) b.s.position.set(b.pos.x, b.pos.y + 2.5 + Math.sin(t * 3) * 0.06, b.pos.z); }
    },
    exit() { stop(true); },
    dispose() { for (const m of own) m.dispose && m.dispose(); },
  };
}
