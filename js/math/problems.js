/* Every problem generator in one place: makeProblem("3.two-step", level, seed) */
import { makeRandom, check } from "./core.js";
import * as A from "./gen-1.js";
import * as B from "./gen-2.js";
import * as C from "./gen-3.js";
export const GENERATORS = Object.assign({}, A.PAGE1, A.PAGE2, A.PAGE3, A.PAGE4, B.PAGE5, B.PAGE6, B.PAGE7, B.PAGE8, C.PAGE9, C.PAGE10, C.PAGE11, C.PAGE12);
export function makeProblem(topic, level = 1, seed) {
  const R = seed && seed.next ? seed : makeRandom(seed);
  const p = GENERATORS[topic](R, level);
  p.topic = topic; p.level = level;
  p.slips = (p.slips || []).filter((s) => !check(s[0], p).ok);
  return p;
}
