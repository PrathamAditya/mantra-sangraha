/* Mantra Sangraha: read every Sanskrit and Hindi text in your own script (window.Script).

   Script.t(text, to, lang) turns Devanagari into another script; `to` is one of the ids in Script.LIST, `lang` is "sa"
   (Sanskrit, default) or "hi" (Hindi and Awadhi; only IAST treats them differently: a Hindi word drops its final
   inherent a where Hindi speech does). Everything that is not Devanagari passes through unchanged, so HTML with plain
   tags (<br>) can be passed as it is.

   On a page it does three things (no build step, no third party, works offline):
   1. Every .vx (verse), .sa (mantra), .vref (refrain), .speaker and .sa-name is shown in the script stored in
      localStorage "script" ("deva" when unset). The Devanagari stays in data-dev, so the script can change again
      without a reload; the element's lang becomes e.g. "sa-Taml". New elements (Paath mode, the mala, search results,
      the home page) are picked up by a MutationObserver.
   2. "Roman (IAST)" keeps the Devanagari and shows IAST in the roman line (.rom) that follows a .vx or .sa, in place of
      the simplified roman, in English and Hindi mode (the visitor chose it).
   3. A "Script" (लिपि) picker is added to the reading bar, Paath mode, the /mantra/ list, the mala and the menu panel.

   Mappings are written for this site from the Unicode charts of each block, with the conventions below; outputs were
   checked against Aksharamukha and indic_transliteration (tools/script-test.mjs lists every case and every place where
   this file deliberately differs). No code from either project is used.
   Conventions:
   - Dandas (। ॥) are kept in every Indic script: Unicode encodes them once, in the Devanagari block, for all of them.
   - Digits: the script's own digits for Bengali, Gurmukhi, Gujarati, Odia and Kannada, where they are in everyday print
     use; Western digits for Tamil, Telugu and Malayalam, where the old digits have gone out of general use.
   - Vedic svara marks (U+0951 ॑, U+0952 ॒) are kept (the Noto fonts have them), except in Odia (its font has none);
     in IAST they become U+030D and U+0331 (the same marks over and under Latin letters).
   - Bengali: য় for य after a vowel, য at the start of a word and after a consonant; ৎ for त् except before
     त थ न म य र व; ब and व are both ব (Bengali has one letter).
   - Odia: ଯ at the start of a word, ୟ elsewhere (ya-phala is ୍ୟ); व is ବ, but ୱ after a consonant other than र (ସ୍ୱ, ଦ୍ୱ).
   - Gurmukhi: ऋ is ਰਿ and ृ is ੍ਰਿ (Punjabi spelling, ਕ੍ਰਿਸ਼ਨ); श and ष are both ਸ਼; anusvara and chandrabindu are tippi
     (ੰ) after a short vowel and bindi (ਂ) after a long one; a doubled consonant takes addak (ਉੱਤਮ, ਬੁੱਧ); ॐ is written
     ਓਂ (never ੴ, which is a different, Sikh, symbol); there is no Gurmukhi avagraha, so ऽ is kept.
   - Tamil: Grantha letters ஜ ஷ ஸ ஹ ஶ and க்ஷ; न is ந at the start of a word and before த, ன elsewhere (Tamil spelling);
     anusvara becomes the nasal of the following consonant's row (ங் ஞ் ண் ந் ம்), as Sanskrit is pronounced, since Tamil
     has no anusvara sign; visarga is ":"; ऋ is ரு. "Tamil (with superscript marks)" adds ² ³ ⁴ after the letter for the
     2nd, 3rd and 4th consonant of each row (க² = kha, க³ = ga, க⁴ = gha), as in many stotra books.
   - Malayalam: a final ण् न् र् ल् ळ्, and र् before a consonant other than य, are written as chillu letters
     (ൺ ൻ ർ ൽ ൾ), as Malayalam is printed today.
   - Nukta letters (क़ ज़ फ़ ड़ ...) keep the nukta in Bengali, Gurmukhi, Gujarati, Odia and Kannada (Gurmukhi has ੜ for ड़);
     Tamil, Telugu and Malayalam drop it (Tamil writes फ़ as ஃப).
   - Final म् stays म् (no change to anusvara) and nasal + consonant clusters stay as written: the text is transliterated
     letter for letter, not respelled. */
