/* Reader additions: where you are ("13 of 72") and going to a verse, reopening a long text where you stopped, the
   "continue reading" record that Today shows, and the More button of the toolbar on a phone. Everything stays in this
   browser: localStorage pos:<text> (the verse index, as app.js already kept it) and resume (up to five unfinished
   readings). Needs app.js (window.MS). */
(function () {
  "use strict";
  const MS = window.MS, rw = document.querySelector(".read-wrap"), bar = document.querySelector("#rtools");
  if (!MS || !rw || !bar) return;
  const { Lh, T, store, devNum, esc, toast } = MS;
  const id = rw.dataset.text;
  const verses = [...rw.querySelectorAll(".verses > .verse")];
  const n = verses.length, LONG = n >= 20, KEY = "pos:" + id;
  const posBtn = bar.querySelector("[data-rd-pos]"), moreBtn = bar.querySelector("[data-rd-more]");
  const stored = () => +store.get(KEY, "-1");

  /* ---------- the More panel (phones only; the button is hidden on wider screens) ---------- */
  function setMore(on) {
    bar.classList.toggle("open", on);
    if (moreBtn) moreBtn.setAttribute("aria-expanded", String(on));
  }
  if (moreBtn) moreBtn.addEventListener("click", () => { closeGo(); setMore(!bar.classList.contains("open")); });
  // swiping or wheeling the page itself puts the panel away (not a scroll the browser makes when the text grows)
  ["touchmove", "wheel"].forEach((ev) => addEventListener(ev, (e) => { if (bar.classList.contains("open") && !bar.contains(e.target)) setMore(false); }, { passive: true }));

  /* ---------- where the reader is ---------- */
  // the last verse whose top has passed a line a little below the toolbar; -1 above the first verse
  function current() {
    // measured from the toolbar's first row, so opening a panel below it does not move the count
    const edge = Math.max(0, (posBtn || bar).getBoundingClientRect().bottom), y = edge + innerHeight * 0.22;
    // a marked verse (gone to, or left from Paath mode, which centres it) is the one being read while it is in view
    const marked = rw.querySelector(".verses > .verse.cur");
    if (marked) { const top = marked.getBoundingClientRect().top; if (top >= edge - 8 && top <= innerHeight * 0.6) return Array.prototype.indexOf.call(verses, marked); }
    let lo = 0, hi = n - 1, at = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (verses[mid].getBoundingClientRect().top <= y) { at = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return at;
  }
  let shown = -1;
  function paintPos(force) {
    if (!posBtn) return;
    const i = Math.max(0, current());
    if (i === shown && !force) return;
    shown = i;
    posBtn.innerHTML = Lh(`${i + 1} of ${n}`, `${devNum(i + 1)}/${devNum(n)}`);
    posBtn.setAttribute("aria-label", T(`Verse ${i + 1} of ${n}. Go to a verse`, `पद ${devNum(i + 1)}/${devNum(n)}। किसी पद पर जाएँ`));
  }

  /* ---------- keeping the place ---------- */
  function record(i) {
    const rest = store.json("resume", []).filter((r) => r.id !== id);
    if (i >= 0) rest.unshift({ id, u: location.pathname, en: rw.dataset.titleEn, hi: rw.dataset.titleHi, n: i + 1, of: n, t: Date.now() });
    store.put("resume", rest.slice(0, 5));
  }
  const keep = (i) => { store.set(KEY, String(i)); record(i); };
  const finish = () => { store.set(KEY, "-1"); record(-1); };
  let moved = false, timer = 0;
  // called once the page has been still for a moment (and when it is left)
  function settle() {
    clearTimeout(timer);
    if (!moved || !LONG || document.querySelector("dialog.paath")) return;
    const end = verses[n - 1].getBoundingClientRect().bottom;
    if (end <= innerHeight) {
      // the end has been reached: finished, unless the reader only jumped down past it from early in the text
      const was = stored();
      if (was < 0 || was >= n * 0.6) finish();
      return;
    }
    const i = current();
    if (i >= 2) keep(i); else if (i >= 0) finish();
  }
  ["touchstart", "wheel", "keydown", "pointerdown"].forEach((ev) => addEventListener(ev, () => { moved = true; }, { passive: true, capture: true }));
  let frame = 0;
  addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; paintPos(); dropNotice(); });
    clearTimeout(timer); timer = setTimeout(settle, 900);
  }, { passive: true });
  addEventListener("pagehide", settle);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") settle(); });
  // marked as read (the button below the text, or at the end of Paath mode): start from the top next time
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest('[data-r="done"], [data-pm-count]')) { moved = false; finish(); } });
  document.addEventListener("paathstep", (e) => {
    if (!LONG) return;
    const i = e.detail.i;
    if (i >= n - 1) finish(); else if (i >= 2) keep(i);
  });

  /* ---------- going to a verse ---------- */
  function goTo(i) {
    const v = verses[i]; if (!v) return;
    verses.forEach((x) => x.classList.remove("cur")); v.classList.add("cur");
    const stuck = parseFloat(getComputedStyle(bar).top) || 0;   // below the header on a desktop, at the top on a phone
    window.scrollTo({ top: v.getBoundingClientRect().top + scrollY - stuck - bar.offsetHeight - 8, behavior: "instant" });
    paintPos();
  }
  // the label printed on a verse ("Chaupai 13", "2.47") in one language
  function label(v, hi) {
    const part = v.querySelector(hi ? ".vk > .l-hi" : ".vk > .l-en");
    const own = part && part.firstChild ? part.firstChild.textContent.trim() : "";
    return own;
  }
  function verseName(v, i) {
    const lab = label(v, MS.lang() === "hi") || (MS.lang() === "hi" ? devNum(i + 1) : String(i + 1));
    const vx = v.querySelector(".vx");
    let words = vx ? vx.innerHTML.split(/<br\s*\/?>/i)[0].replace(/<[^>]+>/g, "").trim() : "";
    if (words.length > 30) words = words.slice(0, 30).replace(/\s+\S*$/, "") + "…";
    return lab + " · " + words;
  }
  // a number can be typed only where the printed numbers are the positions (every Gita chapter, plain shloka lists)
  const numbered = () => verses.every((v, i) => { const s = v.querySelector(".vk > .l-en"); if (!s || !s.firstChild) return false; const m = s.firstChild.textContent.match(/(\d+)\s*$/); return !!m && +m[1] === i + 1; });
  let panel = null;
  function closeGo() {
    if (!panel) return;
    panel.remove(); panel = null;
    if (posBtn) posBtn.setAttribute("aria-expanded", "false");
  }
  function openGo() {
    setMore(false);
    const i = Math.max(0, current()), typed = numbered();
    panel = document.createElement("form");
    panel.className = "rd-go"; panel.noValidate = true;
    panel.innerHTML = (typed ? `<div class="rd-go-row"><label for="rd-num">${Lh(`Verse number (1 to ${n})`, `पद संख्या (१ से ${devNum(n)})`)}</label>
        <input id="rd-num" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="go" maxlength="3"><button type="submit" class="btn primary">${Lh("Go", "जाएँ")}</button></div>` : "")
      + `<label class="rd-go-list"><span>${typed ? Lh("Or choose from the list", "या सूची से चुनें") : Lh("Choose a verse", "पद चुनें")}</span>
        <select>${verses.map((v, k) => `<option value="${k}"${k === i ? " selected" : ""}>${esc(verseName(v, k))}</option>`).join("")}</select></label>`;
    bar.appendChild(panel);
    posBtn.setAttribute("aria-expanded", "true");
    const input = panel.querySelector("input"), sel = panel.querySelector("select");
    sel.addEventListener("change", () => { const k = +sel.value; closeGo(); moved = true; goTo(k); });
    if (input) {
      input.addEventListener("input", () => { if (MS.lang() === "hi") input.value = devNum(input.value); });
      input.focus();
    } else sel.focus();
    panel.addEventListener("submit", (e) => {
      e.preventDefault();
      const k = parseInt(input.value.replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d)), 10);
      if (!(k >= 1 && k <= n)) { toast(T(`Choose a number from 1 to ${n}`, `१ से ${devNum(n)} के बीच की संख्या लिखें`)); return; }
      closeGo(); moved = true; goTo(k - 1);
    });
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeGo(); posBtn.focus(); } });
  }
  if (posBtn) {
    posBtn.addEventListener("click", () => { if (panel) closeGo(); else openGo(); });
    paintPos(true);
    document.addEventListener("langchange", () => { closeGo(); paintPos(true); });
  }

  /* ---------- reopening a long text where the reader stopped ---------- */
  let notice = null, noticeAt = 0;
  function closeNotice() { if (notice) { notice.remove(); notice = null; } }
  function dropNotice() { if (notice && Math.abs(scrollY - noticeAt) > innerHeight * 1.5) closeNotice(); }
  function reopen(i) {
    goTo(i);
    notice = document.createElement("div");
    notice.className = "rd-note"; notice.setAttribute("role", "status");
    // "Chaupai 18 (20 of 43)": the printed label and the count, which differ where dohas come in between
    const en = label(verses[i], false), hi = label(verses[i], true);
    notice.innerHTML = `<p>${Lh(`Opened where you stopped: ${en ? esc(en) + " " : "verse "}(${i + 1} of ${n}).`, `जहाँ आप रुके थे वहीं खुला: ${hi ? esc(hi) : "पद"} (${devNum(n)} में से ${devNum(i + 1)})।`)}</p><div><button type="button" class="btn" data-rd-top>${Lh("Start from the beginning", "आरम्भ से पढ़ें")}</button><button type="button" class="x" data-rd-x aria-label="${T("Close", "बन्द करें")}">×</button></div>`;
    bar.appendChild(notice);
    goTo(i);   // again, now that the bar is taller by the notice
    noticeAt = scrollY;
    notice.addEventListener("click", (e) => {
      if (e.target.closest("[data-rd-top]")) { closeNotice(); finish(); goTo(0); shown = -1; paintPos(); }
      else if (e.target.closest("[data-rd-x]")) closeNotice();
    });
  }
  const saved = stored(), nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  // not for a link to a verse, and not on back or reload, where the browser restores the scroll itself
  if (LONG && !location.hash && saved >= 2 && saved < n && (!nav || nav.type === "navigate")) {
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(() => { if (scrollY < 40) reopen(saved); }));
  }
})();
