/* Problem generators: pages 1–4.
   Each generator gets (R, level) and returns one problem:
     q      the question (math goes in `backticks`)
     ans    the answer; type says how it is checked (see core.js)
     hint   a nudge that doesn't give the answer away
     steps  the worked solution: S(what to do, what you get, why, [tempting wrong move, why it's wrong]…)
     slips  answers students often give by mistake, with what probably happened
     chk    data tools/math-lab/test.mjs uses to re-solve the problem a different way */
import { Q, gcd, lcm, primes, isPrime, round, par, plus, co, lin, two, money, num } from "./core.js";
export const S = (act, out, why, ...no) => ({ act, out, why, no });
const abs = Math.abs;
const sup = (b, e) => b + "^" + (e < 0 ? "{" + e + "}" : e);
export const primePower = (n) => { const c = {}; primes(n).forEach((p) => { c[p] = (c[p] || 0) + 1; }); return Object.entries(c).map(([p, e]) => (e > 1 ? p + "^" + e : p)).join(" * "); };

export const PAGE1 = {
  "1.opposites"(R, L) {
    const n = R.int(2, L === 1 ? 20 : 60), m = R.not(2, L === 1 ? 20 : 60, n);
    if (L === 1) {
      if (R.coin()) return { q: "Find `|-" + n + "|`.", ans: "" + n, chk: { e: "|-" + n + "|" }, hint: "How many steps is −" + n + " from zero?",
        steps: [S("Count the distance from zero", "`-" + n + "` is `" + n + "` steps from `0`", "Absolute value means distance from zero, and distance is never negative.", ["Keep the negative sign", "A distance can't be negative, so absolute value can't be either."]), S("Write the distance", "`|-" + n + "| = " + n + "`", "The bars ask for the distance only.")],
        slips: [["-" + n, "Absolute value is a distance, so it can't be negative."]] };
      return { q: "What is the opposite of `-" + n + "`?", ans: "" + n, chk: { e: "-(-" + n + ")" }, hint: "Same distance from zero, on the other side.",
        steps: [S("Find the same distance on the other side of zero", "`-" + n + "` is " + n + " left, so go " + n + " right", "Opposites are mirror images across zero.", ["Move " + n + " more to the left", "That doubles the distance. Opposites are the same distance from zero."]), S("Name that number", "The opposite of `-" + n + "` is `" + n + "`", "`-(-" + n + ") = " + n + "`")],
        slips: [["-" + n, "That is the number itself. Its opposite is on the other side of zero."]] };
    }
    if (L === 2) {
      if (R.coin()) return { q: "Find `-|-" + n + "|`.", ans: "-" + n, chk: { e: "-|-" + n + "|" }, hint: "Do the bars first. Then deal with the minus sign outside.",
        steps: [S("Find the absolute value first", "`-|-" + n + "| = -(" + n + ")`", "The bars act like parentheses, so work inside them first.", ["Cancel the two minus signs", "The outside minus sign is not inside the bars. It has to wait."]), S("Apply the outside minus sign", "`-" + n + "`", "The bars are finished, so the outside minus sign makes the answer negative.")],
        slips: [["" + n, "The minus sign outside the bars stays."]] };
      const big = Math.max(-n, -m), small = Math.min(-n, -m);
      return { q: "Which is greater, `" + small + "` or `" + big + "`?", ans: "" + big, chk: { f: "max", a: [small, big] }, hint: "Picture both on a number line. Farther right is greater.",
        steps: [S("Place both on a number line", "`" + small + "` is farther left than `" + big + "`", "Numbers grow as you move right.", ["Compare " + n + " and " + m + " and choose the larger one", "With negatives, a larger absolute value means farther LEFT, so it is less."]), S("Choose the one farther right", "`" + big + "` is greater", "It is closer to zero.")],
        slips: [["" + small, "That one is farther left, so it is less."]] };
    }
    const a = R.nz(-15, 15), b = R.nz(-15, 15), op = R.coin() ? "+" : "-", v = op === "+" ? abs(a) + abs(b) : abs(a) - abs(b), e = "|" + a + "| " + op + " |" + b + "|";
    return { q: "Find `" + e + "`.", ans: "" + v, chk: { e }, hint: "Find each absolute value first. Then " + (op === "+" ? "add." : "subtract."),
      steps: [S("Find each absolute value", "`" + abs(a) + " " + op + " " + abs(b) + "`", "Bars are grouping symbols, so finish them first.", ["Combine " + a + " and " + b + " first", "Each number has its own bars, so each distance is found by itself."]), S(op === "+" ? "Add" : "Subtract", "`" + v + "`", "The bars are gone, so this is ordinary arithmetic.")],
      slips: [["" + (op === "+" ? a + b : a - b), "It looks like the bars were skipped."]] };
  },

  "1.add-subtract"(R, L) {
    const top = [0, 9, 15, 30][L];
    let a = R.nz(-top, top), b = R.nz(-top, top);
    if (a > 0 && b > 0) a = -a;
    const add = (x, y) => {
      const s = x + y;
      if (s === 0) return S("Notice the numbers are opposites", "`" + x + " + " + par(y) + " = 0`", "Every positive cancels one negative.", ["Add the absolute values", "The moves go in opposite directions, so they undo each other."]);
      return Math.sign(x) === Math.sign(y)
        ? S("Same signs: add the absolute values and keep the sign", "`" + s + "`", "Both moves go the same direction, so the distances add up: " + abs(x) + " + " + abs(y) + " = " + abs(s) + ".", ["Subtract the absolute values", "You only subtract when the signs are different."])
        : S("Different signs: subtract the absolute values", "`" + s + "`", abs(Math.max(abs(x), abs(y))) + " − " + Math.min(abs(x), abs(y)) + " = " + abs(s) + ". Keep the sign of the number farther from zero.", ["Add the absolute values", "The moves go in opposite directions, so part of one undoes the other."]);
    };
    if (L < 3) {
      const minus = L === 2 || R.coin();
      if (!minus) return { q: "Add: `" + a + " + " + par(b) + "`", ans: "" + (a + b), chk: { e: a + " + " + par(b) }, hint: Math.sign(a) === Math.sign(b) ? "The signs match. Add the distances and keep the sign." : "The signs are different. Some of the steps cancel out.",
        steps: [add(a, b)], slips: [["" + -(a + b), "The size is right. Check the sign."], ["" + (abs(a) + abs(b)), "Look at the signs again before you add."]] };
      return { q: "Subtract: `" + a + " - " + par(b) + "`", ans: "" + (a - b), chk: { e: a + " - " + par(b) }, hint: "Rewrite it as adding the opposite.",
        steps: [S("Add the opposite", "`" + a + " + " + par(-b) + "`", "Subtracting a number is the same as adding its opposite. The first number doesn't change.", ["Change the sign of " + a, "Only the number being subtracted changes."]), add(a, -b)],
        slips: [["" + (a + b), "That adds " + b + " instead of adding its opposite."], ["" + (b - a), "Subtraction has an order. Start at " + a + "."]] };
    }
    const c = R.nz(-20, 20), e = a + " - " + par(b) + " + " + par(c), v = a - b + c;
    return { q: "Simplify: `" + e + "`", ans: "" + v, chk: { e }, hint: "Change the subtraction to adding the opposite. Then work left to right.",
      steps: [S("Add the opposite", "`" + a + " + " + par(-b) + " + " + par(c) + "`", "Now it is all addition, so the signs tell you which way to move.", ["Add " + b + " and " + c + " first", "The subtraction only belongs to " + b + ". Work left to right."]), S("Combine the first two numbers", "`" + (a - b) + " + " + par(c) + "`", a + " + " + par(-b) + " = " + (a - b)), S("Combine again", "`" + v + "`", "One last move on the number line.")],
      slips: [["" + (a + b + c), "Check the subtraction. Did you add the opposite?"], ["" + (a - (b + c)), "The minus sign belongs only to " + b + "."]] };
  },

  "1.multiply-divide"(R, L) {
    const s = (n) => (n < 0 ? "negative" : "positive");
    if (L === 3) {
      const f = [R.nz(-5, 5), R.nz(-5, 5), R.nz(-4, 4)]; if (R.coin()) f.push(R.sign() * R.int(1, 3));
      if (f.every((x) => x > 0)) f[0] = -f[0];
      const neg = f.filter((x) => x < 0).length, v = f.reduce((x, y) => x * y, 1), e = f.map((x) => "(" + x + ")").join("");
      return { q: "Multiply: `" + e + "`", ans: "" + v, chk: { e }, hint: "Count the negative factors. Is the count even or odd?",
        steps: [S("Count the negative factors", neg + " negative " + (neg === 1 ? "factor" : "factors") + ": the product is " + s(v), "Negatives cancel in pairs. An odd one left over makes the product negative.", ["Look only at the sign of the first factor", "Every negative factor flips the sign, not just the first."]), S("Multiply the absolute values", "`" + f.map(abs).join(" * ") + " = " + abs(v) + "`", "Handle the size separately from the sign."), S("Attach the sign", "`" + v + "`", "The sign came from the first step.")],
        slips: [["" + -v, "The size is right. Count the negative factors again."]] };
    }
    const a = R.sign() * R.int(2, L === 1 ? 9 : 12), b = (a > 0 ? -1 : R.sign()) * R.int(2, L === 1 ? 9 : 12), p = a * b;
    const same = Math.sign(a) === Math.sign(b);
    if (R.coin()) return { q: "Multiply: `(" + a + ")(" + b + ")`", ans: "" + p, chk: { e: "(" + a + ")(" + b + ")" }, hint: "Decide the sign first, then multiply.",
      steps: [S("Decide the sign", (same ? "Same signs" : "Different signs") + ": the product is " + s(p), "Same signs give a positive product. Different signs give a negative product.", [same ? "Make it negative because the factors are negative" : "Use the sign of the larger number", same ? "Two negatives cancel each other." : "That's the rule for ADDING. For multiplying, only same or different matters."]), S("Multiply the absolute values", "`" + p + "`", abs(a) + " · " + abs(b) + " = " + abs(p))],
      slips: [["" + -p, "The size is right. Are the signs the same or different?"], ["" + (a + b), "That is the sum. This problem multiplies."]] };
    return { q: "Divide: `" + p + " ÷ " + par(a) + "`", ans: "" + b, chk: { f: "div", a: [p, a] }, hint: "Decide the sign first, then divide.",
      steps: [S("Decide the sign", (Math.sign(p) === Math.sign(a) ? "Same signs" : "Different signs") + ": the quotient is " + s(b), "Division follows the same sign rules as multiplication.", ["Keep the sign of the first number", "Both signs matter. Compare them."]), S("Divide the absolute values", "`" + b + "`", abs(p) + " ÷ " + abs(a) + " = " + abs(b)), S("Check by multiplying", "`" + par(b) + " * " + par(a) + " = " + p + "`", "Division undoes multiplication, so the product should be the number you started with.")],
      slips: [["" + -b, "The size is right. Check the sign."]] };
  },

  "1.properties"(R, L) {
    if (L === 1) {
      const a = R.int(2, 9), b = R.not(2, 9, a), c = R.not(2, 9, a, b);
      const names = ["Commutative (order)", "Associative (grouping)", "Identity", "Inverse"];
      const [eq, name, why, no] = R.pick([
        ["`" + a + " + " + b + " = " + b + " + " + a + "`", 0, "The numbers traded places. That is order.", "No parentheses moved, so grouping didn't change."],
        ["`" + a + " * " + b + " = " + b + " * " + a + "`", 0, "The factors traded places. That is order.", "No parentheses moved, so grouping didn't change."],
        ["`(" + a + " + " + b + ") + " + c + " = " + a + " + (" + b + " + " + c + ")`", 1, "The numbers stayed in order. Only the parentheses moved.", "The numbers are in the same order on both sides."],
        ["`(" + a + " * " + b + ") * " + c + " = " + a + " * (" + b + " * " + c + ")`", 1, "The factors stayed in order. Only the parentheses moved.", "The factors are in the same order on both sides."],
        ["`" + a + " + 0 = " + a + "`", 2, "Adding 0 left the number identical.", "Nothing traded places."],
        ["`" + a + " * 1 = " + a + "`", 2, "Multiplying by 1 left the number identical.", "Nothing traded places."],
        ["`" + a + " + (-" + a + ") = 0`", 3, "A number and its opposite cancel to 0.", "The number did not stay the same. It became 0."]]);
      const wrong = name === 0 ? 1 : 0;
      return { q: "Which property does this show? " + eq, type: "choice", choices: names, ans: names[name], chk: { f: "property", a: [eq] }, hint: "What changed from left to right: the order, the parentheses, or nothing?",
        steps: [S("Look for what changed", why, "Each property describes one kind of change.", ["Call it " + names[wrong].toLowerCase(), no]), S("Name the property", names[name], "The name matches what changed.")],
        slips: names.filter((n) => n !== names[name]).map((n) => [n, why]) };
    }
    if (L === 2) {
      const t = R.pick([20, 30, 40, 50, 60, 100]), a = R.int(3, t - 3), m = R.not(5, 48, a, t - a), e = a + " + " + m + " + " + (t - a);
      return { q: "Use the properties to add mentally: `" + e + "`", ans: "" + (t + m), chk: { e }, hint: "Look for two numbers that make a multiple of 10.",
        steps: [S("Reorder to put friendly numbers together", "`" + a + " + " + (t - a) + " + " + m + "`", "The commutative property lets you change the order in addition.", ["Add " + a + " + " + m + " because they come first", "That works, but it is harder to do in your head. You're allowed to reorder."]), S("Add the friendly pair", "`" + t + " + " + m + "`", a + " + " + (t - a) + " makes " + t + "."), S("Finish", "`" + (t + m) + "`", "Adding to a multiple of 10 is quick.")], slips: [["" + t, "That is the friendly pair. One number is still left to add."]] };
    }
    const [x, y] = R.pick([[25, 4], [5, 20], [50, 2], [2, 5], [4, 5], [125, 8]]), m = R.not(3, 19, x, y), n = R.sign(), e = "(" + n * x + ")(" + m + ")(" + y + ")", v = n * x * y * m;
    return { q: "Use the properties to multiply mentally: `" + e + "`", ans: "" + v, chk: { e }, hint: "Which two factors make a multiple of 10?",
      steps: [S("Reorder the factors", "`(" + n * x + ")(" + y + ")(" + m + ")`", "The commutative property lets you change the order in multiplication.", ["Multiply " + n * x + " and " + m + " first", "Allowed, but much harder in your head."]), S("Multiply the friendly pair", "`(" + n * x * y + ")(" + m + ")`", n * x + " · " + y + " = " + n * x * y), S("Finish", "`" + v + "`", "Multiplying by a power or multiple of 10 is quick.")], slips: [["" + -v, "Check the sign."]] };
  },

  "1.exponents"(R, L) {
    if (L === 1) {
      const b = R.nz(-6, 6) || 2, base = abs(b) === 1 ? b * 3 : b, e = R.int(2, abs(base) > 4 ? 2 : 3), v = base ** e, paren = base > 0 || R.coin();
      const text = paren ? par(base) + "^" + e : base + "^" + e, ans = paren ? v : -(abs(base) ** e);
      return { q: "Find the value: `" + text + "`", ans: "" + ans, chk: { f: "pow", a: [base, e, paren] }, hint: paren ? "Write the base " + e + " times and multiply." : "There are no parentheses, so the exponent only touches the " + abs(base) + ".",
        steps: [S("Write it as repeated multiplication", "`" + (paren ? Array(e).fill(par(base)).join(" * ") : "-(" + Array(e).fill(abs(base)).join(" * ") + ")") + "`", paren ? "The exponent counts how many times the base is a factor." : "Without parentheses, the minus sign is not part of the base.", ["Multiply " + base + " times " + e, "An exponent means repeated multiplication, not “times the exponent.”"]), S("Multiply", "`" + ans + "`", paren && base < 0 ? (e % 2 ? "An odd number of negative factors is negative." : "An even number of negative factors is positive.") : "Multiply the factors.")],
        slips: [["" + base * e, "That multiplies the base by the exponent. An exponent means repeated multiplication."], ["" + -ans, "The size is right. Look at whether the minus sign is inside parentheses."]] };
    }
    const v = R.pick(["x", "a", "n", "y"]), m = R.int(2, 9), n = R.int(2, 6), kind = R.int(0, L === 2 ? 1 : 2);
    if (L === 3 && kind === 2) {
      const e = m * n, z = R.int(1, e - 1);
      return { q: "Simplify to a single power: `{(" + v + "^" + m + ")^" + n + "/" + v + "^" + z + "}`", type: "power", ans: v + (e - z === 1 ? "" : "^" + (e - z)), chk: { same: "((" + v + "^" + m + ")^" + n + ")/(" + v + "^" + z + ")" }, hint: "Power of a power first. Then divide.",
        steps: [S("Power of a power: multiply the exponents", "`{" + v + "^" + e + "/" + v + "^" + z + "}`", "There are " + n + " groups of " + m + " factors: " + m + " · " + n + " = " + e + ".", ["Add " + m + " + " + n, "You add only when you multiply powers. Here a whole group repeats " + n + " times."]), S("Same base divided: subtract the exponents", "`" + v + (e - z === 1 ? "" : "^" + (e - z)) + "`", z + " factors cancel from the top and the bottom.")],
        slips: [[v + "^" + abs(m + n - z), "Power of a power means multiply the exponents."]] };
    }
    if (kind === 0) return { q: "Simplify to a single power: `" + v + "^" + m + " * " + v + "^" + n + "`", type: "power", ans: v + "^" + (m + n), chk: { same: v + "^" + m + "*" + v + "^" + n }, hint: "How many " + v + "'s are being multiplied in all?",
      steps: [S("Count the factors", m + " factors and " + n + " more factors", "Each exponent counts how many times " + v + " appears.", ["Multiply the exponents", "That would be groups of groups. Here you're just joining two rows of factors."]), S("Add the exponents", "`" + v + "^" + (m + n) + "`", m + " + " + n + " = " + (m + n))], slips: [[v + "^" + m * n, "Joining two rows of factors means adding the exponents, not multiplying."]] };
    if (kind === 1 && L === 2) { const big = m + n; return { q: "Simplify to a single power: `{" + v + "^" + big + "/" + v + "^" + n + "}`", type: "power", ans: v + "^" + m, chk: { same: v + "^" + big + "/" + v + "^" + n }, hint: "Cancel matching factors from the top and the bottom.",
      steps: [S("Cancel matching factors", n + " factors cancel", "Any number divided by itself is 1.", ["Divide the exponents", "Exponents count factors. Canceling takes factors away, so subtract."]), S("Subtract the exponents", "`" + v + "^" + m + "`", big + " − " + n + " = " + m)], slips: [[v + "^" + (big + n), "Dividing takes factors away. Subtract the exponents."]] }; }
    return { q: "Simplify to a single power: `(" + v + "^" + m + ")^" + n + "`", type: "power", ans: v + "^" + m * n, chk: { same: "(" + v + "^" + m + ")^" + n }, hint: "There are " + n + " groups. Each group has " + m + " factors.",
      steps: [S("See the groups", n + " groups of `" + v + "^" + m + "`", "The outside exponent repeats the whole group.", ["Add the exponents", "Adding is for multiplying two powers. Here one power repeats."]), S("Multiply the exponents", "`" + v + "^" + m * n + "`", m + " · " + n + " = " + m * n)], slips: [[v + "^" + (m + n), "This is a power of a power. Multiply the exponents."]] };
  },

  "1.roots"(R, L) {
    if (L === 1) { const n = R.int(2, 15); return { q: "Find `sqrt{" + n * n + "}`.", ans: "" + n, chk: { f: "root", a: [n * n, 2] }, hint: "What number times itself is " + n * n + "?",
      steps: [S("Ask what number times itself makes " + n * n, "`" + n + " * " + n + " = " + n * n + "`", "A square root undoes squaring.", ["Divide " + n * n + " by 2", "Half of a number and its square root are different things. 5 · 5 is 25, but half of 25 is 12.5."]), S("Write the root", "`sqrt{" + n * n + "} = " + n + "`", "The √ sign means the root that isn't negative.")], slips: [["" + (n * n) / 2, "That is half. A square root is a number times ITSELF."]] }; }
    if (L === 2) {
      const n = R.int(2, 6), s = R.sign(), cube = s * n ** 3;
      if (R.coin()) return { q: "Find `cbrt{" + cube + "}`.", ans: "" + s * n, chk: { f: "root", a: [cube, 3] }, hint: "What number used as a factor three times makes " + cube + "?",
        steps: [S("Ask what number cubed makes " + cube, "`" + par(s * n) + " * " + par(s * n) + " * " + par(s * n) + " = " + cube + "`", s < 0 ? "Three negative factors make a negative, so a negative cube root is fine." : "A cube root undoes cubing.", ["Divide " + cube + " by 3", "A cube root is a factor used three times, not a third of the number."]), S("Write the root", "`" + s * n + "`", "Cube roots keep the sign of the number inside.")], slips: [["" + -s * n, "Check the sign. A cube root keeps the sign."], ["" + round(cube / 3, 2), "That divides by 3. A cube root is used as a factor three times."]] };
      const k = R.int(4, 13); return { q: "Find `-sqrt{" + k * k + "}`.", ans: "-" + k, chk: { f: "negroot", a: [k * k] }, hint: "Find the root first. The minus sign is outside.",
        steps: [S("Find the square root", "`-(" + k + ")`", k + " · " + k + " = " + k * k, ["Say there is no answer", "A negative INSIDE the root is the problem. This one is outside."]), S("Apply the outside minus sign", "`-" + k + "`", "It means “the opposite of the root.”")], slips: [["" + k, "Don't lose the minus sign in front."]] };
    }
    const a = R.int(3, 14), n = R.int(a * a + 1, (a + 1) ** 2 - 1), up = n - a * a > (a + 1) ** 2 - n, near = up ? a + 1 : a;
    return { q: "To the nearest whole number, what is `sqrt{" + n + "}`?", ans: "" + near, chk: { f: "nearroot", a: [n] }, hint: "Which perfect squares are just below and just above " + n + "?",
      steps: [S("Find the perfect squares on each side", "`" + a * a + " < " + n + " < " + (a + 1) ** 2 + "`", "So √" + n + " is between " + a + " and " + (a + 1) + ".", ["Divide " + n + " by 2", "Halving doesn't undo squaring."]), S("Decide which is closer", n + " is " + (n - a * a) + " from " + a * a + " and " + ((a + 1) ** 2 - n) + " from " + (a + 1) ** 2, "The closer perfect square points to the closer whole number."), S("Write the estimate", "`sqrt{" + n + "} ~= " + near + "`", "Rounded to the nearest whole number.")], slips: [["" + (up ? a : a + 1), "You found the right neighbors. Which perfect square is closer to " + n + "?"]] };
  },

  "1.order-of-operations"(R, L) {
    if (L === 1) {
      if (R.coin()) { const a = R.int(2, 12), b = R.int(2, 9), c = R.int(2, 9), op = R.pick(["+", "-"]), e = a + " " + op + " " + b + " * " + c, v = op === "+" ? a + b * c : a - b * c; return { q: "Simplify: `" + e + "`", ans: "" + v, chk: { e }, hint: "Which comes first, " + (op === "+" ? "adding" : "subtracting") + " or multiplying?",
        steps: [S("Multiply first", "`" + a + " " + op + " " + b * c + "`", "Multiplication comes before addition and subtraction.", ["Work left to right and do " + a + " " + op + " " + b + " first", "Left to right only settles ties. Multiplication outranks " + (op === "+" ? "addition." : "subtraction.")]), S(op === "+" ? "Add" : "Subtract", "`" + v + "`", "Only one operation is left.")], slips: [["" + (op === "+" ? (a + b) * c : (a - b) * c), "It looks like you went straight left to right. Multiply first."]] }; }
      const c = R.int(2, 6), q = R.int(2, 6), b = R.int(2, 5), a = b * q * (R.coin() ? 1 : 2), e = a + " / " + b + " * " + c, v = (a / b) * c;
      return { q: "Simplify: `" + e.replace("/", "÷") + "`", ans: "" + v, chk: { e }, hint: "Division and multiplication have equal rank. Go left to right.",
        steps: [S("Divide first, because it comes first", "`" + a / b + " * " + c + "`", "Multiplication and division are partners. Take them left to right.", ["Multiply first", "Multiplying does NOT always come before dividing. They are tied, so go left to right."]), S("Multiply", "`" + v + "`", "Only one operation is left.")], slips: [["" + num(a / (b * c)), "It looks like you multiplied before dividing. Those two go left to right."]] };
    }
    if (L === 2) {
      const a = R.int(1, 9), b = R.int(2, 5), c = R.int(2, 6), d = R.not(1, 6, c), e = a + " + " + b + "(" + c + " - " + d + ")^2", v = a + b * (c - d) ** 2;
      return { q: "Simplify: `" + e + "`", ans: "" + v, chk: { e }, hint: "Parentheses, exponent, multiply, add.",
        steps: [S("Work inside the parentheses", "`" + a + " + " + b + "(" + (c - d) + ")^2`", "Grouping symbols always come first.", ["Add " + a + " + " + b, "Those are waiting on the multiplication. Parentheses come first."]), S("Use the exponent", "`" + a + " + " + b + "(" + (c - d) ** 2 + ")`", "The exponent only belongs to the parentheses, so it comes before multiplying by " + b + ".", ["Multiply by " + b + " first", "Exponents come before multiplication."]), S("Multiply", "`" + a + " + " + b * (c - d) ** 2 + "`", b + " · " + (c - d) ** 2 + " = " + b * (c - d) ** 2), S("Add", "`" + v + "`", "Last step.")],
        slips: [["" + (a + (b * (c - d)) ** 2), "The exponent only belongs to the parentheses. Square before multiplying."], ["" + (a + b) * (c - d) ** 2, "Multiply before you add " + a + "."]] };
    }
    const d = R.int(2, 5), q = R.int(2, 6), a = R.int(2, 8), b = d * q + a, x = R.int(2, 4), y = R.int(3, 9), e = "{" + b + " - " + a + "/" + d + "} - " + x + "^2 + " + y, v = q - x * x + y;
    return { q: "Simplify: `" + e + "`", ans: "" + v, chk: { e: "(" + b + " - " + a + ")/" + d + " - " + x + "^2 + " + y }, hint: "The fraction bar groups everything above it.",
      steps: [S("Simplify the top of the fraction", "`{" + d * q + "/" + d + "} - " + x + "^2 + " + y + "`", "A fraction bar acts like parentheses around the top and the bottom.", ["Divide " + b + " by " + d + " first", "The bar groups the whole top. Finish the top before dividing."]), S("Use the exponent", "`{" + d * q + "/" + d + "} - " + x * x + " + " + y + "`", x + " · " + x + " = " + x * x), S("Divide", "`" + q + " - " + x * x + " + " + y + "`", d * q + " ÷ " + d + " = " + q), S("Subtract and add, left to right", "`" + v + "`", "They are tied, so subtract first here.", ["Add " + x * x + " + " + y + " first", "Addition and subtraction are tied. Go left to right."])],
      slips: [["" + (q - (x * x + y)), "Subtract before you add here. Go left to right."]] };
  }
};

