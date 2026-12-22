/* Mr. Watford's Math Lab: the math engine.
   Exact fractions, a random-number helper, math typesetting, and the answer checker.
   Nothing here touches the page, so tools/math-lab/test.mjs can test it on its own. */

/* ---------- Random numbers ---------- */
export function makeRandom(seed) {
  let s = (seed === undefined ? Math.floor(Math.random() * 4294967296) : seed) >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = {
    next,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    coin: () => next() < 0.5,
    sign: () => (next() < 0.5 ? -1 : 1),
    nz: (a, b) => { let n; do { n = R.int(a, b); } while (n === 0); return n; },
    not: (a, b, ...bad) => { let n; do { n = R.int(a, b); } while (bad.includes(n)); return n; },
    shuffle: (list) => {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) { const j = R.int(0, i); [out[i], out[j]] = [out[j], out[i]]; }
      return out;
    }
  };
  return R;
}

/* ---------- Whole-number helpers ---------- */
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
export function primes(n) { const out = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { out.push(p); n /= p; } if (n > 1) out.push(n); return out; }
export const isPrime = (n) => n > 1 && primes(n).length === 1;
/* Round halves away from zero, without 1.005-style surprises. */
export function round(x, places = 0) {
  const s = x < 0 ? -1 : 1, k = 10 ** places;
  return (s * Math.round(Math.abs(x) * k + 1e-7)) / k || 0;
}

/* ---------- Exact fractions ---------- */
export class Q {
  constructor(n, d = 1) {
    if (d === 0) throw new Error("zero denominator");
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    this.n = n / g || 0; this.d = d / g;
  }
  static of(x) { return x instanceof Q ? x : new Q(x); }
  add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Q.of(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = Q.of(o); return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  eq(o) { o = Q.of(o); return this.n === o.n && this.d === o.d; }
  get v() { return this.n / this.d; }
  /* "3/4" for answers */
  toString() { return this.d === 1 ? String(this.n) : this.n + "/" + this.d; }
  /* "{3/4}" for typesetting (stacked fraction) */
  get tx() { return this.d === 1 ? String(this.n) : (this.n < 0 ? "-" : "") + "{" + Math.abs(this.n) + "/" + this.d + "}"; }
}

/* ---------- Writing expressions as text ---------- */
export const par = (x) => { const s = x instanceof Q ? x.tx : String(x); return s.startsWith("-") ? "(" + s + ")" : s; };
export const plus = (n) => (n < 0 ? " - " + Math.abs(n) : " + " + n);
export const co = (n, v) => (n === 1 ? v : n === -1 ? "-" + v : n + v);
/* lin(3, -4, "x") → "3x - 4" */
export function lin(a, b, v = "x") {
  if (a === 0) return String(b);
  return co(a, v) + (b === 0 ? "" : plus(b));
}
/* "3x - 2y" style */
export function two(a, b, x = "x", y = "y") {
  return co(a, x) + (b < 0 ? " - " : " + ") + co(Math.abs(b), y);
}
export const money = (n) => "$" + (Math.abs(n % 1) < 1e-9 ? Math.round(n).toLocaleString("en-US") : n.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ","));
export const num = (x, p = 6) => String(round(x, p));

