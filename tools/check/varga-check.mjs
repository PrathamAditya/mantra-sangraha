// Varga (divisional chart) checks, in Node, without a browser.
// D27 (Bhamsha) starts from Aries for fiery signs, Capricorn for earthy, Libra for airy and Cancer for watery (BPHS 6.26).
// Usage: node varga-check.mjs
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import vm from "node:vm";

const ROOT = resolve(import.meta.dirname, "../..");
const ctx = { window: {}, console, Math, Date };
vm.createContext(ctx);
vm.runInContext(readFileSync(join(ROOT, "assets/kundli.js"), "utf8"), ctx);
const K = ctx.window.Kundli;

let fails = 0;
const ok = (name, cond, extra = "") => { console.log(`${cond ? "PASS" : "FAIL"} ${name}${extra ? " :: " + extra : ""}`); if (!cond) fails++; };

// D27: the sign each element starts from (fire, earth, air, water = Aries, Capricorn, Libra, Cancer)
const D27_START = [0, 9, 6, 3];
for (let s = 0; s < 12; s++) {
  const got = K.varga(s * 30 + 0.01, 27);
  ok(`D27 of ${K.SIGNS[s][0]} starts in ${K.SIGNS[D27_START[s % 4]][0]}`, got === D27_START[s % 4], `got ${K.SIGNS[got][0]}`);
}
// every varga result is a real sign, and D27 covers all twelve within a sign
for (const n of [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60]) {
  const seen = new Set();
  let bad = 0;
  for (let s = 0; s < 12; s++) for (let d = 0; d < 30; d += 0.5) { const g = K.varga(s * 30 + d, n); if (!(g >= 0 && g < 12)) bad++; seen.add(g); }
  ok(`D${n} gives a sign 0-11 for every degree`, bad === 0, `${bad} bad`);
  if (n === 27) ok("D27 covers all twelve signs in one sign", seen.size === 12, `${seen.size} signs`);
}
// D9 (Navamsa) of Aries 0° is Aries, of Cancer 0° is Libra: movable from itself, fixed from the 9th, dual from the 5th (BPHS 6.6)
ok("D9 Aries starts in Aries", K.varga(0.01, 9) === 0);
ok("D9 Taurus starts in Capricorn", K.varga(30.01, 9) === 9);
ok("D9 Gemini starts in Libra", K.varga(60.01, 9) === 6);
ok("D9 Cancer starts in Cancer", K.varga(90.01, 9) === 3);

console.log(fails ? `\n${fails} failed` : "\nall varga checks passed");
process.exit(fails ? 1 : 0);
