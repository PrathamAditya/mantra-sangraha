// Checks assets/heart.js (word hiding and the review plan): node tools/heart-test.mjs   (about a second)
import fs from "node:fs"; import vm from "node:vm"; import path from "node:path";
const R = path.join(import.meta.dirname, ".."); vm.runInThisContext(fs.readFileSync(path.join(R, "assets/heart.js"), "utf8"));
const H = globalThis.Heart; let ok = 0; const bad = []; const t = (c, m) => (c ? ok++ : bad.push(m));
const show = (l, how) => H.veil(l, how).map(([s, h]) => (h ? "_" : s)).join("");
t(show("श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि ।", 1) === "श्री_ च_ स_ र_ नि_ म_ मु_ सु_ ।", "first syllables: " + show("श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि ।", 1));
t(show("श्रीगुरु चरन सरोज रज", 2) === "श्रीगुरु _ _ _", "first word");
t(show("ॐ क्षेत्रज्ञ स्त्रियः हृषीकेश ॥ १२ ॥", 1) === "ॐ क्षे_ स्त्रि_ हृ_ ॥ १२ ॥", "conjuncts: " + show("ॐ क्षेत्रज्ञ स्त्रियः हृषीकेश ॥ १२ ॥", 1));
t(show("राम राम ।", 3) === "_ _ ।", "nothing");
// every verse of the site: the parts put together are the verse, and no part starts with a dependent sign or cuts a conjunct
const w = {}, c = vm.createContext({ window: w }); let lines = 0;
for (const f of fs.readdirSync(path.join(R, "src")).filter((f) => /^(gita|texts|veda|stotra|aarti|manas|library|paath)/.test(f) && f !== "gita-hi.js")) { try { vm.runInContext(fs.readFileSync(path.join(R, "src", f), "utf8"), c); } catch (e) { /* needs another file first */ } }
const verses = []; const walk = (x, d = 0) => { if (!x || typeof x !== "object" || d > 7) return; if (typeof x.x === "string" && /[\u0900-\u097F]/.test(x.x)) verses.push(x.x); for (const v of Object.values(x)) walk(v, d + 1); }; walk(w);
for (const v of verses) for (const l of v.split("\n")) for (const how of [1, 2, 3]) { lines++; const p = H.veil(l, how);
  t(p.map((x) => x[0]).join("") === l, "lost letters: " + l);
  t(!p.some(([s, h]) => h && /^[\u0900-\u0903\u093A-\u093C\u093E-\u094F\u0951-\u0957\u0962\u0963\u200C\u200D]/.test(s)), `cut inside a syllable (${how}): ` + l + " → " + show(l, how));
  t(!p.some(([s, h], i) => h && p[i - 1] && !p[i - 1][1] && /\u094D$/.test(p[i - 1][0]) && /^[\u0915-\u0939]/.test(s)), "cut a conjunct: " + l); }
// the plan
const D = new Date(2026, 11, 30); let s = null; const seen = []; for (let i = 0; i < 6; i++) { s = H.step(s, true, D); seen.push(s.join(" ")); }
t(seen.join("|") === "0 2026-12-31|1 2027-01-02|2 2027-01-06|3 2027-01-15|4 2027-02-03|4 2027-02-03", "gaps: " + seen.join("|"));
t(H.step([3, "x"], false, D).join(" ") === "0 2026-12-31", "not yet: tomorrow, from the start");
t(H.due({ v: { 4: [0, "2026-12-30"], 1: [1, "2026-12-01"], 2: [0, "2027-01-01"] } }, "2026-12-30").join() === "1,4", "due, missed days included");
t(H.nextNew({ n: 3, v: { 0: [0, "x"], 1: [0, "x"] } }) === 2 && H.nextNew({ n: 1, v: { 0: [0, "x"] } }) === -1, "next new verse");
console.log(`${verses.length} verses, ${lines} lines tried; ${ok} passed, ${bad.length} failed`); [...new Set(bad)].slice(0, 12).forEach((b) => console.log("  FAIL", b)); process.exit(bad.length ? 1 : 0);
