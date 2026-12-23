/* /muhurta/: auspicious days for vivaha (marriage) and griha pravesh (house entry), for a date range and the
   saved place. The finder is assets/muhurta.js; the panchang engine is assets/panchang.js. The rules and their
   sources come from MUHURTA.md (Muhurta Chintamani, Sanskrit Wikisource); only the rules marked fully
   computable are applied. This module writes the page shell, the form, the limits note and the method. */
export default function (H) {
  const { page, L, crumbs } = H;
  const li = (en, hi) => `<li>${L(en, hi)}</li>`;
  const opt = (v, en, hi, sel) => `<option value="${v}" data-en="${en}" data-hi="${hi}"${sel ? " selected" : ""}>${en}</option>`;

  page({
    path: "/muhurta/", title: { en: "Muhurta finder", hi: "मुहूर्त खोज" }, active: "/muhurta/", bodyClass: "mh-page",
    desc: "Auspicious days for a marriage, a new house, the childhood samskaras, opening a shop or setting out: the Muhurta Chintamani rules the panchang engine can compute, for your place and date range.",
    scripts: ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/muhurta-more.js", "/assets/muhurta.js"],
    body: `<div class="wrap mh" data-mh>
${crumbs([["/puja/", { en: "Worship", hi: "पूजा" }], [null, { en: "Muhurta", hi: "मुहूर्त" }]])}
<header class="page-head"><h1>${L("Muhurta finder", "मुहूर्त खोज")}</h1><p>${L("Auspicious days for a marriage, a new house, the childhood samskaras, a shop, buying and selling, or a journey, for your place and a range of dates. It applies the rules of the Muhurta Chintamani that can be computed, and says which were not checked.", "विवाह, गृह-प्रवेश, बालक के संस्कार, दुकान, ख़रीद-बिक्री या यात्रा के शुभ दिन, आपके स्थान और चुनी हुई अवधि के लिए। इसमें मुहूर्तचिन्तामणि के वे नियम लगते हैं जो गणना से जाँचे जा सकते हैं; जो नहीं जाँचे गए, वे भी बताए गए हैं।")}</p></header>

<form class="mh-form" data-mh-form>
  <div class="mh-row">
    <label class="kf mh-act"><span>${L("Activity", "कर्म")}</span>
      <select data-mh-act>
        ${opt("vivaha", "Vivaha (marriage)", "विवाह", true)}
        ${opt("griha", "Griha pravesh (house entry)", "गृह प्रवेश")}
        ${opt("namakarana", "Namakarana (naming)", "नामकरण")}
        ${opt("annaprashana", "Annaprashana (first food)", "अन्नप्राशन")}
        ${opt("karnavedha", "Karnavedha (ear piercing)", "कर्णवेध")}
        ${opt("mundan", "Chudakarana (mundan)", "चूड़ाकरण (मुण्डन)")}
        ${opt("vidyarambha", "Vidyarambha (first letters)", "विद्यारम्भ")}
        ${opt("upanayana", "Upanayana (sacred thread)", "उपनयन")}
        ${opt("shop", "Opening a shop", "दुकान खोलना")}
        ${opt("buy", "Buying", "ख़रीद")}
        ${opt("sell", "Selling", "बिक्री")}
        ${opt("yatra", "Setting out on a journey", "यात्रा आरम्भ")}
      </select>
    </label>
    <div class="mh-dates">
      <label class="kf"><span>${L("From", "से")}</span><input type="date" data-mh-from min="1900-01-01" max="2099-12-31"></label>
      <label class="kf"><span>${L("To", "तक")}</span><input type="date" data-mh-to min="1900-01-01" max="2099-12-31"></label>
    </div>
    <label class="kf mh-place"><span>${L("Place", "स्थान")}</span><select data-mh-places></select></label>
    <button class="btn primary mh-go" type="submit">${L("Find days", "दिन खोजें")}</button>
  </div>
  <p class="mh-limit small muted">${L("Up to 120 days are checked at a time, in your browser.", "एक बार में अधिकतम १२० दिन जाँचे जाते हैं, आपके ब्राउज़र में।")}</p>
</form>

<p class="note mh-note">${L("Not checked: the lagna (ascendant), your personal kundli (birth stars, the couple’s matching) and family custom. This is not a substitute for the family purohit: the final date is set with him, your family’s tradition and the birth charts.", "जो नहीं जाँचा गया: लग्न, आपकी व्यक्तिगत कुण्डली (जन्म-नक्षत्र, कन्या-वर का मिलान) और कुल-परम्परा। यह कुल-पुरोहित का विकल्प नहीं है: अन्तिम तिथि उनके साथ, आपकी कुल-परम्परा और जन्म-कुण्डलियों से तय होती है।")}</p>

<div class="mh-out" data-mh-out aria-live="polite">
  <p class="muted">${L("The days are worked out in your browser. The page needs JavaScript; if nothing appears, reload it.", "दिन आपके ब्राउज़र में निकाले जाते हैं। इसके लिए जावास्क्रिप्ट चाहिए; कुछ न दिखे तो पृष्ठ फिर से लोड करें।")}</p>
</div>

<section class="mh-how" id="method">
<h2 class="sec-title">${L("How this is calculated", "गणना कैसे की गई है")}</h2>
<ul>
${li("Only the rules that can be computed in full are applied: the ayana, the tithi and nakshatra at sunrise, the weekday, the Sun’s sign, the sankranti windows and the dur muhurta. Each source is Muhurta Chintamani (MC), read on Sanskrit Wikisource; every result line carries its chapter and verse.", "केवल वे नियम लगाए गए हैं जो गणना से पूरी तरह जाँचे जा सकते हैं: अयन, सूर्योदय की तिथि और नक्षत्र, वार, सूर्य की राशि, संक्रान्ति-काल और दुर्मुहूर्त। हर स्रोत मुहूर्तचिन्तामणि (मु.चि.) है, संस्कृत विकिस्रोत से पढ़ा गया; हर परिणाम-पंक्ति पर अध्याय और श्लोक लिखा है।")}
${li("The panchang (tithi, nakshatra, weekday, Sun’s sign, lunar month) is computed in your browser from the Sun and Moon with Astronomy Engine and the Lahiri ayanamsa, the same as on /panchang/. A tithi or nakshatra that changes during the day is taken as the one at sunrise; the page lists days, not lagna windows.", "पंचांग (तिथि, नक्षत्र, वार, सूर्य राशि, चान्द्र मास) आपके ब्राउज़र में सूर्य और चन्द्रमा से, एस्ट्रोनॉमी इंजन और लाहिड़ी अयनांश से निकाला जाता है, वही गणना जो <a href=\"/panchang/\">पंचांग</a> पर है। दिन में बदलने वाली तिथि या नक्षत्र सूर्योदय वाली गिनी जाती है; पृष्ठ दिन दिखाता है, लग्न-खण्ड नहीं।")}
${li("Lunar months are named the purnimanta way (the site’s convention, as on /panchang/), so the month rule for griha pravesh reads the purnimanta month. The dur muhurta of the day is shown on each day so it can be avoided; it is a window, not a bar on the whole day.", "चान्द्र मास पूर्णिमान्त रीति से नाम पाते हैं (साइट की परम्परा, जैसे <a href=\"/panchang/\">पंचांग</a> पर), इसलिए गृह-प्रवेश का मास-नियम पूर्णिमान्त मास पढ़ता है। दिन का दुर्मुहूर्त हर दिन पर दिखाया जाता है ताकि उसे टाला जा सके; वह काल-खण्ड है, पूरा दिन वर्जित नहीं।")}
${li("This search does not decide the lagna of the rite, the muhurta of each ceremony inside a wedding, the priest’s availability, or whether both families agree. For the couple’s matching see <a href=\"/kundli/match/\">kundli matching</a>; for the full panchang of a day, <a href=\"/panchang/\">panchang</a>.", "यह खोज संस्कार का लग्न, विवाह के भीतर के हर कर्म का मुहूर्त, पुरोहित का समय या दोनों परिवारों की सहमति तय नहीं करता। कन्या-वर के मिलान के लिए <a href=\"/kundli/match/\">कुण्डली मिलान</a>; किसी दिन का पूरा पंचांग <a href=\"/panchang/\">पंचांग</a> पर देखें।")}
${li("The text read: <a href=\"https://sa.wikisource.org/wiki/%E0%A4%AE%E0%A5%81%E0%A4%B9%E0%A5%82%E0%A4%B0%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%A4%E0%A4%9A%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A4%E0%A4%BE%E0%A4%AE%E0%A4%A3%E0%A4%BF%E0%A4%83\" rel=\"noopener\">Muhurta Chintamani on Sanskrit Wikisource</a> (the numbering used here).", "पढ़ा गया ग्रन्थ: <a href=\"https://sa.wikisource.org/wiki/%E0%A4%AE%E0%A5%81%E0%A4%B9%E0%A5%82%E0%A4%B0%E0%A5%8D%E0%A4%A4%E0%A5%8D%E0%A4%A4%E0%A4%9A%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A4%E0%A4%BE%E0%A4%AE%E0%A4%A3%E0%A4%BF%E0%A4%83\" rel=\"noopener\">संस्कृत विकिस्रोत पर मुहूर्तचिन्तामणि</a> (यहाँ वही श्लोक-संख्या)।")}
</ul>
</section>
</div>`
  });

  H.INDEX.push({ u: "/muhurta/", k: "tool", g: "", en: "Muhurta finder (marriage, house, mundan, shop, journey)", hi: "मुहूर्त खोज (विवाह, गृह प्रवेश, मुण्डन, यात्रा)", x: "muhurta muhurat auspicious day vivah marriage wedding griha pravesh housewarming date namakaran annaprashan karnavedh mundan vidyarambh upanayan janeu shop opening buying selling travel yatra शुभ मुहूर्त विवाह गृह प्रवेश तिथि नामकरण अन्नप्राशन कर्णवेध मुंडन विद्यारम्भ उपनयन जनेऊ दुकान यात्रा ख़रीद" });
}
