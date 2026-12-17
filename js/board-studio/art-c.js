// Science Fair Board Studio - illustration library C
// Light, heat (no flames), water, food & biology, lab tools, plus extras.
// Each entry: { id, name, cat, tags, vb:[w,h], svg: inner SVG markup }.
// Style: 2.5px dark-green ink outline, base color + darker shade + white highlight.

const K = "#283a2f";
const S = `stroke="${K}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const T = `stroke="${K}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
const HL = `fill="#ffffff" opacity=".55"`;
const r = (n) => Math.round(n * 10) / 10;

function stops(list) {
  return list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`).join("");
}
function lg(id, list, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
}
function rg(id, list, cx = 0.4, cy = 0.35, rr = 0.7) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${rr}">${stops(list)}</radialGradient>`;
}
function shadow(cx, cy, rx, ry) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#12301e" opacity=".13"/>`;
}
// triangular sun rays
function rays(cx, cy, r1, r2, n, fill, off = 0) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const a = off + (i * 2 * Math.PI) / n, w = (Math.PI / n) * 0.45;
    out += `<polygon points="${r(cx + r1 * Math.cos(a - w))},${r(cy + r1 * Math.sin(a - w))} ${r(cx + r2 * Math.cos(a))},${r(cy + r2 * Math.sin(a))} ${r(cx + r1 * Math.cos(a + w))},${r(cy + r1 * Math.sin(a + w))}" fill="${fill}" ${S}/>`;
  }
  return out;
}
function sun(id, cx, cy, rad, n = 12) {
  return `<defs>${rg(id, [[0, "#fff6c2"], [0.55, "#ffd54a"], [1, "#f5a623"]], 0.4, 0.38, 0.7)}</defs>` +
    rays(cx, cy, rad + 4, rad + rad * 0.8, n, "#f5c431") +
    `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#${id})" ${S}/>` +
    `<path d="M${r(cx - rad * 0.62)} ${r(cy - rad * 0.1)} A${r(rad * 0.65)} ${r(rad * 0.65)} 0 0 1 ${r(cx - rad * 0.05)} ${r(cy - rad * 0.64)}" fill="none" stroke="#fff" stroke-width="${r(rad * 0.16)}" stroke-linecap="round" opacity=".7"/>`;
}
// arrowhead with tip at (x,y) pointing at angle deg
function arrow(x, y, deg, s, fill) {
  const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
  const bx = x - s * dx, by = y - s * dy, px = -dy * s * 0.62, py = dx * s * 0.62;
  return `<polygon points="${r(x)},${r(y)} ${r(bx + px)},${r(by + py)} ${r(bx - px)},${r(by - py)}" fill="${fill}" ${T}/>`;
}
// wavy line from (x1,y1) to (x2,y2)
function wavyD(x1, y1, x2, y2, amp, waves) {
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const n = Math.max(12, Math.round(len / 3.5));
  let d = "";
  for (let i = 0; i <= n; i++) {
    const t = i / n, off = amp * Math.sin(t * waves * 2 * Math.PI);
    d += (i ? " L" : "M") + r(x1 + (x2 - x1) * t - uy * off) + " " + r(y1 + (y2 - y1) * t + ux * off);
  }
  return d;
}
// outlined colored ray / line
function beam(x1, y1, x2, y2, col, w = 4.5) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${K}" stroke-width="${w + 2.6}" stroke-linecap="round"/>` +
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
}
// isometric block of ice
function cube(cx, ty, s, h, opts = {}) {
  const q = s * 0.48, a = opts.alpha ?? 1;
  const top = `${cx},${ty} ${cx + s},${r(ty + q)} ${cx},${r(ty + 2 * q)} ${cx - s},${r(ty + q)}`;
  const left = `${cx - s},${r(ty + q)} ${cx},${r(ty + 2 * q)} ${cx},${r(ty + 2 * q + h)} ${cx - s},${r(ty + q + h)}`;
  const right = `${cx},${r(ty + 2 * q)} ${cx + s},${r(ty + q)} ${cx + s},${r(ty + q + h)} ${cx},${r(ty + 2 * q + h)}`;
  return `<polygon points="${left}" fill="#9fd6ec" opacity="${a}" ${S}/>` +
    `<polygon points="${right}" fill="#6fbcdd" opacity="${a}" ${S}/>` +
    `<polygon points="${top}" fill="#e4f6fc" opacity="${a}" ${S}/>` +
    `<polygon points="${r(cx - s * 0.55)},${r(ty + q)} ${cx},${r(ty + q * 0.42)} ${r(cx + s * 0.25)},${r(ty + q * 0.55)} ${r(cx - s * 0.3)},${r(ty + q * 1.2)}" ${HL}/>` +
    `<line x1="${r(cx - s + 4)}" y1="${r(ty + q + 6)}" x2="${r(cx - s + 4)}" y2="${r(ty + q + h - 6)}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>` +
    `<line x1="${r(cx + 5)}" y1="${r(ty + 2 * q + 7)}" x2="${r(cx + 5)}" y2="${r(ty + 2 * q + h * 0.45)}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>`;
}
function bandPoly(i) {
  const ya = 78 + 1.333 * i, yb = ya + 1.333, ea = 94 + 9.4 * i, eb = ea + 9.4;
  return `${r(110 + (ya - 22) / 2)},${r(ya)} ${r(110 + (yb - 22) / 2)},${r(yb)} 218,${r(eb)} 218,${r(ea)}`;
}
const SPEC = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#7e57c2"];
function specWave() {
  let d = "", ph = 0;
  for (let x = 10; x <= 210; x += 2) {
    const lam = 58 - (44 * (x - 10)) / 200;
    if (x > 10) ph += (4 * Math.PI) / lam;
    d += (x > 10 ? " L" : "M") + x + " " + r(36 - 17 * Math.sin(ph));
  }
  return d;
}
function ticksCircle(cx, cy, ro, n, majorEvery, big = 8, small = 4) {
  let dMaj = "", dMin = "";
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n - Math.PI / 2, major = i % majorEvery === 0, ri = ro - (major ? big : small);
    const seg = `M${r(cx + ro * Math.cos(a))} ${r(cy + ro * Math.sin(a))}L${r(cx + ri * Math.cos(a))} ${r(cy + ri * Math.sin(a))}`;
    if (major) dMaj += seg; else dMin += seg;
  }
  return `<path d="${dMaj}" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>` + (dMin ? `<path d="${dMin}" stroke="${K}" stroke-width="1" stroke-linecap="round"/>` : "");
}
// many straight segments as one path
function segs(list, attrs) {
  return `<path d="${list.map(([a, b, c, d]) => `M${r(a)} ${r(b)}L${r(c)} ${r(d)}`).join("")}" ${attrs}/>`;
}
function apple(cx, cy, rr) {
  const p = (a, b) => `${r(cx + a * rr)} ${r(cy + b * rr)}`;
  return `M${p(0, -0.72)} C${p(0.4, -1.05)} ${p(1.05, -0.92)} ${p(1, -0.1)} C${p(0.95, 0.7)} ${p(0.45, 1.02)} ${p(0, 0.86)} C${p(-0.45, 1.02)} ${p(-0.95, 0.7)} ${p(-1, -0.1)} C${p(-1.05, -0.92)} ${p(-0.4, -1.05)} ${p(0, -0.72)} Z`;
}
function gummy(gid, x, y, sc, c1, c2) {
  return `<g transform="translate(${x} ${y}) scale(${sc})">` +
    `<ellipse cx="-15" cy="40" rx="14" ry="11" fill="url(#${gid})" ${S}/><ellipse cx="15" cy="40" rx="14" ry="11" fill="url(#${gid})" ${S}/>` +
    `<ellipse cx="-24" cy="-4" rx="9" ry="15" transform="rotate(25 -24 -4)" fill="url(#${gid})" ${S}/><ellipse cx="24" cy="-4" rx="9" ry="15" transform="rotate(-25 24 -4)" fill="url(#${gid})" ${S}/>` +
    `<ellipse cx="0" cy="12" rx="25" ry="30" fill="url(#${gid})" ${S}/>` +
    `<circle cx="-16" cy="-52" r="9" fill="url(#${gid})" ${S}/><circle cx="16" cy="-52" r="9" fill="url(#${gid})" ${S}/>` +
    `<circle cx="0" cy="-36" r="22" fill="url(#${gid})" ${S}/>` +
    `<ellipse cx="0" cy="-28" rx="9" ry="6" fill="${c2}" opacity=".55"/><ellipse cx="0" cy="-30" rx="3.5" ry="2.5" fill="${K}" opacity=".55"/>` +
    `<circle cx="-8" cy="-40" r="2.6" fill="${K}" opacity=".6"/><circle cx="8" cy="-40" r="2.6" fill="${K}" opacity=".6"/>` +
    `<ellipse cx="0" cy="16" rx="14" ry="17" fill="${c2}" opacity=".45"/>` +
    `<ellipse cx="-9" cy="-46" rx="7" ry="4" transform="rotate(-30 -9 -46)" ${HL}/><ellipse cx="-12" cy="2" rx="4" ry="10" transform="rotate(15 -12 2)" ${HL}/>` +
    `<circle cx="-18" cy="-55" r="2.2" fill="#fff" opacity=".6"/><ellipse cx="-19" cy="37" rx="5" ry="3" fill="#fff" opacity=".45"/>` +
    `</g>`;
}

const ART = [];
const add = (id, name, cat, tags, vb, svg) => ART.push({ id, name, cat, tags, vb, svg });

/* ======================= LIGHT ======================= */

add("prism-rainbow", "Prism splitting light", "light", ["prism", "rainbow", "refraction", "spectrum", "white light"], [220, 160],
  `<defs>${lg("prism-rainbow-g", [[0, "#effafd"], [1, "#a6d8e8"]], 0, 0, 1, 1)}</defs>` +
  shadow(110, 132, 62, 6) +
  `<polygon points="110,22 58,126 162,126" fill="url(#prism-rainbow-g)" opacity=".9"/>` +
  `<polygon points="110,22 162,126 136,126" fill="#6fb3c9" opacity=".35"/>` +
  `<polygon points="105,36 69,110 76,110 108,44" fill="#fff" opacity=".75"/>` +
  `<circle cx="9" cy="104" r="7" fill="#fff6c2" ${S}/>` +
  beam(14, 102.4, 81, 80, "#fffbe6", 5) +
  `<polygon points="81,80 138,78 142,86" fill="#fffbe6" opacity=".95"/>` +
  SPEC.map((c, i) => `<polygon points="${bandPoly(i)}" fill="${c}"/>`).join("") +
  `<polyline points="${bandPoly(0).split(" ")[0]} 218,94" fill="none" ${T}/><polyline points="142,86 218,150.4" fill="none" ${T}/>` +
  `<polygon points="110,22 58,126 162,126" fill="none" ${S}/>` +
  `<line x1="62" y1="123" x2="158" y2="123" stroke="#fff" stroke-width="2" opacity=".6"/>`
);

add("mirror-reflection", "Light reflecting off a mirror", "light", ["mirror", "reflection", "light ray", "angle of incidence", "angle of reflection"], [200, 160],
  `<defs>${lg("mirror-reflection-g", [[0, "#f4fbff"], [0.5, "#c9d9e2"], [1, "#9fb3bf"]], 0, 0, 1, 0)}</defs>` +
  shadow(100, 140, 80, 6) +
  `<rect x="22" y="121" width="156" height="11" rx="3" fill="#5c6a60" ${S}/>` +
  [40, 60, 80, 100, 120, 140, 160].map((x) => `<line x1="${x}" y1="123" x2="${x - 8}" y2="130" stroke="#3a463f" stroke-width="1.5"/>`).join("") +
  `<rect x="22" y="111" width="156" height="11" rx="3" fill="url(#mirror-reflection-g)" ${S}/>` +
  `<polygon points="40,112 52,112 46,121 34,121" fill="#fff" opacity=".8"/><polygon points="140,112 146,112 140,121 134,121" fill="#fff" opacity=".7"/>` +
  `<line x1="100" y1="110" x2="100" y2="28" stroke="${K}" stroke-width="1.6" stroke-dasharray="5 4"/>` +
  `<path d="M83 92.3 A26 26 0 0 1 100 86" fill="none" stroke="#c6362c" stroke-width="2.4"/>` +
  `<path d="M100 86 A26 26 0 0 1 117 92.3" fill="none" stroke="#c6362c" stroke-width="2.4"/>` +
  beam(32, 33, 100, 111, "#ffd54f") + beam(100, 111, 168, 33, "#ffd54f") +
  arrow(69.6, 76.8, 49.2, 11, "#ffd54f") + arrow(139.6, 66.2, -49.2, 11, "#ffd54f") +
  `<circle cx="100" cy="111" r="4" fill="#fff6c2" ${T}/>` +
  rays(25, 26, 12, 19, 8, "#f5c431", 0.39) +
  `<circle cx="25" cy="26" r="10" fill="#ffe066" ${S}/><circle cx="22" cy="23" r="3.5" fill="#fff" opacity=".7"/>`
);

