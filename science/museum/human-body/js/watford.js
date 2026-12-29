// Mr. Watford, exactly as he looks on the home page. This file moves pieces of the SAME picture (images/mr-watford/explaining.png).
// Never redraw him here. To change how he looks, change the home page picture and he changes everywhere.
const SRC = new URL('../../../../images/mr-watford/explaining.png', import.meta.url).href; let n = 0;
const flip = (p) => p.split(' ').map(q => { const [x, y] = q.split(','); return `${822 - x},${y}`; }).join(' ');
const ARM = '250,350 262,364 272,379 281,403 277,426 253,461 221,503 190,560 100,600 8,560 8,470 60,448 105,452 190,345', INNER = '250,350 262,364 272,379 281,403 277,426 253,461 221,503 214,665', BODY = INNER + ' ' + flip(INNER).split(' ').reverse().join(' ');
const HEAD = '275,8 548,8 548,236 516,242 506,275 490,311 466,341 440,355.5 413,361.5 387,357.5 359,344 330,315 310,262 303,236 275,230';
export class Watford {
  constructor(host) {
    const k = 'mw' + (n++), pic = (id, extra = '') => `<g clip-path="url(#${k}${id})"><image href="${SRC}" width="820" height="665"${extra}/></g>`, clip = (id, s) => `<clipPath id="${k}${id}">${s}</clipPath>`, poly = (p) => `<polygon points="${p}"/>`, SK = '#f2c6a1';
    host.innerHTML = `<svg viewBox="0 0 820 665" aria-hidden="true"><defs>${clip('L', poly(ARM))}${clip('R', poly(flip(ARM)))}${clip('B', poly(BODY))}${clip('H', poly(HEAD))}${clip('M', '<rect x="371" y="264.500" width="75" height="35"/>')}${clip('E', '<ellipse cx="366.700" cy="176" rx="23.500" ry="19"/>')}${clip('F', '<ellipse cx="457.300" cy="179.300" rx="23.500" ry="19"/>')}${clip('W', '<path d="M333 122h70v26h-70zM423 125h70v28h-70z"/>')}</defs>
      <g data-p="all"><g fill="#5b8fd9" stroke="#406eb9" stroke-width="4"><path d="M262 354Q224 362 222 405V506H300V360Z"/><path d="M560 354Q598 362 600 405V506H522V360Z"/></g>${pic('B')}<path d="M343 347H479L411 405Z" fill="#5b8fd9"/><path d="M340 346H482" stroke="#406eb9" stroke-width="3.500"/>
      <g data-p="L">${pic('L')}</g><g data-p="R">${pic('R')}</g>
      <g data-p="head">${pic('H')}<g data-p="face"><path d="M333 122h70v26h-70zM423 125h70v28h-70z" fill="${SK}"/><g data-p="brow">${pic('W')}</g></g><g data-p="eyes"><ellipse cx="366.700" cy="176" rx="24" ry="19.500" fill="${SK}"/><ellipse cx="457.300" cy="179.300" rx="24" ry="19.500" fill="${SK}"/><g data-p="e1">${pic('E')}</g><g data-p="e2">${pic('F')}</g></g><g data-p="talk"><rect x="370" y="263.500" width="77" height="37" fill="#c47c3e"/><g data-p="mouth">${pic('M')}</g></g></g></g></svg>`;
    this.p = Object.fromEntries([...host.querySelectorAll('[data-p]')].map(e => [e.dataset.p, e]));
  }
  /** left, right: how high each arm is lifted (0 is the home page pose). mouth: 1 is his smile. blink: 1 is closed. */
  pose({ left = 0, right = 0, mouth = 1, blink = 0, brow = 0, tilt = 0, bob = 0 }) {
    const p = this.p, set = (k, v) => p[k].setAttribute('transform', v), show = (k, v) => { p[k].style.display = v ? '' : 'none'; }; set('all', `translate(0 ${bob.toFixed(2)})`); set('L', `rotate(${left.toFixed(2)} 230 403)`); set('R', `rotate(${(-right).toFixed(2)} 592 403)`); set('head', `rotate(${tilt.toFixed(2)} 411 350)`); show('face', brow > .3); set('brow', `translate(0 ${(-brow).toFixed(2)})`);
    show('eyes', blink > .05); const b = 1 - blink * .9; set('e1', `translate(0 ${(178 * (1 - b)).toFixed(2)}) scale(1 ${b.toFixed(3)})`); set('e2', `translate(0 ${(181 * (1 - b)).toFixed(2)}) scale(1 ${b.toFixed(3)})`); show('talk', Math.abs(mouth - 1) > .02); set('mouth', `translate(0 ${(266 * (1 - mouth)).toFixed(2)}) scale(1 ${mouth.toFixed(3)})`);
  }
}
