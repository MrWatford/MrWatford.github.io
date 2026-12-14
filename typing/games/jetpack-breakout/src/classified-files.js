import { DISCOVERIES } from './discoveries.js';

const $ = id => document.getElementById(id);
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const icons = {
  vault: 'M35 20h60v54H35zm30 8a18 18 0 1 1 0 36 18 18 0 0 1 0-36zm-9 18h18m-9-9v18',
  craft: 'M21 59q43-36 88 0-44 20-88 0zm25-12 8-16h22l10 16m-31 23-6 12m30-12 6 12',
  dinosaur: 'M20 65l28-12 11-16 11-14 27 4 9 11-3 11-28 3-10 19-13 12m10-21 12 17h11m-48-20-9 14m58-41h1',
  rift: 'M65 20a29 29 0 1 1 0 58 29 29 0 0 1 0-58zm-12 41 11-24h12l-12 23zm-25-18 7 2m68 12 10 4m-26-43 6-8',
  titan: 'M51 19h28v22H51zm5 9h6m6 0h6M44 44h42v23H44zm-9 1h9m42 0h10M51 67v14m29-14v14M58 50l7 9 7-9',
  holiday: 'M65 15l-8 16h16zm0 16L45 51h40zm-7 21L37 69h56L73 52m-12 18v12m-29-9h13v9H32zm53 0h13v9H85z',
  archive: 'M41 19h39l12 12v48H41zm39 0v13h12M49 39h23m-23 11h35m-35 11h35m-35 11h23M33 27v52',
  prototype: 'M65 17l21 24-21 37-21-37zm0 0v61M38 34l-10 14 5 20m59-34 10 14-5 20M51 80l-6 8m33-8 7 8',
};

function illustrate(canvas, discovery, known) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const color = known ? '#' + discovery.color.toString(16).padStart(6, '0') : '#6d8a9d';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(canvas.width / 130, canvas.height / 97);
  ctx.fillStyle = '#0a1826';
  ctx.fillRect(0, 0, 130, 97);
  ctx.strokeStyle = '#263b4d';
  ctx.lineWidth = 0.7;
  for (let x = 7; x < 130; x += 10) ctx.stroke(new Path2D(`M${x} 0v97`));
  for (let y = 7; y < 97; y += 10) ctx.stroke(new Path2D(`M0 ${y}h130`));
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(known ? icons[discovery.shape] : 'M41 43v33h48V43zm9 0V30a15 15 0 0 1 30 0v13m-15 12v9'));
  ctx.restore();
}

export function createClassifiedFiles(read) {
  const picker = $('files-picker');
  function render(preferred = picker.value) {
    const { discoveries } = read();
    picker.replaceChildren();
    for (const [index, item] of DISCOVERIES.entries()) {
      picker.add(new Option(discoveries[item.id] ? item.name : `Unidentified signal ${index + 1}`, item.id));
    }
    const selected = DISCOVERIES.find(item => item.id === preferred) ?? DISCOVERIES[0];
    picker.value = selected.id;
    const record = discoveries[selected.id];
    const found = Object.keys(discoveries).length;
    const recovered = Object.values(discoveries).filter(item => item.file).length;
    $('files-completion').textContent = `${found} of ${DISCOVERIES.length} discovered · ${Math.floor(found / DISCOVERIES.length * 100)}%`;
    $('files-progress').max = DISCOVERIES.length;
    $('files-progress').value = found;
    $('files-recovered').textContent = `${recovered} of ${DISCOVERIES.length} research files recovered`;
    $('files-name').textContent = picker.selectedOptions[0].textContent;
    $('files-description').textContent = record?.first ? selected.description : 'Fly through its chamber in Classic Breakout to reveal this record.';
    $('files-record').hidden = !record;
    $('files-date').textContent = record ? date.format(record.first) : '';
    $('files-encounters').textContent = record ? record.encounters.toLocaleString('en-US') : '';
    $('files-research').textContent = record?.file ? `${selected.file} · ${date.format(record.file)}`
      : 'Recover the glowing file from the chamber’s coin trail.';
    $('files-excerpt').textContent = record?.file ? selected.excerpt : '';
    $('files-excerpt').hidden = !record?.file;
    illustrate($('files-art'), selected, Boolean(record));
  }
  picker.addEventListener('change', () => render());
  return render;
}