(function (G) {
  "use strict";
  if (G.Script && G.Script.t) return;

  /* ---------- the scripts ---------- */
  // id, name in English and Hindi, a sample in the script itself (shown next to the name; not for Roman), BCP 47 subtag
  const LIST = [
    { id: "deva", en: "Devanagari", hi: "देवनागरी", tag: "" },
    { id: "beng", en: "Bengali-Assamese", hi: "बांग्ला-असमिया", sample: "বাংলা", tag: "Beng" },
    { id: "guru", en: "Gurmukhi", hi: "गुरमुखी", sample: "ਗੁਰਮੁਖੀ", tag: "Guru" },
    { id: "gujr", en: "Gujarati", hi: "गुजराती", sample: "ગુજરાતી", tag: "Gujr" },
    { id: "orya", en: "Odia", hi: "ओड़िया", sample: "ଓଡ଼ିଆ", tag: "Orya" },
    { id: "taml", en: "Tamil", hi: "तमिल", sample: "தமிழ்", tag: "Taml" },
    { id: "tamls", en: "Tamil (with superscript marks)", hi: "तमिल (ऊपर लिखे अंकों सहित)", sample: "க² க³ க⁴", tag: "Taml" },
    { id: "telu", en: "Telugu", hi: "तेलुगु", sample: "తెలుగు", tag: "Telu" },
    { id: "knda", en: "Kannada", hi: "कन्नड़", sample: "ಕನ್ನಡ", tag: "Knda" },
    { id: "mlym", en: "Malayalam", hi: "मलयालम", sample: "മലയാളം", tag: "Mlym" },
    { id: "iast", en: "Roman (IAST)", hi: "रोमन (आईएएसटी)", tag: "Latn" }
  ];
  const BY = {}; LIST.forEach((s) => { BY[s.id] = s; });

  /* ---------- Devanagari ---------- */
  const VIRAMA = 0x94d, NUKTA = 0x93c, ANUSVARA = 0x902, CANDRA = 0x901, VISARGA = 0x903, AVAGRAHA = 0x93d, OM = 0x950;
  const UDATTA = 0x951, ANUDATTA = 0x952, ZWNJ = 0x200c, ZWJ = 0x200d, CVIRAMA = 0xa8f3;
  const isCons = (c) => c >= 0x915 && c <= 0x939;
  const isSign = (c) => (c >= 0x93e && c <= 0x94c) || c === 0x962 || c === 0x963;
  const isVowel = (c) => (c >= 0x905 && c <= 0x914) || c === 0x960 || c === 0x961;
  // precomposed nukta letters → base; न ऩ, र ऱ, ळ ऴ are kept as the atomic letters (other scripts have them)
  const PRE = { 0x958: 0x915, 0x959: 0x916, 0x95a: 0x917, 0x95b: 0x91c, 0x95c: 0x921, 0x95d: 0x922, 0x95e: 0x92b, 0x95f: 0x92f };
  const ATOMIC = { 0x928: 0x929, 0x930: 0x931, 0x933: 0x934 };
  const MARKS = new Set([ANUSVARA, CANDRA, VISARGA, AVAGRAHA, UDATTA, ANUDATTA, 0x953, 0x954, NUKTA, ZWNJ, ZWJ, CVIRAMA]);
  const isSvara = (c) => c === UDATTA || c === ANUDATTA || c === 0x953 || c === 0x954 || (c >= 0x1cd0 && c <= 0x1cff && c !== 0x1cf2 && c !== 0x1cf3);

  // A token: consonant {k:1, c, n (nukta), v (0 = inherent a, -1 = virama, else the vowel sign)}, vowel {k:2, c},
  // anything else {k:0, c}.
  function parse(s) {
    const out = [], L = s.length;
    for (let i = 0; i < L; i++) {
      let c = s.charCodeAt(i), n = false;
      if (PRE[c]) { c = PRE[c]; n = true; }
      if (isCons(c)) {
        if (s.charCodeAt(i + 1) === NUKTA) { i++; if (ATOMIC[c]) c = ATOMIC[c]; else n = true; }
        const x = s.charCodeAt(i + 1); let v = 0;
        if (x === VIRAMA) { v = -1; i++; } else if (isSign(x)) { v = x; i++; }
        out.push({ k: 1, c, n, v });
      } else if (isVowel(c)) out.push({ k: 2, c });
      else out.push({ k: 0, c });
    }
    return out;
  }
  const letterish = (t) => !!t && (t.k !== 0 || MARKS.has(t.c) || isSvara(t.c));
  const ch = String.fromCharCode;

  /* ---------- Indic scripts ---------- */
  // Positions that are the same in every block (offset from U+0900) map by offset; `no` lists Devanagari letters with
  // no counterpart at that offset, `map` gives what to write instead (and any other special case).
  const D = (s) => [...s].map((x) => x.charCodeAt(0));
  const ST = {
    beng: { base: 0x980, digits: true, nukta: true, svara: true, no: "ऍऎऑऒऩऱळऴवॅॆॉॊ",
      map: { "ऍ": "এ", "ऎ": "এ", "ऑ": "অ", "ऒ": "ও", "ऩ": "ন", "ऱ": "র", "ळ": "ল়", "ऴ": "ল়", "व": "ব", "ॅ": "ে", "ॆ": "ে", "ॉ": "", "ॊ": "ো", "ॐ": "ওঁ" } },
    guru: { base: 0xa00, digits: true, nukta: true, svara: true, no: "ऋऌऍऎऑऒॠॡऩऱळऴशषृॄॢॣॅॆॉॊ",
      map: { "ऋ": "ਰਿ", "ॠ": "ਰੀ", "ऌ": "ਲ੍ਰਿ", "ॡ": "ਲ੍ਰੀ", "ृ": "੍ਰਿ", "ॄ": "੍ਰੀ", "ॢ": "੍ਲ੍ਰਿ", "ॣ": "੍ਲ੍ਰੀ",
        "ऍ": "ਏ", "ऎ": "ਏ", "ऑ": "ਔ", "ऒ": "ਓ", "ॅ": "ੇ", "ॆ": "ੇ", "ॉ": "ੌ", "ॊ": "ੋ", "ऩ": "ਨ", "ऱ": "ਰ", "ळ": "ਲ਼", "ऴ": "ਲ਼",
        "श": "ਸ਼", "ष": "ਸ਼", "ॐ": "ਓਂ", "ऽ": "ऽ" },
      nmap: { "ड": "ੜ", "ढ": "ੜ੍ਹ" } },
    gujr: { base: 0xa80, digits: true, nukta: true, svara: true, no: "ऎऒऩऱऴॆॊ",
      map: { "ऎ": "એ", "ऒ": "ઓ", "ॆ": "ે", "ॊ": "ો", "ऩ": "ન", "ऱ": "ર", "ऴ": "ળ", "ॐ": "ૐ" } },
    orya: { base: 0xb00, digits: true, nukta: true, svara: false, no: "ऍऎऑऒऩऱऴॅॆॉॊ",
      map: { "ऍ": "ଏ", "ऎ": "ଏ", "ऑ": "ଅ", "ऒ": "ଓ", "ॅ": "େ", "ॆ": "େ", "ॉ": "", "ॊ": "ୋ", "ऩ": "ନ", "ऱ": "ର", "ऴ": "ଳ", "ॐ": "ଓଁ" },
      nmap: { "य": "ୟ" } },
    taml: { base: 0xb80, digits: false, nukta: false, svara: true, no: "खगघछझठडढथदधफबभऋॠऌॡृॄॢॣऍऑॅॉ",
      map: { "ख": "க", "ग": "க", "घ": "க", "छ": "ச", "झ": "ஜ", "ठ": "ட", "ड": "ட", "ढ": "ட", "थ": "த", "द": "த", "ध": "த", "फ": "ப", "ब": "ப", "भ": "ப",
        "ऋ": "ரு", "ॠ": "ரூ", "ऌ": "லு", "ॡ": "லூ", "ृ": "்ரு", "ॄ": "்ரூ", "ॢ": "்லு", "ॣ": "்லூ", "ऍ": "ஏ", "ऑ": "ஓ", "ॅ": "ே", "ॉ": "ோ",
        "ँ": "ம்", "ः": ":", "ऽ": "ऽ", "ॐ": "ௐ" },
      nmap: { "फ": "ஃப" } },
    telu: { base: 0xc00, digits: false, nukta: false, svara: true, no: "ऍऑऩॅॉ",
      map: { "ऍ": "ఏ", "ऑ": "ఓ", "ॅ": "ే", "ॉ": "ో", "ऩ": "న", "ॐ": "ఓం" } },
    knda: { base: 0xc80, digits: true, nukta: true, svara: true, no: "ऍऑऩऴॅॉ",
      map: { "ऍ": "ಏ", "ऑ": "ಓ", "ॅ": "ೇ", "ॉ": "ೋ", "ऩ": "ನ", "ऴ": "ೞ", "ॐ": "ಓಂ" } },
    mlym: { base: 0xd00, digits: false, nukta: false, svara: true, no: "ऍऑॅॉ",
      map: { "ऍ": "ഏ", "ऑ": "ഓ", "ॅ": "േ", "ॉ": "ോ", "ॐ": "ഓം" } }
  };
  ST.tamls = ST.taml;
  // the offsets that are parallel in all nine blocks
  const PAR = (c) => (c >= 0x901 && c <= 0x903) || (c >= 0x905 && c <= 0x939) || c === NUKTA || c === AVAGRAHA ||
    (c >= 0x93e && c <= 0x94d) || (c >= 0x960 && c <= 0x963) || (c >= 0x966 && c <= 0x96f);
  for (const k of Object.keys(ST)) {
    const S = ST[k]; if (S.T) continue;
    const T = {}, no = new Set(D(S.no));
    for (let c = 0x901; c <= 0x96f; c++) if (PAR(c) && !no.has(c)) T[c] = ch(c - 0x900 + S.base);
    if (!S.digits) for (let c = 0x966; c <= 0x96f; c++) T[c] = ch(c - 0x966 + 48);
    for (const [d, v] of Object.entries(S.map)) T[d.charCodeAt(0)] = v.normalize("NFC");
    S.T = T; S.V = ch(VIRAMA - 0x900 + S.base); S.N = ch(NUKTA - 0x900 + S.base);
    S.NM = {}; for (const [d, v] of Object.entries(S.nmap || {})) S.NM[d.charCodeAt(0)] = v;
  }
  // Tamil: superscript numbers for the 2nd, 3rd and 4th stop of each row (ज has its own letter ஜ; झ is ஜ²)
  const SUP = {}; [["खछठथफझ", "²"], ["गडदब", "³"], ["घढधभ", "⁴"]].forEach(([s, n]) => D(s).forEach((c) => { SUP[c] = n; }));
  // Tamil: the nasal of each row, for an anusvara before a consonant
  const TNASAL = (c) => (c >= 0x915 && c <= 0x919 ? "ங்" : c >= 0x91a && c <= 0x91e ? "ஞ்" : c >= 0x91f && c <= 0x923 ? "ண்" : c >= 0x924 && c <= 0x929 ? "ந்" : c >= 0x92a && c <= 0x92e ? "ம்" : "ம்");
  const DENTAL = new Set(D("तथदध"));
  // Bengali: त् joins these as a conjunct; before anything else it is ৎ
  const BTA = new Set(D("तथनमयरव"));
  // Gurmukhi: the unaspirated twin of each aspirated stop (addak doubles both त्त and त्थ)
  const UNASP = {}; ["खक", "घग", "छच", "झज", "ठट", "ढड", "थत", "धद", "फप", "भब"].forEach((p) => { UNASP[p.charCodeAt(0)] = p.charCodeAt(1); });
  const GSHORT = new Set(D("ि ु ू ृ".replace(/ /g, "")));
  const GSHORTV = new Set(D("अइउऊ"));
  // Malayalam chillu letters
  const CHILLU = { 0x923: "ൺ", 0x928: "ൻ", 0x930: "ർ", 0x932: "ൽ", 0x933: "ൾ" };

  function indic(tok, id) {
    const S = ST[id], T = S.T, sup = id === "tamls";
    let out = "";
    for (let i = 0; i < tok.length; i++) {
      const t = tok[i], p = tok[i - 1], nx = tok[i + 1];
      if (t.k === 1) {
        const c = t.c;
        let s;
        // the letter itself
        if (t.n && S.NM[c]) s = S.NM[c];
        else {
          s = T[c] || ch(c);
          if (id === "beng" && c === 0x92f) s = p && (p.k === 2 || (p.k === 1 && p.v !== -1) || p.c === AVAGRAHA) ? "য়" : "য";
          else if (id === "orya" && c === 0x92f) s = p && (p.k !== 0 || p.c === AVAGRAHA) ? "ୟ" : "ଯ";
          else if (id === "orya" && c === 0x935) s = p && p.k === 1 && p.v === -1 && p.c !== 0x930 ? "ୱ" : "ବ";
          else if ((id === "taml" || id === "tamls") && c === 0x928) s = !letterish(p) || (t.v === -1 && nx && nx.k === 1 && DENTAL.has(nx.c)) ? "ந" : "ன";
          if (t.n && S.nukta) s += S.N;
        }
        // what follows it: virama, a vowel sign, or the inherent a
        if (t.v === -1) {
          if (id === "beng" && c === 0x924 && !t.n && !(nx && ((nx.k === 1 && BTA.has(nx.c)) || nx.c === ZWJ))) { out += "ৎ"; if (nx && nx.c === ZWNJ) i++; continue; }
          if (id === "mlym" && CHILLU[c] && !t.n && ((!letterish(nx)) || (c === 0x930 && nx.k === 1 && nx.c !== 0x92f))) { out += CHILLU[c]; continue; }
          if (id === "guru" && nx && nx.k === 1 && !nx.n && letterish(p) && !(p.k === 1 && p.v === -1) && (nx.c === c || UNASP[nx.c] === c) && c !== 0x930 && c !== 0x939) { out += "ੱ"; continue; }
          s += S.V;
        } else if (t.v) {
          const vs = T[t.v] != null ? T[t.v] : ch(t.v);
          // Tamil ृ is written ்ரு: the superscript belongs to the consonant, before ரு (த்⁴ரு)
          if (sup && SUP[c] && vs.charAt(0) === "்") { out += s + "்" + SUP[c] + vs.slice(1); continue; }
          s += vs;
        }
        if (sup && SUP[c] && !(t.n && S.NM[c])) {   // ² ³ ⁴ after the whole letter, after any svara marks on it
          while (tok[i + 1] && tok[i + 1].k === 0 && isSvara(tok[i + 1].c)) { s += ch(tok[i + 1].c); i++; }
          s += SUP[c];
        }
        out += s;
      } else if (t.k === 2) out += T[t.c] || ch(t.c);
      else {
        const c = t.c;
        if (c === ANUSVARA || c === CVIRAMA || (c === CANDRA && id === "guru")) {
          if (id === "guru") out += (p && ((p.k === 1 && (p.v === 0 || GSHORT.has(p.v))) || (p.k === 2 && GSHORTV.has(p.c)))) ? "ੰ" : "ਂ";
          else if (id === "taml" || id === "tamls") out += nx && nx.k === 1 ? TNASAL(nx.c) : "ம்";
          else out += T[ANUSVARA];
        } else if (isSvara(c)) { if (S.svara) out += ch(c); }
        else if (c === OM || c === AVAGRAHA || c === VISARGA || c === CANDRA || (c >= 0x966 && c <= 0x96f)) out += T[c] != null ? T[c] : ch(c);
        else if (c === NUKTA) { if (S.nukta) out += S.N; }
        else if ((c === ZWNJ || c === ZWJ) && (id === "taml" || id === "tamls")) { /* Tamil never joins: drop */ }
        else out += ch(c);
      }
    }
    return out;
  }

  /* ---------- IAST ---------- */
  const IA = {};
  const ia = (s, v) => { const ks = D(s), vs = v.split(" "); ks.forEach((k, i) => { IA[k] = vs[i]; }); };
  ia("अआइईउऊऋॠऌॡएऐओऔऍऑऎऒ", "a ā i ī u ū ṛ ṝ ḷ ḹ e ai o au ê ô ĕ ŏ");
  ia("कखगघङचछजझञटठडढणतथदधनऩपफबभमयरऱलळऴवशषसह", "k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n ṉ p ph b bh m y r ṟ l ḻ ḻ v ś ṣ s h");
  const IS = {}; D("ािीुूृॄॢॣेैोौॅॉॆॊ").forEach((c, i) => { IS[c] = "ā i ī u ū ṛ ṝ ḷ ḹ e ai o au ê ô ĕ ŏ".split(" ")[i]; });
  const INK = { 0x915: "q", 0x916: "ḵh", 0x917: "ġ", 0x91c: "z", 0x921: "r̤", 0x922: "r̤h", 0x92b: "f", 0x92f: "ẏ" };
  const IO = { [ANUSVARA]: "ṃ", [CVIRAMA]: "ṃ", [CANDRA]: "m̐", [VISARGA]: "ḥ", [AVAGRAHA]: "'", [OM]: "oṃ", 0x964: "|", 0x965: "||", [UDATTA]: "̍", [ANUDATTA]: "̱", [ZWJ]: "", [ZWNJ]: "", [NUKTA]: "" };

  const KEEP_A = new Set(D("यरलवञ"));
  function iast(tok, lang) {
    const o = new Array(tok.length);
    for (let i = 0; i < tok.length; i++) {
      const t = tok[i];
      if (t.k === 1) o[i] = (t.n && INK[t.c] ? INK[t.c] : IA[t.c] || ch(t.c)) + (t.v === -1 ? "" : t.v ? (IS[t.v] || "") : "a");
      else if (t.k === 2) {
        let v = IA[t.c] || ch(t.c);
        const p = tok[i - 1];   // a + i / a + u written apart: aï, aü (else they would read as the diphthongs ai, au)
        if ((t.c === 0x907 || t.c === 0x909) && p && ((p.k === 1 && p.v === 0) || p.c === 0x905)) v = t.c === 0x907 ? "ï" : "ü";
        o[i] = v;
      } else {
        const c = t.c;
        o[i] = IO[c] != null ? IO[c] : c >= 0x966 && c <= 0x96f ? String(c - 0x966) : isSvara(c) ? "" : ch(c);
      }
    }
    if (lang === "hi") {
      // Hindi: drop the inherent a at the end of a word of two or more syllables (राम rām, अनन्त anant), but keep it
      // after a cluster ending in य र ल व or ज्ञ, which Hindi does not say without it (सत्य, मन्त्र, शुक्ल, विश्व, यज्ञ)
      for (let i = 0; i < tok.length; i++) {
        const t = tok[i];
        if (t.k !== 1 || t.v !== 0 || letterish(tok[i + 1])) continue;
        let syl = 0, j = i;
        while (j >= 0 && letterish(tok[j])) { if (tok[j].k === 2 || (tok[j].k === 1 && tok[j].v !== -1)) syl++; j--; }
        const p = tok[i - 1];
        if (syl > 1 && !(p && p.k === 1 && p.v === -1 && KEEP_A.has(t.c))) o[i] = o[i].slice(0, -1);
      }
    }
    return o.join("");
  }

  /* ---------- public: text ---------- */
  const DEVA_RE = /[ऀ-ॿꣳ]/;
  function t(text, to, lang) {
    text = String(text == null ? "" : text);
    if (!to || to === "deva" || !BY[to] || !DEVA_RE.test(text)) return text;
    // keep tags as they are (attribute values may hold Devanagari)
    if (text.indexOf("<") >= 0) return text.split(/(<[^>]*>)/).map((p, i) => (i % 2 ? p : t(p, to, lang))).join("");
    const tok = parse(text.normalize("NFC"));
    return to === "iast" ? iast(tok, lang === "hi" ? "hi" : "sa") : indic(tok, to);
  }

  const api = { t, LIST, BY, parse };
  G.Script = api;
  if (typeof document === "undefined") return;

  /* ================= the page ================= */
  const doc = document, root = doc.documentElement;
  const SEL = ".vx, .sa, .vref, .speaker, .sa-name";
  const KEY = "script";
  const get = () => { let v = null; try { v = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ } return BY[v] ? v : "deva"; };
  let cur = get();
  const uiLang = () => (root.getAttribute("data-lang") === "hi" ? "hi" : "en");

  // one element: the Devanagari is kept in data-dev (and its lang in data-dev-lang), so it can be shown again
  const WROTE = new WeakMap();   // element → the HTML this file last put in it (to tell its own writes from the page's)
  function render(el) {
    if (el.closest("[data-sc-skip]")) return;
    const main = cur === "deva" || cur === "iast" ? "" : cur;
    let src = el.getAttribute("data-dev");
    if (src === null) {
      if (!main) return;   // never touched and nothing to do
      src = el.innerHTML; el.setAttribute("data-dev", src); el.setAttribute("data-dev-lang", el.getAttribute("lang") || "sa");
    } else if (WROTE.has(el) && WROTE.get(el) !== el.innerHTML) {
      // the page put new text in (the mala changes its mantra this way): that is the new Devanagari
      src = el.innerHTML; el.setAttribute("data-dev", src); el.removeAttribute("data-sc");
    }
    const lang = el.getAttribute("data-dev-lang") || "sa";
    const have = el.getAttribute("data-sc") || "";
    if (have !== main) {
      if (main) { el.innerHTML = t(src, main, lang); el.setAttribute("lang", lang + "-" + BY[main].tag); el.setAttribute("data-sc", main); }
      else { el.innerHTML = src; el.setAttribute("lang", lang); el.removeAttribute("data-sc"); }
    }
    WROTE.set(el, el.innerHTML);
  }
  // the roman line after a .vx or .sa: IAST when chosen, else what the page wrote
  function partner(r) {
    let p = r.previousElementSibling;
    while (p && !p.matches(".vx, .sa") && (p.matches(".vmark") || p.tagName === "BUTTON")) p = p.previousElementSibling;
    return p && p.matches(".vx, .sa") ? p : null;
  }
  function renderRom(r) {
    if (r.closest("[data-sc-skip]")) return;
    let orig = r.getAttribute("data-rom");
    if (orig !== null && WROTE.has(r) && WROTE.get(r) !== r.innerHTML) { orig = null; r.removeAttribute("data-rom"); r.removeAttribute("data-sc"); }
    const p = cur === "iast" ? partner(r) : null;
    if (p) {
      const src = p.getAttribute("data-dev") !== null ? p.getAttribute("data-dev") : p.innerHTML;
      const lang = p.getAttribute("data-dev-lang") || p.getAttribute("lang") || "sa";
      if (orig === null) r.setAttribute("data-rom", r.innerHTML);
      const html = t(src, "iast", lang.slice(0, 2));
      if (r.innerHTML !== html) r.innerHTML = html;
      r.setAttribute("lang", lang.slice(0, 2) + "-Latn"); r.classList.add("sc-r");
    } else if (orig !== null) {
      r.innerHTML = orig; r.removeAttribute("data-rom"); r.removeAttribute("lang"); r.classList.remove("sc-r");
    } else return;
    WROTE.set(r, r.innerHTML);
  }

  let obs = null;
  const pause = () => { if (obs) { obs.takeRecords(); obs.disconnect(); } };
  const resume = () => { if (obs) obs.observe(doc.body, { childList: true, subtree: true }); };
  // Long pages (Sundarkand has 344 verses): what is on screen first, the rest in slices between frames
  let job = 0;
  function applyAll() {
    const my = ++job, els = [...doc.querySelectorAll(SEL)], roms = [...doc.querySelectorAll(".rom")];
    const vh = innerHeight || 800, near = [], later = [];
    if (els.length > 120) {
      for (const el of els) { const r = el.getBoundingClientRect(); (r.bottom > -vh && r.top < 2 * vh ? near : later).push(el); }
    } else near.push(...els);
    pause();
    near.forEach(render); if (!later.length) roms.forEach(renderRom);
    resume();
    root.removeAttribute("data-script-pending");   // set before first paint by INIT, if build.mjs does (see script.css)
    if (!later.length) return;
    let k = 0;
    const step = () => {
      if (my !== job) return;
      const end = performance.now() + 12;
      pause();
      while (k < later.length && performance.now() < end) render(later[k++]);
      if (k >= later.length) roms.forEach(renderRom);
      resume();
      if (k < later.length) setTimeout(step, 0);
    };
    setTimeout(step, 0);
  }

  // new or changed nodes: Paath mode, the mala, search results, the home page
  function onMut(recs) {
    const els = new Set(), roms = new Set(), hosts = new Set();
    for (const r of recs) {
      const tg = r.target;
      if (tg.nodeType === 1) {
        if (tg.matches(SEL)) els.add(tg); else if (tg.matches(".rom")) roms.add(tg);
        else { const up = tg.closest(SEL); if (up) els.add(up); }
      }
      for (const n of r.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.matches(SEL)) els.add(n); else if (n.matches(".rom")) roms.add(n);
        n.querySelectorAll(SEL).forEach((e) => els.add(e)); n.querySelectorAll(".rom").forEach((e) => roms.add(e));
        hosts.add(n);
      }
    }
    if (!els.size && !roms.size && !hosts.size) return;
    pause();
    els.forEach(render); roms.forEach((r) => renderRom(r));
    els.forEach((e) => { const nx = e.nextElementSibling; if (nx && nx.matches(".rom")) renderRom(nx); });
    hosts.forEach(mountIn);
    resume();
  }

  /* ---------- the picker ---------- */
  const LBL = { en: "Script", hi: "लिपि" };
  const optText = (s, l) => (l === "hi" ? s.hi : s.en) + (s.sample ? " · " + s.sample : "");
  function picker(kind) {
    const lab = doc.createElement("label");
    lab.className = "sc-pick sc-" + kind;
    const sp = doc.createElement("span"); sp.className = "sc-l"; sp.textContent = LBL[uiLang()];
    const sel = doc.createElement("select"); sel.setAttribute("data-script-pick", "");
    for (const s of LIST) {
      const o = doc.createElement("option"); o.value = s.id;
      o.setAttribute("data-en", optText(s, "en")); o.setAttribute("data-hi", optText(s, "hi"));
      o.textContent = optText(s, uiLang());
      sel.appendChild(o);
    }
    sel.value = cur;
    sel.addEventListener("change", () => set(sel.value));
    lab.append(sp, sel);
    return lab;
  }
  function relabel() {
    const l = uiLang();
    doc.querySelectorAll(".sc-pick .sc-l").forEach((s) => { s.textContent = LBL[l]; });
    doc.querySelectorAll("[data-script-pick] option").forEach((o) => { o.textContent = o.getAttribute("data-" + l); });
  }
  // where pickers go: the reading bar, Paath mode, the mantra list, the mala, the menu panel
  function mountIn(host) {
    if (!host || host.nodeType !== 1) return;
    const spot = (sel) => (host.matches(sel) ? [host] : [...host.querySelectorAll(sel)]);
    // reading bar: right after "Paath mode", so it is in view on a phone too (the bar scrolls sideways there)
    spot(".rtools").forEach((bar) => { if (!bar.querySelector(".sc-pick")) { const more = bar.querySelector(".rt-more"); if (more) { more.insertBefore(picker("bar"), more.firstChild); return; } const pm = bar.querySelector(".pm-open"); if (pm && pm.parentNode) pm.parentNode.insertBefore(picker("bar"), pm.nextSibling); else bar.insertBefore(picker("bar"), bar.firstChild); } });
    spot("dialog.paath .pm-top > span:not(.pm-title)").forEach((s) => { if (!s.querySelector(".sc-pick")) s.insertBefore(picker("pm"), s.firstChild); });
    // the mantra list: one more row under the God and Purpose filters
    spot(".filters").forEach((f) => {
      if (f.querySelector(".sc-pick") || !f.parentElement.querySelector(".mcard")) return;
      const row = doc.createElement("div"); row.className = "row sc-row"; const pk = picker("list");
      pk.querySelector(".sc-l").classList.add("lbl"); row.appendChild(pk); f.appendChild(row);
    });
    spot(".ml-mmore").forEach((m) => { if (!m.querySelector(".sc-pick")) m.appendChild(picker("mala")); });
    spot("#menu .menu-foot").forEach((m) => { if (!m.querySelector(".sc-pick")) m.appendChild(picker("menu")); });
  }

  function set(id) {
    if (!BY[id]) id = "deva";
    try { if (id === "deva") localStorage.removeItem(KEY); else localStorage.setItem(KEY, id); } catch (e) { /* storage blocked */ }
    cur = id; root.setAttribute("data-script", id);
    doc.querySelectorAll("[data-script-pick]").forEach((s) => { s.value = id; });
    if (id === "iast" && root.classList.contains("noroman")) {
      // IAST lives in the roman line: show it
      root.classList.remove("noroman");
      try { localStorage.setItem("roman", "1"); } catch (e) { /* storage blocked */ }
      doc.querySelectorAll("[data-roman]").forEach((c) => { c.checked = true; });
    }
    applyAll();
    doc.dispatchEvent(new CustomEvent("scriptchange", { detail: { script: id } }));
  }
  api.get = () => cur;
  api.set = set;
  api.apply = applyAll;
  api.picker = picker;

  function start() {
    root.setAttribute("data-script", cur);
    mountIn(doc.body);
    if (cur !== "deva") applyAll(); else root.removeAttribute("data-script-pending");
    if ("MutationObserver" in G) { obs = new MutationObserver(onMut); resume(); }
    doc.addEventListener("langchange", relabel);
    // another tab changed the script
    G.addEventListener("storage", (e) => { if (e.key === KEY && get() !== cur) { cur = get(); set(cur); } });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();
})(typeof window !== "undefined" ? window : globalThis);
