(() => {
  const room = document.querySelector('[data-ca-room]');
  if (!room) return;
  const find = (selector) => room.querySelector(selector);
  const all = (selector) => [...room.querySelectorAll(selector)];
  const eras = all('[data-ca-era-choice]'), clues = all('[data-ca-clue]');
  const labels = all('[data-ca-label]'), done = new Set();
  const text = find('[data-ca-text]'), response = find('[data-ca-response]');
  const meter = find('progress'), count = find('[data-ca-count]');
  let clue = 'dome', era = 'before';
  function updateView() {
    const later = era === 'later';
    const visible = (node, show) => { node.style.display = show ? '' : 'none'; node.toggleAttribute('hidden', !show); };
    visible(find('[data-ca-later]'), later);
    all('[data-ca-dot]').forEach(dot => {
      visible(dot, dot.dataset.caDot !== 'towers' || later);
      dot.classList.toggle('ca-selected', dot.dataset.caDot === clue);
    });
    eras.forEach(b => b.setAttribute('aria-pressed', b.dataset.caEraChoice === era));
    find('[data-ca-era]').textContent = later ? 'Later Ottoman view · Additions across several periods' : 'Late Byzantine Constantinople · Before 1453';
  }
  const record = () => find('#ca-clue-' + clue);
  function updateClue() {
    clues.forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.caClue === clue);
      b.querySelector('[data-ca-mark]').textContent = done.has(b.dataset.caClue) ? ' ✓' : '';
    });
    text.textContent = record().content.textContent;
    response.textContent = done.has(clue) ? record().dataset.note : '';
    labels.forEach(button => button.setAttribute('aria-disabled', String(done.has(clue))));
    meter.value = done.size;
    count.textContent = done.size + ' of 3 labels filed';
    updateView();
  }
  eras.forEach(button => button.addEventListener('click', () => {
    era = button.dataset.caEraChoice; updateView();
  }));
  clues.forEach(button => button.addEventListener('click', () => {
    clue = button.dataset.caClue;
    updateClue();
  }));
  labels.forEach(button => button.addEventListener('click', () => {
    if (done.has(clue)) return;
    if (button.dataset.caLabel !== record().dataset.answer) {
      response.textContent = 'Not quite. Compare what is visible in both views with what the source tells you. Try another label.';
      return;
    }
    done.add(clue);
    updateClue();
    if (done.size === 3) {
      response.textContent += ' All three labels are filed. Architecture study complete.';
      document.dispatchEvent(new CustomEvent('history:constantinople-checkpoint', {detail:'architecture'}));
    }
  }));
  find('[data-ca-reset]').addEventListener('click', () => {
    done.clear(); clue = 'dome'; era = 'before'; updateClue(); clues[0].focus();
  });
  updateClue();
  all('[data-ca-play]').forEach(node => node.hidden = false);
})();
