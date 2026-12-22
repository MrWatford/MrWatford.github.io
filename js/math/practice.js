/* Guided Practice, the Practice Playground, and Find the Mistake. Also the answer box that the games use. */
import { el, button, choice } from "./ui.js";
import { check, makeRandom, rich } from "./core.js";
import { makeProblem } from "./problems.js";
const rnd = makeRandom(), md = (s) => rich(s);
const cheer = (k) => { try { if (typeof guide !== "undefined" && guide.react) guide.react(k); } catch (e) { /* the page helper isn't here */ } }; /* global guide */
const YES = ["Correct.", "That's right.", "Yes.", "You got it."];

export const LEVELS = [["1", "Warm-up"], ["2", "On level"], ["3", "Challenge"]];
export const answerHTML = (p) => (p.unit === "$" ? "$" : "") + md(p.show ? "`" + p.show + "`" : p.type === "choice" ? p.ans : "`" + p.ans + "`") + (p.unit && p.unit !== "$" ? p.unit : "");
export const questionHTML = (p) => '<div class="pq">' + md(p.q) + "</div>" + (p.fig || "") + (p.ask ? '<p class="pq-ask">' + md(p.ask) + "</p>" : "");
export const stepHTML = (s, i) => '<li><b class="st-n">' + (i + 1) + '</b><div><span class="st-act">' + md(s.act) + '</span><span class="st-out">' + md(s.out) + '</span><span class="st-why">' + md(s.why) + "</span></div></li>";
export const solutionHTML = (p) => '<ol class="ml-steps">' + p.steps.map(stepHTML).join("") + '</ol><p class="final">Answer: ' + answerHTML(p) + "</p>";
/* What to say about a wrong answer */
export function explain(p, typed, r) { if (r.note) return r.note; const hit = p.slips.find((s) => (p.type === "choice" ? s[0] === typed : check(typed, { ...p, ans: String(s[0]) }).ok)); return hit ? hit[1] : ""; }

