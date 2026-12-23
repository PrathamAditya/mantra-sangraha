/* Mantra Sangraha: the japa mala (window.Mala).
   A 108-bead mala drawn in SVG. It is mounted on /japa/ and opens as a full-screen dialog over any page that loads
   this file: buttons with data-act="japa" inside a mantra card (.mcard[data-id]), or any element with
   data-mala-open='{"id":"gayatri-mantra","target":1}', open it. /japa/?m=<mantraId>&target=<malas> preselects both.

   localStorage keys (dates are the visitor's local date, "YYYY-MM-DD"):
     japacount     {mantraId: running count}             all-time count per mantra; beads in the current mala = count % 108
     japalog       {"YYYY-MM-DD": total for the day}     all mantras together (the 7-day bars and account sync use it)
     japadays      {"YYYY-MM-DD": {mantraId: count}}     per mantra per day (the sadhana tracker reads it for anushthans)
     japaMantra    last mantra chosen on /japa/ (a plain string, as before)
     mala          {mat, sound, haptic, quarter, awake, hints, hide}   settings
     mala:session  {id, n0, t0, act, last, target, done} the current sitting; this device only, never synced
   Every bead writes japacount, japalog and japadays at once. When two copies are merged (account sync), take the
   larger number per mantra (japacount), per date (japalog) and per date and mantra (japadays); never add them.
   After each change the document gets a "mala:count" event, detail {id, total, today, delta}. */