add("convex-lens", "Convex lens focusing light", "light", ["lens", "convex", "focus", "focal point", "refraction"], [220, 140],
  `<defs>${lg("convex-lens-g", [[0, "#e7f7fc"], [0.5, "#bfe5f2"], [1, "#8cc9de"]], 0, 0, 1, 0)}</defs>` +
  `<line x1="6" y1="70" x2="214" y2="70" stroke="#5c6a60" stroke-width="1.5" stroke-dasharray="6 5"/>` +
  beam(10, 34, 110, 34, "#ffb627", 4) + beam(10, 106, 110, 106, "#ffb627", 4) + beam(10, 70, 212, 70, "#ffb627", 4) +
  beam(110, 34, 212, 89.6, "#ffb627", 4) + beam(110, 106, 212, 50.4, "#ffb627", 4) +
  arrow(62, 34, 0, 11, "#ffb627") + arrow(62, 70, 0, 11, "#ffb627") + arrow(62, 106, 0, 11, "#ffb627") +
  `<path d="M110 12 Q142 70 110 128 Q78 70 110 12 Z" fill="url(#convex-lens-g)" opacity=".78" ${S}/>` +
  `<path d="M104 28 Q91 70 104 112" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>` +
  `<path d="M117 32 Q124 52 122 66" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>` +
  `<circle cx="176" cy="70" r="10" fill="#ffe066" opacity=".55"/><circle cx="176" cy="70" r="4.5" fill="#c6362c" ${T}/>`
);

add("flashlight-shadow", "Flashlight casting a shadow", "light", ["shadow", "flashlight", "light", "opaque", "beam"], [220, 150],
  `<defs>${lg("flashlight-shadow-g", [[0, "#5a95e0"], [0.45, "#2f6fc4"], [1, "#1f4f92"]])}${rg("flashlight-shadow-b", [[0, "#ff8a7a"], [0.6, "#d8443a"], [1, "#9b2a22"]], 0.38, 0.35, 0.75)}</defs>` +
  shadow(120, 134, 30, 5) + shadow(36, 96, 30, 4) +
  `<polygon points="182,18 210,6 210,146 182,134" fill="#fbf3dc" ${S}/>` +
  `<polygon points="58,62 58,86 182,132 182,20" fill="#fff3a8" opacity=".65"/>` +
  `<polygon points="118,59 182,44 182,108 118,89" fill="${K}" opacity=".13"/>` +
  `<ellipse cx="190" cy="76" rx="7" ry="31" fill="#4b5a50" opacity=".8"/>` +
  `<polygon points="182,18 210,6 210,146 182,134" fill="none" ${S}/>` +
  `<line x1="196" y1="18" x2="196" y2="134" stroke="#e8dcbc" stroke-width="2"/>` +
  `<rect x="116" y="86" width="5" height="46" rx="2" fill="#a86f38" ${T}/>` +
  `<ellipse cx="118.5" cy="133" rx="14" ry="4" fill="#c98a4b" ${T}/>` +
  `<circle cx="118" cy="74" r="15" fill="url(#flashlight-shadow-b)" ${S}/><ellipse cx="113" cy="68" rx="5" ry="3.5" transform="rotate(-30 113 68)" ${HL}/>` +
  `<rect x="10" y="67" width="8" height="14" rx="3" fill="#163d24" ${S}/>` +
  `<rect x="16" y="65" width="32" height="18" rx="4" fill="url(#flashlight-shadow-g)" ${S}/>` +
  `<line x1="22" y1="69" x2="22" y2="79" stroke="#1f4f92" stroke-width="2"/><line x1="27" y1="69" x2="27" y2="79" stroke="#1f4f92" stroke-width="2"/>` +
  `<rect x="32" y="60" width="9" height="6" rx="2" fill="#c6362c" ${T}/>` +
  `<path d="M46 65 L58 58 L58 90 L46 83 Z" fill="#2a5ca6" ${S}/>` +
  `<ellipse cx="58" cy="74" rx="3.5" ry="16" fill="#fff7c2" ${S}/>` +
  `<rect x="18" y="67" width="28" height="4" rx="2" fill="#fff" opacity=".4"/>`
);

add("uv-sun", "Sun's ultraviolet light and UV beads", "light", ["ultraviolet", "uv", "sun", "uv beads", "sunscreen"], [200, 160],
  sun("uv-sun-g", 46, 46, 25) +
  [[80, 64, 126, 96], [94, 46, 148, 74], [64, 82, 100, 112]].map(([a, b, c, d]) => {
    const ang = (Math.atan2(d - b, c - a) * 180) / Math.PI;
    return `<path d="${wavyD(a, b, c, d, 4, 3.5)}" fill="none" stroke="${K}" stroke-width="5.6" stroke-linecap="round"/>` +
      `<path d="${wavyD(a, b, c, d, 4, 3.5)}" fill="none" stroke="#9c6ade" stroke-width="3" stroke-linecap="round"/>` +
      arrow(c + 7 * Math.cos((ang * Math.PI) / 180), d + 7 * Math.sin((ang * Math.PI) / 180), ang, 11, "#9c6ade");
  }).join("") +
  `<ellipse cx="150" cy="130" rx="40" ry="17" fill="none" stroke="#5c6a60" stroke-width="2"/>` +
  ["#7e57c2", "#ec407a", "#42a5f5", "#ab47bc", "#ffca28", "#7e57c2", "#ec407a", "#26a69a", "#ab47bc", "#42a5f5", "#ff7043", "#7e57c2"].map((c, i) => {
    const a = (i * 2 * Math.PI) / 12 + 0.2, x = 150 + 40 * Math.cos(a), y = 130 + 17 * Math.sin(a), rr = 6 + 1.6 * Math.sin(a);
    return { y, s: `<circle cx="${r(x)}" cy="${r(y)}" r="${r(rr)}" fill="${c}" ${T}/><circle cx="${r(x - rr * 0.35)}" cy="${r(y - rr * 0.35)}" r="${r(rr * 0.3)}" fill="#fff" opacity=".7"/>` };
  }).sort((p, q) => p.y - q.y).map((o) => o.s).join("")
);

add("periscope", "Periscope cutaway with mirrors", "light", ["periscope", "mirror", "reflection", "light path"], [180, 200],
  `<defs>${lg("periscope-g", [[0, "#43a267"], [1, "#256b3e"]], 0, 0, 1, 0)}</defs>` +
  `<circle cx="14" cy="40" r="10" fill="#43a267" ${S}/><circle cx="20" cy="47" r="7" fill="#36905a" ${S}/><rect x="12" y="50" width="5" height="16" rx="1.5" fill="#a86f38" ${T}/><circle cx="11" cy="37" r="3" fill="#fff" opacity=".4"/>` +
  `<polygon points="35,30 105,30 105,130 140,130 140,170 65,170 65,70 35,70" fill="url(#periscope-g)" ${S}/>` +
  `<polygon points="35,37 98,37 98,137 140,137 140,163 72,163 72,63 35,63" fill="#eaf5ee" stroke="#163d24" stroke-width="1.5" stroke-linejoin="round"/>` +
  `<rect x="72" y="63" width="6" height="74" fill="#cfe6d6"/><rect x="98" y="37" width="0" height="0" fill="none"/>` +
  `<line x1="36" y1="33.5" x2="103" y2="33.5" stroke="#fff" stroke-width="2" opacity=".4"/>` +
  beam(28, 50, 85, 50, "#ffd54f", 4) + beam(85, 50, 85, 150, "#ffd54f", 4) + beam(85, 150, 150, 150, "#ffd54f", 4) +
  arrow(58, 50, 0, 10, "#ffd54f") + arrow(85, 104, 90, 10, "#ffd54f") + arrow(124, 150, 0, 10, "#ffd54f") +
  `<line x1="77" y1="35" x2="100" y2="58" stroke="#3a463f" stroke-width="5" stroke-linecap="round"/>` +
  `<line x1="73" y1="38" x2="97" y2="62" stroke="#d6e6ef" stroke-width="4" stroke-linecap="round"/>` +
  `<line x1="73" y1="38" x2="97" y2="62" fill="none" ${T}/>` +
  `<line x1="70" y1="141" x2="93" y2="164" stroke="#3a463f" stroke-width="5" stroke-linecap="round"/>` +
  `<line x1="73" y1="138" x2="97" y2="162" stroke="#d6e6ef" stroke-width="4" stroke-linecap="round"/>` +
  `<line x1="73" y1="138" x2="97" y2="162" fill="none" ${T}/>` +
  `<circle cx="85" cy="50" r="3" fill="#fff6c2" ${T}/><circle cx="85" cy="150" r="3" fill="#fff6c2" ${T}/>` +
  `<path d="M153 150 Q164 139 176 150 Q164 161 153 150 Z" fill="#fff" ${S}/><circle cx="164.5" cy="150" r="5" fill="#2f6fc4" ${T}/><circle cx="164.5" cy="150" r="2.2" fill="${K}"/><circle cx="163" cy="148.5" r="1.2" fill="#fff"/>` +
  `<path d="M153 144 Q164 134 177 143" fill="none" ${T}/>`
);

add("spectrum-bands", "Visible light spectrum", "light", ["spectrum", "wavelength", "colors", "rainbow", "visible light"], [220, 120],
  `<defs>${lg("spectrum-bands-g", [[0, "#d32f2f"], [0.17, "#f57c00"], [0.33, "#fbc02d"], [0.5, "#43a047"], [0.67, "#1e88e5"], [0.83, "#3949ab"], [1, "#7b1fa2"]], 0, 0, 1, 0)}</defs>` +
  `<path d="${specWave()}" fill="none" stroke="${K}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>` +
  `<path d="${specWave()}" fill="none" stroke="url(#spectrum-bands-g)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
  `<rect x="10" y="68" width="200" height="30" rx="7" fill="url(#spectrum-bands-g)" ${S}/>` +
  `<rect x="15" y="72" width="190" height="7" rx="3.5" fill="#fff" opacity=".35"/>` +
  `<rect x="15" y="90" width="190" height="4" rx="2" fill="#000" opacity=".12"/>` +
  Array.from({ length: 11 }, (_, i) => `<line x1="${10 + i * 20}" y1="103" x2="${10 + i * 20}" y2="${i % 5 === 0 ? 113 : 109}" stroke="${K}" stroke-width="${i % 5 === 0 ? 2.2 : 1.4}" stroke-linecap="round"/>`).join("") +
  `<line x1="10" y1="103" x2="210" y2="103" stroke="${K}" stroke-width="1.4"/>`
);

/* ======================= HEAT (no flames) ======================= */

function sparkle(x, y, s) {
  return `<path d="M${x} ${y - s} L${r(x + s * 0.28)} ${r(y - s * 0.28)} L${x + s} ${y} L${r(x + s * 0.28)} ${r(y + s * 0.28)} L${x} ${y + s} L${r(x - s * 0.28)} ${r(y + s * 0.28)} L${x - s} ${y} L${r(x - s * 0.28)} ${r(y - s * 0.28)} Z" fill="#fff" ${T}/>`;
}
function drip(x, y, s, fill = "#bfe6f5") {
  return `<path d="M${x} ${y} C${r(x + s * 0.65)} ${r(y + s * 0.9)} ${r(x + s * 0.65)} ${r(y + s * 1.6)} ${x} ${r(y + s * 1.6)} C${r(x - s * 0.65)} ${r(y + s * 1.6)} ${r(x - s * 0.65)} ${r(y + s * 0.9)} ${x} ${y} Z" fill="${fill}" ${T}/>`;
}

add("heat-waves", "Heat rising from a hot surface", "heat", ["heat", "convection", "temperature", "thermal energy", "hot"], [200, 160],
  `<defs>${lg("heat-waves-g", [[0, "#e98a3c"], [1, "#a8552a"]])}<linearGradient id="heat-waves-w" gradientUnits="userSpaceOnUse" x1="0" y1="118" x2="0" y2="44"><stop offset="0" stop-color="#d63a2f"/><stop offset=".5" stop-color="#fb8c00"/><stop offset="1" stop-color="#fdd835"/></linearGradient></defs>` +
  sun("heat-waves-s", 168, 30, 16, 10) +
  [34, 68, 102, 136].map((x, i) => {
    const d = wavyD(x, 110, x, 50 + (i % 2) * 8, 6, 2.2);
    return `<path d="${d}" fill="none" stroke="${K}" stroke-width="7.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="url(#heat-waves-w)" stroke-width="4.5" stroke-linecap="round"/>`;
  }).join("") +
  `<rect x="6" y="126" width="188" height="20" rx="4" fill="url(#heat-waves-g)" ${S}/>` +
  `<polygon points="18,114 182,114 194,127 6,127" fill="#f0a65a" ${S}/>` +
  `<line x1="24" y1="118" x2="176" y2="118" stroke="#ffd98a" stroke-width="2.5" stroke-linecap="round"/>` + `<line x1="70" y1="114" x2="66" y2="127" stroke="#c97a3a" stroke-width="1.6"/><line x1="130" y1="114" x2="134" y2="127" stroke="#c97a3a" stroke-width="1.6"/>` +
  `<ellipse cx="46" cy="138" rx="9" ry="4" fill="#8a4422" opacity=".6"/><ellipse cx="112" cy="141" rx="12" ry="4" fill="#8a4422" opacity=".6"/><ellipse cx="160" cy="136" rx="7" ry="3" fill="#8a4422" opacity=".6"/>` +
  `<ellipse cx="80" cy="133" rx="5" ry="2" fill="#ffcf6e" opacity=".7"/><ellipse cx="142" cy="132" rx="6" ry="2" fill="#ffcf6e" opacity=".7"/>`
);

