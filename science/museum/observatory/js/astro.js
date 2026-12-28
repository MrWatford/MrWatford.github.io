// Sky math. Positions come from Astronomy Engine (MIT) and the star list in assets/sky-data.json (J2000).
// World axes used everywhere: x = east, y = up, z = south (so north is -z). Air bending (refraction) is left out.
const A = globalThis.Astronomy;
const D = Math.PI / 180;

export const PLACES = [
  { id: 'mobile', name: 'Mobile, Alabama', lat: 30.69, lon: -88.04, tz: 'America/Chicago' },
  { id: 'anchorage', name: 'Anchorage, Alaska', lat: 61.22, lon: -149.9, tz: 'America/Anchorage' },
  { id: 'jerusalem', name: 'Jerusalem, Israel', lat: 31.78, lon: 35.22, tz: 'Asia/Jerusalem' },
  { id: 'quito', name: 'Quito, Ecuador (near the equator)', lat: -0.18, lon: -78.47, tz: 'America/Guayaquil' },
  { id: 'nairobi', name: 'Nairobi, Kenya', lat: -1.29, lon: 36.82, tz: 'Africa/Nairobi' },
  { id: 'cape-town', name: 'Cape Town, South Africa', lat: -33.92, lon: 18.42, tz: 'Africa/Johannesburg' },
  { id: 'sydney', name: 'Sydney, Australia', lat: -33.87, lon: 151.21, tz: 'Australia/Sydney' },
];
export const placeById = (id) => PLACES.find(p => p.id === id) || PLACES[0];

/** Clock parts for a moment in a time zone. */
const fmts = {};
export function localParts(date, tz) {
  const f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
  const o = {}; for (const p of f.formatToParts(date)) if (p.type !== 'literal') o[p.type] = +p.value; return o;
}
const offsetMin = (date, tz) => { const p = localParts(date, tz); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(date.getTime() / 1000) * 1000) / 60000); };
/** Wall-clock time in a zone -> real moment (daylight saving time included). */
export function fromLocal(y, mo, d, h, mi, tz) {
  const guess = Date.UTC(y, mo - 1, d, h, mi); let t = guess - offsetMin(new Date(guess), tz) * 60000; t = guess - offsetMin(new Date(t), tz) * 60000; return new Date(t);
}
export const clockText = (date, tz) => new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(date);
export const dateText = (date, tz) => new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'long', day: 'numeric', year: 'numeric' }).format(date);

export const raDecVec = (raDeg, decDeg) => { const c = Math.cos(decDeg * D); return [c * Math.cos(raDeg * D), c * Math.sin(raDeg * D), Math.sin(decDeg * D)]; };
export const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const sepDeg = (a, b) => Math.atan2(Math.hypot(...cross(a, b)), dot(a, b)) / D;
export const altAzVec = (alt, az) => [Math.sin(az * D) * Math.cos(alt * D), Math.sin(alt * D), -Math.cos(az * D) * Math.cos(alt * D)];
export const vecAltAz = (v) => { const n = norm(v); return { alt: Math.asin(Math.max(-1, Math.min(1, n[1]))) / D, az: ((Math.atan2(n[0], -n[2]) / D) % 360 + 360) % 360 }; };
const DIRS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export const dirWord = (az) => DIRS[Math.round(az / 45) % 8];
/** "low in the southeast" style wording */
export const whereWords = ({ alt, az }) => alt < 0 ? 'below the horizon' : alt > 75 ? 'almost straight up' : (alt < 20 ? 'low in the ' : alt < 35 ? 'partway up in the ' : alt < 55 ? 'halfway up in the ' : 'high in the ') + dirWord(az);

/** Rows of a 3×3 matrix that turns a J2000 star direction into world axes for this place and moment. */
export function skyMatrix(date, place) {
  const r = A.Rotation_EQJ_HOR(A.MakeTime(date), new A.Observer(place.lat, place.lon, 0)).rot; // HOR: x north, y west, z up
  const col = (k) => [r[0][k], r[1][k], r[2][k]];
  const n = col(0), w = col(1), u = col(2);
  return [w.map(q => -q), u, n.map(q => -q)];
}
export const mul = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];

const RADIUS = { Sun: 695700, Moon: 1737.4, Mercury: 2439.7, Venus: 6051.8, Mars: 3389.5, Jupiter: 71492, Saturn: 60268 };
const POLAR = { Jupiter: 66854 / 71492, Saturn: 54364 / 60268 };
export const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
export const BODIES = ['Sun', 'Moon', ...PLANETS];

