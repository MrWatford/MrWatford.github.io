// Science Fair Board Studio - illustration library B
// Engineering, ocean, geology, anatomy, animals, aircraft, ecology, physics.
// Original artwork. Each `svg` is INNER markup for viewBox "0 0 vb[0] vb[1]".
// Style: soft flat shading, one dark-ink outline (#263229, 2px), white highlights.

const K = "#263229";
const OL = `stroke="${K}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const G = (s) => `<g ${OL}>${s}</g>`;
const f = (n) => Math.round(n * 10) / 10;
const NS = 'stroke="none"';
const hl = (d, o = 0.45) => `<path d="${d}" fill="#fff" opacity="${o}" ${NS}/>`;
const dk = (d, o = 0.18) => `<path d="${d}" fill="${K}" opacity="${o}" ${NS}/>`;
const sh = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry || f(rx * 0.14)}" fill="${K}" opacity=".15" ${NS}/>`;
const line = (d, c, w = 2, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const tube = (d, c, w, hc) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 4}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>` +
  (hc ? `<path d="${d}" fill="none" stroke="${hc}" stroke-width="${f(w / 3)}" opacity=".8"/>` : "");
const blob = (cs, fill, sw = 4) =>
  cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}" stroke-width="${sw}"/>`).join("") +
  cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${NS}/>`).join("");
const dots = (cs, fill, o = 1) => cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${o}" ${NS}/>`).join("");
const lg = (id, c1, c2, x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
const rg = (id, c1, c2, cx = 0.35, cy = 0.3) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".75"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;
const rad = (a) => (a * Math.PI) / 180;
const arcPt = (cx, cy, r, a) => [f(cx + r * Math.cos(rad(a))), f(cy + r * Math.sin(rad(a)))];
function arcD(cx, cy, r, a0, a1) {
  const p = arcPt(cx, cy, r, a0), q = arcPt(cx, cy, r, a1);
  return `M${p[0]} ${p[1]}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${q[0]} ${q[1]}`;
}
const arcHL = (cx, cy, r, a0, a1, w = 3) => `<path d="${arcD(cx, cy, r, a0, a1)}" fill="none" stroke="#fff" stroke-width="${w}" opacity=".55"/>`;
function arrow(x1, y1, x2, y2, c, w = 8) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const hl2 = Math.min(w * 2.2, L * 0.6), hw = w * 1.5, bx = x2 - ux * hl2, by = y2 - uy * hl2, a = w / 2;
  const pts = [[x1 + nx * a, y1 + ny * a], [bx + nx * a, by + ny * a], [bx + nx * hw, by + ny * hw], [x2, y2], [bx - nx * hw, by - ny * hw], [bx - nx * a, by - ny * a], [x1 - nx * a, y1 - ny * a]];
  return `<polygon points="${pts.map((p) => f(p[0]) + "," + f(p[1])).join(" ")}" fill="${c}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`;
}
function head(x, y, ang, s, c) {
  const ux = Math.cos(rad(ang)), uy = Math.sin(rad(ang)), nx = -uy, ny = ux, bx = x - ux * s, by = y - uy * s;
  return `<polygon points="${f(x)},${f(y)} ${f(bx + nx * s * 0.65)},${f(by + ny * s * 0.65)} ${f(bx - nx * s * 0.65)},${f(by - ny * s * 0.65)}" fill="${c}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`;
}
function panel(id, w, h, s1, s2, inner, defs = "") {
  const r = `x="3" y="3" width="${w - 6}" height="${h - 6}" rx="16"`;
  return `<defs><clipPath id="${id}-c"><rect ${r}/></clipPath>${lg(id + "-sky", s1, s2)}${defs}</defs><rect ${r} fill="url(#${id}-sky)"/><g clip-path="url(#${id}-c)">${inner}</g><rect ${r} fill="none" stroke="${K}" stroke-width="2.5"/>`;
}
const pts = (a) => a.map((p) => f(p[0]) + "," + f(p[1])).join(" ");

const A = [];
const add = (id, name, cat, tags, vb, svg) => A.push({ id, name, cat, tags, vb, svg });

/* ============================ ENGINEERING ============================ */

function gearPath(cx, cy, pr, n, ph, th = 9) {
  const P = 360 / n, ro = pr + th / 2, rr = pr - th / 2;
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = ph + i * P;
    [[a - 0.3 * P, rr], [a - 0.15 * P, ro], [a + 0.15 * P, ro], [a + 0.3 * P, rr]].forEach(([g, r], j) => {
      d += (i || j ? "L" : "M") + f(cx + r * Math.cos(rad(g))) + " " + f(cy + r * Math.sin(rad(g)));
    });
  }
  return d + "Z";
}
function gear(gid, cx, cy, pr, n, ph, c2, c3) {
  const rr = pr - 4.5, hub = f(pr * 0.3), nh = n > 8 ? 6 : 4, hr = (rr - 6 + pr * 0.3) / 2;
  let holes = "";
  for (let i = 0; i < nh; i++) {
    const [x, y] = arcPt(cx, cy, hr, i * (360 / nh) + ph + 15);
    holes += `<circle cx="${x}" cy="${y}" r="${f(pr * 0.12)}" fill="${c3}" stroke-width="1.6"/>`;
  }
  return `<path d="${gearPath(cx, cy, pr, n, ph)}" fill="url(#${gid})"/><circle cx="${cx}" cy="${cy}" r="${f(rr - 5)}" fill="none" stroke="${c3}" stroke-width="2" opacity=".7"/>${holes}<circle cx="${cx}" cy="${cy}" r="${hub}" fill="${c2}"/><circle cx="${cx}" cy="${cy}" r="${f(pr * 0.11)}" fill="${K}"/>${arcHL(cx, cy, f(rr - 8), 195, 255)}`;
}
add("gears", "Meshing gears", "engineering", ["gears", "machine", "rotation", "teeth", "simple machine"], [200, 160],
  `<defs>${lg("gears-a", "#fde08a", "#d9a514", 1, 1)}${lg("gears-b", "#eef2f4", "#8a979f", 1, 1)}${lg("gears-c", "#86d6a2", "#2e7d4a", 1, 1)}</defs>` +
  G(gear("gears-b", 140, 52.5, 30, 8, 172.5, "#6c7a82", "#5b676e") + gear("gears-c", 133.5, 123.8, 22.5, 6, 240, "#24653b", "#1f5a34") + gear("gears-a", 75, 90, 45, 12, 0, "#c98f12", "#b07d0e")));

{
  const R = "#c6362c";
  let nodes = "";
  [40, 68, 96, 124, 152, 180].forEach((x) => (nodes += `<circle cx="${x}" cy="90" r="3" fill="#e9eef1"/>`));
  [54, 82, 110, 138, 166].forEach((x) => (nodes += `<circle cx="${x}" cy="50" r="3" fill="#e9eef1"/>`));
  add("bridge-truss", "Truss bridge", "engineering", ["bridge", "truss", "triangles", "structure", "load"], [220, 150],
    `<defs>${lg("bridge-truss-w", "#8fcdf0", "#2f6fc4")}</defs>` +
    G(`<path d="M30 112H190V146H30Z" fill="url(#bridge-truss-w)" ${NS}/>` +
      line("M62 124h22M122 132h26M90 140h18", "#fff", 2, 'opacity=".6"') +
      `<path d="M0 100H50Q55 124 59 148H0Z" fill="#9a6a3e"/><path d="M220 100H170Q165 124 161 148H220Z" fill="#9a6a3e"/>` +
      dk("M0 122H54L57 148H0ZM220 122H166L163 148H220Z", 0.18) +
      `<rect x="-2" y="95" width="54" height="8" rx="3" fill="#43a267"/><rect x="168" y="95" width="54" height="8" rx="3" fill="#43a267"/>` +
      `<rect x="32" y="96" width="20" height="16" rx="2" fill="#b8b2a6"/><rect x="168" y="96" width="20" height="16" rx="2" fill="#b8b2a6"/>` +
      `<rect x="12" y="89" width="196" height="8" rx="2" fill="#6c7a82"/>` + hl("M14 90.5H206V92.5H14Z", 0.4) +
      tube("M40 89L54 50L68 89L82 50L96 89L110 50L124 89L138 50L152 89L166 50L180 89", R, 4.5) +
      tube("M82 50V89M110 50V89M138 50V89", R, 2.5) +
      tube("M54 50H166", R, 6, "#f08a80") + tube("M40 89H180", R, 6, "#f08a80") + nodes));
}

{
  let grid = "";
  for (let x = 36; x < 188; x += 12) grid += `M${x} 16V140`;
  for (let y = 28; y < 140; y += 12) grid += `M24 ${y}H190`;
  const W = 'fill="none" stroke="#fff" stroke-width="2.2"';
  add("blueprint-house", "House blueprint", "engineering", ["blueprint", "plan", "design", "architecture", "drawing"], [200, 160],
    `<defs>${lg("blueprint-house-g", "#4a90dc", "#22529a", 1, 1)}${lg("blueprint-house-r", "#6aa6e6", "#1d4a8c", 1, 0)}</defs>` +
    G(sh(106, 148, 86, 5) + `<rect x="22" y="16" width="168" height="124" rx="3" fill="url(#blueprint-house-g)"/>` +
      line(grid, "#fff", 0.8, 'opacity=".18"') +
      `<g ${W}><path d="M60 74H136V122H60Z M50 76L98 40L146 76 M120 56V44H130V64 M88 122V98H106V122 M68 86H84V100H68ZM76 86V100M68 93H84 M112 86H128V100H112ZM120 86V100M112 93H128"/></g>` +
      `<g fill="none" stroke="#fff" stroke-width="1.4"><path d="M60 131H136M60 127V135M136 127V135 M146 74V122M142 74H150M142 122H150"/><path d="M158 116H184V134H158ZM158 122H184M170 122V134" opacity=".8"/><path d="M34 26H62M34 32H54" opacity=".7"/></g>` +
      `<rect x="10" y="12" width="20" height="132" rx="10" fill="url(#blueprint-house-r)"/>` + hl("M14 20H17V136H14Z", 0.4) +
      `<g transform="translate(110 150) rotate(-24)"><rect x="0" y="-5" width="54" height="10" fill="#f5c431"/>${hl("M1 -4H53V-1.5H1Z", 0.45)}<rect x="-9" y="-5" width="9" height="10" fill="#b8c2c8"/><rect x="-17" y="-5" width="8" height="10" rx="2" fill="#ee8f9b"/><path d="M54 -5L70 0L54 5Z" fill="#f0c890"/><path d="M65 -1.6L70 0L65 1.6Z" fill="${K}"/></g>`));
}

add("pulley", "Pulley lifting a weight", "engineering", ["pulley", "simple machine", "rope", "lift", "force"], [160, 190],
  `<defs>${rg("pulley-w", "#f4f7f8", "#8a979f")}${lg("pulley-m", "#8b98a0", "#3f4a50", 1, 1)}</defs>` +
  G(sh(54, 183, 28, 4) + `<rect x="16" y="4" width="128" height="14" rx="3" fill="#c98a4b"/>` + line("M24 10H58M98 13H134", "#a86f38", 1.6) + hl("M18 5.5H142V8H18Z", 0.35) +
    `<circle cx="80" cy="58" r="27" fill="url(#pulley-w)"/><circle cx="80" cy="58" r="19" fill="#c3ccd2" stroke-width="1.6"/>` + arcHL(80, 58, 23, 200, 250) +
    tube("M54 141V58A26 26 0 0 1 106 58V164", "#d9b77a", 4) + line("M54 70v6M54 92v6M54 114v6M106 80v6M106 104v6M106 128v6", "#a8844a", 1.5) +
    `<path d="M72 17H88L86 63H74Z" fill="#6c7a82"/>` + hl("M74 18H78L77 60H75Z", 0.35) + `<circle cx="80" cy="58" r="4.5" fill="#d5dde1"/>` +
    `<circle cx="54" cy="146" r="5" fill="none" stroke="${K}" stroke-width="6"/><circle cx="54" cy="146" r="5" fill="none" stroke="#9aa6ad" stroke-width="2.5"/>` +
    `<path d="M40 150H68L76 180H32Z" fill="url(#pulley-m)"/>` + hl("M42 153H50L44 177H37Z", 0.3) +
    `<rect x="94" y="163" width="24" height="9" rx="4.5" fill="#c6362c"/>` +
    arrow(136, 116, 136, 168, "#c6362c", 8) + arrow(18, 178, 18, 132, "#36905a", 8)));

add("lever", "Lever and fulcrum", "engineering", ["lever", "fulcrum", "simple machine", "load", "effort"], [220, 140],
  G(`<rect x="4" y="124" width="212" height="9" rx="3" fill="#d9c49a"/>` + hl("M6 125.5H214V127.5H6Z", 0.4) +
    `<path d="M64 84L38 124H90Z" fill="#2e7d4a"/>` + hl("M64 92L47 120H57Z", 0.3) + dk("M64 84L90 124H76Z", 0.2) +
    `<g transform="rotate(10 64 82)"><rect x="10" y="73" width="196" height="9" rx="2" fill="#c98a4b"/>` + hl("M12 74.5H204V76.5H12Z", 0.4) + line("M30 79H60M120 78H160", "#a86f38", 1.4) +
    `<path d="M14 73C8 58 18 42 34 41C50 40 60 52 57 66L53 73Z" fill="#9aa0a6"/>` + dk("M46 44C57 50 60 62 54 73H42C49 63 51 53 46 44Z", 0.22) + hl("M21 52C25 46 31 44 36 45C30 49 26 53 24 59Z", 0.5) + `</g>` +
    `<circle cx="64" cy="82" r="3.5" fill="#f5c431"/>` + arrow(196, 38, 196, 88, "#c6362c", 8) + arrow(40, 31, 40, 5, "#36905a", 7)));

{
  const Y = "#f5c431", YL = "#fde08a";
  let z = "M61 162", rungs = "", j = "";
  for (let y = 162, i = 0; y > 44; y -= 14, i++) z += `L${i % 2 ? 61 : 75} ${y - 14}`;
  for (let y = 148; y > 44; y -= 14) rungs += `M61 ${y}H75`;
  for (let x = 18, i = 0; x <= 186; x += 8, i++) j += (i ? "L" : "M") + x + " " + (i % 2 ? 40 : 50);
  add("crane", "Tower crane", "engineering", ["crane", "construction", "lift", "counterweight", "machine"], [200, 180],
    G(sh(68, 173, 38, 4) + `<rect x="44" y="160" width="48" height="12" rx="2" fill="#b8b2a6"/>` + hl("M46 161.5H90V164H46Z", 0.4) +
      tube(z + rungs, Y, 2) + tube("M61 40V161M75 40V161", Y, 3.5, YL) +
      tube(j, Y, 2) + tube("M18 40H188M18 50H188", Y, 3.5, YL) + tube("M61 40L68 12L75 40", Y, 3.5) +
      line("M68 12L186 40M68 12L20 40", K, 1.5) +
      `<rect x="20" y="52" width="14" height="18" rx="1.5" fill="#9aa0a6"/><rect x="34" y="52" width="14" height="18" rx="1.5" fill="#b8b2a6"/>` + hl("M22 54H25V68H22ZM36 54H39V68H36Z", 0.4) +
      `<rect x="76" y="52" width="20" height="17" rx="3" fill="${Y}"/><rect x="84" y="55" width="9" height="8" rx="1.5" fill="#bfe3f5"/>` +
      `<rect x="138" y="51" width="16" height="7" rx="2" fill="#6c7a82"/>` + line("M143 58V112M149 58V112", K, 1.4) +
      `<rect x="139" y="110" width="14" height="10" rx="2" fill="#e0a81c"/>` + line("M146 120V128a5 5 0 1 1 -8 4", K, 3) +
      line("M146 132L124 147M146 132L168 147", K, 1.4) +
      `<rect x="114" y="146" width="64" height="11" rx="1.5" fill="#2e7d4a"/>` + hl("M116 147.5H176V150H116Z", 0.4) + dk("M114 153H178V157H114Z", 0.2)));
}

