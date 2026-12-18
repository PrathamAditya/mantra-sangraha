/* Kundli page: form, charts (North / South Indian), tables, dasha, ashtakavarga, transits, Sade Sati, saving.
   Needs app.js (window.MS), kundli.js and kundli-common.js. */
(function () {
  "use strict";
  const MS = window.MS, K = window.Kundli, C = window.KC;
  const box = document.querySelector("[data-kundli]");
  if (!box || !MS || !K || !C) return;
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

  /* ---------- sections ---------- */
  const fact = (k, v) => `<div class="fact"><span>${k}</span><b>${v}</b></div>`;

  function sectionAshtakavarga(r) {
    const { bav, sav } = r.ashtakavarga, L = r.lagna;
    const items = sav.map((n, s) => ({ txt: n, sign: s, cls: n >= 28 ? "strong" : "weak" }));
    const chart = `<figure class="kfig">${C.chartSVG(style, L, items, ["Sarva", "सर्व", ""])}<figcaption>${Lh("Sarvashtakavarga: bindus in each sign", "सर्वाष्टकवर्ग: हर राशि के बिन्दु")}</figcaption></figure>`;
    const hs = Array.from({ length: 12 }, (_, i) => (L + i) % 12);
    const row = (label, arr, cls = "") => `<tr class="${cls}"><th scope="row">${label}</th>${hs.map((s) => `<td class="kn${arr[s] >= 5 && !cls ? " good" : ""}">${Nn(arr[s])}</td>`).join("")}<td class="kn">${Nn(arr.reduce((a, b) => a + b, 0))}</td></tr>`;
    const table = `<div class="tscroll"><table class="ktable kav"><thead><tr><th scope="col">${Lh("House", "भाव")}</th>${hs.map((s, i) => `<th scope="col" class="kn">${Nn(i + 1)}<small>${sName(s)}</small></th>`).join("")}<th scope="col">${Lh("Total", "योग")}</th></tr></thead>
      <tbody>${SEVEN.map((p) => row(pName(p), bav[p])).join("")}${row(Lh("All (SAV)", "सर्व"), sav, "sum")}</tbody></table></div>`;
    const best = hs.map((s, i) => ({ h: i + 1, n: sav[s] })).sort((a, b) => b.n - a.n);
    return `<section class="ksec"><h2>${Lh("Ashtakavarga", "अष्टकवर्ग")}</h2>
      <p>${Lh("Each of the seven planets and the Lagna gives a bindu (point) to certain houses counted from itself. A planet’s own ashtakavarga has 0 to 8 bindus in each sign; the seven added together are the Sarvashtakavarga, 337 bindus in all, an average of 28 a sign.",
        "सात ग्रह और लग्न अपने से गिने कुछ भावों को एक-एक बिन्दु देते हैं। किसी ग्रह के अपने अष्टकवर्ग में हर राशि में ० से ८ बिन्दु होते हैं; सातों का योग सर्वाष्टकवर्ग है, कुल ३३७ बिन्दु, औसतन २८ प्रति राशि।")}</p>
      <div class="kav-wrap">${chart}<div class="kav-note"><p>${Lh(`Most bindus: the ${ordEn(best[0].h)} house (${best[0].n}) and the ${ordEn(best[1].h)} (${best[1].n}). Fewest: the ${ordEn(best[11].h)} (${best[11].n}).`, `सबसे अधिक बिन्दु: ${ho(best[0].h)} भाव में (${devNum(best[0].n)}) और ${ho(best[1].h)} में (${devNum(best[1].n)})। सबसे कम: ${ho(best[11].h)} में (${devNum(best[11].n)})।`)}</p>
      <p class="muted small">${Lh("In the chart, signs with 28 or more bindus are in bold. In the table, 5 or more of a planet’s 8 are marked: when that planet moves through such a sign it is usually read as favourable, 4 as middling and fewer as weak.", "चक्र में २८ या अधिक बिन्दुवाली राशियाँ गहरे अक्षरों में हैं। सारणी में किसी ग्रह के ८ में से ५ या अधिक चिह्नित हैं: उस राशि में ग्रह का गोचर सामान्यतः शुभ, ४ पर मध्यम और कम पर निर्बल माना जाता है।")}</p></div></div>
      ${table}
      <p class="muted small">${Lh("Places from BPHS chapter 66. BPHS calls these benefic points rekhas and uses “bindu” for the malefic ones; most almanacs today call the benefic points bindus, as this page does. Each planet’s total over the twelve signs is fixed (Sun 48, Moon 49, Mars 39, Mercury 54, Jupiter 56, Venus 52, Saturn 39).", "स्थान बृ.पा.हो. अध्याय ६६ से। बृ.पा.हो. इन शुभ अंकों को रेखा और अशुभ को बिन्दु कहता है; आज अधिकतर पंचांग शुभ अंकों को ही बिन्दु कहते हैं, जैसा यह पृष्ठ करता है। बारह राशियों में हर ग्रह का योग निश्चित है (सूर्य ४८, चन्द्र ४९, मंगल ३९, बुध ५४, गुरु ५६, शुक्र ५२, शनि ३९)।")}</p></section>`;
  }

  /* ---------- summary of the person: the key facts, then what the classical texts say about them ---------- */
  const TX = window.KTEXT;
  const BENEFIC = ["Ju", "Ve", "Me", "Mo"], MALEFIC = ["Su", "Ma", "Sa", "Ra", "Ke"];
  // graha drishti: every planet aspects the 7th; Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and 10th
  const aspects = (p, from, to) => { const h = K.house(from, to); return h === 7 || (p === "Ma" && (h === 4 || h === 8)) || (p === "Ju" && (h === 5 || h === 9)) || (p === "Sa" && (h === 3 || h === 10)); };
  const tx = (row) => Lh(esc(row[0]), esc(row[1]));
  function sectionSummary(r, curMD, curAD, off) {
    const pl = r.planets, mo = pl.Mo, lord = K.LORD[r.lagna], lh = pl[lord].house;
    const key = (k, v, sub) => `<div class="ksum-key"><span>${k}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ""}</div>`;
    const keys = `<div class="ksum-keys">
      ${key(Lh("Lagna (rising sign)", "लग्न"), sFull(r.lagna), Lh(`lord ${K.PN[lord][0]}, in the ${ordEn(lh)} house`, `स्वामी ${K.PN[lord][1]}, ${ho(lh)} भाव में`))}
      ${key(Lh("Rashi (Moon sign)", "राशि"), sFull(mo.sign), Lh(`lord ${K.PN[K.LORD[mo.sign]][0]}`, `स्वामी ${K.PN[K.LORD[mo.sign]][1]}`))}
      ${key(Lh("Birth star", "जन्म नक्षत्र"), nak(mo.nak), Lh(`pada ${mo.pada}, lord ${K.PN[mo.nakLord][0]}`, `चरण ${devNum(mo.pada)}, स्वामी ${K.PN[mo.nakLord][1]}`))}
      ${curMD ? key(Lh("Running dasha", "वर्तमान दशा"), `${pName(curMD.lord)} – ${pName(curAD.lord)}`, Lh(`until ${fDate(curAD.end, off)}`, `${fDate(curAD.end, off)} तक`)) : key(Lh("Sun sign", "सूर्य राशि"), sFull(pl.Su.sign))}
    </div>`;
    // facts read straight off the chart
    const strong = K.P.filter((p) => ["exalted", "moolatrikona", "own"].includes(pl[p].dignity)), weak = K.P.filter((p) => pl[p].dignity === "debilitated");
    const dig = (p) => Lh(`${K.PN[p][0]} (${pl[p].dignity === "own" ? "own sign" : pl[p].dignity})`, `${K.PN[p][1]} (${DIGNITY[pl[p].dignity][1]})`);
    const sav = r.ashtakavarga.sav, hs = Array.from({ length: 12 }, (_, i) => ({ h: i + 1, n: sav[(r.lagna + i) % 12] })).sort((a, b) => b.n - a.n);
    const hTopic = (h) => Lh(`the ${ordEn(h)} (${TX.house[h - 1][0]})`, `${ho(h)} (${TX.house[h - 1][1]})`);
    const mg = r.manglik, mgOn = mg.lagna || mg.moon || mg.venus;
    const facts = [
      strong.length ? Lh("Well placed by sign: ", "राशि से बलवान: ") + strong.map(dig).join(", ") + Lh(".", "।") : "",
      weak.length ? Lh("In the sign of its fall: ", "नीच राशि में: ") + weak.map((p) => pName(p)).join(", ") + Lh(".", "।") : "",
      r.yogas.length ? Lh(`${r.yogas.length === 1 ? "One yoga" : `${r.yogas.length} yogas`} found: `, `${devNum(r.yogas.length)} योग: `) + r.yogas.map((y) => Lh(esc(y.en), esc(y.hi))).join(", ") + Lh(". ", "। ") + `<a href="#kyogas">${Lh("Details", "विवरण")}</a>` : Lh("None of the yogas checked here is present.", "यहाँ जाँचे गए योगों में से कोई नहीं बनता।"),
      Lh("Ashtakavarga is highest in ", "अष्टकवर्ग में सबसे अधिक बिन्दु: ") + hTopic(hs[0].h) + Lh(" and ", " और ") + hTopic(hs[1].h) + Lh(` houses, lowest in `, ` भाव में; सबसे कम `) + hTopic(hs[11].h) + Lh(".", " में।"),
      Lh(`For matching: ${C.GANA[r.avakahada.gana][0]} gana, ${C.NADI[r.avakahada.nadi][0]} nadi. Mangal dosha rule ${mgOn ? "is met" : "is not met"}.`, `मिलान के लिए: ${C.GANA[r.avakahada.gana][1]} गण, ${C.NADI[r.avakahada.nadi][1]} नाड़ी। मंगल दोष का नियम ${mgOn ? "लागू होता है" : "लागू नहीं होता"}।`) + ` <a href="#kmatch">${Lh("Details", "विवरण")}</a>`,
      `<span data-ksat-sum>${satSummary(r, off)}</span>`
    ].filter(Boolean).map((x) => `<li>${x}</li>`).join("");
    // BPHS 24: some verses carry a condition, which is checked here
    let lgNote = "";
    if (lh === 6 || lh === 12) {
      const with_ = K.P.filter((p) => p !== lord && pl[p].sign === pl[lord].sign), malWith = with_.filter((p) => MALEFIC.includes(p)), benWith = with_.filter((p) => BENEFIC.includes(p));
      const benAsp = BENEFIC.filter((p) => p !== lord && pl[p].sign !== pl[lord].sign && aspects(p, pl[p].sign, pl[lord].sign));
      const met = lh === 6 ? malWith.length > 0 && benAsp.length === 0 : benAsp.length === 0 && benWith.length === 0;
      const said = [malWith.length ? Lh(`joined by ${malWith.map((p) => K.PN[p][0]).join(", ")}`, `${malWith.map((p) => K.PN[p][1]).join(", ")} के साथ`) : "", benWith.length ? Lh(`joined by ${benWith.map((p) => K.PN[p][0]).join(", ")}`, `${benWith.map((p) => K.PN[p][1]).join(", ")} के साथ`) : "",
        benAsp.length ? Lh(`aspected by ${benAsp.map((p) => K.PN[p][0]).join(", ")}`, `${benAsp.map((p) => K.PN[p][1]).join(", ")} की दृष्टि`) : Lh("no benefic aspect", "शुभ दृष्टि नहीं")].filter(Boolean).join(Lh("; ", "; "));
      lgNote = `<p class="ksum-cond">${Lh(`Here, ${K.PN[lord][0]}: ${said}. The condition is ${met ? "met" : "not met, so the verse does not apply as stated"}.`, `यहाँ: ${K.PN[lord][1]} — ${said}। शर्त ${met ? "पूरी होती है" : "पूरी नहीं होती, इसलिए श्लोक में जैसा कहा है वैसा लागू नहीं होता"}।`)}</p>`;
    }
    let lgText = tx(TX.lagnesha[lh - 1]);
    if (lh === 7) { const mal = MALEFIC.includes(lord); lgText = mal ? Lh("The lagna lord here is a malefic, for which the verse says the spouse’s health is a worry.", "यहाँ लग्नेश पापग्रह है, जिसके लिए श्लोक जीवनसाथी के स्वास्थ्य की चिन्ता बताता है।")
      : Lh("The lagna lord here is a benefic, for which the verse says the person may wander, know poverty, turn away from worldly life, or rise to high rank.", "यहाँ लग्नेश शुभग्रह है, जिसके लिए श्लोक भ्रमण, निर्धनता, वैराग्य या ऊँचा पद बताता है।"); }
    const card = (h, src, body) => `<article class="ksum-card"><h3>${h}</h3><p>${body}</p><cite>${src}</cite></article>`;
    const reads = `<div class="ksum-cards">
      ${card(Lh(`Born under ${K.NAKS[mo.nak][0]}`, `${K.NAKS[mo.nak][1]} नक्षत्र में जन्म`), Lh(`Brihat Jataka ${TX.nak[mo.nak][2]}`, `बृहज्जातक ${devNum(TX.nak[mo.nak][2])}`), tx(TX.nak[mo.nak]))}
      ${card(Lh(`Moon in ${K.SIGNS[mo.sign][0]}`, `${K.SIGNS[mo.sign][2]} राशि में चन्द्र`), Lh(`Brihat Jataka ${TX.rashi[mo.sign][2]}`, `बृहज्जातक ${devNum(TX.rashi[mo.sign][2])}`), tx(TX.rashi[mo.sign]))}
      ${card(Lh(`Lagna lord in the ${ordEn(lh)} house`, `लग्नेश ${ho(lh)} भाव में`), Lh(`BPHS ${TX.lagnesha[lh - 1][2]}`, `बृ.पा.हो. ${devNum(TX.lagnesha[lh - 1][2])}`), lgText + lgNote)}
    </div>`;
    // plain-language narration of the running dasha (dates already computed above; no new phala)
    const nextAD = curMD ? curMD.sub.find((x) => x.start > Date.now()) : null;
    const dashaLine = curMD && curAD
      ? Lh("Right now ", "अभी ") + pName(curMD.lord) + Lh(" mahadasha is running; inside it, ", " महादशा चल रही है; उसके अंदर ") + pName(curAD.lord) + Lh(` antardasha runs until ${fDate(curAD.end, off)}.`, ` अन्तर्दशा ${fDate(curAD.end, off)} तक है।`)
        + (nextAD ? Lh(" After that, ", " इसके बाद ") + pName(nextAD.lord) + Lh(` antardasha will run until ${fDate(nextAD.end, off)}.`, ` अन्तर्दशा ${fDate(nextAD.end, off)} तक चलेगी।`) : "")
        + ` <a href="#kdasha">${Lh("All dasha dates", "दशा की सारी तिथियाँ")}</a>`
      : "";
    return `<section class="ksec ksum" id="ksum"><h2>${Lh("Summary", "सार")}</h2>${keys}
      ${dashaLine ? `<p class="ksum-now">${dashaLine}</p>` : ""}
      <ul class="ksum-facts">${facts}</ul>
      <h3>${Lh("What the classical texts say", "शास्त्र क्या कहते हैं")}</h3>${reads}
      <p class="muted small">${Lh("These are the general descriptions the texts give for one factor at a time, in plain words. Varahamihira says they hold fully only when the Moon, its sign and the sign’s lord are strong (Brihat Jataka 17.13), and the rest of the chart can change them. Wording is gender-neutral, and a few remarks about other people’s spouses are left out. Sources are on the <a href=\"/kundli/method/#summary\">method page</a>.",
        "ये शास्त्रों में एक-एक कारक के लिए दिए गए सामान्य वर्णन हैं, सरल शब्दों में। वराहमिहिर कहते हैं कि ये पूरे तभी लागू होते हैं जब चन्द्रमा, उसकी राशि और राशि-स्वामी बलवान हों (बृहज्जातक १७.१३), और कुण्डली के बाकी योग इन्हें बदल सकते हैं। दूसरों के जीवनसाथी सम्बन्धी कुछ बातें छोड़ दी गई हैं। स्रोत <a href=\"/kundli/method/#summary\">गणना-पृष्ठ</a> पर हैं।")}</p></section>`;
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
  function sectionUpaya(r, curMD, curAD, off) {
    const blocks = [];
    if (curMD && curAD) blocks.push(ublk(Lh("Running dasha — ", "चल रही दशा — ") + pName(curMD.lord) + Lh(" – ", " – ") + pName(curAD.lord), [
      uit("text", "Brihat Parashara Hora Shastra chapter 84 describes graha shanti for a planet: an image of the planet, its mantra, havan and feeding Brahmins. That is the general shanti rite the text gives.", "बृहत्पाराशर होराशास्त्र का अध्याय ८४ किसी ग्रह की शान्ति बताता है: ग्रह की प्रतिमा, उसका मन्त्र, हवन और ब्राह्मण-भोजन। यही सामान्य शान्ति-विधि ग्रन्थ देता है।"),
      uit("none", "For this dasha lord specifically, the texts checked for this site give no further remedy, so none is listed here.", "इस दशा-स्वामी के लिए विशेष रूप से, इस साइट के लिए देखे गए ग्रन्थों में और कोई उपाय नहीं मिलता, इसलिए यहाँ कोई और उपाय नहीं दिया गया।")
    ]));
    const mg = r.manglik, mgOn = mg && (mg.lagna || mg.moon || mg.venus);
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

  function sectionTransits(r, inp) {
    const iso = transitDay || isoToday(), when = transitDay ? dayStart(iso) : Date.now();
    const tr = K.positions(when, inp.node).pl, moon = r.planets.Mo.sign, { bav, sav } = r.ashtakavarga;
    const items = K.P.map((p) => ({ p, sign: tr[p].sign, retro: tr[p].retro && p !== "Ra" && p !== "Ke" }));
    const chart = `<figure class="kfig">${C.chartSVG(style, r.lagna, items, ["Gochar", "गोचर", ""])}<figcaption>${Lh("Planets on this date, in the houses of the birth chart", "इस तिथि के ग्रह, जन्म कुण्डली के भावों में")}</figcaption></figure>`;
    const rows = K.P.map((p) => { const x = tr[p], own = bav[p] ? bav[p][x.sign] : null;
      return `<tr><th scope="row">${pName(p)}</th><td>${sName(x.sign)} <span class="kn">${dms(x.deg)}</span>${x.retro && p !== "Ra" && p !== "Ke" ? ` ${Lh("(R)", "(व)")}` : ""}</td><td class="kn">${Nn(K.house(r.lagna, x.sign))}</td><td class="kn">${Nn(K.house(moon, x.sign))}</td><td class="kn${own != null && own >= 5 ? " good" : own != null && own < 4 ? " low" : ""}">${own == null ? "–" : Nn(own)}</td><td class="kn">${Nn(sav[x.sign])}</td></tr>`; }).join("");
    return `<section class="ksec" id="ktransit"><div class="ksec-h"><h2>${Lh("Transits (gochar)", "गोचर")}</h2>
      <label class="kvsel noprint">${Lh("Date", "तिथि")} <input type="date" data-ktday value="${iso}" min="1800-01-01" max="2100-12-31"> ${transitDay ? `<button type="button" class="linkbtn" data-kttoday>${Lh("Today", "आज")}</button>` : ""}</label></div>
      <div class="kav-wrap kt">${chart}<div class="tscroll"><table class="ktable">
      <thead><tr><th scope="col">${Lh("Planet", "ग्रह")}</th><th scope="col">${Lh("Sign", "राशि")}</th><th scope="col">${Lh("From Lagna", "लग्न से")}</th><th scope="col">${Lh("From Moon", "चन्द्र से")}</th><th scope="col">${Lh("Bindus", "बिन्दु")}</th><th scope="col">${Lh("SAV", "सर्व")}</th></tr></thead>
      <tbody>${rows}</tbody></table></div></div>
      <p class="muted small">${Lh(`Positions ${transitDay ? "at noon on " : "at this moment, "}${fDate(when, -new Date(when).getTimezoneOffset())}. Transits are traditionally read from the Moon sign (${K.SIGNS[moon][0]}). “Bindus” is the planet’s own ashtakavarga in the sign it is passing through, out of 8; “SAV” is the total for that sign.`, `स्थितियाँ ${transitDay ? "दोपहर १२ बजे, " : "इस क्षण, "}${fDate(when, -new Date(when).getTimezoneOffset())}। गोचर परम्परा से चन्द्र राशि (${K.SIGNS[moon][2]}) से देखा जाता है। ‘बिन्दु’ उस राशि में ग्रह के अपने अष्टकवर्ग के ८ में से बिन्दु हैं; ‘सर्व’ उस राशि का कुल योग है।`)}</p></section>`;
  }

  const PHASE = { 12: ["Rising (12th from the Moon)", "उदय (चन्द्र से बारहवाँ)"], 1: ["Peak (over the Moon sign)", "शिखर (चन्द्र राशि पर)"], 2: ["Setting (2nd from the Moon)", "अस्त (चन्द्र से दूसरा)"],
    4: ["Kantaka (4th from the Moon)", "कण्टक (चन्द्र से चौथा)"], 8: ["Ashtama (8th from the Moon)", "अष्टम (चन्द्र से आठवाँ)"] };
  function sectionSaturn(r, inp) {
    if (!current.sat) return `<section class="ksec" id="ksade"><h2>${Lh("Saturn over the Moon (Sade Sati)", "शनि की साढ़ेसाती")}</h2><p class="muted">${Lh("Working out Saturn’s transits…", "शनि का गोचर निकाला जा रहा है…")}</p></section>`;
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
      return `<tbody class="${on ? "now" : past ? "past" : ""}"><tr class="cyc"><th scope="rowgroup" colspan="2">${Lh(`Sade Sati ${i + 1}`, `साढ़ेसाती ${devNum(i + 1)}`)}${on ? ` <small>${Lh("now", "अभी")}</small>` : ""}</th><td>${span(c)}</td></tr>
        ${c.parts.map((x) => `<tr class="${x.start <= now && now < x.end ? "on" : ""}"><td></td><td>${nm(PHASE[x.h])}</td><td>${fDate(x.start, off)} – ${fDate(x.end, off)}</td></tr>`).join("")}</tbody>`;
    }).join("");
    const drows = dhaiya.map((x) => `<tr class="${x.start <= now && now < x.end ? "on" : x.end <= now ? "past" : ""}"><td>${nm(PHASE[x.h])}</td><td>${fDate(x.start, off)} – ${fDate(x.end, off)}</td></tr>`).join("");
    return `<section class="ksec"><h2>${Lh("Saturn over the Moon (Sade Sati)", "शनि की साढ़ेसाती")}</h2>
      <p><b>${status}</b> ${next}</p>
      <p>${Lh(`Sade Sati is the roughly seven and a half years in which Saturn passes through the sign before the Moon sign (${K.SIGNS[(moon + 11) % 12][0]}), the Moon sign itself (${K.SIGNS[moon][0]}) and the sign after it (${K.SIGNS[(moon + 1) % 12][0]}). A dhaiya is Saturn’s two and a half years in the 4th or 8th sign from the Moon.`, `साढ़ेसाती लगभग साढ़े सात वर्ष का वह समय है जब शनि चन्द्र राशि से पहले की राशि (${K.SIGNS[(moon + 11) % 12][2]}), स्वयं चन्द्र राशि (${K.SIGNS[moon][2]}) और उसके बाद की राशि (${K.SIGNS[(moon + 1) % 12][2]}) से गुज़रता है। ढैय्या चन्द्र से चौथी या आठवीं राशि में शनि के ढाई वर्ष हैं।`)}</p>
      <details class="ksat"><summary>${Lh("All periods in the first hundred years", "पहले सौ वर्षों की सभी अवधियाँ")}</summary>
      <div class="tscroll"><table class="ktable ksat-t"><thead><tr><th scope="col" colspan="2">${Lh("Sade Sati", "साढ़ेसाती")}</th><th scope="col">${Lh("Dates", "तिथियाँ")}</th></tr></thead>${rows}</table></div>
      <div class="tscroll"><table class="ktable ksat-t"><thead><tr><th scope="col">${Lh("Dhaiya", "ढैय्या")}</th><th scope="col">${Lh("Dates", "तिथियाँ")}</th></tr></thead><tbody>${drows}</tbody></table></div></details>
      <p class="muted small">${Lh("Saturn’s sign changes are found to the minute; when Saturn turns retrograde near the edge of a sign it can leave and re-enter, which is why some phases are listed twice. Sade Sati and dhaiya come from later practice, not from BPHS.", "शनि का राशि-परिवर्तन मिनट तक निकाला गया है; राशि की सीमा के पास वक्री होने पर शनि निकलकर फिर लौट सकता है, इसलिए कुछ चरण दो बार दिखते हैं। साढ़ेसाती और ढैय्या बाद की परम्परा से हैं, बृ.पा.हो. से नहीं।")}</p></section>`;
  }

  function render() {
    if (!current) return;
    const { data: d, inp, r } = current, off = inp.off, pl = r.planets, mo = pl.Mo, now = Date.now();
    const curMD = r.dasha.periods.find((p) => p.start <= now && now < p.end), curAD = curMD && curMD.sub.find((p) => p.start <= now && now < p.end);
    const tithiName = (t) => (t === 15 ? ["Purnima", "पूर्णिमा"] : t === 30 ? ["Amavasya", "अमावस्या"] : K.TITHIS[(t - 1) % 15]);
    const pk = r.panchang.paksha === "shukla" ? ["Shukla", "शुक्ल"] : ["Krishna", "कृष्ण"];
    const birthLocal = Date.UTC(inp.y, inp.m - 1, inp.d, inp.h, inp.mi, inp.s);

    const head = `<header class="khead">
      <h2>${d.name ? esc(d.name) : Lh("Birth chart", "जन्म कुण्डली")}</h2>
      <p>${fDate(birthLocal, 0)}, ${Nn(d.time.slice(0, 5))} (${fOff(off)})${d.place ? " · " + esc(d.place) : ""}</p>
      <div class="kactions noprint">
        <button type="button" class="btn" data-ksave>${currentId ? Lh("Update saved", "सहेजा हुआ बदलें") : Lh("Save", "सहेजें")}</button>
        <button type="button" class="btn ghost" data-kshare>${Lh("Copy link", "लिंक कॉपी करें")}</button>
        <a class="btn ghost" href="/kundli/match/#p=${C.b64(JSON.stringify(C.slim(d)))}">${Lh("Match with another kundli", "दूसरी कुण्डली से मिलाएँ")}</a>
        <button type="button" class="btn ghost" data-kprint>${Lh("Print", "प्रिंट")}</button>
      </div></header>
      <nav class="ktoc noprint" aria-label="Sections">${[["ksum", "Summary", "सार"], ["kupaya", "Upayas", "उपाय"], ["kbirth", "Birth details", "जन्म विवरण"], ["kcharts", "Charts", "चक्र"], ["kplanets", "Planets", "ग्रह"], ["khouses", "Houses", "भाव"], ["kdasha", "Dasha", "दशा"], ["kyogas", "Yogas", "योग"], ["kav", "Ashtakavarga", "अष्टकवर्ग"], ["ktransit", "Transits", "गोचर"], ["ksade", "Sade Sati", "साढ़ेसाती"], ["kmatch", "For matching", "मिलान"]].map(([id, en, h]) => `<a href="#${id}">${Lh(en, h)}</a>`).join("")}</nav>`;

    const basics = `<section class="ksec" id="kbirth"><h2>${Lh("Birth details", "जन्म विवरण")}</h2><div class="facts">
      ${fact(Lh("Lagna (ascendant)", "लग्न"), `${sFull(r.lagna)} ${dms(r.asc.deg)}`)}
      ${fact(Lh("Rashi (Moon sign)", "राशि"), sFull(mo.sign))}
      ${fact(Lh("Nakshatra", "नक्षत्र"), `${nak(mo.nak)}, ${Lh("pada", "चरण")} ${Nn(mo.pada)} · ${Lh("lord", "स्वामी")} ${pName(mo.nakLord)}`)}
      ${fact(Lh("Sun sign (sidereal)", "सूर्य राशि"), sFull(pl.Su.sign))}
      ${fact(Lh("Tithi", "तिथि"), `${nm(pk)} ${nm(tithiName(r.panchang.tithi))}`)}
      ${fact(Lh("Vara (weekday)", "वार"), nm(K.VARAS[r.panchang.vara]))}
      ${fact(Lh("Yoga", "योग"), nm(K.YOGAS[r.panchang.yoga]))}
      ${fact(Lh("Karana", "करण"), nm(K.KARANAS[r.panchang.karana]))}
      ${r.panchang.sunrise ? fact(Lh("Sunrise · sunset", "सूर्योदय · सूर्यास्त"), `${fTime(r.panchang.sunrise, off)} · ${r.panchang.sunset ? fTime(r.panchang.sunset, off) : "–"}`) : ""}
      ${fact(Lh("Name syllable", "नामाक्षर"), `${Lh(esc(r.avakahada.aksharEn), esc(r.avakahada.akshar))} <a class="small noprint" href="/sanskar/namakshar/#s=${C.b64(JSON.stringify({ t: "n", nk: mo.nak, pd: mo.pada }))}">${Lh("all four syllables and their source", "चारों अक्षर और उनका स्रोत")}</a>`)}
      ${curMD ? fact(Lh("Current dasha", "वर्तमान दशा"), `${pName(curMD.lord)} – ${pName(curAD.lord)} ${Lh("until ", "")}${fDate(curAD.end, off)}${Lh("", " तक")}`) : ""}
      ${fact(Lh("Ayanamsa (Lahiri)", "अयनांश (लाहिड़ी)"), dms(r.ayanamsa))}
    </div></section>`;

    const vopts = K.VARGAS.filter((D) => D !== 1).map((D) => `<option value="${D}"${D === vsel ? " selected" : ""}>${esc(hi() ? `${K.VARGA_NAMES[D][1]} (डी${devNum(D)})` : `D${D} ${K.VARGA_NAMES[D][0]}`)}</option>`).join("");
    const charts = `<section class="ksec" id="kcharts"><div class="ksec-h"><h2>${Lh("Charts", "कुण्डली चक्र")}</h2>${C.styleToggle(style)}</div>
      <div class="kcharts">${C.chartBlock(r, 1, style)}${C.chartBlock(r, 9, style)}${C.chartBlock(r, "moon", style)}
        <div class="kfig"><label class="noprint kvsel">${Lh("Divisional chart", "वर्ग कुण्डली")} <select data-kvarga>${vopts}</select></label><div data-kvchart>${C.chartBlock(r, vsel, style)}</div></div></div>
      <p class="muted small">${Lh("(R) retrograde. In the North Indian chart the numbers are signs (1 Aries … 12 Pisces) and the top diamond is the Lagna. In the South Indian chart signs are fixed and the Lagna is marked with a slash.", "(व) वक्री। उत्तर भारतीय चक्र में अंक राशियाँ हैं (१ मेष … १२ मीन) और ऊपर का मध्य कोष्ठ लग्न है। दक्षिण भारतीय चक्र में राशियाँ स्थिर हैं और लग्न तिरछी रेखा से चिह्नित है।")}</p></section>`;

    const prow = (p) => { const x = pl[p];
      const flags = [x.retro && p !== "Ra" && p !== "Ke" ? Lh("retrograde", "वक्री") : "", x.combust ? Lh("combust", "अस्त") : ""].filter(Boolean).join(", ");
      return `<tr><th scope="row">${pName(p)}</th><td>${sName(x.sign)}</td><td class="kn">${dms(x.deg)}</td><td>${nak(x.nak)} ${Nn(x.pada)}</td><td>${pName(x.nakLord)}</td><td class="kn">${Nn(x.house)}</td><td>${x.dignity ? nm(DIGNITY[x.dignity]) : "–"}</td><td>${flags}</td></tr>`; };
    const planets = `<section class="ksec" id="kplanets"><h2>${Lh("Planets", "ग्रह स्पष्ट")}</h2><div class="tscroll"><table class="ktable">
      <thead><tr><th scope="col">${Lh("Planet", "ग्रह")}</th><th scope="col">${Lh("Sign", "राशि")}</th><th scope="col">${Lh("Degree", "अंश")}</th><th scope="col">${Lh("Nakshatra, pada", "नक्षत्र, चरण")}</th><th scope="col">${Lh("Star lord", "नक्षत्र स्वामी")}</th><th scope="col">${Lh("House", "भाव")}</th><th scope="col">${Lh("Dignity", "अवस्था")}</th><th scope="col"></th></tr></thead>
      <tbody><tr><th scope="row">${Lh("Lagna", "लग्न")}</th><td>${sName(r.lagna)}</td><td class="kn">${dms(r.asc.deg)}</td><td>${nak(r.asc.nak)} ${Nn(r.asc.pada)}</td><td>${pName(r.asc.nakLord)}</td><td class="kn">${Nn(1)}</td><td>–</td><td></td></tr>${K.P.map(prow).join("")}</tbody></table></div>
      <p class="muted small">${Lh(`Dignity follows BPHS 3.49–58: exaltation, moolatrikona and own sign first, otherwise the compound (natural + temporary) relationship with the sign’s lord. Rahu is the ${inp.node === "true" ? "true" : "mean"} node.`, `अवस्था बृ.पा.हो. ३.४९–५८ के अनुसार: पहले उच्च, मूलत्रिकोण और स्वराशि, अन्यथा राशि-स्वामी से पंचधा (नैसर्गिक + तात्कालिक) मैत्री। राहु ${inp.node === "true" ? "स्पष्ट" : "मध्यम"} पात है।`)}</p></section>`;

    const hrow = (h) => { const s = (r.lagna + h - 1) % 12, lord = K.LORD[s], occ = K.P.filter((p) => pl[p].sign === s);
      return `<tr><th scope="row">${Nn(h)}</th><td>${sName(s)}</td><td>${pName(lord)}</td><td>${Lh(`in the ${ordEn(pl[lord].house)}`, `${ho(pl[lord].house)} भाव में`)}</td><td>${occ.length ? list(occ) : "–"}</td><td class="kn">${Nn(r.ashtakavarga.sav[s])}</td></tr>`; };
    const houses = `<section class="ksec" id="khouses"><h2>${Lh("Houses (whole sign)", "भाव")}</h2><div class="tscroll"><table class="ktable">
      <thead><tr><th scope="col">${Lh("House", "भाव")}</th><th scope="col">${Lh("Sign", "राशि")}</th><th scope="col">${Lh("Lord", "स्वामी")}</th><th scope="col">${Lh("Lord placed", "स्वामी की स्थिति")}</th><th scope="col">${Lh("Planets", "ग्रह")}</th><th scope="col">${Lh("Bindus", "बिन्दु")}</th></tr></thead>
      <tbody>${Array.from({ length: 12 }, (_, i) => hrow(i + 1)).join("")}</tbody></table></div></section>`;

    const span = (p) => `${fDate(p.start, off)} – ${fDate(p.end, off)}`;
    const dasha = `<section class="ksec" id="kdasha"><h2>${Lh("Vimshottari dasha", "विंशोत्तरी दशा")}</h2>
      <p>${Lh(`Balance at birth: ${K.PN[r.dasha.periods[0].lord][0]} dasha, ${yrs(r.dasha.balance, "en")}.`, `जन्म के समय शेष: ${K.PN[r.dasha.periods[0].lord][1]} दशा, ${yrs(r.dasha.balance, "hi")}।`)}</p>
      ${dashaBar(r, off, now)}
      <div class="kdasha">${r.dasha.periods.map((md) => { const on = md === curMD;
        return `<details${on ? " open" : ""} class="${on ? "now" : ""}"><summary><b>${pName(md.lord)}</b><span>${span(md)}</span></summary><div class="ads">${md.sub.map((ad) => { const aon = ad === curAD;
          return `<details class="${aon ? "now" : ""}"${aon ? " open" : ""}><summary><b class="dl">${pName(md.lord)} – ${pName(ad.lord)}</b><span>${span(ad)}</span></summary><ul class="pds">${ad.sub.map((pd) => `<li class="${pd.start <= now && now < pd.end ? "now" : ""}"><b class="dl">${pName(pd.lord)}</b><span>${fDate(pd.start, off)} – ${fDate(pd.end, off)}</span></li>`).join("")}</ul></details>`; }).join("")}</div></details>`; }).join("")}</div>
      <p class="muted small">${Lh("Mahadasha, antardasha and pratyantardasha (BPHS 46.12–16 and 51.1–2), with a year of 365.25 days.", "महादशा, अन्तर्दशा और प्रत्यन्तर्दशा (बृ.पा.हो. ४६.१२–१६ व ५१.१–२), वर्ष ३६५.२५ दिन का।")}</p></section>`;

    const yogas = `<section class="ksec" id="kyogas"><h2>${Lh("Yogas", "योग")}</h2>${r.yogas.length ? r.yogas.map((y) => `<div class="kyoga"><h3>${Lh(esc(y.en), esc(y.hi))} <small>${ref(y.ref)}</small></h3><p>${Lh(esc(y.ruleEn), esc(y.ruleHi))}</p><p class="muted">${yogaWhy(y)}</p></div>`).join("") : `<p>${Lh("None of the yogas checked here are present.", "यहाँ जाँचे गए योगों में से कोई नहीं बनता।")}</p>`}
      <p class="muted small">${Lh("Checked: the five Mahapurusha yogas, Gajakesari, Amala, Adhi, Sunapha, Anapha, Durudhara, Kemadruma, Veshi, Voshi and Ubhayachari. A yoga’s results depend on the strength of the planets forming it, which this page does not judge.", "जाँचे गए: पाँच महापुरुष योग, गजकेसरी, अमल, अधि, सुनफा, अनफा, दुरधरा, केमद्रुम, वेशि, वोशि और उभयचरी। योग का फल उसे बनानेवाले ग्रहों के बल पर निर्भर है, जिसका आकलन यह पृष्ठ नहीं करता।")}</p></section>`;

    const av = r.avakahada, mg = r.manglik, mgFrom = [mg.lagna && Lh("Lagna", "लग्न"), mg.moon && Lh("Moon", "चन्द्र"), mg.venus && Lh("Venus", "शुक्र")].filter(Boolean);
    const marsFrom = (s) => K.house(s, pl.Ma.sign);
    const match = `<section class="ksec" id="kmatch"><h2>${Lh("For matching", "मिलान के लिए")}</h2><div class="facts">
      ${fact(Lh("Varna", "वर्ण"), nm(C.VARNA[av.varna]))}${fact(Lh("Vashya", "वश्य"), nm(C.VASHYA[av.vashya]))}
      ${fact(Lh("Yoni", "योनि"), C.yoniName(av.yoni))}${fact(Lh("Gana", "गण"), nm(C.GANA[av.gana]))}
      ${fact(Lh("Nadi", "नाड़ी"), nm(C.NADI[av.nadi]))}${fact(Lh("Rashi lord", "राशि स्वामी"), pName(K.LORD[mo.sign]))}</div>
      <h3>${Lh("Mangal dosha", "मंगल दोष")}</h3>
      <p>${Lh(`Mars is in the ${ordEn(pl.Ma.house)} house from the Lagna, the ${ordEn(marsFrom(mo.sign))} from the Moon and the ${ordEn(marsFrom(pl.Ve.sign))} from Venus.`, `मंगल लग्न से ${ho(pl.Ma.house)}, चन्द्र से ${ho(marsFrom(mo.sign))} और शुक्र से ${ho(marsFrom(pl.Ve.sign))} भाव में है।`)}
      ${mgFrom.length ? Lh("The rule (Mars in the 1st, 2nd, 4th, 7th, 8th or 12th) is met from: ", "नियम (मंगल १, २, ४, ७, ८ या १२वें भाव में) इनसे लागू होता है: ") + mgFrom.join(", ") + Lh(".", "।") : Lh("The rule (Mars in the 1st, 2nd, 4th, 7th, 8th or 12th) is not met from any of them.", "नियम (मंगल १, २, ४, ७, ८ या १२वें भाव में) इनमें से किसी से लागू नहीं होता।")}</p>
      <p><a href="/kundli/match/#p=${C.b64(JSON.stringify(C.slim(d)))}">${Lh("Match this kundli with another (guna milan)", "इस कुण्डली को दूसरी से मिलाएँ (गुण मिलान)")}</a></p>
      <p class="muted small">${Lh("The Mangal dosha rule used here (Mars in the 1st, 2nd, 4th, 7th, 8th or 12th from the Lagna, the Moon or Venus) comes from later marriage-matching practice, not from BPHS, and families apply different exceptions; BPHS 80.47 counts it from the Lagna only, in the 1st, 4th, 7th, 8th and 12th. Varna to Nadi are the attributes of the birth star used in Ashtakoota matching.", "यहाँ प्रयुक्त मंगल दोष का नियम (मंगल लग्न, चन्द्र या शुक्र से १, २, ४, ७, ८ या १२वें भाव में) बाद की विवाह-मिलान परम्परा से है, बृ.पा.हो. से नहीं, और परिवार अलग-अलग अपवाद मानते हैं; बृ.पा.हो. ८०.४७ केवल लग्न से १, ४, ७, ८ और १२वें की बात करता है। वर्ण से नाड़ी तक जन्म-नक्षत्र के वे गुण हैं जो अष्टकूट मिलान में लिए जाते हैं।")}</p></section>`;

    const foot = `<p class="muted small kfoot">${Lh(`Calculated in your browser for latitude ${(+d.lat).toFixed(4)}, longitude ${(+d.lon).toFixed(4)}, ${inp.manual ? "UTC offset entered by hand" : "UTC offset from the time zone " + esc(d.tz)}. <a href="/kundli/method/">How this kundli is calculated</a>.`, `आपके ब्राउज़र में गणना, अक्षांश ${devNum((+d.lat).toFixed(4))}, देशान्तर ${devNum((+d.lon).toFixed(4))}। <a href="/kundli/method/">यह कुण्डली कैसे बनती है</a>।`)}</p>`;

    out.innerHTML = head + sectionSummary(r, curMD, curAD, off) + sectionUpaya(r, curMD, curAD, off) + basics + charts + planets + houses + dasha + yogas + sectionAshtakavarga(r).replace('<section class="ksec">', '<section class="ksec" id="kav">')
      + sectionTransits(r, inp) + sectionSaturn(r, inp).replace('<section class="ksec">', '<section class="ksec" id="ksade">') + match + foot;
    out.hidden = false;
    // following Saturn for a hundred years takes a moment, so it is filled in after the rest is on screen
    if (!current.sat) { const c = current; setTimeout(() => {
      if (current !== c) return;
      c.sat = K.saturnTransits(r.planets.Mo.sign, r.utc, Math.min(r.utc + 100 * YEAR, Date.UTC(2100, 11, 31)));
      const el = $("#ksade", out); if (el) el.outerHTML = sectionSaturn(r, inp).replace('<section class="ksec">', '<section class="ksec" id="ksade">');
      const sum = $("[data-ksat-sum]", out); if (sum) sum.innerHTML = satSummary(r, off);
      const up = $("[data-kupaya-sat]", out); if (up) up.innerHTML = satUpaya(r, off);
    }, 30); }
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
      currentId = opts.id || null;
      transitDay = null;
      render();
      if (opts.scroll !== false) out.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) { toast(C.errText(e)); }
  }
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    let d; try { d = form.read(); } catch (er) { toast(C.errText(er)); return; }
    make(d, { id: currentId && current && current.data.name === d.name ? currentId : null });
  });
  f.addEventListener("reset", () => { setTimeout(() => { out.hidden = true; out.innerHTML = ""; current = null; currentId = null; history.replaceState(null, "", location.pathname); }, 0); });

  out.addEventListener("click", (e) => {
    const st = e.target.closest("[data-kstyle]");
    if (st) { style = st.dataset.kstyle; C.setStyle(style); render(); return; }
    if (e.target.closest("[data-kprint]")) { window.print(); return; }
    if (e.target.closest("[data-kttoday]")) { transitDay = null; rerenderKeep("#ktransit"); return; }
    if (e.target.closest("[data-kshare]")) {
      const link = location.origin + location.pathname + "#k=" + C.b64(JSON.stringify(C.slim(current.data)));
      MS.copyText(link).then((ok) => toast(ok ? MS.T("Link copied. The birth details are in the link itself.", "लिंक कॉपी हुआ। जन्म विवरण लिंक में ही है।") : link));
      return;
    }
    const toc = e.target.closest(".ktoc a");
    if (toc) { e.preventDefault(); const t = $(toc.getAttribute("href"), out); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (e.target.closest("[data-ksave]")) save();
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
    savedBox.innerHTML = items.length ? `<h2 class="sec-title">${Lh("Saved kundlis", "सहेजी गई कुण्डलियाँ")}</h2><ul class="ksaved">${items.map((k) => `<li><button type="button" class="kload" data-kload="${esc(k.id)}"><b>${esc(k.data.name || MS.T("Unnamed", "बिना नाम"))}</b><span>${esc(k.data.date)} ${esc(k.data.time.slice(0, 5))}${k.data.place ? " · " + esc(k.data.place.split(",")[0]) : ""}</span></button><button type="button" class="linkbtn" data-kdel="${esc(k.id)}">${Lh("Delete", "हटाएँ")}</button></li>`).join("")}</ul><p class="muted small">${note}${items.length > 1 ? " " + Lh(`<a href="/kundli/match/">Match two of them</a>.`, `<a href="/kundli/match/">दो कुण्डलियाँ मिलाएँ</a>।`) : ""}</p>` : "";
  }
  async function save() {
    if (!current) return;
    let id; try { id = await C.saveKundli(current.data, currentId); } catch (e) { return; }
    currentId = id; render(); renderSaved();
    toast(C.user() ? MS.T("Saved to your account", "खाते में सहेजा गया") : MS.T("Saved in this browser", "इस ब्राउज़र में सहेजा गया"));
  }
  savedBox.addEventListener("click", async (e) => {
    const l = e.target.closest("[data-kload]");
    if (l) { const k = C.visible().find((x) => x.id === l.dataset.kload); if (k) { form.fill(k.data); make(k.data, { id: k.id }); history.replaceState(null, "", "#id=" + k.id); } return; }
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
    if (h.startsWith("#k=")) { try { const d = JSON.parse(C.unb64(h.slice(3))); form.fill(d); make(d, { scroll: false }); } catch (e) { toast(MS.T("This link is damaged.", "यह लिंक ठीक नहीं है।")); } }
    else if (h.startsWith("#id=")) { const k = store.json("kundlis", []).find((x) => x.id === h.slice(4)); if (k) { form.fill(k.data); make(k.data, { id: k.id, scroll: false }); } }
  }
  fromHash();
  window.addEventListener("hashchange", fromHash);
  // print every mahadasha with its antardashas, and the Sade Sati list
  window.addEventListener("beforeprint", () => $$("#kout .kdasha > details, #kout details.ksat").forEach((x) => { x.dataset.was = x.open ? "1" : "0"; x.open = true; }));
  window.addEventListener("afterprint", () => $$("#kout details[data-was]").forEach((x) => { x.open = x.dataset.was === "1"; }));
})();