add("ice-cube", "Ice cube", "heat", ["ice", "frozen", "solid", "water", "cold", "freezing"], [150, 150],
  shadow(75, 134, 54, 7) + cube(75, 18, 52, 60) +
  `<circle cx="42" cy="84" r="3.2" fill="#fff" opacity=".75"/><circle cx="54" cy="100" r="2.2" fill="#fff" opacity=".75"/><circle cx="36" cy="102" r="1.8" fill="#fff" opacity=".7"/>` +
  `<circle cx="104" cy="92" r="3" fill="#fff" opacity=".6"/><circle cx="115" cy="78" r="2" fill="#fff" opacity=".6"/><circle cx="96" cy="110" r="1.8" fill="#fff" opacity=".6"/>` +
  `<polyline points="88,74 96,86 92,96 101,108" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
  `<polyline points="48,64 58,72 54,80" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
  sparkle(126, 24, 9) + sparkle(20, 34, 6) + sparkle(138, 112, 5)
);

add("insulated-cup", "Insulated cup (cutaway)", "heat", ["insulation", "insulated cup", "keep warm", "heat transfer", "conductor"], [130, 170],
  `<defs>${lg("insulated-cup-c", [[0, "#a86b45"], [1, "#6d4128"]])}</defs>` +
  shadow(65, 162, 40, 5) +
  `<path d="M28 48 L102 48 L94 158 Q65 164 36 158 Z" fill="#e3f1f4" ${S}/>` +
  `<path d="M37 56 L93 56 L86 150 Q65 155 44 150 Z" fill="#fffdf6" ${T}/>` +
  `<path d="M38.3 74 L91.7 74 L86 150 Q65 155 44 150 Z" fill="url(#insulated-cup-c)" ${T}/>` +
  `<ellipse cx="65" cy="74" rx="26.7" ry="3.5" fill="#c08a5f" ${T}/><ellipse cx="56" cy="73.5" rx="9" ry="1.2" fill="#fff" opacity=".5"/>` +
  [64, 80, 96, 112, 128, 144].map((y) => {
    const xl = r((28 + (8 * (y - 48)) / 110 + 37 + (7 * (y - 56)) / 94) / 2);
    return `<circle cx="${xl}" cy="${y}" r="2.5" fill="#f5c431" stroke="#a86f38" stroke-width="1"/><circle cx="${r(130 - xl)}" cy="${y}" r="2.5" fill="#f5c431" stroke="#a86f38" stroke-width="1"/>`;
  }).join("") +
  `<path d="M31 56 L37 150" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>` +
  `<rect x="22" y="38" width="86" height="14" rx="6" fill="#2e7d4a" ${S}/><rect x="28" y="41" width="70" height="3" rx="1.5" fill="#fff" opacity=".35"/>` +
  `<rect x="34" y="28" width="62" height="12" rx="5" fill="#43a267" ${S}/>` +
  `<ellipse cx="80" cy="33" rx="7" ry="2.4" fill="${K}"/>` +
  [[56, 2.8], [68, 0], [80, 2]].map(([x, o]) => `<path d="${wavyD(x, 22, x, 4 + o, 2.6, 1.25)}" fill="none" stroke="#a9bcc6" stroke-width="3" stroke-linecap="round"/>`).join("")
);

add("solar-oven", "Pizza-box solar oven", "heat", ["solar oven", "sun", "reflector", "solar energy", "heat"], [220, 160],
  `<defs>${lg("solar-oven-f", [[0, "#f3f7f9"], [0.45, "#b9c8d0"], [0.6, "#e6eef2"], [1, "#9aaab3"]], 0, 0, 1, 1)}${lg("solar-oven-b", [[0, "#d69c5e"], [1, "#b47a40"]])}</defs>` +
  sun("solar-oven-s", 34, 34, 18, 10) + shadow(140, 146, 78, 6) +
  `<polygon points="86,78 206,78 214,20 94,20" fill="#a86f38" ${S}/>` +
  `<polygon points="92,74 200,74 207,26 99,26" fill="url(#solar-oven-f)" ${T}/>` +
  `<polyline points="110,30 118,48 112,66" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/><polyline points="170,32 162,50 176,68" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>` +
  `<polygon points="70,92 190,92 206,78 86,78" fill="#c98a4b" ${S}/>` +
  `<polygon points="80,90 182,90 195,80 93,80" fill="#26292b" ${T}/>` +
  `<ellipse cx="140" cy="86" rx="15" ry="3.2" fill="#5c6a60"/><ellipse cx="140" cy="85" rx="10" ry="1.6" fill="#8d9ea8"/>` +
  `<polygon points="98,89 114,89 124,81 108,81" fill="#fff" opacity=".28"/>` +
  beam(56, 36, 146, 38, "#ffd54f", 2.6) + beam(146, 38, 142, 85, "#ffd54f", 2.6) +
  beam(54, 48, 176, 52, "#ffd54f", 2.6) + beam(176, 52, 166, 85, "#ffd54f", 2.6) +
  arrow(108, 37.2, 1.3, 8, "#ffd54f") + arrow(143.5, 68, 94.9, 8, "#ffd54f") + arrow(170, 72, 106.8, 8, "#ffd54f") + `<circle cx="146" cy="38" r="2.6" fill="#fff6c2" ${T}/><circle cx="176" cy="52" r="2.6" fill="#fff6c2" ${T}/>` +
  `<rect x="70" y="92" width="120" height="48" fill="url(#solar-oven-b)" ${S}/>` +
  `<rect x="122" y="92" width="16" height="48" fill="#ecdcb0" opacity=".85"/><line x1="76" y1="100" x2="116" y2="100" stroke="#fff" stroke-width="2" opacity=".35"/>` +
  `<polygon points="190,92 206,78 206,126 190,140" fill="#a86f38" ${S}/>`
);

add("thermos", "Vacuum flask (thermos)", "heat", ["thermos", "vacuum flask", "insulation", "keep hot", "keep cold"], [110, 190],
  `<defs>${lg("thermos-g", [[0, "#1f5c36"], [0.35, "#4caf6e"], [0.7, "#2e7d4a"], [1, "#163d24"]], 0, 0, 1, 0)}${lg("thermos-s", [[0, "#8d9ea8"], [0.35, "#f1f6f8"], [0.7, "#b7c6cf"], [1, "#7d8e98"]], 0, 0, 1, 0)}</defs>` +
  shadow(55, 182, 40, 5) +
  `<rect x="20" y="50" width="70" height="128" rx="14" fill="url(#thermos-g)" ${S}/>` +
  `<path d="M24 54 Q26 38 42 36 L68 36 Q84 38 86 54 Z" fill="url(#thermos-s)" ${S}/>` +
  `<rect x="30" y="8" width="50" height="24" rx="7" fill="url(#thermos-g)" ${S}/>` +
  [40, 48, 56, 64, 72].map((x) => `<line x1="${x}" y1="12" x2="${x}" y2="26" stroke="#163d24" stroke-width="1.6"/>`).join("") +
  `<rect x="28" y="29" width="54" height="8" rx="3" fill="url(#thermos-s)" ${S}/>` +
  `<rect x="20" y="152" width="70" height="10" fill="url(#thermos-s)" ${S}/>` +
  `<rect x="28" y="58" width="7" height="88" rx="3.5" fill="#fff" opacity=".35"/>` +
  `<rect x="54" y="72" width="28" height="66" rx="4" fill="#fffdf6" ${T}/>` +
  `<rect x="55" y="73" width="4" height="64" fill="#b7c6cf"/><rect x="59" y="73" width="7" height="64" fill="#eef6f1"/>` +
  [80, 92, 104, 116, 128].map((y) => `<circle cx="62.5" cy="${y}" r="1.2" fill="#8d9ea8"/>`).join("") +
  `<rect x="66" y="73" width="3.5" height="64" fill="#b7c6cf"/><rect x="69.5" y="73" width="11.5" height="64" fill="#8d5a3b"/>` +
  `<rect x="54" y="72" width="28" height="66" rx="4" fill="none" ${S}/>`
);

add("melting-ice", "Melting ice cubes", "heat", ["melting", "ice", "phase change", "liquid", "solid"], [200, 140],
  `<path d="M24 112 Q20 98 50 96 Q70 90 100 94 Q140 88 168 98 Q192 104 180 116 Q170 130 130 126 Q100 134 70 127 Q28 130 24 112 Z" fill="#c5e9f7" ${S}/>` +
  `<ellipse cx="60" cy="116" rx="18" ry="3" fill="#fff" opacity=".7"/><ellipse cx="150" cy="114" rx="12" ry="2.5" fill="#fff" opacity=".7"/>` +
  cube(80, 36, 32, 32) + cube(140, 60, 20, 18) +
  `<path d="M50 96 Q80 106 112 96 Q118 104 110 108 Q80 116 50 104 Z" fill="#c5e9f7" opacity=".7"/>` +
  `<path d="M122 102 Q140 110 160 102 Q164 108 158 111 Q140 116 122 108 Z" fill="#c5e9f7" opacity=".7"/>` +
  drip(58, 70, 7) + drip(98, 74, 8) + drip(130, 82, 5) + drip(42, 44, 6) + drip(176, 60, 5) +
  `<circle cx="30" cy="96" r="3" fill="#bfe6f5" ${T}/><circle cx="186" cy="100" r="2.5" fill="#bfe6f5" ${T}/>`
);

/* ======================= WATER ======================= */

add("water-drop", "Water drop", "water", ["water", "drop", "liquid", "droplet"], [120, 170],
  `<defs>${rg("water-drop-g", [[0, "#d7f3fd"], [0.55, "#5fbdeb"], [1, "#1e6fb8"]], 0.38, 0.6, 0.75)}</defs>` +
  `<ellipse cx="60" cy="156" rx="46" ry="9" fill="none" stroke="#4fb3e8" stroke-width="2.5" opacity=".6"/>` +
  `<ellipse cx="60" cy="156" rx="26" ry="4.5" fill="#bfe6f5" ${T}/>` +
  `<path d="M60 8 C60 8 22 66 22 102 A38 38 0 0 0 98 102 C98 66 60 8 60 8 Z" fill="url(#water-drop-g)" ${S}/>` +
  `<path d="M36 98 Q35 76 48 56" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>` +
  `<circle cx="38" cy="114" r="4" fill="#fff" opacity=".65"/>` +
  `<path d="M70 130 Q86 124 90 108" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>` +
  drip(16, 128, 7, "#7cc8ee") + drip(104, 124, 6, "#7cc8ee") + sparkle(96, 36, 7)
);

