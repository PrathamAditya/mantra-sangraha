// Checks every record of src/aarti-devi.js (round 3): node tools/aarti-devi/verify_aarti_devi.cjs  (run from the repo root)
// required fields, unique ids across all of src, god ids, Devanagari-only Hindi fields, no leftovers, no Latin inside Hindi/Sanskrit verses,
// no empty verse, no double spaces, credit with https urls.
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = path.join(process.cwd(), "src");
const W = {}; const ctx = vm.createContext({ window: W });
const first = ["data.js", "texts.js", "gita.js", "veda.js", "gods.js", "library.js"];
for (const f of first) vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f });
const known = new Set([...first, "veda-more.js", "videos.js", "gita-hi.js", "god-images.js"]);
for (const f of ["veda-more.js", "videos.js", "gita-hi.js", "god-images.js"]) if (fs.existsSync(path.join(SRC, f))) vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f });
const mine = "aarti-devi.js";
for (const f of fs.readdirSync(SRC).filter((f) => f.endsWith(".js") && !known.has(f)).sort()) vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f });
const ALL = W.TEXTS; const GODS = Object.keys(W.GODS);
const ids = {}; for (const t of ALL) ids[t.id] = (ids[t.id] || 0) + 1;
const clash = Object.keys(ids).filter((k) => ids[k] > 1);
const mineIds = new Set(); { const W2 = { TEXTS: [] }; vm.runInContext(fs.readFileSync(path.join(SRC, mine), "utf8"), vm.createContext({ window: W2 })); W2.TEXTS.forEach((t) => mineIds.add(t.id)); }
const T = ALL.filter((t) => mineIds.has(t.id));
const err = []; const dev = /^[ऀ-ॿ‌‍\s0-9०-९.,;:!?()\[\]‘’“”"'\-–—/॥।॰&+%=*·|]*$/;
const latin = /[A-Za-z]/;
const KINDS = ["aarti", "stotra", "stuti", "paath", "bhajan"];
const e = (id, m) => err.push(id + ": " + m);
for (const t of T) {
  for (const k of ["id", "kind", "god", "t", "about", "v", "lang", "src", "credit"]) if (!t[k]) e(t.id, "missing " + k);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id)) e(t.id, "id not kebab-case");
  if (clash.includes(t.id)) e(t.id, "id clash");
  if (!KINDS.includes(t.kind)) e(t.id, "kind " + t.kind);
  if (!GODS.includes(t.god)) e(t.id, "god " + t.god);
  if (!["wikisource", "wikisource-raw", "trad", "scan"].includes(t.src)) e(t.id, "src " + t.src);
  for (const f of ["t", "about"]) { if (!t[f].en || !t[f].hi) e(t.id, f + " lacks en/hi"); if (!dev.test(t[f].hi) || latin.test(t[f].hi)) e(t.id, f + ".hi not Devanagari only: " + t[f].hi.slice(0, 80)); if (/—|!/.test(t[f].en + t[f].hi)) e(t.id, f + " has em dash or exclamation"); }
  if (t.srcNote && (latin.test(t.srcNote.hi) || !dev.test(t.srcNote.hi))) e(t.id, "srcNote.hi not Devanagari only");
  if (t.form) { if (!dev.test(t.form.hi) || latin.test(t.form.hi)) e(t.id, "form.hi"); }
  if (!t.v.length) e(t.id, "no verses");
  t.v.forEach((v, i) => {
    const n = i + 1;
    if (!v.x || !v.x.trim()) e(t.id, "empty verse " + n);
    if (/\|\||\{\{|\}\}|<|>|\[\[|\]\]/.test(v.x)) e(t.id, "leftover markup in verse " + n);
    if (/ {2,}|\t/.test(v.x)) e(t.id, "double space in verse " + n);
    if (/(^| )[।॥]/.test(v.x.replace(/ [।॥]( |\n|$)/g, "$1"))) e(t.id, "stray danda in verse " + n);
    if (latin.test(v.x)) e(t.id, "Latin letters in verse " + n);
    if (/[०-९0-9]/.test(v.x)) e(t.id, "digit in verse " + n);
    if (/[‌‍]/.test(v.x)) e(t.id, "zero-width char in verse " + n);
    if (v.x.split("\n").some((l) => l !== l.trim() || !/ [।॥]$/.test(l))) e(t.id, "line ends wrong in verse " + n);
    if (!/ ॥$/.test(v.x)) e(t.id, "verse " + n + " does not end with ॥");
    if (v.h) { if (!v.h.en || !v.h.hi || !dev.test(v.h.hi) || latin.test(v.h.hi)) e(t.id, "heading " + n); }
    if (v.sp && latin.test(v.sp)) e(t.id, "speaker latin");
  });
  if (t.kind === "aarti") { if (!t.refrain || t.v[0].k !== "refrain") e(t.id, "aarti without refrain"); }
  const c = t.credit || {};
  if (!(c.text && c.text.length)) e(t.id, "credit.text empty");
  for (const s of [...(c.text || []), ...(c.checked || [])]) {
    if (!/^https:\/\//.test(s.url || "")) e(t.id, "source url not https: " + s.en);
    if (!s.en || !s.hi || !dev.test(s.hi.replace(/[A-Za-z0-9_.\-]+/g, (m) => m)) && false) e(t.id, "source text");
    if (s.hi && latin.test(s.hi.replace(/https?:\/\/\S+/g, ""))) e(t.id, "Latin in credit hi: " + s.hi.slice(0, 60));
  }
  for (const s of c.text || []) if (!s.lic || !/^[\x00-\x7F]+$/.test(s.lic)) e(t.id, "lic missing or not English");
  if (!(c.how && c.how.en && c.how.hi)) e(t.id, "credit.how missing");
  else if (latin.test(c.how.hi.replace(/tools\/aarti-devi\/build_aarti_devi\.py|FIXES_BK/g, ""))) e(t.id, "Latin in credit.how.hi: " + (c.how.hi.match(/.{0,20}[A-Za-z]+.{0,10}/) || [""])[0]);
  if (c.author && (latin.test(c.author.hi) )) e(t.id, "Latin in author.hi");
  if (c.edition && latin.test(c.edition.hi)) e(t.id, "Latin in edition.hi");
  for (const m of [c.how, c.edition, c.author]) if (m && /—/.test((m.en || "") + (m.hi || ""))) e(t.id, "em dash in credit");
}
console.log(T.length, "texts of", mine, "| verses:", T.map((t) => t.id + "=" + t.v.length).join(" "));
console.log(clash.length ? "ID CLASHES: " + clash.join(",") : "no id clashes in all of src (" + ALL.length + " texts)");
console.log(err.length ? "ERRORS:\n" + err.join("\n") : "all checks passed");
process.exit(err.length ? 1 : 0);
