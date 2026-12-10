/* =========================================================
   Cheeto's visits
   Loaded on every page by js/site.js. Once in a while, Cheeto
   the leopard gecko peeks in from the side of the screen or
   scurries diagonally across the page.

   Rules:
   • At most once per visit to the site (one browser tab session).
   • Never on typing tests, typing games, or game pages.
   • Not on the homepage or Cheeto's own page (he's already there).
   • Switch him off on holidays.html ("Cheeto visits").
     A page can also opt out with <body data-cheeto="off">.
   • He wears a hat on holidays.
   • Test: add ?cheeto=peek or ?cheeto=run to any page address.
   ========================================================= */
(function () {
  "use strict";
  const ROOT = (document.currentScript && document.currentScript.src || "").replace(/js\/cheeto\/cheeto-visits\.js.*$/, "");
  const DONE_KEY = "cheeto-visit-done";
  const path = location.pathname.toLowerCase();
  let forced = "";
  try { forced = new URLSearchParams(location.search).get("cheeto") || ""; } catch (e) { /* old browser */ }

  function allowed() {
    const body = document.body;
    if (!body || body.getAttribute("data-cheeto") === "off" || body.hasAttribute("data-cheeto-page")) return false;
    if (/\/typing\/games\//.test(path)) return false;                       // games
    if (/speed-test|keyboarding|\/typing\/review\/|test\.html$/.test(path)) return false;   // typing tests and practice checks
    if (/\/cheeto\//.test(path) || /holidays\.html$/.test(path)) return false;
    if (path === "/" || path === "/index.html") return false;              // homepage
    const ht = window.HolidayThemes;
    if (ht && ht.settings && ht.settings().cheeto === false) return false;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return true;
  }
  function already() { try { return sessionStorage.getItem(DONE_KEY) === "1"; } catch (e) { return true; } }
  function markDone() { try { sessionStorage.setItem(DONE_KEY, "1"); } catch (e) { /* storage blocked */ } }

  function loadArt(cb) {
    if (!document.querySelector('link[href*="css/cheeto.css"]')) {
      const l = document.createElement("link");
      l.rel = "stylesheet"; l.href = ROOT + "css/cheeto.css?v=1";
      document.head.appendChild(l);
    }
    if (window.CheetoArt) return cb();
    const s = document.createElement("script");
    s.src = ROOT + "js/cheeto/cheeto-art.js?v=1";
    s.onload = cb;
    document.head.appendChild(s);
  }

  function busyTyping() {
    const a = document.activeElement;
    return a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.isContentEditable);
  }

  /* ---------- The visit ---------- */
  function visit(kind) {
    markDone();
    loadArt(function () {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "cheeto-visit";
      el.setAttribute("aria-label", "Cheeto the gecko is visiting! Click to say hi.");
      el.innerHTML = window.CheetoArt.svg({ hat: window.CheetoArt.hat(window.CheetoArt.holiday()) });
      document.body.appendChild(el);
      const art = el.querySelector(".ch-svg");
      const vw = window.innerWidth, vh = window.innerHeight, w = el.offsetWidth || 150;
      let anim = null, bubble = null, gone = false;

      function remove() {
        if (gone) return; gone = true;
        if (bubble) bubble.remove();
        el.remove();
      }
      function say(text) {
        if (bubble) bubble.remove();
        bubble = document.createElement("div");
        bubble.className = "cheeto-visit-say";
        bubble.setAttribute("role", "status");
        bubble.textContent = text;
        document.body.appendChild(bubble);
        const r = el.getBoundingClientRect();
        bubble.style.left = Math.max(8, Math.min(vw - 250, r.left + r.width / 2 - 110)) + "px";
        bubble.style.top = Math.max(8, r.top - 54) + "px";
      }

      if (kind === "peek") {
        // Slide in from the left or right edge near the bottom, look around, back out
        const fromLeft = Math.random() < 0.5;
        if (!fromLeft) el.classList.add("cv-flip");
        el.style.top = Math.round(vh * (0.55 + Math.random() * 0.25)) + "px";
        el.style[fromLeft ? "left" : "right"] = "0px";
        const out = (fromLeft ? -1 : 1) * w, inn = (fromLeft ? -1 : 1) * w * 0.45;
        art.classList.add("ch-walking");
        anim = el.animate([{ transform: "translateX(" + out + "px)" }, { transform: "translateX(" + inn + "px)" }], { duration: 1100, easing: "ease-out", fill: "forwards" });
        anim.onfinish = function () {
          art.classList.remove("ch-walking");
          window.CheetoArt.play(art, "look");
          setTimeout(function () { window.CheetoArt.play(art, "blink"); }, 1900);
          setTimeout(function () { window.CheetoArt.play(art, "lick"); }, 2600);
          setTimeout(function () {
            if (gone) return;
            art.classList.add("ch-walking");
            anim = el.animate([{ transform: "translateX(" + inn + "px)" }, { transform: "translateX(" + out + "px)" }], { duration: 900, easing: "ease-in", fill: "forwards" });
            anim.onfinish = remove;
          }, 4200);
        };
      } else {
        // Scurry diagonally across the screen
        const leftToRight = Math.random() < 0.5;
        const y0 = vh * (0.65 + Math.random() * 0.3), y1 = vh * (0.05 + Math.random() * 0.3);
        const x0 = leftToRight ? -w : vw + w * 0.1, x1 = leftToRight ? vw + w * 0.1 : -w;
        const ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
        el.style.left = "0px"; el.style.top = "0px";
        if (!leftToRight) el.classList.add("cv-flip");
        const rot = leftToRight ? ang : ang - 180;
        art.classList.add("ch-walking", "ch-running");
        const dur = Math.max(2600, Math.hypot(x1 - x0, y1 - y0) * 3.2);
        anim = el.animate([
          { transform: "translate(" + x0 + "px," + y0 + "px) rotate(" + rot + "deg)" },
          { transform: "translate(" + x1 + "px," + y1 + "px) rotate(" + rot + "deg)" }
        ], { duration: dur, easing: "linear", fill: "forwards" });
        anim.onfinish = remove;
      }

      // Click to say hi: he chirps and hurries off
      el.addEventListener("click", function () {
        window.CheetoArt.play(art, "chirp");
        window.CheetoArt.play(art, "bob");
        say("Chirp! Hi, I’m Cheeto. Come see my tank on the homepage!");
        if (anim) anim.playbackRate = kind === "peek" ? 1 : 2.2;
        setTimeout(function () { if (bubble) bubble.remove(); }, 2600);
        if (kind === "peek") setTimeout(remove, 2800);
      });
      // Safety net: never stay more than 20 seconds
      setTimeout(remove, 20000);
    });
  }

  function start() {
    if (forced === "peek" || forced === "run") return visit(forced);       // testing
    if (!allowed() || already()) return;
    if (Math.random() > 0.35) return;                       // most page views, no visit
    const delay = 12000 + Math.random() * 40000;
    setTimeout(function tryNow() {
      if (already() || !allowed()) return;
      if (document.hidden || busyTyping()) return setTimeout(tryNow, 8000);
      visit(Math.random() < 0.5 ? "peek" : "run");
    }, delay);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  window.CheetoVisits = { visit: visit, allowed: allowed, reset: function () { try { sessionStorage.removeItem(DONE_KEY); } catch (e) { /* */ } } };
})();
