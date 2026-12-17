/* SearchKey: one dependency-free key for Sanskrit search written in Devanagari, IAST or plain roman.

   SearchKey.devToSlp1(text)    Devanagari -> SLP1. Consonant clusters are joined by the virama (क् + ष = kza);
                                anusvara/candrabindu = M, visarga = H, avagraha and danda are dropped, nukta
                                forms fold to their base letter (क़ = क), Devanagari digits become ASCII.
                                Anything outside the Devanagari blocks passes through unchanged.
   SearchKey.romanToSlp1(text)  IAST/ISO 15919 (ā ī ū ṛ ṝ ḷ ḹ ṃ ḥ ṅ ñ ṭ ḍ ṇ ś ṣ), roman with diacritics and
                                plain roman -> SLP1. Case is ignored in the input. Longer sequences win, so ṭh
                                is W before ṭ is w, and chh is C before ch is c.
   SearchKey.toSlp1(text)       Splits a mixed string into Devanagari runs and other runs and converts each with
                                the right function above.
   SearchKey.foldSlp1(slp1)     The lenient key from an SLP1 string (one token). Rules are below.
   SearchKey.fold(text)         toSlp1 + foldSlp1, token by token, joined by single spaces.
   SearchKey.tokens(text)       The tokens of a mixed query: [{raw, exact, fold}], exact = SLP1, fold = foldSlp1.
   SearchKey.keys(text)         {exact, fold} for one string: the per-token keys joined by spaces.

   SLP1 (Sanskrit Library Phonetic Basic) is the lossless, case-sensitive ASCII scheme of the Sanskrit Library
   (sanskritlibrary.org), also described by the Cologne Digital Sanskrit Dictionaries (sanskrit-lexicon.uni-
   koeln.de). It is used here only as the intermediate key, never shown to a visitor: a A = अ आ, i I = इ ई,
   k K = क ख, w q = ट ड, N Y R = ङ ञ ण, S z s = श ष स, M H = ं ः.

   Transliteration choices (one roman input has one reading, there is no mode switch):
   - sh = S (श), s = s (स), ṣ = z (ष); the fold key makes all three s.
   - ch = c (च), chh = C (छ), as in common Indian spelling (ARCHITECTURE_SEARCH.md section 4). A strict IAST
     writer who means छ should write chh here or use Devanagari.
   - th = T (थ), ph = P (फ), bh = B (भ), kh = K, gh = G, jh = J, dh = D: aspirates, not English digraphs.
   - aa = A, ii/ee = I, uu/oo = U, ai = E, au/ou = O.
   - x = kz (क्ष), w = v (व), f = P (फ़, Hindi f), z = j (ज़, nukta folds to ज), q = k.
   - ri stays r + i: a blind ri -> ṛ would turn priya into pṛya and hari into hṛ. The fold key maps vocalic ṛ (f)
     to ri, so krishna still meets kṛṣṇa; write ṛ, or Devanagari, for an exact vocalic ṛ.
   - a final -a is kept in the exact key (SLP1 is faithful); the fold key drops it, because Hindi writes राम but
     says rām and English writers leave the schwa off (shiv, ram).

   Fold rules (SLP1 in, one token, lowercase-ish key out):
   - long vowels and diphthongs -> short: A a, I i, U u, E e, O o.
   - aspirates -> base: K k, G g, C c, J j, T t, D d, P p, B b; retroflex -> dental: w t, q d.
   - sibilants -> s: S s, z s; nasal consonants -> n: N Y R n; visarga H -> h.
   - anusvara M -> m, but n before a velar, palatal, retroflex or dental stop (मंगल = mangal, मंत्र = mantra),
     so ॐ/om stays om.
   - vocalic ṛ f -> ri, and r between two consonants -> ri (krsna = krishna = kṛṣṇa).
   - v -> b; ks -> s (kurukshetre = kurushetre, lakshmi = laxmi); doubled letters collapse.
   - a final a is dropped unless nothing would remain (shiva = shiv, rama = ram).
   - h, m and n stay distinct (hari != ari, rama != rana), so the fold key still tells different words apart.
*/

