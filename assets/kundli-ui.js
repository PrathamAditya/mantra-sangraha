/* Kundli page: form, charts (North / South Indian), tables, dasha, ashtakavarga, transits, Sade Sati, saving.
   The result is in four tabs: Overview, Today, Dasha and Full chart; everything prints. The section ids (#ksum, #kdasha...)
   are kept and a link to one opens its tab.
   Needs app.js (window.MS), kundli.js, kundli-common.js, kundli-today.js and kundli-day.js; uses kundli-life.js if present. */
(function () {
  "use strict";
  const MS = window.MS, K = window.Kundli, C = window.KC, T = window.KToday, DAYV = window.KDay;
  const box = document.querySelector("[data-kundli]");
  if (!box || !MS || !K || !C || !T || !DAYV) return;
  const { Lh, esc, devNum, store, toast } = MS;
  const { Nn, nm, pName, sName, sFull, nak, dms, fDate, fMonth, fTime, fOff, ordEn, ho, list, ref, hi } = C;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const DIGNITY = { exalted: ["exalted", "उच्च"], debilitated: ["debilitated", "नीच"], moolatrikona: ["moolatrikona", "मूलत्रिकोण"], own: ["own sign", "स्वराशि"],
    "great friend": ["great friend", "अधिमित्र"], friend: ["friend", "मित्र"], neutral: ["neutral", "सम"], enemy: ["enemy", "शत्रु"], "great enemy": ["great enemy", "अधिशत्रु"] };
  const SEVEN = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa"];
  const YEAR = 365.25 * 864e5;

  /* ---------- form ---------- */
  const f = $("#kform");
  const form = C.bindForm(f);
  const out = $("#kout");
  let current = null; // { data, inp, r, sat }
  let currentId = null;
  let style = C.getStyle();
  let vsel = +store.get("kvarga", "9") || 9;
  let transitDay = null; // "YYYY-MM-DD" or null for today
  let curTab = "over";

  /* ---------- tabs, folds and the words that explain a section ---------- */
  const TABS = [["over", "Overview", "सार"], ["today", "Today", "आज"], ["dasha", "Dasha", "दशा"], ["full", "Full chart", "पूरी कुण्डली"]];
  const TAB_OF = { ksum: "over", klife: "over", ktoday: "today", kdates: "today", kupaya: "today", kdasha: "dasha", ksade: "dasha", kbirth: "full", kcharts: "full", kplanets: "full", khouses: "full", kyogas: "full", kav: "full", ktransit: "full", kmatch: "full", kwords: "full" };
  const exp = (en, h) => `<p class="kx-exp">${Lh(en, h)}</p>`;
  const fold = (id, title, about, body, open) => `<details class="ksec kx-fold" id="${id}" data-k="${id}"${open ? " open" : ""}><summary><h2>${title}</h2><span class="kx-exp">${about}</span></summary><div class="kx-fold-b">${body}</div></details>`;
  const jump = (items) => `<nav class="kx-jump noprint" aria-label="${MS.T("Sections", "अनुभाग")}">${items.map(([id, en, h]) => `<a href="#${id}">${Lh(en, h)}</a>`).join("")}</nav>`;
  const needTime = (what, h) => `<p class="muted">${Lh(`${what} need the time of birth, so they are not shown.`, `${h} के लिए जन्म-समय चाहिए, इसलिए नहीं दिखाया गया।`)}</p>`;
  // what the chosen hours leave open (birth time not known)
  const signVaries = () => current.unk && current.unk.signs.length > 1;
  const starVaries = () => current.unk && current.unk.stars.length > 1;
  const orList = (segs, name, sep) => [...new Set(segs.map((x) => x.v))].map(name).join(sep);

  /* ---------- sections ---------- */
  const fact = (k, v) => `<div class="fact"><span>${k}</span><b>${v}</b></div>`;

  function sectionAshtakavarga(r) {
    const { bav, sav } = r.ashtakavarga, L = r.lagna;
    const items = sav.map((n, s) => ({ txt: n, sign: s, cls: n >= 28 ? "strong" : "weak" }));
    const chart = `<figure class="kfig">${C.chartSVG(style, L, items, ["Sarva", "सर्व", ""])}<figcaption>${Lh("Sarvashtakavarga: bindus in each sign", "सर्वाष्टकवर्ग: हर राशि के बिन्दु")}</figcaption></figure>`;
    const hs = Array.from({ length: 12 }, (_, i) => (L + i) % 12);
    const row = (label, arr, cls = "") => `<tr class="${cls}"><th scope="row">${label}</th>${hs.map((s) => `<td class="kn${arr[s] >= 5 && !cls ? " good" : ""}">${Nn(arr[s])}</td>`).join("")}<td class="kn">${Nn(arr.reduce((a, b) => a + b, 0))}</td></tr>`;
    const table = `<div class="tscroll" tabindex="0"><table class="ktable kav"><thead><tr><th scope="col">${Lh("House", "भाव")}</th>${hs.map((s, i) => `<th scope="col" class="kn">${Nn(i + 1)}<small>${sName(s)}</small></th>`).join("")}<th scope="col">${Lh("Total", "योग")}</th></tr></thead>
      <tbody>${SEVEN.map((p) => row(pName(p), bav[p])).join("")}${row(Lh("All (SAV)", "सर्व"), sav, "sum")}</tbody></table></div>`;
    const best = hs.map((s, i) => ({ h: i + 1, n: sav[s] })).sort((a, b) => b.n - a.n);
    return fold("kav", Lh("Ashtakavarga", "अष्टकवर्ग"), Lh("A count of points for each sign, from BPHS chapter 66. More points, a better supported sign.", "हर राशि के लिए अंकों की गिनती, बृ.पा.हो. अध्याय ६६ से। अधिक अंक, अधिक बलवान राशि।"), `
      <p>${Lh("Each of the seven planets and the Lagna gives a bindu (point) to certain houses counted from itself. A planet’s own ashtakavarga has 0 to 8 bindus in each sign; the seven added together are the Sarvashtakavarga, 337 bindus in all, an average of 28 a sign.",
        "सात ग्रह और लग्न अपने से गिने कुछ भावों को एक-एक बिन्दु देते हैं। किसी ग्रह के अपने अष्टकवर्ग में हर राशि में ० से ८ बिन्दु होते हैं; सातों का योग सर्वाष्टकवर्ग है, कुल ३३७ बिन्दु, औसतन २८ प्रति राशि।")}</p>
      <div class="kav-wrap">${chart}<div class="kav-note"><p>${Lh(`Most bindus: the ${ordEn(best[0].h)} house (${best[0].n}) and the ${ordEn(best[1].h)} (${best[1].n}). Fewest: the ${ordEn(best[11].h)} (${best[11].n}).`, `सबसे अधिक बिन्दु: ${ho(best[0].h)} भाव में (${devNum(best[0].n)}) और ${ho(best[1].h)} में (${devNum(best[1].n)})। सबसे कम: ${ho(best[11].h)} में (${devNum(best[11].n)})।`)}</p>
      <p class="muted small">${Lh("In the chart, signs with 28 or more bindus are in bold. In the table, 5 or more of a planet’s 8 are marked: when that planet moves through such a sign it is usually read as favourable, 4 as middling and fewer as weak.", "चक्र में २८ या अधिक बिन्दुवाली राशियाँ गहरे अक्षरों में हैं। सारणी में किसी ग्रह के ८ में से ५ या अधिक चिह्नित हैं: उस राशि में ग्रह का गोचर सामान्यतः शुभ, ४ पर मध्यम और कम पर निर्बल माना जाता है।")}</p></div></div>
      ${table}
      <p class="muted small">${Lh("Places from BPHS chapter 66. BPHS calls these benefic points rekhas and uses “bindu” for the malefic ones; most almanacs today call the benefic points bindus, as this page does. Each planet’s total over the twelve signs is fixed (Sun 48, Moon 49, Mars 39, Mercury 54, Jupiter 56, Venus 52, Saturn 39).", "स्थान बृ.पा.हो. अध्याय ६६ से। बृ.पा.हो. इन शुभ अंकों को रेखा और अशुभ को बिन्दु कहता है; आज अधिकतर पंचांग शुभ अंकों को ही बिन्दु कहते हैं, जैसा यह पृष्ठ करता है। बारह राशियों में हर ग्रह का योग निश्चित है (सूर्य ४८, चन्द्र ४९, मंगल ३९, बुध ५४, गुरु ५६, शुक्र ५२, शनि ३९)।")}</p>`);
  }

  /* ---------- overview: the chart, the key facts, then what the classical texts say about them ---------- */
  const TX = window.KTEXT;
  // BPHS 3.11: the Sun, Saturn, Mars, the waning Moon, Rahu and Ketu are malefic, the others benefic, and Mercury is
  // malefic when joined with a malefic (the same rule as in kundli-life.js)
  const MALEFIC = ["Su", "Ma", "Sa", "Ra", "Ke"];
  function cruelIn(r) {
    const pl = r.planets, waning = r.panchang.elong >= 180, base = (p) => MALEFIC.includes(p) || (p === "Mo" && waning);
    return (p) => base(p) || (p === "Me" && K.P.some((q) => q !== "Me" && pl[q].sign === pl.Me.sign && base(q)));
  }
  // graha drishti: every planet aspects the 7th; Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and 10th
  const aspects = (p, from, to) => { const h = K.house(from, to); return h === 7 || (p === "Ma" && (h === 4 || h === 8)) || (p === "Ju" && (h === 5 || h === 9)) || (p === "Sa" && (h === 3 || h === 10)); };
  const tx = (row) => Lh(esc(row[0]), esc(row[1]));
  // yogas that do not depend on the Lagna, shown when the birth time is not known
  const MOON_SUN_YOGAS = ["sunapha", "anapha", "durudhara", "kemadruma", "veshi", "voshi", "ubhayachari", "adhi"];
  const yogasShown = (r) => (current.unk ? r.yogas.filter((y) => MOON_SUN_YOGAS.includes(y.id) && !signVaries()) : r.yogas);
  function sectionSummary(r, ctx, off) {
    const pl = r.planets, mo = pl.Mo, lord = K.LORD[r.lagna], lh = pl[lord].house, unk = current.unk;
    const { md: curMD, ad: curAD } = T.dashaAt(r.dasha, ctx.now);
    const key = (k, v, sub, def) => `<div class="ksum-key"><span>${k}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ""}<em class="kx-def">${def}</em></div>`;
    const or = () => Lh(" or ", " या ");
    const lagnaDef = Lh("The sign rising in the east at birth. It is counted as the 1st house.", "जन्म के समय पूर्व में उदित राशि। इसे पहला भाव गिना जाता है।");
    const rashiDef = Lh("The sign the Moon was in. “Your rashi” usually means this one.", "जन्म के समय चन्द्रमा की राशि। ‘आपकी राशि’ से प्रायः यही आशय है।");
    const starDef = Lh("The Moon’s place among the 27 stars; the pada is its quarter.", "२७ नक्षत्रों में चन्द्रमा का स्थान; चरण उसका चौथाई भाग है।");
    const dashaDef = Lh("The planet whose period of life is running, and the sub-period inside it.", "जीवन में अभी जिस ग्रह का काल चल रहा है, और उसके भीतर का उप-काल।");
    const changed = (segs) => Lh("the Moon changed at ", "चन्द्रमा ") + C.fTime(segs[1].from, off) + Lh("", " पर बदला");
    const keys = `<div class="ksum-keys">
      ${unk ? key(Lh("Lagna (rising sign)", "लग्न"), Lh("Not known", "ज्ञात नहीं"), Lh("needs the time of birth", "इसके लिए जन्म-समय चाहिए"), lagnaDef)
        : key(Lh("Lagna (rising sign)", "लग्न"), sFull(r.lagna), Lh(`lord ${K.PN[lord][0]}, in the ${ordEn(lh)} house`, `स्वामी ${K.PN[lord][1]}, ${ho(lh)} भाव में`), lagnaDef)}
      ${signVaries() ? key(Lh("Rashi (Moon sign)", "राशि"), orList(unk.signs, sName, or()), changed(unk.signs), rashiDef)
        : key(Lh("Rashi (Moon sign)", "राशि"), sFull(mo.sign), Lh(`lord ${K.PN[K.LORD[mo.sign]][0]}`, `स्वामी ${K.PN[K.LORD[mo.sign]][1]}`), rashiDef)}
      ${starVaries() ? key(Lh("Birth star", "जन्म नक्षत्र"), orList(unk.stars, nak, or()), changed(unk.stars), starDef)
        : key(Lh("Birth star", "जन्म नक्षत्र"), nak(mo.nak), unk && unk.padas.length > 1 ? Lh(`lord ${K.PN[mo.nakLord][0]}; pada not certain`, `स्वामी ${K.PN[mo.nakLord][1]}; चरण निश्चित नहीं`) : Lh(`pada ${mo.pada}, lord ${K.PN[mo.nakLord][0]}`, `चरण ${devNum(mo.pada)}, स्वामी ${K.PN[mo.nakLord][1]}`), starDef)}
      ${starVaries() ? key(Lh("Running dasha", "वर्तमान दशा"), Lh("Not known", "ज्ञात नहीं"), Lh("needs the time of birth", "इसके लिए जन्म-समय चाहिए"), dashaDef) : curMD && curAD ? key(Lh("Running dasha", "वर्तमान दशा"), `${pName(curMD.lord)} – ${pName(curAD.lord)}`, unk ? Lh(`until about ${fDate(curAD.end, off)}`, `लगभग ${fDate(curAD.end, off)} तक`) : Lh(`until ${fDate(curAD.end, off)}`, `${fDate(curAD.end, off)} तक`), dashaDef) : key(Lh("Sun sign", "सूर्य राशि"), sFull(pl.Su.sign), "", Lh("The sign the Sun was in.", "जन्म के समय सूर्य की राशि।"))}
    </div>`;
    const chart = `<div class="kx-over-chart">${C.chartBlock(r, unk ? "moon" : 1, style)}
      <p class="kx-exp">${unk ? Lh("Your Moon chart: the Moon’s sign is taken as the 1st house. It needs no birth time.", "आपकी चन्द्र कुण्डली: चन्द्र राशि को पहला भाव माना गया है। इसके लिए जन्म-समय नहीं चाहिए।")
        : Lh("Your birth chart (kundli). Each box is a house; the letters are the planets standing in it.", "आपकी जन्म कुण्डली। हर कोष्ठ एक भाव है; अक्षर उसमें बैठे ग्रह हैं।")}</p>${C.styleToggle(style)}</div>`;
    // facts read straight off the chart
    const strong = K.P.filter((p) => ["exalted", "moolatrikona", "own"].includes(pl[p].dignity) && !(p === "Mo" && signVaries())), weak = K.P.filter((p) => pl[p].dignity === "debilitated" && !(p === "Mo" && signVaries()));
    // without the birth time the Moon's degree, and so which kind of strength it has, is not certain
    const dig = (p) => (unk && p === "Mo" ? pName(p) : Lh(`${K.PN[p][0]} (${pl[p].dignity === "own" ? "own sign" : pl[p].dignity})`, `${K.PN[p][1]} (${DIGNITY[pl[p].dignity][1]})`));
    const sav = r.ashtakavarga.sav, hs = Array.from({ length: 12 }, (_, i) => ({ h: i + 1, n: sav[(r.lagna + i) % 12] })).sort((a, b) => b.n - a.n);
    const hTopic = (h) => Lh(`the ${ordEn(h)} (${TX.house[h - 1][0]})`, `${ho(h)} (${TX.house[h - 1][1]})`);
    const mg = r.manglik, mgOn = mg.lagna || mg.moon || mg.venus, yg = yogasShown(r);
    const facts = [
      unk && unk.padas.length > 1 ? "" : Lh("Name syllable for a child born under this star and pada: ", "इस नक्षत्र-चरण का नामाक्षर: ") + `<b>${Lh(esc(r.avakahada.aksharEn), esc(r.avakahada.akshar))}</b>. <a href="/sanskar/namakshar/#s=${C.b64(JSON.stringify({ t: "n", nk: mo.nak, pd: mo.pada }))}">${Lh("All four and their source", "चारों अक्षर और स्रोत")}</a>`,
      strong.length ? Lh("Strong by sign (in its exaltation or own sign): ", "राशि से बलवान (उच्च या अपनी राशि में): ") + strong.map(dig).join(", ") + Lh(".", "।") : "",
      weak.length ? Lh("In its sign of fall (neecha), where a planet is counted weak: ", "नीच राशि में, जहाँ ग्रह निर्बल गिना जाता है: ") + weak.map((p) => pName(p)).join(", ") + Lh(".", "।") : "",
      yg.length ? Lh(`Yogas (planet combinations named in BPHS) found: `, `योग (बृ.पा.हो. में बताए ग्रह-संयोग): `) + yg.map((y) => Lh(esc(y.en), esc(y.hi))).join(", ") + Lh(". ", "। ") + `<a href="#kyogas">${Lh("Details", "विवरण")}</a>` : unk ? "" : Lh("None of the yogas checked here is present.", "यहाँ जाँचे गए योगों में से कोई नहीं बनता।"),
      unk ? "" : Lh("Parts of life with the most support by ashtakavarga points: ", "अष्टकवर्ग के अंकों से सबसे समर्थ भाव: ") + hTopic(hs[0].h) + Lh(" and ", " और ") + hTopic(hs[1].h) + Lh("; the least: ", "; सबसे कम: ") + hTopic(hs[11].h) + Lh(".", "।"),
      signVaries() ? "" : Lh("Mangal dosha rule (Mars in the 1st, 2nd, 4th, 7th, 8th or 12th; later practice): ", "मंगल दोष का नियम (मंगल १, २, ४, ७, ८ या १२वें में; बाद की परम्परा): ") + (mgOn ? Lh("met", "लागू होता है") : unk ? Lh("not met from the Moon or Venus; from the Lagna it cannot be told", "चन्द्र या शुक्र से लागू नहीं; लग्न से बताया नहीं जा सकता") : Lh("not met", "लागू नहीं होता")) + Lh(". ", "। ") + `<a href="#kmatch">${Lh("Details", "विवरण")}</a>`,
      signVaries() ? "" : `<span data-ksat-sum>${satSummary(r, off)}</span>`
    ].filter(Boolean).map((x) => `<li>${x}</li>`).join("");
    // BPHS 24: some verses carry a condition, which is checked here
    let lgNote = "";
    const cruel = cruelIn(r);
    if (lh === 6 || lh === 12) {
      const with_ = K.P.filter((p) => p !== lord && pl[p].sign === pl[lord].sign), malWith = with_.filter(cruel), benWith = with_.filter((p) => !cruel(p));
      const benAsp = SEVEN.filter((p) => !cruel(p) && p !== lord && pl[p].sign !== pl[lord].sign && aspects(p, pl[p].sign, pl[lord].sign));
      const met = lh === 6 ? malWith.length > 0 && benAsp.length === 0 : benAsp.length === 0 && benWith.length === 0;
      const names = (ps, k) => ps.map((p) => K.PN[p][k]).join(", "), list = (ps, en, hi) => ps.length ? Lh(`joined by ${names(ps, 0)} (${en})`, `${names(ps, 1)} (${hi}) के साथ`) : "";
      const said = [list(malWith, "malefic", "पापग्रह"), list(benWith, "benefic", "शुभग्रह"),
        benAsp.length ? Lh(`aspected by ${benAsp.map((p) => K.PN[p][0]).join(", ")}`, `${benAsp.map((p) => K.PN[p][1]).join(", ")} की दृष्टि`) : Lh("no benefic aspect", "शुभ दृष्टि नहीं")].filter(Boolean).join(Lh("; ", "; "));
      lgNote = `<span class="ksum-cond">${Lh(`Here, ${K.PN[lord][0]}: ${said}. The condition is ${met ? "met" : "not met, so the verse does not apply as stated"}.`, `यहाँ: ${K.PN[lord][1]}, ${said}। शर्त ${met ? "पूरी होती है" : "पूरी नहीं होती, इसलिए श्लोक में जैसा कहा है वैसा लागू नहीं होता"}।`)}</span>`;
    }
    let lgText = tx(TX.lagnesha[lh - 1]);
    if (lh === 7) { const mal = cruel(lord); lgText = mal ? Lh("For a malefic the verse speaks only of another person, and that line is left out.", "पापग्रह के लिए श्लोक केवल दूसरे व्यक्ति की बात करता है, वह पंक्ति छोड़ दी गई है।")
      : Lh("The lagna lord here is a benefic, for which the verse says the person may wander, know poverty, turn away from worldly life, or rise to high rank.", "यहाँ लग्नेश शुभग्रह है, जिसके लिए श्लोक भ्रमण, निर्धनता, वैराग्य या ऊँचा पद बताता है।"); }
    const card = (h, src, body) => `<article class="ksum-card"><h3>${h}</h3><p>${body}</p><cite>${src}</cite></article>`;
    const cards = [
      starVaries() ? "" : card(Lh(`Born under ${K.NAKS[mo.nak][0]}`, `${K.NAKS[mo.nak][1]} नक्षत्र में जन्म`), Lh(`Brihat Jataka ${TX.nak[mo.nak][2]}`, `बृहज्जातक ${devNum(TX.nak[mo.nak][2])}`), tx(TX.nak[mo.nak])),
      signVaries() ? "" : card(Lh(`Moon in ${K.SIGNS[mo.sign][0]}`, `${K.SIGNS[mo.sign][2]} राशि में चन्द्र`), Lh(`Brihat Jataka ${TX.rashi[mo.sign][2]}`, `बृहज्जातक ${devNum(TX.rashi[mo.sign][2])}`), tx(TX.rashi[mo.sign])),
      unk ? "" : card(Lh(`Lagna lord in the ${ordEn(lh)} house`, `लग्नेश ${ho(lh)} भाव में`), Lh(`BPHS ${TX.lagnesha[lh - 1][2]}`, `बृ.पा.हो. ${devNum(TX.lagnesha[lh - 1][2])}`), lgText + lgNote)
    ].join("");
    const reads = cards ? `<h3>${Lh("What the classical texts say", "शास्त्र क्या कहते हैं")}</h3><div class="ksum-cards">${cards}</div>
      <p class="muted small">${Lh("These are the general descriptions the texts give for one factor at a time, in plain words. Varahamihira says they hold fully only when the Moon, its sign and the sign’s lord are strong (Brihat Jataka 17.13), and the rest of the chart can change them. Wording is gender-neutral, and a few remarks about other people’s spouses are left out. Sources are on the <a href=\"/kundli/method/#summary\">method page</a>.",
        "ये शास्त्रों में एक-एक कारक के लिए दिए गए सामान्य वर्णन हैं, सरल शब्दों में। वराहमिहिर कहते हैं कि ये पूरे तभी लागू होते हैं जब चन्द्रमा, उसकी राशि और राशि-स्वामी बलवान हों (बृहज्जातक १७.१३), और कुण्डली के बाकी योग इन्हें बदल सकते हैं। दूसरों के जीवनसाथी सम्बन्धी कुछ बातें छोड़ दी गई हैं। स्रोत <a href=\"/kundli/method/#summary\">गणना-पृष्ठ</a> पर हैं।")}</p>` : "";
    return `<section class="ksec ksum" id="ksum"><h2>${Lh("Summary", "सार")}</h2>
      ${exp("The main facts of this kundli, in plain words.", "इस कुण्डली की मुख्य बातें, सरल शब्दों में।")}
      <div class="kx-over">${keys}${chart}</div>
      ${DAYV.strip(ctx)}
      <ul class="ksum-facts">${facts}</ul>
      ${reads}</section>`;
  }
  // one line on Sade Sati for the summary; filled in once Saturn's transits are worked out
  function satSummary(r, off) {
    if (!current || !current.sat) return Lh("Sade Sati: working it out…", "साढ़ेसाती: गणना हो रही है…");
    const now = Date.now(), { cycles, dhaiya } = current.sat;
    const c = cycles.find((x) => x.start <= now && now < x.end), d = dhaiya.find((x) => x.start <= now && now < x.end), n = cycles.find((x) => x.start > now);
    const span = (x) => `${fMonth(x.start, off)} – ${fMonth(x.end, off)}`;
    if (c) return Lh(`Sade Sati is running now (${span(c)}).`, `अभी साढ़ेसाती चल रही है (${span(c)})।`) + ` <a href="#ksade">${Lh("Details", "विवरण")}</a>`;
    if (d) return Lh(`Saturn’s dhaiya is running now, until ${fMonth(d.end, off)}.`, `अभी शनि की ढैय्या चल रही है, ${fMonth(d.end, off)} तक।`) + (n ? Lh(` Next Sade Sati: ${span(n)}.`, ` अगली साढ़ेसाती: ${span(n)}।`) : "");
    return n ? Lh(`No Sade Sati now. The next one: ${span(n)}.`, `अभी साढ़ेसाती नहीं। अगली: ${span(n)}।`) : Lh("No Sade Sati now.", "अभी साढ़ेसाती नहीं।");
  }

  /* ---------- upayas for periods running now: every item tagged text / commentary / popular / none, as on the matching page ---------- */
  const UTAG = { text: ["In the text", "मूल पाठ में"], comm: ["Commentary", "टीका में"], trad: ["Popular tradition", "लोक-परम्परा"], none: ["No remedy found", "कोई उपाय नहीं मिला"] };
  const uit = (tag, en, hi) => `<li><span class="mtag mtag-${tag}">${Lh(UTAG[tag][0], UTAG[tag][1])}</span> ${Lh(en, hi)}</li>`;
  const ublk = (title, items) => items.length ? `<div class="mupaya"><h3>${title}</h3><ul>${items.join("")}</ul></div>` : "";
  function satUpaya(r, off) {
    if (signVaries()) return "";
    if (!current || !current.sat) return `<p class="muted">${Lh("Sade Sati: working it out…", "साढ़ेसाती: गणना हो रही है…")}</p>`;
    const now = Date.now(), { cycles, dhaiya } = current.sat;
    const isC = cycles.find((x) => x.start <= now && now < x.end), isD = !isC && dhaiya.find((x) => x.start <= now && now < x.end);
    if (!isC && !isD) return `<p>${Lh('Sade Sati or dhaiya is not running now, so no remedy is listed for it. Their dates are in the <a href="#ksade">Sade Sati section</a>.', 'अभी साढ़ेसाती या ढैय्या नहीं चल रही, इसलिए उसके लिए कोई उपाय नहीं दिया गया। उनकी तिथियाँ <a href="#ksade">साढ़ेसाती-अनुभाग</a> में हैं।')}</p>`;
    const title = isC ? Lh("Sade Sati is running", "साढ़ेसाती चल रही है") : Lh("Saturn's dhaiya is running", "शनि की ढैय्या चल रही है");
    return ublk(title, [
      uit("text", "Brihat Parashara Hora Shastra chapter 84 describes graha shanti: an image of the planet, its mantra, havan and feeding Brahmins.", "बृहत्पाराशर होराशास्त्र का अध्याय ८४ ग्रह-शान्ति बताता है: ग्रह की प्रतिमा, उसका मन्त्र, हवन और ब्राह्मण-भोजन।"),
      uit("trad", "Popular practice while Sade Sati runs includes reading the <a href='/read/hanuman-chalisa/'>Hanuman Chalisa</a> and Shani prayers such as the <a href='/read/shani-dev-aarti/'>Shani aarti</a> on this site. Sade Sati itself is later practice, not BPHS, and we found no classical text prescribing these readings for it.", "साढ़ेसाती के समय लोक-प्रचलन में <a href='/read/hanuman-chalisa/'>हनुमान चालीसा</a> और शनि-प्रार्थनाएँ, जैसे इस साइट पर <a href='/read/shani-dev-aarti/'>शनि आरती</a>, पढ़ी जाती हैं। साढ़ेसाती स्वयं बाद की परम्परा है, बृ.पा.हो. से नहीं, और इसके लिए इन पाठों को बताने वाला शास्त्रीय ग्रन्थ हमें नहीं मिला।")
    ]);
  }
  function sectionUpaya(r, ctx, off) {
    const blocks = [], { md: curMD, ad: curAD } = T.dashaAt(r.dasha, ctx.now);
    if (curMD && curAD && !starVaries()) blocks.push(ublk(Lh("Running dasha: ", "चल रही दशा: ") + pName(curMD.lord) + " – " + pName(curAD.lord), [
      uit("text", "Brihat Parashara Hora Shastra chapter 84 describes graha shanti for a planet: an image of the planet, its mantra, havan and feeding Brahmins. That is the general shanti rite the text gives.", "बृहत्पाराशर होराशास्त्र का अध्याय ८४ किसी ग्रह की शान्ति बताता है: ग्रह की प्रतिमा, उसका मन्त्र, हवन और ब्राह्मण-भोजन। यही सामान्य शान्ति-विधि ग्रन्थ देता है।"),
      uit("none", "For this dasha lord specifically, the texts checked for this site give no further remedy, so none is listed here.", "इस दशा-स्वामी के लिए विशेष रूप से, इस साइट के लिए देखे गए ग्रन्थों में और कोई उपाय नहीं मिलता, इसलिए यहाँ कोई और उपाय नहीं दिया गया।")
    ]));
    const mg = r.manglik, mgOn = !signVaries() && mg && (mg.lagna || mg.moon || mg.venus);
    if (mgOn) blocks.push(ublk(Lh("Mangal dosha", "मंगल दोष"), [
      uit("text", "BPHS 80.47 calls Mars in the 1st, 4th, 7th, 8th or 12th from the Lagna, unjoined and unaspected by benefics, a widowhood yoga; 80.49 cancels it when the partner has the matching yoga. Counting from the Moon or Venus is later practice (the matching page gives the full note).", "बृ.पा.हो. ८०.४७ लग्न से १, ४, ७, ८ या १२वें भाव में, बिना शुभ युति-दृष्टि के मंगल को वैधव्य योग कहता है; ८०.४९ जोड़ीदार में वैसा ही योग होने पर उसे भंग करता है। चन्द्र या शुक्र से गणना बाद की परम्परा है (पूरी टिप्पणी मिलान पृष्ठ पर है)।"),
      uit("text", "Muhurta Chintamani 6.7 prescribes, for such a yoga, Savitri or Pippala vrata, or first marrying the girl to an image of Vishnu, a pipal tree or a water pot, and then to the groom.", "मुहूर्तचिन्तामणि ६.७ ऐसे योग में सावित्री या पैप्पल व्रत, या कन्या का पहले विष्णु की मूर्ति, पीपल या कुम्भ से विवाह कराकर फिर वर को देना बताता है।"),
      uit("trad", "Tuesday fasts, Hanuman worship, the Mars mantra, and gifts of red lentils, red cloth or coral are widely practised. We found no classical text for these.", "मंगलवार का व्रत, हनुमान जी की उपासना, मंगल का मन्त्र, और मसूर, लाल वस्त्र या मूँगे का दान बहुत किया जाता है। इनके लिए हमें कोई शास्त्रीय ग्रन्थ नहीं मिला।")
    ]));
    return `<section class="ksec" id="kupaya"><h2>${Lh("Upayas (remedies)", "उपाय")}</h2>
      <p class="muted small">${Lh('Remedies are listed only for periods running now. Each item says whether it is in the text, only in a commentary, or popular tradition, as on the matching page. These are devotional practices, not guarantees, and nothing here is a prediction. Sources are on the <a href="/kundli/method/#upaya">method page</a>.', 'उपाय केवल अभी चल रही अवधियों के लिए दिए हैं। हर बिन्दु बताता है कि वह मूल पाठ में है, केवल टीका में, या लोक-परम्परा है, जैसे मिलान पृष्ठ पर। ये भक्ति-परक आचार हैं, कोई गारण्टी नहीं, और यह कोई भविष्यवाणी नहीं है। स्रोत <a href="/kundli/method/#upaya">विधि-पृष्ठ</a> पर हैं।')}</p>
      ${blocks.join("")}
      <span data-kupaya-sat>${satUpaya(r, off)}</span>
      </section>`;
  }

  function dayStart(iso) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d, 12, 0, 0).getTime(); }
  const isoToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  // whether a planet's place from the birth Moon is one of the good places of Muhurta Chintamani 4.1-3
  const PLACE_MARK = { good: ["good", "good", "शुभ"], bright: ["good", "good", "शुभ"], reverse: ["good", "good", "शुभ"], vedha: ["mid", "obstructed", "बाधित"], bad: ["bad", "not good", "शुभ नहीं"] };

  function sectionTransits(r, inp) {
    const iso = transitDay || isoToday(), when = transitDay ? dayStart(iso) : Date.now();
    const tr = K.positions(when, inp.node).pl, moon = r.planets.Mo.sign, { bav, sav } = r.ashtakavarga, unk = current.unk;
    const base = unk ? moon : r.lagna, waxing = K.norm(tr.Mo.lon - tr.Su.lon) < 180;
    const items = K.P.map((p) => ({ p, sign: tr[p].sign, retro: tr[p].retro && p !== "Ra" && p !== "Ke" }));
    const chart = `<figure class="kfig">${C.chartSVG(style, base, items, ["Gochar", "गोचर", ""])}<figcaption>${unk ? Lh("Planets on this date, counted from the birth Moon sign", "इस तिथि के ग्रह, जन्म राशि से") : Lh("Planets on this date, in the houses of the birth chart", "इस तिथि के ग्रह, जन्म कुण्डली के भावों में")}</figcaption></figure>`;
    const good = (p) => { const g = T.gochar(p, moon, tr, waxing), m = PLACE_MARK[g.v]; return m ? `<span class="kx-mark kx-${m[0]}">${Lh(m[1], m[2])}</span>` : "–"; };
    const rows = K.P.map((p) => { const x = tr[p], own = bav[p] ? bav[p][x.sign] : null;
      return `<tr><th scope="row">${pName(p)}</th><td>${sName(x.sign)} <span class="kn">${dms(x.deg)}</span>${x.retro && p !== "Ra" && p !== "Ke" ? ` ${Lh("(R)", "(व)")}` : ""}</td>${unk ? "" : `<td class="kn">${Nn(K.house(r.lagna, x.sign))}</td>`}${signVaries() ? "" : `<td class="kn">${Nn(K.house(moon, x.sign))}</td><td>${good(p)}</td>`}${unk ? "" : `<td class="kn${own != null && own >= 5 ? " good" : own != null && own < 4 ? " low" : ""}">${own == null ? "–" : Nn(own)}</td><td class="kn">${Nn(sav[x.sign])}</td>`}</tr>`; }).join("");
    return fold("ktransit", Lh("Transits (gochar)", "गोचर"), Lh("Where the planets are on any date, counted from your chart.", "किसी भी तिथि पर ग्रह कहाँ हैं, आपकी कुण्डली से गिने हुए।"), `
      <label class="kvsel noprint">${Lh("Date", "तिथि")} <input type="date" data-ktday value="${iso}" min="1800-01-01" max="2100-12-31"> ${transitDay ? `<button type="button" class="linkbtn" data-kttoday>${Lh("Today", "आज")}</button>` : ""}</label>
      <div class="kav-wrap kt">${chart}<div class="tscroll" tabindex="0"><table class="ktable">
      <thead><tr><th scope="col">${Lh("Planet", "ग्रह")}</th><th scope="col">${Lh("Sign", "राशि")}</th>${unk ? "" : `<th scope="col">${Lh("From Lagna", "लग्न से")}</th>`}${signVaries() ? "" : `<th scope="col">${Lh("From Moon", "चन्द्र से")}</th><th scope="col">${Lh("Place (MC 4)", "स्थान (मु.चि. ४)")}</th>`}${unk ? "" : `<th scope="col">${Lh("Bindus", "बिन्दु")}</th><th scope="col">${Lh("SAV", "सर्व")}</th>`}</tr></thead>
      <tbody>${rows}</tbody></table></div></div>
      <p class="muted small">${Lh(`Positions ${transitDay ? "at noon on " : "at this moment, "}${fDate(when, -new Date(when).getTimezoneOffset())}. Transits are traditionally read from the Moon sign (${K.SIGNS[moon][0]}). “Place” says whether Muhurta Chintamani 4.1–4 counts that place from your Moon as good for that planet; Ketu is not in its list. “Bindus” is the planet’s own ashtakavarga in the sign it is passing through, out of 8; “SAV” is the total for that sign.`, `स्थितियाँ ${transitDay ? "दोपहर १२ बजे, " : "इस क्षण, "}${fDate(when, -new Date(when).getTimezoneOffset())}। गोचर परम्परा से चन्द्र राशि (${K.SIGNS[moon][2]}) से देखा जाता है। ‘स्थान’ बताता है कि मुहूर्तचिन्तामणि ४.१–४ आपकी राशि से उस स्थान को उस ग्रह के लिए शुभ मानता है या नहीं; केतु उसकी सूची में नहीं। ‘बिन्दु’ उस राशि में ग्रह के अपने अष्टकवर्ग के ८ में से बिन्दु हैं; ‘सर्व’ उस राशि का कुल योग है।`)}</p>`);
  }

  const PHASE = { 12: ["Rising (12th from the Moon)", "उदय (चन्द्र से बारहवाँ)"], 1: ["Peak (over the Moon sign)", "शिखर (चन्द्र राशि पर)"], 2: ["Setting (2nd from the Moon)", "अस्त (चन्द्र से दूसरा)"],
    4: ["Kantaka (4th from the Moon)", "कण्टक (चन्द्र से चौथा)"], 8: ["Ashtama (8th from the Moon)", "अष्टम (चन्द्र से आठवाँ)"] };
  function sectionSaturn(r, inp) {
    const head = `<h2>${Lh("Saturn over the Moon (Sade Sati)", "शनि की साढ़ेसाती")}</h2>` + exp("About seven and a half years of Saturn around your Moon sign, and two shorter periods called dhaiya.", "आपकी चन्द्र राशि के आसपास शनि के लगभग साढ़े सात वर्ष, और ढैय्या नाम की दो छोटी अवधियाँ।");
    if (signVaries()) return `<section class="ksec" id="ksade">${head}<p class="muted">${Lh("The Moon changed sign during the hours you chose for your birth, so these dates cannot be told.", "जन्म के चुने गए घण्टों में चन्द्रमा ने राशि बदली, इसलिए ये तिथियाँ बताई नहीं जा सकतीं।")}</p></section>`;
    if (!current.sat) return `<section class="ksec" id="ksade">${head}<p class="muted">${Lh("Working out Saturn’s transits…", "शनि का गोचर निकाला जा रहा है…")}</p></section>`;
    const { cycles, dhaiya, spells } = current.sat, now = Date.now(), off = inp.off, moon = r.planets.Mo.sign;
    const nowSpell = spells.find((x) => x.start <= now && now < x.end);
    const curC = cycles.find((c) => c.start <= now && now < c.end), nextC = cycles.find((c) => c.start > now);
    const curD = dhaiya.find((c) => c.start <= now && now < c.end), nextD = dhaiya.find((c) => c.start > now);
    const span = (x) => `${fMonth(x.start, off)} – ${fMonth(x.end, off)}`;
    let status;
    if (curC) {
      const part = curC.parts.find((x) => x.start <= now && now < x.end);
      status = Lh(`Sade Sati is running, ${span(curC)}. Saturn is ${part && part.h === 1 ? "over the Moon sign" : part ? `in the ${ordEn(part.h)} from the Moon` : "briefly back in the 11th from the Moon"} until ${fMonth(part ? part.end : curC.end, off)}.`,
        `साढ़ेसाती चल रही है, ${span(curC)}। शनि ${part && part.h === 1 ? "चन्द्र राशि पर" : part ? `चन्द्र से ${ho(part.h)} भाव में` : "कुछ समय के लिए फिर चन्द्र से ग्यारहवें में"} है, ${fMonth(part ? part.end : curC.end, off)} तक।`);
    } else if (curD) status = Lh(`Saturn is in the ${ordEn(curD.h)} from the Moon (${curD.h === 4 ? "Kantaka" : "Ashtama"} Shani, a dhaiya), until ${fMonth(curD.end, off)}.`, `शनि चन्द्र से ${ho(curD.h)} भाव में है (${curD.h === 4 ? "कण्टक" : "अष्टम"} शनि, ढैय्या), ${fMonth(curD.end, off)} तक।`);
    else if (nowSpell) status = Lh(`No Sade Sati or dhaiya now: Saturn is in the ${ordEn(nowSpell.h)} from the Moon.`, `अभी साढ़ेसाती या ढैय्या नहीं: शनि चन्द्र से ${ho(nowSpell.h)} भाव में है।`);
    else status = "";
    const next = [nextC && !curC ? Lh(`Next Sade Sati: ${span(nextC)}.`, `अगली साढ़ेसाती: ${span(nextC)}।`) : "", nextD && !curD ? Lh(`Next dhaiya: ${span(nextD)} (${ordEn(nextD.h)} from the Moon).`, `अगली ढैय्या: ${span(nextD)} (चन्द्र से ${ho(nextD.h)})।`) : ""].filter(Boolean).join(" ");
    const rows = cycles.map((c, i) => {
      const on = c === curC, past = c.end <= now;
      return `<tbody class="${on ? "kx-cur" : past ? "past" : ""}"><tr class="cyc"><th scope="rowgroup" colspan="2">${Lh(`Sade Sati ${i + 1}`, `साढ़ेसाती ${devNum(i + 1)}`)}${on ? ` <small>${Lh("now", "अभी")}</small>` : ""}</th><td>${span(c)}</td></tr>
        ${c.parts.map((x) => `<tr class="${x.start <= now && now < x.end ? "on" : ""}"><td></td><td>${nm(PHASE[x.h])}</td><td>${fDate(x.start, off)} – ${fDate(x.end, off)}</td></tr>`).join("")}</tbody>`;
    }).join("");
    const drows = dhaiya.map((x) => `<tr class="${x.start <= now && now < x.end ? "on" : x.end <= now ? "past" : ""}"><td>${nm(PHASE[x.h])}</td><td>${fDate(x.start, off)} – ${fDate(x.end, off)}</td></tr>`).join("");
    return `<section class="ksec" id="ksade">${head}
      <p><b>${status}</b> ${next}</p>
      <p>${Lh(`Sade Sati is the roughly seven and a half years in which Saturn passes through the sign before the Moon sign (${K.SIGNS[(moon + 11) % 12][0]}), the Moon sign itself (${K.SIGNS[moon][0]}) and the sign after it (${K.SIGNS[(moon + 1) % 12][0]}). A dhaiya is Saturn’s two and a half years in the 4th or 8th sign from the Moon.`, `साढ़ेसाती लगभग साढ़े सात वर्ष का वह समय है जब शनि चन्द्र राशि से पहले की राशि (${K.SIGNS[(moon + 11) % 12][2]}), स्वयं चन्द्र राशि (${K.SIGNS[moon][2]}) और उसके बाद की राशि (${K.SIGNS[(moon + 1) % 12][2]}) से गुज़रता है। ढैय्या चन्द्र से चौथी या आठवीं राशि में शनि के ढाई वर्ष हैं।`)}</p>
      <details class="ksat" data-k="ksat"><summary>${Lh("All periods in the first hundred years", "पहले सौ वर्षों की सभी अवधियाँ")}</summary>
      <div class="tscroll" tabindex="0"><table class="ktable ksat-t"><thead><tr><th scope="col" colspan="2">${Lh("Sade Sati", "साढ़ेसाती")}</th><th scope="col">${Lh("Dates", "तिथियाँ")}</th></tr></thead>${rows}</table></div>
      <div class="tscroll" tabindex="0"><table class="ktable ksat-t"><thead><tr><th scope="col">${Lh("Dhaiya", "ढैय्या")}</th><th scope="col">${Lh("Dates", "तिथियाँ")}</th></tr></thead><tbody>${drows}</tbody></table></div></details>
      <p class="muted small">${Lh("Saturn’s sign changes are found to the minute; when Saturn turns retrograde near the edge of a sign it can leave and re-enter, which is why some phases are listed twice. Sade Sati and dhaiya come from later practice, not from BPHS.", "शनि का राशि-परिवर्तन मिनट तक निकाला गया है; राशि की सीमा के पास वक्री होने पर शनि निकलकर फिर लौट सकता है, इसलिए कुछ चरण दो बार दिखते हैं। साढ़ेसाती और ढैय्या बाद की परम्परा से हैं, बृ.पा.हो. से नहीं।")}</p></section>`;
  }

  /* ---------- dasha: what runs now, then every period from birth ---------- */
  function sectionDasha(r, inp, now) {
    const off = inp.off, unk = current.unk, { md: curMD, ad: curAD, pd: curPD } = T.dashaAt(r.dasha, now);
    const age = (t) => Math.max(0, Math.floor((t - r.utc) / YEAR));
    const from = (p) => (p.start <= r.utc ? Lh("Birth", "जन्म") : fDate(p.start, off));
    const span = (p) => `${from(p)} – ${fDate(p.end, off)}`;
    const born = (list) => list.filter((p) => p.end > r.utc);   // periods that ended before birth never ran
    const nowRow = (label, p) => { const done = Math.round(Math.max(0, Math.min(1, (now - p.start) / (p.end - p.start))) * 100);
      return `<div class="kx-nowrow"><span>${label}</span><b>${pName(p.lord)}</b><small>${fDate(Math.max(p.start, r.utc), off)} – ${fDate(p.end, off)}</small><i class="kx-prog" aria-hidden="true"><i style="width:${done}%"></i></i></div>`; };
    const nowBox = curMD && !starVaries() ? `<div class="kx-nowbox">${nowRow(Lh("Mahadasha (main period)", "महादशा (मुख्य काल)"), curMD)}${curAD ? nowRow(Lh("Antardasha (sub-period)", "अन्तर्दशा (उप-काल)"), curAD) : ""}${curPD ? nowRow(Lh("Pratyantardasha", "प्रत्यन्तर्दशा"), curPD) : ""}</div>` : "";
    const note = !unk ? "" : starVaries() ? `<p class="kx-warn">${Lh("The Moon changed nakshatra during the hours you chose, so even the order of the dashas is not certain. The list below is for the middle of those hours.", "चुने गए घण्टों में चन्द्रमा ने नक्षत्र बदला, इसलिए दशाओं का क्रम भी निश्चित नहीं। नीचे की सूची उन घण्टों के मध्य के लिए है।")}</p>`
      : `<p class="kx-warn">${Lh(`Without the exact time these dates can differ by up to ${shiftText(unk.shift, "en")}.`, `सही समय के बिना ये तिथियाँ ${shiftText(unk.shift, "hi")} तक आगे-पीछे हो सकती हैं।`)}</p>`;
    const list = `<div class="kdasha">${born(r.dasha.periods).map((md) => { const on = md === curMD;
        return `<details${on ? " open" : ""} class="${on ? "kx-cur" : ""}" data-k="md-${md.lord}"><summary><b>${pName(md.lord)}</b><span>${span(md)} · ${Lh(`age ${age(md.start)} to ${age(md.end)}`, `आयु ${devNum(age(md.start))} से ${devNum(age(md.end))}`)}</span></summary><div class="ads">${born(md.sub).map((ad) => { const aon = ad === curAD;
          return `<details class="${aon ? "kx-cur" : ""}"${aon ? " open" : ""} data-k="ad-${md.lord}-${ad.lord}"><summary><b class="dl">${pName(md.lord)} – ${pName(ad.lord)}</b><span>${span(ad)}</span></summary><ul class="pds">${born(ad.sub).map((pd) => `<li class="${pd.start <= now && now < pd.end ? "kx-cur" : ""}"><b class="dl">${pName(pd.lord)}</b><span>${from(pd)} – ${fDate(pd.end, off)}</span></li>`).join("")}</ul></details>`; }).join("")}</div></details>`; }).join("")}</div>`;
    return `<section class="ksec" id="kdasha"><h2>${Lh("Vimshottari dasha", "विंशोत्तरी दशा")}</h2>
      ${exp("Your life in periods of the nine planets (mahadasha), each divided into sub-periods. <span class=\"noprint\">Tap a period to open it.</span>", "आपका जीवन नौ ग्रहों के कालों (महादशा) में, हर काल उप-कालों में बँटा हुआ। <span class=\"noprint\">किसी काल को दबाकर खोलें।</span>")}
      ${note}${nowBox}
      <h3>${Lh("All periods from birth", "जन्म से सभी काल")}</h3>
      ${dashaBar(r, off, now)}
      ${list}
      <p class="muted small">${Lh(`Balance at birth: ${K.PN[r.dasha.periods[0].lord][0]} dasha, ${yrs(r.dasha.balance, "en")}. Mahadasha, antardasha and pratyantardasha (BPHS 46.12–16 and 51.1–2), with a year of 365.25 days.`, `जन्म के समय शेष: ${K.PN[r.dasha.periods[0].lord][1]} दशा, ${yrs(r.dasha.balance, "hi")}। महादशा, अन्तर्दशा और प्रत्यन्तर्दशा (बृ.पा.हो. ४६.१२–१६ व ५१.१–२), वर्ष ३६५.२५ दिन का।`)}</p></section>`;
  }
  // days of uncertainty in words
  function shiftText(days, lang) {
    if (days < 60) return lang === "hi" ? `${devNum(days)} दिन` : `${days} days`;
    if (days < 730) { const m = Math.round(days / 30.44); return lang === "hi" ? `${devNum(m)} महीने` : `${m} months`; }
    const y = (days / 365.25).toFixed(1).replace(/\.0$/, ""); return lang === "hi" ? `${devNum(y)} वर्ष` : `${y} years`;
  }

  /* ---------- birth time not known: what stays the same over the chosen hours ---------- */
  const HOURS = { day: ["the whole day", "पूरा दिन"], n: ["12 am to 4 am", "रात १२ से ४ बजे"], e: ["4 am to 8 am", "सुबह ४ से ८ बजे"], m: ["8 am to 12 noon", "सुबह ८ से दोपहर १२ बजे"], a: ["12 to 4 pm", "दोपहर १२ से ४ बजे"], v: ["4 pm to 8 pm", "शाम ४ से रात ८ बजे"], r: ["8 pm to 12 am", "रात ८ से १२ बजे"] };
  function unknownNotice(off) {
    const u = current.unk, d = current.data;
    const one = (segs, name, label) => (segs.length > 1 ? `<li>${label}: ${segs.map((x, i) => (i ? Lh("from ", "") + C.fTime(x.from, off) + Lh(" ", " से ") : "") + name(x.v)).join(", ")}</li>`
      : `<li>${label}: <b>${name(segs[0].v)}</b>, ${Lh("the same throughout", "पूरे समय एक ही")}</li>`);
    return `<div class="kx-notice"><h3>${Lh("Birth time not known", "जन्म-समय ज्ञात नहीं")}</h3>
      <p>${Lh(`You chose ${HOURS[d.tu][0]}. The chart is worked out for ${d.time.slice(0, 5)}. Over those hours:`, `आपने ${HOURS[d.tu][1]} चुना है। कुण्डली ${devNum(d.time.slice(0, 5))} के लिए निकाली गई है। उन घण्टों में:`)}</p>
      <ul>${one(u.signs, sName, Lh("Moon sign (rashi)", "राशि"))}${one(u.stars, nak, Lh("Birth star", "जन्म नक्षत्र"))}
      <li>${Lh("Lagna, houses, divisional charts and ashtakavarga change too fast to be told, and are left out.", "लग्न, भाव, वर्ग कुण्डलियाँ और अष्टकवर्ग इतनी जल्दी बदलते हैं कि बताए नहीं जा सकते; इन्हें छोड़ा गया है।")}</li>
      <li>${u.stars.length > 1 ? Lh("The dasha order itself is not certain.", "दशा का क्रम भी निश्चित नहीं।") : Lh(`Dasha dates can differ by up to ${shiftText(u.shift, "en")}.`, `दशा की तिथियाँ ${shiftText(u.shift, "hi")} तक बदल सकती हैं।`)}</li>
      ${u.others.length ? `<li>${Lh("Also changed sign: ", "इनकी राशि भी बदली: ")}${list(u.others)}</li>` : ""}</ul>
      <p class="small">${Lh("A birth certificate, the hospital record or an elder of the family may have the time.", "जन्म प्रमाण-पत्र, अस्पताल के अभिलेख या परिवार के बड़ों से समय मिल सकता है।")}</p></div>`;
  }

  /* ---------- the words used on this page ---------- */
  const WORDS = [
    ["Kundli", "कुण्डली", "A drawing of where the planets were at the moment and place of birth.", "जन्म के क्षण और स्थान पर ग्रह कहाँ थे, उसका चित्र।"],
    ["Rashi", "राशि", "One of the twelve signs of the zodiac. “Your rashi” is the Moon’s sign.", "राशिचक्र के बारह भागों में एक। ‘आपकी राशि’ चन्द्रमा की राशि है।"],
    ["Lagna", "लग्न", "The sign rising in the east at birth.", "जन्म के समय पूर्व क्षितिज पर उदित राशि।"],
    ["House (bhava)", "भाव", "The twelve places of the chart, counted from the Lagna; each stands for parts of life.", "लग्न से गिने कुण्डली के बारह स्थान; हर एक जीवन के कुछ विषयों का है।"],
    ["Nakshatra and pada", "नक्षत्र और चरण", "The zodiac in 27 parts, each in four quarters.", "राशिचक्र के २७ भाग, हर भाग के चार चरण।"],
    ["Dasha", "दशा", "A period of life under one planet: mahadasha, then antardasha and pratyantardasha inside it.", "एक ग्रह का जीवन-काल: महादशा, उसके भीतर अन्तर्दशा और प्रत्यन्तर्दशा।"],
    ["Exalted, own sign, neecha", "उच्च, स्वराशि, नीच", "Signs where a planet is counted strong (exalted, own) or weak (neecha, the sign of fall).", "वे राशियाँ जिनमें ग्रह बलवान (उच्च, स्वराशि) या निर्बल (नीच) गिना जाता है।"],
    ["Retrograde (vakri)", "वक्री", "Seen from the Earth, moving backwards for a while.", "पृथ्वी से देखने पर कुछ समय उलटी चाल।"],
    ["Combust (asta)", "अस्त", "So close to the Sun that it cannot be seen.", "सूर्य के इतना पास कि दिखाई न दे।"],
    ["Yoga", "योग", "A combination of planets that a text names. (In the panchang, yoga is another thing: one of 27 parts of the Sun and Moon added together.)", "ग्रहों का वह संयोग जिसे ग्रन्थ नाम देता है। (पंचांग का योग अलग है: सूर्य और चन्द्र के जोड़ के २७ भागों में एक।)"],
    ["Gochar", "गोचर", "The planets’ movement now, counted against the birth chart.", "ग्रहों की अभी की चाल, जन्म कुण्डली से गिनी हुई।"],
    ["Ashtakavarga and bindu", "अष्टकवर्ग और बिन्दु", "A points count for each sign; a bindu is one point.", "हर राशि के अंकों की गिनती; एक अंक एक बिन्दु।"],
    ["Sade Sati and dhaiya", "साढ़ेसाती और ढैय्या", "Saturn near the Moon sign for 7½ years; Saturn in the 4th or 8th from it for 2½ years.", "चन्द्र राशि के पास शनि के ७½ वर्ष; उससे चौथे या आठवें में २½ वर्ष।"],
    ["Tara and chandra bala", "तारा बल और चन्द्र बल", "How the day’s star and the day’s Moon sign stand from your birth star and rashi.", "दिन का नक्षत्र और चन्द्र राशि आपके जन्म नक्षत्र और राशि से कैसे पड़ते हैं।"],
    ["Tithi", "तिथि", "A lunar day: the time the Moon takes to gain 12° on the Sun.", "चान्द्र दिन: चन्द्रमा के सूर्य से १२° आगे बढ़ने का समय।"],
    ["Ayanamsa", "अयनांश", "The difference between the star-fixed zodiac used here and the Western one.", "यहाँ प्रयुक्त नक्षत्र-आधारित राशिचक्र और पाश्चात्य राशिचक्र का अन्तर।"],
    ["Upaya", "उपाय", "A remedy: a prayer, gift or rite.", "शान्ति का उपाय: पाठ, दान या कर्म।"]
  ];
  const sectionWords = () => fold("kwords", Lh("What the words mean", "शब्दों के अर्थ"), Lh("Every term on this page in one line.", "इस पृष्ठ का हर शब्द एक पंक्ति में।"),
    `<dl class="kx-words">${WORDS.map((w) => `<div><dt>${Lh(w[0], w[1])}</dt><dd>${Lh(w[2], w[3])}</dd></div>`).join("")}</dl>`);

  /* ---------- the whole result ---------- */
  const ctx = () => ({ r: current.r, d: current.data, now: Date.now(), node: current.inp.node, unk: current.unk, shift: current.unk ? [shiftText(current.unk.shift, "en"), shiftText(current.unk.shift, "hi")] : null, sat: current.sat, satLine: signVaries() ? Lh("Cannot be told without the Moon sign.", "चन्द्र राशि के बिना बताया नहीं जा सकता।") : satSummary(current.r, current.inp.off), janma: current.janma === undefined ? null : current.janma, place: current.place });

  function render() {
    if (!current) return;
    const { data: d, inp } = current, unk = current.unk, off = inp.off, now = Date.now();
    // without the birth time the Mangal rule from the Lagna is not applied
    const r = unk ? { ...current.r, manglik: { ...current.r.manglik, lagna: false } } : current.r;
    const pl = r.planets, mo = pl.Mo;
    const tithiName = (t) => (t === 15 ? ["Purnima", "पूर्णिमा"] : t === 30 ? ["Amavasya", "अमावस्या"] : K.TITHIS[(t - 1) % 15]);
    const tithiFull = (t) => `${nm(t <= 15 ? ["Shukla", "शुक्ल"] : ["Krishna", "कृष्ण"])} ${nm(tithiName(t))}`;
    const birthLocal = Date.UTC(inp.y, inp.m - 1, inp.d, inp.h, inp.mi, inp.s);
    // opened and closed folds are kept across a redraw
    const folds = new Map($$("details[data-k]", out).map((x) => [x.dataset.k, x.open]));
    const x = ctx();

    const head = `<header class="khead">
      <h2>${d.name ? esc(d.name) : Lh("Birth chart", "जन्म कुण्डली")}</h2>
      <p>${fDate(birthLocal, 0)}, ${unk ? Lh("time not known", "समय ज्ञात नहीं") : `${Nn(d.time.slice(0, 5))} (${fOff(off)})`}${d.place ? " · " + esc(d.place) : ""}</p>
      <div class="kactions noprint">
        <button type="button" class="btn" data-ksave>${currentId ? Lh("Update saved", "सहेजा हुआ बदलें") : Lh("Save", "सहेजें")}</button>
        <button type="button" class="btn ghost" data-kshare>${Lh("Copy link", "लिंक कॉपी करें")}</button>
        <a class="btn ghost" href="/kundli/match/#p=${C.b64(JSON.stringify(C.slim(d)))}">${Lh("Match with another kundli", "दूसरी कुण्डली से मिलाएँ")}</a>
        <button type="button" class="btn ghost" data-kprint>${Lh("Print report", "पूरी रिपोर्ट छापें")}</button>
      </div>
      <p class="kx-printonly">${Lh("Report made on ", "रिपोर्ट की तिथि: ")}${fDate(now, -new Date().getTimezoneOffset())} · ${Lh("Mantra Sangraha, mantra.amoebax.in/kundli/", "मन्त्र संग्रह")}</p></header>
      ${unk ? unknownNotice(off) : ""}`;

    const tabs = `<div class="kx-tabs noprint" role="tablist" aria-label="${MS.T("Parts of the kundli", "कुण्डली के भाग")}">${TABS.map(([id, en, h]) => `<button type="button" role="tab" id="kxt-${id}" aria-controls="kxp-${id}" aria-selected="${curTab === id}" tabindex="${curTab === id ? 0 : -1}" data-kx-tab="${id}">${Lh(en, h)}</button>`).join("")}</div>`;
    const panel = (id, html) => `<div class="kx-panel" role="tabpanel" id="kxp-${id}" aria-labelledby="kxt-${id}"${curTab === id ? "" : " hidden"}>${html}</div>`;

    // areas of life (kundli-life.js) are read from the Lagna, so they are not shown without the birth time
    const withLife = !!window.KLife && !unk;

    const basics = fold("kbirth", Lh("Birth details", "जन्म विवरण"), Lh("The panchang and times of the moment of birth.", "जन्म के क्षण का पंचांग और समय।"), `<div class="facts">
      ${fact(Lh("Lagna (ascendant)", "लग्न"), unk ? Lh("Not known", "ज्ञात नहीं") : `${sFull(r.lagna)} ${dms(r.asc.deg)}`)}
      ${fact(Lh("Rashi (Moon sign)", "राशि"), signVaries() ? orList(unk.signs, sName, Lh(" or ", " या ")) : sFull(mo.sign))}
      ${fact(Lh("Nakshatra", "नक्षत्र"), starVaries() ? orList(unk.stars, nak, Lh(" or ", " या ")) : unk && unk.padas.length > 1 ? `${nak(mo.nak)} · ${Lh("lord", "स्वामी")} ${pName(mo.nakLord)}` : `${nak(mo.nak)}, ${Lh("pada", "चरण")} ${Nn(mo.pada)} · ${Lh("lord", "स्वामी")} ${pName(mo.nakLord)}`)}
      ${fact(Lh("Sun sign (sidereal)", "सूर्य राशि"), sFull(pl.Su.sign))}
      ${fact(Lh("Tithi", "तिथि"), unk && unk.tithis.length > 1 ? unk.tithis.map(tithiFull).join(Lh(" or ", " या ")) : tithiFull(r.panchang.tithi))}
      ${fact(Lh("Vara (weekday)", "वार"), nm(K.VARAS[r.panchang.vara]))}
      ${unk ? "" : fact(Lh("Yoga (of the panchang)", "योग (पंचांग)"), nm(K.YOGAS[r.panchang.yoga]))}
      ${unk ? "" : fact(Lh("Karana", "करण"), nm(K.KARANAS[r.panchang.karana]))}
      ${r.panchang.sunrise ? fact(Lh("Sunrise · sunset", "सूर्योदय · सूर्यास्त"), `${fTime(r.panchang.sunrise, off)} · ${r.panchang.sunset ? fTime(r.panchang.sunset, off) : "–"}`) : ""}
      ${fact(Lh("Ayanamsa (Lahiri)", "अयनांश (लाहिड़ी)"), dms(r.ayanamsa))}
    </div>`);

    const vopts = K.VARGAS.filter((D) => D !== 1).map((D) => `<option value="${D}"${D === vsel ? " selected" : ""}>${esc(hi() ? `${K.VARGA_NAMES[D][1]} (डी${devNum(D)})` : `D${D} ${K.VARGA_NAMES[D][0]}`)}</option>`).join("");
    const charts = fold("kcharts", Lh("Charts", "कुण्डली चक्र"), Lh("The kundli drawn. D1 is the birth chart; D9 (Navamsha) and the others divide each sign into parts.", "कुण्डली के चित्र। डी१ जन्म कुण्डली है; डी९ (नवांश) और अन्य हर राशि को भागों में बाँटते हैं।"), `
      <div class="ksec-h">${C.styleToggle(style)}</div>
      ${unk ? `<div class="kcharts">${C.chartBlock(r, "moon", style)}</div>${needTime("The birth chart and the divisional charts", "जन्म कुण्डली और वर्ग कुण्डलियों")}`
        : `<div class="kcharts">${C.chartBlock(r, 1, style)}${C.chartBlock(r, 9, style)}${C.chartBlock(r, "moon", style)}
        <div class="kfig"><label class="noprint kvsel">${Lh("Divisional chart", "वर्ग कुण्डली")} <select data-kvarga>${vopts}</select></label><div data-kvchart>${C.chartBlock(r, vsel, style)}</div></div></div>`}
      <p class="muted small">${Lh("(R) retrograde. In the North Indian chart the numbers are signs (1 Aries … 12 Pisces) and the top diamond is the 1st house. In the South Indian chart signs are fixed and the 1st house is marked with a slash.", "(व) वक्री। उत्तर भारतीय चक्र में अंक राशियाँ हैं (१ मेष … १२ मीन) और ऊपर का मध्य कोष्ठ पहला भाव है। दक्षिण भारतीय चक्र में राशियाँ स्थिर हैं और पहला भाव तिरछी रेखा से चिह्नित है।")}</p>`, true);

    const prow = (p) => { const z = pl[p];
      const flags = [z.retro && p !== "Ra" && p !== "Ke" ? Lh("retrograde", "वक्री") : "", z.combust ? Lh("combust", "अस्त") : ""].filter(Boolean).join(", ");
      return `<tr><th scope="row">${pName(p)}</th><td>${sName(z.sign)}</td><td class="kn">${dms(z.deg)}</td><td>${nak(z.nak)} ${Nn(z.pada)}</td><td>${pName(z.nakLord)}</td>${unk ? "" : `<td class="kn">${Nn(z.house)}</td>`}<td>${z.dignity ? nm(DIGNITY[z.dignity]) : "–"}</td><td>${flags}</td></tr>`; };
    const planets = fold("kplanets", Lh("Planets", "ग्रह स्पष्ट"), Lh("Where each of the nine planets stood: sign, degree, star and its strength by sign.", "नौ ग्रह कहाँ थे: राशि, अंश, नक्षत्र और राशि से बल।"), `<div class="tscroll" tabindex="0"><table class="ktable">
      <thead><tr><th scope="col">${Lh("Planet", "ग्रह")}</th><th scope="col">${Lh("Sign", "राशि")}</th><th scope="col">${Lh("Degree", "अंश")}</th><th scope="col">${Lh("Nakshatra, pada", "नक्षत्र, चरण")}</th><th scope="col">${Lh("Star lord", "नक्षत्र स्वामी")}</th>${unk ? "" : `<th scope="col">${Lh("House", "भाव")}</th>`}<th scope="col">${Lh("Dignity", "अवस्था")}</th><th scope="col"><span class="vh">${Lh("Notes", "टिप्पणी")}</span></th></tr></thead>
      <tbody>${unk ? "" : `<tr><th scope="row">${Lh("Lagna", "लग्न")}</th><td>${sName(r.lagna)}</td><td class="kn">${dms(r.asc.deg)}</td><td>${nak(r.asc.nak)} ${Nn(r.asc.pada)}</td><td>${pName(r.asc.nakLord)}</td><td class="kn">${Nn(1)}</td><td>–</td><td></td></tr>`}${K.P.map(prow).join("")}</tbody></table></div>
      <p class="muted small">${unk ? Lh(`Degrees are for ${d.time.slice(0, 5)}; the Moon moves about 13° in a day. `, `अंश ${devNum(d.time.slice(0, 5))} के हैं; चन्द्रमा दिन में लगभग १३° चलता है। `) : ""}${Lh(`Dignity follows BPHS 3.49–58: exaltation, moolatrikona and own sign first, otherwise the compound (natural + temporary) relationship with the sign’s lord. Rahu is the ${inp.node === "true" ? "true" : "mean"} node.`, `अवस्था बृ.पा.हो. ३.४९–५८ के अनुसार: पहले उच्च, मूलत्रिकोण और स्वराशि, अन्यथा राशि-स्वामी से पंचधा (नैसर्गिक + तात्कालिक) मैत्री। राहु ${inp.node === "true" ? "स्पष्ट" : "मध्यम"} पात है।`)}</p>`);

    const hrow = (h) => { const s = (r.lagna + h - 1) % 12, lord = K.LORD[s], occ = K.P.filter((p) => pl[p].sign === s);
      return `<tr><th scope="row">${Nn(h)}</th><td class="kx-wrap">${Lh(esc(TX.house[h - 1][0]), esc(TX.house[h - 1][1]))}</td><td>${sName(s)}</td><td>${pName(lord)}</td><td>${Lh(`in the ${ordEn(pl[lord].house)}`, `${ho(pl[lord].house)} भाव में`)}</td><td>${occ.length ? list(occ) : "–"}</td><td class="kn">${Nn(r.ashtakavarga.sav[s])}</td></tr>`; };
    const houses = fold("khouses", Lh("Houses", "भाव"), Lh("Twelve houses, each standing for parts of life (BPHS chapter 11): its sign, the planet that rules it and the planets in it.", "बारह भाव, हर एक जीवन के कुछ विषयों का (बृ.पा.हो. अध्याय ११): उसकी राशि, स्वामी ग्रह और उसमें बैठे ग्रह।"), unk ? needTime("Houses", "भावों") : `<div class="tscroll" tabindex="0"><table class="ktable">
      <thead><tr><th scope="col">${Lh("House", "भाव")}</th><th scope="col">${Lh("Stands for", "विषय")}</th><th scope="col">${Lh("Sign", "राशि")}</th><th scope="col">${Lh("Lord", "स्वामी")}</th><th scope="col">${Lh("Lord placed", "स्वामी की स्थिति")}</th><th scope="col">${Lh("Planets", "ग्रह")}</th><th scope="col">${Lh("Bindus", "बिन्दु")}</th></tr></thead>
      <tbody>${Array.from({ length: 12 }, (_, i) => hrow(i + 1)).join("")}</tbody></table></div>`);

    const yg = yogasShown(r);
    const yogas = fold("kyogas", Lh("Yogas", "योग"), Lh("Planet combinations that BPHS names, with the rule each one meets.", "बृ.पा.हो. में नाम वाले ग्रह-संयोग, और हर एक का नियम।"), `${yg.length ? yg.map((y) => `<div class="kyoga"><h3>${Lh(esc(y.en), esc(y.hi))} <small>${ref(y.ref)}</small></h3><p>${Lh(esc(y.ruleEn), esc(y.ruleHi))}</p><p class="muted">${yogaWhy(y)}</p></div>`).join("") : `<p>${Lh("None of the yogas checked here are present.", "यहाँ जाँचे गए योगों में से कोई नहीं बनता।")}</p>`}
      ${unk ? `<p class="kx-warn">${Lh("Yogas counted from the Lagna are left out, as the birth time is not known.", "जन्म-समय ज्ञात न होने से लग्न से गिने जानेवाले योग छोड़े गए हैं।")}</p>` : ""}
      <p class="muted small">${Lh("Checked: the five Mahapurusha yogas, Gajakesari, Amala, Adhi, Sunapha, Anapha, Durudhara, Kemadruma, Veshi, Voshi and Ubhayachari. A yoga’s results depend on the strength of the planets forming it, which this page does not judge.", "जाँचे गए: पाँच महापुरुष योग, गजकेसरी, अमल, अधि, सुनफा, अनफा, दुरधरा, केमद्रुम, वेशि, वोशि और उभयचरी। योग का फल उसे बनानेवाले ग्रहों के बल पर निर्भर है, जिसका आकलन यह पृष्ठ नहीं करता।")}</p>`);

    const av = r.avakahada, mg = r.manglik, mgFrom = [mg.lagna && Lh("Lagna", "लग्न"), mg.moon && Lh("Moon", "चन्द्र"), mg.venus && Lh("Venus", "शुक्र")].filter(Boolean);
    const marsFrom = (s) => K.house(s, pl.Ma.sign);
    const match = fold("kmatch", Lh("For matching", "मिलान के लिए"), Lh("Qualities of the birth star used to compare two kundlis for marriage, and Mangal dosha.", "विवाह के लिए दो कुण्डलियाँ मिलाने में लिए जानेवाले जन्म-नक्षत्र के गुण, और मंगल दोष।"), `${starVaries() || signVaries() ? needTime("These qualities", "इन गुणों") : `<div class="facts">
      ${fact(Lh("Varna", "वर्ण"), nm(C.VARNA[av.varna]))}${fact(Lh("Vashya", "वश्य"), nm(C.VASHYA[av.vashya]))}
      ${fact(Lh("Yoni", "योनि"), C.yoniName(av.yoni))}${fact(Lh("Gana", "गण"), nm(C.GANA[av.gana]))}
      ${fact(Lh("Nadi", "नाड़ी"), nm(C.NADI[av.nadi]))}${fact(Lh("Rashi lord", "राशि स्वामी"), pName(K.LORD[mo.sign]))}</div>
      <h3>${Lh("Mangal dosha", "मंगल दोष")}</h3>
      <p>${unk ? Lh(`Mars is in the ${ordEn(marsFrom(mo.sign))} from the Moon and the ${ordEn(marsFrom(pl.Ve.sign))} from Venus. From the Lagna it cannot be told without the birth time.`, `मंगल चन्द्र से ${ho(marsFrom(mo.sign))} और शुक्र से ${ho(marsFrom(pl.Ve.sign))} भाव में है। लग्न से जन्म-समय के बिना बताया नहीं जा सकता।`)
        : Lh(`Mars is in the ${ordEn(pl.Ma.house)} house from the Lagna, the ${ordEn(marsFrom(mo.sign))} from the Moon and the ${ordEn(marsFrom(pl.Ve.sign))} from Venus.`, `मंगल लग्न से ${ho(pl.Ma.house)}, चन्द्र से ${ho(marsFrom(mo.sign))} और शुक्र से ${ho(marsFrom(pl.Ve.sign))} भाव में है।`)}
      ${mgFrom.length ? Lh(" The rule (Mars in the 1st, 2nd, 4th, 7th, 8th or 12th) is met from: ", " नियम (मंगल १, २, ४, ७, ८ या १२वें भाव में) इनसे लागू होता है: ") + mgFrom.join(", ") + Lh(".", "।") : Lh(" The rule (Mars in the 1st, 2nd, 4th, 7th, 8th or 12th) is not met from any of them.", " नियम (मंगल १, २, ४, ७, ८ या १२वें भाव में) इनमें से किसी से लागू नहीं होता।")}</p>`}
      <p><a href="/kundli/match/#p=${C.b64(JSON.stringify(C.slim(d)))}">${Lh("Match this kundli with another (guna milan)", "इस कुण्डली को दूसरी से मिलाएँ (गुण मिलान)")}</a></p>
      <p class="muted small">${Lh("The Mangal dosha rule used here (Mars in the 1st, 2nd, 4th, 7th, 8th or 12th from the Lagna, the Moon or Venus) comes from later marriage-matching practice, not from BPHS, and families apply different exceptions; BPHS 80.47 counts it from the Lagna only, in the 1st, 4th, 7th, 8th and 12th. Varna to Nadi are the attributes of the birth star used in Ashtakoota matching.", "यहाँ प्रयुक्त मंगल दोष का नियम (मंगल लग्न, चन्द्र या शुक्र से १, २, ४, ७, ८ या १२वें भाव में) बाद की विवाह-मिलान परम्परा से है, बृ.पा.हो. से नहीं, और परिवार अलग-अलग अपवाद मानते हैं; बृ.पा.हो. ८०.४७ केवल लग्न से १, ४, ७, ८ और १२वें की बात करता है। वर्ण से नाड़ी तक जन्म-नक्षत्र के वे गुण हैं जो अष्टकूट मिलान में लिए जाते हैं।")}</p>`);

    const av2 = unk ? fold("kav", Lh("Ashtakavarga", "अष्टकवर्ग"), Lh("A count of points for each sign, from BPHS chapter 66.", "हर राशि के लिए अंकों की गिनती, बृ.पा.हो. अध्याय ६६ से।"), needTime("Ashtakavarga points", "अष्टकवर्ग के अंकों")) : sectionAshtakavarga(r);

    const foot = `<p class="muted small kfoot">${Lh(`Calculated in your browser for latitude ${(+d.lat).toFixed(4)}, longitude ${(+d.lon).toFixed(4)}, ${inp.manual ? "UTC offset entered by hand" : "UTC offset from the time zone " + esc(d.tz)}. <a href="/kundli/method/">How this kundli is calculated</a>.`, `आपके ब्राउज़र में गणना, अक्षांश ${devNum((+d.lat).toFixed(4))}, देशान्तर ${devNum((+d.lon).toFixed(4))}। <a href="/kundli/method/">यह कुण्डली कैसे बनती है</a>।`)}</p>`;

    const full = jump([["kbirth", "Birth details", "जन्म विवरण"], ["kcharts", "Charts", "चक्र"], ["kplanets", "Planets", "ग्रह"], ["khouses", "Houses", "भाव"], ["kyogas", "Yogas", "योग"], ["kav", "Ashtakavarga", "अष्टकवर्ग"], ["ktransit", "Transits", "गोचर"], ["kmatch", "For matching", "मिलान"], ["kwords", "Word meanings", "शब्दार्थ"]])
      + basics + charts + planets + houses + yogas + av2 + sectionTransits(r, inp) + match + sectionWords();

    out.innerHTML = head + tabs
      + panel("over", (withLife ? jump([["ksum", "Summary", "सार"], ["klife", "Areas of life", "जीवन के क्षेत्र"]]) : "") + sectionSummary(r, x, off) + (withLife ? window.KLife.section(r) : ""))
      + panel("today", jump([["ktoday", "Today", "आज"], ["kdates", "Dates ahead", "आगे की तिथियाँ"], ["kupaya", "Upayas", "उपाय"]]) + DAYV.today(x) + DAYV.dates(x) + sectionUpaya(r, x, off))
      + panel("dasha", jump([["kdasha", "Dasha", "दशा"], ["ksade", "Sade Sati", "साढ़ेसाती"]]) + sectionDasha(r, inp, now) + sectionSaturn(r, inp))
      + panel("full", full) + foot;
    out.hidden = false;
    $$("details[data-k]", out).forEach((el) => { if (folds.has(el.dataset.k)) el.open = folds.get(el.dataset.k); });
    // following Saturn for a hundred years takes a moment, so it is filled in after the rest is on screen
    if (!current.sat && !signVaries()) { const c = current; setTimeout(() => {
      if (current !== c) return;
      c.sat = K.saturnTransits(c.r.planets.Mo.sign, c.r.utc, Math.min(c.r.utc + 100 * YEAR, Date.UTC(2100, 11, 31)));
      paintSat();
    }, 30); }
    if (current.janma === undefined) { const c = current; setTimeout(() => { if (current === c) needJanma(); }, 400); }
  }
  function paintSat() {
    const { inp } = current, off = inp.off, r = current.r;
    const el = $("#ksade", out); if (el) { const open = $("details.ksat", el); el.outerHTML = sectionSaturn(r, inp); if (open && open.open) $("#ksade details.ksat", out).open = true; }
    const sum = $("[data-ksat-sum]", out); if (sum) sum.innerHTML = satSummary(r, off);
    const line = $("[data-kx-satline]", out); if (line) line.innerHTML = satSummary(r, off);
    const up = $("[data-kupaya-sat]", out); if (up) up.innerHTML = satUpaya(r, off);
    paintDates();
  }
  function paintDates() { const el = $("#kdates", out); if (el) el.outerHTML = DAYV.dates(ctx()); }

  /* ---------- the Hindu birthday needs the panchang engine, loaded only when a kundli is on screen ---------- */
  let engine = null;
  function loadEngine() {
    if (window.SanskarCalc && window.SanskarCalc.calc) return Promise.resolve();
    if (!engine) engine = (async () => {
      const own = document.querySelector('script[src*="/assets/kundli-ui.js"]'), v = own ? own.src.split("?")[1] : "";
      const load = (f) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = f + (v ? "?" + v : ""); s.onload = ok; s.onerror = () => { s.remove(); no(new Error(f)); }; document.head.appendChild(s); });
      if (!window.Panchang) await load("/assets/panchang.js");
      await load("/assets/sanskar.js");
    })().catch((e) => { engine = null; throw e; });
    return engine;
  }
  function needJanma() {
    const c = current; if (!c || c.janma !== undefined) return;
    c.janma = null;
    loadEngine().then(() => {
      const P = window.Panchang, saved = P.savedPlace(), place = typeof saved === "string" ? P.PLACES[saved] : saved;
      c.place = [place.en, place.hi || place.en];
      // with the birth time unknown the tithi may be either of two, so no birthday is given then
      c.janma = c.unk && c.unk.tithis.length > 1 ? false : window.SanskarCalc.calc.janma(c.r.utc, place, Date.now(), 10).list;
    }).catch(() => { c.janma = false; }).then(() => { if (current === c) paintDates(); });
  }
  // a life-line of the mahadashas from birth to 100 years, with today marked
  function dashaBar(r, off, now) {
    const a = r.utc, b = r.utc + 100 * YEAR, w = (x) => Math.max(0, Math.min(100, ((x - a) / (b - a)) * 100));
    const segs = r.dasha.periods.filter((p) => p.start < b).map((p) => { const L = w(Math.max(p.start, a)), R = w(Math.min(p.end, b));
      return `<span class="${p.start <= now && now < p.end ? "on" : ""}" style="left:${L.toFixed(2)}%;width:${(R - L).toFixed(2)}%" title="${esc(K.PN[p.lord][0])}">${R - L > 6 ? Lh(K.PN[p.lord][2], K.PN[p.lord][3]) : ""}</span>`; }).join("");
    const age = (now - a) / YEAR;
    const ticks = [0, 20, 40, 60, 80, 100].map((y) => `<i style="left:${y}%">${Lh(String(y), devNum(y))}</i>`).join("");
    return `<div class="kdbar" aria-hidden="true"><div class="kdbar-s">${segs}${age >= 0 && age <= 100 ? `<b style="left:${w(now).toFixed(2)}%"></b>` : ""}</div><div class="kdbar-t">${ticks}</div></div>
      <p class="muted small kdbar-l">${Lh("Mahadashas over the first hundred years of age; the line marks today.", "आयु के पहले सौ वर्षों में महादशाएँ; खड़ी रेखा आज है।")}</p>`;
  }
  function yrs(y, lang) {
    const Y = Math.floor(y), mf = (y - Y) * 12, M = Math.floor(mf), D = Math.floor((mf - M) * 30.4375);
    return lang === "hi" ? `${devNum(Y)} वर्ष ${devNum(M)} मास ${devNum(D)} दिन` : `${Y} years ${M} months ${D} days`;
  }
  function yogaWhy(y) {
    const w = y.why || {};
    if (w.p) return Lh(`${K.PN[w.p][0]} is in ${w.ex ? "its exaltation sign" : "its own sign"} in the ${ordEn(w.house)} house.`, `${K.PN[w.p][1]} ${w.ex ? "उच्च राशि" : "स्वराशि"} में, ${ho(w.house)} भाव में है।`);
    if (y.id === "gajakesari") return Lh(`Jupiter is in the ${ordEn(w.fromL)} house from the Lagna and the ${ordEn(w.fromM)} from the Moon.`, `गुरु लग्न से ${ho(w.fromL)} और चन्द्र से ${ho(w.fromM)} भाव में है।`);
    if (y.id === "amala") return Lh(`${w.occ.map((p) => K.PN[p][0]).join(", ")} in the 10th from the ${w.base}.`, `${w.baseHi} से दशम में ${w.occ.map((p) => K.PN[p][1]).join(", ")}।`);
    const two = (a, b, from) => Lh([a && a.length ? `${a.map((p) => K.PN[p][0]).join(", ")} in the 2nd` : "", b && b.length ? `${b.map((p) => K.PN[p][0]).join(", ")} in the 12th` : ""].filter(Boolean).join("; ") + ` from the ${from[0]}.`,
      [a && a.length ? `दूसरे में ${a.map((p) => K.PN[p][1]).join(", ")}` : "", b && b.length ? `बारहवें में ${b.map((p) => K.PN[p][1]).join(", ")}` : ""].filter(Boolean).join("; ") + ` (${from[1]} से)।`);
    if (["sunapha", "anapha", "durudhara"].includes(y.id)) return two(w.in2, w.in12, ["Moon", "चन्द्र"]);
    if (["veshi", "voshi", "ubhayachari"].includes(y.id)) return two(w.in2, w.in12, ["Sun", "सूर्य"]);
    return "";
  }

  function make(d, opts = {}) {
    try {
      current = C.chartOf(d);
      current.unk = d.tu ? T.uncertain(current.inp, d.tu) : null;
      currentId = opts.id || null;
      transitDay = null;
      curTab = opts.tab || "over";
      out.innerHTML = "";
      render();
      if (opts.scroll !== false) out.scrollIntoView({ behavior: opts.jump ? "auto" : "smooth", block: "start" });
    } catch (e) { toast(C.errText(e)); }
  }
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    let d; try { d = form.read(); } catch (er) { toast(C.errText(er)); return; }
    make(d, { id: currentId && current && current.data.name === d.name ? currentId : null });
  });
  f.addEventListener("reset", () => { setTimeout(() => { out.hidden = true; out.innerHTML = ""; current = null; currentId = null; history.replaceState(null, "", location.pathname); }, 0); });

  function setTab(id) {
    curTab = id;
    $$('[role="tab"]', out).forEach((b) => { const on = b.dataset.kxTab === id; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
    $$(".kx-panel", out).forEach((p) => { p.hidden = p.id !== "kxp-" + id; });
  }
  // after a change of tab from further down the page, start the new tab at its top
  function toPanelTop() {
    const bar = $(".kx-tabs", out), p = $(`#kxp-${curTab}`, out);
    if (bar && p && p.getBoundingClientRect().top < bar.getBoundingClientRect().bottom) p.scrollIntoView({ block: "start" });
  }
  // a link to a section opens its tab and fold
  function goTo(id) {
    const tab = TAB_OF[id] || (/^klife-\d+$/.test(id) ? "over" : "");
    if (!tab) return false;
    setTab(tab);
    const el = $("#" + id, out); if (!el) return true;
    if (el.tagName === "DETAILS") el.open = true;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }
  function download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" })), a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
  }

  out.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-kx-tab]");
    if (tab) { setTab(tab.dataset.kxTab); toPanelTop(); return; }
    const a = e.target.closest('a[href^="#k"]');
    if (a && goTo(a.getAttribute("href").slice(1))) { e.preventDefault(); return; }
    const cal = e.target.closest("[data-kx-ics]");
    if (cal) {
      const kind = cal.dataset.kxIcs, d = current.data, events = DAYV.events(ctx(), kind);
      download(`kundli-${kind}.ics`, T.ics(events, [d.date, d.time, d.lat, d.lon].join("|")));
      toast(MS.T(`Calendar file with ${events.length} entries saved. Open it to add them.`, `${devNum(events.length)} प्रविष्टियों की कैलेंडर फ़ाइल बनी। जोड़ने के लिए खोलें।`));
      return;
    }
    const st = e.target.closest("[data-kstyle]");
    if (st) { style = st.dataset.kstyle; C.setStyle(style); rerenderKeep(st.closest("#kcharts") ? "#kcharts" : "#ksum"); return; }
    if (e.target.closest("[data-kprint]")) { window.print(); return; }
    if (e.target.closest("[data-kttoday]")) { transitDay = null; rerenderKeep("#ktransit"); return; }
    if (e.target.closest("[data-kshare]")) {
      const link = location.origin + location.pathname + "#k=" + C.b64(JSON.stringify(C.slim(current.data)));
      MS.copyText(link).then((ok) => toast(ok ? MS.T("Link copied. The birth details are in the link itself.", "लिंक कॉपी हुआ। जन्म विवरण लिंक में ही है।") : link));
      return;
    }
    if (e.target.closest("[data-ksave]")) save();
  });
  // arrow keys move between tabs
  out.addEventListener("keydown", (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (!tab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t[0] === curTab);
    const j = e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : (i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
    setTab(TABS[j][0]); $("#kxt-" + TABS[j][0], out).focus();
  });
  out.addEventListener("change", (e) => {
    const s = e.target.closest("[data-kvarga]");
    if (s) { vsel = +s.value; store.set("kvarga", String(vsel)); $("[data-kvchart]", out).innerHTML = C.chartBlock(current.r, vsel, style); return; }
    const td = e.target.closest("[data-ktday]");
    if (td && /^\d{4}-\d{2}-\d{2}$/.test(td.value)) { const y = +td.value.slice(0, 4); if (y >= 1800 && y <= 2100) { transitDay = td.value === isoToday() ? null : td.value; rerenderKeep("#ktransit"); } }
  });
  // re-render without the page jumping: keep the given section where it was on screen
  function rerenderKeep(sel) {
    const el = $(sel, out), top = el ? el.getBoundingClientRect().top : 0;
    render();
    const el2 = $(sel, out); if (el2) window.scrollBy(0, el2.getBoundingClientRect().top - top);
  }
  document.addEventListener("langchange", () => { if (current) render(); renderSaved(); });

  /* ---------- saved kundlis ---------- */
  const savedBox = $("[data-ksaved]");
  function renderSaved() {
    const items = C.visible(), u = C.user();
    const note = u ? Lh(`Saved to your account (${esc(u.email)}).`, `आपके खाते (${esc(u.email)}) में सहेजी गईं।`)
      : Lh(`Saved in this browser only. <a href="/account/">Sign in</a> to keep them on every device.`, `केवल इसी ब्राउज़र में सहेजी गईं। हर डिवाइस पर रखने के लिए <a href="/account/">साइन इन</a> करें।`);
    const when = (d) => Lh(esc(d.date), esc(devNum(d.date))) + " " + (d.tu ? Lh("time not known", "समय अज्ञात") : Lh(esc(d.time.slice(0, 5)), esc(devNum(d.time.slice(0, 5)))));
    const row = (k) => `<li><button type="button" class="kload" data-kload="${esc(k.id)}"><b>${esc(k.data.name || MS.T("Unnamed", "बिना नाम"))}</b><span>${when(k.data)}${k.data.place ? " · " + esc(k.data.place.split(",")[0]) : ""}</span></button><button type="button" class="btn ghost kx-todaybtn" data-kload="${esc(k.id)}" data-kx-today>${Lh("Today", "आज")}</button><button type="button" class="linkbtn" data-kdel="${esc(k.id)}">${Lh("Delete", "हटाएँ")}</button></li>`;
    const rest = items.slice(3);
    savedBox.innerHTML = items.length ? `<h2 class="sec-title">${Lh("Saved kundlis", "सहेजी गई कुण्डलियाँ")}</h2><ul class="ksaved">${items.slice(0, 3).map(row).join("")}</ul>${rest.length ? `<details class="kx-more"><summary>${Lh(`${rest.length} more`, `${devNum(rest.length)} और`)}</summary><ul class="ksaved">${rest.map(row).join("")}</ul></details>` : ""}<p class="muted small">${note}${items.length > 1 ? " " + Lh(`<a href="/kundli/match/">Match two of them</a>.`, `<a href="/kundli/match/">दो कुण्डलियाँ मिलाएँ</a>।`) : ""}</p>` : "";
  }
  async function save() {
    if (!current) return;
    let id; try { id = await C.saveKundli(current.data, currentId); } catch (e) { return; }
    currentId = id; render(); renderSaved();
    toast(C.user() ? MS.T("Saved to your account", "खाते में सहेजा गया") : MS.T("Saved in this browser", "इस ब्राउज़र में सहेजा गया"));
  }
  savedBox.addEventListener("click", async (e) => {
    const l = e.target.closest("[data-kload]");
    if (l) { const k = C.visible().find((x) => x.id === l.dataset.kload); if (k) { form.fill(k.data); make(k.data, { id: k.id, tab: l.hasAttribute("data-kx-today") ? "today" : "over" }); history.replaceState(null, "", "#id=" + k.id); } return; }
    const dbtn = e.target.closest("[data-kdel]");
    if (dbtn) {
      const k = C.visible().find((x) => x.id === dbtn.dataset.kdel); if (!k) return;
      if (!confirm(MS.T(`Delete the kundli of ${k.data.name || "this person"}?`, `${k.data.name || "इस व्यक्ति"} की कुण्डली हटाएँ?`))) return;
      try { await C.deleteKundli(k); } catch (er) { toast(MS.T("Could not delete. Check your connection.", "हटाया नहीं जा सका। इंटरनेट जाँचें।")); return; }
      if (currentId === k.id) currentId = null; renderSaved();
    }
  });
  const syncSaved = () => C.syncSaved().then(renderSaved);
  MS.onUser(syncSaved);
  renderSaved();
  if (C.user()) syncSaved();

  /* ---------- start ---------- */
  function fromHash() {
    const h = location.hash;
    if (h.startsWith("#k=")) { try { const d = JSON.parse(C.unb64(h.slice(3))); form.fill(d); make(d, { jump: true }); } catch (e) { toast(MS.T("This link is damaged.", "यह लिंक ठीक नहीं है।")); } }
    else if (h.startsWith("#id=")) { const k = store.json("kundlis", []).find((x) => x.id === h.slice(4)); if (k) { form.fill(k.data); make(k.data, { id: k.id, jump: true }); } }
    // /kundli/#today opens today for the kundli saved last (a home-screen or bookmark shortcut)
    else if (h === "#today") { const k = C.visible()[0]; if (k) { form.fill(k.data); make(k.data, { id: k.id, tab: "today", jump: true }); history.replaceState(null, "", "#id=" + k.id); } }
    else if (current) goTo(h.slice(1));
  }
  fromHash();
  window.addEventListener("hashchange", fromHash);
  // print everything: every tab (by the print styles), every fold, every mahadasha with its antardashas, the Sade Sati list
  window.addEventListener("beforeprint", () => $$("#kout .kdasha > details, #kout details.ksat, #kout details.kx-fold, #kout details.klife-h").forEach((x) => { if (!x.dataset.was) x.dataset.was = x.open ? "1" : "0"; x.open = true; }));
  window.addEventListener("afterprint", () => $$("#kout details[data-was]").forEach((x) => { x.open = x.dataset.was === "1"; delete x.dataset.was; }));
})();
