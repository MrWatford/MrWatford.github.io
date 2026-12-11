(function () {
  "use strict";
  const progress = window.MuseumProgress;
  const key = progress?.digStorageKey || "watford-dig-quest-v1";
  let fallback = {};
  let temporary = false;
  const empty = () => ({ sites: {}, records: {}, assembly: {} });

  function read() {
    try {
      const saved = temporary ? fallback : JSON.parse(localStorage.getItem(key)) || {};
      return { ...empty(), ...saved };
    } catch (error) {
      return { ...empty(), ...fallback };
    }
  }
  function update(change) {
    const state = read();
    change(state);
    if (progress?.isCurrentVisit?.() === false) return state;
    fallback = state;
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch (error) { temporary = true; }
    return state;
  }
  function setRecord(id, changes, surveyRun) {
    return update((state) => {
      if (surveyRun && state.sites[changes.site]?.run > surveyRun) return;
      state.records[id] = { ...state.records[id], ...changes };
    }).records[id];
  }
  function restartBoard(site) {
    const state = update((data) => {
      data.sites[site] = { run: (data.sites[site]?.run || 1) + 1 };
      for (const [id, record] of Object.entries(data.records)) {
        if (record.site === site && !record.collected) delete data.records[id];
      }
    });
    return state.sites[site].run;
  }
  function boardState(site, length) {
    const saved = read().sites[site] || {};
    const depth = new Uint8Array(length);
    if (typeof saved.depth === "string") {
      try {
        const decoded = atob(saved.depth);
        if (decoded.length === length) {
          for (let i = 0; i < length; i++) depth[i] = decoded.charCodeAt(i);
        }
      } catch (error) { /* The current survey starts fresh if the mask is unreadable. */ }
    }
    return { depth, run: Number.isInteger(saved.run) && saved.run > 0 ? saved.run : 1 };
  }
  function saveBoard(site, run, depth) {
    update((state) => {
      const existing = state.sites[site];
      if ((existing?.run || 1) > run) return;
      if (existing?.run === run && typeof existing.depth === "string") {
        try {
          const previous = atob(existing.depth);
          if (previous.length === depth.length) {
            for (let i = 0; i < depth.length; i++) depth[i] = Math.max(depth[i], previous.charCodeAt(i));
          }
        } catch (error) { /* Replace an invalid saved mask with the current survey. */ }
      }
      state.sites[site] = { run, depth: btoa(String.fromCharCode(...depth)) };
    });
  }
  window.DigState = { read, update, setRecord, restartBoard, boardState, saveBoard, usesTemporaryStorage: () => temporary };
})();
