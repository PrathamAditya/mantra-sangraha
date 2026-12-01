/* Gita audio, verse by verse: one audio file per chapter holding each verse in Sanskrit and then its Hindi meaning,
   with a timing file. The player can play the Sanskrit, the Hindi or both, highlights the verse being read, follows it
   down the page, and keeps playing with the screen locked (it is one continuous track). Needs app.js (window.MS). */
(function () {
  "use strict";
  const MS = window.MS, box = document.querySelector("[data-gaudio]");
  if (!MS || !box) return;
  const { Lh, store, devNum } = MS;
  const ch = +box.dataset.gaudio, next = box.dataset.next || "";
  const verses = [...document.querySelectorAll(".verses > .verse")];
  const bar = document.querySelector("#gplayer");
  const $ = (s) => bar.querySelector(s);
  let audio = null, seg = null, i = 0, follow = true, playing = false, lastSeek = 0;

  const MODES = { both: ["Sanskrit + Hindi", "संस्कृत + हिन्दी"], sa: ["Sanskrit", "संस्कृत"], hi: ["Hindi meaning", "हिन्दी अर्थ"] };
  const RATES = [0.85, 1, 1.15, 1.3];
  let mode = store.get("gmode", "both"); if (!MODES[mode]) mode = "both";
  let rate = +store.get("grate", "1"); if (!RATES.includes(rate)) rate = 1;
  // which parts of verse k are played in this mode: [start, end] pairs in seconds
  const parts = (k) => { const s = seg[k]; return mode === "sa" ? [[s[0], s[1]]] : mode === "hi" ? [[s[2], s[3]]] : [[s[0], s[1]], [s[2], s[3]]]; };
  const vnum = (k) => Lh(`${ch}.${k + 1}`, `${devNum(ch)}.${devNum(k + 1)}`);

  function paint() {
    $("[data-gp-play]").innerHTML = playing ? Lh("Pause", "रोकें") : Lh("Play", "चलाएँ");
    $("[data-gp-play]").setAttribute("aria-pressed", String(playing));
    $("[data-gp-now]").innerHTML = seg ? Lh("Verse ", "श्लोक ") + vnum(i) + Lh(` of ${seg.length}`, ` / ${devNum(seg.length)}`) : Lh("Loading…", "लोड हो रहा है…");
    $("[data-gp-mode]").innerHTML = Lh(MODES[mode][0], MODES[mode][1]);
    $("[data-gp-rate]").innerHTML = Lh(`${rate}×`, `${devNum(rate)}×`);
    verses.forEach((v, k) => v.classList.toggle("playing", k === i && !!seg));
  }
  function show(k) {
    const v = verses[k]; if (!v || !follow) return;
    const r = v.getBoundingClientRect();
    if (r.top < 90 || r.bottom > innerHeight - 110) v.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  }
  function meta() {
    if (!("mediaSession" in navigator) || !window.MediaMetadata) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: MS.T(`Bhagavad Gita ${ch}.${i + 1}`, `श्रीमद्भगवद्गीता ${devNum(ch)}.${devNum(i + 1)}`), artist: MS.T("Mantra Sangraha", "मन्त्र संग्रह"), album: MS.T(`Chapter ${ch}`, `अध्याय ${devNum(ch)}`) });
  }
  function seekTo(k, partIdx = 0) {
    i = Math.max(0, Math.min(seg.length - 1, k));
    audio.currentTime = parts(i)[partIdx][0]; lastSeek = Date.now();
    paint(); show(i); meta();
  }
  // the parts this mode plays, in order; anything between them that is longer than a natural pause is skipped
  let allowed = [];
  const plan = () => { allowed = seg ? seg.flatMap((s, k) => parts(k).map(([a, b]) => ({ k, a, b }))) : []; };
  function onTime() {
    if (!seg || Date.now() - lastSeek < 250) return;
    const t = audio.currentTime, e = allowed.find((x) => x.b > t - 0.05);
    if (!e) { end(); return; }
    if (t >= e.a - 0.05) { if (e.k !== i) { i = e.k; paint(); show(i); meta(); } return; }
    if (e.a - t > 1.6) { audio.currentTime = e.a - 0.5; lastSeek = Date.now(); }
  }
  function end() {
    audio.pause(); playing = false; paint();
    if (next && store.get("gnext", "0") === "1") location.href = next + "#listen";
  }
  async function open() {
    document.body.classList.add("listening");
    bar.hidden = false;
    if (!audio) {
      paint();
      try { const r = await fetch(`/audio/gita/${ch}.json`); seg = (await r.json()).seg; }
      catch (e) { MS.toast(MS.T("The audio could not be loaded. Check your connection.", "ऑडियो लोड नहीं हुआ। इंटरनेट जाँचें।")); return; }
      audio = new Audio(`/audio/gita/${ch}.mp3`); audio.preload = "auto"; audio.playbackRate = rate;
      audio.addEventListener("timeupdate", onTime);
      audio.addEventListener("ended", end);
      audio.addEventListener("play", () => { playing = true; paint(); });
      audio.addEventListener("pause", () => { playing = false; paint(); });
      if ("mediaSession" in navigator) {
        navigator.mediaSession.setActionHandler("play", () => audio.play());
        navigator.mediaSession.setActionHandler("pause", () => audio.pause());
        navigator.mediaSession.setActionHandler("previoustrack", () => seekTo(i - 1));
        navigator.mediaSession.setActionHandler("nexttrack", () => seekTo(i + 1));
      }
      const cur = verses.findIndex((v) => v.classList.contains("cur"));
      await new Promise((res) => { if (audio.readyState >= 1) res(); else audio.addEventListener("loadedmetadata", res, { once: true }); });
      plan(); seekTo(cur > 0 ? cur : 0);
    }
    audio.play().catch(() => {}); paint();
  }
  function close() { if (audio) audio.pause(); bar.hidden = true; document.body.classList.remove("listening"); verses.forEach((v) => v.classList.remove("playing")); }

  document.querySelectorAll("[data-gaudio-open]").forEach((b) => b.addEventListener("click", open));
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.matches("[data-gp-play]")) { if (!audio) open(); else if (audio.paused) { follow = true; audio.play(); } else audio.pause(); }
    else if (b.matches("[data-gp-prev]") && seg) seekTo(i - 1);
    else if (b.matches("[data-gp-next]") && seg) seekTo(i + 1);
    else if (b.matches("[data-gp-mode]")) { const ks = Object.keys(MODES); mode = ks[(ks.indexOf(mode) + 1) % ks.length]; store.set("gmode", mode); plan(); if (seg) seekTo(i); paint(); }
    else if (b.matches("[data-gp-rate]")) { rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; store.set("grate", String(rate)); if (audio) audio.playbackRate = rate; paint(); }
    else if (b.matches("[data-gp-close]")) close();
  });
  const nx = $("[data-gp-cont]");
  if (nx) { nx.checked = store.get("gnext", "0") === "1"; nx.addEventListener("change", () => store.set("gnext", nx.checked ? "1" : "0")); }
  // tap a verse while listening to jump to it
  verses.forEach((v, k) => v.addEventListener("click", () => { if (seg && document.body.classList.contains("listening")) { follow = true; seekTo(k); if (audio.paused) audio.play(); } }));
  // stop following the verse if the reader scrolls away by hand; pressing play again resumes following
  addEventListener("wheel", () => { follow = false; }, { passive: true });
  addEventListener("touchmove", () => { follow = false; }, { passive: true });
  document.addEventListener("langchange", paint);
  if (location.hash === "#listen") open();
})();
