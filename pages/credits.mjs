/* /credits/: for every aarti, stotra, stuti, chalisa, paath and Vedic text: the composer, the free sources the wording was taken from
   (with licence), the sources only read to check, and what was done. Data: each text's `credit` (src/*.js or src/credits-existing.js). */
export default function (H) {
  const { page, L, Lo, esc, crumbs, crSrc, crCheck, url, ALL, KINDS, TEXT_KINDS, GODS, devNum } = H;
  const kinds = TEXT_KINDS.filter((k) => ALL.some((t) => t.kind === k));
  const withCr = ALL.filter((t) => t.credit), without = ALL.filter((t) => !t.credit);
  const multi = withCr.filter((t) => t.credit.checked && t.credit.checked.length).length;
  const row = (t) => {
    const c = t.credit, ck = crCheck(t);
    const srcs = c ? (c.text || []).map((e) => crSrc(e, true)).join("<br>") : "";
    return `<li class="cr-row" data-id="${t.id}" data-s="${esc([t.t.en, t.t.hi, GODS[t.god].en, GODS[t.god].hi, c && c.author ? c.author.en + " " + c.author.hi : ""].join(" "))}">
    <h3><a href="${url.text(t.id)}">${Lo(t.t)}</a></h3>
    <p class="cr-meta">${Lo(GODS[t.god])}${t.form ? ` · ${Lo(t.form)}` : ""}${ck ? ` · ${Lo(ck)}` : ""}</p>
    ${c ? `<p class="cr-by">${c.author ? Lo(c.author) : L("Anonymous, traditional", "अज्ञात, परम्परागत")}</p><p class="cr-src">${srcs}</p>` : `<p class="cr-src">${L("Popular traditional version; see the note on the text’s page.", "प्रचलित पारम्परिक रूप; पाठ के पृष्ठ पर टिप्पणी देखें।")}</p>`}
  </li>`;
  };
  const sections = kinds.map((k) => { const xs = ALL.filter((t) => t.kind === k); return `<section class="cr-sec" id="${k}"><h2 class="sec-title">${Lo(KINDS[k].pl)} <small>${L(String(xs.length), devNum(xs.length))}</small></h2><ul class="cr-list">${xs.map(row).join("")}</ul></section>`; }).join("");
  page({ path: "/credits/", title: { en: "Credits for every text", hi: "हर पाठ का श्रेय" }, desc: "Composer, free source, licence and checks for every prayer on Mantra Sangraha.", bodyClass: "credits-page", body: `
<div class="wrap">${crumbs([["/about/", { en: "About", hi: "परिचय" }], [null, { en: "Credits", hi: "श्रेय" }]])}
<header class="page-head"><h1>${L("Credits for every text", "हर पाठ का श्रेय")}</h1>
<p>${L("Who composed each prayer, which free source its wording was taken from, under what licence, and what was checked.", "हर पाठ किसने रचा, उसके शब्द किस मुक्त स्रोत से लिए गए, किस लाइसेंस के अधीन, और क्या जाँचा गया।")}</p></header>
<div class="prose cr-intro">
<p>${L(`${withCr.length} of ${ALL.length} texts have a full credit below${without.length ? `; the other ${without.length} are popular versions and say so on their own page` : ""}. ${multi} were compared with a second source.`, `${devNum(ALL.length)} में से ${devNum(withCr.length)} पाठों का पूरा श्रेय नीचे दिया गया है${without.length ? `; शेष ${devNum(without.length)} प्रचलित रूप हैं और अपने पृष्ठ पर यह लिखा है` : ""}। ${devNum(multi)} को दूसरे स्रोत से मिलाया गया।`)}</p>
<h2>${L("How texts are taken", "पाठ कैसे लिए जाते हैं")}</h2>
<ul>
<li>${L("Wording is copied only from sources that are free to use: Sanskrit, Hindi and English Wikisource (a CC BY-SA 4.0 transcription of a work in the public domain), and scans of printed editions that are in the public domain in India.", "शब्द केवल उन स्रोतों से लिए जाते हैं जिनका उपयोग मुक्त है: संस्कृत, हिन्दी और अंग्रेज़ी विकिस्रोत (सार्वजनिक कृति की सीसी बाय-एसए ४.० लिप्यन्तरण) और वे छपे संस्करण जो भारत में सार्वजनिक हो चुके हैं।")}</li>
<li>${L("Other sites and copyrighted editions are read only to find errors. Nothing is copied from them, and a text that appears only on such sites is left out.", "अन्य साइटें और कॉपीराइट वाले संस्करण केवल त्रुटि खोजने के लिए पढ़े जाते हैं। उनसे कुछ नहीं लिया जाता, और जो पाठ केवल ऐसी साइटों पर मिलता है उसे छोड़ दिया जाता है।")}</li>
<li>${L("“Compared with another source” means a second, independent witness was read line by line and certain slips were fixed. “Single source” means one transcription whose verse count was checked against its own numbering.", "“दूसरे स्रोत से मिलाया गया” का अर्थ है कि दूसरे स्वतंत्र पाठ को पंक्ति-पंक्ति पढ़ा गया और निश्चित भूलें सुधारी गईं। “एक ही स्रोत” का अर्थ है कि एक ही प्रतिलिपि है, जिसकी श्लोक-संख्या उसी की क्रम-संख्या से जाँची गई।")}</li>
<li>${L("Hindi and English descriptions are our own words. Meanings quoted from a public-domain translation are credited on the text’s page. Wording of aartis varies by region; the version shown is the one in the source named.", "हिन्दी और अंग्रेज़ी विवरण हमारे अपने शब्दों में हैं। सार्वजनिक अनुवाद से लिए गए अर्थ पाठ के पृष्ठ पर श्रेय सहित हैं। आरतियों के शब्द क्षेत्र के अनुसार बदलते हैं; यहाँ वही रूप है जो नामित स्रोत में है।")}</li>
<li>${L("Found a mistake or a better free source? Tell us from the About page.", "कोई भूल या बेहतर मुक्त स्रोत मिला? परिचय पृष्ठ से बताइए।")} <a href="/about/#feedback">${L("Feedback", "सुझाव")}</a></li>
</ul></div>
<nav class="cr-nav" aria-label="Sections">${kinds.map((k) => `<a href="#${k}">${Lo(KINDS[k].pl)}</a>`).join("")}</nav>
${sections}
</div>` });
}