const KEYS = { num: ["−", "/", "."], lowest: ["−", "/"], expr: ["+", "−", "/", "(", ")"], power: ["^"], line: ["y = ", "x", "+", "−", "/"], ineq: ["<", ">", "≤", "≥", "−"], point: ["(", ", ", ")", "−"], pm: ["±"], sci: [" × 10^", "−", "."], primes: [" × ", "^"], ratio: [" to "] };
const EXAMPLE = { line: "y = 2x + 3", ineq: "x > 5", point: "(3, −2)", pm: "±6", sci: "3.2 × 10^4", primes: "2^3 × 5", ratio: "2 to 3", power: "x^7" };
/* The place to type or choose an answer. done(ok, typed) runs after each check. */
export function answerBox(p, done, opt = {}) {
  const box = el("div", { class: "ans" }), say = el("p", { class: "fb", "aria-live": "polite" }); let over = false, tries = 0;
  const judge = (typed, b) => { if (over) return; const r = check(typed, p); if (r.empty || r.unread) { say.className = "fb hint"; say.innerHTML = md(r.note); return; } if (r.ok) { over = true; say.className = "fb good"; say.innerHTML = "✓ " + rnd.pick(YES); box.classList.add("over"); box.querySelectorAll("input,button").forEach((x) => { x.disabled = true; }); if (b) b.classList.add("right"); } else { tries++; if (b) { b.classList.add("wrong"); b.disabled = true; } if (!opt.quiet) { say.className = "fb bad"; say.innerHTML = "Not yet. " + (md(explain(p, typed, r)) || (tries > 1 ? "Try working it out one step at a time." : "Check each step and try again.")); } } done(r.ok, typed, tries); };
  if (p.type === "choice") { const g = el("div", { class: "ans-choices" }); (p.shuffle === false ? p.choices : p.choices).forEach((c) => g.append(button(c, (e) => judge(c, e.currentTarget)))); box.append(g); }
  else {
    const input = el("input", { type: "text", class: "ans-in", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Your answer", placeholder: EXAMPLE[p.type] ? "Example: " + EXAMPLE[p.type] : "Your answer" }); const put = (k) => { const a = input.selectionStart ?? input.value.length, z = input.selectionEnd ?? a; input.setRangeText(k, a, z, "end"); input.focus(); };
    const f = el("form", { class: "ans-row", onsubmit: (e) => { e.preventDefault(); judge(input.value); } }, p.label ? el("span", { class: "ans-lab", rich: "`" + p.label + "`" }) : null, p.unit === "$" ? el("span", { class: "ans-lab" }, "$") : null, input, p.unit && p.unit !== "$" ? el("span", { class: "ans-lab" }, p.unit) : null, el("button", { type: "submit", class: "ml-btn main" }, "Check"));
    const ks = el("div", { class: "ans-keys" }); (KEYS[p.type || "num"] || []).forEach((k) => ks.append(el("button", { type: "button", class: "ml-key", "aria-label": "Type " + ({ "−": "minus", "^": "exponent", "/": "fraction bar", ".": "decimal point" }[k] || k), onclick: () => put(k) }, k.trim() || k))); if (p.type === "expr") (String(p.ans).match(/[a-z]/g) || []).filter((v, i, a) => a.indexOf(v) === i).forEach((v) => ks.prepend(el("button", { type: "button", class: "ml-key", onclick: () => put(v) }, v)));
    box.append(f, ks); box.focusIn = () => input.focus({ preventScroll: true });
  }
  box.append(say); box.problem = p; box.say = (cls, t) => { say.className = "fb " + cls; say.innerHTML = md(t); }; return box;
}

/* ---------- Guided Practice: choose each next step ---------- */
function guided(host, topic) {
  let level = 1, p, i, solo;
  const lv = choice("Level", LEVELS, "1", (v) => { level = Number(v); start(); }), work = el("div", { class: "work-area" }); host.append(lv, work);
  function start(alone) { solo = alone; p = makeProblem(topic, level, rnd); i = 0; paint(); }
  function paint() {
    work.replaceChildren(el("div", { class: "pcard", html: questionHTML(p) }));
    if (solo) { const box = answerBox(p, (ok) => { cheer(ok ? "correct" : "wrong"); if (ok) after("You did that one on your own."); }), row = el("div", { class: "row" }, button("Show me the steps", () => { work.append(el("div", { html: solutionHTML(p) })); row.remove(); after(""); })); work.append(el("p", { class: "lead" }, "Your turn. No steps this time."), box, row); return; }
    const list = el("ol", { class: "ml-steps" }), ask = el("div", {}); work.append(list, ask); for (let k = 0; k < i; k++) list.insertAdjacentHTML("beforeend", stepHTML(p.steps[k], k));
    const s = p.steps[i]; const opts = [{ t: s.act, ok: true }, ...s.no.map(([t, why]) => ({ t, why }))], later = p.steps.slice(i + 1).map((x) => x.act).filter((t) => !opts.some((o) => o.t === t)); if (opts.length < 3 && later.length) opts.push({ t: rnd.pick(later), later: true });
    const fb = el("p", { class: "fb", "aria-live": "polite" }), box = el("div", { class: "moves" }); const right = () => { i++; if (i < p.steps.length) { paint(); const n = work.querySelector(".moves button"); if (n) n.focus({ preventScroll: true }); } else { work.replaceChildren(el("div", { class: "pcard", html: questionHTML(p) }), el("div", { html: solutionHTML(p) })); cheer("correct"); after("Every step is done. Now try one like it without the steps."); } };
    if (opts.length === 1) ask.append(el("p", { class: "lead" }, "Next step:"), el("div", { class: "row" }, button(s.act, right, "main")));
    else { rnd.shuffle(opts).forEach((o) => box.append(button(o.t, (e) => { if (o.ok) return right(); e.currentTarget.disabled = true; e.currentTarget.classList.add("wrong"); fb.className = "fb " + (o.later ? "hint" : "bad"); fb.innerHTML = o.later ? "You'll need that, but not yet. What has to happen first?" : md(o.why); cheer("wrong"); }, "move"))); ask.append(el("p", { class: "lead" }, i ? "What's the next step?" : "What would you do first?"), box, fb, el("div", { class: "row" }, button("Hint", () => { fb.className = "fb hint"; fb.innerHTML = md(i ? s.why : p.hint); }), button("Show this step", right))); }
  }
  function after(msg) { work.append(el("div", { class: "after" }, msg ? el("p", {}, msg) : null, el("div", { class: "row" }, button("Try one on my own", () => start(true), "main"), button("Another with steps", () => start(false))))); }
  start(false);
}

/* ---------- Practice Playground: endless problems ---------- */
function playground(host, topic) {
  let level = 1, right = 0, streak = 0, p, clean; const tally = el("p", { class: "tally", "aria-live": "polite" }), work = el("div", { class: "work-area" });
  host.append(choice("Level", LEVELS, "1", (v) => { level = Number(v); next(); }), tally, work); const score = () => { tally.innerHTML = right ? "<b>" + right + "</b> correct" + (streak > 1 ? ", <b>" + streak + "</b> in a row" : "") : "New problems every time. Nothing here is graded or saved."; };
  function next(focus) { p = makeProblem(topic, level, rnd); clean = true; score(); const row = el("div", { class: "row" }), extra = el("div", {}); const box = answerBox(p, (ok) => { cheer(ok ? "correct" : "wrong"); if (ok) { if (clean) { right++; streak++; } score(); go(streak >= 5 && level < 3 && clean ? "Five in a row. You're ready for the next level." : ""); } else streak = 0; });
    const go = (msg) => { row.replaceChildren(button("Next problem", () => next(true), "main"), button("See the steps", (e) => { extra.innerHTML = solutionHTML(p); e.currentTarget.remove(); })); if (msg) extra.innerHTML = "<p>" + msg + "</p>"; row.firstChild.focus({ preventScroll: true }); };
    row.append(button("Hint", () => { box.say("hint", p.hint); }), button("Show me how", () => { clean = false; streak = 0; score(); extra.innerHTML = solutionHTML(p); row.replaceChildren(button("Next problem", () => next(true), "main")); box.querySelectorAll("input,button").forEach((x) => { x.disabled = true; }); }));
    work.replaceChildren(el("div", { class: "pcard", html: questionHTML(p) }), box, row, extra); if (focus && box.focusIn) box.focusIn(); }
  next();
}

/* ---------- Find the Mistake ---------- */
export function makeMistake(topic, R = rnd) { let p, spots, tries = 0; do { p = makeProblem(topic, 1 + ((R.int(0, 2) + tries++) % 3), R); spots = p.steps.map((s, i) => (s.no.length ? i : -1)).filter((i) => i >= 0); } while ((p.steps.length < (tries < 25 ? 3 : 2) || !spots.length) && tries < 60); const at = R.pick(spots), [act, why] = R.pick(p.steps[at].no); return { p, at, act, why }; }
function mistake(host, topic) {
  const work = el("div", { class: "work-area" }); host.append(work);
  const next = () => { const { p, at, act, why } = makeMistake(topic), fb = el("p", { class: "fb", "aria-live": "polite" }), list = el("div", { class: "moves mplan" }), row = el("div", { class: "row" }); p.steps.forEach((s, i) => { const b = button((i === at ? act : s.act), () => { if (i === at) { list.querySelectorAll("button").forEach((x) => { x.disabled = true; }); b.classList.add("wrong"); fb.className = "fb good"; fb.innerHTML = "✓ You found it. " + md(why) + "<br><b>It should be:</b> " + md(p.steps[at].act) + "."; cheer("correct"); row.replaceChildren(button("Another one", next, "main"), button("See the correct solution", (e) => { row.after(el("div", { html: solutionHTML(p) })); e.currentTarget.remove(); })); } else { fb.className = "fb bad"; fb.innerHTML = "That step is fine. " + md(s.why); cheer("wrong"); } }, "move"); b.prepend(el("b", { class: "st-n" }, String(i + 1))); list.append(b); }); work.replaceChildren(el("div", { class: "pcard", html: questionHTML(p) }), el("p", { class: "lead" }, "A student planned these steps. One of them is wrong. Which one?"), list, fb, row); }; next();
}

/* The three practice tools behind tabs */
export function practice(host, topic, openBoard) {
  const T = [["Guided Practice", guided], ["Practice Playground", playground], ["Find the Mistake", mistake]], made = {}, tabs = el("div", { class: "ml-tabs", role: "tablist" }), panes = T.map(() => el("div", { class: "ml-pane", role: "tabpanel" }));
  const show = (i, focus) => { [...tabs.children].forEach((b, j) => { if (b.getAttribute("role") === "tab") { b.setAttribute("aria-selected", String(i === j)); b.tabIndex = i === j ? 0 : -1; panes[j].hidden = i !== j; } }); if (!made[i]) { made[i] = true; T[i][1](panes[i], topic); } if (focus) tabs.children[i].focus(); };
  T.forEach(([t], i) => { const id = "t" + Math.random().toString(36).slice(2, 8), b = el("button", { type: "button", role: "tab", id, class: "ml-tab", onclick: () => show(i), onkeydown: (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show((i + d + T.length) % T.length, true); } } }, t); panes[i].setAttribute("aria-labelledby", id); tabs.append(b); });
  const board = button("🖥️ Classroom Board", openBoard, "board-btn"); host.append(el("div", { class: "ml-prac" }, el("div", { class: "ml-tabbar" }, tabs, board), ...panes)); show(0);
}
