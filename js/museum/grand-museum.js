(function () {
  "use strict";
  const key = "watford-grand-museum-v1";
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wing = document.body.dataset.wing;
  function read() {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch (error) { return {}; }
  }
  let visitId = read().visitId;
  const activityReset = read().activityResets?.[wing];
  function isCurrentVisit() { return read().visitId === visitId; }
  // The original key keeps existing Dig Kit progress available until the first reset.
  function digStorageKey(id) { return id ? "watford-dig-quest-v1:" + id : "watford-dig-quest-v1"; }
  function save(changes) {
    const current = read();
    if (current.visitId !== visitId || current.activityResets?.[wing] !== activityReset) return false;
    try { localStorage.setItem(key, JSON.stringify(Object.assign(current, changes))); return true; }
    catch (error) { return false; }
  }
  function visited() {
    const value = read().visited;
    return Array.isArray(value) ? value : [];
  }
  if (wing && !visited().includes(wing)) save({ visited: [...visited(), wing] });

  function addActivityReset(host, progressKey) {
    const section = host.closest(".rv-activity");
    const heading = section.querySelector(".rv-head");
    const title = heading.querySelector("h2").textContent;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "rv-reset";
    button.textContent = "Reset this activity";
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    heading.append(button, status);
    button.addEventListener("click", () => {
      if (!window.confirm("Start " + title + " over? This clears its progress and award. Other activities and saved notes stay available.")) return;
      const current = read();
      const checks = { ...current.wingChecks };
      delete checks[wing];
      const sound = current[progressKey]?.sound;
      const saved = save({
        [progressKey]: typeof sound === "boolean" ? { sound } : undefined,
        wingChecks: checks,
        activityResets: { ...current.activityResets, [wing]: crypto.randomUUID() }
      });
      if (saved) location.reload();
      else status.textContent = "This activity couldn’t reset. Please try again.";
    });
  }

  function staticMode() {
    const setting = read().motion;
    const smallDevice = (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    return reduced.matches || (typeof setting === "boolean" ? setting : Boolean(smallDevice));
  }
  function applyMotion() { root.toggleAttribute("data-museum-static", staticMode()); }
  applyMotion();
  reduced.addEventListener("change", applyMotion);
  function syncProgress() {
    const current = read();
    if (current.visitId !== visitId) location.replace("index.html");
    else if (current.activityResets?.[wing] !== activityReset) location.reload();
    else applyMotion();
  }
  window.addEventListener("pageshow", syncProgress);
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) syncProgress();
  });
  window.MuseumProgress = { read, save, isCurrentVisit, addActivityReset, get digStorageKey() { return digStorageKey(visitId); } };

  const experience = document.querySelector(".museum-experience");
  if (!experience) return;

  const scroller = experience.querySelector(".museum-scroll");
  const stage = experience.querySelector(".museum-stage");
  const tooltip = experience.querySelector(".museum-tooltip");
  const settings = experience.querySelector(".museum-settings");
  const zoom = experience.querySelector("[data-museum-zoom]");
  const motion = experience.querySelector("[data-museum-motion]");
  const sound = experience.querySelector("[data-museum-sound]");
  const fullscreen = experience.querySelector("[data-museum-fullscreen]");
  const reset = experience.querySelector("[data-museum-reset]");
  const resetStatus = experience.querySelector(".museum-reset-status");
  const progress = document.getElementById("museum-progress");
  let audioContext;
  let leaving = false;

  function updateSettings() {
    applyMotion();
    motion.setAttribute("aria-pressed", String(staticMode()));
    motion.disabled = reduced.matches;
    motion.title = reduced.matches ? "Your device requests reduced motion" : "";
    sound.setAttribute("aria-pressed", String(Boolean(read().sound)));
    const total = window.MUSEUM_WINGS.length;
    const count = window.MUSEUM_WINGS.filter((item) => visited().includes(item.id)).length;
    progress.textContent = count + " of " + total + " exhibits and labs visited";
    progress.hidden = false;
  }
  settings.hidden = false;
  updateSettings();
  window.addEventListener("pageshow", () => {
    updateSettings();
    leaving = false;
    stage.querySelector(".is-entering")?.classList.remove("is-entering");
    stage.removeAttribute("data-entering");
    tooltip.hidden = true;
  });
  reduced.addEventListener("change", updateSettings);
  reset?.addEventListener("click", () => {
    if (!window.confirm("Reset all museum activities on this Chromebook? This clears saved visits, discoveries, awards, and Dig Kit work.")) return;
    try {
      const { motion, sound, visitId: previousVisit } = read();
      const nextVisit = crypto.randomUUID();
      localStorage.setItem(key, JSON.stringify({ motion, sound, visitId: nextVisit }));
      visitId = nextVisit;
      localStorage.removeItem(digStorageKey(previousVisit));
      updateSettings();
      resetStatus.textContent = "Museum activities are ready for the next visitor.";
    } catch (error) {
      resetStatus.textContent = "The reset couldn’t finish. Please try again.";
    }
  });
  motion.addEventListener("click", () => {
    const next = !staticMode();
    if (save({ motion: next })) updateSettings();
    else {
      root.toggleAttribute("data-museum-static", next);
      motion.setAttribute("aria-pressed", String(next));
    }
  });

  function chime() {
    if (!audioContext) return;
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    const now = audioContext.currentTime;
    const tone = audioContext.createOscillator();
    const level = audioContext.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(523.25, now);
    tone.frequency.setValueAtTime(659.25, now + 0.055);
    level.gain.setValueAtTime(0.001, now);
    level.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
    level.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    tone.connect(level);
    level.connect(audioContext.destination);
    tone.start(now);
    tone.stop(now + 0.19);
  }

  sound.hidden = !window.AudioContext;
  sound.addEventListener("click", () => {
    const enabled = sound.getAttribute("aria-pressed") !== "true";
    save({ sound: enabled });
    sound.setAttribute("aria-pressed", String(enabled));
    if (enabled) {
      audioContext ||= new AudioContext();
      chime();
    }
  });

  zoom.addEventListener("click", () => {
    const enlarged = experience.classList.toggle("is-enlarged");
    zoom.setAttribute("aria-pressed", String(enlarged));
    zoom.textContent = enlarged ? "Fit artwork" : "Enlarge artwork";
    experience.querySelector(".museum-gesture").hidden = !enlarged;
    scroller.scrollLeft = enlarged ? (scroller.scrollWidth - scroller.clientWidth) / 2 : 0;
  });
  fullscreen.hidden = !experience.requestFullscreen || !document.fullscreenEnabled;
  fullscreen.addEventListener("click", () => {
    const request = document.fullscreenElement ? document.exitFullscreen() : experience.requestFullscreen();
    request.catch(() => {
      fullscreen.textContent = "Fullscreen unavailable";
      fullscreen.disabled = true;
    });
  });
  document.addEventListener("fullscreenchange", () => {
    fullscreen.textContent = document.fullscreenElement ? "Exit museum mode" : "Museum mode";
  });
  experience.querySelector('.museum-tools a').addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  });

  function describe(spot) {
    const bounds = stage.getBoundingClientRect();
    const area = spot.getBoundingClientRect();
    const viewport = scroller.getBoundingClientRect();
    const visibleLeft = Math.max(area.left, viewport.left);
    const visibleRight = Math.min(area.right, viewport.right);
    if (visibleRight <= visibleLeft) { tooltip.hidden = true; return; }
    const margin = Math.min(95, viewport.width * 0.23);
    const center = (visibleLeft + visibleRight) / 2;
    const x = Math.max(viewport.left + margin, Math.min(center, viewport.right - margin)) - bounds.left;
    const below = area.top - bounds.top < 28;
    tooltip.style.setProperty("--tip-x", x + "px");
    tooltip.style.setProperty("--tip-y", ((below ? area.bottom + 5 : area.top - 4) - bounds.top) + "px");
    tooltip.toggleAttribute("data-below", below);
    tooltip.textContent = spot.getAttribute("aria-label");
    tooltip.hidden = false;
  }

  const hotspots = stage.querySelectorAll(".museum-hotspot");
  hotspots.forEach((spot) => {
    spot.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") describe(spot);
    });
    spot.addEventListener("pointerleave", () => {
      if (document.activeElement !== spot) tooltip.hidden = true;
    });
    spot.addEventListener("focus", () => {
      const area = spot.getBoundingClientRect();
      const scroll = scroller.getBoundingClientRect();
      if (area.left < scroll.left || area.right > scroll.right) {
        scroller.scrollLeft += (area.left + area.right - scroll.left - scroll.right) / 2;
      }
      describe(spot);
    });
    spot.addEventListener("blur", () => { tooltip.hidden = true; });
    spot.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (sound.getAttribute("aria-pressed") === "true") {
        audioContext ||= new AudioContext();
        chime();
      }
      if (spot.getAttribute("href").startsWith("#")) {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        return;
      }
      if (root.hasAttribute("data-museum-static")) return;
      event.preventDefault();
      if (leaving) return;
      leaving = true;
      spot.classList.add("is-entering");
      const region = spot.getBoundingClientRect();
      const artwork = stage.getBoundingClientRect();
      stage.style.setProperty("--enter-x", region.left + region.width / 2 - artwork.left + "px");
      stage.style.setProperty("--enter-y", region.top + region.height / 2 - artwork.top + "px");
      stage.setAttribute("data-entering", "");
      window.setTimeout(() => location.assign(spot.href), 165);
    });
  });
  scroller.addEventListener("scroll", () => {
    const focused = document.activeElement;
    if (focused?.matches(".museum-hotspot")) describe(focused);
    else tooltip.hidden = true;
  }, { passive: true });

  let onScreen = true;
  function pauseEffects() { stage.toggleAttribute("data-paused", document.hidden || !onScreen); }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      pauseEffects();
    });
    observer.observe(stage);
  }
  document.addEventListener("visibilitychange", pauseEffects);
})();