{
  const W = "#c98a4b", WD = "#a86f38", WL = "#e6b47e";
  add("catapult", "Model catapult", "engineering", ["catapult", "launch", "energy", "trajectory", "model"], [200, 150],
    G(sh(80, 140, 72, 5) +
      `<rect x="22" y="132" width="10" height="7" fill="${WD}"/><rect x="128" y="132" width="10" height="7" fill="${WD}"/>` +
      tube("M88 70L130 128", W, 6) + `<rect x="16" y="118" width="128" height="15" rx="3" fill="${W}"/>` + hl("M18 120H142V123H18Z", 0.4) + line("M40 127H70M96 126H124", WD, 1.4) +
      tube("M88 130V58", W, 8, WL) + `<rect x="80" y="46" width="15" height="15" rx="2" fill="${WD}"/>` +
      tube("M42 118L89 36", W, 7, WL) +
      `<ellipse cx="92" cy="30" rx="13" ry="7" transform="rotate(-30 92 30)" fill="${WD}"/><ellipse cx="92" cy="28.5" rx="9" ry="4" transform="rotate(-30 92 28.5)" fill="#7d5226" ${NS}/>` +
      `<circle cx="42" cy="118" r="7" fill="#9aa6ad"/>` + tube("M35 112L49 124", "#c6362c", 3) + `<circle cx="42" cy="118" r="2.5" fill="${K}"/>` +
      line("M102 22Q150 -14 194 64", K, 2, 'stroke-dasharray="4 5"') + line("M148 30l-8 4M146 22l-9 1", K, 1.6) +
      `<circle cx="160" cy="21" r="8" fill="#f08a3c"/>` + hl("M155 18a5 5 0 0 1 6 -4a7 7 0 0 0 -5 6Z", 0.7)));
}

add("toy-car-ramp", "Toy car on a ramp", "engineering", ["ramp", "toy car", "motion", "speed", "incline"], [220, 150],
  G(`<rect x="0" y="130" width="220" height="8" rx="3" fill="#e3c9a0"/>` +
    `<rect x="8" y="112" width="58" height="18" rx="2" fill="#c6362c"/><rect x="58" y="114" width="6" height="14" fill="#fff8e1" ${NS}/>` +
    `<rect x="12" y="95" width="52" height="17" rx="2" fill="#2f6fc4"/><rect x="56" y="97" width="6" height="13" fill="#fff8e1" ${NS}/>` +
    `<rect x="6" y="78" width="56" height="17" rx="2" fill="#36905a"/><rect x="54" y="80" width="6" height="13" fill="#fff8e1" ${NS}/>` +
    hl("M10 114H52V116H10ZM14 97H50V99H14ZM8 80H48V82H8Z", 0.35) +
    `<path d="M22 72L206 124V130L22 78Z" fill="#c98a4b"/>` + hl("M24 73.2L204 124.2V125.8L24 75Z", 0.45) +
    `<g transform="translate(112 97.4) rotate(15.8)">` + line("M-34 -14H-48M-32 -20H-52M-34 -26H-46", K, 2) +
    `<path d="M-26 -8C-27 -15 -22 -17 -16 -18L-9 -28H9L17 -18C24 -17 27 -14 26 -8Z" fill="#c6362c"/>` +
    `<path d="M-7 -25H-1V-18H-13ZM2 -25H8L13 -18H2Z" fill="#bfe3f5" stroke-width="1.5"/>` + hl("M-22 -14H20V-12H-22Z", 0.45) +
    `<circle cx="-14" cy="-6" r="6" fill="#33363a"/><circle cx="14" cy="-6" r="6" fill="#33363a"/>` + dots([[-14, -6, 2.4], [14, -6, 2.4]], "#d5dde1") + `</g>`));

/* ============================== OCEAN =============================== */

add("ocean-waves", "Ocean waves", "ocean", ["waves", "ocean", "sea", "water", "surf"], [200, 140],
  `<defs>${lg("ocean-waves-a", "#4aa8e4", "#1d5fa8")}${lg("ocean-waves-b", "#2a7fc8", "#123f7a")}</defs>` +
  G(`<path d="M0 84Q25 68 50 80T100 78T150 76T200 78V140H0Z" fill="#9fd6f3"/>` +
    `<path d="M0 140V100C22 88 40 54 80 44C114 36 146 44 156 62C144 62 138 76 150 92C162 104 184 104 200 100V140Z" fill="url(#ocean-waves-a)"/>` +
    dk("M156 62C144 62 138 76 150 92C138 86 134 72 142 65Z", 0.3) +
    `<path d="M34 74C48 58 62 48 80 44C114 36 146 44 156 62C158 70 150 75 145 71C141 67 143 62 148 62C138 54 116 50 94 55C74 60 56 70 42 82Z" fill="#fff"/>` +
    line("M26 100C46 86 58 74 72 64M98 96C112 90 124 94 134 102", "#fff", 2.5, 'opacity=".45"') +
    `<path d="M0 140V118Q22 104 44 114T88 114T132 112T176 114T200 110V140Z" fill="url(#ocean-waves-b)"/>` +
    `<path d="M0 118Q22 104 44 114Q34 110 24 114Q14 112 0 124ZM88 114Q110 102 132 112Q120 108 110 112Q100 110 88 120ZM176 114Q190 106 200 110V116Q192 112 184 116Z" fill="#fff"/>` +
    dots([[164, 44, 3.2], [170, 56, 2.4], [158, 34, 2.4], [40, 74, 2], [174, 70, 2]], "#fff")));

function fish(x, y, s, c, cd, cl) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0L-26 -11Q-21 0 -26 11Z" fill="${cd}"/><path d="M-2 -9Q6 -19 12 -9Z" fill="${cd}"/><path d="M22 0C17 -12 -2 -13 -15 0C-2 13 17 12 22 0Z" fill="${c}"/><path d="M20 3C14 9 0 10 -12 2C0 6 12 6 20 3Z" fill="${cl}" ${NS}/><path d="M2 -10C0 -4 0 4 2 10" fill="none" stroke="${cl}" stroke-width="3" opacity=".8"/><path d="M9 -6Q6 0 9 6" fill="none"/><circle cx="14" cy="-2" r="3.4" fill="#fff"/><circle cx="14.8" cy="-2" r="1.8" fill="${K}" ${NS}/></g>`;
}
const FB = ["#4a9be0", "#2f6fc4", "#bfe3f5"], FY = ["#f5c431", "#e0951c", "#fff1b8"], FO = ["#f08a3c", "#c6612a", "#ffd2b0"];

add("coral-reef", "Coral reef", "ocean", ["coral", "reef", "ocean", "habitat", "sea life"], [200, 150],
  panel("coral-reef", 200, 150, "#7cc7ee", "#1f6db8",
    G(`<path d="M40 0H62L30 150H8ZM112 0H126L104 150H90Z" fill="#fff" opacity=".12" ${NS}/>` +
      tube("M18 132C10 112 26 100 16 82C10 70 20 60 18 50", "#36905a", 5) + tube("M28 132C34 114 22 104 30 88", "#43a267", 4) + tube("M188 130C194 112 182 98 190 82", "#36905a", 5) +
      `<path d="M0 150V126Q40 116 80 122T160 118T200 124V150Z" fill="#ecd39a"/>` + dots([[20, 138, 1.4], [46, 142, 1.4], [70, 136, 1.4], [150, 140, 1.4], [180, 136, 1.4], [110, 144, 1.4]], "#c9a96a") +
      `<path d="M118 126C116 112 130 104 144 108C158 104 170 114 168 126Z" fill="#8f86a6"/>` + hl("M126 112C130 108 136 108 140 110C134 111 130 113 128 117Z", 0.35) +
      tube("M54 126V100M54 112L40 96L36 80M40 96L48 84M54 102L66 88L64 74M66 88L76 80M54 100V76", "#f2865a", 7, "#ffc2a3") +
      `<rect x="70" y="100" width="11" height="26" rx="4" fill="#ee8f9b"/><rect x="80" y="108" width="10" height="18" rx="4" fill="#e07584"/><ellipse cx="75.5" cy="101" rx="4" ry="2" fill="#a8455a" ${NS}/><ellipse cx="85" cy="109" rx="3.5" ry="1.8" fill="#a8455a" ${NS}/>` +
      `<path d="M88 128C88 110 100 102 114 102C128 102 140 110 140 128Z" fill="#c9cf5e"/>` + line("M94 122C98 112 104 116 108 108C112 114 118 108 122 112C126 106 132 114 136 120M100 126C106 120 112 124 116 118C122 122 128 118 132 124", "#8f9a2e", 1.8) +
      tube("M166 126V110", "#7a55bd", 3) + `<path d="M166 112L146 80Q166 56 194 78Z" fill="#a785dc"/>` + line("M166 110L150 82M166 110L158 70M166 110L170 66M166 110L182 70M166 110L190 78M152 88Q170 74 188 84M156 98Q168 90 180 94", "#6e4bb0", 1.4) +
      `<path d="M130 134l4 -6l2 6l6 1l-5 3l1 6l-5 -3l-5 3l1 -6l-4 -3Z" fill="#f08a3c" stroke-width="1.5"/>` +
      fish(124, 54, 0.6, ...FY) + fish(70, 34, 0.5, ...FB) + fish(160, 30, 0.45, ...FO) +
      `<g fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"><circle cx="40" cy="40" r="3"/><circle cx="46" cy="28" r="2"/><circle cx="96" cy="70" r="2.5"/><circle cx="100" cy="58" r="1.8"/></g>`)));

add("fish-school", "School of fish", "ocean", ["fish", "school", "ocean", "swimming", "animals"], [200, 140],
  G(line("M10 24Q40 16 70 24T130 24M60 126Q100 118 140 126T200 124", "#9fd6f3", 2.5) +
    fish(42, 42, 1, ...FB) + fish(88, 30, 0.9, ...FY) + fish(134, 42, 1, ...FB) + fish(62, 74, 1.1, ...FY) + fish(112, 70, 1, ...FB) + fish(158, 76, 0.9, ...FY) + fish(84, 106, 1, ...FB) + fish(134, 106, 1, ...FY) +
    `<g fill="none" stroke="#5aaee3" stroke-width="1.6"><circle cx="182" cy="40" r="3.5"/><circle cx="188" cy="28" r="2.5"/><circle cx="184" cy="18" r="1.8"/></g>`));

add("ocean-currents", "Ocean currents loop", "ocean", ["currents", "gyre", "warm", "cold", "ocean"], [200, 150],
  `<defs>${lg("ocean-currents-o", "#a9dbf5", "#4f9fd8")}</defs>` +
  G(`<rect x="6" y="6" width="188" height="138" rx="16" fill="url(#ocean-currents-o)"/>` +
    `<path d="M6 30Q6 6 30 6H44Q54 28 42 50Q32 70 46 92Q56 112 40 144H30Q6 144 6 120Z" fill="#5cb36f"/>` +
    `<path d="M194 30V120Q194 144 170 144H164Q150 118 162 96Q172 76 156 58Q146 38 162 6H170Q194 6 194 30Z" fill="#5cb36f"/>` +
    hl("M14 30Q16 14 30 12H36Q28 24 24 40Q18 54 16 70Z", 0.25) + dk("M178 30Q184 54 178 80Q176 110 180 138Q192 130 190 112V32Z", 0.15) +
    `<path d="M22 70l6 -4l4 6l-4 4ZM176 104l6 -3l3 6l-5 3Z" fill="#3f9a5c" ${NS}/>` +
    line("M84 62h10M102 84h12M86 98h8M112 62h8M96 50h8", "#fff", 2, 'opacity=".6"') +
    tube("M72 112C56 96 56 56 78 38C90 28 104 26 116 28", "#e8613c", 7) + head(129, 30, 9.5, 15, "#e8613c") +
    tube("M138 36C154 50 154 98 134 114C122 122 108 124 98 122", "#1f4f9a", 7) + head(85, 120, 191, 15, "#1f4f9a")));

add("tsunami-wave", "Tsunami wave", "ocean", ["tsunami", "wave", "earthquake", "coast", "ocean"], [220, 150],
  panel("tsunami-wave", 220, 150, "#cfeaf9", "#f4fbff",
    G(`<path d="M0 118H160V150H0Z" fill="#2f6fc4"/>` +
      `<path d="M118 150C128 126 150 114 220 110V150Z" fill="#e8cf94"/><path d="M146 122C166 112 190 106 220 104V112C196 114 172 118 152 126Z" fill="#5cb36f" ${NS}/>` +
      `<rect x="172" y="94" width="18" height="15" fill="#f8eed6"/><path d="M169 95L181 85L193 95Z" fill="#c6362c"/><rect x="178" y="100" width="6" height="9" fill="#a86f38" stroke-width="1.4"/>` +
      `<rect x="198" y="90" width="16" height="13" fill="#f8eed6"/><path d="M195 91L206 82L217 91Z" fill="#2f6fc4"/>` +
      tube("M162 118C164 104 162 94 158 86", "#a86f38", 4) + `<path d="M158 86C150 78 140 80 136 86C144 84 150 86 158 86ZM158 86C166 76 176 78 180 84C172 82 166 84 158 86ZM158 86C156 76 150 70 144 70C150 74 154 80 158 86Z" fill="#36905a"/>` +
      `<path d="M0 150V30C26 14 66 10 96 26C118 38 124 60 110 68C100 74 92 64 100 58C96 74 112 102 150 118L158 126V150Z" fill="url(#tsunami-wave-w)"/>` +
      dk("M110 68C100 74 92 64 100 58C96 74 112 102 150 118C124 108 104 90 100 70Z", 0.3) +
      `<path d="M0 36C26 18 66 14 96 30C112 40 120 54 116 62C112 70 104 70 102 64C106 54 98 44 86 40C60 30 30 34 0 46Z" fill="#fff"/>` +
      line("M14 80C30 70 44 66 58 64M24 112C40 100 56 94 72 92", "#fff", 2.5, 'opacity=".4"') +
      dots([[124, 52, 3], [130, 64, 2.4], [118, 40, 2.2], [136, 80, 2]], "#fff")),
    lg("tsunami-wave-w", "#2a7fc8", "#0f3a72")));

