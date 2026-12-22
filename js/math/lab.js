/* Adds the interactive tools to a Pre-Algebra page. Each tool loads only when the reader gets near it. */
import { el, button } from "./ui.js";
const page = Number((location.pathname.match(/chapter-(\d+)/) || [])[1]), sections = [...document.querySelectorAll("section.topic[id]")];
const name = (s) => { const h = s.querySelector("h2.panel-head").cloneNode(true); h.querySelectorAll(".ic").forEach((x) => x.remove()); return h.textContent.trim(); };
const topics = sections.map((s) => [page + "." + s.id, name(s)]);
const near = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); e.target.start(); } }), { rootMargin: "700px 0px" });
const later = (host, fn) => { host.start = async () => { if (host.dataset.on) return; host.dataset.on = "1"; try { await fn(host); host.classList.remove("wait"); } catch (err) { console.error(err); host.innerHTML = '<p class="fb hint">This activity did not load. Refresh the page to try again.</p>'; host.classList.remove("wait"); } }; near.observe(host); };
const board = async (id) => { const { openBoard } = await import("./board.js"); openBoard(topics, id); };
sections.forEach((s, i) => {
  const id = topics[i][0], subs = [...s.querySelectorAll("h3.topic-sub")], worked = subs.find((h) => /Worked/.test(h.textContent)), list = s.querySelector(".practice-list");
  const a = el("div", { class: "mlab wait" }), h1 = el("h3", { class: "topic-sub" }, "🖐️ Try it yourself"); if (worked) worked.before(h1, a); else list.before(h1, a);
  later(a, async (host) => { const [{ demo }, { DEMOS, TOPIC_DEMO }] = await Promise.all([import("./ui.js"), import("./demos-2.js")]); const [k, opt] = TOPIC_DEMO[id]; demo(host, DEMOS[k], opt || {}); });
  const b = el("div", { class: "mlab wait short" }), h2 = el("h3", { class: "topic-sub" }, "🔁 Keep practicing"); (/score/i.test((list.nextElementSibling || {}).textContent) ? list.nextElementSibling : list).after(h2, b);
  later(b, async (host) => { const { practice } = await import("./practice.js"); practice(host, id, () => board(id)); });
});
const nav = document.querySelector(".chapter-nav");
if (nav && sections.length) {
  const grid = el("div", { class: "gm-grid" }), wait = (fn) => async (e) => { const b = e.currentTarget; b.disabled = true; try { await fn(); } finally { b.disabled = false; } };
  const card = (ic, t, d, fn, cls = "") => el("div", { class: "gm-tile " + cls }, el("span", { class: "gm-ic", "aria-hidden": "true" }, ic), el("h3", {}, t), el("p", {}, d), (() => { const b = button(cls ? "Open the board" : "Play", wait(fn), "main"); b.setAttribute("aria-label", (cls ? "Open the " : "Play ") + t); return b; })());
  const sec = el("section", { class: "panel mlab-games", id: "math-games" }, el("h2", { class: "panel-head", html: '<span class="ic">🎮</span> Math Games and Classroom Board' }), el("div", { class: "panel-body" }, el("p", {}, "Pick a game to review this page. There are no timers and no grades."), grid));
  nav.before(sec); const toc = document.querySelector(".toc ol"); if (toc) toc.append(el("li", {}, el("a", { href: "#math-games" }, "Math Games")));
  const host = el("div", {}); later(host, async () => { const { GAMES } = await import("./games.js"); grid.replaceChildren(...GAMES(page, topics).map(([ic, t, d, go]) => card(ic, t, d, () => go(topics, page))), card("🖥️", "Classroom Board", "For teachers: a full-screen board with problems, hidden answers, and drawing tools.", () => board(topics[0][0]), "wide")); }); sec.append(host);
}
/* A link such as #slope should land in the right place. Tools above it grow as they load, so hold the spot until things settle or the reader scrolls. */
let letGo = () => {};
const land = () => {
  letGo(); const t = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!t) return;
  const go = () => t.scrollIntoView({ behavior: "instant" }), watch = new ResizeObserver(go), signs = ["wheel", "touchstart", "pointerdown", "keydown"];
  const stop = () => { watch.disconnect(); clearTimeout(timer); signs.forEach((k) => removeEventListener(k, stop, true)); }, timer = setTimeout(stop, 8000);
  letGo = stop; signs.forEach((k) => addEventListener(k, stop, { capture: true, passive: true })); watch.observe(document.querySelector("main"));
};
addEventListener("hashchange", land); land();
