// Tests for assets/script.js (window.Script): Devanagari into nine scripts and IAST.  Usage: node tools/script-test.mjs
// 1. Reference pairs (tools/script-ref.json): expected values made with Aksharamukha and indic_transliteration in a scratch
//    venv and checked by hand; the few deliberate differences are tagged "own" there, with the reason.
// 2. IAST round trip: IAST read back into Devanagari by a small parser written here (independent of script.js).
// 3. Hindi IAST (final schwa) cases written by hand.
// 4. Every text on the site in every script: only letters of the target script (no Devanagari left, nothing unmapped),
//    and the time it takes (Sundarkand, 344 verses, must take < 50 ms per script).
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const read = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const W = { console }; W.window = W; W.globalThis = W;
const C = vm.createContext(W);
vm.runInContext(read("assets/script.js"), C, { filename: "script.js" });
const S = W.Script;
let passed = 0, failed = 0;
const test = (name, f) => { try { f(); passed++; console.log("ok  ", name); } catch (e) { failed++; console.error("FAIL", name, "\n     " + String(e.message).split("\n").slice(0, 6).join("\n     ")); } };

/* ---------- 1. reference pairs ---------- */
const REF = JSON.parse(read("tools/script-ref.json"));
const IDS = ["beng", "guru", "gujr", "orya", "taml", "tamls", "telu", "knda", "mlym", "iast"];
for (const id of IDS) {
  test(`${id}: ${REF.cases.length} reference pairs (${REF.counts[id].AK} agree with Aksharamukha, ${REF.counts[id].SC} with Sanscript, ${REF.counts[id].own} own convention)`, () => {
    assert.ok(REF.cases.length >= 30, "at least 30 pairs per script");
    const bad = [];
    for (const c of REF.cases) { const got = S.t(c.deva, id, c.lang); if (got !== c.out[id][0]) bad.push(`${c.deva}\n       want ${c.out[id][0]}\n       got  ${got}`); }
    assert.equal(bad.length, 0, bad.slice(0, 3).join("\n"));
  });
}
test("the reference set has the cases the brief asks for", () => {
  const all = REF.cases.map((c) => c.deva).join("\n");
  for (const must of ["भूर्भुवः", "त्र्यम्बकं", "धर्मक्षेत्रे", "श्रीगुरु चरन", "ज्ञ", "क्ष", "त्र", "श्र", "ऋ", "ः", "ऽ", "ँ", "क़", "ज़", "फ़", "॑", "॒"]) assert.ok(all.includes(must), must);
});

/* ---------- 2. IAST round trip (Sanskrit) ---------- */
// IAST → Devanagari, longest match first
const IV = { a: "अ", "ā": "आ", i: "इ", "ī": "ई", u: "उ", "ū": "ऊ", "ṛ": "ऋ", "ṝ": "ॠ", "ḷ": "ऌ", "ḹ": "ॡ", e: "ए", ai: "ऐ", o: "ओ", au: "औ", "ï": "इ", "ü": "उ" };
const IM = { a: "", "ā": "ा", i: "ि", "ī": "ी", u: "ु", "ū": "ू", "ṛ": "ृ", "ṝ": "ॄ", "ḷ": "ॢ", "ḹ": "ॣ", e: "े", ai: "ै", o: "ो", au: "ौ" };
const ICON = { k: "क", kh: "ख", g: "ग", gh: "घ", "ṅ": "ङ", c: "च", ch: "छ", j: "ज", jh: "झ", "ñ": "ञ", "ṭ": "ट", "ṭh": "ठ", "ḍ": "ड", "ḍh": "ढ", "ṇ": "ण",
  t: "त", th: "थ", d: "द", dh: "ध", n: "न", p: "प", ph: "फ", b: "ब", bh: "भ", m: "म", y: "य", r: "र", l: "ल", "ḻ": "ळ", v: "व", "ś": "श", "ṣ": "ष", s: "स", h: "ह" };
