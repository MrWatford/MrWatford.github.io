// Every player. stats (speed, power, jump, defense, stamina, control) always add up to 470, so nobody is simply better.
import { CLUBS, badge } from './clubs.js'; import { NATIONS, nationOf } from './nations.js';
const f = v => 1 + (v - 78) / 230;
export const P = (id, name, club, num, nation, role, style, pw, build, st, boot, own = {}) => { const c = CLUBS[club], me = { num: String(num), boot, sole: boot === '#ffffff' ? '#2b2f38' : '#ffffff', wrist: '#ffffff', ...own }; const flag = nationOf(nation), N = NATIONS[flag]; const last = name.slice(name.indexOf(' ') + 1); return { id, name, own: me, short: last.toUpperCase(), say: last, num, club, team: c.name, tag: c.tag, nation, role, style, pw, build, kit: { ...c.kit, ...me }, away: { ...c.away, ...me, wrist: own.band || '#ffffff' }, hud: c.hud, hudAway: c.hudAway, flag, nat: { kit: { ...N.kit, ...me, wrist: own.band || '#ffffff' }, away: { ...N.away, ...me, wrist: own.band || '#ffffff' }, hud: N.hud, hudAway: N.hudAway, tag: N.tag, team: N.name }, stats: { Speed: st[0], Power: st[1], Jump: st[2], Defense: st[3], Stamina: st[4], Control: st[5] }, speed: f(st[0]), power: f(st[1]), jump: f(st[2]), def: f(st[3]), sta: f(st[4]), ctl: f(st[5]) }; };
export const STARS = Object.fromEntries([
  P('rafael', 'Rafael Santos', 'condors', 10, 'Brazil', 'Acrobat', 'acrobat', 'inferno', 1, [84, 74, 88, 70, 76, 78], '#ff7a1c', { sole: '#fff3dc', wrist: '#f6bd2a' }),
  P('lukas', 'Lukas Stahl', 'redstone', 9, 'Germany', 'Power shooter', 'powerhouse', 'cannon', 1, [73, 92, 74, 79, 78, 74], '#3fd0c0', { sole: '#f2fffb' }),
  P('kenji', 'Kenji Hayashi', 'sakura', 7, 'Japan', 'Speedster', 'aggressor', 'jet', .95, [94, 68, 78, 70, 84, 76], '#ffd02e', { wrist: '#27315f' }),
  P('marcus', 'Marcus Beaumont', 'meridian', 4, 'France', 'Defender', 'wall', 'stonewall', 1.1, [66, 88, 72, 94, 82, 68], '#f2f6f4', { sole: '#2b2f38' }),
  P('ewan', 'Ewan Fraser', 'alpine', 6, 'Scotland', 'Powerhouse', 'powerhouse', 'thunder', 1.07, [70, 90, 72, 82, 88, 68], '#2b2f38', { sole: '#f6d24a' }),
  P('chidi', 'Chidi Okoro', 'horizon', 11, 'Nigeria', 'Header king', 'acrobat', 'comet', .97, [78, 76, 94, 74, 76, 72], '#4fc3ff', { wrist: '#ee7a1c' }),
  P('nico', 'Nicolás Luna', 'phoenix', 8, 'Argentina', 'Trickster', 'trickster', 'cyclone', .98, [82, 72, 78, 64, 78, 96], '#ff5a7a', { wrist: '#f2c14a' }),
  P('omar', 'Omar Rashid', 'silvervale', 5, 'Egypt', 'Tactician', 'tactician', 'magnet', 1.06, [70, 74, 76, 90, 74, 86], '#c5202c', { wrist: '#1d2a4d' }),
  P('mason', 'Mason Ridge', 'gulf', 4, 'United States', 'Powerhouse', 'powerhouse', 'meteor', 1.08, [71, 92, 71, 82, 85, 69], '#2b2f38'),
  P('eliasb', 'Elias Brooks', 'pacific', 11, 'United States', 'Speedster', 'aggressor', 'sonic', .95, [94, 68, 80, 68, 83, 77], '#ffd02e'),
  P('owen', 'Owen Mercer', 'lakeside', 8, 'Canada', 'Tactician', 'tactician', 'frost', 1, [75, 77, 76, 83, 82, 77], '#ff5a3c'),
  P('theo', 'Theo North', 'lakeside', 10, 'Canada', 'Trickster', 'trickster', 'echo', .95, [85, 69, 81, 66, 76, 93], '#ffffff'),
  P('mateo', 'Mateo Solís', 'pacific', 9, 'Mexico', 'Sharpshooter', 'sniper', 'solar', 1.02, [75, 90, 73, 70, 77, 85], '#3fd0c0'),
  P('iker', 'Iker Valle', 'canyon', 7, 'Mexico', 'Acrobat', 'acrobat', 'feather', .94, [85, 71, 89, 68, 78, 79], '#4fc3ff'),
  P('adrian', 'Adrián Cordero', 'liberty', 10, 'Costa Rica', 'Trickster', 'trickster', 'phantom', .98, [82, 73, 78, 68, 76, 93], '#ffd02e'),
  P('daniel', 'Daniel Rojas', 'timber', 5, 'Costa Rica', 'Defender', 'wall', 'quicksand', 1.09, [68, 85, 72, 93, 85, 67], '#c5202c'),
  P('leon', 'Leon Sterling', 'gulf', 7, 'Jamaica', 'Speedster', 'aggressor', 'jet', .96, [95, 69, 78, 70, 82, 76], '#ffd23f'),
  P('kofi', 'Kofi Grant', 'capital', 6, 'Jamaica', 'Defender', 'wall', 'magnet', 1.09, [71, 82, 76, 90, 83, 68], '#d8a531'),
  P('tiago', 'Tiago Nunes', 'jaguars', 7, 'Brazil', 'Trickster', 'trickster', 'whistle', .96, [86, 71, 77, 65, 78, 93], '#ff5a7a'),
  P('joaquin', 'Joaquín Serrano', 'riverlight', 6, 'Argentina', 'Tactician', 'tactician', 'tidal', 1.02, [78, 76, 74, 81, 79, 82], '#1b1e28'),
  P('bruno', 'Bruno Leal', 'condors', 4, 'Uruguay', 'Defender', 'wall', 'stonewall', 1.1, [67, 87, 74, 93, 82, 67], '#1b1e28'),
  P('martin', 'Martín Viera', 'riverlight', 11, 'Uruguay', 'Sharpshooter', 'sniper', 'tidal', .98, [78, 86, 74, 71, 76, 85], '#ff7a1c'),
  P('diego', 'Diego Alvar', 'jaguars', 10, 'Colombia', 'Sharpshooter', 'sniper', 'cyclone', .97, [76, 86, 74, 71, 75, 88], '#ff7a1c'),
  P('samuel', 'Samuel Ríos', 'bayfront', 9, 'Colombia', 'Header king', 'acrobat', 'comet', 1.02, [77, 78, 94, 73, 77, 71], '#3fd0c0'),
  P('tomas', 'Tomás Araya', 'andes', 8, 'Chile', 'Powerhouse', 'powerhouse', 'ricochet', 1.03, [73, 89, 74, 79, 83, 72], '#1b1e28'),
  P('gabriel', 'Gabriel Fuentes', 'peaks', 11, 'Chile', 'Speedster', 'aggressor', 'feather', .96, [91, 70, 79, 71, 83, 76], '#c5202c'),
  P('esteban', 'Esteban Cueva', 'sierra', 5, 'Ecuador', 'Powerhouse', 'powerhouse', 'gravity', 1.08, [70, 91, 73, 82, 85, 69], '#ffffff'),
  P('lucas', 'Lucas Mena', 'palm', 7, 'Ecuador', 'Acrobat', 'acrobat', 'echo', .95, [83, 73, 90, 69, 76, 79], '#ffd02e'),
  P('andres', 'Andrés Soria', 'andes', 6, 'Peru', 'Tactician', 'tactician', 'magnet', 1.01, [74, 77, 77, 84, 80, 78], '#f6bd2a'),
  P('fabio', 'Fabio León', 'peaks', 9, 'Peru', 'Sharpshooter', 'sniper', 'solar', 1.07, [74, 91, 72, 73, 76, 84], '#2c7f86'),
  P('callum', 'Callum Hawke', 'crownbridge', 9, 'England', 'Sharpshooter', 'sniper', 'cannon', 1.03, [77, 89, 72, 72, 77, 83], '#1b1e28'),
  P('archie', 'Archie Wells', 'northgate', 7, 'England', 'Speedster', 'aggressor', 'sonic', .94, [94, 67, 77, 70, 86, 76], '#4fc3ff'),
  P('finnm', 'Finn McRae', 'lotus', 10, 'Scotland', 'Acrobat', 'acrobat', 'thunder', .98, [81, 76, 87, 71, 79, 76], '#ff7a1c'),
  P('lucien', 'Lucien Moreau', 'meridian', 10, 'France', 'Trickster', 'trickster', 'phantom', .96, [84, 72, 79, 67, 75, 93], '#ff5a7a'),
  P('felix', 'Felix Adler', 'alpine', 8, 'Germany', 'Tactician', 'tactician', 'frost', .98, [79, 75, 77, 79, 79, 81], '#ff7a1c'),
  P('hugo', 'Hugo Salvat', 'crownbridge', 8, 'Spain', 'Tactician', 'tactician', 'whistle', 1, [77, 74, 76, 81, 80, 82], '#c5202c'),
  P('alvaro', 'Álvaro Vega', 'palm', 10, 'Spain', 'Trickster', 'trickster', 'cyclone', .96, [83, 71, 80, 67, 77, 92], '#ffffff'),
  P('diogo', 'Diogo Vale', 'harbor', 7, 'Portugal', 'Acrobat', 'acrobat', 'inferno', .98, [84, 75, 86, 70, 77, 78], '#ff5a3c'),
  P('rui', 'Rui Tavares', 'bayfront', 5, 'Portugal', 'Defender', 'wall', 'stonewall', 1.08, [70, 83, 75, 91, 85, 66], '#ffffff'),
  P('enzo', 'Enzo Bellini', 'silvervale', 10, 'Italy', 'Sharpshooter', 'sniper', 'tidal', 1, [75, 88, 72, 74, 75, 86], '#1d2a4d'),
  P('matteo', 'Matteo Costa', 'capital', 8, 'Italy', 'Tactician', 'tactician', 'ricochet', 1.04, [76, 78, 75, 83, 77, 81], '#3fd0c0'),
  P('daan', 'Daan Vos', 'harbor', 4, 'Netherlands', 'Defender', 'wall', 'quicksand', 1.09, [69, 86, 73, 92, 82, 68], '#ff7a1c'),
  P('lars', 'Lars Vermeer', 'lotus', 9, 'Netherlands', 'Header king', 'acrobat', 'gravity', 1.02, [76, 77, 93, 76, 78, 70], '#ffd02e'),
  P('jules', 'Jules Marais', 'canyon', 9, 'Belgium', 'Powerhouse', 'powerhouse', 'inferno', 1.06, [72, 92, 74, 78, 83, 71], '#ffffff'),
  P('bram', 'Bram De Smet', 'redstone', 5, 'Belgium', 'Defender', 'wall', 'magnet', 1.1, [67, 84, 75, 94, 82, 68], '#ffd02e'),
  P('luka', 'Luka Vidan', 'liberty', 8, 'Croatia', 'Sharpshooter', 'sniper', 'frost', .98, [78, 87, 73, 73, 77, 82], '#4fc3ff'),
  P('ivan', 'Ivan Marin', 'eastwind', 5, 'Croatia', 'Powerhouse', 'powerhouse', 'thunder', 1.09, [69, 92, 73, 81, 86, 69], '#c5202c'),
  P('emil', 'Emil Nordin', 'northgate', 11, 'Sweden', 'Speedster', 'aggressor', 'feather', .93, [93, 66, 80, 72, 83, 76], '#ffd02e'),
  P('oscar', 'Oscar Falk', 'aurora', 6, 'Sweden', 'Powerhouse', 'powerhouse', 'meteor', 1.07, [71, 93, 72, 79, 85, 70], '#ff7a1c'),
  P('sander', 'Sander Holm', 'aurora', 9, 'Norway', 'Header king', 'acrobat', 'comet', 1.05, [77, 79, 92, 76, 76, 70], '#ffffff'),
  P('eliass', 'Elias Strand', 'timber', 7, 'Norway', 'Acrobat', 'acrobat', 'gravity', .97, [82, 75, 89, 72, 76, 76], '#4fc3ff'),
  P('yassin', 'Yassin Amrani', 'lantern', 10, 'Morocco', 'Trickster', 'trickster', 'phantom', .96, [85, 72, 77, 66, 79, 91], '#1b1e28'),
  P('adam', 'Adam Idrissi', 'owls', 6, 'Morocco', 'Tactician', 'tactician', 'quicksand', 1.04, [78, 75, 78, 82, 78, 79], '#ffd02e'),
  P('karim', 'Karim Nassar', 'sierra', 9, 'Egypt', 'Sharpshooter', 'sniper', 'solar', 1.01, [79, 87, 72, 71, 76, 85], '#4fc3ff'),
  P('tobi', 'Tobi Adeyemi', 'phoenix', 7, 'Nigeria', 'Speedster', 'aggressor', 'jet', .96, [93, 70, 77, 71, 85, 74], '#ff7a1c'),
  P('kojo', 'Kojo Mensah', 'eastwind', 4, 'Ghana', 'Defender', 'wall', 'stonewall', 1.08, [71, 83, 73, 91, 83, 69], '#ffd02e'),
  P('malik', 'Malik Osei', 'coral', 11, 'Ghana', 'Header king', 'acrobat', 'echo', .96, [80, 74, 92, 74, 77, 73], '#ffd02e'),
  P('sota', 'Sota Morita', 'sakura', 8, 'Japan', 'Tactician', 'tactician', 'echo', .98, [80, 74, 75, 81, 78, 82], '#ff7a1c'),
  P('minjun', 'Min-jun Han', 'horizon', 7, 'South Korea', 'Speedster', 'aggressor', 'sonic', .93, [92, 68, 79, 73, 84, 74], '#ff5a7a'),
  P('jiho', 'Ji-ho Park', 'lantern', 5, 'South Korea', 'Powerhouse', 'powerhouse', 'thunder', 1.04, [72, 90, 73, 80, 86, 69], '#4fc3ff'),
  P('noah', 'Noah Quinn', 'cross', 8, 'Australia', 'Acrobat', 'acrobat', 'tidal', 1, [83, 74, 87, 68, 79, 79], '#ffd02e'),
  P('jack', 'Jack Archer', 'coral', 9, 'Australia', 'Powerhouse', 'powerhouse', 'cannon', 1.07, [73, 90, 75, 78, 84, 70], '#1b1e28'),
  P('finnw', 'Finn Walker', 'owls', 11, 'New Zealand', 'Header king', 'acrobat', 'comet', .99, [79, 76, 91, 77, 76, 71], '#ff7a1c'),
  P('caleb', 'Caleb Rangi', 'cross', 4, 'New Zealand', 'Defender', 'wall', 'ricochet', 1.11, [68, 86, 76, 91, 83, 66], '#c5202c'),
].map(p => [p.id, p]));
export const IDS = Object.keys(STARS);
export const crest = (id, nat) => badge(nat ? STARS[id].flag : STARS[id].club);
// what a player wears and stands for today: { kit, away, hud, hudAway, tag, team }
export const side = (s, nat) => nat ? s.nat : s;

// the small face picture. Players made in the creator carry their own.
export const faceOf = id => STARS[id]?.pic || `images/${id}-face.webp`;

// Career: the same person at another club, with career skills. It gets its own name, like "rafael@redstone", so the normal player never changes.
export function hire(base, club, stats) { const s = STARS[base], c = CLUBS[club], id = base + '@' + club; STARS[id] = { ...s, id, base, club, team: c.name, tag: c.tag, kit: { ...c.kit, ...s.own }, away: { ...c.away, ...s.own, wrist: s.own.band || '#ffffff' }, hud: c.hud, hudAway: c.hudAway, stats: { ...stats }, speed: f(stats.Speed), power: f(stats.Power), jump: f(stats.Jump), def: f(stats.Defense), sta: f(stats.Stamina), ctl: f(stats.Control) }; return id; }
