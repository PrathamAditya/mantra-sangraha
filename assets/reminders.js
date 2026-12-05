/* /reminders/: calendar files (built ahead, public/cal/) and browser notifications (worker/push.js, assets/sw.js).
   The calendar engine runs here in the browser (assets/reminders-cal.js): the preview, and the schedule of notices this
   browser sends to the Worker. Choices are kept in localStorage "reminders" ({ place, cal, push, t }); whether this browser
   is subscribed is read from the PushManager, never from the stored choices (they may come from another device). */
(function () {
  "use strict";
  const MS = window.MS, RC = window.RemCal, root = document.querySelector("[data-rm]");
  if (!MS || !RC || !root) return;
  const { store, Lh, esc, lang, devNum, toast, copyText, api } = MS;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const DATA = (() => { try { return JSON.parse(document.getElementById("page-data").textContent).rm; } catch (e) { return null; } })();
  if (!DATA) return;
  const PLACES = Object.fromEntries(DATA.places.map(([k, en, hi, tz]) => [k, { en, hi, tz }]));

  /* ---------- stored choices ---------- */
  const ZONE = { "Asia/Calcutta": "delhi", "Asia/Kolkata": "delhi", "Europe/London": "london", "America/New_York": "newyork", "America/Toronto": "toronto", "Asia/Dubai": "dubai", "Asia/Singapore": "singapore", "Australia/Sydney": "sydney" };
  function guessPlace() {
    const k = store.get("place", "");
    if (PLACES[k]) return { k };
    let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { /* ignore */ }
    return { k: PLACES[ZONE[tz]] ? ZONE[tz] : Object.keys(PLACES)[0] };
  }
  const DEF = () => ({ place: guessPlace(), cal: { ev: ["festivals", "ekadashi", "purnima", "amavasya"], lang: lang() },
    push: { ev: { festivals: "d", ekadashi: "ed", purnima: "d", amavasya: "d" }, am: "06:00", pm: "19:00", daily: "", lang: lang() }, t: 0 });
  let S = (() => { const s = store.json("reminders", null), d = DEF(); return s && typeof s === "object" ? { ...d, ...s, cal: { ...d.cal, ...(s.cal || {}) }, push: { ...d.push, ...(s.push || {}) } } : d; })();
  if (!S.place || (S.place.lat == null && !PLACES[S.place.k])) S.place = guessPlace();
  const save = () => { S.t = Date.now(); store.put("reminders", S); };

  /* ---------- place ---------- */
  const sel = $("[data-rm-place]"), search = $("[data-rm-search]"), q = $("[data-rm-q]"), results = $("[data-rm-results]"), chosen = $("[data-rm-chosen]");
  const custom = () => S.place && S.place.lat != null;
  const r1 = (x) => Math.round(x * 10) / 10;
  const coordText = (p) => `${Math.abs(r1(p.lat))}° ${p.lat >= 0 ? "N" : "S"}, ${Math.abs(r1(p.lon))}° ${p.lon >= 0 ? "E" : "W"}`;
  const coordHi = (p) => devNum(`${Math.abs(r1(p.lat))}° ${p.lat >= 0 ? "उ" : "द"}, ${Math.abs(r1(p.lon))}° ${p.lon >= 0 ? "पू" : "प"}`);
  function paintPlace() {
    sel.value = custom() ? "other" : S.place.k;
    search.hidden = sel.value !== "other";
    chosen.hidden = !custom();
    if (custom()) chosen.innerHTML = `${Lh("Chosen: ", "चुना गया: ")}<b>${esc(S.place.name || "")}</b> <span class="muted">(${Lh(coordText(S.place), coordHi(S.place))})</span>`;
  }
  sel.addEventListener("change", () => {
    if (sel.value === "other") { search.hidden = false; q.focus(); return; }
    S.place = { k: sel.value }; store.set("place", sel.value); save(); paintPlace(); refresh(); placeChanged();
  });
  let qt, qn = 0;
  q.addEventListener("input", () => {
    clearTimeout(qt);
    qt = setTimeout(async () => {
      const text = q.value.trim(), n = ++qn;
      if (text.length < 2) { results.innerHTML = ""; return; }
      try {
        const r = await fetch(`/api/geo?q=${encodeURIComponent(text)}&lang=${lang()}`).then((x) => x.json());
        if (n !== qn) return;
        const list = (r.results || []).filter((x) => x.tz && Math.abs(x.lat) <= 65);
        results.innerHTML = list.length ? list.map((x, i) => `<li><button type="button" class="linkbtn" data-i="${i}">${esc([x.name, x.admin, x.country].filter(Boolean).join(", "))}</button></li>`).join("")
          : `<li class="muted">${Lh("No place found.", "कोई स्थान नहीं मिला।")}</li>`;
        $$("[data-rm-results] [data-i]").forEach((b) => b.addEventListener("click", () => {
          const x = list[+b.dataset.i];
          S.place = { lat: x.lat, lon: x.lon, tz: x.tz, name: x.name };
          save(); results.innerHTML = ""; q.value = ""; paintPlace(); refresh(); placeChanged();
        }));
      } catch (e) { results.innerHTML = `<li class="muted">${Lh("The search did not work. Please try again.", "खोज नहीं हो पाई। कृपया फिर कोशिश करें।")}</li>`; }
    }, 300);
  });
  // the exact place, for notifications (worked out here; only the notices are sent)
  const exactPlace = () => custom() ? { lat: S.place.lat, lon: S.place.lon, tz: S.place.tz, en: S.place.name || "", hi: S.place.name || "" } : S.place.k;

  /* ---------- calendar files ---------- */
  const near = () => custom() ? RC.nearest(S.place.lat, S.place.lon) : { key: S.place.k, km: 0 };
  const calGroups = () => $$("[data-rm-cal]").filter((c) => c.checked).map((c) => c.dataset.rmCal);
  // /cal/<city>-<lang>-<set>.ics for a named set (main, all, a single kind), otherwise ?ev= with exactly the chosen kinds
  function feedPath(key, lang, groups) {
    const set = groups.join(",");
    for (const [v, g] of Object.entries(RC.VARIANTS)) if (g.join(",") === set) return `/cal/${key}-${lang}-${v}.ics`;
    return `/cal/${key}.ics?lang=${lang}&ev=${set}`;
  }
  function paintCal() {
    const n = near(), groups = calGroups(), path = feedPath(n.key, S.cal.lang, groups), https = RC.SITE + path, webcal = https.replace(/^https:/, "webcal:");
    $("[data-rm-url]").value = https;
    $("[data-rm-google]").href = "https://calendar.google.com/calendar/r?cid=" + encodeURIComponent(webcal);
    $("[data-rm-webcal]").href = webcal;
    $("[data-rm-download]").href = path;                  // this origin, so the file comes from the site being viewed
    ["[data-rm-google]", "[data-rm-webcal]", "[data-rm-download]", "[data-rm-copy]"].forEach((s) => $(s).classList.toggle("rm-off", !groups.length));
    const note = $("[data-rm-near]"), p = PLACES[n.key];
    note.hidden = !custom() || n.km < 25;                 // a listed city (or its suburbs) needs no note
    if (!note.hidden) note.innerHTML = Lh(`Calendar files are made for a fixed list of cities. Yours uses ${esc(p.en)}, about ${n.km} km away. Far from that city, dates can differ by a day. Notifications below use your exact place.`,
      `कैलेंडर फ़ाइलें कुछ तय शहरों के लिए बनती हैं। आपके लिए ${esc(p.hi)} की फ़ाइल है, लगभग ${devNum(n.km)} किलोमीटर दूर। उस शहर से दूर तिथि में एक दिन का अन्तर हो सकता है। नीचे की सूचनाएँ आपके ठीक स्थान से निकाली जाती हैं।`);
  }
  const savedKinds = Array.isArray(S.cal.ev) ? S.cal.ev : RC.VARIANTS[S.cal.variant] || RC.VARIANTS.main;
  $$("[data-rm-cal]").forEach((c) => { c.checked = savedKinds.includes(c.dataset.rmCal); c.addEventListener("change", () => { S.cal.ev = calGroups(); save(); refresh(); }); });
  $$("[data-rm-cal-lang]").forEach((r) => { r.checked = r.value === S.cal.lang; r.addEventListener("change", () => { if (r.checked) { S.cal.lang = r.value; save(); paintCal(); } }); });
  $("[data-rm-copy]").addEventListener("click", async () => { if (!calGroups().length) return; toast((await copyText($("[data-rm-url]").value)) ? Lh("Link copied", "लिंक कॉपी हुआ") : Lh("Could not copy", "कॉपी नहीं हो सका")); });
  root.addEventListener("click", (e) => { if (e.target.closest(".rm-off")) { e.preventDefault(); toast(Lh("Choose at least one kind of day.", "कम से कम एक तरह का दिन चुनें।")); } });

  // the next few dates in the chosen calendar, worked out here (the same engine made the files)
  let pt;
  function preview() {
    clearTimeout(pt);
    pt = setTimeout(() => {
      const box = $("[data-rm-preview]"), ol = $("[data-rm-next]");
      try {
        const now = Date.now(), groups = calGroups(), key = near().key;
        if (!groups.length) { box.hidden = true; return; }
        const l = window.Panchang.local(window.Panchang.PLACES[key], now), today = Date.UTC(l.y, l.m - 1, l.d);
        const next = RC.events(key, now - 864e5, now + 75 * 864e5, groups).filter((e) => Date.UTC(e.y, e.m - 1, e.d) >= today).slice(0, 6);
        ol.innerHTML = next.map((e) => `<li><span class="rm-d">${Lh(RC.fmtDay(e.y, e.m, e.d, false), RC.fmtDay(e.y, e.m, e.d, true))}</span> <a href="${esc(e.href)}">${Lh(esc(RC.summary(e, false)), esc(RC.summary(e, true)))}</a></li>`).join("");
        box.hidden = !next.length;
      } catch (e) { box.hidden = true; }
    }, 150);
  }

  /* ---------- notifications ---------- */
  const status = $("[data-rm-status]"), form = $("[data-rm-form]");
  const say = (en, hi) => { status.innerHTML = Lh(en, hi); };
  const btn = { on: $("[data-rm-on]"), save: $("[data-rm-save]"), test: $("[data-rm-test]"), off: $("[data-rm-off]") };
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && window.isSecureContext;
  $("[data-rm-ios]").classList.toggle("rm-strong", ios && !standalone);
  if (!ios) $("[data-rm-ios]").classList.add("rm-quiet");

  function readPush() {
    const ev = {};
    $$("[data-rm-ev]").forEach((c) => { if (c.checked) ev[c.dataset.rmEv] = (ev[c.dataset.rmEv] || "") + c.dataset.when; });
    for (const k of Object.keys(ev)) ev[k] = (ev[k].includes("e") ? "e" : "") + (ev[k].includes("d") ? "d" : "");
    return { ev, am: $("[data-rm-am]").value, pm: $("[data-rm-pm]").value, daily: $("[data-rm-daily-on]").checked ? $("[data-rm-daily]").value : "", lang: S.push.lang || lang() };
  }
  function paintPush() {
    $$("[data-rm-ev]").forEach((c) => { c.checked = (S.push.ev[c.dataset.rmEv] || "").includes(c.dataset.when); });
    $("[data-rm-am]").value = S.push.am; $("[data-rm-pm]").value = S.push.pm;
    $("[data-rm-daily-on]").checked = !!S.push.daily; if (S.push.daily) $("[data-rm-daily]").value = S.push.daily;
    $("[data-rm-daily]").disabled = !S.push.daily;
  }
  $("[data-rm-daily-on]").addEventListener("change", (e) => { $("[data-rm-daily]").disabled = !e.target.checked; });
  form.addEventListener("change", () => { S.push = readPush(); save(); });

  const b64 = (s) => { const p = "=".repeat((4 - (s.length % 4)) % 4), raw = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(raw, (c) => c.charCodeAt(0)); };
  const sameKey = (sub, key) => { try { const a = new Uint8Array(sub.options.applicationServerKey), b = b64(key); return a.length === b.length && a.every((x, i) => x === b[i]); } catch (e) { return true; } };
  let KEY = null, SUB = null;
  async function registration() {
    let reg = await navigator.serviceWorker.getRegistration("/");
    if (!reg) reg = await navigator.serviceWorker.register("/sw.js");
    return navigator.serviceWorker.ready.then(() => reg);
  }
  function paintState() { const on = !!SUB; btn.on.hidden = on; btn.save.hidden = !on; btn.test.hidden = !on; btn.off.hidden = !on; }
  function busy(v) { Object.values(btn).forEach((x) => { x.disabled = v; }); }
  const fail = (code) => { const e = new Error(code); e.code = code; return e; };
  const problem = (e) => {
    const c = e && e.code;
    if (c === "slow") return say("Too many changes from this network today. Please try again tomorrow.", "आज इस नेटवर्क से बहुत बदलाव हो चुके हैं। कृपया कल फिर कोशिश करें।");
    if (c === "prefs") return say("Choose at least one day, or the daily reminder.", "कम से कम एक दिन, या रोज़ की याद चुनें।");
    if (c === "off") return say("Notifications are not set up on this server yet.", "इस सर्वर पर अभी सूचनाएँ शुरू नहीं हुई हैं।");
    if (c === "full") return say("The server cannot take more subscriptions just now. Please try again later.", "सर्वर अभी और सदस्यताएँ नहीं ले सकता। कृपया बाद में कोशिश करें।");
    if (c === "endpoint") return say("This browser's push service is not supported.", "इस ब्राउज़र की पुश सेवा समर्थित नहीं है।");
    say("Something went wrong. Please try again.", "कुछ गड़बड़ हुई। कृपया फिर कोशिश करें।");
  };
  // works out the next twelve months of notices for the exact place and sends them (assets/reminders-cal.js)
  async function send() {
    const p = readPush();
    p.lang = lang();                                       // notices are in the language of the page when saving
    if (!Object.keys(p.ev).length && !p.daily) throw fail("prefs");
    S.push = p; save();
    await RC.sync();
    try { (await caches.open("rm-meta")).put("/__rm-lang", new Response(p.lang)); } catch (e) { /* the service worker's fallback language */ }
  }
  function placeChanged() { if (SUB) send().catch(() => {}); }   // a new place means new times
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    busy(true);
    try {
      if (!SUB) {
        const p = readPush();
        if (!Object.keys(p.ev).length && !p.daily) throw fail("prefs");
        if (!KEY) throw fail("off");
        const perm = await Notification.requestPermission();
        if (perm !== "granted") { busy(false); return say("Notifications are blocked for this site in the browser's settings. Allow them there, then try again.", "ब्राउज़र की सेटिंग में इस साइट की सूचनाएँ रोकी गई हैं। वहाँ अनुमति दें, फिर दोबारा कोशिश करें।"); }
        const reg = await registration();
        SUB = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) });
        try { await send(); } catch (er) { await SUB.unsubscribe().catch(() => {}); SUB = null; throw er; }
        say("Notifications are on for this browser.", "इस ब्राउज़र में सूचनाएँ चालू हैं।");
      } else {
        await send();
        say("Saved.", "सहेज लिया।");
      }
    } catch (er) { problem(er); }
    busy(false); paintState();
  });
  btn.test.addEventListener("click", async () => {
    if (!SUB) return;
    busy(true);
    try {
      const r = await api("/api/push/test", { method: "POST", body: { endpoint: SUB.endpoint } });
      if (r.ok) say("A test notice was sent. It can take a minute to arrive.", "जाँच की सूचना भेज दी गई। आने में एक मिनट लग सकता है।");
      else say("The push service did not accept the test. Turn notifications off and on again.", "पुश सेवा ने जाँच की सूचना नहीं ली। सूचनाएँ बन्द करके फिर चालू करें।");
    } catch (er) {
      if (er.code === "gone" || er.code === "none") { await SUB.unsubscribe().catch(() => {}); SUB = null; say("This browser's subscription had expired. Turn notifications on again.", "इस ब्राउज़र की सदस्यता समाप्त हो गई थी। सूचनाएँ फिर चालू करें।"); }
      else if (er.code === "slow") say("Only a few tests a day. Please try again tomorrow.", "दिन में कुछ ही जाँच हो सकती हैं। कृपया कल फिर कोशिश करें।");
      else problem(er);
    }
    busy(false); paintState();
  });
  btn.off.addEventListener("click", async () => {
    if (!SUB) return;
    busy(true);
    try { await api("/api/push/unsub", { method: "POST", body: { endpoint: SUB.endpoint } }); } catch (e) { /* the browser side still goes */ }
    await SUB.unsubscribe().catch(() => {});
    try { localStorage.removeItem("rm:refresh"); } catch (e) { /* ignore */ }
    SUB = null; busy(false); paintState();
    say("Notifications are off. Nothing about this browser is kept on the server.", "सूचनाएँ बन्द हैं। इस ब्राउज़र के बारे में सर्वर पर कुछ नहीं रखा गया है।");
  });

  async function initPush() {
    if (!supported) {
      $("[data-rm-unsupported]").hidden = ios && !standalone;      // on iPhone the Home Screen note says it already
      Object.values(btn).forEach((b) => { b.disabled = true; });
      return;
    }
    try { KEY = (await fetch("/api/push/key").then((r) => r.json())).key; } catch (e) { KEY = null; }
    try {
      const reg = await navigator.serviceWorker.getRegistration("/");
      SUB = reg ? await reg.pushManager.getSubscription() : null;
      if (SUB && KEY && !sameKey(SUB, KEY)) { await SUB.unsubscribe().catch(() => {}); SUB = null; }   // the server's key changed
    } catch (e) { SUB = null; }
    if (!KEY) { btn.on.disabled = true; say("Notifications are not set up on this server yet.", "इस सर्वर पर अभी सूचनाएँ शुरू नहीं हुई हैं।"); }
    else if (SUB) {
      say("Notifications are on for this browser.", "इस ब्राउज़र में सूचनाएँ चालू हैं।");
      if (!(Date.now() < +store.get("rm:refresh", "0"))) RC.sync().catch(() => {});   // renew the year of notices when due
    } else if (Notification.permission === "denied") say("Notifications are blocked for this site in the browser's settings.", "ब्राउज़र की सेटिंग में इस साइट की सूचनाएँ रोकी गई हैं।");
    paintState();
  }

  /* ---------- web app manifest (needed to add the site to the iPhone Home Screen) ---------- */
  function manifest() {
    let l = document.querySelector('link[rel="manifest"]');
    if (!l) { l = document.createElement("link"); l.rel = "manifest"; document.head.appendChild(l); }
    l.href = lang() === "hi" ? "/manifest-hi.webmanifest" : "/manifest.webmanifest";
    if (!document.querySelector('link[rel="apple-touch-icon"]')) { const a = document.createElement("link"); a.rel = "apple-touch-icon"; a.href = "/icons/apple-touch-icon.png"; document.head.appendChild(a); }
  }

  function refresh() { paintCal(); preview(); }
  document.addEventListener("langchange", () => { paintPlace(); paintCal(); manifest(); });
  paintPlace(); paintPush(); refresh(); manifest(); initPush();
})();
