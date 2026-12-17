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
    ["vishnu", "narayan", "hari"]                  // Vishnu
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

  function variants(foldKey) { return MAP[foldKey] || [foldKey]; }

  return { groups: GROUPS, variants: variants };
}));
