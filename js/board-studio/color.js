/* Small color helpers used by the renderer, templates, and inspector. */
export function hexToRgb(hex) {
  const h = String(hex || "#000000").replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map(c => c + c).join("") : h.slice(0, 6), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgbToHex = (r, g, b) => "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
export const shade = (hex, amt) => amt < 0 ? mix(hex, "#000000", -amt) : mix(hex, "#ffffff", amt);
export function luminance(hex) {
  const c = hexToRgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a, b) {
  const L1 = luminance(a), L2 = luminance(b);
  return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
}
export const readableOn = (bg) => contrast(bg, "#ffffff") >= contrast(bg, "#1b1f1c") ? "#ffffff" : "#1b1f1c";
export const rgba = (hex, a) => { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; };

/* Plain-word names for construction-paper shopping lists. */
const NAMED = [
  ["white", "#ffffff"], ["cream", "#fff8e1"], ["ivory", "#f8f1dc"], ["light gray", "#d9dcdf"], ["gray", "#8f969c"],
  ["black", "#1b1f1c"], ["dark green", "#1f5131"], ["green", "#2e7d4a"], ["light green", "#a8d5b5"], ["lime", "#a6c94a"],
  ["yellow", "#f5c431"], ["light yellow", "#fdeaa0"], ["gold", "#c99a12"], ["orange", "#ec8a2e"], ["peach", "#f6c7a0"],
  ["red", "#c6362c"], ["pink", "#ef8fb3"], ["maroon", "#7a2333"], ["purple", "#7b4fb0"], ["lavender", "#c9b6e8"],
  ["navy", "#1d2f5e"], ["blue", "#2f6fc4"], ["light blue", "#a9cdf0"], ["sky blue", "#6db7e8"], ["teal", "#1d8f8a"],
  ["turquoise", "#3cc0b8"], ["brown", "#7a4b28"], ["tan", "#d8b583"], ["kraft brown", "#c49a6c"], ["silver", "#bfc5cb"]
];
export function colorName(hex) {
  const [r, g, b] = hexToRgb(hex);
  let best = NAMED[0], bd = 1e9;
  for (const n of NAMED) {
    const [R, G, B] = hexToRgb(n[1]);
    const d = (r - R) ** 2 * 0.3 + (g - G) ** 2 * 0.59 + (b - B) ** 2 * 0.11;
    if (d < bd) { bd = d; best = n; }
  }
  return best[0];
}