/* ---------- Typesetting ----------
   math("{3/4}x^2 - sqrt{16}") → HTML with stacked fractions, exponents, and roots.
   rich("Solve `3x = 12`.")    → text where the parts in `backticks` are math. */
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function group(s, i) { let depth = 0; for (let j = i; j < s.length; j++) { if (s[j] === "{") depth++; if (s[j] === "}" && --depth === 0) return j; } return s.length; }
export function math(s) {
  s = String(s);
  let out = "", i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    let m;
    if ((m = /^(sqrt|cbrt|bar|text)\{/.exec(rest))) {
      const start = i + m[1].length, end = group(s, start), inner = s.slice(start + 1, end);
      if (m[1] === "text") out += '<span class="mt">' + esc(inner) + "</span>";
      else if (m[1] === "bar") out += '<span class="mbar">' + math(inner) + "</span>";
      else out += '<span class="mroot">' + (m[1] === "cbrt" ? "∛" : "√") + "<span>" + math(inner) + "</span></span>";
      i = end + 1; continue;
    }
    if (s[i] === "{") {
      const end = group(s, i), inner = s.slice(i + 1, end);
      let depth = 0, cut = -1;
      for (let j = 0; j < inner.length; j++) { if (inner[j] === "{") depth++; if (inner[j] === "}") depth--; if (inner[j] === "/" && depth === 0) { cut = j; break; } }
      out += cut < 0 ? math(inner) : '<span class="mfrac"><span>' + math(inner.slice(0, cut)) + '</span><span class="sr"> over </span><span>' + math(inner.slice(cut + 1)) + "</span></span>";
      i = end + 1; continue;
    }
    if (s[i] === "^") {
      if (s[i + 1] === "{") { const end = group(s, i + 1); out += "<sup>" + math(s.slice(i + 2, end)) + "</sup>"; i = end + 1; continue; }
      m = /^\^(-?[A-Za-z0-9]+)/.exec(rest);
      if (m) { out += "<sup>" + math(m[1]) + "</sup>"; i += m[0].length; continue; }
    }
    if ((m = /^(<=|>=|!=|\+-|->|~=)/.exec(rest))) { out += { "<=": "≤", ">=": "≥", "!=": "≠", "+-": "±", "->": "→", "~=": "≈" }[m[1]]; i += 2; continue; }
    if ((m = /^pi(?![a-z])/.exec(rest))) { out += "π"; i += 2; continue; }
    if ((m = /^[A-Za-z]+/.exec(rest))) { out += m[0].length === 1 ? "<i>" + m[0] + "</i>" : /^[a-z]{2,3}$/.test(m[0]) && !/^(of|and|or|is|cm|ft|in|km|sq)$/.test(m[0]) ? "<i>" + m[0] + "</i>" : m[0]; i += m[0].length; continue; }
    const c = s[i++];
    out += c === "-" ? "−" : c === "*" ? "·" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === "&" ? "&amp;" : c;
  }
  return out;
}
export const rich = (s) => String(s).split("`").map((part, i) => (i % 2 ? '<span class="m">' + math(part) + "</span>" : esc(part).replace(/(^|[\s(“|])-(?=[\d.])/g, "$1−"))).join("");
/* The same text with no HTML (for screen readers and labels) */
export const plain = (s) => rich(s).replace(/<sup>/g, "^").replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/* ---------- Reading what a student typed ---------- */
export function tidy(text) {
  return String(text).trim().toLowerCase()
    .replace(/[−–—]/g, "-").replace(/[×⋅·∙]/g, "*").replace(/÷/g, "/").replace(/π/g, "pi")
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (s) => "^" + [...s].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).map((n) => (n < 0 ? "-" : n)).join("")).replace(/≤|=</g, "<=").replace(/≥|=>/g, ">=")
    .replace(/\{(\d+)\/(\d+)\}/g, "($1/$2)")
    .replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
}
/* A small, safe expression reader (no eval). Returns a function of the variables, or null. */
export function parse(text) {
  let s = tidy(text).replace(/\*\*/g, "^").replace(/\$|°/g, "");
  s = s.replace(/(^|[^\d./])(\d+)\s+(\d+)\/(\d+)/g, "$1($2+$3/$4)"); // mixed numbers: 3 1/4
  s = s.replace(/^-\s*(\d+)\s+(\d+)\/(\d+)$/, "-($1+$2/$3)");
  s = s.replace(/√\s*\(/g, "sqrt(").replace(/√\s*(\d+(\.\d+)?|[a-z])/g, "sqrt($1)").replace(/sqrt\{([^{}]*)\}/g, "sqrt($1)");
  s = s.replace(/\s+/g, "");
  if (!s) return null;
  let i = 0;
  const vars = new Set();
  const fail = () => { throw new Error("cannot read"); };
  const sum = () => { let a = product(); while (s[i] === "+" || s[i] === "-") { const op = s[i++], l = a, r = product(); a = op === "+" ? (v) => l(v) + r(v) : (v) => l(v) - r(v); } return a; };
  const product = () => {
    let a = unary();
    while (i < s.length) {
      if (s[i] === "*" || s[i] === "/") { const op = s[i++], l = a, r = unary(); a = op === "*" ? (v) => l(v) * r(v) : (v) => l(v) / r(v); }
      else if (/[a-z0-9(.]/.test(s[i])) { const l = a, r = power(); a = (v) => l(v) * r(v); }
      else break;
    }
    return a;
  };
  const unary = () => { if (s[i] === "-") { i++; const r = unary(); return (v) => -r(v); } if (s[i] === "+") { i++; return unary(); } return power(); };
  const power = () => { const b = atom(); if (s[i] === "^") { i++; const e = unary(); return (v) => b(v) ** e(v); } return b; };
  const atom = () => {
    let m;
    const rest = s.slice(i);
    if ((m = /^(\d+\.?\d*|\.\d+)/.exec(rest))) { i += m[0].length; const n = Number(m[0]); return () => n; }
    if (rest.startsWith("sqrt(")) { i += 5; const r = sum(); if (s[i++] !== ")") fail(); return (v) => Math.sqrt(r(v)); }
    if (rest.startsWith("pi")) { i += 2; return () => Math.PI; }
    if (s[i] === "(") { i++; const r = sum(); if (s[i++] !== ")") fail(); return r; }
    if (s[i] === "|") { i++; const r = sum(); if (s[i++] !== "|") fail(); return (v) => Math.abs(r(v)); }
    if (/[a-z]/.test(s[i] || "")) { const n = s[i++]; vars.add(n); return (v) => v[n]; }
    return fail();
  };
  try { const f = sum(); if (i !== s.length) return null; f.vars = vars; return f; } catch (e) { return null; }
}
const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/* Number typed as 7, -3.5, 3/4, 1 3/4, $1,200, 25% → value (the % sign is only a label), or NaN. */
export function value(text) {
  const t = tidy(text).replace(/%$/, "").replace(/^[a-z]\s*=\s*/, "").replace(/(\d)\s*(sq\.?|square|cubic|cu\.?)?\s*(units?|cm|in|ft|m|feet|inches|degrees|miles|hours)(\^?[23])?\.?$/, "$1");
  const f = parse(t);
  return f && f.vars.size === 0 ? f({}) : NaN;
}
const PROBES = [{ k: 1.37 }, { k: -2.61 }, { k: 0.73 }, { k: 3.19 }];
export function sameExpression(a, b) {
  const f = typeof a === "string" ? parse(a) : a, g = typeof b === "string" ? parse(b) : b;
  if (!f || !g) return false;
  const names = [...new Set([...f.vars, ...g.vars])];
  return PROBES.every(({ k }) => {
    const v = {};
    names.forEach((n, j) => { v[n] = k * (j + 1) + 0.29 * j * j + 0.11; });
    const x = f(v), y = g(v);
    return Number.isFinite(x) && Number.isFinite(y) && close(x, y);
  });
}
const terms = (s) => { let depth = 0, n = 1; const t = tidy(s).replace(/\s/g, ""); for (let i = 0; i < t.length; i++) { if (t[i] === "(") depth++; else if (t[i] === ")") depth--; else if ((t[i] === "+" || t[i] === "-") && i > 0 && depth === 0 && !/[*/^(]/.test(t[i - 1])) n++; } return n; };
const FLIP = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };
export function readInequality(text) {
  const t = tidy(text).replace(/\s+/g, "");
  let m = /^([a-z])(<=|>=|<|>)(.+)$/.exec(t);
  if (m) return { v: m[1], op: m[2], n: value(m[3]) };
  m = /^(.+?)(<=|>=|<|>)([a-z])$/.exec(t);
  if (m) return { v: m[3], op: FLIP[m[2]], n: value(m[1]) };
  return null;
}
export function readPoint(text) {
  const t = tidy(text).replace(/\s+/g, "").replace(/^\(?x=([^,]+),y=([^,]+?)\)?$/, "($1,$2)");
  const m = /^\(?([^,()]+|\([^,]*\)),([^,()]+|\([^,]*\))\)?$/.exec(t);
  return m ? [value(m[1]), value(m[2])] : null;
}

/* ---------- The answer checker ----------
   problem.type decides how forgiving to be. Returns { ok, note }.
   "note" is a kind explanation when the value is right but the form isn't. */
export function check(input, p) {
  const typed = String(input).trim();
  if (!typed) return { ok: false, empty: true, note: "Type an answer first." };
  const type = p.type || "num";
  if (type === "choice") return { ok: typed === p.ans };
  if (type === "num" || type === "lowest") {
    const x = value(typed), a = value(p.ans);
    if (Number.isNaN(x)) return { ok: false, unread: true, note: "I couldn't read that as a number. Try something like −3, 2.5, or 3/4." };
    if (!close(x, a)) {
      if (p.pct && close(x * 100, a)) return { ok: false, note: "That is the decimal form. Move the decimal two places right to write it as a percent." };
      return { ok: false };
    }
    if (/[*]|sqrt|√|[+]|\d\s*-/.test(tidy(typed).replace(/^-/, ""))) return { ok: false, note: "That has the right value. Finish the arithmetic and enter one number." };
    if (type === "lowest") {
      const m = /^-?(?:\d+\s+)?(\d+)\/(\d+)$/.exec(tidy(typed));
      if (m && gcd(+m[1], +m[2]) > 1) return { ok: false, note: "That has the right value. Now write it in lowest terms." };
    }
    return { ok: true };
  }
  if (type === "expr") {
    const t = tidy(typed).replace(/^y\s*=\s*/, p.dropY ? "" : "$&");
    if (!parse(t)) return { ok: false, unread: true, note: "I couldn't read that. Try something like 3x + 4." };
    if (!sameExpression(t, p.ans)) return { ok: false };
    if (p.simple && (/\(/.test(t.replace(/\([^()a-z]*\)/g, "").replace(/\(\d+\/\d+\)/g, "")) || terms(t) > terms(p.ans))) return { ok: false, note: "That is equal, but it can still be simplified." };
    if (p.simple && /\*/.test(t.replace(/\*(?=[a-z(])/g, ""))) return { ok: false, note: "That is equal. Multiply the numbers to finish." };
    return { ok: true };
  }
  if (type === "power") { // answers such as x^7: must be written as one power
    const t = tidy(typed).replace(/\s/g, "");
    if (!parse(t)) return { ok: false, unread: true, note: "Use ^ for the exponent, like x^7." };
    if (!sameExpression(t, p.ans)) return { ok: false };
    return /[*/()]/.test(t) || (t.match(/[a-z]/g) || []).length > 1 || (/\^/.test(p.ans) && !/\^/.test(t)) ? { ok: false, note: "Right value. Write it as a single power, like x^7." } : { ok: true };
  }
  if (type === "line") { // y = mx + b
    const t = tidy(typed).replace(/\s/g, "");
    const m = /^(?:y|f\(x\))=(.+)$/.exec(t);
    if (!m) return { ok: false, unread: true, note: "Start with y =, like y = 2x + 3." };
    return sameExpression(m[1], p.ans.replace(/^y\s*=\s*/, "")) ? { ok: true } : { ok: false };
  }
  if (type === "ineq") {
    const x = readInequality(typed), a = readInequality(p.ans);
    if (!x || Number.isNaN(x.n)) return { ok: false, unread: true, note: "Write it like x > 5 or x <= -2." };
    if (x.v === a.v && x.op === a.op && close(x.n, a.n)) return { ok: true };
    if (x.v === a.v && close(x.n, a.n)) return { ok: false, note: x.op[0] === a.op[0] ? "The number is right. Check whether the endpoint is included." : "The number is right. Check which way the inequality sign should point." };
    return { ok: false };
  }
  if (type === "point") {
    const x = readPoint(typed), a = readPoint(p.ans);
    if (!x || x.some(Number.isNaN)) return { ok: false, unread: true, note: "Write it as an ordered pair, like (3, −2)." };
    if (close(x[0], a[0]) && close(x[1], a[1])) return { ok: true };
    if (close(x[0], a[1]) && close(x[1], a[0])) return { ok: false, note: "Those are the right numbers in the wrong order. It's (x, y)." };
    return { ok: false };
  }
  if (type === "pm") { // ±n
    const n = Math.abs(value(p.ans)), t = tidy(typed).replace(/^x\s*=\s*/, "").replace(/\s/g, "").replace(/±|\+\/?-/g, "~");
    if (/^~/.test(t)) return { ok: close(value(t.slice(1)), n) };
    const both = t.split(/,|or|and/).map((z) => value(z)).filter((z) => !Number.isNaN(z)).sort((a, b) => a - b);
    if (both.length === 2) return { ok: close(both[0], -n) && close(both[1], n) };
    return both.length === 1 && close(Math.abs(both[0]), n) ? { ok: false, note: "That is one solution. There is another number whose square is the same." } : { ok: false };
  }
  if (type === "sci") {
    const t = tidy(typed).replace(/\s/g, "").replace(/^(-?[\d.]+)x10/, "$1*10").replace(/^(-?[\d.]+)\*?10\^?\(?(-?\d+)\)?$/, "$1e$2");
    const m = /^(-?[\d.]+)e(-?\d+)$/.exec(t), a = p.ans.split("e");
    const target = Number(p.ans);
    if (!m) { const v = value(typed); return Number.isNaN(v) ? { ok: false, unread: true, note: "Write it like 3.2 x 10^4." } : { ok: false, note: Math.abs(v - target) <= 1e-9 * Math.abs(target) ? "Right value. Now write it in scientific notation, like 3.2 x 10^4." : undefined }; }
    const v = Number(m[1]) * 10 ** Number(m[2]);
    if (Number(m[1]) === Number(a[0]) && Number(m[2]) === Number(a[1])) return { ok: true };
    if (Math.abs(v - target) <= 1e-9 * Math.abs(target)) return { ok: false, note: "Right value, but the first number must be at least 1 and less than 10." };
    return { ok: false };
  }
  if (type === "primes") {
    const t = tidy(typed).replace(/\s/g, "").replace(/x/g, "*");
    const f = parse(t);
    if (!f || f.vars.size) return { ok: false, unread: true, note: "Write it like 2^3 * 5." };
    if (!close(f({}), value(p.ans))) return { ok: false };
    const bases = t.split("*").map((z) => Number(z.replace(/[()]/g, "").split("^")[0]));
    return bases.every(isPrime) ? { ok: true } : { ok: false, note: "That multiplies to the right number, but one of the factors isn't prime yet." };
  }
  if (type === "ratio") {
    const read = (s) => { const m = /^(\d+(?:\.\d+)?)(?::|to|\/)(\d+(?:\.\d+)?)$/.exec(tidy(s).replace(/\s/g, "")); return m && [+m[1], +m[2]]; };
    const x = read(typed), a = read(p.ans);
    if (!x) return { ok: false, unread: true, note: "Write it like 2 to 3, 2:3, or 2/3." };
    if (x[0] * a[1] !== x[1] * a[0]) return { ok: false, note: x[0] * a[0] === x[1] * a[1] ? "Check the order. The first thing named goes first." : undefined };
    return x[0] === a[0] ? { ok: true } : { ok: false, note: "That is an equal ratio. Now simplify it." };
  }
  return { ok: false };
}