add("water-glass", "Glass of water", "water", ["water", "glass", "liquid", "drink", "volume"], [120, 170],
  `<defs>${lg("water-glass-w", [[0, "#9ad8f2", 0.9], [1, "#3d9ad6", 0.95]])}</defs>` +
  shadow(60, 162, 40, 5) +
  `<path d="M22 18 L98 18 L90 156 Q60 162 30 156 Z" fill="#eef8fb" opacity=".7"/>` +
  `<path d="M24.6 62 L95.4 62 L90 156 Q60 162 30 156 Z" fill="url(#water-glass-w)"/>` +
  `<ellipse cx="60" cy="62" rx="35.4" ry="5" fill="#c9eefb" ${T}/>` +
  [[44, 122, 3], [70, 100, 2.5], [56, 138, 3.5], [78, 130, 2], [48, 90, 2], [64, 116, 1.6]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="#fff" stroke-width="1.5" opacity=".9"/>`).join("") +
  `<path d="M22 18 L98 18 L90 156 Q60 162 30 156 Z" fill="none" ${S}/>` +
  `<ellipse cx="60" cy="18" rx="38" ry="5" fill="#f5fcfe" opacity=".6" ${S}/>` +
  `<path d="M31 28 L37 148" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/><path d="M86 30 L82 120" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>` +
  `<path d="M34 151 Q60 156 86 151" fill="none" stroke="#1e6fb8" stroke-width="2" opacity=".45"/>`
);

function leaf(x, y, len, deg, fill) {
  return `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M0 0 Q${r(len * 0.35)} ${r(-len * 0.38)} ${len} 0 Q${r(len * 0.35)} ${r(len * 0.38)} 0 0 Z" fill="${fill}" ${S}/>` +
    `<path d="M2 0 L${r(len * 0.85)} 0" stroke="#3b78d0" stroke-width="1.6" opacity=".8"/>` +
    `<path d="M${r(len * 0.35)} 0 L${r(len * 0.52)} ${r(-len * 0.16)} M${r(len * 0.55)} 0 L${r(len * 0.7)} ${r(len * 0.13)}" stroke="#3b78d0" stroke-width="1.2" opacity=".7"/></g>`;
}

add("capillary-celery", "Celery soaking up colored water", "water", ["capillary action", "celery", "food coloring", "xylem", "transpiration"], [150, 210],
  `<defs>${lg("capillary-celery-g", [[0, "#7cb342"], [0.45, "#d4eab4"], [0.75, "#9ccc65"], [1, "#558b2f"]], 0, 0, 1, 0)}${lg("capillary-celery-w", [[0, "#5aa7ec"], [1, "#1f5fb8"]])}</defs>` +
  shadow(75, 202, 46, 5) +
  `<path d="M36 116 L114 116 L108 198 Q75 204 42 198 Z" fill="#eef8fb" opacity=".7"/>` +
  leaf(76, 46, 34, -160, "#8bc34a") + leaf(76, 44, 38, -20, "#8bc34a") + leaf(76, 42, 36, -122, "#7cb342") + leaf(76, 42, 36, -60, "#7cb342") + leaf(76, 40, 32, -90, "#9ccc65") +
  `<path d="M66 194 Q62 120 68 46 L84 46 Q90 120 86 194 Z" fill="url(#capillary-celery-g)" ${S}/>` +
  [["M71 190 Q67 120 72 50"], ["M76 192 Q76 120 76 48"], ["M81 190 Q85 120 80 50"]].map(([d]) => `<path d="${d}" fill="none" stroke="#558b2f" stroke-width="1.5"/><path d="${d}" fill="none" stroke="#2f6fc4" stroke-width="1.8" stroke-dasharray="26 8" opacity=".8"/>`).join("") +
  `<path d="M37.8 140 L112.2 140 L108 198 Q75 204 42 198 Z" fill="url(#capillary-celery-w)" opacity=".62"/>` +
  `<ellipse cx="75" cy="140" rx="37.2" ry="4.5" fill="#9fd0f5" opacity=".85" ${T}/>` +
  `<path d="M36 116 L114 116 L108 198 Q75 204 42 198 Z" fill="none" ${S}/>` +
  `<ellipse cx="75" cy="116" rx="39" ry="5" fill="none" ${S}/>` +
  `<path d="M43 124 L47 190" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".65"/>`
);

add("bubbles", "Soap bubbles", "water", ["bubbles", "soap", "surface tension", "film", "air"], [180, 160],
  `<defs>${rg("bubbles-g", [[0, "#ffffff", 0], [0.68, "#b3e5fc", 0.12], [0.86, "#ce93d8", 0.45], [0.95, "#81d4fa", 0.8], [1, "#4fc3f7", 0.95]], 0.5, 0.5, 0.5)}</defs>` +
  `<line x1="146" y1="140" x2="150" y2="158" stroke="${K}" stroke-width="6.5" stroke-linecap="round"/><line x1="146" y1="140" x2="150" y2="158" stroke="#f5c431" stroke-width="3.5" stroke-linecap="round"/>` +
  `<circle cx="144" cy="126" r="12" fill="url(#bubbles-g)" opacity=".8"/>` +
  `<circle cx="144" cy="126" r="13" fill="none" stroke="${K}" stroke-width="5.5"/><circle cx="144" cy="126" r="13" fill="none" stroke="#f5c431" stroke-width="3"/>` +
  [[70, 66, 44], [134, 40, 24], [32, 132, 15], [98, 124, 13], [166, 82, 10], [22, 28, 9], [176, 30, 3.5], [126, 104, 6]].map(([x, y, R]) =>
    `<circle cx="${x}" cy="${y}" r="${R}" fill="url(#bubbles-g)" stroke="#3f8fbf" stroke-width="1.6"/>` +
    `<path d="M${r(x - 0.66 * R)} ${r(y - 0.12 * R)} A${r(0.68 * R)} ${r(0.68 * R)} 0 0 1 ${r(x - 0.12 * R)} ${r(y - 0.66 * R)}" fill="none" stroke="#fff" stroke-width="${r(Math.max(1.5, R * 0.12))}" stroke-linecap="round" opacity=".9"/>` +
    `<circle cx="${r(x + 0.42 * R)}" cy="${r(y + 0.42 * R)}" r="${r(Math.max(1, R * 0.08))}" fill="#fff" opacity=".85"/>`).join("")
);

function sugarCube(x, y, s) {
  return `<polygon points="${x - s},${y} ${x},${r(y + s * 0.45)} ${x},${r(y + s * 1.45)} ${x - s},${y + s}" fill="#e4ecef" ${T}/>` +
    `<polygon points="${x},${r(y + s * 0.45)} ${x + s},${y} ${x + s},${y + s} ${x},${r(y + s * 1.45)}" fill="#c9d5db" ${T}/>` +
    `<polygon points="${x - s},${y} ${x},${r(y - s * 0.45)} ${x + s},${y} ${x},${r(y + s * 0.45)}" fill="#fff" ${T}/>`;
}

add("dissolving-cup", "Sugar dissolving in water", "water", ["dissolve", "solution", "sugar", "solute", "solvent"], [150, 170],
  `<defs>${lg("dissolving-cup-w", [[0, "#cdeefa", 0.85], [1, "#8fd0ef", 0.9]])}${lg("dissolving-cup-s", [[0, "#eef4f7"], [0.5, "#b7c6cf"], [1, "#8d9ea8"]], 0, 0, 1, 0)}</defs>` +
  shadow(70, 162, 46, 5) +
  `<path d="M24 20 L112 20 L104 156 Q68 162 32 156 Z" fill="#eef8fb" opacity=".7"/>` +
  `<line x1="128" y1="6" x2="86" y2="112" stroke="${K}" stroke-width="8" stroke-linecap="round"/><line x1="128" y1="6" x2="86" y2="112" stroke="url(#dissolving-cup-s)" stroke-width="5" stroke-linecap="round"/>` +
  `<ellipse cx="83" cy="120" rx="8" ry="12" transform="rotate(22 83 120)" fill="url(#dissolving-cup-s)" ${S}/>` +
  `<path d="M26.1 56 L109.9 56 L104 156 Q68 162 32 156 Z" fill="url(#dissolving-cup-w)"/>` +
  `<ellipse cx="68" cy="56" rx="41.9" ry="5" fill="#e3f6fd" ${T}/>` +
  `<path d="M38 116 Q62 98 90 106" fill="none" stroke="#4fa6dc" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M42 86 Q66 72 96 80" fill="none" stroke="#4fa6dc" stroke-width="2" stroke-linecap="round" opacity=".6"/>` +
  [[48, 124], [56, 112], [70, 118], [40, 104], [62, 98], [80, 94], [50, 88], [72, 80], [90, 84], [58, 72], [84, 68], [44, 74], [96, 98], [66, 134], [78, 140]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="${2.4 + (i % 3) * 0.6}" height="${2.4 + (i % 3) * 0.6}" fill="#fff" stroke="#6aaed6" stroke-width=".7" transform="rotate(${i * 23} ${x} ${y})" opacity="${r(1 - y / 260)}"/>`).join("") +
  sugarCube(62, 136, 10) +
  `<rect x="74" y="146" width="3" height="3" fill="#fff" ${T}/><rect x="48" y="148" width="2.5" height="2.5" fill="#fff" ${T}/>` +
  `<path d="M24 20 L112 20 L104 156 Q68 162 32 156 Z" fill="none" ${S}/>` +
  `<ellipse cx="68" cy="20" rx="44" ry="5" fill="none" ${S}/>` +
  `<path d="M33 30 L39 148" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".7"/>` +
  sugarCube(130, 146, 8)
);

add("floating-egg", "Egg floating in salt water", "water", ["density", "salt water", "egg", "buoyancy", "float"], [140, 190],
  `<defs>${rg("floating-egg-e", [[0, "#fffdf6"], [0.7, "#f3e3c3"], [1, "#d9bf91"]], 0.38, 0.35, 0.75)}</defs>` +
  shadow(68, 182, 48, 5) +
  `<path d="M24 18 L104 18 L98 178 Q64 184 30 178 Z" fill="#eef8fb" opacity=".7"/>` +
  `<path d="M25.3 52 L102.7 52 L101.2 112 L26.8 112 Z" fill="#d4f0fb" opacity=".85"/>` +
  `<path d="M26.8 112 L101.2 112 L98 178 Q64 184 30 178 Z" fill="#7cc6e6" opacity=".85"/>` +
  `<path d="${wavyD(27, 112, 101, 112, 1.6, 6)}" fill="none" stroke="#3d9ad6" stroke-width="1.6" stroke-dasharray="4 3"/>` +
  `<ellipse cx="64" cy="52" rx="38.7" ry="4.5" fill="#e9f8fe" ${T}/>` +
  `<ellipse cx="64" cy="106" rx="17" ry="22" transform="rotate(-20 64 106)" fill="url(#floating-egg-e)" ${S}/>` +
  `<ellipse cx="57" cy="98" rx="4.5" ry="8" transform="rotate(-20 57 98)" ${HL}/>` +
  [[40, 172], [50, 175], [62, 174], [74, 176], [86, 172], [56, 169], [80, 169], [44, 168], [68, 170]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="3" height="3" fill="#fff" stroke="#5a9dc4" stroke-width=".8" transform="rotate(${i * 31} ${x} ${y})"/>`).join("") +
  `<path d="M24 18 L104 18 L98 178 Q64 184 30 178 Z" fill="none" ${S}/>` +
  `<ellipse cx="64" cy="18" rx="40" ry="5" fill="none" ${S}/>` +
  `<path d="M33 28 L38 168" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".7"/>` +
  `<rect x="112" y="146" width="22" height="36" rx="6" fill="#ffffff" ${S}/><rect x="116" y="152" width="4" height="24" rx="2" fill="#e3ecef"/>` +
  `<path d="M110 148 L111 136 Q123 128 135 136 L136 148 Z" fill="#b7c6cf" ${S}/>` +
  `<circle cx="119" cy="137" r="1.2" fill="${K}"/><circle cx="123" cy="134.5" r="1.2" fill="${K}"/><circle cx="127" cy="137" r="1.2" fill="${K}"/>`
);

/* ======================= FOOD & BIOLOGY ======================= */

add("yeast-bread", "Loaf of yeast bread", "food-biology", ["yeast", "bread", "fermentation", "rise", "carbon dioxide"], [200, 150],
  `<defs>${lg("yeast-bread-c", [[0, "#e7a862"], [1, "#b0612b"]])}</defs>` +
  shadow(100, 140, 92, 6) +
  `<rect x="8" y="118" width="184" height="16" rx="8" fill="#c98a4b" ${S}/><line x1="18" y1="123" x2="120" y2="123" stroke="#e2ad74" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M22 122 L22 92 Q22 44 100 42 Q178 44 178 92 L178 122 Q100 128 22 122 Z" fill="url(#yeast-bread-c)" ${S}/>` +
  [["M52 70 Q66 56 82 58"], ["M86 58 Q102 46 118 52"], ["M122 58 Q136 52 150 64"]].map(([d]) => `<path d="${d}" fill="none" stroke="#9a5224" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f7d49a" stroke-width="4" stroke-linecap="round"/>`).join("") +
  `<path d="M34 86 Q38 62 62 52" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>` +
  `<path d="M24 104 Q100 112 176 104" fill="none" stroke="#8f4a1f" stroke-width="2" opacity=".45"/>` +
  `<path d="M118 136 L118 98 Q118 74 146 74 Q174 74 174 98 L174 136 Z" fill="#b8682f" ${S}/>` +
  `<path d="M124 134 L124 99 Q124 81 146 81 Q168 81 168 99 L168 134 Z" fill="#f6deb0"/>` +
  [[134, 96, 3.5, 2.5], [152, 92, 2.5, 2], [160, 108, 3, 4], [140, 114, 4, 3], [132, 126, 2.5, 2], [156, 124, 3.5, 2.5], [146, 102, 2, 1.6], [148, 130, 2, 1.6]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#ddb57a"/>`).join("") +
  `<path d="M128 96 Q130 86 140 84" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>`
);

add("apple-slice", "Apple and cut apple half", "food-biology", ["apple", "oxidation", "browning", "fruit", "seeds"], [180, 150],
  `<defs>${rg("apple-slice-r", [[0, "#ff8a7a"], [0.55, "#d93a30"], [1, "#9b1c1c"]], 0.35, 0.35, 0.75)}${rg("apple-slice-f", [[0, "#fffbe8"], [0.75, "#f8ecc4"], [1, "#e6c98c"]], 0.5, 0.5, 0.6)}</defs>` +
  shadow(96, 138, 78, 6) +
  `<path d="${apple(62, 76, 44)}" fill="url(#apple-slice-r)" ${S}/>` +
  `<ellipse cx="42" cy="62" rx="7" ry="13" transform="rotate(25 42 62)" ${HL}/>` +
  beam(62, 46, 66, 22, "#8d5a3b", 3.5) +
  `<path d="M66 32 Q80 18 96 24 Q84 38 66 32 Z" fill="#43a267" ${S}/><path d="M68 31 Q80 27 90 25" fill="none" stroke="#2e7d4a" stroke-width="1.4"/>` +
  `<path d="${apple(126, 98, 38)}" fill="#c62f27" ${S}/>` +
  `<path d="${apple(126, 99.5, 34)}" fill="url(#apple-slice-f)"/>` +
  `<path d="M126 78 Q140 90 136 104 Q132 118 126 124 Q120 118 116 104 Q112 90 126 78 Z" fill="#f3e1a6" stroke="#d8bd7a" stroke-width="1.6"/>` +
  `<path d="M121 98 Q118 106 121 110 Q125 106 121 98 Z" fill="#6d4128" ${T}/><path d="M131 98 Q128 106 131 110 Q135 106 131 98 Z" fill="#6d4128" ${T}/>` +
  `<line x1="126" y1="66" x2="126" y2="76" stroke="#8d5a3b" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M122 128 L126 124 L130 128" fill="none" stroke="#8d5a3b" stroke-width="1.6"/>` +
  `<path d="M100 88 Q104 76 114 72" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`
);

add("egg", "Egg and cracked shell with yolk", "food-biology", ["egg", "egg drop", "shell", "yolk", "calcium"], [170, 150],
  `<defs>${rg("egg-e", [[0, "#fffaf0"], [0.6, "#f2dfc0"], [1, "#d2b083"]], 0.38, 0.32, 0.78)}${rg("egg-y", [[0, "#ffe57f"], [0.7, "#fbc02d"], [1, "#f09a00"]], 0.4, 0.35, 0.7)}</defs>` +
  shadow(76, 140, 66, 6) +
  `<path d="M66 18 C96 18 110 70 110 94 C110 122 90 138 66 138 C42 138 22 122 22 94 C22 70 36 18 66 18 Z" fill="url(#egg-e)" ${S}/>` +
  `<ellipse cx="48" cy="64" rx="8" ry="17" transform="rotate(18 48 64)" ${HL}/>` +
  [[80, 50], [90, 88], [72, 110], [56, 96], [94, 70], [44, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#b58b5a" opacity=".7"/>`).join("") +
  `<ellipse cx="136" cy="112" rx="24" ry="7" fill="#d9bf91" ${T}/>` +
  `<circle cx="136" cy="107" r="10" fill="url(#egg-y)" ${S}/><circle cx="132" cy="104" r="3" fill="#fff" opacity=".7"/>` +
  `<path d="M112 112 L117 117 L122 110 L128 118 L134 111 L140 118 L146 110 L152 117 L157 111 L160 112 Q160 136 136 140 Q112 136 112 112 Z" fill="url(#egg-e)" ${S}/>` +
  `<path d="M118 124 Q122 132 130 135" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`
);

add("gummy-bear", "Gummy bears (osmosis)", "food-biology", ["gummy bear", "osmosis", "candy", "water absorption", "swelling"], [150, 170],
  `<defs>${rg("gummy-bear-r", [[0, "#ff9e94", 0.95], [0.6, "#e53935", 0.92], [1, "#a31515", 0.95]], 0.4, 0.35, 0.75)}${rg("gummy-bear-g", [[0, "#c8f7c5", 0.95], [0.6, "#43a047", 0.92], [1, "#1b5e20", 0.95]], 0.4, 0.35, 0.75)}</defs>` +
  shadow(62, 158, 44, 6) + shadow(124, 158, 22, 4) +
  gummy("gummy-bear-r", 62, 96, 1.12, "#ff6f61", "#ffcdd2") + gummy("gummy-bear-g", 124, 126, 0.52, "#66bb6a", "#c8e6c9")
);

add("potato", "Potato and cut potato", "food-biology", ["potato", "starch", "potato battery", "tuber", "vegetable"], [180, 130],
  `<defs>${rg("potato-g", [[0, "#e2b679"], [0.6, "#bf8848"], [1, "#8a5a2b"]], 0.38, 0.35, 0.75)}${rg("potato-f", [[0, "#fff6cf"], [1, "#f2dc8c"]], 0.45, 0.4, 0.6)}</defs>` +
  shadow(94, 120, 82, 6) +
  `<path d="M20 70 Q16 38 56 32 Q80 26 104 36 Q134 42 134 70 Q136 98 104 104 Q80 110 52 104 Q20 100 20 70 Z" fill="url(#potato-g)" ${S}/>` +
  `<path d="M34 60 Q40 44 58 40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>` +
  [[48, 56], [86, 44], [110, 64], [64, 86], [40, 84], [96, 92]].map(([x, y]) => `<path d="M${x - 4} ${y} Q${x} ${y + 3} ${x + 4} ${y}" fill="none" stroke="#6d4128" stroke-width="1.8" stroke-linecap="round"/>`).join("") +
  [[70, 52], [98, 82], [30, 72], [120, 50], [80, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#7a4a22" opacity=".7"/>`).join("") +
  `<ellipse cx="130" cy="96" rx="40" ry="25" transform="rotate(-6 130 96)" fill="#a26a35" ${S}/>` +
  `<ellipse cx="130" cy="95" rx="34.5" ry="20" transform="rotate(-6 130 95)" fill="url(#potato-f)"/>` +
  `<ellipse cx="130" cy="95" rx="27" ry="14.5" transform="rotate(-6 130 95)" fill="none" stroke="#e2c46b" stroke-width="1.6"/>` +
  `<path d="M108 90 Q116 80 130 79" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`
);

add("microscope", "Compound microscope", "food-biology", ["microscope", "lens", "magnify", "cells", "slide"], [150, 200],
  `<defs>${lg("microscope-g", [[0, "#4caf6e"], [0.5, "#2e7d4a"], [1, "#163d24"]], 0, 0, 1, 0)}${lg("microscope-m", [[0, "#8d9ea8"], [0.35, "#f1f6f8"], [0.7, "#b7c6cf"], [1, "#7d8e98"]], 0, 0, 1, 0)}</defs>` +
  shadow(75, 190, 60, 6) +
  `<path d="M98 168 L98 114 Q100 72 78 48 L92 38 Q118 72 114 114 L114 168 Z" fill="url(#microscope-g)" ${S}/>` +
  `<path d="M18 186 Q18 168 36 166 L114 166 Q132 168 132 186 Z" fill="url(#microscope-g)" ${S}/>` +
  `<path d="M30 172 Q34 169 44 169 L110 169" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".35"/>` +
  `<rect x="58" y="152" width="24" height="14" rx="3" fill="url(#microscope-m)" ${S}/><ellipse cx="70" cy="152" rx="9" ry="2.8" fill="#fff3a8" ${T}/>` +
  `<path d="M64 147 L62 140 M70 146 L70 138 M76 147 L78 140" stroke="#f5c431" stroke-width="2" stroke-linecap="round"/>` +
  `<rect x="92" y="120" width="12" height="12" fill="#256b3e" ${T}/>` +
  `<rect x="26" y="122" width="76" height="9" rx="2" fill="#2a2f31" ${S}/>` +
  `<rect x="40" y="116" width="50" height="6" rx="1" fill="#d7eef5" ${T}/><ellipse cx="65" cy="119" rx="6" ry="1.8" fill="#e57373"/>` +
  `<path d="M34 120 L48 118 M96 120 L84 118" stroke="#b7c6cf" stroke-width="3" stroke-linecap="round"/>` +
  `<g transform="rotate(22 56 92)"><rect x="52" y="92" width="8" height="16" rx="2" fill="url(#microscope-m)" ${S}/></g>` +
  `<g transform="rotate(-22 76 92)"><rect x="72" y="92" width="8" height="14" rx="2" fill="url(#microscope-m)" ${S}/></g>` +
  `<rect x="61" y="92" width="10" height="20" rx="2" fill="url(#microscope-m)" ${S}/><rect x="61" y="100" width="10" height="3" fill="#c6362c"/>` +
  `<path d="M50 82 L90 82 L86 93 L54 93 Z" fill="url(#microscope-m)" ${S}/>` +
  `<rect x="54" y="40" width="28" height="44" rx="3" fill="url(#microscope-g)" ${S}/><rect x="58" y="44" width="5" height="34" rx="2.5" fill="#fff" opacity=".35"/>` +
  `<rect x="59" y="16" width="18" height="26" rx="3" fill="url(#microscope-m)" ${S}/>` +
  `<rect x="56" y="9" width="24" height="9" rx="3" fill="#2a2f31" ${S}/>` +
  `<circle cx="106" cy="142" r="11" fill="url(#microscope-m)" ${S}/><circle cx="106" cy="142" r="5" fill="#2a2f31" ${T}/>` +
  `<path d="M100 134 L102 136 M112 134 L110 136 M98 146 L101 145 M114 146 L111 145" stroke="#5c6a60" stroke-width="1.4" stroke-linecap="round"/>`
);

add("cell", "Plant cell diagram", "food-biology", ["cell", "plant cell", "nucleus", "chloroplast", "vacuole", "organelles"], [220, 170],
  `<rect x="8" y="8" width="204" height="154" rx="22" fill="#7cb342" ${S}/>` +
  `<path d="M16 40 Q18 16 44 14" fill="none" stroke="#c5e1a5" stroke-width="3" stroke-linecap="round"/>` +
  `<rect x="16" y="16" width="188" height="138" rx="16" fill="#f0f8dc" stroke="#558b2f" stroke-width="2"/>` +
  `<path d="M96 46 Q150 30 182 52 Q200 80 180 112 Q150 136 110 126 Q84 116 86 86 Q86 58 96 46 Z" fill="#bfe6f5" stroke="#3d9ad6" stroke-width="2"/>` +
  `<path d="M104 58 Q120 44 146 44" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>` +
  `<path d="M30 92 Q50 104 76 90" fill="none" stroke="#9575cd" stroke-width="2.5" stroke-linecap="round"/><path d="M28 100 Q52 114 82 98" fill="none" stroke="#9575cd" stroke-width="2.5" stroke-linecap="round"/>` +
  `<circle cx="52" cy="58" r="22" fill="#cdb9ec" ${S}/><circle cx="57" cy="62" r="8" fill="#7e57c2" ${T}/><circle cx="46" cy="50" r="4" fill="#fff" opacity=".5"/>` +
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4 + 0.3; return `<circle cx="${r(52 + 22 * Math.cos(a))}" cy="${r(58 + 22 * Math.sin(a))}" r="1.6" fill="#f0f8dc"/>`; }).join("") +
  `<path d="M24 118 Q36 110 48 118 M22 125 Q36 116 50 125 M24 132 Q36 124 48 132" fill="none" stroke="#f5a623" stroke-width="2.6" stroke-linecap="round"/>` +
  [[66, 134, 10], [110, 26, 0], [160, 142, 0], [190, 130, -60], [30, 146, 0]].map(([x, y, a]) =>
    `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="0" cy="0" rx="12" ry="6.5" fill="#43a047" ${T}/><path d="M-6 -2.5 L-6 2.5 M-2 -3 L-2 3 M2 -3 L2 3 M6 -2.5 L6 2.5" stroke="#1b5e20" stroke-width="1.6"/><ellipse cx="-3" cy="-3" rx="5" ry="1.4" fill="#fff" opacity=".4"/></g>`).join("") +
  [[82, 28, 15], [112, 146, 0], [80, 114, -35]].map(([x, y, a]) =>
    `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-11" y="-5.5" width="22" height="11" rx="5.5" fill="#ff8a65" ${T}/><path d="M-7 0 L-5 -3 L-3 3 L-1 -3 L1 3 L3 -3 L5 3 L7 0" fill="none" stroke="#bf360c" stroke-width="1.2" stroke-linejoin="round"/></g>`).join("") +
  [[40, 86], [70, 100], [90, 134], [136, 136], [178, 34], [196, 60], [24, 64], [140, 26], [196, 100], [60, 120], [94, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#5c6a60"/>`).join("")
);

/* ======================= LAB TOOLS ======================= */

function seg7(x, y, s, digit, on = "#1b5e20") {
  const m = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" }[digit];
  const t = s * 0.22, segs = { a: [x, y, s, t], g: [x, y + s - t / 2, s, t], d: [x, y + 2 * s - t, s, t], f: [x, y, t, s], b: [x + s - t, y, t, s], e: [x, y + s, t, s], c: [x + s - t, y + s, t, s] };
  return Object.entries(segs).map(([k, [a, b, w, h]]) => `<rect x="${r(a)}" y="${r(b)}" width="${r(w)}" height="${r(h)}" rx="${r(t / 2)}" fill="${on}" opacity="${m.includes(k) ? 0.9 : 0.12}"/>`).join("");
}

add("magnifying-glass", "Magnifying glass", "lab-tools", ["magnifying glass", "magnify", "observe", "lens", "hand lens"], [170, 170],
  `<defs>${lg("magnifying-glass-h", [[0, "#c98a4b"], [0.5, "#e2ad74"], [1, "#8f5a2a"]], 0, 0, 1, 0)}</defs>` +
  shadow(96, 160, 60, 6) +
  `<g transform="translate(104 104) rotate(-45)"><rect x="-10" y="4" width="20" height="62" rx="9" fill="url(#magnifying-glass-h)" ${S}/><rect x="-6" y="12" width="4" height="46" rx="2" fill="#fff" opacity=".35"/><rect x="-11" y="-4" width="22" height="16" rx="3" fill="#2e7d4a" ${S}/></g>` +
  `<circle cx="66" cy="66" r="50" fill="#d6f0fa" opacity=".5"/>` +
  `<circle cx="66" cy="66" r="50" fill="none" stroke="${K}" stroke-width="15"/><circle cx="66" cy="66" r="50" fill="none" stroke="#43a267" stroke-width="10"/>` +
  `<path d="M26 50 A44 44 0 0 1 56 22" fill="none" stroke="#9fdab4" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M38 66 A28 28 0 0 1 60 38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>` +
  `<path d="M82 96 A30 30 0 0 0 96 82" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`
);

add("lab-notebook", "Open lab notebook", "lab-tools", ["lab notebook", "journal", "notes", "data", "observations"], [200, 160],
  shadow(100, 152, 90, 5) +
  `<rect x="8" y="14" width="184" height="134" rx="8" fill="#2e7d4a" ${S}/>` +
  `<rect x="16" y="22" width="82" height="120" rx="3" fill="#e9eee9" ${T}/><rect x="102" y="22" width="82" height="120" rx="3" fill="#e9eee9" ${T}/>` +
  `<rect x="16" y="19" width="82" height="120" rx="3" fill="#fff" ${T}/><rect x="102" y="19" width="82" height="120" rx="3" fill="#fffdf6" ${T}/>` +
  segs(Array.from({ length: 9 }, (_, i) => [18, 36 + i * 11, 96, 36 + i * 11]), `stroke="#a9cbe8" stroke-width="1"`) +
  `<line x1="28" y1="21" x2="28" y2="137" stroke="#e57373" stroke-width="1.2"/>` +
  [[34, 82, 0], [34, 70, 1], [34, 88, 2], [34, 60, 3]].map(([x, x2, i]) => `<line x1="${x}" y1="${33 + i * 11}" x2="${x2}" y2="${33 + i * 11}" stroke="#5c6a60" stroke-width="2" stroke-linecap="round" stroke-dasharray="${8 + i} 3"/>`).join("") +
  `<path d="M48 88 L48 100 L38 122 Q37 126 41 126 L67 126 Q71 126 70 122 L60 100 L60 88" fill="#cfe6d6" stroke="#5c6a60" stroke-width="1.8" stroke-linejoin="round"/><line x1="45" y1="88" x2="63" y2="88" stroke="#5c6a60" stroke-width="1.8"/><path d="M41 116 L67 116 L69 123 L39 123 Z" fill="#7fc79a"/>` +
  segs(Array.from({ length: 9 }, (_, i) => [110 + i * 9, 28, 110 + i * 9, 132]).concat(Array.from({ length: 12 }, (_, i) => [106, 30 + i * 9, 180, 30 + i * 9])), `stroke="#cfe6d6" stroke-width="1"`) +
  `<rect x="120" y="96" width="12" height="30" fill="#2f6fc4" ${T}/><rect x="138" y="78" width="12" height="48" fill="#43a267" ${T}/><rect x="156" y="58" width="12" height="68" fill="#f5c431" ${T}/>` +
  `<polyline points="112,34 112,126 178,126" fill="none" ${T}/><polyline points="122,90 144,70 166,48" fill="none" stroke="#c6362c" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 3"/>` +
  `<path d="${Array.from({ length: 9 }, (_, i) => `M94 ${28 + i * 13}a6 3 0 1 0 12 0a6 3 0 1 0 -12 0`).join("")}" fill="none" stroke="${K}" stroke-width="3.6"/>` +
  `<path d="${Array.from({ length: 9 }, (_, i) => `M94 ${28 + i * 13}a6 3 0 1 0 12 0a6 3 0 1 0 -12 0`).join("")}" fill="none" stroke="#c9d5db" stroke-width="1.6"/>` +
  `<polygon points="172,10 180,10 180,40 176,35 172,40" fill="#c6362c" ${T}/>`
);

add("stopwatch", "Stopwatch", "lab-tools", ["stopwatch", "time", "timer", "seconds", "measure"], [150, 180],
  `<defs>${lg("stopwatch-g", [[0, "#4caf6e"], [1, "#1f5c36"]], 0, 0, 1, 1)}${lg("stopwatch-m", [[0, "#8d9ea8"], [0.4, "#f1f6f8"], [1, "#8d9ea8"]], 0, 0, 1, 0)}</defs>` +
  shadow(75, 172, 50, 5) +
  `<rect x="105" y="36" width="16" height="10" rx="3" transform="rotate(42 113 41)" fill="url(#stopwatch-m)" ${S}/>` +
  `<rect x="68" y="20" width="14" height="22" rx="2" fill="url(#stopwatch-m)" ${S}/>` +
  `<rect x="58" y="10" width="34" height="12" rx="5" fill="#c6362c" ${S}/><rect x="62" y="12" width="14" height="3" rx="1.5" fill="#fff" opacity=".45"/>` +
  `<circle cx="75" cy="104" r="62" fill="url(#stopwatch-g)" ${S}/>` +
  `<path d="M24 86 A54 54 0 0 1 60 50" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>` +
  `<circle cx="75" cy="104" r="49" fill="#fffdf6" ${S}/>` +
  `<path d="M75 104 L75 58 A46 46 0 0 1 112.7 77.6 Z" fill="#c6362c" opacity=".14"/>` +
  ticksCircle(75, 104, 46, 60, 5) +
  `<circle cx="75" cy="128" r="11" fill="#e6f2e9" ${T}/>` + ticksCircle(75, 128, 11, 12, 3, 4, 2.5) + `<line x1="75" y1="128" x2="80" y2="121" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>` +
  `<line x1="68" y1="110" x2="108" y2="79" stroke="${K}" stroke-width="5" stroke-linecap="round"/><line x1="68" y1="110" x2="108" y2="79" stroke="#c6362c" stroke-width="2.6" stroke-linecap="round"/>` +
  `<circle cx="75" cy="104" r="5" fill="${K}"/><circle cx="75" cy="104" r="2" fill="#c6362c"/>` +
  `<path d="M38 96 A38 38 0 0 1 58 70" fill="none" stroke="#e6f2e9" stroke-width="3" stroke-linecap="round"/>`
);

add("ruler", "Ruler", "lab-tools", ["ruler", "measure", "length", "centimeters", "inches"], [230, 70],
  `<defs>${lg("ruler-g", [[0, "#ffe27a"], [0.6, "#f5c431"], [1, "#dba514"]])}</defs>` +
  shadow(116, 62, 106, 4) +
  `<rect x="8" y="14" width="214" height="42" rx="5" fill="url(#ruler-g)" ${S}/>` +
  segs(Array.from({ length: 49 }, (_, i) => i).filter((i) => i % 5 === 0).map((i) => [16 + i * 4, 15.5, 16 + i * 4, 15.5 + (i % 10 === 0 ? 16 : 11)]), `stroke="${K}" stroke-width="1.6"`) +
  segs(Array.from({ length: 49 }, (_, i) => i).filter((i) => i % 5 !== 0).map((i) => [16 + i * 4, 15.5, 16 + i * 4, 21.5]), `stroke="${K}" stroke-width="1"`) +
  segs(Array.from({ length: 20 }, (_, i) => [16 + i * 10, 54.5 - (i % 2 === 0 ? 8 : 5), 16 + i * 10, 54.5]), `stroke="${K}" stroke-width="1.2"`) +
  `<rect x="12" y="38" width="206" height="4" rx="2" fill="#fff" opacity=".45"/>` +
  `<circle cx="215" cy="34" r="3.5" fill="#fff8e1" ${T}/>`
);

add("kitchen-scale", "Digital kitchen scale", "lab-tools", ["scale", "mass", "weigh", "grams", "balance"], [180, 160],
  `<defs>${lg("kitchen-scale-b", [[0, "#ffffff"], [1, "#cfd8dc"]])}${lg("kitchen-scale-m", [[0, "#8d9ea8"], [0.4, "#f1f6f8"], [1, "#8d9ea8"]], 0, 0, 1, 0)}</defs>` +
  shadow(90, 152, 80, 6) +
  `<path d="M18 146 L28 96 Q30 88 38 88 L142 88 Q150 88 152 96 L162 146 Q162 150 156 150 L24 150 Q18 150 18 146 Z" fill="url(#kitchen-scale-b)" ${S}/>` +
  `<rect x="56" y="102" width="68" height="28" rx="5" fill="#2a2f31" ${S}/><rect x="61" y="107" width="58" height="18" rx="2" fill="#a5d6a7"/>` +
  seg7(70, 109.5, 7, 2) + seg7(84, 109.5, 7, 5) + seg7(98, 109.5, 7, 0) +
  `<circle cx="42" cy="134" r="5.5" fill="#43a267" ${T}/><circle cx="138" cy="134" r="5.5" fill="#c6362c" ${T}/>` +
  `<rect x="20" y="76" width="140" height="12" rx="6" fill="url(#kitchen-scale-m)" ${S}/>` +
  `<ellipse cx="90" cy="50" rx="44" ry="8" fill="#1f4f92" ${S}/>` +
  `<circle cx="74" cy="46" r="11" fill="#f39c33" ${S}/><circle cx="96" cy="43" r="12" fill="#e53935" ${S}/><circle cx="114" cy="48" r="8.5" fill="#7cb342" ${S}/>` +
  `<circle cx="70" cy="42" r="3" fill="#fff" opacity=".55"/><circle cx="92" cy="38" r="3.2" fill="#fff" opacity=".55"/><circle cx="111" cy="45" r="2.4" fill="#fff" opacity=".55"/>` +
  `<path d="M46 50 Q90 60 134 50 Q130 76 90 76 Q50 76 46 50 Z" fill="#2f6fc4" ${S}/>` +
  `<path d="M56 60 Q62 70 76 72" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>`
);

add("safety-goggles", "Safety goggles", "lab-tools", ["safety goggles", "eye protection", "lab safety", "goggles"], [200, 120],
  `<path d="M20 50 Q100 2 180 50" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M20 50 Q100 2 180 50" fill="none" stroke="#2f6fc4" stroke-width="9" stroke-linecap="round"/>` +
  `<path d="M40 38 Q100 12 160 38" fill="none" stroke="#5a95e0" stroke-width="2" stroke-linecap="round"/>` +
  `<rect x="4" y="48" width="18" height="26" rx="5" fill="#2f6fc4" ${S}/><rect x="178" y="48" width="18" height="26" rx="5" fill="#2f6fc4" ${S}/>` +
  `<path d="M30 36 Q100 18 170 36 Q186 40 184 60 Q182 88 160 92 Q130 96 112 80 Q100 72 88 80 Q70 96 40 92 Q18 88 16 60 Q14 40 30 36 Z" fill="#2e7d4a" ${S}/>` +
  `<path d="M34 44 Q100 28 166 44 Q176 47 175 60 Q173 80 158 83 Q132 86 116 72 Q100 62 84 72 Q68 86 42 83 Q27 80 25 60 Q24 47 34 44 Z" fill="#cdeefc" opacity=".92" ${T}/>` +
  `<polygon points="44,48 58,45 38,80 30,74" fill="#fff" opacity=".7"/><polygon points="64,42 70,41 50,82 45,81" fill="#fff" opacity=".5"/>` +
  `<polygon points="128,38 142,40 124,76 116,70" fill="#fff" opacity=".6"/><polygon points="150,42 155,43 140,80 135,80" fill="#fff" opacity=".45"/>` +
  [[56, 32], [76, 28], [124, 28], [144, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#163d24"/>`).join("") +
  `<path d="M36 40 Q100 22 164 40" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".35"/>`
);

add("pencil", "Pencil", "lab-tools", ["pencil", "write", "record", "notes", "draw"], [220, 80],
  `<g transform="rotate(-10 110 40)">` +
  shadow(112, 60, 96, 4) +
  `<rect x="14" y="28" width="22" height="24" rx="7" fill="#f48fb1" ${S}/><rect x="18" y="31" width="10" height="4" rx="2" fill="#fff" opacity=".5"/>` +
  `<path d="M168 28 Q163 34 168 40 Q163 46 168 52 L198 40 Z" fill="#f3d29a" ${S}/>` +
  `<polygon points="189,36.4 206,40 189,43.6" fill="#3a463f" ${S}/>` +
  `<rect x="44" y="28" width="124" height="24" fill="#f5c431"/><rect x="44" y="28" width="124" height="7" fill="#ffe27a"/><rect x="44" y="45" width="124" height="7" fill="#dba514"/>` +
  `<line x1="44" y1="35" x2="168" y2="35" stroke="#c99a10" stroke-width="1"/><line x1="44" y1="45" x2="168" y2="45" stroke="#c99a10" stroke-width="1"/>` +
  `<rect x="44" y="28" width="124" height="24" fill="none" ${S}/>` +
  `<rect x="32" y="27" width="16" height="26" rx="2" fill="url(#pencil-m)" ${S}/>` +
  `<line x1="37" y1="28" x2="37" y2="52" stroke="#7d8e98" stroke-width="1.4"/><line x1="43" y1="28" x2="43" y2="52" stroke="#7d8e98" stroke-width="1.4"/>` +
  `<rect x="54" y="30" width="80" height="3" rx="1.5" fill="#fff" opacity=".55"/>` +
  `</g><defs>${lg("pencil-m", [[0, "#f1f6f8"], [1, "#8d9ea8"]])}</defs>`
);

add("measuring-cup", "Glass measuring cup", "lab-tools", ["measuring cup", "volume", "liquid", "milliliters", "measure"], [180, 160],
  `<defs>${lg("measuring-cup-w", [[0, "#8fd3f0", 0.85], [1, "#3d9ad6", 0.9]])}</defs>` +
  shadow(84, 152, 62, 5) +
  `<path d="M134 48 Q174 46 170 88 Q166 128 128 126 L129 112 Q154 112 156 88 Q158 62 133 62 Z" fill="#dff1f7" ${S}/>` +
  `<path d="M26 30 L136 30 L128 144 Q82 150 36 144 Z" fill="#eef8fb" opacity=".75"/>` +
  `<path d="M30 76 L132.8 76 L128 144 Q82 150 36 144 Z" fill="url(#measuring-cup-w)"/>` +
  `<ellipse cx="81.4" cy="76" rx="51.4" ry="5" fill="#c9eefb" ${T}/>` +
  [[50, 1], [65, 0], [80, 1], [95, 0], [110, 1], [124, 0]].map(([y, big]) => `<line x1="${40 + (y - 30) * 0.08}" y1="${y}" x2="${(big ? 62 : 52) + (y - 30) * 0.08}" y2="${y}" stroke="#c6362c" stroke-width="2.4" stroke-linecap="round"/>`).join("") +
  `<path d="M28 27 Q16 22 8 25 Q14 32 27 38" fill="#eef8fb" ${S}/>` +
  `<path d="M26 30 L136 30 L128 144 Q82 150 36 144 Z" fill="none" ${S}/>` +
  `<ellipse cx="81" cy="30" rx="55" ry="5" fill="none" ${S}/>` +
  `<path d="M118 40 L113 134" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M106 40 L103 80" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>`
);

add("clipboard-data", "Clipboard with data table", "lab-tools", ["clipboard", "data table", "results", "chart", "record data"], [150, 190],
  `<defs>${lg("clipboard-data-w", [[0, "#d69c5e"], [1, "#a86f38"]], 0, 0, 1, 1)}${lg("clipboard-data-m", [[0, "#8d9ea8"], [0.4, "#f1f6f8"], [1, "#8d9ea8"]], 0, 0, 1, 0)}</defs>` +
  shadow(75, 184, 58, 5) +
  `<rect x="14" y="20" width="122" height="164" rx="10" fill="url(#clipboard-data-w)" ${S}/>` +
  `<rect x="29" y="41" width="98" height="138" rx="3" fill="#000" opacity=".12"/>` +
  `<rect x="26" y="38" width="98" height="138" rx="3" fill="#fff" ${T}/>` +
  `<rect x="34" y="46" width="82" height="10" fill="#cfe6d6"/>` +
  [46, 56, 68, 80, 92, 104].map((y) => `<line x1="34" y1="${y}" x2="116" y2="${y}" stroke="#9db4a6" stroke-width="1"/>`).join("") +
  [34, 58, 87, 116].map((x) => `<line x1="${x}" y1="46" x2="${x}" y2="104" stroke="#9db4a6" stroke-width="1"/>`).join("") +
  [62, 74, 86, 98].map((y, i) => `<path d="M40 ${y - 1} L44 ${y + 2} L51 ${y - 4}" fill="none" stroke="#2e7d4a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="63" y1="${y}" x2="${76 + (i % 2) * 5}" y2="${y}" stroke="#5c6a60" stroke-width="2" stroke-linecap="round"/><line x1="92" y1="${y}" x2="${104 + ((i + 1) % 2) * 6}" y2="${y}" stroke="#5c6a60" stroke-width="2" stroke-linecap="round"/>`).join("") +
  `<line x1="40" y1="51" x2="52" y2="51" stroke="#2e7d4a" stroke-width="2" stroke-linecap="round"/><line x1="63" y1="51" x2="80" y2="51" stroke="#2e7d4a" stroke-width="2" stroke-linecap="round"/><line x1="92" y1="51" x2="108" y2="51" stroke="#2e7d4a" stroke-width="2" stroke-linecap="round"/>` +
  `<polyline points="36,116 36,166 116,166" fill="none" ${T}/>` +
  `<rect x="44" y="146" width="12" height="20" fill="#2f6fc4" ${T}/><rect x="62" y="134" width="12" height="32" fill="#43a267" ${T}/><rect x="80" y="124" width="12" height="42" fill="#f5c431" ${T}/><rect x="98" y="138" width="12" height="28" fill="#c6362c" ${T}/>` +
  `<path d="M50 12 L100 12 Q104 12 104 16 L104 32 Q104 36 100 36 L50 36 Q46 36 46 32 L46 16 Q46 12 50 12 Z" fill="url(#clipboard-data-m)" ${S}/>` +
  `<ellipse cx="75" cy="19" rx="9" ry="3.5" fill="#a86f38" ${T}/><circle cx="54" cy="30" r="2" fill="#7d8e98"/><circle cx="96" cy="30" r="2" fill="#7d8e98"/>`
);

/* ======================= EXTRAS ======================= */

add("thermometer-digital", "Digital probe thermometer", "lab-tools", ["thermometer", "digital", "temperature", "probe", "degrees"], [100, 200],
  `<defs>${lg("thermometer-digital-b", [[0, "#5a95e0"], [0.45, "#2f6fc4"], [1, "#1f4f92"]], 0, 0, 1, 0)}${lg("thermometer-digital-m", [[0, "#8d9ea8"], [0.4, "#f1f6f8"], [1, "#8d9ea8"]], 0, 0, 1, 0)}</defs>` +
  shadow(50, 192, 30, 4) +
  `<path d="M46 92 L54 92 L53 178 Q50 188 47 178 Z" fill="url(#thermometer-digital-m)" ${S}/>` +
  `<rect x="40" y="86" width="20" height="10" rx="3" fill="#2a2f31" ${S}/>` +
  `<rect x="22" y="10" width="56" height="80" rx="18" fill="url(#thermometer-digital-b)" ${S}/>` +
  `<rect x="28" y="18" width="6" height="56" rx="3" fill="#fff" opacity=".3"/>` +
  `<rect x="30" y="24" width="40" height="24" rx="4" fill="#2a2f31" ${T}/><rect x="33" y="27" width="34" height="18" rx="2" fill="#a5d6a7"/>` +
  seg7(38, 29.5, 6.5, 7) + seg7(49, 29.5, 6.5, 2) + `<circle cx="61.5" cy="31" r="1.6" fill="none" stroke="#1b5e20" stroke-width="1.2"/>` +
  `<circle cx="50" cy="66" r="8" fill="#f5c431" ${S}/><circle cx="47.5" cy="63.5" r="2.4" fill="#fff" opacity=".6"/>`
);

add("test-strips", "Test strips with color pads", "lab-tools", ["test strips", "pH", "water testing", "indicator", "chemistry"], [180, 150],
  shadow(90, 142, 56, 5) +
  [[-24, ["#f57c00", "#fdd835", "#8bc34a", "#26a69a"]], [24, ["#ab47bc", "#5c6bc0", "#29b6f6", "#9ccc65"]], [0, ["#ef5350", "#ffca28", "#66bb6a", "#42a5f5"]]].map(([a, cols]) =>
    `<g transform="rotate(${a} 90 138)"><rect x="80" y="14" width="20" height="124" rx="3" fill="#ffffff" ${S}/><rect x="83" y="96" width="4" height="38" rx="2" fill="#e3ecef"/>` +
    cols.map((c, k) => `<rect x="83" y="${20 + k * 17}" width="14" height="13" rx="2" fill="${c}" ${T}/><rect x="85" y="${22 + k * 17}" width="4" height="3" rx="1" fill="#fff" opacity=".5"/>`).join("") + `</g>`).join("")
);

add("spray-bottle", "Spray bottle (plant mister)", "lab-tools", ["spray bottle", "mist", "water plants", "mister"], [120, 190],
  `<defs>${lg("spray-bottle-b", [[0, "#9fd8f2", 0.9], [0.4, "#d8f1fb", 0.9], [1, "#5aa7d6", 0.9]], 0, 0, 1, 0)}</defs>` +
  shadow(64, 184, 40, 5) +
  [[22, 32, 2.6], [16, 26, 2], [14, 36, 2.2], [8, 22, 1.6], [6, 32, 1.8], [8, 42, 1.6], [18, 44, 1.8], [12, 16, 1.3], [4, 48, 1.3]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#8fd3f0"/>`).join("") +
  `<path d="M34 92 Q34 76 48 72 L80 72 Q94 76 94 92 L96 172 Q96 182 86 182 L42 182 Q32 182 32 172 Z" fill="url(#spray-bottle-b)" ${S}/>` +
  `<path d="M34.5 120 L95 120 L96 172 Q96 182 86 182 L42 182 Q32 182 32 172 Z" fill="#3d9ad6" opacity=".45"/>` +
  `<line x1="66" y1="74" x2="68" y2="176" stroke="#fff" stroke-width="2" opacity=".7"/>` +
  `<rect x="40" y="128" width="48" height="34" rx="5" fill="#fff8e1" ${T}/>` +
  `<path d="M52 152 Q50 136 70 134 Q72 152 52 152 Z" fill="#43a267" ${T}/><path d="M53 151 L66 138" stroke="#2e7d4a" stroke-width="1.4"/>` +
  `<path d="M40 86 L40 168" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>` +
  `<rect x="54" y="60" width="20" height="14" fill="#eef4f7" ${S}/><rect x="49" y="52" width="30" height="10" rx="3" fill="#43a267" ${S}/>` +
  `<path d="M54 52 Q48 70 56 84 L63 81 Q57 68 62 52 Z" fill="#2e7d4a" ${S}/>` +
  `<path d="M42 20 L86 20 Q92 20 92 26 L92 44 Q92 52 84 52 L50 52 Q42 52 42 44 Z" fill="#43a267" ${S}/>` +
  `<rect x="27" y="26" width="17" height="12" rx="3" fill="#2e7d4a" ${S}/><rect x="48" y="24" width="30" height="4" rx="2" fill="#fff" opacity=".4"/>`
);

add("measuring-tape", "Measuring tape", "lab-tools", ["tape measure", "measure", "length", "distance"], [190, 150],
  `<defs>${lg("measuring-tape-c", [[0, "#ee6a5f"], [1, "#a82b22"]], 0, 0, 1, 1)}${lg("measuring-tape-m", [[0, "#f1f6f8"], [1, "#8d9ea8"]])}</defs>` +
  shadow(100, 140, 88, 5) +
  `<rect x="80" y="104" width="100" height="22" fill="#f5c431" ${S}/>` +
  segs(Array.from({ length: 19 }, (_, i) => [86 + i * 5, 105.5, 86 + i * 5, 105.5 + (i % 4 === 0 ? 10 : 5)]), `stroke="${K}" stroke-width="1.2"`) +
  `<rect x="84" y="119" width="94" height="3" fill="#fff" opacity=".4"/>` +
  `<rect x="178" y="98" width="7" height="32" rx="1.5" fill="url(#measuring-tape-m)" ${S}/>` +
  `<rect x="38" y="20" width="30" height="14" rx="4" fill="#2a2f31" ${S}/>` +
  `<rect x="14" y="30" width="92" height="98" rx="26" fill="url(#measuring-tape-c)" ${S}/>` +
  `<path d="M22 64 Q24 40 48 36" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".4"/>` +
  `<circle cx="60" cy="79" r="30" fill="#8f241d" ${T}/><circle cx="60" cy="79" r="24" fill="none" stroke="#c6362c" stroke-width="2"/>` +
  `<circle cx="60" cy="79" r="11" fill="url(#measuring-tape-m)" ${S}/><path d="M55 79 L65 79 M60 74 L60 84" stroke="#5c6a60" stroke-width="1.8" stroke-linecap="round"/>` +
  `<rect x="100" y="102" width="9" height="26" rx="2" fill="#2a2f31" ${T}/>`
);

add("trophy-cup", "Trophy cup", "lab-tools", ["trophy", "award", "winner", "first place", "prize"], [150, 170],
  `<defs>${lg("trophy-cup-g", [[0, "#c38d12"], [0.35, "#ffe98a"], [0.6, "#f5c431"], [1, "#b8800b"]], 0, 0, 1, 0)}</defs>` +
  shadow(75, 164, 48, 5) +
  `<path d="M34 34 Q8 34 10 58 Q12 82 46 88" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M34 34 Q8 34 10 58 Q12 82 46 88" fill="none" stroke="#f5c431" stroke-width="5.5" stroke-linecap="round"/>` +
  `<path d="M116 34 Q142 34 140 58 Q138 82 104 88" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M116 34 Q142 34 140 58 Q138 82 104 88" fill="none" stroke="#f5c431" stroke-width="5.5" stroke-linecap="round"/>` +
  `<rect x="36" y="142" width="78" height="20" rx="4" fill="#6d4128" ${S}/><rect x="56" y="147" width="38" height="10" rx="2" fill="url(#trophy-cup-g)" ${T}/>` +
  `<path d="M66 106 L84 106 L80 126 L94 142 L56 142 L70 126 Z" fill="url(#trophy-cup-g)" ${S}/>` +
  `<path d="M30 22 L120 22 Q120 92 75 110 Q30 92 30 22 Z" fill="url(#trophy-cup-g)" ${S}/>` +
  `<rect x="25" y="14" width="100" height="11" rx="4" fill="url(#trophy-cup-g)" ${S}/>` +
  `<polygon points="75,42 79.7,52.5 91,53.5 82.5,61 85,72.5 75,66.5 65,72.5 67.5,61 59,53.5 70.3,52.5" fill="#fff4c4" ${T}/>` +
  `<path d="M42 32 Q42 70 62 94" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>` +
  sparkle(132, 16, 7) + sparkle(16, 112, 5)
);

add("ribbon-award", "Award ribbon rosette", "lab-tools", ["ribbon", "award", "blue ribbon", "first place", "prize"], [130, 190],
  `<polygon points="50,96 70,106 58,182 46,168 32,178" fill="#2f6fc4" ${S}/><polygon points="80,96 60,106 72,182 84,168 98,178" fill="#1f4f92" ${S}/>` +
  `<line x1="56" y1="112" x2="46" y2="164" stroke="#5a95e0" stroke-width="2.5" opacity=".7"/><line x1="74" y1="112" x2="84" y2="164" stroke="#2f6fc4" stroke-width="2.5" opacity=".7"/>` +
  Array.from({ length: 18 }, (_, i) => { const a = (i * Math.PI) / 9; return `<circle cx="${r(65 + 38 * Math.cos(a))}" cy="${r(66 + 38 * Math.sin(a))}" r="11" fill="${K}"/>`; }).join("") +
  Array.from({ length: 18 }, (_, i) => { const a = (i * Math.PI) / 9; return `<circle cx="${r(65 + 38 * Math.cos(a))}" cy="${r(66 + 38 * Math.sin(a))}" r="8.6" fill="#2f6fc4"/>`; }).join("") +
  `<circle cx="65" cy="66" r="40" fill="#2f6fc4"/>` +
  `<circle cx="65" cy="66" r="32" fill="#5a95e0" ${S}/>` +
  segs(Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; return [65 + 21 * Math.cos(a), 66 + 21 * Math.sin(a), 65 + 31 * Math.cos(a), 66 + 31 * Math.sin(a)]; }), `stroke="#2f6fc4" stroke-width="1.6"`) +
  `<circle cx="65" cy="66" r="20" fill="#f5c431" ${S}/><circle cx="65" cy="66" r="14" fill="none" stroke="#dba514" stroke-width="2"/>` +
  `<polygon points="65,56 68,62.5 75,63 69.8,67.6 71.4,74.5 65,71 58.6,74.5 60.2,67.6 55,63 62,62.5" fill="#fff8e1" ${T}/>` +
  `<path d="M38 52 Q44 36 60 32" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>`
);

add("graph-line-chart", "Line graph on graph paper", "lab-tools", ["graph", "line graph", "data", "results", "chart"], [190, 150],
  shadow(96, 144, 84, 4) +
  `<rect x="10" y="10" width="170" height="130" rx="6" fill="#ffffff" ${S}/>` +
  segs(Array.from({ length: 16 }, (_, i) => [18 + i * 10, 16, 18 + i * 10, 134]).concat(Array.from({ length: 12 }, (_, i) => [14, 20 + i * 10, 176, 20 + i * 10])), `stroke="#cfe6d6" stroke-width="1"`) +
  `<polyline points="28,18 28,124 172,124" fill="none" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>` +
  arrow(28, 15, -90, 8, K) + arrow(175, 124, 0, 8, K) +
  segs([48, 68, 88, 108, 128, 148].map((x) => [x, 124, x, 128]).concat([104, 84, 64, 44].map((y) => [24, y, 28, y])), `stroke="${K}" stroke-width="1.6"`) +
  [["#43a267", [[36, 116], [56, 112], [76, 104], [96, 100], [116, 92], [136, 88], [156, 80]]], ["#2f6fc4", [[36, 112], [56, 100], [76, 90], [96, 74], [116, 64], [136, 48], [156, 36]]]].map(([c, pts]) =>
    `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` +
    pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff" stroke="${c}" stroke-width="2.2"/>`).join("")).join("")
);

const CELL_BLOB = "M30 40 Q60 8 110 14 Q170 10 192 50 Q206 90 186 124 Q160 154 104 150 Q48 152 22 118 Q4 80 30 40 Z";
add("animal-cell", "Animal cell diagram", "food-biology", ["animal cell", "cell", "nucleus", "mitochondria", "organelles"], [210, 160],
  `<path d="${CELL_BLOB}" fill="#ffe6d6" ${S}/>` +
  `<path d="${CELL_BLOB}" transform="translate(105 82) scale(.94) translate(-105 -82)" fill="none" stroke="#f4a988" stroke-width="2"/>` +
  `<path d="M40 44 Q62 22 96 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>` +
  `<path d="M128 60 Q138 70 130 80 Q122 90 132 100 M137 55 Q149 70 141 82 Q133 94 143 106" fill="none" stroke="#9575cd" stroke-width="2.5" stroke-linecap="round"/>` +
  `<circle cx="96" cy="80" r="27" fill="#cdb9ec" ${S}/><circle cx="102" cy="85" r="10" fill="#7e57c2" ${T}/><circle cx="88" cy="70" r="5" fill="#fff" opacity=".5"/>` +
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4 + 0.3; return `<circle cx="${r(96 + 27 * Math.cos(a))}" cy="${r(80 + 27 * Math.sin(a))}" r="1.7" fill="#ffe6d6"/>`; }).join("") +
  `<path d="M150 116 Q164 104 178 116 M150 124 Q164 112 178 124 M153 132 Q164 122 175 132" fill="none" stroke="#f5a623" stroke-width="2.6" stroke-linecap="round"/>` +
  [[52, 60, -20], [62, 120, 15], [150, 38, 10], [170, 84, 70]].map(([x, y, a]) =>
    `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-12" y="-6" width="24" height="12" rx="6" fill="#ff8a65" ${T}/><path d="M-8 0 L-5.5 -3.5 L-3 3.5 L-.5 -3.5 L2 3.5 L4.5 -3.5 L7 0" fill="none" stroke="#bf360c" stroke-width="1.2" stroke-linejoin="round"/></g>`).join("") +
  `<circle cx="38" cy="92" r="6" fill="#ef9a9a" ${T}/><circle cx="122" cy="132" r="5" fill="#ef9a9a" ${T}/><circle cx="118" cy="30" r="6" fill="#bfe6f5" ${T}/>` +
  `<rect x="140" y="64" width="10" height="4" rx="2" fill="#8d6e63" transform="rotate(-30 145 66)"/><rect x="146" y="62" width="4" height="10" rx="2" fill="#8d6e63"/>` +
  [[40, 74], [70, 44], [74, 140], [100, 120], [130, 116], [176, 58], [184, 100], [58, 96], [142, 140], [30, 110], [160, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#5c6a60"/>`).join("")
);

export default ART;
