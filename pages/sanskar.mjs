/* /sanskar/ (the sixteen samskaras and the last rite), /sanskar/<id>/ for the longer ones, and three tools:
   /sanskar/shraddha/ (annual and Pitru Paksha shraddha day), /sanskar/janma-tithi/ (Hindu birthday), /sanskar/namakshar/ (name
   syllables of the birth star). Content: src/sanskar.js (window.SANSKAR). Tools: assets/sanskar.js, all in the browser. */
export default function (H) {
  const { page, L, Lo, Lp, esc, nl, crumbs, csec, translit, INDEX, W, fs, path, ASSETS } = H;
  const SK = W.SANSKAR;
  if (!SK) return;
  // the syllable table, from the same file the browser uses
  const NW = {};
  try { (new Function("window", fs.readFileSync(path.join(ASSETS, "sanskar.js"), "utf8")))(NW); } catch (e) { /* the table is optional on the page */ }
  const NAMA = NW.SanskarCalc && NW.SanskarCalc.NAMA;
  const U = SK.U;
  const SANSKAR = { en: "Sanskar", hi: "संस्कार" };
  const enc = (u) => encodeURI(u);
  const BY = Object.fromEntries(SK.items.concat(SK.antyeshti).map((x) => [x.id, x]));
  const href = (x) => (x.page ? `/sanskar/${x.id}/` : `/sanskar/#${x.id}`);
  const P = (o, cls = "") => (o ? `<p${cls ? ` class="${cls}"` : ""}>${Lo(o)}</p>` : "");
  const srcA = (s) => (s.url ? `<a href="${esc(enc(s.url))}" rel="noopener">${Lo(s)}</a>` : Lo(s));
  const verse = (v) => `<div class="sk-verse"><p class="sa" lang="sa">${nl(v.sa)}</p><p class="rom">${nl(translit(v.sa, "sa"))}</p>${P(v.m)}<p class="cite">${srcA(v.src)}</p></div>`;
  const today = (o) => (o ? `<p class="sk-today"><span class="sk-tag">${L("Today", "आज")}</span> ${Lo(o)}</p>` : "");
  const srcList = (list) => `<ul class="sk-srcs">${list.map((s) => `<li>${srcA(s)}</li>`).join("")}</ul>`;
  const priest = `<p class="note">${L("Customs differ between families and regions. The texts are quoted so that you can see where each rule comes from; for the rite itself, please follow your family priest.", "कुल और क्षेत्र के अनुसार रीतियाँ भिन्न होती हैं। ग्रन्थ इसलिए उद्धृत हैं कि हर नियम का स्रोत दिखे; संस्कार की विधि के लिए कृपया अपने कुल-पुरोहित का मार्गदर्शन लें।")}</p>`;
  const TOOL_SCRIPTS = ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/kundli-common.js", "/assets/sanskar.js"];
  const TOOLS = [
    { id: "shraddha", t: { en: "Shraddha date finder", hi: "श्राद्ध-तिथि" }, d: { en: "The tithi of death, the annual shraddha day for the next ten years, and the Pitru Paksha day, for your place.", hi: "मृत्यु-तिथि, अगले दस वर्षों का वार्षिक श्राद्ध का दिन, और पितृपक्ष का दिन, आपके स्थान के लिए।" } },
    { id: "janma-tithi", t: { en: "Hindu birthday (janma tithi)", hi: "जन्म-तिथि (हिन्दू जन्मदिन)" }, d: { en: "The lunar date of birth and its day in each of the next ten years, with the birth star.", hi: "जन्म की चान्द्र तिथि और अगले दस वर्षों में उसका दिन, जन्म-नक्षत्र सहित।" } },
    { id: "namakshar", t: { en: "Name syllables (namakshar)", hi: "नामाक्षर" }, d: { en: "The syllables given to each pada of the birth star, for choosing the first sound of a name.", hi: "जन्म-नक्षत्र के हर चरण के अक्षर, नाम का पहला अक्षर चुनने के लिए।" } }
  ];
  const toolCards = (skip) => `<div class="sk-tools">${TOOLS.filter((t) => t.id !== skip).map((t) => `<a class="sk-toolcard" href="/sanskar/${t.id}/"><b>${Lo(t.t)}</b><span>${Lo(t.d)}</span></a>`).join("")}</div>`;

  /* ---------- the index ---------- */
  const itemBlock = (x) => `<article class="sk-item" id="${x.id}">
  <div class="sk-item-h"><span class="sk-num">${Lp(x.n)}</span><h3>${x.page ? `<a href="${href(x)}">${Lo(x.t)}</a>` : Lo(x.t)} <small lang="sa">${esc(x.sa)}</small></h3></div>
  ${P(x.short, "sk-short")}
  <p class="sk-when"><b>${L("When: ", "कब: ")}</b>${Lo(x.when)}</p>
  ${x.page ? `<p><a class="linkbtn" href="${href(x)}">${L("The rite, the verses and the sources", "विधि, मन्त्र और स्रोत")} →</a></p>`
    : `${(x.rite || []).map((r) => P(r)).join("")}${(x.verse || []).map(verse).join("")}${today(x.today)}<details class="sk-src-d"><summary>${L("Sources", "स्रोत")}</summary>${srcList(x.src)}</details>`}
</article>`;
  const SOURCES = [
    [{ en: "Vyasa Smriti", hi: "व्यास स्मृति" }, { en: "Sanskrit text on Wikisource", hi: "विकिस्रोत पर संस्कृत पाठ" }, U.vyasa, { en: "the list of sixteen (1.13–15) and their times (1.16–24)", hi: "सोलह की सूची (१.१३–१५) और उनका समय (१.१६–२४)" }],
    [{ en: "Manusmriti", hi: "मनुस्मृति" }, { en: "Sanskrit text on Wikisource; English tr. G. Bühler, SBE 25 (1886)", hi: "विकिस्रोत पर संस्कृत पाठ; बूलर का अंग्रेज़ी अनुवाद, एस.बी.ई. २५ (१८८६)" }, U.manu2, { en: "the times of the childhood rites and upanayana (2.26–38), the seventh step (8.227)", hi: "बचपन के संस्कारों और उपनयन का समय (२.२६–३८), सातवाँ पद (८.२२७)" }],
    [{ en: "Paraskara Grihya Sutra", hi: "पारस्कर गृह्यसूत्र" }, { en: "Sanskrit text on Wikisource; English tr. H. Oldenberg, SBE 29 (1886)", hi: "विकिस्रोत पर संस्कृत पाठ; ओल्डनबर्ग का अंग्रेज़ी अनुवाद, एस.बी.ई. २९ (१८८६)" }, U.paraskara, { en: "the rites from pumsavana to samavartana, the seven steps", hi: "पुंसवन से समावर्तन तक की विधि, सप्तपदी" }],
    [{ en: "Ashvalayana Grihya Sutra", hi: "आश्वलायन गृह्यसूत्र" }, { en: "Sanskrit text on Wikisource; English tr. H. Oldenberg, SBE 29 (1886)", hi: "विकिस्रोत पर संस्कृत पाठ; ओल्डनबर्ग का अंग्रेज़ी अनुवाद, एस.बी.ई. २९ (१८८६)" }, U.ashv1, { en: "the wedding (1.7), the funeral rites (4.1–4.6)", hi: "विवाह (१.७), अन्त्येष्टि (४.१–४.६)" }],
    [{ en: "Gobhila Grihya Sutra", hi: "गोभिल गृह्यसूत्र" }, { en: "Sanskrit text on Wikisource", hi: "विकिस्रोत पर संस्कृत पाठ" }, U.gobhila3, { en: "godana (3.1)", hi: "गोदान (३.१)" }],
    [{ en: "Rigveda", hi: "ऋग्वेद" }, { en: "Sanskrit text on Wikisource", hi: "विकिस्रोत पर संस्कृत पाठ" }, U.rv1014, { en: "10.14.7 (cremation), 10.85.36 (taking the hand)", hi: "१०.१४.७ (दाह), १०.८५.३६ (पाणिग्रहण)" }],
    [{ en: "Muhurta Chintamani of Rama Daivajna", hi: "दैवज्ञ राम का मुहूर्तचिन्तामणि" }, { en: "Sanskrit text on Wikisource (verse numbers as there); with Govinda’s Piyushadhara, Nirnaya Sagar Press, on archive.org", hi: "विकिस्रोत पर संस्कृत पाठ (श्लोक-संख्या वहीं की); गोविन्द की पीयूषधारा सहित, निर्णयसागर प्रेस, आर्काइव.ऑर्ग पर" }, U.mc, { en: "the times of the rites (ch. 5); the syllable verse (commentary on 5.11)", hi: "संस्कारों के समय (अध्याय ५); अक्षर-श्लोक (५.११ की टीका)" }],
    [{ en: "Narapati’s Svarodaya (Narapatijayacharya)", hi: "नरपतिजयचर्या स्वरोदय" }, { en: "with the Jayalakshmi commentary, Khemaraja, Bombay 1946, on archive.org", hi: "जयलक्ष्मी टीका सहित, खेमराज, बम्बई १९४६, आर्काइव.ऑर्ग पर" }, U.narapati, { en: "the shatapada chakra of syllables", hi: "अक्षरों का शतपद चक्र" }],
    [{ en: "Nirnaya Sindhu of Kamalakara Bhatta", hi: "कमलाकर भट्ट का निर्णयसिन्धु" }, { en: "Nirnaya Sagar Press, 5th ed. 1949, on archive.org", hi: "निर्णयसागर प्रेस, पाँचवाँ संस्करण १९४९, आर्काइव.ऑर्ग पर" }, U.ns, { en: "the tithi of death, the shraddha day, Pitru Paksha, the janma tithi", hi: "मृत्यु-तिथि, श्राद्ध का दिन, पितृपक्ष, जन्म-तिथि" }],
    [{ en: "Dharmasindhu of Kashinatha Upadhyaya", hi: "काशीनाथ उपाध्याय का धर्मसिन्धु" }, { en: "Nirnaya Sagar Press, Bombay 1888, on archive.org", hi: "निर्णयसागर प्रेस, बम्बई १८८८, आर्काइव.ऑर्ग पर" }, U.ds, { en: "the shraddha day, leap months, Mahalaya, the Hindu birthday, the four names", hi: "श्राद्ध का दिन, अधिक मास, महालय, जन्मदिन, चार नाम" }]
  ];
  const srcTable = (rows) => `<div class="sk-tablewrap" tabindex="0" role="region" aria-label="Table"><table class="sk-table"><thead><tr><th scope="col">${L("Text", "ग्रन्थ")}</th><th scope="col">${L("What was read", "क्या पढ़ा गया")}</th><th scope="col">${L("Used for", "किसके लिए")}</th></tr></thead><tbody>${rows.map(([t, ed, url, use]) => `<tr><td><b>${Lo(t)}</b></td><td><a href="${esc(enc(url))}" rel="noopener">${Lo(ed)}</a></td><td>${Lo(use)}</td></tr>`).join("")}</tbody></table></div>`;

  page({ path: "/sanskar/", title: { en: "Sanskar: the sixteen samskaras", hi: "संस्कार: सोलह संस्कार" }, active: "/puja/",
    desc: "The sixteen samskaras from the Vyasa Smriti, with the times from Manu, the rites from the Grihya Sutras and the verses said, and tools for the shraddha date, the Hindu birthday and the name syllables of the birth star.",
    body: `
<div class="wrap sk-wrap">${crumbs([[null, SANSKAR]])}
<header class="page-head"><h1>${L("Sanskar: the sixteen samskaras", "संस्कार: सोलह संस्कार")}</h1><p>${L("The rites that mark a Hindu life from before birth to the last rite: when each is done, what is done and said, from the texts themselves, and how most families keep it today. Three tools work out the dates a family needs: the shraddha day, the Hindu birthday and the name syllables.", "वे संस्कार जो जन्म से पहले से अन्तिम संस्कार तक हिन्दू जीवन के पड़ाव हैं: हर संस्कार कब होता है, उसमें क्या किया और कहा जाता है, ग्रन्थों से, और आज अधिकतर परिवार उसे कैसे करते हैं। तीन पृष्ठ परिवार के लिए आवश्यक तिथियाँ निकालते हैं: श्राद्ध का दिन, जन्म-तिथि और नाम के अक्षर।")}</p></header>
${toolCards()}
<nav class="sk-toc" aria-label="${esc("On this page")}"><a href="#list">${L("The sixteen", "सोलह संस्कार")}</a><a href="#each">${L("Each samskara", "हर संस्कार")}</a><a href="#antyeshti">${L("Antyeshti", "अन्त्येष्टि")}</a><a href="#sources">${L("Sources", "स्रोत")}</a></nav>
<section id="list">${csec("The list of sixteen", "सोलह संस्कारों की सूची", "षोडश संस्काराः")}
${verse(SK.list)}
<p class="sk-intro">${L("Lists differ. Manu names the rites of childhood and initiation without counting them (2.26–35); each Grihya Sutra describes the rites in its own order; the list above, from the Vyasa Smriti, counts sixteen and ends with the household and Vedic fires. Other texts give other lists. The last rite, antyeshti, is not in Vyasa’s sixteen; it is described at the end of this page.", "सूचियाँ भिन्न हैं। मनु बचपन और उपनयन के संस्कारों के नाम गिनती के बिना देते हैं (२.२६–३५); हर गृह्यसूत्र संस्कारों का अपने क्रम में वर्णन करता है; ऊपर की सूची, व्यास स्मृति से, सोलह गिनती है और गृह्य व वैदिक अग्नियों पर समाप्त होती है। दूसरे ग्रन्थ दूसरी सूचियाँ देते हैं। अन्तिम संस्कार, अन्त्येष्टि, व्यास के सोलह में नहीं है; उसका वर्णन इस पृष्ठ के अन्त में है।")}</p>
<ol class="sk-ol">${SK.items.map((x) => `<li><a href="${href(x)}"><span class="sk-num">${Lp(x.n)}</span> ${Lo(x.t)}</a></li>`).join("")}</ol>
</section>
<section id="each">${csec("Each samskara", "हर संस्कार", "संस्कारविधिः")}
<div class="sk-items">${SK.items.map(itemBlock).join("")}</div></section>
<section id="antyeshti">${csec("Antyeshti, the last rite", "अन्त्येष्टि, अन्तिम संस्कार", "अन्त्येष्टिः")}
<article class="sk-item sk-last"><div class="sk-item-h"><h3><a href="/sanskar/antyeshti/">${Lo(SK.antyeshti.t)}</a> <small lang="sa">${esc(SK.antyeshti.sa)}</small></h3></div>
${P(SK.antyeshti.short, "sk-short")}${P(SK.antyeshti.when)}
<p><a class="linkbtn" href="/sanskar/antyeshti/">${L("The rite as the Ashvalayana Grihya Sutra gives it", "आश्वलायन गृह्यसूत्र के अनुसार विधि")} →</a> <a class="linkbtn" href="/sanskar/shraddha/">${L("Find the shraddha date", "श्राद्ध-तिथि निकालें")} →</a></p></article></section>
<section id="sources">${csec("Sources", "स्रोत", "प्रमाणानि")}
${srcTable(SOURCES)}
<p class="small muted">${L("Quoted English is Oldenberg’s (1886) or Bühler’s (1886), both public domain. Hindi renderings are our own. Lines marked ‘popular practice’ or ‘regional tradition’ describe common custom, not a text.", "उद्धृत अंग्रेज़ी ओल्डनबर्ग (१८८६) या बूलर (१८८६) की है, दोनों सार्वजनिक। हिन्दी अनुवाद हमारे हैं। ‘लोक-प्रचलित’ या ‘क्षेत्रीय परम्परा’ से चिह्नित पंक्तियाँ प्रचलित रीति बताती हैं, किसी ग्रन्थ का वचन नहीं।")}</p></section>
${priest}
</div>` });

  /* ---------- a page for each longer samskara ---------- */
  const PAGE_TOOL = { namakarana: "namakshar", antyeshti: "shraddha", annaprashana: "janma-tithi", chudakarana: "janma-tithi", upanayana: "janma-tithi" };
  const longOnes = SK.items.filter((x) => x.page).concat(SK.antyeshti);
  for (const x of longOnes) {
    const fact = (k, v) => (v ? `<div class="fact"><span>${Lo(k)}</span><b>${v}</b></div>` : "");
    const secs = (SK.pages[x.id] || []).map((s) => `<section class="sk-sec" id="${s.id}"><h2 class="sec-title">${Lo(s.t)}</h2>${(s.p || []).map((p) => P(p)).join("")}${(s.verse || []).map(verse).join("")}${s.links ? `<p class="pills static">${s.links.map((l) => `<a class="pill" href="${l.href}">${Lo(l.t)}</a>`).join("")}</p>` : ""}</section>`).join("");
    const tl = PAGE_TOOL[x.id] ? TOOLS.find((t) => t.id === PAGE_TOOL[x.id]) : null;
    const i = longOnes.indexOf(x), prev = longOnes[i - 1], next = longOnes[i + 1];
    page({ path: `/sanskar/${x.id}/`, title: { en: `${x.t.en}: the samskara, its time and verses`, hi: `${x.t.hi}: संस्कार, समय और मन्त्र` }, active: "/puja/",
      desc: `${x.short.en} When it is done, the rite and the verses from the Grihya Sutras, with sources, and today's practice.`,
      body: `
<div class="wrap narrow sk-wrap sk-page">${crumbs([["/sanskar/", SANSKAR], [null, x.t]])}
<header class="page-head"><h1>${Lo(x.t)}</h1><p>${Lo(x.short)}</p></header>
<div class="facts sk-facts">${fact({ en: "Sanskrit", hi: "संस्कृत नाम" }, `<span lang="sa">${esc(x.sa)}</span>`)}${fact({ en: "When", hi: "कब" }, Lo(x.when))}${fact({ en: "In Vyasa’s list", hi: "व्यास की सूची में" }, x.id === "antyeshti" ? L("Not one of the sixteen; the last rite", "सोलह में नहीं; अन्तिम संस्कार") : L(`Number ${x.n} of 16`, `१६ में से ${x.n}वाँ`))}</div>
<section class="sk-sec" id="rite"><h2 class="sec-title">${L("The rite in the texts", "ग्रन्थों में विधि")}</h2>${(x.rite || []).map((r) => P(r)).join("")}${(x.verse || []).map(verse).join("")}</section>
${secs}
${x.today ? `<section class="sk-sec" id="today"><h2 class="sec-title">${L("Today", "आज")}</h2>${P(x.today)}</section>` : ""}
${tl ? `<p class="sk-toolline"><a class="sk-toolcard" href="/sanskar/${tl.id}/"><b>${Lo(tl.t)}</b><span>${Lo(tl.d)}</span></a></p>` : ""}
${x.id === "vivaha" ? `<p class="sk-toolline"><a class="sk-toolcard" href="/muhurta/"><b>${L("Find marriage days", "विवाह के दिन खोजें")}</b><span>${L("The days of the coming months that meet the Muhurta Chintamani’s rules for marriage, for your place, with each rule shown.", "आने वाले महीनों के वे दिन जो विवाह के लिए मुहूर्तचिन्तामणि के नियमों पर खरे उतरते हैं, आपके स्थान के लिए, हर नियम के साथ।")}</span></a></p>` : ""}
<section class="sk-sec" id="sources"><h2 class="sec-title">${L("Sources", "स्रोत")}</h2>${srcList(x.src)}</section>
${priest}
<nav class="sk-pn" aria-label="${esc("More samskaras")}">${prev ? `<a href="${href(prev)}">← ${Lo(prev.t)}</a>` : "<span></span>"}<a href="/sanskar/">${L("All samskaras", "सभी संस्कार")}</a>${next ? `<a href="${href(next)}">${Lo(next.t)} →</a>` : "<span></span>"}</nav>
</div>` });
  }

  /* ---------- the tools ---------- */
  const field = (en, hi, input, cls = "") => `<label class="kf ${cls}"><span>${L(en, hi)}</span>${input}</label>`;
  const ph = (en, hi) => `data-ph-en="${esc(en)}" data-ph-hi="${esc(hi)}" placeholder="${esc(en)}"`;
  function birthForm(kind) {
    const D = kind === "shraddha";
    const lab = D ? ["Date of death", "मृत्यु की तिथि", "Time of death, if known", "मृत्यु का समय, यदि ज्ञात हो", "Place of death", "मृत्यु का स्थान"]
      : ["Date of birth", "जन्म तिथि", kind === "nama" ? "Time of birth" : "Time of birth, if known", kind === "nama" ? "जन्म समय" : "जन्म समय, यदि ज्ञात हो", "Place of birth", "जन्म स्थान"];
    const btn = D ? L("Find the shraddha dates", "श्राद्ध की तिथियाँ निकालें") : kind === "janma" ? L("Find the Hindu birthday", "जन्म-तिथि निकालें") : L("Find the syllables", "अक्षर निकालें");
    return `<form class="kform sk-form" data-sk-form autocomplete="off" novalidate>
  ${field("Name (optional)", "नाम (वैकल्पिक)", `<input type="text" name="name" maxlength="60" ${D ? ph("Whose shraddha", "किसका श्राद्ध") : ph("Optional", "वैकल्पिक")}>`)}
  <div class="krow">${field(lab[0], lab[1], `<input name="date" type="date" min="1800-01-01" max="2100-12-31" required>`)}${field(lab[2], lab[3], `<input name="time" type="time" step="1"${kind === "nama" ? " required" : ""}>`)}</div>
  ${field(lab[4], lab[5], `<input type="text" name="place" maxlength="120" ${ph("Type a city, town or village", "नगर, कस्बा या गाँव लिखें")}>`, "kplace")}<div class="kplaces" data-kplaces hidden></div>
  <p class="kgeo" data-kgeo></p>
  <details class="kmore"><summary>${L("More options", "और विकल्प")}</summary>
    <div class="krow">${field("Latitude", "अक्षांश", `<input type="text" name="lat" inputmode="decimal" ${ph("28.6139 (north +)", "२८.६१३९ (उत्तर +)")}>`)}${field("Longitude", "देशान्तर", `<input type="text" name="lon" inputmode="decimal" ${ph("77.2090 (east +)", "७७.२०९० (पूर्व +)")}>`)}</div>
    <div class="krow">${field("Time zone", "समय-क्षेत्र", `<input type="text" name="tz" ${ph("Asia/Kolkata", "एशिया/कोलकाता")}>`)}${field("UTC offset", "यूटीसी अन्तर", `<input type="text" name="off" ${ph("Automatic", "स्वतः")}>`)}</div>
    <p class="small muted">${L("Leave the offset empty to take it from the time zone, including India’s older clock times. Type it in, for example +05:30, only if you know the time was noted by another clock.", "अन्तर खाली छोड़ें तो वह समय-क्षेत्र से लिया जाएगा, भारत के पुराने समय सहित। केवल तभी लिखें (जैसे +05:30) जब पता हो कि समय किसी और घड़ी से लिखा गया था।")}</p>
  </details>
  <input type="hidden" name="node" value="mean">
  ${kind !== "nama" ? field("Dates for", "तिथियाँ किस स्थान के लिए", `<select data-sk-at></select>`) : ""}
  <div class="kbtns"><button type="submit" class="btn primary">${btn}</button><button type="reset" class="btn ghost">${L("Clear", "साफ़ करें")}</button></div>
  <p class="small muted sk-private">${L("Worked out in your browser. Nothing is sent or stored; the place search goes through our server to a geocoder and is not logged. The link to your result carries the details in the address after #.", "गणना आपके ब्राउज़र में होती है। कुछ भेजा या रखा नहीं जाता; स्थान-खोज हमारे सर्वर से होकर जियोकोडर तक जाती है और दर्ज नहीं होती। परिणाम के लिंक में विवरण पते के # के बाद रहता है।")}</p>
</form>`;
  }
  const out = `<div class="sk-out" data-sk-out hidden aria-live="polite"></div><noscript><p>${L("The dates are worked out in the browser, so JavaScript must be on.", "तिथियाँ ब्राउज़र में निकाली जाती हैं, इसलिए जावास्क्रिप्ट चालू होनी चाहिए।")}</p></noscript>`;
  const rule = (t, paras, verses = []) => `<section class="sk-sec"><h2 class="sec-title">${Lo(t)}</h2>${paras.map((p) => P(p)).join("")}${verses.map(verse).join("")}</section>`;
  const S = (en, hi, url) => ({ en, hi, url });
  // what was checked against Drik Panchang (see tools/sanskar_drik_check.cjs); filled in from tools/sanskar_drik_ref.json at build time
  let CHECK = "";
  try {
    const ref = JSON.parse(fs.readFileSync(path.join(H.ROOT, "tools", "sanskar_drik_ref.json"), "utf8"));
    if (ref && ref.summary) CHECK = `<details class="fmethod"><summary>${L("Checked against Drik Panchang", "दृक् पंचांग से मिलान")}</summary><p class="small">${Lo(ref.summary)}</p></details>`;
  } catch (e) { /* no reference file */ }

  page({ path: "/sanskar/shraddha/", title: { en: "Shraddha date finder: tithi of death and annual shraddha", hi: "श्राद्ध-तिथि: मृत्यु-तिथि और वार्षिक श्राद्ध" }, active: "/puja/", scripts: TOOL_SCRIPTS.concat("/assets/family.js"),
    desc: "Find the tithi of death and the day of the annual shraddha for the next ten years, and the Pitru Paksha (Mahalaya) day, for your place, by the rules of the Nirnaya Sindhu and Dharmasindhu. Worked out in your browser.",
    body: `
<div class="wrap sk-wrap" data-sk-tool="shraddha">${crumbs([["/sanskar/", SANSKAR], [null, { en: "Shraddha date", hi: "श्राद्ध-तिथि" }]])}
<header class="page-head noprint"><h1>${L("When is the shraddha this year?", "इस वर्ष श्राद्ध कब है?")}</h1><p>${L("Enter the date, and if you know it the time, and the place of death. The page works out the tithi of death and the day of the annual shraddha for the next ten years, and the day in the Pitru Paksha, for the place where you keep it.", "मृत्यु की तिथि, ज्ञात हो तो समय, और स्थान भरें। पृष्ठ मृत्यु-तिथि, अगले दस वर्षों का वार्षिक श्राद्ध का दिन, और पितृपक्ष का दिन उस स्थान के लिए निकालता है जहाँ आप श्राद्ध करते हैं।")}</p></header>
<div class="kgrid noprint">${birthForm("shraddha")}
<aside class="khow"><h2>${L("How the day is found", "दिन कैसे निकलता है")}</h2><ol>
<li>${L("The tithi at the moment of death is the tithi of death, in that lunar month.", "मृत्यु के क्षण की तिथि ही मृत्यु-तिथि है, उसी चान्द्र मास में।")}</li>
<li>${L("Each year the shraddha falls on the day whose afternoon (aparahna, the fourth fifth of the daytime) has that tithi.", "हर वर्ष श्राद्ध उस दिन होता है जिसके अपराह्न (दिन का चौथा पाँचवाँ भाग) में वह तिथि हो।")}</li>
<li>${L("Leap months, a tithi that misses every afternoon, and the midday rule some families follow are handled as the texts say, and shown with each date.", "अधिक मास, किसी अपराह्न में न आनेवाली तिथि, और कुछ कुलों का मध्याह्न नियम ग्रन्थों के अनुसार लिए जाते हैं, और हर तिथि के साथ बताए जाते हैं।")}</li></ol></aside></div>
${out}
<div class="sk-rules">
${rule({ en: "The tithi of death", hi: "मृत्यु-तिथि" }, [
  { en: "The Nirnaya Sindhu quotes the Naradiya: ‘पारणे मरणे नृणां तिथिस्तात्कालिकी स्मृता’, for breaking a fast and for death, the tithi of that moment is taken. So the tithi of death is the tithi running when the death happened, not the tithi at sunrise. If you do not know the time and the tithi changed that day, the page asks which part of the day it was.", hi: "निर्णयसिन्धु नारदीय का वचन देता है: ‘पारणे मरणे नृणां तिथिस्तात्कालिकी स्मृता’, पारण और मृत्यु में उसी क्षण की तिथि ली जाती है। इसलिए मृत्यु-तिथि वह है जो मृत्यु के समय चल रही थी, सूर्योदय की तिथि नहीं। समय ज्ञात न हो और उस दिन तिथि बदली हो, तो पृष्ठ पूछता है कि दिन का कौन-सा भाग था।" },
  { en: "The month is the lunar month (‘आब्दिके पितृकार्ये च चान्द्रो मासः प्रशस्यते’, Garga, quoted there). North Indian calendars name the dark fortnight after the next month (purnimanta), the south after the previous one (amanta); the result shows both names, and the day is the same either way.", hi: "मास चान्द्र मास है (‘आब्दिके पितृकार्ये च चान्द्रो मासः प्रशस्यते’, गर्ग, वहीं उद्धृत)। उत्तर भारत के पंचांग कृष्ण पक्ष को अगले मास के नाम से (पूर्णिमान्त), दक्षिण के पिछले मास के नाम से (अमान्त) कहते हैं; परिणाम में दोनों नाम हैं, और दिन दोनों में एक ही है।" },
  { en: "Source: Nirnaya Sindhu 3 (uttarardha), p. 333 (kshayaha-shraddha).", hi: "स्रोत: निर्णयसिन्धु ३ (उत्तरार्ध), पृ. ३३३ (क्षयाहश्राद्ध)।" }])}
${rule({ en: "Which day in each year", hi: "हर वर्ष कौन-सा दिन" }, [
  { en: "The annual shraddha for parents is done in the parvana form, on the day whose afternoon has the tithi. The Dharmasindhu: ‘पार्वणे त्वपराह्णव्यापिनी ग्राह्या। पूर्वत्रैव परत्रैव वा अपराह्णव्याप्तौ सैव ग्राह्या। दिनद्वये तद्व्याप्तौ तदस्पर्शे वा अंशतः समव्याप्तौ वा पूर्वा। विषमव्याप्तौ त्वधिका ग्राह्या।’ If only one day’s afternoon has the tithi, that day; if both have it fully or equally, or neither, the earlier day; if both have part of it unequally, the day with more.", hi: "माता-पिता का वार्षिक श्राद्ध पार्वण विधि से उस दिन होता है जिसके अपराह्न में तिथि हो। धर्मसिन्धु: ‘पार्वणे त्वपराह्णव्यापिनी ग्राह्या। पूर्वत्रैव परत्रैव वा अपराह्णव्याप्तौ सैव ग्राह्या। दिनद्वये तद्व्याप्तौ तदस्पर्शे वा अंशतः समव्याप्तौ वा पूर्वा। विषमव्याप्तौ त्वधिका ग्राह्या।’ केवल एक दिन के अपराह्न में तिथि हो तो वही दिन; दोनों में पूरी या बराबर हो, या किसी में न हो, तो पहला दिन; दोनों में असमान अंश हो तो अधिक अंशवाला दिन।" },
  { en: "The afternoon is the fourth of the five parts of the daytime, each three muhurtas long (Dharmasindhu: ‘दिनस्य पञ्च विभागास्त्रिमुहूर्तकाः ... चतुर्थोऽपराह्णः’), so it moves with sunrise and sunset at your place.", hi: "अपराह्न दिन के पाँच भागों में चौथा है, हर भाग तीन मुहूर्त का (धर्मसिन्धु: ‘दिनस्य पञ्च विभागास्त्रिमुहूर्तकाः ... चतुर्थोऽपराह्णः’), इसलिए वह आपके स्थान के सूर्योदय-सूर्यास्त के साथ बदलता है।" },
  { en: "When the tithi reaches the afternoon of neither day, the Nirnaya Sindhu takes the earlier day only if the tithi lasts three muhurtas before sunset there, otherwise the later day. The page shows the Dharmasindhu’s day and names the Nirnaya Sindhu’s when they differ.", hi: "जब तिथि किसी भी दिन के अपराह्न में न पहुँचे, निर्णयसिन्धु पहला दिन तभी लेता है जब वहाँ सूर्यास्त से पहले तिथि तीन मुहूर्त रहे, नहीं तो अगला दिन। पृष्ठ धर्मसिन्धु का दिन दिखाता है और भिन्न होने पर निर्णयसिन्धु का दिन भी बताता है।" },
  { en: "Sources: Dharmasindhu 3 (uttarardha), p. 216; Nirnaya Sindhu 3 (uttarardha), pp. 335–336.", hi: "स्रोत: धर्मसिन्धु ३ (उत्तरार्ध), पृ. २१६; निर्णयसिन्धु ३ (उत्तरार्ध), पृ. ३३५–३३६।" }])}
${rule({ en: "Parvana or ekoddishta", hi: "पार्वण या एकोद्दिष्ट" }, [
  { en: "Some families keep the annual shraddha as ekoddishta, offered to the one person alone. Its time is midday: the Nirnaya Sindhu takes the kutapa and rauhina muhurtas, the eighth and ninth of the day, as the main time, the larger share when the tithi has both days, and the earlier day when equal or untouched. Which form a family keeps is settled by its regional custom: ‘स च देशाचाराद्यवस्थित इति सर्वनिबन्धसिद्धान्तः’. When the midday day differs, the page shows it.", hi: "कुछ कुल वार्षिक श्राद्ध एकोद्दिष्ट विधि से करते हैं, जो केवल उसी एक व्यक्ति को अर्पित होता है। इसका समय मध्याह्न है: निर्णयसिन्धु कुतप और रौहिण मुहूर्त (दिन के आठवें और नौवें) को मुख्य काल मानता है, तिथि दोनों दिन हो तो अधिक अंशवाला, बराबर या अस्पृष्ट हो तो पहला दिन। कुल कौन-सी विधि रखे, यह देशाचार से तय होता है: ‘स च देशाचाराद्यवस्थित इति सर्वनिबन्धसिद्धान्तः’। मध्याह्न का दिन भिन्न हो तो पृष्ठ उसे भी दिखाता है।" },
  { en: "Source: Nirnaya Sindhu 3 (uttarardha), pp. 333, 335.", hi: "स्रोत: निर्णयसिन्धु ३ (उत्तरार्ध), पृ. ३३३, ३३५।" }])}
${rule({ en: "Leap months (adhika masa)", hi: "अधिक मास" }, [
  { en: "Dharmasindhu: the second and later annual shraddhas are done in the regular month (‘द्वितीयाद्याब्दिकं तु शुद्धमास एव’); the first is done in the thirteenth month even when that is the leap month (‘त्रयोदशेऽधिक एव प्रथमाब्दिकं कार्यम्’); and for one who died in a leap month, in a year when that month is again a leap month, the shraddha is in the leap month, not the regular one (‘मलमासमृतानां तु यदा स एव मलमासो भवति तदाऽधिक एव सांवत्सरिकं न शुद्धे’).", hi: "धर्मसिन्धु: दूसरा और बाद के वार्षिक श्राद्ध शुद्ध मास में होते हैं (‘द्वितीयाद्याब्दिकं तु शुद्धमास एव’); पहला तेरहवें मास में होता है, वह अधिक मास हो तब भी (‘त्रयोदशेऽधिक एव प्रथमाब्दिकं कार्यम्’); और अधिक मास में मरे व्यक्ति का, जिस वर्ष वही मास फिर अधिक हो, श्राद्ध अधिक मास में होता है, शुद्ध में नहीं (‘मलमासमृतानां तु यदा स एव मलमासो भवति तदाऽधिक एव सांवत्सरिकं न शुद्धे’)।" },
  { en: "Source: Dharmasindhu 3 (uttarardha), p. 216.", hi: "स्रोत: धर्मसिन्धु ३ (उत्तरार्ध), पृ. २१६।" }])}
${rule({ en: "Pitru Paksha (Mahalaya)", hi: "पितृपक्ष (महालय)" }, [
  { en: "The Nirnaya Sindhu quotes Katyayana: ‘या तिथिर्यस्य मासस्य मृताहे तु प्रवर्तते। सा तिथिः पितृपक्षे तु पूजनीया प्रयत्नतः॥’, whatever tithi was running on the day of death, in whatever month, that tithi is honoured in the Pitru Paksha. The Pitru Paksha is the dark fortnight after Bhadrapada Purnima (‘आषाढ्याः पञ्चमे पक्षे कन्यासंस्थे दिवाकरे’, the fifth fortnight after Ashadha Purnima, with the Sun in Virgo, Nagara Khanda, quoted there). The day is found by the afternoon rule, as for the annual shraddha (Dharmasindhu).", hi: "निर्णयसिन्धु कात्यायन का वचन देता है: ‘या तिथिर्यस्य मासस्य मृताहे तु प्रवर्तते। सा तिथिः पितृपक्षे तु पूजनीया प्रयत्नतः॥’, मृत्यु के दिन किसी भी मास में जो तिथि थी, पितृपक्ष में वही तिथि पूजनीय है। पितृपक्ष भाद्रपद पूर्णिमा के बाद का कृष्ण पक्ष है (‘आषाढ्याः पञ्चमे पक्षे कन्यासंस्थे दिवाकरे’, आषाढ़ पूर्णिमा के बाद पाँचवाँ पक्ष, सूर्य कन्या में, नागरखण्ड, वहीं उद्धृत)। दिन अपराह्न नियम से निकलता है, वार्षिक श्राद्ध की तरह (धर्मसिन्धु)।" },
  { en: "Dharmasindhu: the Mahalaya is not done in a leap month; for one who died on Chaturdashi or Purnima it is done on Dvadashi, Amavasya or a similar tithi, because Chaturdashi is for those killed by weapons (‘श्राद्धं शस्त्रहतस्यैव चतुर्दश्यां प्रकीर्तितम्’) and Purnima does not fall in the dark fortnight; for sannyasis it is on Dvadashi; and in the first year after a father’s death it may be done or left (‘पितुर्मरणे प्रथमाब्दे महालयः कृताकृतः’).", hi: "धर्मसिन्धु: महालय अधिक मास में नहीं होता; चतुर्दशी या पूर्णिमा को मरे व्यक्ति का द्वादशी, अमावस्या आदि तिथि को होता है, क्योंकि चतुर्दशी शस्त्र से मरे लोगों के लिए है (‘श्राद्धं शस्त्रहतस्यैव चतुर्दश्यां प्रकीर्तितम्’) और पूर्णिमा कृष्ण पक्ष में नहीं पड़ती; संन्यासियों का द्वादशी को; और पिता की मृत्यु के पहले वर्ष में यह किया भी जा सकता है और छोड़ा भी (‘पितुर्मरणे प्रथमाब्दे महालयः कृताकृतः’)।" },
  { en: "Sources: Nirnaya Sindhu 2 (Bhadrapada), p. 111; Dharmasindhu 2 (Bhadrapada, Mahalaya).", hi: "स्रोत: निर्णयसिन्धु २ (भाद्रपद), पृ. १११; धर्मसिन्धु २ (भाद्रपद, महालय)।" }])}
${rule({ en: "If the date of death is not known", hi: "यदि मृत्यु की तिथि ज्ञात न हो" }, [
  { en: "Dharmasindhu (kshayaha unknown): if the month is known but not the tithi, the shraddha is on that month’s Amavasya or one of its Ekadashis; if the tithi is known but not the month, on that tithi in Margashirsha or Magha (the text names other months too); if neither is known, the day the person set out or the day the news came is taken, and failing all, the Amavasya of Margashirsha or Magha. The Nirnaya Sindhu quotes the Bhavishya: one who does not know the day of death should do the shraddha on Amavasya (‘मृताहं यो न जानाति ... तेन कार्यममावास्यां श्राद्धम्’).", hi: "धर्मसिन्धु (क्षयाह अज्ञात): मास ज्ञात हो पर तिथि नहीं, तो उस मास की अमावस्या या उसकी किसी एकादशी को; तिथि ज्ञात हो पर मास नहीं, तो मार्गशीर्ष या माघ में उसी तिथि को (ग्रन्थ दूसरे मास भी देता है); दोनों ज्ञात न हों तो जिस दिन व्यक्ति घर से गया या जिस दिन समाचार मिला, और कुछ भी ज्ञात न हो तो मार्गशीर्ष या माघ की अमावस्या। निर्णयसिन्धु भविष्य पुराण का वचन देता है: जिसे मृत्यु का दिन ज्ञात न हो, वह अमावस्या को श्राद्ध करे (‘मृताहं यो न जानाति ... तेन कार्यममावास्यां श्राद्धम्’)।" },
  { en: "Sources: Dharmasindhu 3 (uttarardha), kshayaha-ajnana; Nirnaya Sindhu 3 (uttarardha), p. 337.", hi: "स्रोत: धर्मसिन्धु ३ (उत्तरार्ध), क्षयाहाज्ञान; निर्णयसिन्धु ३ (उत्तरार्ध), पृ. ३३७।" }])}
${rule({ en: "Where families differ", hi: "जहाँ कुलों में भेद है" }, [
  { en: "Many families, especially outside India, also remember the day on the Gregorian anniversary; the texts read here use the lunar date only (popular practice). Whether the shraddha is parvana or ekoddishta, which day is taken when the tithi misses every afternoon, and the first year’s rites differ by family and region. The first year has its own monthly rites, which your priest will guide.", hi: "अनेक परिवार, विशेषकर भारत से बाहर, ग्रेगोरियन वर्षगाँठ पर भी स्मरण करते हैं; यहाँ पढ़े ग्रन्थ केवल चान्द्र तिथि लेते हैं (लोक-प्रचलित)। श्राद्ध पार्वण हो या एकोद्दिष्ट, जब तिथि किसी अपराह्न में न आए तो कौन-सा दिन लें, और पहले वर्ष के कर्म, ये कुल और क्षेत्र के अनुसार भिन्न हैं। पहले वर्ष के अपने मासिक कर्म हैं, जिनमें पुरोहित मार्गदर्शन करेंगे।" }])}
${CHECK}
</div>
<p class="note">${L("Please confirm the day with your family priest.", "कृपया दिन की पुष्टि अपने कुल-पुरोहित से कर लें।")} <a href="/sanskar/antyeshti/">${L("Antyeshti", "अन्त्येष्टि")}</a> · <a href="/vrat/#amavasya">${L("Amavasya", "अमावस्या")}</a> · <a href="/sanskar/">${L("All samskaras", "सभी संस्कार")}</a></p>
</div>` });

  page({ path: "/sanskar/janma-tithi/", title: { en: "Hindu birthday: janma tithi calculator", hi: "जन्म-तिथि: हिन्दू जन्मदिन" }, active: "/puja/", scripts: TOOL_SCRIPTS.concat("/assets/family.js"),
    desc: "Find your janma tithi (the lunar date of birth: month, paksha and tithi) and its Gregorian date in each of the next ten years, with the birth star, by the Dharmasindhu's rule. Worked out in your browser.",
    body: `
<div class="wrap sk-wrap" data-sk-tool="janma">${crumbs([["/sanskar/", SANSKAR], [null, { en: "Hindu birthday", hi: "जन्म-तिथि" }]])}
<header class="page-head noprint"><h1>${L("Hindu birthday (janma tithi)", "जन्म-तिथि (हिन्दू जन्मदिन)")}</h1><p>${L("The Hindu birthday falls on the tithi of birth in the month of birth, so its Gregorian date moves each year. Enter the date, time and place of birth.", "हिन्दू जन्मदिन जन्म के मास में जन्म-तिथि को होता है, इसलिए उसकी ग्रेगोरियन तारीख़ हर वर्ष बदलती है। जन्म की तिथि, समय और स्थान भरें।")}</p></header>
<div class="kgrid noprint">${birthForm("janma")}
<aside class="khow"><h2>${L("How the day is found", "दिन कैसे निकलता है")}</h2><ol>
<li>${L("The tithi and lunar month at the moment of birth.", "जन्म के क्षण की तिथि और चान्द्र मास।")}</li>
<li>${L("Each year, the day of that tithi in that month on which it meets the birth star; else the day it holds at sunrise for more than three muhurtas; else the day before.", "हर वर्ष उस मास में उस तिथि का वह दिन जिस दिन वह जन्म-नक्षत्र से मिले; नहीं तो वह दिन जिस दिन सूर्योदय पर तीन मुहूर्त से अधिक रहे; नहीं तो उससे पहला दिन।")}</li>
<li>${L("In a year with a leap month of the same name, the regular month.", "जिस वर्ष उसी नाम का अधिक मास हो, उस वर्ष शुद्ध मास।")}</li></ol></aside></div>
${out}
<div class="sk-rules">
${rule({ en: "The rule", hi: "नियम" }, [
  { en: "The Dharmasindhu (vardhapana, the birthday rite): in the first year it is done every month on the tithi of birth, and after that every year on the tithi of birth. When the tithi touches two days, the day on which it meets the birth star is taken; if the star is on both days or on neither, the day on which the tithi holds at sunrise for more than three muhurtas, and if less than three, the earlier day. When the month of birth is a leap month, the yearly rite is in the regular month, not the leap month. The Nirnaya Sindhu says the tithi of birth is the one at sunrise (‘अत्र जन्मतिथिरौदयिकी ग्राह्या’).", hi: "धर्मसिन्धु (वर्धापन): पहले वर्ष हर मास जन्म-तिथि को, उसके बाद हर वर्ष जन्म-तिथि को। तिथि दो दिनों में हो तो वह दिन जिस दिन वह जन्म-नक्षत्र से मिले; नक्षत्र दोनों दिन हो या किसी दिन न हो, तो वह दिन जिस दिन सूर्योदय पर तिथि तीन मुहूर्त से अधिक रहे, और तीन से कम हो तो पहला दिन। जन्म का मास अधिक मास हो तो वार्षिक विधि शुद्ध मास में, अधिक में नहीं। निर्णयसिन्धु कहता है कि जन्म-तिथि सूर्योदय की ली जाती है (‘अत्र जन्मतिथिरौदयिकी ग्राह्या’)।" }],
  [{ sa: "वर्षोत्तरं प्रत्यब्दं जन्मतिथौ कार्यः। तिथिद्वैधे यत्र जन्मर्क्षयोगः सा ग्राह्या। दिनद्वये जन्मनक्षत्रयोगसत्त्वासत्त्वयोरौदयिकी त्रिमुहूर्ताधिका ग्राह्या, त्रिमुहूर्तन्यूनत्वे पूर्वा। जन्ममासस्याधिमासत्वे शुद्धमासे प्रत्याब्दिकवर्धापनविधिर्न त्वधिके।",
     m: { en: "‘After the first year, every year on the tithi of birth. When the tithi is on two days, the one with the birth star is taken. When the birth star is on both days or on neither, the tithi at sunrise lasting more than three muhurtas; if less than three, the earlier. When the month of birth is a leap month, the yearly rite is in the regular month, not the leap month.’", hi: "‘पहले वर्ष के बाद हर वर्ष जन्म-तिथि को। तिथि दो दिन हो तो जिस दिन जन्म-नक्षत्र हो वह। जन्म-नक्षत्र दोनों दिन हो या किसी दिन न हो, तो सूर्योदय की तिथि जो तीन मुहूर्त से अधिक रहे; तीन से कम हो तो पहली। जन्म का मास अधिक हो तो वार्षिक वर्धापन शुद्ध मास में, अधिक में नहीं।’" },
     src: S("Dharmasindhu 3 (purvardha), vardhapana, Nirnaya Sagar Press 1888, p. 217", "धर्मसिन्धु ३ (पूर्वार्ध), वर्धापनविधि, निर्णयसागर प्रेस १८८८, पृ. २१७", U.ds) }])}
${rule({ en: "How the day is kept", hi: "जन्मदिन कैसे मनाया जाता है" }, [
  { en: "The Dharmasindhu and the Nirnaya Sindhu describe a puja on this day: the family deity, the birth star, the parents, Prajapati, the Sun, Ganesha, Markandeya, Vyasa, Parashurama, Ashvatthama, Kripa, Bali, Prahlada, Hanuman and Vibhishana, and Shashthi with curd and rice; a prayer to Markandeya for long life; then a drink of milk with sesame and jaggery. On the day one avoids cutting the hair and nails, intercourse, travel, meat, quarrels and violence (‘खण्डने नखकेशानां मैथुनाध्वागमौ तथा। आमिषं कलहं हिंसां वर्षवृद्धौ विवर्जयेत्’, Skanda Purana, quoted in the Nirnaya Sindhu).", hi: "धर्मसिन्धु और निर्णयसिन्धु इस दिन की पूजा बताते हैं: कुलदेवता, जन्म-नक्षत्र, माता-पिता, प्रजापति, सूर्य, गणेश, मार्कण्डेय, व्यास, परशुराम, अश्वत्थामा, कृप, बलि, प्रह्लाद, हनुमान और विभीषण, और दही-भात से षष्ठी; दीर्घायु के लिए मार्कण्डेय की प्रार्थना; फिर तिल और गुड़ मिला दूध पीना। इस दिन केश और नख काटना, मैथुन, यात्रा, मांस, कलह और हिंसा से बचा जाता है (‘खण्डने नखकेशानां मैथुनाध्वागमौ तथा। आमिषं कलहं हिंसां वर्षवृद्धौ विवर्जयेत्’, स्कन्द पुराण, निर्णयसिन्धु में उद्धृत)।" }],
  [{ sa: "चिरंजीवी यथा त्वं भो भविष्यामि तथा मुने ।\nरूपवान्वित्तवांश्चैव श्रिया युक्तश्च सर्वदा ॥\nमार्कण्डेय नमस्तेऽस्तु सप्तकल्पान्तजीवन ।\nआयुरारोग्यसिद्ध्यर्थं प्रसीद भगवन्मुने ॥",
     m: { en: "‘As you are long-lived, O sage, so may I be, and always comely, prosperous and blessed. Salutation to you, Markandeya, who live to the end of seven kalpas; be gracious, revered sage, for long life and health.’", hi: "‘हे मुनि, जैसे आप चिरंजीवी हैं वैसे मैं भी होऊँ, और सदा रूपवान, धनवान और श्री से युक्त रहूँ। सात कल्पों तक जीनेवाले मार्कण्डेय, आपको नमस्कार; हे भगवन् मुनि, आयु और आरोग्य के लिए प्रसन्न हों।’" },
     src: S("Dharmasindhu 3 (purvardha), vardhapana; Nirnaya Sindhu 3 (purvardha), p. 189", "धर्मसिन्धु ३ (पूर्वार्ध), वर्धापन; निर्णयसिन्धु ३ (पूर्वार्ध), पृ. १८९", U.ns) }])}
${rule({ en: "Where families differ", hi: "जहाँ कुलों में भेद है" }, [
  { en: "Most families keep the Gregorian birthday for everyday use and the janma tithi for the puja (popular practice). In parts of south India the birthday is kept on the day of the birth star in the solar month of birth (regional tradition); the Dharmasindhu’s rule above uses the star only to choose between two days.", hi: "अधिकतर परिवार रोज़मर्रा के लिए ग्रेगोरियन जन्मदिन और पूजा के लिए जन्म-तिथि रखते हैं (लोक-प्रचलित)। दक्षिण भारत के कुछ भागों में जन्मदिन जन्म के सौर मास में जन्म-नक्षत्र के दिन मनाया जाता है (क्षेत्रीय परम्परा); ऊपर का धर्मसिन्धु का नियम नक्षत्र का उपयोग केवल दो दिनों में से एक चुनने के लिए करता है।" }])}
${CHECK.replace("<details", "<details data-for=\"janma\"")}
</div>
<p class="note">${L("Please confirm with your family priest.", "कृपया अपने कुल-पुरोहित से पुष्टि कर लें।")} <a href="/sanskar/namakshar/">${L("Name syllables", "नामाक्षर")}</a> · <a href="/kundli/">${L("Make a kundli", "कुण्डली बनाएँ")}</a> · <a href="/sanskar/">${L("All samskaras", "सभी संस्कार")}</a></p>
</div>` });

  /* ---------- name syllables ---------- */
  const NAKS = [["Ashvini", "अश्विनी"], ["Bharani", "भरणी"], ["Krittika", "कृत्तिका"], ["Rohini", "रोहिणी"], ["Mrigashira", "मृगशिरा"], ["Ardra", "आर्द्रा"], ["Punarvasu", "पुनर्वसु"],
    ["Pushya", "पुष्य"], ["Ashlesha", "आश्लेषा"], ["Magha", "मघा"], ["Purva Phalguni", "पूर्वाफाल्गुनी"], ["Uttara Phalguni", "उत्तराफाल्गुनी"], ["Hasta", "हस्त"], ["Chitra", "चित्रा"],
    ["Swati", "स्वाति"], ["Vishakha", "विशाखा"], ["Anuradha", "अनुराधा"], ["Jyeshtha", "ज्येष्ठा"], ["Mula", "मूल"], ["Purva Ashadha", "पूर्वाषाढ़ा"], ["Uttara Ashadha", "उत्तराषाढ़ा"],
    ["Shravana", "श्रवण"], ["Dhanishta", "धनिष्ठा"], ["Shatabhisha", "शतभिषा"], ["Purva Bhadrapada", "पूर्वभाद्रपद"], ["Uttara Bhadrapada", "उत्तरभाद्रपद"], ["Revati", "रेवती"]];
  const RASHI = [["Mesha", "मेष"], ["Vrishabha", "वृषभ"], ["Mithuna", "मिथुन"], ["Karka", "कर्क"], ["Simha", "सिंह"], ["Kanya", "कन्या"], ["Tula", "तुला"], ["Vrishchika", "वृश्चिक"], ["Dhanu", "धनु"], ["Makara", "मकर"], ["Kumbha", "कुम्भ"], ["Meena", "मीन"]];
  const table = NAMA ? `<div class="sk-tablewrap" tabindex="0" role="region" aria-label="Table"><table class="sk-table sk-nama"><thead><tr><th scope="col">${L("Nakshatra", "नक्षत्र")}</th>${[1, 2, 3, 4].map((p) => `<th scope="col">${L(`Pada ${p}`, `${p} चरण`)}</th>`).join("")}</tr></thead><tbody>${NAKS.map((n, i) => {
    const s = NAMA.syllables(i);
    return `<tr id="nk-${i}"><td><b>${L(esc(n[0]), esc(n[1]))}</b></td>${s.map((x, p) => `<td><span lang="sa" class="sk-sy">${esc(x.d)}</span> <span class="l-en sk-r">${esc(x.r)}</span><small>${L(esc(RASHI[NAMA.rashiOf(i, p + 1)][0]), esc(RASHI[NAMA.rashiOf(i, p + 1)][1]))}</small></td>`).join("")}</tr>`;
  }).join("")}</tbody></table></div>
<p class="small muted">${L(`The table in the texts counts 28 stars, with Abhijit between Uttara Ashadha and Shravana, and gives Abhijit the syllables ${NAMA.ABHIJIT.map((x) => `<span lang="sa">${esc(x.d)}</span>`).join(" ")}; in the usual 27-star reckoning these four belong to no pada.`, `ग्रन्थों की सारणी २८ नक्षत्र गिनती है, उत्तराषाढ़ा और श्रवण के बीच अभिजित् सहित, और अभिजित् को ${NAMA.ABHIJIT.map((x) => `<span lang="sa">${esc(x.d)}</span>`).join(" ")} अक्षर देती है; सामान्य २७ नक्षत्रों की गणना में ये चार किसी चरण के नहीं हैं।`)}</p>` : "";

  page({ path: "/sanskar/namakshar/", title: { en: "Name syllables by nakshatra (namakshar)", hi: "नक्षत्र के नाम-अक्षर (नामाक्षर)" }, active: "/puja/", scripts: TOOL_SCRIPTS,
    desc: "The syllables traditionally given to each pada of the 27 nakshatras, for the first sound of a child's name, from the shatapada chakra of Narapati's Svarodaya as quoted in the commentary on Muhurta Chintamani. Enter birth details or choose the nakshatra and pada.",
    body: `
<div class="wrap sk-wrap" data-sk-tool="nama">${crumbs([["/sanskar/", SANSKAR], [null, { en: "Name syllables", hi: "नामाक्षर" }]])}
<header class="page-head noprint"><h1>${L("Name syllables of the birth star", "जन्म-नक्षत्र के नाम-अक्षर")}</h1><p>${L("Each nakshatra has four padas, and each pada a syllable with which the child’s name may begin. Enter the birth details, or choose the nakshatra and pada if you know them. The page gives the syllables; it does not suggest names.", "हर नक्षत्र के चार चरण हैं, और हर चरण का एक अक्षर, जिससे बालक का नाम आरम्भ हो सकता है। जन्म का विवरण भरें, या नक्षत्र और चरण ज्ञात हों तो चुनें। पृष्ठ अक्षर बताता है; नाम नहीं सुझाता।")}</p></header>
<div class="kgrid noprint">${birthForm("nama")}
<div class="kside"><form class="kform sk-pick" data-sk-pick novalidate><h2>${L("Or choose the nakshatra", "या नक्षत्र चुनें")}</h2>
<div class="krow">${field("Nakshatra", "नक्षत्र", `<select name="nak"></select>`)}${field("Pada", "चरण", `<select name="pada"></select>`)}</div>
<div class="kbtns"><button type="submit" class="btn">${L("Show the syllables", "अक्षर दिखाएँ")}</button></div></form></div></div>
${out}
<div class="sk-rules">
<section class="sk-sec" id="table"><h2 class="sec-title">${L("The syllables of the 108 padas", "१०८ चरणों के अक्षर")}</h2>${table}</section>
${rule({ en: "Where the table comes from", hi: "सारणी कहाँ से है" }, [
  { en: "The shatapada chakra of Narapati’s Svarodaya (12th century) builds the syllables: the twenty groups अ व क ह ड, म ट प र त, न य भ ज ख, ग स द च ल each take the five vowels a, i, u, e, o, three more letters follow the syllables कु, पु, भु, दु (घ ङ छ, ष ण ठ, ध फ ढ, थ झ ञ), and they are given four to each pada from Krittika, with Abhijit (112 in all). The commentary on the Muhurta Chintamani (Govinda’s Piyushadhara, 1603, on 5.11) quotes the same table as a verse beginning ‘चूचेचोला पदेऽश्विभे लीलूलेलो यमस्य भे’, says the name is to begin with the syllable of the birth pada, and ends: ‘ज्ञेया मेषादिराशीनां नवभिर्नवभिः पदैः’, nine padas make each sign from Mesha.", hi: "नरपति के स्वरोदय (१२वीं शताब्दी) का शतपद चक्र ये अक्षर बनाता है: अ व क ह ड, म ट प र त, न य भ ज ख, ग स द च ल के बीस वर्ण अ इ उ ए ओ पाँच स्वरों से जुड़ते हैं, कु, पु, भु, दु के बाद तीन-तीन वर्ण और आते हैं (घ ङ छ, ष ण ठ, ध फ ढ, थ झ ञ), और ये कृत्तिका से हर चरण को चार-चार दिए जाते हैं, अभिजित् सहित (कुल ११२)। मुहूर्तचिन्तामणि की टीका (गोविन्द की पीयूषधारा, १६०३, ५.११ पर) यही सारणी ‘चूचेचोला पदेऽश्विभे लीलूलेलो यमस्य भे’ से आरम्भ होनेवाले श्लोक में देती है, कहती है कि नाम जन्म-चरण के अक्षर से आरम्भ हो, और अन्त में: ‘ज्ञेया मेषादिराशीनां नवभिर्नवभिः पदैः’, मेष से हर राशि नौ चरणों की।" },
  { en: "The letters are fixed by the chakra; the length of the vowels is not. The verse lengthens vowels for its metre (चू, ली, मा), Narapati writes them short, and printed tables differ (कु or कू, ध or धा). The spelling here is the one the kundli page on this site uses, so both pages show the same syllables.", hi: "अक्षर चक्र से निश्चित हैं; स्वर की मात्रा नहीं। श्लोक छन्द के लिए स्वर दीर्घ करता है (चू, ली, मा), नरपति उन्हें ह्रस्व लिखते हैं, और छपी सारणियों में भेद है (कु या कू, ध या धा)। यहाँ की वर्तनी वही है जो इस साइट के कुण्डली पृष्ठ पर है, ताकि दोनों पृष्ठ एक ही अक्षर दिखाएँ।" }])}
${rule({ en: "Other practice", hi: "दूसरी रीति" }, [
  { en: "The Dharmasindhu prefers a star name made from the nakshatra itself (Ashvayuj for Ashvini, Rauhina for Rohini) and says the syllable chakra is not supported by most of the older texts; it also gives a name for each month and speaks of a name of the family deity and an everyday name. The commentary on the Muhurta Chintamani reports that some keep the birth-star name secret and give another name for daily use (‘जन्मनाम तु गोपयेत्’). Families and regions follow different tables and customs; follow your family priest.", hi: "धर्मसिन्धु नक्षत्र से ही बने नाम (अश्विनी के लिए अश्वयुक्, रोहिणी के लिए रौहिण) को उचित मानता है और कहता है कि अक्षर-चक्र को अधिकतर प्राचीन ग्रन्थों का समर्थन नहीं; वह हर मास का नाम भी देता है, और कुलदेवता के नाम और व्यवहार के नाम की बात करता है। मुहूर्तचिन्तामणि की टीका बताती है कि कुछ लोग जन्म-नक्षत्र का नाम गुप्त रखकर रोज़ के लिए दूसरा नाम रखते हैं (‘जन्मनाम तु गोपयेत्’)। कुलों और क्षेत्रों में भिन्न सारणियाँ और रीतियाँ हैं; अपने कुल-पुरोहित का मार्गदर्शन लें।" },
  { en: "Sources: Narapatijayacharya Svarodaya, shatapada chakra (Khemaraja, Bombay 1946); Muhurta Chintamani 5.11 with the Piyushadhara (Nirnaya Sagar Press); Dharmasindhu 3, namakarana (Nirnaya Sagar Press 1888).", hi: "स्रोत: नरपतिजयचर्या स्वरोदय, शतपद चक्र (खेमराज, बम्बई १९४६); मुहूर्तचिन्तामणि ५.११, पीयूषधारा सहित (निर्णयसागर प्रेस); धर्मसिन्धु ३, नामकरण (निर्णयसागर प्रेस १८८८)।" }])}
</div>
<p class="note"><a href="/sanskar/namakarana/">${L("The naming rite (namakarana)", "नामकरण संस्कार")}</a> · <a href="/kundli/">${L("Make a kundli", "कुण्डली बनाएँ")}</a> · <a href="/sanskar/">${L("All samskaras", "सभी संस्कार")}</a></p>
</div>` });

  /* ---------- search ---------- */
  INDEX.push({ u: "/sanskar/", k: "page", g: "", en: "Sanskar: the sixteen samskaras", hi: "संस्कार: सोलह संस्कार",
    x: "samskara samskaras sanskar sanskara sixteen samskaras 16 sanskar solah sanskar hindu rites of passage garbhadhana namkaran mundan upanayan janeu vivah antyeshti संस्कार सोलह संस्कार षोडश संस्कार" });
  for (const x of SK.items.concat(SK.antyeshti)) INDEX.push({ u: href(x), k: "page", g: "", en: `${x.t.en} (samskara)`, hi: `${x.t.hi} (संस्कार)`, x: [x.short.en, x.short.hi, x.sa, x.id].join(" ") });
  INDEX.push({ u: "/sanskar/namakarana/", k: "page", g: "", en: "Namkaran: the naming ceremony", hi: "नामकरण संस्कार", x: "namkaran namakaran naming ceremony baby naming नामकरण नामकरण संस्कार" });
  INDEX.push({ u: "/sanskar/chudakarana/", k: "page", g: "", en: "Mundan: the first haircut", hi: "मुण्डन संस्कार", x: "mundan mundan sanskar chudakarana chaula first haircut tonsure मुण्डन मुंडन चूडाकरण" });
  INDEX.push({ u: "/sanskar/upanayana/", k: "page", g: "", en: "Upanayan: the sacred thread ceremony", hi: "उपनयन (जनेऊ) संस्कार", x: "upanayan upanayana janeu sacred thread ceremony yajnopavita उपनयन जनेऊ यज्ञोपवीत" });
  INDEX.push({ u: "/sanskar/shraddha/", k: "tool", g: "", en: "Shraddha date finder (tithi of death)", hi: "श्राद्ध-तिथि (मृत्यु-तिथि)",
    x: "shraddha date shradh date shraddh tithi kab hai death anniversary tithi annual shraddha barsi pitru paksha mahalaya tithi of death shraddha calculator श्राद्ध तिथि श्राद्ध कब है मृत्यु तिथि बरसी पितृपक्ष महालय वार्षिक श्राद्ध" });
  INDEX.push({ u: "/sanskar/janma-tithi/", k: "tool", g: "", en: "Hindu birthday (janma tithi)", hi: "जन्म-तिथि (हिन्दू जन्मदिन)",
    x: "hindu birthday janma tithi janam tithi lunar birthday tithi birthday vardhapana जन्म तिथि जन्मतिथि हिन्दू जन्मदिन वर्षगाँठ वर्धापन" });
  INDEX.push({ u: "/sanskar/namakshar/", k: "tool", g: "", en: "Name syllables by nakshatra (namakshar)", hi: "नक्षत्र नाम अक्षर (नामाक्षर)",
    x: "name by nakshatra baby name letter nakshatra name syllable namakshar naam akshar rashi name first letter नक्षत्र नाम अक्षर नामाक्षर नाम का पहला अक्षर राशि नाम" });
}