const IOTH = { "ṃ": "ं", "ḥ": "ः", "m̐": "ँ", "'": "ऽ", "||": "॥", "|": "।", "̱": "॒", "̍": "॑" };
const KEYS = [...new Set([...Object.keys(IV), ...Object.keys(ICON), ...Object.keys(IOTH)])].sort((a, b) => b.length - a.length);
function fromIast(s) {
  s = s.normalize("NFC"); let out = "", i = 0, pend = false;   // pend: a consonant waiting for its vowel
  while (i < s.length) {
    const k = KEYS.find((x) => s.startsWith(x, i));
    if (!k) { if (pend) { out += "्"; pend = false; } out += /[0-9]/.test(s[i]) ? "०१२३४५६७८९"[s[i]] : s[i]; i++; continue; }
    i += k.length;
    if (ICON[k]) { if (pend) out += "्"; out += ICON[k]; pend = true; }
    else if (IV[k] !== undefined && "ïü".indexOf(k) < 0 && pend) { out += IM[k]; pend = false; }
    else if (IV[k] !== undefined) { if (pend) { out += "्"; pend = false; } out += IV[k]; }
    else { if (pend && k !== "̱" && k !== "̍") { out += "्"; pend = false; } out += IOTH[k]; }
  }
  if (pend) out += "्";
  return out;
}
test("IAST round trip: every Sanskrit reference case and 700 Gita verses come back letter for letter", () => {
  vm.runInContext(read("src/gita.js"), C);
  const src = [...REF.cases.filter((c) => c.lang === "sa").map((c) => c.deva), ...W.GITA_TEXT.flatMap((ch) => ch.v.map((v) => v.x))];
  const bad = [];
  for (const d of src) {
    const want = d.normalize("NFC").replace(/‌/g, "").replace(/ꣳ/g, "ं").replace(/ॐ/g, "ओं");
    const back = fromIast(S.t(d, "iast", "sa"));
    if (back !== want) bad.push(`${d}\n       ${S.t(d, "iast", "sa")}\n       ${back}`);
  }
  assert.equal(bad.length, 0, `${bad.length} of ${src.length}:\n` + bad.slice(0, 3).join("\n"));
});

/* ---------- 3. Hindi IAST ---------- */
test("Hindi IAST drops the final inherent a where Hindi does (not after a cluster ending in य र ल व ज्ञ)", () => {
  const H = [["जय हनुमान ज्ञान गुन सागर", "jay hanumān jñān gun sāgar"], ["राम नाम सत्य है", "rām nām satya hai"],
    ["मन्त्र धर्म अनन्त हनुमन्त", "mantra dharm anant hanumant"], ["सत्य शुक्ल विश्व यज्ञ", "satya śukla viśva yajña"], ["न व", "na va"], ["बरनउँ रघुबर", "baranaüm̐ raghubar"], ["पवन-कुमार", "pavan-kumār"],
    ["कलम़", "kalam"], ["दुःख", "duḥkh"], ["संगम", "saṃgam"]];
  for (const [d, want] of H) assert.equal(S.t(d, "iast", "hi"), want, d);
  assert.equal(S.t("राम नाम", "iast", "sa"), "rāma nāma", "Sanskrit keeps it");
});

/* ---------- small things ---------- */
test("tags, Latin and punctuation pass through; deva and unknown ids return the text", () => {
  assert.equal(S.t("ॐ<br>नमः <b title=\"शिव\">शिवाय</b>", "taml"), "ௐ<br>நம: <b title=\"शिव\">ஶிவாய</b>");
  assert.equal(S.t("Om, 12 (x)", "beng"), "Om, 12 (x)");
  assert.equal(S.t("शिव", "deva"), "शिव"); assert.equal(S.t("शिव", "nope"), "शिव");
  assert.equal(S.t("क़", "beng"), S.t("क़", "beng"), "precomposed and decomposed nukta");
  assert.equal(S.t("ऩ", "taml"), S.t("ऩ", "taml"), "ऩ either way");
});
test("digits: own digits in Bengali, Gurmukhi, Gujarati, Odia, Kannada; Western in Tamil, Telugu, Malayalam, IAST", () => {
  const d = "॥ १२३४५६७८९० ॥";
  assert.equal(S.t(d, "beng"), "॥ ১২৩৪৫৬৭৮৯০ ॥"); assert.equal(S.t(d, "guru"), "॥ ੧੨੩੪੫੬੭੮੯੦ ॥"); assert.equal(S.t(d, "gujr"), "॥ ૧૨૩૪૫૬૭૮૯૦ ॥");
  assert.equal(S.t(d, "orya"), "॥ ୧୨୩୪୫୬୭୮୯୦ ॥"); assert.equal(S.t(d, "knda"), "॥ ೧೨೩೪೫೬೭೮೯೦ ॥");
  for (const id of ["taml", "tamls", "telu", "mlym"]) assert.equal(S.t(d, id), "॥ 1234567890 ॥", id);
  assert.equal(S.t(d, "iast"), "|| 1234567890 ||");
});
test("Tamil superscripts sit after the whole letter, before ரு for ृ, after svara marks", () => {
  assert.equal(S.t("धृत", "tamls"), "த்⁴ருத"); assert.equal(S.t("भी॑", "tamls"), "பீ॑⁴"); assert.equal(S.t("द्ध", "tamls"), "த்³த⁴");
  assert.equal(S.t("गङ्गा शंकर संजय", "taml"), "கங்கா ஶங்கர ஸஞ்ஜய", "anusvara before a stop is the nasal of its row");
});

