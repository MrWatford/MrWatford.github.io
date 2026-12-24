// U.S. Explorer — Regional Expedition: pick a Census region, visit every state, then a 5-question checkpoint.
import { loadAll, drawMap, esc, fmt, shuffle, REGION_COLORS } from './usa-map.js';

const $ = s => document.querySelector(s);
const KEY = 'usa-explorer.expedition.v1'; // which regions' checkpoints were passed (region names only, this computer)
const BLURB = {
  Northeast: 'Nine states from Maine to Pennsylvania: old colonial towns, rocky Atlantic coasts and some of the biggest cities in the country.',
  Midwest: 'Twelve states in the nation’s middle: the Great Lakes, wide farm plains and the upper Mississippi River.',
  South: 'Sixteen states plus Washington, D.C., from Delaware to Texas — the Gulf Coast, the southern Appalachians, and our own Alabama.',
  West: 'Thirteen states from the Rocky Mountains to the Pacific, including Alaska and Hawaii: deserts, volcanoes, forests and the highest peaks.'
};

loadAll().then(data => {
  const root = $('#ex-root');
  const done = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const mark = r => { const d = new Set(done()); d.add(r); try { localStorage.setItem(KEY, JSON.stringify([...d])); } catch (e) {} };

  function menu() {
    const d = done();
    root.innerHTML = `<section class="ut-card" aria-labelledby="ex-pick-h"><h2 id="ex-pick-h">Choose a region</h2><div class="ex-regions">${Object.keys(BLURB).map(r => {
      const n = data.states.filter(s => s.region === r).length;
      return `<button type="button" class="ex-region" data-r="${r}"><b><i style="background:${REGION_COLORS[r]}"></i>${r}</b><span>${n} states</span><p>${BLURB[r]}</p>${d.includes(r) ? '<strong>✓ Checkpoint passed</strong>' : ''}</button>`;
    }).join('')}</div></section>`;
    root.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => tour(b.dataset.r)));
  }

  function tour(region) {
    const sts = data.states.filter(s => s.region === region).sort((a, b) => a.capital.lon - b.capital.lon);
    root.innerHTML = `<section class="ut-card"><h2>${region} expedition</h2><p>${BLURB[region]} Choose a state on the map or in the list. Stops are listed west to east.</p>
      <div class="ut-grid"><div class="ut-map" id="ex-map"></div><div id="ex-card" aria-live="polite"><p>Choose a state to start.</p></div></div>
      <h3 style="margin-top:1rem">The stops</h3><div class="ex-stops" id="ex-stops"></div>
      <p style="margin-top:1rem"><button type="button" class="ux-btn" id="ex-check">Take the ${region} checkpoint</button> <button type="button" class="ux-btn ghost" id="ex-back">Choose another region</button></p></section>`;
    const ids = sts.map(s => s.id);
    const map = drawMap($('#ex-map'), data, { layout: 'true', labels: true, focusable: true, title: `Map of the ${region} region`, onPick: id => { if (ids.includes(id)) show(id); } });
    map.setFill(id => ids.includes(id) ? REGION_COLORS[region] : '#33433a');
    requestAnimationFrame(() => {
      const main = ids.filter(i => i !== 'alaska' && i !== 'hawaii').map(i => map.info[i].box);
      map.focusBox([Math.min(...main.map(b => b[0])), Math.min(...main.map(b => b[1])), Math.max(...main.map(b => b[2])), Math.max(...main.map(b => b[3]))], 0.08);
    });
    $('#ex-stops').innerHTML = sts.map(s => `<article class="ex-stop"><h3><button type="button" class="ux-btn ghost" data-s="${s.id}">${esc(s.name)}</button></h3><p>Capital: ${esc(s.capital.name)} · ${s.admitted.slice(0, 4)}</p></article>`).join('');
    $('#ex-stops').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { show(b.dataset.s); $('#ex-card').scrollIntoView({ block: 'nearest' }); } });
    function show(id) {
      const s = data.byId[id];
      map.clearMarks('sel'); map.mark(id, 'sel');
      $('#ex-card').innerHTML = `<h3 style="margin-top:0">${esc(s.name)}</h3><p>${esc(s.summary || '')}</p><ul class="sp-list"><li>Capital: <strong>${esc(s.capital.name)}</strong></li><li>Population (2020): ${fmt(s.pop2020)}</li><li>Highest point: ${esc(s.highest.name)}, ${fmt(s.highest.ft)} ft</li>${s.climate && s.climate[0] ? `<li>Main climate: ${esc(s.climate[0].name)}</li>` : ''}</ul><a class="ux-btn ghost" href="state.html?id=${s.id}">Full profile and quiz →</a>`;
    }
    $('#ex-back').addEventListener('click', menu);
    $('#ex-check').addEventListener('click', () => checkpoint(region, sts));
  }

  function checkpoint(region, sts) {
    const others = data.states.filter(s => s.region !== region);
    const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];
    const big = sts.slice().sort((a, b) => b.area.totalSqMi - a.area.totalSqMi)[0];
    const pop = sts.slice().sort((a, b) => b.pop2020 - a.pop2020)[0];
    const old = sts.slice().sort((a, b) => a.admitted.localeCompare(b.admitted))[0];
    const s1 = pickOne(sts), s2 = pickOne(sts.filter(s => s !== s1));
    const four = (right, wrong) => shuffle([right].concat(shuffle(wrong).slice(0, 3)));
    const Q = [
      { q: `Which of these states is in the ${region}?`, a: s1.name, c: four(s1.name, others.map(o => o.name)) },
      { q: `Which ${region} state has the largest total area?`, a: big.name, c: four(big.name, sts.filter(s => s !== big).map(s => s.name)) },
      { q: `Which ${region} state had the most people in the 2020 Census?`, a: pop.name, c: four(pop.name, sts.filter(s => s !== pop).map(s => s.name)) },
      { q: `What is the capital of ${s2.name}?`, a: s2.capital.name, c: four(s2.capital.name, sts.filter(s => s !== s2).map(s => s.capital.name)) },
      { q: `Which ${region} state joined the Union first?`, a: old.name, c: four(old.name, sts.filter(s => s !== old).map(s => s.name)) }
    ];
    let n = 0, right = 0;
    const card = document.createElement('section'); card.className = 'ut-card'; card.setAttribute('aria-live', 'polite');
    root.innerHTML = ''; root.appendChild(card);
    const ask = () => {
      const x = Q[n];
      card.innerHTML = `<h2>${region} checkpoint · question ${n + 1} of ${Q.length}</h2><p class="sp-summary"><strong>${esc(x.q)}</strong></p><div class="ut-chal">${x.c.map(c => `<button type="button" class="ux-btn ghost">${esc(c)}</button>`).join('')}</div><p class="sp-note" id="ex-fb"></p>`;
      card.querySelectorAll('.ut-chal button').forEach(b => b.addEventListener('click', () => {
        const ok = b.textContent === x.a; if (ok) right++;
        card.querySelectorAll('.ut-chal button').forEach(z => { z.disabled = true; if (z.textContent === x.a) z.style.outline = '3px solid #3d8b5a'; });
        $('#ex-fb').textContent = ok ? 'Correct!' : `The answer is ${x.a}.`;
        const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'ux-btn'; nx.textContent = n < Q.length - 1 ? 'Next →' : 'See result';
        nx.addEventListener('click', () => { n++; if (n < Q.length) ask(); else result(); }); card.appendChild(nx); nx.focus();
      }));
      card.querySelector('.ut-chal button').focus();
    };
    const result = () => {
      const pass = right >= 4; if (pass) mark(region);
      card.innerHTML = `<h2>${right} of ${Q.length}</h2><p>${pass ? `Expedition complete — you know the ${region}!` : 'Get 4 of 5 to complete this region. Tour the states again and retry.'}</p><p><button type="button" class="ux-btn" id="ex-again">Try again</button> <button type="button" class="ux-btn ghost" id="ex-menu">Choose a region</button></p>`;
      $('#ex-again').addEventListener('click', () => checkpoint(region, sts)); $('#ex-menu').addEventListener('click', menu);
    };
    ask();
  }
  menu();
}).catch(e => { console.error(e); $('#ex-root').textContent = 'Sorry — the expedition could not load.'; });
