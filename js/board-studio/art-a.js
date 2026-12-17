// Science Fair Board Studio - illustration library A
// Volcano, botany, electricity, astronomy, weather, chemistry, magnets, sound.
// Original drawings. Each entry: { id, name, cat, tags, vb:[w,h], svg:"inner markup" }.
// Shared style: ink outline #263a2e, base fill + darker shade + soft white highlight.

const K = "#263a2e";
const st = (w) => ` stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const O = st(2.5), O2 = st(2), O1 = st(1.5);
const r = (n) => Math.round(n * 10) / 10;
const sh = (cx, cy, rx, ry = 5) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#12301e" opacity=".14"/>`;
const stops = (s) => s.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ""}/>`).join("");
const lin = (id, s, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;
const rad = (id, s, cx = 0.38, cy = 0.34, rr = 0.72) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${rr}">${stops(s)}</radialGradient>`;
// line drawn with an ink outline underneath
const tube = (d, w, col) => `<path d="${d}" fill="none"${st(w + 2.5)}/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// puffy cloud: one merged ink silhouette, dark base, lighter top-left
const cloud = (L, dark, light, o = 2.5) =>
  `<g fill="${K}">${L.map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s + o}"/>`).join("")}</g>` +
  `<g fill="${dark}">${L.map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s}"/>`).join("")}</g>` +
  `<g fill="${light}">${L.map(([x, y, s]) => `<circle cx="${x - 2}" cy="${y - 3}" r="${r(Math.max(s - 3.7, 1))}"/>`).join("")}</g>`;
const star5 = (cx, cy, R, ri, fill, extra = "") => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? ri : R; p.push(r(cx + q * Math.cos(a)) + "," + r(cy + q * Math.sin(a))); }
  return `<polygon points="${p.join(" ")}" fill="${fill}"${extra}/>`;
};
const spark = (x, y, s, fill, op = 1) => `<path d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${fill}" opacity="${op}"/>`;
const drop = (x, y, s, fill, w = 2) => `<path d="M${x} ${r(y - s * 1.7)}Q${r(x + s * 1.1)} ${r(y - s * 0.3)} ${x + s} ${r(y + s * 0.25)}A${s} ${s} 0 0 1 ${x - s} ${r(y + s * 0.25)}Q${r(x - s * 1.1)} ${r(y - s * 0.3)} ${x} ${r(y - s * 1.7)}Z" fill="${fill}"${st(w)}/><ellipse cx="${r(x - s * 0.35)}" cy="${r(y - s * 0.1)}" rx="${r(s * 0.22)}" ry="${r(s * 0.4)}" fill="#fff" opacity=".6"/>`;
const rays = (cx, cy, r1, r2, n, a0, col, w, from = 0, to = 360) => {
  let s = "";
  for (let i = 0; i < n; i++) { const a = (a0 + (i * 360) / n) * Math.PI / 180, dg = (a0 + (i * 360) / n) % 360; if (dg < from || dg > to) continue;
    s += `M${r(cx + r1 * Math.cos(a))} ${r(cy + r1 * Math.sin(a))}L${r(cx + r2 * Math.cos(a))} ${r(cy + r2 * Math.sin(a))}`; }
  return `<path d="${s}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
};
// straight arrow with a triangle head
const arrow = (x0, y0, x1, y1, col, w = 3, dash = "", hd = 7) => {
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, bx = x1 - ux * hd, by = y1 - uy * hd;
  return `<path d="M${x0} ${y0}L${r(bx + ux * 1)} ${r(by + uy * 1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>` +
    `<polygon points="${x1},${y1} ${r(bx - uy * hd * 0.6)},${r(by + ux * hd * 0.6)} ${r(bx + uy * hd * 0.6)},${r(by - ux * hd * 0.6)}" fill="${col}"/>`;
};
// paperclip (about 12 x 32) at x,y rotated
const clip = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${tube("M4 9V21a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0 -8 0V25a5 5 0 0 0 10 0V11", 2.2, "#b8c2c8")}</g>`;
const silver = (id, v = false) => lin(id, [[0, "#8c979e"], [0.45, "#eef2f4"], [0.6, "#d3dade"], [1, "#7d878e"]], v ? 0 : 1, v ? 1 : 0);

export default [
  // ===================== VOLCANO =====================
  {
    id: "volcano-erupting", name: "Erupting volcano", cat: "volcano", tags: ["volcano", "lava", "eruption", "ash", "magma"], vb: [200, 160],
    svg: `${sh(100, 150, 92, 7)}
<path d="M89 62Q84 48 88 34L112 32Q116 48 111 62Z" fill="#8e979c"${O}/>
${cloud([[100, 34, 14], [80, 30, 15], [120, 28, 16], [64, 38, 11], [138, 40, 11], [96, 18, 14], [114, 14, 11]], "#7d868c", "#a9b1b5")}
<path d="M92 60Q72 30 56 54" fill="none" stroke="#e8622a" stroke-width="2.2" stroke-dasharray="3 4" stroke-linecap="round"/>
<path d="M108 60Q132 24 148 48" fill="none" stroke="#e8622a" stroke-width="2.2" stroke-dasharray="3 4" stroke-linecap="round"/>
<circle cx="55" cy="58" r="5.5" fill="#f07a2a"${O2}/><circle cx="149" cy="52" r="4.5" fill="#f07a2a"${O2}/><circle cx="40" cy="76" r="3" fill="#d9452b"${O1}/>
<path d="M14 146L78 64Q100 57 122 64L186 146Z" fill="#9a7559"/>
<path d="M104 60Q114 60 122 64L186 146H124Q132 112 114 88Q104 74 104 60Z" fill="#7d5c45"/>
<path d="M30 140L80 70L86 70L44 140Z" fill="#fff" opacity=".16"/>
<path d="M14 146L78 64Q100 57 122 64L186 146Z" fill="none"${O}/>
<path d="M58 120l8 -3M70 104l7 -2M140 118l-8 -3M128 100l-7 -2M150 134l-9 -2" stroke="#5e4433" stroke-width="2" stroke-linecap="round"/>
<path d="M84 64Q86 82 74 96Q62 108 68 122Q76 128 80 116Q82 104 92 92Q100 78 98 65Z" fill="#f07a2a"${O2}/>
<path d="M91 68Q90 84 80 98Q73 108 75 117" fill="none" stroke="#f5c431" stroke-width="3" stroke-linecap="round"/>
<path d="M108 64Q112 80 124 90Q134 100 131 112Q137 116 139 106Q140 92 127 80Q117 70 116 63Z" fill="#e8622a"${O2}/>
<path d="M112 66Q116 80 126 88" fill="none" stroke="#f5c431" stroke-width="2.5" stroke-linecap="round"/>
<ellipse cx="100" cy="62" rx="21" ry="5" fill="#f07a2a"${O2}/><ellipse cx="100" cy="61" rx="12" ry="2.5" fill="#f5c431"/>
<path d="M6 147Q22 132 40 138Q54 130 70 147Z" fill="#43a267"${O2}/><path d="M128 147Q146 130 164 138Q180 132 194 147Z" fill="#36905a"${O2}/>
<path d="M18 140Q26 136 34 139M140 139Q148 135 156 138" stroke="#7fd197" stroke-width="2" fill="none" stroke-linecap="round"/>`
  },
  {
    id: "volcano-cross-section", name: "Volcano cross-section", cat: "volcano", tags: ["volcano", "cross section", "magma chamber", "vent", "layers", "diagram"], vb: [200, 160],
    svg: `<rect x="10" y="98" width="180" height="54" rx="6" fill="#c19670"/>
<path d="M10 114Q60 110 100 115T190 113V128H10Z" fill="#a98262"/><path d="M10 128H190V146a6 6 0 0 1 -6 6H16a6 6 0 0 1 -6 -6Z" fill="#8a6649"/>
<rect x="10" y="98" width="180" height="54" rx="6" fill="none"${O}/>
<path d="M22 100L84 38H116L178 100Z" fill="#b08a68"/><path d="M40 100L88 48H112L160 100Z" fill="#94704f"/>
<path d="M58 100L92 60H108L142 100Z" fill="#b08a68"/><path d="M76 100L96 74H104L124 100Z" fill="#94704f"/>
<path d="M30 96L82 42L86 42L38 96Z" fill="#fff" opacity=".18"/>
<path d="M22 100L84 38H116L178 100Z" fill="none"${O}/>
<path d="M95 126L96 38H104L105 126Z" fill="#f07a2a"${O2}/><path d="M100 124V42" stroke="#f5c431" stroke-width="3" stroke-linecap="round"/>
<path d="M104 86Q120 76 133 56L141 61Q128 82 104 95Z" fill="#f07a2a"${O2}/><path d="M106 90Q122 80 136 60" fill="none" stroke="#f5c431" stroke-width="2" stroke-linecap="round"/>
<path d="M137 58Q146 66 150 76Q154 82 158 80Q156 70 141 60Z" fill="#e8622a"${O1}/>
<ellipse cx="100" cy="134" rx="48" ry="13" fill="#d9452b"${O}/><ellipse cx="98" cy="132" rx="34" ry="7.5" fill="#f07a2a"/><ellipse cx="94" cy="130" rx="18" ry="3.5" fill="#f5c431"/>
<circle cx="74" cy="136" r="2" fill="#ffe08a"/><circle cx="124" cy="134" r="2.5" fill="#ffe08a"/>
<ellipse cx="100" cy="38" rx="8" ry="2.5" fill="#f5c431"${O1}/>
${cloud([[100, 24, 9], [88, 20, 8], [112, 18, 9], [100, 10, 7]], "#7d868c", "#a9b1b5", 2)}
<path d="M62 98l6 -6M150 108l10 2M28 140l12 -2M160 140l12 1" stroke="#6e523f" stroke-width="1.8" stroke-linecap="round"/>`
  },
  {
    id: "magma-chamber", name: "Magma chamber", cat: "volcano", tags: ["magma", "chamber", "underground", "volcano", "molten rock"], vb: [200, 160],
    svg: `<defs>${rad("magma-chamber-g1", [[0, "#ffe27a"], [0.45, "#f5902c"], [1, "#c8352a"]], 0.5, 0.55, 0.62)}</defs>
<rect x="8" y="40" width="184" height="112" rx="10" fill="#cfab83"/>
<path d="M8 66Q50 60 100 67T192 64V98H8Z" fill="#b48b66"/>
<path d="M8 98Q60 92 110 100T192 96V142a10 10 0 0 1 -10 10H18a10 10 0 0 1 -10 -10Z" fill="#8f6b4f"/>
<path d="M8 48a8 8 0 0 1 8 -8H184a8 8 0 0 1 8 8V50H8Z" fill="#43a267"/>
<rect x="8" y="40" width="184" height="112" rx="10" fill="none"${O}/>
<path d="M62 42L88 16H112L138 42Z" fill="#9a7559"${O2}/><path d="M104 16H112L138 42H116Z" fill="#7d5c45"/><path d="M62 42L88 16H112L138 42Z" fill="none"${O2}/>
<path d="M96 104Q92 64 97 16H103Q108 64 104 104Z" fill="#f07a2a"${O2}/><path d="M100 98Q98 60 100 22" fill="none" stroke="#f5c431" stroke-width="2.5" stroke-linecap="round"/>
<path d="M140 118Q160 112 182 116L182 122Q160 120 140 126Z" fill="#f07a2a"${O1}/>
<path d="M44 122Q40 98 74 96Q100 84 128 96Q164 98 158 124Q154 146 100 146Q48 146 44 122Z" fill="url(#magma-chamber-g1)"${O}/>
<path d="M58 118Q60 104 80 102" fill="none" stroke="#fff3b0" stroke-width="3" stroke-linecap="round" opacity=".8"/>
<g fill="none" stroke="#fff8e1" stroke-width="1.6" opacity=".85"><circle cx="86" cy="126" r="4"/><circle cx="112" cy="116" r="3"/><circle cx="128" cy="132" r="5"/><circle cx="70" cy="134" r="2.5"/><circle cx="100" cy="104" r="2.5"/></g>
<g fill="#6e523f"><ellipse cx="30" cy="80" rx="4" ry="2.5"/><ellipse cx="168" cy="82" rx="5" ry="3"/><ellipse cx="24" cy="128" rx="5" ry="3"/><ellipse cx="176" cy="138" rx="4" ry="2.5"/><ellipse cx="150" cy="56" rx="3.5" ry="2"/><ellipse cx="46" cy="58" rx="3.5" ry="2"/></g>
<circle cx="100" cy="10" r="5" fill="#a9b1b5"${O1}/><circle cx="108" cy="6" r="4" fill="#a9b1b5"${O1}/>`
  },
  {
    id: "lava-flow", name: "Lava flow", cat: "volcano", tags: ["lava", "flow", "basalt", "molten", "crust"], vb: [200, 160],
    svg: `${sh(100, 146, 90, 7)}
<path d="M8 120Q14 70 60 56Q120 36 192 52V128Q150 146 90 144Q30 142 8 120Z" fill="#5d4f48"${O}/>
<path d="M60 56Q120 36 192 52V62Q120 48 64 66Q28 80 14 112Q14 72 60 56Z" fill="#776860"/>
<defs><clipPath id="lava-flow-c1"><path d="M8 120Q14 70 60 56Q120 36 192 52V128Q150 146 90 144Q30 142 8 120Z"/></clipPath></defs><g clip-path="url(#lava-flow-c1)"><path d="M196 46Q140 54 108 74Q78 92 12 112L22 136Q86 114 118 96Q146 80 192 74Z" fill="#e8622a"${O}/>
<path d="M190 60Q140 64 112 84Q82 102 18 124" fill="none" stroke="#f5a03a" stroke-width="10" stroke-linecap="round"/>
<path d="M188 60Q142 64 114 84Q84 102 22 123" fill="none" stroke="#ffd85a" stroke-width="3.5" stroke-linecap="round"/>
<g fill="#3a2d28"${O1}><path d="M150 62l14 -3l6 6l-10 5Z"/><path d="M120 80l12 -5l5 7l-11 5Z"/><path d="M88 98l11 -4l4 7l-11 4Z"/><path d="M56 110l10 -3l3 6l-10 4Z"/><path d="M170 68l10 -2l2 5l-9 2Z"/></g>
<path d="M30 126q6 -6 12 0M44 120q6 -6 12 0M140 82q6 -6 12 0" fill="none" stroke="#c8352a" stroke-width="2" stroke-linecap="round"/></g><path d="M8 120Q14 70 60 56Q120 36 192 52V128Q150 146 90 144Q30 142 8 120Z" fill="none"${O}/>
${cloud([[34, 104, 7], [44, 98, 8], [56, 102, 6]], "#d3d9dc", "#f4f6f7", 2)}
${cloud([[130, 66, 5], [138, 60, 6], [146, 64, 5]], "#d3d9dc", "#f4f6f7", 2)}
<g${O2}><path d="M150 112q10 -12 22 -4q6 8 -4 12h-16Z" fill="#4a3e39"/><path d="M40 136q6 -9 14 -4q4 6 -2 9h-10Z" fill="#4a3e39"/><path d="M162 40q8 -10 18 -2l2 8h-18Z" fill="#776860"/></g>
<path d="M156 108q5 -4 10 -2M44 132q3 -3 7 -2" stroke="#8a7a72" stroke-width="2" fill="none" stroke-linecap="round"/>`
  },
  {
    id: "volcanic-rocks", name: "Volcanic rocks", cat: "volcano", tags: ["rocks", "obsidian", "pumice", "basalt", "scoria", "igneous"], vb: [200, 160],
    svg: `${sh(52, 132, 34, 5)}${sh(150, 134, 28, 5)}${sh(104, 146, 26, 4)}${sh(102, 92, 26, 4)}