/* ---------- 4. every text on the site, every script ---------- */
for (const f of ["src/data.js", "src/texts.js", "src/veda.js", "src/veda-more.js", "src/manas.js", "src/stotra-more.js"]) { try { vm.runInContext(read(f), C); } catch (e) { /* optional file */ } }
const corpus = [];
for (const m of W.MANTRAS || []) corpus.push([m.sa, "sa", "mantra " + m.id]);
for (const t of W.TEXTS || []) for (const v of t.v) corpus.push([v.x, v.lang || t.lang || "sa", t.id]);
for (const ch of W.GITA_TEXT) for (const v of ch.v) { corpus.push([v.x, "sa", "gita " + ch.n]); if (v.sp) corpus.push([v.sp, "sa", "gita " + ch.n]); }
const BLOCK = { beng: 0x980, guru: 0xa00, gujr: 0xa80, orya: 0xb00, taml: 0xb80, tamls: 0xb80, telu: 0xc00, knda: 0xc80, mlym: 0xd00 };
const SHARED = /[\s।॥‌‍॒॑,.;:!?'"‘’“”()\-–—0-9|]/;
const EXTRA = { guru: "ऽ", taml: "ऽ", tamls: "ऽ²³⁴" };
test(`every site text (${corpus.length} verses and mantras) in every script uses only that script's letters`, () => {
  const bad = [];
  for (const id of Object.keys(BLOCK)) {
    const lo = BLOCK[id], hi = lo + 0x7f, extra = EXTRA[id] || "";
    for (const [x, lang, where] of corpus) {
      const out = S.t(x, id, lang);
      for (const chr of out) { const c = chr.codePointAt(0); if ((c >= lo && c <= hi) || SHARED.test(chr) || extra.includes(chr)) continue; bad.push(`${id} ${where}: ${chr} U+${c.toString(16)} in ${out.slice(0, 50)}`); break; }
    }
  }
  assert.equal(bad.length, 0, bad.slice(0, 5).join("\n"));
});
test("every site text in IAST is Latin only", () => {
  const bad = [];
  for (const [x, lang, where] of corpus) { const out = S.t(x, "iast", lang); const m = out.match(/[^\sA-Za-z0-9À-ɏḀ-ỿ̀-ͯ|'’,.;:!?()"‘“”\-–—]/); if (m) bad.push(`${where}: ${m[0]} U+${m[0].codePointAt(0).toString(16)} in ${out.slice(0, 60)}`); }
  assert.equal(bad.length, 0, bad.slice(0, 5).join("\n"));
});
test("Sundarkand (344 verses) in each script in well under 50 ms", () => {
  const sk = (W.TEXTS || []).find((t) => t.id === "sundarkand");
  assert.ok(sk, "Sundarkand is loaded"); assert.ok(sk.v.length >= 344, "344 verses");
  const times = {};
  for (const id of IDS) {
    S.t(sk.v[0].x, id, "hi");   // warm up
    const t0 = performance.now(); for (const v of sk.v) S.t(v.x, id, v.lang || sk.lang); times[id] = +(performance.now() - t0).toFixed(1);
    assert.ok(times[id] < 50, `${id}: ${times[id]} ms`);
  }
  console.log("      ms per script:", JSON.stringify(times));
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
