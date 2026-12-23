/* SearchSynonyms: a small map of name groups, one group per deity or per text.

   Why: a visitor who types "mangal dosha" should also find a page that says "Manglik", and
   "shiv" should find "Mahadev". The fold key (SearchKey) already unites spellings of one word
   (shiva / Siva / शिव); this map unites different NAMES of the same deity or text.

   Rule (kept in sync with assets/app.js and tools/search-eval.mjs):
   - A group is used ONLY in the fold comparison, never in the exact one.
   - It is used only after the token itself matched nothing exact (the exact key is always
     tried first, then the token's own fold key, then the other fold keys of its group).
   - Groups hold names of the same deity or the same text only. A broader group (devi,
     shri) would match half the site and lower precision, so it is not here.

   Entries are written in plain roman and folded with SearchKey at load time, so the map is
   script-neutral: शिव, shiv, Siva all fold to one key and share one group.

   Loaded on /search/ after assets/search-key.js; tools/search-eval.mjs requires the same file
   so the evaluation measures exactly this logic. */
(function (root, factory) {
  if (typeof module === "object" && module && module.exports) module.exports = factory(require("./search-key.js"));
  else root.SearchSynonyms = factory(root.SearchKey);
}(typeof globalThis !== "undefined" ? globalThis : this, function (SearchKey) {
  "use strict";

  var GROUPS = [
    ["shiv", "mahadev", "rudra"],                 // Shiva
    ["gita", "bhagavadgita", "geeta"],             // the Bhagavad Gita
    ["mangal", "manglik", "mangalik", "angarak"],  // Mars, whose dosha is the manglik dosha
    ["hanuman", "maruti", "bajrangbali"],          // Hanuman
    ["vishnu", "narayan", "hari"],                 // Vishnu
    ["ganesh", "ganpati", "ganapati"],             // Ganesha
    ["muhurta", "muhurat", "mahurat"],
    ["vivah", "shadi", "marriage"]
  ];

  // fold key -> every fold key of its group (its own included)
  var MAP = {};
  GROUPS.forEach(function (names) {
    var keys = [];
    names.forEach(function (name) {
      var f = SearchKey.fold(name);
      if (keys.indexOf(f) < 0) keys.push(f);
    });
    keys.forEach(function (f) {
      MAP[f] = MAP[f] || [];
      keys.forEach(function (k) { if (MAP[f].indexOf(k) < 0) MAP[f].push(k); });
    });
  });

  function variants(foldKey) {
    var group = MAP[foldKey] || [foldKey];
    // "sahasranamam", "stotram": the same name with the Sanskrit ending
    return foldKey.length >= 6 && /am$/.test(foldKey) ? group.concat(foldKey.slice(0, -2)) : group;
  }

  // Words people add to a query that titles do not have ("hanuman chalisa lyrics", "ekadashi kab hai"). They are not
  // required to match (unless nothing else is left); an entry that has them ranks a little higher.
  var FILLER = ("a an and are begin can do does download english for full hai hain hindi how i in is ji ka kab kaise kare karein karen karna ke ki ko kya kyon kyu lyrics me meaning my of on pdf please sanskrit should song start text the to we what when where which who why with " +
    "अर्थ करना करें करे का की के को क्या क्यों कब कैसे जी पूरा पूरी में से है हैं लिरिक्स सहित हिंदी हिन्दी").split(" ");
  function query(tokens) {
    var numbered = tokens.some(function (t) { return /^\d+$/.test(t.exact); });
    var extra = function (t) {
      var w = t.raw.toLowerCase();
      return FILLER.indexOf(w) >= 0 || (numbered && (w === "chapter" || w === "ch"));   // "gita chapter 2": titles say "ch."
    };
    var must = tokens.filter(function (t) { return !extra(t); });
    return must.length ? { must: must, may: tokens.filter(extra) } : { must: tokens, may: [] };
  }

  // a number matches a whole word only, so "gita 2" is not chapter 12; other words match inside a key
  function word(key, part) { return (" " + key + " ").indexOf(" " + part + " ") >= 0; }
  function has(key, part) { return /^\d+$/.test(part) ? word(key, part) : key.indexOf(part) >= 0; }

  // "shiv aarti" is the aarti called "Om Jai Shiv Omkara": the kind of an entry counts, below a word of its title
  var KINDS = { aarti: ["aarti", "आरती"], chalisa: ["chalisa", "चालीसा"], stotra: ["stotra", "स्तोत्र"], stuti: ["stuti", "स्तुति"], bhajan: ["bhajan", "भजन"], mantra: ["mantra", "मन्त्र"] };
  var KIND_FOLD = {};
  Object.keys(KINDS).forEach(function (k) { KIND_FOLD[k] = KINDS[k].map(function (w) { return SearchKey.fold(w); }); });

  // the score of one entry (or Gita verse) for a query, or -1 when a required word is missing: title exact 8, title fold 5,
  // the entry's kind 7, text exact 2, text fold 1. Synonyms are compared against fold keys only.
  function score(q, title, text, kind) {
    var sc = 0, i, t, isKind;
    var foldHit = function (key) { return variants(t.fold).some(function (f) { return has(key, f); }); };
    for (i = 0; i < q.must.length; i++) {
      t = q.must[i]; isKind = !!KIND_FOLD[kind] && KIND_FOLD[kind].indexOf(t.fold) >= 0;
      if (has(title.exact, t.exact)) sc += 8;
      else if (foldHit(title.fold)) sc += 5;
      else if (isKind) sc += 7;
      else if (text && has(text.exact, t.exact)) sc += 2;
      else if (text && foldHit(text.fold)) sc += 1;
      else return -1;
      if (isKind) sc += 1;
    }
    for (i = 0; i < q.may.length; i++) { t = q.may[i]; if (word(title.fold, t.fold) || (text && word(text.fold, t.fold))) sc += 1; }
    return sc;
  }

  return { groups: GROUPS, variants: variants, query: query, score: score };
}));
