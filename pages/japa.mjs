// /japa/: the japa mala (assets/mala.js + assets/css/mala.css). Also writes /assets/mala-mantras.json, the mantra list the
// mala dialog loads on pages that do not carry it themselves.
export default function (H) {
  const { page, L, Lo, esc, crumbs, csec, MANTRAS, GODS, INDEX, OUT, fs, path } = H;

  // one compact record per mantra, in the site's order (grouped by deity)
  const list = MANTRAS.map((m) => ({
    id: m.id, g: m.god, ge: GODS[m.god].en, gh: GODS[m.god].hi, ga: GODS[m.god].alias || "",
    en: m.t.en, hi: m.t.hi, sa: m.sa, rom: m.rom, me: m.m.en, mh: m.m.hi
  }));
  fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
  fs.writeFileSync(path.join(OUT, "assets", "mala-mantras.json"), JSON.stringify(list));

  const ws = (t) => `https://sa.wikisource.org/wiki/${encodeURIComponent(t).replace(/%2F/g, "/")}`;
  const SRC = {
    tantrasara: ws("बृहत्-तन्त्रसारः/परिच्छेदः ०१"),
    jayakhya: ws("जयाख्यसंहिता/पटलः १४"),
    kurma: ws("कूर्मपुराणम्-उत्तरभागः/एकादशोऽध्यायः"),
    manu: ws("मनुस्मृतिः/द्वितीयोध्यायः")
  };
  const verse = (sa, en, hi) => `<p class="sa" lang="sa">${sa}</p><p class="ml-gloss">${L(en, hi)}</p>`;
  const src = (en, hi) => `<p class="ml-src">${L("Source: ", "स्रोत: ")}${L(en, hi)}</p>`;

  const how = `
<article id="holding">
  <h3>${L("Holding the mala", "माला कैसे पकड़ें")}</h3>
  <p>${L("Hold the mala in the right hand, near the heart, and move it one bead at a time between the thumb and the middle finger. The index finger does not touch the mala. The hand is traditionally covered with a cloth while counting; a small cloth bag for this (gomukhi) is in common use.",
    "माला दाहिने हाथ में, हृदय के पास रखें और अँगूठे व मध्यमा उँगली के बीच एक-एक मनका आगे बढ़ाएँ। तर्जनी उँगली माला को नहीं छूती। परम्परा से जप करते समय हाथ वस्त्र से ढका रहता है; इसके लिए कपड़े की छोटी थैली (गोमुखी) प्रचलित है।")}</p>
  ${verse("अंगुष्ठमध्यमाभ्याञ्च चालयेन्मध्यमध्यतः ।<br>तर्जन्या न स्पृशेदेनां …", "Move it with the thumb and the middle finger; do not touch it with the index finger.", "अँगूठे और मध्यमा से माला चलाएँ; तर्जनी से उसे न छुएँ।")}
  ${verse("… आच्छाद्य वाससा हस्तौ दक्षिणेन जपेत् सदा ॥", "With the hands covered by a cloth, always do japa with the right hand.", "हाथों को वस्त्र से ढककर सदा दाहिने हाथ से जप करें।")}
  ${src(`Brihat Tantrasara of Krishnananda Agamavagisha, chapter 1: the section on preparing a mala, quoting the Vaishampayana Samhita, and verse 60. The gomukhi bag is common practice.`,
    `कृष्णानन्द आगमवागीश का बृहत् तन्त्रसार, प्रथम परिच्छेद: माला-संस्कार का प्रकरण (वैशम्पायन संहिता का उद्धरण) और श्लोक ६०। गोमुखी थैली प्रचलित प्रथा है।`)}
</article>
<article id="sumeru">
  <h3>${L("The sumeru", "सुमेरु")}</h3>
  <p>${L("The larger bead where the two ends of the thread meet is the sumeru, or meru. It is one bead beyond the 108 and is not counted. It is also not crossed: at the end of a mala, turn the mala round and count the next one in the other direction. The mala on this page does the same. At 108 it stops at the sumeru, and the next bead moves the other way.",
    "जहाँ धागे के दोनों सिरे मिलते हैं, वहाँ का बड़ा मनका सुमेरु या मेरु कहलाता है। यह १०८ से अलग एक मनका है और गिना नहीं जाता। इसे लाँघा भी नहीं जाता: माला पूरी होने पर माला पलटें और अगली माला उलटी दिशा में गिनें। इस पृष्ठ की माला भी ऐसा ही करती है। १०८ पर वह सुमेरु पर रुकती है और अगला मनका दूसरी दिशा में चलता है।")}</p>
  ${verse("अङ्गुल्यग्रेषु यज्जप्तं यज्जप्तं मेरुलङ्घने ।<br>पर्वसन्धिषु यज्जप्तं तत्सर्वं निष्फलं भवेत् ॥", "Japa counted on the fingertips, japa that crosses the meru, japa counted on the joints of the fingers: all of it bears no fruit.", "उँगलियों के अग्रभाग पर, मेरु लाँघकर और उँगलियों के पर्वों के जोड़ों पर किया गया जप, सब निष्फल होता है।")}
  ${src(`Brihat Tantrasara 1.57 (the same verse is in the Mantra Kaumudi and the Purashcharyarnava). The meru as one bead beyond the count, and turning the mala at the meru with the thumb so that it is not crossed: Jayakhya Samhita 14.27 and 14.72–75. Counting the next mala in the other direction is the common practice.`,
    `बृहत् तन्त्रसार १.५७ (यही श्लोक मन्त्रकौमुदी और पुरश्चर्यार्णव में भी है)। मेरु का मनकों की गिनती से अलग होना, और मेरु पर अँगूठे से माला घुमाना ताकि वह लाँघा न जाए: जयाख्य संहिता १४.२७ और १४.७२–७५। अगली माला उलटी दिशा में गिनना प्रचलित प्रथा है।`)}
</article>
<article id="kinds">
  <h3>${L("Three kinds of japa", "जप के तीन प्रकार")}</h3>
  <ul>
    <li>${L("<b>Vachika</b> (spoken): said so that people nearby hear the words clearly.", "<b>वाचिक</b>: ऐसे बोला जाए कि पास के लोग शब्द स्पष्ट सुन सकें।")}</li>
    <li>${L("<b>Upamshu</b> (whispered): the lips move, but no one else hears the words.", "<b>उपांशु</b>: होंठ हिलते हैं, पर दूसरा कोई शब्द नहीं सुनता।")}</li>
    <li>${L("<b>Manasa</b> (mental): the words are thought through, syllable by syllable, with no movement.", "<b>मानस</b>: बिना कोई अंग हिलाए, शब्दों का अक्षर-अक्षर मन में चिन्तन।")}</li>
  </ul>
  <p>${L("Each is held to be better than the one before it.", "हर अगला प्रकार पिछले से श्रेष्ठ माना गया है।")}</p>
  ${verse("स्वाध्यायस्य त्रयो भेदा वाचिकोपांशुमानसाः ।<br>उत्तरोत्तरवैशिष्ट्यं प्राहुर्वेदार्थवेदिनः ॥", "Recitation is of three kinds, spoken, whispered and mental; those who know the Veda say each is better than the one before.", "स्वाध्याय के तीन भेद हैं, वाचिक, उपांशु और मानस; वेद का अर्थ जानने वाले हर अगले को पिछले से श्रेष्ठ कहते हैं।")}
  ${verse("विधियज्ञाज्जपयज्ञो विशिष्टो दशभिर्गुणैः ।<br>उपांशुः स्याच्छतगुणः साहस्रो मानसः स्मृतः ॥", "Japa is ten times better than the prescribed sacrifices; upamshu japa a hundred times, and mental japa a thousand times.", "विधि-यज्ञ से जप-यज्ञ दस गुना श्रेष्ठ है; उपांशु जप सौ गुना और मानस जप हज़ार गुना।")}
  ${src(`Kurma Purana, Uttara-bhaga 11.22–26 (in the Ishvara Gita), which calls japa of Om and similar texts svadhyaya and defines the three kinds; Manusmriti 2.85.`,
    `कूर्म पुराण, उत्तर भाग ११.२२–२६ (ईश्वर गीता में), जहाँ प्रणव आदि के जप को स्वाध्याय कहा गया है और तीनों प्रकारों की परिभाषा है; मनुस्मृति २.८५।`)}
</article>
<article id="count">
  <h3>${L("Keeping count", "गिनती रखना")}</h3>
  <p>${L("The Tantrasara quotes the Vishvasara: the number of repetitions should be kept, and japa done without counting bears no fruit.", "तन्त्रसार विश्वसार का उद्धरण देता है: जप की संख्या रखनी चाहिए, बिना गिने किया गया जप निष्फल होता है।")}</p>
  ${verse("जपसंख्या तु कर्त्तव्या नासंख्यातं जपेत् सुधीः ।", "The count of japa must be kept; the wise do not do japa uncounted.", "जप की संख्या अवश्य रखी जाए; बुद्धिमान बिना गिने जप न करे।")}
  ${src("Brihat Tantrasara 1.59.", "बृहत् तन्त्रसार १.५९।")}
</article>
<article id="why-108">
  <h3>${L("Why 108 beads", "१०८ मनके क्यों")}</h3>
  <p>${L("Old manuals give more than one size of mala. The Tantrasara quotes the Gautamiya Tantra: a mala of 108 beads serves every purpose, while malas of 25, 27 or 30 beads are named for particular aims. The reasons given for the number 108 itself differ from one tradition to another, so they are not listed here.",
    "पुराने ग्रन्थों में माला के कई आकार बताए गए हैं। तन्त्रसार गौतमीय तन्त्र का उद्धरण देता है: १०८ मनकों की माला हर प्रयोजन के लिए है, जबकि २५, २७ या ३० मनकों की माला विशेष उद्देश्यों के लिए कही गई है। स्वयं १०८ संख्या के कारण अलग-अलग परम्पराओं में अलग बताए जाते हैं, इसलिए वे यहाँ नहीं दिए गए।")}</p>
  ${verse("अष्टोत्तरशतैः सर्वसिद्धिरुक्ता मनीषिभिः ॥", "With a hundred and eight, the wise say, every aim is reached.", "मनीषियों ने एक सौ आठ मनकों से सर्वसिद्धि कही है।")}
  ${src("Brihat Tantrasara 1.79.", "बृहत् तन्त्रसार १.७९।")}
</article>
<article id="beads">
  <h3>${L("Beads", "मनके")}</h3>
  <p>${L("The Tantrasara lists beads fit for a householder’s mala: rudraksha, conch, lotus seed (kamalgatta), putrajiva, pearl, crystal (sphatik), gems, gold, coral, silver and kusha root (1.68). It praises a red sandalwood mala (1.74), and names tulsi for Vaishnava mantras and rudraksha or red sandalwood for the mantras of Tripura (1.75). Sandalwood (chandan) malas are also in common use.",
    "तन्त्रसार गृहस्थ की माला के लिए ये मनके बताता है: रुद्राक्ष, शंख, कमलगट्टा, पुत्रजीवा, मोती, स्फटिक, मणि-रत्न, सोना, मूँगा, चाँदी और कुश की जड़ (१.६८)। वह रक्तचन्दन की माला की प्रशंसा करता है (१.७४), और वैष्णव मन्त्रों के लिए तुलसी तथा त्रिपुरा के मन्त्रों के लिए रुद्राक्ष या रक्तचन्दन कहता है (१.७५)। चन्दन की माला भी प्रचलित है।")}</p>
  <p>${L("Choose the beads you use under Settings. The colour on this page is only a picture.", "आप जिस माला से जप करते हैं, उसे सेटिंग में चुनें। इस पृष्ठ पर रंग केवल चित्र है।")}</p>
  ${src("Brihat Tantrasara 1.68, 1.74, 1.75. Chandan malas: common practice.", "बृहत् तन्त्रसार १.६८, १.७४, १.७५। चन्दन की माला: प्रचलित प्रथा।")}
</article>`;

  const ways = `<section class="ml-ways" aria-labelledby="ml-ways-h">
  <h2 class="sec-title" id="ml-ways-h">${L("Ways to count", "गिनने के तरीके")}</h2>
  <ul>
    <li>${L("Tap or click anywhere on the mala.", "माला पर कहीं भी टैप या क्लिक करें।")}</li>
    <li>${L("Keyboard: Space, Enter, Right arrow or Page Down counts a bead. Left arrow, Page Up or Backspace takes the last one back.", "कीबोर्ड: स्पेस, एण्टर, दायाँ तीर या पेज-डाउन से एक मनका गिना जाता है। बायाँ तीर, पेज-अप या बैकस्पेस से पिछली गिनती हटती है।")}</li>
    <li>${L("A Bluetooth page-turner or presentation clicker sends Page Down or Right arrow, so its forward button counts and its back button undoes. Keep this page open and in front.", "ब्लूटूथ पेज-टर्नर या प्रेज़ेंटेशन क्लिकर पेज-डाउन या दायाँ तीर भेजते हैं, इसलिए उसका आगे वाला बटन गिनता है और पीछे वाला पिछली गिनती हटाता है। यह पृष्ठ खुला और सामने रखें।")}</li>
    <li>${L("Eyes closed: the whole screen becomes the counter. Tap or swipe down anywhere. The phone vibrates lightly on each bead, more strongly every 27 beads, and longer at 108. Back or Esc leaves.", "आँखें बन्द करके: पूरी स्क्रीन गिनने का बटन बन जाती है। कहीं भी टैप करें या नीचे की ओर स्वाइप करें। फ़ोन हर मनके पर हल्का, हर २७ मनकों पर कुछ तेज़ और १०८ पर देर तक कम्पन करता है। बैक या एस्केप से लौटें।")}</li>
    <li>${L("Every bead is saved in this browser at once, so closing the tab loses nothing. If you are signed in, your daily log is also kept with your account.", "हर मनका इसी ब्राउज़र में तुरन्त सहेजा जाता है, इसलिए टैब बन्द होने पर भी कुछ नहीं खोता। साइन इन हों तो आपका दैनिक हिसाब खाते में भी रहता है।")}</li>
  </ul>
</section>`;

  page({
    path: "/japa/", title: { en: "Japa mala", hi: "जप माला" }, active: "/japa/", bodyClass: "japa-page ml-body",
    desc: "A 108-bead japa mala that keeps your count: tap, keyboard or a page-turner, an eyes-closed mode, a sankalp for each sitting and a daily log. With how japa is done, from the texts.",
    scripts: ["/assets/mala.js"],
    data: { mala: list },
    body: `
<div class="wrap">
${crumbs([[null, { en: "Japa mala", hi: "जप माला" }]])}
<header class="page-head"><h1>${L("Japa mala", "जप माला")}</h1><p>${L("Count one bead for each repetition of a mantra. 108 beads make a mala. Your count is saved on this device as you go.", "मन्त्र के हर जप पर एक मनका गिनें। १०८ मनकों की एक माला होती है। गिनती साथ-साथ इसी डिवाइस पर सहेजी जाती है।")}</p></header>
<div data-mala-page><noscript><p class="ml-noscript">${L("The japa mala needs JavaScript. Everything else on this page can be read without it.", "जप माला के लिए जावास्क्रिप्ट चाहिए। इस पृष्ठ का बाकी भाग उसके बिना भी पढ़ा जा सकता है।")}</p></noscript></div>
${ways}
${csec("Your japa log", "आपका जप-हिसाब", "जपसंख्या")}
<div data-mala-hist></div>
<p><a class="linkbtn" href="/sadhana/">${L("Keep japa in your daily niyam", "जप को नित्य नियम में रखें")} →</a> <a class="linkbtn" href="/beej/">${L("Beej mantras", "बीज मन्त्र")} →</a></p>
${csec("How japa is done", "जप की विधि", "जपविधिः")}
<div class="ml-how">${how}</div>
<p class="ml-texts">${L("Texts read for this section, on Sanskrit Wikisource", "इस भाग के लिए पढ़े गए ग्रन्थ, संस्कृत विकिस्रोत पर")}: <a href="${SRC.tantrasara}" rel="noopener">${L("Brihat Tantrasara, ch. 1", "बृहत् तन्त्रसार, प्रथम परिच्छेद")}</a> · <a href="${SRC.jayakhya}" rel="noopener">${L("Jayakhya Samhita, ch. 14", "जयाख्य संहिता, पटल १४")}</a> · <a href="${SRC.kurma}" rel="noopener">${L("Kurma Purana, Uttara-bhaga ch. 11", "कूर्म पुराण, उत्तर भाग, अध्याय ११")}</a> · <a href="${SRC.manu}" rel="noopener">${L("Manusmriti, ch. 2", "मनुस्मृति, अध्याय २")}</a>. ${L("Where your family tradition or guru teaches otherwise, follow them.", "जहाँ आपकी कुल-परम्परा या गुरु कुछ और सिखाते हों, उन्हीं का पालन करें।")}</p>
</div>`
  });
  INDEX.push({ u: "/japa/", k: "tool", g: "", en: "Japa mala (108-bead counter)", hi: "जप माला (१०८ मनकों की गिनती)",
    x: "japa jap mala 108 counter beads naam jap rudraksha tulsi sphatik sumeru meru sankalp anushthan jaap counter mental japa manasik silent aloud whisper upamshu vachika how to chant how many times beginner जप मानसिक जप उपांशु वाचिक कितनी बार जाप माला मनका गिनती नाम जप रुद्राक्ष तुलसी स्फटिक सुमेरु संकल्प अनुष्ठान" });
}
