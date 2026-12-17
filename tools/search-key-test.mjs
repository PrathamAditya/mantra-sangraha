// Tests for assets/search-key.js (SearchKey): Devanagari, IAST and plain roman to SLP1, and the fold key.
// No dependencies. Usage: node tools/search-key-test.mjs
// Positive groups: every member must share one fold key. Negative pairs: the fold keys must differ.
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
const SK = require("../assets/search-key.js");

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log(`PASS ${name}`); }
  catch (e) { failed++; console.log(`FAIL ${name}\n     ${String(e.message).split("\n").slice(0, 6).join("\n     ")}`); }
}

/* ---------- transliteration: exact SLP1 ---------- */
const DEV = {
  "कृष्ण": "kfzRa",
  "श्री": "SrI",
  "क्ष": "kza",
  "ज्ञान": "jYAna",
  "संस्कृतम्": "saMskftam",
  "रामः": "rAmaH",
  "हिन्दी": "hindI",
  "सोऽहम्": "soham",
  "ॐ": "oM",
  "क़लम": "kalama",
  "ज़रा": "jarA",
  "कॉफ़ी": "koPI",
  "राम॥": "rAma"
};
test(`devToSlp1: ${Object.keys(DEV).length} cases (clusters, matras, virama, anusvara, visarga, nukta, avagraha, danda)`, () => {
  for (const [deva, want] of Object.entries(DEV)) assert.equal(SK.devToSlp1(deva), want, `${deva} -> ${SK.devToSlp1(deva)}, want ${want}`);
});

const IAST = {
  "kṛṣṇa": "kfzRa",
  "śiva": "Siva",
  "śrī": "SrI",
  "gāyatrī": "gAyatrI",
  "saṃskṛtam": "saMskftam",
  "jñāna": "jYAna",
  "viṣṇu": "vizRu",
  "namaḥ": "namaH",
  "kṣetra": "kzetra"
};
test(`romanToSlp1: ${Object.keys(IAST).length} IAST/ISO cases (diacritics, ṃ ḥ ṅ ñ ṭ ḍ ṇ ś ṣ)`, () => {
  for (const [roman, want] of Object.entries(IAST)) assert.equal(SK.romanToSlp1(roman), want, `${roman} -> ${SK.romanToSlp1(roman)}, want ${want}`);
});

const PLAIN = {
  "shiva": "Siva",
  "siva": "siva",
  "chandra": "candra",
  "chhaya": "Caya",
  "khaga": "Kaga",
  "thakur": "Takur",
  "dharma": "Darma",
  "phala": "Pala",
  "bhakti": "Bakti",
  "aa": "A",
  "ee": "I",
  "oo": "U",
  "ai": "E",
  "au": "O",
  "x": "kz",
  "w": "v",
  "gyan": "jYan"
};
test(`romanToSlp1: ${Object.keys(PLAIN).length} plain-roman cases (sh/s, ch/chh, aspirates, long vowels, x, w, gy)`, () => {
  for (const [roman, want] of Object.entries(PLAIN)) assert.equal(SK.romanToSlp1(roman), want, `${roman} -> ${SK.romanToSlp1(roman)}, want ${want}`);
});

/* ---------- fold: positive groups (Devanagari, IAST, plain roman, Hindi spellings) ---------- */
const POSITIVE = [
  ["shiva", "siva", "शिव", "śiva", "shiv", "Shiva", "Śiva"],
  ["krishna", "krsna", "krshna", "kṛṣṇa", "कृष्ण", "Krishna"],
  ["gayatri", "gāyatrī", "गायत्री", "Gayatri"],
  ["kurukshetre", "kurushetre", "कुरुक्षेत्रे"],
  ["rama", "rāma", "राम", "Ram", "Rama"],
  ["om", "auṃ", "oṃ", "ॐ", "Om", "Aum"],
  ["hanuman", "hanumān", "हनुमान", "Hanuman"],
  ["vishnu", "viṣṇu", "विष्णु", "Vishnu", "bishnu"],
  ["ganesh", "ganesha", "गणेश", "Ganesh"],
  ["chandra", "candra", "चन्द्र", "Chandra"],
  ["mangal", "मंगल", "Mangal"],
  ["samskritam", "saṃskṛtam", "संस्कृतम्", "samskrtam"],
  ["namah", "namaḥ", "नमः"],
  ["zara", "jara", "ज़रा"]
];
for (const group of POSITIVE) {
  test(`fold: ${group.join(" = ")}`, () => {
    const want = SK.fold(group[0]);
    for (const form of group) assert.equal(SK.fold(form), want, `${form} -> ${SK.fold(form)}, want ${want}`);
  });
}

/* ---------- fold: negative pairs, clearly different words must stay apart ---------- */
const NEGATIVE = [
  ["rama", "kama"],
  ["shiva", "jiva"],
  ["nadi", "nada"],
  ["hari", "ari"],
  ["rama", "rana"],
  ["deva", "devi"],
  ["om", "um"],
  ["chandra", "chand"],
  ["krishna", "krish"],
  ["ganesh", "gana"]
];
for (const [a, b] of NEGATIVE) {
  test(`fold: ${a} != ${b}`, () => assert.notEqual(SK.fold(a), SK.fold(b), `${a} and ${b} both -> ${SK.fold(a)}`));
}

/* ---------- tokens and keys ---------- */
test("tokens: a mixed query splits into exact and fold keys", () => {
  const ts = SK.tokens("shiva मंत्र 108");
  assert.deepEqual(ts.map((t) => t.exact), ["Siva", "maMtra", "108"]);
  assert.deepEqual(ts.map((t) => t.fold), ["sib", "mantr", "108"]);
});
test("keys: one string gives {exact, fold}", () => {
  assert.deepEqual(SK.keys("śiva"), { exact: "Siva", fold: "sib" });
});
test("keys: a two-word mixed string keeps the words apart", () => {
  const k = SK.keys("gāyatrī मन्त्र");
  assert.equal(k.exact, "gAyatrI mantra");
  assert.equal(k.fold, "gayatri mantr");
});

/* ---------- synonyms: same-deity / same-text name groups (assets/search-synonyms.js) ---------- */
const SY = require("../assets/search-synonyms.js");
test("synonyms: shiv, mahadev, rudra and शिव share one group", () => {
  const want = SK.fold("mahadev");
  for (const form of ["shiv", "shiva", "शिव", "mahadev", "rudra"]) assert.ok(SY.variants(SK.fold(form)).includes(want), `${form} does not reach ${want}`);
});
test("synonyms: gita reaches bhagavadgita and geeta", () => {
  const v = SY.variants(SK.fold("gita"));
  for (const form of ["bhagavadgita", "geeta", "गीता"]) assert.ok(v.includes(SK.fold(form)), `gita does not reach ${form}`);
});
test("synonyms: mangal reaches manglik and angarak", () => {
  const v = SY.variants(SK.fold("mangal"));
  for (const form of ["manglik", "angarak", "मंगल"]) assert.ok(v.includes(SK.fold(form)), `mangal does not reach ${form}`);
});
test("synonyms: a word outside every group is only itself", () => {
  assert.deepEqual(SY.variants(SK.fold("quantum")), [SK.fold("quantum")]);
});
test("synonyms: groups do not overlap (hanuman does not reach shiv)", () => {
  assert.ok(!SY.variants(SK.fold("hanuman")).includes(SK.fold("shiv")));
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
