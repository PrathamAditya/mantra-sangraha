// /sankalp/: the sankalpa said before a puja or japa, with this moment's panchang filled in (assets/sankalp.js).
// Both forms are copied from printed books read on the page images (archive.org), the choice of year, season and month
// follows Dharmasindhu (pariccheda 1), the year's name follows Sewell and Dikshit, art. 62. Only the blanks are filled.
export default function (H) {
  const { page, L, Lo, crumbs, INDEX } = H;
  const ext = (href, label) => `<a href="${href}" rel="noopener">${label}</a>`;
  const GY = ext("https://archive.org/details/ozae_grah-yagya-prayog-of-shambhunath-mumbai-ganga-vishnu-krishnadas-sri-venkateshvar-steam-yantrala",
    L("Grahayajna Prayoga of Shambhunath", "शम्भुनाथ कृत ग्रहयज्ञप्रयोग"));
  const SP = ext("https://archive.org/details/in.ernet.dli.2015.342403", L("Sandhyopasana Prayoga Vidhi", "सन्ध्योपासनप्रयोगविधि"));
  const DS = ext("https://archive.org/details/dharmasindhubykashinathupadhyaya1888nirnaysagarpress_498_a", L("Dharmasindhu", "धर्मसिन्धु"));
  const SD = ext("https://archive.org/details/indiancalendarwi00sewerich", L("Sewell and Dikshit, The Indian Calendar", "सीवेल और दीक्षित, द इण्डियन कैलेण्डर (अंग्रेज़ी ग्रन्थ)"));
  const radio = (name, value, label, checked) => `<label class="skl-opt"><input type="radio" name="${name}" value="${value}"${checked ? " checked" : ""}><span>${label}</span></label>`;
  const group = (legend, name, options) => `<fieldset class="skl-set"><legend>${legend}</legend>${options.map(([v, l], i) => radio(name, v, l, i === 0)).join("")}</fieldset>`;
  const input = (name, label, attrs = "") => `<label class="skl-in"><span>${label}</span><input type="text" name="${name}" maxlength="60" autocomplete="off" ${attrs}></label>`;
  const ROWS = [["year", "Year (samvatsara)", "संवत्सर"], ["ayana", "Half of the year (ayana)", "अयन"], ["ritu", "Season (ritu)", "ऋतु"], ["masa", "Month", "मास"], ["paksha", "Fortnight", "पक्ष"],
    ["tithi", "Tithi", "तिथि"], ["vara", "Weekday", "वार"], ["nak", "Nakshatra", "नक्षत्र"], ["yoga", "Yoga", "योग"], ["karana", "Karana", "करण"],
    ["moon", "Moon’s sign", "चन्द्र राशि"], ["sun", "Sun’s sign", "सूर्य राशि"], ["guru", "Jupiter’s sign", "गुरु की राशि"]];

  page({
    path: "/sankalp/",
    title: { en: "Sankalp with today’s date", hi: "आज का संकल्प" },
    desc: "The sankalpa said before a puja or japa, with today’s samvatsara, month, tithi, nakshatra and your name and gotra filled in. From two printed books, with sources.",
    active: "/puja/",
    scripts: ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/sankalp.js"],
    body: `
<div class="wrap narrow">${crumbs([["/puja/", { en: "Worship", hi: "पूजा" }], [null, { en: "Sankalp", hi: "संकल्प" }]])}
<header class="page-head"><h1>${L("Sankalp", "संकल्प")}</h1>
<p>${L("A sankalp names the time, the place, your name and gotra, and what you are about to do. It is said at the start of a puja or japa with a little water in the right hand, which is then poured out.", "संकल्प में समय, स्थान, अपना नाम और गोत्र तथा किया जानेवाला कर्म कहा जाता है। पूजा या जप के आरम्भ में दाहिने हाथ में थोड़ा जल लेकर इसे बोलें, फिर जल छोड़ दें।")}</p></header>
<noscript><p class="tipbox">${L("The date is worked out in your browser, so JavaScript must be on.", "तिथि आपके ब्राउज़र में निकाली जाती है, इसलिए जावास्क्रिप्ट चालू होनी चाहिए।")}</p></noscript>
<div data-skl>
<form class="card skl-form" data-skl-form>
  <div class="skl-row">${input("name", L("Name", "नाम"), 'lang="hi"')}${input("gotra", L("Gotra", "गोत्र"), 'lang="hi"')}</div>
  <p class="small muted">${L("Type in Devanagari if you can. These stay in this browser.", "हो सके तो देवनागरी में लिखें। ये इसी ब्राउज़र में रहते हैं।")}</p>
  ${group(L("Said by", "बोलनेवाले"), "gender", [["m", L("a man", "पुरुष")], ["f", L("a woman", "स्त्री")]])}
  ${group(L("For", "किसलिए"), "purpose", [["puja", L("Puja", "पूजन")], ["japa", L("Japa", "जप")], ["path", L("Recitation", "पाठ")], ["vrat", L("Vrat", "व्रत")]])}
  <div class="skl-row">${input("what", L("Of which deity or text (optional)", "किस देवता या पाठ का (वैकल्पिक)"), 'lang="hi" data-ph-en="श्रीगणेश" data-ph-hi="श्रीगणेश"')}${input("place", L("Place", "स्थान"), 'lang="hi"')}</div>
  <p class="small muted">${L("The place and times come from the place chosen on the panchang page.", "स्थान और समय पंचांग पृष्ठ पर चुने स्थान से लिए जाते हैं।")} <a href="/panchang/#place">${L("Change place", "स्थान बदलें")}</a></p>
  ${group(L("Month reckoning", "मास गणना"), "month", [["purnimanta", L("purnimanta", "पूर्णिमान्त")], ["amanta", L("amanta", "अमान्त")]])}
  <div class="skl-row">${input("year", L("Year name, if your almanac prints another", "संवत्सर का नाम, यदि आपके पंचांग में दूसरा हो"), 'lang="hi"')}</div>
  ${group(L("Length", "विस्तार"), "len", [["long", L("Full", "पूरा")], ["short", L("Short", "छोटा")]])}
</form>
<section class="skl-out" aria-labelledby="skl-h">
  <h2 id="skl-h">${L("The sankalp", "संकल्प")}</h2>
  <p class="meta" data-skl-when></p>
  <p class="sa skl-text" lang="sa" data-skl-text></p>
  <p class="skl-btns"><button type="button" class="btn primary" data-skl-copy>${L("Copy", "कॉपी")}</button> <button type="button" class="btn ghost" data-skl-now>${L("Fill for this moment", "अभी के समय से भरें")}</button></p>
</section>
<section class="skl-sec"><h2>${L("What was filled in", "क्या भरा गया")}</h2>
<table class="skl-tab"><tbody>${ROWS.map(([k, en, hi]) => `<tr><th scope="row">${L(en, hi)}</th><td lang="sa" data-skl-v="${k}"></td></tr>`).join("")}</tbody></table></section>
</div>
<section class="skl-sec"><h2>${L("The wording differs", "पाठ में भिन्नता")}</h2>
<p>${L("Sankalp wording differs between books, regions and families: the two books used here do not agree on how much to name. If your priest or family has its own form, use that. Both books write for rites done in India.", "संकल्प का पाठ ग्रन्थ, प्रदेश और परिवार के अनुसार बदलता है: यहाँ ली गई दोनों पुस्तकों में भी कही जानेवाली बातें एक-सी नहीं हैं। आपके पुरोहित या परिवार की अपनी विधि हो तो वही अपनाएँ। दोनों पुस्तकें भारत में किए जानेवाले कर्म के लिए लिखी गई हैं।")}</p></section>
<section class="skl-sec"><h2>${L("How the blanks are filled", "रिक्त स्थान कैसे भरे जाते हैं")}</h2>
<ul>
<li>${L(`${DS} (part 1) says that only the lunar year is named in a sankalp, that the lunar season is preferred, and that the half-year runs from Makara sankranti (north) and Karka sankranti (south).`, `${DS} (प्रथम परिच्छेद) के अनुसार संकल्प में चान्द्र वर्ष का ही स्मरण करें, चान्द्र ऋतु प्रशस्त है, और अयन मकर संक्रान्ति से उत्तर तथा कर्क संक्रान्ति से दक्षिण होता है।`)}</li>
<li>${L("It also says that the month ending at amavasya (amanta) is the main reckoning, and that the month ending at purnima is accepted only north of the Vindhya.", "उसी में अमावस्या पर पूरा होनेवाला (अमान्त) मास मुख्य कहा गया है; पूर्णिमान्त मास विन्ध्य के उत्तर में ही ग्राह्य है।")}</li>
<li>${L(`The year’s name follows the lunisolar sixty-year cycle in ${SD}, article 62, which that book places south of the Narmada. Many north Indian almanacs count by Jupiter and print a different name; type that name above if you follow it.`, `संवत्सर का नाम साठ वर्षों के चान्द्र-सौर चक्र से लिया है (${SD}, अनुच्छेद ६२), जिसे वह ग्रन्थ नर्मदा के दक्षिण का बताता है। उत्तर भारत के अनेक पंचांग गुरु की गति से गिनते हैं और दूसरा नाम छापते हैं; आप वही मानते हों तो ऊपर वह नाम लिखें।`)}</li>
<li>${L("Tithi, nakshatra, yoga, karana and the signs are those running at the time shown; the weekday changes at sunrise. They are computed, so they can differ from a printed almanac by some minutes near a change.", "तिथि, नक्षत्र, योग, करण और राशियाँ दिखाए गए समय की हैं; वार सूर्योदय से बदलता है। ये गणना से निकाले गए हैं, इसलिए परिवर्तन के समय के आसपास छपे पंचांग से कुछ मिनट का अन्तर हो सकता है।")}</li>
</ul></section>
<section class="skl-sec"><h2>${L("Sources and changes", "स्रोत और किए गए परिवर्तन")}</h2>
<ul>
<li>${L(`Full form: ${GY} (Lakshmi Venkateshwar Press, Kalyan, Bombay; no year printed), pages 8 and 9 of the scan. It is written for Varanasi and for a graha shanti rite. Its lines naming Varanasi are replaced by your place; the named period of the day and the words belonging to graha shanti are left out.`, `पूरा पाठ: ${GY} (लक्ष्मी वेंकटेश्वर छापाखाना, कल्याण, मुम्बई; प्रकाशन वर्ष नहीं छपा), प्रति के पृष्ठ ८ और ९। वह वाराणसी और ग्रहशान्ति कर्म के लिए लिखा है। वाराणसी का नाम लेनेवाली पंक्तियों के स्थान पर आपका स्थान रखा गया है; दिन के काल-विशेष का नाम और ग्रहशान्ति के शब्द छोड़ दिए गए हैं।`)}</li>
<li>${L(`Short form: ${SP}, with Hindi commentary (Kumar Press, Calcutta, 1919), page 2. Its purpose, the morning sandhya, is replaced by yours.`, `छोटा पाठ: ${SP}, भाषाटीका सहित (कुमार प्रेस, कलकत्ता, १९१९), पृष्ठ २। उसमें लिखे कर्म, प्रातः सन्ध्योपासन, के स्थान पर आपका कर्म रखा गया है।`)}</li>
<li>${L("Name and gotra follow the short form’s wording, which uses no caste title. Both books print the masculine; the feminine ending here is by Sanskrit grammar, not from the books.", "नाम और गोत्र छोटे पाठ के ढंग से लिखे हैं, जिसमें कोई वर्ण-उपाधि नहीं है। दोनों पुस्तकों में पुल्लिंग रूप है; यहाँ स्त्रीलिंग रूप संस्कृत व्याकरण से बनाया गया है, पुस्तकों से नहीं।")}</li>
</ul>
<p><a href="/puja-vidhi/">${L("The whole puja, step by step", "पूरी पूजा विधि क्रम से")}</a></p></section>
</div>`
  });
  INDEX.push({ u: "/sankalp/", k: "tool", g: "", en: "Sankalp with today’s date", hi: "आज का संकल्प",
    x: "sankalp sankalpa puja resolve gotra samvatsara tithi mantra before puja संकल्प पूजा गोत्र संवत्सर" });
}
