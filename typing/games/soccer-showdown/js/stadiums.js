// The 12 grounds. tiers = where the fans sit, gaps = doorways. The pitch is exactly the same size everywhere, so no ground helps anybody.
const UP = [[474, 520, 214], [777, 823, 214], [1080, 1126, 214], [170, 216, 214], [1384, 1430, 214]], LO = [[322, 370, 396], [1230, 1278, 396], [630, 676, 396], [924, 970, 396]];
const two = [{ y0: 104, y1: 250, seed: 11, gaps: UP }, { y0: 300, y1: 453, seed: 23, gaps: LO }];
const one = (y0, o = {}) => ({ y0, y1: 453, seed: y0, gaps: LO.map(g => [g[0], g[1], 402]), ...o });
const BIG = [[250, 322, -2], [470, 330, 1.5], [1110, 326, -1], [1352, 334, 2], [700, 128, 1], [960, 134, -2], [300, 140, -1], [1300, 150, 2]], low = y => [[250, y, -2], [470, y + 8, 1.5], [1110, y + 4, -1], [1352, y + 10, 2]];
const FB = [[210, 402, 0, 0, 1], [560, 408, 0, 1, .9], [884, 410, 0, 2, 1], [1060, 404, 0, 0, .9], [1204, 406, 1, 0, 1], [90, 214, 0, 1, .8], [420, 212, 0, 2, .8], [820, 214, 0, 0, .8], [1150, 210, 1, 1, .8]], FL = FB.slice(0, 5);
export const PLACES = {
  championship: { name: 'Championship Arena', about: 'The big one', tiers: two, banners: BIG, flags: FB },
  rooftop: { name: 'Rooftop Rumble', about: 'High above the city', tiers: [one(356, { gaps: [] })], banners: low(374), flags: FL },
  summit: { name: 'Frozen Summit', about: 'Snow and mountains', tiers: [one(330)], banners: low(352), flags: FL },
  paradise: { name: 'Paradise Pitch', about: 'Palm trees and the ocean', tiers: [one(362, { gaps: [] })], banners: low(380), flags: FL },
  neon: { name: 'Neon Arena', about: 'Indoors, under the lights', indoor: true, tiers: two, banners: BIG.slice(0, 4), flags: FL },
  desert: { name: 'Desert Coliseum', about: 'Old sandstone walls', tiers: [{ y0: 196, y1: 268, seed: 31, gaps: [] }, one(318)], banners: low(338), flags: FL },
  emerald: { name: 'Emerald Park', about: 'A classic green ground', tiers: [one(318)], banners: low(346), flags: FL },
  harbor: { name: 'Harbor Grounds', about: 'Evening by the ships', tiers: [one(350, { gaps: [] })], banners: low(370), flags: FL },
  ironworks: { name: 'Ironworks Field', about: 'Brick, smoke and steel', tiers: [one(268, { gaps: LO })], banners: [...low(322), [700, 292, 1], [960, 296, -1]], flags: FL },
  metro: { name: 'Metro Dome', about: 'Indoors, and very loud', indoor: true, tiers: [{ y0: 176, y1: 262, seed: 41, gaps: [] }, { y0: 306, y1: 453, seed: 23, gaps: LO }], banners: low(326), flags: FL },
  highland: { name: 'Highland Stadium', about: 'A castle in the hills', tiers: [one(368, { gaps: [] })], banners: low(386), flags: FL },
  grand: { name: 'Grand Final Stadium', about: 'Where titles are won', tiers: two, banners: BIG, flags: FB },
};
export const PLACE_IDS = Object.keys(PLACES);
