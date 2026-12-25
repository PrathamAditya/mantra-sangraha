// Offline support: network-first for pages and data, cache-first for fonts, deity pictures and icons (they never change
// under the same name), falling back to whatever was cached on earlier visits.
const V = "__VERSION__";   // build.mjs stamps the first __VERSION__ in this file
const CACHE = "mantra-" + V;
// Pages the reader chose to keep offline live in their own cache, which a new version of the site does not delete.
const KEEP = "mantra-keep";
const STATIC = /^\/(?:assets\/fonts|assets\/gods|assets\/orn|icons)\//;
// Stored on install: the home page, the offline page and the files both load, under the same addresses the pages ask for
// (with the version), so the site is usable offline right after the first visit.
// Everything else is cached by the fetch handler below as it is visited, so /japa/, /sadhana/ and any
// reader work offline after one visit. /japa/ is left out on purpose: keeping a first-visit offline
// mala would also need mala.js, about 180 KB raw for everyone, and a mala visit caches both anyway.
const CORE = ["/", "/offline/", ...["style.css", "css/app.css", "css/script.css", "app.js", "pwa.js", "script.js", "app-page.js", "home-data.json"].map((f) => `/assets/${f}?${V}`), "/assets/menu.json",
  ...["eczar-deva-800", "eczar-deva-400", "eczar-latin-600"].map((f) => `/assets/fonts/${f}.woff2`)];
// each file on its own: one that is missing (or a network error) must not stop the service worker from installing
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== KEEP && k !== "rm-meta").map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// a saved copy of a page: the one from the latest visit first, then one the reader kept (which may be older)
const saved = async (req) => (await caches.match(req, { ignoreSearch: true, cacheName: CACHE })) || caches.match(req, { ignoreSearch: true });
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const u = new URL(req.url);
  // API answers and calendar feeds are never cached here
  // audio is served in byte ranges (206), which a cache cannot store; it streams from the network
  if (req.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/") || u.pathname.startsWith("/cal/") || u.pathname.startsWith("/audio/")) return;
  const put = (r) => { if (r.status === 200) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return r; };
  // fonts, pictures, icons, and CSS/JS whose address carries the build version (?v4-...): the cached copy is the same file
  // If the network fails, any copy of the same file will do: a kept page asks for the version it was saved with.
  if (STATIC.test(u.pathname) || /^v\d+-/.test(u.search.slice(1))) { e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(put).catch(async () => (await caches.match(req, { ignoreSearch: true })) || Response.error()))); return; }
  // pages: wait at most 3 seconds for a slow connection, then show the saved copy if there is one (the network answer
  // still updates the cache when it arrives)
  if (req.mode === "navigate") {
    const net = fetch(req).then(put);
    e.respondWith(new Promise((resolve) => {
      let done = false; const ok = (r) => { if (!done && r) { done = true; resolve(r); } };
      const timer = setTimeout(() => saved(req).then(ok), 3000);
      net.then((r) => { clearTimeout(timer); ok(r); }).catch(async () => {
        clearTimeout(timer);
        // a page that was never saved gets the offline page, which lists what can be opened; not some other page
        ok((await saved(req)) || (await caches.match("/offline/")) || Response.error());
      });
    }));
    return;
  }
  e.respondWith(
    fetch(req).then(put)
      // only a page falls back to the home page; a missing script, image or data file must not receive HTML
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === "navigate" ? caches.match("/") : Response.error())))
  );
});

// Keeping a page offline on purpose (the reader's "Keep offline" control, the list on /saved/).
// The page sends {type:"keep"|"drop", urls:[...]} on a MessageChannel and gets {ok, kept} back.
// Only same-site paths are accepted, so nothing from another origin can be pulled into the cache by a message.
self.addEventListener("message", (e) => {
  const d = e.data || {};
  if (d.type !== "keep" && d.type !== "drop") return;
  const port = e.ports && e.ports[0];
  const reply = (m) => { if (port) port.postMessage(m); else if (e.source) e.source.postMessage(m); };
  const urls = [...new Set((Array.isArray(d.urls) ? d.urls : []).filter((u) => typeof u === "string" && u.startsWith("/") && !u.startsWith("//")))];
  if (!urls.length) { reply({ ok: false, kept: [] }); return; }
  e.waitUntil((async () => {
    const c = await caches.open(KEEP);
    if (d.type === "drop") {
      const v = await caches.open(CACHE);
      await Promise.all(urls.map((u) => Promise.all([c.delete(u), v.delete(u)])));
      reply({ ok: true, kept: [] });
      return;
    }
    // one file failing (a missing font, a dropped connection) must not lose the others
    const kept = [];
    await Promise.all(urls.map(async (u) => {
      // one kept copy per file: an older version of the same script or stylesheet is dropped once the new one is here
      try { const r = await fetch(u, { cache: "reload" }); if (r.ok) { await c.delete(u.split("?")[0], { ignoreSearch: true }); await c.put(u, r); kept.push(u); } } catch (err) { /* skipped */ }
    }));
    reply({ ok: kept.length > 0, kept });
  })().catch(() => reply({ ok: false, kept: [] })));
});

// Reminders (see /reminders/ and worker/push.js). Pushes carry no payload: the words are fetched from the site, keyed by a
// hash of this browser's push address, so nothing readable travels through the push service.
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function messages() {
  try {
    const sub = await self.registration.pushManager.getSubscription();
    if (sub) {
      const id = b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sub.endpoint)));
      const r = await fetch("/api/push/msg?id=" + id, { cache: "no-store" });
      const j = await r.json();
      if (j && Array.isArray(j.n) && j.n.length) return j.n.slice(0, 3);
    }
  } catch (e) { /* offline or no subscription: fall through */ }
  // the language the reminders page saved last ("rm-meta" cache, written by assets/reminders.js)
  let hi = false; try { const r = await caches.match("/__rm-lang", { cacheName: "rm-meta" }); hi = !!r && (await r.text()) === "hi"; } catch (e) { /* ignore */ }
  return [hi ? { title: "मन्त्र संग्रह", body: "आज की सूचना देखने के लिए खोलें।", url: "/reminders/", tag: "rm-generic" }
    : { title: "Mantra Sangraha", body: "Open to see today's reminder.", url: "/reminders/", tag: "rm-generic" }];
}
self.addEventListener("push", (e) => {
  e.waitUntil(messages().then((list) => Promise.all(list.map((m) => self.registration.showNotification(m.title, {
    body: m.body, tag: m.tag || "rm", icon: "/icons/icon-192.png", badge: "/icons/badge-96.png", data: { url: m.url || "/" }
  })))));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) if (c.url === url && "focus" in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
// The browser replaced the push address: subscribe again with the same key and move the stored choices to the new address.
self.addEventListener("pushsubscriptionchange", (e) => {
  e.waitUntil((async () => {
    const old = e.oldSubscription;
    let sub = e.newSubscription;
    if (!sub && old && old.options) sub = await self.registration.pushManager.subscribe(old.options);
    if (old && sub && old.endpoint !== sub.endpoint)
      await fetch("/api/push/move", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: old.endpoint, next: sub.endpoint }) });
  })().catch(() => {}));
});
