import { compatibleGadgets, findGadget, GADGETS } from './gadgets.js';
import { pilotStatus } from './progression.js';

const $ = id => document.getElementById(id);
const number = value => value.toLocaleString('en-US');
const icons = {
  magnet: 'M22 27v19a14 14 0 0 0 28 0V27h-8v19a6 6 0 0 1-12 0V27zm0 7h8m12 0h8',
  shield: 'M36 20 52 27v13c0 8-6 13-16 18-10-5-16-10-16-18V27zm-7 18 5 5 9-11',
  boost: 'M34 48l-8-8 19-20 10 1 1 10zm-9-5-8 11m14-6-4 11m10-27 4 4m-19 2 6-12 10-2',
  signal: 'M21 26a22 22 0 0 1 30 0m-25 6a14 14 0 0 1 20 0m-15 6a7 7 0 0 1 10 0m-5 7v12m-7 0h14m-17-9 20-24',
  crate: 'M18 26l18-8 18 8v23l-18 9-18-9zm0 0 18 9 18-9m-18 9v23m-9-36 18 8v9',
  plates: 'M20 28l16-7 16 7v12l-16 8-16-8zm0 12v8l16 8 16-8v-8m-16-6v9',
  coins: 'M24 28a12 12 0 1 1 0 24 12 12 0 0 1 0-24zm0 6v12m17-22h10m-5-5v10m-8 9h14m-14 7h14m-14 7h14',
  repair: 'M20 27h32v26H20zm11 0v-7h10v7m-11 13h12m-6-6v12',
  radar: 'M36 20a18 18 0 1 1 0 36 18 18 0 0 1 0-36zm0 9a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 9 15-13m-21 9 2 2m13 8 2 1',
  clock: 'M36 23a16 16 0 1 1 0 32 16 16 0 0 1 0-32zm0 6v10l-6 5m1-26h10m8 8 4-4',
  eject: 'M24 43V29l12-11 12 11v14l-12-10zm-1 6h26m-21 1v8m8-8v8m8-8v8',
  level: 'M20 36h11l5-8 5 8h11m-32 7h32m-17-21h0.1m0 28h0.1m-14-9v-7m30 7v-7',
  rings: 'M24 25a15 15 0 0 0 0 26m24-26a15 15 0 0 1 0 26m-19-21a9 9 0 0 0 0 16m14-16a9 9 0 0 1 0 16m-7-12v8m-4-4h8',
  plus: 'M36 18v11m0 18v11M16 38h11m18 0h11M30 32h12v12H30zm-8-9 6 6m16 18 6 6m0-30-6 6m-16 18-6 6',
  target: 'M36 24a14 14 0 1 1 0 28 14 14 0 0 1 0-28zm0-7v14m0 14v14M15 38h14m14 0h14m-21 0h0.1',
};

function drawIcon(canvas, gadget) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(canvas.width / 72, canvas.height / 72);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const chassis = new Path2D('M20 9h32l13 13v28L52 63H20L7 50V22zm-1 5-7 9m48 25-7 9');
  ctx.fillStyle = '#102837';
  ctx.fill(chassis);
  ctx.strokeStyle = '#4c6a7a';
  ctx.lineWidth = 1.25;
  ctx.stroke(chassis);
  ctx.strokeStyle = gadget.color;
  ctx.shadowColor = gadget.color;
  ctx.shadowBlur = 7;
  ctx.lineWidth = 2.3;
  ctx.stroke(new Path2D(icons[gadget.icon]));
  ctx.restore();
}

