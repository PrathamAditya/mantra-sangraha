// The site as an installed app, on every page (after app.js). Nothing here leaves the browser except the one report in
// "a page opened from the fetch-ahead" below, which carries only the page's address.
(function () {
  "use strict";
  const MS = window.MS;
  if (!MS) return;
  const { store, Lh, T, toast, lang } = MS;
  const root = document.documentElement;
  const isApp = root.classList.contains("app");   // set before first paint: opened from the home screen
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  /* ---------- the name and language the phone uses when the site is added ---------- */
  function names() {
    const hi = lang() === "hi";
    const link = document.querySelector('link[rel="manifest"]');
    const href = hi ? "/manifest-hi.webmanifest" : "/manifest.webmanifest";
    if (link && link.getAttribute("href") !== href) link.setAttribute("href", href);
    const title = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (title) title.content = hi ? "मन्त्र संग्रह" : "Mantra Sangraha";
  }
  names();
  document.addEventListener("langchange", names);

  /* ---------- the colour of the phone's status bar: the header's, which in the installed app is the colour of the hour ---------- */
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  const wide = matchMedia("(min-width: 1140px)");
  function themeColor() {
    const css = getComputedStyle(root);
    const c = css.getPropertyValue(isApp && !wide.matches ? "--sky-a" : "--bg").trim();
    if (!c) return;
    metas.forEach((m) => { m.removeAttribute("media"); m.content = c; });
  }
  // the colours come from the stylesheet's tokens, which are inline in the head, so they can be read at once
  themeColor();
  new MutationObserver(themeColor).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-sky"] });
  [matchMedia("(prefers-color-scheme: dark)"), wide].forEach((q) => q.addEventListener && q.addEventListener("change", themeColor));

  /* ---------- back, where there is no browser bar ---------- */
  const back = document.querySelector("[data-back]");
  if (back) back.addEventListener("click", () => {
    const can = window.navigation ? navigation.canGoBack : history.length > 1 && document.referrer.startsWith(location.origin);
    if (can) history.back(); else location.href = "/";
  });

  /* ---------- a page opened from the fetch-ahead ----------
     The head's speculation rules let Chrome fetch a link before it is pressed. The server does not count that fetch, and
     the opening that follows makes no request at all, so without this the visit would be lost. */
  const nav = performance.getEntriesByType("navigation")[0];
  if (nav && nav.deliveryType === "navigational-prefetch" && navigator.sendBeacon) navigator.sendBeacon("/api/hit", location.pathname);

  /* ---------- adding to the home screen ----------
     Chrome and Edge hand us the browser's own install question to ask when the reader chooses to. iPhone has no such
     thing, so /app/ gives the steps. Offered once on Today, after the site has been used on three different days. */
  let ask = null;
  const listeners = [];
  const changed = () => listeners.forEach((f) => f());
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ask = e; store.set("app:installed", "0"); changed(); });
  addEventListener("appinstalled", () => { ask = null; store.set("app:installed", "1"); persist(); changed(); toast(T("Added to this device", "इस डिवाइस पर जोड़ दिया गया")); });
  async function install() {
    if (!ask) return false;
    const e = ask; ask = null;
    e.prompt();
    const r = await e.userChoice.catch(() => null);
    const yes = !!r && r.outcome === "accepted";
    if (!yes) store.set("app:no", "1");   // asked and declined: do not offer it on Today again
    changed();
    return yes;
  }
  // ask the browser not to clear what is kept here when space runs low
  async function persist() {
    try { if (navigator.storage && navigator.storage.persist) return (await navigator.storage.persisted()) || (await navigator.storage.persist()); } catch (e) { /* not available */ }
    return false;
  }

  const days = store.json("app:days", []), today = new Date().toDateString();
  if (!days.includes(today)) { days.push(today); store.put("app:days", days.slice(-3)); }

  let row = null;
  function offer() {
    const main = document.getElementById("main");
    const on = main && location.pathname === "/" && !isApp && store.get("app:no") !== "1" && days.length >= 3 &&
      (ask || (ios && store.get("app:installed") !== "1"));
    if (!on) { if (row) { row.remove(); row = null; } return; }
    if (row) return;
    row = document.createElement("section");
    row.className = "wrap narrow ap-row";
    row.innerHTML = `<p>${Lh("You can put this site on your home screen. It then opens like an app.", "आप इस साइट को अपनी होम स्क्रीन पर रख सकते हैं। तब यह ऐप की तरह खुलेगी।")}</p>
      <p class="ap-btns">${ask ? `<button type="button" class="btn primary" data-ap-add>${Lh("Add to home screen", "होम स्क्रीन पर जोड़ें")}</button>` : `<a class="btn primary" href="/app/">${Lh("See how", "तरीका देखें")}</a>`}<button type="button" class="btn ghost" data-ap-no>${Lh("Not now", "अभी नहीं")}</button></p>`;
    row.addEventListener("click", (e) => {
      if (e.target.closest("[data-ap-no]")) { store.set("app:no", "1"); offer(); }
      else if (e.target.closest("[data-ap-add]")) install();
    });
    main.appendChild(row);
  }
  listeners.push(offer);
  offer();

  /* ---------- say so when the connection drops ---------- */
  addEventListener("offline", () => toast(T("No connection. Saved pages still open.", "इंटरनेट नहीं है। सहेजे पृष्ठ खुलते रहेंगे।")));

  window.MSApp = { isApp, ios, install, canInstall: () => !!ask, onChange: (f) => listeners.push(f), persist };
})();
