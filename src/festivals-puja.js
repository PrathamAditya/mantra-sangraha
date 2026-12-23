/* Puja guides for the most observed festivals that lacked one, and the dated festivals the calendar was missing.
   Same shape as window.UTSAV_GUIDES and window.FESTIVALS in festivals-more.js (loads after it). A rite is given from the text named
   beside it; what no text we read gives is labelled popular practice. Hindi is Devanagari only. */
(function () {
  const G = window.UTSAV_GUIDES;
  if (!G) return;
  const T = (en, hi) => ({ en, hi });
  const S = (en, hi, url) => ({ en, hi, url });
  const WS = "https://sa.wikisource.org/wiki/";
  const hiN = (n) => String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[d]);
  const DS = (p, en, hi) => S(`Dharmasindhu of Kashinatha Upadhyaya, Pariccheda 2, ${en}, p. ${p} of the Nirnaya Sagar print, Bombay, 1888`, `काशीनाथ उपाध्याय का धर्मसिन्धु, परिच्छेद २, ${hi}, निर्णयसागर संस्करण, बम्बई, १८८८, पृ. ${hiN(p)}`,
    "https://archive.org/details/dharmasindhubykashinathupadhyaya1888nirnaysagarpress_498_a");
  const NS = (p, en, hi) => S(`Nirnaya Sindhu of Kamalakara Bhatta, Pariccheda 2, ${en}, p. ${p} of the Nirnaya Sagar edition, 1949`, `कमलाकर भट्ट का निर्णयसिन्धु, परिच्छेद २, ${hi}, निर्णयसागर संस्करण, १९४९, पृ. ${hiN(p)}`,
    "https://archive.org/details/nirnayasindhukamalakarabhattanarayanramacharyanirnayasagarpress_202003_423_C");
  const VALMIKI = S("Valmiki Ramayana, Uttara Kanda, sargas 35 and 36 (Sanskrit Wikisource)", "वाल्मीकि रामायण, उत्तरकाण्ड, सर्ग ३५ और ३६ (संस्कृत विकिस्रोत)", WS + "रामायणम्/उत्तरकाण्डम्/सर्गः_३५");
  const BVP = S("Brahma Vaivarta Purana, Prakriti Khanda, chapter 4 (Sanskrit Wikisource)", "ब्रह्मवैवर्त पुराण, प्रकृति खण्ड, अध्याय ४ (संस्कृत विकिस्रोत)", WS + "ब्रह्मवैवर्तपुराणम्/खण्डः_२_(प्रकृतिखण्डः)/अध्यायः_०४");
  const BHG = (ch, en, hi) => S(`Bhagavata Purana 10.${en} (Sanskrit Wikisource)`, `भागवत पुराण १०.${hi} (संस्कृत विकिस्रोत)`, WS + "श्रीमद्भागवतपुराणम्/स्कन्धः_१०/" + ch);
  const BHAV = (n, en, hi) => S(`Bhavishya Purana, Uttara Parva ${n}, ${en} (Sanskrit Wikisource)`, `भविष्य पुराण, उत्तर पर्व ${hiN(n)}, ${hi} (संस्कृत विकिस्रोत)`,
    WS + "भविष्यपुराणम्_/पर्व_४_(उत्तरपर्व)/अध्यायः_" + hiN(String(n).padStart(3, "0")));
  const LIST_NOTE = T("The list is popular practice apart from what the steps quote from a text; families differ.", "चरणों में ग्रन्थ से दी गई वस्तुओं के अतिरिक्त यह सूची लोक-प्रचलित परम्परा है; परिवारों में भेद है।");
  const NOKATHA = (en, hi) => T(en, hi);

  const diwali = G.find((g) => g.id === "diwali");
  const BEGIN = diwali.steps.find((s) => s.page === "/puja-vidhi/");
  const GANESHA_FIRST = diwali.steps.find((s) => s.link === "ganesha-vakratunda");

  /* ---------------- Hanuman Jayanti ---------------- */
  G.push({ id: "hanuman-jayanti", nav: T("Hanuman Jayanti", "हनुमान जयन्ती"), fest: ["hanuman-jayanti"], calc: "hanuman", god: "hanuman",
    t: T("Hanuman Jayanti: puja at home", "हनुमान जयन्ती: घर पर पूजन"),
    short: T("Chaitra Purnima: the date and morning for your place, what to gather, the steps, the Chalisa and aarti, and the story of the child Hanuman.", "चैत्र पूर्णिमा: आपके स्थान की तिथि और प्रातःकाल, सामग्री, क्रम, चालीसा और आरती, और बाल हनुमान की कथा।"),
    when: T("Chaitra Purnima in north India (popular practice). Other regions keep it on other days.", "उत्तर भारत में चैत्र पूर्णिमा (लोक-प्रचलित परम्परा)। अन्य क्षेत्र इसे दूसरे दिनों पर मनाते हैं।"),
    rules: [
      T("Neither the Dharmasindhu nor the Nirnaya Sindhu, as read for this page, gives a rule for Hanuman Jayanti. This site follows the common north Indian date, the Purnima at sunrise in Chaitra.", "इस पृष्ठ के लिए पढ़े गए धर्मसिन्धु और निर्णयसिन्धु में हनुमान जयन्ती का नियम नहीं मिला। यह साइट प्रचलित उत्तर भारतीय तिथि लेती है: चैत्र में सूर्योदय पर पूर्णिमा।"),
      T("Families worship at sunrise or in the morning (popular practice).", "परिवार सूर्योदय पर या प्रातःकाल पूजा करते हैं (लोक-प्रचलित)।")
    ],
    samagri: [
      T("A picture or image of Hanuman, with Rama and Sita if you have one", "हनुमान का चित्र या प्रतिमा, हो तो साथ में राम-सीता का"),
      T("A red or saffron cloth for the seat", "आसन के लिए लाल या केसरिया कपड़ा"),
      T("Sindoor and jasmine or sesame oil", "सिन्दूर और चमेली या तिल का तेल"),
      T("Red flowers and a garland; tulasi leaves", "लाल फूल और माला; तुलसी-दल"),
      T("Ghee or oil lamp, incense, camphor", "घी या तेल का दीपक, धूप, कपूर"),
      T("Jaggery with roasted gram, boondi or laddus, and fruit", "गुड़-चना, बूँदी या लड्डू, और फल"),
      T("Clean water, kumkum, akshata", "शुद्ध जल, कुमकुम, अक्षत")
    ],
    samagriNote: LIST_NOTE,
    steps: [
      { t: T("Bath and a clean place", "स्नान और स्वच्छ स्थान"), d: T("Bathe, clean the place of worship, spread the cloth and set the picture or image facing you, the lamp lit (popular practice).", "स्नान करें, पूजा-स्थान साफ़ करें, कपड़ा बिछाकर चित्र या प्रतिमा सामने रखें और दीप जलाएँ (लोक-प्रचलित)।") },
      BEGIN,
      GANESHA_FIRST,
      { t: T("Remember Rama", "श्रीराम का स्मरण"), d: T("Many families first bow to Rama and Sita, then to Hanuman (popular practice).", "अनेक परिवार पहले श्रीराम और सीता को, फिर हनुमान को प्रणाम करते हैं (लोक-प्रचलित)।"), link: "ramashtakam" },
      { t: T("Meditate on Hanuman", "हनुमान का ध्यान"), d: T("With folded hands, call Hanuman to mind.", "हाथ जोड़कर हनुमान का स्मरण करें।"), link: "hanuman-manojavam" },
      { t: T("Offerings", "अर्पण"), d: T("Offer water, sindoor with oil, flowers, the garland, incense and the lamp, then the sweets and fruit (popular practice).", "जल, तेल-मिला सिन्दूर, फूल, माला, धूप और दीप, फिर मिठाई और फल अर्पित करें (लोक-प्रचलित)।") },
      { t: T("Hanuman Chalisa", "हनुमान चालीसा"), d: T("Recite the Chalisa, once or as many times as you resolve. Many also read the Sundara Kanda (popular practice).", "चालीसा का पाठ करें, एक बार या जितना संकल्प हो। अनेक सुन्दरकाण्ड भी पढ़ते हैं (लोक-प्रचलित)।"), link: "hanuman-chalisa" },
      { t: T("Aarti", "आरती"), d: T("Wave the lamp and sing the aarti.", "दीप घुमाते हुए आरती गाएँ।"), link: "aarti-hanuman-lala" },
      { t: T("Prasad", "प्रसाद"), d: T("Share the prasad. Those who fast break it now (popular practice).", "प्रसाद बाँटें। व्रत रखने वाले अब पारण करें (लोक-प्रचलित)।") }
    ],
    recite: ["hanuman-chalisa", "sankatmochan-hanumanashtak", "hanumat-pancharatnam", "aarti-hanuman-lala"], japa: "hanuman-om-hanumate-namah", sadhana: "hanuman-chalisa",
    katha: { t: T("The child who leapt at the Sun", "सूर्य की ओर छलाँग लगाने वाला बालक"), p: [
      T("Sage Agastya tells Rama that Anjana, the wife of Kesari, bore a son to Vayu, the Wind. While she was away gathering fruit, the hungry infant saw the rising sun, red as hibiscus flowers, took it for a fruit and leapt into the sky. Vayu followed to cool him, and the Sun did not burn him.", "अगस्त्य मुनि श्रीराम को बताते हैं कि केसरी की पत्नी अंजना ने वायु से एक पुत्र पाया। जब वह फल लेने गई थीं, भूखे शिशु ने जपाकुसुम-से लाल उगते सूर्य को देखा, उसे फल समझा और आकाश में उछल पड़ा। वायु उसे शीतलता देते साथ चले, और सूर्य ने उसे नहीं जलाया।"),
      T("It was the day Rahu came to seize the Sun. Rahu complained to Indra, who came on Airavata and struck the child with his thunderbolt. He fell on a mountain and his left jaw (hanu) was broken.", "उसी दिन राहु सूर्य को ग्रसने आया था। राहु ने इन्द्र से शिकायत की; इन्द्र ऐरावत पर आए और बालक पर वज्र चलाया। वह पर्वत पर गिरा और उसकी बाईं ठोड़ी (हनु) टूट गई।"),
      T("Vayu withdrew in grief, and no creature could breathe until Brahma and the gods came to him. Brahma revived the child, Indra named him Hanuman because of the jaw, and the gods gave him boons. Because he later troubled the sages, they laid on him that he would forget his strength until someone reminded him of it.", "शोक में वायु रुक गए, और किसी प्राणी की साँस न चल सकी, तब ब्रह्मा और देवता उनके पास आए। ब्रह्मा ने बालक को जीवित किया, ठोड़ी के कारण इन्द्र ने उसका नाम हनुमान रखा, और देवताओं ने वर दिए। बाद में ऋषियों को सताने पर उन्होंने शाप दिया कि जब तक कोई याद न दिलाए, वे अपना बल भूले रहेंगे।")
    ], src: T("Valmiki Ramayana, Uttara Kanda 35 and 36, retold briefly. The text does not name a tithi.", "वाल्मीकि रामायण, उत्तरकाण्ड ३५ और ३६, संक्षेप में। ग्रन्थ में तिथि का नाम नहीं है।"), url: WS + "रामायणम्/उत्तरकाण्डम्/सर्गः_३५" },
    regional: [
      T("North India keeps it on Chaitra Purnima; Andhra and Telangana keep a longer observance that ends in Vaishakha; in Tamil Nadu it falls in Margazhi (regional traditions).", "उत्तर भारत में चैत्र पूर्णिमा; आन्ध्र और तेलंगाना में लम्बा अनुष्ठान जो वैशाख में पूरा होता है; तमिलनाडु में मार्गळि मास में (क्षेत्रीय परम्पराएँ)।"),
      T("Temples offer a coat of sindoor and oil (chola) to Hanuman (popular practice).", "मन्दिरों में हनुमान को सिन्दूर और तेल का चोला चढ़ाया जाता है (लोक-प्रचलित)।")
    ],
    sources: [VALMIKI],
    related: ["chaitra-navratri", "guru-purnima"],
    kw: "hanuman jayanti puja vidhi hanuman janmotsav chaitra purnima hanuman jayanti muhurat हनुमान जयन्ती पूजा विधि हनुमान जन्मोत्सव चैत्र पूर्णिमा" });

  /* ---------------- Makar Sankranti ---------------- */
  G.push({ id: "makar-sankranti", nav: T("Makar Sankranti", "मकर संक्रान्ति"), fest: ["makar-sankranti"], calc: "makar", god: "surya",
    t: T("Makar Sankranti: bath, giving and Surya puja", "मकर संक्रान्ति: स्नान, दान और सूर्य पूजन"),
    short: T("The Sun enters Makara: the holy hours for your place, the sesame bath and gifts the Dharmasindhu names, and the hymns to the Sun.", "सूर्य का मकर में प्रवेश: आपके स्थान का पुण्यकाल, धर्मसिन्धु के बताए तिल-स्नान और दान, और सूर्य के स्तोत्र।"),
    when: T("The Sun’s entry into sidereal Makara (Capricorn), in the middle of January.", "सूर्य का निरयण मकर राशि में प्रवेश, जनवरी के मध्य में।"),
    rules: [
      T("When the Sun enters Makara by day, the forty ghatikas (16 hours) after the entry are holy, and those nearest it holiest; if the day is almost over, the time just before the entry is used, by day. When the entry is at night, the next day is the holy one, its first half more so, and the first five ghatikas (2 hours) after sunrise most of all (Dharmasindhu 2, p. 85).", "दिन में मकर संक्रान्ति हो तो उसके बाद की चालीस घटी (१६ घण्टे) पुण्यकाल हैं, और संक्रान्ति के निकट की घटियाँ विशेष; दिन लगभग बीत चुका हो तो संक्रान्ति से ठीक पहले का दिन का समय लिया जाता है। रात में संक्रान्ति हो तो अगला दिन पुण्य है, उसका पूर्वार्ध अधिक, और सूर्योदय के बाद पहली पाँच घटी (२ घण्टे) सबसे अधिक (धर्मसिन्धु २, पृ. ८५)।"),
      T("The bath is for everyone, the Dharmasindhu says, and those with children should not fast that day (p. 86).", "धर्मसिन्धु के अनुसार स्नान सबके लिए नित्य है, और संतान वाले गृहस्थ उस दिन उपवास न करें (पृ. ८६)।")
    ],
    samagri: [
      T("Sesame, black and white", "काले और सफ़ेद तिल"),
      T("Sesame oil and lamps", "तिल का तेल और दीपक"),
      T("Rice and ghee", "चावल और घी"),
      T("A copper vessel, clean water, red flowers and red sandal for the Sun", "ताँबे का पात्र, शुद्ध जल, सूर्य के लिए लाल फूल और लाल चन्दन"),
      T("Gifts: sesame, cloth, food", "दान की वस्तुएँ: तिल, वस्त्र, अन्न"),
      T("Til-gud or sesame sweets and khichdi (popular practice)", "तिल-गुड़ या तिल की मिठाई और खिचड़ी (लोक-प्रचलित)")
    ],
    samagriNote: LIST_NOTE,
    steps: [
      { t: T("The bath with sesame", "तिल से स्नान"), d: T("Bathe in the holy hours, rubbing the body with sesame and bathing with black sesame (Dharmasindhu 2, p. 86). Where there is a holy river or tank, people bathe there (popular practice).", "पुण्यकाल में शरीर पर तिल का उबटन लगाकर काले तिल से स्नान करें (धर्मसिन्धु २, पृ. ८६)। जहाँ पवित्र नदी या कुण्ड हो, लोग वहाँ स्नान करते हैं (लोक-प्रचलित)।") },
      BEGIN,
      { t: T("Arghya to the Sun", "सूर्य को अर्घ्य"), d: T("Offer water to the Sun with red flowers, facing east (popular practice). The Dharmasindhu adds that bathing the Sun with milk leads to Surya’s world (p. 86).", "पूर्व की ओर मुख करके लाल फूलों सहित सूर्य को अर्घ्य दें (लोक-प्रचलित)। धर्मसिन्धु कहता है कि सूर्य को दूध से स्नान कराने से सूर्यलोक मिलता है (पृ. ८६)।"), link: "surya-om-suryaya-namah" },
      { t: T("Worship Shiva with sesame", "तिल से शिव-पूजन"), d: T("Worship Shiva with sesame and rice, bathe the linga with ghee, which is very fruitful on this day, and light sesame-oil lamps in a Shiva temple (Dharmasindhu 2, p. 86).", "तिल और चावल से शिव की पूजा करें, घी से अभिषेक करें, जो इस दिन महाफलदायी है, और शिव-मन्दिर में तिल के तेल के दीप जलाएँ (धर्मसिन्धु २, पृ. ८६)।"), link: "shiva-om-namah-shivaya" },
      { t: T("Tarpana", "तर्पण"), d: T("Those who offer tarpana use white sesame for the gods and black sesame for the ancestors; shraddha without pindas is for those entitled to it (Dharmasindhu 2, p. 86).", "तर्पण करने वाले देवताओं के लिए सफ़ेद और पितरों के लिए काले तिल लें; पिण्ड-रहित श्राद्ध अधिकारी के लिए है (धर्मसिन्धु २, पृ. ८६)।") },
      { t: T("Give and eat sesame", "तिल का दान और सेवन"), d: T("Give sesame, a copper vessel of sesame with gold if you can, and cloth; sesame is also offered into fire and eaten in Uttarayana (Dharmasindhu 2, p. 86).", "तिल, हो सके तो सोने सहित तिल का ताम्रपात्र, और वस्त्र दान करें; उत्तरायण में तिल की आहुति और तिल का सेवन भी कहा गया है (धर्मसिन्धु २, पृ. ८६)।") },
      { t: T("Hymn to the Sun", "सूर्य-स्तुति"), d: T("Recite the Aditya Hridayam or the Surya Ashtakam (popular practice).", "आदित्य हृदयम् या सूर्याष्टक का पाठ करें (लोक-प्रचलित)।"), link: "surya-ashtakam" }
    ],
    recite: ["aditya-hridayam", "surya-ashtakam", "surya-om-suryaya-namah", "gayatri-mantra"], japa: "surya-om-suryaya-namah", sadhana: "surya-ashtakam",
    nokatha: NOKATHA("The text read for this page gives the time and the acts of the day, and no story. The stories told about Bhishma or Ganga on this day are not given here.", "इस पृष्ठ के लिए पढ़े गए ग्रन्थ में दिन का समय और कर्म हैं, कथा नहीं। इस दिन सुनाई जाने वाली भीष्म या गंगा की कथाएँ यहाँ नहीं दी गईं।"),
    regional: [
      T("Tamil Nadu keeps Pongal; Punjab keeps Lohri the evening before; Assam keeps Magh Bihu; Gujarat flies kites for Uttarayan (regional traditions).", "तमिलनाडु में पोंगल; पंजाब में एक शाम पहले लोहड़ी; असम में माघ बिहू; गुजरात में उत्तरायण पर पतंग (क्षेत्रीय परम्पराएँ)।"),
      T("In the north it is called Khichdi, and khichdi is given and eaten (popular practice).", "उत्तर भारत में इसे खिचड़ी कहते हैं, और खिचड़ी दान की और खाई जाती है (लोक-प्रचलित)।")
    ],
    notes: [T("Fly kites away from roads and power lines; glass-coated thread cuts people and birds.", "पतंग सड़कों और बिजली के तारों से दूर उड़ाएँ; काँच वाला माँझा लोगों और पक्षियों को घायल करता है।")],
    sources: [DS(85, "Makara Sankranti, p. 85–86", "मकर संक्रान्ति, पृ. ८५–८६")],
    related: ["vasant-panchami", "maha-shivratri"],
    kw: "makar sankranti punya kaal til gud uttarayan surya puja sankranti time मकर संक्रान्ति पुण्यकाल तिल गुड़ उत्तरायण सूर्य पूजा खिचड़ी" });

  /* ---------------- Vasant Panchami ---------------- */
  G.push({ id: "vasant-panchami", nav: T("Vasant Panchami", "वसन्त पंचमी"), fest: ["vasant-panchami"], calc: "vasant", god: "saraswati",
    t: T("Vasant Panchami: Saraswati puja", "वसन्त पंचमी: सरस्वती पूजन"),
    short: T("Magha Shukla Panchami: the forenoon for your place, the Saraswati puja of the Brahma Vaivarta Purana, the offerings, the mantra and aarti.", "माघ शुक्ल पंचमी: आपके स्थान का पूर्वाह्न, ब्रह्मवैवर्त पुराण की सरस्वती पूजा, नैवेद्य, मन्त्र और आरती।"),
    when: T("Magha Shukla Panchami; the worship of Saraswati also falls on the day a child begins to study.", "माघ शुक्ल पंचमी; विद्यारम्भ के दिन भी सरस्वती की पूजा होती है।"),
    rules: [
      T("The day is the Panchami that holds in the forenoon; the later day if it has the forenoon, else the earlier. The spring festival begins with it, and the Dharmasindhu names the worship of Rati and Kama (Dharmasindhu 2, p. 89).", "पूर्वाह्न में रहने वाली पंचमी ली जाती है; बाद के दिन पूर्वाह्न में हो तो वही, नहीं तो पहले का दिन। इसी से वसन्तोत्सव आरम्भ होता है, और धर्मसिन्धु रति-काम की पूजा बताता है (धर्मसिन्धु २, पृ. ८९)।"),
      T("The Brahma Vaivarta Purana has Krishna grant that Saraswati be worshipped on Magha Shukla Panchami and at the start of learning, with sixteen offerings, in books or a kalash (Prakriti Khanda 4.23–26).", "ब्रह्मवैवर्त पुराण में कृष्ण वर देते हैं कि माघ शुक्ल पंचमी और विद्यारम्भ पर सरस्वती की सोलह उपचारों से, पुस्तक या कलश में, पूजा होगी (प्रकृति खण्ड ४.२३–२६)।")
    ],
    samagri: [
      T("A picture or image of Saraswati, and a seat with a white or yellow cloth", "सरस्वती का चित्र या प्रतिमा, और सफ़ेद या पीले कपड़े वाला आसन"),
      T("A kalash of water", "जल का कलश"),
      T("Books, pens, a child’s slate, musical instruments", "पुस्तकें, क़लम, बच्चे की पट्टी, वाद्य"),
      T("White flowers, white sandal, new white cloth, a conch", "सफ़ेद फूल, सफ़ेद चन्दन, नया सफ़ेद वस्त्र, शंख"),
      T("Butter, curd, milk, parched rice, sesame laddus, sugarcane, white jaggery, honey, sugar", "माखन, दही, दूध, खील, तिल के लड्डू, गन्ना, सफ़ेद गुड़, शहद, शक्कर"),
      T("Unbroken white rice, flattened rice, white modakas, coconut, ginger, ripe banana, jujube (ber) and seasonal white fruit", "साबुत सफ़ेद चावल, चिउड़ा, सफ़ेद मोदक, नारियल, अदरक, पका केला, बेर और ऋतु के सफ़ेद फल"),
      T("Yellow clothes and yellow flowers, if your family keeps them (popular practice)", "परिवार में रीति हो तो पीले वस्त्र और पीले फूल (लोक-प्रचलित)")
    ],
    samagriNote: T("The offerings are those of Brahma Vaivarta Purana, Prakriti Khanda 4.39–44; offer what you can. The rest is popular practice.", "नैवेद्य ब्रह्मवैवर्त पुराण, प्रकृति खण्ड ४.३९–४४ के अनुसार हैं; जो हो सके वही चढ़ाएँ। शेष लोक-प्रचलित है।"),
    steps: [
      { t: T("The day before", "एक दिन पहले"), d: T("Keep restraint and purity the day before (Brahma Vaivarta Purana, Prakriti Khanda 4.34).", "एक दिन पहले संयम और शुद्धता रखें (ब्रह्मवैवर्त पुराण, प्रकृति खण्ड ४.३४)।") },
      { t: T("Bath and kalash", "स्नान और कलश"), d: T("Bathe, finish the daily rites and set a kalash with devotion (4.35).", "स्नान और नित्य-कर्म करके भक्ति से कलश स्थापित करें (४.३५)।") },
      BEGIN,
      { t: T("The six deities first", "पहले छह देवता"), d: T("Worship Ganesha, Surya, Agni, Vishnu, Shiva and Parvati, and then Saraswati (4.35–36).", "गणेश, सूर्य, अग्नि, विष्णु, शिव और पार्वती की पूजा करें, फिर सरस्वती की (४.३५–३६)।"), link: "ganesha-vakratunda" },
      { t: T("Meditate on Saraswati", "सरस्वती का ध्यान"), d: T("Meditate on her in the kalash, then offer the sixteen services (4.37). The meditation verse begins:", "कलश में उनका ध्यान करके सोलह उपचार अर्पित करें (४.३७)। ध्यान-श्लोक का आरम्भ:"),
        sa: "सरस्वतीं शुक्लवर्णां सस्मितां सुमनोहराम् ।\nकोटिचन्द्रप्रभाजुष्टपुष्टश्रीयुक्तविग्रहाम् ॥", m: T("Saraswati, white in colour, smiling and lovely, her form full of the splendour of ten million moons.", "श्वेत वर्ण वाली, मुसकाती और मनोहर सरस्वती, जिनका स्वरूप करोड़ों चन्द्रमाओं की प्रभा से पूर्ण शोभा से युक्त है।"),
        src: T("Brahma Vaivarta Purana, Prakriti Khanda 4.46", "ब्रह्मवैवर्त पुराण, प्रकृति खण्ड ४.४६") },
      { t: T("Offerings with the mantra", "मन्त्र सहित अर्पण"), d: T("Offer everything with the eight-syllable mantra, or with the mantra your teacher has given you (4.49–52).", "सब कुछ अष्टाक्षर मन्त्र से, या गुरु के दिए मन्त्र से अर्पित करें (४.४९–५२)।"),
        sa: "श्रीं ह्रीं सरस्वत्यै स्वाहा ।", src: T("Brahma Vaivarta Purana, Prakriti Khanda 4.52", "ब्रह्मवैवर्त पुराण, प्रकृति खण्ड ४.५२") },
      { t: T("Books and instruments", "पुस्तक और वाद्य"), d: T("Set books and instruments before her; many families have small children write their first letters today (popular practice).", "पुस्तकें और वाद्य उनके सामने रखें; अनेक परिवार आज छोटे बच्चों से पहला अक्षर लिखवाते हैं (लोक-प्रचलित)।") },
      { t: T("Praise", "स्तुति"), d: T("Sing her praise and bow (4.49).", "उनकी स्तुति करके प्रणाम करें (४.४९)।"), link: "saraswati-vandana" },
      { t: T("Aarti", "आरती"), d: T("Sing the aarti and share the prasad (popular practice).", "आरती गाएँ और प्रसाद बाँटें (लोक-प्रचलित)।"), link: "om-jai-saraswati-mata" }
    ],
    recite: ["saraswati-vandana", "saraswati-ya-kundendu", "om-jai-saraswati-mata"], japa: "saraswati-om-aim", sadhana: "saraswati-vandana",
    nokatha: NOKATHA("The chapter read for this page tells how the worship of Saraswati was begun: Krishna granted it to her, and then he, Brahma, Vishnu, Shiva and all the gods worshipped her (Brahma Vaivarta Purana, Prakriti Khanda 4.23–30).", "इस पृष्ठ के लिए पढ़ा गया अध्याय बताता है कि सरस्वती-पूजा कैसे चली: कृष्ण ने उन्हें यह वर दिया, और फिर स्वयं कृष्ण, ब्रह्मा, विष्णु, शिव और सब देवताओं ने उनकी पूजा की (ब्रह्मवैवर्त पुराण, प्रकृति खण्ड ४.२३–३०)।"),
    regional: [
      T("Bengal, Odisha and Bihar set up Saraswati images in homes and schools; Punjab flies kites and wears yellow (regional traditions).", "बंगाल, ओडिशा और बिहार में घरों और विद्यालयों में सरस्वती की प्रतिमा रखी जाती है; पंजाब में पीले वस्त्र और पतंग (क्षेत्रीय परम्पराएँ)।")
    ],
    sources: [BVP, DS(89, "Magha: Vasant Panchami", "माघ: वसन्त पंचमी")],
    related: ["makar-sankranti", "maha-shivratri"],
    kw: "vasant panchami basant panchami saraswati puja vidhi saraswati puja muhurat vidyarambham वसन्त पंचमी बसन्त पंचमी सरस्वती पूजा विधि" });

  /* ---------------- Guru Purnima ---------------- */
  G.push({ id: "guru-purnima", nav: T("Guru Purnima", "गुरु पूर्णिमा"), fest: ["guru-purnima"], calc: "guru", god: "guru",
    t: T("Guru Purnima: Vyasa puja and honouring the teacher", "गुरु पूर्णिमा: व्यास पूजा और गुरु-वन्दन"),
    short: T("Ashadha Purnima: the date for your place, the Vyasa puja of the Dharmasindhu, a simple home puja and the verses to the Guru.", "आषाढ़ पूर्णिमा: आपके स्थान की तिथि, धर्मसिन्धु की व्यास पूजा, घर की सरल पूजा और गुरु-वन्दना के श्लोक।"),
    when: T("Ashadha Purnima, the full moon present at sunrise.", "आषाढ़ पूर्णिमा, सूर्योदय पर रहने वाली पूर्णिमा।"),
    rules: [
      T("The Purnima that holds for three muhurtas at sunrise is taken. Sannyasins begin their four-month stay with it: they shave and worship Vyasa (Dharmasindhu 2, p. 43).", "सूर्योदय पर तीन मुहूर्त रहने वाली पूर्णिमा ली जाती है। संन्यासी इसी से चातुर्मास्य-वास आरम्भ करते हैं: क्षौर करके व्यास-पूजा करते हैं (धर्मसिन्धु २, पृ. ४३)।"),
      T("In that Vyasa puja Krishna is placed in the middle, then Vyasa with Sumantu, Jaimini, Vaishampayana and Paila, then Shankaracharya with his four disciples, and the teacher, the teacher’s teacher and the one before (p. 43–44). Householders answering the ascetics say they will serve them as far as they can (p. 44).", "उस व्यास-पूजा में बीच में कृष्ण, फिर सुमन्तु, जैमिनि, वैशम्पायन और पैल सहित व्यास, फिर चार शिष्यों सहित शंकराचार्य, और गुरु, परमगुरु, परमेष्ठिगुरु रखे जाते हैं (पृ. ४३–४४)। गृहस्थ यतियों से कहते हैं कि यथाशक्ति सेवा करेंगे (पृ. ४४)।")
    ],
    samagri: [
      T("A picture of Vyasa, of your guru, or of Krishna", "व्यास, अपने गुरु या कृष्ण का चित्र"),
      T("Books of scripture or the books you study", "धर्मग्रन्थ या पढ़ाई की पुस्तकें"),
      T("A clean cloth, lamp, incense", "स्वच्छ कपड़ा, दीपक, धूप"),
      T("Flowers, sandal, akshata, fruit and sweets", "फूल, चन्दन, अक्षत, फल और मिठाई"),
      T("Something to give your teacher", "गुरु को देने के लिए कोई भेंट")
    ],
    samagriNote: T("The list is popular practice; families differ.", "यह सूची लोक-प्रचलित परम्परा है; परिवारों में भेद है।"),
    steps: [
      { t: T("Bath and a clean place", "स्नान और स्वच्छ स्थान"), d: T("Bathe, set the picture and the books on a clean cloth and light the lamp (popular practice).", "स्नान करके स्वच्छ कपड़े पर चित्र और पुस्तकें रखें और दीप जलाएँ (लोक-प्रचलित)।") },
      BEGIN,
      GANESHA_FIRST,
      { t: T("The Guru as Brahman", "गुरु ही ब्रह्म"), d: T("Bow to the Guru with this verse.", "इस श्लोक से गुरु को प्रणाम करें।"), link: "guru-gurur-brahma" },
      { t: T("Vyasa and the line of teachers", "व्यास और गुरु-परम्परा"), d: T("Offer flowers, sandal and akshata to Vyasa and to your own line of teachers, naming them if you know them (the order in the Dharmasindhu is for sannyasins; households keep a shorter form, popular practice).", "व्यास और अपनी गुरु-परम्परा को फूल, चन्दन और अक्षत चढ़ाएँ, नाम ज्ञात हों तो लेते हुए (धर्मसिन्धु का क्रम संन्यासियों के लिए है; घरों में छोटा रूप होता है, लोक-प्रचलित)।"), link: "guru-akhanda-mandalakaram" },
      { t: T("Read a little", "कुछ पाठ करें"), d: T("Read a chapter of the Gita or a stotra to the teacher (popular practice).", "गीता का कोई अध्याय या गुरु-स्तोत्र पढ़ें (लोक-प्रचलित)।"), link: "gurvashtakam" },
      { t: T("Honour your teachers", "गुरुजनों का सम्मान"), d: T("Visit or call those who taught you, bow to parents and elders, and give what you can (popular practice).", "जिन्होंने पढ़ाया उनसे मिलें या बात करें, माता-पिता और बड़ों को प्रणाम करें, और यथाशक्ति भेंट दें (लोक-प्रचलित)।") }
    ],
    recite: ["guru-gurur-brahma", "guru-akhanda-mandalakaram", "gurvashtakam", "dakshinamurti-stotram"], japa: "guru-gurur-brahma", sadhana: "gurvashtakam",
    nokatha: NOKATHA("The day is called Vyasa Purnima after the worship of Vyasa described above. No story is given, as none was read in a text.", "ऊपर बताई व्यास-पूजा से इस दिन को व्यास पूर्णिमा कहते हैं। किसी ग्रन्थ से पढ़ी हुई कथा न होने से यहाँ कथा नहीं दी गई।"),
    regional: [
      T("Schools of music and dance honour their teachers on this day (popular practice).", "संगीत और नृत्य के घराने इस दिन गुरु-वन्दन करते हैं (लोक-प्रचलित)।")
    ],
    sources: [DS(43, "Ashadha: Vyasa puja, p. 43–44", "आषाढ़: व्यास पूजा, पृ. ४३–४४")],
    related: ["raksha-bandhan", "hanuman-jayanti"],
    kw: "guru purnima vyasa puja guru puja vidhi ashadha purnima गुरु पूर्णिमा व्यास पूजा गुरु पूजन आषाढ़ पूर्णिमा" });

  /* ---------------- Dussehra ---------------- */
  G.push({ id: "dussehra", nav: T("Dussehra", "दशहरा"), fest: ["dussehra"], calc: "dussehra", god: "durga",
    t: T("Dussehra (Vijayadashami): Aparajita and shami puja", "दशहरा (विजयादशमी): अपराजिता और शमी पूजन"),
    short: T("The afternoon of Ashvina Shukla Dashami: the times for your place, the Aparajita and shami puja of the Dharmasindhu with their verses.", "आश्विन शुक्ल दशमी का अपराह्न: आपके स्थान का समय, धर्मसिन्धु की अपराजिता और शमी पूजा, मन्त्रों सहित।"),
    when: T("Ashvina Shukla Dashami, the day it holds in the afternoon (aparahna).", "आश्विन शुक्ल दशमी, जिस दिन अपराह्न में दशमी हो।"),
    rules: [
      T("The day with Dashami in the afternoon is taken; if both days or neither have it, the earlier, with Shravana nakshatra weighing the choice. The day’s rites are the Aparajita puja, crossing the boundary, the shami puja and setting out (Dharmasindhu 2, p. 71).", "अपराह्न में दशमी वाला दिन लिया जाता है; दोनों दिन या किसी दिन न हो तो पहला, श्रवण नक्षत्र का विचार करके। इस दिन के कर्म हैं अपराजिता पूजा, सीमोल्लंघन, शमी पूजा और प्रस्थान (धर्मसिन्धु २, पृ. ७१)।"),
      T("Vijaya muhurta is just after twilight when a few stars appear, or the eleventh muhurta of the day (p. 72).", "विजय मुहूर्त सन्ध्या के कुछ बाद, जब कुछ तारे दिखें, या दिन का ग्यारहवाँ मुहूर्त है (पृ. ७२)।")
    ],
    samagri: [
      T("Sandal paste for drawing an eight-petalled lotus", "आठ दल का कमल बनाने के लिए चन्दन"),
      T("Flowers, akshata, incense, lamp, naivedya", "फूल, अक्षत, धूप, दीप, नैवेद्य"),
      T("Water, kumkum, a clean cloth", "जल, कुमकुम, स्वच्छ कपड़ा"),
      T("A shami (khejri) tree nearby, or an ashmantaka tree", "पास का शमी (खेजड़ी) वृक्ष, या अश्मन्तक वृक्ष"),
      T("New clothes and ornaments", "नए वस्त्र और आभूषण"),
      T("Tools, books or vehicle to be worshipped (popular practice)", "पूजने के लिए औज़ार, पुस्तकें या वाहन (लोक-प्रचलित)")
    ],
    samagriNote: T("The list follows the steps below; the last line is popular practice.", "सूची नीचे के चरणों के अनुसार है; अन्तिम पंक्ति लोक-प्रचलित है।"),
    steps: [
      { t: T("The place for Aparajita", "अपराजिता पूजा का स्थान"), d: T("In the afternoon go to a clean place to the north-east, smear the ground, draw an eight-petalled lotus with sandal and resolve to do the puja for the family’s welfare (Dharmasindhu 2, p. 71).", "अपराह्न में ईशान कोण के स्वच्छ स्थान पर जाएँ, भूमि लीपें, चन्दन से अष्टदल कमल बनाएँ और परिवार के कल्याण का संकल्प करें (धर्मसिन्धु २, पृ. ७१)।") },
      { t: T("Aparajita, Jaya and Vijaya", "अपराजिता, जया और विजया"), d: T("In the middle worship Aparajita with “Aparajitayai namah”, on her right Jaya (“Kriyashaktyai namah”) and on her left Vijaya (“Umayai namah”), with the sixteen offerings (p. 71).", "बीच में ‘अपराजितायै नमः’ से अपराजिता, दाईं ओर ‘क्रियाशक्त्यै नमः’ से जया और बाईं ओर ‘उमायै नमः’ से विजया की षोडशोपचार पूजा करें (पृ. ७१)।") },
      { t: T("The king’s prayer for victory", "राजा की विजय-प्रार्थना"), d: T("The Dharmasindhu gives this for a king, before the farewell.", "धर्मसिन्धु इसे राजा के लिए, विसर्जन से पहले, देता है।"),
        sa: "हारेण तु विचित्रेण भास्वत्कनकमेखला ।\nअपराजिता भद्ररता करोतु विजयं मम ॥", m: T("May Aparajita, with her bright garland and shining golden girdle, who delights in good, grant me victory.", "विचित्र हार और चमकती सोने की मेखला वाली, कल्याण में रत अपराजिता मुझे विजय दें।"), src: T("Dharmasindhu 2, p. 72", "धर्मसिन्धु २, पृ. ७२") },
      { t: T("Farewell", "विसर्जन"), d: T("Then take leave of the Devi:", "फिर देवी को विदा करें:"),
        sa: "इमां पूजां मया देवि यथाशक्ति निवेदिताम् ।\nरक्षार्थं तु समादाय व्रज स्वस्थानमुत्तमम् ॥", m: T("Devi, accept this worship I have offered as I was able, for our protection, and return to your own high abode.", "हे देवि, यथाशक्ति की गई यह पूजा हमारी रक्षा के लिए स्वीकार करके अपने उत्तम धाम को पधारें।"), src: T("Dharmasindhu 2, p. 71", "धर्मसिन्धु २, पृ. ७१") },
      { t: T("Shami puja", "शमी पूजन"), d: T("Go to a shami tree to the north-east and worship it (p. 72). Say:", "ईशान की ओर शमी वृक्ष के पास जाकर उसकी पूजा करें (पृ. ७२)। कहें:"),
        sa: "अमङ्गलानां शमनीं शमनीं दुष्कृतस्य च ।\nदुःखप्रणाशिनीं धन्यां प्रपद्येऽहं शमीं शुभाम् ॥", m: T("I take refuge in the auspicious shami, that stills misfortune and wrongdoing and ends sorrow.", "अमंगल और पाप को शान्त करने वाली, दुःख मिटाने वाली, धन्य और शुभ शमी की मैं शरण लेता हूँ।"), src: T("Dharmasindhu 2, p. 72", "धर्मसिन्धु २, पृ. ७२") },
      { t: T("After the puja", "पूजा के बाद"), d: T("Then say this. Where there is no shami, an ashmantaka tree is worshipped instead (p. 72).", "फिर यह कहें। जहाँ शमी न हो वहाँ अश्मन्तक वृक्ष की पूजा होती है (पृ. ७२)।"),
        sa: "शमी शमयते पापं शमी लोहितकण्टका ।\nधरित्र्यर्जुनबाणानां रामस्य प्रियवादिनी ॥\nकरिष्यमाणयात्रायां यथाकालं सुखं मया ।\nतत्र निर्विघ्नकर्त्री त्वं भव श्रीरामपूजिते ॥", m: T("The red-thorned shami stills sin; she held Arjuna’s arrows and spoke what was dear to Rama. You whom Rama worshipped, keep the journey I am to make free of obstacles.", "लाल काँटों वाली शमी पाप शान्त करती है; उसने अर्जुन के बाण धारण किए और राम से प्रिय वचन कहे। हे श्रीराम से पूजित, मेरी होने वाली यात्रा निर्विघ्न करें।"), src: T("Dharmasindhu 2, p. 72", "धर्मसिन्धु २, पृ. ७२") },
      { t: T("Crossing the boundary and coming home", "सीमोल्लंघन और घर लौटना"), d: T("Cross the village boundary; bring home earth from the root of the shami with akshata, with music; put on new clothes and ornaments, and the women of the house wave the lamp (p. 72). Today many cross the line of their colony or ward (popular practice).", "गाँव की सीमा पार करें; शमी की जड़ की मिट्टी अक्षत के साथ गाते-बजाते घर लाएँ; नए वस्त्र-आभूषण पहनें, और घर की स्त्रियाँ आरती उतारें (पृ. ७२)। आजकल अनेक लोग अपनी बस्ती की सीमा पार करते हैं (लोक-प्रचलित)।") },
      { t: T("Rama and Ravana", "राम और रावण"), d: T("North India burns effigies of Ravana at dusk after Ramlila; many read from the Ramayana (popular practice).", "उत्तर भारत में रामलीला के बाद सन्ध्या को रावण के पुतले जलाए जाते हैं; अनेक रामायण का पाठ करते हैं (लोक-प्रचलित)।"), link: "ramashtakam" }
    ],
    recite: ["ramashtakam", "jai-ambe-gauri", "aditya-hridayam"], japa: "", sadhana: "ramashtakam",
    nokatha: NOKATHA("The text read gives the rites and verses, not a story. That Ravana fell on this day is widely told, but that text does not say so.", "पढ़े गए ग्रन्थ में विधि और मन्त्र हैं, कथा नहीं। इस दिन रावण-वध की बात बहुत कही जाती है, पर उस ग्रन्थ में यह नहीं है।"),
    regional: [
      T("Mysuru keeps its Dasara procession; in Maharashtra and Karnataka people give each other apta or shami leaves as gold (regional traditions).", "मैसूरु में दशहरा की सवारी निकलती है; महाराष्ट्र और कर्नाटक में लोग आपटा या शमी के पत्ते सोने के रूप में देते हैं (क्षेत्रीय परम्पराएँ)।"),
      T("Bengal immerses the images of Durga on this day (regional tradition).", "बंगाल में इस दिन दुर्गा-प्रतिमाओं का विसर्जन होता है (क्षेत्रीय परम्परा)।")
    ],
    notes: [T("Watch effigy fires from a safe distance, away from railway lines and wires.", "पुतला-दहन सुरक्षित दूरी से देखें, रेल-पटरी और तारों से दूर।")],
    sources: [DS(71, "Ashvina: Vijayadashami, p. 71–72", "आश्विन: विजयादशमी, पृ. ७१–७२")],
    related: ["sharad-navratri", "diwali"],
    kw: "dussehra vijayadashami dasara aparajita puja shami puja vijay muhurat ravan dahan time दशहरा विजयादशमी अपराजिता पूजा शमी पूजन विजय मुहूर्त रावण दहन" });

  /* ---------------- Dhanteras and Naraka Chaturdashi ---------------- */
  G.push({ id: "dhanteras", nav: T("Dhanteras and Naraka Chaturdashi", "धनतेरस और नरक चतुर्दशी"), fest: ["dhanteras", "naraka-chaturdashi"], calc: "dhanteras", god: "lakshmi",
    t: T("Dhanteras and Naraka Chaturdashi: the Yama lamp and the oil bath", "धनतेरस और नरक चतुर्दशी: यम-दीप और अभ्यंग स्नान"),
    short: T("The first two days of Diwali: the time of the lamp for Yama at your place, and of the bath before sunrise, with the verses from the Dharmasindhu and Nirnaya Sindhu.", "दीपावली के पहले दो दिन: आपके स्थान पर यम-दीप और सूर्योदय से पहले के स्नान का समय, धर्मसिन्धु और निर्णयसिन्धु के मन्त्रों सहित।"),
    when: T("Kartika Krishna Trayodashi and Chaturdashi (Ashvina in the amanta reckoning), two days and one day before Diwali.", "कार्तिक कृष्ण त्रयोदशी और चतुर्दशी (अमान्त पद्धति में आश्विन), दीपावली से दो और एक दिन पहले।"),
    rules: [
      T("On Trayodashi, give a lamp to Yama outside the house at nightfall against untimely death (Dharmasindhu 2, p. 76; Nirnaya Sindhu 2, p. 147, quoting the Skanda Purana).", "त्रयोदशी को अकाल मृत्यु के निवारण के लिए सन्ध्या को घर के बाहर यम को दीप दें (धर्मसिन्धु २, पृ. ७६; निर्णयसिन्धु २, पृ. १४७, स्कन्द पुराण के उद्धरण से)।"),
      T("On Chaturdashi, those who fear Naraka take the oil bath; the best time is after moonrise and before sunrise (Dharmasindhu 2, p. 76–77).", "चतुर्दशी को नरक से डरने वाले तेल लगाकर स्नान करें; श्रेष्ठ समय चन्द्रोदय के बाद और सूर्योदय से पहले है (धर्मसिन्धु २, पृ. ७६–७७)।")
    ],
    samagri: [
      T("A large clay lamp, sesame oil and a wick for the Yama lamp", "यम-दीप के लिए बड़ा मिट्टी का दीया, तिल का तेल और बत्ती"),
      T("Small lamps for dusk on Chaturdashi", "चतुर्दशी की सन्ध्या के लिए छोटे दीये"),
      T("Sesame oil for the bath", "स्नान के लिए तिल का तेल"),
      T("An apamarga twig with leaves, a clod of earth from a ploughed field (a bottle gourd or chakramarda sprig also)", "पत्तों सहित अपामार्ग की टहनी, जोते खेत की मिट्टी का ढेला (लौकी या चक्रमर्द की टहनी भी)"),
      T("Black sesame and water for Yama tarpana", "यम-तर्पण के लिए काले तिल और जल"),
      T("New utensils or gold on Dhanteras, if your family buys them (popular practice)", "परिवार में रीति हो तो धनतेरस पर नया बर्तन या सोना (लोक-प्रचलित)")
    ],
    samagriNote: T("The bath and lamp items follow the steps; buying is popular practice.", "स्नान और दीप की वस्तुएँ चरणों के अनुसार हैं; ख़रीदारी लोक-प्रचलित है।"),
    steps: [
      { t: T("Dhanteras: the day", "धनतेरस: दिन में"), d: T("Clean the house; many families buy a utensil or gold, and some worship Lakshmi and Dhanvantari (popular practice).", "घर की सफ़ाई करें; अनेक परिवार बर्तन या सोना ख़रीदते हैं, और कुछ लक्ष्मी और धन्वन्तरि की पूजा करते हैं (लोक-प्रचलित)।"), link: "om-jai-lakshmi-mata" },
      { t: T("The lamp for Yama", "यम-दीप"), d: T("At nightfall set a lamp outside the house and say this verse (Nirnaya Sindhu 2, p. 147).", "सन्ध्या को घर के बाहर दीप रखें और यह श्लोक पढ़ें (निर्णयसिन्धु २, पृ. १४७)।"),
        sa: "मृत्युना पाशदण्डाभ्यां कालेन श्यामया सह ।\nत्रयोदश्यां दीपदानात्सूर्यजः प्रीयतां मम ॥", m: T("By this lamp given on Trayodashi may Yama, son of the Sun, with Death, his noose and staff, Time and Shyama, be pleased with me.", "त्रयोदशी के इस दीपदान से मृत्यु, पाश-दण्ड, काल और श्यामा सहित सूर्यपुत्र यम मुझ पर प्रसन्न हों।"), src: T("Skanda Purana, quoted in Nirnaya Sindhu 2, p. 147", "स्कन्द पुराण, निर्णयसिन्धु २, पृ. १४७ में उद्धृत") },
      { t: T("Chaturdashi: the oil bath", "चतुर्दशी: अभ्यंग स्नान"), d: T("Before sunrise, after the moon has risen, rub sesame oil on the body and bathe (Dharmasindhu 2, p. 76–77).", "सूर्योदय से पहले, चन्द्रोदय के बाद, तिल का तेल लगाकर स्नान करें (धर्मसिन्धु २, पृ. ७६–७७)।") },
      { t: T("The apamarga", "अपामार्ग"), d: T("During the bath turn the apamarga sprig with the clod over your head three times, saying this (p. 77).", "स्नान के बीच ढेले सहित अपामार्ग की टहनी तीन बार सिर पर घुमाते हुए यह कहें (पृ. ७७)।"),
        sa: "सीतालोष्टसमायुक्त सकण्टकदलान्वित ।\nहर पापमपामार्ग भ्राम्यमाणः पुनः पुनः ॥", m: T("Apamarga, with the earth of the furrow and your thorny leaves, turned again and again, take away my wrongs.", "हल की मिट्टी और काँटेदार पत्तों वाले अपामार्ग, बार-बार घुमाए जाते हुए मेरा पाप हर लो।"), src: T("Dharmasindhu 2, p. 77", "धर्मसिन्धु २, पृ. ७७") },
      { t: T("Yama tarpana", "यम-तर्पण"), d: T("After the bath and tilak, facing south, give three handfuls of water with sesame for each name, saying the name and “tarpayami”. One whose father is living uses barley instead, the sacred thread worn as usual (p. 77). The names:", "स्नान और तिलक के बाद दक्षिण मुख होकर हर नाम के साथ ‘तर्पयामि’ कहते हुए तिल सहित तीन अंजलि दें। जिनके पिता जीवित हों वे जौ लें और यज्ञोपवीत सव्य रखें (पृ. ७७)। नाम:"),
        sa: "यमाय धर्मराजाय मृत्यवे अन्तकाय वैवस्वताय कालाय सर्वभूतक्षयाय\nऔदुम्बराय दध्नाय नीलाय परमेष्ठिने वृकोदराय चित्राय चित्रगुप्ताय", src: T("Dharmasindhu 2, p. 77", "धर्मसिन्धु २, पृ. ७७") },
      { t: T("Lamps at dusk", "सन्ध्या के दीप"), d: T("At dusk light lamps in temples, on walls, in gardens, lanes and cattle sheds (Dharmasindhu 2, p. 77).", "सन्ध्या को मन्दिरों, प्राकारों, बगीचों, गलियों और गोशालाओं में दीप जलाएँ (धर्मसिन्धु २, पृ. ७७)।") }
    ],
    recite: ["om-jai-lakshmi-mata", "shri-suktam", "achyutashtakam"], japa: "lakshmi-beej", sadhana: "shri-suktam",
    katha: { t: T("Krishna and Naraka", "कृष्ण और नरकासुर"), p: [
      T("Bhauma, called Naraka, had taken Indra’s umbrella and Aditi’s earrings. Krishna rode to his city Pragjyotisha on Garuda with his wife, broke its walls of hills, weapons, water, fire and wind, killed the demon Mura, and with his discus cut off Naraka’s head. The Earth then came, returned the earrings and praised him.", "भौम, जिसे नरक कहते हैं, इन्द्र का छत्र और अदिति के कुण्डल ले गया था। कृष्ण पत्नी सहित गरुड़ पर उसकी नगरी प्राग्ज्योतिष गए, पर्वत, शस्त्र, जल, अग्नि और वायु के घेरे तोड़े, मुर दैत्य को मारा, और चक्र से नरक का सिर काट दिया। तब पृथ्वी आई, कुण्डल लौटाए और उनकी स्तुति की।"),
      T("The Bhagavata does not name the tithi; keeping this as the day of that victory is tradition.", "भागवत में तिथि नहीं दी गई; इसे उस विजय का दिन मानना परम्परा है।")
    ], src: T("Bhagavata Purana 10.59", "भागवत पुराण १०.५९"), url: WS + "श्रीमद्भागवतपुराणम्/स्कन्धः_१०/उत्तरार्धः/अध्यायः_५९" },
    regional: [
      T("In the south, Naraka Chaturdashi is the main day of Deepavali, with the oil bath before dawn (regional tradition).", "दक्षिण में नरक चतुर्दशी दीपावली का मुख्य दिन है, भोर से पहले तेल-स्नान के साथ (क्षेत्रीय परम्परा)।"),
      T("In north India it is Chhoti Diwali or Roop Chaudas (regional tradition).", "उत्तर भारत में इसे छोटी दिवाली या रूप चौदस कहते हैं (क्षेत्रीय परम्परा)।")
    ],
    notes: [T("Keep the outside lamp clear of passers-by and anything that can burn.", "बाहर का दीप राहगीरों और जलने वाली चीज़ों से दूर रखें।")],
    sources: [DS(76, "Ashvina (amanta): Trayodashi and Naraka Chaturdashi, p. 76–77", "आश्विन (अमान्त): त्रयोदशी और नरक चतुर्दशी, पृ. ७६–७७"), NS(147, "Kartika: Yama-dipa and the Chaturdashi bath", "कार्तिक: यमदीप और चतुर्दशी स्नान"), BHG("उत्तरार्धः/अध्यायः_५९", "59", "५९")],
    related: ["diwali", "govardhan", "bhai-dooj"],
    kw: "dhanteras puja vidhi yam deep muhurat naraka chaturdashi abhyanga snan time choti diwali roop chaudas धनतेरस पूजा विधि यम दीप नरक चतुर्दशी अभ्यंग स्नान छोटी दिवाली रूप चौदस" });

  /* ---------------- Govardhan puja ---------------- */
  G.push({ id: "govardhan", nav: T("Govardhan puja", "गोवर्धन पूजा"), fest: ["govardhan"], calc: "govardhan", god: "krishna",
    t: T("Govardhan puja and Bali Pratipada", "गोवर्धन पूजा और बलि प्रतिपदा"),
    short: T("The day after Diwali: Bali puja, the cows, the hill of cow dung or food, and the verses from the Dharmasindhu, with the story from the Bhagavata.", "दीपावली के अगले दिन: बलि-पूजन, गो-पूजन, गोबर या अन्न का पर्वत, धर्मसिन्धु के मन्त्र, और भागवत की कथा।"),
    when: T("Kartika Shukla Pratipada, the day after Diwali.", "कार्तिक शुक्ल प्रतिपदा, दीपावली के अगले दिन।"),
    rules: [
      T("If Pratipada runs ten muhurtas from sunrise, all the rites are done that day. If it runs less than nine, the Bali puja, cow play and Govardhan puja go to the day joined to the Amavasya (Dharmasindhu 2, p. 78).", "प्रतिपदा सूर्योदय से दस मुहूर्त तक रहे तो सब कर्म उसी दिन होते हैं। नौ मुहूर्त से कम हो तो बलि-पूजा, गोक्रीड़ा और गोवर्धन पूजा अमावस्या से युक्त दिन में (धर्मसिन्धु २, पृ. ७८)।"),
      T("If the real hill is near, worship it; otherwise make Govardhan of cow dung or a heap of food and worship it with Gopala (p. 78).", "गोवर्धन पर्वत पास हो तो उसी की पूजा करें; नहीं तो गोबर या अन्न के ढेर का गोवर्धन बनाकर गोपाल सहित पूजें (पृ. ७८)।")
    ],
    samagri: [
      T("Cow dung, or heaps of cooked food for the hill (annakuta)", "गोवर्धन के लिए गोबर, या पके अन्न का ढेर (अन्नकूट)"),
      T("A picture or image of Krishna as Gopala", "गोपाल कृष्ण का चित्र या प्रतिमा"),
      T("White rice for drawing Bali", "बलि का चित्र बनाने के लिए सफ़ेद चावल"),
      T("Flowers, garlands, roli, akshata, lamps and incense", "फूल, मालाएँ, रोली, अक्षत, दीप और धूप"),
      T("Many dishes for the great naivedya", "महानैवेद्य के लिए अनेक व्यंजन"),
      T("Fodder for cows", "गायों के लिए चारा"),
      T("Oil for the morning bath, new clothes", "प्रातः स्नान के लिए तेल, नए वस्त्र")
    ],
    samagriNote: T("The list follows the steps; which dishes are made is family custom.", "सूची चरणों के अनुसार है; कौन-से व्यंजन बनें, यह कुल-रीति है।"),
    steps: [
      { t: T("The early bath", "प्रातः स्नान"), d: T("Take the oil bath and put on new clothes (Dharmasindhu 2, p. 78).", "तेल लगाकर स्नान करें और नए वस्त्र पहनें (धर्मसिन्धु २, पृ. ७८)।") },
      BEGIN,
      { t: T("Bali puja", "बलि-पूजन"), d: T("Draw Bali with two arms in white rice and worship him with this verse (p. 78).", "सफ़ेद चावल से दो भुजाओं वाले बलि का चित्र बनाकर इस श्लोक से पूजें (पृ. ७८)।"),
        sa: "बलिराज नमस्तुभ्यं विरोचनसुत प्रभो ।\nभविष्येन्द्र सुराराते पूजेयं प्रतिगृह्यताम् ॥", m: T("Salutations to you, King Bali, son of Virochana, rival of the gods and Indra to be: accept this worship.", "हे विरोचन-पुत्र राजा बलि, देवताओं के प्रतिद्वन्द्वी और भावी इन्द्र, आपको नमस्कार; यह पूजा स्वीकार करें।"), src: T("Dharmasindhu 2, p. 78", "धर्मसिन्धु २, पृ. ७८") },
      { t: T("The cows", "गो-पूजन"), d: T("Worship and decorate cows, calves and bulls; do not milk them or load them today (p. 78). Where there are none, feed a cow at a gaushala (popular practice).", "गाय, बछड़ों और बैलों को सजाकर पूजें; आज उन्हें न दुहें, न बोझ लादें (पृ. ७८)। घर में न हों तो गोशाला में गाय को भोजन दें (लोक-प्रचलित)।"),
        sa: "अग्रतः सन्तु मे गावो गावो मे सन्तु पृष्ठतः ।\nगावो मे हृदये सन्तु गवां मध्ये वसाम्यहम् ॥", m: T("May cows be before me and behind me, in my heart; may I live among cows.", "गायें मेरे आगे हों, पीछे हों, मेरे हृदय में हों; मैं गायों के बीच रहूँ।"), src: T("Dharmasindhu 2, p. 78", "धर्मसिन्धु २, पृ. ७८") },
      { t: T("Govardhan", "गोवर्धन-पूजन"), d: T("Make the hill of cow dung or food, place Gopala with it, resolve the puja for Krishna’s pleasure and offer to both, with this prayer (p. 78–79).", "गोबर या अन्न का पर्वत बनाएँ, साथ में गोपाल को रखें, कृष्ण की प्रसन्नता का संकल्प करके दोनों की पूजा करें, और प्रार्थना करें (पृ. ७८–७९)।"),
        sa: "गोवर्धन धराधार गोकुलत्राणकारक ।\nविष्णुबाहुकृतच्छाय गवां कोटिप्रदो भव ॥", m: T("Govardhan, support of the earth, protector of Gokul, raised as a shade by Vishnu’s arm, grant us cows in plenty.", "हे पृथ्वी को धारण करने वाले, गोकुल के रक्षक, विष्णु की भुजा से छत्र बने गोवर्धन, हमें बहुत गोधन दें।"), src: T("Dharmasindhu 2, p. 79", "धर्मसिन्धु २, पृ. ७९") },
      { t: T("Naivedya and parikrama", "नैवेद्य और परिक्रमा"), d: T("Offer the great naivedya and walk round the cows, the Brahmins, the fire and the hill (Dharmasindhu 2, p. 79; Bhagavata Purana 10.24.25–30). Feed others and give grass to cows (10.24).", "महानैवेद्य चढ़ाएँ और गाय, ब्राह्मण, अग्नि और पर्वत की परिक्रमा करें (धर्मसिन्धु २, पृ. ७९; भागवत पुराण १०.२४.२५–३०)। औरों को भोजन कराएँ और गायों को घास दें (१०.२४)।"), link: "achyutashtakam" },
      { t: T("Aarti", "आरती"), d: T("Sing the aarti to Krishna (popular practice). The Dharmasindhu has the women of the house wave the lamp in the morning (2, pp. 78–79).", "कृष्ण की आरती गाएँ (लोक-प्रचलित)। धर्मसिन्धु के अनुसार घर की स्त्रियाँ प्रातः आरती उतारें (२, पृ. ७८–७९)।"), link: "aarti-kunj-bihari" }
    ],
    recite: ["aarti-kunj-bihari", "achyutashtakam", "madhurashtakam", "om-jai-jagdish-hare"], japa: "krishna-hare-krishna", sadhana: "achyutashtakam",
    katha: { t: T("Krishna lifts Govardhan", "कृष्ण का गोवर्धन धारण"), p: [
      T("The cowherds were preparing a sacrifice to Indra for rain. Krishna asked his father Nanda to honour instead the cows, the Brahmins and the mountain that fed them: to cook, offer into the fire, give to all, feed the cows and walk round the hill. They did so, and Krishna took a great form on the hill, saying “I am the mountain”, and accepted the offering.", "गोप वर्षा के लिए इन्द्र-यज्ञ की तैयारी कर रहे थे। कृष्ण ने पिता नन्द से कहा कि उसकी जगह उन गायों, ब्राह्मणों और पर्वत का सम्मान करें जिनसे जीवन चलता है: भोजन पकाएँ, अग्नि में आहुति दें, सबको बाँटें, गायों को खिलाएँ और पर्वत की परिक्रमा करें। उन्होंने ऐसा ही किया, और कृष्ण ने पर्वत पर विशाल रूप लेकर ‘मैं पर्वत हूँ’ कहकर भेंट स्वीकार की।"),
      T("Angry, Indra sent the storm clouds against Vraja. Krishna lifted Govardhan with one hand, as a child holds a mushroom, and held it for seven days while the people and cattle sheltered beneath. Then Indra stopped the rain, and Krishna set the hill back in its place.", "इन्द्र ने क्रोध में व्रज पर प्रलय के बादल भेजे। कृष्ण ने एक हाथ से गोवर्धन ऐसे उठा लिया जैसे बालक छत्रक उठाए, और सात दिन तक थामे रखा, जिसके नीचे लोग और गायें रहे। तब इन्द्र ने वर्षा रोकी, और कृष्ण ने पर्वत को यथास्थान रख दिया।")
    ], src: T("Bhagavata Purana 10.24 and 10.25, retold briefly", "भागवत पुराण १०.२४ और १०.२५, संक्षेप में"), url: WS + "श्रीमद्भागवतपुराणम्/स्कन्धः_१०/पूर्वार्धः/अध्यायः_२४" },
    regional: [
      T("Braj walks round Govardhan hill; temples set out the Annakut of many dishes (regional tradition).", "ब्रज में गोवर्धन की परिक्रमा होती है; मन्दिरों में अनेक व्यंजनों का अन्नकूट सजता है (क्षेत्रीय परम्परा)।"),
      T("Maharashtra keeps Bali Pratipada or Padva; in Gujarat it is the new year (regional traditions).", "महाराष्ट्र में बलि प्रतिपदा या पाड़वा; गुजरात में यह नया वर्ष है (क्षेत्रीय परम्पराएँ)।")
    ],
    sources: [DS(78, "Kartika: Bali Pratipada and Govardhan puja, p. 78–79", "कार्तिक: बलि प्रतिपदा और गोवर्धन पूजा, पृ. ७८–७९"), BHG("पूर्वार्धः/अध्यायः_२४", "24 and 25", "२४ और २५")],
    related: ["diwali", "bhai-dooj", "dhanteras"],
    kw: "govardhan puja vidhi annakut bali pratipada padwa govardhan puja muhurat गोवर्धन पूजा विधि अन्नकूट बलि प्रतिपदा पाड़वा" });

  /* ---------------- Bhai Dooj ---------------- */
  G.push({ id: "bhai-dooj", nav: T("Bhai Dooj", "भाई दूज"), fest: ["bhai-dooj"], calc: "bhaidooj", god: "universal",
    t: T("Bhai Dooj (Yama Dvitiya)", "भाई दूज (यम द्वितीया)"),
    short: T("The afternoon of Kartika Shukla Dvitiya: the time for your place, the Yama puja, the meal from a sister’s hand, and the story of Yama and Yamuna.", "कार्तिक शुक्ल द्वितीया का अपराह्न: आपके स्थान का समय, यम-पूजन, बहन के हाथ का भोजन, और यम-यमुना की कथा।"),
    when: T("Kartika Shukla Dvitiya, two days after Diwali, in the afternoon.", "कार्तिक शुक्ल द्वितीया, दीपावली के दो दिन बाद, अपराह्न में।"),
    rules: [
      T("If only the earlier day has Dvitiya in the afternoon, it is taken; otherwise the later day (Dharmasindhu 2, p. 79).", "केवल पहले दिन अपराह्न में द्वितीया हो तो वही, अन्यथा बाद का दिन (धर्मसिन्धु २, पृ. ७९)।"),
      T("Bathe in the Yamuna if you can; in the afternoon worship Yama with Chitragupta and Yama’s messengers and give arghya to Yama. Eat from a sister’s hand, not at your own home (p. 79; Bhavishya Purana, Uttara Parva 14.18–22).", "हो सके तो यमुना-स्नान; अपराह्न में चित्रगुप्त और यमदूतों सहित यम की पूजा करके यम को अर्घ्य दें। अपने घर नहीं, बहन के हाथ से भोजन करें (पृ. ७९; भविष्य पुराण, उत्तर पर्व १४.१८–२२)।")
    ],
    samagri: [
      T("Roli or kumkum, akshata, curd for the tilak", "तिलक के लिए रोली या कुमकुम, अक्षत, दही"),
      T("A lamp and aarti plate", "दीप और आरती की थाली"),
      T("A dry coconut or betel nut for the brother (popular practice)", "भाई के लिए गोला या सुपारी (लोक-प्रचलित)"),
      T("Sweets and the meal the sister cooks", "मिठाई और बहन का बनाया भोजन"),
      T("Water, flowers and akshata for the arghya to Yama", "यम के अर्घ्य के लिए जल, फूल और अक्षत"),
      T("Gifts for the sister: clothes, ornaments, or what you can", "बहन के लिए उपहार: वस्त्र, आभूषण या जो हो सके")
    ],
    samagriNote: LIST_NOTE,
    steps: [
      { t: T("The morning bath", "प्रातः स्नान"), d: T("Bathe, in the Yamuna where possible (Dharmasindhu 2, p. 79).", "स्नान करें, हो सके तो यमुना में (धर्मसिन्धु २, पृ. ७९)।") },
      { t: T("Yama puja and arghya", "यम-पूजन और अर्घ्य"), d: T("In the afternoon worship Yama with Chitragupta and Yama’s messengers and offer arghya to Yama (p. 79).", "अपराह्न में चित्रगुप्त और यमदूतों सहित यम की पूजा करें और यम को अर्घ्य दें (पृ. ७९)।") },
      { t: T("Tilak and aarti", "तिलक और आरती"), d: T("The brother sits facing the sister; she puts the tilak and akshata, waves the lamp and prays for his long life (popular practice).", "भाई बहन के सामने बैठे; बहन तिलक और अक्षत लगाकर आरती उतारे और दीर्घायु की कामना करे (लोक-प्रचलित)।") },
      { t: T("The meal from a sister’s hand", "बहन के हाथ का भोजन"), d: T("The brother eats at her house, from her hand: the Bhavishya Purana says it gives wealth and the best food (Uttara Parva 14.21, 14.27). With no sister of one’s own, honour a friend’s sister (Dharmasindhu 2, p. 79).", "भाई बहन के घर, उसके हाथ से भोजन करे: भविष्य पुराण कहता है कि इससे धन और उत्तम भोजन मिलता है (उत्तर पर्व १४.२१, १४.२७)। अपनी बहन न हो तो मित्र की बहन का सम्मान करें (धर्मसिन्धु २, पृ. ७९)।") },
      { t: T("Gifts to the sisters", "बहनों को उपहार"), d: T("Give the sisters gold, ornaments, clothes and honour; all sisters are to be honoured (Bhavishya Purana, Uttara Parva 14.22–23).", "बहनों को सोना, आभूषण, वस्त्र और सम्मान दें; सभी बहनें पूज्य हैं (भविष्य पुराण, उत्तर पर्व १४.२२–२३)।") }
    ],
    recite: ["om-jai-jagdish-hare", "achyutashtakam"], japa: "", sadhana: "",
    katha: { t: T("Yama and Yamuna", "यम और यमुना"), p: [
      T("Krishna tells Yudhishthira that long ago, on the second of the bright half of Kartika, Yamuna gave her brother Yama a meal in her own house. That day the beings in Yama’s realm were fed and freed from their sins and bonds, and there was a great festival there. So the world calls it Yama Dvitiya.", "कृष्ण युधिष्ठिर से कहते हैं कि पूर्वकाल में कार्तिक शुक्ल द्वितीया को यमुना ने अपने भाई यम को अपने घर भोजन कराया। उस दिन यमलोक के जीव भी तृप्त होकर पाप और बन्धन से छूटे, और वहाँ बड़ा उत्सव हुआ। इसीलिए लोक में इसे यम द्वितीया कहते हैं।"),
      T("Therefore one should not eat at home that day, but from a sister’s hand with affection, and give the sisters gifts.", "इसलिए उस दिन अपने घर भोजन न करें, स्नेह से बहन के हाथ का भोजन करें और बहनों को उपहार दें।")
    ], src: T("Bhavishya Purana, Uttara Parva 14.18–27, retold", "भविष्य पुराण, उत्तर पर्व १४.१८–२७, संक्षेप में"), url: WS + "भविष्यपुराणम्_/पर्व_४_(उत्तरपर्व)/अध्यायः_०१४" },
    regional: [
      T("Bhau Beej in Maharashtra, Bhai Phonta in Bengal, Bhai Tika in Nepal (regional traditions).", "महाराष्ट्र में भाऊ बीज, बंगाल में भाई फोंटा, नेपाल में भाई टीका (क्षेत्रीय परम्पराएँ)।"),
      T("Where brother and sister are apart, many send the tilak by post or keep it over a video call (popular practice).", "भाई-बहन दूर हों तो अनेक लोग डाक से तिलक भेजते हैं या वीडियो कॉल पर मनाते हैं (लोक-प्रचलित)।")
    ],
    sources: [DS(79, "Kartika: Yama Dvitiya", "कार्तिक: यम द्वितीया"), BHAV(14, "Yama Dvitiya", "यम द्वितीया")],
    related: ["diwali", "govardhan", "raksha-bandhan"],
    kw: "bhai dooj tika muhurat bhai dooj vidhi yama dwitiya bhau beej bhai phonta भाई दूज तिलक मुहूर्त भाऊ बीज भाई फोंटा यम द्वितीया" });

  /* ---------------- Hartalika Teej (the katha comes from the vrat entry, pages/utsav.mjs) ---------------- */
  G.push({ id: "hartalika-teej", nav: T("Hartalika Teej", "हरतालिका तीज"), fest: ["hartalika-teej"], calc: "hartalika", god: "shiva", vrat: "/vrat/#hartalika-teej", kathaFrom: "hartalika-teej",
    t: T("Hartalika Teej: Shiva-Parvati puja", "हरतालिका तीज: शिव-पार्वती पूजन"),
    short: T("Bhadrapada Shukla Tritiya: the tithi for your place, the puja of Shiva and Parvati step by step, the mantra and the katha.", "भाद्रपद शुक्ल तृतीया: आपके स्थान की तिथि, शिव-पार्वती पूजा क्रम से, मन्त्र और कथा।"),
    when: T("Bhadrapada Shukla Tritiya, the later day when the tithi spans two.", "भाद्रपद शुक्ल तृतीया, तिथि दो दिन में हो तो बाद का दिन।"),
    rules: [
      T("The later day is taken even if Tritiya lasts only a muhurta or less; if Tritiya has no later day, the one joined to Dvitiya. The worship of Bhavani and Shiva and the fast are obligatory for women (Dharmasindhu 2, p. 55).", "तृतीया एक मुहूर्त या उससे भी कम हो तो भी बाद का दिन लें; बाद का दिन न मिले तो द्वितीया से युक्त दिन। भवानी-शिव की पूजा और उपवास स्त्रियों के लिए नित्य है (धर्मसिन्धु २, पृ. ५५)।"),
      T("The Narada Purana names the Haritalaka vrata on this tithi: worship, give food with fruit and cloth to a Brahmin, then break the fast with family (Purva Bhaga 112.30–33).", "नारद पुराण इस तिथि पर हारितालक व्रत कहता है: पूजा करें, फल और वस्त्र सहित अन्न ब्राह्मण को दें, फिर परिवार के साथ पारण करें (पूर्व भाग ११२.३०–३३)।")
    ],
    samagri: [
      T("Clean sand or clay to make Shiva, Parvati and Ganesha", "शिव, पार्वती और गणेश बनाने के लिए स्वच्छ बालू या मिट्टी"),
      T("A wooden seat with a new cloth; banana leaves or a small canopy", "नए कपड़े वाली चौकी; केले के पत्ते या छोटा मण्डप"),
      T("Bel leaves, flowers, fruit", "बेलपत्र, फूल, फल"),
      T("For Parvati: red cloth, bangles, sindoor, mehndi and other marks of marriage", "पार्वती के लिए लाल कपड़ा, चूड़ियाँ, सिन्दूर, मेहँदी और सुहाग की वस्तुएँ"),
      T("Lamp, incense, camphor, roli, akshata", "दीपक, धूप, कपूर, रोली, अक्षत"),
      T("A vessel of food with fruit and a cloth to give", "दान के लिए फल और वस्त्र सहित अन्न का पात्र")
    ],
    samagriNote: T("The vessel for giving is from the Narada Purana; the rest is popular practice.", "दान का पात्र नारद पुराण से है; शेष लोक-प्रचलित है।"),
    steps: [
      { t: T("Bath and resolve", "स्नान और संकल्प"), d: T("Bathe, wear clean or new clothes, and resolve to keep the vrata. Many keep it without food or water; health comes first (popular practice).", "स्नान करके स्वच्छ या नए वस्त्र पहनें और व्रत का संकल्प करें। अनेक निर्जल रहती हैं; स्वास्थ्य पहले है (लोक-प्रचलित)।") },
      { t: T("Make the images", "प्रतिमाएँ बनाएँ"), d: T("Shape Shiva and Parvati, with Ganesha, of sand or clay and set them on the seat. In the story Parvati makes a linga of sand by a river.", "बालू या मिट्टी से शिव, पार्वती और गणेश बनाकर चौकी पर रखें। कथा में पार्वती नदी-तट पर बालू का शिवलिंग बनाती हैं।") },
      BEGIN,
      GANESHA_FIRST,
      { t: T("Worship Bhavani and Shiva", "भवानी और शिव की पूजा"), d: T("Offer bel leaves, flowers and the marks of marriage with this verse, which the Dharmasindhu gives for the day.", "बेलपत्र, फूल और सुहाग की वस्तुएँ इस श्लोक से अर्पित करें, जिसे धर्मसिन्धु इस दिन के लिए देता है।"),
        sa: "मन्दारमालाकुलितालकायै कपालमालाङ्कितशेखराय ।\nदिव्याम्बरायै च दिगम्बराय नमः शिवायै च नमः शिवाय ॥", m: T("To her whose locks are wound with mandara garlands and to him whose head is marked with a garland of skulls, to her in divine robes and to him clothed in the sky: salutations to Shiva and to Shiva’s consort.", "मन्दार की माला से सजे केशों वाली और कपालमाला से सुशोभित मस्तक वाले, दिव्य वस्त्र वाली और दिगम्बर: शिवा को और शिव को नमस्कार।"), src: T("Dharmasindhu 2, p. 55", "धर्मसिन्धु २, पृ. ५५") },
      { t: T("The gift", "दान"), d: T("Give the vessel of food with fruit and cloth to a Brahmin (Narada Purana, Purva Bhaga 112.32).", "फल और वस्त्र सहित अन्न का पात्र ब्राह्मण को दें (नारद पुराण, पूर्व भाग ११२.३२)।") },
      { t: T("The katha", "कथा"), d: T("Read or hear the katha below, how Parvati won Shiva.", "नीचे दी कथा पढ़ें या सुनें: पार्वती ने शिव को कैसे पाया।") },
      { t: T("Aarti", "आरती"), d: T("Sing the aarti of Shiva and of Gauri.", "शिव और गौरी की आरती गाएँ।"), link: "om-jai-shiv-omkara" },
      { t: T("Vigil and immersion", "जागरण और विसर्जन"), d: T("Stay awake with songs, as Parvati did in the story; in the morning immerse the images and break the fast with the family (popular practice; Narada Purana 112.32 for breaking the fast).", "कथा में पार्वती की तरह भजन करते हुए जागें; प्रातः प्रतिमाओं का विसर्जन करके परिवार के साथ पारण करें (लोक-प्रचलित; पारण नारद पुराण ११२.३२)।") }
    ],
    recite: ["om-jai-shiv-omkara", "jai-ambe-gauri", "shiv-chalisa", "shiva-om-namah-shivaya"], japa: "shiva-om-namah-shivaya", sadhana: "om-jai-shiv-omkara",
    regional: [
      T("North India, Maharashtra and Karnataka (as Gauri Habba) keep it; Haryana and Rajasthan also keep Hariyali Teej a month earlier (regional traditions).", "उत्तर भारत, महाराष्ट्र और कर्नाटक (गौरी हब्बा के रूप में) में; हरियाणा और राजस्थान में एक महीना पहले हरियाली तीज भी (क्षेत्रीय परम्पराएँ)।")
    ],
    notes: [T("A fast without water is not for the pregnant, the sick or the old; take water and fruit instead.", "गर्भवती, रोगी या वृद्ध निर्जल व्रत न रखें; जल और फल लें।")],
    sources: [DS(55, "Bhadrapada: Haritalika", "भाद्रपद: हरितालिका"), S("Narada Purana, Purva Bhaga 112.30–37 (Sanskrit Wikisource)", "नारद पुराण, पूर्व भाग ११२.३०–३७ (संस्कृत विकिस्रोत)", WS + "नारदपुराणम्-_पूर्वार्धः/अध्यायः_११२")],
    related: ["ganesh-chaturthi", "karva-chauth"],
    kw: "hartalika teej puja vidhi hartalika teej muhurat teej vrat katha gauri habba हरतालिका तीज पूजा विधि हरितालिका तीज व्रत कथा" });

  /* ---------------- dated festivals the calendar was missing (also on /vrat/ or computed there) ---------------- */
  const DRIK = "https://www.drikpanchang.com/";
  const DRK = (path) => S("Dates checked against Drik Panchang, New Delhi, 2026 and 2027, which also states the rule", "तिथियाँ दृक् पंचांग, नई दिल्ली, २०२६ और २०२७ से मिलाई गईं, नियम भी वहीं दिया है", DRIK + path);
  window.FESTIVALS.push(
    { id: "shani-jayanti", t: T("Shani Jayanti", "शनि जयन्ती"), m: [5, 6], god: "shani",
      when: T("Jyeshtha Amavasya in the north Indian reckoning (Vaishakha in the amanta)", "उत्तर भारतीय पद्धति में ज्येष्ठ अमावस्या (अमान्त पद्धति में वैशाख)"),
      region: T("North India; Shani temples everywhere", "उत्तर भारत; सभी शनि-मन्दिर"),
      d: T("The birth day of Shani (tradition). People visit Shani temples, offer oil and black sesame and keep a fast (popular practice). Vat Savitri falls on the same Amavasya in north India.", "शनि का जन्म-दिवस (परम्परा)। लोग शनि-मन्दिर जाते हैं, तेल और काले तिल चढ़ाते हैं और व्रत रखते हैं (लोक-प्रचलित)। उत्तर भारत में इसी अमावस्या को वट सावित्री भी होती है।"),
      read: ["shani-dev-aarti", "shani-neelanjana", "shani-vajra-panjara-kavacham"], src: [DRK("festivals/shani-jayanti/shani-jayanti-date-time.html")],
      kw: "shani jayanti shani amavasya shani jayanti kab hai शनि जयन्ती शनि जयंती शनि अमावस्या" },
    { id: "gayatri-jayanti", t: T("Gayatri Jayanti", "गायत्री जयन्ती"), m: [6], god: "gayatri",
      when: T("Jyeshtha Shukla Ekadashi, the day after Ganga Dussehra; some keep it on Shravana Purnima", "ज्येष्ठ शुक्ल एकादशी, गंगा दशहरा के अगले दिन; कुछ लोग श्रावण पूर्णिमा को मनाते हैं"),
      region: T("North India, Gujarat", "उत्तर भारत, गुजरात"),
      d: T("The day of the goddess Gayatri (tradition), kept with the repetition of the Gayatri mantra. It falls with Nirjala Ekadashi.", "देवी गायत्री का दिन (परम्परा), गायत्री मन्त्र के जप के साथ। इसी दिन निर्जला एकादशी पड़ती है।"),
      read: ["gayatri-mantra", "gayatri-sahasranama"], src: [DRK("hindu-goddesses/gayatri/jayanti/jyeshtha-gayatri-jayanti-date.html")],
      kw: "gayatri jayanti gayatri jayanti kab hai गायत्री जयन्ती गायत्री जयंती" },
    { id: "skanda-shashti", t: T("Skanda Shashthi (Soorasamharam)", "स्कन्द षष्ठी (सूरसंहारम्)"), m: [11], god: "kartikeya",
      when: T("Shukla Shashthi of Aippasi (Kartika), the day Shashthi begins before sunset", "ऐप्पसि (कार्तिक) शुक्ल षष्ठी, जिस दिन सूर्यास्त से पहले षष्ठी लगे"),
      region: T("Tamil Nadu, and Tamil communities everywhere; Tiruchendur", "तमिलनाडु और सभी जगह के तमिल समाज; तिरुचेन्दूर"),
      d: T("The last of six days of fasting to Murugan, when his victory over the demon Surapadman is enacted at his temples (tradition).", "मुरुगन के छह दिन के व्रत का अन्तिम दिन, जब मन्दिरों में सूरपद्म असुर पर उनकी विजय का उत्सव होता है (परम्परा)।"),
      read: ["subrahmanya-bhujangam", "kartikeya-saravana"], src: [DRK("festivals/soorasamharam/soorasamharam-date-time.html")],
      kw: "skanda sashti kanda sashti soorasamharam surasamharam tiruchendur स्कन्द षष्ठी कन्द षष्ठी सूरसंहारम्" },
    { id: "kali-puja", t: T("Kali Puja", "काली पूजा"), m: [10, 11], god: "kali",
      when: T("Kartika Amavasya (Ashvina in the amanta), the night the Amavasya holds at midnight", "कार्तिक अमावस्या (अमान्त पद्धति में आश्विन), जिस रात मध्यरात्रि में अमावस्या हो"),
      region: T("Bengal, Assam, Odisha", "बंगाल, असम, ओडिशा"),
      d: T("Kali is worshipped at midnight (Shyama Puja). Usually the same night as Lakshmi puja, sometimes a day earlier, as the two follow different times of the night.", "मध्यरात्रि में काली की पूजा (श्यामा पूजा)। प्रायः लक्ष्मी पूजन की ही रात, कभी एक दिन पहले, क्योंकि दोनों रात के अलग समय पर निर्भर हैं।"),
      read: ["kali-om-kreem", "kali-gayatri"], src: [DRK("diwali/kali-puja/bengal-kalipuja-date-time.html")],
      kw: "kali puja shyama puja bengal kali puja time काली पूजा श्यामा पूजा" }
  );

  // date-and-time pages for one year, /festivals/<id>/<year>/ (pages/yearly.mjs). calc: the calculator of assets/utsav.js that gives
  // the time shown in the city table. The year must be one whose New Delhi dates are in the reference checks under tools/.
  window.YEAR_PAGES = { year: 2027, list: [
    ["makar-sankranti", "makar", "Punya kaal", "पुण्यकाल"], ["vasant-panchami", "vasant", "Saraswati puja", "सरस्वती पूजा"],
    ["maha-shivratri", "shivratri", "Nishita puja", "निशीथ पूजा"], ["holi", "holika", "Holika Dahan", "होलिका दहन"],
    // the calendar entry is named for Ram Navami too; this page gives the first day, so it takes the shorter name
    ["chaitra-navratri", "navratri", "Ghatasthapana", "घटस्थापना", { t: T("Chaitra Navratri", "चैत्र नवरात्रि") }],
    // Ram Navami has no calendar entry of its own (it is listed with Chaitra Navratri), so its name comes from here
    ["ram-navami", "ramnavami", "Midday", "मध्याह्न", { anchor: "chaitra-navratri", god: "rama", t: T("Ram Navami", "रामनवमी"),
      d: T("The ninth day of Chaitra Navratri, kept as the day of Rama’s birth, with the worship at midday (tradition).", "चैत्र नवरात्रि का नवाँ दिन, श्रीराम के जन्म का दिन माना जाता है, और पूजा मध्याह्न में होती है (परम्परा)।") }],
    ["hanuman-jayanti", "hanuman", "Morning puja", "प्रातः पूजा"], ["akshaya-tritiya", "akshaya", "Forenoon", "पूर्वाह्न"],
    ["guru-purnima", "guru", "Guru puja", "गुरु पूजन"], ["raksha-bandhan", "rakhi", "Rakhi time", "राखी का समय"],
    ["janmashtami", "janmashtami", "Nishita puja", "निशीथ पूजा"], ["hartalika-teej", "hartalika", "Sunrise", "सूर्योदय"],
    ["ganesh-chaturthi", "ganesh", "Sthapana and puja", "स्थापना और पूजा"], ["sharad-navratri", "navratri", "Ghatasthapana", "घटस्थापना"],
    ["dussehra", "dussehra", "Aparajita and shami puja", "अपराजिता और शमी पूजन"], ["karva-chauth", "karva", "Moonrise", "चन्द्रोदय"],
    ["dhanteras", "dhanteras", "Yama lamp", "यम-दीप"], ["diwali", "diwali", "Lakshmi puja", "लक्ष्मी पूजन"],
    ["govardhan", "govardhan", "Puja", "पूजा"], ["bhai-dooj", "bhaidooj", "Tilak and meal", "तिलक और भोजन"],
    ["chhath", "chhath", "Arghya", "अर्घ्य"]
  ] };

  // every festival a guide covers points to it (also read by build.mjs for the "Puja guide" link)
  window.FESTIVAL_GUIDE = {};
  for (const g of G) for (const id of g.fest) window.FESTIVAL_GUIDE[id] = "/festivals/" + g.id + "/";
})();
