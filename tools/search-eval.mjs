// Search evaluation (the first task of the search MVP, see ARCHITECTURE_SEARCH.md section 8).
// Runs the 20 queries against the built indexes in Node, exactly as /search/ ranks them.
// Default: the SearchKey ranking (assets/search-key.js: title exact 8, title fold 5, text exact 2, text fold 1,
// +2 for a deity page, all tokens must match), then the Gita verse section.
// --baseline: the old norm()/noA() ranking (title 6, text 1, no-a fallback 3), so the two can be compared.
// Run `node build.mjs` first. Usage: node tools/search-eval.mjs [--baseline] [--verbose]
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const SK = require("../assets/search-key.js");

const ROOT = resolve(import.meta.dirname, "..");
const PUB = join(ROOT, "public", "assets");
const VERBOSE = process.argv.includes("--verbose");
const BASELINE = process.argv.includes("--baseline");

/* ---- the old normalisation copied from assets/app.js (baseline only; do not "improve" it here) ---- */
function norm(s) {
  return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200c\u200d]/g, "").replace(/ँ/g, "ं")
    .replace(/[।॥,.;:!?'"“”‘’()\[\]\-–—|\/]/g, " ")
    .replace(/x/g, "ks").replace(/w/g, "v").replace(/([a-z])\1+/g, "$1").replace(/h/g, "")
    .replace(/\s+/g, " ").trim();
}
const noA = (s) => s.replace(/a/g, "");

/* ---- the 20 queries and their acceptable results (ARCHITECTURE_SEARCH.md section 8) ---- */
const QUERIES = [
  ["hanuman chalisa", "/read/hanuman-chalisa/"],
  ["हनुमान चालीसा", "/read/hanuman-chalisa/"],
  ["shiv chalisha", "/read/shiv-chalisa/"],
  ["gayatri mantra", "/mantra/#gayatri-mantra"],
  ["गायत्री मन्त्र", "/mantra/#gayatri-mantra"],
  ["shiva tandav", "/read/shiv-tandav-stotram/"],
  ["om namah shivaya", "/mantra/#shiva-om-namah-shivaya"],
  ["vishnu sahasranama", "/read/vishnu-sahasranama/"],
  ["lalita sahasranama", "/read/lalita-sahasranama/"],
  ["devi mahatmya", "/read/devi-mahatmya-1/"],
  ["durga chalisa", "/read/durga-chalisa/"],
  ["karmany evadhikaraste", "/gita/2/#v47"],
  ["कर्मण्येवाधिकारस्ते", "/gita/2/#v47"],
  ["dharmakshetre kurushetre", "/gita/1/#v1"],
  ["yada yada hi dharmasya", "/gita/4/#v7"],
  ["ekadashi vrat", "/vrat/ekadashi/"],
  ["diwali puja", "/festivals/diwali/"],
  ["japa counter", "/japa/"],
  ["mangal dosha kundli", "/kundli/match/"],
  ["who is krishna", "/gods/krishna/"]
];

/* ---- load the same files the page loads ---- */
const rows = JSON.parse(readFileSync(join(PUB, "search.json"), "utf8"));
const text = JSON.parse(readFileSync(join(PUB, "search-text.json"), "utf8"));
if (text.length === rows.length) rows.forEach((r, i) => { r.x = text[i]; });
const verses = JSON.parse(readFileSync(join(PUB, "gita-verses.json"), "utf8"));

/* ---- prepare the rows and verses the way each mode does it, once ---- */
if (BASELINE) {
  rows.forEach((r) => { r._t = norm(r.en + " " + r.hi); r._ta = noA(r._t); r._x = norm(r.x || ""); });
  verses.forEach((v) => { v._t = norm(v[2] + " " + v[3]); v._ta = noA(v._t); });
} else {
  rows.forEach((r) => { r._k = SK.keys(r.en + " " + r.hi); r._xk = SK.keys(r.x || ""); });
  verses.forEach((v) => { v._k = SK.keys(v[2] + " " + v[3]); });
}

/* ---- the old ranking of assets/app.js, copied ---- */
function searchBaseline(q) {
  const toks = norm(q).split(" ").filter(Boolean), res = [];
  for (const r of rows) {
    let sc = 0, ok = true;
    for (const t of toks) {
      if (r._t.includes(t)) sc += 6; else if (r._x.includes(t)) sc += 1;
      else if (t.length > 3 && /[a-z]/.test(t) && r._ta.includes(noA(t))) sc += 3;
      else { ok = false; break; }
    }
    if (ok) res.push([sc + (r.k === "god" ? 2 : 0), r]);
  }
  res.sort((a, b) => b[0] - a[0]);
  const vs = [];
  if (toks.some((t) => t.length >= 3)) for (const v of verses) {
    if (toks.every((t) => v._t.includes(t) || (t.length > 3 && /[a-z]/.test(t) && v._ta.includes(noA(t))))) vs.push(v);
  }
  // the page shows every matching entry first, then the Gita verses
  return [...res.map(([, r]) => r.u), ...vs.map((v) => `/gita/${v[0]}/#v${v[1]}`)];
}

/* ---- the SearchKey ranking now in assets/app.js ---- */
function searchKey(q) {
  const toks = SK.tokens(q), res = [];
  for (const r of rows) {
    let sc = 0, ok = true;
    for (const t of toks) {
      if (r._k.exact.includes(t.exact)) sc += 8;
      else if (r._k.fold.includes(t.fold)) sc += 5;
      else if (r._xk.exact.includes(t.exact)) sc += 2;
      else if (r._xk.fold.includes(t.fold)) sc += 1;
      else { ok = false; break; }
    }
    if (ok) res.push([sc + (r.k === "god" ? 2 : 0), r]);
  }
  res.sort((a, b) => b[0] - a[0]);
  const vs = [];
  if (toks.some((t) => t.raw.length >= 3)) for (const v of verses) {
    if (toks.every((t) => v._k.exact.includes(t.exact) || v._k.fold.includes(t.fold))) vs.push(v);
  }
  return [...res.map(([, r]) => r.u), ...vs.map((v) => `/gita/${v[0]}/#v${v[1]}`)];
}

const search = BASELINE ? searchBaseline : searchKey;

/* ---- a result is acceptable if it is the expected page, a chapter of it, or its chapter for a verse ---- */
const acceptable = (got, want) => got === want || got.startsWith(want) || want.startsWith(got);

console.log(BASELINE ? "mode: baseline (norm/noA)\n" : "mode: SearchKey (SLP1 exact + fold)\n");
let p5 = 0, hits = 0, mrr = 0;
const table = [];
QUERIES.forEach(([q, want], i) => {
  const got = search(q), top = got.slice(0, 5);
  const good = top.filter((u) => acceptable(u, want)).length;
  const rank = got.findIndex((u) => acceptable(u, want)) + 1;
  p5 += good / 5; if (rank && rank <= 5) hits++; if (rank) mrr += 1 / rank;
  table.push(`${String(i + 1).padStart(2)}. ${q.padEnd(26)} P@5 ${(good / 5).toFixed(1)}  rank ${rank || "-"}  ${top[0] || "(nothing)"}${rank > 5 || !rank ? `   want ${want}` : ""}`);
  if (VERBOSE) got.slice(0, 10).forEach((u, j) => console.log(`    ${j + 1}. ${u}`));
});
console.log(table.join("\n"));
console.log(`\nprecision@5 ${(p5 / QUERIES.length).toFixed(3)}   hit@5 ${hits}/${QUERIES.length}   MRR ${(mrr / QUERIES.length).toFixed(3)}`);
const neg = search("quantum physics");
console.log(`negative check "quantum physics": ${neg.length} results${neg.length ? " (" + neg.slice(0, 3).join(", ") + ")" : ""}`);
