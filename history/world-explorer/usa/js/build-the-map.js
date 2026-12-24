// Build the Map — drag (or tap, or use the keyboard) each state into its empty outline. Snaps when right. Timed.
import { loadAll, drawMap, el } from './usa-map.js';
import { $, esc, shuffle, levelPicker, hud, results, moreGames, clock } from './game-kit.js';
import { GAMES } from './games-meta.js';

const GAME = GAMES.find(g => g.id === 'build-the-map');
const BEST_KEY = 'usa-explorer.build-best.v1'; // best times only (no names), kept on this computer
const LEVELS = [
  { name: 'The Gulf Coast', blurb: 'Alabama and its neighbors: 8 states around the Gulf of Mexico.', tag: '8 states', diff: 'easy', ids: ['alabama', 'mississippi', 'louisiana', 'texas', 'florida', 'georgia', 'tennessee', 'arkansas'] },
  { name: 'One Census region', blurb: 'Pick the Northeast, Midwest, South or West and build it.', tag: '9–16 states', diff: 'standard', region: true },
  { name: 'All 50 states', blurb: 'The whole country, Alaska and Hawaii included (in their boxes).', tag: '50 states', diff: 'hard', ids: null }
];

loadAll().then(data => {
  const root = $('#ug-root');
  moreGames($('#ug-more'), GAME.id);
  const best = () => { try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}') || {}; } catch (e) { return {}; } };
  const saveBest = (k, ms) => { const b = best(); if (!b[k] || ms < b[k]) { b[k] = Math.round(ms); try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch (e) {} } return best()[k]; };

  function menu() {
    levelPicker(root, GAME, LEVELS, L => L === 1 ? regionMenu() : play(L, LEVELS[L].ids || data.states.map(s => s.id), L === 2 ? 'all' : 'gulf'));
  }
  function regionMenu() {
    const regs = ['Northeast', 'Midwest', 'South', 'West'];
    root.innerHTML = `<div class="ug-panel"><p class="ug-prompt">Choose a Census region</p><p class="ug-help">The U.S. Census Bureau sorts the states into four regions. They are one common way to group states — not the only one.</p>
      <div class="ug-levels">${regs.map(r => { const n = data.states.filter(s => s.region === r).length; return `<button type="button" class="ug-level" data-r="${r}"><b>${r}</b><small>${n} states</small></button>`; }).join('')}</div>
      <p><button type="button" class="ux-btn ghost" data-back>← Levels</button></p></div>`;
    root.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => play(1, data.states.filter(s => s.region === b.dataset.r).map(s => s.id), b.dataset.r.toLowerCase())));
    root.querySelector('[data-back]').addEventListener('click', menu);
    root.querySelector('[data-r]').focus();
  }

  function play(L, ids, key) {
    const lv = LEVELS[L];
    let placed = 0, mistakes = 0, sel = null;
    root.innerHTML = `<div class="ug-panel"><div class="ug-hud" id="bm-hud"></div>
      <p class="ug-prompt" id="bm-q">Drag a state onto its outline — or tap a state, then tap its outline.</p>
      <div class="ug-play"><div class="ug-map" id="bm-map"></div>
      <div class="ug-side"><div class="ug-chips" id="bm-chips" role="group" aria-label="States to place"></div>
      <p class="ug-feedback" id="bm-fb" role="status" aria-live="polite"></p>
      <p class="ug-help">Keyboard: <kbd>Tab</kbd> to a state name and press <kbd>Enter</kbd>. Then <kbd>Tab</kbd> into the map’s empty outlines (numbered west to east) and press <kbd>Enter</kbd> on the right one. Use the zoom buttons below the map for tiny states.</p></div></div></div>`;
    const H = hud($('#bm-hud'));
    const upd = () => H.set({ round: null, score: placed, extra: `${placed} of ${ids.length} placed · ${mistakes} miss${mistakes === 1 ? '' : 'es'}` });
    $('#bm-hud').addEventListener('click', e => { if (e.target.closest('[data-quit]')) { H.stopTimer(); menu(); } });
    upd(); H.startTimer();
    const layout = L === 2 ? 'inset' : 'true';
    const map = drawMap($('#bm-map'), data, { layout, labels: false, focusable: false, relief: false, rivers: false, include: L === 2 ? null : undefined,
      title: 'Map with empty state outlines', onPick: id => tryPlace(id) });
    map.labels(false);
    const want = new Set(ids);
    Object.keys(map.nodes).forEach(id => map.mark(id, want.has(id) ? 'ug-empty' : 'ug-ctx'));
    if (L < 2) requestAnimationFrame(() => { const bs = ids.map(i => map.info[i].box); map.focusBox([Math.min(...bs.map(b => b[0])), Math.min(...bs.map(b => b[1])), Math.max(...bs.map(b => b[2])), Math.max(...bs.map(b => b[3]))], 0.06); });
    // keyboard: empty outlines become focusable, numbered west → east (no names, so the game stays a game)
    const order = ids.slice().sort((a, b) => map.info[a].label.x - map.info[b].label.x);
    order.forEach((id, i) => { const n = map.nodes[id]; n.setAttribute('tabindex', '-1'); n.setAttribute('role', 'button'); n.setAttribute('aria-label', `Empty outline ${i + 1} of ${ids.length}`); });
    const labels = el('g', null, map.gLabels.parentNode);
    // zoom buttons
    const zb = document.createElement('div'); zb.style.cssText = 'position:absolute;right:8px;bottom:8px;display:flex;gap:6px';
    zb.innerHTML = '<button type="button" class="ux-btn ghost" data-z="in" aria-label="Zoom in">+</button><button type="button" class="ux-btn ghost" data-z="out" aria-label="Zoom out">−</button><button type="button" class="ux-btn ghost" data-z="home">Fit</button>';
    $('#bm-map').appendChild(zb);
    zb.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; if (b.dataset.z === 'in') map.zoom(1.6); else if (b.dataset.z === 'out') map.zoom(1 / 1.6); else map.home(); });

    const chips = $('#bm-chips'), fb = $('#bm-fb');
    chips.innerHTML = shuffle(ids).map(id => `<button type="button" class="ug-chip" data-id="${id}" aria-pressed="false">${esc(data.byId[id].name)}</button>`).join('');
    const setOutlinesTab = on => order.forEach(id => { if (map.nodes[id].classList.contains('ug-empty')) map.nodes[id].setAttribute('tabindex', on ? '0' : '-1'); });
    function select(id) {
      sel = id;
      chips.querySelectorAll('.ug-chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.id === id)));
      fb.className = 'ug-feedback'; fb.textContent = id ? `${data.byId[id].name} picked up. Now choose its outline on the map.` : '';
      setOutlinesTab(!!id);
    }
    function tryPlace(target, chipId = sel) {
      if (!chipId) { fb.className = 'ug-feedback'; fb.textContent = 'First choose a state name from the list.'; return false; }
      if (!want.has(target) || !map.nodes[target].classList.contains('ug-empty')) return false;
      if (target === chipId) {
        const n = map.nodes[target];
        n.classList.remove('ug-empty'); n.classList.add('ug-placed'); n.setAttribute('tabindex', '-1'); n.removeAttribute('role'); n.setAttribute('aria-label', data.byId[target].name);
        const p = map.info[target].label;
        el('text', { x: p.x, y: p.y + 4, class: 'ug-mark', style: 'font-size:calc(11px * var(--u,1))' }, labels).textContent = data.byId[target].postal;
        const chip = chips.querySelector(`[data-id="${chipId}"]`), nextChip = chip.nextElementSibling;
        chip.classList.add('gone'); placed++;
        fb.className = 'ug-feedback ok'; fb.textContent = `${data.byId[target].name} snapped into place!`;
        select(null); upd();
        if (placed === ids.length) return finish(), true;
        const nx = chips.querySelector('.ug-chip:not(.gone)'); (nextChip && !nextChip.classList.contains('gone') ? nextChip : nx).focus({ preventScroll: true });
        return true;
      }
      mistakes++; upd();
      const n = map.nodes[target]; n.classList.add('shake'); setTimeout(() => n.classList.remove('shake'), 400);
      fb.className = 'ug-feedback no'; fb.textContent = `Not that outline. Look at ${data.byId[chipId].name}’s shape and neighbors and try again.`;
      return false;
    }
    chips.addEventListener('click', e => { const c = e.target.closest('.ug-chip'); if (c && !dragMoved) select(sel === c.dataset.id ? null : c.dataset.id); });
    // drag and drop with pointer events (mouse, touch, pen)
    let drag = null, dragMoved = false, ghost = null;
    chips.addEventListener('pointerdown', e => { const c = e.target.closest('.ug-chip'); if (!c) return; drag = { id: c.dataset.id, x: e.clientX, y: e.clientY }; dragMoved = false; c.setPointerCapture(e.pointerId); });
    chips.addEventListener('pointermove', e => {
      if (!drag) return;
      if (!dragMoved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      if (!dragMoved) { dragMoved = true; ghost = document.createElement('div'); ghost.className = 'ug-ghost'; ghost.textContent = data.byId[drag.id].name; document.body.appendChild(ghost); }
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
    });
    const end = e => {
      if (!drag) return;
      if (dragMoved) {
        ghost.remove(); ghost = null;
        let hit = map.hitState(e.clientX, e.clientY);
        // snap-to: a drop close to the right outline's middle also counts
        if (hit !== drag.id) { const p = map.info[drag.id].label, c = map.toSvg(e.clientX, e.clientY), u = map.svg.viewBox.baseVal.width / map.svg.clientWidth; if (Math.hypot(p.x - c.x, p.y - c.y) / u < 28) hit = drag.id; }
        if (hit) tryPlace(hit, drag.id); else { fb.className = 'ug-feedback'; fb.textContent = 'Drop the name onto the map.'; }
        setTimeout(() => { dragMoved = false; }, 0);
      }
      drag = null;
    };
    chips.addEventListener('pointerup', end); chips.addEventListener('pointercancel', () => { if (ghost) ghost.remove(); ghost = null; drag = null; dragMoved = false; });
    chips.querySelector('.ug-chip').focus({ preventScroll: true });

    function finish() {
      const t = H.stopTimer(), b = saveBest(key, t);
      const score = ids.length;
      setTimeout(() => results(root, { game: GAME, level: L, levelName: lv.name + (L === 1 ? ' — ' + key.replace(/^./, c => c.toUpperCase()) : ''), score, max: ids.length, pass: true, difficulty: lv.diff, timeMs: t, best: b,
        condition: `Built ${ids.length} states in ${clock(t)} with ${mistakes} misses`, passText: `You placed every state with ${mistakes} miss${mistakes === 1 ? '' : 'es'}.`, again: () => play(L, ids, key), levels: menu }), 900);
    }
  }
  menu();
}).catch(e => { console.error(e); $('#ug-root').innerHTML = '<div class="ug-panel"><p>Sorry — the game could not load.</p></div>'; });
