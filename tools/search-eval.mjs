// Search evaluation (the first task of the search MVP, see ARCHITECTURE_SEARCH.md section 8).
// Runs the queries against the built indexes in Node, exactly as /search/ ranks them.
// Default: the SearchKey ranking (assets/search-key.js for the keys, SearchSynonyms.score in assets/search-synonyms.js
// for the weights, other names and filler words; +2 for a deity page),
// with the Gita verses ranked together with the entries (same weights, a verse scores like a title).
// --baseline: the old norm()/noA() ranking (title 6, text 1, no-a fallback 3), so the two can be compared.
// Verse records also carry their verse key and, for famous verses, an English meaning: the default mode
// searches them, the baseline does not (it only ever saw the Sanskrit and the roman line).
// The summary reports every query and the original 20 separately, so new queries can be added without
// hiding a regression in the old set.
// Run `node build.mjs` first. Usage: node tools/search-eval.mjs [--baseline] [--verbose]
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const SK = require("../assets/search-key.js");
const SYN = require("../assets/search-synonyms.js");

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

/* ---- the queries and their acceptable results (ARCHITECTURE_SEARCH.md section 8; 21-23 verse-level) ---- */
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
  ["who is krishna", "/gods/krishna/"],
  ["वासांसि जीर्णानि यथा विहाय", "/gita/2/#v22"],     // a Sanskrit line
  ["right is to the work alone", "/gita/2/#v47"],       // an English meaning (GITA_FAMOUS)
  ["2.47", "/gita/2/#v47"],                             // a chapter.verse reference
  // how people actually type it: added words, another name, a chapter number
  ["hanuman chalisa lyrics", "/read/hanuman-chalisa/"],
  ["hanuman chalisa in hindi", "/read/hanuman-chalisa/"],
  ["हनुमान जी की आरती", "/read/aarti-hanuman-lala/"],
  ["shiv aarti", "/read/om-jai-shiv-omkara/"],
  ["laxmi aarti", "/read/om-jai-lakshmi-mata/"],
  ["ganpati aarti", "/read/jai-ganesh-deva/"],
  ["gita chapter 2", "/gita/2/"],
  ["vishnu sahasranamam", "/read/vishnu-sahasranama/"],
  ["ekadashi kab hai", "/vrat/ekadashi/"],
  ["पूजा कैसे करें", "/puja-vidhi/"],
  ["how to start japa", "/japa/"],
  ["shadi muhurat", "/muhurta/"],
  // a verse of the Gita looked for by its English (src/gita-en.js)
  ["casts off worn-out clothes", "/gita/2/#v22"], ["weapons cut not fire burns not", "/gita/2/#v23"], ["never to the fruits thereof", "/gita/2/#v47"],
  ["decline of dharma", "/gita/4/#v7"], ["leaf flower fruit water devotion", "/gita/9/#v26"]
];
const ORIGINAL = 20;

/* ---- load the same files the page loads ---- */
const rows = JSON.parse(readFileSync(join(PUB, "search.json"), "utf8"));
const text = JSON.parse(readFileSync(join(PUB, "search-text.json"), "utf8"));
if (text.length === rows.length) rows.forEach((r, i) => { r.x = text[i]; });
// stage 3 writes {meta, v: [{k, c, n, u, sa, rom, m?}]}; earlier builds wrote [chapter, verse, Sanskrit, roman]
const verseFile = JSON.parse(readFileSync(join(PUB, "gita-verses.json"), "utf8"));
const verses = (Array.isArray(verseFile) ? verseFile : verseFile.v).map((v) => Array.isArray(v)
  ? { c: v[0], n: v[1], sa: v[2], rom: v[3] }
  : v);
const verseUrl = (v) => v.u || `/gita/${v.c}/#v${v.n}`;