(function () {
  "use strict";
  if (window.Mala) return;
  const doc = document, root = doc.documentElement;
  const SRC = (doc.currentScript && doc.currentScript.src) || "";
  const VER = SRC.split("?")[1] || "";

  /* ---------- small helpers (MS from app.js when it is there) ---------- */
  const MS = window.MS || null;
  const raw = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage full or blocked */ } },
    json(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  };
  const store = {
    get: (k, d) => raw.get(k, d), set: (k, v) => raw.set(k, v), json: (k, d) => raw.json(k, d),
    put(k, v) { if (MS && MS.store && MS.store.put) MS.store.put(k, v); else raw.set(k, JSON.stringify(v)); }
  };
  const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  const lang = () => (root.getAttribute("data-lang") === "hi" ? "hi" : "en");
  const T = (en, hi) => (lang() === "hi" ? hi : en);
  const DIG = "०१२३४५६७८९";
  const devNum = (s) => String(s).replace(/\d/g, (d) => DIG[d]);
  const group = (n) => Math.round(n).toLocaleString("en-IN");
  const N = (n) => (lang() === "hi" ? devNum(group(n)) : group(n));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const hiDigits = (s) => String(s).replace(/(<[^>]*>)|(?<![A-Za-z\d])\d+/g, (m, tag) => tag || devNum(m));
  const Lh = (en, hi) => `<span class="l-en">${en}</span><span class="l-hi" lang="hi">${hiDigits(hi)}</span>`;
  const $ = (s, r = doc) => r.querySelector(s);
  const $$ = (s, r = doc) => [...r.querySelectorAll(s)];
  const dkey = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const today = () => dkey(new Date());
  const now = () => Date.now();
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canVibrate = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
  const coarse = () => matchMedia("(pointer: coarse)").matches;
  const fmtTime = (ms) => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    const t = (h ? h + ":" + String(m).padStart(2, "0") : String(m)) + ":" + String(x).padStart(2, "0"); return lang() === "hi" ? devNum(t) : t; };
  const MALA = 108;

  /* ---------- settings ---------- */
  const DEF = { mat: "rudraksha", sound: false, haptic: true, quarter: true, awake: raw.get("japa:awake", "1") === "1", hints: true, hide: false };
  const settings = () => Object.assign({}, DEF, obj(store.json("mala", {})));
  function setSetting(k, v) { const s = obj(store.json("mala", {})); s[k] = v; store.put("mala", s); }

  /* ---------- bead materials ---------- */
  // shape: [half-length along the thread, half-width across it]; colours live in mala.css (data-mat)
  const MATS = {
    rudraksha:    { en: "Rudraksha", hi: "रुद्राक्ष", s: [3.65, 3.65] },
    tulsi:        { en: "Tulsi", hi: "तुलसी", s: [3.3, 2.7] },
    sphatik:      { en: "Sphatik (crystal)", hi: "स्फटिक", s: [3.5, 3.5] },
    chandan:      { en: "Chandan (sandalwood)", hi: "चन्दन", s: [3.5, 3.5] },
    raktachandan: { en: "Red sandalwood", hi: "रक्तचन्दन", s: [3.5, 3.5] },
    kamalgatta:   { en: "Kamalgatta (lotus seed)", hi: "कमलगट्टा", s: [3.7, 3.0] }
  };
  // Tantrasara 1.75: "vaishnave tulasimala" (a tulsi mala for Vaishnava mantras)
  const VAISHNAVA = ["vishnu", "krishna", "rama", "narasimha"];

  /* ---------- the mantras ---------- */
  let DATA = null, DATA_P = null;
  function pageData() { try { const el = $("#page-data"); if (el) return JSON.parse(el.textContent); } catch (e) {} return (window.MS && window.MS.homeData) || null; }
  function indexData(list) {
    const byId = {}; list.forEach((m) => { byId[m.id] = m; });
    return { list, byId };
  }
  function fromCards(pd) {
    // what a page already has: page-data mantras {id: {en, hi, sa}} or the mantra cards
    const out = [];
    const mm = pd && pd.mantras ? pd.mantras : {};
    for (const [id, m] of Object.entries(mm)) out.push({ id, en: m.en, hi: m.hi, sa: m.sa });
    if (!out.length) $$(".mcard[data-id]").forEach((c) => { const sa = $(".sa", c); out.push({ id: c.dataset.id, en: ($("h3 .l-en", c) || {}).textContent || c.dataset.id, hi: ($("h3 .l-hi", c) || {}).textContent || "", sa: sa ? sa.innerText : "", g: c.dataset.god }); });
    return out;
  }
  function loadData() {
    if (DATA) return Promise.resolve(DATA);
    if (DATA_P) return DATA_P;
    const pd = pageData();
    if (pd && Array.isArray(pd.mala)) { DATA = indexData(pd.mala); return Promise.resolve(DATA); }
    DATA_P = fetch("/assets/mala-mantras.json" + (VER ? "?" + VER : ""), { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("http " + r.status))))
      .then((list) => (DATA = indexData(list)))
      .catch(() => (DATA = indexData(fromCards(pd))));
    return DATA_P;
  }
  // quick record before the full list arrives
  function quick(id) { const pd = pageData(); const l = fromCards(pd); return l.find((m) => m.id === id) || null; }
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[‌‍]/g, "")
    .replace(/[।॥,.;:!?'"“”‘’()\-–—|/]/g, " ").replace(/ँ/g, "ं")
    .replace(/x/g, "ks").replace(/w/g, "v").replace(/([a-z])\1+/g, "$1").replace(/h/g, "")   // loose roman spelling, as the site search
    .replace(/\s+/g, " ").trim();

  /* ---------- counts ---------- */
  // Each read checks the stored string, so a change by another tab or by the account sync is always seen; the parsed
  // object is reused only while the string is unchanged (japadays grows by a line a day and is parsed once, not per bead).
  const JC = {};
  function jget(k) {
    let s = null; try { s = localStorage.getItem(k); } catch (e) { /* blocked */ }
    const c = JC[k]; if (c && c.s === s) return c.v;
    let v; try { v = obj(JSON.parse(s)); } catch (e) { v = {}; }
    JC[k] = { s, v }; return v;
  }
  function jset(k, v) { const s = JSON.stringify(v); raw.set(k, s); JC[k] = { s, v }; }
  const countOf = (id) => +(jget("japacount")[id] || 0);
  function write(id, delta, day) {
    const c = jget("japacount"); c[id] = Math.max(0, (+c[id] || 0) + delta); jset("japacount", c);
    const jd = jget("japadays"); const dd = obj(jd[day]); dd[id] = Math.max(0, (+dd[id] || 0) + delta);
    if (!dd[id]) delete dd[id]; if (Object.keys(dd).length) jd[day] = dd; else delete jd[day]; jset("japadays", jd);
    // japalog last, through MS.store.put, which marks the synced state as changed (the push reads every synced key)
    const lg = jget("japalog"); lg[day] = Math.max(0, (+lg[day] || 0) + delta);
    if (MS && MS.store && MS.store.put) { MS.store.put("japalog", lg); JC.japalog = null; } else jset("japalog", lg);
    const total = c[id];
    try { doc.dispatchEvent(new CustomEvent("mala:count", { detail: { id, total, today: +lg[today()] || 0, delta } })); } catch (e) { /* old browsers */ }
    return total;
  }
  function resetCount(id) { const c = jget("japacount"); c[id] = 0; jset("japacount", c); const lg = jget("japalog"); if (MS && MS.store && MS.store.put) { MS.store.put("japalog", lg); JC.japalog = null; } }
  const todayAll = () => +(jget("japalog")[today()] || 0);
  const todayOf = (id) => +(obj(jget("japadays")[today()])[id] || 0);

  /* ---------- the sitting (session) ---------- */
  const GAP = 90e3, NEWSIT = 3 * 3600e3;
  const getSit = () => store.json("mala:session", null);
  const putSit = (s) => raw.set("mala:session", JSON.stringify(s));
  function freshSit(id, n, target) { return { id, n0: n, t0: now(), act: 0, last: 0, target: target || 0, done: false }; }
  function sitFor(id, n) {
    let s = getSit();
    if (!s || s.id !== id || n < s.n0 || (s.last && now() - s.last > NEWSIT)) { s = freshSit(id, n, s && s.id === id && !(s.last && now() - s.last > NEWSIT) ? s.target : 0); putSit(s); }
    return s;
  }
  const sitTime = (s) => (s ? s.act + (s.last && now() - s.last < GAP ? now() - s.last : 0) : 0);

  /* ---------- feedback: vibration, bell, wake lock ---------- */
  function buzz(p) { if (canVibrate && settings().haptic) { try { navigator.vibrate(p); } catch (e) { /* ignore */ } } }
  const PAT = { bead: 12, quarter: [40, 70, 40], mala: [160, 90, 160, 90, 420], target: [260, 140, 260, 140, 260, 140, 700] };
  let AC = null;
  function bell(times = 1) {
    if (!settings().sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === "suspended") AC.resume();
      for (let k = 0; k < times; k++) {
        const t0 = AC.currentTime + 0.02 + k * 1.6, out = AC.createGain();
        out.gain.value = 0.16; out.connect(AC.destination);
        // a small bowl-like bell: a few inharmonic partials, each fading on its own
        [[1, 1, 3.2], [2.01, 0.42, 2.2], [2.76, 0.3, 1.7], [4.07, 0.14, 1.1], [5.43, 0.07, 0.7]].forEach(([r, a, d]) => {
          const o = AC.createOscillator(), g = AC.createGain();
          o.type = "sine"; o.frequency.value = 392 * r;
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(a, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
          o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + d + 0.05);
        });
      }
    } catch (e) { /* no audio */ }
  }
  const wake = { lock: null, want: new Set(),
    async sync() {
      const on = this.want.size > 0 && doc.visibilityState === "visible";
      try {
        if (on && !this.lock && "wakeLock" in navigator) { this.lock = await navigator.wakeLock.request("screen"); this.lock.addEventListener("release", () => { this.lock = null; }); }
        else if (!on && this.lock) { const l = this.lock; this.lock = null; await l.release(); }
      } catch (e) { this.lock = null; }
    },
    on(k) { this.want.add(k); this.sync(); }, off(k) { this.want.delete(k); this.sync(); }
  };
  doc.addEventListener("visibilitychange", () => wake.sync());

  /* ---------- Back button closes the dialog and eyes-closed mode ---------- */
  const layers = []; let skipPop = 0;
  function pushLayer(onPop) { const L = { onPop }; layers.push(L); try { history.pushState({ mala: layers.length }, ""); } catch (e) { /* ignore */ } return L; }
  function dropLayer(L) {
    const i = layers.indexOf(L); if (i < 0) return;
    layers.splice(i, 1);
    if (i === layers.length) { skipPop++; history.back(); }
  }
  addEventListener("popstate", () => {
    if (skipPop) { skipPop--; return; }
    const L = layers.pop(); if (L) L.onPop();
  });

  /* ---------- geometry of the drawn mala ---------- */
  const R = 132, S = 2.6, U = 360 / (MALA + S), H = 90;   // ring radius, sumeru slot (in beads), degrees per bead, hold point (bottom)
  const rad = (d) => (d * Math.PI) / 180;
  const beadAngle = (i) => (S / 2 + i - 0.5) * U;           // i = 1..108, in the ring's own frame; the sumeru is at 0
  function beadShape(cls, x, y, deg, s, k = 1) {
    const [a, b] = s;
    return a === b ? `<circle class="${cls}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(a * k).toFixed(2)}"/>`
      : `<ellipse class="${cls}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="${(a * k).toFixed(2)}" ry="${(b * k).toFixed(2)}" transform="rotate(${(deg + 90).toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`;
  }
  function svgFor(uid, mat) {
    const M = MATS[mat] || MATS.rudraksha;
    const grad = (id) => `<radialGradient id="${id}" cx="50%" cy="50%" r="50%"><stop offset="0" class="ml-s0"/><stop offset=".62" class="ml-s1"/><stop offset="1" class="ml-s2"/></radialGradient>`;
    let beads = "";
    for (let i = 1; i <= MALA; i++) { const a = beadAngle(i); beads += beadShape("ml-b", R * Math.cos(rad(a)), R * Math.sin(rad(a)), a, M.s); }
    // sumeru with its cap and tassel, pointing outwards from the ring at angle 0
    const t0 = R + 6.4;
    const strands = [-3.2, -1.6, 0, 1.6, 3.2].map((d) => `<path d="M${t0 + 9} ${(d * 0.35).toFixed(2)}L${t0 + 30} ${(d * 1.25).toFixed(2)}"/>`).join("");
    const sumeru = `<g class="ml-su"><circle class="ml-sb" cx="${R}" cy="0" r="6.4" fill="url(#${uid}-g)"/>
<path class="ml-cap" d="M${t0 - 0.6} -2.3h5.2l1.6 1.1v2.4l-1.6 1.1h-5.2z"/>
<path class="ml-tas" d="M${t0 + 6} -1.8L${t0 + 31} -5.4Q${t0 + 33} 0 ${t0 + 31} 5.4L${t0 + 6} 1.8z"/><g class="ml-str">${strands}</g>
<path class="ml-band" d="M${t0 + 8.6} -2.4v4.8"/></g>`;
    const hold = beadShape("ml-hb", R, 0, 0, M.s, 1.55);
    // direction of travel, drawn inside the ring at the hold point; mirrored when the mala turns
    const ri = R - 14, a1 = rad(H - 10), a2 = rad(H + 10);
    const arc = `M${(ri * Math.cos(a2)).toFixed(2)} ${(ri * Math.sin(a2)).toFixed(2)}A${ri} ${ri} 0 0 0 ${(ri * Math.cos(a1)).toFixed(2)} ${(ri * Math.sin(a1)).toFixed(2)}`;
    const ah = (() => { const x = ri * Math.cos(a1), y = ri * Math.sin(a1); return `M${(x - 1.2).toFixed(2)} ${(y - 3.6).toFixed(2)}L${(x + 0.4).toFixed(2)} ${(y + 0.15).toFixed(2)}L${(x - 3.4).toFixed(2)} ${(y + 1.4).toFixed(2)}`; })();
    return `<svg class="ml-svg" viewBox="-170 -170 340 340" aria-hidden="true" focusable="false"><defs>${grad(uid + "-g")}</defs>
<g class="ml-dir"><path d="${arc}"/><path d="${ah}"/><path class="ml-tick" d="M0 ${R - 9.5}v-5"/></g>
<g class="ml-ring"><circle class="ml-th" r="${R}"/><g class="ml-bs" fill="url(#${uid}-g)">${beads}</g>${sumeru}</g>
<g class="ml-hold"><g fill="url(#${uid}-g)">${hold}</g>${beadShape("ml-hr", R, 0, 0, M.s.map((v) => v * 1.55 + 2.2))}</g></svg>`;
  }

  /* ---------- an instance: one mala on the page or in the dialog ---------- */
  let UID = 0, lastKeyAt = 0;
  const INST = [];
  function Inst(el, opts) {
    this.el = el; this.mode = opts.mode || "page"; this.uid = "ml" + ++UID;
    this.id = opts.id || ""; this.m = null; this.n = 0; this.undo = []; this.counted = [];
    this.msg = ""; this.msgT = 0; this.tick = 0; this.eyes = null;
    INST.push(this);
    this.build();
  }
  const P = Inst.prototype;

  P.html = function () {
    const st = settings(), dlg = this.mode === "dialog";
    const chips = [1, 3, 5, 11, 21, 108].map((n) => `<button type="button" class="ml-chip" data-t="${n}" aria-pressed="false">${Lh(String(n), devNum(n))}</button>`).join("");
    const mats = Object.entries(MATS).map(([k, m]) => `<label class="ml-mat" data-mat="${k}"><input type="radio" name="${this.uid}-mat" value="${k}"${st.mat === k ? " checked" : ""}><i aria-hidden="true"></i><span>${Lh(esc(m.en), esc(m.hi))}</span></label>`).join("");
    const tg = (k, en, hi) => `<label class="ml-tg"><input type="checkbox" data-set="${k}"${st[k] ? " checked" : ""}> <span>${Lh(en, hi)}</span></label>`;
    return `<div class="ml-mantra" data-ml="mantra">
  <div class="ml-mtop"><p class="ml-mname" data-ml="name"></p><button type="button" class="ml-change" data-ml="change" aria-expanded="false">${Lh("Change mantra", "मन्त्र बदलें")}</button></div>
  <p class="ml-sa sa" lang="sa" data-ml="sa"></p><p class="ml-rom rom" data-ml="rom"></p>
  <div class="ml-mmore"><button type="button" class="ml-link" data-ml="meantoggle" aria-expanded="false">${Lh("Meaning", "अर्थ")}</button><a class="ml-link" data-ml="page" href="/mantra/">${Lh("Mantra page", "मन्त्र का पृष्ठ")}</a></div>
  <p class="ml-mean" data-ml="mean" hidden></p>
</div>
<div class="ml-pick" data-ml="pick" hidden>
  <label class="ml-search"><span class="ml-vh">${Lh("Find a mantra", "मन्त्र खोजें")}</span><input type="search" data-ml="q" autocomplete="off" spellcheck="false"></label>
  <div class="ml-plist" data-ml="plist" role="list"></div>
  <p class="ml-pempty muted" data-ml="pempty" hidden>${Lh("Nothing matches. Try another spelling.", "कुछ नहीं मिला। दूसरी वर्तनी आज़माएँ।")}</p>
  <button type="button" class="btn ml-pclose" data-ml="pclose">${Lh("Close", "बन्द करें")}</button>
</div>
<div class="ml-colA">
<div class="ml-stage" data-ml="stage">
  <button type="button" class="ml-tap" data-ml="tap" aria-label="${esc(T("Count a bead", "एक मनका गिनें"))}" aria-describedby="${this.uid}-now ${this.uid}-how">
    <span class="ml-art" data-ml="art"></span>
    <span class="ml-mid" aria-hidden="true"><span class="ml-cm" data-ml="cmala"></span> <span class="ml-cn" data-ml="cn">0</span> <span class="ml-co">${Lh("of 108", "१०८ में से")}</span></span>
  </button>
  <p class="ml-msg" data-ml="msg" aria-hidden="true"></p>
  <p class="ml-vh" id="${this.uid}-now" data-ml="now"></p>
  <p class="ml-vh" id="${this.uid}-how">${Lh("Space, Enter, Right arrow or Page Down also count. Left arrow, Page Up or Backspace undo.", "स्पेस, एण्टर, दायाँ तीर या पेज-डाउन से भी गिनती होती है। बायाँ तीर, पेज-अप या बैकस्पेस से पिछली गिनती हटती है।")}</p>
</div>
<div class="ml-ctl">
  <button type="button" class="btn ml-undo" data-ml="undo">${Lh("Undo", "एक कम करें")}</button>
  <button type="button" class="btn primary ml-eyesbtn" data-ml="eyes">${Lh("Eyes closed", "आँखें बन्द करके")}</button>
</div>
<dl class="ml-stats">
  <div><dt>${Lh("Today", "आज")}</dt><dd data-ml="today"></dd></div>
  <div><dt>${Lh("This mantra", "यह मन्त्र")}</dt><dd data-ml="total"></dd></div>
  <div><dt>${Lh("This sitting", "यह बैठक")}</dt><dd data-ml="sit"></dd></div>
</dl>
</div>
<div class="ml-target">
  <p class="ml-h">${Lh("Sankalp for this sitting", "इस बैठक का संकल्प")} <small class="muted">${Lh("(malas)", "(माला)")}</small></p>
  <div class="ml-chips" role="group" aria-label="${esc(T("Number of malas", "माला की संख्या"))}"><button type="button" class="ml-chip" data-t="0" aria-pressed="true">${Lh("None", "कोई नहीं")}</button>${chips}<button type="button" class="ml-chip" data-t="other" aria-pressed="false">${Lh("Other", "अन्य")}</button></div>
  <form class="ml-other" data-ml="other" hidden><label><span class="ml-vh">${Lh("Number of malas", "माला की संख्या")}</span><input type="number" min="1" max="1008" step="1" inputmode="numeric" data-ml="otherin"></label><button type="submit" class="btn">${Lh("Set", "रखें")}</button></form>
  <div class="ml-prog" data-ml="prog" hidden><div class="ml-bar"><i data-ml="bar"></i></div><p data-ml="progtxt"></p></div>
</div>
${dlg ? `<button type="button" class="ml-link ml-settoggle" data-ml="settoggle" aria-expanded="false">${Lh("Settings", "सेटिंग")}</button>` : ""}
<div class="ml-set" data-ml="set"${dlg ? " hidden" : ""}>
  ${dlg ? "" : `<h2 class="ml-h2">${Lh("Settings", "सेटिंग")}</h2>`}
  <fieldset class="ml-mats"><legend>${Lh("Beads", "मनके")}</legend>${mats}</fieldset>
  <p class="ml-matnote small muted" data-ml="matnote" hidden></p>
  <div class="ml-tgs">
    ${tg("haptic", "Vibrate on each bead", "हर मनके पर कम्पन")}
    ${tg("quarter", "A stronger pulse every 27 beads", "हर २७ मनकों पर तेज़ कम्पन")}
    ${tg("sound", "A soft bell at the end of each mala", "हर माला पूरी होने पर धीमी घण्टी")}
    ${tg("awake", "Keep the screen on while counting", "गिनते समय स्क्रीन चालू रखें")}
    ${tg("hints", "Show hints in eyes-closed mode", "आँखें बन्द वाले दृश्य में संकेत दिखाएँ")}
  </div>
  ${canVibrate ? "" : `<p class="small muted">${Lh("This device or browser cannot vibrate. Your count is kept all the same.", "यह डिवाइस या ब्राउज़र कम्पन नहीं कर सकता। आपकी गिनती फिर भी रखी जाती है।")}</p>`}
  <p class="ml-reset"><button type="button" class="ml-link" data-ml="reset">${Lh("Start this mantra’s count from zero", "इस मन्त्र की गिनती शून्य से शुरू करें")}</button></p>
  <p class="ml-resetq" data-ml="resetq" hidden><span data-ml="resettxt"></span> <button type="button" class="btn" data-ml="resetyes">${Lh("Yes, start again", "हाँ, फिर से शुरू करें")}</button> <button type="button" class="btn ghost" data-ml="resetno">${Lh("Keep it", "रहने दें")}</button></p>
</div>
${dlg ? `<p class="ml-more small"><a href="/japa/" data-ml="japapage">${Lh("Japa page: your log and how japa is done", "जप पृष्ठ: आपका हिसाब और जप की विधि")}</a></p>` : ""}
<p class="ml-vh" aria-live="polite" data-ml="live"></p>`;
  };

  P.q = function (k) { return this.el.querySelector(`[data-ml="${k}"]`); };

  P.build = function () {
    const el = this.el;
    el.classList.add("ml", "ml-" + this.mode);
    el.innerHTML = this.html();
    this.drawArt(settings().mat);
    this.bind();
    this.placeholders();
  };

  P.drawArt = function (mat) {
    this.el.setAttribute("data-mat", MATS[mat] ? mat : "rudraksha");
    this.q("art").innerHTML = svgFor(this.uid, MATS[mat] ? mat : "rudraksha");
    this.ring = this.el.querySelector(".ml-ring"); this.holdG = this.el.querySelector(".ml-hold"); this.dirG = this.el.querySelector(".ml-dir");
    this.beads = [...this.el.querySelectorAll(".ml-b")];
    this.counted = [];
    if (this.m) this.paint(false);
  };

  P.placeholders = function () {
    const q = this.q("q"); if (q) q.placeholder = T("Find a mantra: name, deity or a word", "मन्त्र खोजें: नाम, देवता या कोई शब्द");
    const tap = this.q("tap"); if (tap) tap.setAttribute("aria-label", T("Count a bead", "एक मनका गिनें"));
  };

  P.bind = function () {
    const tap = this.q("tap");
    tap.addEventListener("click", (e) => {
      if (this.swiped && now() - this.swiped < 500) return;
      if (e.detail === 0 && performance.now() - lastKeyAt < 1000) return;   // already counted by the key handler
      this.add(1);
    });
    this.swipe(tap);
    this.q("undo").addEventListener("click", () => this.back());
    this.q("eyes").addEventListener("click", () => this.openEyes());
    this.q("change").addEventListener("click", () => this.togglePick());
    this.q("pclose").addEventListener("click", () => this.togglePick(false));
    this.q("meantoggle").addEventListener("click", (e) => { const m = this.q("mean"), on = m.hidden; m.hidden = !on; e.currentTarget.setAttribute("aria-expanded", String(on)); });
    const q = this.q("q");
    q.addEventListener("input", () => this.filter(q.value));
    q.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); this.togglePick(false); } if (e.key === "Enter") { e.preventDefault(); const f = this.q("plist").querySelector("button:not([hidden])"); if (f) f.click(); } });
    this.q("plist").addEventListener("click", (e) => { const b = e.target.closest("[data-pick]"); if (!b) return; this.select(b.dataset.pick); this.togglePick(false); this.q("tap").focus({ preventScroll: true }); });
    this.el.querySelector(".ml-chips").addEventListener("click", (e) => {
      const b = e.target.closest("[data-t]"); if (!b) return;
      if (b.dataset.t === "other") { const f = this.q("other"); f.hidden = !f.hidden; this.q("otherin").focus(); this.markChips("other"); return; }
      this.q("other").hidden = true; this.setTarget(+b.dataset.t);
    });
    this.q("other").addEventListener("submit", (e) => { e.preventDefault(); const v = Math.round(+this.q("otherin").value); if (v >= 1 && v <= 1008) { this.setTarget(v); this.q("other").hidden = true; } });
    this.el.querySelector(".ml-mats").addEventListener("change", (e) => { if (e.target.name === this.uid + "-mat") { setSetting("mat", e.target.value); INST.forEach((i) => i.drawArt(e.target.value)); this.matNote(); } });
    $$("[data-set]", this.el).forEach((c) => c.addEventListener("change", () => {
      setSetting(c.dataset.set, c.checked);
      INST.forEach((i) => { const o = i.el.querySelector(`[data-set="${c.dataset.set}"]`); if (o && o !== c) o.checked = c.checked; });
      if (c.dataset.set === "awake") this.awake();
      if (c.dataset.set === "sound" && c.checked) bell(1);
      if (c.dataset.set === "haptic" && c.checked) buzz(PAT.bead);
    }));
    const st = this.q("settoggle");
    if (st) st.addEventListener("click", () => { const s = this.q("set"), on = s.hidden; s.hidden = !on; st.setAttribute("aria-expanded", String(on)); if (on) s.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" }); });
    this.q("reset").addEventListener("click", () => { this.q("resettxt").textContent = T(`Set the running count of ${N(this.n)} back to zero? Your daily log stays.`, `${N(this.n)} की गिनती शून्य कर दें? आपका दैनिक हिसाब बना रहेगा।`); this.q("resetq").hidden = false; });
    this.q("resetno").addEventListener("click", () => { this.q("resetq").hidden = true; });
    this.q("resetyes").addEventListener("click", () => { resetCount(this.id); this.q("resetq").hidden = true; this.undo = []; putSit(freshSit(this.id, 0, (getSit() || {}).target || 0)); this.n = 0; this.paint(false); });
  };

  // a downward swipe on the mala counts a bead (where the browser lets us have the gesture)
  P.swipe = function (target) {
    let sy = 0, sx = 0, id = null;
    target.addEventListener("pointerdown", (e) => { id = e.pointerId; sy = e.clientY; sx = e.clientX; });
    target.addEventListener("pointerup", (e) => {
      if (e.pointerId !== id) return; id = null;
      const dy = e.clientY - sy, dx = Math.abs(e.clientX - sx);
      if (dy > 36 && dy > dx * 1.4) { this.swiped = now(); this.add(1); }
    });
    target.addEventListener("pointercancel", () => { id = null; });
  };

  P.markChips = function (v) {
    $$(".ml-chip", this.el).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.t === String(v))));
  };

  P.setTarget = function (t) {
    const s = freshSit(this.id, this.n, t); putSit(s);
    this.markChips([0, 1, 3, 5, 11, 21, 108].includes(t) ? t : "other");
    this.say("");
    this.paint(false);
  };

  P.select = function (id, target) {
    const d = DATA && DATA.byId[id] ? DATA.byId[id] : quick(id);
    if (!d) return false;
    this.id = id; this.m = d; this.n = countOf(id); this.undo = [];
    if (this.mode === "page") store.set("japaMantra", id);
    let s = getSit();
    if (target != null && target > 0) { if (!s || s.id !== id || s.target !== target || s.done || (s.last && now() - s.last > NEWSIT)) { s = freshSit(id, this.n, target); putSit(s); } }
    else if (!s || s.id !== id) { s = freshSit(id, this.n, 0); putSit(s); }
    const t = s.target || 0;
    this.markChips([0, 1, 3, 5, 11, 21, 108].includes(t) ? t : "other");
    if (t && ![1, 3, 5, 11, 21, 108].includes(t)) this.q("otherin").value = t;
    this.renderMantra(); this.matNote(); this.say("");
    this.paint(false);
    return true;
  };

  P.renderMantra = function () {
    const m = this.m; if (!m) return;
    this.q("name").innerHTML = Lh(esc(m.en), esc(m.hi)) + (m.ge ? ` <small>${Lh(esc(m.ge), esc(m.gh))}</small>` : "");
    const sa = this.q("sa"); sa.innerHTML = esc(m.sa || m.hi).replace(/\n/g, "<br>");
    const lines = (m.sa || "").split("\n").length, len = (m.sa || "").length;
    sa.className = "ml-sa sa" + (len > 150 || lines > 4 ? " xl" : len > 70 || lines > 2 ? " l" : "");
    this.q("rom").innerHTML = m.rom ? esc(m.rom).replace(/\n/g, "<br>") : "";
    this.q("rom").hidden = !m.rom;
    const mean = this.q("mean");
    mean.innerHTML = m.me ? Lh(esc(m.me), esc(m.mh)) : "";
    this.q("meantoggle").hidden = !m.me;
    if (!m.me) mean.hidden = true;
    this.q("page").href = "/mantra/#" + encodeURIComponent(m.id);
  };

  P.matNote = function () {
    const n = this.q("matnote"); if (!n || !this.m) return;
    const v = VAISHNAVA.includes(this.m.g);
    n.hidden = !v;
    if (v) n.innerHTML = Lh("For Vaishnava mantras the Tantrasara (1.75) names a tulsi mala.", "वैष्णव मन्त्रों के लिए तन्त्रसार (१.७५) में तुलसी की माला कही गई है।");
  };

  /* picker */
  P.togglePick = function (show) {
    const p = this.q("pick"), on = show == null ? p.hidden : show;
    p.hidden = !on; this.q("change").setAttribute("aria-expanded", String(on));
    this.q("mantra").classList.toggle("picking", on);
    if (on) {
      loadData().then(() => { this.fillPick(); const q = this.q("q"); q.value = ""; this.filter(""); q.focus(); });
    }
  };
  P.fillPick = function () {
    if (this.pickFilled) return; this.pickFilled = true;
    const list = DATA.list, recent = recentIds().filter((id) => DATA.byId[id]).slice(0, 6);
    const item = (m, extra = "") => `<button type="button" class="ml-pi" data-pick="${esc(m.id)}" data-s="${esc(norm([m.en, m.hi, m.sa, m.rom, m.ge, m.gh, m.ga].join(" ")))}"${extra}><b lang="sa">${esc(m.hi || m.en)}</b><small class="l-en">${esc(m.en)}</small></button>`;
    let h = recent.length ? `<p class="ml-pg" data-grp>${Lh("Counted lately", "हाल में जपे गए")}</p>` + recent.map((id) => item(DATA.byId[id], " data-recent")).join("") : "";
    let g = null;
    for (const m of list) { if (m.g !== g) { g = m.g; h += `<p class="ml-pg" data-grp>${Lh(esc(m.ge || ""), esc(m.gh || ""))}</p>`; } h += item(m); }
    this.q("plist").innerHTML = h;
  };
  P.filter = function (q) {
    const t = norm(q).split(" ").filter(Boolean), list = this.q("plist"); if (!list) return;
    let shown = 0, lastG = null, gShown = 0;
    const nodes = [...list.children];
    for (const n of nodes) {
      if (n.hasAttribute("data-grp")) { if (lastG) lastG.hidden = !gShown; lastG = n; gShown = 0; continue; }
      const hay = n.dataset.s, flat = n._flat || (n._flat = hay.replace(/ /g, ""));
      const ok = (!t.length || t.every((w) => hay.includes(w) || flat.includes(w))) && !(t.length && n.hasAttribute("data-recent"));
      n.hidden = !ok; if (ok) { shown++; gShown++; }
    }
    if (lastG) lastG.hidden = !gShown;
    this.q("pempty").hidden = shown > 0;
  };

  /* counting */
  P.add = function (d) {
    if (!this.id) return;
    const before = countOf(this.id), s = sitFor(this.id, before), t = now();
    if (s.last) s.act += Math.min(t - s.last, GAP);
    s.last = t;
    const day = today();
    this.n = write(this.id, d, day);
    this.undo.push(day); if (this.undo.length > 2000) this.undo.shift();
    const k = this.n % MALA, sess = this.n - s.n0;
    let sig = false;
    if (s.target && !s.done && sess >= s.target * MALA) { s.done = true; sig = true; }
    putSit(s);
    if (sig) {
      buzz(PAT.target); bell(2);
      this.say(T(`Sankalp complete: ${N(s.target)} ${s.target === 1 ? "mala" : "malas"}.`, `संकल्प पूरा हुआ: ${N(s.target)} माला।`), 0, true);
      this.announce(T(`Sankalp complete: ${s.target} ${s.target === 1 ? "mala" : "malas"}.`, `संकल्प पूरा हुआ: ${devNum(s.target)} माला।`));
      this.flash("target");
    } else if (k === 0) {
      buzz(PAT.mala); bell(1);
      const mm = this.n / MALA;
      this.say(T(`Mala ${N(mm)} complete. Turn the mala and count back.`, `माला ${N(mm)} पूरी हुई। माला पलटकर उलटी दिशा में गिनें।`), 7000);
      this.announce(T(`Mala ${mm} complete. Turn the mala.`, `माला ${devNum(mm)} पूरी हुई। माला पलटें।`));
      this.flash("mala");
    } else if (k % 27 === 0) {
      buzz(settings().quarter ? PAT.quarter : PAT.bead);
      this.announce(T(`${k} of 108`, `१०८ में से ${devNum(k)}`));
    } else buzz(PAT.bead);
    if (this.msg && k !== 0 && !sig && this.msgT && now() > this.msgT) this.say("");
    const tap = this.q("tap"); if (tap && !reduced()) { tap.classList.remove("ml-tap-hit"); void tap.offsetWidth; tap.classList.add("ml-tap-hit"); }
    this.awake();
    this.paint(true);
    this.after();
    return this.n;
  };
  P.back = function () {
    if (!this.id || this.n <= 0) return;
    const day = this.undo.pop() || today();
    const s = getSit();
    this.n = write(this.id, -1, day);
    if (s && s.id === this.id) { if (this.n < s.n0) { s.n0 = this.n; } if (s.done && this.n - s.n0 < s.target * MALA) s.done = false; putSit(s); }
    this.say("");
    this.paint(true);
    this.after();
  };
  P.after = function () {
    clearTimeout(this.afterT);
    this.afterT = setTimeout(() => { if (this.mode === "page") renderHistory(); }, 1200);
  };
  P.say = function (txt, ms = 0, keep) {
    this.msg = txt; this.msgT = ms ? now() + ms : keep ? 0 : 0;
    const m = this.q("msg"); if (m) m.textContent = txt;
    if (this.eyes) this.eyes.msg(txt);
    clearTimeout(this.sayT);
    if (ms) this.sayT = setTimeout(() => { if (this.msg === txt) this.say(""); }, ms);
  };
  P.announce = function (txt) { const l = this.q("live"); l.textContent = ""; setTimeout(() => { l.textContent = txt; }, 30); if (this.eyes) this.eyes.announce(txt); };
  P.flash = function (kind) {
    const st = this.q("stage"); st.classList.remove("ml-done", "ml-tdone"); void st.offsetWidth;
    st.classList.add(kind === "target" ? "ml-tdone" : "ml-done");
    clearTimeout(this.flashT); this.flashT = setTimeout(() => st.classList.remove("ml-done", "ml-tdone"), 1600);
  };
  P.awake = function () { if (settings().awake && this.visible()) wake.on(this.uid); else wake.off(this.uid); };
  P.visible = function () { return this.mode === "page" || (this.dlg && this.dlg.open); };

  /* drawing the state */
  P.state = function () {
    const n = this.n, k = n > 0 && n % MALA === 0 ? MALA : n % MALA;
    const r = n > 0 && n % MALA === 0 ? n / MALA - 1 : Math.floor(n / MALA);
    const fwd = r % 2 === 0, pos = fwd ? k : MALA - k;
    return { n, k, r, fwd, pos, malas: Math.floor(n / MALA) };
  };
  P.paint = function (animate) {
    if (!this.ring) return;
    const S0 = this.state();
    const still = !animate && !reduced();   // jumps (a new mantra, a reset) are drawn at once; reduced motion has no transitions anyway
    if (still) this.el.classList.add("ml-still");
    const theta = H - (S / 2 + S0.pos) * U;
    this.ring.style.transform = `rotate(${theta.toFixed(3)}deg)`;
    const held = S0.n === 0 ? null : S0.fwd ? H - U / 2 : H + U / 2;
    this.holdG.style.transform = `rotate(${(held == null ? H : held).toFixed(3)}deg)`;
    this.holdG.classList.toggle("off", held == null);
    // the arrow shows which way the next bead goes: at the end of a mala it has already turned
    this.dirG.style.transform = (S0.k === MALA ? !S0.fwd : S0.fwd) ? "" : "scaleX(-1)";
    // beads already counted in this mala are a little quieter (a finished mala shows whole again)
    for (let i = 1; i <= MALA; i++) {
      const c = S0.k < MALA && (S0.fwd ? i <= S0.k : i > MALA - S0.k);
      if (this.counted[i] !== c) { this.counted[i] = c; this.beads[i - 1].classList.toggle("c", c); }
    }
    if (still) { void this.ring.getBoundingClientRect(); requestAnimationFrame(() => this.el.classList.remove("ml-still")); }
    this.text(S0);
  };
  P.text = function (S0) {
    S0 = S0 || this.state();
    this.q("cn").textContent = N(S0.k);
    this.q("now").textContent = T(`Bead ${S0.k} of 108, mala ${S0.malas + (S0.k === MALA ? 0 : 1)}.`, `माला ${devNum(S0.malas + (S0.k === MALA ? 0 : 1))}, १०८ में से ${devNum(S0.k)} मनके।`);
    this.q("undo").disabled = S0.n <= 0;
    this.q("cmala").textContent = T(`mala ${N(S0.malas + (S0.k === MALA ? 0 : 1))}`, `माला ${N(S0.malas + (S0.k === MALA ? 0 : 1))}`);
    const tapBtn = this.q("tap");
    if (tapBtn) tapBtn.setAttribute("aria-label", `${T("Count a bead", "एक मनका गिनें")}: ${T(`mala ${N(S0.malas + (S0.k === MALA ? 0 : 1))}`, `माला ${N(S0.malas + (S0.k === MALA ? 0 : 1))}`)} ${N(S0.k)} ${T("of 108", "१०८ में से")}`);
    const tt = todayOf(this.id), ta = todayAll();
    this.q("today").innerHTML = `<b>${N(ta)}</b><small>${tt !== ta ? esc(T(`${N(tt)} of this mantra`, `इस मन्त्र के ${N(tt)}`)) : esc(T(ta === 1 ? "repetition" : "repetitions", "जप"))}</small>`;
    this.q("total").innerHTML = `<b>${N(S0.n)}</b><small>${esc(T(`${N(S0.malas)} ${S0.malas === 1 ? "mala" : "malas"} done`, `${N(S0.malas)} माला पूरी`))}</small>`;
    this.sitText();
    const s = getSit(), prog = this.q("prog");
    if (s && s.id === this.id && s.target) {
      const done = Math.max(0, this.n - s.n0), all = s.target * MALA, p = Math.min(1, done / all);
      prog.hidden = false;
      this.q("bar").style.transform = `scaleX(${p.toFixed(4)})`;
      const fm = Math.floor(done / MALA);
      this.q("progtxt").textContent = s.done ? T(`Complete: ${N(s.target)} of ${N(s.target)} ${s.target === 1 ? "mala" : "malas"}`, `पूर्ण: ${N(s.target)} में से ${N(s.target)} माला`)
        : T(`${N(fm)} of ${N(s.target)} ${s.target === 1 ? "mala" : "malas"} · ${N(done)} of ${N(all)}`, `${N(s.target)} में से ${N(fm)} माला · ${N(all)} में से ${N(done)}`);
      prog.classList.toggle("done", !!s.done);
    } else prog.hidden = true;
    if (this.eyes) this.eyes.text(S0);
  };
  P.sitText = function () {
    const s = getSit(), el = this.q("sit"); if (!el) return;
    if (!s || s.id !== this.id) { el.innerHTML = `<b>${fmtTime(0)}</b><small></small>`; return; }
    const ms = sitTime(s), beads = Math.max(0, this.n - s.n0);
    let pace = "";
    if (beads >= 27 && ms >= 30000) {
      const per = (ms / beads) * MALA, min = per / 60000;
      pace = min >= 1 ? T(`about ${N(Math.round(min))} min a mala`, `एक माला लगभग ${N(Math.round(min))} मिनट`) : T(`about ${N(Math.round(per / 1000))} s a mala`, `एक माला लगभग ${N(Math.round(per / 1000))} सेकण्ड`);
    }
    el.innerHTML = `<b>${fmtTime(ms)}</b><small>${esc(pace)}</small>`;
  };
  P.clock = function (on) {
    clearInterval(this.tick);
    if (on) this.tick = setInterval(() => { const s = getSit(); if (s && s.last && now() - s.last < GAP + 1500) this.sitText(); }, 1000);
  };

  /* ---------- eyes-closed mode ---------- */
  P.openEyes = function () {
    if (this.eyes) return;
    const inst = this, st = settings();
    const d = doc.createElement("dialog");
    d.className = "ml-eyes" + (st.hide ? " hide" : "") + (st.hints ? "" : " nohint");
    d.setAttribute("aria-label", T("Japa with eyes closed", "आँखें बन्द करके जप"));
    d.innerHTML = `<button type="button" class="ml-eyes-tap" aria-label="${esc(T("Count a bead", "एक मनका गिनें"))}"><span class="ml-eyes-n" aria-hidden="true"></span><span class="ml-eyes-m" aria-hidden="true"></span><span class="ml-eyes-msg" aria-hidden="true"></span></button>
<div class="ml-eyes-bar"><button type="button" class="ml-eyes-x">${Lh("Exit", "बाहर")}</button><button type="button" class="ml-eyes-hide"><span class="ml-eh-h">${Lh("Hide count", "गिनती छिपाएँ")}</span><span class="ml-eh-s">${Lh("Show count", "गिनती दिखाएँ")}</span></button></div>
<p class="ml-eyes-hint">${Lh("Tap or swipe down anywhere to count. Back or Esc to leave.", "गिनने के लिए कहीं भी टैप करें या नीचे की ओर स्वाइप करें। लौटने के लिए बैक या एस्केप।")}${canVibrate ? "" : `<br>${Lh("This device cannot vibrate. Your count is still kept.", "यह डिवाइस कम्पन नहीं कर सकता। गिनती फिर भी रखी जाती है।")}`}</p>
<p class="ml-vh" aria-live="polite" data-eyes-live></p>`;
    (this.dlg && this.dlg.open ? this.dlg : doc.body).appendChild(d);
    const tap = d.querySelector(".ml-eyes-tap");
    tap.addEventListener("click", (e) => { if (inst.swiped && now() - inst.swiped < 500) return; if (e.detail === 0 && performance.now() - lastKeyAt < 1000) return; inst.add(1); });
    this.swipe(tap);
    const meta = $('meta[name="theme-color"]'), oldMeta = meta ? meta.content : null;
    const E = this.eyes = {
      d,
      text(S0) { d.querySelector(".ml-eyes-n").textContent = N(S0.k); d.querySelector(".ml-eyes-m").textContent = T(`mala ${N(S0.malas + (S0.k === MALA ? 0 : 1))}`, `माला ${N(S0.malas + (S0.k === MALA ? 0 : 1))}`); },
      msg(t) { d.querySelector(".ml-eyes-msg").textContent = t; },
      announce(t) { const l = d.querySelector("[data-eyes-live]"); l.textContent = ""; setTimeout(() => { l.textContent = t; }, 30); },
      close(fromPop) {
        if (!inst.eyes) return; inst.eyes = null;
        if (doc.fullscreenElement) { try { doc.exitFullscreen(); } catch (e) { /* ignore */ } }
        if (meta && oldMeta) meta.content = oldMeta;
        wake.off(inst.uid + "-eyes");
        if (!fromPop) dropLayer(E.layer);
        if (d.open) d.close(); d.remove();
        inst.q("eyes").focus({ preventScroll: true });
      }
    };
    d.querySelector(".ml-eyes-x").addEventListener("click", () => E.close());
    d.querySelector(".ml-eyes-hide").addEventListener("click", () => { const h = !d.classList.contains("hide"); d.classList.toggle("hide", h); setSetting("hide", h); });
    d.addEventListener("cancel", (e) => { e.preventDefault(); E.close(); });
    E.layer = pushLayer(() => E.close(true));
    d.showModal(); tap.focus();
    if (meta) meta.content = "#0a0705";
    wake.on(this.uid + "-eyes");
    if (coarse() && d.requestFullscreen) { d.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); }
    doc.addEventListener("fullscreenchange", function fs() { if (!doc.fullscreenElement) { doc.removeEventListener("fullscreenchange", fs); if (inst.eyes === E) E.close(); } });
    this.text();
  };

  P.lang = function () { this.placeholders(); if (this.m) this.text(); if (this.m) this.matNote(); if (this.eyes) this.text(); };
  P.owns = function (t) {
    if (this.eyes) return true;
    if (this.mode === "dialog") return this.dlg && this.dlg.open && (!t || this.dlg.contains(t) || t === doc.body);
    // page: anywhere except an open dialog (menu, video, our own dialog)
    return !$("dialog[open]");
  };

  /* ---------- keyboard: Space, Enter, Right arrow, Page Down count; Left arrow, Page Up, Backspace undo ---------- */
  function active() {
    for (const i of INST) if (i.eyes) return i;
    for (const i of INST) if (i.mode === "dialog" && i.dlg && i.dlg.open) return i;
    for (const i of INST) if (i.mode === "page" && i.m) return i;
    return null;
  }
  doc.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const k = e.key, fwd = k === " " || k === "Spacebar" || k === "Enter" || k === "ArrowRight" || k === "PageDown", bk = k === "ArrowLeft" || k === "PageUp" || k === "Backspace";
    if (!fwd && !bk) return;
    const inst = active(); if (!inst) return;
    const t = e.target && e.target.nodeType === 1 ? e.target : doc.body;
    if (!inst.owns(t)) return;
    if (t.closest("input, select, textarea, [contenteditable=''], [contenteditable='true']")) return;
    const ours = t.closest(".ml-tap, .ml-eyes-tap");
    if (!ours && (k === " " || k === "Spacebar" || k === "Enter") && t.closest("button, a, summary, label, [role='button'], [tabindex]")) return;
    e.preventDefault();
    if (e.repeat) return;
    lastKeyAt = performance.now();
    if (fwd) inst.add(1); else inst.back();
  });
  doc.addEventListener("langchange", () => { INST.forEach((i) => i.lang()); renderHistory(); });
  // a page left open past midnight: "Today" and the day bars move to the new date without waiting for the next bead
  let seenDay = today();
  const dayTurn = () => { if (today() === seenDay) return; seenDay = today(); INST.forEach((i) => { if (i.id) i.paint(false); }); renderHistory(); };
  doc.addEventListener("visibilitychange", dayTurn);
  setInterval(dayTurn, 60000);
  addEventListener("storage", (e) => {
    if (e.key && !["japacount", "japalog", "japadays", "mala:session"].includes(e.key)) return;
    INST.forEach((i) => { if (i.id) { i.n = countOf(i.id); i.paint(false); } });
    renderHistory();
  });

  /* ---------- the dialog over any page ---------- */
  let DLG = null;
  function dialogInst() {
    if (DLG) return DLG;
    const d = doc.createElement("dialog");
    d.className = "ml-dlg";
    d.setAttribute("aria-labelledby", "ml-dlg-t");
    d.innerHTML = `<div class="ml-dlg-in"><div class="ml-dlg-top"><h2 id="ml-dlg-t">${Lh("Japa mala", "जप माला")}</h2><button type="button" class="ml-x" data-ml-close aria-label="${esc(T("Close", "बन्द करें"))}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div><div class="ml-dlg-body"></div></div>`;
    doc.body.appendChild(d);
    const inst = new Inst(d.querySelector(".ml-dlg-body"), { mode: "dialog" });
    inst.dlg = d;
    d.querySelector("[data-ml-close]").addEventListener("click", () => closeDialog());
    d.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a[href]"); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || a.target === "_blank") return;
      e.preventDefault(); const href = a.href;
      closeDialog(true); try { history.replaceState(null, "", location.href); } catch (er) { /* ignore */ }
      location.assign(href);
    });
    d.addEventListener("cancel", (e) => { e.preventDefault(); if (!inst.q("pick").hidden) inst.togglePick(false); else closeDialog(); });
    d.addEventListener("close", () => {
      root.classList.remove("ml-lock"); wake.off(inst.uid); inst.clock(false);
      if (inst.layer) { const L = inst.layer; inst.layer = null; dropLayer(L); }
      if (inst.opener && inst.opener.focus) inst.opener.focus({ preventScroll: true });
    });
    DLG = inst;
    return inst;
  }
  function closeDialog(fromPop) {
    const inst = DLG; if (!inst || !inst.dlg.open) return;
    if (inst.eyes) inst.eyes.close(fromPop);
    if (fromPop) inst.layer = null;
    inst.dlg.close();
  }
  function open(o = {}) {
    const id = o.id || store.get("japaMantra", "") || "gayatri-mantra";
    const target = o.target != null ? Math.max(0, Math.min(1008, Math.round(+o.target) || 0)) : null;
    // on /japa/ itself the page mala takes the request
    const pg = INST.find((i) => i.mode === "page");
    if (pg) { loadData().then(() => { pg.select(id, target); pg.el.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" }); }); return pg; }
    const inst = dialogInst();
    inst.opener = doc.activeElement;
    const show = () => {
      if (!inst.select(id, target) && !inst.m) { const last = store.get("japaMantra", ""); if (!inst.select(last, target) && DATA && DATA.list[0]) inst.select(DATA.list[0].id, target); }
      if (!inst.m) { location.href = "/japa/"; return; }
      inst.q("pick").hidden = true; inst.q("mantra").classList.remove("picking");
      if (!inst.dlg.open) { inst.dlg.showModal(); root.classList.add("ml-lock"); inst.layer = pushLayer(() => closeDialog(true)); }
      inst.q("tap").focus({ preventScroll: true });
      inst.awake(); inst.clock(true);
    };
    if (quick(id) || (DATA && DATA.byId[id])) show();
    loadData().then(() => { if (DATA.byId[inst.id]) { inst.m = DATA.byId[inst.id]; inst.renderMantra(); inst.matNote(); inst.pickFilled = false; } if (!inst.dlg.open) show(); });
    return inst;
  }
  // take over the japa buttons (capturing, so the old handler in app.js never sees the click)
  addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    const b = t.closest("[data-mala-open], [data-act='japa']"); if (!b) return;
    let o = {};
    if (b.hasAttribute("data-mala-open")) { try { o = JSON.parse(b.getAttribute("data-mala-open") || "{}") || {}; } catch (er) { o = {}; } }
    else { const c = b.closest(".mcard[data-id], [data-id]"); if (!c) return; o = { id: c.dataset.id }; }
    e.preventDefault(); e.stopPropagation();
    open(o);
  }, true);

  /* ---------- /japa/: page mount, history ---------- */
  function mount(el, o = {}) {
    const inst = new Inst(el, { mode: o.mode || "page", id: o.id });
    loadData().then(() => {
      const ok = o.id && DATA.byId[o.id] ? o.id : (DATA.byId[store.get("japaMantra", "")] ? store.get("japaMantra", "") : DATA.list[0].id);
      inst.select(ok, o.target);
      inst.clock(true);
      if (settings().awake && countOf(ok) > 0) inst.awake();
    });
    return inst;
  }
  function recentIds() {
    const jd = jget("japadays"), out = [];
    Object.keys(jd).sort().reverse().slice(0, 60).forEach((d) => Object.entries(obj(jd[d])).sort((a, b) => b[1] - a[1]).forEach(([id]) => { if (!out.includes(id)) out.push(id); }));
    return out;
  }
  function lastDays(n) { const out = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); out.push(d); } return out; }
  const WD = { en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], hi: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"] };
  const MON = { en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितम्बर", "अक्टूबर", "नवम्बर", "दिसम्बर"] };
  function renderHistory() {
    const box = $("[data-mala-hist]"); if (!box) return;
    const log = jget("japalog"), jd = jget("japadays"), L = lang();
    const d7 = lastDays(7), v7 = d7.map((d) => +log[dkey(d)] || 0), max7 = Math.max(MALA, ...v7), sum7 = v7.reduce((a, b) => a + b, 0);
    const bars = d7.map((d, i) => { const v = v7[i], h = v ? Math.max(4, (v / max7) * 100) : 0, lab = `${WD[L][d.getDay()]} ${N(d.getDate())}`;
      return `<div class="ml-bc" role="listitem" aria-label="${esc(lab)}: ${esc(N(v))}"><span class="ml-bv" aria-hidden="true">${v ? N(v) : ""}</span><span class="ml-bw" aria-hidden="true"><i style="height:${h.toFixed(1)}%"></i></span><span class="ml-bl" aria-hidden="true">${esc(WD[L][d.getDay()])}</span></div>`; }).join("");
    const d30 = lastDays(30), v30 = d30.map((d) => +log[dkey(d)] || 0), sum30 = v30.reduce((a, b) => a + b, 0), days30 = v30.filter(Boolean).length;
    const lvl = (v) => (!v ? 0 : v < MALA ? 1 : v < 3 * MALA ? 2 : v < 11 * MALA ? 3 : 4);
    const cells = d30.map((d, i) => { const v = v30[i], lab = `${N(d.getDate())} ${MON[L][d.getMonth()]}: ${N(v)}`;
      return `<span class="ml-cell l${lvl(v)}${i === 29 ? " now" : ""}" role="listitem" title="${esc(lab)}" aria-label="${esc(lab)}"></span>`; }).join("");
    // per mantra over the 30 days
    const per = {};
    d30.forEach((d) => { for (const [id, v] of Object.entries(obj(jd[dkey(d)]))) per[id] = (per[id] || 0) + (+v || 0); });
    const rows = Object.entries(per).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const name = (id) => { const m = DATA && DATA.byId[id]; return m ? Lh(esc(m.en), esc(m.hi)) : esc(id); };
    const counts = Object.entries(jget("japacount")).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const ms = (v) => T(`${N(Math.floor(v / MALA))} ${Math.floor(v / MALA) === 1 ? "mala" : "malas"}`, `${N(Math.floor(v / MALA))} माला`);
    box.innerHTML = `<div class="ml-hgrid">
<section class="ml-hcard"><h3>${Lh("Last 7 days", "पिछले ७ दिन")}</h3><div class="ml-bars" role="list">${bars}</div>
<p class="small muted">${esc(T(`${N(sum7)} repetitions · ${ms(sum7)}`, `${N(sum7)} जप · ${ms(sum7)}`))}</p></section>
<section class="ml-hcard"><h3>${Lh("Last 30 days", "पिछले ३० दिन")}</h3><div class="ml-cells" role="list">${cells}</div>
<p class="ml-key small muted" aria-hidden="true">${[["l0", "none", "कोई नहीं"], ["l1", "under 1 mala", "१ माला से कम"], ["l2", "1–2 malas", "१–२ माला"], ["l3", "3–10", "३–१०"], ["l4", "11 or more", "११ या अधिक"]].map(([c, en, hi]) => `<span><i class="ml-cell ${c}"></i>${Lh(en, hi)}</span>`).join("")}</p>
<p class="small muted">${esc(T(`${N(sum30)} repetitions on ${N(days30)} ${days30 === 1 ? "day" : "days"}`, `${N(days30)} दिनों में ${N(sum30)} जप`))}</p></section>
<section class="ml-hcard"><h3>${Lh("By mantra, last 30 days", "मन्त्र के अनुसार, पिछले ३० दिन")}</h3>${rows.length ? `<table class="ml-tbl"><tbody>${rows.map(([id, v]) => `<tr><th scope="row">${name(id)}</th><td>${N(v)}</td><td class="muted">${esc(ms(v))}</td></tr>`).join("")}</tbody></table>` : `<p class="small muted">${Lh("Nothing counted yet.", "अभी कुछ नहीं गिना गया।")}</p>`}</section>
<section class="ml-hcard"><h3>${Lh("Running counts", "कुल गिनती")}</h3>${counts.length ? `<table class="ml-tbl"><tbody>${counts.map(([id, v]) => `<tr><th scope="row">${name(id)}</th><td>${N(v)}</td><td class="muted">${esc(ms(v))}</td></tr>`).join("")}</tbody></table>` : `<p class="small muted">${Lh("Nothing counted yet.", "अभी कुछ नहीं गिना गया।")}</p>`}</section>
</div>`;
  }

  window.Mala = {
    open, close: () => closeDialog(), mount,
    count: (n = 1) => { const i = active(); if (!i) return null; let r = null; for (let k = 0; k < n; k++) r = i.add(1); return r; },
    undo: () => { const i = active(); if (i) i.back(); },
    stats: (id) => { const n = countOf(id); return { total: n, malas: Math.floor(n / MALA), bead: n > 0 && n % MALA === 0 ? MALA : n % MALA, today: todayOf(id), todayAll: todayAll() }; },
    mantras: () => loadData().then((d) => d.list),
    settings, KEYS: ["japacount", "japalog", "japadays", "mala", "mala:session"]
  };

  // /japa/ page
  const pm = $("[data-mala-page]");
  if (pm) {
    const p = new URLSearchParams(location.search), m = p.get("m"), t = p.get("target");
    const inst = mount(pm, { id: m || undefined, target: t != null ? Math.max(0, Math.min(1008, Math.round(+t) || 0)) : undefined });
    if (m || t) { try { history.replaceState(history.state, "", location.pathname + location.hash); } catch (e) { /* ignore */ } }
    loadData().then(renderHistory);
    pm.dataset.ready = "1";
    window.Mala.page = inst;
  }
})();
