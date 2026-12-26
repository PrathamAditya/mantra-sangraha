/* A list of steps, one at a time on the whole screen: for hands that are busy with the puja. It reads the steps already on
   the page (.steps > .step), so there is one text to keep right. A tap on the screen, a swipe, the arrows or Space go on;
   going on ticks the step, by the same tick as in the list (app.js keeps the ticks for the day). The screen stays awake.
   The look is that of Paath mode (dialog.paath in style.css). */
(function () {
  "use strict";
  const MS = window.MS, open = document.querySelector("[data-guide]"), steps = [...document.querySelectorAll(".steps > .step")];
  if (!MS || !open || !steps.length || !window.HTMLDialogElement) { if (open) open.closest("p").hidden = true; return; }
  const { Lh, T, devNum } = MS, n = steps.length;
  let i = 0, lock = null, dlg = null;
  const wake = async () => { try { if ("wakeLock" in navigator && dlg && document.visibilityState === "visible") lock = await navigator.wakeLock.request("screen"); } catch (e) { /* the screen may sleep */ } };
  document.addEventListener("visibilitychange", () => { if (dlg) wake(); });
  const tick = (k, on) => { const c = steps[k].querySelector("[data-step]"); if (c && c.checked !== on) { c.checked = on; c.dispatchEvent(new Event("change", { bubbles: true })); } };
  function start() {
    dlg = document.createElement("dialog"); dlg.className = "paath guide"; dlg.setAttribute("aria-label", T("Daily puja, step by step", "दैनिक पूजा, क्रम से"));
    dlg.innerHTML = `<div class="pm"><div class="pm-bar" aria-hidden="true"><i></i></div>
      <div class="pm-top"><span class="pm-title">${Lh("Daily puja", "दैनिक पूजा")}</span><button type="button" class="x" data-g="close" aria-label="${T("Close", "बन्द करें")}">×</button></div>
      <div class="pm-stage" tabindex="-1" aria-live="polite"></div>
      <div class="pm-foot"><button type="button" class="btn" data-g="prev">${Lh("Previous", "पिछला")}</button><span class="pm-n"></span><button type="button" class="btn primary" data-g="next"></button></div></div>`;
    document.body.appendChild(dlg);
    const stage = dlg.querySelector(".pm-stage"), next = dlg.querySelector('[data-g="next"]');
    const show = () => {
      const end = i >= n;
      dlg.querySelector(".pm-bar i").style.width = (end ? 100 : ((i + 1) / n) * 100) + "%";
      dlg.querySelector('[data-g="prev"]').disabled = i === 0;
      dlg.querySelector(".pm-n").innerHTML = end ? "" : Lh(`${i + 1} / ${n}`, `${devNum(i + 1)} / ${devNum(n)}`);
      next.innerHTML = end ? Lh("Close", "बन्द करें") : i === n - 1 ? Lh("Finish", "पूर्ण करें") : Lh("Next", "अगला");
      stage.innerHTML = end ? `<div class="pm-end"><h2>${Lh("The puja is complete", "पूजा पूर्ण हुई")}</h2></div>` : `<div class="pm-v g-step">${steps[i].querySelector(".step-body").innerHTML.replace(/ id="[^"]*"/g, "")}</div>`;
      stage.scrollTop = 0;
    };
    const go = (d) => { if (d > 0 && i >= n) return dlg.close(); if (d > 0) tick(i, true); i = Math.max(0, Math.min(n, i + d)); show(); };
    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-g]");
      if (b) return b.dataset.g === "close" ? dlg.close() : go(b.dataset.g === "next" ? 1 : -1);
      if (e.target.closest("a, button, .pm-top, .pm-foot") || i >= n) return;
      if (e.target.closest(".pm-stage")) { const r = stage.getBoundingClientRect(); go(e.clientX < r.left + r.width * 0.3 ? -1 : 1); }
    });
    dlg.addEventListener("keydown", (e) => {
      if ((e.key === " " || e.key === "Enter") && e.target.closest("a, button")) return;
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); go(1); } else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
    });
    let x0 = null, y0 = 0;
    stage.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); go(dx < 0 ? 1 : -1); } });
    dlg.addEventListener("close", () => { if (lock) lock.release().catch(() => {}); lock = null; dlg.remove(); dlg = null; document.body.classList.remove("menu-open"); open.focus({ preventScroll: true }); });
    dlg.showModal(); document.body.classList.add("menu-open"); show(); stage.focus(); wake();
  }
  open.addEventListener("click", () => {
    // begin at the first step not yet done today; a finished puja begins again
    i = steps.findIndex((s) => { const c = s.querySelector("[data-step]"); return c && !c.checked; }); if (i < 0) i = 0;
    start();
  });
})();