(function (root, factory) {
  if (typeof module === "object" && module && module.exports) module.exports = factory();
  else root.SearchKey = factory();
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* ------------------------------------------------------------------ Devanagari -> SLP1 */

  var DEV_VOWEL = {
    "अ": "a", "आ": "A", "इ": "i", "ई": "I", "उ": "u", "ऊ": "U", "ऋ": "f", "ॠ": "F", "ऌ": "x", "ॡ": "X",
    "ए": "e", "ऐ": "E", "ओ": "o", "औ": "O",
    "ऍ": "e", "ऎ": "e", "ऑ": "o", "ऒ": "o", "ॲ": "o", "ॳ": "a", "ॴ": "a", "ॵ": "o", "ॶ": "u", "ॷ": "u"
  };
  var DEV_MATRA = {
    "ा": "A", "ि": "i", "ी": "I", "ु": "u", "ू": "U", "ृ": "f", "ॄ": "F", "ॢ": "x", "ॣ": "X",
    "े": "e", "ै": "E", "ो": "o", "ौ": "O",
    "ॅ": "e", "ॉ": "o", "ॆ": "e", "ॊ": "o"
  };
  var DEV_CONS = {
    "क": "k", "ख": "K", "ग": "g", "घ": "G", "ङ": "N",
    "च": "c", "छ": "C", "ज": "j", "झ": "J", "ञ": "Y",
    "ट": "w", "ठ": "W", "ड": "q", "ढ": "Q", "ण": "R",
    "त": "t", "थ": "T", "द": "d", "ध": "D", "न": "n",
    "प": "p", "फ": "P", "ब": "b", "भ": "B", "म": "m",
    "य": "y", "र": "r", "ल": "l", "व": "v",
    "श": "S", "ष": "z", "स": "s", "ह": "h", "ळ": "l", "ऴ": "l"
  };
  // precomposed nukta letters (क़ ख़ ग़ ज़ ड़ ढ़ फ़ य़) fold to the base letter, like the nukta sign itself
  var DEV_NUKTA = {
    "क़": "क", "ख़": "ख", "ग़": "ग", "ज़": "ज", "ड़": "ड", "ढ़": "ढ", "फ़": "फ", "य़": "य"
  };

  function isDeva(ch) {
    var c = ch.charCodeAt(0);
    return (c >= 0x0900 && c <= 0x097F) || (c >= 0x1CD0 && c <= 0x1CFF) || (c >= 0xA8E0 && c <= 0xA8FF);
  }

  function devToSlp1(text) {
    var s = String(text).replace(/[\u200c\u200d]/g, "").replace(/\u093c/g, "")
      .replace(/[\u0958-\u095f]/g, function (ch) { return DEV_NUKTA[ch] || ch; });
    var out = "", pending = false, i, ch, c;
    function flush() { if (pending) { out += "a"; pending = false; } }
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      c = ch.charCodeAt(0);
      if (DEV_CONS[ch] !== undefined) { flush(); out += DEV_CONS[ch]; pending = true; }
      else if (ch === "\u094d") { pending = false; }                       // virama: no inherent a
      else if (DEV_MATRA[ch] !== undefined) { pending = false; out += DEV_MATRA[ch]; }
      else if (DEV_VOWEL[ch] !== undefined) { flush(); out += DEV_VOWEL[ch]; }
      else if (ch === "\u0901" || ch === "\u0902") { flush(); out += "M"; } // candrabindu, anusvara
      else if (ch === "\u0903") { flush(); out += "H"; }                    // visarga
      else if (ch === "\u093d") { flush(); }                                // avagraha: no sound
      else if (ch === "\u0950") { flush(); out += "oM"; }                   // ॐ
      else if (ch === "\u0964" || ch === "\u0965") { flush(); }             // danda: ignored
      else if (c >= 0x0966 && c <= 0x096F) { flush(); out += String.fromCharCode(48 + c - 0x0966); }
      else if (isDeva(ch)) { /* an unhandled mark or Vedic accent: dropped */ }
      else { flush(); out += ch; }
    }
    flush();
    return out;
  }

  /* ------------------------------------------------------------------ roman/IAST -> SLP1 */

  var ROMAN_MAP = {
    // three letters
    "chh": "C",
    // two letters and two-code-unit diacritics
    "r\u0325": "f", "l\u0325": "x", "m\u0310": "M",
    "aa": "A", "ii": "I", "ee": "I", "uu": "U", "oo": "U", "ai": "E", "au": "O", "ou": "O", "ei": "E",
    "sh": "S", "ss": "s", "ch": "c", "kh": "K", "gh": "G", "jh": "J",
    "th": "T", "dh": "D", "ph": "P", "bh": "B", "rh": "q",
    // IAST / ISO 15919
    "ā": "A", "ī": "I", "ū": "U", "ṛ": "f", "ṝ": "F", "ḷ": "x", "ḹ": "X",
    "ṃ": "M", "ṁ": "M", "ḥ": "H", "ṅ": "N", "ñ": "Y", "ṭ": "w", "ḍ": "q", "ṇ": "R",
    "ś": "S", "ṣ": "z", "ḻ": "l", "ï": "i", "ü": "u",
    // single letters
    "a": "a", "b": "b", "c": "c", "d": "d", "e": "e", "f": "P", "g": "g", "h": "h", "i": "i",
    "j": "j", "k": "k", "l": "l", "m": "m", "n": "n", "o": "o", "p": "p", "q": "k", "r": "r",
    "s": "s", "t": "t", "u": "u", "v": "v", "w": "v", "x": "kz", "y": "y", "z": "j"
  };
  var ROMAN_KEYS = (function () {
    var ks = [], k;
    for (k in ROMAN_MAP) if (Object.prototype.hasOwnProperty.call(ROMAN_MAP, k)) ks.push(k);
    ks.sort(function (a, b) { return b.length - a.length; });
    return ks;
  }());

  function romanToSlp1(text) {
    var s = String(text);
    if (s.normalize) s = s.normalize("NFC");
    s = s.replace(/[\u200c\u200d]/g, "").toLowerCase();
    var out = "", i = 0, wordStart = true, k, key, ch, matched;
    while (i < s.length) {
      // gy at the start of a word is ज्ञ (gyan), the one documented exception (ARCHITECTURE_SEARCH.md 4)
      if (wordStart && s.substr(i, 2) === "gy") { out += "jY"; i += 2; wordStart = false; continue; }
      matched = false;
      for (k = 0; k < ROMAN_KEYS.length; k++) {
        key = ROMAN_KEYS[k];
        if (s.substr(i, key.length) === key) {
          out += ROMAN_MAP[key]; i += key.length; wordStart = false; matched = true; break;
        }
      }
      if (!matched) {
        ch = s.charAt(i); out += ch; i++;
        wordStart = !/[a-z0-9]/.test(ch);
      }
    }
    return out;
  }

  function toSlp1(text) {
    var s = String(text).replace(/[\u200c\u200d]/g, ""), out = "", run = "", runDeva = null, i, ch, isD;
    function flush() {
      if (!run) return;
      out += runDeva ? devToSlp1(run) : romanToSlp1(run);
      run = "";
    }
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      isD = isDeva(ch);
      if (runDeva === null) { runDeva = isD; run = ch; }
      else if (isD === runDeva) run += ch;
      else { flush(); runDeva = isD; run = ch; }
    }
    flush();
    return out;
  }

  /* ------------------------------------------------------------------ the fold key */

  var FOLD_ONE = {
    "A": "a", "I": "i", "U": "u", "E": "e", "O": "o",
    "K": "k", "G": "g", "C": "c", "J": "j", "T": "t", "D": "d", "P": "p", "B": "b",
    "W": "t", "Q": "d", "N": "n", "Y": "n", "R": "n",
    "S": "s", "z": "s", "H": "h",
    "w": "t", "q": "d", "v": "b", "f": "ri", "F": "ri", "x": "l", "X": "l"
  };
  var FOLD_CONS = /[bcdfghjklmnpqrstvy]/;

  function foldSlp1(slp1) {
    var s = String(slp1), out = "", res = "", i, ch, nx, prev, next;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      if (ch === "M") {
        // anusvara: m at the end (om), but the homorganic nasal before a stop (मंगल = mangal, मंत्र = mantra)
        nx = s.charAt(i + 1);
        out += nx && "kKgGcCjJwWqQtTdD".indexOf(nx) >= 0 ? "n" : "m";
      } else out += FOLD_ONE[ch] !== undefined ? FOLD_ONE[ch] : ch;
    }
    // r between two consonants is the vocalic r of krsna / grha / srsthi
    for (i = 0; i < out.length; i++) {
      ch = out.charAt(i);
      res += ch;
      if (ch === "r") {
        prev = i > 0 ? out.charAt(i - 1) : "";
        next = i + 1 < out.length ? out.charAt(i + 1) : "";
        if (FOLD_CONS.test(prev) && FOLD_CONS.test(next)) res += "i";
      }
    }
    out = res.replace(/ks/g, "s").replace(/(.)\1+/g, "$1");
    if (out.length > 1 && out.charAt(out.length - 1) === "a") out = out.slice(0, -1);
    return out;
  }

  /* ------------------------------------------------------------------ tokens and keys */

  function splitTokens(text) {
    return String(text).split(/[\s,.;:!?'"“”‘’()\[\]{}\-–—_|\/\\\u0964\u0965]+/).filter(function (t) { return t; });
  }

  function tokens(text) {
    var parts = splitTokens(text), out = [], i, exact;
    for (i = 0; i < parts.length; i++) {
      exact = toSlp1(parts[i]);
      out.push({ raw: parts[i], exact: exact, fold: foldSlp1(exact) });
    }
    return out;
  }

  function keys(text) {
    var ts = tokens(text), ex = [], fo = [], i;
    for (i = 0; i < ts.length; i++) { ex.push(ts[i].exact); fo.push(ts[i].fold); }
    return { exact: ex.join(" "), fold: fo.join(" ") };
  }

  function fold(text) { return keys(text).fold; }

  return {
    devToSlp1: devToSlp1,
    romanToSlp1: romanToSlp1,
    toSlp1: toSlp1,
    foldSlp1: foldSlp1,
    fold: fold,
    tokens: tokens,
    keys: keys
  };
}));