export const PAGE2 = {
  "2.evaluating"(R, L) {
    const v = R.pick(["x", "n", "t", "y"]);
    if (L === 1) { const a = R.int(2, 9), b = R.nz(-9, 9), x = R.int(2, 10), r = a * x + b; return { q: "Evaluate `" + lin(a, b, v) + "` when `" + v + " = " + x + "`.", ans: "" + r, chk: { ev: lin(a, b, v), at: { [v]: x } }, hint: a + v + " means " + a + " times " + v + ".",
      steps: [S("Substitute " + x + " for " + v, "`" + a + "(" + x + ")" + plus(b) + "`", "Parentheses keep the multiplication clear.", ["Write " + a + x + " in place of " + a + v, a + v + " means " + a + " TIMES " + v + ", not the digits side by side."]), S("Multiply", "`" + a * x + plus(b) + "`", "Multiplication comes first."), S(b < 0 ? "Subtract" : "Add", "`" + r + "`", "Done.")], slips: [["" + (Number("" + a + x) + b), a + v + " means " + a + " times " + v + "."], ["" + (a + x + b), "The number in front of a variable multiplies it."]] }; }
    if (L === 2) { const x = -R.int(2, 7), b = R.nz(-6, 6), r = x * x + b * x, e = v + "^2" + (b < 0 ? " - " : " + ") + co(abs(b), v); return { q: "Evaluate `" + e + "` when `" + v + " = " + x + "`.", ans: "" + r, chk: { ev: e, at: { [v]: x } }, hint: "Put (" + x + ") in parentheses everywhere you see " + v + ".",
      steps: [S("Substitute with parentheses", "`(" + x + ")^2" + (b < 0 ? " - " : " + ") + abs(b) + "(" + x + ")`", "Parentheses make the negative sign part of the base.", ["Write " + x + "² without parentheses", "Then only the " + -x + " is squared and the sign comes out wrong."]), S("Use the exponent", "`" + x * x + (b < 0 ? " - " : " + ") + abs(b) + "(" + x + ")`", "(" + x + ")(" + x + ") = " + x * x), S("Multiply", "`" + x * x + plus(b * x) + "`", b + " · (" + x + ") = " + b * x), S("Combine", "`" + r + "`", "Done.")], slips: [["" + (-x * x + b * x), "(" + x + ")² is positive, because a negative times a negative is positive."], ["" + (x * x - b * x), "Check the sign on the second part."]] }; }
    const a = R.int(2, 6), b = R.nz(-5, 5), d = R.int(2, 5); let c = R.int(-4, 5); while ((a * b + c) % d) c++;
    const r = (a * b + c) / d; return { q: "Evaluate `{" + a + "m + n/" + d + "}` when `m = " + b + "` and `n = " + c + "`.", ans: "" + r, chk: { ev: "(" + a + "m + n)/" + d, at: { m: b, n: c } }, hint: "The fraction bar groups the top. Finish the top first.",
      steps: [S("Substitute both values", "`{" + a + "(" + b + ") + " + par(c) + "/" + d + "}`", "Match each number to its own letter.", ["Put " + c + " in for m", "Read the values carefully: m = " + b + "."]), S("Simplify the top", "`{" + (a * b + c) + "/" + d + "}`", a * b + " + " + par(c) + " = " + (a * b + c), ["Divide " + a * b + " by " + d + " first", "The bar groups the whole top."]), S("Divide", "`" + r + "`", "Done.")], slips: [["" + num((a * c + b) / d), "It looks like m and n were switched."]] };
  },

  "2.distributive"(R, L) {
    const v = R.pick(["x", "n", "y", "a"]);
    if (L < 3) { const k = L === 1 ? R.int(2, 9) : -R.int(2, 9), a = L === 1 ? 1 : R.int(2, 6), b = R.nz(-9, 9), ans = lin(k * a, k * b, v); return { q: "Multiply: `" + k + "(" + lin(a, b, v) + ")`", type: "expr", simple: true, ans, chk: { same: k + "(" + lin(a, b, v) + ")" }, hint: "The " + k + " multiplies BOTH terms inside.",
      steps: [S("Multiply the first term by " + k, "`" + co(k * a, v) + "` …", k + " · " + co(a, v) + " = " + co(k * a, v)), S("Multiply the second term by " + k + " too", "`" + ans + "`", k + " · " + par(b) + " = " + k * b, ["Leave the " + b + " alone", "The " + k + " multiplies the whole group, so every term gets it."])], slips: [[lin(k * a, b, v), "The " + k + " has to multiply the second term too."], [lin(k * a, -k * b, v), "Check the sign of the second term."]] }; }
    const k = R.int(3, 9), t = R.pick([20, 30, 50, 100, 200]), d = R.pick([-2, -1, 1, 2]), n = t + d;
    return { q: "Use the distributive property to find `" + k + " * " + n + "` mentally.", ans: "" + k * n, chk: { e: k + "*" + n }, hint: n + " is close to " + t + ".",
      steps: [S("Split " + n + " into a friendly sum or difference", "`" + k + "(" + t + plus(d) + ")`", t + " is much easier to multiply.", ["Round " + n + " to " + t + " and stop", "That's an estimate. You need to fix the extra " + abs(d) + "."]), S("Distribute", "`" + k * t + plus(k * d) + "`", "Multiply both parts by " + k + "."), S("Combine", "`" + k * n + "`", "Same answer as the long way.")], slips: [["" + (k * t + d), "Multiply the " + abs(d) + " by " + k + " too."], ["" + k * t, "That is the estimate. Adjust for the extra part."]] };
  },

  "2.simplifying"(R, L) {
    const v = R.pick(["x", "y", "n", "a"]);
    if (L === 1) { const a = R.int(2, 9), b = R.not(-8, 8, 0, -a), c = R.nz(-9, 9), ans = lin(a + b, c, v), e = co(a, v) + plus(c) + (b < 0 ? " - " : " + ") + co(abs(b), v); return { q: "Simplify: `" + e + "`", type: "expr", simple: true, ans, chk: { same: e }, hint: "Only the " + v + " terms are alike. The " + c + " stays by itself.",
      steps: [S("Find the like terms", "`" + co(a, v) + "` and `" + co(b, v) + "`", "Like terms have the same variable part. The sign in front travels with the term.", ["Combine " + co(a, v) + " and " + c, "One counts " + v + "'s and the other is just a number. They aren't alike."]), S("Add their coefficients", "`" + ans + "`", a + " + " + par(b) + " = " + (a + b))], slips: [[co(a + b + c, v), "The plain number isn't a " + v + " term, so it can't join them."]] }; }
    if (L === 2) { const a = R.int(2, 8), b = R.int(2, 8), c = R.not(-7, 7, 0, -a), d = R.not(-7, 7, 0, -b), e = a + "a + " + b + "b" + (c < 0 ? " - " : " + ") + co(abs(c), "a") + (d < 0 ? " - " : " + ") + co(abs(d), "b"), ans = two(a + c, b + d, "a", "b"); return { q: "Simplify: `" + e + "`", type: "expr", simple: true, ans, chk: { same: e }, hint: "Sort the terms: all the a's, then all the b's.",
      steps: [S("Group the like terms", "`(" + a + "a" + (c < 0 ? " - " : " + ") + co(abs(c), "a") + ") + (" + b + "b" + (d < 0 ? " - " : " + ") + co(abs(d), "b") + ")`", "Each term keeps the sign in front of it.", ["Add everything together", "a's and b's are different things, like apples and bananas."]), S("Combine each group", "`" + ans + "`", "Add the coefficients. The letters stay the same.")], slips: [[co(a + b + c + d, "ab"), "Unlike terms can't be combined into one term."]] }; }
    const k = R.pick([-1, 1]) * R.int(2, 6), a = R.int(1, 5), b = R.nz(-7, 7), c = R.not(-9, 9, 0, -k * a), e = k + "(" + lin(a, b, v) + ")" + (c < 0 ? " - " : " + ") + co(abs(c), v), ans = lin(k * a + c, k * b, v);
    return { q: "Simplify: `" + e + "`", type: "expr", simple: true, ans, chk: { same: e }, hint: "Distribute first. Then combine like terms.",
      steps: [S("Distribute the " + k, "`" + lin(k * a, k * b, v) + (c < 0 ? " - " : " + ") + co(abs(c), v) + "`", "Every term inside the parentheses gets multiplied by " + k + ".", ["Combine what's inside the parentheses with " + co(c, v) + " first", "The terms inside are still waiting to be multiplied by " + k + "."]), S("Combine like terms", "`" + ans + "`", co(k * a, v) + " and " + co(c, v) + " are alike.")], slips: [[lin(k * a + c, b, v), "The " + k + " multiplies both terms in the parentheses."], [lin(k * a + c, -k * b, v), "Check the sign when you multiply " + k + " and " + b + "."]] };
  },

  "2.word-phrases"(R, L) {
    const n = R.int(2, 12), m = R.not(2, 9, n), v = R.pick(["n", "x", "y"]);
    const easy = [[n + " more than a number " + v, v + " + " + n, "“More than” means add."], ["the product of " + n + " and a number " + v, n + v, "“Product” means multiply."], [n + " less than a number " + v, v + " - " + n, "Start with the number, then take " + n + " away.", n + " - " + v], ["a number " + v + " decreased by " + n, v + " - " + n, "“Decreased by” means subtract."], ["the quotient of a number " + v + " and " + n, v + "/" + n, "“Quotient” means divide, in the order given.", n + "/" + v]];
    const mid = [[n + " less than " + m + " times a number " + v, m + v + " - " + n, "Start with " + m + v + ", then take " + n + " away.", n + " - " + m + v], [n + " more than twice a number " + v, "2" + v + " + " + n, "“Twice” means 2 times."], ["the quotient of a number " + v + " and " + m + ", increased by " + n, v + "/" + m + " + " + n, "Divide first, then add " + n + "."], [n + " decreased by " + m + " times a number " + v, n + " - " + m + v, "Start with " + n + " and take " + m + v + " away.", m + v + " - " + n]];
    const hard = [[m + " times the sum of a number " + v + " and " + n, m + "(" + v + " + " + n + ")", "“The sum” is one group, so it needs parentheses.", m + v + " + " + n], ["the difference of a number " + v + " and " + n + ", divided by " + m, "(" + v + " - " + n + ")/" + m, "The whole difference gets divided, so group it.", v + " - " + n + "/" + m], ["half of a number " + v + ", decreased by " + n, v + "/2 - " + n, "Take half first, then subtract."], ["twice the difference of a number " + v + " and " + n, "2(" + v + " - " + n + ")", "Twice the whole difference, so use parentheses.", "2" + v + " - " + n]];
    const [text, ans, why, wrong] = R.pick([easy, mid, hard][L - 1]), show = ans.replace(/^\((.*)\)\/(\w+)$/, "{$1/$2}").replace(/^(\w)\/(\w+)/, "{$1/$2}");
    return { q: "Write an expression for: " + text, type: "expr", ans, chk: { f: "phrase", a: [text, ans] }, hint: why, 
      steps: [S("Find the operation words", why, "Key words tell you what to do. The phrase tells you the order.", ["Write everything in the order you read it", "English order and math order don't always match. “5 less than x” is x − 5."]), S("Write the expression", "`" + show + "`", "Try a number in place of " + v + " to see that it makes sense.")],
      slips: wrong ? [[wrong, why]] : [] };
  },

  "2.scientific-notation"(R, L) {
    const d1 = R.int(1, 9), d2 = R.int(L === 1 ? 0 : 1, 9), mant = d2 ? d1 + "." + d2 : "" + d1, e = L === 1 ? R.int(3, 7) : R.sign() * R.int(3, 8);
    const full = (m, x) => { const digits = m.replace(".", ""), places = (m.split(".")[1] || "").length; if (x >= places) return Number(digits + "0".repeat(x - places)).toLocaleString("en-US"); return "0." + "0".repeat(-x - 1) + digits; };
    const std = full(mant, e), dir = e > 0 ? "left" : "right", back = e > 0 ? "right" : "left";
    if (L < 3 || R.coin()) return { q: "Write `" + std + "` in scientific notation.", type: "sci", ans: mant + "e" + e, show: mant + " × 10^" + (e < 0 ? "{" + e + "}" : e), chk: { f: "sci", a: [std, mant, e] }, hint: "Move the decimal point until exactly one nonzero digit is in front of it. Count the moves.",
      steps: [S("Move the decimal " + dir, "`" + mant + "` after " + abs(e) + " moves", "The first number must be at least 1 and less than 10.", ["Stop as soon as the zeros are gone and write the digits as a whole number", "Exactly one nonzero digit goes in front of the decimal point."]), S("Choose the exponent", "`" + mant + " × 10^" + (e < 0 ? "{" + e + "}" : e) + "`", e > 0 ? "It is a big number, so the exponent is positive." : "It is a number less than 1, so the exponent is negative.", [e > 0 ? "Make the exponent negative because you moved left" : "Make the exponent positive because you moved right", "Think about size: " + (e > 0 ? "big numbers get positive exponents." : "numbers less than 1 get negative exponents.")])],
      slips: [[mant + "e" + -e, "Check the sign of the exponent. Is the number big or small?"], [mant + "e" + (e + 1), "Count the decimal moves again."], [mant + "e" + (e - 1), "Count the decimal moves again."]] };
    return { q: "Write `" + mant + " × 10^" + (e < 0 ? "{" + e + "}" : e) + "` as an ordinary number.", ans: std.replace(/,/g, ""), show: std, chk: { f: "sci", a: [std, mant, e] }, hint: (e > 0 ? "A positive exponent makes the number bigger." : "A negative exponent makes the number smaller.") + " Move the decimal " + abs(e) + " places.",
      steps: [S("Decide the direction", "Move " + back, e > 0 ? "A positive power of 10 makes it larger." : "A negative power of 10 makes it smaller.", ["Move " + dir, "That would make the number " + (e > 0 ? "smaller." : "larger.")]), S("Move " + abs(e) + " places and fill in zeros", "`" + std + "`", "The exponent counts the moves, not the zeros.", ["Write " + abs(e) + " zeros after the digits", "The exponent counts decimal moves. Some moves pass over digits you already have."])], slips: [] };
  },

  "2.estimating"(R, L) {
    if (L === 1) { const a = R.not(21, 99, 30, 40, 50, 60, 70, 80, 90, 25, 35, 45, 55, 65, 75, 85, 95), b = R.not(21, 99, 30, 40, 50, 60, 70, 80, 90, 25, 35, 45, 55, 65, 75, 85, 95), ra = round(a / 10) * 10, rb = round(b / 10) * 10; return { q: "Estimate `" + a + " * " + b + "` by rounding each number to the nearest ten.", ans: "" + ra * rb, chk: { f: "esttens", a: [a, b] }, hint: a + " rounds to " + ra + ".",
      steps: [S("Round each factor to the nearest ten", "`" + ra + " * " + rb + "`", "Look at the ones digit: 5 or more rounds up.", ["Multiply first, then round", "The point of estimating is to make the multiplying easy."]), S("Multiply", "`" + ra * rb + "`", "Multiply the front digits, then attach both zeros.")], slips: [["" + a * b, "That's the exact product. This asks for the estimate."], ["" + (ra * rb) / 10, "Check the number of zeros."]] }; }
    if (L === 2) { const d = R.int(3, 9), q = R.int(3, 9) * 10, a = d * q + R.nz(-Math.min(d + 3, 12), Math.min(d + 3, 12)); return { q: "Estimate `" + a + " ÷ " + d + "` by changing " + a + " to the closest compatible number, a multiple of " + d * 10 + ".", ans: "" + q, chk: { f: "estdiv", a: [a, d] }, hint: "Which multiple of " + d * 10 + " is closest to " + a + "?",
      steps: [S("Find a compatible number near " + a, "`" + d * q + " ÷ " + d + "`", d + " · " + q / 10 + " = " + (d * q) / 10 + ", so " + d * q + " divides evenly.", ["Round " + a + " to the nearest hundred no matter what", "It has to be easy to divide by " + d + ", not just round."]), S("Divide", "`" + q + "`", "Close to the exact answer, and quick.")], slips: [] }; }
    const c = [R.int(2, 19) + R.pick([0.89, 0.95, 0.15, 0.98, 0.25]), R.int(2, 19) + R.pick([0.79, 0.99, 0.09, 0.35]), R.int(2, 19) + R.pick([0.95, 0.19, 0.88, 0.05])], r = c.map((x) => round(x)), t = r[0] + r[1] + r[2];
    return { q: "You buy items for " + c.map((x) => money(x)).join(", ") + ". Round each price to the nearest dollar and estimate the total.", ans: "" + t, unit: "$", chk: { f: "estsum", a: c.map((x) => round(x, 2)) }, hint: "50¢ or more rounds up.",
      steps: [S("Round each price", "`" + r.join(" + ") + "`", "Look at the tenths digit.", ["Drop the cents from every price", "Prices like " + money(c[0]) + " may be closer to the next dollar."]), S("Add", "`" + t + "`, so about $" + t, "A fast check on what you'll pay.")], slips: [["" + c.reduce((x, y) => x + Math.floor(y), 0), "It looks like every price was rounded down."]] };
  }
};

