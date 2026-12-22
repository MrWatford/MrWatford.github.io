/* Order of operations, one move at a time. Used by the demonstration and by the Operation Overload game. */
export const RANK = { "^": 3, "×": 2, "÷": 2, "+": 1, "−": 1 };
/* Which operation comes first? Returns its position in the token list. */
export function first(tk) {
  let a = 0, b = tk.length; const open = tk.lastIndexOf("("); if (open >= 0) { a = open + 1; b = tk.indexOf(")", open); }
  let pick = -1; for (let i = a; i < b; i++) if (RANK[tk[i]] && (pick < 0 || RANK[tk[i]] > RANK[tk[pick]])) pick = i;
  return pick;
}
export const work = (x, op, y) => (op === "+" ? x + y : op === "−" ? x - y : op === "×" ? x * y : op === "÷" ? x / y : x ** y);
export function apply(tk, i) {
  const out = tk.slice(); out.splice(i - 1, 3, work(tk[i - 1], tk[i], tk[i + 1]));
  for (let j = 0; j + 2 < out.length; j++) if (out[j] === "(" && out[j + 2] === ")") out.splice(j, 3, out[j + 1]);
  return out;
}
/* Is this pick allowed? Some picks are out of order but still give the right value (such as 2×3 + 4×5, right side first). */
export function judge(tk, i) {
  const f = first(tk); if (i === f) return { ok: true };
  const depth = (k) => tk.slice(0, k).filter((x) => x === "(").length - tk.slice(0, k).filter((x) => x === ")").length;
  const L = tk[i - 1], Rr = tk[i + 1]; const NAMES = { "^": "the exponent", "×": "multiplying", "÷": "dividing", "+": "adding", "−": "subtracting" };
  if (typeof L === "number" && typeof Rr === "number") { const full = (t) => { while (t.length > 1) t = apply(t, first(t)); return t[0]; }; const left = tk[i - 2], right = tk[i + 2], r = RANK[tk[i]]; if (!(RANK[left] >= r) && !(RANK[right] > r) && full(apply(tk, i)) === full(tk)) return { ok: true, early: true }; }
  if (depth(i) < depth(f)) return { ok: false, why: "Finish what is inside the parentheses first." };
  if (RANK[tk[i]] < RANK[tk[f]]) return { ok: false, why: NAMES[tk[f]][0].toUpperCase() + NAMES[tk[f]].slice(1) + " comes before " + NAMES[tk[i]] + "." };
  return { ok: false, why: "Those two have equal rank, so go left to right." };
}
export function makeOps(R, level) {
  const t = [
    () => { const b = R.int(2, 6), c = R.int(2, 6), a = R.int(2, 15); return R.coin() ? [a, "+", b, "×", c] : [b, "×", c, "−", a]; },
    () => { const b = R.int(2, 5), q = R.int(2, 6), c = R.int(2, 5); return [b * q, "÷", b, "×", c]; },
    () => { const a = R.int(9, 20), b = R.int(2, 8), c = R.int(1, 9); return [a, "−", b, "+", c]; },
    () => { const a = R.int(2, 9), b = R.int(2, 6), c = R.int(1, 5); return [a, "×", "(", b + c, "−", b, ")"]; },
    () => { const a = R.int(2, 12), b = R.int(2, 4), c = R.int(2, 4); return [a, "+", b, "×", c, "^", 2]; },
    () => { const d = R.int(2, 5), a = R.int(2, 6), b = R.int(1, 6); return ["(", a * d - b > 0 ? a * d - b : a * d + b, a * d - b > 0 ? "+" : "−", b, ")", "÷", d, "+", R.int(2, 9)]; },
    () => { const a = R.int(1, 9), b = R.int(2, 4), c = R.int(2, 5), d = R.int(1, 6); return [a, "+", b, "×", "(", c + d, "−", d, ")", "^", 2]; },
    () => { const a = R.int(2, 5), b = R.int(2, 6), c = R.int(2, 5), q = R.int(2, 5); return [a, "×", b, "−", c * q, "÷", c, "+", R.int(1, 9)]; },
    () => { const a = R.int(2, 6), b = R.int(2, 5), c = R.int(2, 4), k = R.int(1, 3); return ["(", a, "+", b, ")", "×", c, "−", 2, "^", k + 1, "÷", 2]; }];
  return t[R.int((level - 1) * 3, level * 3 - 1)]();
}
export const html = (tk, on) => tk.map((x, i) => { if (typeof x === "number") { const up = tk[i - 1] === "^"; return "<" + (up ? "sup" : "span") + ' class="ov-n">' + String(x).replace("-", "−") + "</" + (up ? "sup" : "span") + ">"; } if (!RANK[x]) return '<span class="ov-p">' + x + "</span>"; return on ? '<button type="button" class="ov-op' + (x === "^" ? " pow" : "") + '" data-op="' + i + '" aria-label="' + { "^": "exponent", "×": "times", "÷": "divided by", "+": "plus", "−": "minus" }[x] + '">' + (x === "^" ? "↗" : x) + "</button>" : x === "^" ? "" : '<span class="ov-s">' + x + "</span>"; }).join("");
