// Every selectable look. All of it is open from the first launch.
export const SKINS = [['Porcelain', '#f7d3bd'], ['Peach', '#f0bd98'], ['Honey', '#e3a777'], ['Sand', '#d79a68'], ['Golden', '#c98a54'], ['Olive', '#b98457'], ['Caramel', '#a86f43'], ['Bronze', '#935a34'], ['Chestnut', '#7c4829'], ['Mocha', '#683a22'], ['Espresso', '#54301e'], ['Onyx', '#432719']].map(([name, c]) => ({ name, c }));
// jaw 0 slim..1 wide, chin length, cheeks, eye/nose/brow/mouth shapes, extras
export const FACES = [
  ['All-Star', { jaw: .5, chin: 4, eye: 'bold', nose: 'soft', brow: 'thick', mouth: 'smirk' }],
  ['Smooth Talker', { jaw: .3, chin: 3, eye: 'sleepy', nose: 'long', brow: 'arched', mouth: 'smirk' }],
  ['Goatee Boss', { jaw: .7, chin: 5, eye: 'sharp', nose: 'broad', brow: 'thick', mouth: 'firm', hair: 'goatee' }],
  ['Freckle Flash', { jaw: .25, chin: 0, eye: 'wide', nose: 'button', brow: 'thin', mouth: 'grin', freckles: 1 }],
  ['Big Beard', { jaw: .95, chin: 7, eye: 'bold', nose: 'broad', brow: 'bushy', mouth: 'firm', hair: 'beard' }],
  ['Bright Eyes', { jaw: .15, chin: 0, eye: 'wide', nose: 'button', brow: 'arched', mouth: 'grin', lash: 1 }],
  ['Cool Glasses', { jaw: .35, chin: 2, eye: 'bold', nose: 'soft', brow: 'thin', mouth: 'smirk', wear: 'glasses' }],
  ['Goggles', { jaw: .5, chin: 3, eye: 'bold', nose: 'pointy', brow: 'thick', mouth: 'firm', wear: 'goggles' }],
  ['Square Jaw', { jaw: 1, chin: 8, eye: 'sharp', nose: 'hook', brow: 'bushy', mouth: 'firm' }],
  ['Dimples', { jaw: .3, chin: 1, eye: 'bold', nose: 'soft', brow: 'arched', mouth: 'grin', dimple: 1, lash: 1 }],
  ['Moustache', { jaw: .6, chin: 3, eye: 'sleepy', nose: 'long', brow: 'bushy', mouth: 'smirk', hair: 'stache' }],
  ['Laser Focus', { jaw: .3, chin: 4, eye: 'sharp', nose: 'pointy', brow: 'arched', mouth: 'firm', lash: 1 }],
  ['Chin Strap', { jaw: .55, chin: 5, eye: 'bold', nose: 'broad', brow: 'thick', mouth: 'smirk', hair: 'strap' }],
  ['Gap Grin', { jaw: .45, chin: 1, eye: 'wide', nose: 'broad', brow: 'thick', mouth: 'grin', gap: 1 }],
  ['Eye Black', { jaw: .6, chin: 4, eye: 'sharp', nose: 'soft', brow: 'thick', mouth: 'firm', black: 1 }],
  ['Star Shades', { jaw: .3, chin: 2, eye: 'bold', nose: 'soft', brow: 'thin', mouth: 'grin', wear: 'shades' }],
].map(([name, f]) => ({ name, ...f }));
export const HAIRS = ['Buzz Cut', 'Textured Fade', 'Flat Top', 'Cloud Afro', 'Curly Crown', 'Short Locs', 'Long Locs', 'Cornrows', 'Braided Bun', 'Power Ponytail', 'Top Knot', 'Spike Storm', 'Swept Quiff', 'Slick Back', 'Mohawk', 'Flow', 'Sharp Bob', 'Long Waves', 'Twin Puffs', 'Side Part'].map(name => ({ name }));
export const HAIR_COLORS = ['#17131a', '#2e1d17', '#4a2b1a', '#6e4121', '#9a5a26', '#c98b3a', '#e8c46a', '#b8381f', '#e2571e', '#8d93a3', '#e8ecf4', '#2b6fe0', '#18b5a4', '#7a3fd0', '#e0408c', '#4bb543'];
export const JERSEYS = ['Classic', 'Side Panel', 'Pinstripe', 'Chest Band', 'Sash', 'Chevron', 'Half & Half', 'Fade', 'Hoops', 'Lightning', 'Flames', 'Wave Rider', 'Ridge Line', 'Checker', 'Starfield', 'Diagonal', 'Court Grid', 'Sunburst', 'Yoke', 'Raglan', 'Color Splash', 'Blocks', 'Zigzag', 'Circuit', 'Confetti', 'Scales', 'Argyle', 'Shards', 'Comet', 'Crown Band'].map(name => ({ name }));
export const SHORTS = ['Plain', 'Side Stripe', 'Double Stripe', 'Trim Hem', 'Chevron Hem', 'Bolt Side', 'Flame Hem', 'Wave Hem', 'Split', 'Fade', 'Checker Side', 'Star Side', 'Pinstripe', 'Slash', 'Wide Band', 'Zigzag Hem', 'Grid', 'Shards', 'Dots', 'Panel'].map(name => ({ name }));
export const SHOES = ['Glider Low', 'Glider Bolt', 'Glider Stripe', 'Glider Star', 'Glider Split', 'Rocket Mid', 'Rocket Bolt', 'Rocket Stripe', 'Rocket Star', 'Rocket Split', 'Tower High', 'Tower Bolt', 'Tower Stripe', 'Tower Star', 'Tower Split', 'Cloud Chunk', 'Cloud Bolt', 'Cloud Stripe', 'Cloud Star', 'Cloud Split'].map((name, i) => ({ name, cut: i / 5 | 0, art: i % 5 }));
export const HEADBANDS = ['None', 'Classic Band', 'Two-Tone', 'Star Band', 'Ninja Tie', 'Bolt Band', 'Slim Band', 'Checker Band', 'Triple Stripe', 'Wave Band', 'Dot Band', 'Crown Band', 'Tilted Band'].map(name => ({ name }));
export const WRISTS = ['None', 'Wristbands', 'Double Bands', 'Shooting Sleeve', 'Twin Sleeves', 'Striped Sleeve', 'Elbow Pad', 'Bicep Band', 'Bolt Sleeve', 'Tape Wrap', 'Friendship Bands', 'Forearm Guard', 'Watch Band'].map(name => ({ name }));
export const CELEBS = ['Flex', 'Point to the Sky', 'Shrug', 'Robot', 'Airplane', 'Bow', 'Spin Move', 'Drum Roll', 'Big Wave', 'Stomp', 'Raise the Roof', 'Victory Hop'].map(name => ({ name }));
export const inventory = () => ({ skins: SKINS.length, faces: FACES.length, hairs: HAIRS.length, jerseys: JERSEYS.length, shorts: SHORTS.length, shoes: SHOES.length, headbands: HEADBANDS.length - 1, wrists: WRISTS.length - 1, celebrations: CELEBS.length });
