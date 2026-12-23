/* /jeevan/ (life events), /jeevan/dates/ (family dates, assets/family.js), /jeevan/ill/ (when someone is ill) and
   /jeevan/death/ (a death in the family). The hub only links to pages that already exist. Verses on the two urgent pages:
   RV 7.59.12 and 10.161 (Sanskrit Wikisource), the closing verses of the site's Vishnu Sahasranama, Aditya Hridayam and
   Narayana Kavacham, Gita 2.13, 2.20, 2.22, 2.27, and Muhurta Chintamani 2.15 and 2.40 (Sanskrit Wikisource). The
   meanings here are our own paraphrases. */
export default function (H) {
  const { page, L, Lo, esc, nl, crumbs, csec, translit, INDEX, W } = H;
  const HUB = { en: "Life events", hi: "जीवन के पड़ाव" };
  const WORSHIP = ["/puja/", { en: "Worship", hi: "पूजा" }];
  const header = (h1, lede) => `<header class="page-head"><h1>${Lo(h1)}</h1><p>${Lo(lede)}</p></header>`;
  const enc = (u) => encodeURI(u);
  const ext = (url, o) => `<a href="${esc(enc(url))}" rel="noopener">${Lo(o)}</a>`;
  const verse = (v) => `<div class="jv-verse"><p class="sa" lang="sa">${nl(v.sa)}</p><p class="rom">${nl(translit(v.sa, "sa"))}</p><p>${Lo(v.m)}</p><p class="cite">${v.cite}</p></div>`;
  const RV = "https://sa.wikisource.org/wiki/ऋग्वेदः_सूक्तं_१०.१६१";
  const MC = "https://sa.wikisource.org/wiki/मुहूर्त्तचिन्तामणिः";
  const priest = `<p class="note">${L("Customs differ between families and regions. Please follow your family priest.", "कुल और क्षेत्र के अनुसार रीतियाँ भिन्न होती हैं। कृपया अपने कुल-पुरोहित के अनुसार करें।")}</p>`;

  /* ---------- the hub ---------- */
  const a = (href, en, hi) => `<li><a href="${href}">${L(en, hi)}</a></li>`;
  const STAGES = [
    ["birth", "Birth and naming", "जन्म और नामकरण", [["/sanskar/#jatakarma", "Jatakarma, at birth", "जातकर्म, जन्म के समय"], ["/sanskar/namakarana/", "Naming (namakarana)", "नामकरण"], ["/sanskar/namakshar/", "Name syllables of the birth star", "जन्म-नक्षत्र के नाम-अक्षर"], ["/muhurta/?act=namakarana", "Days for the naming", "नामकरण के दिन"]]],
    ["food", "First food", "अन्नप्राशन", [["/sanskar/annaprashana/", "Annaprashana, the rite", "अन्नप्राशन की विधि"], ["/muhurta/?act=annaprashana", "Days for the first food", "अन्नप्राशन के दिन"]]],
    ["child", "Ear piercing and mundan", "कर्णवेध और मुण्डन", [["/sanskar/#karnavedha", "Karnavedha (ear piercing)", "कर्णवेध"], ["/muhurta/?act=karnavedha", "Days for ear piercing", "कर्णवेध के दिन"], ["/sanskar/chudakarana/", "Chudakarana (mundan)", "चूड़ाकरण (मुण्डन)"], ["/muhurta/?act=mundan", "Days for the mundan", "मुण्डन के दिन"]]],
    ["study", "Studies and the sacred thread", "विद्यारम्भ और उपनयन", [["/muhurta/?act=vidyarambha", "Days to begin letters", "विद्यारम्भ के दिन"], ["/sanskar/upanayana/", "Upanayana, the rite", "उपनयन की विधि"], ["/muhurta/?act=upanayana", "Days for upanayana", "उपनयन के दिन"]]],
    ["birthday", "Birthdays", "जन्मदिन", [["/sanskar/janma-tithi/", "Find the Hindu birthday (janma tithi)", "हिन्दू जन्मदिन (जन्म-तिथि) निकालें"], ["/jeevan/dates/", "Save it with the family dates", "परिवार की तिथियों में सहेजें"]]],
    ["marriage", "Marriage", "विवाह", [["/kundli/match/", "Kundli matching", "कुण्डली मिलान"], ["/muhurta/?act=vivaha", "Days for the wedding", "विवाह के दिन"], ["/sanskar/vivaha/", "Vivaha, the rite and its verses", "विवाह की विधि और मन्त्र"]]],
    ["house", "A new house, a shop, a journey", "नया घर, दुकान, यात्रा", [["/muhurta/?act=griha", "Days to enter a new house", "गृह प्रवेश के दिन"], ["/muhurta/?act=shop", "Days to open a shop", "दुकान खोलने के दिन"], ["/muhurta/?act=buy", "Days for buying", "ख़रीद के दिन"], ["/muhurta/?act=yatra", "Days to set out on a journey", "यात्रा के दिन"]]],
    ["tirtha", "Pilgrimage", "तीर्थयात्रा", [["/tirtha/", "Places of pilgrimage", "तीर्थ-स्थान"], ["/tirtha/checklist/", "Registrations and official links", "पंजीकरण और आधिकारिक लिंक"]]],
    ["death", "Death and remembrance", "देहान्त और स्मरण", [["/jeevan/death/", "A death in the family", "घर में देहान्त"], ["/sanskar/antyeshti/", "Antyeshti, the last rite", "अन्त्येष्टि"], ["/sanskar/shraddha/", "Find the shraddha day", "श्राद्ध का दिन निकालें"]]]
  ];
  page({ path: "/jeevan/", title: { en: "Life events: what to do and when", hi: "जीवन के पड़ाव" }, active: "/puja/", scripts: ["/assets/family.js"],
    desc: "Birth, naming, first food, studies, marriage, a new house, birthdays, illness, death and shraddha: the pages of this site for each, and a family's own dates.",
    body: `
<div class="wrap narrow jv">${crumbs([WORSHIP, [null, HUB]])}
${header(HUB, { en: "The turning points of a family’s life, and the pages that help with each.", hi: "परिवार के हर बड़े अवसर के लिए काम के पृष्ठ।" })}
<div class="jv-urgent"><a href="/jeevan/death/"><b>${L("A death in the family", "घर में किसी का देहान्त")}</b></a><a href="/jeevan/ill/"><b>${L("Someone is ill", "कोई बीमार है")}</b></a></div>
<section class="jv-dates" aria-labelledby="jv-dates-h"><h2 id="jv-dates-h">${L("Family dates", "परिवार की तिथियाँ")}</h2>
<div data-family-next><p class="muted">${L("Save a birthday, a shraddha tithi, an anniversary or a family vrat once, and see its next day.", "जन्मदिन, श्राद्ध-तिथि, वर्षगाँठ या कुल का व्रत एक बार सहेजें और उसका अगला दिन देखें।")}</p></div>
<p><a class="btn" href="/jeevan/dates/">${L("Open family dates", "परिवार की तिथियाँ खोलें")}</a></p></section>
<div class="jv-stages">${STAGES.map(([id, en, hi, links]) => `<section class="jv-stage" id="${id}"><h2>${L(en, hi)}</h2><ul>${links.map((x) => a(...x)).join("")}</ul></section>`).join("")}</div>
${priest}
</div>` });
  INDEX.push({ u: "/jeevan/", k: "page", g: "", en: "Life events: birth, naming, marriage, house, death", hi: "जीवन के पड़ाव: जन्म, नामकरण, विवाह, गृह प्रवेश, देहान्त", x: "life events sanskar birth naming mundan marriage griha pravesh occasion जीवन पड़ाव अवसर संस्कार जन्म नामकरण मुंडन विवाह" });

  /* ---------- family dates ---------- */
  const field = (part, label, control, cls = "") => `<label class="kf${cls}"${part ? ` data-fm-part="${part}"` : ""}><span>${label}</span>${control}</label>`;
  page({ path: "/jeevan/dates/", title: { en: "Family dates: birthdays, shraddha and anniversaries by tithi", hi: "परिवार की तिथियाँ" }, active: "/puja/",
    desc: "Save Hindu birthdays, shraddha tithis, wedding anniversaries and family vrats once, see the next days for your place, and put them in your phone calendar.",
    scripts: ["/assets/vendor/astronomy.min.js", "/assets/kundli.js", "/assets/panchang.js", "/assets/sanskar.js", "/assets/family.js"],
    body: `
<div class="wrap narrow jv" data-family="page">${crumbs([WORSHIP, ["/jeevan/", HUB], [null, { en: "Family dates", hi: "परिवार की तिथियाँ" }]])}
${header({ en: "Family dates", hi: "परिवार की तिथियाँ" }, { en: "Save a Hindu birthday, a shraddha tithi, a wedding anniversary or a family vrat once. The page works out its next day for your place, every year.", hi: "हिन्दू जन्मदिन, श्राद्ध-तिथि, विवाह की वर्षगाँठ या कुल का व्रत एक बार सहेजें। पृष्ठ हर वर्ष आपके स्थान के लिए उसका अगला दिन निकालता है।" })}
<label class="kf jv-place"><span>${L("Your place", "आपका स्थान")}</span><select data-fm-place></select></label>
<div data-fm-list aria-live="polite"><p class="muted">${L("The page needs JavaScript. If nothing appears, reload it.", "इस पृष्ठ को जावास्क्रिप्ट चाहिए। कुछ न दिखे तो फिर से लोड करें।")}</p></div>
<div class="jv-actions" data-fm-actions hidden>
  <p><button type="button" class="btn" data-fm-icsall>${L("Add all to the phone calendar", "सब फ़ोन के कैलेंडर में जोड़ें")}</button> <button type="button" class="btn ghost" data-fm-share>${L("Share the list", "सूची भेजें")}</button></p>
  <label class="jv-check"><input type="checkbox" data-fm-alarm checked> ${L("Remind me at 6 in the evening on the day before", "एक दिन पहले शाम ६ बजे याद दिलाएँ")}</label>
  <p class="small muted">${L("A calendar file (.ics) is made in your browser. Open it to add the days: ten years for yearly dates, two years for monthly ones. After changing a date, add the file again.", "कैलेंडर फ़ाइल आपके ब्राउज़र में ही बनती है। दिन जोड़ने के लिए उसे खोलें: वार्षिक तिथियों के दस वर्ष, मासिक के दो वर्ष। कोई तिथि बदलें तो फ़ाइल फिर से जोड़ें।")}</p>
</div>

<form class="kform jv-form" data-fm-form novalidate>
  <h2 data-fm-formh>${L("Add a date", "तिथि जोड़ें")}</h2>
  ${field("", L("What is it?", "क्या है?"), `<select name="kind"></select>`)}
  ${field("", L("Name (yours to choose)", "नाम (जो आप चाहें)"), `<input name="name" maxlength="60" autocomplete="off">`)}
  ${field("", L("How do you know the day?", "दिन कैसे पता है?"), `<select name="how"></select>`)}
  <div class="jv-row" data-fm-part="date"><label class="kf"><span data-fm-datelabel>${L("Date", "तारीख़")}</span><input type="date" name="date" min="1900-01-01" max="2100-12-31"></label></div>
  ${field("keep", L("Keep it", "किस प्रकार मनाएँ"), `<select name="keep"></select>`)}
  <div class="jv-row" data-fm-part="clock">${field("", L("Time, if known (24 hours)", "समय, यदि पता हो (२४ घण्टे)"), `<input type="time" name="time">`)}${field("", L("Place of the event", "घटना का स्थान"), `<select name="evplace"></select>`)}</div>
  <div class="jv-row" data-fm-part="month">${field("", L("Lunar month", "चान्द्र मास"), `<select name="month"></select>`)}${field("", L("Your panchang’s months", "आपके पंचांग के मास"), `<select name="naming"></select>`)}</div>
  <div class="jv-row" data-fm-part="tithi">${field("", L("Paksha", "पक्ष"), `<select name="paksha"></select>`)}${field("", L("Tithi", "तिथि"), `<select name="tnum"></select>`)}</div>
  ${field("weekday", L("Day of the week", "वार"), `<select name="wd"></select>`)}
  <div data-fm-choose hidden></div>
  <p class="kerr" role="alert" data-fm-err hidden></p>
  <p class="jv-btns"><button type="submit" class="btn primary" data-fm-submit>${L("Save", "सहेजें")}</button> <button type="button" class="btn ghost" data-fm-cancel hidden>${L("Cancel", "रद्द करें")}</button></p>
  <p class="small muted">${L("The names stay in this browser. If you are signed in, the list is synced with your account like your other saved things.", "नाम इसी ब्राउज़र में रहते हैं। साइन इन हों तो यह सूची आपकी दूसरी सहेजी चीज़ों की तरह खाते से सिंक होती है।")}</p>
</form>

<section class="jv-how">${csec("How the days are chosen", "दिन कैसे चुने जाते हैं")}
<ul>
<li>${L(`Shraddha: the day whose afternoon has the tithi of death, and the Pitru Paksha day, as on the <a href="/sanskar/shraddha/">shraddha date finder</a> (with its sources).`, `श्राद्ध: जिस दिन के अपराह्न में मृत्यु-तिथि हो, और पितृपक्ष का दिन, जैसा <a href="/sanskar/shraddha/">श्राद्ध-तिथि</a> पृष्ठ पर है (स्रोत वहीं)।`)}</li>
<li>${L(`Hindu birthday: the rule on the <a href="/sanskar/janma-tithi/">janma tithi page</a>. Without a time of birth, noon is taken, as there.`, `जन्मदिन: <a href="/sanskar/janma-tithi/">जन्म-तिथि</a> पृष्ठ का नियम। जन्म का समय न हो तो वहीं की तरह दोपहर मानी जाती है।`)}</li>
<li>${L("In a year with a leap (adhika) month of the same name, the date is kept in the regular month. For shraddha the first year, and a death in a leap month, follow the shraddha page.", "जिस वर्ष उसी नाम का अधिक मास हो, तिथि शुद्ध मास में ली जाती है। श्राद्ध में पहला वर्ष और अधिक मास में हुई मृत्यु का नियम श्राद्ध पृष्ठ के अनुसार है।")}</li>
<li>${L("Anniversary by tithi and your own vrat: the day whose sunrise falls in the tithi, or the day it begins if no sunrise has it. This is a simple rule of this page, not taken from a text. Many vrats go by another time of day, such as moonrise or dusk; for the known ones use the <a href=\"/vrat/\">vrat calendar</a>.", "तिथि से वर्षगाँठ और अपना व्रत: जिस दिन के सूर्योदय पर वह तिथि हो, और किसी सूर्योदय पर न हो तो जिस दिन वह आरम्भ हो। यह इस पृष्ठ का सरल नियम है, किसी ग्रन्थ से नहीं लिया गया। कई व्रत दिन के दूसरे समय से तय होते हैं, जैसे चन्द्रोदय या प्रदोष; प्रसिद्ध व्रतों के लिए <a href=\"/vrat/\">व्रत-तिथियाँ</a> देखें।")}</li>
<li>${L("Keeping an anniversary by its tithi is a family’s own practice. Choose the English date if that is what your family keeps.", "वर्षगाँठ तिथि से मनाना परिवार की अपनी रीति है। आपके घर में अंग्रेज़ी तारीख़ से मनाते हों तो वही चुनें।")}</li>
</ul></section>
${priest}
</div>` });
  INDEX.push({ u: "/jeevan/dates/", k: "tool", g: "", en: "Family dates: Hindu birthdays, shraddha and anniversaries", hi: "परिवार की तिथियाँ: जन्मदिन, श्राद्ध, वर्षगाँठ", x: "family dates birthday anniversary shraddha barsi tithi calendar reminder ics जन्मदिन वर्षगाँठ सालगिरह श्राद्ध बरसी पुण्यतिथि याद" });

  /* ---------- when someone is ill ---------- */
  const RECITE = [
    { t: { en: "Maha Mrityunjaya mantra", hi: "महामृत्युंजय मन्त्र" }, href: "/mantra/#shiva-mahamrityunjaya",
      sa: "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ।\nउर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥",
      m: { en: "We worship the three-eyed one, fragrant, who gives nourishment. As a ripe cucumber comes free of its stalk, may I be freed from death, not from immortality.", hi: "सुगन्धित और पुष्टि बढ़ाने वाले त्रिनेत्र का हम पूजन करते हैं। जैसे पकी ककड़ी डंठल से छूट जाती है, वैसे मैं मृत्यु से छूटूँ, अमृत से नहीं।" },
      note: { en: "The verse asks for release from death. Reciting it for someone who is ill is popular practice.", hi: "मन्त्र मृत्यु से छुटकारा माँगता है। रोगी के लिए इसका जप लोक-प्रचलित रीति है।" }, cite: { en: "Rigveda 7.59.12", hi: "ऋग्वेद ७.५९.१२" } },
    { t: { en: "Vishnu Sahasranama", hi: "विष्णु सहस्रनाम" }, href: "/read/vishnu-sahasranama/#v145",
      sa: "रोगार्तो मुच्यते रोगाद्बद्धो मुच्येत बन्धनात् ।\nभयान्मुच्येत भीतस्तु मुच्येतापन्न आपदः ॥",
      m: { en: "From its closing verses: one who is ill is freed from illness, one who is bound from bonds, one who is afraid from fear, one in trouble from trouble.", hi: "इसकी फलश्रुति से: रोगी रोग से छूटता है, बँधा हुआ बन्धन से, डरा हुआ भय से, और संकट में पड़ा संकट से।" }, cite: { en: "Vishnu Sahasranama, closing verse 8", hi: "विष्णु सहस्रनाम, फलश्रुति ८" } },
    { t: { en: "Aditya Hridayam", hi: "आदित्य हृदयम्" }, href: "/read/aditya-hridayam/",
      sa: "सर्वमङ्गलमाङ्गल्यं सर्वपापप्रणाशनम् ।\nचिन्ताशोकप्रशमनम् आयुर्वर्धनमुत्तमम् ॥",
      m: { en: "The hymn calls itself the most auspicious, the remover of all sin, the stiller of worry and grief and the best giver of long life.", hi: "यह स्तोत्र अपने को सब मङ्गलों का मङ्गल, सब पापों का नाशक, चिन्ता और शोक को शान्त करने वाला तथा आयु बढ़ाने वाला उत्तम साधन कहता है।" }, cite: { en: "Valmiki Ramayana, Yuddha Kanda; verse 5 of the hymn", hi: "वाल्मीकि रामायण, युद्धकाण्ड; स्तोत्र का श्लोक ५" } },
    { t: { en: "Narayana Kavacham", hi: "नारायण कवच" }, href: "/read/narayana-kavacham/#v37",
      sa: "न कुतश्चिद्भयं तस्य विद्यां धारयतो भवेत् ।\nराजदस्युग्रहादिभ्यो व्याध्यादिभ्यश्च कर्हिचित् ॥",
      m: { en: "Of one who holds this knowledge it says: there is no fear from anywhere, at any time, from kings, robbers, planets and the like, or from illness and the like.", hi: "इस विद्या को धारण करने वाले के लिए कहा है: उसे कहीं से, कभी, राजा, चोर, ग्रह आदि से या रोग आदि से भय नहीं होता।" }, cite: { en: "Bhagavata Purana 6.8.37", hi: "भागवत पुराण ६.८.३७" } }
  ];
  const RV161 = [
    { sa: "मुञ्चामि त्वा हविषा जीवनाय कमज्ञातयक्ष्मादुत राजयक्ष्मात् ।\nग्राहिर्जग्राह यदि वैतदेनं तस्या इन्द्राग्नी प्र मुमुक्तमेनम् ॥", n: ["1", "१"],
      m: { en: "With this offering I release you, so that you may live, from the unknown disease and from the wasting disease. If the Seizer has taken hold of this one, then, Indra and Agni, set him free.", hi: "तुम जियो, इसलिए इस आहुति से मैं तुम्हें अज्ञात रोग और राजयक्ष्मा से छुड़ाता हूँ। यदि ग्राही (पकड़ने वाली) ने इसे पकड़ लिया हो, तो हे इन्द्र और अग्नि, इसे छुड़ाओ।" } },
    { sa: "शतं जीव शरदो वर्धमानः शतं हेमन्ताञ्छतमु वसन्तान् ।\nशतमिन्द्राग्नी सविता बृहस्पतिः शतायुषा हविषेमं पुनर्दुः ॥", n: ["4", "४"],
      m: { en: "Grow and live a hundred autumns, a hundred winters and a hundred springs. Through the offering that gives a hundred years, Indra and Agni, Savitar and Brihaspati have given him back.", hi: "बढ़ते हुए सौ शरद, सौ हेमन्त और सौ वसन्त जियो। सौ वर्ष की आयु देने वाली आहुति से इन्द्र, अग्नि, सविता और बृहस्पति ने इसे लौटा दिया है।" } },
    { sa: "आहार्षं त्वाविदं त्वा पुनरागाः पुनर्नव ।\nसर्वाङ्ग सर्वं ते चक्षुः सर्वमायुश्च तेऽविदम् ॥", n: ["5", "५"],
      m: { en: "I have brought you, I have found you; you have come back, made new. Sound in every limb: I have found all your sight and all your life for you.", hi: "मैं तुम्हें ले आया, तुम्हें पा लिया; तुम नए होकर लौट आए। हे सब अंगों से पूर्ण, मैंने तुम्हारी पूरी दृष्टि और पूरी आयु पा ली।" } }
  ];
  page({ path: "/jeevan/ill/", title: { en: "When someone is ill: what is recited", hi: "जब कोई बीमार हो" }, active: "/puja/",
    desc: "When someone in the family is ill: see a doctor first; then the verses traditionally turned to, what their own closing lines say, a Vedic hymn for a sick person, and what the Muhurta Chintamani says on medicine and the first bath.",
    body: `
<div class="wrap narrow jv">${crumbs([WORSHIP, ["/jeevan/", HUB], [null, { en: "Someone is ill", hi: "कोई बीमार है" }]])}
${header({ en: "When someone is ill", hi: "जब घर में कोई बीमार हो" }, { en: "What a family can recite, with what each text says of itself.", hi: "परिवार क्या पाठ करे, और हर ग्रन्थ अपने बारे में क्या कहता है।" })}
<p class="tipbox jv-first">${L("See a doctor first. Nothing here replaces treatment, and treatment should not wait for a rite or a date.", "पहले डॉक्टर को दिखाएँ। यहाँ की कोई बात इलाज का स्थान नहीं लेती, और किसी अनुष्ठान या मुहूर्त के लिए इलाज न रोकें।")}</p>
<section>${csec("What is recited", "क्या पाठ करें")}
${RECITE.map((r) => `<article class="jv-text"><h3><a href="${r.href}">${Lo(r.t)}</a></h3>
${verse({ sa: r.sa, m: r.m, cite: Lo(r.cite) })}${r.note ? `<p class="small muted">${Lo(r.note)}</p>` : ""}</article>`).join("")}
</section>
<section>${csec("A Vedic hymn for one who is ill", "रोगी के लिए वैदिक सूक्त")}
<p>${L("Rigveda 10.161 is addressed to a sick person. Three of its five verses:", "ऋग्वेद १०.१६१ रोगी को सम्बोधित सूक्त है। उसके पाँच में से तीन मन्त्र:")}</p>
${RV161.map((v) => verse({ sa: v.sa, m: v.m, cite: ext(RV, { en: `Rigveda 10.161.${v.n[0]}`, hi: `ऋग्वेद १०.१६१.${v.n[1]}` }) })).join("")}
</section>
<section>${csec("If a day is being chosen", "यदि दिन चुनना हो")}
<p>${L("A prescribed medicine is never put off to wait for a date. Where there is a free choice, the Muhurta Chintamani says:", "डॉक्टर की बताई दवा मुहूर्त के लिए कभी न रोकें। जहाँ दिन चुनने की छूट हो, वहाँ मुहूर्तचिन्तामणि कहता है:")}</p>
<ul>
<li>${L("Beginning a medicine: in Ashvini, Pushya, Hasta, Mrigashira, Chitra, Anuradha, Revati, Punarvasu, Swati, Shravana, Dhanishtha, Shatabhisha or Mula; on a Sunday, Monday, Wednesday, Thursday or Friday; on a good tithi; not in the patient’s birth star. It adds conditions on the lagna.", "औषध आरम्भ: अश्विनी, पुष्य, हस्त, मृगशिरा, चित्रा, अनुराधा, रेवती, पुनर्वसु, स्वाति, श्रवण, धनिष्ठा, शतभिषा या मूल में; रवि, सोम, बुध, गुरु या शुक्रवार को; शुभ तिथि में; रोगी के जन्म-नक्षत्र में नहीं। लग्न के नियम भी बताए हैं।")} <span class="cite">${ext(MC, { en: "2.15", hi: "२.१५" })}</span></li>
<li>${L("The first bath after recovery: on the 4th, 9th or 14th tithi; not on a Monday or Friday; not in Rohini, the three Uttaras, Punarvasu, Ashlesha, Magha, Swati or Revati. It adds conditions on the lagna and the planets.", "रोग से छूटने पर पहला स्नान: चतुर्थी, नवमी या चतुर्दशी को; सोमवार और शुक्रवार को नहीं; रोहिणी, तीनों उत्तरा, पुनर्वसु, आश्लेषा, मघा, स्वाति और रेवती में नहीं। लग्न और ग्रहों के नियम भी हैं।")} <span class="cite">${ext(MC, { en: "2.40", hi: "२.४०" })}</span></li>
</ul>
<p class="small muted">${L(`The nakshatra and tithi of any day are on the <a href="/panchang/">panchang</a>.`, `किसी भी दिन का नक्षत्र और तिथि <a href="/panchang/">पंचांग</a> पर देखें।`)}</p>
</section>
<p class="small muted">${L("Meanings here are our own, in plain words. Verse numbers are those of the texts as they stand on this site and on Sanskrit Wikisource.", "यहाँ के अर्थ हमारे अपने, सरल शब्दों में हैं। श्लोक-संख्या इस साइट और संस्कृत विकिस्रोत के पाठ की है।")}</p>
</div>` });
  INDEX.push({ u: "/jeevan/ill/", k: "page", g: "", en: "When someone is ill: what to recite", hi: "जब कोई बीमार हो: क्या पाठ करें", x: "illness sick disease health recovery hospital medicine prayer for sick बीमार बीमारी रोग स्वास्थ्य औषध दवा रोगी" });

  /* ---------- a death in the family ---------- */
  const T = W.GITA_TEXT, GV = (n) => (T && T[1] && T[1].v[n - 1] ? T[1].v[n - 1].x : "");
  const GITA = [
    [13, "१३", { en: "As the one who lives in this body passes through childhood, youth and old age, so it passes to another body. The steady are not bewildered by this.", hi: "जैसे इस देह में रहने वाला बचपन, जवानी और बुढ़ापा पाता है, वैसे ही दूसरी देह पाता है। धीर पुरुष इसमें मोहित नहीं होता।" }],
    [20, "२०", { en: "It is never born and never dies; nor, having been, does it cease to be. Unborn, constant, everlasting, ancient, it is not killed when the body is killed.", hi: "वह न कभी जन्मता है, न मरता है; होकर फिर न रहे, ऐसा भी नहीं। वह अजन्मा, नित्य, शाश्वत और पुरातन है; शरीर के मारे जाने पर भी नहीं मरता।" }],
    [22, "२२", { en: "As a person puts off worn-out clothes and takes new ones, so the one in the body leaves worn-out bodies and goes on to new ones.", hi: "जैसे मनुष्य पुराने वस्त्र छोड़कर नए पहनता है, वैसे ही देही पुरानी देह छोड़कर नई देह पाता है।" }],
    [27, "२७", { en: "For one who is born, death is certain; for one who has died, birth is certain. So do not grieve over what cannot be avoided.", hi: "जो जन्मा है उसकी मृत्यु निश्चित है, और जो मरा है उसका जन्म निश्चित है। इसलिए जो टल नहीं सकता, उस पर शोक करना उचित नहीं।" }]
  ];
  page({ path: "/jeevan/death/", title: { en: "A death in the family", hi: "घर में देहान्त" }, active: "/puja/",
    desc: "A death in the family: what needs doing first, the last rite, verses of the Gita often read at this time, and the shraddha day that follows.",
    body: `
<div class="wrap narrow jv">${crumbs([WORSHIP, ["/jeevan/", HUB], [null, { en: "A death in the family", hi: "घर में देहान्त" }]])}
${header({ en: "A death in the family", hi: "घर में किसी का देहान्त" }, { en: "We are sorry for your loss. Here is what comes first, what may be read, and the day to remember later.", hi: "आपके दुःख में हमारी संवेदना। यहाँ पढ़ें कि पहले क्या करें, इस समय क्या पढ़ा जाता है, और आगे श्राद्ध का दिन कैसे निकालें।" })}
<section>${csec("First", "सबसे पहले")}
<ul>
<li>${L("After an accident, a suicide or an unexplained death, call the emergency number (112 in India) and do not move the body.", "दुर्घटना, आत्महत्या या अस्पष्ट कारण से मृत्यु हो तो आपातकालीन नम्बर (भारत में ११२) पर फ़ोन करें और शव को न हिलाएँ।")}</li>
<li>${L("If the death was at home, call a doctor, who can confirm it and say what certificate is needed. The death has to be registered; the rules depend on where you live.", "देहान्त घर पर हुआ हो तो डॉक्टर को बुलाएँ; वे पुष्टि करेंगे और बताएँगे कि कौन-सा प्रमाणपत्र चाहिए। मृत्यु का पंजीकरण आवश्यक है; नियम स्थान के अनुसार हैं।")}</li>
<li>${L("Tell the close family, and call your family priest. The elders will know the family’s custom.", "निकट परिजनों को सूचना दें और कुल-पुरोहित को बुलाएँ। घर के बड़े कुल की रीति जानते हैं।")}</li>
<li>${L(`The last rite, as the Ashvalayana Grihya Sutra describes it, is on the <a href="/sanskar/antyeshti/">antyeshti page</a>.`, `आश्वलायन गृह्यसूत्र के अनुसार अन्तिम संस्कार <a href="/sanskar/antyeshti/">अन्त्येष्टि</a> पृष्ठ पर है।`)}</li>
<li>${L("If someone says it is Panchak, the cremation is not put off: the Dharmasindhu (3, pp. 334–335) has it done with five effigies of darbha grass, and a rite of peace later. Ask your priest.", "कोई कहे कि पंचक है, तो भी अन्त्येष्टि टाली नहीं जाती: धर्मसिन्धु (३, पृ. ३३४–३३५) के अनुसार कुश के पाँच पुतलों के साथ दाह होता है और बाद में शान्ति। पुरोहित से पूछें।")}</li>
</ul></section>
<section>${csec("Verses often read at this time", "इस समय पढ़े जाने वाले श्लोक")}
<p>${L("Reading from the Gita when someone has died is popular practice. From the second chapter:", "देहान्त के समय गीता-पाठ लोक-प्रचलित रीति है। दूसरे अध्याय से:")}</p>
${GITA.filter(([n]) => GV(n)).map(([n, hn, m]) => verse({ sa: GV(n), m, cite: `<a href="/gita/2/#v${n}">${L(`Gita 2.${n}`, `गीता २.${hn}`)}</a>` })).join("")}
<p><a class="linkbtn" href="/gita/2/">${L("The whole second chapter", "पूरा दूसरा अध्याय")} →</a></p></section>
<section>${csec("Later: the shraddha day", "आगे: श्राद्ध का दिन")}
<p>${L("The yearly shraddha goes by the tithi of death. Note the date, the time and the place; the finder works out the day for coming years, and you can save it so that it is not missed.", "वार्षिक श्राद्ध मृत्यु-तिथि से होता है। तारीख़, समय और स्थान लिख रखें; उनसे आने वाले वर्षों का दिन निकलता है, और उसे सहेज लें ताकि छूटे नहीं।")}</p>
<p><a class="btn" href="/sanskar/shraddha/">${L("Find the shraddha day", "श्राद्ध का दिन निकालें")}</a> <a class="btn ghost" href="/jeevan/dates/">${L("Save it with the family dates", "परिवार की तिथियों में सहेजें")}</a></p></section>
<p class="note">${L("How long mourning is kept and what is set aside in that time differ between families and regions. Please ask your family priest.", "शोक कितने दिन रहे और उन दिनों क्या छोड़ा जाए, यह कुल और क्षेत्र के अनुसार भिन्न है। कृपया अपने कुल-पुरोहित से पूछें।")}</p>
</div>` });
  INDEX.push({ u: "/jeevan/death/", k: "page", g: "", en: "A death in the family: what to do and read", hi: "घर में देहान्त: क्या करें, क्या पढ़ें", x: "death funeral antim sanskar mrityu passed away demise condolence देहान्त मृत्यु निधन अन्तिम संस्कार अंत्येष्टि शोक" });
}
