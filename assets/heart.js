/* Learning a text by heart (कण्ठस्थ करना). On a reader page: the "By heart" button opens one verse at a time and hides more of it
   at each step (whole, the first syllable of each word, the first word of each line, nothing), and a verse that has been said
   comes back for review after 1, 3, 7, 16 and 35 days. A missed day only moves the review; nothing is counted against anyone.
   On /learn/by-heart/: the texts being learnt, and what is due today.
   Kept in this browser only: localStorage "heart" = { [text id]: { u, en, hi, n, t, v: { [verse index]: [step, due "YYYY-MM-DD"] } } }.
   The first half is plain functions (also run by tools/heart-test.mjs); the second half is the page. */
(function (G) {
  "use strict";
  const GAP = [1, 3, 7, 16, 35];
  const pad = (n) => String(n).padStart(2, "0"), dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const later = (days, from) => { const d = from || new Date(); return dkey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)); };
  // one written syllable (akshara) of Devanagari, its marks with it: क, स्त्रि, ज्ञा, ॐ
  const AK = /(?:[\u0915-\u0939\u0958-\u095F]\u093C?\u094D[\u200C\u200D]?)*[\u0904-\u0939\u0950\u0958-\u0961]\u093C?[\u0900-\u0903\u093A\u093B\u093E-\u094C\u094E\u094F\u0951-\u0957\u0962\u0963]*(?:\u094D(?![\u0915-\u0939\u0958-\u095F]))?/;
  // a line in parts: [text, hidden?]. how: 0 whole, 1 first syllable of each word, 2 first word of the line, 3 nothing
  function veil(line, how) {
    if (!how) return [[line, false]];
    const out = []; let word = 0;
    for (const m of line.matchAll(/\s+|[^\s]+/g)) {
      const w = m[0];
      if (/^\s/.test(w) || !/[\u0904-\u0939\u0950\u0958-\u0961]/.test(w)) { out.push([w, false]); continue; }   // spaces, dandas, verse numbers stay
      word++;
      if (how === 2 && word === 1) { out.push([w, false]); continue; }
      const f = how === 1 ? AK.exec(w) : null, cut = f ? f.index + f[0].length : 0;
      if (cut) out.push([w.slice(0, cut), false]);
      if (cut < w.length) out.push([w.slice(cut), true]);
    }
    return out;
  }
  // said it: the next gap; not yet: back to the first, tomorrow
  const step = (cur, knew, from) => { const s = knew ? Math.min((cur ? cur[0] : -1) + 1, GAP.length - 1) : 0; return [s, later(knew ? GAP[s] : 1, from)]; };
  const due = (rec, today) => Object.keys(rec.v || {}).map(Number).filter((i) => rec.v[i][1] <= today).sort((a, b) => a - b);
  const nextNew = (rec) => { for (let i = 0; i < rec.n; i++) if (!rec.v[i]) return i; return -1; };
  G.Heart = { veil, step, due, nextNew, later, GAP };
  if (typeof document === "undefined") return;

  /* ================= the page ================= */
  const MS = G.MS; if (!MS) return;
  const { Lh, T, store, esc } = MS, $ = (s, r = document) => r.querySelector(s);
  const all = () => store.json("heart", {}), today = () => dkey(new Date());
  const put = (id, rec) => { const a = all(); if (rec) a[id] = rec; else delete a[id]; store.put("heart", a); };

  /* ---------- the list, /learn/by-heart/ ---------- */
  const list = $("[data-heart-list]");
  if (list) {
    const paint = () => {
      const a = all(), t = today(), rows = Object.entries(a).sort((x, y) => due(y[1], t).length - due(x[1], t).length || y[1].t - x[1].t);
      $("[data-heart-start]").hidden = rows.length > 0; list.hidden = !rows.length;
      list.innerHTML = rows.map(([id, r]) => { const k = Object.keys(r.v).length, d = due(r, t).length, nx = Object.values(r.v).map((x) => x[1]).sort()[0];
        const say = d ? Lh(`${d} verse${d > 1 ? "s" : ""} to say today`, `आज ${d} पद दोहराने हैं`) : k >= r.n ? Lh(`Whole text learnt. Next review ${nx}`, `पूरा पाठ कण्ठस्थ। अगली दोहराई ${nx}`) : Lh("Nothing to repeat today. Take the next verse when you like.", "आज दोहराने को कुछ नहीं। जब चाहें, अगला पद लें।");
        return `<li class="hr-row"><div><b><a href="${esc(r.u)}#heart">${Lh(esc(r.en), esc(r.hi))}</a></b><p>${say}</p><div class="hr-bar" aria-hidden="true"><i style="width:${(k / r.n) * 100}%"></i></div><small>${Lh(`${k} of ${r.n} verses`, `${r.n} में से ${k} पद`)}</small></div><p class="hr-act"><a class="btn primary" href="${esc(r.u)}#heart">${d ? Lh("Repeat", "दोहराएँ") : Lh("Continue", "आगे बढ़ें")}</a><button type="button" class="btn" data-heart-rm="${esc(id)}">${Lh("Remove", "हटाएँ")}</button></p></li>`; }).join("");
    };
    list.addEventListener("click", (e) => { const b = e.target.closest("[data-heart-rm]"); if (!b) return; const id = b.dataset.heartRm, was = all()[id];
      if (b.dataset.sure) { put(id, null); paint(); if (was) MS.toast(T("Removed", "हटा दिया")); } else { b.dataset.sure = "1"; b.innerHTML = Lh("Remove for good?", "सचमुच हटाएँ?"); } });
    paint(); addEventListener("storage", paint); return;
  }

  /* ---------- on a text ---------- */
  const rw = $(".read-wrap"), btn = $("[data-heart]"); if (!rw || !btn) return;
  const id = rw.dataset.text, verses = [...rw.querySelectorAll(".verses > .verse")], n = verses.length;
  const rec = () => all()[id] || { u: location.pathname, en: rw.dataset.titleEn, hi: rw.dataset.titleHi, n, t: Date.now(), v: {} };
  const HOW = [["Read it aloud a few times", "इसे कुछ बार बोलकर पढ़ें"], ["Say it from the first syllables", "पहले अक्षरों से बोलें"], ["Say it from the first word of each line", "हर पंक्ति के पहले शब्द से बोलें"], ["Say the whole verse", "पूरा पद बोलें"]];
  function open(first) {
    const dlg = document.createElement("dialog"); dlg.className = "paath hr-dlg"; dlg.setAttribute("aria-label", T("Learn by heart", "कण्ठस्थ करें"));
    dlg.innerHTML = `<div class="pm"><div class="pm-bar" aria-hidden="true"><i></i></div><div class="pm-top"><span class="pm-title">${Lh(esc(rw.dataset.titleEn), esc(rw.dataset.titleHi))}</span><button type="button" class="x" data-hr-close aria-label="${T("Close", "बन्द करें")}">×</button></div>
      <div class="pm-stage hr-stage" tabindex="-1"></div><div class="pm-foot hr-foot"></div></div>`;
    document.body.appendChild(dlg);
    let r = rec(), queue = first == null ? due(r, today()) : [first], i = -1, how = 0, seen = false, review = false, said = 0;
    const next = () => { i = queue.length ? queue.shift() : nextNew(rec()); if (i < 0) return end(); review = !!rec().v[i]; how = review ? 1 : 0; seen = !how; paint(); };
    const text = () => { const x = $(".vx", verses[i]).innerText.split("\n"); return x.map((l) => veil(l, seen ? 0 : how).map(([s, h]) => (h ? `<span class="hr-h" aria-hidden="true">${esc(s)}</span>` : esc(s))).join("")).join("<br>"); };
    function paint() {
      r = rec(); const k = Object.keys(r.v).length, vk = $(".vk", verses[i]), rom = $(".rom", verses[i]);
      $(".pm-bar i", dlg).style.width = (k / n) * 100 + "%";
      $(".hr-stage", dlg).innerHTML = `<div class="pm-v"><span class="vk">${vk ? vk.innerHTML : Lh(`Verse ${i + 1}`, `पद ${i + 1}`)}</span><p class="hr-how">${seen && how ? Lh("Was it right?", "क्या ठीक बोला?") : Lh(...HOW[how])}</p><p class="vx" lang="${esc($(".vx", verses[i]).lang || "sa")}">${text()}</p>${seen && rom ? `<p class="rom vr">${rom.innerHTML}</p>` : ""}</div>`;
      const b = (a, en, hi, main) => `<button type="button" class="btn${main ? " primary" : ""}" data-hr="${a}">${Lh(en, hi)}</button>`;
      $(".hr-foot", dlg).innerHTML = seen && !how ? b("hide", "Hide some of it", "कुछ छिपाएँ", 1)
        : !seen ? b("show", "Show the verse", "पद दिखाएँ", 1) + (how < 3 ? b("more", "Hide more", "और छिपाएँ") : "")
        : b("again", "Not yet", "अभी नहीं") + (how < 3 ? b("more", "Yes, hide more", "हाँ, और छिपाएँ", 1) + b("knew", "I know it", "याद है") : b("knew", "Yes, I know it", "हाँ, याद है", 1));
      const f = $(".hr-foot .primary", dlg); if (f) f.focus({ preventScroll: true });
    }
    const save = (knew) => { const x = rec(); x.v[i] = step(x.v[i], knew); x.t = Date.now(); put(id, x); said++; };
    function end() {
      const x = rec(), k = Object.keys(x.v).length; $(".pm-bar i", dlg).style.width = (k / n) * 100 + "%";
      $(".hr-stage", dlg).innerHTML = `<div class="pm-end"><h2>${Lh("The whole text is learnt", "पूरा पाठ कण्ठस्थ हुआ")}</h2><p>${Lh("Verses come back for repeating from time to time, so that they stay.", "पद समय-समय पर दोहराने के लिए लौटेंगे, ताकि याद बने रहें।")}</p></div>`;
      $(".hr-foot", dlg).innerHTML = `<button type="button" class="btn primary" data-hr-close>${Lh("Close", "बन्द करें")}</button>`;
    }
    function rest(knew) {
      const x = rec(), left = queue.length, nw = nextNew(x), d = x.v[i][1].split("-").map(Number), days = Math.round((new Date(d[0], d[1] - 1, d[2]) - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5);
      $(".hr-stage", dlg).innerHTML = `<div class="pm-end"><h2>${knew ? Lh("Said", "याद हुआ") : Lh("Kept for tomorrow", "कल के लिए रखा")}</h2><p>${days === 1 ? Lh("This verse comes back tomorrow.", "यह पद कल फिर आएगा।") : Lh(`This verse comes back in ${days} days.`, `यह पद ${days} दिन बाद फिर आएगा।`)}</p></div>`;
      $(".hr-foot", dlg).innerHTML = `<button type="button" class="btn" data-hr-close>${Lh("Enough for today", "आज इतना ही")}</button>` + (left || nw >= 0 ? `<button type="button" class="btn primary" data-hr="next">${left ? Lh(`Next to repeat (${left})`, `अगला दोहराएँ (${left})`) : Lh("Next verse", "अगला पद")}</button>` : "");
      const f = $(".hr-foot .primary", dlg) || $(".hr-foot .btn", dlg); f.focus();
      if (!left && nw < 0) end();
    }
    dlg.addEventListener("click", (e) => {
      if (e.target.closest("[data-hr-close]")) return dlg.close();
      const b = e.target.closest("[data-hr]"); if (!b) return;
      const a = b.dataset.hr;
      if (a === "hide" || a === "more") { how = Math.min(3, how + 1); seen = false; paint(); }
      else if (a === "show") { seen = true; paint(); }
      else if (a === "again") { if (review || how > 1) { save(false); rest(false); } else { how = 0; seen = true; paint(); } }
      else if (a === "knew") { save(true); rest(true); }
      else if (a === "next") next();
    });
    dlg.addEventListener("close", () => { dlg.remove(); paintBtn(); if (location.hash === "#heart") history.replaceState(null, "", location.pathname + location.search); if (said) MS.toast(T("Saved. Your list is on “Learn by heart”.", "सहेजा गया। आपकी सूची “कण्ठस्थ करें” पृष्ठ पर है।")); btn.focus(); });
    dlg.showModal(); next();
  }
  const paintBtn = () => { const a = all()[id], d = a ? due(a, today()).length : 0; $("[data-heart-n]", btn).innerHTML = d ? ` (${Lh(String(d), String(d))})` : ""; };
  btn.addEventListener("click", () => { const cur = $(".verse.cur"), i = cur ? verses.indexOf(cur) : -1, r = all()[id]; open(i >= 0 && !(r && r.v[i]) ? i : null); });
  paintBtn();
  if (location.hash === "#heart") open(null);
})(typeof window !== "undefined" ? window : globalThis);
