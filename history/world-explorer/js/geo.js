// Geographic math for World Explorer. Pure functions, no three.js.
// Coordinate system (matches three.js SphereGeometry UVs):
//   x = cos(lat)cos(lon), y = sin(lat), z = -cos(lat)sin(lon)
export const R_KM = 6371.0088;            // mean Earth radius (IUGG)
export const KM_PER_MI = 1.609344;
const D = Math.PI / 180;

export function toVec(lat, lon, r = 1) {
  const c = Math.cos(lat * D);
  return [r * c * Math.cos(lon * D), r * Math.sin(lat * D), -r * c * Math.sin(lon * D)];
}
export function toLatLon(x, y, z) {
  const r = Math.hypot(x, y, z);
  return { lat: Math.asin(y / r) / D, lon: Math.atan2(-z, x) / D };
}
export const wrapLon = lon => ((lon + 540) % 360) - 180;

/** Great-circle distance in km (haversine). */
export function distanceKm(a, b) {
  const dLat = (b.lat - a.lat) * D, dLon = (b.lon - a.lon) * D;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * D) * Math.cos(b.lat * D) * Math.sin(dLon / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}
/** Central angle in radians. */
export const angleBetween = (a, b) => distanceKm(a, b) / R_KM;

/** Initial compass bearing in degrees from a to b. */
export function bearing(a, b) {
  const y = Math.sin((b.lon - a.lon) * D) * Math.cos(b.lat * D);
  const x = Math.cos(a.lat * D) * Math.sin(b.lat * D) - Math.sin(a.lat * D) * Math.cos(b.lat * D) * Math.cos((b.lon - a.lon) * D);
  return (Math.atan2(y, x) / D + 360) % 360;
}
const DIRS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export const compassWord = deg => DIRS[Math.round(deg / 45) % 8];

/** Points along the great circle from a to b (inclusive), as {lat, lon}. */
export function greatCircle(a, b, n = 64) {
  const A = toVec(a.lat, a.lon), B = toVec(b.lat, b.lon);
  const w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let p;
    if (w < 1e-9) p = A;
    else {
      const s1 = Math.sin((1 - t) * w) / Math.sin(w), s2 = Math.sin(t * w) / Math.sin(w);
      p = [A[0] * s1 + B[0] * s2, A[1] * s1 + B[1] * s2, A[2] * s1 + B[2] * s2];
    }
    out.push(toLatLon(...p));
  }
  return out;
}

export function formatDistance(km, units = 'km') {
  const v = units === 'mi' ? km / KM_PER_MI : km;
  const r = v < 10 ? Math.round(v * 10) / 10 : v < 1000 ? Math.round(v) : Math.round(v / 10) * 10;
  return r.toLocaleString('en-US') + ' ' + (units === 'mi' ? 'mi' : 'km');
}
export function formatLatLon(lat, lon) {
  const f = (v, p, n) => Math.abs(v).toFixed(1) + '° ' + (v >= 0 ? p : n);
  return f(lat, 'N', 'S') + ', ' + f(lon, 'E', 'W');
}

// ---------- point in polygon ----------
function inRing(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export function inPolygons(polys, lon, lat) {
  for (const poly of polys) {
    if (!inRing(poly[0], lon, lat)) continue;
    let hole = false;
    for (let h = 1; h < poly.length; h++) if (inRing(poly[h], lon, lat)) { hole = true; break; }
    if (!hole) return true;
  }
  return false;
}
/** Find the country containing lat/lon. countries need .bb [minLon,minLat,maxLon,maxLat] and .p polygons. */
export function countryAt(countries, lat, lon) {
  for (const c of countries) {
    const b = c.bb;
    if (lon < b[0] || lon > b[2] || lat < b[1] || lat > b[3]) continue;
    if (inPolygons(c.p, lon, lat)) return c;
  }
  return null;
}
/** Nearest small country (label point) within maxKm — helps students tap tiny islands. */
export function nearestSmall(countries, lat, lon, maxKm) {
  let best = null, bd = maxKm;
  for (const c of countries) {
    const span = (c.bb[2] - c.bb[0]) + (c.bb[3] - c.bb[1]);
    if (span > 6) continue;
    const d = distanceKm({ lat, lon }, { lat: c.ly, lon: c.lx });
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}

// ---------- sun position ----------
/** Approximate subsolar point for a Date (NOAA-style formula, accurate to ~0.1–0.5°). */
export function subsolarPoint(date) {
  const jd = date.getTime() / 86400000 + 2440587.5, n = jd - 2451545.0;
  const L = (280.460 + 0.9856474 * n) % 360, g = ((357.528 + 0.9856003 * n) % 360) * D;
  const lambda = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * D, eps = (23.439 - 0.0000004 * n) * D;
  const decl = Math.asin(Math.sin(eps) * Math.sin(lambda));
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda));
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
  let lon = (ra / D - gmst * 15) % 360;
  return { lat: decl / D, lon: wrapLon(lon) };
}