{
  const sk = "#82c4a4", skd = "#4f9a7a";
  const hexs = [64, 90, 116].map((c) => `M${c - 13} 70L${c - 6} 65H${c + 6}L${c + 13} 70V90L${c + 6} 95H${c - 6}L${c - 13} 90Z`).join("");
  let lat = "", marg = "";
  [51, 77, 103, 129].forEach((x) => {
    const e = f(36 * Math.sqrt(1 - ((x - 90) / 47) ** 2));
    lat += `M${x} 70V${f(80 - e)}M${x} 90V${f(80 + e)}`;
  });
  for (let a = 0; a < 360; a += 22.5) {
    const p = [f(90 + 47 * Math.cos(rad(a))), f(80 + 36 * Math.sin(rad(a)))], q = [f(90 + 54 * Math.cos(rad(a))), f(80 + 42 * Math.sin(rad(a)))];
    marg += `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`;
  }
  add("sea-turtle", "Sea turtle", "ocean", ["turtle", "sea turtle", "reptile", "ocean", "animals"], [200, 160],
    `<defs>${rg("sea-turtle-s", "#b9c46a", "#6a7a2e")}</defs>` +
    G(`<path d="M122 58C136 32 126 12 102 8C110 24 106 40 96 52Z" fill="${sk}"/><path d="M122 102C136 128 126 148 102 152C110 136 106 120 96 108Z" fill="${sk}"/>` +
      `<path d="M56 62C44 48 32 48 24 52C34 60 42 68 50 74Z" fill="${sk}"/><path d="M56 98C44 112 32 112 24 108C34 100 42 92 50 86Z" fill="${sk}"/><path d="M42 76L26 80L42 84Z" fill="${sk}"/>` +
      dots([[112, 22, 2.5], [116, 36, 2], [106, 30, 1.8], [112, 138, 2.5], [116, 124, 2], [106, 130, 1.8], [38, 56, 1.8], [38, 104, 1.8]], skd) +
      `<path d="M134 70C146 62 164 62 174 70C182 76 182 84 174 90C164 98 146 98 134 90Z" fill="${sk}"/>` + dots([[154, 76, 2], [158, 86, 2.2], [148, 82, 1.6]], skd) + hl("M150 67C158 64 166 65 172 70C164 68 156 68 150 70Z", 0.5) +
      `<circle cx="168" cy="71" r="3" fill="${K}"/><circle cx="168" cy="89" r="3" fill="${K}"/>` +
      `<ellipse cx="90" cy="80" rx="54" ry="42" fill="#55622a"/><ellipse cx="90" cy="80" rx="47" ry="36" fill="url(#sea-turtle-s)"/>` +
      line(marg, K, 1.5) + `<path d="${hexs}" fill="#9aa94c" stroke-width="1.8"/>` + line(lat, K, 1.8) +
      `<ellipse cx="72" cy="58" rx="16" ry="6" fill="#fff" opacity=".28" ${NS}/>` + hl("M58 76H70V80H58ZM84 76H96V80H84ZM110 76H122V80H110Z", 0.2)));
}

{
  const BL = "#ffffff";
  add("jellyfish", "Jellyfish", "ocean", ["jellyfish", "ocean", "sea life", "invertebrate", "animals"], [140, 190],
    `<defs>${lg("jellyfish-g", "#f2b8e6", "#a97bd8")}</defs>` +
    G(line("M40 74C34 100 46 120 38 146C34 160 40 172 36 184M58 76C54 104 64 130 56 160M84 76C90 104 80 130 86 160M100 74C106 100 94 124 102 148C106 162 100 174 104 184", "#c89ae6", 2.2) +
      tube("M62 74C58 96 72 108 64 132C60 144 68 152 64 164", "#e7a6dc", 6) + tube("M78 74C82 96 68 110 76 130C80 142 72 150 76 160", "#d68fd0", 6) +
      `<path d="M20 74C20 34 44 14 70 14C96 14 120 34 120 74Q110 82 100 74Q90 82 80 74Q70 82 60 74Q50 82 40 74Q30 82 20 74Z" fill="url(#jellyfish-g)"/>` +
      dk("M100 26C114 38 120 54 120 74Q110 82 100 74C108 58 108 42 100 26Z", 0.15) +
      hl("M34 54C34 38 46 26 60 22C50 32 44 42 42 56Z", 0.55) + dots([[56, 50, 4], [70, 44, 3.4], [84, 52, 4], [70, 60, 3]], BL, 0.45)));
}

/* ============================== GEOLOGY ============================= */

{
  const cx = 90, cy = 80;
  let out = "";
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * 2 * Math.PI, r = 1 + 0.05 * Math.sin(5 * a + 1) + 0.035 * Math.sin(11 * a);
    out += (i ? "L" : "M") + f(cx + 78 * r * Math.cos(a)) + " " + f(cy + 64 * r * Math.sin(a));
  }
  out += "Z";
  let xt = "";
  const N = 24;
  for (let i = 0; i < N; i++) {
    const a = (i * 360) / N, d = 180 / N, k = 0.42 + 0.2 * (((i * 7) % 5) / 4);
    const e = (ang, s) => [cx + 56 * s * Math.cos(rad(ang)), cy + 46 * s * Math.sin(rad(ang))];
    const b1 = e(a - d, 1), b2 = e(a + d, 1), m = e(a, 1), t = e(a + 2, k);
    xt += `<polygon points="${pts([b1, m, t])}" fill="#b99af0"/><polygon points="${pts([m, b2, t])}" fill="#7b55c6"/>`;
  }
  add("geode-crystals", "Geode with crystals", "geology", ["geode", "crystals", "amethyst", "rock", "minerals"], [180, 160],
    `<defs>${lg("geode-crystals-r", "#b9a68e", "#6a5a48", 1, 1)}</defs>` +
    G(`<path d="${out}" fill="#5a4c3e" transform="translate(0 7)"/><path d="${out}" fill="url(#geode-crystals-r)"/>` +
      dots([[30, 60, 3], [150, 50, 2.5], [40, 120, 2.4], [140, 128, 3], [100, 18, 2.4]], "#5a4c3e", 0.5) +
      `<ellipse cx="90" cy="80" rx="66" ry="55" fill="#efeaf5"/><ellipse cx="90" cy="80" rx="61" ry="50" fill="#cdb9ee" stroke-width="1.2"/><ellipse cx="90" cy="80" rx="56" ry="46" fill="#3a2565" stroke-width="1.2"/>` +
      `<g stroke-width="1">${xt}</g>` + `<ellipse cx="90" cy="80" rx="16" ry="11" fill="#2a1a4a" ${NS}/>` +
      `<path d="M60 52l2 -6l2 6l6 2l-6 2l-2 6l-2 -6l-6 -2ZM118 98l1.5 -4.5l1.5 4.5l4.5 1.5l-4.5 1.5l-1.5 4.5l-1.5 -4.5l-4.5 -1.5Z" fill="#fff" ${NS}/>` +
      hl("M34 52C40 34 60 22 80 20C64 28 50 38 42 54Z", 0.3)));
}

{
  const L = [[46, 56, "#5e3c22"], [56, 74, "#e3b86a"], [74, 88, "#8d8f95"], [88, 108, "#d9d2bf"], [108, 124, "#b88a5a"], [124, 146, "#c0644a"]];
  let fr = "", sd = "";
  L.forEach(([a, b, c]) => {
    fr += `<rect x="20" y="${a}" width="130" height="${b - a}" fill="${c}" stroke-width="1.2"/>`;
    sd += `<path d="M150 ${a}L178 ${a - 18}V${b - 18}L150 ${b}Z" fill="${c}" stroke-width="1.2"/>`;
  });
  const sand = [], cong = [];
  for (let x = 26; x < 148; x += 9) { sand.push([x, 62 + ((x * 3) % 7), 1.2]); sand.push([x + 4, 69 - ((x * 5) % 5), 1.2]); }
  for (let x = 26; x < 148; x += 11) cong.push([x, 114 + ((x * 7) % 6), 2.6 + ((x * 3) % 3) * 0.6]);
  add("rock-layers", "Rock layers", "geology", ["rock layers", "strata", "sedimentary", "earth", "geology"], [200, 160],
    G(sh(100, 150, 84, 5) + fr + sd + dk("M150 46L178 28V128L150 146Z", 0.22) +
      dots(sand, "#b88a3a") + line("M26 79h14M48 79h18M74 79h10M92 79h16M116 79h20M30 84h18M58 84h12M80 84h20M110 84h14M132 84h12", "#6c6e73", 1.5) +
      line("M20 98H150M44 88V98M84 88V98M124 88V98M30 98V108M64 98V108M104 98V108M140 98V108", "#a99f86", 1.4) +
      cong.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e0cba6" stroke-width="1"/>`).join("") +
      line("M26 132q20 -6 40 0M80 138q24 -6 50 0M40 140q14 -4 28 0", "#9a4a36", 1.5) + dots([[34, 128, 1.2], [96, 130, 1.2], [140, 134, 1.2], [70, 142, 1.2]], "#9a4a36") +
      `<path d="M20 46L48 28H178L150 46Z" fill="#5cb36f"/>` + hl("M30 42L50 30H90L64 42Z", 0.25) +
      line("M60 40l-2 -6M63 40l1 -7M66 40l3 -5M120 36l-2 -6M123 36l1 -7M126 36l3 -5M96 32l-2 -5M99 32l2 -5", "#2e7d4a", 1.6) +
      `<path d="M20 46H150V146H20ZM150 46L178 28V128L150 146M20 46L48 28H178V28" fill="none" stroke-width="2.4"/>`));
}

function xtal(x, y, ang, Ln, w, c1, c2, c3) {
  const t = f(w * 0.8), a = f(-w / 2), b = f(-w / 6), c = f(w / 6), d = f(w / 2), T = f(-Ln - t);
  return `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M${a} 0V${-Ln}L0 ${T}L${b} ${-Ln}V0Z" fill="${c1}" ${NS}/><path d="M${b} 0V${-Ln}L0 ${T}L${c} ${-Ln}V0Z" fill="${c2}" ${NS}/><path d="M${c} 0V${-Ln}L0 ${T}L${d} ${-Ln}V0Z" fill="${c3}" ${NS}/><path d="M${b} 0V${-Ln}L0 ${T}M${c} 0V${-Ln}L0 ${T}M${a} ${-Ln}H${d}" fill="none" stroke-width="1"/><path d="M${a} 0V${-Ln}L0 ${T}L${d} ${-Ln}V0" fill="none"/></g>`;
}
const QZ = ["#ffffff", "#e3eef5", "#b3c7d4"], AM = ["#c7a8f4", "#9a73dc", "#6b46b0"], CI = ["#ffe7a6", "#f3c454", "#d39a1f"];

add("minerals", "Mineral collection", "geology", ["minerals", "crystals", "quartz", "pyrite", "rocks"], [200, 150],
  G(sh(100, 134, 90, 8) +
    `<path d="M60 128C58 116 76 108 98 110C120 108 138 116 134 128Z" fill="#8f8a83"/>` +
    xtal(80, 122, -28, 34, 16, ...QZ) + xtal(118, 122, 26, 38, 18, ...QZ) + xtal(90, 122, -9, 58, 22, ...QZ) + xtal(106, 124, 10, 46, 19, ...QZ) +
    `<path d="M150 130C148 120 160 114 172 116C184 114 192 122 190 130Z" fill="#7a6f68"/>` + xtal(162, 126, -18, 22, 13, ...AM) + xtal(180, 126, 16, 18, 12, ...AM) + xtal(170, 126, -2, 30, 15, ...AM) +
    `<path d="M24 104L44 94L64 104L44 114Z" fill="#f3dc6b"/><path d="M24 104V126L44 136V114Z" fill="#d4b13a"/><path d="M64 104V126L44 136V114Z" fill="#a8862a"/>` +
    line("M30 110l10 5M30 117l10 5M48 122l10 -5M48 129l10 -5M34 102l10 -5M44 108l10 -5", "#8a6c1c", 1, 'opacity=".7"') +
    `<ellipse cx="132" cy="136" rx="16" ry="9" fill="#3fa36b"/>` + line("M120 134q12 -8 24 0M122 139q10 -6 20 0", "#1f6a40", 1.5) + hl("M124 131q6 -4 14 -3q-8 1 -12 4Z", 0.6) +
    `<g transform="translate(70 141)"><path d="M-9 0L-5 -7H5L9 0L5 5H-5Z" fill="#f08a3c"/><path d="M-5 -7L0 -1L5 -7M-9 0H9" fill="none" stroke-width="1"/></g>`));

{
  const wv = (y, a = 3) => `M14 ${y}C40 ${y - a} 60 ${y + a} 80 ${y}S120 ${y - a} 146 ${y}V190H14Z`;
  const layers = [[30, "#4fae6a"], [42, "#3d2a1c"], [60, "#6b4528"], [92, "#a66d3c"], [126, "#c49a68"], [156, "#8f8a83"]];
  let ly = layers.map(([y, c]) => `<path d="${wv(y)}" fill="${c}" stroke-width="1.4"/>`).join("");
  add("soil-layers", "Soil layers", "geology", ["soil", "horizons", "topsoil", "bedrock", "earth"], [160, 196],
    `<defs><clipPath id="soil-layers-c"><rect x="20" y="30" width="120" height="156" rx="8"/></clipPath></defs>` +
    G(sh(80, 190, 66, 4) +
      `<g clip-path="url(#soil-layers-c)">${ly}` +
      dots([[34, 48, 2], [60, 50, 1.6], [96, 48, 2], [124, 52, 1.6], [48, 54, 1.2]], "#7a5a3a") +
      line("M44 42C42 56 48 64 44 80M44 60L36 72M90 42C92 58 86 68 90 86M90 64L100 74M120 42C120 54 124 60 122 70", "#e8d2a6", 1.8) +
      tube("M96 78C104 72 110 82 118 76C124 72 128 76 130 80", "#e88a96", 4) +
      dots([[30, 100, 2], [52, 108, 1.6], [76, 98, 2], [100, 112, 1.6], [126, 102, 2], [40, 118, 1.6], [112, 120, 2]], "#c98a55") +
      `<path d="M30 136l8 -4l6 5l-4 6l-9 -1ZM62 146l10 -3l4 6l-7 5l-7 -3ZM98 134l8 -2l3 6l-6 4l-6 -3ZM118 148l9 -3l5 6l-6 4l-8 -2Z" fill="#9aa0a6" stroke-width="1.4"/>` +
      line("M20 170H60M60 160V180M96 166H140M96 158V174M40 180V190M120 174V190", "#6f6a63", 1.8) +
      `<rect x="20" y="30" width="10" height="160" fill="#fff" opacity=".12" ${NS}/><rect x="128" y="30" width="12" height="160" fill="${K}" opacity=".14" ${NS}/></g>` +
      `<rect x="20" y="30" width="120" height="156" rx="8" fill="none" stroke-width="2.4"/>` +
      line("M30 30l-2 -9M34 30l1 -11M38 30l3 -8M70 30l-3 -8M74 30l0 -10M78 30l3 -7M110 30l-2 -8M114 30l1 -11M130 30l-1 -8M134 30l2 -7", "#2e7d4a", 2) +
      tube("M54 30V14", "#36905a", 2) + `<path d="M54 18C46 12 42 16 44 20C48 22 52 20 54 18ZM54 16C60 8 66 12 64 16C60 18 56 18 54 16Z" fill="#5cb36f" stroke-width="1.5"/>` +
      `<circle cx="96" cy="16" r="4" fill="#f5c431"/>` + tube("M96 20V30", "#36905a", 1.5) + `<circle cx="96" cy="16" r="4" fill="#f5c431" stroke-width="1.5"/>`));
}

