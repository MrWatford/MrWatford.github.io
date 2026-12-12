(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const controls = $('press-controls');
  if (!controls) return;
  const target = 'MAINZ', tiles = $('press-type'), rack = $('press-pages');
  const status = $('press-status'), inkButton = $('press-ink'), pull = $('press-pull');
  let count = 0, inked = false, copies = 0;
  function render() {
    tiles.replaceChildren();
    for (const letter of target.slice(0,count).padEnd(target.length, '·').split('').reverse()) {
      const tile = document.createElement('b'); tile.textContent = letter; tiles.append(tile);
    }
    tiles.classList.toggle('inked', inked);
    $('press-letters').textContent = count ? 'Reading order: '+target.slice(0,count) : 'No letters set.';
    for (const ch of controls.querySelectorAll('[data-letter]')) ch.setAttribute('aria-disabled',String(count===target.length));
    inkButton.setAttribute('aria-disabled',String(copies===2||inked));
    pull.setAttribute('aria-disabled',String(copies===2));
  }
  function reset() {
    count = copies = 0; inked = false;
    const p = document.createElement('p'); p.textContent = 'Nothing printed yet.'; rack.replaceChildren(p);
    status.textContent = 'Find the first letter of MAINZ.';
    render();
  }
  controls.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const letter = button.dataset.letter;
    if (letter) {
      if (count === target.length) return;
      if (letter !== target[count]) { status.textContent = 'Not quite. The next letter is '+target[count]+'.'; return; }
      count++;
      status.textContent = count === target.length ? 'The type is set. Ink the raised faces.' : letter+' is in place. Choose the next letter.';
    } else if (button === inkButton) {
      if (copies === 2 || inked) return;
      if (count !== target.length) { status.textContent = 'Set all five letters before inking.'; return; }
      inked = true; status.textContent = 'Type inked. Press a sheet to transfer the letters.';
    } else if (button === pull) {
      if (copies === 2) return;
      if (!inked) { status.textContent = 'Ink the type before pressing a sheet.'; return; }
      if (copies === 0) rack.replaceChildren();
      const sheet = document.createElement('div');
      sheet.className = 'press-sheet';
      const label = document.createElement('small'); label.textContent = 'Print '+(++copies);
      const word = document.createElement('b'); word.textContent = target;
      sheet.append(label,word); rack.append(sheet); inked = false;
      if(copies===2)document.dispatchEvent(new CustomEvent('history:mainz-checkpoint',{detail:'prints'}));
      status.textContent = copies === 2 ? 'Two matching prints from one setting of type. That’s the advantage of reusable type.' : 'First print complete. Keep the letters in place and ink them again.';
    } else if (button.id === 'press-reset') { reset(); return; }
    render();
  });
  reset(); controls.hidden = false; $('press-paper').hidden = true;
})();