/* ---- prepare the rows and verses the way each mode does it, once ---- */
if (BASELINE) {
  rows.forEach((r) => { r._t = norm(r.en + " " + r.hi); r._ta = noA(r._t); r._x = norm(r.x || ""); });
  verses.forEach((v) => { v._t = norm(v.sa + " " + v.rom); v._ta = noA(v._t); });
} else {
  rows.forEach((r) => { r._k = SK.keys(r.en + " " + r.hi); r._xk = SK.keys(r.x || ""); });
  verses.forEach((v) => { v._k = SK.keys(v.sa + " " + v.rom + (v.k ? " " + v.k : "") + (v.m ? " " + v.m : "") + (v.f ? " " + v.f : "")); });
}

// a chapter.verse reference ("2.47") opens the verse search even though both tokens are short
const wantsVerses = (q, toks) => /^\d{1,2}\.\d{1,3}$/.test(q.trim()) || toks.some((t) => (t.raw || t).length >= 3);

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
  if (wantsVerses(q, toks)) for (const v of verses) {
    if (toks.every((t) => v._t.includes(t) || (t.length > 3 && /[a-z]/.test(t) && v._ta.includes(noA(t))))) vs.push(v);
  }
  // the page shows every matching entry first, then the Gita verses
  return [...res.map(([, r]) => r.u), ...vs.map(verseUrl)];
}

/* ---- the SearchKey ranking now in assets/app.js ---- */
function searchKey(q) {
  const query = SYN.query(SK.tokens(q)), hits = [];
  for (const r of rows) {
    const sc = SYN.score(query, r._k, r._xk, r.k);
    if (sc >= 0) hits.push({ s: sc + (r.k === "god" ? 2 : 0), r });
  }
  if (wantsVerses(q, query.must)) for (const v of verses) {
    const sc = SYN.score(query, v._k);
    if (sc >= 0) hits.push({ s: sc, v });
  }
  // one ranked list, entries and verses by score; on a tie an entry comes first
  hits.sort((a, b) => b.s - a.s || (a.v ? 1 : 0) - (b.v ? 1 : 0));
  return hits.map((h) => (h.v ? verseUrl(h.v) : h.r.u));
}

const search = BASELINE ? searchBaseline : searchKey;

/* ---- a result is acceptable if it is one of the expected pages, a chapter of it, or its chapter for a verse ---- */
// "/" is never acceptable: every wanted path starts with it, so want.startsWith(got) would always be true
const acceptable = (got, wants) => got !== "/" && wants.some((want) => got === want || got.startsWith(want) || want.startsWith(got));

console.log(BASELINE ? "mode: baseline (norm/noA)\n" : "mode: SearchKey (SLP1 exact + fold)\n");
const tally = () => ({ p5: 0, hits: 0, mrr: 0 });
const all = tally(), first = tally();
const table = [];
QUERIES.forEach(([q, ...wants], i) => {
  const got = search(q), top = got.slice(0, 5);
  const good = top.filter((u) => acceptable(u, wants)).length;
  const rank = got.findIndex((u) => acceptable(u, wants)) + 1;
  for (const t of [all, ...(i < ORIGINAL ? [first] : [])]) {
    t.p5 += good / 5; if (rank && rank <= 5) t.hits++; if (rank) t.mrr += 1 / rank;
  }
  table.push(`${String(i + 1).padStart(2)}. ${q.padEnd(26)} P@5 ${(good / 5).toFixed(1)}  rank ${rank || "-"}  ${top[0] || "(nothing)"}${rank > 5 || !rank ? `   want ${wants[0]}` : ""}`);
  if (VERBOSE) got.slice(0, 10).forEach((u, j) => console.log(`    ${j + 1}. ${u}`));
});
console.log(table.join("\n"));
const line = (label, t, n) => `${label}precision@5 ${(t.p5 / n).toFixed(3)}   hit@5 ${t.hits}/${n}   MRR ${(t.mrr / n).toFixed(3)}`;
console.log(`\n${line("", all, QUERIES.length)}`);
if (QUERIES.length > ORIGINAL) console.log(line(`original ${ORIGINAL}: `, first, ORIGINAL));
const neg = search("quantum physics");
console.log(`negative check "quantum physics": ${neg.length} results${neg.length ? " (" + neg.slice(0, 3).join(", ") + ")" : ""}`);