{
  const Lp = [], Rp = [], BLp = [], BRp = [];
  let bars = "";
  for (let y = 48; y <= 164; y += 2) {
    const t = y - 48, amp = 4 + t * 0.42, x = 100 + amp * Math.sin(t / 16);
    const dx = (amp * Math.cos(t / 16)) / 16 + 0.42 * Math.sin(t / 16), n = Math.hypot(1, dx), nx = 1 / n, ny = -dx / n, w = 2 + t * 0.2, wb = w + 2 + t * 0.04;
    Lp.push([x - nx * w, y - ny * w]); Rp.push([x + nx * w, y + ny * w]); BLp.push([x - nx * wb, y - ny * wb]); BRp.push([x + nx * wb, y + ny * wb]);
  }
  [[79, -1], [129.4, 1]].forEach(([y, s]) => {
    const t = y - 48, amp = 4 + t * 0.42, x = 100 + amp * Math.sin(t / 16), w = 2 + t * 0.2;
    bars += `<ellipse cx="${f(x + s * (w + 3 + t * 0.06))}" cy="${y}" rx="${f(3 + w * 0.5)}" ry="${f(4 + w * 0.35)}" fill="#ecd39a" stroke-width="1.4"/>`;
  });
  const tree = (x, y, s) => `<rect x="${f(x - 1.5 * s)}" y="${y}" width="${f(3 * s)}" height="${f(6 * s)}" fill="#8a5a34" stroke-width="1.2"/><circle cx="${x}" cy="${f(y - 3 * s)}" r="${f(6 * s)}" fill="#2e7d4a" stroke-width="1.4"/>`;
  add("erosion-river", "River erosion", "geology", ["erosion", "river", "meander", "deposition", "water"], [200, 160],
    panel("erosion-river", 200, 160, "#cfeaf9", "#effafe",
      G(`<path d="M0 64L28 36L50 52L80 26L112 50L142 32L172 52L200 38V90H0Z" fill="#a9bccb" stroke-width="1.6"/>` + `<path d="M80 26L88 34L82 33L77 38L72 33ZM142 32L150 40L144 39L139 43L136 37Z" fill="#fff" stroke-width="1.2"/>` +
        `<path d="M0 54Q50 44 100 50T200 48V160H0Z" fill="url(#erosion-river-l)"/>` +
        `<polygon points="${pts(BLp.concat(BRp.slice().reverse()))}" fill="#a86f38" stroke-width="1.6"/>` +
        `<polygon points="${pts(Lp.concat(Rp.slice().reverse()))}" fill="url(#erosion-river-w)" stroke-width="1.4"/>` + bars +
        line("M101 62l2 3M92 98l-4 4M84 106l-3 3M110 126l6 2M124 140l6 4M138 150l4 4", "#fff", 2, 'opacity=".75"') +
        tree(30, 70, 1) + tree(44, 92, 1.2) + tree(160, 72, 1) + tree(172, 100, 1.3) + tree(26, 128, 1.5) + tree(178, 136, 1.4) +
        `<ellipse cx="60" cy="140" rx="7" ry="4" fill="#9aa0a6" stroke-width="1.4"/><ellipse cx="150" cy="116" rx="5" ry="3" fill="#9aa0a6" stroke-width="1.4"/>`),
      lg("erosion-river-l", "#8fd0a0", "#3f9a5c") + lg("erosion-river-w", "#7cc3ea", "#2f6fc4")));
}

add("glacier", "Glacier", "geology", ["glacier", "ice", "mountains", "erosion", "meltwater"], [200, 150],
  panel("glacier", 200, 150, "#bfe3f5", "#eef8fd",
    G(`<path d="M-4 100L36 38L58 64L96 16L128 58L156 30L204 92V150H-4Z" fill="#8d99a6"/>` +
      dk("M96 16L128 58L114 62L102 34ZM36 38L58 64L48 68ZM156 30L204 92L182 92Z", 0.22) +
      `<path d="M96 16L108 32L101 30L95 38L88 30L83 34ZM36 38L44 50L38 48L32 54L29 48ZM156 30L166 43L159 41L152 47L148 40Z" fill="#fff" stroke-width="1.6"/>` +
      `<path d="M84 34C96 30 108 36 112 48C120 74 142 96 172 106L114 126C104 106 92 86 86 64C82 52 80 40 84 34Z" fill="url(#glacier-i)"/>` +
      line("M92 54L101 50M95 68L106 62M102 82L115 76M114 96L128 88M128 106L142 98M148 106L158 102", "#6fb0d6", 2) +
      dots([[84, 48, 1.6], [86, 62, 1.8], [92, 80, 1.6], [100, 98, 2], [108, 112, 1.8], [118, 46, 1.6], [128, 72, 1.8], [146, 90, 1.6]], "#5f6a72") +
      `<path d="M114 126L172 106L176 116L116 134Z" fill="#8cc4e0"/>` + line("M128 124l1 -8M144 119l1 -8M160 114l1 -7", "#5a9cc4", 1.6) +
      `<path d="M58 154C70 134 110 130 150 126C176 123 198 120 206 120V154Z" fill="#5aaee3"/>` + line("M90 140h14M130 136h18M170 132h12", "#fff", 2, 'opacity=".6"') +
      `<path d="M124 138l6 -6l8 2l3 5Z M158 130l4 -4l6 1l2 4Z" fill="#fff" stroke-width="1.4"/>` +
      `<path d="M-4 118C22 114 46 126 66 154H-4Z" fill="#7b8a5a"/>` + `<path d="M20 120l6 -18l6 18ZM34 126l5 -14l5 14Z" fill="#2e7d4a" stroke-width="1.6"/>`),
    lg("glacier-i", "#ffffff", "#b6dcef")));

{
  let tr = "";
  for (let x = 100, i = 0; x >= 30; x -= 2.5, i++) {
    const a = 1.2 + 10 * Math.exp(-(((x - 64) / 11) ** 2)) + (i % 3) * 0.3;
    tr += (i ? "L" : "M") + f(x) + " " + f(102 + (i % 2 ? a : -a));
  }
  add("seismograph", "Seismograph", "geology", ["seismograph", "earthquake", "seismic waves", "measure", "instrument"], [200, 150],
    `<defs>${lg("seismograph-m", "#8b98a0", "#3f4a50", 1, 1)}</defs>` +
    G(sh(100, 140, 94, 4) + `<rect x="10" y="114" width="182" height="16" rx="3" fill="#c98a4b"/>` + hl("M12 116H190V119H12Z", 0.4) +
      `<rect x="150" y="16" width="12" height="100" rx="2" fill="#6c7a82"/><rect x="72" y="14" width="90" height="10" rx="2" fill="#6c7a82"/>` + hl("M152 26H155V112H152ZM74 15.5H160V18H74Z", 0.35) +
      tube("M100 24L108 27L92 31L108 35L92 39L108 43L100 46", "#b8c2c8", 2) +
      `<rect x="82" y="46" width="36" height="28" rx="4" fill="url(#seismograph-m)"/>` + hl("M86 49H96V70H86Z", 0.25) +
      `<rect x="26" y="90" width="152" height="24" fill="#fffdf6"/>` + line("M26 96H178M26 108H178", "#f1c0bb", 1) +
      line(tr, "#c6362c", 1.6, 'stroke-linejoin="round"') +
      tube("M100 74V94", "#9aa6ad", 3) + `<path d="M96 93H104L100 101Z" fill="#c6362c"/>` +
      `<circle cx="26" cy="102" r="12" fill="#f8f4ea"/><circle cx="26" cy="102" r="4" fill="#9aa6ad"/><circle cx="178" cy="102" r="12" fill="#f8f4ea"/><circle cx="178" cy="102" r="4" fill="#9aa6ad"/>` +
      arcHL(26, 102, 8, 200, 260, 2) + arcHL(178, 102, 8, 200, 260, 2)));
}

/* ============================== ANATOMY ============================= */

add("heart", "Human heart", "anatomy", ["heart", "circulatory system", "blood", "organ", "body"], [180, 180],
  `<defs>${rg("heart-g", "#f08a7e", "#b9372f")}</defs>` +
  G(tube("M64 16V80", "#5a86d6", 13, "#9cbaf0") +
    tube("M102 36L100 12M112 31L114 9M123 33L130 13", "#e0605a", 7) +
    tube("M94 80C94 50 98 32 114 30C130 28 140 40 140 62V96", "#e0605a", 17, "#f59a92") +
    `<path d="M60 74C44 92 46 128 76 152C90 163 104 164 116 154C140 132 152 104 140 80C128 60 104 58 92 64C82 58 68 62 60 74Z" fill="url(#heart-g)"/>` +
    dk("M140 80C152 104 140 132 116 154C128 134 136 110 130 86Z", 0.18) +
    tube("M110 80C112 64 120 56 130 54L158 58", "#5a86d6", 13, "#9cbaf0") +
    line("M108 82C100 100 100 124 110 148M108 96C116 104 124 104 132 100M104 116C96 120 90 120 84 116", "#9e2f2a", 3) +
    line("M74 96C80 104 90 106 98 102", "#4a6fb8", 2.4) +
    hl("M66 86C60 100 62 116 72 128C70 112 70 98 78 88Z", 0.4)));

add("lungs", "Human lungs", "anatomy", ["lungs", "respiratory", "breathing", "organ", "body"], [200, 180],
  `<defs>${rg("lungs-g", "#f7b8bd", "#d46a76")}</defs>` +
  G(`<path d="M90 52C70 40 44 54 34 86C24 118 26 150 40 162C54 172 76 160 88 150C94 130 94 90 90 52Z" fill="url(#lungs-g)"/>` +
    `<path d="M110 52C130 40 156 54 166 86C176 118 174 150 160 162C146 172 124 164 116 158C124 146 126 132 116 124C110 110 112 80 110 52Z" fill="url(#lungs-g)"/>` +
    line("M88 84C70 90 54 96 36 98M88 112C70 116 52 132 42 160M112 92C130 100 150 124 160 160", "#b0525c", 2) +
    line("M74 80L60 96L50 112M60 96L64 118L58 136M70 110L76 130M126 80L140 96L150 112M140 96L136 118L142 136M130 110L124 130", "#fbd8db", 2.4, 'opacity=".8"') +
    hl("M48 72C56 58 68 52 78 54C66 62 58 72 54 86Z", 0.45) + hl("M126 56C140 54 152 64 156 76C146 68 136 64 128 66Z", 0.45) +
    tube("M100 62L80 78L72 96M100 62L120 78L128 96", "#f6d6d0", 9, "#fff") +
    tube("M100 8V64", "#f6d6d0", 16) + line("M93 14h14M93 22h14M93 30h14M93 38h14M93 46h14M93 54h14", "#d9a9a3", 2) + hl("M95 10H98V60H95Z", 0.5)));

add("eye", "Human eye diagram", "anatomy", ["eye", "vision", "lens", "retina", "light"], [200, 140],
  G(tube("M150 76C170 80 184 84 198 86", "#f3c95a", 14, "#fbe3a0") +
    `<circle cx="110" cy="70" r="52" fill="#fbfaf4"/><circle cx="110" cy="70" r="45" fill="#fff4e6" stroke-width="1"/>` +
    `<path d="${arcD(110, 70, 47.5, -125, 125)}" fill="none" stroke="#e2737a" stroke-width="5"/>` +
    line("M156 80C146 90 136 104 120 112M156 80C150 66 140 54 126 44", "#c6362c", 1.6) +
    `<path d="M72 36C48 44 48 96 72 104" fill="#d4ecf8"/>` + hl("M64 46C56 56 56 70 58 80C60 66 62 56 68 48Z", 0.6) +
    `<rect x="70" y="40" width="7" height="20" rx="2" fill="#4d8fd0"/><rect x="70" y="80" width="7" height="20" rx="2" fill="#4d8fd0"/>` +
    line("M86 52L80 38M86 88L80 102", K, 1.5) +
    `<ellipse cx="86" cy="70" rx="9" ry="18" fill="#bfe2f7"/>` + hl("M82 58C80 64 80 72 82 78C83 70 84 64 86 58Z", 0.7) +
    `<g stroke="${K}" stroke-width="1"><path d="M2 52L67 62L153 87M2 63L68 70L153 87M2 74L67 78L153 87" fill="none" stroke="#f5c431" stroke-width="2.6"/></g>` +
    head(28, 56, 8.7, 9, "#f5c431") + head(28, 65.8, 6.3, 9, "#f5c431") + head(28, 75.6, 3.9, 9, "#f5c431") +
    `<circle cx="153" cy="87" r="3" fill="#f5c431"/>` + hl("M86 26C98 20 116 20 128 24C114 22 100 24 90 30Z", 0.8)));

{
  const BC = "#f4ecd6";
  const bones = [];
  const finger = (sx, sy, ex, ey, lens, ws) => {
    let dx = ex - sx, dy = ey - sy, L = Math.hypot(dx, dy);
    dx /= L; dy /= L;
    bones.push([sx, sy, ex, ey, ws[0]]);
    let x = ex + dx * 5, y = ey + dy * 5;
    lens.forEach((l, i) => { bones.push([x, y, x + dx * l, y + dy * l, ws[i + 1]]); x += dx * (l + 5); y += dy * (l + 5); });
  };
  finger(66, 140, 58, 98, [24, 15, 10], [9, 8, 7, 6]);
  finger(78, 138, 76, 92, [27, 17, 11], [9, 8, 7, 6]);
  finger(90, 139, 94, 96, [25, 15, 10], [9, 8, 7, 6]);
  finger(101, 143, 110, 108, [19, 12, 9], [8, 7, 6, 5.5]);
  finger(62, 150, 42, 128, [], [10]);
  bones.push([38, 122, 27, 104, 8], [24, 98, 18, 86, 7]);
  bones.push([72, 178, 71, 186, 13], [94, 178, 95, 186, 11]);
  const carp = [[70, 158, 7, 6], [80, 153, 6, 5], [91, 154, 6, 5], [100, 159, 6, 6], [72, 169, 7, 5.5], [84, 165, 6, 6], [96, 169, 6, 5]];
  const seg = ([x1, y1, x2, y2]) => `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
  let o = "", fl = "", h2 = "";
  bones.forEach((b) => {
    const w = b[4];
    o += `<path d="${seg(b)}" stroke-width="${w + 4}"/>`;
    fl += `<path d="${seg(b)}" stroke="${BC}" stroke-width="${w}"/>`;
    h2 += `<path d="${seg([b[0] - 1.5, b[1], b[2] - 1.5, b[3]])}" stroke="#fff" stroke-width="${f(w / 4)}"/>`;
  });
  add("hand-bones", "Hand bones", "anatomy", ["bones", "hand", "skeleton", "joints", "body"], [160, 196],
    `<g fill="none" stroke-linecap="round"><g stroke="${K}">${o}</g>` +
    carp.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${BC}" stroke="${K}" stroke-width="2"/>`).join("") +
    `<g>${fl}</g><g opacity=".7">${h2}</g></g>` + dots([[68, 156, 2], [79, 151, 1.6], [89, 152, 1.6], [70, 167, 2]], "#fff", 0.7));
}