/** Everything about one body: J2000 direction, distance, size on the sky, how it is lit and turned. */
export function body(name, date, place) {
  const t = A.MakeTime(date), obs = new A.Observer(place.lat, place.lon, 0);
  const e = A.Equator(name, t, obs, false, true), v = [e.vec.x, e.vec.y, e.vec.z], km = e.dist * A.KM_PER_AU;
  const o = { name, dir: norm(v), km, au: e.dist, radiusDeg: Math.asin(RADIUS[name] / km) / D, flat: POLAR[name] || 1, mag: null };
  if (name !== 'Sun') {
    const s = A.Equator('Sun', t, obs, false, true); o.toSun = norm([s.vec.x - v[0], s.vec.y - v[1], s.vec.z - v[2]]);
    const ill = A.Illumination(name, t); o.mag = ill.mag; o.lit = ill.phase_fraction; if (name === 'Saturn') o.ringTilt = ill.ring_tilt;
    const ax = A.RotationAxis(name, t), pole = [ax.north.x, ax.north.y, ax.north.z];
    const node = norm([-pole[1], pole[0], 0]), q = cross(pole, node), w = ax.spin * D;
    const x = node.map((n, i) => n * Math.cos(w) + q[i] * Math.sin(w)); // longitude 0
    o.axes = { x, z: pole, y: cross(pole, x) };
  }
  return o;
}
/** Jupiter's four big moons, as small J2000 offsets in Jupiter radii. */
export function jupiterMoons(date) {
  const j = A.JupiterMoons(A.MakeTime(date)); const k = A.KM_PER_AU / RADIUS.Jupiter;
  return [['Io', j.io], ['Europa', j.europa], ['Ganymede', j.ganymede], ['Callisto', j.callisto]].map(([n, s]) => ({ name: n, off: [s.x * k, s.y * k, s.z * k] }));
}
export function altAz(name, date, place) { return vecAltAz(mul(skyMatrix(date, place), body(name, date, place).dir)); }
export function sunAlt(date, place) { return altAz('Sun', date, place).alt; }

/** Moon phase angle: 0 new, 90 first quarter, 180 full, 270 last quarter. */
export const moonPhase = (date) => A.MoonPhase(A.MakeTime(date));
export function phaseName(deg) {
  const a = ((deg % 360) + 360) % 360, near = (x) => Math.abs(((a - x + 540) % 360) - 180) <= 7;
  return near(0) ? 'New moon' : near(90) ? 'First quarter' : near(180) ? 'Full moon' : near(270) ? 'Last quarter' : a < 90 ? 'Waxing crescent' : a < 180 ? 'Waxing gibbous' : a < 270 ? 'Waning gibbous' : 'Waning crescent';
}
/** Faintest star seen on a dark, clear night, dimmed by sunlight, moonlight and city light (simplified). */
export function faintest({ sun, moonAlt = -1, moonLit = 0, city = 0 }) {
  const twilight = sun <= -18 ? 6 : sun >= 0 ? -5 : sun > -6 ? -3 + (-sun / 6) * 5.4 : sun > -12 ? 2.4 + ((-sun - 6) / 6) * 2.4 : 4.8 + ((-sun - 12) / 6) * 1.2;
  const moon = moonAlt > 0 ? 1.9 * Math.pow(moonLit, 1.6) * Math.min(1, 0.35 + moonAlt / 45) : 0;
  return Math.min(twilight, 6 - moon) - city * 3;
}
/** Look ahead, hour by hour, for a dark time when a direction is well up. target: date -> J2000 direction. */
export function findTime(target, from, place, { minAlt = 25, maxAlt = 72, days = 370, hours = [19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5], sunMax = -12, ok = null } = {}) {
  const p = localParts(from, place.tz);
  for (let d = 0; d < days; d++) for (const h of hours) {
    const dt = new Date(Date.UTC(p.year, p.month - 1, p.day + d + (h < 12 ? 1 : 0))); const t = fromLocal(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), h, 0, place.tz);
    if (t < from - 3600e3) continue;
    if (sunAlt(t, place) > sunMax) continue; const a = vecAltAz(mul(skyMatrix(t, place), target(t))).alt; if (a >= minAlt && a <= maxAlt && (!ok || ok(t))) return t;
  }
  return null;
}