<polygon points="20,124 34,80 62,66 82,92 72,128" fill="#2a2c38"${O}/>
<polygon points="34,80 62,66 56,98" fill="#4a4f68"/><polygon points="56,98 82,92 72,128" fill="#1b1c26"/><polygon points="20,124 34,80 56,98 44,126" fill="#33364a"/>
<polygon points="20,124 34,80 62,66 82,92 72,128" fill="none"${O}/>
<path d="M38 86L52 76M60 74l4 4M28 112l6 -14" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
<path d="M80 64Q78 40 100 36Q126 34 128 58Q130 84 104 88Q80 88 80 64Z" fill="#dcd6c8"${O}/>
<path d="M84 74Q100 88 124 72Q122 86 104 88Q86 88 84 74Z" fill="#c2baa8"/>
<g fill="#aea591"><ellipse cx="94" cy="50" rx="3" ry="2"/><ellipse cx="108" cy="46" rx="2" ry="1.5"/><ellipse cx="118" cy="58" rx="3" ry="2.2"/><ellipse cx="100" cy="64" rx="2.4" ry="1.6"/><ellipse cx="88" cy="66" rx="2" ry="1.4"/><ellipse cx="110" cy="76" rx="3" ry="2"/><ellipse cx="120" cy="44" rx="1.6" ry="1.2"/><ellipse cx="96" cy="78" rx="1.8" ry="1.2"/><ellipse cx="106" cy="56" rx="1.5" ry="1.1"/></g>
<path d="M88 48Q92 40 102 39" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>
<polygon points="128,70 139,62 161,62 172,70 172,122 161,130 139,130 128,122" fill="#5a6168"/>
<polygon points="128,70 139,78 139,130 128,122" fill="#717980"/><polygon points="161,78 172,70 172,122 161,130" fill="#41474d"/>
<polygon points="128,70 139,62 161,62 172,70 161,78 139,78" fill="#8c949b"${O2}/>
<polygon points="128,70 139,62 161,62 172,70 172,122 161,130 139,130 128,122" fill="none"${O}/>
<path d="M139 78V130M161 78V130M139 98H161M128 92L139 100M161 110L172 102" stroke="${K}" stroke-width="1.5" fill="none"/>
<path d="M134 76V116" stroke="#fff" stroke-width="2" opacity=".3" stroke-linecap="round"/>
<path d="M82 128Q80 108 102 106Q126 106 126 126Q126 146 104 146Q84 146 82 128Z" fill="#a24a36"${O}/>
<path d="M86 134Q104 148 124 132Q120 146 104 146Q88 146 86 134Z" fill="#7d3527"/>
<g fill="#5e261b"><circle cx="94" cy="120" r="2.5"/><circle cx="108" cy="116" r="2"/><circle cx="116" cy="128" r="3"/><circle cx="100" cy="132" r="2.2"/><circle cx="92" cy="138" r="1.6"/><circle cx="112" cy="140" r="1.8"/></g>
<path d="M90 114Q96 108 104 108" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".55"/>`
  },
  {
    id: "ash-cloud", name: "Volcanic ash cloud", cat: "volcano", tags: ["ash", "plume", "eruption", "cloud", "volcano"], vb: [200, 160],
    svg: `${sh(100, 154, 64, 5)}
${cloud([[100, 112, 10], [98, 100, 13], [103, 86, 16], [96, 70, 20], [112, 58, 22], [80, 54, 21], [128, 46, 22], [60, 46, 17], [146, 36, 17], [96, 36, 23], [118, 28, 19], [72, 30, 17], [160, 50, 12], [44, 58, 11]], "#6d757a", "#939ba0")}
<g fill="#b4bbbf"><circle cx="90" cy="28" r="8"/><circle cx="114" cy="22" r="6"/><circle cx="70" cy="26" r="5"/><circle cx="140" cy="32" r="5"/></g>
<polygon points="122,58 112,74 119,74 112,88 130,70 122,70 128,58" fill="#f5c431"${O1}/>
<g fill="#7d868c"><circle cx="40" cy="76" r="1.6"/><circle cx="48" cy="86" r="1.4"/><circle cx="36" cy="92" r="1.2"/><circle cx="54" cy="98" r="1.5"/><circle cx="160" cy="70" r="1.6"/><circle cx="168" cy="82" r="1.4"/><circle cx="154" cy="88" r="1.3"/><circle cx="164" cy="98" r="1.5"/><circle cx="44" cy="108" r="1.2"/><circle cx="170" cy="110" r="1.2"/></g>
<path d="M40 154L84 114Q100 110 116 114L160 154Z" fill="#9a7559"/><path d="M104 112Q112 112 116 114L160 154H122Q124 130 104 112Z" fill="#7d5c45"/>
<path d="M40 154L84 114Q100 110 116 114L160 154Z" fill="none"${O}/>
<ellipse cx="100" cy="114" rx="15" ry="3.5" fill="#f07a2a"${O2}/>`
  },

  // ===================== BOTANY =====================
  {
    id: "seedling-pot", name: "Seedling in a pot", cat: "botany", tags: ["seedling", "plant", "pot", "sprout", "growth"], vb: [160, 160],
    svg: `${sh(80, 152, 40, 5)}