add("respiratory-system", "Respiratory system", "anatomy", ["respiratory system", "lungs", "breathing", "trachea", "diaphragm"], [160, 200],
  `<defs>${lg("respiratory-system-b", "#dcebf7", "#b7d3ea")}${rg("respiratory-system-l", "#f7b8bd", "#d46a76")}</defs>` +
  G(`<path d="M24 202V118C24 92 44 80 66 76V60H94V76C116 80 136 92 136 118V202Z" fill="url(#respiratory-system-b)"/><circle cx="80" cy="36" r="27" fill="url(#respiratory-system-b)"/>` +
    hl("M60 22C66 14 76 12 84 13C74 16 66 22 62 30Z", 0.6) +
    `<circle cx="70" cy="33" r="2.6" fill="${K}" ${NS}/><circle cx="90" cy="33" r="2.6" fill="${K}" ${NS}/>` + line("M78 36Q80 42 83 40M72 47Q80 52 88 47", K, 2) +
    
    tube("M80 58V104", "#f6d6d0", 7) + line("M76 66h8M76 74h8M76 82h8M76 90h8M76 98h8", "#d9a9a3", 1.4) +
    `<path d="M74 102C60 94 42 104 38 126C34 148 38 164 50 170C60 174 72 168 76 160C78 142 78 118 74 102Z" fill="url(#respiratory-system-l)"/>` +
    `<path d="M86 102C100 94 118 104 122 126C126 148 122 164 110 170C100 174 92 170 88 166C92 156 92 148 86 142C84 126 84 114 86 102Z" fill="url(#respiratory-system-l)"/>` +
    hl("M46 118C50 108 58 104 64 104C56 110 52 116 50 126Z", 0.45) + hl("M100 106C108 104 114 110 116 118C110 112 104 110 100 110Z", 0.45) +
    tube("M80 104L70 114L64 130M80 104L90 114L96 130", "#f6d6d0", 4) +
    tube("M36 178C56 160 104 160 124 178", "#e88a96", 5) +
    tube("M44 52C52 48 60 46 66 46", "#2f6fc4", 2) + head(73, 45, -8, 8, "#2f6fc4")));

add("stethoscope", "Stethoscope", "anatomy", ["stethoscope", "doctor", "heartbeat", "listen", "health"], [180, 180],
  `<defs>${rg("stethoscope-m", "#f4f7f8", "#7d8a92")}</defs>` +
  G(tube("M60 20C56 48 66 66 86 78", "#9aa6ad", 5, "#eef2f4") + tube("M120 20C124 48 114 66 94 78", "#9aa6ad", 5, "#eef2f4") +
    `<ellipse cx="60" cy="16" rx="7" ry="5.5" fill="#33363a"/><ellipse cx="120" cy="16" rx="7" ry="5.5" fill="#33363a"/>` +
    `<path d="M83 74H97L94 88H86Z" fill="#9aa6ad"/>` +
    tube("M90 88C90 124 40 116 40 148C40 176 96 178 114 158C122 150 126 144 132 140", "#2e7d4a", 8, "#6fcf94") +
    `<rect x="128" y="134" width="9" height="10" rx="2" fill="#9aa6ad"/>` +
    `<circle cx="150" cy="132" r="21" fill="url(#stethoscope-m)"/><circle cx="150" cy="132" r="14" fill="#e3e9ed"/>` + arcHL(150, 132, 17.5, 195, 255) + `<circle cx="150" cy="132" r="3" fill="#9aa6ad" ${NS}/>`));

{
  const pk = "#f2a7b4", pkd = "#d87d8f";
  add("brain", "Human brain", "anatomy", ["brain", "nervous system", "mind", "organ", "body"], [180, 150],
    `<defs>${rg("brain-g", "#fac6cf", "#de8796")}</defs>` +
    G(tube("M108 112C110 124 108 134 104 144", "#e8a0ae", 12) +
      `<path d="M112 104C124 100 142 104 146 114C148 124 136 130 122 128C112 126 106 114 112 104Z" fill="${pkd}"/>` + line("M118 110q12 -2 24 6M116 118q12 0 26 4", "#b45f72", 1.6) +
      `<path d="M30 80C22 52 46 24 82 20C118 16 154 30 160 62C166 88 150 108 124 110C108 112 96 106 84 110C60 118 36 106 30 80Z" fill="url(#brain-g)"/>` +
      line("M40 70C48 60 58 66 62 56C66 46 78 50 82 42M50 92C58 82 70 90 76 80C82 70 94 78 100 68C106 58 118 64 124 56M84 30C90 38 100 34 106 40C112 46 122 40 130 46M132 72C140 66 148 72 150 82M96 96C104 90 114 96 122 92C130 88 140 94 146 92M60 100C66 96 72 100 78 98M44 50C50 44 58 46 64 40M138 36C144 42 152 46 154 54", "#c96a7e", 2.2) +
      line("M38 86C60 80 84 84 108 80", "#b45f72", 2.6) +
      hl("M50 40C60 30 74 26 86 26C72 32 62 38 56 48Z", 0.5)));
}

/* ============================== ANIMALS ============================= */

{
  const pc = "#6b4a2e";
  const paw = (x, y, r) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${r})"><path d="M-7 4C-8 -2 -4 -5 0 -5C4 -5 8 -2 7 4C6 8 -6 8 -7 4Z"/><ellipse cx="-7.5" cy="-9" rx="2.6" ry="3.4"/><ellipse cx="-2.6" cy="-13" rx="2.6" ry="3.4"/><ellipse cx="2.6" cy="-13" rx="2.6" ry="3.4"/><ellipse cx="7.5" cy="-9" rx="2.6" ry="3.4"/></g>`;
  const bird = (x, y, r) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${r})"><path d="M0 0L0 -11M0 0L-7 -8M0 0L7 -8M0 0L0 6" fill="none" stroke="${pc}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  const hoof = (x, y, r) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${r})"><path d="M-1.2 7C-7 7 -8 -2 -5.5 -8C-4 -11 -1.2 -10 -1.2 -6Z"/><path d="M1.2 7C7 7 8 -2 5.5 -8C4 -11 1.2 -10 1.2 -6Z"/></g>`;
  let tr = "";
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 7 : -7; tr += paw(30 + i * 19 + s * 0.57, 128 - i * 13 + s * 0.82, 55); }
  for (let i = 0; i < 6; i++) tr += bird(36 + i * 22, 44 + (i % 2 ? 6 : -2), 90);
  for (let i = 0; i < 4; i++) tr += hoof(162 + (i % 2 ? 8 : -4) - i * 4, 130 - i * 20, -12);
  add("animal-tracks", "Animal tracks", "animals", ["tracks", "footprints", "paw prints", "wildlife", "observation"], [200, 150],
    G(`<path d="M14 80C10 40 60 14 110 18C160 22 194 50 190 90C186 130 140 146 96 142C50 138 18 118 14 80Z" fill="#ecd9b0"/>` +
      `<path d="M30 70C34 46 64 30 100 30C70 36 44 52 36 76Z" fill="#fff" opacity=".35" ${NS}/>` +
      dots([[60, 70, 1.4], [120, 110, 1.4], [150, 60, 1.4], [90, 124, 1.4], [40, 100, 1.4], [170, 100, 1.4]], "#c9ac78") +
      `<g fill="${pc}" stroke="none">${tr}</g>`));
}

add("songbird", "Songbird on a branch", "animals", ["bird", "songbird", "bluebird", "feathers", "animals"], [180, 160],
  G(tube("M8 132C60 124 120 130 174 120", "#8a5a34", 9, "#b07a4a") + tube("M140 126C148 116 156 112 166 110", "#8a5a34", 4) +
    `<path d="M160 112C164 100 176 98 178 104C176 112 168 114 160 112Z" fill="#5cb36f"/><path d="M30 130C24 120 30 110 38 112C40 120 36 126 30 130Z" fill="#5cb36f"/>` +
    `<path d="M108 92L152 118L146 128L102 106Z" fill="#2a5fa8"/>` + line("M116 100L148 120M110 102L144 124", "#5a8ed8", 1.4) +
    `<path d="M44 58C44 38 62 28 80 33C92 36 98 44 104 54C122 62 128 82 122 98C116 116 96 126 76 122C56 118 46 100 48 82C46 74 44 66 44 58Z" fill="#3d7fd0"/>` +
    `<path d="M48 70C50 96 60 116 80 121C94 122 104 114 102 104C88 104 68 96 58 70Z" fill="#f08a3c"/>` + hl("M56 90C60 102 68 110 78 114C70 106 64 98 60 88Z", 0.35) +
    `<path d="M78 70C98 62 120 74 128 96C112 100 92 96 80 86Z" fill="#2a5fa8"/>` + line("M90 82L120 90M86 76L116 80", "#5a8ed8", 1.6) +
    `<path d="M46 52L28 57L46 62Z" fill="#3a3a3a"/>` + `<circle cx="59" cy="48" r="5" fill="${K}"/><circle cx="57.5" cy="46.5" r="1.8" fill="#fff" ${NS}/>` +
    hl("M56 36C64 31 74 31 82 35C72 35 64 38 58 42Z", 0.45) +
    line("M76 121V130M88 120V129M72 130H82M84 129H94", "#55595c", 2.4)));

{
  const half = `<path d="M102 74C110 40 150 14 184 22C196 26 192 48 178 62C164 76 130 82 102 80Z" fill="#2b2b2b"/>` +
    `<path d="M107 74C114 46 148 26 177 30C185 33 183 45 172 57C160 69 132 75 107 77Z" fill="url(#butterfly-o)" ${NS}/>` +
    `<path d="M102 84C130 82 160 92 166 114C170 134 150 146 132 140C116 134 106 112 102 92Z" fill="#2b2b2b"/>` +
    `<path d="M107 88C130 88 152 98 157 115C160 129 148 136 134 132C121 127 111 110 107 92Z" fill="url(#butterfly-o)" ${NS}/>` +
    line("M106 76L134 40M106 77L156 34M106 78L170 48M108 79L160 64M106 88L130 128M106 88L148 110M106 88L154 124", "#2b2b2b", 2) +
    dots([[182, 30, 2], [184, 40, 1.8], [178, 52, 1.8], [168, 62, 1.6], [160, 128, 1.8], [150, 138, 1.8], [140, 140, 1.6], [164, 116, 1.6]], "#fff") +
    hl("M118 60C126 46 140 36 154 34C140 40 128 50 122 62Z", 0.35) + line("M98 54C94 40 88 30 80 24", "#2b2b2b", 2) + `<circle cx="80" cy="24" r="3" fill="#2b2b2b"/>`;
  add("butterfly", "Butterfly", "animals", ["butterfly", "insect", "wings", "life cycle", "animals"], [200, 160],
    `<defs>${lg("butterfly-o", "#f9b04a", "#e8661c", 1, 1)}</defs>` +
    G(half + `<g transform="matrix(-1 0 0 1 200 0)">${half}</g>` +
      `<ellipse cx="100" cy="92" rx="5.5" ry="32" fill="#3a3a3a"/><circle cx="100" cy="58" r="7" fill="#3a3a3a"/>` + line("M96 80h8M96 90h8M96 100h8M96 110h8", "#666", 1.2) + hl("M98 64V110H99.5V64Z", 0.4)));
}

{
  const pine = (x, y, h) => {
    let s = `<rect x="${x - 3}" y="${y - 8}" width="6" height="10" fill="#8a5a34"/>`;
    for (let k = 0; k < 3; k++) {
      const top = y - h + k * h * 0.22, bot = y - h * 0.45 + k * h * 0.17, w = h * (0.2 + 0.08 * k);
      s += `<path d="M${x} ${f(top)}L${f(x + w)} ${f(bot)}H${f(x - w)}Z" fill="#1f6a3a"/><path d="M${x} ${f(top)}L${f(x - w)} ${f(bot)}H${f(x - w * 0.3)}Z" fill="#fff" opacity=".14" ${NS}/>`;
    }
    return s;
  };
  add("forest-habitat", "Forest habitat", "animals", ["forest", "habitat", "ecosystem", "trees", "wildlife"], [220, 160],
    panel("forest-habitat", 220, 160, "#bfe3f5", "#eef8fd",
      G(`<circle cx="182" cy="30" r="13" fill="#f5c431"/>` +
        `<path d="M0 96Q40 70 90 86T180 80T220 84V160H0Z" fill="#a8d8b4" stroke-width="1.6"/>` +
        line("M50 32q5 -5 10 0q5 -5 10 0M74 22q4 -4 8 0q4 -4 8 0", K, 1.8) +
        pine(28, 132, 74) + pine(56, 136, 58) + pine(204, 134, 66) +
        `<rect x="134" y="88" width="16" height="48" fill="#8a5a34"/>` + line("M138 96v10M144 112v12", "#6b4528", 1.4) +
        blob([[142, 64, 26], [122, 74, 18], [162, 74, 18], [130, 52, 16], [154, 50, 16]], "#3f9a5c") +
        dots([[134, 56, 9], [124, 70, 7], [150, 48, 7]], "#6cc286") +
        `<ellipse cx="142" cy="106" rx="6" ry="8" fill="#3a2a1c"/>` + dots([[139.5, 104, 2.4], [144.5, 104, 2.4]], "#f5c431") + dots([[139.5, 104, 1], [144.5, 104, 1]], K) +
        `<path d="M0 134Q60 122 120 132T220 128V160H0Z" fill="#5cb36f"/>` + hl("M10 136Q40 128 70 130Q40 132 14 140Z", 0.3) +
        blob([[92, 132, 10], [104, 128, 11], [116, 134, 9]], "#2e7d4a") + dots([[100, 124, 4]], "#5cb36f") +
        `<rect x="64" y="140" width="4" height="8" fill="#f8eed6" stroke-width="1.4"/><path d="M59 141A7 6 0 0 1 73 141Z" fill="#c6362c" stroke-width="1.6"/>` + dots([[64, 137.5, 1.2], [68, 138.5, 1]], "#fff") +
        `<rect x="77" y="144" width="3" height="6" fill="#f8eed6" stroke-width="1.2"/><path d="M73.5 145A5 4.5 0 0 1 83.5 145Z" fill="#c6362c" stroke-width="1.4"/>` +
        `<ellipse cx="176" cy="142" rx="11" ry="8" fill="#b8a48c"/><ellipse cx="187" cy="133" rx="2.6" ry="8" transform="rotate(10 187 133)" fill="#b8a48c"/><ellipse cx="192" cy="133" rx="2.6" ry="8" transform="rotate(24 192 133)" fill="#b8a48c"/><circle cx="187" cy="140" r="6.5" fill="#b8a48c"/><circle cx="165" cy="142" r="3.5" fill="#fff"/><circle cx="189" cy="139" r="1.3" fill="${K}" ${NS}/>`)));
}

