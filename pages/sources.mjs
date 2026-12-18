/* /sources/: a searchable directory of authentic Hindu sources online (mathas, teachers, archives and
   scripture repositories), from data/sources_catalog.json. Read at build time in build.mjs (H.SOURCES);
   the catalog is not published as a file. Filtering and type chips reuse app.js's [data-filter] /
   [data-ftag] pattern over one [data-list]. */
export default function (H) {
  const { page, L, Lo, Ln, devNum, esc, crumbs, INDEX, SOURCES } = H;
  if (!SOURCES || !SOURCES.length) return;
  const TITLE = { en: "Sources online", hi: "ऑनलाइन स्रोत" };

  // tradition strings of the catalog, in Hindi (Devanagari only in Hindi mode)
  const TRAD = {
    "Advaita (Smarta)": "अद्वैत (स्मार्त)",
    "General (Sanatana Dharma)": "सामान्य (सनातन धर्म)",
    "General (Text Archives)": "सामान्य (पाठ-संग्रह)",
    "Shaiva (Kashmir)": "शैव (कश्मीर)",
    "Shaiva (Siddhanta)": "शैव (सिद्धान्त)",
    "Shakta": "शाक्त",
    "Vaishnava (Gaudiya)": "वैष्णव (गौड़ीय)",
    "Vaishnava (General)": "वैष्णव (सामान्य)",
    "Vaishnava (Madhva)": "वैष्णव (माध्व)",
    "Vaishnava (Sri Vaishnava)": "वैष्णव (श्री वैष्णव)",
    "Vaishnava (Pushtimarg)": "वैष्णव (पुष्टिमार्ग)",
    "Vaishnava (Nimbarka)": "वैष्णव (निम्बार्क)",
    "Vaishnava (Swaminarayan)": "वैष्णव (स्वामिनारायण)",
    "Vaishnava (Assamese)": "वैष्णव (असमिया)",
    "Vaishnava (Odia)": "वैष्णव (ओड़िया)",
    "Virashaiva (Lingayat)": "वीरशैव (लिंगायत)",
    "Yoga (Krishnamacharya)": "योग (कृष्णमाचार्य)",
    "Integral Yoga (Sri Aurobindo)": "पूर्ण योग (श्री अरविन्द)"
  };
  // what kind of resource each type is
  const TYPE = {
    text: { en: "Text", hi: "पाठ" },
    audio: { en: "Audio", hi: "ऑडियो" },
    video: { en: "Video", hi: "वीडियो" },
    commentary: { en: "Commentary", hi: "टीका" },
    archive: { en: "Archive", hi: "संग्रह" },
    mixed: { en: "Mixed", hi: "मिश्रित" }
  };
  const TYPE_ORDER = ["text", "audio", "video", "commentary", "archive", "mixed"];
  // licence names stay close to what the sites say; Hindi gets its own wording
  const LIC = {
    "All rights reserved - link only": "सर्वाधिकार सुरक्षित - केवल कड़ी",
    "Unknown": "अज्ञात",
    "Unknown - link only": "अज्ञात - केवल कड़ी",
    "CC BY-SA 4.0": "सीसी बाय-एसए 4.0",
    "CC BY-NC 4.0": "सीसी बाय-एनसी 4.0",
    "Mixed - per item": "मिश्रित - हर मद के अनुसार",
    "Public domain texts - link only": "सार्वजनिक पाठ - केवल कड़ी",
    "Open commons - free download": "खुला कॉमन्स - निःशुल्क डाउनलोड"
  };
  const MON = [["January", "जनवरी"], ["February", "फ़रवरी"], ["March", "मार्च"], ["April", "अप्रैल"], ["May", "मई"], ["June", "जून"], ["July", "जुलाई"], ["August", "अगस्त"], ["September", "सितम्बर"], ["October", "अक्टूबर"], ["November", "नवम्बर"], ["December", "दिसम्बर"]];
  const dateOf = (iso) => { const [y, m, d] = iso.split("-").map(Number); return { en: `${d} ${MON[m - 1][0]} ${y}`, hi: `${devNum(d)} ${MON[m - 1][1]} ${devNum(y)}` }; };
  const checked = dateOf(SOURCES.find((e) => e.checked)?.checked || "2026-12-17");

  // grouped by tradition, in the order the catalog lists them
  const traditions = [...new Set(SOURCES.map((e) => e.tradition))];
  const types = TYPE_ORDER.filter((t) => SOURCES.some((e) => e.type === t));
  const card = (e) => {
    const type = TYPE[e.type] || { en: e.type, hi: e.type };
    const when = e.checked ? dateOf(e.checked) : checked;
    return `<article class="card src-item" data-tags="${esc(e.type)}" data-s="${esc([e.name, e.name_hi, e.tradition, TRAD[e.tradition] || "", type.en, type.hi, e.licence].join(" "))}">
    <p class="card-head"><span>${L(type.en, type.hi)}</span>${e.verified === false ? `<span class="src-flag">${L("unverified", "असत्यापित")}</span>` : ""}</p>
    <h3><a href="${esc(e.url)}" target="_blank" rel="noopener">${Lo({ en: e.name, hi: e.name_hi })}</a></h3>
    <p class="src-meta">${L("Licence", "लाइसेंस")}: ${L(esc(e.licence), esc(LIC[e.licence] || ""))}</p>
    ${e.verified === false ? `<p class="src-flagline">${L(`This address did not open when checked on ${when.en}.`, `जाँचने पर यह पता नहीं खुला: ${when.hi}।`)}</p>` : ""}
  </article>`;
  };
  const list = traditions.map((tr) => {
    const xs = SOURCES.filter((e) => e.tradition === tr);
    const tags = [...new Set(xs.map((e) => e.type))].join(" ");
    return `<h2 class="src-group" data-group-head data-s="${esc(tr + " " + (TRAD[tr] || ""))}" data-tags="${esc(tags)}">${Lo({ en: tr, hi: TRAD[tr] || tr })}</h2>
  ${xs.map(card).join("\n  ")}`;
  }).join("\n  ");

  INDEX.push({ u: "/sources/", k: "page", g: "", en: "Sources online: mathas, teachers, archives and scripture repositories", hi: "ऑनलाइन स्रोत: मठ, गुरु, अभिलेख और ग्रन्थ-संग्रह",
    x: "sources online authentic hindu matha monastery guru teacher archive manuscript scripture repository wikisource ऑनलाइन स्रोत मठ गुरु अभिलेख ग्रन्थ संग्रह" });

  const mail = "mailto:prathamadityasalhotra@gmail.com?subject=" + encodeURIComponent("Mantra Sangraha: a source to add");
  page({ path: "/sources/", title: TITLE, desc: "Where to read Hindu scriptures and teachings online: mathas, teachers, text archives and manuscript libraries, with the licence of each.",
    body: `
<div class="wrap">${crumbs([["/about/", { en: "About", hi: "परिचय" }], [null, TITLE]])}
<header class="page-head"><h1>${Lo(TITLE)}</h1>
<p>${L("Mathas, teachers, archives and scripture repositories that publish Hindu texts and teachings online. Each address was opened and checked; the licences are those the sites state.", "वे मठ, गुरु, अभिलेख और ग्रन्थ-संग्रह जो हिन्दू ग्रन्थ और उपदेश ऑनलाइन प्रकाशित करते हैं। हर पता खोलकर जाँचा गया है; लाइसेंस वही हैं जो साइटें बताती हैं।")}</p></header>
<div class="filters">
  <label class="search"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2"/></svg><input type="search" data-filter autocomplete="off" data-ph-en="Search a name or tradition…" data-ph-hi="नाम या परम्परा खोजें…" placeholder="Search a name or tradition…"></label>
  <div class="row"><span class="lbl">${L("Type", "प्रकार")}</span><div class="chips"><button type="button" class="chip" aria-pressed="true" data-ftag="all">${L("All", "सभी")}</button>${types.map((t) => `<button type="button" class="chip" aria-pressed="false" data-ftag="${t}">${L(TYPE[t].en, TYPE[t].hi)}</button>`).join("")}</div></div>
</div>
<div class="bar"><span>${Ln(SOURCES.length)} ${L("sources", "स्रोत")} · ${Ln(traditions.length)} ${L("traditions", "परम्पराएँ")}</span></div>
<div class="grid" data-list>
  ${list}
</div>
<p class="empty" data-empty hidden>${L("Nothing matches. Try another spelling.", "कुछ नहीं मिला। दूसरी वर्तनी आज़माएँ।")}</p>
<div class="r-fix src-more">
<details>
<summary>${L("Know an authentic source that is missing? Suggest it", "कोई प्रामाणिक स्रोत छूट गया है? सुझाइए")}</summary>
<div class="r-fixform" data-srcform>
  <label class="kf"><span>${L("Name of the source", "स्रोत का नाम")}</span><input type="text" data-src-name></label>
  <label class="kf"><span>${L("Link", "कड़ी")}</span><input type="url" data-src-url placeholder="https://"></label>
  <label class="kf"><span>${L("Tradition or language (optional)", "परम्परा या भाषा (वैकल्पिक)")}</span><input type="text" data-src-trad></label>
  <label class="kf"><span>${L("What it publishes, or how you know it is authentic (optional)", "यह क्या प्रकाशित करता है, या आपको यह प्रामाणिक कैसे लगा (वैकल्पिक)")}</span><textarea rows="3" data-src-note></textarea></label>
  <a class="btn" data-src-send href="${mail}">${L("Open the mail draft", "ईमेल का मसौदा खोलें")}</a>
  <p class="small muted">${L("Nothing is sent from this page: your mail app opens with the draft, and you send it. Sources are checked and added by the owner.", "इस पृष्ठ से कुछ नहीं भेजा जाता: आपका ईमेल ऐप मसौदे के साथ खुलता है, भेजना आपके हाथ में है। स्रोत स्वामी जाँचकर जोड़ते हैं।")}</p>
</div>
</details>
</div>
</div>` });
}
