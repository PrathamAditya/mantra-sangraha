/* /tirtha/ pages: name of the place under the dot plot on hover or focus, and the circuit filter on the overview map.
   Nothing is loaded from elsewhere; the maps work without this script (dots are plain links). */
(function () {
  "use strict";
  const lang = () => (window.MS && MS.lang ? MS.lang() : document.documentElement.getAttribute("data-lang") || "en");
  const maps = document.querySelectorAll(".tr-map");
  const label = (a) => a.getAttribute(lang() === "hi" ? "data-hi" : "data-en");
  const relabel = () => document.querySelectorAll(".tr-dot").forEach((a) => a.setAttribute("aria-label", label(a)));
  maps.forEach((fig) => {
    const out = fig.querySelector(".tr-hover");
    if (!out) return;
    const show = (a) => { out.textContent = a ? label(a) : ""; fig.classList.toggle("tr-on", !!a); };
    fig.querySelectorAll(".tr-dot").forEach((a) => {
      a.addEventListener("pointerenter", () => show(a));
      a.addEventListener("focus", () => show(a));
      a.addEventListener("pointerleave", () => show(null));
      a.addEventListener("blur", () => show(null));
    });
  });
  relabel();
  document.addEventListener("langchange", relabel);

  // overview: show one circuit at a time (the region list stays complete)
  const bar = document.querySelector(".tr-filter"), all = document.getElementById("tr-all");
  if (bar && all) {
    bar.hidden = false;
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tr-set]");
      if (!b) return;
      const id = b.getAttribute("data-tr-set");
      bar.querySelectorAll("[data-tr-set]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      all.querySelectorAll(".tr-dot").forEach((a) => {
        const on = id === "all" || (a.getAttribute("data-sets") || "").split(" ").includes(id);
        a.classList.toggle("tr-dim", !on);
        if (on) a.removeAttribute("tabindex"); else a.setAttribute("tabindex", "-1");
      });
    });
  }
})();