add("ladybug", "Ladybug on a leaf", "animals", ["ladybug", "insect", "beetle", "leaf", "animals"], [160, 140],
  G(`<path d="M10 126C30 70 96 34 152 20C146 80 104 124 34 126Z" fill="#5cb36f"/>` + line("M14 124C60 90 104 56 150 22M50 104L44 80M74 86L70 58M98 68L100 46M62 96L86 100M90 76L114 82", "#2e7d4a", 1.8) + hl("M30 112C46 86 70 66 96 50C74 70 54 90 40 112Z", 0.25) +
    `<g transform="translate(86 72) rotate(-30)">` + line("M-24 -10L-40 -18M-30 8L-46 10M-24 26L-40 38M24 -10L40 -18M30 8L46 10M24 26L40 38M-6 -34L-12 -46M6 -34L12 -46", K, 2.4) +
    `<path d="M-17 -20A18 16 0 0 1 17 -20Z" fill="#2b2b2b"/><circle cx="-8" cy="-25" r="3.5" fill="#fff" ${NS}/><circle cx="8" cy="-25" r="3.5" fill="#fff" ${NS}/>` +
    `<circle cx="0" cy="6" r="30" fill="#d9372d"/>` + line("M0 -24V36", K, 2) +
    dots([[-13, -6, 5.5], [13, -6, 5.5], [-17, 16, 5], [17, 16, 5], [-7, 28, 4], [7, 28, 4]], "#2b2b2b") +
    hl("M-22 -8C-20 -18 -12 -22 -6 -22C-14 -16 -18 -10 -19 -2Z", 0.55) + `</g>`));

add("frog", "Frog on a lily pad", "animals", ["frog", "amphibian", "pond", "life cycle", "animals"], [180, 150],
  G(`<path d="M90 128L168.8 124.9A80 18 0 1 0 165.2 134.2Z" fill="#4fae6a"/>` + line("M90 128L30 122M90 128L60 142M90 128L130 144M90 128L120 114", "#2e7d4a", 1.4) +
    `<path d="M22 118C16 108 20 100 26 104C28 96 36 98 34 106C40 104 42 112 36 118Z" fill="#f4a3c0"/>` +
    `<ellipse cx="54" cy="108" rx="22" ry="15" fill="#4ea64f"/><ellipse cx="126" cy="108" rx="22" ry="15" fill="#4ea64f"/>` +
    `<path d="M40 122C32 124 26 124 24 128C32 128 38 128 44 126ZM140 122C148 124 154 124 156 128C148 128 142 128 136 126Z" fill="#4ea64f"/>` +
    `<path d="M58 112C52 84 64 58 90 58C116 58 128 84 122 112C110 122 70 122 58 112Z" fill="url(#frog-g)"/>` +
    `<ellipse cx="90" cy="102" rx="22" ry="15" fill="#dff0b8" stroke-width="1.6"/>` +
    `<path d="M52 66C52 46 70 38 90 38C110 38 128 46 128 66C128 80 112 86 90 86C68 86 52 80 52 66Z" fill="url(#frog-g)"/>` +
    `<circle cx="66" cy="40" r="14" fill="#5cb85c"/><circle cx="114" cy="40" r="14" fill="#5cb85c"/><circle cx="66" cy="40" r="10" fill="#fff" stroke-width="1.4"/><circle cx="114" cy="40" r="10" fill="#fff" stroke-width="1.4"/>` +
    `<ellipse cx="66" cy="41" rx="6" ry="4.5" fill="${K}"/><ellipse cx="114" cy="41" rx="6" ry="4.5" fill="${K}"/>` + dots([[63, 37, 2], [111, 37, 2]], "#fff") +
    line("M70 70Q90 82 110 70", K, 2.2) + dots([[85, 58, 1.3], [95, 58, 1.3]], K) + dots([[64, 72, 5], [116, 72, 5]], "#f08a9c", 0.4) +
    dots([[78, 48, 2.6], [102, 50, 2.2], [92, 44, 1.8]], "#3f8f3f") + hl("M60 56C64 48 72 44 80 44C72 48 66 52 64 60Z", 0.4) +
    tube("M72 96C70 106 68 114 68 122M108 96C110 106 112 114 112 122", "#5cb85c", 7) + line("M62 124h12M66 124l-3 3M106 124h12M114 124l3 3", K, 2)),
  );
A[A.length - 1].svg = `<defs>${lg("frog-g", "#7fcf6e", "#3f9a45")}</defs>` + A[A.length - 1].svg;

{
  add("honeybee", "Honeybee", "animals", ["bee", "honeybee", "insect", "pollination", "animals"], [180, 150],
    G(line("M62 108L54 124M78 110L76 128M96 108L102 126M40 52C32 40 26 36 18 36M46 50C42 38 40 32 34 26", K, 2.4) +
      `<path d="M84 60C70 30 74 8 92 8C110 8 110 34 96 60Z" fill="#dff1fb" opacity=".85"/><path d="M96 62C102 30 122 18 136 26C150 34 132 56 104 66Z" fill="#dff1fb" opacity=".85"/>` +
      line("M90 56L90 18M100 60L128 32", "#9cc8e0", 1.4) +
      `<path d="M150 82L166 86L150 90Z" fill="#3a3a3a"/>` +
      `<ellipse cx="118" cy="84" rx="34" ry="24" fill="#f5c431"/>` +
      `<path d="M104 62C100 72 100 96 104 106M122 60C118 72 118 96 122 108M138 66C135 76 135 92 138 102" fill="none" stroke="#3a3a3a" stroke-width="7"/>` + hl("M96 70C104 64 118 62 130 64C118 66 106 70 100 76Z", 0.5) +
      `<circle cx="74" cy="82" r="19" fill="#c9922c"/>` + dots([[68, 76, 3], [78, 88, 2.4], [70, 90, 2], [80, 74, 2]], "#e8b850") +
      `<circle cx="46" cy="74" r="14" fill="#3a3a3a"/><circle cx="41" cy="71" r="3.5" fill="#fff" ${NS}/><circle cx="41" cy="71" r="1.6" fill="${K}" ${NS}/>` + hl("M40 64C44 61 50 61 54 64C49 64 45 65 42 67Z", 0.4)));
}

/* ============================== AIRCRAFT ============================ */

add("paper-airplane", "Paper airplane", "aircraft", ["paper airplane", "flight", "glider", "aerodynamics", "folding"], [200, 140],
  G(line("M2 128C26 130 22 102 42 100C54 98 54 88 48 84", K, 2, 'stroke-dasharray="5 5"') +
    line("M40 64h-18M46 72h-28", K, 2) +
    `<polygon points="186,40 40,40 60,74" fill="#dfe7ef"/>` +
    `<polygon points="186,40 60,74 74,90" fill="#b9c6d2"/>` +
    `<polygon points="186,40 60,74 70,118" fill="#fdfdfd"/>` +
    line("M186 40L66 100", "#c9d3dc", 1.5) + hl("M176 44L74 74L72 84Z", 0.0) +
    `<polygon points="186,40 120,60 96,86" fill="#dbe8f5" opacity=".6" ${NS}/>`));

{
  const B = "#2f6fc4";
  const ls = ["M0 20C50 20 80 17 112 18C150 20 180 32 214 46", "M0 38C40 38 62 31 94 31C128 31 158 48 214 72", "M0 56C30 56 52 46 82 44C122 42 152 62 182 78C196 85 206 90 214 92",
    "M0 92C30 92 52 97 82 98C122 100 152 98 178 100C196 102 206 106 214 108", "M0 110C50 110 100 113 150 114C180 115 200 118 214 121", "M0 128C60 128 120 130 214 134"];
  const ang = [22, 25, 15, 13, 11, 3];
  const ends = [[214, 46], [214, 72], [214, 92], [214, 108], [214, 121], [214, 134]];
  add("wing-airflow", "Airflow over a wing", "aircraft", ["wing", "lift", "airfoil", "airflow", "Bernoulli"], [222, 140],
    G(ls.map((d) => line(d, B, 2.4)).join("") + ends.map(([x, y], i) => head(x + 4, y + Math.tan(rad(ang[i])) * 4, ang[i], 9, B)).join("") +
      line("M0 74H50", B, 2.4) +
      `<path d="M54 74C54 62 74 56 100 58C132 60 156 74 170 86C150 84 120 82 92 84C70 86 54 84 54 74Z" fill="url(#wing-airflow-g)"/>` + hl("M62 70C66 64 78 62 92 62C78 64 68 68 64 74Z", 0.6) +
      arrow(108, 60, 108, 4, "#36905a", 9)) ,
  );
  A[A.length - 1].svg = `<defs>${lg("wing-airflow-g", "#eef2f4", "#8a979f")}</defs>` + A[A.length - 1].svg;
}

{
  const xs = [10, 33.3, 56.7, 80, 103.3, 126.7, 150], cols = ["#c6362c", "#fff8e1", "#f5c431", "#c6362c", "#fff8e1", "#f5c431"];
  const seam = (x) => `C${f(80 + (x - 80) * 0.57)} 12 ${f(x)} 36 ${f(x)} 76`;
  const seamR = (x) => `C${f(x)} 36 ${f(80 + (x - 80) * 0.57)} 12 80 12`;
  let g = "", lines = "";
  for (let k = 0; k < 6; k++) {
    const a = xs[k], b = xs[k + 1];
    g += `<path d="M80 12${seam(a)}Q${f((a + b) / 2)} 86 ${f(b)} 76${seamR(b)}Z" fill="${cols[k]}"/>`;
  }
  xs.forEach((x) => (lines += `M${f(x)} 76L${x < 80 ? 70 : x > 80 ? 90 : 80} 150`));
  add("parachute", "Parachute", "aircraft", ["parachute", "air resistance", "drag", "egg drop", "gravity"], [160, 190],
    G(line(lines, K, 1.3) + g + dk("M126.7 76Q138 86 150 76C150 36 120 12 80 12C112 22 126 50 126.7 76Z", 0.18) + hl("M22 60C24 40 40 22 60 16C46 28 36 42 32 62Z", 0.45) +
      `<circle cx="80" cy="12" r="3.5" fill="#fff"/>` + 
      `<ellipse cx="80" cy="150" rx="8" ry="10" fill="#fff8e1"/><rect x="64" y="150" width="32" height="26" rx="3" fill="#d9a86a"/>` + `<rect x="64" y="158" width="32" height="6" fill="#c6362c" opacity=".8" stroke-width="1.4"/>` + hl("M66 152H94V154H66Z", 0.5)));
}

{
  const sam = (tr) => `<g transform="${tr}"><path d="M6 -8C30 -22 70 -26 92 -14C98 -8 96 4 86 8C60 14 30 12 8 8Z" fill="url(#helicopter-seed-g)"/>` +
    line("M10 -3C40 -14 70 -18 92 -12M10 0C40 -6 70 -6 94 -4M10 3C40 4 66 6 90 5", "#b08d4a", 1.2) + line("M6 -8C30 -22 70 -26 92 -14", "#a07a35", 3) +
    `<ellipse cx="0" cy="0" rx="13" ry="10" fill="#9b7a3e"/>` + hl("M-8 -3C-6 -7 -2 -8 2 -8C-2 -6 -5 -4 -6 -1Z", 0.5) + `</g>`;
  add("helicopter-seed", "Spinning maple seeds", "aircraft", ["maple seed", "samara", "spinning", "seed dispersal", "flight"], [180, 160],
    `<defs>${lg("helicopter-seed-g", "#f2d590", "#c99a4a", 1, 0)}</defs>` +
    G(`<g transform="translate(16 16) scale(.82)">` + sam("translate(64 120) rotate(-128)") + sam("translate(76 122) rotate(-52)") + `</g>` +
      `<path d="${arcD(144, 44, 30, 200, 520)}" fill="none" stroke="${K}" stroke-width="1.6" stroke-dasharray="4 4" transform="translate(144 44) scale(1 .3) translate(-144 -44)"/>` +
      sam("translate(124 44) rotate(-10) scale(.45)") + head(116, 47, 130, 8, "#f5c431") + arrow(144, 62, 144, 90, "#2f6fc4", 5)));
}

{
  const xsM = [16, 32, 48, 64, 80, 96, 112, 128, 144], xsB = [60, 65, 70, 75, 80, 85, 90, 95, 100];
  const fwd = (m, b) => `C${f(80 + (m - 80) * 0.9)} 10 ${m} 40 ${m} 72C${m} 100 ${f(b + (m - b) * 0.3)} 118 ${b} 136`;
  const bwd = (m, b) => `C${f(b + (m - b) * 0.3)} 118 ${m} 100 ${m} 72C${m} 40 ${f(80 + (m - 80) * 0.9)} 10 80 8`;
  const cols = ["#c6362c", "#f5c431", "#2f6fc4", "#f5c431", "#c6362c", "#f5c431", "#2f6fc4", "#f5c431"];
  let s = "";
  for (let k = 0; k < 8; k++) s += `<path d="M80 8${fwd(xsM[k], xsB[k])}L${xsB[k + 1]} 136${bwd(xsM[k + 1], xsB[k + 1])}Z" fill="${cols[k]}" stroke-width="1.2"/>`;
  const env = "M80 8C122 8 146 38 144 72C142 100 116 120 100 136H60C44 120 18 100 16 72C14 38 38 8 80 8Z";
  add("hot-air-balloon", "Hot air balloon", "aircraft", ["hot air balloon", "density", "convection", "flight", "air"], [160, 196],
    `<defs><clipPath id="hot-air-balloon-c"><path d="${env}"/></clipPath></defs>` +
    G(blob([[22, 160, 8], [32, 156, 10], [42, 162, 7]], "#fff", 3) + blob([[128, 176, 7], [138, 172, 9], [148, 177, 6]], "#fff", 3) +
      `<g clip-path="url(#hot-air-balloon-c)">${s}` + `<path d="M112 8C140 20 150 60 140 96C132 118 112 132 100 140H160V0Z" fill="${K}" opacity=".18" ${NS}/>` + `</g><path d="${env}" fill="none" stroke-width="2.4"/>` +
      `<ellipse cx="50" cy="44" rx="10" ry="18" transform="rotate(25 50 44)" fill="#fff" opacity=".35" ${NS}/>` +
      `<path d="M60 136H100L95 148H65Z" fill="#a8862a"/>` + line("M65 148L66 168M95 148L94 168M80 148V168", K, 1.4) +
      `<rect x="74" y="150" width="12" height="6" rx="1" fill="#9aa6ad"/>` +
      `<rect x="62" y="168" width="36" height="22" rx="3" fill="#c98a4b"/><rect x="60" y="166" width="40" height="5" rx="2" fill="#a86f38"/>` + line("M64 177H96M64 184H96M70 171V190M80 171V190M90 171V190", "#a86f38", 1.2)));
}

