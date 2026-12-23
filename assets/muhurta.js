/* /muhurta/: auspicious days for vivaha (marriage) and griha pravesh (house entry), from the rules of the
   Muhurta Chintamani that assets/panchang.js can compute. The rule set, the tags (text / commentary) and the
   limits are written up in MUHURTA.md; only the rules it marks fully computable are applied here.
   The engine half (window.Muhurta) also runs in Node for checks; the page half needs app.js (window.MS) and
   the elements written by pages/muhurta.mjs. */
(function (G) {
  "use strict";
  const DAY = 86400000;

  /* ---------- names ---------- */
  const WD = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगलवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]];
  const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
  const pakshaN = (p) => (p === "S" ? ["Shukla", "शुक्ल"] : ["Krishna", "कृष्ण"]);
  const tithiL = (t) => ({ en: pakshaN(t.p)[0] + " " + t.en, hi: pakshaN(t.p)[1] + " " + t.hi });
  const masaL = (x) => (x ? { en: (x.adhika ? "Adhika " : "") + x.en, hi: (x.adhika ? "अधिक " : "") + x.hi } : { en: "–", hi: "–" });

  /* ---------- the rules applied, each from MUHURTA.md ----------
     src: MC = Muhurta Chintamani, Wikisource numbering. kind: text = the Sanskrit verse, commentary = the
     Hindi anuvada's reading. No rule here is popular practice (MUHURTA.md found none). */
  const RULES = {
    B1: { src: "5.26", kind: "text", en: "Ayana", hi: "अयन" },
    B3: { src: "1.20-21", kind: "text", en: "Barred combination", hi: "वर्जित योग" },
    B5: { src: "1.36", kind: "text", en: "Randhra tithi", hi: "रन्ध्र तिथि" },
    B6: { src: "6.54", kind: "text", en: "Dur muhurta", hi: "दुर्मुहूर्त" },
    V1: { src: "6.13", kind: "text", en: "Sun sign", hi: "सूर्य राशि" },
    V2: { src: "6.55", kind: "text", en: "Nakshatra", hi: "नक्षत्र" },
    V4: { src: "6.55", kind: "text", en: "Tithi", hi: "तिथि" },
    V5: { src: "6.55", kind: "commentary", en: "Weekday", hi: "वार" },
    V6: { src: "6.79", kind: "text", en: "Sankranti", hi: "संक्रान्ति" },
    V8: { src: "6.66", kind: "text", en: "Dagdha tithi", hi: "दग्धा तिथि" },
    G1: { src: "13.1-2, 13.4", kind: "text", en: "Month", hi: "मास" },
    G2: { src: "13.1-2", kind: "text", en: "Nakshatra", hi: "नक्षत्र" },
    G4a: { src: "13.1", kind: "text", en: "Paksha", hi: "पक्ष" },
    G4b: { src: "13.4", kind: "text", en: "Tithi", hi: "तिथि" },
    G5: { src: "13.4", kind: "text", en: "Weekday", hi: "वार" },
    G6: { src: "1.22", kind: "text", en: "Ashvini on Tuesday", hi: "मंगलवार को अश्विनी" }
  };
  const APPLIED = { vivaha: ["B1", "B3", "B5", "V1", "V2", "V4", "V5", "V6", "V8"], griha: ["B1", "B3", "B5", "G1", "G2", "G4a", "G4b", "G5", "G6"] };
  const MAX_DAYS = 120;

  // more activities (assets/muhurta-more.js): their rules join the same tables
  const MORE = (G.MuhurtaMore && G.MuhurtaMore.ACTS) || {};
  for (const [act, a] of Object.entries(MORE)) {
    APPLIED[act] = (a.ayana ? ["B1"] : []).concat("B3", "B5", a.rules.map((r) => r.id));
    for (const r of a.rules) RULES[r.id] = { src: r.src, kind: r.kind, en: r.en, hi: r.hi };
  }

  /* ---------- the rule tables ---------- */
  // B3, MC 1.20-21: nakshatra index (0 = Ashvini), weekday (0 = Sunday) and tithi within the paksha
  const B3 = [{ nak: 12, wd: 0, tithi: 5 }, { nak: 0, wd: 2, tithi: 7 }, { nak: 4, wd: 1, tithi: 6 }, { nak: 16, wd: 3, tithi: 8 }, { nak: 26, wd: 5, tithi: 10 }, { nak: 7, wd: 4, tithi: 9 }, { nak: 3, wd: 6, tithi: 11 }];
  // V8, MC 6.66: tithi within the paksha, and the Sun's signs in which it is dagdha
  const DAGDHA = [[2, [8, 11]], [4, [1, 10]], [6, [3, 0]], [8, [5, 2]], [10, [4, 7]], [12, [9, 6]]];
  // V1, MC 6.13; V2, MC 6.55; V5, MC 6.55 (the anuvada's weekdays)
  const V1_SIGNS = [2, 10, 9, 7, 1, 0];
  const V2_NAK = [4, 12, 18, 16, 9, 3, 26, 11, 20, 25, 14];
  const V5_WD = [1, 3, 4, 5];
  // G1, MC 13.1-2, 13.4: good lunar months (0 = Chaitra); Chaitra is barred. G2: good nakshatras.
  const G1_MONTHS = [2, 10, 11, 1];
  const G2_NAK = [13, 16, 4, 26, 11, 20, 25, 3];

  /* ---------- sankranti windows for V6 (MC 6.79) ----------
     Equinox and ayana sankrantis (Mesha, Karka, Tula, Makara) bar their day and one day either side; every
     other sankranti bars the 16 ghatikas (16 x 24 minutes) before and after its moment. */
  function sankrantiBar(D, ctx) {
    const dk = Date.UTC(D.y, D.m - 1, D.d);
    for (const s of ctx.sans) {
      const special = s.rashi === 0 || s.rashi === 3 || s.rashi === 6 || s.rashi === 9;
      if (special) {
        const l = G.Panchang.local(ctx.pl, s.ms), c = Date.UTC(l.y, l.m - 1, l.d);
        if (Math.abs(dk - c) <= DAY) return { rashi: s.rashi, special: true };
      } else {
        const w = 384 * 60000; // 16 ghatikas
        if (D.from < s.ms + w && D.to > s.ms - w) return { rashi: s.rashi, special: false };
      }
    }
    return null;
  }

  /* ---------- one day against the rules ----------
     Returns [{ id, ok, en, hi }] in the order of the rules. The tithi and nakshatra are the ones at sunrise. */
  function evaluate(D, act, ctx) {
    const P = G.Panchang, t = D.tithi[0], nk = D.nakshatra[0], wd = D.wd, tl = tithiL(t);
    const out = [], add = (id, ok, en, hi) => out.push({ id, ok, en, hi });

    // B1: no marriage or house entry in Dakshinayana (Karka to Makara sankranti); 5.26 names a few rites only
    const utt = D.ayana.en === "Uttarayana", more = MORE[act];
    if (!more || more.ayana) add("B1", utt, utt ? "Uttarayana" : "Dakshinayana", utt ? "उत्तरायण" : "दक्षिणायन");

    // B3: the seven barred nakshatra + weekday + tithi combinations
    const b3 = B3.find((c) => c.nak === nk.i && c.wd === wd && c.tithi === t.k);
    add("B3", !b3, b3 ? `${nk.en} on ${WD[wd][0]} in ${t.en}` : "none of the seven", b3 ? `${WD[wd][1]} को ${nk.hi}, ${t.hi}` : "सात में से कोई नहीं");

    // B5: paksha-randhra tithis 4, 6, 8, 9, 12, 14 (MC 1.36 also lets the rest of the tithi be used when the
    // work cannot move, after leaving out a number of dandas; that is a user's fact, so it is not applied)
    const randhra = [4, 6, 8, 9, 12, 14].includes(t.k);
    add("B5", !randhra, randhra ? tl.en : "none (" + t.en + ")", randhra ? tl.hi : "कोई नहीं (" + t.hi + ")");

    if (act === "vivaha") {
      // V1: the Sun in Mithuna, Kumbha, Makara, Vrishchika, Vrishabha or Mesha
      add("V1", V1_SIGNS.includes(D.sunSign.i), D.sunSign.en, D.sunSign.hi);
      // V2: the good marriage nakshatras
      add("V2", V2_NAK.includes(nk.i), nk.en, nk.hi);
      // V4: all tithis except Chaturthi, Navami, Chaturdashi and Amavasya
      add("V4", ![4, 9, 14].includes(t.k) && t.n !== 30, tl.en, tl.hi);
      // V5: Monday, Wednesday, Thursday, Friday (the anuvada's reading)
      add("V5", V5_WD.includes(wd), WD[wd][0], WD[wd][1]);
      // V6: sankranti windows
      const sb = sankrantiBar(D, ctx);
      add("V6", !sb, sb ? `${P.RASHI[sb.rashi].en} sankranti${sb.special ? " day" : " window"}` : "none", sb ? `${P.RASHI[sb.rashi].hi} संक्रान्ति${sb.special ? " का दिन" : " का काल"}` : "कोई नहीं");
      // V8: dagdha tithi by the Sun's sign
      const dg = DAGDHA.find(([n, signs]) => n === t.k && signs.includes(D.sunSign.i));
      add("V8", !dg, dg ? `${tl.en} in ${D.sunSign.en}` : "none", dg ? `${tl.hi}, ${D.sunSign.hi} में` : "कोई नहीं");
    } else if (more) {
      for (const r of more.rules) add(r.id, ...r.test(D, ctx));
    } else {
      // G1: Uttarayana, or Jyeshtha, Magha, Phalguna, Vaishakha; Chaitra is barred (purnimanta month)
      const mo = masaL(D.masa), monthOk = D.masa && D.masa.i !== 0 && (utt || G1_MONTHS.includes(D.masa.i));
      add("G1", !!monthOk, mo.en, mo.hi);
      // G2: the good nakshatras (the old-house additions are not applied: the form does not ask)
      add("G2", G2_NAK.includes(nk.i), nk.en, nk.hi);
      // G4a: Shukla paksha, or Krishna up to the tenth tithi (MC 13.1)
      add("G4a", t.p === "S" || t.k <= 10, pakshaN(t.p)[0], pakshaN(t.p)[1]);
      // G4b: not Chaturthi, Navami, Chaturdashi, Amavasya (MC 13.4)
      add("G4b", ![4, 9, 14].includes(t.k) && t.n !== 30, tl.en, tl.hi);
      // G5: no Sunday or Tuesday
      add("G5", wd !== 0 && wd !== 2, WD[wd][0], WD[wd][1]);
      // G6: no Ashvini on Tuesday
      add("G6", !(wd === 2 && nk.i === 0), wd === 2 ? nk.en : "not Tuesday", wd === 2 ? nk.hi : "मंगलवार नहीं");
    }
    return out;
  }

  /* ---------- a range of days ---------- */
  const shift = (x, k) => { const n = new Date(Date.UTC(x.y, x.m - 1, x.d) + k * DAY); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() }; };

  function findDays(place, from, count, act) {
    const P = G.Panchang, pl = P.placeOf(place), days = [];
    let x = { y: from.y, m: from.m, d: from.d };
    for (let i = 0; i < count; i++) { days.push(P.day(pl, x.y, x.m, x.d)); x = shift(x, 1); }
    const ctx = { pl, sans: P.sankrantis(days[0].from - 2 * DAY, days[days.length - 1].to + 2 * DAY) };
    return days.map((D) => ({
      y: D.y, m: D.m, d: D.d, wd: D.wd, sunrise: D.sunrise, sunset: D.sunset,
      tithi: { n: D.tithi[0].n, p: D.tithi[0].p, k: D.tithi[0].k, en: D.tithi[0].en, hi: D.tithi[0].hi },
      nak: { i: D.nakshatra[0].i, en: D.nakshatra[0].en, hi: D.nakshatra[0].hi },
      masa: D.masa, sunSign: D.sunSign, ayana: D.ayana, dur: D.muhurta.dur || [],
      reasons: evaluate(D, act, ctx)
    }));
  }

  G.Muhurta = { RULES, APPLIED, MAX_DAYS, findDays, evaluate, sankrantiBar };

  /* ================================================== the page ================================================== */
  if (typeof document === "undefined") return;
  const root = document.querySelector("[data-mh]");
  if (!root) return;
  const MS = G.MS, P = G.Panchang;
  const out = root.querySelector("[data-mh-out]");
  if (!out) return;
  if (!MS || !P || !P.day) {
    if (out) out.innerHTML = MS ? `<p>${MS.Lh("The panchang could not be loaded. Please reload the page.", "पंचांग लोड नहीं हो सका। पृष्ठ फिर से लोड करें।")}</p>` : "<p>The panchang could not be loaded. Please reload the page.</p>";
    return;
  }
  const { Lh, esc, lang, store } = MS;
  const $ = (s, r = root) => r.querySelector(s);
  const pad = (n) => String(n).padStart(2, "0");
  const form = $("[data-mh-form]"), actIn = $("[data-mh-act]"), fromIn = $("[data-mh-from]"), toIn = $("[data-mh-to]"), sel = $("[data-mh-places]");

  /* ---------- state ---------- */
  const S = { act: actIn ? actIn.value : "vivaha", pl: null };
  const okPlace = (o) => o && isFinite(o.lat) && isFinite(o.lon) && o.tz;
  function initPlace() {
    let pl = P.savedPlace();
    if (typeof pl === "string") pl = P.placeOf(pl); else if (!okPlace(pl)) pl = P.placeOf("delhi");
    S.pl = pl;
  }
  function remember(pl) {
    if (pl.key !== "custom") store.set("place", pl.key);
    else { store.set("place", "custom"); store.put("placeObj", { en: pl.en, lat: pl.lat, lon: pl.lon, tz: pl.tz }); }
  }

  const addMonths = (x, k) => {
    const t = new Date(Date.UTC(x.y, x.m - 1 + k, 1)), y = t.getUTCFullYear(), m = t.getUTCMonth();
    return { y, m: m + 1, d: Math.min(x.d, new Date(Date.UTC(y, m + 1, 0)).getUTCDate()) };
  };
  const ymd = (x) => `${x.y}-${pad(x.m)}-${pad(x.d)}`;
  const parseDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; };

  G.addEventListener("beforeprint", () => root.querySelectorAll(".mh-why").forEach((d) => { d.open = true; }));

  function paintPlaces() {
    const hi = lang() === "hi", keys = Object.keys(P.PLACES);
    const nm = (k) => (hi ? P.PLACES[k].hi : P.PLACES[k].en);
    const sortBy = (a, b) => nm(a).localeCompare(nm(b), hi ? "hi" : "en");
    const india = keys.filter((k) => P.PLACES[k].tz === "Asia/Kolkata").sort(sortBy), abroad = keys.filter((k) => P.PLACES[k].tz !== "Asia/Kolkata").sort(sortBy);
    sel.innerHTML = (S.pl.key === "custom" ? `<option value="custom">${esc(S.pl.en || "")}</option>` : "")
      + `<optgroup label="${hi ? "भारत" : "India"}">${india.map((k) => `<option value="${k}">${esc(P.PLACES[k][hi ? "hi" : "en"])}</option>`).join("")}</optgroup>`
      + `<optgroup label="${hi ? "अन्य देश" : "Other countries"}">${abroad.map((k) => `<option value="${k}">${esc(P.PLACES[k][hi ? "hi" : "en"])}</option>`).join("")}</optgroup>`;
    sel.value = S.pl.key;
  }

  /* ---------- formatting ---------- */
  const timeL = (ms) => {
    if (ms == null) return Lh("none", "नहीं");
    const l = P.local(S.pl, Math.round(ms / 60000) * 60000), h12 = l.h % 12 || 12;
    return Lh(`${h12}:${pad(l.mi)} ${l.h < 12 ? "am" : "pm"}`, `${pad(l.h)}:${pad(l.mi)}`);
  };
  const rangeL = (r) => `${timeL(r[0])}${Lh("–", "–")}${timeL(r[1])}`;
  const dateTxt = (y, m, d, wd, hi) => (hi ? `${WD[wd][1]}, ${d} ${MON[m - 1][1]} ${y}` : `${WD[wd][0]}, ${d} ${MON[m - 1][0]} ${y}`);
  const srcL = (s) => Lh("MC " + s, "मु.चि. " + s);
  const tagL = (kind) => `<span class="mh-tag mh-tag-${kind === "commentary" ? "com" : "text"}">${kind === "commentary" ? Lh("commentary", "टीका") : Lh("text", "ग्रन्थ")}</span>`;
  const placeL = () => (S.pl.key === "custom" ? Lh(esc(S.pl.en || ""), esc(S.pl.hi || S.pl.en || "")) : Lh(esc(S.pl.en), esc(S.pl.hi)));

  /* ---------- one day card ---------- */
  function dayCard(r) {
    const tl = tithiL(r.tithi);
    const passed = r.reasons.filter((x) => x.ok);
    const reasons = passed.map((x) => {
      const rule = RULES[x.id];
      return `<li>${tagL(rule.kind)} <span class="mh-rl">${Lh(rule.en, rule.hi)}</span>: <b>${Lh(esc(x.en), esc(x.hi))}</b> <span class="mh-src">${srcL(rule.src)}</span></li>`;
    }).join("");
    const dur = r.dur.length ? `<p class="mh-avoid"><span class="mh-rl">${Lh("Dur muhurta", "दुर्मुहूर्त")}</span>: ${r.dur.map(rangeL).join(", ")} ${Lh("avoid it for the ceremony", "संस्कार के लिए इसे टालें")} <span class="mh-src">${srcL("6.54")}</span></p>` : "";
    const no = S.act === "yatra" ? G.MuhurtaMore.barred(r.wd, r.nak.i) : null;
    const way = no && no.en ? `<p class="mh-avoid"><span class="mh-rl">${Lh("Do not set out towards", "इस दिशा में प्रस्थान न करें")}</span>: <b>${Lh(no.en, no.hi)}</b> <span class="mh-src">${srcL("11.10")}</span></p>` : "";
    return `<article class="mh-day">
<header class="mh-dhead"><h2>${Lh(dateTxt(r.y, r.m, r.d, r.wd, false), dateTxt(r.y, r.m, r.d, r.wd, true))}</h2>
<p class="mh-sub">${Lh(esc(r.nak.en), esc(r.nak.hi))} · ${Lh(esc(tl.en), esc(tl.hi))} · ${Lh(WD[r.wd][0], WD[r.wd][1])}</p>
<p class="mh-times"><span>${Lh("Sunrise", "सूर्योदय")} ${timeL(r.sunrise)}</span> <span>${Lh("Sunset", "सूर्यास्त")} ${timeL(r.sunset)}</span></p></header>
${way}${dur}
<details class="mh-why"><summary>${Lh(`Why this day passes: ${passed.length} rules`, `यह दिन क्यों चुना गया: ${MS.devNum(passed.length)} नियम`)}</summary><ul class="mh-reasons">${reasons}</ul></details>
</article>`;
  }

  /* ---------- the rules and sources at the bottom ---------- */
  function rulesBlock(act) {
    const applied = APPLIED[act].map((id) => {
      const r = RULES[id];
      return `<li><span class="mh-rn">${Lh(r.en, r.hi)}</span> ${tagL(r.kind)} <span class="mh-src">${srcL(r.src)}</span></li>`;
    }).join("");
    const more = MORE[act];
    const notChecked = more ? `<ul class="mh-nc">
<li>${Lh(esc(more.not[0]), esc(more.not[1]))}</li>
<li>${Lh("The lagna and planets, your birth details and family custom.", "लग्न और ग्रह, आपका जन्म-विवरण और कुल-परम्परा।")}</li>
<li>${Lh("MC 1.36 lets the later part of the tithis 4, 6, 8, 9, 12 and 14 be used when the work cannot move; the finder leaves out the whole day, even where the rite’s own verse names one of them.", "मु.चि. १.३६ कार्य टल न सके तो ४, ६, ८, ९, १२, १४ तिथियों का बाद का भाग लेने देता है; यह खोज पूरा दिन छोड़ती है, चाहे कर्म का अपना श्लोक उनमें से कोई तिथि बताता हो।")}</li>
</ul>` : `<ul class="mh-nc">
<li>${Lh("Lagna and planets (MC 6.67–91, 13.1–6): the finder has no lagna scan and no planet positions in the houses.", "लग्न और ग्रह (मु.चि. ६.६७–९१, १३.१–६): इस खोज में लग्न-गणना और भावों में ग्रहों की स्थिति नहीं है।")}</li>
<li>${Lh("Birth data (MC 1.34–35, 6.14, 6.21–35, 13.4): janma nakshatra, month and tithi, the parents’ tithi, the couple’s matching, varna and vashya.", "जन्म-विवरण (मु.चि. १.३४–३५, ६.१४, ६.२१–३५, १३.४): जन्म-नक्षत्र, जन्म-मास और तिथि, माता-पिता की तिथि, कन्या-वर का मिलान, वर्ण और वश्य।")}</li>
<li>${Lh("Tables and planet positions not computed here (MC 5.26–28, 6.55–60, 6.80, 2.2–8, 13.2): vedha, the Jupiter and Venus states, planet sankrantis, the nakshatra classes.", "जो सारणियाँ और ग्रह-दशाएँ गणना में नहीं हैं (मु.चि. ५.२६–२८, ६.५५–६०, ६.८०, २.२–८, १३.२): वेध, गुरु-शुक्र की दशाएँ, ग्रह-संक्रान्तियाँ, नक्षत्र-वर्ग।")}</li>
<li>${Lh("The door direction (MC 13.1, 13.5–6): this form does not ask it.", "द्वार की दिशा (मु.चि. १३.१, १३.५–६): यह फ़ॉर्म इसे नहीं पूछता।")}</li>
<li>${Lh("Not applied, as only part can be computed (MC 6.94, 6.100–102, 13.2): the godhuli window, sankirna-varna marriages, the old-house exceptions, kala-shuddhi. These depend on facts this form does not ask. Family custom (kulachara, sampradaya) is not in any text.", "गणना से पूरे नहीं जाँचे जा सकते, इसलिए लागू नहीं (मु.चि. ६.९४, ६.१००–१०२, १३.२): गोधूलि काल, संकीर्ण-वर्ण विवाह, पुराने घर की छूट, काल-शुद्धि। ये ऐसी बातों पर निर्भर हैं जो यह फ़ॉर्म नहीं पूछता। कुलाचार और सम्प्रदाय किसी ग्रन्थ में नहीं हैं।")}</li>
</ul>`;
    return `<details class="mh-rules">
<summary>${Lh("Rules and sources", "नियम और स्रोत")}</summary>
<h2>${Lh("Applied in this search", "इस खोज में लगाए गए")}</h2>
<ul class="mh-ar">${applied}</ul>
<p class="small muted">${Lh("Barred combination: MC 1.31 says the bad combinations of tithi, weekday and nakshatra, those of 1.20-21 among them, are to be avoided only in the Huna, Vanga (Bengal) and Khasha lands. The finder applies the 1.20-21 rule everywhere, so it may leave out a day that the text would allow where you are.", "वर्जित योग: मु.चि. १.३१ के अनुसार तिथि, वार और नक्षत्र से बने कुयोग, जिनमें १.२०–२१ के योग भी हैं, केवल हूण, वंग (बंगाल) और खश देशों में वर्जनीय हैं। यह खोज १.२०–२१ का नियम हर स्थान पर लगाती है, इसलिए हो सकता है कि वह कोई ऐसा दिन छोड़ दे जिसे ग्रन्थ आपके स्थान पर मानता है।")}</p>
<h2>${Lh("Shown, not a bar on the whole day", "दिखाया गया, पूरा दिन वर्जित नहीं")}</h2>
<ul class="mh-nc">
<li>${Lh("The dur muhurta of the weekday (MC 6.54) is a window inside the day; it is shown on each day to be avoided, not used to bar the day.", "वार का दुर्मुहूर्त (मु.चि. ६.५४) दिन के भीतर का काल है; हर दिन पर टालने के लिए दिखाया जाता है, दिन वर्जित करने के लिए नहीं।")}</li>
${more ? "" : `<li>${Lh("Godhuli on Jupiter’s day after sunset and on Saturn’s day before sunset (MC 6.102) concerns only the godhuli muhurta, and the godhuli window itself can only partly be computed (MC 6.100–101).", "गुरुवार को सूर्यास्त के बाद और शनिवार को सूर्यास्त से पहले गोधूलि (मु.चि. ६.१०२) केवल गोधूलि मुहूर्त का नियम है, और गोधूलि का काल ही गणना से पूरा नहीं निकलता (मु.चि. ६.१००–१०१)।")}</li>`}
</ul>
<h2>${Lh("Not checked", "जो नहीं जाँचा गया")}</h2>
${notChecked}
</details>`;
  }

  /* ---------- results ---------- */
  function busy() { out.innerHTML = `<p class="muted mh-working">${Lh("Working out the days…", "दिन निकाले जा रहे हैं…")}</p>`; }

  function run() {
    const f = parseDate(fromIn.value), t = parseDate(toIn.value);
    if (!f || !t) { out.innerHTML = `<p>${Lh("Choose both dates.", "दोनों तारीख़ें चुनें।")}</p>`; return; }
    if (Date.UTC(t.y, t.m - 1, t.d) < Date.UTC(f.y, f.m - 1, f.d)) { out.innerHTML = `<p>${Lh("The end date is before the start date. Change the dates.", "अन्तिम तारीख़ पहली तारीख़ से पहले है। तारीख़ें बदलें।")}</p>`; return; }
    let count = Math.round((Date.UTC(t.y, t.m - 1, t.d) - Date.UTC(f.y, f.m - 1, f.d)) / DAY) + 1, cut = false;
    if (count > MAX_DAYS) { count = MAX_DAYS; cut = true; }
    busy();
    setTimeout(() => {
      let rows;
      try { rows = G.Muhurta.findDays(S.pl, f, count, S.act); }
      catch (e) { if (G.console) G.console.error(e); out.innerHTML = `<p>${Lh("Could not work out the days. Try a shorter range or another place.", "इस अवधि और स्थान के दिन नहीं निकल सके। कम अवधि या दूसरा स्थान चुनें।")}</p>`; return; }
      const pass = rows.filter((r) => r.reasons.every((x) => x.ok));
      const last = shift(f, count - 1), wd0 = rows[0].wd, wd1 = rows[rows.length - 1].wd;
      const cutL = cut ? ` ${Lh(`Only the first ${MAX_DAYS} days were checked.`, `केवल पहले ${MAX_DAYS} दिन जाँचे गए।`)}` : "";
      if (!pass.length) {
        out.innerHTML = `<div class="mh-empty"><p><b>${Lh("No day in this range passes all the rules checked.", "इस अवधि में कोई दिन सभी जाँचे गए नियमों पर खरा नहीं उतरता।")}</b> ${Lh("Widen the range or choose another place. The rules not checked (lagna, birth stars, family custom) can still bar a date, so a day outside this list may be chosen by your purohit.", "अवधि बढ़ाएँ या दूसरा स्थान चुनें। जो नियम नहीं जाँचे गए (लग्न, जन्म-नक्षत्र, कुल-परम्परा) वे भी किसी दिन को रोक सकते हैं, और आपके पुरोहित इस सूची से बाहर का दिन भी चुन सकते हैं।")}${cutL}</p>
<p class="mh-count small muted">${Lh(`${count} days checked, ${dateTxt(f.y, f.m, f.d, wd0, false)} to ${dateTxt(last.y, last.m, last.d, wd1, false)}, at ${S.pl.en}.`, `${dateTxt(f.y, f.m, f.d, wd0, true)} से ${dateTxt(last.y, last.m, last.d, wd1, true)} तक, ${S.pl.hi} में, ${count} दिन जाँचे गए।`)}</p></div>` + rulesBlock(S.act);
        return;
      }
      const sumEn = `${pass.length} ${pass.length === 1 ? "day passes" : "days pass"} every checked rule, ${dateTxt(f.y, f.m, f.d, wd0, false)} to ${dateTxt(last.y, last.m, last.d, wd1, false)}, at ${S.pl.en}.`;
      const sumHi = `${dateTxt(f.y, f.m, f.d, wd0, true)} से ${dateTxt(last.y, last.m, last.d, wd1, true)} तक, ${S.pl.hi} में, ${pass.length} दिन सभी जाँचे गए नियमों पर ${pass.length === 1 ? "खरा उतरता है" : "खरे उतरते हैं"}।`;
      out.innerHTML = `<p class="mh-sum">${Lh(esc(sumEn), esc(sumHi))}${cutL}</p>
<p class="mh-count small muted">${Lh(`${count} days checked; ${count - pass.length} were barred by at least one rule.`, `${count} दिन जाँचे गए; ${count - pass.length} किसी न किसी नियम से वर्जित हैं।`)}</p>
<div class="mh-days">${pass.map(dayCard).join("")}</div>` + rulesBlock(S.act);
    }, 30);
  }

  /* ---------- events ---------- */
  initPlace();
  const want = new URLSearchParams(location.search).get("act");
  if (want && APPLIED[want]) { actIn.value = want; S.act = want; }
  const today = P.local(S.pl, Date.now()), end = addMonths(today, 3);
  fromIn.value = ymd(today); toIn.value = ymd(end);
  paintPlaces();
  actIn.addEventListener("change", () => { S.act = actIn.value; run(); });
  sel.addEventListener("change", () => { if (sel.value === "custom") return; S.pl = P.placeOf(sel.value); remember(S.pl); run(); });
  fromIn.addEventListener("change", run); toIn.addEventListener("change", run);
  form.addEventListener("submit", (e) => { e.preventDefault(); run(); });
  document.addEventListener("langchange", () => { paintPlaces(); run(); });
  setTimeout(run, 0);
})(typeof window !== "undefined" ? window : globalThis);