/* Shared: finish a one-variable equation a·x = b */
const undoMul = (a, b, v) => { const x = new Q(b, a); return S("Divide both sides by " + a, "`" + v + " = " + x.tx + "`", "Dividing undoes multiplying, and doing it to both sides keeps the balance.", ["Subtract " + a + " from both sides", co(a, v) + " means " + a + " times " + v + ". Subtracting doesn't undo multiplying."]); };
const undoAdd = (a, b, c, v) => S((b < 0 ? "Add " + -b + " to" : "Subtract " + b + " from") + " both sides", "`" + co(a, v) + " = " + (c - b) + "`", "That leaves the " + v + " term alone, and both sides stay equal.", [(b < 0 ? "Subtract " + -b + " from" : "Add " + b + " to") + " both sides", "Use the opposite operation, so the number cancels to zero."], [(b < 0 ? "Add " + -b + " to" : "Subtract " + b + " from") + " the left side only", "Whatever you do to one side must be done to the other, or the balance tips."]);
export { undoMul, undoAdd };

export const PAGE3 = {
  "3.add-subtract-equations"(R, L) {
    const v = R.pick(["x", "n", "y", "a"]), r = [0, 12, 25, 60][L], x = L === 1 ? R.int(1, 15) : R.nz(-r, r), b = R.nz(-r, r), c = x + b, flip = L > 1 && R.coin();
    const left = v + plus(b), q = flip ? c + " = " + left : left + " = " + c;
    return { q: "Solve: `" + q + "`", ans: "" + x, label: v + " =", chk: { eq: q, v }, hint: "What is being done to " + v + "? Undo it.",
      steps: [S((b < 0 ? "Add " + -b + " to" : "Subtract " + b + " from") + " both sides", "`" + v + " = " + x + "`", "The opposite operation cancels to zero and leaves " + v + " alone.", [(b < 0 ? "Subtract " + -b + " from" : "Add " + b + " to") + " both sides", "That makes the number bigger instead of canceling it."], ["Change only the side with " + v, "Both sides have to change the same way, or they won't be equal."]), S("Check it", "`" + x + plus(b) + " = " + c + "`", "Put your answer back into the original equation. Both sides match.")], slips: [["" + (c + b), "Use the opposite operation to undo " + (b < 0 ? "subtracting." : "adding.")], ["" + -x, "Check your signs."]] };
  },
  "3.multiply-divide-equations"(R, L) {
    const v = R.pick(["x", "n", "y", "a"]), a = L === 1 ? R.int(2, 9) : R.sign() * R.int(2, 12), x = L === 1 ? R.int(2, 12) : R.nz(-12, 12);
    if (R.coin()) return { q: "Solve: `" + co(a, v) + " = " + a * x + "`", ans: "" + x, label: v + " =", chk: { eq: co(a, v) + " = " + a * x, v }, hint: a + v + " means " + a + " times " + v + ". What undoes that?",
      steps: [undoMul(a, a * x, v), S("Check it", "`" + a + "(" + x + ") = " + a * x + "`", "Both sides match.")], slips: [["" + -x, "The size is right. Check the sign when you divide."], ["" + (a * x - a), "That subtracts. Divide to undo multiplying."]] };
    const q = "{" + v + "/" + a + "} = " + x;
    return { q: "Solve: `" + (a < 0 ? "{" + v + "/" + a + "} = " + x : q) + "`", ans: "" + a * x, label: v + " =", chk: { eq: v + "/(" + a + ") = " + x, v }, hint: "The variable is being divided by " + a + ". What undoes that?",
      steps: [S("Multiply both sides by " + a, "`" + v + " = " + a * x + "`", "Multiplying undoes dividing.", ["Divide both sides by " + a, "It is already divided by " + a + ". Dividing again makes it worse."]), S("Check it", "`{" + a * x + "/" + a + "} = " + x + "`", "Both sides match.")], slips: [["" + num(x / a), "Multiply to undo dividing."], ["" + -a * x, "The size is right. Check the sign."]] };
  },
  "3.two-step"(R, L) {
    const v = R.pick(["x", "n", "y", "w"]), a = L === 1 ? R.int(2, 9) : R.sign() * R.int(2, 9), b = R.nz(L === 1 ? 1 : -15, 15), x = L === 1 ? R.int(1, 10) : R.nz(-10, 10);
    if (L < 3 || R.coin()) { const q = lin(a, b, v) + " = " + (a * x + b); return { q: "Solve: `" + q + "`", ans: "" + x, label: v + " =", chk: { eq: q, v }, hint: "Undo the adding or subtracting first. Then undo the multiplying.",
      steps: [undoAdd(a, b, a * x + b, v), undoMul(a, a * x, v), S("Check it", "`" + a + "(" + x + ")" + plus(b) + " = " + (a * x + b) + "`", "Both sides match.")], slips: [["" + num((a * x + 2 * b) / a), "Undo “" + (b > 0 ? "plus " : "minus ") + abs(b) + "” with the opposite operation."], ["" + a * x, "You're one step away. Divide by " + a + "."], ["" + -x, "Check the sign when you divide."]] }; }
    const d = R.int(2, 6), q = "{" + v + "/" + d + "}" + plus(b) + " = " + (x + b);
    return { q: "Solve: `" + q + "`", ans: "" + d * x, label: v + " =", chk: { eq: v + "/" + d + plus(b) + " = " + (x + b), v }, hint: "Undo the " + (b > 0 ? "adding" : "subtracting") + " first, then the dividing.",
      steps: [S((b < 0 ? "Add " + -b + " to" : "Subtract " + b + " from") + " both sides", "`{" + v + "/" + d + "} = " + x + "`", "Clear the plain number first.", ["Multiply only the right side by " + d, "Both sides, and every term, would need it."]), S("Multiply both sides by " + d, "`" + v + " = " + d * x + "`", "Multiplying undoes dividing.", ["Divide both sides by " + d, "It's already divided by " + d + "."]), S("Check it", "`{" + d * x + "/" + d + "}" + plus(b) + " = " + (x + b) + "`", "Both sides match.")], slips: [["" + num(x / d), "Multiply to undo dividing."], ["" + (d * (x + b) - b), "Clear the " + abs(b) + " first, before you multiply."]] };
  },
  "3.simplify-first"(R, L) {
    const v = R.pick(["x", "n", "y"]), x = L === 1 ? R.int(1, 9) : R.nz(-8, 8);
    if (L === 1) { const a = R.int(2, 6), c = R.int(2, 6), b = R.nz(-9, 9), r = (a + c) * x + b, q = a + v + plus(b) + " + " + c + v + " = " + r; return { q: "Solve: `" + q + "`", ans: "" + x, label: v + " =", chk: { eq: q, v }, hint: "Combine the " + v + " terms before you do anything else.",
      steps: [S("Combine like terms", "`" + lin(a + c, b, v) + " = " + r + "`", a + v + " + " + c + v + " = " + (a + c) + v, ["Subtract " + a + v + " from both sides", "Legal, but it makes more work. Tidy up the left side first."]), undoAdd(a + c, b, r, v), undoMul(a + c, r - b, v)], slips: [] }; }
    if (L === 2) { const k = R.sign() * R.int(2, 6), b = R.nz(-7, 7), r = k * (x + b), q = k + "(" + v + plus(b) + ") = " + r; return { q: "Solve: `" + q + "`", ans: "" + x, label: v + " =", chk: { eq: q, v }, hint: "Distribute the " + k + " to both terms.",
      steps: [S("Distribute the " + k, "`" + lin(k, k * b, v) + " = " + r + "`", "Every term in the parentheses gets multiplied.", ["Multiply only " + v + " by " + k, "The " + b + " is in the group too."]), undoAdd(k, k * b, r, v), undoMul(k, r - k * b, v)], slips: [["" + num((r - b) / k), "Did you distribute to both terms?"]] }; }
    const c = R.int(2, 5), a = c + R.int(1, 5), b = R.nz(-9, 9), d = (a - c) * x + b, q = lin(a, b, v) + " = " + lin(c, d, v);
    return { q: "Solve: `" + q + "`", ans: "" + x, label: v + " =", chk: { eq: q, v }, hint: "Move the smaller " + v + " term first.",
      steps: [S("Subtract " + c + v + " from both sides", "`" + lin(a - c, b, v) + " = " + d + "`", "Now the variable is on one side only.", ["Add " + a + v + " and " + c + v, "They are on opposite sides of the equal sign, so you can't just combine them."]), undoAdd(a - c, b, d, v)].concat(a - c > 1 ? [undoMul(a - c, d - b, v)] : []), slips: [["" + num((d - b) / (a + c)), "Terms on opposite sides: subtract one from both sides."]] };
  },
  "3.using-equations"(R, L) {
    if (L === 1) { const f = R.int(3, 9) * 5, h = R.int(4, 12) * 5, x = R.int(2, 7), t = f + h * x, who = R.pick([["A plumber charges", "for the visit plus", "per hour"], ["A gym charges", "to join plus", "per month"], ["A lawn service charges", "for the trip plus", "per yard"]]); return { q: who[0] + " $" + f + " " + who[1] + " $" + h + " " + who[2] + ". The total was $" + t + ". How many " + who[2].slice(4) + "s?", ans: "" + x, chk: { eq: h + "x + " + f + " = " + t, v: "x" }, hint: "One part of the bill is fixed. The other part depends on x.",
      steps: [S("Write an equation", "`" + h + "x + " + f + " = " + t + "`", "The $" + f + " is charged once. The $" + h + " repeats x times.", ["Write (" + f + " + " + h + ")x = " + t, "That would charge the $" + f + " fee every time."]), undoAdd(h, f, t, "x"), undoMul(h, t - f, "x")], slips: [["" + num(t / h), "Take off the one-time fee first."], ["" + num(t / (h + f)), "The $" + f + " is only charged once."]] }; }
    if (L === 2) { const n = R.int(5, 60), three = R.coin(), s = three ? 3 * n + 3 : 2 * n + 1; return { q: "The sum of " + (three ? "three" : "two") + " consecutive integers is " + s + ". What is the smallest one?", ans: "" + n, chk: { eq: three ? "n + n + 1 + n + 2 = " + s : "n + n + 1 = " + s, v: "n" }, hint: "Consecutive integers are neighbors: n, n + 1" + (three ? ", n + 2." : "."),
      steps: [S("Name the numbers", three ? "`n`, `n + 1`, `n + 2`" : "`n` and `n + 1`", "Each one is 1 more than the last.", ["Call them n and 2n", "2n means twice n, not the next number."]), S("Write an equation and combine like terms", "`" + (three ? "3n + 3" : "2n + 1") + " = " + s + "`", "Their sum is " + s + "."), undoAdd(three ? 3 : 2, three ? 3 : 1, s, "n"), undoMul(three ? 3 : 2, three ? s - 3 : s - 1, "n")], slips: [["" + (n + 1), "Check the question: it asks for the smallest one."], ...(three ? [["" + (n + 2), "Check the question: it asks for the smallest one."]] : [])] }; }
    const k = R.int(2, 5), n = R.int(4, 20), d = R.int(2, 9), t = (k + 1) * n - d; 
    return { q: "Ana has " + d + " fewer than " + k + " times as many stickers as Ben. Together they have " + t + ". How many does Ben have?", ans: "" + n, chk: { eq: "b + " + k + "b - " + d + " = " + t, v: "b" }, hint: "Let b be Ben's stickers. Write Ana's using b.",
      steps: [S("Name both amounts with one variable", "Ben: `b`   Ana: `" + k + "b - " + d + "`", "Ana's amount is described using Ben's, so let b be Ben's.", ["Write Ana's as " + d + " − " + k + "b", "“" + d + " fewer than” means start with " + k + "b and take " + d + " away."]), S("Write an equation and combine like terms", "`" + (k + 1) + "b - " + d + " = " + t + "`", "b + " + k + "b makes " + (k + 1) + "b.", ["Write " + k + "b − " + d + " = " + t, "That leaves out Ben's own stickers."]), undoAdd(k + 1, -d, t, "b"), undoMul(k + 1, t + d, "b")], slips: [["" + (k * n - d), "That is how many Ana has. The question asks about Ben."]] };
  },
  "3.inequalities"(R, L) {
    const v = R.pick(["x", "n", "y"]), op = R.pick(["<", ">", "<=", ">="]), flip = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" }, x = R.nz(-9, 9);
    if (L === 1) { const b = R.nz(-9, 9), q = v + plus(b) + " " + op + " " + (x + b); return { q: "Solve: `" + q + "`", type: "ineq", ans: v + " " + op + " " + x, chk: { iq: q, v }, hint: "Solve it like an equation. Adding or subtracting never flips the sign.",
      steps: [S((b < 0 ? "Add " + -b + " to" : "Subtract " + b + " from") + " both sides", "`" + v + " " + op + " " + x + "`", "Sliding both sides the same amount keeps their order, so the sign stays.", ["Flip the inequality sign too", "The sign only flips when you multiply or divide by a negative."])], slips: [[v + " " + flip[op] + " " + x, "Adding or subtracting doesn't flip the sign."]] }; }
    const a = L === 2 ? R.sign() * R.int(2, 9) : -R.int(2, 7), b = L === 2 ? 0 : R.nz(-9, 9), res = a < 0 ? flip[op] : op, q = lin(a, b, v) + " " + op + " " + (a * x + b), steps = [];
    if (b) steps.push(S((b < 0 ? "Add " + -b + " to" : "Subtract " + b + " from") + " both sides", "`" + co(a, v) + " " + op + " " + a * x + "`", "The sign stays the same for adding or subtracting.", ["Flip the sign now", "Not yet. Nothing has been multiplied or divided by a negative."]));
    steps.push(S("Divide both sides by " + a + (a < 0 ? " and flip the sign" : ""), "`" + v + " " + res + " " + x + "`", a < 0 ? "Dividing by a negative reverses the order. For example, 2 < 6, but −2 > −6." : "Dividing by a positive keeps the order.", [a < 0 ? "Divide by " + a + " and keep the sign" : "Divide by " + a + " and flip the sign", a < 0 ? "Test a number and you'll see it fail. A negative divisor reverses the order." : "Only a NEGATIVE divisor flips the sign."]));
    return { q: "Solve: `" + q + "`", type: "ineq", ans: v + " " + res + " " + x, chk: { iq: q, v }, hint: a < 0 ? "You'll divide by a negative number. What happens to the sign?" : "Divide both sides by " + a + ".", steps, slips: [[v + " " + flip[res] + " " + x, a < 0 ? "You divided by a negative, so the sign has to flip." : "You divided by a positive, so the sign stays."]] };
  },
  "3.using-inequalities"(R, L) {
    if (L === 1) { const n = R.int(3, 60), [t, op] = R.pick([["You must be at least " + n + " inches tall. Let h be your height.", ">="], ["The elevator holds at most " + n + " people. Let p be the number of people.", "<="], ["There are fewer than " + n + " seats left. Let s be the seats left.", "<"], ["It will take more than " + n + " minutes. Let m be the minutes.", ">"]]), v = /Let (\w)/.exec(t)[1], f = { ">=": "<=", "<=": ">=", "<": ">", ">": "<" }; return { q: "Write an inequality. " + t, type: "ineq", ans: v + " " + op + " " + n, chk: { f: "atleast", a: [t, op] }, hint: "Is " + n + " itself allowed? Do the numbers go up or down from there?",
      steps: [S("Decide which direction works", op[0] === ">" ? "Bigger numbers work" : "Smaller numbers work", "Test a number. Does it fit the story?", ["Choose the symbol from the word “" + (op === ">=" ? "least" : op === "<=" ? "most" : op === "<" ? "fewer" : "more") + "” alone", "“At least” sounds small but means that number OR MORE. Test a number to be sure."]), S("Decide whether " + n + " counts", "`" + v + " " + op + " " + n + "`", op.length > 1 ? n + " is allowed, so include “or equal to.”" : n + " itself doesn't work, so there's no “or equal to.”")], slips: [[v + " " + f[op] + " " + n, "Test a number that fits the story. Does your inequality accept it?"]] }; }
    if (L === 2) { const p = R.int(3, 14), fee = R.int(0, 1) * R.int(4, 15), k = R.int(3, 9), left = R.int(1, p - 1), t = fee + p * k + left; return { q: "You have $" + t + "." + (fee ? " You spend $" + fee + " on parking." : "") + " Tickets cost $" + p + " each. What is the most tickets you can buy?", ans: "" + k, chk: { f: "atmost", a: [t, fee, p] }, hint: "The total can be at most $" + t + ". You can't buy part of a ticket.",
      steps: [S("Write an inequality", "`" + p + "x" + (fee ? " + " + fee : "") + " <= " + t + "`", "What you spend must be no more than what you have.", ["Use ≥ because you want the MOST tickets", "The money is the limit. Spending has to stay at or below $" + t + "."]), S("Solve", "`x <= " + round((t - fee) / p, 2) + "`", (fee ? "Subtract " + fee + ", then divide" : "Divide") + " by " + p + "."), S("Make sense of it", "`" + k + "` tickets", "You can't buy part of a ticket, and rounding up would cost too much, so round down.", ["Round to the nearest whole number", "Rounding up could cost more than you have. Always check with the story."])], slips: [["" + (k + 1), "That would cost $" + (fee + p * (k + 1)) + ". Do you have enough?"]] }; }
    const have = R.int(20, 70), w = R.int(3, 9), k = R.int(3, 8), goal = have + w * k - R.int(1, w - 1);
    return { q: "You need at least " + goal + " points. You have " + have + ", and each quiz is worth " + w + ". What is the fewest quizzes you need?", ans: "" + k, chk: { f: "fewest", a: [goal, have, w] }, hint: "Your points plus the quiz points must reach " + goal + " or more.",
      steps: [S("Write an inequality", "`" + have + " + " + w + "x >= " + goal + "`", "“At least” means that amount or more.", ["Use ≤ because it says “least”", "“At least " + goal + "” means " + goal + " OR MORE."]), S("Solve", "`x >= " + round((goal - have) / w, 2) + "`", "Subtract " + have + ", then divide by " + w + "."), S("Make sense of it", "`" + k + "` quizzes", (k - 1) + " would fall short, so round up.", ["Round down", (k - 1) + " quizzes gives " + (have + w * (k - 1)) + " points. That isn't enough."])], slips: [["" + (k - 1), "That gives " + (have + w * (k - 1)) + " points. Is that enough?"]] };
  }
};

