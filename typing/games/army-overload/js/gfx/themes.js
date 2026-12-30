// The look of the five environments: colours, light and materials. Shapes live in arena-view.js and scenery.js.
export const THEMES = [
  { id: 'grass', sky: ['#5fb4ee', '#d9f1ff'], fog: '#cfe9f5', sun: '#fff0d0', sunI: 3.1, sunDir: [-.55, 1, .42], hemi: ['#cfe8ff', '#7f9a55', 1.15], env: .8, exposure: 1.0,
    floor: 'flag', floorTint: '#e9e2d0', stone: ['#c9b893', '#b9a780', '#d6c7a4'], cap: '#e2d3b0', plinth: '#a3957a', post: '#c9bb9b', trim: '#3f77c9', ground: ['#5f9a38', '#74ad43', '#4b8230'], cliff: '#9b8a68', foundation: ['#b3a384', '#a39272', '#bfb092'] },
  { id: 'desert', sky: ['#5aa9d8', '#ffe6bd'], fog: '#f6dcb4', sun: '#ffe0a8', sunI: 3.3, sunDir: [.6, 1, .34], hemi: ['#ffe9c9', '#b5804c', 1.05], env: .75, exposure: .98,
    floor: 'sand', floorTint: '#f0cf98', stone: ['#d99e63', '#cf9156', '#e3ad74'], cap: '#efc48c', plinth: '#a96c3f', post: '#c98650', trim: '#2f9c95', ground: ['#e6bf82', '#efcd95', '#d9ab6b'], cliff: '#b8683c', foundation: ['#b9743f', '#a96636', '#c58550'] },
  { id: 'frost', sky: ['#6d9fd0', '#e4f2ff'], fog: '#d6e7f5', sun: '#fff4e4', sunI: 2.7, sunDir: [-.5, 1, .3], hemi: ['#d8e9ff', '#8fa5c4', 1.2], env: .85, exposure: .94,
    floor: 'frost', floorTint: '#c9d8e8', stone: ['#66758c', '#5b6a82', '#73839b'], cap: '#8fa0b8', plinth: '#465268', post: '#5d6c86', trim: '#6fd3f5', ground: ['#e9f2fb', '#f6faff', '#d3e2f2'], cliff: '#7d8ea8', foundation: ['#55637b', '#4b586e', '#606f88'] },
  { id: 'forest', sky: ['#6fae9f', '#e8f0cf'], fog: '#cfdfbd', sun: '#ffe9b8', sunI: 2.9, sunDir: [.5, 1, .45], hemi: ['#dcefd0', '#5c6b3a', 1.1], env: .65, exposure: 1.0,
    floor: 'dirt', floorTint: '#d9c39c', stone: ['#8a6a44', '#7a5c3a', '#987850'], cap: '#a98655', plinth: '#7d7f76', post: '#6d5033', trim: '#c9d15a', ground: ['#4f8238', '#619442', '#41702f'], cliff: '#6d6048', foundation: ['#7c7d73', '#6d6e66', '#8a8b80'] },
  { id: 'neon', sky: ['#141038', '#5b3a8c'], fog: '#352660', sun: '#cdd4ff', sunI: 2.5, sunDir: [-.45, 1, .5], hemi: ['#b9b8ff', '#5a48a0', 2.3], env: 1.1, exposure: 1.12,
    floor: 'panel', floorTint: '#aab2d4', stone: ['#474d74', '#3d4367', '#525983'], cap: '#6b74a3', plinth: '#2b2f4d', post: '#5a628f', trim: '#34e7ff', ground: ['#231d47', '#2b2455', '#1b1639'], cliff: '#2a2350', foundation: ['#30345a', '#282c4d', '#3a3f6a'] },
];
export const ALLY_COLORS = [
  { id: 'blue', name: 'Blue', main: '#1f7bff', accent: '#ffd23f' }, { id: 'teal', name: 'Teal', main: '#06b5a5', accent: '#fff2d0' }, { id: 'green', name: 'Green', main: '#35b03a', accent: '#fff06a' },
  { id: 'gold', name: 'Gold', main: '#ffb10a', accent: '#3b4d8f' }, { id: 'purple', name: 'Purple', main: '#8a4dff', accent: '#ffd9f5' }, { id: 'white', name: 'White', main: '#eef2fa', accent: '#2f7dff' },
];
const FOES = { red: { main: '#e8263c', accent: '#4a4152' }, purple: { main: '#8a2fd0', accent: '#3a3346' } };
/** Enemies are red unless your colour is close to red, so the two sides never look alike. Enemies also have horns and square shields. */
export const foeFor = id => id === 'gold' ? FOES.purple : FOES.red;
