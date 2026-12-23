/* /vrat/ (index: next vrats, every month, every week, through the year) and /vrat/<id>/ (full guide) from src/vrat.js.
   Dates are filled in the browser by assets/vrat.js; everything else is static. */
export default function (H) {
  const { page, L, Lo, esc, nl, crumbs, csec, itemUrl, itemTitle, itemKind, TEXT, MANTRA, KINDS, GODS, GOD_PROFILES, FESTIVALS, WEEK, translit, INDEX, W, fs, path, ASSETS } = H;
  const VR = W.VRATS || [];
  if (!VR.length) return;
  const BY = Object.fromEntries(VR.map((v) => [v.id, v]));
  const FEST = Object.fromEntries(FESTIVALS.map((f) => [f.id, f]));
  const SEARCH_KIND = "vrat";   // search.json kind (app.js KIND has vrat)
  const MASA = [["Chaitra", "चैत्र"], ["Vaishakha", "वैशाख"], ["Jyeshtha", "ज्येष्ठ"], ["Ashadha", "आषाढ़"], ["Shravana", "श्रावण"], ["Bhadrapada", "भाद्रपद"],
    ["Ashvina", "आश्विन"], ["Kartika", "कार्तिक"], ["Margashirsha", "मार्गशीर्ष"], ["Pausha", "पौष"], ["Magha", "माघ"], ["Phalguna", "फाल्गुन"]];
  const VRAT = { en: "Vrat", hi: "व्रत" };
  const href = (v) => v.href || (v.page ? `/vrat/${v.id}/` : `/vrat/#${v.id}`);
  const color = (v) => (GOD_PROFILES[v.god] || {}).color || "#9d3b10";
  const has = (id) => TEXT[id] || MANTRA[id];
  const P = (o, cls = "") => o ? `<p${cls ? ` class="${cls}"` : ""}>${Lo(o)}</p>` : "";
  const scripts = ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/vrat.js"]
    .concat(fs.existsSync(path.join(ASSETS, "sadhana.js")) ? ["/assets/sadhana.js"] : []);
  const addBtn = (id) => `<button type="button" class="btn vr-add" data-sadhana-add='{"kind":"vrat","id":"${id}"}'></button>`;
  // what to recite: the entry's list, or for a weekday the site's weekday map; only ids that exist
  const reciteIds = (v) => {
    let ids = v.recite || [];
    if (!v.recite && v.calc && v.calc.weekday !== undefined && WEEK[v.calc.weekday]) ids = [...WEEK[v.calc.weekday].texts, ...WEEK[v.calc.weekday].mantras];
    return ids.filter(has);
  };
  const pill = (id) => `<a class="pill" href="${itemUrl(id)}"><small>${Lo(KINDS[itemKind(id)])}</small>${Lo(itemTitle(id))}</a>`;
  const pills = (ids) => ids.length ? `<div class="pills vr-recite">${ids.map(pill).join("")}</div>` : "";
  const miniRecite = (ids) => ids.length ? `<p class="vr-mini"><span class="vr-mini-l">${L("Recite", "पाठ")}</span> ${ids.map((id) => `<a href="${itemUrl(id)}">${Lo(itemTitle(id))}</a>`).join('<span class="vr-dot" aria-hidden="true"> · </span>')}</p>` : "";
  const festLinks = (v) => (v.fest || []).filter((id) => FEST[id]).map((id) => `<a class="pill" href="${H.guideHref(`/festivals/#${id}`)}">${Lo(FEST[id].t)}</a>`).join("");
  const relLinks = (v) => (v.related || []).filter((id) => BY[id]).map((id) => `<a class="pill" href="${href(BY[id])}">${Lo(BY[id].t)}</a>`).join("");
  const srcLink = (url, en = "Read the source", hi = "स्रोत पढ़ें") => url ? ` <a href="${esc(url)}" rel="noopener">${L(en, hi)}</a>` : "";
  const godChip = (v) => v.god !== "universal" && GODS[v.god] && GOD_PROFILES[v.god] ? `<a class="god-tag" href="/gods/${v.god}/" style="--god:${color(v)}">${Lo(GODS[v.god])}</a>` : "";

  /* ---------- pieces shared by the index and the vrat pages ---------- */
  const steps = (v) => v.steps && v.steps.length ? `<ol class="vr-steps">${v.steps.map((s, i) => `<li><span class="vr-sn">${H.Lp(i + 1)}</span><div><h3>${Lo(s.t)}</h3>${P(s.d)}</div></li>`).join("")}</ol>` : "";
  const saBlocks = (v) => (v.sa || []).map((x) => `<div class="vr-sa"><p class="vr-lbl">${Lo(x.t)}</p><p class="sa" lang="sa">${nl(x.sa)}</p><p class="rom">${nl(translit(x.sa, "sa"))}</p>${P(x.m)}<p class="cite">${Lo(x.src)}${srcLink(x.url)}</p></div>`).join("");
  const katha = (v, h = "h3") => v.katha
    ? `<article class="story vr-katha"><${h}>${Lo(v.katha.t)}</${h}>${v.katha.p.map((p) => P(p)).join("")}<p class="cite">${L("Source: ", "स्रोत: ")}${Lo(v.katha.src)}${srcLink(v.katha.url)}</p></article>`
    : v.nokatha ? `<p class="vr-nokatha">${Lo(v.nokatha)}</p>` : "";
  const notes = (v) => v.notes && v.notes.length ? `<ul class="vr-notes">${v.notes.map((n) => `<li>${Lo(n)}</li>`).join("")}</ul>` : "";
  const sources = (v) => v.sources && v.sources.length ? `<ul class="vr-src">${v.sources.map((s) => `<li>${Lo(s)}${srcLink(s.url, "Link", "लिंक")}</li>`).join("")}</ul>` : "";
  const table = (v) => v.table ? `<div class="vr-tablewrap"><table class="vr-table"><caption>${Lo(v.table.t)}</caption><thead><tr>${v.table.head.map((h) => `<th scope="col">${Lo(h)}</th>`).join("")}</tr></thead><tbody>${v.table.rows.map((r) => `<tr>${r.map((c) => `<td>${typeof c === "string" ? L(c, c) : Lo(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "";
  const dates = (v, n, full) => v.calc ? `<div class="vr-dates-box" data-vr-dates="${v.id}" data-n="${n}"${full ? ' data-full="1"' : ""}><p class="small muted vr-wait">${L("Working out the dates for your place…", "आपके स्थान के लिए तिथियाँ निकाली जा रही हैं…")}</p></div>` : "";
  const placeBar = (today = true) => `<div class="vr-bar"><label>${L("Dates for", "तिथियाँ किस स्थान के लिए")} <select data-vr-place aria-label="Place"></select></label>${today ? `<p class="vr-today" data-vr-today></p>` : ""}</div>`;

  /* ---------- page data for assets/vrat.js ---------- */
  const ek = BY.ekadashi && BY.ekadashi.names || [];
  const data = { vrat: {
    list: VR.filter((v) => v.calc).map((v) => ({ id: v.id, en: v.t.en, hi: v.t.hi, group: v.group, calc: v.calc, href: href(v), color: color(v), hidden: !!v.hidden })),
    ekadashi: ek.map((e) => ({ id: e.id, masa: e.masa === undefined ? null : e.masa, p: e.p, adhika: !!e.adhika, en: e.t.en, hi: e.t.hi })),
    fest: Object.fromEntries(VR.flatMap((v) => (v.calc && v.calc.fest) || []).filter((id) => FEST[id]).map((id) => [id, { en: FEST[id].t.en, hi: FEST[id].t.hi }]))
  } };

  /* ---------- the index ---------- */
  const group = (g) => VR.filter((v) => v.group === g && !v.hidden);
  const more = (v) => {
    if (v.page) return "";
    const body = [v.about ? v.about.map((a) => P(a)).join("") : "", P(v.who), steps(v), saBlocks(v), v.food ? `<p><b>${L("Food: ", "भोजन: ")}</b>${Lo(v.food)}</p>` : "", v.parana ? `<p><b>${L("Breaking the fast: ", "पारण: ")}</b>${Lo(v.parana)}</p>` : "",
      table(v), katha(v, "h4"), notes(v), v.sources && v.sources.length ? `<h4 class="vr-h4">${L("Sources", "स्रोत")}</h4>${sources(v)}` : ""].join("");
    return body ? `<details class="vr-more"><summary>${v.katha ? L("How it is kept, and the katha", "विधि और कथा") : L("How it is kept", "विधि")}</summary><div class="vr-more-in">${body}</div></details>` : "";
  };
  const card = (v, n = 3) => `<article class="vr-card" id="${v.id}" style="--god:${color(v)}">
  <div class="vr-card-head"><h3>${v.page ? `<a href="${href(v)}">${Lo(v.t)}</a>` : v.href ? `<a href="${v.href}">${Lo(v.t)}</a>` : Lo(v.t)}</h3>${godChip(v)}</div>
  ${P(v.short, "vr-short")}${P(v.when, "vr-rule")}
  ${dates(v, n)}${v.alt && BY[v.alt.id] ? `<p class="vr-alt-l">${Lo(v.alt.t)}</p>${dates(BY[v.alt.id], n)}` : ""}
  ${miniRecite(reciteIds(v).slice(0, 3))}
  <div class="vr-card-foot">${v.page ? `<a class="linkbtn" href="${href(v)}">${v.katha ? L("Full guide and katha", "पूरी विधि और कथा") : L("Full guide", "पूरी विधि")} →</a>` : v.href ? `<a class="linkbtn" href="${v.href}">${L("The puja and the katha", "पूजा और कथा")} →</a>` : ""}${festLinks(v) || relLinks(v) || v.id === "amavasya" ? `<span class="pills static">${festLinks(v)}${relLinks(v)}${v.id === "amavasya" ? `<a class="pill" href="/sanskar/shraddha/">${L("Find the annual shraddha and Pitru Paksha day", "वार्षिक श्राद्ध और पितृपक्ष का दिन निकालें")}</a>` : ""}</span>` : ""}${addBtn(v.id)}</div>
  ${more(v)}
</article>`;
  const weekRow = (v) => `<article class="vr-day" id="${v.id}" style="--god:${color(v)}">
  <div class="vr-day-head"><h3>${Lo(v.t)}</h3>${godChip(v)}</div>
  ${P(v.short, "vr-short")}${dates(v, 1)}
  ${miniRecite(reciteIds(v).slice(0, 3))}
  <div class="vr-card-foot">${relLinks(v) || festLinks(v) || v.id === "amavasya" ? `<span class="pills static">${festLinks(v)}${relLinks(v)}${v.id === "amavasya" ? `<a class="pill" href="/sanskar/shraddha/">${L("Find the annual shraddha and Pitru Paksha day", "वार्षिक श्राद्ध और पितृपक्ष का दिन निकालें")}</a>` : ""}</span>` : ""}${addBtn(v.id)}</div>
  ${more(v)}
</article>`;

  page({ path: "/vrat/", title: { en: "Vrat: fasts and their dates", hi: "व्रत और उपवास" }, active: "/vrat/", scripts, data,
    desc: "When the next Ekadashi, Pradosh, Sankashti, Purnima and other Hindu vrats fall for your place, how each is kept, what to recite, and the katha with its source.",
    body: `
<div class="wrap vr-wrap">${crumbs([[null, VRAT]])}
<header class="page-head"><h1>${L("Vrat and upavas", "व्रत और उपवास")}</h1><p>${L("The fasts a practising Hindu keeps through the month, the week and the year: when each falls for your place, how it is kept, what to recite, and its katha. Every rule and story names the text it comes from, or is marked as popular practice.", "महीने, सप्ताह और वर्ष के वे व्रत जो हिन्दू परिवारों में रखे जाते हैं: आपके स्थान पर हर व्रत कब है, कैसे रखा जाता है, क्या पढ़ें, और उसकी कथा। हर नियम और कथा के साथ उसका ग्रन्थ दिया है, या उसे लोक-प्रचलित परम्परा बताया गया है।")}</p></header>
${placeBar()}
<section class="vr-nextsec" id="next" aria-labelledby="vr-next-h"><h2 class="sec-title" id="vr-next-h">${L("Next vrats", "आनेवाले व्रत")}</h2>
<div data-vr-next><p class="small muted vr-wait">${L("Working out the dates for your place…", "आपके स्थान के लिए तिथियाँ निकाली जा रही हैं…")}</p></div>
<noscript><p class="small muted">${L("Dates are worked out in your browser and need JavaScript.", "तिथियाँ आपके ब्राउज़र में निकाली जाती हैं, इसके लिए जावास्क्रिप्ट चाहिए।")}</p></noscript></section>
<nav class="vr-toc" aria-label="${esc("On this page")}"><a href="#monthly">${L("Every month", "हर महीने")}</a><a href="#weekly">${L("Every week", "हर सप्ताह")}</a><a href="#annual">${L("Through the year", "वर्ष भर")}</a><a href="#keeping">${L("Keeping a vrat", "व्रत कैसे रखें")}</a></nav>
<section id="monthly">${csec("Every month", "हर महीने", "मासिकव्रतानि")}<div class="vr-cards">${group("monthly").map((v) => card(v)).join("")}</div></section>
<section id="weekly">${csec("Every week", "हर सप्ताह", "वारव्रतानि")}<p class="vr-intro">${L("Each day of the week belongs to a deity (the same map as on the home page). The weekly vrats are mostly popular practice; the Monday vrat is the one with a Puranic katha.", "सप्ताह का हर दिन किसी देवता का है (वही क्रम जो मुख्य पृष्ठ पर है)। साप्ताहिक व्रत अधिकतर लोक-प्रचलित हैं; पौराणिक कथा केवल सोमवार व्रत की है।")}</p><div class="vr-week">${group("weekly").map(weekRow).join("")}</div></section>
<section id="annual">${csec("Through the year", "वर्ष भर", "वार्षिकव्रतानि")}<p class="vr-intro">${L("The great annual vrats. Where a festival has an entry in the festival calendar, the date shown here is the same.", "वर्ष के बड़े व्रत। जिन पर्वों की प्रविष्टि पर्व कैलेंडर में है, उनकी तिथि यहाँ भी वही है।")}</p><div class="vr-cards">${group("annual").map((v) => card(v, 1)).join("")}</div></section>
<section id="keeping">${csec("Keeping a vrat", "व्रत कैसे रखें", "व्रतविधिः")}
<div class="vr-keep">
<div><h3>${L("Sankalp", "संकल्प")}</h3><p>${L("A vrat begins with a sankalp: in the morning, after bathing, hold water in the right palm and state the day, your name and the vrat you are keeping, then let the water fall. The Padma Purana has the vow taken at dawn (Uttara Khanda 38.23).", "व्रत संकल्प से आरम्भ होता है: सुबह स्नान के बाद दाहिनी हथेली में जल लेकर दिन, अपना नाम और व्रत का नाम बोलें, फिर जल छोड़ दें। पद्म पुराण प्रातःकाल संकल्प कहता है (उत्तर खण्ड ३८.२३)।")}</p></div>
<div><h3>${L("Kinds of fast", "उपवास के प्रकार")}</h3><p>${L("A full fast (upavasa, nirahara); one meal at night (nakta); a single meal by day (ekabhakta); or fruit and milk (phalahar). The texts give the lighter forms a share of the merit (Padma Purana, Uttara Khanda 38.45; Devi Bhagavata 3.26.25–27).", "पूरा उपवास (निराहार); रात में एक भोजन (नक्त); दिन में एक भोजन (एकभक्त); या फल-दूध (फलाहार)। ग्रन्थ हल्के रूपों को भी पुण्य का भाग देते हैं (पद्म पुराण, उत्तर खण्ड ३८.४५; देवी भागवत ३.२६.२५–२७)।")}</p></div>
<div><h3>${L("Parana", "पारण")}</h3><p>${L("Breaking the fast at the right time is part of the vrat: Ekadashi on Dvadashi morning, Pradosh after the evening puja, Sankashti and Karva Chauth after moonrise. Each vrat’s section gives its rule.", "सही समय पर व्रत खोलना भी व्रत का अंग है: एकादशी का द्वादशी की सुबह, प्रदोष का सायं पूजा के बाद, संकष्टी और करवा चौथ का चन्द्रोदय के बाद। हर व्रत के साथ उसका नियम दिया है।")}</p></div>
<div><h3>${L("Udyapan", "उद्यापन")}</h3><p>${L("A vrat kept for a set number of times or years is closed with an udyapan, a final puja with gifts; for example, Mahashivratri after fourteen years (Shiva Purana, Koti Rudra Samhita 39). Your family priest can guide you.", "निश्चित बार या वर्षों तक रखा व्रत उद्यापन से पूरा होता है, जो दान सहित अन्तिम पूजा है; जैसे महाशिवरात्रि का चौदह वर्ष बाद (शिव पुराण, कोटिरुद्र संहिता ३९)। कुल-पुरोहित मार्गदर्शन कर सकते हैं।")}</p></div>
<div><h3>${L("Health", "स्वास्थ्य")}</h3><p>${L("If you are ill, pregnant, elderly, diabetic or on regular medicine, keep a lighter form and ask your doctor. Many texts themselves offer lighter forms for those who cannot fast.", "बीमार, गर्भवती, वृद्ध, मधुमेह के रोगी या नियमित दवा लेनेवाले हल्का रूप रखें और डॉक्टर से पूछ लें। अनेक ग्रन्थ स्वयं उपवास न कर सकनेवालों के लिए हल्के रूप देते हैं।")}</p></div>
</div></section>
<details class="fmethod vr-method"><summary>${L("How the dates are worked out", "तिथियाँ कैसे निकाली जाती हैं")}</summary><ul>
<li>${L("The same calendar engine as the festival calendar, for the place you choose. Each vrat takes the day on which its tithi holds at the moment its rule asks for: Ekadashi at sunrise, Pradosh in the evening twilight, Sankashti and Karva Chauth at moonrise, Masik Shivratri at midnight, Amavasya in the afternoon, Purnima and Vinayaka Chaturthi at midday.", "वही पंचांग-गणना जो पर्व कैलेंडर में है, आपके चुने स्थान के लिए। हर व्रत उस दिन पड़ता है जिस दिन उसकी तिथि उस क्षण हो जो उसका नियम माँगता है: एकादशी सूर्योदय पर, प्रदोष सन्ध्या में, संकष्टी और करवा चौथ चन्द्रोदय पर, मासिक शिवरात्रि निशीथ में, अमावस्या अपराह्न में, पूर्णिमा और विनायक चतुर्थी मध्याह्न में।")}</li>
<li>${L("Ekadashi follows the Smarta and Vaishnava rules of the Dharmasindhu and the Hari Bhakti Vilasa, explained on the Ekadashi page.", "एकादशी धर्मसिन्धु और हरिभक्तिविलास के स्मार्त और वैष्णव नियमों से चलती है, जो एकादशी पृष्ठ पर समझाए गए हैं।")}</li>
<li>${L("Checked against Drik Panchang’s published dates for New Delhi: all Ekadashis (Smarta and Vaishnava) of 2026 and 2027, and every Pradosh, Sankashti, Vinayaka Chaturthi, Purnima, Amavasya and Masik Shivratri of 2026, agree. So do Karva Chauth, Ahoi Ashtami, Hartalika Teej, Vat Savitri and Rishi Panchami for 2026 and 2027.", "दृक् पंचांग की नई दिल्ली की प्रकाशित तिथियों से मिलान किया गया: २०२६ और २०२७ की सभी एकादशियाँ (स्मार्त और वैष्णव), और २०२६ के सभी प्रदोष, संकष्टी, विनायक चतुर्थी, पूर्णिमा, अमावस्या और मासिक शिवरात्रि मेल खाते हैं। २०२६ और २०२७ के करवा चौथ, अहोई अष्टमी, हरतालिका तीज, वट सावित्री और ऋषि पंचमी भी।")}</li>
</ul></details>
<p class="note">${L("Dates can differ by a day between places and traditions. Check with your family custom, your local panchang or your temple for the exact day.", "स्थान और परम्परा के अनुसार तिथि एक दिन भिन्न हो सकती है। सही दिन के लिए अपनी कुल-रीति, स्थानीय पंचांग या मन्दिर से पूछ लें।")}</p>
</div>` });

  /* ---------- a page for each substantial vrat ---------- */
  for (const v of VR.filter((x) => x.page)) {
    const fact = (k, val) => val ? `<div class="fact"><span>${Lo(k)}</span><b>${val}</b></div>` : "";
    const ekTable = v.names ? `<section class="vr-sec" id="names"><h2 class="sec-title">${L(`The ${v.names.length} Ekadashis`, `${v.names.length} एकादशियाँ`)}</h2>
<p class="vr-intro">${L("In the order of the Padma Purana, Uttara Khanda 38–63, which begins with Margashirsha. Months are named in the north Indian (purnimanta) way; in the amanta reckoning a Krishna paksha Ekadashi falls in the previous month, with the same name. The last two come only in a leap month.", "पद्म पुराण, उत्तर खण्ड ३८–६३ के क्रम में, जो मार्गशीर्ष से आरम्भ होता है। महीनों के नाम उत्तर भारतीय (पूर्णिमान्त) पद्धति से हैं; अमान्त पद्धति में कृष्ण पक्ष की एकादशी पिछले महीने में पड़ती है, नाम वही रहता है। अन्तिम दो केवल अधिक मास में आती हैं।")}</p>
<div class="vr-tablewrap"><table class="vr-ek" data-vr-ektable><thead><tr><th scope="col">${L("Month", "मास")}</th><th scope="col">${L("Ekadashi", "एकादशी")}</th><th scope="col">${L("What the Padma Purana tells", "पद्म पुराण क्या कहता है")}</th><th scope="col">${L("Next date", "अगली तिथि")}</th></tr></thead><tbody>
${v.names.map((e) => `<tr data-ek="${e.id}"${e.id ? ` id="ek-${e.id}"` : ""}><td class="vr-ek-m">${e.adhika ? L("Adhika (leap) month", "अधिक मास") : L(MASA[e.masa][0], MASA[e.masa][1])} ${e.p === "S" ? L("Shukla", "शुक्ल") : L("Krishna", "कृष्ण")}</td>
<td class="vr-ek-n"><b>${Lo(e.t)}</b>${e.alt ? `<br><small class="muted">${Lo(e.alt)}</small>` : ""}${e.vrat && BY[e.vrat] ? ` <a class="small" href="${href(BY[e.vrat])}">${L("guide", "विधि")}</a>` : ""}${(e.fest || []).filter((id) => FEST[id]).map((id) => ` <a class="small" href="/festivals/#${id}">${Lo(FEST[id].t)}</a>`).join("")}</td>
<td class="vr-ek-d">${Lo(e.d)}${e.note ? `<br><small class="muted">${Lo(e.note)}</small>` : ""} <a class="small vr-ch" href="${esc(e.url)}" rel="noopener">${L(`ch. ${e.ch}`, `अध्याय ${e.ch}`)}</a></td>
<td class="vr-ek-next" data-ek-next><span class="small muted">…</span></td></tr>`).join("\n")}
</tbody></table></div></section>` : "";
    const altDates = v.alt && BY[v.alt.id] ? `<h3 class="vr-h3">${Lo(v.alt.t)}</h3>${dates(BY[v.alt.id], 3, true)}` : "";
    page({ path: `/vrat/${v.id}/`, title: { en: `${v.t.en}: dates, vidhi and katha`, hi: `${v.t.hi}: तिथि, विधि और कथा` }, active: "/vrat/", scripts, data, theme: [color(v), (GOD_PROFILES[v.god] || {}).color2 || "#c58a2e"],
      desc: `${v.short.en} Next dates for your place, how to keep it, what to recite${v.katha ? ", and the katha with its source" : ""}.`,
      body: `
<div class="wrap narrow vr-wrap vr-page">${crumbs([["/vrat/", VRAT], [null, v.t]])}
<header class="page-head"><h1>${Lo(v.t)}</h1><p>${Lo(v.short)}</p></header>
<div class="vr-actions vr-noprint">${addBtn(v.id)}<button type="button" class="btn ghost" data-vr-print>${L("Print the steps", "विधि छापें")}</button></div>
<div class="facts vr-facts">${fact({ en: "When", hi: "कब" }, Lo(v.when))}${(() => { const g = (W.FESTIVAL_GUIDE || {})[(v.fest || [])[0] || v.id]; return g ? fact({ en: "Puja at home", hi: "घर पर पूजा" }, `<a href="${g}">${L("Festival guide", "पर्व-विधि")}</a>`) : ""; })()}${fact({ en: "Deity", hi: "देवता" }, GODS[v.god] && v.god !== "universal" ? `<a href="/gods/${v.god}/">${Lo(GODS[v.god])}</a>` : "")}${fact({ en: "Food", hi: "भोजन" }, v.food ? Lo(v.food) : "")}${fact({ en: "Breaking the fast", hi: "पारण" }, v.parana ? Lo(v.parana) : "")}${fact({ en: "Festival calendar", hi: "पर्व कैलेंडर" }, festLinks(v) ? `<span class="pills static">${festLinks(v)}</span>` : "")}</div>
${v.calc ? `<section class="vr-sec vr-noprint" id="dates"><h2 class="sec-title">${L("Next dates", "आगामी तिथियाँ")}</h2>${placeBar(false)}${dates(v, 6, true)}${altDates}</section>` : ""}
<section class="vr-sec" id="about"><h2 class="sec-title">${L("What it is", "परिचय")}</h2>${(v.about || []).map((a) => P(a)).join("")}${v.who ? `<p class="vr-who"><b>${L("Who keeps it: ", "कौन रखे: ")}</b>${Lo(v.who)}</p>` : ""}</section>
${v.steps ? `<section class="vr-sec vr-print" id="steps"><h2 class="sec-title">${L("How to keep it", "व्रत-विधि")}</h2>${steps(v)}${saBlocks(v)}</section>` : ""}
${table(v)}
${reciteIds(v).length ? `<section class="vr-sec" id="recite"><h2 class="sec-title">${L("What to recite", "क्या पढ़ें")}</h2>${pills(reciteIds(v))}</section>` : ""}
${v.katha || v.nokatha ? `<section class="vr-sec" id="katha"><h2 class="sec-title">${L("Katha", "कथा")}</h2>${katha(v)}</section>` : ""}
${ekTable}
${v.notes && v.notes.length ? `<section class="vr-sec" id="notes"><h2 class="sec-title">${L("Notes", "टिप्पणियाँ")}</h2>${notes(v)}</section>` : ""}
${relLinks(v) ? `<p class="vr-related vr-noprint">${L("See also: ", "यह भी देखें: ")}<span class="pills static">${relLinks(v)}</span></p>` : ""}
<section class="vr-sec" id="sources"><h2 class="sec-title">${L("Sources", "स्रोत")}</h2>${sources(v)}</section>
<p class="note">${L("Dates can differ by a day between places and traditions. Check with your family custom, your local panchang or your temple for the exact day.", "स्थान और परम्परा के अनुसार तिथि एक दिन भिन्न हो सकती है। सही दिन के लिए अपनी कुल-रीति, स्थानीय पंचांग या मन्दिर से पूछ लें।")} <a class="vr-noprint" href="/vrat/">${L("All vrats", "सभी व्रत")} →</a></p>
</div>` });
  }

  /* ---------- search ---------- */
  INDEX.push({ u: "/vrat/", k: SEARCH_KIND, g: "", en: "Vrat: fasts and their dates", hi: "व्रत और उपवास",
    x: "vrat upvas upavas fast fasting days vrat calendar next ekadashi vrat list hindu fasts व्रत उपवास व्रत सूची व्रत कैलेंडर आनेवाले व्रत" });
  for (const v of VR.filter((x) => !x.hidden)) INDEX.push({ u: href(v), k: SEARCH_KIND, g: v.god, en: v.t.en, hi: v.t.hi,
    x: [v.kw || "", v.short ? v.short.en + " " + v.short.hi : "", v.katha ? v.katha.t.en + " " + v.katha.t.hi : ""].join(" ") });
  for (const e of ek) INDEX.push({ u: `/vrat/ekadashi/#ek-${e.id}`, k: SEARCH_KIND, g: "vishnu", en: `${e.t.en} Ekadashi`, hi: `${e.t.hi} एकादशी`, x: `${e.t.en} ekadashi vrat katha kab hai ${e.t.hi} एकादशी व्रत कथा ${e.alt ? e.alt.en + " " + e.alt.hi : ""} ${e.d.en} ${e.d.hi}` });
}
