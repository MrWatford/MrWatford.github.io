import { findJetpack, JETPACKS } from './jetpacks.js';
import { findOutfit, OUTFITS } from './outfits.js';
import { pilotStatus } from './progression.js';

const $ = id => document.getElementById(id);
const number = value => value.toLocaleString('en-US');

function createEquipmentBrowser({ save, canvas, audio, changed }, { prefix, pickerId, collection, catalog, kind, rotation, tool, buy, equip, pairedJetpack }) {
  const field = name => $(prefix + '-' + name);
  const category = field('category');
  const picker = field(pickerId);
  const ownedButton = field('owned');
  const action = field('action');
  const test = field('test');
  const drag = field('drag');
  const message = field('message');
  const preview = { item: catalog[0], rotation, thrust: false, bounds: null };
  let ownedOnly = false;
  let pending = false;
  let pointer = null;
  for (const name of new Set(catalog.map(item => item.category))) category.add(new Option(name, name));

  function stop() {
    preview.thrust = false;
    test.setAttribute('aria-pressed', 'false');
    test.textContent = tool.label;
    tool.stop?.();
    changed();
  }

  function measure() {
    const frame = canvas.getBoundingClientRect();
    const area = drag.getBoundingClientRect();
    preview.bounds = {
      width: frame.width, height: frame.height,
      x: area.left + area.width / 2 - frame.left, y: area.top + area.height / 2 - frame.top,
      availableWidth: area.width, availableHeight: area.height,
    };
    changed();
  }

  function details(data) {
    const { item } = preview;
    const inventory = data[collection];
    field('details').hidden = !item;
    field('preview-tools').hidden = !item;
    field('empty').hidden = Boolean(item);
    field('coins').textContent = number(data.coins);
    field('inventory').textContent = `${inventory.owned.length} of ${catalog.length} owned`;
    if (pairedJetpack) preview.jetpack = findJetpack(data.jetpacks.equipped);
    if (item) {
      const owned = inventory.owned.includes(item.id);
      const equipped = inventory.equipped === item.id;
      const locked = pilotStatus(data.progression.xp).level < item.level;
      const rarity = field('rarity');
      rarity.dataset.rarity = item.rarity.toLowerCase();
      rarity.textContent = item.rarity === item.category ? item.rarity : item.rarity + ' · ' + item.category;
      field('name').textContent = item.name;
      field('description').textContent = item.description;
      field('state').textContent = equipped ? 'Equipped' : owned ? 'In your inventory' : locked
        ? `Unlocks at level ${item.level}` : data.coins < item.price
          ? `${number(item.price - data.coins)} more coins needed` : 'Available for purchase';
      action.textContent = owned ? 'Equip ' + kind : `Buy for ${number(item.price)} coins`;
      action.hidden = equipped;
      action.disabled = pending || (!owned && (locked || data.coins < item.price));
    }
    changed();
  }

  function select(item, data) {
    if (preview.item !== item) {
      stop();
      preview.item = item;
      preview.rotation = rotation;
    }
    picker.value = item?.id ?? '';
    details(data);
  }

  function refresh(preferred = picker.value) {
    const data = save.read();
    const inventory = data[collection];
    const visible = catalog.filter(item => (category.value === 'all' || category.value === item.category)
      && (!ownedOnly || inventory.owned.includes(item.id)));
    picker.replaceChildren();
    const level = pilotStatus(data.progression.xp).level;
    for (const item of visible) {
      const suffix = inventory.equipped === item.id ? 'Equipped' : inventory.owned.includes(item.id) ? 'Owned'
        : level < item.level ? 'Level ' + item.level : number(item.price) + ' coins';
      picker.add(new Option(item.name + ' · ' + suffix, item.id));
    }
    picker.disabled = !visible.length;
    select(visible.find(item => item.id === preferred) ?? visible[0], data);
  }

  function filter() {
    message.textContent = '';
    refresh();
  }

  category.addEventListener('change', filter);
  ownedButton.addEventListener('click', () => {
    ownedOnly = !ownedOnly;
    ownedButton.setAttribute('aria-pressed', String(ownedOnly));
    filter();
  });
  picker.addEventListener('change', () => {
    message.textContent = '';
    select(catalog.find(item => item.id === picker.value), save.read());
  });
  action.addEventListener('click', async () => {
    if (pending || !preview.item) return;
    const { id, name } = preview.item;
    const owned = save.read()[collection].owned.includes(id);
    pending = true;
    details(save.read());
    try {
      const result = await save.transact(() => owned ? equip(id) : buy(id));
      if (result === 'purchased') audio.play('purchase');
      const messages = {
        true: `${name} equipped.`, false: `This ${kind} is still locked.`,
        purchased: `${name} added to your inventory.`, owned: `${name} is already yours.`,
        locked: `Reach the required pilot level to buy this ${kind}.`, insufficient: 'You need more coins.',
      };
      message.textContent = (messages[result] ?? `This ${kind} is unavailable.`)
        + (save.available ? '' : ' Browser storage is unavailable. Changes last for this session.');
    } finally {
      pending = false;
      refresh();
      if (document.activeElement === document.body && !field('panel').hidden) {
        (action.hidden || action.disabled ? picker : action).focus();
      }
    }
  });

  for (const [name, direction] of [['left', -1], ['right', 1]]) {
    field(name).addEventListener('click', () => {
      preview.rotation = (preview.rotation + direction * Math.PI / 4) % (2 * Math.PI);
      changed();
    });
  }
  test.addEventListener('click', () => {
    if (preview.thrust) { stop(); return; }
    preview.thrust = true;
    tool.start?.(preview.item);
    test.setAttribute('aria-pressed', 'true');
    test.textContent = tool.activeLabel;
    changed();
  });
  drag.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !preview.item || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX };
    drag.setPointerCapture(event.pointerId);
    drag.classList.add('rotating');
  });
  drag.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    preview.rotation = (preview.rotation + (event.clientX - pointer.x) * 0.012) % (2 * Math.PI);
    pointer.x = event.clientX;
    changed();
  });
  drag.addEventListener('lostpointercapture', () => {
    pointer = null;
    drag.classList.remove('rotating');
  });

  return {
    preview, refresh, stop, measure,
    open(preferred = save.read()[collection].equipped) {
      category.value = 'all';
      ownedOnly = false;
      ownedButton.setAttribute('aria-pressed', 'false');
      preview.rotation = rotation;
      message.textContent = '';
      refresh(preferred);
      measure();
    },
  };
}

export function createWorkshop(options) {
  const { save, audio } = options;
  return createEquipmentBrowser(options, {
    prefix: 'workshop', pickerId: 'pack', collection: 'jetpacks', catalog: JETPACKS, kind: 'jetpack', rotation: 2.66,
    buy: save.buyJetpack, equip: save.equipJetpack,
    tool: {
      label: 'Test exhaust', activeLabel: 'Stop exhaust',
      start(pack) { audio.unlock(); audio.ignite(pack); audio.thrust(true, undefined, pack); },
      stop() { audio.thrust(false); },
    },
  });
}

export function createLocker(options) {
  const { save } = options;
  return createEquipmentBrowser(options, {
    prefix: 'locker', pickerId: 'outfit', collection: 'outfits', catalog: OUTFITS, kind: 'outfit', rotation: -0.48,
    buy: save.buyOutfit, equip: save.equipOutfit, pairedJetpack: true,
    tool: { label: 'Flight pose', activeLabel: 'Standing pose' },
  });
}