add("hovercraft", "Hovercraft", "aircraft", ["hovercraft", "air cushion", "friction", "fan", "vehicle"], [200, 140],
  G(`<path d="M0 126Q25 120 50 126T100 126T150 126T200 126V140H0Z" fill="#7cc3ea"/>` +
    blob([[22, 122, 6], [30, 125, 5], [176, 122, 6], [168, 125, 5]], "#e8f6fd", 3) +
    `<path d="M18 98C12 110 22 122 36 122H164C178 122 188 110 182 98Z" fill="#33363a"/>` + line("M40 102V118M60 102V120M80 102V120M100 102V120M120 102V120M140 102V120M160 102V118", "#55595c", 1.6) +
    `<path d="M12 98L24 80H170L188 98Z" fill="#2f6fc4"/><path d="M20 90H180L183 94H17Z" fill="#fff" ${NS}/>` +
    `<path d="M40 80L52 56H108L118 80Z" fill="#eef3f7"/><path d="M48 76L56 61H72V76ZM78 61H94V76H78ZM100 61H105L112 76H100Z" fill="#3d5f86" stroke-width="1.6"/>` + hl("M58 63L54 72H58L62 63Z", 0.5) +
    `<rect x="160" y="40" width="6" height="40" fill="#c6362c"/>` +
    `<ellipse cx="148" cy="56" rx="14" ry="26" fill="#f5c431"/><ellipse cx="148" cy="56" rx="9" ry="20" fill="#3a3a3a"/>` +
    `<path d="M148 56L144 40L150 42ZM148 56L152 72L146 70Z" fill="#d5dde1" stroke-width="1.2"/><circle cx="148" cy="56" r="2.5" fill="#9aa6ad" stroke-width="1"/>` + hl("M138 40C140 34 144 31 147 31C143 36 141 44 140 52Z", 0.45) +
    `<rect x="140" y="80" width="16" height="4" fill="#6c7a82"/>` +
    arrow(50, 124, 42, 134, "#2f6fc4", 3.5) + arrow(150, 124, 158, 134, "#2f6fc4", 3.5)));

/* ============================== ECOLOGY ============================= */

function arcArrow(cx, cy, r, w, a0, a1, c) {
  const h = 26, p = [];
  for (let a = a0; a < a1 - h; a += 4) p.push(arcPt(cx, cy, r + w / 2, a));
  p.push(arcPt(cx, cy, r + w / 2, a1 - h), arcPt(cx, cy, r + w * 1.05, a1 - h), arcPt(cx, cy, r, a1), arcPt(cx, cy, r - w * 1.05, a1 - h));
  for (let a = a1 - h; a > a0; a -= 4) p.push(arcPt(cx, cy, r - w / 2, a));
  p.push(arcPt(cx, cy, r - w / 2, a0));
  return `<polygon points="${p.map((q) => q.join(",")).join(" ")}" fill="${c}"/>`;
}
add("recycle-loop", "Recycling loop", "ecology", ["recycle", "reuse", "environment", "cycle", "earth"], [160, 160],
  `<defs>${rg("recycle-loop-e", "#8fcdf0", "#2f6fc4")}</defs>` +
  G([["#5cb36f", -84], ["#2e7d4a", 36], ["#8cc63f", 156]].map(([c, a]) => arcArrow(80, 80, 56, 18, a, a + 104, c) + arcHL(80, 80, 62, a + 6, a + 60, 2.5)).join("") +
    `<circle cx="80" cy="80" r="28" fill="url(#recycle-loop-e)"/>` +
    `<path d="M66 66C72 58 84 60 86 68C90 74 82 80 76 78C70 82 62 76 66 66ZM88 88C96 84 106 90 103 98C100 104 92 106 88 100ZM58 90C62 88 66 92 64 96C60 98 56 94 58 90Z" fill="#5cb36f" stroke-width="1.6"/>` +
    hl("M60 70C64 60 72 56 80 55C72 60 66 66 64 76Z", 0.5)));

add("water-cycle", "Water cycle", "ecology", ["water cycle", "evaporation", "condensation", "precipitation", "runoff"], [220, 160],
  panel("water-cycle", 220, 160, "#bfe3f5", "#f2fafe",
    G(`<circle cx="30" cy="30" r="13" fill="#f5c431"/>` + line("M30 9v-5M30 51v5M9 30h-5M51 30h5M15 15l-4 -4M45 15l4 -4M15 45l-4 4M45 45l4 4", "#e0a81c", 3) +
      `<path d="M110 160L162 64L188 104L204 86L230 130V160Z" fill="#8d99a6"/>` + dk("M162 64L188 104L176 110Z", 0.2) + `<path d="M162 64L172 82L165 80L160 86L154 79Z" fill="#fff" stroke-width="1.6"/>` +
      `<path d="M96 160V128Q130 118 170 122T230 116V160Z" fill="#5cb36f"/>` +
      `<path d="M0 124H112L104 160H0Z" fill="url(#water-cycle-o)"/>` + line("M14 134h14M44 142h16M76 132h12M24 150h12", "#fff", 2, 'opacity=".6"') +
      tube("M172 120C156 130 138 128 124 138C116 142 110 142 104 142", "#4fa3d9", 4) +
      `<path d="M118 130l-5 -10l-5 10ZM200 122l-5 -12l-5 12Z" fill="#2e7d4a" stroke-width="1.4"/>` +
      blob([[118, 34, 14], [136, 28, 17], [156, 34, 14], [128, 42, 11], [148, 42, 11]], "#fff") + `<path d="M108 42H166" stroke="#c9dbe6" stroke-width="3" opacity=".9"/>` +
      line("M122 54l-4 10M134 56l-4 10M146 54l-4 10M158 56l-4 10M128 70l-3 8M152 72l-3 8", "#2f6fc4", 2.2) +
      tube("M40 110C34 100 46 92 40 82C36 74 44 68 42 60", "#2f6fc4", 2.5) + head(42, 52, -86, 10, "#2f6fc4") +
      tube("M70 110C64 100 76 92 70 82C66 74 74 68 72 60", "#2f6fc4", 2.5) + head(72, 52, -86, 10, "#2f6fc4") +
      tube("M62 34C76 22 90 20 100 24", "#2f6fc4", 2.5) + head(108, 28, 25, 10, "#2f6fc4") +
      tube("M176 52C186 62 188 76 184 88", "#2f6fc4", 2.5) + head(182, 97, 100, 10, "#2f6fc4") +
      tube("M206 132C184 146 156 148 128 152", "#2f6fc4", 2.5) + head(118, 152, 180, 10, "#2f6fc4")),
    lg("water-cycle-o", "#4fa3d9", "#1f5fa8")));

{
  let pad = "", sp = "";
  for (let a = 0; a < 360; a += 22.5) pad += `<rect x="-5" y="-66" width="10" height="17" rx="1.5" fill="#a86f38" transform="translate(96 100) rotate(${a})"/>`;
  for (let a = 22.5; a < 360; a += 45) { const p = arcPt(96, 100, 48, a); sp += `M96 100L${p[0]} ${p[1]}`; }
  add("water-wheel", "Water wheel", "ecology", ["water wheel", "hydropower", "energy", "machine", "flowing water"], [180, 170],
    G(tube("M96 100L72 166M96 100L120 166", "#8a5a34", 6) +
      `<path d="M0 154Q30 148 60 154T120 154T180 154V170H0Z" fill="#4fa3d9"/>` +
      pad + tube(sp, "#c98a4b", 4) + `<circle cx="96" cy="100" r="49" fill="none" stroke="${K}" stroke-width="10"/><circle cx="96" cy="100" r="49" fill="none" stroke="#c98a4b" stroke-width="6"/>` + arcHL(96, 100, 49, 200, 250, 2) +
      `<circle cx="96" cy="100" r="11" fill="#6c7a82"/><circle cx="96" cy="100" r="4" fill="#d5dde1"/>` +
      `<path d="M0 22L106 34V44L0 32Z" fill="#a86f38"/><path d="M0 28L104 38V41L0 31Z" fill="#4fa3d9" ${NS}/>` +
      `<path d="M104 37C116 38 124 48 128 60L126 72C122 58 114 46 104 42Z" fill="#4fa3d9"/>` + line("M110 42C116 46 120 52 122 58", "#fff", 1.6, 'opacity=".7"') +
      dots([[132, 74, 2.5], [126, 80, 2], [136, 66, 1.8]], "#4fa3d9") +
      `<path d="${arcD(96, 100, 66, 300, 340)}" fill="none" stroke="#2f6fc4" stroke-width="3"/>` + head(158.6, 125.8, 70, 10, "#2f6fc4") +
      line("M30 160h18M100 162h16M150 158h14", "#fff", 2, 'opacity=".6"')));
}

{
  const body = "M50 30H130V150C130 166 112 172 104 178V192H76V178C68 172 50 166 50 150Z";
  let peb = "";
  [[58, 60, 6], [72, 58, 7], [88, 60, 6], [103, 58, 7], [118, 60, 6], [64, 70, 5], [80, 70, 6], [96, 70, 5], [112, 70, 6], [124, 70, 4]].forEach(([x, y, r]) => (peb += `<circle cx="${x}" cy="${y}" r="${r}" fill="#9aa0a6" stroke-width="1.2"/>`));
  let grav = [];
  for (let x = 54; x < 130; x += 6) grav.push([x, 82 + ((x * 7) % 9), 2.2]);
  for (let x = 57; x < 130; x += 6) grav.push([x, 90 + ((x * 3) % 5), 2]);
  add("water-filter", "Homemade water filter", "ecology", ["water filter", "filtration", "sand", "charcoal", "clean water"], [180, 232],
    `<defs><clipPath id="water-filter-c"><path d="${body}"/></clipPath></defs>` +
    G(`<path d="${body}" fill="#e6f4fb"/>` +
      `<g clip-path="url(#water-filter-c)"><rect x="40" y="32" width="100" height="22" fill="#a98b5b" opacity=".8" stroke-width="1"/>` + dots([[64, 42, 1.6], [96, 46, 1.4], [116, 40, 1.6], [80, 48, 1.2]], "#6b4528") +
      `<rect x="40" y="52" width="100" height="24" fill="#c9cfd2" stroke-width="1"/>${peb}` +
      `<rect x="40" y="76" width="100" height="20" fill="#d6d2c8" stroke-width="1"/>` + dots(grav, "#8a857c") +
      `<rect x="40" y="96" width="100" height="26" fill="#e8cf94" stroke-width="1"/>` + dots([[60, 104, 1], [76, 112, 1], [92, 104, 1], [108, 114, 1], [122, 106, 1], [68, 118, 1], [100, 120, 1]], "#b8924e") +
      `<rect x="40" y="122" width="100" height="20" fill="#2b2b2b" stroke-width="1"/><path d="M56 128l6 -3l5 4l-4 5l-7 -1ZM84 134l7 -3l4 5l-6 4ZM110 128l6 -2l3 5l-6 3Z" fill="#4a4a4a" stroke="none"/>` +
      `<rect x="40" y="142" width="100" height="60" fill="#fbfbf8" stroke-width="1"/>` + line("M56 152q8 -5 16 0t16 0t16 0t16 0M62 164q8 -5 16 0t16 0t16 0", "#d8dde0", 2) + `</g>` +
      `<path d="${body}" fill="none" stroke-width="2.4"/>` + `<rect x="46" y="26" width="88" height="7" rx="3" fill="#cfe6f2"/>` +
      `<rect x="54" y="36" width="5" height="110" rx="2.5" fill="#fff" opacity=".45" ${NS}/>` +
      `<path d="M90 198C88 202 87 204 90 206C93 204 92 202 90 198Z" fill="#4fa3d9" stroke-width="1.2"/>` +
      `<path d="M62 204L68 230H112L118 204" fill="#eaf6fd"/><path d="M65 216H115L112 230H68Z" fill="#7cc3ea" stroke-width="1.4"/>` + hl("M68 208L71 226H74L71 208Z", 0.6)));
}

add("oak-tree", "Oak tree", "ecology", ["tree", "oak", "plants", "habitat", "acorns"], [180, 180],
  G(sh(90, 170, 64, 6) +
    `<path d="M76 170C82 150 82 128 80 110L68 92L76 88L86 102L88 82H96L98 102L108 86L116 90L104 112C102 130 102 152 110 170Z" fill="#8a5a34"/>` +
    line("M88 120v24M96 132v20M84 150v14", "#6b4528", 1.6) + hl("M80 116C82 132 82 150 80 164H84C86 148 86 130 84 114Z", 0.25) +
    blob([[90, 62, 40], [54, 72, 28], [126, 72, 28], [64, 40, 26], [116, 40, 26], [90, 28, 26], [42, 96, 18], [138, 96, 18], [90, 92, 22], [66, 96, 18], [114, 96, 18]], "#2e7d4a") +
    dots([[80, 50, 20], [52, 66, 16], [64, 34, 15], [100, 28, 14], [118, 56, 14], [46, 92, 10], [86, 84, 12]], "#43a267") +
    dots([[72, 40, 7], [48, 62, 6], [90, 22, 6], [110, 46, 5], [78, 68, 5]], "#7cc48f") +
    `<g transform="translate(40 166)"><ellipse cx="0" cy="0" rx="4.5" ry="5.5" fill="#c98a4b"/><path d="M-6 -3A6 4 0 0 1 6 -3Z" fill="#8a5a34"/></g><g transform="translate(142 164) rotate(20)"><ellipse cx="0" cy="0" rx="4.5" ry="5.5" fill="#c98a4b"/><path d="M-6 -3A6 4 0 0 1 6 -3Z" fill="#8a5a34"/></g>` +
    line("M58 170l-2 -6M62 170l1 -7M120 170l-1 -6M124 170l2 -6", "#36905a", 1.8)));

add("green-roof", "Green roof building", "ecology", ["green roof", "plants", "rainwater", "insulation", "city"], [200, 160],
  G(`<circle cx="26" cy="24" r="12" fill="#f5c431"/>` + line("M26 6v-4M26 42v4M8 24h-4M44 24h4M13 11l-3 -3M39 11l3 -3", "#e0a81c", 2.6) +
    blob([[152, 18, 9], [164, 14, 11], [176, 19, 8]], "#fff", 3) + line("M154 32l-3 8M166 32l-3 8M178 30l-3 8M160 46l-3 8M172 46l-3 8", "#2f6fc4", 2) +
    `<rect x="0" y="148" width="200" height="8" rx="3" fill="#b8b2a6"/>` +
    `<rect x="30" y="76" width="140" height="74" fill="#f8eed6"/>` + dk("M150 76H170V150H150Z", 0.1) +
    [44, 76, 108, 140].map((x) => `<rect x="${x}" y="88" width="18" height="16" rx="2" fill="#bfe3f5"/>` + hl(`M${x + 2} ${90}h5v12h-5Z`, 0.6)).join("") +
    `<rect x="44" y="114" width="18" height="16" rx="2" fill="#bfe3f5"/><rect x="140" y="114" width="18" height="16" rx="2" fill="#bfe3f5"/><rect x="90" y="114" width="22" height="36" rx="2" fill="#2e7d4a"/><circle cx="106" cy="133" r="1.8" fill="#f5c431"/>` +
    `<rect x="26" y="72" width="148" height="5" fill="#33363a"/><rect x="26" y="66" width="148" height="6" fill="#9aa0a6"/>` + dots([[34, 69, 1.2], [50, 69, 1.2], [66, 69, 1.2], [82, 69, 1.2], [98, 69, 1.2], [114, 69, 1.2], [130, 69, 1.2], [146, 69, 1.2], [162, 69, 1.2]], "#55595c") +
    `<rect x="26" y="56" width="148" height="10" fill="#6b4528"/>` +
    blob([[44, 54, 9], [56, 50, 10], [118, 52, 9], [130, 48, 11], [142, 53, 8]], "#2e7d4a", 3) + dots([[52, 46, 4], [126, 44, 4]], "#5cb36f") +
    line("M72 56l-2 -9M76 56l1 -10M80 56l3 -8M88 56l-2 -8M92 56l1 -10M96 56l3 -8M152 56l-2 -8M156 56l1 -10M160 56l3 -8M104 56l-1 -8M166 56l2 -8", "#43a267", 2) +
    dots([[76, 45, 2.4], [92, 44, 2.4], [156, 44, 2.4]], "#f5c431") + dots([[84, 47, 2.2], [104, 47, 2.2], [164, 47, 2.2]], "#ee8f9b")));

