(() => {
 const game = document.querySelector('[data-dl-game]');
 if (!game) return;
 const cards = [...game.querySelectorAll('[data-dl-card]')];
 const slots = [...game.querySelectorAll('[data-dl-slot]')];
 const feedback = game.querySelector('[data-dl-feedback]');
 const checkButton = game.querySelector('[data-dl-check]');
 const resetButton = game.querySelector('[data-dl-reset]');
 const n = slots.length;
 const times = [...game.querySelectorAll('[data-dl-time]')].map(t => t.content.textContent.trim());
 const labels = new Map(cards.map(card => [Number(card.dataset.dlCard),card.textContent.trim()]));
 let placed, done, wrong, pick;
 function render() {
  cards.forEach(card => {
   const id = Number(card.dataset.dlCard), locked = done.has(id);
   card.disabled = locked;
   card.setAttribute('aria-pressed', String(id === pick));
   const i = placed.indexOf(id);
   card.setAttribute('aria-label', labels.get(id) + (locked ? ', verified' : i < 0 ? '' : ', in space ' + (i + 1)));
   card.dataset.placed = String(i >= 0);
  });
  slots.forEach((slot,i) => {
   const id = placed[i], locked = done.has(i), value = id === null ? 'Place an event' : labels.get(id);
   slot.querySelector('[data-dl-value]').textContent = locked ? times[i] + ' · ' + value : value;
   slot.querySelector('.dl-mark').textContent = locked ? '✓' : i+1;
   slot.dataset.verified = String(locked);
   slot.dataset.review = String(wrong.has(i));
   slot.setAttribute('aria-disabled',String(locked));
   slot.setAttribute('aria-label','Space ' + (i+1) + ': ' + value + (locked ? ', verified at ' + times[i] : wrong.has(i) ? ', review placement' : ''));
  });
 }
 function say(msg) { feedback.textContent = done.size + ' of ' + n + ' verified. ' + msg; }
 function reset() {
  placed = Array(n).fill(null);
  done = new Set();
  wrong = new Set();
  pick = null;
  render();
  say('Choose an event card to get started.');
 }
 cards.forEach(card => card.addEventListener('click', () => {
  const id = Number(card.dataset.dlCard);
  pick = pick === id ? null : id;
  render();
  say(pick === null ? 'Selection cleared.' : labels.get(pick) + ' selected. Choose a space.');
 }));
 slots.forEach((slot,i) => slot.addEventListener('click', () => {
  if (done.has(i)) { say('This space is already verified.'); return; }
  if (pick === null) { say('Select an event card before choosing a space.'); return; }
  const last = placed.indexOf(pick);
  if (last !== i) {
   // Move to a blank space, swap two placed cards, or return a displaced card to the bank.
   if (last >= 0) { placed[last] = placed[i]; wrong.delete(last); }
   placed[i] = pick;
  }
  wrong.delete(i);
  const label = labels.get(pick);
  pick = null;
  render();
  say(label + ' in space ' + (i+1) + '.');
 }));
 checkButton.addEventListener('click', () => {
  if (placed.includes(null)) { say('Fill all five spaces before checking.'); return; }
  pick = null;
  wrong.clear();
  placed.forEach((id,i) => { if (id === i) done.add(i); else wrong.add(i); });
  render();
  if (done.size === n) say('Workday complete! The clock now shows Mary’s reported times.');
  else say('Keep the checked cards. Reread the clue and move the events in the outlined spaces.');
 });
 resetButton.addEventListener('click', reset);
 reset();
 game.hidden = false;
})();