export const PAGE4 = {
  "4.prime-factorization"(R, L) {
    if (L === 1) { let n = R.coin() ? R.pick([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]) : R.pick([21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93]); const p = isPrime(n), f = primes(n)[0]; return { q: "Is `" + n + "` prime or composite?", type: "choice", choices: ["Prime", "Composite"], ans: p ? "Prime" : "Composite", chk: { f: "prime", a: [n] }, hint: "Try dividing by 2, 3, 5, and 7.",
      steps: [S("Test small primes", p ? "None of 2, 3, 5, 7 divides " + n : "`" + n + " = " + f + " * " + n / f + "`", "For numbers under 121, testing 2, 3, 5, and 7 is enough.", ["Say it's prime because it's odd", "Many odd numbers are composite, like 9 and 15."]), S("Decide", p ? "Prime" : "Composite", p ? "Its only factors are 1 and itself." : "It has a factor besides 1 and itself.")], slips: [["Prime", n + " = " + f + " · " + n / f], ["Composite", "Try 2, 3, 5, and 7. Does any of them divide " + n + " evenly?"]].filter((s) => s[0] !== (p ? "Prime" : "Composite")) }; }
    let n; do { n = 1; const k = L === 2 ? 3 : R.int(4, 5); for (let i = 0; i < k; i++) n *= R.pick([2, 2, 3, 3, 5, 7]); } while (n > (L === 2 ? 130 : 700) || new Set(primes(n)).size < 2);
    const f = primes(n), a = f[0]; return { q: "Write the prime factorization of `" + n + "`.", type: "primes", ans: primePower(n), ask: "Use ^ for exponents and * for times, like 2^3 * 5.", chk: { f: "primefac", a: [n] }, hint: "Start with the smallest prime that divides " + n + ".",
      steps: [S("Split off a prime factor", "`" + n + " = " + a + " * " + n / a + "`", a + " divides " + n + " evenly.", ["Split it into two numbers that ADD to " + n, "Factors multiply. They don't add."]), S("Keep splitting until everything is prime", "`" + f.join(" * ") + "`", "Stop when every number at the end of a branch is prime.", ["Stop now, because " + n / a + " is smaller", n / a + " isn't prime yet, so keep going."]), S("Use exponents for repeated primes", "`" + primePower(n) + "`", "Same answer, no matter how you start the tree.")], slips: [] };
  },
  "4.gcf"(R, L) {
    const g = R.int(L === 1 ? 2 : 4, L === 1 ? 9 : 15); let a, b; do { a = R.int(2, 7); b = R.int(2, 7); } while (gcd(a, b) > 1 || a === b);
    const x = g * a, y = g * b, same = primes(g).join(" * ");
    const steps = [S("Write each number as primes", "`" + x + " = " + primes(x).join(" * ") + "`   `" + y + " = " + primes(y).join(" * ") + "`", "Primes show exactly what each number is built from."), S("Multiply the primes they share", "`" + same + " = " + g + "`", "A common factor can only use primes that are in BOTH numbers.", ["Multiply every prime you see", "That gives a multiple, not a factor. Use only the shared ones."])];
    if (L < 3) return { q: "Find the greatest common factor of `" + x + "` and `" + y + "`.", ans: "" + g, chk: { f: "gcf", a: [x, y] }, hint: "Which primes do both numbers share?", steps, slips: [["" + lcm(x, y), "That's the least common MULTIPLE. The GCF can't be bigger than either number."], ["1", "They share more than 1."]] };
    const [i, j] = R.pick([["pencils", "erasers"], ["apples", "oranges"], ["roses", "tulips"], ["cookies", "brownies"]]);
    return { q: "You have " + x + " " + i + " and " + y + " " + j + ". You want to make identical bags with nothing left over. What is the greatest number of bags?", ans: "" + g, chk: { f: "gcf", a: [x, y] }, hint: "The number of bags has to divide both amounts evenly.",
      steps: [S("Decide: GCF or LCM?", "GCF", "You're splitting things into equal groups, so you need a factor of both.", ["Use the LCM", "The LCM is for things that repeat until they line up. Here you're dividing up what you have."]), ...steps], slips: [["" + lcm(x, y), "That's more bags than you have " + i + ". Splitting up means GCF."]] };
  },
  "4.lcm"(R, L) {
    const top = [0, 10, 15, 20][L]; let a, b; do { a = R.int(3, top); b = R.int(3, top); } while (a === b || lcm(a, b) > 180 || (L > 1 && gcd(a, b) === 1)); const m = lcm(a, b);
    const steps = [S("Write each number as primes", "`" + a + " = " + primePower(a) + "`   `" + b + " = " + primePower(b) + "`", "Primes show what each number needs."), S("Take each prime the most times it appears", "`" + primePower(m) + " = " + m + "`", "A common multiple must contain everything each number needs, and nothing extra.", ["Multiply only the shared primes", "That gives the GCF. A multiple has to contain both numbers."])];
    if (L < 3) return { q: "Find the least common multiple of `" + a + "` and `" + b + "`.", ans: "" + m, chk: { f: "lcm", a: [a, b] }, hint: "List multiples of the larger number until " + Math.min(a, b) + " divides one evenly.", steps, slips: [["" + gcd(a, b), "That's the greatest common FACTOR. A multiple is at least as big as both numbers."], ["" + a * b, "That's a common multiple, but not the least one."]].filter((s) => s[0] !== "" + m) };
    return { q: "One bell rings every " + a + " minutes and another every " + b + " minutes. They ring together now. In how many minutes will they ring together again?", ans: "" + m, chk: { f: "lcm", a: [a, b] }, hint: "Think of the ringing times as multiples.",
      steps: [S("Decide: GCF or LCM?", "LCM", "The times repeat until they line up, so you need a common multiple.", ["Use the GCF", "The GCF splits things up. Here the times count upward until they match."]), ...steps], slips: [["" + gcd(a, b), "Neither bell has rung again that soon."], ["" + a * b, "They ring together then, but it isn't the first time."]].filter((s) => s[0] !== "" + m) };
  },
  "4.rational-numbers"(R, L) {
    if (L === 1) { const d = R.int(2, 9), n = R.int(1, d - 1), g = R.int(2, 8), q = new Q(n, d), a = n * g, b = d * g, f = gcd(a, b); return { q: "Write `{" + a + "/" + b + "}` in lowest terms.", type: "lowest", ans: "" + q, chk: { e: "(" + a + ")/(" + b + ")" }, hint: "What is the largest number that divides both " + a + " and " + b + "?",
      steps: [S("Find the GCF of the top and bottom", "GCF of `" + a + "` and `" + b + "` is `" + f + "`", "Dividing by the greatest common factor finishes in one step.", ["Subtract " + a + " from both numbers", "Subtracting changes the fraction's value. Only multiplying or dividing both parts keeps it."]), S("Divide both by " + f, "`" + q.tx + "`", "Dividing the top and bottom by the same number is dividing by 1, so the value stays the same.")], slips: [] }; }
    let a, b, c, d; do { b = R.int(3, 9); d = R.int(3, 12); a = R.int(1, b - 1); c = R.int(1, d - 1); } while (a * d === b * c || b === d || abs(a / b - c / d) > 0.25);
    const s = L === 3 ? -1 : 1, x = new Q(s * a, b), y = new Q(s * c, d), big = x.v > y.v ? x : y, L0 = lcm(b, d), show = (n, m) => (s < 0 ? "-" : "") + "{" + n + "/" + m + "}";
    const A = show(a, b), B = show(c, d);
    return { q: "Which is greater?", type: "choice", choices: ["`" + A + "`", "`" + B + "`"], ans: "`" + (big === x ? A : B) + "`", chk: { f: "bigger", a: [s * a, b, s * c, d] }, hint: s < 0 ? "With negatives, the one closer to zero is greater." : "Rewrite both with the denominator " + L0 + ".",
      steps: [S("Rewrite with a common denominator", "`" + show((a * L0) / b, L0) + "` and `" + show((c * L0) / d, L0) + "`", "Now the pieces are the same size, so you can compare how many.", ["Compare the denominators only", "A bigger denominator means smaller pieces, but you also have to count the pieces."]), S("Compare the numerators", "`" + (big === x ? A : B) + "` is greater", s < 0 ? "Both are negative, so the one with the smaller absolute value is greater." : "More pieces of the same size is more.", ...(s < 0 ? [["Choose the one with the larger absolute value", "For negatives, that one is farther left on the number line."]] : []))],
      slips: [["`" + (big === x ? B : A) + "`", s < 0 ? "That one is farther from zero, so it is less." : "Rewrite both over " + L0 + " and compare again."]] };
  },
  "4.decimals"(R, L) {
    if (L === 1) { const d = R.pick([2, 4, 5, 8, 10, 20, 25, 50]), n = R.int(1, d - 1), g = gcd(n, d), N = n / g, D = d / g; return { q: "Write `{" + N + "/" + D + "}` as a decimal.", ans: num(N / D), chk: { e: "(" + N + ")/(" + D + ")" }, hint: "Divide the top by the bottom.",
      steps: [S("Divide the numerator by the denominator", "`" + N + " ÷ " + D + "`", "A fraction bar means division.", ["Divide the denominator by the numerator", "That flips the fraction. The top goes inside the division."]), S("Finish dividing", "`" + num(N / D) + "`", "It ends, so it is a terminating decimal.")], slips: [["0." + N + D, "The digits of the fraction aren't the digits of the decimal. Divide."], [num(round(D / N, 4)), "You divided bottom by top."]].filter((s) => Number(s[0]) !== N / D) }; }
    if (L === 2) { const p = R.int(2, 3), n = R.not(5, 10 ** p - 1, 10, 20, 30, 40, 50, 60, 70, 80, 90), q = new Q(n, 10 ** p), dec = num(n / 10 ** p); return { q: "Write `" + dec + "` as a fraction in lowest terms.", type: "lowest", ans: "" + q, chk: { e: dec }, hint: "Read it out loud: how many " + (dec.length - 2 === 2 ? "hundredths" : dec.length - 2 === 1 ? "tenths" : "thousandths") + "?",
      steps: [S("Use the place value as the denominator", "`{" + dec.slice(2).replace(/^0+/, "") + "/" + 10 ** (dec.length - 2) + "}`", "The last digit is in the " + ["", "tenths", "hundredths", "thousandths"][dec.length - 2] + " place.", ["Put it over 10 no matter what", "The number of decimal places tells you which power of 10 to use."]), S("Simplify", "`" + q.tx + "`", "Divide the top and bottom by their GCF.")], slips: [] }; }
    const D = R.pick([3, 9, 11, 6]), n = R.not(1, D - 1, ...(D === 6 ? [2, 3, 4] : [])), v = n / D, r = round(v, 2);
    return { q: "Write `{" + n + "/" + D + "}` as a decimal. Round to the nearest hundredth.", ans: num(r), chk: { f: "rounddiv", a: [n, D] }, hint: "Divide to the thousandths place, then round.",
      steps: [S("Divide the top by the bottom", "`" + v.toFixed(5).slice(0, 7) + "...`", "The remainders repeat, so the digits repeat forever.", ["Stop dividing at the first digit", "Carry it to the thousandths so you can round correctly."]), S("Round to the hundredths place", "`" + r.toFixed(2) + "`", "Look at the thousandths digit to decide.")], slips: [[num(Math.floor(v * 100) / 100), "Look at the next digit. Does it round up?"]].filter((s) => Number(s[0]) !== r) };
  },
  "4.ratios"(R, L) {
    if (L === 1) { let a, b; do { a = R.int(1, 7); b = R.int(1, 7); } while (gcd(a, b) > 1 || a === b); const g = R.int(2, 6), [x, y] = R.pick([["boys", "girls"], ["cats", "dogs"], ["red tiles", "blue tiles"], ["wins", "losses"]]); return { q: "There are " + a * g + " " + x + " and " + b * g + " " + y + ". Write the ratio of " + x + " to " + y + " in simplest form.", type: "ratio", ans: a + " to " + b, chk: { f: "ratio", a: [a * g, b * g] }, hint: "Keep the order in the question. Then simplify it like a fraction.",
      steps: [S("Write the ratio in order", "`" + a * g + "` to `" + b * g + "`", "The question names " + x + " first.", ["Compare " + x + " to the total", "That would be a part-to-whole ratio. This question compares " + x + " to " + y + "."]), S("Divide both by " + g, "`" + a + "` to `" + b + "`", "Dividing both parts by the same number keeps the ratio equal.")], slips: [] }; }
    const v = R.pick(["x", "n"]); let a, b; do { a = R.int(2, 9); b = R.int(2, 12); } while (gcd(a, b) > 1);
    if (L === 2) { const k = R.int(2, 9), top = R.coin(), q = top ? "{" + a + "/" + b + "} = {" + v + "/" + b * k + "}" : "{" + a + "/" + b + "} = {" + a * k + "/" + v + "}", ans = top ? a * k : b * k; return { q: "Solve the proportion: `" + q + "`", ans: "" + ans, label: v + " =", chk: { eq: top ? a + "/" + b + " = " + v + "/" + b * k : a + "/" + b + " = " + a * k + "/" + v, v, cross: true }, hint: "What was " + (top ? b : a) + " multiplied by?",
      steps: [S("Set the cross products equal", top ? "`" + b + v + " = " + a + " * " + b * k + "`" : "`" + a + v + " = " + b + " * " + a * k + "`", "In a true proportion, the cross products are equal.", ["Multiply straight across the top and the bottom", "That's how you multiply fractions. A proportion says two fractions are EQUAL."]), S("Divide both sides by " + (top ? b : a), "`" + v + " = " + ans + "`", "Or notice both parts were multiplied by " + k + ".")], slips: [["" + (top ? a + b * k - b : b + a * k - a), "Equal ratios multiply by the same number. They don't add the same number."]] }; }
    const price = R.int(3, 12) * 0.25, n = R.int(3, 8), m = R.not(2, 12, n); return { q: n + " pounds of apples cost " + money(price * n) + ". At the same rate, how much do " + m + " pounds cost?", ans: num(price * m), unit: "$", chk: { f: "rate", a: [n, price * n, m] }, hint: "Find the cost of 1 pound first.",
      steps: [S("Find the unit rate", "`" + num(price * n) + " ÷ " + n + " = " + num(price) + "` per pound", "The cost of one pound works for any amount.", ["Divide " + n + " by " + num(price * n), "That gives pounds per dollar. You want dollars per pound."]), S("Multiply by " + m, money(price * m), m + " pounds at " + money(price) + " each.")], slips: [[num(price), "That's the cost of 1 pound."], [num(price * n + (m - n)), "The cost goes up by " + money(price) + " a pound, not $1."]].filter((s) => abs(Number(s[0]) - price * m) > 1e-9) };
  },
  "4.real-numbers"(R, L) {
    const sq = R.int(2, 12) ** 2; let ns; do { ns = R.int(2, 99); } while (Number.isInteger(Math.sqrt(ns)));
    if (L < 3) { const names = ["Rational", "Irrational"], list = [["sqrt{" + sq + "}", 0, "√" + sq + " = " + Math.sqrt(sq) + ", a whole number.", "sq"], ["sqrt{" + ns + "}", 1, ns + " is not a perfect square, so its root never ends and never repeats.", "ns"], ["0.bar{" + R.int(1, 8) + "}", 0, "It repeats, so it can be written as a fraction.", "rep"], ["-" + R.int(2, 40), 0, "Every integer can be written over 1.", "int"], ["{" + R.int(1, 6) + "/7}", 0, "It is already a fraction of integers.", "fr"], ["pi", 1, "π never ends and never repeats.", "pi"], [num(R.int(11, 99) / 10 + 0.05), 0, "It ends, so it can be written as a fraction.", "dec"]], [n, k, why, key] = R.pick(L === 1 ? list.slice(1) : list.slice(0, 4)); return { q: "Is `" + n + "` rational or irrational?", type: "choice", choices: names, ans: names[k], chk: { f: "rational", a: [key] }, hint: "Can it be written as a fraction of two integers?",
      steps: [S("Ask if it can be a fraction of integers", why, "That is what “rational” means.", ["Call every square root irrational", "Roots of perfect squares, like √25, are whole numbers."]), S("Name it", names[k], "Every real number is one or the other, never both.")], slips: [[names[1 - k], why]] }; }
    const sets = ["Whole number", "Integer, but not whole", "Rational, but not an integer", "Irrational"], list = [["sqrt{" + sq + "}", 0, "√" + sq + " = " + Math.sqrt(sq) + ".", "w"], ["-sqrt{" + sq + "}", 1, "−√" + sq + " = −" + Math.sqrt(sq) + ", which is negative.", "i"], ["0", 0, "Zero is a whole number.", "w"], ["-{" + 3 * sq + "/" + sq + "}", 1, "It simplifies to −3.", "i"], ["{" + (2 * R.int(1, 9) + 1) + "/2}", 2, "It's a fraction that doesn't simplify to an integer.", "r"], ["-" + R.int(1, 9) + ".5", 2, "The decimal ends, but it isn't an integer.", "r"], ["sqrt{" + ns + "}", 3, ns + " is not a perfect square.", "x"]], [n, k, why, key] = R.pick(list);
    return { q: "What is the most specific name for `" + n + "`?", type: "choice", choices: sets, ans: sets[k], chk: { f: "set", a: [key] }, hint: "Simplify it first. Then start with the smallest set and work outward.",
      steps: [S("Simplify the number if you can", why, "How it's written can hide what it is.", ["Decide by how it looks", "√" + sq + " looks irrational, but it equals " + Math.sqrt(sq) + "."]), S("Find the smallest set it belongs to", sets[k], "Work outward: whole, integer, rational.")], slips: sets.filter((s) => s !== sets[k]).map((s) => [s, why]) };
  }
};
