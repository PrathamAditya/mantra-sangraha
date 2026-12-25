/* /dhyana/: the meditation timer. A bell at the start and three at the end (made here with Web Audio, no file to load), one in
   between if asked for; while it runs the whole screen is a still lamp (Gita 6.19). The minutes sat are kept in this browser only
   (localStorage "dhyana": {"YYYY-MM-DD": minutes}); there are no streaks and nothing is sent. Needs app.js (window.MS). */
(function () {
  "use strict";
  const MS = window.MS, form = document.querySelector("[data-dh]");
  if (!MS || !form) return;
  const { Lh, T, store, devNum } = MS, $ = (s, r = document) => r.querySelector(s);
  const pad = (n) => String(n).padStart(2, "0"), key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  /* ---------- the bell: the partials of a struck bronze bell, each dying away at its own pace; two close tones beat slowly ---------- */
  let AC = null;
  const PART = [[0.5, 0.5, 9], [1, 0.8, 7], [1.004, 0.5, 7], [1.19, 0.32, 5], [1.5, 0.2, 3.6], [2, 0.34, 3.2], [2.52, 0.14, 2.2], [3.01, 0.1, 1.6], [4.17, 0.07, 0.9]];
  function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; } return AC; }
  function bell(out, at, gain) {
    PART.forEach(([r, a, d]) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.frequency.value = 262 * r;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(a * gain, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g); g.connect(out); o.start(at); o.stop(at + d + 0.1);
    });
  }
  const bus = () => { const g = AC.createGain(); g.gain.value = 0.22; g.connect(AC.destination); return g; };
  $("[data-dh-hear]").addEventListener("click", () => { if (audio()) bell(bus(), AC.currentTime + 0.05, 1); });

  /* ---------- the record ---------- */
  const log = (m) => { const d = store.json("dhyana", {}), k = key(new Date()); d[k] = (+d[k] || 0) + m; store.put("dhyana", d); paintRec(); };
  function totals() {
    const d = store.json("dhyana", {}), now = new Date(); let week = 0;
    for (let i = 0; i < 7; i++) week += +d[key(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))] || 0;
    return { today: +d[key(now)] || 0, week, days: Object.keys(d).length };
  }
  function paintRec() {
    const t = totals(), el = $("[data-dh-rec]"); el.hidden = !t.days;
    if (t.days) el.innerHTML = Lh(`Today ${t.today} min. Last seven days ${t.week} min. Kept in this browser.`, `आज ${t.today} मिनट। पिछले सात दिन ${t.week} मिनट। यह लेखा इसी ब्राउज़र में रहता है।`);
  }
  paintRec(); addEventListener("storage", paintRec);
  // the last choice is offered again
  const last = store.json("dhyana:set", null);
  if (last) for (const n of ["min", "mid"]) { const r = form.querySelector(`[name="${n}"][value="${last[n]}"]`); if (r) r.checked = true; }

  /* ---------- sitting ---------- */
  let lock = null, run = null;
  const wake = async () => { try { if (run && !lock && "wakeLock" in navigator && document.visibilityState === "visible") { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } } catch (e) { lock = null; } };
  const left = () => Math.max(0, run.end - Date.now());
  function begin(min, mid) {
    const dlg = document.createElement("dialog"); dlg.className = "paath dh-dlg"; dlg.setAttribute("aria-label", T("Meditation", "ध्यान"));
    dlg.innerHTML = `<div class="dh-in"><div class="dh-lamp" aria-hidden="true">${$(".foot-diya").innerHTML}</div><div class="dh-say">${$("[data-dh-flame]").innerHTML}</div><p class="dh-left" role="timer" hidden></p>
      <p class="dh-ctl"><button type="button" class="btn" data-dh-show aria-pressed="false">${Lh("Show time left", "शेष समय दिखाएँ")}</button><button type="button" class="btn" data-dh-end>${Lh("End now", "अभी समाप्त करें")}</button></p></div>`;
    document.body.appendChild(dlg);
    run = { dlg, start: Date.now(), end: Date.now() + min * 60000, min, show: false, out: null };
    // every bell is set at the start, on the audio clock, so a slow timer cannot delay it
    if (audio()) {
      const o = run.out = bus(), t = AC.currentTime + 0.1, s = min * 60; bell(o, t, 1);
      if (mid === "half") bell(o, t + s / 2, 0.55);
      if (mid === "5") for (let m = 5; m < min; m += 5) bell(o, t + m * 60, 0.55);
      [0, 3.2, 6.4].forEach((x) => bell(o, t + s + x, 1));
    }
    const calm = () => { dlg.classList.remove("quiet"); clearTimeout(run && run.q); if (run) run.q = setTimeout(() => dlg.classList.add("quiet"), 12000); };
    ["pointermove", "pointerdown", "keydown", "focusin"].forEach((ev) => dlg.addEventListener(ev, calm)); calm();
    dlg.addEventListener("click", (e) => {
      if (e.target.closest("[data-dh-close]")) return dlg.close();
      if (e.target.closest("[data-dh-end]")) return finish(false);
      const b = e.target.closest("[data-dh-show]"); if (b) { run.show = !run.show; b.setAttribute("aria-pressed", String(run.show)); b.innerHTML = run.show ? Lh("Hide time left", "शेष समय छिपाएँ") : Lh("Show time left", "शेष समय दिखाएँ"); tick(); }
    });
    dlg.addEventListener("cancel", (e) => { if (run && !run.done) { e.preventDefault(); finish(false); } });
    dlg.addEventListener("close", () => { if (run && !run.done) finish(false); if (run) { clearInterval(run.t); clearTimeout(run.q); } run = null; if (lock) { lock.release().catch(() => {}); lock = null; } dlg.remove(); });
    dlg.showModal(); wake(); run.t = setInterval(tick, 500); tick();
  }
  function tick() {
    if (!run || run.done) return;
    const ms = left(), el = $(".dh-left", run.dlg), s = Math.ceil(ms / 1000), txt = `${Math.floor(s / 60)}:${pad(s % 60)}`;
    el.hidden = !run.show; if (run.show && el.dataset.t !== txt) { el.dataset.t = txt; el.innerHTML = Lh(txt, txt); }
    if (!ms) finish(true);
  }
  function finish(whole) {
    if (!run || run.done) return;
    run.done = true; clearInterval(run.t); clearTimeout(run.q);
    if (!whole && run.out) run.out.disconnect();   // silences the bells still to come
    const sat = whole ? run.min : Math.floor((Date.now() - run.start) / 60000);
    if (!whole && sat < 1) return run.dlg.close();
    log(sat); const t = totals();
    run.dlg.classList.remove("quiet"); run.dlg.classList.add("over");
    $(".dh-say", run.dlg).innerHTML = `<h2>${Lh(`You sat for ${sat} minute${sat > 1 ? "s" : ""}`, `आप ${sat} मिनट बैठे`)}</h2><p>${Lh(`Last seven days: ${t.week} minutes.`, `पिछले सात दिन: ${t.week} मिनट।`)}</p>`;
    $(".dh-left", run.dlg).hidden = true;
    $(".dh-ctl", run.dlg).innerHTML = `<button type="button" class="btn primary" data-dh-close>${Lh("Close", "बन्द करें")}</button>`;
    $("[data-dh-close]", run.dlg).focus();
  }
  document.addEventListener("visibilitychange", () => { if (run && document.visibilityState === "visible") { wake(); tick(); } });
  form.addEventListener("submit", (e) => { e.preventDefault(); const min = +form.min.value || 10, mid = form.mid.value; store.put("dhyana:set", { min, mid }); begin(min, mid); });
})();