/* ============================== PHYSICS ============================= */

add("pendulum", "Pendulum", "physics", ["pendulum", "swing", "period", "gravity", "motion"], [200, 180],
  `<defs>${rg("pendulum-b", "#f7d46a", "#c98f12")}</defs>` +
  G(sh(100, 174, 86, 4) + `<rect x="14" y="160" width="172" height="12" rx="3" fill="#c98a4b"/>` + hl("M16 161.5H184V164H16Z", 0.4) +
    `<rect x="26" y="16" width="10" height="146" fill="#a86f38"/><rect x="26" y="12" width="92" height="10" rx="2" fill="#a86f38"/>` + hl("M28 24H30.5V158H28ZM28 13.5H116V16H28Z", 0.35) +
    line(arcD(100, 22, 110, 115, 65), K, 1.6, 'stroke-dasharray="4 4" opacity=".6"') +
    line("M100 22L53.5 121.7M100 22V132", K, 1.4, 'opacity=".25"') + `<circle cx="53.5" cy="121.7" r="13" fill="#f5c431" opacity=".3"/><circle cx="100" cy="132" r="13" fill="#f5c431" opacity=".3"/>` +
    line("M100 22L146.5 121.7", K, 1.8) + `<circle cx="146.5" cy="121.7" r="13" fill="url(#pendulum-b)"/>` + hl("M139 117a8 8 0 0 1 8 -7a10 10 0 0 0 -6 9Z", 0.7) +
    `<circle cx="100" cy="22" r="4.5" fill="#d5dde1"/>` +
    line(arcD(100, 22, 130, 68, 88), "#c6362c", 3) + head(98, 152, 182, 10, "#c6362c")));

add("ramp-incline", "Inclined plane", "physics", ["inclined plane", "ramp", "simple machine", "friction", "angle"], [200, 140],
  G(`<rect x="4" y="120" width="192" height="8" rx="3" fill="#d9c49a"/>` +
    `<path d="M20 40V120H180Z" fill="#c98a4b"/>` + line("M30 70V112M40 80V112M60 100V114", "#a86f38", 1.4) + hl("M23 46V116H30V50Z", 0.3) +
    line("M20 110H30V120", K, 1.6) + line(arcD(180, 120, 30, 180, 153.4), K, 1.8) +
    `<g transform="translate(80 70) rotate(26.57)"><rect x="-16" y="-24" width="32" height="24" rx="2" fill="#c6362c"/>${hl("M-14 -22H14V-19H-14Z", 0.45)}${dk("M6 -24H16V0H6Z", 0.15)}</g>` +
    arrow(108, 72, 136, 86, "#2f6fc4", 6)));

add("force-arrows", "Forces on a box", "physics", ["forces", "free body diagram", "friction", "gravity", "push"], [200, 165],
  G(`<rect x="20" y="112" width="160" height="7" fill="#c98a4b"/>` + line("M30 119l-8 8M50 119l-8 8M70 119l-8 8M90 119l-8 8M110 119l-8 8M130 119l-8 8M150 119l-8 8M170 119l-8 8", "#a86f38", 1.6) +
    `<rect x="74" y="72" width="52" height="40" rx="3" fill="#e3b86a"/>` + hl("M77 75H123V79H77Z", 0.45) + dk("M114 72H126V112H114Z", 0.15) + line("M74 92H126", "#c9963e", 1.6) +
    arrow(100, 72, 100, 22, "#36905a", 8) + arrow(100, 112, 100, 160, "#2f6fc4", 8) +
    arrow(8, 88, 72, 88, "#c6362c", 8) + arrow(166, 104, 128, 104, "#f08a3c", 6)));

{
  let balls = "";
  const P = (t) => [16 + 23 * t, 126 - 4 * 96 * (t / 8) * (1 - t / 8)];
  for (let t = 0; t <= 8; t++) { const [x, y] = P(t); balls += `<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="#f08a3c" opacity="${t === 6 ? 1 : 0.4}"/>`; }
  const [bx, by] = P(6);
  add("projectile-path", "Projectile path", "physics", ["projectile", "trajectory", "parabola", "gravity", "motion"], [220, 150],
    G(`<rect x="0" y="132" width="220" height="10" rx="3" fill="#5cb36f"/>` + hl("M2 133.5H218V135.5H2Z", 0.35) +
      line("M16 126Q108 -66 200 126", K, 1.8, 'stroke-dasharray="5 5"') + line("M108 34V132", K, 1.2, 'stroke-dasharray="3 4" opacity=".5"') +
      balls + hl(`M${f(bx - 4)} ${f(by - 1)}a4 4 0 0 1 4 -4a6 6 0 0 0 -4 4Z`, 0.7) +
      arrow(16, 126, 33, 92, "#36905a", 4) + arrow(108, 30, 128, 30, "#36905a", 4) + arrow(177, 84, 191, 108, "#36905a", 4)));
}

{
  const y0 = 118, h = 58, t = 9, s = 27, D = [20, -12], n = 7, xs = [...Array(n)].map((_, i) => 14 + i * s), th = Array(n).fill(0);
  const R = (p, v, a) => [p[0] + v[0] * Math.cos(a) - v[1] * Math.sin(a), p[1] + v[0] * Math.sin(a) + v[1] * Math.cos(a)];
  th[3] = Math.asin((s - t) / h);
  for (let i = 2; i >= 0; i--) {
    const g = (m) => { const C = R([xs[i] + t, y0], [0, -h], m), BL = R([xs[i + 1] + t, y0], [-t, 0], th[i + 1]), u = [Math.sin(th[i + 1]), -Math.cos(th[i + 1])]; return u[0] * (C[1] - BL[1]) - u[1] * (C[0] - BL[0]); };
    let lo = th[i + 1], hi = 1.5; const sl = Math.sign(g(lo));
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (Math.sign(g(m)) === sl) lo = m; else hi = m; }
    th[i] = lo;
  }
  let out = "";
  for (let i = 0; i < n; i++) {
    const P = [xs[i] + t, y0], a = th[i], c = (v) => R(P, v, a), BL = c([-t, 0]), BR = P, TR = c([0, -h]), TL = c([-t, -h]), add2 = (p) => [p[0] + D[0], p[1] + D[1]];
    const fp = (u, v) => [BR[0] + u * (TR[0] - BR[0]) + v * D[0], BR[1] + u * (TR[1] - BR[1]) + v * D[1]];
    out += `<polygon points="${pts([BR, TR, add2(TR), add2(BR)])}" fill="#fffdf6"/><polygon points="${pts([TL, TR, add2(TR), add2(TL)])}" fill="#f1ebdc"/><polygon points="${pts([BL, BR, TR, TL])}" fill="#d9d1bd"/>`;
    const m1 = fp(0.5, 0.08), m2 = fp(0.5, 0.92);
    out += `<path d="M${pts([m1])}L${pts([m2])}" stroke-width="1.4"/>`;
    out += [[0.62, 0.25], [0.75, 0.5], [0.88, 0.75], [0.14, 0.28], [0.36, 0.72]].map(([u, v]) => { const p = fp(u, v); return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.3" fill="${K}" ${NS}/>`; }).join("");
  }
  add("dominoes", "Falling dominoes", "physics", ["dominoes", "chain reaction", "energy", "momentum", "potential energy"], [220, 135],
    G(`<path d="M0 118H200L220 106V112L200 126H0Z" fill="#c98a4b"/>` + hl("M2 119.5H199L216 109V110.5L199 121.5H2Z", 0.3) + out +
      line("M12 76C14 66 22 60 32 60", "#c6362c", 3) + head(40, 61, 5, 9, "#c6362c")));
}

{
  const cx = 80, yA = 24, yB = 128, rx = 22, ry = 6, turns = 9, spt = 16, N = turns * spt;
  let back = "", front = "", prevF = null, prev = null;
  for (let i = 0; i <= N; i++) {
    const ph = (i / spt) * 2 * Math.PI, x = f(cx + rx * Math.cos(ph)), y = f(yA + ((yB - yA) * i) / N + ry * Math.sin(ph)), p = x + " " + y;
    if (prev) {
      const fr = Math.sin(ph - Math.PI / spt) > 0;
      if (fr !== prevF) { if (fr) front += "M" + prev; else back += "M" + prev; }
      if (fr) front += "L" + p; else back += "L" + p;
      prevF = fr;
    }
    prev = p;
  }
  let ticks = "";
  for (let y = 24; y <= 180; y += 8) ticks += `M134 ${y}h${(y - 24) % 40 ? 5 : 9}`;
  add("spring-coil", "Spring with hanging mass", "physics", ["spring", "elastic", "Hooke's law", "stretch", "force"], [160, 196],
    `<defs>${lg("spring-coil-m", "#c3ccd2", "#5b676e", 1, 0)}</defs>` +
    G(`<rect x="34" y="6" width="92" height="12" rx="2" fill="#a86f38"/>` + hl("M36 7.5H124V10H36Z", 0.35) + tube("M80 18V24", "#9aa6ad", 3) +
      tube(back, "#7d8a92", 3.2) + tube(front, "#c3ccd2", 3.2, "#fff") + tube("M80 128V140", "#9aa6ad", 3) +
      `<path d="M60 148H100V186H60Z" fill="url(#spring-coil-m)"/><ellipse cx="80" cy="148" rx="20" ry="5" fill="#d5dde1"/><ellipse cx="80" cy="186" rx="20" ry="5" fill="#5b676e"/>` + line("M60 160Q80 166 100 160M60 173Q80 179 100 173", K, 1.5) + hl("M64 152H69V182H64Z", 0.35) +
      `<rect x="128" y="20" width="16" height="164" rx="2" fill="#f5c431"/>` + line(ticks, K, 1.2)));
}

{
  const P = [100, 38], a = rad(-8), H = 72;
  const LE = [P[0] - H * Math.cos(a), P[1] - H * Math.sin(a)], RE = [P[0] + H * Math.cos(a), P[1] + H * Math.sin(a)];
  const pan = (e) => { const x = f(e[0]), y = f(e[1] + 58); return { s: line(`M${f(e[0])} ${f(e[1])}L${x - 24} ${y}M${f(e[0])} ${f(e[1])}L${x + 24} ${y}`, K, 1.4) + `<path d="M${x - 27} ${y}Q${x} ${y + 20} ${x + 27} ${y}Z" fill="#e0b84a"/>` + hl(`M${x - 22} ${y + 2}Q${x - 12} ${y + 8} ${x - 4} ${y + 9}Q${x - 14} ${y + 5} ${x - 22} ${y + 2}Z`, 0.5), x: +x, y: +y }; };
  const L = pan(LE), Rr = pan(RE);
  add("balance-scale", "Balance scale", "physics", ["balance", "scale", "mass", "weight", "compare"], [200, 172],
    G(sh(100, 166, 50, 4) + `<path d="M68 164L82 148H118L132 164Z" fill="#a86f38"/>` + `<rect x="96" y="38" width="8" height="112" fill="#c98a4b"/>` + hl("M97.5 42H99.5V146H97.5Z", 0.4) +
      line(arcD(100, 38, 46, 75, 105), K, 1.6) + line("M100 38L106.4 83.5", "#c6362c", 2.4) +
      L.s + Rr.s +
      `<g transform="rotate(-8 100 38)"><rect x="26" y="34" width="148" height="8" rx="4" fill="#e0b84a"/>${hl("M30 35.5H170V37.5H30Z", 0.5)}</g>` +
      `<circle cx="100" cy="38" r="6" fill="#f5c431"/>` + dots([[f(LE[0]), f(LE[1]), 2.5], [f(RE[0]), f(RE[1]), 2.5]], K) +
      `<rect x="${L.x - 15}" y="${L.y - 14}" width="12" height="14" rx="2" fill="#c98f12"/><rect x="${L.x - 1}" y="${L.y - 20}" width="14" height="20" rx="2" fill="#c98f12"/><rect x="${L.x - 13}" y="${L.y - 17}" width="8" height="3" rx="1" fill="#e0a81c"/><rect x="${L.x + 1}" y="${L.y - 23}" width="10" height="3" rx="1" fill="#e0a81c"/>` +
      `<circle cx="${Rr.x}" cy="${Rr.y - 9}" r="10" fill="#d9372d"/>` + tube(`M${Rr.x} ${Rr.y - 19}l2 -6`, "#8a5a34", 1.5) + `<path d="M${Rr.x + 2} ${Rr.y - 22}q8 -6 12 0q-6 4 -12 0Z" fill="#5cb36f" stroke-width="1.4"/>` + hl(`M${Rr.x - 6} ${Rr.y - 12}a5 5 0 0 1 4 -5a7 7 0 0 0 -2 6Z`, 0.6)));
}

add("floating-boat", "Floating boat", "physics", ["buoyancy", "floating", "boat", "density", "water"], [200, 150],
  G(`<rect x="14" y="22" width="172" height="118" rx="6" fill="#eef8fd"/>` + `<rect x="15" y="64" width="170" height="75" rx="5" fill="#a9d8f3" ${NS}/>` +
    tube("M100 58V12", "#8a5a34", 2) + `<path d="M103 14L103 54H134Z" fill="#fff8e1"/><path d="M97 18L97 52H76Z" fill="#f5c431"/><path d="M100 12L112 8L100 4Z" fill="#c6362c" stroke-width="1.4"/>` +
    `<path d="M58 56H144L130 84H72Z" fill="#c6362c"/><path d="M62 60H140L138 64H64Z" fill="#fff" ${NS}/>` + dk("M120 56H144L130 84H116Z", 0.15) +
    `<rect x="15" y="66" width="170" height="73" rx="5" fill="#2f8fd0" opacity=".38" ${NS}/>` + line("M15 66H185", "#2f6fc4", 2) + line("M30 72h20M150 72h22", "#fff", 2, 'opacity=".7"') +
    `<path d="M24 139C30 130 40 130 46 139ZM150 139C156 132 168 132 172 139Z" fill="#9aa0a6" stroke-width="1.4"/>` +
    `<g fill="none" stroke="#fff" stroke-width="1.4"><circle cx="40" cy="110" r="3"/><circle cx="44" cy="98" r="2"/><circle cx="160" cy="116" r="2.5"/></g>` +
    `<rect x="14" y="22" width="172" height="118" rx="6" fill="none" stroke-width="2.4"/>` + hl("M20 28H25V134H20Z", 0.5)));

export default A;
