// /app/ (adding the site to a phone, keeping the daily set for reading without a connection) and /offline/ (what can be
// opened now). Built by pages/zz-app.mjs, which writes the list of the daily set into #ap-daily.
(function () {
  "use strict";
  const MS = window.MS, A = window.MSApp;
  const data = document.getElementById("ap-daily");
  if (!MS || !A || !data) return;
  const { store, Lh, T, esc, devNum, toast } = MS;
  const $ = (s) => document.querySelector(s);
  const cfg = JSON.parse(data.textContent);
  const canKeep = "serviceWorker" in navigator && "caches" in window && location.protocol.startsWith("http");

  // the pages of the reader's own: what was read lately and what carries a bookmark
  function own() {
    const recent = store.json("recent", []).map((r) => r.u);
    const marked = Object.keys(store.json("bookmarks", {})).map((id) => (/^gita-\d+$/.test(id) ? `/gita/${id.slice(5)}/` : `/read/${id}/`));
    return [...recent, ...marked].filter((u) => typeof u === "string" && u.startsWith("/") && !u.startsWith("//"));
  }

  function swAsk(msg) {
    return navigator.serviceWorker.ready.then((reg) => new Promise((resolve, reject) => {
      if (!reg.active) return reject(new Error("no service worker"));
      const ch = new MessageChannel(), timer = setTimeout(() => reject(new Error("timeout")), 90000);
      ch.port1.onmessage = (e) => { clearTimeout(timer); resolve(e.data); };
      reg.active.postMessage(msg, [ch.port2]);
    }));
  }
  // six at a time, so a slow connection shows movement and one failure loses little
  async function keepAll(urls, step) {
    const kept = [];
    for (let i = 0; i < urls.length; i += 6) {
      const part = urls.slice(i, i + 6);
      try { const r = await swAsk({ type: "keep", urls: part }); kept.push(...((r && r.kept) || [])); } catch (e) { /* counted as missed */ }
      step(part.length);
    }
    return kept;
  }

  /* ---------- /app/ ---------- */
  const box = $("[data-ap]");
  if (box) {
    // the reader's own kind of phone first and open
    const mine = A.ios ? "ios" : /Android/i.test(navigator.userAgent) ? "android" : "desk";
    const own1 = box.querySelector(`[data-plat="${mine}"]`);
    if (own1) { own1.open = true; own1.parentNode.insertBefore(own1, own1.parentNode.querySelector("[data-plat]")); }
    const paint = () => {
      $("[data-ap-done]").hidden = !A.isApp;
      $("[data-ap-install]").hidden = A.isApp;
      $("[data-ap-prompt]").hidden = !A.canInstall();
    };
    A.onChange(paint); paint();
    $("[data-ap-add]").addEventListener("click", () => A.install());

    const keepBtn = $("[data-ap-keep]"), dropBtn = $("[data-ap-drop]"), status = $("[data-ap-status]");
    const say = (en, hi) => { status.innerHTML = Lh(en, hi); };
    let busy = false;
    async function paintKept() {
      const d = store.json("daily", null);
      // the list is in localStorage; the files are the browser's to clear, so look before promising anything
      const there = !!d && canKeep && !!(await caches.match("/japa/", { cacheName: "mantra-keep" }));
      dropBtn.hidden = !there;
      $("[data-ap-keeplabel]").innerHTML = there ? Lh("Update the saved set", "रखा हुआ संग्रह नया करें") : Lh(`Keep the daily set (about ${cfg.mb} MB)`, `रोज़ का संग्रह रखें (लगभग ${devNum(cfg.mb)} एमबी)`);
      if (there && !busy) {
        const dt = new Date(d.t), safe = !!(navigator.storage && navigator.storage.persisted && await navigator.storage.persisted());
        const on = (l) => dt.toLocaleDateString(l, { day: "numeric", month: "long", year: "numeric" });
        say(`Saved on this device on ${on("en-IN")}.${safe ? " The browser will not clear it to make room." : ""}`,
          `${devNum(on("hi-IN"))} को इस डिवाइस पर रखा गया।${safe ? " जगह कम होने पर भी ब्राउज़र इसे नहीं हटाएगा।" : ""}`);
      }
    }
    if (!canKeep) { keepBtn.disabled = true; say("This browser cannot keep pages for later.", "यह ब्राउज़र पृष्ठ बाद के लिए नहीं रख सकता।"); }
    else paintKept();
    keepBtn.addEventListener("click", async () => {
      if (!navigator.onLine) { say("Connect to the internet to save the set.", "संग्रह रखने के लिए इंटरनेट से जुड़ें।"); return; }
      busy = true; keepBtn.disabled = true; dropBtn.hidden = true;
      A.persist();
      const pages = [...new Set([...cfg.pages, ...own()])];
      let done = 0, total = pages.length + cfg.files.length;
      const step = (n) => { done += n; say(`Saving ${Math.min(done, total)} of ${total}`, `रखा जा रहा है: ${devNum(total)} में से ${devNum(Math.min(done, total))}`); };
      step(0);
      const keptPages = await keepAll(pages, step);
      // then the scripts and stylesheets those pages ask for, read from the copies just saved
      const files = new Set(cfg.files);
      for (const u of keptPages) {
        const r = await caches.match(u, { cacheName: "mantra-keep" });
        if (!r) continue;
        for (const m of (await r.text()).matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css)\?[^"]*)"/g)) files.add(m[1]);
      }
      total = pages.length + files.size;
      const keptFiles = await keepAll([...files], step);
      busy = false; keepBtn.disabled = false;
      // the pages that matter every day must all be there before this says it is saved
      const ok = cfg.pages.every((u) => keptPages.includes(u)) && keptFiles.length >= files.size - 2;
      if (ok) { store.put("daily", { t: Date.now(), pages: keptPages }); await paintKept(); toast(T("Saved for reading without a connection", "बिना इंटरनेट पढ़ने के लिए रखा")); }
      else say("Some pages could not be saved. Check the connection and press again.", "कुछ पृष्ठ नहीं रखे जा सके। इंटरनेट जाँचकर फिर दबाएँ।");
    });
    dropBtn.addEventListener("click", async () => {
      const d = store.json("daily", null); if (!d) return;
      // what the reader saved by hand with "Keep offline" stays
      const byHand = new Set(store.json("offline", []).map((x) => x.u));
      const urls = (d.pages || []).filter((u) => !byHand.has(u));
      try { await swAsk({ type: "drop", urls }); } catch (e) { /* the list still goes */ }
      store.put("daily", null); status.textContent = ""; await paintKept(); toast(T("Removed", "हटा दिया"));
    });
    document.addEventListener("langchange", () => { if (canKeep && !busy) paintKept(); });
  }

  /* ---------- /offline/ (also shown in place of a page that was never saved) ---------- */
  const listEl = $("[data-ap-list]");
  if (listEl) {
    const retry = $("[data-ap-retry]");
    retry.addEventListener("click", () => location.reload());
    if (location.pathname !== "/offline/") addEventListener("online", () => location.reload());
    (async () => {
      if (!canKeep) return;
      const seen = new Set(), rows = [];
      const mine = [...store.json("offline", []), ...store.json("recent", [])];
      for (const x of [...cfg.daily, ...mine, ...cfg.texts]) {
        if (!x || typeof x.u !== "string" || !x.u.startsWith("/") || seen.has(x.u) || x.u === location.pathname) continue;
        seen.add(x.u);
        if (await caches.match(x.u, { ignoreSearch: true })) rows.push(x);
      }
      $("[data-ap-avail]").hidden = !rows.length;
      $("[data-ap-none]").hidden = !!rows.length;
      listEl.innerHTML = rows.map((x) => `<a class="result" href="${esc(x.u)}"><b>${Lh(esc(x.en), esc(x.hi))}</b></a>`).join("");
    })();
  }
})();
