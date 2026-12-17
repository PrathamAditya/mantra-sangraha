// Offline support: network-first for everything, falling back to whatever was cached on earlier visits.
const CACHE = "mantra-__VERSION__";
// Stored on install: the home page (also the offline fallback) and the two files every page loads.
// Everything else is cached by the fetch handler below as it is visited, so /japa/, /sadhana/ and any
// reader work offline after one visit. /japa/ is left out on purpose: keeping a first-visit offline
// mala would also need mala.js, about 180 KB raw for everyone, and a mala visit caches both anyway.
const CORE = ["/", "/assets/style.css", "/assets/app.js"];
// each file on its own: one that is missing (or a network error) must not stop the service worker from installing
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== "rm-meta").map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const u = new URL(req.url);
  // API answers and calendar feeds are never cached here
  if (req.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/") || u.pathname.startsWith("/cal/")) return;
  e.respondWith(
    fetch(req).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("/")))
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
    const c = await caches.open(CACHE);
    if (d.type === "drop") {
      await Promise.all(urls.map((u) => c.delete(u)));
      reply({ ok: true, kept: [] });
      return;
    }
    // one file failing (a missing font, a dropped connection) must not lose the others
    const kept = [];
    await Promise.all(urls.map(async (u) => {
      try { const r = await fetch(u, { cache: "reload" }); if (r.ok) { await c.put(u, r); kept.push(u); } } catch (err) { /* skipped */ }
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