export function createGadgetLab(save, audio) {
  const picker = $('gadgets-picker');
  const buy = $('gadgets-buy');
  const message = $('gadgets-message');
  const slots = [$('gadget-slot-1'), $('gadget-slot-2')];
  let pending = false;

  function render(preferred = picker.value) {
    const { gadgets, coins, progression } = save.read();
    const level = pilotStatus(progression.xp).level;
    const current = findGadget(preferred) ?? GADGETS[0];
    picker.replaceChildren();
    for (const gadget of GADGETS) {
      const status = gadgets.equipped.includes(gadget.id) ? 'Equipped' : gadgets.owned.includes(gadget.id) ? 'Owned'
        : level < gadget.level ? 'Level ' + gadget.level : number(gadget.price) + ' coins';
      picker.add(new Option(gadget.name + ' · ' + status, gadget.id));
    }
    picker.value = current.id;
    $('gadgets-owned').textContent = `${gadgets.owned.length} of ${GADGETS.length} owned`;
    $('gadgets-balance').textContent = number(coins);
    $('gadgets-category').textContent = current.category;
    $('gadgets-name').textContent = current.name;
    $('gadgets-description').textContent = current.description;
    drawIcon($('gadgets-icon'), current);
    const conflict = GADGETS.find(gadget => gadget.id !== current.id && !compatibleGadgets(current.id, gadget.id));
    $('gadgets-compatibility').hidden = !conflict;
    $('gadgets-compatibility').textContent = conflict ? `Incompatible with ${conflict.name}.` : '';
    const owned = gadgets.owned.includes(current.id);
    $('gadgets-availability').textContent = gadgets.equipped.includes(current.id) ? 'Equipped for Classic' : owned ? 'Owned · Choose a slot to equip'
      : level < current.level ? `Unlocks at level ${current.level}` : coins < current.price ? `${number(current.price - coins)} more coins needed` : 'Available for purchase';
    buy.hidden = owned;
    buy.disabled = pending || level < current.level || coins < current.price;
    buy.textContent = `Buy for ${number(current.price)} coins`;
    slots.forEach((field, index) => {
      field.replaceChildren(new Option('Empty', ''));
      for (const id of gadgets.owned) {
        const item = findGadget(id);
        const occupied = id === gadgets.equipped[1 - index];
        const compatible = compatibleGadgets(id, gadgets.equipped[1 - index]);
        const suffix = occupied ? ' · Other slot' : compatible ? '' : ' · Incompatible';
        const option = new Option(item.name + suffix, id);
        option.disabled = !compatible;
        field.add(option);
      }
      field.value = gadgets.equipped[index] ?? '';
      field.disabled = pending;
      $('gadget-slot-' + (index + 1) + '-effect').textContent = findGadget(field.value)?.description ?? 'Choose an owned gadget.';
    });
  }

  async function change(operation, describe) {
    if (pending) return;
    const focus = document.activeElement;
    pending = true;
    render();
    try {
      const status = await save.transact(operation);
      if (status === 'purchased') audio.play('purchase');
      message.textContent = describe(status) + (save.available ? '' : ' Changes last for this session.');
    } finally {
      pending = false;
      render();
      if (!$('gadgets-panel').hidden && document.activeElement === document.body) {
        (focus === buy && buy.hidden ? picker : focus).focus();
      }
    }
  }

  buy.addEventListener('click', () => {
    const item = findGadget(picker.value);
    change(() => save.buyGadget(item.id), status => ({ purchased: `${item.name} added to your loadout choices.`,
      owned: `${item.name} is already owned.`, locked: 'Reach the required pilot level.', insufficient: 'You need more coins.' })[status]
      ?? 'Gadget unavailable.');
  });
  slots.forEach((field, index) => field.addEventListener('change', () => {
    const id = field.value || null;
    change(() => save.equipGadget(index, id), status => status === 'equipped'
      ? (id ? `${findGadget(id).name} equipped in slot ${index + 1}.` : `Slot ${index + 1} cleared.`)
      : status === 'incompatible' ? 'Those gadgets cannot share a loadout.' : 'Choose an owned gadget.');
  }));
  picker.addEventListener('change', () => { message.textContent = ''; render(); });
  return { render, open(preferred) { message.textContent = ''; render(preferred); } };
}
