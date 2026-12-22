/* The maps on /who/ramayana/ and /who/mahabharata/ (drawn at build time by pages/who.mjs).
   Hover or focus a person to light up their relations; on touch the first tap shows a card (portrait, name, role, a link to
   the page) and a second tap opens the page. "Find in the map" picks a person out; + / − / Fit zoom, and once zoomed in the
   map can be dragged (and pinched on a phone). Nothing moves by itself. */
(function () {
  "use strict";
  const lang = () => (document.documentElement.getAttribute("data-lang") === "hi" ? "hi" : "en");
  const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  document.querySelectorAll("[data-wm]").forEach((wrap) => {
    const svg = wrap.querySelector("svg.wm"), card = wrap.querySelector("[data-wm-card]");
    let data = {}; try { data = JSON.parse(wrap.querySelector("[data-wm-data]").textContent); } catch (e) { /* no card text */ }
    const nodes = {}, adj = {}, lines = [...svg.querySelectorAll("line[data-a]")];
    svg.querySelectorAll("a.wm-n").forEach((a) => { nodes[a.dataset.id] = a; adj[a.dataset.id] = new Set(); });
    for (const l of lines) { const a = l.dataset.a, b = l.dataset.b; if (adj[a]) adj[a].add(b); if (adj[b]) adj[b].add(a); }
    let cur = null;
    function light(id) {
      cur = id; svg.classList.toggle("hot", !!id);
      for (const k in nodes) nodes[k].classList.toggle("on", k === id), nodes[k].classList.toggle("nb", !!id && adj[id] && adj[id].has(k));
      for (const l of lines) l.classList.toggle("on", !!id && (l.dataset.a === id || l.dataset.b === id));
    }
    function show(id) {
      const d = data[id]; if (!d || !card) return;
      const hi = lang() === "hi", name = hi ? d[1] : d[0], role = hi ? d[3] : d[2], kind = hi ? d[5] : d[4], n = adj[id] ? adj[id].size : 0;
      card.innerHTML = `${d[6] ? `<img src="${esc(d[6])}" width="60" height="75" alt="">` : ""}<div><b>${esc(name)}</b>${kind ? `<small>${esc(kind)}</small>` : ""}${role ? `<p>${esc(role)}</p>` : ""}`
        + `<p class="wm-card-n">${hi ? `${String(n).replace(/\d/g, (x) => "०१२३४५६७८९"[x])} सम्बन्ध नक्शे में` : `${n} relation${n === 1 ? "" : "s"} on the map`}</p><a class="btn primary" href="/who/${esc(id)}/">${hi ? "पूरा पृष्ठ खोलें" : "Open the page"}</a></div>`
        + `<button type="button" class="x" data-wm-close aria-label="${hi ? "बन्द करें" : "Close"}">×</button>`;
      card.hidden = false;
    }
    const hide = () => { if (card) card.hidden = true; };
    let touch = false;
    svg.addEventListener("pointerdown", (e) => { touch = e.pointerType === "touch" || e.pointerType === "pen"; }, { passive: true });
    svg.addEventListener("mouseover", (e) => { const a = e.target.closest && e.target.closest("a.wm-n"); if (a && !touch) light(a.dataset.id); });
    svg.addEventListener("mouseleave", () => { if (!touch && !(card && !card.hidden)) light(null); });
    svg.addEventListener("click", (e) => {
      if (moved) { e.preventDefault(); moved = false; return; }
      const a = e.target.closest && e.target.closest("a.wm-n");
      if (!a) { light(null); hide(); return; }
      if (touch && cur !== a.dataset.id) { e.preventDefault(); light(a.dataset.id); show(a.dataset.id); }
    });
    if (card) card.addEventListener("click", (e) => { if (e.target.closest("[data-wm-close]")) { hide(); light(null); } });
    // find in the map
    const find = wrap.querySelector("[data-wm-find]");
    if (find) find.addEventListener("input", () => {
      const q = find.value.trim().toLowerCase(); if (!q) { light(null); hide(); return; }
      const hit = Object.keys(data).find((id) => data[id][0].toLowerCase().startsWith(q) || data[id][1].startsWith(q)) || Object.keys(data).find((id) => data[id][0].toLowerCase().includes(q) || data[id][1].includes(q));
      if (hit) { light(hit); show(hit); focusOn(hit); }
    });
    // zoom and pan by changing the viewBox
    const full = svg.getAttribute("data-vb").split(" ").map(Number);
    let vb = full.slice(), moved = false;
    const set = () => { svg.setAttribute("viewBox", vb.map((v) => v.toFixed(1)).join(" ")); const z = vb[2] < full[2] - 1; svg.classList.toggle("zoomed", z); svg.style.touchAction = z ? "none" : "pan-y"; };
    const clamp = () => { vb[2] = Math.min(full[2], Math.max(full[2] / 8, vb[2])); vb[3] = (vb[2] * full[3]) / full[2]; vb[0] = Math.min(full[0] + full[2] - vb[2], Math.max(full[0], vb[0])); vb[1] = Math.min(full[1] + full[3] - vb[3], Math.max(full[1], vb[1])); };
    const zoom = (k, cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2) => { vb[0] = cx - (cx - vb[0]) * k; vb[1] = cy - (cy - vb[1]) * k; vb[2] *= k; clamp(); set(); };
    function focusOn(id) {
      const c = nodes[id] && nodes[id].querySelector("circle"); if (!c) return;
      const x = +c.getAttribute("cx"), y = +c.getAttribute("cy"); vb[2] = full[2] / 2.2; vb[3] = (vb[2] * full[3]) / full[2]; vb[0] = x - vb[2] / 2; vb[1] = y - vb[3] / 2; clamp(); set();
    }
    wrap.querySelectorAll("[data-wm-zoom]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.wmZoom; if (k === "in") zoom(1 / 1.5); else if (k === "out") zoom(1.5); else { vb = full.slice(); set(); }
    }));
    const pts = new Map(); let last = null, pinch = 0;
    const toSvg = (cx, cy) => { const r = svg.getBoundingClientRect(); return [vb[0] + ((cx - r.left) / r.width) * vb[2], vb[1] + ((cy - r.top) / r.height) * vb[3]]; };
    svg.addEventListener("pointerdown", (e) => { if (!svg.classList.contains("zoomed") && e.pointerType !== "touch") return; pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; moved = false; });
    svg.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        const [p, q] = [...pts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (pinch) { const [cx, cy] = toSvg((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); zoom(pinch / d, cx, cy); moved = true; }
        pinch = d; return;
      }
      if (!svg.classList.contains("zoomed") || !last) return;
      const r = svg.getBoundingClientRect(), dx = ((e.clientX - last[0]) / r.width) * vb[2], dy = ((e.clientY - last[1]) / r.height) * vb[3];
      if (Math.abs(e.clientX - last[0]) + Math.abs(e.clientY - last[1]) > 3) moved = true;
      vb[0] -= dx; vb[1] -= dy; last = [e.clientX, e.clientY]; clamp(); set();
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) last = null; };
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    set();
    document.addEventListener("langchange", () => { if (cur && card && !card.hidden) show(cur); });
  });
})();
