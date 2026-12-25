// /learn/by-heart/: the texts a reader is learning by heart, with what is due today (assets/heart.js), and short texts to begin with.
export default function (H) {
  const { page, L, Lo, crumbs, INDEX, TEXT, MANTRA, W, devNum, url, csec } = H;
  // short, well-known texts to begin with: number of verses from the data
  const start = ["bhajan-raghupati-raghav", "achyutashtakam", "bilvashtakam", "hanuman-chalisa", "bhavani-ashtakam", "shiva-tandava-stotram"].map((id) => TEXT[id]).filter(Boolean);
  const row = (t) => `<li><a href="${url.text(t.id)}#heart"><b>${Lo(t.t)}</b> <small>${L(`${t.v.length} verses`, `${devNum(t.v.length)} पद`)}</small></a></li>`;
  page({
    path: "/learn/by-heart/",
    title: { en: "Learn a prayer by heart", hi: "कण्ठस्थ करें" },
    desc: "Learn a chalisa, stotra or a chapter of the Gita by heart, one verse at a time: the words are hidden step by step, and each verse returns for repeating after 1, 3, 7, 16 and 35 days.",
    active: "/prayers/",
    scripts: ["/assets/heart.js"],
    body: `
<div class="wrap narrow">${crumbs([["/prayers/", { en: "Prayers", hi: "पाठ" }], [null, { en: "By heart", hi: "कण्ठस्थ" }]])}
<header class="page-head"><h1>${L("Learn by heart", "कण्ठस्थ करें")}</h1>
<p>${L("One verse at a time. The words are hidden step by step until you can say the whole verse, and it comes back for repeating so that it stays.", "एक बार में एक पद। शब्द धीरे-धीरे छिपते जाते हैं, जब तक आप पूरा पद न बोल लें; फिर वह दोहराने के लिए लौटता है, ताकि याद बना रहे।")}</p></header>
<ul class="hr-list" data-heart-list hidden></ul>
<section data-heart-start>
<h2 class="sec-title">${L("A text to begin with", "किससे आरम्भ करें")}</h2>
<ul class="vlinks hr-first">${start.map(row).join("")}<li><a href="/gita/12/#heart"><b>${L("Gita, chapter 12", "गीता, अध्याय १२")}</b> <small>${L("20 verses", "२० श्लोक")}</small></a></li></ul>
</section>
${csec("How it works", "यह कैसे चलता है")}
<ol class="hr-steps">
<li>${L("Open any text and press <b>By heart</b> in its toolbar. It begins at the verse you have tapped, or at the first you have not learnt.", "कोई भी पाठ खोलें और उसकी पट्टी में <b>कण्ठस्थ</b> दबाएँ। आपने जो पद चुना है वहीं से, या पहले बचे पद से आरम्भ होगा।")}</li>
<li>${L("Read the verse aloud. Then hide some of it: first only the first syllable of each word is left, then the first word of each line, then nothing.", "पद को बोलकर पढ़ें। फिर छिपाएँ: पहले हर शब्द का पहला अक्षर रहता है, फिर हर पंक्ति का पहला शब्द, फिर कुछ नहीं।")}</li>
<li>${L("Say it, show the verse, and check yourself. A verse you know returns after 1, 3, 7, 16 and 35 days; one you do not know yet returns tomorrow.", "बोलें, पद दिखाएँ और स्वयं जाँचें। याद पद १, ३, ७, १६ और ३५ दिन बाद लौटता है; जो अभी याद नहीं, वह कल लौटता है।")}</li>
<li>${L("If you miss some days, the verses simply wait. The list is kept in this browser and is not sent anywhere.", "कुछ दिन छूट जाएँ तो पद बस प्रतीक्षा करते हैं। सूची इसी ब्राउज़र में रहती है, कहीं भेजी नहीं जाती।")}</li></ol>
<p>${L("For the sounds of the letters, see <a href=\"/learn/\">Read Devanagari</a>.", "अक्षरों के उच्चारण के लिए <a href=\"/learn/\">देवनागरी पढ़ना</a> देखें।")}</p>
</div>`
  });
  INDEX.push({ u: "/learn/by-heart/", k: "tool", g: "", en: "Learn a prayer by heart, a verse at a time", hi: "कण्ठस्थ करें: एक-एक पद",
    x: "memorise memorize learn by heart kanthastha remember recite from memory children bachche chalisa stotra gita shloka yaad karna याद करना कण्ठस्थ कंठस्थ रटना बच्चों को श्लोक सिखाना स्मरण" });
}