${tube("M80 94Q77 72 82 48", 5, "#3e9a57")}
<path d="M79 70Q56 52 42 64Q58 82 79 70Z" fill="#5cb874"${O2}/><path d="M79 70Q60 70 47 64" fill="none" stroke="#2e7d4a" stroke-width="1.6" stroke-linecap="round"/>
<path d="M50 66Q60 58 70 63" fill="none" stroke="#c8ecd2" stroke-width="2" stroke-linecap="round"/>
<path d="M81 58Q104 38 120 52Q102 72 81 58Z" fill="#4fae6c"${O2}/><path d="M81 58Q100 56 115 52" fill="none" stroke="#2e7d4a" stroke-width="1.6" stroke-linecap="round"/>
<path d="M92 50Q102 44 110 46" fill="none" stroke="#c8ecd2" stroke-width="2" stroke-linecap="round"/>
<path d="M82 49Q72 34 82 20Q93 34 82 49Z" fill="#6cc684"${O2}/><path d="M82 46V26" stroke="#2e7d4a" stroke-width="1.4" stroke-linecap="round"/>
<path d="M44 108H116L106 150H54Z" fill="#c9653a"/><path d="M96 108H116L106 150H90Z" fill="#a84f2c"/><path d="M52 112H60L64 146H58Z" fill="#fff" opacity=".22"/>
<path d="M44 108H116L106 150H54Z" fill="none"${O}/>
<rect x="38" y="92" width="84" height="17" rx="3" fill="#d9774a"${O}/><rect x="42" y="95" width="30" height="4" rx="2" fill="#fff" opacity=".3"/><path d="M100 95H118V106H100Z" fill="#b85a33" opacity=".7"/>
<ellipse cx="80" cy="94" rx="36" ry="4.5" fill="#5b3f2e"${O2}/>
<circle cx="66" cy="94" r="1.3" fill="#8a6a52"/><circle cx="96" cy="95" r="1.3" fill="#8a6a52"/>`
  },
  {
    id: "plant-life-cycle", name: "Plant life cycle", cat: "botany", tags: ["life cycle", "seed", "sprout", "plant", "flower", "cycle"], vb: [200, 170],
    svg: (() => {
      const cx = 100, cy = 85, R = 58;
      let arrows = "";
      for (const [a0, a1] of [[-60, -30], [30, 60], [120, 150], [210, 240]]) {
        const p = (a) => [cx + R * Math.cos(a * Math.PI / 180), cy + R * Math.sin(a * Math.PI / 180)];
        const [x0, y0] = p(a0), [x1, y1] = p(a1), A = a1 * Math.PI / 180;
        const tx = -Math.sin(A), ty = Math.cos(A), nx = Math.cos(A), ny = Math.sin(A);
        arrows += `<path d="M${r(x0)} ${r(y0)}A${R} ${R} 0 0 1 ${r(x1)} ${r(y1)}" fill="none" stroke="#36905a" stroke-width="4" stroke-linecap="round"/>`;
        arrows += `<polygon points="${r(x1 + tx * 7)},${r(y1 + ty * 7)} ${r(x1 - tx * 2 + nx * 6)},${r(y1 - ty * 2 + ny * 6)} ${r(x1 - tx * 2 - nx * 6)},${r(y1 - ty * 2 - ny * 6)}" fill="#36905a"/>`;
      }
      return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#e6f2e9" opacity=".7"/>${arrows}
${sh(100, 36, 14, 3)}<ellipse cx="100" cy="27" rx="12" ry="8.5" fill="#a8693a"${O2} transform="rotate(-12 100 27)"/><path d="M96 22q4 -3 8 0" stroke="#f1e3c3" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="95" cy="25" rx="3" ry="1.8" fill="#fff" opacity=".35"/>
<ellipse cx="158" cy="104" rx="16" ry="4" fill="#8a5a3b"${O1}/>
${tube("M158 92Q156 100 160 108M158 98L150 104M159 102L166 106", 2, "#f1e3c3")}
${tube("M160 82Q162 74 158 68Q154 64 150 68", 3, "#5cb874")}
<ellipse cx="158" cy="88" rx="9" ry="7" fill="#a8693a"${O2}/><path d="M152 86q6 -5 12 0" stroke="#7d4a27" stroke-width="1.5" fill="none"/>
<ellipse cx="100" cy="148" rx="20" ry="5" fill="#8a5a3b"${O1}/>
${tube("M100 146V122", 3, "#3e9a57")}
<path d="M100 134Q88 124 82 130Q90 140 100 134Z" fill="#5cb874"${O1}/><path d="M100 128Q112 116 119 123Q110 134 100 128Z" fill="#4fae6c"${O1}/><path d="M100 122Q95 112 100 106Q106 112 100 122Z" fill="#6cc684"${O1}/>
<ellipse cx="42" cy="110" rx="18" ry="4.5" fill="#8a5a3b"${O1}/>
${tube("M42 108V72", 3, "#3e9a57")}
<path d="M42 98Q30 88 24 94Q32 104 42 98Z" fill="#5cb874"${O1}/><path d="M42 90Q54 80 60 87Q52 96 42 90Z" fill="#4fae6c"${O1}/>
<g fill="#f28cb1"${O1}><circle cx="42" cy="58" r="6"/><circle cx="52" cy="65" r="6"/><circle cx="48" cy="76" r="6"/><circle cx="36" cy="76" r="6"/><circle cx="32" cy="65" r="6"/></g>
<circle cx="42" cy="68" r="5.5" fill="#f5c431"${O1}/><circle cx="40.5" cy="66.5" r="1.8" fill="#fff" opacity=".6"/>`;
    })()
  },
  {
    id: "leaf-veins", name: "Leaf with veins", cat: "botany", tags: ["leaf", "veins", "midrib", "plant", "photosynthesis"], vb: [200, 160],
    svg: (() => {
      const P0 = [24, 136], P1 = [110, 92], P2 = [182, 22];
      const B = (t) => [0, 1].map((k) => (1 - t) ** 2 * P0[k] + 2 * (1 - t) * t * P1[k] + t * t * P2[k]);
      const D = (t) => { const d = [0, 1].map((k) => 2 * (1 - t) * (P1[k] - P0[k]) + 2 * t * (P2[k] - P1[k])); const L = Math.hypot(...d); return [d[0] / L, d[1] / L]; };
      let v = "";
      for (const t of [0.16, 0.3, 0.44, 0.58, 0.72, 0.85]) {
        const [x, y] = B(t), [dx, dy] = D(t), len = 12 + 34 * Math.sin(Math.PI * Math.min(t * 1.05, 0.98));
        for (const s of [1, -1]) {
          const nx = dy * s, ny = -dx * s;
          const ex = x + dx * len * 0.8 + nx * len, ey = y + dy * len * 0.8 + ny * len;
          const qx = x + nx * len * 0.55 + dx * len * 0.1, qy = y + ny * len * 0.55 + dy * len * 0.1;
          v += `M${r(x)} ${r(y)}Q${r(qx)} ${r(qy)} ${r(ex)} ${r(ey)}`;
        }
      }
      return `${sh(104, 146, 70, 5)}
${tube("M26 134Q16 144 8 152", 4, "#6b8f3a")}
<path d="M24 136Q30 60 100 36Q150 20 182 22Q176 64 150 100Q110 146 24 136Z" fill="#5cb874"/>
<path d="M24 136Q110 92 182 22Q176 64 150 100Q110 146 24 136Z" fill="#43a267"/>
<path d="M40 104Q50 60 100 42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".18"/>
<defs><clipPath id="leaf-veins-c1"><path d="M24 136Q30 60 100 36Q150 20 182 22Q176 64 150 100Q110 146 24 136Z"/></clipPath></defs><path d="${v}" fill="none" stroke="#d6f0c4" stroke-width="2" stroke-linecap="round" clip-path="url(#leaf-veins-c1)"/>
<path d="M24 136Q110 92 182 22" fill="none" stroke="#e8f6d6" stroke-width="4" stroke-linecap="round"/>
<path d="M24 136Q30 60 100 36Q150 20 182 22Q176 64 150 100Q110 146 24 136Z" fill="none"${O}/>`;
    })()
  },
  {
    id: "roots-soil", name: "Roots in soil", cat: "botany", tags: ["roots", "soil", "taproot", "underground", "plant"], vb: [180, 170],
    svg: `<rect x="8" y="54" width="164" height="110" rx="10" fill="#a06d4a"/>
<path d="M8 76Q60 70 100 77T172 74V54H8Z" fill="#6b4430"/><path d="M8 124Q70 118 120 126T172 122V154a10 10 0 0 1 -10 10H18a10 10 0 0 1 -10 -10Z" fill="#b98560"/>
<path d="M8 62a8 8 0 0 1 8 -8H164a8 8 0 0 1 8 8V58H8Z" fill="#43a267"/>
<rect x="8" y="54" width="164" height="110" rx="10" fill="none"${O}/>
<g fill="#c9c3b8"${O1}><ellipse cx="34" cy="100" rx="7" ry="4.5"/><ellipse cx="148" cy="88" rx="6" ry="4"/><ellipse cx="138" cy="144" rx="8" ry="5"/><ellipse cx="30" cy="146" rx="5" ry="3.5"/></g>
${tube("M88 58Q86 80 90 100Q94 122 90 146", 7, "#f3e2bf")}
${tube("M88 74Q70 80 56 96M89 84Q108 88 122 104M90 104Q72 110 62 128M92 112Q110 118 118 138M90 130Q100 138 102 152", 3.5, "#f3e2bf")}
${tube("M56 96Q48 100 44 112M122 104Q130 108 134 120M62 128Q56 134 50 136M70 82Q66 74 58 72M112 92Q120 86 128 86", 2, "#f3e2bf")}
<path d="M52 104l-5 1M60 92l-4 -3M118 100l4 -4M126 110l5 0M66 124l-4 -3M114 132l5 -2M98 146l4 1M84 92l-4 2" stroke="#e8d7b0" stroke-width="1.2" stroke-linecap="round"/>
<path d="M140 108q6 -6 12 0t12 0" fill="none" stroke="${K}" stroke-width="6.5" stroke-linecap="round"/><path d="M140 108q6 -6 12 0t12 0" fill="none" stroke="#e98f9a" stroke-width="4" stroke-linecap="round"/>
${drop(40, 124, 3.5, "#4a8fe0", 1.5)}${drop(130, 72, 3, "#4a8fe0", 1.5)}${drop(70, 144, 3, "#4a8fe0", 1.5)}
${tube("M88 56Q86 40 89 22", 4, "#3e9a57")}
<path d="M88 44Q70 30 58 40Q72 54 88 44Z" fill="#5cb874"${O2}/><path d="M89 34Q106 18 120 28Q106 44 89 34Z" fill="#4fae6c"${O2}/>
<path d="M89 24Q82 12 90 4Q98 14 89 24Z" fill="#6cc684"${O2}/>
<path d="M66 42Q74 38 82 42M96 30Q106 25 114 28" stroke="#c8ecd2" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<path d="M20 55q-2 -6 -5 -8M22 55q1 -6 4 -9M150 55q-1 -6 -4 -8M152 55q2 -6 5 -8M120 55q0 -6 -3 -8M44 55q1 -6 4 -8M46 55q-3 -5 -6 -6" fill="none" stroke="#2e7d4a" stroke-width="2.2" stroke-linecap="round"/>`
  },
  {
    id: "flower-parts", name: "Parts of a flower", cat: "botany", tags: ["flower", "pistil", "stamen", "petal", "ovary", "pollen", "diagram"], vb: [200, 180],
    svg: `${tube("M100 176V122", 7, "#3e9a57")}
<path d="M100 160Q76 146 64 154Q78 168 100 160Z" fill="#4fae6c"${O2}/><path d="M100 160Q82 156 70 155" stroke="#2e7d4a" stroke-width="1.5" fill="none"/>
<path d="M96 112Q70 96 64 52Q86 66 98 100Z" fill="#f7b3cc"${O2}/><path d="M104 112Q130 96 136 52Q114 66 102 100Z" fill="#f7b3cc"${O2}/>
<path d="M90 122Q44 120 22 70Q32 58 46 66Q74 90 94 112Z" fill="#f28cb1"${O}/><path d="M92 120Q50 112 34 74Q60 104 92 114Z" fill="#d9658f"/>
<path d="M110 122Q156 120 178 70Q168 58 154 66Q126 90 106 112Z" fill="#f28cb1"${O}/><path d="M108 120Q150 112 166 74Q140 104 108 114Z" fill="#d9658f"/>
<path d="M30 72Q36 66 44 70" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".6"/><path d="M156 70Q162 66 170 72" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".6"/>
<path d="M92 124Q68 134 56 120Q72 116 92 118Z" fill="#5cb874"${O2}/><path d="M108 124Q132 134 144 120Q128 116 108 118Z" fill="#5cb874"${O2}/>
${tube("M94 116Q80 90 72 64M96 114Q90 84 86 58M106 116Q120 90 128 64M104 114Q110 84 114 58", 2, "#e9e1a6")}
<g fill="#f5c431"${O1}><ellipse cx="71" cy="60" rx="5" ry="7.5" transform="rotate(-20 71 60)"/><ellipse cx="85" cy="54" rx="4.5" ry="7" transform="rotate(-8 85 54)"/><ellipse cx="129" cy="60" rx="5" ry="7.5" transform="rotate(20 129 60)"/><ellipse cx="115" cy="54" rx="4.5" ry="7" transform="rotate(8 115 54)"/></g>
<g fill="#ffd54a"><circle cx="64" cy="50" r="1.6"/><circle cx="78" cy="44" r="1.4"/><circle cx="136" cy="50" r="1.6"/><circle cx="122" cy="44" r="1.4"/><circle cx="60" cy="58" r="1.2"/><circle cx="140" cy="58" r="1.2"/></g>
<path d="M88 124Q86 104 100 98Q114 104 112 124Q106 130 100 130Q94 130 88 124Z" fill="#8fd19e"${O2}/>
<ellipse cx="100" cy="114" rx="7" ry="10" fill="#c8ecd2"${O1}/>
<g fill="#fff3b0"${O1}><circle cx="100" cy="108" r="2.6"/><circle cx="100" cy="115" r="2.6"/><circle cx="100" cy="122" r="2.6"/></g>
<path d="M97 99L96 46H104L103 99Z" fill="#b9e4a6"${O2}/>
<path d="M88 44Q90 34 100 36Q110 34 112 44Q106 48 100 46Q94 48 88 44Z" fill="#e45f86"${O2}/>
<g fill="#f5c431"><circle cx="94" cy="38" r="1.8"/><circle cx="104" cy="37" r="1.8"/><circle cx="99" cy="34" r="1.4"/></g>
<path d="M92 120Q90 108 96 102" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/>`
  },
  {
    id: "sunlight-plant", name: "Plant in sunlight", cat: "botany", tags: ["photosynthesis", "sunlight", "plant", "oxygen", "water"], vb: [200, 160],
    svg: `<defs>${rad("sunlight-plant-g1", [[0, "#fff3b0"], [0.6, "#ffd23f"], [1, "#f5a623"]])}</defs>
${rays(34, 32, 22, 30, 12, 0, "#f5c431", 4)}
<circle cx="34" cy="32" r="17" fill="url(#sunlight-plant-g1)"${O2}/>
${arrow(58, 46, 94, 74, "#f5c431", 3, "6 5", 8)}${arrow(50, 56, 98, 98, "#f5c431", 3, "6 5", 8)}${arrow(60, 36, 104, 48, "#f5c431", 3, "6 5", 8)}
<rect x="60" y="128" width="132" height="26" rx="6" fill="#8a5a3b"/><path d="M60 134a6 6 0 0 1 6 -6H186a6 6 0 0 1 6 6Z" fill="#43a267"/><rect x="60" y="128" width="132" height="26" rx="6" fill="none"${O2}/>
${tube("M130 130Q122 140 116 150M130 132Q140 142 148 148M130 132V150", 2, "#f3e2bf")}
${tube("M130 130Q128 96 132 50", 4.5, "#3e9a57")}
<path d="M130 104Q108 82 92 92Q108 116 130 104Z" fill="#5cb874"${O2}/><path d="M130 104Q110 96 97 92" stroke="#2e7d4a" stroke-width="1.5" fill="none"/>
<path d="M131 84Q156 60 174 72Q156 96 131 84Z" fill="#4fae6c"${O2}/><path d="M131 84Q154 78 169 72" stroke="#2e7d4a" stroke-width="1.5" fill="none"/>
<path d="M132 60Q116 46 106 54Q118 68 132 60Z" fill="#6cc684"${O2}/><path d="M132 52Q126 36 134 26Q142 38 132 52Z" fill="#5cb874"${O2}/>
<g fill="#e3f1fb"${O1}><circle cx="168" cy="54" r="4"/><circle cx="178" cy="40" r="3"/><circle cx="170" cy="28" r="2.4"/></g>
${drop(146, 116, 4, "#4a8fe0", 1.5)}
<path d="M146 104V92" stroke="#2f6fc4" stroke-width="2.5" stroke-linecap="round"/><polygon points="146,86 150,93 142,93" fill="#2f6fc4"/>`
  },
  {
    id: "seed-types", name: "Types of seeds", cat: "botany", tags: ["seeds", "bean", "corn", "acorn", "sunflower", "maple", "pumpkin"], vb: [200, 150],
    svg: `${sh(38, 64, 22, 3)}${sh(100, 68, 14, 3)}${sh(162, 66, 16, 3)}${sh(38, 132, 18, 3)}${sh(100, 134, 22, 3)}${sh(162, 134, 14, 3)}
<g transform="translate(38 44)"><path d="M-20 2C-20 -14 0 -16 6 -8C12 -16 24 -10 22 2C20 16 -20 18 -20 2Z" fill="#b8573a"${O2}/><path d="M-14 8C-4 14 12 12 18 4" stroke="#8f3b26" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="6" cy="-6" rx="4" ry="1.8" fill="#f1e3c3"/><ellipse cx="-10" cy="-6" rx="5" ry="2.5" fill="#fff" opacity=".4"/></g>
<g transform="translate(100 44) rotate(18)"><path d="M0 -22C14 -10 14 14 0 22C-14 14 -14 -10 0 -22Z" fill="#3b3a3a"${O2}/><path d="M0 -20V20M-6 -14Q-9 0 -6 16M6 -14Q9 0 6 16" stroke="#e8e2d0" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>
<g transform="translate(162 44)"><path d="M-14 -16Q0 -22 14 -16Q16 4 0 20Q-16 4 -14 -16Z" fill="#f5c431"${O2}/><path d="M-10 -14Q0 -18 10 -14Q10 0 0 12Q-10 0 -10 -14Z" fill="#ffdf6e"/><path d="M0 -12Q6 -8 4 2Q2 8 0 10Q-2 8 -4 2Q-6 -8 0 -12Z" fill="#fbe7a0"/><path d="M-6 -14Q-8 -8 -7 -2" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/><path d="M0 20L-4 14H4Z" fill="#c9961a"/></g>
<g transform="translate(38 108)"><ellipse cx="0" cy="8" rx="13" ry="16" fill="#c8893f"${O2}/><path d="M-6 12Q-4 20 4 20" stroke="#fff" stroke-width="2" fill="none" opacity=".4" stroke-linecap="round"/><path d="M-16 -2Q-16 -14 0 -14Q16 -14 16 -2Q8 2 0 2Q-8 2 -16 -2Z" fill="#7a5230"${O2}/><path d="M-10 -8h3M-3 -10h3M4 -8h3M-7 -4h3M1 -4h3" stroke="#a87b4f" stroke-width="1.6" stroke-linecap="round"/><path d="M0 -14Q1 -20 4 -22" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
<g transform="translate(100 112) rotate(-25)"><path d="M-6 6Q-10 -10 8 -26Q26 -30 28 -18Q22 -2 4 8Z" fill="#d9b77a"${O2}/><path d="M-2 4Q8 -10 22 -22M2 6Q12 -6 24 -14M-4 0Q2 -14 14 -24" stroke="#b8945a" stroke-width="1.2" fill="none"/><ellipse cx="-4" cy="8" rx="8" ry="6" fill="#a87b4f"${O2}/><ellipse cx="-6" cy="6" rx="3" ry="1.6" fill="#fff" opacity=".4"/></g>
<g transform="translate(162 112)"><path d="M0 -20Q14 -14 13 2Q12 18 0 20Q-12 18 -13 2Q-14 -14 0 -20Z" fill="#f1e3c3"${O2}/><path d="M0 -15Q9 -10 8 2Q7 14 0 15Q-7 14 -8 2Q-9 -10 0 -15Z" fill="#fbf3dc"/><path d="M-4 -8Q-6 0 -4 8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
  },

  // ===================== ELECTRICITY =====================
  {
    id: "circuit-diagram", name: "Circuit diagram", cat: "electricity", tags: ["circuit", "schematic", "battery", "bulb", "switch", "resistor", "diagram"], vb: [200, 150],
    svg: (() => {
      const card = "#f3f8f4";
      let g = "";
      for (let x = 22; x < 190; x += 16) g += `M${x} 8V142`;
      for (let y = 22; y < 140; y += 16) g += `M8 ${y}H192`;
      return `<rect x="6" y="6" width="188" height="138" rx="12" fill="${card}"/>
<path d="${g}" stroke="#dcebe1" stroke-width="1"/>
<rect x="6" y="6" width="188" height="138" rx="12" fill="none" stroke="#cfe6d6" stroke-width="2.5"/>
<path d="M40 32H160V118H40Z" fill="none" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
<rect x="30" y="70" width="20" height="10" fill="${card}"/>
<path d="M27 70H53" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/><path d="M33 80H47" stroke="${K}" stroke-width="6" stroke-linecap="round"/>
<path d="M58 62h6M61 59v6" stroke="#c6362c" stroke-width="2.2" stroke-linecap="round"/><path d="M58 88h6" stroke="#2f6fc4" stroke-width="2.2" stroke-linecap="round"/>
${rays(100, 32, 17, 23, 8, 0, "#f5c431", 3)}
<circle cx="100" cy="32" r="12" fill="#fff3b0" stroke="${K}" stroke-width="3"/>
<path d="M91.5 23.5L108.5 40.5M108.5 23.5L91.5 40.5" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>
<rect x="152" y="56" width="16" height="38" fill="${card}"/>
<polyline points="160,56 167,60 153,66 167,72 153,78 167,84 153,90 160,94" fill="none" stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
<rect x="86" y="108" width="28" height="12" fill="${card}"/>
<path d="M86 118L112 112" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>
<circle cx="86" cy="118" r="3.5" fill="#fff" stroke="${K}" stroke-width="2.5"/><circle cx="114" cy="118" r="3.5" fill="#fff" stroke="${K}" stroke-width="2.5"/>
<g fill="#2f6fc4"><polygon points="40,46 35,54 45,54"/><polygon points="72,32 64,27 64,37"/><polygon points="160,108 155,100 165,100"/><polygon points="136,118 144,113 144,123"/></g>`;
    })()
  },
  {
    id: "battery-cell", name: "Battery cell", cat: "electricity", tags: ["battery", "cell", "energy", "positive", "negative", "power"], vb: [120, 170],
    svg: `<defs>${lin("battery-cell-g1", [[0, "#1f5a35"], [0.35, "#43a267"], [0.55, "#5cb874"], [1, "#1a4a2c"]])}${lin("battery-cell-g2", [[0, "#b8891a"], [0.4, "#f5c431"], [0.6, "#ffe07a"], [1, "#a87a12"]])}${silver("battery-cell-g3")}</defs>
${sh(60, 160, 36, 5)}
<path d="M30 38V152A30 7 0 0 0 90 152V38Z" fill="url(#battery-cell-g1)"/>
<rect x="30" y="38" width="60" height="38" fill="url(#battery-cell-g2)"/>
<path d="M30 76A30 7 0 0 0 90 76" fill="none" stroke="${K}" stroke-width="1.5"/>
<rect x="38" y="42" width="5" height="106" rx="2.5" fill="#fff" opacity=".35"/>
<path d="M30 38V152A30 7 0 0 0 90 152V38" fill="none"${O}/>
<ellipse cx="60" cy="38" rx="30" ry="7" fill="url(#battery-cell-g3)"${O}/>
<path d="M50 24V36A10 3 0 0 0 70 36V24Z" fill="url(#battery-cell-g3)"${O2}/><ellipse cx="60" cy="24" rx="10" ry="3" fill="#eef2f4"${O2}/>
<path d="M53 57h14M60 50v14" stroke="#163d24" stroke-width="4" stroke-linecap="round"/>
<path d="M53 136h14" stroke="#cfe6d6" stroke-width="4" stroke-linecap="round"/>
<polygon points="64,88 52,108 60,108 56,124 70,102 62,102 66,88" fill="#f5c431"${O1}/>`
  },
  {
    id: "light-bulb", name: "Light bulb", cat: "electricity", tags: ["light bulb", "filament", "electricity", "idea", "energy"], vb: [140, 178],
    svg: `<g transform="translate(0 8)"><defs>${rad("light-bulb-g1", [[0, "#fffdf0"], [0.55, "#ffe680"], [1, "#f5c431"]], 0.45, 0.4, 0.65)}${silver("light-bulb-g2")}</defs>
${rays(70, 60, 50, 62, 12, 0, "#f5c431", 4.5, 150, 390)}${rays(70, 60, 50, 62, 12, 0, "#f5c431", 4.5, 0, 30)}
<path d="M52 108C52 94 30 84 30 60A40 40 0 0 1 110 60C110 84 88 94 88 108Z" fill="url(#light-bulb-g1)"${O}/>
<circle cx="70" cy="74" r="13" fill="#fff" opacity=".55"/>
<path d="M62 108L60 76M78 108L80 76" stroke="#7a6a50" stroke-width="2" stroke-linecap="round"/>
<path d="M60 76q2.5 -7 5 0q2.5 -7 5 0q2.5 -7 5 0q2.5 -7 5 0" fill="none" stroke="#e8622a" stroke-width="2.5" stroke-linecap="round"/>
<path d="M42 54Q46 36 62 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>
<rect x="50" y="106" width="40" height="8" rx="2" fill="url(#light-bulb-g2)"${O2}/>
<rect x="52" y="114" width="36" height="8" rx="4" fill="url(#light-bulb-g2)"${O2}/>
<rect x="52" y="122" width="36" height="8" rx="4" fill="url(#light-bulb-g2)"${O2}/>
<rect x="54" y="130" width="32" height="8" rx="4" fill="url(#light-bulb-g2)"${O2}/>
<path d="M58 138H82L76 150H64Z" fill="#3a3f44"${O2}/><ellipse cx="70" cy="151" rx="5" ry="2" fill="#b8c2c8"${O1}/></g>`
  },
  {
    id: "switch-knife", name: "Knife switch", cat: "electricity", tags: ["switch", "circuit", "knife switch", "open circuit", "wires"], vb: [200, 150],
    svg: `<defs>${silver("switch-knife-g1", true)}</defs>
${sh(100, 136, 88, 6)}
${tube("M34 108Q12 112 10 140", 4.5, "#c6362c")}${tube("M166 108Q188 112 190 140", 4.5, "#2f6fc4")}
<rect x="20" y="92" width="160" height="34" rx="6" fill="#c98a4b"/><path d="M20 112H180V120a6 6 0 0 1 -6 6H26a6 6 0 0 1 -6 -6Z" fill="#a86f38"/>
<path d="M32 100Q70 96 100 101T168 100M40 106Q90 103 150 107" stroke="#dba56a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<rect x="20" y="92" width="160" height="34" rx="6" fill="none"${O}/>
<rect x="30" y="98" width="30" height="7" rx="2" fill="#d07a35"${O1}/><rect x="140" y="98" width="30" height="7" rx="2" fill="#d07a35"${O1}/>
<circle cx="34" cy="106" r="6" fill="#d8a640"${O2}/><path d="M30 106h8" stroke="${K}" stroke-width="1.6"/>
<circle cx="166" cy="106" r="6" fill="#d8a640"${O2}/><path d="M162 106h8" stroke="${K}" stroke-width="1.6"/>
<rect x="132" y="74" width="18" height="24" rx="2" fill="url(#switch-knife-g1)"${O2}/><rect x="139" y="74" width="4" height="16" fill="#3a3f44"/>
<rect x="42" y="68" width="16" height="30" rx="2" fill="url(#switch-knife-g1)"${O2}/>
<g transform="rotate(-34 50 76)"><rect x="48" y="71" width="100" height="10" rx="3" fill="url(#switch-knife-g1)"${O2}/><rect x="56" y="73" width="70" height="2.5" rx="1.2" fill="#fff" opacity=".7"/>
<rect x="144" y="68" width="34" height="16" rx="8" fill="#c6362c"${O2}/><rect x="150" y="70.5" width="20" height="4" rx="2" fill="#fff" opacity=".4"/></g>
<circle cx="50" cy="76" r="5" fill="#9aa5ab"${O2}/><circle cx="49" cy="75" r="1.5" fill="#fff"/>`
  },
  {
    id: "lightning-bolt", name: "Lightning bolt", cat: "electricity", tags: ["lightning", "static electricity", "storm", "bolt", "energy"], vb: [160, 170],
    svg: `${cloud([[80, 44, 22], [56, 50, 18], [104, 50, 18], [36, 58, 12], [124, 58, 12], [70, 30, 16], [94, 28, 15]], "#59626e", "#7a8491")}
<path d="M44 74l-4 10M124 76l-4 10M136 70l-4 10M30 70l-4 10" stroke="#5f8fc9" stroke-width="2.5" stroke-linecap="round"/>
<polygon points="84,58 62,106 80,106 64,162 116,92 94,92 110,58" fill="#f5c431"${O}/>
<polygon points="88,64 72,100 86,100 78,132 104,98 88,98 100,64" fill="#ffe680"/>
<path d="M66 106L46 120L52 122L40 138" fill="none"${st(4.5)}/><path d="M66 106L46 120L52 122L40 138" fill="none" stroke="#ffe680" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
${spark(126, 120, 7, "#f5c431")}${spark(30, 100, 5, "#f5c431")}`
  },
  {
    id: "electromagnet", name: "Electromagnet", cat: "electricity", tags: ["electromagnet", "coil", "nail", "battery", "magnet", "paper clips"], vb: [200, 150],
    svg: (() => {
      let coil = "", coilO = "";
      for (let x = 58; x <= 132; x += 5.5) { coil += `M${r(x)} 61L${r(x + 4)} 79`; }
      return `<defs>${silver("electromagnet-g1", true)}${lin("electromagnet-g2", [[0, "#1f5a35"], [0.4, "#5cb874"], [1, "#1a4a2c"]], 0, 1)}</defs>
${sh(100, 142, 70, 5)}
${tube("M58 80Q40 104 64 126", 2.5, "#d07a35")}${tube("M135 80Q160 104 136 126", 2.5, "#d07a35")}
<rect x="62" y="116" width="72" height="22" rx="5" fill="url(#electromagnet-g2)"${O2}/><rect x="62" y="116" width="20" height="22" rx="5" fill="#f5c431"${O2}/><rect x="134" y="121" width="6" height="12" rx="2" fill="#b8c2c8"${O2}/>
<rect x="68" y="119" width="60" height="3" rx="1.5" fill="#fff" opacity=".35"/>
<rect x="30" y="56" width="8" height="28" rx="2" fill="#9aa5ab"${O2}/>
<path d="M38 64H150L170 70L150 76H38Z" fill="url(#electromagnet-g1)"${O2}/>
<path d="${coil}" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="${coil}" stroke="#d07a35" stroke-width="3.6" stroke-linecap="round"/>
<path d="${coil}" stroke="#ffc58a" stroke-width="1" stroke-linecap="round" transform="translate(-0.6 -1)"/>
<g transform="translate(162 72) scale(1.45)">${clip(0, 0, 8)}${clip(-2, 21, -14)}</g>
<path d="M176 58q8 6 8 14M180 50q12 10 12 24M24 58q-6 6 -6 14M20 50q-10 10 -10 24" fill="none" stroke="#2f6fc4" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/>`;
    })()
  },
  {
    id: "solar-panel", name: "Solar panel", cat: "electricity", tags: ["solar panel", "solar energy", "renewable", "sun", "photovoltaic"], vb: [200, 150],
    svg: (() => {
      const P1 = [50, 52], P2 = [170, 36], P3 = [186, 98], P4 = [64, 116];
      const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const bil = (u, v) => L(L(P1, P2, u), L(P4, P3, u), v);
      const pt = (u, v) => bil(u, v).map(r).join(",");
      let cells = "";
      const C = 6, R = 4, m = 0.04, g = 0.012;
      for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) {
        const u0 = m + (1 - 2 * m) * i / C + g, u1 = m + (1 - 2 * m) * (i + 1) / C - g, v0 = m + (1 - 2 * m) * j / R + g * 1.6, v1 = m + (1 - 2 * m) * (j + 1) / R - g * 1.6;
        cells += `<polygon points="${pt(u0, v0)} ${pt(u1, v0)} ${pt(u1, v1)} ${pt(u0, v1)}" fill="${(i + j) % 2 ? "#23508f" : "#1f4a87"}"/>`;
      }
      const h1 = [bil(0.3, 0.04), bil(0.48, 0.04), bil(0.2, 0.96), bil(0.02, 0.96)].map((p) => p.map(r).join(",")).join(" ");
      return `<defs>${rad("solar-panel-g1", [[0, "#fff3b0"], [0.6, "#ffd23f"], [1, "#f5a623"]])}</defs>
${rays(30, 28, 20, 27, 12, 0, "#f5c431", 4)}<circle cx="30" cy="28" r="15" fill="url(#solar-panel-g1)"${O2}/>
${sh(120, 140, 66, 6)}
<path d="M92 112L88 140M156 100L160 140M124 106L124 140" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M92 112L88 140M156 100L160 140M124 106L124 140" stroke="#9aa5ab" stroke-width="4" stroke-linecap="round"/>
<polygon points="${[P1, P2, P3, P4].map((p) => p.join(",")).join(" ")}" fill="#c9d1d5"${O}/>
${cells}
<polygon points="${h1}" fill="#fff" opacity=".16"/>
<polygon points="${[P1, P2, P3, P4].map((p) => p.join(",")).join(" ")}" fill="none"${O}/>
<path d="M56 40L72 50M66 30L84 44" stroke="#f5c431" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>`;
    })()
  },
  {
    id: "wind-turbine", name: "Wind turbine", cat: "electricity", tags: ["wind turbine", "wind energy", "renewable", "generator"], vb: [160, 190],
    svg: (() => {
      const blade = `<path d="M-3.5 -3Q-7 -26 -1 -52Q5 -32 4 -3Z" fill="#f6f8f9"${O2}/><path d="M0.5 -4Q3 -30 -1 -50Q5 -32 4 -3Z" fill="#c9d1d5"/>`;
      const small = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0L-3 60H3L2 0Z" fill="#dfe5e8"${O2}/>${[15, 135, 255].map((a) => `<g transform="rotate(${a})"><path d="M-2.5 -2Q-5 -20 0 -38Q4 -22 3 -2Z" fill="#eef2f4"${O2}/></g>`).join("")}<circle r="3.5" fill="#c9d1d5"${O2}/></g>`;
      return `<path d="M4 186Q6 158 80 160Q150 156 156 186Q156 189 150 189H10Q4 189 4 186Z" fill="#5cb874"/><path d="M5 180Q60 172 155 178L156 186Q156 189 150 189H10Q4 189 4 186Z" fill="#43a267"/><path d="M4 186Q6 158 80 160Q150 156 156 186Q156 189 150 189H10Q4 189 4 186Z" fill="none"${O2}/>
${small(130, 96, 0.9)}
<path d="M20 50q10 -5 20 0t20 0M14 70q10 -5 20 0t20 0M30 30q8 -4 16 0" fill="none" stroke="#8ec5ef" stroke-width="2.5" stroke-linecap="round"/>
<polygon points="74,62 84,62 89,172 69,172" fill="#eef2f4"/><polygon points="80,62 84,62 89,172 80,172" fill="#c9d1d5"/><polygon points="74,62 84,62 89,172 69,172" fill="none"${O2}/>
<rect x="68" y="50" width="30" height="13" rx="6" fill="#dfe5e8"${O2}/><rect x="74" y="52" width="16" height="3" rx="1.5" fill="#fff"/>
<g transform="translate(76 56)">${[-8, 112, 232].map((a) => `<g transform="rotate(${a})">${blade}</g>`).join("")}</g>
<circle cx="76" cy="56" r="7" fill="#c9d1d5"${O2}/><circle cx="74.5" cy="54.5" r="2.2" fill="#fff"/>
<path d="M118 22A60 60 0 0 1 128 56M28 92A60 60 0 0 1 22 70" fill="none" stroke="#b8c2c8" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>`;
    })()
  },
  // ===================== ASTRONOMY =====================
  {
    id: "planet-ringed", name: "Ringed planet", cat: "astronomy", tags: ["planet", "rings", "saturn", "space", "solar system"], vb: [200, 150],
    svg: `<defs>${rad("planet-ringed-g1", [[0, "#fbe8bd"], [0.55, "#e2b46c"], [1, "#a86f38"]], 0.36, 0.32, 0.75)}<clipPath id="planet-ringed-c1"><circle cx="100" cy="75" r="38"/></clipPath></defs>
${spark(24, 24, 7, "#f5c431")}${spark(176, 128, 6, "#f5c431")}${spark(170, 22, 4, "#8ec5ef")}${spark(30, 126, 4, "#8ec5ef")}<circle cx="150" cy="16" r="2" fill="#f5c431"/><circle cx="46" cy="40" r="1.6" fill="#8ec5ef"/>
<g transform="rotate(-16 100 75)"><path d="M18 75A82 21 0 0 1 182 75" fill="none"${st(15)}/><path d="M18 75A82 21 0 0 1 182 75" fill="none" stroke="#d9c08c" stroke-width="10"/><path d="M28 75A72 17 0 0 1 172 75" fill="none" stroke="#b8975e" stroke-width="3"/></g>
<circle cx="100" cy="75" r="38" fill="url(#planet-ringed-g1)"/>
<g clip-path="url(#planet-ringed-c1)" transform="rotate(-16 100 75)"><rect x="50" y="54" width="100" height="6" fill="#c98f4e" opacity=".55"/><rect x="50" y="66" width="100" height="9" fill="#f6dcaa" opacity=".6"/><rect x="50" y="84" width="100" height="5" fill="#c98f4e" opacity=".55"/><rect x="50" y="96" width="100" height="8" fill="#a86f38" opacity=".4"/></g>
<circle cx="100" cy="75" r="38" fill="none"${O}/>
<path d="M76 58Q84 44 100 41" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
<g transform="rotate(-16 100 75)"><path d="M18 75A82 21 0 0 0 182 75" fill="none"${st(15)}/><path d="M18 75A82 21 0 0 0 182 75" fill="none" stroke="#e8d3a2" stroke-width="10"/><path d="M28 75A72 17 0 0 0 172 75" fill="none" stroke="#b8975e" stroke-width="3"/><path d="M40 86A70 16 0 0 0 80 94" fill="none" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/></g>`
  },
  {
    id: "star-cluster", name: "Star cluster", cat: "astronomy", tags: ["stars", "cluster", "night sky", "space", "galaxy"], vb: [180, 180],
    svg: `<defs>${rad("star-cluster-g1", [[0, "#3b3f8f"], [0.6, "#1f2a5c"], [1, "#141c3f"]], 0.5, 0.45, 0.6)}${rad("star-cluster-g2", [[0, "#b38be8", 0.75], [1, "#7b5cc4", 0]], 0.5, 0.5, 0.5)}${rad("star-cluster-g3", [[0, "#6fc6e8", 0.6], [1, "#2f6fc4", 0]], 0.5, 0.5, 0.5)}</defs>
<circle cx="90" cy="90" r="80" fill="url(#star-cluster-g1)"${O}/>
<ellipse cx="74" cy="80" rx="54" ry="34" fill="url(#star-cluster-g2)" transform="rotate(-25 74 80)"/><ellipse cx="114" cy="108" rx="44" ry="26" fill="url(#star-cluster-g3)" transform="rotate(-25 114 108)"/>
<g fill="#fff"><circle cx="40" cy="60" r="1.2"/><circle cx="58" cy="132" r="1.4"/><circle cx="140" cy="54" r="1.3"/><circle cx="150" cy="120" r="1.1"/><circle cx="120" cy="148" r="1.2"/><circle cx="34" cy="104" r="1"/><circle cx="92" cy="30" r="1.2"/><circle cx="160" cy="88" r="1"/><circle cx="72" cy="156" r="1"/><circle cx="104" cy="122" r="1.1"/><circle cx="66" cy="104" r="1"/><circle cx="128" cy="78" r="1.3"/></g>
${star5(90, 86, 18, 8, "#ffe27a", O2)}${star5(88, 84, 9, 4, "#fff8d6")}
${star5(130, 48, 10, 4.5, "#fff3b0", O1)}${star5(52, 120, 11, 5, "#ffe27a", O1)}${star5(132, 130, 8, 3.6, "#cfe8ff", O1)}${star5(50, 52, 7, 3.2, "#cfe8ff", O1)}
${spark(108, 64, 6, "#fff")}${spark(72, 66, 5, "#fff8d6")}${spark(110, 104, 5, "#fff")}${spark(76, 102, 4, "#cfe8ff")}${spark(150, 96, 5, "#fff8d6")}${spark(96, 140, 4, "#fff")}${spark(30, 84, 4, "#fff")}
<path d="M30 52Q50 22 90 14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".18"/>`
  },
  {
    id: "rocket", name: "Rocket", cat: "astronomy", tags: ["rocket", "launch", "space", "spaceship", "flight"], vb: [140, 190],
    svg: `<defs>${lin("rocket-g1", [[0, "#b8c2c8"], [0.4, "#ffffff"], [0.65, "#eef2f4"], [1, "#9aa5ab"]])}${rad("rocket-g2", [[0, "#8ec5ef"], [0.7, "#2f6fc4"], [1, "#1f4f8f"]], 0.35, 0.3, 0.8)}<clipPath id="rocket-c1"><path d="M70 12C94 32 100 70 96 130H44C40 70 46 32 70 12Z"/></clipPath></defs>
${cloud([[70, 162, 14], [50, 168, 12], [90, 168, 12], [32, 174, 9], [108, 174, 9], [70, 176, 10]], "#c9d1d5", "#f4f6f7")}
<path d="M46 98Q22 112 20 146L46 128Z" fill="#c6362c"${O2}/><path d="M94 98Q118 112 120 146L94 128Z" fill="#a82b22"${O2}/>
<path d="M56 130H84L80 144H60Z" fill="#5d646b"${O2}/><path d="M60 136H80" stroke="#9aa5ab" stroke-width="2"/>
<path d="M70 12C94 32 100 70 96 130H44C40 70 46 32 70 12Z" fill="url(#rocket-g1)"/>
<g clip-path="url(#rocket-c1)"><rect x="30" y="0" width="80" height="44" fill="#c6362c"/><rect x="74" y="0" width="40" height="44" fill="#a82b22"/><rect x="30" y="104" width="80" height="7" fill="#2f6fc4"/><rect x="30" y="44" width="80" height="4" fill="#9aa5ab"/></g>
<path d="M70 12C94 32 100 70 96 130H44C40 70 46 32 70 12Z" fill="none"${O}/>
<path d="M54 50Q52 80 54 122" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M60 22Q56 30 54 38" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>
<circle cx="70" cy="74" r="14" fill="#c9d1d5"${O2}/><circle cx="70" cy="74" r="9.5" fill="url(#rocket-g2)"${O2}/><path d="M64 71a6 6 0 0 1 5 -4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M66 116H74V150H66Z" fill="#c6362c"${O2}/>
<g fill="#9aa5ab"><circle cx="50" cy="56" r="1.3"/><circle cx="90" cy="56" r="1.3"/><circle cx="49" cy="96" r="1.3"/><circle cx="91" cy="96" r="1.3"/></g>`
  },
  {
    id: "telescope", name: "Telescope", cat: "astronomy", tags: ["telescope", "astronomy", "stars", "observe", "lens"], vb: [200, 170],
    svg: `<defs>${lin("telescope-g1", [[0, "#3f7fd0"], [0.35, "#6fa6e6"], [1, "#1f4f8f"]], 0, 1)}</defs>
${spark(160, 20, 7, "#f5c431")}${spark(186, 46, 4, "#f5c431")}${spark(132, 12, 3.5, "#8ec5ef")}<circle cx="182" cy="14" r="2" fill="#8ec5ef"/>
${sh(100, 162, 54, 5)}
${tube("M100 104L58 158M100 104L142 158", 5, "#c98a4b")}${tube("M100 104L100 160", 5, "#a86f38")}
<path d="M76 136H124" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
<rect x="93" y="88" width="14" height="20" rx="3" fill="#5d646b"${O2}/>
<g transform="rotate(-28 100 80)">
<rect x="24" y="74" width="14" height="12" rx="2" fill="#5d646b"${O2}/><rect x="14" y="75" width="12" height="10" rx="2" fill="#3a3f44"${O2}/>
<rect x="38" y="68" width="112" height="24" rx="4" fill="url(#telescope-g1)"${O2}/>
<rect x="148" y="64" width="30" height="32" rx="4" fill="url(#telescope-g1)"${O2}/><ellipse cx="178" cy="80" rx="4" ry="15" fill="#cfe8ff"${O2}/>
<rect x="62" y="66" width="7" height="28" rx="2" fill="#eef2f4"${O1}/><rect x="120" y="66" width="7" height="28" rx="2" fill="#eef2f4"${O1}/>
<rect x="78" y="54" width="36" height="8" rx="3" fill="#9aa5ab"${O2}/><path d="M86 62V68M106 62V68" stroke="${K}" stroke-width="3"/>
<rect x="44" y="72" width="100" height="4" rx="2" fill="#fff" opacity=".35"/>
</g>`
  },
  {
    id: "moon-phases", name: "Moon phases", cat: "astronomy", tags: ["moon", "phases", "lunar", "crescent", "full moon", "gibbous"], vb: [240, 80],
    svg: (() => {
      let s = "";
      const R = 11.5;
      for (let i = 0; i < 8; i++) {
        const cx = r(22 + i * 28), cy = r(46 - 14 * Math.sin(Math.PI * i / 7)), k = i / 8;
        const rx = r(R * Math.abs(Math.cos(2 * Math.PI * k)));
        s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#3b4766"/>`;
        let d = "";
        if (i === 4) d = `M${cx} ${cy - R}A${R} ${R} 0 1 1 ${cx} ${cy + R}A${R} ${R} 0 1 1 ${cx} ${cy - R}Z`;
        else if (i > 0 && i < 4) d = `M${cx} ${r(cy - R)}A${R} ${R} 0 0 1 ${cx} ${r(cy + R)}A${rx} ${R} 0 0 ${i < 2 ? 0 : 1} ${cx} ${r(cy - R)}Z`;
        else if (i > 4) d = `M${cx} ${r(cy - R)}A${R} ${R} 0 0 0 ${cx} ${r(cy + R)}A${rx} ${R} 0 0 ${i > 6 ? 1 : 0} ${cx} ${r(cy - R)}Z`;
        if (i === 2 || i === 6) d = d.replace(/A0 /, "A0.01 ");
        if (d) s += `<path d="${d}" fill="#f6efd0"/>`;
        if (i >= 3 && i <= 5) s += `<circle cx="${r(cx - 3)}" cy="${r(cy + 3)}" r="2.6" fill="#e2d8b0"/><circle cx="${r(cx + 4)}" cy="${r(cy - 4)}" r="1.8" fill="#e2d8b0"/>`;
        s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none"${O2}/>`;
      }
      return `${spark(120, 14, 5, "#f5c431")}${spark(20, 14, 3.5, "#8ec5ef")}${spark(222, 16, 3.5, "#8ec5ef")}${s}`;
    })()
  },
  {
    id: "mars-rover", name: "Mars rover", cat: "astronomy", tags: ["rover", "mars", "robot", "space exploration", "planet"], vb: [200, 150],
    svg: `<path d="M4 138Q4 120 50 118Q100 114 150 118Q196 120 196 138Q196 148 184 148H16Q4 148 4 138Z" fill="#c8673e"/><path d="M5 134Q60 128 110 134Q160 138 195 132Q196 148 184 148H16Q4 148 5 134Z" fill="#a8502d"/><path d="M4 138Q4 120 50 118Q100 114 150 118Q196 120 196 138Q196 148 184 148H16Q4 148 4 138Z" fill="none"${O2}/>
<g${O1}><path d="M16 126q6 -8 14 -2q2 4 -2 5h-12Z" fill="#8f4325"/><path d="M168 122q8 -9 16 -1l-1 5h-15Z" fill="#8f4325"/></g>
${spark(172, 20, 5, "#f5c431")}<circle cx="24" cy="22" r="7" fill="#e8a07a"${O1}/><circle cx="22" cy="20" r="2" fill="#fff" opacity=".5"/>
${tube("M62 114L82 88L118 94M100 114L118 94L138 114M118 94L130 82", 3.5, "#9aa5ab")}
<rect x="52" y="64" width="92" height="22" rx="3" fill="#e8e3d8"${O2}/><rect x="60" y="68" width="34" height="14" rx="2" fill="#d8a640"${O1}/><path d="M64 72h26M64 76h26" stroke="#f5d27a" stroke-width="1.4"/>
<rect x="46" y="56" width="104" height="9" rx="2" fill="#b8c2c8"${O2}/><rect x="50" y="57.5" width="60" height="2.5" rx="1.2" fill="#fff" opacity=".6"/>
${tube("M144 76L164 92L170 106", 3, "#9aa5ab")}<rect x="165" y="104" width="10" height="7" rx="2" fill="#5d646b"${O1}/>
<rect x="124" y="24" width="6" height="34" fill="#9aa5ab"${O2}/>
<rect x="114" y="12" width="26" height="14" rx="3" fill="#e8e3d8"${O2}/><circle cx="122" cy="19" r="3.5" fill="#2f3a4a"${O1}/><circle cx="132" cy="19" r="3.5" fill="#2f3a4a"${O1}/><circle cx="121" cy="18" r="1" fill="#fff"/><circle cx="131" cy="18" r="1" fill="#fff"/>
<path d="M72 56V44" stroke="${K}" stroke-width="2.5"/><path d="M60 44Q72 52 84 44Z" fill="#eef2f4"${O2}/>
<path d="M92 56V36" stroke="${K}" stroke-width="2"/><circle cx="92" cy="35" r="2" fill="#c6362c"/>
${[62, 100, 138].map((x) => `<circle cx="${x}" cy="116" r="11" fill="#3a3f44"${O2}/><circle cx="${x}" cy="116" r="5" fill="#9aa5ab"${O1}/><path d="M${x - 9} 110l3 2M${x + 9} 110l-3 2M${x} 106v3M${x - 9} 122l3 -2M${x + 9} 122l-3 -2" stroke="#6b737b" stroke-width="1.6"/>`).join("")}`
  },
  {
    id: "sun-rays", name: "Sun", cat: "astronomy", tags: ["sun", "star", "sunlight", "energy", "solar"], vb: [180, 180],
    svg: (() => {
      let p = "";
      for (let i = 0; i < 16; i++) {
        const a = (i * 22.5) * Math.PI / 180, L = i % 2 ? 72 : 86, w = i % 2 ? 0.13 : 0.16;
        const pt = (rr, aa) => `${r(90 + rr * Math.cos(aa))},${r(90 + rr * Math.sin(aa))}`;
        p += `<polygon points="${pt(46, a - w)} ${pt(L, a)} ${pt(46, a + w)}" fill="${i % 2 ? "#f7a531" : "#f5c431"}"${O2}/>`;
      }
      return `<defs>${rad("sun-rays-g1", [[0, "#fff6c2"], [0.55, "#ffd23f"], [1, "#f59e1b"]], 0.4, 0.38, 0.7)}</defs>${p}
<circle cx="90" cy="90" r="50" fill="url(#sun-rays-g1)"${O}/>
<path d="M60 72Q68 52 90 48" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>
<g fill="#f7a531" opacity=".35"><circle cx="108" cy="104" r="6"/><circle cx="84" cy="116" r="4"/><circle cx="114" cy="80" r="3.5"/></g>`;
    })()
  },

  // ===================== WEATHER =====================
  {
    id: "cloud-rain", name: "Rain cloud", cat: "weather", tags: ["rain", "cloud", "precipitation", "weather", "water cycle"], vb: [180, 160],
    svg: `${cloud([[90, 48, 26], [62, 58, 20], [118, 58, 20], [40, 68, 13], [140, 68, 13], [76, 36, 18], [104, 34, 16], [90, 70, 14]], "#d3dde3", "#ffffff")}
${drop(52, 104, 5.5, "#4a8fe0")}${drop(84, 100, 5.5, "#4a8fe0")}${drop(118, 104, 5.5, "#4a8fe0")}${drop(68, 130, 5, "#4a8fe0")}${drop(102, 128, 5, "#4a8fe0")}${drop(136, 132, 4.5, "#4a8fe0")}${drop(38, 134, 4.5, "#4a8fe0")}
<ellipse cx="90" cy="152" rx="40" ry="5" fill="#8ec5ef"${O1}/><ellipse cx="90" cy="152" rx="20" ry="2.5" fill="none" stroke="#fff" stroke-width="1.5"/>`
  },
  {
    id: "storm-cloud", name: "Storm cloud", cat: "weather", tags: ["storm", "thunderstorm", "lightning", "rain", "cloud", "weather"], vb: [180, 160],
    svg: `<path d="M50 84l-8 20M74 86l-8 20M120 86l-8 20M144 82l-8 20M58 114l-8 20M132 112l-8 20M40 120l-6 14M150 110l-6 14" stroke="#4a8fe0" stroke-width="3.5" stroke-linecap="round"/>
${cloud([[90, 46, 28], [60, 56, 22], [120, 56, 22], [36, 68, 14], [144, 68, 14], [74, 32, 20], [108, 30, 18], [90, 70, 16]], "#59626e", "#7a8491")}
<g fill="#9aa5b0"><circle cx="70" cy="28" r="7"/><circle cx="100" cy="24" r="5"/></g>
<polygon points="92,74 78,108 90,108 82,140 110,98 98,98 106,74" fill="#f5c431"${O2}/><polygon points="95,78 84,104 94,104 90,124 104,100 94,100 101,78" fill="#ffe680"/>`
  },
  {
    id: "tornado", name: "Tornado", cat: "weather", tags: ["tornado", "funnel", "storm", "wind", "severe weather"], vb: [160, 190],
    svg: (() => {
      const pts = [];
      for (let i = 0; i <= 20; i++) { const t = i / 20, y = 48 + t * 120, c = 80 + 14 * Math.sin(t * 3.4) - t * 6, w = 56 * (1 - t) ** 1.35 + 4; pts.push([y, c, w]); }
      const L = pts.map(([y, c, w]) => `${r(c - w)} ${r(y)}`), R = pts.slice().reverse().map(([y, c, w]) => `${r(c + w)} ${r(y)}`);
      const d = `M${L.join("L")}L${R.join("L")}Z`;
      let sw = "";
      for (let i = 1; i < 18; i += 2) { const [y, c, w] = pts[i]; sw += `M${r(c - w * 0.9)} ${r(y - 2)}Q${r(c)} ${r(y + w * 0.22)} ${r(c + w * 0.9)} ${r(y - 4)}`; }
      return `${sh(78, 178, 50, 6)}
<path d="M8 184Q10 172 80 172Q150 172 152 184Q150 190 80 190Q10 190 8 184Z" fill="#8fbf6a"${O2}/>
<path d="${d}" fill="#9aa3a8"${O}/>
<path d="${sw}" fill="none" stroke="#c9d1d5" stroke-width="3" stroke-linecap="round"/>
<path d="${sw}" fill="none" stroke="#6d757a" stroke-width="1.6" stroke-linecap="round" transform="translate(0 6)"/>
${cloud([[80, 40, 24], [52, 44, 20], [108, 44, 20], [28, 50, 13], [132, 50, 13], [66, 28, 16], [96, 26, 16]], "#59626e", "#7a8491")}
${cloud([[66, 170, 8], [80, 166, 9], [92, 171, 7], [56, 174, 6]], "#c9a27a", "#e3c49f", 2)}
<g fill="#6e523f"${O1}><rect x="104" y="140" width="6" height="4" transform="rotate(30 107 142)"/><rect x="40" y="132" width="5" height="3" transform="rotate(-20 42 133)"/><rect x="112" y="110" width="4" height="3"/></g>
<path d="M124 150q8 -4 14 2M22 146q8 -6 16 -2M130 96q10 -4 18 0" fill="none" stroke="#9aa3a8" stroke-width="2.5" stroke-linecap="round"/>`;
    })()
  },
  {
    id: "thermometer", name: "Thermometer", cat: "weather", tags: ["thermometer", "temperature", "heat", "measure", "degrees"], vb: [100, 200],
    svg: (() => {
      let t = "";
      for (let i = 0; i <= 15; i++) { const y = 28 + i * 8, L = i % 5 === 0 ? 9 : 5; t += `M${36 - L} ${y}H36M64 ${y}H${64 + L}`; }
      return `${sh(50, 194, 30, 4)}
<rect x="20" y="6" width="60" height="186" rx="16" fill="#fff8e1"${O}/><rect x="25" y="12" width="6" height="170" rx="3" fill="#fff" opacity=".8"/>
<circle cx="50" cy="16" r="3.5" fill="#fbf8f1"${O1}/>
<path d="${t}" stroke="${K}" stroke-width="2" stroke-linecap="round"/>
<rect x="42" y="22" width="16" height="140" rx="8" fill="#eef6fb"/>
<rect x="46" y="76" width="8" height="90" fill="#c6362c"/>
<rect x="42" y="22" width="16" height="140" rx="8" fill="none"${O2}/>
<circle cx="50" cy="166" r="16" fill="#c6362c"${O2}/><circle cx="50" cy="166" r="10" fill="#e2554a"/>
<rect x="46" y="140" width="8" height="20" fill="#c6362c"/>
<circle cx="45" cy="161" r="4" fill="#fff" opacity=".6"/><rect x="45" y="28" width="3" height="120" rx="1.5" fill="#fff" opacity=".9"/>
<rect x="47.5" y="78" width="2" height="70" rx="1" fill="#ff8b7a"/>`;
    })()
  },
  {
    id: "anemometer", name: "Anemometer", cat: "weather", tags: ["anemometer", "wind speed", "wind", "weather station", "measure"], vb: [200, 170],
    svg: `<defs>${silver("anemometer-g1")}</defs>
${sh(100, 162, 30, 5)}
<path d="M10 40q14 -6 28 0t28 0M14 60q12 -5 24 0M150 28q12 -5 24 0t20 0" fill="none" stroke="#8ec5ef" stroke-width="2.5" stroke-linecap="round"/>
<rect x="95" y="112" width="10" height="48" fill="url(#anemometer-g1)"${O2}/><rect x="86" y="152" width="28" height="10" rx="3" fill="#5d646b"${O2}/>
${tube("M100 64L46 54M100 64L156 54", 3, "#9aa5ab")}
<g transform="translate(40 52)"><path d="M0 -13A13 13 0 0 0 0 13Z" fill="#c6362c"${O2}/><ellipse cx="0" cy="0" rx="4.5" ry="13" fill="#7e1f18"${O2}/><path d="M-8 -6Q-10 0 -8 5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/></g>
<g transform="translate(160 52)"><path d="M0 -13A13 13 0 0 1 0 13Z" fill="#a82b22"${O2}/><ellipse cx="0" cy="0" rx="4.5" ry="13" fill="#c6362c"${O2}/><path d="M2 -8Q-1 0 2 7" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".5"/></g>
${tube("M100 66L100 90", 3, "#9aa5ab")}
<g transform="translate(100 100) scale(1.2)"><path d="M0 -13A13 13 0 0 0 0 13Z" fill="#c6362c"${O2}/><ellipse cx="0" cy="0" rx="4.5" ry="13" fill="#7e1f18"${O2}/><path d="M-8 -6Q-10 0 -8 5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/></g>
<rect x="92" y="58" width="16" height="14" rx="3" fill="#c9d1d5"${O2}/><ellipse cx="100" cy="58" rx="8" ry="3" fill="#eef2f4"${O2}/>
<path d="M34 32A70 22 0 0 1 166 32" fill="none" stroke="#b8c2c8" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>
<polygon points="168,36 160,30 170,28" fill="#b8c2c8"/>`
  },
  {
    id: "rain-gauge", name: "Rain gauge", cat: "weather", tags: ["rain gauge", "rainfall", "measure", "precipitation", "weather station"], vb: [120, 190],
    svg: (() => {
      let t = "";
      for (let i = 0; i < 9; i++) { const y = 56 + i * 10; t += `M70 ${y}H${i % 2 ? 76 : 80}`; }
      return `<path d="M6 182Q8 172 60 172Q112 172 114 182Q112 188 60 188Q8 188 6 182Z" fill="#5cb874"${O2}/>
<path d="M18 177q-1 -6 -4 -8M20 177q1 -6 4 -8M98 177q-1 -6 -4 -8M100 177q1 -6 4 -8" fill="none" stroke="#2e7d4a" stroke-width="2" stroke-linecap="round"/>
<rect x="50" y="128" width="20" height="54" fill="#c98a4b"${O2}/><rect x="62" y="128" width="8" height="54" fill="#a86f38"/><rect x="50" y="128" width="20" height="54" fill="none"${O2}/>
<rect x="38" y="44" width="44" height="98" rx="5" fill="#eef6fb"/>
<path d="M40 104H80V136a4 4 0 0 1 -4 4H44a4 4 0 0 1 -4 -4Z" fill="#4a8fe0"/><ellipse cx="60" cy="104" rx="20" ry="3" fill="#8ec5ef"/>
<path d="${t}" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/>
<rect x="44" y="50" width="5" height="86" rx="2.5" fill="#fff" opacity=".9"/>
<rect x="38" y="44" width="44" height="98" rx="5" fill="none"${O2}/>
<rect x="34" y="118" width="52" height="8" rx="2" fill="#9aa5ab"${O2}/>
<path d="M26 30H94L74 48H46Z" fill="#cfe6f7"${O2}/><ellipse cx="60" cy="30" rx="34" ry="5" fill="#eef6fb"${O2}/><ellipse cx="60" cy="30" rx="22" ry="2.6" fill="#8ec5ef"/>
${drop(42, 12, 4, "#4a8fe0", 1.5)}${drop(62, 8, 4, "#4a8fe0", 1.5)}${drop(82, 14, 4, "#4a8fe0", 1.5)}`;
    })()
  },
  {
    id: "sun-cloud", name: "Partly cloudy", cat: "weather", tags: ["sun", "cloud", "partly cloudy", "weather", "forecast"], vb: [190, 150],
    svg: `<defs>${rad("sun-cloud-g1", [[0, "#fff3b0"], [0.6, "#ffd23f"], [1, "#f5a623"]])}</defs>
${rays(118, 56, 38, 52, 12, 0, "#f5c431", 5)}
<circle cx="118" cy="56" r="31" fill="url(#sun-cloud-g1)"${O}/><path d="M98 46Q104 32 118 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>
${cloud([[80, 96, 26], [52, 106, 19], [110, 104, 22], [30, 116, 12], [136, 116, 14], [66, 84, 18], [96, 82, 16], [80, 116, 14], [110, 120, 10]], "#d3dde3", "#ffffff")}
${sh(84, 144, 60, 4)}`
  },
  // ===================== CHEMISTRY =====================
  {
    id: "molecule", name: "Molecule model", cat: "chemistry", tags: ["molecule", "atoms", "bonds", "ball and stick", "chemistry"], vb: [200, 160],
    svg: (() => {
      const C = [68, 90], C2 = [112, 70], Ox = [150, 94], H = [[36, 74], [46, 122], [80, 130], [96, 32], [128, 34], [180, 108]];
      const bonds = [[C, C2], [C2, Ox], [C, H[0]], [C, H[1]], [C, H[2]], [C2, H[3]], [C2, H[4]], [Ox, H[5]]].map(([a, b]) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`).join("");
      const atom = (p, rr, g) => `<circle cx="${p[0]}" cy="${p[1]}" r="${rr}" fill="url(#molecule-${g})"${O2}/><ellipse cx="${r(p[0] - rr * 0.35)}" cy="${r(p[1] - rr * 0.4)}" rx="${r(rr * 0.28)}" ry="${r(rr * 0.18)}" fill="#fff" opacity=".75" transform="rotate(-35 ${r(p[0] - rr * 0.35)} ${r(p[1] - rr * 0.4)})"/>`;
      return `<defs>${rad("molecule-gC", [[0, "#c3c9ce"], [0.5, "#5d646b"], [1, "#2e3236"]])}${rad("molecule-gO", [[0, "#ff9d8c"], [0.5, "#d9452b"], [1, "#8f2416"]])}${rad("molecule-gH", [[0, "#ffffff"], [0.6, "#e3e9ec"], [1, "#9aa5ab"]])}</defs>
${sh(108, 150, 70, 5)}
<path d="${bonds}" stroke="${K}" stroke-width="9" stroke-linecap="round"/><path d="${bonds}" stroke="#b8c2c8" stroke-width="5.5" stroke-linecap="round"/><path d="${bonds}" stroke="#eef2f4" stroke-width="1.6" stroke-linecap="round" transform="translate(-1 -1)"/>
${atom(H[4], 10, "gH")}${atom(H[1], 12, "gH")}${atom(C, 20, "gC")}${atom(C2, 19, "gC")}${atom(H[0], 12, "gH")}${atom(H[2], 12, "gH")}${atom(H[3], 12, "gH")}${atom(Ox, 17, "gO")}${atom(H[5], 11, "gH")}`;
    })()
  },
  {
    id: "beaker-bubbling", name: "Bubbling beaker", cat: "chemistry", tags: ["beaker", "chemistry", "reaction", "bubbles", "liquid", "lab"], vb: [160, 180],
    svg: `${sh(80, 168, 52, 5)}
<path d="M36 30H124V150Q124 162 112 162H48Q36 162 36 150Z" fill="#e3f1fb" opacity=".8"/>
<path d="M38 84H122V150Q122 160 112 160H48Q38 160 38 150Z" fill="#43a267"/><path d="M100 84H122V150Q122 160 112 160H104Q112 130 100 84Z" fill="#2e7d4a" opacity=".6"/>
<ellipse cx="80" cy="85" rx="42" ry="4" fill="#7fd197"/>
<g fill="#c8ecd2" stroke="#fff" stroke-width="1.2"><circle cx="60" cy="140" r="4"/><circle cx="72" cy="120" r="3"/><circle cx="96" cy="132" r="5"/><circle cx="86" cy="104" r="3.5"/><circle cx="108" cy="112" r="2.5"/><circle cx="54" cy="106" r="2.5"/><circle cx="64" cy="94" r="2"/></g>
<path d="M44 60h10M44 80h14M44 100h10M44 120h14M44 140h10" stroke="${K}" stroke-width="2" stroke-linecap="round"/>
<rect x="110" y="36" width="6" height="116" rx="3" fill="#fff" opacity=".7"/>
<path d="M36 30H124V150Q124 162 112 162H48Q36 162 36 150Z" fill="none"${O}/>
<path d="M30 25Q34 26 36 32V34M30 25H126" fill="none"${O}/><rect x="34" y="25" width="92" height="6" rx="3" fill="#eef6fb"${O2}/>
<g fill="#c8ecd2"${O1}><circle cx="72" cy="12" r="6"/><circle cx="90" cy="20" r="4.5"/><circle cx="98" cy="6" r="3.5"/><circle cx="58" cy="24" r="3"/></g>
<g fill="#fff" opacity=".85"><circle cx="70" cy="10" r="1.6"/><circle cx="89" cy="18.5" r="1.2"/></g>`
  },
  {
    id: "test-tube-rack", name: "Test tube rack", cat: "chemistry", tags: ["test tubes", "rack", "chemistry", "lab", "samples"], vb: [200, 160],
    svg: (() => {
      const tubes = [[50, 70, "#2f6fc4", "#6fa6e6"], [84, 84, "#e2557a", "#f598b3"], [118, 64, "#f5c431", "#ffe07a"], [152, 92, "#43a267", "#7fd197"]].map(([x, lv, c, l]) =>
        `<path d="M${x - 9} 22V120a9 9 0 0 0 18 0V22Z" fill="#eef6fb"/><path d="M${x - 9} ${lv}H${x + 9}V120a9 9 0 0 1 -18 0Z" fill="${c}"/><ellipse cx="${x}" cy="${lv}" rx="9" ry="2.2" fill="${l}"/>` +
        `<rect x="${x - 6}" y="26" width="3.5" height="92" rx="1.7" fill="#fff" opacity=".8"/><path d="M${x - 9} 22V120a9 9 0 0 0 18 0V22" fill="none"${O2}/><rect x="${x - 11}" y="17" width="22" height="6" rx="3" fill="#eef6fb"${O2}/>`).join("");
      return `${sh(100, 148, 88, 5)}
<rect x="22" y="62" width="10" height="70" fill="#a86f38"${O2}/><rect x="168" y="62" width="10" height="70" fill="#a86f38"${O2}/>
${tubes}
<rect x="18" y="60" width="164" height="14" rx="3" fill="#c98a4b"${O2}/><rect x="22" y="62" width="140" height="3" rx="1.5" fill="#e2ae78"/>
<rect x="16" y="126" width="168" height="16" rx="4" fill="#c98a4b"/><path d="M16 134H184V138a4 4 0 0 1 -4 4H20a4 4 0 0 1 -4 -4Z" fill="#a86f38"/><rect x="16" y="126" width="168" height="16" rx="4" fill="none"${O2}/>
<path d="M30 130Q80 128 120 131T170 130" stroke="#e2ae78" stroke-width="1.5" fill="none"/>`;
    })()
  },
  {
    id: "flask", name: "Erlenmeyer flask", cat: "chemistry", tags: ["flask", "erlenmeyer", "chemistry", "liquid", "lab"], vb: [150, 180],
    svg: `${sh(75, 168, 58, 5)}
<path d="M62 20H88V62L128 146Q132 160 118 160H32Q18 160 22 146L62 62Z" fill="#e3f1fb" opacity=".85"/>
<path d="M42 104H108L128 146Q131 158 118 158H32Q19 158 22 146Z" fill="#7b5cc4"/><path d="M92 104H108L128 146Q131 158 118 158H104Q112 130 92 104Z" fill="#5b3fa0" opacity=".7"/>
<ellipse cx="75" cy="104" rx="33" ry="3.5" fill="#b49be8"/>
<g fill="#d9ccf5" stroke="#fff" stroke-width="1"><circle cx="58" cy="140" r="3.5"/><circle cx="76" cy="126" r="3"/><circle cx="96" cy="144" r="4"/><circle cx="66" cy="116" r="2"/><circle cx="88" cy="114" r="2.4"/></g>
<path d="M66 26V64L30 140" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
<path d="M98 84h8M104 98h8M110 112h8M116 126h8" stroke="${K}" stroke-width="2" stroke-linecap="round"/>
<path d="M62 20H88V62L128 146Q132 160 118 160H32Q18 160 22 146L62 62Z" fill="none"${O}/>
<rect x="56" y="13" width="38" height="8" rx="3" fill="#eef6fb"${O2}/>
<g fill="#d9ccf5"${O1}><circle cx="82" cy="4" r="3"/><circle cx="70" cy="40" r="2.5"/><circle cx="78" cy="50" r="3"/></g>`
  },
  {
    id: "ph-scale", name: "pH scale", cat: "chemistry", tags: ["pH", "acid", "base", "neutral", "indicator", "scale"], vb: [220, 100],
    svg: (() => {
      const cols = ["#c62828", "#e53935", "#f4511e", "#fb8c00", "#fbc02d", "#fdd835", "#c0ca33", "#43a047", "#2e9e6f", "#26a69a", "#1e88e5", "#3949ab", "#5e35b1", "#7b1fa2", "#6a1b9a"];
      const w = 12.4, x0 = 17;
      let seg = "", dots = "";
      cols.forEach((c, i) => {
        seg += `<rect x="${r(x0 + i * w)}" y="32" width="${r(w + 0.4)}" height="34" fill="${c}"/>`;
        dots += `<circle cx="${r(x0 + i * w + w / 2)}" cy="76" r="${i % 7 === 0 ? 3 : 1.7}" fill="${i % 7 === 0 ? K : "#5c6a60"}"/>`;
      });
      let lines = "";
      for (let i = 1; i < 15; i++) lines += `M${r(x0 + i * w)} 32V66`;
      return `<defs><clipPath id="ph-scale-c1"><rect x="17" y="32" width="186" height="34" rx="8"/></clipPath></defs>
${sh(110, 90, 96, 4)}
<g clip-path="url(#ph-scale-c1)">${seg}<path d="${lines}" stroke="#fff" stroke-width="1.2" opacity=".55"/><rect x="17" y="32" width="186" height="9" fill="#fff" opacity=".22"/><rect x="17" y="58" width="186" height="8" fill="#000" opacity=".08"/></g>
<rect x="17" y="32" width="186" height="34" rx="8" fill="none"${O}/>
${dots}
<polygon points="110,30 103,18 117,18" fill="#43a047"${O2}/>
${drop(24, 14, 5, "#e53935", 1.5)}${drop(196, 14, 5, "#5e35b1", 1.5)}`;
    })()
  },
  {
    id: "crystals-chem", name: "Crystals", cat: "chemistry", tags: ["crystals", "crystal growing", "salt", "copper sulfate", "chemistry"], vb: [180, 160],
    svg: (() => {
      const cr = (x, y, w, h, a, L, D, Hl) => {
        const t = w * 0.75, hw = w / 2;
        return `<g transform="translate(${x} ${y}) rotate(${a})"><polygon points="${-hw},0 ${-hw},${-h} 0,${-h - t} 0,2" fill="${L}"/><polygon points="0,2 0,${-h - t} ${hw},${-h} ${hw},0" fill="${D}"/>` +
          `<polygon points="${r(-hw + 2)},${-4} ${r(-hw + 2)},${-h} ${r(-hw * 0.4)},${r(-h - t * 0.6)} ${r(-hw * 0.5)},${-6}" fill="${Hl}" opacity=".7"/>` +
          `<polygon points="${-hw},0 ${-hw},${-h} 0,${-h - t} ${hw},${-h} ${hw},0 0,2" fill="none"${O2}/><path d="M0 2V${-h - t}" stroke="${K}" stroke-width="1.2"/></g>`;
      };
      const B = ["#7fc4f0", "#2f6fc4", "#e3f4ff"], P = ["#b49be8", "#7b5cc4", "#efe6ff"];
      return `${sh(90, 146, 72, 6)}
<ellipse cx="90" cy="138" rx="72" ry="14" fill="#e3f1fb"${O2}/><ellipse cx="90" cy="136" rx="62" ry="9" fill="#cfe6f7"/>
${cr(60, 132, 18, 40, -38, ...P)}${cr(128, 132, 18, 46, 40, ...B)}${cr(76, 130, 22, 58, -16, ...B)}${cr(110, 130, 20, 54, 18, ...P)}${cr(94, 132, 26, 74, 2, ...B)}${cr(48, 138, 12, 18, -60, ...B)}${cr(140, 138, 12, 18, 64, ...P)}
${spark(150, 40, 7, "#f5c431")}${spark(34, 56, 5, "#8ec5ef")}${spark(120, 18, 4, "#b49be8")}`;
    })()
  },
  {
    id: "foam-reaction", name: "Foam reaction", cat: "chemistry", tags: ["foam", "reaction", "elephant toothpaste", "gas", "chemistry", "catalyst"], vb: [160, 190],
    svg: `${sh(80, 182, 66, 5)}
<ellipse cx="80" cy="176" rx="68" ry="10" fill="#9aa5ab"${O2}/><ellipse cx="80" cy="174" rx="60" ry="6" fill="#c9d1d5"/>
${cloud([[30, 170, 9], [44, 172, 8], [120, 170, 10], [134, 172, 7]], "#ffc2d1", "#ffe3ea", 2)}
<path d="M58 78H102V168H58Z" fill="#eef6fb"/><path d="M60 120H100V166H60Z" fill="#f598b3"/>
<rect x="63" y="84" width="4" height="78" rx="2" fill="#fff" opacity=".85"/>
<path d="M92 92h8M92 108h8M92 124h8M92 140h8M92 156h8" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/>
<path d="M58 78V168H102V78" fill="none"${O}/>
${tube("M54 76Q44 96 47 122T42 164", 15, "#ffc2d1")}${tube("M106 76Q116 96 113 122T118 164", 15, "#ffc2d1")}<path d="M52 80Q44 98 45 122T41 160M104 80Q112 98 111 122" fill="none" stroke="#fff4f7" stroke-width="5" stroke-linecap="round"/><rect x="48" y="164" width="64" height="8" rx="3" fill="#c9d1d5"${O2}/>
${cloud([[80, 72, 14], [80, 52, 16], [76, 32, 17], [92, 18, 13], [64, 18, 12], [100, 38, 12], [58, 46, 11], [52, 70, 10], [108, 68, 10], [40, 166, 9], [120, 166, 9]], "#ffc2d1", "#fff4f7")}
<g fill="#fff3b0"><circle cx="70" cy="26" r="4"/><circle cx="90" cy="46" r="5"/><circle cx="72" cy="62" r="3.5"/><circle cx="104" cy="66" r="3"/><circle cx="54" cy="44" r="3"/></g>
<g fill="#fff"><circle cx="64" cy="14" r="3"/><circle cx="88" cy="12" r="2.5"/><circle cx="100" cy="32" r="2"/></g>`
  },

  // ===================== MAGNETS =====================
  {
    id: "horseshoe-magnet", name: "Horseshoe magnet", cat: "magnets", tags: ["magnet", "horseshoe", "poles", "magnetism", "attract"], vb: [180, 170],
    svg: `<defs>${silver("horseshoe-magnet-g1")}</defs>
<path d="M56 140Q56 160 90 160Q124 160 124 140M46 140Q44 168 90 168Q136 168 134 140" fill="none" stroke="#2f6fc4" stroke-width="2.2" stroke-dasharray="4 4" stroke-linecap="round"/>
<path d="M40 140V60A50 50 0 0 1 140 60V140H108V60A18 18 0 0 0 72 60V140Z" fill="#d9452b"/>
<path d="M108 60A18 18 0 0 0 90 42V10A50 50 0 0 1 140 60V140H124V60Q124 30 100 20Q108 40 108 60Z" fill="#b8321f" opacity=".75"/>
<path d="M50 118V60A40 40 0 0 1 82 21" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35"/>
<rect x="40" y="116" width="32" height="24" fill="url(#horseshoe-magnet-g1)"/><rect x="108" y="116" width="32" height="24" fill="url(#horseshoe-magnet-g1)"/>
<path d="M40 116H72M108 116H140" stroke="${K}" stroke-width="2"/>
<path d="M40 140V60A50 50 0 0 1 140 60V140H108V60A18 18 0 0 0 72 60V140Z" fill="none"${O}/>
<path d="M44 120h10M112 120h10" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
<path d="M26 128l-10 -4M28 140h-12M154 128l10 -4M152 140h12" stroke="#f5c431" stroke-width="3" stroke-linecap="round"/>`
  },
  {
    id: "bar-magnet-field", name: "Bar magnet field lines", cat: "magnets", tags: ["magnetic field", "bar magnet", "field lines", "north", "south", "diagram"], vb: [220, 150],
    svg: (() => {
      let d = "", heads = "";
      const head = (x, y, dir) => `<polygon points="${x + 5 * dir},${y} ${x - 4 * dir},${y - 4.5} ${x - 4 * dir},${y + 4.5}" fill="#2f6fc4"/>`;
      for (let i = 0; i < 4; i++) {
        const a = 34 + 30 * i, b = 22 + 15 * i;
        const yt = 71 - 1.5 * i, yb = 79 + 1.5 * i;
        d += `M72 ${yt}C${72 - a} ${yt - b} ${148 + a} ${yt - b} 148 ${yt}`;
        d += `M72 ${yb}C${72 - a} ${yb + b} ${148 + a} ${yb + b} 148 ${yb}`;
        heads += head(110, r(yt - 0.75 * b), 1) + head(110, r(yb + 0.75 * b), 1);
      }
      d += "M70 75H14M150 75H206";
      heads += head(30, 75, -1) + head(194, 75, -1);
      return `${sh(110, 98, 44, 4)}
<path d="${d}" fill="none" stroke="#2f6fc4" stroke-width="2" stroke-linecap="round"/>${heads}
<rect x="70" y="63" width="40" height="24" rx="3" fill="#d9452b"/><rect x="110" y="63" width="40" height="24" rx="3" fill="#2f6fc4"/>
<rect x="74" y="66" width="72" height="4" rx="2" fill="#fff" opacity=".35"/><rect x="70" y="80" width="80" height="7" fill="#000" opacity=".12"/>
<rect x="70" y="63" width="80" height="24" rx="3" fill="none"${O}/><path d="M110 63V87" stroke="${K}" stroke-width="2"/>`;
    })()
  },
  {
    id: "compass", name: "Magnetic compass", cat: "magnets", tags: ["compass", "navigation", "north", "magnetic", "needle"], vb: [170, 180],
    svg: (() => {
      let t = "";
      for (let i = 0; i < 36; i++) { const a = i * 10 * Math.PI / 180, r1 = i % 9 === 0 ? 38 : 44; t += `M${r(85 + r1 * Math.sin(a))} ${r(95 - r1 * Math.cos(a))}L${r(85 + 50 * Math.sin(a))} ${r(95 - 50 * Math.cos(a))}`; }
      return `<defs>${lin("compass-g1", [[0, "#ffe08a"], [0.5, "#e0a93a"], [1, "#9c6a1c"]], 1, 1)}</defs>
${sh(85, 168, 56, 6)}
<rect x="79" y="20" width="12" height="14" rx="3" fill="url(#compass-g1)"${O2}/>
<circle cx="85" cy="16" r="8" fill="none"${st(7)}/><circle cx="85" cy="16" r="8" fill="none" stroke="#e0a93a" stroke-width="3.5"/>
<circle cx="85" cy="95" r="64" fill="url(#compass-g1)"${O}/>
<circle cx="85" cy="95" r="54" fill="#fffbea"${O2}/>
<path d="${t}" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/>
<polygon points="85,59 90,90 121,95 90,100 85,131 80,100 49,95 80,90" fill="#cfe6d6"${O1}/>
<polygon points="85,71 88,92 109,95 88,98 85,119 82,98 61,95 82,92" fill="#e6f2e9" transform="rotate(45 85 95)"${O1}/>
<g transform="rotate(18 85 95)"><polygon points="85,50 93,95 77,95" fill="#c6362c"${O2}/><polygon points="85,140 93,95 77,95" fill="#eef2f4"${O2}/><polygon points="85,50 85,95 77,95" fill="#e2554a"/><polygon points="85,50 93,95 77,95" fill="none"${O2}/></g>
<circle cx="85" cy="95" r="5" fill="#e0a93a"${O2}/>
<path d="M44 70A50 50 0 0 1 78 46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`;
    })()
  },
  {
    id: "iron-filings", name: "Iron filings pattern", cat: "magnets", tags: ["iron filings", "magnetic field", "bar magnet", "pattern", "experiment"], vb: [220, 160],
    svg: (() => {
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const N = [86, 80], S = [134, 80];
      const pts = [];
      for (let x = 16; x < 206; x += 8.5) for (let y = 16; y < 146; y += 8) pts.push([x + rnd() * 5 - 2.5, y + rnd() * 5 - 2.5]);
      for (let k = 0; k < 70; k++) { const P = k % 2 ? N : S, a = rnd() * 6.283, d = 14 + rnd() * 18; pts.push([P[0] + d * Math.cos(a), P[1] + d * Math.sin(a)]); }
      let d = "";
      for (const [x, y] of pts) {
        if (x > 72 && x < 148 && y > 66 && y < 94) continue;
        if (x < 14 || x > 206 || y < 14 || y > 146) continue;
        const f = (P, s) => { const dx = x - P[0], dy = y - P[1], q = Math.pow(dx * dx + dy * dy, 1.5); return [s * dx / q, s * dy / q]; };
        const a = f(N, 1), b = f(S, -1), bx = a[0] + b[0], by = a[1] + b[1], L = Math.hypot(bx, by);
        const len = 2.6 + rnd() * 1.4;
        d += `M${Math.round(x - (bx / L) * len)} ${Math.round(y - (by / L) * len)}l${Math.round((2 * bx / L) * len)} ${Math.round((2 * by / L) * len)}`;
      }
      return `<rect x="12" y="12" width="204" height="144" rx="6" fill="#12301e" opacity=".12"/>
<rect x="8" y="8" width="204" height="144" rx="6" fill="#fffdf6"${O2}/>
<rect x="76" y="68" width="34" height="24" rx="3" fill="#d9452b" opacity=".22"/><rect x="110" y="68" width="34" height="24" rx="3" fill="#2f6fc4" opacity=".22"/>
<path d="${d}" stroke="#4a4f57" stroke-width="1.6" stroke-linecap="round"/>
<rect x="76" y="68" width="68" height="24" rx="3" fill="none" stroke="#9aa5ab" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    })()
  },
  {
    id: "magnet-attract", name: "Magnet attracting paper clips", cat: "magnets", tags: ["magnet", "attract", "paper clips", "magnetism", "force"], vb: [200, 170],
    svg: `${sh(110, 160, 70, 5)}
<g transform="rotate(22 76 58)"><rect x="26" y="45" width="50" height="26" rx="3" fill="#d9452b"/><rect x="76" y="45" width="50" height="26" rx="3" fill="#2f6fc4"/>
<rect x="30" y="48" width="92" height="4" rx="2" fill="#fff" opacity=".35"/><rect x="26" y="63" width="100" height="8" fill="#000" opacity=".12"/>
<rect x="26" y="45" width="100" height="26" rx="3" fill="none"${O}/><path d="M76 45V71" stroke="${K}" stroke-width="2"/></g>
${[[114, 84, 6], [112, 119, -12], [146, 84, -62], [152, 116, -40]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) scale(1.4)">${clip(0, 0, a)}</g>`).join("")}
<path d="M176 92q8 -2 12 -10M180 126q6 -4 8 -12M170 150q10 -4 14 -12" fill="none" stroke="#b8c2c8" stroke-width="2.5" stroke-linecap="round"/>
<path d="M134 92l6 -4M140 102l7 -2" stroke="#f5c431" stroke-width="2.5" stroke-linecap="round"/>`
  },

  // ===================== SOUND =====================
  {
    id: "sound-waves", name: "Sound waves", cat: "sound", tags: ["sound", "waves", "compression", "wavelength", "vibration", "longitudinal"], vb: [220, 150],
    svg: (() => {
      const lam = 64, x0 = 14, x1 = 206;
      let xs = [], x = x0;
      while (x < x1) { xs.push(x); x += 6.2 / (1 + 0.62 * Math.cos(2 * Math.PI * (x - x0) / lam)); }
      const lines = xs.map((v) => `M${r(v)} 16V58`).join("");
      let w = "";
      for (let v = x0; v <= x1; v += 2) w += (v === x0 ? "M" : "L") + r(v) + " " + r(104 - 26 * Math.cos(2 * Math.PI * (v - x0) / lam));
      let guide = "";
      for (let v = x0; v <= x1; v += lam) guide += `M${v} 62V76`;
      return `<rect x="8" y="10" width="204" height="54" rx="10" fill="#e8f1fb"/>
<path d="${lines}" stroke="#2f6fc4" stroke-width="2.2" stroke-linecap="round"/>
<path d="${guide}" stroke="#9aa5ab" stroke-width="1.6" stroke-dasharray="2 3"/>
<path d="M10 104H210" stroke="#b8c2c8" stroke-width="1.6" stroke-dasharray="4 4"/>
<path d="${w}" fill="none"${st(6.5)}/><path d="${w}" fill="none" stroke="#e8622a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
${arrow(14 + lam, 142, 14 + 2 * lam, 142, "#43a267", 2.2, "", 6)}${arrow(14 + 2 * lam, 142, 14 + lam, 142, "#43a267", 2.2, "", 6)}`;
    })()
  },
  {
    id: "tuning-fork", name: "Tuning fork", cat: "sound", tags: ["tuning fork", "vibration", "sound", "frequency", "pitch"], vb: [140, 190],
    svg: `<defs>${silver("tuning-fork-g1")}</defs>
${sh(70, 184, 24, 4)}
<path d="M44 22V100A26 26 0 0 0 96 100V22" fill="none" stroke="#9aa5ab" stroke-width="2" stroke-dasharray="3 4" transform="translate(70 60) scale(1.08 1) translate(-70 -60)" opacity=".7"/>
<path d="M48 20V100A22 22 0 0 0 92 100V20H83V100A13 13 0 0 1 57 100V20Z" fill="url(#tuning-fork-g1)"${O2}/>
<rect x="65" y="120" width="10" height="52" rx="2" fill="url(#tuning-fork-g1)"${O2}/>
<circle cx="70" cy="176" r="8" fill="url(#tuning-fork-g1)"${O2}/>
<path d="M51 26V96M86 26V96" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>
<path d="M34 28Q28 44 34 60M24 22Q16 44 24 66M106 28Q112 44 106 60M116 22Q124 44 116 66" fill="none" stroke="#2f6fc4" stroke-width="3" stroke-linecap="round"/>
<path d="M14 18Q6 44 14 72M126 18Q134 44 126 72" fill="none" stroke="#8ec5ef" stroke-width="2.5" stroke-linecap="round"/>`
  },
  {
    id: "speaker", name: "Loudspeaker", cat: "sound", tags: ["speaker", "loudspeaker", "sound", "vibration", "audio"], vb: [200, 170],
    svg: (() => {
      const drv = (cx, cy, R) => `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#26292b"${O2}/><circle cx="${cx}" cy="${cy}" r="${r(R * 0.8)}" fill="#4a4f57"/><circle cx="${cx}" cy="${cy}" r="${r(R * 0.62)}" fill="none" stroke="#3a3f44" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${r(R * 0.36)}" fill="#6b737b"${O1}/><circle cx="${r(cx - R * 0.12)}" cy="${r(cy - R * 0.12)}" r="${r(R * 0.12)}" fill="#c9d1d5"/><path d="M${r(cx - R * 0.6)} ${r(cy - R * 0.3)}A${r(R * 0.68)} ${r(R * 0.68)} 0 0 1 ${r(cx - R * 0.15)} ${r(cy - R * 0.66)}" stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/>`;
      return `${sh(78, 164, 58, 5)}
<polygon points="114,20 126,28 126,160 114,156" fill="#8a5a2e"${O2}/>
<rect x="28" y="16" width="88" height="142" rx="8" fill="#c98a4b"${O2}/><rect x="34" y="22" width="5" height="128" rx="2.5" fill="#fff" opacity=".22"/>
${drv(72, 50, 17)}${drv(72, 110, 32)}
<path d="M140 92A26 26 0 0 1 140 128M152 80A42 42 0 0 1 152 140M164 68A58 58 0 0 1 164 152" fill="none" stroke="#2f6fc4" stroke-width="4" stroke-linecap="round"/>
<path d="M176 58A72 72 0 0 1 176 162" fill="none" stroke="#8ec5ef" stroke-width="3" stroke-linecap="round"/>`;
    })()
  },
  {
    id: "music-notes", name: "Music notes", cat: "sound", tags: ["music", "notes", "sound", "pitch", "melody"], vb: [180, 150],
    svg: `<path d="M6 50Q60 34 100 46T176 40M6 64Q60 48 100 60T176 54M6 78Q60 62 100 74T176 68M6 92Q60 76 100 88T176 82M6 106Q60 90 100 102T176 96" fill="none" stroke="#cfe6d6" stroke-width="2" stroke-linecap="round"/>
<path d="M58 112V40L106 28V100" fill="none"${st(8)}/><path d="M58 112V40L106 28V100" fill="none" stroke="#2e7d4a" stroke-width="3.5" stroke-linejoin="round"/>
<polygon points="56,38 108,25 108,38 56,51" fill="#2e7d4a"${O2}/><polygon points="58,42 104,30 104,33 58,45" fill="#7fd197"/>
<ellipse cx="48" cy="114" rx="12" ry="9" transform="rotate(-22 48 114)" fill="#2e7d4a"${O2}/><ellipse cx="96" cy="102" rx="12" ry="9" transform="rotate(-22 96 102)" fill="#2e7d4a"${O2}/>
<ellipse cx="44" cy="110" rx="4" ry="2.4" transform="rotate(-22 44 110)" fill="#fff" opacity=".6"/><ellipse cx="92" cy="98" rx="4" ry="2.4" transform="rotate(-22 92 98)" fill="#fff" opacity=".6"/>
<path d="M150 84V30Q154 44 166 50Q176 58 170 74" fill="none"${st(8)}/><path d="M150 84V30Q154 44 166 50Q176 58 170 74" fill="none" stroke="#2f6fc4" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
<ellipse cx="140" cy="86" rx="12" ry="9" transform="rotate(-22 140 86)" fill="#2f6fc4"${O2}/><ellipse cx="136" cy="82" rx="4" ry="2.4" transform="rotate(-22 136 82)" fill="#fff" opacity=".6"/>
${spark(24, 26, 6, "#f5c431")}${spark(126, 128, 5, "#f5c431")}`
  },
  {
    id: "ear-diagram", name: "Ear diagram", cat: "sound", tags: ["ear", "hearing", "eardrum", "cochlea", "anatomy", "diagram"], vb: [220, 160],
    svg: (() => {
      let sp = "";
      for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * 2.6 * 2 * Math.PI, rr = 14 - 11.5 * t; sp += (i ? "L" : "M") + r(168 + rr * Math.cos(a)) + " " + r(104 + rr * Math.sin(a)); }
      return `<rect x="44" y="18" width="172" height="130" rx="18" fill="#f6dcc8"${O2}/>
<path d="M98 30Q150 18 198 40Q214 80 198 130Q150 146 100 132Q90 80 98 30Z" fill="#efe3cc"/>
${tube("M134 94Q150 116 172 140", 7, "#e8a888")}
<path d="M48 30C22 20 4 42 8 72C12 98 20 112 30 126C38 138 54 138 54 124C54 112 46 106 48 96Z" fill="#f2c9a5"${O}/>
<path d="M44 40C26 36 18 56 20 74C22 92 28 104 38 116" fill="none" stroke="#d9a07f" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="44" cy="82" rx="9" ry="13" fill="#d9967a"/>
<path d="M40 72Q80 68 120 72V92Q80 88 40 92Z" fill="#eeb49a"${O1}/><path d="M48 77Q82 73 116 75" stroke="#f6c8b0" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<ellipse cx="137" cy="82" rx="16" ry="19" fill="#fbe9dd"${O1}/>
<ellipse cx="121" cy="82" rx="3" ry="13" fill="#f9e4d4"${O1} transform="rotate(-10 121 82)"/>
<path d="M122 88L125 72Q126 62 132 62Q137 64 134 70L127 90Z" fill="#fff6e3"${O1}/>
<path d="M133 62Q142 58 144 66L140 82L137 81L138 70Z" fill="#fff6e3"${O1}/>
<path d="M139 82L149 76V90Z" fill="#fff6e3"${O1}/><path d="M142 82L147 79V87Z" fill="#fbe9dd"/>
${tube("M154 50A10 15 0 1 1 156 72M164 62A16 8 0 1 1 168 72M170 38A9 14 0 1 1 164 66", 4.5, "#e7a6c4")}
<ellipse cx="158" cy="80" rx="10" ry="8" fill="#e7a6c4"${O2}/>
<circle cx="168" cy="104" r="16" fill="#e7a6c4"${O2}/><path d="${sp}" fill="none" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>
${tube("M180 92Q196 86 212 78", 6, "#f5c431")}<path d="M184 90L172 84M186 92L178 100" stroke="#c9961a" stroke-width="2" stroke-linecap="round"/>`;
    })()
  },
  {
    id: "string-vibration", name: "Vibrating string", cat: "sound", tags: ["string", "vibration", "standing wave", "pitch", "monochord", "guitar"], vb: [220, 120],
    svg: (() => {
      const c = (A) => { let d = ""; for (let i = 0; i <= 40; i++) { const x = 30 + i * 4; d += (i ? "L" : "M") + x + " " + r(50 - A * Math.sin(Math.PI * i / 40)); } return d; };
      return `${sh(110, 112, 100, 5)}
<rect x="10" y="74" width="200" height="30" rx="6" fill="#c98a4b"/><path d="M10 92H210V98a6 6 0 0 1 -6 6H16a6 6 0 0 1 -6 -6Z" fill="#a86f38"/><rect x="10" y="74" width="200" height="30" rx="6" fill="none"${O2}/>
<ellipse cx="110" cy="84" rx="12" ry="5" fill="#5e3d1f"${O1}/><path d="M24 80Q80 77 130 80T200 79" stroke="#e2ae78" stroke-width="1.5" fill="none"/>
<path d="${c(20)}" fill="none" stroke="#2f6fc4" stroke-width="2.2" opacity=".55"/><path d="${c(-20)}" fill="none" stroke="#2f6fc4" stroke-width="2.2" opacity=".55"/>
<path d="${c(10)}" fill="none" stroke="#2f6fc4" stroke-width="1.6" opacity=".3"/><path d="${c(-10)}" fill="none" stroke="#2f6fc4" stroke-width="1.6" opacity=".3"/>
<path d="M30 50H190" stroke="${K}" stroke-width="2.6"/>
<polygon points="30,48 22,76 38,76" fill="#eef2f4"${O2}/><polygon points="190,48 182,76 198,76" fill="#eef2f4"${O2}/>
<path d="M20 50H30" stroke="${K}" stroke-width="2.6"/><circle cx="16" cy="50" r="5" fill="#9aa5ab"${O2}/>
<path d="M196 50Q206 56 206 74" stroke="${K}" stroke-width="2.6" fill="none"/><rect x="200" y="72" width="12" height="14" rx="2" fill="#5d646b"${O2}/>
<path d="M104 18q6 -6 12 0M98 12q12 -10 24 0" fill="none" stroke="#f5c431" stroke-width="2.5" stroke-linecap="round"/>`;
    })()
  },

  // ===================== EXTRAS =====================
  {
    id: "earth-planet", name: "Planet Earth", cat: "astronomy", tags: ["earth", "planet", "globe", "world", "creation"], vb: [160, 160],
    svg: `<defs>${rad("earth-planet-g1", [[0, "#8ec5ef"], [0.55, "#3f86d6"], [1, "#1f4f8f"]], 0.38, 0.34, 0.75)}<clipPath id="earth-planet-c1"><circle cx="80" cy="80" r="60"/></clipPath></defs>
<circle cx="80" cy="80" r="70" fill="#8ec5ef" opacity=".25"/>
<circle cx="80" cy="80" r="60" fill="url(#earth-planet-g1)"/>
<g clip-path="url(#earth-planet-c1)" fill="#5cb874" stroke="#2e7d4a" stroke-width="1.5" stroke-linejoin="round">
<path d="M34 36Q50 26 66 34Q74 44 64 52Q58 60 62 70Q58 78 50 74Q44 62 36 58Q26 50 34 36Z"/><path d="M58 82Q70 80 74 92Q76 106 68 118Q62 128 58 116Q56 104 52 96Q50 86 58 82Z"/>
<path d="M94 30Q110 24 122 34Q126 42 118 46Q130 50 132 62Q130 74 120 70Q112 64 106 70Q100 78 96 68Q100 58 92 52Q86 40 94 30Z"/><path d="M100 84Q114 80 120 92Q122 106 110 112Q100 110 102 98Q96 90 100 84Z"/><path d="M118 116Q130 112 134 120Q128 128 118 124Z"/></g>
<g clip-path="url(#earth-planet-c1)" fill="none" stroke="#fff" stroke-linecap="round" opacity=".85"><path d="M24 64Q44 58 58 64" stroke-width="4"/><path d="M84 98Q104 92 124 100" stroke-width="4"/><path d="M60 136Q80 130 100 136" stroke-width="3.5"/><path d="M76 18Q92 14 106 20" stroke-width="3"/></g>
<circle cx="80" cy="80" r="60" fill="none"${O}/>
<path d="M38 56Q46 36 66 28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>
${spark(146, 20, 6, "#f5c431")}${spark(16, 140, 5, "#f5c431")}`
  },
  {
    id: "snowflake", name: "Snowflake", cat: "weather", tags: ["snowflake", "snow", "ice crystal", "winter", "weather"], vb: [160, 160],
    svg: (() => {
      const arm = "M0 0V-62M0 -22L-14 -34M0 -22L14 -34M0 -40L-11 -50M0 -40L11 -50M0 -54L-6 -60M0 -54L6 -60";
      const all = [0, 60, 120, 180, 240, 300].map((a) => `<path d="${arm}" transform="rotate(${a})"/>`).join("");
      return `<g transform="translate(80 80)"><g fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${all}</g>
<g fill="none" stroke="#8ec5ef" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${all}</g>
<g fill="none" stroke="#e3f4ff" stroke-width="1.8" stroke-linecap="round">${all}</g>
<polygon points="0,-12 10.4,-6 10.4,6 0,12 -10.4,6 -10.4,-6" fill="#cfe8ff"${O2}/><circle r="3.5" fill="#fff"/></g>
${spark(26, 26, 6, "#8ec5ef")}${spark(138, 132, 5, "#8ec5ef")}`;
    })()
  },
];
