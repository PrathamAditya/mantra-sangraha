// node tools/stotra-devi/check.mjs : checks every record in src/stotra-devi.js (and unique ids across all src/*.js)
import fs from "fs"; import path from "path"; import vm from "vm";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");
const GODS = "ganesha shiva vishnu krishna rama hanuman lakshmi durga saraswati kali surya gayatri kartikeya narasimha shani brahma guru navagraha ganga universal".split(" ");
const FEST = ["sharad-navratri", "chaitra-navratri", "durga-puja", "diwali"];
const W = {}; const ctx = vm.createContext({ window: W });
const ORDER = ["data.js", "texts.js", "gita.js", "veda.js", "gods.js", "library.js", "veda-more.js", "videos.js", "gita-hi.js", "god-images.js"];
const files = [...ORDER.filter((f) => fs.existsSync(path.join(ROOT, "src", f))), ...fs.readdirSync(path.join(ROOT, "src")).filter((f) => f.endsWith(".js") && !ORDER.includes(f)).sort()];
const seen = {}; let bad = 0; const err = (m) => { bad++; console.log("FAIL", m); };
let known = new Set();
for (const f of files) {
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, "src", f), "utf8"), ctx, { filename: f }); } catch (e) { err("load " + f + " " + e.message); continue; }
  for (const t of W.TEXTS || []) { if (known.has(t)) continue; known.add(t); if (seen[t.id]) err(`id ${t.id} in ${f} and ${seen[t.id]}`); seen[t.id] = f; }
}
ctx.window = W; ctx.window.TEXTS = W.TEXTS;
const mine = W.TEXTS.filter((t) => seen[t.id] === "stotra-devi.js");
const DEV = /^[ऀ-ॿ\s‌‍0-9.,;:!?()\[\]'‘’“”"\-–—\/|&+=*_%·…]*$/;   // Devanagari, digits, punctuation only
const dev = (s, w) => { if (typeof s !== "string" || !s.trim()) return err(w + " empty hi"); if (!DEV.test(s)) err(w + " hi not Devanagari-only: " + (s.match(/[A-Za-z]+/) || ["?"])[0]); };
for (const t of mine) {
  const w = t.id;
  for (const k of ["id", "kind", "god", "t", "about", "v", "lang", "src", "credit"]) if (t[k] == null) err(w + " missing " + k);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id)) err(w + " id not kebab");
  if (!GODS.includes(t.god)) err(w + " god " + t.god);
  if (!["wikisource", "wikisource-raw", "trad", "scan"].includes(t.src)) err(w + " src");
  if (t.lang !== "sa") err(w + " lang");
  for (const k of ["t", "about"]) { if (!t[k].en) err(w + " " + k + ".en"); dev(t[k].hi, w + " " + k); }
  if (t.form) { if (!t.form.en) err(w + " form.en"); dev(t.form.hi, w + " form"); }
  for (const tg of t.tags || []) { if (tg.startsWith("festival:") && !FEST.includes(tg.slice(9))) err(w + " tag " + tg); }
  const c = t.credit;
  if (!c.text || !c.text.length) err(w + " credit.text empty");
  for (const s of c.text || []) { if (!/^https:\/\//.test(s.url || "")) err(w + " url " + s.url); if (!s.lic) err(w + " lic"); if (!s.en) err(w + " text.en"); dev(s.hi, w + " text"); }
  for (const s of c.checked || []) { if (!/^https:\/\//.test(s.url || "")) err(w + " checked url"); if (!s.en) err(w + " checked.en"); dev(s.hi, w + " checked"); }
  if (c.author) { if (!c.author.en) err(w + " author.en"); dev(c.author.hi, w + " author"); }
  if (!c.how || !c.how.en) err(w + " how"); else dev(c.how.hi, w + " how");
  if (c.edition) dev(c.edition.hi, w + " edition");
  t.v.forEach((v, i) => {
    const at = `${w} v${i + 1}`;
    if (!v.x || !v.x.trim()) err(at + " empty");
    if (/\|\|/.test(v.x)) err(at + " ||");
    if (/[A-Za-z]/.test(v.x)) err(at + " Latin in x: " + v.x.match(/[A-Za-z]+/)[0]);
    if (/ {2,}|\t/.test(v.x)) err(at + " double space");
    if (/\n\s*\n/.test(v.x) || /^\s|\s$/.test(v.x)) err(at + " blank/edge space");
    if (v.sp) { dev(v.sp, at + " sp"); }
    if (v.h) { if (!v.h.en) err(at + " h.en"); dev(v.h.hi, at + " h"); }
    if (!["shloka", "chaupai", "doha", "refrain", "stanza", "phala", "dhyana", "purva", "chhand", "sortha"].includes(v.k)) err(at + " kind " + v.k);
  });
  console.log(w.padEnd(24), t.kind, t.god, t.src, t.v.length + " verses");
}
// BOOKS wiring
for (const b of W.BOOKS) for (const id of b.texts || []) if (!seen[id] && !W.TEXTS.some((t) => t.id === id)) { /* MANTRAS may be elsewhere */ }
console.log(bad ? bad + " FAILURES" : "ALL OK", mine.length, "records");
process.exit(bad ? 1 : 0);
