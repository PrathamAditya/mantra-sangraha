/* The Hindu calendar ("Hindi calendar"): /calendar/ (this year), /calendar/<year>/ and /calendar/<year>/<month>/ for last year, this year
   and next year, rendered at build time for New Delhi (the canonical place) by assets/calendar.js (CalData + CalView), which repaints
   them in the browser for the visitor's own place. The month data for the three years is worked out once a month and kept in
   .cache/calendar/<v>.json, v = hash of the engine files, assets/calendar.js, this file and the build month (as pages/reminders.mjs does). */
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export default function (H) {
  const { page, L, esc, crumbs, devNum, fs, path, ASSETS, ROOT, INDEX } = H;
  const ctx = globalThis;
  // the engine and calendar.js in this Node context (as pages/reminders.mjs does; another module that loaded them is reused)
  for (const [g, f] of [["Astronomy", "vendor/astronomy.min.js"], ["Kundli", "kundli.js"], ["Panchang", "panchang.js"], ["CalView", "calendar.js"]])
    if (!ctx[g]) vm.runInThisContext(fs.readFileSync(path.join(ASSETS, f), "utf8"), { filename: f });
  const P = ctx.Panchang, CD = ctx.CalData, CV = ctx.CalView;
  if (!P || !P.solarMonths || !CD || !CV) return;

  /* ---------- data: New Delhi, 36 months, cached for the month ---------- */
  const t0 = performance.now(), now = new Date(), Y = now.getUTCFullYear(), YEARS = [Y - 1, Y, Y + 1];
  const hash = crypto.createHash("sha256");
  for (const f of ["vendor/astronomy.min.js", "kundli.js", "panchang.js", "calendar.js"]) hash.update(fs.readFileSync(path.join(ASSETS, f)));
  hash.update(fs.readFileSync(fileURLToPath(import.meta.url))); hash.update(now.toISOString().slice(0, 7));
  const v = hash.digest("hex").slice(0, 12), CACHE = path.join(ROOT, ".cache", "calendar"), file = path.join(CACHE, v + ".json");
  let DATA, cached = fs.existsSync(file);
  if (cached) { try { DATA = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { cached = false; } }
  if (!cached) {
    DATA = { v, names: CD.names(P), months: {} };
    for (const y of YEARS) for (let m = 1; m <= 12; m++) DATA.months[`${y}-${m}`] = CD.month(P, "delhi", y, m);
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(DATA));
    for (const f of fs.readdirSync(CACHE)) if (f !== v + ".json" && /^[0-9a-f]{12}\.json$/.test(f)) fs.rmSync(path.join(CACHE, f), { force: true });
  }
  const N = DATA.names, MD = (y, m) => DATA.months[`${y}-${m}`];
  const { MON, WDS, url } = CV, pad = (n) => String(n).padStart(2, "0");
  const scripts = ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/calendar.js"];

  /* ---------- shared pieces ---------- */
  const MODE_BTN = [["purnimanta", "Purnimanta", "पूर्णिमान्त"], ["amanta", "Amanta", "अमान्त"], ["tamil", "Tamil", "तमिल"], ["malayalam", "Malayalam", "मलयालम"], ["bengali", "Bengali", "बांग्ला"], ["odia", "Odia", "ओड़िया"]];
  // the reckoning sits behind one line that names the one in use
  const modes = `<details class="cl-opt"><summary>${L("Months:", "मास:")} <b data-cl-cur>${L("Purnimanta", "पूर्णिमान्त")}</b></summary><div class="cl-modes" role="group" aria-label="Reckoning"><span class="cl-ml">${L("Lunar months", "चान्द्र मास")}</span><span class="seg cl-seg">${MODE_BTN.slice(0, 2).map(([k, en, hi]) => `<button type="button" data-cl-mode="${k}" aria-pressed="${k === "purnimanta"}">${L(en, hi)}</button>`).join("")}</span>`
    + `<span class="cl-ml">${L("Solar calendar", "सौर पंचांग")}</span><span class="seg cl-seg">${MODE_BTN.slice(2).map(([k, en, hi]) => `<button type="button" data-cl-mode="${k}" aria-pressed="false">${L(en, hi)}</button>`).join("")}</span></div></details>`;
  const placeNote = `<p class="cl-place noprint" data-cl-place hidden></p>`;
  const whereL = `<span data-cl-where>${L("Dates and sunrise for New Delhi, in Indian Standard Time.", "तिथियाँ और सूर्योदय नई दिल्ली के, भारतीय मानक समय में।")}</span>`;
  const printBtn = (en, hi) => `<button type="button" class="btn ghost" data-cl-print>${L(en, hi)}</button>`;
  const legend = `<p class="cl-legend"><span><span class="cl-moon full"></span> ${L("Purnima", "पूर्णिमा")}</span> <span><span class="cl-moon new"></span> ${L("Amavasya", "अमावस्या")}</span>`
    + ` <span class="cl-e-f">${L("Festival", "पर्व")}</span> <span class="cl-e-a">${L("Vrat", "व्रत")}</span> <span class="cl-e-e">${L("Ekadashi", "एकादशी")}</span> <span class="cl-e-s">${L("Sankranti", "संक्रान्ति")}</span></p>`;
  const monthTitle = (y, m) => ({ en: `Hindu Calendar ${MON[m - 1][0]} ${y}`, hi: `हिन्दू कैलेंडर ${MON[m - 1][1]} ${devNum(y)}` });
  const yearTitle = (y) => ({ en: `Hindu Calendar ${y}`, hi: `हिन्दू कैलेंडर ${devNum(y)}` });
  const fmtShort = (y, m, d) => `${d} ${MON[m - 1][0].slice(0, 3)}`;
  const topFest = (D, n) => { const o = []; for (const x of D.days) for (const e of x.ev) if ((e.k === "f" || e.k === "a") && e.sp !== "end" && o.length < n) o.push(`${e.en} (${fmtShort(D.y, D.m, x.d)})`); return o; };
  const masaPlain = (c) => (c < 0 ? "" : (c >= 12 ? "Adhika " : "") + N.masa[c % 12][0]);
  const spansPlain = (D) => [...new Set(D.days.map((x) => x.mp))].filter((c) => c >= 0).map(masaPlain).join(" to ");

  /* ---------- the method and sources ---------- */
  const li = (en, hi) => `<li>${L(en, hi)}</li>`;
  const method = `<section class="cl-how" id="method">
<h2 class="sec-title">${L("How this calendar is made", "यह कैलेंडर कैसे बना है")}</h2>
<div class="cl-how-grid"><div>
<h3>${L("Purnimanta and amanta", "पूर्णिमान्त और अमान्त")}</h3>
<p>${L("In north India a lunar month runs from the day after a full moon to the next full moon (purnimanta), so its dark half comes first. In south and west India it runs from new moon to new moon (amanta); the bright halves have the same name in both, and the dark halves are named one month apart.",
  "उत्तर भारत में चान्द्र मास पूर्णिमा के अगले दिन से अगली पूर्णिमा तक चलता है (पूर्णिमान्त), इसलिए उसका कृष्ण पक्ष पहले आता है। दक्षिण और पश्चिम भारत में मास अमावस्या से अमावस्या तक चलता है (अमान्त); शुक्ल पक्ष का नाम दोनों में एक ही रहता है और कृष्ण पक्ष का नाम एक मास आगे-पीछे होता है।")}</p>
<ul>
${li("A month is named by the sign the Sun is in at the new moon that begins it; a month in which the Sun enters no new sign is the adhika (extra) month and is shown as such. Each day carries the tithi current at its sunrise. The method, with sources, is on the panchang page.", "मास का नाम उस राशि से है जिसमें उसे आरम्भ करने वाली अमावस्या के समय सूर्य हो; जिस मास में सूर्य किसी नई राशि में प्रवेश न करे, वह अधिक मास है और वैसा ही दिखाया गया है। हर दिन के साथ उसके सूर्योदय की तिथि है। विधि, स्रोतों सहित, पंचांग पृष्ठ पर है।")}
${li("Vikram Samvat changes at Chaitra Shukla Pratipada and Shaka Samvat is Vikram less 135, as on the panchang page.", "विक्रम संवत् चैत्र शुक्ल प्रतिपदा को बदलता है और शक संवत् विक्रम से १३५ कम है, जैसा पंचांग पृष्ठ पर है।")}
${li("Festivals and vrats follow the rules given on the festivals and vrat pages, each checked against Drik Panchang for 2026 and 2027.", "पर्व और व्रत पर्व और व्रत पृष्ठों पर दिए नियमों से हैं, हर एक २०२६ और २०२७ के दृक् पंचांग से मिलाया गया है।")}
</ul>
<p><a href="/panchang/#method">${L("How the panchang is worked out", "पंचांग कैसे निकाला जाता है")}</a> · <a href="/festivals/">${L("Festivals", "पर्व")}</a> · <a href="/vrat/">${L("Vrat", "व्रत")}</a></p>
</div><div>
<h3>${L("The solar calendars", "सौर पंचांग")}</h3>
<p>${L("Tamil Nadu, Kerala, Bengal and Odisha count the civil year in solar months: a month begins when the sidereal Sun enters a sign (a sankranti). Each region has its own rule for which day is the first of the month. Sewell and Dikshit, The Indian Calendar (1896), article 28, gives them:",
  "तमिलनाडु, केरल, बंगाल और ओड़िशा में नागरिक वर्ष सौर मासों से गिना जाता है: मास तब आरम्भ होता है जब निरयण सूर्य किसी राशि में प्रवेश करता है (संक्रान्ति)। मास का पहला दिन कौन-सा हो, इसका हर क्षेत्र का अपना नियम है। सीवेल और दीक्षित, द इण्डियन कैलेण्डर (१८९६), अनुच्छेद २८ में ये नियम हैं:")}</p>
<ul>
${li("Tamil: a sankranti between sunrise and sunset begins the month that day; after sunset, the next day.", "तमिल: सूर्योदय और सूर्यास्त के बीच की संक्रान्ति से मास उसी दिन आरम्भ होता है; सूर्यास्त के बाद हो तो अगले दिन।")}
${li("Malayalam: the daytime is divided into five parts; a sankranti in the first three begins the month that day, otherwise the next day. The Kollam year begins with Chingam.", "मलयालम: दिन को पाँच भागों में बाँटा जाता है; पहले तीन भागों में संक्रान्ति हो तो मास उसी दिन आरम्भ होता है, नहीं तो अगले दिन। कोल्लम वर्ष चिङ्ङम् से आरम्भ होता है।")}
${li("Bengali: a sankranti between sunrise and midnight begins the month the next day; after midnight, the day after that. The Bengali year (Bangabda) begins with Boishakh.", "बांग्ला: सूर्योदय और मध्यरात्रि के बीच की संक्रान्ति से मास अगले दिन आरम्भ होता है; मध्यरात्रि के बाद हो तो उसके अगले दिन। बांग्ला वर्ष (बंगाब्द) बैशाख से आरम्भ होता है।")}
${li("Odia: the month begins on the day of the sankranti. The Vilayati year begins with Aswina; the Odia new year (Pana Sankranti) is the day Baisakha begins.", "ओड़िया: मास संक्रान्ति के दिन ही आरम्भ होता है। विलायती वर्ष आश्विन से आरम्भ होता है; ओड़िया नववर्ष (पणा संक्रान्ति) बैशाख के आरम्भ का दिन है।")}
</ul>
<p class="small muted">${L("Month names as in Sewell and Dikshit (article 23) and as Tamil, Malayalam, Bengali and Odia almanacs print them. Checked against Drik Panchang for 2026 and 2027: the first day of every Tamil month (Chennai), of every Malayalam month of 2026 and of Chingam and Vrischikam 2027 (Thiruvananthapuram), of five Bengali months (Kolkata) and the Odia new year (Bhubaneswar). Regional dates are worked out for the place shown, with its own sunrise and sunset.",
  "मासों के नाम सीवेल और दीक्षित (अनुच्छेद २३) के अनुसार और जैसे तमिल, मलयालम, बांग्ला और ओड़िया पंचांग छापते हैं। २०२६ और २०२७ के दृक् पंचांग से मिलाया गया: हर तमिल मास का पहला दिन (चेन्नई), २०२६ के हर मलयालम मास का और २०२७ के चिङ्ङम् व वृश्चिकम् का (तिरुवनन्तपुरम), पाँच बांग्ला मासों का (कोलकाता) और ओड़िया नववर्ष (भुवनेश्वर)। क्षेत्रीय तिथियाँ दिखाए गए स्थान के अपने सूर्योदय और सूर्यास्त से निकाली जाती हैं।")}</p>
</div></div>
<p class="note cl-note">${L("This page is published for New Delhi. When this site knows your place (chosen on the panchang page, or guessed from your time zone), the calendar is worked out again for it in your browser and says so at the top. A tithi that begins or ends close to sunrise can put an observance a day earlier or later in another place or almanac.",
  "यह पृष्ठ नई दिल्ली के लिए प्रकाशित है। जब यह साइट आपका स्थान जानती है (पंचांग पृष्ठ पर चुना हुआ, या आपके समय-क्षेत्र से अनुमानित), तो कैलेंडर आपके ब्राउज़र में उस स्थान के लिए फिर से निकाला जाता है और ऊपर यह लिखा आता है। सूर्योदय के आसपास आरम्भ या समाप्त होने वाली तिथि से कोई व्रत-पर्व दूसरे स्थान या पंचांग में एक दिन आगे-पीछे हो सकता है।")}</p>
</section>`;

  /* ---------- a month page ---------- */
  const neighbours = (y, m) => { const p = new Date(Date.UTC(y, m - 2, 1)), n = new Date(Date.UTC(y, m, 1)); return [[p.getUTCFullYear(), p.getUTCMonth() + 1], [n.getUTCFullYear(), n.getUTCMonth() + 1]]; };
  const have = (y, m) => !!MD(y, m);
  const monthLink = (y, m, cls) => `<a class="${cls}" href="${url.month(y, m)}">${L(`${MON[m - 1][0]} ${y}`, `${MON[m - 1][1]} ${y}`)}</a>`;
  function monthPage(y, m) {
    const D = MD(y, m), [[py, pm], [ny, nm]] = neighbours(y, m), t = monthTitle(y, m), fest = topFest(D, 6);
    const desc = `Hindu calendar for ${MON[m - 1][0]} ${y} with the tithi of every day, Purnima, Amavasya, Ekadashi and festivals${fest.length ? ": " + fest.join(", ") : ""}. ${spansPlain(D)}, Vikram Samvat ${D.sv[0]}${D.sv[1] !== D.sv[0] ? "–" + D.sv[1] : ""}. Sunrise and sunset for New Delhi, or your own city. ${t.hi}: हर दिन की तिथि, एकादशी, पूर्णिमा, अमावस्या और व्रत-त्योहार।`;
    const pager = `<nav class="cl-pager noprint" aria-label="Months">${have(py, pm) ? monthLink(py, pm, "cl-prev") : "<span></span>"}<a href="${url.year(y)}">${L(`All of ${y}`, `पूरा ${y}`)}</a>${have(ny, nm) ? monthLink(ny, nm, "cl-next") : "<span></span>"}</nav>`;
    page({
      path: url.month(y, m), title: t, desc, active: "/panchang/", bodyClass: "cl-page cl-page-month", scripts,
      body: `<div class="wrap cl" data-cl="month" data-y="${y}" data-m="${m}" data-mode="purnimanta">
${crumbs([["/calendar/", { en: "Hindu calendar", hi: "हिन्दू कैलेंडर" }], [url.year(y), { en: String(y), hi: devNum(y) }], [null, { en: MON[m - 1][0], hi: MON[m - 1][1] }]])}
<header class="page-head"><h1>${L(esc(t.en), esc(t.hi))}</h1><p>${L(`The Hindu calendar for ${MON[m - 1][0]} ${y}: the tithi of every day, the Hindu months, Ekadashi, Purnima, Amavasya and every festival and vrat, with sunrise and sunset. Choose purnimanta or amanta months, or the Tamil, Malayalam, Bengali or Odia solar calendar.`,
  `${MON[m - 1][1]} ${y} का हिन्दू कैलेंडर: हर दिन की तिथि, हिन्दू मास, एकादशी, पूर्णिमा, अमावस्या और हर व्रत-पर्व, सूर्योदय और सूर्यास्त सहित। पूर्णिमान्त या अमान्त मास चुनें, या तमिल, मलयालम, बांग्ला अथवा ओड़िया सौर पंचांग।`)}</p></header>
<div class="cl-bar noprint">${modes}<div class="cl-tools">${printBtn("Print this month", "यह महीना छापें")}</div></div>
${placeNote}
<section class="cl-month cl-sheet">
<div class="cl-mhead"><h2>${L(`${MON[m - 1][0]} ${y}`, `${MON[m - 1][1]} ${y}`)}</h2>
<p class="cl-spans" data-cl-spans>${CV.spansHead(D, N)}</p>
<p class="cl-sv">${CV.samvatL(D)}</p><p class="cl-where small muted">${whereL}</p></div>
<div class="cl-gridwrap" data-cl-grid>${CV.monthGrid(D, N)}</div>
${legend}
<section class="cl-msec"><h2 class="sec-title">${L(`Festivals and vrats in ${MON[m - 1][0]} ${y}`, `${MON[m - 1][1]} ${y} के व्रत और पर्व`)}</h2><div data-cl-mlist>${CV.monthList(D)}</div></section>
</section>
${pager}
${method}
</div>`
    });
  }

  /* ---------- a year page (also /calendar/ for this year) ---------- */
  function yearList(y) {
    // grouped by the purnimanta month, as assets/calendar.js regroups it for the other reckonings
    let html = "", cur = null;
    for (let m = 1; m <= 12; m++) {
      const D = MD(y, m);
      for (const x of D.days) for (const e of x.ev) {
        if (!CV.yearFilter(e)) continue;
        if (x.mp !== cur) { cur = x.mp; html += `<li class="cl-gh"><h3>${CV.masaL(x.mp, N)}</h3></li>`; }
        html += CV.listItems({ y, m, days: [{ ...x, ev: [e] }] });
      }
    }
    return html;
  }
  function yearPage(y, at) {
    const Ds = Array.from({ length: 12 }, (_, i) => MD(y, i + 1)), t = yearTitle(y);
    const sv = [Ds[0].sv[0], Ds[11].sv[1], Ds[0].sv[2], Ds[11].sv[3]];
    const svL = L(`Vikram Samvat ${sv[0]}–${sv[1]} · Shaka ${sv[2]}–${sv[3]}`, `विक्रम संवत् ${sv[0]}–${sv[1]} · शक ${sv[2]}–${sv[3]}`);
    const yrs = `<p class="cl-years noprint"><a class="btn primary" data-cl-now href="/calendar/" hidden></a><span>${YEARS.map((z) => (z === y ? `<b>${L(z, z)}</b>` : `<a href="${url.year(z)}">${L(z, z)}</a>`)).join(" · ")}</span></p>`;
    const isIndex = at === "/calendar/";
    const desc = isIndex
      ? `The Hindu calendar: every festival and vrat month by month, the year by Hindu month (purnimanta and amanta), and Tamil, Malayalam, Bengali and Odia dates. For New Delhi, or your own city. ${t.hi}: पूरे वर्ष के व्रत-त्योहार, हिन्दू मास, तिथियाँ और क्षेत्रीय पंचांग।`
      : `Hindu calendar ${y} (Hindi calendar) with every festival and vrat month by month, the year by Hindu month (purnimanta and amanta), and Tamil, Malayalam, Bengali and Odia dates. Vikram Samvat ${sv[0]}–${sv[1]}, Shaka ${sv[2]}–${sv[3]}. For New Delhi, or your own city. ${t.hi}: पूरे वर्ष के व्रत-त्योहार, हिन्दू मास, तिथियाँ और क्षेत्रीय पंचांग।`;
    const months = Ds.map((D, i) => `<div class="cl-minibox" data-cl-mini="${i + 1}">${CV.miniMonth(D, N)}</div>`).join("");
    page({
      path: at, title: isIndex ? { en: "Hindu Calendar", hi: "हिन्दू कैलेंडर" } : t, desc, active: "/panchang/", bodyClass: "cl-page cl-page-year", scripts,
      body: `<div class="wrap cl" data-cl="year" data-y="${y}" data-mode="purnimanta" data-view="glance">
${crumbs(isIndex ? [[null, { en: "Hindu calendar", hi: "हिन्दू कैलेंडर" }]] : [["/calendar/", { en: "Hindu calendar", hi: "हिन्दू कैलेंडर" }], [null, { en: String(y), hi: devNum(y) }]])}
<header class="page-head"><h1>${L(esc(t.en), esc(t.hi))}</h1><p>${L("Every month with its tithis, Purnima and Amavasya, vrats and festivals.", "हर महीना अपनी तिथियों, पूर्णिमा, अमावस्या और व्रत-पर्व सहित।")}</p></header>
${yrs}
<div class="cl-bar noprint"><div class="seg cl-views" role="group" aria-label="View"><button type="button" data-cl-view="glance" aria-pressed="true">${L("Calendar", "कैलेंडर")}</button><button type="button" data-cl-view="lunar" aria-pressed="false">${L("By Hindu month", "हिन्दू मास के क्रम से")}</button></div>${modes}<div class="cl-tools">${printBtn("Print the year", "पूरा वर्ष छापें")}</div></div>
${placeNote}
<section class="cl-year cl-sheet">
<div class="cl-yhead"><h2>${L(y, y)}</h2><p class="cl-sv">${svL}</p><p class="cl-where small muted">${whereL}</p></div>
<div class="cl-glance">${months}</div>
<p class="cl-key cl-glance-key">${L("Small numbers: the tithi at sunrise (Shukla 1 to 14, Krishna 1 to 14), or the day of the chosen solar month. Ring: Purnima; filled: Amavasya. A red dot marks a festival or vrat, a gold dot an Ekadashi. Krishna paksha days are shaded.", "छोटी संख्या: सूर्योदय की तिथि (शुक्ल १ से १४, कृष्ण १ से १४), या चुने गए सौर मास का दिन। घेरा: पूर्णिमा; भरा: अमावस्या। लाल बिन्दु: पर्व या व्रत; सुनहरा बिन्दु: एकादशी। कृष्ण पक्ष के दिन गहरे हैं।")}</p>
<div class="cl-lunar">
<p class="cl-key">${L("Each Hindu month in one table: a row for each paksha, a column for each tithi, and the date on which that tithi holds at sunrise. A tithi that holds at no sunrise is listed on the day it falls in, so that day appears twice.", "हर हिन्दू मास एक तालिका में: हर पक्ष की एक पंक्ति, हर तिथि का एक स्तम्भ, और वह तारीख़ जिस दिन वह तिथि सूर्योदय पर हो। जो तिथि किसी सूर्योदय पर न हो, वह उस दिन लिखी है जिसमें वह पड़ती है, इसलिए वह दिन दो बार आता है।")}</p>
<div class="cl-lp" data-cl-lunar-purnimanta><p class="muted">${L("The Hindu months are worked out in your browser. This needs JavaScript.", "हिन्दू मास आपके ब्राउज़र में निकाले जाते हैं। इसके लिए जावास्क्रिप्ट चाहिए।")}</p></div>
<div class="cl-la" data-cl-lunar-amanta></div>
</div>
</section>
<section class="cl-ysec"><h2 class="sec-title">${L(`Festivals and vrats of ${y}, by Hindu month`, `${y} के व्रत और पर्व, हिन्दू मास के क्रम से`)}</h2>
<p class="small muted">${L("Festivals, vrats on fixed dates, every Ekadashi, Purnima, Amavasya and sankranti. The monthly vrats (Pradosh, Sankashti and others) are on each month's page.", "पर्व, निश्चित तिथि के व्रत, हर एकादशी, पूर्णिमा, अमावस्या और संक्रान्ति। मासिक व्रत (प्रदोष, संकष्टी आदि) हर महीने के पृष्ठ पर हैं।")}</p>
<ul class="cl-list cl-ylist" data-cl-ylist>${yearList(y)}</ul></section>
<nav class="cl-monthlinks noprint" aria-label="Months of ${y}">${Ds.map((D) => `<a href="${url.month(y, D.m)}">${L(MON[D.m - 1][0], MON[D.m - 1][1])}</a>`).join("")}</nav>
${method}
</div>`
    });
  }

  for (const y of YEARS) { yearPage(y, url.year(y)); for (let m = 1; m <= 12; m++) monthPage(y, m); }
  yearPage(Y, "/calendar/");

  INDEX.push(
    { u: "/calendar/", k: "tool", g: "", en: `Hindu calendar ${Y}`, hi: `हिन्दू कैलेंडर ${devNum(Y)}`, x: `hindu calendar hindi calendar ${Y} ${Y + 1} panchang calendar tithi calendar festival calendar vrat calendar hindu calendar month purnimanta amanta vikram samvat हिंदी कैलेंडर हिन्दू कैलेंडर हिन्दू पंचांग कैलेंडर पंचांग कैलेंडर तिथि कैलेंडर त्योहार` },
    { u: url.year(Y + 1), k: "tool", g: "", en: `Hindi calendar ${Y + 1}`, hi: `हिंदी कैलेंडर ${devNum(Y + 1)}`, x: `hindi calendar ${Y + 1} hindu calendar ${Y + 1} festivals ${Y + 1} हिंदी कैलेंडर ${Y + 1} हिन्दू कैलेंडर ${devNum(Y + 1)}` },
    { u: "/calendar/?mode=tamil", k: "tool", g: "", en: "Tamil calendar (solar months)", hi: "तमिल कैलेंडर (सौर मास)", x: "tamil calendar tamil month chithirai thai pongal puthandu tamil panchangam तमिल कैलेंडर" },
    { u: "/calendar/?mode=malayalam", k: "tool", g: "", en: "Malayalam calendar (Kollam era)", hi: "मलयालम कैलेंडर (कोल्लम)", x: "malayalam calendar kollam era kollavarsham chingam medam vishu onam मलयालम कैलेंडर" },
    { u: "/calendar/?mode=bengali", k: "tool", g: "", en: "Bengali calendar (Bangabda)", hi: "बांग्ला कैलेंडर (बंगाब्द)", x: "bengali calendar bangla calendar bangabda boishakh pohela boishakh panjika बांग्ला कैलेंडर बंगाली कैलेंडर" },
    { u: "/calendar/?mode=odia", k: "tool", g: "", en: "Odia calendar", hi: "ओड़िया कैलेंडर", x: "odia calendar oriya calendar pana sankranti odia panji ओड़िया कैलेंडर उड़िया" }
  );
  console.log(`calendar: ${YEARS.length * 13 + 1} pages, data ${cached ? "from .cache" : "worked out"}, ${((performance.now() - t0) / 1000).toFixed(1)} s`);
}
