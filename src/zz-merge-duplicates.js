/* Round 3 brought a second Kalabhairava Ashtakam (kalabhairavashtakam, from Brihat Stotra Ratnakara, 1953) beside the older popular
   version (kalabhairava-ashtakam). Same hymn, 9 verses. The older id is kept because other pages, saved items and links use it;
   it now carries the sourced text, about and credit, and the duplicate record is dropped. Loads last (name order). */
(function () {
  var T = window.TEXTS, o = T.find(function (x) { return x.id === "kalabhairava-ashtakam"; }), n = T.find(function (x) { return x.id === "kalabhairavashtakam"; });
  if (!o || !n) return;
  ["v", "about", "src", "credit", "tags", "form", "lang"].forEach(function (k) { if (n[k] !== undefined) o[k] = n[k]; });
  T.splice(T.indexOf(n), 1);
  if (window.CREDITS) delete window.CREDITS["kalabhairava-ashtakam"];
})();
