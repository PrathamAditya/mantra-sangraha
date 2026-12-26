/* Suggestions while typing, under the search boxes on Today and in the menu: the seven best titles, then a link to every
   result. A title is found in Devanagari or in any usual roman spelling, by the same keys and ranking as /search/
   (assets/search-key.js, search-synonyms.js). Loaded by app.js when a box is first touched. window.Find = { attach, best }. */
(function () {
  "use strict";
  const MS = window.MS;
  const KIND = { mantra: ["Mantra", "मन्त्र"], chalisa: ["Chalisa", "चालीसा"], aarti: ["Aarti", "आरती"], stotra: ["Stotra", "स्तोत्र"], stuti: ["Stuti", "स्तुति"], paath: ["Paath", "पाठ"], veda: ["Veda", "वेद"], bhajan: ["Bhajan", "भजन"], gita: ["Gita", "गीता"], god: ["Deity", "देवता"], festival: ["Festival", "पर्व"], tool: ["Tool", "साधन"], page: ["Page", "पृष्ठ"], vrat: ["Vrat", "व्रत"], tirtha: ["Tirtha", "तीर्थ"], character: ["Character", "पात्र"] };
  let rowsP = null;
  const rows = () => rowsP || (rowsP = fetch("/assets/search.json").then((r) => r.json()).then((xs) => { xs.forEach((r) => { r._tk = SearchKey.keys(r.en + " " + r.hi); }); return xs; }).catch((e) => { rowsP = null; throw e; }));
  // people of the epics and single chapters are many: at the same score a prayer, a deity or a tool goes first
  const LATER = { character: 2, gita: 1, page: 1 };
  function best(xs, q, n) {
    const query = SearchSynonyms.query(SearchKey.tokens(q)), hits = [], lq = q.trim().toLowerCase();
    xs.forEach((r, i) => {
      const s = SearchSynonyms.score(query, r._tk, null, r.k); if (s < 0) return;
      const en = r.en.toLowerCase(), whole = en === lq || r.hi === lq, starts = en.startsWith(lq) || r.hi.startsWith(lq);
      // the deity, then what is recited most (r.p, set in build.mjs), then the title that is exactly what was typed
      hits.push([s + (r.k === "god" ? 6 : 0) + (r.p ? 4 - r.p / 20 : 0) + (whole ? 5 : starts ? 0.5 : 0) - (LATER[r.k] || 0) - en.length / 200, i, r]);
    });
    return hits.sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, n).map((h) => h[2]);
  }
  let uid = 0;
  function attach(input) {
    const { Lh, esc, T } = MS, form = input.closest("form"), id = "find-" + ++uid;
    const box = document.createElement("div"); box.className = "find-list"; box.id = id; box.setAttribute("role", "listbox"); box.setAttribute("aria-label", T("Suggestions", "सुझाव")); box.hidden = true;
    form.classList.add("has-find"); form.appendChild(box);
    input.setAttribute("role", "combobox"); input.setAttribute("aria-autocomplete", "list"); input.setAttribute("aria-controls", id); input.setAttribute("aria-expanded", "false");
    let at = -1, seq = 0, timer = 0;
    const opts = () => [...box.querySelectorAll("[role=option]")];
    const show = (on) => { box.hidden = !on; input.setAttribute("aria-expanded", String(on)); if (!on) { at = -1; input.removeAttribute("aria-activedescendant"); } };
    const mark = (i) => { const o = opts(); if (!o.length) return; at = (i + o.length) % o.length; o.forEach((x, j) => x.setAttribute("aria-selected", String(j === at))); input.setAttribute("aria-activedescendant", o[at].id); o[at].scrollIntoView({ block: "nearest" }); };
    async function run() {
      const q = input.value.trim(), my = ++seq;
      if (q.length < 2) { show(false); box.innerHTML = ""; return; }
      let xs; try { xs = await rows(); } catch (e) { return; }   // no connection: Enter still goes to /search/
      if (my !== seq) return;
      const list = best(xs, q, 7), all = "/search/?q=" + encodeURIComponent(q);
      const row = (href, html, i) => `<a role="option" aria-selected="false" tabindex="-1" id="${id}-${i}" href="${esc(href)}">${html}</a>`;
      box.innerHTML = list.map((r, i) => row(r.u, `<b>${Lh(esc(r.en), esc(r.hi))}</b><small>${Lh(...(KIND[r.k] || KIND.page))}</small>`, i)).join("")
        + row(all, `<span class="find-all">${list.length ? Lh("All results", "सभी परिणाम") : Lh("Look inside the texts too", "पाठों के भीतर भी खोजें")}</span>`, list.length);
      at = -1; show(true);
    }
    input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(run, 90); });
    input.addEventListener("focus", () => { if (input.value.trim().length >= 2) run(); });
    input.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "ArrowDown" && !box.hidden) { e.preventDefault(); mark(at + 1); }
      else if (e.key === "ArrowUp" && !box.hidden) { e.preventDefault(); mark(at < 0 ? -1 : at - 1); }
      else if (e.key === "Enter" && at >= 0) { e.preventDefault(); location.href = opts()[at].href; }
      else if (e.key === "Escape" && !box.hidden) { e.preventDefault(); e.stopPropagation(); show(false); }
    });
    form.addEventListener("focusout", (e) => { if (!form.contains(e.relatedTarget)) setTimeout(() => { if (!form.contains(document.activeElement)) show(false); }, 150); });
    box.addEventListener("mousedown", (e) => e.preventDefault());   // the box keeps the focus until the tap lands
    rows().catch(() => {});
    if (input.value.trim().length >= 2) run();
  }
  window.Find = { attach, best };
})();
