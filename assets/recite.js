/* Recitation marks under Sanskrit verses, both off until the reader turns them on (the checkboxes in the toolbar):
   "Sounds to watch" (a short list under each verse) and "Heavy syllables" (a tint on every guru syllable).
   Sources, read on Sanskrit Wikisource on 23 Dec 2026 and cited to the reader in the note above the verses:
   - heavy syllable: Shrutabodha 2 (before a joined consonant, long, with anusvara or visarga; optional at the end of a
     quarter); Ashtadhyayi 1.4.11-12 (samyoge guru, dirgham ca);
   - places of the sounds: Paniniya Shiksha 17; visarga takes the place of its vowel: 22; anusvara before r, sha, ssa,
     sa, ha: 23; swallowed syllables are a fault: 35;
   - anusvara before a consonant of the five groups: Ashtadhyayi 8.4.58.
   The marks are worked out from the spelling; nobody has checked them verse by verse, and the note says so.
   Hindi (Awadhi) and Marathi verses are left alone: their metre counts differently.
   The first half is plain functions (also run by Node to check them against known metres); the second half is the page. */
(function (G) {
  "use strict";
  const CONS = /[\u0915-\u0939\u0958-\u095F]/;
  const VOWEL = /[\u0904-\u0914\u0950\u0960\u0961]/;
  const MATRA = /[\u093A\u093B\u093E-\u094C\u094E\u094F\u0962\u0963]/;
  const MARK = /[\u0900-\u0903\u0951-\u0954\u1CD0-\u1CFF\uA8E0-\uA8FF\u200C\u200D]/;
  const LONG = /[\u0906\u0908\u090A\u0960\u0961\u090F\u0910\u0913\u0914\u0950\u093E\u0940\u0942\u0944\u0963\u0947\u0948\u094B\u094C]/;
  const HEAVY_MARK = /[\u0902\u0903]/;   // anusvara, visarga (chandrabindu does not make a syllable heavy)

  // Devanagari → units: syllables {s, e, onset, long, am}, closing consonants {coda}, and barriers {stop}
  function parse(text) {
    const out = [];
    let i = 0;
    const marks = (u) => { while (i < text.length && MARK.test(text[i])) { if (HEAVY_MARK.test(text[i])) u.am = true; i++; } };
    while (i < text.length) {
      const c = text[i], s = i;
      if (VOWEL.test(c)) {
        const u = { s, onset: 0, long: LONG.test(c) };
        i++; marks(u); u.e = i; out.push(u);
      } else if (CONS.test(c)) {
        const u = { s, onset: 0 };
        for (;;) {
          u.onset++; i++;
          if (text[i] === "\u093C") i++;              // nukta
          if (text[i] !== "\u094D") break;            // not joined: the vowel follows
          i++;
          while (text[i] === "\u200C" || text[i] === "\u200D") i++;
          if (!CONS.test(text[i] || "")) { u.coda = true; break; }
        }
        if (!u.coda) { if (MATRA.test(text[i] || "")) { u.long = LONG.test(text[i]); i++; } marks(u); }
        u.e = i; out.push(u);
      } else {
        // a space or an avagraha lets the next word's consonants still count; a danda, a line end or a figure does not
        if (!/[ \t\u00A0\u093D\u200C\u200D'’]/.test(c)) out.push({ stop: true });
        i++;
      }
    }
    return out;
  }
  // [start, end] of every heavy syllable
  function heavy(text) {
    const u = parse(text), out = [];
    for (let k = 0; k < u.length; k++) {
      const a = u[k], b = u[k + 1];
      if (a.stop || a.coda) continue;
      if (a.long || a.am || (b && !b.stop && (b.coda || b.onset > 1))) out.push([a.s, a.e]);
    }
    return out;
  }

  // the sounds of one verse that are often missed: [{k, ch, en, hi, words: []}], in the order of SOUNDS
  const NASAL = [["\u0915-\u0919", "ङ्"], ["\u091A-\u091E", "ञ्"], ["\u091F-\u0923", "ण्"], ["\u0924-\u0928", "न्"], ["\u092A-\u092E", "म्"]];
  const SOUNDS = [
    { ch: "श", en: "at the palate", hi: "तालव्य", re: /श/ },
    { ch: "ष", en: "roof of the mouth", hi: "मूर्धन्य", re: /(^|[^\u094D]|[^क]\u094D)ष/ },
    { ch: "ण", en: "roof of the mouth", hi: "मूर्धन्य", re: /ण/ },
    { ch: "ऋ", en: "vowel, roof of the mouth", hi: "मूर्धन्य स्वर", re: /[ऋॠृॄ]/ },
    { ch: "ज्ञ", en: "ज् + ञ", hi: "ज् + ञ", re: /ज्ञ/ },
    { ch: "क्ष", en: "क् + ष", hi: "क् + ष", re: /क्ष/ },
    { ch: "ः", en: "a breath after the vowel", hi: "स्वर के बाद साँस", re: /ः/ },
    ...NASAL.map(([range, as]) => ({ ch: "ं", en: "say " + as, hi: as + " बोलें", re: new RegExp("\u0902(?=[" + range + "])") })),
    { ch: "ं", en: "a nasal of its own, not न् or म्", hi: "शुद्ध अनुस्वार, न् या म् नहीं", re: /\u0902(?=[रशषसह])/ }
  ];
  function sounds(text) {
    const words = String(text).split(/[\s।॥,;:.!?()'"‘’“”\-–—०-९0-9]+/).filter(Boolean);
    return SOUNDS.map((x, k) => ({ k, ch: x.ch, en: x.en, hi: x.hi, words: [...new Set(words.filter((w) => x.re.test(w)))].slice(0, 2) })).filter((x) => x.words.length);
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { parse, heavy, sounds };
  if (typeof document === "undefined") return;

  /* ---------- the page ---------- */
  const MS = G.MS, rw = document.querySelector(".read-wrap"), list = rw && rw.querySelector(".verses");
  const boxes = [...document.querySelectorAll("[data-aid]")];
  if (!MS || !list || !boxes.length) return;
  const { Lh, T, store, esc, toast } = MS, root = document.documentElement;
  const isSa = (el) => (el.getAttribute("data-dev-lang") || el.getAttribute("lang")) === "sa";
  const canPaint = !!(G.CSS && CSS.highlights && G.Highlight);
  if (!canPaint) boxes.filter((b) => b.dataset.aid === "guru").forEach((b) => { b.closest("label").hidden = true; });
  const on = { sounds: store.get("aid:sounds") === "1", guru: canPaint && store.get("aid:guru") === "1" };
  // the script the reader chose (assets/script.js): the tint is only for Devanagari, the listed words follow the script
  const script = () => (G.Script && Script.get ? Script.get() : "deva");
  const devaShown = () => script() === "deva";
  // the verse as written, in Devanagari, whatever script is showing
  const source = (vx) => (vx.getAttribute("data-dev") || vx.innerHTML).replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "");

  let legend = null;
  function addLegend() {
    if (legend) return;
    const ws = (title, en, hi) => `<a href="https://sa.wikisource.org/wiki/${encodeURIComponent(title)}" rel="noopener" target="_blank">${Lh(en, hi)}</a>`;
    legend = document.createElement("details");
    legend.className = "rd-legend";
    legend.innerHTML = `<summary>${Lh("About these marks, with sources", "इन चिह्नों का अर्थ और स्रोत")}</summary>
      <div class="rd-l-guru"><p>${Lh("A <mark>tinted</mark> syllable is heavy (guru): its vowel is long, or it has ं or ः, or a joined consonant follows it (Shrutabodha 2; Ashtadhyayi 1.4.11-12). The last syllable of a quarter may count either way.", "<mark>रंग वाला</mark> अक्षर गुरु है: उसका स्वर दीर्घ है, या उस पर ं या ः है, या उसके बाद संयुक्त व्यंजन आता है (श्रुतबोध २; अष्टाध्यायी १.४.११-१२)। चरण का अन्तिम अक्षर विकल्प से गुरु माना जाता है।")}</p></div>
      <div class="rd-l-sounds"><ul>
        <li>${Lh("श is made at the palate, like च. ष and ण at the roof of the mouth, like ट. स at the teeth, like त (Paniniya Shiksha 17).", "श तालु से, च की तरह। ष और ण मूर्धा से, ट की तरह। स दाँतों से, त की तरह (पाणिनीय शिक्षा १७)।")}</li>
        <li>${Lh("ऋ is a vowel made at the roof of the mouth (Paniniya Shiksha 17). Many say रि or रु (popular usage).", "ऋ मूर्धा से बोला जाने वाला स्वर है (पाणिनीय शिक्षा १७)। बहुत लोग रि या रु बोलते हैं (लोक-व्यवहार)।")}</li>
        <li>${Lh("ज्ञ is ज् joined to ञ, both palate sounds (Paniniya Shiksha 17). Many say ग्य or द्न्य (popular usage). क्ष is क् joined to ष.", "ज्ञ में ज् और ञ जुड़े हैं, दोनों तालव्य (पाणिनीय शिक्षा १७)। बहुत लोग ग्य या द्न्य बोलते हैं (लोक-व्यवहार)। क्ष में क् और ष जुड़े हैं।")}</li>
        <li>${Lh("ः is sounded in the same place as the vowel before it (Paniniya Shiksha 22).", "ः अपने से पहले वाले स्वर के स्थान से ही बोला जाता है (पाणिनीय शिक्षा २२)।")}</li>
        <li>${Lh("ं before a consonant from क to म is said as the nasal of that group: ङ्, ञ्, ण्, न् or म् (Ashtadhyayi 8.4.58). Before र, श, ष, स or ह it stays a nasal sound of its own (Paniniya Shiksha 23).", "क से म तक के व्यंजन से पहले ं उसी वर्ग का पंचम अक्षर बोला जाता है: ङ्, ञ्, ण्, न् या म् (अष्टाध्यायी ८.४.५८)। र, श, ष, स और ह से पहले वह शुद्ध अनुस्वार रहता है (पाणिनीय शिक्षा २३)।")}</li>
        <li>${Lh("Say every syllable, including the last अ of a word such as योग, which Hindi speech often drops. Swallowed syllables are counted a fault (Paniniya Shiksha 35).", "हर अक्षर बोलें, योग जैसे शब्द का अन्तिम अ भी, जो हिन्दी बोलचाल में प्रायः छूट जाता है। अक्षर निगल जाना दोष गिना गया है (पाणिनीय शिक्षा ३५)।")}</li>
      </ul></div>
      <p>${Lh("Marked by rule from the spelling, not checked verse by verse. A teacher’s way of saying a line comes first. Read on Sanskrit Wikisource:", "चिह्न वर्तनी से नियम के अनुसार लगते हैं, हर पद जाँचा नहीं गया। गुरु से सीखा उच्चारण पहले है। संस्कृत विकिस्रोत पर पढ़ें:")} ${ws("पाणिनीयशिक्षा", "Paniniya Shiksha", "पाणिनीय शिक्षा")}, ${ws("श्रुतबोधः (परीक्षोपकारिणीटीकासहितः)", "Shrutabodha", "श्रुतबोध")}, ${ws("अष्टाध्यायी", "Ashtadhyayi", "अष्टाध्यायी")}.</p>`;
    list.before(legend);
  }

  let listed = false;
  function addSounds(again) {
    if (listed && !again) return;
    listed = true;
    const sc = script(), show = (s) => (devaShown() || !G.Script ? s : Script.t(s, sc, "sa"));
    list.querySelectorAll(".verse").forEach((v) => {
      const vx = v.querySelector(".vx"), old = v.querySelector(".rd-snd");
      if (old) old.remove();
      if (!vx || !isSa(vx)) return;
      const found = sounds(source(vx));
      if (!found.length) return;
      const ul = document.createElement("ul");
      ul.className = "rd-snd";
      ul.setAttribute("aria-label", T("Sounds to watch", "उच्चारण पर ध्यान"));
      ul.innerHTML = found.map((x) => `<li><b>${x.ch === "ं" || x.ch === "ः" ? x.ch : esc(show(x.ch))}</b> ${Lh(x.en, x.hi)}: <span class="rd-w">${esc(x.words.map(show).join(", "))}</span></li>`).join("");
      v.insertBefore(ul, v.querySelector(".vacts"));
    });
  }

  // the tint: ranges over the verse's own text nodes, so nothing in the verse is rewritten
  function ranges(el, add) {
    let text = "";
    const nodes = [];
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { nodes.push([text.length, n]); text += n.data; }
      else text += "\n";
    }
    for (const [s, e] of heavy(text)) {
      let k = nodes.length - 1;
      while (k >= 0 && nodes[k][0] > s) k--;
      if (k < 0 || e - nodes[k][0] > nodes[k][1].length) continue;
      const r = new Range();
      r.setStart(nodes[k][1], s - nodes[k][0]); r.setEnd(nodes[k][1], e - nodes[k][0]);
      add(r);
    }
  }
  function paint() {
    if (!canPaint) return;
    CSS.highlights.delete("ms-guru");
    if (!on.guru || !devaShown()) return;
    const h = new Highlight();
    document.querySelectorAll(".verses .vx, dialog.paath .vx").forEach((el) => { if (isSa(el)) ranges(el, (r) => h.add(r)); });
    CSS.highlights.set("ms-guru", h);
  }
  let due = 0;
  const later = () => { if (!on.guru || due) return; due = setTimeout(() => { due = 0; paint(); }, 120); };

  function apply() {
    if (on.sounds || on.guru) addLegend();
    if (on.sounds) addSounds();
    root.classList.toggle("show-sounds", on.sounds);
    root.classList.toggle("show-guru", on.guru);
    paint();
  }
  // the lists make the text longer: hold the verse in view where it is while they are added or taken away
  function holding(change) {
    // measured from the toolbar's first row: the open panel covers the very verse being read
    const row = document.querySelector("#rtools [data-rd-pos]") || document.getElementById("rtools"), edge = Math.max(0, row ? row.getBoundingClientRect().bottom : 0) + 40;
    const v = [...list.querySelectorAll(".verse")].find((x) => x.getBoundingClientRect().bottom > edge);
    if (!v || list.getBoundingClientRect().top > edge) return change();
    const top = v.getBoundingClientRect().top;
    change();
    // two frames on, after the browser's own scroll anchoring has had its say
    requestAnimationFrame(() => requestAnimationFrame(() => scrollBy({ top: v.getBoundingClientRect().top - top, behavior: "instant" })));
  }
  boxes.forEach((b) => {
    const k = b.dataset.aid;
    b.checked = !!on[k];
    b.addEventListener("change", () => {
      on[k] = b.checked; store.set("aid:" + k, b.checked ? "1" : "0"); holding(apply);
      if (b.checked) toast(k === "guru" && !devaShown() ? T("The tint is shown only in Devanagari", "रंग केवल देवनागरी लिपि में दिखता है") : T("Explained above the first verse", "अर्थ पहले पद के ऊपर लिखा है"));
    });
  });
  // Paath mode draws its own copy of a verse, and the script picker rewrites the text: tint again after either
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("scriptchange", () => { if (listed) addSounds(true); later(); });
  apply();
})(typeof window !== "undefined" ? window : globalThis);
